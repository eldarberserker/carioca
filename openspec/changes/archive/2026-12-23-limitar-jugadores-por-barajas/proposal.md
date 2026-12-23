# Proposal

## Why

Hoy el máximo de jugadores se calcula para que alcancen las cartas, lo que permite mesas muy cargadas (7 personas con 2 barajas) y límites que cambian según las cartas por jugador. Se quiere un límite fijo y fácil de recordar: 2 jugadores por baraja.

## What Changes

- **BREAKING**: el máximo de jugadores pasa a depender solo de las barajas, con 12 o 16 cartas por jugador:

  | Barajas | 12 cartas, hoy | 16 cartas, hoy | Nuevo máximo |
  | --- | --- | --- | --- |
  | 2 | 7 | 5 | 4 |
  | 3 | 8 | 8 | 6 |
  | 4 | 8 | 8 | 8 |

- Los bots siguen ocupando cupo. Con 2 barajas y 3 bots la mesa queda completa con quien la crea.
- En ese caso, la pantalla para crear la partida deja de sugerir que se invite a más personas y avisa que la mesa está completa.

Fuera de alcance: cambiar el mínimo de 2 jugadores, la cantidad de bots o de barajas, o el reparto.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `configuracion-de-partida`: cambia el requisito "Máximo de jugadores".
- `interfaz-web`: se agrega el aviso de cupo al crear una partida.

## Impact

- `shared/reglas.ts`: cálculo del máximo, que ya usan el servidor y la web.
- `src/Crear.tsx`: nota sobre los bots.
- `tests/reglas.test.ts`: límites esperados y simulaciones que hoy usan mesas de 5, 7 y 8 jugadores por encima del nuevo máximo.
- `README.md`: regla del máximo de jugadores.
- Sin cambios en la base de datos ni en los mensajes. Las partidas guardadas no se ven afectadas.
