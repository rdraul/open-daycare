# SPEC 01 — Home con feed de la guardería

> **Estado:** Implementado
> **Depende de:** Ninguno (primer spec)
> **Fecha:** 2026-12-04
> **Objetivo:** Replicar `references/pantallas/feed.dc.html` como home `/` de la app, usando datos mock y sin autenticación ni base de datos.

## Por qué existe este spec

Es el primer spec del proyecto y fija el contrato visual y estructural de la app: shell, tokens de diseño, tipografías y modelo de datos mock. Las pantallas futuras reutilizan esta base. La referencia HTML es la fuente de verdad para cualquier valor visual no detallado acá.

## Alcance

**Incluido:**

- Ruta `/` con el feed de la guardería.
- Fidelidad visual al HTML de referencia en desktop: paleta, tipografías, sidebar, tarjetas, espaciados y sombras.
- Layout usable en pantallas angostas: sin scroll horizontal, sidebar reemplazada por una barra superior mínima.
- Módulo de datos mock tipado con el usuario, la sala y los 3 posts.
- Enlaces del menú, CTA y acciones como placeholders.

**Fuera de alcance (para specs futuros):**

- Autenticación, login, sesión y cierre de sesión real.
- Base de datos, API, persistencia o carga de imágenes.
- Pantallas de Niños, Avisos, Mi cuenta, Crear publicación, Detalle, Familia y Login.
- Interacciones de like, comentario o edición.
- Navegación móvil completa (menú lateral o bottom bar).
- Modo oscuro e internacionalización.

## Modelo de datos

Este spec introduce datos mock tipados, sin persistencia.

```ts
export type PostType = "achievement" | "activity" | "announcement";

export type PostAuthor =
  | { kind: "child"; name: string; initials: string }
  | { kind: "announcement" };

export type PostAudience =
  | { kind: "childFamily"; childName: string }
  | { kind: "room" };

export interface FeedPost {
  id: string;
  type: PostType;
  author: PostAuthor;
  publishedTime: string; // "14:20"
  audience: PostAudience;
  body: string;
  likes: number;
  comments: number;
  photo?: { alt: string };
}

export interface StaffUser {
  name: string; // "Caro Giménez"
  role: string; // "Maestra"
  initials: string; // "C"
}

export interface FeedPageData {
  roomName: string; // "Sala Soles"
  roomShortName: string; // "Soles"
  childrenCount: number; // 12
  dateLabel: string; // "martes 17 jun"
  currentUser: StaffUser;
  posts: FeedPost[];
}
```

Las frases de pantalla se derivan en los componentes, no viven en el mock:

```tsx
// components/feed/post-card.tsx
const audienceLabel =
  post.audience.kind === "room"
    ? "Para: toda la sala"
    : `Para: familia de ${post.audience.childName}`;

const authorLabel =
  post.author.kind === "announcement" ? "Anuncio general" : post.author.name;
```

Contenido exacto que debe devolver el mock:

| Post | Tipo | Autor | Hora | Audiencia | Likes | Comentarios |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `achievement` | Mateo (M) | 14:20 | familia de Mateo | 3 | 1 |
| 2 | `activity` | Mateo (M) | 09:40 | familia de Mateo | 5 | 2 |
| 3 | `announcement` | Anuncio general | 07:50 | toda la sala | 8 | 0 |

Los cuerpos de los posts se copian literalmente de la referencia. El post 2 incluye `photo.alt: "Foto · pintando con témperas"`.

### Tokens de diseño

```css
@theme inline {
  --font-sans: var(--font-nunito);
  --font-display: var(--font-fredoka);

  --color-cream: #f6ecdf;
  --color-surface: #fffdf9;
  --color-line: #ece0d0;
  --color-ink: #3f362e;
  --color-muted: #94887b;
  --color-faint: #a89a8b;
  --color-coral: #e0654a;
  --color-coral-strong: #d9583c;
  --color-coral-soft: #fbe3d8;
}
```

Colores de badges, avatar infantil y gradientes se toman exactamente de la referencia:

- Logro: fondo `#CFEBD8`, texto/punto `#3E9B6C`.
- Actividad: fondo `#C7E7F1`, texto/punto `#2E89A6`.
- Anuncio: fondo `#CCD8F4`, texto/punto `#4E72C8`.
- Avatar de niño: fondo `#A9D9E8`, texto `#1F7A93`.
- Gradiente del logo: `155deg`, `#F8C3A8` → `#F2937A`.
- Gradiente del CTA: `180deg`, `#F4977E` → `#EE8164`.

Convenciones:

- Todos los textos y valores de la referencia son estáticos; no se calculan fechas ni contadores.
- Nombres de archivos, componentes, tipos, campos y variables en inglés.
- El copy de pantalla (`Para: ...`, `publicado por vos`, etiquetas de badge) se deriva en los componentes; el mock guarda solo datos.
- Los íconos son SVG inline copiados de la referencia.

## Plan de implementación

1. Configurar la base visual: tokens en `app/globals.css`, fuentes Fredoka y Nunito con `next/font/google` en `app/layout.tsx`, `lang="es"` y metadata de OpenDayCare. Verificación: `/` muestra fondo `#F6ECDF`, texto `#3F362E` y Nunito en el cuerpo.
2. Crear `lib/mock-data.ts` con los tipos y `feedPageData` exacto. Verificación: `npx tsc --noEmit` pasa.
3. Crear `components/icons.tsx` con los SVG inline necesarios: sol, home, niños, avisos, cuenta, logout, plus, cámara, corazón, comentario, megáfono y foto. Verificación: el archivo compila y los íconos se renderizan con `currentColor`.
4. Crear `components/layout/sidebar.tsx`, `components/layout/mobile-top-bar.tsx` y `components/layout/app-shell.tsx`: marca, CTA, navegación con Feed activo, usuario al pie y shell de dos columnas. Verificación: a 1440 px la sidebar mide 248 px y permanece fija; a 390 px se oculta y aparece la barra superior.
5. Crear `components/feed/feed-header.tsx` y `components/feed/feed-composer.tsx` con los textos exactos de la referencia. Verificación: se leen `GUARDERÍA · SALA SOLES`, `Buenas, Caro`, `12 niños · martes 17 jun` y `Compartí un momento…`.
6. Crear `components/feed/post-type-badge.tsx` y `components/feed/post-card.tsx`, incluyendo avatar, etiquetas derivadas (`Para: ...`, `publicado por vos`), cuerpo, contadores, placeholder de foto y acciones. Verificación: los 3 posts se renderizan con sus badges y colores.
7. Reemplazar `app/page.tsx` con el feed conectado a `feedPageData` y eliminar las referencias al starter de Next.js. Verificación: `/` no muestra contenido de plantilla y el feed completo está visible.
8. Ajuste fino de fidelidad: capturas con Playwright a 1440×900 y 390×844 guardadas en `.playwright-ncp/`, comparación contra la referencia y corrección de espaciados, sombras y tipografías. Verificación: las capturas coinciden visualmente con la referencia.

## Criterios de aceptación

- [ ] `npm run dev` sirve `/` sin errores en consola.
- [ ] `npm run lint` y `npm run build` terminan sin errores.
- [ ] El fondo de la app es `#F6ECDF` y el color de texto base es `#3F362E`.
- [ ] Fredoka se aplica a la marca, títulos, nombres e iniciales; Nunito al resto.
- [ ] A 1440×900 la sidebar mide 248 px, tiene fondo `#FFFDF9` y borde derecho `#ECE0D0`.
- [ ] En desktop solo scrollea el contenido principal; la sidebar queda fija.
- [ ] El ítem Feed aparece activo con fondo `#FBE3D8` y color `#D9583C`; los demás no.
- [ ] El encabezado muestra exactamente `GUARDERÍA · SALA SOLES`, `Buenas, Caro` y `12 niños · martes 17 jun`.
- [ ] El composer muestra el avatar `C`, `Compartí un momento…` y el ícono de cámara.
- [ ] Se muestran 3 posts en orden logro, actividad y anuncio, con badges, horas, audiencias, textos y contadores exactos.
- [ ] El post de actividad muestra el placeholder `Foto · pintando con témperas` con borde punteado.
- [ ] El mock no contiene las frases `Para: ...` ni `publicado por vos`; se derivan en los componentes.
- [ ] Los enlaces del menú, CTA, editar y comentarios apuntan a `#` y no generan 404.
- [ ] A 390×844 no hay scroll horizontal, la sidebar no aparece y la barra superior muestra marca y avatar.
- [ ] Existen capturas en `.playwright-ncp/home-desktop-1440.png` y `.playwright-ncp/home-mobile-390.png` con paridad visual respecto de la referencia.
- [ ] No se agregaron dependencias nuevas a `package.json`.

## Decisiones tomadas y descartadas

- **Sí:** Server Components puros. La pantalla es estática y no necesita estado de cliente.
- **Sí:** Tokens de Tailwind 4 más utilidades con valores exactos. **No:** copiar los estilos inline del HTML, para mantener el código legible y reutilizable.
- **Sí:** `lib/mock-data.ts` tipado y reutilizable. **No:** datos hardcodeados en la página ni JSON sin tipos.
- **Sí:** datos separados del copy derivado: `PostAudience` modela la audiencia y `PostCard` arma `Para: ...`.
- **No:** guardar frases de UI preformateadas en el mock (`audience`, `byline`) ni duplicar el nombre de la sala en `StaffUser`.
- **Sí:** `next/font/google` con Fredoka y Nunito. **No:** `<link>` externo a Google Fonts; se evita el parpadeo y la dependencia de red en runtime.
- **Sí:** SVG inline copiados de la referencia. **No:** `lucide-react`; los trazos no serían idénticos y suma una dependencia.
- **Sí:** enlaces placeholder con `href="#"`. **No:** crear páginas de relleno; esas rutas van en specs futuros.
- **Sí:** contenido estático idéntico a la referencia, incluida la fecha `martes 17 jun`. **No:** fechas dinámicas, que romperían la paridad visual.
- **Sí:** barra superior mínima en móvil con marca y avatar. **No:** navegación móvil completa; queda para otro spec.
- **No:** autenticación, sesión o logout real. El botón de cerrar sesión es decorativo.
- **No:** base de datos, API o persistencia.
- **No:** lightbox de foto ni pantalla de detalle.
- **No:** modo oscuro.
- **Sí:** capturas de Playwright dentro de `.playwright-ncp/`, según las reglas del proyecto.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Diferencias de renderizado entre Fredoka/Nunito self-hosted y la referencia | Usar los mismos pesos y subsets; validar con captura a 1440×900. |
| Los tokens de fuente de Tailwind 4 no se aplican como se espera | Mapear las variables de `next/font` en `@theme` y verificar el estilo computado. |
| Doble scrollbar en móvil por el scroll interno de desktop | Activar el scroll interno solo desde `lg`; en móvil usar el flujo normal del documento. |
| La comparación visual falla por zoom o ancho de scrollbar | Capturas con viewport fijo y `deviceScaleFactor: 1`; comparar a 1440×900. |
| `next/font` descarga las fuentes en build y requiere red | Hacer el primer build con red disponible; luego quedan cacheadas. |
| Valores visuales no documentados acá | La referencia `feed.dc.html` es la fuente de verdad. |

## Lo que **no** incluye este spec

- Login, activación de cuenta, roles o permisos.
- Base de datos, API o persistencia.
- Pantallas de Niños, Avisos, Mi cuenta, Crear publicación, Detalle, Familia o Foto.
- Likes, comentarios o edición funcionales.
- Subida o visualización real de imágenes.
- Navegación móvil completa.
- Modo oscuro.

Cada uno de esos puntos, si se implementa, va en su propio spec.
