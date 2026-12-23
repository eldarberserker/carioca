-- Carioca: jugadores, partidas y ranking.
-- Ejecutar completo en Supabase → SQL Editor. Se puede volver a ejecutar sin perder datos.

create table if not exists public.jugadores (
  id uuid primary key,
  nombre text not null check (char_length(nombre) between 1 and 20),
  -- SHA-256 de la clave que guarda el navegador del invitado
  token_hash text not null,
  -- reservado para vincular la cuenta de Google más adelante
  usuario_id uuid unique references auth.users (id) on delete set null,
  creado_en timestamptz not null default now(),
  visto_en timestamptz not null default now()
);

create table if not exists public.partidas (
  id uuid primary key,
  codigo text not null,
  config jsonb not null,
  empezada_en timestamptz not null,
  terminada_en timestamptz not null default now()
);

create table if not exists public.partida_jugadores (
  partida_id uuid not null references public.partidas (id) on delete cascade,
  jugador_id uuid not null references public.jugadores (id) on delete cascade,
  asiento smallint not null,
  puntos integer not null,
  rondas_ganadas smallint not null,
  gano boolean not null,
  abandono boolean not null,
  primary key (partida_id, jugador_id)
);
create index if not exists partida_jugadores_jugador on public.partida_jugadores (jugador_id);

create table if not exists public.rondas (
  partida_id uuid not null references public.partidas (id) on delete cascade,
  numero smallint not null,
  figura text not null,
  ganador_id uuid references public.jugadores (id) on delete set null,
  puntos jsonb not null,
  primary key (partida_id, numero)
);

-- Guarda una partida terminada en una sola transacción. Repetir la llamada no duplica nada.
create or replace function public.guardar_partida(p jsonb)
returns void
language plpgsql
set search_path = ''
as $$
begin
  insert into public.partidas (id, codigo, config, empezada_en)
  values ((p->>'id')::uuid, p->>'codigo', p->'config', (p->>'empezada_en')::timestamptz)
  on conflict (id) do nothing;
  if not found then return; end if;

  insert into public.partida_jugadores (partida_id, jugador_id, asiento, puntos, rondas_ganadas, gano, abandono)
  select (p->>'id')::uuid, j.jugador_id, j.asiento, j.puntos, j.rondas_ganadas, j.gano, j.abandono
  from jsonb_to_recordset(p->'jugadores') as j
    (jugador_id uuid, asiento smallint, puntos integer, rondas_ganadas smallint, gano boolean, abandono boolean);

  insert into public.rondas (partida_id, numero, figura, ganador_id, puntos)
  select (p->>'id')::uuid, r.numero, r.figura, r.ganador_id, r.puntos
  from jsonb_to_recordset(p->'rondas') as r (numero smallint, figura text, ganador_id uuid, puntos jsonb);
end;
$$;

-- Solo cuentan las partidas ganadas; los puntos valen dentro de cada partida.
drop view if exists public.ranking;
create view public.ranking with (security_invoker = true) as
select
  j.id as jugador_id,
  j.nombre,
  (count(*) filter (where pj.gano))::int as ganadas,
  count(*)::int as jugadas
from public.jugadores j
join public.partida_jugadores pj on pj.jugador_id = j.id
group by j.id, j.nombre;

-- Seguridad: solo el servidor del juego (clave secreta) entra a los datos.
alter table public.jugadores enable row level security;
alter table public.partidas enable row level security;
alter table public.partida_jugadores enable row level security;
alter table public.rondas enable row level security;

revoke all on public.jugadores, public.partidas, public.partida_jugadores, public.rondas, public.ranking from anon, authenticated;
revoke all on function public.guardar_partida(jsonb) from public, anon, authenticated;
grant select, insert, update on public.jugadores, public.partidas, public.partida_jugadores, public.rondas to service_role;
grant select on public.ranking to service_role;
grant execute on function public.guardar_partida(jsonb) to service_role;
