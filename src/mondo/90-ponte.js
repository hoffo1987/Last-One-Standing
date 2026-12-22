/* Last One Standing — il ponte tra la pagina e il mondo 3D (src/mondo/90-ponte.js).
 * La pagina (ui.js) racconta che cosa succede chiamando window.LOS_PONTE; qui si decide che cosa si vede nella scena.
 * La pagina non sa niente di 3D e la scena non sa niente della pagina: se il 3D manca o è spento, le chiamate non fanno
 * nulla e il sito funziona lo stesso, con le illustrazioni al posto del mondo.
 *
 *   vista(v, { arena, vuota })   è cambiata la sezione                    menu(posa)       voce scelta nel menu della home
 *   arena(id) · zona(i|null)     scelta nella pagina dell'arena           lumi(vivi, tot)  la partita dimostrativa della home
 *   cast(lista, scelto) · scelto(id)                                      trofei(lista) · trofeo(id)
 *   fase(SIM, i, { avanti, nuova, ritardo, tempo, morbida }) · evento(ev|null, { rifai })   la diretta
 *   esito({ vincitori, caduti, prima })
 * Ogni sezione ha un elemento [data-finestra]: è il pezzo di schermo che l'impaginazione lascia al mondo. */
(function (G) {
  'use strict';
  const doc = G.document; if (!doc) return;
  const M = G.LOS_MONDO, root = doc.documentElement, P = (G.LOS_PONTE = {});
  if (!M || !M.T) { root.classList.add('senza-mondo'); return; }
  const { E, clamp, lerp } = M, TG = G.LOS_TARGHE, $ = (s) => doc.querySelector(s), $$ = (s) => [...doc.querySelectorAll(s)];

  // quello che la pagina ha detto per ultimo: serve a rimettere tutto in scena se il 3D si spegne e si riaccende
  const st = { vista: 'home', arena: 'classico', vuota: false, zona: null, sim: null, fase: 0, o: {}, cast: [], scelto: null, lumi: [24, 24], posa: 'base', giu: null, esito: null, trofei: [], trofeo: null };
  const luogoDi = (v, arena) => (v === 'cast' ? 'schieramento' : v === 'arena' || v === 'diretta' ? M.arenaPronta(arena || st.arena) : v === 'esito' ? 'podio' : v === 'trofei' ? 'sala' : 'isola');
  const tinta = () => parseFloat(root.style.getPropertyValue('--h') || getComputedStyle(root).getPropertyValue('--h')) || 38;
  const qui = (nome) => (M.qui && M.qui.nome === nome ? M.qui : null);
  const vivo = (nome) => { const L = qui(nome); return L ? L.vivo : null; };
  // con che posa si arriva in una sezione
  const posaDi = (v) => (v === 'home' ? st.posa : 'base');
  P.meta = (v, arena) => ({ nome: luogoDi(v, arena), posa: posaDi(v) });
  P.stato = st;

  /* ---------- la finestra libera ---------- */
  const visibile = (e) => e.getClientRects().length && e.offsetWidth > 40 && e.offsetHeight > 40;
  function finestra(subito) {
    if ((st.vista === 'home' || st.vista === 'esito') && st.giu) { M.finestra(null, subito); return; }
    M.finestra($$('#v-' + st.vista + ' [data-finestra]').find(visibile) || null, subito);
  }

  /* ================= cambio di sezione ================= */
  P.vista = (v, d) => {
    d = d || {}; const era = st.vista; st.vista = v; if (d.arena) st.arena = d.arena; st.vuota = !!d.vuota; st.zona = null; st.giu = null;
    if (!M.attivo) return;
    const primo = !M.qui, nome = luogoDi(v), L = M.costruisci(nome); if (!L) return;
    L.tinta = tinta();
    if (M.qui !== L) M.vai(nome, { subito: primo, posa: posaDi(v) });
    L.camera.deriva = v === 'arena' ? 3.4 : v === 'home' ? 1.6 : 1; mano.t.az = mano.t.el = 0;
    if (v === 'arena' || (v === 'diretta' && st.vuota)) vuotaArena(L);
    if (v !== 'diretta') TG.scrivi(null);
    // chi esce dalla diretta non si porta dietro i colpi che dovevano ancora partire
    if (era === 'diretta' && v !== 'diretta') { inAttesa(null); Object.values(M.luoghi).forEach((A) => { if (A.regia && A.regia.sim) A.regia.lascia(); }); }
    // la pagina si disegna subito dopo questa chiamata: la finestra si misura a disegno finito
    Promise.resolve().then(() => finestra(primo || era === v));
    osserva();
  };
  // l'arena com'è quando la si sceglie: nessuna pedina, l'ora del tema, il cielo pulito
  function vuotaArena(L) { if (L.regia) L.regia.smonta(); if (L.arena) { L.arena.accendi(-1); L.arena.ora(M.scuro() ? 1 : 0, 0); } if (M.qui === L) M.posa('base', { ms: 900 }); }

  /* ================= home ================= */
  P.menu = (posa, zitta) => {
    st.posa = posa || 'base'; const L = qui('isola'); if (!L || st.vista !== 'home' || st.giu) return;
    if (zitta) L.camera.metti(L.pose[st.posa] || L.pose.base); else M.posa(L.pose[st.posa] ? st.posa : 'base', { ms: 860, ease: E.out });
  };
  P.lumi = (n, tot) => { st.lumi = [n, tot]; const v = vivo('isola'); if (v && v.lumi) v.lumi(n, tot); };
  // scendendo nella pagina la camera gira attorno all'isola, una posa per capitolo
  let occhio = null;
  function osserva() {
    if (occhio) { occhio.disconnect(); occhio = null; } if (st.vista !== 'home' || typeof IntersectionObserver === 'undefined') return;
    occhio = new IntersectionObserver((l) => l.forEach((x) => {
      if (!x.isIntersecting || st.vista !== 'home') return; const giu = x.target.dataset.posa || null; if (giu === st.giu) return; st.giu = giu; finestra(false);
      const L = qui('isola'); if (L) M.posa(L.pose[giu || st.posa] ? giu || st.posa : 'base', { ms: 1500 });
    }), { rootMargin: '-50% 0px -50% 0px' });
    $$('#homeApre, .hm-corpo > [data-posa]').forEach((e) => occhio.observe(e));
  }

  /* ================= concorrenti ================= */
  P.cast = (lista, scelto) => { st.cast = lista.slice(); st.scelto = scelto; const v = vivo('schieramento'); if (!v || st.vista !== 'cast') return; v.elenco(st.cast, {}); if (v.scegli) v.scegli(scelto, {}); };
  P.scelto = (id) => { st.scelto = id; const v = vivo('schieramento'); if (v) { v.scegli(id); v.sobbalza(id); } };

  /* ================= arena ================= */
  const PASSI = ['lama', 'schegge', 'retino', 'stella', 'inchiostro']; let giro = 0;
  P.arena = (id) => {
    const l = Object.keys(M.arene), dir = l.indexOf(id) >= l.indexOf(st.arena) ? 1 : -1; st.arena = id; st.zona = null; if (!M.attivo || st.vista !== 'arena') return;
    const nome = luogoDi('arena'), L = M.costruisci(nome); if (!L) return; L.tinta = tinta(); L.camera.deriva = 3.4; mano.t.az = mano.t.el = 0; vuotaArena(L);
    M.vai(nome, { tipo: PASSI[giro++ % PASSI.length], dir, ms: 1000, posa: 'base', centro: puntato() });
  };
  P.zona = (i) => {
    st.zona = i; const L = M.qui; if (!L || !L.arena) return; mano.t.az = mano.t.el = 0;
    if (st.vista === 'diretta' && L.regia && L.regia.sim) { parti(); L.regia.zona(i); return; }
    L.arena.accendi(i == null ? -1 : i); L.camera.deriva = i == null ? 3.4 : 1.4; L.camera.vola(i == null ? L.pose.base : L.arena.inquadra(i), { ms: 1050, arco: 0.12 });
  };

  /* ================= diretta ================= */
  // la fase che aspetta la fine del cartello: chi si mette a leggere o tocca una zona non la perde, la fa solo partire prima
  let attesa = null; const inAttesa = (fai, ms) => { if (attesa) clearTimeout(attesa.t); attesa = fai ? { fai, t: setTimeout(parti, ms) } : null; };
  function parti() { const a = attesa; if (!a) return; inAttesa(null); a.fai(); }
  P.fase = (SIM, i, o) => {
    o = o || {}; const nuova = !!o.nuova; if (st.sim !== SIM || st.fase !== i) st.zona = null; st.sim = SIM; st.fase = i; st.o = { morbida: o.morbida, tempo: o.tempo }; st.arena = SIM.theme;
    if (!M.attivo || st.vista !== 'diretta') return false;
    inAttesa(null); const nome = luogoDi('diretta', SIM.theme), L = M.costruisci(nome); if (!L) return false;
    if (M.qui !== L) { L.tinta = tinta(); M.vai(nome, { tipo: 'lama', ms: 900 }); }
    const R = M.regia(L); mano.t.az = mano.t.el = 0; TG.scrivi(SIM, toccaZona);
    // chi guarda una zona mentre le pedine cadono la lascia quando parte il racconto
    if (nuova) { R.apre(SIM, st.o); R.dopo(2290, () => { if (st.zona == null) return; st.zona = null; doc.dispatchEvent(new CustomEvent('los:zona', { detail: { zona: null } })); }); }
    else if (o.avanti) { const fai = () => R.avanza(SIM, i, st.o); if (o.ritardo && !M.ridotto) inAttesa(fai, o.ritardo); else fai(); }
    else if (R.sim === SIM && R.fase === i) return false; // si è ridisegnato solo il testo
    else R.metti(SIM, i, st.o);
    TG.conta(SIM, i); if (i >= SIM.phases.length - 3) quando(() => { if (!M.inViaggio) pronto('podio'); }); return true; // la fine è vicina: il podio si costruisce adesso, non durante il viaggio
  };
  P.evento = (ev, o) => { const L = M.qui; if (!M.attivo || st.vista !== 'diretta' || !L || !L.regia || !L.regia.sim) return false; st.zona = null; parti(); if (ev) L.regia.guarda(ev, o); else L.regia.campo(1200); return true; };

  // i nomi delle zone (85-targhe.js) seguono la camera
  const toccaZona = (i) => { const v = st.zona === i ? null : i; P.zona(v); doc.dispatchEvent(new CustomEvent('los:zona', { detail: { zona: v } })); };
  function seguiTarghe() {
    const L = M.qui; if (!TG.lista.length || !L || !L.arena || st.vista !== 'diretta') return;
    const sola = L.regia && L.regia.su != null ? L.regia.su : null, ph = st.sim && st.sim.phases[st.fase], cielo = ph && ph.kind === 'fallen';
    TG.posa(TG.lista.map((_, i) => { const a = L.arena.ancora(i), q = M.proietta(a[0], a[1], a[2], L); return { x: q.x, y: q.y, ok: !cielo && !L.arena.chiuse.has(i) && (sola == null || sola === i) && q.davanti }; }), M.misure().fin);
  }

  /* ================= esito ================= */
  let festaT = 0;
  P.esito = (d) => {
    st.esito = d; if (!M.attivo || st.vista !== 'esito') return; const L = qui('podio') || (M.vai('podio', { subito: true }), M.qui), v = L.vivo, prima = d.prima && !M.ridotto; clearTimeout(festaT);
    v.caduti(d.caduti || []); v.vincitori(d.vincitori || [], { subito: !prima, ancora: prima });
    st.giu = null; const eroe = posaEroe(L);
    if (prima && (d.vincitori || []).length) { L.camera.metti(L.pose.basso || L.pose.base); M.posa(eroe, { ms: 2600, ease: E.out }); festaT = setTimeout(() => { v.festa(true); M.effetti.scossa(0.8); }, 620); } else { v.festa(!!(d.vincitori || []).length); if (d.prima || !L.camera.volo) M.posa(eroe, { ms: 700 }); }
    Promise.resolve().then(() => { finestra(false); scendi(); });
  };
  // chi ha vinto si guarda da vicino: la posa la dà la scena, oppure è quella di base con la camera più avanti
  const posaEroe = (L) => {
    const e = L.pose.eroe || (L.pose.eroe = Object.assign({}, L.pose.base, { r: L.pose.base.r * 0.76 })), n = ((st.esito && st.esito.vincitori) || []).length;
    if (n < 2 || G.innerWidth > 760) return e; // sul telefono ci devono stare tutti: in due si guarda in mezzo ai primi due gradini, in tre o più da un po' più lontano
    return Object.assign({}, e, n === 2 ? { o: [-3.7, e.o[1] - 0.4, e.o[2]] } : { r: e.r * 1.16 });
  };
  // scendendo tra i capitoli la camera gira attorno al piedistallo, avanti e indietro, seguendo la pagina
  function scendi() {
    if (st.vista !== 'esito' || !M.attivo) return; const L = qui('podio'); if (!L) return; const H = G.innerHeight, y = G.scrollY, tot = Math.max(H, doc.documentElement.scrollHeight - H * 1.6), giu = y > H * 0.6 ? 'giu' : null;
    if (giu !== st.giu) { st.giu = giu; finestra(false); mano.t.az = mano.t.el = 0; M.posa(giu ? L.pose.larga || L.pose.base : posaEroe(L), { ms: 1300 }); }
    if (giu && !M.ridotto) { const k = (y - H * 0.6) / tot; mano.t.az = Math.sin(k * Math.PI * 5) * 0.66; mano.t.el = Math.sin(k * Math.PI * 3) * 0.1; M.sporca(); }
  }
  G.addEventListener('scroll', scendi, { passive: true });

  /* ================= le fotografie per locandina e cartoline =================
   * scena: 'podio' (chi ha vinto sul piedistallo), 'arena' (l'arena dell'ultima partita, com'è rimasta alla fine) o 'sala'
   * (un trofeo sul piedistallo: o.trofeo è il suo id).
   * Restituisce una tela 2D della misura chiesta, o niente se il 3D è spento: chi disegna ha sempre una riserva. */
  P.ritratto = async (o) => {
    if (!M.attivo) return null; const sala = o.scena === 'sala', podio = !sala && o.scena !== 'arena', nome = sala ? 'sala' : podio ? 'podio' : luogoDi('diretta', o.arena || (st.sim && st.sim.theme)); if (podio && !st.esito) return null;
    if (sala && !st.trofei.some((x) => x.t && x.t.id === o.trofeo || x.id === o.trofeo)) return null;
    const era = !!M.luoghi[nome], L = M.costruisci(nome); if (!L) return null;
    if (sala && (st.vista !== 'trofei' || st.trofeo !== o.trofeo)) { L.vivo.elenco(st.trofei); L.vivo.scegli(o.trofeo, { subito: true }); await Promise.race([L.vivo.pronto(), new Promise((r) => setTimeout(r, 4000))]); if (!era) await new Promise((r) => setTimeout(r, 500)); }
    if (podio && !era) { L.vivo.caduti(st.esito.caduti || []); L.vivo.vincitori(st.esito.vincitori || [], { subito: true }); await new Promise((r) => setTimeout(r, 700)); }
    return M.ritratto(Object.assign({ w: 1080, h: 1350, notte: M.scuro() ? 1 : 0, tinta: o.tinta != null ? o.tinta : tinta() }, o, { luogo: nome }));
  };

  /* ================= trofei ================= */
  P.trofei = (l) => { st.trofei = l; const v = vivo('sala'); if (v) v.elenco(l); };
  P.trofeo = (id, o) => { st.trofeo = id; const v = vivo('sala'); if (v) v.scegli(id, o); };

  /* ================= rimettere in scena ================= */
  // il 3D si è acceso adesso (o si è riacceso): il posto è vuoto, si ridà tutto quello che la pagina aveva detto
  function rimetti() {
    const v = st.vista, giu = st.giu; P.vista(v, { arena: st.arena, vuota: st.vuota }); st.giu = giu;
    if (v === 'home') { P.lumi(...st.lumi); P.menu(st.posa, true); } if (v === 'cast' && st.cast.length) { const s = vivo('schieramento'); s.elenco(st.cast, { subito: true }); s.scegli(st.scelto, { subito: true }); }
    if (v === 'diretta' && st.sim) P.fase(st.sim, st.fase, st.o); if (v === 'esito' && st.esito) P.esito(Object.assign({}, st.esito, { prima: false })); if (v === 'trofei') { P.trofei(st.trofei); if (st.trofeo) P.trofeo(st.trofeo, { subito: true }); }
  }
  doc.addEventListener('los:mondo', (e) => { TG.svuota(); if (e.detail && e.detail.attivo && parte) rimetti(); });

  /* ================= il tema: giorno e notte ================= */
  function tema() {
    if (!M.attivo) return; const n = M.scuro() ? 1 : 0, ms = root.classList.contains('cambia-tema') ? 0 : 900; // sotto al taglio dell'interfaccia la luce è già quella nuova
    Object.values(M.luoghi).forEach((L) => { if (L.arena) { if (!(L.regia && L.regia.sim)) L.arena.ora(n, L === M.qui ? ms : 0); return; } if (L.def.notte != null || L.notte === n) return; const a = L.notte; if (L !== M.qui || !ms) { L.notte = n; return; } M.anima({ ms: 900, sempre: true }, (k) => { L.notte = lerp(a, n, k); M.sporca(); }); });
    M.sporca();
  }
  new MutationObserver(tema).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  if (G.matchMedia) { const q = G.matchMedia('(prefers-color-scheme: dark)'); if (q.addEventListener) q.addEventListener('change', tema); }

  /* ================= sotto dialoghi e carte il mondo si vela ================= */
  // sul telefono le finestre coprono tutto: quando sono aperte del tutto il mondo dietro smette di disegnarsi
  const piccolo = G.matchMedia ? G.matchMedia('(max-width: 760px)') : { matches: false }; let velato = false, copriT = 0;
  const vela = () => {
    const d = !!$('dialog[open]'), v = d || root.classList.contains('sc-on'); clearTimeout(copriT); if (d && piccolo.matches) copriT = setTimeout(() => M.copri(true), 480); else M.copri(false);
    if (v === velato || !M.attivo) return; velato = v; M.effetti.velo(v ? 0.62 : 0, 300);
  };
  if (piccolo.addEventListener) piccolo.addEventListener('change', vela); // girando il telefono la finestra non copre più tutto
  doc.addEventListener('los:mondo', () => { velato = false; vela(); });
  new MutationObserver(vela).observe(doc.body, { attributes: true, attributeFilter: ['open'], subtree: true });
  new MutationObserver(vela).observe(root, { attributes: true, attributeFilter: ['class'] });

  /* ================= la mano: trascinare la finestra libera gira la scena ================= */
  const mano = { t: { az: 0, el: 0 }, giu: null }; let ultimo = null; const puntato = () => (ultimo && performance.now() - ultimo.t < 1500 ? [ultimo.x, ultimo.y] : null);
  doc.addEventListener('pointerdown', (e) => {
    ultimo = { x: e.clientX, y: e.clientY, t: performance.now() }; const f = e.target.closest && e.target.closest('[data-finestra]'); if (!f || !M.attivo || e.button) return;
    mano.giu = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, id: e.pointerId, az: mano.t.az, el: mano.t.el, f }; f.classList.add('presa'); try { f.setPointerCapture(e.pointerId); } catch (x) { /* niente */ }
  });
  doc.addEventListener('pointermove', (e) => {
    const g = mano.giu; if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x0, dy = e.clientY - g.y0; g.x = e.clientX; g.y = e.clientY;
    if (st.vista === 'trofei') return; const lim = st.vista === 'home' || st.vista === 'esito' ? 0.7 : 9; mano.t.az = clamp(g.az - dx * 0.0062, -lim, lim); mano.t.el = clamp(g.el + dy * 0.0034, -0.24, 0.5); M.sporca();
  });
  const lascia = (e) => {
    const g = mano.giu; if (!g || e.pointerId !== g.id) return; mano.giu = null; g.f.classList.remove('presa'); const dx = g.x - g.x0, dy = g.y - g.y0;
    if (st.vista === 'trofei' && Math.abs(dx) > 34) doc.dispatchEvent(new CustomEvent('los:giostra', { detail: { d: dx < 0 ? 1 : -1 } }));
    if (Math.abs(dx) + Math.abs(dy) < 6) tocco(e); if (st.vista === 'home' || (st.vista === 'esito' && !st.giu) || st.vista === 'cast') { mano.t.az = 0; mano.t.el = 0; } M.sporca();
  };
  doc.addEventListener('pointerup', lascia); doc.addEventListener('pointercancel', lascia);
  // un tocco sulla scena: una pedina apre la sua scheda, una zona la inquadra
  function tocco(e) {
    const L = M.qui, x = e.clientX, y = e.clientY; if (!L) return;
    if (st.vista === 'cast' && L.vivo.tocca) { const id = L.vivo.tocca(x, y); if (id) doc.dispatchEvent(new CustomEvent('los:pedina', { detail: { id } })); return; }
    if (st.vista === 'diretta' && L.regia && L.regia.sim) { const id = L.regia.P.tocca(x, y); if (id) { doc.dispatchEvent(new CustomEvent('los:pedina', { detail: { id } })); return; } }
    if (L.arena) { const z = L.arena.tocca(x, y); if (z != null && z >= 0) doc.dispatchEvent(new CustomEvent('los:zona', { detail: { zona: z, vai: true } })); }
  }
  M.ogni(() => {
    const L = M.qui; if (L) { const m = L.camera.mano, k = M.ridotto ? 1 : mano.giu ? 0.35 : 0.09; if (Math.abs(m.az - mano.t.az) + Math.abs(m.el - mano.t.el) > 0.0005) { m.az = lerp(m.az, mano.t.az, k); m.el = lerp(m.el, mano.t.el, k); M.sporca(); } }
    seguiTarghe();
  });

  /* ================= accensione ================= */
  let parte = false; M.avvia(); parte = true;
  // nei momenti morti si preparano i posti dove si andrà quasi di sicuro
  const quando = G.requestIdleCallback ? (f) => G.requestIdleCallback(f, { timeout: 4000 }) : (f) => setTimeout(f, 900);
  const pronto = (n) => { if (!M.attivo || doc.hidden || M.livello < 2 || M.luoghi[n]) return; const L = M.costruisci(n); if (L && M.renderer && M.renderer.compileAsync) M.renderer.compileAsync(L.scena, L.camera.cam).catch(() => {}); };
  function prepara(l) { if (!l.length) return; quando(() => { const n = l.shift(); if (!M.inViaggio) pronto(n); setTimeout(() => prepara(l), 700); }); }
  G.addEventListener('load', () => setTimeout(() => prepara(['schieramento', luogoDi('arena')]), 2600));
  // chi si avvicina a una voce del menu sta per andarci: il posto si comincia a costruire prima del clic
  let vicino = null;
  const annusa = (e) => { const a = e.target.closest && e.target.closest('a[href^="#"], [data-vai]'), v = a && (a.dataset.vai || a.getAttribute('href') || '').replace('#', ''); clearTimeout(vicino); if (!['home', 'cast', 'arena', 'diretta', 'esito', 'trofei'].includes(v) || v === st.vista) return; vicino = setTimeout(() => pronto(luogoDi(v, v === 'diretta' && st.sim ? st.sim.theme : null)), 60); };
  doc.addEventListener('pointerover', annusa, { passive: true }); doc.addEventListener('focusin', annusa);
})(typeof window !== 'undefined' ? window : globalThis);
