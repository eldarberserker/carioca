# Proposal

## Why

La identidad de un jugador vive en un solo navegador: al cambiar de equipo o borrar sus datos pierde su nombre y su historial. Google ya está activo en Supabase, y la tabla `jugadores` tiene reservada una columna para vincular la cuenta.

## What Changes

- Se agrega el ingreso opcional con Google desde la pantalla de inicio. Jugar como invitado sigue igual.
- La cuenta conserva el nombre y el historial en cualquier equipo.
- La primera vez, si el invitado de ese navegador tiene partidas guardadas, se pregunta si la cuenta las hereda. Si la cuenta ya tiene jugador, se usa ese y lo jugado como invitado queda aparte.
- Un invitado heredado deja de ser accesible con su clave anterior.
- Al cerrar sesión, el navegador empieza con un invitado nuevo.
- Entrar y salir de la cuenta solo es posible desde el inicio, fuera de una sala.
- Sin Supabase configurado no se ofrece el ingreso y el juego funciona como hoy.

Fuera de alcance: página de perfil y foto (cambio `perfil-de-jugador`), otros proveedores, sumar historiales de dos jugadores y borrar la cuenta desde el juego.

## Capabilities

### New Capabilities

- `cuentas`: ingreso opcional con Google, validación de la cuenta, herencia del invitado y cierre de sesión.

### Modified Capabilities

- `identidad-y-conexion`: la clave de un invitado deja de servir cuando una cuenta lo hereda, y la conexión única por jugador se extiende a otros equipos.
- `interfaz-web`: el inicio ofrece entrar con Google y muestra la cuenta activa.

## Impact

- Servidor: identificación de la conexión, acceso a datos y una ruta HTTP con la configuración pública.
- Web: conexión, pantalla de inicio y carga de la librería de autenticación, que ya viene con `@supabase/supabase-js`.
- Mensajes WebSocket: `hola` acepta una cuenta y se agrega la pregunta de herencia.
- Base de datos: migración nueva que permite jugadores sin clave de invitado.
- Configuración: `SUPABASE_PUBLISHABLE_KEY` pasa a usarse. `SUPABASE_SECRET_KEY`, hoy vacía en el equipo de desarrollo, es necesaria para ofrecer el ingreso.
- Supabase: las direcciones de desarrollo y producción deben estar permitidas como retorno.
