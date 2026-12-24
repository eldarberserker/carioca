// Página de perfil: nombre y foto de quienes entran con Google.
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Perfil as Datos } from '../shared/tipos.ts';
import { Avatar } from './Avatar.tsx';
import { cerrarSesion, mostrarError, perfilGuardado, useConexion } from './conexion.ts';
import { pedirPerfil } from './cuenta.ts';

const LADO = 256;

/** Recorta al centro, achica y vuelve a codificar: de paso elimina los metadatos, como la ubicación. */
async function prepararFoto(archivo: File): Promise<Blob> {
  const img = await createImageBitmap(archivo);
  const lado = Math.min(img.width, img.height);
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = LADO;
  const c = lienzo.getContext('2d')!;
  c.fillStyle = '#fff';
  c.fillRect(0, 0, LADO, LADO);
  c.imageSmoothingQuality = 'high';
  c.drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, LADO, LADO);
  img.close();
  const exportar = (tipo: string) => new Promise<Blob | null>((ok) => lienzo.toBlob(ok, tipo, 0.85));
  const webp = await exportar('image/webp');
  // algunos navegadores no escriben WebP y entregan PNG
  const foto = webp?.type === 'image/webp' ? webp : await exportar('image/jpeg');
  if (!foto) throw new Error('Sin imagen');
  return foto;
}

type Foto = { de: 'actual' | 'google'; url: string | null } | { de: 'nueva'; url: string; archivo: Blob };

export function Perfil({ volver }: { volver: () => void }) {
  const { id, porConfirmar } = useConexion();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [falla, setFalla] = useState(false);
  const [intento, setIntento] = useState(0);
  const [nombre, setNombre] = useState('');
  const [foto, setFoto] = useState<Foto>({ de: 'actual', url: null });
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    let vigente = true;
    setFalla(false);
    pedirPerfil('GET').then((d) => {
      if (!vigente) return;
      setDatos(d);
      setNombre(d.nombre);
      setFoto(d.porConfirmar && d.fotoDeGoogle ? { de: 'google', url: d.fotoDeGoogle } : { de: 'actual', url: d.foto });
    }).catch(() => vigente && setFalla(true));
    return () => { vigente = false; };
  }, [intento]);

  // libera la vista previa al cambiarla o salir
  useEffect(() => () => { if (foto.de === 'nueva') URL.revokeObjectURL(foto.url); }, [foto]);

  async function elegir(archivo: File | undefined) {
    if (!archivo) return;
    try {
      const lista = await prepararFoto(archivo);
      setFoto({ de: 'nueva', url: URL.createObjectURL(lista), archivo: lista });
    } catch {
      mostrarError('No se pudo leer esa imagen. Prueba con una foto JPG, PNG o WebP.');
    }
  }

  async function guardar(e: FormEvent) {
    e.preventDefault();
    if (!nombre.trim()) {
      mostrarError('Escribe un nombre.');
      return document.getElementById('nombre-perfil')?.focus();
    }
    setOcupado(true);
    let guardado: Datos;
    try {
      guardado = await pedirPerfil('PUT', '', JSON.stringify({ nombre, fotoDeGoogle: foto.de === 'google' }));
    } catch (e) {
      setOcupado(false);
      return mostrarError((e as Error).message);
    }
    try {
      if (foto.de === 'nueva') guardado = await pedirPerfil('PUT', '/foto', foto.archivo);
      else if (!foto.url && guardado.foto) guardado = await pedirPerfil('DELETE', '/foto');
      if (guardado.aviso) mostrarError(guardado.aviso);
    } catch (e) {
      mostrarError(`Se guardó tu nombre, pero no la foto. ${(e as Error).message}`);
    }
    perfilGuardado(guardado);
    volver();
  }

  const nuevo = datos?.porConfirmar;
  return (
    <main className="perfil">
      {datos && !nuevo && <button className="boton texto" onClick={volver}>← Volver</button>}
      <h1>{nuevo ? 'Así te verán los demás' : 'Tu perfil'}</h1>
      {falla ? (
        <div className="panel">
          <p>No se pudo cargar tu perfil.</p>
          <button className="boton principal" onClick={() => setIntento(intento + 1)}>Reintentar</button>
          {porConfirmar
            ? <button className="boton texto" onClick={cerrarSesion}>Cerrar sesión y jugar como invitado</button>
            : <button className="boton texto" onClick={volver}>Volver</button>}
        </div>
      ) : !datos ? <p role="status">Cargando…</p> : (
        <form className="panel" onSubmit={guardar}>
          {nuevo && <p>Confirma tu nombre y tu foto. Puedes cambiarlos cuando quieras.</p>}
          <div className="elegir-foto">
            <Avatar id={id} nombre={nombre || '?'} foto={foto.url} />
            <div>
              <label className="boton chico">
                {foto.url ? 'Cambiar foto' : 'Elegir foto'}
                <input type="file" accept="image/jpeg,image/png,image/webp,image/*" disabled={ocupado}
                  onChange={(e) => { void elegir(e.target.files?.[0]); e.target.value = ''; }} />
              </label>
              {foto.url && <button type="button" className="boton chico" disabled={ocupado} onClick={() => setFoto({ de: 'actual', url: null })}>Quitar foto</button>}
              <p className="nota">{foto.url ? (foto.de === 'google' ? 'Es la foto de tu cuenta de Google.' : 'Se recorta al centro.') : 'Sin foto se muestra tu inicial.'}</p>
            </div>
          </div>
          <label className="campo">
            Tu nombre
            <input id="nombre-perfil" value={nombre} maxLength={20} autoComplete="nickname" onChange={(e) => setNombre(e.target.value)} />
          </label>
          <button className="boton principal ancho" disabled={ocupado}>{ocupado ? 'Guardando…' : nuevo ? 'Confirmar y seguir' : 'Guardar'}</button>
          {nuevo && <button type="button" className="boton texto" disabled={ocupado} onClick={cerrarSesion}>Cerrar sesión y jugar como invitado</button>}
        </form>
      )}
    </main>
  );
}
