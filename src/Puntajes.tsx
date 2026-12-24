import { nombreFigura, sumarPuntos } from '../shared/reglas.ts';
import type { VistaJuego, VistaSala } from '../shared/tipos.ts';
import { Avatar } from './Avatar.tsx';
import { ImagenCarta } from './Carta.tsx';
import { enviar } from './conexion.ts';
import { Dialogo } from './Mesa.tsx';
import { BotonStickers, Sticker } from './Stickers.tsx';

export function Puntajes({ juego, yo, cerrar }: { juego: VistaJuego; yo: string; cerrar: () => void }) {
  return (
    <Dialogo cerrar={cerrar}>
      <h2>Puntajes</h2>
      <div className="desliza">
        <table>
          <thead>
            <tr><th>Ronda</th>{juego.jugadores.map((j) => <th key={j.id}>{j.id === yo ? 'Tú' : j.nombre}</th>)}</tr>
          </thead>
          <tbody>
            {juego.rondas.map((f, i) => {
              const h = juego.historial[i];
              return (
                <tr key={i} className={i === juego.ronda ? 'actual' : ''}>
                  <th scope="row">{nombreFigura(f)}</th>
                  {juego.jugadores.map((j) => <td key={j.id} className={h?.ganador === j.id ? 'gano' : ''}>{h?.puntos[j.id] ?? ''}</td>)}
                </tr>
              );
            })}
          </tbody>
          <tfoot><tr><th scope="row">Total</th>{juego.jugadores.map((j) => <td key={j.id}>{j.puntos}</td>)}</tr></tfoot>
        </table>
      </div>
      <p className="nota">Gana quien termina con menos puntos. Comodín 30, as 20, J, Q y K 10, el resto su número.</p>
      <div className="dialogo-botones"><button className="boton principal" onClick={cerrar}>Cerrar</button></div>
    </Dialogo>
  );
}

export function Resumen({ sala, juego }: { sala: VistaSala; juego: VistaJuego }) {
  const { yo } = sala;
  const fin = juego.fase === 'fin';
  const cerrada = juego.historial[juego.ronda]; // no existe si la partida terminó por abandono
  const nombre = (id: string) => juego.jugadores.find((j) => j.id === id)?.nombre;
  const soyAnfitrion = yo === sala.anfitrion;
  const nombreAnfitrion = sala.miembros.find((m) => m.id === sala.anfitrion)?.nombre;
  const quienes = fin ? juego.ganadores : cerrada.ganador ? [cerrada.ganador] : [];
  const titulo = !quienes.length ? 'Ronda trabada: nadie podía cerrarla'
    : quienes.length > 1 ? `Empate entre ${quienes.map(nombre).join(' y ')}`
    : `${quienes[0] === yo ? 'Ganaste' : `${nombre(quienes[0])} ganó`} la ${fin ? 'partida' : 'ronda'}`;
  const orden = [...juego.jugadores].sort((a, b) => Number(a.abandono) - Number(b.abandono) || a.puntos - b.puntos);

  return (
    <Dialogo>
      <h2>{titulo}</h2>
      <ul className="resultado">
        {orden.map((j) => (
          <li key={j.id}>
            <b className="con-avatar"><Avatar id={j.id} nombre={j.nombre} foto={sala.miembros.find((m) => m.id === j.id)?.foto} />{j.id === yo ? 'Tú' : j.nombre}</b>
            <span className="total">{j.abandono ? 'Se fue' : `${j.puntos} puntos`}</span>
            {cerrada && !j.abandono && (
              <div>
                {j.mano?.length
                  ? <><span className="tira">{j.mano.map((c) => <span key={c.id}><ImagenCarta carta={c} /></span>)}</span><small>+{sumarPuntos(j.mano)}</small></>
                  : <small>Sin cartas en la mano: +0</small>}
              </div>
            )}
            <Sticker jugador={j.id} nombre={j.id === yo ? 'Tú' : j.nombre} />
          </li>
        ))}
      </ul>
      <div className="dialogo-botones">
        <BotonStickers />
        {fin && <button className="boton" onClick={() => { history.replaceState(null, '', '/'); enviar({ t: 'salir' }); }}>Salir</button>}
        {soyAnfitrion
          ? <button className="boton principal" onClick={() => enviar({ t: fin ? 'revancha' : 'siguiente' })}>
              {fin ? 'Jugar otra vez' : `Siguiente: ${nombreFigura(juego.rondas[juego.ronda + 1])}`}
            </button>
          : <p className="nota" role="status">Esperando a {nombreAnfitrion}…</p>}
      </div>
    </Dialogo>
  );
}
