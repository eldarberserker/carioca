# Design

## Context

`Avatar` mide 1,75 veces el texto que acompaña, y en la mesa va dentro del título de cada rival. Agrandarla ahí haría más alto el encabezado y empujaría las cartas hacia abajo. La parte de abajo de la mesa (la mano) queda fija, así que el alto es lo más escaso.

Se probó la distribución con 8 jugadores, sobre la mesa real:

| Ancho | Alto del panel, hoy y con foto grande | Filas de rivales, hoy y con foto grande |
| --- | --- | --- |
| 1024 px | 99 y 90 px | 2 y 3 |
| 1366 px | 99 y 90 px | 2 y 2 |
| 1920 px | 99 y 90 px | 1 y 2 |

## Goals / Non-Goals

**Goals:**

- Que se reconozca a cada persona sin que los paneles sean más altos.

**Non-Goals:**

- Rediseñar la mesa o mover el mazo y el descarte.

## Decisions

**La foto ocupa una columna propia, a la izquierda del nombre y las cartas.** Aprovecha el alto que ya tiene el panel, que incluso baja de 99 a 90 px. Se descartó agrandarla dentro del título porque suma alto a cada panel.

**Un solo orden de elementos para todos los tamaños.** La foto sale del título y queda como primer elemento del panel; la hoja de estilos decide si va pequeña junto al nombre o grande en su columna. Se descartó dibujarla dos veces y ocultar una, porque duplicaría la descarga y el código.

**Desde 1200 px.** A 1024 px, una mesa de 8 pasaría de 2 a 3 filas de rivales y taparía el mazo.

**Los grupos bajados usan todo el ancho del panel, debajo de la foto.** Así una escala larga no pierde espacio.

## Risks / Trade-offs

- [Los paneles son más anchos y, a 1920 px, 7 rivales pasan de 1 a 2 filas] → A ese tamaño sobra alto: la página sigue sin desplazarse.
- [La parte propia crece unos 23 px por la foto] → Solo ocurre desde 1200 px. Con 8 jugadores a 1366 × 768, la página pasa de 798 a 802 px de alto.
- [Las animaciones de cartas y los grupos dependen del panel de cada rival] → El panel conserva su identificador y se comprueban en el navegador.
- [Los stickers también se mostrarán junto a cada jugador] → Conviene aplicar este cambio primero.
