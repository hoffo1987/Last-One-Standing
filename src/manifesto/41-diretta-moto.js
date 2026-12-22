/* DIRETTA · IL MOTO: solo decorazione, senza toccare ui.js (la regia è scritta in 41-diretta-moto.css).
 *  - a ogni cambio di fase: il verso (--dx-dir), il titolo vecchio che viene tagliato via (.dm-fantasma), la classe .dm-fase
 *    sulla colonna del testo, la casella vecchia della linea del tempo (.dm-ex), lo scatto della lastra AVANTI (.dm-scatto);
 *  - le righe sotto lo schermo non si animano (.dm-giu);
 *  - gli scoppi di segni vanno sul bordo sinistro della loro riga, fuori dal testo;
 *  - il numero di una targa di luogo che cambia batte un colpo (.dm-n);
 *  - quando la partita va da sola, la banda sulla lastra AVANTI si riempie nel tempo che manca alla fase dopo (.dm-attesa, --dm-att; il tempo lo scrive ui.js in #playBtn[data-ms]).
 * Ogni passo è protetto: se manca un pezzo non succede niente. Gli elementi aggiunti sono aria-hidden e si tolgono da soli. */
(function (G) {
  'use strict';
  if (!G.document) return;
  const D = G.document, $ = (q) => D.querySelector(q);
  const safe = (fn) => function () { try { return fn.apply(this, arguments); } catch (e) { /* solo decorazione */ } };
  const fermo = () => D.documentElement.hasAttribute('data-reduced-motion') || (G.LOS_ANIM && G.LOS_ANIM.reduced) || (G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rifai = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  // la lastra AVANTI scatta: al tocco (subito, anche se la fase aspetta una scelta) e quando la riproduzione va avanti da sola
  let scattoAlle = 0;
  const scatto = safe(() => { const b = $('#nextBtn'), ora = performance.now(); if (!b || fermo() || ora - scattoAlle < 90) return; scattoAlle = ora; rifai(b, 'dm-scatto'); });

  // la partita va da sola: ui.js scrive in #playBtn[data-ms] quanto manca alla fase dopo, e la banda si riempie in quel tempo
  const banda = safe(() => {
    const b = $('#nextBtn'), pl = $('#playBtn'); if (!b || !pl) return;
    if (pl.getAttribute('aria-label') !== 'Pausa' || b.disabled || fermo()) { b.classList.remove('dm-attesa'); return; }
    b.style.setProperty('--dm-att', (+pl.dataset.ms || 3800) + 'ms'); rifai(b, 'dm-attesa');
  });

  // il cambio di fase
  let prima = null, faseT = 0;
  const titoloDi = (h) => (h.getAttribute('aria-label') || h.textContent || '').trim();
  const fase = safe(() => {
    const p = $('#bcPhase'), h = $('#phTitle'), col = $('#v-diretta .dr-testo'); if (!p || !h || !col) return;
    const m = p.textContent.match(/\d+/), n = m ? +m[0] : 0, ora = { n, testo: titoloDi(h) };
    const vecchia = prima; prima = ora;
    if (!vecchia || !n || vecchia.n === n || fermo() || $('#liveBody').hidden) return;
    const dir = n > vecchia.n ? 1 : -1;
    const r = h.getBoundingClientRect(); // prima di mettere la classe: poi il titolo è spostato dalla sua entrata
    col.style.setProperty('--dx-dir', dir); col.style.setProperty('--dopo', h.style.getPropertyValue('--dopo') || '0ms');
    col.classList.toggle('dm-ind', dir < 0); rifai(col, 'dm-fase');
    clearTimeout(faseT); faseT = setTimeout(() => col.classList.remove('dm-fase'), (parseFloat(h.style.getPropertyValue('--dopo')) || 0) + 1500);
    // il titolo di prima: una copia che la lama porta via mentre le lettere nuove cadono
    D.querySelectorAll('.dm-fantasma').forEach((x) => x.remove());
    if (vecchia.testo && r.width > 4 && r.bottom > 0 && r.top < G.innerHeight) {
      const cs = G.getComputedStyle(h), f = D.createElement('div'); f.className = 'dm-fantasma'; f.setAttribute('aria-hidden', 'true'); f.textContent = vecchia.testo;
      f.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;font-family:' + cs.fontFamily + ';font-size:' + cs.fontSize + ';font-weight:' + cs.fontWeight + ';font-style:' + cs.fontStyle + ';line-height:' + cs.lineHeight + ';font-stretch:' + cs.fontStretch + ';letter-spacing:' + cs.letterSpacing + ';text-shadow:' + cs.textShadow + ';color:' + cs.color;
      h.parentNode.appendChild(f); f.addEventListener('animationend', () => f.remove()); setTimeout(() => f.remove(), 500);
    }
    // la casella da cui si viene
    const caselle = D.querySelectorAll('#timeline .tph'), ex = caselle[vecchia.n - 1]; if (ex && !ex.classList.contains('cur')) ex.classList.add('dm-ex');
    // le righe sotto lo schermo arrivano già ferme
    const fondo = G.innerHeight - 24;
    D.querySelectorAll('#phBody > .ev.in, #phBody .memorial.rise .mem').forEach((x) => { if (x.getBoundingClientRect().top > fondo) { x.classList.add('dm-giu'); const fx = x.querySelector(':scope > .dx-fx'); if (fx) fx.remove(); } });
    if (dir > 0) scatto();
  });

  // gli scoppi: dal punto dove li mette anim.js (sopra il testo) al bordo sinistro della riga, in fila, e via in fretta
  const scoppi = safe((nuovi) => {
    const s0 = nuovi[0], x = parseFloat(s0.style.left) + 11, y = parseFloat(s0.style.top);
    if (y < 0 || y > G.innerHeight) { nuovi.forEach((s) => s.remove()); return; } // la riga è fuori dallo schermo: niente da far vedere
    const sotto = D.elementFromPoint(Math.max(1, Math.min(G.innerWidth - 2, x)), Math.max(1, Math.min(G.innerHeight - 2, y))), riga = sotto && sotto.closest ? sotto.closest('.ev') : null; if (!riga) return;
    const r = riga.getBoundingClientRect(), n = nuovi.length, stretto = r.left < 70; // poco margine: restano nel bordo, senza uscire dallo schermo
    nuovi.forEach((s, k) => {
      s.style.left = (stretto ? Math.max(3, r.left - 27 + rnd(-2, 4)) : r.left - 6 + rnd(-8, 6)) + 'px'; s.style.top = r.top + r.height * (0.1 + 0.8 * (k + rnd(0.1, 0.9)) / n) - 11 + 'px';
      s.style.setProperty('--dx', (stretto ? rnd(-3, 3) : -rnd(10, 30)) + 'px'); s.style.setProperty('--dy', rnd(-22, 22) + 'px'); s.style.animationDelay = Math.round(k * 14) + 'ms'; s.classList.add('dm-bordo');
    });
  });

  // le targhe dei luoghi: il numero che cambia
  const targhe = safe((ms) => {
    if (fermo()) return;
    ms.forEach((m) => { const i = m.target.nodeType === 1 ? m.target : m.target.parentNode; if (!i || i.tagName !== 'I') return; const t = i.textContent; if (i.dataset.dmN != null && i.dataset.dmN !== t) rifai(i, 'dm-n'); i.dataset.dmN = t; });
  });

  const via = safe(() => {
    if (typeof MutationObserver === 'undefined') return;
    const p = $('#bcPhase'); if (p) { new MutationObserver(fase).observe(p, { childList: true, characterData: true, subtree: true }); fase(); }
    const pl = $('#playBtn'); if (pl) new MutationObserver(banda).observe(pl, { attributes: true, attributeFilter: ['aria-label', 'data-ms'] }); // ogni volta che il tempo riparte, riparte anche la banda
    const b = $('#nextBtn'); if (b) b.addEventListener('click', scatto);
    new MutationObserver((ms) => { const nuovi = []; ms.forEach((m) => m.addedNodes.forEach((x) => { if (x.nodeType === 1 && x.classList.contains('dom-burst')) nuovi.push(x); })); if (nuovi.length) scoppi(nuovi); }).observe(D.body, { childList: true });
    // sul telefono il cassetto si apre al posto del testo: il contenuto entra con un taglio (solo all'apertura)
    const lb = $('#liveBody'), sb = $('#sideBody'); let eraAperto = !!(lb && lb.classList.contains('lato-aperto')), apreT = 0;
    if (lb && sb) new MutationObserver(safe(() => { const a = lb.classList.contains('lato-aperto'); if (a && !eraAperto && !fermo() && G.innerWidth < 1000) { rifai(sb, 'dm-apre'); clearTimeout(apreT); apreT = setTimeout(() => sb.classList.remove('dm-apre'), 420); } eraAperto = a; })).observe(lb, { attributes: true, attributeFilter: ['class'] });
    const z = $('#zoneTag'); if (z) new MutationObserver(targhe).observe(z, { childList: true, characterData: true, subtree: true });
  });
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', via); else via();
})(typeof window !== 'undefined' ? window : globalThis);
