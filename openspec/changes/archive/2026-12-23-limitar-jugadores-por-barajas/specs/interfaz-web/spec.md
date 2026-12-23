# Spec Delta

## ADDED Requirements

### Requirement: Cupo al crear una partida
La pantalla para crear una partida SHALL mostrar el máximo de jugadores de la configuración elegida. Si hay bots, SHALL indicar que se puede invitar a más personas solo cuando quede cupo.

#### Scenario: Cambiar las barajas
- **WHEN** el jugador cambia de 2 a 3 barajas
- **THEN** el máximo mostrado pasa de 4 a 6 jugadores

#### Scenario: Mesa completa con bots
- **WHEN** el jugador elige 2 barajas y 3 bots
- **THEN** la pantalla avisa que la mesa está completa y no sugiere invitar a más personas

#### Scenario: Queda cupo con bots
- **WHEN** el jugador elige 3 barajas y 3 bots
- **THEN** la pantalla indica que puede jugar solo o invitar a más personas
