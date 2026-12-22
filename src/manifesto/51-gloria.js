/* Last One Standing — la mano (src/manifesto/51-gloria.js, disegno e tempi in 51-esito-moto.css). Solo decorazione, niente logica.
 * - PRIMA VITTORIA (.winhero.fn-play, la mette e la toglie ui.js): qui si monta la scena. Due mani nere chiuse davanti allo schermo
 *   (.ma-scena), tra le dita gli occhi di chi ha vinto, e il nome in tre lastre (.ma-nome) stampato grande quanto lo schermo che poi
 *   cade al suo posto. Testata e menu spariscono fino alla fine (html.ma-buio). Un tocco toglie .fn-play: si smonta tutto.
 * - RITORNO sull'esito già visto: .ma-torna sulla testata, mezzo secondo.
 * - SCENDENDO: il gesto di un capitolo parte quando la sua massa è davvero nello schermo (.ma-aspetta → .ma-ora). Nel grafico la lastra
 *   di chi non c'è più (.ma-frana) è un pezzo in più: nasce dalla linea e scivola giù per la scala.
 * - trofeo vinto (.tr-cut): il mondo si taglia all'altezza dell'avviso. Sala dei trofei: --tm-verso, .tm-scelta e i record che
 *   contano (li legge 61-trofei-moto.css). */
(function (G) {
  'use strict';
  const doc = G.document; if (!doc || !doc.documentElement) return;
  const root = doc.documentElement, $ = (q, d) => (d || doc).querySelector(q), $$ = (q, d) => [...(d || doc).querySelectorAll(q)];
  const prova = (fn) => (...x) => { try { return fn(...x); } catch (e) { return null; } }; // qui un errore non deve mai fermare la pagina
  const fermo = () => !!((G.LOS_ANIM && G.LOS_ANIM.reduced) || root.hasAttribute('data-reduced-motion'));
  const mondo = prova((fn) => { const M = G.LOS_MONDO; if (M && M.attivo && M.effetti && !fermo()) fn(M.effetti); });
  const suona = prova((n) => { const s = G.LOS_LOOK && G.LOS_LOOK.sfx; if (s && s.play) s.play(n); });
  const el = (cls, dove, tag) => { const e = doc.createElement(tag || 'i'); if (cls) e.className = cls; if (dove) dove.appendChild(e); return e; };
  const pronto = (fn) => { if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', prova(fn), { once: true }); else prova(fn)(); };

  /* ================= la prima vittoria ================= */
  /* una mano vista dal dorso, coricata, punte a sinistra: il palmo e quattro dita con l'artiglio, come le mani del mondo in 3D.
   * Le dita si allargano e se ne vanno sempre insieme: nessuna resta mai in vista da sola */
  const disegno = (vista, pelle, chiaro) => '<svg viewBox="' + vista + '" preserveAspectRatio="none" aria-hidden="true"><path class="ma-pelle" d="' + pelle + '"/><path class="ma-chiara" d="' + chiaro + '"/></svg>';
  const PALMO = disegno('0 0 1000 400', 'M1000-40 420-24 150-34 46-8 14 24 26 86 8 116 22 190 4 214 24 292 6 320 16 388 70 410 170 394 330 404 620 386 1000 396', 'M78 14 96 46 82 82 110 46ZM80 116 99 148 84 182 113 148ZM80 218 99 250 84 284 113 250ZM76 318 95 346 82 378 109 346ZM140 45 380 74 720 66 382 86ZM142 147 420 156 710 176 422 168ZM142 250 400 246 740 268 402 258ZM138 347 360 332 660 338 362 344Z');
  const DITO = disegno('0 0 640 100', 'M716 8 640 3 566 7 488 18 432 9 392-3 350 7 294 17 232 12 188 1 150 8 110 12 72 17 46 30 34 50 44 70 72 84 112 89 150 92 188 100 232 89 294 84 350 93 392 103 432 92 488 83 566 93 640 97 716 92', 'M102 35 74 29 40 33 8 48-22 70-40 98-8 82 26 71 58 68 84 69 104 64 111 50ZM392 10 404 50 390 90 416 50ZM412 20 422 50 410 80 432 50ZM188 14 199 50 186 86 210 50ZM462 26 540 15 646 12 544 23ZM226 20 290 25 342 17 292 31Z');
  function mano(scena, cls) { const m = el('ma-mano ' + cls, scena); el('ma-palmo', m).innerHTML = PALMO; [0.05, 0, 0.03, 0.13].forEach((c, i) => { const d = el('ma-dito', m); d.style.cssText = '--i:' + i + ';--c:' + c; d.innerHTML = DITO; }); }

  // gli occhi: la fascia già ritagliata se il volto è di riserva e la feritoia è larga, altrimenti la foto intera ingrandita sugli occhi
  const vero = (u) => { try { return new URL(u, G.location.href).href; } catch (e) { return u; } };
  function occhio(cella, img, w, h) {
    const src = img.currentSrc || img.src, fx = (G.LOS_LOOK || {}).fx || {}, k = Object.keys(fx.volti || {}).find((x) => vero(fx.volti[x]) === vero(src)), fascia = k && w / h > 3.1 && fx.occhi && fx.occhi[k];
    const im = el('', cella, 'img'); im.alt = ''; im.decoding = 'sync';
    const metti = (nw, nh, x, y) => { const s = fascia ? Math.max(w / nw, h / nh) * 1.02 : Math.max((w * 1.34) / nw, (h * 1.3) / nh), W = nw * s, H = nh * s, tra = (v, a) => Math.min(0, Math.max(a, v)); im.style.cssText = 'width:' + W.toFixed(1) + 'px;height:' + H.toFixed(1) + 'px;left:' + tra(w / 2 - x * W, w - W).toFixed(1) + 'px;top:' + tra(h * 0.5 - y * H, h - H).toFixed(1) + 'px'; };
    if (fascia) { metti(904, 181, 0.5, 0.5); im.src = fascia; return; }
    const nw = img.naturalWidth || 3, nh = img.naturalHeight || 4, y = k && fx.occhiY && fx.occhiY[k]; metti(nw, nh, 0.5, y || 0.42); im.src = src;
    if (!y && G.LOS_OCCHI) G.LOS_OCCHI.locate(src).then(prova((o) => { if (o) metti(nw, nh, o.x, o.y); }));
  }
  function feritoia(scena, wh) {
    const b = el('ma-occhi', scena), foto = $$('.fn-portrait .av img, .fn-mate .av img', wh).slice(0, 6), n = foto.length, W = G.innerWidth, H = G.innerHeight, ritto = H > W;
    if (!n) { b.classList.add('ma-vuota'); return; } // nessuno in piedi: la feritoia si apre sul niente
    const col = ritto ? (n > 4 ? 2 : 1) : n > 3 ? Math.ceil(n / 2) : n, rig = Math.ceil(n / col), mezza = n === 1 ? (ritto ? 14 : 17) : ritto ? Math.min(9 + rig * 6, 31) : rig > 1 ? 25 : 19;
    scena.style.setProperty('--fer', mezza + 'vh'); b.style.setProperty('--col', col); b.style.setProperty('--rig', rig);
    const cw = (W * 1.1) / col, ch = (H * mezza * 2.3) / 100 / rig; foto.forEach((f, i) => { const c = el('', b, 'span'); c.style.setProperty('--i', i); occhio(c, f, cw, ch); });
  }
  // il nome in tre lastre, sopra a quello vero: --gs, --gx, --gy dicono quanto è più grande e dove sta finché riempie lo schermo
  function lastre(wh, grande) {
    const h1 = $('.fn-nome', wh); if (!h1) return null; $$('.ma-nome', wh).forEach((x) => x.remove());
    const g = el('ma-nome', null, 'div'); g.setAttribute('aria-hidden', 'true');
    ['ma-n', 'ma-t', 'ma-c'].forEach((c) => { const b = el('fn-nome ma-l ' + c, g, 'div'); b.style.cssText = h1.style.cssText; b.innerHTML = h1.innerHTML; });
    if (grande) {
      const r = h1.getBoundingClientRect(), w = h1.offsetWidth || 1, h = h1.offsetHeight || 1, W = G.innerWidth, H = G.innerHeight, m = new G.DOMMatrixReadOnly(G.getComputedStyle(h1.closest('.fn-mid')).transform), a = -Math.atan2(m.b, m.a);
      const s = Math.max(1.06, Math.min((W * 0.95) / w, (H * 0.7) / h)), dx = W / 2 - (r.left + r.width / 2), dy = H * (H > W ? 0.46 : 0.53) - (r.top + r.height / 2);
      g.style.setProperty('--gs', s.toFixed(3)); g.style.setProperty('--gx', (dx * Math.cos(a) - dy * Math.sin(a)).toFixed(1) + 'px'); g.style.setProperty('--gy', (dx * Math.sin(a) + dy * Math.cos(a)).toFixed(1) + 'px');
    }
    h1.after(g); return g;
  }

  // i numeri li fa salire ui.js mentre sono ancora in aria: qui ognuno resta a zero finché non tocca terra, e da lì conta
  function pesi(wh, T) {
    const t0 = performance.now(), voci = $$('.wstats > div', wh).map((d, i) => ({ b: $('b', d), da: T + (i ? 1200 - Math.min(i - 1, 2) * 80 : 1310), vero: 0, mio: '0' })).filter((x) => x.b); let giro = 0;
    const leggi = (x) => { const n = parseInt(x.b.textContent, 10); if (x.b.textContent !== x.mio && n > x.vero) x.vero = n; }, metti = (x, t) => { x.mio = t; if (x.b.textContent !== t) x.b.textContent = t; };
    const scrivi = prova(() => { if (!wh.classList.contains('fn-play')) return; const t = performance.now() - t0; voci.forEach((x) => { leggi(x); metti(x, String(Math.round(x.vero * Math.min(1, Math.max(0, (t - x.da) / 400))))); }); });
    const oss = new MutationObserver(scrivi); voci.forEach((x) => oss.observe(x.b, { childList: true, characterData: true, subtree: true }));
    const passo = () => { scrivi(); if (performance.now() - t0 < 3180) giro = requestAnimationFrame(passo); }; if (voci.length) passo();
    return () => { oss.disconnect(); cancelAnimationFrame(giro); voci.forEach((x) => { leggi(x); metti(x, String(x.vero)); }); };
  }

  let vista = null, timer = [], fermaPesi = null;
  function smonta() { timer.forEach(clearTimeout); timer = []; if (fermaPesi) fermaPesi(); fermaPesi = null; root.classList.remove('ma-buio'); $$('.ma-scena, .ma-nome').forEach((x) => x.remove()); if (vista) vista.classList.remove('ma-su'); }
  function vittoria(wh) {
    smonta(); if (fermo()) return;
    const T = wh.matches('.team, .none') ? 1050 : 1400, dopo = (ms, fn) => timer.push(setTimeout(prova(() => { if (wh.isConnected && wh.classList.contains('fn-play') && wh.getClientRects().length) fn(); }), ms));
    const s = el('ma-scena', null, 'div'); s.setAttribute('aria-hidden', 'true'); el('ma-nero', s); el('ma-lampo', s); feritoia(s, wh); mano(s, 'ma-alto'); mano(s, 'ma-giu');
    lastre(wh, true); wh.appendChild(s); wh.classList.add('ma-su'); root.style.setProperty('--ma-t', T + 'ms'); root.classList.add('ma-buio'); fermaPesi = pesi(wh, T);
    dopo(T, () => { suona('cut'); mondo((E) => E.colpo({ forza: 0.9 })); });
    dopo(T + 760, () => { suona('stamp'); mondo((E) => E.scossa(0.7)); }); // il nome tocca terra
    dopo(T + 1280, () => mondo((E) => E.scossa(0.45))); // l'ultimo peso, il più grosso
    dopo(T + 1000, () => { s.remove(); $$('.ma-nome', wh).forEach((x) => x.remove()); });
  }

  /* ================= il ritorno ================= */
  let tornaT = 0;
  doc.addEventListener('los:cover', prova((e) => {
    if (!e.detail || e.detail.view !== 'esito') { root.classList.remove('ma-buio'); return; } // chi se ne va a metà non si porta dietro il buio
    const wh = $('#resBody .winhero'); if (!wh || fermo() || wh.classList.contains('fn-play')) return;
    clearTimeout(tornaT); wh.classList.remove('ma-torna'); lastre(wh, false); void wh.offsetWidth; wh.classList.add('ma-torna');
    tornaT = setTimeout(() => { wh.classList.remove('ma-torna'); if (!wh.classList.contains('fn-play')) $$('.ma-nome', wh).forEach((x) => x.remove()); }, 1500);
  }));

  /* ================= scendendo ================= */
  // capitolo: [la massa che deve vedersi, a che punto dello schermo deve arrivare il suo bordo alto, il suono, dopo quanto]
  const GESTI = {
    podio: ['.podium', 0.6, 'stamp', 170], premi: ['.awards', 0.62, 'stamp', 150], salienti: ['.highlights', 0.7, 'cut', 30], andamento: ['.chart', 0.6, 'cut', 180], uccisioni: ['.bars', 0.74], storie: ['.bstories', 0.72],
    caduti: ['.es-cal', 0.74], classifica: ['tbody', 0.7, 'stamp', 170], locandina: ['.es-poster', 0.66, 'stamp', 170],
  };
  let battito = 0;
  const sezione = () => doc.getElementById('v-esito');
  function basta() { clearInterval(battito); battito = 0; G.removeEventListener('scroll', libera); }
  const libera = prova(() => {
    const sez = sezione(); if (!sez || sez.hidden) return basta();
    const vh = G.innerHeight || 800, fondo = vh + G.scrollY >= root.scrollHeight - 6, tutti = fermo() || doc.hidden, su = $$('#resBody .ma-aspetta'); if (!su.length) return basta();
    su.forEach((u) => {
      const g = GESTI[u.dataset.es], m = g && $(g[0], u), r = m && m.getBoundingClientRect();
      if (!tutti && r && r.height) { if (!u.classList.contains('es-in') || (u.dataset.es === 'locandina' && !u.classList.contains('appesa'))) return; if (!fondo && r.top > vh * g[1]) return; }
      u.classList.remove('ma-aspetta'); if (tutti || !r || r.bottom < 0) return; // già passato: niente gesto e niente suono fuori scena
      u.classList.add('ma-ora'); setTimeout(() => u.classList.remove('ma-ora'), 1300); if (g[2]) setTimeout(() => suona(g[2]), g[3]);
    });
  });
  // la lastra di chi non c'è più: tutto quello che sta sopra alla linea del grafico
  function frana(u) {
    const l = $('.chart .ch-linea', u), svg = l && l.ownerSVGElement; if (!l || $('.ma-frana', svg)) return; const d = l.getAttribute('d'), m = d.match(/^M\s*([\d.]+)[ ,]+([\d.]+)/); if (!m) return;
    const p = doc.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('class', 'ma-frana'); p.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d + ' V' + m[2] + ' Z'); l.before(p);
  }
  const attendi = prova(() => {
    const sez = sezione(); if (fermo() || !sez || sez.hidden) return;
    $$('#resBody .es-unit:not(.es-in):not(.ma-visto)').forEach((u) => { if (!GESTI[u.dataset.es]) return; u.classList.add('ma-visto', 'ma-aspetta'); if (u.dataset.es === 'andamento') prova(frana)(u); });
    if (!battito && $('#resBody .ma-aspetta')) { battito = setInterval(libera, 180); G.addEventListener('scroll', libera, { passive: true }); }
  });

  pronto(() => {
    const b = doc.getElementById('resBody'), sez = sezione(); if (!b) return;
    const guarda = prova(() => {
      attendi(); const wh = $('#resBody .winhero.fn-play');
      if (wh && wh !== vista) { vista = wh; try { vittoria(wh); } catch (e) { smonta(); } } else if (!wh && vista) { smonta(); vista = null; }
    });
    new MutationObserver(guarda).observe(b, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); if (sez) new MutationObserver(guarda).observe(sez, { attributes: true, attributeFilter: ['hidden'] });
    guarda();
  });

  /* ================= trofei ================= */
  let sceltaT = 0, contaR = 0;
  doc.addEventListener('click', prova((e) => {
    const t = e.target && e.target.closest ? e.target : null, v = t && t.closest('#v-trofei'); if (!v) return; const linguetta = t.closest('[data-bc]');
    if (linguetta) { // da che parte si volta la pagina: verso la linguetta scelta
      const tutte = $$('[data-bc]', v), ora = tutte.findIndex((x) => x.getAttribute('aria-selected') === 'true'), poi = tutte.indexOf(linguetta); if (ora >= 0 && poi !== ora) v.style.setProperty('--tm-verso', poi > ora ? '1' : '-1');
      clearTimeout(sceltaT); v.classList.remove('tm-scelta');
    } else if (t.closest('.tr-b')) { clearTimeout(sceltaT); v.classList.remove('tm-scelta'); void v.offsetWidth; v.classList.add('tm-scelta'); sceltaT = setTimeout(() => v.classList.remove('tm-scelta'), 900); } // la regia della scelta vale 900 ms
  }), true);
  G.addEventListener('hashchange', () => { if (G.location.hash === '#trofei') return; const v = doc.getElementById('v-trofei'); if (v) v.style.removeProperty('--tm-verso'); });
  // i record salgono da zero, poi torna la scritta di prima, identica
  function conta(corpo) {
    cancelAnimationFrame(contaR); if (fermo() || doc.hidden) return;
    const voci = $$('.bc-rec dd', corpo).map((dd, i) => { const t = dd.textContent, m = t.match(/^(\d+)(.*)$/); return m && +m[1] ? { dd, t, n: +m[1], coda: m[2], da: 140 + Math.min(i, 8) * 40 } : null; }).filter(Boolean); if (!voci.length) return;
    const t0 = performance.now(), scrivi = (x, k) => { if (x.dd.isConnected) x.dd.textContent = k < 1 ? Math.round(x.n * (1 - (1 - k) ** 3)) + x.coda : x.t; };
    const passo = (ora) => { let vivi = false; voci.forEach((x) => { const k = Math.min(1, Math.max(0, (ora - t0 - x.da) / 520)); vivi = vivi || k < 1; scrivi(x, k); }); if (vivi) contaR = requestAnimationFrame(passo); };
    voci.forEach((x) => scrivi(x, 0)); contaR = requestAnimationFrame(passo); setTimeout(() => voci.forEach((x) => scrivi(x, 1)), 1400);
  }
  pronto(() => { const b = doc.getElementById('bachecaBody'); let era = null; if (b) new MutationObserver(prova(() => { const s = $('#v-trofei [data-bc][aria-selected="true"]'), ora = s ? s.dataset.bc : ''; if (ora === 'record' && era !== ora) conta(b); era = ora; })).observe(b, { childList: true }); });
  // trofeo vinto: quando la lastra piomba, trema anche il mondo dietro
  pronto(() => new MutationObserver(prova((l) => l.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType !== 1 || !n.classList.contains('tr-cut') || $('.winhero.fn-play')) return; setTimeout(() => { if (n.isConnected) mondo((E) => E.scossa(0.5)); }, 500); })))).observe(doc.body, { childList: true }));
})(typeof window !== 'undefined' ? window : globalThis);
