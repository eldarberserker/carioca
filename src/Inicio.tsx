import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { FilaRanking } from '../shared/tipos.ts';
import { entrar, mostrarError, useConexion } from './conexion.ts';
import { Crear } from './Crear.tsx';

export function Inicio() {
  const { nombre: guardado, red } = useConexion();
  const [nombre, setNombre] = useState(guardado);
  const [codigo, setCodigo] = useState(() => new URLSearchParams(location.search).get('sala')?.toUpperCase() ?? '');
  const [creando, setCreando] = useState(false);
  const listo = nombre.trim();

  function conNombre(f: () => void) {
    if (listo) return f();
    mostrarError('Escribe tu nombre para jugar.');
    document.getElementById('nombre')?.focus();
  }
  function unirse(e: FormEvent) {
    e.preventDefault();
    conNombre(() => entrar(listo, { t: 'unirse', codigo }));
  }

  if (creando) return <Crear nombre={listo} volver={() => setCreando(false)} />;

  return (
    <main className="inicio">
      <header className="portada">
        <div className="abanico" aria-hidden="true">
          {['P12', 'P13', 'P1', 'P2', 'comodin-1'].map((c) => <img key={c} src={`/cartas/${c}.svg`} alt="" />)}
        </div>
        <h1>Carioca</h1>
        <p>Junta tríos y escalas, bájate y quédate sin cartas antes que el resto.</p>
      </header>

      <section className="panel entrada" aria-label="Jugar">
        <label className="campo">
          Tu nombre
          <input id="nombre" value={nombre} maxLength={20} autoComplete="nickname" placeholder="Invitado"
            onChange={(e) => setNombre(e.target.value)} />
        </label>
        <form className="unirse" onSubmit={unirse}>
          <label className="campo">
            Código de la partida
            <input value={codigo} maxLength={5} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="ABCDE"
              onChange={(e) => setCodigo(e.target.value.toUpperCase())} />
          </label>
          <button className={`boton ${codigo ? 'principal' : ''}`} disabled={codigo.length !== 5 || red === 'conectando'}>Unirme</button>
        </form>
        <button className={`boton ancho ${codigo ? '' : 'principal'}`} onClick={() => conNombre(() => setCreando(true))}>Crear partida</button>
        <p className="nota">Juegas como invitado. Este navegador recuerda tu nombre y tus partidas.</p>
      </section>

      <Ranking />
    </main>
  );
}

function Ranking() {
  const [filas, setFilas] = useState<FilaRanking[] | null>(null);
  const [falla, setFalla] = useState(false);
  useEffect(() => {
    fetch('/api/ranking')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setFilas)
      .catch(() => setFalla(true));
  }, []);

  return (
    <section className="ranking">
      <h2>Ranking</h2>
      {falla ? <p>El ranking no está disponible en este momento.</p>
        : !filas ? <p>Cargando…</p>
        : !filas.length ? <p>Aún no hay partidas terminadas. La primera puede ser tuya.</p>
        : (
          <div className="desliza">
            <table>
              <thead><tr><th>#</th><th>Jugador</th><th>Ganadas</th><th>Jugadas</th></tr></thead>
              <tbody>
                {filas.map((f, i) => (
                  <tr key={f.jugador_id}>
                    <td>{i + 1}</td><th scope="row">{f.nombre}</th><td>{f.ganadas}</td><td>{f.jugadas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </section>
  );
}
