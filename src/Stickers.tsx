import { useState } from 'react';
import { GRUPOS_STICKERS, nombreSticker } from '../shared/stickers.ts';
import { enviarSticker, useConexion } from './conexion.ts';
import { Dialogo } from './Mesa.tsx';
import { rutaSticker } from './rutas.ts';

/** El sticker que acaba de enviar un jugador. Va dentro de su lugar en la pantalla. */
export function Sticker({ jugador, nombre }: { jugador: string; nombre: string }) {
  const actual = useConexion().stickers[jugador];
  return (
    <span className="sticker" role="status">
      {actual && (
        <span key={actual.n}>
          <img src={rutaSticker(actual.id)} alt="" />
          <span className="solo-lector">{nombre}: {nombreSticker(actual.id)}</span>
        </span>
      )}
    </span>
  );
}

export function BotonStickers() {
  const [abierto, setAbierto] = useState(false);
  const { pausaSticker } = useConexion();
  const cerrar = () => setAbierto(false);
  return (
    <>
      {/* aria-disabled, y no disabled, para que el teclado no pierda su lugar durante la pausa */}
      <button className="boton-stickers" aria-label="Enviar un sticker" title="Stickers" aria-haspopup="dialog" aria-disabled={pausaSticker}
        onClick={() => !pausaSticker && setAbierto(true)}>
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 21H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v7ZM14 21v-3a4 4 0 0 1 4-4h3M8.500 8.500v1M15.500 8.500v1M8 13q1.500 2.500 4 2.500" />
        </svg>
      </button>
      {abierto && (
        <Dialogo cerrar={cerrar}>
          <h2>Stickers</h2>
          {GRUPOS_STICKERS.map((g) => (
            <section key={g.titulo} className="grupo-stickers">
              <h3>{g.titulo}</h3>
              <div>
                {g.stickers.map((s) => (
                  <button key={s.id} onClick={() => { enviarSticker(s.id); cerrar(); }}>
                    <img src={rutaSticker(s.id)} alt="" width="200" height="200" />
                    {s.nombre}
                  </button>
                ))}
              </div>
            </section>
          ))}
          <div className="dialogo-botones"><button className="boton" onClick={cerrar}>Cerrar</button></div>
        </Dialogo>
      )}
    </>
  );
}
