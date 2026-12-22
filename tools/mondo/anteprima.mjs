// Rifà assets/anteprima.jpg, l'immagine che compare quando si condivide il link: l'isola del mondo 3D e una lastra col titolo.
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
    const foto = await M.ritratto({ luogo: 'isola', w: W * K, h: H * K, notte: 0, tinta: 162, punti: 11, posa: { ...L.pose.base, o: [-6.4, 7.6, 0], r: 24, az: 0.16, el: -0.13, fov: 34, asp: 1 } });
    await Promise.all(['italic 900 120px Archivo', 'italic 800 30px Archivo'].map((f) => document.fonts.load(f, 'CHI RESTERÀ')));
    const c = document.createElement('canvas'); c.width = W * K; c.height = H * K; const g = c.getContext('2d'); g.scale(K, K); g.drawImage(foto, 0, 0, W, H);
    const forma = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fill(); };
    // la lastra: il bordo spezzato della home, prima la lama nella tinta e poi il nero
    forma([[0, 0], [728, 0], [674, 190], [714, 178], [560, 630], [0, 630]], TINTA);
    forma([[0, 0], [684, 0], [622, 206], [664, 192], [512, 630], [0, 630]], NERO);
    const testo = (t, x, y, px, stretch, peso) => { g.font = `italic ${peso || 900} ${px}px Archivo`; g.fontStretch = stretch; g.letterSpacing = (-0.03 * px).toFixed(1) + 'px'; g.textBaseline = 'alphabetic'; return [t, x, y]; };
    const im = new Image(); im.src = LOS_ART.assets.logo; await im.decode().catch(() => {});
    g.save(); g.translate(52, 58); g.rotate(-0.05); g.drawImage(im, 0, -6, 420, (420 * im.height) / im.width); g.restore();
    // il titolo: due righe a scala, ombra piena nella tinta, inchiostro attorno
    g.save(); g.translate(48, 512); g.rotate(-0.07); g.lineJoin = 'miter'; g.miterLimit = 3;
    [['CHI RESTERÀ', 6, -128, 150], ['IN PIEDI?', 46, 0, 168]].forEach(([t, x, y, px]) => { testo(t, x, y, px, 'extra-condensed'); g.strokeStyle = NERO; g.lineWidth = 15; g.strokeText(t, x, y); g.strokeText(t, x + 7, y + 6.3); g.fillStyle = TINTA; for (let i = 7; i > 0; i--) g.fillText(t, x + i, y + i * 0.9); g.fillStyle = CARTA; g.fillText(t, x, y); });
    g.restore();
    // due targhe storte in fondo
    const targa = (t, x, y, fondo, ink) => { testo(t, 0, 0, 27, 'condensed', 800); g.letterSpacing = '0px'; const w = g.measureText(t).width + 40; g.save(); g.translate(x, y); g.rotate(-0.035); forma([[9, 0], [w, 0], [w - 9, 42], [0, 42]], fondo); g.fillStyle = ink; g.fillText(t, 19, 31); g.restore(); return w; };
    const w1 = targa('10 ARENE IN 3D', 52, 552, TINTA, NERO); targa('IL TUO CAST', 52 + w1 + 4, 552 - w1 * 0.035, CARTA, NERO);
    const f = document.createElement('canvas'); f.width = W; f.height = H; const h = f.getContext('2d'); h.imageSmoothingQuality = 'high'; h.drawImage(c, 0, 0, W, H); return f.toDataURL('image/jpeg', 0.86);
  });
  const x = Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(OUT, x); console.log(OUT, (x.length / 1024).toFixed(0) + ' KB');
} finally { await b.close(); if (servo) servo.close(); }
