/* Le tavole a inchiostro della guida all'arena: cieli, disastri e oggetti, disegnati con la stessa mano delle carte della regia.
   atlas.js chiede qui il disegno e, se manca, usa il suo. Il foglio è 35-tavole.css; i disegni stanno in 36-tavole-*.js e si aggiungono con
     LOS_TAVOLE.cieli({ famiglia: (k) => 'forme svg' })   le famiglie sono quelle di atlas.js (LOS_ATLAS.families)
     LOS_TAVOLE.cose({ tipo: (k) => 'forme svg' })        i tipi sono quelli dello zaino
   Il foglio è 200 × 200. Un cielo lo riempie tutto e viene ritagliato: in piedi (circa 130 × 200) nel clima, quasi quadrato nei disastri; il soggetto sta quindi
   al centro, largo al massimo 116. Un oggetto non ha fondo: vive sulla carta o sulla tinta. Solo colori pieni, con le classi del foglio:
     tn inchiostro, tc carta, tk tinta, ts tinta scura, tl tinta chiara, tr rosso; tb e tbb bordo d'inchiostro, normale e grosso; tf il fondo dietro a un oggetto.
   k = { r() numeri a caso sempre uguali per lo stesso nome, n nome senza accenti, tipo 'meteo' | 'disastri', punti e punti2 retino d'inchiostro e di carta (da usare come fill) } */
(function (G) {
  'use strict';
  const cieli = {}, cose = {}; let giro = 0;
  const caso = (s) => { let x = 7; for (const c of String(s)) x = (x * 31 + c.charCodeAt(0)) >>> 0; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); };
  function foglio(cls, fn, nome, tipo) {
    const id = 'tav' + (++giro).toString(36), k = { r: caso(nome), n: nome, tipo, punti: 'url(#' + id + ')', punti2: 'url(#' + id + 'c)' };
    let forme = ''; try { forme = fn(k); } catch (e) { return ''; }
    const retino = (q, c) => '<pattern id="' + id + q + '" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><circle class="' + c + '" cx="4.5" cy="4.5" r="2.5"/></pattern>';
    return '<svg class="tav ' + cls + '" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' + (forme.includes(k.punti) ? retino('', 'tn') : '') + (forme.includes(k.punti2) ? retino('c', 'tc') : '') + '</defs>' + forme + '</svg>';
  }
  G.LOS_TAVOLE = {
    cieli: (o) => Object.assign(cieli, o), cose: (o) => Object.assign(cose, o),
    cielo: (fam, nome, tipo) => (cieli[fam] ? foglio('tav-cielo', cieli[fam], nome || fam, tipo || 'meteo') : ''),
    oggetto: (tipo) => (cose[tipo] ? foglio('tav-cosa', cose[tipo], tipo, 'oggetti') : ''),
    quali: () => ({ cieli: Object.keys(cieli), cose: Object.keys(cose) }),
  };
})(window);
