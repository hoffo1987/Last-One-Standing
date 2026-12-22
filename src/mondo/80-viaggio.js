/* Last One Standing — i viaggi tra una sezione e l'altra (src/mondo/80-viaggio.js).
 * Con il mondo 3D acceso cambiare sezione è un viaggio di camera, non uno stacco: i pezzi della pagina vecchia volano via,
 * la camera parte, il nome della sezione attraversa lo schermo su una lastra storta e, mentre passa, la pagina cambia sotto.
 * Poi i pezzi nuovi arrivano uno dopo l'altro dal lato del viaggio.
 *   0–240 ms   escono i pezzi          150 ms   parte la camera          ~430 ms   la pagina cambia
 *   110–1100 ms passa la lastra        560–1420 ms   entrano i pezzi nuovi
 * Se il posto nuovo va ancora costruito la lastra resta giù finché non è pronto: se ne va solo dopo il cambio di pagina.
 * Un tocco, un tasto o un'altra scelta la chiudono subito. Senza 3D il viaggio è lo stesso, con la stampa del posto nuovo al
 * posto della camera; col movimento ridotto o con la scheda nascosta la pagina cambia e basta.
 * Eventi: los:cover {view, dir, hue} quando la pagina è cambiata, los:enter {view, dir} a viaggio finito. */
(function (G) {
  'use strict';
  const doc = G.document, M = G.LOS_MONDO, AN = G.LOS_ANIM; if (!doc || !M || !M.T || !AN) return;
  const root = doc.documentElement;
  const E = { out: 'cubic-bezier(.16,1,.3,1)', in: 'cubic-bezier(.7,0,.84,0)', io: 'cubic-bezier(.76,0,.24,1)', kick: 'cubic-bezier(.34,1.56,.64,1)' };
  const ORDINE = ['home', 'cast', 'arena', 'diretta', 'esito', 'trofei'], PASSO = { home: 'lama', cast: 'schegge', arena: 'lama', diretta: 'inchiostro', esito: 'stella', trofei: 'retino' };
  const verso = () => { const v = (G.location.hash || '').slice(1); return ORDINE.includes(v) ? v : 'home'; };
  const suona = (n, o) => { try { const s = G.LOS_LOOK && G.LOS_LOOK.sfx; if (s) s.play(n, o); } catch (e) { /* niente */ } };
  const avvisa = (n, d) => { try { doc.dispatchEvent(new CustomEvent(n, { detail: d })); } catch (e) { /* niente */ } };
  let puntatore = null, corrente = null;
  Object.defineProperty(M, 'inViaggio', { get: () => !!corrente });
  doc.addEventListener('pointerdown', (e) => { puntatore = { x: e.clientX, y: e.clientY, t: performance.now() }; }, true);

  /* ---------- i pezzi di una pagina ----------
   * Ogni sezione si smonta in poche lastre grandi, non in cento frammenti. Si animano solo quelle sullo schermo. */
  const PEZZI = {
    home: '.hm-logo, .hm-titolo, .menu .voce, .hm-onda, .hm-giu-b, .hm-corpo > *',
    cast: '.cs-testa .titolone, .cs-testa .help, .cs-arnesi, .castov, .cs-scheda .sch > *, #castList .tile, .cs-legami, .molo-in',
    arena: '.ar-elenco .titolone, .ar-voce, .ar-nome > *, .ar-regole, .ar-guida > *, .molo-in',
    diretta: '.dr-testa > *, .timeline, .pt-hud, .readbar, .livefeed > *, .dr-conto, .dr-voci, .dr-lato, .playerin, .vuoto-t > *',
    esito: '.winhero .fn-top, .winhero .fn-title, .winhero h1, .winhero .fn-sub, .winhero .fn-crew, .winhero .fn-stats, .resactions, #causalReport, .resgrid .block, .vuoto-t > *',
    trofei: '.tr-testa > *, .tr-nome > *, .bc-count, .bc-cat, .album > *, .bc-rec > *',
  };
  function pezzi(v, max) {
    const sec = doc.getElementById('v-' + v), H = G.innerHeight, out = []; if (!sec || sec.hidden) return out;
    for (const e of sec.querySelectorAll(PEZZI[v])) { if (out.length >= max) break; const r = e.getBoundingClientRect(); if (r.width && r.height && r.bottom > 0 && r.top < H) out.push({ e, r }); }
    return out.sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left).map((x) => x.e);
  }
  const anima = (e, kf, o) => { try { return e.animate(kf, Object.assign({ fill: 'both' }, o)); } catch (x) { return null; } };
  /* ---------- il disegno di ogni viaggio ----------
   * Qui ci sono i tempi e il viaggio comune; la figura di ogni destinazione sta in manifesto/06-viaggi.js:
   *   LOS_VIAGGI[sezione] = { entra(strato, v), esce(strato, v), via(pezzo, i, v), pezzo(pezzo, i, v) }   (ognuna facoltativa)
   * entra disegna dentro .vg al via, esce la manda via quando la pagina è cambiata (430 ms, e a 1420 finisce tutto); via e pezzo
   * restituiscono { kf, o }: come se ne va un pezzo vecchio (entro 430 ms) e come arriva uno nuovo. v = { a, da, dir, h, parola, n, gioca }:
   * ogni moto passa da v.gioca(elemento, fotogrammi, opzioni), così un tocco lo ferma. */
  const figura = (a) => (G.LOS_VIAGGI || {})[a] || {};
  const disegna = (f, ...x) => { if (typeof f !== 'function') return null; try { return f(...x) || true; } catch (e) { return null; } };
  // i pezzi di una pagina arrivano uno dopo l'altro dal lato del viaggio
  function arrivo(v, dir, gioca, giro) {
    if (v === 'esito' && doc.querySelector('.winhero.fn-play')) return; // la prima volta la vittoria ha la sua regia
    const mio = figura(v).pezzo; giro = giro || { a: v, da: null, dir, h: null, parola: '', n: 6, gioca };
    pezzi(v, 26).forEach((e, i) => { const p = disegna(mio, e, i, giro); if (p && p.kf) { gioca(e, p.kf, Object.assign({ duration: 480, delay: 130 + Math.min(i * 30, 520), easing: E.out, fill: 'backwards', composite: 'add' }, p.o)); return; } gioca(e, [{ transform: 'translate(' + dir * (38 + (i % 3) * 16) + 'vw,' + (i % 2 ? -3 : 4) + 'vh) rotate(' + dir * (3 + (i % 4) * 2) + 'deg)' }, { transform: 'none' }], { duration: 480, delay: 130 + Math.min(i * 30, 520), easing: E.out, fill: 'backwards', composite: 'add' }); });
  }
  // chi apre il sito direttamente su una sezione la vede arrivare allo stesso modo (la home ha la sua apertura: manifesto/05)
  M.arrivo = (v) => { if (!AN.reduced && !doc.hidden && typeof doc.body.animate === 'function') arrivo(v, 1, anima); };

  function viaggio(cambia, opt) {
    if (corrente) corrente.salta(true);
    const a = verso(), da = root.dataset.vista || 'home', dir = ORDINE.indexOf(a) >= ORDINE.indexOf(da) ? 1 : -1, P = G.LOS_PONTE, h = opt.hue != null ? opt.hue : 162;
    const vive = [], timer = []; let cambiata = false, finita = false, strato = null;
    const v = { salta: (muto) => fine(muto === true) }; corrente = v; // muto: si chiude senza cambiare pagina, perché ne parte subito un altro o si è tornati indietro
    const dopo = (ms, fn) => timer.push(setTimeout(fn, ms)), gioca = (e, kf, o) => { const x = anima(e, kf, o); if (x) vive.push(x); return x; };
    const swap = () => { if (cambiata) return; cambiata = true; vecchie.forEach((x) => x && x.cancel()); try { cambia(); } catch (e) { setTimeout(() => { throw e; }); } avvisa('los:cover', { view: a, dir, hue: h }); };
    const fine = (muto) => { if (finita) return; finita = true; timer.forEach(clearTimeout); if (!muto) swap(); vive.forEach((x) => { try { x.cancel(); } catch (e) { /* niente */ } }); if (strato) strato.remove(); if (corrente === v) corrente = null; ['pointerdown', 'keydown'].forEach((n) => doc.removeEventListener(n, tronca, true)); if (!muto) avvisa('los:enter', { view: a, dir }); };
    const t0 = performance.now(), tronca = () => { if (performance.now() - t0 > 90) fine(); };
    // 1 · la pagina vecchia si smonta
    const parola = String(opt.label || ''), n = Math.max(6, parola.length), fig = figura(a), giro = { a, da, dir, h, parola, n, gioca };
    const vecchie = pezzi(da, 18).map((e, i) => {
      const p = disegna(fig.via, e, i, giro), o = Object.assign({ duration: 270, delay: Math.min(i * 12, 130), easing: E.in, composite: 'add' }, p && p.kf ? p.o : null);
      if (da === 'home' && e.matches('.voce.scelta')) o.delay = Math.max(o.delay, 140); // la voce premuta prende il colpo e se ne va per ultima
      return gioca(e, p && p.kf ? p.kf : [{ transform: 'none' }, { transform: 'translate(' + (-dir * (112 + (i % 3) * 14)) + 'vw,' + (i % 2 ? 5 : -4) + 'vh) rotate(' + (-dir * (4 + (i % 4) * 2.5)) + 'deg)' }], o);
    });
    suona('cut');
    // 2 · la camera parte (stessa arena: ci si tuffa dentro invece di cambiare posto)
    dopo(150, () => {
      const m = M.attivo && P && P.meta ? P.meta(a, opt.arena) : null; if (!m) return; const stesso = M.qui && M.qui.nome === m.nome;
      if (stesso) { if (M.qui.arena) M.posa(M.qui.arena.inquadra(0, { r: a === 'diretta' ? 30 : 60 }), { ms: 700, ease: E3.in }); return; }
      M.vai(m.nome, { tipo: PASSO[a], dir, ms: 1150, posa: m.posa, tinta: h, centro: puntatore && performance.now() - puntatore.t < 1500 ? [puntatore.x, puntatore.y] : null });
    });
    // 3 · la lastra col nome
    strato = doc.createElement('div'); strato.className = 'vg'; strato.setAttribute('aria-hidden', 'true'); strato.dataset.verso = a; strato.style.setProperty('--h', h); strato.style.setProperty('--dir', dir);
    strato.style.setProperty('--n', n); doc.body.appendChild(strato);
    const via = disegna(fig.entra, strato, giro) ? () => disegna(fig.esce, strato, giro) : lastra(strato, giro);
    suona('stamp', { at: 330 });
    // 4 · la pagina cambia sotto la lastra e i pezzi nuovi arrivano
    dopo(430, () => { swap(); arrivo(a, dir, gioca, giro); via(); dopo(990, fine); });
    ['pointerdown', 'keydown'].forEach((n2) => doc.addEventListener(n2, tronca, true));
  }
  // la figura comune: una lastra storta con il nome della sezione, che entra da un lato ed esce dall'altro
  function lastra(strato, { dir, parola, gioca }) {
    strato.innerHTML = '<i class="vg-ombra"></i><i class="vg-filo"></i><div class="vg-lastra"><b></b></div>'; strato.querySelector('b').textContent = parola;
    const L = strato.querySelector('.vg-lastra'), O = strato.querySelector('.vg-ombra'), F = strato.querySelector('.vg-filo'), B = strato.querySelector('b'), inn = (k) => 'translateX(' + dir * 118 * k + '%) skewX(' + -dir * 24 * k + 'deg)';
    gioca(O, [{ transform: inn(1) }, { transform: 'none' }], { duration: 300, delay: 110, easing: E.out }); gioca(L, [{ transform: inn(1) }, { transform: 'none' }], { duration: 320, delay: 170, easing: E.out }); gioca(F, [{ transform: inn(1) }, { transform: 'none' }], { duration: 300, delay: 230, easing: E.out });
    gioca(B, [{ transform: 'translateX(' + dir * 60 + 'vw)' }, { transform: 'translateX(' + dir * 1.2 + 'vw)', offset: 0.42 }, { transform: 'translateX(' + -dir * 1.2 + 'vw)' }], { duration: 760, delay: 190, easing: E.out });
    return () => [O, F, L].forEach((x, i) => gioca(x, [{ transform: 'none' }, { transform: inn(-1) }], { duration: 300, delay: 330 + i * 50, easing: E.in, fill: 'forwards', composite: 'replace' }));
  }
  const E3 = M.E;

  AN.wipe = (cambia, opt) => {
    if (!AN.reduced && !doc.hidden && typeof doc.body.animate === 'function') { viaggio(cambia, opt || {}); return; }
    if (corrente) corrente.salta(true); cambia(); const view = verso(); avvisa('los:cover', { view, dir: 1, hue: opt && opt.hue }); avvisa('los:enter', { view, dir: 1 });
  };
  AN.wipe.ferma = () => { if (corrente) corrente.salta(true); };
  doc.addEventListener('visibilitychange', () => { if (doc.hidden && corrente) corrente.salta(); });
})(typeof window !== 'undefined' ? window : globalThis);
