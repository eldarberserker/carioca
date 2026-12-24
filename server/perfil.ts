// Perfil de los jugadores con cuenta: nombre y foto. Rutas HTTP bajo /api/perfil.
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Perfil } from '../shared/tipos.ts';
import { FOTO_MAXIMA } from '../shared/tipos.ts';
import { SesionNoValida } from './cuentas.ts';
import type { Validador } from './cuentas.ts';
import type { Datos, JugadorGuardado } from './datos.ts';
import { limpiarNombre } from './identidad.ts';

export type TipoImagen = 'image/jpeg' | 'image/png' | 'image/webp';
export interface Imagen {
  bytes: Buffer;
  tipo: TipoImagen;
}

class Rechazo extends Error {
  estado: number;
  constructor(estado: number, mensaje: string) {
    super(mensaje);
    this.estado = estado;
  }
}

/** Reconoce la imagen por sus primeros bytes; el nombre y el tipo declarado no son confiables. */
export function tipoDeImagen(b: Buffer): TipoImagen | null {
  if (b.length < 16) return null;
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'image/jpeg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

/** Junta el contenido sin pasar nunca del máximo. */
async function leer(partes: AsyncIterable<Uint8Array>, maximo: number) {
  const juntas: Uint8Array[] = [];
  let total = 0;
  for await (const p of partes) {
    total += p.length;
    if (total > maximo) throw new Rechazo(413, 'La foto es demasiado grande.');
    juntas.push(p);
  }
  return Buffer.concat(juntas);
}

/**
 * La dirección viene de datos que el usuario puede modificar: solo se aceptan los servidores
 * de imágenes de Google. Devuelve la versión de 256 píxeles, o null.
 */
export function fotoDeGoogle(direccion: string | null): string | null {
  if (!direccion || !URL.canParse(direccion)) return null;
  const u = new URL(direccion);
  if (u.protocol !== 'https:' || u.port || u.username || !u.hostname.endsWith('.googleusercontent.com')) return null;
  return u.href.replace(/=s\d+-c$/, '=s256-c');
}

export async function bajarFoto(direccion: string, pedir: typeof fetch = fetch): Promise<Imagen> {
  const r = await pedir(direccion, { redirect: 'error', signal: AbortSignal.timeout(5000) });
  if (!r.ok || !r.body) throw new Error(`Google respondió ${r.status}`);
  const bytes = await leer(r.body, FOTO_MAXIMA);
  const tipo = tipoDeImagen(bytes);
  if (!tipo) throw new Error('Google no entregó una imagen');
  return { bytes, tipo };
}

export interface ContextoPerfil {
  datos: Datos;
  validar: Validador | null;
  estaEnSala(id: string): boolean;
  /** el perfil cambió: hay que ponerlo al día en la sesión abierta */
  alCambiar(j: JugadorGuardado): void;
  pedir?: typeof fetch;
}

export async function atenderPerfil(req: IncomingMessage, res: ServerResponse, ruta: string, ctx: ContextoPerfil) {
  const responder = (estado: number, cuerpo: unknown) => {
    res.writeHead(estado, {
      'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store',
      ...(!req.complete && { connection: 'close' }), // quedó contenido sin leer
    });
    res.end(JSON.stringify(cuerpo));
    req.resume();
  };
  try {
    responder(200, await resolver(req, ruta, ctx));
  } catch (e) {
    if (e instanceof Rechazo) return responder(e.estado, { error: e.message });
    if (e instanceof SesionNoValida) return responder(401, { error: 'Tu sesión terminó. Entra de nuevo con Google.' });
    console.error('Falla en el perfil:', e);
    responder(503, { error: 'No se pudo guardar tu perfil. Inténtalo de nuevo.' });
  }
}

async function resolver(req: IncomingMessage, ruta: string, ctx: ContextoPerfil): Promise<Perfil> {
  const { datos } = ctx;
  const accion = `${req.method} ${ruta}`;
  if (!['GET /api/perfil', 'PUT /api/perfil', 'PUT /api/perfil/foto', 'DELETE /api/perfil/foto'].includes(accion)) {
    throw new Rechazo(404, 'No encontrado');
  }
  const token = /^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1];
  if (!ctx.validar || !token) throw new SesionNoValida('Falta la sesión');
  const cuenta = await ctx.validar(token);
  const j = await datos.buscarPorCuenta(cuenta.id);
  if (!j) throw new Rechazo(404, 'Esta cuenta todavía no tiene jugador.');

  const vista = (x: JugadorGuardado, aviso?: string): Perfil => ({
    nombre: x.nombre,
    foto: datos.urlFoto(x.foto),
    porConfirmar: !x.perfil_confirmado,
    fotoDeGoogle: x.perfil_confirmado ? null : fotoDeGoogle(cuenta.foto),
    ...(aviso && { aviso }),
  });
  if (req.method === 'GET') return vista(j);

  const exigirFuera = () => {
    if (ctx.estaEnSala(j.id)) throw new Rechazo(409, 'Sal de la sala antes de cambiar tu perfil.');
  };
  exigirFuera();

  /** La foto anterior se borra al final: si algo falla antes, se conserva. */
  const guardar = async (cambios: Partial<Pick<JugadorGuardado, 'nombre' | 'foto' | 'perfil_confirmado'>>) => {
    await datos.guardarPerfil(j.id, cambios);
    const nuevo = { ...j, ...cambios };
    ctx.alCambiar(nuevo);
    if (j.foto && nuevo.foto !== j.foto) {
      await datos.borrarFoto(j.foto).catch((e) => console.error('No se pudo borrar una foto anterior:', e));
    }
    return nuevo;
  };
  const guardarFoto = async (imagen: Imagen, resto: { nombre?: string; perfil_confirmado?: true } = {}) => {
    const foto = await datos.subirFoto(imagen);
    try {
      return await guardar({ ...resto, foto });
    } catch (e) {
      await datos.borrarFoto(foto).catch(() => {});
      throw e;
    }
  };

  if (accion === 'PUT /api/perfil') {
    let m: { nombre?: unknown; fotoDeGoogle?: unknown } | null;
    try {
      m = JSON.parse(String(await leer(req, 4096)));
    } catch {
      throw new Rechazo(400, 'Datos no válidos.');
    }
    const nombre = limpiarNombre(m?.nombre);
    if (!nombre) throw new Rechazo(400, 'Escribe un nombre.');
    exigirFuera();
    const perfil = { nombre, perfil_confirmado: true as const };
    if (m?.fotoDeGoogle === true) {
      const direccion = fotoDeGoogle(cuenta.foto);
      try {
        if (!direccion) throw new Error('la dirección no es de Google');
        return vista(await guardarFoto(await bajarFoto(direccion, ctx.pedir), perfil));
      } catch (e) {
        console.error('No se pudo copiar la foto de Google:', e);
        return vista(await guardar(perfil), 'Se guardó tu nombre, pero no se pudo copiar la foto de Google.');
      }
    }
    return vista(await guardar(perfil));
  }

  if (!j.perfil_confirmado) throw new Rechazo(409, 'Primero confirma tu perfil.');
  if (req.method === 'DELETE') return vista(await guardar({ foto: null }));
  const bytes = await leer(req, FOTO_MAXIMA);
  const tipo = tipoDeImagen(bytes);
  if (!tipo) throw new Rechazo(415, 'La foto debe ser JPG, PNG o WebP.');
  exigirFuera();
  return vista(await guardarFoto({ bytes, tipo }));
}
