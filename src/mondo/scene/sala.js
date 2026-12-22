/* Last One Standing — la sala dei trofei (src/mondo/scene/sala.js).
 * Il colpo al museo. Il colosso: il ladro-custode, appeso per una caviglia alla fune che scende dal lucernario sfondato. Si tuffa
 * verso di noi a testa in giù, un dito alzato davanti al cappuccio («silenzio»), l'altra mano a un soffio dal trofeo scelto.
 * Dietro, la navata di archi neri; in basso la vetrina accesa, contro cui i trofei ancora da vincere sono sagome nere. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const T = M.T, V = (a) => new T.Vector3(...a), { clamp, lerp } = M;
  const TUTA = 'tinta/nero', GUANTO = 'carta/chiaro';
  /* ---------- la posa del ladro ----------
   * misure sue: bacino nell'origine, testa verso −y (è a testa in giù), petto verso +z. Qui si decide dove finisce nella sala */
  const S = 0.93, qF = new T.Quaternion().setFromEuler(new T.Euler(-0.42, -0.2, -0.8, 'YXZ')), SPALLA = [-4.2, -8.2, 0.3], COLLO = [0, -9.4, 0.4], POLSO = V([1, 17.8, 1.2]);
  const pF = V([6.1, 22.9, -2.4]).sub(V(SPALLA).multiplyScalar(S).applyQuaternion(qF)), qI = qF.clone().invert();
  const dentro = (p) => p.clone().sub(pF).applyQuaternion(qI).divideScalar(S), giuL = V([0, -1, 0]).applyQuaternion(qI);
  const LUCE = V([34, 66, -44]);                                                               // il centro del lucernario
  // la testa si volta verso chi guarda, con la punta del cappuccio in giù; la mano del silenzio sta davanti alla bocca
  const TS = 1.3, ZS = 0.86, ZITTO = [2, 3.1, 3.5], nuca = V(COLLO).multiplyScalar(S).applyQuaternion(qF).add(pF), oz = V([4.5, 4, 30]).sub(nuca).normalize(), oy = V([0.36, 0.9, 0.1]).addScaledVector(oz, -oz.dot(V([0.36, 0.9, 0.1]))).normalize(), qT = qI.clone().multiply(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(oy.clone().cross(oz), oy, oz))), MENTO = V(ZITTO).multiplyScalar(TS).applyQuaternion(qT).add(V(COLLO));
  const qZ = new T.Euler().setFromQuaternion(qT.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(-0.1, 0, -0.38))), 'YXZ'), GOMITO = [7.3, -4.7, 3.5];   // la mano del silenzio sta attaccata al suo braccio, non alla testa
  // il gomito: due ossa lunghe a e b tra spalla e polso, piegate verso "verso"
  const gomito = (p, q, a, b, verso) => { const d = q.clone().sub(p), l = Math.min(d.length(), (a + b) * 0.995); d.normalize(); const x = (a * a - b * b + l * l) / (2 * l), h = Math.sqrt(Math.max(0, a * a - x * x)), v = verso.clone().addScaledVector(d, -verso.dot(d)).normalize(); return p.clone().addScaledVector(d, x).addScaledVector(v, h); };

  // una mano guantata, dita verso −y, palmo verso +z; dita: [apertura, quanto si piega, lunghezza] per indice, medio, anulare, mignolo; pol: pollice
  const mano = (k, dita, pol) => { const su = [0, 0, 1], C = { t: GUANTO, lati: 8, su };
    // le sezioni si stringono attorno a ogni giuntura: la piega resta piena e la nocca si legge
    const osso = (p, r) => { const P = [p[0]], R = [r[0]]; for (let i = 1; i < p.length - 1; i++) { const v = (q, e) => p[i].map((x, j) => x + (q[j] - x) * e); P.push(v(p[i - 1], 0.5), v(p[i - 1], 0.16), v(p[i + 1], 0.16)); R.push((r[i - 1] + r[i]) * 0.47, r[i] * 1.04, r[i]); } const n = p.length; P.push(p[n - 1].map((x, j) => x + (p[n - 2][j] - x) * 0.4), p[n - 1]); R.push(r[n - 2] * 0.8, r[n - 1]); k.arto(P, R, C); };
    k.arto([[0, 0.95, 0], [0, 0.45, 0], [0, -0.2, 0.05], [0.05, -1, 0.08], [0.08, -2, 0.02], [0.06, -2.7, -0.04]], [[0.76, 0.68], [0.8, 0.68], [1.02, 0.68], [1.36, 0.68], [1.45, 0.58], [1.28, 0.4]], { t: GUANTO, lati: 10, su });
    k.arto([[0.1, 0.1, 0.1], [-0.5, -0.45, 0.22], pol[0]], [[0.6, 0.55], [0.78, 0.62], [0.62, 0.56]], C);     // il monte del pollice
    dita.forEach(([ap, c, l], i) => { const p = [[-1.02 + i * 0.7, -2.2, 0]]; let a = c * 0.4; for (let j = 0; j < 3; j++) { const q = p[p.length - 1], n = [1.45, 1.15, 1][j] * l, g = ap * (1 - j * 0.16); p.push([q[0] + Math.sin(g) * Math.cos(a) * n, q[1] - Math.cos(g) * Math.cos(a) * n, q[2] + Math.sin(a) * n]); a += c; }
      osso([[p[0][0] * 0.86, -1.3, 0]].concat(p), [0.42, 0.47, 0.44, 0.36, 0.09]); if (i < 3) k.arto([[p[0][0] + 0.38, -0.75, -0.6], [p[0][0] + 0.37, -1.5, -0.62], [p[0][0] + 0.35, -2.25, -0.52]], [0.02, [0.07, 0.05], 0.02], { t: 'tinta/scuro', lati: 4, linea: 0, su }); });   // le tre cuciture sul dorso
    osso([[-0.3, -0.35, 0.18]].concat(pol), [0.55, 0.62, 0.54, 0.43, 0.09]); };

  // sullo schermo in piedi la scena va a sinistra; sul telefono scende sotto al titolo, su tavoletta e telefono sdraiato sale sopra al nome
  const L0 = () => G.innerWidth || 1440, H0 = () => G.innerHeight || 900;
  const passo = (a) => 6 * a + 3.8 * (1 - Math.exp(-2.4 * a));
  M.scenario('sala', {
    tinta: 46, linea: 2.2, altaInsegna: 8.2, nebbia: [90, 200, 0, 0], ombra: { raggio: 36, centro: [6, 22, -8] }, sole: [-0.32, 0.5, 0.8], luna: [-0.42, 0.42, 0.8],
    cielo: { disegno: 'vuoto' },
    pose: { base: { o: [2.4, 14, 0], r: 36, az: 0.16, el: -0.34, fov: 54, roll: -0.045, asp: 0.95, get sx() { return L0() < H0() ? -0.16 : 0.1; }, get sy() { return L0() < 760 ? -0.22 : L0() < H0() || H0() < 520 ? 0.13 : -0.05; } } },
    // la scelta è sul piedistallo; le altre scorrono sul gradone nero, davanti alla vetrina
    posto(d) { const a = Math.abs(d), s = d < 0 ? -1 : 1, v = Math.exp(-3.2 * a * a); return { p: [s * passo(a), 2.95 + 0.75 * v, 0.8 - 6.2 * (1 - Math.exp(-1.6 * a)) - a * 0.9], s: 0.5 + 0.5 * Math.exp(-1.3 * a), ry: clamp(-d * 0.22, -0.7, 0.7) }; },
    costruisci(k) {
      // IL PAVIMENTO e il gradone su cui stanno i trofei
      k.box(260, 1, 200, { y: -1, z: -40, t: 'scuro/nero', linea: 0 });
      k.box(190, 2.9, 5, { z: -8, t: 'nero' }); k.box(190, 0.24, 5.1, { y: 2.7, z: -7.9, t: 'carta/chiaro', linea: 0 });
      // LA VETRINA — un muro di luce tagliato in diagonale, con una crepa
      k.sagoma([[-95, 0], [95, 0], [95, 22], [22, 13.5], [20, 15.4], [8, 12.4], [6, 10.4], [-20, 9.4], [-95, 4]], 1, { z: -15, t: 'chiaro/tinta', luce: 0.5 });
      // LA NAVATA — archi uno dentro l'altro, sempre più storti
      for (let i = 0; i < 6; i++) k.gruppo({ x: -6 + i * 2, z: -20 - i * 13, rz: -0.04 - i * 0.012, y: -4 }, () => { k.arco(58, 62, 9, { prof: 6, t: 'tinta/scuro' }); k.arco(58, 62, 9.4, { prof: 0.6, z: 3.4, t: 'nero' }); });
      k.box(200, 160, 1, { z: -104, y: -10, t: 'scuro/nero', linea: 0 });
      // IL LUCERNARIO — un occhio di luce, i vetri rotti sul bordo, i ferri spezzati
      const n = V([4, 4, 20]).sub(LUCE).normalize(), az = Math.atan2(n.x, n.z), el = Math.asin(-n.y);
      k.gruppo({ x: LUCE.x, y: LUCE.y, z: LUCE.z, ry: az, rx: el }, () => {
        k.prisma(30, 25, 25, 0.4, { rx: Math.PI / 2, z: -0.6, t: 'carta', luce: 1 }); k.anello(26, 2.4, { t: 'nero', giri: 30, lati: 6 }); const P = (a, q) => [Math.cos(a) * q, Math.sin(a) * q];
        for (let i = 0; i < 12; i++) { const a = i * 0.5236 + 0.2, l = [9, 15, 6, 12, 17, 7.5][i % 6], w = 0.21; k.sagoma([P(a - w, 24.4), P(a + w, 24.4), P(a + 0.1, 24.4 - l)], 0.2, { z: 0.2, t: i % 2 ? 'tinta' : 'chiaro' }); }
        for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.46, l = [12, 19, 9, 16, 11, 20][i]; k.tubo([[...P(a, 25), 0.4], [...P(a, 25 - l * 0.6), 0.5], [...P(a + 0.05, 25 - l), 1.6]], [0.8, 0.66, 0.1], { t: 'nero', lati: 4 }); } });
      // I FASCI D'ALLARME — fili di luce tesi da un muro all'altro
      k.tubo([[-110, 30, -13.4], [110, 17.3, -13.4]], 0.13, { t: 'carta', linea: 0, luce: 1, lati: 3, libero: 1 });
      // IL PIEDISTALLO — una lama inclinata
      k.oggetto({ z: 0.8 }, () => { k.sagoma([[-1.6, 0], [2.6, 0], [4.4, 3.7], [-6.2, 3.7]], 4.4, { t: 'nero' }); k.sagoma([[-4.6, 3], [4.05, 3], [4.4, 3.72], [-6.9, 3.72]], 4.7, { t: 'carta/tinta' }); });
    },
    vivo(A) {
      const F = A.gruppo({}), P0 = pF.clone(), base = new T.Euler().setFromQuaternion(qF, 'YXZ'); F.position.copy(pF); F.scale.setScalar(S); F.rotation.copy(base);
      /* IL CORPO — busto, gambe a quattro, fune e il braccio del «silenzio» */
      A.mobile({ dove: F, bordo: 2.4 }, (k) => {
        const giro = (y, a, b, h, t, z) => k.arto([[0, y, z || 0.3], [0, y - h, z || 0.3]], [[a, b], [a, b]], { t, lati: 10, su: [0, 0, 1] });
        k.arto([[0, 3.3, -0.1], [0, 2.2, -0.1], [0, 0.2, 0], [0, -3, 0.5], [0, -6.4, 0.7], [0, -8.6, 0.3], [0, -10, 0.3]], [[0.7, 0.6], [2.4, 1.7], [3.2, 2.1], [2.4, 1.7], [3.8, 2.5], [4.2, 2], [1.4, 1.3]], { t: TUTA, luce: 0.09, lati: 10, su: [0, 0, 1] });
        giro(-0.5, 3.25, 2.25, 0.9, 'nero', 0.1); k.box(1.5, 1.2, 0.5, { x: 0.4, y: -1.6, z: 2.2, t: 'carta/chiaro' });
        k.arto([[3.4, -8.6, 1.9], [0.6, -5, 3.2], [-2.6, -1.4, 1.9]], [[0.34, 0.16], [0.42, 0.2], [0.34, 0.16]], { t: 'nero', lati: 4, su: [0, 0, 1] });
        // la mantellina sulle spalle: di qui parte il mantello
        k.arto([[0, -6.6, 0.1], [0, -8.4, 0.1], [0, -10, 0.2]], [[4.3, 2.8], [4.6, 2.7], [2.5, 2.3]], { t: 'nero/scuro', lati: 10, su: [0, 0, 1] });
        // la gamba nella fune
        k.membro([[1.4, -0.4, 0], [2, 4, 0.6], [2, 8.2, 1.1], [1.9, 12, 0.3], [1.7, 15.4, 0]], [[1.9, 1.9], [1.75, 1.8], [1.25, 1.35], [1.2, 1.35], [0.72, 0.75]], { t: TUTA, luce: 0.09, lati: 10, su: [0, 0, 1], n: 2 });
        k.arto([[1.9, 11.4, 0.4], [1.75, 15.2, 0], [1.9, 16.7, 0.3], [3.7, 17.3, 1.3], [5.3, 17.3, 2.2]], [[1.42, 1.5], [0.95, 1], [1, 1.2], [0.9, 0.8], [0.3, 0.3]], { t: 'nero/scuro', lati: 8 }); k.arto([[1.92, 11.1, 0.4], [1.9, 11.9, 0.4]], [1.56, 1.52], { t: 'carta/chiaro', lati: 8 });
        // la gamba piegata: il ginocchio in fuori, lo stinco dietro l'altra
        k.membro([[-1.2, -0.4, 0], [-4.3, 3.6, 1.3], [-6.7, 7, 2], [-3, 8.7, 0.3], [1.4, 9.8, -1.6]], [[1.9, 1.9], [1.8, 1.8], [1.4, 1.42], [1.32, 1.3], [0.8, 0.8]], { t: TUTA, luce: 0.09, lati: 10, su: [0, 0, 1], n: 3 });
        k.arto([[-1.4, 9.1, -0.4], [2, 10, -1.7], [3.4, 10.4, -1.9], [4.4, 9.4, -1], [5.4, 8.2, 0.2]], [[1.5, 1.45], [1, 1], [1.15, 1.1], [0.95, 0.8], [0.3, 0.3]], { t: 'nero/scuro', lati: 8, su: [0, 0, 1] });
        k.arto([[0.9, 9.6, -1.3], [1.9, 9.95, -1.7]], [1.24, 1.16], { t: 'carta/chiaro', lati: 8, su: [0, 0, 1] });
        // la fune, dalla caviglia al lucernario
        const c = dentro(V([46, 90, -44])), cav = [1.7, 15.6, 0]; k.arto([cav, [lerp(cav[0], c.x, 0.5), lerp(cav[1], c.y, 0.5), lerp(cav[2], c.z, 0.5)], [c.x, c.y, c.z]], [0.62, 0.62, 0.62], { t: 'tinta/nero', lati: 6 }); for (let i = 0; i < 3; i++) k.arto([[1.7, 15 + i * 0.5, 0], [1.7, 15.36 + i * 0.5, 0]], [1.2, 1.2], { t: 'carta/tinta', lati: 8 });
        // il braccio del silenzio
        const po2 = MENTO.toArray(), dir2 = V(po2).sub(V(GOMITO)).normalize(), lungo = (e) => V(po2).addScaledVector(dir2, -e).toArray(); k.membro([[2.4, -8, 0.4], [4.4, -7.8, 0.9], [6.2, -6.6, 2], GOMITO, lungo(2), po2], [[1.7, 1.6], [1.75, 1.65], [1.4, 1.4], [1.18, 1.2], [1.12, 1.1], [0.82, 0.78]], { t: TUTA, luce: 0.09, lati: 10, n: 3 });
        k.arto([lungo(1.55), lungo(0.3)], [1.18, 1.08], { t: 'carta/chiaro', lati: 10 }); k.gruppo({ x: po2[0], y: po2[1], z: po2[2], rx: qZ.x, ry: qZ.y, rz: qZ.z, s: ZS * TS }, () => mano(k, [[0.06, 0, 1.12], [0.06, 1.5, 0.8], [0.06, 1.55, 0.76], [0.06, 1.6, 0.7]], [[0.8, -0.5, 0.2], [1.3, -1.6, 1], [0.5, -2.3, 1.5], [-0.6, -2.3, 1.5]]));
      });
      /* LA TESTA — cappuccio, buio dentro, un occhio-lanterna e una fessura */
      const testa = A.mobile({ dove: F, x: COLLO[0], y: COLLO[1], z: COLLO[2], s: TS, bordo: 2.4 }, (k) => {
        k.arto([[0, 1.2, -1.2], [0, -0.6, -0.5], [0, -2.8, -0.2], [0, -4.8, -0.5], [0.4, -6.6, -0.9], [1.3, -8.4, -0.3], [2.7, -9.7, 0.9], [4.2, -10.4, 2.2]], [[2.2, 2], [3.5, 2.7], [3.9, 2.9], [3.3, 2.6], [2.2, 2], [1.25, 1.2], [0.66, 0.66], [0.04, 0.04]], { t: TUTA, luce: 0.09, lati: 10, su: [0, 0, 1] });
        const o = [[0, 0.5], [1.5, -0.3], [2.25, -2.1], [2, -4], [1.1, -5.4], [0.2, -6.9], [-1.1, -5.4], [-2, -4], [-2.25, -2.1], [-1.5, -0.3]], z = (y) => 3 - Math.abs(y + 2.6) * 0.2;
        k.sagoma(o, 1.2, { z: 2.35, t: 'nero', linea: 0 }); k.arto(o.concat([o[0], o[1]]).map(([x, y]) => [x * 1.06, y, z(y)]), o.concat([0, 0]).map(() => [0.3, 0.6]), { t: 'carta/tinta', lati: 5, su: [0, 0, 1] });
        k.prisma(14, 1.14, 1.14, 0.3, { x: -0.62, y: -3.4, z: 2.9, rx: Math.PI / 2, t: 'carta', linea: 0, luce: 1 }); k.prisma(14, 0.84, 0.84, 0.3, { x: -0.62, y: -3.4, z: 2.98, rx: Math.PI / 2, t: 'nero', linea: 0 }); k.prisma(12, 0.6, 0.6, 0.3, { x: -0.62, y: -3.4, z: 3.06, rx: Math.PI / 2, t: 'carta', linea: 0, luce: 1 }); k.sagoma([[0.72, -3], [1.62, -4.3], [1.74, -3.1], [1.25, -2.65]], 0.3, { z: 3.02, t: 'carta', linea: 0, luce: 1 });
      });
      /* IL BRACCIO che scende sul trofeo */
      const sp = V(SPALLA), po = dentro(POLSO), go = gomito(sp, po, 5.2, 5, V([-0.9, 0.4, 0.5])), r = (p) => [p.x - sp.x, p.y - sp.y, p.z - sp.z], m1 = r(sp.clone().lerp(go, 0.5)), G1 = r(go), m2 = r(go.clone().lerp(po, 0.4)), P1 = r(po);
      const braccio = A.mobile({ dove: F, x: sp.x, y: sp.y, z: sp.z, bordo: 2.4 }, (k) => { k.membro([[2, 0.3, 0], [0, 0, 0], m1, G1, m2, P1], [[1.7, 1.6], [1.72, 1.62], [1.4, 1.4], [1.16, 1.18], [1.18, 1.14], [0.84, 0.8]], { t: TUTA, luce: 0.09, lati: 10, n: 3 });
        const d = po.clone().sub(go).normalize(), c = (a, b, ra, t) => { const p = po.clone().addScaledVector(d, -a), q = po.clone().addScaledVector(d, -b); k.arto([r(p), r(q)], [ra, ra * 0.95], { t, lati: 10 }); }; c(3.3, 1.35, 1.25, 'nero'); c(1.4, 0.1, 1.2, 'carta/chiaro'); });
      const presa = A.mobile({ dove: braccio, x: P1[0], y: P1[1], z: P1[2], s: 1.12, bordo: 2.4 }, (k) => mano(k, [[-0.2, 0.04, 1.26], [0.06, 0.42, 1.12], [0.34, 0.56, 1.04], [0.62, 0.62, 0.9]], [[-0.8, -0.3, 0.2], [-2, -1.2, 0.6], [-2.8, -2.4, 0.9], [-2.9, -3.7, 0.8]])); presa.quaternion.copy(qI).multiply(new T.Quaternion().setFromEuler(new T.Euler(0.1, 0, 0.12)));
      /* IL MANTELLO — pende dritto dalle spalle e finisce a punte, come una stalattite */
      const su = V([0, 1, 0]).applyQuaternion(qI), dx = V([1, 0, 0]).applyQuaternion(qI), av = V([0, 0, 1]).applyQuaternion(qI), NV = 12;
      const telo = A.telo({ nu: 14, nv: NV, dove: F, bordo: 2.4, spessore: 0.16, tono: (u, v) => { const j = Math.floor(v * NV); return u > 0.72 ? 'tinta/tinta' : j === 1 || j === 4 || j === 5 || j === 9 ? 'tinta/scuro' : 'carta/chiaro'; }, rovescio: 'nero/scuro', forma(u, v, t, p) {
        const c = v * 2 - 1, j = Math.round(v * NV), h = u * (j % 2 ? 1 : 1 - (j % 4 ? 0.56 : 0.42) * u * u), y = h * (j === 7 ? 18.5 : 16.5 - c * c * 2.5), w = lerp(4.7, 10.5, Math.sin(Math.min(1, h * 1.6) * 1.57)), o = Math.sin(t * 0.9 - h * 3.4) * h * 0.9;
        const X = c * w + o + 2 + h * 4.5, Y = -y - 1, Z = -6 - h * 2.6 - (1 - c * c) * 1.1 + (j % 2 ? 0.8 : -0.8) * Math.min(1, h * 2) + Math.sin(t * 0.7 - h * 2.5) * h * 0.6;
        const q = Math.pow(1 - Math.min(1, u * 4), 2); p[0] = dx.x * X + su.x * Y + av.x * Z; p[1] = -8.2 + dx.y * X + su.y * Y + av.y * Z; p[2] = dx.z * X + su.z * Y + av.z * Z; p[0] = lerp(p[0], c * 4.7, q); p[1] = lerp(p[1], -8, q); p[2] = lerp(p[2], -3.3 + Math.abs(c) * 1.4, q); } });
      /* I due fasci che spazzano il buio, e le schegge del lucernario che continuano a cadere */
      const filo = (x, y) => A.mobile({ x, y, z: -13, ombra: false }, (k) => k.tubo([[-110, 0, 0], [110, 0, 0]], 0.13, { t: 'carta', linea: 0, luce: 1, lati: 3, libero: 1 })), fili = [filo(-7, 25), filo(-7, 25.6)];
      A.polvere({ tipo: 'schegge', n: 34, area: [26, 40, 18], centro: [9, 26, -12], vel: [-1.2, -4.2, 1], grande: 0.9, vento: 0.4, toni: ['carta', 'chiaro', 'tinta'] });
      // il braccio ha tre mète: ritratto (trofeo vinto), a un soffio, teso nel vuoto (trofeo che manca)
      const verso = (w) => new T.Quaternion().setFromUnitVectors(V(P1).normalize(), dentro(V(w)).sub(sp).normalize()), METE = [verso([0.2, 19.6, 0.4]), verso(POLSO.toArray()), verso([-2.6, 14.6, 3])];
      // il tondo di luce sul muro dietro al trofeo scelto: quando il trofeo manca il fascio cala ma il tondo si allarga, così la sagoma nera stacca
      const tondo = A.mobile({ x: -3.7, y: 11.2, z: -14.3, ombra: false }, (k) => k.prisma(28, 9.4, 9.4, 0.1, { rx: Math.PI / 2, t: 'tinta/tinta', luce: 0.3 }));
      const luna = A.fascio({ da: [LUCE.x, LUCE.y, LUCE.z], a: [0, 2, 0], r1: 15, r2: 10, forza: 1, dietro: 12 });
      const dondola = new T.Quaternion(), eu = new T.Euler(); let k = 1, meta = 1, s = 0.5, sm = 0.5;
      return {
        scelto(preso) { meta = preso ? 1 : 0.3; sm = preso ? 0 : 1; if (M.ridotto) { k = meta; s = sm; } },
        aggiorna(dt, t) {
          const e = 1 - Math.exp(-dt * 5); k += (meta - k) * e; s += (sm - s) * e; const o = Math.sin(t * 0.62);
          F.rotation.set(base.x + Math.sin(t * 0.41) * 0.008, base.y, base.z + o * 0.012, 'YXZ'); const alza = Math.min(0, s - 0.5) * -1, teso = Math.max(0, s - 0.5) * 2; F.position.set(P0.x + o * 0.25 + alza * 0.8 + teso * 1.5, P0.y + alza * 1.5 + teso * 0.7, P0.z + teso * 0.3);
          testa.quaternion.copy(qT).multiply(dondola.setFromEuler(eu.set(Math.sin(t * 0.5) * 0.03, Math.sin(t * 0.33) * 0.05, Math.sin(t * 0.47) * 0.03))); const c = clamp(s * 2 + Math.sin(t * 0.8) * 0.05, 0, 2); if (c < 1) braccio.quaternion.slerpQuaternions(METE[0], METE[1], c); else braccio.quaternion.slerpQuaternions(METE[1], METE[2], c - 1);
          fili[0].rotation.z = 0.28 + Math.sin(t * 0.23) * 0.05; fili[1].rotation.z = -0.3 + Math.sin(t * 0.19 + 2) * 0.06;
          telo.aggiorna(t); luna.forza(k); tondo.scale.setScalar(1.12 - k * 0.12 + Math.sin(t * 1.3) * 0.012);
        },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
