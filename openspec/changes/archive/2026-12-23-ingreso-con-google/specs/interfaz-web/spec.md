# Spec Delta

## ADDED Requirements

### Requirement: Cuenta en la pantalla de inicio
Cuando el ingreso está disponible, el inicio SHALL mostrar un botón para entrar con Google. Con una sesión activa SHALL mostrar el nombre del jugador, permitir cambiarlo y ofrecer cerrar sesión.

#### Scenario: Sin sesión
- **WHEN** una persona sin sesión abre el inicio
- **THEN** ve el ingreso con Google junto a las opciones para jugar como invitada

#### Scenario: Con sesión
- **WHEN** una persona vuelve a abrir el juego con su sesión activa
- **THEN** ve su nombre y la opción de cerrar sesión, sin volver a entrar

### Requirement: Invitación conservada al entrar
La web SHALL conservar el código de la invitación durante el ingreso con Google.

#### Scenario: Entrar desde un enlace
- **WHEN** alguien abre un enlace de invitación y entra con Google antes de unirse
- **THEN** al volver, el código sigue escrito en el formulario
