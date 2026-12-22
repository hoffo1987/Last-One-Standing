/* Last One Standing — le figure dei viaggi tra le sezioni (src/manifesto/06-viaggi.js, disegno in 06-viaggi.css).
 * I tempi li tiene src/mondo/80-viaggio.js: qui c'è solo che cosa si vede in primo piano, una figura per destinazione,
 * la stessa che il 3D fa dietro (schegge, lama, inchiostro, stella, retino, anello).
 *   0–110 ms    cenno: il primo pezzo della figura è già sullo schermo
 *   110–330 ms  la figura sbatte dentro, a cascata; a ~330 la parola prende il colpo (col timbro)
 *   330–760 ms  FERMO: la parola si legge (a 430 la pagina cambia sotto)
 *   760–1250 ms la figura se ne va accelerando, la parola per prima
 * REGIA
 *   cast     sei strisce inclinate con gli sguardi sbattono da sopra e da sotto; la lastra col nome le taglia; poi si aprono
 *            a ventaglio come una mano di carte e cadono. Le carte del cast vengono distribuite dal mazzo, una a una.
 *   arena    un filo bianco attraversa lo schermo, il taglio si spalanca in diagonale, il sigillo batte, la parola corre dentro;
 *            la pagina vecchia si divide lungo il taglio e la nuova si richiude dalle due parti.
 *   diretta  cinque pennellate attraversano a velocità diverse e si fermano; il cartello da regia cade e sbatte.
 *   esito    tre stelle esplodono dal centro girando in versi opposti; la parola enorme ci cade sopra; i pezzi nascono dal centro.
 *   trofei   cinque fasce nere col bordo a punti avanzano in diagonale da un angolo (solo transform), il retino di tinta cresce
 *            dall'angolo; poi il foglio si ribalta come una pagina d'album.
 *   home     l'anello a segmenti si chiude girando attorno al disco; il nome ci sbatte dentro su tre righe sfalsate e si riapre.
 *   esito alla prima vittoria (.winhero.fn-play): stella e parola chiudono entro 600 ms dal cambio pagina.
 * Il verso (v.dir): andando avanti tutto entra da destra ed esce a sinistra, tornando indietro il contrario (stelle e anelli
 * girano all'incontrario, la parola dell'esito sale invece di cadere, il retino parte dall'altro angolo).
 * In più: la botta della voce del menu al clic. Solo decorazione, tutto aria-hidden dentro .vg, che si toglie da sé. */
(function (G) {
  'use strict';
  const doc = G.document; if (!doc || !doc.documentElement || !doc.createElement) return;
  const root = doc.documentElement;
  const E = { out: 'cubic-bezier(.16,1,.3,1)', in: 'cubic-bezier(.7,0,.84,0)', kick: 'cubic-bezier(.34,1.56,.64,1)' };
  const FX = () => (G.LOS_ASSETS && G.LOS_ASSETS.fx) || (G.LOS_ART && G.LOS_ART.assets && G.LOS_ART.assets.fx) || {};
  const el = (cls, dove, tag) => { const e = doc.createElement(tag || 'i'); e.className = cls; dove.appendChild(e); return e; };
  const base = (strato, nome) => el('vx vx-' + nome, strato, 'div');
  const scritta = (dove, v, cls) => { const w = el('vw ' + (cls || ''), dove, 'div'); el('', w, 'b').textContent = v.parola; return w; };
  const url = (u) => 'url("' + u + '")';
  const tx = (n, u) => 'translateX(' + n + (u || 'vw') + ')';
  // un pezzo che entra con un colpo: parte da «da», passa un filo oltre («oltre») e si ferma
  const sbatte = (v, e, da, oltre, o) => v.gioca(e, [{ transform: da }, { transform: oltre, offset: 0.72 }, { transform: 'none' }], Object.assign({ easing: E.out }, o));
  let giro = 0;

  /* ---------- CONCORRENTI: le strisce con gli sguardi, a ventaglio ---------- */
  const cast = {
    entra(s, v) {
      const x = base(s, 'cast'), oc = Object.values(FX().occhi || {}), N = G.innerWidth < 700 ? 4 : 6, passo = 100 / N, st = []; giro++;
      for (let i = 0; i < N; i++) {
        const su = i % 2 === 0, c = el('vc-s ' + ((i >> 1) % 2 ? 'vc-basso' : 'vc-alto'), x), o = el('vc-o', c), k = v.dir > 0 ? N - 1 - i : i;
        c.style.left = (i * passo - passo * 0.34) + 'vw'; c.style.width = (passo * 1.62) + 'vw'; 
        if (oc.length) o.style.backgroundImage = url(oc[(i * 3 + giro) % oc.length]);
        sbatte(v, c, 'translateY(' + (su ? -114 : 114) + '%)', 'translateY(' + (su ? 2.4 : -2.4) + '%)', { duration: 240, delay: 40 + k * 34 });
        st.push({ c, k });
      }
      const w = scritta(x, v, 'vw-l');
      sbatte(v, w, tx(v.dir * 124, '%'), tx(-v.dir * 1.4, '%'), { duration: 220, delay: 190 });
      s._f = { st, w }; return true;
    },
    esce(s, v) {
      const f = s._f; if (!f) return; const N = f.st.length;
      v.gioca(f.w, [{ transform: 'none' }, { transform: tx(v.dir * 1.6, '%'), offset: 0.22 }, { transform: tx(-v.dir * 126, '%') }], { duration: 270, delay: 330, easing: E.in });
      f.st.forEach(({ c, k }, i) => { const a = (i - (N - 1) / 2) * 12; v.gioca(c, [{ transform: 'none', easing: E.out }, { transform: 'rotate(' + a + 'deg)', offset: 0.42, easing: E.in }, { transform: 'rotate(' + a * 1.5 + 'deg) translateY(' + (118 + Math.abs(a)) + '%)' }], { duration: 400, delay: 340 + k * 16 }); });
    },
    // le carte del cast vengono distribuite da un mazzo fuori schermo, dal lato del viaggio
    pezzo(p, i, v) {
      if (!p.classList || !p.classList.contains('tile')) return null;
      const r = p.getBoundingClientRect(), dx = (v.dir > 0 ? G.innerWidth * 1.08 : -G.innerWidth * 0.08) - (r.left + r.width / 2), dy = G.innerHeight * 1.12 - (r.top + r.height / 2), g = v.dir * (26 + (i % 5) * 9);
      return { kf: [{ transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + g + 'deg) scale(.7)' }, { transform: 'translate(' + (-dx * 0.012) + 'px,' + (-dy * 0.02) + 'px) rotate(' + (-g * 0.06) + 'deg) scale(1.03)', offset: 0.74 }, { transform: 'none' }], o: { duration: 400 } };
    },
  };

  /* ---------- ARENA: un taglio solo ---------- */
  const ANG = 11, lato = (p, v) => { // da che parte del taglio sta un pezzo, e la spinta perpendicolare al taglio
    const r = p.getBoundingClientRect(), a = -ANG * v.dir * Math.PI / 180, nx = -Math.sin(a), ny = Math.cos(a), d = (r.left + r.width / 2 - G.innerWidth / 2) * nx + (r.top + r.height / 2 - G.innerHeight / 2) * ny, sg = d >= 0 ? 1 : -1, D = G.innerHeight * 0.92;
    return 'translate(' + Math.round(nx * sg * D) + 'px,' + Math.round(ny * sg * D) + 'px)';
  };
  const arena = {
    entra(s, v) {
      const x = base(s, 'arena'), T = el('va-t', x, 'div'), C = el('va-c', T, 'div'), b1 = el('va-b va-b1', T), b2 = el('va-b va-b2', T), filo = el('va-filo', T), sig = el('va-sig', C), w = scritta(C, v, 'va-w');
      const S = FX().sigilli || {}, u = S[root.dataset.arena] || S[Object.keys(S)[0]]; if (u) sig.style.setProperty('--m', url(u)); else sig.remove();
      filo.style.transformOrigin = v.dir > 0 ? '100% 50%' : '0 50%';
      v.gioca(filo, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 120, delay: 20, easing: E.in });
      v.gioca(C, [{ clipPath: 'inset(50% 0)' }, { clipPath: 'inset(0 0)' }], { duration: 200, delay: 140, easing: E.out });
      sbatte(v, b1, 'translateY(23vh)', 'translateY(-1.6vh)', { duration: 250, delay: 140 }); sbatte(v, b2, 'translateY(-23vh)', 'translateY(1.6vh)', { duration: 250, delay: 140 });
      sbatte(v, w, tx(v.dir * 96), tx(-v.dir * 1.2), { duration: 210, delay: 180 });
      v.gioca(sig, [{ transform: 'scale(2.7) rotate(-26deg)', opacity: 0 }, { opacity: 1, offset: 0.16 }, { transform: 'scale(.93) rotate(-8deg)', opacity: 1, offset: 0.7 }, { transform: 'scale(1) rotate(-8deg)', opacity: 1 }], { duration: 200, delay: 205, easing: 'cubic-bezier(.5,0,.9,.4)' });
      s._f = { C, b1, b2, filo, w }; return true;
    },
    esce(s, v) {
      const f = s._f; if (!f) return;
      v.gioca(f.w, [{ transform: 'none' }, { transform: tx(v.dir * 1.4), offset: 0.22 }, { transform: tx(-v.dir * 112) }], { duration: 270, delay: 330, easing: E.in });
      v.gioca(f.C, [{ clipPath: 'inset(0 0)' }, { clipPath: 'inset(50% 0)' }], { duration: 190, delay: 500, easing: E.in });
      v.gioca(f.b1, [{ transform: 'none' }, { transform: 'translateY(23vh)' }], { duration: 190, delay: 500, easing: E.in }); v.gioca(f.b2, [{ transform: 'none' }, { transform: 'translateY(-23vh)' }], { duration: 190, delay: 500, easing: E.in });
      v.gioca(f.filo, [{ transform: 'scaleX(1)' }, { transform: tx(-v.dir * 104, '%') }], { duration: 150, delay: 680, easing: E.in });
    },
    via(p, i, v) { return { kf: [{ transform: 'none' }, { transform: lato(p, v) }], o: { duration: 250, delay: 70 + (i % 4) * 14 } }; },
    pezzo(p, i, v) { return { kf: [{ transform: lato(p, v) }, { transform: 'none' }], o: { duration: 430 } }; },
  };

  /* ---------- DIRETTA: l'inchiostro prende, il cartello sbatte ---------- */
  const DP = [[260, 40], [180, 110], [320, 0], [210, 150], [280, 80]], DU = [[240, 60], [180, 0], [300, 120], [200, 30], [260, 90]];
  const diretta = {
    entra(s, v) {
      const x = base(s, 'diretta'), P = FX().pennellate || [], pp = []; giro++;
      DP.forEach(([ms, at], i) => { const p = el('vd-p', x); p.style.setProperty('--i', i); if (P.length) p.style.setProperty('--m', url(P[(i + giro) % P.length])); if (i % 2) p.style.scale = '-1 1'; v.gioca(p, [{ transform: tx(v.dir * 128, '%') }, { transform: 'none' }], { duration: ms, delay: at + 20, easing: E.out }); pp.push(p); });
      const w = scritta(x, v, 'vd-w');
      sbatte(v, w, 'translateY(-96vh) rotate(' + v.dir * -15 + 'deg)', 'translateY(1.8vh) rotate(' + v.dir * 1.6 + 'deg)', { duration: 230, delay: 170 });
      s._f = { pp, w }; return true;
    },
    esce(s, v) {
      const f = s._f; if (!f) return;
      v.gioca(f.w, [{ transform: 'none' }, { transform: 'translate(' + v.dir * 1.4 + 'vw,-1.4vh) rotate(' + v.dir * 2.5 + 'deg)', offset: 0.24 }, { transform: 'translate(' + -v.dir * 124 + 'vw,9vh) rotate(' + v.dir * -11 + 'deg)' }], { duration: 290, delay: 330, easing: E.in });
      f.pp.forEach((p, i) => v.gioca(p, [{ transform: 'none' }, { transform: tx(-v.dir * 128, '%') }], { duration: DU[i][0], delay: 420 + DU[i][1], easing: E.in }));
    },
  };

  /* ---------- ESITO: la stella esplode ---------- */
  const stella = (n, dentro, storta) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n + storta, r = i % 2 ? 50 * dentro : 50 - (i % 4 ? 0 : 7); p.push((50 + Math.cos(a) * r).toFixed(1) + '% ' + (50 + Math.sin(a) * r).toFixed(1) + '%'); } return 'polygon(' + p.join(',') + ')'; };
  const SE = [[2.5, 46, 40], [1.24, -38, 90], [1.07, 32, 130]];
  const esito = {
    entra(s, v) {
      const x = base(s, 'esito'), ss = [];
      SE.forEach(([sc, g, at], i) => { const e = el('ve-s ve-s' + (i + 1), x); e.style.clipPath = stella(i ? 12 : 14, i === 2 ? 0.7 : 0.64, i === 1 ? Math.PI / 12 : 0); v.gioca(e, [{ transform: 'scale(0) rotate(' + -v.dir * g + 'deg)' }, { transform: 'scale(' + sc * 1.03 + ') rotate(' + v.dir * g * 0.1 + 'deg)', offset: 0.7 }, { transform: 'scale(' + sc + ') rotate(0deg)' }], { duration: 290, delay: at, easing: E.out }); ss.push(e); });
      const w = scritta(x, v, 've-w');
      sbatte(v, w, 'translateY(' + -v.dir * 118 + 'vh) scale(1.5) rotate(' + v.dir * -9 + 'deg)', 'translateY(' + v.dir * 2.2 + 'vh) scale(1.05,.93)', { duration: 220, delay: 195 });
      s._f = { ss, w }; return true;
    },
    esce(s, v) {
      const f = s._f; if (!f) return;
      // alla prima vittoria sotto c'è il buio con gli occhi del vincitore: stella e parola chiudono entro 600 ms dal cambio pagina
      const pv = !!doc.querySelector('.winhero.fn-play'), tw = pv ? 30 : 330, ts = pv ? 180 : 500, ps = pv ? 40 : 50, ds = pv ? 240 : 300;
      v.gioca(f.w, [{ transform: 'none' }, { transform: 'translateY(' + -v.dir * 3 + 'vh) scale(.97,1.05)', offset: 0.24 }, { transform: 'translateY(' + v.dir * 124 + 'vh) rotate(' + v.dir * 7 + 'deg)' }], { duration: pv ? 200 : 280, delay: tw, easing: E.in });
      f.ss.forEach((e, i) => { const [sc, g] = SE[i]; v.gioca(e, [{ transform: 'scale(' + sc + ') rotate(0deg)' }, { transform: 'scale(0) rotate(' + v.dir * g * 1.6 + 'deg)' }], { duration: ds, delay: ts - i * ps, easing: E.in }); });
    },
    // i pezzi dell'esito nascono dal centro, come schizzati dalla stella
    pezzo(p, i, v) {
      const r = p.getBoundingClientRect(), dx = (G.innerWidth / 2 - (r.left + r.width / 2)) * 0.9, dy = (G.innerHeight / 2 - (r.top + r.height / 2)) * 0.9;
      return { kf: [{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.08) rotate(' + v.dir * (i % 2 ? 24 : -18) + 'deg)' }, { transform: 'translate(' + (-dx * 0.03) + 'px,' + (-dy * 0.03) + 'px) scale(1.04)', offset: 0.72 }, { transform: 'none' }], o: { duration: 420 } };
    },
  };

  /* ---------- TROFEI: il retino avanza a fasce, la pagina si volta ----------
   * Cinque fasce nere col bordo a punti scorrono in diagonale dall'angolo, una dopo l'altra (solo transform: su un telefono
   * non pesa); dietro al fronte non resta niente della pagina vecchia. Poi il retino di tinta cresce dall'angolo. */
  const NB = 5;
  const trofei = {
    entra(s, v) {
      const x = base(s, 'trofei'), F = el('vt-f', x, 'div'), g = el('vt-g', F, 'div'); F.style.transformOrigin = (v.dir > 0 ? '0' : '100%') + ' 50%';
      for (let k = 0; k < NB; k++) { const b = el('vt-b', g); b.style.top = ((NB - 1 - k) * 20) + '%'; v.gioca(b, [{ transform: 'translateX(-100%)' }, { transform: 'none' }], { duration: 240, delay: 30 + k * 26, easing: 'cubic-bezier(.3,.5,.5,1)' }); }
      const t = el('vt-t', F); t.style.setProperty('--da', v.dir > 0 ? 'to top right' : 'to top left'); t.style.transformOrigin = (v.dir > 0 ? '0' : '100%') + ' 100%';
      v.gioca(t, [{ transform: 'scale(0)' }, { transform: 'scale(1.06)', offset: 0.7 }, { transform: 'none' }], { duration: 230, delay: 200, easing: E.out });
      const filo = el('vt-filo', F); filo.style[v.dir > 0 ? 'left' : 'right'] = '0';
      v.gioca(filo, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 160, delay: 230, easing: E.out });
      const w = scritta(F, v, 'vt-w');
      v.gioca(w, [{ transform: 'scale(2.2) rotate(' + v.dir * 5 + 'deg)', clipPath: 'inset(0 ' + (v.dir > 0 ? '0 0 100%' : '100% 0 0') + ')' }, { clipPath: 'inset(0 0 0 0)', offset: 0.5 }, { transform: 'scale(.96)', clipPath: 'inset(0 0 0 0)', offset: 0.74 }, { transform: 'none', clipPath: 'inset(0 0 0 0)' }], { duration: 210, delay: 180, easing: E.out });
      s._f = { F }; return true;
    },
    esce(s, v) {
      const f = s._f; if (!f) return;
      v.gioca(f.F, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(' + v.dir * 5 + 'deg)', offset: 0.2 }, { transform: 'rotateY(' + -v.dir * 97 + 'deg)' }], { duration: 440, delay: 330, easing: E.in });
    },
    pezzo(p, i, v) { return { kf: [{ transform: 'perspective(900px) rotateY(' + v.dir * 86 + 'deg) translateX(' + v.dir * 12 + 'vw)' }, { transform: 'perspective(900px) rotateY(' + -v.dir * 7 + 'deg) translateX(0)', offset: 0.72 }, { transform: 'perspective(900px) rotateY(0deg) translateX(0)' }], o: { duration: 430 } }; },
  };

  /* ---------- HOME: l'anello del marchio si chiude ----------
   * Il nome sta su tre righe sfalsate dentro al disco, come il marchio: ogni riga sbatte dal suo lato. */
  const home = {
    entra(s, v) {
      const x = base(s, 'home'), d = el('vh-d', x);
      x.insertAdjacentHTML('beforeend', '<svg class="vh-a vh-a1" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/></svg><svg class="vh-a vh-a2" viewBox="0 0 100 100"><circle cx="50" cy="50" r="49"/></svg>');
      const a1 = x.querySelector('.vh-a1'), a2 = x.querySelector('.vh-a2'), w = el('vw vh-w', x, 'div'), b = el('', w, 'b'), rr = [];
      String(v.parola || '').split(/\s+/).filter(Boolean).forEach((p, i) => { const r = el('vh-r', b, 'span'); r.textContent = p; rr.push(r); });
      v.gioca(a1, [{ transform: 'scale(3.7) rotate(' + v.dir * 150 + 'deg)' }, { transform: 'scale(.95) rotate(' + -v.dir * 7 + 'deg)', offset: 0.72 }, { transform: 'scale(1) rotate(0deg)' }], { duration: 290, delay: 30, easing: E.out });
      v.gioca(a2, [{ transform: 'scale(3.4) rotate(' + -v.dir * 170 + 'deg)' }, { transform: 'scale(.97) rotate(' + v.dir * 6 + 'deg)', offset: 0.72 }, { transform: 'scale(1) rotate(0deg)' }], { duration: 290, delay: 90, easing: E.out });
      v.gioca(d, [{ transform: 'scale(0)' }, { transform: 'scale(1.05)', offset: 0.72 }, { transform: 'scale(1)' }], { duration: 210, delay: 130, easing: E.out });
      rr.forEach((r, i) => { const k = (i % 2 ? -1 : 1) * v.dir; v.gioca(r, [{ transform: tx(k * 110) }, { transform: tx(-k * 1.2), offset: 0.72 }, { transform: 'none' }], { duration: 200, delay: 165 + i * 32, easing: E.out, composite: 'add' }); });
      s._f = { a1, a2, d, rr }; return true;
    },
    esce(s, v) {
      const f = s._f; if (!f) return;
      f.rr.forEach((r, i) => { const k = (i % 2 ? -1 : 1) * v.dir; v.gioca(r, [{ transform: 'none' }, { transform: tx(k * 1.4), offset: 0.22 }, { transform: tx(-k * 112) }], { duration: 260, delay: 330 + i * 22, easing: E.in, composite: 'add' }); });
      v.gioca(f.d, [{ transform: 'scale(1)' }, { transform: 'scale(0)' }], { duration: 190, delay: 470, easing: E.in });
      v.gioca(f.a2, [{ transform: 'scale(1) rotate(0deg)' }, { transform: 'scale(3.4) rotate(' + v.dir * 150 + 'deg)' }], { duration: 290, delay: 470, easing: E.in });
      v.gioca(f.a1, [{ transform: 'scale(1) rotate(0deg)' }, { transform: 'scale(3.7) rotate(' + -v.dir * 130 + 'deg)' }], { duration: 300, delay: 510, easing: E.in });
    },
  };

  G.LOS_VIAGGI = { cast, arena, diretta, esito, trofei, home };

  /* ---------- il menu della home: la voce prende la botta ----------
   * Al clic (o Invio) la voce si schiaccia e la bandiera dà un lampo di carta, 200 ms in tutto; il viaggio parte comunque subito. */
  const fermo = () => (G.LOS_ANIM && G.LOS_ANIM.reduced) || root.hasAttribute('data-reduced-motion');
  doc.addEventListener('click', (e) => {
    try {
      const v = e.target && e.target.closest && e.target.closest('.menu .voce'); if (!v || fermo() || typeof v.animate !== 'function') return;
      v.animate([{ transform: 'translateX(-.16em) scale(.9,.8)' }, { transform: 'translateX(.1em) scale(1.07,1.12)', offset: 0.46 }, { transform: 'none' }], { duration: 200, easing: E.out, composite: 'add' });
      v.animate([{ backgroundColor: '#f7f5f0', transform: 'scale(1.06,1.3) skewX(-9deg)' }, { backgroundColor: '#f7f5f0', transform: 'none', offset: 0.5 }, { transform: 'none' }], { duration: 170, pseudoElement: '::before', easing: E.out });
      const M = G.LOS_MONDO; if (M && M.attivo && M.effetti && M.effetti.scossa) M.effetti.scossa(0.3);
    } catch (x) { /* niente */ }
  }, true);
})(typeof window !== 'undefined' ? window : globalThis);
