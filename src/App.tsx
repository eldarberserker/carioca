import { useEffect } from 'react';
import { ocultarError, reconectar, useConexion } from './conexion.ts';
import { Inicio } from './Inicio.tsx';
import { Lobby } from './Lobby.tsx';
import { Mesa } from './Mesa.tsx';

export function App() {
  const { red, sala, error } = useConexion();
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
        <h1>Tu partida está abierta en otra pestaña</h1>
        <button className="boton principal" onClick={reconectar}>Jugar aquí</button>
      </main>
    );
  }
  return (
    <>
      {sala?.juego ? <Mesa sala={sala} juego={sala.juego} /> : sala ? <Lobby sala={sala} /> : <Inicio />}
      {sala && red === 'conectando' && <p className="cinta" role="status">Se perdió la conexión. Reintentando…</p>}
      <div role="alert">{error && <p key={error.n} className="tostada">{error.mensaje}</p>}</div>
    </>
  );
}
