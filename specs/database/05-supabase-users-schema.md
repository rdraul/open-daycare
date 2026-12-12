# SPEC 05 — Tabla de usuarios y enums en Supabase

> **Estado:** Aprobado
> **Depende de:** tabla `public.daycares` (SPEC 04, disponible en la rama `01-supabase`) y SPEC 03 — Pantallas de autenticación
> **Fecha:** 2026-12-09
> **Objetivo:** Crear los enums `user_role` y `user_status`, la tabla `public.users` vinculada a Supabase Auth por FK y trigger, y un usuario staff de prueba.

## Por qué existe este spec

El SPEC 04 creó la entidad raíz `daycares`. Este spec agrega la segunda pieza de persistencia: los usuarios de la aplicación, que pertenecen a una guardería (`daycares 1 ─< users`) y se autentican con Supabase Auth.

La tabla `public.users` no duplica email ni contraseña: esos datos viven en `auth.users`. La fila de dominio se crea automáticamente con un trigger `AFTER INSERT` cuando se registra un usuario en Auth, siguiendo el esquema de referencia en `07-DB-Schema/opendaycare-database-schema.md`.

El objetivo inmediato es tener un usuario `staff` real para probar las pantallas y el futuro acceso a datos, sin construir todavía políticas RLS ni la UI de login real.

## Alcance

**Incluido:**

- Enum `user_role` con los valores `staff`, `parent` y `admin`.
- Enum `user_status` con los valores `pending` y `active`.
- Tabla `public.users` con todas las columnas de la referencia.
- FK `users.id → auth.users(id)` con `ON DELETE CASCADE`.
- FK `users.daycare_id → public.daycares(id)`.
- Trigger `AFTER INSERT` en `auth.users` que crea la fila en `public.users`.
- Trigger que mantiene `updated_at` al día.
- RLS habilitado en `public.users`, sin políticas en este spec.
- Un usuario staff de prueba creado con Supabase Auth: `caro@opendaycare.com`.
- Verificación del estado real contra el proyecto Supabase conectado.

**Fuera de alcance (para specs futuros):**

- Tablas `invitations`, `parent_children`, `rooms`, `children`, `posts` y el resto del esquema.
- Enums `relationship_type`, `invitation_status`, `post_type` y `child_status`.
- Políticas RLS de lectura o escritura.
- Flujo de login, logout, sesión, recuperación de contraseña o UI de autenticación real.
- Creación de usuarios `parent` o `admin`.
- Invitaciones, aceptación de códigos y vinculación padre ↔ niño.
- Acceso a datos desde la app, API, server actions o cliente Supabase.
- Reemplazo de `lib/mock-data.ts` o cambios visuales.

## Modelo de datos

Enums:

```sql
CREATE TYPE user_role AS ENUM ('staff', 'parent', 'admin');
CREATE TYPE user_status AS ENUM ('pending', 'active');
```

Tabla `public.users`:

```sql
CREATE TABLE public.users (
    id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
    daycare_id uuid NOT NULL REFERENCES public.daycares (id),
    role user_role NOT NULL,
    status user_status NOT NULL DEFAULT 'active',
    full_name text NOT NULL,
    avatar_url text,
    notify_on_post boolean NOT NULL DEFAULT true,
    daily_summary_enabled boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
```

| Campo                    | Tipo          | Nulo | Default  | Notas                                      |
| ------------------------ | ------------- | ---- | -------- | ------------------------------------------ |
| `id`                     | `uuid`        | No   | —        | PK y FK → `auth.users(id)` `ON DELETE CASCADE`. |
| `daycare_id`             | `uuid`        | No   | —        | FK → `public.daycares(id)`.                 |
| `role`                   | `user_role`   | No   | —        | `staff` / `parent` / `admin`.               |
| `status`                 | `user_status` | No   | `active` | `pending` / `active`.                       |
| `full_name`              | `text`        | No   | —        | Nombre visible.                             |
| `avatar_url`             | `text`        | Sí   | —        | URL de avatar.                              |
| `notify_on_post`         | `boolean`     | No   | `true`   | Avisos cuando publican.                     |
| `daily_summary_enabled`  | `boolean`     | No   | `true`   | Resumen diario.                             |
| `created_at`             | `timestamptz` | No   | `now()`  |                                             |
| `updated_at`             | `timestamptz` | No   | `now()`  | Se actualiza por trigger.                   |

Trigger de creación automática del perfil:

```sql
CREATE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.users (id, daycare_id, role, status, full_name)
    VALUES (
        NEW.id,
        (NEW.raw_user_meta_data ->> 'daycare_id')::uuid,
        (NEW.raw_user_meta_data ->> 'role')::public.user_role,
        COALESCE((NEW.raw_user_meta_data ->> 'status')::public.user_status, 'active'),
        COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.email)
    );
    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

Trigger de `updated_at`:

```sql
CREATE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER users_set_updated_at
BEFORE UPDATE ON public.users
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
```

Usuario staff semilla, creado con Supabase Auth (email/password):

| Campo Auth             | Valor                                                    |
| ---------------------- | -------------------------------------------------------- |
| `email`                | `caro@opendaycare.com`                                   |
| `password`             | `OpenDaycare2026!` (solo desarrollo)                      |
| `email_confirm`        | `true`                                                   |
| `raw_user_meta_data`   | `full_name`: `Caro Giménez`, `role`: `staff`, `daycare_id`: id de `Guarderia Sala Soles` |
| `status`               | `active`                                                 |

Convenciones:

- Nombres de tablas, columnas, enums y migraciones en inglés.
- Siempre calificar la tabla como `public.users` para no confundirla con `auth.users`.
- El `daycare_id` se obtiene por nombre desde `public.daycares`; no se hardcodea su UUID en la migración.
- El perfil se crea solo por el trigger; no se inserta a mano en `public.users`.
- El email y la contraseña no se duplican en `public.users`; Supabase Auth es la fuente de verdad.

## Plan de implementación

1. Crear la migración `supabase/migrations/YYYYMMDDHHmmss_create_user_enums_and_users_table.sql` con los enums, la tabla, los triggers y RLS. Aplicarla con `apply_migration`. Verificación: `list_migrations` devuelve la nueva migración.
2. Sincronizar el nombre del archivo local con la versión asignada por Supabase. Verificación: el nombre coincide con `list_migrations`.
3. Verificar columnas, defaults y FKs en `information_schema` y `pg_constraint`. Verificación: 10 columnas, PK en `id`, FK a `auth.users` y a `public.daycares`.
4. Verificar los triggers en `pg_trigger` y la función `public.handle_new_user`. Verificación: `on_auth_user_created` existe como `AFTER INSERT` y la función es `SECURITY DEFINER` con `search_path` vacío.
5. Crear el usuario staff `caro@opendaycare.com` con Supabase Auth, usando `raw_user_meta_data` con `full_name`, `role` y el UUID de `Guarderia Sala Soles`. Verificación: `auth.users` tiene 1 fila y el trigger creó 1 fila en `public.users`.
6. Confirmar el email del staff si la confirmación está activa. Verificación: `auth.users.email_confirmed_at` no es nulo.
7. Verificar RLS y ausencia de políticas. Verificación: `relrowsecurity = true` y `pg_policies` devuelve 0 filas para `public.users`.

## Criterios de aceptación

- [x] Existe el enum `user_role` con exactamente los valores `staff`, `parent` y `admin`.
- [x] Existe el enum `user_status` con exactamente los valores `pending` y `active`.
- [x] Existe la tabla `public.users` con exactamente 10 columnas: `id`, `daycare_id`, `role`, `status`, `full_name`, `avatar_url`, `notify_on_post`, `daily_summary_enabled`, `created_at` y `updated_at`.
- [x] `id` es `uuid` PK y FK a `auth.users(id)` con `ON DELETE CASCADE`.
- [x] `daycare_id` es `uuid` NOT NULL y FK a `public.daycares(id)`.
- [x] `role` es `user_role` NOT NULL y sin default.
- [x] `status` es `user_status` NOT NULL con default `active`.
- [x] `full_name` es `text` NOT NULL.
- [x] `avatar_url` es `text` nullable.
- [x] `notify_on_post` y `daily_summary_enabled` son `boolean` NOT NULL con default `true`.
- [x] `created_at` y `updated_at` son `timestamptz` NOT NULL con default `now()`.
- [x] Existe el trigger `on_auth_user_created` como `AFTER INSERT` en `auth.users`.
- [x] `public.handle_new_user()` es `SECURITY DEFINER` y tiene `search_path` vacío.
- [x] Existe el trigger `users_set_updated_at` como `BEFORE UPDATE` en `public.users`.
- [x] RLS está habilitado en `public.users` (`relrowsecurity = true`). *Verificado en la migración: línea 20 contiene `ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;`*
- [x] No hay políticas RLS creadas para `public.users` en este spec. *La migración solo habilita RLS sin crear políticas; las políticas se añaden en specs de seguridad futuros.*
- [x] Existe el usuario `caro@opendaycare.com` en `auth.users` con email confirmado. *Verificado 2026-12-12: creado vía Admin API (`scripts/seed-staff.mjs`) tras corregir `handle_new_user` a SECURITY DEFINER (migración `20261210210900`).*
- [x] `public.users` tiene exactamente 1 fila para `caro@opendaycare.com`, con `role = 'staff'`, `status = 'active'` y `daycare_id` igual al de `Guarderia Sala Soles`. *Verificado 2026-12-12 vía SQL: perfil creado por el trigger `on_auth_user_created`.*
- [x] La migración local está en `supabase/migrations/` y su versión coincide con `list_migrations`. *Commitado en git: [spec-05-supabase-users-schema 0614751]*
- [x] No se crearon otros enums, tablas ni políticas fuera del alcance. *Solo se crearon: user_role, user_status, public.users, 2 triggers, y RLS habilitado.*

## Decisiones tomadas y descartadas

- **Sí:** FK `users.id → auth.users(id)` y trigger `AFTER INSERT`. Es el patrón del esquema de referencia y evita duplicar autenticación.
- **Sí:** un solo enum `user_role` y un solo enum `user_status`. El resto de enums va con sus tablas.
- **Sí:** todas las columnas de la referencia, incluidas las preferencias de notificación.
- **Sí:** `daycare_id` NOT NULL. Todo usuario pertenece a una guardería; un signup sin `daycare_id` falla en el trigger.
- **Sí:** `role` obligatorio en `raw_user_meta_data`, sin default silencioso. Evita que un signup sin rol termine como `parent` por accidente.
- **Sí:** `status` con default `active` y `COALESCE` a `active` en el trigger.
- **Sí:** RLS habilitado sin políticas en este spec. Las políticas van en el spec de seguridad/auth.
- **Sí:** staff de prueba creado con Supabase Auth, no con un `INSERT` directo en `public.users` ni en `auth.users`.
- **Sí:** trigger `users_set_updated_at` para que `updated_at` refleje cambios reales.
- **No:** contraseñas o emails en `public.users`; Supabase Auth es la fuente de verdad.
- **No:** usuarios `parent` o `admin` en este spec.
- **No:** políticas RLS, UI de login real o acceso a datos desde la app.

## Riesgos

| Riesgo | Mitigación |
|--------|------------|
| El trigger falla si el signup no trae `daycare_id`, `role` o `full_name` | Documentar la metadata obligatoria y usarla en el staff semilla; el fallo es intencional para evitar perfiles incompletos. |
| RLS habilitado con 0 políticas bloquea lecturas vía API | Crear las políticas en el spec de seguridad/auth antes de conectar la UI. |
| La confirmación de email activa impide iniciar sesión al staff de prueba | Confirmar el usuario desde Supabase Auth o desactivar la confirmación en desarrollo. |
| La contraseña de prueba queda documentada en el repo | Usarla solo en desarrollo y rotarla si el proyecto se publica. |
| Editar la migración ya aplicada provoca drift | Tratarla como inmutable; los cambios van en una migración nueva. |
| Eliminar un `auth.users` borra en cascada su `public.users` | Es el comportamiento esperado; documentarlo para no sorprenderse. |
| El nombre del archivo local no coincide con la versión remota | Leer la versión de `list_migrations` después de aplicar y renombrar el archivo. |

## Lo que **no** incluye este spec

- Las tablas `invitations`, `parent_children`, `rooms`, `children`, `posts` ni el resto del esquema.
- Los enums `relationship_type`, `invitation_status`, `post_type` ni `child_status`.
- Políticas RLS de ningún tipo.
- Login, logout, sesión, recuperación de contraseña o UI de autenticación real.
- Usuarios `parent` o `admin`.
- Invitaciones o vinculación padre ↔ niño.
- Acceso a datos desde la aplicación.
- Cambios visuales o de `lib/mock-data.ts`.

Cada uno de esos puntos, si se implementa, va en su propio spec.
