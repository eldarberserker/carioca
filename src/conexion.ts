// Conexión WebSocket con el servidor: identidad del jugador, reconexión y estado de la sala.
import { useSyncExternalStore } from 'react';
import { CIERRE } from '../shared/tipos.ts';
import type { MensajeCliente, MensajeServidor, Perfil, VistaSala } from '../shared/tipos.ts';
import { haySesion, ingresoFallido, irAGoogle, olvidarCuenta, pedirConfig, sesionGuardada, tokenVigente } from './cuenta.ts';

interface Estado {
  red: 'inactiva' | 'conectando' | 'lista' | 'reemplazada';
  id: string;
  nombre: string;
  foto: string | null;
  /** la cuenta debe confirmar su perfil antes de jugar */
  porConfirmar: boolean;
  /** no: el servidor no la ofrece; disponible: se puede entrar; activa: con sesión de Google */
  cuenta: 'no' | 'disponible' | 'activa';
  /** la cuenta es nueva y este navegador tiene un invitado con partidas */
  herencia: { nombre: string; partidas: number } | null;
  sala: VistaSala | null;
  error: { mensaje: string; n: number } | null;
}

const CLAVE = 'carioca.invitado';
type Guardado = { id: string; token: string; nombre: string };

function leer(): Guardado | null {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? 'null');
  } catch {
    return null;
  }
}

let estado: Estado = { red: 'inactiva', id: '', nombre: leer()?.nombre ?? '', foto: null, porConfirmar: false, cuenta: 'no', herencia: null, sala: null, error: null };
const oyentes = new Set<() => void>();
const cambiar = (c: Partial<Estado>) => {
  estado = { ...estado, ...c };
  oyentes.forEach((f) => f());
};

let ws: WebSocket | null = null;
let intentos = 0;
let reintento = 0;
let pendiente: MensajeCliente | null = null;

/** Con una cuenta, sin nombre se usa el que ya tiene guardado. */
type Pedido = { nombre?: string; heredar?: boolean };

function cortar() {
  clearTimeout(reintento);
  if (ws) {
    ws.onclose = null;
    ws.close();
  }
}

function abrir(pedido: Pedido) {
  cortar();
  const conCuenta = estado.cuenta === 'activa';
  cambiar({ red: 'conectando', nombre: pedido.nombre ?? estado.nombre });
  const actual = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
  ws = actual;
  actual.onopen = async () => {
    let acceso: string | undefined;
    if (conCuenta) {
      try {
        acceso = (await tokenVigente()) ?? undefined;
      } catch {
        return actual.close(); // sin respuesta de Supabase: se reintenta
      }
      if (ws !== actual || actual.readyState !== WebSocket.OPEN) return;
      if (!acceso) return void sesionTerminada();
    }
    const g = leer();
    actual.send(JSON.stringify({ t: 'hola', ...pedido, id: g?.id, token: g?.token, acceso } satisfies MensajeCliente));
  };
  actual.onmessage = (e) => {
    const m: MensajeServidor = JSON.parse(e.data);
    if (m.t === 'sesion') {
      intentos = 0;
      pedido = conCuenta ? {} : { nombre: m.nombre };
      try {
        // con una cuenta, el invitado de este navegador ya no se usa
        if (conCuenta) localStorage.removeItem(CLAVE);
        else localStorage.setItem(CLAVE, JSON.stringify({ id: m.id, token: m.token, nombre: m.nombre }));
      } catch { /* sin almacenamiento, la identidad dura lo que dure la pestaña */ }
      cambiar({ red: 'lista', id: m.id, nombre: m.nombre, foto: m.foto, porConfirmar: m.porConfirmar, herencia: null });
      if (pendiente && !m.porConfirmar) actual.send(JSON.stringify(pendiente));
      pendiente = null;
    } else if (m.t === 'sala') {
      cambiar({ sala: m.sala });
    } else if (m.t === 'heredar') {
      cambiar({ herencia: { nombre: m.nombre, partidas: m.partidas } });
    } else {
      mostrarError(m.mensaje);
      if (estado.red === 'conectando') {
        pendiente = null;
        cambiar({ red: 'inactiva' });
      }
    }
  };
  actual.onclose = (e) => {
    if (e.code === CIERRE.reemplazada) return cambiar({ red: 'reemplazada' });
    if (e.code === CIERRE.sesionNoValida) return void sesionTerminada();
    cambiar({ red: 'conectando' });
    reintento = window.setTimeout(() => abrir(pedido), Math.min(8000, 500 * 2 ** intentos++));
  };
}

export const mostrarError = (mensaje: string) => cambiar({ error: { mensaje, n: (estado.error?.n ?? 0) + 1 } });
export const ocultarError = () => cambiar({ error: null });

export function enviar(m: MensajeCliente) {
  if (estado.red === 'lista' && ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(m));
  else mostrarError('Sin conexión. Reintentando…');
}

/** Crea o se une a una sala usando este nombre, conectándose antes si hace falta. */
export function entrar(nombre: string, m: MensajeCliente) {
  if (estado.red === 'lista' && estado.nombre === nombre) return enviar(m);
  pendiente = m;
  abrir({ nombre });
}

export function reconectar() {
  // si en otra pestaña se entró o salió de la cuenta, esta parte de nuevo
  if (haySesion() !== (estado.cuenta === 'activa')) return location.reload();
  abrir(estado.cuenta === 'activa' ? {} : { nombre: estado.nombre });
}

// ---------- Cuenta ----------
const SESION_TERMINADA = 'Tu sesión terminó. Entra de nuevo con Google.';

export const entrarConGoogle = (invitacion: string) =>
  irAGoogle(invitacion).catch(() => mostrarError('No se pudo abrir el ingreso con Google. Inténtalo de nuevo.'));

export function responderHerencia(heredar: boolean) {
  cambiar({ herencia: null });
  abrir({ heredar });
}

export const perfilGuardado = ({ nombre, foto, porConfirmar }: Perfil) => cambiar({ nombre, foto, porConfirmar });

export async function cerrarSesion() {
  cortar();
  cambiar({ red: 'conectando' });
  await olvidarCuenta();
  location.reload();
}

async function sesionTerminada() {
  cortar();
  pendiente = null;
  cambiar({ red: 'inactiva', cuenta: 'disponible', nombre: '', foto: null, porConfirmar: false, sala: null, herencia: null });
  mostrarError(SESION_TERMINADA);
  await olvidarCuenta();
}

// ---------- Al abrir la página ----------
function comoInvitado() {
  const nombre = leer()?.nombre;
  if (nombre) abrir({ nombre });
  else cambiar({ red: 'inactiva' });
}

async function empezar() {
  if (ingresoFallido) mostrarError('No se completó el ingreso con Google.');
  const conSesion = haySesion();
  const teniaSesion = sesionGuardada();
  if (conSesion) cambiar({ red: 'conectando' });
  else comoInvitado();
  for (let espera = 500; ; espera = Math.min(8000, espera * 2)) {
    try {
      const hay = await pedirConfig();
      const activa = !!hay && conSesion && !!(await tokenVigente());
      cambiar({ cuenta: activa ? 'activa' : hay ? 'disponible' : 'no', ...(activa && { nombre: '' }) });
      if (activa) abrir({});
      else if (conSesion) {
        if (hay) mostrarError(teniaSesion ? SESION_TERMINADA : 'No se completó el ingreso con Google.');
        comoInvitado();
      }
      return;
    } catch {
      await new Promise((ok) => setTimeout(ok, espera));
    }
  }
}
void empezar();

export const useConexion = () =>
  useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, () => estado);
