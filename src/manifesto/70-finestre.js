/* Last One Standing — le finestre (src/manifesto/70-finestre.js).
 * Quando un dialogo si apre riceve per poco la classe «entra»: le animazioni d'ingresso (70-finestre.css) partono solo lì,
 * e non ogni volta che ui.js ne riscrive il contenuto mentre si usa. Si riparte sempre dall'alto.
 * Mentre si scorre c'è «scorsa»: il cuneo per chiudere si fa più piccolo e non copre le righe. */
(function (G) {
  'use strict';
  if (typeof document === 'undefined') return;
  const DURA = 1300;
  document.querySelectorAll('dialog').forEach((d) => {
    let aperto = false, t = 0;
    new MutationObserver(() => {
      if (d.open === aperto) return;
      aperto = d.open; clearTimeout(t); d.classList.remove('entra', 'gira');
      if (!aperto) return;
      d.scrollTop = 0; d.classList.add('entra'); t = setTimeout(() => d.classList.remove('entra'), DURA);
    }).observe(d, { attributes: true, attributeFilter: ['open'] });
    d.addEventListener('scroll', () => d.classList.toggle('scorsa', d.scrollTop > 60), { passive: true });
    // il ritratto, il cuneo per chiudere e le frecce stanno fermi sullo schermo e non fanno parte di quello che scorre:
    // con la rotella sopra di loro si muoverebbe la pagina dietro. Deve muoversi la finestra
    d.addEventListener('wheel', (e) => {
      if (e.defaultPrevented || e.ctrlKey) return;
      let x = e.target;
      while (x && x !== d) { const s = getComputedStyle(x); if (s.position === 'fixed') break; if (x.scrollHeight > x.clientHeight + 1 && /auto|scroll/.test(s.overflowY)) return; x = x.parentElement; }
      if (!x || x === d) return;
      e.preventDefault(); d.scrollTop += e.deltaY * (e.deltaMode === 1 ? 32 : 1);
    }, { passive: false });
  });
})(typeof window !== 'undefined' ? window : globalThis);
