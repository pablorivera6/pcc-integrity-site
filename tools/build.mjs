// Compila el sitio para producción.
//   node tools/build.mjs
//
// Antes, el navegador de cada visitante descargaba Babel (~3 MB) y traducía todo el código
// al abrir la página. Ahora ese trabajo se hace una sola vez aquí:
//   src/*.jsx  →  dist/app.js  (un solo archivo, minificado)
// y se actualizan en index.html los sellos ?v=… para que nadie vea archivos viejos en caché.
// dist/app.js se guarda en el repositorio: después de cambiar algo en src/ hay que volver a
// ejecutar este script antes de publicar.
//
// Requiere esbuild ya instalado (este script no descarga nada). Si no está en el PATH,
// indique dónde está con la variable ESBUILD_BIN:
//   ESBUILD_BIN=/ruta/a/esbuild node tools/build.mjs
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(ROOT);

const ESBUILD = process.env.ESBUILD_BIN || 'esbuild';
// El orden importa: cada archivo publica sus componentes en `window` para los siguientes.
const PLAIN = ['src/content.js', 'src/icons.js'];
const JSX = [
  'src/ui.jsx', 'src/animations.jsx', 'src/Chrome.jsx',
  // CorrosionAnimation, LogoAnimation y SparkGapAnimation (portadas anteriores) ya no se usan.
  // Se conservan en src/ por si se quiere volver a ellas.
  'src/ScrollHero.jsx',
  'src/pages/Home.jsx', 'src/pages/About.jsx', 'src/pages/Services.jsx', 'src/pages/Supply.jsx',
  'src/pages/Experience.jsx', 'src/pages/ESG.jsx', 'src/pages/Contact.jsx',
  'src/app.jsx',
];

const out = mkdtempSync(join(tmpdir(), 'pcc-build-'));
try {
  // Cada archivo queda envuelto en su propia función (iife): sus variables no chocan entre sí.
  execFileSync(ESBUILD, [...JSX,
    `--outdir=${out}`, '--outbase=src', '--format=iife', '--minify', '--target=es2019',
    '--loader:.jsx=jsx', '--jsx=transform', '--log-level=warning'], { stdio: 'inherit' });

  const parts = [
    ...PLAIN.map((f) => readFileSync(f, 'utf8')),
    ...JSX.map((f) => readFileSync(join(out, f.replace(/^src\//, '').replace(/\.jsx$/, '.js')), 'utf8')),
  ];
  const banner = '/* PCC Integrity — archivo generado por tools/build.mjs. No editar: los cambios van en src/. */\n';
  mkdirSync('dist', { recursive: true });
  writeFileSync('dist/app.js', banner + parts.join('\n;\n'));
} finally {
  rmSync(out, { recursive: true, force: true });
}

// Sellos de caché: cambian solo cuando cambia el contenido del archivo.
const stamp = (file) => createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10);
let html = readFileSync('index.html', 'utf8');
for (const file of ['dist/app.js', 'styles/tokens.css', 'styles/animations.css', 'styles/mobile.css']) {
  const re = new RegExp(`(${file.replace(/[.\/]/g, '\\$&')})\\?v=[A-Za-z0-9]+`, 'g');
  if (!re.test(html)) throw new Error(`index.html no referencia ${file}?v=…`);
  html = html.replace(re, `$1?v=${stamp(file)}`);
}
writeFileSync('index.html', html);

const kb = (readFileSync('dist/app.js').length / 1024).toFixed(0);
console.log(`dist/${basename('dist/app.js')}: ${kb} KB · index.html actualizado`);
