// Conexión WebSocket con el servidor: identidad del invitado, reconexión y estado de la sala.
import { useSyncExternalStore } from 'react';
import type { MensajeCliente, MensajeServidor, VistaSala } from '../shared/tipos.ts';

interface Estado {
  red: 'inactiva' | 'conectando' | 'lista' | 'reemplazada';
  nombre: string;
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

let estado: Estado = { red: 'inactiva', nombre: leer()?.nombre ?? '', sala: null, error: null };
const oyentes = new Set<() => void>();
const cambiar = (c: Partial<Estado>) => {
  estado = { ...estado, ...c };
  oyentes.forEach((f) => f());
};

let ws: WebSocket | null = null;
let intentos = 0;
let reintento = 0;
let pendiente: MensajeCliente | null = null;

function abrir(nombre: string) {
  clearTimeout(reintento);
  if (ws) {
    ws.onclose = null;
    ws.close();
  }
  cambiar({ red: 'conectando', nombre });
  const actual = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
  ws = actual;
  actual.onopen = () => {
    const g = leer();
    actual.send(JSON.stringify({ t: 'hola', nombre, id: g?.id, token: g?.token } satisfies MensajeCliente));
  };
  actual.onmessage = (e) => {
    const m: MensajeServidor = JSON.parse(e.data);
    if (m.t === 'sesion') {
      intentos = 0;
      try {
        localStorage.setItem(CLAVE, JSON.stringify({ id: m.id, token: m.token, nombre: m.nombre }));
      } catch { /* sin almacenamiento, la identidad dura lo que dure la pestaña */ }
      cambiar({ red: 'lista', nombre: m.nombre });
      if (pendiente) actual.send(JSON.stringify(pendiente));
      pendiente = null;
    } else if (m.t === 'sala') {
      cambiar({ sala: m.sala });
    } else {
      mostrarError(m.mensaje);
      if (estado.red === 'conectando') {
        pendiente = null;
        cambiar({ red: 'inactiva' });
      }
    }
  };
  actual.onclose = (e) => {
    if (e.code === 4001) return cambiar({ red: 'reemplazada' });
    cambiar({ red: 'conectando' });
    reintento = window.setTimeout(() => abrir(nombre), Math.min(8000, 500 * 2 ** intentos++));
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
  abrir(nombre);
}

export const reconectar = () => abrir(estado.nombre);

const guardado = leer();
if (guardado?.nombre) abrir(guardado.nombre);

export const useConexion = () =>
  useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, () => estado);
