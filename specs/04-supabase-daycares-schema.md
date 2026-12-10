# SPEC 04 — Tabla raíz `daycares` en Supabase

> **Estado:** Implementado
> **Depende de:** SPEC 01 — Home con feed de la guardería
> **Fecha:** 2026-12-09
> **Objetivo:** Crear y versionar la tabla raíz `daycares` en Supabase con sus 3 campos, su migración local y una única fila semilla.

## Por qué existe este spec

Los specs 01, 02 y 03 replican pantallas con datos mock y excluyen explícitamente la base de datos. Este es el primer spec de persistencia: fija la entidad raíz del dominio (`daycares`) sobre la que colgarán `users`, `rooms`, `children` y el resto del esquema de referencia en `07-DB-Schema/opendaycare-database-schema.md`.

La tabla ya fue creada manualmente en el proyecto Supabase, así que este spec documenta lo construido y fija los criterios para no improvisar cambios futuros sobre una migración ya aplicada.

## Alcance

**Incluido:**

- Tabla `public.daycares` con los campos `id`, `name` y `created_at`.
- Restricciones: `id` como PK `uuid`, `name` obligatorio y `created_at` con default.
- Migración local versionada en `supabase/migrations/`.
- Una única fila semilla: `Guarderia Sala Soles`.
- RLS habilitado en la tabla (sin políticas en este spec).
- Verificación del estado real contra el proyecto Supabase conectado.

**Fuera de alcance (para specs futuros):**

- Tablas `users`, `rooms`, `children`, `invitations`, `posts` y demás tablas del esquema de referencia.
- Políticas RLS de lectura o escritura.
- Acceso desde la app, API, server actions o cliente Supabase.
- Autenticación real y vínculo con `auth.users`.
- Datos semilla adicionales o fixtures de prueba.
- Cambios de UI o reemplazo de `lib/mock-data.ts`.

## Modelo de datos

Tabla `public.daycares`:

```sql
CREATE TABLE IF NOT EXISTS daycares (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);
```

| Campo        | Tipo          | Nulo | Default             |
| ------------ | ------------- | ---- | ------------------- |
| `id`         | `uuid`        | No   | `gen_random_uuid()` |
| `name`       | `text`        | No   | —                   |
| `created_at` | `timestamptz` | Sí   | `now()`             |

Datos semilla:

| `name`              |
| ------------------- |
| `Guarderia Sala Soles` |

Convenciones:

- Nombres de tabla, columnas y migraciones en inglés, según la convención del proyecto.
- La migración aplicada no se vuelve a editar; cualquier cambio de esquema va en una migración nueva.
- RLS queda habilitado con 0 políticas: el acceso vía API se define en el spec de seguridad/auth.

## Plan de implementación

1. Crear `supabase/migrations/20261209234537_create_daycares_table.sql` con el `CREATE TABLE` y el `INSERT` de la fila semilla. Verificación: el archivo existe en `supabase/migrations/`, no en `supabase/igrations/`.
2. Aplicar la migración en el proyecto Supabase conectado con nombre `create_daycares_table`. Verificación: `list_migrations` devuelve la versión `20261209234537`.
3. Verificar columnas contra `information_schema.columns`. Verificación: `daycares` tiene exactamente 3 columnas con los tipos y defaults de la tabla de arriba.
4. Verificar la fila semilla. Verificación: `SELECT * FROM daycares` devuelve 1 fila con `name = 'Guarderia Sala Soles'`.
5. Verificar RLS. Verificación: `pg_class.relrowsecurity = true` y `pg_policies` devuelve 0 filas para `daycares`.

## Criterios de aceptación

- [x] Existe la tabla `public.daycares` en el proyecto Supabase conectado.
- [x] La tabla tiene exactamente 3 columnas: `id`, `name` y `created_at`.
- [x] `id` es `uuid` PK no nulo con default `gen_random_uuid()`.
- [x] `name` es `text` no nulo y sin default.
- [x] `created_at` es `timestamptz` con default `now()`.
- [x] Existe exactamente 1 fila semilla con `name = 'Guarderia Sala Soles'`.
- [x] `list_migrations` devuelve la migración `create_daycares_table` versión `20261209234537`.
- [x] El archivo local se llama `supabase/migrations/20261209234537_create_daycares_table.sql` y coincide con la versión remota.
- [x] La carpeta es `supabase/migrations/`; no existe `supabase/igrations/`.
- [x] RLS está habilitado en `daycares` (`relrowsecurity = true`).
- [x] No hay políticas RLS creadas para `daycares` en este spec.
- [x] La migración usa `gen_random_uuid()` con paréntesis.

## Decisiones tomadas y descartadas

- **Sí:** un spec por tabla o bloque de tablas. Mantiene migraciones pequeñas y criterios verificables.
- **Sí:** usar el esquema de `07-DB-Schema/opendaycare-database-schema.md` como fuente de verdad de campos y tipos.
- **Sí:** mantener `Guarderia Sala Soles` como única fila semilla, alineada con las referencias visuales del proyecto.
- **Sí:** habilitar RLS sin políticas. Es el default seguro de Supabase y evita exponer datos vía API.
- **No:** políticas RLS en este spec. Van en un spec de seguridad/auth para decidir alcance por rol.
- **No:** incluir `users` u otras tablas. Van en specs posteriores.
- **Sí:** sincronizar el nombre del archivo local con la versión de migración remota (`20261209234537`) para evitar drift.
- **No:** editar una migración ya aplicada. Los cambios futuros van en una migración nueva.
- **Sí:** nombres de tabla y columnas en inglés; etiquetas visibles en español solo en UI.

## Riesgos

| Riesgo | Mitigación |
|--------|------------|
| RLS habilitado con 0 políticas bloquea lecturas vía API | Crear las políticas en el spec de seguridad/auth antes de conectar la UI a Supabase. |
| Editar la migración ya aplicada provoca drift local/remoto | Tratar `20261209234537_create_daycares_table.sql` como inmutable; cambiar el esquema con una migración nueva. |
| El proyecto Supabase conectado puede no ser el de producción | Verificar el project ref antes de aplicar cualquier migración futura. |
| La fila semilla se duplica si la migración se re-ejecuta | El `INSERT` pertenece a una migración aplicada una sola vez; no re-ejecutarla manualmente. |

## Lo que **no** incluye este spec

- Tablas `users`, `rooms`, `children`, `invitations`, `posts` ni el resto del esquema.
- Políticas RLS de ningún tipo.
- Acceso a datos desde la aplicación, API o server actions.
- Autenticación, sesión o vínculo con `auth.users`.
- Datos semilla adicionales.
- Cambios visuales o de componentes.

Cada uno de esos puntos, si se implementa, va en su propio spec.
