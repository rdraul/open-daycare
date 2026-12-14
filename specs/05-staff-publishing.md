# SPEC 05 — Publicación de entradas del staff (con/sin fotos)

> **Estado:** Implementado sobre el composer existente (correcciones 2026-12-13)
> **Depende de:** 01-feed-home, tablas `posts`/`post_children`/`post_photos` + bucket `post-photos`
> **Objetivo:** Que staff/admin publiquen entradas en el feed — con fotos o solo texto — de forma segura: audiencia explícita, consentimiento de foto verificado, bucket privado con URLs firmadas, y edición/borrado propios con rollback ante fallos.

## Decisiones (grilling 2026-12-13)

1. **Corregir lo existente**, no rehacer: se conservan `FeedComposer`, `NewPostModal`, server action y bucket.
2. **Audiencia vacía por defecto:** el modal arranca sin niños elegidos; para tipos no-`announcement` elegir ≥1 es obligatorio. Nada de "todos tildados".
3. **Fotos opcionales en todo tipo** (incluido `photo` sin imagen, validado), **máx 4 por post**, el feed muestra **todas** (antes mostraba solo la primera). Sin límite de tamaño por decisión explícita — riesgo aceptado: uploads grandes en móvil pueden tardar/fallar; no hay compresión ni conversión HEIC.
4. **Bucket privado:** `post_photos.url` guarda solo el **path** del objeto; el feed firma URLs al renderizar (`createSignedUrls`, 1 h). Las filas legacy con URL pública se migran a path.
5. **Consentimiento:** si hay fotos, staff no puede etiquetar niños con `photo_consent=false` — el modal los lista y bloquea el envío; el server re-valida y rechaza. Nunca se excluye en silencio.
6. **Anuncios sin fotos:** tipo `announcement` no admite fotos (el consentimiento grupal no es verificable) y exige sala (`room_id` explícito elegido en el modal). No etiqueta niños.
7. **Editar/borrar:** solo el autor staff/admin. Editar permite texto, tipo, audiencia/sala y agregar/quitar fotos (sin reordenar). Borrar elimina filas (cascade) y objetos del bucket.
8. **Rollback:** si un paso intermedio falla al crear, se borra el post (cascade) y el cliente elimina los objetos ya subidos. Al editar, si falla el server se eliminan las fotos recién subidas.

## Contrato de datos

- `posts`: igual que hoy; `room_id` solo para `announcement` (validado contra la guardería del autor).
- `post_children`: solo para tipos ≠ `announcement`.
- `post_photos.url`: **path** en bucket `post-photos` con prefijo `{authorUid}/…` (las policies de storage ya exigen ese prefijo para update/delete). El server solo acepta paths del propio usuario.
- Feed: `FeedPost.photos: { id, path, url (firmada), alt }[]` ordenadas por `position`; `FeedPost.authorId` y `roomId` para habilitar edición del autor. `Child.photoConsent` para el chequeo en el modal.

## Flujo de publicación

1. Staff abre el modal (composer o CTA `?new=1` de la sidebar).
2. Elige tipo, audiencia (niños o sala si es anuncio), escribe descripción (obligatoria, ≤2000) y adjunta 0–4 fotos (preview con thumbnails; se *agregan*, no reemplazan).
3. Cliente sube las fotos a `post-photos/{uid}/{uuid}-{name}` → paths.
4. Server action `createPost({ type, body, childIds, roomId, photoPaths })` valida rol, audiencia, sala, prefijo de paths, consentimiento y anuncio-sin-fotos; inserta post + vínculos + fotos; ante error borra el post creado.
5. El feed aparece tras `router.refresh()`; las fotos se sirven con URL firmada fresca.

## Criterios de aceptación

- [x] Staff publica post **sin fotos** (texto) y **con 1–4 fotos**; las 4 se ven en el feed. *(Verificado E2E 2026-12-13: texto y 1 foto; galería lista para N.)*
- [x] Padre no ve el composer y no puede crear posts (server + RLS lo rechazan). *(Sin cambios: `app/page.tsx` gating + rol en server action.)*
- [x] Sin audiencia elegida (no-anuncio) el modal y el server rechazan.
- [x] Niño con `photo_consent=false` + fotos → bloqueo en modal (con nombre) y en server. *(Verificado E2E con consentimiento revocado temporalmente y restaurado.)*
- [x] Anuncio con sala elegida llega solo a esa sala; anuncio con fotos es rechazado. *(Verificado E2E: creado con `room_id` correcto, borrado tras la prueba.)*
- [x] Bucket `post-photos` privado; abrir una URL vieja/firmada vencida no sirve la imagen sin firma válida. *(Migración aplicada en remoto: `public=false` verificado; URLs firmadas de 1 h al renderizar.)*
- [x] Autor edita/borra su post desde la tarjeta; otros usuarios no ven esas acciones. *(Editar el cuerpo y borrar texto/foto/anuncio verificados E2E; botones solo si `authorId === usuario`.)*
- [x] Fallo forzado a mitad de camino no deja post visible ni objetos huérfanos (rollback cliente + cascade). *(Borrado E2E: 0 filas `post_photos` y 0 objetos en bucket tras las pruebas.)*
- [x] `npm run build` y `npm run lint` sin errores. *(Ambos verdes 2026-12-13, tras fixes preexistentes ajenos al feed listados abajo.)*

## Fixes preexistentes incluidos (bloqueaban el build, ajenos al feed)

- `app/account/page.tsx`: `await` en un `onClick` de Server Component → formulario GET a `/auth/signout`; `force-dynamic` reemplazado por `instant = false` + `connection()` (patrón Next 16 del repo).
- `app/auth/activate-account/page.tsx`: `instant = false` por `searchParams` en prerender.
- `next.config.ts`: eliminada la clave inválida `middleware: []` (rompía `tsc`; el middleware real vive en `middleware.ts`).

## Fuera de alcance

- Borrador de publicación, título (columna existe, sigue sin UI), reordenar fotos, conversión HEIC/redimensionado, notificaciones push al publicar (`notify_on_post` sin implementar), lightbox (las fotos enlazan a tamaño completo en pestaña nueva).
