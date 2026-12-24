import { useEffect } from 'react';
import { ocultarError, reconectar, responderHerencia, useConexion } from './conexion.ts';
import { Inicio } from './Inicio.tsx';
import { Lobby } from './Lobby.tsx';
import { Dialogo, Mesa } from './Mesa.tsx';
import { Perfil } from './Perfil.tsx';
import { Tema } from './temas.ts';

export function App() {
  const { red, sala, error, herencia, porConfirmar } = useConexion();
  const codigo = sala?.codigo;

  // El código queda en la dirección para poder compartirla.
  useEffect(() => {
    if (codigo) history.replaceState(null, '', `?sala=${codigo}`);
  }, [codigo]);

  useEffect(() => {
    if (!error) return;
    const t = setTimeout(ocultarError, 4500);
    return () => clearTimeout(t);
  }, [error]);

  if (red === 'reemplazada') {
    return (
      <main className="aviso-central">
        <h1>Tu partida está abierta en otro lugar</h1>
        <button className="boton principal" onClick={reconectar}>Jugar aquí</button>
      </main>
    );
  }
  return (
    <>
      {sala?.juego ? <Tema value={sala.config.tema}><Mesa sala={sala} juego={sala.juego} /></Tema> : sala ? <Lobby sala={sala} /> : porConfirmar ? <Perfil volver={() => {}} /> : <Inicio />}
      {sala && red === 'conectando' && <p className="cinta" role="status">Se perdió la conexión. Reintentando…</p>}
      {herencia && (
        <Dialogo>
          <h2>¿Conservar las partidas de {herencia.nombre}?</h2>
          <p>
            En este navegador, {herencia.nombre} jugó {herencia.partidas === 1 ? '1 partida' : `${herencia.partidas} partidas`} como
            invitado. Si eres tú, pasarán a tu cuenta con ese nombre. Después no se puede deshacer.
          </p>
          <div className="dialogo-botones">
            <button className="boton" onClick={() => responderHerencia(false)}>No, partir de cero</button>
            <button className="boton principal" onClick={() => responderHerencia(true)}>Sí, conservarlas</button>
          </div>
        </Dialogo>
      )}
      <div role="alert">{error && <p key={error.n} className="tostada">{error.mensaje}</p>}</div>
    </>
  );
}
