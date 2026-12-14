# role-based-access Specification

## Purpose

Define el comportamiento observable según rol (`staff`/`admin` vs `parent`) en la navegación y las pantallas compartidas, para que las familias solo vean y puedan usar herramientas propias de su rol sin rutas ni aplicaciones separadas.

## Requirements

### Requirement: Rol efectivo desde la base de datos
La identidad y el rol mostrados en la interfaz SHALL derivarse del perfil de `public.users` de la sesión vigente. La interfaz SHALL NOT derivar el rol ni el nombre visible de metadata de la sesión de Auth.

#### Scenario: Familia autenticada
- **WHEN** una usuaria con rol `parent` inicia sesión
- **THEN** el shell la muestra con su nombre real y rol de familia, nunca como staff

#### Scenario: Sesión sin perfil vinculado
- **WHEN** una sesión autenticada no tiene fila en `public.users` o no está vinculada a una guardería
- **THEN** la aplicación no le presenta datos de ninguna guardería ni herramientas de gestión

### Requirement: Navegación según rol en desktop y móvil
La navegación principal SHALL mostrar los destinos propios de cada rol en desktop y en móvil: staff/admin ven Feed, Niños y "Nueva publicación"; `parent` ven Feed y "Mis hijos", sin "Nueva publicación". Ambos roles ven "Mi cuenta". Los destinos sin funcionalidad SHALL NOT aparecer como enlaces activos.

#### Scenario: Navegación de familia en móvil
- **WHEN** una familia abre la app en un viewport móvil
- **THEN** puede navegar a Feed y a "Mis hijos" sin escribir la URL manualmente

#### Scenario: Botón de publicación solo para staff
- **WHEN** una familia usa la aplicación
- **THEN** no existe ningún acceso visible a crear publicaciones (ni en sidebar ni en móvil)

#### Scenario: Staff conserva su navegación
- **WHEN** una usuaria staff/admin usa la aplicación
- **THEN** ve Feed, Niños, "Nueva publicación" y "Mi cuenta" funcionando

### Requirement: Herramientas del feed según rol
El feed SHALL mostrar el composer y las acciones de edición/borrado de publicaciones solo a su autor con rol staff/admin. Las familias conservan reacciones y comentarios sobre lo que RLS les permite ver.

#### Scenario: Familia en el feed
- **WHEN** una familia abre el feed
- **THEN** no ve composer ni menú de edición/borrado en ninguna publicación

#### Scenario: Autor staff en el feed
- **WHEN** una usuaria staff/admin ve una publicación propia
- **THEN** puede editarla y borrarla como hasta ahora

### Requirement: Listado de niños según rol
`/kids` SHALL mostrar la gestión completa (todas las salas de su guardería, búsqueda global y alta de niños) solo a staff/admin. Para `parent` SHALL mostrar únicamente a sus hijos vinculados, en modo de solo lectura y sin acciones de alta ni de gestión de la guardería.

#### Scenario: Familia en Mis hijos
- **WHEN** una familia abre `/kids`
- **THEN** solo ve a sus hijos vinculados y no ve el botón "Agregar niño"

#### Scenario: Staff en Niños
- **WHEN** una usuaria staff/admin abre `/kids`
- **THEN** ve las salas de su guardería y puede agregar un niño

### Requirement: Perfil infantil según rol
`/kids-profile` para staff/admin SHALL conservar la edición del resumen del día y la gestión de padres e invitaciones (vincular y reenviar). Para `parent` SHALL ser de solo lectura sobre su hijo: resumen del día visible sin edición, alergias e información del niño, y co-padres ya vinculados, sin invitaciones pendientes ni acciones de vinculación.

#### Scenario: Familia ve el resumen de su hijo
- **WHEN** una familia abre el perfil de SU hijo
- **THEN** ve el resumen del día cargado, sin poder editarlo

#### Scenario: Familia no ve herramientas de vinculación
- **WHEN** una familia abre el perfil de SU hijo
- **THEN** no ve "Vincular otro padre", reenvío de invitaciones ni invitaciones pendientes

#### Scenario: Staff gestiona el perfil completo
- **WHEN** una usuaria staff/admin abre el perfil de un niño
- **THEN** puede editar el resumen del día, vincular un padre y reenviar invitaciones pendientes

#### Scenario: Perfil de un hijo no vinculado
- **WHEN** una familia abre por URL directa el perfil de un niño que no es el suyo
- **THEN** la aplicación no le muestra ese perfil (sin datos del niño)

### Requirement: Defensa en profundidad en acciones y datos
Ocultar controles en la UI SHALL NOT ser la única barrera: las server actions de escritura del personal SHALL seguir rechazando a `parent` aunque se invoquen directamente, y los datos devueltos a una familia SHALL excluir invitaciones pendientes de otros usuarios.

#### Scenario: Acción de staff invocada por familia
- **WHEN** una sesión `parent` invoca directamente una acción de publicación, alta de niño o invitación
- **THEN** la acción devuelve error y no modifica datos

#### Scenario: Datos del perfil para familia
- **WHEN** el server arma el perfil de un hijo para una sesión `parent`
- **THEN** la respuesta excluye las invitaciones pendientes antes de llegar al cliente

### Requirement: Destino post-login
Tras iniciar sesión, staff/admin y familias SHALL aterrizar en `/`. Si el middleware dejó un `callbackUrl`, el login SHALL honrarlo solo si es una ruta interna segura (relativa, mismo origen); en cualquier otro caso SHALL redirigir a `/`.

#### Scenario: Login sin callback previo
- **WHEN** una usuaria inicia sesión yendo directo a `/auth/login`
- **THEN** aterriza en `/` (el feed filtrado por su rol)

#### Scenario: Login con callback interno válido
- **WHEN** una usuaria fue redirigida a login desde `/kids-profile?id=...` de su hijo y luego inicia sesión
- **THEN** vuelve a esa ruta interna

#### Scenario: Callback externo rechazado
- **WHEN** el `callbackUrl` recibido apunta a un origen externo o a una URL absoluta ajena
- **THEN** la aplicación redirige a `/` en lugar de seguir ese destino
