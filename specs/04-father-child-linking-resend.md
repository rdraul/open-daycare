# SPEC 04 — Vinculación de Padre a Niño con Resend

> **Status:** aprobado
> **Depends on:** SPEC 02 — Pantallas de Niños y Perfil Niño
> **Fecha:** 2026-12-10
> **Objective:** Permitir que un padre se registre y se vincule a un niño utilizando un código de invitación enviado por correo electrónico mediante Resend.com

## Alcance

**Incluido:**

- Ruta `/link-parent` o flujo dentro de `/kids-profile` para vincular padre/hijo
- Generación de código de invitación único (ej. `7K4P9`) de 5 caracteres alfanuméricos
- Envío de correo electrónico mediante Resend.com con el código de invitación
- Página de registro donde el padre ingresa el código y sus datos (nombre, email, rol: Mamá/Papá/Tutor)
- Creación de usuario en `public.users` con `role = 'parent'` y `status = 'pending'`
- Vinculación `parent_children` entre el usuario y el niño (`child_id`)
- Badge `VINCULAR` en la tarjeta del niño con color `#F9D2DE` / `#C56486`
- El padre creado tiene siempre status `pendiente` hasta que lo active el staff

**Fuera de alcance (para specs futuros):**

- Flujo de login real después del registro
- Confirmación de email real (`email_confirmed_at`)
- Activación del padre por parte del padre/madre (solo staff/maestra puede vincular)
- Múltiples códigos de invitación por niño
- Roles `parent` o `admin` con permisos de API
- Base de datos real o API endpoints funcionales

## Data model

No se introducen nuevas estructuras en `lib/mock-data.ts`. El flujo usa modelos existentes:

- **Child** (ya existe en mock-data): tiene `badgeLabel: "VINCULAR"`, `badgeBg: "#F9D2DE"`, `badgeText: "#C56486"`
- **Parent** (ya existe en mock-data): `status: "pendiente"`, `role: "Mamá" | "Papá" | "Tutor/a"`
- **Nueva estructura temporal** para el formulario de registro en el componente `LinkParentModal`:
  - `name: string` — nombre del padre/madre
  - `email: string` — email válido
  - `role: "Mamá" | "Papá" | "Tutor/a"` — rol del padre
  - `invitationCode: string` — código de 5 caracteres que viene en el correo

La tabla `parent_children` en la base de datos (SPEC de migración futura) tendrá:
- `parent_id: uuid → public.users`
- `child_id: uuid → public.children`
- `relationship: relationship_type` (father, mother, guardian)

## Implementation plan

1. **Crear componente `LinkParentModal`** (si no existe) con formulario de registro:
   - Campos: nombre, email, rol (Mamá/Papá/Tutor), código de invitación
   - Botón "Enviar invitación" que llama a Resend.com API
   - Modal que se abre desde `ParentsList` en `/kids-profile`

2. **Integrar Resend.com cliente**:
   - Configurar clave API `RESEND_API_KEY` en `.env.local`
   - Función `sendInvitationEmail(to: email, code: invitationCode, kidName: string)`
   - Endpoint `/api/send-invitation` que usa `@supabase/ssr` para obtener el día caree ID

3. **Generar y almacenar código de invitación**:
   - Crear código único de 5 chars alfanuméricos (`Math.random().toString(36).substring(2, 7).toUpperCase()`)
   - Guardar en tabla `invitations` (migración futura) o en memoria sesión
   - Asociar el código al `child_id` que se está vinculando

4. **Página de recepción de invitación**:
   - Ruta `/accept-invitation?code=7K4P9`
   - Formulario: nombre, email, rol
   - Al submitear: crear `public.users` con `role = 'parent'`, `status = 'pending'`
   - Crear registro en `parent_children` linking al niño
   - Mostrar mensaje de éxito y cerrar modal

5. **Actualizar UI en `/kids-profile`**:
   - Badge `VINCULAR` en tarjetas de niño que ya tiene padre pendiente
   - Botón "Vincular otro padre" siempre disponible (como especificado)
   - Lista de padres vinculados con badges ACTIVA/PENDIENTE

6. **Probar el flujo completo**:
   - Abrir `/kids-profile` de un niño sin padres vinculados
   - Click en "Vincular otro padre"
   - Llenar formulario y enviar código por Resend
   - Recibir correo, hacer click, completar registro
   - Verificar que el padre aparezca en la lista con badge PENDIENTE

## Acceptance criteria

- [ ] Al hacer click en "Vincular otro padre" en `/kids-profile`, se abre un modal con formulario
- [ ] El modal tiene campos: nombre, email, rol (Mamá/Papá/Tutor), código de invitación
- [ ] Al hacer click en "Enviar invitación", se usa Resend.com para enviar email al padre
- [ ] El email contiene un código único de 5 caracteres alfanuméricos y enlace a `/accept-invitation`
- [ ] Al acceder `/accept-invitation?code=XXXXX`, se muestra formulario para completar registro
- [ ] Al submitear el formulario de registro, se crea usuario en `public.users` con `role = 'parent'` y `status = 'pending'`
- [ ] Se crea el registro en `parent_children` linking al niño correspondiente
- [ ] El padre aparece en la lista "PADRES VINCULADOS" con badge PENDIENTE (color `#F9D2DE` / `#C56486`)
- [ ] El botón "Vincular otro padre" sigue disponible después de cada operación
- [ ] No se agregaron dependencias nuevas a `package.json` (solo uso de `@supabase/ssr` que ya existe)

## Decisions taken and discarded

- **Sí:** Usar Resend.com para envío de correos (tercer servicio, no dependencias complejas de Node email)
- **Sí:** Código de invitación de 5 caracteres alfanuméricos (suficientemente único para desarrollo)
- **Sí:** Padre creado siempre con status `pendiente` (consistente con comportamiento actual)
- **Sí:** Badge `VINCULAR` con colores `#F9D2DE` / `#C56486` (consistente con mock-data.ts)
- **No:** Flujo de login real después del registro (fuera de alcance, va en spec futuro)
- **No:** Confirmación de email real vía `email_confirmed_at` (va en spec futuro)
- **No:** Múltiples códigos por niño (cada niño tiene un código a la vez)
- **No:** Permisos de API para el padre (solo UI y lista de padres, sin acceso a datos)

## Riesgos

| Riesgo | Mitigación |
|--------|------------|
| La clave API de Resend se exponga en el cliente | Usar `Resend` solo en routes del servidor (`next/route`), nunca en componentes cliente |
| Código de invitación colisione | Usar `Math.random().toString(36).substring(2, 7).toUpperCase()` + validar unicidad en memoria |
| El padre creado con status `pendiente` never se active | Documentar que solo el staff/maestra puede cambiar a `activa` en futuros specs |
| El formulario de aceptación de invitación se abuse (codes adivinados) | Código de 5 chars tiene 36⁵ ≈ 60M combinaciones, suficiente para desarrollo; en producción usar UUIDs |

## What is **not** in this spec

- Login, logout o sesión real después del registro del padre
- Base de datos, API persistencia o endpoints reales (usarán mock data y migraciones futuras)
- Cambio de status de `pendiente` a `activa` (solo staff/maestra en specs futuros)
- Validación de email en tiempo real o SMTP real
- Múltiples códigos de invitación por niño
- Roles `parent` con permisos de autenticación en API

---

**Próximo paso:** Una vez revisado y aprobado, run `/spec-impl 04-father-child-linking-resend` para implementar la especificación.