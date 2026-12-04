# Política de Privacidad y Manejo de Datos — Visual TDA

Visual TDA es una plataforma educativa estática alojada en **GitHub Pages** (`https://lucio-rm.github.io/visualtda/`). No cuenta con cuentas de usuario, inicio de sesión, cookies propias ni herramientas de analítica o seguimiento.

Esta política distingue explícitamente entre:
1. **Datos almacenados localmente en el navegador del usuario.**
2. **Datos técnicos estándar procesados por el hosting estático y el CDN.**
3. **Datos enviados voluntariamente por el usuario mediante el formulario de Feedback.**

---

## 1. Inventario Verificable de Almacenamiento Local y Envíos

| Dato | Se almacena | Ubicación | Propósito | Retención |
| :--- | :---: | :--- | :--- | :--- |
| **Preferencia de idioma (`es`/`en`)** | Sí (local) | `localStorage` (`visual_tda_lang`) | Recordar el idioma elegido (español por defecto en primera visita). | Hasta que el usuario limpie los datos del navegador o use el borrado local en *Atajos / Exportar Trabajo*. |
| **Tema visual (`dark`/`light`/`system`)** | Sí (local) | `localStorage` (`visual_tda_theme`) | Mantener el modo claro u oscuro elegido. | Hasta borrado manual de datos locales. |
| **Preferencia de audio de traza** | Sí (local) | `localStorage` (`visual_tda_audio_enabled`) | Recordar si se habilitaron tonos suaves en la línea de tiempo. | Hasta borrado manual de datos locales. |
| **Registros de progreso académico** | Sí (local) | `localStorage` (`visual_tda_student_progress_records`) | Registrar estado de cada ejercicio (`exploring`, `attempted`, `testing`, `passed`, `completed`) y conteo de pruebas. | Hasta borrado manual de datos locales. |
| **Lista de ejercicios completados** | Sí (local) | `localStorage` (`visual_tda_completed_exercises`) | Mostrar insignias y barra global de progreso en el catálogo. | Hasta borrado manual de datos locales. |
| **Historial de intentos y soluciones aprobadas** | Sí (local) | `localStorage` (`visual_tda_attempts_<id>`, `visual_tda_approved_solution_<id>`) | Permitir al estudiante consultar su código aprobado y hasta 50 intentos previos o exportarlos. | Hasta borrado manual de datos locales. |
| **Borrador actual de código Python** | Sí (local, temporal) | `sessionStorage` (`visual_tda_code_<id>`) | Evitar pérdida del código al cambiar de fase o recargar (`F5`) en la misma pestaña. | Se elimina automáticamente al cerrar la pestaña o ventana. |
| **Autochequeo temporal de recurrencia DP** | Sí (local, temporal) | `sessionStorage` | Conservar la ecuación ingresada por el estudiante durante la sesión de ejercicio DP. | Se elimina automáticamente al cerrar la pestaña o ventana. |
| **Modo Docente (Presentación) y desbloqueos de sesión** | Sí (local, temporal) | `sessionStorage` (`visual_tda_instructor_presentation_session`, `visual_tda_session_unlocked_exercises`) | Mantener el modo demostración o desbloqueo voluntario de traza ante `F5` dentro de la misma pestaña, sin persistir en PCs compartidas. | Se elimina automáticamente al cerrar la pestaña o desactivar el modo. |
| **Cookies / Analítica / Telemetría** | **No** | Ninguna | No se utilizan cookies ni scripts de medición de audiencia ni trackers de terceros. | No aplica. |
| **Mensaje y correo opcional de Feedback** | Solo si el usuario envía el formulario | Enviado vía HTTPS a **FormSubmit (`formsubmit.co`)** → casilla del equipo mantenedor | Recibir reportes de errores o sugerencias de mejora y responder al remitente si ingresó correo (puede marcarse envío anónimo). | Depende de la gestión del servicio externo FormSubmit y de la bandeja del mantenedor hasta su atención o pedido de borrado. |

---

## 2. Servicios Externos y Datos Técnicos de Red

1. **Hosting Estático (GitHub Pages — `lucio-rm.github.io`)**:
   Al visitar el sitio, GitHub Pages recibe la información técnica habitual de cualquier petición HTTPS (dirección IP, `User-Agent`, fecha/hora y URL solicitada; el fragmento `#/...` después de `#` no se envía en las peticiones HTTP al servidor). Consultá la declaración de privacidad de GitHub para detalles de infraestructura.
2. **Distribución de WebAssembly (jsDelivr — `https://cdn.jsdelivr.net/pyodide/v0.26.4/full/`)**:
   Al ejecutar código en Python desde la pestaña *Resolver*, el navegador descarga los artefactos estáticos de Pyodide desde jsDelivr bajo `strict-origin-when-cross-origin`. **El código fuente Python y las salidas de prueba del alumno NO salen del navegador**; se procesan íntegramente en el dispositivo del usuario.
3. **Procesamiento de Feedback (FormSubmit — `formsubmit.co`)**:
   Solo cuando el estudiante o docente abre el modal *Consejos, Mejoras y Reporte de Bugs* y presiona **Enviar Mensaje**, se transmiten por HTTPS únicamente los campos del formulario: categoría, ejercicio en curso, descripción del mensaje y correo de contacto (omitido cuando se activa *"Enviar de forma anónima"*). El modal incluye un aviso explícito de privacidad antes del envío.

---

## 3. Computadoras Compartidas y Control de Datos por el Usuario

Dado que el progreso, los intentos y el código aprobado permanecen en `localStorage` para ofrecer continuidad sin cuentas, en **computadoras compartidas de laboratorio o aulas** recomendamos borrar los datos antes de retirarse:

- **Desde la interfaz de Visual TDA**: Abrir el botón **Atajos (?)** en el encabezado → pestaña **Exportar Trabajo** → sección **Computadora compartida / Datos locales** → **Borrar datos locales de este navegador** (con confirmación en dos pasos).
- **Desde el navegador**: Borrar los datos de sitio para `lucio-rm.github.io` en la configuración de privacidad del navegador.
