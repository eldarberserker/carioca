# bots Specification

## Purpose
Define los jugadores automáticos que completan la mesa: qué información usan, cómo eligen sus jugadas y a qué ritmo juegan.

## Requirements

### Requirement: Bots en la sala
El sistema SHALL sentar al crear la sala entre 0 y 3 bots, identificados como tales y siempre conectados. Los bots SHALL ocupar cupo en la mesa.

#### Scenario: Jugar solo contra bots
- **WHEN** una persona crea una partida con 3 bots
- **THEN** puede empezarla sin esperar a nadie más

### Requirement: Juego sin ventaja
Un bot MUST decidir solo con la vista que tendría una persona en su lugar, sin conocer el mazo ni las manos ajenas, y sus jugadas SHALL pasar por las mismas validaciones.

#### Scenario: Turno de un bot
- **WHEN** le toca a un bot
- **THEN** decide a partir de su mano, la mesa, el descarte visible y los datos públicos de los demás

### Requirement: Estrategia de los bots
Un bot SHALL tomar del descarte solo si la carta visible le sirve para completar o acercarse a la figura o, ya bajado, si calza en la mesa. SHALL bajarse en cuanto tenga la figura y las reglas lo permitan, y agregar a la mesa toda carta que calce. Al descartar SHALL soltar la carta menos útil y, entre iguales, la de más puntos.

#### Scenario: Descarte útil
- **WHEN** la carta visible completa la figura del bot
- **THEN** el bot la toma del descarte

#### Scenario: Descarte sin utilidad
- **WHEN** la carta visible no acerca al bot a su figura
- **THEN** el bot toma del mazo

### Requirement: Ritmo de los bots
Los bots SHALL esperar 900 ms antes de cada jugada para que se puedan seguir con la vista. La pausa SHALL poder configurarse con `ESPERA_BOT_MS`.

#### Scenario: Varias jugadas en un turno
- **WHEN** un bot toma una carta, se baja y descarta
- **THEN** cada jugada se ve por separado, con una pausa antes de cada una

### Requirement: Error de un bot
Si un bot produce una jugada no válida, el servidor SHALL registrarla y completar su turno con la jugada automática, sin detener la partida.

#### Scenario: Jugada rechazada
- **WHEN** el motor rechaza la jugada de un bot
- **THEN** el bot toma del mazo si aún no tomó, descarta la última carta de su mano y la partida sigue
