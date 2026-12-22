/* Last One Standing — Arena Classica (src/mondo/arene/classico.js).
 * Il colosso: l'Arciere. Un cacciatore alto come una collina, chiuso nel cappuccio, tiene la Cornucopia sotto tiro: arco teso,
 * freccia lunga mezza isola, un occhio solo aperto. Un colpo l'ha già tirato: è piantato nella palude.
 * Tutto il tiro si modella in un riferimento solo: cocca nell'origine, x lungo la freccia, y lungo l'arco, z dove guarda il petto. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const AZ = 0.62, C = Math.cos(AZ), Q = Math.sin(AZ), PI = Math.PI;
  const W = (r, f) => [r * C + f * Q, -r * Q + f * C];                                  // da (destra, verso camera) alle coordinate del mondo
  const COCCA = [-25, 14.5, -38], BERSAGLIO = [15, 10.6, -3], S = 1.27;                   // in coordinate di chi guarda
  const D = [0, 1, 2].map((i) => BERSAGLIO[i] - COCCA[i]), LL = Math.hypot(...D) / S, YAW = Math.atan2(-D[2], D[0]), GIU = Math.asin(D[1] / (LL * S)), IMP = 16.5;
  const CORSO = [[4.4, -5.6], [2.6, -3.5], [-1.2, -2.2], [-3.2, 1.4], [-3, 6.4]];                                         // la rapida, sulla lastra del fiume
  const PANNO = 'tinta/nero', BUIO = 'nero/scuro', CARTA = 'carta/tinta';
  // la freccia, lungo x dalla cocca alla punta
  const freccia = (k, l) => { k.arto([[-0.6, 0, 0], [l - 3, 0, 0]], 0.36, { t: 'carta/nero', lati: 5 });
    for (const a of [0, 2.1, 4.2]) k.gruppo({ rx: a }, () => k.sagoma([[2.6, 0.2], [1.9, 2.2], [6, 2.2], [8.4, 0.2]], 0.16, { t: 'carta/nero' }));
    for (const a of [0, PI / 2]) k.gruppo({ rx: a }, () => k.sagoma([[l, 0], [l - 6.6, 2.4], [l - 5, 0], [l - 6.6, -2.4]], a ? 0.3 : 0.36, { t: a ? 'nero/scuro' : 'carta/nero' })); };

  M.arena('classico', {
    terra: 'tinta/scuro', bordo: 'carta/chiaro', fianco: 'nero', fianco2: 'scuro/nero', sentiero: 'carta', ponte: 'carta/scuro', segno: 'nero', bandiere: ['tinta/nero', 'carta/chiaro'], linea: 2.2,
    cielo: { dipinto: null, disegno: 'cerchi', piega: [0.165, 1.01, 0], disco: [-0.27, 0.17, 0.33] }, sole: [0.72, 0.6, 0.3], luna: [-0.2, 0.6, 0.7],
    pose: { base: { o: [-6, 8.2, -6.4], r: 119, az: AZ, el: 0.4, fov: 30, asp: 1.3 }, bassa: { o: [-6, 9, -5.4], r: 104, az: 0.46, el: 0.2, fov: 30, asp: 1.3 }, alta: { o: [-10, 4, -12.5], r: 130, az: AZ, el: 0.8, fov: 30, asp: 1.2 } },
    zone: [
      { alta: 1.4, terra: 'carta/chiaro', segno: 'nero', piazza: [...W(-1.4, 2.4), 3.2] },                         // cornucopia
      { alta: -1.6, terra: 'nero', segno: 'carta', piazza: [...W(-0.6, 2.4), 3.1] },                              // bosco
      { alta: 2, terra: 'tinta/nero', piazza: [...W(2.5, 2), 2.5] },                                             // fiume
      { alta: -0.8, terra: 'scuro/nero', segno: 'carta', piazza: [...W(2.2, 3.4), 3] },                           // paludi
      { alta: 3, terra: 'nero', segno: 'carta', piazza: [...W(0.6, 2.2), 2.8] },                                 // rovine
      { alta: 5, terra: 'scuro/nero', segno: 'carta', piazza: [...W(-1.2, 2.2), 2.9] },                               // altopiano
    ],
    costruisci(k, A) {
      const qui = (i, fn) => A.zona(i, (z) => { k.gruppo({ ry: AZ }, () => fn(z)); });         // dentro: x a destra, z verso camera
      const anello = (n, y, a, b, d, giro) => Array.from({ length: n }, (_, i) => { const g = (i / n) * 2 * PI, q = 1 + (d || 0) * (i % 2 ? 1 : -1); return [Math.sin(g) * a * q, y + (giro ? giro(i) : 0), Math.cos(g) * b * q]; });
      // CORNUCOPIA — una conchiglia di lamiera piegata, aperta sulla piazza, e la frana d'armi che ne cola
      qui(0, (z) => {
        k.oggetto({ x: 6.6, z: -3.2, ry: 0.1, s: 1.14 }, () => { const n = 21, p = [], r = []; for (let i = 0; i <= n; i++) { const a = -1.5 + (n - i) * 0.44, e = 5.4 * Math.exp((i - n) * 0.105); p.push([Math.cos(a) * e, 7.4 + Math.sin(a) * e, (i / n) * 1.2]); r.push([e * 0.42, e * 0.42]); }
          p.push([-3.4, 2.3, 1.5], [-5.6, 2.9, 2.2]); r.push([2.4, 2.3], [3.3, 2.8]);
          for (let i = 0; i < p.length - 1; i += 2) { const q = p.slice(i, i + 3), w = r.slice(i, i + 3).map((v, j, l) => (j === l.length - 1 ? [v[0] * 1.14, v[1] * 1.14] : v)); if (q.length > 1) k.arto(q, w, { t: (i / 2) % 2 ? 'carta/tinta' : 'tinta/nero', lati: 9, su: [0, 0, 1] }); }
          k.arto([[-5.5, 2.88, 2.17], [-5.72, 2.93, 2.24]], [[3.2, 2.7], [3.2, 2.7]], { t: 'nero', lati: 9, su: [0, 0, 1], linea: 0 }); });
        const arma = (x, zz, rz, ry, s, fn) => k.oggetto({ x, z: zz, ry, rz, s, y: -0.4 }, fn);
        arma(9.6, 4.6, -0.34, 0.1, 0.95, () => { k.sagoma([[0, 0], [0.85, 1.2], [0.75, 4.8], [-0.75, 4.8], [-0.85, 1.2]], 0.34, { t: 'nero/scuro' }); k.sagoma([[-2, 4.6], [2, 4.6], [1.6, 5.5], [-1.6, 5.5]], 0.7, { t: 'tinta/nero' }); k.box(0.6, 1.8, 0.5, { y: 5.4, t: 'carta/scuro' }); k.prisma(6, 0.6, 0.6, 0.6, { y: 7.1, t: 'tinta/nero' }); });
        k.oggetto({ x: 10.2, z: 7.4, y: 0.25, ry: 1.42, rx: -PI / 2, s: 0.72 }, () => { k.arto([[0, 0, 0], [0, 6.6, 0]], 0.24, { t: 'nero', lati: 5 }); k.sagoma([[-0.3, 6.2], [-1.7, 6.2], [-2.1, 9.4], [-1.2, 7.4], [-0.3, 7.4], [0, 10.4], [0.3, 7.4], [1.2, 7.4], [2.1, 9.4], [1.7, 6.2]], 0.36, { t: 'nero/scuro' }); });
        arma(3.6, 4.2, -0.5, 0.2, 0.92, () => { k.arto([[0, 0, 0], [0, 6.4, 0]], 0.3, { t: 'nero', lati: 5 }); k.sagoma([[0.2, 4], [1.2, 4.3], [2.9, 3.2], [3.5, 5], [2.9, 6.8], [1.2, 5.7], [0.2, 6]], 0.4, { t: 'nero/scuro' }); k.sagoma([[-0.2, 4.4], [-1.9, 5], [-0.2, 5.6]], 0.36, { t: 'nero/scuro' }); });
        z.segni({ n: 22, t: 'nero', lungo: 1.4, largo: 0.12 });
      });
      // BOSCO — tre tronchi colossali spezzati, e il quarto buttato giù a fare da ponte
      const ceppo = (h, r) => { const n = 11, giu = [0.1, 0.5, 0, 0.7, 0.2, 0.4, 0, 0.55, 0.15, 0.8, 0.3], su = [1.3, 0.3, 2.2, 0.5, 1, 0.1, 1.7, 0.4, 3, 0.7, 0.2];
        k.pelle([anello(n, -0.4, r * 1.5, r * 1.5, 0.2), anello(n, 0.9, r * 1.08, r * 1.08, 0.08), anello(n, h * 0.6, r * 0.95, r * 0.95, 0.03), anello(n, h, r, r, 0, (i) => giu[i] * r * 0.8)], { t: 'tinta/nero' });
        k.pelle([anello(n, h - 0.3, r * 0.86, r * 0.86), anello(n, h + r * 0.35, r * 0.74, r * 0.74, 0, (i) => su[i] * r * 0.62)], { t: 'carta/tinta' });
        for (let i = 0; i < 6; i++) k.gruppo({ ry: i * 1.05 + 0.3 }, () => k.sagoma([[-0.2, h * (0.12 + (i % 3) * 0.16)], [0.16, h * 0.34], [0.04, h * (0.62 + (i % 2) * 0.24)]], 0.12, { z: r * 0.99, t: 'nero', linea: 0 })); };
      qui(1, () => {
        k.oggetto({ x: 11.6, z: -0.6, rz: 0.06 }, () => ceppo(7.4, 1.8)); k.oggetto({ x: 14.4, z: 2.6, rz: -0.09 }, () => ceppo(4.2, 1.7)); k.oggetto({ x: 9.6, z: 4.2, rz: 0.04 }, () => ceppo(1.6, 1.7));
        k.oggetto({ x: -9.5, z: 0.4 }, () => { k.arto([[3.4, 0.9, 4.2], [0, 1.4, 0.6], [-5, 1.9, -3.6]], [1.5, 1.35, 1.1], { t: 'tinta/nero', lati: 9 }); k.arto([[3.38, 0.9, 4.18], [3.6, 0.9, 4.4]], 1.15, { t: 'carta', lati: 9, linea: 0 }); k.arto([[0.4, 1.8, 1], [1, 3.6, 0.6], [2, 4.4, 0.4]], [0.5, 0.36, 0.05], { t: 'tinta/nero', lati: 5 }); });
      });
      // FIUME — la rapida taglia la lastra e precipita dal bordo (l'acqua e la ruota: vedi vivo); qui la diga e i pali
      qui(2, () => {
        for (const [d, da, a2, l, t] of [[-0.75, 0.3, 1, 0.2, 'nero'], [0.1, 0, 0.62, 0.26, 'tinta'], [0.75, 0.42, 1, 0.16, 'nero'], [-0.3, 0.62, 1, 0.3, 'tinta']]) k.nastro(Array.from({ length: 9 }, (_, i) => { const e = (da + (a2 - da) * (i / 8)) * (CORSO.length - 1), j = Math.min(CORSO.length - 2, Math.floor(e)), f = e - j; return [CORSO[j][0] + (CORSO[j + 1][0] - CORSO[j][0]) * f + d, CORSO[j][1] + (CORSO[j + 1][1] - CORSO[j][1]) * f]; }), [0.02, l * 0.6, l, l, l, l, l, l, l], { t, alta: 0.12 });
        k.gruppo({ x: CORSO[4][0], z: CORSO[4][1] + 0.86 }, () => { k.arto([[-1.9, -0.34, -0.42], [1.9, -0.34, -0.42]], 0.5, { t: 'carta', linea: 0.6 }); [[-1.55, 0.5, 5.4, 'carta'], [-0.95, 0.34, 3.4, 'nero'], [-0.4, 0.5, 6, 'tinta'], [0.25, 0.4, 4.4, 'nero'], [0.8, 0.5, 5.6, 'carta'], [1.4, 0.36, 3.8, 'tinta']].forEach(([x, w, h, t], i) => k.sagoma([[x - w / 2, -0.4], [x + w / 2, -0.4], [x + w * 0.4, -h], [x, -h - 1], [x - w * 0.6, -h * 0.9]], 0.2 + (i % 2) * 0.24, { t, linea: 0.5 })); });
        k.oggetto({ x: 2.6, z: -3.5, ry: 0.36 }, () => { for (const s of [-1, 1]) { k.arto([[-1.7, -0.2, s * 1.35], [0, 3.6, s * 1.15]], 0.3, { t: 'nero', lati: 5 }); k.arto([[1.7, -0.2, s * 1.35], [0, 3.6, s * 1.15]], 0.3, { t: 'nero', lati: 5 }); } k.arto([[0, 3.5, -1.6], [0, 3.5, 1.6]], 0.34, { t: 'carta/nero', lati: 6 }); });
      });
      // PALUDI — cinque radici come dita attorno a un occhio d'acqua nera; davanti, la prima freccia: quella che ha mancato
      qui(3, () => {
        const oc = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * 2 * PI; return [Math.cos(a) * 5.2, Math.sin(a) * 2.7 * Math.pow(Math.abs(Math.sin(a)), 0.4)]; });
        k.oggetto({ x: -3.8, z: -2.4, ry: 0.16 }, () => { k.macchia(oc.map((p) => [p[0] * 1.14, p[1] * 1.2]), { t: 'carta', alta: 0.05 }); k.macchia(oc, { t: 'nero', alta: 0.09 }); k.prisma(16, 2, 2, 0.02, { y: 0.12, t: 'tinta', linea: 0, luce: 0.6 }); k.sagoma([[-0.45, 0], [0, 1.7], [0.45, 0], [0, -1.7]], 0.02, { rx: PI / 2, y: 0.17, t: 'nero', linea: 0 }); k.prisma(6, 0.4, 0.4, 0.02, { x: 0.9, z: -0.8, y: 0.2, t: 'carta', linea: 0, luce: 1 });
          for (let i = 0; i < 5; i++) { const x = -5 + i * 2.5, h = [4.6, 6.8, 7.8, 6.6, 4.2][i], zz = -2.6 - [0, 0.9, 1.2, 0.9, 0][i]; k.arto([[x * 1.25, -0.6, zz - 1.6], [x * 1.18, h * 0.62, zz - 1.1], [x * 1.02, h, zz + 0.9], [x * 0.84, h * 0.76, zz + 2.9], [x * 0.7, h * 0.34, zz + 3.7]], [1.15, 0.86, 0.78, 0.52, 0.05], { t: 'tinta/nero' }); } });
        k.oggetto({ x: -6, z: 6.6 }, () => k.gruppo({ y: -1.3, ry: YAW, rz: -1.16, s: 0.95 }, () => k.gruppo({ x: -12 }, () => freccia(k, 12))));
      });
      // ROVINE — la testa di una statua, caduta su un fianco e mezza sepolta
      qui(4, () => {
        k.oggetto({ x: -6, z: -3.2, y: 1.9, s: 1.26 }, () => k.gruppo({ ry: 0.12, rx: -0.3, rz: 1.25 }, () => { const t = 'carta/tinta', n = 14;
          const giro = (y, a, d, f) => Array.from({ length: n }, (_, i) => { const g = (i / n) * 2 * PI, c = Math.cos(g), s = Math.sin(g), e = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.8); return [e(s) * a, y, c > 0 ? e(c) * f : e(c) * d]; });
          k.pelle([giro(-6.4, 2.1, 2.2, 1), giro(-3.6, 1.8, 2.2, 1.3), giro(-3.2, 1.7, 2.3, 2.9), giro(-2.5, 2.2, 2.5, 3.3), giro(-1.2, 2.7, 2.9, 3.1), giro(0.2, 3.05, 3.3, 2.9), giro(1.2, 3.1, 3.5, 2.8), giro(1.55, 3.15, 3.5, 3.3), giro(2.8, 3.1, 3.5, 3.1), giro(4.4, 2.2, 2.6, 2), giro(5, 0.8, 1, 0.7)], { t });
          k.facce([[[-0.8, -0.5, 2.9], [0.8, -0.5, 2.9], [0, -0.4, 4.3]], [[-0.8, -0.5, 2.9], [0, -0.4, 4.3], [0, 1.7, 3.4], [-0.35, 1.7, 3]], [[0, -0.4, 4.3], [0.8, -0.5, 2.9], [0.35, 1.7, 3], [0, 1.7, 3.4]]], { t });
          for (const s of [-1, 1]) { k.sagoma([[s * 0.7, 0.7], [s * 1.5, 1.15], [s * 2.4, 0.8], [s * 1.5, 0.4]], 0.24, { z: 2.75, t: 'nero', linea: 0.7 }); k.prisma(8, 0.7, 0.7, 0.4, { x: s * 3.1, y: 0.3, z: -0.4, rz: PI / 2, t: 'carta/nero' }); }
          k.arto([[-1.15, -1.5, 2.85], [0, -1.3, 3.35], [1.15, -1.5, 2.85]], [[0.2, 0.1], [0.34, 0.3], [0.2, 0.1]], { t: 'tinta/nero', lati: 6 }); k.arto([[-0.95, -1.9, 2.9], [0, -1.95, 3.45], [0.95, -1.9, 2.9]], [[0.2, 0.1], [0.34, 0.3], [0.2, 0.1]], { t: 'tinta/nero', lati: 6 });
          for (let i = 0; i < 9; i++) { const a = -1.75 + i * 0.4375; k.prisma(6, 0.85, 0.5, 0.8, { x: Math.sin(a) * 3.1, y: 2.9 - Math.abs(i - 4) * 0.28, z: Math.cos(a) * 3.1, ry: a, rx: PI / 2, t: 'tinta/nero' }); } }));
      });
      // ALTOPIANO — tre lame di roccia inclinate come una corona, e in mezzo l'altare
      qui(5, () => {
        const lama = (x, zz, h, rz, ry) => k.oggetto({ x, z: zz, rz, ry, y: -0.6 }, () => { k.pelle([[[-2, 0, 0], [0.2, 0, 1.3], [2, 0, 0], [0, 0, -1.3]], [[-1.8, h * 0.5, 0], [0.3, h * 0.55, 1], [1.7, h * 0.62, 0], [0, h * 0.55, -0.8]], [[-0.8, h, 0], [-0.8, h, 0], [-0.8, h, 0], [-0.8, h, 0]]], { t: 'tinta/nero' }); });
        lama(-5.6, -5, 8.6, 0.3, 0.3); lama(1.4, -7, 11.5, -0.04, 0); lama(5, -5.6, 8.4, -0.26, -0.3);
        k.oggetto({ x: -1.9, z: -5.2 }, () => { k.tronco(5, 3, 4.4, 2.6, 0.9, { t: 'tinta/nero' }); k.tronco(3.2, 2, 2.4, 1.5, 2.9, { y: 0.9, t: 'nero' }); k.box(4.6, 0.7, 2.6, { y: 3.8, t: 'tinta/nero' }); k.prisma(6, 0.9, 0, 2.7, { y: 4.5, t: 'carta', luce: 1 }); });
      });
    },
    vivo(A) {
      const L = A.L, [cx, cz] = W(COCCA[0], COCCA[2]), v3 = (a, b, t) => a + (b - a) * t;
      // IL CORPO: busto, mantella, il braccio che regge l'arco e l'arco stesso. Il resto è appeso a lui
      const corpo = A.mobile(-1, { x: cx, y: COCCA[1], z: cz, ry: AZ + YAW, rz: GIU, s: S, bordo: 2.4 }, (k) => {
        k.arto([[4, -40, -10], [1, -20, -6], [-0.5, -10, -4.4], [-0.5, -5, -4], [-0.8, -1, -3.6], [-1, 2, -3]], [[9, 5.4], [8.4, 5], [8.8, 5.2], [8.6, 4.6], [5, 3.4], [2, 2]], { t: BUIO, lati: 9, su: [0, 0, 1] });
        // mantella: scende dalle spalle e finisce a punte
        const an = (y, a, b, cxx, czz, d) => Array.from({ length: 14 }, (_, i) => { const g = (i / 14) * 2 * PI; return [cxx + Math.sin(g) * a, y - (d || 0) * (i % 2), czz + Math.cos(g) * b]; });
        k.pelle([an(-9, 10, 6.6, -0.6, -3.8, 4.4), an(-5.4, 10, 6.2, -0.6, -3.8), an(-2.4, 7.8, 5, -0.6, -3.6), an(1, 3.4, 3, -1, -3)], { t: PANNO });
        const cinghia = [[-7.4, -2.2, 1.2], [-3, -5, 2.6], [2, -8.6, 2.8], [5.6, -12, 1.4]]; k.arto(cinghia, [[0.9, 0.3], [0.9, 0.3], [0.9, 0.3], [0.9, 0.3]], { t: 'nero', su: [0, 0, 1], lati: 4 }); k.prisma(6, 1, 0.8, 0.5, { x: -0.8, y: -6.6, z: 2.6, rx: PI / 2, t: 'carta/scuro' });
        // braccio dell'arco, bracciale, pugno
        k.arto([[4.5, -4.2, -3.8], [7.6, -3.8, -2.6], [10.6, -2.6, -1.6], [12.6, -1.6, -1], [15.6, -0.3, -0.5]], [[3.3, 3], [3, 2.8], [2.1, 2.1], [2.4, 2.3], [1.3, 1.4]], { t: BUIO, lati: 7 });
        k.arto([[10.6, -2.5, -1.5], [14.8, -0.6, -0.6]], [2.75, 1.75], { t: 'carta/tinta', lati: 7 });
        k.gruppo({ x: IMP - 18.5 }, () => { k.arto([[16.6, -0.3, -0.7], [18.2, 0, -0.7], [19, 0, -0.6]], [[1.7, 1.1], [2.3, 1.2], [2, 0.9]], { t: PANNO, su: [0, 0, 1] });
          for (let i = 0; i < 4; i++) { const y = 1.5 - i * 1.02; k.arto([[18.4, y, -1], [20.1, y, -0.9], [20.4, y - 0.05, 0.5], [19.3, y - 0.1, 1.25], [18.4, y - 0.1, 1]], [0.56, 0.58, 0.56, 0.5, 0.3], { t: PANNO, lati: 5 }); }
          k.arto([[17.6, 1.6, -0.6], [18.4, 2.5, 0.5], [19.6, 2.3, 1.2]], [0.7, 0.58, 0.35], { t: PANNO, lati: 5 }); });
        // l'arco: due lame piatte
        k.gruppo({ x: IMP + 0.6 }, () => { for (const s of [1, -1]) k.sagoma([[-0.6, 0], [0.7, 0], [1.5, 2.6 * s], [1.3, 6.6 * s], [-0.8, 10.8 * s], [-4.6, 14 * s], [-5.4, 17 * s], [-6.8, 13.8 * s], [-3.2, 9.8 * s], [-1.3, 6 * s], [-0.6, 2.6 * s]], 0.9, { t: 'nero/scuro' }); k.box(1.5, 5, 1.3, { y: -2.5, t: 'nero' }); for (const s of [1, -1]) { k.box(3, 0.7, 1.2, { x: 0.35, y: s * 5 - 0.35, rz: s * 0.1, t: 'carta/tinta' }); k.box(3, 0.7, 1.2, { x: -0.9, y: s * 9 - 0.35, rz: s * 0.3, t: 'carta/tinta' }); } });
      });
      // LA TESTA: cappuccio a goccia, buio dentro, un occhio aperto
      const goccia = [[0, 1.25], [0.56, 0.82], [0.92, 0.26], [0.95, -0.36], [0.66, -0.9], [0, -1.12], [-0.66, -0.9], [-0.95, -0.36], [-0.92, 0.26], [-0.56, 0.82]];
      const testa = A.mobile(-1, { x: -1.4, y: 4.6, z: -2.6, ry: PI / 2 - 0.42, dove: corpo, bordo: 2.4 }, (k) => {
        const g = (z, w, h, y, x) => goccia.map((p) => [p[0] * w + (x || 0), p[1] * h + y, z - p[1] * 0.5]);
        k.pelle([g(2.2, 2.9, 3.4, 0), g(3.8, 3.7, 4.3, 0.1), g(1.8, 4.5, 4.9, 0.3), g(-1.4, 4.6, 4.9, 1, -0.3), g(-4.2, 3.2, 3.6, 2.8, -1.2), g(-6.6, 1.5, 2, 4.6, -2.6)], { t: PANNO });
        k.sagoma(goccia.map((p) => [p[0] * 2.95, p[1] * 3.45]), 0.2, { z: 2.5, rx: 0.14, t: 'nero', linea: 0 });
        k.arto([[0, -3.3, 2.3], [0, -1.7, 2.8], [0, 0.2, 3], [0, 1.7, 2.9], [0, 2.5, 2.6]], [[1, 0.8], [2, 1.2], [2.55, 1.3], [2.4, 1.2], [1.6, 0.8]], { t: 'scuro/nero', lati: 10, su: [0, 0, 1], linea: 0.6 });
        k.facce([[[-0.55, -1, 3.9], [0.55, -1, 3.9], [0, -0.8, 5.3]], [[-0.55, -1, 3.9], [0, -0.8, 5.3], [0, 1.2, 4.3]], [[0, -0.8, 5.3], [0.55, -1, 3.9], [0, 1.2, 4.3]]], { t: 'tinta/nero', linea: 0.6 });
        k.gruppo({ x: -1.35, y: 0.45, z: 4.12, ry: -0.3 }, () => { k.sagoma([[-1.35, 0.35], [-0.6, -0.5], [0.45, -0.55], [1, -0.2], [0.5, 0.35], [-0.5, 0.75]], 0.3, { t: 'carta', linea: 0, luce: 1 }); k.prisma(8, 0.36, 0.36, 0.12, { x: 0.1, y: -0.03, z: 0.12, rx: PI / 2, t: 'nero', linea: 0 }); k.sagoma([[-1.7, 0.75], [-0.5, 0.75], [1.15, -0.1], [1.2, 0.5], [-0.4, 1.5], [-1.7, 1.35]], 0.6, { z: 0.15, t: 'nero', linea: 0 }); });
        k.sagoma([[0.75, 1.9], [1.15, 1.7], [1.9, -1.4], [1.7, -1.5]], 0.3, { z: 4.05, ry: 0.2, t: 'carta', linea: 0, luce: 0.6 });      // l'altro è una cicatrice
      });
      const coda = M.telo(L, { nu: 9, nv: 2, dove: testa, tono: 'tinta/nero', rovescio: 'tinta/nero', bordo: 2.2, forma(u, v, t, p) { const o = Math.sin(t * 2.6 - u * 5) * u, w = (1 - u) * 2.1 + 0.05; p[0] = -2 - u * 9 + o * 1.3; p[1] = 4.4 + u * 3 - u * u * 4.4 + (v - 0.5) * w * 2.2 + Math.sin(t * 1.9 - u * 6.5) * u * 0.9; p[2] = -5 - u * 11; } });
      const manto = M.telo(L, { nu: 9, nv: 7, dove: corpo, tono: 'nero/nero', rovescio: 'scuro/nero', bordo: 2.4, forma(u, v, t, p) { const o = Math.sin(t * 1.5 - u * 4.4 + v * 2.2), punta = 1 - 0.3 * Math.abs(Math.sin(v * PI * 3.5)) * u; p[0] = -5 + v * 3 - u * (22 - v * 9) * punta; p[1] = -3.5 - v * 17 - u * (2 + v * 3) + o * u * 1.6; p[2] = -6.5 + u * 3 + o * u * 1.6; } });
      // IL BRACCIO CHE TIRA: omero, avambraccio, tre dita agganciate alla corda
      const tiro = A.mobile(-1, { dove: corpo, bordo: 2.4 }, (k) => {
        k.arto([[-5.6, -4.4, -3.4], [-9.4, -0.6, -1.6], [-12.4, 3.2, 0.6]], [3, 2.6, 1.8], { t: PANNO, lati: 7 });
        k.arto([[-13, 3.7, 0.8], [-9.6, 2.8, 1.5], [-6, 1.4, 1.5], [-3, 0.35, 1.2]], [[1.5, 1.6], [2.2, 2.2], [1.7, 1.7], [1.1, 1.2]], { t: BUIO, lati: 7 }); k.arto([[-8.4, 2.35, 1.55], [-5, 1.1, 1.4]], [2.15, 1.7], { t: 'carta/tinta', lati: 7 });
        // la mano: dorso verso chi guarda, tre dita ad artiglio sulla corda e il pollice contro la mandibola
        k.arto([[-3.6, 0.5, 1.2], [-2.2, 0.2, 1.4], [-0.6, 0, 1.5]], [[1.4, 0.9], [2, 0.95], [2.1, 0.7]], { t: PANNO, su: [0, 0, 1], lati: 8 });
        for (let i = 0; i < 4; i++) { const y = 1.55 - i * 1.02; k.arto([[-1, y, 1.6], [0.7, y * 1.06, 1.75], [1.5, y * 1.06, 0.8], [0.9, y * 1.02, -0.3]], [0.6, 0.6, 0.52, 0.24], { t: PANNO, lati: 5 }); }
        k.arto([[-2.6, 1.6, 1], [-1.2, 2.9, 0.7], [0.2, 3.1, 0.2]], [0.72, 0.58, 0.28], { t: PANNO, lati: 5 });
      });
      const dardo = A.mobile(-1, { dove: corpo, bordo: 2.2 }, (k) => freccia(k, LL));
      // la corda vera: dalle punte dell'arco alla cocca, segue la mano
      let x0 = 0; const px = IMP - 5, py = 15.4;
      const corda = M.telo(L, { nu: 2, nv: 1, spessore: 0.1, linea: 0.7, tono: 'carta/carta', rovescio: 'carta/carta', dove: corpo, forma(u, v, t, p) { const e = Math.abs(u - 0.5) * 2; p[0] = v3(x0, px, e) + (v - 0.5) * 0.36; p[1] = (0.5 - u) * 2 * py; p[2] = 0; } });
      // LA RAPIDA: attraversa la lastra in diagonale e cade nella fessura; LA RUOTA ci pesca dentro
      const f2 = A.lastre[2].y, salto = [CORSO[4][0], CORSO[4][1] + 0.2];
      A.acqua(2, { toni: ['carta', 'chiaro', 'nero', 'nero'], corsa: 1.6 }, (k) => { k.nastro(CORSO.map((p) => W(...p)), [2, 2.4, 2.6, 2.8, 3.2], { alta: 0.09 });
        const a = W(salto[0] - 1.6, salto[1]), b = W(salto[0] + 1.6, salto[1] - 0.2), c = W(salto[0] - 1.9, salto[1] + 0.5), d = W(salto[0] + 1.9, salto[1] + 0.3); k.facce([[[a[0], 0.09, a[1]], [c[0], -0.7, c[1]], [d[0], -0.7, d[1]], [b[0], 0.09, b[1]]], [[c[0], -0.7, c[1]], [c[0], -7, c[1]], [d[0], -7, d[1]], [d[0], -0.7, d[1]]]]); });
      const [rx, rz] = W(2.6, -3.5), ruota = A.mobile(2, { x: rx, y: 3.5, z: rz, ry: AZ + 0.36, bordo: 2 }, (k) => { for (const z of [-0.8, 0.8]) k.anello(2.7, 0.24, { z, t: 'carta/nero', giri: 16, lati: 4 }); for (let i = 0; i < 8; i++) k.gruppo({ rz: (i * PI) / 4 }, () => { k.box(0.34, 3.3, 0.3, { t: 'carta/tinta' }); k.box(1.1, 0.22, 2.2, { y: 2.9, t: 'tinta/nero' }); }); });
      return {
        aggiorna(dt, t) {
          x0 = -0.5 - Math.sin(t * 0.7) * 0.7; const f = Math.sin(t * 17) * 0.004 + Math.sin(t * 1.3) * 0.006;
          tiro.position.x = dardo.position.x = x0; dardo.rotation.set(0, f, Math.sin(t * 13) * 0.004); corda.aggiorna(t); coda.aggiorna(t); manto.aggiorna(t);
          corpo.rotation.z = GIU + Math.sin(t * 0.35) * 0.012; testa.rotation.x = Math.sin(t * 0.5) * 0.04; ruota.rotation.z = t * 0.5;
        },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
