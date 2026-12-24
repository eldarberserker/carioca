// Temas de cartas: cada carpeta completa es una opción, sin registrarla en el código.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { archivoDe, crearBarajas } from '../shared/reglas.ts';
import { TEMA_POR_DEFECTO } from '../shared/tipos.ts';
import type { TemaCartas } from '../shared/tipos.ts';

const ARCHIVOS = crearBarajas(1).map((c) => `${archivoDe(c)}.svg`);

function nombreDe(carpeta: string, id: string) {
  try {
    const { nombre } = JSON.parse(readFileSync(join(carpeta, id, 'tema.json'), 'utf8'));
    if (typeof nombre === 'string' && nombre.trim()) return nombre.trim().slice(0, 40);
  } catch { /* sin tema.json, o no se puede leer: sirve el nombre de la carpeta */ }
  const texto = id.replaceAll('-', ' ').trim();
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function problemaDe(carpeta: string, id: string) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) return 'el nombre de la carpeta solo puede tener minúsculas sin tilde, números y guiones';
  const hay = new Set(readdirSync(join(carpeta, id)));
  const faltan = ARCHIVOS.filter((a) => !hay.has(a));
  return faltan.length ? `falta ${faltan.slice(0, 5).join(', ')}${faltan.length > 5 ? ` y ${faltan.length - 5} más` : ''}` : null;
}

/** Los temas que se pueden usar: primero el de por defecto y luego por nombre. */
export function leerTemas(carpeta: string, avisar: (id: string, problema: string) => void): TemaCartas[] {
  if (!existsSync(carpeta)) return [];
  const temas: TemaCartas[] = [];
  for (const id of readdirSync(carpeta)) {
    try {
      if (id.startsWith('.') || !statSync(join(carpeta, id)).isDirectory()) continue;
      const problema = problemaDe(carpeta, id);
      if (problema) avisar(id, problema);
      else temas.push({ id, nombre: nombreDe(carpeta, id) });
    } catch (e) {
      avisar(id, `no se puede leer (${(e as Error).message})`);
    }
  }
  const primero = (t: TemaCartas) => Number(t.id !== TEMA_POR_DEFECTO);
  return temas.sort((a, b) => primero(a) - primero(b) || a.nombre.localeCompare(b.nombre, 'es'));
}

/**
 * La lista de temas. En desarrollo (`enVivo`) relee la carpeta en cada consulta; en producción la lee
 * una vez, igual que los archivos de la web, para no ofrecer cartas que todavía no se pueden descargar.
 */
export function abrirTemas(carpeta: string, enVivo: boolean): () => TemaCartas[] {
  const avisos = new Map<string, string>();
  const leer = () => {
    const vigentes = new Set<string>();
    const temas = leerTemas(carpeta, (id, problema) => {
      vigentes.add(id);
      if (avisos.get(id) === problema) return;
      avisos.set(id, problema);
      console.warn(`Tema de cartas "${id}" no disponible: ${problema}.`);
    });
    for (const id of avisos.keys()) if (!vigentes.has(id)) avisos.delete(id);
    return temas;
  };
  const inicial = leer();
  if (!inicial.some((t) => t.id === TEMA_POR_DEFECTO)) console.warn(`Falta el tema de cartas por defecto en ${carpeta}.`);
  return enVivo ? leer : () => inicial;
}
