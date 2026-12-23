# Spec Delta

## ADDED Requirements

### Requirement: Página de perfil
Una persona con cuenta SHALL poder abrir su perfil desde el inicio, ver su nombre y su foto actuales, cambiarlos y volver. La web SHALL recortar al centro en un cuadrado y achicar la imagen elegida, y mostrar cómo quedará antes de guardar.

#### Scenario: Foto grande del teléfono
- **WHEN** la persona elige una foto rectangular de varios megabytes
- **THEN** ve una vista previa cuadrada y puede guardarla sin achicarla por su cuenta

#### Scenario: Archivo que no es imagen
- **WHEN** elige un archivo que el navegador no puede leer como imagen
- **THEN** la web lo explica y conserva la foto actual

#### Scenario: Invitado
- **WHEN** una persona juega como invitada
- **THEN** no ve el acceso al perfil

### Requirement: Foto o inicial de cada jugador
La mesa, la sala de espera, el resumen de la ronda y el ranking SHALL mostrar junto a cada nombre la foto del jugador. Si no tiene o no carga, SHALL mostrar un círculo con su inicial. La imagen MUST NOT ser el único medio para identificar a un jugador.

#### Scenario: Mesa mixta
- **WHEN** juegan una cuenta con foto, un invitado y un bot
- **THEN** la cuenta se ve con su foto, y el invitado y el bot, con su inicial

#### Scenario: La foto no carga
- **WHEN** falla la descarga de una foto
- **THEN** se muestra la inicial en su lugar

#### Scenario: Mesa llena en un teléfono
- **WHEN** hay 8 jugadores en una pantalla angosta
- **THEN** las fotos no tapan los nombres, las cartas ni los puntos
