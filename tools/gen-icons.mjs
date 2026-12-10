// Genera src/icons.js con SOLO los íconos de Lucide que usa el sitio.
// Uso:  node tools/gen-icons.mjs     (requiere internet; no se ejecuta en producción)
import { writeFileSync, readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const VERSION = '0.473.0';
const EXTRA = ['arrow-right','arrow-up-right','arrow-left','menu','x','linkedin','youtube','facebook',
  'check-circle-2','alert-triangle','badge-check','download','chevron-right','chevron-left',
  'leaf','users','scale','mail','phone','map-pin','pause','play'];

const used = new Set(EXTRA);
const scan = (dir) => readdirSync(dir, { withFileTypes: true }).forEach((e) => {
  const p = dir + '/' + e.name;
  if (e.isDirectory()) return scan(p);
  if (!/\.(jsx|js)$/.test(e.name) || e.name === 'icons.js') return;
  const src = readFileSync(p, 'utf8');
  for (const m of src.matchAll(/icon:\s*'([a-z0-9-]+)'/g)) used.add(m[1]);
  for (const m of src.matchAll(/<Icon name="([a-z0-9-]+)"/g)) used.add(m[1]);
  for (const m of src.matchAll(/icon(?:Left)?="([a-z0-9-]+)"/g)) used.add(m[1]);
});
scan('src');

const code = await (await fetch(`https://unpkg.com/lucide@${VERSION}/dist/umd/lucide.min.js`)).text();
const ctx = { window: {}, self: {}, globalThis: {} };
ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
vm.runInNewContext(code, ctx);
const lib = ctx.lucide.icons;
const pascal = (s) => s.replace(/(\w)(\w*)(_|-|\s*)/g, (m, a, b) => a.toUpperCase() + b.toLowerCase());

const out = {};
const missing = [];
[...used].sort().forEach((name) => {
  const node = lib[pascal(name)];
  if (!node) { missing.push(name); return; }
  out[name] = node[2];
});
if (missing.length) { console.error('Íconos no encontrados:', missing.join(', ')); process.exit(1); }

writeFileSync('src/icons.js',
  `// Generado por tools/gen-icons.mjs desde lucide@${VERSION} (licencia ISC). No editar a mano.\n` +
  `window.PCC_ICONS = ${JSON.stringify(out)};\n`);
console.log(`src/icons.js: ${Object.keys(out).length} íconos`);
