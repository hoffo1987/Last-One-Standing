/* Last One Standing — il palco: i quattro cartelloni a tutto schermo della diretta, il segno sotto al dito, il contatore.
 * È tutto decorazione: non blocca i comandi, un comando della diretta o un tasto chiude subito, col movimento ridotto non parte.
 * Forme e colori in manifesto/78-cartelloni.css. Va caricato dopo look.js e prima di ui.js.
 *
 * UNA MASSA PER VOLTA, TRE INCHIOSTRI: nero, tinta, carta. I volti sono stampe vere: ogni immagine (foto o volto di riserva)
 * passa da `incidi`, che la riduce ai tre inchiostri col retino in mezzo, come il mondo 3D dietro.
 * REGIA (ms dall'apertura)
 *   giorno    1500   0 il cielo si chiude dai lati, 60–230 il monolite cade in piedi, la luna gli passa dietro a scatti;
 *                    430 la lapide col numero vecchio si inclina indietro, 480–560 silenzio, 560–740 cade di faccia verso chi
 *                    guarda; 740 botto: notte → giorno, il sole è già dall'altra parte, il numero nuovo va a registro a 860
 *   disastro  1700   0–170 l'inquadratura si inclina (anche il mondo dietro) e la richiudono due masse; silenzio; da 280 i
 *                    blocchi del titolo scivolano giù per la pendenza e si incastrano uno contro l'altro; 1490 la frana riparte
 *   finale    1900 + 60 a testa   i superstiti salgono dal basso, uno ogni 70, neri; silenzio; si apre UNA fessura di luce e
 *                    si vedono gli occhi; il titolo si stampa ai loro piedi; alla fine la luce si spegne prima di tutto il resto
 *   colpo     1600   0–250 due mezzi volti sbattono ai lati e si avvicinano a scatti; 400–500 silenzio; 520 un taglio solo;
 *                    la metà di chi cade scivola lungo il taglio e si ferma di colpo a 820: nel vuoto rosso c'è che cosa è stato */
(function (G) {
  'use strict';
  const doc = G.document; if (!doc) return;
  const AN = G.LOS_ANIM; if (!AN) return;
  const root = doc.documentElement;
  const FUORI = 'cubic-bezier(.16,1,.3,1)', DENTRO = 'cubic-bezier(.7,0,.84,0)', PESO = 'cubic-bezier(.55,0,1,.55)', NETTO = 'cubic-bezier(.2,.9,.25,1)', FERMO = 'steps(1, jump-end)';
  const suona = (n, at) => { const L = G.LOS_LOOK; if (L && L.sfx) L.sfx.play(n, at ? { at } : undefined); };
  const crea = (cls, dove, tag) => { const e = doc.createElement(tag || 'i'); if (cls) e.className = cls; if (dove) dove.appendChild(e); return e; };
  const testo = (e, t) => { e.textContent = t == null ? '' : String(t); return e; };
  const poli = (pp) => 'polygon(' + pp.map((p) => p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px').join(',') + ')';
  const tra = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ================= IL TELAIO =================
   * Un cartellone alla volta. moto(pezzo, [ms, {proprietà}, curva], …) scrive la vita intera del pezzo su un'animazione sola. */
  let su = null, fino = 0;
  function apri(nome, dura) {
    chiudi();
    const q = crea('pb pb-' + nome, null, 'div'); q.setAttribute('aria-hidden', 'true'); doc.body.appendChild(q);
    const c = { q, dura, W: q.clientWidth || G.innerWidth, H: q.clientHeight || G.innerHeight, fuori: [], vivo: true };
    c.moto = (e, ...tappe) => {
      if (!e || !c.vivo) return null;
      const kf = tappe.map(([ms, p, curva]) => Object.assign({ offset: tra(ms / dura, 0, 1) }, p, curva ? { easing: curva } : null));
      if (kf[0].offset > 0) kf.unshift(Object.assign({}, tappe[0][1], { offset: 0, easing: 'linear' }));
      const z = tappe[tappe.length - 1]; if (z[0] < dura) kf.push(Object.assign({}, z[1], { offset: 1 }));
      return e.animate(kf, { duration: dura, fill: 'both' });
    };
    c.fine = setTimeout(chiudi, dura + 80); su = c; fino = Date.now() + dura;
    return c;
  }
  function chiudi() {
    if (su) { clearTimeout(su.fine); su.vivo = false; su.fuori.forEach((a) => { try { a.cancel(); } catch (e) { /* già finita */ } }); su.q.remove(); su = null; }
    fino = 0;
  }
  doc.addEventListener('pointerdown', (e) => { if (su && e.target.closest && e.target.closest('.pbtn, #speedSeg, .passi a')) chiudi(); }, true);
  doc.addEventListener('keydown', () => { if (su) chiudi(); }, true);

  /* una scritta in tre lastre: nero grosso, tinta, carta. batte() la stampa: il nero da sotto (dall'alto passerebbe
   * sopra ai volti), le altre due dai lati, si schiantano fuori registro
   * e a `ms + 120` scattano al loro posto; a `esce` si separano di nuovo */
  function lastre(dove, cls, t) { const w = crea('pl ' + (cls || ''), dove, 'div'); w.l = ['n', 't', 'c'].map((k) => testo(crea('pl-' + k, w, 'b'), t)); return w; }
  function batte(c, w, ms, d, esce) {
    const [n, t, k] = w.l, z = '0px 0px';
    const vita = (e, da, storta, prima, dove) => c.moto(e, [0, { translate: da, opacity: 0 }, FERMO], [ms - prima, { translate: da, opacity: 1 }, NETTO], [ms, { translate: storta, opacity: 1 }, FERMO], [ms + 120, { translate: z, opacity: 1 }], [esce, { translate: z, opacity: 1 }, dove ? DENTRO : FERMO], [esce + 170, { translate: dove || z, opacity: dove ? 1 : 0 }]);
    vita(n, '0px ' + c.H * 0.5 + 'px', '-.05em -.07em', 90); vita(t, -d * c.W * 1.15 + 'px .1em', '-.11em .09em', 70, d * c.W * 1.2 + 'px 0px'); vita(k, d * c.W * 1.15 + 'px 0px', '.09em -.06em', 50, -d * c.W * 1.2 + 'px 0px');
  }
  // quanto è larga ogni scritta con un corpo di 100: una misura sola per tutte
  function misura(c, tt, cls) { const b = crea('pb-metro ' + (cls || ''), c.q, 'div'), ee = tt.map((t) => testo(crea('', b, 'b'), t)), r = ee.map((e) => Math.max(20, e.offsetWidth) / 100); b.remove(); return r; }
  const botta = (c, e, ms, f) => c.moto(e, [ms, { translate: '0px 0px' }, FERMO], [ms + 1, { translate: f * 0.5 + 'px ' + f + 'px' }, FERMO], [ms + 45, { translate: -f * 0.4 + 'px ' + -f * 0.55 + 'px' }, FERMO], [ms + 90, { translate: f * 0.2 + 'px ' + f * 0.25 + 'px' }, FERMO], [ms + 135, { translate: '0px 0px' }]);

  /* ================= I VOLTI: INCISI IN TRE INCHIOSTRI ================= */
  function persona(av) {
    const im = av && av.querySelector('img'), nome = (av && (av.getAttribute('title') || (av.getAttribute('aria-label') || '').replace(/^Scheda di /, ''))) || '';
    const src = im ? im.currentSrc || im.src : '', V = ((G.LOS_LOOK || {}).fx || {}).volti || {};
    return { nome, im, src, ini: (((av && (av.querySelector('.ini') || av)) || {}).textContent || nome.slice(0, 2) || '?').trim(), g: ((av && av.dataset.g) || 'M').toUpperCase(), chiave: src && im.classList.contains('volto') ? Object.keys(V).find((k) => src.endsWith(String(V[k]).replace(/^\.?\//, ''))) || '' : '' };
  }
  // l'immagine e i suoi occhi, qualunque cosa succeda entro 180 ms (poi si stima)
  const pronta = (p) => new Promise((ok) => { if (!p.src) return ok(null); if (p.im.complete && p.im.naturalWidth) return ok(p.im); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = p.src; });
  const occhi = (p, im) => { const L = G.LOS_OCCHI, forse = { x: 0.5, y: 0.42 }, dove = L && L.locate ? Promise.race([L.locate(p.src).then((r) => r || forse, () => forse), new Promise((ok) => setTimeout(() => ok(forse), 180))]) : Promise.resolve(forse); return p.chiave ? dove : dove.then((o) => (o.x === 0.5 ? { x: fianco(im), y: o.y } : o)); };
  // una foto vera col volto da una parte: chi cerca gli occhi dà solo l'altezza, il lato è dove c'è più disegno (il fondo ne ha poco)
  function fianco(im) {
    const n = 48, t = crea('', null, 'canvas'); t.width = t.height = n; const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, n, n);
    let d; try { d = g.getImageData(0, 0, n, n).data; } catch (e) { return 0.5; }
    let s = 1, q = n / 2; for (let y = 1; y < n; y++) for (let x = 1; x < n; x++) { const i = (y * n + x) * 4, v = Math.pow(Math.abs(d[i] - d[i - 4]) + Math.abs(d[i] - d[i - n * 4]), 1.5); s += v; q += v * x; }
    return tra(q / s / n, 0.25, 0.75);
  }
  function tinte() {
    const s = G.getComputedStyle(root), h = parseFloat(s.getPropertyValue('--h')) || 0, g = crea('', null, 'canvas').getContext('2d', { willReadFrequently: true });
    const rgb = (c) => { g.fillStyle = c; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    return [[10, 10, 12], rgb('hsl(' + h + ',72%,27%)'), rgb(s.getPropertyValue('--key').trim() || 'hsl(' + h + ',92%,54%)'), [247, 245, 240]];
  }
  // il retino: una cella di 6 × 6 a 45 gradi, da -1 a 1
  const RETINO = (() => { const m = new Float32Array(36); for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) m[y * 6 + x] = Math.cos(((x + y) / 6) * 2 * Math.PI) * 0.5 + Math.cos(((x - y) / 6) * 2 * Math.PI) * 0.5; return m; })();
  /* Il volto in un riquadro w × h: occhi in (ox, oy), foglio largo almeno `largo`, sempre tutto coperto. Il fondo chiaro attaccato
   * ai bordi del foglio se ne va, così la testa resta ritagliata sulla lastra. `toni` = i quattro inchiostri, dal buio alla luce. */
  function incidi(tela, im, o, w, h, ox, oy, largo, toni) {
    const nw = im.naturalWidth, nh = im.naturalHeight, r = nh / nw, ex = tra(o.x, 0.2, 0.8), ey = tra(o.y, 0.2, 0.75);
    const L = tra(Math.max(largo, ox / ex, (w - ox) / (1 - ex), oy / (ey * r), (h - oy) / ((1 - ey) * r)), Math.max(w, h / r), Math.max(largo * 2.4, w, h / r)), A = L * r;
    const x0 = tra(ox - ex * L, w - L, 0), y0 = tra(oy - ey * A, h - A, 0), q = Math.min(1, Math.sqrt(9e5 / (w * h))), cw = Math.max(1, Math.round(w * q)), ch = Math.max(1, Math.round(h * q));
    tela.width = cw; tela.height = ch; const g = tela.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high'; g.drawImage(im, x0 * q, y0 * q, L * q, A * q);
    let D; try { D = g.getImageData(0, 0, cw, ch); } catch (e) { tela.style.filter = 'grayscale(1) contrast(1.6)'; return; } // da file:// il disegno non si legge: resta la foto in bianco e nero
    // 1 · il fondo: si allaga dai bordi veri del foglio, su una copia piccola
    const mw = 150, mh = Math.max(20, Math.round(mw * r)), mt = crea('', null, 'canvas'); mt.width = mw; mt.height = mh; const mg = mt.getContext('2d', { willReadFrequently: true }); mg.drawImage(im, 0, 0, mw, mh);
    const M = mg.getImageData(0, 0, mw, mh), m = M.data, visto = new Uint8Array(mw * mh), pila = [], chiaro = (i) => Math.min(m[i * 4], m[i * 4 + 1], m[i * 4 + 2]) > 206;
    const entra = (i) => { if (!visto[i] && chiaro(i)) { visto[i] = 1; pila.push(i); } };
    for (let x = 0; x < mw; x++) entra(x); for (let y = 0; y < mh; y++) { entra(y * mw); entra(y * mw + mw - 1); }
    while (pila.length) { const i = pila.pop(), x = i % mw; if (x) entra(i - 1); if (x < mw - 1) entra(i + 1); if (i >= mw) entra(i - mw); if (i < mw * (mh - 1)) entra(i + mw); }
    for (let i = 0; i < mw * mh; i++) m[i * 4 + 3] = visto[i] ? 255 : 0; mg.putImageData(M, 0, 0);
    const vt = crea('', null, 'canvas'); vt.width = cw; vt.height = ch; const vg = vt.getContext('2d', { willReadFrequently: true }); vg.drawImage(mt, x0 * q, y0 * q, L * q, A * q); const via = vg.getImageData(0, 0, cw, ch).data;
    // 2 · la luce, e dove tagliare i toni: metà regola fissa, metà come è fatta questa immagine
    const d = D.data, n = cw * ch, luce = new Uint8Array(n), ist = new Uint32Array(256); let tot = 0;
    for (let i = 0; i < n; i++) { const j = i * 4, l = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8; luce[i] = l; if (via[j + 3] < 128) { ist[l]++; tot++; } }
    const perc = (f) => { let s = 0; for (let i = 0; i < 256; i++) if ((s += ist[i]) >= f * tot) return i; return 255; }, lo = perc(0.02), hi = Math.max(lo + 40, perc(0.985)), k = (f, p) => 0.5 * (lo + f * (hi - lo)) + 0.5 * tra(perc(p), lo + f * 0.45 * (hi - lo), lo + (f + 0.25) * (hi - lo));
    const soglie = [k(0.17, 0.36), k(0.36, 0.58), k(0.66, 0.86)], tav = new Uint8ClampedArray(256 * 3);
    for (let i = 0; i < 256; i++) for (let c = 0; c < 3; c++) { let v = toni[0][c]; soglie.forEach((s, t) => { v += (toni[t + 1][c] - toni[t][c]) * tra((i - s) / 7 + 0.5, 0, 1); }); tav[i * 3 + c] = v; }
    // 3 · la stampa
    for (let y = 0, i = 0; y < ch; y++) for (let x = 0; x < cw; x++, i++) {
      const j = i * 4; if (via[j + 3] > 127) { d[j + 3] = 0; continue; }
      const l = tra(luce[i] + RETINO[(y % 6) * 6 + (x % 6)] * 15, 0, 255) | 0; d[j] = tav[l * 3]; d[j + 1] = tav[l * 3 + 1]; d[j + 2] = tav[l * 3 + 2]; d[j + 3] = 255;
    }
    g.putImageData(D, 0, 0);
  }

  /* ================= GIORNO: IL CALENDARIO DI PIETRA ================= */
  function dayBoard(unita, prima, dopo, sotto) {
    const c = apri('giorno', 1500), BOTTO = 740, VIA = 1262, a = crea('pg', c.q, 'div');
    const cielo = ['s', 'd'].map((k) => { const e = crea('pg-cielo pg-' + k, a); crea('pg-alba', e); return e; }), disco = crea('pg-disco', a), luna = crea('pg-luna', disco), sole = crea('pg-sole', disco), terra = crea('pg-terra', a), monte = crea('pg-monte', a, 'div');
    a.style.setProperty('--u', Math.max(5, String(unita).length)); a.classList.add('c' + Math.max(String(prima).length, String(dopo).length));
    crea('pg-fianco', monte);
    const faccia = (dove, n) => { const f = crea('pg-faccia', dove, 'div'); testo(crea('pg-unita', f, 'span'), unita); f.n = lastre(f, 'pg-num', n > 0 ? n : ''); return f; };
    const nuova = faccia(monte, dopo), lapide = crea('pg-lapide', monte, 'div'); faccia(lapide, prima); crea('pg-costa', lapide); crea('pg-dorso', lapide);
    const piede = sotto ? lastre(a, 'pg-sotto', sotto) : null; if (piede) piede.style.setProperty('--l', Math.max(8, String(sotto).length));
    const m = c.moto, H = c.H, W = c.W;
    cielo.forEach((e, i) => { const l = i ? 1 : -1; m(e, [0, { translate: l * 62 + '% 0' }, FUORI], [115, { translate: '0% 0' }], [VIA + 60, { translate: '0% 0' }, DENTRO], [1490, { translate: l * 104 + '% 0' }]); m(e.firstChild, [0, { opacity: 0 }, FERMO], [BOTTO, { opacity: 1 }]); });
    m(terra, [0, { translate: '0 100%' }, FUORI], [140, { translate: '0 0' }], [VIA, { translate: '0 0' }, DENTRO], [1440, { translate: '0 160%' }]);
    m(monte, [0, { translate: '0 -118%' }, 'cubic-bezier(.4,0,.9,.6)'], [190, { translate: '0 2.4%' }, FERMO], [228, { translate: '0 -1%' }, FERMO], [266, { translate: '0 0' }], [VIA, { translate: '0 0' }, DENTRO], [1470, { translate: '0 150%' }]);
    // la luna a scatti fin dietro alla pietra; al botto è già sole, dall'altra parte e più in alto
    const sm = Math.min(W, H * 1.5), sx = W < H * 0.8 ? 0.42 : 0.31, P = (x, y) => ({ translate: (x * sm).toFixed(0) + 'px ' + (y * H).toFixed(0) + 'px' });
    m(disco, [0, P(-0.5, 0.5), 'steps(5, jump-end)'], [430, P(0.04 - sx, -0.04), FERMO], [BOTTO, P(sx + 0.02, -0.2), FERMO], [BOTTO + 60, P(sx - 0.01, -0.13), FERMO], [BOTTO + 120, P(sx, -0.16)], [VIA, P(sx, -0.16), DENTRO], [1470, P(1.3, -0.5)]);
    m(luna, [0, { opacity: 1 }, FERMO], [BOTTO, { opacity: 0 }]); m(sole, [0, { opacity: 0 }, FERMO], [BOTTO, { opacity: 1 }]);
    m(lapide, [0, { transform: 'rotateX(0deg)' }], [400, { transform: 'rotateX(0deg)' }, FUORI], [480, { transform: 'rotateX(3.4deg)' }], [560, { transform: 'rotateX(3.4deg)' }, 'cubic-bezier(.5,0,.95,.6)'], [BOTTO, { transform: 'rotateX(-90deg)' }]);
    botta(c, a, BOTTO, H * 0.028); m(nuova, [0, { opacity: 0 }, FERMO], [632, { opacity: 1 }]); // finché la lapide è in piedi quella dietro non c'è
    // il numero nuovo c'è già: il botto gli sposta le lastre, che tornano a registro da sole
    nuova.n.l.forEach((e, i) => m(e, [BOTTO, { translate: '0em 0em' }, FERMO], [BOTTO + 1, { translate: ['-.03em -.035em', '-.07em .06em', '.06em -.03em'][i] }, FERMO], [BOTTO + 70, { translate: ['0em 0em', '-.03em .035em', '.025em -.01em'][i] }, FERMO], [BOTTO + 125, { translate: '0em 0em' }]));
    if (piede) batte(c, piede, BOTTO + 100, 1, VIA - 20);
    suona('cut'); suona('stamp', BOTTO);
  }

  /* ================= DISASTRO: LA FRANA ================= */
  // il titolo a pezzi grossi: articoli e preposizioni restano attaccati alla parola dopo, al massimo quattro righe
  function righe(t) {
    const pp = String(t || '').trim().split(/\s+/).filter(Boolean), r = []; let corta = '';
    pp.forEach((p, i) => { const q = corta ? corta + ' ' + p : p; if (/^(il|lo|la|l|i|gli|le|un|una|uno|di|a|da|in|con|su|per|tra|fra|e|o|al|alla|ai|del|dello|della|dei|degli|delle|dal|dalla|nel|nello|nella|nei|negli|nelle|sul|sulla|sui|sulle|che)$/i.test(p) && i < pp.length - 1) corta = q; else { r.push(q); corta = ''; } });
    while (r.length > 4) { let k = 0; for (let i = 1; i < r.length - 1; i++) if (r[i].length + r[i + 1].length < r[k].length + r[k + 1].length) k = i; r.splice(k, 2, r[k] + ' ' + r[k + 1]); }
    return r;
  }
  function disBoard(titolo) {
    const c = apri('disastro', 1700), VIA = 1490, { W, H } = c, m = c.moto, ritto = H > W, PEND = ritto ? 11 : 8, a = crea('pd', c.q, 'div');
    const alto = crea('pd-alto', a), basso = crea('pd-basso', a), rr = righe(titolo), ll = misura(c, rr);
    // le righe riempiono la larghezza; se in altezza non ci stanno si stringono tutte insieme
    const lar = W * (ritto ? 0.86 : 0.84), tetto = H * (ritto ? 0.24 : 0.5); let cc = ll.map((l) => Math.min(lar / (l + 0.42), tetto)); const somma = cc.reduce((s, x) => s + x * 0.93, 0), posto = H * (ritto ? 0.6 : 0.68); if (somma > posto) cc = cc.map((x) => (x * posto) / somma);
    // un titolo corto non lascia mezzo schermo vuoto: le lettere si allungano in piedi, come sui manifesti di legno
    const sy = tra(posto / somma, 1, ritto ? 4 : 2.4);
    const alta = cc.reduce((s, x) => s + x * 0.93 * sy, 0), tagli = rr.length === 1 ? 3 : rr.length === 2 ? 2 : 1, blocchi = []; let y = (H - alta) / 2 + H * 0.045;
    rr.forEach((t, i) => {
      const f = cc[i], w = (ll[i] + 0.42) * f, h = f * 0.93 * sy, x = tra((W - w) / 2 + (i % 2 ? 1 : -1) * W * 0.035, W * 0.03, Math.max(W * 0.03, W * 0.97 - w)) + (y + h / 2 - H / 2) * Math.sin((PEND * Math.PI) / 180) * 0.9, storta = rr.length === 1 ? -1.4 : [1.5, -1.7, 1.2, -1][i];
      for (let k = 0; k < tagli; k++) {
        const e = crea('pd-blocco pd-' + (i % 2 ? 'b' : 'a'), a, 'div'), s = Math.min(h, w * 0.3) * 0.2, X = (j) => (j <= 0 ? -w * 0.2 : j >= tagli ? w * 1.2 : (w * j) / tagli + (j % 2 ? -1 : 1) * w * 0.02), v = j => (j % 2 ? s : -s);
        e.style.cssText = 'left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;width:' + w.toFixed(1) + 'px;height:' + h.toFixed(1) + 'px;font-size:' + f.toFixed(1) + 'px';
        const cl = poli([[X(k) + v(k), -h * 0.3], [X(k + 1) + v(k + 1), -h * 0.3], [X(k + 1) - v(k + 1), h * 1.3], [X(k) - v(k), h * 1.3]]), o = crea('pd-ombra', e), z = crea('pd-pietra', e, 'div'); if (tagli > 1) { o.style.clipPath = z.style.clipPath = cl; } testo(crea('', z, 'b'), t).style.transform = 'scaleY(' + sy.toFixed(3) + ')';
        const giu = tagli > 1 ? (k % 2 ? 1 : -1) * h * 0.035 : 0; blocchi.push({ e, posa: { translate: '0px ' + giu.toFixed(1) + 'px', rotate: storta + (tagli > 1 ? (k - (tagli - 1) / 2) * 0.9 : 0) + 'deg' }, storta, ordine: (rr.length - 1 - i) * 10 + (tagli - 1 - k) });
      }
      y += h;
    });
    const tag = testo(crea('pd-tag', a, 'span'), 'Disastro'); tag.style.top = (H - alta) / 2 - H * 0.028 + 'px';
    // 0 · tutto si inclina: anche il mondo e la pagina, finché le due masse non li chiudono
    const gira = (e, torna) => { if (!e) return; const r = e.getBoundingClientRect(), o = (W / 2 - r.left).toFixed(0) + 'px ' + (H / 2 - r.top).toFixed(0) + 'px', K = (g, s) => ({ rotate: g + 'deg', scale: String(s), transformOrigin: o }), z = m(e, [0, K(0, 1), FUORI], [170, K(PEND, 1.24)], [1500, K(PEND, 1.24), DENTRO], [1695, K(0, 1)]); if (z) { c.fuori.push(z); if (!torna) setTimeout(() => z.cancel(), 240); } };
    gira(doc.getElementById('mondo'), 1); if (!G.scrollY) gira(doc.querySelector('main'));
    m(a, [0, { rotate: '0deg' }, FUORI], [170, { rotate: PEND + 'deg' }], [1500, { rotate: PEND + 'deg' }, DENTRO], [1700, { rotate: PEND * 1.8 + 'deg' }]);
    m(alto, [0, { translate: '0 -100%' }], [20, { translate: '0 -100%' }, PESO], [160, { translate: '0 0' }], [1530, { translate: '0 0' }, DENTRO], [1700, { translate: '0 -104%' }]);
    m(basso, [0, { translate: '-34% 100%' }, FUORI], [165, { translate: '0 0' }], [1530, { translate: '0 0' }, DENTRO], [1700, { translate: '30% 104%' }]);
    // 1 · la frana: prima quello che finisce sotto e a destra; ogni arrivo dà un colpo a chi c'è già
    blocchi.sort((p, q) => p.ordine - q.ordine); const passo = Math.min(90, 330 / Math.max(1, blocchi.length - 1)), arrivi = blocchi.map((_, i) => 285 + i * passo);
    blocchi.forEach((b, i) => {
      const t = arrivi[i], fuori = { translate: -W * 1.35 + 'px ' + -H * 0.05 + 'px', rotate: b.storta - 9 + 'deg' }, sposta = (dx) => ({ translate: 'calc(' + b.posa.translate.split(' ')[0] + ' + ' + dx + 'px) ' + b.posa.translate.split(' ')[1], rotate: b.posa.rotate });
      const tappe = [[0, fuori], [t - 125, fuori, PESO], [t, sposta(W * 0.014), FERMO], [t + 40, sposta(-W * 0.004), FERMO], [t + 80, sposta(0), FERMO]];
      arrivi.slice(i + 1).forEach((u) => { if (u > t + 84) tappe.push([u, sposta(W * 0.007), FERMO], [u + 38, sposta(0), FERMO]); });
      const u = VIA + (blocchi.length - 1 - i) * 12; tappe.push([u, sposta(0), DENTRO], [u + 165, { translate: W * 1.4 + 'px ' + H * 0.12 + 'px', rotate: b.storta + 14 + 'deg' }]); m(b.e, ...tappe);
    });
    const u = arrivi[arrivi.length - 1] + 70; m(tag, [0, { translate: -W + 'px 0px' }], [u - 90, { translate: -W + 'px 0px' }, PESO], [u, { translate: W * 0.012 + 'px 0px' }, FERMO], [u + 60, { translate: '0px 0px' }], [VIA, { translate: '0px 0px' }, DENTRO], [VIA + 150, { translate: W * 1.2 + 'px 0px' }]);
    suona('cut'); suona('disaster', 200);
  }

  /* ================= SCONTRO FINALE: IL RICONOSCIMENTO =================
   * Busti in un riquadro largo 200: occhi a quota 70, testa tra 50 e 150, il corpo scende finché serve. */
  const CORPO = 'L178 172 204 202 212 1400 -12 1400 -4 202 22 172 ';
  const TESTE = {
    rasato: 'M100 0 130 7 147 30 150 62 157 66 153 90 146 94 137 122 120 138 121 156 ' + CORPO + '79 156 80 138 63 122 54 94 47 90 43 66 50 62 53 30 70 7Z',
    cappuccio: 'M96 -22 128 -8 156 28 168 76 160 124 146 150 ' + CORPO + '54 150 40 124 32 76 42 30 66 -4Z',
    caschetto: 'M100 -8 138 2 160 34 168 96 164 132 136 140 122 146 121 158 ' + CORPO + '79 158 78 146 64 140 36 132 32 96 40 34 62 2Z',
    ricci: 'M92 -18 114 -12 130 -17 143 -3 158 5 160 25 169 42 160 60 161 80 148 94 137 122 120 138 121 156 ' + CORPO + '79 156 80 138 63 122 52 94 39 82 40 62 31 44 41 26 42 6 56 1 68 -14 80 -8Z',
    crocchia: 'M84 -38 116 -40 130 -22 118 -4 140 12 150 42 151 88 137 122 120 138 118 156 ' + CORPO + '82 156 80 138 63 122 49 88 50 42 60 12 82 -4 70 -22Z',
    coda: 'M100 -4 134 4 150 26 170 24 184 52 180 104 166 146 160 100 151 84 137 122 120 138 121 156 ' + CORPO + '79 156 80 138 63 122 49 88 50 34 66 4Z',
    tesa: 'M70 -34 104 -28 132 -36 142 12 196 28 192 42 150 44 150 90 137 122 120 138 121 156 ' + CORPO + '79 156 80 138 63 122 50 90 50 44 6 46 4 32 58 12Z',
    barba: 'M96 -6 128 0 148 22 152 62 158 66 154 92 150 122 132 148 128 160 ' + CORPO + '72 160 68 148 50 122 46 92 42 66 48 62 52 24 68 2Z',
  };
  const DI_CHI = { 'f-1': 'ricci', 'f-2': 'coda', 'f-3': 'caschetto', 'f-4': 'crocchia', 'm-1': 'rasato', 'm-2': 'cappuccio', 'm-3': 'barba', 'm-4': 'ricci', 'm-5': 'coda', 'n-1': 'rasato' };
  function finBoard(avs) {
    const gente = avs.slice(0, 6).map(persona), N = gente.length; if (!N) return;
    const D = 1900 + N * 60, c = apri('finale', D), { W, H } = c, m = c.moto, LUCE = 235 + N * 70, TIT = 385 + N * 70, VIA = D - 250, ritto = W < H * 0.8, usate = {};
    const a = crea('pf', c.q, 'div'), muro = crea('pf-muro', a), file = ritto && N > 1 ? [gente.slice(0, N >> 1), gente.slice(N >> 1)] : [gente], toni = tinte(), due = file.length > 1, volti = [];
    let i = 0;
    file.forEach((f, r) => {
      const oy = H * (due ? (r ? 0.5 : 0.165) : 0.3), col = (W * (N === 2 ? 0.86 : 0.9)) / f.length, testa = Math.min(col * (f.length > 3 ? 0.74 : 0.66), H * (due ? 0.18 : 0.35)), k = testa / 100, luce = Math.max(H * (due ? 0.075 : 0.13), testa * 0.56);
      const banda = crea('pf-luce', a); banda.style.top = oy - luce / 2 + 'px'; banda.style.height = luce + 'px'; m(banda, [0, { scale: '1 0' }, FERMO], [LUCE, { scale: '1 .16' }, FERMO], [LUCE + 45, { scale: '1 1.12' }, FERMO], [LUCE + 85, { scale: '1 1' }], [VIA - 70, { scale: '1 1' }, FERMO], [VIA - 35, { scale: '1 .1' }, FERMO], [VIA, { scale: '1 0' }]);
      f.forEach((p, j) => {
        const q = i++, cx = (W - col * f.length) / 2 + col * (j + 0.5) + (due && f.length === 1 ? W * (r ? 0.13 : -0.13) : 0), lato = q % 2 ? 1 : -1, g = crea('pf-uno', a, 'div'), nomi = Object.keys(TESTE); g.style.zIndex = String(3 + r * 10 + (j % 2));
        let t = DI_CHI[p.chiave] || (p.g === 'F' ? ['caschetto', 'coda', 'crocchia', 'cappuccio'] : ['cappuccio', 'rasato', 'tesa', 'ricci'])[q % 4]; if (usate[t]) t = nomi.find((n) => !usate[n]) || t; usate[t] = 1;
        g.style.left = cx - 100 * k + 'px'; g.style.top = oy - 70 * k + 'px'; g.style.width = 200 * k + 'px';
        g.innerHTML = '<svg viewBox="0 0 200 1400" style="height:' + 1400 * k + 'px"><path d="' + TESTE[t] + '"/></svg>';
        const tela = crea('pf-occhi', g, 'canvas'), petto = crea('pf-uno', a, 'div'), nm = testo(crea('pf-nome', petto, 'b'), p.nome); petto.style.cssText = g.style.cssText; petto.style.zIndex = '30'; tela.style.cssText = 'width:' + 140 * k + 'px;height:' + luce + 'px;left:' + 30 * k + 'px;top:' + (70 * k - luce / 2) + 'px'; nm.style.top = 158 * k + 'px'; volti.push({ p, nm, col: Math.min(col * 0.92, 200 * k * (f.length > 3 ? 1.24 : 1)), alto: due ? H * 0.055 : H * 0.1 });
        // sale dal basso a scatti e supera di poco la sua altezza; alla fine ricade
        const giu = { translate: '0px ' + (H * 1.12 - oy + 110 * k).toFixed(0) + 'px' }, al = 160 + q * 70, z = { translate: '0px 0px' };
        [g, petto].forEach((e) => m(e, [0, giu], [Math.max(0, al - 170), giu, 'steps(5, jump-start)'], [al, { translate: '0px ' + -H * 0.022 + 'px' }, FERMO], [al + 45, z], [VIA + 20 + (q % 3) * 18, z, DENTRO], [D - 20, giu]));
        m(tela, [0, { opacity: 0 }, FERMO], [LUCE + 45, { opacity: 1 }, FERMO], [VIA - 35, { opacity: 0 }]); m(nm, [0, { opacity: 0, translate: '0 0' }, FERMO], [LUCE + 45, { opacity: 1, translate: lato * 0.12 + 'em 0' }, FERMO], [LUCE + 110, { opacity: 1, translate: '0 0' }], [VIA - 35, { opacity: 1, translate: '0 0' }]);
        // dentro alla fessura il volto vero, ritagliato dalla testa
        const w = 140 * k, stampa = (im, o) => { if (!c.vivo) return; const foglio = crea('', null, 'canvas'); if (im) incidi(foglio, im, o, w, 137 * k, w / 2, 64 * k, 146 * k, toni); const s = Math.min(2, G.devicePixelRatio || 1); tela.width = w * s; tela.height = luce * s; const x = tela.getContext('2d'); x.scale(s, s); x.translate(-30 * k, luce / 2 - 70 * k); x.scale(k, k);
          if (im) { x.fillStyle = '#0a0a0c'; x.clip(new Path2D(TESTE[t])); x.fillRect(0, 0, 200, 200); if (foglio.style.filter) x.filter = foglio.style.filter; x.drawImage(foglio, 30, 6, 140, 137); } else { x.fillStyle = '#f7f5f0'; x.fill(new Path2D('M62 62 92 74 88 82 66 78ZM138 62 108 74 112 82 134 78Z')); } };
        pronta(p).then((im) => (im ? occhi(p, im).then((o) => stampa(im, o)) : stampa(null)));
      });
    });
    const ln = misura(c, gente.map((p) => p.nome)); volti.forEach((v, q) => { v.nm.style.fontSize = Math.min(v.alto, v.col / ln[q]).toFixed(1) + 'px'; });
    const tt = ritto ? 'Scontro\nfinale' : 'Scontro finale', w = lastre(a, 'pf-titolo', tt), lt = misura(c, ritto ? ['Scontro'] : [tt])[0]; w.style.fontSize = Math.min((W * 0.8) / lt, H * (ritto ? 0.14 : 0.25)).toFixed(1) + 'px';
    m(muro, [0, { translate: '-104% 0' }, FUORI], [115, { translate: '0% 0' }], [VIA + 60, { translate: '0% 0' }, DENTRO], [D - 10, { translate: '0% -108%' }]);
    batte(c, w, TIT, 1, VIA - 10); botta(c, a, TIT, H * 0.016);
    suona('cut'); suona('finale', 120); gente.forEach((_, q) => setTimeout(() => { if (c.vivo) suona('move'); }, 160 + q * 70)); suona('stamp', TIT);
  }

  /* ================= COLPO DECISIVO: IL DUELLO =================
   * Le finestre sono disegnate in pixel: { x, y, w, h } del riquadro, `p` i suoi vertici, `o` dove stanno gli occhi, `t` i due
   * capi del taglio. Con un volto solo (l'ha ucciso l'arena) la finestra è una, larga tutto lo schermo. */
  function scena(W, H, solo) {
    const F = (x, y, w, h, p, o, t) => ({ x, y, w, h, p: p.map(([a, b]) => [a - x, b - y]), o: [o[0] - x, o[1] - y], t: t && t.map(([a, b]) => [a - x, b - y]) });
    const s = -W * 0.04, d = W * 1.04, fy = H * 0.82;
    if (W < H * 0.8) {
      if (solo) return { vince: null, cade: F(s, 0, d - s, H * 0.8, [[s, 0], [d, 0], [d, H * 0.76], [s, H * 0.8]], [W * 0.52, H * 0.37], [[W * 0.92, 0], [W * 0.42, H * 0.8]]), corsa: H * 0.15 };
      return { vince: F(s, -H * 0.03, d - s, H * 0.41, [[s, -H * 0.03], [d, -H * 0.03], [d, H * 0.33], [s, H * 0.38]], [W * 0.36, H * 0.17]), cade: F(s, H * 0.45, d - s, H * 0.44, [[s, H * 0.5], [d, H * 0.45], [d, H * 0.85], [s, H * 0.89]], [W * 0.62, H * 0.68], [[W * 0.98, H * 0.44], [W * 0.5, H * 0.9]]), corsa: H * 0.12 };
    }
    if (solo) return { vince: null, cade: F(s, 0, d - s, H * 0.84, [[s, 0], [d, 0], [d, H * 0.8], [s, H * 0.84]], [W * 0.56, H * 0.42], [[W * 0.86, 0], [W * 0.5, H * 0.84]]), corsa: H * 0.26 };
    return { vince: F(s, 0, W * 0.5 - s, fy, [[s, 0], [W * 0.5, 0], [W * 0.415, fy - H * 0.01], [s, fy]], [W * 0.12, H * 0.4]), cade: F(W * 0.44, 0, d - W * 0.44, fy, [[W * 0.53, 0], [d, 0], [d, fy - H * 0.02], [W * 0.445, fy - H * 0.01]], [W * 0.86, H * 0.4], [[W * 0.95, 0], [W * 0.7, fy]]), corsa: H * 0.25 };
  }
  let ultimo = 0;
  function killCut(riga) {
    if (AN.reduced || Date.now() < fino || Date.now() - ultimo < 1500 || !riga) return;
    const avs = [...riga.querySelectorAll('.avs .av')], giu = avs.find((e) => e.classList.contains('dead')), chi = avs.find((e) => !e.classList.contains('dead')); if (!giu) return;
    ultimo = Date.now();
    const solo = !chi, c = apri('colpo' + (solo ? ' solo' : ''), 1600), { W, H } = c, m = c.moto, TAGLIO = 520, FINE = 820, VIA = 1385, S = scena(W, H, solo), toni = tinte(), ritto = W < H * 0.8, fuoriX = ritto ? 0 : W * 0.66, fuoriY = ritto ? H * 0.66 : 0;
    const che = ((riga.querySelector('.cat') || {}).textContent || 'Fuori').trim(), nero = crea('pk-nero', c.q), z = '0px 0px';
    m(nero, [0, { clipPath: 'polygon(58% 0, 60% 0, 40% 100%, 38% 100%)' }, FUORI], [130, { clipPath: 'polygon(-20% 0, 140% 0, 120% 100%, -40% 100%)' }], [VIA + 90, { clipPath: 'polygon(-20% 0, 140% 0, 120% 100%, -40% 100%)' }, DENTRO], [1595, { clipPath: 'polygon(59% 0, 59% 0, 39% 100%, 39% 100%)' }]);
    const finestra = (f, cls) => { const e = crea('pk-finestra ' + cls, c.q, 'div'); e.style.cssText = 'left:' + f.x + 'px;top:' + f.y + 'px;width:' + f.w + 'px;height:' + f.h + 'px'; return e; };
    const riempi = (p, f, tele, tt) => pronta(p).then((im) => { if (!c.vivo) return; if (!im) { tele.forEach((t) => { const b = testo(crea('pk-ini', t.parentNode, 'b'), p.ini); b.style.cssText = 'left:' + f.o[0] + 'px;top:' + f.o[1] + 'px;font-size:' + Math.min(f.h * 0.9, f.w * 0.7) + 'px'; t.remove(); }); return; } return occhi(p, im).then((o) => { if (!c.vivo) return; incidi(tele[0], im, o, f.w, f.h, f.o[0], f.o[1], ritto ? W * 1.05 : solo ? W * 0.8 : W * 0.6, tt); if (tele[1]) { tele[1].width = tele[0].width; tele[1].height = tele[0].height; tele[1].style.filter = tele[0].style.filter; tele[1].getContext('2d').drawImage(tele[0], 0, 0); } }); });
    // un volto: prima la lastra, poi la sua incisione che arriva 45 ms dopo, fuori registro, e scatta a posto
    const entra = (e, l, t0) => { const da = { translate: l * fuoriX + 'px ' + l * fuoriY + 'px' }, pp = (k) => ({ translate: (ritto ? 0 : -l * k * W) + 'px ' + (ritto ? -l * k * H : 0) + 'px' }); return m(e, [0, da], [t0, da, NETTO], [t0 + 170, pp(0.006), FERMO], [t0 + 215, pp(0), FERMO], [300, pp(0.004), FERMO], [350, pp(0.008), FERMO], [400, pp(0.012)], [VIA, pp(0.012), DENTRO], [1590, da]); };
    const registra = (tela, l, t0) => m(tela, [0, { translate: l * W * 0.3 + 'px 0px' }], [t0 + 45, { translate: l * W * 0.3 + 'px 0px' }, NETTO], [t0 + 190, { translate: l * 13 + 'px -9px' }, FERMO], [t0 + 270, { translate: z }]);
    let A = null, pa = null;
    if (!solo) { pa = persona(chi); A = finestra(S.vince, 'pk-vince'); A.style.clipPath = poli(S.vince.p); const t = crea('pk-volto', A, 'canvas'); entra(A, -1, 0); registra(t, -1, 0); riempi(pa, S.vince, [t], toni); }
    // chi cade: la finestra è il vuoto (rosso), davanti ci sono le due metà
    const pv = persona(giu), f = S.cade, B = finestra(f, 'pk-cade'), t0 = solo ? 0 : 60, [p0, p1] = f.t, dx = p1[0] - p0[0], dy = p1[1] - p0[1], ln = Math.hypot(dx, dy), ux = dx / ln, uy = dy / ln, lungo = (k) => [p0[0] + dx * k, p0[1] + dy * k];
    const vuoto = crea('pk-vuoto', B, 'div'); vuoto.style.clipPath = poli(f.p.map((p, i) => [p[0] + (i % 3 ? -3 : 3), p[1] + (i < 2 ? 0 : -3)])); m(vuoto, [0, { opacity: 0 }, FERMO], [TAGLIO, { opacity: 1 }]);
    const meta = (cls, lato) => { const w = crea('pk-meta ' + cls, B, 'div'), v = crea('pk-lastra', w, 'div'), t = crea('pk-volto', v, 'canvas'); w.style.clipPath = poli([lungo(-0.6), lungo(1.6), [lato * f.w * 3, lungo(1.6)[1]], [lato * f.w * 3, lungo(-0.6)[1]]]); v.style.clipPath = poli(f.p); registra(t, 1, t0); return t; }, tb = meta('pk-resta', 1), ta = meta('pk-scivola', -1), sciv = ta.parentNode.parentNode;
    entra(B, 1, t0); requestAnimationFrame(() => riempi(pv, f, [ta, tb], [toni[0], toni[1], toni[3], toni[3]]));
    // il taglio: una lama sola, due fotogrammi di luce, poi resta la ferita
    const lama = crea('pk-lama', B), cx = (p0[0] + p1[0]) / 2, cy = (p0[1] + p1[1]) / 2, ll = ln * 2.4, la = Math.max(20, Math.min(W, H) * 0.045); lama.style.cssText = 'left:' + (cx - ll / 2) + 'px;top:' + (cy - la / 2) + 'px;width:' + ll + 'px;height:' + la + 'px;rotate:' + (Math.atan2(dy, dx) * 180) / Math.PI + 'deg';
    m(lama, [0, { scale: '0 1', opacity: 0 }, FERMO], [TAGLIO - 34, { scale: '0 1', opacity: 1 }, NETTO], [TAGLIO + 16, { scale: '1 1', opacity: 1 }, DENTRO], [TAGLIO + 100, { scale: '1 0', opacity: 1 }, FERMO], [TAGLIO + 101, { scale: '1 0', opacity: 0 }]);
    const lungoTaglio = (k) => ({ translate: (ux * k).toFixed(1) + 'px ' + (uy * k).toFixed(1) + 'px' }), Q = S.corsa / uy;
    m(sciv, [0, lungoTaglio(0), FERMO], [TAGLIO + 16, lungoTaglio(Q * 0.035), FERMO], [TAGLIO + 110, lungoTaglio(Q * 0.035), 'cubic-bezier(.6,0,.95,.5)'], [FINE, lungoTaglio(Q * 1.04), FERMO], [FINE + 45, lungoTaglio(Q)], [VIA - 60, lungoTaglio(Q), PESO], [1560, lungoTaglio(Q + ln * 1.1)]);
    // nel vuoto: che cosa è stato
    const w = lastre(vuoto, 'pk-che', che), lc = misura(c, [che, pv.nome, pa ? pa.nome : 'x']), stacco = f.p[0][1], mezzo = S.corsa / 2, x0 = f.p[0][0] + ((f.p[3][0] - f.p[0][0]) * mezzo) / (f.p[3][1] - stacco), largo = lungo((stacco * 0.5 + mezzo - p0[1]) / dy)[0] - x0;
    w.style.cssText = 'left:' + x0 + 'px;top:' + stacco * 0.6 + 'px;width:' + largo + 'px;height:' + S.corsa * 0.98 + 'px;font-size:' + Math.min((largo * 0.86) / lc[0], S.corsa * 1.04) + 'px'; batte(c, w, FINE, -1, VIA + 20);
    // i nomi, sotto ai volti e mai sopra
    const nome = (t, l, cls, ms, o) => { const e = lastre(c.q, 'pk-nome ' + cls, t); e.style.cssText = 'font-size:' + Math.min(o.alto, o.largo / l).toFixed(1) + 'px;' + o.dove; batte(c, e, ms, cls === 'pk-n1' ? 1 : -1, VIA); };
    const R = (chi) => (ritto ? { alto: H * 0.07, largo: W * (chi ? 0.86 : 0.46) } : { alto: H * 0.16, largo: W * (chi ? 0.32 : solo ? 0.5 : 0.29) }), my = Math.round(H * 0.025), mx = Math.round(W * (ritto ? 0.05 : 0.03));
    if (pa) nome(pa.nome, lc[2], 'pk-n1', 215, Object.assign({ dove: 'left:' + mx + 'px;' + (ritto ? 'top:' + H * 0.375 + 'px' : 'bottom:' + my + 'px') }, R(1)));
    nome(pv.nome, lc[1], 'pk-n2', 270, Object.assign({ dove: 'right:' + mx + 'px;bottom:' + my + 'px' }, R(0)));
    suona('slash', TAGLIO - 40); suona('kill', TAGLIO + 30); suona('stamp', FINE);
  }
  // senza 3D il colpo parte da qui, appena la riga entra nel racconto; col 3D lo chiama la regia (los:momento in ui.js)
  function vedetta() {
    const box = doc.getElementById('phBody'); if (!box) return;
    new MutationObserver((ms) => {
      if (root.classList.contains('col-mondo') || box.closest('[hidden]')) return;
      const nuova = ms.some((x) => [...x.addedNodes].some((n) => n.nodeType === 1 && (n.matches('.ev.in.lethal') || n.querySelector('.ev.in.lethal')))); if (!nuova) return;
      const tutte = [...box.querySelectorAll('.ev.in.lethal')]; killCut(tutte.find((r) => r.querySelector('.avs .av.dead') && r.querySelector('.avs .av:not(.dead)')) || tutte[0]);
    }).observe(box, { childList: true, subtree: true });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', vedetta); else vedetta();

  /* ================= SOTTO AL DITO: I CROCINI DI STAMPA =================
   * Quattro squadrette, come quelle ai bordi di un foglio da tagliare, si chiudono sul punto toccato: prima fuori registro
   * (tinta e nero sfalsati), poi a posto, poi via di netto. 260 ms. */
  const SVG = 'http://www.w3.org/2000/svg', ANGOLI = 'M-19 -7V-19H-7M7 -19H19V-7M19 7V19H7M-7 19H-19V7';
  function crocini(x, y) {
    const s = doc.createElementNS(SVG, 'svg'); s.setAttribute('class', 'pk-spark'); s.setAttribute('viewBox', '-60 -60 120 120'); s.setAttribute('aria-hidden', 'true'); s.style.left = x + 'px'; s.style.top = y + 'px';
    ['k3', 'k2', 'k1'].forEach((k, i) => {
      const p = doc.createElementNS(SVG, 'path'), d = [[4, 5], [4, 5], [-4, -3]][i], T = (a, b, q) => ({ transform: 'translate(' + a + 'px,' + b + 'px) scale(' + q + ')' }); p.setAttribute('d', ANGOLI); p.setAttribute('class', k); s.appendChild(p);
      p.animate([Object.assign(T(d[0] * 1.6, d[1] * 1.6, 2.1), { easing: NETTO }), Object.assign(T(d[0], d[1], 0.92), { offset: 0.36, easing: FERMO }), Object.assign(T(0, 0, 1), { offset: 0.56, easing: FERMO }), Object.assign(T(0, 0, 1), { offset: 0.8, easing: DENTRO }), T(0, 0, 0.3)], { duration: 260, fill: 'both' });
    });
    doc.body.appendChild(s); setTimeout(() => s.remove(), 262);
  }
  doc.addEventListener('pointerdown', (e) => { if (AN.reduced || e.button > 0 || !e.target.closest) return; const t = e.target.closest('a, button, summary, label.btn, [role="tab"], [role="radio"], .poster-card'); if (t && !t.disabled) crocini(e.clientX, e.clientY); }, true);

  /* ================= IL CONTATORE DEI SUPERSTITI ================= 
   * Quando scende il numero si schiaccia sotto al colpo, rosso per due pose, e torna in piedi. */
  const conta = AN.countTo;
  if (typeof conta === 'function') AN.countTo = function (e, n, o) {
    const r = conta.apply(this, arguments);
    try { if (e && e.id === 'aliveBig' && o && o.from > n && !AN.reduced) e.animate([{ transform: 'none', color: 'var(--c-kill)', easing: PESO }, { transform: 'translateY(.12em) scale(1.16,.62)', color: 'var(--c-kill)', offset: 0.3, easing: FERMO }, { transform: 'translate(.05em,-.03em) scale(.96,1.08)', color: 'var(--c-kill)', offset: 0.52, easing: FERMO }, { transform: 'none', offset: 0.7 }, { transform: 'none' }], { duration: 420, delay: (o.dur || 0) * 0.85 }); } catch (x) { /* solo decorazione */ }
    return r;
  };

  G.LOS_PALCO = { dayBoard, disBoard, finBoard, killCut, via: chiudi };
})(typeof window !== 'undefined' ? window : globalThis);
