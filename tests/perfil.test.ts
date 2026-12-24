// Perfil de los jugadores con cuenta: qué fotos se aceptan, quién puede cambiarlo y cuándo se ve.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, test } from 'node:test';
import { SesionNoValida } from '../server/cuentas.ts';
import { enMemoria } from '../server/datos.ts';
import { atenderPerfil, bajarFoto, fotoDeGoogle, tipoDeImagen } from '../server/perfil.ts';
import type { ContextoPerfil } from '../server/perfil.ts';
import { Salas } from '../server/salas.ts';
import type { Sesion } from '../server/salas.ts';
import { CONFIG_INICIAL, FOTO_MAXIMA } from '../shared/tipos.ts';
import type { MensajeServidor, Perfil } from '../shared/tipos.ts';

const ANA = '11111111-1111-4111-8111-111111111111';
const GOOGLE = 'https://lh3.googleusercontent.com/a/foto=s96-c';
const relleno = Buffer.alloc(40);
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), relleno]);
const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), relleno]);
const WEBP = Buffer.concat([Buffer.from('RIFF\0\0\0\0WEBPVP8 '), relleno]);
const SVG = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');

const abiertos: ReturnType<typeof createServer>[] = [];
after(() => abiertos.forEach((s) => { s.closeAllConnections(); s.close(); }));

/** Servidor con una cuenta (token "ana") que ya tiene jugador. */
async function escenario(extra: Partial<ContextoPerfil> = {}, foto: string | null = GOOGLE) {
  const datos = enMemoria();
  await datos.crearConCuenta({ id: 'jugador-ana', nombre: 'Ana', usuario_id: ANA });
  const enSala = new Set<string>();
  const cambios: string[] = [];
  const ctx: ContextoPerfil = {
    datos,
    validar: async (t) => {
      if (t === 'caida') throw new Error('sin respuesta');
      if (t !== 'ana' && t !== 'nueva') throw new SesionNoValida();
      return { id: t === 'ana' ? ANA : 'otra', nombre: 'Ana Google', foto };
    },
    estaEnSala: (id) => enSala.has(id),
    alCambiar: (j) => void cambios.push(j.nombre),
    pedir: async () => new Response(PNG),
    ...extra,
  };
  const http = createServer((req, res) => void atenderPerfil(req, res, req.url!, ctx));
  abiertos.push(http);
  await new Promise<void>((ok) => http.listen(0, ok));
  const pedir = async (metodo: string, ruta = '', cuerpo?: Buffer | object, token: string | null = 'ana') => {
    const r = await fetch(`http://localhost:${(http.address() as AddressInfo).port}/api/perfil${ruta}`, {
      method: metodo,
      headers: { ...(token && { authorization: `Bearer ${token}` }), 'content-type': 'image/png' },
      body: cuerpo instanceof Buffer ? new Uint8Array(cuerpo) : cuerpo && JSON.stringify(cuerpo),
    });
    return { estado: r.status, ...(await r.json() as Perfil & { error?: string }) };
  };
  const jugador = async () => (await datos.buscarPorCuenta(ANA))!;
  return { datos, enSala, cambios, pedir, jugador };
}

test('imágenes: se reconocen por su contenido', () => {
  assert.deepEqual([PNG, JPG, WEBP, SVG, Buffer.from('hola'), Buffer.alloc(0)].map(tipoDeImagen), ['image/png', 'image/jpeg', 'image/webp', null, null, null]);
});

test('foto de Google: solo desde sus servidores, sin redirecciones ni excesos', async () => {
  assert.equal(fotoDeGoogle(GOOGLE), 'https://lh3.googleusercontent.com/a/foto=s256-c');
  for (const mala of [
    null, '', 'x', 'http://lh3.googleusercontent.com/a', 'https://127.0.0.1/a', 'https://googleusercontent.com.malo.cl/a',
    'https://malogoogleusercontent.com/a', 'https://lh3.googleusercontent.com:8080/a', 'https://malo.cl/?lh3.googleusercontent.com',
    'https://a@lh3.googleusercontent.com/a', 'file:///etc/passwd',
  ]) assert.equal(fotoDeGoogle(mala), null, String(mala));

  let opciones: RequestInit | undefined;
  await bajarFoto(GOOGLE, async (_, o) => { opciones = o; return new Response(PNG); });
  assert.equal(opciones?.redirect, 'error');
  await assert.rejects(bajarFoto(GOOGLE, async () => new Response(SVG)));
  await assert.rejects(bajarFoto(GOOGLE, async () => new Response(PNG, { status: 404 })));
  await assert.rejects(bajarFoto(GOOGLE, async () => new Response(Buffer.concat([PNG, Buffer.alloc(FOTO_MAXIMA)]))));
});

test('confirmar: propone lo de Google y no guarda nada hasta que la persona acepta', async () => {
  const { pedir, jugador, cambios } = await escenario();
  const antes = await pedir('GET');
  assert.deepEqual([antes.nombre, antes.foto, antes.porConfirmar, antes.fotoDeGoogle], ['Ana', null, true, 'https://lh3.googleusercontent.com/a/foto=s256-c']);
  assert.equal((await jugador()).foto, null);
  assert.equal((await pedir('PUT', '/foto', PNG)).estado, 409, 'sin confirmar no se publica una foto');

  const r = await pedir('PUT', '', { nombre: ' Ana\nMaría ', fotoDeGoogle: true });
  assert.deepEqual([r.estado, r.nombre, r.porConfirmar, r.fotoDeGoogle, r.aviso], [200, 'Ana María', false, null, undefined]);
  assert.ok(r.foto);
  assert.deepEqual(cambios, ['Ana María']);
});

test('confirmar sin la foto de Google no la descarga', async () => {
  let descargas = 0;
  const { pedir } = await escenario({ pedir: async () => { descargas++; return new Response(PNG); } });
  assert.equal((await pedir('PUT', '', { nombre: 'Ana', fotoDeGoogle: false })).foto, null);
  assert.equal(descargas, 0);
});

test('confirmar: si la foto de Google falla o es ajena, se guarda sin foto y avisa', async () => {
  for (const s of [await escenario({ pedir: async () => { throw new Error('sin red'); } }), await escenario({}, 'https://malo.cl/a.png')]) {
    const r = await s.pedir('PUT', '', { nombre: 'Ana', fotoDeGoogle: true });
    assert.deepEqual([r.estado, r.foto, r.porConfirmar], [200, null, false]);
    assert.match(r.aviso!, /no se pudo copiar/);
  }
});

test('nombre vacío o datos rotos: conserva lo anterior', async () => {
  const { pedir, jugador } = await escenario();
  assert.equal((await pedir('PUT', '', { nombre: ' \n ' })).estado, 400);
  assert.equal((await pedir('PUT', '', Buffer.from('{'))).estado, 400);
  assert.deepEqual([(await jugador()).nombre, (await jugador()).perfil_confirmado], ['Ana', false]);
});

test('foto: reemplaza, borra la anterior, y un archivo rechazado no cambia nada', async () => {
  const { pedir, jugador, datos } = await escenario();
  await pedir('PUT', '', { nombre: 'Ana' });
  assert.equal((await pedir('PUT', '/foto', JPG)).estado, 200);
  const primera = (await jugador()).foto!;
  assert.match(primera, /\.jpg$/);
  assert.equal((await pedir('PUT', '/foto', SVG)).estado, 415);
  assert.equal((await pedir('PUT', '/foto', Buffer.concat([PNG, Buffer.alloc(FOTO_MAXIMA)]))).estado, 413);
  assert.equal((await jugador()).foto, primera);

  await pedir('PUT', '/foto', WEBP);
  const segunda = (await jugador()).foto!;
  assert.notEqual(segunda, primera);
  assert.equal(datos.urlFoto(primera), null, 'la anterior se borró');
  assert.equal((await pedir('DELETE', '/foto')).foto, null);
  assert.equal(datos.urlFoto(segunda), null);
});

test('foto: si el almacenamiento falla, se conserva la anterior', async () => {
  const { pedir, jugador, datos } = await escenario();
  await pedir('PUT', '', { nombre: 'Ana', fotoDeGoogle: true });
  const { foto } = await jugador();
  datos.subirFoto = async () => { throw new Error('caído'); };
  assert.equal((await pedir('PUT', '/foto', JPG)).estado, 503);
  assert.equal((await jugador()).foto, foto);
  assert.ok(datos.urlFoto(foto));
});

test('acceso: exige una sesión válida y estar fuera de una sala', async () => {
  const { pedir, enSala, jugador } = await escenario();
  for (const token of [null, 'falsa']) assert.equal((await pedir('PUT', '', { nombre: 'Otra' }, token)).estado, 401);
  assert.equal((await pedir('GET', '', undefined, 'caida')).estado, 503);
  assert.equal((await pedir('GET', '', undefined, 'nueva')).estado, 404);
  assert.equal((await pedir('POST', '/otra')).estado, 404);
  enSala.add('jugador-ana');
  for (const [metodo, ruta, cuerpo] of [['PUT', '', { nombre: 'Otra' }], ['PUT', '/foto', PNG], ['DELETE', '/foto', undefined]] as const) {
    const r = await pedir(metodo, ruta, cuerpo);
    assert.equal(r.estado, 409);
    assert.match(r.error!, /Sal de la sala/);
  }
  assert.equal((await jugador()).nombre, 'Ana');
});

test('salas: una cuenta sin confirmar no entra, y los demás ven la foto', () => {
  const salas = new Salas(enMemoria(), () => [CONFIG_INICIAL.tema]);
  const recibidos = new Map<string, MensajeServidor>();
  const sesion = (id: string, extra: Partial<Sesion> = {}): Sesion => ({ id, nombre: id, enviar: (m) => void recibidos.set(id, m), ...extra });
  const nueva = sesion('nueva', { porConfirmar: true });
  assert.throws(() => salas.recibir(nueva, { t: 'crear', config: CONFIG_INICIAL }), /Confirma tu perfil/);
  salas.recibir(sesion('invitado'), { t: 'crear', config: { ...CONFIG_INICIAL, bots: 1 } });
  const m = recibidos.get('invitado')!;
  assert.ok(m.t === 'sala' && m.sala);
  const { codigo } = m.sala;
  assert.throws(() => salas.recibir(nueva, { t: 'unirse', codigo }), /Confirma tu perfil/);
  salas.recibir(sesion('ana', { foto: 'https://x/a.webp' }), { t: 'unirse', codigo });
  const visto = recibidos.get('invitado')!;
  assert.ok(visto.t === 'sala' && visto.sala);
  assert.deepEqual(visto.sala.miembros.map((x) => x.foto), [null, null, 'https://x/a.webp']);
  for (const id of ['ana', 'invitado']) salas.recibir(sesion(id), { t: 'salir' });
});
