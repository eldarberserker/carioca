// Levanta el servidor real y juega por WebSocket con dos clientes.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { after, before, test } from 'node:test';
import { WebSocket } from 'ws';
import { CONFIG_INICIAL, TEMA_POR_DEFECTO } from '../shared/tipos.ts';
import type { MensajeCliente, MensajeServidor, TemaCartas, VistaSala } from '../shared/tipos.ts';

const PORT = '3917';
let servidor: ReturnType<typeof spawn>;

before(async () => {
  servidor = spawn(process.execPath, ['server/index.ts'], {
    env: { PATH: process.env.PATH, PORT, CARPETA_TEMAS: 'public/temas', ESPERA_DESCONECTADO_MS: '150', ESPERA_BOT_MS: '1' }, stdio: ['ignore', 'pipe', 'inherit'],
  });
  await new Promise<void>((ok) => servidor.stdout!.on('data', (d) => String(d).includes('escuchando') && ok()));
});
after(() => void servidor.kill());

class Cliente {
  ws = new WebSocket(`ws://localhost:${PORT}/ws`);
  recibidos: MensajeServidor[] = [];
  cambio = () => {};
  codigoCierre = 0;
  constructor() {
    this.ws.on('message', (d) => { this.recibidos.push(JSON.parse(String(d))); this.cambio(); });
    this.ws.on('close', (c) => { this.codigoCierre = c; this.cambio(); });
  }
  enviar(m: MensajeCliente) { this.ws.send(JSON.stringify(m)); }
  get sala(): VistaSala | null {
    return (this.recibidos.filter((m) => m.t === 'sala').at(-1) as { sala: VistaSala } | undefined)?.sala ?? null;
  }
  async hasta<T>(f: () => T | undefined | null | false): Promise<T> {
    const fin = Date.now() + 4000;
    for (;;) {
      const v = f();
      if (v) return v;
      assert.ok(Date.now() < fin, `espera agotada: ${f}`);
      await new Promise<void>((ok) => { this.cambio = ok; setTimeout(ok, 50); });
    }
  }
  async hola(nombre: string, id?: string, token?: string) {
    await new Promise((ok) => (this.ws.readyState === 1 ? ok(0) : this.ws.once('open', ok)));
    this.enviar({ t: 'hola', nombre, id, token });
    return this.hasta(() => this.recibidos.find((m) => m.t === 'sesion'));
  }
}

test('dos jugadores: crear, unirse, jugar, reconectar y abandonar', async () => {
  const a = new Cliente(), b = new Cliente();
  const sa = await a.hola('  Ana\n '), sb = await b.hola('Beto');
  assert.equal(sa.nombre, 'Ana');
  a.enviar({ t: 'crear', config: CONFIG_INICIAL });
  const codigo = (await a.hasta(() => a.sala)).codigo;
  b.enviar({ t: 'unirse', codigo: codigo.toLowerCase() });
  await b.hasta(() => b.sala?.miembros.length === 2);
  b.enviar({ t: 'iniciar' });
  await b.hasta(() => b.recibidos.find((m) => m.t === 'error' && /creó/.test(m.mensaje)));
  a.enviar({ t: 'iniciar' });
  await b.hasta(() => b.sala?.juego);
  assert.equal(b.sala!.juego!.jugadores[0].mano, null);

  // Ana roba del mazo: Beto ve el movimiento pero no la carta
  a.enviar({ t: 'robar', de: 'mazo' });
  await b.hasta(() => b.sala!.juego!.jugadores[0].dorsos.length === 13);
  const carta = (await a.hasta(() => a.sala!.juego!.mano.length === 13 && a.sala!.juego!.mano.at(-1)))!;
  assert.ok(!JSON.stringify(b.recibidos).includes(`"${carta.id}"`));
  a.enviar({ t: 'descartar', carta: carta.id });
  await b.hasta(() => b.sala!.juego!.descarte.tope?.id === carta.id && b.sala!.juego!.turno === sb.id);

  // Beto se cae: el servidor juega por Beto y luego puede volver con su mano
  b.ws.close();
  await a.hasta(() => a.sala!.miembros.some((m) => !m.conectado));
  await a.hasta(() => a.sala!.juego!.turno === sa.id);
  const b2 = new Cliente();
  await b2.hola('Beto', sb.id, sb.token);
  assert.equal((await b2.hasta(() => b2.sala?.juego)).mano.length, 12);

  // Con una clave falsa se obtiene otra identidad, no la de Beto
  const x = new Cliente();
  assert.notEqual((await x.hola('Beto', sb.id, 'falsa')).id, sb.id);
  x.enviar({ t: 'unirse', codigo });
  await x.hasta(() => x.recibidos.find((m) => m.t === 'error' && /ya empezó/.test(m.mensaje)));

  b2.enviar({ t: 'salir' });
  await a.hasta(() => a.sala!.juego!.fase === 'fin');
  assert.deepEqual(a.sala!.juego!.ganadores, [sa.id]);
  for (const c of [a, b2, x]) c.ws.close();
});

test('bots: juegan solos, la sala se cierra al salir y no suman al ranking', async () => {
  const c = new Cliente();
  const yo = await c.hola('Dani');
  c.enviar({ t: 'crear', config: { ...CONFIG_INICIAL, bots: 3 } });
  const sala = await c.hasta(() => c.sala);
  assert.deepEqual(sala.miembros.map((m) => m.bot), [false, true, true, true]);
  c.enviar({ t: 'iniciar' });
  // Dani solo toma y descarta; algún bot termina ganando la ronda
  while ((await c.hasta(() => c.sala?.juego && (c.sala.juego.fase === 'finRonda' || c.sala.juego.turno === yo.id) && c.sala.juego)).fase !== 'finRonda') {
    const antes = c.recibidos.length;
    const j = c.sala!.juego!;
    c.enviar(j.fase === 'robar' ? { t: 'robar', de: 'mazo' } : { t: 'descartar', carta: j.mano.at(-1)!.id });
    await c.hasta(() => c.recibidos.length > antes);
    await new Promise((ok) => setTimeout(ok, 110)); // respeta el límite de mensajes
  }
  assert.notEqual(c.sala!.juego!.historial[0].ganador, yo.id);
  c.enviar({ t: 'siguiente' });
  await c.hasta(() => c.sala?.juego?.ronda === 1);
  c.enviar({ t: 'salir' });
  await c.hasta(() => c.sala === null);
  c.enviar({ t: 'unirse', codigo: sala.codigo });
  await c.hasta(() => c.recibidos.find((m) => m.t === 'error' && /No existe/.test(m.mensaje)));
  c.ws.close();
});

test('los bots ocupan cupo: con 2 barajas y 3 bots no entra nadie más', async () => {
  const a = new Cliente(), b = new Cliente();
  await a.hola('Eli');
  await b.hola('Fran');
  a.enviar({ t: 'crear', config: { ...CONFIG_INICIAL, barajas: 2, bots: 3 } });
  const sala = await a.hasta(() => a.sala);
  assert.deepEqual([sala.miembros.length, sala.maximo], [4, 4]);
  b.enviar({ t: 'unirse', codigo: sala.codigo });
  await b.hasta(() => b.recibidos.find((m) => m.t === 'error' && /La sala está llena/.test(m.mensaje)));
  assert.equal(b.sala, null);
  for (const c of [a, b]) c.ws.close();
});

test('mensajes basura no botan el servidor', async () => {
  const c = new Cliente();
  await c.hola('Caro');
  for (const m of ['{', 'null', '5', '{"t":"crear"}', '{"t":"unirse"}', '{"t":"bajar","grupos":[1]}', '{"t":"nada"}']) c.ws.send(m);
  await c.hasta(() => c.recibidos.filter((m) => m.t === 'error').length === 7);
  assert.ok(!JSON.stringify(c.recibidos).includes('Algo falló'));
  assert.ok((await fetch(`http://localhost:${PORT}/api/ranking`)).ok);
  c.ws.close();
});

test('temas: se listan, se eligen y uno inexistente se rechaza', async () => {
  const temas = await (await fetch(`http://localhost:${PORT}/api/temas`)).json() as TemaCartas[];
  assert.equal(temas[0].id, TEMA_POR_DEFECTO);
  const a = new Cliente();
  await a.hola('Ana');
  a.enviar({ t: 'crear', config: { ...CONFIG_INICIAL, tema: 'no-existe' } });
  await a.hasta(() => a.recibidos.find((m) => m.t === 'error' && /configuración no es válida/.test(m.mensaje)));
  assert.equal(a.sala, null);
  const { id } = temas.at(-1)!;
  a.enviar({ t: 'crear', config: { ...CONFIG_INICIAL, tema: id } });
  assert.equal((await a.hasta(() => a.sala)).config.tema, id);
  a.enviar({ t: 'salir' });
  a.ws.close();
});
