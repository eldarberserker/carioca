// Gatos: J, Q, K y comodines son gatos caracterizados. Cada pinta es un gato distinto.
import { azar, entre, forma, hebras, linea, n1 as n, palo, TINTA } from '../dibujo.ts';
import type { Letra, Palo, Rnd, Tema } from '../dibujo.ts';

const CX = 125;
interface Gato {
  base: string; claro: string; sombra: string; tonos: string[]; ojo: [string, string]; nariz: string;
  /** orejas grandes, o con un mechón en la punta como un lince */
  oreja?: 'grande' | 'mechon';
  largo: boolean; marcas: 'liso' | 'atigrado' | 'siames' | 'parche'; pared: [string, string]; tela: [string, string];
}
const GATO: Record<Palo, Gato> = {
  P: { base: '#33313b', claro: '#5a5766', sombra: '#1b1a21', tonos: ['#22212a', '#4a4856', '#6b6878'], ojo: ['#f6d64a', '#b98a12'], nariz: '#3a2c33', largo: false, marcas: 'liso', pared: ['#cfd9ea', '#8fa3c8'], tela: ['#4b3f8f', '#e8c35a'] },
  C: { base: '#e8954a', claro: '#fbe3c4', sombra: '#b4602a', tonos: ['#c9712f', '#f2b06a', '#fbd9ac'], ojo: ['#8fc46a', '#3f7d3a'], nariz: '#d9777a', largo: true, marcas: 'atigrado', pared: ['#fbe6dc', '#eeb3a4'], tela: ['#a3283a', '#f0cf7a'] },
  D: { base: '#f0e2cb', claro: '#fffaf0', sombra: '#c9ae8a', tonos: ['#d9c4a2', '#f7ecd8', '#b79a76'], ojo: ['#7cc4ee', '#2c6fb5'], nariz: '#5a3f36', largo: false, oreja: 'grande', marcas: 'siames', pared: ['#f7e7c4', '#dfb56a'], tela: ['#1f6f73', '#f2d38a'] },
  T: { base: '#98989a', claro: '#e6e5e2', sombra: '#5f6064', tonos: ['#6d6e73', '#b5b5b6', '#d5d4d2'], ojo: ['#e9b23f', '#a8681a'], nariz: '#c77f7f', largo: true, oreja: 'mechon', marcas: 'atigrado', pared: ['#dcead2', '#9dbf8f'], tela: ['#2f6a45', '#efd08a'] },
};
const NARANJA_Y_NEGRO: Gato = { base: '#f7f1e6', claro: '#ffffff', sombra: '#c8b9a4', tonos: ['#ddd0bd', '#fffaf2', '#b9a88f'], ojo: ['#a7d46a', '#4c8a2f'], nariz: '#de8b8d', largo: false, marcas: 'parche', pared: ['#f6d8cf', '#d98e88'], tela: ['#c3263a', '#f0bf3f'] };
const AZULADO: Gato = { ...GATO.T, oreja: undefined, base: '#7f8ea3', claro: '#dfe6ee', sombra: '#4a5668', tonos: ['#5e6c82', '#a4b1c4', '#c6d0dd'], ojo: ['#f3c14b', '#b87a18'], largo: false, marcas: 'liso', pared: ['#cfe0ea', '#7fa3bd'], tela: ['#26262f', '#5fb0c4'] };

const mancha = (x: number, y: number, rx: number, ry: number, color: string, op: number) =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${color}" opacity="${op}" filter="url(#f)"/>`;
const espejo = (s: string) => `${s}<g transform="translate(250 0) scale(-1 1)">${s}</g>`;
const bola = (x: number, y: number, r: number, color: string, ancho = 1) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${color}" stroke="${TINTA}" stroke-width="${ancho}"/>`;
const joya = (x: number, y: number, r: number, color: string) => bola(x, y, r, color) + `<circle cx="${n(x - r * 0.3)}" cy="${n(y - r * 0.35)}" r="${n(r * 0.28)}" fill="#fff" opacity=".85"/>`;

const DEFS = (g: Gato) => `<defs><clipPath id="v"><rect x="52" y="25" width="146" height="300" rx="16"/></clipPath>` +
  `<filter id="f" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>` +
  `<radialGradient id="p" cy=".36" r=".75"><stop stop-color="${g.pared[0]}"/><stop offset="1" stop-color="${g.pared[1]}"/></radialGradient>` +
  `<radialGradient id="i"><stop offset=".2" stop-color="${g.ojo[0]}"/><stop offset="1" stop-color="${g.ojo[1]}"/></radialGradient>` +
  `<linearGradient id="oro" x2="1" y2=".4"><stop stop-color="#a8751f"/><stop offset=".35" stop-color="#f7dd8c"/><stop offset=".65" stop-color="#d9a53e"/><stop offset="1" stop-color="#8a5d18"/></linearGradient></defs>`;

/** Cabeza de frente, centrada en (125, y). */
function cabeza(g: Gato, y: number, r: Rnd, gesto: 'serio' | 'dulce' | 'altivo' | 'risa') {
  const oscuro = '#4a342c';
  const Y = (v: number) => n(y + v);
  let s = '';
  // orejas
  const pabellon = g.oreja === 'grande' ? `M78 ${Y(-14)}C68 ${Y(-44)} 66 ${Y(-66)} 70 ${Y(-82)}C90 ${Y(-74)} 106 ${Y(-58)} 114 ${Y(-42)}Z` : `M82 ${Y(-18)}C78 ${Y(-44)} 78 ${Y(-62)} 82 ${Y(-74)}C96 ${Y(-68)} 108 ${Y(-56)} 114 ${Y(-42)}Z`;
  if (g.oreja === 'mechon') s += espejo(linea(`M82 ${Y(-72)}Q80 ${Y(-82)} 76 ${Y(-88)}M83 ${Y(-72)}Q83 ${Y(-82)} 81 ${Y(-90)}M85 ${Y(-71)}Q87 ${Y(-80)} 87 ${Y(-86)}`, 2, g.sombra));
  s += espejo(forma(pabellon, g.marcas === 'siames' ? oscuro : g.base, 1.6) + `<path d="M87 ${Y(-30)}C84 ${Y(-46)} 84 ${Y(-56)} 86 ${Y(-64)}C95 ${Y(-59)} 102 ${Y(-52)} 106 ${Y(-42)}Z" fill="${g.marcas === 'siames' ? '#8a6457' : '#dc9f98'}" opacity=".85"/>`) +
    [-1, 1].map((k) => hebras(r, 12, [g.claro, g.tonos[1]], [0.8, 1.3], (q, t) => [CX + k * (38 - t * 16), y - 34 - t * 6, CX + k * (37 - t * 12), y - 44, CX + k * (37 - t * 10), y - 48, CX + k * (38 - t * 12 + entre(q, -2, 2)), y - 54 - q() * 5])).join('');
  if (g.marcas === 'parche') s += `<path d="${pabellon}" fill="#e08a3c" opacity=".9"/><g transform="translate(250 0) scale(-1 1)"><path d="${pabellon}" fill="#3a3236" opacity=".9"/></g>`;
  // contorno, con mejillas peludas si es de pelo largo
  const m = g.largo ? 12 : 0;
  const lado = (k: number) => {
    const X = (v: number) => n(CX + k * v);
    return g.largo
      ? [`${X(50)} ${Y(-20)} ${X(50)} ${Y(-6)}`, `L${X(48 + m)} ${Y(4)}L${X(51)} ${Y(8)}L${X(48 + m)} ${Y(18)}L${X(48)} ${Y(20)}L${X(42 + m)} ${Y(32)}L${X(40)} ${Y(30)}L${X(30 + m)} ${Y(43)}L${X(26)} ${Y(38)}`]
      : [`${X(49)} ${Y(-24)} ${X(50)} ${Y(-4)}`, `C${X(50)} ${Y(16)} ${X(38)} ${Y(30)} ${X(24)} ${Y(38)}`];
  };
  const [a1, a2] = lado(1);
  const izq = g.largo
    ? `L99 ${Y(38)}L${125 - 30 - m} ${Y(43)}L85 ${Y(30)}L${125 - 42 - m} ${Y(32)}L77 ${Y(20)}L${77 - m} ${Y(18)}L74 ${Y(8)}L${77 - m} ${Y(4)}L75 ${Y(-6)}C75 ${Y(-20)} 82 ${Y(-52)} 125 ${Y(-52)}Z`
    : `C87 ${Y(30)} 75 ${Y(16)} 75 ${Y(-4)}C76 ${Y(-24)} 88 ${Y(-52)} 125 ${Y(-52)}Z`;
  const contorno = `M125 ${Y(-52)}C162 ${Y(-52)} ${a1}${a2}Q125 ${Y(48)} ${g.largo ? 99 : 101} ${Y(38)}${izq}`;
  s += forma(contorno, g.base, 1.7) + `<clipPath id="c"><path d="${contorno}"/></clipPath><g clip-path="url(#c)">` +
    mancha(CX, y + 40, 46, 12, g.sombra, 0.6) + mancha(170, y, 12, 40, g.sombra, 0.55) + mancha(80, y + 8, 8, 34, g.sombra, 0.35) + mancha(112, y - 34, 24, 10, g.claro, g.marcas === 'liso' ? 0.35 : 0.5);
  if (g.marcas === 'siames') s += mancha(CX, y + 14, 27, 30, oscuro, 0.95) + mancha(CX, y - 8, 16, 18, oscuro, 0.6);
  if (g.marcas === 'parche') s += `<path d="M70 ${Y(-60)}H120C118 ${Y(-40)} 116 ${Y(-22)} 108 ${Y(-12)}C98 ${Y(2)} 82 ${Y(4)} 70 ${Y(2)}Z" fill="#e08a3c"/><path d="M142 ${Y(-60)}H184V${Y(6)}C164 ${Y(8)} 146 ${Y(-8)} 142 ${Y(-60)}Z" fill="#3a3236"/>`;
  s += hebras(r, g.largo ? 150 : 110, g.tonos, [0.6, 1.1], (q) => { // pelaje: nace del centro del rostro hacia afuera
    const a = q() * Math.PI * 2, d = entre(q, 0.62, 1), x = CX + Math.cos(a) * 46 * d, yy = y - 4 + Math.sin(a) * 44 * d, l = entre(q, 4, 9);
    return [x, yy, x + Math.cos(a) * l * 0.4, yy + Math.sin(a) * l * 0.4, x + Math.cos(a) * l * 0.7, yy + Math.sin(a) * l * 0.7 + 0.5, x + Math.cos(a) * l, yy + Math.sin(a) * l + 1.500];
  }, g.marcas === 'parche' ? 0.4 : 0.75);
  if (g.marcas === 'atigrado') s += espejo(`<path d="M121 ${Y(-54)}l2 24 1.500-24ZM108 ${Y(-52)}c0 10 4 18 9 24-1-10-2-18-3-25ZM74 ${Y(-8)}c8 0 14 3 19 7-7 0-13 0-19-1ZM73 ${Y(6)}c8-1 14 1 19 4-7 1-13 2-18 2ZM78 ${Y(20)}c6-3 11-3 16-1-5 3-10 5-14 6Z" fill="${g.sombra}" opacity=".9"/>`);
  s += '</g>';
  // hocico
  if (g.marcas !== 'siames') s += mancha(CX, y + 22, 21, 13, g.claro, g.marcas === 'liso' ? 0.45 : 0.95);
  // ojos
  const alto = { serio: 10.5, dulce: 12.5, altivo: 8.5, risa: 11.5 }[gesto];
  s += espejo(`<path d="M90 ${Y(-1)}C94 ${Y(-1 - alto)} 110 ${Y(-1 - alto)} 116 ${Y(5)}C108 ${Y(5 + alto * 0.65)} 95 ${Y(5 + alto * 0.55)} 90 ${Y(-1)}Z" fill="url(#i)" stroke="${TINTA}" stroke-width="2"/>` +
    `<ellipse cx="104" cy="${Y(0)}" rx="${gesto === 'dulce' ? 4.6 : 2.8}" ry="${n(alto * 0.68)}" fill="#14100f"/>` +
    linea(`M87 ${Y(-4)}C93 ${Y(-4 - alto)} 110 ${Y(-3 - alto)} 117 ${Y(5)}`, gesto === 'dulce' ? 2.8 : 2.2)) +
    [102, 144].map((x) => `<circle cx="${x}" cy="${Y(-4)}" r="2.200" fill="#fff"/>`).join('');
  if (gesto === 'dulce') s += espejo(linea(`M89 ${Y(-3)}l-6-4M91 ${Y(-7)}l-5-5`, 1.5));
  if (gesto === 'altivo') s += espejo(linea(`M92 ${Y(-16)}Q104 ${Y(-19)} 114 ${Y(-9)}`, 3.2, g.marcas === 'liso' ? g.claro : g.sombra));
  // nariz y boca
  s += forma(`M118.500 ${Y(13)}Q125 ${Y(10.5)} 131.500 ${Y(13)}Q129 ${Y(19)} 125 ${Y(20)}Q121 ${Y(19)} 118.500 ${Y(13)}Z`, g.nariz, 1.2);
  const tinta = g.marcas === 'liso' && g.base < '#4' ? '#0d0c10' : g.marcas === 'siames' ? '#1c1210' : TINTA;
  if (gesto === 'risa') s += forma(`M104 ${Y(22)}Q114 ${Y(29)} 125 ${Y(24)}Q136 ${Y(29)} 146 ${Y(22)}Q142 ${Y(40)} 125 ${Y(41)}Q108 ${Y(40)} 104 ${Y(22)}Z`, '#5a1a22', 1.4) + `<path d="M115 ${Y(37)}Q125 ${Y(29)} 135 ${Y(37)}Q125 ${Y(42)} 115 ${Y(37)}Z" fill="#e58a90"/>` + espejo(forma(`M110 ${Y(25.5)}l2.500 6 3-5Z`, '#fff', 0.7)) + linea(`M125 ${Y(20)}v4`, 1.4, tinta);
  else s += linea(`M125 ${Y(20)}v4M125 ${Y(24)}Q119 ${Y(31)} 112 ${Y(26)}M125 ${Y(24)}Q131 ${Y(31)} 138 ${Y(26)}`, 1.7, tinta);
  s += espejo([0, 1, 2].map((i) => `<circle cx="${112 - i * 4}" cy="${Y(20 + (i % 2) * 3)}" r=".9" fill="${tinta}"/>` + linea(`M106 ${Y(19 + i * 3)}Q84 ${Y(12 + i * 6)} 62 ${Y(12 + i * 10)}`, 0.9, g.base < '#8' || g.marcas === 'siames' ? '#f4efe6' : '#fffaf0') ).join(''));
  return s;
}

/** Achica un gorro o corona para que asomen las orejas. */
const entreOrejas = (s: string, y: number, sx: number, sy = sx, x = CX) => `<g transform="translate(${n(x - CX * sx)} ${n(y * (1 - sy))}) scale(${sx} ${sy})">${s}</g>`;

/** Hombros y pecho peludo. */
const cuerpo = (g: Gato, y: number, r: Rnd) => forma(`M54 335C52 ${y + 60} 74 ${y + 34} 100 ${y + 24}H150C176 ${y + 34} 198 ${y + 60} 196 335Z`, g.base, 1.6) +
  mancha(CX, y + 70, 24, 40, g.claro, 0.7) + hebras(r, 60, g.tonos, [0.8, 1.4], (q) => { const x = entre(q, 92, 158), b = entre(q, y + 36, y + 110); return [x, b, x, b + 4, x + (CX - x) * 0.05, b + 7, x + (CX - x) * 0.1, b + 11]; }, 0.7);
const pata = (g: Gato, x: number, y: number) => forma(`M${x - 13} ${y + 34}C${x - 16} ${y + 8} ${x - 13} ${y} ${x} ${y}S${x + 16} ${y + 8} ${x + 13} ${y + 34}Z`, g.marcas === 'siames' ? '#4a342c' : g.base, 1.5) + linea(`M${x - 5} ${y + 2}v8M${x + 5} ${y + 2}v8`, 1.4);

const barra = (d: string, color: string, ancho = 3.3) => linea(d, ancho + 2.2) + linea(d, ancho, color);
/** Pez que cuelga de la cola, centrado en x. */
const pez = (x: number, y: number, color: string) => forma(`M${x} ${y}L${x - 9} ${y - 12}H${x + 9}ZM${x} ${y - 3}C${x + 14} ${y + 10} ${x + 12} ${y + 30} ${x} ${y + 42}C${x - 12} ${y + 30} ${x - 14} ${y + 10} ${x} ${y - 3}Z`, color, 1.4) + linea(`M${x - 8} ${y + 27}q8 5 16 0M${x - 5} ${y + 9}q5 4 10 0M${x - 6} ${y + 17}q6 4 12 0`, 1) + bola(x - 4, y + 32, 1.6, TINTA, 0) + bola(x + 4, y + 32, 1.6, TINTA, 0);
const ovilloDe = (x: number, y: number, k: number, color: string) => `<g transform="translate(${x} ${y}) scale(${k})">` + bola(0, 0, 19, color, 1.5) + linea('M-17-6Q-1-16 17-6M-18 2Q1-8 18 3M-13 12Q-1 0 14 11M-7-17Q-17-2-9 16M7-17Q19-2 8 17', 1.3, TINTA, 0.65) + '</g>';

/** Lo que lleva cada gato en la pata. */
const OBJETO: Record<Letra, Record<Palo, (g: Gato) => string>> = {
  J: {
    P: (g) => barra('M74 335V178', '#9a6a35') + forma('M75 178L112 190L75 204Z', g.tela[1], 1.4) + palo('P', 86, 191, 15) + bola(74, 175, 4, 'url(#oro)'),
    C: () => pez(76, 236, '#8fb6cf'),
    D: () => barra('M74 335L70 188', '#9a6a35') + linea('M70 188Q90 184 94 214', 1.3) + forma('M94 212C104 218 104 234 94 238C84 234 84 218 94 212Z', '#a9a4a8', 1.3) + linea('M94 238Q98 248 92 254', 1.6) + bola(89, 216, 3.4, '#e3a9a4') + bola(99, 216, 3.4, '#e3a9a4') + bola(91, 222, 1, TINTA, 0) + bola(97, 222, 1, TINTA, 0),
    T: () => barra('M74 335V212', '#9a6a35') + forma('M74 182C84 194 84 204 78 214H70C64 204 64 194 74 182Z', '#dfe3e6', 1.3) + forma('M67 212h14v6H67Z', 'url(#oro)', 1.2),
  },
  Q: {
    P: () => barra('M168 300Q162 256 168 226', '#3f7a4a', 2.6) + forma('M165 256q-15 0-17-12 15-1 17 12Z', '#3f7a4a', 1.2) + forma('M168 230C152 228 150 208 158 200Q163 205 168 198Q173 205 178 200C186 208 184 228 168 230Z', '#d8364a', 1.5) + linea('M158 202Q160 218 168 222Q176 218 178 202M163 208Q168 214 173 208', 1.2),
    C: (g) => '<g transform="rotate(-14 172 262)">' + [-3, -2, -1, 0, 1, 2, 3].map((i) => forma('M172 280L163 226Q172 216 181 226Z', i % 2 ? '#fdf6e6' : g.tela[1], 1.2).replace('<path', `<path transform="rotate(${i * 17} 172 280)"`)).join('') + '</g>',
    D: (g) => barra('M166 300V256', '#d9a53e', 5) + `<ellipse cx="166" cy="232" rx="20" ry="25" fill="url(#oro)" stroke="${TINTA}" stroke-width="1.500"/><ellipse cx="166" cy="232" rx="14.500" ry="19.500" fill="#cfe8f2" stroke="${TINTA}"/>` + linea('M158 238L172 220M162 244L176 226', 2.4, '#fff') + joya(166, 206, 4, g.tela[0]),
    T: () => ovilloDe(158, 256, 1.05, '#e48a9a') + linea('M142 268Q120 274 126 292T104 312', 3.4) + linea('M142 268Q120 274 126 292T104 312', 1.8, '#e48a9a'),
  },
  K: {
    P: () => barra('M168 335V196', '#e0b04a', 4.4) + '<g transform="translate(168 186)">' + bola(0, 0, 11, 'url(#oro)', 1.4) + bola(-9, -11, 5, 'url(#oro)') + bola(0, -15, 5, 'url(#oro)') + bola(9, -11, 5, 'url(#oro)') + '</g>',
    C: () => forma('M162 258V196L168 184L174 196V258Z', '#dfe6ee', 1.5) + linea('M168 192V256', 1) + forma('M150 254h36v8h-36Z', 'url(#oro)', 1.4) + barra('M168 262V304', '#7a2430', 5) + bola(168, 306, 6, 'url(#oro)', 1.3),
    D: () => bola(168, 244, 21, '#2c6fb5', 1.6) + forma('M147 241H189V248H147ZM164.500 223.500H171.500V242H164.500Z', 'url(#oro)', 1.1) + '<g transform="translate(168 214)">' + bola(0, 0, 6, 'url(#oro)') + bola(-6, -7, 3, 'url(#oro)') + bola(0, -9.5, 3, 'url(#oro)') + bola(6, -7, 3, 'url(#oro)') + '</g>',
    T: () => barra('M168 335V232', '#e0b04a', 4.4) + pez(168, 190, 'url(#oro)'),
  },
};
/** Inclinación de la cabeza, en grados. */
const GIRO: Record<Letra, Record<Palo, number>> = { J: { P: 6, C: -7, D: 5, T: 0 }, Q: { P: -6, C: 0, D: 7, T: -4 }, K: { P: 0, C: 4, D: -5, T: 5 } };
const girar = (s: string, y: number, grados: number) => (grados ? `<g transform="rotate(${grados} 125 ${y + 36})">${s}</g>` : s);

const pluma = (color: string, y: number) => forma(`M154 ${y}C172 ${y - 14} 184 ${y - 34} 180 ${y - 56}C164 ${y - 46} 150 ${y - 28} 148 ${y - 4}Z`, color, 1.4) + linea(`M151 ${y - 2}C162 ${y - 18} 172 ${y - 36} 178 ${y - 52}M160 ${y - 14}l10-2M165 ${y - 22}l9-3M157 ${y - 14}l-2-10M163 ${y - 24}l-1-10`, 0.9);

function paje(g: Gato, r: Rnd, p: Palo) {
  const y = 148, [a, b] = g.tela;
  const jubon = forma(`M62 335C62 ${y + 70} 80 ${y + 46} 102 ${y + 38}H148C170 ${y + 46} 188 ${y + 70} 188 335Z`, a, 1.5) + [0, 1, 2, 3].map((i) => bola(CX, y + 74 + i * 22, 4, 'url(#oro)')).join('') + espejo(linea(`M112 ${y + 58}L104 335M96 ${y + 58}L84 335`, 2.4, b));
  const golilla = Array.from({ length: 9 }, (_, i) => { const t = i / 8 * 2 - 1; return forma(`M${n(CX + t * 44 - 7)} ${n(y + 42 - t * t * 8)}q-5 20 7 22 12-2 7-22Z`, '#fffaf0', 1.2); }).join('');
  const boina = forma(`M74 ${y - 42}C62 ${y - 78} 96 ${y - 98} 132 ${y - 94}C172 ${y - 90} 186 ${y - 66} 172 ${y - 42}C146 ${y - 58} 104 ${y - 58} 74 ${y - 42}Z`, a, 1.6) + forma(`M78 ${y - 40}C104 ${y - 56} 146 ${y - 56} 172 ${y - 40}L170 ${y - 32}C146 ${y - 47} 104 ${y - 47} 80 ${y - 32}Z`, b, 1.3) + linea(`M96 ${y - 82}Q88 ${y - 72} 90 ${y - 60}M126 ${y - 88}Q122 ${y - 76} 124 ${y - 64}`, 1, TINTA, 0.5);
  return cuerpo(g, y, r) + jubon + girar(cabeza(g, y, r, 'serio') + entreOrejas(pluma('#f3ead6', y - 48) + boina + joya(152, y - 52, 5, b), y - 36, 0.7, 0.8, 131), y, GIRO.J[p]) + golilla + OBJETO.J[p](g) + pata(g, 76, 270);
}

function dama(g: Gato, r: Rnd, p: Palo) {
  const y = 142, [a, b] = g.tela;
  const vestido = forma(`M56 335C60 ${y + 84} 78 ${y + 66} 92 ${y + 62}Q125 ${y + 104} 158 ${y + 62}C172 ${y + 66} 190 ${y + 84} 194 335Z`, a, 1.5) + espejo(linea(`M96 ${y + 68}C88 ${y + 110} 84 ${y + 140} 82 335`, 1.2, TINTA, 0.5)) +
    linea(`M92 ${y + 62}Q125 ${y + 104} 158 ${y + 62}`, 6) + linea(`M92 ${y + 62}Q125 ${y + 104} 158 ${y + 62}`, 3.6, b) + [0, 1, 2, 3].map((i) => `<path d="M125 ${y + 96 + i * 22}l7 9-7 9-7-9Z" fill="${b}" stroke="${TINTA}" stroke-width="1"/>`).join('');
  const collar = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => bola(CX + i * 8, y + 60 - i * i * 1.2, 4, '#fdf6e6')).join('') + joya(CX, y + 71, 7, a);
  const tiara = forma(`M84 ${y - 36}Q90 ${y - 58} 96 ${y - 54}Q104 ${y - 74} 112 ${y - 62}L125 ${y - 92}L138 ${y - 62}Q146 ${y - 74} 154 ${y - 54}Q160 ${y - 58} 166 ${y - 36}Q125 ${y - 58} 84 ${y - 36}Z`, 'url(#oro)', 1.5) + joya(CX, y - 64, 6, a) + [101, 149].map((x) => joya(x, y - 54, 4, '#fdf6e6')).join('') + bola(CX, y - 93, 3.5, '#fdf6e6');
  const aros = espejo(linea(`M80 ${y - 40}v8`, 1.4) + joya(80, y - 28, 4, b));
  return cuerpo(g, y, r) + vestido + collar + girar(cabeza(g, y, r, 'dulce') + aros + tiara, y, GIRO.Q[p]) + OBJETO.Q[p](g) + pata(g, 166, 272);
}

function rey(g: Gato, r: Rnd, p: Palo) {
  const y = 146, [a, b] = g.tela;
  const melena = hebras(r, 190, g.tonos, [1.4, 2.4], (q, t) => { const an = Math.PI * (-0.12 + 1.24 * t), c = -Math.cos(an), s = Math.sin(an), d = entre(q, 58, 74); return [CX + c * 34, y + s * 30, CX + c * 48, y + s * 40 + 6, CX + c * d * 0.9, y + s * d * 0.8 + 6, CX + c * d, y + s * d + entre(q, 4, 14)]; });
  const capa = forma(`M50 335V${y + 82}C66 ${y + 52} 90 ${y + 44} 104 ${y + 42}H146C160 ${y + 44} 184 ${y + 52} 200 ${y + 82}V335Z`, a, 1.5);
  const armino = forma(`M58 ${y + 78}C72 ${y + 44} 178 ${y + 44} 192 ${y + 78}C186 ${y + 100} 150 ${y + 112} 125 ${y + 112}S64 ${y + 100} 58 ${y + 78}Z`, '#fbf6ea', 1.5) + [[74, 82], [92, 92], [112, 99], [138, 99], [158, 92], [176, 82]].map(([x, d]) => `<path d="M${x} ${y + d - 4}l3 9q-3 3-6 0Z" fill="${TINTA}"/>`).join('') +
    forma(`M108 ${y + 112}H142L150 335H100Z`, '#fbf6ea', 1.4) + [0, 1, 2].map((i) => `<path d="M${117 + (i % 2) * 14} ${y + 130 + i * 18}l3 9q-3 3-6 0Z" fill="${TINTA}"/>`).join('');
  const medalla = linea(`M88 ${y + 66}Q125 ${y + 112} 162 ${y + 66}`, 5) + linea(`M88 ${y + 66}Q125 ${y + 112} 162 ${y + 66}`, 3, '#e9c25a') + bola(CX, y + 96, 11, 'url(#oro)', 1.4) + joya(CX, y + 96, 5.5, b === '#e8c35a' ? '#a3283a' : a);
  const corona = forma(`M82 ${y - 38}L72 ${y - 86}L96 ${y - 64}L104 ${y - 100}L125 ${y - 72}L146 ${y - 100}L154 ${y - 64}L178 ${y - 86}L168 ${y - 38}Q125 ${y - 60} 82 ${y - 38}Z`, 'url(#oro)', 1.7) + forma(`M82 ${y - 38}Q125 ${y - 60} 168 ${y - 38}V${y - 28}Q125 ${y - 49} 82 ${y - 28}Z`, a, 1.4) +
    [[72, 86], [104, 100], [146, 100], [178, 86]].map(([x, d]) => bola(x, y - d, 4.5, '#fdf6e6', 1.2)).join('') + joya(CX, y - 47, 5, '#d8364a') + [100, 150].map((x) => joya(x, y - 42, 3.6, '#5fb0e0')).join('');
  return melena + capa + armino + medalla + girar(cabeza(g, y, r, 'altivo') + entreOrejas(corona, y - 32, 0.66, 0.8), y, GIRO.K[p]) + OBJETO.K[p](g) + pata(g, 168, 262);
}

function bufon(g: Gato, r: Rnd) {
  const y = 152, [a, b] = g.tela;
  const cascabel = (x: number, yy: number) => bola(x, yy, 7, 'url(#oro)', 1.4) + linea(`M${x - 5} ${yy + 1}h10M${x} ${yy + 1}v5`, 1.2);
  const traje = forma(`M56 335C56 ${y + 74} 78 ${y + 48} 102 ${y + 40}H125V335Z`, a, 1.5) + forma(`M194 335C194 ${y + 74} 172 ${y + 48} 148 ${y + 40}H125V335Z`, b, 1.5) + [0, 1, 2].map((i) => bola(CX, y + 88 + i * 24, 5, 'url(#oro)', 1.2)).join('');
  const cuello = Array.from({ length: 7 }, (_, i) => { const t = i - 3, x = CX + t * 14, d = 54 - t * t * 1.6; return forma(`M${x - 10} ${y + d - 6}h20l${t * 2 - 10} 34Z`, i % 2 ? a : b, 1.4) + cascabel(x + t * 2, y + d + 30); }).join('');
  const gorro = forma(`M84 ${y - 36}C72 ${y - 84} 58 ${y - 78} 62 ${y - 40}C50 ${y - 92} 74 ${y - 122} 104 ${y - 108}L125 ${y - 92}V${y - 48}Q104 ${y - 48} 84 ${y - 36}Z`, a, 1.6) + forma(`M166 ${y - 36}C178 ${y - 84} 192 ${y - 78} 188 ${y - 40}C200 ${y - 92} 176 ${y - 122} 146 ${y - 108}L125 ${y - 92}V${y - 48}Q146 ${y - 48} 166 ${y - 36}Z`, b, 1.6) +
    forma(`M82 ${y - 36}Q125 ${y - 62} 168 ${y - 36}V${y - 26}Q125 ${y - 50} 82 ${y - 26}Z`, '#fffaf0', 1.4) + cascabel(62, y - 34) + cascabel(188, y - 34);
  // juega con un ovillo
  const ovillo = ovilloDe(125, 304, 1, b);
  return cuerpo(g, y, r) + traje + cabeza(g, y, r, 'risa') + cuello + entreOrejas(gorro, y - 30, 0.76, 0.86) + ovillo + pata(g, 94, 286) + pata(g, 156, 286);
}

function cuadro(g: Gato, dentro: string) {
  const [a, b] = g.tela;
  const rayos = Array.from({ length: 16 }, (_, i) => `<path d="M125 130L${n(125 + Math.cos((i / 8) * Math.PI) * 260)} ${n(130 + Math.sin((i / 8) * Math.PI) * 260)}L${n(125 + Math.cos(((i + 0.5) / 8) * Math.PI) * 260)} ${n(130 + Math.sin(((i + 0.5) / 8) * Math.PI) * 260)}Z" fill="#fff" opacity=".16"/>`).join('');
  return DEFS(g) + `<g clip-path="url(#v)"><rect x="52" y="25" width="146" height="300" fill="url(#p)"/>${rayos}${dentro}</g>` +
    `<rect x="52" y="25" width="146" height="300" rx="16" fill="none" stroke="${a}" stroke-width="4"/><rect x="52" y="25" width="146" height="300" rx="16" fill="none" stroke="${b}" stroke-width="1.500"/>`;
}

export const gatos: Tema = {
  id: 'gatos',
  nombre: 'Gatos',
  figura(letra: Letra, p) {
    const g = GATO[p], r = azar('PCDT'.indexOf(p) * 100 + 'JQK'.indexOf(letra) * 10 + 3);
    return cuadro(g, { J: paje, Q: dama, K: rey }[letra](g, r, p));
  },
  comodin(numero) {
    const g = numero === 1 ? NARANJA_Y_NEGRO : AZULADO;
    return cuadro(g, bufon(g, azar(numero)));
  },
};
