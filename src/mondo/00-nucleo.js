/* Last One Standing — il mondo 3D, nucleo (src/mondo/00-nucleo.js).
 * Una sola tela WebGL, fissa e a tutto schermo, sta dietro all'interfaccia. Ogni sezione del sito è un «luogo» del mondo:
 * cambiare sezione vuol dire viaggiare con la camera da un luogo all'altro. Il perché e le regole sono in docs-dev/mondo-3d.md.
 *
 * Qui dentro: accensione e ripiego, qualità che si adatta al dispositivo, il giro dei fotogrammi, le animazioni a tempo,
 * la tavolozza (nero, tinta d'arena, carta), la camera che inquadra il soggetto nella «finestra» lasciata libera
 * dall'interfaccia, la fusione tra due luoghi e gli effetti sull'intera immagine (colpo, taglio, scossa).
 *
 * Senza WebGL2, o con la grafica 3D spenta, LOS_MONDO.attivo resta falso: il sito usa i fondali dipinti di sempre. */
(function (G) {
  'use strict';
  if (typeof document === 'undefined') return;
  const T = G.THREE, root = document.documentElement;
  const M = (G.LOS_MONDO = { T, attivo: false, luoghi: {}, arene: {}, livello: 0, qui: null });
  if (!T) return;
  T.ColorManagement.enabled = false; // i colori sono quelli del foglio di stile, senza conversioni

  /* ================= utilità ================= */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  // numeri «a caso» ripetibili: la stessa arena ha sempre gli stessi alberi
  function caso(seme) {
    let s = 2166136261; for (const c of String(seme)) { s ^= c.charCodeAt(0); s = Math.imul(s, 16777619); }
    const f = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.tra = (a, b) => a + f() * (b - a); f.int = (a, b) => Math.floor(f.tra(a, b + 1)); f.scegli = (l) => l[Math.floor(f() * l.length)]; f.segno = () => (f() < 0.5 ? -1 : 1);
    return f;
  }
  const E = {
    lin: (t) => t,
    out: (t) => 1 - Math.pow(1 - t, 4),           // si entra veloci e si frena
    in: (t) => t * t * t,                          // si esce accelerando
    io: (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2),
    kick: (t) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2), // solo dove c'è un impatto
    molla: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
  };
  Object.assign(M, { clamp, lerp, caso, E });
  const avvisa = (nome, detail) => { try { document.dispatchEvent(new CustomEvent(nome, { detail })); } catch (e) { /* niente */ } };

  /* ================= preferenze ================= */
  const CHIAVE = 'los-grafica-v1', SCELTE = ['piena', 'leggera', 'spenta'];
  let scelta = 'piena'; try { const s = G.localStorage.getItem(CHIAVE); if (SCELTE.includes(s)) scelta = s; } catch (e) { /* memoria chiusa */ }
  M.scelta = () => scelta;
  M.scegli = (s) => {
    if (!SCELTE.includes(s)) return; scelta = s; voluta = true; M.lento = false; ricorda(null);
    try { G.localStorage.setItem(CHIAVE, s); } catch (e) { /* memoria piena */ }
    if (s === 'spenta') M.spegni(); else { if (!M.attivo) M.avvia(); if (M.attivo) { livella(partenza()); governo = M.governo(M.livello); riposo = 1; } }
    avvisa('los:grafica', { scelta: s });
  };
  /* Fin dove arriva questo computer: il governo della qualità lo scrive, la visita dopo riparte da lì. Vale solo finché chi
   * gioca non sceglie da sé: la sua scelta resta, anche se va piano. -1 = nemmeno il gradino più basso basta (M.lento). */
  const CHIAVE2 = 'los-grafica-auto', GIORNO = 864e5; let voluta = false, passato = null; M.lento = false;
  try { voluta = !!G.localStorage.getItem(CHIAVE); const x = JSON.parse(G.localStorage.getItem(CHIAVE2) || 'null'); if (!voluta && x && Number.isInteger(x.l) && Date.now() - x.t < (x.l < 0 ? 1 : 3) * GIORNO) passato = x.l; } catch (e) { /* memoria chiusa */ }
  function ricorda(l) { try { if (l == null) G.localStorage.removeItem(CHIAVE2); else if (!voluta) G.localStorage.setItem(CHIAVE2, JSON.stringify({ l, t: Date.now() })); } catch (e) { /* memoria piena */ } }
  function partenza() {
    const debole = (navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    const telefono = G.matchMedia && G.matchMedia('(pointer: coarse)').matches, base = scelta === 'leggera' ? 1 : debole && !voluta ? 1 : telefono ? 2 : 3;
    return passato != null && !voluta ? Math.min(base, passato + 1) : base;
  }
  const mq = G.matchMedia ? G.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  Object.defineProperty(M, 'ridotto', { get: () => mq.matches || !!(G.LOS_ANIM && G.LOS_ANIM.reduced) });

  /* ================= animazioni a tempo =================
   * M.anima({ ms, ritardo, ease }, (v) => …) → { fine: Promise, ferma(), salta() }. Se il mondo è fermo (scheda nascosta,
   * grafica spenta) l'animazione arriva subito in fondo: chi aspetta non resta mai appeso. */
  const vive = new Set();
  function anima(o, fn) {
    const ms = Math.max(1, o.ms || 300), rit = o.ritardo || 0, ease = o.ease || E.out;
    let fatto; const fine = new Promise((r) => (fatto = r));
    const a = { t: -rit, ms, ease, fn, viva: true, fine,
      chiudi(completa) { if (!a.viva) return; a.viva = false; vive.delete(a); clearTimeout(rete); if (completa) fn(ease(1), 1); fatto(completa); },
      ferma() { a.chiudi(false); }, salta() { a.chiudi(true); } };
    const rete = setTimeout(() => a.salta(), rit + ms * 3 + 1500);
    if (!M.attivo || document.hidden || (M.ridotto && !o.sempre)) { a.salta(); return a; }
    if (!rit) fn(ease(0), 0);
    vive.add(a); return a;
  }
  function animazioni(dt) {
    vive.forEach((a) => {
      a.t += dt * 1000; if (a.t < 0) return;
      const k = Math.min(1, a.t / a.ms);
      if (k >= 1) a.salta(); else a.fn(a.ease(k), k);
    });
  }
  M.anima = anima;
  M.aspetta = (ms) => new Promise((r) => setTimeout(r, M.ridotto ? 0 : ms));

  /* ================= tavolozza =================
   * Sei toni, sempre gli stessi: 0 nero · 1 scuro · 2 tinta · 3 chiaro · 4 carta · 5 cielo.
   * Di notte gli stessi toni si abbassano; le finestre accese no. Ogni luogo ha la sua tinta e la sua ora. */
  const TONI = { nero: 0, scuro: 1, tinta: 2, chiaro: 3, carta: 4, cielo: 5, void: 0, deep: 1, key: 2, light: 3, paper: 4, sky: 5 };
  function hsl(h, s, l) {
    h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
    const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return new T.Vector3(f(0), f(8), f(4));
  }
  const NERO = new T.Vector3(10 / 255, 10 / 255, 12 / 255), CARTA = new T.Vector3(247 / 255, 245 / 255, 240 / 255);
  function tavolozza(h, notte) {
    const g = [NERO, hsl(h, 88, 25), hsl(h, 92, 54), hsl(h, 96, 74), CARTA, hsl(h, 92, 54)];
    const n = [NERO, hsl(h, 78, 9), hsl(h, 82, 29), hsl(h, 78, 49), hsl(h, 38, 72), hsl(h, 62, 6)];
    return g.map((c, i) => c.clone().lerp(n[i], notte));
  }
  Object.assign(M, { TONI, hsl, tavolozza });

  /* ================= valori comuni a tutti i materiali ================= */
  const U = (M.U = {
    uTempo: { value: 0 }, uRis: { value: new T.Vector2(1, 1) }, uDpr: { value: 1 },
    uPal: { value: tavolozza(38, 0) }, uNotte: { value: 0 },
    uSole: { value: new T.Vector3(0.5, 0.75, 0.4).normalize() },
    uPunti: { value: 6 }, uPuntiO: { value: new T.Vector2() }, // passo e origine del retino, in pixel della tela
    uNebbia: { value: new T.Vector4(70, 150, 0, 5) },           // vicino, lontano, quanta, tono
    uOmbra: { value: null }, uOmbraM: { value: new T.Matrix4() }, uOmbraF: { value: 0 },
    uMira: { value: new T.Vector4(0, 0, 0, 0) },              // il punto guardato da vicino e il raggio da tenere sgombro
    uVento: { value: 1 },
  });

  /* ================= camera =================
   * Una posa è scritta come la direbbe un operatore: attorno a che punto (o), da che distanza (r), da che lato (az, el, in
   * radianti), con che lente (fov) e quanto storta (roll). È pensata per la finestra libera, non per tutto lo schermo: il
   * soggetto resta al centro della finestra e il resto della tela mostra quello che c'è attorno. mira: il raggio attorno alla
   * linea di vista in cui le cose che si mettono davanti al soggetto si aprono a retino (0 = niente). */
  const POSA = { o: [0, 0, 0], r: 60, az: 0.7, el: 0.5, fov: 28, roll: 0, asp: 1.25, sx: 0, sy: 0, mira: 0 };
  const posaPiena = (p, base) => { const q = Object.assign({}, base || POSA, p); q.o = (p && p.o ? p.o : (base || POSA).o).slice(); q.mira = (p && p.mira) || 0; return q; };
  class Camera {
    constructor() { this.cam = new T.PerspectiveCamera(28, 1, 0.5, 600); this.cam.matrixAutoUpdate = true; this.p = posaPiena({}); this.volo = null; this.deriva = 1; this.scossa = 0; this.spinta = 0; this.extra = { az: 0, el: 0, r: 1, roll: 0 }; this.mano = { az: 0, el: 0 }; } // mano: quanto l'ha girata chi trascina
    metti(p) { if (this.volo) { this.volo.ferma(); this.volo = null; } this.p = posaPiena(p, this.p); sporco = true; return this; }
    vola(p, o) {
      o = o || {}; const a = posaPiena(this.p), b = posaPiena(p, this.p); sporco = true; // col movimento ridotto si disegna solo quando cambia qualcosa
      if (!o.lungo) { const g = Math.PI * 2; b.az = a.az + (((b.az - a.az + Math.PI) % g) + g) % g - Math.PI; } // il giro più corto
      if (this.volo) this.volo.ferma();
      const v = (this.volo = anima({ ms: o.ms || 1200, ease: o.ease || E.io, ritardo: o.ritardo }, (k) => {
        const q = this.p; for (let i = 0; i < 3; i++) q.o[i] = lerp(a.o[i], b.o[i], k);
        q.r = Math.exp(lerp(Math.log(a.r), Math.log(b.r), k)) * (1 + (o.arco || 0) * Math.sin(Math.PI * clamp(k, 0, 1)));
        for (const c of ['az', 'el', 'fov', 'roll', 'asp', 'sx', 'sy', 'mira']) q[c] = lerp(a[c], b[c], k);
      }));
      return v.fine;
    }
    aggiorna(dt, t, W, H, fin, punta) {
      const p = this.p, c = this.cam, calma = M.ridotto ? 0 : this.deriva;
      this.scossa = Math.max(0, this.scossa - dt * 2.6); this.spinta = Math.max(0, this.spinta - dt * 3.2);
      const s = this.scossa * this.scossa, x = this.extra, m = this.mano;
      const az = p.az + x.az + m.az + calma * (Math.sin(t * 0.13) * 0.035 + punta.x * 0.05), el = clamp(p.el + x.el + m.el + calma * (Math.sin(t * 0.17 + 1) * 0.012 + punta.y * 0.03), -1.45, 1.5);
      const r = p.r * x.r * (1 - this.spinta * this.spinta * 0.16);
      const ce = Math.cos(el);
      c.position.set(p.o[0] + r * ce * Math.sin(az), p.o[1] + r * Math.sin(el), p.o[2] + r * ce * Math.cos(az));
      c.up.set(0, 1, 0); c.lookAt(p.o[0], p.o[1], p.o[2]);
      c.rotateZ(p.roll + x.roll + s * Math.sin(t * 61) * 0.05);
      if (s) { c.translateX(Math.sin(t * 83) * s * r * 0.012); c.translateY(Math.cos(t * 71) * s * r * 0.012); }
      c.updateMatrixWorld(true);
      // la finestra: il cono di vista vale per il suo rettangolo, poi si allarga fino ai bordi della tela
      const asp = fin.w / fin.h, near = Math.max(0.3, r * 0.02), far = r + 400;
      let fy = Math.tan((p.fov * Math.PI) / 360); if (asp < p.asp) fy *= p.asp / asp;
      const hh = fy * near, hw = hh * asp, ux = (2 * hw) / fin.w, uy = (2 * hh) / fin.h;
      const dx = p.sx * hw, dy = p.sy * hh;
      c.near = near; c.far = far;
      c.projectionMatrix.makePerspective(-hw - fin.x * ux - dx, hw + (W - fin.x - fin.w) * ux - dx, hh + fin.y * uy - dy, -hh - (H - fin.y - fin.h) * uy - dy, near, far);
      c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    }
  }
  M.Camera = Camera;

  /* ================= luoghi =================
   * M.luogo(nome, { tinta, notte, cielo, nebbia, sole, pose, crea(L) }): crea riceve il luogo L (L.scena, L.camera, L.usa…)
   * e può restituire { aggiorna(dt, t), entra(da), esce(verso), scorri(k), libera() }. */
  const defs = {};
  M.luogo = (nome, def) => { defs[nome] = def; };
  M.definizione = (nome) => defs[nome];
  function costruisci(nome) {
    if (M.luoghi[nome]) return M.luoghi[nome];
    const def = defs[nome]; if (!def) return null; riposo = Math.max(riposo, 1);
    const L = { nome, def, scena: new T.Scene(), camera: new Camera(), tinta: def.tinta != null ? def.tinta : tintaPagina(), notte: def.notte != null ? def.notte : notteTema(), sole: new T.Vector3(...(def.sole || [0.55, 0.8, 0.35])).normalize(),
      nebbia: new T.Vector4(...(def.nebbia || [70, 170, 0, 5])), usato: 0, ombra: def.ombra || null, vivo: null, roba: [] };
    L.scena.matrixAutoUpdate = false;
    L.pose = def.pose || {}; L.camera.metti(L.pose.base || {});
    M.luoghi[nome] = L;
    try { L.vivo = (def.crea && def.crea(L)) || {}; } catch (e) { delete M.luoghi[nome]; console.error('Mondo, luogo «' + nome + '»:', e); return null; }
    return L;
  }
  M.costruisci = costruisci;
  function libera(L) {
    if (!L || L === qui || L === prima) return;
    try { if (L.vivo && L.vivo.libera) L.vivo.libera(); } catch (e) { /* niente */ }
    L.scena.traverse((o) => { if (o.geometry && !o.geometry.comune) o.geometry.dispose(); const m = o.material; if (m && !m.comune) (Array.isArray(m) ? m : [m]).forEach((x) => x.dispose()); });
    L.roba.forEach((x) => { try { x.dispose(); } catch (e) { /* niente */ } });
    delete M.luoghi[L.nome];
  }
  M.libera = (nome) => libera(M.luoghi[nome]);
  // le arene pesano: se ne tengono tre pronte, le altre si ricostruiscono quando servono
  function sfoltisci() { const a = Object.values(M.luoghi).filter((L) => /^arena:/.test(L.nome) && L !== qui && L !== prima).sort((x, y) => y.usato - x.usato); a.slice(2).forEach(libera); }

  const tintaPagina = () => parseFloat(root.style.getPropertyValue('--h') || getComputedStyle(root).getPropertyValue('--h')) || 38;
  const scuro = () => { const t = root.dataset.theme; return t ? t === 'dark' : !!(G.matchMedia && G.matchMedia('(prefers-color-scheme: dark)').matches); };
  const notteTema = () => (scuro() ? 1 : 0);
  M.scuro = scuro;

  /* ================= la tela ================= */
  // qualità: densità massima, campioni contro la scalettatura, lato della mappa delle ombre, due luoghi insieme nelle fusioni
  const LIVELLI = [
    { dpr: 0.8, msaa: 0, ombra: 1024, doppia: false },
    { dpr: 1, msaa: 2, ombra: 1024, doppia: false },
    { dpr: 1.35, msaa: 4, ombra: 1536, doppia: true },
    { dpr: 2, msaa: 4, ombra: 2048, doppia: true },
  ];
  let tela = null, R = null, W = 0, H = 0, dpr = 1, rtA = null, rtB = null, comp = null, giroId = 0, ultimo = 0, tempo = 0, fermo = false, sporco = true;
  let qui = null, prima = null, fusione = null;
  Object.defineProperty(M, 'qui', { get: () => qui });
  Object.defineProperty(M, 'renderer', { get: () => R });
  Object.defineProperty(M, 'qualita', { get: () => LIVELLI[M.livello] });

  M.finta = (gl) => { try { const e = gl.getExtension('WEBGL_debug_renderer_info'); return /swiftshader|llvmpipe|softpipe|basic render/i.test(String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER))); } catch (x) { return false; } };
  function creaTela() {
    const c = document.createElement('canvas'); c.id = 'mondo'; c.setAttribute('aria-hidden', 'true');
    const opz = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true, preserveDrawingBuffer: false };
    const gl = c.getContext('webgl2', opz); if (!gl) return null;
    // senza scheda video disegna il processore, un fotogramma al secondo: meglio subito le stampe (a meno che chi gioca il 3D non l'abbia chiesto)
    if (!voluta && M.finta(gl)) { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); M.lento = true; return null; }
    c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); M.spegni(true); });
    c.addEventListener('webglcontextrestored', () => { if (scelta !== 'spenta') M.avvia(); });
    return { c, gl };
  }
  function bersaglio(q) {
    const rt = new T.WebGLRenderTarget(Math.max(1, Math.round(W * dpr)), Math.max(1, Math.round(H * dpr)), { samples: q.msaa, depthBuffer: true, stencilBuffer: false, type: T.UnsignedByteType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false });
    rt.texture.colorSpace = T.NoColorSpace; return rt;
  }
  function livella(n) {
    M.livello = clamp(n, 0, LIVELLI.length - 1); root.dataset.qualita = String(M.livello);
    if (R) misura(true); avvisa('los:qualita', { livello: M.livello });
  }
  M.livella = livella;
  function misura(forza) {
    if (!tela) return;
    const w = tela.clientWidth || G.innerWidth, h = tela.clientHeight || G.innerHeight, q = LIVELLI[M.livello];
    const d = Math.min(G.devicePixelRatio || 1, q.dpr);
    if (!forza && w === W && h === H && d === dpr) return;
    W = w; H = h; dpr = d;
    R.setPixelRatio(1); R.setSize(Math.max(1, Math.round(W * dpr)), Math.max(1, Math.round(H * dpr)), false);
    [rtA, rtB].forEach((x) => x && x.dispose()); rtA = bersaglio(q); rtB = null;
    U.uRis.value.set(W * dpr, H * dpr); U.uDpr.value = dpr; U.uPunti.value = Math.max(4.2, 5.4 * dpr);
    finestraVecchia = 0; sporco = true;
  }

  /* ---------- la finestra: il pezzo di schermo che l'interfaccia lascia libero ---------- */
  let finEl = null, finestraVecchia = 0; const fin = { x: 0, y: 0, w: 1, h: 1 }, finV = { x: 0, y: 0, w: 1, h: 1 };
  M.finestra = (el, subito) => { finEl = el || null; finestraVecchia = 0; if (subito) { leggiFinestra(); Object.assign(fin, finV); } };
  function leggiFinestra() {
    const r = finEl && finEl.isConnected ? finEl.getBoundingClientRect() : null;
    if (r && r.width > 40 && r.height > 40) { finV.x = r.left; finV.y = r.top; finV.w = r.width; finV.h = r.height; }
    else { finV.x = 0; finV.y = 0; finV.w = W; finV.h = H; }
  }
  function seguiFinestra(dt) {
    if (finestraVecchia-- <= 0) { leggiFinestra(); finestraVecchia = 12; }
    const k = M.ridotto ? 1 : 1 - Math.exp(-dt * 14);
    for (const c of ['x', 'y', 'w', 'h']) fin[c] = Math.abs(finV[c] - fin[c]) < 0.3 ? finV[c] : lerp(fin[c], finV[c], k);
  }
  G.addEventListener('scroll', () => { finestraVecchia = 0; if (finEl) { leggiFinestra(); fin.y = finV.y; fin.x = finV.x; } sporco = true; }, { passive: true });
  G.addEventListener('resize', () => { misura(); }, { passive: true });
  const punta = { x: 0, y: 0, vx: 0, vy: 0 };
  G.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; punta.vx = (e.clientX / G.innerWidth) * 2 - 1; punta.vy = (e.clientY / G.innerHeight) * 2 - 1; }, { passive: true });

  /* ================= la composizione finale =================
   * Prende l'immagine del luogo (e, durante un viaggio, anche quella di arrivo) e la porta sullo schermo: maschera di
   * passaggio, taglio, colpo, scossa, velo a retino, grana della carta. */
  const FUSIONI = { lama: 0, schegge: 1, retino: 2, inchiostro: 3, stella: 4 };
  const C = (M.C = {
    uA: { value: null }, uB: { value: null }, uFus: { value: 0 }, uTipo: { value: 0 }, uDir: { value: new T.Vector2(1, 0) }, uSeme: { value: 0 }, uCentro: { value: new T.Vector2(0.5, 0.5) },
    uTaglio: { value: new T.Vector4(0.5, 0.5, 0.5, 0) },   // centro, angolo, quanto si apre
    uColpo: { value: new T.Vector4(0, 0.5, 0.5, 0) },      // forza, centro, 0 carta su nero · 1 nero su carta
    uRgb: { value: 0 }, uVelo: { value: 0 }, uLinee: { value: 0 }, uFlash: { value: new T.Vector4(0, 0, 0, 0) },
    uTempo: U.uTempo, uRis: U.uRis, uPal: U.uPal, uPunti: U.uPunti, uDpr: U.uDpr,
  });
  const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const FRAG = `
    precision highp float; varying vec2 vUv;
    uniform sampler2D uA, uB; uniform float uFus, uSeme, uRgb, uVelo, uLinee, uTempo, uPunti, uDpr; uniform int uTipo;
    uniform vec2 uDir, uCentro, uRis; uniform vec4 uTaglio, uColpo, uFlash; uniform vec3 uPal[6];
    float h11(float n){ return fract(sin(n*127.1+uSeme*3.7)*43758.5453); }
    float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7))+uSeme)*43758.5453); }
    vec2 h22(vec2 p){ return vec2(h21(p), h21(p+19.19)); }
    float rum(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*rum(p); p=p*2.03+7.1; a*=.5; } return s; }
    // punti del retino: 1 dentro il punto, con copertura v
    float punti(vec2 px, float passo, float v){ vec2 p = mat2(.819,-.574,.574,.819)*px/passo; vec2 c = fract(p)-.5; float r = sqrt(clamp(v,0.,1.))*.74; float d = length(c); float aa = 1.2/passo; return 1.-smoothstep(r-aa, r+aa, d); }
    vec3 prendi(sampler2D t, vec2 uv){ vec3 c = texture2D(t,uv).rgb; if(uRgb>0.001){ vec2 o = vec2(uRgb*.008,0.); c.r = texture2D(t,uv+o).r; c.b = texture2D(t,uv-o).b; } return c; }
    // distanza con segno dal fronte del passaggio, in altezze di schermo: positiva dove si vede già il luogo d'arrivo
    float fronte(vec2 uv, float asp){
      vec2 p = (uv-.5)*vec2(asp,1.); float k = uFus; float giro = dot(p, normalize(uDir+vec2(0.,.42)));
      float mezza = asp*.5+.62;
      if(uTipo==0){ float l = dot(p, normalize(vec2(-.42,1.)));                     // lama: un fronte diagonale a denti lunghi
        float d = (h11(floor(l*5.))-.5)*.5 + (h11(floor(l*13.)+9.)-.5)*.16; return mix(-mezza-.5, mezza+.5, k) - giro + d*(1.-abs(k*2.-1.)*.4); }
      if(uTipo==1){ vec2 g = p*3.2; vec2 i = floor(g), f = fract(g); float m = 9., id = 0.; vec2 cc = vec2(0.);   // schegge: celle che si girano una dopo l'altra
        for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o = vec2(float(x),float(y)); vec2 q = o+h22(i+o)*.9-f; float d = dot(q,q); if(d<m){ m=d; id=h21(i+o+3.); cc=(i+o+.45)/3.2; } }
        float quando = (dot(cc, normalize(uDir+vec2(0.,.42)))/mezza*.5+.5)*.7 + id*.3; return (k*1.25-quando)*1.4 - sqrt(m)*.55*(1.-smoothstep(.0,.5,(k*1.25-quando))); }
      if(uTipo==2){ float v = k*2.3 - (giro/mezza*.5+.5)*1.2 - .05; vec2 g = mat2(.819,-.574,.574,.819)*p*11.; vec2 c = fract(g)-.5; return (v*.86 - length(c))/11.; } // retino: punti che crescono
      if(uTipo==3){ vec2 c = (uCentro-.5)*vec2(asp,1.); float r = length(p-c); float a = atan(p.y-c.y,p.x-c.x);      // inchiostro: una macchia dal punto toccato
        float n = fbm(vec2(a*1.6+uSeme, 2.))*.5 + fbm(p*4.+uSeme)*.3 + pow(fbm(vec2(a*7.,uSeme)),3.)*.9; return k*k*(asp*1.5+1.) - r + (n-.4)*(.15+.5*k); }
      vec2 c = (uCentro-.5)*vec2(asp,1.); vec2 q = p-c; float a = atan(q.y,q.x)+k*.9; float raggi = abs(fract(a/6.28318*9.)-.5)*2.; // stella: un lampo a punte
      return k*k*(asp*1.7+1.2)*(.45+.75*raggi) - length(q);
    }
    void main(){
      vec2 uv = vUv, px = uv*uRis; float asp = uRis.x/uRis.y;
      // taglio: l'immagine si divide lungo una linea e le due metà scorrono in versi opposti
      float bordo = 0.;
      if(uTaglio.w>0.0001){ vec2 dir = vec2(cos(uTaglio.z), sin(uTaglio.z)), n = vec2(-dir.y,dir.x); vec2 p = (uv-uTaglio.xy)*vec2(asp,1.); float lungo = dot(p,dir); float d = dot(p,n)+(rum(vec2(lungo*9.,uSeme))-.5)*.008; float lato = sign(d);
        float apre = uTaglio.w*(.003+.026*max(0.,1.-lungo*lungo*.62)); bordo = 1.-smoothstep(apre-.0015, apre+.0015, abs(d)); uv -= (dir*lato*uTaglio.w*.05 + n*lato*apre)/vec2(asp,1.); }
      vec3 col = prendi(uA, uv);
      if(uFus>0.0001){ float s = fronte(uv, asp); if(s>0.) { vec3 b = prendi(uB, uv); // tre strisce lungo il fronte: carta, tinta, nero
          float w = .012+.03*sin(3.14159*clamp(uFus,0.,1.)); col = s<w*.5 ? uPal[4] : s<w*1.7 ? uPal[2] : s<w*2.3 ? uPal[0] : b; } }
      if(uLinee>0.001){ vec2 q = (uv-uColpo.yz)*vec2(asp,1.); float a = atan(q.y,q.x), r = length(q); float f = floor(uTempo*24.); // linee di velocità verso il punto del colpo
        float l = step(.62, rum(vec2(a*26.+f*3.1, f)))*smoothstep(.28,.75,r+rum(vec2(a*14.,f))*.25); col = mix(col, uPal[4], l*uLinee); }
      if(uColpo.x>0.001){ float l = dot(col, vec3(.3,.59,.11)); float b = step(.42, l); if(uColpo.w>.5) b = 1.-b; vec2 q = (uv-uColpo.yz)*vec2(asp,1.); float a = atan(q.y,q.x); // fotogramma d'impatto: due soli toni e una corona di punte
        float c = step(length(q), .1+.22*uColpo.x*(.35+rum(vec2(a*9.,uSeme+1.)))); vec3 bn = mix(uPal[0], uPal[4], abs(b-c)); col = mix(col, bn, step(.02,uColpo.x)); }
      if(bordo>0.) col = mix(col, uPal[4], bordo);
      if(uVelo>0.001) { float v = uVelo; col = mix(col*(1.-v*.45), uPal[0], punti(px, uPunti*1.5, v*.92)); }
      float vi = smoothstep(.62, 1.12, length((vUv-.5)*vec2(1.25,1.15))); col = mix(col, uPal[0], punti(px, uPunti, vi*.8)*.85); // vignetta a retino
      col = mix(col, uFlash.rgb, uFlash.w);
      col += (h21(floor(px/max(1.,uDpr))+floor(uTempo*12.)*7.)-.5)*.028; // grana della stampa
      gl_FragColor = vec4(col,1.);
    }`;
  function creaComp() {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    const m = new T.ShaderMaterial({ uniforms: C, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false });
    const q = new T.Mesh(g, m); q.frustumCulled = false; const s = new T.Scene(); s.add(q);
    return { s, cam: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), m };
  }

  /* ================= il giro ================= */
  // le stampe (assets/stampe) si fanno con questi grigi: poi il foglio di stile li tinge con la tinta della pagina («hard-light»:
  // 0 resta nero, mezzo grigio diventa la tinta, 1 resta carta)
  const GRIGI = [0, 0.22, 0.5, 0.72, 0.985, 0.5].map((v) => new T.Vector3(v, v, v)); let grigi = false;
  function applica(L) {
    const p = grigi ? GRIGI : tavolozza(L.tinta, L.notte); for (let i = 0; i < 6; i++) U.uPal.value[i].copy(p[i]);
    U.uNotte.value = L.notte; U.uSole.value.copy(L.sole); U.uNebbia.value.copy(L.nebbia);
  }
  const _o = new T.Vector3();
  function disegna(L, rt) {
    applica(L); L.usato = tempo;
    L.camera.aggiorna(0, tempo, W, H, fin, punta);
    // il retino resta attaccato al soggetto quando la camera scorre, invece di nuotare sulla superficie
    _o.set(...L.camera.p.o).project(L.camera.cam); U.uPuntiO.value.set((_o.x * 0.5 + 0.5) * W * dpr, (_o.y * 0.5 + 0.5) * H * dpr); { const q = L.camera.p; U.uMira.value.set(q.o[0], q.o[1], q.o[2], q.mira); }
    if (M.ombre) M.ombre(L);
    R.setRenderTarget(rt); R.clear(); R.render(L.scena, L.camera.cam);
  }
  function passo(ora) {
    giroId = requestAnimationFrame(passo);
    if (document.hidden || coperto) { ultimo = ora; return; }
    let dt = (ora - ultimo) / 1000; ultimo = ora; if (dt <= 0) return;
    governa(dt); dt = Math.min(dt, 0.05);
    if (fermo) return;
    const quieto = M.ridotto && !fusione && !vive.size;
    if (quieto && !sporco) return;
    fotogramma(dt);
  }
  function fotogramma(dt) {
    sporco = false; tempo += M.ridotto ? 0 : dt; U.uTempo.value = tempo;
    punta.x = lerp(punta.x, punta.vx, 1 - Math.exp(-dt * 4)); punta.y = lerp(punta.y, punta.vy, 1 - Math.exp(-dt * 4));
    animazioni(dt); seguiFinestra(dt);
    if (!qui) return;
    for (const L of prima ? [prima, qui] : [qui]) { L.camera.aggiorna(dt, tempo, W, H, fin, punta); if (L.vivo && L.vivo.aggiorna) L.vivo.aggiorna(dt, tempo); }
    if (prima && fusione) {
      if (!rtB) rtB = bersaglio(LIVELLI[M.livello]);
      disegna(prima, rtA); disegna(qui, rtB); C.uA.value = rtA.texture; C.uB.value = rtB.texture;
    } else { disegna(qui, rtA); C.uA.value = rtA.texture; C.uFus.value = 0; }
    R.setRenderTarget(null); R.render(comp.s, comp.cam);
    if (!visto) { visto = true; root.classList.add('mondo-su'); } // il primo fotogramma è sullo schermo: la quinta dell'apertura può aprirsi
    avvisaFotogramma();
  }
  let visto = false, coperto = false;
  // una finestra copre tutto lo schermo (le schede, sul telefono): dietro non c'è niente da vedere, il disegno si ferma
  M.copri = (v) => { v = !!v; if (v === coperto) return; coperto = v; if (!v) { riposo = Math.max(riposo, 0.6); sporco = true; } };
  // chi mette etichette HTML sopra al 3D si iscrive qui: riceve ogni fotogramma già disegnato
  const dopo = new Set(); M.ogni = (fn) => { dopo.add(fn); return () => dopo.delete(fn); };
  function avvisaFotogramma() { dopo.forEach((f) => { try { f(tempo); } catch (e) { dopo.delete(f); console.error(e); } }); }

  /* ---------- il governo della qualità: se i fotogrammi arrivano tardi si scende di un gradino ---------- */
  /* Si misura a finestre di tempo, non di fotogrammi: chi va a quattro al secondo viene servito in pochi secondi. Se scendere fino
   * in fondo non cambia niente (uno schermo o una batteria che va a 30) si torna dov'era; se poi va bene a lungo si riprova a
   * salire, due volte al massimo. Solo quando nemmeno il gradino più basso basta, misura dopo misura, il 3D si spegne da solo e al
   * suo posto ci sono le stampe. giudica è senza effetti: la prova tools/test-mondo.js. */
  M.giudica = (s, m) => {
    if (m <= 0.0235) {
      s.origine = null; s.prova = false; s.resa = 0; s.buone++;
      if (s.livello < s.tetto && s.buone >= 5 && s.salite < 2) { s.salite++; s.buone = 0; s.prova = true; return s.livello + 1; }
      return s.livello;
    }
    s.buone = 0;
    if (s.prova) { s.prova = false; s.tetto = s.livello - 1; return s.tetto; }
    if (s.fermo && m <= 0.045) return s.livello;
    if (s.livello > 0) { s.origine = s.origine || { l: s.livello, m }; return m > 0.07 ? 0 : Math.max(0, s.livello - (m > 0.045 ? 2 : 1)); }
    if (s.origine && m > s.origine.m * 0.88 && m <= 0.045) { s.fermo = true; const l = s.origine.l; s.origine = null; return l; }
    s.resa = m > 0.062 ? s.resa + (m > 0.12 ? 2 : 1) : 0; return s.resa >= 3 ? -1 : 0;
  };
  M.governo = (tetto) => ({ livello: tetto, tetto, origine: null, fermo: false, prova: false, buone: 0, salite: 0, resa: 0 });
  const misure = []; let governo = M.governo(3), riposo = 1.5, somma = 0;
  function governa(dt) {
    dt = Math.min(dt, 0.4); if (fusione) riposo = Math.max(riposo, 1); // chi costruisce o viaggia fatica per un attimo: non conta
    if (riposo > 0) { riposo -= dt; misure.length = somma = 0; return; }
    misure.push(dt); somma += dt; if (somma < 1.2 || (misure.length < 9 && !(misure.length > 3 && misure.every((x) => x > 0.24)))) return; // sotto i quattro al secondo bastano quattro fotogrammi per capirlo
    const m = misure.sort((a, b) => a - b)[Math.floor(misure.length * 0.55)]; misure.length = somma = 0;
    governo.livello = M.livello; const l = M.giudica(governo, m); if (l === M.livello) return;
    if (l >= 0) { livella(l); ricorda(l); riposo = 0.8; } else if (!voluta) { M.lento = true; ricorda(-1); M.spegni(); avvisa('los:grafica', { scelta, lento: true }); }
  }

  /* ================= accensione ================= */
  M.avvia = () => {
    if (M.attivo) return true; if (scelta === 'spenta' || (passato === -1 && !voluta)) { M.lento = scelta !== 'spenta'; root.classList.add('senza-mondo'); return false; } // spento per scelta, o perché qui andrebbe a scatti: ci sono le stampe
    let t = null; try { t = creaTela(); } catch (e) { t = null; }
    if (!t) { root.classList.add('senza-mondo'); return false; }
    try {
      tela = t.c; const vecchia = document.getElementById('mondo'); if (vecchia) vecchia.remove();
      document.body.prepend(tela);
      R = new T.WebGLRenderer({ canvas: tela, context: t.gl, antialias: false, alpha: false, depth: false });
      R.outputColorSpace = T.LinearSRGBColorSpace; R.toneMapping = T.NoToneMapping; R.autoClear = false; R.setClearColor(0x0a0a0c, 1);
      R.debug.checkShaderErrors = !!G.LOS_MONDO_PROVA; // il controllo aspetta la scheda grafica a ogni programma nuovo: si accende solo nelle prove
      comp = comp || creaComp();
      M.livello = partenza(); root.dataset.qualita = String(M.livello);
      M.attivo = true; W = H = 0; misura(true);
      root.classList.remove('senza-mondo'); root.classList.add('col-mondo');
      ultimo = performance.now(); riposo = 1.5; governo = M.governo(M.livello); if (!giroId) giroId = requestAnimationFrame(passo);
      avvisa('los:mondo', { attivo: true });
      return true;
    } catch (e) { console.error('Mondo 3D non disponibile:', e); M.spegni(true); return false; }
  };
  M.spegni = (guasto) => {
    if (giroId) cancelAnimationFrame(giroId); giroId = 0;
    const era = M.attivo; M.attivo = false; vive.forEach((a) => a.salta());
    qui = prima = fusione = null; Object.keys(M.luoghi).forEach((n) => { delete M.luoghi[n]; });
    if (R) { try { R.dispose(); } catch (e) { /* già perso */ } R = null; }
    comp = null; rtA = rtB = null; if (tela) { tela.remove(); tela = null; }
    root.classList.remove('col-mondo'); root.classList.add('senza-mondo');
    if (era || guasto) avvisa('los:mondo', { attivo: false });
  };

  /* ================= viaggi ================= */
  let corse = []; // le camere che stanno correndo da un luogo all'altro
  // cambia luogo. o: { posa, ms, tipo (vedi FUSIONI), dir, centro:[x,y], subito }
  M.vai = (nome, o) => {
    o = o || {}; if (!M.attivo) return Promise.resolve(false);
    const L = costruisci(nome); if (!L) return Promise.resolve(false);
    if (o.tinta != null) L.tinta = o.tinta;
    const posa = (typeof o.posa === 'string' ? L.pose[o.posa] : o.posa) || L.pose.base || {};
    if (L === qui) { return o.posa ? L.camera.vola(posa, { ms: o.ms || 1100 }).then(() => true) : Promise.resolve(true); }
    const da = qui; if (fusione) { fusione.salta(); }
    corse.forEach((c) => { c.a.forEach((x) => x.ferma()); Object.assign(c.L.camera.extra, { r: 1, az: 0, roll: 0 }); }); corse = []; // un viaggio interrotto non lascia nessuna camera storta
    prima = null; qui = L; M.sporca();
    if (L.vivo.entra) try { L.vivo.entra(da && da.nome); } catch (e) { console.error(e); }
    const doppia = LIVELLI[M.livello].doppia;
    if (!da || o.subito || M.ridotto || !doppia) {
      L.camera.metti(posa); if (!o.subito && !M.ridotto) { L.camera.extra.r = 1.22; corse = [{ L, a: [anima({ ms: 1100 }, (k) => (L.camera.extra.r = lerp(1.22, 1, k)))] }]; }
      if (da && da.vivo.esce) try { da.vivo.esce(nome); } catch (e) { console.error(e); }
      sfoltisci(); return Promise.resolve(true);
    }
    prima = da; const ms = o.ms || 1100, d = o.dir || 1;
    C.uTipo.value = FUSIONI[o.tipo] != null ? FUSIONI[o.tipo] : 0; C.uDir.value.set(d, 0); C.uSeme.value = Math.random() * 50; C.uFus.value = 0;
    if (o.centro) C.uCentro.value.set(o.centro[0] / W, 1 - o.centro[1] / H); else C.uCentro.value.set(0.5, 0.5);
    // chi si lascia accelera e si storce, chi arriva frena nella sua inquadratura
    const x = da.camera.extra, y = L.camera.extra; L.camera.metti(posa);
    const va = anima({ ms: ms * 0.8, ease: E.in }, (k) => { x.r = 1 - 0.34 * k; x.az = d * 0.55 * k; x.roll = -d * 0.16 * k; });
    const viene = anima({ ms: ms * 1.25, ease: E.out }, (k) => { y.r = lerp(1.5, 1, k); y.az = lerp(-d * 0.7, 0, k); y.roll = lerp(d * 0.12, 0, k); }); corse = [{ L: da, a: [va] }, { L, a: [viene] }];
    fusione = anima({ ms: ms * 0.86, ease: E.io }, (k) => { C.uFus.value = Math.max(0.0002, k); });
    const f = fusione;
    return f.fine.then(() => {
      if (fusione !== f) return true;
      fusione = null; prima = null; C.uFus.value = 0; x.r = 1; x.az = x.roll = 0;
      if (da.vivo && da.vivo.esce) try { da.vivo.esce(nome); } catch (e) { console.error(e); }
      sfoltisci(); return true;
    });
  };
  M.posa = (p, o) => { if (!qui) return Promise.resolve(); const q = typeof p === 'string' ? qui.pose[p] : p; return q ? qui.camera.vola(q, o) : Promise.resolve(); };
  M.sporca = () => { sporco = true; };

  /* ================= effetti sull'intera immagine ================= */
  M.effetti = {
    // il fendente: tutta l'immagine si taglia in due per un attimo
    taglio(o) { o = o || {}; C.uTaglio.value.set((o.x != null ? o.x : W / 2) / W, 1 - (o.y != null ? o.y : H / 2) / H, o.angolo != null ? o.angolo : 0.42, 0); C.uSeme.value = Math.random() * 50;
      const a = anima({ ms: 110, ease: E.out }, (k) => (C.uTaglio.value.w = k)); return a.fine.then(() => anima({ ms: o.ms || 420, ritardo: 120, ease: E.in }, (k) => (C.uTaglio.value.w = 1 - k)).fine).then(() => { C.uTaglio.value.w = 0; }); },
    // il fotogramma d'impatto: due toni soli per pochi centesimi
    colpo(o) { o = o || {}; const v = C.uColpo.value; v.y = (o.x != null ? o.x : W / 2) / W; v.z = 1 - (o.y != null ? o.y : H / 2) / H; v.w = 1; C.uSeme.value = Math.random() * 50;
      if (qui && !M.ridotto) { qui.camera.scossa = Math.max(qui.camera.scossa, o.forza || 0.8); qui.camera.spinta = 1; }
      anima({ ms: 360, ease: E.out }, (k) => (C.uLinee.value = (1 - k) * 0.9));
      anima({ ms: 340 }, (k, t) => (C.uRgb.value = (1 - t) * 0.8));
      return anima({ ms: 130, ease: E.lin }, (k) => { v.x = 1 - k * 0.6; v.w = k < 0.5 ? 1 : 0; }).fine.then(() => { v.x = 0; }); },
    scossa(f) { if (qui && !M.ridotto) qui.camera.scossa = Math.max(qui.camera.scossa, f || 0.6); },
    lampo(tono, ms) { const c = U.uPal.value[TONI[tono] != null ? TONI[tono] : 4]; C.uFlash.value.set(c.x, c.y, c.z, 0); return anima({ ms: ms || 260, ease: E.out }, (k) => (C.uFlash.value.w = 0.92 * (1 - k))).fine; },
    // il velo a retino sotto dialoghi e cartelli
    velo(v, ms) { const a = C.uVelo.value; return anima({ ms: ms || 260, sempre: true }, (k) => (C.uVelo.value = lerp(a, v, k))).fine; },
  };

  /* ================= dal mondo allo schermo e ritorno ================= */
  const _v = new T.Vector3();
  M.proietta = (x, y, z, L) => { L = L || qui; if (!L) return null; _v.set(x, y, z).project(L.camera.cam); return { x: (_v.x * 0.5 + 0.5) * W, y: (0.5 - _v.y * 0.5) * H, davanti: _v.z < 1 && _v.z > -1 }; };
  const _rc = new T.Raycaster(), _pt = new T.Vector2(), _pl = new T.Plane(new T.Vector3(0, 1, 0), 0);
  // dove un punto dello schermo tocca il piano y = quota
  M.terra = (cx, cy, quota) => { if (!qui) return null; _pt.set((cx / W) * 2 - 1, 1 - (cy / H) * 2); _rc.setFromCamera(_pt, qui.camera.cam); _pl.constant = -(quota || 0); return _rc.ray.intersectPlane(_pl, new T.Vector3()); };
  M.misure = () => ({ W, H, dpr, fin: Object.assign({}, fin), tempo });
  // una fotografia di un luogo alla misura voluta, su una tela 2D (la locandina). Quello che si vede sullo schermo non cambia:
  // camera, misure e bersagli sono suoi, e si rimette tutto com'era prima che il giro ridisegni.
  // o: { luogo, w, h, posa, notte (0 giorno · 1 notte), tinta (0–360) }. Restituisce una promessa: la tela, o niente se il 3D non c'è
  M.ritratto = async (o) => {
    if (!M.attivo || !R) return null; const L = costruisci(o.luogo); if (!L) return null;
    const w = o.w, h = o.h, era = { W, H, dpr, notte: L.notte, tinta: L.tinta, cam: L.camera, C: {} }, cam = new Camera(), piena = { x: 0, y: 0, w, h }, opz = { depthBuffer: true, stencilBuffer: false, type: T.UnsignedByteType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false };
    const scatto = new T.WebGLRenderTarget(w, h, Object.assign({ samples: 4 }, opz)), stampa = new T.WebGLRenderTarget(w, h, Object.assign({}, opz, { depthBuffer: false })), dati = new Uint8Array(w * h * 4); scatto.texture.colorSpace = stampa.texture.colorSpace = T.NoColorSpace;
    const finV2 = Object.assign({}, fin), punti = U.uPunti.value, fermi = ['uFus', 'uRgb', 'uVelo', 'uLinee']; fermi.forEach((n) => { era.C[n] = C[n].value; C[n].value = 0; }); const colpo = C.uColpo.value.x, lampo = C.uFlash.value.w, taglio = C.uTaglio.value.w; C.uColpo.value.x = C.uFlash.value.w = C.uTaglio.value.w = 0;
    try {
      W = w; H = h; dpr = 1; Object.assign(fin, piena); U.uRis.value.set(w, h); U.uDpr.value = 1.6; U.uPunti.value = 8.4; if (o.notte != null) L.notte = o.notte; if (o.tinta != null) L.tinta = o.tinta; if (o.punti) U.uPunti.value = o.punti; grigi = !!o.grigi;
      cam.metti(Object.assign({}, L.pose.base, typeof o.posa === 'string' ? L.pose[o.posa] : o.posa)); cam.deriva = 0; L.camera = cam; cam.aggiorna(0, tempo, W, H, fin, punta); if (L.vivo && L.vivo.aggiorna) L.vivo.aggiorna(0, tempo); /* le sagome si girano verso questa camera, non verso quella della pagina */ disegna(L, scatto); var segni = (o.segna || []).map((q) => { _o.set(q[0], q[1], q[2]).project(cam.cam); return [_o.x * 0.5 + 0.5, 0.5 - _o.y * 0.5]; });
      C.uA.value = scatto.texture; R.setRenderTarget(stampa); R.clear(); R.render(comp.s, comp.cam);
      if (R.readRenderTargetPixelsAsync) var letto = R.readRenderTargetPixelsAsync(stampa, 0, 0, w, h, dati); else R.readRenderTargetPixels(stampa, 0, 0, w, h, dati);
    } finally {
      grigi = false; R.setRenderTarget(null); W = era.W; H = era.H; dpr = era.dpr; Object.assign(fin, finV2); L.camera = era.cam; L.notte = era.notte; L.tinta = era.tinta; U.uRis.value.set(W * dpr, H * dpr); U.uDpr.value = dpr; U.uPunti.value = punti; fermi.forEach((n) => (C[n].value = era.C[n])); C.uColpo.value.x = colpo; C.uFlash.value.w = lampo; C.uTaglio.value.w = taglio; C.uA.value = rtA ? rtA.texture : null; sporco = true;
    }
    try { await letto; } catch (e) { scatto.dispose(); stampa.dispose(); return null; }
    scatto.dispose(); stampa.dispose();
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h); for (let y = 0; y < h; y++) im.data.set(dati.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); g.putImageData(im, 0, 0); c.segni = segni; return c;
  };
  // per le prove: ferma l'orologio, disegna un fotogramma a un istante scelto
  M.prova = { ferma(v) { fermo = v !== false; }, fotogramma(dt) { fotogramma(dt || 0.016); }, tempo(t) { tempo = t; }, get misure() { return misure; } };
})(typeof window !== 'undefined' ? window : globalThis);
