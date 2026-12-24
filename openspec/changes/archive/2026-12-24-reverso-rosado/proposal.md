# Proposal

## Why

Quien crea una partida elige el color del reverso de cada baraja entre 7 opciones. Se quiere sumar el rosado, que hoy no está.

## What Changes

- Se agrega "Rosado" a los colores de reverso, que pasan de 7 a 8. Queda al final de la lista.
- Se puede usar con cualquier tema, porque los reversos son comunes a todos.
- En pantallas angostas, los colores de cada baraja pasan debajo de su nombre, para que los 8 se puedan tocar con comodidad.

Los colores iniciales siguen siendo negro y verde, y cada baraja sigue usando un color distinto.

Fuera de alcance: cambiar los colores actuales, el dibujo del reverso o el frente de las cartas.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `interfaz-web`: el requisito "Baraja propia" pasa a 8 colores y 224 imágenes, y se agrega cómo se eligen los colores.
- `temas-de-cartas`: el requisito "Contenido de un tema" pasa a 8 reversos comunes.

## Impact

- `shared/tipos.ts`: el color nuevo. La validación del servidor, la pantalla para crear la partida y el generador ya leen esa lista.
- `public/reversos/rosado.svg`: imagen nueva, generada con `npm run cartas`.
- `src/estilos.css`: distribución de los colores en pantallas angostas.
- `tests/`: validación del color y existencia de la imagen de cada reverso.
- Sin cambios en la base de datos, los mensajes ni el README.
