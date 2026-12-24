# cuentas Specification

## Purpose
Define cómo una persona usa de forma opcional su cuenta de Google para conservar su nombre y su historial en cualquier equipo, y qué ocurre con lo que jugó como invitada.

## Requirements

### Requirement: Ingreso opcional
El sistema SHALL permitir entrar con una cuenta de Google y MUST NOT exigirlo para crear, unirse o jugar una partida.

#### Scenario: Jugar sin cuenta
- **WHEN** una persona sin sesión escribe su nombre y se une a una partida
- **THEN** juega como invitada

#### Scenario: Ingreso cancelado
- **WHEN** una persona cancela el ingreso en Google
- **THEN** vuelve al inicio y puede seguir como invitada

### Requirement: Disponibilidad del ingreso
El sistema SHALL ofrecer el ingreso solo si el servidor tiene la dirección, la llave pública y la llave secreta de Supabase. MUST NOT entregar la llave secreta al navegador.

#### Scenario: Servidor sin Supabase
- **WHEN** falta alguna de las tres variables
- **THEN** la web no muestra el ingreso con Google y se juega como invitado

#### Scenario: Llave equivocada
- **WHEN** la variable de la llave pública contiene una llave secreta
- **THEN** el servidor no la entrega, no ofrece el ingreso y lo avisa en su registro

### Requirement: Validación de la cuenta
El servidor MUST comprobar la firma y la vigencia de la sesión presentada, y que la cuenta provenga de Google, antes de usarla. Si no es válida, MUST NOT dar acceso a la cuenta.

#### Scenario: Sesión falsa o vencida
- **WHEN** una conexión presenta una sesión alterada o vencida que no se puede renovar
- **THEN** no accede a la cuenta y la web vuelve al inicio con un aviso para entrar de nuevo

#### Scenario: Cuenta de otro proveedor
- **WHEN** una conexión presenta una sesión válida creada solo con correo y contraseña
- **THEN** el servidor la rechaza

#### Scenario: Falla temporal
- **WHEN** no se puede validar la sesión porque el servicio no responde
- **THEN** la web conserva la sesión y vuelve a intentarlo

### Requirement: Un jugador por cuenta
Cada cuenta SHALL corresponder a un único jugador, con el mismo nombre e historial en todos los equipos. Una cuenta nueva sin herencia SHALL partir con el nombre de Google, limpio y limitado a 20 caracteres.

#### Scenario: Otro equipo
- **WHEN** una persona entra con su cuenta en un segundo equipo
- **THEN** recibe el mismo jugador, con su nombre y su historial

#### Scenario: Dos primeros ingresos simultáneos
- **WHEN** una cuenta nueva entra desde dos equipos a la vez
- **THEN** ambos quedan con el mismo jugador

### Requirement: Herencia del invitado
Si una cuenta sin jugador entra desde un navegador cuyo invitado tiene partidas guardadas, el sistema SHALL preguntar si quiere conservarlas, mostrando el nombre de ese invitado, y MUST NOT vincularlas sin una respuesta afirmativa.

#### Scenario: Acepta heredar
- **WHEN** la persona acepta conservar las partidas del invitado "Ana"
- **THEN** la cuenta queda con el nombre "Ana" y todo su historial

#### Scenario: Rechaza heredar
- **WHEN** la persona responde que no
- **THEN** la cuenta parte sin partidas y las del invitado quedan aparte

#### Scenario: Invitado sin partidas
- **WHEN** el invitado del navegador no tiene partidas guardadas
- **THEN** la cuenta parte de cero sin mostrar la pregunta

#### Scenario: La cuenta ya tiene jugador
- **WHEN** la cuenta ya tiene un jugador y el navegador, un invitado con partidas
- **THEN** se usa el jugador de la cuenta, sin preguntar ni sumar las partidas del invitado

#### Scenario: Clave de invitado falsa
- **WHEN** alguien pide heredar un invitado sin presentar su clave correcta
- **THEN** el servidor no lo vincula

### Requirement: Cambio de identidad fuera de las salas
Entrar o salir de la cuenta SHALL ser posible solo desde el inicio. El servidor MUST rechazar la herencia de un invitado que está en una sala.

#### Scenario: Invitado en plena partida
- **WHEN** se pide heredar un invitado que está jugando
- **THEN** el servidor lo rechaza y la partida sigue sin cambios

### Requirement: Cierre de sesión
Al cerrar sesión, el navegador SHALL olvidar la cuenta y su jugador, y la siguiente partida sin cuenta SHALL crear un invitado nuevo. Cerrar la sesión en un equipo MUST NOT cerrarla en otros.

#### Scenario: Equipo compartido
- **WHEN** una persona cierra sesión y otra juega como invitada en el mismo navegador
- **THEN** la segunda recibe una identidad nueva, sin acceso al jugador de la cuenta
