// Ejecuta las migraciones en un Postgres embebido con los roles que trae Supabase.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';

test('migración, guardado y ranking', async () => {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users (id uuid primary key);
    create schema storage; create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);`);
  const carpeta = new URL('../supabase/migrations/', import.meta.url);
  const sql = readdirSync(carpeta).sort().map((f) => readFileSync(new URL(f, carpeta), 'utf8')).join('\n');
  await db.exec(sql);
  await db.exec(sql); // se pueden repetir
  const [a, b, p] = [1, 2, 3].map((n) => `00000000-0000-4000-8000-00000000000${n}`);
  await db.exec('set role service_role');
  await db.query(`insert into public.jugadores (id, nombre, token_hash) values ($1, 'Ana', 'x'), ($2, 'Beto', 'y')`, [a, b]);
  const partida = {
    id: p, codigo: 'ABCDE', config: {}, empezada_en: new Date().toISOString(),
    jugadores: [
      { jugador_id: a, asiento: 0, puntos: 15, rondas_ganadas: 1, gano: true, abandono: false },
      { jugador_id: b, asiento: 1, puntos: 80, rondas_ganadas: 0, gano: false, abandono: false },
    ],
    rondas: [{ numero: 1, figura: 'TT', ganador_id: a, puntos: { [a]: 0, [b]: 80 } }],
  };
  for (let i = 0; i < 2; i++) await db.query('select public.guardar_partida($1)', [partida]);
  const { rows } = await db.query('select nombre, ganadas, jugadas from public.ranking order by ganadas desc');
  assert.deepEqual(rows, [
    { nombre: 'Ana', ganadas: 1, jugadas: 1 },
    { nombre: 'Beto', ganadas: 0, jugadas: 1 },
  ]);

  // cuentas: un jugador por cuenta y sin clave de invitado
  await db.exec('reset role');
  await db.query('insert into auth.users (id) values ($1)', [p]);
  await db.exec('set role service_role');
  await db.query(`update public.jugadores set usuario_id = $1, token_hash = null, foto = 'a.webp', perfil_confirmado = true where id = $2`, [p, a]);
  await assert.rejects(db.query('update public.jugadores set usuario_id = $1 where id = $2', [p, b]), /unique/);
  await db.exec('reset role');
  await db.exec(sql); // repetir con datos los conserva
  assert.deepEqual((await db.query('select nombre, token_hash, usuario_id from public.jugadores order by nombre')).rows, [
    { nombre: 'Ana', token_hash: null, usuario_id: p },
    { nombre: 'Beto', token_hash: 'y', usuario_id: null },
  ]);
  await db.exec('set role service_role');
  assert.deepEqual((await db.query('select nombre, foto, ganadas from public.ranking order by nombre')).rows, [
    { nombre: 'Ana', foto: 'a.webp', ganadas: 1 }, { nombre: 'Beto', foto: null, ganadas: 0 },
  ]);
  assert.deepEqual((await db.query('select perfil_confirmado as c from public.jugadores order by nombre')).rows, [{ c: true }, { c: false }]);
  await db.exec('reset role');
  assert.deepEqual((await db.query('select id, public from storage.buckets')).rows, [{ id: 'fotos', public: true }]);
  await db.exec('set role anon');
  await assert.rejects(db.query('select * from public.jugadores'), /permission denied/);
  await assert.rejects(db.query('select * from public.ranking'), /permission denied/);
  await assert.rejects(db.query('select public.guardar_partida($1)', [partida]), /permission denied/);
  await db.close();
});
