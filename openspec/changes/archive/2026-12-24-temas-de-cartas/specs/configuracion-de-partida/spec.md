# Spec Delta

## MODIFIED Requirements

### Requirement: Opciones de la partida
El sistema SHALL permitir elegir 12 o 16 cartas por jugador, 2, 3 o 4 barajas, de 0 a 3 bots, un tema de cartas, un color de reverso por baraja, la ronda previa a la escala real y dos reglas opcionales: bajarse en la primera vuelta y bloquear el descarte con una sola carta en la mano.

#### Scenario: Valores iniciales
- **WHEN** un jugador abre la pantalla para crear una partida
- **THEN** se proponen 12 cartas, 2 barajas (negro y verde), sin bots, el tema "El señor de los anillos", 3 escalas antes de la escala real, bajarse en la primera vuelta permitido y el descarte sin bloqueo

### Requirement: Validación en el servidor
El servidor SHALL rechazar toda configuración con valores fuera de las opciones permitidas, y MUST exigir tantos colores de reverso como barajas, existentes y sin repetir. El tema MUST ser uno de los disponibles; si no se indica, SHALL usarse el tema por defecto.

#### Scenario: Colores repetidos
- **WHEN** se pide crear una partida de 2 barajas con ambas rojas
- **THEN** el servidor responde que la configuración no es válida y no crea la sala

#### Scenario: Faltan colores
- **WHEN** se piden 4 barajas con solo 2 colores
- **THEN** la configuración se rechaza

#### Scenario: Tema que no existe
- **WHEN** se pide crear una partida con un tema que no está disponible
- **THEN** el servidor responde que la configuración no es válida y no crea la sala

#### Scenario: Sin tema
- **WHEN** se pide crear una partida válida sin indicar el tema
- **THEN** la sala se crea con el tema por defecto
