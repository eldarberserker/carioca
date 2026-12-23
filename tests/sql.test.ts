// Ejecuta la migración en un Postgres embebido con los roles que trae Supabase.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';

test('migración, guardado y ranking', async () => {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users (id uuid primary key);`);
  const sql = readFileSync(new URL('../supabase/migrations/0001_carioca.sql', import.meta.url), 'utf8');
  await db.exec(sql);
  await db.exec(sql); // se puede repetir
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
  await db.exec('set role anon');
  await assert.rejects(db.query('select * from public.jugadores'), /permission denied/);
  await assert.rejects(db.query('select * from public.ranking'), /permission denied/);
  await assert.rejects(db.query('select public.guardar_partida($1)', [partida]), /permission denied/);
  await db.close();
});
