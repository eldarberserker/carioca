// Acceso a datos. Con Supabase configurado todo se guarda ahí;
// sin configurar, los datos viven en memoria para poder desarrollar.
import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
import type { FilaRanking } from '../shared/tipos.ts';
import type { Imagen } from './perfil.ts';

export interface JugadorGuardado {
  id: string;
  nombre: string;
  /** null en los jugadores con cuenta */
  token_hash: string | null;
  usuario_id: string | null;
  /** nombre del archivo; la dirección la da urlFoto */
  foto: string | null;
  perfil_confirmado: boolean;
}

export interface PartidaGuardada {
  id: string;
  codigo: string;
  config: unknown;
  empezada_en: string;
  jugadores: { jugador_id: string; asiento: number; puntos: number; rondas_ganadas: number; gano: boolean; abandono: boolean }[];
  rondas: { numero: number; figura: string; ganador_id: string | null; puntos: Record<string, number> }[];
}

export interface Datos {
  buscarJugador(id: string): Promise<JugadorGuardado | null>;
  buscarPorCuenta(usuario: string): Promise<JugadorGuardado | null>;
  guardarInvitado(j: { id: string; nombre: string; token_hash: string }): Promise<void>;
  /** false si la cuenta ya tiene jugador */
  crearConCuenta(j: { id: string; nombre: string; usuario_id: string }): Promise<boolean>;
  /** Entrega un invitado a una cuenta y borra su clave. false si la clave no corresponde o alguno ya está vinculado. */
  vincular(id: string, tokenHash: string, usuario: string): Promise<boolean>;
  marcarVisita(id: string, nombre: string): Promise<void>;
  contarPartidas(id: string): Promise<number>;
  guardarPerfil(id: string, p: Partial<Pick<JugadorGuardado, 'nombre' | 'foto' | 'perfil_confirmado'>>): Promise<void>;
  /** Guarda la imagen con un nombre al azar y lo devuelve. */
  subirFoto(i: Imagen): Promise<string>;
  borrarFoto(archivo: string): Promise<void>;
  urlFoto(archivo: string | null): string | null;
  guardarPartida(p: PartidaGuardada): Promise<void>;
  ranking(): Promise<FilaRanking[]>;
}

const LIMITE = 50;
const REPETIDO = '23505'; // código de Postgres: ya existe una fila con ese valor único

const nombreDeFoto = (i: Imagen) => `${randomUUID()}.${{ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[i.tipo]}`;

function enSupabase(url: string, clave: string): Datos {
  const db = createClient(url, clave, { auth: { persistSession: false, autoRefreshToken: false } });
  const revisar = (error: { message: string } | null) => {
    if (error) throw new Error(`Supabase: ${error.message}`);
  };
  const CAMPOS = 'id, nombre, token_hash, usuario_id, foto, perfil_confirmado';
  const ahora = () => new Date().toISOString();
  const fotos = db.storage.from('fotos');
  const urlFoto = (archivo: string | null) => archivo && fotos.getPublicUrl(archivo).data.publicUrl;
  return {
    async buscarJugador(id) {
      const { data, error } = await db.from('jugadores').select(CAMPOS).eq('id', id).maybeSingle();
      revisar(error);
      return data;
    },
    async buscarPorCuenta(usuario) {
      const { data, error } = await db.from('jugadores').select(CAMPOS).eq('usuario_id', usuario).maybeSingle();
      revisar(error);
      return data;
    },
    async guardarInvitado(j) {
      const { error } = await db.from('jugadores').upsert({ ...j, visto_en: ahora() });
      revisar(error);
    },
    async crearConCuenta(j) {
      const { error } = await db.from('jugadores').insert(j);
      if (error?.code === REPETIDO) return false;
      revisar(error);
      return true;
    },
    async vincular(id, tokenHash, usuario) {
      const { data, error } = await db.from('jugadores')
        .update({ usuario_id: usuario, token_hash: null })
        .eq('id', id).eq('token_hash', tokenHash).is('usuario_id', null)
        .select('id');
      if (error?.code === REPETIDO) return false;
      revisar(error);
      return !!data?.length;
    },
    async marcarVisita(id, nombre) {
      const { error } = await db.from('jugadores').update({ nombre, visto_en: ahora() }).eq('id', id);
      revisar(error);
    },
    async contarPartidas(id) {
      const { count, error } = await db.from('partida_jugadores').select('*', { count: 'exact', head: true }).eq('jugador_id', id);
      revisar(error);
      return count ?? 0;
    },
    async guardarPerfil(id, p) {
      const { error } = await db.from('jugadores').update(p).eq('id', id);
      revisar(error);
    },
    async subirFoto(i) {
      const archivo = nombreDeFoto(i);
      const { error } = await fotos.upload(archivo, i.bytes, { contentType: i.tipo });
      revisar(error);
      return archivo;
    },
    async borrarFoto(archivo) {
      const { error } = await fotos.remove([archivo]);
      revisar(error);
    },
    urlFoto,
    async guardarPartida(p) {
      const { error } = await db.rpc('guardar_partida', { p });
      revisar(error);
    },
    async ranking() {
      const { data, error } = await db
        .from('ranking').select('*')
        .order('ganadas', { ascending: false }).order('jugadas').limit(LIMITE);
      revisar(error);
      return (data ?? []).map((f) => ({ ...f, foto: urlFoto(f.foto) }));
    },
  };
}

export function enMemoria(): Datos {
  const jugadores = new Map<string, JugadorGuardado>();
  const partidas: PartidaGuardada[] = [];
  const fotos = new Map<string, Imagen>();
  const SIN_PERFIL = { foto: null, perfil_confirmado: false };
  const urlFoto = (archivo: string | null) => (archivo && fotos.has(archivo) ? `memoria:${archivo}` : null);
  const deCuenta = (usuario: string) => [...jugadores.values()].find((j) => j.usuario_id === usuario) ?? null;
  return {
    async buscarJugador(id) { return jugadores.get(id) ?? null; },
    async buscarPorCuenta(usuario) { return deCuenta(usuario); },
    async guardarInvitado(j) { jugadores.set(j.id, { ...SIN_PERFIL, usuario_id: null, ...j }); },
    async crearConCuenta(j) {
      if (deCuenta(j.usuario_id)) return false;
      jugadores.set(j.id, { ...SIN_PERFIL, ...j, token_hash: null });
      return true;
    },
    async vincular(id, tokenHash, usuario) {
      const j = jugadores.get(id);
      if (!j || j.usuario_id || j.token_hash !== tokenHash || deCuenta(usuario)) return false;
      jugadores.set(id, { ...j, usuario_id: usuario, token_hash: null });
      return true;
    },
    async marcarVisita(id, nombre) {
      const j = jugadores.get(id);
      if (j) jugadores.set(id, { ...j, nombre });
    },
    async contarPartidas(id) { return partidas.filter((p) => p.jugadores.some((j) => j.jugador_id === id)).length; },
    async guardarPerfil(id, p) {
      const j = jugadores.get(id);
      if (j) jugadores.set(id, { ...j, ...p });
    },
    async subirFoto(i) {
      const archivo = nombreDeFoto(i);
      fotos.set(archivo, i);
      return archivo;
    },
    async borrarFoto(archivo) { fotos.delete(archivo); },
    urlFoto,
    async guardarPartida(p) { partidas.push(p); },
    async ranking() {
      const filas = new Map<string, FilaRanking>();
      for (const j of partidas.flatMap((p) => p.jugadores)) {
        const f = filas.get(j.jugador_id) ?? {
          jugador_id: j.jugador_id, nombre: jugadores.get(j.jugador_id)?.nombre ?? '?',
          foto: urlFoto(jugadores.get(j.jugador_id)?.foto ?? null),
          ganadas: 0, jugadas: 0,
        };
        f.jugadas++;
        f.ganadas += Number(j.gano);
        filas.set(j.jugador_id, f);
      }
      return [...filas.values()]
        .sort((a, b) => b.ganadas - a.ganadas || a.jugadas - b.jugadas)
        .slice(0, LIMITE);
    },
  };
}

export function abrirDatos(): Datos {
  const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
  if (SUPABASE_URL && SUPABASE_SECRET_KEY) {
    console.log('Datos: Supabase');
    return enSupabase(SUPABASE_URL, SUPABASE_SECRET_KEY);
  }
  console.warn('Datos: en memoria. El ranking se borra al reiniciar; configura SUPABASE_URL y SUPABASE_SECRET_KEY para guardarlo.');
  return enMemoria();
}
