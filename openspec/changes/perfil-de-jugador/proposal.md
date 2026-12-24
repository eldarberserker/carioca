# Proposal

## Why

En la mesa los jugadores solo se distinguen por su nombre. Con cuentas de Google ya es posible que cada persona tenga un perfil propio, con un nombre y una foto que el resto reconozca mientras juega.

Depende del cambio `ingreso-con-google`, que debe implementarse y archivarse antes.

## What Changes

- Se agrega una página de perfil para quienes entran con Google, donde pueden cambiar su nombre y su foto.
- En el primer ingreso se propone el nombre y la foto de Google. Nada de eso se muestra a otros hasta que la persona lo confirma.
- Se puede subir una foto JPG, PNG o WebP, que la web recorta y achica, o quitarla.
- La foto se ve en la mesa, la sala de espera y el ranking. Invitados, bots y cuentas sin foto muestran un círculo con su inicial.
- El perfil solo se puede cambiar fuera de una sala.

Fuera de alcance: perfil para invitados, moderación o denuncia de fotos, estadísticas en el perfil y borrar la cuenta.

## Capabilities

### New Capabilities

- `perfil-de-jugador`: confirmación, nombre y foto del jugador con cuenta, y las reglas para aceptar y guardar una foto.

### Modified Capabilities

- `interfaz-web`: página de perfil, y foto o inicial de cada jugador.
- `ranking-y-persistencia`: el ranking incluye la foto.

## Impact

- Servidor: rutas HTTP del perfil, almacenamiento de fotos y foto en la vista de la sala y en el ranking.
- Web: página de perfil, y fotos en la mesa, la sala de espera y el ranking.
- Base de datos: columnas nuevas en `jugadores` y vista `ranking` actualizada.
- Supabase Storage: un espacio público de lectura para las fotos, que se empieza a usar con este cambio.
