# identidad-y-conexion Specification

## Purpose
Define cómo se identifica a un invitado sin cuenta ni contraseña, cómo se mantiene y recupera la conexión WebSocket, y cómo se protege el servidor de mensajes no válidos o excesivos.

## Requirements

### Requirement: Identidad de invitado
Para jugar sin cuenta, una persona SHALL dar solo un nombre. El servidor SHALL entregarle un identificador y una clave secreta que su navegador guarda, y MUST almacenar únicamente el hash SHA-256 de la clave. La clave MUST dejar de servir cuando una cuenta hereda ese invitado.

#### Scenario: Primera visita
- **WHEN** alguien se presenta con un nombre y sin identidad previa
- **THEN** recibe un identificador y una clave nuevos

#### Scenario: Visita posterior
- **WHEN** el navegador presenta un identificador con su clave correcta
- **THEN** conserva la misma identidad y se actualiza su nombre

#### Scenario: Clave incorrecta
- **WHEN** alguien presenta el identificador de otra persona con una clave falsa
- **THEN** recibe una identidad nueva, distinta de la solicitada

#### Scenario: Invitado heredado por una cuenta
- **WHEN** alguien presenta la clave de un invitado que ya pertenece a una cuenta
- **THEN** recibe una identidad nueva, sin acceso al jugador de la cuenta

### Requirement: Nombre del jugador
El servidor SHALL limpiar el nombre: quita caracteres de control, junta los espacios y lo limita a 20 caracteres. MUST rechazar un nombre que quede vacío.

#### Scenario: Espacios sobrantes
- **WHEN** alguien se presenta como "  Ana" seguido de un salto de línea y un espacio
- **THEN** su nombre queda como "Ana"

### Requirement: Identificación previa
El servidor MUST rechazar cualquier acción de juego recibida antes de que la conexión se identifique.

#### Scenario: Acción sin identificarse
- **WHEN** una conexión nueva intenta crear una sala sin presentarse
- **THEN** recibe un error y no se crea la sala

### Requirement: Una conexión activa por jugador
Cada identidad SHALL tener una sola conexión activa. Al abrir otra, el servidor SHALL cerrar la anterior con el código 4001 y la web anterior SHALL ofrecer retomar la partida, sin reconectarse sola.

#### Scenario: Segunda pestaña
- **WHEN** un jugador abre el juego en otra pestaña del mismo navegador
- **THEN** la nueva toma la partida y la anterior avisa que está abierta en otro lugar, con el botón "Jugar aquí"

#### Scenario: Segundo equipo
- **WHEN** una persona abre el juego con su cuenta en otro equipo
- **THEN** el nuevo equipo toma la partida y el anterior ofrece "Jugar aquí"

### Requirement: Reconexión automática
Al perder la conexión, la web SHALL reintentar sola con esperas crecientes desde 0,5 segundos hasta un máximo de 8, y mostrar un aviso si el jugador estaba en una sala.

#### Scenario: Corte breve
- **WHEN** se corta la conexión y luego vuelve
- **THEN** la web se identifica de nuevo y recupera la sala sin intervención del jugador

### Requirement: Detección de conexiones caídas
El servidor SHALL comprobar las conexiones cada 20 segundos y cerrar las que no respondieron a la comprobación anterior.

#### Scenario: Conexión sin respuesta
- **WHEN** una conexión no responde entre dos comprobaciones
- **THEN** el servidor la cierra y el jugador figura sin conexión

### Requirement: Mensajes no válidos
El servidor SHALL responder con un error comprensible a los mensajes mal formados o desconocidos y MUST seguir funcionando.

#### Scenario: Mensaje mal formado
- **WHEN** una conexión identificada envía texto que no es JSON o una acción que no existe
- **THEN** recibe un error y puede seguir usando la misma conexión

### Requirement: Límites de mensajes
El servidor SHALL limitar cada mensaje a 8 KiB y cada conexión a una ráfaga de 30 mensajes que se recupera a 10 por segundo. Al superar la ráfaga MUST cerrar la conexión con el código 4008.

#### Scenario: Demasiados mensajes
- **WHEN** una conexión supera el cupo de mensajes
- **THEN** el servidor la cierra con el código 4008
