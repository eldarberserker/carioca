// Motor de una partida: guarda el estado completo y aplica las jugadas.
// Solo se ejecuta en el servidor; la web recibe una vista filtrada (ver vistaDe).
import {
  agregarAGrupo, armarGrupo, cartasDeFigura, crearBarajas, ladosPosibles, nombreFigura, rondasDe, sumarPuntos,
} from './reglas.ts';
import type { Accion, Carta, Config, Fase, Figura, Grupo, Lado, ResultadoRonda, VistaJuego } from './tipos.ts';

export class ErrorJuego extends Error {}

export interface Jugador {
  id: string;
  nombre: string;
  mano: Carta[];
  bajado: boolean;
  /** turno en que se bajó: en ese turno no puede agregar cartas */
  turnoBajada: number;
  puntos: number;
  abandono: boolean;
}

export interface Partida {
  config: Config;
  rondas: Figura[];
  ronda: number;
  fase: Fase;
  jugadores: Jugador[];
  turno: number;
  /** turnos jugados en esta ronda */
  numTurno: number;
  mazo: Carta[];
  descarte: Carta[];
  grupos: Grupo[];
  historial: ResultadoRonda[];
}

/** Entero al azar en [0, max) */
export type Azar = (max: number) => number;
type Avisar = (a: Accion) => void;

function barajar(cartas: Carta[], azar: Azar) {
  for (let i = cartas.length - 1; i > 0; i--) {
    const j = azar(i + 1);
    [cartas[i], cartas[j]] = [cartas[j], cartas[i]];
  }
  return cartas;
}

export function crearPartida(config: Config, jugadores: { id: string; nombre: string }[], azar: Azar, avisar: Avisar): Partida {
  const p: Partida = {
    config,
    rondas: rondasDe(config),
    ronda: 0,
    fase: 'robar',
    jugadores: jugadores.map(({ id, nombre }) => ({
      id, nombre, mano: [], bajado: false, turnoBajada: -1, puntos: 0, abandono: false,
    })),
    turno: 0,
    numTurno: 0,
    mazo: [],
    descarte: [],
    grupos: [],
    historial: [],
  };
  repartir(p, azar, avisar);
  return p;
}

function repartir(p: Partida, azar: Azar, avisar: Avisar) {
  p.mazo = barajar(crearBarajas(p.config.barajas), azar);
  p.grupos = [];
  p.numTurno = 0;
  p.turno = p.ronda % p.jugadores.length; // cada ronda empieza el siguiente jugador
  p.fase = 'robar';
  for (const j of p.jugadores) {
    j.mano = j.abandono ? [] : p.mazo.splice(-p.config.cartas);
    j.bajado = false;
    j.turnoBajada = -1;
  }
  p.descarte = [p.mazo.pop()!];
  if (p.jugadores[p.turno].abandono) p.turno = siguienteActivo(p);
  avisar({ tipo: 'inicioRonda', jugador: p.jugadores[p.turno].id, ronda: p.ronda });
}

function siguienteActivo(p: Partida) {
  let t = p.turno;
  do t = (t + 1) % p.jugadores.length;
  while (p.jugadores[t].abandono);
  return t;
}

export const enPrimeraVuelta = (p: Partida) => p.numTurno < p.jugadores.filter((j) => !j.abandono).length;

function exigirTurno(p: Partida, id: string, fase: 'robar' | 'jugar'): Jugador {
  if (p.fase === 'finRonda' || p.fase === 'fin') throw new ErrorJuego('La ronda ya terminó.');
  const j = p.jugadores[p.turno];
  if (j.id !== id) throw new ErrorJuego('Todavía no es tu turno.');
  if (p.fase !== fase) throw new ErrorJuego(fase === 'robar' ? 'Ya tomaste una carta en este turno.' : 'Primero toma una carta.');
  return j;
}

export function robar(p: Partida, id: string, de: 'mazo' | 'descarte', azar: Azar, avisar: Avisar) {
  const j = exigirTurno(p, id, 'robar');
  let carta: Carta;
  let rebarajado = false;
  if (de === 'descarte') {
    if (p.config.bloquearDescarteConUna && j.mano.length === 1) {
      throw new ErrorJuego('Con una sola carta en la mano debes tomar del mazo.');
    }
    if (!p.descarte.length) throw new ErrorJuego('No hay cartas en el descarte.');
    carta = p.descarte.pop()!;
  } else {
    carta = p.mazo.pop()!;
    if (!p.mazo.length) {
      // Se acabó el mazo: el descarte se baraja y pasa a ser el nuevo mazo.
      // La carta de arriba queda a la vista para el próximo jugador.
      const tope = p.descarte.pop()!;
      if (p.descarte.length) {
        p.mazo = barajar(p.descarte, azar);
        p.descarte = [tope];
      } else {
        p.mazo = [tope];
      }
      rebarajado = true;
    }
  }
  j.mano.push(carta);
  p.fase = 'jugar';
  avisar({ tipo: 'robar', jugador: id, de, dorso: carta.mazo, rebarajado, ...(de === 'descarte' && { carta }) });
}

export function bajar(p: Partida, id: string, propuesta: string[][], avisar: Avisar) {
  const j = exigirTurno(p, id, 'jugar');
  const figura = p.rondas[p.ronda];
  if (j.bajado) throw new ErrorJuego('Ya te bajaste en esta ronda.');
  if (!p.config.bajarsePrimeraVuelta && enPrimeraVuelta(p)) throw new ErrorJuego('En esta partida no se puede bajar en la primera vuelta.');
  const ids = propuesta.flat();
  if (propuesta.length !== figura.length || ids.length !== cartasDeFigura(figura) || new Set(ids).size !== ids.length) {
    throw new ErrorJuego(`En esta ronda debes bajar exactamente ${nombreFigura(figura).toLowerCase()}.`);
  }
  const grupos = propuesta.map((g, i): Grupo => {
    const cartas = g.map((cid) => j.mano.find((c) => c.id === cid));
    if (cartas.some((c) => !c)) throw new ErrorJuego('Esa carta no está en tu mano.');
    const armado = armarGrupo(figura[i], cartas as Carta[]);
    if (!armado) throw new ErrorJuego(figura[i] === 'T' ? 'Ese trío no es válido.' : 'Esa escala no es válida.');
    return { ...armado, id: `${id}-${i}`, dueno: id };
  });
  j.mano = j.mano.filter((c) => !ids.includes(c.id));
  j.bajado = true;
  j.turnoBajada = p.numTurno;
  p.grupos.push(...grupos);
  avisar({ tipo: 'bajar', jugador: id });
  if (!j.mano.length) terminarRonda(p, j, avisar);
}

export function agregar(p: Partida, id: string, cartaId: string, grupoId: string, lado: Lado, avisar: Avisar) {
  const j = exigirTurno(p, id, 'jugar');
  if (!j.bajado) throw new ErrorJuego('Primero tienes que bajarte.');
  if (j.turnoBajada === p.numTurno) throw new ErrorJuego('Podrás agregar cartas desde tu próximo turno.');
  const grupo = p.grupos.find((g) => g.id === grupoId);
  const carta = j.mano.find((c) => c.id === cartaId);
  if (!grupo || !carta) throw new ErrorJuego('Esa carta no está en tu mano.');
  if (!ladosPosibles(grupo, carta).includes(lado)) throw new ErrorJuego('Esa carta no calza ahí.');
  agregarAGrupo(grupo, carta, lado);
  j.mano = j.mano.filter((c) => c !== carta);
  avisar({ tipo: 'agregar', jugador: id, carta, grupo: grupoId, dueno: grupo.dueno });
  if (!j.mano.length) terminarRonda(p, j, avisar);
}

export function descartar(p: Partida, id: string, cartaId: string, avisar: Avisar) {
  const j = exigirTurno(p, id, 'jugar');
  const carta = j.mano.find((c) => c.id === cartaId);
  if (!carta) throw new ErrorJuego('Esa carta no está en tu mano.');
  j.mano = j.mano.filter((c) => c !== carta);
  p.descarte.push(carta);
  avisar({ tipo: 'descartar', jugador: id, carta });
  if (!j.mano.length) return terminarRonda(p, j, avisar);
  pasarTurno(p);
  if (trabada(p)) terminarRonda(p, null, avisar);
}

function pasarTurno(p: Partida) {
  p.turno = siguienteActivo(p);
  p.numTurno++;
  p.fase = 'robar';
}

/** Todos se bajaron y ninguna carta fuera de la mesa calza en ella: nadie podría quedar sin cartas. */
function trabada(p: Partida) {
  const activos = p.jugadores.filter((j) => !j.abandono);
  if (!activos.every((j) => j.bajado)) return false;
  const fuera = [...p.mazo, ...p.descarte, ...activos.flatMap((j) => j.mano)];
  return !fuera.some((c) => p.grupos.some((g) => ladosPosibles(g, c).length));
}

function terminarRonda(p: Partida, ganador: Jugador | null, avisar: Avisar) {
  const puntos: Record<string, number> = {};
  for (const j of p.jugadores) {
    if (j.abandono) continue;
    puntos[j.id] = sumarPuntos(j.mano);
    j.puntos += puntos[j.id];
  }
  p.historial.push({ figura: p.rondas[p.ronda], ganador: ganador?.id ?? null, puntos });
  p.fase = p.ronda === p.rondas.length - 1 ? 'fin' : 'finRonda';
  avisar(ganador ? { tipo: 'ganaRonda', jugador: ganador.id } : { tipo: 'rondaTrabada', jugador: p.jugadores[p.turno].id });
}

export function siguienteRonda(p: Partida, azar: Azar, avisar: Avisar) {
  if (p.fase !== 'finRonda') throw new ErrorJuego('La ronda todavía no termina.');
  p.ronda++;
  repartir(p, azar, avisar);
}

/** Guarda el orden que el jugador le dio a su mano. */
export function ordenar(p: Partida, id: string, ids: string[]) {
  const j = p.jugadores.find((x) => x.id === id);
  if (!j || ids.length !== j.mano.length) return;
  const nueva = ids.map((cid) => j.mano.find((c) => c.id === cid));
  if (new Set(nueva).size === j.mano.length && nueva.every((c) => c !== undefined)) j.mano = nueva;
}

/** El jugador se va: sus cartas vuelven al mazo y se saltan sus turnos. */
export function abandonar(p: Partida, id: string, azar: Azar, avisar: Avisar) {
  const j = p.jugadores.find((x) => x.id === id);
  if (!j || j.abandono || p.fase === 'fin') return;
  const eraSuTurno = p.jugadores[p.turno] === j;
  j.abandono = true;
  avisar({ tipo: 'abandona', jugador: id });
  if (p.jugadores.filter((x) => !x.abandono).length < 2) {
    p.fase = 'fin';
    return;
  }
  if (p.fase === 'finRonda') return;
  p.mazo = barajar([...p.mazo, ...j.mano], azar);
  j.mano = [];
  if (eraSuTurno) pasarTurno(p);
}

/** Turno automático de un jugador desconectado: toma del mazo y descarta esa misma carta. */
export function jugarAutomatico(p: Partida, azar: Azar, avisar: Avisar) {
  const j = p.jugadores[p.turno];
  if (p.fase === 'robar') robar(p, j.id, 'mazo', azar, avisar);
  if (p.fase === 'jugar') descartar(p, j.id, j.mano.at(-1)!.id, avisar);
}

export const rondasGanadas = (p: Partida, id: string) => p.historial.filter((h) => h.ganador === id).length;

/** Gana quien suma menos puntos. En un empate, quien ganó más rondas; si persiste, comparten. */
export function ganadores(p: Partida): string[] {
  if (p.fase !== 'fin') return [];
  const activos = p.jugadores.filter((j) => !j.abandono);
  const minimo = Math.min(...activos.map((j) => j.puntos));
  const empatados = activos.filter((j) => j.puntos === minimo);
  const maximo = Math.max(...empatados.map((j) => rondasGanadas(p, j.id)));
  return empatados.filter((j) => rondasGanadas(p, j.id) === maximo).map((j) => j.id);
}

/** Lo que puede ver un jugador. Nunca incluye el mazo ni las manos ajenas durante la ronda. */
export function vistaDe(p: Partida, id: string): VistaJuego {
  const yo = p.jugadores.find((j) => j.id === id);
  const mostrar = p.fase === 'finRonda' || p.fase === 'fin';
  return {
    ronda: p.ronda,
    rondas: p.rondas,
    fase: p.fase,
    turno: p.jugadores[p.turno].id,
    primeraVuelta: enPrimeraVuelta(p),
    bajeEsteTurno: !!yo?.bajado && yo.turnoBajada === p.numTurno,
    mano: yo?.mano ?? [],
    jugadores: p.jugadores.map((j) => ({
      id: j.id,
      nombre: j.nombre,
      dorsos: j.mano.map((c) => c.mazo).sort(),
      bajado: j.bajado,
      puntos: j.puntos,
      abandono: j.abandono,
      mano: mostrar ? j.mano : null,
    })),
    mazo: { cantidad: p.mazo.length, dorso: p.mazo.at(-1)?.mazo ?? null },
    descarte: { cantidad: p.descarte.length, tope: p.descarte.at(-1) ?? null },
    grupos: p.grupos,
    historial: p.historial,
    ganadores: ganadores(p),
  };
}
