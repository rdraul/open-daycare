<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## MCPs

- Playwright Screenshots y cualquier cosa relacionada a Playwright tienen que estar en la carpeta .playwright-ncp.
- Context7 Usaremos este MCP para traer la documentacion actualizada del framework.
- Supabase Usaremos este MCP/skill para operaciones de base de datos, autenticación, storage y funciones Edge.

## Supabase

**Skill: supabase** — Esta skill provee guías completas para trabajar con Supabase incluyendo:

- Principios básicos: Supabase cambia frecuentemente, verificar changelog antes de implementar
- CLI: Comandos conocidos y gotchas (db query, db advisors, login token handling)
- MCP Server: Configuración y troubleshooting de conexión
- Seguridad: Checklist completa incluyendo auth, RLS, views, storage, API keys
- Schema changes: Declarative vs Imperative migrations
- Debugging: Monitoreo y debugging documentation requerida

Antes de implementar cualquier feature de Supabase, usar los métodos de documentación en priority order:
1. MCP `search_docs` tool
2. Fetch docs pages as markdown
3. Web search para topics específicos

### Migraciones y cambios de base de datos

**Regla obligatoria:** todo cambio a la base de datos se hace con una migración versionada en `supabase/migrations/`. Esto incluye crear, alterar o eliminar tablas, columnas, índices, enums, funciones, triggers, políticas RLS y datos semilla o correcciones de datos. Nunca aplicar DDL directamente con `execute_sql`, desde el dashboard ni desde el SQL Editor.

- Usar el MCP de Supabase `apply_migration` para cambios de esquema (DDL) y datos semilla; reservar `execute_sql` solo para lecturas y verificación.
- Nombrar el archivo `YYYYMMDDHHmmss_snake_case_description.sql` con el mismo timestamp y versión que registra Supabase en `list_migrations`.
- No editar ni re-ejecutar una migración ya aplicada. Cualquier corrección posterior va en una migración nueva.
- Mantener el nombre del archivo local sincronizado con la versión remota para evitar drift entre `supabase/migrations/` y la base de datos.
- Antes de aplicar: revisar tablas, migraciones y RLS existentes, y confirmar que el cambio no pisa trabajo previo.
- Después de aplicar: verificar el resultado real con consultas de solo lectura y dejar evidencia (columnas, filas, políticas).
- Si un cambio contradice un spec o una decisión documentada, detenerse y pedir confirmación antes de aplicarlo.

## Spec Driven Development

- /spec Usaremos esta habilidad para crear las especificaciones.
- /spec-impl Usaremos esta skill para hacer las implementaciones 
- /spec-verify Usaremos este comando para verificar, corregir y marcar los criterios de aceptación.

## Reglas de codigo

- Usar codigo limpio, nombres, funciones, variables, ect. en ingles.