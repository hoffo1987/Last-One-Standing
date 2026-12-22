/* DIRETTA · LA MESSA IN ONDA (disegno e tempi in 41-diretta-moto.css). Solo decorazione: ui.js cambia la pagina subito, qui si mette
 * davanti per un istante quella di prima.
 *  - foto: una copia dei pezzi in vista della colonna, presa al tocco (o poco prima che la partita vada avanti da sola);
 *  - cambio canale: la foto si spezza in due fasce che scattano via, sotto due fogli di tinta, sopra il titolo in tre lastre (.do-cambio);
 *    indietro le fasce portano la pagina nuova e il moto gira al contrario;
 *  - righe: quelle sotto lo schermo stanno ferme (.do-giu), le famiglie ricevono lo strato del loro gesto (.do-fx);
 *  - superstiti: quando il numero scende, la lastra vecchia si stacca e cade (.do-piano);
 *  - AVANTI: i tre inchiostri fuori registro al tocco (.do-preme), la lancetta mentre la partita va da sola (.do-conta, --do-ms).
 * Ogni passo è protetto; i pezzi aggiunti sono aria-hidden, inerti e si tolgono da soli. */
(function (G) {
  'use strict';
  const D = G.document; if (!D || typeof MutationObserver === 'undefined') return;
  const $ = (q) => D.querySelector(q), safe = (fn) => function () { try { return fn.apply(this, arguments); } catch (e) { return null; } };
  const fermo = () => D.documentElement.hasAttribute('data-reduced-motion') || !!(G.LOS_ANIM && G.LOS_ANIM.reduced) || !!(G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const inVista = () => { const v = $('#v-diretta'), b = $('#liveBody'); return !!(v && b && !v.hidden && !b.hidden); };
  const daSola = () => { const p = $('#playBtn'); return !!p && p.getAttribute('aria-label') === 'Pausa'; };
  const colonna = () => $('#v-diretta .dr-testo');
  const nasce = (cls, tag) => { const e = D.createElement(tag || 'i'); e.className = cls; e.setAttribute('aria-hidden', 'true'); return e; };
  const rifai = (e, cls) => { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); };
  const numero = () => { const p = $('#bcPhase'), m = p && p.textContent.match(/\d+/); return m ? +m[0] : 0; };

  /* ---------- la foto della pagina ---------- */
  // dove sta un pezzo dentro alla colonna, senza contare le animazioni in corso
  const giu = (e, col) => { let x = 0, y = 0, o = e; while (o && o !== col) { x += o.offsetLeft; y += o.offsetTop; o = o.offsetParent; } return [x, y]; };
  const copia = (e) => {
    const c = e.cloneNode(true); [c, ...c.querySelectorAll('[id], .in, .rise')].forEach((x) => { x.removeAttribute('id'); x.classList.remove('in', 'rise', 'do-giu'); });
    c.querySelectorAll('.dx-fx, .do-fx').forEach((x) => x.remove()); return c;
  };
  const posa = safe(() => {
    const col = colonna(), feed = $('#phBody'); if (!col || !feed || !inVista()) return null;
    const r = col.getBoundingClientRect(), H = G.innerHeight, pezzi = [], sotto = G.innerWidth < 1000 ? r.top : 0; // sul telefono lo strato è grande quanto la colonna, altrove quanto lo schermo
    [...col.querySelectorAll(':scope > .dr-testa, :scope > .timeline, :scope > .pt-hud, :scope > .readbar'), ...feed.children].forEach((e) => {
      const h = e.offsetHeight; if (!h) return; const [x, y] = giu(e, col), t = y - col.scrollTop + r.top; if (t > H || t + h < 0) return;
      let c = copia(e); if (e.parentNode === feed) { const w = D.createElement('div'); w.className = feed.className; w.appendChild(c); c = w; }
      c.classList.add('do-pz'); c.style.cssText = 'left:' + x + 'px;top:' + (t - sotto) + 'px;width:' + e.offsetWidth + 'px'; pezzi.push({ c, t, b: t + h, sl: e.scrollLeft });
    });
    return { n: numero(), r, pezzi };
  });
  let foto = null, fotoT = 0;
  const scatta = () => { if (!fermo()) foto = posa(); };
  const scattaTra = (ms) => { clearTimeout(fotoT); fotoT = setTimeout(scatta, Math.max(0, ms)); };

  /* ---------- il cambio di canale ---------- */
  let cambio = null, cambioT = 0, partito = 0, attesa = 0;
  const togli = () => { clearTimeout(cambioT); if (cambio) { cambio.remove(); cambio = null; } };
  const fascia = (f, lato, H) => {
    const e = nasce('do-f ' + lato, 'div'), p = D.createElement('div'); p.className = 'do-p'; e.appendChild(p);
    f.pezzi.forEach((z) => { if (lato === 'a' ? z.t < H * 0.54 : lato === 'b' ? z.b > H * 0.46 : true) { const c = z.c.cloneNode(true); p.appendChild(c); if (z.sl) z.dopo = [...(z.dopo || []), c]; } });
    return e;
  };
  // le tre lastre del titolo, esattamente sopra a quello vero
  const stampa = safe((box, h) => {
    const r = h.getBoundingClientRect(), b = box.getBoundingClientRect(); if (box !== cambio || r.width < 4 || r.bottom < 40 || r.top > G.innerHeight - 40) return;
    const s = G.getComputedStyle(h), w = nasce('do-nome', 'div'); w.style.cssText = 'left:' + (r.left - b.left) + 'px;top:' + (r.top - b.top) + 'px;width:' + r.width + 'px';
    ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'fontStretch', 'lineHeight', 'letterSpacing', 'wordSpacing'].forEach((k) => { w.style[k] = s[k]; });
    ['n', 't', 'c'].forEach((k) => { const l = D.createElement('b'); l.className = 'do-l' + k; l.innerHTML = h.innerHTML; w.appendChild(l); }); box.appendChild(w);
  });
  let prima = 0;
  const fase = safe(() => {
    const n = numero(), h = $('#phTitle'), col = colonna(), feed = $('#phBody'); if (!n || !h || !col || !feed || n === prima) return;
    const era = prima, f = foto; prima = n; foto = null; togli(); feed.style.setProperty('--do-k', daSola() ? '.45' : '1'); feed.style.setProperty('--do-r', '60ms');
    if (!era || fermo() || !inVista() || (G.LOS_MONDO && G.LOS_MONDO.inViaggio)) return;
    scattaTra(1300); if (!f || f.n !== era) return;
    const avanti = n > era, dopo = avanti ? parseFloat(h.style.getPropertyValue('--dopo')) || 0 : 0, H = G.innerHeight, largo = G.innerWidth >= 1000;
    // si arriva sempre in cima alla pagina nuova: sotto alle fasce ci si va di netto, invece di vederla scorrere
    const chi = col.scrollTop > 0 ? col : G, dove = () => (chi === col ? col.scrollTop : G.scrollY), y = dove(), su = () => chi.scrollTo({ top: 0, behavior: 'instant' });
    const box = (cambio = nasce('do-cambio' + (avanti ? '' : ' do-ind') + (feed.querySelector('.memorial') && !feed.querySelector('.ev') ? ' do-lutto' : h.querySelector('.kc-shake') ? ' do-guaio' : ''), 'div')); box.inert = true; box.style.setProperty('--dopo', dopo + 'ms');
    if (!largo) box.style.cssText += ';left:' + f.r.left + 'px;top:' + f.r.top + 'px;width:' + f.r.width + 'px;height:' + f.r.height + 'px;--alza:' + Math.max(0, f.r.bottom - $('.player').getBoundingClientRect().top) + 'px';
    if (avanti && y > 200 && !daSola()) su();
    const porta = avanti ? f : posa(), tutto = []; if (!porta) { cambio = null; return; }
    const foglio = (l) => { const t = nasce('do-t ' + l); t.innerHTML = '<b>' + n + '</b>'; return t; };
    if (!avanti) tutto.push(fascia(f, 'tutta', H)); tutto.push(foglio('a'), foglio('b'), fascia(porta, 'a', H), fascia(porta, 'b', H)); box.append(...tutto); col.appendChild(box);
    [...f.pezzi, ...porta.pezzi].forEach((z) => (z.dopo || []).forEach((c) => { c.scrollLeft = z.sl; }));
    if (avanti) { feed.style.setProperty('--do-r', '270ms'); G.requestAnimationFrame(() => G.requestAnimationFrame(() => { if (box !== cambio) return; if (y > 200 && dove() > 0 && dove() < y) su(); stampa(box, h); if (dopo && $('.pb')) setTimeout(() => { if (box === cambio && attesa) sospendi(); }, 260); })); }
    else risale();
    partito = performance.now(); attesa = dopo; sospeso = false; cambioT = setTimeout(togli, avanti ? dopo + 430 : 318);
  });
  // sotto a un cartellone (.pb) il cambio di canale si ferma col titolo ancora fuori registro: quando il cartellone se ne va, per tempo
  // o perché qualcuno l'ha toccato, riparte da lì e la pagina nuova va in onda
  const FERMO = 215; let sospeso = false;
  const moti = () => [cambio, $('#phBody')].flatMap((e) => (e ? e.getAnimations({ subtree: true }) : [])).filter((a) => a.animationName);
  const sospendi = safe(() => { if (!cambio || sospeso) return; sospeso = true; moti().forEach((a) => { if (a.playState === 'running') { a.pause(); a.currentTime = attesa + FERMO; } }); clearTimeout(cambioT); cambioT = setTimeout(riprendi, 3200); });
  const riprendi = safe(() => { if (!cambio || !attesa) return; if (!sospeso) sospendi(); sospeso = false; attesa = 0; moti().forEach((a) => { if (a.playState === 'paused') a.play(); }); clearTimeout(cambioT); cambioT = setTimeout(togli, 430 - FERMO); });

  /* ---------- le righe ---------- */
  const PEZZI = { kill: 3, death: 1, betray: 3, dono: 1, patto: 2, mentore: 1, regia: 1 };
  const famiglia = (c) => (c.contains('ev-regia') ? 'regia' : c.contains('ev-mentor') ? 'mentore' : c.contains('fx-betray') ? 'betray' : c.contains('fx-death') ? 'death' : c.contains('lethal') ? 'kill' : c.contains('fx-sponsor') || c.contains('ev-dono') ? 'dono' : c.contains('fx-ally') || c.contains('fx-love') ? 'patto' : '');
  const righe = safe(() => {
    const feed = $('#phBody'), col = colonna(); if (!feed || !col || fermo()) return; const alto = col.getBoundingClientRect().top + (G.innerWidth < 1000 ? 0 : G.scrollY), fondo = G.innerHeight - 20;
    feed.querySelectorAll(':scope > .ev.in, .memorial.rise .mem').forEach((r) => {
      if (alto + giu(r, col)[1] > fondo) { r.classList.add('do-giu'); return; }
      const k = r.classList.contains('ev') && famiglia(r.classList); if (!k || r.querySelector(':scope > .do-fx')) return;
      r.classList.add('do-' + k); const fx = nasce('do-fx'); fx.innerHTML = '<i></i>'.repeat(PEZZI[k]); r.appendChild(fx); setTimeout(() => fx.remove(), 4200);
    });
  });

  /* ---------- i superstiti ---------- */
  let ultimo = NaN;
  const lastra = (n, cls) => { const v = $('.dr-conto > .dr-n'), c = copia(v); c.classList.add(cls); c.setAttribute('aria-hidden', 'true'); c.firstElementChild.textContent = n; c.style.left = v.offsetLeft + 'px'; c.style.top = v.offsetTop + 'px'; c.style.width = v.offsetWidth + 'px'; return c; };
  const cade = (era) => {
    const cadono = D.querySelectorAll('.do-piano'); if (cadono.length > 4) cadono[cadono.length - 1].remove();
    const c = lastra(era, 'do-piano'); $('.dr-conto > .dr-n').after(c); setTimeout(() => c.remove(), 900); // la più vecchia resta davanti
  };
  // senza 3D il numero scorre da solo in un secondo: cade un piano solo, e se c'è un cartellone davanti aspetta che se ne vada
  let scorre = 0, attende = null;
  const piano = safe(() => {
    const e = $('#aliveBig'), n = parseInt(e.textContent, 10), era = ultimo; ultimo = n; if (!(n < era) || fermo() || !inVista()) return;
    e.getAnimations().forEach((a) => a.cancel()); if (!D.documentElement.classList.contains('senza-mondo')) { cade(era); return; }
    const ora = performance.now(), segue = ora - scorre < 300; scorre = ora; if (segue) return; if ($('.pb')) { if (attende == null) attende = era; } else cade(era);
  });
  // si torna indietro: il piano caduto risale e si rimette al suo posto
  function risale() { const n = parseInt($('#aliveBig').textContent, 10), era = ultimo; if (!(n > era)) return; const sotto = lastra(era, 'do-sotto'), c = lastra(n, 'do-piano'); c.classList.add('do-su'); $('.dr-conto > .dr-n').after(sotto, c); setTimeout(() => { sotto.remove(); c.remove(); }, 480); }

  /* ---------- i comandi ---------- */
  let premuto = 0;
  const preme = safe((b) => { const ora = performance.now(); if (!b || fermo() || ora - premuto < 60) return; premuto = ora; rifai(b, 'do-preme'); });
  const lancetta = safe(() => {
    const b = $('#nextBtn'), p = $('#playBtn'), ms = +p.dataset.ms || 3800; if (!daSola() || b.disabled || fermo()) { b.classList.remove('do-conta'); return; }
    b.style.setProperty('--do-ms', ms + 'ms'); rifai(b, 'do-conta'); if (partito && performance.now() - partito < 60) preme(b); scattaTra(ms - 140);
  });

  const via = safe(() => {
    const guarda = (q, fn, o) => { const e = $(q); if (e) new MutationObserver(fn).observe(e, o); }, testo = { childList: true, characterData: true, subtree: true };
    prima = numero(); ultimo = parseInt(($('#aliveBig') || {}).textContent, 10);
    guarda('#bcPhase', fase, testo); guarda('#aliveBig', piano, testo); guarda('#phBody', (ms) => { if (ms.some((m) => m.target.id === 'phBody' && m.addedNodes.length)) righe(); }, { childList: true });
    guarda('#playBtn', lancetta, { attributes: true, attributeFilter: ['aria-label', 'data-ms'] });
    new MutationObserver((ms) => { if (ms.some((m) => [...m.removedNodes].some((x) => x.classList && x.classList.contains('pb')))) { riprendi(); if (attende != null) { const n = attende; attende = null; if (inVista() && !fermo() && n > ultimo) cade(n); } } }).observe(D.body, { childList: true });
    D.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('#v-diretta :is(#nextBtn, #prevBtn, #playBtn, .tph)'); if (!b) return; scatta(); if (b.matches('.pbtn')) preme(b); }, true);
    D.addEventListener('keydown', (e) => { if (!inVista() || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') || /input|textarea|select/i.test(e.target.tagName) || D.querySelector('dialog[open]')) return; scatta(); preme($(e.key === 'ArrowRight' ? '#nextBtn' : '#prevBtn')); }, true);
  });
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', via); else via();
})(typeof window !== 'undefined' ? window : globalThis);
