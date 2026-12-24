# stickers Specification

## Purpose
Define los stickers animados con que los jugadores de una sala se saludan, se felicitan y se hacen bromas: cuáles hay, cuándo se pueden enviar, quién los ve y cómo se muestran.

## Requirements

### Requirement: Stickers incluidos
El juego SHALL incluir 15 stickers animados en GIF: hola, buena suerte, buen juego, me tengo que ir, adiós, ouch, qué suerte, brillante, no puede ser, gracias, ups, en serio, risa, enojado y apúrate. Todos SHALL tener de protagonista a la misma carta con ojos y manos. Los dibujos MUST ser originales y MUST NOT llevar texto. Cada GIF SHALL pesar como máximo 120 KB.

#### Scenario: Fondos distintos
- **WHEN** un sticker se muestra sobre la mesa oscura o sobre un panel claro
- **THEN** se distingue completo, con su borde blanco y sin un recuadro de fondo

#### Scenario: Tamaño pequeño
- **WHEN** los stickers se muestran a 64 px
- **THEN** cada uno se distingue de los demás por su expresión, su pose o su objeto

### Requirement: Enviar un sticker
Todo miembro de una sala SHALL poder enviar un sticker en cualquier momento: en la espera, durante la partida aunque no sea su turno, y en el resumen de la ronda o la partida. Todos los miembros conectados, incluido quien lo envía, SHALL recibirlo.

#### Scenario: Fuera de turno
- **WHEN** un jugador envía "Risa" mientras juega otro
- **THEN** todos en la sala ven el sticker junto a quien lo envió y el turno no cambia

#### Scenario: Felicitar al terminar
- **WHEN** termina la ronda y un jugador envía "¡Buen juego!" desde el resumen
- **THEN** los demás lo ven en su resumen, junto al nombre de quien lo envió

#### Scenario: Otra sala
- **WHEN** alguien envía un sticker
- **THEN** los jugadores de otras salas no lo reciben

### Requirement: Validación de los stickers
El servidor MUST rechazar un sticker que no exista o que envíe alguien que no está en una sala. SHALL aceptar como máximo uno cada 2 segundos por jugador y rechazar los demás con un aviso, sin cerrar la conexión.

#### Scenario: Sticker que no existe
- **WHEN** una conexión envía un sticker que no está en la lista
- **THEN** recibe un error y nadie más recibe nada

#### Scenario: Dos seguidos
- **WHEN** un jugador envía dos stickers en menos de 2 segundos
- **THEN** la sala recibe solo el primero y quien envió ve un aviso

### Requirement: Sin efecto en la partida
Un sticker MUST NOT cambiar la partida, su historial de jugadas ni los tiempos de espera de los bots y de los jugadores desconectados. No SHALL guardarse, ni mostrarse a quien se conecta después.

#### Scenario: Turno de un jugador desconectado
- **WHEN** se envían stickers mientras corre la espera por un jugador desconectado
- **THEN** el servidor juega por él en el momento en que lo habría hecho sin ellos

#### Scenario: Reconexión
- **WHEN** un jugador vuelve a la sala después de que se envió un sticker
- **THEN** no lo ve

### Requirement: Mostrar los stickers
La web SHALL mostrar cada sticker junto a quien lo envió durante unos 3,5 segundos desde que carga. Si el mismo jugador envía otro, SHALL reemplazar al anterior. Un sticker MUST NOT impedir tocar las cartas ni los botones que tape.

#### Scenario: Varios a la vez
- **WHEN** tres jugadores envían un sticker al mismo tiempo
- **THEN** se ven los tres, cada uno junto a su jugador

#### Scenario: Sticker sobre un botón
- **WHEN** un sticker tapa parte de un grupo donde el jugador puede agregar una carta
- **THEN** el botón para agregarla sigue funcionando

### Requirement: Elegir un sticker
La web SHALL ofrecer un botón que abre un panel con todos los stickers, agrupados y con su nombre. Al elegir uno SHALL enviarlo y cerrar el panel. El panel SHALL poder usarse con teclado y en pantallas desde 320 px, con opciones de al menos 44 px, y MUST NOT descargar los GIF antes de abrirse.

#### Scenario: Teléfono
- **WHEN** se abre el panel en una pantalla de 320 px de ancho
- **THEN** se puede llegar a los 15 stickers sin que la página se desplace hacia los lados

#### Scenario: Pausa entre envíos
- **WHEN** el jugador acaba de enviar un sticker
- **THEN** el botón queda desactivado durante 2 segundos

### Requirement: Stickers accesibles
Cada sticker SHALL tener un texto con su nombre, y su llegada SHALL anunciarse a los lectores de pantalla con el nombre de quien lo envió. Si el sistema del jugador pide reducir el movimiento, la web SHALL mostrar una imagen fija en vez del GIF.

#### Scenario: Movimiento reducido
- **WHEN** el sistema operativo tiene activada la reducción de movimiento
- **THEN** los stickers se ven como imagen fija, tanto en el panel como en la mesa
