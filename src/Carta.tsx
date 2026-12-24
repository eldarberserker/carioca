import { useContext } from 'react';
import { crearBarajas, nombreCarta } from '../shared/reglas.ts';
import { COLORES } from '../shared/tipos.ts';
import type { Carta, Color } from '../shared/tipos.ts';
import { rutaCarta, rutaReverso } from './rutas.ts';
import { Tema } from './temas.ts';

export const ImagenCarta = ({ carta }: { carta: Carta }) => (
  <img className="carta" src={rutaCarta(useContext(Tema), carta)} alt={nombreCarta(carta)} draggable={false} />
);

export const Reverso = ({ color }: { color: Color }) => (
  <img className="carta" src={rutaReverso(color)} alt={`Reverso ${COLORES[color].nombre.toLowerCase()}`} draggable={false} />
);

/** Descarga la baraja por adelantado para que las cartas aparezcan al instante. */
export function precargar(tema: string, colores: Color[]) {
  const rutas = [...crearBarajas(1).map((c) => rutaCarta(tema, c)), ...colores.map(rutaReverso)];
  for (const r of rutas) new Image().src = r;
}
