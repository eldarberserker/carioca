# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Sala de espera
La web SHALL mostrar el código, un botón para copiar el enlace de invitación, los jugadores con su estado y un resumen de la configuración, que incluye el nombre del tema de las cartas. Solo el anfitrión SHALL ver el botón para empezar, desactivado mientras haya menos de 2 jugadores.

#### Scenario: Compartir la sala
- **WHEN** un miembro pulsa "Copiar enlace"
- **THEN** se copia una dirección que incluye el código de la sala

#### Scenario: Ver el tema elegido
- **WHEN** una persona invitada entra a una sala creada con el tema "Cyberpunk"
- **THEN** el resumen de la configuración muestra "Cyberpunk"

### Requirement: Baraja propia
La web SHALL usar imágenes SVG propias para las 52 cartas y los 2 comodines de cada tema incluido, y para los 7 colores de reverso (negro, verde, púrpura, cyan, gris, azul y rojo), generadas con `npm run cartas`. El comando MUST NOT modificar ni borrar otros temas. Cada carta visible SHALL tener un texto alternativo con su nombre.

#### Scenario: Regenerar la baraja
- **WHEN** se ejecuta `npm run cartas`
- **THEN** se escriben 223 imágenes: 54 por cada uno de los 4 temas incluidos y 7 reversos

#### Scenario: Tema agregado a mano
- **WHEN** existe un tema agregado a mano y se ejecuta `npm run cartas`
- **THEN** ese tema queda intacto
