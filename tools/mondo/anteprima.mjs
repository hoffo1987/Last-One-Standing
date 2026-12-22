// Rifà assets/anteprima.jpg, l'immagine che compare quando si condivide il link: la scena della home e il titolo stampato su tre lastre.
// Uso: node tools/mondo/anteprima.mjs <cartella node_modules con playwright-core> [--url=http://…] [--out=file.jpg]
//      (senza --url apre il sito costruito in docs/: prima node tools/build.js, e dopo di nuovo)
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), DOCS = path.join(here, '../../docs');
const dato = (n) => (process.argv.find((a) => a.startsWith('--' + n + '=')) || '').slice(n.length + 3), nm = process.argv[2], OUT = dato('out') || path.join(here, '../../assets/anteprima.jpg');
if (!nm) { console.error('Indica la cartella node_modules che contiene playwright-core.'); process.exit(1); }
const { chromium } = createRequire(pathToFileURL(path.join(nm, 'x.js')))('playwright-core');
const TIPI = { '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const servo = dato('url') ? null : http.createServer((q, r) => { const f = path.join(DOCS, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); if (!f.startsWith(DOCS) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TIPI[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
if (servo) await new Promise((ok) => servo.listen(0, '127.0.0.1', ok));
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); await p.goto((dato('url') || 'http://127.0.0.1:' + servo.address().port + '/index.html') + '#home', { waitUntil: 'load' });
  await p.waitForFunction(() => window.LOS_MONDO && LOS_MONDO.attivo && LOS_MONDO.qui, null, { timeout: 30000 });
  const u = await p.evaluate(async () => {
    const M = LOS_MONDO, L = M.costruisci('isola'), K = 2, W = 1200, H = 630, TINTA = '#1ff5b1', NERO = '#0a0a0c', CARTA = '#f7f5f0'; await new Promise((r) => setTimeout(r, 1500));
    const B = L.pose.base, foto = await M.ritratto({ luogo: 'isola', w: W * K, h: H * K, notte: 0, tinta: 162, punti: 11, posa: { ...B, r: B.r * 0.76, o: [B.o[0], B.o[1] + 0.6, B.o[2]], asp: 1, sx: 0.44, sy: 0 } });
    await document.fonts.load('italic 900 120px Archivo', 'CHI RESTERÀ');
    const c = document.createElement('canvas'); c.width = W * K; c.height = H * K; const g = c.getContext('2d'); g.scale(K, K); g.drawImage(foto, 0, 0, W, H);
    const forma = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fill(); };
    const stile = (px, stretch, peso) => { g.font = `italic ${peso || 900} ${px}px Archivo`; g.fontStretch = stretch; g.letterSpacing = (-0.025 * px).toFixed(1) + 'px'; g.textBaseline = 'alphabetic'; };
    // una parola per lastra, larga quanto deve: sotto la lastra di tinta fuori registro, sopra quella piena
    const lastra = (t, x, y, w, h, giro, fondo, ink) => {
      g.save(); g.translate(x, y); g.rotate(giro); const q = [[h * 0.16, 0], [w, 0], [w - h * 0.16, h], [0, h]];
      forma(q.map(([a, b]) => [a + 13, b + 11]), fondo === NERO ? TINTA : NERO); forma(q, fondo);
      stile(100, 'extra-condensed'); const m = g.measureText(t), alto = m.actualBoundingBoxAscent + 0, ky = (h * 0.72) / g.measureText('H').actualBoundingBoxAscent, kx = (w - h * 0.5) / m.width;
      g.translate(h * 0.23, h * 0.86); g.scale(kx, ky); g.fillStyle = ink; g.fillText(t, 0, 0); g.restore(); return alto;
    };
    lastra('CHI', 50, 152, 250, 128, -0.06, CARTA, NERO); lastra('RESTERÀ', 70, 268, 560, 178, -0.06, NERO, CARTA); lastra('IN PIEDI?', 28, 438, 500, 128, -0.06, CARTA, NERO);
    const im = new Image(); im.src = LOS_ART.assets.logo; await im.decode().catch(() => {});
    g.save(); g.translate(34, 34); g.rotate(-0.06); forma([[14, 0], [352, 0], [338, 104], [0, 104]], NERO); g.drawImage(im, 26, 2, 300, (300 * im.height) / im.width); g.restore();
    const f = document.createElement('canvas'); f.width = W; f.height = H; const h = f.getContext('2d'); h.imageSmoothingQuality = 'high'; h.drawImage(c, 0, 0, W, H); return f.toDataURL('image/jpeg', 0.86);
  });
  const x = Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(OUT, x); console.log(OUT, (x.length / 1024).toFixed(0) + ' KB');
} finally { await b.close(); if (servo) servo.close(); }
