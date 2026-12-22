/* Last One Standing — l'editor e la scheda del concorrente (src/manifesto/72-concorrente.js).
 * Cinque aiuti; se uno manca, la finestra funziona lo stesso:
 *   1. freccia sinistra e destra passano al concorrente accanto, se il fuoco non è in un campo o sulle linguette (che già le usano);
 *   2. meno e più accanto al numero della squadra: cambiano il campo e mandano lo stesso evento di quando ci si scrive;
 *   3. i volti a fascia vengono inquadrati sugli occhi (src/skin/05-occhi.js), foto dell'utente comprese;
 *   4. le foto degli amici, piccole e a colori: dove diventano giganti si stampano a punti (.stampa), con i grigi misurati qui;
 *   5. le linguette: la fascia sa quando è ferma in cima (.in-cima), e sul telefono la sezione scelta sale sotto gli occhi. */
(function (G) {
  'use strict';
  if (typeof document === 'undefined') return;
  const ed = document.getElementById('editDlg'), pf = document.getElementById('profDlg');

  /* ---------- 1. le frecce della tastiera ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable], [role="tab"]')) return;
    // solo la finestra in cima: se sopra ce n'è un'altra (la foto) le frecce sono sue
    const aperte = [...document.querySelectorAll('dialog[open]')], d = aperte.length === 1 ? aperte[0] : null;
    if (!d || (d !== ed && d !== pf)) return;
    const v = e.key === 'ArrowLeft' ? '-1' : '1', b = d.querySelector('.fin-gira [data-gira="' + v + '"], .fin-gira [data-e="gira"][data-v="' + v + '"]');
    if (b) { e.preventDefault(); b.click(); }
  });

  /* ---------- 2. la squadra, un passo alla volta ---------- */
  if (ed) ed.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sq]'), campo = b && ed.querySelector('#e-team'); if (!campo) return;
    campo.value = Math.min(99, Math.max(1, (Math.round(+campo.value) || 1) + +b.dataset.sq));
    campo.dispatchEvent(new Event('input', { bubbles: true }));
  });

  /* ---------- 3. occhi al centro delle fasce ---------- */
  // [selettore, quota degli occhi nel riquadro]
  const FASCE = [['.fin-figura .av > img', 0.42], ['.pf-person .av > img', 0.5], ['.person > .av > img', 0.44], ['.pf-preda .av > img', 0.5], ['.relchi .av > img', 0.5], ['.goal > .av > img', 0.5]];

  /* ---------- 4. le foto degli amici, a punti ---------- */
  // le ombre devono cadere sul nero e le luci sulla carta, qualunque sia la foto: si guardano i grigi del volto e si dicono al foglio di stile
  const grigi = new Map();
  function stampa(im) {
    const av = im.parentElement; if (av.classList.contains('stampa')) return;
    av.classList.add('stampa');
    const misura = () => {
      let q = grigi.get(im.src);
      if (!q) {
        const c = document.createElement('canvas'); c.width = c.height = 40;
        const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, 40, 40);
        let px; try { px = g.getImageData(8, 5, 24, 30).data; } catch (err) { return; } // immagine di un altro sito: valgono le misure di riserva
        const v = []; for (let i = 0; i < px.length; i += 4) v.push((0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255);
        v.sort((a, b) => a - b);
        const a = (f) => v[Math.floor(f * (v.length - 1))], ombra = a(0.1);
        const forza = Math.min(6, Math.max(1, 0.94 / Math.max(0.16, a(0.88) - ombra), 0.42 / Math.max(0.05, a(0.5) - ombra))), co = 2 * (ombra * forza + 0.46);
        grigi.set(im.src, q = [(forza / co).toFixed(3), co.toFixed(3)]);
      }
      av.style.setProperty('--lu', q[0]); av.style.setProperty('--co', q[1]);
    };
    if (im.complete && im.naturalWidth) misura(); else im.addEventListener('load', misura, { once: true });
  }
  [ed && ed.querySelector('#editBody'), pf && pf.querySelector('#profBody')].forEach((corpo) => {
    if (!corpo) return;
    const inquadra = () => {
      try { corpo.querySelectorAll(':is(.fin-figura .av, .pf-killers .av, .goal > .av) > img:not(.volto)').forEach(stampa); } catch (err) { /* resta la foto com'è */ }
      try { if (G.LOS_OCCHI) FASCE.forEach(([s, q]) => corpo.querySelectorAll(s).forEach((im) => G.LOS_OCCHI.fit(im, q))); } catch (err) { /* resta il ritaglio del foglio di stile */ }
    };
    new MutationObserver(inquadra).observe(corpo, { childList: true }); inquadra();
  });

  /* ---------- 5. le linguette ---------- */
  if (!pf) return;
  const telefono = G.matchMedia ? G.matchMedia('(max-width: 760px)') : { matches: false }, calma = G.matchMedia ? G.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  pf.addEventListener('scroll', () => { const f = pf.querySelector('.pf-tabs'); if (f) f.classList.toggle('in-cima', f.getBoundingClientRect().top < 1); }, { passive: true });
  // in fondo allo schermo del telefono si sceglie una sezione che sta più giù: la si porta su, sennò sembra che non sia successo niente
  pf.addEventListener('click', (e) => {
    if (!telefono.matches || !e.target.closest('[data-ptab]')) return;
    const p = pf.querySelector('.pf-panel:not([hidden])'), y = p ? p.getBoundingClientRect().top : 0;
    if (y > G.innerHeight * 0.4) pf.scrollBy({ top: y - 70, behavior: calma.matches || document.documentElement.hasAttribute('data-reduced-motion') ? 'auto' : 'smooth' });
  });
})(typeof window !== 'undefined' ? window : globalThis);
