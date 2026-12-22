/* Last One Standing — il mondo 3D, scene (src/mondo/35-scena.js).
 * I luoghi che non sono arene: l'isola della home, lo schieramento dei concorrenti, il podio, la sala dei trofei.
 * Lo scenario (quello che si vede) sta in src/mondo/scene/<nome>.js e si scrive come quello di un'arena:
 *
 *   LOS_MONDO.scenario('podio', {
 *     tinta: 38, cielo: { disco: [x, y, r], disegno: 'raggi' }, sole: [x, y, z], luna: [x, y, z], ombra: { centro: [0, 0, 0], raggio: 26 },
 *     pose: { base: { o: [0, 4, 0], r: 40, az: 0.4, el: 0.2 }, … },
 *     costruisci(k, S) { … },                                  // le parti ferme, col kit
 *     vivo(S) { return { aggiorna(dt, t) {…}, ora(notte) {…} }; },   // le parti che si muovono
 *   });
 *
 * La parte che lo collega al sito (chi c'è, chi è scelto, chi ha vinto) sta in 60-luoghi.js. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const T = M.T, TONI = M.TONI, P = M.Arena.prototype;

  /* ================= fasci di luce =================
   * Un fascio da palco disegnato a retino: niente trasparenze, solo punti che si diradano verso i bordi e verso terra.
   * Si disegna un po' più indietro di dov'è (dietro), così resta alle spalle di chi illumina e non gli copre la faccia. */
  const FASCIO_V = `attribute vec2 aQui; uniform vec3 uDa, uA; uniform vec2 uR; uniform float uDietro; varying vec2 vQ; varying float vDist;
    void main(){ vQ = aQui; vec3 asse = uA-uDa; vec3 p = mix(uDa,uA,aQui.y); vec3 lato = normalize(cross(asse, cameraPosition-p)); p += lato*aQui.x*mix(uR.x,uR.y,aQui.y); p -= normalize(cameraPosition-p)*uDietro; vec4 v = viewMatrix*vec4(p,1.); vDist = -v.z; gl_Position = projectionMatrix*v; }`;
  const FASCIO_F = `precision highp float; ${M.GLSL.comune} varying vec2 vQ; varying float vDist; uniform float uForza, uTonoS;
    void main(){ float c = pow(1.-abs(vQ.x),.7)*(1.-vQ.y*.62)*uForza; if(punti(c*.6)<.5) discard; gl_FragColor = vec4(tono(uTonoS),1.); }`;
  M.fascio = (L, o) => {
    o = o || {}; const g = new T.BufferGeometry(), v = []; for (let i = 0; i < 6; i++) { const a = i / 6, b = (i + 1) / 6; v.push(-1, a, 1, a, 1, b, -1, a, 1, b, -1, b); }
    g.setAttribute('aQui', new T.Float32BufferAttribute(v, 2)); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array((v.length / 2) * 3), 3));
    const u = Object.assign(M.uniformi(), { uDa: { value: new T.Vector3(...(o.da || [0, 30, 0])) }, uA: { value: new T.Vector3(...(o.a || [0, 0, 0])) }, uR: { value: new T.Vector2(o.r1 != null ? o.r1 : 0.6, o.r2 != null ? o.r2 : 5) }, uForza: { value: o.forza != null ? o.forza : 1 }, uDietro: { value: o.dietro != null ? o.dietro : 5 }, uTonoS: { value: TONI[o.tono] != null ? TONI[o.tono] : TONI.carta } });
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: FASCIO_V, fragmentShader: FASCIO_F, side: T.DoubleSide, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 6; L.scena.add(m);
    return { mesh: m, da: u.uDa.value, a: u.uA.value, forza(x) { u.uForza.value = x; m.visible = x > 0.01; }, tono(n) { u.uTonoS.value = TONI[n] || 0; } };
  };

  /* ================= teli =================
   * Bandiere, mantelli, sipari: una griglia di stoffa con due facce, ricalcolata a ogni fotogramma.
   *   const t = M.telo(L, { nu: 14, nv: 8, forma(u, v, t, p) { p[0] = …; p[1] = …; p[2] = …; }, tono: (u, v) => 'tinta/scuro', rovescio: 'scuro/nero' });
   *   t.aggiorna(tempo);
   * u corre lungo la stoffa, v di traverso, da 0 a 1; forma scrive il punto in p senza creare niente. */
  M.telo = (L, o) => {
    const nu = o.nu || 14, nv = o.nv || 8, W = nu + 1, N = W * (nv + 1), g = new T.BufferGeometry(), P = new Float32Array(N * 3), Q = new Float32Array(N * 3), B = new Float32Array(N * 3), qui = [0, 0, 0], sp = (o.spessore || 0.08) / 2;
    const tot = nu * nv * 12, idx = new Uint16Array(tot), lato = new Int8Array(tot), pos = new Float32Array(tot * 3), nor = new Float32Array(tot * 3), lis = new Float32Array(tot * 3), ton = new Float32Array(tot * 4), per = new Float32Array(tot * 4), mot = new Float32Array(tot * 4);
    const toni = (t) => { const a = String(t || 'tinta/scuro').split('/'), l = TONI[a[0]] || 0; return [l, a[1] != null ? TONI[a[1]] || 0 : Math.max(0, l - 1)]; }; let c = 0;
    const metti = (l, s, t) => l.forEach((i) => { idx[c] = i; lato[c] = s; ton.set([t[0], t[1], 0, o.linea != null ? o.linea : 1], c * 4); mot.set([0, 9, 0.5, 0], c * 4); c++; });
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, d = a + W, e = d + 1, u = (i + 0.5) / nu, v = (j + 0.5) / nv, f = toni(typeof o.tono === 'function' ? o.tono(u, v) : o.tono), r = toni(typeof o.rovescio === 'function' ? o.rovescio(u, v) : o.rovescio || 'scuro/nero'); metti([a, b, e, a, e, d], 1, f); metti([a, e, b, a, d, e], -1, r); }
    const attr = (n, a, k, vivo) => { const x = new T.BufferAttribute(a, k); if (vivo) x.setUsage(T.DynamicDrawUsage || 35048); g.setAttribute(n, x); return x; };
    const vivi = [attr('position', pos, 3, true), attr('normal', nor, 3, true), attr('aLiscia', lis, 3, true)]; attr('aTono', ton, 4); attr('aPerno', per, 4); attr('aMoto', mot, 4);
    const mesh = M.monta(L, g, { stato: o.stato || M.stato(), bordo: o.bordo || 2, ombra: o.ombra !== false, dove: o.dove });
    const aggiorna = (t) => {
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { o.forma(i / nu, j / nv, t, qui); const k = (j * W + i) * 3; P[k] = qui[0]; P[k + 1] = qui[1]; P[k + 2] = qui[2]; }
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const k = (j * W + i) * 3, a = (j * W + Math.max(0, i - 1)) * 3, b = (j * W + Math.min(nu, i + 1)) * 3, d = (Math.max(0, j - 1) * W + i) * 3, e = (Math.min(nv, j + 1) * W + i) * 3;
        const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[e] - P[d], vy = P[e + 1] - P[d + 1], vz = P[e + 2] - P[d + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; Q[k] = x / l; Q[k + 1] = y / l; Q[k + 2] = z / l;
        const lu = Math.hypot(ux, uy, uz) || 1, lv = Math.hypot(vx, vy, vz) || 1, su = i === 0 ? -1 : i === nu ? 1 : 0, sv = j === 0 ? -1 : j === nv ? 1 : 0; B[k] = (ux / lu) * su + (vx / lv) * sv; B[k + 1] = (uy / lu) * su + (vy / lv) * sv; B[k + 2] = (uz / lu) * su + (vz / lv) * sv; }  // sull'orlo il bordo d'inchiostro esce di lato
      for (let q = 0; q < tot; q++) { const k = idx[q] * 3, s = lato[q], w = q * 3; for (let m = 0; m < 3; m++) { pos[w + m] = P[k + m] + Q[k + m] * s * sp; lis[w + m] = Q[k + m] * s * 0.4 + B[k + m]; } }
      for (let q = 0; q < tot; q += 3) { const a = q * 3, ux = pos[a + 3] - pos[a], uy = pos[a + 4] - pos[a + 1], uz = pos[a + 5] - pos[a + 2], vx = pos[a + 6] - pos[a], vy = pos[a + 7] - pos[a + 1], vz = pos[a + 8] - pos[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; for (let m = 0; m < 9; m += 3) { nor[a + m] = x / l; nor[a + m + 1] = y / l; nor[a + m + 2] = z / l; } }
      vivi.forEach((x) => { x.needsUpdate = true; });
    };
    aggiorna(0); return { mesh, aggiorna };
  };

  /* ================= la scena ================= */
  class Scena {
    constructor(L, nome, def) {
      Object.assign(this, { L, id: nome, def, stato: M.stato(), rnd: M.caso('scena-' + nome), mobili: [], gruppi: [], lastre: [] });
      const k = (this.k = M.kit('scena-' + nome)); if (def.costruisci) def.costruisci(k, this);
      this.triangoli = k.triangoli; if (k.triangoli) this.maglia = M.monta(L, k.geometria(), { stato: this.stato, bordo: def.linea || 2, tonoBordo: def.tonoBordo, ombra: true });
      const F = (G.LOS_ASSETS && G.LOS_ASSETS.fx && G.LOS_ASSETS.fx.fondali) || {}; this.cielo = M.cielo(L, Object.assign({ dipinto: def.fondale ? F[def.fondale] : null }, def.cielo));
      this.soleGiorno = new T.Vector3(...(def.sole || [0.55, 0.72, 0.42])).normalize(); this.soleNotte = new T.Vector3(...(def.luna || [-0.5, 0.62, 0.5])).normalize(); this.discoGiorno = (def.cielo && def.cielo.disco) || null;
      this.vivo = (def.vivo && def.vivo(this)) || {}; this.k = null; this.ora(L.notte, 0);
    }
    // parti che si muovono: S.mobile({ x, y, z, ry, s, dove }, (k) => …) → maglia. dove: un'altra maglia o un gruppo a cui appenderla
    mobile(o, fn) { return P.mobile.call(this, -1, o, fn); }
    gruppo(o, dove) { const g = new T.Group(); o = o || {}; g.position.set(o.x || 0, o.y || 0, o.z || 0); g.rotation.y = o.ry || 0; (dove || this.L.scena).add(g); return g; }
    acqua(o, fn) { return P.acqua.call(this, -1, o, fn); }
    scritta(testo, o) { return P.scritta.call(this, -1, testo, o); }
    polvere(o) { return M.polvere(this.L, o); }
    fascio(o) { return M.fascio(this.L, o); }
    telo(o) { return M.telo(this.L, Object.assign({ stato: this.stato }, o)); }
    libera() { if (this.oraA) this.oraA.ferma(); if (this.nascita) this.nascita.ferma(); }
  }
  for (const n of ['ora', 'spunta', 'disco', 'luna']) Scena.prototype[n] = P[n];
  M.Scena = Scena;

  /* ================= registrazione =================
   * scenario(): chi disegna. logica(): chi collega (60-luoghi.js); riceve la scena e restituisce i comandi del luogo. */
  const scenari = (M.scenari = {}), logiche = {};
  M.scenario = (nome, def) => {
    scenari[nome] = def;
    M.luogo(nome, { tinta: def.tinta, notte: def.notte, nebbia: def.nebbia || [70, 160, 0, 5], ombra: def.ombra || { raggio: 30, centro: [0, 0, 0] }, pose: Object.assign({ base: { o: [0, 4, 0], r: 50, az: 0.4, el: 0.25 } }, def.pose),
      crea(L) {
        const S = (L.scenaria = new Scena(L, nome, def)), c = logiche[nome] ? logiche[nome](S, L) || {} : {};
        return Object.assign({}, c, { aggiorna(dt, t) { if (S.vivo.aggiorna) S.vivo.aggiorna(dt, t); if (c.aggiorna) c.aggiorna(dt, t); if (L.dopo) L.dopo.forEach((f) => f(dt, t)); }, entra(da) { if (da !== nome && !M.ridotto) S.spunta(def.spunta || 1300); if (c.entra) c.entra(da); }, libera() { if (c.libera) c.libera(); S.libera(); } });
      } });
  };
  M.logica = (nome, fn) => { logiche[nome] = fn; };
})(typeof window !== 'undefined' ? window : globalThis);
