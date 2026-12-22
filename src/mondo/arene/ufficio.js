/* Last One Standing — Ufficio Open Space (src/mondo/arene/ufficio.js).
 * Il colosso: il Capo. Un completo di sartoria senza nessuno dentro e, piantato nel colletto, un sorriso da adesivo motivazionale
 * uguale davanti e dietro. La sua cravatta scende dal petto e diventa la strada dell'isola; una mano tiene il timbro sospeso sulla
 * sala stampanti, l'altra mostra tra due dita il foglietto che nessuno vuole. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const AZ = 0.62, C = Math.cos(AZ), S = Math.sin(AZ), PI = Math.PI;
  // si ragiona come si guarda: d = verso destra, v = verso la camera di base; q() li porta nel mondo
  const q = (d, v) => [d * C + v * S, v * C - d * S];
  const CAPO = [1.4, 0, -34], [X0, Z0] = q(CAPO[0], CAPO[2]), SC = 1.1, Y0 = 1.2, STORTO = -0.05;                          // dove sta il colosso
  const ABITO = 'nero/nero', PELLE = 'carta/tinta', CAMICIA = 'carta/chiaro';
  /* una mano: z avanti lungo le dita, y il dorso, il pollice dal lato "p" (1 o -1). dita: quattro [apertura, piega1, piega2, piega3] */
  const mano = (k, p, dita, pollice, t) => {
    k.arto([[0, 0, -2.6], [0, 0.15, -0.6], [0, 0.1, 1.6], [0, -0.05, 2.5]], [[1.7, 1.15], [2.5, 1.35], [2.9, 1.15], [2.7, 0.8]], { t, lati: 8 });
    dita.forEach((f, i) => { const x = p * (1.95 - i * 1.3), g = [1, 1.1, 1.02, 0.82][i]; let a = 0, b = f[0], c = [x, 0, 2.1]; const l = [c]; [2.1, 1.7, 1.3].forEach((n, j) => { a += f[j + 1]; c = [c[0] + Math.sin(b) * Math.cos(a) * n * g, c[1] - Math.sin(a) * n * g, c[2] + Math.cos(b) * Math.cos(a) * n * g]; l.push(c); }); k.arto(l, [0.84, 0.8, 0.72, 0.4], { t, lati: 7 }); });
    k.arto(pollice.map((c) => [c[0] * p, c[1], c[2]]), [1.1, 0.9, 0.76, 0.42], { t, lati: 6 });
  };
  // il gessato: righe sottili che corrono lungo una manica, dal lato che si vede. u: quanto stanno di lato (-1…1)
  const gessato = (k, pts, r, us) => us.forEach((u) => k.tubo(pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, w = r[i] * 0.97; return [p[0] - (y / l) * u * w, p[1] + (x / l) * u * w, p[2] + Math.sqrt(1 - u * u) * w + 0.1]; }), 0.13, { t: 'carta/chiaro', lati: 3, linea: 0 }));
  /* la cravatta: un nastro lungo una linea [d, y, v] con le righe in diagonale; w: mezza larghezza in ogni punto. o.sp: spessore
   * (senza, è dipinta a terra) · orlo e filo: bordo e suo tono · passo, piega, da, fino: ogni quanto le righe, quanto storte, da dove a dove */
  const cravatta = (k, linea, w, o) => {
    const n = 7, P = [], W = [], cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), z = linea.length;
    for (let i = 0; i < z - 1; i++) for (let j = 0; j < n + (i === z - 2 ? 1 : 0); j++) { const g = [Math.max(0, i - 1), i, i + 1, Math.min(z - 1, i + 2)].map((m) => linea[m]), t = j / n; P.push([0, 1, 2].map((m) => cr(g[0][m], g[1][m], g[2][m], g[3][m], t))); W.push(M.lerp(w[i], w[i + 1], t)); }
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(...[0, 1, 2].map((m) => P[i][m] - P[i - 1][m]))); const tutto = L[L.length - 1];
    const punto = (s, u, e) => { s = M.clamp(s, 0, tutto); let i = 1; while (i < L.length - 1 && L[i] < s) i++; const t = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), A = P[Math.max(0, i - 2)], B = P[Math.min(P.length - 1, i + 1)], c = [0, 1, 2].map((m) => M.lerp(P[i - 1][m], P[i][m], t)); let a = B[0] - A[0], h = B[1] - A[1], b = B[2] - A[2]; const l = Math.hypot(a, h, b) || 1; a /= l; h /= l; b /= l;
      let x = b, y = -a; const g = Math.hypot(x, y); if (g < 0.05) { x = 1; y = 0; } else { x /= g; y /= g; } const m = M.lerp(W[i - 1], W[i], t) * u, N = [-y * h, y * a - x * b, x * h]; if (N[1] < 0 || (Math.abs(N[1]) < 0.2 && N[2] < 0)) for (let r = 0; r < 3; r++) N[r] *= -1; const [X, Z] = q(c[0] + x * m + N[0] * e, c[2] + y * m + N[2] * e); return [X, c[1] + N[1] * e, Z]; };
    const sp = o.sp, giu = [], N = Math.ceil(tutto / 1.3); for (let i = 0; i <= N; i++) { const s = (i / N) * tutto; giu.push(sp ? [punto(s, -1, 0), punto(s, 1, 0), punto(s, 1, -sp), punto(s, -1, -sp)] : [punto(s, -1, 0), punto(s, 1, 0)]); }
    const faccia = (a, b, c, d) => { const g = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), h = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), f = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]); return g + (h * C + f * S) * 0.6 >= 0 ? [a, b, c, d] : [d, c, b, a]; };
    if (!sp && o.orlo) { const f = [], e = -0.012, m = (s, u, l) => { const a = punto(s, u, e), b = punto(s, 0, e), g = Math.hypot(a[0] - b[0], a[2] - b[2]) || 1; return [a[0] + (a[0] - b[0]) / g * l, a[1], a[2] + (a[2] - b[2]) / g * l]; }; for (let i = 0; i < N; i++) { const a = (i / N) * tutto, b = ((i + 1) / N) * tutto; f.push(faccia(m(a, -1, o.orlo), m(a, 1, o.orlo), m(b, 1, o.orlo), m(b, -1, o.orlo))); } k.facce(f, { t: o.filo || 'nero', linea: 0 }); }
    if (sp) k.pelle(giu, { t: o.t || 'tinta/scuro' }); else k.facce(giu.slice(1).map((b, i) => faccia(giu[i][0], giu[i][1], b[1], b[0])), { t: o.t || 'tinta/scuro', linea: 0 });
    const passo = o.passo || 4.2, piega = o.piega || 2.2, f = []; for (let s = (o.da || 0) + 0.4; s < tutto - (o.fino || 0); s += passo) for (let i = 0; i < 4; i++) { const u0 = -1 + i / 2, u1 = u0 + 0.5, e = o.alta || 0.05, a = s, l = 1.25; if (a + Math.min(u0, u1) * piega < 0 || a + l + Math.max(u0, u1) * piega > tutto) continue; f.push(faccia(punto(a + u0 * piega, u0, e), punto(a + u1 * piega, u1, e), punto(a + l + u1 * piega, u1, e), punto(a + l + u0 * piega, u0, e))); }
    if (f.length) k.facce(f, { t: o.righe || 'nero', linea: 0 });
  };

  // le piazze si scrivono come si vedono (dv: destra, verso camera, raggio) e diventano scarti dal centro della zona
  const POSTI = M.posti.ufficio, piazza = (i, d, v, r) => { const [x, z] = q(d, v); return [x - POSTI[i][0], z - POSTI[i][1], r]; };

  M.arena('ufficio', {
    terra: 'scuro/nero', bordo: 'carta/chiaro', fianco: 'nero', fianco2: 'scuro/nero', sentiero: 'carta', ponte: 'carta/scuro', segno: 'nero', bandiere: ['carta/chiaro', 'tinta/nero'], linea: 2.2,
    cielo: { dipinto: null, disegno: 'sbarre', piega: [1.5, 8, 0], disco: [0.02, 0.31, 0.285] }, sole: [0.74, 0.55, 0.25], luna: [-0.3, 0.6, 0.66],
    pose: { base: { o: [-3.2, 6.7, -5], r: 122, az: AZ, el: 0.42, fov: 30, asp: 1.18 }, bassa: { o: [-3, 8, -4], r: 102, az: 0.46, el: 0.2, fov: 30, asp: 1.32 }, alta: { o: [-5, 6, -9], r: 134, az: AZ, el: 0.92, fov: 30, asp: 1.25 } },
    zone: [
      { alta: -1.4, terra: 'carta/chiaro', segno: 'nero', lato: 0.1, sguardo: 0.42, distanza: 38, bordo: 'tinta/nero', piazza: piazza(0, 3.4, 16, 3.1) },        // sala riunioni
      { alta: 1, terra: 'nero', segno: 'carta', peso: 60, lato: -0.05, sguardo: 0.44, distanza: 36, piazza: piazza(1, -3.2, -0.6, 2.8) },                                            // open space
      { alta: 2.8, terra: 'carta/chiaro', segno: 'nero', lato: 0.05, sguardo: 0.34, distanza: 36, bordo: 'tinta/nero', piazza: piazza(2, -0.9, -12.4, 2.7) },           // cucina
      { alta: 0.2, terra: 'scuro/nero', segno: 'carta', lato: 0.05, sguardo: 0.42, distanza: 36, piazza: piazza(3, -11.6, 6.6, 3) },                                  // ufficio del direttore
      { alta: 2.4, terra: 'tinta/scuro', segno: 'nero', lato: 0.08, sguardo: 0.36, distanza: 36, piazza: piazza(4, -11.4, -5.6, 2.8) },                                // sala stampanti
      { alta: 2.2, terra: 'scuro/nero', segno: 'carta', lato: 0.12, sguardo: 0.52, distanza: 34, piazza: piazza(5, 13.4, -6.8, 2.9) },                                 // parcheggio
    ],
    costruisci(k, A) {
      // posa un oggetto della zona i nel punto (d, v) visto dalla camera
      const metti = (i, d, v, o, fn) => { const [x, z] = q(d, v), c = A.lastre[i].c; k.oggetto(Object.assign({ x: x - c[0], z: z - c[1], ry: AZ }, o, o.ry != null ? { ry: AZ + o.ry } : {}), fn); };
      // SALA RIUNIONI — un tavolo ovale che scivola via e una sedia sola, alta come un trampolino
      A.zona(0, (z) => {
        metti(0, 11.4, 17.4, { rz: -0.15, rx: 0.12, ry: -0.1, s: 0.92 }, () => { const o = (a, b) => Array.from({ length: 22 }, (_, i) => [Math.sin(i / 11 * PI) * a, Math.cos(i / 11 * PI) * b]);
          k.estrudi(o(6.4, 3.5), 0.6, { y: 2.6, t: 'nero/nero' }); k.estrudi(o(5.7, 2.9), 0.1, { y: 3.2, t: 'tinta/scuro', linea: 0.5 }); for (const x of [-3, 3]) k.tronco(0.8, 2.6, 1.8, 0.9, 3, { x, y: -0.4, t: 'nero' }); });
        metti(0, 16.6, 13.4, { ry: 0.5, rz: -0.05 }, () => { const t = 'carta/tinta'; for (const [x, y] of [[-1.2, 1.1], [1.2, 1.1], [-1.2, -1.1], [1.2, -1.1]]) k.arto([[x * 1.7, 0, y * 1.7], [x, 7, y]], [0.4, 0.4], { t, lati: 4 }); for (const y of [2, 4.4]) k.box(3.6 - y * 0.2, 0.34, 0.34, { y, z: 1.7 - y * 0.1, t }); k.box(3.2, 0.6, 3, { y: 6.8, t }); k.box(2.6, 0.3, 2.4, { y: 7.4, t: 'nero', linea: 0 }); k.sagoma([[-1.4, 0], [1.4, 0], [1.7, 4], [0, 5], [-1.7, 4]], 0.5, { y: 7.3, z: -1.3, rx: -0.12, t }); k.sagoma([[-0.8, 0.9], [0.8, 0.9], [1, 3.5], [0, 4.1], [-1, 3.5]], 0.54, { y: 7.3, z: -1.3, rx: -0.12, t: 'nero', linea: 0 }); });
        z.segni({ n: 22, t: 'nero', lungo: 1.5, largo: 0.14, verso: AZ + 0.5 });
      });
      // OPEN SPACE — i divisori sono una greca sola che si stringe attorno all'unica scrivania
      A.zona(1, () => {
        metti(1, 8.4, 3.2, { ry: -0.12, rx: 0.42, y: 1.5 }, () => { const g = [[-5, 4.4], [5, 4.4], [5, -4.4], [-5, -4.4], [-5, 1.8], [2.4, 1.8], [2.4, -1.8], [-2.2, -1.8]], h = 0.95;
          k.box(11.4, 3, 10.2, { y: -3, t: 'nero' }); for (let i = 0; i < g.length - 1; i++) { const [x, y] = g[i], [u, w] = g[i + 1], l = Math.hypot(u - x, w - y); k.gruppo({ x: (x + u) / 2, z: (y + w) / 2, ry: Math.atan2(u - x, w - y) }, () => { k.box(0.86, h, l + 0.86 * (i < 6 ? 1 : 0.5), { t: 'carta/tinta' }); }); }
          k.box(2.3, 0.7, 1.3, { x: 0, z: 0, t: 'tinta/scuro' }); k.box(1.3, 1.1, 0.24, { x: 0, y: 0.7, z: -0.3, t: 'carta', luce: 1 }); });
      });
      // CUCINA — la macchina del caffè, grande come una filiale (la goccia sospesa: vedi vivo)
      A.zona(2, () => {
        metti(2, -7.4, -18.8, { ry: 0.12, s: 0.86 }, () => { k.sagoma([[-3.8, 0], [4, 0], [4, 1.2], [-0.9, 1.2], [-0.9, 7], [4.2, 7], [4.2, 9.6], [3.4, 10.4], [-3.8, 10.4]], 5, { t: 'carta/tinta' }); k.box(4.6, 6, 0.5, { x: 1.3, y: 1.1, z: -2, t: 'tinta/scuro' }); k.box(4, 0.12, 4, { x: 1.6, y: 1.2, t: 'nero', linea: 0 });
          k.box(1.5, 0.9, 1.7, { x: 2, y: 6.1, t: 'nero' }); k.box(4, 1.1, 0.2, { x: 1.4, y: 8.1, z: 2.5, t: 'nero', linea: 0 }); for (let i = 0; i < 3; i++) k.box(0.62, 0.62, 0.2, { x: 0.2 + i * 1.2, y: 8.34, z: 2.62, t: 'carta', linea: 0, luce: 1 });
          k.tornito([[0, 0], [1.1, 0], [1.6, 1.7], [1.35, 1.7], [1.2, 1.3], [0, 1.3]], 10, { x: 2, y: 1.3, t: 'carta/chiaro' }); });
      });
      // UFFICIO DEL DIRETTORE — il tappeto, la targa e una poltrona che dà le spalle (gira: vedi vivo)
      A.zona(3, () => {
        metti(3, -17.6, 7, { ry: 0.2, s: 0.86 }, () => { k.box(9, 0.12, 7.6, { t: 'tinta/scuro' }); k.box(7.6, 0.06, 6.2, { y: 0.12, t: 'nero', linea: 0 }); k.box(7, 0.05, 5.6, { y: 0.18, t: 'tinta/scuro', linea: 0 }); });
      });
      // SALA STAMPANTI — la stampante che non si ferma più (il nastro di carta: vedi vivo)
      A.zona(4, () => {
        metti(4, -17, -11.4, { ry: 0.3 }, () => { k.tronco(7.4, 5.6, 7, 5.2, 3.4, { t: 'carta/chiaro' }); k.tronco(6.2, 4.6, 5.2, 3.6, 1.3, { y: 3.4, t: 'nero' }); k.box(6, 1, 0.4, { y: 1.5, z: 2.6, t: 'nero', linea: 0 }); k.box(4.6, 3.6, 0.4, { y: 4.6, z: -1.5, rx: -0.3, t: 'carta/chiaro' }); k.box(0.9, 0.5, 0.4, { x: 2.5, y: 2.75, z: 2.6, t: 'tinta', luce: 1 }); });
      });
      // PARCHEGGIO — un posto riservato, un'auto che ci sta solo in piedi, e la sbarra (vedi vivo)
      A.zona(5, () => {
        metti(5, 18.8, -3.6, { ry: -0.35, rz: -0.05, s: 1.12 }, () => { for (const x of [-2.6, 2.6]) k.box(0.4, 0.06, 7, { x, z: 1.4, t: 'carta', linea: 0 }); k.box(5.6, 0.06, 0.4, { z: -2, t: 'carta', linea: 0 });
          // l'auto è in piedi sul baule: il tetto guarda la camera
          const t = 'tinta/nero'; k.tronco(3.9, 1.5, 3.5, 1.2, 9, { y: 0.3, z: -0.4, t }); k.pelle([[2, 1.75, 0.3], [2.9, 1.5, 1.6], [5.4, 1.45, 1.6], [6.6, 1.7, 0.2]].map(([y, a, z]) => [[-a, y, z], [a, y, z], [a, y, -0.2], [-a, y, -0.2]]), { t: 'nero' }); k.box(2.8, 2.2, 0.2, { y: 3.1, z: 1.6, t });
          for (const x of [-1.95, 1.95]) for (const y of [2, 7]) k.gruppo({ x, y, z: -0.9, rz: PI / 2 }, () => k.prisma(10, 0.95, 0.95, 0.6, { y: -0.3, t: 'nero' })); for (const x of [-1.15, 1.15]) k.box(0.9, 0.3, 0.7, { x, y: 9.3, z: -0.3, t: 'carta', luce: 1 }); });
        metti(5, 19.6, -13.4, {}, () => { k.box(1.7, 3.8, 1.7, { t: 'carta/scuro' }); k.box(1.8, 0.6, 1.8, { y: 2.6, t: 'nero', linea: 0 }); });
      });
      // LA CRAVATTA — dal nodo al petto, poi un pezzo per zona: ogni lastra si porta via il suo
      const pezzo = (i, l, w, o) => k.gruppo({ zona: i, rit: 0.45 }, () => { const m = l[l.length >> 1], [x, z] = q(m[0], m[2]); k.st.perno = [x, m[1], z]; cravatta(k, l, w, Object.assign({ sp: 0 }, o)); });
      // IL CAPO — quello che sta fermo: il completo, il colletto vuoto e il braccio col foglietto
      k.gruppo({ x: X0, y: Y0, z: Z0, ry: AZ, rz: STORTO, s: SC, rit: 0.5 }, () => { k.st.perno = [X0, -40, Z0];
        const giro = (y, f, a, b, m, z) => [[f, y, b + z], [a, y, m + z], [a, y, -m + z], [f, y, -b + z], [-f, y, -b + z], [-a, y, -m + z], [-a, y, m + z], [-f, y, b + z]];
        k.pelle([giro(-34, 5, 8, 5, 2, -2), giro(-12, 6.4, 10, 6, 3, 0), giro(5.4, 8.6, 14.4, 6.6, 3.4, 0), giro(8, 7.4, 15.4, 5, 2.6, -0.6), giro(9.4, 4, 9, 3.6, 2, -0.8), giro(10.2, 2.6, 4, 3, 1.6, -0.6)], { t: ABITO });
        // davanti: il petto è un piano, e sul piano si appoggiano camicia, revers e taschino
        k.gruppo({ y: -12, z: 6, rx: 0.035 }, () => { k.sagoma([[-4.6, 19.6], [4.6, 19.6], [0, 5]], 0.3, { t: CAMICIA });
          for (const s of [-1, 1]) { const p = (l) => l.map(([x, y]) => [x * s, y]), g = (l, e, t, linea) => k.sagoma(p(l), e, { z: 0.2, t, linea }); g([[3.2, 20], [6.4, 19.6], [8.4, 17.4], [7.3, 16.3], [12.2, 18.4], [0.9, 2], [-0.3, 5]], 1.1, 'carta/carta', 1); g([[3.5, 19.7], [6.2, 19.2], [7.8, 17.4], [6.5, 15.4], [11.2, 17.4], [0.95, 3], [0.1, 5]], 1.3, 'scuro/scuro', 0); } });
        // il colletto: vuoto
        k.prisma(8, 3.9, 3.5, 2.8, { y: 8.9, z: 1.2, fase: PI / 8, t: CAMICIA }); k.prisma(8, 3, 3, 0.1, { y: 11.68, z: 1.2, fase: PI / 8, t: 'nero' }); for (const s of [-1, 1]) k.sagoma([[0.1 * s, 0], [3.4 * s, 1.1], [3.6 * s, 0], [2.6 * s, -3.6]], 0.6, { y: 10.8, z: 5.1, rx: -0.22, t: CAMICIA }); k.prisma(8, 0.55, 0.55, 5, { y: 10, z: 1.2, t: 'nero' });
        // il nodo
        k.pelle([[[-1.5, 9.8, 4.8], [1.5, 9.8, 4.8], [1.5, 9.8, 6], [-1.5, 9.8, 6]], [[-1.7, 9, 5], [1.7, 9, 5], [1.5, 9, 7], [-1.5, 9, 7]], [[-0.9, 6.6, 6], [0.9, 6.6, 6], [0.9, 6.6, 7.6], [-0.9, 6.6, 7.6]]], { t: 'tinta/scuro' });
        // il braccio appoggiato dietro il parcheggio, con il foglietto tra indice e medio (il foglietto: vedi vivo)
        const manica = [[11.5, 5, 0], [20, 1.5, 1], [28.5, -4, 10], [26.8, 1.6, 18.6]], grossa = [4.2, 4, 3.6, 2.7]; k.arto(manica, grossa, { t: ABITO, lati: 8, su: [0, 0, 1] }); gessato(k, manica, grossa, [-0.35]);
        k.arto([[26.9, 1.2, 18.2], [26.2, 3.6, 20.4]], [2.5, 2.4], { t: CAMICIA, lati: 8 });
        k.gruppo({ x: 25.6, y: 6.2, z: 21.6, ry: 0.1, rz: 0.12, rx: -1.35 }, () => mano(k, -1, [[-0.22, 0.3, -0.06, 0.06], [0.22, -0.34, 0, 0.04], [0, 0.9, 1.4, 0.9], [0, 1, 1.4, 0.9]], [[1.8, -0.4, -1], [2.8, -1.4, 0.8], [1.6, -2.2, 2.6], [0.2, -2.3, 3.4]], PELLE)); });
      // la strada
      const y2 = A.lastre[2].y, y1 = A.lastre[1].y, y0 = A.lastre[0].y, B = { alta: 0.022, orlo: 0.36, passo: 5.2 };
      k.gruppo({ rit: 0.5 }, () => { k.st.perno = [X0, -40, Z0]; cravatta(k, [[1.4, 9.2, -25.9], [1.5, 5.6, -25.5], [2, y2 + 0.5, -24.4], [3, y2 + 0.05, -21.8]], [1.1, 2, 2.4, 2.5], { sp: 0.35, passo: 3, piega: 1 }); });
      pezzo(2, [[2.6, y2 + 0.03, -23.2], [4.4, y2 + 0.03, -18], [4.4, y2 + 0.03, -12], [3.4, y2 + 0.03, -7.6]], [2.4, 2.5, 2.6, 2.6], Object.assign({}, B, { passo: 6.4 }));
      pezzo(1, [[3.5, y1 + 0.03, -8.2], [2.4, y1 + 0.03, -2], [-1.4, y1 + 0.03, 4], [-3.8, y1 + 0.03, 8.2]], [2.6, 2.7, 2.8, 2.9], Object.assign({}, B, { filo: 'carta/chiaro' }));
      pezzo(0, [[-3.6, y0 + 0.03, 8], [-5, y0 + 0.03, 13], [-5.2, y0 + 0.03, 18], [-4.8, y0 + 0.03, 22.4]], [2.9, 3.1, 3.5, 3.9], B);
      const punta = (e, o) => pezzo(0, [[-4.8, y0 + 0.3 - e, 21.4], [-4.8, y0 + 0.2 - e, 23.2], [-4.8, y0 - 1.4 - e, 24.6 - e], [-4.8, y0 - 4.8 - e * 3, 25 - e]], [3.85, 4.1, 4.1, 0.05].map((w) => w + e * 2), o);
      punta(0.18, { sp: 0.1, t: 'nero', fino: 99 }); punta(0, { sp: 0.12, passo: 5.2, da: 1 });
    },
    vivo(A) {
      const capo = new M.T.Group(); capo.position.set(X0, Y0, Z0); capo.rotation.set(0, AZ, STORTO, 'YXZ'); capo.scale.setScalar(SC); A.L.scena.add(capo);
      // la testa: un adesivo tondo su un perno, con la stessa faccia sui due lati
      const testa = A.mobile(-1, { x: 0, y: 20, z: 1.2, s: 1.1, dove: capo, bordo: 2.6 }, (k) => { const g = { rx: PI / 2 };
        k.prisma(36, 7.3, 7.3, 0.9, { ...g, z: -0.45, t: 'nero' }); k.prisma(36, 6.7, 6.7, 1.2, { ...g, z: -0.6, t: 'tinta/scuro', linea: 0, luce: 0.7 });
        for (const s of [-1, 1]) k.sagoma(Array.from({ length: 14 }, (_, i) => [s * 2.05 + Math.sin(i / 7 * PI) * 0.8, 2.3 + Math.cos(i / 7 * PI) * 1.7]), 1.32, { t: 'nero', linea: 0 });
        const n = 16, su = [], giu = []; for (let i = 0; i <= n; i++) { const a = -1.5 + (3 * i) / n, w = 0.2 + Math.cos(a) * 0.66; su.push([Math.sin(a) * (5.4 - w), 0.9 - Math.cos(a) * (5.3 - w)]); giu.push([Math.sin(a) * (5.4 + w), 0.9 - Math.cos(a) * (5.3 + w)]); } k.sagoma(su.concat(giu.reverse()), 1.32, { t: 'nero', linea: 0 });
        for (const s of [-1, 1]) k.sagoma([[s * 4.5, 1.1], [s * 6.2, 0.9], [s * 6.2, 0.3], [s * 4.5, 0.4]], 1.32, { t: 'nero', linea: 0 }); });
      // il braccio del timbro: spalla, poi gomito
      const braccio = A.mobile(-1, { x: -13, y: 5.6, z: -0.4, dove: capo, bordo: 2.4 }, (k) => { const p = [[2, -1, 0], [-5, 5.6, 0.8], [-12.6, 13.4, 3]], g = [4.2, 4.1, 3.5]; k.arto(p, g, { t: ABITO, lati: 8, su: [0, 0, 1] }); gessato(k, p, g, [0.4]); });
      const timbro = A.mobile(-1, { x: -12.6, y: 13.4, z: 3, dove: braccio, bordo: 2.4 }, (k) => {
        const p = [[-0.6, -0.8, -1.4], [3, 3.4, 5.4], [5.6, 5.4, 10]], g = [3.5, 3, 2.5]; k.arto(p, g, { t: ABITO, lati: 8, su: [0, 1, 0] }); gessato(k, p, g, [0.55]); k.arto([[5.4, 5.3, 9.7], [6.7, 5.9, 12]], [2.4, 2.3], { t: CAMICIA, lati: 8 });
        k.gruppo({ x: 7.6, y: 5.8, z: 14.6, ry: 0.3, rx: 0.16 }, () => mano(k, 1, [[-0.02, 0.2, 0.7, 0.55], [0, 0.08, 0.74, 0.6], [0.01, 0.16, 0.72, 0.6], [0.03, 0.3, 0.74, 0.6]], [[1.9, -0.5, -1.2], [3.2, -1.5, 0.6], [3.2, -2.9, 2], [2.7, -3.9, 2.8]], PELLE));
        k.gruppo({ x: 8.4, y: -6.4, z: 16.8, ry: 0.06 }, () => { k.tornito([[1.8, 3.4], [1, 4.6], [1.1, 6.6]], 10, { t: 'tinta/scuro' }); k.tornito([[1.1, 6.6], [1.8, 8], [2, 9.4], [1.4, 10.8], [0, 11.1]], 10, { t: 'nero' }); k.tronco(12.4, 7.6, 10.6, 5, 3.6, { t: 'tinta/scuro' }); k.box(12.8, 1.1, 8, { y: -1.1, t: 'nero' }); k.box(8.6, 2.5, 0.2, { y: 0.5, z: 3.72, rx: -0.345, t: 'nero', linea: 0 }); }); });
      const fuori = A.scritta(-1, 'FUORI', { alta: 2.5, tono: 'carta', larga: 'condensed', x: 8.4 + 0.2, y: -6.4 + 1.75, z: 16.8 + 3.6, ry: 0.06, rx: -0.345 }); fuori.mesh.scale.x = 7.6; timbro.add(fuori.mesh);
      // il foglietto
      const foglio = A.mobile(-1, { x: 24.4, y: 11.9, z: 22.5, dove: capo, bordo: 2.4 }, (k) => { k.box(15.6, 9.2, 0.16, { x: -4, y: -0.9, t: 'nero' }); k.box(15, 8.6, 0.24, { x: -4, y: -0.6, t: 'carta/chiaro', linea: 0 }); k.box(15, 1.6, 0.3, { x: -4, y: 6.4, t: 'tinta/scuro', linea: 0 }); for (const y of [0.9, 1.7]) k.box(6, 0.28, 0.3, { x: -7, y, t: 'nero', linea: 0 }); });
      const parola = A.scritta(-1, 'LICENZIATO', { alta: 3.9, tono: 'nero', larga: 'extra-condensed', x: -4, y: 4.1, z: 0.2 }); parola.mesh.scale.x = 14; foglio.add(parola.mesh);
      const poltrona = A.mobile(3, { y: 0.2, bordo: 2.2 }, (k) => { const t = 'nero/scuro', o = 'carta/chiaro'; for (let i = 0; i < 5; i++) { const a = i * PI * 0.4; k.arto([[0, 0.9, 0], [Math.sin(a) * 2.7, 0.4, Math.cos(a) * 2.7]], [0.4, 0.26], { t: o, lati: 4 }); } k.prisma(6, 0.45, 0.45, 2, { y: 0.5, t: o }); k.box(5, 1.2, 4.6, { y: 2.3, t });
        const w = [[-2.1, 0], [2.1, 0], [2.9, 1.8], [2.8, 6.2], [2, 7.6], [-2, 7.6], [-2.8, 6.2], [-2.9, 1.8]]; k.gruppo({ y: 2.6, z: -2.1, rx: -0.13 }, () => { k.sagoma(w.map(([x, y]) => [x * 1.09, y * 1.04 - 0.15]), 1.1, { t: o }); k.sagoma(w, 1.7, { t }); k.sagoma([[-1.7, 6.6], [1.7, 6.6], [2, 7.6], [1.5, 9.3], [-1.5, 9.3], [-2, 7.6]], 1.5, { t }); for (const y of [2.6, 4.4]) k.box(4, 0.2, 1.76, { y, t: o, linea: 0 }); });
        for (const s of [-1, 1]) { k.box(0.7, 2, 0.7, { x: s * 2.9, y: 2.8, z: 0.6, t: o }); k.box(1, 0.6, 3.8, { x: s * 2.9, y: 4.7, z: 0.2, t }); } });
      { const [x, z] = q(-18, 6.6); poltrona.position.x = x; poltrona.position.z = z; poltrona.scale.setScalar(0.82); }
      const goccia = A.mobile(2, { bordo: 2 }, (k) => k.tornito([[0, -0.9], [0.62, -0.6], [0.72, 0], [0, 1.5]], 8, { t: 'nero' }));
      const g0 = (() => { const [x, z] = q(-7.4 + 1.72 * Math.cos(0.12), -18.8 - 1.72 * Math.sin(0.12)); goccia.position.x = x; goccia.position.z = z; return A.lastre[2].y; })();
      const sbarra = A.mobile(5, { bordo: 2.2, ry: AZ }, (k) => { for (let i = 0; i < 9; i++) k.box(1.62, 1.1, 0.7, { x: -0.6 - i * 1.6, y: -0.55, t: i % 2 ? 'tinta/scuro' : 'carta/chiaro' }); k.box(2.2, 1.6, 1, { x: 1.2, y: -0.8, t: 'nero' }); });
      { const [x, z] = q(19.6, -12.2); sbarra.position.set(x, A.lastre[5].y + 3.2, z); }
      // il nastro di carta: esce dalla stampante, rimbalza e scappa oltre il bordo
      const y4 = A.lastre[4].y, via = [[-17.4, y4 + 2, -8.4], [-18.4, y4 + 2.8, -6.4], [-20, y4 + 0.8, -4.6], [-21.8, y4 + 2.6, -4], [-24, y4 + 1.6, -4], [-27, y4 - 0.6, -4], [-29, y4 - 4.4, -3.6], [-28, y4 - 9, -3], [-30.4, y4 - 13, -2.6], [-34, y4 - 14.4, -2.4]], nv = via.length - 1;
      const nastro = M.telo(A.L, { stato: A.stato, dove: A.gruppi[4], nu: 30, nv: 3, bordo: 2, tono: (u) => (Math.floor(u * 30) % 3 === 2 ? 'nero/nero' : 'carta/chiaro'), rovescio: 'chiaro/tinta', forma(u, v, t, p) { const s = u * nv, i = Math.min(nv - 1, Math.floor(s)), f = s - i, e = f * f * (3 - 2 * f) * 0.4 + f * 0.6, a = via[i], b = via[i + 1], w = Math.sin(t * 1.5 - u * 9) * u * 1.1, d = a[0] + (b[0] - a[0]) * e + w * 0.5 + (v - 0.5) * 1.6, r = a[2] + (b[2] - a[2]) * e + (v - 0.5) * 4.6; p[0] = d * C + r * S; p[1] = a[1] + (b[1] - a[1]) * e + (s < 4 ? Math.max(0, Math.sin(t * 2.2 - u * 14)) * 0.4 * u : 0); p[2] = r * C - d * S; } });
      return {
        aggiorna(dt, t) {
          const f = (t % 26) / 26, g = M.clamp((f - 0.62) / 0.3, 0, 1), giro = g * g * (3 - 2 * g) * PI; testa.rotation.set(0.1, Math.sin(t * 0.4) * 0.14 + giro, -0.12 + Math.sin(t * 0.27) * 0.05, 'YXZ');
          const c = (t % 7.5) / 7.5, su = c < 0.62 ? Math.sin((c / 0.62) * PI / 2) : c < 0.68 ? 1 - Math.pow((c - 0.62) / 0.06, 2) : 0, a = -0.04 + su * -0.13; braccio.rotation.z = a; timbro.rotation.z = -a * 1.05 + 0.02;
          foglio.rotation.set(-0.04, 0.1 + Math.sin(t * 0.7) * 0.05, -0.1 + Math.sin(t * 1.1) * 0.035); poltrona.rotation.y = AZ + PI - 0.35 + Math.sin(t * 0.33) * 0.55;
          const h = (t * 0.45) % 1; goccia.position.y = g0 + 4 - Math.max(0, h - 0.7) * 5; sbarra.rotation.z = -0.66 - Math.sin(t * 0.5) * 0.26; nastro.aggiorna(t);
        },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
