/* Scenario «ufficio»: il piano open space come un'isola di monumenti. Qui non muore nessuno: si viene «riorganizzati».
 * Dietro la macchina del caffè grande come una cattedrale e l'orologio che fa da sole; davanti la sala riunioni dove il
 * grafico precipita fuori dallo schermo. La diagonale è la caduta: dal trono del capo giù fino al tavolo.
 * 0 Sala riunioni · 1 Open space · 2 Cucina · 3 Ufficio del direttore · 4 Sala stampanti · 5 Parcheggio
 * Dentro ogni zona si lavora girati verso la camera base: x = destra di chi guarda, z = verso chi guarda. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.arena) return;
  const { sin, cos, PI } = Math, F = 0.62, C = cos(F), S = sin(F);
  const W = (l, p) => [l * C + p * S, -l * S + p * C];        // da «destra, davanti» alle coordinate della lastra
  const P = (l, p, r) => [...W(l, p), r];
  const OROLOGIO = { x: -0.8, y: 4, z: -33.7, r: 7.4 };
  const CAFFE = { x: -1, z: -4.6 }, STAMPA = { x: -0.8, z: -4.2, ry: -0.22, s: 1.3 }, SBARRA = { x: 3.9, z: 6.4 }, TRONO = { x: -4.8, z: 1, ry: 0.7, s: 0.85 };
  let fiume = null, pozza = null;                               // il corso del caffè e dove cade: li decide la cucina, li riempie vivo()
  const uscite = [];                                            // dove scrivere USCITA: [zona, x, z, quota, giro, altezza]

  /* ---------- pezzi d'ufficio ---------- */
  const sedia = (k, o, alta, t) => k.oggetto(o, () => {         // poltroncina girevole: schienale alto `alta`
    k.prisma(5, 0.52, 0.12, 0.14, { t: 'nero' }); k.prisma(5, 0.08, 0.08, 0.5, { y: 0.1, t: 'nero', linea: 0 });
    k.box(0.95, 0.18, 0.9, { y: 0.56, t: t || 'nero' });
    k.sagoma([[-0.4, 0], [0.4, 0], [0.52, alta * 0.8], [0.3, alta], [-0.3, alta], [-0.52, alta * 0.8]], 0.16, { y: 0.7, z: -0.44, rx: -0.12, t: t || 'nero' });
  });
  const schermo = (k, o, w) => k.gruppo(o, () => {              // monitor acceso
    k.box(w * 0.14, w * 0.3, 0.1, { t: 'nero', linea: 0 }); k.box(w, w * 0.62, 0.1, { y: w * 0.26, t: 'nero' }); k.box(w * 0.88, w * 0.5, 0.04, { y: w * 0.32, z: 0.06, t: 'carta', linea: 0, luce: 1 });
  });
  const pianta = (k, o, h) => k.oggetto(o, () => {              // pianta finta: lame di plastica in un vaso
    k.tronco(h * 0.26, h * 0.26, h * 0.34, h * 0.34, h * 0.26, { t: 'carta/chiaro' });
    for (let i = 0; i < 5; i++) k.sagoma([[-h * 0.09, 0], [h * 0.09, 0], [h * (0.1 + (i % 2) * 0.12), h * (0.74 - (i % 3) * 0.12)]], 0.05, { y: h * 0.24, ry: i * 1.3, rz: (i - 2) * 0.13, t: i % 2 ? 'nero' : 'tinta/nero' });
  });
  const auto = (k, o, q) => k.oggetto(o, () => {                // automobile: profilo disegnato di lato, il muso verso +x
    const l = q.l || 3.2, w = q.w || 1.5, h = q.h || 1.15, r = h * 0.27;
    k.sagoma([[-l / 2, h * 0.24], [-l / 2, h * 0.56], [-l * 0.33, h * 0.62], [-l * 0.2, h], [l * 0.16, h], [l * 0.33, h * 0.6], [l / 2, h * 0.5], [l / 2, h * 0.24]], w, { t: q.t || 'tinta/scuro' });
    k.sagoma([[-l * 0.3, h * 0.64], [-l * 0.19, h * 0.93], [l * 0.15, h * 0.93], [l * 0.29, h * 0.64]], w * 1.03, { t: 'nero', linea: 0 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.prisma(8, r, r, 0.24, { x: a * l * 0.31, y: r, z: b * (w / 2 - 0.1) - 0.12, rx: PI / 2, t: 'nero' });
    for (const b of [-1, 1]) k.box(0.08, h * 0.14, w * 0.22, { x: l / 2, y: h * 0.32, z: b * w * 0.3, t: 'carta', linea: 0, luce: q.fari ? 1 : 0 });
  });
  const insegna = (k, o, w) => k.oggetto(o, () => {             // l'insegna dell'uscita: due paletti, la cassa nera, il vetro acceso, la freccia
    for (const x of [-w / 2 + 0.12, w / 2 - 0.12]) k.box(0.12, 2.5, 0.12, { x, t: 'nero' }); k.box(w, 0.96, 0.24, { y: 2.5, t: 'nero' }); k.box(w - 0.2, 0.74, 0.06, { y: 2.61, z: 0.13, t: 'carta', linea: 0, luce: 1 });
    k.sagoma([[0, 0.2], [0.34, 0.2], [0.34, 0.08], [0.62, 0.3], [0.34, 0.52], [0.34, 0.4], [0, 0.4]], 0.04, { x: w / 2 - 0.95, y: 2.68, z: 0.17, t: 'nero', linea: 0 });
  });

  M.arena('ufficio', {
    terra: 'chiaro/tinta', bordo: 'carta/tinta', fianco: 'scuro/nero', fianco2: 'tinta/scuro', sentiero: 'nero', ponte: 'carta/scuro',
    cielo: { disegno: 'righe' }, sole: [0.5, 0.66, 0.4], luna: [-0.45, 0.6, 0.5],
    pose: { base: { o: [0, 2, 0], r: 90, az: F, el: 0.58, fov: 30, asp: 1.34 } },
    zone: [
      { alta: -0.8, terra: 'carta/chiaro', piazza: P(3, 3.2, 3.2) },
      { alta: 0.8, terra: 'tinta/scuro', piazza: P(1.6, 1.4, 2.7), peso: 30 },
      { alta: 5, terra: 'carta/chiaro', piazza: P(3.9, 0.7, 2.8), cartello: 6.4, fianco: 'carta/chiaro', fianco2: 'chiaro/tinta' },
      { alta: 4.8, terra: 'scuro/nero', bordo: 'chiaro/tinta', piazza: P(0.9, 1.6, 2.9), cartello: 5.4 },
      { alta: 3.2, terra: 'chiaro/tinta', piazza: P(3.2, 2.2, 2.7), lato: 0.12 },
      { alta: 1.6, terra: 'scuro/nero', bordo: 'chiaro/tinta', segno: 'carta', piazza: P(-0.6, 2.6, 3) },
    ],
    costruisci(k, A) {
      // la zona, girata verso chi guarda; d(x, z, margine) dice se un punto sta sulla lastra
      const zona = (i, fn) => A.zona(i, (z) => { const d = (x, y, m) => z.dentro(...W(x, y), m); k.gruppo({ ry: F }, () => fn(z, d)); });
      const qui = (z, x, y, m, agio) => { let ok = false; z.semina({ n: 1, r: 0.02, x: W(x, y)[0], z: W(x, y)[1], passo: 0.01, margine: m, evita: [[z.piazza[0], z.piazza[1], z.piazza[2] + (agio != null ? agio : 0.7)]] }, () => { ok = true; }); return ok; };

      /* 0 · la sala riunioni: il tavolo a ferro di cavallo attorno ai convocati, e il grafico che precipita fuori dallo schermo */
      A.zona(0, (z) => z.segni({ n: 70, t: 'chiaro', lungo: 0.7, largo: 0.07, verso: F + 0.8 }));
      zona(0, (z, d) => {
        const tx = 3, tz = 3.2, ferro = (a, b, c, e) => { const p = [], n = 16, a0 = 0.72, a1 = PI * 2 - 0.72; for (let i = 0; i <= n; i++) { const g = a0 + ((a1 - a0) * i) / n; p.push([tx + sin(g) * a, tz + cos(g) * b]); } for (let i = n; i >= 0; i--) { const g = a0 + ((a1 - a0) * i) / n; p.push([tx + sin(g) * c, tz + cos(g) * e]); } return p; };
        k.gruppo({ x: tx, z: tz, sx: 1.2 }, () => { k.corona(0.01, 6.3, 0, PI * 2, { t: 'tinta', alta: 0.04 }); k.corona(5.75, 6, 0, PI * 2, { t: 'nero', alta: 0.055 }); });
        k.oggetto({ x: 0, z: 0, rit: 0.3 }, () => { k.estrudi(ferro(5.1, 4.2, 4.6, 3.75), 0.95, { t: 'nero' }); k.estrudi(ferro(5.6, 4.6, 4.2, 3.45), 0.22, { y: 0.95, t: 'carta/chiaro' }); });
        // attorno: le poltrone, alte dietro e basse sui fianchi; una è rovesciata
        [1.05, 1.5, 1.95, 2.4, 2.85, 3.5, 3.95, 4.4, 4.85, 5.3].forEach((a, i) => { const x = tx + sin(a) * 6.5, y = tz + cos(a) * 5.4; if (!d(x, y, 0.5)) return; if (i === 8) return sedia(k, { x, z: y, ry: a + 0.4, rz: 1.45, y: 0.45, s: 1.25 }, 2, 'scuro/nero'); sedia(k, { x, z: y, ry: a + PI, s: 1.25 }, cos(a) < -0.2 ? 2.5 : 1.6, i % 3 ? 'nero' : 'scuro/nero'); });
        // sul tavolo: portatili, tazze, fogli
        [1.2, 2.0, 2.75, 3.6, 4.3, 5.1].forEach((a, i) => k.gruppo({ x: tx + sin(a) * 4.9, y: 1.17, z: tz + cos(a) * 4.0, ry: a + PI }, () => { if (i % 2) { k.box(0.7, 0.05, 0.5, { t: 'nero', linea: 0 }); k.box(0.7, 0.5, 0.05, { y: 0.02, z: -0.26, rx: -0.25, t: 'nero' }); k.box(0.6, 0.4, 0.02, { y: 0.06, z: -0.22, rx: -0.25, t: 'chiaro', linea: 0, luce: 1 }); } else { k.box(0.5, 0.02, 0.7, { ry: 0.4, t: 'chiaro/tinta', linea: 0.5 }); k.prisma(6, 0.13, 0.16, 0.3, { x: 0.6, t: 'tinta/nero' }); } }));
        // lo schermo gigante: barre che calano, la linea che crolla e sfonda la cornice
        k.oggetto({ x: -3.6, z: -1.9, ry: 0.3, rz: -0.05, rit: 0.45 }, () => {
          for (const x of [-2.6, 2.6]) k.tronco(0.7, 0.7, 0.4, 0.4, 2.9, { x, t: 'nero' }); k.box(6.6, 0.3, 1.6, { t: 'nero' });
          k.box(8, 5.1, 0.45, { y: 2.6, t: 'nero' }); k.box(7.4, 4.5, 0.06, { y: 2.9, z: 0.24, t: 'carta/chiaro', linea: 0, luce: 1 });
          [3.3, 2.9, 3.1, 2.2, 1.5, 0.9, 0.4].forEach((h, i) => k.box(0.62, h, 0.05, { x: -3.1 + i * 0.95, y: 3.1, z: 0.29, t: i % 2 ? 'tinta' : 'chiaro', linea: 0 }));
          const L = [[-3.5, 6.2], [-2.5, 6.9], [-1.7, 6.3], [-0.8, 6.8], [0.1, 5.4], [1, 5.8], [2.1, 4.1], [3.1, 3.2]]; k.tubo(L.map((p) => [p[0], p[1], 0.36]), 0.13, { lati: 4, t: 'nero' });
          k.tubo([[3.1, 3.2, 0.36], [4.2, 2.2, 1.6], [5.0, 1.5, 2.6], [5.05, 1.46, 2.66], [5.75, 0.82, 3.5]], [0.2, 0.24, 0.26, 0.72, 0.02], { lati: 4, t: 'nero' });
          for (let i = 0; i < 6; i++) k.sagoma([[-0.12, 0], [0.12, 0], [0, 0.5 + (i % 3) * 0.3]], 0.08, { x: 5.7 + sin(i * 1.1) * 0.5, y: 0.75, z: 3.5 + cos(i * 1.1) * 0.5, ry: i * 1.1, rz: sin(i * 1.1) * 0.9, rx: cos(i * 1.1) * 0.9, t: 'carta/chiaro' });
        });
        // l'ala destra: l'istogramma del trimestre, ogni colonna più bassa, l'ultima a terra; la torta sul pavimento
        [5.4, 4.1, 2.9, 1.8, 0.8].forEach((h, i) => k.oggetto({ x: 11.4 + i * 1.75, z: -0.3 + i * 0.35, ry: -0.2 }, () => { if (!d(11.4 + i * 1.75, -0.3 + i * 0.35, 0.8)) return; k.box(1.3, h, 1.3, { t: i % 2 ? 'nero' : 'tinta/scuro' }); k.box(1.34, 0.22, 1.34, { y: h * 0.62, t: i % 2 ? 'carta' : 'nero', linea: 0 }); }));
        k.oggetto({ x: 19.4, z: 1.1, ry: 0.5, rz: 1.35, y: 0.5 }, () => k.box(1.2, 2.2, 1.2, { t: 'tinta/scuro' }));
        k.gruppo({ x: 13.6, z: 4.6 }, () => { k.corona(0.01, 2.3, 0.4, 4.4, { t: 'tinta', alta: 0.06 }); k.corona(0.01, 2.3, 4.4, 5.6, { t: 'nero', alta: 0.06 }); k.gruppo({ x: 0.5, z: 0.45 }, () => k.corona(0.01, 2.3, 5.6, 6.68, { t: 'chiaro', alta: 0.06 })); });
        // a sinistra la lavagna a fogli e la pianta di plastica
        k.oggetto({ x: -7.6, z: 3.6, ry: 0.5 }, () => { k.tubo([[-0.8, 0, 0.5], [0, 3.3, 0]], 0.06, { t: 'nero', lati: 4 }); k.tubo([[0.8, 0, 0.5], [0, 3.3, 0]], 0.06, { t: 'nero', lati: 4 }); k.tubo([[0, 0, -0.9], [0, 3.3, 0]], 0.06, { t: 'nero', lati: 4 }); k.box(2, 2.3, 0.1, { y: 1, z: 0.3, rx: -0.15, t: 'carta/chiaro' }); k.tubo([[-0.7, 2.9, 0.1], [-0.2, 2.2, 0.26], [0.2, 2.5, 0.2], [0.7, 1.5, 0.4]], 0.06, { t: 'nero', lati: 3 }); });
        pianta(k, { x: -9, z: 5.6 }, 2.6); pianta(k, { x: 9.6, z: -2.6 }, 2.2);
      });

      /* 2 · la cucina: la macchina del caffè è una cattedrale; il caffè riempie la tazza-lago, trabocca, attraversa le piastrelle e
       * precipita dall'orlo in una cascata nera sulla parete chiara della lastra, fino ad allagare il labirinto di sotto */
      zona(2, (z, d) => {
        for (let x = -9; x <= 11; x += 1.5) for (let y = -9; y <= 7; y += 1.5) if ((Math.round(x / 1.5) + Math.round(y / 1.5)) % 2 === 0 && d(x, y, 0.95)) k.macchia([[x - 0.72, y - 0.72], [x + 0.72, y - 0.72], [x + 0.72, y + 0.72], [x - 0.72, y + 0.72]], { t: 'chiaro', alta: 0.03 });
        k.oggetto({ x: CAFFE.x, z: CAFFE.z, rit: 0.55 }, () => {
          k.box(7.8, 0.7, 8.2, { z: 1.3, t: 'nero' }); k.box(6.8, 0.3, 5.4, { y: 0.7, z: 2.4, t: 'carta/chiaro' }); for (let i = 0; i < 9; i++) k.box(6.2, 0.04, 0.12, { y: 1, z: 0.1 + i * 0.58, t: 'nero', linea: 0 });
          k.tronco(7.2, 2.4, 6.6, 2.2, 7.4, { y: 0.7, z: -1.55, t: 'tinta/scuro' }); for (let i = 0; i < 5; i++) k.box(4.6, 0.3, 0.1, { y: 2 + i * 0.7, z: -2.78 + i * 0.02, t: 'nero', linea: 0 });
          // la tazza-lago sulla griglia: larga quanto la macchina, con la fascia e il manico
          k.tornito([[1.15, 0], [1.3, 0.2], [2, 2.3], [1.8, 2.3], [1.72, 2.02], [0, 2.02]], 12, { y: 1, z: 2.3, s: 1.36, t: 'carta/chiaro' }); k.prisma(12, 2.3, 2.34, 0.2, { y: 3.62, z: 2.3, t: 'nero', linea: 0 });
          k.prisma(12, 2.2, 2.35, 0.45, { y: 2.5, z: 2.3, t: 'tinta', linea: 0 }); k.anello(0.98, 0.23, { x: 2.45, y: 2.56, z: 2.3, rz: -PI / 2, arco: PI, giri: 8, t: 'carta/chiaro' });
          // la testa: il frontale con i manometri, il gruppo, la lancia del vapore
          k.box(8, 2.5, 5.2, { y: 5.3, z: 0.3, t: 'carta/chiaro' }); k.box(8.1, 0.35, 5.3, { y: 5.3, z: 0.3, t: 'nero', linea: 0 }); k.box(7, 1.1, 0.1, { y: 6.2, z: 2.92, t: 'nero', linea: 0 });
          [-2.6, -1.3, 2.6].forEach((x, i) => { k.prisma(10, 0.42, 0.42, 0.1, { x, y: 6.75, z: 2.98, rx: PI / 2, t: 'carta', linea: 0 }); k.box(0.05, 0.36, 0.04, { x, y: 6.72, z: 3.1, rz: 0.6 - i, t: 'nero', linea: 0 }); }); for (let i = 0; i < 4; i++) k.box(0.3, 0.3, 0.1, { x: 0.1 + i * 0.5, y: 6.6, z: 2.98, t: i === 1 ? 'chiaro' : 'tinta', linea: 0, luce: i === 1 ? 1 : 0 });
          k.prisma(8, 0.95, 0.8, 0.7, { y: 4.6, z: 2, t: 'nero' }); k.tubo([[0, 4.8, 2.55], [-0.6, 4.7, 3.95], [-0.9, 4.55, 5.25]], [0.16, 0.14, 0.26], { t: 'nero', lati: 5 }); for (const x of [-0.32, 0.32]) k.box(0.2, 0.5, 0.2, { x, y: 4.15, z: 2, t: 'nero', linea: 0 });
          k.tubo([[3.6, 5.6, 2], [4.2, 5, 2.9], [4.2, 2.6, 3.3], [3.9, 2, 3.4]], [0.13, 0.13, 0.1, 0.07], { t: 'nero', lati: 4 });
          // in cima, la cattedrale: timpano con il rosone-manometro, due guglie, le tazzine in fila a scaldare
          k.box(7.4, 0.4, 2.8, { y: 8.1, z: -1.5, t: 'nero' });
          k.sagoma([[-2.4, 0], [2.4, 0], [2.4, 1], [1.2, 2.6], [0, 4.1], [-1.2, 2.6], [-2.4, 1]], 1.6, { y: 8.5, z: -1.5, t: 'carta/chiaro' }); k.prisma(12, 0.95, 0.95, 0.12, { y: 9.7, z: -0.7, rx: PI / 2, t: 'chiaro', linea: 0, luce: 1 }); k.anello(1, 0.12, { y: 9.7, z: -0.64, lati: 4, giri: 12, t: 'nero' }); k.box(0.08, 0.8, 0.05, { y: 9.7, z: -0.56, rz: -0.8, t: 'nero', linea: 0 });
          for (const x of [-3.1, 3.1]) { k.box(1.3, 1.6, 1.6, { x, y: 8.5, z: -1.5, t: 'tinta/scuro' }); k.prisma(4, 0.95, 0, 3.9, { x, y: 10.1, z: -1.5, fase: PI / 4, t: 'nero' }); k.box(0.3, 0.8, 0.06, { x, y: 8.9, z: -0.68, t: 'carta', linea: 0 }); }
          for (let i = 0; i < 5; i++) k.tornito([[0.24, 0], [0.4, 0.5], [0, 0.5]], 6, { x: -2.8 + i * 1.4, y: 7.8, z: 1.7, t: i % 2 ? 'carta/chiaro' : 'tinta/scuro' });
        });
        // il corso del caffè fino all'orlo della lastra, e il punto dove la cascata tocca la lastra di sotto
        const corso = [[CAFFE.x - 1.7, CAFFE.z + 5.9], [-3.2, 2.9], [-1.7, 4.3], [-0.4, 5.4]]; let e = corso[3].slice(); while (d(e[0], e[1], 0) && e[1] < 12) { e[0] += 0.02; e[1] += 0.1; } corso.push([e[0] + 0.08, e[1] + 0.2]); fiume = corso;
        const c1 = A.lastre[1].c, c2 = A.lastre[2].c, w = W(e[0], e[1] + 2.3), wx = c2[0] + w[0] - c1[0], wz = c2[1] + w[1] - c1[1]; pozza = [wx * C - wz * S, wx * S + wz * C];
        // il distributore, la torre di bicchieri, le zollette, il cucchiaino
        k.oggetto({ x: 8, z: -5.6, ry: -0.35 }, () => { k.box(2.6, 5.2, 2, { t: 'nero' }); k.box(1.5, 3.4, 0.08, { x: -0.4, y: 1.4, z: 1.02, t: 'chiaro', linea: 0, luce: 1 }); for (let i = 0; i < 4; i++) k.box(1.5, 0.08, 0.1, { x: -0.4, y: 1.9 + i * 0.75, z: 1.05, t: 'nero', linea: 0 }); k.box(0.5, 0.9, 0.08, { x: 0.85, y: 3.2, z: 1.02, t: 'tinta', linea: 0 }); k.box(1.5, 0.5, 0.08, { x: -0.4, y: 0.5, z: 1.02, t: 'scuro', linea: 0 }); });
        k.oggetto({ x: 9, z: -1.8, rz: -0.1 }, () => { for (let i = 0; i < 6; i++) k.tornito([[0.42, 0], [0.62, 0.95], [0, 0.95]], 7, { y: i * 0.62, x: i * i * 0.012, t: i % 2 ? 'carta/chiaro' : 'chiaro/tinta' }); });
        [[6.2, -2.6, 0, 0.3], [7.1, -2.2, 0, 1], [6.5, -2.4, 0.9, 0.7], [5.2, -3.9, 0, 0.1]].forEach(([x, y, h, a]) => k.oggetto({ x, z: y, y: h, ry: a }, () => k.box(0.9, 0.9, 0.9, { t: 'carta/chiaro' })));
        k.oggetto({ x: 6.6, z: 4.2, ry: 0.9 }, () => { k.tornito([[0, 0], [0.5, 0.06], [0.7, 0.3], [0, 0.16]], 7, { sx: 1.5, t: 'carta/scuro' }); k.tubo([[0, 0.16, 0.6], [0, 0.3, 3.4]], [0.14, 0.1], { lati: 4, t: 'carta/scuro' }); });
      });

      /* 1 · l'open space: un labirinto vero di cubicoli, scavato cella per cella (pareti basse di carta, paletti neri, in ogni
       * vicolo cieco una scrivania con lo schermo acceso). Al centro il boccione-torre; in un angolo la pianta finta che nessuno
       * ha mai annaffiato ed è cresciuta lo stesso, fino a scavalcare le pareti */
      A.zona(1, (z) => z.segni({ n: 10, t: 'scuro', lungo: 3, largo: 0.2, verso: F - 0.7, passo: 2.4 }));
      zona(1, (z, d) => {
        const g = 1.75, NX = 12, NY = 10, X0 = -9.6, Y0 = -7.4, TI = 8, TJ = 2, TX = X0 + (TI + 0.5) * g, TY = Y0 + (TJ + 0.5) * g, r = k.rnd, torre = (i, j) => (i === TI || i === TI + 1) && (j === TJ || j === TJ + 1), cx = (i) => X0 + i * g, cy = (j) => Y0 + j * g, id = (i, j) => i * NY + j, ok = [];
        if (pozza && !d(pozza[0], pozza[1], 0.6)) pozza = null;
        for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) ok[id(i, j)] = !torre(i, j) && !(pozza && Math.hypot(cx(i) - pozza[0], cy(j) - pozza[1]) < 1.7) && qui(z, cx(i), cy(j), 0.6, 0.4);
        const c = (i, j) => i >= 0 && i < NX && j >= 0 && j < NY && ok[id(i, j)];
        // il percorso: da ogni cella si scava verso una vicina non ancora visitata; ciò che non è scavato resta parete
        const aperti = new Set(), visti = new Set(), celle = [];
        for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { if (!c(i, j)) continue; celle.push([i, j]); if (visti.has(id(i, j))) continue; const pila = [[i, j]]; visti.add(id(i, j));
          while (pila.length) { const [a, b] = pila[pila.length - 1], v = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([p, q]) => c(a + p, b + q) && !visti.has(id(a + p, b + q))); if (!v.length) { pila.pop(); continue; }
            const [p, q] = r.scegli(v); aperti.add((p ? 'v' : 'h') + Math.min(a, a + p) + ',' + Math.min(b, b + q)); visti.add(id(a + p, b + q)); pila.push([a + p, b + q]); } }
        const muri = new Set(), pali = new Map(), palo = (x, y) => pali.set(Math.round(x * 10) + ',' + Math.round(y * 10), [x, y]);
        const muro = (nome, x, y, largo) => { if (!qui(z, x, y, 0.25, 0.1)) return; muri.add(nome); const h = r() < 0.18 ? 1.5 : 1;
          k.oggetto({ x, z: y, ry: largo ? 0 : PI / 2 }, () => { k.box(g - 0.24, h, 0.14, { t: 'carta/chiaro' }); if (h > 1.2) k.box(g - 0.8, 0.5, 0.18, { y: 0.84, t: 'chiaro/tinta', linea: 0 }); });
          if (largo) { palo(x - g / 2, y); palo(x + g / 2, y); } else { palo(x, y - g / 2); palo(x, y + g / 2); } };
        for (let i = -1; i < NX; i++) for (let j = 0; j < NY; j++) { const a = c(i, j), b = c(i + 1, j); if ((a && b && !aperti.has('v' + i + ',' + j)) || (a !== b && !torre(i, j) && !torre(i + 1, j) && r() < 0.7)) muro('v' + i + ',' + j, cx(i) + g / 2, cy(j), false); }
        for (let i = 0; i < NX; i++) for (let j = -1; j < NY; j++) { const a = c(i, j), b = c(i, j + 1); if ((a && b && !aperti.has('h' + i + ',' + j)) || (a !== b && !torre(i, j) && !torre(i, j + 1) && r() < 0.7)) muro('h' + i + ',' + j, cx(i), cy(j) + g / 2, true); }
        pali.forEach(([x, y]) => k.oggetto({ x, z: y }, () => k.box(0.24, 1.16, 0.24, { t: 'nero' })));
        // chi sta dove: la pianta nell'angolo davanti a sinistra, l'insegna dell'uscita in quello davanti a destra
        const davanti = celle.filter((q) => q[1] >= 6), PG = davanti.slice().sort((a, b) => b[0] - a[0] || a[1] - b[1])[0], US = davanti.slice().sort((a, b) => a[0] - b[0] || b[1] - a[1])[0]; let n = 0;
        celle.forEach(([i, j]) => { const x = cx(i), y = cy(j); if (PG && i === PG[0] && j === PG[1]) return;
          const ry = muri.has('h' + i + ',' + (j - 1)) ? 0 : muri.has('v' + i + ',' + j) ? -PI / 2 : muri.has('v' + (i - 1) + ',' + j) ? PI / 2 : null;
          if (ry == null || r() > 0.86) { if (r() < 0.5) k.oggetto({ x: x + r.tra(-0.3, 0.3), z: y + r.tra(-0.3, 0.3), ry: r() * 3 }, () => { const m = r.int(2, 5); for (let q = 0; q < m; q++) k.box(0.8, 0.26, 0.6, { y: q * 0.28, ry: sin(q * 2.3) * 0.2, t: q % 3 === 1 ? 'tinta/scuro' : 'carta/chiaro', linea: 0.7 }); }); return; }
          n++; k.oggetto({ x, z: y, ry }, () => {
            k.box(1.3, 0.09, 0.6, { y: 0.5, z: -0.48, t: 'scuro/nero' }); k.box(1.15, 0.5, 0.07, { z: -0.72, t: 'scuro/nero', linea: 0 });
            schermo(k, { x: r.tra(-0.2, 0.2), y: 0.59, z: -0.56, ry: r.tra(-0.25, 0.25) }, 0.74);
            if (n % 4 === 2) k.oggetto({ x: 0.15, z: 0.4, ry: 2.2, rz: 1.5, y: 0.28 }, () => sedia(k, { s: 0.5 }, 1.2, 'nero')); else if (n % 4) sedia(k, { x: r.tra(-0.15, 0.15), z: 0.22, ry: PI + r.tra(-0.9, 0.9), s: 0.5 }, 1.2, n % 2 ? 'tinta/nero' : 'nero');
          }); });
        // il boccione: una torre con il serbatoio in cima, al centro del quartiere
        k.oggetto({ x: TX, z: TY, rit: 0.5 }, () => {
          k.box(3.3, 0.3, 3.3, { t: 'nero' }); k.box(3, 0.12, 3, { y: 0.3, t: 'scuro/nero', linea: 0 });
          k.tronco(2.5, 2.5, 2.2, 2.2, 4.2, { t: 'carta/chiaro' }); k.box(1.5, 1, 0.3, { y: 2.4, z: 1.1, t: 'nero' }); k.box(0.26, 0.3, 0.3, { x: -0.4, y: 2.9, z: 1.3, t: 'chiaro', linea: 0, luce: 1 }); k.box(0.26, 0.3, 0.3, { x: 0.4, y: 2.9, z: 1.3, t: 'tinta', linea: 0 }); k.box(2.6, 0.3, 2.6, { y: 4.2, t: 'nero' });
          k.tornito([[0.5, 0], [0.55, 0.5], [1.45, 1.3], [1.5, 4.3], [1.3, 4.9], [0, 5]], 10, { y: 4.5, t: 'chiaro/scuro' }); k.prisma(10, 1.54, 1.54, 0.16, { y: 6.5, t: 'nero', linea: 0 }); k.prisma(10, 1.54, 1.54, 0.16, { y: 7.7, t: 'nero', linea: 0 }); k.prisma(10, 1.53, 1.53, 0.9, { y: 7.86, t: 'carta', linea: 0 });
          k.tornito([[0.3, 0], [0.42, 1.5], [0, 1.5]], 6, { x: -1.5, y: 2.2, rz: PI, t: 'carta/chiaro' });
        });
        // la pianta cresciuta troppo: il vaso riempie il cubicolo, le lame arrivano al soffitto che non c'è, i rami scavalcano le pareti
        if (PG) k.oggetto({ x: cx(PG[0]), z: cy(PG[1]), rit: 0.6 }, () => {
          k.tronco(1.1, 1.1, 1.5, 1.5, 1.3, { t: 'carta/chiaro' }); k.box(1.62, 0.24, 1.62, { y: 1.3, t: 'nero' });
          for (let a = 0; a < 11; a++) { const h = 3 + ((a * 37) % 10) * 0.4, p = 0.3 + (a % 4) * 0.42; k.gruppo({ y: 1.4, ry: a * 2.4, vento: 0.45 }, () => k.sagoma([[-0.3, 0], [0.3, 0], [0.8, h * 0.42], [0.62 + p, h], [0.1 + p * 0.3, h * 0.6]], 0.07, { x: 0.25, rz: -0.12 - (a % 3) * 0.1, t: a % 3 === 0 ? 'nero' : a % 3 === 1 ? 'tinta/nero' : 'chiaro/tinta' })); }
          [[0.4, 3.6], [2.6, 3], [4.4, 3.3]].forEach(([a, l], i) => k.gruppo({ ry: a }, () => { const P = [[0, 1.5, 0.4], [0, 2.7, l * 0.4], [0, 1.9, l * 0.75], [0, 0.5, l], [0, 0.12, l + 0.7]]; k.tubo(P, [0.14, 0.12, 0.1, 0.08, 0.05], { lati: 4, t: 'nero' });
            P.slice(1).forEach((q, j) => k.sagoma([[0, 0], [0.75, 0.3], [0.2, 0.62]], 0.05, { y: q[1], z: q[2], ry: j % 2 ? PI : 0, rz: 0.3, t: (i + j) % 2 ? 'tinta/nero' : 'chiaro/tinta', vento: 0.3 })); }));
        });
        // l'uscita: un'insegna sola, in fondo al labirinto, con la freccia che indica il muro
        if (US) { const x = cx(US[0]), y = cy(US[1]) + g / 2; insegna(k, { x: x + 0.2, z: y }, 3.4); uscite.push([1, ...W(x - 0.22, y + 0.2), 2.98, F, 0.46]); }
      });

      /* 3 · l'ufficio del direttore, la lastra più alta: trono e scrivania-bastione stanno di lato, girati verso i convocati, così
       * non coprono la sala stampanti; in fondo la vetrata con le veneziane (di notte una sola finestra resta accesa) e la buca per il putt */
      A.zona(3, (z) => z.segni({ n: 60, t: 'nero', lungo: 1.6, largo: 0.05, verso: F + 1.57 }));
      zona(3, (z, d) => {
        k.gruppo({ x: 0.9, z: 1.6 }, () => { k.corona(0.01, 3.65, 0, PI * 2, { t: 'carta', alta: 0.04 }); k.corona(3.15, 3.4, 0, PI * 2, { t: 'tinta', alta: 0.055 }); k.corona(3.62, 3.9, 0, PI * 2, { t: 'nero', alta: 0.04 }); });
        k.oggetto({ x: TRONO.x, z: TRONO.z, ry: TRONO.ry, s: TRONO.s, rit: 0.5 }, () => {
          // la poltrona: schienale a corona, largo e tagliente
          k.prisma(6, 1.5, 0.5, 0.5, { z: -2.5, t: 'nero' }); k.prisma(6, 0.3, 0.3, 1.2, { y: 0.4, z: -2.5, t: 'nero' }); k.box(3.5, 0.6, 2.6, { y: 1.5, z: -2.4, t: 'tinta/nero' });
          for (const x of [-1.9, 1.9]) k.box(0.5, 1.5, 2.2, { x, y: 1.9, z: -2.4, t: 'nero' });
          k.gruppo({ y: 2, z: -3.6, rx: -0.07, sy: 0.84 }, () => {
            k.sagoma([[-1.6, 0], [1.6, 0], [2.3, 6.3], [1.6, 7.8], [1, 6.9], [0, 8.6], [-1, 6.9], [-1.6, 7.8], [-2.3, 6.3]], 0.7, { t: 'tinta/nero' });
            k.sagoma([[-1.15, 0.5], [1.15, 0.5], [1.7, 6], [0, 7.4], [-1.7, 6]], 0.1, { z: 0.36, t: 'scuro/nero', linea: 0.6 });
            for (let j = 0; j < 4; j++) for (let i = -1; i <= 1; i++) k.prisma(4, 0.16, 0, 0.16, { x: i * (0.8 + j * 0.12) + ((j % 2) - 0.5) * 0.5, y: 1.4 + j * 1.35, z: 0.42, rx: PI / 2, t: 'carta', linea: 0 });
            [[-1.6, 7.8], [0, 8.6], [1.6, 7.8]].forEach(([x, y]) => k.sfera(0.26, { x, y: y + 0.1, dett: 0, t: 'carta' }));
          });
          // la scrivania: un bastione, con la targa che dice chi comanda
          for (const x of [-2.2, 2.2]) { k.box(2, 2, 2.6, { x, t: 'nero' }); for (let j = 0; j < 3; j++) k.box(1.5, 0.42, 0.06, { x, y: 0.25 + j * 0.6, z: 1.32, t: 'tinta', linea: 0 }); }
          k.box(2.6, 1.5, 0.2, { y: 0.5, z: 1, t: 'scuro/nero' }); k.box(6.8, 0.34, 3.2, { y: 2, t: 'carta/chiaro' }); k.box(6.9, 0.12, 3.3, { y: 1.9, t: 'nero', linea: 0 });
          k.box(3.6, 1, 0.3, { y: 2.3, z: 1.2, rx: -0.2, t: 'nero' }); k.box(3.3, 0.76, 0.06, { y: 2.42, z: 1.36, rx: -0.2, t: 'carta', linea: 0 });
          // la lampada da banchiere, le pratiche da firmare
          k.gruppo({ x: 2.5, y: 2.34, z: -0.3 }, () => { k.prisma(6, 0.5, 0.4, 0.14, { t: 'nero' }); k.tubo([[0, 0.1, 0], [0, 1.3, 0], [-0.5, 1.6, 0]], 0.07, { lati: 4, t: 'nero' }); k.prisma(4, 0.85, 0.5, 0.5, { x: -0.6, y: 1.4, sz: 0.55, fase: PI / 4, t: 'chiaro/tinta', luce: 1 }); });
          for (let i = 0; i < 4; i++) k.box(1.1, 0.14, 0.8, { x: -2.4 + i * 0.05, y: 2.34 + i * 0.14, z: -0.2, ry: i * 0.2, t: i % 2 ? 'chiaro/tinta' : 'carta/chiaro', linea: 0.6 });
        });
        // la vetrata in fondo: veneziane abbassate dappertutto, tranne dove qualcuno sta ancora lavorando
        k.oggetto({ x: -3.9, z: -4.9, ry: 0.05, rit: 0.6 }, () => {
          k.box(7.4, 0.5, 0.6, { t: 'nero' }); k.box(7.6, 0.45, 0.7, { y: 3.7, rz: 0.02, t: 'nero' }); for (let i = 0; i < 4; i++) k.box(0.34, 3.2, 0.5, { x: -3.45 + i * 2.3, y: 0.5, t: 'nero' });
          for (let i = 0; i < 3; i++) { const x = -2.3 + i * 2.3, acc = i === 1; k.box(1.96, 3.2, 0.1, { x, y: 0.5, t: acc ? 'carta' : 'scuro/nero', linea: 0, luce: acc ? 1 : 0 });
            for (let j = 0; j < (acc ? 2 : 8); j++) k.box(1.96, 0.12, 0.2, { x, y: 3.45 - j * 0.38, z: 0.02, rz: acc || j < 7 ? 0 : 0.09, t: acc ? 'nero' : 'chiaro/tinta', linea: 0 });
            if (acc) k.sagoma([[-0.62, 0], [0.62, 0], [0.5, 0.62], [0.24, 0.8], [0.3, 1.25], [0, 1.5], [-0.3, 1.25], [-0.24, 0.8], [-0.5, 0.62]], 0.04, { x: x + 0.3, y: 0.5, z: 0.09, t: 'nero', linea: 0 }); }
        });
        // il campo da putt: la buca, la bandierina, la pallina che non entra, il ferro appoggiato
        k.oggetto({ x: -1.6, z: -2.7 }, () => { k.chiazza(1.4, { t: 'chiaro', lunga: 1.3, lati: 13, alta: 0.05 }); k.corona(0.01, 0.34, 0, PI * 2, { t: 'nero', alta: 0.07 }); k.bandiera(2.6, { x: 0.02, z: -0.02, t: 'carta/chiaro' }); k.sfera(0.2, { x: 1.1, y: 0.08, z: 0.5, dett: 1, t: 'carta' }); k.tubo([[-1.4, 0.06, 0.6], [-1, 0.1, 0.5], [-0.7, 2.2, -0.6]], [0.12, 0.05, 0.04], { lati: 4, t: 'nero' }); });
        // l'angolo dei meriti: lingotti a piramide e la coppa del «miglior capo»
        k.oggetto({ x: 3.6, z: -4.3, ry: 0.3 }, () => { for (let j = 0; j < 3; j++) for (let i = 0; i < 3 - j; i++) k.tronco(1.1, 0.6, 0.9, 0.42, 0.4, { x: (i - (2 - j) / 2) * 1.15, y: j * 0.4, t: 'chiaro/tinta' }); });
        k.oggetto({ x: 5, z: -1.9 }, () => { if (!d(5, -1.9, 0.6)) return; k.box(1, 1.3, 1, { t: 'nero' }); k.tornito([[0.3, 0], [0.12, 0.2], [0.1, 0.6], [0.6, 1.3], [0.7, 1.7], [0.6, 1.7], [0, 1.2]], 7, { y: 1.3, t: 'carta/chiaro' }); });
        if (d(-8.1, -3.3, 0.6)) pianta(k, { x: -8.1, z: -3.3 }, 2.2);
      });

      /* 4 · la sala stampanti: una fotocopiatrice-mostro con la bocca spalancata che vomita un fiume di carta */
      zona(4, (z, d) => {
        k.oggetto({ x: STAMPA.x, z: STAMPA.z, ry: STAMPA.ry, s: STAMPA.s, rit: 0.5 }, () => {
          k.box(5.6, 3, 3.1, { t: 'nero' }); for (let j = 0; j < 4; j++) k.box(3.6, 0.26, 0.08, { y: 0.7 + j * 0.55, z: -1.58, t: 'chiaro', linea: 0 }); for (let j = 0; j < 3; j++) { k.box(5, 0.1, 0.06, { y: 0.75 + j * 0.8, z: 1.57, t: 'chiaro', linea: 0 }); k.box(0.9, 0.16, 0.12, { y: 0.35 + j * 0.8, z: 1.58, t: 'carta', linea: 0 }); }
          k.box(4.8, 1.5, 2.5, { y: 3, z: -0.1, t: 'nero' }); k.box(4.4, 1.3, 0.06, { y: 3.05, z: 1.16, t: 'scuro', linea: 0, luce: 0.6 });
          k.tronco(6.2, 3.5, 6.6, 3.7, 1.7, { y: 4.5, z: 0.1, t: 'carta/tinta' }); k.box(5.6, 0.08, 2.9, { y: 6.2, z: 0.1, t: 'chiaro', linea: 0, luce: 1 });
          // il coperchio alzato come una mascella, i denti, gli occhi con le sopracciglia
          k.gruppo({ y: 6.28, z: -1.7, rx: -0.6 }, () => { k.box(6.6, 0.55, 3.7, { z: 1.85, t: 'nero' }); k.box(5.2, 0.4, 1.7, { y: 0.55, z: 1.7, t: 'scuro/nero' }); for (let i = 0; i < 6; i++) k.cono(0.3, 0.8, { x: -2.5 + i, z: 3.4, rx: PI, lati: 4, t: 'carta' }); });
          for (let i = 0; i < 7; i++) k.cono(0.28, 0.8, { x: -2.1 + i * 0.7, y: 4.5, z: 1.5, rx: PI, lati: 4, t: 'carta' }); for (let i = 0; i < 6; i++) k.cono(0.26, 0.6, { x: -1.75 + i * 0.7, y: 3, z: 1.35, lati: 4, t: 'carta' });
          for (const x of [-1.8, 1.8]) { k.prisma(8, 0.56, 0.56, 0.12, { x, y: 5.3, z: 1.92, rx: PI / 2, t: 'nero' }); k.prisma(8, 0.4, 0.4, 0.06, { x, y: 5.3, z: 2.02, rx: PI / 2, t: 'chiaro', linea: 0, luce: 1 }); k.box(0.2, 0.3, 0.05, { x: x * 0.93, y: 5.12, z: 2.1, t: 'nero', linea: 0 }); k.box(1.5, 0.24, 0.12, { x, y: 5.86, z: 1.98, rz: x > 0 ? 0.4 : -0.4, t: 'nero', linea: 0 }); }
          // la lingua: il vassoio e il foglio senza fine che scende a terra
          k.box(3.4, 0.14, 2.2, { y: 3.05, z: 2.1, rx: 0.1, t: 'carta/chiaro' }); k.facce([[[-1.5, 2.85, 3.1], [1.5, 2.85, 3.1], [1.5, 0.05, 4.7], [-1.5, 0.05, 4.7]], [[-1.5, 2.8, 3.1], [-1.5, 0.02, 4.7], [1.5, 0.02, 4.7], [1.5, 2.8, 3.1]]], { t: 'carta/chiaro' });
          for (let i = 0; i < 5; i++) k.box(2.6, 0.03, 0.08, { y: 2.5 - i * 0.5, z: 3.33 + i * 0.285, rx: 0.52, t: 'scuro', linea: 0 });
          // il cassetto laterale strapieno e i cavi
          k.box(1.5, 0.2, 2.2, { x: 3.5, y: 3.5, rz: 0.25, t: 'nero' }); k.box(1.2, 0.3, 1.8, { x: 3.55, y: 3.72, rz: 0.25, t: 'carta/chiaro' }); k.tubo([[-2.9, 1.2, 0.6], [-3.9, 0.5, 1], [-4.6, 0.08, 2.2], [-4.2, 0.08, 3.6]], 0.1, { lati: 4, t: 'nero' });
        });
        // il modulo continuo: a fisarmonica sul pavimento fino all'orlo
        const via = [[-2.7, 2], [-5.6, 2.2], [-3.9, 3.8], [-7, 4.4], [-5.4, 5.9], [-8.6, 6.4]]; for (let i = 0; i < via.length - 1; i++) { const a = via[i], b = via[i + 1]; if (!d(b[0], b[1], 0.2)) break; k.nastro([a, b], 2.7, { t: i % 2 ? 'carta' : 'carta', alta: 0.05 + i * 0.012 }); k.nastro([a, b], 2.2, { t: 'chiaro', alta: 0.052 + i * 0.012 }); k.nastro([a, b], 1.9, { t: 'carta', alta: 0.054 + i * 0.012 }); }
        // risme a torre, toner, fogli appallottolati e fogli a terra
        [[-6.6, -1.4, 4.4, 0.2], [-7.6, 0.6, 2.4, -0.3], [5.9, 4.9, 1.1, 0.4], [4.9, -2.3, 2.6, 0.1], [3.6, -3.6, 1.2, 0.6]].forEach(([x, y, h, a], i) => k.oggetto({ x, z: y, ry: a, rz: i === 0 ? 0.06 : 0 }, () => { if (!d(x, y, 0.8)) return; const n = Math.round(h / 0.42); for (let j = 0; j < n; j++) k.box(1.5, 0.36, 1.1, { y: j * 0.42, ry: sin(j * 2.1 + i) * 0.16, x: sin(j * 1.3) * 0.08, t: j % 3 === 2 ? 'tinta/scuro' : 'carta/chiaro', linea: 0.7 }); }));
        [[6.3, -0.4], [7, 0.8], [5.9, 1]].forEach(([x, y], i) => d(x, y, 0.5) && k.barile(0.42, { x, z: y, t: i === 1 ? 'carta/scuro' : 'nero' }));
        z.semina({ n: 9, passo: 1.3, margine: 0.5 }, (x, y, i, r) => { const q = [x * C - y * S, x * S + y * C]; k.roccia(r.tra(0.28, 0.5), { x: q[0], z: q[1], dett: 0, piatta: 0.9, t: 'carta/chiaro' }); });
        z.semina({ n: 30, passo: 1, margine: 0.6, piazza: false, sentieri: false }, (x, y, i, r) => { const q = [x * C - y * S, x * S + y * C]; k.gruppo({ x: q[0], z: q[1], ry: r() * 3 }, () => { k.macchia([[-0.46, -0.33], [0.46, -0.33], [0.46, 0.33], [-0.46, 0.33]], { t: 'scuro', alta: 0.04 }); k.macchia([[-0.42, -0.36], [0.42, -0.36], [0.42, 0.24], [-0.42, 0.24]], { t: 'carta', alta: 0.05 }); }); });
      });

      /* 5 · il parcheggio: righe bianche sull'asfalto, il silos a due piani con la rampa, la sbarra, e l'auto del capo di traverso su due posti */
      zona(5, (z, d) => {
        // il silos: due piani sui pilastri, i parapetti, l'insegna in cima
        const piano = [[-3.3, -10.1], [1.5, -10.1], [3.5, -8], [4.4, -5], [-4.8, -5], [-4.2, -8]], tetto = [[-3.2, -10], [1.4, -10], [3.2, -8.2], [3.5, -6.9], [-4.1, -6.9]];
        const parapetto = (pts, y, salta) => k.gruppo({ y }, () => { for (let i = 0; i < pts.length; i++) { if (i === salta) continue; const a = pts[i], b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); k.box(0.16, 0.6, l, { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, ry: Math.atan2(b[0] - a[0], b[1] - a[1]), t: 'carta/chiaro' }); } });
        k.oggetto({ x: 0, z: 0, rit: 0.5 }, () => {
          k.estrudi(piano, 0.5, { y: 3, t: 'chiaro/tinta' }); [[-3.6, -5.6], [0, -5.6], [3.6, -5.6], [-3.4, -8.6], [0, -9.4], [2.4, -8.6]].forEach(([x, y]) => k.box(0.6, 3, 0.6, { x, z: y, t: 'carta/scuro' })); parapetto(piano, 3.5, 3); k.box(6.4, 0.6, 0.16, { x: -1.6, y: 3.5, z: -5, t: 'carta/chiaro' });
          k.estrudi(tetto, 0.5, { y: 6, t: 'chiaro/tinta' }); [[-3.4, -7.4], [0, -7.4], [2.9, -7.4], [-2.8, -9.5], [1, -9.5]].forEach(([x, y]) => k.box(0.5, 2.5, 0.5, { x, y: 3.5, z: y, t: 'carta/scuro' })); parapetto(tetto, 6.5, -1);
          k.cuneo(2.4, 3.5, 6.4, { x: 3.2, z: -1.8, t: 'chiaro/tinta' }); for (let i = 0; i < 4; i++) k.gruppo({ x: 3.2, y: 2.82 - i * 0.82, z: -3.6 + i * 1.5, rx: 0.5 }, () => k.sagoma([[-0.5, 0], [0, 0.5], [0.5, 0], [0.3, 0], [0, 0.26], [-0.3, 0]], 0.03, { rx: -PI / 2, y: 0.1, t: 'nero', linea: 0 }));
          k.gruppo({ x: -1.4, y: 6.5, z: -8.6 }, () => { k.box(0.34, 2.4, 0.34, { t: 'nero' }); k.box(3.3, 3.3, 0.4, { y: 2.2, rz: 0.08, t: 'nero' }); k.box(2.9, 2.9, 0.06, { y: 2.4, z: 0.21, rz: 0.08, t: 'carta', linea: 0, luce: 1 }); });
        });
        auto(k, { x: -1.9, y: 3.5, z: -6, ry: 0.15 }, { t: 'tinta/scuro' }); auto(k, { x: 1.9, y: 3.5, z: -5.9, ry: PI - 0.2 }, { t: 'carta/chiaro', l: 2.8 }); auto(k, { x: 1.4, y: 6.5, z: -8.3, ry: 0.4 }, { t: 'tinta/scuro', l: 2.8 }); auto(k, { x: -1.9, z: -6.4, ry: -PI / 2 }, { t: 'chiaro/tinta', l: 3 });
        // i posti a spina, quelli buoni davanti
        for (let i = 0; i < 6; i++) { const y = 6.2 + i * 2.2; let x1 = 9.8; while (x1 > 5 && !d(x1, y, 0.4)) x1 -= 0.3; if (x1 > 5.6) k.nastro([[4.9, y], [x1, y - 0.5]], 0.22, { t: 'carta', alta: 0.05 }); }
        for (let i = 0; i < 3; i++) { const y = 7.6 + i * 2.2; let x0 = -3; while (x0 < 0 && !d(x0, y, 0.4)) x0 += 0.3; if (x0 < 0.3) k.nastro([[x0, y - 0.4], [1, y]], 0.22, { t: 'carta', alta: 0.05 }); }
        k.gruppo({ x: 2.9, z: 10.4 }, () => k.macchia([[-0.3, 1.6], [0.3, 1.6], [0.3, -0.2], [0.9, -0.2], [0, -1.6], [-0.9, -0.2], [-0.3, -0.2]], { t: 'carta', alta: 0.05 }));
        k.gruppo({ x: -2.6, z: -1.6, ry: 0.6 }, () => k.macchia([[-0.3, 1.6], [0.3, 1.6], [0.3, -0.2], [0.9, -0.2], [0, -1.6], [-0.9, -0.2], [-0.3, -0.2]], { t: 'carta', alta: 0.05 }));
        // l'auto del capo: lunga, bianca, di traverso su due posti (e mezzo)
        auto(k, { x: 6.9, z: 9.7, ry: 0.55 }, { t: 'carta/chiaro', l: 5.8, w: 2.3, h: 1.7 }); auto(k, { x: 7.1, z: 14 , ry: -0.22 }, { t: 'tinta/scuro', l: 2.6, w: 1.4, h: 1.1 }); auto(k, { x: 2.7, z: 12.6, ry: PI / 2 + 0.08 }, { t: 'chiaro/tinta', l: 2.8, w: 1.4, fari: 1 });
        [[4.5, 8], [4.3, 11.4], [9.2, 11.6]].forEach(([x, y]) => d(x, y, 0.3) && k.oggetto({ x, z: y }, () => { k.box(0.5, 0.06, 0.5, { t: 'nero', linea: 0 }); k.cono(0.2, 0.7, { lati: 5, t: 'carta' }); k.prisma(5, 0.15, 0.1, 0.16, { y: 0.24, t: 'nero', linea: 0 }); }));
        // la guardiola della sbarra e i lampioni
        k.oggetto({ x: SBARRA.x + 1.2, z: SBARRA.z, ry: -0.1 }, () => { k.box(1.7, 2.3, 1.7, { t: 'carta/chiaro' }); k.box(1.2, 0.9, 0.06, { y: 1.1, z: 0.86, t: 'nero', linea: 0, luce: 1 }); k.box(0.06, 0.9, 1.2, { x: -0.86, y: 1.1, t: 'nero', linea: 0, luce: 1 }); k.box(2.3, 0.2, 2.3, { y: 2.3, rz: 0.05, t: 'nero' }); k.box(2.5, 0.8, 0.2, { y: 2.6, z: 0.95, t: 'nero' }); k.box(2.3, 0.6, 0.06, { y: 2.7, z: 1.06, t: 'carta', linea: 0, luce: 1 }); }); uscite.push([5, ...W(SBARRA.x + 1.09, SBARRA.z + 1.1), 3, F - 0.1, 0.4]);
        k.oggetto({ x: SBARRA.x, z: SBARRA.z }, () => k.box(0.5, 1.3, 0.5, { t: 'nero' }));
        k.lampione(5.4, { x: -5.4, z: -2.6, ry: 0.4 }); k.lampione(5, { x: 7.2, z: 3.6, ry: PI - 0.5 }); k.lampione(4.4, { x: 3.6, z: 16.2, ry: PI });
      });
    },
    vivo(A) {
      const L = A.L, z = A.lastre, in0 = (i, x, y) => { const q = W(x, y); return { x: q[0], z: q[1] }; };
      /* l'orologio a muro con i campanelli da sveglia: il sole di chi timbra il cartellino. Sta dietro all'isola, storto, e di notte
       * fa da luna. I minuti avanzano a scatti, le ore no (è sempre quasi ora di uscire); ogni undici secondi suona e trema tutto */
      const R = OROLOGIO.r, orologio = A.mobile(-1, { x: OROLOGIO.x, y: OROLOGIO.y, z: OROLOGIO.z, ombra: false }, (k) => {
        k.prisma(28, R, R, 0.5, { rx: PI / 2, z: -0.5, t: 'carta/chiaro', luce: 0.85 }); k.prisma(14, R * 0.96, R * 0.7, 0.7, { rx: PI / 2, z: -1.2, t: 'nero' }); k.box(2.2, 1.4, 0.3, { y: -R * 0.3, z: -1.4, t: 'scuro/nero' }); k.anello(R + 0.25, 0.5, { lati: 4, giri: 28, t: 'nero' });
        for (let i = 0; i < 12; i++) k.gruppo({ rz: (i / 12) * PI * 2 }, () => k.box(i % 3 ? 0.22 : 0.5, i % 3 ? 0.8 : 1.5, 0.12, { y: R - (i % 3 ? 1.2 : 1.9), z: 0.02, t: 'nero', linea: 0 }));
        for (const s of [-1, 1]) { k.gruppo({ rz: -s * 0.36 }, () => { k.box(0.4, 1.2, 0.4, { y: R + 0.3, t: 'nero' }); k.tornito([[2.1, 0], [1.9, 0.8], [1.1, 1.5], [0, 1.7]], 8, { y: R + 1.3, t: 'tinta/nero' }); k.sfera(0.3, { y: R + 3.1, dett: 0, t: 'carta' }); }); k.gruppo({ rz: PI - s * 0.42 }, () => k.tronco(0.7, 0.5, 0.36, 0.3, 1.9, { y: R + 0.3, t: 'nero' })); }
      });
      orologio.rotation.order = 'YXZ'; orologio.rotation.set(-0.42, F, 0.1);
      const lancetta = (lunga, larga) => A.mobile(-1, { dove: orologio, ombra: false }, (k) => { k.sagoma([[-larga, -1], [larga, -1], [larga * 0.6, lunga - 0.7], [0, lunga], [-larga * 0.6, lunga - 0.7]], 0.14, { z: 0.14, t: 'nero' }); k.prisma(8, 0.5, 0.5, 0.2, { rx: PI / 2, z: 0.1, t: 'nero' }); });
      const minuti = lancetta(R - 1.6, 0.3), ore = lancetta(R - 3.6, 0.42);
      const martello = A.mobile(-1, { dove: orologio, y: R + 0.9, ombra: false }, (k) => { k.box(0.24, 2.3, 0.24, { t: 'nero' }); k.box(1.5, 0.7, 0.5, { y: 2.1, t: 'nero' }); });
      // il caffè: i due fili che scendono nella tazza, la tazza piena, il velo che trabocca, il rivolo sul pavimento e la cascata dall'orlo
      A.acqua(2, { toni: ['nero', 'nero', 'chiaro', 'nero'], corsa: 1.5 }, (k) => k.gruppo({ ry: F }, () => {
        k.gruppo({ x: CAFFE.x, z: CAFFE.z }, () => { for (const x of [-0.32, 0.32]) k.box(0.16, 0.5, 0.16, { x, y: 3.75, z: 2 }); k.prisma(12, 2.36, 2.36, 0.05, { y: 3.84, z: 2.3 }); k.facce([[[-2.3, 4.14, 3.75], [-2.9, 0.06, 5.3], [-0.5, 0.06, 6.4], [-0.7, 4.14, 4.95]]]); });
        if (fiume) { k.nastro(fiume, [2.4, 3.4, 3, 3.8, 5], { alta: 0.09 }); const e = fiume[fiume.length - 1]; k.chiazza(2, { x: CAFFE.x - 1.7, z: CAFFE.z + 6.1, alta: 0.08 });
          [[-2.5, -1.3, -6.8], [-1.3, -0.1, -9], [-0.1, 1.2, -7.6], [1.2, 2.5, -9.6]].forEach(([a, b, giu], i) => k.facce([[[e[0] + a, giu, e[1] + 0.34 + i * 0.02], [e[0] + b, giu, e[1] + 0.34 + i * 0.02], [e[0] + b, 0.09, e[1]], [e[0] + a, 0.09, e[1]]]])); }
      }));
      if (pozza) A.acqua(1, { toni: ['nero', 'scuro', 'chiaro', 'nero'], corsa: 0.8 }, (k) => k.gruppo({ ry: F }, () => { k.chiazza(1.9, { x: pozza[0], z: pozza[1], lunga: 1.5, alta: 0.08 }); k.chiazza(0.8, { x: pozza[0] + 2.4, z: pozza[1] + 1.1, alta: 0.08 }); }));
      // la sbarra del parcheggio
      const s5 = in0(5, SBARRA.x, SBARRA.z), sbarra = A.mobile(5, { x: s5.x, y: 1.15, z: s5.z, ry: F }, (k) => { for (let i = 0; i < 6; i++) k.box(0.78, 0.22, 0.14, { x: -0.4 - i * 0.78, t: i % 2 ? 'nero' : 'carta' }); k.box(0.7, 0.5, 0.3, { x: 0.3, y: -0.14, t: 'nero' }); });
      // i fogli sputati dalla stampante: due giri, uno largo e lento, uno stretto e svelto
      const s4 = in0(4, STAMPA.x - 1.3, STAMPA.z + 4.2), giro = (r, n, y, ry) => { const m = A.mobile(4, { x: s4.x, y, z: s4.z, bordo: 1.6 }, (k) => { for (let i = 0; i < n; i++) k.gruppo({ rx: (i / n) * PI * 2 + sin(i * 5) * 0.2 }, () => k.box(1.05, 0.03, 0.78, { x: sin(i * 2.7) * 0.9, y: r * (0.86 + (i % 3) * 0.1), rz: sin(i * 1.9) * 0.6, ry: i * 1.1, t: i % 3 ? 'carta/chiaro' : 'chiaro/tinta' })); }); m.rotation.order = 'YXZ'; m.rotation.y = F + ry; return m; };
      const fogliA = giro(3.6, 7, 4.6, -0.9), fogliB = giro(2.4, 5, 4.4, -0.35);
      M.polvere(L, { tipo: 'fogli', n: 46, grande: 0.5, area: [13, 7, 13], centro: [z[4].c[0], z[4].y + 4.5, z[4].c[1]], vel: [-0.9, 1.4, 0.7], toni: ['carta', 'carta', 'chiaro', 'carta'], dove: A.gruppi[4] });
      // il vapore: sopra la tazza e dove la cascata lascia l'orlo
      const t2 = W(CAFFE.x, CAFFE.z + 2.3); M.polvere(L, { tipo: 'neve', seme: 'vapore', n: 34, grande: 0.4, area: [4.6, 5, 4.6], centro: [z[2].c[0] + t2[0], z[2].y + 6.6, z[2].c[1] + t2[1]], vel: [0.1, 0.9, 0], toni: ['carta', 'carta', 'chiaro', 'carta'], dove: A.gruppi[2] });
      if (fiume) { const e = fiume[fiume.length - 1], q = W(e[0], e[1] + 0.9); M.polvere(L, { tipo: 'neve', seme: 'salto', n: 44, grande: 0.4, area: [6, 8, 2.6], centro: [z[2].c[0] + q[0], z[2].y - 0.5, z[2].c[1] + q[1]], vel: [0.15, 1.2, 0.1], toni: ['carta', 'carta', 'chiaro', 'carta'], dove: A.gruppi[2] }); }
      // i fogli che il vento porta via dall'isola
      M.polvere(L, { tipo: 'fogli', seme: 'giro', n: 34, grande: 0.62, area: [70, 26, 70], centro: [0, 8, 0], vel: [2.2, 0.5, 1.2], toni: ['carta', 'carta', 'chiaro', 'carta'] });
      // le parole: la targa sulla scrivania, i profitti, l'insegna del parcheggio, le uscite
      const q3 = W(TRONO.x + sin(TRONO.ry) * 1.47 * TRONO.s, TRONO.z + cos(TRONO.ry) * 1.47 * TRONO.s), q5 = W(-1.4, -8.28); A.scritta(3, 'CAPO', { x: q3[0], y: 2.8 * TRONO.s, z: q3[1], ry: F + TRONO.ry, rx: -0.2, alta: 0.62 * TRONO.s, tono: 'nero' }); const q0 = W(-1.79, -2.12); A.scritta(0, 'UTILI', { x: q0[0], y: 6.76, z: q0[1], ry: F + 0.3, alta: 0.75, tono: 'nero' }); A.scritta(5, 'P', { x: q5[0], y: 10.55, z: q5[1], ry: F, alta: 2.5, tono: 'nero' });
      uscite.forEach(([i, x, y, h, ry, alta]) => A.scritta(i, 'USCITA', { x, y: h, z: y, ry, alta, tono: 'nero' }));
      /* di notte: la sbarra resta giù, dagli schermi del labirinto salgono i pixel, e il faro del guardiano parte dall'insegna del
       * parcheggio e fruga tra le auto e i cubicoli */
      const pixel = M.polvere(L, { tipo: 'pixel', seme: 'schermi', n: 54, grande: 0.2, area: [15, 4.5, 11], centro: [z[1].c[0], z[1].y + 3, z[1].c[1]], vel: [0, 0.7, 0], vento: 0.2, toni: ['carta', 'chiaro', 'carta', 'carta'], quanta: 0, dove: A.gruppi[1] });
      const f5 = W(-1.4, -8.4), faro = M.fascio ? M.fascio(L, { da: [z[5].c[0] + f5[0], z[5].y + 10.6, z[5].c[1] + f5[1]], a: [0, 0, 0], r1: 0.3, r2: 3, tono: 'carta', forza: 0 }) : null;
      const z1 = z[1], z5 = z[5]; let notte = 0;
      return { aggiorna(dt, t) {
        const n = Math.floor(t), f = (t - n) / 0.16, e = f >= 1 ? 1 : 1 + 2.7 * (f - 1) * (f - 1) * (f - 1) + 1.7 * (f - 1) * (f - 1), suona = Math.max(0, 1 - (t % 11) / 1.5);
        minuti.rotation.z = 0.5 - (n + e) * 0.2094; ore.rotation.z = -2.98 + sin(t * 41) * 0.07 * suona; martello.rotation.z = sin(t * 55) * 0.52 * Math.min(1, suona * 3);
        orologio.rotation.z = 0.1 + sin(t * 41) * 0.03 * suona; orologio.position.y = OROLOGIO.y + Math.abs(sin(t * 20.5)) * 0.3 * suona;
        sbarra.rotation.z = -(0.5 + 0.5 * sin(t * 0.7)) * 1.25 * (1 - notte) - 0.03 * notte * sin(t * 9) * Math.max(0, sin(t * 0.7));
        fogliA.rotation.x = t * 0.7; fogliB.rotation.x = t * 1.15 + 2;
        if (faro && A.chiuse.has(5)) { if (faro.mesh.visible) faro.forza(0); } else if (faro && notte > 0.02) { const m0 = 0.5 + 0.5 * sin(t * 0.23), m = m0 * m0 * (3 - 2 * m0), l = (0.5 + sin(t * 0.61) * 5) * (1 - m) + (2 + sin(t * 0.53) * 6) * m, p = (5 + cos(t * 0.47) * 5) * (1 - m) + (1 + cos(t * 0.41) * 4) * m;
          faro.a.set(z5.c[0] + (z1.c[0] - z5.c[0]) * m + l * C + p * S, z5.y + (z1.y - z5.y) * m, z5.c[1] + (z1.c[1] - z5.c[1]) * m - l * S + p * C); }
      }, ora(n) { notte = n; pixel.userData.quanta = n; if (faro) faro.forza(A.chiuse.has(5) ? 0 : n * 0.6); } };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
