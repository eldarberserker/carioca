// Figuras (J, Q, K) y comodín: retratos originales de fantasía con aspecto de grabado coloreado.
// Picas = humanos, corazones = elfos, diamantes = enanos, tréboles = medianos.
export type Palo = 'P' | 'C' | 'D' | 'T';
export type Letra = 'J' | 'Q' | 'K';

const TINTA = '#241b16';
const CX = 125;
const n = (v: number) => +v.toFixed(1);

/** Azar con semilla: la misma carta sale siempre igual. */
function azar(semilla: number) {
  return () => {
    semilla = (semilla + 0x6d2b79f5) | 0;
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}
type Rnd = () => number;
const entre = (r: Rnd, a: number, b: number) => a + (b - a) * r();

/** Muchos trazos finos de varios tonos: pelo, barba, piel de abrigo, sombreado. */
function hebras(r: Rnd, cuantas: number, tonos: string[], grosor: [number, number], trazo: (r: Rnd, t: number) => number[], opacidad = 1) {
  const grupos = tonos.flatMap((color) => [0, 1].map((g) => ({ color, ancho: grosor[g], d: '' })));
  for (let i = 0; i < cuantas; i++) {
    const p = trazo(r, i / (cuantas - 1)).map(n);
    grupos[Math.floor(r() * grupos.length)].d += `M${p[0]} ${p[1]}C${p.slice(2).join(' ')}`;
  }
  return `<g fill="none" stroke-linecap="round" opacity="${opacidad}">${grupos.map((g) => `<path d="${g.d}" stroke="${g.color}" stroke-width="${g.ancho}"/>`).join('')}</g>`;
}
const linea = (d: string, ancho = 1, color = TINTA, op = 1) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ''}/>`;
const forma = (d: string, relleno: string, ancho = 1.1) => `<path d="${d}" fill="${relleno}" stroke="${TINTA}" stroke-width="${ancho}" stroke-linejoin="round"/>`;
const mancha = (x: number, y: number, rx: number, ry: number, color: string, op: number, f = 'b2') =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${color}" opacity="${op}" filter="url(#${f})"/>`;

const DEFS = (luz: string, cielo: [string, string]) =>
  `<defs><clipPath id="marco"><path d="M52 326V84C52 46 84 25 125 25s73 21 73 59v242Z"/></clipPath>` +
  `<filter id="b1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.1"/></filter>` +
  `<filter id="b2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6"/></filter>` +
  `<filter id="b6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>` +
  `<linearGradient id="cielo" x2="0" y2="1"><stop stop-color="${cielo[0]}"/><stop offset=".75" stop-color="${cielo[1]}"/></linearGradient>` +
  `<linearGradient id="oro" x2="1" y2=".3"><stop stop-color="#8a6220"/><stop offset=".3" stop-color="#e9c878"/><stop offset=".55" stop-color="#b98a35"/><stop offset="1" stop-color="#5d3f14"/></linearGradient>` +
  `<linearGradient id="acero" x2="1" y2=".2"><stop stop-color="#5a6268"/><stop offset=".35" stop-color="#cfd3d0"/><stop offset=".6" stop-color="#868d90"/><stop offset="1" stop-color="#363c42"/></linearGradient>` +
  `<linearGradient id="lado"><stop offset=".3" stop-color="${TINTA}" stop-opacity="0"/><stop offset="1" stop-color="${TINTA}" stop-opacity=".62"/></linearGradient>` +
  `<radialGradient id="halo"><stop stop-color="${luz}" stop-opacity=".95"/><stop offset="1" stop-color="${luz}" stop-opacity="0"/></radialGradient>` +
  `<pattern id="tr" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0H3" stroke="${TINTA}" stroke-width=".9"/></pattern>` +
  `<radialGradient id="vin" cy=".4" r=".75"><stop offset=".55" stop-color="#1d1410" stop-opacity="0"/><stop offset="1" stop-color="#1d1410" stop-opacity=".6"/></radialGradient></defs>`;

// ---------- Fondos ----------
function fondo(p: Palo | 'X', r: Rnd) {
  let s = `<rect x="50" y="24" width="150" height="304" fill="url(#cielo)"/><circle cx="${p === 'C' ? 158 : 120}" cy="92" r="88" fill="url(#halo)"/>`;
  if (p === 'P') {
    s += forma('M50 178l22-44 12 18 20-46 24 50 18-26 24 40 16-24 16 34v90H50Z', '#8d9795', 0.6) +
      linea('M104 106l-7 30M104 106l8 34M72 134l-5 24M146 130l6 28', 0.8, '#eef0ea') +
      forma('M168 190v-62h4v-8h4v8h5v-14l5-14 5 14v76Z', '#6a706c', 0.7) + linea('M186 100v-10l9 3-9 3M175 138v5M187 126v6', 1) +
      forma('M50 206c30-16 60-6 90-14 24-6 44-4 62 4v140H50Z', '#5b6355', 0.6);
  } else if (p === 'C') {
    s += `<circle cx="164" cy="70" r="15" fill="#f8f3dc"/>`;
    for (const [x, w, c] of [[58, 7, '#8fa08c'], [84, 5, '#9aab96'], [176, 6, '#8fa08c'], [196, 9, '#65785f'], [50, 12, '#55674f'], [150, 4, '#a3b29d']] as [number, number, string][])
      s += `<path d="M${x - w} 330C${x - w * 0.5} 220 ${x - w * 0.6} 120 ${x - w * 0.4} 20h${w}C${x + w * 0.6} 120 ${x + w * 0.4} 220 ${x + w} 330Z" fill="${c}"/>`;
    s += hebras(r, 90, ['#4d6148', '#6f8465', '#c9cf9f'], [0.8, 1.8], (q) => {
      const x = q() < 0.5 ? entre(q, 48, 95) : entre(q, 150, 202), y = entre(q, 22, 70);
      return [x, y, x + entre(q, -5, 5), y + 3, x + entre(q, -8, 8), y + 6, x + entre(q, -8, 8), y + entre(q, 5, 12)];
    });
  } else if (p === 'D') {
    for (const [x, w] of [[50, 22], [178, 22]])
      s += forma(`M${x} 330V96l-6-8V78h${w + 12}v10l-6 8v234Z`, '#4b423d', 0.8) + linea(`M${x + 6} 100v220M${x + w - 6} 100v220M${x} 130h${w}M${x} 190h${w}M${x + 4} 150l${w / 2 - 4} -10 ${w / 2 - 4} 10`, 0.8, '#1d1613', 0.8);
    s += forma('M44 78C60 30 96 22 125 22s65 8 81 56l-14 2C178 48 150 38 125 38S72 48 58 80Z', '#3b332f', 0.8);
  } else if (p === 'T') {
    s += forma('M50 170c26-30 56-26 78-8 24-22 52-16 74 2v90H50Z', '#a3ab72', 0.6) + forma('M50 200c34-26 66-14 90-4 22-10 42-8 62 0v140H50Z', '#7d8a4e', 0.6) +
      forma('M168 194a14 14 0 0 1 28 0v6h-28Z', '#6d4a2c', 0.8) + `<circle cx="182" cy="192" r="8" fill="#3f6b4a" stroke="${TINTA}" stroke-width=".8"/><circle cx="182" cy="192" r="1.200" fill="#e9c878"/>` +
      forma('M60 176c-10-4-12-20 0-26 6-12 24-10 26 2 10 4 8 22-4 24Z', '#5f7440', 0.7) + linea('M73 176v18', 3, '#4a3524') +
      hebras(r, 40, ['#4a5a30', '#93a35f'], [0.7, 1.1], (q) => { const x = entre(q, 60, 86), y = entre(q, 148, 174); return [x, y, x + 2, y - 3, x + 4, y - 2, x + 5, y + 1]; });
  } else {
    s += forma('M50 24h150v60l-9 34-7-40-8 22-9-38-10 16-12-34-16 22-12-28-13 30-9-14-8 40-10-20-8 44Z', '#2a2c2c', 0.6) +
      forma('M50 330V214l12-26 8 34 10-16 8 34v90ZM200 330V206l-9-30-8 40-9-14-9 38v90Z', '#26292a', 0.6);
  }
  return s;
}

// ---------- Rostro ----------
interface Cara {
  y: number; w: number; h: number; piel: [string, string]; iris: string; ceja: string;
  nariz: number; mujer?: boolean; edad?: number; oreja?: 'punta' | 'media' | 'normal'; mandibula?: number; rubor?: number;
}

function cara(c: Cara, r: Rnd) {
  const { y, w, h } = c;
  const [luz, sombra] = c.piel;
  const m = c.mandibula ?? 0.62;
  const X = (k: number) => n(CX + k * w);
  const contorno = `M${X(-1)} ${n(y - h * 0.3)}C${X(-1.04)} ${n(y + h * 0.1)} ${X(-0.95)} ${n(y + h * 0.35)} ${X(-m)} ${n(y + h * 0.68)}C${X(-m * 0.6)} ${n(y + h * 0.93)} ${X(-0.2)} ${n(y + h)} ${CX} ${n(y + h)}` +
    `S${X(m * 0.6)} ${n(y + h * 0.93)} ${X(m)} ${n(y + h * 0.68)}C${X(0.95)} ${n(y + h * 0.35)} ${X(1.04)} ${n(y + h * 0.1)} ${X(1)} ${n(y - h * 0.3)}C${X(0.95)} ${n(y - h * 1.02)} ${X(-0.95)} ${n(y - h * 1.02)} ${X(-1)} ${n(y - h * 0.3)}Z`;
  let s = '';
  // orejas
  if (c.oreja) {
    const alto = { punta: 25, media: 13, normal: 8 }[c.oreja];
    for (const k of [-1, 1])
      s += forma(`M${X(k * 0.93)} ${n(y + 12)}C${n(CX + k * (w + 8))} ${n(y + 11)} ${n(CX + k * (w + 9))} ${n(y - 2)} ${n(CX + k * (w + (c.oreja === 'punta' ? 13 : 7)))} ${n(y - alto)}C${n(CX + k * (w + 2))} ${n(y - alto * 0.55)} ${X(k)} ${n(y - 9)} ${X(k * 0.93)} ${n(y - 7)}Z`, k > 0 ? sombra : luz, 1) +
        linea(`M${n(CX + k * (w + 1))} ${n(y + 7)}C${n(CX + k * (w + 5))} ${n(y + 2)} ${n(CX + k * (w + 4))} ${n(y - 5)} ${n(CX + k * (w + (c.oreja === 'punta' ? 9 : 5)))} ${n(y - alto * 0.65)}`, 0.8, TINTA, 0.6);
  }
  s += `<clipPath id="cara"><path d="${contorno}"/></clipPath><path d="${contorno}" fill="${luz}"/><g clip-path="url(#cara)">`;
  // volumen: lado en sombra, cuencas, pómulos, mentón
  s += `<path d="${contorno}" fill="url(#lado)"/>` +
    mancha(CX + w * 0.86, y + h * 0.2, w * 0.34, h * 0.8, sombra, 0.85) + mancha(CX - w * 1.02, y + h * 0.35, w * 0.2, h * 0.6, sombra, 0.7) +
    mancha(CX - w * 0.44, y - 4, w * 0.36, 5.5, sombra, c.mujer ? 0.6 : 0.95) + mancha(CX + w * 0.44, y - 4, w * 0.36, 5.5, sombra, 1) +
    mancha(CX, y + h * 0.99, w * 0.6, 5, sombra, 0.7) + mancha(CX - w * 0.72, y + h * 0.48, w * 0.2, h * 0.2, sombra, c.mujer ? 0.35 : 0.75) + mancha(CX + w * 0.7, y + h * 0.48, w * 0.22, h * 0.24, sombra, 0.8) +
    mancha(CX - w * 0.2, y - h * 0.52, w * 0.45, h * 0.16, '#fff3dc', 0.55) + mancha(CX - w * 0.55, y + h * 0.2, w * 0.2, h * 0.1, '#fff0d8', 0.6);
  if (c.rubor) s += mancha(CX - w * 0.55, y + h * 0.3, w * 0.24, h * 0.13, '#b4452f', c.rubor) + mancha(CX + w * 0.55, y + h * 0.3, w * 0.24, h * 0.13, '#a33d2b', c.rubor);
  // achurado del lado oscuro
  s += hebras(r, 34, [TINTA], [0.35, 0.55], (q, t) => {
    const yy = y - h * 0.6 + t * h * 1.5, k = 0.58 + 0.12 * Math.sin(t * 9) + q() * 0.08;
    return [CX + w * k, yy + 5, CX + w * 0.8, yy + 3, CX + w * 0.9, yy, CX + w * 1.05, yy - 4];
  }, 0.5);
  s += '</g>' + linea(contorno, 1.1);

  // nariz
  const ny = y + h * 0.36, nw = 4.4 * c.nariz;
  s += `<path d="M${n(CX + 1.5)} ${n(y - 5)}C${n(CX + 3)} ${n(y + 4)} ${n(CX + nw * 0.7)} ${n(ny - 6)} ${n(CX + nw + 0.8)} ${n(ny - 1)}C${n(CX + nw)} ${n(ny + 2.5)} ${n(CX + 2)} ${n(ny + 2)} ${CX} ${n(ny + 2.6)}Z" fill="${sombra}" opacity=".9" filter="url(#b1)"/>` +
    mancha(CX - 0.8, ny - 4, 1.5 * c.nariz, 6, '#fff3e0', 0.7, 'b1') +
    linea(`M${n(CX - nw)} ${n(ny - 0.6)}c-1 2.200.6 3 2 2.200M${n(CX + nw)} ${n(ny - 0.6)}c1 2.200-.6 3-2 2.200M${n(CX - 1.8)} ${n(ny + 2.4)}q1.800 1.300 3.600 0`, 0.9) +
    linea(`M${n(CX + 2.4)} ${n(y - 4)}C${n(CX + 2.2)} ${n(y + 3)} ${n(CX + 3)} ${n(ny - 6)} ${n(CX + nw)} ${n(ny - 2)}`, 0.6, TINTA, 0.55);

  // ojos
  const ex = w * 0.43, ew = w * (c.mujer ? 0.235 : 0.215), eh = c.mujer ? 3.1 : 2.4;
  for (const k of [-1, 1]) {
    const x = CX + k * ex;
    const ojo = `M${n(x - ew)} ${n(y + 0.6 + (k < 0 ? -0.5 : 0.4))}Q${n(x - k * 0.6)} ${n(y - eh * 1.75)} ${n(x + ew)} ${n(y + 0.6 + (k > 0 ? -0.5 : 0.4))}Q${n(x)} ${n(y + eh * 1.35)} ${n(x - ew)} ${n(y + 0.6 + (k < 0 ? -0.5 : 0.4))}Z`;
    s += `<clipPath id="o${k}"><path d="${ojo}"/></clipPath><path d="${ojo}" fill="${k > 0 ? '#cfc2ab' : '#e9dfca'}"/><g clip-path="url(#o${k})"><circle cx="${n(x - 0.4)}" cy="${n(y - 0.5)}" r="${n(eh * 0.98)}" fill="${c.iris}" stroke="${TINTA}" stroke-width=".7"/><circle cx="${n(x - 0.4)}" cy="${n(y - 0.5)}" r="1.200" fill="#120d0a"/><path d="M${n(x - ew)} ${n(y - 3.6)}h${n(ew * 2)}v2.200q-${n(ew)}-1.800-${n(ew * 2)} 0Z" fill="${TINTA}" opacity=".45"/></g><circle cx="${n(x - 1.3)}" cy="${n(y - 1.4)}" r=".65" fill="#fff"/>` +
      linea(`M${n(x - ew)} ${n(y + 0.4)}Q${n(x - k * 0.6)} ${n(y - eh * 1.75)} ${n(x + ew)} ${n(y + 0.4)}`, c.mujer ? 1.5 : 1.25) +
      linea(`M${n(x - ew * 0.8)} ${n(y + 1.8)}Q${n(x)} ${n(y + eh * 1.3)} ${n(x + ew * 0.8)} ${n(y + 1.8)}`, 0.5, TINTA, 0.65) +
      linea(`M${n(x - ew * 0.95)} ${n(y - 3)}Q${n(x)} ${n(y - eh * 2.5)} ${n(x + ew)} ${n(y - 2.8)}`, 0.6, TINTA, 0.55);
    // cejas
    s += hebras(r, c.mujer ? 16 : 28, [c.ceja, TINTA], [0.5, c.mujer ? 0.7 : 1], (q, t) => {
      const a = x - k * ew * 1.15 + k * t * ew * 2.4, b = y - (c.mujer ? 8 : 6.4) - Math.sin(t * 2.6) * 2 + (c.mujer ? 0 : (1 - t) * 1.2);
      return [a, b + 0.9, a + k * 0.8, b, a + k * 1.8, b - 0.6, a + k * entre(q, 2.6, 4), b - entre(q, 0, 0.9)];
    });
  }
  // edad: arrugas
  const e = c.edad ?? 0;
  if (e > 0) {
    s += linea(`M${n(CX - w * 0.38)} ${n(ny)}Q${n(CX - w * 0.56)} ${n(ny + 5)} ${n(CX - w * 0.52)} ${n(ny + 11)}M${n(CX + w * 0.38)} ${n(ny)}Q${n(CX + w * 0.56)} ${n(ny + 5)} ${n(CX + w * 0.52)} ${n(ny + 11)}`, 0.8, TINTA, 0.6) +
      linea(`M${n(CX - ex - 4)} ${n(y + 5.5)}q4 2.500 8 .5M${n(CX + ex - 4)} ${n(y + 6)}q4 2 8-.5M${n(CX - 2)} ${n(y - 9)}l.8 4.500M${n(CX + 2.4)} ${n(y - 9)}l-.6 4.500`, 0.65, TINTA, 0.65);
    if (e > 1) s += linea(`M${n(CX - w * 0.5)} ${n(y - h * 0.44)}q${n(w * 0.5)}-3 ${n(w)} 0M${n(CX - w * 0.42)} ${n(y - h * 0.34)}q${n(w * 0.42)}-2.500 ${n(w * 0.84)} 0M${n(CX - ex * 1.65)} ${n(y - 0.5)}l-3-1.500M${n(CX - ex * 1.65)} ${n(y + 1.5)}l-3 1`, 0.55, TINTA, 0.55);
  }
  // boca
  const by = y + h * 0.62, bw = w * (c.mujer ? 0.29 : 0.33);
  s += `<path d="M${n(CX - bw)} ${n(by)}Q${n(CX - 3)} ${n(by - (c.mujer ? 4 : 2.6))} ${CX} ${n(by - (c.mujer ? 2 : 1.4))}Q${n(CX + 3)} ${n(by - (c.mujer ? 4 : 2.6))} ${n(CX + bw)} ${n(by)}Q${CX} ${n(by + (c.mujer ? 6.5 : 4.4))} ${n(CX - bw)} ${n(by)}Z" fill="${c.mujer ? '#8f3a30' : '#94584a'}" opacity=".85"/>` +
    linea(`M${n(CX - bw - 0.8)} ${n(by - 0.2)}Q${n(CX - 3)} ${n(by - 0.6)} ${CX} ${n(by + 0.4)}Q${n(CX + 3)} ${n(by - 0.6)} ${n(CX + bw + 0.8)} ${n(by - 0.2)}`, 1) +
    mancha(CX - 1, by + 2.1, bw * 0.35, 0.8, '#f3cdb2', 0.6, 'b1') + mancha(CX, by + 5.6, bw * 0.7, 1.4, sombra, 0.9, 'b1');
  return s;
}

// ---------- Pelo y barba ----------
/** Melena lisa detrás de la cabeza. */
function melena(c: Cara, largo: number, vuelo: number, tonos: string[], r: Rnd, onda = 2) {
  const { y, w, h } = c, top = y - h * 0.98;
  return forma(`M${CX} ${n(top - 5)}C${n(CX - w - 14)} ${n(top - 4)} ${n(CX - w - 10)} ${n(y)} ${n(CX - w - vuelo)} ${n(y + largo)}L${n(CX + w + vuelo)} ${n(y + largo)}C${n(CX + w + 10)} ${n(y)} ${n(CX + w + 14)} ${n(top - 4)} ${CX} ${n(top - 5)}Z`, tonos[0], 0.8) +
    hebras(r, 170, tonos, [0.7, 1.5], (q, t) => {
      const k = t < 0.5 ? -1 : 1, u = q();
      return [CX + k * (w * 0.6 + u * 10), y - h * 0.5, CX + k * (w + 4 + u * 8), y - 4, CX + k * (w * 0.9 + u * vuelo) + entre(q, -onda, onda) * 2, y + largo * 0.5, CX + k * (w * 0.55 + u * (vuelo + w * 0.45)), y + largo + entre(q, -8, 6)];
    });
}
/** Pelo que nace de la partidura y enmarca el rostro. */
function flequillo(c: Cara, largo: number, tonos: string[], r: Rnd, abre = 0.62) {
  const { y, w, h } = c, top = y - h * 0.8;
  const lado = (k: number) => `M${CX} ${n(top - 9)}C${n(CX + k * w * 0.9)} ${n(top - 10)} ${n(CX + k * (w + 9))} ${n(y - h * 0.5)} ${n(CX + k * (w + 7))} ${n(y + 6)}L${n(CX + k * (w - 1))} ${n(y + 2)}C${n(CX + k * w * 0.98)} ${n(y - h * 0.35)} ${n(CX + k * w * abre)} ${n(top + 7)} ${CX} ${n(top + 1)}Z`;
  return `<path d="${lado(-1)}${lado(1)}" fill="${tonos[1]}"/>` +
    hebras(r, 150, tonos, [0.6, 1.25], (q, t) => {
      const k = t < 0.5 ? -1 : 1, u = q();
      return [CX + k * u * 2, top - 8 * u + 0.5, CX + k * w * (abre + u * 0.35), top + 4 - u * 13, CX + k * (w * 0.96 + u * 8), y - h * 0.42 - u * 5, CX + k * (w - 0.5 + u * 8.5), y + largo * (0.35 + q() * 0.65)];
    });
}
function rizos(c: Cara, tonos: string[], r: Rnd, bajo = 6, volumen = 11) {
  const { y, w, h } = c, top = y - h * 0.72;
  let s = `<path d="M${n(CX - w - 5)} ${n(y + bajo)}C${n(CX - w - volumen - 5)} ${n(y - h * 0.5)} ${n(CX - w * 0.8)} ${n(top - volumen - 9)} ${CX} ${n(top - volumen - 7)}S${n(CX + w + volumen + 5)} ${n(y - h * 0.5)} ${n(CX + w + 5)} ${n(y + bajo)}L${n(CX + w * 0.94)} ${n(y - 4)}C${n(CX + w * 0.85)} ${n(top + 9)} ${n(CX + w * 0.3)} ${n(top + 5)} ${CX} ${n(top + 6)}S${n(CX - w * 0.85)} ${n(top + 9)} ${n(CX - w * 0.94)} ${n(y - 4)}Z" fill="${tonos[0]}"/>`;
  const caminos = tonos.map(() => ''), sombras = { d: '' };
  for (let i = 0; i < 260; i++) {
    const a = Math.PI * (r() * 1.24 - 0.12), q = Math.sqrt(r());
    const rx = w * 0.86 + q * (volumen + 2), ry = h * 0.5 + q * (volumen + 10);
    const x = CX - Math.cos(a) * rx, yy = y - 4 - Math.sin(a) * ry, R = entre(r, 2.2, 4.4), g = r() < 0.5 ? 1 : -1;
    const d = `M${n(x - R * g)} ${n(yy)}c0 ${n(-R * 1.3)} ${n(R * 1.9 * g)} ${n(-R * 1.3)} ${n(R * 1.9 * g)} 0s${n(-R * 1.4 * g)} ${n(R)} ${n(-R * 1.3 * g)} ${n(-R * 0.2)}`;
    if (i % 5 === 0) sombras.d += d; else caminos[i % tonos.length] += d;
  }
  return s + `<g fill="none" stroke-linecap="round"><path d="${sombras.d}" stroke="${TINTA}" stroke-width="1.300" opacity=".75"/>${caminos.map((d, i) => `<path d="${d}" stroke="${tonos[i]}" stroke-width="${i === 2 ? 0.8 : 1.5}"/>`).join('')}</g>`;
}
function barba(c: Cara, largo: number, ancho: number, tonos: string[], r: Rnd, onda = 3) {
  const { y, w, h } = c, by = y + h * 0.62;
  return `<path d="M${n(CX - w * 0.98)} ${n(y + 7)}C${n(CX - w * 0.8)} ${n(by - 4)} ${n(CX - w * 0.5)} ${n(by - 7)} ${CX} ${n(by - 6)}S${n(CX + w * 0.8)} ${n(by - 4)} ${n(CX + w * 0.98)} ${n(y + 7)}C${n(CX + ancho * 1.1)} ${n(by + largo * 0.4)} ${n(CX + ancho * 0.8)} ${n(by + largo * 0.85)} ${CX} ${n(by + largo)}S${n(CX - ancho * 1.1)} ${n(by + largo * 0.4)} ${n(CX - w * 0.98)} ${n(y + 7)}Z" fill="${tonos[0]}"/>` +
    hebras(r, 260, tonos, [0.6, 1.3], (q, t) => {
      const u = t * 2 - 1, a = Math.abs(u), d = q();
      const x0 = CX + u * w * 0.97, y0 = y + 8 + (1 - a * a) * (h * 0.62 - 1) + d * largo * 0.3, x1 = CX + u * ancho * (0.95 - d * 0.35);
      return [x0, y0, x0 + u * 4, y0 + largo * 0.25, x1 + entre(q, -onda, onda), y0 + largo * 0.45, x1 * 0.85 + CX * 0.15 + entre(q, -onda, onda), Math.min(by + largo * (1.02 - a * 0.38), y0 + largo * entre(q, 0.5, 0.95))];
    }) +
    // bigote
    `<path d="M${CX} ${n(by - 7)}C${n(CX - 7)} ${n(by - 8)} ${n(CX - w * 0.5)} ${n(by - 2)} ${n(CX - w * 0.66)} ${n(by + 8)}C${n(CX - w * 0.35)} ${n(by + 3)} ${n(CX - 4)} ${n(by + 1)} ${CX} ${n(by - 1.5)}C${n(CX + 4)} ${n(by + 1)} ${n(CX + w * 0.35)} ${n(by + 3)} ${n(CX + w * 0.66)} ${n(by + 8)}C${n(CX + w * 0.5)} ${n(by - 2)} ${n(CX + 7)} ${n(by - 8)} ${CX} ${n(by - 7)}Z" fill="${tonos[1]}"/>` +
    hebras(r, 60, tonos, [0.5, 1], (q, t) => {
      const k = t < 0.5 ? -1 : 1, u = q();
      return [CX + k * u * 5, by - 6 + u * 3, CX + k * w * 0.25, by - 6 + u * 4, CX + k * w * 0.5, by - 3 + u * 4, CX + k * w * entre(q, 0.45, 0.72), by + entre(q, 4, 11)];
    }) +
    `<path d="M${n(CX - 5)} ${n(by + 1.4)}Q${CX} ${n(by + 5)} ${n(CX + 5)} ${n(by + 1.4)}Q${CX} ${n(by + 2)} ${n(CX - 5)} ${n(by + 1.4)}Z" fill="#8f5346"/>`;
}
function trenza(x: number, y: number, largo: number, ancho: number, tonos: string[], deriva = 0) {
  let s = '';
  const pasos = Math.round(largo / (ancho * 0.75));
  for (let i = 0; i < pasos; i++) {
    const yy = y + i * ancho * 0.75, xx = x + (deriva * i) / pasos, k = i % 2 ? 1 : -1, a = ancho * (1 - 0.35 * (i / pasos));
    s += forma(`M${n(xx - k * a * 0.5)} ${n(yy)}C${n(xx - k * a * 0.2)} ${n(yy - a * 0.4)} ${n(xx + k * a * 0.6)} ${n(yy - a * 0.1)} ${n(xx + k * a * 0.5)} ${n(yy + a * 0.5)}C${n(xx + k * a * 0.3)} ${n(yy + a)} ${n(xx - k * a * 0.3)} ${n(yy + a * 0.9)} ${n(xx - k * a * 0.5)} ${n(yy)}Z`, tonos[1 + (i % 2)], 0.7) +
      linea(`M${n(xx - k * a * 0.25)} ${n(yy + a * 0.1)}Q${n(xx + k * a * 0.2)} ${n(yy + a * 0.15)} ${n(xx + k * a * 0.3)} ${n(yy + a * 0.55)}`, 0.5, tonos[0]);
  }
  const fy = y + largo;
  return s + forma(`M${n(x + deriva - ancho * 0.4)} ${n(fy)}h${n(ancho * 0.8)}v${n(ancho * 0.6)}h-${n(ancho * 0.8)}Z`, 'url(#oro)', 0.8) +
    linea(`M${n(x + deriva - 2)} ${n(fy + ancho * 0.6)}l-1 6M${n(x + deriva)} ${n(fy + ancho * 0.6)}v7M${n(x + deriva + 2)} ${n(fy + ancho * 0.6)}l1 6`, 1.2, tonos[1]);
}

// ---------- Cuerpo ----------
interface Cuerpo { sube?: number; y: number; hombros: number; capa: [string, string]; tunica: string; piel: [string, string]; abrigo?: boolean; ribete?: string }
function cuerpo(b: Cuerpo, r: Rnd, centro = '') {
  const { y, hombros: H } = b;
  const capa = `M${n(CX - 13)} ${n(y)}C${n(CX - 24)} ${n(y + 12)} ${n(CX - H)} ${n(y + 10)} ${n(CX - H - 3)} ${n(y + 46)}L${n(CX - H - 9)} 332H${n(CX + H + 9)}L${n(CX + H + 3)} ${n(y + 46)}C${n(CX + H)} ${n(y + 10)} ${n(CX + 24)} ${n(y + 12)} ${n(CX + 13)} ${n(y)}Z`;
  let s = forma(`M${CX - 11} ${n(y - 24)}V${n(y + 14)}H${CX + 11}V${n(y - 24)}Z`, b.piel[0], 0.8) + `<path d="M${CX - 11} ${n(y - 26)}h22v18q-11 9-22 0Z" fill="${b.piel[1]}" opacity=".85" filter="url(#b1)"/>`;
  s += `<clipPath id="cuerpo"><path d="${capa}"/></clipPath>`;
  // túnica central
  s += forma(`M${CX - 17} ${n(y + 6)}Q${CX} ${n(y + 20)} ${CX + 17} ${n(y + 6)}L${CX + 34} 332H${CX - 34}Z`, b.tunica, 0.9) + centro;
  // capa abierta al centro
  for (const k of [-1, 1]) {
    const d = `M${n(CX + k * 13)} ${n(y - 1)}C${n(CX + k * 24)} ${n(y + 12)} ${n(CX + k * H)} ${n(y + 10)} ${n(CX + k * (H + 3))} ${n(y + 46)}L${n(CX + k * (H + 9))} 332H${n(CX + k * 27)}C${n(CX + k * 25)} ${n(y + 90)} ${n(CX + k * 24)} ${n(y + 46)} ${n(CX + k * 13)} ${n(y - 1)}Z`;
    s += forma(d, k < 0 ? b.capa[0] : b.capa[1], 1.1);
    // pliegues
    s += hebras(r, 15, [TINTA], [0.6, 1.3], (q, t) => {
      const x = CX + k * (22 + t * (H - 20));
      return [x + k * 2, y + 26 + 26 * t + q() * 16, x + k * 4, y + 70, x - k * 2, y + 110, x + k * (4 + 5 * t), 332];
    }, 0.55) + hebras(r, 9, [b.capa[0], '#fff2d4'], [0.8, 1.6], (q, t) => {
      const x = CX + k * (25 + t * (H - 24));
      return [x, y + 30 + 24 * t, x + k * 3, y + 70, x - k * 1, y + 110, x + k * (4 + 5 * t), 332];
    }, 0.28);
    if (b.ribete) s += linea(`M${n(CX + k * 14)} ${n(y + 1)}C${n(CX + k * 25)} ${n(y + 46)} ${n(CX + k * 27)} ${n(y + 90)} ${n(CX + k * 29)} 332`, 5, TINTA) + linea(`M${n(CX + k * 14)} ${n(y + 1)}C${n(CX + k * 25)} ${n(y + 46)} ${n(CX + k * 27)} ${n(y + 90)} ${n(CX + k * 29)} 332`, 3.4, b.ribete) + `<path d="M${n(CX + k * 14)} ${n(y + 1)}C${n(CX + k * 25)} ${n(y + 46)} ${n(CX + k * 27)} ${n(y + 90)} ${n(CX + k * 29)} 332" fill="none" stroke="${TINTA}" stroke-width="1.200" stroke-dasharray=".1 4" stroke-linecap="round"/>`;
  }
  if (b.abrigo) {
    // cuello de piel
    const tonos = ['#4b3a2e', '#8d765c', '#cdb996'];
    s += `<path d="M${CX - 15} ${n(y - 7)}C${n(CX - H * 0.8)} ${n(y + 2)} ${n(CX - H - 5)} ${n(y + 14)} ${n(CX - H - 4)} ${n(y + 36)}C${n(CX - 40)} ${n(y + 34)} ${CX - 22} ${n(y + 38)} ${CX - 16} ${n(y + 52)}Q${CX - 8} ${n(y + 22)} ${CX} ${n(y + 24)}Q${CX + 8} ${n(y + 22)} ${CX + 16} ${n(y + 52)}C${CX + 22} ${n(y + 38)} ${n(CX + 40)} ${n(y + 34)} ${n(CX + H + 4)} ${n(y + 36)}C${n(CX + H + 5)} ${n(y + 14)} ${n(CX + H * 0.8)} ${n(y + 2)} ${CX + 15} ${n(y - 7)}Q${CX} ${n(y + 14)} ${CX - 15} ${n(y - 7)}Z" fill="${tonos[1]}"/>` +
      hebras(r, 620, [TINTA, ...tonos], [0.6, 1.1], (q, t) => {
        const k = t < 0.5 ? -1 : 1, u = q(), x = CX + k * (13 + u * (H - 9)), yy = y - 4 + u * 13 + q() * (u < 0.35 ? 44 - u * 50 : 26);
        return [x, yy, x + k * 2, yy + 2, x + k * 3, yy + 5, x + k * entre(q, 1, 5), yy + entre(q, 6, 11)];
      });
  }
  return `<g transform="translate(0 ${-(b.sube ?? 0)})">${s}<path d="${capa}" fill="url(#lado)" opacity=".8"/></g>`;
}

const gema = (x: number, y: number, t: number, color: string) =>
  forma(`M${x} ${n(y - t)}L${n(x + t * 0.75)} ${y}L${x} ${n(y + t)}L${n(x - t * 0.75)} ${y}Z`, color, 0.8) + linea(`M${n(x - t * 0.3)} ${n(y - t * 0.2)}L${x} ${n(y - t * 0.6)}`, 0.8, '#fff', 0.8);
const broche = (y: number, color: string) => `<circle cx="${CX}" cy="${y}" r="7" fill="url(#oro)" stroke="${TINTA}"/><circle cx="${CX}" cy="${y}" r="4.800" fill="none" stroke="${TINTA}" stroke-width=".7" stroke-dasharray="1 1.400"/>` + gema(CX, y, 3.6, color);
const cadena = (y: number, w: number, baja: number, color: string) =>
  linea(`M${CX - w} ${y}Q${CX} ${y + baja * 2} ${CX + w} ${y}`, 2, TINTA) + linea(`M${CX - w} ${y}Q${CX} ${y + baja * 2} ${CX + w} ${y}`, 1.1, '#e9c878') + gema(CX, y + baja + 4, 4.5, color);
const hoja = (x: number, y: number, ang: number, t: number, c: string) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(ang)}) scale(${t})"><path d="M0 0C3-3 4-8 0-13-4-8-3-3 0 0Z" fill="${c}" stroke="${TINTA}" stroke-width=".9"/><path d="M0 0V-10" stroke="${TINTA}" stroke-width=".6"/></g>`;

// ---------- Personajes ----------
const CLARA: [string, string] = ['#ecd0ae', '#a8704e'];
const PALIDA: [string, string] = ['#f1dfc6', '#b08a6c'];
const CURTIDA: [string, string] = ['#d9ab80', '#855035'];
const ROSADA: [string, string] = ['#ecc49c', '#a8613f'];

function personaje(letra: Letra, p: Palo, r: Rnd): string {
  if (p === 'P') {
    if (letra === 'K') {
      const c: Cara = { y: 118, w: 24, h: 40, piel: CLARA, iris: '#5d7078', ceja: '#5b4a3e', nariz: 1.15, edad: 2, oreja: 'normal', mandibula: 0.7 };
      const pelo = ['#3c3029', '#6f5d4e', '#b3a18c'];
      return melena(c, 58, 15, pelo, r, 4) + cuerpo({ sube: 7, y: 172, hombros: 60, capa: ['#33445c', '#27344a'], tunica: '#7f8687', piel: CLARA, abrigo: true, ribete: '#c39a48' }, r,
        cota(190, r) + forma(`M${CX - 26} 236h52l6 96h-64Z`, '#33445c', 0.9) + sol(CX, 278)) +
        cara(c, r) + barba(c, 36, 22, pelo, r) + flequillo(c, 46, pelo, r, 0.66) + corona(78, 27, 24, 'puntas') + broche(212, '#8c2230');
    }
    if (letra === 'Q') {
      const c: Cara = { y: 120, w: 21, h: 37, piel: CLARA, iris: '#6a6a42', ceja: '#4a2f20', nariz: 0.85, mujer: true, mandibula: 0.52, rubor: 0.25 };
      const pelo = ['#24150f', '#4a2c1d', '#80543a'];
      return melena(c, 92, 17, pelo, r, 6) + cuerpo({ sube: 8, y: 170, hombros: 47, capa: ['#6d2230', '#4f1722'], tunica: '#d8c7a3', piel: CLARA, ribete: '#c39a48' }, r,
        escote(170, CLARA) + bordado(212, '#8a6a34') + cadena(178, 13, 11, '#33445c')) +
        cara(c, r) + flequillo(c, 74, pelo, r, 0.7) + corona(83, 23, 15, 'fina');
    }
    const c: Cara = { y: 122, w: 23, h: 38, piel: CURTIDA, iris: '#5c6a55', ceja: '#2e221b', nariz: 1.05, edad: 1, mandibula: 0.68 };
    const pelo = ['#1f1713', '#3d2e25', '#6d5645'];
    return espada(172) + melena(c, 34, 6, pelo, r, 4) + capucha(c, '#4c5443', '#343b30', r) +
      cuerpo({ sube: 7, y: 172, hombros: 55, capa: ['#4c5443', '#373e32'], tunica: '#6a4a32', piel: CURTIDA }, r, cota(188, r) + correas(222)) +
      cara(c, r) + barba(c, 11, 18, pelo, r, 1.5) + flequillo(c, 30, pelo, r, 0.6) + broche(190, '#8b9a9c');
  }
  if (p === 'C') {
    if (letra === 'K') {
      const c: Cara = { y: 114, w: 21.5, h: 41, piel: PALIDA, iris: '#5f7f8e', ceja: '#a59678', nariz: 0.95, oreja: 'punta', mandibula: 0.55, edad: 0.5 };
      const pelo = ['#8d8674', '#c9c1ab', '#f3eedd'];
      return melena(c, 112, 17, pelo, r) + cuerpo({ sube: 8, y: 170, hombros: 54, capa: ['#7d2a2c', '#5a1b1f'], tunica: '#dcd2b4', piel: PALIDA, ribete: '#cdb06a' }, r, bordado(204, '#7d6a3a') + cuelloAlto(166, '#dcd2b4')) +
        cara(c, r) + flequillo(c, 88, pelo, r, 0.6) + corona(76, 23, 26, 'ramas') + broche(200, '#7fa7a0');
    }
    if (letra === 'Q') {
      const c: Cara = { y: 118, w: 20, h: 38, piel: PALIDA, iris: '#4f7f7a', ceja: '#a8834a', nariz: 0.78, mujer: true, oreja: 'punta', mandibula: 0.46, rubor: 0.18 };
      const pelo = ['#8a6428', '#cfa251', '#f4dfa0'];
      return melena(c, 120, 18, pelo, r, 7) + cuerpo({ sube: 7, y: 168, hombros: 45, capa: ['#6f8c80', '#4c665c'], tunica: '#efe8d2', piel: PALIDA, ribete: '#cfd3c6' }, r,
        escote(168, PALIDA) + bordado(210, '#8aa395') + cadena(176, 12, 12, '#7d2a2c')) +
        cara(c, r) + flequillo(c, 96, pelo, r, 0.68) + corona(88, 21, 9, 'diadema');
    }
    const c: Cara = { y: 120, w: 21, h: 38, piel: PALIDA, iris: '#66763c', ceja: '#4b3220', nariz: 0.9, oreja: 'punta', mandibula: 0.54 };
    const pelo = ['#3f2616', '#7a4d2c', '#bb8550'];
    return arco() + melena(c, 74, 10, pelo, r) + cuerpo({ sube: 7, y: 172, hombros: 50, capa: ['#4d6b43', '#364d31'], tunica: '#8a6b42', piel: PALIDA, ribete: '#b9a566' }, r, cuelloAlto(168, '#8a6b42') + correas(216)) +
      cara(c, r) + flequillo(c, 62, pelo, r, 0.6) + trenza(CX - 24, 134, 50, 6.5, pelo, -3) + trenza(CX + 24, 134, 50, 6.5, pelo, 3) + broche(196, '#7d2a2c');
  }
  if (p === 'D') {
    if (letra === 'K') {
      const c: Cara = { y: 126, w: 30, h: 38, piel: ROSADA, iris: '#4d6471', ceja: '#a3532a', nariz: 1.75, edad: 2, oreja: 'normal', mandibula: 0.78, rubor: 0.35 };
      const pelo = ['#5d2412', '#9c4a22', '#dd955a'];
      return melena(c, 60, 20, pelo, r, 5) + cuerpo({ y: 178, hombros: 71, capa: ['#5a3323', '#3f2419'], tunica: '#6c6f70', piel: ROSADA, abrigo: true, ribete: '#c39a48' }, r, cota(200, r)) +
        cara(c, r) + barba(c, 128, 42, pelo, r, 6) + flequillo(c, 40, pelo, r, 0.72) + trenza(CX - 21, 178, 78, 10, pelo, -4) + trenza(CX + 21, 178, 78, 10, pelo, 4) + trenza(CX, 192, 88, 12, pelo) + corona(92, 33, 25, 'bloque');
    }
    if (letra === 'Q') {
      const c: Cara = { y: 128, w: 27, h: 36, piel: ROSADA, iris: '#6b4a2a', ceja: '#5a2f1c', nariz: 1.25, mujer: true, oreja: 'normal', mandibula: 0.7, rubor: 0.4 };
      const pelo = ['#43200f', '#7e4423', '#bf7e47'];
      return melena(c, 40, 12, pelo, r) + cuerpo({ y: 176, hombros: 62, capa: ['#8a5a24', '#623d18'], tunica: '#3f4d55', piel: ROSADA, abrigo: true, ribete: '#d3b265' }, r, bordado(222, '#d3b265')) +
        cara(c, r) + flequillo(c, 22, pelo, r, 0.74) + trenza(CX - 34, 142, 118, 14, pelo, -2) + trenza(CX + 34, 142, 118, 14, pelo, 2) + corona(97, 30, 13, 'banda') + cadena(196, 20, 14, '#a3362c');
    }
    const c: Cara = { y: 132, w: 28.500, h: 36, piel: CURTIDA, iris: '#3f3a2c', ceja: '#2a1c14', nariz: 1.6, edad: 1, mandibula: 0.78 };
    const pelo = ['#1f1511', '#46301f', '#7f5c3c'];
    return hacha() + melena(c, 40, 14, pelo, r, 5) + cuerpo({ y: 180, hombros: 69, capa: ['#4a4f52', '#33383b'], tunica: '#6c6f70', piel: CURTIDA, ribete: '#8d765c' }, r, cota(196, r) + correas(250)) +
      hombreras(180, 69) + cara(c, r) + barba(c, 74, 34, pelo, r, 5) + trenza(CX - 13, 186, 38, 8, pelo, -2) + trenza(CX + 13, 186, 38, 8, pelo, 2) + yelmo(c);
  }
  // medianos
  if (letra === 'K') {
    const c: Cara = { y: 134, w: 26, h: 35, piel: ROSADA, iris: '#6b4f2c', ceja: '#8f8472', nariz: 1.35, edad: 2, oreja: 'media', mandibula: 0.72, rubor: 0.5 };
    const pelo = ['#7a7164', '#aea391', '#e6dfcc'];
    return cuerpo({ sube: 6, y: 180, hombros: 54, capa: ['#5d6b3a', '#444f2a'], tunica: '#a8772f', piel: ROSADA, ribete: '#d3b265' }, r, chaleco(196, '#7e3527') + panuelo(182, '#e9dfc6')) +
      cara(c, r) + rizos(c, pelo, r, 20, 11) + patillas(c, pelo, r) + guirnalda(c, ['#5f7440', '#8a9a4c', '#b98a35'], r, 'bellotas') + pipa(c);
  }
  if (letra === 'Q') {
    const c: Cara = { y: 136, w: 23.500, h: 33, piel: ROSADA, iris: '#4f6b4a', ceja: '#5a3a1f', nariz: 0.95, mujer: true, oreja: 'media', mandibula: 0.6, rubor: 0.5 };
    const pelo = ['#5e3a1a', '#99672f', '#d9a95d'];
    return melena(c, 52, 13, pelo, r, 8) + cuerpo({ sube: 5, y: 178, hombros: 45, capa: ['#8a4a35', '#673323'], tunica: '#efe3c4', piel: ROSADA, ribete: '#e0cf9f' }, r, escote(178, ROSADA) + corpino(214)) +
      cara(c, r) + rizos(c, pelo, r, 34, 12) + guirnalda(c, ['#6d8248', '#8a9a4c', '#5f7440'], r, 'flores') + cadena(186, 11, 8, '#5f7440');
  }
  const c: Cara = { y: 134, w: 24, h: 34, piel: ROSADA, iris: '#4c5e6e', ceja: '#3f2616', nariz: 1.1, oreja: 'media', mandibula: 0.62, rubor: 0.42 };
  const pelo = ['#2f1d12', '#5f3d24', '#94643b'];
  return baston() + cuerpo({ sube: 6, y: 180, hombros: 50, capa: ['#4f5b4a', '#3a4437'], tunica: '#c7ac78', piel: ROSADA }, r, chaleco(198, '#8a6b2f') + correas(236)) +
    bufanda(180, r) + cara(c, r) + rizos(c, pelo, r, 12, 12);
}

// ---------- Prendas y objetos ----------
const recorte = (id: string, y: number, dentro: string) => `<clipPath id="${id}"><path d="M${CX - 17} ${y - 10}H${CX + 17}L${CX + 34} 332H${CX - 34}Z"/></clipPath><g clip-path="url(#${id})">${dentro}</g>`;
function cota(y: number, _r: Rnd) {
  let d = '';
  for (let j = 0; j < 34; j++) for (let i = 0; i < 16; i++) d += `M${CX - 36 + i * 4.8 + (j % 2) * 2.4} ${y - 12 + j * 3.6}a2.200 2.200 0 0 0 4.400 0`;
  return recorte('cota', y, `<rect x="85" y="${y - 14}" width="80" height="150" fill="url(#acero)"/><path d="${d}" fill="none" stroke="${TINTA}" stroke-width=".8"/>`);
}
function sol(x: number, y: number) {
  const rayos = Array.from({ length: 12 }, (_, i) => `<path d="M0-10L1.800-17 0-21-1.800-17Z" transform="rotate(${i * 30})"/>`).join('');
  return `<g transform="translate(${x} ${y})" fill="url(#oro)" stroke="${TINTA}" stroke-width=".7">${rayos}<circle r="8"/><circle r="4.500" fill="none"/></g>`;
}
const escote = (y: number, piel: [string, string]) => forma(`M${CX - 16} ${y + 4}Q${CX - 13} ${y + 32} ${CX} ${y + 36}Q${CX + 13} ${y + 32} ${CX + 16} ${y + 4}Z`, piel[0], 0.9) + mancha(CX + 6, y + 14, 7, 12, piel[1], 0.5) + linea(`M${CX - 12} ${y + 10}q7 5 10 4M${CX + 12} ${y + 10}q-7 5-10 4`, 0.7, TINTA, 0.5);
const cuelloAlto = (y: number, color: string) => forma(`M${CX - 13} ${y - 10}Q${CX} ${y + 2} ${CX + 13} ${y - 10}L${CX + 18} ${y + 12}Q${CX} ${y + 26} ${CX - 18} ${y + 12}Z`, color, 1) + linea(`M${CX - 14} ${y - 4}Q${CX} ${y + 8} ${CX + 14} ${y - 4}`, 0.8);
function bordado(y: number, color: string) {
  let s = '';
  for (let k = 0; k < 6; k++) {
    const yy = y + k * 20;
    s += linea(`M${CX} ${yy}c-9 2-11 9-5 11 4 1 5-4 2-5M${CX} ${yy}c9 2 11 9 5 11-4 1-5-4-2-5M${CX} ${yy + 4}v13`, 1.1, color) + `<circle cx="${CX}" cy="${yy + 1}" r="1.600" fill="${color}"/>`;
  }
  return s;
}
const correas = (y: number) => linea(`M${CX - 34} ${y - 26}L${CX + 34} ${y + 22}`, 8.500) + linea(`M${CX - 34} ${y - 26}L${CX + 34} ${y + 22}`, 6.500, '#7a5232') + `<path d="M${CX - 34} ${y - 26}L${CX + 34} ${y + 22}" stroke="#d9b98a" stroke-width=".8" stroke-dasharray="2 2.500"/>` +
  `<rect x="${CX - 5}" y="${y - 7}" width="10" height="9" rx="1.500" transform="rotate(35 ${CX} ${y - 2})" fill="none" stroke="${TINTA}" stroke-width="3.500"/><rect x="${CX - 5}" y="${y - 7}" width="10" height="9" rx="1.500" transform="rotate(35 ${CX} ${y - 2})" fill="none" stroke="#d3b265" stroke-width="1.800"/>`;
const chaleco = (y: number, color: string) => forma(`M${CX - 21} ${y}L${CX} ${y + 34}L${CX + 21} ${y}L${CX + 36} 332H${CX - 36}Z`, color, 1) + linea(`M${CX} ${y + 34}V332`, 0.9) +
  [0, 1, 2, 3].map((i) => `<circle cx="${CX + 4}" cy="${y + 46 + i * 19}" r="2.600" fill="url(#oro)" stroke="${TINTA}" stroke-width=".8"/>`).join('') + linea(`M${CX - 20} ${y + 16}L${CX - 4} ${y + 44}M${CX + 20} ${y + 16}L${CX + 4} ${y + 40}`, 0.8, '#e9c878', 0.6);
const panuelo = (y: number, color: string) => forma(`M${CX - 13} ${y - 8}Q${CX} ${y + 4} ${CX + 13} ${y - 8}L${CX + 15} ${y + 5}Q${CX + 6} ${y + 10} ${CX + 5} ${y + 12}L${CX + 9} ${y + 32} ${CX} ${y + 27} ${CX - 9} ${y + 32} ${CX - 5} ${y + 12}Q${CX - 6} ${y + 10} ${CX - 15} ${y + 5}Z`, color, 1) + linea(`M${CX - 4} ${y + 12}h8M${CX - 3} ${y + 15}l-2 11M${CX + 3} ${y + 15}l2 11`, 0.7, TINTA, 0.7);
const corpino = (y: number) => forma(`M${CX - 23} ${y}Q${CX} ${y + 10} ${CX + 23} ${y}L${CX + 30} 332H${CX - 30}Z`, '#5f7440', 1) + [0, 1, 2, 3, 4].map((i) => linea(`M${CX - 6} ${y + 12 + i * 12}l12 9M${CX + 6} ${y + 12 + i * 12}l-12 9`, 1.1, '#efe3c4')).join('');
function bufanda(y: number, r: Rnd) {
  return forma(`M${CX - 21} ${y - 6}Q${CX} ${y + 12} ${CX + 21} ${y - 6}Q${CX + 29} ${y + 6} ${CX + 22} ${y + 14}Q${CX} ${y + 28} ${CX - 22} ${y + 14}Q${CX - 29} ${y + 6} ${CX - 21} ${y - 6}Z`, '#8f3b2a', 1.1) + forma(`M${CX + 6} ${y + 17}l14-4 4 52-15 3Z`, '#7b3022', 1.1) +
    hebras(r, 26, [TINTA, '#cf8a5f'], [0.6, 0.9], (q, t) => { const x = CX - 20 + t * 40, b = y + 8 - Math.abs(t - 0.5) * 16 + q() * 10; return [x, b - 3, x + 1, b, x + 2, b + 3, x + 3, b + 6]; }, 0.7) + linea(`M${CX + 10} ${y + 68}l-1 7M${CX + 15} ${y + 67}v7M${CX + 21} ${y + 66}l1 7`, 1.3, '#8f3b2a');
}
function capucha(c: Cara, luz: string, sombra: string, r: Rnd) {
  const { y, w, h } = c;
  return forma(`M${n(CX - w - 9)} ${n(y + 48)}C${n(CX - w - 24)} ${n(y - 4)} ${n(CX - w - 8)} ${n(y - h - 20)} ${CX + 3} ${n(y - h - 21)}S${n(CX + w + 24)} ${n(y - 4)} ${n(CX + w + 9)} ${n(y + 48)}Z`, luz, 1.2) + `<path d="M${n(CX - w - 4)} ${n(y + 46)}C${n(CX - w - 12)} ${n(y - 4)} ${n(CX - w)} ${n(y - h - 8)} ${CX} ${n(y - h - 9)}S${n(CX + w + 12)} ${n(y - 4)} ${n(CX + w + 4)} ${n(y + 46)}Z" fill="#1b1916"/>` +
    hebras(r, 16, [TINTA, sombra], [0.7, 1.3], (_q, t) => { const k = t < 0.5 ? -1 : 1, u = (t * 2) % 1; return [CX + k * (4 + u * 8), y - h - 18 + u * 4, CX + k * (w + 4 + u * 3), y - h - 8 + u * 6, CX + k * (w + 10 + u * 4), y - 10, CX + k * (w + 7 + u * 3), y + 40]; }, 0.7);
}
const espada = (y: number) => `<g transform="rotate(24 ${CX + 40} ${y})">` + forma(`M${CX + 36} ${y - 72}h8V${y + 20}h-8Z`, '#4a3323', 1) + linea(`M${CX + 36} ${y - 64}l8 4M${CX + 36} ${y - 57}l8 4M${CX + 36} ${y - 50}l8 4M${CX + 36} ${y - 43}l8 4`, 1, '#c6a878') + forma(`M${CX + 24} ${y - 38}h32v6h-32Z`, 'url(#acero)', 1) + `<circle cx="${CX + 40}" cy="${y - 76}" r="6" fill="url(#oro)" stroke="${TINTA}"/></g>`;
const arco = () => linea('M66 66C40 130 42 250 70 322', 6) + linea('M66 66C40 130 42 250 70 322', 4, '#8a5a30') + linea('M66 66L70 322', 0.7, '#efe3c4') +
  forma('M160 120l22 10-22 70-18-8Z', '#6d4527', 1) + [0, 1, 2, 3].map((i) => linea(`M${163 + i * 5} ${122 + i * 2}l8-24`, 1.4, '#cdb996') + forma(`M${168 + i * 5} ${108 + i * 2}l-2-16 8 2 1 15Z`, i % 2 ? '#8f2f2a' : '#d9d2bd', 0.7)).join('');
const hacha = () => linea('M188 60V326', 7) + linea('M188 60V326', 5, '#7a5232') + forma('M184 66C168 60 158 66 150 82c-3 8-2 18 2 25 10-9 20-12 32-11ZM192 66c5-2 9-3 12-1v32c-4-2-8-2-12-1Z', 'url(#acero)', 1.1) + linea('M176 72c-8 0-14 6-18 14M178 90c-7 0-12 2-17 5', 0.9) + forma('M184 62h8v38h-8Z', '#4a4340', 1);
const baston = () => '<g transform="translate(13 14)">' + linea('M66 326C72 240 58 190 64 128C66 112 78 108 80 118C81 125 74 128 71 123', 6.500) + linea('M66 326C72 240 58 190 64 128C66 112 78 108 80 118C81 125 74 128 71 123', 4.300, '#8f6a42') + '</g>' + forma('M150 176c22-6 44 0 48 22l4 90h-46Z', '#7a5232', 1.1) + linea('M154 206h46M172 202v14', 1.6);
const hombreras = (y: number, H: number) => [-1, 1].map((k) => [0, 1, 2].map((i) => forma(`M${n(CX + k * (H - 36 + i * 3))} ${y + 11 + i * 10}C${n(CX + k * (H - 14 + i * 2))} ${y + 4 + i * 11} ${n(CX + k * (H + 6 + i))} ${y + 14 + i * 12} ${n(CX + k * (H + 8 + i))} ${y + 34 + i * 12}C${n(CX + k * (H - 6))} ${y + 24 + i * 12} ${n(CX + k * (H - 22))} ${y + 22 + i * 12} ${n(CX + k * (H - 34 + i * 3))} ${y + 25 + i * 11}Z`, 'url(#acero)', 1.1)).reverse().join('')).join('');
function yelmo(c: Cara) {
  const { y, w, h } = c, b = n(y - 8);
  return forma(`M${n(CX - w - 6)} ${b}C${n(CX - w - 8)} ${n(y - h - 24)} ${n(CX + w + 8)} ${n(y - h - 24)} ${n(CX + w + 6)} ${b}Q${CX} ${n(y - 22)} ${n(CX - w - 6)} ${b}Z`, 'url(#acero)', 1.3) +
    forma(`M${n(CX - w - 7)} ${b}Q${CX} ${n(y - 23)} ${n(CX + w + 7)} ${b}L${n(CX + w + 6)} ${n(y - 17)}Q${CX} ${n(y - 32)} ${n(CX - w - 6)} ${n(y - 17)}Z`, 'url(#oro)', 1.1) +
    forma(`M${CX - 5} ${n(y - h - 17)}h10l1 24 -2 32q-4 4-8 0l-2-32Z`, 'url(#oro)', 1.1) + linea(`M${CX} ${n(y - h - 12)}v44`, 0.8) +
    [-1, 1].map((k) => forma(`M${n(CX + k * (w + 6))} ${n(y - 10)}L${n(CX + k * (w - 2))} ${n(y - 8)}L${n(CX + k * (w - 6))} ${n(y + 16)}L${n(CX + k * (w + 4))} ${n(y + 24)}Z`, 'url(#acero)', 1.1) + linea(`M${n(CX + k * 12)} ${n(y - h - 11)}q${k * 14} 6 ${k * 16} 20`, 0.8, TINTA, 0.7)).join('');
}
function patillas(c: Cara, tonos: string[], r: Rnd) {
  return hebras(r, 90, tonos, [0.7, 1.3], (q, t) => { const k = t < 0.5 ? -1 : 1, yy = c.y + entre(q, 0, 22), x = CX + k * (c.w * (1.02 - Math.max(0, yy - c.y - 6) * 0.012)); return [x, yy, x - k * 2, yy + 4, x - k * 3, yy + 6, x - k * entre(q, 1, 7), yy + entre(q, 5, 10)]; });
}
const pipa = (c: Cara) => { const y = c.y + c.h * 0.63; return linea(`M${CX + 5} ${n(y)}C${CX + 22} ${n(y + 3)} ${CX + 28} ${n(y + 22)} ${CX + 40} ${n(y + 22)}`, 3.600) + linea(`M${CX + 5} ${n(y)}C${CX + 22} ${n(y + 3)} ${CX + 28} ${n(y + 22)} ${CX + 40} ${n(y + 22)}`, 2, '#a3713f') + forma(`M${CX + 36} ${n(y + 7)}h13q1 18-7 19-7 0-6-19Z`, '#6d4527', 1.1) + `<path d="M${CX + 42} ${n(y + 4)}c-9-14 10-20 0-36-7-12 8-18 3-30" fill="none" stroke="#f6efdd" stroke-width="4" opacity=".55" filter="url(#b1)"/>`; };
function guirnalda(c: Cara, verdes: string[], r: Rnd, extra: 'bellotas' | 'flores') {
  let s = '';
  const ry = c.h * 0.78, rx = c.w + 5;
  for (let i = 0; i <= 22; i++) {
    const a = Math.PI * (0.06 + 0.88 * (i / 22)), x = CX - Math.cos(a) * rx, y = c.y - 6 - Math.sin(a) * ry * 0.95;
    s += hoja(x, y, (i % 2 ? 60 : -50) + (i - 11) * 7 + entre(r, -14, 14), 0.86, verdes[i % 3]);
    if (extra === 'flores' && i % 4 === 1) s += `<g transform="translate(${n(x)} ${n(y - 2)})">${[0, 72, 144, 216, 288].map((g) => `<ellipse cy="-3.600" rx="2.500" ry="3.500" transform="rotate(${g})" fill="${i % 8 === 1 ? '#f3ead2' : '#c4665a'}" stroke="${TINTA}" stroke-width=".6"/>`).join('')}<circle r="1.900" fill="#d9a53e" stroke="${TINTA}" stroke-width=".5"/></g>`;
    if (extra === 'bellotas' && i % 5 === 2) s += forma(`M${n(x - 3)} ${n(y)}q3 9 6 0Z`, '#b98a35', 0.7) + forma(`M${n(x - 3.8)} ${n(y + 0.5)}q3.800-6 7.600 0Z`, '#6d4527', 0.7);
  }
  return s;
}
function corona(y: number, w: number, alto: number, tipo: 'puntas' | 'fina' | 'ramas' | 'diadema' | 'bloque' | 'banda') {
  const X = (k: number) => n(CX + k * w);
  const banda = (a: number, relleno = 'url(#oro)') => forma(`M${X(-1)} ${y + 4}Q${CX} ${y - 7} ${X(1)} ${y + 4}V${y + 4 - a}Q${CX} ${y - 7 - a} ${X(-1)} ${y + 4 - a}Z`, relleno, 1.1);
  if (tipo === 'puntas' || tipo === 'fina') {
    const base = tipo === 'puntas' ? 8 : 5, N = tipo === 'puntas' ? 5 : 7;
    let d = '', bolas = '';
    for (let i = 0; i < N; i++) {
      const k = -1 + (2 * i) / (N - 1), yy = y - 1 - 4.8 * (1 - k * k), h = alto * (i === (N - 1) / 2 ? 1.18 : i % 2 ? 0.72 : 0.92), g = w / N;
      const x = CX + k * (w - g * 0.6);
      d += `M${n(x - g * 0.85)} ${n(yy)}Q${n(x - 1)} ${n(yy - h * 0.45)} ${n(x + k * 3)} ${n(yy - h)}Q${n(x + 1)} ${n(yy - h * 0.45)} ${n(x + g * 0.85)} ${n(yy)}Z`;
      bolas += `<circle cx="${n(x + k * 3)}" cy="${n(yy - h)}" r="${tipo === 'puntas' ? 2.4 : 1.7}" fill="${tipo === 'puntas' ? 'url(#oro)' : '#efe6d2'}" stroke="${TINTA}" stroke-width=".8"/>`;
    }
    return forma(d, 'url(#oro)', 1) + bolas + banda(base) + gema(CX, y - 1.500 - base / 2, tipo === 'puntas' ? 5 : 3.6, '#8c2230') + (tipo === 'puntas' ? gema(CX - w * 0.55, y - 3, 3.4, '#33567a') + gema(CX + w * 0.55, y - 3, 3.4, '#33567a') : '');
  }
  if (tipo === 'ramas') {
    let s = '';
    for (const [k, h, a] of [[-0.95, 0.75, -26], [-0.6, 1, -14], [-0.22, 1.15, -4], [0.22, 1.15, 4], [0.6, 1, 14], [0.95, 0.75, 26]]) {
      const x = CX + k * w, yy = y - 4 * (1 - k * k);
      s += `<g transform="translate(${n(x)} ${n(yy)}) rotate(${a})">` + linea(`M0 0C-2-${n(alto * h * 0.4)} 2-${n(alto * h * 0.7)} 0-${n(alto * h)}M0-${n(alto * h * 0.45)}l5-7M0-${n(alto * h * 0.65)}l-4-6`, 3) + linea(`M0 0C-2-${n(alto * h * 0.4)} 2-${n(alto * h * 0.7)} 0-${n(alto * h)}M0-${n(alto * h * 0.45)}l5-7M0-${n(alto * h * 0.65)}l-4-6`, 1.700, '#dcd8c6') + '</g>' + hoja(x, yy - 3, a * 2.5 + 20, 0.55, '#a3362c');
    }
    return s + banda(3.5, 'url(#acero)') + gema(CX, y - 4, 4, '#a3362c');
  }
  if (tipo === 'diadema') return linea(`M${X(-1)} ${y + 6}Q${X(-0.5)} ${y - 3} ${CX} ${y + 7}Q${X(0.5)} ${y - 3} ${X(1)} ${y + 6}`, 3) + linea(`M${X(-1)} ${y + 6}Q${X(-0.5)} ${y - 3} ${CX} ${y + 7}Q${X(0.5)} ${y - 3} ${X(1)} ${y + 6}`, 1.700, '#e4e3d8') + gema(CX, y + 9, 4.6, '#7fb0a6');
  if (tipo === 'banda') return banda(alto) + [-0.7, -0.35, 0.35, 0.7].map((k) => linea(`M${X(k)} ${n(y - 0.5 - alto / 2 - 4 * (1 - k * k))}l-3-4 3-3 3 3Zv5`, 1)).join('') + gema(CX, y - 9, 5.4, '#a3362c');
  // bloque: corona enana
  const torres = [-0.82, -0.42, 0, 0.42, 0.82].map((k) => { const x = CX + k * w, yy = y - 9 - 4 * (1 - k * k), a = 5.6, h = k === 0 ? alto * 0.95 : alto * 0.6; return forma(`M${n(x - a)} ${n(yy)}V${n(yy - h + 4)}L${n(x)} ${n(yy - h - 2)}L${n(x + a)} ${n(yy - h + 4)}V${n(yy)}Z`, 'url(#oro)', 1.1) + linea(`M${n(x)} ${n(yy - h + 4)}v${n(h - 6)}M${n(x - 3)} ${n(yy - h * 0.5)}l3-3 3 3`, 0.9); }).join('');
  return torres + banda(13) + gema(CX, y - 8, 5.6, '#a3362c') + [-0.62, 0.62].map((k) => gema(n(CX + k * w), y - 6, 4, '#3f6b4a')).join('') + linea(`M${X(-0.32)} ${y - 13}v9l4-4M${X(0.32)} ${y - 13}v9l-4-4M${X(-0.9)} ${y - 7}v6M${X(0.9)} ${y - 7}v6`, 1);
}

// ---------- Marco ----------
function enmarcar(dentro: string, luz: string, cielo: [string, string]) {
  const arcoMarco = 'M52 326V84C52 46 84 25 125 25s73 21 73 59v242Z';
  const nudo = (x: number, k: number) => linea(`M${x} 28h${k * 17}M${x} 28v30M${x + k * 3} 32c${k * 9} 0 ${k * 9} 9 ${k * 3} 10s${-k * 5}-6 ${k * 1}-7M${x + k * 3} 46c${k * 5} 1 ${k * 4} 7 0 8`, 1.1, '#7a5a2c');
  return DEFS(luz, cielo) + `<g clip-path="url(#marco)">${dentro}<rect x="50" y="24" width="150" height="304" fill="url(#vin)"/></g>` +
    `<path d="${arcoMarco}" fill="none" stroke="#7a5a2c" stroke-width="4.600"/><path d="${arcoMarco}" fill="none" stroke="#dcc083" stroke-width="2"/><path d="${arcoMarco}" fill="none" stroke="${TINTA}" stroke-width=".7"/>` + nudo(52, 1) + nudo(198, -1);
}

const AMBIENTE: Record<Palo, [string, [string, string]]> = {
  P: ['#f3e6c4', ['#8fa0a6', '#d9cfae']],
  C: ['#eef0cf', ['#7f9a92', '#cdd3ab']],
  D: ['#e79a4c', ['#4a342a', '#8a5a3a']],
  T: ['#fbe9b4', ['#a9bdb4', '#efdcaa']],
};

export function retrato(letra: Letra, p: Palo) {
  const r = azar('PCDT'.indexOf(p) * 100 + 'JQK'.indexOf(letra) * 10 + 7);
  const [luz, cielo] = AMBIENTE[p];
  const e = p === 'T' ? 1.3 : p === 'D' ? 1.1 : 1.16; // llena el marco
  return enmarcar(fondo(p, r) + `<g transform="translate(${n(CX * (1 - e))} ${n(140 * (1 - e))}) scale(${e})">${personaje(letra, p, r)}</g>`, luz, cielo);
}

/** Comodín: una criatura de las cavernas que atesora un cetro de bufón. */
export function criatura(gema1: string) {
  const r = azar(gema1.length * 31 + gema1.charCodeAt(1));
  const piel = '#a9ad93', sombra = '#4f5747', clara = '#d6d8bd';
  let s = fondo('X', r) + mancha(150, 236, 46, 46, '#e9c878', 0.5, 'b6');
  // espalda encorvada y brazos flacos
  s += forma('M66 330C58 270 62 214 92 188c16-12 44-14 60-2 28 20 34 80 30 144Z', piel, 1.3) + `<path d="M66 330C58 270 62 214 92 188c16-12 44-14 60-2 28 20 34 80 30 144Z" fill="url(#lado)"/>`;
  s += [0, 1, 2, 3, 4].map((i) => linea(`M${96 - i * 1.5} ${222 + i * 13}Q${110} ${230 + i * 13} ${122} ${220 + i * 13}M${152 + i} ${222 + i * 13}Q${140} ${230 + i * 13} ${128} ${220 + i * 13}`, 1.1, TINTA, 0.65) + mancha(108, 228 + i * 13, 9, 2, sombra, 0.7, 'b1') + mancha(141, 228 + i * 13, 9, 2, sombra, 0.8, 'b1')).join('') + linea('M125 212v66M98 204q14 10 24 6M152 204q-14 10-24 6', 1, TINTA, 0.7);
  // cabeza con orejas de murciélago
  for (const k of [-1, 1]) s += forma(`M${CX + k * 30} 142C${CX + k * 46} 134 ${CX + k * 62} 112 ${CX + k * 68} 84C${CX + k * 50} 92 ${CX + k * 34} 98 ${CX + k * 26} 116Z`, piel, 1.2) + `<path d="M${CX + k * 33} 134C${CX + k * 46} 124 ${CX + k * 55} 110 ${CX + k * 61} 94C${CX + k * 48} 100 ${CX + k * 38} 106 ${CX + k * 31} 118Z" fill="#8a5f50" opacity=".8"/>` + linea(`M${CX + k * 34} 128L${CX + k * 58} 98M${CX + k * 38} 128L${CX + k * 56} 108M${CX + k * 33} 120L${CX + k * 52} 100`, 0.6, TINTA, 0.6);
  const cabeza = 'M90 128C86 86 108 66 126 66s40 20 35 62c-1 14-7 20-12 30-5 12-12 24-24 24s-19-12-24-24c-5-10-10-16-11-30Z';
  s += `<clipPath id="cab"><path d="${cabeza}"/></clipPath><path d="${cabeza}" fill="${piel}"/><g clip-path="url(#cab)"><path d="${cabeza}" fill="url(#lado)"/>` +
    mancha(114, 88, 16, 12, clara, 0.9, 'b6') + mancha(107, 127, 16, 14, sombra, 1) + mancha(144, 127, 16, 14, sombra, 1) + mancha(100, 154, 8, 10, sombra, 0.9) + mancha(150, 154, 9, 12, sombra, 1) + mancha(108, 146, 7, 3, clara, 0.8) + mancha(125, 178, 13, 4, sombra, 0.8) +
    hebras(r, 46, [TINTA], [0.4, 0.6], (q, t) => { const y = 74 + t * 104; return [146 + q() * 5, y + 5, 152, y + 3, 156, y, 164, y - 5]; }, 0.6) + '</g>' + linea(cabeza, 1.3);
  s += linea('M104 100q20-7 42 0M108 93q17-5 34 0M112 107q13-4 26 0M90 118q3 3 5 8M160 118q-3 3-5 8M97 146q2 8 8 12M152 146q-2 8-8 12', 0.8, TINTA, 0.6);
  // ojos enormes que reflejan la luz
  for (const [x, k] of [[108, -1], [143, 1]]) {
    s += `<radialGradient id="g${k}"><stop offset=".25" stop-color="#fdf6c8"/><stop offset=".7" stop-color="#c9b758"/><stop offset="1" stop-color="#5c5a2c"/></radialGradient>` +
      `<ellipse cx="${x}" cy="126" rx="11.500" ry="9.200" fill="#cfc9a8" stroke="${TINTA}" stroke-width="1.500"/><circle cx="${x + 2}" cy="128" r="7.600" fill="url(#g${k})" stroke="${TINTA}" stroke-width=".9"/><ellipse cx="${x + 2.500}" cy="128.500" rx="2.600" ry="3.800" fill="#120d0a"/><circle cx="${x - 1.500}" cy="123.500" r="2" fill="#fff"/>` +
      linea(`M${x - 13} 125Q${x} 110 ${x + 13} 125`, 2.600) + linea(`M${x - 14} 121Q${x} 106 ${x + 14} 120M${x - 11} 134Q${x} 141 ${x + 11} 134M${x - 8} 138Q${x} 144 ${x + 8} 138`, 0.9, TINTA, 0.8);
  }
  s += linea('M121 140q-3 7-4 10 2 3 5 1M130 140q3 7 4 10-2 3-5 1', 1.1) +
    forma('M109 163Q118 159.500 126 161.500Q136 159 145 161.500Q137 167.500 127 168Q116 168.500 109 163Z', '#2a1512', 1) + forma('M116 161.500l1.500 3.500 2-4ZM132 161l1.500 3.500 2-3.500ZM123 168l1.200-3 1.800 3Z', '#cfc59c', 0.5) +
    linea('M105 161q3-.5 4 2M149 159.500q-3 0-4 2M112 171q14 5 28-1M99 150q3 7 8 9M154 150q-3 7-7 9', 0.9, TINTA, 0.75);
  // unas pocas mechas ralas a los lados
  s += hebras(r, 22, ['#1f1d18', '#57533f'], [0.5, 0.8], (q, t) => { const k = t < 0.5 ? -1 : 1, x = CX + k * entre(q, 14, 30), y = 72 + Math.abs(x - CX) * 0.35; return [x, y, x + k * 8, y - 2, x + k * 14, y + 14, x + k * entre(q, 9, 20), y + entre(q, 28, 74)]; }, 0.85);
  // gorguera de bufón gastada
  for (let i = 0; i < 7; i++) { const x = 80 + i * 15; s += forma(`M${x - 9} ${190 - Math.abs(i - 3)}L${x + 9} ${190 - Math.abs(i - 3)}L${x + (i - 3) * 2} ${218 + (i % 2) * 5}Z`, i % 2 ? gema1 : '#8a7a4c', 1) + `<circle cx="${x + (i - 3) * 2}" cy="${221 + (i % 2) * 5}" r="3.200" fill="url(#oro)" stroke="${TINTA}" stroke-width=".8"/>`; }
  // cetro con gema y dedos largos
  s += linea('M150 330L150 232', 6.500) + linea('M150 330L150 232', 4.200, '#7a5232') + `<circle cx="150" cy="226" r="25" fill="url(#halo)"/>` + forma('M138 240l-4-18 9 7 7-15 7 15 9-7-4 18Z', 'url(#oro)', 1.1) + gema(150, 210, 11, gema1) + linea('M150 199v22M142 210h16', 0.6, '#fff', 0.6);
  const mano = (y: number, k: number) => [0, 1, 2, 3].map((i) => linea(`M${150 - k * 26} ${y + 10 + i * 5}C${150 - k * 14} ${y - 2 + i * 6} ${150 + k * 2} ${y - 3 + i * 7} ${150 + k * 9} ${y + 3 + i * 7}`, 6) + linea(`M${150 - k * 26} ${y + 10 + i * 5}C${150 - k * 14} ${y - 2 + i * 6} ${150 + k * 2} ${y - 3 + i * 7} ${150 + k * 9} ${y + 3 + i * 7}`, 4, i % 2 ? '#b9bca2' : piel) + linea(`M${150 + k * 9} ${y + 3 + i * 7}l${k * 3} 3`, 2, '#2d2a22')).join('');
  s += forma('M62 214C60 250 66 284 82 304C96 300 112 288 130 270L124 260C110 268 98 276 90 280C82 262 82 240 88 212C84 196 66 200 62 214Z', piel, 1.3) + hebras(r, 26, [TINTA], [0.4, 0.7], (q, t) => { const x = 66 + t * 14, y = 224 + t * 66; return [x, y, x + 3, y + 3, x + 6, y + 3, x + 10, y + 1]; }, 0.5) + mano(256, 1) + linea('M184 270C186 310 184 312 174 306', 14) + linea('M184 270C186 310 184 312 174 306', 11.500, '#878b73') + mano(292, -1);
  return enmarcar(s, '#dfe0b0', ['#2c3331', '#6d7560']);
}
