# rondas-y-turnos Specification

## Purpose
Define el motor de una partida: reparto, jugadas de cada turno, cierre de las rondas, puntaje, abandono y qué información del juego puede ver cada jugador.

## Requirements

### Requirement: Inicio de cada ronda
Al comenzar una ronda el sistema SHALL barajar todas las cartas, repartir la cantidad configurada a cada jugador activo y dejar una carta a la vista en el descarte. Cada ronda SHALL comenzarla el jugador siguiente al que correspondía comenzar la anterior, saltando a quienes abandonaron.

#### Scenario: Segunda ronda
- **WHEN** el primer jugador comenzó la ronda 1 y empieza la ronda 2
- **THEN** la comienza el segundo jugador

### Requirement: Orden del turno
En su turno el jugador SHALL tomar primero una carta, del mazo o del descarte, y luego descartar una para terminar. Entre ambas acciones puede bajarse o agregar cartas. El sistema MUST rechazar jugadas fuera de turno o de orden, sin modificar la partida.

#### Scenario: Jugar fuera de turno
- **WHEN** un jugador intenta tomar una carta sin ser su turno
- **THEN** la jugada se rechaza

#### Scenario: Tomar dos veces
- **WHEN** un jugador que ya tomó una carta intenta tomar otra
- **THEN** la jugada se rechaza

#### Scenario: Descartar antes de tomar
- **WHEN** un jugador intenta descartar sin haber tomado una carta
- **THEN** la jugada se rechaza

### Requirement: Descarte bloqueado con una carta
Si la regla opcional está activa, un jugador con una sola carta en la mano MUST tomar del mazo.

#### Scenario: Una carta en la mano
- **WHEN** la regla está activa y un jugador con una sola carta intenta tomar del descarte
- **THEN** la jugada se rechaza

### Requirement: Bajarse
Un jugador SHALL poder bajarse una vez por ronda, después de tomar una carta, con exactamente los grupos que pide la ronda y cartas de su mano. Si la partida no permite bajarse en la primera vuelta, MUST esperar a que todos los jugadores activos hayan tenido un turno.

#### Scenario: Bajada válida
- **WHEN** la ronda pide 2 tríos y el jugador presenta dos tríos válidos de su mano
- **THEN** los grupos pasan a la mesa a su nombre y las cartas salen de su mano

#### Scenario: Grupos de más o de menos
- **WHEN** el jugador presenta una cantidad de grupos o cartas distinta de la que pide la ronda
- **THEN** la jugada se rechaza y conserva su mano

#### Scenario: Primera vuelta bloqueada
- **WHEN** la partida no permite bajarse en la primera vuelta y un jugador lo intenta en ella
- **THEN** la jugada se rechaza

### Requirement: Agregar cartas a la mesa
Un jugador que ya se bajó SHALL poder agregar cartas a grupos propios o ajenos desde su turno siguiente al de la bajada, después de tomar una carta y siempre que calcen.

#### Scenario: Mismo turno de la bajada
- **WHEN** un jugador se baja e intenta agregar una carta en ese mismo turno
- **THEN** la jugada se rechaza

#### Scenario: Sin haberse bajado
- **WHEN** un jugador que no se ha bajado intenta agregar una carta
- **THEN** la jugada se rechaza

### Requirement: Mazo agotado
Cuando alguien toma la última carta del mazo, el sistema SHALL barajar el descarte como nuevo mazo y dejar su carta superior a la vista. Si el descarte tenía una sola carta, esa carta SHALL pasar a ser el mazo.

#### Scenario: Se acaba el mazo
- **WHEN** un jugador toma la última carta del mazo y el descarte tiene varias cartas
- **THEN** el descarte barajado pasa a ser el mazo y la carta que estaba arriba sigue visible

### Requirement: Cierre de la ronda
El jugador que quede sin cartas, al bajarse, agregar o descartar, SHALL ganar la ronda de inmediato. Los demás jugadores activos SHALL sumar el valor de las cartas que les quedaron.

#### Scenario: Última carta agregada a la mesa
- **WHEN** un jugador agrega su última carta a un grupo
- **THEN** gana la ronda con 0 puntos y no necesita descartar

### Requirement: Ronda trabada
Si después de un descarte todos los jugadores activos están bajados y ninguna carta del mazo, del descarte o de las manos calza en la mesa, la ronda SHALL terminar sin ganador y todos SHALL sumar lo que tienen en la mano.

#### Scenario: Nadie puede cerrar
- **WHEN** todos se bajaron y ninguna carta fuera de la mesa calza en ella
- **THEN** la ronda termina sin ganador y cada jugador suma su mano

### Requirement: Fin y ganador de la partida
La partida SHALL terminar después de la última ronda y ganarla el jugador activo con menos puntos. En un empate SHALL ganar quien cerró más rondas; si persiste, los empatados comparten la victoria.

#### Scenario: Empate en puntos
- **WHEN** dos jugadores terminan con el menor puntaje y uno ganó más rondas
- **THEN** gana quien cerró más rondas

### Requirement: Abandono
Cuando un jugador abandona durante una ronda, sus cartas de la mano SHALL volver al mazo barajado, sus grupos SHALL seguir en la mesa y sus turnos se saltan. Si queda un solo jugador activo, contando los bots, la partida SHALL terminar de inmediato con ese jugador como ganador.

#### Scenario: Abandona quien tenía el turno
- **WHEN** en una partida de 3 el jugador en turno abandona
- **THEN** el turno pasa al siguiente jugador activo

#### Scenario: Queda uno solo
- **WHEN** en una partida de 2 uno abandona
- **THEN** la partida termina y gana quien se quedó

### Requirement: Información oculta
La vista que recibe cada jugador SHALL incluir su propia mano, la mesa, la carta superior del descarte, y la cantidad y el color de reverso de las cartas ajenas. Durante la ronda MUST NOT incluir las manos ajenas, el contenido del mazo ni la carta que otro tomó del mazo. Al terminar la ronda SHALL mostrar todas las manos.

#### Scenario: Un rival toma del mazo
- **WHEN** un rival toma una carta del mazo
- **THEN** los demás ven que la tomó y su reverso, pero no qué carta es

#### Scenario: Ronda terminada
- **WHEN** termina la ronda
- **THEN** todos ven las cartas que le quedaron a cada jugador

### Requirement: Orden de la mano
El sistema SHALL conservar el orden que cada jugador da a su mano e ignorar un orden que no contenga exactamente sus cartas.

#### Scenario: Volver después de ordenar
- **WHEN** un jugador ordena su mano, pierde la conexión y vuelve en la misma ronda
- **THEN** recibe la mano en el orden que dejó
