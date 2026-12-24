# Spec Delta

## ADDED Requirements

### Requirement: Foto destacada en pantallas grandes
En pantallas de 1200 px de ancho o más, la web SHALL mostrar la foto de cada rival a 64 px al lado de su nombre en la mesa, la propia a 52 px, y las de la sala de espera a 48 px. Quien no tiene foto SHALL mostrar su inicial al mismo tamaño. En pantallas más angostas la foto SHALL conservar su tamaño reducido.

#### Scenario: Mesa en un computador
- **WHEN** se juega en una pantalla de 1366 px de ancho contra una persona con foto y un bot
- **THEN** la foto de la persona y la inicial del bot se ven a 64 px, al lado de sus nombres

#### Scenario: Mesa llena
- **WHEN** hay 8 jugadores en una pantalla de 1366 px de ancho
- **THEN** los 7 rivales caben en 2 filas y las fotos no tapan nombres, cartas ni puntos

#### Scenario: Teléfono
- **WHEN** se juega en una pantalla de 390 px de ancho
- **THEN** la foto se ve pequeña junto al nombre, sin quitar espacio a las cartas

#### Scenario: Rival con cartas bajadas
- **WHEN** un rival se baja
- **THEN** sus grupos se ven debajo de su foto y su nombre, con todo el ancho del panel
