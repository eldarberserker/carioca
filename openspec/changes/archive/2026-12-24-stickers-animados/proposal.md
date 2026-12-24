# Proposal

## Why

En la mesa no hay forma de reaccionar a lo que pasa: saludar, felicitar a quien ganó o burlarse de una mala jugada. Unos stickers animados le dan vida a la partida sin tener que escribir.

## What Changes

- Un botón abre un panel con 15 stickers animados. Al elegir uno, todos en la sala lo ven unos segundos junto a quien lo envió.
- Se pueden enviar en cualquier momento mientras se está en una sala: en la espera, durante la ronda aunque no sea el turno propio, y en el resumen al terminar.
- El protagonista de todos es el mismo: una carta de póker con ojos y manos. Son dibujos originales, en GIF, sin texto dentro. Su ficha está en `fichas.md`:

  | Grupo | Stickers |
  | --- | --- |
  | Saludos y despedidas | ¡Hola!, Buena suerte, ¡Buen juego!, Me tengo que ir, ¡Adiós! |
  | Reacciones a jugadas | ¡Ouch!, ¡Qué suerte!, ¡Brillante!, No puede ser, ¡Gracias! |
  | Burla amistosa | Ups, ¿En serio?, Risa |
  | Ritmo y emociones | Enojado, ¡Apúrate! |

- Hay una pausa de 2 segundos entre un sticker y otro, para que nadie llene la pantalla.

Fuera de alcance: escribir mensajes, subir stickers propios, sonidos, stickers enviados por los bots, silenciar a un jugador y guardar los stickers enviados.

## Capabilities

### New Capabilities

- `stickers`: qué stickers hay, cuándo se pueden enviar, quién los ve y cómo se muestran.

### Modified Capabilities

Ninguna.

## Impact

- `shared/stickers.ts` (nuevo): la lista de stickers, que usan el servidor y la web.
- `shared/tipos.ts`: un mensaje nuevo del jugador al servidor y otro del servidor a la sala.
- `server/salas.ts`: validación, pausa y envío a la sala.
- `src/`: botón, panel y sticker junto al jugador en la espera, la mesa y el resumen.
- `scripts/` y `public/stickers/`: dibujos y comando `npm run stickers`, que necesita `rsvg-convert` y `ffmpeg`. Solo hacen falta para volver a dibujarlos, no para jugar, compilar ni publicar.
- `README.md` y `tests/`.
- Sin cambios en la base de datos ni dependencias nuevas del proyecto.
