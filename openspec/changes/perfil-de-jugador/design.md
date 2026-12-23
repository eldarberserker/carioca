# Design

## Context

El cambio `ingreso-con-google` deja listos el validador de sesiones y la relación entre cuenta y jugador. El WebSocket admite 8 KiB por mensaje, insuficiente para una foto. La vista `ranking` se crea en `0001_carioca.sql`. No hay ningún espacio de Supabase Storage en uso.

## Goals / Non-Goals

**Goals:**
- Que ninguna imagen llegue a otros jugadores sin pasar por el servidor.
- Que la foto no complique ni demore la partida.

**Non-Goals:**
- Procesar imágenes en el servidor o agregar una librería para hacerlo.
- Permitir subidas directas del navegador a Storage.

## Decisions

### Rutas HTTP para el perfil
- `GET /api/perfil`: datos actuales, o los propuestos si falta confirmar.
- `PUT /api/perfil`: nombre, y si se usa la foto de Google.
- `PUT /api/perfil/foto` y `DELETE /api/perfil/foto`: cuerpo binario o vacío.

Todas exigen el token en `Authorization`, validado igual que en `hola`. Al no usar cookies, otra página no puede actuar en nombre de la persona. El servidor corta la lectura al superar 200 KB.

Alternativa: subir directo a Storage con políticas para `authenticated`. Se descarta porque el contenido no se revisaría y habría que abrir permisos que hoy están cerrados.

### La web prepara la imagen
Recorta a 256 × 256 con `canvas` y la exporta en WebP, o en JPG si el navegador no puede. De paso elimina los metadatos, como la ubicación. El servidor no confía en ello: revisa el tamaño y los primeros bytes. SVG queda fuera porque puede contener código.

### Confirmación antes de publicar
La columna `perfil_confirmado` parte en falso. Mientras tanto, la foto de Google solo se muestra en el navegador de su dueño, sin copiarla. Las cuentas creadas con el cambio anterior también pasan por esta confirmación una vez.

El servidor rechaza crear y unirse a salas con una cuenta sin confirmar; no basta con que la web lo impida. Quien no quiera confirmar puede cerrar sesión y jugar como invitado.

### Descarga de la foto de Google
La dirección viene de datos que el usuario puede modificar. Para que el servidor no sirva de puente hacia otras direcciones, solo acepta `https` y dominios `googleusercontent.com`, sin redirecciones, con 5 segundos de espera y las mismas revisiones que una foto subida.

### Almacenamiento
Un espacio `fotos`, público para lectura por dirección, sin políticas que permitan listar o escribir, y con el límite de tamaño y los tipos también configurados ahí. Cada subida usa un nombre al azar: evita ver una versión anterior en caché y no revela el id del jugador.

El orden es subir la nueva, actualizar la fila y borrar la anterior. Si algo falla en medio, queda como máximo un archivo sin uso.

Alternativa: direcciones firmadas. Vencen durante partidas largas y agregan complejidad para imágenes que de todos modos ven los demás.

### Datos
`0003_perfil.sql` agrega `foto` y `perfil_confirmado` a `jugadores`, crea el espacio `fotos` y rehace la vista `ranking` con la foto, repitiendo sus permisos.

### Foto en la sala
Cada miembro de `VistaSala` lleva `foto`, con la dirección o `null`. No va en la vista del juego, porque no es parte de las reglas. Quien abandona deja de ser miembro y se muestra con su inicial.

### Un solo componente
Un componente `Avatar` decide entre foto e inicial en todas las pantallas. El color del círculo se calcula a partir del id, y se usa solo como adorno. Si la imagen falla, cambia a la inicial.

## Risks / Trade-offs

- [Alguien sube una foto ofensiva] → Se puede borrar desde Supabase. La moderación queda fuera de alcance.
- [Quien conserva la dirección de una foto puede verla mientras exista] → Al reemplazarla o quitarla se borra el archivo; una copia puede seguir un tiempo en caché.
- [Volver a ejecutar solo `0001` rehace la vista sin la foto] → Documentar que las migraciones se ejecutan completas y en orden, y probar esa repetición.
- [Más elementos en una mesa de 8] → Fotos pequeñas en pantallas angostas y revisión visual con la mesa llena.

## Migration Plan

1. Implementar y archivar `ingreso-con-google`.
2. Ejecutar `0003_perfil.sql`.
3. Publicar el servidor y la web.

Para volver atrás basta publicar la versión anterior: las columnas nuevas no le afectan.
