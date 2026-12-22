// Rigenera src/vendor/three.js: three.js ridotto alle parti elencate in entry.mjs, in un file solo.
// Serve solo quando si cambia versione o si aggiunge una classe; il sito usa il file già pronto.
// Uso: node tools/three/crea.mjs <cartella node_modules con three e rolldown>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const nm = process.argv[2];
if (!nm) { console.error('Indica la cartella node_modules che contiene three e rolldown.'); process.exit(1); }
const { rolldown } = await import(pathToFileURL(path.join(nm, 'rolldown/dist/index.mjs')).href);
const version = JSON.parse(fs.readFileSync(path.join(nm, 'three/package.json'), 'utf8')).version;
const bundle = await rolldown({ input: path.join(here, 'entry.mjs'), resolve: { alias: { three: path.join(nm, 'three/build/three.module.js') } }, treeshake: { moduleSideEffects: false } });
const { output } = await bundle.generate({ format: 'iife', name: 'THREE', minify: true });
const out = path.join(here, '../../src/vendor/three.js');
fs.mkdirSync(path.dirname(out), { recursive: true });
// l'intestazione porta con sé versione e testo intero della licenza: la MIT chiede che resti in ogni copia, anche nel sito pubblicato
const licenza = fs.readFileSync(path.join(nm, 'three/LICENSE'), 'utf8').replace(/\r\n/g, '\n').trim().split('\n').map((r) => (' * ' + r).trimEnd()).join('\n');
fs.writeFileSync(out, '/*! three.js ' + version + ' (solo le parti usate) · https://threejs.org · rigenerato con tools/three/crea.mjs\n *\n' + licenza + ' */\n' + output[0].code.replace(/^\/\*[\s\S]*?\*\/\s*/, '') + '\n;(typeof window !== "undefined" ? window : globalThis).THREE = THREE;\n');
console.log('Creato src/vendor/three.js, three.js ' + version + ', ' + (fs.statSync(out).size / 1024).toFixed(0) + ' KB');
