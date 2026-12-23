// Acceso a datos. Con Supabase configurado todo se guarda ahí;
// sin configurar, los datos viven en memoria para poder desarrollar.
import { createClient } from '@supabase/supabase-js';
import type { FilaRanking } from '../shared/tipos.ts';

export interface JugadorGuardado {
  id: string;
  nombre: string;
  token_hash: string;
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
  guardarJugador(j: JugadorGuardado): Promise<void>;
  guardarPartida(p: PartidaGuardada): Promise<void>;
  ranking(): Promise<FilaRanking[]>;
}

const LIMITE = 50;

function enSupabase(url: string, clave: string): Datos {
  const db = createClient(url, clave, { auth: { persistSession: false, autoRefreshToken: false } });
  const revisar = (error: { message: string } | null) => {
    if (error) throw new Error(`Supabase: ${error.message}`);
  };
  return {
    async buscarJugador(id) {
      const { data, error } = await db.from('jugadores').select('id, nombre, token_hash').eq('id', id).maybeSingle();
      revisar(error);
      return data;
    },
    async guardarJugador(j) {
      const { error } = await db.from('jugadores').upsert({ ...j, visto_en: new Date().toISOString() });
      revisar(error);
    },
    async guardarPartida(p) {
      const { error } = await db.rpc('guardar_partida', { p });
      revisar(error);
    },
    async ranking() {
      const { data, error } = await db
        .from('ranking').select('*')
        .order('ganadas', { ascending: false }).order('jugadas').limit(LIMITE);
      revisar(error);
      return data ?? [];
    },
  };
}

function enMemoria(): Datos {
  const jugadores = new Map<string, JugadorGuardado>();
  const partidas: PartidaGuardada[] = [];
  return {
    async buscarJugador(id) { return jugadores.get(id) ?? null; },
    async guardarJugador(j) { jugadores.set(j.id, j); },
    async guardarPartida(p) { partidas.push(p); },
    async ranking() {
      const filas = new Map<string, FilaRanking>();
      for (const j of partidas.flatMap((p) => p.jugadores)) {
        const f = filas.get(j.jugador_id) ?? {
          jugador_id: j.jugador_id, nombre: jugadores.get(j.jugador_id)?.nombre ?? '?',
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
