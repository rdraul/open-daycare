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

## Integración de Base de Datos con Supabase y Next.js

Hemos configurado la integración de Supabase con Next.js usando los siguientes paquetes:

- `@supabase/ssr`: Proporciona `createServerClient` y `createBrowserClient` para manejar sesiones de Supabase en aplicaciones Next.js.
- `@supabase/supabase-js`: Cliente oficial de JavaScript para Interactuar con la API de Supabase.

### Arquitectura Utilizada

1. **Cliente del lado del servidor** (`utils/supabase/server.ts`):
   - Usa `createServerClient` con manejo de cookies `next/headers`
   - Permite operaciones en componentes del lado del servidor con refresco de sesión

2. **Cliente del lado del cliente** (`utils/supabase/client.ts`):
   - Usa `createBrowserClient` para componentes de React
   - Inicializa con URL y clave pública de entorno

3. **Middleware** (`utils/supabase/middleware.ts`):
   - Refresca sesiones de usuario automáticamente
   - Maneja la actualización de cookies en cada petición

4. **Variables de entorno** (`.env`, archivo original del proyecto):
   - `NEXT_PUBLIC_SUPABASE_URL`: URL del proyecto Supabase
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: Clave pública publishable

### Convenios de Código

- Los helpers de Supabase se ubican en `utils/supabase/`
- Los componentes que necesiten autenticación deben usar el cliente del servidor
- Las variables de entorno sensibles van en `.env` (archivo original del proyecto, ignorado por git) y nunca en el código fuente; no usar `.env.local`
- Las consultas a la base de datos siguen el patrón: `supabase.from('tabla').select()`

## Spec Driven Development

- /spec Usaremos esta habilidad para crear las especificaciones.
- /spec-impl Usaremos esta skill para hacer las implementaciones 
- /spec-verify Usaremos este comando para verificar, corregir y marcar los criterios de aceptación.
- Cualquier spec o archivo relacionado con base de datos debe crearse en `specs/database/`.

## Reglas de codigo

- Usar codigo limpio, nombres, funciones, variables, ect. en ingles.