// Dónde están las imágenes de las cartas.
import { archivoDe } from '../shared/reglas.ts';
import type { Carta, Color } from '../shared/tipos.ts';

export const rutaArchivo = (tema: string, archivo: string) => `/temas/${tema}/${archivo}.svg`;
export const rutaCarta = (tema: string, carta: Carta) => rutaArchivo(tema, archivoDe(carta));
export const rutaReverso = (color: Color) => `/reversos/${color}.svg`;
