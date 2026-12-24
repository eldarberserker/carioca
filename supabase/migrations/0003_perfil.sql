-- Carioca: perfil de los jugadores con cuenta (nombre confirmado y foto).
-- Ejecutar completo en Supabase → SQL Editor, después de 0002_cuentas.sql. Se puede volver a ejecutar sin perder datos.
-- Si repites 0001_carioca.sql, repite también este: aquélla rehace la vista ranking sin la foto.

-- foto: nombre del archivo en el espacio "fotos"
alter table public.jugadores add column if not exists foto text;
alter table public.jugadores add column if not exists perfil_confirmado boolean not null default false;

-- Las fotos se leen por su dirección, que lleva un nombre al azar. Sin políticas, solo el servidor
-- (clave secreta) puede listar, subir o borrar.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 204800, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop view if exists public.ranking;
create view public.ranking with (security_invoker = true) as
select
  j.id as jugador_id,
  j.nombre,
  j.foto,
  (count(*) filter (where pj.gano))::int as ganadas,
  count(*)::int as jugadas
from public.jugadores j
join public.partida_jugadores pj on pj.jugador_id = j.id
group by j.id, j.nombre, j.foto;

revoke all on public.ranking from anon, authenticated;
grant select on public.ranking to service_role;
