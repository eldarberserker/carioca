// Utilidades de dibujo que comparten todos los temas.
import { readFileSync } from 'node:fs';
// @ts-ignore opentype.js no publica tipos; solo se usa en este script.
import opentype from 'opentype.js';

export type Palo = 'P' | 'C' | 'D' | 'T';
export type Letra = 'J' | 'Q' | 'K';

/** Colores de una carta. */
export interface Estilo {
  fondo: string;
  borde: string;
  rojo: string;
  negro: string;
  /** un color por pinta, en vez de rojo y negro */
  palos?: Record<Palo, string>;
}

/** Un tema incluido: dibuja el centro de las figuras; las esquinas y las pintas son comunes. */
export interface Tema {
  id: string;
  nombre: string;
  figura: (letra: Letra, palo: Palo) => string;
  comodin: (numero: 1 | 2) => string;
  estilo?: Estilo;
}

export const W = 250;
export const H = 350;

// El texto se convierte en trazados para que se vea igual en todos los equipos.
const woff = readFileSync(new URL('../node_modules/@fontsource/zilla-slab/files/zilla-slab-latin-700-normal.woff', import.meta.url));
const fuente = opentype.parse(woff.buffer.slice(woff.byteOffset, woff.byteOffset + woff.byteLength));

export const n = (v: number) => +v.toFixed(2);

/** Texto centrado en (cx, cy), con ancho máximo opcional. */
export function texto(t: string, cx: number, cy: number, tam: number, color: string, anchoMax = Infinity) {
  const p = fuente.getPath(t, 0, 0, tam);
  const b = p.getBoundingBox();
  const sx = Math.min(1, anchoMax / (b.x2 - b.x1));
  return `<path fill="${color}" transform="translate(${n(cx)} ${n(cy)}) scale(${n(sx)} 1) translate(${n(-(b.x1 + b.x2) / 2)} ${n(-(b.y1 + b.y2) / 2)})" d="${p.toPathData(1)}"/>`;
}

const ROJO = '#c9222f';
const NEGRO = '#1c1c26';

const FORMA: Record<Palo, string> = {
  C: '<path d="M0 46C-10 30-48 8-48-18c0-19 13-28 25-28 11 0 20 7 23 19 3-12 12-19 23-19 12 0 25 9 25 28C48 8 10 30 0 46Z"/>',
  D: '<path d="M0-50C10-31 24-13 39 0 24 13 10 31 0 50-10 31-24 13-39 0-24-13-10-31 0-50Z"/>',
  P: '<path d="M0-50C8-32 46-10 46 14c0 16-11 24-23 24-9 0-16-5-20-12 1 12 6 20 14 24h-34c8-4 13-12 14-24-4 7-11 12-20 12-12 0-23-8-23-24C-46-10-8-32 0-50Z"/>',
  T: '<path d="M-17 50C-8 45-4 36-3 22c-4 8-12 13-21 13A22 22 0 1 1-17-8 23 23 0 1 1 17-8 22 22 0 1 1 24 35c-9 0-17-5-21-13 1 14 5 23 14 28Z"/>',
};
export const ESTILO: Estilo = { fondo: '#fffefa', borde: '#b9b4aa', rojo: ROJO, negro: NEGRO };
export const colorDe = (p: Palo, e = ESTILO) => e.palos?.[p] ?? (p === 'C' || p === 'D' ? e.rojo : e.negro);

export const palo = (p: Palo, x: number, y: number, tam: number, girar = false, color = colorDe(p)) =>
  `<g fill="${color}" transform="translate(${x} ${y})${girar ? ' rotate(180)' : ''} scale(${n(tam / 100)})">${FORMA[p]}</g>`;

export const girada = (s: string) => `<g transform="rotate(180 ${W / 2} ${H / 2})">${s}</g>`;

export const lienzo = (dentro: string, e = ESTILO) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">` +
  `<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="17" fill="${e.fondo}" stroke="${e.borde}" stroke-width="1.5"/>${dentro}</svg>\n`;

export function esquinas(etiqueta: string, p: Palo, estilo = ESTILO) {
  const color = colorDe(p, estilo);
  const e = texto(etiqueta, 28, 36, 56, color, 41) + palo(p, 28, 76, 30, false, color);
  return e + girada(e);
}

// ---------- Comodín ----------
/** La palabra que se lee en las esquinas de los comodines. */
const PALABRA_COMODIN = 'JOKER';

const estrella = (x: number, y: number, r: number, color: string) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI * i) / 5 - Math.PI / 2;
    const q = i % 2 ? r * 0.45 : r;
    return `${n(x + q * Math.cos(a))},${n(y + q * Math.sin(a))}`;
  });
  return `<polygon points="${pts.join(' ')}" fill="${color}" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`;
};

export function comodin(tema: Tema, numero: 1 | 2) {
  const e = tema.estilo ?? ESTILO;
  const color = numero === 1 ? e.rojo : e.negro;
  const esquina = estrella(28, 32, 17, color) + [...PALABRA_COMODIN].map((l, i) => texto(l, 28, 64 + i * 19, 21, color)).join('');
  return lienzo(tema.comodin(numero) + esquina + girada(esquina), e);
}

// ---------- Trazos de las figuras ----------
export const TINTA = '#241b16';
export const CX = 125;
export const n1 = (v: number) => +v.toFixed(1);

/** Azar con semilla: la misma carta sale siempre igual. */
export function azar(semilla: number) {
  return () => {
    semilla = (semilla + 0x6d2b79f5) | 0;
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}
export type Rnd = () => number;
export const entre = (r: Rnd, a: number, b: number) => a + (b - a) * r();

/** Muchos trazos finos de varios tonos: pelo, barba, piel de abrigo, sombreado. */
export function hebras(r: Rnd, cuantas: number, tonos: string[], grosor: [number, number], trazo: (r: Rnd, t: number) => number[], opacidad = 1) {
  const grupos = tonos.flatMap((color) => [0, 1].map((g) => ({ color, ancho: grosor[g], d: '' })));
  for (let i = 0; i < cuantas; i++) {
    const p = trazo(r, i / (cuantas - 1)).map(n1);
    grupos[Math.floor(r() * grupos.length)].d += `M${p[0]} ${p[1]}C${p.slice(2).join(' ')}`;
  }
  return `<g fill="none" stroke-linecap="round" opacity="${opacidad}">${grupos.map((g) => `<path d="${g.d}" stroke="${g.color}" stroke-width="${g.ancho}"/>`).join('')}</g>`;
}
export const linea = (d: string, ancho = 1, color = TINTA, op = 1) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ''}/>`;
export const forma = (d: string, relleno: string, ancho = 1.1) => `<path d="${d}" fill="${relleno}" stroke="${TINTA}" stroke-width="${ancho}" stroke-linejoin="round"/>`;
