# Design

## Context

Los colores de reverso viven en `COLORES`, en `shared/tipos.ts`. De ahí los toman la validación del servidor, la pantalla para crear la partida y `npm run cartas`, así que un color nuevo no necesita lógica adicional.

Cada fila de colores comparte el ancho con el nombre de la baraja. En un teléfono de 320 px, cada opción mide hoy unos 21 px de ancho; con 8 colores bajaría a unos 17 px.

## Goals / Non-Goals

**Goals:**

- Un rosado que no se confunda con el rojo ni con el púrpura, tampoco en las cartas pequeñas de los rivales.
- Opciones fáciles de tocar en un teléfono.

**Non-Goals:**

- Permitir colores libres o reversos distintos por tema.

## Decisions

**Tono: base `#f07cae`, oscuro `#b43d76`, claro `#fff0f6`.** Se compararon tres rosados junto al rojo y al púrpura, a tamaño normal y a 40 px de alto. Uno más intenso (`#e85d9a`) se acerca al rojo, y uno más pálido (`#f598c0`) pierde contraste con el dibujo claro.

**Identificador `rosado`, al final de la lista.** Al sumar una baraja se propone el primer color libre. Ponerlo al final conserva los colores que se proponen hoy.

**En pantallas de hasta 760 px, el nombre de la baraja va arriba y los 8 colores en una fila debajo.** Con 320 px, cada opción queda en unos 26 px de ancho. Se descartó repartirlos en dos filas porque, con 4 barajas, la pantalla se alarga demasiado.

## Risks / Trade-offs

- [Una pestaña abierta con la versión anterior no conoce el rosado y puede fallar al entrar a una sala que lo usa] → Se resuelve al recargar la página. Las salas no sobreviven al reinicio del servidor, así que solo afecta a quien no recarga después de publicar.
- [La pantalla para crear la partida crece un poco en teléfonos] → Es una línea de texto por baraja.
