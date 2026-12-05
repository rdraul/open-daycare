# SPEC 02 — Pantallas de Niños y Perfil Niño

> **Estado:** Implementado
> **Depende de:** SPEC 01 — Home con feed de la guardería
> **Fecha:** 2026-12-04
> **Objetivo:** Replicar `references/pantallas/ninos.dc.html` y `references/pantallas/perfil-nino.dc.html` como rutas `/kids` y `/kids-profile`, usando datos mock y sin autenticación ni base de datos.

## Por qué existe este spec

Este spec extiende la base visual fijada por el spec 01 (shell, tokens de diseño, tipografías, sidebar, AppShell) para agregar la gestión de niños y el detalle de perfil de un niño. Las pantallas de referencia son la fuente de verdad para cualquier valor visual no detallado acá.

## Alcance

**Incluido:**

- Ruta `/kids` con el listado de niños en grid de 2 columnas, barra de búsqueda y sección por sala.
- Ruta `/kids-profile` con el perfil detalle de un niño: header con avatar grande, nombre, botón "Editar", tarjeta de alergias, datos de nacimiento/sala/ingreso, y panel lateral con "Resumen del día" y padres vinculados.
- Fidelidad visual al HTML de referencia en desktop: paleta, tipografías, sidebar, tarjetas, espaciados, sombras y badges.
- Módulo de datos mock tipado con los niños, padres vinculados y datos de perfil.
- Enlaces del menú, CTA y acciones como placeholders (`href="#"`).

**Fuera de alcance (para specs futuros):**

- Autenticación, login, sesión y cierre de sesión real.
- Base de datos, API, persistencia o carga de imágenes.
- Páginas de destino de los enlaces placeholder: `agregar-nino`, `resumen-dia`, `vincular-padre`, `login`.
- Interacciones de edición, vinculación o resumen de día funcionales.
- Navegación móvil completa (menú lateral o bottom bar).
- Modo oscuro e internacionalización.

## Modelo de datos

Este spec introduce tipos mock tipados, sin persistencia.

```ts
export type ParentStatus = "activa" | "pendiente";

export interface Parent {
  id: string;
  name: string;
  initials: string;
  role: string; // "Mamá" | "Papá"
  status: ParentStatus;
}

export interface Child {
  id: string;
  name: string;
  initials: string;
  age: number; // 2 o 3
  parentsLinked: number | null;
  badgeLabel?: string; // ej. "MANÍ", "LACTOSA", "VINCULAR"
  badgeBg?: string;
  badgeText?: string;
  avatarBg: string;
  avatarText: string;
}

export interface ChildProfileData {
  child: Child;
  birthdate: string; // "12 mar 2022"
  room: string; // "Sala Soles"
  entryDate: string; // "feb 2025"
  allergiesTitle: string; // "Alergias y notas"
  allergiesBody: string;
  parents: Parent[];
}

export interface NinosPageData {
  roomLabel: string; // "SALA SOLES"
  childrenCount: number; // 8
  children: Child[];
}
```

Los datos mock son estáticos y copiados literalmente de las referencias: 8 niños con sus colores de avatar, badges de alergia/vincular y estados de padres exactamente como se ven en `ninos.dc.html`. El perfil de Mateo Fernández usa los datos de `perfil-nino.dc.html`.

Contenido exacto del mock:

| Niño | Iniciales | Edad | Padres vinculados | Badge | Avatar |
|------|-----------|------|-------------------|-------|--------|
| Mateo Fernández | M | 3 años | 2 | MANÍ | #A9D9E8 / #1F7A93 |
| Sofía Méndez | S | 2 años | 1 | — | #F4B8CC / #C44A7A |
| Benjamín Ruiz | B | 3 años | 2 | — | #B9DEC4 / #3E8B62 |
| Valentina Soto | V | 2 años | null | VINCULAR | #F4DC8E / #9A7B1E |
| Tomás Díaz | T | 3 años | 1 | LACTOSA | #C9B6E8 / #7B5FC0 |
| Emma Castro | E | 2 años | 1 | — | #F4B8CC / #C44A7A |
| Lucas Romero | L | 3 años | 1 | — | #A9D9E8 / #1F7A93 |
| Olivia Vega | O | 2 años | 1 | — | #B9DEC4 / #3E8B62 |

Perfil de Mateo Fernández:

| Campo | Valor |
|-------|-------|
| Nombre | Mateo Fernández |
| Edad / Sala | 3 años · Sala Soles |
| Fecha de nacimiento | 12 mar 2022 |
| Sala | Soles |
| Ingreso | feb 2025 |
| Alergias y notas | Alergia al maní. Evitar frutos secos. Lleva inhalador en la mochila. |

Padres vinculados de Mateo:

| Padre | Rol | Estado |
|-------|-----|--------|
| Lucía Fernández | Mamá | ACTIVA |
| Diego Fernández | Papá | PENDIENTE |

## Tokens de diseño

Se reutilizan los tokens definidos en el spec 01 (`app/globals.css`):

```css
--color-cream: #f6ecdf;
--color-surface: #fffdf9;
--color-line: #ece0d0;
--color-ink: #3f362e;
--color-muted: #94887b;
--color-faint: #a89a8b;
--color-coral-strong: #d9583c;
--color-coral-soft: #fbe3d8;
```

Colores adicionales usados directamente como valores arbitrarios en los componentes (sin agregar tokens globales nuevos):

- Avatar fondos/colores: `#A9D9E8`/`#1F7A93`, `#F4B8CC`/`#C44A7A`, `#B9DEC4`/`#3E8B62`, `#F4DC8E`/`#9A7B1E`, `#C9B6E8`/`#7B5FC0`
- Tarjeta alergias: fondo `#FBDAD6`, ícono `#F4A8A0`, título `#C5413A`, texto `#B25249`
- Badges padres: `#CFEBD8`/`#3E9B6C` (activa), `#F7E7A6`/`#9A7B1E` (pendiente)
- Badges niños: `#FBD8CC`/`#D9684A` (alergia/lactosa), `#F9D2DE`/`#C56486` (vincular)
- Bordes/divisores: `#ECE0D0`, `#F0E6D8`, `#E7DAC8`, `#D8CBBA` (dashed)
- Sombra kid: `rgba(120,90,60,0.5)`
- Hover kid: borde `#F2A78E`, `translateY(-2px)`
- Gradiente CTA: `180deg`, `#F4977E` → `#EE8164`, sombra `0 8px 18px -8px rgba(238,129,100,0.7)`

Convenciones:

- Todos los textos y valores de la referencia son estáticos; no se calculan fechas ni contadores.
- Nombres de archivos, componentes, tipos, campos y variables en inglés.
- El copy de pantalla se deriva en los componentes; el mock guarda solo datos.
- Los íconos son SVG inline copiados de la referencia.
- Enlaces placeholder con `href="#"`.

## Plan de implementación

1. Agregar tipos `Parent`, `Child`, `ChildProfileData`, `NinosPageData` y datos mock estáticos a `lib/mock-data.ts`. Verificación: `npx tsc --noEmit` pasa.
2. Agregar íconos `AlertTriangleIcon`, `SearchIcon`, `ChevronRightIcon` a `components/icons.tsx`. Verificación: el archivo compila y los íconos se renderizan con `currentColor`.
3. Crear componentes de `/kids`: `NinosHeader`, `NinosSearch`, `RoomDivider`, `KidCard`, `NinosGrid`. Verificación: se renderizan título "GESTIÓN / Niños", búsqueda "Buscar niño…", "SALA SOLES · 8 niños" y 8 tarjetas en grid de 2 columnas.
4. Crear componentes de `/kids-profile`: `ChildProfileHeader`, `ChildAllergiesCard`, `ChildInfoCard`, `ResumenDiaButton`, `ParentItem`, `ParentsList`. Verificación: se renderizan avatar grande, nombre, "Editar", tarjeta de alergias, 3 filas de datos, botón "Resumen del día", lista de padres con badges ACTIVA/PENDIENTE y "Vincular otro padre".
5. Crear páginas `app/kids/page.tsx` y `app/kids-profile/page.tsx` conectadas al `AppShell` existente. Verificación: las rutas `/kids` y `/kids-profile` renderizan dentro del shell con sidebar fija.
6. Build y lint sin errores. Verificación: `npm run build` y `npm run lint` terminan sin errores.

## Criterios de aceptación

- [ ] `npm run dev` sirve `/kids` y `/kids-profile` sin errores en consola.
- [ ] `npm run lint` y `npm run build` terminan sin errores.
- [ ] En `/kids` se muestra el encabezado "GESTIÓN / Niños" con botón "Agregar niño".
- [ ] En `/kids` se muestra la barra de búsqueda con placeholder "Buscar niño…".
- [ ] En `/kids` se muestra "SALA SOLES · 8 niños" con línea divisoria.
- [ ] En `/kids` se renderizan 8 tarjetas de niño en grid de 2 columnas con avatar, nombre, edad/padres y badge o flecha.
- [ ] Al hacer hover en una tarjeta de niño, el borde cambia a `#F2A78E` y se eleva 2px.
- [ ] En `/kids-profile` se muestra "Volver a Niños", avatar grande (84px), nombre "Mateo Fernández", "3 años · Sala Soles" y botón "Editar".
- [ ] En `/kids-profile` se muestra la tarjeta de alergias con fondo `#FBDAD6` y texto "Alergia al maní. Evitar frutos secos. Lleva inhalador en la mochila."
- [ ] En `/kids-profile` se muestran las filas: Fecha de nacimiento (12 mar 2022), Sala (Soles), Ingreso (feb 2025).
- [ ] En `/kids-profile` se muestra el botón oscuro "Resumen del día".
- [ ] En `/kids-profile` se muestra la sección "PADRES VINCULADOS" con Lucía Fernández (ACTIVA) y Diego Fernández (PENDIENTE).
- [ ] En `/kids-profile` se muestra "Vincular otro padre" con ícono plus y borde punteado.
- [ ] Los enlaces del menú, CTA, editar y acciones apuntan a `#` y no generan 404.
- [ ] Fredoka se aplica a títulos y nombres; Nunito al resto del texto.
- [ ] No se agregaron dependencias nuevas a `package.json`.

## Decisiones tomadas y descartadas

- **Sí:** Server Components puros. Las pantallas son estáticas y no necesitan estado de cliente.
- **Sí:** Tokens de Tailwind 4 más utilidades con valores exactos. **No:** copiar los estilos inline del HTML, para mantener el código legible y reutilizable.
- **Sí:** `lib/mock-data.ts` tipado y reutilizable. **No:** datos hardcodeados en la página ni JSON sin tipos.
- **Sí:** SVG inline copiados de la referencia. **No:** `lucide-react`; los trazos no serían idénticos y suma una dependencia.
- **Sí:** enlaces placeholder con `href="#"`. **No:** crear páginas de relleno; esas rutas van en specs futuros.
- **Sí:** contenido estático idéntico a la referencia, incluida la fecha `12 mar 2022`. **No:** fechas dinámicas, que romperían la paridad visual.
- **Sí:** reutilizar el `AppShell` existente (sidebar fija de 248px en desktop, barra superior en móvil). **No:** crear un shell nuevo.
- **Sí:** rutas en inglés (`/kids`, `/kids-profile`). **No:** mantener las rutas en español de la referencia HTML.
- **No:** pasar `onClick` como props en Server Components (Next.js 16 no lo permite); los enlaces son puramente decorativos.
- **No:** autenticación, sesión o logout real.
- **No:** base de datos, API o persistencia.
- **No:** modo oscuro.

## Riesgos

| Riesgo | Mitigación |
|--------|------------|
| Diferencias de renderizado entre Fredoka/Nunito self-hosted y la referencia | Usar los mismos pesos y subsets; validar con capturas visuales. |
| Valores visuales no documentados en el spec | La referencia `ninos.dc.html` y `perfil-nino.dc.html` son la fuente de verdad. |
| `next/font` descarga las fuentes en build y requiere red | Hacer el primer build con red disponible; luego quedan cacheadas. |

## Lo que **no** incluye este spec

- Login, activación de cuenta, roles o permisos.
- Base de datos, API o persistencia.
- Páginas de `agregar-nino`, `resumen-dia`, `vincular-padre`, `login`.
- Likes, comentarios o edición funcionales.
- Subida o visualización real de imágenes.
- Navegación móvil completa.
- Modo oscuro.

Cada uno de esos puntos, si se implementa, va en su propio spec.