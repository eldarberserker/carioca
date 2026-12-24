import { useState } from 'react';
import { maxJugadores, nombreFigura, rondasDe } from '../shared/reglas.ts';
import { COLORES, CONFIG_INICIAL } from '../shared/tipos.ts';
import type { Color, Config } from '../shared/tipos.ts';
import { entrar, useConexion } from './conexion.ts';
import { rutaArchivo, rutaReverso } from './rutas.ts';
import { useTemas } from './temas.ts';

function Opciones<T extends string | number>({ titulo, valor, opciones, cambiar }: {
  titulo: string; valor: T; opciones: [T, string][]; cambiar: (v: T) => void;
}) {
  return (
    <fieldset className="opciones">
      <legend>{titulo}</legend>
      <div>
        {opciones.map(([v, texto]) => (
          <label key={v}>
            <input type="radio" name={titulo} checked={v === valor} onChange={() => cambiar(v)} />
            <span>{texto}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Cartas de la vista previa de cada diseño. */
const MUESTRA = ['T11', 'C12', 'P13', 'comodin-1'];

export function Crear({ nombre, volver }: { nombre: string; volver: () => void }) {
  const [c, setC] = useState<Config>(CONFIG_INICIAL);
  const { red } = useConexion();
  const temas = useTemas();
  const poner = (x: Partial<Config>) => setC({ ...c, ...x });
  const nombres = Object.keys(COLORES) as Color[];

  function cambiarBarajas(barajas: Config['barajas']) {
    const libres = nombres.filter((n) => !c.colores.includes(n));
    poner({ barajas, colores: [...c.colores, ...libres].slice(0, barajas) });
  }
  function elegirColor(i: number, color: Color) {
    const colores = [...c.colores];
    const usada = colores.indexOf(color);
    if (usada >= 0) colores[usada] = colores[i]; // si otra baraja lo tenía, se intercambian
    colores[i] = color;
    poner({ colores });
  }

  return (
    <main className="crear">
      <button className="boton texto" onClick={volver}>← Volver</button>
      <h1>Crear partida</h1>
      <div className="panel">
        <Opciones titulo="Cartas por jugador" valor={c.cartas} opciones={[[12, '12 cartas'], [16, '16 cartas']]} cambiar={(cartas) => poner({ cartas })} />
        <Opciones titulo="Barajas" valor={c.barajas} opciones={[[2, '2 barajas'], [3, '3 barajas'], [4, '4 barajas']]} cambiar={cambiarBarajas} />
        <p className="nota">Hasta {maxJugadores(c)} jugadores{c.bots > 0 && ', contando los bots'}.</p>
        <Opciones titulo="Bots" valor={c.bots} opciones={[[0, 'Sin bots'], [1, '1 bot'], [2, '2 bots'], [3, '3 bots']]} cambiar={(bots) => poner({ bots })} />
        {c.bots > 0 && <p className="nota">
          {c.bots + 1 < maxJugadores(c) ? 'Puedes jugar solo o invitar a más personas.' : 'La mesa está completa: juegas solo contra los bots.'}
          {' '}Para sumar al ranking deben jugar al menos dos personas.
        </p>}

        <fieldset className="temas">
          <legend>Diseño de las cartas</legend>
          {temas === 'falla' ? <p className="nota" role="status">No se pudieron cargar los diseños. Jugarás con el de siempre.</p>
            : !temas ? <p className="nota">Cargando…</p>
            : (
              <div>
                {temas.map((t) => (
                  <label key={t.id}>
                    <input type="radio" name="tema" checked={t.id === c.tema} onChange={() => poner({ tema: t.id })} />
                    <span>
                      <span aria-hidden="true">{MUESTRA.map((a) => <img key={a} src={rutaArchivo(t.id, a)} alt="" />)}</span>
                      {t.nombre}
                    </span>
                  </label>
                ))}
              </div>
            )}
        </fieldset>

        <fieldset className="colores">
          <legend>Color de los reversos</legend>
          {c.colores.map((elegido, i) => (
            <div key={i} role="radiogroup" aria-label={`Baraja ${i + 1}`}>
              <span>Baraja {i + 1}</span>
              {nombres.map((n) => (
                <label key={n} title={COLORES[n].nombre}>
                  <input type="radio" name={`baraja-${i}`} checked={n === elegido} onChange={() => elegirColor(i, n)} />
                  <img src={rutaReverso(n)} alt={COLORES[n].nombre} />
                </label>
              ))}
            </div>
          ))}
        </fieldset>

        {c.cartas === 12 && (
          <Opciones titulo="Ronda antes de la escala real" valor={c.rondaDoce}
            opciones={[['3E', '3 escalas'], ['4T', '4 tríos'], ['ambas', 'Ambas']]} cambiar={(rondaDoce) => poner({ rondaDoce })} />
        )}

        <fieldset className="reglas">
          <legend>Reglas opcionales</legend>
          <label>
            <input type="checkbox" checked={c.bajarsePrimeraVuelta} onChange={(e) => poner({ bajarsePrimeraVuelta: e.target.checked })} />
            Se puede bajar en la primera vuelta
          </label>
          <label>
            <input type="checkbox" checked={c.bloquearDescarteConUna} onChange={(e) => poner({ bloquearDescarteConUna: e.target.checked })} />
            Con una sola carta en la mano, no se puede tomar del descarte
          </label>
        </fieldset>

        <details>
          <summary>Ver las {rondasDe(c).length} rondas</summary>
          <ol>{rondasDe(c).map((f, i) => <li key={i}>{nombreFigura(f)}</li>)}</ol>
        </details>
        <button className="boton principal ancho" disabled={red === 'conectando'} onClick={() => entrar(nombre, { t: 'crear', config: c })}>Crear partida</button>
      </div>
    </main>
  );
}
