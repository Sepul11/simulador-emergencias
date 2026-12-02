# Informe de implementación — Fase de backend y persistencia

**Proyecto:** Simulador Educativo de Emergencias
**Fecha:** 1 de diciembre de 2026
**Rama:** `feature/finalizacion-backend`
**Estado al cierre de la implementación local:** implementación terminada; la aplicación de la migración remota aún no estaba confirmada en la fecha de elaboración de este informe. Véase la actualización de estado al final.

## Resumen

Se completó el flujo local de integración entre React, Express, Supabase Auth y la capa PostgreSQL prevista. Se conservó Supabase Auth, se añadieron perfiles con aprobación, roles y RLS; se incorporó una API protegida, persistencia para escenarios y resultados, validación de recorridos, importación explícita de datos locales, recuperación de contraseña y controles administrativos.

No se ejecutaron migraciones remotas ni se modificó una base de datos. La conexión de solo lectura a Supabase falló incluso con permiso de red aprobado, aunque ambas configuraciones locales contienen URL HTTPS y clave publicable. Por esa razón no se pudo comprobar el esquema remoto existente ni probar RLS/Auth contra el proyecto real. La migración SQL está lista para revisión y aplicación en el entorno correcto.

## Cambios realizados

- Se creó la rama `feature/finalizacion-backend`; no se hizo commit, push, merge ni despliegue.
- Supabase Auth mantiene el inicio y cierre de sesión, recuperación de contraseña, persistencia de sesión y actualización del access token. El backend valida cada bearer token con `auth.getUser`.
- Los usuarios registrados reciben `facilitator/pending`; solo un perfil `active` puede usar módulos privados. Administradores activos pueden aprobar o deshabilitar facilitadores. El frontend no tiene operación para asignar roles.
- Se añadió validación de formularios, mensajes en español, estados de carga, página de acceso pendiente y restablecimiento de contraseña.
- El backend valida entradas, limita JSON, configura CORS por variable de entorno, normaliza errores y conserva `/api/health`. El health check indica si PostgREST responde, sin incluir credenciales.
- Escenarios, escenas y opciones se guardan mediante una función SQL transaccional. Sesiones, decisiones y resultados se registran en PostgreSQL con una clave cliente idempotente para evitar duplicados al recargar.
- Editor, listado de simulaciones, resultados e historial consumen la API. Las estadísticas incluyen tipos personalizados y reportes del dashboard abren la página de estadísticas.
- Se valida que escenarios publicados tengan contenido, opciones con destino dentro del escenario, máximo tres opciones por escena, todas las escenas alcanzables, finales alcanzables y ningún ciclo. Hay controles equivalentes en API y trigger PostgreSQL.
- El progreso temporal se recupera desde `sessionStorage` aislado por usuario. Escenarios e historial antiguos de `localStorage` solo se importan tras confirmación explícita; escenarios importados quedan como borradores y la copia local no se borra.
- Se quitó el caché runtime de Supabase y se elimina el antiguo caché `supabase-cache` al cargar la app.
- Se incorporó `oxlint` y se actualizaron las herramientas vulnerables. `npm audit` reporta cero vulnerabilidades.

## Arquitectura resultante

1. **Frontend React/Vite:** Supabase Auth inicia sesión y mantiene la sesión; `Api.js` obtiene el access token y llama a Express. Las simulaciones predefinidas de sismo e incendio siguen embebidas en el frontend.
2. **Backend Express/TypeScript:** middleware valida JWT con Supabase Auth, lee el perfil y exige estado activo. Las consultas usan la clave publicable junto con el JWT del usuario; no se usa la service role key.
3. **PostgreSQL/Supabase:** RLS es la última barrera de autorización. Los borradores pertenecen a su autor; escenarios publicados son visibles para usuarios activos; sesiones, decisiones e historial pertenecen al usuario autenticado.
4. **PWA:** precache de assets estáticos; no configura caché runtime de Auth, API o PostgREST.

## Modelo de base de datos

La migración `simulador-emergencias-backend/supabase/migrations/202612010001_initial_persistence.sql` crea:

- `profiles`: FK 1:1 a `auth.users`, correo del facilitador adulto, rol, estado y fechas. El trigger crea perfiles nuevos como facilitador pendiente; no almacena contraseñas.
- `scenarios`: propietario, contenido, estado y escena inicial.
- `scenario_scenes`: escenas ordenadas y resultado/mensaje final.
- `scenario_options`: opciones, destino, corrección y feedback; triggers impiden referencias entre escenarios.
- `simulation_sessions`: usuario, tipo/nombre de escenario, comienzo/fin y `client_id` idempotente.
- `simulation_decisions`: snapshots de título, texto, corrección y feedback para que el historial no dependa de ediciones posteriores.
- `simulation_results`: resultado y métricas de una sesión.

Incluye PK/FK, índices, restricciones de integridad, triggers de actualización, perfiles pendientes para cuentas Auth existentes sin perfil y políticas RLS. No se deben introducir nombres ni otros datos personales de menores en escenarios o resultados.

## Endpoints

Excepto health, las rutas requieren `Authorization: Bearer <access_token>` de Supabase Auth.

| Método | Ruta | Acceso/uso |
|---|---|---|
| GET | `/api/health` | API y disponibilidad de Supabase/PostgREST |
| GET | `/api/me` | Usuario actual y perfil/rol/estado |
| GET | `/api/scenarios` | Escenarios propios y publicados disponibles |
| GET | `/api/scenarios?mine=true` | Escenarios propios del editor |
| POST | `/api/scenarios` | Crear escenario |
| PUT | `/api/scenarios/:id` | Editar escenario permitido |
| DELETE | `/api/scenarios/:id` | Eliminar escenario propio |
| GET | `/api/sessions` | Historial privado del usuario |
| POST | `/api/sessions` | Guardar sesión, decisiones y resultado |
| DELETE | `/api/sessions` | Borrar historial propio |
| GET | `/api/admin/profiles` | Listar perfiles, administrador activo |
| PATCH | `/api/admin/profiles/:id/status` | Cambiar estado de facilitador; no cambia rol |

## Errores corregidos y límites conocidos

- Los escenarios personalizados ya pueden mostrar resultados y estadísticas; se valida el grafo antes de publicar.
- Datos locales no se mezclan silenciosamente entre cuentas. La importación requiere confirmación explícita y conserva la fuente.
- Las cuentas públicas no obtienen acceso automático. Si aún no existe una cuenta administradora activa, debe autorizarse mediante el procedimiento administrativo controlado; el frontend no permite asignar ese rol.
- El frontend no cachea respuestas privadas. El backend usa configuración de URL/CORS en vez de una URL fija en código.
- En la fecha de elaboración de este informe, la aplicación de la migración y la existencia del esquema remoto no estaban confirmadas; la auditoría de solo lectura no pudo conectarse.
- Las pruebas locales usan servidores falsos; no comprueban RLS, tablas ni Auth remotos. El progreso no finalizado se guarda temporalmente en la pestaña; la persistencia funcional real requiere pruebas contra el proyecto Supabase.
- `oxlint` termina correctamente, pero reporta advertencias React existentes/de sincronización de estado en efectos y exportación de hooks. No impiden el build.

## Archivos principales

- Base/API: `simulador-emergencias-backend/src/app.ts`, `src/server.ts`, `src/config/supabase.ts`, `src/middleware/auth.ts`, `src/routes/api.ts`, `src/utils/scenarioValidation.ts`.
- Persistencia: `simulador-emergencias-backend/supabase/migrations/202612010001_initial_persistence.sql`.
- Auth/UI: `src/context/AuthContext.jsx`, `src/components/ProtectedRoute.jsx`, `src/pages/LoginPage.jsx`, `RegisterPage.jsx`, `AccessPendingPage.jsx`, `ResetPasswordPage.jsx`, `AdminUsersPage.jsx`.
- Integración de simulación: `src/services/Api.js`, `src/context/SimulacionContext.jsx`, páginas `Editor*`, `SimulacionesPage.jsx`, `EscenaPage.jsx`, `ResultadoPage.jsx`, `EstadisticasPage.jsx` y `DashboardPage.jsx`.
- Configuración y pruebas: ambos `.env.example`, `vite.config.js`, scripts/dependencias y carpetas `test/` de frontend/backend.
- Documentación: `README.md` y `simulador-emergencias-frontend/README.md`.

El archivo preexistente no versionado `INFORME_ESTADO_PROYECTO.md` se conservó sin cambios.

## Variables de entorno

No se incluyen valores secretos. Se necesitan:

- Frontend: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_URL`.
- Backend: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `CORS_ORIGINS`, `HOST`, `PORT`.

No configures una service role key en el navegador ni en `SUPABASE_PUBLISHABLE_KEY`. Los `.env` reales siguen excluidos de Git.

## Verificaciones ejecutadas

| Verificación | Resultado |
|---|---|
| Frontend Auth con servidor falso | 3/3: contraseña válida, contraseña inválida, persistencia, recuperación y cierre |
| API/backend con Supabase HTTP falso | 7/7: token, usuario pendiente, permisos admin, no asignación de rol desde API, escenario válido/inválido/cíclico/inaccesible/sin salida, borrador y sesión |
| `npm run build` frontend (Vite 7.3.8/PWA 1.1.0) | Correcto; artefactos emitidos fuera del repositorio |
| `npm run lint` frontend | Exit 0; advertencias React enumeradas arriba |
| `npm test` backend | Correcto; compila TypeScript y ejecuta 7 pruebas |
| `npm run typecheck` backend | Correcto |
| `npm audit --audit-level=moderate` frontend | Cero vulnerabilidades |
| `git diff --check` | Correcto |
| GET remoto a Supabase | No conectó aun con autorización de lectura; no se imprimieron URL ni clave |

Las pruebas con servidores falsos no son pruebas de integración con el proveedor real. No se ejecutaron flujos de login real, aislamiento RLS entre dos cuentas reales ni migraciones remotas.

## Inicio de la aplicación

1. Copia `simulador-emergencias-frontend/.env.example` y `simulador-emergencias-backend/.env.example` a `.env` en sus respectivas carpetas y completa variables localmente.
2. La migración fue ejecutada después por el responsable del proyecto; no se debe volver a ejecutar durante el despliegue.
3. Registra una cuenta adulta verificada y asígnale el rol administrador mediante SQL administrativo documentado en el README raíz.
4. Terminal backend: `cd simulador-emergencias-backend; npm install; npm run dev`.
5. Terminal frontend: `cd simulador-emergencias-frontend; npm install; npm run dev`.

## Acción externa pendiente al elaborar este informe

Este apartado describe las acciones pendientes al elaborar el informe, no el estado actual.

## Actualización del estado — 1 de diciembre de 2026

El responsable del proyecto confirmó que ejecutó manualmente la migración en el proyecto Supabase existente. Informó que las siete tablas existen, RLS está habilitado y `prueba_conexion` se conservó. También confirmó inicio de sesión y recuperación de contraseña desde la aplicación. No se ejecutó ni volvió a ejecutar la migración durante esta fase. Sigue pendiente verificar funcionalmente la persistencia real y el aislamiento entre cuentas; las pruebas locales con servidores simulados no lo demuestran.
