// El tema de la partida y la lista de temas que ofrece el servidor.
import { createContext, useEffect, useState } from 'react';
import { TEMA_POR_DEFECTO } from '../shared/tipos.ts';
import type { TemaCartas } from '../shared/tipos.ts';

/** Tema con que se dibujan las cartas de la sala. */
export const Tema = createContext(TEMA_POR_DEFECTO);

let pedido: Promise<TemaCartas[]> | null = null;
function pedirTemas() {
  pedido ??= fetch('/api/temas').then((r) => (r.ok ? r.json() : Promise.reject(new Error('Sin temas'))));
  pedido.catch(() => (pedido = null)); // para reintentar la próxima vez
  return pedido;
}

/** null mientras carga; 'falla' si no se pudo cargar. */
export function useTemas() {
  const [temas, setTemas] = useState<TemaCartas[] | 'falla' | null>(null);
  useEffect(() => {
    let vigente = true;
    pedirTemas().then((t) => vigente && setTemas(t), () => vigente && setTemas('falla'));
    return () => void (vigente = false);
  }, []);
  return temas;
}
