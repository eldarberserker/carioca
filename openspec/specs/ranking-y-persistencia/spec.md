# ranking-y-persistencia Specification

## Purpose
Define qué partidas se guardan, cómo se calcula y consulta el ranking, y cómo se protege el acceso a los datos en Supabase.

## Requirements

### Requirement: Almacenamiento configurable
Con `SUPABASE_URL` y `SUPABASE_SECRET_KEY` definidas, el servidor SHALL guardar jugadores y partidas en Supabase. Sin alguna de ellas SHALL usar la memoria y avisar en el registro que los datos se pierden al reiniciar.

#### Scenario: Desarrollo sin Supabase
- **WHEN** el servidor arranca sin la llave secreta
- **THEN** el juego y el ranking funcionan con datos en memoria

### Requirement: Partidas que se guardan
El servidor SHALL guardar una partida al terminar si se cerró al menos una ronda y participaron al menos dos personas, incluidas las que abandonaron. MUST NOT guardar a los bots como jugadores; una ronda ganada por un bot SHALL quedar sin ganador registrado.

#### Scenario: Partida entre personas
- **WHEN** termina una partida de dos personas con rondas cerradas
- **THEN** se guardan los asientos, puntos, rondas ganadas, ganador, abandonos y el detalle de las rondas

#### Scenario: Una persona contra bots
- **WHEN** termina una partida de una persona contra bots
- **THEN** no se guarda ni suma al ranking

#### Scenario: Abandono antes de cerrar una ronda
- **WHEN** la partida termina por abandono sin rondas cerradas
- **THEN** no se guarda

#### Scenario: Sala cerrada sin terminar la partida
- **WHEN** la sala se cierra porque no quedan personas o nadie se conecta en 15 minutos
- **THEN** la partida en curso no se guarda

### Requirement: Guardado confiable
El guardado SHALL ser una sola transacción y repetirlo MUST NOT duplicar datos. Si falla, el servidor SHALL intentarlo hasta 4 veces con esperas crecientes, sin interrumpir la sala.

#### Scenario: Guardado repetido
- **WHEN** la misma partida se envía dos veces a la base de datos
- **THEN** queda registrada una sola vez

### Requirement: Ranking público
`GET /api/ranking` SHALL devolver hasta 50 jugadores con partidas guardadas, con sus partidas ganadas y jugadas, ordenados por más ganadas y, en un empate, por menos jugadas. El servidor SHALL poder reutilizar el resultado hasta 5 segundos.

#### Scenario: Orden del ranking
- **WHEN** dos jugadores tienen las mismas partidas ganadas
- **THEN** aparece primero quien jugó menos partidas

#### Scenario: Base de datos no disponible
- **WHEN** falla la lectura del ranking y no hay un resultado reciente
- **THEN** la respuesta es 503 con un mensaje, y el juego sigue disponible

### Requirement: Acceso restringido a los datos
Las tablas, la vista del ranking y la función de guardado MUST estar cerradas para los roles públicos de Supabase (`anon` y `authenticated`). Solo el servidor, con la llave secreta, SHALL acceder a ellas.

#### Scenario: Consulta con la llave pública
- **WHEN** alguien consulta los jugadores o el ranking con el rol `anon`
- **THEN** la base de datos deniega el permiso

### Requirement: Migración repetible
La migración SHALL poder ejecutarse más de una vez sin errores ni pérdida de datos.

#### Scenario: Segunda ejecución
- **WHEN** se ejecuta la migración sobre una base que ya la tiene
- **THEN** termina sin errores y conserva los datos
