-- Carioca: ingreso opcional con Google.
-- Ejecutar completo en Supabase → SQL Editor, después de 0001_carioca.sql. Se puede volver a ejecutar sin perder datos.

-- Un jugador con cuenta (usuario_id) no usa clave de invitado:
-- al heredar un invitado su clave se borra para que deje de servir.
alter table public.jugadores alter column token_hash drop not null;
