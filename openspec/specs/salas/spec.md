# salas Specification

## Purpose
Define cómo se crean y comparten las salas, quién las administra, cómo se sincroniza la partida en tiempo real y qué ocurre cuando alguien se va o pierde la conexión.

## Requirements

### Requirement: Crear una sala
Un jugador identificado que no esté en otra sala SHALL poder crear una con una configuración válida. La sala SHALL recibir un código único de 5 caracteres, sin caracteres que se confundan (I, L, O, 0 y 1), y quien la crea SHALL ser su anfitrión.

#### Scenario: Sala creada
- **WHEN** un jugador crea una partida válida
- **THEN** recibe la sala con su código, él como anfitrión y los bots configurados ya sentados

### Requirement: Unirse con un código
El sistema SHALL permitir unirse con el código, sin distinguir mayúsculas, mientras la partida no haya empezado y haya cupo.

#### Scenario: Código en minúsculas
- **WHEN** un jugador escribe en minúsculas el código de una sala abierta
- **THEN** entra a la sala

#### Scenario: Unión no permitida
- **WHEN** la sala no existe, está llena, ya empezó, o el jugador está en otra sala
- **THEN** no entra y recibe un mensaje con el motivo

### Requirement: Facultades del anfitrión
Solo el anfitrión SHALL poder empezar la partida, avanzar a la siguiente ronda y pedir la revancha. Empezar MUST requerir al menos 2 jugadores, contando los bots.

#### Scenario: Otro jugador intenta empezar
- **WHEN** un jugador que no es anfitrión intenta empezar la partida
- **THEN** la acción se rechaza

#### Scenario: Anfitrión solo
- **WHEN** el anfitrión intenta empezar sin más jugadores ni bots
- **THEN** la acción se rechaza

### Requirement: Relevo del anfitrión
Si el anfitrión sale de la sala, el sistema SHALL nombrar anfitrión a otra persona, con preferencia por una conectada. Un bot MUST NOT ser anfitrión.

#### Scenario: Sale el anfitrión
- **WHEN** el anfitrión sale y quedan otra persona y un bot
- **THEN** la otra persona pasa a ser anfitriona

### Requirement: Sincronización en tiempo real
Después de cada cambio aceptado el servidor SHALL enviar a cada miembro conectado su propia vista de la sala, con hasta los 30 eventos más recientes numerados en orden. Ordenar la mano propia MUST NOT generar un envío.

#### Scenario: Jugada aceptada
- **WHEN** un jugador descarta una carta
- **THEN** todos los miembros conectados reciben el nuevo estado y el evento

### Requirement: Turno de un jugador desconectado
Si la persona en turno está sin conexión, el servidor SHALL jugar por ella a los 45 segundos: toma del mazo si aún no tomó y descarta la última carta de su mano. El tiempo SHALL poder configurarse con `ESPERA_DESCONECTADO_MS`.

#### Scenario: Se corta la conexión en su turno
- **WHEN** la persona en turno sigue desconectada al cumplirse la espera sin haber tomado carta
- **THEN** el servidor toma del mazo, descarta esa misma carta y pasa el turno

#### Scenario: Anfitrión ausente al terminar la ronda
- **WHEN** termina una ronda intermedia y el anfitrión sigue desconectado al cumplirse la espera
- **THEN** la siguiente ronda comienza sola

#### Scenario: Nadie conectado
- **WHEN** no queda ningún miembro conectado
- **THEN** la partida se detiene hasta que alguien vuelva o se cierre la sala

### Requirement: Volver a la sala
Un jugador desconectado que no ha salido SHALL volver a su sala, con su mano y puntaje, al conectarse con la misma identidad.

#### Scenario: Reconexión en plena partida
- **WHEN** un jugador se reconecta con su identidad durante la partida
- **THEN** recibe el estado actual con su mano

### Requirement: Salida de la sala
Salir durante una partida SHALL contar como abandono y MUST NOT permitir volver a ella. Antes de empezar, quien pase 2 minutos sin conexión SHALL salir de la sala.

#### Scenario: Salir en plena partida
- **WHEN** un jugador elige salir durante la partida
- **THEN** se registra su abandono y la partida sigue si quedan al menos 2 jugadores activos

### Requirement: Cierre de salas
El sistema SHALL cerrar una sala cuando no quedan personas en ella, aunque haya bots, o cuando pasan 15 minutos sin nadie conectado.

#### Scenario: Solo quedan bots
- **WHEN** sale la última persona de una sala con bots
- **THEN** la sala se cierra y su código deja de existir

### Requirement: Revancha
Al terminar la partida, el anfitrión SHALL poder volver la sala a la espera con el mismo código y configuración. Las personas sin conexión SHALL quedar fuera.

#### Scenario: Jugar otra vez
- **WHEN** el anfitrión pide la revancha con la partida terminada
- **THEN** los miembros conectados y los bots vuelven a la sala de espera, sin puntos anteriores

### Requirement: Estado en memoria
Las salas y partidas en curso SHALL vivir en la memoria de un único proceso; reiniciar el servidor las termina.

#### Scenario: Reinicio del servidor
- **WHEN** el servidor se reinicia con una partida en curso
- **THEN** esa partida se pierde y su código deja de existir
