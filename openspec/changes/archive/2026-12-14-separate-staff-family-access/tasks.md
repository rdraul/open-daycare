# Tasks

## 1. Rol e identidad en el shell

- [x] 1.1 Agregar helper de rol (`isStaffRole`) en `lib/data/current-user.ts` y verificar con `npm run lint` que compila sin errores
- [ ] 1.2 Refactor de `AppShell` para resolver identidad/rol con `getCurrentUserContext()` (sin metadata de sesión ni fallback "Maestra") y verificar manualmente con usuario parent que el shell muestra rol Familia y con staff que muestra Maestra/Admin
- [ ] 1.3 `Sidebar` por rol (staff: Feed, Niños, "Nueva publicación", Mi cuenta; parent: Feed, Mis hijos, Mi cuenta), retirar "Avisos" y verificar en viewport desktop que cada rol ve solo sus ítems

## 2. Navegación móvil

- [ ] 2.1 Agregar navegación móvil mínima por rol (reutiliza la lista resuelta del shell, avatar a `/account`, logo a `/`) en `MobileTopBar` o bottom bar equivalente y verificar en viewport móvil que una familia llega a Feed y Mis hijos sin tipear URLs
- [ ] 2.2 Verificar que la nav móvil no tape contenido al final de las pantallas (padding inferior) en `/`, `/kids` y `/kids-profile`

## 3. Feed por rol

- [ ] 3.1 Confirmar/ajustar el gating existente en `app/page.tsx` y `PostCard` (composer y menú editar/borrar solo staff/author) y verificar con usuario parent que no aparece ningún acceso a publicar/editar en el feed
- [ ] 3.2 Verificar con usuario staff que publicar, editar y borrar siguen funcionando de punta a punta

## 4. `/kids` y `/kids-profile` por rol

- [ ] 4.1 `app/kids/page.tsx` + `KidsBoard`/`NinosHeader`: prop de gestión por rol; parent ve "Mis hijos" sin "Agregar niño", sin `AddChildModal` montado y sin buscador global — verificar con parent que solo ve a sus hijos vinculados y con staff la gestión completa
- [ ] 4.2 `app/kids-profile/page.tsx` + `ProfileBoard`/`ParentsList`: modo staff derivado de un único `isStaff`; si es parent, no montar `LinkParentModal`, no pasar handlers de vincular/reenviar, ocultar el botón "Vincular otro padre" y dejar el resumen en lectura — verificar con parent (propio hijo: lectura; hijo ajeno por URL: sin datos) y con staff (flujo completo intacto)
- [ ] 4.3 `lib/data/child-profile.ts`: excluir invitaciones pendientes de la respuesta cuando el contexto es `parent` y verificar en el payload/render que una familia no recibe datos de pendientes

## 5. Auth, cuenta y verificación final

- [ ] 5.1 `app/auth/login/actions.ts`: honrar `callbackUrl` solo si es ruta interna segura (relativa, sin `//` ni origen externo), resto a `/`; verificar login directo → `/`, login tras redirect a `/kids-profile?id=...` → vuelve, y `callbackUrl` externo → `/`
- [ ] 5.2 Corregir redirect sin sesión en `app/account/page.tsx` a `/auth/login` y verificar que "Mi cuenta" llega a la página con sesión y que sin sesión termina en login
- [ ] 5.3 Verificación integral: `npm run lint` sin errores; con usuario staff y con usuario parent reales, recorrer feed, `/kids`, `/kids-profile` (desktop y móvil) confirmando que parent no ve herramientas staff ni por URL directa y que las acciones staff invocadas como parent siguen rechazando (defense in depth)

## Workflow follow-up

- Archivar el change cuando el review del proyecto esté satisfecho y verificar el resultado archivado.
- Follow-up opcional fuera de este change: endurecer la policy `invitations_read_own_daycare` para que solo staff y padres vinculados al hijo invitado lean invitaciones pendientes.
