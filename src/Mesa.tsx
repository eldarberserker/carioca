import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent, ReactNode } from 'react';
import { armarGrupo, esComodin, ladosPosibles, nombreCarta, nombreFigura, TAMANO } from '../shared/reglas.ts';
import type { Carta, Evento, Grupo, Lado, VistaJuego, VistaSala } from '../shared/tipos.ts';
import { Avatar } from './Avatar.tsx';
import { ImagenCarta, precargar, Reverso } from './Carta.tsx';
import { enviar, mostrarError } from './conexion.ts';
import { Puntajes, Resumen } from './Puntajes.tsx';
import { BotonStickers, Sticker } from './Stickers.tsx';
import { useVuelos } from './vuelos.ts';

const TITULO = { T: 'Trío', E: 'Escala', R: 'Escala real' };

export function Mesa({ sala, juego }: { sala: VistaSala; juego: VistaJuego }) {
  // Al cambiar de ronda se descarta la selección y lo que estaba preparado.
  return <Tablero key={juego.ronda} sala={sala} juego={juego} />;
}

function Tablero({ sala, juego }: { sala: VistaSala; juego: VistaJuego }) {
  const { yo } = sala;
  const { tema, colores } = sala.config;
  const figura = juego.rondas[juego.ronda];
  const nombreDe = (id: string) => (id === yo ? 'Tú' : juego.jugadores.find((j) => j.id === id)?.nombre ?? 'Alguien');
  const yoJugador = juego.jugadores.find((j) => j.id === yo)!;
  const miTurno = juego.turno === yo && (juego.fase === 'robar' || juego.fase === 'jugar');
  const puedoRobar = miTurno && juego.fase === 'robar';
  const puedoJugar = miTurno && juego.fase === 'jugar';
  const puedoAgregar = puedoJugar && yoJugador.bajado && !juego.bajeEsteTurno;
  const descarteBloqueado = sala.config.bloquearDescarteConUna && juego.mano.length === 1;

  const [orden, setOrden] = useState<string[]>([]);
  const [elegidas, setElegidas] = useState<string[]>([]);
  const [huecos, setHuecos] = useState<string[][]>(() => figura.map(() => []));
  const [panel, setPanel] = useState<'puntajes' | 'salir' | null>(null);

  useVuelos(sala.eventos, yo, tema, colores);
  useEffect(() => precargar(tema, colores), [tema, colores]);

  // ---------- Mano: el orden lo decide el jugador, las cartas nuevas van al final ----------
  const porId = useMemo(() => new Map(juego.mano.map((c) => [c.id, c])), [juego.mano]);
  const mano = useMemo(() => {
    const conocidas = orden.filter((id) => porId.has(id));
    return [...conocidas, ...juego.mano.map((c) => c.id).filter((id) => !conocidas.includes(id))].map((id) => porId.get(id)!);
  }, [orden, porId, juego.mano]);
  const preparadas = huecos.map((h) => h.filter((id) => porId.has(id)));
  const enHueco = new Set(yoJugador.bajado ? [] : preparadas.flat());
  const visibles = mano.filter((c) => !enHueco.has(c.id));
  const seleccion = elegidas.filter((id) => porId.has(id) && !enHueco.has(id));
  const una = seleccion.length === 1 ? porId.get(seleccion[0])! : null;

  const anterior = useRef<Set<string> | null>(null);
  const [nueva, setNueva] = useState<string | null>(null);
  useEffect(() => {
    const previas = anterior.current;
    anterior.current = new Set(porId.keys());
    if (!previas) return;
    const llegadas = [...porId.keys()].filter((id) => !previas.has(id));
    if (llegadas.length === 1) setNueva(llegadas[0]);
    else if (porId.size < previas.size) setNueva(null);
  }, [porId]);

  function reordenar(ids: string[]) {
    const completo = [...ids, ...mano.map((c) => c.id).filter((id) => !ids.includes(id))];
    setOrden(completo);
    enviar({ t: 'ordenar', mano: completo });
  }
  const ordenarPor = (f: (c: Carta) => number) => reordenar([...visibles].sort((a, b) => f(a) - f(b)).map((c) => c.id));
  const alternar = (id: string) => setElegidas(seleccion.includes(id) ? seleccion.filter((x) => x !== id) : [...seleccion, id]);

  // ---------- Jugadas ----------
  function descartar(id: string) {
    if (!puedoJugar) return mostrarError(puedoRobar ? 'Primero toma una carta.' : 'Todavía no es tu turno.');
    enviar({ t: 'descartar', carta: id });
    setElegidas([]);
  }
  function agregar(id: string, grupo: Grupo, lado?: Lado) {
    const lados = ladosPosibles(grupo, porId.get(id)!);
    if (!yoJugador.bajado) return mostrarError('Primero tienes que bajarte.');
    if (!miTurno) return mostrarError('Todavía no es tu turno.');
    if (puedoRobar) return mostrarError('Primero toma una carta.');
    if (juego.bajeEsteTurno) return mostrarError('Podrás agregar cartas desde tu próximo turno.');
    if (!lados.length) return mostrarError('Esa carta no calza ahí.');
    enviar({ t: 'agregar', carta: id, grupo: grupo.id, lado: lado && lados.includes(lado) ? lado : lados[0] });
    setElegidas([]);
  }
  function ponerEnHueco(i: number, ids: string[]) {
    const quedan = TAMANO[figura[i]] - preparadas[i].filter((id) => !ids.includes(id)).length;
    if (ids.length > quedan) return mostrarError(quedan ? `Ahí solo caben ${quedan} más.` : 'Esa figura ya está completa.');
    setHuecos(preparadas.map((h, k) => [...h.filter((id) => !ids.includes(id)), ...(k === i ? ids : [])]));
    setElegidas([]);
  }
  const sacarDeHueco = (id: string) => setHuecos(preparadas.map((h) => h.filter((x) => x !== id)));

  const armados = preparadas.map((h, i) => armarGrupo(figura[i], h.map((id) => porId.get(id)!)));
  const figuraLista = armados.every(Boolean);
  const vueltaBloqueada = juego.primeraVuelta && !sala.config.bajarsePrimeraVuelta;

  // ---------- Arrastrar ----------
  const [arrastre, setArrastre] = useState<{ id: string; x: number; y: number } | null>(null);
  const toque = useRef<{ id: string; x: number; y: number; activo: boolean; suelto?: boolean } | null>(null);

  const manejadores = (id: string) => ({
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (e.button) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      toque.current = { id, x: e.clientX, y: e.clientY, activo: false };
    },
    onPointerMove(e: PointerEvent) {
      const t = toque.current;
      if (!t || t.suelto) return;
      if (!t.activo && Math.hypot(e.clientX - t.x, e.clientY - t.y) > 8) t.activo = true;
      if (t.activo) setArrastre({ id, x: e.clientX, y: e.clientY });
    },
    onPointerUp(e: PointerEvent) {
      const t = toque.current;
      if (t) t.suelto = true;
      if (t?.activo) soltar(id, e.clientX, e.clientY);
      setArrastre(null);
      // el click que sigue al arrastre no debe seleccionar
      if (t?.activo) setTimeout(() => (toque.current = null));
      else toque.current = null;
    },
    // también cubre la cancelación: el sistema interrumpió el gesto
    onLostPointerCapture() {
      if (toque.current?.suelto) return;
      toque.current = null;
      setArrastre(null);
    },
  });

  function soltar(id: string, x: number, y: number) {
    const bajo = document.elementFromPoint(x, y);
    const zona = bajo?.closest<HTMLElement>('[data-zona]');
    const [tipo, resto] = (zona?.dataset.zona ?? '').split(/:(.*)/);
    if (tipo === 'descarte') return descartar(id);
    if (tipo === 'hueco') return ponerEnHueco(Number(resto), [id]);
    if (tipo === 'grupo') {
      const r = zona!.getBoundingClientRect();
      const g = juego.grupos.find((q) => q.id === resto);
      return g && agregar(id, g, x < r.left + r.width / 2 ? 'inicio' : 'fin');
    }
    if (tipo === 'mano') {
      if (enHueco.has(id)) sacarDeHueco(id);
      const ids = visibles.map((c) => c.id).filter((q) => q !== id);
      const destino = bajo?.closest<HTMLElement>('[data-carta]');
      let i = destino ? ids.indexOf(destino.dataset.carta!) : ids.length;
      if (destino && i < 0) return;
      if (destino) {
        const r = destino.getBoundingClientRect();
        if (x > r.left + r.width / 2) i++;
      }
      ids.splice(i, 0, id);
      reordenar(ids);
    }
  }

  // ---------- Textos ----------
  const estado = !miTurno ? `Juega ${nombreDe(juego.turno)}`
    : puedoRobar ? (descarteBloqueado ? 'Te toca: toma una carta del mazo' : 'Te toca: toma una carta del mazo o del descarte')
    : juego.bajeEsteTurno ? 'Te bajaste. Descarta una carta para terminar'
    : yoJugador.bajado ? 'Agrega cartas a los grupos de la mesa o descarta una'
    : figuraLista && !vueltaBloqueada ? 'Tienes la figura: puedes bajarte'
    : 'Elige una carta para descartar';

  const i0 = juego.jugadores.findIndex((j) => j.id === yo);
  const rivales = [...juego.jugadores.slice(i0 + 1), ...juego.jugadores.slice(0, i0)];

  const gruposDe = (id: string) => {
    const lista = juego.grupos.filter((g) => g.dueno === id);
    return lista.length > 0 && (
      <div className="grupos">
        {lista.map((g) => (
          <GrupoMesa key={g.id} grupo={g} lados={puedoAgregar && una ? ladosPosibles(g, una) : []} agregar={(l) => agregar(una!.id, g, l)} />
        ))}
      </div>
    );
  };

  return (
    <main className="mesa">
      <header className="barra">
        <h1>{nombreFigura(figura)}</h1>
        <span>Ronda {juego.ronda + 1} de {juego.rondas.length}</span>
        <button className="boton chico" onClick={() => setPanel('puntajes')}>Puntajes</button>
        <button className="boton chico" onClick={() => setPanel('salir')}>Salir</button>
      </header>

      <section className="rivales" aria-label="Jugadores">
        {rivales.map((j) => {
          const miembro = sala.miembros.find((m) => m.id === j.id);
          return (
            <article key={j.id} data-zona={`jugador:${j.id}`} className={`rival ${j.id === juego.turno ? 'activo' : ''} ${j.abandono ? 'fuera' : ''}`}>
              <Avatar id={j.id} nombre={j.nombre} foto={miembro?.foto} />
              <header>
                <h2>{j.nombre}{miembro?.bot && <small> bot</small>}</h2>
                <small>{j.abandono ? 'Se fue' : !miembro?.conectado ? 'Sin conexión' : `${j.puntos} puntos`}</small>
              </header>
              {!j.abandono && (
                <div className="mano-rival" aria-label={`${j.dorsos.length} cartas en la mano`}>
                  <span>{j.dorsos.map((d, i) => <Reverso key={i} color={colores[d]} />)}</span>
                  <b>{j.dorsos.length}</b>
                </div>
              )}
              {gruposDe(j.id)}
              <Sticker jugador={j.id} nombre={j.nombre} />
            </article>
          );
        })}
      </section>

      <section className="centro" aria-label="Mazo y descarte">
        <Monton titulo="Mazo" zona="mazo" activo={puedoRobar} cantidad={juego.mazo.cantidad} usar={() => enviar({ t: 'robar', de: 'mazo' })}>
          {juego.mazo.dorso !== null && <Reverso color={colores[juego.mazo.dorso]} />}
        </Monton>
        <Monton titulo="Descarte" zona="descarte" activo={(puedoRobar && !descarteBloqueado) || (puedoJugar && !!una)} cantidad={juego.descarte.cantidad}
          usar={() => (puedoJugar && una ? descartar(una.id) : enviar({ t: 'robar', de: 'descarte' }))}>
          {juego.descarte.tope && <ImagenCarta carta={juego.descarte.tope} />}
        </Monton>
        <ol className="relato" aria-live="polite">
          {sala.eventos.slice(-3).map((e) => <li key={e.n}>{relatar(e, nombreDe, yo)}</li>)}
        </ol>
      </section>

      <section className={`mi-lado ${miTurno ? 'activo' : ''}`} aria-label="Tus cartas">
        <div className="estado">
          <p className="con-avatar" role="status"><Avatar id={yo} nombre={yoJugador.nombre} foto={sala.miembros.find((m) => m.id === yo)?.foto} />{estado}</p>
          <small>{yoJugador.puntos} puntos</small>
          <BotonStickers />
          <Sticker jugador={yo} nombre="Tú" />
        </div>
        {gruposDe(yo)}
        {!yoJugador.bajado && (
          <div className="huecos">
            {figura.map((t, i) => {
              const armado = armados[i];
              const completo = preparadas[i].length === TAMANO[t];
              const cartas = armado?.cartas ?? preparadas[i].map((id) => porId.get(id)!);
              const comodinMovible = armado && t === 'E' && (esComodin(cartas[0]) || esComodin(cartas.at(-1)!));
              return (
                <div key={i} data-zona={`hueco:${i}`} className={`hueco ${armado ? 'listo' : completo ? 'malo' : ''}`}>
                  <button className="hueco-titulo" disabled={!seleccion.length} onClick={() => ponerEnHueco(i, seleccion)}>
                    {TITULO[t]} <small>{armado ? 'listo' : completo ? 'no calza' : `${preparadas[i].length} de ${TAMANO[t]}`}</small>
                  </button>
                  <div className="tira">
                    {cartas.map((c) => (
                      <button key={c.id} {...manejadores(c.id)} aria-label={`Devolver ${nombreCarta(c)} a la mano`}
                        onClick={() => !toque.current?.activo && sacarDeHueco(c.id)}><ImagenCarta carta={c} /></button>
                    ))}
                    {Array.from({ length: Math.min(4, TAMANO[t]) - Math.min(4, cartas.length) }, (_, k) => <i key={k} />)}
                  </div>
                  {comodinMovible && (
                    <button className="boton chico" onClick={() => {
                      const ids = cartas.map((c) => c.id);
                      const comodin = cartas.find(esComodin)!.id;
                      const resto = ids.filter((id) => id !== comodin);
                      setHuecos(preparadas.map((h, k) => (k !== i ? h : ids[0] === comodin ? [...resto, comodin] : [comodin, ...resto])));
                    }}>Comodín al {esComodin(cartas[0]) ? 'final' : 'inicio'}</button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="mano" data-zona="mano">
          {visibles.map((c) => (
            <button key={c.id} data-carta={c.id} {...manejadores(c.id)} aria-pressed={seleccion.includes(c.id)}
              className={`${seleccion.includes(c.id) ? 'elegida' : ''} ${c.id === nueva ? 'nueva' : ''} ${arrastre?.id === c.id ? 'movida' : ''}`}
              onClick={() => !toque.current?.activo && alternar(c.id)}>
              <ImagenCarta carta={c} />
            </button>
          ))}
        </div>

        <div className="acciones">
          <button className="boton chico" onClick={() => ordenarPor((c) => (c.valor || 99) * 4 + 'PCTD'.indexOf(c.palo ?? 'P'))}>Ordenar por número</button>
          <button className="boton chico" onClick={() => ordenarPor((c) => (c.palo ? 'PCTD'.indexOf(c.palo) : 9) * 20 + c.valor)}>Ordenar por pinta</button>
          <span />
          {!yoJugador.bajado && (
            <button className={`boton ${figuraLista ? 'principal' : ''}`} disabled={!puedoJugar || !figuraLista || vueltaBloqueada}
              title={vueltaBloqueada ? 'No se puede bajar en la primera vuelta' : undefined}
              onClick={() => enviar({ t: 'bajar', grupos: armados.map((a) => a!.cartas.map((c) => c.id)) })}>Bajarme</button>
          )}
          <button className="boton principal" disabled={!puedoJugar || !una} onClick={() => descartar(una!.id)}>Descartar</button>
        </div>
      </section>

      {arrastre && porId.has(arrastre.id) && (
        <div className="fantasma" style={{ transform: `translate(${arrastre.x}px, ${arrastre.y}px)` }}><ImagenCarta carta={porId.get(arrastre.id)!} /></div>
      )}
      {(juego.fase === 'finRonda' || juego.fase === 'fin') && <Resumen sala={sala} juego={juego} />}
      {panel === 'puntajes' && <Puntajes juego={juego} yo={yo} cerrar={() => setPanel(null)} />}
      {panel === 'salir' && (
        <Dialogo cerrar={() => setPanel(null)}>
          <h2>¿Salir de la partida?</h2>
          <p>No podrás volver a entrar y perderás la partida.</p>
          <div className="dialogo-botones">
            <button className="boton" onClick={() => setPanel(null)}>Seguir jugando</button>
            <button className="boton peligro" onClick={() => { history.replaceState(null, '', '/'); enviar({ t: 'salir' }); }}>Salir</button>
          </div>
        </Dialogo>
      )}
    </main>
  );
}

export function Dialogo({ cerrar, children }: { cerrar?: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  // antes de quitarlo de la página: así el foco vuelve al botón que lo abrió
  useLayoutEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog ref={ref} className="panel" onCancel={(e) => { e.preventDefault(); cerrar?.(); }}
      onClick={(e) => e.target === e.currentTarget && cerrar?.()}>
      <div className="dialogo-cuerpo">{children}</div>
    </dialog>
  );
}

function Monton({ titulo, zona, activo, cantidad, usar, children }: {
  titulo: string; zona: string; activo: boolean; cantidad: number; usar: () => void; children: ReactNode;
}) {
  return (
    <button className={`monton ${activo ? 'activo' : ''}`} data-zona={zona} disabled={!activo} onClick={usar}>
      <span className="pila">{children}</span>
      {titulo} <small>{cantidad}</small>
    </button>
  );
}

function GrupoMesa({ grupo, lados, agregar }: { grupo: Grupo; lados: Lado[]; agregar: (l: Lado) => void }) {
  const boton = (l: Lado) => lados.includes(l) && (
    <button className="agregar" onClick={() => agregar(l)} aria-label={grupo.tipo === 'T' ? 'Agregar al trío' : `Agregar al ${l === 'fin' ? 'final' : 'inicio'} de la escala`}>+</button>
  );
  return (
    <div className="grupo" data-zona={`grupo:${grupo.id}`}>
      {boton('inicio')}
      <div className="tira">{grupo.cartas.map((c) => <span key={c.id}><ImagenCarta carta={c} /></span>)}</div>
      {boton('fin')}
    </div>
  );
}

function relatar(e: Evento, nombre: (id: string) => string, yo: string) {
  const mio = e.jugador === yo;
  const q = nombre(e.jugador);
  switch (e.tipo) {
    case 'inicioRonda': return mio ? 'Tú empiezas la ronda' : `${q} empieza la ronda`;
    case 'robar': {
      const extra = e.rebarajado ? '. Se barajó el descarte' : '';
      return `${q} ${mio ? 'tomaste' : 'tomó'} ${e.carta ? `${nombreCarta(e.carta)} del descarte` : 'del mazo'}${extra}`;
    }
    case 'bajar': return mio ? 'Te bajaste' : `${q} se bajó`;
    case 'agregar': return `${q} ${mio ? 'agregaste' : 'agregó'} ${nombreCarta(e.carta)}`;
    case 'descartar': return `${q} ${mio ? 'descartaste' : 'descartó'} ${nombreCarta(e.carta)}`;
    case 'ganaRonda': return `${q} ${mio ? 'ganaste' : 'ganó'} la ronda`;
    case 'rondaTrabada': return 'Ronda trabada: nadie podía cerrarla';
    case 'abandona': return `${q} salió de la partida`;
  }
}
