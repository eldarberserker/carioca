# Spec Delta

## MODIFIED Requirements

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

### Requirement: Una conexión activa por jugador
Cada identidad SHALL tener una sola conexión activa. Al abrir otra, el servidor SHALL cerrar la anterior con el código 4001 y la web anterior SHALL ofrecer retomar la partida, sin reconectarse sola.

#### Scenario: Segunda pestaña
- **WHEN** un jugador abre el juego en otra pestaña del mismo navegador
- **THEN** la nueva toma la partida y la anterior avisa que está abierta en otro lugar, con el botón "Jugar aquí"

#### Scenario: Segundo equipo
- **WHEN** una persona abre el juego con su cuenta en otro equipo
- **THEN** el nuevo equipo toma la partida y el anterior ofrece "Jugar aquí"
