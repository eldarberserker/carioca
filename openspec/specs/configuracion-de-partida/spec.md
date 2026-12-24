# configuracion-de-partida Specification

## Purpose
Define las opciones que elige quien crea una partida, cómo se validan, qué secuencia de rondas resulta y cuántos jugadores admite la mesa.

## Requirements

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

### Requirement: Rondas con 12 cartas
Con 12 cartas la partida SHALL jugar, en orden: 2 tríos; 1 trío y 1 escala; 2 escalas; 3 tríos; 2 tríos y 1 escala; 1 trío y 2 escalas; la ronda previa configurada; y escala real. La ronda previa SHALL ser 3 escalas, 4 tríos o ambas, una después de la otra.

#### Scenario: Ronda previa única
- **WHEN** se elige 3 escalas o 4 tríos
- **THEN** la partida tiene 8 rondas

#### Scenario: Ambas rondas previas
- **WHEN** se elige "Ambas"
- **THEN** la partida tiene 9 rondas y termina con 3 escalas, 4 tríos y escala real

### Requirement: Rondas con 16 cartas
Con 16 cartas la partida SHALL jugar 11 rondas, en orden: 1 trío y 1 escala; 2 escalas; 3 tríos; 2 tríos y 1 escala; 1 trío y 2 escalas; 3 escalas; 4 tríos; 3 tríos y 1 escala; 2 tríos y 2 escalas; 1 trío y 3 escalas; y 4 escalas.

#### Scenario: Partida de 16 cartas
- **WHEN** se crea una partida con 16 cartas
- **THEN** comienza con 1 trío y 1 escala, termina con 4 escalas y no incluye escala real

### Requirement: Máximo de jugadores
El sistema SHALL limitar la mesa, contando los bots, a 4 jugadores con 2 barajas, 6 con 3 barajas y 8 con 4 barajas. El límite SHALL ser el mismo con 12 o 16 cartas por jugador.

#### Scenario: Límite según las cartas
- **WHEN** la partida usa 2 barajas
- **THEN** admite hasta 4 jugadores, tanto con 12 como con 16 cartas

#### Scenario: Más barajas
- **WHEN** la partida usa 3 o 4 barajas
- **THEN** admite hasta 6 jugadores con 3 barajas y hasta 8 con 4

#### Scenario: Los bots completan la mesa
- **WHEN** una persona crea una partida con 2 barajas y 3 bots, y otra intenta unirse
- **THEN** la segunda no entra y recibe el aviso de que la sala está llena
