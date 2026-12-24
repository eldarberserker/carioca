# Design

## Context

El servidor envía a cada miembro la sala completa después de cada cambio, y en ese mismo paso reinicia el reloj de los bots y de los jugadores desconectados. Las jugadas viajan en una lista de hasta 30 eventos, de donde la mesa toma las 3 últimas para relatarlas.

El resumen de la ronda es una ventana modal que cubre la mesa, justo en el momento en que más se querrá felicitar o burlarse.

Se dibujó una muestra de los 15 stickers en GIF de 200 × 200 px, con 24 cuadros a 20 por segundo. Cada uno pesa entre 75 y 111 KB, y se distinguen a 64 px sobre fondo claro y oscuro. El código de esa muestra está en `referencia/dibujos.ts`.

## Goals / Non-Goals

**Goals:**

- Que un sticker se vea al instante y nunca interfiera con el juego.
- Que agregar otro más adelante sea dibujarlo y sumarlo a la lista.

**Non-Goals:**

- Un chat, o un sistema general de mensajes entre jugadores.

## Decisions

**El protagonista es una carta de póker con ojos y manos.** Es propia del juego, combina con cualquier tema de cartas y su forma simple se lee en pequeño. Se consideraron un gato, que se confundiría con el tema "Gatos", y un zorro, que no tiene relación con el juego. En "¡Buen juego!" la acompaña una segunda carta, azul.

**Sin texto dentro del dibujo.** Las letras no se leen a 64 px. El nombre de cada sticker va escrito debajo, en el panel.

**GIF, con un contorno blanco alrededor del dibujo.** Es el formato pedido y funciona en cualquier navegador. Un GIF solo admite píxeles visibles o invisibles, sin bordes suaves; el contorno blanco, típico de los stickers, disimula ese borde sobre fondos claros y oscuros. Se consideró el SVG animado, que pesa menos y es más nítido, pero no es el formato pedido ni se puede compartir fuera del juego.

**Mensaje aparte, y no un evento de la partida.** El jugador envía `{ t: 'sticker', sticker }` y la sala recibe `{ t: 'sticker', jugador, sticker }`. Si fuera un evento, desplazaría las jugadas del relato, y al reenviar la sala reiniciaría los relojes: bastaría mandar stickers para postergar el turno de un bot o de alguien desconectado.

**La lista vive en `shared/stickers.ts`.** El servidor valida con ella y la web dibuja el panel. No se descubren desde una carpeta, como los temas, porque cada sticker necesita un nombre para los lectores de pantalla.

**La pausa la controla el servidor.** La web desactiva el botón durante 2 segundos solo como guía. El límite general de mensajes por conexión sigue igual.

**El sticker se dibuja dentro del lugar de cada jugador** (panel del rival, zona propia, fila de la espera y fila del resumen), sobre su foto y sin recibir toques. Así también se ve dentro del resumen, donde un dibujo sobre la mesa quedaría tapado.

**El botón va en la línea del aviso de turno**, cerca de la mano y al alcance del pulgar. La barra superior ya está justa en teléfonos. También aparece en la espera y en el resumen. El panel usa la ventana de diálogo que ya tiene el juego.

**Cada sticker tiene un GIF y un PNG fijo.** El navegador no puede pausar un GIF, así que con movimiento reducido se pide el PNG.

**Los dibujos se generan con `npm run stickers`.** El código dibuja cada cuadro en SVG, `rsvg-convert` lo pasa a imagen y `ffmpeg` arma el GIF con una paleta reducida. Los archivos se guardan en el repositorio, así que solo quien los redibuja necesita esas herramientas.

## Risks / Trade-offs

- [El panel descarga cerca de 1,4 MB la primera vez] → Solo al abrirlo, y luego quedan guardados en el navegador. Quien no lo abre descarga solo los que recibe.
- [Las burlas pueden molestar] → Son dibujos sin insultos y con pausa entre envíos. Silenciar a un jugador se puede agregar después.
- [Un sticker tapa cartas por unos segundos] → Se ubica sobre la foto y deja pasar los toques.
- [Una pestaña abierta con la versión anterior no conoce el mensaje y mostraría un aviso vacío] → Se resuelve al recargar.
- [`ffmpeg` puede producir archivos algo distintos según su versión] → Se prueban la existencia, el peso y las medidas, no los bytes exactos.
- [El cambio `foto-en-pantallas-grandes` también modifica el panel de los rivales] → Conviene aplicarlo antes y actualizar esta rama.
