/* Last One Standing — i capitoli entrano mentre si scende (src/manifesto/11-capitoli.js, disegno in 11-capitoli.css).
 * Sotto al menu della home ogni pezzo aspetta fuori posto (.attesa) e prende la classe .entra quando arriva a tiro.
 *   .attesa   non ancora visto     .entra   è arrivato: parte la sua animazione     --k   posto nella fila, per la cascata
 * Chi arriva dopo (le vignette, che nascono quando la partita dimostrativa è pronta) si mette in coda da sé. Niente
 * IntersectionObserver: in una scheda che non compone fotogrammi non avvisa mai; si misura allo scorrere e con un battito lento.
 * Col movimento ridotto nessun pezzo viene messo in attesa: la pagina è già intera. */
(function (G) {
  'use strict';
  const doc = G.document; if (!doc || !doc.querySelector) return;
  const AN = G.LOS_ANIM || {}, casa = doc.getElementById('v-home'), corpo = casa && casa.querySelector('.hm-corpo'); if (!corpo) return;
  const PEZZI = '.hm-mosse > .cartello, .hm-mosse li, .hm-numeri, .fact, .hm-storie, .hm-storie > .cartello, .hm-storie-t, .story, .hm-pilastri > div, .hm-arene > .cartello, .fette, .fetta, .hm-stagioni > .cartello, .hm-stagioni > .lastra';
  let coda = [], battito = 0;
  const fermo = () => AN.reduced || doc.documentElement.hasAttribute('data-reduced-motion');
  function misura() {
    if (casa.hidden) return; const H = G.innerHeight, tutto = fermo();
    coda = coda.filter((e) => {
      if (!e.isConnected) return false; const r = e.getBoundingClientRect(); if (!r.width && !r.height) return true;
      if (!tutto && r.top > H * 0.88) return true;
      e.classList.add('entra'); e.classList.remove('attesa'); return false;
    });
    if (!coda.length && battito) { clearInterval(battito); battito = 0; }
  }
  // chi è già sullo schermo non aspetta: comparirebbe e sparirebbe
  function raccogli() {
    if (fermo()) return; const H = G.innerHeight;
    corpo.querySelectorAll(PEZZI).forEach((e) => {
      if (e.classList.contains('attesa') || e.classList.contains('entra')) return;
      const r = e.getBoundingClientRect(); if (!casa.hidden && (r.width || r.height) && r.top < H * 0.88) { e.classList.add('entra'); return; }
      e.classList.add('attesa'); e.style.setProperty('--k', e.parentElement ? [...e.parentElement.children].indexOf(e) : 0); coda.push(e);
    });
    if (coda.length && !battito) battito = setInterval(misura, 400);
  }
  raccogli(); new MutationObserver((l) => { if (l.some((m) => [...m.addedNodes, ...m.removedNodes].some((n) => n.nodeType === 1))) { raccogli(); misura(); } }).observe(corpo, // non a ogni cifra che cambia
    { childList: true, subtree: true });
  G.addEventListener('scroll', misura, { passive: true }); G.addEventListener('resize', misura); doc.addEventListener('los:enter', misura);
})(typeof window !== 'undefined' ? window : globalThis);
