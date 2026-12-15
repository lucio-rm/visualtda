# Visual TDA

**Plataforma Interactiva para la Enseñanza y Comprensión Rigurosa de Teoría y Diseño de Algoritmos**  
*Facultad de Ingeniería, Universidad de Buenos Aires (FIUBA)*

Visual TDA es una aplicación web educativa, puramente del lado del cliente y sin dependencias de backend, diseñada para el aprendizaje profundo de algoritmos universitarios avanzados. Combina experimentación visual interactiva en el navegador, codificación práctica en Python mediante WebAssembly (Pyodide en Web Workers dedicados) y formalismo académico riguroso: invariantes de corrección, argumentos de intercambio, cotas de corte y análisis asintótico de tiempo y espacio.

---

## Principios y Filosofía Pedagógica

La plataforma estructura cada problema en tres fases formativas progresivas y desacopladas:

1. **Descubrir (Fase 1)**:  
   Laboratorio visual interactivo (tableros, grafos, autómatas, diagramas de arcos) para manipular el problema directamente antes de escribir código. Permite comprender restricciones, advertir contraejemplos e internalizar la intuición perceptual del desafío algorítmico.

2. **Resolver (Fase 2)**:  
   Enunciado formal del problema con firma de función tipada, pistas graduales desplegables y editor de código en Python. La solución se evalúa instantáneamente contra una suite de pruebas locales mediante Pyodide en un entorno aislado, ofreciendo retroalimentación descriptiva sobre casos borde, fallos de aserción y restricciones violadas, sin penalizaciones ni bloqueos arbitrarios.

3. **Comprender (Fase 3)**:  
   Solución canónica oficial comentada, alternable con pseudocódigo de alto nivel, sincronizada con un reproductor de traza determinístico paso a paso (con control de velocidad, saltos temporales y visualización de decisiones internas), demostración matemática formal de invariantes y deducción analítica de complejidad temporal y espacial $O$.

---

## Catálogo de 37 Ejercicios por Paradigma Algorítmico

Visual TDA abarca 37 ejercicios fundamentales distribuidos en 9 ejes temáticos de la currícula universitaria de ciencias de la computación e ingeniería informática:

| Paradigma | Cantidad | Ejercicios Cubiertos | Referencia Sugerida |
|---|:---:|---|---|
| **División y Conquista** | 8 | Merge Sort, Subarreglo de Suma Máxima, Búsqueda de Picos, Conteo de Inversiones, Par de Puntos Más Cercanos, Multiplicación de Karatsuba, Mediana de Medianas, Elemento Mayoritario | Kleinberg & Tardos Cap. 5 / CLRS Cap. 4 |
| **Algoritmos Greedy** | 8 | Planificación de Intervalos, Mochila Fraccionaria, Antenas en Autopista, Codificación de Huffman, Particionamiento de Intervalos, Minimización de Retardo, Camino Mínimo (Dijkstra), Árbol Generador Mínimo (Kruskal) | Kleinberg & Tardos Cap. 4 / CLRS Cap. 16 |
| **Programación Dinámica** | 8 | Mochila 0/1, Juan el Vago (MWIS en grafos camino), Cambio de Monedas, Subsecuencia Común Más Larga (LCS), Intervalos Ponderados, Mínimos Cuadrados Segmentados, Estructura Secundaria de ARN, Caminos Mínimos con Pesos Negativos (Bellman-Ford) | Kleinberg & Tardos Cap. 6 / CLRS Cap. 15 |
| **Backtracking y Ramificación** | 8 | N-Reinas, Suma de Subconjuntos, Coloreo de Grafos (k-Coloring), Sudoku (con heurística MRV), Ciclo Hamiltoniano, Paseo del Caballo, Mochila Branch & Bound, Problema del Viajante (TSP Branch & Bound) | Kleinberg & Tardos Cap. 8 / Russell & Norvig |
| **Redes de Flujo y Cortes** | 1 | Flujo Máximo y Corte Mínimo (Algoritmos de Edmonds-Karp y Ford-Fulkerson) | Kleinberg & Tardos Cap. 7 / CLRS Cap. 26 |
| **Programación Lineal** | 1 | Polítopo Convexo, Región Factible en 2D y Modelado Entero (ILP) | Cormen et al. Cap. 29 |
| **Reducciones de Problemas** | 1 | Conjunto Independiente $\le_P$ Cobertura de Vértices (NP-Completitud y Dualidad de Cook-Levin) | Kleinberg & Tardos Cap. 8 |
| **Algoritmos de Aproximación** | 1 | 2-Aproximación para Cobertura de Vértices (mediante Matching Maximal) | Kleinberg & Tardos Cap. 11 / Vazirani |
| **Algoritmos Randomizados** | 1 | Extractor de Aleatoriedad de Von Neumann (Moneda Justa a partir de Moneda Sesgada) | Mitzenmacher & Upfal |

---

## Arquitectura de Software

Visual TDA sigue un conjunto estricto de invariantes arquitectónicos:

- **Desacoplamiento Estricto**:
  $$\text{Algoritmo (Python / TS)} \longrightarrow \text{Eventos de Traza (JSON)} \longrightarrow \text{Visualizador (SVG)} \longrightarrow \text{Interfaz de Usuario (React)}$$
  Los algoritmos desconocen el DOM y React; generan trazas determinísticas puras que el visualizador renderiza de forma reproducible e idéntica ante la misma semilla o entrada.
- **Zero Backend & Privacidad Local**:
  La aplicación no requiere servidores propios ni bases de datos. El código en Python se ejecuta localmente en el navegador y el progreso se guarda en almacenamiento local (`localStorage` / `sessionStorage`, con botón explícito de limpieza para computadoras compartidas). El formulario de feedback transmite únicamente el reporte ingresado a través de FormSubmit.
- **Escalabilidad Concurrente Ilimitada**:
  Al ser un artefacto estático distribuido mediante CDN, el costo computacional de ejecutar algoritmos o pruebas recae 100% en el procesador del cliente. La plataforma soporta con idéntica latencia a 1, 100, 1.000 o 100.000 estudiantes simultáneos.
- **Ejecución Aislada con Pyodide en Web Workers**:
  El código Python ingresado por el usuario se evalúa dentro de un Web Worker independiente sin acceso a `window` ni `document`, protegido por un *watchdog* de 5 segundos, límite de salida de 64 KB y política CSP sin `'unsafe-eval'`.
- **Navegación Persistente (Hash Routing)**:
  La URL sincroniza categoría, ejercicio y fase (`#/` · `#/categoria/<id>` · `#/ejercicio/<id>/<fase>`), preservando el contexto al presionar `F5`, usar Atrás/Adelante o compartir enlaces directos.
- **Compuerta Pedagógica y Modo Presentación Docente**:
  Las 37 soluciones oficiales en Python se cargan bajo demanda (`src/engine/canonicalSolutions.ts`) cuando el estudiante aprueba el ejercicio o elige revelar la solución, mientras que el Modo Docente ofrece una vista de presentación de sesión efímera (`sessionStorage`) para demostraciones en clase.

---

## Estructura del Repositorio

```text
visualtda/
├── exercises/          # Metadatos, soluciones canónicas, teoría e invariantes de los 37 ejercicios
├── src/
│   ├── app/            # Componente raíz App, layout principal y estilos CSS
│   ├── components/     # Vistas de fases (Descubrir, Resolver, Comprender), navegación y 37 visualizadores
│   │   ├── illustrations/ # Diagramas SVG vectoriales para encabezados
│   │   └── visualizers/   # Tableros, grafos, árboles y lienzos SVG determinísticos
│   ├── context/        # Estado de React (progreso del alumno, modo docente)
│   ├── engine/         # Registro de ejercicios, modelos algorítmicos, validadores y trazas
│   │   ├── algorithms/ # Implementaciones puras de trazas y validadores TypeScript
│   │   └── content/    # Pistas pedagógicas y código base por paradigma
│   ├── i18n/           # Sistema de internacionalización estricto (Español / Inglés)
│   ├── runtime/        # Web Worker de Pyodide y runners de validación
│   ├── styles/         # Variables CSS, tokens semánticos de diseño y estilos base
│   └── utils/          # Criptografía Web Crypto, formateo de código y utilidades
├── tests/              # 70 suites de pruebas unitarias/integración (518+ tests en Vitest) y suite E2E (Playwright)
├── scripts/            # Suite de aseguramiento en navegador real Chromium (CDP headless) y pruebas de carga
├── docs/               # Documentación técnica, registros de decisiones de arquitectura (ADR) y guías
├── public/             # Favicons y activos estáticos
├── index.html          # Entrada HTML con política de seguridad de contenido (CSP) endurecida y meta referrer
├── vite.config.ts      # Configuración de empaquetado Vite y fallback SPA 404.html
└── package.json        # Dependencias y scripts del proyecto
```

---

## Comandos y Desarrollo Local

### Requisitos Previos
- **Node.js**: versión 18.0 o superior
- **npm**: versión 9.0 o superior

### Instalación y Ejecución

```bash
# 1. Clonar el repositorio
git clone https://github.com/lucio-rm/visualtda.git
cd visualtda

# 2. Instalar dependencias
npm install

# 3. Iniciar servidor de desarrollo local
npm run dev

# 4. Abrir en el navegador: http://localhost:5173
```

### Verificación de Calidad y Pruebas

El proyecto implementa cuatro compuertas de calidad obligatorias antes de cualquier despliegue:

```bash
# 1. Verificación de tipos TypeScript en modo estricto
npm run typecheck

# 2. Análisis estático de código (ESLint)
npm run lint

# 3. Suite completa de pruebas unitarias e integración (503 pruebas en Vitest)
npm test

# 4. Generación del bundle estático de producción (dist/)
npm run build

# 5. Suite de pruebas End-to-End en navegador real Chromium (Playwright)
npm run test:e2e

# 6. Suite de pruebas funcionales en navegador real Chromium (CDP headless)
npm run test:browser
```

---

## Atajos de Teclado

| Atajo | Acción | Contexto |
|---|---|---|
| `Ctrl + K` / `Cmd + K` | Búsqueda rápida de ejercicios | Global |
| `?` | Abrir panel de ayuda y atajos de teclado | Global (fuera de campos de texto) |
| `Espacio` | Pausar / reanudar reproducción de traza | Fase Comprender |
| `Flecha Izquierda` | Retroceder un paso en la traza | Fase Comprender |
| `Flecha Derecha` | Avanzar un paso en la traza | Fase Comprender |
| `R` | Reiniciar traza al paso inicial | Fase Comprender |
| `Inicio` (`Home`) | Saltar al paso inicial de la traza | Fase Comprender |
| `Fin` (`End`) | Saltar al paso final de la traza | Fase Comprender |
| `Ctrl + Enter` | Ejecutar pruebas sobre la solución en Python | Editor de código en Fase Resolver |
| `Escape` | Cerrar cualquier modal abierto | Global |

---

## Marco Curricular e Institucional

Visual TDA ha sido desarrollado en consonancia con los contenidos y la rigurosidad pedagógica de la currícula universitaria de ciencias de la computación e ingeniería informática, alineado con la materia **Teoría de Algoritmos** del Departamento de Computación de la Facultad de Ingeniería de la Universidad de Buenos Aires (FIUBA).

---

## Contribución y Reporte de Inconvenientes

El proyecto adopta una política estricta de **Issues Only**:
- **Canal Primario**: Utilizar el botón integrado de **Feedback ("Consejos, Mejoras y Bugs")** dentro de la aplicación web de Visual TDA (en el pie de página).
- **Canal Secundario**: Abrir un Issue en [GitHub Issues](https://github.com/lucio-rm/visualtda/issues).
- No se aceptan Pull Requests externos, bifurcaciones de código ni modificaciones directas al repositorio. Para más información, consultar [CONTRIBUTING.md](CONTRIBUTING.md).

Agradecimiento especial a los profesores y referentes académicos de la cátedra:
- **Prof. Martín Buchwald**
- **Prof. Ezequiel Genender**
- **Prof. Jon Kleinberg** y **Prof. Éva Tardos** (autores de *Algorithm Design*)

---

## Licencia

Todos los derechos reservados (*All Rights Reserved*). Prohibida la copia, reproducción, distribución o modificación no autorizada de este software sin el consentimiento expreso por escrito del titular de los derechos de autor. Consulte [LICENSE](LICENSE) para más detalles.
