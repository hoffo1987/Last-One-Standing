/* Last One Standing — la prima apertura del sito (src/manifesto/05-apertura.js, disegno in 05-apertura.css).
 * Le lastre della home entrano da sole, in CSS, dal primo istante in cui la pagina si vede: non aspettano gli script.
 * Il mondo invece ci mette di più: finché non è pronto la sua finestra è coperta da una quinta nella tinta, che si apre
 * quando il primo fotogramma è sullo schermo.
 *   html:not(.aperto)   la regia dell'apertura è in corso        html.mondo-su   il mondo (o la sua stampa) è sullo schermo
 * Finché manca «mondo-su» la tela del 3D resta nascosta: sarebbe un rettangolo nero.
 * Un tocco, un tasto, la rotella o un cambio di sezione la chiudono subito. Chi arriva direttamente su un'altra sezione trova
 * un sipario con il suo nome, che se ne va (via-sipario) appena il mondo è pronto, mentre entrano i pezzi della pagina.
 * Con il movimento ridotto non succede nulla: tutto è già al suo posto. */
(function (G) {
  'use strict';
  const doc = G.document; if (!doc || !doc.documentElement) return;
  const root = doc.documentElement, M = G.LOS_MONDO, DURA = 2600, FERMI = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
  let timer = 0, spia = null;
  function chiudi() {
    if (root.classList.contains('aperto')) return; clearTimeout(timer); if (spia) spia.disconnect();
    root.classList.add('aperto'); root.classList.remove('via-sipario'); FERMI.forEach((n) => G.removeEventListener(n, chiudi, true)); doc.removeEventListener('los:cover', chiudi);
  }
  if (root.hasAttribute('data-reduced-motion') || (G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches) || doc.hidden) { chiudi(); return; }
  FERMI.forEach((n) => G.addEventListener(n, chiudi, { capture: true, passive: true })); doc.addEventListener('los:cover', chiudi);
  // la quinta e il sipario aspettano il mondo, ma non per sempre
  const aspetta = (fai, ms) => {
    const ora = () => { if (spia) { spia.disconnect(); spia = null; } clearTimeout(timer); fai(); };
    if (root.classList.contains('mondo-su')) { ora(); return; }
    spia = new MutationObserver(() => { if (root.classList.contains('mondo-su')) ora(); }); spia.observe(root, { attributes: true, attributeFilter: ['class'] }); timer = setTimeout(ora, ms);
  };
  if ((root.dataset.vista || 'home') !== 'home') {
    const via = () => { root.classList.add('mondo-su', 'via-sipario'); if (M && M.arrivo) M.arrivo(root.dataset.vista); timer = setTimeout(chiudi, 640); };
    aspetta(() => { timer = setTimeout(via, Math.max(0, 560 - G.performance.now())); }, 4000); // il nome si legge almeno per mezzo secondo
    return;
  }
  aspetta(() => { root.classList.add('mondo-su'); timer = setTimeout(chiudi, DURA); }, 5000);
})(typeof window !== 'undefined' ? window : globalThis);
