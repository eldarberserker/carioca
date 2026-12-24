# Design

## Context

Ver el motivo en proposal.md. Hoy:

- `scripts/generar-cartas.ts` escribe 61 SVG en `public/cartas/`, y `scripts/figuras.ts` dibuja las 12 figuras y el comodín.
- La ruta `/cartas/` está escrita en `Carta.tsx`, `vuelos.ts`, `Crear.tsx`, `Inicio.tsx` e `index.html`.
- `validarConfig`, en `shared/`, es una función pura que descarta los campos que no conoce.
- En desarrollo Vite sirve `public/`. En producción `sirv` sirve `dist/` y arma su lista de archivos una sola vez, al arrancar. La imagen de Docker contiene `dist/`, pero no `public/`.

## Goals / Non-Goals

**Goals:**
- Que una carpeta con 54 SVG sea suficiente para tener un tema.
- Que nunca se ofrezca un tema cuyas imágenes no se puedan servir.

**Non-Goals:**
- Que las reglas o los bots conozcan el tema: es solo apariencia.
- Una herramienta para crear temas de terceros.

## Decisions

### Estructura de carpetas
```
public/
  reversos/<color>.svg
  temas/
    senor-de-los-anillos/
      tema.json            { "nombre": "El señor de los anillos" }
      P1.svg … T13.svg     pinta (P, C, D, T) y valor (1 a 13)
      comodin-1.svg, comodin-2.svg
    tradicional/  gatos/  cyberpunk/
```
Se conservan los nombres de archivo actuales. Los reversos quedan aparte porque su color identifica la baraja, y así un tema nuevo no tiene que dibujarlos.

Alternativa: permitir temas parciales que completen lo que falta con el tema por defecto. Se descarta porque escondería archivos mal nombrados y mezclaría estilos.

### El servidor descubre los temas
`server/temas.ts` lee la carpeta, revisa nombres y archivos, y entrega `{ id, nombre }[]`. La web la recibe en `GET /api/temas`, y `Salas` usa la misma lista para validar.

- En producción lee `dist/temas` una vez al arrancar, igual que `sirv`. Así no ofrece una carpeta cuyas imágenes todavía darían error.
- En desarrollo, `npm run dev:servidor` define `CARPETA_TEMAS=public/temas` y la carpeta se lee en cada consulta. Sin esa variable, un `dist/` antiguo daría una lista equivocada.

Cada aviso de tema no válido se escribe una sola vez mientras no cambie el motivo.

Alternativa: `import.meta.glob` o un índice generado al compilar. El servidor igual necesitaría la lista para validar, y habría dos fuentes.

### Validación
`Config` gana `tema: string`. `validarConfig(c, temas)` recibe los identificadores disponibles: sigue siendo pura y `shared/` no lee archivos. Un tema ausente toma `TEMA_POR_DEFECTO`, para que una pestaña abierta con la versión anterior pueda crear partidas. Como el tema debe estar en la lista, un valor como `../x` se rechaza y nunca forma una ruta.

### Una sola función para las rutas
`src/rutas.ts` reúne `rutaCarta(tema, carta)` y `rutaReverso(color)`, y reemplaza las rutas repetidas. El tema llega a `ImagenCarta` por un contexto de React que se define una vez, en la sala; así no pasa por cada componente de la mesa. `useVuelos` y `precargar` lo reciben como parámetro, y solo se descarga el tema de la partida.

### Selector con vista previa
Son botones de opción, como los demás, cada uno con el nombre y cuatro cartas pequeñas: J de tréboles, Q de corazones, K de picas y un comodín. La lista se pide una vez y la comparten la pantalla de creación y la sala de espera. Si falla, en la sala se muestra el identificador del tema.

### Generador por tema
- `scripts/dibujo.ts`: utilidades comunes (texto a trazados, pintas, esquinas, lienzo, azar con semilla, hebras).
- `scripts/temas/<tema>.ts`: cada uno exporta su identificador, nombre, `figura(letra, palo)`, `comodin(numero)` y su estilo: fondo, colores de las pintas y marco.
- `scripts/generar-cartas.ts`: recorre esos cuatro temas y los reversos. Solo escribe archivos con nombre conocido, y nunca borra.

Las esquinas y la posición de las pintas son comunes a todos. La palabra "JOKER" es una constante única, `PALABRA_COMODIN`: corregirla es cambiar una línea y ejecutar `npm run cartas`.

### Dirección de arte
Todo se dibuja con código, como el tema actual, y sin copiar ilustraciones existentes.

| Tema | Picas | Corazones | Diamantes | Tréboles | Comodines |
| --- | --- | --- | --- | --- | --- |
| Tradicional | Azul y oro, espada | Rojo y oro, flor | Rojo y azul, hacha o moneda | Verde y oro, cetro u orbe | Bufón con gorro de cascabeles |
| Gatos | Negro de pelo corto | Naranjo peludo | Siamés | Atigrado gris | Gato bufón, en dos pelajes |
| Cyberpunk | Azul, espada de luz | Magenta, copa | Dorado, moneda | Verde, basto | Máscara de luces, en dos variantes de neón |

- **Tradicional**: colores planos, contorno grueso y medio cuerpo repetido con giro de 180°.
- **Gatos**: J es paje con boina y pluma, Q lleva diadema y vestido, y K corona, capa y melena. Cambian el pelaje, los ojos, las orejas y la pose, no solo el color.
- **Cyberpunk**: carta oscura y trazos de neón. J es un paje callejero, Q lleva tiara y cuello de láminas de luz, y K corona y coraza. La reina siempre se ve mayor que el paje de su pinta. Se conservan los símbolos de las pintas, cada una con su color en figuras, números y esquinas, y su objeto toma la idea de los palos del tarot. Una primera versión usaba arcanos mayores; se cambió porque J, Q y K se reconocían menos. Del juego Cyberpunk 2077 se toma solo la idea de unir tarot y neón: sin sus personajes, logotipos, textos ni composiciones.

Cada tema se revisa en una hoja con sus 54 cartas, a tamaño normal y a 40 px de ancho, antes de seguir con el siguiente.

## Risks / Trade-offs

- [42 ilustraciones nuevas son la mayor parte del trabajo y su calidad es subjetiva] → Se hace un tema por vez, y primero una muestra de J, Q, K y comodín para que la persona la apruebe.
- [Los nombres "El señor de los anillos" y "Cyberpunk" evocan marcas ajenas] → Las ilustraciones son originales. Si el juego se difunde, el nombre visible se cambia en el generador sin tocar el identificador.
- [Las cartas oscuras se confunden al superponerse] → Borde claro en cada carta y revisión en una pantalla angosta.
- [SVG pesados en la vista previa: hoy una K llega a 110 KB] → La vista previa carga 4 cartas por tema, y las figuras nuevas apuntan a menos de 60 KB.
- [Un SVG agregado a mano podría contener código] → Se muestra siempre con `<img>`, que no lo ejecuta. Solo agrega temas quien administra el proyecto.
- [Un tema se retira mientras hay partidas] → Exige publicar de nuevo, y eso ya termina las partidas en curso.

## Migration Plan

1. Archivar `perfil-de-jugador` o conservar ambos cambios en la misma rama. No modifican los mismos requisitos.
2. Mover las cartas y cambiar las rutas en la misma publicación. No hay migraciones de base de datos.
3. Para volver atrás basta publicar la versión anterior: las partidas guardadas con `tema` no la afectan.
