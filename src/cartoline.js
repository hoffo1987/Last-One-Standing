/* Last One Standing — locandina e cartoline da condividere (src/cartoline.js).
 * Sei manifesti 1080×1350 (il formato dei social) usciti dalla stessa tipografia: due inchiostri, nero e tinta, su un foglio di carta.
 * REGOLE DELLA STAMPERIA
 *   le lettere   Archivo nero che riempie un blocco esatto (colosso): si sceglie la larghezza del carattere, non si lascia aria per caso
 *   tre lastre   le parole che contano sono nero, tinta e carta stampate una sull'altra e lasciate fuori registro (lastre)
 *   i volti      separati in due lastre di retino, nero e tinta, anche loro un soffio fuori registro (separa); mai coperti da una scritta
 *   il tallone   in ogni foglio il crocino di registro e i tre inchiostri (tallone), più il marchio stampato in un colore solo
 * I SEI FOGLI
 *   locandina     il cinema: la mano solleva chi ha vinto e il titolo colossale, tagliato dai bordi, affonda nel mare d'inchiostro
 *   vincitore     il volto a tutta pagina in due inchiostri, col nome in tre lastre
 *   eliminazione  il bersaglio del poligono, forato, col verbale compilato sotto
 *   riepilogo     la prima pagina di un quotidiano, edizione straordinaria, col titolo che calpesta la foto dell'arena
 *   carta         la figurina: numero gigante e la rarità scritta alta quanto il foglio
 *   trofeo        il museo di notte: il fascio della torcia sul trofeo e sul suo cartellino
 * Le fotografie vengono dal mondo 3D (LOS_PONTE.ritratto); dove manca, ogni foglio ha un disegno suo con gli stessi inchiostri.
 * Più il link per rivedere la stessa partita (seme, cast e scelte, senza foto). Tutto dalla stessa origine: la tela resta pulita. */
(function (G) {
  'use strict';
  if (typeof document === 'undefined') return;
  const W = 1080, H = 1350, PI = Math.PI, VOID = '#0a0a0c', PAPER = '#f7f5f0', ROSSO = 'hsl(356 87% 50%)';
  const css = (v, d) => { try { return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || d; } catch (e) { return d; } };
  const up = (s) => String(s == null ? '' : s).toUpperCase(), oggi = () => new Date().toLocaleDateString('it-IT'), FXA = () => (G.LOS_ASSETS && G.LOS_ASSETS.fx) || {};
  const genre = (t, m, f, n) => (t && t.gender === 'F' ? f : t && t.gender === 'N' ? n : m), quanti = (n, uno, tanti) => n + ' ' + (n === 1 ? uno : tanti);
  // gli inchiostri del foglio: gli stessi sei toni delle fotografie 3D. ch: il tema chiaro
  const tinte = (h, s) => { s = s == null ? 1 : s; const c = (a, b) => 'hsl(' + h + ' ' + a * s + '% ' + b + '%)'; return { key: c(92, 54), scuro: c(88, 25), buio: c(70, 11), chiaro: c(96, 74), h }; };
  function inchiostri() { const T = tinte(parseFloat(css('--h', '38')) || 38); T.key = css('--key', T.key); T.su = css('--key-ink', VOID); T.ch = /^#f/i.test(css('--lastra', VOID)); return T; }
  // la tinta per le scritte piccole sul nero: la stessa se è già chiara; viola, blu e rossi salgono di un tono
  const luce = (K) => { const c = rgb(K.key); return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722 > 125 ? K.key : 'hsl(' + K.h + ' 96% 70%)'; };
  // niente resta appeso: una promessa che non si chiude entro «ms» vale null (rete ferma, 3D bloccato, caratteri che non arrivano)
  const entro = (p, ms) => new Promise((res) => { let fatto = false; const fine = (v) => { if (!fatto) { fatto = true; clearTimeout(t); res(v == null ? null : v); } }, t = setTimeout(() => fine(null), ms); Promise.resolve(p).then(fine, () => fine(null)); });
  const carica = (src) => entro(new Promise((res) => { if (!src) return res(null); const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = () => res(null); im.src = src; }), 6000);
  const tela = (w, h, letta) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return [c, c.getContext('2d', letta ? { willReadFrequently: true } : undefined)]; };
  const foglio = (col) => { const [c, g] = tela(W, H); g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillRect(0, 0, W, H); return [c, g]; };
  const [, _g] = tela(1, 1, true), rgb = (col) => { _g.fillStyle = '#000'; _g.fillStyle = col; _g.fillRect(0, 0, 1, 1); return _g.getImageData(0, 0, 1, 1).data; };

  /* ---------- le lettere ----------
   * Archivo va da strettissimo (62%) a largo (125%). Dove il browser non sa cambiare larghezza si stringe a mano. */
  const LARGHI = [['extra-condensed', 0.625], ['condensed', 0.75], ['semi-condensed', 0.875], ['normal', 1], ['semi-expanded', 1.125], ['expanded', 1.25]];
  let NATIVO = true, ALTA = 0.7; const FT = () => css('--f-titolo', 'Archivo, sans-serif'), FB = () => css('--f-body', 'Figtree, sans-serif');
  async function pronto() {
    try { await entro(Promise.all(['italic 900 80px Archivo', '900 80px Archivo', '600 30px Figtree'].map((f) => document.fonts.load(f))), 2500); } catch (e) { /* si disegna lo stesso */ }
    const m = (i) => { carattere(_g, 100, i); return _g.measureText('HAMBURGEFONS').width; }; NATIVO = true; NATIVO = m(0) < m(3) * 0.85; carattere(_g, 200, 0); ALTA = (_g.measureText('H').actualBoundingBoxAscent || 140) / 200;
  }
  // i: quale larghezza. Restituisce di quanto stringere a mano
  function carattere(g, size, i, dritto) { try { g.fontStretch = NATIVO ? LARGHI[i][0] : 'normal'; } catch (e) { /* niente */ } g.font = (dritto ? '' : 'italic ') + '900 ' + size + 'px ' + FT(); try { g.letterSpacing = (-size * 0.012).toFixed(2) + 'px'; g.wordSpacing = (size * 0.09).toFixed(2) + 'px'; } catch (e) { /* niente */ } return NATIVO ? 1 : LARGHI[i][1]; }
  function lettura(g, size, peso) { try { g.fontStretch = 'normal'; g.letterSpacing = g.wordSpacing = '0px'; } catch (e) { /* niente */ } g.font = (peso || 600) + ' ' + size + 'px ' + FB(); }
  // la larghezza dell'inchiostro (non dello spazio) e quanto sporge a sinistra
  function misura(t, size, i, dritto) { const k = carattere(_g, size, i, dritto), m = _g.measureText(t), l = m.actualBoundingBoxLeft || 0, r = m.actualBoundingBoxRight; return { l: l * k, w: ((r == null ? m.width : r) + l) * k, k }; }
  /* un blocco di lettere: { t, size, i, sx, w, h, l }. h è l'altezza delle maiuscole. */
  function pronte(t, h, i, sx, dritto) { const size = h / ALTA, m = misura(t, size, i, dritto); return { t, size, i, dritto, sx: (sx || 1) * m.k, l: m.l * (sx || 1), w: m.w * (sx || 1), h }; }
  // colosso: il testo riempie w × h. Sceglie la larghezza del carattere più vicina e tira il resto, dentro i limiti (tira: [min, max])
  function colosso(t, w, h, o) {
    o = o || {}; const T = o.tira || [0.78, 1.3]; let B = null;
    LARGHI.forEach((_, i) => { if (o.fino != null && i > o.fino) return; const p = pronte(t, h, i, 1, o.dritto), r = w / p.w; if (!B || Math.abs(Math.log(r)) < Math.abs(Math.log(B.r))) B = { r, i }; });
    if (B.r >= T[0]) return pronte(t, h, B.i, Math.min(T[1], B.r), o.dritto);
    return pronte(t, Math.floor(h * B.r / T[0]), B.i, T[0], o.dritto); // troppo lungo: si abbassa, ma non esce mai
  }
  // una riga che sta in max: alta h, o quanto basta per entrarci
  function sta(t, h, i, max, dritto) { const p = pronte(t, h, i, 1, dritto); return !max || p.w <= max ? p : p.w * 0.84 <= max ? pronte(t, h, i, max / p.w, dritto) : pronte(t, Math.max(8, h * max / (p.w * 0.84)), i, 0.84, dritto); }
  // il blocco sul foglio: x è il bordo sinistro dell'inchiostro, y la linea di base. b: spessore del contorno, che fa da lastra
  function batti(g, p, x, y, col, b) {
    g.save(); g.translate(x + p.l, y); g.scale(p.sx, 1); carattere(g, p.size, p.i, p.dritto); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    if (b) { g.lineJoin = 'miter'; g.miterLimit = 2.6; g.lineWidth = b * 2; g.strokeStyle = col; g.strokeText(p.t, 0, 0); } g.fillStyle = col; g.fillText(p.t, 0, 0); g.restore();
  }
  // LE TRE LASTRE: righe [{ p, x, y }], prima tutto il nero, poi la tinta, poi la carta. d: quanto sono fuori registro
  function lastre(g, R, o) {
    const d = o.d; if (o.nero !== null) R.forEach((r) => batti(g, r.p, r.x + d * (o.nx == null ? 0.15 : o.nx), r.y + d * (o.ny == null ? 0.55 : o.ny), o.nero || VOID, o.b));
    R.forEach((r) => batti(g, r.p, r.x + d * (o.tx == null ? -1 : o.tx), r.y + d * (o.ty == null ? 0.8 : o.ty), o.tinta)); R.forEach((r) => batti(g, r.p, r.x, r.y, o.carta || PAPER));
  }
  // una dicitura: riga condensata, con o senza lastra attorno. o: col, piastra, b, al ('r','c'), max, i, dritto. Restituisce la larghezza
  function dico(g, t, x, y, h, o) {
    o = o || {}; const p = sta(up(t), h, o.i == null ? 1 : o.i, o.max, o.dritto), x0 = o.al === 'r' ? x - p.w : o.al === 'c' ? x - p.w / 2 : x;
    if (o.piastra) batti(g, p, x0, y, o.piastra, o.b || Math.round(h * 0.36)); batti(g, p, x0, y, o.col || PAPER); return p.w;
  }
  // un nome in una o due righe: due quando così le lettere vengono molto più grandi. Una parola sola lunghissima si spezza col trattino
  function spezzaNome(nome, w, h, soglia) {
    const t = up(nome).trim().replace(/\s+/g, ' '), una = pronte(t, h, 0).w * 0.78; if (una <= w * (soglia || 1.25)) return [t]; let ws = t.split(' ');
    if (ws.length < 2) { if (t.length < 14) return [t]; const m = Math.ceil(t.length / 2); return [t.slice(0, m) + '-', t.slice(m)]; }
    let B = null; for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' '), m = Math.max(pronte(a, 100, 0).w, pronte(b, 100, 0).w); const c = Math.min(pronte(a, 100, 0).w, pronte(b, 100, 0).w); if (!B || m < B.m) B = { m, c, r: [a, b] }; } return B.c < B.m * 0.34 && t.length < 16 ? [t] : B.r; // «LA / SQUADRA 7» no: una parolina non fa una riga
  }
  // testo da leggere, spezzato in righe col carattere già scelto; quel che non sta finisce coi puntini
  function paragrafo(g, text, max, righe) {
    const out = []; let r = ''; String(text).split(/\s+/).filter(Boolean).forEach((w) => { const t = r ? r + ' ' + w : w; if (r && g.measureText(t).width > max) { out.push(r); r = w; } else r = t; }); if (r) out.push(r);
    if (out.length > righe) { out.length = righe; let l = out[righe - 1]; while (l.length > 2 && g.measureText(l + '…').width > max) l = l.slice(0, -1); out[righe - 1] = l.replace(/[\s,.;:]+(\S{1,2})?$/, '') + '…'; } return out;
  }
  const scriviRighe = (g, rr, x, y, lh, col) => { g.fillStyle = col; g.textAlign = 'left'; rr.forEach((l, k) => g.fillText(l, x, y + k * lh)); };

  /* ---------- le forme ---------- */
  const poli = (g, p, col) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); if (col) { g.fillStyle = col; g.fill(); } };
  const cerchio = (g, x, y, r, col) => { g.beginPath(); g.arc(x, y, r, 0, 2 * PI); if (col) { g.fillStyle = col; g.fill(); } };
  const lastra = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const storto = (g, x, y, a, fn) => { g.save(); g.translate(x, y); g.rotate(a); const r = fn(); g.restore(); return r; };
  const caso = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
  // il retino: pallini su una griglia girata, grandi quanto dice f(x, y) da 0 a 1
  function retino(g, x, y, w, h, col, passo, f) {
    const a = 0.6, ca = Math.cos(a), sa = Math.sin(a), R = Math.hypot(w, h) / 2 + passo, cx = x + w / 2, cy = y + h / 2; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = col; g.beginPath();
    for (let v = -R; v < R; v += passo) for (let u = -R; u < R; u += passo) { const px = cx + u * ca - v * sa, py = cy + u * sa + v * ca; if (px < x - passo || px > x + w + passo || py < y - passo || py > y + h + passo) continue; const r = Math.max(0, Math.min(1, f(px, py))) * passo * 0.72; if (r < 0.7) continue; g.moveTo(px + r, py); g.arc(px, py, r, 0, 2 * PI); }
    g.fill(); g.restore();
  }
  // un crocino di registro
  function crocino(g, x, y, r, col) { g.save(); g.strokeStyle = col; g.lineWidth = 3; cerchio(g, x, y, r * 0.6); g.stroke(); g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke(); g.restore(); }
  // il tallone della stamperia: crocino e i tre inchiostri, il secondo già scivolato. x è il bordo destro
  function tallone(g, x, y, key, col, fondo) { const s = 20; [VOID, key, PAPER].forEach((c, i) => { const px = x - (3 - i) * (s + 7) + 7, py = y - s / 2 + (i === 1 ? 5 : 0); lastra(g, px - 3, py - 3, s + 6, s + 6, col); lastra(g, px, py, s, s, c); }); crocino(g, x - 3 * (s + 7) - 16, y, 17, col); return 3 * (s + 7) + 33; }
  // il marchio in un inchiostro solo, alto h; se l'immagine manca, scritto. Restituisce la larghezza
  async function marchio(g, x, y, h, col, o) {
    o = o || {}; const A = (G.LOS_ART && G.LOS_ART.assets) || {}, im = await carica(A.logo), n = (im && im.naturalWidth) || 0;
    if (!n) return dico(g, 'Last One Standing', x, y + h * 0.7, h * 0.46, { col, al: o.al, i: 1 });
    const w = n * h / im.naturalHeight, x0 = o.al === 'r' ? x - w : x, [c, q] = tela(w * 2, h * 2, true); q.drawImage(im, 0, 0, c.width, c.height);
    try { const d = q.getImageData(0, 0, c.width, c.height), p = d.data, k = rgb(col); for (let i = 0; i < p.length; i += 4) { const l = (p[i] * 77 + p[i + 1] * 150 + p[i + 2] * 29) >> 8; p[i + 3] = l < 60 ? 0 : p[i + 3]; p[i] = k[0]; p[i + 1] = k[1]; p[i + 2] = k[2]; } q.putImageData(d, 0, 0); } catch (e) { /* resta a colori */ }
    g.drawImage(c, x0, y, w, h); return w;
  }

  /* ---------- le fotografie ---------- */
  async function foto(o) { try { const P = G.LOS_PONTE; return P && P.ritratto ? (await entro(P.ritratto(Object.assign({ w: W, h: H }, o)), 5000)) || null : null; } catch (e) { return null; } }
  /* la stessa fotografia, anche senza cielo: { tutta, figura }. Il secondo scatto spegne il cielo; dove i due sono diversi c'era il cielo,
   * e lì la figura è bucata: così le scritte le passano dietro. Se qualcosa non va resta la fotografia intera (figura: null) */
  async function scontorno(luogo, o) {
    const tutta = await foto(o); if (!tutta) return null; let figura = null;
    try {
      const M = G.LOS_MONDO, L = M.luoghi[luogo], cielo = L.scena.children.find((m) => m.renderOrder === -1000), q = Object.assign({ w: W, h: H }, o, { luogo }); if (!cielo) return { tutta, figura };
      const a = M.ritratto(q); cielo.visible = false; let b; try { b = M.ritratto(q); } finally { cielo.visible = true; } const A = await entro(a, 4000), B = await entro(b, 4000);
      if (A && B) { const w = B.width, h = B.height, g = B.getContext('2d'), da = A.getContext('2d').getImageData(0, 0, w, h).data, db = g.getImageData(0, 0, w, h), p = db.data; let via = 0;
        for (let i = 0; i < p.length; i += 4) if (Math.abs(da[i] - p[i]) + Math.abs(da[i + 1] - p[i + 1]) + Math.abs(da[i + 2] - p[i + 2]) > 26) { p[i + 3] = 0; via++; }
        if (via > w * h * 0.04) { g.putImageData(db, 0, 0); figura = B; figura.segni = A.segni; } }
    } catch (e) { figura = null; } return { tutta, figura };
  }

  /* ---------- i volti ---------- */
  // la foto vera (vera: true) o quella di riserva (stesso concorrente, stessa faccia), con l'altezza degli occhi. fascia: la striscia degli occhi
  async function volto(t, fascia) {
    const LK = G.LOS_LOOK, src0 = t.img, vera = await carica(src0), ok = LK && LK.fx && LK.pickFor; let src = src0, im = vera, occhi = null;
    if (!im) { src = ok ? (fascia && LK.pickFor(LK.fx.occhi, t.gender, t.id)) || LK.pickFor(LK.fx.volti, t.gender, t.id) : ''; im = await carica(src || ''); }
    try { if (im && G.LOS_OCCHI) occhi = await entro(G.LOS_OCCHI.locate(src), 2500); } catch (e) { /* si inquadra a occhio */ }
    return { im, vera: !!vera, x: occhi ? occhi.x : 0.5, y: occhi ? occhi.y : vera ? 0.38 : 0.5 };
  }
  // dove cade l'immagine: copre w × h con gli occhi il più vicino possibile alla quota qy (e a metà larghezza). zoom: nei riquadri piccoli ci si avvicina
  function inquadra(v, w, h, qy, zoom) { const iw = v.im.naturalWidth || v.im.width, ih = v.im.naturalHeight || v.im.height, s = Math.max(w / iw, h / ih) * (zoom || 1), x = Math.min(0, Math.max(w - iw * s, w / 2 - v.x * iw * s)), y = Math.min(0, Math.max(h - ih * s, qy * h - v.y * ih * s)); return [x, y, iw * s, ih * s]; }
  /* SEPARA: l'immagine in lastre di retino. Ogni lastra è [colore, soglia, verso]: stampa dove la luce è sotto la soglia (verso 1) o sopra (-1).
   * Prima si tira il contrasto, generale e di zona: con due inchiostri una faccia si riconosce solo se gli occhi e la bocca staccano */
  function separa(v, w, h, L, o) {
    o = o || {}; w = Math.round(w); h = Math.round(h);
    try {
      const [, x] = tela(w, h, true), q = inquadra(v, w, h, o.qy == null ? 0.42 : o.qy, o.zoom); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(v.im, q[0], q[1], q[2], q[3]);
      const p = x.getImageData(0, 0, w, h).data, n = w * h, l = new Float32Array(n), hist = new Uint32Array(256); for (let i = 0, j = 0; i < n; i++, j += 4) { l[i] = p[j] * 0.3 + p[j + 1] * 0.59 + p[j + 2] * 0.11; hist[l[i] | 0]++; }
      let lo = 0, hi = 255, acc = 0; for (let k = 0; k < 256; k++) { acc += hist[k]; if (acc < n * 0.03) lo = k; if (acc < n * 0.95) hi = k; } if (hi - lo < 40) { lo = 0; hi = 255; }
      const pw = Math.max(4, Math.round(w / 34)), ph = Math.max(4, Math.round(h / 34)), [c2, x2] = tela(pw, ph); x2.imageSmoothingQuality = 'high'; x2.drawImage(x.canvas, 0, 0, pw, ph); x.drawImage(c2, 0, 0, w, h); const z = x.getImageData(0, 0, w, h).data, zona = o.zona == null ? 0.4 : o.zona;
      for (let i = 0, j = 0; i < n; i++, j += 4) { const m = z[j] * 0.3 + z[j + 1] * 0.59 + z[j + 2] * 0.11; l[i] = (l[i] - lo + (l[i] - m) * zona) / (hi - lo); }
      // quanto nero e quanta carta: se una faccia è troppo scura (o troppo chiara) le soglie si spostano, così resta una faccia e non una macchia
      const li = Array.from(l.filter((_, i) => i % 7 === 0)).sort((a, b) => a - b), quota = (k) => li[Math.floor(k * (li.length - 1))];
      return L.map((s, k) => { if ((s[2] || 1) > 0) s = [s[0], Math.min(s[1], k === L.findIndex((q) => q[0] === VOID) ? Math.max(0.13, quota(0.5)) : Math.max(0.3, quota(0.8))), 1]; else s = [s[0], Math.max(Math.min(s[1], quota(0.93)), 0.5), -1];
        return (() => { const [c, g] = tela(w, h), d = g.createImageData(w, h), D = d.data, col = rgb(s[0]), a = [0.6, 1.05, 0.25][k % 3], f = 2 * PI / (o.passo || 9), ca = Math.cos(a) * f, sa = Math.sin(a) * f, am = o.grana == null ? 0.2 : o.grana, so = s[1], ve = s[2] || 1;
        for (let j = 0, i = 0; j < h; j++) for (let u = 0; u < w; u++, i++) if ((l[i] + Math.cos(u * ca + j * sa) * Math.cos(j * ca - u * sa) * am - so) * ve < 0) { const e = i * 4; D[e] = col[0]; D[e + 1] = col[1]; D[e + 2] = col[2]; D[e + 3] = 255; }
        g.putImageData(d, 0, 0); return c; })(); });
    } catch (e) { return null; }
  }
  // un volto stampato dentro un riquadro: fondo, poi le lastre, ognuna spostata di quanto dice la sua terza coppia. forma: il ritaglio (altrimenti il rettangolo)
  async function stampaVolto(g, t, x, y, w, h, fondo, L, o) {
    o = o || {}; const v = await volto(t, o.fascia), S = v.im && separa(v, w, h, L, o); g.save(); if (o.forma) o.forma(); else { g.beginPath(); g.rect(x, y, w, h); } g.clip(); lastra(g, x, y, w, h, fondo);
    if (S) S.forEach((c, i) => { const s = L[i][3] || [0, 0]; g.drawImage(c, x + s[0], y + s[1]); }); else if (v.im) { const q = inquadra(v, w, h, 0.42); g.drawImage(v.im, x + q[0], y + q[1], q[2], q[3]); } else { const p = colosso(up((t.name || '?').slice(0, 2)), w * 0.6, h * 0.36); batti(g, p, x + (w - p.w) / 2, y + h * 0.62, L[0][0]); }
    g.restore(); return v;
  }

  /* ---------- l'oro delle leggendarie: tre colpi netti di luce e la lamina ---------- */
  const ORO = tinte(43); ORO.key = '#f0bd45'; ORO.scuro = '#6f4708'; ORO.chiaro = '#ffe7a3'; ORO.su = VOID;
  async function oro(g, traccia) {
    traccia(); g.save(); g.clip(); g.fillStyle = ORO.key; g.fillRect(-W, -H, W * 3, H * 3); [[-0.2, 210, '#ffdf86'], [0.16, 60, '#ffdf86'], [0.55, 330, '#d99a28'], [0.92, 90, '#ffdf86'], [1.25, 240, '#d99a28']].forEach(([k, s, c]) => poli(g, [[W * k + 500, -200], [W * k + 500 + s, -200], [W * k - 300 + s, H + 200], [W * k - 300, H + 200]], c));
    const im = await carica(FXA().foil), p = im && g.createPattern(im, 'repeat'); if (p) { g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.45; g.fillStyle = p; g.fillRect(-W, -H, W * 3, H * 3); } g.restore();
  }

  /* ---------- i dati ---------- */
  // chi ha vinto, gli altri in ordine di classifica, i numeri
  function conti(SIM, theme) {
    const by = Object.fromEntries(SIM.tributes.map((t) => [t.id, t])), Wn = (SIM.winners || []).map((id) => by[id]).filter(Boolean);
    const altri = SIM.tributes.filter((t) => !Wn.includes(t)).sort((a, b) => (a.rank || 999) - (b.rank || 999)), somma = (l) => l.reduce((n, t) => n + (t.kills || 0), 0), soft = !!(theme && theme.soft);
    return { by, Wn, altri, morti: somma(SIM.tributes), loro: somma(Wn), soft, n: SIM.tributes.length, giorni: quanti(SIM.days, 'giorno', 'giorni'), ucc: (n) => (soft ? quanti(n, 'eliminazione', 'eliminazioni') : quanti(n, 'uccisione', 'uccisioni')) };
  }
  // chi ha vinto, in parole: titolo, etichetta, e i nomi da mettere a parte quando il titolo è la squadra. corti: quante lettere reggono come titolo
  function chi(D, corti) {
    const Wn = D.Wn, w0 = Wn[0]; if (!Wn.length) return { n: 0, tt: 'L’arena ha vinto', label: 'Nessun superstite', nomi: '' };
    if (Wn.length === 1) return { n: 1, tt: w0.name, label: genre(w0, 'Ultimo in piedi', 'Ultima in piedi', 'Ultimə in piedi'), nomi: '' };
    const stessa = w0.team != null && Wn.every((t) => t.team === w0.team), insieme = Wn.map((t) => t.name).join(' & '), ultimi = Wn.every((t) => t.gender === 'F') ? 'Ultime in piedi' : 'Ultimi in piedi';
    if (Wn.length <= 3 && insieme.length <= (corti || 22)) return { n: Wn.length, nomiTitolo: true, tt: insieme, label: stessa ? 'Vince la squadra ' + w0.team : ultimi, nomi: '' };
    return { n: Wn.length, tt: stessa ? 'La squadra ' + w0.team : 'L’alleanza', label: ultimi, nomi: Wn.map((t) => t.name).join(' · ') };
  }

  /* ---------- la locandina ----------
   * Il cinema. La mano enorme solleva chi ha vinto davanti a un disco; il titolo occupa il foglio da bordo a bordo, i bordi ne tagliano
   * la prima e l'ultima lettera, e i suoi piedi affondano nel mare d'inchiostro. Nel mare, i titoli di coda con tutti gli altri. */
  // il mare d'inchiostro: una linea netta e, davanti alle lettere, le mani di chi è rimasto sotto. Sagome nere con un filo di carta attorno. q: quanto sono grandi (con un titolo su due righe si fanno piccole, o se lo mangiano)
  function mare(g, y, filo, q) {
    const tratto = (P, x, y, a, l, w, b) => { // un dito: due falangi che si piegano, la punta stretta
      const c = Math.cos, s = Math.sin, p = (px, py, an, k) => [[px + c(an) * k, py + s(an) * k], [px - c(an) * k, py - s(an) * k]], x1 = x + s(a) * l * 0.55, y1 = y - c(a) * l * 0.55, x2 = x1 + s(a + b) * l * 0.5, y2 = y1 - c(a + b) * l * 0.5, A = p(x, y, a, w), B = p(x1, y1, a + b / 2, w * 1.08), C = p(x2, y2, a + b, w * 0.42); P.push([A[1], B[1], C[1], C[0], B[0], A[0]]);
    };
    const mano = (x, h, a, v, dita) => { // x: dove esce, h: quanto è alta la mano, a: inclinazione, v: da che parte sta il pollice, dita: [apertura, piega]
      const P = [], k = h * q / 100, [ap, pi] = dita; P.push([[-15 * v, 60], [-12 * v, -40], [13 * v, -40], [17 * v, 60]], [[-13 * v, -36], [-24 * v, -74], [-20 * v, -88], [21 * v, -92], [23 * v, -72], [14 * v, -36]]); [[-17, 58, -1.1], [-5, 72, -0.25], [8, 68, 0.35], [19, 52, 1.05]].forEach(([bx, l, q]) => tratto(P, bx * v, -82, q * ap * v, l, 6.6, pi * v * (q > 0 ? 1 : 0.6))); tratto(P, 19 * v, -60, 1.0 * v, 52, 7.6, -0.5 * v);
      g.save(); g.translate(x, y + 10); g.rotate(a); g.scale(k, k); g.lineJoin = 'miter'; g.miterLimit = 3; g.lineWidth = (4 + 5 * q) / k; g.strokeStyle = filo; P.forEach((p) => { poli(g, p); g.stroke(); }); P.forEach((p) => poli(g, p, VOID)); g.restore();
    };
    [[62, 78, -0.16, 1, [0.5, 0.35]], [205, 122, 0.1, -1, [0.42, -0.2]], [352, 66, -0.3, -1, [0.6, 0.5]], [498, 96, 0.18, 1, [0.36, 0.1]], [640, 70, -0.12, 1, [0.62, 0.45]], [772, 132, -0.08, -1, [0.44, -0.15]], [905, 74, 0.28, 1, [0.5, 0.5]], [1022, 104, -0.2, 1, [0.46, 0.1]]].forEach((m) => mano(...m)); lastra(g, 0, y, W, H - y, VOID);
  }
  // i titoli di coda: fitti, giustificati, altissimi e stretti, alla misura più grande che entra in hmax. Nessuno sparisce in silenzio
  function coda(voci, w, hmax, max, min) {
    const fai = (L, h) => { const R = []; let r = [], rw = 0; const gap = h * 0.62; L.forEach(([n, t]) => { const a = n ? pronte(n, h * 0.5, 1, 0.9) : null, b = pronte(t, h, 0, 0.8), lw = (a ? a.w + h * 0.12 : 0) + b.w; if (r.length && rw + gap + lw > w) { R.push([r, rw]); r = []; rw = 0; } rw += (r.length ? gap : 0) + lw; r.push({ a, b, lw }); }); if (r.length) R.push([r, rw]); return { R, h, gap, lh: h * 1.38, alta: R.length * h * 1.38 - h * 0.38 }; };
    if (!voci.length) return { R: [], alta: 0 }; let B; for (let h = max; h >= (min || 15); h--) { B = fai(voci, h); if (B.alta <= hmax) return B; }
    for (let n = voci.length - 1; n > 0; n--) { B = fai(voci.slice(0, n).concat([['', 'E ALTRI ' + (voci.length - n)]]), min || 15); if (B.alta <= hmax) break; } return B;
  }
  function stampaCoda(g, B, x, y, w, col, col2) { B.R.forEach(([r, rw], j) => { const ultima = j === B.R.length - 1, piu = !ultima && r.length > 1 ? (w - rw) / (r.length - 1) : 0; let px = x + (w - rw - piu * (r.length - 1)) / 2; const by = y + B.h + j * B.lh; r.forEach((v) => { if (v.a) { batti(g, v.a, px, by - B.h * 0.5, col2); px += v.a.w + B.h * 0.12; } batti(g, v.b, px, by, col); px += v.b.w + B.gap + piu; }); }); }
  async function locandina(SIM, theme) {
    await pronto(); const K = inchiostri(), [c, g] = foglio(K.ch ? K.key : VOID), D = conti(SIM, theme), Wn = D.Wn, w0 = Wn[0], V = chi(D, 20);
    let sotto, lancio, voci = D.altri;
    if (!V.n) { const u = voci[0]; sotto = u ? genre(u, 'Ultimo a cadere: ', 'Ultima a cadere: ', 'Ultimə a cadere: ') + u.name : ''; voci = voci.slice(1); lancio = 'Nessuno è rimasto in piedi.'; }
    else if (V.n === 1) { sotto = 'con ' + D.ucc(w0.kills || 0); lancio = genre(w0, 'Uno è rimasto in piedi.', 'Una è rimasta in piedi.', 'Unə è rimastə in piedi.'); }
    else { sotto = V.nomi || 'con ' + D.ucc(D.loro); lancio = 'Ne restano ' + Wn.length + '.'; }
    // dal basso: il piede, la riga della partita, i titoli di coda, le onde, il titolo; quel che resta è della fotografia
    const righe = spezzaNome(V.tt, W + 60, 400, 1.3), due = righe.length > 1, C = coda(voci.map((t) => [(t.rank || '?') + 'º', up(t.name)]), 984, voci.length > 40 ? 214 : 150, voci.length <= 12 ? 38 : 32), Y1 = 1216, Y0 = Y1 - C.alta, base = Y0 - 58;
    const alte = due ? Math.min(206, (base - 700) / 2.1) : Math.min(400, base - 660), taglio = (s, l) => Math.min(38, pronte(l, 100, 1).w / pronte(s, 100, 1).w * W * 0.24);
    const R = righe.map((s) => { const a = taglio(s, s[0]), b = taglio(s, s[s.length - 1]), p = colosso(s, W + a + b, alte, { tira: [0.66, 1.5] }); return { p, a, b, piena: p.w > W }; }), cima = base - R.reduce((n, q) => n + q.p.h + 22, -22);
    R.forEach((q, i) => { q.x = q.piena ? -q.a : i ? W + q.b - q.p.w : -q.a; q.y = -R.slice(i + 1).reduce((n, z) => n + z.p.h + 22, 0); });
    const posa = Wn.length > 1 ? { o: [0, 8, 0], r: Wn.length > 3 ? 62 : 54, az: -0.2, el: 0.02, fov: 34, asp: 0.8, sy: 0.2 } : { o: [0, 9, 0], r: 40, az: -0.42, el: -0.12, fov: 34, roll: -0.1, asp: 0.8, sy: 0.19 };
    const S = V.n ? await scontorno('podio', { scena: 'podio', notte: 0, tinta: K.h, segna: [[0.2, 8.6, 0]], posa }) : { tutta: await foto({ scena: 'arena', arena: SIM.theme, tinta: K.h, notte: K.ch ? 0 : 1, posa: { o: [0, 5, 0], r: 128, az: 0.6, el: 0.26, fov: 30, asp: 0.8, sy: 0.17 } }) };
    if (S && S.figura) { const s = (S.figura.segni || [])[0] || [0.5, 0.3], cx = s[0] * W, cy = s[1] * H, R = 452; cerchio(g, cx - 26, cy + 20, R, K.ch ? VOID : K.key); cerchio(g, cx, cy, R, PAPER); retino(g, cx - R, cy - R, R * 2, R * 2, K.key, 15, (x, y) => (Math.hypot(x - cx, y - cy) > R - 8 ? 0 : (y - cy + R * 0.1) / R)); g.drawImage(S.figura, 0, 0); }
    else if (S && S.tutta) g.drawImage(S.tutta, 0, 0); else await palmo(g, K, Wn, cima);
    // il titolo colossale: ogni riga riempie il foglio e ne esce
    const a = -0.045;
    storto(g, 0, base + 24, a, () => { lastre(g, R, { d: due ? 14 : 20, b: due ? 16 : 24, tinta: K.key }); });
    mare(g, Y0 - 36, PAPER, Math.max(0.5, Math.min(1, R[R.length - 1].p.h / 380)));
    storto(g, 0, base + 24, a, () => { const y = cima - base - (due ? 34 : 44); const w = dico(g, V.label, 44, y, 44, { col: K.su, piastra: K.key, b: 17, max: 560 }); if (sotto) dico(g, sotto, 1046, y, 34, { al: 'r', col: PAPER, piastra: VOID, b: 15, max: 900 - w }); });
    stampaCoda(g, C, 48, Y0, 984, PAPER, luce(K));
    const seme = String(SIM.seed == null ? '' : SIM.seed); dico(g, [theme.name, D.giorni, D.n + ' concorrenti', D.ucc(D.morti)].concat(seme ? ['seme ' + (seme.length > 18 ? seme.slice(0, 17) + '…' : seme)] : []).join('  ·  '), W / 2, 1262, 24, { al: 'c', col: luce(K), i: 0, max: 984 });
    lastra(g, 48, 1280, 984, 3, K.key); await marchio(g, 44, 1288, 54, PAPER); dico(g, 'Chi resterà in piedi?  ' + oggi(), 1036 - 110 - 20, 1326, 22, { al: 'r', col: PAPER }); tallone(g, 1032, 1315, K.key, PAPER);
    // in cima la frase di lancio, ai due lati della mano che cala la corona
    const l1 = up(D.n + ' sono entrati.'); const w1 = dico(g, l1, 44, 84, 38, { col: PAPER, piastra: VOID, b: 15, max: 440 }); dico(g, lancio, 1036, 84, 38, { al: 'r', col: K.su, piastra: K.key, b: 15, max: 992 - w1 - 48 });
    return c;
  }
  // senza il 3D: cinque dita enormi salgono attorno al disco, e dentro al disco c'è il volto
  async function palmo(g, K, Wn, giu) {
    const cx = 540, cy = 380, R = 400; cerchio(g, cx - 26, cy + 20, R, K.ch ? VOID : K.key); cerchio(g, cx, cy, R, PAPER);
    const dito = (x, w, y, a) => storto(g, x, giu + 260, a, () => { const h = giu + 260 - y, D = [[0, 0.06], [0.12, 0.02], [0.36, 0], [0.66, 0.002], [0.9, 0.028], [1, 0.08], [0.95, 0.3], [1.02, 0.36], [0.95, 0.6], [1, 1], [0, 1], [0.05, 0.6], [-0.02, 0.36], [0.05, 0.3]], p = (k) => D.map(([u, v]) => [(u - 0.5) * (w - k * 2), v * h - h + k]); poli(g, p(0), VOID); poli(g, p(9), K.key); poli(g, [[-w * 0.26, -h * 0.965], [0, -h * 0.985], [w * 0.26, -h * 0.965], [w * 0.22, -h * 0.9], [-w * 0.22, -h * 0.9]], PAPER); });
    dito(120, 190, 220, -0.34); dito(330, 200, 60, -0.13); dito(750, 200, 60, 0.13); dito(960, 190, 220, 0.34);
    if (Wn.length) for (let i = 0; i < Math.min(3, Wn.length); i++) { const n = Math.min(3, Wn.length), r = [262, 196, 158][n - 1], x = cx + (i - (n - 1) / 2) * (r * 2 + 28), y = 350; cerchio(g, x, y, r + 14, VOID); await stampaVolto(g, Wn[i], x - r, y - r, r * 2, r * 2, PAPER, [[K.key, 0.66, 1, [-8, 6]], [VOID, 0.36]], { forma: () => cerchio(g, x, y, r) }); }
    else { const p = pronte('0', 380, 3); lastre(g, [{ p, x: cx - p.w / 2, y: 545 }], { d: 18, b: 20, tinta: K.key }); }
  }

  /* ---------- il vincitore ----------
   * Il volto, e basta: una stampa in due inchiostri che riempie il foglio, con le due lastre un soffio fuori registro. Sotto il mento
   * il nome in tre lastre, largo quanto il foglio. Le notizie stanno nel margine bianco, come le note di uno stampatore. */
  async function vincitore(SIM, theme) {
    await pronto(); const K = inchiostri(), F = K.ch ? PAPER : VOID, S = K.ch ? VOID : PAPER, [c, g] = foglio(F), D = conti(SIM, theme), Wn = D.Wn, w0 = Wn[0], V = chi(D, 22), n = V.n;
    let label = V.label, tt = V.tt, note = n === 1 ? [D.ucc(w0.kills || 0), 'su ' + D.n + ' concorrenti'] : n ? [quanti(n, 'superstite', 'superstiti'), D.ucc(D.loro)] : [D.n + ' concorrenti', D.giorni]; if (!n) { label = 'L’arena ha vinto'; tt = 'Nessun superstite'; }
    const righe = spezzaNome(tt, 1010, 250, 1.2), due = righe.length > 1, alte = due ? 148 : 250, base = 1196, PZ = righe.map((t) => colosso(t, 1010, alte, { tira: [0.7, 1.35] })), cima = base - PZ.reduce((n, p) => n + p.h + 20, -20), X = 34, Y = 86, LW = W - X * 2, LH = (n > 1 ? cima - 104 : Math.max(cima + (due ? 110 : 130), 1010)) - Y, P = R0(X, Y, LW, LH);
    const chiaro = [[K.key, 0.68, 1, [-13, 9]], [VOID, 0.35]], buio = [[K.scuro, 0.62, 1, [-13, 9]], [VOID, 0.34]], stile = (i) => ((i % 2 === 0) === K.ch ? [PAPER, chiaro] : [K.key, buio]);
    if (n === 1) { const s = stile(0); poli(g, P(-13, 9), K.ch ? K.key : K.scuro); lastra(g, X, Y, LW, LH, s[0]); await stampaVolto(g, w0, X, Y, LW, LH, s[0], s[1], { qy: 0.4 }); }
    else if (n) {
      // una squadra: tante strisce quanti sono, a inchiostri alterni; oltre i quattro, due file. Il nome ha la sua fascia, sotto la faccia
      const L = Wn.slice(0, 8), f = L.length > 4 ? 2 : 1, col = Math.ceil(L.length / f), nomi = !V.nomiTitolo, fh = LH / f; poli(g, P(-13, 9), K.key);
      for (let i = 0; i < L.length; i++) { const r = Math.floor(i / col), q = r === f - 1 ? L.length - col * (f - 1) : col, k = i - r * col, cw = LW / q, x = X + k * cw, y = Y + r * fh, sl = Math.min(40, cw * 0.14), nh = nomi ? 64 : 0, p = [[k ? x + sl : x, y], [k < q - 1 ? x + cw + sl : x + cw, y], [k < q - 1 ? x + cw - sl : x + cw, y + fh], [k ? x - sl : x, y + fh]], s = stile(i + r);
        await stampaVolto(g, L[i], x - sl, y, cw + sl * 2, fh - nh, s[0], s[1], { qy: 0.42, forma: () => poli(g, p) }); g.save(); poli(g, p); g.clip(); if (nomi) { lastra(g, x - sl, y + fh - nh, cw + sl * 2, nh, VOID); const mx = cw - sl * 2 - 6, u = up(L[i].name), rn = pronte(u, 25, 1).w * 0.84 > mx ? spezzaNome(u, mx, 25, 1) : [u]; rn.forEach((s, j) => dico(g, s, x + cw / 2, y + fh - (rn.length > 1 ? 38 - j * 27 : 20), rn.length > 1 ? 20 : 25, { al: 'c', col: PAPER, max: mx })); } g.restore(); if (k) { g.strokeStyle = VOID; g.lineWidth = 12; g.beginPath(); g.moveTo(p[0][0], p[0][1]); g.lineTo(p[3][0], p[3][1]); g.stroke(); } }
      if (f > 1) lastra(g, X, Y + fh - 6, LW, 12, VOID); if (Wn.length > 8) dico(g, '+' + (Wn.length - 8), X + LW - 30, Y + LH - 90, 60, { al: 'r', col: PAPER, piastra: VOID });
    } else { const f = await foto({ scena: 'arena', arena: SIM.theme, tinta: K.h, notte: K.ch ? 0 : 1, w: LW, h: Math.round(LH), posa: { o: [0, 4, 0], r: 112, az: 0.6, el: 0.3, fov: 30, asp: 0.9 } }); poli(g, P(-13, 9), K.key); lastra(g, X, Y, LW, LH, K.scuro); if (f) g.drawImage(f, X, Y); else { retino(g, X, Y, LW, LH, K.key, 26, (x, y) => (y - Y) / LH); const p = pronte('0', 620, 3); lastre(g, [{ p, x: W / 2 - p.w / 2, y: 800 }], { d: 30, b: 26, tinta: K.key }); } }
    // il nome
    const a = -0.035, R = PZ.map((p, i) => ({ p, x: due && i ? W - 34 - p.w : 34, y: -PZ.slice(i + 1).reduce((n, q) => n + q.h + 20, 0) }));
    storto(g, 0, base + 18, a, () => { lastre(g, R, { d: due ? 15 : 22, b: due ? 15 : 22, tinta: K.key }); dico(g, label, 40, cima - base - 42, 42, { col: K.su, piastra: K.key, b: 17, max: 700 }); });
    // i margini: sopra l'arena e i giorni, sotto le cifre e il marchio
    dico(g, theme.name, X, 60, 32, { col: S, max: 560 }); crocino(g, W / 2 + 90, 45, 20, S); dico(g, n ? D.giorni : oggi(), W - X, 60, 32, { al: 'r', col: S });
    const x1 = X + dico(g, note[0], X, 1322, 40, { col: S, i: 0 }) + 34; dico(g, note[1], x1, 1322, 40, { col: K.ch ? K.scuro : luce(K), i: 0, max: W - X - 128 - 198 - 26 - x1 }); tallone(g, W - X, 1306, K.key, S); await marchio(g, W - X - 128, 1272, 66, S, { al: 'r' });
    return c;
  }
  const R0 = (x, y, w, h) => (dx, dy) => [[x + dx, y + dy], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + dx, y + h + dy]];

  /* ---------- l'eliminazione ----------
   * Il bersaglio del poligono, appeso e forato: cerchi larghi quanto il foglio e al centro il volto, in due rossi. Sotto, il verbale
   * compilato: il nome in tre lastre e sbarrato, il posto in classifica enorme, com'è andata, chi è stato. In un'arena dove nessuno
   * muore (theme.soft) l'inchiostro è la tinta dell'arena e i fori sono tondi, da perforatrice. */
  function foro(g, x, y, r, s, carta, tondo) {
    const q = caso(s); if (tondo) { cerchio(g, x + 7, y + 8, r, 'rgba(10,10,12,.999)'); cerchio(g, x, y, r + 7, carta); cerchio(g, x, y, r, VOID); return; }
    const n = 9, a0 = q() * 6, P = (k, m) => [x + Math.cos(a0 + k * 2 * PI / n) * m, y + Math.sin(a0 + k * 2 * PI / n) * m]; g.strokeStyle = VOID; g.lineJoin = 'miter';
    for (let k = 0; k < n; k++) { const A = P(k, r * 1.02), B = P(k + 1, r * 1.02), C = P(k + 0.5 + (q() - 0.5) * 0.5, r * (1.5 + q() * 0.6)); poli(g, [A, C, B], carta); g.lineWidth = 4; g.stroke(); }
    for (let k = 0; k < 4; k++) { const j = Math.floor(q() * n), l = r * (2.2 + q() * 1.5), A = P(j, r), B = P(j + 0.12, l), C = P(j + 0.18, r); poli(g, [A, B, C], VOID); } poli(g, Array.from({ length: n }, (_, k) => P(k, r * (0.86 + q() * 0.26))), VOID);
  }
  async function eliminazione(SIM, id, theme) {
    const D = conti(SIM, theme), t = D.by[id]; if (!t) return null;
    await pronto(); const K = inchiostri(), T = D.soft ? { key: K.key, scuro: K.scuro, chiaro: K.chiaro, su: K.su } : { key: ROSSO, scuro: 'hsl(356 88% 24%)', chiaro: 'hsl(356 96% 76%)', su: VOID }, F = K.ch ? PAPER : VOID, [c, g] = foglio(F);
    const killer = (t.killerIds || []).map((k) => D.by[k]).find(Boolean), txt = (t.deathText || '').replace(/<[^>]+>/g, '').trim(), cx = 540, cy = 372, R = 318;
    // il bersaglio: fasce alterne, il cerchio pieno, i numeri sui quattro bracci
    [[760, 0], [650, 1], [545, 0], [458, 1]].forEach(([r, k]) => cerchio(g, cx, cy, r, k ? (K.ch ? T.key : T.scuro) : F)); cerchio(g, cx - 12, cy + 10, R + 52, K.ch ? T.scuro : T.key); cerchio(g, cx, cy, R + 52, K.ch ? VOID : PAPER);
    [[414, 9], [501, 8]].forEach(([r, n], i) => { const col = i % 2 ? (K.ch ? VOID : T.key) : PAPER; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const x = cx + a * r, y = cy + b * r; if (x < 20 || x > W - 20 || y < 26) return; const p = pronte(String(n), 34, 3, 1, true); batti(g, p, x - p.w / 2, y + 17, col); }); });
    await stampaVolto(g, t, cx - R, cy - R, R * 2, R * 2, T.key, [[T.scuro, 0.6, 1, [-9, 7]], [VOID, 0.32], [T.chiaro, 0.86, -1]], { qy: 0.44, forma: () => cerchio(g, cx, cy, R) });
    // il verbale
    const righe = spezzaNome(t.name, 980, 118, 1.2), due = righe.length > 1, alte = due ? 78 : 122, Y = 730, YN = Y + 60 + (due ? 228 : 178), rt = (t.rank || '?') + 'º';
    lastra(g, 0, Y - 12, W, 14, T.key); lastra(g, 0, Y, W, H - Y, PAPER); lastra(g, 0, Y, W, 60, VOID); dico(g, D.soft ? 'Fuori dai giochi' : 'Eliminazione', 40, Y + 44, 30, { col: PAPER, i: 3, dritto: true }); dico(g, theme.name, 1040, Y + 44, 30, { al: 'r', col: K.ch || D.soft ? T.chiaro : T.chiaro, max: 460 });
    const xr = 668; lastra(g, 0, YN, W, 5, VOID); lastra(g, xr, YN, 5, H - YN, VOID); const etic = (s, x, y) => dico(g, s, x, y, 20, { col: VOID, i: 4, dritto: true });
    // il posto: enorme, riempie la sua casella
    etic('Posto', xr + 26, YN + 40); dico(g, 'su ' + D.n, 1044, YN + 40, 28, { al: 'r', col: T.key }); const hr = H - 62 - YN - 116, pr = colosso(rt, 336, hr, { tira: [0.5, 1.2] }), py = YN + 74 + (hr + pr.h) / 2; lastre(g, [{ p: pr, x: xr + 26 + (340 - pr.w) / 2, y: py }], { d: 15, b: 0, nero: null, tinta: T.key, carta: VOID });
    lastra(g, xr, H - 62, W - xr, 62, VOID); dico(g, 'Giorno ' + (t.deathDay || '?'), xr + 26, H - 18, 28, { col: PAPER, i: 1 }); tallone(g, 1050, H - 31, T.key, PAPER);
    // com'è andata e chi è stato
    const fs = killer ? 33 : 42, lh = killer ? 41 : 52; lettura(g, fs, 600); const rr = txt ? paragrafo(g, txt, xr - 80, 3) : []; let y = YN + 40; if (rr.length) { etic('Com’è andata', 40, y); scriviRighe(g, rr, 40, y + (killer ? 44 : 60), lh, VOID); y += (killer ? 44 : 60) + (rr.length - 1) * lh + 26; lastra(g, 0, y, xr, 5, VOID); y += 38; }
    if (killer) { etic('Per mano di', 40, y); const kn = sta(up(killer.name), 38, 0, xr - 250), Yo = y + 30; await stampaVolto(g, killer, 0, Yo, xr, H - Yo, T.key, [[T.scuro, 0.6, 1], [VOID, 0.36], [T.chiaro, 0.86, -1]], { fascia: true, qy: 0.5, passo: 7 }); lastra(g, 0, Yo - 5, xr, 5, VOID); batti(g, kn, xr - 30 - kn.w, y + 9, VOID); }
    else { const h = Math.min(150, H - y - 20); await marchio(g, 40, (y - 33 + H - h) / 2, h, VOID); }
    // il nome: tre lastre e la sbarra
    storto(g, 0, YN - 24, -0.018, () => { const RR = righe.map((s, i) => { const p = colosso(s, 984, alte, { tira: [0.72, 1.36] }); return { p, x: 40, y: (i - righe.length + 1) * (alte + 14) }; }); lastre(g, RR, { d: 11, b: 13, tinta: T.key }); RR.forEach((r) => poli(g, [[r.x - 40, r.y - alte * 0.4], [r.x + r.p.w + 46, r.y - alte * 0.62], [r.x + r.p.w + 40, r.y - alte * 0.44], [r.x - 40, r.y - alte * 0.26]], T.key)); });
    // i fori: attorno al volto, mai sopra
    [[150, 214, 32, 11], [914, 122, 26, 23], [936, 604, 38, 5], [196, 632, 22, 47]].forEach(([x, y, r, s]) => foro(g, x, y, r, s, PAPER, D.soft)); if (killer) await marchio(g, 36, 30, 72, K.ch ? VOID : PAPER);
    return c;
  }

  /* ---------- il riepilogo ----------
   * La prima pagina: la testata, l'edizione straordinaria e un titolo da guerra dichiarata, in tre lastre, coi piedi già dentro la
   * fotografia dell'arena. Sotto la piega tre colonne divise da filetti neri: chi ha vinto, i numeri, i più pericolosi. */
  async function riepilogo(SIM, theme, extra) {
    extra = extra || {}; await pronto(); const K = inchiostri(), [c, g] = foglio(PAPER), D = conti(SIM, theme), Wn = D.Wn, w0 = Wn[0], V = chi(D, 18), tr = (SIM.stats || {}).betrayals || 0, X = 40, LW = W - X * 2, tc = K.ch ? VOID : PAPER;
    if (!K.ch) lastra(g, 0, 0, W, 164, VOID); const te = colosso('LAST ONE STANDING', LW, 104, { dritto: true, tira: [0.6, 1.3] }); batti(g, te, X + (LW - te.w) / 2, 134, tc); if (K.ch) lastra(g, 0, 156, W, 8, VOID);
    lastra(g, 0, 164, W, 50, K.key); dico(g, 'Edizione straordinaria', X, 200, 26, { col: K.su, i: 2, dritto: true }); dico(g, 'La partita del ' + oggi(), W - X, 200, 26, { al: 'r', col: K.su, i: 1 });
    // la fotografia, dalla piega in su; il titolo la calpesta
    const tu = extra.tu ? 62 : 0, YC = H - tu - 296, verbo = !V.n ? '' : V.nomiTitolo ? 'Vincono' : 'Vince', righe = spezzaNome(V.tt, 1010, 220, 1.35), due = righe.length > 1, alte = due ? 132 : 214, y0 = verbo ? 292 : 232, YB = y0 + 22 + righe.length * (alte + 18) - 18, YF = YB - Math.round(alte * 0.46), FH = YC - YF;
    const F = await foto({ scena: 'arena', arena: SIM.theme, tinta: K.h, notte: 0, h: FH, posa: { o: [0, 9, 0], r: 104, az: 0.5, el: 0.2, fov: 30, asp: 1.9, sy: -0.15 } }); lastra(g, 0, YF, W, FH, K.key);
    if (F) g.drawImage(F, 0, YF); else await sguardi(g, D.altri.slice(0, 2).concat(Wn.slice(0, 1)), YF, FH - 96, K, YB + 24);
    lastra(g, 0, YF - 5, W, 10, VOID); if (verbo) { dico(g, verbo, X, 284, 46, { col: VOID, i: 3, dritto: true }); dico(g, D.ucc(D.loro), W - X, 284, 46, { al: 'r', col: VOID, i: 1 }); }
    lastre(g, righe.map((t, i) => { const p = colosso(t, 1006, alte, { tira: [0.7, 1.4] }); return { p, x: 38, y: y0 + 22 + alte + i * (alte + 18) }; }), { d: due ? 14 : 18, b: due ? 13 : 17, tinta: K.key }); dico(g, theme.name, X, YC - 32, 46, { col: PAPER, piastra: VOID, b: 17, max: 800 }); lastra(g, 0, YC - 6, W, 12, VOID);
    // sotto la piega
    const cy = YC + 6, ch = 290, c1 = 316, c2 = 316, st = [[PAPER, [[K.key, 0.68, 1, [-6, 4]], [VOID, 0.35]]], [K.key, [[K.scuro, 0.62, 1, [-6, 4]], [VOID, 0.34]]]];
    if (V.n) { const L = Wn.slice(0, 4), q = L.length === 1 ? 1 : 2, n = Math.ceil(L.length / 2); for (let i = 0; i < L.length; i++) { const sola = i === L.length - 1 && L.length === 3, w = sola ? c1 : c1 / q, h = ch / n; await stampaVolto(g, L[i], (i % 2) * w, cy + Math.floor(i / 2) * h, w, h, st[(i + (i >> 1)) % 2][0], st[(i + (i >> 1)) % 2][1], { qy: 0.44, zoom: sola ? 1 : 1.32, passo: 6, grana: 0.14 }); } }
    else { lastra(g, 0, cy, c1, ch, VOID); const p = pronte('0', 206, 2); lastre(g, [{ p, x: c1 / 2 - p.w / 2, y: cy + 248 }], { d: 13, nero: null, tinta: K.key }); }
    [c1, c1 + c2].forEach((x) => lastra(g, x - 3, cy, 6, ch, VOID));
    [[SIM.days, SIM.days === 1 ? 'giorno' : 'giorni'], [D.n, 'concorrenti'], [tr, tr === 1 ? 'tradimento' : 'tradimenti']].forEach(([n, s], i) => { const y = cy + 80 + i * 97, p = sta(String(n), 62, 1, 130); lastre(g, [{ p, x: c1 + 24, y }], { d: 7, nero: null, tinta: K.key, carta: VOID }); dico(g, s, c1 + Math.max(108, p.w + 46), y, 30, { col: VOID, i: 0, max: c2 - Math.max(108, p.w + 46) - 20 }); if (i) lastra(g, c1 + 3, y - 80, c2 - 6, 4, VOID); });
    const top = SIM.tributes.slice().sort((a, b) => b.kills - a.kills).filter((t) => t.kills).slice(0, 3), x3 = c1 + c2 + 26, w3 = W - x3 - X;
    if (top.length) { lastra(g, c1 + c2 + 3, cy, W, 62, VOID); dico(g, D.soft ? 'Chi ha eliminato di più' : 'Chi ha ucciso di più', x3, cy + 42, 28, { col: PAPER, i: 1, max: w3 }); top.forEach((t, i) => { const y = cy + 122 + i * 68, n = dico(g, String(t.kills), x3, y, 46, { col: K.scuro, i: 1 }); dico(g, t.name, x3 + Math.max(58, n + 20), y, 46, { col: VOID, i: 0, max: w3 - Math.max(58, n + 20) - (i === 2 && !tu ? 104 : 0) }); }); }
    else await marchio(g, x3 + 10, cy + 86, 120, VOID);
    if (tu) { lastra(g, 0, H - tu, W, tu, VOID); dico(g, extra.tu, X, H - 20, 30, { col: luce(K), i: 1, max: 850 }); } tallone(g, W - X, H - (tu ? 31 : 28), K.key, tu ? PAPER : VOID);
    return c;
  }
  // senza il 3D la fotografia sono tre strisce di occhi: chi è arrivato a un passo, e chi ha vinto
  async function sguardi(g, L, y, h, K, da) { retino(g, 0, y, W, h, K.scuro, 24, (a, b) => 1 - (b - y) / h); const n = L.length, fh = (y + h - da) / Math.max(1, n); for (let i = 0; i < n; i++) { const Y = da + i * fh; await stampaVolto(g, L[i], 0, Y, W, fh, i % 2 ? K.key : PAPER, i % 2 ? [[K.scuro, 0.62], [VOID, 0.36]] : [[K.key, 0.66, 1, [-9, 6]], [VOID, 0.36]], { fascia: true, qy: 0.5 }); lastra(g, 0, Y - 5, W, 10, VOID); } lastra(g, 0, y + h, W, 96, VOID); }

  /* ---------- la carta ----------
   * La figurina. Da un capo all'altro del foglio, in verticale, la parola della rarità sul suo colore: si legge dall'altra parte della
   * stanza. Accanto, storta, la figurina col bordo bianco e il volto nei due inchiostri della rarità; sotto, un numero gigante. */
  async function carta(x, rar) {
    await pronto(); const leg = rar.k === 'leggendaria', Q = leg ? ORO : { comune: Object.assign(tinte(40, 0.06), { key: '#c4c0b5', scuro: '#4b4842', chiaro: '#eeebe3' }), rara: tinte(202), epica: Object.assign(tinte(266), { key: 'hsl(266 96% 65%)', chiaro: 'hsl(266 100% 84%)' }) }[rar.k] || inchiostri(), [c, g] = foglio(Q.key); if (leg) await oro(g, () => { g.beginPath(); g.rect(0, 0, W, H); });
    storto(g, 222, H + 16, -PI / 2, () => { const p = colosso(up(rar.nome), H + 32, 196, { dritto: true, tira: [0.7, 1.7] }); batti(g, p, 0, 0, VOID); });
    // il numero: le vittorie; per chi non ne ha, le eliminazioni, poi le partite
    const val = [[x.vittorie || 0, 'vittoria', 'vittorie'], [x.uccisioni || 0, 'eliminazione', 'eliminazioni'], [x.partite || 0, 'partita', 'partite']], gi = Math.max(0, val.findIndex((v) => v[0])), G0 = val[gi], altri = val.filter((_, i) => i !== gi).reverse(), diGenere = (v) => (v[0] === 1 ? v[1] : v[2]);
    const CX = 268, CY = 40, CW = 780, CH = 948, m = 24, su = 62, righe = spezzaNome(x.name, CW - 96, 130, 1.25), due = righe.length > 1, alte = due ? 84 : 134, fn = due ? 226 : 178, fh = CH - su - m - fn, rombi = { rara: 1, epica: 2, leggendaria: 3 }[rar.k] || 0;
    g.save(); g.translate(CX, CY); g.rotate(0.022); lastra(g, -14, 20, CW, CH, VOID); lastra(g, 0, 0, CW, CH, PAPER); dico(g, 'Album dei concorrenti', m, 43, 27, { col: VOID, i: 2, dritto: true }); dico(g, oggi(), CW - m, 43, 27, { al: 'r', col: VOID, i: 1 });
    await stampaVolto(g, x, m, su, CW - m * 2, fh, PAPER, [[Q.key, 0.7, 1, [-9, 6]], [VOID, 0.35]], { qy: 0.42 }); lastra(g, m, su + fh, CW - m * 2, fn, VOID);
    lastre(g, righe.map((t, i) => { const p = colosso(t, CW - 96, alte, { tira: [0.72, 1.3] }); return { p, x: 50, y: CH - m - 24 + (i - righe.length + 1) * (alte + 16) }; }), { d: 10, nero: null, tinta: Q.key });
    for (let k = 0; k < rombi; k++) { const px = m + 58 + k * 68, py = su + 66, d = (r, col) => poli(g, [[px, py - r * 1.2], [px + r, py], [px, py + r * 1.2], [px - r, py]], col); d(40, VOID); d(27, Q.key); } g.restore();
    // sotto: il numero gigante a destra, che sale sul bordo della figurina; a sinistra quel che conta meno
    const n = String(G0[0]), pn = colosso(n, [0, 262, 400, 470][Math.min(3, n.length)], 330, { tira: [0.56, 1.3] }), nx = W - 40 - pn.w, y = 1310; lastre(g, [{ p: pn, x: nx, y }], { d: 24, b: 24, tinta: leg ? '#fff3cf' : Q.chiaro });
    const xl = CX, wl = nx - 70 - xl; dico(g, diGenere(G0), nx - 60, y - 250 + 46, 66, { al: 'r', col: VOID, max: wl, i: 1 }); altri.forEach((v, i) => dico(g, v[0] + ' ' + diGenere(v), nx - 60, y - 134 + i * 50, 36, { al: 'r', col: VOID, max: wl, i: 1 })); const mw = await marchio(g, xl, y - 58, 62, VOID); if (wl - mw > 130) tallone(g, nx - 60, y - 22, Q.key, VOID);
    return c;
  }

  /* ---------- il trofeo ----------
   * Il museo di notte. Tutto è spento tranne quello che tocca la torcia: il cerchio pieno sul trofeo e il fascio che scende di traverso.
   * Dove passa sul cartellino la carta si accende e le lettere diventano nere; fuori restano leggibili, in penombra. */
  async function trofeo(t, quando) {
    await pronto(); const leg = t.id === 'leggenda', K0 = inchiostri(), K = leg ? Object.assign({}, ORO, { ch: K0.ch, h: 43 }) : K0, [c, g] = foglio(VOID), posa = { o: [1.4, 12, 0], r: 34, az: 0.16, el: -0.3, fov: 54, roll: -0.045, asp: 0.85, sx: 0.04, sy: 0.3 }, segna = [[0, 7.4, 0.8]], q = { scena: 'sala', trofeo: t.id, posa, segna, tinta: K.h };
    const giorno = await foto(Object.assign({ notte: 0 }, q)), notte = giorno && await foto(Object.assign({ notte: 1 }, q)), s = giorno && (giorno.segni || [])[0], cx = s ? s[0] * W : 470, cy = s ? s[1] * H : 470, R = 330, P = [W + 90, H + 60], d = Math.hypot(P[0] - cx, P[1] - cy), al = Math.atan2(cy - P[1], cx - P[0]), be = Math.asin(R / d), T = (k) => [P[0] + Math.cos(al + k * be) * Math.sqrt(d * d - R * R), P[1] + Math.sin(al + k * be) * Math.sqrt(d * d - R * R)];
    const fascio = () => { g.beginPath(); g.moveTo(P[0], P[1]); const a = T(1), b = T(-1); g.lineTo(a[0], a[1]); g.arc(cx, cy, R, Math.atan2(a[1] - cy, a[0] - cx), Math.atan2(b[1] - cy, b[0] - cx), true); g.closePath(); };
    // al buio
    if (notte) { g.drawImage(notte, 0, 0); g.globalCompositeOperation = 'multiply'; lastra(g, 0, 0, W, H, 'hsl(' + K.h + ' 60% 34%)'); g.globalCompositeOperation = 'source-over'; }
    else for (let i = 7; i > 0; i--) { cerchio(g, cx + 30, cy + 260, 130 + i * 130, i % 2 ? K.buio : VOID); }
    // il fascio e il cerchio
    g.save(); fascio(); g.clip(); if (notte) g.drawImage(notte, 0, 0); else lastra(g, 0, 0, W, H, K.scuro); retino(g, 0, 0, W, H, K.chiaro, 16, (x, y) => (Math.hypot(x - P[0], y - P[1]) / d) * 0.5 - 0.06); g.restore();
    cerchio(g, cx, cy, R + 12, PAPER); g.save(); cerchio(g, cx, cy, R); g.clip(); if (giorno) g.drawImage(giorno, 0, 0); else await emblema(g, t, cx, cy, R, K, leg); g.restore();
    // il cartellino
    const righe = spezzaNome(t.nome, 900, 170, 1.15), due = righe.length > 1; lettura(g, 34, 600); const dr = paragrafo(g, t.desc || '', 900, 3), alte = due ? 112 : 176, hn = due ? alte * 2 + 18 : alte, CH = 96 + hn + 44 + dr.length * 44 + 86, Y = H - CH - 70, X = 44, CW = W - X * 2;
    const cartellino = (acceso) => storto(g, W / 2, Y + CH / 2, -0.035, () => {
      g.translate(-W / 2, -CH / 2); const f = acceso ? PAPER : K.buio, i1 = acceso ? VOID : PAPER, i2 = acceso ? (leg ? ORO.scuro : K.scuro) : luce(K); lastra(g, X + 16, 18, CW, CH, acceso ? K.key : VOID); lastra(g, X, 0, CW, CH, f); if (!acceso) { g.strokeStyle = K.scuro; g.lineWidth = 5; g.strokeRect(X + 2, 2, CW - 4, CH - 4); }
      lastra(g, X, 0, CW, 62, acceso ? VOID : K.scuro); dico(g, t.cat || 'Trofei', X + 42, 45, 27, { col: PAPER, i: 3, dritto: true, max: 360 }); dico(g, 'Trofeo sbloccato', X + CW - 42, 45, 27, { al: 'r', col: luce(K) });
      lastre(g, righe.map((r, i) => ({ p: colosso(r, 900, alte, { tira: [0.72, 1.25] }), x: X + 42, y: 96 + alte + i * (alte + 18) })), { d: due ? 9 : 12, nero: null, tinta: acceso ? K.key : K.scuro, carta: i1 });
      lettura(g, 34, 600); scriviRighe(g, dr, X + 42, 96 + hn + 62, 44, i1); lastra(g, X + 42, CH - 70, CW - 84, 4, i2); dico(g, quando ? 'Sbloccato il ' + new Date(quando).toLocaleDateString('it-IT') : 'Chi resterà in piedi?', X + 42, CH - 24, 26, { col: i2 }); tallone(g, X + CW - 42, CH - 34, K.key, i1);
    });
    cartellino(false); g.save(); fascio(); g.clip(); cartellino(true); g.restore();
    await marchio(g, 40, 34, 84, PAPER);
    return c;
  }
  // senza il 3D: l'emblema del trofeo nel cerchio di luce, in due inchiostri
  async function emblema(g, t, cx, cy, R, K, leg) {
    lastra(g, cx - R, cy - R, R * 2, R * 2, K.key); if (leg) await oro(g, () => cerchio(g, cx, cy, R)); retino(g, cx - R, cy - R, R * 2, R * 2, PAPER, 22, (x, y) => 0.9 - Math.hypot(x - cx, y - cy) / R); const T = FXA().trofei || {}, im = (await carica(T[t.id])) || (await carica(T.coppa)); if (!im) { const p = pronte('★', 260, 3); batti(g, p, cx - p.w / 2, cy + 130, VOID); return; }
    const L = R * 1.36, k = Math.min(L / im.naturalWidth, L / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; g.drawImage(pulisci(im), cx - w / 2, cy - h / 2, w, h);
  }
  // l'emblema in due toni netti: via il velo scuro del fondo, quel che resta diventa pieno
  function pulisci(im) {
    try { const [c, x] = tela(im.naturalWidth, im.naturalHeight, true); x.drawImage(im, 0, 0); const w = c.width, h = c.height, d = x.getImageData(0, 0, w, h), p = d.data, a = (u, v) => p[(v * w + u) * 4 + 3], velo = Math.max(a(1, 1), a(w - 2, 1), a(1, h - 2), a(w - 2, h - 2)), s = velo > 120 ? 0 : velo + 14; for (let i = 3; i < p.length; i += 4) p[i] = p[i] <= s ? 0 : Math.min(255, Math.round((p[i] - s) * 5.1)); x.putImageData(d, 0, 0); return c; } catch (e) { return im; }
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
