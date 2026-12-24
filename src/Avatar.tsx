import { useState } from 'react';

/** Tono fijo por jugador. Es solo un adorno: el nombre siempre va al lado. */
const tono = (id: string) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

/** Foto del jugador, o un círculo con su inicial si no tiene o no carga. */
export function Avatar({ id, nombre, foto }: { id: string; nombre: string; foto?: string | null }) {
  const [rota, setRota] = useState<string | null>(null);
  return (
    <span className="avatar" aria-hidden="true" style={{ background: `hsl(${tono(id)} 45% 32%)` }}>
      {foto && foto !== rota
        ? <img src={foto} alt="" referrerPolicy="no-referrer" draggable={false} onError={() => setRota(foto)} />
        : [...nombre.trim()][0]?.toUpperCase() ?? '?'}
    </span>
  );
}
