/* Scenario «liceo»: una commedia scolastica dove gli oggetti di scuola sono grandi come edifici. Dietro e in alto il palco
 * dell'aula magna col sipario e la facciata con le matite per colonne; a sinistra la beuta che ribolle, a destra il canestro
 * di dieci metri; al centro il ciliegio; davanti, in basso, i palazzi di libri e il vassoio con forchetta e coltello.
 * 0 Palestra · 1 Mensa · 2 Biblioteca · 3 Laboratorio di chimica · 4 Cortile · 5 Aula magna · 6 Aule */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.arena) return;
  const { sin, cos, PI, atan2, abs } = Math;

  /* ---------- attrezzi di scena ---------- */
  // tratti dritti sul pavimento, tagliati sulla lastra: parquet, fughe, righe
  const righe = (k, z, o) => { const c = cos(o.ang || 0), s = sin(o.ang || 0), p = o.passo || 1.5, g = o.tratto || 1.3, w = (o.largo || 0.08) / 2, R = z.raggio + 1;
    for (let j = Math.ceil(-R / p); j * p < R; j++) for (let q = -R; q < R; q += g) { const x = c * (q + g / 2) - s * j * p, y = s * (q + g / 2) + c * j * p; if (!z.dentro(x, y, 0.4) || (o.rado && k.rnd() < o.rado) || (o.se && !o.se(x, y))) continue;
      k.triangoliDa([-g / 2, 0, -w, -g / 2, 0, w, g / 2, 0, w, -g / 2, 0, -w, g / 2, 0, w, g / 2, 0, -w], { x, y: o.alta || 0.035, z: y, ry: -(o.ang || 0), t: o.t || 'nero', linea: 0 }); } };
  const scacchi = (k, z, o) => { const c = cos(o.ang || 0), s = sin(o.ang || 0), p = o.passo, h = p / 2;
    for (let i = -16; i <= 16; i++) for (let j = -16; j <= 16; j++) { if ((i + j) & 1) continue; const x = (i * c - j * s) * p, y = (i * s + j * c) * p; if (!z.dentro(x, y, p * 0.72)) continue;
      k.triangoliDa([-h, 0, -h, -h, 0, h, h, 0, h, -h, 0, -h, h, 0, h, h, 0, -h], { x, y: 0.035, z: y, ry: -(o.ang || 0), t: o.t || 'nero', linea: 0 }); } };
  const rett = (k, w, d, o) => k.triangoliDa([-w / 2, 0, -d / 2, -w / 2, 0, d / 2, w / 2, 0, d / 2, -w / 2, 0, -d / 2, w / 2, 0, d / 2, w / 2, 0, -d / 2], Object.assign({ y: 0.045, linea: 0 }, o));
  // festone di bandierine tra due punti
  const festone = (k, a, b, n, giu) => { const P = []; for (let i = 0; i <= n; i++) { const e = i / n; P.push([a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e - sin(e * PI) * giu, a[2] + (b[2] - a[2]) * e]); }
    k.tubo(P, 0.04, { lati: 3, t: 'nero', linea: 0.5 }); for (let i = 0; i < n; i++) { const p = P[i], q = P[i + 1]; k.sagoma([[-0.34, 0], [0.34, 0], [0, -0.85]], 0.04, { x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2 - 0.02, z: (p[2] + q[2]) / 2, ry: atan2(-(q[2] - p[2]), q[0] - p[0]), t: ['carta', 'tinta', 'nero', 'chiaro'][i % 4], linea: 0.6 }); if (i) k.prisma(4, 0.16, 0, 0.34, { x: p[0], y: p[1] - 0.4, z: p[2], t: 'carta', luce: 1, linea: 0 }); } };
  // libro gigante coricato: il dorso verso +z, le pagine sugli altri lati
  const libro = (k, w, h, d, o) => k.gruppo(o, () => { const t = o.t || 'tinta/scuro'; k.box(w, 0.16, d, { t }); k.box(w, 0.16, d, { y: h - 0.16, t }); k.box(w, h, 0.22, { z: d / 2 - 0.11, t });
    k.box(w - 0.3, h - 0.3, d - 0.4, { y: 0.15, z: -0.12, t: 'carta/chiaro' }); k.box(w - 0.28, 0.05, d - 0.38, { y: h * 0.38, z: -0.12, t: 'chiaro', linea: 0 }); k.box(w - 0.28, 0.05, d - 0.38, { y: h * 0.64, z: -0.12, t: 'chiaro', linea: 0 });
    k.box(w * 0.5, h * 0.2, 0.04, { x: -w * 0.1, y: h * 0.62, z: d / 2 + 0.01, t: o.fregio || 'carta', linea: 0 }); });
  const finestra = (k, o) => k.gruppo(o, () => { k.box(0.74, 0.96, 0.06, { t: 'carta', linea: 0 }); k.box(0.56, 0.78, 0.08, { y: 0.09, t: 'nero', luce: 1, linea: 0 }); k.box(0.06, 0.78, 0.1, { y: 0.09, t: 'carta', linea: 0 }); });
  // matita gigante in piedi, la punta in su
  const matita = (k, h, o) => k.oggetto(o, () => { const t = o.t || 'tinta/scuro', r = o.r || 0.46; k.prisma(6, r * 1.05, r * 1.05, 0.5, { t: 'chiaro/tinta' }); k.prisma(6, r * 1.08, r * 1.08, 0.3, { y: 0.5, t: 'carta/chiaro' }); k.prisma(6, r, r, h - 2, { y: 0.8, t }); k.prisma(6, r, r * 0.24, 0.95, { y: h - 1.2, t: 'carta/chiaro' }); k.prisma(6, r * 0.24, 0, 0.3, { y: h - 0.25, t: 'nero' }); });
  const banco = (k, o) => k.gruppo(o, () => { k.box(1.6, 0.12, 1, { y: 0.95, t: 'carta/chiaro' }); k.box(1.4, 0.3, 0.8, { y: 0.66, t: 'tinta/scuro' }); for (const [x, y] of [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]]) k.box(0.09, 0.95, 0.09, { x, z: y, t: 'nero', linea: 0.6 }); });

  M.arena('liceo', {
    terra: 'chiaro/tinta', bordo: 'carta/chiaro', fianco: 'tinta/scuro', fianco2: 'scuro/nero', sentiero: 'nero', ponte: 'carta/tinta',
    cielo: { disco: [0.46, 0.24, 0.19], disegno: 'raggi' }, sole: [0.56, 0.66, 0.44],
    zone: [
      { alta: 3.4, terra: 'carta/chiaro', piazza: [1.5, 1, 3.2], distanza: 38, sguardo: 0.42 },
      { alta: -1.8, terra: 'chiaro/tinta', piazza: [0, 3.2, 3] },
      { alta: -1, terra: 'tinta/scuro', segno: 'carta', piazza: [2, 6, 3.2] },
      { alta: 1.4, terra: 'scuro/nero', segno: 'carta', bordo: 'chiaro/tinta', piazza: [0.4, 4.6, 2.8], lato: -0.35 },
      { alta: 0.8, terra: 'tinta/scuro', segno: 'carta', piazza: [0.6, 2.6, 2.6] },
      { alta: 4.4, terra: 'nero', segno: 'carta', bordo: 'chiaro/tinta', piazza: [1.6, 2.4, 2.8], cartello: 3.4, lato: -0.1 },
      { alta: 3.2, terra: 'carta/chiaro', piazza: [1, 1.5, 2.8], cartello: 3.4, lato: 0.3, sguardo: 0.38, distanza: 37 },
    ],
    costruisci(k, A) {
      /* 0 · la palestra: parquet chiaro, l'area dipinta, il canestro alto dieci metri col tabellone, gli spalti, il segnapunti */
      A.zona(0, (z) => {
        k.oggetto({}, () => righe(k, z, { ang: 0.52 + PI / 2, passo: 1.1, tratto: 2.6, t: 'chiaro', largo: 0.06, rado: 0.1 }));
        k.oggetto({ x: -0.6, z: -1.8, ry: 0.52, rit: 0.45 }, () => {
          rett(k, 3.8, 5.4, { z: -4.4, t: 'tinta' }); k.corona(1.75, 1.95, -PI / 2, PI / 2, { z: -1.7, t: 'tinta', alta: 0.045 }); k.corona(4.9, 5.12, -1, 1, { z: -7, t: 'tinta', alta: 0.045 }); rett(k, 8.6, 0.22, { z: 4.7, t: 'tinta' }); k.corona(1.7, 1.92, PI / 2, PI * 1.5, { z: 4.7, t: 'tinta', alta: 0.045 });
          // il canestro
          k.box(1.6, 0.5, 1.6, { z: -8.2, t: 'nero' }); k.tubo([[0, 0.4, -8.2], [0, 7.6, -8.2], [0, 9.6, -7.6], [0, 10.2, -6.9]], [0.36, 0.3, 0.26, 0.24], { lati: 6, t: 'tinta/scuro' });
          k.box(5.4, 3.6, 0.26, { y: 8.5, z: -6.8, t: 'carta/chiaro' }); for (const [w, h, y] of [[5.4, 0.2, 8.5], [5.4, 0.2, 11.9]]) k.box(w, h, 0.34, { y, z: -6.8, t: 'nero', linea: 0 }); for (const x of [-2.6, 2.6]) k.box(0.2, 3.6, 0.34, { x, y: 8.5, z: -6.8, t: 'nero', linea: 0 });
          for (const [w, h, x, y] of [[2, 0.14, 0, 9.1], [2, 0.14, 0, 10.5], [0.14, 1.54, -1, 9.1], [0.14, 1.54, 1, 9.1]]) k.box(w, h, 0.06, { x, y, z: -6.65, t: 'tinta', linea: 0 });
          k.anello(1.2, 0.11, { rx: PI / 2, y: 9, z: -5.4, lati: 4, giri: 14, t: 'tinta/scuro' }); k.box(0.3, 0.16, 0.5, { y: 8.94, z: -6.5, t: 'nero' });
          for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2, b = a + 0.5; k.tubo([[sin(a) * 1.2, 9, -5.4 + cos(a) * 1.2], [sin(b) * 0.95, 8, -5.4 + cos(b) * 0.95], [sin(a) * 0.72, 7.1, -5.4 + cos(a) * 0.72]], 0.035, { lati: 3, t: 'nero', linea: 0.4 }); }
          // la cavallina e i materassi
          k.oggetto({ x: 4.2, z: 0.2, ry: 0.5 }, () => { k.box(2.6, 0.3, 1.6, { t: 'tinta/scuro' }); k.box(2.4, 0.3, 1.5, { y: 0.3, rz: 0.04, t: 'chiaro/tinta' }); });
          k.oggetto({ x: 3.6, z: -3.2, ry: -0.3 }, () => { for (const x of [-0.7, 0.7]) k.tronco(0.5, 0.8, 0.2, 0.3, 1.3, { x, t: 'nero' }); k.box(2.3, 0.6, 0.8, { y: 1.3, t: 'tinta/scuro' }); k.box(2.3, 0.14, 0.84, { y: 1.9, t: 'carta/chiaro' }); });
        });
        // gli spalti con le bandierine
        k.oggetto({ x: -6.4, z: -4.3, ry: 1.44, rit: 0.5 }, () => { k.scala(6.6, 2.6, 2.4, 4, { t: 'chiaro/tinta' }); for (let i = 0; i < 4; i++) k.box(6.6, 0.07, 0.3, { y: 0.65 * (i + 1), z: 1.05 - i * 0.6, t: 'tinta', linea: 0 });
          for (const x of [-3.3, 3.3]) k.tubo([[x, 2.6, -1.1], [x, 6.2, -1.1]], 0.07, { lati: 4, t: 'nero' }); festone(k, [-3.3, 6.1, -1.1], [3.3, 6.1, -1.1], 8, 0.9); });
        // il segnapunti
        k.oggetto({ x: 3.2, z: -5.4, ry: 0.75 }, () => { for (const x of [-1.3, 1.3]) k.box(0.2, 4.4, 0.2, { x, t: 'nero' }); k.box(3.8, 2, 0.5, { y: 3.6, t: 'nero' }); k.box(1.3, 1.2, 0.06, { x: -0.95, y: 4, z: 0.26, t: 'carta', luce: 1, linea: 0 }); k.box(1.3, 1.2, 0.06, { x: 0.95, y: 4, z: 0.26, t: 'tinta', luce: 1, linea: 0 }); });
        z.semina({ n: 5, r: 8, passo: 1.4, evita: [[-0.6, -1.8, 3], [-4, -7, 4], [-6.4, -4.3, 4], [3, -3, 3.4]] }, (x, y, i) => k.oggetto({ x, z: y }, () => (i % 2 ? k.sfera(0.5, { y: 0.46, t: 'tinta/scuro', dett: 1 }) : k.cono(0.34, 0.9, { lati: 8, t: 'tinta/scuro' }))));
      });

      /* 1 · la mensa: piastrelle a scacchi, il vassoio grande come una piazza, forchetta e coltello piantati come obelischi */
      A.zona(1, (z) => {
        k.oggetto({}, () => scacchi(k, z, { passo: 1.7, ang: 0.25, t: 'carta' }));
        k.oggetto({ x: 2.2, z: -3.7, ry: 0.22, rit: 0.4 }, () => { k.box(8.6, 0.4, 5.6, { t: 'tinta/scuro' }); k.box(8, 0.06, 5, { y: 0.4, t: 'scuro', linea: 0 });
          k.prisma(16, 2.1, 2.35, 0.3, { x: -1.6, y: 0.4, z: 0.2, t: 'carta/chiaro' }); k.roccia(1.55, { x: -1.6, y: 0.7, z: 0.2, piatta: 0.9, t: 'chiaro/tinta' }); for (const [x, y, zz] of [[-2, 1.7, 0.5], [-1, 1.8, -0.2], [-1.5, 1.5, 1.1]]) k.sfera(0.5, { x, y, z: zz, t: 'scuro/nero', dett: 1 });
          k.box(1.5, 2.1, 1.5, { x: 2.9, y: 0.4, z: -1.4, ry: 0.3, t: 'carta/chiaro' }); k.falda(1.5, 1.5, 0.8, { x: 2.9, y: 2.5, z: -1.4, ry: 0.3, t: 'carta/chiaro' }); k.box(1.56, 0.6, 1.56, { x: 2.9, y: 1, z: -1.4, ry: 0.3, t: 'tinta', linea: 0 });
          k.prisma(10, 0.62, 0.82, 2.3, { x: 1.2, y: 0.4, z: -1.6, t: 'carta/chiaro' }); k.prisma(10, 0.74, 0.74, 0.05, { x: 1.2, y: 2.7, z: -1.6, t: 'tinta', linea: 0 }); k.tubo([[1.3, 1, -1.6], [1.6, 3.6, -1.5], [2.1, 3.9, -1.4]], 0.09, { lati: 5, t: 'tinta/scuro' });
          k.sfera(0.85, { x: 2.6, y: 1.2, z: 1.3, t: 'tinta/scuro' }); k.tubo([[2.6, 2, 1.3], [2.8, 2.5, 1.3]], 0.06, { lati: 4, t: 'nero' }); k.sagoma([[0, 0], [0.6, 0.2], [0.2, 0.5]], 0.05, { x: 2.8, y: 2.3, z: 1.3, t: 'nero' }); });
        // la forchetta e il coltello
        k.oggetto({ x: -2.7, z: -3.6, ry: 0.5, rz: -0.07, rit: 0.6 }, () => { k.tronco(0.56, 0.34, 0.8, 0.3, 5, { t: 'carta/chiaro' }); k.sagoma([[-0.4, 5], [0.4, 5], [1.25, 6.3], [1.25, 6.9], [-1.25, 6.9], [-1.25, 6.3]], 0.3, { t: 'carta/chiaro' }); for (let i = 0; i < 4; i++) k.tronco(0.4, 0.28, 0.1, 0.16, 2.9, { x: -1.05 + i * 0.7, y: 6.9, t: 'carta/chiaro' }); });
        k.oggetto({ x: 7.6, z: -4.4, ry: 0.5, rz: 0.1, rit: 0.6 }, () => { k.tronco(0.7, 0.44, 0.6, 0.4, 3.2, { t: 'nero' }); k.sagoma([[-0.42, 3.2], [0.42, 3.2], [0.6, 7.6], [0.2, 8.8], [-0.42, 8.3]], 0.16, { t: 'carta/chiaro' }); for (const y of [1, 2.1]) k.prisma(6, 0.1, 0.1, 0.5, { y, z: 0.1, rx: PI / 2, t: 'carta', linea: 0 }); });
        // i tavoloni con le panche
        for (const [x, y, ry] of [[-2.6, 9.6, 0.28], [-3.4, 13.6, 0.5]]) k.oggetto({ x, z: y, ry }, () => { k.box(6, 0.18, 1.4, { y: 1, t: 'carta/chiaro' }); for (const q of [-2.5, 2.5]) k.box(0.2, 1, 1.1, { x: q, t: 'nero' }); for (const s of [-1.25, 1.25]) { k.box(6, 0.14, 0.5, { y: 0.52, z: s, t: 'tinta/scuro' }); for (const q of [-2.5, 2.5]) k.box(0.14, 0.52, 0.4, { x: q, z: s, t: 'nero', linea: 0.6 }); }
          for (const q of [-1.8, 0.2, 1.9]) { k.box(1, 0.08, 0.7, { x: q, y: 1.18, ry: q, t: 'tinta/scuro' }); k.prisma(8, 0.16, 0.2, 0.34, { x: q + 0.5, y: 1.18, z: 0.3, t: 'carta/chiaro', linea: 0.6 }); } });
        // la pila dei piatti e il carrello
        k.oggetto({ x: 5.4, z: 2.4 }, () => { k.box(1.8, 1.1, 1.3, { t: 'nero' }); for (let i = 0; i < 7; i++) k.prisma(10, 0.62, 0.7, 0.14, { y: 1.1 + i * 0.17, x: sin(i) * 0.05, t: i % 2 ? 'carta/chiaro' : 'carta/tinta', linea: 0.7 }); });
        festone(k, [-2.7, 9.2, -3.6], [7.4, 8.4, -4.4], 11, 1.6);
      });

      /* 2 · la biblioteca: pile di libroni come palazzi, con porte e finestre sui dorsi; la scala a chiocciola, la lampada da tavolo */
      A.zona(2, (z) => {
        z.segni({ n: 70, r: 16, t: 'scuro', lungo: 1.2, largo: 0.1, verso: 0.8 }); k.corona(3.7, 4, 0, PI * 2, { x: 2, z: 6, t: 'carta', alta: 0.04 });
        const toni = ['carta/chiaro', 'nero', 'chiaro/tinta', 'scuro/nero', 'carta/tinta'];
        // ogni libro è un piano: sul dorso i nervi, la porta ad arco al piano terra, tre finestre che di notte si accendono
        const pila = (x, y, n, ry0, w, tetto) => k.oggetto({ x, z: y, ry: ry0, rit: 0.45 }, () => { let q = 0; for (let i = 0; i < n; i++) { const h = k.rnd.tra(1.6, 1.95), ww = w * k.rnd.tra(0.86, 1) * (1 - i * 0.04), ry = k.rnd.tra(-0.2, 0.2), d = ww * 0.72, t = toni[(i + n) % 5], bianco = t === 'carta/chiaro' || t === 'carta/tinta';
          libro(k, ww, h, d, { y: q, ry, x: k.rnd.tra(-0.2, 0.2), t, fregio: t });
          k.gruppo({ y: q, ry, z: 0 }, () => k.gruppo({ z: d / 2 + 0.02 }, () => { for (const u of [-0.44, 0.44]) k.box(0.16, h, 0.07, { x: ww * u, t: bianco ? 'tinta' : 'carta', linea: 0 });
            if (i === 0) { k.sagoma([[-0.62, 0], [0.62, 0], [0.62, h * 0.5], [0.36, h * 0.74], [0, h * 0.82], [-0.36, h * 0.74], [-0.62, h * 0.5]], 0.08, { t: 'nero', luce: 0.9, linea: 0 }); k.box(0.07, h * 0.8, 0.1, { t: 'carta', linea: 0 }); k.box(1.7, 0.16, 0.5, { z: 0.25, t: 'carta/chiaro' }); for (const u of [-0.27, 0.27]) finestra(k, { x: ww * u, y: h * 0.2, s: h * 0.56 }); }
            else for (const u of [-0.27, 0, 0.27]) finestra(k, { x: ww * u, y: h * 0.17, s: h * 0.66 }); })); q += h; }
          // il libro aperto che fa da tetto, col segnalibro che pende
          if (tetto) k.gruppo({ y: q + 0.75 }, () => { for (const e of [-1, 1]) k.gruppo({ rz: e * -0.6, x: e * 0.05 }, () => { k.box(2.7, 0.14, 3.8, { x: e * 1.35, t: 'tinta/scuro' }); k.box(2.5, 0.2, 3.6, { x: e * 1.3, y: -0.2, t: 'carta/chiaro' }); }); k.tubo([[0, 0.1, 1.8], [0.1, 0.4, 2.3], [0.2, -1.2, 2.6]], 0.07, { lati: 4, t: 'carta/chiaro', vento: 0.8 }); }); });
        pila(-5.4, -1.6, 4, 0.5, 4.8, true); pila(-8.4, 4.4, 3, 0.9, 4.4); pila(-1.4, -4.8, 2, 0.2, 4); pila(6.4, 12.4, 1, 0.7, 3.4);
        // la scala a chiocciola
        k.oggetto({ x: -2.3, z: 0.6, rit: 0.5 }, () => { k.cilindro(0.2, 5.8, { t: 'nero' }); const R = []; for (let i = 0; i < 17; i++) { const a = i * 0.5; k.box(1.6, 0.14, 0.6, { x: sin(a) * 0.95, y: 0.3 + i * 0.31, z: cos(a) * 0.95, ry: a - PI / 2, t: i % 2 ? 'carta/chiaro' : 'carta/tinta' }); R.push([sin(a) * 1.7, 1.3 + i * 0.31, cos(a) * 1.7]); if (i % 2 === 0) k.box(0.07, 1, 0.07, { x: sin(a) * 1.7, y: 0.3 + i * 0.31, z: cos(a) * 1.7, t: 'nero', linea: 0.5 }); } k.tubo(R, 0.06, { lati: 4, t: 'nero' }); k.sfera(0.3, { y: 5.8, t: 'carta/chiaro', dett: 0 }); });
        // la lampada da tavolo che fa da lampione
        k.oggetto({ x: 6.2, z: 0.9, ry: -2.2, rit: 0.55 }, () => { k.prisma(10, 1.1, 0.9, 0.3, { t: 'nero' }); k.tubo([[0, 0.3, 0], [-0.5, 3.4, 0], [1.3, 6, 0]], 0.13, { lati: 5, t: 'nero' }); k.sfera(0.26, { x: -0.5, y: 3.4, t: 'carta/chiaro', dett: 0 }); k.gruppo({ x: 1.3, y: 6, rz: -0.9 }, () => { k.prisma(10, 0.4, 1.25, 1.3, { y: -1.3, sy: -1, t: 'carta/chiaro' }); k.prisma(10, 1.1, 1.1, 0.06, { y: -1.34, t: 'carta', luce: 1, linea: 0 }); }); k.corona(0, 2.4, 0, PI * 2, { x: 2.6, t: 'tinta/scuro', luce: 0.75, alta: 0.03 }); });
        // il foglio a righe sotto gli occhiali, il festone dalla pila alla lampada
        k.oggetto({ x: -3.2, z: 10.8, ry: 0.5 }, () => { rett(k, 5.2, 6.2, { t: 'carta' }); for (let i = 0; i < 8; i++) rett(k, 4.4, 0.07, { z: -2.4 + i * 0.66, y: 0.07, t: 'tinta' }); rett(k, 0.07, 6.2, { x: -1.9, y: 0.075, t: 'tinta' }); });
        // gli occhiali dimenticati, la matita, la gomma
        k.oggetto({ x: -2.8, z: 11.6, ry: 0.5 }, () => { for (const x of [-1, 1]) { k.anello(0.82, 0.1, { x, y: 0.12, rx: PI / 2, lati: 4, giri: 12, t: 'nero' }); k.prisma(12, 0.74, 0.74, 0.04, { x, y: 0.08, t: 'carta', linea: 0 }); } k.box(0.5, 0.12, 0.12, { y: 0.1, t: 'nero' }); for (const x of [-1.8, 1.8]) k.box(0.1, 0.1, 2.2, { x, y: 0.1, z: -1.1, t: 'nero', linea: 0.6 }); });
        k.gruppo({ x: 6.4, z: 5.6, y: 0.4, rz: PI / 2, ry: 0.8 }, () => matita(k, 5.2, { t: 'carta/chiaro', r: 0.4 })); k.box(1.3, 0.6, 0.8, { x: -6.6, z: 9.4, ry: 0.4, t: 'carta/chiaro' });
      });

      /* 3 · il laboratorio: la beuta gigante che ribolle e fuma, la rastrelliera di provette, la serpentina di vetro, l'atomo */
      A.zona(3, (z) => {
        k.oggetto({}, () => { righe(k, z, { ang: 0.2, passo: 1.6, t: 'tinta', largo: 0.07 }); righe(k, z, { ang: 0.2 + PI / 2, passo: 1.6, t: 'tinta', largo: 0.07 }); });
        k.oggetto({ x: -1, z: -1.8, rit: 0.5 }, () => { k.tornito([[0, 0], [3, 0], [3.2, 0.5], [2.9, 1.4], [2.07, 3.2]], 12, { t: 'tinta/scuro', luce: 1 }); for (let i = 0; i < 10; i++) k.corona(3.5, i % 2 ? 4.5 : 5.4, i * 0.628 + 0.1, i * 0.628 + 0.5, { t: 'scuro/nero', luce: 0.8, alta: 0.02 }); k.tornito([[2.07, 3.2], [1, 5.6], [0.8, 6], [0.8, 8], [1.08, 8.2], [1.08, 8.4], [0.7, 8.4]], 12, { t: 'carta/chiaro' }); k.prisma(12, 2.12, 2.12, 0.1, { y: 3.2, t: 'nero', linea: 0 });
          for (const [a, y, r] of [[0.4, 1.4, 0.45], [1.1, 2.3, 0.3], [0.1, 2.6, 0.24], [1.6, 1.1, 0.34], [0.8, 0.8, 0.22]]) k.sfera(r, { x: sin(a) * (3.1 - y * 0.4), y, z: cos(a) * (3.1 - y * 0.4), t: 'carta', dett: 0, linea: 0.7 });
          for (let i = 0; i < 4; i++) k.box(0.5 - (i % 2) * 0.2, 0.07, 0.06, { x: sin(0.75) * (1.75 - i * 0.24), y: 3.9 + i * 0.5, z: cos(0.75) * (1.75 - i * 0.24), ry: 0.75, t: 'nero', linea: 0 });
          // il fumo: nuvole tonde che salgono di sbieco
          [[0, 9.6, 0, 1], [-0.9, 10.9, 0.3, 1.3], [-2.2, 12.2, 0.2, 1.6], [-3.4, 13.9, 0.6, 1.9], [-1.6, 13.6, -0.2, 1.2]].forEach(([x, y, zz, r], i) => k.sfera(r, { x, y, z: zz, t: i % 2 ? 'carta/chiaro' : 'chiaro/tinta', dett: 1, vento: 0.5 })); });
        // le provette
        k.oggetto({ x: 3.2, z: -0.4, ry: 0.55, rit: 0.5 }, () => { for (const y of [1.2, 3]) k.box(4.6, 0.2, 1.3, { y, t: 'nero' }); for (const x of [-2.2, 2.2]) k.box(0.2, 3.2, 1.3, { x, t: 'nero' });
          [['tinta/scuro', 1.9], ['carta/chiaro', 2.8], ['chiaro/tinta', 1.3], ['tinta/scuro', 2.4]].forEach(([t, q], i) => k.gruppo({ x: -1.65 + i * 1.1, y: 0.3, rz: (i - 1.5) * 0.03 }, () => { k.tornito([[0, 0], [0.3, 0.1], [0.42, 0.4], [0.42, q]], 8, { t, luce: 0.5 }); k.tornito([[0.42, q], [0.42, 4.6], [0.52, 4.7], [0.36, 4.7]], 8, { t: 'carta/chiaro' }); k.prisma(8, 0.44, 0.44, 0.07, { y: q, t: 'nero', linea: 0 }); })); });
        // la serpentina sul sostegno e il becher che raccoglie
        k.oggetto({ x: -3.3, z: 4, rit: 0.5 }, () => { k.box(1.8, 0.2, 1.4, { t: 'nero' }); k.tubo([[-0.6, 0, 0], [-0.6, 6.4, 0]], 0.09, { lati: 4, t: 'nero' }); k.box(1.4, 0.14, 0.14, { y: 5.8, t: 'nero' }); const H = []; for (let j = 0; j <= 34; j++) { const a = j * 0.62; H.push([0.5 + sin(a) * 0.62, 5.7 - j * 0.11, cos(a) * 0.62]); } k.tubo(H, 0.1, { lati: 4, t: 'carta/chiaro' });
          k.prisma(10, 0.62, 0.72, 1.3, { x: 1.2, z: 0.9, t: 'carta/chiaro' }); k.prisma(10, 0.64, 0.7, 0.7, { x: 1.2, z: 0.9, t: 'tinta/scuro', luce: 0.6, linea: 0 }); });
        // il fornello col pallone
        k.oggetto({ x: 3.2, z: 8 }, () => { for (let i = 0; i < 3; i++) k.tubo([[sin(i * 2.1) * 0.8, 0, cos(i * 2.1) * 0.8], [sin(i * 2.1) * 0.5, 1.5, cos(i * 2.1) * 0.5]], 0.06, { lati: 4, t: 'nero' }); k.anello(0.5, 0.06, { y: 1.5, rx: PI / 2, lati: 4, giri: 10, t: 'nero' }); k.sfera(0.8, { y: 2.1, t: 'carta/chiaro', dett: 1 }); k.prisma(8, 0.28, 0.34, 0.9, { y: 2.7, t: 'carta/chiaro' }); k.cono(0.26, 0.9, { y: 0.3, lati: 5, t: 'carta', luce: 1 }); k.prisma(6, 0.3, 0.2, 0.3, { t: 'nero' }); });
        k.oggetto({ x: -0.4, z: 11.2 }, () => { k.prisma(6, 0.8, 0.5, 0.5, { t: 'nero' }); k.tubo([[0, 0.5, 0], [0, 1.9, 0]], 0.1, { lati: 4, t: 'nero' }); });
      });

      /* 4 · il cortile: il ciliegio colossale in fiore, la fontana, le panchine, i petali sul prato */
      A.zona(4, (z) => {
        z.segni({ n: 34, r: 9, t: 'chiaro', lungo: 0.34, largo: 0.16 }); k.chiazza(3.4, { x: 4.2, z: -2.8, t: 'chiaro', lunga: 1.3, lati: 9 });
        z.semina({ n: 22, r: 5, x: 4.2, z: -2.6, passo: 0.5, piazza: false, sentieri: false }, (x, y, i, r) => k.triangoliDa([0, 0.07, 0.2, 0.14, 0.07, 0, 0, 0.07, -0.2, 0, 0.07, 0.2, 0, 0.07, -0.2, -0.14, 0.07, 0], { x, z: y, ry: r() * 6, s: r.tra(0.9, 1.5), t: 'carta', linea: 0 }));
        k.oggetto({ x: 4.2, z: -3, rit: 0.5 }, () => { const ramo = (p, r) => k.tubo(p, r, { lati: 6, t: 'nero' });
          // il tronco storto si apre a candelabro in tre rami neri, che restano in vista sotto la chioma
          ramo([[0, 0, 0], [0.5, 1.6, 0.1], [-0.2, 3.2, 0]], [1.1, 0.85, 0.72]); for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.5; ramo([[0, 0.8, 0], [sin(a) * 1.3, 0.25, cos(a) * 1.3], [sin(a) * 2.3, -0.05, cos(a) * 2.3]], [0.5, 0.3, 0.08]); }
          ramo([[-0.2, 3.2, 0], [-1.8, 4.3, 0.4], [-3.3, 4.8, 0.6], [-4.5, 5.6, 0.5]], [0.6, 0.42, 0.3, 0.14]); ramo([[-0.2, 3.2, 0], [0.4, 4.8, -0.4], [0.1, 6.2, -0.6], [0.7, 7.3, -0.5]], [0.6, 0.44, 0.3, 0.14]); ramo([[-0.2, 3.2, 0], [1.6, 4.1, 0.6], [3, 4.4, 1], [4.1, 5.3, 1.2]], [0.55, 0.4, 0.28, 0.12]);
          ramo([[-1.8, 4.3, 0.4], [-2.2, 5.3, 1.5], [-1.7, 6, 2.1]], [0.24, 0.16, 0.06]); ramo([[1.6, 4.1, 0.6], [2, 5.4, -0.7], [2.7, 6.2, -1.1]], [0.24, 0.16, 0.06]); ramo([[0.4, 4.8, -0.4], [-1, 5.6, -1.4], [-1.7, 6, -1.7]], [0.22, 0.14, 0.05]);
          // la chioma: cinque nuvole piatte a piani taglienti, sovrapposte a ventaglio; le chiare sopra, le rosa sotto
          const nuvola = (x, y, zz, r, h, t, o) => k.gruppo(Object.assign({ x, y, z: zz }, o), () => { const P = (q, g) => [[0, 0], [q * 0.62, 0], [q, g * 0.3], [q * 0.84, g * 0.64], [q * 0.4, g], [0, g]];
            k.tornito(P(r, h), 7, { t, vento: 0.3 }); k.tornito(P(r * 0.5, h * 0.7), 6, { x: r * 0.74, y: h * 0.1, z: r * 0.26, t, vento: 0.3 }); k.tornito(P(r * 0.44, h * 0.6), 6, { x: -r * 0.7, y: h * 0.16, z: -r * 0.36, t, vento: 0.3 }); });
          nuvola(-1.9, 6.4, -1.9, 2.3, 1.3, 'chiaro/tinta', { ry: 0.4, rz: 0.08 }); nuvola(2.4, 6.5, -2, 1.9, 1.1, 'chiaro/tinta', { ry: 1.2 });
          nuvola(-4.2, 5.7, 0.4, 2.5, 1.5, 'carta/chiaro', { ry: 0.3, rz: 0.2, sx: 1.2 }); nuvola(3.9, 5.4, 0.9, 2.4, 1.4, 'carta/chiaro', { ry: -0.4, rz: -0.2, sx: 1.2 }); nuvola(0.5, 7.6, -0.9, 2.9, 1.8, 'carta/chiaro', { ry: 0.9, sx: 1.25 });
          // qualche fiore scuro tra i piani, e i petali che si staccano
          for (const [x, y, zz] of [[-3.6, 7, 1.2], [1.4, 9.2, -0.2], [4.5, 6.6, 1.6], [-0.6, 9, -1.6], [-5.5, 6.5, 0]]) k.prisma(5, 0.3, 0, 0.16, { x, y, z: zz, t: 'tinta', linea: 0.6 }); });
        // la fontana e una panchina sola: il resto del prato resta libero
        k.oggetto({ x: -4.2, z: -1.2, rit: 0.5 }, () => { k.prisma(10, 1.9, 1.75, 0.7, { t: 'carta/chiaro' }); k.prisma(10, 1.5, 1.5, 0.04, { y: 0.7, t: 'nero', linea: 0 }); k.prisma(8, 0.34, 0.26, 1.7, { y: 0.6, t: 'carta/chiaro' }); k.prisma(10, 0.5, 1, 0.34, { y: 2.2, t: 'carta/chiaro' }); k.cono(0.22, 1.3, { y: 2.5, lati: 5, t: 'carta', linea: 0.6 }); });
        k.oggetto({ x: -5, z: 2.6, ry: 1.05 }, () => { k.box(2.4, 0.14, 0.7, { y: 0.6, t: 'carta/chiaro' }); k.box(2.4, 0.7, 0.12, { y: 0.8, z: -0.36, rx: -0.15, t: 'carta/chiaro' }); for (const q of [-1, 1]) k.box(0.14, 0.6, 0.6, { x: q, t: 'nero', linea: 0.6 }); });
        k.lampione(3.6, { x: 5.8, z: 1.8, ry: 2.6 });
      });

      /* 5 · l'aula magna: il boccascena bianco, il sipario aperto, il microfono gigante al centro del palco, le poltroncine */
      A.zona(5, (z) => {
        k.oggetto({ x: 1.8, z: -5.2, ry: 0.165, rit: 0.5 }, () => {
          rett(k, 2.2, 6.4, { z: 6.3, x: -1.44, t: 'tinta' });
          k.box(12.4, 1.2, 4.6, { t: 'carta/chiaro' }); k.box(12.5, 0.3, 4.7, { y: 0.3, t: 'tinta', linea: 0 }); k.scala(2.6, 1.2, 1.2, 3, { x: -1.44, z: 2.9, t: 'carta/chiaro' });
          k.box(11.6, 10, 0.3, { y: 1.2, z: -2, t: 'scuro/nero' }); k.prisma(20, 2.9, 2.9, 0.06, { y: 5.6, z: -1.82, rx: PI / 2, t: 'chiaro', luce: 0.8, linea: 0 });
          // il boccascena
          for (const s of [-1, 1]) { k.box(1.3, 10.4, 1.3, { x: s * 5.8, z: 1.5, t: 'carta/chiaro' }); k.box(1.6, 0.5, 1.6, { x: s * 5.8, z: 1.5, t: 'nero' }); for (const y of [3.4, 6.8]) k.box(1.36, 0.22, 1.36, { x: s * 5.8, y, z: 1.5, t: 'tinta', linea: 0 }); }
          k.sagoma([[-6.6, 10.4], [6.6, 10.4], [6.6, 11.8], [3.2, 13.2], [0, 13.9], [-3.2, 13.2], [-6.6, 11.8]], 1.3, { z: 1.5, t: 'carta/chiaro' }); k.gruppo({ y: 12, z: 2.17, rx: PI / 2 }, () => { k.prisma(5, 1.05, 1.05, 0.08, { t: 'tinta', linea: 0.6 }); k.prisma(5, 0.5, 0.5, 0.12, { t: 'carta', linea: 0 }); });
          // la mantovana a festoni (i due teli del sipario sono vivi: ondeggiano)
          const mant = [[-5.3, 10.5], [5.3, 10.5]]; for (let i = 5; i >= -5; i--) { mant.push([i * 1.06, i % 2 ? 9.5 : 8.7]); } k.sagoma(mant, 0.4, { z: 1, t: 'tinta/scuro' });
          // il microfono
          k.prisma(10, 1.1, 0.8, 0.3, { y: 1.2, x: 0.3, t: 'nero' }); k.tubo([[0.3, 1.5, 0], [0.3, 4.6, 0], [-0.3, 6, 0.5]], 0.12, { lati: 5, t: 'nero' }); k.gruppo({ x: -0.3, y: 6, z: 0.5, rz: 0.42, rx: 0.3 }, () => { k.prisma(8, 0.34, 0.46, 1.6, { y: -0.6, t: 'nero' }); k.sfera(0.98, { y: 1.8, t: 'carta/chiaro' }); for (const y of [1.5, 2.1]) k.prisma(10, 1, 1, 0.07, { y, t: 'nero', linea: 0 }); k.prisma(8, 0.6, 0.6, 0.3, { y: 0.9, t: 'tinta/scuro' }); });
          // i fari sul boccascena
          for (const x of [-3.4, 0, 3.4]) k.gruppo({ x, y: 9.4, z: 2.4, rx: 0.9, s: 1.5 }, () => { k.prisma(8, 0.3, 0.44, 0.8, { t: 'nero' }); k.prisma(8, 0.36, 0.36, 0.05, { y: 0.8, t: 'carta', luce: 1, linea: 0 }); });
          for (const e of [-1, 1]) k.oggetto({ x: e * 7.6, z: 4.6, ry: e * -0.6 }, () => { for (let i = 0; i < 3; i++) k.tubo([[sin(i * 2.1) * 1, 0, cos(i * 2.1) * 1], [0, 2.2, 0]], 0.08, { lati: 4, t: 'carta/chiaro' }); k.tubo([[0, 2.2, 0], [0, 3.4, 0]], 0.1, { lati: 4, t: 'carta/chiaro' }); k.gruppo({ y: 3.9, rx: -0.5 }, () => { k.prisma(8, 0.5, 0.8, 1.6, { y: -0.8, rx: PI / 2, z: 0, t: 'carta/chiaro' }); k.prisma(8, 0.7, 0.7, 0.06, { rx: PI / 2, z: 0.82, y: 0, t: 'carta', luce: 1, linea: 0 }); }); });
          // le poltroncine
          const poltrona = (x, zz, ry) => k.oggetto({ x, z: zz, ry, s: 1.5 }, () => { k.box(0.92, 0.5, 0.8, { t: 'tinta/scuro' }); k.sagoma([[-0.46, 0], [0.46, 0], [0.46, 1.1], [0.3, 1.42], [-0.3, 1.42], [-0.46, 1.1]], 0.2, { z: 0.4, t: 'tinta/scuro' }); for (const e of [-0.5, 0.5]) k.box(0.12, 0.8, 0.8, { x: e, t: 'carta/chiaro', linea: 0.6 }); k.box(0.4, 0.26, 0.03, { y: 0.9, z: 0.51, t: 'carta', linea: 0 }); });
          // tre file ad arco attorno al palco, aperte dove passano la corsia e la piazza
          for (const [r, n] of [[6.6, 5], [8.5, 6], [10.4, 7]]) for (let i = -n; i <= n; i++) { const a = (i * 1.56) / r, x = -1.44 + sin(a) * r, zz = -1 + cos(a) * r, wx = 1.8 + x * cos(0.165) + zz * sin(0.165), wz = -5.2 - x * sin(0.165) + zz * cos(0.165);
            if (abs(sin(a) * r) < 1.5 || Math.hypot(wx - z.piazza[0], wz - z.piazza[1]) < z.piazza[2] + 1.1 || !z.dentro(wx, wz, 1)) continue; poltrona(x, zz, a); }
          festone(k, [-5.8, 10.6, 2.2], [-9.4, 4.4, 3.4], 6, 0.8); k.tubo([[-9.4, 0, 3.4], [-9.4, 4.5, 3.4]], 0.08, { lati: 4, t: 'carta/chiaro' });
        });
      });

      /* 6 · le aule: la facciata di mattoni con la torre dell'orologio, il portico di matite che regge un righello, la lavagna */
      A.zona(6, (z) => {
        k.oggetto({}, () => righe(k, z, { ang: 1.058, passo: 1.6, tratto: 1.6, t: 'chiaro', largo: 0.08, rado: 0.2 }));
        k.oggetto({ x: -6.4, z: -4.5, ry: 1.058, rit: 0.5 }, () => {
          k.box(9.4, 6.6, 1.3, { z: -0.1, t: 'tinta/scuro' }); k.box(9.8, 0.4, 1.7, { y: 6.6, z: -0.1, t: 'carta/chiaro' }); k.box(9.6, 0.5, 1.5, { z: -0.1, t: 'nero' });
          for (const s of [-1, 1]) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) finestra(k, { x: s * (2.25 + i * 1.6), y: 1 + j * 2.9, z: 0.56, s: 1.8 });
          for (let j = 0; j < 5; j++) for (const s of [-1, 1]) k.box(0.9, 0.05, 0.04, { x: s * (1.55 + ((j * 7) % 5) * 0.6), y: 0.72 + j * 1.3, z: 0.56, t: 'scuro', linea: 0 });
          // la torre col tetto a punta e, appesa davanti, la sveglia gigante: cassa tonda, quadrante acceso, due campanelli
          k.box(2.8, 9, 2, { t: 'carta/chiaro' }); k.box(3.3, 0.4, 2.5, { y: 9, t: 'tinta/scuro' }); k.prisma(4, 2.3, 0, 3.2, { y: 9.4, fase: PI / 4, t: 'tinta/scuro' }); k.tubo([[0, 12.4, 0], [0, 14.8, 0]], 0.06, { lati: 4, t: 'nero' }); k.sagoma([[0, 14.7], [1.5, 14.3], [0, 13.8]], 0.05, { t: 'tinta/scuro', vento: 0.6 });
          for (const x of [-1.5, 1.5]) k.cuneo(0.5, 1.5, 1.2, { x, y: 3.5, z: 1.6, ry: PI, t: 'nero' });
          k.gruppo({ y: 7.6, z: 1, rx: PI / 2 }, () => { k.prisma(16, 2.5, 2.5, 1.2, { t: 'tinta/scuro' }); k.prisma(16, 2.52, 2.52, 0.12, { y: 1.14, t: 'nero', linea: 0 }); k.prisma(16, 2.12, 2.12, 0.08, { y: 1.24, t: 'carta', luce: 1, linea: 0 });
            for (let i = 0; i < 12; i++) k.box(i % 3 ? 0.1 : 0.2, 0.06, i % 3 ? 0.3 : 0.5, { x: sin((i * PI) / 6) * 1.7, y: 1.32, z: cos((i * PI) / 6) * 1.7, ry: (i * PI) / 6, t: 'nero', linea: 0 }); k.prisma(8, 0.24, 0.24, 0.1, { y: 1.36, t: 'nero', linea: 0 }); });
          k.box(0.26, 1.1, 0.06, { y: 7.6, z: 2.38, rz: -1.1, t: 'nero', linea: 0 });
          for (const x of [-1.45, 1.45]) { k.tubo([[x * 0.8, 9.5, 1.6], [x, 10.2, 1.6]], 0.08, { lati: 4, t: 'nero' }); k.tornito([[0.95, 0], [0.86, 0.3], [0.5, 0.66], [0, 0.76]], 8, { x, y: 9.9, z: 1.6, rz: -x * 0.3, t: 'carta/chiaro' }); }
          k.tubo([[0, 10, 1.6], [0, 11, 1.6]], 0.09, { lati: 4, t: 'nero' }); k.box(1.2, 0.3, 0.3, { y: 10.9, z: 1.6, t: 'nero' });
          k.sagoma([[-0.9, 0], [0.9, 0], [0.9, 2.2], [0.5, 2.9], [0, 3.1], [-0.5, 2.9], [-0.9, 2.2]], 0.1, { z: 1, t: 'nero', linea: 0 }); k.box(0.08, 3, 0.12, { z: 1, t: 'carta', linea: 0 });
          k.scala(3.4, 0.6, 1.2, 3, { z: 1.9, t: 'carta/chiaro' });
          // il portico: quattro matite colossali, più alte del tetto, e il righello appoggiato davanti
          [[-4.6, 'tinta/scuro'], [-3, 'nero'], [3, 'chiaro/tinta'], [4.6, 'tinta/scuro']].forEach(([x, t], i) => matita(k, 7.2, { x, z: 3.3, t, r: 0.5, s: i % 3 ? 1.3 : 1.45 }));
          k.box(11.4, 1.3, 0.24, { y: 3.5, z: 4.2, rz: 0.03, t: 'carta/chiaro' }); for (let i = 0; i < 27; i++) k.box(0.07, i % 5 ? 0.36 : 0.7, 0.05, { x: -5.33 + i * 0.41, y: 4.8 - (i % 5 ? 0.36 : 0.7) + (i - 13) * 0.0123, z: 4.33, t: 'nero', linea: 0 });
          festone(k, [0, 12.4, 0], [-4.6, 10.4, 3.3], 7, 0.9); festone(k, [0, 12.4, 0], [4.6, 10.4, 3.3], 7, 0.9);
        });
        // la lavagna sul cavalletto
        k.oggetto({ x: 3.3, z: -1.5, ry: 0.9, rit: 0.5, s: 0.85 }, () => { for (const x of [-1.9, 1.9]) { k.box(0.16, 4.3, 0.16, { x, rx: -0.12, t: 'carta/chiaro' }); k.box(0.14, 3.6, 0.14, { x, z: -1.1, rx: 0.2, t: 'carta/chiaro' }); } k.box(4.6, 3, 0.2, { y: 1.3, z: -0.2, rx: -0.12, t: 'nero' }); k.box(4.9, 0.2, 0.5, { y: 1.2, z: 0, t: 'carta/chiaro' }); k.box(4.8, 0.16, 0.3, { y: 4.25, z: -0.55, t: 'carta/chiaro' });
          k.gruppo({ y: 1.5, z: -0.08, rx: -0.12 }, () => { for (const [x, y, w, h, rz] of [[-1.5, 2, 1.1, 0.09, 0], [-1.5, 1.5, 0.8, 0.09, 0], [-1.6, 1, 1, 0.09, 0], [0.9, 1.5, 1.5, 0.09, 0.9], [1.6, 1.5, 1.5, 0.09, -0.9], [1.25, 0.9, 1.7, 0.09, 0], [0.1, 0.5, 0.6, 0.09, 0.78], [0.1, 0.5, 0.6, 0.09, -0.78]]) k.box(w, h, 0.03, { x, y, z: 0, rz, t: 'carta', linea: 0 }); }); });
        z.semina({ n: 3, r: 6, passo: 2, evita: [[-6.4, -4.5, 6.5], [3.3, -1.5, 3.2]] }, (x, y, i, r) => k.oggetto({ x, z: y, ry: r() * 3 }, () => banco(k, {})));
      });
    },
    vivo(A) {
      const L = A.L, Z = A.lastre;
      // il pallone che rimbalza sotto il canestro
      const palla = A.mobile(0, { x: -3.5, y: 1.1, z: -6.8 }, (k) => { k.sfera(1.1, { t: 'tinta/scuro', dett: 2 }); k.anello(1.11, 0.05, { lati: 3, giri: 16, t: 'nero', linea: 0 }); k.anello(1.11, 0.05, { ry: PI / 2, lati: 3, giri: 16, t: 'nero', linea: 0 }); k.anello(1.11, 0.05, { rx: PI / 2, lati: 3, giri: 16, t: 'nero', linea: 0 }); });
      // le bolle che escono dalla beuta
      const bolle = [0, 1].map((i) => A.mobile(3, { x: -1 + (i - 0.5) * 0.4, y: 8.6, z: -1.8, ombra: false, bordo: 1.4 }, (k) => { k.sfera(0.46 + i * 0.14, { t: 'carta/chiaro', dett: 1, luce: 0.8 }); k.sfera(0.12, { x: -0.16, y: 0.18, z: 0.34 + i * 0.1, t: 'carta', dett: 0, linea: 0 }); }));
      // l'atomo che gira sul piedistallo
      const atomo = A.mobile(3, { x: -0.4, y: 3, z: 11.2 }, (k) => { k.sfera(0.6, { t: 'tinta/scuro', dett: 1 }); for (let i = 0; i < 3; i++) k.gruppo({ rz: i * 1.05, rx: 0.3 }, () => { k.anello(1.5, 0.05, { rx: PI / 2, lati: 3, giri: 18, t: 'carta/chiaro', linea: 0.6 }); k.sfera(0.2, { x: 1.5, t: 'carta', dett: 0 }); }); });
      // la lancetta dei minuti, i banchi in volo, gli aeroplanini di carta
      const lancetta = A.mobile(6, { x: -4.29, y: 7.6, z: -3.31, ry: 1.058, bordo: 1, ombra: false }, (k) => k.box(0.2, 1.8, 0.06, { t: 'nero' }));
      const banchi = A.mobile(6, { x: 4.4, y: 12, z: -1.4 }, (k) => { [[3.4, 0, 0, 0.5, 0.3], [-3, 1.4, 1.6, -0.7, 2.6], [0, 3, -3.2, 1.9, -0.6]].forEach(([x, y, zz, rz, rx]) => banco(k, { x, y, z: zz, rz, rx, s: 1.8 }));
        k.gruppo({ x: -0.6, y: -1.6, z: 3, rz: -0.5, rx: 0.4, s: 1.7 }, () => { k.box(0.8, 0.1, 0.8, { y: 0.7, t: 'tinta/scuro' }); k.box(0.8, 0.9, 0.1, { y: 0.9, z: -0.36, t: 'tinta/scuro' }); for (const [x, y] of [[-0.34, -0.34], [0.34, -0.34], [-0.34, 0.34], [0.34, 0.34]]) k.box(0.08, 0.7, 0.08, { x, z: y, t: 'nero', linea: 0.6 }); });
        [[1.4, 2.2, 1.8, 0.4, 0.5], [-2.2, -0.4, -1.4, -0.6, 0.2], [2, 4.2, -1, 0.9, 1.1], [-1.2, 4.6, 1.4, 0.2, -0.7]].forEach(([x, y, zz, rz, rx]) => k.box(1.5, 0.06, 1.1, { x, y, z: zz, rz, rx, t: 'carta' })); });
      // il sipario: i due teli pendono dalla trave (la maglia è capovolta, così il vento muove l'orlo e non l'attacco)
      A.mobile(5, { x: 1.9, y: 10.4, z: -4.61, rx: PI, ry: -0.165, bordo: 1.6 }, (k) => { for (const e of [-1, 1]) { k.sagoma([[5.2, 9.2], [3.7, 9.2], [3.5, 7], [3.2, 6], [2.2, 3.4], [0.6, 1], [0, 0], [5.2, 0]].map((p) => [p[0] * e, p[1]]), 0.5, { t: 'tinta/scuro', vento: 0.55 });
        for (const [a, b] of [[4.7, 4.5], [4.1, 3.4], [3.4, 2.2]]) k.tubo([[e * a, 9.1, -0.28], [e * (a - 0.1), 6.4, -0.28], [e * b, 0.2, -0.28]], 0.05, { lati: 3, t: 'scuro', linea: 0, vento: 0.55 }); k.box(1.9, 0.3, 0.7, { x: e * 4.3, y: 6.2, rz: e * 0.15, t: 'carta/chiaro', vento: 0.55 }); } });
      const aerei = A.mobile(-1, { y: 15, ombra: false }, (k) => { for (let i = 0; i < 6; i++) { const a = i * 1.05; k.gruppo({ x: sin(a) * (11 + (i % 2) * 5), y: (i % 3) * 1.6, z: cos(a) * (11 + (i % 2) * 5), ry: a + PI / 2, rz: 0.25, s: 1.3 }, () => { for (const s of [-1, 1]) k.facce([[[0, 0, 1], [s * 0.7, 0.12, -0.8], [0, 0, -0.6]], [[0, 0, 1], [0, 0, -0.6], [s * 0.7, 0.12, -0.8]], [[0, 0, 1], [0, 0, -0.6], [0, -0.3, -0.7]], [[0, 0, 1], [0, -0.3, -0.7], [0, 0, -0.6]]], { t: i % 2 ? 'carta' : 'chiaro/tinta' }); }); } });
      // l'acqua della fontana, i petali del ciliegio, i fari del palco
      A.acqua(4, { toni: ['carta', 'chiaro', 'tinta', 'chiaro'], corsa: 1.2, y: 0.76 }, (k) => k.chiazza(1.5, { x: -4.2, z: -1.2, lati: 10, alta: 0.02 }));
      M.polvere(L, { tipo: 'foglie', n: 90, area: [15, 11, 14], centro: [Z[4].c[0] + 2, Z[4].y + 5.5, Z[4].c[1] - 1.5], vel: [0.9, -1.3, 0.5], grande: 0.34, toni: ['carta', 'chiaro', 'carta'], dove: A.gruppi[4] });
      const c5 = Z[5], pal = [c5.c[0] + 1.8, c5.y, c5.c[1] - 5.2];
      const fari = [[-5.5, 0.4], [6.5, 1]].map(([x, f], i) => M.fascio(L, { da: [pal[0] + x, c5.y + 19, pal[2] + 8], a: [pal[0] + (i ? 0.8 : -0.6), c5.y + 3, pal[2] + 0.4], r1: 0.4, r2: 3.4, tono: 'carta', forza: 0.55 }));
      // di notte: i fari allargano il giro, le bolle della beuta salgono più grandi e accese come lanterne, la lancetta corre
      let sera = 0, giro = 0;
      return {
        aggiorna(dt, t) {
          const b = abs(sin(t * 2.1)); palla.position.y = Z[0].y + 1.1 + b * 6.2; palla.rotation.x = t * 1.7; palla.scale.set(1, b < 0.08 ? 0.82 : 1, 1);
          bolle.forEach((m, i) => { const e = (t * 0.32 + i / 2) % 1; m.position.y = Z[3].y + 8.4 + e * (6 + sera * 4); m.position.x = Z[3].c[0] - 1 + sin(t * 1.3 + i * 2) * 0.5 - e * 1.6; m.scale.setScalar((0.5 + e * 1.1 - Math.max(0, e - 0.9) * 14) * (1 + sera * 0.7)); });
          giro += dt * (0.4 + sera * 2.2); atomo.rotation.y = t * 0.9; atomo.rotation.x = sin(t * 0.5) * 0.4; lancetta.rotation.z = -giro;
          banchi.rotation.y = t * 0.22; banchi.position.y = Z[6].y + 12 + sin(t * 0.8) * 0.6; aerei.rotation.y = -t * 0.14; aerei.position.y = 15 + sin(t * 0.6) * 1.2;
          fari.forEach((f, i) => { f.a.x = pal[0] + (i ? 0.8 : -0.6) + sin(t * 0.5 + i * 2.4) * (2.8 + sera * 2.2); f.a.z = pal[2] + 0.4 + cos(t * 0.37 + i) * (0.6 + sera * 2.4); });
        },
        ora(notte) { sera = notte; fari.forEach((f) => f.forza(0.5 + notte * 0.45)); },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
