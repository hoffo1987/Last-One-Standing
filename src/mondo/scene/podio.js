/* Last One Standing — il podio dell'esito (src/mondo/scene/podio.js).
 * Il colosso: LA MANO. Un avambraccio enorme esce da un mare d'inchiostro e solleva sul palmo chi ha vinto; le dita gli si
 * aprono dietro come una corona irregolare. Dall'alto un'altra mano, nera, cala la corona spezzata in otto pezzi. Attorno, le
 * mani di chi non ce l'ha fatta: se i vincitori sono più d'uno salgono anche loro, col palmo aperto. Tra le onde, le carte dei caduti. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const T = M.T, PELLE = 'tinta/nero', OMBRA = 'scuro/nero', OSSO = 'carta/chiaro';
  const { sin, cos, PI, abs, max } = Math, gr = PI / 180;
  const piu = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sca = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norma = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, vett = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  /* un dito: parte da p e segue tre direzioni, una per falange. pal: da che parte sta il polpastrello. Nocche larghe, falangi
   * magre, le pieghe nere all'interno, l'unghia che sporge dalla punta */
  const dito = (k, p, dir, lun, r, pal, o) => {   // o.da: da dove viene l'osso, dentro il palmo (senza: dritto dietro la nocca)
    const D = dir.map(norma), pts = [o.da || piu(p, D[0], -r * 0.9), p], rag = [[r * (o.da ? 1 : 0.8), r * 0.7], [r * 1.12, r * 1.08]]; let q = p; const nodi = [], nor = (d) => norma(piu(pal, d, -sca(pal, d)));
    D.forEach((d, i) => { const l = lun[i], w = r * (1 - i * 0.13), n = nor(d);
      pts.push(piu(piu(q, d, l * 0.42), n, w * 0.1)); rag.push([w * 0.88, w * 0.86]);
      if (i < D.length - 1) { pts.push(piu(q, d, l * 0.82)); rag.push([w * 0.9, w * 0.84]); q = piu(q, d, l); pts.push(piu(q, n, -w * 0.12)); rag.push([w * 1.04, w * 1.02]); nodi.push([q, norma(piu(d, D[i + 1], 1)), w]); }
      else { pts.push(piu(q, d, l * 0.78), piu(piu(q, d, l), n, w * 0.12)); rag.push([w * 0.78, w * 0.68], [w * 0.3, w * 0.24]);
        const s = (a, h) => piu(piu(q, d, l * a), n, -w * h); k.arto([s(0.4, 0.62), s(0.78, 0.66), s(1.2, 0.3)], [[w * 0.5, w * 0.16], [w * 0.56, w * 0.16], [w * 0.22, w * 0.05]], { t: o.unghia || OSSO, lati: 4, su: n, linea: 0.7, fase: PI / 4 }); } });
    k.arto(pts, rag, { t: o.t, lati: 8, su: nor(D[0]) });
    nodi.forEach(([c, d, w]) => { const n = nor(d), u = vett(d, n), a = piu(c, n, w * 0.92); k.arto([piu(piu(a, u, -w * 0.72), n, -w * 0.3), piu(a, d, w * 0.08), piu(piu(a, u, w * 0.72), n, -w * 0.3)], [0.02, [w * 0.13, w * 0.1], 0.02], { t: 'nero', lati: 4, linea: 0, su: n }); });
  };
  // le cinque dita di un palmo aperto verso l'alto: base, giro, quanto pende in fuori, alzate delle tre falangi (gradi), lunghezze, raggio
  const DITA = [
    { p: [-4, 4.1, -3.7], a: -36, f: -0.55, e: [40, 66, 92], l: [3.9, 2.9, 2.5], r: 1.28 },
    { p: [-1.5, 4.5, -4.6], a: -18, f: -0.36, e: [44, 72, 100], l: [5.1, 3.8, 3], r: 1.46 },
    { p: [1.1, 4.6, -4.8], a: 0, f: -0.12, e: [38, 70, 96], l: [5.3, 3.9, 3], r: 1.5 },
    { p: [3.7, 4.3, -4.2], a: 28, f: 0.4, e: [48, 76, 104], l: [5, 3.8, 3], r: 1.48 },
  ], POLLICE = { p: [4, 2.7, 1.5], d: [[0.86, 0.42, -0.3], [0.5, 0.84, -0.22], [0.2, 1, 0.05]], l: [3.4, 3.3, 3], r: 1.72 };
  const verso = (g, e) => { const c = cos(e * gr), s = sin(e * gr); return [sin(g.a * gr) * c + g.f * s, s, -cos(g.a * gr) * c]; };
  const indice = (k, i, da, t, piega) => { const g = DITA[i]; dito(k, piu(g.p, da, -1), g.e.map((e, j) => verso(g, e + (piega || 0) * (j + 1))), g.l, g.r, [-g.f * 0.6, 0.35, 1], { t, unghia: t === PELLE ? 'nero' : OSSO }); };
  const pollice = (k, da, t) => dito(k, piu(POLLICE.p, da, -1), POLLICE.d, POLLICE.l, POLLICE.r, [-1, 0.2, 0.3], { t, unghia: t === PELLE ? 'nero' : OSSO });
  /* palmo, polso e braccio in un corpo solo. Ogni sezione: centro, inclinazione (0 = il braccio sale, 78 = il palmo guarda il cielo),
   * mezza larghezza, spessore verso il palmo, conca, rialzo del pollice, rialzo opposto, spessore del dorso */
  const sezione = ([x, y, z, g, a, p, c, m, i, b]) => { const s = sin(g * gr), q = cos(g * gr); return [[-1, 0], [-0.8, p * 0.8 + i], [-0.42, p - c * 0.55], [0, p - c], [0.4, p - c * 0.5], [0.76, p * 0.85 + m], [1, 0.05], [0.84, -b * 0.72], [0.36, -b], [-0.36, -b], [-0.84, -b * 0.72]].map(([u, v]) => [x + u * a, y + v * s, z + v * q]); };
  const BRACCIO = [[7.4, -34, 2, 0, 4.6, 3.6, 0, 0, 0, 3.6], [5, -20, 3.4, 0, 4.4, 3.4, 0, 0, 0, 3.4], [2.6, -10, 4.8, 0, 3.9, 2.9, 0, 0, 0, 2.9], [1, -4.6, 5.6, 2, 3, 2.1, 0.1, 0, 0, 2.2], [0.35, -1.9, 5.9, 10, 2.65, 1.75, 0.15, 0, 0, 1.9],
    [0.1, 0, 5.7, 34, 2.95, 1.8, 0.1, 0.2, 0.2, 1.8], [0, 1.35, 4.5, 62, 3.85, 1.7, 0.2, 0.5, 0.4, 1.6], [0.1, 1.85, 2.5, 70, 4.9, 1.6, 0.55, 0.95, 0.5, 1.5], [0, 2.5, 0, 72, 5.3, 1.55, 0.5, 0.5, 0.45, 1.4], [-0.1, 3.4, -2.6, 70, 5.4, 1.4, 0.35, 0.2, 0.3, 1.25], [-0.1, 4.2, -4.6, 68, 4.9, 0.9, 0.1, 0, 0, 0.9]];
  const SEZ = BRACCIO.map(sezione);
  // un punto sulla pelle del palmo: i corre dal polso (5) alle dita (10), j dal bordo opposto (1) al pollice (5); su: quanto sporge
  const pelle = (i, j, su) => { const a = Math.min(9, Math.floor(i)), b = Math.min(4, Math.floor(j)), u = i - a, v = j - b, g = (BRACCIO[a][3] * (1 - u) + BRACCIO[a + 1][3] * u) * gr, q = [0, 1, 2].map((c) => (SEZ[a][b][c] * (1 - v) + SEZ[a][b + 1][c] * v) * (1 - u) + (SEZ[a + 1][b][c] * (1 - v) + SEZ[a + 1][b + 1][c] * v) * u); return [q[0], q[1] + su * sin(g), q[2] + su * cos(g)]; };
  // una linea della mano: un solco d'inchiostro che si assottiglia alle due estremità
  const solco = (k, pts, w) => { const f = [], n = pts.length - 1, P = []; for (let q = 0; q <= n; q++) for (let h = 0; h < (q < n ? 3 : 1); h++) { const e = h / 3, a = pts[q], b = pts[Math.min(n, q + 1)]; P.push([a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]); } for (let q = 0; q < P.length - 1; q++) { const L = (x) => w * sin(PI * (x / (P.length - 1))), a = P[q], b = P[q + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / d, ny = -(b[0] - a[0]) / d, A = L(q) + 0.004, B = L(q + 1) + 0.004, g = [pelle(a[0] - nx * A, a[1] - ny * A, 0.13), pelle(a[0] + nx * A, a[1] + ny * A, 0.13), pelle(b[0] + nx * B, b[1] + ny * B, 0.13), pelle(b[0] - nx * B, b[1] - ny * B, 0.13)]; f.push(g, g.slice().reverse()); } k.facce(f, { t: 'nero', linea: 0 }); };
  const braccio = (k, t, tp) => { k.pelle(SEZ, { t, aperto: 1 });   // finisce aperto venti unità sotto il pelo dell'inchiostro
    // il dorso: quattro tendini dalle nocche al polso, sottili, che si leggono anche nel nero
    for (const [j, x] of [[7.25, 3.4], [8.15, 1.1], [8.85, -1.3], [9.75, -3.8]]) { const g = (i, u) => { const a = Math.floor(i), v = i - a, b = Math.floor(u), w = u - b, q = [0, 1, 2].map((c) => (SEZ[a][b][c] * (1 - w) + SEZ[a][b + 1][c] * w) * (1 - v) + (SEZ[a + 1][b][c] * (1 - w) + SEZ[a + 1][b + 1][c] * w) * v), e = (BRACCIO[a][3] * (1 - v) + BRACCIO[a + 1][3] * v) * gr; return [q[0], q[1] - 0.04 * sin(e), q[2] - 0.04 * cos(e)]; }, m = 8.5 + (j - 8.5) * 0.8; k.arto([g(9.55, j), g(8, j), g(6.5, (j + m) / 2), g(5.4 + abs(x) * 0.1, m)], [[0.1, 0.05], [0.24, 0.12], [0.18, 0.1], [0.02, 0.02]], { t: t === PELLE ? 'tinta/scuro' : 'scuro/scuro', lati: 4, linea: 0, su: [0, 1, -0.4] }); }
    for (const a of [-0.9, 0.75]) k.arto([[a * 0.6 + 0.4, 0.4, 7.35], [a + 0.5, -2, 7.66], [a * 1.1 + 1, -4.8, 7.72]], [0.02, [0.12, 0.16], 0.02], { t: 'nero', lati: 4, linea: 0, su: [0, 0, 1] });   // i tendini del polso
    // il palmo in piena luce: una pezza più chiara che non arriva ai bordi, così si legge che è un piano e non una parete
    if (tp) { const f = [], n = 9, R = (x) => [1.35 + 1.1 * Math.pow(1 - x, 4), 4.75 - 0.95 * Math.pow(1 - x, 3)], g = (a, b) => { const x = a / n, [l, m] = R(x); return pelle(6.25 + x * 3.6, l + (m - l) * b / 6, 0.07); }; for (let a = 0; a < n; a++) for (let b = 0; b < 6; b++) f.push([g(a, b), g(a, b + 1), g(a + 1, b + 1), g(a + 1, b)]); k.facce(f, { t: tp, linea: 0 }); }
    solco(k, [[9.6, 4.6], [8.9, 3.7], [7.9, 3.25], [6.9, 3.3], [6, 3.7]], 0.1); solco(k, [[9.2, 4.3], [8.7, 3.1], [8.3, 1.5]], 0.09); solco(k, [[9.5, 1.3], [9.35, 2.5], [9.75, 3.6]], 0.08); };   // vita, testa, cuore
  // il polsino: una corolla di stoffa strappata attorno al braccio, a punte diseguali
  const polsino = (k, x, y, z, r, h, n, t, o) => { const f = []; for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, b = ((i + 1) / n) * PI * 2, m = (a + b) / 2, q = h * (0.55 + k.rnd() * 0.9), g = (w, s, e) => [x + sin(w) * s, y + e, z + cos(w) * s * 0.84], A = g(a, r, -h * 0.5), B = g(b, r, -h * 0.5), C = g(b, r * 1.22, h * 0.1), D = g(a, r * 1.22, h * 0.1), E = g(m + 0.1, r * 1.62, q); f.push([A, B, C, D], [D, C, E], [B, A, D, C], [C, D, E]); } k.facce(f, Object.assign({ t }, o)); };

  /* ---------- i posti ----------
   * Il primo è il palmo grande, gli altri le mani attorno. A ogni esito il sito chiama
   * vivo.vincitori(n): salgono solo le mani che reggono qualcuno, le altre restano basse, tra le onde */
  const AZ = -0.28, vista = (l, y, d) => [l * cos(AZ) + d * sin(AZ), y, d * cos(AZ) - l * sin(AZ)];      // AZ: da dove si guarda chi ha vinto; vista: di lato e in profondità, viste da lì
  const gradini = [[0, 3.55, 0.2], vista(-8.7, 1.6, 5.6), vista(8.9, 1, 6), vista(-12.6, 4.6, -3), vista(12.4, 3.7, -4.6)], TAGLIA = [1, 0.58, 0.58, 0.6, 0.6];

  /* le onde: tre sipari di lame ricurve attorno al palco, ognuno un arco che scorre lungo se stesso. r: raggio; y: piede; h: altezza;
   * n: quante lame. CRESTA: una lama sola, per colonne: [piede, orlo x, orlo y, cima x, cima y]; tra orlo e cima c'è la schiuma */
  const ONDE = [{ r: 15, y: -9, h: 6.5, n: 15, v: 0.13 }, { r: 24, y: -8, h: 10.5, n: 13, v: -0.09 }, { r: 34, y: -7, h: 15, n: 12, v: 0.06 }], ARCO = 2.85;
  const CRESTA = [[0, 0, -0.04, 0, 0.02], [0.3, 0.32, 0.02, 0.28, 0.12], [0.55, 0.58, 0.2, 0.52, 0.36], [0.74, 0.8, 0.5, 0.74, 0.74], [0.84, 0.98, 0.72, 1.02, 0.98], [0.86, 1.03, 0.7, 1.42, 0.76], [0.86, 1.03, 0.66, 1.03, 0.66], [0.9, 0.9, 0, 0.9, 0]], NP = CRESTA.length;
  const alta = (o, a) => o.h * (0.34 + 0.66 * Math.min(1, abs(a) / 1.05)) * (abs(a) < 1.5 ? 1 : max(0.16, 1 - (abs(a) - 1.5) * 1.1)), piede = (o, a) => o.y + alta(o, a) * 0.3;      // al centro si abbassano, ai lati salgono: il palco resta aperto

  M.scenario('podio', {
    tinta: 42, linea: 2.2, spunta: 1500, cielo: { dipinto: null, disegno: 'raggi', disco: [0.16, 0.1, 0.36] }, sole: [0.42, 0.62, 0.66], luna: [-0.4, 0.66, 0.6], ombra: { centro: [0, 4, -2], raggio: 27 }, nebbia: [70, 170, 0, 5],
    pose: { base: { o: [0, 7.4, 0], r: 62, az: AZ, el: 0.1, fov: 30, asp: 1.2 }, eroe: { o: [0.4, 7.7, 0], r: 48, az: AZ, el: 0.07, fov: 30, asp: 1.02 }, larga: { o: [0, 5.6, 0], r: 66, az: -0.1, el: 0.17, fov: 30, asp: 1.25 }, basso: { o: [0, 9, 0], r: 34, az: -0.6, el: -0.12, fov: 34, roll: -0.12, asp: 1 } },
    gradini, altaFigura: 9, altaCarta: 6, altaPedina: 4.2,
    // i caduti: lapidi piantate dietro alle creste, da vicino a lontano, mai alle spalle del palmo né davanti
    caduti: (n) => { const c = Math.ceil(n * 0.42), b = Math.ceil((n - c) * 0.6), v = []; [n - c - b, b, c].forEach((m, i) => { const o = ONDE[i]; for (let j = 0; j < m; j++) { const s = j % 2 ? 1 : -1, q = (Math.floor(j / 2) + 0.5) / Math.ceil(m / 2), a = -AZ + s * ([0.62, 0.5, 0.36][i] + q * 1.02), R = o.r + 1.1; v.push([sin(a) * R, piede(o, a) + 0.3 + sin(j * 5 + i) * 0.5, -cos(a) * R]); } }); return v; },
    coriandoli: { centro: [0, 12, -2] },
    costruisci(k) {
      // IL BRACCIO — sale storto da destra; il palmo è una conca, la pelle è la tinta piena
      k.gruppo({ rit: 0.2 }, () => { k.st.perno = [4, -30, 3]; braccio(k, PELLE, 'chiaro/tinta'); { const o = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * PI * 2; return pelle(8 - cos(a) * 0.36 + 0.1, 3.15 + sin(a) * 1.55, 0.16); }); k.facce([o, o.slice().reverse()], { t: 'nero', linea: 0 }); }   // l'ombra di chi sta in piedi
        // il bracciale: otto maglie di carta strette al polso
        for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2 + 0.2; k.gruppo({ x: 0.75 + sin(a) * 2.95, y: -3.3, z: 5.75 + cos(a) * 2.35, ry: a, rz: 0.05 }, () => k.tronco(1.95, 0.5, 1.75, 0.5, 1.5, { t: OSSO })); }
        polsino(k, 1.9, -8.2, 5.1, 3.9, 3.6, 13, 'nero/scuro'); polsino(k, 2.3, -10.4, 5, 4.6, 4.4, 11, 'carta/tinta'); });
    },
    vivo(S) {
      // le dita del palmo grande respirano tutte insieme, e ognuna oscilla un poco per conto suo (il vento, che parte dalla sua nocca)
      const B = [0, 3.8, -4.4], dita = S.mobile({ x: B[0], y: B[1], z: B[2], bordo: 2.2 }, (k) => DITA.forEach((g, i) => k.gruppo({ vento: 0.16, rit: i * 0.2 }, () => { k.st.perno = piu(g.p, B, -1); indice(k, i, B, PELLE); })));
      const pol = S.mobile({ x: POLLICE.p[0], y: POLLICE.p[1], z: POLLICE.p[2], bordo: 2.2 }, (k) => pollice(k, POLLICE.p, PELLE));
      // le altre quattro mani: stesso corpo, più piccole, girate e specchiate; ognuna sale solo se c'è qualcuno da reggere
      const mani = [1, 2, 3, 4].map((i) => S.mobile({ bordo: 2 }, (k) => { const p = gradini[i], s = TAGLIA[i], d = i % 2 ? 1 : -1; k.gruppo({ x: p[0], y: p[1] - 3.45 * s, z: p[2], ry: AZ + d * 0.1, sx: s * -d, sy: s, sz: s, libero: 1 }, () => { braccio(k, OMBRA); for (let j = 0; j < 4; j++) indice(k, j, [0, 0, 0], OMBRA, [4, -5, 6, -2][(j + i) % 4]); pollice(k, [0, 0, 0], OMBRA); polsino(k, 1, -4.4, 5.25, 3.5, 3.4, 10, 'carta/tinta'); }); }));
      const GIU = [-7.4, -7.9, -9.6, -9.2], meta = GIU.slice(), quota = GIU.slice(), posa = (n, subito) => GIU.forEach((g, i) => { meta[i] = n > i + 1 ? 0 : g; if (subito) { quota[i] = meta[i]; mani[i].position.y = quota[i]; M.ombreNuove(S.L, 2); } });
      posa(1, true);
      // LA MANO DALL'ALTO — nera, esce dal bordo e lascia scendere la corona
      const cala = S.mobile({ x: 0.4, y: 14.8, z: 0, bordo: 2.2, ombra: false }, (k) => { const t = OMBRA, su = [0.3, 0.1, 1]; k.st.libero = 1;   // un corpo a sé: scende dal cielo, non tocca niente
        k.membro([[8, 23, -3.2], [6, 14, -2.2], [5, 10.2, -1.6], [4.1, 7.5, -1.2], [3.2, 5.1, -0.8], [3, 4.5, -0.7]], [[2, 1.7], [2, 1.7], [1.42, 1.2], [2.3, 1.25], [2.45, 1.05], [2.1, 0.75]], { t, lati: 10, su, n: 2 });
        // le quattro dita: ogni osso parte dal polso e si vede sul dorso; il pollice nasce da un monte di carne
        const D = [[[1.4, 4.9, -0.2], [[-0.62, -0.62, 0.1], [-0.42, -0.9, 0.1], [-0.05, -1, 0.05]], [2.5, 1.9, 1.5], 0.72, [0.4, -0.3, -1]], [[2.7, 4.3, -0.5], [[-0.2, -0.9, -0.2], [-0.2, -1, -0.1], [0.05, -1, 0.1]], [2.7, 2, 1.6], 0.74, [0, -0.2, -1]], [[4, 4.5, -0.9], [[0.2, -0.95, -0.2], [0.1, -1, 0], [-0.15, -1, 0.1]], [2.5, 1.9, 1.5], 0.7, [-0.2, -0.2, -1]], [[5.1, 5.2, -1.2], [[0.55, -0.8, -0.1], [0.35, -0.95, 0], [0.1, -1, 0]], [1.9, 1.4, 1.2], 0.6, [-0.4, -0.2, -1]]];
        D.forEach(([p, d, l, r, pal], i) => { const o = [3.95 + i * 0.32, 8.7 - i * 0.1, -0.55 - i * 0.12], m = piu(o, [p[0] - o[0], p[1] - o[1], p[2] + 0.2 - o[2]], 0.62); m[2] += 0.22; k.arto([o, m, p], [[0.1, 0.1], [r * 0.62, r * 0.6], [r * 1.02, r * 0.98]], { t, lati: 6, su, linea: 0.7 }); dito(k, p, d, l, r, pal, { t }); });
        k.membro([[4.7, 10, -1.3], [3.3, 8.6, -0.4], [2, 7.2, 0.3], [1.5, 6.9, 0.6]], [[1, 0.9], [1.25, 1], [0.95, 0.9], [0.6, 0.6]], { t, lati: 8, su, n: 2 }); dito(k, [2, 7.2, 0.3], [[-0.85, -0.4, 0.5], [-0.7, -0.75, 0.3]], [2.5, 2.2], 0.8, [0.6, -0.6, -0.5], { t, da: [3.2, 8.3, -0.4] });
        k.gruppo({ x: 5, y: 10.6, z: -1.6, rz: PI - 0.2 }, () => polsino(k, 0, -1.6, 0, 2.2, 2.6, 10, 'carta/tinta'));
        // da dove viene: una manica d'inchiostro strappata che sale, si assottiglia e svanisce fuori dal quadro
        k.membro([[6.2, 15.2, -2.3], [7.4, 20.5, -3], [10, 29, -4.5], [15, 37, -7], [22, 42.5, -11]], [[2.75, 2.45], [3.3, 3], [2.8, 2.5], [1.5, 1.4], 0.03], { t: 'nero/scuro', lati: 10, su, n: 3 }); k.gruppo({ x: 6.35, y: 16, z: -2.4, rz: PI - 0.24 }, () => { polsino(k, 0, -0.4, 0, 2.55, 3, 11, 'nero/scuro'); });
        for (const [a, b, l] of [[2.6, 0.6, 9], [-2.3, -0.4, 12], [0.4, -2.4, 7]]) k.arto([[7.4 + a * 0.5, 19, -3 + b * 0.5], [9.4 + a * 1.5, 20 + l * 0.55, -4 + b * 1.6], [12.4 + a * 1.7, 20 + l, -5.4 + b * 2.1]], [[0.9, 0.7], [0.55, 0.45], 0.02], { t: 'nero/scuro', lati: 5 }); });
      const corona = S.mobile({ dove: cala, bordo: 2.4, ombra: false }, (k) => { k.st.libero = 1; const R = 3.05, n = 8, g = (a, r, y) => [sin(a) * r, y, cos(a) * r]; for (let i = 0; i < n; i++) { const a0 = (i / n) * PI * 2 + 0.07, a1 = ((i + 1) / n) * PI * 2 - 0.07, h = i % 2 ? 1.5 : 2.3, A = [0, 1, 2, 3, 4].map((j) => a0 + (a1 - a0) * j / 4), H = [0.72, 0.8, h, 0.8, 0.72];
        const q = A.map((a, j) => [g(a, R, -0.5), g(a, R + (j === 2 ? 0.34 : 0), H[j]), g(a, R - 0.42 + (j === 2 ? 0.34 : 0), H[j]), g(a, R - 0.42, -0.5)]); k.pelle(q, { t: 'chiaro/scuro' }); } });
      // IL MARE — il fondo che ribolle e i tre sipari di lame
      const punto = (o) => (u, v, t, p) => { const q = Math.round(u * o.n * NP), i = Math.floor(q / NP), f = CRESTA[q % NP], c = t * abs(o.v), salto = Math.floor(c), s = o.v > 0 ? 1 : -1, forza = 0.7 + 0.3 * sin((i - salto) * 2.4 + o.r), r = v < 0.25 ? 0 : v < 0.75 ? 1 : 3;
        const a = s * ((i + f[r] + c - salto) / o.n * 2 - 1) * ARCO, H = alta(o, a); p[0] = sin(a) * o.r; p[2] = -cos(a) * o.r; p[1] = r ? piede(o, a) + f[r + 1] * forza * 0.8 * H : o.y - 8; };
      const teli = ONDE.map((o) => S.telo({ nu: o.n * NP, nv: 2, bordo: 1.6, ombra: false, linea: 0.6, tono: (u, v) => (v > 0.5 ? 'carta/carta' : 'nero/nero'), rovescio: (u, v) => (v > 0.5 ? 'carta/carta' : 'nero/nero'), forma: punto(o) }));
      teli.push(S.telo({ nu: 18, nv: 10, bordo: 1.4, ombra: false, linea: 0.5, tono: 'nero/nero', rovescio: 'nero/nero', forma(u, v, t, p) { const x = (u - 0.5) * 84, z = 24 - v * 58, c = x * 0.34 + z * 0.2 + t * 0.7, d = z * 0.5 - x * 0.12 - t * 0.5; p[0] = x; p[1] = -9.4 + (1 - abs(sin(c * 0.5))) * 1.9 + (1 - abs(sin(d * 0.5))) * 1.3; p[2] = z; } }));
      // il disco del cielo sta sempre dietro a chi ha vinto, da qualunque parte si guardi e su qualunque schermo
      const cielo = S.cielo, prima = cielo.onBeforeRender, C = new T.Vector3(), CENTRO = [0.2, 8.6, 0], RAGGIO = 10.6;
      cielo.onBeforeRender = (r, s, cam) => { if (prima) prima.call(cielo, r, s, cam); if (!cam || !cam.projectionMatrix) return; const e = cam.projectionMatrix.elements, u = cielo.material.uniforms; C.set(CENTRO[0], CENTRO[1], CENTRO[2]).applyMatrix4(cam.matrixWorldInverse); const d = -C.z; if (d < 1) return; C.applyMatrix4(cam.projectionMatrix); u.uDisco.value.set(C.x / 2 * u.uAsp.value, C.y / 2, RAGGIO * e[5] / d / 2, u.uDisco.value.w); };
      let ombre = 0, turno = false;
      return { vincitori(n) { posa(n, M.qui !== S.L || M.ridotto); }, aggiorna(dt, t) {
        dita.rotation.x = 0.02 + sin(t * 0.62) * 0.045; pol.rotation.set(0, 0, sin(t * 0.55 + 2.4) * 0.05);
        const k = 1 - Math.exp(-dt * 4.5); mani.forEach((m, i) => { quota[i] += (meta[i] - quota[i]) * k; m.position.y = quota[i] + (meta[i] < 0 ? sin(t * 0.7 + i * 2) * 0.45 : 0); });
        cala.position.y = 14.8 + sin(t * 0.5) * 0.32; cala.rotation.set(0, AZ * 0.7, sin(t * 0.37) * 0.025); corona.rotation.set(0.3, t * 0.32, -0.12, 'XZY');
        if (M.livello >= 2 || (turno = !turno)) teli.forEach((x) => x.aggiorna(t)); if (M.livello >= 2 && (ombre += dt) > 0.12) { ombre = 0; M.ombreNuove(S.L, 1); }
      } };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
