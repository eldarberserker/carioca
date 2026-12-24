# Spec Delta

## MODIFIED Requirements

### Requirement: Contenido de un tema
Un tema SHALL ser una carpeta dentro de la carpeta de temas, con una imagen SVG para cada una de las 52 cartas y los 2 comodines. El nombre de la carpeta SHALL ser su identificador y solo puede tener minúsculas sin tilde, números y guiones. Los reversos SHALL ser comunes a todos los temas.

#### Scenario: Reversos comunes
- **WHEN** se juega con cualquier tema
- **THEN** los reversos disponibles son los mismos 8 colores
