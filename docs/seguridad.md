# Visual TDA — Especificación de Seguridad y Modelo de Amenazas

**Alcance**: Arquitectura de seguridad, aislamiento de ejecución en navegador, políticas CSP y límites reales en GitHub Pages  
**Arquitectura Objetivo**: Aplicación Estática del Lado del Cliente (SPA) con Pyodide WebAssembly en Web Worker

---

## 1. Modelo de Amenazas y Activos

### 1.1 Activos Protegidos
1. **Estabilidad y Entorno del Navegador del Usuario**: Prevenir bloqueos del hilo principal, consumo excesivo de memoria y bucles infinitos en WebAssembly.
2. **Integridad de Datos Locales y Sesión**: Prevenir Cross-Site Scripting (XSS), contaminación por importación de JSON malformado y persistencia no deseada en computadoras compartidas.
3. **Integridad Pedagógica**: Mantener el flujo progresivo *Descubrir → Resolver → Comprender* sin spoilers accidentales.

### 1.2 Entradas No Confiables
Todo código ingresado en el editor Python, toda ruta hash (`window.location.hash`) y todo paquete JSON importado se trata como entrada no confiable:
- Bucles infinitos (`while True: pass`) o recursión ilimitada.
- Desbordamiento de salida estándar (`print(...)` masivo).
- Código > 200 KB o manipulación de módulos estándar (`json`, `sys.stdout`) dentro de Pyodide.
- Payloads con etiquetas HTML/SVG (`<script>`, `onerror=`, etc.) en código fuente o pseudocódigo.
- Paquetes JSON de portafolio con claves `__proto__`, IDs inexistentes o tamaño excesivo (> 2 MB).

### 1.3 Riesgos Fuera de Alcance por Arquitectura
- **Compromiso de servidor / Inyección SQL**: No aplican; Visual TDA **no posee servidor propio ni base de datos**.

---

## 2. Ejecución de Python en Navegador (Pyodide + Web Worker)

Visual TDA ejecuta Python localmente mediante Pyodide `v0.26.4` dentro de un **Web Worker dedicado** (`src/runtime/pyodideWorker.ts`), administrado por `src/runtime/pythonExecutionService.ts`.

### Controles Implementados
1. **Aislamiento de Hilo y Sin Acceso al DOM**: El Web Worker no tiene acceso a `window`, `document` ni al árbol DOM de React. La comunicación se realiza mediante mensajes tipados (`WorkerInboundMessage` / `WorkerOutboundMessage`).
2. **Validación de Solicitudes y Límites de Tamaño**: Se validan tipos, longitud de código (máximo **200 KB** para código del alumno y **64 KB** para harness de evaluación) y estructura de argumentos JSON.
3. **Separación de Harness sin Concatenación**: Ejercicios como `sudoku-backtracking` y `randomized-fair-coin` ejecutan el harness de prueba en su propio namespace (`__harness_ns`) invocando `__student_fn` sin concatenar cadenas sobre el código del estudiante.
4. **Watchdog de 5 Segundos (`worker.terminate()`)**: Si una ejecución supera los 5.000 ms, el hilo principal termina el Worker por la fuerza (`worker.terminate()`), cancela callbacks pendientes y reinicia un Worker limpio en la próxima ejecución. Además se expone `resetWorker()` para reinicio explícito.
5. **Preservación de Serialización y Límite de Salida**: Se conserva referencia directa a `json.dumps` antes de ejecutar `__ns = {}`, se captura `BaseException` (incluyendo `SystemExit`), se limita `stdout` a **64 KB** y se limpian todas las variables temporales de `pyodide.globals` en el bloque `finally`.

### Límites Reales de Pyodide en Navegador (No es un Sandbox de Servidor)
- Pyodide corre íntegramente en el dispositivo del estudiante. No es un aislamiento a nivel sistema operativo: un usuario puede provocar errores o alto consumo de CPU/RAM en su propia pestaña. El objetivo es proteger la capacidad de respuesta de la interfaz y evitar contaminación de ejecuciones válidas.
- Aunque el entorno está aislado del DOM, un script ejecutado en el Worker comparte el mismo origen HTTP y CSP (`connect-src`); la seguridad descansa en que **el usuario solo ejecuta su propio código localmente** (no existe código de terceros ejecutado en nombre de otro usuario).

---

## 3. Defensa XSS, Sanitización y Resaltado Sintáctico

- **Escape Estricto antes de Renderizar**: Los 3 usos puntuales de `dangerouslySetInnerHTML` existentes (`SolveView.tsx` y `UnderstandView.tsx`) reciben **exclusivamente** HTML generado por `highlightPythonCode()` y `highlightPseudocode()` (`src/utils/pythonSyntaxHighlighter.ts`), que aplican `escapeHtml()` (`&`, `<`, `>`, `"`, `'`) sobre cada token y fragmento de texto en tiempo lineal $O(n)$ sin interpolación sin escapar.
- **Sin `eval()` ni `document.write()` en la Aplicación**: Verificado cero usos de `eval()`, `new Function()`, `document.write()`, `innerHTML` u `outerHTML` en todo `src/`.
- **Validación de Enrutamiento e Importación**:
  - `hashRouter.ts` valida categorías, IDs de ejercicios y fases contra listas blancas del `registry`; rutas desconocidas muestran una vista segura `.route-not-found-card` usando nodos de texto React.
  - `importPortfolioData()` limita el tamaño a 2 MB, bloquea claves `__proto__`/`constructor`/`prototype`, exige esquema `'Visual TDA'`/`'1.0'`, filtra IDs contra el `registry` y limita cada fragmento de código a 50 KB.

---

## 4. Política de Seguridad de Contenidos (CSP) y GitHub Pages

En `index.html` se define la política CSP efectiva y política de referrer:

```html
<meta name="referrer" content="strict-origin-when-cross-origin" />
<meta
  http-equiv="Content-Security-Policy"
  content="default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://cdn.jsdelivr.net/pyodide/v0.26.4/full/; style-src 'self' 'unsafe-inline'; worker-src 'self' blob:; connect-src 'self' https://cdn.jsdelivr.net/pyodide/v0.26.4/full/ https://formsubmit.co; img-src 'self' data:; font-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self';"
/>
```

### Decisiones y Limitaciones Reales de la Plataforma
- **`'wasm-unsafe-eval'` sin `'unsafe-eval'`**: Se comprobó empíricamente en Chromium real que Pyodide `v0.26.4` compila y ejecuta Python en Web Worker únicamente con `'wasm-unsafe-eval'`, permitiendo eliminar `'unsafe-eval'`.
- **Acotamiento de CDN**: Tanto `script-src` como `connect-src` restringen `cdn.jsdelivr.net` al prefijo exacto `/pyodide/v0.26.4/full/` en lugar de habilitar el dominio completo.
- **Limitación de CDN Externo**: Los binarios WebAssembly de Pyodide se cargan desde `cdn.jsdelivr.net` en tiempo de ejecución; si el CDN falla o se encuentra bloqueado por red corporativa, se muestra un error claro y siguen operativas las Pruebas Rápidas en TypeScript. No se autoaloja el runtime completo de Pyodide en el repositorio (>200 MB) para no exceder límites prácticos de GitHub/GitHub Pages.
- **Limitaciones de GitHub Pages (Hosting Estático)**: GitHub Pages no permite definir cabeceras HTTP de respuesta personalizadas. Por lo tanto, no es posible enviar desde servidor cabeceras como `X-Frame-Options`, `Content-Security-Policy` por header (por lo que `frame-ancestors` no tiene efecto en etiqueta `<meta>`), `Permissions-Policy` ni `Cross-Origin-Opener-Policy`.

---

## 5. Modelo Honesto del Modo Docente y Soluciones Canónicas

Visual TDA es una SPA pública sin backend de autenticación y con código fuente público:
- **Modo Docente (Presentación)**: Actúa exclusivamente como una comodidad de sesión efímera (`sessionStorage`) para demostraciones en clase y recorrido de soluciones/trazas. **No utiliza contraseñas hardcodeadas ni simula autenticación criptográfica** y jamás lee ni escribe claves de autorización en `localStorage`.
- **Carga Diferida de Soluciones**: Las soluciones canónicas (`src/engine/canonicalSolutions.ts`) se empaquetan en un chunk separado (`canonical-solutions-*.js`) que solo se descarga cuando el estudiante completa/revela el ejercicio o activa el Modo Docente. La compuerta cumple un rol **estrictamente pedagógico** (evitar spoilers), no de confidencialidad ni DRM frente a usuarios que inspeccionen el repositorio.

---

## 6. Seguridad de la Cadena de Suministro (CI/CD y Dependencias)

- **Dependencias de Producción Mínimas**: Únicamente `react` y `react-dom` (0 vulnerabilidades en `npm audit --omit=dev`).
- **Dependencias de Desarrollo Auditadas**: Lockfile v3 (`package-lock.json`) verificado con `npm audit` sin vulnerabilidades activas.
- **GitHub Actions con Mínimo Privilegio y SHA Pinning**: Los workflows `.github/workflows/ci.yml` y `.github/workflows/deploy.yml` fijan acciones oficiales por SHA completo de commit, otorgan `contents: read` por defecto, reservan `pages: write` e `id-token: write` exclusivamente al job `deploy`, y exigen pasar `lint`, `typecheck`, `vitest`, `npm audit --omit=dev` y `playwright` antes de publicar.
