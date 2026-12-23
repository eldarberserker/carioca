// Genera la baraja francesa completa en SVG: 52 cartas, 2 comodines y los reversos.
// Uso: npm run cartas
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-ignore opentype.js no publica tipos; solo se usa en este script.
import opentype from 'opentype.js';
import { COLORES } from '../shared/tipos.ts';
import { criatura, retrato } from './figuras.ts';
import type { Letra, Palo } from './figuras.ts';

const W = 250;
const H = 350;
const SALIDA = new URL('../public/cartas/', import.meta.url);
mkdirSync(SALIDA, { recursive: true });

// El texto se convierte en trazados para que se vea igual en todos los equipos.
const woff = readFileSync(new URL('../node_modules/@fontsource/zilla-slab/files/zilla-slab-latin-700-normal.woff', import.meta.url));
const fuente = opentype.parse(woff.buffer.slice(woff.byteOffset, woff.byteOffset + woff.byteLength));

const n = (v: number) => +v.toFixed(2);

/** Texto centrado en (cx, cy), con ancho máximo opcional. */
function texto(t: string, cx: number, cy: number, tam: number, color: string, anchoMax = Infinity) {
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
const colorDe = (p: Palo) => (p === 'C' || p === 'D' ? ROJO : NEGRO);

const palo = (p: Palo, x: number, y: number, tam: number, girar = false, color = colorDe(p)) =>
  `<g fill="${color}" transform="translate(${x} ${y})${girar ? ' rotate(180)' : ''} scale(${n(tam / 100)})">${FORMA[p]}</g>`;

const girada = (s: string) => `<g transform="rotate(180 ${W / 2} ${H / 2})">${s}</g>`;

const lienzo = (dentro: string, fondo = '#fffefa') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">` +
  `<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="17" fill="${fondo}" stroke="#b9b4aa" stroke-width="1.5"/>${dentro}</svg>\n`;

function esquinas(etiqueta: string, p: Palo) {
  const e = texto(etiqueta, 28, 36, 56, colorDe(p), 41) + palo(p, 28, 76, 30);
  return e + girada(e);
}

// ---------- Cartas numéricas ----------
const I = 84, M = 125, R = 166; // columnas
const PIPS: Record<number, [number, number][]> = {
  2: [[M, 66], [M, 284]],
  3: [[M, 66], [M, 175], [M, 284]],
  4: [[I, 66], [R, 66], [I, 284], [R, 284]],
  5: [[I, 66], [R, 66], [M, 175], [I, 284], [R, 284]],
  6: [[I, 66], [R, 66], [I, 175], [R, 175], [I, 284], [R, 284]],
  7: [[I, 66], [R, 66], [M, 120], [I, 175], [R, 175], [I, 284], [R, 284]],
  8: [[I, 66], [R, 66], [M, 120], [I, 175], [R, 175], [M, 230], [I, 284], [R, 284]],
  9: [[I, 62], [R, 62], [I, 137], [R, 137], [M, 175], [I, 213], [R, 213], [I, 288], [R, 288]],
  10: [[I, 62], [R, 62], [M, 99], [I, 137], [R, 137], [I, 213], [R, 213], [M, 251], [I, 288], [R, 288]],
};

// ---------- Comodín ----------
const estrella = (x: number, y: number, r: number, color: string) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI * i) / 5 - Math.PI / 2;
    const q = i % 2 ? r * 0.45 : r;
    return `${n(x + q * Math.cos(a))},${n(y + q * Math.sin(a))}`;
  });
  return `<polygon points="${pts.join(' ')}" fill="${color}" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`;
};

function comodin(color: string, gema: string) {
  const esquina = estrella(28, 32, 17, color) + [...'COMODÍN'].map((l, i) => texto(l, 28, 64 + i * 19, 21, color)).join('');
  return lienzo(criatura(gema) + esquina + girada(esquina));
}

// ---------- Reverso ----------
function reverso(base: string, oscuro: string, claro: string) {
  const palos: [Palo, number, number][] = [['P', 125, 137], ['C', 163, 175], ['T', 125, 213], ['D', 87, 175]];
  return lienzo(
    `<defs><pattern id="r" width="24" height="24" patternUnits="userSpaceOnUse" x="125" y="175">` +
    `<rect width="24" height="24" fill="${base}"/>` +
    `<path d="M12 0L24 12 12 24 0 12Z" fill="${oscuro}"/><path d="M12 5l7 7-7 7-7-7Z" fill="none" stroke="${claro}" stroke-width="1.500"/>` +
    `<circle cx="12" cy="12" r="1.800" fill="${claro}"/><circle r="2" fill="${claro}"/><circle cx="24" r="2" fill="${claro}"/><circle cy="24" r="2" fill="${claro}"/><circle cx="24" cy="24" r="2" fill="${claro}"/>` +
    `</pattern></defs>` +
    `<rect x="13" y="13" width="224" height="324" rx="9" fill="url(#r)" stroke="${oscuro}" stroke-width="3"/>` +
    `<rect x="21" y="21" width="208" height="308" rx="5" fill="none" stroke="${claro}" stroke-width="2"/>` +
    `<path d="M125 88l82 87-82 87-82-87Z" fill="${oscuro}" stroke="${claro}" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M125 101l70 74-70 74-70-74Z" fill="${base}" stroke="${claro}" stroke-width="1.500"/>` +
    palos.map(([p, x, y]) => palo(p, x, y, 30, false, claro)).join('') +
    `<circle cx="125" cy="175" r="9" fill="${claro}"/><circle cx="125" cy="175" r="4" fill="${oscuro}"/>`,
  );
}

// ---------- Escribir archivos ----------
let total = 0;
const guardar = (nombre: string, svg: string) => {
  writeFileSync(new URL(`${nombre}.svg`, SALIDA), svg);
  total++;
};

const ETIQUETA = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
for (const p of ['P', 'C', 'D', 'T'] as Palo[]) {
  for (let v = 1; v <= 13; v++) {
    const centro =
      v === 1 ? palo(p, 125, 175, 124)
      : v > 10 ? retrato(ETIQUETA[v] as Letra, p)
      : PIPS[v].map(([x, y]) => palo(p, x, y, 46, y > 175)).join('');
    guardar(`${p}${v}`, lienzo(centro + esquinas(ETIQUETA[v], p)));
  }
}
guardar('comodin-1', comodin(ROJO, '#a3242c'));
guardar('comodin-2', comodin(NEGRO, '#2f6f86'));
for (const [nombre, c] of Object.entries(COLORES)) guardar(`reverso-${nombre}`, reverso(c.base, c.oscuro, c.claro));
console.log(`${total} imágenes en public/cartas`);
