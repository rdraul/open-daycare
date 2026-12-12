# Open Daycare

Aplicación web para la gestión de guarderías infantiles: niños, salas, invitaciones a padres y contenido del día a día.

Stack:

- [Next.js 16](https://nextjs.org) (App Router) + React 19
- TypeScript 5 y Tailwind CSS 4
- [Supabase](https://supabase.com) para base de datos y autenticación (`@supabase/ssr`, `@supabase/supabase-js`)
- Resend para el envío de correos de invitación
- Playwright para automatización y capturas

El desarrollo sigue Spec Driven Development (SDD): cada funcionalidad nace de un spec en `specs/` antes de implementarse. Ver [`pasos.md`](./pasos.md).

## Requisitos previos

- **Node.js >= 20.9.0** (requisito de Next.js 16)
- **npm** (el proyecto usa `package-lock.json`)
- **Supabase CLI**, global o vía `npx`:
  ```bash
  npm install -g supabase
  supabase --version
  ```
- Una cuenta de Supabase con acceso a la organización del proyecto `khhmfykccjwbobdzaivj`. Sin ese acceso no se pueden aplicar migraciones ni usar las herramientas de MCP.

## Instalación

```bash
npm install
```

## Variables de entorno

Los archivos `.env*` están en `.gitignore`, así que **no se commitean**. El archivo de entorno del proyecto es **`.env`** en la raíz (el original, con los valores reales). No uses `.env.local`: tiene prioridad sobre `.env` y lo sobrescribe.

Si no tienes el archivo, créalo en la raíz con este contenido:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://khhmfykccjwbobdzaivj.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
SUPABASE_DB_PASSWORD=...

# Resend
RESEND_API_KEY=re_...

# URL pública de la app (opcional, se usa para armar los links de invitación)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

| Variable | Dónde obtenerla | Notas |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Dashboard → Project Settings → API | Se expone al navegador |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Dashboard → Project Settings → API Keys | Se expone al navegador; es segura por RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Dashboard → Project Settings → API Keys | **Solo servidor**; nunca en código de cliente ni con prefijo `NEXT_PUBLIC_` |
| `SUPABASE_DB_PASSWORD` | Dashboard → Project Settings → Database | La usa el CLI para `link` y `db push` |
| `RESEND_API_KEY` | [resend.com](https://resend.com) → API Keys | Envío de invitaciones |
| `NEXT_PUBLIC_APP_URL` | Tu entorno | Opcional; por defecto se usa el origen del request |

Notas importantes:

- Guarda `.env` en **UTF-8 sin BOM**. Un archivo con BOM o bytes NUL hace que el CLI de Supabase falle al parsearlo (`failed to parse .env`) y que Next.js lea valores inválidos.
- No agregues un `.env.local`: Next.js lo carga con prioridad sobre `.env` y rompería la configuración del proyecto.

## Supabase CLI: login y link del equipo

Cada developer se autentica con **su propia cuenta** de Supabase (debe pertenecer a la organización del proyecto). El token del CLI es personal: no se comparte ni se commitea.

### 1. Login

```bash
supabase login
```

Abre el navegador y guarda el token en el almacenamiento de credenciales del sistema. Alternativas:

```bash
# Token de acceso personal (útil en CI o entornos sin navegador)
supabase login --token sbp_...

# O mediante variable de entorno; tiene prioridad sobre el login guardado
export SUPABASE_ACCESS_TOKEN=sbp_...
```

Para CI o agentes se recomienda un token **con scope** (solo las organizaciones/proyectos y permisos necesarios) en lugar de un token clásico con acceso total a la cuenta.

### 2. Link del proyecto

```bash
supabase link --project-ref khhmfykccjwbobdzaivj
```

El comando pide la contraseña de la base de datos (puedes pasarla con `--password` o con la variable `SUPABASE_DB_PASSWORD`). El vínculo queda guardado en `supabase/.temp/`, que no se commitea.

### 3. Migraciones

```bash
# Comparar migraciones locales contra el proyecto remoto
supabase migration list

# Aplicar las migraciones pendientes al proyecto linkeado
supabase db push
```

Las migraciones viven en `supabase/migrations/`. El repo no tiene `supabase/config.toml`, por lo que el flujo es **contra el proyecto remoto** (no hay stack local con Docker). Crea migraciones nuevas con:

```bash
supabase migration new <nombre_descriptivo>
```

> Los comandos que usan `--remote` (`db push`, `db pull`, `migration list`) requieren que el proyecto esté linkeado primero.

## Supabase MCP: autenticación

El proyecto declara el servidor remoto de Supabase MCP en [`opencode.json`](./opencode.json), dentro de `mcp.servers.supabase`:

```json
"supabase": {
  "type": "remote",
  "url": "https://mcp.supabase.com/mcp?project_ref=khhmfykccjwbobdzaivj&features=...",
  "enabled": true
}
```

El servidor remoto se autentica con **OAuth 2.1 y dynamic client registration**, así que **no necesitas crear un personal access token**. Las credenciales se guardan fuera de la configuración de OpenCode y son individuales por developer.

### Autenticarse en OpenCode

1. Abre OpenCode en el proyecto.
2. Ejecuta `/mcps` y selecciona `supabase`.
3. Completa el login en el navegador con la cuenta de Supabase que tiene acceso a la organización.
4. Verifica la conexión:

   ```bash
   opencode mcp list
   # ✓ supabase    connected
   ```

Desde una terminal normal puedes usar los comandos equivalentes:

```bash
opencode mcp auth supabase     # inicia el login OAuth
opencode mcp logout supabase   # cierra sesión y borra las credenciales guardadas
opencode mcp list              # verifica el estado
```

`/mcps` es la vía recomendada dentro de OpenCode porque muestra el link de autorización en pantalla; reserva `opencode mcp auth` para terminales normales.

Si el server está `connected` pero las herramientas no aparecen, vuelve a lanzar `/mcps` y repite el login. Si necesitas comprobar que el servidor está arriba, un `curl` a `https://mcp.supabase.com/mcp` debe devolver `401` (esperado sin token).

### Dar de alta el MCP en otra máquina

Si no usas el `opencode.json` del repo, agrégalo con el CLI:

```bash
opencode mcp add supabase --url "https://mcp.supabase.com/mcp?project_ref=khhmfykccjwbobdzaivj&features=docs%2Caccount%2Cdatabase%2Cdebugging%2Cdevelopment%2Cfunctions%2Cbranching%2Cfeedback%2Cnotebooks" --global
```

Luego autentica con `/mcps` como se describe arriba.

### Alternativa para CI o entornos sin navegador

Usa un personal access token con scope en el header `Authorization: Bearer`, o el servidor local por stdio:

```bash
npx -y @supabase/mcp-server-supabase@latest --access-token sbp_...
```

En Windows, si tu cliente lo requiere, prefija el comando con `cmd /c`. Nunca escribas el token en `opencode.json` ni en archivos versionados; usa sustitución por variable de entorno.

> **Login del CLI vs login del MCP:** son independientes. `supabase login` autentica el CLI (necesario para `link` y `db push`), mientras que `/mcps` autentica al agente en el servidor MCP. Puedes tener uno y no el otro.

## Levantar el proyecto

Con las dependencias instaladas y `.env` configurado:

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

| Script | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con recarga en caliente |
| `npm run build` | Build de producción |
| `npm run start` | Sirve el build de producción |
| `npm run lint` | Ejecuta ESLint |

Si es tu primera vez contra la base de datos, asegúrate de haber linkeado el proyecto y aplicado las migraciones (`supabase db push`) antes de probar los flujos de autenticación.

## Flujo de trabajo (SDD)

1. Describe el requerimiento y crea el spec con `/spec`.
2. Revisa y aprueba el spec.
3. Implementa con `/spec-impl`.
4. Verifica los criterios de aceptación con `/spec-verify` (agente `spec-verifier`).

Los specs viven en `specs/`; los relacionados con base de datos, en `specs/database/`. El detalle del proceso está en [`pasos.md`](./pasos.md).

## Capturas de Playwright

Las capturas y artefactos generados con Playwright deben guardarse en `.playwright-ncp/` (ignorada por git).

## Solución de problemas

- **`failed to parse .env`** al usar el CLI: el archivo no es UTF-8 válido o contiene bytes NUL/BOM. Regeneralo en UTF-8 sin BOM.
- **La app apunta a `tu-proyecto.supabase.co`**: hay valores de plantilla en `.env`, o existe un `.env.local` que lo sobrescribe. Corrige o elimina el archivo correspondiente.
- **`supabase db push` pide un proyecto linkeado**: ejecuta `supabase link --project-ref khhmfykccjwbobdzaivj`.
- **Permiso denegado en el CLI**: tu usuario no pertenece a la organización del proyecto, o el token con scope no cubre ese proyecto.
- **MCP de Supabase sin herramientas**: ejecuta `/mcps`, selecciona `supabase` y completa el login; confirma con `opencode mcp list`.
- **Migraciones locales y remotas desincronizadas**: revisa `supabase migration list` antes de crear nuevas migraciones; no edites migraciones ya aplicadas.
