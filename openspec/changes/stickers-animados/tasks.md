# Tasks

## 1. Dibujos

- [ ] 1.1 Llevar `referencia/dibujos.ts` a `scripts/`, crear el generador y el comando `npm run stickers`, con un mensaje claro si falta `rsvg-convert` o `ffmpeg`. Verificar que escribe los 15 GIF en bucle y sus 15 PNG, de 200 × 200 px, en `public/stickers/`
- [ ] 1.2 Aplicar los ajustes que se pidan al revisar la muestra. Verificar en una hoja, a 200 y a 64 px, sobre la mesa oscura y sobre un panel claro, que coinciden con `fichas.md` y que cada PNG fijo se entiende sin movimiento
- [ ] 1.3 Crear `shared/stickers.ts` con el identificador, el nombre y el grupo de cada uno. Verificar en `tests/stickers.test.ts` que cada sticker tiene su GIF y su PNG, y que ningún GIF supera 120 KB
- [ ] 1.4 Documentar en el `README.md` el comando, sus herramientas y cómo agregar un sticker

## 2. Servidor

- [ ] 2.1 Agregar los mensajes a `shared/tipos.ts` y el envío a la sala en `server/salas.ts`, sin reenviar la sala ni tocar los relojes. Verificar en `tests/stickers.test.ts` que llega a todos los conectados de la sala y a nadie más, en la espera y en la partida, y que no agrega eventos
- [ ] 2.2 Rechazar stickers desconocidos, envíos fuera de una sala y más de uno cada 2 segundos. Verificar cada caso con pruebas, incluidos valores como `toString`, números y listas
- [ ] 2.3 Verificar con una prueba que enviar stickers no posterga la jugada automática de un jugador desconectado

## 3. Web

- [ ] 3.1 Recibir los stickers en `src/conexion.ts` y mostrarlos junto a cada jugador en la mesa, la espera y el resumen, con reemplazo, duración y anuncio para lectores de pantalla. Verificar con dos navegadores
- [ ] 3.2 Crear el botón y el panel, y ponerlos en la mesa, la espera y el resumen. Verificar con mouse, con teclado y a 320, 390 y 1366 px, y que los GIF no se descargan antes de abrir el panel
- [ ] 3.3 Mostrar el PNG cuando se pide reducir el movimiento. Verificar en el navegador con esa opción activada

## 4. Comprobación final

- [ ] 4.1 Jugar una ronda en dos navegadores, uno de ellos móvil, enviando stickers fuera de turno, varios a la vez y en el resumen. Verificar que un sticker sobre un botón no impide usarlo y que no hay fallas en la consola
- [ ] 4.2 Ejecutar `npm test` y `npm run build`, y verificar que ambos terminan sin errores
