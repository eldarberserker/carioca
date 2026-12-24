// Sesión de la cuenta de Google. La librería de Supabase se descarga solo si hace falta.
import type { SupabaseClient } from '@supabase/supabase-js';
import type { ConfigCuentas, Perfil } from '../shared/tipos.ts';

const CLAVE = 'carioca.cuenta';
const INVITACION = 'carioca.invitacion';

const leer = (almacen: 'localStorage' | 'sessionStorage', clave: string) => {
  try {
    return window[almacen].getItem(clave);
  } catch {
    return null; // almacenamiento bloqueado
  }
};

// ---------- Vuelta desde Google ----------
// La dirección de retorno es siempre la misma; el código de la invitación espera en la pestaña.
const vuelta = new URL(location.href);
/** Google o Supabase informaron que el ingreso no se completó. */
export const ingresoFallido = vuelta.searchParams.has('error');
const vuelve = ingresoFallido || vuelta.searchParams.has('code');
if (vuelve) {
  const invitacion = leer('sessionStorage', INVITACION);
  if (invitacion) vuelta.searchParams.set('sala', invitacion);
  if (ingresoFallido) {
    for (const p of ['error', 'error_code', 'error_description']) vuelta.searchParams.delete(p);
    vuelta.hash = '';
  }
  history.replaceState(null, '', vuelta);
  try {
    sessionStorage.removeItem(INVITACION);
  } catch { /* nada que borrar */ }
}

export const sesionGuardada = () => !!leer('localStorage', CLAVE);
/** Hay una sesión guardada, o se está volviendo de Google con una nueva. */
export const haySesion = () =>
  sesionGuardada() || (new URLSearchParams(location.search).has('code') && !!leer('localStorage', `${CLAVE}-code-verifier`));

// ---------- Cliente ----------
let config: Promise<ConfigCuentas | null> | null = null;
/** null si el servidor no ofrece cuentas. Falla si el servidor no responde. */
export function pedirConfig() {
  config ??= fetch('/api/config').then(async (r) => {
    if (!r.ok) throw new Error('Sin configuración');
    return (await r.json()).cuentas as ConfigCuentas | null;
  });
  config.catch(() => (config = null));
  return config;
}

let cliente: Promise<SupabaseClient | null> | null = null;
function abrirCliente() {
  cliente ??= pedirConfig().then(async (c) => {
    if (!c) return null;
    const { createClient } = await import('@supabase/supabase-js');
    return createClient(c.url, c.clave, { auth: { flowType: 'pkce', storageKey: CLAVE } });
  });
  cliente.catch(() => (cliente = null));
  return cliente;
}

/** Token vigente, o null si no hay sesión. Falla si no se pudo comprobar: conviene reintentar. */
export async function tokenVigente(): Promise<string | null> {
  const db = await abrirCliente();
  if (!db) return null;
  const { data, error } = await db.auth.getSession();
  if (data.session) return data.session.access_token;
  if (error?.name === 'AuthRetryableFetchError') throw error;
  return null;
}

/** Consulta o cambia el perfil propio. Si falla, el mensaje del error se puede mostrar. */
export async function pedirPerfil(metodo: 'GET' | 'PUT' | 'DELETE', ruta: '' | '/foto' = '', cuerpo?: string | Blob): Promise<Perfil> {
  let r: Response;
  try {
    const token = await tokenVigente();
    if (!token) throw new Error('Sin sesión');
    r = await fetch(`/api/perfil${ruta}`, { method: metodo, body: cuerpo, headers: { authorization: `Bearer ${token}` } });
  } catch {
    throw new Error('Sin conexión. Inténtalo de nuevo.');
  }
  const datos = await r.json().catch(() => null);
  if (!r.ok || !datos) throw new Error(datos?.error ?? 'No se pudo completar. Inténtalo de nuevo.');
  return datos;
}

export async function irAGoogle(invitacion: string) {
  const db = await abrirCliente();
  if (!db) throw new Error('Cuentas no disponibles');
  try {
    if (invitacion) sessionStorage.setItem(INVITACION, invitacion);
    else sessionStorage.removeItem(INVITACION);
  } catch { /* se pierde solo el código escrito */ }
  const { error } = await db.auth.signInWithOAuth({
    provider: 'google',
    // en un equipo compartido, que cada persona pueda elegir su cuenta
    options: { redirectTo: `${location.origin}/`, queryParams: { prompt: 'select_account' } },
  });
  if (error) throw error;
}

/** Cierra la sesión solo en este navegador, aunque no haya conexión. */
export async function olvidarCuenta() {
  try {
    await (await abrirCliente())?.auth.signOut({ scope: 'local' });
  } catch { /* igual se borra abajo */ }
  try {
    localStorage.removeItem(CLAVE);
  } catch { /* sin almacenamiento no quedó nada guardado */ }
}
