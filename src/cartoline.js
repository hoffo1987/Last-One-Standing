/* Last One Standing — locandina e cartoline da condividere (src/cartoline.js).
 * Immagini 1080×1350 (formato dei social) disegnate su canvas nella lingua del manifesto: la locandina da film, il vincitore,
 * un'eliminazione, il riepilogo della partita, una carta dell'album, un trofeo. Si condividono col menu del telefono dove
 * esiste, altrimenti si scaricano come PNG. Più il link per rivedere la stessa partita (seme, cast e scelte, senza foto).
 * Il disegno: una massa enorme per foglio, titoli in corsivo condensato col bordo d'inchiostro e l'ombra piena, lastre storte,
 * retini, una tinta sola più nero e carta. Dove serve il fondo è una fotografia del mondo 3D (LOS_PONTE.ritratto); se il 3D
 * manca c'è un fondo disegnato con lo stesso inchiostro. Le immagini vengono dalla stessa origine: la tela resta pulita. */
(function (G) {
  'use strict';
  if (typeof document === 'undefined') return;
  const W = 1080, H = 1350;
  const css = (v, d) => { try { return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || d; } catch (e) { return d; } };
  const TIT = () => css('--f-titolo', css('--f-display', 'Archivo, sans-serif')), BODY = () => css('--f-body', 'Figtree, sans-serif');
  const KEY = () => css('--key', '#f61e42'), KEYINK = () => css('--key-ink', '#0a0a0c');
  const VOID = '#0a0a0c', PAPER = '#f7f5f0', ROSSO = 'hsl(356 87% 50%)';
  const CHIARO = () => /^#f/i.test(css('--lastra', VOID)); // il tema chiaro: le masse sono di carta, la scritta è nera
  // niente resta appeso: una promessa che non si chiude entro «ms» vale null (rete ferma, 3D bloccato, caratteri che non arrivano)
  const entro = (p, ms) => new Promise((res) => { let fatto = false; const fine = (v) => { if (!fatto) { fatto = true; clearTimeout(t); res(v == null ? null : v); } }, t = setTimeout(() => fine(null), ms); Promise.resolve(p).then(fine, () => fine(null)); });
  const loadImg = (src) => entro(new Promise((res) => { if (!src) return res(null); const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = () => res(null); im.src = src; }), 6000);
  const FXA = () => (G.LOS_ASSETS && G.LOS_ASSETS.fx) || {};
  const up = (s) => String(s == null ? '' : s).toUpperCase();
  const oggi = () => new Date().toLocaleDateString('it-IT');
  const genre = (t, m, f, n) => (t && t.gender === 'F' ? f : t && t.gender === 'N' ? n : m);
  const quanti = (n, uno, tanti) => n + ' ' + (n === 1 ? uno : tanti);

  /* ---------- colori ---------- */
  const _c1 = document.createElement('canvas'); _c1.width = _c1.height = 1; const _g1 = _c1.getContext('2d', { willReadFrequently: true });
  function rgb(col) { if (Array.isArray(col)) return col; _g1.fillStyle = '#000'; _g1.fillStyle = col; _g1.fillRect(0, 0, 1, 1); const d = _g1.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; }
  function mix(a, b, k) { a = rgb(a); b = rgb(b); return 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',') + ')'; }
  const scura = (c, k) => mix(c, VOID, k), chiara = (c, k) => mix(c, PAPER, k);

  /* ---------- caratteri ---------- */
  // il titolo è Archivo corsivo 900 condensato: dove il browser non sa stringerlo lo si stringe a mano (kx)
  let NATIVO = true;
  async function pronto() {
    try { await entro(Promise.all([document.fonts.load('italic 900 80px Archivo'), document.fonts.load('600 30px Figtree'), document.fonts.load('800 30px Figtree')]), 2500); } catch (e) { /* si disegna lo stesso */ }
    try {
      const m = (s) => { _g1.fontStretch = s; _g1.font = 'italic 900 100px ' + TIT(); return _g1.measureText('HAMBURGEFONS').width; };
      const a = m('normal'), b = m('extra-condensed'); NATIVO = b < a * 0.8; _g1.fontStretch = 'normal';
    } catch (e) { NATIVO = false; }
  }
  function canvas() { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.textBaseline = 'alphabetic'; g.lineJoin = 'miter'; g.miterLimit = 2.4; return [c, g]; }
  function spazio(g, v) { try { g.letterSpacing = v; } catch (e) { /* niente */ } }
  // st: .62 strettissimo, .75 stretto, 1 com'è. Restituisce di quanto stringere a mano
  function tit(g, size, st) {
    st = st || 0.62; let k = 1;
    try { g.fontStretch = !NATIVO ? 'normal' : st <= 0.66 ? 'extra-condensed' : st <= 0.8 ? 'condensed' : 'normal'; } catch (e) { /* niente */ }
    g.font = 'italic 900 ' + size + 'px ' + TIT(); if (!NATIVO) k = st;
    spazio(g, (-size * 0.012).toFixed(2) + 'px'); return k;
  }
  function body(g, size, weight) { try { g.fontStretch = 'normal'; } catch (e) { /* niente */ } g.font = (weight || 600) + ' ' + size + 'px ' + BODY(); spazio(g, '0px'); }
  function largo(g, t, size, st) { const k = tit(g, size, st); return g.measureText(t).width * k; }
  // la misura più grande con cui il testo sta in «max»: la larghezza vince sempre, niente esce dal foglio
  function adatta(g, t, max, size, st) { const w = largo(g, t, size, st); return w <= max ? size : Math.max(8, Math.floor(size * max / w)); }
  // il testo accorciato coi puntini finché sta in «max» a quella misura
  function tronca(g, t, max, size, st) { let n = t; while (n.length > 3 && largo(g, n, size, st) > max) n = n.slice(0, -2).trim() + '…'; return n; }
  // una scritta dei titoli. o: al ('c','r'), col, bordo (spessore dell'inchiostro attorno), cb, ombra (colore della copia piena spostata), d
  function scrivi(g, t, x, y, size, st, o) {
    o = o || {}; const k = tit(g, size, st), w = g.measureText(t).width * k, x0 = o.al === 'c' ? x - w / 2 : o.al === 'r' ? x - w : x;
    const d = o.ombra ? (o.d != null ? o.d : Math.max(4, Math.round(size * 0.05))) : 0;
    g.save(); g.translate(x0, y); g.scale(k, 1); g.textAlign = 'left'; g.lineJoin = 'miter'; g.miterLimit = 2.4;
    if (o.ombra) { if (o.bordo) { g.lineWidth = o.bordo * 2; g.strokeStyle = o.cb || VOID; g.strokeText(t, d / k, d); } g.fillStyle = o.ombra; g.fillText(t, d / k, d); }
    if (o.bordo) { g.lineWidth = o.bordo * 2; g.strokeStyle = o.cb || VOID; g.strokeText(t, 0, 0); }
    g.fillStyle = o.col || PAPER; g.fillText(t, 0, 0); g.restore(); spazio(g, '0px'); return w;
  }
  // un nome su una riga, o su due se così viene più grande (r2: quanto può essere alta al massimo ogni riga delle due): { r: righe, s: misura }.
  // «min» è solo un'indicazione: una parola sola che verrebbe più piccola si spezza in due col trattino
  function blocco(g, nome, max, size, st, min, r2) {
    const t = up(nome).trim(), s1 = adatta(g, t, max, size, st); let ws = t.split(/\s+/);
    if (ws.length < 2 && s1 < (min || 0) && t.length > 9) { const m = Math.ceil(t.length / 2); ws = [t.slice(0, m) + '-', t.slice(m)]; }
    if (ws.length < 2 || s1 >= size * 0.6) return { r: [t], s: s1 };
    let best = null;
    for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' '), m = Math.max(largo(g, a, 100, st), largo(g, b, 100, st)); if (!best || m < best.m) best = { m, r: [a, b] }; }
    const s2 = Math.min(Math.round(size * (r2 || 0.64)), Math.floor(100 * max / best.m));
    return s2 > s1 * 1.15 ? { r: best.r, s: s2 } : { r: [t], s: s1 };
  }
  // disegna il blocco (interlinea .8) dalla prima linea di base; restituisce l'ultima
  function righe(g, b, x, y, st, o) { b.r.forEach((r, n) => scrivi(g, r, x, y + n * Math.round(b.s * 0.8), b.s, st, o)); return y + (b.r.length - 1) * Math.round(b.s * 0.8); }
  // testo da leggere spezzato in righe (col carattere già scelto); l'ultima che non basta finisce coi puntini
  function spezza(g, text, max, lines) {
    const words = String(text).split(/\s+/).filter(Boolean), out = []; let line = '';
    for (let i = 0; i < words.length; i++) { const t = line ? line + ' ' + words[i] : words[i]; if (g.measureText(t).width > max && line) { out.push(line); line = words[i]; } else line = t; }
    if (line) out.push(line);
    if (out.length > lines) { out.length = lines; let l = out[lines - 1]; while (l.length > 2 && g.measureText(l + '…').width > max) l = l.slice(0, -1); out[lines - 1] = l.replace(/[\s,.;:]+$/, '') + '…'; }
    return out;
  }

  /* ---------- forme ---------- */
  function poli(g, p) { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); }
  function para(g, x, y, w, h, lean) { poli(g, [[x + lean, y], [x + w, y], [x + w - lean, y + h], [x, y + h]]); }
  function tagliato(g, x, y, w, h, c) { poli(g, [[x, y], [x + w - c, y], [x + w, y + c], [x + w, y + h], [x + c, y + h], [x, y + h - c]]); }
  function esagono(g, cx, cy, r) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k - Math.PI / 2; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.04); } g.closePath(); }
  function inclinato(g, x, y, ang, fn) { g.save(); g.translate(x, y); g.rotate(ang); fn(); g.restore(); }
  // retino: pallini pieni che crescono verso (dx,dy), dentro un'area
  function retino(g, x, y, w, h, col, passo, r0, r1, dx, dy) {
    g.fillStyle = col; dx = dx == null ? 1 : dx; dy = dy == null ? 1 : dy; const n = Math.abs(dx) + Math.abs(dy) || 1;
    for (let j = 0, yy = y; yy < y + h; yy += passo, j++) for (let xx = x + (j % 2 ? passo / 2 : 0); xx < x + w; xx += passo) {
      let k = ((dx < 0 ? 1 - (xx - x) / w : (xx - x) / w) * Math.abs(dx) + (dy < 0 ? 1 - (yy - y) / h : (yy - y) / h) * Math.abs(dy)) / n; k = Math.max(0, Math.min(1, k));
      const r = r0 + (r1 - r0) * k * k; if (r < 0.5) continue; g.beginPath(); g.arc(xx, yy, r, 0, 6.2832); g.fill();
    }
  }
  // la raggiera: spicchi alterni che escono dal foglio
  function raggiera(g, cx, cy, n, c1, c2, rot) {
    g.fillStyle = c1; g.fillRect(0, 0, W, H); g.fillStyle = c2; const R = 2400;
    for (let k = 0; k < n; k++) { const a = (rot || 0) + k * 6.2832 / n, b = a + 6.2832 / n * (0.42 + 0.16 * ((k * 5) % 3) / 2); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.lineTo(cx + Math.cos(b) * R, cy + Math.sin(b) * R); g.closePath(); g.fill(); }
  }
  // il disco spezzato del podio: una corona a pezzi attorno a un tondo pieno
  function disco(g, cx, cy, r, corona, tondo, pezzi) {
    g.lineCap = 'butt'; g.strokeStyle = VOID; g.lineWidth = r * 0.36; g.beginPath(); g.arc(cx, cy, r * 0.86, 0, 6.2832); g.stroke();
    g.strokeStyle = corona; g.lineWidth = r * 0.26; const n = pezzi || 7;
    for (let k = 0; k < n; k++) { const a = -1.9 + k * 6.2832 / n; g.beginPath(); g.arc(cx, cy, r * 0.86, a, a + 6.2832 / n * (0.62 + 0.26 * ((k * 3) % 4) / 3)); g.stroke(); }
    g.fillStyle = tondo; g.beginPath(); g.arc(cx, cy, r * 0.64, 0, 6.2832); g.fill();
    g.save(); g.beginPath(); g.arc(cx, cy, r * 0.64, 0, 6.2832); g.clip(); retino(g, cx - r, cy - r, r * 2, r * 2, corona, 15, -1, 6, 0.4, 1); g.restore();
  }
  // schegge e coriandoli: rombi sparsi sempre uguali
  function schegge(g, x, y, w, h, n, col, seme) {
    g.fillStyle = col; let s = seme || 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < n; k++) { const px = x + r() * w, py = y + r() * h, a = r() * 3.14, l = 8 + r() * 26, t = 4 + r() * 12; g.save(); g.translate(px, py); g.rotate(a); g.beginPath(); g.moveTo(-l, 0); g.lineTo(0, -t); g.lineTo(l, 0); g.lineTo(0, t); g.closePath(); g.fill(); g.restore(); }
  }
  // una targhetta storta col testo dei titoli; y è il bordo alto. o: bg, fg, max, st, al:'r', ombra, bordo (inchiostro attorno, colore cb), vuota (solo contorno). Restituisce la larghezza
  function targa(g, text, x, y, size, o) {
    o = o || {}; const t = up(text), st = o.st || 0.75, pad = size * 0.5; let s = size;
    if (o.max) s = adatta(g, t, o.max - pad * 2.4, size, st);
    const hh = Math.round(size * 1.42), lean = Math.round(hh * 0.24), w = largo(g, t, s, st) + pad * 2 + lean, x0 = o.al === 'r' ? x - w : x;
    if (o.ombra) { g.fillStyle = o.ombra; para(g, x0 + 8, y + 8, w, hh, lean); g.fill(); }
    if (o.bordo) { g.lineJoin = 'miter'; g.lineWidth = o.bordo * 2; g.strokeStyle = o.cb || VOID; para(g, x0, y, w, hh, lean); g.stroke(); }
    para(g, x0, y, w, hh, lean);
    if (o.vuota) { g.lineWidth = 5; g.strokeStyle = o.fg || PAPER; g.stroke(); } else { g.fillStyle = o.bg || KEY(); g.fill(); }
    scrivi(g, t, x0 + pad + lean * 0.6, y + hh / 2 + s * 0.36, s, st, { col: o.fg || KEYINK() });
    return w;
  }
  // il marchio: il logo del gioco, grande (si deve leggere anche sul telefono). Sul nero sta da solo; su foto e carta ha la sua
  // lastra nera (o.lastra, con o.ombra). Scritto, se l'immagine non c'è. Restituisce la larghezza
  async function marchio(g, x, y, h, o) {
    o = o || {}; const A = (G.LOS_ART && G.LOS_ART.assets) || {}, im = await loadImg(A.logo), ih = o.lastra ? h * 0.8 : h, lean = o.lastra ? Math.round(h * 0.22) : 0, pad = o.lastra ? h * 0.26 : 0;
    const iw = im ? im.naturalWidth * ih / im.naturalHeight : largo(g, 'LAST ONE STANDING', ih * 0.56, 0.75), w = iw + pad * 2 + lean, x0 = o.al === 'r' ? x - w : x;
    if (o.lastra) { if (o.ombra) { g.fillStyle = o.ombra; para(g, x0 + 8, y + 8, w, h, lean); g.fill(); } g.fillStyle = VOID; para(g, x0, y, w, h, lean); g.fill(); }
    if (im) g.drawImage(im, x0 + pad + lean * 0.5, y + (h - ih) / 2, iw, ih); else scrivi(g, 'LAST ONE STANDING', x0 + pad + lean * 0.5, y + h / 2 + ih * 0.2, ih * 0.56, 0.75, { col: PAPER });
    return w;
  }
  // il piede dei fogli: il marchio a sinistra, la domanda del gioco e la data a destra
  async function piede(g, frase, c1, c2, lastra) {
    await marchio(g, lastra ? 40 : 44, lastra ? 1232 : 1238, lastra ? 104 : 96, { lastra });
    scrivi(g, frase, 1040, 1292, 46, 0.75, { al: 'r', col: c1 }); scrivi(g, oggi(), 1040, 1330, 30, 0.75, { al: 'r', col: c2 });
  }

  /* ---------- immagini ---------- */
  async function foto(o) { try { const P = G.LOS_PONTE; return P && P.ritratto ? (await entro(P.ritratto(o), 5000)) || null : null; } catch (e) { return null; } }
  // il volto di un concorrente: la foto vera (vera: true) o quello di riserva del sito (stesso concorrente, stessa faccia)
  // occhi: per chi non ha la foto, la striscia degli occhi al posto del volto intero
  async function figura(t, occhi) {
    const LK = G.LOS_LOOK, vera = await loadImg(t.img); if (vera) return { im: vera, vera: true };
    const ok = LK && LK.fx && LK.pickFor, src = ok ? (occhi && LK.pickFor(LK.fx.occhi, t.gender, t.id)) || LK.pickFor(LK.fx.volti, t.gender, t.id) : '';
    return { im: await loadImg(src || ''), vera: false };
  }
  function copri(g, im, x, y, w, h, fy) { const iw0 = im.naturalWidth || im.width, ih0 = im.naturalHeight || im.height, s = Math.max(w / iw0, h / ih0), iw = iw0 * s, ih = ih0 * s; g.drawImage(im, x + (w - iw) / 2, y + (h - ih) * (fy == null ? 0.3 : fy), iw, ih); }
  // l'immagine virata in pochi toni pieni col retino tra l'uno e l'altro (come le fotografie del mondo): toni dal più scuro al più chiaro
  function virata(im, w, h, toni, fy, passo) {
    try {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#777'; x.fillRect(0, 0, w, h); copri(x, im, 0, 0, w, h, fy);
      const d = x.getImageData(0, 0, w, h), p = d.data, T = toni.map(rgb), n = T.length - 1, q = 6.2832 / (passo || 8), ca = Math.cos(0.6), sa = Math.sin(0.6), hist = new Uint32Array(256);
      for (let i = 0; i < p.length; i += 16) hist[(p[i] * 77 + p[i + 1] * 150 + p[i + 2] * 29) >> 8]++;
      let lo = 0, hi = 255, acc = 0; const tot = p.length / 16; for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc < tot * 0.04) lo = v; if (acc < tot * 0.96) hi = v; } if (hi - lo < 40) { lo = 0; hi = 255; }
      for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i += 4) {
        const l = (((p[i] * 77 + p[i + 1] * 150 + p[i + 2] * 29) >> 8) - lo) / (hi - lo), t = Math.cos((k * ca + j * sa) * q) * Math.cos((j * ca - k * sa) * q) * 0.46;
        const z = Math.max(0, Math.min(n, Math.round(l * n + t))), col = T[z]; p[i] = col[0]; p[i + 1] = col[1]; p[i + 2] = col[2]; p[i + 3] = 255;
      }
      x.putImageData(d, 0, 0); return c;
    } catch (e) { return null; }
  }
  // una lastra a più punte con dentro un volto: l'ombra è una seconda lastra, il bordo una lastra più grande.
  // o: fy, bordo, cb, ombra [dx,dy,colore], toni (vira sempre), toniRiserva (vira solo i volti di riserva), fondo, occhi (vedi figura)
  async function ritaglio(g, t, pts, o) {
    o = o || {}; const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x = Math.min.apply(0, xs), y = Math.min.apply(0, ys), w = Math.max.apply(0, xs) - x, h = Math.max.apply(0, ys) - y;
    const f = await figura(t, o.occhi), toni = o.toni || (!f.vera && o.toniRiserva); if (!f.vera && o.fyRiserva != null) o = Object.assign({}, o, { fy: o.fyRiserva });
    if (o.ombra) { g.fillStyle = o.ombra[2]; poli(g, pts.map((p) => [p[0] + o.ombra[0], p[1] + o.ombra[1]])); g.fill(); }
    if (o.bordo) { g.lineJoin = 'miter'; g.miterLimit = 6; g.lineWidth = o.bordo * 2; g.strokeStyle = o.cb || PAPER; poli(g, pts); g.stroke(); g.miterLimit = 2.4; }
    g.save(); poli(g, pts); g.clip(); g.fillStyle = o.fondo || t.color || '#333'; g.fillRect(x, y, w, h);
    if (f.im) { const v = toni && virata(f.im, Math.round(w), Math.round(h), toni, o.fy, o.passo); if (v) g.drawImage(v, x, y); else copri(g, f.im, x, y, w, h, o.fy); }
    else scrivi(g, up((t.name || '?').slice(0, 2)), x + w / 2, y + h * 0.66, Math.round(h * 0.5), 0.75, { al: 'c', col: PAPER });
    g.restore(); return f;
  }
  // l'oro delle leggendarie: una sfumatura e, sopra, la lamina (pallini d'oro su nero: «screen» lascia solo l'oro)
  const ORO = '#e9b84a', ORO2 = '#a8741a';
  async function oro(g, traccia) {
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#a8741a'); gr.addColorStop(0.3, '#e9b84a'); gr.addColorStop(0.55, '#c9922e'); gr.addColorStop(0.8, '#f3cf6b'); gr.addColorStop(1, '#b07c1e');
    traccia(); g.fillStyle = gr; g.fill();
    const foil = await loadImg(FXA().foil); if (!foil) return;
    const p = g.createPattern(foil, 'repeat'); if (!p) return;
    g.save(); traccia(); g.clip(); g.globalCompositeOperation = 'screen'; g.fillStyle = p; g.fillRect(-W, -H, W * 3, H * 3); g.restore();
  }
  // l'emblema di un trofeo in due toni netti: si toglie il velo scuro del fondo (se c'è) e quel che resta diventa pieno,
  // così sullo scudo non resta un quadrato e la lamina non traspare dal nero
  function pulisci(im) {
    try {
      const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
      const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height), p = d.data, w = c.width, h = c.height;
      const a = (px, py) => p[(py * w + px) * 4 + 3], velo = Math.max(a(1, 1), a(w - 2, 1), a(1, h - 2), a(w - 2, h - 2)), t = velo > 120 ? 0 : velo + 14;
      for (let i = 3; i < p.length; i += 4) p[i] = p[i] <= t ? 0 : Math.min(255, Math.round((p[i] - t) * 255 / 50));
      x.putImageData(d, 0, 0);
      return c;
    } catch (e) { return im; }
  }
  // i dati che servono a tutte: chi ha vinto, gli altri in ordine di classifica, i numeri
  function conti(SIM, theme) {
    const by = Object.fromEntries(SIM.tributes.map((t) => [t.id, t])), Wn = (SIM.winners || []).map((id) => by[id]).filter(Boolean);
    const altri = SIM.tributes.filter((t) => !Wn.includes(t)).sort((a, b) => (a.rank || 999) - (b.rank || 999));
    const morti = SIM.tributes.reduce((n, t) => n + (t.kills || 0), 0), soft = !!(theme && theme.soft);
    return { by, Wn, altri, morti, soft, n: SIM.tributes.length, giorni: quanti(SIM.days, 'giorno', 'giorni'), ucc: (n) => (soft ? quanti(n, 'eliminazione', 'eliminazioni') : quanti(n, 'uccisione', 'uccisioni')) };
  }
  // chi ha vinto, in parole: il titolo, l'etichetta sopra, e i nomi da mettere sotto quando il titolo è la squadra.
  // Se i nomi (due o tre) stanno grandi in «max» sono loro il titolo; la squadra si nomina solo se è la stessa per tutti
  function chi(g, D, max, size, soglia) {
    const Wn = D.Wn, w0 = Wn[0]; if (!Wn.length) return { n: 0, tt: 'L’arena ha vinto', label: 'Nessun superstite', nomi: '' };
    if (Wn.length === 1) return { n: 1, tt: w0.name, label: genre(w0, 'Ultimo in piedi', 'Ultima in piedi', 'Ultimə in piedi'), nomi: '' };
    const stessa = w0.team != null && Wn.every((t) => t.team === w0.team), insieme = Wn.map((t) => t.name).join(' & '), ultimi = Wn.every((t) => t.gender === 'F') ? 'Ultime in piedi' : 'Ultimi in piedi';
    if (Wn.length <= 3 && blocco(g, insieme, max, size, 0.62, 60).s >= soglia) return { n: Wn.length, nomiTitolo: true, tt: insieme, label: stessa ? 'Vince la squadra ' + w0.team : ultimi, nomi: '' };
    return { n: Wn.length, tt: stessa ? 'La squadra ' + w0.team : 'L’alleanza', label: ultimi, nomi: Wn.map((t) => t.name).join(' · ') };
  }
  // i titoli di coda: «2º NOME 3º NOME…» fitti, giustificati, alla misura più grande (da smax in giù) che entra in hmax.
  // Nessuno sparisce in silenzio: se nemmeno a 18 ci stanno tutti, la fila si chiude con «E ALTRI N»
  function impagina(g, voci, w, hmax, smax) {
    const st = 0.62, fai = (L, s) => {
      const rs = Math.round(s * 0.56), gap = s * 0.4, lh = Math.round(s * 0.94), lines = []; let cur = [], cw = 0;
      L.forEach((v) => { const wr = v[0] ? largo(g, v[0], rs, st) + s * 0.1 : 0, tw = wr + largo(g, v[1], s, st); if (cur.length && cw + gap + tw > w) { lines.push({ it: cur, w: cw }); cur = []; cw = 0; } cw += (cur.length ? gap : 0) + tw; cur.push({ v, wr, tw }); });
      if (cur.length) lines.push({ it: cur, w: cw }); return { s, rs, gap, lh, lines, h: lines.length * lh };
    };
    if (!voci.length) return { s: 0, lines: [], h: 0 };
    let B; for (let s = smax; s >= 18; s -= 2) { B = fai(voci, s); if (B.h <= hmax) return B; }
    for (let n = voci.length - 1; n > 0 && B.h > hmax; n--) B = fai(voci.slice(0, n).concat([['', 'E ALTRI ' + (voci.length - n)]]), 18);
    return B;
  }
  function titoli(g, B, x, y, w, col, colr) {
    B.lines.forEach((L, j) => {
      const piu = j < B.lines.length - 1 && L.it.length > 1 ? Math.min(B.s * 0.9, (w - L.w) / (L.it.length - 1)) : 0; let px = x + (w - L.w - piu * (L.it.length - 1)) / 2; const by = y + Math.round(B.s * 0.72) + j * B.lh;
      L.it.forEach((it) => { if (it.v[0]) scrivi(g, it.v[0], px, by - Math.round(B.s * 0.24), B.rs, 0.62, { col: colr }); scrivi(g, it.v[1], px + it.wr, by, B.s, 0.62, { col }); px += it.tw + B.gap + piu; });
    });
  }
  // un timbro: la scatola nera col filo doppio nel colore e la parola dentro. o: al:'r', max. Restituisce la larghezza
  function timbro(g, text, x, y, size, col, o) {
    o = o || {}; const t = up(text), s = o.max ? adatta(g, t, o.max - size * 0.9, size, 0.75) : size, w = largo(g, t, s, 0.75) + size * 0.9, h = Math.round(size * 1.34), x0 = o.al === 'r' ? x - w : x;
    g.fillStyle = col; g.fillRect(x0 - 10, y - 10, w + 20, h + 20); g.fillStyle = VOID; g.fillRect(x0 - 4, y - 4, w + 8, h + 8);
    g.fillStyle = col; g.fillRect(x0 + 6, y + 6, w - 12, h - 12); g.fillStyle = VOID; g.fillRect(x0 + 11, y + 11, w - 22, h - 22);
    scrivi(g, t, x0 + w / 2, y + h / 2 + s * 0.35, s, 0.75, { al: 'c', col }); return w;
  }
  // più volti in fila: lastre storte una accanto all'altra, a scala; i nomi (o.nomi) sopra, mai sulla faccia, scritti dopo
  // tutte le lastre così nessuna li taglia. Oltre gli otto (o.max) il resto è un «+N» sull'ultima
  async function schiera(g, Wn, x, y, w, h, o) {
    o = o || {}; const L = Wn.slice(0, o.max || 8), n = L.length, lean = n > 4 ? 30 : Math.min(56, Math.round(w / n * 0.24)), gap = n > 4 ? 12 : 16, cw = (w - lean) / n, sc = o.scala == null ? 46 : o.scala, P = [];
    for (let k = 0; k < n; k++) {
      const yy = y + (k % 2 ? sc : 0), x0 = x + k * cw; P.push([x0, yy]);
      await ritaglio(g, L[k], [[x0 + lean, yy], [x0 + cw + lean - gap, yy - 14], [x0 + cw - gap, yy + h], [x0, yy + h + 14]], { fy: 0.25, bordo: o.bordo || 9, cb: PAPER, ombra: [-16, 16, VOID], toniRiserva: o.toni });
    }
    if (o.nomi) P.forEach((p, k) => targa(g, L[k].name, p[0] + lean - 6, p[1] - 74, n > 3 ? 34 : 44, { bg: VOID, fg: PAPER, max: cw - 16 }));
    if (Wn.length > n) targa(g, '+' + (Wn.length - n), x + w, y + h - 50, 52, { al: 'r', bg: KEY(), fg: KEYINK(), bordo: 7 });
  }
  // il fondo disegnato quando la fotografia del podio non c'è: raggiera, disco spezzato, coriandoli e i volti di chi ha vinto
  async function palco(g, Wn, key, ch, E0) {
    raggiera(g, 600, 400, 16, ch ? chiara(key, 0.45) : scura(key, 0.68), ch ? key : scura(key, 0.3), 0.2);
    retino(g, 0, 0, W, 900, VOID, 20, -2, 8, -1, -0.4);
    disco(g, 600, 400, 430, PAPER, chiara(key, 0.6), 7);
    schegge(g, 0, 0, W, 760, 26, VOID, 11); schegge(g, 0, 0, W, 760, 14, PAPER, 5);
    const toni = [VOID, scura(key, 0.5), key, chiara(key, 0.6), PAPER];
    if (Wn.length === 1) await ritaglio(g, Wn[0], [[280, 70], [880, 30], [930, E0 + 20], [250, E0 + 60]], { fy: 0.25, bordo: 12, cb: PAPER, ombra: [-26, 26, VOID], toniRiserva: toni });
    else if (Wn.length) await schiera(g, Wn, 70, 150, 960, E0 - 240, { toni });
  }

  /* ---------- la locandina ----------
   * L'idea: la locandina di un film. La fotografia del podio a tutta pagina; dal basso sale una massa storta e il nome di chi
   * ha vinto la scavalca, enorme, davanti alla figura. Sotto, fitti come nelle locandine vere, i titoli di coda con tutti
   * gli altri in ordine di classifica, e la riga con arena, giorni, concorrenti, uccisioni e seme. Si impagina dal basso:
   * i titoli di coda poggiano sulla riga della partita, il nome su di loro, e la massa è alta quanto serve. */
  async function locandina(SIM, theme) {
    await pronto(); const [c, g] = canvas(), D = conti(SIM, theme), key = KEY(), ink = KEYINK(), ch = CHIARO(), L0 = ch ? PAPER : VOID, L1 = ch ? VOID : PAPER, KS = css('--key-scritta', key), Wn = D.Wn, w0 = Wn[0], V = chi(g, D, 1000, 330, 120);
    // chi, come, e la frase di lancio
    let sotto, lancio, voci = D.altri;
    if (!V.n) { const u = voci[0]; sotto = u ? genre(u, 'Ultimo a cadere: ', 'Ultima a cadere: ', 'Ultimə a cadere: ') + u.name : ''; voci = voci.slice(1); lancio = 'Nessuno è rimasto in piedi.'; }
    else if (V.n === 1) { sotto = 'con ' + D.ucc(w0.kills || 0); lancio = genre(w0, 'Uno è rimasto in piedi.', 'Una è rimasta in piedi.', 'Unə è rimastə in piedi.'); }
    else { sotto = V.nomi || 'con ' + D.ucc(Wn.reduce((n, t) => n + (t.kills || 0), 0)); lancio = 'Ne restano ' + Wn.length + '.'; }
    voci = voci.map((t) => [(t.rank || '?') + 'º', up(t.name)]);
    // le misure, dal basso: la riga della partita, i titoli di coda, il blocco del nome; quel che resta è della fotografia
    const b = blocco(g, V.tt, 1000, V.tt.length <= 3 ? 400 : 330, 0.62, 90, voci.length > 40 ? 0.5 : 0.64), by = Math.round(b.s * 0.7) - 64, bl = by + (b.r.length - 1) * Math.round(b.s * 0.8), nw = b.r.length > 1 ? 1000 : largo(g, b.r[0], b.s, 0.62);
    const fianco = !!sotto && nw < 520 && largo(g, up(sotto), 46, 0.75) + 70 <= 930 - nw, coda = /[QÇ,;]/.test(b.r[b.r.length - 1]) ? 18 : 0; // la gamba della Q non deve toccare la targa
    const giu = bl + (sotto && !fianco ? 88 + coda : 46), FONDO = 1166;
    let C = impagina(g, voci, 984, Math.max(60, FONDO - 620 - giu), voci.length <= 12 ? 56 : voci.length <= 30 ? 48 : 40), E0 = FONDO - C.h - giu;
    if (E0 > 880) { E0 = 880; C = impagina(g, voci, 984, FONDO - E0 - giu, 64); }
    const E1 = E0 - 90, ang = Math.atan2(E1 - E0, W);
    // in due stanno vicini e si guarda di tre quarti; da tre in su la camera si allontana, così nessuno resta fuori dal foglio
    const f = Wn.length === 2 ? await foto({ scena: 'podio', posa: { o: [-1.5, 8.2, 0], r: 40, az: 0.3, el: -0.06, fov: 30, asp: 0.8, sy: 0.32 } })
      : Wn.length > 2 ? await foto({ scena: 'podio', posa: { o: [0, 8.4, 0], r: 54, az: -0.08, el: -0.05, fov: 30, asp: 0.9, sy: 0.3 } })
      : Wn.length ? await foto({ scena: 'podio', posa: { o: [0, 8.6, 0], r: 40, az: -0.2, el: -0.06, fov: 30, asp: 0.6, sy: 0.25 } })
        : await foto({ scena: 'arena', arena: SIM.theme, notte: 1, posa: { o: [0, 2, 0], r: 110, az: 0.9, el: 0.36, fov: 30, asp: 0.8, sy: 0.3 } });
    if (f) g.drawImage(f, 0, 0, W, H); else await palco(g, Wn, key, ch, E0);
    // la massa che sale dal basso, col retino che la precede e il filo nella tinta
    g.save(); poli(g, [[0, E0 - 170], [W, E1 - 170], [W, E1], [0, E0]]); g.clip(); retino(g, 0, E1 - 170, W, 270, L0, 17, -3, 9, 0, 1); g.restore();
    g.fillStyle = L0; poli(g, [[0, E0], [W, E1], [W, H], [0, H]]); g.fill();
    g.fillStyle = key; poli(g, [[0, E0 - 20], [W, E1 - 20], [W, E1 + 2], [0, E0 + 2]]); g.fill();
    inclinato(g, 0, E0, ang, () => {
      targa(g, V.label, 40, by - Math.round(b.s * 0.7) - 86, 48, { bg: key, fg: ink, ombra: VOID, max: 900 });
      righe(g, b, 40, by, 0.62, { col: L1, bordo: Math.max(7, Math.round(b.s * 0.034)), cb: L0, ombra: key });
      // un nome corto lascia posto accanto: la targhetta gli sta di fianco invece che sotto
      if (sotto) { if (fianco) targa(g, sotto, 40 + nw + 70, by - Math.round(b.s * 0.42), 46, { bg: L1, fg: L0 }); else targa(g, sotto, 1040, bl + 26 + coda, 38, { al: 'r', bg: L1, fg: L0, bordo: 6, cb: L0, max: 940 }); }
    });
    // i titoli di coda, la riga della partita, il piede
    titoli(g, C, 48, FONDO - C.h, 984, L1, KS);
    const seme = String(SIM.seed == null ? '' : SIM.seed), riga = up([theme.name, D.giorni, D.n + ' concorrenti', D.ucc(D.morti)].concat(seme ? ['seme ' + (seme.length > 18 ? seme.slice(0, 17) + '…' : seme)] : []).join('  ·  '));
    scrivi(g, riga, W / 2, 1212, adatta(g, riga, 996, 38, 0.62), 0.62, { al: 'c', col: KS });
    await piede(g, 'CHI RESTERÀ IN PIEDI?', L1, KS, ch);
    // in cima, la frase di lancio su due targhe
    inclinato(g, 40, 52, -0.05, () => { targa(g, D.n + ' sono entrati.', 0, 0, 46, { bg: PAPER, fg: VOID, ombra: VOID }); targa(g, lancio, 30, 76, 46, { bg: key, fg: ink, ombra: VOID }); });
    return c;
  }

  /* ---------- il vincitore ----------
   * L'idea: il foglio è tutto della tinta e il protagonista è il volto, una lastra gigante che esce dal bordo, con un «1»
   * di carta alto come la pagina dietro la spalla. Sotto, la massa nera in diagonale e il nome che la riempie: la massa è
   * alta quanto il nome e le sue targhe, tutto il resto è del volto. */
  async function vincitore(SIM, theme) {
    await pronto(); const [c, g] = canvas(), D = conti(SIM, theme), key = KEY(), ink = KEYINK(), ch = CHIARO(), L0 = ch ? PAPER : VOID, L1 = ch ? VOID : PAPER, KS = css('--key-scritta', key), Wn = D.Wn, w0 = Wn[0], V = chi(g, D, 1000, 300, 120);
    let label = V.label, tt = V.tt, chips;
    if (V.n === 1) chips = [D.ucc(w0.kills || 0), 'su ' + D.n + ' concorrenti'];
    else if (V.n) chips = [quanti(Wn.length, 'superstite', 'superstiti'), D.ucc(Wn.reduce((n, t) => n + (t.kills || 0), 0))];
    else { label = 'L’arena ha vinto'; tt = 'Nessun superstite'; chips = [D.n + ' concorrenti', D.giorni]; }
    const b = blocco(g, tt, 1000, tt.length <= 3 ? 500 : 430, 0.62, 90, 0.47), by = Math.round(b.s * 0.7) - 40, bl = by + (b.r.length - 1) * Math.round(b.s * 0.8), nw = b.r.length > 1 ? 1000 : largo(g, b.r[0], b.s, 0.62), fianco = nw < 600;
    const tanti = V.n > 4 ? Wn.map((t) => t.name).join(' · ') : ''; // oltre i quattro i nomi sopra le lastre sarebbero illeggibili: vanno in una riga sotto
    const E0 = Math.max(800, Math.min(1070, 1212 - (fianco ? by + 36 : bl + 86 + (tanti ? 58 : 0)))), E1 = E0 - 130, ang = Math.atan2(E1 - E0, W);
    raggiera(g, 680, E0 / 2, 16, key, scura(key, 0.24), 0.2);
    retino(g, 0, 240, 640, E0 - 170, VOID, 22, -3, 9, -1, 1);
    if (V.n === 1) {
      scrivi(g, '1', -6, E0 - 130, Math.round((E0 - 130) * 1.125), 0.62, { col: PAPER, bordo: 12, ombra: VOID, d: 28 });
      await ritaglio(g, w0, [[330, 76], [1130, 26], [1130, E0 - 30], [270, E0 + 20]], { fy: 0.25, bordo: 14, cb: PAPER, ombra: [-30, 30, VOID] });
    } else if (V.n) await schiera(g, Wn, 50, tanti ? 150 : 200, 990, E0 - (tanti ? 290 : 340), { nomi: !tanti });
    else { const r = Math.min(440, E0 * 0.47); disco(g, 640, E0 * 0.49, r, PAPER, VOID, 7); scrivi(g, '0', 640, E0 * 0.49 + r * 0.55, r * 1.5, 0.62, { al: 'c', col: PAPER, bordo: 12, ombra: key, d: 26 }); }
    g.fillStyle = L0; poli(g, [[0, E0], [W, E1], [W, H], [0, H]]); g.fill();
    g.save(); poli(g, [[0, E0], [W, E1], [W, H], [0, H]]); g.clip(); retino(g, 560, E0 + 30, 560, H - E0, ch ? chiara(key, 0.3) : scura(key, 0.35), 20, -3, 8, 1, 1); g.restore();
    g.fillStyle = ch ? VOID : PAPER; poli(g, [[0, E0 - 16], [W, E1 - 16], [W, E1 + 1], [0, E0 + 1]]); g.fill();
    inclinato(g, 0, E0, ang, () => {
      // l'etichetta ha il bordo d'inchiostro: sta sul piede dell'«1» e sul bordo del volto, che sono di carta come lei
      targa(g, label, 40, by - Math.round(b.s * 0.7) - 92, 52, { bg: L1, fg: L0, bordo: ch ? 0 : 8, cb: VOID, ombra: ch ? key : VOID, max: 900 });
      righe(g, b, 40, by, 0.62, { col: L1, bordo: Math.max(7, Math.round(b.s * 0.034)), cb: L0, ombra: key });
      if (fianco) { const x = 40 + nw + 64, y = by - Math.round(b.s * 0.5); targa(g, chips[0], x, y, 48, { bg: key, fg: ink, max: 1040 - x }); targa(g, chips[1], x - 14, y + 78, 48, { vuota: true, fg: L1, max: 1054 - x }); }
      else { const a = targa(g, chips[0], 44, bl + 28, 38, { bg: key, fg: ink }); targa(g, chips[1], 44 + a + 6, bl + 28, 38, { vuota: true, fg: L1, max: 990 - a }); if (tanti) targa(g, tanti, 44, bl + 88, 34, { bg: L1, fg: L0, max: 996 }); }
    });
    const a = targa(g, theme.name, 40, 40, 40, { bg: VOID, fg: PAPER, max: 640 }); targa(g, D.giorni, 40 + a + 10, 40, 40, { bg: key, fg: ink, bordo: 6 });
    await piede(g, 'CHI RESTERÀ IN PIEDI?', L1, KS, ch);
    return c;
  }

  /* ---------- l'eliminazione ----------
   * L'idea: il colpo. Il volto a tutta pagina virato in rosso e nero, spaccato in due da un fendente che fa scorrere le due
   * metà; il nome su una striscia di carta, cancellato; il posto in classifica enorme, come è andata e, in fondo, gli occhi di
   * chi è stato nella tinta dell'arena. Si impagina dal basso: senza testo o senza colpevole il volto si prende lo spazio. */
  async function eliminazione(SIM, id, theme) {
    const D = conti(SIM, theme), t = D.by[id]; if (!t) return null;
    await pronto(); const [c, g] = canvas(), key = KEY(), col = D.soft ? key : ROSSO, su = D.soft ? KEYINK() : VOID;
    const killer = (t.killerIds || []).map((k) => D.by[k]).find(Boolean), txt = (t.deathText || '').replace(/<[^>]+>/g, '').trim();
    body(g, 34, 600); const rr = txt ? spezza(g, txt, 984, 3) : [], nr = rr.length;
    const fondo = killer ? 1150 : 1312, base = fondo - 34 - (nr ? nr * 42 + 14 : 0), E0 = base - 272, E1 = E0 - 90, FH = E0 + 20, ang = Math.atan2(E1 - E0, W);
    g.fillStyle = VOID; g.fillRect(0, 0, W, H);
    // il volto: due metà dello stesso ritratto, scorse lungo il taglio (disegnato con abbondanza: scorrendo non scopre il fondo)
    const f = await figura(t), v = f.im && virata(f.im, W + 120, FH + 60, [VOID, scura(col, 0.5), col, PAPER], 0.26, 9), v2 = v && virata(f.im, W + 120, FH + 60, [VOID, scura(col, 0.66), scura(col, 0.2), chiara(col, 0.3)], 0.26, 9);
    const A = [W + 60, Math.round(FH * 0.175)], B = [-60, Math.round(FH * 0.745)], dl = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / dl, dy = (B[1] - A[1]) / dl, off = 46;
    [[1, [[-200, -200], [W + 200, -200], A, B]], [-1, [A, [W + 200, A[1]], [W + 200, FH], [-200, FH], B]]].forEach((m) => {
      g.save(); poli(g, m[1]); g.clip(); g.translate(dx * off * m[0], dy * off * m[0]);
      if (v) g.drawImage(m[0] > 0 ? v2 || v : v, -60, -30); else if (f.im) copri(g, f.im, -60, -30, W + 120, FH + 60, 0.26); else { g.fillStyle = scura(col, 0.5); g.fillRect(-60, -30, W + 120, FH + 60); scrivi(g, up((t.name || '?').slice(0, 2)), W / 2, FH * 0.7, 560, 0.75, { al: 'c', col }); }
      g.restore();
    });
    // il fendente: una lama di carta che si assottiglia, il suo filo nel colore, gli schizzi
    const nx = -dy, ny = dx; g.fillStyle = PAPER; poli(g, [[A[0], A[1]], [B[0] + nx * 24, B[1] + ny * 24], [B[0] - nx * 24, B[1] - ny * 24]]); g.fill();
    g.fillStyle = col; poli(g, [[A[0] + nx * 40, A[1] + ny * 40], [B[0] + nx * 58, B[1] + ny * 58], [B[0] + nx * 44, B[1] + ny * 44]]); g.fill();
    g.save(); g.translate(430, Math.round(FH * 0.49)); g.rotate(Math.atan2(dy, dx)); schegge(g, -420, -70, 840, 140, 16, col, 3); schegge(g, -300, -40, 600, 80, 7, PAPER, 9); g.restore();
    // sotto, il nero che sale in diagonale
    g.fillStyle = VOID; poli(g, [[0, E0], [W, E1], [W, H], [0, H]]); g.fill();
    g.save(); poli(g, [[0, E0], [W, E1], [W, H], [0, H]]); g.clip(); retino(g, 420, E0 - 60, 700, H - E0 + 60, scura(col, 0.55), 20, -3, 9, 1, 1); g.restore();
    // il nome, a destra, su carta e cancellato; se arriverebbe sopra il posto in classifica sale quanto basta
    const rs = 430, rt = (t.rank || '?') + 'º', rw = largo(g, rt, rs, 0.62), rx = 26 + rw + 70;
    const b = blocco(g, t.name, 800, 150, 0.62, 70), n = b.r.length, lh = Math.round(b.s * 0.8), hh = Math.round(b.s * 0.92) + (n - 1) * lh, ww = Math.max.apply(0, b.r.map((r) => largo(g, r, b.s, 0.62))) + b.s * 0.7, y0 = -Math.round(hh * 0.72), le = Math.round(b.s * 0.2);
    const sotto = E1 + y0 + hh + 12 + (ww + 10) * (E0 - E1) / W, alza = W - ww - 10 < 26 + rw + 30 ? Math.max(0, Math.round(sotto - (base - rs * 0.725 - 16))) : 0;
    inclinato(g, W, E1 - alza, ang, () => {
      g.fillStyle = col; para(g, -ww - 10 + 12, y0 + 12, ww + 30, hh, le); g.fill(); g.fillStyle = PAPER; para(g, -ww - 10, y0, ww + 30, hh, le); g.fill();
      b.r.forEach((r, k) => { scrivi(g, r, -ww + b.s * 0.3 + le * 0.4, y0 + Math.round(b.s * 0.79) + k * lh, b.s, 0.62, { col: VOID }); const lw = largo(g, r, b.s, 0.62); g.fillStyle = col; para(g, -ww + b.s * 0.14, y0 + Math.round(b.s * 0.47) + k * lh, lw + b.s * 0.36, Math.max(9, Math.round(b.s * 0.085)), 6); g.fill(); });
    });
    // il posto in classifica, enorme, e accanto il timbro e il giorno
    scrivi(g, rt, 26, base, rs, 0.62, { col: PAPER, bordo: 10, ombra: col, d: 20 });
    inclinato(g, rx, base - 196, -0.05, () => { timbro(g, D.soft ? 'Fuori dai giochi' : 'Eliminazione', 0, 0, 80, col, { max: 1040 - rx }); });
    const a = targa(g, 'su ' + D.n, rx - 10, base - 64, 46, { bg: col, fg: su }); targa(g, 'Giorno ' + (t.deathDay || '?'), rx - 10 + a + 6, base - 64, 46, { vuota: true, fg: PAPER, max: 1050 - rx - a });
    // com'è andata
    g.fillStyle = PAPER; g.textAlign = 'left'; body(g, 34, 600); rr.forEach((l, k) => g.fillText(l, 48, base + 62 + k * 42));
    // in fondo chi è stato: il nome grande e la striscia dei suoi occhi, che esce dal foglio
    if (killer) {
      targa(g, 'Per mano di', 40, fondo + 20, 36, { bg: PAPER, fg: VOID });
      const kb = blocco(g, killer.name, 500, 108, 0.62, 0, 0.58); righe(g, kb, 44, 1326 - (kb.r.length - 1) * Math.round(kb.s * 0.8), 0.62, { col: PAPER, ombra: col, d: 6 });
      await ritaglio(g, killer, [[596, fondo + 46], [1064, fondo + 14], [1064, 1304], [578, 1336]], { occhi: true, fy: 0.4, fyRiserva: 0.5, bordo: 8, cb: PAPER, ombra: [-14, 14, col], toni: D.soft ? [VOID, '#55524c', '#b9b6ae', PAPER] : [VOID, scura(key, 0.5), key, PAPER], passo: 7 });
    }
    // in alto l'arena, sull'angolo, e il marchio
    inclinato(g, 36, 40, -0.05, () => { targa(g, theme.name, 0, 0, 40, { bg: PAPER, fg: VOID, ombra: col, max: 600 }); });
    await marchio(g, 1048, 30, 100, { al: 'r', lastra: true, ombra: col });
    return c;
  }

  /* ---------- il riepilogo ----------
   * L'idea: la partita in un colpo d'occhio. L'arena in 3D a tutta pagina, il suo nome in testa, tre numeri enormi che scendono
   * a scala lungo il bordo; in basso la massa storta con chi ha vinto, il suo volto a cavallo del taglio e, in una riga sola,
   * i più pericolosi. Si impagina dal basso: la massa è alta quanto quello che contiene. */
  async function riepilogo(SIM, theme, extra) {
    extra = extra || {}; await pronto(); const [c, g] = canvas(), D = conti(SIM, theme), key = KEY(), ink = KEYINK(), ch = CHIARO(), L0 = ch ? PAPER : VOID, L1 = ch ? VOID : PAPER, KS = css('--key-scritta', key), st = SIM.stats || {}, Wn = D.Wn, w0 = Wn[0], V = chi(g, D, 590, 170, 84);
    // le misure, dal basso: la riga di chi condivide, i più pericolosi, il blocco di chi ha vinto
    const zona = extra.tu ? 1262 : 1272, top = SIM.tributes.slice().sort((a, b) => b.kills - a.kills).filter((t) => t.kills).slice(0, 3), et = D.soft ? 'Chi ha eliminato di più' : 'Chi ha ucciso di più', ew = largo(g, up(et), 30, 0.75) + 40;
    const lunga = (s) => top.reduce((n, t) => n + largo(g, String(t.kills), s, 0.62) + s * 0.24 + largo(g, up(t.name), s, 0.62), 0) + (top.length - 1) * s * 0.9;
    let ks = 0, due = false; if (top.length) { const w1 = lunga(46); ks = 46 * (980 - ew - 34) / w1; if (ks < 34) { due = true; ks = 46 * 990 / w1; } ks = Math.max(26, Math.min(46, Math.floor(ks))); }
    const rigaB = zona - 26, rigaT = top.length ? rigaB - 46 - (due ? 56 : 0) : zona;
    tit(g, 30, 0.75); const nn = V.nomi ? spezza(g, up(V.nomi), NATIVO ? 580 : 770, 3) : []; // i nomi della squadra, sotto il titolo
    const b = blocco(g, V.tt, !V.n ? 990 : V.n > 1 ? 590 : 630, 170, 0.62, 60, 0.56), by = 100 + Math.round(b.s * 0.7), bl = by + (b.r.length - 1) * Math.round(b.s * 0.8), giu = bl + 34 + (nn.length ? nn.length * 36 + 10 : 0);
    const E0 = Math.min(960, rigaT - giu), E1 = E0 - 90, ang = Math.atan2(E1 - E0, W);
    const f = await foto({ scena: 'arena', arena: SIM.theme, posa: { o: [0, 2, 0], r: 120, az: 0.9, el: 0.4, fov: 30, asp: 0.8, sy: 0.1, sx: -0.14 } });
    if (f) g.drawImage(f, 0, 0, W, H);
    else {
      // senza il 3D: la raggiera e, a strisce storte come nello scontro finale, gli occhi di chi è arrivato in fondo
      raggiera(g, 800, 560, 16, ch ? chiara(key, 0.45) : scura(key, 0.68), ch ? key : scura(key, 0.3), 0.1); retino(g, 0, 300, W, 700, VOID, 20, -2, 8, -1, 0.5);
      const ultimi = D.altri.concat(Wn).slice(0, 3), toni = [VOID, scura(key, 0.5), key, chiara(key, 0.6), PAPER];
      for (let k = 0; k < ultimi.length; k++) { const y = 372 + k * 100, x = 672 + (k % 2) * 46; await ritaglio(g, ultimi[k], [[x + 22, y + 6], [W + 20, y - 26], [W + 20, y + 58], [x, y + 90]], { occhi: true, fy: 0.4, fyRiserva: 0.5, bordo: 7, cb: k % 2 ? VOID : PAPER, ombra: [-12, 12, VOID], toniRiserva: toni }); }
    }
    // in testa: il marchio, la data, il nome dell'arena
    await marchio(g, 40, 30, 104, { lastra: true, ombra: key }); targa(g, 'La partita del ' + oggi(), 1040, 44, 36, { al: 'r', bg: PAPER, fg: VOID, ombra: VOID });
    const tb = blocco(g, theme.name, 990, 190, 0.62, 80); inclinato(g, 40, 158, -0.04, () => { righe(g, tb, 0, Math.round(tb.s * 0.74), 0.62, { col: PAPER, bordo: Math.max(7, Math.round(tb.s * 0.04)), ombra: key }); });
    // tre numeri a scala: se la massa è alta si stringono
    const y0 = tb.r.length > 1 ? 548 : 522, passo = Math.min(175, (E0 - 72 - y0) / 2), ns = Math.round(250 * passo / 175);
    [[SIM.days, SIM.days === 1 ? 'giorno' : 'giorni'], [D.n, 'concorrenti'], [st.betrayals || 0, (st.betrayals || 0) === 1 ? 'tradimento' : 'tradimenti']].forEach((s, k) => {
      const x = 40 + k * 60, y = Math.round(y0 + k * passo), w = scrivi(g, String(s[0]), x, y, ns, 0.62, { col: PAPER, bordo: 10, ombra: key, d: 14 });
      targa(g, s[1], x + w + 26, y - Math.round(ns * 0.3) - 65, 46, { bg: VOID, fg: PAPER });
    });
    // la massa in basso
    g.fillStyle = L0; poli(g, [[0, E0], [W, E1], [W, H], [0, H]]); g.fill();
    g.fillStyle = key; poli(g, [[0, E0 - 18], [W, E1 - 18], [W, E1 + 2], [0, E0 + 2]]); g.fill();
    if (V.n === 1) await ritaglio(g, w0, [[734, E1 - 150], [1046, E1 - 176], [1034, rigaT - 44], [718, rigaT - 18]], { fy: 0.25, bordo: 9, cb: PAPER, ombra: [-16, 16, VOID] });
    else if (V.n) await schiera(g, Wn, 652, E1 - 170, 400, rigaT - 76 - (E1 - 170), { max: 4, scala: 30, bordo: 7 });
    inclinato(g, 0, E0, ang, () => {
      const a = targa(g, !V.n ? 'Nessun superstite' : V.nomiTitolo ? 'Vincono' : 'Vince', 40, 26, 40, { bg: L1, fg: L0 });
      if (V.n) targa(g, D.ucc(Wn.reduce((n, t) => n + (t.kills || 0), 0)), 40 + a + 6, 26, 40, { bg: key, fg: ink });
      righe(g, b, 40, by, 0.62, { col: L1, ombra: key });
      nn.forEach((l, k) => scrivi(g, l, 44, bl + 54 + k * 36, 30, 0.75, { col: KS }));
    });
    // i più pericolosi: una riga sola, dall'etichetta in poi (o sotto l'etichetta, se i nomi sono lunghi)
    if (top.length) {
      const e = targa(g, et, 40, rigaB - 40 - (due ? 56 : 0), 30, { bg: key, fg: ink }), x0 = due ? 44 : 40 + e + 30, sp = (due ? 990 : 1040 - x0), piu = Math.max(0, Math.min(ks * 2.4, (sp - lunga(ks)) / Math.max(1, top.length - 1))); let px = x0;
      const nomi = top.reduce((n, t) => n + largo(g, up(t.name), ks, 0.62), 0), resto = lunga(ks) - nomi, tetto = lunga(ks) > sp ? (sp - resto) / top.length : 1e9;
      top.forEach((t) => { const n = tronca(g, up(t.name), tetto, ks, 0.62); px += scrivi(g, String(t.kills), px, rigaB, ks, 0.62, { col: KS }) + ks * 0.24; px += scrivi(g, n, px, rigaB, ks, 0.62, { col: L1 }) + ks * 0.9 + piu; });
    }
    // la riga di chi condivide, o la domanda del gioco
    if (extra.tu) inclinato(g, 0, 1262, -0.02, () => { g.fillStyle = key; para(g, -20, 0, W + 60, 110, 0); g.fill(); const t = up(extra.tu); scrivi(g, t, 44, 53, adatta(g, t, 990, 46, 0.75), 0.75, { col: ink }); });
    else scrivi(g, 'CHI RESTERÀ IN PIEDI?', 44, 1320, 36, 0.75, { col: KS });
    return c;
  }

  /* ---------- la carta ----------
   * L'idea: un oggetto da avere. La carta è posata storta sul tavolo nero, grande quasi quanto il foglio, col volto a tutta
   * carta virato nel colore della rarità; il nome esce dalla cornice, la rarità è una targa a cavallo dell'angolo, dietro
   * la sua parola enorme tagliata dal bordo. La leggendaria è di lamina d'oro. */
  async function carta(x, rar) {
    await pronto(); const [c, g] = canvas(), leg = rar.k === 'leggendaria';
    const col = { comune: '#b9b6ae', rara: '#5db8f2', epica: '#b784f5', leggendaria: '#f0c453' }[rar.k] || KEY(), omb = leg ? ORO2 : scura(col, 0.45);
    raggiera(g, 540, 640, 18, VOID, scura(col, 0.8), 0.1);
    inclinato(g, 0, 0, -0.16, () => { const t = up(rar.nome), s = adatta(g, t, 1500, 470, 0.62); scrivi(g, t, -150, 330, s, 0.62, { col: scura(col, 0.62) }); scrivi(g, t, 60, 1470, s, 0.62, { col: scura(col, 0.62) }); });
    retino(g, 0, 700, W, 650, scura(col, 0.5), 22, -3, 8, 1, 1);
    const CW = 760, CH = 1050, X = -CW / 2, Y = -CH / 2, cut = 64, traccia = (d, k) => tagliato(g, X + d, Y + d, CW - d * 2, CH - d * 2, k);
    g.save(); g.translate(546, 612); g.rotate(0.05);
    g.fillStyle = omb; tagliato(g, X + 30, Y + 30, CW, CH, cut); g.fill();
    if (leg) await oro(g, () => traccia(0, cut)); else { g.fillStyle = col; traccia(0, cut); g.fill(); g.save(); traccia(0, cut); g.clip(); g.fillStyle = chiara(col, 0.6); poli(g, [[X, Y + 140], [X + 300, Y], [X + 420, Y], [X, Y + 260]]); g.fill(); poli(g, [[X + CW, Y + CH - 300], [X + CW, Y + CH - 180], [X + CW - 260, Y + CH], [X + CW - 400, Y + CH]]); g.fill(); g.restore(); }
    g.fillStyle = VOID; traccia(20, cut - 8); g.fill();
    // il volto a tutta carta, coi riflessi netti della plastica (nel colore della rarità: sul nero restano inchiostro, non grigio)
    const nome = up(x.name).trim(), b = blocco(g, x.name, CW + 40, nome.length <= 3 ? 300 : nome.length <= 5 ? 250 : 200, 0.62, 70), nl = b.r.length, lh = Math.round(b.s * 0.8), PH = 196 + Math.round(b.s * 0.94) + (nl - 1) * lh, FB = Y + CH - 24 - PH;
    g.save(); traccia(30, cut - 12); g.clip();
    await ritaglio(g, Object.assign({ color: scura(col, 0.5) }, x), [[X + 30, Y + 30], [X + CW - 30, Y + 30], [X + CW - 30, FB + 90], [X + 30, FB + 90]], { fy: 0.22, toniRiserva: [VOID, scura(col, 0.55), col, chiara(col, 0.55), PAPER] });
    g.globalCompositeOperation = 'screen'; g.fillStyle = scura(leg ? ORO : col, 0.62); poli(g, [[X + 120, Y], [X + 300, Y], [X - 60, Y + 620], [X - 240, Y + 620]]); g.fill(); poli(g, [[X + 350, Y], [X + 400, Y], [X + 40, Y + 620], [X - 10, Y + 620]]); g.fill(); g.globalCompositeOperation = 'source-over';
    // il pannello dei numeri, tagliato storto
    g.fillStyle = VOID; poli(g, [[X, FB + 70], [X + CW, FB - 10], [X + CW, Y + CH], [X, Y + CH]]); g.fill();
    retino(g, X + CW * 0.4, FB, CW * 0.6, PH + 40, scura(col, 0.6), 18, -3, 6, 1, 1);
    g.restore();
    if (leg) await oro(g, () => poli(g, [[X + 20, FB + 55], [X + CW - 20, FB - 25], [X + CW - 20, FB - 7], [X + 20, FB + 73]])); else { g.fillStyle = col; poli(g, [[X + 20, FB + 55], [X + CW - 20, FB - 25], [X + CW - 20, FB - 7], [X + 20, FB + 73]]); g.fill(); }
    const cw = (CW - 96) / 3;
    [[x.partite, x.partite === 1 ? 'partita' : 'partite'], [x.vittorie, x.vittorie === 1 ? 'vittoria' : 'vittorie'], [x.uccisioni, x.uccisioni === 1 ? 'eliminazione' : 'eliminazioni']].forEach((s, k) => {
      const sx = X + 52 + k * cw, n = String(s[0] == null ? 0 : s[0]); scrivi(g, n, sx, Y + CH - 86, adatta(g, n, cw - 24, 104, 0.62), 0.62, { col });
      const l = up(s[1]); scrivi(g, l, sx, Y + CH - 46, adatta(g, l, cw - 16, 31, 0.75), 0.75, { col: PAPER });
    });
    // il nome, storto, che esce dalla cornice
    inclinato(g, X - 40, FB + 66, -0.108, () => { righe(g, b, 0, Math.round(b.s * 0.8), 0.62, { col: PAPER, bordo: Math.max(7, Math.round(b.s * 0.05)), ombra: leg ? ORO : col, d: Math.round(b.s * 0.06) }); });
    // la rarità: la targa a cavallo dell'angolo e i rombi
    const rombi = { rara: 1, epica: 2, leggendaria: 3 }[rar.k] || 0;
    if (leg) { const tw = largo(g, up(rar.nome), 50, 0.75) + 50 + 17; g.fillStyle = VOID; para(g, X - 34 + 8, Y - 30 + 8, tw, 71, 17); g.fill(); await oro(g, () => para(g, X - 34, Y - 30, tw, 71, 17)); scrivi(g, up(rar.nome), X - 34 + 35, Y - 30 + 53, 50, 0.75, { col: VOID }); }
    else targa(g, rar.nome, X - 34, Y - 30, 50, { bg: col, fg: VOID, ombra: VOID });
    for (let k = 0; k < rombi; k++) { const rx = X + CW - 70 - k * 62, ry = Y + 84; g.fillStyle = VOID; poli(g, [[rx, ry - 38], [rx + 32, ry], [rx, ry + 38], [rx - 32, ry]]); g.fill(); g.fillStyle = leg ? ORO : col; poli(g, [[rx, ry - 27], [rx + 22, ry], [rx, ry + 27], [rx - 22, ry]]); g.fill(); }
    g.restore();
    await piede(g, 'ALBUM DEI CONCORRENTI', PAPER, leg ? ORO : col, false);
    return c;
  }

  /* ---------- il trofeo ----------
   * L'idea: il trofeo fotografato nella sala, sul suo piedistallo, a tutta pagina; dal basso sale una massa nella tinta
   * (d'oro per «Leggenda») e il nome ci sta sopra enorme, con la descrizione su una lastra nera e il timbro in alto.
   * Senza il 3D: uno scudo a sei lati gigante, storto, che esce dal foglio, con l'emblema in due toni. */
  async function trofeo(t, quando) {
    await pronto(); const [c, g] = canvas(), leg = t.id === 'leggenda', key = KEY(), ink = KEYINK(), T = FXA().trofei || {};
    const f = await foto({ scena: 'sala', trofeo: t.id, posa: { o: [0, 6.8, -1], r: 38, az: -0.1, el: 0.06, fov: 30, asp: 0.8, sy: 0.3 } });
    if (f) g.drawImage(f, 0, 0, W, H);
    else {
      raggiera(g, 640, 470, 16, scura(key, 0.66), scura(key, 0.2), 0.15); retino(g, 0, 0, W, 960, VOID, 20, -2, 8, 1, -1);
      schegge(g, 0, 130, 330, 640, 12, PAPER, 6); schegge(g, 0, 130, 300, 640, 8, key, 14);
      const im = (await loadImg(T[t.id])) || (await loadImg(T.coppa)), R = 440;
      g.save(); g.translate(650, 466); g.rotate(0.13);
      esagono(g, -34, 34, R); g.fillStyle = VOID; g.fill(); esagono(g, 0, 0, R); g.fillStyle = PAPER; g.fill(); esagono(g, 0, 0, R - 34); g.fillStyle = VOID; g.fill();
      if (leg) await oro(g, () => esagono(g, 0, 0, R - 60)); else { esagono(g, 0, 0, R - 60); g.fillStyle = PAPER; g.fill(); }
      g.save(); esagono(g, 0, 0, R - 60); g.clip(); retino(g, -R, -R, R * 2, R * 2, leg ? '#7a5210' : key, 22, -2, 9, 0.3, 1); g.restore();
      g.rotate(-0.13 - 0.05);
      if (im) { const s = Math.min(610 / im.naturalWidth, 610 / im.naturalHeight), iw = im.naturalWidth * s, ih = im.naturalHeight * s; g.drawImage(pulisci(im), -iw / 2, -ih / 2 - 30, iw, ih); }
      else scrivi(g, '★', 0, 120, 420, 1, { al: 'c', col: VOID });
      g.restore();
    }
    // quanto è alta la massa lo decidono il nome e le righe della descrizione
    const b = blocco(g, t.nome, 1000, 270, 0.62, 90); body(g, 35, 600); const dr = spezza(g, t.desc || '', 900, 3), n = Math.max(1, dr.length), dw = Math.max.apply(0, [200].concat(dr.map((l) => g.measureText(l).width)));
    const E0 = 1030 - (n - 1) * 45 - (b.r.length - 1) * Math.round(b.s * 0.8), E1 = E0 - 120, ang = Math.atan2(E1 - E0, W), massa = () => poli(g, [[0, E0], [W, E1], [W, H], [0, H]]);
    g.save(); poli(g, [[0, E0 - 150], [W, E1 - 150], [W, E1], [0, E0]]); g.clip(); retino(g, 0, E1 - 150, W, 280, VOID, 17, -3, 9, 0, 1); g.restore();
    if (leg) await oro(g, massa); else { g.fillStyle = key; massa(); g.fill(); }
    g.save(); massa(); g.clip(); retino(g, 400, 900, 720, 480, leg ? ORO2 : scura(key, 0.3), 22, -3, 9, 1, 1); g.restore();
    g.fillStyle = VOID; poli(g, [[0, E0 - 22], [W, E1 - 22], [W, E1 + 2], [0, E0 + 2]]); g.fill();
    inclinato(g, 0, E0, ang, () => {
      const by = Math.round(b.s * 0.7) - 56;
      if (t.cat) targa(g, t.cat, 40, by - Math.round(b.s * 0.7) - 84, 46, { bg: PAPER, fg: VOID, ombra: VOID });
      const bl = righe(g, b, 40, by, 0.62, { col: PAPER, bordo: Math.max(8, Math.round(b.s * 0.04)), ombra: VOID, d: Math.round(b.s * 0.06) });
      // la descrizione su una lastra nera, larga e alta quanto le sue righe
      if (dr.length) { g.fillStyle = VOID; para(g, 34, bl + 36, dw + 98, n * 45 + 38, 14); g.fill(); g.fillStyle = PAPER; g.textAlign = 'left'; body(g, 35, 600); dr.forEach((l, k) => g.fillText(l, 76, bl + 36 + 54 + k * 45)); }
    });
    await marchio(g, 40, 30, 104, { lastra: true, ombra: leg ? ORO : key });
    inclinato(g, 1040, 44, 0.05, () => { timbro(g, 'Trofeo sbloccato', 0, 0, 52, leg ? ORO : PAPER, { al: 'r' }); });
    targa(g, quando ? 'Sbloccato il ' + new Date(quando).toLocaleDateString('it-IT') : 'Chi resterà in piedi?', 1040, 1284, 36, { al: 'r', bg: VOID, fg: PAPER });
    return c;
  }

  /* ---------- condividere ---------- */
  function blob(c) { return new Promise((res) => c.toBlob((b) => res(b), 'image/png')); }
  // questo dispositivo sa passare un'immagine a un'altra app? Se no il pulsante dice «Scarica»
  const siCondivide = () => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File([new Blob([''])], 'x.png', { type: 'image/png' })] })); } catch (e) { return false; } };
  async function condividi(c, nome, titolo) {
    const b = await blob(c); if (!b) return 'errore';
    const file = new File([b], nome + '.png', { type: 'image/png' });
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: titolo || 'Last One Standing' }); return 'condivisa'; } }
    catch (e) { if (e && e.name === 'AbortError') return 'annullata'; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nome + '.png'; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    return 'scaricata';
  }

  /* ---------- il link della partita: configurazione compressa nell'indirizzo (senza foto) ---------- */
  const b64u = (bytes) => { let s = ''; bytes.forEach((x) => (s += String.fromCharCode(x))); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64u = (s) => { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, (c) => c.charCodeAt(0)); };
  async function pipe(bytes, Stream) { const r = new Response(new Blob([bytes]).stream().pipeThrough(new Stream('deflate-raw'))); return new Uint8Array(await r.arrayBuffer()); }
  async function codifica(cfg) {
    const lean = Object.assign({}, cfg, { cast: cfg.cast.map((t) => Object.assign({}, t, { img: '' })) });
    const raw = new TextEncoder().encode(JSON.stringify(lean));
    return typeof CompressionStream === 'function' ? 'z' + b64u(await pipe(raw, CompressionStream)) : 'j' + b64u(raw);
  }
  async function decodifica(s) {
    const kind = s[0], bytes = unb64u(s.slice(1));
    const raw = kind === 'z' ? await pipe(bytes, DecompressionStream) : bytes;
    return JSON.parse(new TextDecoder().decode(raw));
  }

  G.LOS_CARTOLINE = { locandina, vincitore, eliminazione, riepilogo, carta, trofeo, condividi, siCondivide, codifica, decodifica };
})(typeof window !== 'undefined' ? window : globalThis);
