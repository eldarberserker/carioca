import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { enMemoria } from '../server/datos.ts';
import { Salas } from '../server/salas.ts';
import type { Sesion } from '../server/salas.ts';
import { STICKERS } from '../shared/stickers.ts';
import { CONFIG_INICIAL } from '../shared/tipos.ts';
import type { Config, MensajeCliente, MensajeServidor, VistaSala } from '../shared/tipos.ts';

test('archivos: cada sticker tiene un GIF en bucle y liviano, y una imagen fija', () => {
  assert.equal(STICKERS.length, 15);
  assert.equal(new Set(STICKERS.map((s) => s.id)).size, 15);
  for (const { id } of STICKERS) {
    const leer = (ext: string) => readFileSync(new URL(`../public/stickers/${id}.${ext}`, import.meta.url));
    const gif = leer('gif'), png = leer('png');
    assert.equal(gif.toString('latin1', 0, 6), 'GIF89a', id);
    assert.deepEqual([gif.readUInt16LE(6), gif.readUInt16LE(8)], [200, 200], id);
    assert.ok(gif.includes('NETSCAPE2.0'), `${id} no se repite`);
    assert.ok(gif.length <= 120 * 1024, `${id} pesa ${gif.length}`);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [200, 200], id);
  }
});

function mesa(ids: string[], config: Partial<Config> = {}) {
  const salas = new Salas(enMemoria(), () => [CONFIG_INICIAL.tema]);
  const recibidos: Record<string, MensajeServidor[]> = {};
  const sesiones: Record<string, Sesion> = {};
  const entrar = (id: string) => {
    recibidos[id] = [];
    sesiones[id] = { id, nombre: id, enviar: (m) => void recibidos[id].push(m) };
  };
  const hacer = (id: string, m: Exclude<MensajeCliente, { t: 'hola' }>) => salas.recibir(sesiones[id], m);
  const sala = (id: string) => (recibidos[id].filter((m) => m.t === 'sala').at(-1) as { sala: VistaSala }).sala;
  const stickers = (id: string) => recibidos[id].filter((m) => m.t === 'sticker');
  ids.forEach(entrar);
  hacer(ids[0], { t: 'crear', config: { ...CONFIG_INICIAL, ...config } });
  for (const id of ids.slice(1)) hacer(id, { t: 'unirse', codigo: sala(ids[0]).codigo });
  return { salas, recibidos, sesiones, entrar, hacer, sala, stickers };
}

test('envío: llega a toda la sala y a nadie más, sin ser una jugada', (t) => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: 1e12 });
  const m = mesa(['ana', 'beto']);
  m.entrar('otra');
  m.hacer('otra', { t: 'crear', config: CONFIG_INICIAL });
  m.hacer('ana', { t: 'sticker', sticker: 'hola' });
  m.hacer('ana', { t: 'iniciar' });
  const antes = structuredClone(m.sala('beto'));
  const fuera = antes.juego!.turno === 'ana' ? 'beto' : 'ana';
  t.mock.timers.tick(2000);
  m.hacer(fuera, { t: 'sticker', sticker: 'risa' });
  const esperado = [{ t: 'sticker', jugador: 'ana', sticker: 'hola' }, { t: 'sticker', jugador: fuera, sticker: 'risa' }];
  assert.deepEqual(m.stickers('ana'), esperado);
  assert.deepEqual(m.stickers('beto'), esperado);
  assert.deepEqual(m.stickers('otra'), []);
  // la sala no se vuelve a enviar, y la siguiente vista no trae rastros del sticker
  assert.equal(m.recibidos.beto.at(-1)!.t, 'sticker');
  m.salas.conectar(m.sesiones.beto);
  assert.deepEqual(m.sala('beto'), antes);
  assert.equal(m.stickers('beto').length, 2);
});

test('validación: sticker desconocido, fuera de una sala y pausa entre envíos', (t) => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: 1e12 });
  const m = mesa(['ana', 'beto']);
  for (const sticker of ['nada', '', 'toString', '__proto__', '../hola', 3, null, undefined, ['hola'], {}]) {
    assert.throws(() => m.hacer('ana', { t: 'sticker', sticker: sticker as string }), /no existe/);
  }
  m.entrar('sola');
  assert.throws(() => m.hacer('sola', { t: 'sticker', sticker: 'hola' }), /ninguna sala/);
  assert.deepEqual(m.stickers('beto'), []);

  m.hacer('ana', { t: 'sticker', sticker: 'hola' }); // los rechazados no gastan la pausa
  t.mock.timers.tick(1999);
  assert.throws(() => m.hacer('ana', { t: 'sticker', sticker: 'ups' }), /Espera un momento/);
  m.hacer('beto', { t: 'sticker', sticker: 'gracias' }); // la pausa es de cada jugador
  t.mock.timers.tick(1);
  m.hacer('ana', { t: 'sticker', sticker: 'ups' });
  assert.deepEqual(m.stickers('beto').map((x) => x.t === 'sticker' && x.sticker), ['hola', 'gracias', 'ups']);
});

test('los stickers no postergan el turno de un jugador desconectado', (t) => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: 1e12 });
  const m = mesa(['ana', 'beto']);
  m.hacer('ana', { t: 'iniciar' });
  const ausente = m.sala('ana').juego!.turno;
  const queda = ausente === 'ana' ? 'beto' : 'ana';
  m.sesiones[ausente].enviar = null;
  m.salas.desconectar(m.sesiones[ausente]);
  for (let s = 0; s < 44; s += 4) {
    m.hacer(queda, { t: 'sticker', sticker: 'apurate' });
    t.mock.timers.tick(4000);
  }
  assert.equal(m.sala(queda).juego!.turno, ausente);
  t.mock.timers.tick(1000); // 45 segundos en total
  assert.equal(m.sala(queda).juego!.turno, queda);
});
