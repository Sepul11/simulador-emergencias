# Simulador Educativo de Emergencias

Aplicación web educativa para que docentes y personal educativo adulto de la **Fundación Crece y Aprende en Valores**, jardín infantil de Cali, Colombia, preparen actividades sobre respuesta ante emergencias. Los niños son beneficiarios indirectos; la cuenta, conducción de las actividades y registro de resultados corresponden a personas adultas autorizadas. No se deben registrar nombres ni otros datos personales de menores.

Esta versión candidata incluye simulaciones interactivas de sismo e incendio basadas en los PON 01 y 02, guía de capacitación, modo proyección, módulo informativo, editor de escenarios, administración de usuarios e historial. Los escenarios son material educativo complementario: no sustituyen el plan oficial ni las instrucciones de los organismos de emergencia.

## Estado para entrega

El responsable del proyecto confirmó que ejecutó manualmente la migración en el proyecto Supabase existente: las siete tablas existen, tienen RLS habilitado y `prueba_conexion` se conservó. También confirmó inicio de sesión y recuperación de contraseña desde la aplicación. La verificación funcional de persistencia real (crear, leer, editar, borrar y aislar datos entre cuentas) sigue pendiente; esta documentación no afirma que esas pruebas se hayan ejecutado.

El PDF adjunto usado para adaptar los PON 01 y 02 muestra en su portada **versión 2.0, septiembre de 2025**. Esto difiere de la fecha septiembre de 2026 indicada en el contexto del proyecto y requiere confirmación institucional. También requieren validación de la fundación la versión vigente del plan y los datos operativos que el documento deja por definir: punto de encuentro exacto, rutas y planos específicos, señal de alarma institucional y aforo por jornada.

## Funcionalidades implementadas

- Inicio de sesión, registro de cuentas pendientes, cierre de sesión, recuperación y actualización de contraseña mediante Supabase Auth.
- Protección de rutas: solo cuentas activas acceden a los módulos privados; la administración se limita a perfiles administradores activos.
- Gestión administrativa para autorizar, deshabilitar o devolver a pendiente cuentas de personal educativo. La interfaz no permite asignar roles.
- Panel de inicio, preparación institucional, guía para personal educativo y presentación mediante proyector.
- Simulaciones ramificadas de sismo e incendio, con finales excelente, aceptable y crítico. La retroalimentación muestra la decisión tomada y las opciones recomendadas configuradas para esa escena.
- Editor de escenarios con borradores, publicación, edición y eliminación. PostgreSQL valida destinos, ciclos y alcance de escenas al publicar.
- Historial y estadísticas por cuenta.
- Diálogos integrados para operaciones destructivas y mensajes de estado.
- Importación local explícita: los escenarios antiguos se copian como borradores y los resultados se asocian a la cuenta actual solo tras confirmación. Los originales locales no se eliminan.
- PWA con recursos estáticos precargados. Las respuestas de API no se agregan a la caché del service worker.

## Arquitectura y tecnologías

- **Frontend:** React 18, Vite 7, React Router 7 y cliente Supabase JS. Autenticación directamente con Supabase Auth; llamadas autenticadas a la API con el access token.
- **Backend:** Node.js, Express 4 y TypeScript 5. Valida el access token con Supabase Auth y usa el JWT del usuario al consultar PostgREST para mantener la aplicación de RLS.
- **Datos:** Supabase PostgreSQL. La migración `simulador-emergencias-backend/supabase/migrations/202612010001_initial_persistence.sql` crea perfiles, escenarios, escenas, opciones, sesiones, decisiones y resultados, además de restricciones, funciones, triggers, índices y políticas RLS.
- **Roles internos:** `administrator` y `facilitator`; estados `pending`, `active` y `disabled`. En la interfaz `facilitator` se presenta como **Personal educativo**. Estos identificadores internos no se deben traducir ni cambiar en el cliente.
- No se usa ni se requiere una service role key. El backend opera con la clave publicable y el token de la persona autenticada.

## Estructura

```text
simulador-emergencias/
├── README.md
├── simulador-emergencias-frontend/
│   ├── public/                 # favicon, logo y recursos PWA
│   ├── src/
│   │   ├── components/         # navegación, protección de rutas y diálogos
│   │   ├── config/             # cliente Supabase
│   │   ├── context/            # autenticación y estado de simulación
│   │   ├── data/               # simulaciones y contenido institucional
│   │   ├── pages/              # pantallas de la aplicación
│   │   ├── services/           # cliente HTTP de la API
│   │   └── utils/              # validación y compatibilidad de datos locales
│   └── test/                   # pruebas del flujo de Auth
└── simulador-emergencias-backend/
    ├── src/
    │   ├── config/             # configuración de Supabase
    │   ├── middleware/         # autenticación y autorización
    │   ├── routes/             # endpoints de la API
    │   ├── types/              # tipos de Express
    │   └── utils/              # validación de escenarios
    ├── supabase/migrations/    # migraciones SQL versionadas
    └── test/                   # pruebas HTTP con Supabase simulado
```

## Requisitos e instalación

Se requiere Node.js compatible con Vite 7 (Node 20.19+ o 22.12+) y npm.

1. Instala dependencias en cada proyecto con `npm ci`.
2. Copia cada `.env.example` a `.env` en su respectiva carpeta y completa solo variables locales de desarrollo.
3. Configura Supabase según la sección siguiente antes de usar funciones autenticadas.
4. En terminales separadas, inicia backend y frontend:

```powershell
cd simulador-emergencias-backend
npm run dev
```

```powershell
cd simulador-emergencias-frontend
npm run dev
```

Por defecto, el backend de desarrollo escucha en `127.0.0.1:3000` y Vite en `localhost:5173`. La API conserva `GET /api/health`. En una plataforma de contenedores, configura `HOST=0.0.0.0`, el puerto asignado, las URL públicas y los orígenes permitidos de esa plataforma. En producción define explícitamente `VITE_API_URL`; si frontend y API comparten origen y un proxy enruta `/api`, esa ruta relativa puede usarse como alternativa.

## Variables de entorno

| Variable | Proyecto | Descripción |
|---|---|---|
| `VITE_SUPABASE_URL` | Frontend | URL del proyecto Supabase |
| `VITE_SUPABASE_ANON_KEY` | Frontend | Clave publicable/anon para el cliente web; nunca una clave service role |
| `VITE_API_URL` | Frontend | URL base de la API, incluyendo `/api`; en desarrollo el valor local del ejemplo apunta al backend local |
| `SUPABASE_URL` | Backend | URL del mismo proyecto Supabase |
| `SUPABASE_PUBLISHABLE_KEY` | Backend | Clave publicable del proyecto, no una service role key |
| `PORT` | Backend | Puerto de escucha |
| `HOST` | Backend | Interfaz de escucha; `0.0.0.0` en despliegues que lo requieran |
| `CORS_ORIGINS` | Backend | Lista separada por comas de orígenes del frontend autorizados |

Los archivos `.env` locales están ignorados por Git. Los `.env.example` contienen nombres y valores de desarrollo vacíos o locales; no se deben copiar claves privadas a archivos versionados. La clave `VITE_SUPABASE_ANON_KEY` es publicable por diseño, pero sus permisos siguen sujetos a RLS.

## Configuración de Supabase

1. Usa el proyecto Supabase existente; conserva `public.prueba_conexion` y los usuarios de Supabase Auth.
2. La migración `simulador-emergencias-backend/supabase/migrations/202612010001_initial_persistence.sql` ya fue ejecutada manualmente por el responsable del proyecto. No la vuelvas a ejecutar como parte del despliegue.
3. Configura los redirect URLs de Supabase Auth para los dominios usados y la ruta `/restablecer-contrasena`. Habilita y verifica el envío de correo para recuperación de contraseña.
4. El responsable informó que las siete tablas existen y RLS está habilitado. La verificación funcional de políticas, triggers y persistencia entre cuentas aún debe probarse con las cuentas autorizadas correspondientes.
5. Si aún no existe una cuenta administradora activa, promueve la cuenta adulta verificada mediante una operación directa, controlada y autorizada en el SQL Editor. El frontend no ofrece una operación para cambiar roles.
6. Prueba con cuentas distintas el flujo de Auth, aprobación administrativa y aislamiento de escenarios/historial antes de habilitar el servicio.

La aplicación remota de la migración fue confirmada por el responsable del proyecto, no ejecutada por esta preparación. Las pruebas automatizadas del backend usan respuestas HTTP simuladas; no equivalen a pruebas de las funciones SQL, RLS ni de la persistencia contra PostgreSQL real.

## Acceso y permisos

- El registro crea una identidad en Supabase Auth y un perfil `facilitator/pending`; el estado pendiente no autoriza el ingreso a módulos privados.
- Un administrador activo puede cambiar el estado de cuentas `facilitator` a `active`, `disabled` o `pending` desde **Gestión de usuarios**.
- La promoción a `administrator` se hace fuera del frontend. No se guardan contraseñas en tablas propias.
- El backend autentica el bearer token, verifica estado y rol para rutas protegidas, y las políticas RLS limitan las filas al usuario propietario o a las condiciones de publicación. El acceso de administración requiere además rol de administrador.

## API disponible

| Método | Endpoint | Acceso y propósito |
|---|---|---|
| `GET` | `/api/health` | Público; estado del servicio y conectividad básica de PostgREST |
| `GET` | `/api/me` | Token Supabase; perfil de la sesión |
| `GET` | `/api/scenarios` | Cuenta activa; escenarios propios y publicados disponibles |
| `GET` | `/api/scenarios?mine=true` | Cuenta activa; escenarios propios para el editor |
| `POST` | `/api/scenarios` | Cuenta activa; crear escenario |
| `PUT` | `/api/scenarios/:id` | Cuenta activa; actualizar escenario propio autorizado por RLS |
| `DELETE` | `/api/scenarios/:id` | Cuenta activa; eliminar escenario propio tras confirmación en UI |
| `GET` | `/api/sessions` | Cuenta activa; historial propio |
| `POST` | `/api/sessions` | Cuenta activa; guardar sesión, decisiones y resultado mediante función SQL transaccional |
| `DELETE` | `/api/sessions` | Cuenta activa; eliminar historial propio tras confirmación en UI |
| `GET` | `/api/admin/profiles` | Solo administrador activo |
| `PATCH` | `/api/admin/profiles/:id/status` | Solo administrador activo; cambiar estado, no rol |

## Comprobaciones locales

```powershell
cd simulador-emergencias-frontend
npm run lint
npm test
npm run build
```

```powershell
cd simulador-emergencias-backend
npm run build
npm test
```

El test de frontend cubre Auth con un proveedor HTTP simulado. Los tests del backend y el health check permiten verificar flujos HTTP y disponibilidad básica, pero una respuesta positiva de `/api/health` tampoco certifica que migraciones, políticas RLS o datos funcionales estén correctos.

## Pendientes reales antes de entrega institucional/producción

- Probar funcionalmente la persistencia en Supabase y el aislamiento RLS entre dos cuentas adultas activas distintas. La migración y RLS habilitado fueron reportados como aplicados por el responsable; no se han verificado mediante estas pruebas funcionales.
- Confirmar que existe una cuenta administradora activa autorizada para la gestión de usuarios.
- Configurar URL de API, CORS, HOST, redirect URLs y HTTPS del entorno final.
- Confirmar la fecha/versionado del PDF y el plan institucional vigente. Validar punto de encuentro, planos/rutas, alarma y aforo por jornada.
- Obtener revisión institucional de los textos educativos y de los recorridos interactivos antes de usarlos como instrucción operativa.

## Preparación de despliegue (Vercel + Render)

El repositorio es un monorepo con frontend y backend independientes. Conecta el mismo repositorio GitHub a cada plataforma y configura sus directorios raíz por separado. No se fijan dominios en el código: usa los dominios HTTPS asignados por las plataformas y reemplázalos en las variables y en Supabase cuando existan.

### Vercel (frontend)

- **Root Directory:** `simulador-emergencias-frontend`.
- **Framework Preset:** Vite.
- **Install Command:** `npm ci`.
- **Build Command:** `npm run build`.
- **Output Directory:** `dist`.
- **Variables de entorno** (Production y, si se usan, Preview/Development): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` y `VITE_API_URL`. Esta última debe ser el origen HTTPS asignado al backend Render, terminado en `/api`.
- `vercel.json` reescribe las rutas de la SPA a `index.html` para permitir recargas directas en React Router. Vite genera los recursos PWA durante el build.

### Render (backend)

- **Blueprint:** `render.yaml` en la raíz del repositorio. También puede crearse un servicio Web con los valores indicados debajo.
- **Root Directory:** `simulador-emergencias-backend`.
- **Runtime:** Node.
- **Build Command:** `npm ci && npm run build`.
- **Start Command:** `npm start`.
- **Health Check Path:** `/api/health`.
- Configura `NODE_ENV=production`, `HOST=0.0.0.0`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` y `CORS_ORIGINS`. Render proporciona `PORT`; no se debe fijar manualmente. `CORS_ORIGINS` contiene el origen HTTPS exacto del frontend, sin ruta ni comodín. Añade orígenes Preview solo si realmente se autorizan.
- El backend valida al arrancar la configuración de Supabase y CORS; falla de forma segura si falta una variable requerida o el origen no es HTTPS/exacto.

### Supabase existente (sin crear un proyecto nuevo)

- En **Authentication > URL Configuration**, establece **Site URL** con el origen real de Vercel y permite la URL exacta de recuperación `https://<dominio-real-vercel>/restablecer-contrasena`. Añade URL de Preview solo si se necesitan y limita la lista a dominios controlados. La aplicación construye el redirect de recuperación desde el origen actual.
- Verifica el proveedor de correo y sus plantillas/configuración antes de probar recuperación.
- Usa la URL del proyecto y su clave publicable/anon en los entornos indicados. **Nunca** pongas `service_role` en Vercel ni en el bundle del navegador.
- El responsable del proyecto confirmó que ejecutó la migración `202612010001_initial_persistence.sql`; informó que las siete tablas existen, RLS está habilitado y `public.prueba_conexion` permanece. No se volverá a ejecutar. La verificación funcional de persistencia real sigue pendiente.

### Orden recomendado de configuración

1. Crear los proyectos Vercel y Render desde el repositorio con los directorios y comandos anteriores; copiar los dominios que asignen.
2. Configurar las variables de entorno en los paneles de plataforma. En Render, `sync: false` en el Blueprint requiere ingresar las variables protegidas en el panel.
3. Poner el dominio HTTPS real de Vercel en `CORS_ORIGINS` de Render y el origen Render con `/api` en `VITE_API_URL`; reconstruir/reiniciar ambos servicios desde sus paneles una vez configurados.
4. Configurar el Site URL y redirect allowlist de Supabase con el dominio Vercel real.
5. Verificar funcionalmente la persistencia y el aislamiento RLS en el proyecto Supabase existente antes de habilitar escenarios e historial persistentes para su uso institucional.
6. Verificar `/api/health`, inicio/cierre de sesión, recuperación por correo y permisos con cuentas autorizadas. No se ha realizado despliegue como parte de esta preparación.
