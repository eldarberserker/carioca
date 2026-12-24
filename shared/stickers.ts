// Stickers que se pueden enviar en una sala. Cada id es el nombre de sus archivos en public/stickers.
export const GRUPOS_STICKERS: { titulo: string; stickers: { id: string; nombre: string }[] }[] = [
  { titulo: 'Saludos y despedidas', stickers: [
    { id: 'hola', nombre: '¡Hola!' },
    { id: 'buena-suerte', nombre: 'Buena suerte' },
    { id: 'buen-juego', nombre: '¡Buen juego!' },
    { id: 'me-voy', nombre: 'Me tengo que ir' },
    { id: 'adios', nombre: '¡Adiós!' },
  ] },
  { titulo: 'Reacciones', stickers: [
    { id: 'ouch', nombre: '¡Ouch!' },
    { id: 'que-suerte', nombre: '¡Qué suerte!' },
    { id: 'brillante', nombre: '¡Brillante!' },
    { id: 'no-puede-ser', nombre: 'No puede ser' },
    { id: 'gracias', nombre: '¡Gracias!' },
  ] },
  { titulo: 'Burla amistosa', stickers: [
    { id: 'ups', nombre: 'Ups' },
    { id: 'en-serio', nombre: '¿En serio?' },
    { id: 'risa', nombre: 'Risa' },
  ] },
  { titulo: 'Ritmo y emociones', stickers: [
    { id: 'enojado', nombre: 'Enojado' },
    { id: 'apurate', nombre: '¡Apúrate!' },
  ] },
];
export const STICKERS = GRUPOS_STICKERS.flatMap((g) => g.stickers);
export const nombreSticker = (id: string) => STICKERS.find((s) => s.id === id)?.nombre;

/** Tiempo mínimo entre dos stickers del mismo jugador, en ms. */
export const PAUSA_STICKER = 2000;
