// Ingreso con Google: validación de la sesión, herencia del invitado y respuestas del servidor.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { generateKeyPairSync, sign } from 'node:crypto';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import { createClient } from '@supabase/supabase-js';
import { WebSocket } from 'ws';
import { configCuentas, crearValidador, SesionNoValida } from '../server/cuentas.ts';
import { enMemoria } from '../server/datos.ts';
import { identificar } from '../server/identidad.ts';
import type { Contexto, Identidad } from '../server/identidad.ts';

const CUENTA = '11111111-1111-4111-8111-111111111111';
const OTRA = '22222222-2222-4222-8222-222222222222';

// ---------- Supabase de mentira: solo publica las llaves con que firma ----------
const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
const b64 = (x: unknown) => Buffer.from(JSON.stringify(x)).toString('base64url');
function firmar(datos: Record<string, unknown> = {}) {
  const cuerpo = `${b64({ alg: 'ES256', kid: 'k1', typ: 'JWT' })}.${b64({
    sub: CUENTA, role: 'authenticated', exp: Math.floor(Date.now() / 1000) + 600,
    app_metadata: { provider: 'google', providers: ['google'] }, user_metadata: { full_name: 'Ana Pérez', avatar_url: 'https://lh3.googleusercontent.com/a/x=s96-c' }, ...datos,
  })}`;
  return `${cuerpo}.${sign('sha256', Buffer.from(cuerpo), { key: privateKey, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
let caido = false;
const supabase = createServer((req, res) => {
  const llaves = req.url!.includes('jwks.json') && !caido;
  res.writeHead(llaves ? 200 : 500, { 'content-type': 'application/json' });
  res.end(JSON.stringify(llaves ? { keys: [{ ...publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'ES256', use: 'sig', key_ops: ['verify'] }] } : { message: 'caído' }));
});
let url: string;
const servidores: ChildProcess[] = [];
before(async () => {
  await new Promise<void>((ok) => supabase.listen(0, ok));
  url = `http://127.0.0.1:${(supabase.address() as AddressInfo).port}`;
});
after(() => {
  servidores.forEach((s) => s.kill());
  supabase.closeAllConnections();
  supabase.close();
});
const validador = (donde = url) => crearValidador(createClient(donde, 'publica', { auth: { persistSession: false, autoRefreshToken: false } }).auth);

test('sesión: acepta la de Google y rechaza las demás', async () => {
  const validar = validador();
  assert.deepEqual(await validar(firmar()), { id: CUENTA, nombre: 'Ana Pérez', foto: 'https://lh3.googleusercontent.com/a/x=s96-c' });
  const [c, , f] = firmar().split('.');
  const malas = {
    vencida: firmar({ exp: 1000 }),
    'otro proveedor': firmar({ app_metadata: { provider: 'email', providers: ['email'] }, user_metadata: { providers: ['google'] } }),
    'otro rol': firmar({ role: 'anon' }),
    alterada: `${c}.${b64({ sub: OTRA, role: 'authenticated', exp: 9e9, app_metadata: { providers: ['google'] } })}.${f}`,
    basura: 'a.b.c', vacía: '',
  };
  for (const [caso, token] of Object.entries(malas)) await assert.rejects(validar(token), SesionNoValida, caso);
});

test('sesión: una falla de Supabase no se confunde con una sesión no válida', async () => {
  caido = true;
  try {
    // otra dirección: las llaves quedan en caché por servidor
    await assert.rejects(validador(url.replace('127.0.0.1', 'localhost'))(firmar()), (e) => !(e instanceof SesionNoValida));
  } finally {
    caido = false;
  }
});

test('configuración: exige las tres variables y nunca entrega una llave secreta', () => {
  const todo = { SUPABASE_URL: 'https://x.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_a', SUPABASE_SECRET_KEY: 'sb_secret_b' };
  assert.deepEqual(configCuentas(todo), { url: 'https://x.supabase.co', clave: 'sb_publishable_a' });
  for (const falta of Object.keys(todo)) assert.equal(configCuentas({ ...todo, [falta]: '' }), null, falta);
  for (const mala of ['sb_secret_otra', `${b64({ alg: 'HS256' })}.${b64({ role: 'service_role' })}.x`]) {
    assert.equal(configCuentas({ ...todo, SUPABASE_PUBLISHABLE_KEY: mala }), null);
  }
});

// ---------- Identidad ----------
function escenario() {
  const datos = enMemoria();
  const enSala = new Set<string>();
  const hashes = new Map<string, string | null>();
  const ctx: Contexto = {
    datos,
    validar: async (t) => ({ id: t, nombre: '  Ana María\nPérez de la Fuente ', foto: null }), // el token es el id de la cuenta
    hashEnMemoria: (id) => hashes.get(id),
    estaEnSala: (id) => enSala.has(id),
    olvidarClave: (id) => void (hashes.has(id) && hashes.set(id, null)),
  };
  const entrar = async (m: Omit<Parameters<typeof identificar>[0], 't'>) => (await identificar({ t: 'hola', ...m }, ctx)) as Identidad;
  const jugar = (id: string) => datos.guardarPartida({
    id: crypto.randomUUID(), codigo: 'ABCDE', config: {}, empezada_en: '', rondas: [],
    jugadores: [{ jugador_id: id, asiento: 0, puntos: 0, rondas_ganadas: 1, gano: true, abandono: false }],
  });
  return { datos, enSala, hashes, ctx, entrar, jugar };
}

test('cuenta nueva: parte con el nombre de Google y es la misma en todas partes', async () => {
  const { entrar } = escenario();
  const a = await entrar({ acceso: CUENTA });
  assert.equal(a.nombre, 'Ana María Pérez de l');
  assert.equal(a.token, undefined);
  assert.equal((await entrar({ acceso: CUENTA, nombre: 'Anita' })).id, a.id);
  assert.equal((await entrar({ acceso: CUENTA })).nombre, 'Anita');
  assert.notEqual((await entrar({ acceso: OTRA })).id, a.id);
  await assert.rejects(entrar({ acceso: CUENTA, nombre: ' ' }), /Escribe un nombre/);
});

test('dos primeros ingresos simultáneos terminan en el mismo jugador', async () => {
  const { entrar, datos } = escenario();
  const buscar = datos.buscarPorCuenta;
  let veces = 0;
  datos.buscarPorCuenta = async (u) => (veces++ < 2 ? null : buscar.call(datos, u)); // ninguno ve al otro al empezar
  const [a, b] = await Promise.all([entrar({ acceso: CUENTA }), entrar({ acceso: CUENTA })]);
  assert.equal(a.id, b.id);
});

test('herencia: pregunta, y solo vincula si la respuesta es sí', async () => {
  const { entrar, jugar, datos, ctx } = escenario();
  const { id, token } = await entrar({ nombre: 'Beto' });
  await jugar(id);
  assert.deepEqual(await identificar({ t: 'hola', acceso: CUENTA, id, token }, ctx), { preguntar: { nombre: 'Beto', partidas: 1 } });
  assert.equal(await datos.buscarPorCuenta(CUENTA), null, 'preguntar no crea nada');

  const no = await entrar({ acceso: OTRA, id, token, heredar: false });
  assert.notEqual(no.id, id);
  assert.equal(await datos.contarPartidas(no.id), 0);
  assert.equal((await entrar({ nombre: 'Beto', id, token })).id, id, 'el invitado queda aparte');

  const si = await entrar({ acceso: CUENTA, id, token, heredar: true });
  assert.deepEqual([si.id, si.nombre, si.tokenHash], [id, 'Beto', null]);
});

test('herencia: no pregunta sin partidas, con jugador propio ni con una clave falsa', async () => {
  const { entrar, jugar } = escenario();
  const vacio = await entrar({ nombre: 'Caro' });
  const cuenta = await entrar({ acceso: CUENTA, id: vacio.id, token: vacio.token });
  assert.notEqual(cuenta.id, vacio.id);
  await jugar(vacio.id);
  assert.equal((await entrar({ acceso: CUENTA, id: vacio.id, token: vacio.token })).id, cuenta.id);
  assert.notEqual((await entrar({ acceso: OTRA, id: vacio.id, token: 'falsa', heredar: true })).id, vacio.id);
});

test('herencia: se rechaza si el invitado está en una sala', async () => {
  const { entrar, jugar, enSala, datos } = escenario();
  const { id, token } = await entrar({ nombre: 'Dani' });
  await jugar(id);
  enSala.add(id);
  await assert.rejects(entrar({ acceso: CUENTA, id, token, heredar: true }), /está en una sala/);
  assert.equal((await datos.buscarJugador(id))!.usuario_id, null);
});

test('la clave de un invitado heredado deja de servir, también si seguía en memoria', async () => {
  for (const enMemoria of [false, true]) {
    const { entrar, hashes } = escenario();
    const { id, token, tokenHash } = await entrar({ nombre: 'Eli' });
    if (enMemoria) hashes.set(id, tokenHash);
    await entrar({ acceso: CUENTA, id, token, heredar: true });
    assert.notEqual((await entrar({ nombre: 'Eli', id, token })).id, id);
    assert.notEqual((await entrar({ acceso: OTRA, id, token, heredar: true })).id, id, 'otra cuenta no la puede tomar');
  }
});

// ---------- Servidor real ----------
async function levantar(PORT: string, extra: Record<string, string>) {
  const s = spawn(process.execPath, ['server/index.ts'], { env: { PATH: process.env.PATH, PORT, ...extra }, stdio: ['ignore', 'pipe', 'ignore'] });
  servidores.push(s);
  await new Promise<void>((ok) => s.stdout!.on('data', (d) => String(d).includes('escuchando') && ok()));
  return `localhost:${PORT}`;
}
const cierreDe = (donde: string, acceso: string) => new Promise<number>((ok) => {
  const ws = new WebSocket(`ws://${donde}/ws`);
  ws.on('open', () => ws.send(JSON.stringify({ t: 'hola', acceso })));
  ws.on('close', ok);
});

test('servidor: configuración pública y códigos de cierre', async () => {
  const con = await levantar('3918', { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_a', SUPABASE_SECRET_KEY: 'sb_secret_b' });
  const texto = await (await fetch(`http://${con}/api/config`)).text();
  assert.deepEqual(JSON.parse(texto), { cuentas: { url, clave: 'sb_publishable_a' } });
  assert.ok(!texto.includes('sb_secret'));
  assert.equal(await cierreDe(con, 'a.b.c'), 4003);
  assert.equal(await cierreDe(con, firmar({ exp: 1000 })), 4003);
  assert.equal(await cierreDe(con, firmar()), 1011, 'sesión válida, pero la base de datos no responde');

  const sin = await levantar('3919', {});
  assert.deepEqual(await (await fetch(`http://${sin}/api/config`)).json(), { cuentas: null });
  assert.equal(await cierreDe(sin, firmar()), 4003);
});
