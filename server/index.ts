// Servidor del juego: WebSocket en /ws, ranking en /api/ranking y la web compilada (dist).
import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import sirv from 'sirv';
import { WebSocketServer } from 'ws';
import type { WebSocket } from 'ws';
import { ErrorJuego } from '../shared/partida.ts';
import type { FilaRanking, MensajeCliente, MensajeServidor } from '../shared/tipos.ts';
import { abrirDatos } from './datos.ts';
import { Salas } from './salas.ts';
import type { Sesion } from './salas.ts';

const PUERTO = Number(process.env.PORT) || 3001;
const datos = abrirDatos();
const salas = new Salas(datos);

// ---------- HTTP ----------
const dist = fileURLToPath(new URL('../dist', import.meta.url));
const estaticos = existsSync(dist) ? sirv(dist, { single: true, gzip: true }) : null;

let cache: { filas: FilaRanking[]; hasta: number } | null = null;

const http = createServer(async (req, res) => {
  const ruta = (req.url ?? '/').split('?')[0];
  const json = (estado: number, cuerpo: unknown) => {
    res.writeHead(estado, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    res.end(JSON.stringify(cuerpo));
  };
  if (ruta === '/api/salud') return json(200, { ok: true });
  if (ruta === '/api/ranking') {
    try {
      if (!cache || cache.hasta < Date.now()) cache = { filas: await datos.ranking(), hasta: Date.now() + 5000 };
      return json(200, cache.filas);
    } catch (e) {
      console.error('No se pudo leer el ranking:', e);
      return json(503, { error: 'El ranking no está disponible en este momento.' });
    }
  }
  if (estaticos) return estaticos(req, res, () => json(404, { error: 'No encontrado' }));
  json(404, { error: 'Falta compilar la web: npm run build' });
});

// ---------- Sesiones de invitados ----------
const hash = (t: string) => createHash('sha256').update(t).digest('hex');
const iguales = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const sesiones = new Map<string, Sesion & { tokenHash: string; ws: WebSocket | null }>();

const limpiarNombre = (n: unknown) =>
  [...String(n ?? '').replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, 20).join('').trim();

async function identificar(m: Extract<MensajeCliente, { t: 'hola' }>) {
  const nombre = limpiarNombre(m.nombre);
  if (!nombre) throw new ErrorJuego('Escribe un nombre para jugar.');
  if (typeof m.id === 'string' && typeof m.token === 'string' && UUID.test(m.id)) {
    const previo = sesiones.get(m.id)?.tokenHash ?? (await datos.buscarJugador(m.id))?.token_hash;
    if (previo && iguales(previo, hash(m.token))) {
      await datos.guardarJugador({ id: m.id, nombre, token_hash: previo });
      return { id: m.id, token: m.token, nombre };
    }
  }
  const nuevo = { id: randomUUID() as string, token: randomBytes(32).toString('base64url'), nombre };
  await datos.guardarJugador({ id: nuevo.id, nombre, token_hash: hash(nuevo.token) });
  return nuevo;
}

// ---------- WebSocket ----------
const wss = new WebSocketServer({ server: http, path: '/ws', maxPayload: 8 * 1024 });
const vivos = new WeakSet<WebSocket>();

wss.on('connection', (ws) => {
  let sesion: ReturnType<typeof sesiones.get>;
  let identificando = false;
  let cupo = 30; // mensajes disponibles; se recuperan 10 por segundo
  let ultimo = Date.now();
  const enviar = (m: MensajeServidor) => {
    if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(m));
  };

  vivos.add(ws);
  ws.on('pong', () => vivos.add(ws));
  ws.on('error', () => ws.terminate());

  ws.on('message', async (crudo) => {
    const ahora = Date.now();
    cupo = Math.min(30, cupo + (ahora - ultimo) / 100);
    ultimo = ahora;
    if (--cupo < 0) return ws.close(4008, 'Demasiados mensajes');

    try {
      let m: MensajeCliente;
      try {
        m = JSON.parse(String(crudo));
      } catch {
        throw new ErrorJuego('Mensaje no válido.');
      }
      if (!m || typeof m !== 'object') throw new ErrorJuego('Mensaje no válido.');

      if (m.t === 'hola') {
        if (sesion || identificando) return;
        identificando = true;
        try {
          const { id, token, nombre } = await identificar(m);
          if (ws.readyState !== ws.OPEN) return;
          const s = sesiones.get(id) ?? { id, nombre, tokenHash: hash(token), enviar: null, ws: null };
          const anterior = s.ws;
          s.nombre = nombre;
          s.ws = ws;
          s.enviar = enviar;
          sesiones.set(id, s);
          sesion = s;
          anterior?.close(4001, 'Abierto en otra pestaña');
          enviar({ t: 'sesion', id, token, nombre });
          salas.conectar(s);
        } finally {
          identificando = false;
        }
        return;
      }
      if (!sesion || sesion.ws !== ws) throw new ErrorJuego('Primero escribe tu nombre.');
      salas.recibir(sesion, m);
    } catch (e) {
      if (e instanceof ErrorJuego) return enviar({ t: 'error', mensaje: e.message });
      console.error(e);
      enviar({ t: 'error', mensaje: 'Algo falló en el servidor. Inténtalo de nuevo.' });
    }
  });

  ws.on('close', () => {
    if (!sesion || sesion.ws !== ws) return;
    sesion.ws = null;
    sesion.enviar = null;
    salas.desconectar(sesion);
  });
});

// Detecta conexiones caídas y olvida a quienes ya no juegan.
setInterval(() => {
  for (const ws of wss.clients) {
    if (!vivos.has(ws)) ws.terminate();
    else {
      vivos.delete(ws);
      ws.ping();
    }
  }
  for (const [id, s] of sesiones) if (!s.ws && !salas.estaEnSala(id)) sesiones.delete(id);
}, 20_000).unref();

http.listen(PUERTO, () => console.log(`Carioca escuchando en http://localhost:${PUERTO}`));

for (const señal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(señal, () => {
    for (const ws of wss.clients) ws.close(1001);
    http.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
  });
}
