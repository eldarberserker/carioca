import { useEffect, useState } from 'react';
import { rondasDe } from '../shared/reglas.ts';
import type { VistaSala } from '../shared/tipos.ts';
import { Avatar } from './Avatar.tsx';
import { precargar, Reverso } from './Carta.tsx';
import { enviar } from './conexion.ts';
import { BotonStickers, Sticker } from './Stickers.tsx';
import { useTemas } from './temas.ts';

export function Lobby({ sala }: { sala: VistaSala }) {
  const { config: c, miembros } = sala;
  const temas = useTemas();
  const nombreTema = Array.isArray(temas) && temas.find((t) => t.id === c.tema)?.nombre || c.tema;
  const [copiado, setCopiado] = useState(false);
  const soyAnfitrion = sala.yo === sala.anfitrion;
  const enlace = `${location.origin}/?sala=${sala.codigo}`;
  useEffect(() => precargar(c.tema, c.colores), [c]);

  async function compartir() {
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      prompt('Copia este enlace:', enlace);
    }
  }

  return (
    <main className="lobby">
      <section className="invitar">
        <h1>Invita a tus amigos</h1>
        <p className="codigo">{sala.codigo}</p>
        <button className="boton" onClick={compartir}>{copiado ? 'Enlace copiado' : 'Copiar enlace'}</button>
      </section>
      <section className="panel">
        <header><h2>Jugadores ({miembros.length} de {sala.maximo})</h2><BotonStickers /></header>
        <ul className="miembros">
          {miembros.map((m) => (
            <li key={m.id} className={m.conectado ? '' : 'ausente'}>
              <span className="con-avatar"><Avatar {...m} /><span>{m.nombre}{m.id === sala.yo && ' (tú)'}</span></span>
              <small>{m.bot ? 'Bot' : !m.conectado ? 'Sin conexión' : m.id === sala.anfitrion ? 'Creó la partida' : ''}</small>
              <Sticker jugador={m.id} nombre={m.id === sala.yo ? 'Tú' : m.nombre} />
            </li>
          ))}
        </ul>
        <div className="resumen-config">
          <div>{c.colores.map((k) => <Reverso key={k} color={k} />)}</div>
          <ul>
            <li>{c.cartas} cartas por jugador, {c.barajas} barajas, {rondasDe(c).length} rondas</li>
            <li>Cartas: {nombreTema}</li>
            <li>{c.bajarsePrimeraVuelta ? 'Se puede' : 'No se puede'} bajar en la primera vuelta</li>
            {c.bloquearDescarteConUna && <li>Con una sola carta no se toma del descarte</li>}
          </ul>
        </div>
        {soyAnfitrion
          ? <button className="boton principal ancho" disabled={miembros.length < 2} onClick={() => enviar({ t: 'iniciar' })}>
              {miembros.length < 2 ? 'Falta al menos un jugador más' : 'Empezar partida'}
            </button>
          : <p className="nota" role="status">Esperando que {miembros.find((m) => m.id === sala.anfitrion)?.nombre} empiece la partida…</p>}
        <button className="boton texto" onClick={() => { history.replaceState(null, '', '/'); enviar({ t: 'salir' }); }}>Salir de la sala</button>
      </section>
    </main>
  );
}
