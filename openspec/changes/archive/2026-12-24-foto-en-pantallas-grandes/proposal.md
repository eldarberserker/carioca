# Proposal

## Why

La foto de cada jugador ya aparece junto a su nombre, pero mide unos 29 px incluso en un monitor de 1920 px. A ese tamaño casi no se reconoce a la persona, aunque en la mesa sobra espacio.

## What Changes

- En pantallas de 1200 px de ancho o más, la mesa muestra la foto de cada rival a 64 px, a la izquierda de su nombre y sus cartas.
- La foto propia se ve a 52 px, junto al aviso de turno.
- En la sala de espera, la foto de cada jugador se ve a 48 px.
- Quien no tiene foto, incluidos los bots, muestra su inicial al mismo tamaño.

Fuera de alcance: las pantallas más angostas, el resumen de la ronda, el ranking y la forma de subir la foto.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `interfaz-web`: se agrega el tamaño de la foto en pantallas grandes.

## Impact

- `src/Mesa.tsx`: la foto del rival pasa a ocupar su propia columna en el panel.
- `src/estilos.css`: tamaños y distribución.
- Sin cambios en el servidor, los mensajes, las reglas ni la base de datos.
- El cambio activo `perfil-de-jugador` describe que la foto acompaña a cada nombre. Este solo agrega su tamaño y no lo contradice.
