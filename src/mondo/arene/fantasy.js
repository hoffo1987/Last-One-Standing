/* Last One Standing — Reame Incantato (src/mondo/arene/fantasy.js).
 * Il colosso: un drago vivo, lungo come tutto il mondo. Il corpo gira sotto l'isola e la stringe: davanti riemerge in un'ansa, a
 * destra sbuca la coda, dietro si alza il collo e la testa cornuta scruta la Torre. Con un artiglio tiene la guglia del Picco.
 * Il drago è nero con ventre, corna e denti di carta. Davanti, ogni zona è una cosa sola, enorme. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const T = M.T, AZ = 0.62, PI = Math.PI, SQUAMA = 'scuro/nero', OSSO = 'carta/chiaro', VENTRE = 'carta/chiaro';
  // il drago si disegna nel riquadro della camera di base: x a destra, y in alto, z verso chi guarda. W porta un punto nel mondo
  const W = (x, y, z) => ({ x: x * Math.cos(AZ) + z * Math.sin(AZ), y, z: -x * Math.sin(AZ) + z * Math.cos(AZ) });
  const V = (a) => new T.Vector3(...a);

  /* un tratto di serpente: pts punti di passaggio, raggi e dorso (da che parte sta la cresta) per ogni punto.
   * o: n sezioni, lama quanto sono alte le lame della cresta (0: niente), passo ogni quante sezioni, ventre false per niente piastre */
  function serpe(k, pts, raggi, dorso, o) {
    o = o || {}; const n = o.n || 24, m = pts.length - 1, c = new T.CatmullRomCurve3(pts.map(V), false, 'centripetal'), P = [], R = [], D = [], Q = [];
    for (let i = 0; i <= n; i++) { const t = i / n, g = Math.min(m - 1, Math.floor(t * m)), f = t * m - g; P.push(c.getPoint(t)); R.push(M.lerp(raggi[g], raggi[g + 1], f)); D.push(V(dorso[g]).lerp(V(dorso[g + 1]), f)); }
    for (let i = 0; i <= n; i++) { const t = P[Math.min(n, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(); D[i].addScaledVector(t, -D[i].dot(t)).normalize(); Q.push({ t, l: new T.Vector3().crossVectors(D[i], t) }); }
    pezzi(k, P, R, D, Q, o); return { P, R, D, Q };
  }
  // un'ansa chiusa: una ruota di corpo che, girando di una piastra, sembra scorrere
  function ansa(k, r, sp, n, o) {
    const P = [], R = [], D = [], Q = []; for (let i = 0; i <= n; i++) { const a = (i / n) * PI * 2, d = V([Math.sin(a), Math.cos(a), 0]); P.push(d.clone().multiplyScalar(r)); R.push(sp); D.push(d); const t = V([Math.cos(a), -Math.sin(a), 0]); Q.push({ t, l: new T.Vector3().crossVectors(d, t) }); }
    pezzi(k, P, R, D, Q, o || {});
  }
  function pezzi(k, P, R, D, Q, o) {
    const n = P.length - 1, pt = (i, a, q) => P[i].clone().addScaledVector(Q[i].l, Math.cos(a) * R[i] * q * 0.92).addScaledVector(D[i], Math.sin(a) * R[i] * q * (Math.sin(a) > 0 ? 1.12 : 0.96)).toArray();
    k.pelle(P.map((_, i) => Array.from({ length: 9 }, (_, j) => pt(i, PI / 2 + (j / 9) * PI * 2, 1))), { t: o.t || SQUAMA });
    if (o.ventre !== false) for (let i = 0; i < n; i++) { const an = []; for (let j = 0; j <= 4; j++) { const a = -PI / 2 + (j / 2 - 1) * 0.82; an.push([pt(i, a, 0.86), pt(i, a, 1.02), pt(i + 1, a, 1.15), pt(i + 1, a, 0.86)]); } k.pelle(an, { t: VENTRE, linea: 0.8 }); }
    // le scaglie sul fianco: rombi staccati, sui due lati
    for (let i = 1; i < n; i += 2) for (const l of [PI - 0.42, 0.42]) { const u = [P[i - 1], P[i + 1]].map((p) => P[i].clone().lerp(p, 0.72).addScaledVector(Q[i].l, Math.cos(l) * R[i] * 0.9).addScaledVector(D[i], Math.sin(l) * R[i] * 1.05).toArray()), g = (d, q) => pt(i, l + d, q);
      k.pelle([[u[0], u[0], u[0], u[0]], [g(0.25, 1.02), g(0, 1.09), g(-0.25, 1.02), g(0, 0.9)], [u[1], u[1], u[1], u[1]]], { t: 'tinta/scuro', linea: 0.6 }); }
    const passo = o.passo || 2, L = o.lama != null ? o.lama : 1.1;
    if (L) for (let i = 1; i < n; i += passo) { const r = R[i], b = P[i].clone().addScaledVector(D[i], r * 0.8), s = P[i].distanceTo(P[i + 1]) * passo; const h = L * r;
      k.arto([b.toArray(), b.clone().addScaledVector(D[i], h * 0.6).addScaledVector(Q[i].t, -h * 0.12 * (o.verso || 1)).toArray(), b.clone().addScaledVector(D[i], h * 1.25).addScaledVector(Q[i].t, -h * 0.75 * (o.verso || 1)).toArray()], [[r * 0.2, s * 0.44], [r * 0.12, s * 0.3], 0], { t: o.cresta || OSSO, lati: 4, fase: 0, su: Q[i].t.toArray() }); }
  }
  // un artiglio: palmo e tre dita davanti, una dietro, che si chiudono verso il basso attorno a qualcosa di raggio q
  function artiglio(k, q) {
    k.arto([[0, 1.2, -q - 2.2], [0, 1.7, -q * 0.4], [0, 1, q * 0.7]], [[1.3, 1.1], [2, 1.2], [1.9, 0.8]], { t: SQUAMA, lati: 7 });
    for (const [a, l] of [[-1.25, 0.85], [-0.42, 1.08], [0.4, 1.12], [1.2, 0.9], [3, 0.9]]) { const s = Math.sin(a), c = Math.cos(a), p = (r, y) => [s * r, y, c * r];
      k.arto([p(q * 0.5, 1.3), p(q + 1.3, 1.5), p(q + 1.6, -0.9 * l), p(q + 0.7, -2.7 * l)], [0.8, 0.8, 0.62, 0.52], { t: SQUAMA, lati: 6 }); k.arto([p(q + 0.7, 1.8), p(q + 1.3, 2.4), p(q + 1, 3.1)], [[0.45, 0.45], [0.26, 0.26], 0], { t: OSSO, lati: 4 });
      k.arto([p(q + 0.85, -2.2 * l), p(q + 1.15, -3.9 * l), p(q - 0.1, -6.2 * l)], [[0.66, 0.66], [0.52, 0.56], 0], { t: OSSO, lati: 5 }); }
  }
  // un'ala piegata: dal polso partono le lame; tra una e l'altra la membrana, tagliata dentro
  function ala(k, polso, punte, spalla, gomito) {
    const [x, y] = polso, f = (p, q, e) => [M.lerp(p[0], q[0], e), M.lerp(p[1], q[1], e)];
    for (let i = 0; i < punte.length - 1; i++) { const a = punte[i], b = punte[i + 1], m = f(f(a, b, 0.5), polso, 0.3); k.sagoma([[x, y], a, f(f(a, b, 0.22), polso, 0.17), m, f(f(a, b, 0.78), polso, 0.14), b], 0.4, { z: -i * 0.5, t: i % 2 ? 'nero' : SQUAMA }); }
    punte.forEach((p, i) => k.arto([[x, y, 0.3 - i * 0.4], [M.lerp(x, p[0], 0.55), M.lerp(y, p[1], 0.55) + 0.8, 0.5 - i * 0.4], [p[0] + (p[0] - x) * 0.09, p[1] + (p[1] - y) * 0.09, 0.2 - i * 0.4]], [0.75, 0.5, 0], { t: 'nero', lati: 5 }));
    k.arto([spalla, gomito, [x, y, 0.4], [x + (x - gomito[0]) * 0.2, y + 3.4, 0.6]], [2, 1.5, 1.1, 0], { t: 'nero', lati: 6 });
  }

  M.arena('fantasy', {
    terra: 'scuro/nero', bordo: 'carta/chiaro', fianco: 'nero', fianco2: 'scuro/nero', sentiero: 'carta', ponte: 'carta/scuro', segno: 'carta', bandiere: ['tinta/nero', 'carta/chiaro'], linea: 2.2,
    cielo: { dipinto: null, disegno: 'fasce', disco: [0.03, 0.17, 0.35] }, sole: [0.72, 0.55, 0.28], luna: [-0.35, 0.6, 0.62],
    pose: { base: { o: [-4.3, 5.6, -6.1], r: 113.5, az: AZ, el: 0.42, fov: 30, asp: 1.36 }, bassa: { o: [-3, 5, -4], r: 90, az: 0.44, el: 0.22, fov: 30, asp: 1.3 }, alta: { o: [-1, 0, -2], r: 100, az: AZ, el: 0.95, fov: 30, asp: 1.2 } },
    zone: [
      { alta: -0.6, terra: 'carta/chiaro', segno: 'nero', bordo: 'tinta/nero', piazza: [1.6, 3.4, 3.1], sguardo: 0.34, distanza: 40 },    // Torre in rovina
      { alta: 2.2, terra: 'scuro/nero', piazza: [2.6, 1, 2.9], sguardo: 0.36, distanza: 38, lato: -0.95 },                                              // Foresta elfica
      { alta: -0.8, terra: 'nero', piazza: [1.4, 1.4, 2.7], sguardo: 0.42, distanza: 36 },                                                 // Lago nebbioso
      { alta: 1.4, terra: 'nero', piazza: [-1.2, 1.2, 2.9], sguardo: 0.34, distanza: 38 },                                                 // Miniere
      { alta: 3.4, terra: 'carta/scuro', segno: 'nero', piazza: [1.6, -1.6, 2.9], sguardo: 0.4, distanza: 38, lato: -0.18 },                              // Palude stregata
      { alta: 4.4, terra: 'tinta/nero', segno: 'nero', piazza: [0, 1.4, 3], sguardo: 0.4, distanza: 40, lato: -0.42 },                                 // Picco del drago
      { alta: 0, terra: 'tinta/scuro', segno: 'nero', piazza: [2, 1, 3], sguardo: 0.36, distanza: 38 },                                    // Altare delle armi
    ],
    costruisci(k, A) {
      const qui = (x, z, o, fn) => k.oggetto(Object.assign({ x: x * Math.cos(AZ) + z * Math.sin(AZ), z: -x * Math.sin(AZ) + z * Math.cos(AZ), ry: AZ }, o), fn);   // x, z visti dalla camera
      // TORRE IN ROVINA — tagliata in verticale come una casa di bambola: dentro gira la scala
      A.zona(0, (z) => {
        qui(-1.6, -3.6, { rz: 0.05 }, () => { const alte = [4.6, 6.4, 8.2, 9.2, 10.4, 10, 8.6, 9.4, 7, 5.2], n = alte.length, da = 4.4 / n, a0 = PI - 1.95;
          alte.forEach((h, i) => { const a = a0 + i * da, b = a + da, m = (a + b) / 2, muro = (R, r, t, q) => k.estrudi([[Math.sin(a) * R, Math.cos(a) * R], [Math.sin(b) * R, Math.cos(b) * R], [Math.sin(b) * r, Math.cos(b) * r], [Math.sin(a) * r, Math.cos(a) * r]], h - q, { t, linea: q ? 0 : 1 }); muro(3.2, 2.7, 'scuro/nero', 0.3); muro(2.72, 2.6, 'tinta/tinta', 0.3); k.gruppo({ y: h - 0.32 }, () => k.estrudi([[Math.sin(a) * 3.3, Math.cos(a) * 3.3], [Math.sin(b) * 3.3, Math.cos(b) * 3.3], [Math.sin(b) * 2.55, Math.cos(b) * 2.55], [Math.sin(a) * 2.55, Math.cos(a) * 2.55]], 0.36, { t: 'carta/carta', linea: 0.8 }));
            if (i % 2 && h > 6) k.box(0.7, 1.6, 0.16, { x: Math.sin(m) * 2.56, z: Math.cos(m) * 2.56, y: 4.6 + (i % 4) * 0.5, ry: m, t: 'nero', linea: 0, luce: 1 }); });
          for (const [i, h] of [[0, 4.6], [n, 5.2]]) { const a = a0 + i * da; k.box(0.36, h, 0.8, { x: Math.sin(a) * 2.92, z: Math.cos(a) * 2.92, ry: a, t: 'carta/carta' }); }
          k.prisma(6, 0.4, 0.4, 9.2, { t: 'nero' }); for (let i = 0; i < 17; i++) k.gruppo({ y: 0.3 + i * 0.5, ry: i * 0.5 - 1.9 }, () => k.tronco(0.8, 1.95, 1.2, 1.95, 0.3, { z: 1.1, t: 'carta/carta', linea: 0.9 }));
          k.prisma(10, 3.9, 3.6, 0.5, { t: 'nero' }); });
        z.segni({ n: 24, t: 'nero', lungo: 1.3, largo: 0.15 });
      });
      // FORESTA ELFICA — un albero solo, immenso: la chioma è un ventaglio di lame, nel tronco porte di luce
      A.zona(1, (z) => {
        qui(-5.4, -3.4, { s: 1.16 }, () => { const t = 'chiaro/scuro';
          k.arto([[0, -0.4, 0], [0.3, 2.4, 0], [-0.3, 5.6, 0], [0.5, 9, 0], [0.2, 11.4, 0]], [2.9, 1.8, 1.4, 1.3, 0.5], { t, lati: 8, su: [0, 0, 1] });
          for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.5; k.arto([[Math.sin(a) * 1, 1.5, Math.cos(a) * 1], [Math.sin(a) * 2.8, 0.6, Math.cos(a) * 2.8], [Math.sin(a + 0.2) * 4.4, -0.2, Math.cos(a + 0.2) * 4.4]], [0.9, 0.6, 0.1], { t, lati: 5 }); }
          for (let g = 0; g < 3; g++) { const n = [9, 7, 5][g]; for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + g * 0.5, l = 8.8 - g * 2, y = 8.2 + g * 2.1; k.arto([[Math.sin(a) * 0.4, y + 0.6, Math.cos(a) * 0.4], [Math.sin(a) * l * 0.5, y + 2.4, Math.cos(a) * l * 0.5], [Math.sin(a) * l, y + 0.9 - (i % 2) * 1.2, Math.cos(a) * l]], [[0.8, 0.5], [2.3 - g * 0.3, 0.6], 0], { t: ['tinta/scuro', 'nero/nero', 'tinta/scuro'][g], lati: 4, fase: 0 }); } }
          for (const s of [-1, 1]) k.arto([[s * 0.6, 4.6, 0.3], [s * 2.2, 6.4, 0.9], [s * 4.4, 8.6, 0.6]], [0.75, 0.6, 0.3], { t, lati: 5 });
          for (const [a, y, h, r, i] of [[0.15, 0.3, 3.1, 2.62, -0.34], [-0.55, 3.6, 1.7, 1.66, -0.12], [0.5, 4.6, 1.5, 1.52, -0.08]]) k.sagoma([[-0.2, 0], [0.2, 0], [0.22, 0.5], [0.13, 0.8], [0, 1], [-0.13, 0.8], [-0.22, 0.5]].map((v) => [v[0] * h, v[1] * h]), 0.7, { x: Math.sin(a) * r * 0.98, z: Math.cos(a) * r * 0.98, y, ry: a, rx: i, t: 'nero', luce: 1 }); });
        z.segni({ n: 22, t: 'carta', lungo: 1, largo: 0.12 });
      });
      // LAGO NEBBIOSO — dall'acqua esce una mano di pietra che regge la luna
      A.zona(2, () => {
        qui(-3.4, -2.6, { rz: 0.08, s: 1.14 }, () => { const t = 'carta/scuro';
          k.arto([[0.4, -1, 0], [0, 2, 0], [0, 3.4, 0.1]], [[1.3, 1.1], [1, 0.85], [1.15, 0.8]], { t, lati: 7, su: [0, 0, 1] });
          k.arto([[0, 3.2, 0.1], [0, 4.4, 0.2], [0, 5.6, 0.5]], [[1.1, 0.7], [1.6, 0.8], [1.7, 0.6]], { t, lati: 7, su: [0, 0, 1] });
          for (let i = 0; i < 4; i++) { const x = -1.35 + i * 0.9, l = [0.72, 0.86, 0.9, 0.78][i], a = (i - 1.5) * 0.42; k.arto([[x, 5.2, 0.4], [x + Math.sin(a) * 1.7 * l, 5.2 + 1.6 * l, 0], [x + Math.sin(a) * 3.2 * l, 5.2 + 3 * l, 0.1], [x + Math.sin(a) * 3 * l, 5.2 + 4.4 * l, 0.9]], [0.6, 0.6, 0.5, 0.2], { t, lati: 5 }); }
          k.arto([[1.2, 3.8, 0.5], [2.7, 4.5, 1.1], [3.5, 5.8, 1.6], [3.4, 7, 2]], [0.75, 0.62, 0.52, 0.2], { t, lati: 5 }); });
      });
      // MINIERE — un cristallo gigantesco spaccato in due: nella spaccatura passa il binario
      A.zona(3, (z) => {
        qui(2.2, -4.4, {}, () => {
          const mezzo = (s, h) => k.gruppo({ x: s * 1.75, rz: -s * 0.17, ry: s * 0.2 }, () => { k.pelle([[[0, 0, 1.6], [0, 0, -1.8], [s * 2, 0, -1.5], [s * 2.9, 0, 0.2], [s * 1.7, 0, 1.9]], [[0, h * 0.7, 1.9], [0, h * 0.8, -2], [s * 2.2, h * 0.6, -1.7], [s * 3.1, h * 0.52, 0.2], [s * 1.9, h * 0.58, 2.1]], [[s * 0.3, h, 0], [s * 0.3, h, 0], [s * 0.3, h, 0], [s * 0.3, h, 0], [s * 0.3, h, 0]]], { t: 'carta/tinta' });
            k.pelle([[[0, 0.1, 1.7], [0, 0.1, -1.7], [-s * 0.5, 0.1, 0]], [[0, h * 0.7, 1.9], [0, h * 0.8, -1.9], [-s * 0.7, h * 0.5, 0.2]], [[s * 0.3, h, 0], [s * 0.3, h, 0], [s * 0.3, h, 0]]], { t: 'tinta/scuro', luce: 1 }); });
          mezzo(-1, 8.6); mezzo(1, 10.8); k.prisma(5, 1, 0, 4.4, { x: 5, z: 1.4, rz: -0.5, t: 'tinta/scuro' }); k.prisma(5, 0.8, 0, 3.4, { x: -4.4, z: 1.4, rz: 0.5, t: 'tinta/scuro' });
          for (const x of [-0.7, 0.7]) k.tubo([[x, 0.35, -3], [x, 0.35, 3], [x + 0.8, 0.35, 6.5]], 0.12, { t: 'carta', lati: 4, linea: 0.6 }); for (let i = 0; i < 8; i++) k.box(2.2, 0.18, 0.42, { x: i > 5 ? (i - 5) * 0.28 : 0, z: -2.4 + i * 1.2, y: 0.08, t: 'tinta/scuro' }); });
        z.segni({ n: 18, t: 'carta', lungo: 0.9, largo: 0.1 });
      });
      // PALUDE STREGATA — un calderone grande come una casa, su tre zampe, che trabocca
      A.zona(4, (z) => {
        qui(-4.2, -1.6, { rz: 0.07 }, () => { k.tornito([[0, 1.3], [2.2, 1.6], [3.7, 3], [4, 4.8], [3.3, 6.4], [3.1, 6.9]], 12, { t: 'nero/nero' }); k.tornito([[3.1, 6.7], [4, 6.9], [4, 7.5], [3.3, 7.6], [3, 7.2]], 12, { t: SQUAMA });
          for (const a of [0.5, 2.6, 4.7]) k.arto([[Math.sin(a) * 2.6, 2.4, Math.cos(a) * 2.6], [Math.sin(a) * 3.8, 1.4, Math.cos(a) * 3.8], [Math.sin(a) * 3.6, -0.2, Math.cos(a) * 3.6]], [1, 0.7, 0.45], { t: 'nero', lati: 6 });
          k.prisma(12, 3.2, 3.2, 0.2, { y: 7.2, t: 'tinta/scuro', luce: 1 });
          for (const [a, l] of [[0.35, 5.4], [-0.25, 3.2], [0.95, 3.6]]) { const s = Math.sin(a), c = Math.cos(a), p = (r, y) => [s * r, y, c * r]; k.arto([p(2.6, 7.4), p(3.9, 7.7), p(4.4, 6.8), p(4.4, 7 - l * 0.6), p(4, 7 - l)], [[0.8, 0.3], [0.9, 0.35], [0.7, 0.35], [0.5, 0.35], [0.6, 0.4]], { t: 'tinta/scuro', lati: 6 }); }
          for (const [x, y, q, r] of [[-1.2, 7.6, 0.6, 1.1], [1, 7.8, -0.8, 0.8], [0.4, 9.4, 0.2, 0.5]]) k.sfera(r, { x, y, z: q, t: 'carta/tinta', luce: 1 });
          k.tubo([[0.6, 6, -0.6], [3.6, 11.4, -1.4]], [0.3, 0.24], { t: 'carta/scuro' }); });
        qui(-2.4, 2.4, {}, () => k.chiazza(1.9, { t: 'tinta/scuro', lunga: 1.5 })); z.segni({ n: 22, t: 'nero', lungo: 1.4, largo: 0.14 });
      });
      // PICCO DEL DRAGO — la guglia che il drago stringe nell'artiglio
      A.zona(5, (z) => {
        qui(8.4, -5, {}, () => { k.arto([[0, -0.5, 0], [0.3, 2.4, 0], [-0.2, 6, 0], [0.1, 9.2, 0], [0, 11, 0]], [3.4, 2.1, 1.7, 1.45, 1.2], { t: 'carta/scuro', lati: 7, su: [0, 0, 1] }); for (let i = 0; i < 5; i++) { const a = i * 1.35; k.prisma(4, 1, 0, 2 + (i % 3), { x: Math.sin(a) * 2.9, z: Math.cos(a) * 2.9, rx: Math.cos(a) * 0.2, rz: -Math.sin(a) * 0.2, t: 'carta/scuro' }); } });
        z.segni({ n: 22, t: 'nero', lungo: 1.8, largo: 0.16, verso: AZ });
      });
      // ALTARE DELLE ARMI — tre spade colossali incrociate, conficcate in un disco
      A.zona(6, (z) => {
        const spada = (h, t) => { k.pelle([[[0, -1, 0], [0, -1, 0], [0, -1, 0], [0, -1, 0]], [[-0.85, 0.6, 0], [0, 0.6, 0.28], [0.85, 0.6, 0], [0, 0.6, -0.28]], [[-1, h, 0], [0, h, 0.34], [1, h, 0], [0, h, -0.34]]], { t: 'carta/tinta' }); k.arto([[-2.3, h + 0.7, 0], [0, h, 0], [2.3, h + 0.7, 0]], [[0.3, 0.2], [0.45, 0.45], [0.3, 0.2]], { t, lati: 4 }); k.prisma(6, 0.34, 0.3, 2.4, { y: h, t: 'nero' }); k.prisma(6, 0.62, 0.62, 0.8, { y: h + 2.3, t: 'carta/tinta' }); };
        qui(-4.5, 0.5, {}, () => { k.prisma(9, 3.7, 3.3, 0.9, { t: 'nero/nero' }); k.prisma(9, 2.5, 2.4, 0.3, { y: 0.9, t: 'carta/scuro' });
          k.gruppo({ x: 1.1, y: 0.8, rz: 0.46 }, () => spada(7, 'tinta/nero')); k.gruppo({ x: -1.1, y: 0.8, z: 0.5, rz: -0.46 }, () => spada(7, 'tinta/nero')); k.gruppo({ y: 0.8, z: -0.5, ry: 0.2 }, () => spada(9.4, 'tinta/nero')); });
        z.segni({ n: 20, t: 'nero', lungo: 1.2, largo: 0.14 });
      });

      // IL DRAGO, le parti ferme: petto, braccio e artiglio sulla guglia, ali
      k.gruppo({ ry: AZ, rit: 0.5 }, () => { k.st.perno = [-18, -40, -26];
        k.arto([[2, -20, -36], [-1, -8, -34], [-4, 0, -33.5]], [[9, 7], [8.4, 6.6], [5.5, 5]], { t: SQUAMA, lati: 9, su: [0, 0, 1] });
        k.arto([[2, -9, -33], [16, -1.5, -32], [24, 9.5, -27], [18.4, 16.9, -14.6]], [4.2, 3.2, 2.5, 1.35], { t: SQUAMA, lati: 8 });
        for (let i = 0; i < 3; i++) k.arto([[21.5 + i * 1.1, 6 + i * 2.2, -29.4 + i * 1.6], [24.6 + i * 1.2, 7.4 + i * 2.4, -30.2 + i * 1.6], [27.6 + i * 1.2, 7.4 + i * 2.6, -32.4 + i * 1.6]], [[0.9, 0.5], [0.6, 0.35], 0], { t: OSSO, lati: 4 });
        k.gruppo({ x: 16.4, y: 15, z: -9.2, ry: -0.2 }, () => artiglio(k, 1.25));
        k.gruppo({ z: -40, ry: -0.12 }, () => ala(k, [25, 24], [[37, 30], [48, 23], [48, 9], [40, -3], [30, -9]], [1, 0, 2], [16, 13, 1]));
        k.gruppo({ z: -41, ry: 0.12 }, () => ala(k, [-23, 24], [[-33, 31], [-45, 25], [-47, 11], [-39, -1], [-28, -7]], [-4, 0, 2], [-16, 14, 1]));
      });
    },
    vivo(A) {
      const B = [-4, -6, -33], collo = A.mobile(-1, Object.assign(W(...B), { ry: AZ, bordo: 2.4 }), (k) => {
        const pts = [[-3, -13, -34], [-8, -4, -35], [-13, 6, -35], [-13, 14.6, -33.5], [-7.5, 19.4, -30], [-0.5, 18.2, -25.5]].map((p) => p.map((v, i) => v - B[i]));
        serpe(k, pts, [6.4, 6, 5, 4, 3.1, 2.4], [[-0.5, 0, -1], [-0.8, 0.2, -0.8], [-1, 0.3, -0.5], [-0.9, 0.6, -0.6], [-0.3, 1, -0.4], [0, 1, 0]], { n: 30, lama: 0.62 }); });
      const S = 1.18, testa = A.mobile(-1, { x: -0.5 - B[0], y: 18.2 - B[1], z: -25.5 - B[2], s: S, dove: collo, bordo: 2.6 }, (k) => {
        const sez = (z, t, a, b, c, d) => [[0, t, z], [a[0], a[1], z], [b[0], b[1], z], [c[0], c[1], z], [d[0], d[1], z], [-d[0], d[1], z], [-c[0], c[1], z], [-b[0], b[1], z], [-a[0], a[1], z]];
        k.gruppo({ z: 3.2 }, () => {
          k.pelle([sez(-5.5, 2, [1.2, 1.8], [2.2, 0.6], [2.1, -0.8], [1.1, -1.8]), sez(-2.5, 3.2, [1.9, 3], [3.4, 1.6], [3.5, -0.4], [2, -1.6]), sez(0.4, 3, [2, 3.1], [3.6, 2.2], [3.7, 0], [2.6, -1.3]), sez(2.4, 2.3, [1.4, 2.2], [2.3, 1.3], [3.2, 0], [2.5, -1.2]), sez(5, 1.6, [1, 1.6], [1.7, 0.9], [2.3, -0.2], [2.1, -1.15]), sez(8, 1.5, [1, 1.7], [1.9, 1], [2.2, 0], [2, -1.2]), sez(9.8, 1, [0.8, 1.1], [1.4, 0.5], [1.5, -0.3], [1.2, -1.4]), sez(10.7, 0.2, [0.4, 0.2], [0.7, -0.2], [0.7, -0.6], [0.5, -1.7])], { t: SQUAMA });
          k.arto([[0, -1.4, 0], [0, -1.5, 6], [0, -1.3, 9.6]], [[2.3, 0.4], [1.8, 0.4], [0.9, 0.3]], { t: 'nero', linea: 0 });
          for (const s of [-1, 1]) {
            k.arto([[s * 3.2, 3.6, -3.4], [s * 3.6, 3.2, 0.4], [s * 2.6, 2.3, 3], [s * 1.2, 1.7, 5.4]], [[0.5, 0.5], [0.8, 0.55], [0.7, 0.5], 0], { t: OSSO, lati: 5 });                 // sopracciglio
            k.arto([[s * 3.5, 1.1, -0.6], [s * 3, 1.05, 1.8], [s * 2.1, 0.75, 4]], [[0.5, 0.5], [0.55, 1], [0.2, 0.2]], { t: 'nero', lati: 6 });                                          // orbita
            k.arto([[s * 2.1, 2.7, -2.4], [s * 3.7, 4.3, -6], [s * 5.1, 3.6, -10.6], [s * 6, 5.6, -15.4]], [1.2, 1, 0.65, 0], { t: OSSO, lati: 6 });                                         // corno grande
            k.arto([[s * 3, 1, -3], [s * 5.2, 0.4, -5.8], [s * 6.2, 1.8, -9.4]], [[0.8, 0.8], [0.6, 0.6], 0], { t: OSSO, lati: 5 }); k.arto([[s * 2.9, -0.8, -2.6], [s * 4.6, -1.8, -4.6], [s * 5.2, -1.6, -7.2]], [[0.6, 0.6], [0.45, 0.45], 0], { t: OSSO, lati: 5 });
            k.arto([[s * 1.5, 1.2, 8.6], [s * 1.75, 1, 9.3]], [[0.36, 0.3], [0.2, 0.18]], { t: 'nero', lati: 5 });                                                                                // narice
            for (let i = 0; i < 9; i++) { const q = i / 8, z = 1.6 + q * 8.3, x = M.lerp(2.45, 1.15, q * q), h = i === 7 ? 2.3 : i === 4 ? 1.8 : 0.9 + (i % 2) * 0.35; k.arto([[s * x, -1, z], [s * x, -1 - h * 0.55, z + 0.05], [s * x * 0.94, -1.1 - h, z - 0.25]], [i === 7 || i === 4 ? 0.42 : 0.32, i === 7 || i === 4 ? 0.34 : 0.26, 0], { t: OSSO, lati: 4 }); }
          }
          for (let i = 0; i < 4; i++) k.arto([[0, 2.7 - i * 0.45, 0.2 + i * 2.3], [0, 4.1 - i * 0.6, -0.5 + i * 2.3], [0, 4.7 - i * 0.7, -1.9 + i * 2.3]], [[0.22, 0.9], [0.16, 0.6], 0], { t: OSSO, lati: 4, fase: 0, su: [0, 0, 1] }); }); });
      const mascella = A.mobile(-1, { y: -1.4, z: 1.6, dove: testa, bordo: 2.4 }, (k) => {
        const sez = (z, w, a, b) => [[-w, a, z], [-w * 0.92, (a + b) / 2, z], [-w * 0.5, b, z], [w * 0.5, b, z], [w * 0.92, (a + b) / 2, z], [w, a, z]];
        k.pelle([sez(-0.6, 2.7, 0.6, -1.4), sez(3, 2.4, 0, -1.9), sez(7, 1.9, 0, -1.5), sez(10.4, 1.4, 0.2, -1.2), sez(11.5, 0.6, 0.5, -0.4)], { t: SQUAMA }); k.arto([[0, 0.1, 1.4], [0, 0.5, 5], [0, 0.6, 8.4], [0, 1.1, 10.6]], [[1.5, 0.3], [1.2, 0.35], [0.8, 0.25], 0], { t: 'tinta/scuro', lati: 6 });
        k.arto([[0, 0.7, 0.4], [0, 0.9, 2.8], [0, 0.4, 5.4]], [[2, 1], [1.85, 0.9], [0.8, 0.1]], { t: 'carta/carta', linea: 0, luce: 1 });
        for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) { const q = i / 7, z = 3 + q * 7.8, x = M.lerp(2.15, 0.95, q * q), h = i === 6 ? 2 : 0.8 + (i % 2) * 0.4; k.arto([[s * x, -0.1, z], [s * x, 0.1 + h * 0.6, z], [s * x * 0.95, 0.2 + h, z - 0.2]], [0.32, 0.25, 0], { t: OSSO, lati: 4 }); }
          for (let i = 0; i < 3; i++) k.arto([[s * (1.8 - i * 0.2), -1.3, 1.6 + i * 2.8], [s * (2.1 - i * 0.2), -2.5, 0.9 + i * 2.8], [s * (2 - i * 0.2), -3.6 + i * 0.4, -0.8 + i * 2.8]], [[0.5, 0.5], [0.35, 0.35], 0], { t: OSSO, lati: 4 }); } });
      const occhi = A.mobile(-1, { y: 1.12, z: 5.1, dove: testa, bordo: 1.6, ombra: false }, (k) => { for (const s of [-1, 1]) { k.arto([[s * 3.5, 0.45, -2], [s * 3.4, 0.08, -0.2], [s * 2.5, -0.35, 1.9]], [[0.4, 0.1], [0.46, 0.96], 0], { t: 'carta', lati: 6, luce: 1, linea: 0 }); k.arto([[s * 3.42, 0.62, -0.1], [s * 3.74, 0, -0.1], [s * 3.38, -0.62, -0.1]], [[0.12, 0.06], [0.24, 0.12], [0.12, 0.06]], { t: 'nero', lati: 4, linea: 0 }); } });
      const NA = 22, anello = A.mobile(-1, Object.assign(W(-10.5, -8.4, 17.5), { ry: AZ + 0.5, bordo: 2.4 }), (k) => ansa(k, 6.8, 2.1, NA, { lama: 0.7 }));
      const C = [10, -14, 12], coda = A.mobile(-1, Object.assign(W(...C), { ry: AZ, bordo: 2.4 }), (k) => {
        const r = serpe(k, [[2, -13, 8], [14, -15, 17], [25, -10, 18], [32.5, -1, 12], [34, 6, 7], [32, 11.5, 5]].map((p) => p.map((v, i) => v - C[i])), [3, 2.8, 2.3, 1.7, 1.1, 0.5], [[0, -1, 0], [0.2, -1, 0.3], [0.7, -0.7, 0.3], [1, -0.2, 0], [1, 0.4, 0], [0.3, 1, 0]], { n: 30, lama: 0.8 });
        const p = r.P[30]; k.gruppo({ x: p.x, y: p.y, z: p.z, rz: -0.7, s: 0.95 }, () => k.sagoma([[0.8, -0.6], [0.5, 0.8], [-1.6, 3], [-5.4, 3.3], [-9.6, 0.2], [-5.6, 0.9], [-3, -0.4], [-2.2, -2.4], [-0.6, -1.4]], 0.5, { t: OSSO })); });
      const luna = A.mobile(2, Object.assign(W(-4.3, 10.9, -2.1), { ry: AZ, bordo: 2 }), (k) => { k.sfera(2.1, { t: 'carta/chiaro', luce: 1, dett: 2 }); });
      const carro = A.mobile(3, Object.assign(W(2.2, 0.4, -4.4), { ry: AZ, bordo: 2 }), (k) => { k.tronco(1.7, 1.9, 2.3, 2.7, 1.5, { y: 0.45, t: 'tinta/nero' }); k.box(2.45, 0.24, 2.85, { y: 1.85, t: 'nero' }); for (const x of [-0.7, 0.7]) for (const z of [-0.7, 0.7]) k.prisma(8, 0.42, 0.42, 0.24, { x: x + 0.12, y: 0.4, z, rz: PI / 2, t: 'nero' }); for (let i = 0; i < 5; i++) k.prisma(5, 0.5, 0, 1.3 + (i % 2) * 0.6, { x: -0.7 + (i % 3) * 0.7, y: 1.8, z: -0.6 + (i % 2) * 1.1, rz: (1 - i % 3) * 0.3, t: 'carta/chiaro', luce: 1 }); }), cq = [carro.position.x, carro.position.z];
      A.acqua(2, { y: 0.08, toni: ['tinta', 'scuro', 'carta', 'nero'], corsa: 0.7 }, (k) => k.gruppo({ ry: AZ }, () => k.chiazza(5.4, { lati: 13, lunga: 1.1, x: -1.4, z: -1.2 })));
      const brace = M.polvere(A.L, { tipo: 'brace', n: 46, area: [10, 7, 10], vel: [W(4, 0, 5).x, -1.1, W(4, 0, 5).z], grande: 0.5, toni: ['carta', 'chiaro', 'carta'], vento: 0.6, quanta: 0 }), bocca = brace.material.uniforms.uCentroP.value;
      return {
        aggiorna(dt, t) {
          const r = Math.sin(t * 0.38), f = Math.max(0, Math.sin(t * 0.47 - 0.6)); collo.rotation.set(0.02 * Math.sin(t * 0.31), AZ + r * 0.035, Math.sin(t * 0.29) * 0.025, 'YXZ');
          testa.rotation.set(0.36 + Math.sin(t * 0.52) * 0.06, 0.86 + Math.sin(t * 0.27) * 0.14, -0.06 + Math.sin(t * 0.22) * 0.07, 'YXZ'); mascella.rotation.x = 0.36 + f * 0.24;
          const c = (t * 0.23) % 1; occhi.scale.y = c > 0.965 ? 0.12 : 1; const p = PI * 2 / NA * 2; anello.rotation.z = -((t * 0.045) % p); coda.rotation.set(Math.sin(t * 0.4) * 0.03, AZ + Math.sin(t * 0.33) * 0.07, Math.sin(t * 0.5) * 0.05, 'YXZ');
          luna.position.y = A.lastre[2].y + 10.9 + Math.sin(t * 0.9) * 0.18; luna.rotation.y = t * 0.2; brace.userData.quanta = f; testa.updateWorldMatrix(true, false); testa.localToWorld(bocca.set(0, -2.6, 14)); const g = 0.4 + Math.sin(t * 0.36) * 2.6; carro.position.x = cq[0] + g * Math.sin(AZ); carro.position.z = cq[1] + g * Math.cos(AZ);
        },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
