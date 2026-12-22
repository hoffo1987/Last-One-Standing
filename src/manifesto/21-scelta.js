/* Last One Standing — la sala del confronto (src/manifesto/21-scelta.js, disegno in 21-cast-moto.css; in fondo gli appigli
 * dell'arena per 31-arena-moto.css). Solo decorazione: guarda che cosa ha fatto ui.js e ci mette la regia. Tre idee:
 *   - lo SCATTO: ogni volta che nella scheda arriva un'altra persona, il suo nome si stampa in tre lastre e il metro la misura;
 *   - la FILA è un pezzo solo: le carte di una riga condividono centro e moto, così cadono, scorrono e si abbattono insieme;
 *   - il CARTELLO col numero, quando si passa al prossimo o arriva un cast intero.
 * I pezzi in più stanno in .cs-palco e .cs-lato (mai dentro #castList e #castScheda, che ui.js riscrive) e si tolgono da soli. */
(function (G) {
  'use strict';
  if (typeof document === 'undefined') return;
  const doc = document, $ = (q, r) => (r || doc).querySelector(q), $$ = (q, r) => [...(r || doc).querySelectorAll(q)];
  const FUORI = 'cubic-bezier(.16,1,.3,1)', DENTRO = 'cubic-bezier(.7,0,.84,0)', NETTO = 'cubic-bezier(.2,.9,.25,1)', CADE = 'cubic-bezier(.45,.05,.85,.6)', SALTO = 'steps(1, jump-end)';
  const sicuro = (f) => function () { try { return f.apply(this, arguments); } catch (e) { /* è solo decorazione */ } };
  const fermo = () => { const A = G.LOS_ANIM; return !!(A && A.reduced) || doc.documentElement.hasAttribute('data-reduced-motion') || doc.hidden || !doc.body.animate; };
  const mondo = (n, ...a) => { const M = G.LOS_MONDO; if (M && M.attivo && M.effetti) M.effetti[n](...a); };
  // un appiglio a tempo: tolto e rimesso, così il moto riparte a ogni tocco
  const orologi = new WeakMap();
  const segna = (el, nome, ms, valore) => { let o = orologi.get(el); if (!o) orologi.set(el, (o = {})); clearTimeout(o[nome]); el.removeAttribute(nome); void el.offsetWidth; el.setAttribute(nome, valore || ''); o[nome] = setTimeout(() => el.removeAttribute(nome), ms); };
  const pezzo = (cls, dove, tag) => { const e = doc.createElement(tag || 'div'); e.className = cls; e.setAttribute('aria-hidden', 'true'); if (dove) dove.appendChild(e); return e; };
  const gioca = (e, kf, o) => e.animate(kf, Object.assign({ fill: 'backwards', id: 'cm' }, o));

  const avvia = sicuro(() => {
    const scheda = $('#castScheda'), lista = $('#castList'), palco = $('.cs-palco'), lato = $('.cs-lato'); if (!scheda || !lista || !palco || !lato) return;
    let chi = ($('.sch', scheda) || { dataset: {} }).dataset.scheda || null, verso = 0, prima = -1e4, lampo = -1e4, strato = null, stratoT = 0, scossaT = 0;
    const elenco = () => new Set($$('.tile', lista).map((e) => e.dataset.id)); let noti = elenco(); // chi c'era all'ultimo giro

    /* ================= LA SCHEDA ================= */
    const sgombra = () => { clearTimeout(stratoT); if (strato) strato.remove(); strato = null; scheda.removeAttribute('data-nome'); };
    const piano = (ms) => { if (!strato) strato = pezzo('cm-strato', palco); clearTimeout(stratoT); stratoT = setTimeout(sgombra, ms); return strato; };
    // il nome in lastre, nello stesso identico posto del campo vero, che intanto sta nascosto. Restituisce quando va a registro
    function nome(dopo, svelto) {
      const inp = $('.sch-nome', scheda); if (!inp || !inp.value) return dopo; let x = 0, y = 0; for (let e = inp; e && e !== palco; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
      const d = verso || 1, fine = dopo + (svelto ? 110 : 250), w = inp.offsetWidth, box = pezzo('cm-nome', piano(fine + 30));
      box.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + inp.offsetHeight + 'px;font-size:' + G.getComputedStyle(inp).fontSize + (inp.scrollWidth > inp.clientWidth + 1 ? ';clip-path:inset(-100vh 0 -100vh -100vw)' : '');
      const [n, t, c] = ['cm-n', 'cm-t', 'cm-c'].map((k) => { const b = pezzo(k, box, 'b'); b.textContent = inp.value; return b; }); scheda.setAttribute('data-nome', '');
      // ogni lastra: arriva, resta fuori registro, scatta a posto tutte e tre nello stesso istante
      const lastra = (b, da, fuori, quando, ms) => { const tot = fine - dopo - quando; gioca(b, [{ transform: da, easing: NETTO }, { transform: fuori, offset: ms / tot, easing: SALTO }, { transform: 'none' }], { duration: tot, delay: dopo + quando }); if (dopo + quando) gioca(b, [{ opacity: 0 }, { opacity: 0 }], { duration: dopo + quando, fill: 'none' }); };
      if (svelto) { n.remove(); lastra(t, 'translate(' + -d * 0.7 + 'em,.1em)', 'translate(-.1em,.07em)', 0, 45); lastra(c, 'translate(' + d * 0.5 + 'em,-.04em)', 'translate(.08em,-.05em)', 0, 60); return fine; }
      const largo = G.innerHeight > 520 || G.innerWidth < 761; // sui telefoni coricati accanto al nome c'è il numero: lì non si ingrandisce
      lastra(n, largo ? 'translate(-.04em,0) scale(1.5)' : 'translate(-.06em,-.07em)', largo ? 'translate(-.05em,.02em) scale(1.06)' : 'translate(-.03em,.03em)', 0, 80); lastra(t, 'translate(' + -d * (w + x) + 'px,.1em)', 'translate(-.11em,.08em)', 75, 75); lastra(c, 'translate(' + d * (w + x) + 'px,-.05em)', 'translate(.09em,-.06em)', 105, 85);
      return fine;
    }
    // il metro: la barra più alta è quella che ferma l'asticella
    function metro(dopo, passo) {
      let cima = 0, quale = null; $$('.sch-attr span', scheda).forEach((s) => { const v = +s.style.getPropertyValue('--v') || 0; s.removeAttribute('data-cima'); if (v > cima) { cima = v; quale = s; } }); if (!quale) return;
      quale.setAttribute('data-cima', ''); scheda.style.setProperty('--cima', cima); scheda.style.setProperty('--passo', passo + 'ms'); scheda.style.setProperty('--dopo', dopo + 'ms'); segna(scheda, 'data-metro', dopo + passo + 200);
    }
    // il cartello: riempie la scheda, sta fermo, viene sfilato
    function cartello(testo, d, tieni) {
      const sch = $('.sch', scheda), s = piano(tieni + 240), c = pezzo('cm-cartello', s), h = scheda.offsetHeight; let y = 0; for (let e = scheda; e && e !== palco; e = e.offsetParent) y += e.offsetTop;
      c.style.cssText = 'left:0;width:' + scheda.offsetWidth + 'px;top:' + y + 'px;height:' + h + 'px;font-size:' + Math.min(h * 1.06, (scheda.offsetWidth * 1.5) / String(testo).length) + 'px;clip-path:' + G.getComputedStyle(sch, '::before').clipPath;
      const b = pezzo('', c, 'b'); b.textContent = testo;
      gioca(b, [{ transform: 'translate(' + d * 0.22 + 'em,-.05em) scale(1.3)', easing: NETTO }, { transform: 'translate(' + -d * 0.02 + 'em,.01em)', offset: 0.7, easing: SALTO }, { transform: 'none' }], { duration: 110 });
      gioca(c, [{ transform: 'none', easing: DENTRO }, { transform: 'translateX(' + -d * 112 + '%) skewX(' + d * 9 + 'deg)' }], { duration: 170, delay: tieni, fill: 'forwards' });
    }
    const casella = (svelto) => { const t = $('.tile.scelta', lista); if (t && !t.classList.contains('fresh')) segna(t, 'data-scatto', 270, svelto ? 'svelto' : ''); };
    const urto = (ms, f) => { clearTimeout(scossaT); scossaT = setTimeout(sicuro(() => mondo('scossa', f)), ms); };

    function arriva() {
      const ora = performance.now(), svelto = ora - prima < 400; prima = ora; sgombra(); const generato = lista.classList.contains('castdeal') || [...elenco()].filter((x) => !noti.has(x)).length > 1;
      if (generato) { cartello($$('.tile', lista).length, 1, 270); nome(320, false); metro(340, 200); verso = 0; return; }
      casella(svelto);
      if (svelto) { if (scheda.hasAttribute('data-cm')) scheda.setAttribute('data-cm', 'poi'); nome(0, true); metro(0, 130); verso = 0; return; }
      if (verso) { cartello(($('.sch-n b', scheda) || {}).textContent || '', verso, 130); nome(190, false); metro(230, 220); urto(440, 0.35); } else {
        if (ora - lampo > 700) { lampo = ora; mondo('colpo', { x: G.innerWidth * 0.12, y: G.innerHeight * 0.44, forza: 0.35 }); segna(scheda, 'data-cm', 260, 'scatto'); }
        nome(0, false); metro(60, 280); urto(250, 0.4);
      }
      verso = 0;
    }
    let cambiaT = 0;
    new MutationObserver(sicuro(() => {
      if (scheda.classList.contains('cambia')) { clearTimeout(cambiaT); cambiaT = setTimeout(() => scheda.classList.remove('cambia'), 700); }
      const s = $('.sch', scheda), id = s ? s.dataset.scheda : null; if (id === chi) return; const era = chi; chi = id;
      if (!era || !id || fermo() || !scheda.offsetParent || coperta()) { sgombra(); return; } arriva();
    })).observe(scheda, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'data-scheda'] });
    scheda.addEventListener('click', sicuro((e) => { const g = e.target.closest('[data-giro]'); verso = g ? +g.dataset.giro : 0; if (g) setTimeout(() => { verso = 0; }, 0); }), true);
    // «a caso»: stessa persona, misure nuove. Il genere: la lastra scelta va a registro
    [scheda, lista].forEach((q) => q.addEventListener('click', sicuro((e) => {
      const b = e.target.closest('[data-act]'); if (!b || fermo()) return; const dove = b.closest('[data-id], [data-scheda]');
      if (b.dataset.act === 'rand' && (!dove || (dove.dataset.id || dove.dataset.scheda) === chi)) metro(0, 280);
      if (b.dataset.act === 'g') gioca(b, [{ transform: 'translate(-7px,5px)', easing: SALTO }, { transform: 'translate(4px,-2px)', offset: 0.4, easing: SALTO }, { transform: 'none' }], { duration: 130 });
      if (b.dataset.act === 'menu') { const m = $('.tpop', b.closest('.tile')); if (m && !m.hidden) { m.getAnimations().forEach((a) => { if (!a.id) a.cancel(); }); gioca(m, [{ transform: 'translateY(-9px)', clipPath: 'polygon(0 0,100% 0,100% 0,0 0)' }, { transform: 'none', clipPath: 'polygon(0 0,100% 0,100% 97%,4% 100%)' }], { duration: 130, easing: FUORI }); } }
    })));

    /* ================= LE FILE ================= */
    const coperta = () => { const M = G.LOS_MONDO; return !!((M && M.inViaggio) || $('.vg')); };
    const carte = () => $$('.tile, .addtile', lista);
    const ferme = (l) => l.forEach((e) => e.getAnimations().forEach((a) => { if (a.id === 'cm') a.cancel(); }));
    let faldoni = []; const viaFaldoni = () => { faldoni.forEach((f) => f.remove()); faldoni = []; };
    // le file che si vedono, dall'alto; ognuna col suo rettangolo
    function file(l) {
      const m = new Map(), H = G.innerHeight; l.forEach((e) => { const r = e.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > H) return; const k = Math.round(r.top / 6); if (!m.has(k)) m.set(k, []); m.get(k).push({ e, r }); });
      return [...m.values()].map((c) => ({ c, x: Math.min(...c.map((q) => q.r.left)), y: c[0].r.top, r: Math.max(...c.map((q) => q.r.right)), b: Math.max(...c.map((q) => q.r.bottom)) })).sort((a, b) => a.y - b.y);
    }
    // tutta la fila si muove attorno a un punto solo (px, py: 0–1 dentro la fila)
    const muovi = (f, kf, o, px, py) => { const X = f.x + (f.r - f.x) * (px == null ? 0.5 : px), Y = f.y + (f.b - f.y) * (py == null ? 0.5 : py); f.c.forEach(({ e, r }) => { const og = X - r.left + 'px ' + (Y - r.top) + 'px'; gioca(e, kf.map((k) => Object.assign({ transformOrigin: og }, k)), o); if (o.delay > 0 && o.nascoste) gioca(e, [{ opacity: 0 }, { opacity: 0 }], { duration: o.delay, fill: 'none' }); }); };
    // i fascicoli buttati sul tavolo
    function fascicoli(l, dopo) {
      ferme(l); viaFaldoni(); const L = lato.getBoundingClientRect(), miei = [], ff = file(l);
      ff.forEach((f, i) => {
        const s = i % 2 ? -1 : 1, t = dopo + i * 80, kf = [{ transform: 'translate(' + s * 8 + 'vw,40vh) rotate(' + s * 9 + 'deg) scale(1.7)', easing: CADE }, { transform: 'translate(0,0) rotate(' + -s * 1.1 + 'deg) scale(.985)', offset: 0.66, easing: SALTO }, { transform: 'translate(0,3px) rotate(' + s * 0.5 + 'deg) scale(1)', offset: 0.86, easing: SALTO }, { transform: 'none' }], o = { duration: 270, delay: t, nascoste: true };
        const d = pezzo('cm-faldone'); d.style.cssText = 'left:' + (f.x - L.left - 12) + 'px;top:' + (f.y - L.top - 16) + 'px;width:' + (f.r - f.x + 24) + 'px;height:' + (f.b - f.y + 27) + 'px'; lato.insertBefore(d, lista); miei.push(d);
        muovi(f, kf, o); gioca(d, kf, o); gioca(d, [{ opacity: 0 }, { opacity: 0 }], { duration: t, fill: 'none' });
        const via = gioca(d, [{ translate: '0 0', easing: DENTRO }, { translate: '115% 0' }], { duration: 190, delay: t + 290, fill: 'forwards' }); via.onfinish = () => d.remove();
        setTimeout(sicuro(() => mondo('scossa', 0.3)), t + 178);
      });
      faldoni = miei; return ff.length;
    }
    // le stecche della veneziana
    const stecche = (l) => { ferme(l); file(l).forEach((f, i) => muovi(f, [{ transform: 'scaleY(0) skewX(-9deg)' }, { transform: 'scaleY(1.06) skewX(1deg)', offset: 0.75 }, { transform: 'none' }], { duration: 200, delay: i * 45, easing: 'steps(6, jump-end)' }, 0.5, 0)); };

    // ui.js fa scivolare ogni carta per conto suo: qui si leggono quegli spostamenti e si rifanno a file intere
    function sposta() {
      const mosse = []; $$('.tile', lista).forEach((e) => e.getAnimations().forEach((a) => { const k = !a.id && a.effect && a.effect.getTiming().duration === 420 && a.effect.getKeyframes()[0]; const m = k && /translate\(([-\d.e]+)px,\s*([-\d.e]+)px\)/.exec(k.transform); if (m) { a.cancel(); mosse.push({ e, dx: +m[1], dy: +m[2] }); } }));
      if (!mosse.length) return; const tutte = carte(); ferme(tutte); const ff = file(tutte); if (!ff.length) return;
      if ($('.teamwrap', lista) || !mosse.some((m) => Math.abs(m.dy) < 2)) { stecche(tutte.concat($$('.teamblock h3', lista))); return; }
      const q = $('.castgrid', lista), cs = G.getComputedStyle(q).gridTemplateColumns.split(' '), N = cs.length, pw = parseFloat(cs[0]) + (parseFloat(G.getComputedStyle(q).columnGap) || 0), ph = mosse[0].e.offsetHeight + (parseFloat(G.getComputedStyle(q).rowGap) || 0);
      mosse.forEach((m) => { m.s = Math.round(m.dy / ph) * N + Math.round(m.dx / pw); }); const attiva = doc.activeElement && doc.activeElement.closest('.tile'), presa = mosse.reduce((a, b) => (Math.abs(b.s) > Math.abs(a.s) ? b : a));
      if (mosse.some((m) => m !== presa && Math.abs(m.s) !== 1)) { stecche(tutte); return; }
      const mano = Math.abs(presa.s) > 1 ? presa : mosse.length === 2 ? mosse.find((m) => m.e === attiva) || presa : null, riga = new Map(); ff.forEach((f, i) => f.c.forEach((c) => riga.set(c.e, i)));
      mosse.forEach((m) => {
        if (!riga.has(m.e) && m !== mano) return;
        if (m === mano) { segna(m.e, 'data-mano', 250); const da = 'translate(' + m.dx + 'px,' + m.dy + 'px)'; gioca(m.e, [{ transform: da + ' scale(1.09) rotate(-2deg)', easing: 'cubic-bezier(.5,0,.2,1)' }, { transform: 'scale(1.09) rotate(-2deg)', offset: 0.72, easing: 'cubic-bezier(.6,0,1,.6)' }, { transform: 'scale(.97)', offset: 0.88 }, { transform: 'none' }], { duration: 290 }); return; }
        const largo = m.s * pw, o = { duration: 210, delay: Math.min(riga.get(m.e), 5) * 20, easing: NETTO };
        // chi cambia riga entra dal bordo della griglia, in coda alla fila: non attraversa mai la pagina
        if (Math.abs(m.dy) > 2) gioca(m.e, [{ transform: 'translateX(' + largo + 'px)', clipPath: m.s > 0 ? 'inset(-12px 100% -12px -12px)' : 'inset(-12px -12px -12px 100%)' }, { transform: 'none', clipPath: 'inset(-12px)' }], o); else gioca(m.e, [{ transform: 'translateX(' + largo + 'px)' }, { transform: 'none' }], o);
      });
    }

    const conta = () => { const ora = elenco(), nuovi = noti.size ? [...ora].filter((x) => !noti.has(x)) : []; noti = ora; return new Set(nuovi); };
    let fase = '';
    new MutationObserver(sicuro((mm) => {
      const cl = lista.classList, ora = cl.contains('castdeal') ? 'castdeal' : cl.contains('castenter') ? 'castenter' : '', parte = ora !== fase && ora || (ora && mm.some((m) => m.target === lista && m.type === 'attributes') ? ora : ''); fase = ora;
      const figli = mm.some((m) => m.type === 'childList'), nuovi = figli ? conta() : new Set(); if (fermo() || !lista.offsetParent) return;
      if (parte === 'castdeal') { fascicoli(carte(), 70); return; }
      if (parte === 'castenter') { const M = coperta(); setTimeout(sicuro(() => { if (lista.offsetParent && !coperta()) casella(); }), M ? 1060 : 480); if (scheda.offsetParent) metro(M ? 760 : 200, 280); return; }
      if (!figli || coperta()) return; const vuoto = $('.castempty', lista); if (vuoto) { stecche([...vuoto.children]); return; }
      sposta(); if (nuovi.size > 1) fascicoli($$('.tile', lista).filter((e) => nuovi.has(e.dataset.id)), 70);
      else if (nuovi.size) { const e = $$('.tile', lista).find((x) => nuovi.has(x.dataset.id)), r = e.getBoundingClientRect(); if (r.top > G.innerHeight - 120 || r.bottom < 60) e.style.setProperty('--dopo', '.26s'); }
    })).observe(lista, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });

    // svuota: le file si abbattono al posto della dissolvenza di ui.js, nello stesso tempo
    const svuota = $('#clearYes'); if (svuota) svuota.addEventListener('click', sicuro(() => {
      const l = $$('.tile', lista); if (fermo() || !l.length) return; l.forEach((e) => e.getAnimations().forEach((a) => a.cancel())); const T = 250 + Math.min(l.length, 20) * 14, ff = file(carte()), passo = Math.min(90, (T - 250) / Math.max(1, ff.length - 1));
      ff.forEach((f, i) => muovi(f, [{ transform: 'perspective(900px) rotateX(0deg)', easing: FUORI }, { transform: 'perspective(900px) rotateX(12deg)', offset: 0.3, easing: DENTRO }, { transform: 'perspective(900px) rotateX(-90deg)' }], { duration: 240, delay: i * passo, fill: 'both' }, 0.5, 1));
    }));
    // ricomponi: il colore delle squadre cala fila per fila
    const ricomponi = $('#btnRegroup'); if (ricomponi) ricomponi.addEventListener('click', sicuro(() => { if (!fermo()) file(carte()).forEach((f, i) => f.c.forEach(({ e }) => { const s = $('.tsq', e); if (s) gioca(s, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }], { duration: 170, delay: i * 55, easing: 'steps(5, jump-end)' }); })); }));
  });

  /* ================= L'ARENA: gli appigli per 31-arena-moto.css ================= */
  const arena = sicuro(() => {
    const diff = $('#diffSeg'), giorni = $('#maxDays'), cifra = $('#maxDaysOut'), temi = $('#themeList'), via = $('#btnStart'); let t = 0;
    if (diff) diff.addEventListener('click', sicuro((e) => { if (e.target.closest('button') && !fermo()) segna(diff, 'data-tocco', 520); }));
    if (giorni && cifra) giorni.addEventListener('input', sicuro(() => { if (!fermo()) cifra.animate([{ transform: 'translate(-5px,-3px) scale(1.16)', easing: SALTO }, { transform: 'translate(3px,2px)', offset: 0.5, easing: SALTO }, { transform: 'none' }], { duration: 110 }); }));
    if (temi) temi.addEventListener('click', sicuro((e) => { if (!e.target.closest('[data-theme]') || fermo()) return; clearTimeout(t); t = setTimeout(sicuro(() => mondo('scossa', 0.4)), 150); }));
    if (via) via.addEventListener('click', sicuro(() => {
      if (via.disabled || fermo()) return; const b = via.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; segna(via, 'data-colpo', 460); setTimeout(sicuro(() => mondo('colpo', { x, y, forza: 1 })), 95); $$('.av-botto').forEach((v) => v.remove());
      const r = $('#ritmoSeg [aria-checked="true"]'); if (!r || r.dataset.v !== 'spettatore' || $('dialog[open]')) return; // con «Giocatore» e «Regista» si apre una finestra: basta il colpo sul pulsante
      const s = pezzo('av-botto', doc.body); s.style.setProperty('--x', x + 'px'); s.style.setProperty('--y', y + 'px'); s.innerHTML = '<i></i><i></i><i></i>';
      // restano chiuse finché il conto alla rovescia non ha coperto tutto; se la partita tarda a partire si riaprono da sole
      const togli = () => { clearTimeout(attesa); doc.removeEventListener('los:cover', togli); s.remove(); }, attesa = setTimeout(() => { s.classList.add('apre'); setTimeout(togli, 200); }, 1700); doc.addEventListener('los:cover', togli);
    }));
  });
  const tutto = () => { avvia(); arena(); };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', tutto); else tutto();
})(typeof window !== 'undefined' ? window : globalThis);
