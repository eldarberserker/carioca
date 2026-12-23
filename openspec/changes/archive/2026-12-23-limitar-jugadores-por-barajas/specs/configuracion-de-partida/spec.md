# Spec Delta

## MODIFIED Requirements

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
