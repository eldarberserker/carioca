// Reglas puras del Carioca. Las usan el servidor (para validar) y la web (para guiar).
import { COLORES, TEMA_POR_DEFECTO } from './tipos.ts';
import type { Carta, Color, Config, Figura, Grupo, Lado, Palo, TipoGrupo } from './tipos.ts';

export const PALOS: Palo[] = ['P', 'C', 'D', 'T'];
export const TAMANO: Record<TipoGrupo, number> = { T: 3, E: 4, R: 13 };
export const COMODINES_POR_BARAJA = 2;

export const esComodin = (c: Carta) => c.valor === 0;

/** Nombre del archivo de una carta, sin extensión: igual en todos los temas. */
export const archivoDe = (c: Carta) => (esComodin(c) ? `comodin-${c.id.at(-1)}` : `${c.palo}${c.valor}`);

/** Valor siguiente en una escala que da la vuelta: K → A → 2 */
const avanzar = (valor: number, pasos: number) => ((((valor - 1 + pasos) % 13) + 13) % 13) + 1;

export function crearBarajas(cantidad: number): Carta[] {
  const cartas: Carta[] = [];
  for (let mazo = 0; mazo < cantidad; mazo++) {
    for (const palo of PALOS) {
      for (let valor = 1; valor <= 13; valor++) cartas.push({ id: `${mazo}${palo}${valor}`, palo, valor, mazo });
    }
    for (let i = 1; i <= COMODINES_POR_BARAJA; i++) cartas.push({ id: `${mazo}X${i}`, palo: null, valor: 0, mazo });
  }
  return cartas;
}

export function puntosDe(c: Carta): number {
  if (c.valor === 0) return 30;
  if (c.valor === 1) return 20;
  return Math.min(c.valor, 10);
}

export const sumarPuntos = (cartas: Carta[]) => cartas.reduce((s, c) => s + puntosDe(c), 0);

const leer = (s: string) => s.split(' ').map((f) => [...f] as Figura);

export function rondasDe(config: Pick<Config, 'cartas' | 'rondaDoce'>): Figura[] {
  if (config.cartas === 16) return leer('TE EE TTT TTE TEE EEE TTTT TTTE TTEE TEEE EEEE');
  const doce = { '3E': 'EEE', '4T': 'TTTT', ambas: 'EEE TTTT' }[config.rondaDoce];
  return leer(`TT TE EE TTT TTE TEE ${doce} R`);
}

export function nombreFigura(f: Figura): string {
  if (f[0] === 'R') return 'Escala real';
  const t = f.filter((x) => x === 'T').length;
  const e = f.length - t;
  return [t && `${t} ${t > 1 ? 'tríos' : 'trío'}`, e && `${e} ${e > 1 ? 'escalas' : 'escala'}`].filter(Boolean).join(' y ');
}

export const cartasDeFigura = (f: Figura) => f.reduce((s, t) => s + TAMANO[t], 0);

/** Dos jugadores por baraja, contando los bots. */
export const maxJugadores = (config: Pick<Config, 'barajas'>) => config.barajas * 2;

/** Devuelve una configuración limpia, o null si no es válida. `temas`: los ids disponibles. */
export function validarConfig(c: unknown, temas: string[]): Config | null {
  if (!c || typeof c !== 'object') return null;
  const x = c as Config;
  if (x.cartas !== 12 && x.cartas !== 16) return null;
  if (x.barajas !== 2 && x.barajas !== 3 && x.barajas !== 4) return null;
  if (![0, 1, 2, 3].includes(x.bots)) return null;
  if (!['3E', '4T', 'ambas'].includes(x.rondaDoce)) return null;
  // una pestaña abierta con una versión anterior no envía el tema
  const tema = x.tema ?? TEMA_POR_DEFECTO;
  if (!temas.includes(tema)) return null;
  if (!Array.isArray(x.colores) || x.colores.length !== x.barajas) return null;
  if (!x.colores.every((k: Color) => typeof k === 'string' && Object.hasOwn(COLORES, k))) return null;
  if (new Set(x.colores).size !== x.colores.length) return null;
  return {
    cartas: x.cartas,
    barajas: x.barajas,
    bots: x.bots,
    tema,
    colores: [...x.colores],
    rondaDoce: x.rondaDoce,
    bajarsePrimeraVuelta: x.bajarsePrimeraVuelta === true,
    bloquearDescarteConUna: x.bloquearDescarteConUna === true,
  };
}

export type GrupoArmado = Pick<Grupo, 'tipo' | 'cartas' | 'valor' | 'palo'>;

/**
 * Comprueba que las cartas formen exactamente un trío, una escala o la escala real,
 * y las devuelve en orden. Si el comodín puede ir en cualquiera de los dos extremos
 * de una escala, va al inicio solo cuando el jugador lo puso primero.
 */
export function armarGrupo(tipo: TipoGrupo, cartas: Carta[]): GrupoArmado | null {
  if (cartas.length !== TAMANO[tipo]) return null;
  const naturales = cartas.filter((c) => !esComodin(c));
  const comodin = cartas.find(esComodin);
  if (cartas.length - naturales.length > 1) return null;

  if (tipo === 'T') {
    const valor = naturales[0].valor;
    return naturales.every((c) => c.valor === valor) ? { tipo, cartas: [...cartas], valor, palo: null } : null;
  }

  const palo = naturales[0].palo;
  const porValor = new Map(naturales.map((c) => [c.valor, c]));
  if (porValor.size !== naturales.length || naturales.some((c) => c.palo !== palo)) return null;

  const opciones: GrupoArmado[] = [];
  const inicios = tipo === 'R' ? [1] : Array.from({ length: 13 }, (_, i) => i + 1);
  for (const valor of inicios) {
    const orden = cartas.map((_, i) => porValor.get(avanzar(valor, i)) ?? comodin);
    if (orden.every((c) => c !== undefined) && new Set(orden).size === cartas.length) {
      opciones.push({ tipo, cartas: orden, valor, palo });
    }
  }
  const alInicio = cartas[0] === comodin;
  return opciones.find((o) => (o.cartas[0] === comodin) === alInicio) ?? opciones[0] ?? null;
}

/** En qué extremos de un grupo de la mesa se puede poner la carta. */
export function ladosPosibles(grupo: GrupoArmado, carta: Carta): Lado[] {
  if (esComodin(carta) && grupo.cartas.some(esComodin)) return [];
  if (grupo.tipo === 'T') return esComodin(carta) || carta.valor === grupo.valor ? ['fin'] : [];
  if (grupo.cartas.length >= 13) return [];
  const sirve = (valor: number) => esComodin(carta) || (carta.palo === grupo.palo && carta.valor === valor);
  const lados: Lado[] = [];
  if (sirve(avanzar(grupo.valor, -1))) lados.push('inicio');
  if (sirve(avanzar(grupo.valor, grupo.cartas.length))) lados.push('fin');
  return lados;
}

export function agregarAGrupo(grupo: Grupo, carta: Carta, lado: Lado) {
  if (grupo.tipo !== 'T' && lado === 'inicio') {
    grupo.cartas.unshift(carta);
    grupo.valor = avanzar(grupo.valor, -1);
  } else {
    grupo.cartas.push(carta);
  }
}

const NOMBRE_VALOR = ['', 'As', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const NOMBRE_PALO: Record<Palo, string> = { P: 'picas', C: 'corazones', D: 'diamantes', T: 'tréboles' };
export const nombreCarta = (c: Carta) => (c.palo ? `${NOMBRE_VALOR[c.valor]} de ${NOMBRE_PALO[c.palo]}` : 'Comodín');
