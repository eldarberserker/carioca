# Spec Delta

## ADDED Requirements

### Requirement: Elegir el color de los reversos
La pantalla para crear una partida SHALL mostrar, por cada baraja, todos los colores de reverso disponibles. Cada opción SHALL medir al menos 24 px de ancho y de alto en pantallas desde 320 px, sin que la página se desplace hacia los lados.

#### Scenario: Elegir el rosado
- **WHEN** el jugador elige "Rosado" para una baraja y crea la partida
- **THEN** todos los miembros de la sala ven rosado el reverso de las cartas de esa baraja

#### Scenario: Color usado por otra baraja
- **WHEN** el jugador elige para una baraja el color que ya tiene otra
- **THEN** las dos barajas intercambian sus colores

#### Scenario: Teléfono angosto
- **WHEN** se abre la pantalla con 4 barajas en un teléfono de 320 px de ancho
- **THEN** los 8 colores de cada baraja se ven completos y se pueden elegir

## MODIFIED Requirements

### Requirement: Baraja propia
La web SHALL usar imágenes SVG propias para las 52 cartas y los 2 comodines de cada tema incluido, y para los 8 colores de reverso (negro, verde, púrpura, cyan, gris, azul, rojo y rosado), generadas con `npm run cartas`. El comando MUST NOT modificar ni borrar otros temas. Cada carta visible SHALL tener un texto alternativo con su nombre.

#### Scenario: Regenerar la baraja
- **WHEN** se ejecuta `npm run cartas`
- **THEN** se escriben 224 imágenes: 54 por cada uno de los 4 temas incluidos y 8 reversos

#### Scenario: Tema agregado a mano
- **WHEN** existe un tema agregado a mano y se ejecuta `npm run cartas`
- **THEN** ese tema queda intacto
