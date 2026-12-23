# reglas-de-cartas Specification

## Purpose
Define la baraja, los grupos válidos (trío, escala y escala real), cómo se extienden en la mesa y cuánto vale cada carta. Son reglas puras, compartidas por el servidor y la web.

## Requirements

### Requirement: Composición de la baraja
Cada baraja SHALL tener 54 cartas: 52 cartas de cuatro pintas (picas, corazones, diamantes y tréboles) con valores de as a K, y 2 comodines. Cada carta MUST tener un identificador único entre todas las barajas de la partida e indicar a qué baraja pertenece.

#### Scenario: Partida con dos barajas
- **WHEN** se crean 2 barajas
- **THEN** hay 108 cartas y ningún identificador se repite

### Requirement: Trío
Un trío SHALL estar formado por exactamente 3 cartas del mismo valor, sin importar la pinta, incluidas cartas idénticas de barajas distintas.

#### Scenario: Trío con cartas repetidas
- **WHEN** se propone 5 de picas, 5 de picas y 5 de corazones
- **THEN** el trío es válido

#### Scenario: Más cartas de las exactas
- **WHEN** se proponen cuatro 5 como trío
- **THEN** el grupo se rechaza

### Requirement: Escala
Una escala SHALL estar formada por exactamente 4 cartas consecutivas de la misma pinta. La secuencia SHALL poder dar la vuelta de K a as y 2. El sistema SHALL ordenar las cartas aunque se propongan desordenadas.

#### Scenario: Escala que da la vuelta
- **WHEN** se proponen as, 2, K y Q de picas
- **THEN** la escala es válida y queda ordenada como Q, K, as, 2

#### Scenario: Pintas distintas
- **WHEN** se proponen 5, 7 y 8 de picas con 6 de corazones
- **THEN** la escala se rechaza

### Requirement: Escala real
Una escala real SHALL estar formada por las 13 cartas de as a K de una misma pinta, siempre comenzando en el as.

#### Scenario: Escala real desordenada
- **WHEN** se proponen las 13 cartas de corazones en cualquier orden
- **THEN** la escala real es válida y queda ordenada de as a K

### Requirement: Comodín en los grupos
Un comodín SHALL poder reemplazar cualquier carta de un grupo, con un máximo de un comodín por grupo, también al agregar cartas en la mesa. Si en una escala puede ir en cualquiera de los dos extremos, SHALL quedar al inicio solo cuando el jugador lo puso primero. Un comodín puesto en la mesa MUST NOT poder recuperarse.

#### Scenario: Dos comodines en un grupo
- **WHEN** se propone un trío con un 5 y dos comodines
- **THEN** el grupo se rechaza

#### Scenario: El jugador elige el extremo
- **WHEN** se propone comodín, 5, 6 y 7 de picas en ese orden
- **THEN** el comodín queda al inicio, en el lugar del 4

#### Scenario: Agregar un segundo comodín
- **WHEN** un grupo de la mesa ya tiene un comodín
- **THEN** no se le puede agregar otro

### Requirement: Extender grupos de la mesa
Un trío SHALL aceptar más cartas de su mismo valor. Una escala SHALL aceptar en cada extremo la carta consecutiva de su pinta, dando la vuelta si corresponde, hasta un máximo de 13 cartas.

#### Scenario: Extremos de una escala
- **WHEN** la mesa tiene la escala Q, K, as, 2 de picas
- **THEN** la J de picas calza solo al inicio y el 3 de picas solo al final

#### Scenario: Escala completa
- **WHEN** una escala ya tiene 13 cartas
- **THEN** no acepta ninguna carta más

### Requirement: Valor en puntos
El comodín SHALL valer 30 puntos, el as 20, J, Q y K 10 cada una, y las demás cartas su número.

#### Scenario: Suma de una mano
- **WHEN** a un jugador le quedan un comodín, un as, una K y un 4
- **THEN** suma 64 puntos
