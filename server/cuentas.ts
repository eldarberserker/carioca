// Cuentas de Google: qué configuración puede ver la web y cómo se valida una sesión.
import type { SupabaseClient } from '@supabase/supabase-js';
import type { ConfigCuentas } from '../shared/tipos.ts';

/** La sesión no sirve y reintentar no ayuda. Cualquier otro error se considera temporal. */
export class SesionNoValida extends Error {}

export interface Cuenta {
  id: string;
  /** nombre que informa Google; el usuario puede modificarlo, hay que limpiarlo */
  nombre: string;
  /** dirección que informa Google; tampoco es confiable */
  foto: string | null;
}
export type Validador = (token: string) => Promise<Cuenta>;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** Lee una parte de un JWT sin comprobar la firma. */
function leerParte(token: string, parte: 0 | 1): Record<string, unknown> | null {
  try {
    const x = JSON.parse(Buffer.from(token.split('.')[parte], 'base64url').toString());
    return x && typeof x === 'object' ? x : null;
  } catch {
    return null;
  }
}

/** Lo que la web necesita para ofrecer el ingreso, o null si no está disponible. */
export function configCuentas(env: NodeJS.ProcessEnv): ConfigCuentas | null {
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: clave, SUPABASE_SECRET_KEY: secreta } = env;
  if (!url || !clave || !secreta) return null;
  if (clave === secreta || clave.startsWith('sb_secret_') || leerParte(clave, 1)?.role === 'service_role') {
    console.warn('SUPABASE_PUBLISHABLE_KEY contiene una llave secreta: no se ofrece el ingreso con Google.');
    return null;
  }
  return { url, clave };
}

export function crearValidador(auth: Pick<SupabaseClient['auth'], 'getClaims'>): Validador {
  return async (token) => {
    if (token.split('.').length !== 3 || !leerParte(token, 0) || !leerParte(token, 1)) throw new SesionNoValida('Token mal formado');
    const { data, error } = await auth.getClaims(token);
    if (error) {
      const rechazada = error.name === 'AuthInvalidJwtError' || [400, 401, 403, 404].includes(error.status ?? 0);
      throw rechazada ? new SesionNoValida(error.message) : error;
    }
    if (!data) throw new SesionNoValida('Sin datos');
    const { sub, role, app_metadata: app, user_metadata: usuario } = data.claims;
    if (role !== 'authenticated' || typeof sub !== 'string' || !UUID.test(sub)) throw new SesionNoValida('No es una sesión de usuario');
    // Supabase también admite registrarse con correo; app_metadata no lo puede cambiar el usuario.
    if (!Array.isArray(app?.providers) || !app.providers.includes('google')) throw new SesionNoValida('La cuenta no es de Google');
    const foto = usuario?.avatar_url ?? usuario?.picture;
    return { id: sub, nombre: String(usuario?.full_name ?? usuario?.name ?? ''), foto: typeof foto === 'string' ? foto : null };
  };
}
