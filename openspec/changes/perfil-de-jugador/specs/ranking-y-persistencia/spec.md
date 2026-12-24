# Spec Delta

## MODIFIED Requirements

### Requirement: Ranking público
`GET /api/ranking` SHALL devolver hasta 50 jugadores con partidas guardadas, con su nombre, su foto si la tienen y sus partidas ganadas y jugadas, ordenados por más ganadas y, en un empate, por menos jugadas. El servidor SHALL poder reutilizar el resultado hasta 5 segundos.

#### Scenario: Orden del ranking
- **WHEN** dos jugadores tienen las mismas partidas ganadas
- **THEN** aparece primero quien jugó menos partidas

#### Scenario: Base de datos no disponible
- **WHEN** falla la lectura del ranking y no hay un resultado reciente
- **THEN** la respuesta es 503 con un mensaje, y el juego sigue disponible

#### Scenario: Jugadores con y sin foto
- **WHEN** el ranking incluye una cuenta con foto y un invitado
- **THEN** la respuesta trae la foto de la cuenta e indica que el invitado no tiene
