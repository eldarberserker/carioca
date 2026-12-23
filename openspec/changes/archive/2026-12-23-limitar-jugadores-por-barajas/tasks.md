# Tasks

## 1. Regla del máximo

- [x] 1.1 Cambiar `maxJugadores` en `shared/reglas.ts` a 2 jugadores por baraja, sin depender de las cartas, y actualizar su comentario. Verificar en `tests/reglas.test.ts` que devuelve 4, 6 y 8 con 2, 3 y 4 barajas, para 12 y 16 cartas
- [x] 1.2 Ajustar las simulaciones de `tests/reglas.test.ts` al nuevo máximo de cada combinación de cartas y barajas, y verificar que todas terminan
- [x] 1.3 Agregar en `tests/servidor.test.ts` el caso de una sala con 2 barajas y 3 bots, y verificar que una segunda persona recibe "La sala está llena"
- [x] 1.4 Actualizar el máximo de jugadores en "Reglas implementadas" del `README.md` y verificar que coincide con la spec

## 2. Pantalla para crear la partida

- [x] 2.1 En `src/Crear.tsx`, avisar que la mesa está completa cuando los bots y quien crea llenan el cupo, y mantener la nota actual cuando queda lugar. Verificar en el navegador con 2 barajas y 3 bots, y con 3 barajas y 3 bots

## 3. Comprobación final

- [x] 3.1 Ejecutar `npm test` y `npm run build`, y verificar que ambos terminan sin errores
