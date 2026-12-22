/* Last One Standing — scegliere (src/manifesto/21-scelta.js).
 * Solo decorazione per 21-cast-moto.css e 31-arena-moto.css: niente logica, niente testi. Mette gli appigli che al foglio mancano
 * (l'onda del cast in tavola, la lama più alta della scheda, il tocco sulla difficoltà) e i colpi nel mondo 3D. Tutto quello
 * che aggiunge si toglie da solo; se qualcosa va storto la pagina resta com'era. */
(function (G) {
  'use strict';
  if (typeof document === 'undefined') return;
  const doc = document, $ = (q, r) => (r || doc).querySelector(q);
  const prova = (f) => function () { try { return f.apply(this, arguments); } catch (e) { /* è solo decorazione */ } };
  const fermo = () => { const A = G.LOS_ANIM; return !!(A && A.reduced) || doc.documentElement.hasAttribute('data-reduced-motion') || !!(G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches); };
  const mondo = () => { const M = G.LOS_MONDO; return M && M.attivo && M.effetti ? M.effetti : null; };
  // un appiglio che dura poco: tolto e rimesso, così l'animazione riparte a ogni tocco
  const tocca = (el, nome, ms) => { el.removeAttribute(nome); void el.offsetWidth; el.setAttribute(nome, ''); clearTimeout(el['_' + nome]); el['_' + nome] = setTimeout(() => el.removeAttribute(nome), ms); };

  const avvia = prova(() => {
    /* ---------- la scheda: la lama più alta ha un colpo suo; «cambia» se ne va a regia finita ---------- */
    const sch = $('#castScheda'); let tS = 0;
    if (sch) new MutationObserver(prova(() => {
      if (!sch.classList.contains('cambia')) return;
      clearTimeout(tS); tS = setTimeout(() => sch.classList.remove('cambia'), 1150);
      let top = null, max = 0;
      sch.querySelectorAll('.sch-attr span').forEach((s) => { const v = +s.style.getPropertyValue('--v') || 0; s.removeAttribute('data-top'); if (v > max) { max = v; top = s; } });
      if (top) top.setAttribute('data-top', '');
    })).observe(sch, { attributes: true, attributeFilter: ['class'] });

    /* ---------- il cast in tavola: l'onda parte dal volto scelto, in diagonale ---------- */
    const lista = $('#castList'); let era = '';
    if (lista) new MutationObserver(prova(() => {
      const ora = lista.classList.contains('castdeal') ? 'castdeal' : lista.classList.contains('castenter') ? 'castenter' : '';
      if (ora === era) return; era = ora; if (!ora) return;
      // arrivando da un'altra sezione la lastra del viaggio copre la pagina ancora per 0,8 s: le carte aspettano lì sotto e si posano quando si scopre
      const M = G.LOS_MONDO, coperta = ora === 'castenter' && !!((M && M.inViaggio) || doc.querySelector('.vg'));
      if (coperta) lista.style.setProperty('--attesa', '.7s'); else lista.style.removeProperty('--attesa');
      const carte = [...lista.querySelectorAll('.tile')]; if (!carte.length) return;
      const r = carte.map((c) => c.getBoundingClientRect()), w = r[0].width + 14 || 1, h = r[0].height + 18 || 1;
      let k = carte.findIndex((c) => c.classList.contains('scelta')); if (k < 0) k = 0;
      carte.forEach((c, i) => {
        const dc = Math.round((r[i].left - r[k].left) / w), dr = Math.round((r[i].top - r[k].top) / h);
        c.style.setProperty('--o', Math.abs(dc) + Math.abs(dr));
        c.style.setProperty('--ox', -Math.sign(dc) * 46 + 'px'); c.style.setProperty('--oy', (dc || dr ? -Math.sign(dr) * 46 : -40) + 'px');
        c.style.setProperty('--or', Math.max(-9, Math.min(9, (dc - dr) * 3 || 6)) + 'deg');
      });
    })).observe(lista, { attributes: true, attributeFilter: ['class'] });

    /* ---------- l'arena ---------- */
    const diff = $('#diffSeg'); if (diff) diff.addEventListener('click', prova((e) => { if (e.target.closest('button') && !fermo()) tocca(diff, 'data-tocco', 520); }));
    const giorni = $('#maxDays'), cifra = $('#maxDaysOut');
    if (giorni && cifra) giorni.addEventListener('input', prova(() => { if (!fermo() && cifra.animate) cifra.animate([{ transform: 'translateY(-5px) scale(1.34) rotate(-5deg)' }, { transform: 'none' }], { duration: 150, easing: 'cubic-bezier(.34, 1.56, .64, 1)' }); }));
    // il mondo cambia: un colpetto alla camera quando il nome sbatte
    const temi = $('#themeList'); let tT = 0;
    if (temi) temi.addEventListener('click', prova((e) => { if (!e.target.closest('[data-theme]') || fermo()) return; clearTimeout(tT); tT = setTimeout(prova(() => { const E = mondo(); if (E) E.scossa(0.4); }), 150); }));
    // AVVIA: fotogramma d'impatto nel 3D e una stella che scoppia dal pulsante e si richiude
    const via = $('#btnStart');
    if (via) via.addEventListener('click', prova(() => {
      if (via.disabled || fermo()) return;
      const b = via.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
      tocca(via, 'data-colpo', 460);
      const E = mondo(); if (E) E.colpo({ x: x, y: y, forza: 1 });
      doc.querySelectorAll('.av-botto').forEach((v) => v.remove());
      // con «Giocatore» o «Regista» si apre subito una finestra di scelta: lì basta il colpo sul pulsante, la stella le passerebbe sopra
      const r = $('#ritmoSeg [aria-checked="true"]'); if (!r || r.dataset.v !== 'spettatore' || doc.querySelector('dialog[open]')) return;
      const s = doc.createElement('div'); s.className = 'av-botto'; s.setAttribute('aria-hidden', 'true'); s.style.setProperty('--x', x + 'px'); s.style.setProperty('--y', y + 'px'); s.innerHTML = '<i></i><i></i><i></i>';
      doc.body.appendChild(s); setTimeout(() => s.remove(), 420);
    }));
  });
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', avvia); else avvia();
})(typeof window !== 'undefined' ? window : globalThis);
