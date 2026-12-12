# SPEC DB 06 — Esquema de posts y actividad diaria

> **Depende de:** `05-supabase-users-schema.md`, espejo de `07-DB-Schema/opendaycare-database-schema.md` §§7–12
> **Objetivo:** crear el cluster de publicaciones (`posts`, `post_children`, `post_photos`, `reactions`, `comments`, `daily_summaries`), el enum `post_type`, sus policies RLS por guardería/rol y los triggers `updated_at`. Incluye además las policies RLS mínimas que faltaban en `users` y `daycares` (misma migración previa, por separado).

## Alcance

- Enum `post_type`: `meal`, `nap`, `activity`, `achievement`, `photo`, `announcement`.
- Tablas con PK `uuid`/`gen_random_uuid()`, FKs según referencia y `created_at`/`updated_at` (`set_updated_at()` existente).
- RLS habilitado en todas. Modelo de acceso:
  - **Staff/admin:** leen y escriben solo en su guardería; escriben posts propios (`author_id = auth.uid()`).
  - **Padres:** leen posts etiquetados a sus hijos (`post_children` + `parent_children`), anuncios de su sala y anuncios generales de su guardería; reaccionan y comentan en su guardería; leen resúmenes de sus hijos.
- Helpers SECURITY DEFINER `get_current_user_daycare_id()` e `is_current_user_staff()` para evitar recursión de policies sobre `public.users`.
- `users`: lectura propia o de la misma guardería; actualización solo de columnas de perfil (grant por columna: `full_name`, `avatar_url`, `notify_on_post`, `daily_summary_enabled`) para impedir auto-escalada de `role`/`daycare_id`. Sin INSERT/DELETE por API: el perfil lo crea el trigger de Auth.
- `daycares`: lectura solo de la propia guardería.

## Fuera de alcance

- `devices` (push opcional, §13 de la referencia), Storage/uploads, feed real en la UI, datos semilla de posts.
