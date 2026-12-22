/* Last One Standing — il «palco»: i cartelloni a tutto schermo della diretta e la scintilla sotto al dito.
 * - calendario del giorno, disastro, scontro finale, e la fascia di un'eliminazione con gli occhi di chi colpisce e di chi cade;
 * - una scintilla vettoriale a ogni tocco su un comando;
 * - il contatore dei superstiti che accusa il colpo.
 * È tutto decorazione: non blocca i comandi, un comando della diretta chiude subito il cartellone, e con il movimento ridotto
 * non parte niente. L'aspetto sta in manifesto/78-cartelloni.css. Va caricato dopo look.js, prima di ui.js. */
(function (G) {
  'use strict';
  if (typeof document === 'undefined') return;
  const AN = G.LOS_ANIM; if (!AN) return;
  const root = document.documentElement;
  const LOOK = () => G.LOS_LOOK || {};
  const FX = () => LOOK().fx || {};
  const reduced = () => !!AN.reduced;
  const sfx = (n, o) => { const L = LOOK(); if (L.sfx) L.sfx.play(n, o); };
  const E = { out: 'cubic-bezier(.16,1,.3,1)', in: 'cubic-bezier(.7,0,.84,0)', io: 'cubic-bezier(.76,0,.24,1)', kick: 'cubic-bezier(.34,1.56,.64,1)' };
  const R = (a, b) => a + Math.random() * (b - a);
  const RI = (a, b) => Math.floor(R(a, b + 1));
  const h = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const anim = (n, kf, o) => n.animate(kf, Object.assign({ fill: 'both' }, o));
  // una stella a punte irregolari come clip-path
  function star(spikes, inner) {
    const p = [], rot = R(0, Math.PI);
    for (let i = 0; i < spikes * 2; i++) { const a = rot + (i / (spikes * 2)) * Math.PI * 2, r = i % 2 ? inner * R(0.9, 1.1) : R(0.86, 1); p.push((50 + Math.cos(a) * r * 50).toFixed(1) + '% ' + (50 + Math.sin(a) * r * 50).toFixed(1) + '%'); }
    return 'polygon(' + p.join(',') + ')';
  }

  /* ================= SCINTILLA AL TOCCO ================= */
  const NS = 'http://www.w3.org/2000/svg';
  function spark(x, y) {
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'pk-spark'); svg.setAttribute('viewBox', '-60 -60 120 120'); svg.setAttribute('aria-hidden', 'true');
    svg.style.left = x + 'px'; svg.style.top = y + 'px';
    const n = RI(6, 8), rot = R(0, 360);
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * 360 + R(-8, 8), len = R(16, 30), w = R(3, 6);
      const p = document.createElementNS(NS, 'polygon');
      p.setAttribute('points', '0,' + -w / 2 + ' ' + len + ',0 0,' + w / 2);
      p.setAttribute('class', i % 3 === 0 ? 'k2' : 'k1');
      svg.appendChild(p);
      anim(p, [{ transform: 'rotate(' + a + 'deg) translateX(6px) scaleX(.2)', opacity: 1 }, { transform: 'rotate(' + a + 'deg) translateX(' + R(26, 40) + 'px) scaleX(1)', opacity: 1, offset: 0.6 }, { transform: 'rotate(' + a + 'deg) translateX(' + R(40, 54) + 'px) scaleX(0)', opacity: 0 }], { duration: R(300, 420), easing: E.out });
    }
    document.body.appendChild(svg);
    setTimeout(() => svg.remove(), 460);
  }
  document.addEventListener('pointerdown', (e) => {
    if (reduced() || e.button > 0) return;
    const t = e.target.closest && e.target.closest('a, button, summary, label.btn, [role="tab"], [role="radio"], .poster-card');
    if (t && !t.disabled) spark(e.clientX, e.clientY);
  }, true);

  /* ================= OCCHI ================= */
  // il pannello con gli occhi di un concorrente: la foto, una fascia di riserva tinta, oppure le iniziali
  function eyes(av, cls) {
    const p = h('span', 'pe ' + (cls || ''));
    const img = av && av.querySelector('img:not(.volto)');
    const name = (av && (av.getAttribute('title') || (av.getAttribute('aria-label') || '').replace(/^Scheda di /, ''))) || '';
    const reserve = !img && av && LOOK().pickFor && LOOK().pickFor(FX().occhi, av.dataset.g, av.dataset.k);
    if (img) { const im = h('img'); im.alt = ''; im.src = img.currentSrc || img.src; p.appendChild(im); }
    else if (reserve) { const im = h('img', 'tint'); im.alt = ''; im.src = reserve; p.appendChild(im); }
    else { const ini = av ? ((av.querySelector('.ini') || av).textContent || '').trim() : '?'; p.appendChild(h('b', 'pe-ini', esc(ini))); p.classList.add('pe-noimg'); }
    if (av && av.style.getPropertyValue('--c')) p.style.setProperty('--c', av.style.getPropertyValue('--c'));
    p.dataset.name = name;
    return p;
  }

  /* ================= CARTELLI A TUTTO SCHERMO (diretta) ================= */
  let board = null, boardBusy = 0, boardTimer = 0;
  function openBoard(cls, dur) {
    closeBoard();
    board = h('div', 'pb nuovo ' + cls); board.setAttribute('aria-hidden', 'true');
    document.body.appendChild(board);
    boardBusy = Date.now() + dur;
    boardTimer = setTimeout(closeBoard, dur + 80);
    // una sola animazione per pezzo, lunga quanto il cartello: passi = [[ms, proprietà, easing verso il passo dopo], ...]
    board.seq = (n, passi) => {
      if (!n) return null;
      const kf = passi.map((p) => Object.assign({ offset: Math.min(1, p[0] / dur) }, p[1], p[2] ? { easing: p[2] } : null));
      if (kf[0].offset > 0) kf.unshift(Object.assign({}, passi[0][1], { offset: 0 }));
      if (kf[kf.length - 1].offset < 1) kf.push(Object.assign({}, passi[passi.length - 1][1], { offset: 1 }));
      try { return n.animate(kf, { duration: dur, fill: 'both' }); } catch (e) { return null; }
    };
    return board;
  }
  function closeBoard() { clearTimeout(boardTimer); if (board) { board.remove(); board = null; } boardBusy = 0; }
  // un comando della diretta chiude subito il cartello: non si resta mai ad aspettare un'animazione
  document.addEventListener('pointerdown', (e) => { if (board && e.target.closest && e.target.closest('.pbtn, #speedSeg, .passi a')) closeBoard(); }, true);
  document.addEventListener('keydown', () => { if (board) closeBoard(); }, true);

  /* I quattro cartelloni: lame, fasce e ritagli che attraversano il mondo senza coprirlo. Ognuno ha quattro tempi:
   * attacco (entro 250 ms qualcosa di grosso ha già attraversato lo schermo), colpo, tenuta ferma, uscita secca.
   * Ogni pezzo ha UNA sola animazione lunga quanto il cartello (b.seq): niente animazioni che si pestano i piedi. */

  // calendario: il giorno vecchio aspetta al centro, quello nuovo arriva di corsa, lo butta fuori e si pianta (740 ms)
  function dayBoard(unit, prev, next, sub) {
    const D = 1500, HIT = 740, OUT = D - 250, b = openBoard('pb-day', D), seq = b.seq;
    const nums = [prev - 1, prev, next, next + 1, next + 2].map((n) => (n > 0 ? n : ''));
    b.innerHTML = '<div class="pb-asse"><i class="pb-lama"></i><div class="pb-band"><i class="pb-tone"></i>' +
      '<div class="pb-rail"><span>' + (esc(unit) + ' ' + next + ' <i></i> ').repeat(44) + '</span></div>' +
      '<div class="pb-riga"><i class="pb-ticks"></i><div class="pb-strip">' + nums.map((n, i) => '<b class="' + (i === 1 ? 'o' : i === 2 ? 'n' : '') + '">' + n + '</b>').join('') + '</div><i class="pb-sel"></i></div></div>' +
      '<i class="pb-botto"></i><b class="pb-num o d' + String(prev).length + '">' + (prev > 0 ? prev : '') + '</b><b class="pb-num n d' + String(next).length + '">' + next + '</b>' +
      '<div class="pb-cap"><span class="pb-k">' + esc(unit) + ' ' + next + '</span>' + (sub ? '<span class="pb-sub">' + esc(sub) + '</span>' : '') + '</div></div>';
    const q = (s) => b.querySelector(s), asse = q('.pb-asse'), band = q('.pb-band'), o = q('.pb-num.o'), n = q('.pb-num.n'), botto = q('.pb-botto');
    asse.style.setProperty('--tilt', R(-8, -6).toFixed(1) + 'deg');
    if (!root.classList.contains('fx-forme')) botto.style.clipPath = star(RI(12, 16), 0.5);
    const wipe = (x, t0) => seq(x, [[0, { clipPath: 'inset(0 100% 0 0)' }], [t0, { clipPath: 'inset(0 100% 0 0)' }, E.io], [t0 + 170, { clipPath: 'inset(0 0 0 0)' }], [OUT, { clipPath: 'inset(0 0 0 0)' }, E.in], [OUT + 220, { clipPath: 'inset(0 0 0 100%)' }]]);
    wipe(q('.pb-lama'), 0); wipe(band, 30);
    // il giorno vecchio: c'è subito, poi prende la botta e vola via a sinistra
    seq(o, [[0, { transform: 'scale(1.3)', opacity: 0 }], [70, { transform: 'scale(1.3)', opacity: 0 }, E.out], [260, { transform: 'none', opacity: 1 }], [HIT - 90, { transform: 'none', opacity: 1 }, 'cubic-bezier(.2,.7,.3,1)'], [HIT + 130, { transform: 'translateX(-120vw) rotate(-16deg)', opacity: 1 }]]);
    // il giorno nuovo: rincorsa da destra, arresto di colpo, un solo rinculo
    seq(n, [[0, { transform: 'translateX(125vw) skewX(-16deg)' }], [300, { transform: 'translateX(125vw) skewX(-16deg)' }, 'cubic-bezier(.6,0,.9,.35)'], [HIT, { transform: 'translateX(-1.5vw) skewX(7deg) scale(.94,1.05)' }, E.kick], [HIT + 200, { transform: 'none' }], [OUT, { transform: 'none' }, E.in], [OUT + 230, { transform: 'translateX(-130vw) skewX(12deg)' }]]);
    seq(asse, [[0, { translate: '0 0' }], [HIT, { translate: '0 0' }, 'steps(1, end)'], [HIT + 40, { translate: '-16px 7px' }, 'steps(1, end)'], [HIT + 90, { translate: '11px -5px' }, 'steps(1, end)'], [HIT + 140, { translate: '-6px 2px' }, 'steps(1, end)'], [HIT + 190, { translate: '0 0' }]]);
    seq(botto, [[0, { transform: 'scale(0) rotate(-30deg)' }], [HIT - 10, { transform: 'scale(.2) rotate(-30deg)' }, E.out], [HIT + 170, { transform: 'scale(1) rotate(0deg)' }], [OUT, { transform: 'scale(1) rotate(0deg)' }, E.in], [OUT + 160, { transform: 'scale(0) rotate(20deg)' }]]);
    // il righello dei giorni scorre di un posto insieme alla rincorsa, il segno scatta quando il numero si pianta
    seq(q('.pb-strip'), [[0, { transform: 'translateX(var(--slot))' }], [300, { transform: 'translateX(var(--slot))' }, 'cubic-bezier(.6,0,.9,.35)'], [HIT, { transform: 'translateX(0)' }]]);
    seq(q('.pb-ticks'), [[0, { transform: 'translateX(calc(var(--slot) * 2))' }], [300, { transform: 'translateX(calc(var(--slot) * 2))' }, 'cubic-bezier(.6,0,.9,.35)'], [HIT, { transform: 'translateX(0)' }]]);
    seq(q('.pb-sel'), [[0, { transform: 'scale(1)' }], [HIT, { transform: 'scale(1)' }, E.out], [HIT + 60, { transform: 'scale(2.4)' }, E.out], [HIT + 240, { transform: 'scale(1)' }]]);
    seq(q('.pb-rail span'), [[0, { transform: 'translateX(0)' }, 'linear'], [D, { transform: 'translateX(-420px)' }]]);
    seq(q('.pb-tone'), [[0, { transform: 'translateX(6%)' }, 'linear'], [D, { transform: 'translateX(-2%)' }]]);
    seq(q('.pb-cap'), [[0, { clipPath: 'inset(0 100% 0 0)', transform: 'translateX(-30px)' }], [HIT + 20, { clipPath: 'inset(0 100% 0 0)', transform: 'translateX(-30px)' }, E.out], [HIT + 180, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], [OUT, { clipPath: 'inset(0 0 0 0)', transform: 'none' }, E.in], [OUT + 160, { clipPath: 'inset(0 0 0 100%)', transform: 'none' }]]);
    sfx('cut'); sfx('stamp', { at: 740 });
  }

  // disastro: i nastri di pericolo tagliano lo schermo, la fascia si spacca in tre lungo le crepe, il titolo crolla
  function disBoard(title) {
    const D = 1700, QUAKE = 280, OUT = D - 210, b = openBoard('pb-dis', D), seq = b.seq;
    const words = String(title || '').trim().split(/\s+/).filter(Boolean);
    b.innerHTML = '<i class="pb-segnale"></i><i class="pb-nastro a"><i></i></i><div class="pb-band"><i class="pb-pezzi o"></i><i class="pb-pezzi"></i><div class="pb-cap"><span class="pb-k">Disastro</span><b class="pb-t"></b></div></div><i class="pb-nastro b"><i></i></i>';
    const q = (s) => b.querySelector(s), band = q('.pb-band'), t = q('.pb-t'), seg = q('.pb-segnale');
    const tilt = R(2.5, 4.5); band.style.setProperty('--tilt', tilt.toFixed(1) + 'deg');
    words.forEach((w, i, a) => { t.appendChild(h('span', null, esc(w))); if (i < a.length - 1) t.appendChild(document.createTextNode(' ')); });
    // il titolo regge sempre: una stima dalla parola più lunga e dal totale, poi si stringe finché non sta nel suo spazio
    const vw = window.innerWidth, vh = window.innerHeight, alto = vh > vw, maxW = vw * 0.86, maxH = vh * (alto ? 0.46 : 0.4);
    const lungo = Math.max(1, ...words.map((w) => w.length)), tot = Math.max(1, words.join(' ').length);
    let fs = Math.min(maxW / (lungo * 0.47), Math.sqrt((maxW * maxH) / (tot * 0.47 * 0.86)) * 0.9, vh * 0.32);
    t.style.fontSize = fs.toFixed(0) + 'px';
    for (let k = 0; k < 10 && (t.offsetHeight > maxH || [...t.children].some((s) => s.offsetWidth > maxW)); k++) { fs *= 0.9; t.style.fontSize = fs.toFixed(0) + 'px'; }
    // le due crepe: spezzate dall'alto al basso, uguali per la lastra e per la sua ombra tinta
    const crepa = (x0) => { const a = [], n = RI(5, 7); let x = x0 + R(-3, 3); for (let i = 0; i <= n; i++) { a.push([x, (i / n) * 100]); x += (i % 2 ? 1 : -1) * R(1.2, 3.4) + R(-0.6, 0.6); } return a; };
    const c1 = crepa(R(33, 41)), c2 = crepa(R(59, 67)), P = (a) => 'polygon(' + a.map((p) => p[0].toFixed(1) + '% ' + p[1].toFixed(1) + '%').join(',') + ')';
    const pezzi = [P([[0, 0]].concat(c1, [[0, 100]])), P(c1.concat(c2.slice().reverse())), P(c2.concat([[100, 100], [100, 0]]))];
    const apre = ['translate(-1.1vw,.7vh) rotate(-.7deg)', 'translate(.2vw,-1.3vh) rotate(.3deg)', 'translate(1.3vw,.9vh) rotate(.8deg)'];
    const via = ['translate(-70vw,14vh) rotate(-9deg)', 'translate(0,-90vh) rotate(3deg)', 'translate(70vw,18vh) rotate(8deg)'];
    b.querySelectorAll('.pb-pezzi').forEach((g) => pezzi.forEach((poly, i) => {
      const s = h('i'); s.style.clipPath = poly; g.appendChild(s);
      seq(s, [[0, { transform: 'none' }], [QUAKE, { transform: 'none' }, E.kick], [QUAKE + 190, { transform: apre[i] }], [OUT, { transform: apre[i] }, E.in], [D, { transform: via[i] }]]);
    }));
    // attacco: i nastri da lati opposti e la fascia che si apre
    b.querySelectorAll('.pb-nastro').forEach((x, i) => {
      const da = i ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)', a = i ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
      seq(x, [[0, { clipPath: da }, E.io], [190 + i * 40, { clipPath: 'inset(0 0 0 0)' }], [OUT + 20, { clipPath: 'inset(0 0 0 0)' }, E.in], [D, { clipPath: a }]]);
      seq(x.firstChild, [[0, { transform: 'translateX(0)' }, 'linear'], [D, { transform: 'translateX(' + (i ? 294 : -294) + 'px)' }]]);
    });
    seq(band, [[0, { scale: '1 0' }], [50, { scale: '1 0' }, E.out], [230, { scale: '1 1' }]]);
    seq(seg, [[0, { transform: 'scale(2.2) rotate(-14deg)', opacity: 0 }, E.out], [220, { transform: 'scale(1) rotate(0deg)', opacity: 1 }], [QUAKE, { transform: 'scale(1) rotate(0deg)', opacity: 1 }, E.kick], [QUAKE + 200, { transform: 'scale(1.06) rotate(5deg)', opacity: 1 }], [OUT, { transform: 'scale(1.06) rotate(5deg)', opacity: 1 }, E.in], [D - 20, { transform: 'scale(0) rotate(30deg)', opacity: 1 }]]);
    seq(q('.pb-k'), [[0, { clipPath: 'inset(0 100% 0 0)' }], [140, { clipPath: 'inset(0 100% 0 0)' }, E.out], [340, { clipPath: 'inset(0 0 0 0)' }], [OUT, { clipPath: 'inset(0 0 0 0)', opacity: 1 }, 'steps(1, end)'], [OUT + 60, { clipPath: 'inset(0 0 0 0)', opacity: 0 }]]);
    // il titolo crolla parola per parola; con tante parole la cascata si stringe: tutte ferme entro 950 ms
    const passo = words.length > 1 ? Math.min(90, 430 / (words.length - 1)) : 0;
    [...t.children].forEach((s, i) => {
      const t0 = 250 + i * passo, r = R(-12, 12).toFixed(1);
      seq(s, [[0, { transform: 'translateY(-160%) rotate(' + r + 'deg) scale(1.5)', opacity: 0 }], [t0, { transform: 'translateY(-160%) rotate(' + r + 'deg) scale(1.5)', opacity: 0 }, 'cubic-bezier(.5,0,.9,.5)'], [t0 + 150, { transform: 'translateY(4%) rotate(' + (r * -0.12).toFixed(1) + 'deg) scale(1.04,.92)', opacity: 1 }, E.out], [t0 + 260, { transform: 'none', opacity: 1 }], [OUT, { transform: 'none', opacity: 1 }, 'steps(1, end)'], [OUT + 50 + (i % 3) * 30, { transform: 'none', opacity: 0 }]]);
    });
    const main = document.querySelector('main');
    if (main) main.animate([0, 1, 2, 3, 4, 5, 6].map((i) => ({ translate: (i === 6 ? 0 : R(-9, 9) * (1 - i / 7)).toFixed(1) + 'px ' + (i === 6 ? 0 : R(-6, 6) * (1 - i / 7)).toFixed(1) + 'px' })), { duration: 520, delay: 280, easing: 'steps(7, end)' });
    seq(band, [[0, { translate: '0 -50%' }], [QUAKE, { translate: '0 -50%' }, 'steps(1, end)'], [QUAKE + 45, { translate: '-14px calc(-50% + 9px)' }, 'steps(1, end)'], [QUAKE + 95, { translate: '11px calc(-50% - 6px)' }, 'steps(1, end)'], [QUAKE + 150, { translate: '-6px calc(-50% + 3px)' }, 'steps(1, end)'], [QUAKE + 210, { translate: '0 -50%' }]]);
    sfx('cut'); sfx('disaster', { at: 200 });
  }

  // scontro finale: una vignetta divisa in cunei, uno per chi resta, da lati alterni; poi il titolo ci cade sopra
  function finBoard(avs) {
    const list = avs.slice(0, 6), N = list.length, D = 1900 + N * 60, b = openBoard('pb-fin', D), seq = b.seq, hd = 220 + N * 70;
    b.innerHTML = '<div class="pb-rows"></div><div class="pb-head"><i class="pb-botto"></i><span class="pb-k"><span>Scontro</span> <span>finale</span></span></div>';
    b.style.setProperty('--n', Math.max(2, N));
    const rows = b.querySelector('.pb-rows'), head = b.querySelector('.pb-head'), botto = b.querySelector('.pb-botto');
    list.forEach((av, i) => {
      const row = h('div', 'pb-row ' + (i % 2 ? 'r' : 'l')), p = eyes(av), s = i % 2 ? 1 : -1, t0 = 160 + i * 70, t1 = D - 300 + i * 20;
      row.appendChild(h('i', 'pb-fondo')); row.appendChild(p); row.appendChild(h('span', 'pb-name', esc(p.dataset.name)));
      row.style.setProperty('--i', i); row.style.setProperty('--len', Math.max(4, (p.dataset.name || '').length)); rows.appendChild(row);
      if (i === 0) seq(row, [[0, { transform: 'translateX(-104%)' }, E.out], [230, { transform: 'none' }], [t1, { transform: 'none' }, E.in], [t1 + 200, { transform: 'translateX(112%)' }]]);
      else seq(row, [[0, { transform: 'translateX(' + s * 112 + '%)' }], [t0, { transform: 'translateX(' + s * 112 + '%)' }, E.out], [t0 + 300, { transform: 'none' }], [t1, { transform: 'none' }, E.in], [t1 + 200, { transform: 'translateX(' + -s * 112 + '%)' }]]);
      // dentro il cuneo gli occhi continuano a muoversi piano, il nome arriva un attimo dopo e si pianta
      const im = p.querySelector('img'); if (im) seq(im, [[0, { transform: 'scale(1.16) translateX(' + s * 3 + '%)' }, 'linear'], [D, { transform: 'scale(1.04) translateX(' + -s * 1.5 + '%)' }]]);
      const nm = row.querySelector('.pb-name');
      seq(nm, [[0, { transform: 'translateX(' + -s * 60 + '%)', opacity: 0 }], [t0 + 120, { transform: 'translateX(' + -s * 60 + '%)', opacity: 0 }, E.out], [t0 + 340, { transform: 'none', opacity: 1 }]]);
      setTimeout(() => sfx('move'), 160 + i * 70);
    });
    if (!root.classList.contains('fx-forme')) botto.style.clipPath = star(RI(12, 18), R(0.5, 0.62));
    seq(head, [[0, { transform: 'translateY(-70vh) rotate(-14deg) scale(2.2)', opacity: 0 }], [hd, { transform: 'translateY(-70vh) rotate(-14deg) scale(2.2)', opacity: 1 }, 'cubic-bezier(.5,0,.9,.4)'], [hd + 180, { transform: 'translateY(1.2vh) rotate(-3deg) scale(.95,1.03)', opacity: 1 }, E.kick], [hd + 330, { transform: 'rotate(-4deg)', opacity: 1 }], [D - 260, { transform: 'rotate(-4deg)', opacity: 1 }, E.in], [D - 90, { transform: 'rotate(-4deg) scale(1.5)', opacity: 0 }]]);
    seq(botto, [[0, { transform: 'scale(0) rotate(-50deg)' }], [hd + 150, { transform: 'scale(0) rotate(-50deg)' }, E.out], [hd + 380, { transform: 'scale(1) rotate(0deg)' }]]);
    // quando il titolo atterra la vignetta accusa il colpo
    seq(rows, [[0, { translate: '0 -50%' }], [hd + 180, { translate: '0 -50%' }, 'steps(1, end)'], [hd + 225, { translate: '-10px calc(-50% + 12px)' }, 'steps(1, end)'], [hd + 275, { translate: '7px calc(-50% - 6px)' }, 'steps(1, end)'], [hd + 330, { translate: '0 -50%' }]]);
    sfx('cut'); sfx('finale', { at: 120 }); sfx('stamp', { at: hd + 165 });
  }

  /* cut-in di un'eliminazione, in cinque tempi:
   * 1 · due fasce entrano da lati opposti: sopra gli occhi di chi colpisce, sotto quelli di chi cade (tinta dell'arena);
   * 2 · tenuta brevissima, occhi contro occhi;
   * 3 · a 520 ms la lama attraversa lo schermo lungo il taglio: il pannello di chi cade si spezza davvero in due metà,
   *     la tinta diventa rossa, schizzi, raggi, retino; il nome viene barrato;
   * 4 · il timbro col tipo di morte cade sulla sua macchia;
   * 5 · le metà cadono, le fasce escono dai lati da cui sono entrate.
   * Con un volto solo (.solo) non c'è nessuno che colpisce: è l'arena, due ganasce tinta che si chiudono sulla fascia. */
  let lastKill = 0;
  function killCut(row) {
    if (reduced() || Date.now() < boardBusy || Date.now() - lastKill < 1500) return;
    const avs = [...row.querySelectorAll('.avs .av')], dead = avs.filter((a) => a.classList.contains('dead')), live = avs.filter((a) => !a.classList.contains('dead'));
    if (!dead.length) return;
    lastKill = Date.now();
    const D = 1600, CUT = 520, OUT = D - 220, solo = !live.length, b = openBoard('pb-kill' + (solo ? ' solo' : ''), D), seq = b.seq;
    const label = ((row.querySelector('.cat') || {}).textContent || 'Fuori').trim();
    b.innerHTML = '<div class="pb-duel">' + (solo ? '<i class="pb-morsa t"></i><i class="pb-morsa b"></i>' : '') + '</div><i class="pb-inksplat"></i><b class="pb-stamp"><span>' + esc(label) + '</span></b>';
    const duel = b.querySelector('.pb-duel'), stamp = b.querySelector('.pb-stamp'), ink = b.querySelector('.pb-inksplat');
    duel.style.setProperty('--tilt', R(-6, -4).toFixed(1) + 'deg');
    b.style.setProperty('--srot', (R(-9, -5) + (Math.random() < 0.3 ? 12 : 0)).toFixed(1) + 'deg');
    b.style.setProperty('--slen', Math.max(5, label.length));
    if (!root.classList.contains('fx-forme')) ink.style.clipPath = star(RI(11, 15), 0.58);
    // chi colpisce
    let L = null;
    if (!solo) {
      L = h('div', 'pb-side atk'); const p = eyes(live[0]);
      L.append(h('i', 'pb-fondo'), p, h('span', 'pb-name', esc(p.dataset.name))); L.style.setProperty('--len', Math.max(4, (p.dataset.name || '').length)); duel.appendChild(L);
    }
    // chi cade: due copie dello stesso pannello, ciascuna ritagliata da un lato del taglio
    const Rt = h('div', 'pb-side vic'), pv = eyes(dead[0]), split = h('div', 'pb-split');
    const halfA = h('div', 'pb-half a'), halfB = h('div', 'pb-half b'), slash = h('i', 'pb-slash'), scia = h('i', 'pb-scia'), flash = h('i', 'pb-flash');
    halfA.appendChild(pv); halfB.appendChild(pv.cloneNode(true));
    const mk = (cls, vb) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); if (vb) s.setAttribute('viewBox', vb); return s; };
    const svg = mk('pb-blood'), rays = mk('pb-rays', '-100 -100 200 200'), tone = h('i', 'pb-tone');
    split.append(halfA, halfB, flash, scia, rays, slash, svg);
    const vname = h('span', 'pb-name', esc(pv.dataset.name) + '<i class="pb-barra"></i>');
    Rt.append(h('i', 'pb-fondo'), tone, split, vname); Rt.style.setProperty('--len', Math.max(4, (pv.dataset.name || '').length)); duel.appendChild(Rt);
    // la geometria del taglio: dal 61% in alto al 39% in basso del pannello, la lama segue la stessa diagonale
    const pw = split.offsetWidth || 600, ph = split.offsetHeight || 120, k = ph / 120;
    const tx = -0.22 * pw, ty = ph, tl = Math.hypot(tx, ty), ux = tx / tl, uy = ty / tl, nx = uy, ny = -ux; // tangente (giù a sinistra) e normale (su a destra)
    const ang = ((Math.atan2(ty, tx) * 180) / Math.PI).toFixed(1) + 'deg';
    slash.style.setProperty('--ang', ang); scia.style.setProperty('--ang', ang);
    // gli schizzi: gocce allungate nella direzione del volo, da tutte e due le parti del taglio, che poi colano
    const drops = [];
    for (let i = 0; i < 22; i++) {
      const s = Math.random() < 0.6 ? 1 : -1, along = R(-0.9, 0.9), out = R(0.35, 1), v = R(50, 190) * k;
      const vx = (nx * s * out + ux * along) * v, vy = (ny * s * out + uy * along) * v;
      const r = R(2, 8) * k, e = document.createElementNS(NS, 'ellipse');
      e.setAttribute('rx', (r * R(1.3, 2.8)).toFixed(1)); e.setAttribute('ry', r.toFixed(1)); e.setAttribute('class', i % 5 === 0 ? 'g3' : i % 2 ? 'g1' : 'g2');
      svg.appendChild(e); drops.push({ e, vx, vy, a: (Math.atan2(vy, vx) * 180) / Math.PI, g: R(8, 26) * k });
    }
    // 1 · le due fasce
    if (L) seq(L, [[0, { transform: 'translateX(-108%) skewX(10deg)' }, E.out], [250, { transform: 'none' }], [CUT, { transform: 'none' }, E.out], [CUT + 110, { transform: 'translateX(2.2%)' }, E.out], [CUT + 380, { transform: 'none' }], [OUT, { transform: 'none' }, E.in], [D - 10, { transform: 'translateX(-108%)' }]]);
    seq(Rt, [[0, { transform: 'translateX(108%) skewX(10deg)' }], [solo ? 0 : 70, { transform: 'translateX(108%) skewX(10deg)' }, E.out], [solo ? 250 : 320, { transform: 'none' }], [OUT, { transform: 'none' }, E.in], [D - 10, { transform: 'translateX(108%)' }]]);
    b.querySelectorAll('.pe img').forEach((im, i) => seq(im, [[0, { transform: 'scale(1.14) translateX(' + (i ? -3 : 3) + '%)' }, 'linear'], [D, { transform: 'scale(1.04) translateX(0)' }]]));
    if (solo) b.querySelectorAll('.pb-morsa').forEach((m, i) => { const y = i ? 112 : -112; seq(m, [[0, { transform: 'translateY(' + y + '%)' }], [150, { transform: 'translateY(' + y + '%)' }, 'cubic-bezier(.3,0,.9,.3)'], [CUT, { transform: 'translateY(' + (i ? -3 : 3) + '%)' }, E.kick], [CUT + 160, { transform: 'none' }], [OUT, { transform: 'none' }, E.in], [D - 10, { transform: 'translateY(' + y + '%)' }]]); });
    // 3 · il colpo
    seq(flash, [[0, { opacity: 0 }], [CUT - 30, { opacity: 0 }, 'steps(1, end)'], [CUT - 20, { opacity: 1 }, 'steps(1, end)'], [CUT + 70, { opacity: 0 }]]);
    seq(slash, [[0, { clipPath: 'inset(0 0 0 100%)', opacity: 1 }], [CUT - 20, { clipPath: 'inset(0 0 0 100%)', opacity: 1 }, E.out], [CUT + 90, { clipPath: 'inset(0 0 0 0)', opacity: 1 }, E.in], [CUT + 260, { clipPath: 'inset(0 100% 0 0)', opacity: 1 }]]);
    seq(scia, [[0, { clipPath: 'inset(0 0 0 100%)' }], [CUT, { clipPath: 'inset(0 0 0 100%)' }, E.out], [CUT + 140, { clipPath: 'inset(0 0 0 0)' }], [D - 380, { clipPath: 'inset(0 0 0 0)' }, E.in], [D - 200, { clipPath: 'inset(0 100% 0 0)' }]]);
    const sep = Math.max(12, ph * 0.16);
    const mA = 'translate(' + (ux * sep - nx * sep * 0.5).toFixed(1) + 'px,' + (uy * sep - ny * sep * 0.5).toFixed(1) + 'px) rotate(-2.5deg)', mB = 'translate(' + (-ux * sep + nx * sep * 0.5).toFixed(1) + 'px,' + (-uy * sep + ny * sep * 0.5).toFixed(1) + 'px) rotate(2deg)';
    // 5 · (stessa animazione) le metà restano separate e poi cadono con la gravità
    seq(halfA, [[0, { transform: 'none', opacity: 1 }], [CUT + 40, { transform: 'none', opacity: 1 }, E.out], [CUT + 280, { transform: mA, opacity: 1 }], [D - 380, { transform: mA, opacity: 1 }, E.in], [D - 40, { transform: mA + ' translate(-30px,' + (ph * 1.4).toFixed(0) + 'px) rotate(-9deg)', opacity: 0 }]]);
    seq(halfB, [[0, { transform: 'none', opacity: 1 }], [CUT + 40, { transform: 'none', opacity: 1 }, E.out], [CUT + 280, { transform: mB, opacity: 1 }], [D - 360, { transform: mB, opacity: 1 }, E.in], [D - 20, { transform: mB + ' translate(36px,' + (ph * 1.2).toFixed(0) + 'px) rotate(7deg)', opacity: 0 }]]);
    setTimeout(() => { if (Rt.isConnected) Rt.classList.add('cut'); }, CUT + 30);
    drops.forEach((d, i) => anim(d.e, [
      { transform: 'translate(0,0) rotate(' + d.a.toFixed(0) + 'deg) scale(.2)', opacity: 1 },
      { transform: 'translate(' + d.vx.toFixed(1) + 'px,' + d.vy.toFixed(1) + 'px) rotate(' + d.a.toFixed(0) + 'deg) scale(1)', opacity: 1, offset: 0.55 },
      { transform: 'translate(' + d.vx.toFixed(1) + 'px,' + (d.vy + d.g).toFixed(1) + 'px) rotate(90deg) scale(.7, 1.1)', opacity: 1 },
    ], { duration: 620, delay: CUT + 50 + i * 6, easing: E.out }));
    seq(svg, [[0, { opacity: 0 }], [CUT + 40, { opacity: 0 }, 'steps(1, end)'], [CUT + 50, { opacity: 1 }], [D - 380, { opacity: 1 }, E.in], [D - 140, { opacity: 0 }]]);
    const nr = RI(12, 16), a0 = R(0, 360);
    for (let i = 0; i < nr; i++) {
      const p = document.createElementNS(NS, 'polygon'), w = R(1.4, 4), len = R(58, 98), a = (a0 + (i / nr) * 360 + R(-7, 7)).toFixed(0);
      p.setAttribute('points', '16,' + (-w / 2).toFixed(1) + ' ' + len.toFixed(0) + ',0 16,' + (w / 2).toFixed(1)); p.setAttribute('class', i % 3 ? 'r1' : 'r2'); rays.appendChild(p);
      anim(p, [{ transform: 'rotate(' + a + 'deg) scale(.2)', opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: 'rotate(' + a + 'deg) scale(1.3)', opacity: 0 }], { duration: 300, delay: CUT, easing: E.out });
    }
    seq(tone, [[0, { opacity: 0, transform: 'scale(.8)' }], [CUT + 40, { opacity: 0, transform: 'scale(.8)' }, E.out], [CUT + 280, { opacity: 1, transform: 'scale(1)' }], [D - 380, { opacity: 1, transform: 'scale(1)' }, E.in], [D - 140, { opacity: 0, transform: 'scale(1)' }]]);
    seq(vname.querySelector('.pb-barra'), [[0, { transform: 'scaleX(0)' }], [CUT + 60, { transform: 'scaleX(0)' }, E.out], [CUT + 200, { transform: 'scaleX(1)' }]]);
    if (L) seq(L.querySelector('.pb-name'), [[0, { transform: 'none' }], [CUT, { transform: 'none' }, E.out], [CUT + 90, { transform: 'scale(1.14) rotate(-2deg)' }, E.out], [CUT + 330, { transform: 'none' }]]);
    seq(duel, [[0, { translate: '0 0' }], [CUT + 40, { translate: '0 0' }, 'steps(1, end)'], [CUT + 90, { translate: '-14px 7px' }, 'steps(1, end)'], [CUT + 140, { translate: '11px -6px' }, 'steps(1, end)'], [CUT + 190, { translate: '-6px 3px' }, 'steps(1, end)'], [CUT + 250, { translate: '0 0' }]]);
    const feed = document.getElementById('phBody');
    if (feed) feed.animate([{ translate: '0 0' }, { translate: '-7px 3px' }, { translate: '6px -3px' }, { translate: '-3px 2px' }, { translate: '0 0' }], { duration: 260, delay: CUT + 40, easing: 'steps(4, end)' });
    // 4 · il timbro, sopra la sua macchia
    seq(ink, [[0, { transform: 'rotate(var(--srot)) scale(.2)', opacity: 0 }], [CUT + 170, { transform: 'rotate(var(--srot)) scale(.2)', opacity: 1 }, E.out], [CUT + 360, { transform: 'rotate(var(--srot)) scale(1)', opacity: 1 }], [D - 250, { transform: 'rotate(var(--srot)) scale(1)', opacity: 1 }, E.in], [D - 60, { transform: 'rotate(var(--srot)) scale(0)', opacity: 1 }]]);
    seq(stamp, [[0, { transform: 'rotate(calc(var(--srot) - 16deg)) scale(2.8)', opacity: 0 }], [CUT + 120, { transform: 'rotate(calc(var(--srot) - 16deg)) scale(2.8)', opacity: 0 }, 'cubic-bezier(.55,0,1,.45)'], [CUT + 270, { transform: 'rotate(var(--srot)) scale(.92)', opacity: 1 }, E.out], [CUT + 370, { transform: 'rotate(var(--srot)) scale(1)', opacity: 1 }], [D - 230, { transform: 'rotate(var(--srot)) scale(1)', opacity: 1 }, E.in], [D - 60, { transform: 'rotate(var(--srot)) scale(1.3)', opacity: 0 }]]);
    sfx('slash', { at: CUT - 40 }); sfx('kill', { at: CUT + 30 }); sfx('stamp', { at: CUT + 300 });
  }
  function watchKills() {
    const feed = document.getElementById('phBody'); if (!feed) return;
    new MutationObserver((ms) => {
      let hit = null;
      ms.forEach((m) => m.addedNodes.forEach((n) => { if (hit || n.nodeType !== 1) return; hit = n.matches('.ev.in.lethal') ? n : n.querySelector('.ev.in.lethal'); }));
      if (!hit || feed.closest('[hidden]')) return; // chi è in un'altra sezione non vede la fascia
      // prima le uccisioni con un colpevole: sono quelle con due volti
      if (root.classList.contains('col-mondo')) return; // con il 3D acceso la fascia la chiama la regia, un attimo prima del colpo
      const best = [...feed.querySelectorAll('.ev.in.lethal')].find((r) => r.querySelector('.avs .av:not(.dead)') && r.querySelector('.avs .av.dead')) || hit;
      // l'osservatore scatta a fine disegno della fase: se c'è un cartello (giorno, disastro, finale) è già aperto e ha la precedenza
      killCut(best);
    }).observe(feed, { childList: true, subtree: true });
  }

  // il contatore dei superstiti accusa il colpo quando scende
  const count0 = AN.countTo;
  if (typeof count0 === 'function') AN.countTo = function (el, n, opt) {
    const r = count0.apply(this, arguments);
    try {
      if (el && el.id === 'aliveBig' && opt && opt.from > n && !reduced()) {
        el.animate([{ transform: 'scale(1)', color: 'inherit' }, { transform: 'scale(1.28) rotate(-4deg)', color: 'var(--c-kill)', offset: 0.25 }, { transform: 'scale(.96)', offset: 0.6 }, { transform: 'scale(1)', color: 'inherit' }], { duration: 520, delay: (opt.dur || 0) * 0.85, easing: E.out });
      }
    } catch (e) { /* solo decorazione */ }
    return r;
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchKills); else watchKills();

  G.LOS_PALCO = { dayBoard, disBoard, finBoard, killCut, via: closeBoard };
})(typeof window !== 'undefined' ? window : globalThis);
