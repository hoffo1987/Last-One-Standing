/* Last One Standing — le figure dei viaggi tra le sezioni (src/manifesto/06-viaggi.js, disegno in 06-viaggi.css).
 * I tempi li tiene src/mondo/80-viaggio.js; qui c'è che cosa passa in primo piano. Ogni figura è UNA massa che copre tutto lo
 * schermo, presa dal posto dove si arriva, e il nome della sezione che ci si STAMPA sopra in tre lastre: nero, tinta, carta
 * partono da tre lati, si schiantano fuori registro e dopo un istante scattano al loro posto.
 *   0–330 ms     la massa si chiude (le figure vanno a scatti, come un disegno animato)
 *   300–400 ms   le tre lastre del nome; 440 a registro; la pagina cambia sotto a 430
 *   440–800 ms   fermo: si legge
 *   800–1400 ms  la massa se ne va col suo gesto
 * REGIA
 *   cast     la veneziana della sala interrogatori: otto stecche si girano e chiudono la vista, dall'alto; si riaprono dall'altra parte
 *   arena    i frammenti dell'isola: sette pezzi enormi si incastrano da fuori; poi precipitano uno alla volta
 *   diretta  il conto alla rovescia: la lancetta spazza lo schermo, 3 2 1, in onda; poi la stessa lancetta lo cancella
 *   esito    la mano: cinque dita salgono e si chiudono sullo schermo; poi si aprono a ventaglio e scendono
 *   trofei   si spegne la luce: resta il cerchio della torcia, che scorre sul nome; poi si spalanca sulla sala
 *   home     la folla: le sagome arrivano dai due lati e fanno muro; poi cadono tutte, tranne una
 * I pezzi della pagina: chi va via si abbatte come un bersaglio (o segue la figura), chi arriva ha il gesto della sua sezione. */
(function (G) {
  'use strict';
  const doc = G.document; if (!doc || !doc.documentElement) return;
  const root = doc.documentElement, FUORI = 'cubic-bezier(.16,1,.3,1)', DENTRO = 'cubic-bezier(.7,0,.84,0)', NETTO = 'cubic-bezier(.2,.9,.25,1)';
  const el = (cls, dove, tag) => { const e = doc.createElement(tag || 'i'); e.className = cls; dove.appendChild(e); return e; };
  const palco = (s, nome) => el('vj vj-' + nome, s, 'div');
  const T = (x, y, r, k) => 'translate(' + x + ',' + y + ') rotate(' + (r || 0) + 'deg) scale(' + (k == null ? 1 : k) + ')';

  /* ---------- il nome in tre lastre ---------- */
  function stampa(x, v, quando, cls) {
    const w = el('vj-nome ' + (cls || ''), x, 'div'), testo = cls === 'vj-righe' ? String(v.parola || '').trim().replace(/\s+/g, '\n') : String(v.parola || ''), d = v.dir;
    const lastra = (c) => { const b = el(c, w, 'b'); b.textContent = testo; return b; }, nero = lastra('vj-n'), tinta = lastra('vj-t'), carta = lastra('vj-c');
    const cade = (b, da, fuori, ms, dopo) => v.gioca(b, [{ transform: da, easing: NETTO }, { transform: fuori, offset: 0.62, easing: 'steps(1, jump-end)' }, { transform: fuori, offset: 0.98 }, { transform: 'none' }], { duration: ms, delay: dopo });
    cade(nero, T('0', '-92vh', 0, 1.25), T('-.05em', '-.07em', -0.8), 200, quando); cade(tinta, T(-d * 118 + 'vw', '.1em', 0, 1), T('-.1em', '.08em', 0.6), 180, quando + 45); cade(carta, T(d * 118 + 'vw', '-.05em', 0, 1), T('.09em', '-.06em', 0), 160, quando + 85);
    return { w, via(ritardo) { [carta, tinta, nero].forEach((b, i) => v.gioca(b, [{ transform: 'none', easing: DENTRO }, { transform: [T(-d * 122 + 'vw', '0'), T(d * 122 + 'vw', '0'), T('0', '110vh', -4)][i] }], { duration: 230, delay: ritardo + i * 34 })); } };
  }
  const scossa = (f) => { try { const M = G.LOS_MONDO; if (M && M.attivo) M.effetti.scossa(f); } catch (e) { /* niente */ } };

  /* ---------- concorrenti: la veneziana ---------- */
  const cast = {
    entra(s, v) {
      const x = palco(s, 'cast'), g = el('vj-tenda', x, 'div'), st = []; for (let i = 0; i < 8; i++) { const e = el('vj-stecca', g); e.style.setProperty('--i', i); st.push(e); }
      st.forEach((e, i) => v.gioca(e, [{ transform: 'scaleY(0) skewX(-14deg)' }, { transform: 'scaleY(1.12) skewX(2deg)', offset: 0.75 }, { transform: 'none' }], { duration: 190, delay: 20 + i * 18, easing: 'steps(5, jump-end)' }));
      s._t = { st, n: stampa(x, v, 250) }; return true;
    },
    esce(s, v) { const f = s._t; f.n.via(360); f.st.forEach((e, i) => { e.style.transformOrigin = '50% 100%'; v.gioca(e, [{ transform: 'none' }, { transform: 'scaleY(.86) skewX(3deg)', offset: 0.2 }, { transform: 'scaleY(0) skewX(12deg)' }], { duration: 260, delay: 470 + i * 34, easing: 'steps(6, jump-end)' }); }); },
    pezzo: (e, i, v) => ({ kf: [{ transform: 'translateX(' + v.dir * 9 + 'vw) scaleY(.03)', easing: FUORI }, { transform: 'translateX(-6px) scaleY(1.06)', offset: 0.7 }, { transform: 'none' }], o: { duration: 300, delay: 380 + Math.min(i * 26, 420) } }),
  };

  /* ---------- arena: i frammenti ----------
   * Sette pezzi che combaciano: [punti in %, centro, tono]. Ognuno arriva dal lato del suo centro. */
  const PEZZI = [
    ['-4% -4%, 41% -4%, 33% 34%, 19% 41%, -4% 29%', [16, 12], 'n'], ['41% -4%, 104% -4%, 104% 17%, 66% 38%, 33% 34%', [70, 10], 't'], ['-4% 29%, 19% 41%, 27% 73%, -4% 82%', [8, 56], 't'],
    ['19% 41%, 33% 34%, 66% 38%, 74% 66%, 51% 80%, 27% 73%', [46, 55], 'n'], ['104% 17%, 104% 63%, 74% 66%, 66% 38%', [90, 44], 'n'], ['-4% 82%, 27% 73%, 51% 80%, 44% 104%, -4% 104%', [22, 92], 'n'], ['51% 80%, 74% 66%, 104% 63%, 104% 104%, 44% 104%', [80, 88], 's'],
  ];
  const arena = {
    entra(s, v) {
      const x = palco(s, 'arena'), pz = PEZZI.map(([p, c, t]) => { const e = el('vj-pezzo vj-' + t + 'f', x), i = el('', e); e.style.transformOrigin = c[0] + '% ' + c[1] + '%'; e.style.clipPath = 'polygon(' + p + ')'; i.style.clipPath = 'polygon(' + p + ')'; i.style.transformOrigin = c[0] + '% ' + c[1] + '%'; return e; });
      const ordine = [0, 6, 1, 5, 4, 2, 3]; ordine.forEach((q, i) => { const c = PEZZI[q][1], a = c[0] - 50, b = c[1] - 50, l = Math.hypot(a, b) || 1, centro = q === 3; v.gioca(pz[q], [{ transform: centro ? 'scale(2.6) rotate(' + v.dir * 24 + 'deg)' : T((a / l) * 90 + 'vw', (b / l) * 100 + 'vh', (q % 2 ? 1 : -1) * 32, 1.2) }, { transform: T((-a / l) * 0.9 + 'vw', (-b / l) * 0.9 + 'vh', 0, 1), offset: 0.7 }, { transform: 'none' }], { duration: centro ? 170 : 210, delay: 10 + i * 24, easing: FUORI }); });
      scossa(0.3); s._t = { pz, n: stampa(x, v, 262) }; return true;
    },
    esce(s, v) { const f = s._t; f.n.via(330); [2, 4, 0, 5, 1, 6, 3].forEach((q, i) => v.gioca(f.pz[q], [{ transform: 'none' }, { transform: T((q % 2 ? 3 : -3) + 'px', '5px', q % 2 ? 0.7 : -0.7), offset: 0.22, easing: DENTRO }, { transform: T((q % 2 ? 4 : -5) + 'vw', '128vh', (q % 2 ? 1 : -1) * (16 + i * 3), 0.92) }], { duration: 370, delay: 350 + i * 38 })); },
    pezzo: (e, i) => ({ kf: [{ transform: 'translateY(70vh) rotate(' + (i % 2 ? 9 : -7) + 'deg)', easing: FUORI }, { transform: 'translateY(-9px) rotate(' + (i % 2 ? -0.6 : 0.6) + 'deg)', offset: 0.72 }, { transform: 'none' }], o: { duration: 420, delay: 340 + Math.min(i * 30, 460) } }),
  };

  /* ---------- diretta: il conto alla rovescia ---------- */
  const diretta = {
    entra(s, v) {
      const x = palco(s, 'diretta'), lancetta = el('vj-giro', x); el('vj-mirino', x); const n = el('vj-cifra', x, 'b'); n.innerHTML = '<span>3</span><span>2</span><span>1</span>';
      v.gioca(lancetta, [{ '--vj-g': '0deg' }, { '--vj-g': '392deg' }], { duration: 330, easing: 'steps(12, jump-end)' });
      [...n.children].forEach((c, i) => v.gioca(c, [{ transform: 'scale(1.7)', opacity: 1, easing: FUORI }, { transform: 'scale(1)', opacity: 1, offset: 0.92, easing: 'steps(1, jump-end)' }, { transform: 'scale(1)', opacity: 0 }], { duration: 104, delay: i * 104, fill: 'none' }));
      s._t = { x, n: stampa(x, v, 292) }; return true;
    },
    esce(s, v) { const f = s._t; f.n.via(400); f.x.classList.add('vj-svela'); v.gioca(f.x, [{ '--vj-v': '0deg' }, { '--vj-v': '360deg' }], { duration: 430, delay: 500, easing: 'steps(15, jump-end)' }); },
    pezzo: (e, i, v) => ({ kf: [{ transform: 'translateY(' + (i % 2 ? 46 : -46) + 'px) scaleY(.1)', easing: 'steps(4, jump-end)' }, { transform: 'translateY(' + (i % 2 ? -7 : 7) + 'px)', offset: 0.66, easing: FUORI }, { transform: 'none' }], o: { duration: 280, delay: 420 + Math.min(i * 30, 420) } }),
  };

  /* ---------- esito: la mano ----------
   * Cinque dita, ognuna col suo spessore; il pollice arriva per ultimo e chiude.
   * Le quattro lunghe si muovono sempre insieme, all'andata e al ritorno: da solo un dito alzato direbbe un'altra cosa. */
  const DITA = [[-9, 27, 9, 122], [13, 25, 0, 108], [34, 26, -2, 112], [56, 25, 1, 104], [76, 34, 24, 220]];
  const esito = {
    entra(s, v) {
      const x = palco(s, 'esito'), fondo = el('vj-palmo', x), dd = DITA.map(([l, w, su], i) => { const e = el('vj-dito', x); e.style.cssText = 'left:' + l + 'vw;width:' + w + 'vw;top:' + su + 'vh;--i:' + i; el('vj-unghia', e); return e; });
      v.gioca(fondo, [{ transform: 'translateY(104%)' }, { transform: 'none' }], { duration: 250, delay: 40, easing: FUORI });
      dd.forEach((e, i) => v.gioca(e, [{ transform: 'translateY(118vh) rotate(' + (i - 2) * 6 + 'deg)' }, { transform: 'translateY(-3vh)', offset: 0.7 }, { transform: 'none' }], { duration: 250, delay: DITA[i][3] - 100, easing: 'steps(6, jump-end)' }));
      s._t = { fondo, dd, n: stampa(x, v, 300, 'vj-grande') }; return true;
    },
    // la prima volta il buio è della cerimonia: si chiude prima
    esce(s, v) {
      const f = s._t, svelto = !!doc.querySelector('.winhero.fn-play'), t = svelto ? 90 : 400, k = svelto ? 0.7 : 1; f.n.via(t);
      f.dd.forEach((e, i) => v.gioca(e, [{ transform: 'none' }, { transform: 'translate(' + (i - 2) * 1.6 + 'vw,' + (i === 2 ? 3 : -2) + 'vh)', offset: 0.3, easing: DENTRO }, { transform: 'translate(' + (i - 2) * 2.4 + 'vw,' + (i === 4 ? 134 : 126) + 'vh)' }], { duration: 430 * k, delay: t + 50, easing: FUORI }));
      v.gioca(f.fondo, [{ transform: 'none' }, { transform: 'translateY(106%)' }], { duration: 300 * k, delay: t + 90, easing: DENTRO });
    },
    pezzo: (e, i) => ({ kf: [{ transform: 'translateY(78vh)', easing: FUORI }, { transform: 'translateY(-14px)', offset: 0.68 }, { transform: 'none' }], o: { duration: 430, delay: 340 + Math.min(i * 34, 440) } }),
  };

  /* ---------- trofei: la torcia ---------- */
  const trofei = {
    entra(s, v) {
      const x = palco(s, 'trofei'), buio = el('vj-buio', x), l = el('vj-luce', x), d = v.dir, n = el('vj-nome vj-spento', x, 'div'), a = el('vj-n', n, 'b'), m = el('vj-nome vj-acceso', x, 'div'), b = el('vj-c', m, 'b'); a.textContent = b.textContent = String(v.parola || '');
      const qui = (px, py, q, o) => ({ '--vj-x': px, '--vj-y': py, '--vj-r': q + 'vmax', offset: o });
      v.gioca(buio, [{ '--vj-r': '62vmax' }, { '--vj-r': '0vmax' }], { duration: 170, delay: 10 }); v.gioca(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 40, delay: 170, easing: 'steps(1, jump-start)' });
      [l, m].forEach((e) => v.gioca(e, [qui(50 - d * 48 + '%', '78%', 0, 0), qui(50 - d * 34 + '%', '58%', 13, 0.2), qui(50 + d * 20 + '%', '42%', 15, 0.62), qui('50%', '50%', 31, 1)], { duration: 430, delay: 180, easing: 'cubic-bezier(.3,0,.2,1)' }));
      s._t = { buio, l, m, n }; return true;
    },
    esce(s, v) {
      const f = s._t; f.n.remove(); // la luce si stringe di colpo e al suo posto si spalanca la sala
      [f.l, f.m].forEach((e) => v.gioca(e, [{ '--vj-r': '31vmax', '--vj-x': '50%', '--vj-y': '50%', opacity: 1, easing: DENTRO }, { '--vj-r': '7vmax', '--vj-x': '50%', '--vj-y': '50%', opacity: 1, offset: 0.98, easing: 'steps(1, jump-end)' }, { '--vj-r': '7vmax', '--vj-x': '50%', '--vj-y': '50%', opacity: 0 }], { duration: 190, delay: 400 }));
      v.gioca(f.buio, [{ '--vj-r': '7vmax' }, { '--vj-r': '9vmax', offset: 0.16, easing: 'cubic-bezier(.6,0,.3,1)' }, { '--vj-r': '64vmax' }], { duration: 400, delay: 585, fill: 'forwards' });
    },
    pezzo: (e, i, v) => ({ kf: [{ transform: 'perspective(1100px) translateX(' + v.dir * 7 + 'vw) rotateY(' + v.dir * 86 + 'deg)', easing: FUORI }, { transform: 'perspective(1100px) rotateY(' + -v.dir * 7 + 'deg)', offset: 0.7 }, { transform: 'perspective(1100px) rotateY(0deg)' }], o: { duration: 400, delay: 470 + Math.min(i * 30, 400) } }),
  };

  /* ---------- home: la folla ----------
   * Sagome intere in un riquadro 100 × 260, larghe e basse di spalla: in piedi, a braccia conserte, col cappuccio, mani sui fianchi, di profilo. */
  const GENTE = [
    'M50 4 62 9 66 24 60 38 57 44 80 54 88 92 90 138 80 140 76 104 73 90 72 140 76 196 74 250 84 258 58 258 56 200 50 154 44 200 42 258 16 258 26 250 24 196 28 140 27 90 24 104 20 140 10 138 12 92 20 54 43 44 40 38 34 24 38 9Z',
    'M52 2 66 8 70 24 64 40 60 45 84 56 92 84 84 104 74 106 72 142 78 200 76 250 88 258 60 258 56 198 50 158 44 198 40 258 12 258 24 250 22 200 28 142 26 106 16 104 8 84 16 56 40 45 36 40 30 24 38 8Z',
    'M50 0 70 14 76 38 72 50 90 64 94 110 88 150 80 148 80 176 76 214 78 250 86 258 58 258 54 214 50 186 46 214 42 258 14 258 22 250 24 214 20 176 20 148 12 150 6 110 10 64 28 50 24 38 30 14Z',
    'M48 6 60 8 66 22 62 38 58 44 78 52 98 82 80 112 74 108 86 84 72 74 72 138 80 196 80 250 90 258 62 258 58 196 48 156 40 200 34 258 6 258 18 250 22 196 28 138 28 74 14 84 26 108 20 112 2 82 22 52 42 44 38 38 34 22 38 10Z',
    'M56 4 68 14 68 28 60 42 58 50 72 64 76 100 74 142 70 196 78 248 90 258 60 258 52 200 50 160 42 204 30 258 6 258 16 248 28 196 30 142 28 96 32 62 44 50 40 40 38 20 44 8Z',
  ];
  const sagoma = (i, tono) => '<svg class="vj-gente vj-' + tono + 'g" viewBox="0 0 100 260" preserveAspectRatio="xMidYMax meet"><path d="' + GENTE[i % GENTE.length] + '"/></svg>';
  const home = {
    entra(s, v) {
      const x = palco(s, 'home'), fondo = el('vj-fondo', x), stretto = G.innerHeight > G.innerWidth, N = stretto ? 5 : 9, gg = [];
      for (const fila of [0, 1]) for (let i = 0; i < N + fila; i++) { const g = el('vj-uno', x), k = N + fila - 1; g.innerHTML = sagoma(i * 2 + fila * 3, fila ? 'n' : 's'); const c = (i / k) * 100; g.style.cssText = '--c:' + c + 'vw;--a:' + ((fila ? 88 : 104) + ((i * 7) % 5) * 3) + 'vh;--s:' + ((i + fila) % 2 ? -1 : 1); g.c = c; g.fila = fila; gg.push(g); }
      v.gioca(fondo, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 210, delay: 30, easing: FUORI });
      gg.forEach((g, i) => { const lato = g.c < 50 ? -1 : 1; v.gioca(g, [{ transform: 'translateX(' + lato * 78 + 'vw)' }, { transform: 'translateX(' + -lato * 0.8 + 'vw)', offset: 0.8 }, { transform: 'none' }], { duration: 230, delay: 20 + Math.abs(g.c - 50) * 0.9 + g.fila * 40, easing: 'steps(6, jump-end)' }); });
      s._t = { fondo, gg, n: stampa(x, v, 288, 'vj-righe') }; return true;
    },
    esce(s, v) {
      const f = s._t, ultimo = f.gg.filter((g) => g.fila).reduce((a, b) => (Math.abs(b.c - 58) < Math.abs(a.c - 58) ? b : a)); f.n.via(330);
      v.gioca(f.fondo, [{ transform: 'none' }, { transform: 'scaleY(0)' }], { duration: 220, delay: 470, easing: DENTRO });
      f.gg.forEach((g) => {
        const d = g.c < 50 ? -1 : 1, giu = (y, r) => 'translateY(' + y + 'vh) rotate(' + r + 'deg)';
        if (g === ultimo) { v.gioca(g, [{ transform: 'none' }, { transform: giu(-2, 0), offset: 0.2, easing: DENTRO }, { transform: giu(122, 0) }], { duration: 300, delay: 670 }); return; }
        v.gioca(g, [{ transform: 'none' }, { transform: giu(0, -d * 2), offset: 0.16, easing: DENTRO }, { transform: giu(2, d * 82), offset: 0.7 }, { transform: giu(46, d * 90) }], { duration: 370, delay: 380 + Math.abs(((g.c * 7) % 100) - 40) * 3 });
      });
    },
    pezzo: (e, i) => ({ kf: [{ transform: 'perspective(900px) translateY(12vh) rotateX(-88deg)', easing: FUORI }, { transform: 'perspective(900px) rotateX(9deg)', offset: 0.68 }, { transform: 'perspective(900px) rotateX(0deg)' }], o: { duration: 380, delay: 400 + Math.min(i * 34, 420) } }),
  };

  // chi va via si abbatte in avanti, come un bersaglio colpito
  const via = (e, i, v) => ({ kf: [{ transform: 'perspective(900px) rotateX(0deg)' }, { transform: 'perspective(900px) rotateX(' + (i % 2 ? 9 : 7) + 'deg)', offset: 0.24, easing: DENTRO }, { transform: 'perspective(900px) translate(' + -v.dir * 3 + 'vw,26vh) rotateX(-90deg)' }], o: { duration: 230, delay: Math.min(i * 11, 120) } });
  [cast, arena, diretta, esito, trofei, home].forEach((f) => { f.via = via; });
  G.LOS_VIAGGI = { cast, arena, diretta, esito, trofei, home };

  /* ---------- il menu della home: la voce premuta ----------
   * Le tre lastre della voce si separano di colpo e tornano a registro, 210 ms; il viaggio parte comunque subito. */
  const fermo = () => (G.LOS_ANIM && G.LOS_ANIM.reduced) || root.hasAttribute('data-reduced-motion');
  doc.addEventListener('click', (e) => {
    try {
      const v = e.target && e.target.closest && e.target.closest('.menu .voce'); if (!v || fermo() || typeof v.animate !== 'function') return;
      const passi = (a, b) => [{ transform: a, easing: 'steps(1, jump-end)' }, { transform: b, offset: 0.4, easing: FUORI }, { transform: 'none' }];
      v.animate(passi('translate(.2em,-.05em)', 'translate(-.09em,.05em)'), { duration: 210, composite: 'add' }); ['::before', '::after'].forEach((p, i) => v.animate(passi(i ? 'translate(.5em,.34em)' : 'translate(-.46em,-.2em)', i ? 'translate(.22em,.16em)' : 'translate(-.2em,-.08em)'), { duration: 210, pseudoElement: p, composite: 'add' }));
      scossa(0.35);
    } catch (x) { /* niente */ }
  }, true);
})(typeof window !== 'undefined' ? window : globalThis);
