// Servidor del juego: WebSocket en /ws, ranking en /api/ranking y la web compilada (dist).
import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';
import sirv from 'sirv';
import { WebSocketServer } from 'ws';
import type { WebSocket } from 'ws';
import { ErrorJuego } from '../shared/partida.ts';
import { CIERRE } from '../shared/tipos.ts';
import type { FilaRanking, MensajeCliente, MensajeServidor } from '../shared/tipos.ts';
import { configCuentas, crearValidador, SesionNoValida } from './cuentas.ts';
import { abrirDatos } from './datos.ts';
import { atenderPerfil } from './perfil.ts';
import { identificar } from './identidad.ts';
import type { Contexto } from './identidad.ts';
import type { ContextoPerfil } from './perfil.ts';
import { abrirTemas } from './temas.ts';
import { Salas } from './salas.ts';
import type { Sesion } from './salas.ts';

const PUERTO = Number(process.env.PORT) || 3001;
const datos = abrirDatos();
const cuentas = configCuentas(process.env);
const dist = fileURLToPath(new URL('../dist', import.meta.url));
// CARPETA_TEMAS se usa en desarrollo, donde la web no está compilada
const temas = abrirTemas(process.env.CARPETA_TEMAS || `${dist}/temas`, !!process.env.CARPETA_TEMAS);
const salas = new Salas(datos, () => temas().map((t) => t.id));

// ---------- HTTP ----------
const estaticos = existsSync(dist) ? sirv(dist, { single: true, gzip: true }) : null;

let cache: { filas: FilaRanking[]; hasta: number } | null = null;

const http = createServer(async (req, res) => {
  const ruta = (req.url ?? '/').split('?')[0];
  const json = (estado: number, cuerpo: unknown) => {
    res.writeHead(estado, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    res.end(JSON.stringify(cuerpo));
  };
  if (ruta === '/api/salud') return json(200, { ok: true });
  if (ruta === '/api/perfil' || ruta.startsWith('/api/perfil/')) return atenderPerfil(req, res, ruta, contextoPerfil);
  if (ruta === '/api/config') return json(200, { cuentas });
  if (ruta === '/api/temas') return json(200, temas());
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

// ---------- Sesiones ----------
const sesiones = new Map<string, Sesion & { tokenHash: string | null; ws: WebSocket | null }>();
const contexto: Contexto = {
  datos,
  validar: cuentas && crearValidador(createClient(cuentas.url, cuentas.clave, { auth: { persistSession: false, autoRefreshToken: false } }).auth),
  hashEnMemoria: (id) => sesiones.get(id)?.tokenHash,
  estaEnSala: (id) => salas.estaEnSala(id),
  olvidarClave(id) {
    const s = sesiones.get(id);
    if (s) s.tokenHash = null;
  },
};
const contextoPerfil: ContextoPerfil = {
  datos,
  validar: contexto.validar,
  estaEnSala: contexto.estaEnSala,
  alCambiar(j) {
    cache = null; // el ranking podría apuntar a una foto ya borrada
    const s = sesiones.get(j.id);
    if (s) Object.assign(s, { nombre: j.nombre, foto: datos.urlFoto(j.foto), porConfirmar: !j.perfil_confirmado });
  },
};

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
    if (--cupo < 0) return ws.close(CIERRE.demasiados, 'Demasiados mensajes');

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
          const quien = await identificar(m, contexto);
          if (ws.readyState !== ws.OPEN) return;
          if ('preguntar' in quien) return enviar({ t: 'heredar', ...quien.preguntar });
          const { id, token, nombre, tokenHash, foto, porConfirmar } = quien;
          const s = sesiones.get(id) ?? { id, nombre, tokenHash, enviar: null, ws: null };
          // una cuenta heredó a este invitado mientras se identificaba
          if (tokenHash && !s.tokenHash) throw new ErrorJuego('Este invitado ahora pertenece a una cuenta.');
          const anterior = s.ws;
          Object.assign(s, { nombre, foto, porConfirmar });
          s.ws = ws;
          s.enviar = enviar;
          sesiones.set(id, s);
          sesion = s;
          anterior?.close(CIERRE.reemplazada, 'Abierto en otro lugar');
          enviar({ t: 'sesion', id, token, nombre, foto, porConfirmar });
          salas.conectar(s);
        } catch (e) {
          // con una cuenta, la web distingue entre volver a entrar y reintentar
          if (m.acceso === undefined || e instanceof ErrorJuego) throw e;
          if (e instanceof SesionNoValida) return ws.close(CIERRE.sesionNoValida, 'Sesión no válida');
          console.error('No se pudo comprobar la cuenta:', e);
          ws.close(CIERRE.fallaTemporal, 'Falla temporal');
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
