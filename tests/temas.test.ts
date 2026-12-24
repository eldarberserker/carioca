import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { abrirTemas, leerTemas } from '../server/temas.ts';
import { archivoDe, crearBarajas } from '../shared/reglas.ts';
import { COLORES, TEMA_POR_DEFECTO } from '../shared/tipos.ts';

const raiz = mkdtempSync(join(tmpdir(), 'temas-'));
test.after(() => rmSync(raiz, { recursive: true }));

let n = 0;
function carpetaCon(temas: Record<string, { json?: string; sin?: string }>) {
  const carpeta = join(raiz, String(n++));
  mkdirSync(carpeta);
  for (const [id, t] of Object.entries(temas)) agregar(carpeta, id, t);
  return carpeta;
}
function agregar(carpeta: string, id: string, { json, sin }: { json?: string; sin?: string } = {}) {
  mkdirSync(join(carpeta, id));
  for (const c of crearBarajas(1)) if (archivoDe(c) !== sin) writeFileSync(join(carpeta, id, `${archivoDe(c)}.svg`), '<svg/>');
  if (json !== undefined) writeFileSync(join(carpeta, id, 'tema.json'), json);
}

test('nombre: el de tema.json o, si no sirve, el de la carpeta', () => {
  const carpeta = carpetaCon({
    gatos: { json: '{"nombre":"Gatos con corona"}' }, 'piratas-del-sur': {}, roto: { json: '{nombre' }, vacio: { json: '{"nombre":"  "}' }, nulo: { json: 'null' },
  });
  assert.deepEqual(leerTemas(carpeta, () => assert.fail()).map((t) => t.nombre), ['Gatos con corona', 'Nulo', 'Piratas del sur', 'Roto', 'Vacio']);
});

test('orden: primero el tema por defecto', () => {
  const carpeta = carpetaCon({ abejas: {}, [TEMA_POR_DEFECTO]: {}, zorros: {} });
  assert.deepEqual(leerTemas(carpeta, () => {}).map((t) => t.id), [TEMA_POR_DEFECTO, 'abejas', 'zorros']);
});

test('una carpeta incompleta o con nombre no válido se avisa y no se ofrece', () => {
  const carpeta = carpetaCon({ bueno: {}, incompleto: { sin: 'P13' }, 'Mis Gatos': {} });
  writeFileSync(join(carpeta, 'leeme.txt'), 'no es un tema');
  const avisos: Record<string, string> = {};
  assert.deepEqual(leerTemas(carpeta, (id, p) => (avisos[id] = p)).map((t) => t.id), ['bueno']);
  assert.deepEqual(Object.keys(avisos).sort(), ['Mis Gatos', 'incompleto']);
  assert.equal(avisos.incompleto, 'falta P13.svg');
  assert.match(avisos['Mis Gatos'], /minúsculas/);
});

test('en vivo aparece una carpeta nueva y cada aviso sale una vez; en producción la lista es fija', (t) => {
  const avisos = t.mock.method(console, 'warn', () => {}).mock;
  const carpeta = carpetaCon({ [TEMA_POR_DEFECTO]: {}, malo: { sin: 'C1' } });
  const vivo = abrirTemas(carpeta, true), fijo = abrirTemas(carpeta, false);
  assert.equal(avisos.callCount(), 2);
  agregar(carpeta, 'nuevo');
  assert.deepEqual(vivo().map((x) => x.id), [TEMA_POR_DEFECTO, 'nuevo']);
  vivo();
  assert.equal(avisos.callCount(), 2);
  assert.deepEqual(fijo().map((x) => x.id), [TEMA_POR_DEFECTO]);
});

test('sin carpeta no hay temas', () => assert.deepEqual(leerTemas(join(raiz, 'nada'), () => {}), []));

test('los cuatro temas incluidos están completos y en orden', () => {
  const temas = leerTemas('public/temas', (id, p) => assert.fail(`${id}: ${p}`)).map((t) => t.nombre);
  const incluidos = ['El señor de los anillos', 'Cyberpunk', 'Gatos', 'Tradicional'];
  assert.equal(temas[0], incluidos[0]);
  assert.deepEqual(temas.filter((t) => incluidos.includes(t)), incluidos); // puede haber otros agregados a mano
});

test('reversos: cada color tiene su imagen', () => {
  for (const color of Object.keys(COLORES)) assert.ok(existsSync(new URL(`../public/reversos/${color}.svg`, import.meta.url)), color);
});
