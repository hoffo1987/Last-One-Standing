/* Last One Standing — la festa (src/manifesto/74-festa.js).
 * Solo decorazione attorno a quello che scrive ui.js; le forme stanno in 74-festa.css.
 * - il codice da scrivere si vede in quattro caselle giganti, ma il campo resta uno solo (#fsCode);
 * - il nome di un giocatore si adatta alla corsia mentre lo si scrive;
 * - le due frecce accanto al volto sfogliano i campioni liberi muovendo la lista che c'è già (per mouse e dito: da tastiera basta la lista);
 * - quando il campione cambia, il volto nuovo entra di taglio; quando si cambia foglio, le voci entrano a cascata;
 * - «passa il telefono»: il nome si prende tutto lo schermo, e c'è il colore del giocatore anche prima che esista il tabellone.
 * Ogni passo è protetto: senza questo file la festa si gioca lo stesso. */
(function (G) {
  'use strict';
  const doc = G.document; if (!doc) return;
  const dlg = doc.getElementById('festaDlg'), body = doc.getElementById('festaBody');
  const safe = (fn) => { try { return fn(); } catch (e) { /* solo decorazione */ } };
  const h = (tag, cls, txt) => { const el = doc.createElement(tag); if (cls) el.className = cls; if (txt != null) el.textContent = txt; return el; };
  const fermo = () => doc.documentElement.hasAttribute('data-reduced-motion') || !!(G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // una classe che fa partire un'animazione e poi si toglie da sola
  const scatta = (el, cls, ms) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };

  /* ---------- 1 · le quattro caselle del codice ---------- */
  function caselle(campo) {
    if (!campo || campo.closest('.fs-caselle')) return;
    const box = h('span', 'fs-caselle'); campo.before(box); box.appendChild(campo);
    const t = Array.from({ length: 4 }, () => { const i = h('i'); i.setAttribute('aria-hidden', 'true'); return box.appendChild(i); });
    const mostra = () => {
      const v = campo.value.toUpperCase(), dentro = doc.activeElement === campo;
      t.forEach((c, k) => {
        if (c.textContent !== (v[k] || '')) { c.textContent = v[k] || ''; if (v[k]) scatta(c, 'batte', 260); }
        c.classList.toggle('piena', !!v[k]); c.classList.toggle('qui', dentro && k === Math.min(v.length, 3));
      });
    };
    ['input', 'focus', 'blur', 'change'].forEach((e) => campo.addEventListener(e, () => safe(mostra)));
    mostra();
  }

  /* ---------- 2 · le corsie ---------- */
  const FRECCIA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 3 6 12l11 9z"/></svg>';
  let visti = [], verso = 1, foglio = '', fuoco = '';
  function corsie() {
    const li = [...body.querySelectorAll('.fs-players > li')];
    li.forEach((x) => {
      if (x.querySelector('.fs-gira')) return;
      const g = h('span', 'fs-gira'); g.setAttribute('aria-hidden', 'true');
      [-1, 1].forEach((v) => { const b = h('button'); b.type = 'button'; b.tabIndex = -1; b.dataset.verso = v; b.innerHTML = FRECCIA; g.appendChild(b); });
      x.appendChild(g);
    });
    // chi ha cambiato campione: il volto nuovo entra dal lato della freccia
    const ora = li.map((x) => { const a = x.querySelector('.fs-volto .av'); return a ? a.dataset.k : ''; });
    if (ora.length === visti.length) ora.forEach((k, i) => { if (k && k !== visti[i]) { li[i].style.setProperty('--verso', verso); scatta(li[i], 'fs-volta', 420); } });
    // un giocatore in più: la sua corsia sale dal basso
    if (visti.length && ora.length === visti.length + 1) { const u = li[li.length - 1]; scatta(u, 'fs-nuova', 340); u.scrollIntoView({ block: 'nearest', behavior: fermo() ? 'auto' : 'smooth' }); }
    visti = ora; verso = 1;
  }
  // la freccia sceglie il prossimo campione libero nella lista della corsia: poi fa tutto ui.js, come se l'avesse scelto l'utente
  function sfoglia(b) {
    const s = b.closest('li').querySelector('select'); if (!s) return;
    const libere = [...s.options].filter((o) => o.value && !o.disabled); if (!libere.length) return;
    verso = +b.dataset.verso; const i = libere.findIndex((o) => o.value === s.value);
    s.value = libere[i < 0 ? (verso > 0 ? 0 : libere.length - 1) : (i + verso + libere.length) % libere.length].value;
    s.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /* ---------- 3 · a ogni riscrittura di ui.js ---------- */
  // quando sono partite le entrate: se ui.js riscrive mentre i pezzi stanno ancora arrivando (un amico che entra, qualcuno che sceglie),
  // quelli nuovi riprendono dal punto in cui erano i vecchi (--gia è un ritardo negativo) e non ripartono da capo
  let parte = -1e4, timbra = -1e4;
  const adesso = () => G.performance.now();
  const vista = () => (body.querySelector('.fs-amici') ? 'stanza' : body.querySelector('.fs-mio') ? 'ospite' : body.querySelector('.fs-online') ? 'online' : 'locale');
  function vesti() {
    // i volti appena riscritti si vedono subito, senza un fotogramma vuoto; se il disegno deve ancora arrivare dalla rete
    // il posto resta a retino, e il volto entra di taglio quando è pronto
    body.querySelectorAll('img').forEach((im) => {
      im.decoding = 'sync'; if (im.complete) return;
      const posto = im.closest('.fs-volto, .fs-mio'); if (!posto) return;
      posto.classList.add('fs-manca');
      im.addEventListener('load', () => safe(() => { posto.classList.remove('fs-manca'); if (posto.isConnected) scatta(posto.closest('li') || posto, 'fs-giunto', 420); }), { once: true });
    });
    safe(() => caselle(doc.getElementById('fsCode')));
    safe(corsie);
    const v = vista();
    // un foglio nuovo si legge dalla cima: sul telefono «Entra» si preme in fondo alla pagina, e l'attesa si aprirebbe a metà
    if (v !== foglio) { parte = adesso(); if (foglio) dlg.scrollTop = 0; if (foglio && dlg.open && !dlg.classList.contains('entra')) scatta(body, 'fs-arriva', 1000); foglio = v; }
    body.style.setProperty('--gia', -Math.min(3000, Math.round(adesso() - parte)) + 'ms');
    // anche le quattro lettere del codice finiscono di sbattere (la classe la mette 63-festa.js, solo la prima volta)
    G.queueMicrotask(() => safe(() => { const c = body.querySelector('.fs-code'); if (!c) return; if (c.classList.contains('fs-pop')) timbra = parte; else if (timbra === parte && adesso() - parte < 800) scatta(c, 'fs-pop', 800); }));
    // chi usa la tastiera ritrova il fuoco dov'era (nella stanza no: lì un campo col fuoco fermerebbe l'elenco degli amici)
    if (fuoco && v === 'locale' && (doc.activeElement === doc.body || doc.activeElement === dlg)) { const f = body.querySelector(fuoco); if (f) f.focus({ preventScroll: true }); }
    fuoco = '';
  }
  // dove tornerà il fuoco: il pezzo appena usato, cercato di nuovo nella pagina riscritta
  function segna(e) {
    const x = e.target.closest && e.target.closest('[data-fs-camp], [data-fs-del], [data-fs-add]'); if (!x) return;
    fuoco = x.dataset.fsCamp != null ? '[data-fs-camp="' + x.dataset.fsCamp + '"]' : x.dataset.fsDel != null ? '[data-fs-del="' + Math.max(0, +x.dataset.fsDel - 1) + '"], [data-fs-add]' : '[data-fs-add]';
  }
  if (dlg && body) {
    const occhio = new MutationObserver((r) => safe(() => {
      if (r.some((m) => m.target === dlg) && dlg.open) { parte = adesso(); body.style.setProperty('--gia', '0ms'); }
      if (r.some((m) => m.target === body)) vesti();
    }));
    occhio.observe(body, { childList: true }); occhio.observe(dlg, { attributes: true, attributeFilter: ['open'] });
    if (body.firstChild) safe(vesti);
    dlg.addEventListener('click', (e) => { const b = e.target.closest('.fs-gira button'); if (b) { e.stopPropagation(); safe(() => sfoglia(b)); } else safe(() => segna(e)); }, true);
    dlg.addEventListener('change', (e) => {
      safe(() => segna(e));
      if (e.target.matches('[data-fs-mycamp]')) { const m = body.querySelector('.fs-mio'); if (m) safe(() => scatta(m, 'fs-volta', 520)); }
    }, true);
    dlg.addEventListener('input', (e) => { if (e.target.matches('[data-fs-nome]')) e.target.closest('li').style.setProperty('--n', e.target.value.length); });
  }

  /* ---------- 4 · «passa il telefono» ---------- */
  // il nome riempie lo spazio che c'è: si provano tutti i modi di andare a capo, e su uno schermo in piedi anche il nome girato
  // di un quarto (come il telefono che passa di mano); vince quello che copre più schermo. Se avanza altezza le lettere
  // si allungano, come nei manifesti, ma mai più di tanto
  function riempi(el) {
    const big = el.querySelector('.sp-big'), n = el.querySelector('.sp-n'), k = el.querySelector('.sp-k'); if (!big || !n) return;
    const parole = (n.dataset.nome || (n.dataset.nome = n.textContent.trim())).split(/\s+/), T = Math.min(parole.length, 5);
    n.style.setProperty('--gr', '100px'); n.style.setProperty('--sy', 1); n.style.maxWidth = 'none'; n.textContent = '';
    const riga = (t) => { const r = h('span', 'sp-r', t); n.appendChild(r); const w = r.offsetWidth; r.remove(); return w; };
    const modi = [];
    for (let m = 0; m < 1 << (T - 1); m++) {
      const righe = [parole[0]]; for (let i = 1; i < parole.length; i++) { if (i >= T || m & (1 << (i - 1))) righe.push(parole[i]); else righe[righe.length - 1] += ' ' + parole[i]; }
      modi.push({ righe, largo: righe.map(riga) });
    }
    big.classList.remove('girato');
    const pw = big.clientWidth, ph = big.clientHeight; let meglio = null;
    const prova = (girato, W, H) => modi.forEach(({ righe, largo }) => {
      const g = Math.min(W / Math.max(...largo) * 100, H / (righe.length * 0.78)); if (!(g > 0)) return;
      const sy = Math.min(girato ? 2.1 : 1.7, Math.max(1, H / (righe.length * 0.78 * g))), pieno = largo.reduce((x, w) => x + w, 0) * g * g * sy;
      if (!meglio || pieno > meglio.pieno) meglio = { girato, g, sy, pieno, righe };
    });
    const st = G.getComputedStyle(big), sopra = k ? k.offsetHeight * 1.7 : 0;
    prova(false, pw - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight) * 1.4, ph - sopra - pw * 0.045);
    if (ph > pw * 1.15) { big.style.setProperty('--pw', pw + 'px'); big.style.setProperty('--ph', ph + 'px'); prova(true, ph - 34, pw - 34 * 1.1 - 22); }
    if (!meglio) { n.textContent = n.dataset.nome; return; }
    big.classList.toggle('girato', meglio.girato);
    meglio.righe.forEach((t) => n.appendChild(h('span', 'sp-r', t)));
    n.style.setProperty('--gr', meglio.g.toFixed(1) + 'px'); n.style.setProperty('--r', meglio.righe.length);
    n.style.setProperty('--sy', meglio.sy.toFixed(3));
    // il numero del giocatore sta in piedi sopra le ultime lettere del nome, alto quanto lo spazio che resta (il nome sale di 3 gradi)
    const cima = n.offsetTop + n.offsetHeight * (1 - meglio.sy) / 2 + meglio.g * meglio.sy * 0.045, alto = cima + big.offsetTop - 12 - pw * 0.026;
    const nf = Math.min(G.innerHeight * 0.36, alto / 0.74);
    big.style.setProperty('--nb', cima.toFixed(1) + 'px'); big.style.setProperty('--nf', (nf < 70 ? 0 : nf).toFixed(1) + 'px');
  }
  function passa(el) {
    if (!el || !el.classList.contains('sc-pass')) return;
    const n = el.querySelector('.sp-n'), big = el.querySelector('.sp-big'); if (!n || !big) return;
    const nome = n.textContent.trim();
    const bott = el.querySelector('.sc-opt .sc-l'); if (bott) el.style.setProperty('--lb', bott.textContent.trim().length);
    riempi(el);
    // la finestra cambia misura, o la fascia di chi si aspetta si prende la cima: si rimisura
    let misura = el.offsetHeight + 'x' + el.offsetWidth;
    if (G.ResizeObserver) new G.ResizeObserver(() => { const ora = el.offsetHeight + 'x' + el.offsetWidth; if (ora !== misura) { misura = ora; safe(() => riempi(el)); } }).observe(el);
    if (el.style.getPropertyValue('--pc').trim()) return;
    // prima dei giochi il tabellone non c'è: colore e numero si prendono dalle corsie (contano solo quelle con un campione)
    const li = [...doc.querySelectorAll('#festaBody .fs-players > li.fs-c')], i = li.findIndex((x) => x.querySelector('input').value.trim() === nome), C = (G.LOS_PARTITA || {}).COLORI || [];
    if (i >= 0 && C.length) { el.style.setProperty('--pc', C[i % C.length]); if (!big.dataset.pn) big.dataset.pn = String(i + 1); }
  }
  const FX = G.LOS_PARTITA_FX = G.LOS_PARTITA_FX || {}, prima = FX.card;
  FX.card = function (el, o) { if (prima) safe(() => prima.call(FX, el, o)); safe(() => passa(el)); };
})(typeof window !== 'undefined' ? window : globalThis);
