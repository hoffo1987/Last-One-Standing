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
