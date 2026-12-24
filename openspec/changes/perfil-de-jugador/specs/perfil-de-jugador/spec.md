# Spec Delta

## Purpose

Define el perfil de quienes juegan con una cuenta: cómo confirman y cambian su nombre y su foto, qué imágenes se aceptan y cuándo las ven los demás.

## ADDED Requirements

### Requirement: Confirmación del perfil
La primera vez que una cuenta entra, el sistema SHALL proponer un nombre y la foto de Google para que la persona los confirme o cambie. MUST NOT mostrar la foto a otros ni dejar que la cuenta entre a una sala antes de confirmar.

#### Scenario: Confirmar lo propuesto
- **WHEN** la persona guarda el perfil sin cambios
- **THEN** su jugador queda con el nombre y la foto propuestos

#### Scenario: No usar la foto de Google
- **WHEN** la persona descarta la foto propuesta y guarda
- **THEN** su jugador queda sin foto y la de Google no se copia

#### Scenario: Salir sin confirmar
- **WHEN** la persona cierra el juego sin guardar y vuelve después
- **THEN** se le pide de nuevo confirmar su perfil

#### Scenario: Cuenta que heredó un invitado
- **WHEN** la cuenta heredó las partidas de "Ana"
- **THEN** el nombre propuesto es "Ana"

### Requirement: Cambiar el nombre
Una persona con cuenta SHALL poder cambiar su nombre con las mismas reglas de limpieza y largo que un invitado. El cambio SHALL verse en el ranking y en las partidas siguientes.

#### Scenario: Nombre vacío
- **WHEN** intenta guardar un nombre vacío o solo con espacios
- **THEN** recibe un aviso y conserva el nombre anterior

### Requirement: Foto permitida
El servidor SHALL aceptar solo imágenes JPG, PNG o WebP de hasta 200 KB, reconocidas por su contenido y no por su nombre o tipo declarado. MUST rechazar cualquier otro archivo sin cambiar la foto anterior.

#### Scenario: Archivo disfrazado
- **WHEN** se envía un SVG o un texto declarado como PNG
- **THEN** el servidor lo rechaza y la foto anterior se conserva

#### Scenario: Archivo demasiado grande
- **WHEN** se envía al servidor una imagen de más de 200 KB
- **THEN** la rechaza sin guardarla

### Requirement: Cambiar o quitar la foto
Una persona con cuenta SHALL poder reemplazar o quitar su foto. El sistema SHALL eliminar del almacenamiento la foto anterior.

#### Scenario: Quitar la foto
- **WHEN** la persona quita su foto
- **THEN** los demás ven su inicial y la imagen se elimina

#### Scenario: Falla al guardar
- **WHEN** el almacenamiento no está disponible
- **THEN** recibe un aviso, conserva la foto anterior y puede seguir jugando

### Requirement: Copia de la foto de Google
Al confirmar la foto de Google, el servidor SHALL guardar una copia propia y MUST descargarla solo desde los servidores de imágenes de Google.

#### Scenario: Dirección ajena a Google
- **WHEN** los datos de la cuenta indican una foto en otro servidor
- **THEN** el servidor no la descarga y la cuenta queda sin foto

#### Scenario: Descarga fallida
- **WHEN** no se puede descargar la foto de Google
- **THEN** el perfil se guarda sin foto y la persona recibe un aviso

### Requirement: Acceso al perfil propio
Cada persona SHALL poder ver y cambiar solo su propio perfil, con una sesión válida de Google. El servidor MUST rechazar los cambios mientras el jugador esté en una sala.

#### Scenario: Sin sesión
- **WHEN** llega un cambio de perfil sin una sesión válida
- **THEN** el servidor lo rechaza

#### Scenario: En plena partida
- **WHEN** la persona intenta cambiar su perfil desde otro equipo mientras juega
- **THEN** el servidor lo rechaza e indica que primero salga de la sala
