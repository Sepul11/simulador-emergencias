# Informe de estado — Simulador de Emergencias

**Revisión del código:** 21 de noviembre de 2026
**Propósito:** contexto breve para continuar la planificación del proyecto con otra IA.

## Resumen

Aplicación web educativa para que un facilitador conduzca simulacros grupales de emergencias. El repositorio contiene una interfaz funcional para iniciar sesión, consultar información de seguridad, ejecutar simulaciones ramificadas, revisar resultados y crear escenarios propios. Está en desarrollo; varias funciones todavía usan datos locales y no están conectadas a una base de datos compartida.

## Qué existe

- **Acceso:** registro, inicio y cierre de sesión con Supabase Auth. Las páginas de la aplicación requieren sesión.
- **Panel:** accesos a módulos de seguridad y simulaciones. El módulo de reportes aparece deshabilitado como “Próximamente”.
- **Simulaciones:** dos recorridos predefinidos, sismo e incendio, con decisiones ramificadas, escenas finales y retroalimentación.
- **Información de seguridad:** secciones sobre evacuación, puntos de encuentro, alarmas y extintores. El propio sistema marca este contenido como provisional, pendiente de validación por SST.
- **Ejecución del simulacro:** selección de decisiones en grupo, avance y retroceso entre escenas, progreso y modo de presentación/proyector.
- **Resultados:** muestra el desempeño general y la revisión de cada decisión, con explicaciones.
- **Editor:** permite crear, editar, publicar, ocultar y borrar escenarios propios, incluyendo escenas, opciones, rutas, respuestas correctas y feedback.
- **Estadísticas:** historial, porcentajes y resúmenes de sesiones guardadas en el navegador.
- **Guía:** instrucciones de uso para el facilitador.
- **PWA:** Vite está configurado para ofrecer instalación como aplicación y actualización automática del service worker.

## Arquitectura y persistencia actual

- **Frontend:** React 18, JavaScript, Vite y React Router; carpeta `simulador-emergencias-frontend/`.
- **Backend:** Node.js, Express y TypeScript; carpeta `simulador-emergencias-backend/`.
- **Supabase:** el frontend usa Supabase Auth directamente para registro e inicio de sesión. El backend tiene un cliente Supabase configurado, pero no se encontraron rutas de negocio que lo utilicen.
- **API del backend:** por ahora solo `GET /api/health`. El frontend tiene un helper para consultar esa ruta, pero no se encontraron llamadas a otros endpoints.
- **Base de datos:** no hay esquema, migraciones, SQL ni operaciones CRUD de escenarios o resultados. El historial y los escenarios personalizados se guardan en `localStorage`; por tanto, quedan en ese navegador y no se comparten entre usuarios o dispositivos.
- **Configuración:** el backend incluye `.env.example`; para Supabase en el frontend se esperan `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`, pero no hay un ejemplo de variables específico para ese frontend en el repositorio.
- **Pruebas:** no se encontraron suites de pruebas automatizadas. Los scripts disponibles incluyen build/lint en el frontend y build/typecheck en el backend.

## Pendientes o aspectos a revisar

1. **Conectar datos a una persistencia compartida:** definir el modelo de escenarios, escenas, opciones, usuarios y resultados; decidir si el acceso será desde el backend o directamente con Supabase y políticas adecuadas.
2. **Completar el backend:** implementar las rutas y validaciones necesarias si el backend será la capa de negocio.
3. **Corregir el resultado de escenarios personalizados:** el editor y la ejecución aceptan escenarios propios, pero `ResultadoPage` busca la simulación únicamente entre las predefinidas; al finalizar una personalizada puede mostrarse “No hay simulación activa”.
4. **Incluir escenarios personalizados en estadísticas:** actualmente los filtros y conteos por tipo se basan en la lista predefinida.
5. **Definir el acceso de facilitadores:** el registro está disponible públicamente en la pantalla; no se ve un proceso de aprobación o una comprobación de rol.
6. **Validar contenido con SST:** la información y las recomendaciones de emergencia están explícitamente identificadas como provisionales.
7. **Actualizar documentación y configuración:** el README principal habla de carpetas `frontend/` y `backend/` y dice que la integración de base de datos está pendiente; los nombres reales de las carpetas son distintos y Supabase Auth ya está integrado. El README del frontend aún es el texto genérico de la plantilla React/Vite.
8. **Añadir pruebas** para autenticación/rutas, recorridos ramificados, editor y persistencia cuando se defina su comportamiento esperado.

## GitHub, plantilla y atribución

- El árbol de trabajo estaba limpio al revisar. La rama local `rama/simon` apunta al merge `56007f3` de PR `#1`, que también es `origin/main`; está tres commits adelante de `origin/rama/simon`, que sigue apuntando a un commit previo. Esos tres commits ya están en `origin/main`.
- El historial visible registra el esqueleto inicial (`5b63cd2`) y configuración inicial de Supabase (`b99041c`) bajo `Sepul11`; la implementación de frontend/backend de Sprint 1 (`5a06f90`) aparece bajo `Jose Luis`, y el merge del PR bajo `José Luis Muñoz Ruiz`.
- Esto describe el **historial compartido del repositorio**, no quién escribió cada línea ni qué trabajo es personalmente tuyo. Con el checkout disponible no se puede separar con certeza tu aporte individual del de tus compañeros; conviene confirmarlo con el equipo si esa atribución importa.
- Sí quedan rastros claros de plantilla: `simulador-emergencias-frontend/README.md` conserva la descripción genérica de React + Vite y hay recursos `react.svg`/`vite.svg`. Las dependencias instaladas (`node_modules`) no están versionadas.
## Actualización posterior — 1 de diciembre de 2026

La auditoría anterior es una fotografía del repositorio al 21 de noviembre de 2026, no el estado actual. Desde entonces se completaron cambios de frontend/backend, autenticación autorizada, persistencia, contenidos institucionales y preparación de despliegue. El responsable confirmó que aplicó manualmente la migración de Supabase: siete tablas con RLS habilitado y `prueba_conexion` conservada. También confirmó que pudo iniciar sesión y recuperar la contraseña desde la aplicación. Aún está pendiente probar la persistencia funcional real y el aislamiento de datos contra Supabase; no se volvió a ejecutar la migración.
