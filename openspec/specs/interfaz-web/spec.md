# interfaz-web Specification

## Purpose
Define lo que una persona puede ver y hacer en la web: entrar e invitar, manejar su mano, jugar en la mesa, seguir las jugadas de los demás y consultar los puntajes.

## Requirements

### Requirement: Pantalla de inicio
La web SHALL permitir escribir un nombre, unirse con un código, crear una partida y ver el ranking. MUST pedir el nombre antes de unirse o crear.

#### Scenario: Abrir un enlace de invitación
- **WHEN** alguien sin sala abre una dirección con `?sala=CÓDIGO`
- **THEN** el código aparece ya escrito en el formulario

#### Scenario: Falta el nombre
- **WHEN** alguien intenta unirse o crear sin escribir su nombre
- **THEN** la web se lo pide y lleva el cursor a ese campo

### Requirement: Cuenta en la pantalla de inicio
Cuando el ingreso está disponible, el inicio SHALL mostrar un botón para entrar con Google. Con una sesión activa SHALL mostrar el nombre del jugador, permitir cambiarlo y ofrecer cerrar sesión.

#### Scenario: Sin sesión
- **WHEN** una persona sin sesión abre el inicio
- **THEN** ve el ingreso con Google junto a las opciones para jugar como invitada

#### Scenario: Con sesión
- **WHEN** una persona vuelve a abrir el juego con su sesión activa
- **THEN** ve su nombre y la opción de cerrar sesión, sin volver a entrar

### Requirement: Invitación conservada al entrar
La web SHALL conservar el código de la invitación durante el ingreso con Google.

#### Scenario: Entrar desde un enlace
- **WHEN** alguien abre un enlace de invitación y entra con Google antes de unirse
- **THEN** al volver, el código sigue escrito en el formulario

### Requirement: Cupo al crear una partida
La pantalla para crear una partida SHALL mostrar el máximo de jugadores de la configuración elegida. Si hay bots, SHALL indicar que se puede invitar a más personas solo cuando quede cupo.

#### Scenario: Cambiar las barajas
- **WHEN** el jugador cambia de 2 a 3 barajas
- **THEN** el máximo mostrado pasa de 4 a 6 jugadores

#### Scenario: Mesa completa con bots
- **WHEN** el jugador elige 2 barajas y 3 bots
- **THEN** la pantalla avisa que la mesa está completa y no sugiere invitar a más personas

#### Scenario: Queda cupo con bots
- **WHEN** el jugador elige 3 barajas y 3 bots
- **THEN** la pantalla indica que puede jugar solo o invitar a más personas

### Requirement: Sala de espera
La web SHALL mostrar el código, un botón para copiar el enlace de invitación, los jugadores con su estado y un resumen de la configuración, que incluye el nombre del tema de las cartas. Solo el anfitrión SHALL ver el botón para empezar, desactivado mientras haya menos de 2 jugadores.

#### Scenario: Compartir la sala
- **WHEN** un miembro pulsa "Copiar enlace"
- **THEN** se copia una dirección que incluye el código de la sala

#### Scenario: Ver el tema elegido
- **WHEN** una persona invitada entra a una sala creada con el tema "Cyberpunk"
- **THEN** el resumen de la configuración muestra "Cyberpunk"

### Requirement: Organizar la mano
El jugador SHALL poder ordenar su mano arrastrando cartas, por número o por pinta, también fuera de su turno. Las cartas nuevas SHALL agregarse al final y la carta recién tomada SHALL destacarse.

#### Scenario: Llega una carta nueva
- **WHEN** el jugador toma una carta después de ordenar su mano
- **THEN** la carta aparece destacada al final y el resto conserva su orden

### Requirement: Preparar la bajada
Mientras no se haya bajado, el jugador SHALL poder separar cartas en un espacio por cada grupo que pide la ronda. Cada espacio SHALL indicar si está listo, incompleto o no calza, y permitir mover un comodín de un extremo al otro de una escala. El botón "Bajarme" SHALL activarse solo cuando la bajada es posible.

#### Scenario: Figura completa en su turno
- **WHEN** todos los espacios están listos, el jugador ya tomó una carta y la vuelta lo permite
- **THEN** el botón "Bajarme" queda activo

#### Scenario: Grupo que no calza
- **WHEN** un espacio tiene todas sus cartas pero no forman el grupo
- **THEN** el espacio indica que no calza y "Bajarme" sigue desactivado

### Requirement: Jugar con botones o arrastrando
El jugador SHALL poder descartar, agregar a la mesa y preparar grupos tanto seleccionando cartas y pulsando botones como arrastrándolas, con mouse o en pantallas táctiles.

#### Scenario: Agregar una carta seleccionada
- **WHEN** el jugador puede agregar y selecciona una sola carta que calza en un grupo
- **THEN** ese grupo muestra un botón para agregarla en cada extremo posible

#### Scenario: Arrastrar al descarte fuera de turno
- **WHEN** el jugador arrastra una carta al descarte sin ser su turno
- **THEN** la carta vuelve a la mano y la web explica que todavía no es su turno

### Requirement: Seguir la partida
La mesa SHALL mostrar la figura y el número de la ronda, de quién es el turno, qué puede hacer el jugador, los puntos, la cantidad de cartas y los grupos de cada rival, y las 3 últimas jugadas en texto. Las cartas que se mueven SHALL animarse, salvo que el sistema del jugador pida reducir el movimiento.

#### Scenario: Movimiento reducido
- **WHEN** el sistema operativo tiene activada la reducción de movimiento
- **THEN** las cartas cambian de lugar sin animación de vuelo

### Requirement: Puntajes y resumen
El jugador SHALL poder consultar durante la partida los puntos por ronda y el total. Al terminar cada ronda y la partida, la web SHALL mostrar quién ganó, las cartas que le quedaron a cada uno y los puntos sumados.

#### Scenario: Termina una ronda intermedia
- **WHEN** termina una ronda que no es la última
- **THEN** todos ven el resumen, y solo el anfitrión ve el botón para seguir con la próxima

### Requirement: Confirmar la salida
La web MUST pedir confirmación antes de salir de una partida en curso y advertir que no se podrá volver.

#### Scenario: Pulsar salir por error
- **WHEN** el jugador pulsa "Salir" en la mesa y luego "Seguir jugando"
- **THEN** la partida continúa sin cambios

### Requirement: Baraja propia
La web SHALL usar imágenes SVG propias para las 52 cartas y los 2 comodines de cada tema incluido, y para los 8 colores de reverso (negro, verde, púrpura, cyan, gris, azul, rojo y rosado), generadas con `npm run cartas`. El comando MUST NOT modificar ni borrar otros temas. Cada carta visible SHALL tener un texto alternativo con su nombre.

#### Scenario: Regenerar la baraja
- **WHEN** se ejecuta `npm run cartas`
- **THEN** se escriben 224 imágenes: 54 por cada uno de los 4 temas incluidos y 8 reversos

#### Scenario: Tema agregado a mano
- **WHEN** existe un tema agregado a mano y se ejecuta `npm run cartas`
- **THEN** ese tema queda intacto

### Requirement: Elegir el tema de las cartas
La pantalla para crear una partida SHALL mostrar todos los temas disponibles con su nombre y una vista previa de una J, una Q, una K y un comodín. Si la lista no se puede cargar, SHALL avisarlo y permitir crear la partida con el tema por defecto.

#### Scenario: Elegir otro tema
- **WHEN** el jugador elige "Gatos" y crea la partida
- **THEN** todos los miembros de la sala ven las cartas con el tema "Gatos"

#### Scenario: Falla la lista
- **WHEN** la lista de temas no se puede cargar
- **THEN** la pantalla lo avisa y el botón para crear la partida sigue activo

### Requirement: Un mismo tema en toda la partida
La mesa, las cartas en movimiento y los resúmenes SHALL usar el tema de la partida. El inicio SHALL usar el tema por defecto.

#### Scenario: Revancha
- **WHEN** el anfitrión pide la revancha
- **THEN** la nueva partida conserva el tema

### Requirement: Elegir el color de los reversos
La pantalla para crear una partida SHALL mostrar, por cada baraja, todos los colores de reverso disponibles. Cada opción SHALL medir al menos 24 px de ancho y de alto en pantallas desde 320 px, sin que la página se desplace hacia los lados.

#### Scenario: Elegir el rosado
- **WHEN** el jugador elige "Rosado" para una baraja y crea la partida
- **THEN** todos los miembros de la sala ven rosado el reverso de las cartas de esa baraja

#### Scenario: Color usado por otra baraja
- **WHEN** el jugador elige para una baraja el color que ya tiene otra
- **THEN** las dos barajas intercambian sus colores

#### Scenario: Teléfono angosto
- **WHEN** se abre la pantalla con 4 barajas en un teléfono de 320 px de ancho
- **THEN** los 8 colores de cada baraja se ven completos y se pueden elegir

### Requirement: Foto destacada en pantallas grandes
En pantallas de 1200 px de ancho o más, la web SHALL mostrar la foto de cada rival a 64 px al lado de su nombre en la mesa, la propia a 52 px, y las de la sala de espera a 48 px. Quien no tiene foto SHALL mostrar su inicial al mismo tamaño. En pantallas más angostas la foto SHALL conservar su tamaño reducido.

#### Scenario: Mesa en un computador
- **WHEN** se juega en una pantalla de 1366 px de ancho contra una persona con foto y un bot
- **THEN** la foto de la persona y la inicial del bot se ven a 64 px, al lado de sus nombres

#### Scenario: Mesa llena
- **WHEN** hay 8 jugadores en una pantalla de 1366 px de ancho
- **THEN** los 7 rivales caben en 2 filas y las fotos no tapan nombres, cartas ni puntos

#### Scenario: Teléfono
- **WHEN** se juega en una pantalla de 390 px de ancho
- **THEN** la foto se ve pequeña junto al nombre, sin quitar espacio a las cartas

#### Scenario: Rival con cartas bajadas
- **WHEN** un rival se baja
- **THEN** sus grupos se ven debajo de su foto y su nombre, con todo el ancho del panel
