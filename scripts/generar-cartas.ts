// Genera los temas incluidos en SVG (52 cartas y 2 comodines cada uno) y los reversos.
// Solo escribe sus propios archivos: los temas agregados a mano quedan intactos.
// Uso: npm run cartas
import { mkdirSync, writeFileSync } from 'node:fs';
import { COLORES } from '../shared/tipos.ts';
import { colorDe, comodin, ESTILO, esquinas, lienzo, palo } from './dibujo.ts';
import type { Letra, Palo, Tema } from './dibujo.ts';
import { cyberpunk } from './temas/cyberpunk.ts';
import { gatos } from './temas/gatos.ts';
import { senorDeLosAnillos } from './temas/senor-de-los-anillos.ts';
import { tradicional } from './temas/tradicional.ts';

const TEMAS: Tema[] = [senorDeLosAnillos, tradicional, gatos, cyberpunk];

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
const PUBLICO = new URL('../public/', import.meta.url);
let total = 0;
const guardar = (ruta: string, svg: string) => {
  writeFileSync(new URL(`${ruta}.svg`, PUBLICO), svg);
  total++;
};

const ETIQUETA = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
for (const tema of TEMAS) {
  const estilo = tema.estilo ?? ESTILO;
  const carpeta = `temas/${tema.id}`;
  mkdirSync(new URL(carpeta, PUBLICO), { recursive: true });
  writeFileSync(new URL(`${carpeta}/tema.json`, PUBLICO), `${JSON.stringify({ nombre: tema.nombre })}\n`);
  for (const p of ['P', 'C', 'D', 'T'] as Palo[]) {
    const color = colorDe(p, estilo);
    for (let v = 1; v <= 13; v++) {
      const centro =
        v === 1 ? palo(p, 125, 175, 124, false, color)
        : v > 10 ? tema.figura(ETIQUETA[v] as Letra, p)
        : PIPS[v].map(([x, y]) => palo(p, x, y, 46, y > 175, color)).join('');
      guardar(`${carpeta}/${p}${v}`, lienzo(centro + esquinas(ETIQUETA[v], p, estilo), estilo));
    }
  }
  for (const i of [1, 2] as const) guardar(`${carpeta}/comodin-${i}`, comodin(tema, i));
}
mkdirSync(new URL('reversos', PUBLICO), { recursive: true });
for (const [nombre, c] of Object.entries(COLORES)) guardar(`reversos/${nombre}`, reverso(c.base, c.oscuro, c.claro));
console.log(`${total} imágenes en public/`);
