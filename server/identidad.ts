// Decide qué jugador es cada conexión: un invitado con su clave o una cuenta de Google.
import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { ErrorJuego } from '../shared/partida.ts';
import type { MensajeCliente } from '../shared/tipos.ts';
import { SesionNoValida } from './cuentas.ts';
import type { Validador } from './cuentas.ts';
import type { Datos, JugadorGuardado } from './datos.ts';

type Hola = Extract<MensajeCliente, { t: 'hola' }>;

export interface Identidad {
  id: string;
  nombre: string;
  /** null si el jugador pertenece a una cuenta */
  tokenHash: string | null;
  /** la clave del invitado, para que la guarde su navegador */
  token?: string;
  foto: string | null;
  /** la cuenta todavía no confirma su nombre y su foto */
  porConfirmar: boolean;
}
/** La cuenta es nueva y el navegador tiene un invitado con partidas: hay que preguntar. */
export interface Pregunta {
  preguntar: { nombre: string; partidas: number };
}

export interface Contexto {
  datos: Datos;
  /** null si el servidor no ofrece cuentas */
  validar: Validador | null;
  /** hash de un jugador con sesión en memoria; undefined si no tiene */
  hashEnMemoria(id: string): string | null | undefined;
  estaEnSala(id: string): boolean;
  /** la clave de este invitado dejó de servir */
  olvidarClave(id: string): void;
}

const hash = (t: string) => createHash('sha256').update(t).digest('hex');
const iguales = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const INVITADO = { foto: null, porConfirmar: false };
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export const limpiarNombre = (n: unknown) =>
  [...String(n ?? '').replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, 20).join('').trim();

function exigirNombre(n: unknown) {
  const nombre = limpiarNombre(n);
  if (!nombre) throw new ErrorJuego('Escribe un nombre para jugar.');
  return nombre;
}

export async function identificar(m: Hola, ctx: Contexto): Promise<Identidad | Pregunta> {
  return m.acceso === undefined ? comoInvitado(m, ctx) : comoCuenta(m, ctx);
}

async function comoInvitado(m: Hola, { datos, hashEnMemoria }: Contexto): Promise<Identidad> {
  const nombre = exigirNombre(m.nombre);
  if (typeof m.id === 'string' && typeof m.token === 'string' && UUID.test(m.id)) {
    const enMemoria = hashEnMemoria(m.id);
    const previo = enMemoria === undefined ? (await datos.buscarJugador(m.id))?.token_hash : enMemoria;
    if (previo && iguales(previo, hash(m.token))) {
      await datos.guardarInvitado({ id: m.id, nombre, token_hash: previo });
      return { id: m.id, nombre, token: m.token, tokenHash: previo, ...INVITADO };
    }
  }
  const id: string = randomUUID();
  const token = randomBytes(32).toString('base64url');
  await datos.guardarInvitado({ id, nombre, token_hash: hash(token) });
  return { id, nombre, token, tokenHash: hash(token), ...INVITADO };
}

async function comoCuenta(m: Hola, ctx: Contexto): Promise<Identidad | Pregunta> {
  const { datos, validar } = ctx;
  if (!validar || typeof m.acceso !== 'string') throw new SesionNoValida('Cuentas no disponibles');
  const cuenta = await validar(m.acceso);
  const pedido = m.nombre === undefined ? null : exigirNombre(m.nombre);

  const propio = await datos.buscarPorCuenta(cuenta.id);
  if (propio) return conNombre(propio, pedido, datos);

  const invitado = await buscarInvitado(m, datos);
  if (invitado && m.heredar !== false) {
    if (m.heredar === true) {
      if (ctx.estaEnSala(invitado.id)) throw new ErrorJuego('Ese invitado está en una sala. Sal de ella antes de conservar sus partidas.');
      if (await datos.vincular(invitado.id, invitado.token_hash, cuenta.id)) {
        ctx.olvidarClave(invitado.id);
        return conNombre(invitado, pedido, datos);
      }
    } else {
      const partidas = await datos.contarPartidas(invitado.id);
      if (partidas) return { preguntar: { nombre: invitado.nombre, partidas } };
    }
  }

  const nuevo = { id: randomUUID() as string, nombre: pedido ?? (limpiarNombre(cuenta.nombre) || 'Jugador'), usuario_id: cuenta.id };
  if (await datos.crearConCuenta(nuevo)) return { id: nuevo.id, nombre: nuevo.nombre, tokenHash: null, foto: null, porConfirmar: true };
  // la misma cuenta entró al mismo tiempo desde otro lugar
  const creado = await datos.buscarPorCuenta(cuenta.id);
  if (!creado) throw new Error('No se pudo crear el jugador de la cuenta');
  return conNombre(creado, pedido, datos);
}

async function conNombre(j: Pick<JugadorGuardado, 'id' | 'nombre' | 'foto' | 'perfil_confirmado'>, pedido: string | null, datos: Datos): Promise<Identidad> {
  const nombre = pedido ?? j.nombre;
  await datos.marcarVisita(j.id, nombre);
  return { id: j.id, nombre, tokenHash: null, foto: datos.urlFoto(j.foto), porConfirmar: !j.perfil_confirmado };
}

/** El invitado que presenta el navegador, solo si su clave es correcta y no pertenece a otra cuenta. */
async function buscarInvitado(m: Hola, datos: Datos) {
  if (typeof m.id !== 'string' || typeof m.token !== 'string' || !UUID.test(m.id)) return null;
  const j = await datos.buscarJugador(m.id);
  if (!j?.token_hash || j.usuario_id || !iguales(j.token_hash, hash(m.token))) return null;
  return { ...j, token_hash: j.token_hash };
}
