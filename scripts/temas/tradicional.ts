// Tradicional: figuras de doble cabeza, con colores planos y contorno grueso, como en los naipes clásicos.
import { forma, girada, linea, palo } from '../dibujo.ts';
import type { Letra, Palo, Tema } from '../dibujo.ts';

const AZUL = '#23448f', ROJO = '#c8262f', ORO = '#f2bd36', VERDE = '#1f7a4c', PIEL = '#f8dfc3', BLANCO = '#fffdf6', NEGRO = '#1c1a1c';
const G = 1.5; // contorno

interface Traje { manto: string; banda: string; pelo: string; punto: string }
const TRAJE: Record<Palo, Traje> = {
  P: { manto: AZUL, banda: ROJO, pelo: '#e9e2d0', punto: ORO },
  C: { manto: ROJO, banda: AZUL, pelo: '#e8b445', punto: ORO },
  D: { manto: ROJO, banda: VERDE, pelo: '#b5652a', punto: ORO },
  T: { manto: VERDE, banda: ROJO, pelo: '#6b4327', punto: ORO },
};
const espejo = (s: string) => `${s}<g transform="translate(250 0) scale(-1 1)">${s}</g>`;
const punto = (x: number, y: number, r: number, color: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${NEGRO}" stroke-width="1"/>`;

/** Rostro plano, con la mirada de lado de los naipes. */
function rostro(mujer: boolean) {
  return forma('M107 74C106 98 113 113 125 113S144 98 143 74C141 60 109 60 107 74Z', PIEL, G) +
    linea('M111 81Q116 77 121.500 81Q116 84.500 111 81ZM129 81Q134 77 139.500 81Q134 84.500 129 81Z', 1) +
    `<circle cx="117.500" cy="81" r="1.900" fill="${NEGRO}"/><circle cx="135.500" cy="81" r="1.900" fill="${NEGRO}"/>` +
    linea('M110 76Q116 71.500 122 75M128 75Q134 71.500 140 76', mujer ? 1.1 : 1.8) + linea('M126 79L129 92Q126 95 122.500 93', 1.2) +
    forma('M119.500 101Q122.500 98.500 125 100Q127.500 98.500 130.500 101Q125 105.500 119.500 101Z', ROJO, 0.7) +
    (mujer ? `<circle cx="113" cy="93" r="3.200" fill="${ROJO}" opacity=".28"/><circle cx="137" cy="93" r="3.200" fill="${ROJO}" opacity=".28"/>` : '');
}
/** Pelo a los lados, terminado en un rulo. */
const rulos = (color: string, largo: number) => espejo(
  forma(`M108 66C97 70 97 86 98 ${largo - 12}C98 ${largo} 86 ${largo + 2} 86 ${largo - 7}C86 ${largo - 13} 93 ${largo - 13} 93 ${largo - 8}C82 ${largo - 24} 86 60 108 58Z`, color, G) + linea(`M103 66C92 74 93 88 93 ${largo - 16}M106 63C96 67 96 80 96 ${largo - 12}`, 0.9));

function corona(base: string) {
  return forma('M101 62L95 36L108 47L113 31L125 45L137 31L142 47L155 36L149 62Q125 54 101 62Z', ORO, G) +
    forma('M101 62Q125 54 149 62V69Q125 61 101 69Z', base, G) + [[95, 35], [113, 30], [137, 30], [155, 35]].map(([x, y]) => punto(x, y, 3, ORO)).join('') +
    [110, 125, 140].map((x, i) => `<path d="M${x} ${i === 1 ? 58 : 60}l3 3.500-3 3.500-3-3.500Z" fill="${ORO}"/>`).join('');
}

/** Manto en paneles; el centro lleva rombos y el borde, una franja a rayas. */
function manto(t: Traje, cuello: string) {
  let s = forma('M50 210V146C62 126 84 118 104 114H146C166 118 188 126 200 146V210Z', t.manto, G);
  s += espejo(forma('M104 114L84 119L74 210H94L112 122Z', t.banda, G) + [0, 1, 2, 3, 4].map((i) => punto(92 - i * 1.7, 131 + i * 14, 2.8, t.punto)).join('') +
    forma('M50 146C56 136 64 130 72 126L64 210H50Z', ORO, G) + [0, 1, 2, 3, 4, 5].map((i) => linea(`M${50} ${152 + i * 10}L${70 - i} ${140 + i * 10}`, 2, i % 2 ? t.banda : NEGRO)).join(''));
  s += forma('M112 116H138L148 210H102Z', BLANCO, G);
  for (let i = 0; i < 6; i++) s += `<path d="M125 ${122 + i * 15}l7 7.500-7 7.500-7-7.500Z" fill="${i % 2 ? t.banda : t.manto}" stroke="${NEGRO}" stroke-width=".9"/>`;
  return s + cuello;
}
const armino = () => forma('M99 112C108 122 142 122 151 112L158 122C142 136 108 136 92 122Z', BLANCO, G) + [102, 113, 125, 137, 148].map((x) => `<path d="M${x} ${x === 125 ? 123 : 121}l2 6h-4Z" fill="${NEGRO}"/>`).join('');
const golilla = () => Array.from({ length: 7 }, (_, i) => forma(`M${104 + i * 7} ${113 + (3 - Math.abs(i - 3)) * 1.5}q-6 9 0 13q6-4 0-13Z`, BLANCO, 1.1)).join('');
const mano = (x: number, y: number) => forma(`M${x - 9} ${y}q0-8 9-8t9 8v9q-9 5-18 0Z`, PIEL, G) + linea(`M${x - 8} ${y - 1}h15M${x - 8} ${y + 3}h16M${x - 7} ${y + 7}h14`, 0.9) + forma(`M${x - 11} ${y + 8}h22v8h-22Z`, BLANCO, G);

const espada = (x: number) => forma(`M${x - 4} 136V48L${x} 38L${x + 4} 48V136Z`, '#dfe6ee', G) + linea(`M${x} 46V134`, 0.8) + forma(`M${x - 13} 128h26v6h-26Z`, ORO, G) + punto(x, 158, 4.5, ORO);
const hacha = (x: number) => forma(`M${x - 2.5} 160V40h5V160Z`, '#9a6a35', G) + forma(`M${x + 2} 48C${x + 10} 46 ${x + 14} 40 ${x + 15} 36C${x + 21} 50 ${x + 21} 66 ${x + 15} 80C${x + 14} 74 ${x + 10} 70 ${x + 2} 68Z`, '#dfe6ee', G);
const cetro = (x: number) => forma(`M${x - 2.5} 160V56h5V160Z`, ORO, G) + punto(x, 49, 8, ROJO) + forma(`M${x - 2} 41v-5h-4v-4h4v-4h4v4h4v4h-4v5Z`, ORO, 1);
const orbe = (x: number) => punto(x, 126, 13, AZUL) + linea(`M${x - 13} 126h26M${x} 113v13`, 3, ORO) + forma(`M${x - 2} 113v-5h-4v-4h4v-4h4v4h4v4h-4v5Z`, ORO, 1);
const alabarda = (x: number) => forma(`M${x - 2.5} 200V62h5V200Z`, '#9a6a35', G) + forma(`M${x} 32L${x + 5} 62H${x - 5}Z`, '#dfe6ee', G) + forma(`M${x + 2} 64q14-2 14-12 6 14 0 28-2-8-14-8Z`, '#dfe6ee', G) + forma(`M${x - 2} 66l-12 5 12 5Z`, '#dfe6ee', G);
const hoja = (x: number) => forma(`M${x - 2} 200V84h4V200Z`, VERDE, 1) + forma(`M${x} 38c14 12 14 34 0 48c-14-14-14-36 0-48Z`, VERDE, G) + linea(`M${x} 46v44M${x} 58l6-5M${x} 58l-6-5M${x} 70l7-6M${x} 70l-7-6`, 0.9);
function flor(x: number, y: number, color: string) {
  return linea(`M${x} ${y}Q${x - 3} ${y + 20} ${x} ${y + 40}`, 4) + linea(`M${x} ${y}Q${x - 3} ${y + 20} ${x} ${y + 40}`, 2, VERDE) + forma(`M${x - 1} ${y + 22}q-12-2-13-10 11-1 13 10Z`, VERDE, 1) +
    [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - 7}" rx="5.500" ry="7" transform="rotate(${a} ${x} ${y})" fill="${color}" stroke="${NEGRO}" stroke-width="1"/>`).join('') + punto(x, y, 3.8, ORO);
}

/** Lo que lleva cada figura en la mano: así se distinguen aunque compartan colores. */
const OBJETO: Record<Letra, Record<Palo, () => string>> = {
  J: { P: () => alabarda(174), C: () => hoja(180), D: () => hacha(176), T: () => alabarda(174) + linea('M168 88q-8 6-2 12t-2 12', 3, ROJO) },
  Q: { P: () => cetro(180), C: () => flor(178, 100, ROJO), D: () => flor(178, 100, BLANCO), T: () => flor(178, 100, '#e48aa0') },
  K: { P: () => espada(178), C: () => espada(178) + punto(178, 131, 4, ROJO), D: () => hacha(176), T: () => orbe(178) },
};

function medio(letra: Letra, p: Palo) {
  const t = TRAJE[p];
  const conObjeto = OBJETO[letra][p]() + mano(letra === 'J' ? (p === 'C' ? 180 : 175) : 177, 144);
  if (letra === 'K') {
    const barba = forma('M107 88C105 112 107 130 116 142Q121 134 125 146Q129 134 134 142C143 130 145 112 143 88C140 99 134 97 125 96S110 99 107 88Z', t.pelo, G) +
      linea('M112 102C111 116 114 126 117 134M119 107C118 118 120 126 122 132M131 107C132 118 130 126 128 132M138 102C139 116 136 126 133 134', 0.9) +
      forma('M125 97C118 92 111 96 108 103C115 105 121 103 125 100C129 103 135 105 142 103C139 96 132 92 125 97Z', t.pelo, 1.1) + forma('M120.500 104.500Q125 102.500 129.500 104.500Q125 108.500 120.500 104.500Z', ROJO, 0.7);
    return manto(t, armino()) + rulos(t.pelo, 116) + rostro(false) + barba + corona(t.banda) + conObjeto;
  }
  if (letra === 'Q') {
    const velo = forma('M125 46C96 46 88 70 86 124C96 130 104 128 108 120V72H142V120C146 128 154 130 164 124C162 70 154 46 125 46Z', t.banda, G) + espejo(linea('M97 64C92 80 92 104 92 122', 2, ORO));
    const pelo = espejo(forma('M125 58C108 57 100 68 101 84C102 96 97 104 101 112C110 112 111 98 108 86C108 74 114 68 125 66Z', t.pelo, G) + linea('M118 61C107 65 104 76 105 88C105 98 102 104 103 109', 0.9));
    const cuello = forma('M117 108V120Q125 130 133 120V108Z', PIEL, 1.1) + linea('M110 118Q125 138 140 118', 3.4) + linea('M110 118Q125 138 140 118', 1.8, ORO) + punto(125, 130, 3.6, t.banda);
    return manto(t, cuello) + velo + rostro(true) + pelo + `<g transform="translate(18.750 9) scale(.85)">${corona(t.manto)}</g>` + conObjeto;
  }
  const boina = forma('M95 64C90 44 112 36 132 38C154 40 162 52 154 64C138 56 112 56 95 64Z', t.manto, G) + forma('M96 64C112 55 138 55 154 64V70C138 62 112 62 96 70Z', ORO, G) +
    forma('M146 54C160 40 158 28 148 20C146 32 138 40 142 54Z', t.banda, G) + linea('M145 52C151 42 151 32 149 25', 0.9);
  return manto(t, golilla()) + rulos(t.pelo, 110) + rostro(false) + boina + conObjeto;
}

const DEFS = '<defs><clipPath id="mitad"><path d="M53 26H197V145L53 205Z"/></clipPath></defs>';
function doble(s: string, color: string, fondo = BLANCO) {
  const m = `<g clip-path="url(#mitad)">${s}</g>`;
  return `${DEFS}<rect x="52" y="25" width="146" height="300" fill="${fondo}"/>${m}${girada(m)}${linea('M53 205L197 145', 5)}${linea('M53 205L197 145', 2.4, ORO)}` +
    `<rect x="52" y="25" width="146" height="300" rx="3" fill="none" stroke="${color}" stroke-width="2"/>`;
}

function bufon(numero: 1 | 2) {
  const [a, b] = numero === 1 ? [ROJO, ORO] : [AZUL, VERDE];
  const t: Traje = { manto: a, banda: b, pelo: '#6b4327', punto: BLANCO };
  const cascabel = (x: number, y: number) => punto(x, y, 6, ORO) + linea(`M${x - 4} ${y + 1}h8M${x} ${y + 1}v4`, 1);
  const cuello = Array.from({ length: 7 }, (_, i) => forma(`M${95 + i * 8.6} 114h8.600l${(i - 3) * 1.5 - 4.3} ${24 - Math.abs(i - 3) * 2}Z`, i % 2 ? b : a, 1.2) + punto(99.300 + i * 8.6 + (i - 3) * 1.5, 138 - Math.abs(i - 3) * 2, 2.6, ORO)).join('');
  const gorro = forma('M104 68C96 48 80 44 68 62C66 44 84 26 106 34C112 38 118 42 125 46V62C116 62 110 64 104 68Z', a, G) + forma('M146 68C154 48 170 44 182 62C184 44 166 26 144 34C138 38 132 42 125 46V62C134 62 140 64 146 68Z', b, G) +
    forma('M108 60C106 44 114 32 125 28C136 32 144 44 142 60Q125 54 108 60Z', numero === 1 ? AZUL : ROJO, G) + forma('M102 66Q125 53 148 66V73Q125 60 102 73Z', BLANCO, G) + cascabel(67, 65) + cascabel(183, 65);
  const risa = forma('M114 98Q125 103 136 98Q133 110 125 110T114 98Z', ROJO, 1) + `<path d="M116.500 99.800Q125 103.500 133.500 99.800L132 102.500Q125 105.500 118 102.500Z" fill="${BLANCO}"/>`;
  const vara = forma('M174 170V122h5V170Z', ORO, G) + `<g transform="translate(134 78) scale(.34)">${rostro(false)}${risa}${gorro}</g>`;
  return doble(manto(t, cuello) + rostro(false) + risa + punto(113, 93, 3.4, '#ef9a8f') + punto(137, 93, 3.4, '#ef9a8f') + gorro + vara + mano(176, 144), numero === 1 ? ROJO : NEGRO);
}

export const tradicional: Tema = {
  id: 'tradicional',
  nombre: 'Tradicional',
  figura: (letra, p) => doble(medio(letra, p) + palo(p, 68, 45, 24), AZUL),
  comodin: bufon,
};
