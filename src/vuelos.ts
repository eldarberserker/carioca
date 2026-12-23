// Anima las cartas que se mueven por la mesa cuando llega una jugada.
import { useLayoutEffect, useRef } from 'react';
import type { Color, Evento } from '../shared/tipos.ts';

const zona = (n: string) => document.querySelector<HTMLElement>(`[data-zona="${CSS.escape(n)}"]`);
/** la mano propia o el panel de otro jugador */
const lugarDe = (jugador: string, yo: string) => zona(jugador === yo ? 'mano' : `jugador:${jugador}`);

function volar(desde: HTMLElement | null, hasta: HTMLElement | null, src: string) {
  if (!desde || !hasta) return;
  const a = desde.getBoundingClientRect();
  const b = hasta.getBoundingClientRect();
  const img = document.createElement('img');
  img.src = src;
  img.alt = '';
  img.className = 'carta vuelo';
  document.body.append(img);
  const w = img.offsetWidth, h = w * 1.4;
  const punto = (r: DOMRect) => `translate(${r.left + r.width / 2 - w / 2}px, ${r.top + r.height / 2 - h / 2}px)`;
  img.animate(
    [{ transform: punto(a), opacity: 1 }, { transform: punto(b), opacity: 1, offset: 0.85 }, { transform: punto(b), opacity: 0 }],
    { duration: 480, easing: 'cubic-bezier(.3,.7,.3,1)' },
  ).finished.finally(() => img.remove());
}

export function useVuelos(eventos: Evento[], yo: string, colores: Color[]) {
  const visto = useRef<number | null>(null);
  useLayoutEffect(() => {
    const ultimo = eventos.at(-1)?.n ?? 0;
    const previo = visto.current;
    visto.current = ultimo;
    if (previo === null || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const e of eventos) {
      if (e.n <= previo) continue;
      const cara = 'carta' in e && e.carta ? `/cartas/${e.carta.palo ? `${e.carta.palo}${e.carta.valor}` : `comodin-${e.carta.id.at(-1)}`}.svg` : '';
      if (e.tipo === 'robar') volar(zona(e.de), lugarDe(e.jugador, yo), cara || `/cartas/reverso-${colores[e.dorso]}.svg`);
      // lo propio ya se movió con el dedo o el mouse: solo se anima lo de los demás
      if (e.jugador === yo) continue;
      if (e.tipo === 'descartar') volar(lugarDe(e.jugador, yo), zona('descarte'), cara);
      if (e.tipo === 'agregar') volar(lugarDe(e.jugador, yo), zona(`grupo:${e.grupo}`), cara);
    }
  }, [eventos, yo, colores]);
}
