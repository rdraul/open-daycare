# Design

## Context

Ver `proposal.md` (Why/What). Estado relevante hoy:

- Una sola app con rutas planas compartidas: `/` (feed), `/kids`, `/kids-profile?id=`, `/account`, `/auth/*`. No hay route groups por audiencia ni layouts de aplicación: cada página monta `AppShell` a mano.
- El rol autoritativo ya existe en el server: `getCurrentUserContext()` (`lib/data/current-user.ts`) lee `public.users.role` (`staff | parent | admin`) + `daycare_id`. Pero `AppShell` ignora esa fuente y arma `sidebarUser` desde la sesión de Auth con fallback de rol `"Maestra"` (`components/layout/app-shell.tsx:24-39`).
- La separación de datos ya la hace RLS (feed por rol, `children_read_linked_parent`, resumen por hijo). Las server actions de escritura revalidan rol staff/admin. Lo que falta es separación de UI/navegación y filtrado en datos del perfil para `parent`.
- `ParentsList` renderiza siempre "Vincular otro padre" (`components/child-profile/parents-list.tsx:21-34`); `KidsBoard` renderiza siempre header con "Agregar niño" y el modal (`app/kids/kids-board.tsx:52,83`).
- `getChildProfile()` mezcla padres vinculados e invitaciones pendientes en una sola lista (`lib/data/child-profile.ts:124`), y la policy `invitations_read_own_daycare` permite leer pendientes a cualquier usuario de la guardería.
- `middleware.ts` solo conoce la sesión (claims de Auth): no trae `users.role`, por lo que no puede resolver guardas por rol de DB. Ya redirige sin sesión a `/auth/login?callbackUrl=...`, pero el login ignora ese parámetro (`app/auth/login/actions.ts:23`).
- El `Sidebar` es `hidden lg:flex`; en móvil solo existe `MobileTopBar` (logo/avatar con href muertos).

Restricción del proyecto (AGENTS.md): helpers Supabase en `utils/supabase/`, variables en `.env`, código limpio con nombres en inglés.

## Goals / Non-Goals

**Goals:**

- Rol resuelto una sola vez desde DB y propagado al shell y a las pantallas compartidas, con guardas en el server (layouts/páginas) además de ocultar controles en el cliente.
- Misma URLs y navegación reconocible para ambos roles; familia con experiencia de solo lectura sobre SUS hijos.
- Navegación móvil mínima por rol (Feed / Mis hijos|Niños) para que la separación también exista fuera de desktop.

**Non-Goals:**

- Rutas nuevas, route groups por audiencia o dos aplicaciones/superficies.
- Cambios de esquema o de policies RLS (incluido endurecer `invitations_read_own_daycare`): queda como follow-up opcional documentado en Risks.
- Rediseño de `/account`, feature de Avisos/notificaciones, cambios en el modelo de datos del feed o en las server actions más allá de lo necesario para las guardas de lectura.

## Decisions

### 1. Fuente única de rol: contexto DB en el server, propagado por props

`AppShell` (server component) resuelve `getCurrentUserContext()` una vez y deriva `isStaff`, identidad (nombre, iniciales, label de rol) y navegación; deja de leer `session.user.*`. Las páginas que ya llaman `getCurrentUserContext()` le pasan el rol al shell/board en lugar de recalcularlo.

- Alternativa descartada: leer el rol de claims/metadata de Auth en middleware o cliente. Esos datos no reflejan `public.users.role` (pueden estar stale o ausentes) y el fallback actual ya produjo el bug de mostrar "Maestra" a familias.
- `getCurrentUserContext()` ya hace `await connection()` (render por request); llamarlo desde shell + página en el mismo request se acepta inicialmente (mismo patrón actual). Si el profiler muestra costo, envolver con `cache()` de React por request no cambia el contrato.

### 2. Guardas por audiencia en el server, sin mover rutas

Se agrega un helper en `lib/data/current-user.ts` (p. ej. `isStaffRole(role)` y, si hace falta, `requireCurrentUserContext()`) y cada página server aplica su guarda antes de consultar datos de gestión:

- `/` y `/kids`: sin sesión/perfil se mantiene el mensaje actual de "iniciá sesión" (no filtrar datos de guardería). Con perfil `parent`, `/kids` consulta solo vía RLS (hijos vinculados) y la UI se degrada a lectura.
- `/kids-profile`: si el contexto es `parent`, el perfil solo se sirve cuando el niño está vinculado (lo garantiza RLS `children_read_linked_parent`, pero la página además decide el modo lectura); hijo no vinculado ⇒ tratar como no encontrado.

No se crean route groups `(staff)/(family)` porque las URLs no cambian y las pantallas son compartidas con distinto modo; mover carpetas solo agregaría churn. El middleware queda como está (solo sesión): la guarda por rol vive donde está el rol (server components), y las actions siguen rechazando como segunda capa.

### 3. Degradación por rol en componentes compartidos (props, no forks)

- `Sidebar`/`MobileTopBar`: reciben el rol (o la lista de ítems ya resuelta) y renderizan: staff → Feed, Niños, "Nueva publicación", Mi cuenta; parent → Feed, Mis hijos, Mi cuenta. "Avisos" se retira hasta que exista la funcionalidad. La nav móvil mínima (bottom bar o ítems en el top bar) reutiliza la misma lista resuelta por rol.
- `KidsBoard`/`NinosHeader`: prop `canManage` — si es `false`, título "Mis hijos", sin botón "Agregar niño", sin montar `AddChildModal` y sin buscador de toda la guardería (la búsqueda local sobre los propios hijos puede omitirse por simplicidad). La prop nace en `app/kids/page.tsx` desde el contexto.
- `ProfileBoard`/`ParentsList`: prop de modo staff (se suma al `canEditSummary` existente, o se deriva de un único `isStaff`). Si no es staff: no se monta `LinkParentModal`, no se pasan handlers de vincular/reenviar, `ParentsList` no renderiza el botón "Vincular otro padre" (hoy incondicional) y `ResumenDiaButton` queda con `canEdit=false` (ya soportado).
- Feed: reutilizar el `isStaff` que `getFeedData()` ya devuelve (`app/page.tsx:37,57`); verificar que `PostCard` no exponga menú de edición/borrado sin autor staff (hoy depende de `currentUserId`).

### 4. Filtrado de invitaciones pendientes en el server para `parent`

`getChildProfile()` resuelve el contexto y, si el rol es `parent`, no consulta `invitations` ni incluye pendientes en `parents`; para staff/admin el comportamiento no cambia. Es defensa en profundidad visible: la policy actual permitiría leerlas por API directa, pero este cambio no endurece RLS (fuera de alcance, follow-up).

- Alternativa descartada: filtrar solo en el cliente. El dato llegaría al navegador de la familia igualmente.

### 5. Post-login: mismo destino `/` con `callbackUrl` seguro

`signIn` honra `callbackUrl` solo si es ruta interna (empieza con `/`, sin `//`, sin origen externo) y si no, `/`. Ambos roles aterrizan en el feed, que ya viene filtrado por RLS y por rol en la UI. No se introduce un home familiar nuevo.

### 6. `/account` mínimo para que "Mi cuenta" sea real

La página redirige sin sesión a `/auth/login` (hoy `/login`, ruta inexistente, y además `middleware` ya protege la ruta). No se rediseña la página en este cambio; solo se corrige el destino y se enlaza "Mi cuenta" desde la navegación de ambos roles.

## Risks / Trade-offs

- [Invitaciones legibles por API/staff-policy para cualquier usuario de la guardería] → Este cambio excluye pendientes de la respuesta del perfil para `parent`, pero la policy `invitations_read_own_daycare` sigue permitiendo leerlas con el cliente Supabase. Mitigation: follow-up explícito para endurecer esa policy a staff + padres vinculados al hijo invitado; no bloquear este cambio por eso.
- [Doble consulta de contexto (shell + página) por request] → Aceptable en el patrón actual (`connection()` por request); si molesta, `cache()` por request es un cambio local sin impacto de comportamiento.
- [Degradar `/kids` de familia 'ocultando' controles pero dejando el modal montado] → No montar `AddChildModal`/`LinkParentModal` cuando no hay permiso, para no exponer acciones imposibles ni código de gestión innecesario al cliente familiar.
- [Regresión de staff si las props por rol quedan mal cableadas] → Verificación manual con usuario staff y parent reales (ver tasks): staff conserva publicar/editar/borrar, alta de niño, resumen editable e invitaciones.
- [Mobile nav nueva cambia layout en pantallas sin sidebar] → Mantenerla mínima y reutilizar la lista de ítems del shell; verificar que no tape contenido (padding inferior en `main` si es bottom bar).

## Migration Plan

- Sin migración de datos ni de esquema: cambios de código puros, desplegables en un solo release.
- Rollback: revertir el commit del cambio; no hay estado persistido nuevo que deshacer.
