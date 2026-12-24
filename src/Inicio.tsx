import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { TEMA_POR_DEFECTO } from '../shared/tipos.ts';
import type { FilaRanking } from '../shared/tipos.ts';
import { Avatar } from './Avatar.tsx';
import { cerrarSesion, entrar, entrarConGoogle, mostrarError, useConexion } from './conexion.ts';
import { Crear } from './Crear.tsx';
import { Perfil } from './Perfil.tsx';
import { rutaArchivo } from './rutas.ts';

export function Inicio() {
  const { id, nombre: guardado, foto, red, cuenta } = useConexion();
  const [nombre, setNombre] = useState(guardado);
  useEffect(() => setNombre(guardado), [guardado]); // el de la cuenta llega después
  const [codigo, setCodigo] = useState(() => new URLSearchParams(location.search).get('sala')?.toUpperCase() ?? '');
  const [creando, setCreando] = useState(false);
  const [enPerfil, setEnPerfil] = useState(false);
  const conCuenta = cuenta === 'activa';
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

  if (enPerfil) return <Perfil volver={() => setEnPerfil(false)} />;
  if (creando) return <Crear nombre={listo} volver={() => setCreando(false)} />;

  return (
    <main className="inicio">
      <header className="portada">
        <div className="abanico" aria-hidden="true">
          {['P12', 'P13', 'P1', 'P2', 'comodin-1'].map((c) => <img key={c} src={rutaArchivo(TEMA_POR_DEFECTO, c)} alt="" />)}
        </div>
        <h1>Carioca</h1>
        <p>Junta tríos y escalas, bájate y quédate sin cartas antes que el resto.</p>
      </header>

      <section className="panel entrada" aria-label="Jugar">
        {conCuenta ? (
          <div className="sesion">
            <Avatar id={id} nombre={guardado} foto={foto} />
            <b>{guardado || 'Entrando…'}</b>
            <button className="boton chico" disabled={!guardado} onClick={() => setEnPerfil(true)}>Editar perfil</button>
          </div>
        ) : (
          <label className="campo">
            Tu nombre
            <input id="nombre" value={nombre} maxLength={20} autoComplete="nickname" placeholder="Invitado"
              onChange={(e) => setNombre(e.target.value)} />
          </label>
        )}
        <form className="unirse" onSubmit={unirse}>
          <label className="campo">
            Código de la partida
            <input value={codigo} maxLength={5} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="ABCDE"
              onChange={(e) => setCodigo(e.target.value.toUpperCase())} />
          </label>
          <button className={`boton ${codigo ? 'principal' : ''}`} disabled={codigo.length !== 5 || red === 'conectando'}>Unirme</button>
        </form>
        <button className={`boton ancho ${codigo ? '' : 'principal'}`} disabled={conCuenta && !guardado} onClick={() => conNombre(() => setCreando(true))}>Crear partida</button>
        {conCuenta ? (
          <div className="sesion">
            <p className="nota">Entraste con Google. Tu nombre y tus partidas te siguen en cualquier equipo.</p>
            <button className="boton chico" onClick={cerrarSesion}>Cerrar sesión</button>
          </div>
        ) : (
          <>
            <p className="nota">Juegas como invitado. Este navegador recuerda tu nombre y tus partidas.</p>
            {cuenta === 'disponible' && (
              <div className="google">
                <button className="boton ancho" onClick={() => entrarConGoogle(codigo)}><LogoGoogle />Continuar con Google</button>
                <p className="nota">Opcional: conserva tu nombre y tus partidas en cualquier equipo.</p>
              </div>
            )}
          </>
        )}
      </section>

      <Ranking />
    </main>
  );
}

const LogoGoogle = () => (
  <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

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
                    <td>{i + 1}</td><th scope="row"><span className="con-avatar"><Avatar id={f.jugador_id} nombre={f.nombre} foto={f.foto} />{f.nombre}</span></th><td>{f.ganadas}</td><td>{f.jugadas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </section>
  );
}
