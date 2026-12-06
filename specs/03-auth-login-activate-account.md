# SPEC 03 — Pantallas de autenticación: Login y Activar cuenta

> **Estado:** Implementado
> **Depende de:** SPEC 01 — Home con feed de la guardería
> **Fecha:** 2026-12-05
> **Objetivo:** Replicar `references/pantallas/login.dc.html` y `references/pantallas/activar-cuenta.dc.html` como rutas `/auth/login` y `/auth/activate-account`, sin selector de roles en login, con datos estáticos y sin autenticación real.

## Por qué existe este spec

El spec 01 fijó la base visual (tokens, tipografías Fredoka/Nunito, paleta) y el spec 02 agregó rutas hijas bajo el shell. Estas dos pantallas de autenticación son puntos de entrada de la app y no usan el shell con sidebar: son pantallas de pantalla completa idénticas a las referencias HTML. Las referencias son la fuente de verdad para cualquier valor visual no detallado acá.

## Alcance

**Incluido:**

- Ruta `/auth/login` replicando `login.dc.html`: fondo dividido (gradiente coral a la izquierda, formulario a la derecha), logo OpenDayCare, titular, campos Email y Contraseña, enlace "¿Olvidaste tu contraseña?", CTA "Iniciar sesión" y link a activar cuenta.
- Ruta `/auth/activate-account` replicando `activar-cuenta.dc.html`: logo, titular, tarjeta de invitación (Mateo · Sala Soles), campos Código de invitación, Email y Crear contraseña, checkbox de autorización, CTA "Activar mi cuenta" y link a iniciar sesión.
- Fidelidad visual al HTML de referencia en desktop y móvil: paleta, tipografías, espaciados, bordes, sombras y gradientes.
- Enlaces y CTA apuntando a rutas reales (`/`, `/auth/login`, `/auth/activate-account`).
- Valores estáticos por defecto en los inputs (copiados de la referencia), sin estado de cliente ni mock nuevo.
- Capturas con Playwright en `.playwright-ncp/` para paridad visual.

**Fuera de alcance (para specs futuros):**

- Autenticación, sesión, cierre de sesión real, validación de credenciales o recuperación de contraseña funcional.
- Base de datos, API, persistencia o carga de imágenes.
- Selector de roles "Personal" o "Familia" en login (eliminado por decisión del usuario).
- Páginas de destino de los enlaces salvo las que ya existen o se crean en este spec.
- Navegación móvil completa (menú lateral o bottom bar).
- Modo oscuro e internacionalización.

## Modelo de datos

Este spec introduce **ninguna nueva estructura de datos**. Reutiliza los tokens y fuentes del spec 01 y no agrega mock nuevo a `lib/mock-data.ts`; los valores estáticos de los inputs viven directamente en los componentes.

## Tokens de diseño

Se reutilizan los tokens definidos en el spec 01 (`app/globals.css`):

```css
--color-cream: #f6ecdf;
--color-surface: #fffdf9;
--color-line: #ece0d0;
--color-ink: #3f362e;
--color-muted: #94887b;
--color-faint: #a89a8b;
--color-coral: #e0654a;
--color-coral-strong: #d9583c;
--color-coral-soft: #fbe3d8;
```

Colores usados directamente como valores arbitrarios en los componentes (sin tokens globales nuevos):

- Fondo cuerpo: `#FBF4EC`
- Texto base: `#3F362E`
- Texto muted: `#94887B`
- Placeholder: `#B6A99B`
- Borde input: `#EADFD0`
- Fondo input: `#fff`
- Gradiente fondo izquierdo login: `155deg`, `#F6A98E` → `#F2937A` → `#EC7E62`
- Círculos decorativos login: `rgba(255,255,255,.12)` y `rgba(255,255,255,.10)`
- Texto blanco sobre gradiente: `rgba(255,255,255,.9)` y `.92`
- Gradiente CTA: `180deg`, `#F4977E` → `#EE8164`, sombra `0 10px 22px -8px rgba(238,129,100,.7)`
- Link acciones: `#C5503A`
- Label activar cuenta: fondo `#FBF1D6`, texto `#8A7234`, check fondo `#5FB97E`
- Tarjeta invitación activar cuenta: avatar `#A9D9E8` / texto `#1F7A93`

Convenciones:

- Todos los textos y valores de la referencia son estáticos; no se calculan fechas ni contadores.
- Nombres de archivos, componentes, tipos, campos y variables en inglés.
- El copy de pantalla se deriva en los componentes; no hay mock nuevo.
- Los íconos son SVG inline copiados de la referencia.
- Enlaces y CTA apuntan a rutas reales, no a `#`.

## Plan de implementación

1. Crear `app/auth/layout.tsx` como agrupador de rutas `/auth` (envía `children` sin alterar el shell). Verificación: `/auth/login` y `/auth/activate-account` responden dentro del grupo de rutas.
2. Crear `app/auth/login/page.tsx` replicando `login.dc.html` sin el bloque "INGRESO COMO" (ni botón Personal ni botón Familia), con inputs Email y Contraseña con valores por defecto, enlace "¿Olvidaste tu contraseña?", CTA "Iniciar sesión" → `/`, y link "¿Te invitó la guardería? Activá tu cuenta" → `/auth/activate-account`. Verificación: `/auth/login` renderiza sin el selector de roles y con el formulario de dos campos.
3. Crear `app/auth/activate-account/page.tsx` replicando `activar-cuenta.dc.html` con tarjeta de invitación, inputs Código (`7K4P9`), Email (`lucia.fernandez@gmail.com`) y Crear contraseña, checkbox de autorización, CTA "Activar mi cuenta" → `/`, y link "¿Ya tenés cuenta? Iniciar sesión" → `/auth/login`. Verificación: `/auth/activate-account` renderiza con todos los campos y el checkbox marcado por defecto.
4. Build y lint sin errores. Verificación: `npm run build` y `npm run lint` terminan sin errores.
5. Capturas con Playwright a 1440×900 y 390×844 guardadas en `.playwright-ncp/`, comparación contra las referencias y corrección de espaciados, sombras y tipografías. Verificación: `.playwright-ncp/auth-login-desktop-1440.png`, `auth-login-mobile-390.png`, `auth-activate-account-desktop-1440.png`, `auth-activate-account-mobile-390.png` con paridad visual.

## Criterios de aceptación

- [x] `npm run dev` sirve `/auth/login` y `/auth/activate-account` sin errores en consola.
- [x] `npm run lint` y `npm run build` terminan sin errores.
- [x] `/auth/login` no muestra el bloque "INGRESO COMO" ni botones "Personal" / "Familia".
- [x] `/auth/login` muestra campos Email y Contraseña, enlace "¿Olvidaste tu contraseña?", CTA "Iniciar sesión" y link a activar cuenta.
- [x] `/auth/login` input Email trae valor por defecto `caro@opendaycare.com`.
- [x] `/auth/activate-account` muestra tarjeta "Mateo · Sala Soles", campos Código (`7K4P9`), Email (`lucia.fernandez@gmail.com`) y Crear contraseña, checkbox de autorización marcado, CTA "Activar mi cuenta" y link a login.
- [x] CTA "Iniciar sesión" apunta a `/`; link activar cuenta apunta a `/auth/activate-account`; CTA "Activar mi cuenta" apunta a `/`; link "Ya tenés cuenta" apunta a `/auth/login`.
- [x] Fredoka se aplica a la marca, títulos y nombres; Nunito al resto del texto.
- [x] Fondos, gradientes, bordes y sombras coinciden con la referencia HTML (`#FBF4EC`, `#F2937A`, CTA `#F4977E`→`#EE8164`, etc.).
- [x] Existen capturas en `.playwright-ncp/auth-login-desktop-1440.png`, `auth-login-mobile-390.png`, `auth-activate-account-desktop-1440.png`, `auth-activate-account-mobile-390.png` con paridad visual respecto de la referencia.
- [x] No se agregaron dependencias nuevas a `package.json`.
- [x] No se agregó mock nuevo ni estado de cliente.

## Decisiones tomadas y descartadas

- **Sí:** rutas en inglés bajo agrupador `/auth` (`/auth/login`, `/auth/activate-account`), casando con specs 01 y 02 (`/kids`, `/kids-profile`).
- **Sí:** páginas sin `AppShell`, pantalla completa y sin sidebar, idénticas a la referencia HTML.
- **Sí:** Server Components puros. Las pantallas son estáticas y no necesitan estado de cliente.
- **Sí:** enlaces y CTA a rutas reales (`/`, `/auth/login`, `/auth/activate-account`). **No:** placeholders `href="#"`.
- **Sí:** valores estáticos por defecto en los inputs, sin mock nuevo. **No:** agregar estructuras a `lib/mock-data.ts`.
- **Sí:** SVG inline copiados de la referencia. **No:** `lucide-react`.
- **No:** selector de roles "Personal" / "Familia" en login (eliminado por decisión explícita del usuario).
- **No:** autenticación, sesión, logout, validación o recuperación de contraseña real.
- **No:** base de datos, API o persistencia.
- **No:** modo oscuro.
- **Sí:** capturas de Playwright dentro de `.playwright-ncp/`, según las reglas del proyecto.

## Riesgos

| Riesgo | Mitigación |
|--------|------------|
| Root layout aplica `flex flex-col` al `body`; las páginas auth necesitan cubrir pantalla completa | Usar contenedor interno `min-h-screen` en cada página auth. |
| Diferencias de renderizado entre Fredoka/Nunito self-hosted y la referencia | Usar los mismos pesos y subsets; validar con capturas a 1440×900. |
| Valores visuales no documentados en el spec | La referencia `login.dc.html` y `activar-cuenta.dc.html` son la fuente de verdad. |
| `next/font` descarga las fuentes en build y requiere red | Hacer el primer build con red disponible; luego quedan cacheadas. |

## Lo que **no** incluye este spec

- Autenticación, sesión, cierre de sesión, validación de credenciales o recuperación de contraseña funcional.
- Base de datos, API o persistencia.
- Selector de roles "Personal" o "Familia" en login.
- Páginas de destino de los enlaces salvo las existentes (`/`) y las creadas en este spec.
- Navegación móvil completa.
- Modo oscuro.
- Mock nuevo ni estado de cliente.

Cada uno de esos puntos, si se implementa, va en su propio spec.