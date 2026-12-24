// Cyberpunk: figuras originales de la corte (pajes, reinas y reyes) con luces de neón sobre fondo oscuro.
import { azar, entre, n1 as n, palo } from '../dibujo.ts';
import type { Estilo, Letra, Palo, Rnd, Tema } from '../dibujo.ts';

const CIAN = '#35e4f2', MAGENTA = '#ff4b93', AMARILLO = '#ffe14a', VIOLETA = '#9b6bff', VERDE = '#39d98a', NOCHE = '#0b0d18', TINTA = '#07080f';
const ESTILO: Estilo = { fondo: NOCHE, borde: '#8fa0c4', rojo: MAGENTA, negro: CIAN, palos: { P: CIAN, C: MAGENTA, D: AMARILLO, T: VERDE } };

const plano = (d: string, relleno: string, ancho = 1.2) => `<path d="${d}" fill="${relleno}" stroke="${TINTA}" stroke-width="${ancho}" stroke-linejoin="round"/>`;
const trazo = (d: string, color: string, ancho = 1, op = 1) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ''}/>`;
/** Tubo de neón: resplandor, color y centro casi blanco. */
const neon = (d: string, color: string, ancho = 2) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho * 3}" stroke-linecap="round" stroke-linejoin="round" opacity=".55" filter="url(#luz)"/>` + trazo(d, color, ancho) + trazo(d, '#fff', ancho * 0.35, 0.85);
const brillo = (x: number, y: number, r: number, color: string, op = 0.6) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${color}" opacity="${op}" filter="url(#nube)"/>`;
const espejo = (s: string) => `${s}<g transform="translate(250 0) scale(-1 1)">${s}</g>`;
const aro = (x: number, y: number, r: number) => `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;

function ciudad(r: Rnd, cielo: [string, string], luces: string[]) {
  let s = `<linearGradient id="cielo" x2="0" y2="1"><stop stop-color="${cielo[0]}"/><stop offset="1" stop-color="${cielo[1]}"/></linearGradient><rect x="52" y="25" width="146" height="300" fill="url(#cielo)"/>`;
  for (const [tono, base, alto] of [['#231d42', 96, 60], ['#14122b', 140, 70]] as const) {
    let x = 48;
    while (x < 200) {
      const w = entre(r, 13, 26), y = base + entre(r, 0, alto);
      s += `<path d="M${n(x)} 326V${n(y)}h${n(w * 0.3)}v-${n(entre(r, 2, 14))}h${n(w * 0.4)}v${n(entre(r, 4, 12))}h${n(w * 0.3)}V326Z" fill="${tono}"/>`;
      let v = '';
      for (let k = 0; k < 14; k++) v += `M${n(x + entre(r, 2, w - 5))} ${n(entre(r, y + 14, 300))}h${n(entre(r, 1.5, 4))}`;
      s += trazo(v, luces[Math.floor(r() * luces.length)], 1.3, tono === '#231d42' ? 0.5 : 0.8);
      x += w;
    }
  }
  return s;
}
const lluvia = (r: Rnd, color: string) => trazo(Array.from({ length: 46 }, () => { const x = entre(r, 54, 206), y = entre(r, 28, 300), l = entre(r, 6, 16); return `M${n(x)} ${n(y)}l${n(-l * 0.22)} ${n(l)}`; }).join(''), color, 0.7, 0.45);

interface Piel { luz: string; media: string; sombra: string; borde: string }
/** Rostro de tres planos: luz, media y sombra, con un borde de neón en el lado oscuro. */
function rostro(y: number, p: Piel, o: { mujer?: boolean; iris?: string; boca?: string; ancho?: number; ceja?: string; joven?: boolean }) {
  const joven = !!o.joven, b = joven ? 4 : 0; // el joven tiene el mentón más corto y redondo
  const w = o.ancho ?? 1, X = (v: number) => n(125 + v * w), Y = (v: number) => n(y + v);
  const m = o.mujer || joven ? 0 : 3;
  const cara = `M${X(-27)} ${Y(-22)}C${X(-29)} ${Y(4)} ${X(-26 - m)} ${Y(14)} ${X(-20 - m)} ${Y(24 - b)}L${X(-8 - m)} ${Y(37 - b)}Q125 ${Y(42 - b)} ${X(8 + m)} ${Y(37 - b)}L${X(20 + m)} ${Y(24 - b)}C${X(26 + m)} ${Y(14)} ${X(29)} ${Y(4)} ${X(27)} ${Y(-22)}C${X(24)} ${Y(-46)} ${X(-24)} ${Y(-46)} ${X(-27)} ${Y(-22)}Z`;
  const ojo = (k: number) => {
    const x = (v: number) => X(k * v);
    return `<path d="M${x(5.500)} ${Y(3)}Q${x(12)} ${Y(joven ? -6 : o.mujer ? -4.5 : -2.5)} ${x(20)} ${Y(0)}Q${x(13)} ${Y(5.500)} ${x(5.500)} ${Y(3)}Z" fill="#eef0f5"/><circle cx="${x(12.5)}" cy="${Y(0.8)}" r="${joven ? 3.5 : 2.9}" fill="${o.iris ?? '#3b2a24'}"/><circle cx="${x(12.5)}" cy="${Y(0.8)}" r="1.200" fill="${TINTA}"/>` +
      trazo(`M${x(5)} ${Y(3)}Q${x(12)} ${Y(joven ? -6 : o.mujer ? -4.5 : -2.5)} ${x(o.mujer ? 22.5 : 20.5)} ${Y(o.mujer ? -2 : 0)}`, TINTA, o.mujer ? 2.2 : 1.6) + trazo(`M${x(5)} ${Y(o.mujer ? -7 : -5)}Q${x(13)} ${Y(-12)} ${x(22)} ${Y(-7)}`, o.ceja ?? TINTA, o.mujer || joven ? 1.8 : 3);
  };
  return plano(cara, p.luz) + `<clipPath id="cara"><path d="${cara}"/></clipPath><g clip-path="url(#cara)">` +
    `<path d="M${X(3)} ${Y(-50)}L${X(5)} ${Y(-4)}L${X(8)} ${Y(12)}L${X(2)} ${Y(17)}L${X(7)} ${Y(26)}L${X(3)} ${Y(45)}H${X(40)}V${Y(-50)}Z" fill="${p.media}"/>` +
    `<path d="M${X(24)} ${Y(-40)}L${X(20)} ${Y(6)}L${X(12)} ${Y(20)}L${X(13)} ${Y(42)}H${X(40)}V${Y(-40)}Z${joven ? '' : `M${X(-32)} ${Y(8)}L${X(-19)} ${Y(14)}L${X(-13)} ${Y(30)}L${X(-10)} ${Y(42)}H${X(-34)}ZM${X(-24)} ${Y(-6)}Q${X(-12)} ${Y(-12)} ${X(-3)} ${Y(-3)}L${X(-6)} ${Y(3)}Q${X(-14)} ${Y(-4)} ${X(-24)} ${Y(0)}Z`}" fill="${p.sombra}" opacity="${joven ? 0.4 : 0.7}"/></g>` +
    ojo(-1) + ojo(1) + trazo(`M${X(1)} ${Y(14)}L${X(-4)} ${Y(16.5)}Q${X(-1)} ${Y(19)} ${X(4)} ${Y(17.5)}`, p.sombra, 1.6) +
    `<path d="M${X(-9)} ${Y(26.5)}Q${X(-3)} ${Y(o.mujer ? 22.5 : 24.5)} 125 ${Y(24.8)}Q${X(3)} ${Y(o.mujer ? 22.5 : 24.5)} ${X(9)} ${Y(26.5)}Q125 ${Y(o.mujer ? 33 : 30)} ${X(-9)} ${Y(26.5)}Z" fill="${o.boca ?? p.sombra}"/>` + trazo(`M${X(-9)} ${Y(26.5)}Q125 ${Y(28)} ${X(9)} ${Y(26.5)}`, TINTA, 1) +
    trazo(`M${X(27)} ${Y(-20)}C${X(29)} ${Y(4)} ${X(26 + m)} ${Y(14)} ${X(20 + m)} ${Y(24 - b)}L${X(8 + m)} ${Y(37 - b)}`, p.borde, 1.8);
}

interface Casa { luz: string; otra: string; tela: string; tela2: string; oscura: string; cielo: [string, string] }
/** Cada pinta es una casa con sus colores y su emblema: espadas, copas, monedas y bastos. */
const CASA: Record<Palo, Casa> = {
  P: { luz: CIAN, otra: '#8fb4ff', tela: '#24366e', tela2: '#3a539c', oscura: '#121a38', cielo: ['#0a1236', '#2a4a8a'] },
  C: { luz: MAGENTA, otra: VIOLETA, tela: '#6b1a50', tela2: '#a02a72', oscura: '#2a0f34', cielo: ['#2a0f45', '#8a1f64'] },
  D: { luz: AMARILLO, otra: '#ff8a3c', tela: '#5a3416', tela2: '#93591f', oscura: '#241612', cielo: ['#2a1210', '#a8501f'] },
  T: { luz: VERDE, otra: CIAN, tela: '#1f4a3a', tela2: '#35705a', oscura: '#0e211c', cielo: ['#07201f', '#1f6a58'] },
};
const cuelloDe = (y: number, color: string) => plano(`M111 ${y + 24}V${y + 74}H139V${y + 24}Z`, color);
const mano = (x: number, y: number, guante: string, luz: string) => plano(`M${x - 11} ${y}q11-7 22 0v16q-11 7-22 0Z`, guante, 1.3) + trazo(`M${x - 10} ${y + 5}h20M${x - 10} ${y + 10}h20`, TINTA, 1.1) + trazo(`M${x - 9} ${y + 17}h18`, luz, 1.8);

// ---------- Emblemas ----------
const espada = (x: number, c: Casa, desde: number) => brillo(x, 160, 14, c.luz, 0.6) + neon(`M${x - 4} 244V${desde + 12}L${x} ${desde}L${x + 4} ${desde + 12}V244`, c.luz, 1.6) + `<path d="M${x - 2.5} 243V${desde + 12}L${x} ${desde + 5}L${x + 2.5} ${desde + 12}V243Z" fill="#e6fdff"/>` + plano(`M${x - 14} 243h28l-4 8h-20Z`, '#aab2c8', 1.4) + plano(`M${x - 3.5} 251h7v36h-7Z`, '#3a3f52', 1.2) + `<circle cx="${x}" cy="289" r="4" fill="${c.luz}" stroke="${TINTA}"/>`;
const copa = (x: number, y: number, c: Casa) => brillo(x, y - 6, 20, c.luz, 0.85) + trazo(`M${x - 7} ${y - 20}q-5-7 0-13M${x + 2} ${y - 20}q-5-8 1-16M${x + 9} ${y - 20}q-4-6 0-11`, c.luz, 1.6, 0.8) + plano(`M${x - 18} ${y - 16}H${x + 18}C${x + 18} ${y + 6} ${x + 8} ${y + 14} ${x + 3} ${y + 16}V${y + 34}H${x + 12}V${y + 40}H${x - 12}V${y + 34}H${x - 3}V${y + 16}C${x - 8} ${y + 14} ${x - 18} ${y + 6} ${x - 18} ${y - 16}Z`, '#c9d2e8', 1.5) + `<ellipse cx="${x}" cy="${y - 16}" rx="17" ry="4" fill="${c.luz}" stroke="${TINTA}"/>` + palo('C', x, y - 2, 15, false, c.luz) + trazo(`M${x + 13} ${y - 10}q-1 12-8 18`, '#fff', 1.5, 0.8);
const moneda = (x: number, y: number, r: number, c: Casa) => brillo(x, y, r, c.luz, 0.8) + plano(aro(x, y, r), '#3a2a10', 1.5) + neon(aro(x, y, r - 2.5), c.luz, 1.8) + trazo(aro(x, y, r * 0.62), c.otra, 1.2) + Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return trazo(`M${n(x + Math.cos(a) * r * 0.64)} ${n(y + Math.sin(a) * r * 0.64)}L${n(x + Math.cos(a) * r * 0.82)} ${n(y + Math.sin(a) * r * 0.82)}`, c.luz, 1.4); }).join('') + palo('D', x, y, r * 0.8, false, c.luz);
const basto = (x: number, c: Casa, desde: number) => trazo(`M${x} 326V${desde + 18}`, TINTA, 8) + trazo(`M${x} 326V${desde + 18}`, '#5b637a', 5.4) + neon(`M${x} 312V286M${x} 236V${desde + 34}`, c.luz, 1.5) + brillo(x, desde + 6, 14, c.luz, 0.9) + plano(`M${x - 9} ${desde + 22}h18l4-9h-26Z`, '#3a3f52', 1.3) + palo('T', x, desde, 28, false, c.luz) + trazo(`M${x - 12} ${desde + 13}q-7-12 1-25M${x + 12} ${desde + 13}q7-12-1-25`, '#aab2c8', 2.4);

// ---------- Trajes ----------
/** Rey: coraza, hombreras por capas y cuello alto. */
function trajeRey(y: number, c: Casa, p: Palo) {
  const capa = plano(`M52 326V${y + 96}L84 ${y + 38}L104 ${y + 66}H146L166 ${y + 38}L198 ${y + 96}V326Z`, c.oscura, 1.6) + neon(`M54 ${y + 92}L84 ${y + 38}L104 ${y + 66}M196 ${y + 92}L166 ${y + 38}L146 ${y + 66}`, c.luz, 1.6);
  const pecho = plano(`M74 326L82 ${y + 96}L108 ${y + 66}Q125 ${y + 80} 142 ${y + 66}L168 ${y + 96}L176 326Z`, c.tela, 1.6) + plano(`M96 ${y + 86}L125 ${y + 74}L154 ${y + 86}L147 ${y + 136}L125 ${y + 150}L103 ${y + 136}Z`, c.tela2, 1.5) + trazo(`M103 ${y + 136}L96 326M147 ${y + 136}L154 326M125 ${y + 150}V326M99 ${y + 164}H151`, c.otra, 1.3, 0.8);
  const hombros = espejo([2, 1, 0].map((i) => plano(`M${53 - i} ${y + 112 + i * 18}C54 ${y + 86 + i * 18} 72 ${y + 70 + i * 17} 98 ${y + 68 + i * 16}L${93 - i * 4} ${y + 90 + i * 17}C78 ${y + 94 + i * 17} 66 ${y + 104 + i * 18} 59 ${y + 124 + i * 18}Z`, [c.tela2, c.tela, c.oscura][i], 1.5)).join('') + neon(`M60 ${y + 104}C66 ${y + 88} 78 ${y + 80} 94 ${y + 77}`, c.luz, 1.5) + [0, 1, 2].map((i) => `<circle cx="${68 + i * 9}" cy="${y + 100 - i * 6}" r="1.800" fill="${c.otra}"/>`).join(''));
  return capa + pecho + hombros + brillo(125, y + 110, 12, c.luz, 0.7) + palo(p, 125, y + 111, 25, false, c.luz);
}
/** Reina: gorguera de láminas de luz, vestido y collar. */
function trajeReina(y: number, c: Casa, p: Palo, piel: Piel) {
  const vestido = plano(`M58 326C60 ${y + 118} 78 ${y + 84} 102 ${y + 72}Q125 ${y + 88} 148 ${y + 72}C172 ${y + 84} 190 ${y + 118} 192 326Z`, c.tela, 1.5) + plano(`M103 ${y + 73}Q125 ${y + 88} 147 ${y + 73}L141 ${y + 128}L125 ${y + 142}L109 ${y + 128}Z`, c.tela2, 1.4) + neon(`M109 ${y + 128}L125 ${y + 142}L141 ${y + 128}M125 ${y + 142}V326`, c.luz, 1.5) + trazo(`M109 ${y + 128}L98 326M141 ${y + 128}L152 326M112 ${y + 158}L125 ${y + 168}L138 ${y + 158}M108 ${y + 176}L125 ${y + 188}L142 ${y + 176}`, c.otra, 1.3, 0.8);
  const mangas = espejo(plano(`M56 ${y + 130}C58 ${y + 96} 76 ${y + 76} 100 ${y + 72}C96 ${y + 92} 84 ${y + 110} 74 ${y + 142}Z`, c.tela2, 1.4) + trazo(`M64 ${y + 118}Q74 ${y + 92} 94 ${y + 80}M70 ${y + 128}Q80 ${y + 102} 94 ${y + 90}`, c.luz, 1.3, 0.9));
  const collar = plano(`M108 ${y + 60}H142L148 ${y + 74}Q125 ${y + 90} 102 ${y + 74}Z`, piel.media, 1.2) + neon(`M106 ${y + 66}Q125 ${y + 92} 144 ${y + 66}`, c.otra, 1.5) + brillo(125, y + 90, 8, c.luz, 0.9) + palo(p, 125, y + 92, 17, false, c.luz);
  return vestido + mangas + collar;
}
const gorguera = (y: number, c: Casa) => [-4, -3, -2, 2, 3, 4].map((i) => { const a = (i * 17 * Math.PI) / 180, X = (d: number, e = 0) => n(125 + Math.sin(a + e) * d), Y = (d: number, e = 0) => n(y + 56 - Math.cos(a + e) * d); return plano(`M125 ${y + 66}L${X(66, -0.13)} ${Y(66, -0.13)}L${X(80)} ${Y(80)}L${X(66, 0.13)} ${Y(66, 0.13)}Z`, i % 2 ? c.tela : c.tela2, 1.3) + neon(`M${X(66, -0.13)} ${Y(66, -0.13)}L${X(80)} ${Y(80)}L${X(66, 0.13)} ${Y(66, 0.13)}`, c.luz, 1.3); }).join('');
/** Paje: chaqueta corta con correa y parches. */
function trajePaje(y: number, c: Casa, p: Palo) {
  const chaqueta = plano(`M54 326V${y + 124}C62 ${y + 94} 84 ${y + 80} 106 ${y + 70}H144C166 ${y + 80} 188 ${y + 94} 196 ${y + 124}V326Z`, c.tela, 1.5) + plano(`M106 ${y + 70}L125 ${y + 110}L144 ${y + 70}L146 326H104Z`, c.oscura, 1.4) + trazo(`M110 ${y + 126}H140M109 ${y + 144}H141M108 ${y + 162}H142`, c.otra, 1.4, 0.7);
  const solapas = espejo(plano(`M108 ${y + 58}L92 ${y + 50}L80 ${y + 82}L112 ${y + 118}L118 ${y + 94}Z`, c.tela2, 1.5) + neon(`M92 ${y + 50}L80 ${y + 82}L112 ${y + 118}V326`, c.luz, 1.4) + trazo(`M60 ${y + 118}L76 ${y + 108}M60 ${y + 126}L76 ${y + 116}M61 ${y + 134}L76 ${y + 124}`, c.luz, 2));
  const correa = trazo(`M84 ${y + 86}L164 ${y + 166}`, TINTA, 9) + trazo(`M84 ${y + 86}L164 ${y + 166}`, '#5b637a', 6) + plano(aro(131, y + 133, 11), c.oscura, 1.4) + trazo(aro(131, y + 133, 8.5), c.luz, 1.3) + palo(p, 131, y + 133, 11, false, c.luz);
  return chaqueta + solapas + correa;
}

// ---------- Coronas ----------
const coronaRey = (y: number, c: Casa) => plano(`M97 ${y - 32}L88 ${y - 68}L106 ${y - 54}L113 ${y - 80}L125 ${y - 60}L137 ${y - 80}L144 ${y - 54}L162 ${y - 68}L153 ${y - 32}Q125 ${y - 44} 97 ${y - 32}Z`, c.oscura, 1.6) + neon(`M97 ${y - 32}L88 ${y - 68}L106 ${y - 54}L113 ${y - 80}L125 ${y - 60}L137 ${y - 80}L144 ${y - 54}L162 ${y - 68}L153 ${y - 32}Q125 ${y - 44} 97 ${y - 32}Z`, AMARILLO, 1.9) + trazo(`M96 ${y - 40}Q125 ${y - 52} 154 ${y - 40}`, c.luz, 1.6) + [[88, 69], [113, 81], [137, 81], [162, 69]].map(([x, d]) => `<circle cx="${x}" cy="${y - d}" r="2.800" fill="#fff" stroke="${AMARILLO}" stroke-width="1.400"/>`).join('');
const coronaReina = (y: number, c: Casa) => neon(`M97 ${y - 34}Q104 ${y - 50} 110 ${y - 46}Q118 ${y - 58} 125 ${y - 76}Q132 ${y - 58} 140 ${y - 46}Q146 ${y - 50} 153 ${y - 34}Q125 ${y - 50} 97 ${y - 34}Z`, AMARILLO, 1.8) + `<path d="M125 ${y - 66}l4 8-4 8-4-8Z" fill="${c.luz}" stroke="#fff" stroke-width=".8"/>` + espejo(`<circle cx="110" cy="${y - 48}" r="2.400" fill="#fff"/>`);

// ---------- Cabezas ----------
interface Persona { piel: Piel; iris?: string; boca?: string; ceja?: string; atras?: (y: number) => string; pelo: (y: number, c: Casa) => string }
const piel = (luz: string, media: string, sombra: string): Omit<Piel, 'borde'> => ({ luz, media, sombra });
const TEZ = { clara: piel('#f0c0a0', '#c98a78', '#7a4a5c'), dorada: piel('#dca67c', '#a96f55', '#5f3a3e'), morena: piel('#b87a55', '#8a5342', '#4a2c3a'), oscura: piel('#8d5b42', '#673e35', '#331f2c') };
const corto = (y: number, color: string, brilloPelo: string) => plano(`M97 ${y - 6}C90 ${y - 42} 104 ${y - 52} 125 ${y - 52}S160 ${y - 42} 153 ${y - 6}L148 ${y - 26}Q125 ${y - 38} 102 ${y - 26}Z`, color, 1.4) + trazo(`M108 ${y - 42}l3 12M118 ${y - 47}l1 13M132 ${y - 47}l-1 13M142 ${y - 42}l-3 12`, brilloPelo, 1.3);
const barba = (y: number, largo: number, color: string, hebra: string) => plano(`M97 ${y + 6}L101 ${y + 28}L113 ${y + 40 + largo}H137L149 ${y + 28}L153 ${y + 6}L144 ${y + 20}L134 ${y + 19}Q125 ${y + 16} 116 ${y + 19}L106 ${y + 20}Z`, color, 1.3) + trazo(`M108 ${y + 28}l8 ${10 + largo}M118 ${y + 34}l2 ${4 + largo}M132 ${y + 34}l-2 ${4 + largo}M142 ${y + 28}l-8 ${10 + largo}M115 ${y + 27}`, hebra, 1.3) + trazo(`M115 ${y + 27}Q125 ${y + 24} 135 ${y + 27}`, TINTA, 2.2);

const PERSONA: Record<`${Letra}${Palo}`, Persona> = {
  KP: { piel: { ...TEZ.dorada, borde: CIAN }, iris: '#3a6ea5', ceja: '#8a91a5', pelo: (y) => corto(y, '#c3c9d8', '#7f889f') + barba(y, 5, '#c3c9d8', '#7f889f') + brillo(137, y + 1, 8, '#ff3b30', 0.9) + `<circle cx="136.500" cy="${y + 1}" r="3.200" fill="#ff5a4a"/><circle cx="136.500" cy="${y + 1}" r="1.200" fill="#fff"/>` + trazo(`M141 ${y - 14}l-2 9M139 ${y + 7}l-3 8`, '#ff8a7a', 1.4) },
  KC: { piel: { ...TEZ.clara, borde: MAGENTA }, iris: '#4aa3d8', ceja: '#7a3018',
    pelo: (y) => espejo(plano(`M99 ${y - 30}C86 ${y - 26} 84 ${y - 10} 90 ${y - 2}C83 ${y + 6} 85 ${y + 18} 93 ${y + 24}C99 ${y + 18} 96 ${y + 8} 99 ${y + 2}L102 ${y - 18}Z`, '#a8482a', 1.3) + trazo(`M96 ${y - 24}C89 ${y - 16} 91 ${y - 8} 95 ${y - 2}C89 ${y + 6} 90 ${y + 12} 93 ${y + 18}`, '#f0a070', 1.3)) + corto(y, '#a8482a', '#f0a070') + barba(y, 4, '#a8482a', '#f0a070') +
      plano(`M125 ${y + 21}Q117 ${y + 16} 110 ${y + 22}Q106 ${y + 25} 103 ${y + 22}Q107 ${y + 31} 125 ${y + 26}Q143 ${y + 31} 147 ${y + 22}Q144 ${y + 25} 140 ${y + 22}Q133 ${y + 16} 125 ${y + 21}Z`, '#c25a34', 1.2) + trazo(`M103 ${y + 8}h8v5M147 ${y + 8}h-8v5`, MAGENTA, 1.4) },
  KD: { piel: { ...TEZ.morena, borde: AMARILLO }, iris: AMARILLO, pelo: (y) => corto(y, '#17131c', '#6b5a78') + plano(`M116 ${y + 33}Q125 ${y + 30} 134 ${y + 33}L125 ${y + 50}Z`, '#17131c', 1.2) + trazo(`M111 ${y + 24}Q118 ${y + 19} 125 ${y + 22}Q132 ${y + 19} 139 ${y + 24}`, '#17131c', 2.8) + trazo(`M101 ${y - 14}l6 8v10M149 ${y - 14}l-6 8v10M104 ${y + 14}l8 6M146 ${y + 14}l-8 6`, AMARILLO, 1.5) + `<circle cx="107" cy="${y + 5}" r="1.800" fill="${AMARILLO}"/><circle cx="143" cy="${y + 5}" r="1.800" fill="${AMARILLO}"/>` },
  KT: { piel: { ...TEZ.oscura, borde: VERDE }, iris: '#8dffc4',
    atras: (y) => espejo([0, 1, 2, 3].map((i) => { const d = `M${102 - i * 3} ${y - 30 + i * 8}C${90 - i * 4} ${y} ${92 - i * 4} ${y + 34} ${98 - i * 8} ${y + 66 - i * 3}`; return trazo(d, TINTA, 8) + trazo(d, '#4a3428', 5.4) + `<circle cx="${98 - i * 8}" cy="${y + 58 - i * 3}" r="2.600" fill="${VERDE}"/>`; }).join('')),
    pelo: (y) => corto(y, '#4a3428', '#8a6a50') + barba(y, 18, '#4a3428', '#8a6a50') + [0, 1].map((i) => `<circle cx="125" cy="${y + 44 + i * 8}" r="2.600" fill="${VERDE}" stroke="${TINTA}"/>`).join('') + trazo(`M103 ${y + 6}l7 4M103 ${y + 11}l6 3M147 ${y + 6}l-7 4M147 ${y + 11}l-6 3`, VERDE, 1.8) },
  QP: { piel: { ...TEZ.oscura, borde: CIAN }, iris: CIAN, boca: '#8f3f78', ceja: '#dfe6f7',
    atras: (y) => plano(`M125 ${y - 54}C88 ${y - 56} 84 ${y - 20} 84 ${y + 32}L104 ${y + 38}H146L166 ${y + 32}C166 ${y - 20} 162 ${y - 56} 125 ${y - 54}Z`, '#aeb6cc', 1.4),
    pelo: (y) => plano(`M95 ${y + 26}C88 ${y - 20} 92 ${y - 50} 125 ${y - 52}S162 ${y - 20} 155 ${y + 26}L151 ${y - 18}H99Z`, '#eef1fa', 1.4) + trazo(`M108 ${y - 40}V${y - 20}M117 ${y - 42}V${y - 20}M133 ${y - 42}V${y - 20}M142 ${y - 40}V${y - 20}`, '#aeb6cc', 1.4) + trazo(`M125 ${y + 30}V${y + 38}M104 ${y + 9}h9l3 4M146 ${y + 9}h-9l-3 4`, CIAN, 1.5) },
  QC: { piel: { ...TEZ.clara, borde: VIOLETA }, iris: VIOLETA, boca: '#d61f5e',
    atras: (y) => plano(`M125 ${y - 56}C84 ${y - 58} 76 ${y - 20} 82 ${y + 14}C84 ${y + 40} 76 ${y + 58} 70 ${y + 76}C92 ${y + 84} 106 ${y + 70} 110 ${y + 46}H140C144 ${y + 70} 158 ${y + 84} 180 ${y + 76}C174 ${y + 58} 166 ${y + 40} 168 ${y + 14}C174 ${y - 20} 166 ${y - 58} 125 ${y - 56}Z`, '#c42a78', 1.4),
    pelo: (y) => plano(`M146 ${y - 48}C120 ${y - 62} 90 ${y - 50} 88 ${y - 14}C88 ${y + 18} 94 ${y + 34} 86 ${y + 66}C102 ${y + 50} 104 ${y + 20} 99 ${y - 4}C106 ${y - 14} 122 ${y - 22} 138 ${y - 32}C150 ${y - 22} 152 ${y - 8} 152 ${y + 4}C150 ${y + 30} 154 ${y + 50} 166 ${y + 66}C160 ${y + 30} 166 ${y + 6} 162 ${y - 18}C160 ${y - 36} 154 ${y - 44} 146 ${y - 48}Z`, MAGENTA, 1.4) + trazo(`M136 ${y - 46}C112 ${y - 50} 96 ${y - 36} 93 ${y - 10}C92 ${y + 14} 98 ${y + 30} 93 ${y + 50}M138 ${y - 38}C122 ${y - 36} 108 ${y - 28} 99 ${y - 14}M146 ${y - 40}C156 ${y - 28} 157 ${y - 8} 156 ${y + 12}`, '#ffb3d3', 1.4) + trazo(`M140 ${y - 45}C116 ${y - 44} 100 ${y - 32} 95 ${y - 10}C95 ${y + 16} 99 ${y + 32} 92 ${y + 56}`, '#f6eef8', 4) + palo('C', 141, y + 14, 7, false, MAGENTA) },
  QD: { piel: { ...TEZ.dorada, borde: AMARILLO }, iris: '#c98a1a', boca: '#c9302a',
    atras: (y) => espejo(plano(aro(98, y - 40, 17), '#1c1420', 1.5) + trazo(`M86 ${y - 44}q12-12 24 0M85 ${y - 37}q12-10 25 0`, '#6b4a5e', 1.4) + trazo(`M82 ${y - 56}L112 ${y - 26}`, TINTA, 4) + trazo(`M82 ${y - 56}L112 ${y - 26}`, AMARILLO, 2.2) + `<circle cx="81" cy="${y - 57}" r="3.400" fill="${AMARILLO}" stroke="${TINTA}"/>`),
    pelo: (y) => plano(`M96 ${y + 2}C88 ${y - 44} 104 ${y - 52} 125 ${y - 52}S162 ${y - 44} 154 ${y + 2}L149 ${y - 20}Q140 ${y - 36} 125 ${y - 40}Q110 ${y - 36} 101 ${y - 20}Z`, '#1c1420', 1.4) + trazo(`M125 ${y - 50}V${y - 41}M112 ${y - 46}Q102 ${y - 36} 99 ${y - 18}M138 ${y - 46}Q148 ${y - 36} 151 ${y - 18}`, '#6b4a5e', 1.4) + espejo(trazo(`M113 ${y - 45}Q102 ${y - 36} 99 ${y - 12}M108 ${y - 44}Q99 ${y - 34} 98 ${y - 8}`, '#d9d2e0', 2.2)) + `<path d="M125 ${y - 24}l3.500 5-3.500 5-3.500-5Z" fill="${AMARILLO}"/>` + espejo(neon(`M97 ${y + 16}v12M94 ${y + 30}h6l-3 7Z`, AMARILLO, 1.3)) + trazo(`M125 ${y + 30}V${y + 38}`, AMARILLO, 2) },
  QT: { piel: { ...TEZ.morena, borde: VERDE }, iris: VERDE, boca: '#a3324a',
    atras: (y) => espejo([0, 1, 2].map((i) => { const d = `M${100 - i * 3} ${y - 22 + i * 10}C${88 - i * 5} ${y + 10} ${92 - i * 7} ${y + 44} ${88 - i * 7} ${y + 82}`; return trazo(d, TINTA, 7.5) + `<path d="${d}" fill="none" stroke="${i === 1 ? '#c9d6d0' : '#1f8a5c'}" stroke-width="5" stroke-dasharray="6 1.500"/><circle cx="${88 - i * 7}" cy="${y + 84}" r="3" fill="${AMARILLO}"/>`; }).join('')),
    pelo: (y) => plano(`M98 ${y - 12}C94 ${y - 52} 156 ${y - 52} 152 ${y - 12}L146 ${y - 28}Q125 ${y - 38} 104 ${y - 28}Z`, '#17664a', 1.4) + trazo(`M112 ${y - 42}L110 ${y - 31}M121 ${y - 45}V${y - 34}M130 ${y - 45}V${y - 34}M139 ${y - 42}L141 ${y - 31}`, '#7af0b8', 1.4) + trazo(`M103 ${y + 11}h10M137 ${y + 11}h10M125 ${y + 29}V${y + 37}`, VERDE, 2.2) },
  JP: { piel: { ...TEZ.clara, borde: CIAN }, pelo: (y) => plano(`M108 ${y - 34}L96 ${y - 60}L112 ${y - 54}L114 ${y - 80}L127 ${y - 60}L140 ${y - 78}L139 ${y - 53}L155 ${y - 58}L142 ${y - 34}Q125 ${y - 42} 108 ${y - 34}Z`, '#3a7bff', 1.4) + trazo(`M112 ${y - 38}L108 ${y - 52}M120 ${y - 40}L117 ${y - 66}M130 ${y - 40}L135 ${y - 64}M138 ${y - 38}L143 ${y - 50}`, '#b8d4ff', 1.3) + trazo(`M99 ${y - 26}v14M151 ${y - 26}v14`, '#7a4a5c', 3) + plano(`M96 ${y - 9}H154L151 ${y + 8}H132L125 ${y + 3}L118 ${y + 8}H99Z`, '#10131f', 1.6) + neon(`M101 ${y - 3}H120M130 ${y - 3}H149`, CIAN, 2) },
  JC: { piel: { ...TEZ.morena, borde: MAGENTA }, iris: '#ffb0d0', boca: '#94485a',
    atras: (y) => [[95, -28, 14], [104, -44, 15], [125, -52, 17], [146, -44, 15], [155, -28, 14], [91, -10, 12], [159, -10, 12]].map(([x, d, r]) => plano(aro(x, y + d, r), '#4a1f5e', 1.4)).join(''),
    pelo: (y) => [[103, -34, 10], [114, -40, 11], [127, -42, 11], [140, -39, 11], [149, -31, 9], [98, -20, 7], [152, -19, 7]].map(([x, d, r]) => plano(aro(x, y + d, r), '#6b2f86', 1.2) + trazo(`M${x - r * 0.5} ${y + d}a${r * 0.5} ${r * 0.5} 0 1 1 ${r * 0.8} ${r * 0.4}`, '#d79af0', 1.3)).join('') + espejo(neon(aro(95, y + 20, 5), MAGENTA, 1.4)) + trazo(`M103 ${y + 11}l10 3M103 ${y + 15.5}l9 3`, MAGENTA, 2) },
  JD: { piel: { ...TEZ.dorada, borde: AMARILLO }, iris: '#5a3a1a',
    pelo: (y, c) => espejo(plano(`M97 ${y - 18}L93 ${y + 10}L101 ${y + 6}L103 ${y - 14}Z`, '#5a2f1a', 1.2)) + plano(`M94 ${y - 16}C90 ${y - 60} 160 ${y - 60} 156 ${y - 16}Q125 ${y - 30} 94 ${y - 16}Z`, c.tela2, 1.5) + plano(`M92 ${y - 18}Q125 ${y - 34} 158 ${y - 18}L168 ${y - 8}Q125 ${y - 24} 82 ${y - 8}Z`, c.tela, 1.5) + trazo(`M125 ${y - 49}V${y - 28}M108 ${y - 45}Q104 ${y - 36} 104 ${y - 24}M142 ${y - 45}Q146 ${y - 36} 146 ${y - 24}`, TINTA, 1.2, 0.7) + neon(`M85 ${y - 9}Q125 ${y - 25} 165 ${y - 9}`, AMARILLO, 1.3) + palo('D', 125, y - 37, 16, false, AMARILLO) +
      espejo(trazo(aro(112, y + 1, 10), TINTA, 3.4) + trazo(aro(112, y + 1, 10), AMARILLO, 1.8) + `<circle cx="112" cy="${y + 1}" r="9" fill="${AMARILLO}" opacity=".22"/>`) + trazo(`M122 ${y}h6`, AMARILLO, 1.8) },
  JT: { piel: { ...TEZ.clara, borde: VERDE }, iris: '#2f8f5f',
    atras: (y) => plano(`M125 ${y - 62}C82 ${y - 62} 74 ${y - 10} 80 ${y + 34}C82 ${y + 56} 94 ${y + 70} 108 ${y + 78}H142C156 ${y + 70} 168 ${y + 56} 170 ${y + 34}C176 ${y - 10} 168 ${y - 62} 125 ${y - 62}Z`, '#35705a', 1.6) + `<path d="M125 ${y - 52}C92 ${y - 50} 86 ${y - 4} 92 ${y + 32}C96 ${y + 52} 106 ${y + 64} 116 ${y + 70}H134C144 ${y + 64} 154 ${y + 52} 158 ${y + 32}C164 ${y - 4} 158 ${y - 50} 125 ${y - 52}Z" fill="#081512"/>` + neon(`M116 ${y + 74}C98 ${y + 64} 84 ${y + 48} 84 ${y + 20}C80 ${y - 20} 92 ${y - 58} 125 ${y - 58}S170 ${y - 20} 166 ${y + 20}C166 ${y + 48} 152 ${y + 64} 134 ${y + 74}`, VERDE, 1.4),
    pelo: (y) => plano(`M97 ${y - 8}C92 ${y - 42} 158 ${y - 48} 153 ${y - 8}L146 ${y - 18}L138 ${y - 8}L130 ${y - 22}L118 ${y - 10}L110 ${y - 20}L103 ${y - 8}Z`, '#b0522a', 1.3) + trazo(`M108 ${y - 32}L106 ${y - 18}M122 ${y - 36}L119 ${y - 18}M138 ${y - 34}L139 ${y - 16}`, '#f0a070', 1.3) + trazo(`M94 ${y - 30}Q125 ${y - 42} 156 ${y - 30}`, '#23302c', 6) + espejo(plano(`M103 ${y - 44}H121V${y - 30}Q112 ${y - 26} 102 ${y - 31}Z`, '#aab2c8', 1.4) + `<path d="M106 ${y - 41}H118.500V${y - 32}Q112 ${y - 30} 105.500 ${y - 33}Z" fill="${VERDE}"/>`) + trazo(`M108 ${y + 12}h.1M113 ${y + 15}h.1M137 ${y + 15}h.1M142 ${y + 12}h.1`, '#c97050', 2.2) },
};

function fondoDe(p: Palo, c: Casa, r: Rnd) {
  return ciudad(r, c.cielo, [c.luz, c.otra, '#ffffff']) + brillo(125, 118, 58, c.luz, 0.42) + `<g opacity=".28">${palo(p, 125, 118, 142, false, c.luz)}</g><g opacity=".5" filter="url(#luz)">${palo(p, 125, 118, 142, false, 'none').replace('<g fill="none"', `<g fill="none" stroke="${c.luz}" stroke-width="2.500"`)}</g><g opacity=".95">${palo(p, 125, 118, 142, false, 'none').replace('<g fill="none"', `<g fill="none" stroke="${c.luz}" stroke-width="1.200"`)}</g>`;
}
function objeto(letra: Letra, p: Palo, c: Casa) {
  const guante = letra === 'Q' ? c.tela2 : '#3a3f52';
  if (p === 'P') return letra === 'J' ? `<g transform="rotate(-7 174 258)">${espada(174, c, 164)}</g>` + mano(174, 258, guante, c.luz) : espada(174, c, letra === 'K' ? 92 : 122) + mano(174, 258, guante, c.luz);
  if (p === 'C') { const y = letra === 'K' ? 240 : 236; return copa(170, y, c) + mano(170, y + 18, guante, c.luz); }
  if (p === 'D') return letra === 'J' ? moneda(172, 196, 14, c) + trazo('M166 216q-4 14 0 28M178 216q4 14 0 28', c.luz, 1.3, 0.8) + plano('M158 262q0-12 5-12t5 8l2-10q5-2 6 4l1 6q7-2 7 6v18q-12 8-26 0Z', guante, 1.3) + trazo('M160 281h22', c.luz, 1.8) : moneda(170, letra === 'K' ? 238 : 232, letra === 'K' ? 24 : 20, c) + mano(170, letra === 'K' ? 260 : 250, guante, c.luz);
  return basto(176, c, { J: 176, Q: 158, K: 142 }[letra]) + mano(176, 256, guante, c.luz);
}
function escena(letra: Letra, p: Palo, r: Rnd) {
  const c = CASA[p], q = PERSONA[`${letra}${p}`], y = { J: 138, Q: 142, K: 142 }[letra];
  const traje = { J: () => trajePaje(y, c, p), Q: () => trajeReina(y, c, p, q.piel), K: () => trajeRey(y, c, p) }[letra]();
  const cabeza = rostro(y, q.piel, { mujer: letra === 'Q', iris: q.iris, boca: q.boca, ceja: q.ceja, ancho: letra === 'J' ? 0.93 : 1, joven: letra === 'J' }) + q.pelo(y, c);
  return fondoDe(p, c, r) + (letra === 'Q' ? gorguera(y, c) : '') + (letra === 'K' ? '' : q.atras?.(y) ?? '') + cuelloDe(y, q.piel.media) + traje + (letra === 'K' ? q.atras?.(y) ?? '' : '') + cabeza + (letra === 'K' ? coronaRey(y, c) : letra === 'Q' ? coronaReina(y, c) : '') + objeto(letra, p, c);
}

/** Bufón con máscara de luces, al borde de una azotea. */
function bufon(numero: 1 | 2, r: Rnd) {
  const [a, b] = numero === 1 ? [MAGENTA, AMARILLO] : [CIAN, VIOLETA];
  const y = 138;
  const sol = brillo(125, 120, 66, b, 0.6) + `<clipPath id="sol"><path d="${Array.from({ length: 9 }, (_, i) => `M50 ${50 + i * 17}H200V${64 + i * 17 - i}H50Z`).join('')}"/></clipPath><circle cx="125" cy="122" r="66" fill="${b}" opacity=".85" clip-path="url(#sol)"/>`;
  const fondo = ciudad(r, numero === 1 ? ['#1c0d3a', '#7a1c5e'] : ['#0a1236', '#1f3f7a'], [CIAN, MAGENTA, AMARILLO]).replace(/(<path)/, `${sol}$1`);
  const cuerpo = plano('M56 326C58 262 78 226 106 212H144C172 226 192 262 194 326Z', '#1b1a2e', 1.6) + plano('M125 214V326H56C58 262 78 226 106 212Z', '#2b2447', 1.4) + neon('M125 236V326', a, 1.6) + [0, 1, 2, 3].map((i) => trazo(`M${84 - i * 4} ${250 + i * 20}l12 10-12 10M${166 + i * 4} ${250 + i * 20}l-12 10 12 10`, i % 2 ? a : b, 1.6, 0.8)).join('');
  const cuello = plano('M110 178H140V216H110Z', '#15162a') + Array.from({ length: 7 }, (_, i) => { const t = i - 3, x = 125 + t * 14, d = 206 - Math.abs(t) * 2; return plano(`M${x - 9} ${d}h18l${t * 3 - 9} 30Z`, i % 2 ? '#3a3158' : '#232038', 1.3) + neon(`M${x - 9} ${d}l${9 + t * 3} 30l${9 - t * 3}-30`, i % 2 ? b : a, 1.1); }).join('');
  const cuerno = (d: string, relleno: string) => plano(d, relleno, 1.7);
  const gorro = cuerno(`M88 ${y - 26}C70 ${y - 80} 56 ${y - 66} 60 ${y - 22}C48 ${y - 82} 74 ${y - 106} 100 ${y - 92}Q116 ${y - 84} 125 ${y - 56}Z`, numero === 1 ? '#8a1f58' : '#12607a') + cuerno(`M162 ${y - 26}C180 ${y - 80} 194 ${y - 66} 190 ${y - 22}C202 ${y - 82} 176 ${y - 106} 150 ${y - 92}Q134 ${y - 84} 125 ${y - 56}Z`, numero === 1 ? '#8a6a14' : '#4a2f94') + cuerno(`M92 ${y - 28}C98 ${y - 66} 112 ${y - 92} 125 ${y - 106}C138 ${y - 92} 152 ${y - 66} 158 ${y - 28}Q125 ${y - 48} 92 ${y - 28}Z`, '#2b2447') +
    neon(`M60 ${y - 24}C50 ${y - 80} 74 ${y - 104} 100 ${y - 91}`, a, 1.6) + neon(`M190 ${y - 24}C200 ${y - 80} 176 ${y - 104} 150 ${y - 91}`, b, 1.6) + trazo(`M125 ${y - 104}V${y - 42}M110 ${y - 76}L112 ${y - 40}M140 ${y - 76}L138 ${y - 40}`, '#8f86c4', 1.2) +
    ([[60, y - 18, a], [190, y - 18, b], [125, y - 108, AMARILLO]] as const).map(([x, yy, c]) => brillo(x, yy, 9, c, 0.9) + `<circle cx="${x}" cy="${yy}" r="5.500" fill="${c}" stroke="${TINTA}" stroke-width="1.200"/><circle cx="${x - 1.5}" cy="${yy - 1.5}" r="1.600" fill="#fff"/>`).join('');
  const mascara = plano(`M89 ${y - 28}Q125 ${y - 50} 161 ${y - 28}C164 ${y + 8} 154 ${y + 38} 125 ${y + 56}C96 ${y + 38} 86 ${y + 8} 89 ${y - 28}Z`, '#0c0d18', 2) + trazo(`M89 ${y - 28}C86 ${y + 8} 96 ${y + 38} 125 ${y + 56}C154 ${y + 38} 164 ${y + 8} 161 ${y - 28}`, '#8f9bc0', 1.8) + trazo(`M94 ${y - 20}Q92 ${y + 6} 100 ${y + 24}`, '#fff', 2, 0.35) + `<path d="M90 ${y - 10}h70M90 ${y - 2}h70M91 ${y + 6}h68M93 ${y + 14}h64M96 ${y + 22}h58M101 ${y + 30}h48M108 ${y + 38}h34" stroke="#fff" stroke-width=".8" opacity=".09"/>`;
  const cara = numero === 1
    ? neon(`M99 ${y - 4}L109 ${y - 14}L119 ${y - 4}M131 ${y - 4}L141 ${y - 14}L151 ${y - 4}`, a, 3.2) + neon(`M102 ${y + 14}Q125 ${y + 44} 148 ${y + 14}L102 ${y + 14}M113 ${y + 14}v11M125 ${y + 14}v15M137 ${y + 14}v11`, b, 2)
    : neon(`M101 ${y - 14}l16 14M117 ${y - 14}l-16 14`, a, 3.2) + neon(aro(141, y - 7, 8.5), a, 2.8) + neon(`M104 ${y + 16}l7 9 7-9 7 9 7-9 7 9 7-9`, b, 2.4);
  return fondo + cuerpo + cuello + mascara + cara + gorro + lluvia(r, '#d9d2ff');
}

const DEFS = '<defs><clipPath id="v"><path d="M62 25H188L198 35V316L188 326H62L52 316V35Z"/></clipPath><filter id="luz" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.4"/></filter><filter id="nube" x="-120%" y="-120%" width="340%" height="340%"><feGaussianBlur stdDeviation="11"/></filter></defs>';
function enmarcar(dentro: string, color: string) {
  const borde = 'M62 25H188L198 35V316L188 326H62L52 316V35Z';
  return `${DEFS}<g clip-path="url(#v)">${dentro}</g>` + neon(borde, color, 1.8) + trazo('M56 60V38L65 29H87M194 60V38L185 29H163M56 291V313L65 322H87M194 291V313L185 322H163', '#fff', 1, 0.6);
}

export const cyberpunk: Tema = {
  id: 'cyberpunk',
  nombre: 'Cyberpunk',
  estilo: ESTILO,
  figura: (letra, p) => enmarcar(escena(letra, p, azar('PCDT'.indexOf(p) * 100 + 'JQK'.indexOf(letra) * 10 + 5)), CASA[p].luz),
  comodin: (numero) => enmarcar(bufon(numero, azar(numero * 9)), numero === 1 ? MAGENTA : CIAN),
};
