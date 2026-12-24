# Tasks

## 1. Color nuevo

- [x] 1.1 Agregar `rosado` al final de `COLORES` en `shared/tipos.ts`, con los tonos del diseño. Verificar en `tests/reglas.test.ts` que una configuración con rosado es válida, que repetirlo se rechaza y que los colores iniciales no cambian
- [x] 1.2 Ejecutar `npm run cartas`. Verificar que informa 224 imágenes y que git solo muestra `public/reversos/rosado.svg` como cambio en `public/`
- [x] 1.3 Agregar en `tests/temas.test.ts` una prueba de que cada color de `COLORES` tiene su imagen en `public/reversos`, y verificar que pasa

## 2. Pantalla para crear la partida

- [x] 2.1 En `src/estilos.css`, poner el nombre de la baraja sobre sus colores en pantallas de hasta 760 px. Verificar en el navegador, con 4 barajas y a 320 px, que cada opción mide al menos 24 px y que la página no se desplaza hacia los lados. Revisar también a 390 px y en escritorio

## 3. Comprobación final

- [x] 3.1 Jugar en el navegador con una baraja rosada y otra roja. Verificar que los reversos se ven y se distinguen en la espera, el mazo, las manos de los rivales y las cartas en movimiento
- [x] 3.2 Ejecutar `npm test` y `npm run build`, y verificar que ambos terminan sin errores
