# Proposal

## Why

Hoy existe un solo diseño de cartas y sus rutas están fijas en la web. Quien crea una partida quiere elegir entre varios diseños, y agregar uno nuevo debería bastar con copiar una carpeta, sin tocar el código.

## What Changes

- Cada diseño pasa a ser un tema: una carpeta con sus 54 cartas. El diseño actual se conserva como "El señor de los anillos" y queda por defecto.
- Al crear la partida se elige el tema, con una vista previa. Toda la mesa juega con el tema elegido.
- Una carpeta nueva y completa aparece sola entre las opciones. Una incompleta no se ofrece, y el servidor avisa qué le falta.
- Se dibujan tres temas nuevos, con ilustraciones originales:
  - **Tradicional**: figuras clásicas de naipe inglés, de doble cabeza.
  - **Gatos**: J, Q, K y los comodines son gatos caracterizados como su personaje.
  - **Cyberpunk**: pajes, reinas y reyes con estética de neón, y un color por pinta.
- En las cartas de comodín se lee "JOKER" en lugar de "COMODÍN", en todos los temas. En los textos de la interfaz se sigue diciendo "comodín".
- **BREAKING**: las imágenes dejan de estar en `/cartas/`. Solo las usa la propia web.

Fuera de alcance: que cada jugador vea un tema distinto, cambiar el tema con la sala ya creada, subir temas desde la web, reversos propios de cada tema y cartas en formatos distintos de SVG.

## Capabilities

### New Capabilities

- `temas-de-cartas`: qué es un tema, cómo se descubre, qué debe contener y cuáles vienen incluidos.

### Modified Capabilities

- `configuracion-de-partida`: el tema es una opción más de la partida, con valor inicial y validación en el servidor.
- `interfaz-web`: elección del tema con vista previa, tema en la sala de espera y baraja propia por tema.

## Impact

- Archivos: `public/cartas/` se reemplaza por `public/temas/<tema>/` y `public/reversos/`.
- Generador: `scripts/` se divide por tema y `npm run cartas` escribe los cuatro.
- Servidor: lectura de la carpeta de temas, ruta HTTP con la lista y validación al crear la sala.
- Web: pantalla de creación, sala de espera, mesa, animaciones, puntajes, portada e ícono de la página.
- Base de datos: sin migraciones. El tema queda dentro de la configuración que ya se guarda con cada partida.
- Sin dependencias nuevas.
