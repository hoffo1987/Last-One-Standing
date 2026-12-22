/* Last One Standing — la gloria (src/manifesto/51-gloria.js). Solo decorazione, niente logica.
 * - prima vittoria (.winhero.fn-play): quando il buio si spacca il mondo 3D dà il fotogramma d'impatto, e quando il nome ha
 *   finito di cadere la camera prende un colpetto. Se la sequenza viene saltata non parte niente.
 * - ritorno sull'esito già visto: .gl-torna sulla testata per un attimo (il disegno è in 51-esito-moto.css).
 * - trofeo vinto (.tr-cut): il mondo 3D si taglia all'altezza dell'avviso.
 * - sala dei trofei: da che parte si volta la pagina (--tm-verso) e i record che contano (61-trofei-moto.css). */
(function (G) {
  'use strict';
  const doc = G.document; if (!doc) return;
  try {
    const fermo = () => !!((G.LOS_ANIM && G.LOS_ANIM.reduced) || doc.documentElement.hasAttribute('data-reduced-motion'));
    const mondo = (fn) => { try { const M = G.LOS_MONDO; if (M && M.attivo && M.effetti && !fermo()) fn(M.effetti); } catch (e) { /* solo decorazione */ } };
    const suona = (n, o) => { try { const s = G.LOS_LOOK && G.LOS_LOOK.sfx; if (s && s.play) s.play(n, o); } catch (e) { /* niente */ } };
    let visto = null, timer = [];
    const viaCoro = () => { try { doc.querySelectorAll('.gl-coro').forEach((x) => x.remove()); } catch (e) { /* niente */ } };
    const smetti = () => { timer.forEach(clearTimeout); timer = []; viaCoro(); };
    // squadra e nessuno: nel buio prima dello spacco passano gli occhi dei superstiti, o una crepa (disegno in 51-esito-moto.css). Si toglie da solo.
    function coro(wh) {
      try {
        viaCoro(); const c = wh.querySelector('.es-campo'); if (fermo() || !c) return;
        const R = wh.getBoundingClientRect(), r = c.getBoundingClientRect(), vw = G.innerWidth / 100, vh = G.innerHeight / 100;
        // la linea dove il buio si spacca (.es-campo::before/::after), presa a metà schermo
        const y = r.top - R.top - 40 * vh + (0.52 - 0.07 * ((R.width / 2 - (r.left - R.left) + 50 * vw) / (200 * vw))) * 190 * vh;
        const el = doc.createElement('div'); el.className = 'gl-coro'; el.setAttribute('aria-hidden', 'true');
        el.style.setProperty('--gy', Math.round(y) + 'px'); el.style.setProperty('--ga', (Math.atan2(-0.07 * 190 * vh, 200 * vw) * 180 / Math.PI).toFixed(2) + 'deg');
        if (wh.matches('.none')) { el.classList.add('gl-crepa'); el.appendChild(doc.createElement('i')); }
        else {
          const occhi = [...wh.querySelectorAll('.fn-mate .av')].slice(0, 6).map((a) => a.querySelector('img')).filter(Boolean); if (occhi.length < 2) return;
          el.style.setProperty('--n', occhi.length);
          occhi.forEach((im, k) => { const i = doc.createElement('i'), s = doc.createElement('span'), f = im.cloneNode(false); f.alt = ''; i.style.setProperty('--k', k); if (k >= occhi.length / 2) i.className = 'giu'; s.appendChild(f); i.appendChild(s); el.appendChild(i); });
        }
        wh.appendChild(el); timer.push(setTimeout(() => el.remove(), 1700));
      } catch (e) { /* solo decorazione */ }
    }
    function vittoria(wh) {
      smetti(); const ancora = () => wh.isConnected && wh.classList.contains('fn-play') && wh.getClientRects().length > 0; // chi se n'è andato a metà non si porta dietro i colpi
      const gl = wh.matches('.team, .none') ? 1050 : 1400, n = Math.min(16, wh.querySelectorAll('.fn-nome i').length);
      if (gl === 1050) coro(wh);
      timer.push(setTimeout(() => { if (ancora()) suona('cut'); }, gl));
      timer.push(setTimeout(() => { if (ancora()) mondo((E) => E.colpo({ forza: 0.7 })); }, gl));
      timer.push(setTimeout(() => { if (ancora()) mondo((E) => E.scossa(0.55)); }, gl + 160 + n * 45 + 200));
      timer.push(setTimeout(() => { if (ancora()) suona('stamp'); }, gl + 280 + n * 45 + 120)); // il titolo si stampa (.fn-title)
    }
    // scendendo: nei capitoli alti il contenuto aspetta (in pausa, 51-esito-moto.css) finché non è davvero nello schermo, così l'ingresso si vede
    const ATTESA = { uccisioni: '.bar', storie: '.story2', caduti: '.es-day', classifica: 'tbody tr' };
    let attT = 0;
    const sezione = () => doc.getElementById('v-esito'), basta = () => { clearInterval(attT); attT = 0; G.removeEventListener('scroll', libera); };
    function libera() {
      try {
        const sez = sezione(); if (!sez || sez.hidden) return basta(); // in un'altra sezione si smette: si ricomincia tornando (parti, qui sotto)
        const vh = G.innerHeight || 800, fine = G.innerHeight + G.scrollY >= doc.documentElement.scrollHeight - 6, tutti = fermo() || doc.hidden;
        const su = [...doc.querySelectorAll('#resBody .gl-attesa')];
        su.forEach((u) => {
          if (!tutti && !u.classList.contains('es-in')) return;
          const c = u.querySelector(ATTESA[u.dataset.es] || '*'), r = c && c.parentElement ? c.parentElement.getBoundingClientRect() : null;
          if (tutti || !r || fine || r.top < vh * 0.8) u.classList.remove('gl-attesa');
        });
        if (!doc.querySelector('#resBody .gl-attesa')) basta();
      } catch (x) { try { doc.querySelectorAll('.gl-attesa').forEach((u) => u.classList.remove('gl-attesa')); } catch (y) { /* niente */ } }
    }
    function attesa() {
      const sez = sezione(); if (fermo() || !sez || sez.hidden) return;
      doc.querySelectorAll('#resBody .es-unit:not(.es-in):not(.gl-visto)').forEach((u) => { if (ATTESA[u.dataset.es]) u.classList.add('gl-visto', 'gl-attesa'); });
      if (!attT && doc.querySelector('#resBody .gl-attesa')) { attT = setInterval(libera, 180); G.addEventListener('scroll', libera, { passive: true }); }
    }
    function guarda() {
      try { attesa(); } catch (x) { /* solo decorazione */ }
      const wh = doc.querySelector('#resBody .winhero.fn-play');
      if (wh && wh !== visto) { visto = wh; vittoria(wh); } else if (!wh && visto) { visto = null; smetti(); }
    }
    const parti = () => { const b = doc.getElementById('resBody'); if (!b) return; new MutationObserver(guarda).observe(b, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); const sez = sezione(); if (sez) new MutationObserver(guarda).observe(sez, { attributes: true, attributeFilter: ['hidden'] }); guarda(); };
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', parti, { once: true }); else parti();
    // tornare sull'esito: una botta breve, mai durante la cerimonia
    let tornaT = 0;
    doc.addEventListener('los:cover', (e) => {
      try {
        if (!e.detail || e.detail.view !== 'esito' || fermo()) return;
        const wh = doc.querySelector('#resBody .winhero'); if (!wh || wh.classList.contains('fn-play')) return;
        wh.classList.remove('gl-torna'); void wh.offsetWidth; wh.classList.add('gl-torna');
        clearTimeout(tornaT); tornaT = setTimeout(() => wh.classList.remove('gl-torna'), 1700);
      } catch (x) { /* solo decorazione */ }
    });

    /* ---------- sala dei trofei ---------- */
    // da che parte si volta la pagina: verso la scheda scelta (lo legge 61-trofei-moto.css in --tm-verso)
    doc.addEventListener('click', (e) => {
      try {
        const b = e.target && e.target.closest && e.target.closest('#v-trofei [data-bc]'); if (!b) return;
        const tutte = [...doc.querySelectorAll('#v-trofei [data-bc]')], ora = tutte.findIndex((x) => x.getAttribute('aria-selected') === 'true'), poi = tutte.indexOf(b);
        if (ora >= 0 && poi !== ora) doc.getElementById('v-trofei').style.setProperty('--tm-verso', poi > ora ? '1' : '-1');
      } catch (x) { /* solo decorazione */ }
    }, true);
    // scelgo un trofeo: la regia della scelta vale solo per 900 ms dopo il tocco (all'ingresso e al cambio di pagina tutto sta fermo)
    let sceltaT = 0;
    doc.addEventListener('click', (e) => {
      try {
        const v = doc.getElementById('v-trofei'), t = e.target && e.target.closest ? e.target : null; if (!v || !t) return;
        if (t.closest('#v-trofei .tr-b')) { v.classList.remove('tm-scelta'); void v.offsetWidth; v.classList.add('tm-scelta'); clearTimeout(sceltaT); sceltaT = setTimeout(() => v.classList.remove('tm-scelta'), 900); }
        else if (t.closest('#v-trofei [data-bc]')) { clearTimeout(sceltaT); v.classList.remove('tm-scelta'); }
      } catch (x) { /* solo decorazione */ }
    }, true);
    // i record contano: il primo numero di ogni voce sale da zero, poi torna la scritta di prima, identica
    let contaR = 0;
    function conta(body) {
      cancelAnimationFrame(contaR); const voci = [...body.querySelectorAll('.bc-rec dd')]; if (!voci.length || fermo() || doc.hidden) return;
      const dati = voci.map((dd, k) => { const t = dd.textContent, m = t.match(/^(\d+)(.*)$/); return m && +m[1] > 0 ? { dd, t, n: +m[1], coda: m[2], da: 140 + Math.min(k, 8) * 40 } : null; }).filter(Boolean);
      if (!dati.length) return; const t0 = performance.now(), dura = 520;
      const rimetti = () => dati.forEach((d) => { if (d.dd.isConnected) d.dd.textContent = d.t; });
      dati.forEach((d) => { d.dd.textContent = '0' + d.coda; });
      const passo = (ora) => {
        let vivi = false;
        try { dati.forEach((d) => { if (!d.dd.isConnected) return; const k = Math.min(1, Math.max(0, (ora - t0 - d.da) / dura)); if (k < 1) vivi = true; d.dd.textContent = k < 1 ? Math.round(d.n * (1 - Math.pow(1 - k, 3))) + d.coda : d.t; }); } catch (x) { vivi = false; rimetti(); }
        if (vivi) contaR = requestAnimationFrame(passo);
      };
      contaR = requestAnimationFrame(passo); setTimeout(rimetti, 1400);
    }
    const sala = () => { const b = doc.getElementById('bachecaBody'); if (!b) return; let era = null; new MutationObserver(() => { try { const sel = doc.querySelector('#v-trofei [data-bc][aria-selected="true"]'), ora = sel ? sel.dataset.bc : ''; if (ora === 'record' && era !== 'record') conta(b); era = ora; } catch (x) { /* niente */ } }).observe(b, { childList: true }); };
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', sala, { once: true }); else sala();
    G.addEventListener('hashchange', () => { if (G.location.hash !== '#trofei') { const v = doc.getElementById('v-trofei'); if (v) v.style.removeProperty('--tm-verso'); } });

    // trofeo vinto: quando la lama dell'avviso attraversa lo schermo, anche il mondo dietro si taglia a quell'altezza
    const avvisi = () => { new MutationObserver((l) => { try { for (const m of l) for (const n of m.addedNodes) { if (n.nodeType !== 1 || !n.classList.contains('tr-cut') || doc.querySelector('.winhero.fn-play')) continue; const r = n.getBoundingClientRect(); mondo((E) => E.taglio({ x: G.innerWidth * 0.6, y: r.top + r.height * 0.54, angolo: 0.05, ms: 260 })); } } catch (x) { /* solo decorazione */ } }).observe(doc.body, { childList: true }); };
    if (doc.body) avvisi(); else doc.addEventListener('DOMContentLoaded', avvisi, { once: true });
  } catch (e) { /* solo decorazione */ }
})(typeof window !== 'undefined' ? window : globalThis);
