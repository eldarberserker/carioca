// Tipos y constantes compartidos entre el servidor y la web.

export const COLORES = {
  negro: { nombre: 'Negro', base: '#2b2b33', oscuro: '#141418', claro: '#e9e4d8' },
  verde: { nombre: 'Verde', base: '#1f8a55', oscuro: '#0f5a36', claro: '#eaf6dc' },
  purpura: { nombre: 'Púrpura', base: '#7a3fa6', oscuro: '#4f2374', claro: '#f3e3fb' },
  cyan: { nombre: 'Cyan', base: '#12a5b8', oscuro: '#0a6f7e', claro: '#e2fafc' },
  gris: { nombre: 'Gris', base: '#8b9099', oscuro: '#5c616b', claro: '#ffffff' },
  azul: { nombre: 'Azul', base: '#2a5fc4', oscuro: '#173b85', claro: '#e4edff' },
  rojo: { nombre: 'Rojo', base: '#cc2f3b', oscuro: '#8c1822', claro: '#ffe9e2' },
  rosado: { nombre: 'Rosado', base: '#f07cae', oscuro: '#b43d76', claro: '#fff0f6' },
} as const;
export type Color = keyof typeof COLORES;

export type Palo = 'P' | 'C' | 'D' | 'T'; // picas, corazones, diamantes, tréboles

export interface Carta {
  id: string;
  /** null en el comodín */
  palo: Palo | null;
  /** 1 = as … 11 = J, 12 = Q, 13 = K; 0 = comodín */
  valor: number;
  /** a qué baraja pertenece: define el color del reverso */
  mazo: number;
}

/** T = trío, E = escala, R = escala real */
export type TipoGrupo = 'T' | 'E' | 'R';
export type Figura = TipoGrupo[];
export type Lado = 'inicio' | 'fin';

export interface Grupo {
  id: string;
  dueno: string;
  tipo: TipoGrupo;
  cartas: Carta[];
  /** trío: el valor que se repite; escala: el valor de la primera carta */
  valor: number;
  /** solo en escalas */
  palo: Palo | null;
}

/** Un diseño de cartas: el id es el nombre de su carpeta. */
export interface TemaCartas {
  id: string;
  nombre: string;
}
export const TEMA_POR_DEFECTO = 'senor-de-los-anillos';

export interface Config {
  cartas: 12 | 16;
  barajas: 2 | 3 | 4;
  /** jugadores automáticos que se suman a la sala */
  bots: 0 | 1 | 2 | 3;
  /** id del diseño de las cartas */
  tema: string;
  /** un color de reverso por baraja */
  colores: Color[];
  /** penúltima ronda en la modalidad de 12 cartas */
  rondaDoce: '3E' | '4T' | 'ambas';
  bajarsePrimeraVuelta: boolean;
  /** con una sola carta en la mano no se puede tomar del descarte */
  bloquearDescarteConUna: boolean;
}

export const CONFIG_INICIAL: Config = {
  cartas: 12,
  barajas: 2,
  bots: 0,
  tema: TEMA_POR_DEFECTO,
  colores: ['negro', 'verde'],
  rondaDoce: '3E',
  bajarsePrimeraVuelta: true,
  bloquearDescarteConUna: false,
};

export type Fase = 'robar' | 'jugar' | 'finRonda' | 'fin';

export interface ResultadoRonda {
  figura: Figura;
  /** null si la ronda se trabó y nadie podía cerrarla */
  ganador: string | null;
  puntos: Record<string, number>;
}

export type Accion =
  | { tipo: 'inicioRonda'; jugador: string; ronda: number }
  | { tipo: 'robar'; jugador: string; de: 'mazo' | 'descarte'; carta?: Carta; dorso: number; rebarajado: boolean }
  | { tipo: 'bajar'; jugador: string }
  | { tipo: 'agregar'; jugador: string; carta: Carta; grupo: string; dueno: string }
  | { tipo: 'descartar'; jugador: string; carta: Carta }
  | { tipo: 'ganaRonda'; jugador: string }
  | { tipo: 'rondaTrabada'; jugador: string }
  | { tipo: 'abandona'; jugador: string };
export type Evento = Accion & { n: number };

export interface VistaJugador {
  id: string;
  nombre: string;
  /** reversos de su mano: cantidad y color, nunca las cartas */
  dorsos: number[];
  bajado: boolean;
  puntos: number;
  abandono: boolean;
  /** solo al terminar la ronda, para contar puntos */
  mano: Carta[] | null;
}

export interface VistaJuego {
  ronda: number;
  rondas: Figura[];
  fase: Fase;
  turno: string;
  primeraVuelta: boolean;
  bajeEsteTurno: boolean;
  mano: Carta[];
  jugadores: VistaJugador[];
  mazo: { cantidad: number; dorso: number | null };
  descarte: { cantidad: number; tope: Carta | null };
  grupos: Grupo[];
  historial: ResultadoRonda[];
  ganadores: string[];
}

export interface VistaSala {
  codigo: string;
  anfitrion: string;
  yo: string;
  config: Config;
  maximo: number;
  miembros: { id: string; nombre: string; conectado: boolean; bot: boolean; foto: string | null }[];
  juego: VistaJuego | null;
  eventos: Evento[];
}

export type MensajeCliente =
  /**
   * id y token: el invitado que recuerda el navegador. acceso: sesión de una cuenta de Google.
   * heredar: si la cuenta nueva se queda con las partidas de ese invitado; sin valor, el servidor pregunta.
   */
  | { t: 'hola'; nombre?: string; id?: string; token?: string; acceso?: string; heredar?: boolean }
  | { t: 'crear'; config: Config }
  | { t: 'unirse'; codigo: string }
  | { t: 'salir' }
  | { t: 'iniciar' }
  | { t: 'robar'; de: 'mazo' | 'descarte' }
  | { t: 'bajar'; grupos: string[][] }
  | { t: 'agregar'; carta: string; grupo: string; lado: Lado }
  | { t: 'descartar'; carta: string }
  | { t: 'ordenar'; mano: string[] }
  | { t: 'sticker'; sticker: string }
  | { t: 'siguiente' }
  | { t: 'revancha' };

export type MensajeServidor =
  /** token: solo para invitados. porConfirmar: la cuenta debe confirmar su perfil antes de jugar */
  | { t: 'sesion'; id: string; token?: string; nombre: string; foto: string | null; porConfirmar: boolean }
  | { t: 'heredar'; nombre: string; partidas: number }
  | { t: 'sala'; sala: VistaSala | null }
  /** aparte de la sala: no es una jugada ni se guarda */
  | { t: 'sticker'; jugador: string; sticker: string }
  | { t: 'error'; mensaje: string };

/** Códigos con que el servidor cierra la conexión. */
export const CIERRE = { reemplazada: 4001, sesionNoValida: 4003, demasiados: 4008, fallaTemporal: 1011 } as const;

/** Datos públicos para entrar con Google. */
export interface ConfigCuentas {
  url: string;
  clave: string;
}

/** Peso máximo de una foto que acepta el servidor, en bytes. */
export const FOTO_MAXIMA = 200 * 1024;

export interface Perfil {
  nombre: string;
  foto: string | null;
  porConfirmar: boolean;
  /** foto propuesta, solo mientras falta confirmar */
  fotoDeGoogle: string | null;
  /** algo no salió bien, aunque el perfil se guardó */
  aviso?: string;
}

export interface FilaRanking {
  jugador_id: string;
  nombre: string;
  foto: string | null;
  ganadas: number;
  jugadas: number;
}
