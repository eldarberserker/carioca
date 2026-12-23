import { COLORES } from '../shared/tipos.ts';
import type { Carta, Color } from '../shared/tipos.ts';
import { esComodin, nombreCarta } from '../shared/reglas.ts';

const archivo = (c: Carta) => (esComodin(c) ? `comodin-${c.id.at(-1)}` : `${c.palo}${c.valor}`);

export const ImagenCarta = ({ carta }: { carta: Carta }) => (
  <img className="carta" src={`/cartas/${archivo(carta)}.svg`} alt={nombreCarta(carta)} draggable={false} />
);

export const Reverso = ({ color }: { color: Color }) => (
  <img className="carta" src={`/cartas/reverso-${color}.svg`} alt={`Reverso ${COLORES[color].nombre.toLowerCase()}`} draggable={false} />
);

/** Descarga la baraja por adelantado para que las cartas aparezcan al instante. */
export function precargar(colores: Color[]) {
  const nombres = [
    ...['P', 'C', 'D', 'T'].flatMap((p) => Array.from({ length: 13 }, (_, i) => `${p}${i + 1}`)),
    'comodin-1', 'comodin-2', ...colores.map((c) => `reverso-${c}`),
  ];
  for (const n of nombres) new Image().src = `/cartas/${n}.svg`;
}
