# ADR-0004: Carga Diferida de Soluciones de Referencia y Compuerta Pedagógica Honesta

## Estado
Reemplaza al enfoque anterior de cifrado simétrico en cliente (2026-12-04).

## Contexto
Anteriormente, el proyecto utilizaba un script de build (`scripts/encryptSolutions.mjs`) para cifrar con AES-256-GCM las soluciones `exercises/*/solution.py`, acompañándolo de una verificación SHA-256 contra una contraseña docente hardcodeada en el frontend.

La auditoría técnica (`VTD-SEC-01`) demostró que en una aplicación estática pura sin servidor y con código público:
1. Mantener una contraseña o secreto de derivación de clave dentro del código cliente no brinda confidencialidad real frente a un usuario que inspecciona el bundle o el repositorio.
2. Persistir claves o tokens determinísticos en `localStorage` generaba exposición indebida en computadoras compartidas.

## Decisión
Adoptar un modelo honesto de **compuerta estrictamente pedagógica** sin secretos embebidos en el cliente:
1. **Separación en Chunk Diferido (`src/engine/canonicalSolutions.ts`)**:
   - Las 37 soluciones canónicas en Python (`exercises/*/solution.py?raw`) se agrupan en un chunk dinámico dedicado (`canonical-solutions-*.js`) mediante `manualChunks` en `vite.config.ts`, evitando su carga en la vista inicial y durante la fase *Descubrir*.
2. **Modo Docente como Modo Presentación (`sessionStorage`)**:
   - El Modo Docente se confirma mediante diálogo explícito sin contraseña falsa, almacenándose únicamente en `sessionStorage` para no persistir en equipos compartidos tras cerrar la pestaña.
   - `cryptoAuth.ts` y `solutionCrypto.ts` coordinan la autorización de sesión (aprobación de pruebas, salto pedagógico voluntario o Modo Docente activo) y mantienen caché únicamente en memoria.

## Consecuencias
- **Transparencia Técnica**: Cero contraseñas, tokens determinísticos o secretos falsos en el código fuente o en `dist/`.
- **Seguridad en Laboratorios**: El cierre de la pestaña revoca automáticamente el Modo Docente.
- **Honestidad de Alcance**: La documentación establece con claridad que la restricción evita spoilers accidentales en el flujo de aprendizaje, sin pretender ser DRM ni control criptográfico anti-copia.
