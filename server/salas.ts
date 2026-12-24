// Salas: une a los jugadores conectados con el motor y les envía su vista en tiempo real.
import { randomInt, randomUUID } from 'node:crypto';
import * as motor from '../shared/partida.ts';
import type { Partida } from '../shared/partida.ts';
import { maxJugadores, validarConfig } from '../shared/reglas.ts';
import { nombreSticker, PAUSA_STICKER } from '../shared/stickers.ts';
import type { Accion, Config, Evento, MensajeCliente, MensajeServidor } from '../shared/tipos.ts';
import { decidir, NOMBRES_BOTS } from './bot.ts';
import type { Datos } from './datos.ts';

const { ErrorJuego } = motor;
const MIN = 60_000;
/** espera antes de jugar solo por alguien que perdió la conexión en su turno */
const ESPERA_DESCONECTADO = Number(process.env.ESPERA_DESCONECTADO_MS) || 45_000;
/** pausa entre jugadas de un bot, para poder seguirlas con la vista */
const ESPERA_BOT = Number(process.env.ESPERA_BOT_MS) || 900;
const ESPERA_LOBBY = 2 * MIN;
const ESPERA_SALA_VACIA = 15 * MIN;

export interface Sesion {
  id: string;
  nombre: string;
  enviar: ((m: MensajeServidor) => void) | null;
  bot?: boolean;
  foto?: string | null;
  /** cuenta que aún no confirma su perfil: no puede entrar a una sala */
  porConfirmar?: boolean;
  /** cuándo envió su último sticker */
  ultimoSticker?: number;
}

interface Sala {
  codigo: string;
  anfitrion: string;
  config: Config;
  miembros: Map<string, Sesion>;
  partida: Partida | null;
  partidaId: string;
  empezadaEn: string;
  guardada: boolean;
  eventos: Evento[];
  n: number;
  reloj?: NodeJS.Timeout;
  cierre?: NodeJS.Timeout;
}

const azar = (max: number) => randomInt(max);
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sin caracteres que se confundan

export class Salas {
  private salas = new Map<string, Sala>();
  private deJugador = new Map<string, Sala>();
  private datos: Datos;
  private temas: () => string[];

  /** temas: los ids de los diseños de cartas disponibles */
  constructor(datos: Datos, temas: () => string[]) {
    this.datos = datos;
    this.temas = temas;
  }

  /** Al (re)conectarse, el jugador vuelve a la sala donde estaba. */
  conectar(s: Sesion) {
    const sala = this.deJugador.get(s.id);
    if (sala) {
      clearTimeout(sala.cierre);
      this.difundir(sala);
    } else {
      s.enviar?.({ t: 'sala', sala: null });
    }
  }

  desconectar(s: Sesion) {
    const sala = this.deJugador.get(s.id);
    if (!sala) return;
    this.difundir(sala);
    if (!sala.partida) {
      setTimeout(() => {
        if (!s.enviar && !sala.partida && this.deJugador.get(s.id) === sala) this.salir(s);
      }, ESPERA_LOBBY).unref();
    }
    this.programarCierre(sala);
  }

  estaEnSala(id: string) {
    return this.deJugador.has(id);
  }

  recibir(s: Sesion, m: Exclude<MensajeCliente, { t: 'hola' }>) {
    if (s.porConfirmar && (m.t === 'crear' || m.t === 'unirse')) throw new ErrorJuego('Confirma tu perfil antes de jugar.');
    if (m.t === 'crear') return this.crear(s, m.config);
    if (m.t === 'unirse') return this.unirse(s, String(m.codigo ?? ''));
    const sala = this.deJugador.get(s.id);
    if (!sala) throw new ErrorJuego('No estás en ninguna sala.');
    if (m.t === 'salir') return this.salir(s);
    if (m.t === 'sticker') return this.enviarSticker(sala, s, m.sticker);

    const avisar = this.avisador(sala);
    const p = sala.partida;
    if (m.t === 'iniciar') {
      this.soloAnfitrion(sala, s);
      if (p) throw new ErrorJuego('La partida ya empezó.');
      if (sala.miembros.size < 2) throw new ErrorJuego('Se necesitan al menos 2 jugadores.');
      sala.partidaId = randomUUID();
      sala.empezadaEn = new Date().toISOString();
      sala.guardada = false;
      sala.eventos = [];
      sala.partida = motor.crearPartida(sala.config, [...sala.miembros.values()], azar, avisar);
      return this.difundir(sala);
    }
    if (!p) throw new ErrorJuego('La partida todavía no empieza.');

    switch (m.t) {
      case 'robar':
        motor.robar(p, s.id, m.de === 'descarte' ? 'descarte' : 'mazo', azar, avisar);
        break;
      case 'bajar':
        if (!Array.isArray(m.grupos) || !m.grupos.every(Array.isArray)) throw new ErrorJuego('Jugada no válida.');
        motor.bajar(p, s.id, m.grupos, avisar);
        break;
      case 'agregar':
        motor.agregar(p, s.id, m.carta, m.grupo, m.lado, avisar);
        break;
      case 'descartar':
        motor.descartar(p, s.id, m.carta, avisar);
        break;
      case 'ordenar':
        if (Array.isArray(m.mano)) motor.ordenar(p, s.id, m.mano);
        return; // solo le importa a quien ordena
      case 'siguiente':
        this.soloAnfitrion(sala, s);
        motor.siguienteRonda(p, azar, avisar);
        break;
      case 'revancha':
        this.soloAnfitrion(sala, s);
        if (p.fase !== 'fin') throw new ErrorJuego('La partida todavía no termina.');
        sala.partida = null;
        sala.eventos = [];
        for (const x of [...sala.miembros.values()]) if (!x.enviar && !x.bot) this.quitar(sala, x.id);
        break;
      default:
        throw new ErrorJuego('Mensaje desconocido.');
    }
    this.difundir(sala);
  }

  /** No usa difundir: reiniciaría el reloj del turno. */
  private enviarSticker(sala: Sala, s: Sesion, sticker: unknown) {
    if (typeof sticker !== 'string' || !nombreSticker(sticker)) throw new ErrorJuego('Ese sticker no existe.');
    const ahora = Date.now();
    if (ahora - (s.ultimoSticker ?? 0) < PAUSA_STICKER) throw new ErrorJuego('Espera un momento antes de enviar otro sticker.');
    s.ultimoSticker = ahora;
    for (const m of sala.miembros.values()) m.enviar?.({ t: 'sticker', jugador: s.id, sticker });
  }

  private soloAnfitrion(sala: Sala, s: Sesion) {
    if (sala.anfitrion !== s.id) throw new ErrorJuego('Solo quien creó la partida puede hacer eso.');
  }

  private crear(s: Sesion, propuesta: unknown) {
    if (this.deJugador.has(s.id)) throw new ErrorJuego('Ya estás en una sala.');
    const config = validarConfig(propuesta, this.temas());
    if (!config) throw new ErrorJuego('La configuración no es válida.');
    let codigo: string;
    do codigo = Array.from({ length: 5 }, () => LETRAS[azar(LETRAS.length)]).join('');
    while (this.salas.has(codigo));
    const sala: Sala = {
      codigo, config, anfitrion: s.id, miembros: new Map([[s.id, s]]), partida: null,
      partidaId: '', empezadaEn: '', guardada: false, eventos: [], n: 0,
    };
    for (const nombre of NOMBRES_BOTS.slice(0, config.bots)) {
      const id = randomUUID();
      sala.miembros.set(id, { id, nombre, enviar: null, bot: true });
    }
    this.salas.set(codigo, sala);
    this.deJugador.set(s.id, sala);
    this.difundir(sala);
  }

  private unirse(s: Sesion, codigo: string) {
    const sala = this.salas.get(codigo.trim().toUpperCase());
    const actual = this.deJugador.get(s.id);
    if (!sala) throw new ErrorJuego('No existe una partida con ese código.');
    if (actual === sala) return this.difundir(sala);
    if (actual) throw new ErrorJuego('Ya estás en otra sala.');
    if (sala.partida) throw new ErrorJuego('Esa partida ya empezó.');
    if (sala.miembros.size >= maxJugadores(sala.config)) throw new ErrorJuego('La sala está llena.');
    sala.miembros.set(s.id, s);
    this.deJugador.set(s.id, sala);
    this.difundir(sala);
  }

  private salir(s: Sesion) {
    const sala = this.deJugador.get(s.id);
    if (!sala) return;
    if (sala.partida) motor.abandonar(sala.partida, s.id, azar, this.avisador(sala));
    this.quitar(sala, s.id);
    s.enviar?.({ t: 'sala', sala: null });
    if (this.salas.has(sala.codigo)) this.difundir(sala);
    this.programarCierre(sala);
  }

  private quitar(sala: Sala, id: string) {
    sala.miembros.delete(id);
    this.deJugador.delete(id);
    const personas = [...sala.miembros.values()].filter((m) => !m.bot);
    if (!personas.length) return this.cerrar(sala);
    if (sala.anfitrion === id) {
      sala.anfitrion = (personas.find((m) => m.enviar) ?? personas[0]).id;
    }
  }

  private programarCierre(sala: Sala) {
    clearTimeout(sala.cierre);
    if (!this.salas.has(sala.codigo) || [...sala.miembros.values()].some((m) => m.enviar)) return;
    sala.cierre = setTimeout(() => this.cerrar(sala), ESPERA_SALA_VACIA);
    sala.cierre.unref();
  }

  private cerrar(sala: Sala) {
    clearTimeout(sala.reloj);
    clearTimeout(sala.cierre);
    for (const id of sala.miembros.keys()) this.deJugador.delete(id);
    this.salas.delete(sala.codigo);
  }

  private avisador(sala: Sala) {
    return (a: Accion) => {
      // copia: la carta del evento no debe cambiar si luego se mueve
      sala.eventos.push({ ...a, n: ++sala.n });
      if (sala.eventos.length > 30) sala.eventos.shift();
    };
  }

  private difundir(sala: Sala) {
    const miembros = [...sala.miembros.values()];
    for (const m of miembros) {
      m.enviar?.({
        t: 'sala',
        sala: {
          codigo: sala.codigo,
          anfitrion: sala.anfitrion,
          yo: m.id,
          config: sala.config,
          maximo: maxJugadores(sala.config),
          miembros: miembros.map((x) => ({ id: x.id, nombre: x.nombre, conectado: !!x.enviar || !!x.bot, bot: !!x.bot, foto: x.foto ?? null })),
          juego: sala.partida && motor.vistaDe(sala.partida, m.id),
          eventos: sala.eventos,
        },
      });
    }
    this.vigilarTurno(sala);
    if (sala.partida?.fase === 'fin' && !sala.guardada) {
      sala.guardada = true;
      void this.guardar(sala, sala.partida);
    }
  }

  /** Mueve a los bots, y juega por quien perdió la conexión para no trabar la mesa. */
  private vigilarTurno(sala: Sala) {
    clearTimeout(sala.reloj);
    const p = sala.partida;
    if (!p || p.fase === 'fin') return;
    const miembros = [...sala.miembros.values()];
    if (!miembros.some((m) => m.enviar)) return;

    const enTurno = sala.miembros.get(p.jugadores[p.turno].id);
    const esBot = p.fase !== 'finRonda' && !!enTurno?.bot;
    if (p.fase === 'finRonda') {
      // el anfitrión avanza; si se desconectó, avanza solo
      if (sala.miembros.get(sala.anfitrion)?.enviar) return;
    } else if (enTurno?.enviar) {
      return;
    }
    sala.reloj = setTimeout(() => {
      if (p.fase === 'finRonda') motor.siguienteRonda(p, azar, this.avisador(sala));
      else if (esBot) this.jugarBot(sala, p, enTurno!.id);
      else motor.jugarAutomatico(p, azar, this.avisador(sala));
      this.difundir(sala);
    }, esBot ? ESPERA_BOT : ESPERA_DESCONECTADO);
    sala.reloj.unref();
  }

  private jugarBot(sala: Sala, p: Partida, id: string) {
    const avisar = this.avisador(sala);
    try {
      const j = decidir(motor.vistaDe(p, id), id, sala.config);
      if (j.t === 'robar') motor.robar(p, id, j.de, azar, avisar);
      else if (j.t === 'bajar') motor.bajar(p, id, j.grupos, avisar);
      else if (j.t === 'agregar') motor.agregar(p, id, j.carta, j.grupo, j.lado, avisar);
      else motor.descartar(p, id, j.carta, avisar);
    } catch (e) {
      // un error del bot no debe detener la partida
      console.error('Jugada de bot no válida:', e);
      motor.jugarAutomatico(p, azar, avisar);
    }
  }

  private async guardar(sala: Sala, p: Partida) {
    // si todos se fueron antes de cerrar una ronda, no cuenta para el ranking
    if (!p.historial.length) return;
    // el ranking es entre personas: contra puros bots no se guarda
    const esBot = (id: string) => !!sala.miembros.get(id)?.bot; // los bots nunca salen de la sala
    if (p.jugadores.filter((j) => !esBot(j.id)).length < 2) return;
    const ganan = motor.ganadores(p);
    const registro = {
      id: sala.partidaId,
      codigo: sala.codigo,
      config: sala.config,
      empezada_en: sala.empezadaEn,
      jugadores: p.jugadores.map((j, asiento) => ({
        jugador_id: j.id, asiento, puntos: j.puntos, rondas_ganadas: motor.rondasGanadas(p, j.id),
        gano: ganan.includes(j.id), abandono: j.abandono,
      })).filter((j) => !esBot(j.jugador_id)),
      rondas: p.historial.map((h, i) => ({ numero: i + 1, figura: h.figura.join(''), ganador_id: !h.ganador || esBot(h.ganador) ? null : h.ganador, puntos: h.puntos })),
    };
    for (let intento = 1; intento <= 4; intento++) {
      try {
        return await this.datos.guardarPartida(registro);
      } catch (e) {
        console.error(`No se pudo guardar la partida ${registro.id} (intento ${intento}):`, e);
        await new Promise((r) => setTimeout(r, 2000 * 2 ** intento).unref());
      }
    }
  }
}
