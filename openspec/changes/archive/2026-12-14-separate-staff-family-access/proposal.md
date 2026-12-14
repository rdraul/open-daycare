# Proposal

## Why

Staff, admin y familias comparten las mismas rutas, navegación y pantallas basadas en las mismas herramientas de gestión: una familia ve "Nueva publicación", "Agregar niño" y acciones de vinculación que solo puede ejecutar el personal (hoy contenidas solo por RLS y por rechazos tardíos de las server actions). Además, en móvil no existe navegación para llegar a "Mis hijos". Esta separación por rol mejora la claridad de producto y reduce la superficie visible de herramientas de staff sin crear aplicaciones ni rutas nuevas.

## What Changes

- La navegación (desktop y una nueva navegación móvil mínima) se construye según el rol real de `public.users` (`staff`/`admin` vs `parent`), obtenido desde `getCurrentUserContext()`, nunca desde metadata de sesión.
- El feed deja de mostrar composer y acciones de edición/borrado propios a familias; staff/admin conserva publicación, edición y borrado.
- `/kids` se presenta como "Niños" (gestión completa) para staff/admin y como "Mis hijos" (solo lectura, solo hijos vinculados) para familias, sin botón "Agregar niño" ni gestión de toda la guardería.
- `/kids-profile` para familias es de solo lectura sobre SU hijo: resumen del día visible sin edición, alergias e información, y co-padres vinculados; no muestra invitaciones pendientes, ni vincular/reenviar invitaciones, ni el modal de vinculación. Para staff/admin conserva todo el comportamiento actual.
- Los datos del perfil infantil excluyen las invitaciones pendientes cuando quien consulta es `parent` (filtrado en el server, además de ocultar la UI).
- Post-login: staff/admin y familias aterrizan en `/` (feed filtrado por RLS), honrando un `callbackUrl` seguro same-origin cuando exista.
- Se resuelven enlaces muertos de navegación: "Mi cuenta" apunta a `/account` y "Avisos" se retira de la navegación hasta que exista esa funcionalidad; se corrige el redirect roto de `/account` sin sesión (`/login` → `/auth/login`).
- No hay rutas nuevas, cambios de esquema ni cambios de RLS en este cambio; las policies y validaciones existentes permanecen como segunda capa.

## Capabilities

### New Capabilities
- `role-based-access`: comportamiento observable por rol (staff/admin vs parent) en navegación desktop/móvil, guardas de pantallas compartidas (`/`, `/kids`, `/kids-profile`), visibilidad de herramientas de gestión y filtrado de datos del perfil infantil según rol.

### Modified Capabilities

<!-- Ninguna: openspec/specs/ está vacío; no hay capabilities previas que modificar. -->

## Impact

- **Shell/navegación:** `components/layout/app-shell.tsx`, `components/layout/sidebar.tsx`, `components/layout/mobile-top-bar.tsx` (nueva nav móvil mínima por rol, identidad derivada del contexto DB).
- **Datos/contexto:** `lib/data/current-user.ts` (helpers de rol), `lib/data/child-profile.ts` (excluir pendientes para parent).
- **Pantallas:** `app/page.tsx`, `app/kids/page.tsx` + `app/kids/kids-board.tsx` + `components/ninos/ninos-header.tsx`, `app/kids-profile/page.tsx` + `app/kids-profile/profile-board.tsx` + `components/child-profile/parents-list.tsx`.
- **Auth:** `app/auth/login/actions.ts` (`callbackUrl` seguro), `app/account/page.tsx` (redirect correcto). `middleware.ts` no cambia su lógica de sesión.
- **Sin impacto:** esquema Supabase, policies RLS, server actions de escritura (siguen revalidando rol), rutas/URLs existentes.
