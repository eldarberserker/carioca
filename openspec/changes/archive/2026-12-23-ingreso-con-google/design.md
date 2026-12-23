# Design

## Context

Hoy `hola` lleva el nombre y, si existen, el id y la clave del invitado. El servidor compara el hash de la clave en `identificar` (`server/index.ts`). La web guarda esa identidad en `localStorage` y se conecta sola si existe. Las tablas están cerradas para los roles públicos: solo el servidor accede a ellas.

El proyecto de Supabase tiene activo también el registro con correo, así que cualquiera puede obtener una sesión válida sin pasar por Google.

## Goals / Non-Goals

**Goals:**
- Que el servidor siga siendo la única autoridad sobre quién es cada jugador.
- Que el juego sin Supabase no cambie ni descargue código de autenticación.

**Non-Goals:**
- Consultar tablas desde el navegador o agregar políticas para `authenticated`.
- Fusionar jugadores.

## Decisions

### La web recibe la configuración desde el servidor
`GET /api/config` devuelve la dirección y la llave pública, o nada si falta alguna de las tres variables. La web carga `@supabase/supabase-js` de forma diferida, solo si hay configuración.

Alternativa: variables `VITE_`. Se descarta porque quedarían fijas al compilar, y la imagen de Docker se compila sin ellas.

El servidor rechaza como llave pública las que empiezan con `sb_secret_` o cuyo JWT tiene el rol `service_role`.

### El token viaja en `hola`
`hola` acepta `acceso` (token de Supabase) y `heredar` (sí o no). El token cabe en el límite de 8 KiB. No va en la dirección del WebSocket, porque quedaría en los registros del proxy. En cada reconexión la web pide a la librería un token vigente.

### Validación con `getClaims`
Comprueba la firma con las llaves públicas del proyecto, que quedan en caché, y consulta a Supabase solo si el proyecto usa firma simétrica. Además se exige:
- `role` igual a `authenticated` y `sub` con formato UUID;
- `google` en `app_metadata.providers`, que el usuario no puede modificar.

`user_metadata` sí es modificable por el usuario: el nombre se trata como texto no confiable y pasa por `limpiarNombre`. Si queda vacío se usa "Jugador".

Alternativa: `getUser` en cada conexión. Detecta antes una sesión revocada, pero suma una consulta y una dependencia externa a cada reconexión.

### Errores distintos para sesión no válida y falla temporal
Sesión no válida: el servidor cierra con el código 4003 y la web cierra la sesión local. Falla temporal: cierra con 1011 y la web reintenta con las esperas actuales, sin perder la sesión.

### Herencia en dos pasos
Si la cuenta no tiene jugador, el invitado presentado es válido y tiene partidas, el servidor responde `heredar` con su nombre y cantidad de partidas, sin identificar la conexión. La web pregunta y repite `hola` con la respuesta.

La vinculación es una sola actualización condicionada a que la fila siga sin `usuario_id` y con el mismo `token_hash`. Al vincular, `token_hash` queda en `null`, y un invitado con `usuario_id` nunca se acepta por clave. También se borra la sesión en memoria del invitado, que se consulta antes que la base.

Si dos ingresos crean el jugador a la vez, la restricción única de `usuario_id` rechaza uno, que vuelve a leer el ya creado.

### Migración
`0002_cuentas.sql` quita `not null` de `token_hash`. `usuario_id` ya existe y es única. Es repetible.

### Identidad en el navegador
Con una cuenta activa se borra `carioca.invitado`; la sesión la guarda la librería de Supabase. Cerrar sesión usa el alcance `local`, cierra el WebSocket y limpia el nombre.

El retorno de Google es siempre la raíz del sitio, para permitir una sola dirección por ambiente. El código de invitación se guarda en `sessionStorage` durante el viaje.

### Pruebas sin Supabase
`identificar` pasa a un módulo propio que recibe los datos y el validador. Las pruebas usan los datos en memoria y un validador falso; el ingreso real se comprueba a mano.

## Risks / Trade-offs

- [Una sesión revocada sirve hasta que vence su token, una hora como máximo por defecto] → Aceptado: no protege datos sensibles y evita depender de Supabase en cada reconexión.
- [En un equipo compartido alguien hereda partidas ajenas] → La pregunta muestra el nombre del invitado. No se puede deshacer desde el juego.
- [Falta la dirección de retorno en Supabase y el ingreso termina en otro sitio] → Documentar el paso en el README y probarlo antes de publicar.
- [El ingreso queda activo antes de ejecutar la migración] → Heredar fallaría al vaciar la clave. La migración va primero.

## Migration Plan

1. Ejecutar `0002_cuentas.sql`.
2. Agregar las direcciones de retorno en Supabase.
3. Definir las tres variables y publicar el servidor.

Para volver atrás, quitar `SUPABASE_PUBLISHABLE_KEY` oculta el ingreso. Los jugadores ya vinculados conservan su historial, pero solo pueden usarse con el ingreso activo.
