import assert from 'node:assert/strict';
import { test } from 'node:test';
import { armarGrupo, crearBarajas, ladosPosibles, maxJugadores, nombreFigura, puntosDe, rondasDe, validarConfig } from '../shared/reglas.ts';
import { abandonar, agregar, bajar, crearPartida, descartar, ganadores, jugarAutomatico, robar, siguienteRonda, vistaDe } from '../shared/partida.ts';
import type { Partida } from '../shared/partida.ts';
import { CONFIG_INICIAL } from '../shared/tipos.ts';
import type { Accion, Carta, Config, TipoGrupo } from '../shared/tipos.ts';
import { decidir } from '../server/bot.ts';

const todas = crearBarajas(2);
/** "P5" = 5 de picas, "X" = comodín; busca una carta aún no usada */
const cartas = (s: string): Carta[] => {
  const usadas = new Set<Carta>();
  return s.split(' ').map((k) => {
    const c = todas.find((x) => !usadas.has(x) && (k === 'X' ? x.valor === 0 : `${x.palo}${x.valor}` === k))!;
    assert.ok(c, k);
    usadas.add(c);
    return c;
  });
};
const orden = (t: TipoGrupo, s: string) => armarGrupo(t, cartas(s))?.cartas.map((c) => (c.palo ? c.palo + c.valor : 'X')).join(' ') ?? null;
const nada = () => {};
const azarCon = (semilla: number) => (max: number) => {
  semilla = (Math.imul(semilla, 1664525) + 1013904223) >>> 0;
  return Math.floor((semilla / 2 ** 32) * max);
};
const gente = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `j${i}`, nombre: `Jugador ${i}` }));
const nueva = (n = 2, extra: Partial<Config> = {}) => crearPartida({ ...CONFIG_INICIAL, ...extra }, gente(n), azarCon(7), nada);

test('la baraja tiene 54 cartas con identificador único', () => {
  assert.equal(todas.length, 108);
  assert.equal(new Set(todas.map((c) => c.id)).size, 108);
});

test('tríos', () => {
  assert.ok(orden('T', 'P5 P5 C5'));
  assert.ok(orden('T', 'P5 X C5'));
  assert.equal(orden('T', 'P5 X X'), null);
  assert.equal(orden('T', 'P5 C5 C6'), null);
  assert.equal(orden('T', 'P5 C5 T5 D5'), null, 'debe ser exacto');
});

test('escalas: orden, vuelta y comodín', () => {
  assert.equal(orden('E', 'P4 P2 P3 P1'), 'P1 P2 P3 P4');
  assert.equal(orden('E', 'P1 P2 P13 P12'), 'P12 P13 P1 P2');
  assert.equal(orden('E', 'P5 P8 X P6'), 'P5 P6 X P8');
  assert.equal(orden('E', 'P5 P6 P7 X'), 'P5 P6 P7 X');
  assert.equal(orden('E', 'X P5 P6 P7'), 'X P5 P6 P7');
  assert.equal(orden('E', 'P13 X P2 P3'), 'P13 X P2 P3');
  assert.equal(orden('E', 'P5 C6 P7 P8'), null, 'misma pinta');
  assert.equal(orden('E', 'P5 P6 X X'), null);
  assert.equal(orden('E', 'P5 P5 P6 P7'), null);
  assert.equal(orden('E', 'P5 P6 P9 X'), null);
});

test('escala real: A a K, misma pinta, un comodín', () => {
  assert.ok(orden('R', 'C13 C1 C2 C3 C4 C5 C6 C7 C8 C9 C10 C11 C12')!.startsWith('C1 C2'));
  assert.ok(orden('R', 'X C1 C2 C3 C4 C5 C7 C8 C9 C10 C11 C12 C13')!.includes('C5 X C7'));
  assert.ok(orden('R', 'X C2 C3 C4 C5 C6 C7 C8 C9 C10 C11 C12 C13')!.startsWith('X C2'));
  assert.equal(orden('R', 'P1 C2 C3 C4 C5 C6 C7 C8 C9 C10 C11 C12 C13'), null);
});

test('agregar a grupos', () => {
  const e = armarGrupo('E', cartas('P12 P13 P1 P2'))!;
  assert.deepEqual(ladosPosibles(e, cartas('P11')[0]), ['inicio']);
  assert.deepEqual(ladosPosibles(e, cartas('P3')[0]), ['fin']);
  assert.deepEqual(ladosPosibles(e, cartas('C3')[0]), []);
  assert.deepEqual(ladosPosibles(e, cartas('X')[0]), ['inicio', 'fin']);
  const conComodin = armarGrupo('T', cartas('P5 C5 X'))!;
  assert.deepEqual(ladosPosibles(conComodin, cartas('X')[0]), [], 'máximo un comodín por grupo');
  assert.deepEqual(ladosPosibles(conComodin, cartas('D5')[0]), ['fin']);
});

test('una escala completa (13 cartas) no acepta más', () => {
  const p = nueva();
  const j = p.jugadores[0];
  // Parte de A a 4 y crece por el final hasta la K; la otra da la vuelta y crece por el inicio.
  for (const [base, resto, lado] of [
    ['P1 P2 P3 P4', 'P5 P6 P7 P8 P9 P10 P11 P12 P13', 'fin'],
    ['P12 P13 P1 P2', 'P11 P10 P9 P8 P7 P6 P5 P4 P3', 'inicio'],
  ] as const) {
    p.grupos = [{ ...armarGrupo('E', cartas(base))!, id: 'g', dueno: 'j0' }];
    Object.assign(j, { bajado: true, turnoBajada: -1, mano: cartas(`${resto} P1 P2 P12 P13 X`) });
    p.fase = 'jugar';
    for (const c of j.mano.slice(0, 9)) agregar(p, 'j0', c.id, 'g', lado, nada);
    assert.equal(new Set(p.grupos[0].cartas.map((c) => c.valor)).size, 13);
    for (const c of j.mano) {
      assert.deepEqual(ladosPosibles(p.grupos[0], c), []);
      for (const l of ['inicio', 'fin'] as const) assert.throws(() => agregar(p, 'j0', c.id, 'g', l, nada), /no calza/);
    }
    assert.equal(p.grupos[0].cartas.length, 13);
  }
});

test('puntos', () => {
  assert.deepEqual(cartas('X P1 P2 P9 P10 P11 P12 P13').map(puntosDe), [30, 20, 2, 9, 10, 10, 10, 10]);
});

test('rondas y capacidad', () => {
  const r = (c: 12 | 16, d: Config['rondaDoce'] = '3E') => rondasDe({ cartas: c, rondaDoce: d }).map((f) => f.join(''));
  assert.deepEqual(r(12), ['TT', 'TE', 'EE', 'TTT', 'TTE', 'TEE', 'EEE', 'R']);
  assert.deepEqual(r(12, 'ambas').slice(-3), ['EEE', 'TTTT', 'R']);
  assert.deepEqual(r(16), ['TE', 'EE', 'TTT', 'TTE', 'TEE', 'EEE', 'TTTT', 'TTTE', 'TTEE', 'TEEE', 'EEEE']);
  assert.equal(nombreFigura(['T', 'E', 'E']), '1 trío y 2 escalas');
  for (const cartas of [12, 16] as const) {
    const config: Config = { ...CONFIG_INICIAL, cartas };
    assert.deepEqual(([2, 3, 4] as const).map((barajas) => maxJugadores({ ...config, barajas })), [4, 6, 8]);
  }
});

const TEMAS = [CONFIG_INICIAL.tema, 'gatos'];
test('configuración inválida se rechaza', () => {
  assert.ok(validarConfig(CONFIG_INICIAL, TEMAS));
  assert.equal(validarConfig({ ...CONFIG_INICIAL, colores: ['rojo', 'rojo'] }, TEMAS), null);
  assert.equal(validarConfig({ ...CONFIG_INICIAL, colores: ['rojo', 'toString'] }, TEMAS), null);
  assert.equal(validarConfig({ ...CONFIG_INICIAL, barajas: 4 }, TEMAS), null);
  assert.ok(validarConfig({ ...CONFIG_INICIAL, barajas: 3, colores: ['negro', 'verde', 'gris'] }, TEMAS));
  assert.equal(validarConfig({ ...CONFIG_INICIAL, barajas: 5, colores: ['negro', 'verde', 'gris', 'azul', 'rojo'] }, TEMAS), null);
  assert.equal(validarConfig({ ...CONFIG_INICIAL, bots: 4 }, TEMAS), null);
  assert.equal(validarConfig(null, TEMAS), null);
});

test('reverso rosado: se acepta sin repetir y no cambia los colores iniciales', () => {
  assert.deepEqual(validarConfig({ ...CONFIG_INICIAL, colores: ['rosado', 'rojo'] }, TEMAS)?.colores, ['rosado', 'rojo']);
  assert.equal(validarConfig({ ...CONFIG_INICIAL, colores: ['rosado', 'rosado'] }, TEMAS), null);
  assert.deepEqual(CONFIG_INICIAL.colores, ['negro', 'verde']);
});

test('tema de las cartas: uno disponible, o el de por defecto si falta', () => {
  assert.equal(validarConfig({ ...CONFIG_INICIAL, tema: 'gatos' }, TEMAS)?.tema, 'gatos');
  for (const tema of ['piratas', '../x', '', 3, ['gatos']]) assert.equal(validarConfig({ ...CONFIG_INICIAL, tema }, TEMAS), null);
  const { tema: _, ...anterior } = CONFIG_INICIAL;
  assert.equal(validarConfig(anterior, TEMAS)?.tema, CONFIG_INICIAL.tema);
});

test('un turno: orden de las jugadas y restricciones', () => {
  const p = nueva();
  const [a, b] = p.jugadores;
  assert.equal(a.mano.length, 12);
  assert.throws(() => robar(p, 'j1', 'mazo', azarCon(1), nada), /turno/);
  assert.throws(() => descartar(p, 'j0', a.mano[0].id, nada), /toma una carta/);
  a.mano = cartas('P5 C5 D5 P9 C9 X P2 P3 C12 C13 D7 T7');
  robar(p, 'j0', 'mazo', azarCon(1), nada);
  assert.equal(a.mano.length, 13);
  assert.throws(() => robar(p, 'j0', 'mazo', azarCon(1), nada), /Ya tomaste/);
  const ids = a.mano.map((c) => c.id);
  assert.throws(() => bajar(p, 'j0', [ids.slice(0, 3)], nada), /exactamente/);
  bajar(p, 'j0', [ids.slice(0, 3), ids.slice(3, 6)], nada);
  assert.equal(a.mano.length, 7);
  p.grupos[0].valor = a.mano[0].valor;
  assert.throws(() => agregar(p, 'j0', a.mano[0].id, p.grupos[0].id, 'fin', nada), /próximo turno/);
  descartar(p, 'j0', a.mano[0].id, nada);
  assert.equal(p.turno, 1);
  robar(p, 'j1', 'descarte', azarCon(1), nada);
  assert.throws(() => agregar(p, 'j1', b.mano[0].id, p.grupos[0].id, 'fin', nada), /bajarte/);
});

test('sin cartas en la mano se gana la ronda y se suman puntos', () => {
  const p = nueva();
  const [a, b] = p.jugadores;
  Object.assign(a, { mano: cartas('P5'), bajado: true });
  b.mano = cartas('X P1 P13 P4');
  p.grupos = [{ ...armarGrupo('T', cartas('C5 D5 T5'))!, id: 'g', dueno: 'j1' }];
  p.mazo.push(cartas('T5')[0]);
  robar(p, 'j0', 'mazo', azarCon(1), nada);
  agregar(p, 'j0', a.mano[0].id, 'g', 'fin', nada);
  agregar(p, 'j0', a.mano[0].id, 'g', 'fin', nada);
  assert.equal(p.fase, 'finRonda');
  assert.deepEqual([a.puntos, b.puntos], [0, 64]);
  siguienteRonda(p, azarCon(2), nada);
  assert.equal(p.turno, 1, 'la ronda siguiente la inicia el siguiente jugador');
});

test('reglas opcionales', () => {
  const p = nueva(2, { bajarsePrimeraVuelta: false, bloquearDescarteConUna: true });
  const a = p.jugadores[0];
  robar(p, 'j0', 'mazo', azarCon(1), nada);
  assert.throws(() => bajar(p, 'j0', [[], []], nada), /primera vuelta/);
  descartar(p, 'j0', a.mano[0].id, nada);
  jugarAutomatico(p, azarCon(1), nada);
  a.mano = a.mano.slice(0, 1);
  assert.throws(() => robar(p, 'j0', 'descarte', azarCon(1), nada), /una sola carta/);
  robar(p, 'j0', 'mazo', azarCon(1), nada);
  assert.throws(() => bajar(p, 'j0', [[], []], nada), /exactamente/);
});

test('al acabarse el mazo se baraja el descarte', () => {
  const p = nueva();
  let veces = 0;
  for (let i = 0; i < 300; i++) jugarAutomatico(p, azarCon(i), (a) => { if (a.tipo === 'robar' && a.rebarajado) veces++; });
  assert.ok(veces >= 2);
  assert.ok(p.mazo.length > 0 && p.descarte.length > 0);
  integra(p);
});

test('ronda trabada: nadie puede cerrar y todos suman', () => {
  const p = nueva();
  const [a, b] = p.jugadores;
  Object.assign(a, { mano: cartas('P13'), bajado: true });
  Object.assign(b, { mano: cartas('C12'), bajado: true });
  p.grupos = [{ ...armarGrupo('T', cartas('C5 D5 T5'))!, id: 'g', dueno: 'j1' }];
  p.mazo = cartas('D2 D3 D4');
  p.descarte = cartas('D9');
  robar(p, 'j0', 'mazo', azarCon(1), nada);
  descartar(p, 'j0', a.mano[1].id, nada);
  assert.equal(p.fase, 'finRonda');
  assert.equal(p.historial[0].ganador, null);
  assert.deepEqual([a.puntos, b.puntos], [10, 10]);
});

test('abandonar', () => {
  const p = nueva(3);
  abandonar(p, 'j0', azarCon(1), nada);
  assert.equal(p.jugadores[p.turno].id, 'j1');
  integra(p);
  abandonar(p, 'j2', azarCon(1), nada);
  assert.equal(p.fase, 'fin');
  assert.deepEqual(ganadores(p), ['j1']);
});

test('la vista no filtra cartas ocultas', () => {
  const p = nueva(3);
  const texto = JSON.stringify(vistaDe(p, 'j0'));
  for (const c of [...p.jugadores[1].mano, ...p.jugadores[2].mano, ...p.mazo]) assert.ok(!texto.includes(`"${c.id}"`));
  const avisos: Accion[] = [];
  robar(p, 'j0', 'mazo', azarCon(1), (a) => avisos.push(a));
  assert.ok(!('carta' in avisos[0]));
});

function integra(p: Partida) {
  const ids = [...p.mazo, ...p.descarte, ...p.grupos.flatMap((g) => g.cartas), ...p.jugadores.flatMap((j) => j.mano)].map((c) => c.id);
  assert.equal(ids.length, p.config.barajas * 54);
  assert.equal(new Set(ids).size, ids.length);
}

/** Una jugada del bot, con la misma información que tendría una persona. */
function jugar(p: Partida, azar: (n: number) => number) {
  const id = p.jugadores[p.turno].id;
  const j = decidir(vistaDe(p, id), id, p.config);
  if (j.t === 'robar') robar(p, id, j.de, azar, nada);
  else if (j.t === 'bajar') bajar(p, id, j.grupos, nada);
  else if (j.t === 'agregar') agregar(p, id, j.carta, j.grupo, j.lado, nada);
  else descartar(p, id, j.carta, nada);
}

for (const [cartasN, barajas, n] of [[12, 2, 2], [12, 2, 3], [12, 2, 4], [12, 3, 6], [12, 4, 8], [16, 2, 4], [16, 3, 5], [16, 3, 6], [16, 4, 8]] as const) {
  test(`simulación completa: ${cartasN} cartas, ${barajas} barajas, ${n} jugadores`, (t) => {
    const azar = azarCon(cartasN * 100 + n);
    const colores = (['negro', 'verde', 'azul', 'rojo'] as const).slice(0, barajas);
    const p = crearPartida({ ...CONFIG_INICIAL, cartas: cartasN, barajas, colores: [...colores], rondaDoce: 'ambas', bajarsePrimeraVuelta: n % 2 === 0, bloquearDescarteConUna: n % 2 === 1 }, gente(n), azar, nada);
    let turnos = 0;
    while (p.fase !== 'fin') {
      if (p.fase === 'finRonda') siguienteRonda(p, azar, nada);
      else jugar(p, azar);
      integra(p);
      assert.ok(++turnos < 15_000, `no termina: ronda ${p.ronda} (${p.rondas[p.ronda].join('')})`);
    }
    t.diagnostic(`${Math.round(turnos / p.rondas.length / n)} jugadas por jugador y ronda`);
    assert.equal(p.historial.length, p.rondas.length);
    assert.ok(ganadores(p).length >= 1);
  });
}
