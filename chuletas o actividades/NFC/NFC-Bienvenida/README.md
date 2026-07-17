# NFC Home — Backend

Backend serverless en **NestJS + TypeScript** para un sistema doméstico de:

- Registro de eventos NFC (llegadas/salidas a casa).
- Notas personalizadas entre miembros de la familia.
- Lista de la compra compartida.
- Gestión de usuarios.

Pensado para desplegarse en **Vercel** (funciones serverless) contra una base de datos **Postgres en Supabase**, gestionada con **Prisma**.

## Estructura del proyecto

```
NFC-Bienvenida/
├── api/
│   └── index.ts                 # Entry point serverless (Vercel)
├── prisma/
│   ├── schema.prisma             # Modelos y datasource
│   └── seed.ts                   # Datos de prueba opcionales
├── src/
│   ├── main.ts                   # Entry point para desarrollo local
│   ├── app.module.ts
│   ├── prisma/                   # PrismaService/PrismaModule (global)
│   ├── common/
│   │   ├── decorators/current-user.decorator.ts
│   │   ├── guards/device-auth.guard.ts
│   │   └── filters/all-exceptions.filter.ts
│   ├── health/                   # GET /health
│   ├── users/                    # POST/GET /users
│   ├── nfc-events/               # POST /nfc/scan, GET /events
│   ├── notes/                    # POST/GET /notes
│   └── shopping-items/           # POST/GET/PATCH /shopping-items
├── vercel.json
├── nest-cli.json
├── tsconfig.json
└── package.json
```

Cada módulo de dominio sigue la misma separación: **controller** (input/output HTTP) → **service** (lógica y validaciones) → **repository** (acceso a Prisma), con DTOs validados con `class-validator`.

## Modelos de datos (Prisma)

- `User` — `id, name, device_token (unique), created_at`
- `ArrivalEvent` (`arrival_events`) — `id, user_id, tag_id, event_type (arrival|departure), created_at`
- `Note` (`notes`) — `id, from_user_id, to_user_id (nullable), message, read_at (nullable), created_at`
- `ShoppingItem` (`shopping_items`) — `id, item, quantity, added_by_user_id, checked, created_at`

Supabase (Postgres) soporta claves foráneas nativas, así que Prisma las gestiona de forma estándar; cada FK tiene además su `@@index` explícito para las consultas de lectura (historial por usuario, notas por destinatario, etc.).

## Autenticación

No hay JWT. Cada request que necesita identificar "quién actúa" debe enviar el `device_token` del usuario:

- En el header `x-device-token`, **o**
- En el body como campo `device_token`.

El `DeviceAuthGuard` busca el usuario por ese token y lo expone como `@CurrentUser()` en el controller. Se aplica en `POST /nfc/scan`, `POST /notes` y `POST /shopping-items` (las rutas que crean recursos asociados a un usuario). Las rutas de lectura (`GET`) son abiertas, acorde a un sistema doméstico simple.

## Endpoints

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/health` | No | Comprueba conexión a la BBDD |
| POST | `/users` | No | Crea un usuario (`name`, `device_token`) |
| GET | `/users` | No | Lista usuarios (sin `device_token`) |
| GET | `/users/:id` | No | Detalle de un usuario |
| POST | `/nfc/scan` | device_token | Registra evento de llegada/salida (`tag_id`, `event_type` opcional) |
| GET | `/nfc/scan?device_token=&tag_id=` | device_token | Igual que el POST, para tags NFC escritos como URL (p.ej. app NFC Tools) |
| GET | `/events?user_id=` | No | Historial de eventos de un usuario |
| POST | `/notes` | device_token | Crea una nota (`to_user_id` opcional, `message`) |
| GET | `/notes?to_user_id=` | No | Notas recibidas por un usuario |
| POST | `/shopping-items` | device_token | Añade un item (`item`, `quantity` opcional) |
| GET | `/shopping-items` | No | Lista completa de la compra |
| PATCH | `/shopping-items/:id` | No | Marca un item como comprado (`checked`) |

`POST /nfc/scan` sin `event_type` alterna automáticamente entre `arrival` y `departure` según el último evento del usuario (comportamiento típico de un lector de acceso doméstico).

## Setup local

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Copiar variables de entorno y rellenar las cadenas de Supabase (`DATABASE_URL` pooled + `DIRECT_URL` directa, ver `.env.example`):
   ```bash
   cp .env.example .env
   ```
3. Generar el cliente de Prisma y aplicar el schema (usa `DIRECT_URL` para poder ejecutar el `CREATE TABLE`, ya que el pooler de transacciones no soporta el protocolo de migraciones):
   ```bash
   npm run prisma:generate
   npm run prisma:migrate:dev
   ```
4. (Opcional) Poblar datos de prueba:
   ```bash
   npm run seed
   ```
5. Arrancar en modo desarrollo:
   ```bash
   npm run start:dev
   ```
   El backend queda disponible en `http://localhost:3000`.

## Deploy en Vercel

1. Importa el repositorio en Vercel (o `vercel link` desde la CLI).
2. Configura en el proyecto de Vercel (Project Settings → Environment Variables, entorno Production) dos variables con los connection strings de Supabase (Project Settings → Database en el panel de Supabase):
   - `DATABASE_URL`: conexión **pooled** (PgBouncer, puerto 6543, con `?pgbouncer=true&connection_limit=1`) — la usa la app en cada request.
   - `DIRECT_URL`: conexión **directa** (puerto 5432) — la usa Prisma solo para migraciones.
3. El comando de build ya está resuelto por `vercel-build` en `package.json` (`prisma generate && nest build`) — no hace falta configurar nada adicional en el dashboard.
4. Despliega:
   ```bash
   vercel --prod
   ```
5. Verifica el deploy contra `https://<tu-proyecto>.vercel.app/health`.

### Notas de producción

- `prisma/schema.prisma` incluye `binaryTargets = ["native", "rhel-openssl-3.0.x"]`, necesario para que el motor de Prisma funcione en el runtime de Node de Vercel.
- `api/index.ts` reutiliza la instancia de Express/Nest entre invocaciones "warm" de la función para evitar reinicializar la app (y la conexión a BBDD) en cada request.
- Usar la URL **pooled** de Supabase en `DATABASE_URL` es importante: cada invocación serverless puede abrir su propia conexión, y Postgres tiene un límite de conexiones bajo en el plan gratuito. El pooler (PgBouncer en modo transacción) evita agotarlo.
