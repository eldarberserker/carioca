// Decide las jugadas de los bots. Recibe la misma vista que vería una persona en su lugar:
// nunca conoce el mazo ni las manos ajenas.
import { armarGrupo, esComodin, ladosPosibles, puntosDe, TAMANO } from '../shared/reglas.ts';
import type { Carta, Config, Figura, Lado, TipoGrupo, VistaJuego } from '../shared/tipos.ts';

export type Jugada =
  | { t: 'robar'; de: 'mazo' | 'descarte' }
  | { t: 'bajar'; grupos: string[][] }
  | { t: 'agregar'; carta: string; grupo: string; lado: Lado }
  | { t: 'descartar'; carta: string };

export const NOMBRES_BOTS = ['Marta', 'Joaquín', 'Pía'];

function* candidatos(tipo: TipoGrupo, mano: Carta[]): Generator<Carta[]> {
  const comodin = mano.find(esComodin);
  const total = TAMANO[tipo];
  const conjuntos: Carta[][] = [];
  if (tipo === 'T') {
    for (let v = 1; v <= 13; v++) conjuntos.push(mano.filter((c) => c.valor === v).slice(0, 3));
  } else {
    for (const palo of ['P', 'C', 'D', 'T']) {
      for (let v = 1; v <= (tipo === 'R' ? 1 : 13); v++) {
        const s: Carta[] = [];
        for (let i = 0; i < total; i++) {
          const c = mano.find((x) => x.palo === palo && x.valor === ((v - 1 + i) % 13) + 1);
          if (c) s.push(c);
        }
        conjuntos.push(s);
      }
    }
  }
  for (const s of conjuntos) if (s.length === total) yield s;
  if (!comodin) return;
  for (const s of conjuntos) {
    if (s.length === total - 1) yield [...s, comodin];
    else if (s.length === total) for (const q of s) yield [...s.filter((c) => c !== q), comodin];
  }
}

/** Busca en la mano todos los grupos que pide la ronda. */
export function buscarFigura(figura: Figura, mano: Carta[]): Carta[][] | null {
  if (!figura.length) return [];
  for (const g of candidatos(figura[0], mano)) {
    if (!armarGrupo(figura[0], g)) continue;
    const resto = buscarFigura(figura.slice(1), mano.filter((c) => !g.includes(c)));
    if (resto) return [g, ...resto];
  }
  return null;
}

interface Plan {
  /** cartas de la mano que usa, como máscara de bits por posición */
  usa: number;
  /** cartas que faltan por conseguir; pesan más las que ya no pueden salir */
  costo: number;
  /** grupos a los que les falta algo: cada uno admite un comodín */
  incompletos: number;
}
const PLANES = 24; // mejores combinaciones que se siguen explorando en cada paso

/** Las mejores maneras de completar la figura con esta mano, contando los comodines. */
function planear(mano: Carta[], figura: Figura, v: VistaJuego, barajas: number): Plan[] {
  const mesa = v.grupos.flatMap((g) => g.cartas);
  // copias de una carta que todavía no se ven ni en la mano ni en la mesa
  const vistas = new Map<string, number>();
  for (const c of [...mano, ...mesa]) vistas.set(`${c.palo}${c.valor}`, (vistas.get(`${c.palo}${c.valor}`) ?? 0) + 1);
  const libres = (palo: string, valor: number) => barajas - (vistas.get(`${palo}${valor}`) ?? 0);

  let planes: Plan[] = [{ usa: 0, costo: 0, incompletos: 0 }];
  for (const tipo of figura) {
    const total = TAMANO[tipo];
    const siguientes = new Map<number, Plan>();
    const proponer = (p: Plan, usa: number, faltan: number, imposibles: number) => {
      const n = { usa: p.usa | usa, costo: p.costo + faltan + 2 * imposibles, incompletos: p.incompletos + (faltan ? 1 : 0) };
      const previo = siguientes.get(n.usa);
      if (!previo || n.costo < previo.costo) siguientes.set(n.usa, n);
    };
    for (const p of planes) {
      if (tipo === 'T') {
        for (let valor = 1; valor <= 13; valor++) {
          let usa = 0, tengo = 0;
          mano.forEach((c, i) => {
            if (c.valor === valor && tengo < 3 && !(p.usa & (1 << i))) { usa |= 1 << i; tengo++; }
          });
          const disponibles = ['P', 'C', 'D', 'T'].reduce((n, palo) => n + libres(palo, valor), 0);
          proponer(p, usa, 3 - tengo, Math.max(0, 3 - tengo - disponibles));
        }
        continue;
      }
      for (const palo of ['P', 'C', 'D', 'T']) {
        const posicion = new Map<number, number>();
        mano.forEach((c, i) => { if (c.palo === palo && !(p.usa & (1 << i))) posicion.set(c.valor, i); });
        for (let inicio = 1; inicio <= (tipo === 'R' ? 1 : 13); inicio++) {
          let usa = 0, tengo = 0, imposibles = 0;
          for (let k = 0; k < total; k++) {
            const valor = ((inicio - 1 + k) % 13) + 1;
            const i = posicion.get(valor);
            if (i !== undefined) { usa |= 1 << i; tengo++; }
            else if (libres(palo, valor) <= 0) imposibles++;
          }
          proponer(p, usa, total - tengo, imposibles);
        }
      }
    }
    planes = [...siguientes.values()].sort((a, b) => a.costo - b.costo).slice(0, PLANES);
  }
  const comodines = mano.filter(esComodin).length;
  return planes.map((p) => ({ ...p, costo: p.costo - Math.min(comodines, p.incompletos) }));
}

const menorCosto = (planes: Plan[]) => Math.min(...planes.map((p) => p.costo));

export function decidir(v: VistaJuego, yo: string, config: Config): Jugada {
  const { mano } = v;
  const figura = v.rondas[v.ronda];
  const bajado = v.jugadores.find((j) => j.id === yo)!.bajado;
  const calza = (c: Carta) => v.grupos.find((g) => ladosPosibles(g, c).length);

  if (v.fase === 'robar') {
    const tope = v.descarte.tope;
    if (!tope || (config.bloquearDescarteConUna && mano.length === 1)) return { t: 'robar', de: 'mazo' };
    const sirve = bajado
      ? !!calza(tope)
      : !!buscarFigura(figura, [...mano, tope]) ||
        menorCosto(planear([...mano, tope], figura, v, config.barajas)) < menorCosto(planear(mano, figura, v, config.barajas));
    return { t: 'robar', de: sirve ? 'descarte' : 'mazo' };
  }

  if (!bajado && (config.bajarsePrimeraVuelta || !v.primeraVuelta)) {
    const grupos = buscarFigura(figura, mano);
    if (grupos) return { t: 'bajar', grupos: grupos.map((g) => g.map((c) => c.id)) };
  }
  if (bajado && !v.bajeEsteTurno) {
    for (const carta of mano) {
      const g = calza(carta);
      if (g) return { t: 'agregar', carta: carta.id, grupo: g.id, lado: ladosPosibles(g, carta)[0] };
    }
  }
  // Descarta lo menos útil; entre iguales, lo que más puntos costaría.
  let valor: (c: Carta) => number;
  if (bajado) {
    valor = (c) => (calza(c) ? 1 : 0);
  } else {
    const planes = planear(mano, figura, v, config.barajas);
    const mejor = menorCosto(planes);
    const pesos = new Map(mano.map((c, i) => [
      c, planes.reduce((n, p) => n + (p.usa & (1 << i) ? 8 ** (mejor - p.costo) : 0), 0),
    ]));
    // cada grupo admite un comodín: los que sobran se pueden soltar
    const utiles = mano.filter(esComodin).slice(0, figura.length);
    valor = (c) => (esComodin(c) ? (utiles.includes(c) ? Infinity : 0) : pesos.get(c)!);
  }
  const peor = [...mano].sort((a, b) => {
    const x = valor(a), y = valor(b);
    return x === y ? puntosDe(b) - puntosDe(a) : x - y;
  })[0];
  return { t: 'descartar', carta: peor.id };
}
