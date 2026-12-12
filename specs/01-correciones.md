# SPEC 01 — Correcciones de alineación (specs 05-11) y trazabilidad DB/Auth

> **Estado:** propuesto  
> **Depende de:** SPEC 05, SPEC 06, SPEC 07, SPEC 08, SPEC 09, SPEC 10, SPEC 11 (originales) y `specs/database/05-supabase-users-schema.md` (local)  
> **Fecha:** 2026-12-11  
> **Objetivo:** Corregir los desalineamientos entre las specs originales (05-11), el estado real del repo y la base de datos, priorizando trazabilidad de migraciones, seguridad de rutas/auth y flujo real de invitaciones.

## Contexto (hallazgos)

- `npm run lint` pasa.
- No se pudo verificar remoto con CLI: `supabase migration list` fallaba por parseo de `.env.local`, un archivo corrupto que además sobrescribía a `.env`. **Resuelto:** se eliminó `.env.local` y el proyecto usa `.env` como único archivo de entorno.
- Migraciones locales existentes: solo rooms y children.
- Faltan migraciones locales para `daycares` y `users`.
- Existen stores en memoria para invitaciones/padres (`lib/invitation-store.ts`, `lib/parent-store.ts`) en lugar de tablas DB reales.
- Protección de rutas incompleta (`middleware.ts` protege solo `/account,/profile,/dashboard`).

## Alcance

**Incluye:**
- Unificar fuente de verdad de specs (originales vs estructura real del proyecto).
- Corregir trazabilidad DB (migraciones faltantes/correctivas, RLS/policies/triggers).
- Corregir auth/ruteo (middleware/proxy, login/logout, rutas públicas/privadas).
- Migrar kids e invitaciones a flujo real (DB + Supabase Auth) o definir explícitamente si se mantiene prototipo.
- Actualizar specs/documentación para reflejar decisiones.

**No incluye:**
- Features nuevas fuera de specs 05-11 (posts reales, notificaciones, uploads, UI extra).
- Refactors visuales no necesarios.

## Decisiones requeridas (antes de implementar)

- [ ] **Rutas:** mantener `/auth/login` y `/auth/activate-account` (actual) vs `/login`/`/activate` (spec).
- [ ] **Arquitectura de datos:** server actions vs API routes (elegir una).
- [ ] **Fuente de verdad users:** SPEC 08 original vs `specs/database/05-supabase-users-schema.md` (seed, RLS policies, `daycare_id` NOT NULL, `search_path`).
- [ ] **SPEC 06 PARA:** single-select (spec original) vs multi-select (implementación actual).
- [ ] **Estrategia migraciones:** baseline/correctivas sin editar migraciones aplicadas.

## Plan de implementación

1. **Auditar Supabase remoto y entorno local**
   - Usar `.env` como archivo de entorno (eliminar `.env.local` corrupto) y verificar que el CLI lo parsea.
   - Comparar migraciones locales/remotas y esquema real (tablas, enums, policies, triggers).
   - Documentar drift.

2. **DB base (P0)**
   - Agregar migración faltante de `daycares` (SPEC 07) o baseline equivalente.
   - Agregar migración faltante de `users`/enums/trigger (SPEC 08 / spec local 05) con decisión unificada.
   - Crear migración correctiva para `rooms/children` (SPEC 10): `relationship_type`, RLS policies, seed rooms canónico, nullability/defaults/trigger `updated_at`.
   - Crear migración para `invitations`/`parent_children` (SPEC 11) con RLS/policies/índices.

3. **Auth y protección de rutas (P0)**
   - Unificar `middleware.ts` / `utils/supabase/middleware.ts` (o `proxy.ts` si se adopta convención Next 16).
   - Usar `getClaims()`, remover cookie manual `sb:token`.
   - Proteger todas las rutas privadas por defecto; dejar públicas solo auth/activate/estáticos.
   - Login: loading + error inline (sin `alert`); mantener patrón elegido (server action o cliente) pero consistente.
   - Logout: conectar botón de `components/layout/sidebar.tsx` a signout real.

4. **Kids/rooms datos reales (P1)**
   - Implementar capa de datos (`app/_actions/children.ts` o equivalente único).
   - Migrar `app/kids/page.tsx` a datos reales (rooms+children por daycare).
   - Definir/implementar detalle real (`/kids/[id]` o ruta actual) con carga por ID.
   - Conectar `components/ninos/add-child-modal.tsx` a creación real en DB.
   - Quitar dependencia de mock para kids (mantener solo lo necesario para feed).

5. **Invitaciones reales end-to-end (P1)**
   - Reemplazar `lib/invitation-store.ts` / `lib/parent-store.ts` por persistencia DB.
   - Implementar create/validate/accept invitation (DB + Resend).
   - Usar `NEXT_PUBLIC_APP_URL` y ruta real de activación.
   - Convertir `app/auth/activate-account/page.tsx` en flujo real (código, validación, alta Auth, vínculo parent_children, status accepted).
   - Actualizar listado de padres para leer estado real.

6. **Alineación UI/specs (P2)**
   - SPEC 05: alinear comportamiento post-envío (refetch/optimista) y documentación.
   - SPEC 06: confirmar multi-select PARA y actualizar spec o código.
   - Actualizar specs originales/locales para reflejar rutas/contratos reales.

## Criterios de aceptación

- [ ] Existe trazabilidad local de migraciones para `daycares` y `users` (o baseline documentada y validada).
- [ ] `rooms/children` tienen esquema y RLS/policies coherentes con la decisión final.
- [ ] Existen tablas/policies de `invitations` y `parent_children` (si se elige flujo real).
- [ ] Rutas privadas (`/`, `/kids`, `/kids-profile`, etc.) redirigen a login sin sesión.
- [ ] Login/activate redirigen a `/` con sesión activa.
- [ ] Login muestra loading y error inline; logout funciona desde UI.
- [ ] `/kids` y detalle cargan datos reales desde Supabase.
- [ ] “Agregar niño” persiste en DB y refresca lista.
- [ ] Flujo invitar -> activar cuenta -> vincular padre funciona end-to-end (si flujo real).
- [ ] `npm run lint` y `npx tsc --noEmit` pasan.
- [ ] Specs actualizadas sin contradicciones (07-11 y spec local 05).

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Migraciones ya aplicadas en remoto | No editar migraciones existentes; usar migraciones correctivas/baseline. |
| Drift entre spec original y proyecto real | Tomar decisiones de nomenclatura/arquitectura antes de tocar código. |
| RLS bloquea flujos | Probar policies con usuario staff/parent real y casos de misma guardería. |
| Cambio de rutas rompe links | Centralizar rutas públicas/redirects y actualizar links/UI/tests manuales. |
| Mezcla API routes + actions + stores memoria | Elegir una sola capa y eliminar la obsoleta al final. |

## Fuera de alcance

- Feed/posts reales, notificaciones push/SMS, upload de fotos, gestión avanzada de invitaciones, reset password completo, OAuth. 

## Verificación

- `npm run lint`
- `npx tsc --noEmit`
- `npx supabase migration list` (con `.env` configurado y el proyecto linkeado)
- Checks SQL: enums, tablas, columnas, FKs, RLS, policies, triggers, seeds
- Prueba manual: login/logout, protección rutas, crear niño, invitar, activar, ver padre vinculado
