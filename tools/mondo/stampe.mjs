// Rifà le stampe di assets/stampe: i luoghi del mondo 3D fotografati una volta sola, in scala di grigi. Il sito le tinge con la
// tinta della pagina e le usa quando il 3D manca o è spento (src/mondo/95-stampe.js). Da rifare quando cambia uno scenario.
// Uso: node tools/mondo/stampe.mjs <cartella node_modules con playwright-core> [nome,nome…] [--url=http://…]
//      (senza --url apre il sito costruito in docs/: prima node tools/build.js)
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), DOCS = path.join(here, '../../docs'), DEST = path.join(here, '../../assets/stampe');
const nm = process.argv[2], solo = (process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : '').split(',').filter(Boolean), dato = (process.argv.find((a) => a.startsWith('--url=')) || '').slice(6);
if (!nm) { console.error('Indica la cartella node_modules che contiene playwright-core.'); process.exit(1); }
const { chromium } = createRequire(pathToFileURL(path.join(nm, 'x.js')))('playwright-core');

// che cosa si fotografa. Le arene sono più alte: stanno quasi sempre in una finestra in piedi (la misura è scritta anche in
// src/mondo/95-stampe.js). Le piccole servono al file portatile
const W = 1600, ALTA = 1000, ALTA_ARENA = 1280, ARENE = 'classico fantasy scifi zombie royale horror wasteland liceo ufficio cyberpunk'.split(' ');
const LASTRE = [['isola', 'isola'], ['schieramento', 'schieramento'], ['podio', 'podio'], ['sala', 'sala'], ...ARENE.map((a) => [a, 'arena:' + a])].filter(([n]) => !solo.length || solo.includes(n));

const TIPI = { '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const servo = dato ? null : http.createServer((q, r) => { const f = path.join(DOCS, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); if (!f.startsWith(DOCS) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TIPI[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
if (servo) await new Promise((ok) => servo.listen(0, '127.0.0.1', ok));
const url = dato || 'http://127.0.0.1:' + servo.address().port + '/index.html';

const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); await p.goto(url + '#home', { waitUntil: 'load' });
  await p.waitForFunction(() => window.LOS_MONDO && LOS_MONDO.attivo && LOS_MONDO.qui, null, { timeout: 30000 });
  fs.mkdirSync(DEST, { recursive: true });
  const fs1 = path.join(DEST, 'segni.json'), segni = fs.existsSync(fs1) ? JSON.parse(fs.readFileSync(fs1, 'utf8')) : {};
  for (const [nome, luogo] of LASTRE) {
    const H = luogo.startsWith('arena:') ? ALTA_ARENA : ALTA;
    const d = await p.evaluate(async ({ luogo, W, H }) => {
      const M = LOS_MONDO, L = M.costruisci(luogo); if (!L) return null; await new Promise((r) => setTimeout(r, 1200)); // il cielo dipinto arriva dopo
      // i punti che servono a chi ci mette sopra qualcosa: le zone dell'arena, oppure i piedi e la testa di chi sta in scena
      const def = L.scenaria ? L.scenaria.def : {}, alto = (q, h) => [q, [q[0], q[1] + h, q[2]]];
      const segna = L.arena ? L.arena.lastre.map((_, i) => L.arena.ancora(i)) : def.gradini ? def.gradini.flatMap((g, i) => alto(g, def.altaFigura * (i ? 0.84 : 1))) : def.posto ? alto(def.posto(0).p, def.altaInsegna) : def.primo ? alto(def.primo, def.altaPrimo) : [];
      // di suo la camera si stringe su quel che serve nella finestra; qui il foglio è largo, quindi si allarga o si avvicina
      const posa = luogo === 'schieramento' ? { ...L.pose.base, o: [def.primo[0], 5.2, def.primo[2]], r: 33, el: 0.02 } : luogo === 'podio' ? { ...L.pose.base, r: L.pose.base.r * 0.86 } : null;
      const c = await M.ritratto({ luogo, w: W, h: H, notte: 0, grigi: true, segna, posa });
      const s = document.createElement('canvas'); s.width = 960; s.height = 600; const g = s.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, 960, 600);
      return { grande: c.toDataURL('image/webp', 0.6), piccola: s.toDataURL('image/webp', 0.42), segni: c.segni.map((q) => q.map((v) => +v.toFixed(4))) };
    }, { luogo, W, H });
    if (!d) { console.error('Non riuscita: ' + nome); process.exitCode = 1; continue; }
    const scrivi = (f, u) => { const x = Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(path.join(DEST, f), x); return (x.length / 1024).toFixed(0) + ' KB'; };
    segni[nome] = d.segni; console.log(nome.padEnd(13), scrivi(nome + '.webp', d.grande), luogo.startsWith('arena:') ? '' : '· piccola ' + scrivi(nome + '-p.webp', d.piccola), '·', d.segni.length, 'segni');
  }
  fs.writeFileSync(fs1, JSON.stringify(segni) + '\n');
} finally { await b.close(); if (servo) servo.close(); }
