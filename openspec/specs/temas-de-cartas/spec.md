# temas-de-cartas Specification

## Purpose
Define qué es un tema de cartas, cómo se agrega uno nuevo sin cambiar el código, qué debe contener para ofrecerse y qué temas trae el juego.

## Requirements

### Requirement: Contenido de un tema
Un tema SHALL ser una carpeta dentro de la carpeta de temas, con una imagen SVG para cada una de las 52 cartas y los 2 comodines. El nombre de la carpeta SHALL ser su identificador y solo puede tener minúsculas sin tilde, números y guiones. Los reversos SHALL ser comunes a todos los temas.

#### Scenario: Reversos comunes
- **WHEN** se juega con cualquier tema
- **THEN** los reversos disponibles son los mismos 8 colores

### Requirement: Descubrimiento de temas
El sistema SHALL ofrecer toda carpeta de tema válida sin cambios en el código. En desarrollo SHALL aparecer al volver a abrir la página; en producción, al compilar y publicar.

#### Scenario: Carpeta nueva en desarrollo
- **WHEN** se agrega una carpeta con las 54 cartas mientras el juego corre en desarrollo y se vuelve a abrir la página
- **THEN** el tema aparece entre las opciones al crear una partida

#### Scenario: Carpeta nueva en producción
- **WHEN** se compila y publica el juego con una carpeta de tema nueva
- **THEN** el tema aparece entre las opciones y sus cartas se ven

### Requirement: Nombre visible del tema
Un tema SHALL poder declarar su nombre visible en un archivo `tema.json` dentro de su carpeta. Si el archivo falta o no se puede leer, el sistema SHALL formar el nombre a partir del nombre de la carpeta.

#### Scenario: Tema con nombre declarado
- **WHEN** la carpeta `gatos` declara el nombre "Gatos con corona"
- **THEN** la opción se muestra como "Gatos con corona"

#### Scenario: Tema sin archivo de nombre
- **WHEN** la carpeta `piratas-del-sur` no tiene `tema.json`
- **THEN** la opción se muestra como "Piratas del sur"

### Requirement: Temas que no se pueden usar
El sistema MUST NOT ofrecer una carpeta a la que le falten cartas o cuyo nombre no sea válido. El servidor SHALL avisar en su consola el motivo y seguir funcionando con los demás temas.

#### Scenario: Tema incompleto
- **WHEN** a una carpeta le falta la K de picas
- **THEN** el tema no aparece entre las opciones y la consola del servidor nombra el archivo que falta

#### Scenario: Nombre de carpeta no válido
- **WHEN** existe una carpeta llamada `Mis Gatos`
- **THEN** no se ofrece y la consola explica qué nombres se aceptan

### Requirement: Orden de los temas
La lista SHALL comenzar con el tema por defecto y seguir con el resto en orden alfabético por su nombre visible.

#### Scenario: Lista con los temas incluidos
- **WHEN** se consulta la lista sin temas agregados
- **THEN** el orden es El señor de los anillos, Cyberpunk, Gatos y Tradicional

### Requirement: Temas incluidos
El juego SHALL incluir cuatro temas: "El señor de los anillos", con las figuras actuales y por defecto; "Tradicional", con figuras clásicas de doble cabeza; "Gatos", donde J, Q, K y comodines son gatos caracterizados; y "Cyberpunk", con una corte de neón y un color por pinta. Las ilustraciones MUST ser originales.

#### Scenario: Figuras distintas
- **WHEN** se comparan las 12 figuras de un tema incluido
- **THEN** cada una se distingue de las demás por su personaje, y no solo por la pinta

#### Scenario: Colores de Cyberpunk
- **WHEN** se juega con el tema "Cyberpunk"
- **THEN** las pintas conservan sus símbolos, con picas en azul, corazones en magenta, diamantes en dorado y tréboles en verde

#### Scenario: Tema por defecto sin cambios
- **WHEN** se compara "El señor de los anillos" con la baraja anterior
- **THEN** solo cambia la palabra de los comodines

### Requirement: Cartas legibles
En los temas incluidos, el número o letra y la pinta de cada carta SHALL verse en las mismas dos esquinas y con el mismo tamaño que en el tema por defecto. Las pintas MUST distinguirse por su forma, y no solo por el color.

#### Scenario: Mano en un teléfono
- **WHEN** las cartas de la mano se superponen en una pantalla angosta
- **THEN** se puede leer el valor y la pinta de cada carta en cualquiera de los temas incluidos

### Requirement: Palabra en los comodines
Los comodines de los temas incluidos SHALL llevar escrita la palabra "JOKER" y MUST NOT llevar "COMODÍN".

#### Scenario: Comodín del tema por defecto
- **WHEN** un jugador recibe un comodín con el tema "El señor de los anillos"
- **THEN** la carta muestra "JOKER" en sus dos esquinas
