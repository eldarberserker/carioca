# Tasks

## 1. Carpetas y generador

- [x] 1.1 Separar `scripts/dibujo.ts` y `scripts/temas/senor-de-los-anillos.ts` sin cambiar el dibujo. Verificar que las 61 imágenes generadas son idénticas a las actuales
- [x] 1.2 Hacer que `npm run cartas` escriba en `public/temas/<tema>/`, con su `tema.json`, y en `public/reversos/`, y quitar `public/cartas/`. Verificar que una carpeta agregada a mano queda intacta al ejecutarlo
- [x] 1.3 Reemplazar "COMODÍN" por "JOKER" con la constante `PALABRA_COMODIN`. Verificar que en el tema por defecto solo cambian los dos comodines y que la palabra cabe en ambas esquinas

## 2. Servidor

- [x] 2.1 Crear `server/temas.ts` con la lectura, revisión, nombres y orden de los temas. Verificar en `tests/temas.test.ts`, con carpetas temporales, los casos completo, incompleto, sin `tema.json`, con `tema.json` dañado y con nombre no válido
- [x] 2.2 Agregar `tema` a `Config` y a `CONFIG_INICIAL`, y validarlo en `validarConfig`. Verificar en `tests/reglas.test.ts` un tema disponible, uno inexistente, `../x` y uno ausente
- [x] 2.3 Agregar `GET /api/temas` y usar la misma lista en `Salas`. Definir `CARPETA_TEMAS` en `dev:servidor` y en las pruebas que levantan el servidor. Verificar en `tests/servidor.test.ts` la lista y el rechazo de un tema inexistente

## 3. Web

- [x] 3.1 Crear `src/rutas.ts` y el contexto del tema, y usarlos en cartas, animaciones, precarga, puntajes, portada e ícono. Verificar que no queda ninguna referencia a `/cartas/` y que una partida se ve igual que antes
- [x] 3.2 Agregar el selector con vista previa en `Crear.tsx`, con aviso si falla la lista. Verificar en el navegador con teclado, en escritorio y en móvil, y con `/api/temas` caído
- [x] 3.3 Mostrar el nombre del tema en la sala de espera. Verificar que un invitado lo ve
- [x] 3.4 Documentar en el README la estructura de carpetas, cómo agregar un tema y los comandos. Verificar siguiendo esos pasos con una copia de un tema, en desarrollo y con `npm run build` y `npm start`

## 4. Tema Tradicional

- [x] 4.1 Dibujar una muestra con J, Q, K y comodín, y mostrarla para su aprobación. Verificar que la persona la aprueba
- [x] 4.2 Completar las 54 cartas. Verificar en una hoja, a tamaño normal y a 40 px, que las 12 figuras se distinguen y las esquinas se leen

## 5. Tema Gatos

- [x] 5.1 Dibujar una muestra con J, Q, K y comodín, y mostrarla para su aprobación. Verificar que la persona la aprueba
- [x] 5.2 Completar las 54 cartas. Verificar en una hoja, a tamaño normal y a 40 px, que cada gato se distingue y las esquinas se leen

## 6. Tema Cyberpunk

- [x] 6.1 Dibujar una muestra con J, Q, K y comodín, y mostrarla para su aprobación. Verificar que la persona la aprueba
- [x] 6.2 Completar las 54 cartas. Verificar en una hoja, a tamaño normal y a 40 px, que cada figura se distingue, las esquinas se leen y las cartas superpuestas no se confunden

- [x] 6.3 Reemplazar los arcanos por pajes, reinas y reyes, con un color por pinta en figuras, números y esquinas. Verificar en una hoja, a tamaño normal y a 40 px, que las pintas se distinguen y que los otros temas no cambian

## 7. Comprobación final

- [x] 7.1 Agregar una prueba que revise que los cuatro temas incluidos están completos y en el orden esperado. Verificar que `npm run cartas` informa 223 imágenes
- [x] 7.2 Jugar una ronda con cada tema entre dos navegadores, con revancha en uno de ellos. Verificar que ambos ven el mismo tema en la mano, la mesa, las animaciones y el resumen
- [x] 7.3 Ejecutar `npm test` y `npm run build`, y verificar que terminan sin errores
