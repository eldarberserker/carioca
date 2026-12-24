# Carioca

Carioca en línea para 2 a 8 jugadores, en tiempo real. React + Vite en la web, Node + WebSocket en el servidor y Supabase para jugadores, partidas y ranking.

## Desarrollo

Necesita Node 24 o superior.

```bash
npm install
npm run dev
```

Abre http://localhost:5173. Para probar con dos jugadores en el mismo equipo usa una ventana de incógnito: cada navegador recuerda a un invitado.

| Comando | Qué hace |
| --- | --- |
| `npm test` | Reglas, partidas simuladas, servidor WebSocket, temas, stickers, cuentas, perfil y SQL |
| `npm run cartas` | Vuelve a dibujar los temas incluidos en `public/temas` y los reversos en `public/reversos` |
| `npm run stickers` | Vuelve a dibujar los stickers en `public/stickers`. Necesita `rsvg-convert` y `ffmpeg` |
| `npm run build` y `npm start` | Compila la web y la sirve junto con el juego |

## Temas de cartas

Quien crea la partida elige el diseño de las cartas. Cada carpeta de `public/temas/` es un tema, y basta con agregar una para que aparezca entre las opciones:

```
public/temas/mi-tema/
  P1.svg … P13.svg     picas, de as (1) a K (13)
  C1.svg … C13.svg     corazones
  D1.svg … D13.svg     diamantes
  T1.svg … T13.svg     tréboles
  comodin-1.svg, comodin-2.svg
  tema.json            opcional: { "nombre": "Mi tema" }
```

- El nombre de la carpeta solo puede tener minúsculas sin tilde, números y guiones. Sin `tema.json`, el tema se llama como su carpeta.
- Las cartas son SVG de proporción 5:7 (las incluidas miden 250 × 350). Los reversos son comunes a todos los temas.
- Si falta una carta, el tema no se ofrece y el servidor avisa cuál es.
- Con `npm run dev`, recarga la página para verlo. En producción, vuelve a compilar y reinicia el servidor.

`npm run cartas` no toca los temas agregados a mano.

## Stickers

En una sala se pueden enviar stickers animados en cualquier momento, uno cada 2 segundos por jugador. Para agregar uno:

1. Dibújalo en `scripts/stickers.ts`: una función que recibe `t`, de 0 a 1, y termina donde empieza.
2. Súmalo a la lista de `shared/stickers.ts`, con el mismo identificador.
3. Ejecuta `npm run stickers`, que escribe un GIF y una imagen fija para quien pide reducir el movimiento. Cada GIF puede pesar hasta 120 KB.

Los archivos ya vienen en el repositorio: `rsvg-convert` y `ffmpeg` no hacen falta para jugar ni para publicar.

## Supabase

1. En **SQL Editor**, ejecuta los archivos de `supabase/migrations/` completos y en orden. Se pueden repetir sin perder datos.
2. En **Project Settings → API Keys**, copia la llave secreta (`sb_secret_...`) en `SUPABASE_SECRET_KEY` del archivo `.env`.
3. Reinicia el servidor. Debe mostrar `Datos: Supabase`.

Sin la llave el juego funciona igual, pero los datos viven en memoria. La llave secreta solo la usa el servidor; las tablas están cerradas para la llave pública.

### Ingreso con Google

Es opcional: siempre se puede jugar como invitado. El botón aparece cuando el servidor tiene `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` y `SUPABASE_SECRET_KEY`.

1. Ejecuta todas las migraciones, en orden, antes de publicar: el servidor las necesita también para los invitados. `0003_perfil.sql` crea además el espacio `fotos` en Storage.
2. En **Authentication → Providers**, activa Google con el ID y el secreto de cliente de Google Cloud. En Google Cloud, la dirección de retorno es `https://TU_PROYECTO.supabase.co/auth/v1/callback`. El juego no necesita el archivo `client_secret_*.json`.
3. En **Authentication → URL Configuration**, agrega `http://localhost:5173/` y la dirección de producción, con la barra final.
4. Copia la llave pública (`sb_publishable_...`) en `SUPABASE_PUBLISHABLE_KEY` y reinicia el servidor.

Solo se aceptan cuentas de Google, aunque el proyecto permita registrarse con correo.

Quien entra confirma su nombre y su foto antes de jugar, y los cambia desde **Editar perfil**. Las fotos se guardan en Storage con un nombre al azar y se pueden leer con su dirección. Para quitar una inapropiada, borra el archivo en **Storage → fotos**: se mostrará la inicial del jugador.

## Producción

```bash
docker build -t carioca .
docker run -p 3001:3001 -e SUPABASE_URL=... -e SUPABASE_SECRET_KEY=... -e SUPABASE_PUBLISHABLE_KEY=... carioca
```

El proxy (nginx, Caddy, Traefik) debe permitir WebSocket en `/ws`. En nginx:

```nginx
location / {
  proxy_pass http://127.0.0.1:3001;
  proxy_http_version 1.1;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection "upgrade";
  proxy_set_header Host $host;
}
```

Las partidas en curso viven en la memoria de un solo proceso: no uses varias réplicas, y ten en cuenta que reiniciar el servidor las corta. Las partidas terminadas quedan en Supabase.

## Reglas implementadas

- Trío: 3 cartas del mismo número. Escala: 4 cartas seguidas de la misma pinta, y puede dar la vuelta (Q, K, A, 2). Escala real: A a K de la misma pinta.
- Una escala en la mesa llega como máximo a 13 cartas, una de cada número. Cuando está completa no acepta más cartas, ni siquiera un comodín: después de A, 2 … Q, K no puede ir otro A.
- Máximo un comodín por grupo, también al agregar cartas. Un comodín puesto en la mesa no se puede recuperar.
- Hay 2 comodines por baraja (54 cartas).
- Al bajarse se ponen exactamente las cartas de la figura. Se agregan cartas a los grupos propios o ajenos desde el turno siguiente.
- Quien queda sin cartas gana la ronda; el resto suma lo que le quedó: comodín 30, as 20, J/Q/K 10, los demás su número. Gana la partida quien suma menos. En un empate gana quien cerró más rondas.
- Si todos se bajaron y ninguna carta restante calza en la mesa, la ronda termina sin ganador y todos suman lo que tienen en la mano.
- Si se acaba el mazo, se baraja el descarte y su carta superior queda a la vista.
- Si a alguien se le corta la conexión en su turno, a los 45 segundos el servidor toma del mazo y descarta esa carta. Puede volver cuando quiera.
- Se pueden sumar 1, 2 o 3 bots al crear la partida. Juegan solo con lo que vería una persona en su lugar.
- Cada partida parte con 0 puntos. El ranking cuenta partidas ganadas, y solo las que jugaron al menos dos personas.
- Máximo de jugadores, contando los bots: 4 con 2 barajas, 6 con 3 y 8 con 4.

## Estructura

- `shared/`: tipos, reglas y motor de la partida
- `server/`: WebSocket, salas y acceso a Supabase
- `src/`: interfaz
- `public/temas/`: un diseño de cartas por carpeta
- `public/stickers/`, `scripts/generar-stickers.ts` y `scripts/stickers.ts`: stickers animados y el código que los dibuja
- `scripts/generar-cartas.ts`, `scripts/dibujo.ts` y `scripts/temas/`: dibujan en SVG los temas incluidos (ilustraciones originales)
- `supabase/`: migraciones y `config.toml`
- `openspec/`: specs de lo que hace el juego hoy y cambios propuestos

## Cambios con OpenSpec

`openspec/specs/` describe el comportamiento actual. Para cambiarlo, primero se propone y después se programa. Necesita la CLI:

```bash
npm install -g @fission-ai/openspec
```

Desde Claude Code o Copilot en VS Code: `/openspec-propose "tu idea"`, luego `/openspec-apply-change` y, al terminar, `/openspec-archive-change`. Las skills están en `.agents/skills`, y `.claude/skills` las enlaza. `openspec validate --all --strict` revisa el formato.
