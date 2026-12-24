// Genera los stickers: un GIF en bucle y un PNG fijo por cada uno.
// Uso: npm run stickers (necesita rsvg-convert y ffmpeg)
import { execFile, execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { STICKERS } from '../shared/stickers.ts';
import { cuadro, ESCENAS } from './stickers.ts';

const CUADROS = 24, POR_SEGUNDO = 20;
/** Cuadro de la imagen fija, cuando el quinto no es el más expresivo. */
const FIJO: Record<string, number> = { 'buen-juego': 10, 'me-voy': 10 };

for (const [programa, opcion] of [['rsvg-convert', '--version'], ['ffmpeg', '-version']]) {
  try {
    execFileSync(programa, [opcion], { stdio: 'ignore' });
  } catch {
    console.error(`Falta ${programa}. Instálalo para dibujar los stickers.`);
    process.exit(1);
  }
}
const sinDibujo = STICKERS.filter((s) => !Object.hasOwn(ESCENAS, s.id)).map((s) => s.id);
if (sinDibujo.length) {
  console.error(`Sin dibujo en scripts/stickers.ts: ${sinDibujo.join(', ')}`);
  process.exit(1);
}

const ejecutar = promisify(execFile);
const destino = fileURLToPath(new URL('../public/stickers/', import.meta.url));
const temporal = mkdtempSync(join(tmpdir(), 'stickers-'));

async function generar(id: string) {
  const archivo = (i: number | string, ext: string) => join(temporal, `${id}-${typeof i === 'number' ? String(i).padStart(2, '0') : i}.${ext}`);
  for (let i = 0; i < CUADROS; i++) {
    writeFileSync(archivo(i, 'svg'), cuadro(id, i / CUADROS));
    await ejecutar('rsvg-convert', [archivo(i, 'svg'), '-o', archivo(i, 'png')]);
  }
  await ejecutar('ffmpeg', ['-v', 'error', '-y', '-framerate', String(POR_SEGUNDO), '-i', archivo('%02d', 'png'), '-vf',
    'split[a][b];[a]palettegen=max_colors=32:reserve_transparent=1[p];[b][p]paletteuse=dither=none:alpha_threshold=128',
    '-loop', '0', join(destino, `${id}.gif`)]);
  copyFileSync(archivo(FIJO[id] ?? 5, 'png'), join(destino, `${id}.png`));
}

try {
  mkdirSync(destino, { recursive: true });
  const cola = STICKERS.map((s) => s.id);
  await Promise.all(Array.from({ length: Math.min(8, availableParallelism()) }, async () => {
    for (let id = cola.shift(); id; id = cola.shift()) await generar(id);
  }));
  console.log(`${STICKERS.length} stickers en public/stickers/`);
} finally {
  rmSync(temporal, { recursive: true });
}
