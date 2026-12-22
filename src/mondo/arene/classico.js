/* Scenario «classico»: la montagna dei giochi. In cima le rovine col tempio spezzato e il colosso senza testa (la testa è
 * a terra, di guancia), sotto l'altopiano col falò dei segnali; di lì nasce l'acqua, che scende a gradoni: cascata, fiume
 * col mulino, ruscello nel bosco e salto nel vuoto dal bordo davanti. A destra la cornucopia, un corno a uncino contro il
 * sole, che rovescia armi fino alle pedane; a sinistra la palude col relitto. La diagonale è l'acqua.
 * 0 Cornucopia · 1 Bosco · 2 Fiume · 3 Paludi · 4 Rovine · 5 Altopiano
 * I centri e i pesi sono scelti perché ogni zona collegata dal gioco confini davvero: nessuna fune sospesa.
 * Dentro ogni zona si lavora girati verso la camera base: x = destra di chi guarda, z = verso chi guarda. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.arena) return;
  const { sin, cos, PI, abs, hypot, min } = Math, F = 0.5, C = cos(F), S = sin(F);
  const W = (l, p) => [l * C + p * S, -l * S + p * C], P = (l, p, r) => [...W(l, p), r], R = (x, y) => [x * C - y * S, x * S + y * C];
  const RUOTA = { x: -2.1, z: 0.5, ry: 0.494 }, FUOCO = { x: -3.4, z: 3.4 }, FALO = { x: -7.6, z: 0.6 }, LARGO = [2.4, 2.3, 2.4, 2.8, 3, 3, 2.8, 2.6], STRETTO = [2.2, 2, 2, 2.2, 2.4];
  let fiume = null, sorgente = null, ruscello = null;            // i corsi d'acqua: li decide costruisci(), li riempie vivo()

  M.arena('classico', {
    terra: 'chiaro/scuro', bordo: 'carta/tinta', fianco: 'scuro/nero', fianco2: 'tinta/scuro', sentiero: 'nero', ponte: 'carta/scuro',
    cielo: { disco: [0.52, 0.16, 0.21], disegno: 'raggi' }, sole: [0.62, 0.62, 0.34],
    pose: { base: { o: [0, 1, 0], r: 88, az: F, el: 0.5, fov: 30, asp: 1.34 } },
    zone: [
      { alta: 1.6, c: [12.1, -7.5], peso: -23, terra: 'carta/tinta', piazza: P(1.4, 8.1, 3) },
      { alta: -1.4, c: [8, 13.8], peso: -13, terra: 'tinta/scuro', piazza: P(1, 1.6, 3) },
      { alta: -0.6, c: [1.3, 3.6], peso: 14, terra: 'chiaro/tinta', piazza: P(5.3, 2.5, 2.4) },
      { alta: -1.2, c: [-11.8, 8.7], peso: -22, terra: 'scuro/nero', bordo: 'chiaro/tinta', piazza: P(-4, 3.4, 2.8) },
      { alta: 6, c: [-7.5, -16.4], peso: 47, terra: 'chiaro/tinta', piazza: P(-2.8, 3.2, 3), cartello: 5.6 },
      { alta: 3.4, c: [-1.1, -4.7], peso: 21, terra: 'tinta/scuro', piazza: P(-3, -0.4, 2.8), cartello: 5 },
    ],
    costruisci(k, A) {
      const zona = (i, fn) => A.zona(i, (z) => { const d = (x, y, m) => z.dentro(...W(x, y), m); k.gruppo({ ry: F }, () => fn(z, d)); });
      const orlo = (d, x, y, dx, dy) => { while (d(x, y, 0) && abs(y) < 30) { x += dx; y += dy; } return [x, y]; };   // dove finisce la lastra, andando in una direzione
      const passo = (i, j) => { const a = A.lastre[i].c, b = A.lastre[j].c; return R(a[0] - b[0], a[1] - b[1]); };      // da aggiungere ai punti della zona i per averli nella zona j
      const vicino = (linea) => (x, y) => { let m = 9; linea.forEach((p, i) => { if (i) for (let s = 0; s <= 8; s++) { const q = linea[i - 1]; m = min(m, hypot(q[0] + ((p[0] - q[0]) * s) / 8 - x, q[1] + ((p[1] - q[1]) * s) / 8 - y)); } }); return m; };
      // pelle tesa tra anelli di punti (antiorari visti dall'alto, dal basso in alto): teste, elmi, scafi
      const pelle = (an, o, aperta) => { const f = []; for (let i = 0; i < an.length - 1; i++) for (let j = 0; j < an[i].length - (aperta ? 1 : 0); j++) { const n = (j + 1) % an[i].length; f.push([an[i][j], an[i][n], an[i + 1][n], an[i + 1][j]]); } k.facce(f, o); };
      // l'alone di un fuoco: di giorno non si vede (ha i toni del terreno), di notte è la luce sul prato
      const alone = (x, y, r, t, f) => k.gruppo({ x, z: y, rit: 0.3 }, () => { const p = []; for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2, q = r * (i % 2 ? 0.58 : 1); p.push([sin(a) * q, cos(a) * q]); } k.macchia(p, { t, luce: f, alta: 0.045 }); });

      /* 0 · la cornucopia: un corno d'oro a uncino, alto come una torre, che rovescia armi a ventaglio fin quasi alle pedane */
      A.zona(0, (z) => z.segni({ n: 60, t: 'chiaro', verso: 0.6 }));
      zona(0, (z, d) => {
        const bocca = (u, v) => [4.4 + u * 0.847 - v * 0.531, -1.5 + u * 0.531 + v * 0.847], raggio = (a, l) => bocca(sin(a) * l, cos(a) * l);   // dalla bocca del corno: u di traverso, v in fuori
        k.gruppo({ x: 1.4, z: 8.1 }, () => k.corona(3.2, 4.9, 0, PI * 2, { t: 'chiaro', alta: 0.04 }));
        // i raggi a terra: il ventaglio dipinto, dalla bocca verso la piazza
        for (let i = 0; i < 9; i++) { const a = -0.95 + i * 0.26; let l = 5 + 4 * min(1, abs(a - 0.25)); while (l > 2.4 && !d(...raggio(a, l), 0.3)) l -= 0.4; if (l > 2.4) k.macchia([raggio(a - 0.045, 2), raggio(a + 0.045, 2), raggio(a + 0.01, l)], { t: i % 3 === 1 ? 'tinta' : 'chiaro', alta: 0.045 }); }
        k.oggetto({ x: 4.4, z: -1.5, ry: -0.56, rit: 0.4 }, () => {
          const Q = [[0, 2.6, 0], [0, 2.5, -1.6], [0.1, 2.5, -3.2], [0.3, 2.8, -4.8], [0.6, 3.6, -6.2], [0.9, 4.9, -7.3], [1.1, 6.4, -7.9], [1.2, 8, -7.8], [1.1, 9.4, -7], [0.9, 10.3, -5.8], [0.6, 10.5, -4.5], [0.3, 10, -3.5], [0.1, 9.2, -3.1], [0, 8.5, -3.5]];
          const r = [2.6, 2.45, 2.25, 2, 1.75, 1.5, 1.25, 1, 0.8, 0.62, 0.46, 0.32, 0.2, 0.06];
          for (let i = 0; i < Q.length - 1; i++) k.tubo([Q[i], Q[i + 1]], [r[i], r[i + 1] * 1.03], { lati: 10, t: i % 2 ? 'chiaro/tinta' : 'tinta/scuro', linea: 1.2 });
          for (let i = 2; i < 9; i += 2) k.tubo([Q[i], [Q[i][0], Q[i][1] + 0.02, Q[i][2] - 0.22]], [r[i] * 1.08, r[i] * 1.06], { lati: 10, t: 'nero', linea: 0 });
          k.tubo([[0, 2.6, 0.5], [0, 2.6, -0.1]], [3.05, 2.8], { lati: 10, t: 'carta/chiaro' }); k.tubo([[0, 2.6, 0.54], [0, 2.6, 0.44]], [2.45, 2.45], { lati: 10, t: 'nero', linea: 0 });
          // le armi che traboccano: lance a raggiera, scudi, spade piantate, casse
          for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.3, x = sin(a) * 1.5, y = 1.2 + (i % 2) * 1.1 + cos(a) * 0.8; let l = 4.6 + (i % 3) * 1.1; while (l > 2.6 && !d(...bocca(x + sin(a) * l * 0.5, l + 0.8), 0.5)) l -= 0.4; k.tubo([[x * 0.5, y, -0.6], [x + sin(a) * l * 0.5, y + 0.5 + (i % 3) * 0.5, l]], 0.07, { lati: 4, t: 'nero' }); k.cono(0.2, 0.9, { x: x + sin(a) * l * 0.5, y: y + 0.5 + (i % 3) * 0.5, z: l, rx: PI / 2 - 0.1, ry: a * 0.5, lati: 4, t: 'carta' }); }
          [[-1.9, 0, 2, 0.5], [1.6, 0, 2.6, -0.4], [0.2, 0.2, 1.6, 0.1]].forEach(([x, y, zz, a], i) => k.gruppo({ x, y: y + 0.9, z: zz, ry: a, rx: -0.5 }, () => { k.prisma(8, 0.95, 0.95, 0.14, { rx: PI / 2, t: i % 2 ? 'tinta/nero' : 'carta/chiaro' }); k.prisma(8, 0.3, 0.2, 0.2, { rx: PI / 2, z: 0.12, t: 'nero', linea: 0 }); }));
          [[-2.6, 3.4, 0.3], [2.5, 4.2, -0.35], [-0.9, 5, 0.12], [1, 6, -0.2], [-3.4, 5.4, 0.5]].forEach(([x, zz, a], i) => k.gruppo({ x, z: zz, rz: a, ry: i * 0.7 }, () => { k.sagoma([[-0.14, 0], [0.14, 0], [0.14, 1.7], [0, 2.1], [-0.14, 1.7]], 0.05, { t: 'carta/chiaro' }); k.box(0.7, 0.12, 0.12, { y: 1.7, t: 'nero' }); k.box(0.12, 0.5, 0.12, { y: 1.8, t: 'nero', linea: 0 }); }));
          [[-2.4, 1.2], [2.8, 1.6], [0.6, 3.4]].forEach(([x, zz], i) => k.cassa(1 + i * 0.15, { x, z: zz, ry: i * 0.9, t: i % 2 ? 'tinta/nero' : 'chiaro/scuro' }));
          k.gruppo({ x: 3.1, z: 3.4, rz: -0.5 }, () => { k.tubo([[0, 0, 0], [0, 2.2, 0]], 0.07, { lati: 4, t: 'nero' }); k.sagoma([[0, 1.5], [0.8, 1.3], [0.9, 2.2], [0, 2]], 0.08, { t: 'carta/chiaro' }); });
        });
        // quello che è rotolato più lontano: ogni cosa guarda in fuori, come schizzata dalla bocca
        const roba = {
          spada: () => { k.estrudi([[-0.12, 0], [0.12, 0], [0.12, 1.5], [0, 1.95], [-0.12, 1.5]], 0.06, { y: 0.03, t: 'tinta/scuro' }); k.box(0.66, 0.12, 0.14, { y: 0.02, t: 'nero' }); k.box(0.12, 0.1, 0.46, { y: 0.02, z: -0.28, t: 'nero', linea: 0 }); },
          lancia: () => { k.tubo([[0, 0.1, -1.7], [0, 0.1, 1.9]], 0.07, { lati: 4, t: 'nero' }); k.cono(0.18, 0.8, { y: 0.1, z: 1.9, rx: PI / 2, lati: 4, t: 'tinta/scuro' }); },
          arco: () => { k.anello(0.95, 0.06, { arco: 2.5, lati: 4, giri: 8, rx: -PI / 2, y: 0.09, t: 'nero' }); k.tubo([[0.95, 0.09, 0], [0.95 * cos(2.5), 0.09, -0.95 * sin(2.5)]], 0.022, { lati: 3, t: 'nero', linea: 0 }); for (const a of [-0.2, 0.3]) { k.tubo([[a, 0.07, -0.9], [a + 0.5, 0.07, 0.6]], 0.03, { lati: 3, t: 'nero', linea: 0 }); k.cono(0.08, 0.26, { x: a + 0.5, y: 0.07, z: 0.6, rx: PI / 2, ry: 0.32, lati: 3, t: 'tinta/scuro', linea: 0.6 }); } },
          zaino: () => { k.box(0.82, 0.75, 0.56, { t: 'tinta/nero' }); k.box(0.86, 0.2, 0.6, { y: 0.58, t: 'nero', linea: 0 }); k.prisma(6, 0.2, 0.2, 0.92, { rz: PI / 2, x: 0.46, y: 0.96, t: 'chiaro/scuro' }); k.box(0.3, 0.34, 0.1, { y: 0.12, z: 0.3, t: 'nero', linea: 0 }); },
          cassa: (i) => { k.cassa(0.95, { t: i % 2 ? 'tinta/nero' : 'chiaro/scuro' }); k.box(1, 0.1, 1, { y: 0.78, z: -0.5, rx: -1.1, t: 'nero' }); k.tubo([[0.1, 0.5, 0.1], [0.55, 2, 0.4]], 0.05, { lati: 4, t: 'nero' }); k.tubo([[-0.1, 0.5, 0], [-0.5, 1.75, 0.5]], 0.05, { lati: 4, t: 'nero' }); k.cono(0.13, 0.5, { x: 0.55, y: 2, z: 0.4, rz: -0.3, lati: 4, t: 'tinta/scuro' }); },
          scudo: (i) => { k.prisma(8, 0.86, 0.78, 0.14, { rz: 0.14, t: i % 2 ? 'tinta/nero' : 'chiaro/scuro' }); k.prisma(8, 0.3, 0.12, 0.24, { y: 0.14, rz: 0.14, t: 'nero', linea: 0 }); },
          faretra: () => { k.prisma(6, 0.17, 0.21, 1, { rx: PI / 2, y: 0.21, t: 'tinta/nero' }); for (let j = 0; j < 3; j++) { k.tubo([[(j - 1) * 0.09, 0.21, 0.9], [(j - 1) * 0.2, 0.26, 1.55]], 0.025, { lati: 3, t: 'nero', linea: 0 }); k.cono(0.07, 0.2, { x: (j - 1) * 0.2, y: 0.26, z: 1.55, rx: PI / 2, lati: 3, t: 'tinta/scuro', linea: 0.5 }); } },
          elmo: () => { k.prisma(7, 0.38, 0.32, 0.32, { t: 'chiaro/scuro' }); k.cono(0.32, 0.26, { y: 0.32, lati: 7, t: 'chiaro/scuro' }); k.sagoma([[-0.42, 0.26], [-0.1, 0.72], [0.36, 0.66], [0.5, 0.2], [0.2, 0.52], [-0.1, 0.52]], 0.08, { ry: PI / 2, t: 'nero' }); },
        };
        [[-4.3, 3.3, 'lancia', -0.5], [-3.7, 6.7, 'zaino', 0.6], [-2.1, 7.4, 'spada', 0.3], [-1.5, 4.3, 'arco', 1], [0.1, 4.5, 'cassa', 0.4], [2.3, 4.9, 'scudo', 0], [3.7, 4.5, 'lancia', 0.25], [4.9, 5.7, 'zaino', -0.7], [6, 4, 'arco', 2.2], [6.7, 6.5, 'spada', -0.4], [7.5, 8.3, 'cassa', 1.1], [-4.9, 8.7, 'scudo', 0], [-5.6, 5, 'faretra', 0.2], [8.2, 5.1, 'lancia', 0.4], [-3.1, 9.7, 'spada', -0.6], [3.9, 2.9, 'elmo', 0.8], [-0.5, 6.4, 'lancia', -0.2], [5.3, 7.7, 'faretra', -0.3], [-6.3, 7.5, 'lancia', 0.5], [1.5, 3.3, 'spada', 0.5], [-6.6, 10.2, 'elmo', 2], [8.6, 10, 'scudo', 0], [9.4, 7.4, 'spada', 0.7], [-2.7, 5.4, 'elmo', -1], [7.6, 11.8, 'zaino', 0.3], [-5.4, 11.6, 'arco', 0.4], [-7.6, 4.2, 'scudo', 0], [-7.9, 6.6, 'spada', 0.2], [-8.4, 9, 'cassa', 0.7], [-7.4, 12.6, 'spada', -0.3], [9.8, 5.6, 'elmo', 1], [10.6, 9, 'faretra', 0.2], [10, 12, 'spada', 0.4], [-9.6, 11, 'zaino', 0.5], [-9.4, 7, 'arco', 1.4], [11.6, 7, 'scudo', 0], [1, 2.4, 'faretra', -0.6], [-9.8, 14, 'elmo', 0.3], [9.6, 14.2, 'cassa', 0.2]]
          .forEach(([u, v, tipo, g], i) => { const p = bocca(u, v); if (d(p[0], p[1], tipo === 'lancia' ? 2.8 : 1.1) && hypot(p[0] - 1.4, p[1] - 8.1) > 4.9) k.oggetto({ x: p[0], z: p[1], ry: -0.56 + Math.atan2(u, v) + g, s: 1.3, rit: 0.45 + v * 0.03 }, () => roba[tipo](i)); });
        // le pedane di partenza in cerchio, le bandiere
        for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2 + 0.2, x = 1.4 + sin(a) * 4.05, y = 8.1 + cos(a) * 4.05; if (d(x, y, 0.6)) k.oggetto({ x, z: y }, () => { k.prisma(6, 0.5, 0.42, 0.26, { t: 'nero' }); k.prisma(6, 0.34, 0.34, 0.06, { y: 0.26, t: 'carta', linea: 0, luce: 1 }); }); }
        z.semina({ n: 5, passo: 1.5, margine: 0.8, evita: [[...W(5.6, -4), 5.4], [...W(1.4, 8.1), 9]] }, (x, y, i, r) => { const q = R(x, y); i % 3 === 0 ? k.barile(0.34, { x: q[0], z: q[1], t: 'nero' }) : k.cassa(r.tra(0.6, 0.95), { x: q[0], z: q[1], ry: r() * 3, t: i % 2 ? 'tinta/nero' : 'chiaro/scuro' }); });
        k.bandiera(4.6, { x: -2.6, z: -2.6, t: 'nero' }); k.bandiera(3.8, { x: 7.6, z: 5.6, t: 'tinta/scuro' });
      });

      /* 2 · il fiume: una lama chiara bordata di nero che arriva dall'altopiano con una cascata, passa sotto la scala, gira la ruota
       *     bianca del mulino nero e scende nel bosco. La ruota guarda chi guarda, staccata dal muro quanto è larga. */
      zona(2, (z, d) => {
        const su = orlo(d, 4.8, -1, 0, -0.1)[1], giu = orlo(d, -5.2, 5.4, 0, 0.1)[1]; fiume = [[4.8, su - 0.4], [3.4, -1.3], [1.4, -1.2], [-0.8, -0.2], [-3.4, 1.2], [-5, 3.2], [-5.3, 5.4], [-5.2, giu + 0.25]];
        const lontano = vicino(fiume), casa = [RUOTA.x - sin(RUOTA.ry) * 2.5, RUOTA.z - cos(RUOTA.ry) * 2.5];
        k.nastro(fiume, LARGO.map((w) => w + 0.9), { t: 'nero', alta: 0.04 });
        z.semina({ n: 20, passo: 0.9, margine: 0.45, evita: [[...W(...casa), 2.9]], se: (x, y) => { const m = lontano(...R(x, y)); return m > 1.95 && m < 3.1; } }, (x, y, i, r) => { const q = R(x, y); i % 3 ? k.roccia(r.tra(0.28, 0.6), { x: q[0], z: q[1], t: i % 2 ? 'nero' : 'carta/scuro' }) : k.cespuglio(0.5, { x: q[0], z: q[1], t: 'tinta/nero' }); });
        z.semina({ n: 30, passo: 0.8, evita: [[...W(...casa), 2.9]], se: (x, y) => lontano(...R(x, y)) > 2.3 }, (x, y, i, r) => { const q = R(x, y); k.oggetto({ x: q[0], z: q[1], vento: 1.4 }, () => { for (let j = 0; j < 3; j++) k.cono(0.05, r.tra(0.4, 0.8), { x: (j - 1) * 0.12, rz: (j - 1) * 0.16, lati: 3, t: j % 2 ? 'tinta/scuro' : 'scuro/nero', linea: 0.5 }); }); });
        // il mulino: zoccolo di pietra, muro scuro con le finestre accese, tetto nero storto e troppo grande; l'asse e il cavalletto della ruota
        k.oggetto({ x: casa[0], z: casa[1], ry: RUOTA.ry, rit: 0.5 }, () => {
          k.tronco(4.3, 3.1, 3.9, 2.8, 1.1, { t: 'tinta/scuro' }); k.tronco(3.8, 2.7, 3.5, 2.5, 3.7, { y: 1.1, t: 'scuro/nero' });
          k.box(4.9, 0.16, 3.5, { y: 4.72, rz: 0.07, t: 'tinta/scuro', linea: 0.6 }); k.falda(4.7, 3.4, 3.1, { y: 4.86, rz: 0.07, t: 'nero' }); k.box(0.5, 1.5, 0.5, { x: -1.1, y: 5.6, z: -0.6, rz: -0.06, t: 'nero' });
          k.finestre(2.7, 0.9, { nx: 3, ny: 1, y: 3.4, z: 1.3, accese: 1, t: 'chiaro' }); k.gruppo({ ry: PI / 2 }, () => { k.finestre(1.6, 0.9, { nx: 2, ny: 1, y: 3.2, z: 1.8, accese: 1, t: 'chiaro' }); k.box(0.7, 1.5, 0.1, { y: 1.1, z: 1.93, t: 'nero', linea: 0 }); });
          k.tubo([[0, 2.75, 1.2], [0, 2.75, 3.5]], 0.2, { lati: 6, t: 'nero' }); for (const a of [-1, 1]) k.tubo([[a * 1.5, 0, 3.45], [0, 2.8, 3.45]], 0.12, { lati: 4, t: 'nero' });
        });
        // i sassi del guado sotto la scala
        [[3.1, -0.1], [2.5, -1.2], [1.9, -2.2]].forEach(([x, y], i) => k.prisma(6, 0.42, 0.36, 0.16, { x, z: y, ry: i, t: 'carta/scuro' }));
      });

      /* 1 · il bosco, davanti: al centro resta basso; ai lati due pini neri giganti (uno largo, uno magro e storto), in mezzo masse
       *     tutte diverse (abeti, chiome tonde, un secco), il tronco caduto con le radici all'aria, il ruscello che salta nel vuoto */
      A.zona(1, (z) => z.segni({ n: 90, t: 'nero', lungo: 0.5, largo: 0.05 }));
      zona(1, (z, d) => {
        const da2 = passo(2, 1), e2 = fiume[fiume.length - 1], x0 = e2[0] + da2[0], dietro = orlo(d, x0, -2, 0, -0.1)[1], davanti = orlo(d, -9.3, 4, 0, 0.1)[1];
        ruscello = [[x0, dietro - 0.3], [-6.6, -1.6], [-7.6, 1.2], [-8.6, 4], [-9.3, davanti + 0.3]]; const lontano = vicino(ruscello);
        k.nastro(ruscello, STRETTO.map((w) => w + 0.8), { t: 'nero', alta: 0.04 });
        const gigante = (x, y, h, magro, o) => k.oggetto(Object.assign({ x, z: y, vento: 0.4, rit: 0.5 }, o), () => {
          k.tubo([[0, 0, 0], [0.15, h * 0.3, 0], [-0.1, h * 0.66, 0.1], [0, h, 0]], [h * 0.075, h * 0.055, h * 0.034, 0.05], { lati: 6, t: 'nero', vento: 0 });
          const n = magro ? 5 : 6, y0 = magro ? 0.4 : 0.2;
          for (let i = 0; i < n; i++) { const q = i / (n - 1), r = h * (magro ? 0.2 - q * 0.13 : 0.31 - q * 0.22), yy = h * (y0 + q * (0.76 - y0)); k.prisma(7, r, r * 0.1, h * 0.22, { y: yy, ry: i * 0.7, t: i % 3 === 1 ? 'scuro/nero' : 'nero' }); for (let j = 0; j < 5; j++) { const a = j * 1.257 + i; k.cono(r * 0.2, h * 0.07, { x: sin(a) * r * 0.86, y: yy + 0.02, z: cos(a) * r * 0.86, rx: PI, lati: 3, t: 'nero', linea: 0 }); } }
          if (magro) for (let i = 0; i < 4; i++) { const a = i * 1.9; k.tubo([[0, h * (0.13 + i * 0.07), 0], [sin(a) * h * 0.12, h * (0.17 + i * 0.07), cos(a) * h * 0.12]], [h * 0.022, 0.03], { lati: 3, t: 'nero', vento: 0 }); }
        });
        gigante(-12.4, 2.6, 10.6, false); gigante(10.4, 1.8, 9.6, true, { rz: -0.06 });
        const alberi = [[-10.4, -1.9, 'p', 5.2, 'scuro/nero'], [-3.4, -2.7, 'p', 3.8, 'nero'], [-11.2, 5, 'c', 3.7, 'chiaro/scuro'], [-14, 1, 'p', 3.2, 'chiaro/scuro'], [-8.9, -2.9, 'c', 3.3, 'chiaro/scuro'], [-5.2, 5.9, 'c', 2.2, 'scuro/nero'],
          [13.6, 0.3, 'p', 5.6, 'nero'], [15.2, 2, 'c', 3.4, 'chiaro/scuro'], [12.2, -2.4, 'p', 4.4, 'scuro/nero'], [7.3, -0.9, 'c', 3, 'chiaro/scuro'], [13, 3.3, 's', 3.6, 'carta/tinta'], [4.6, -3.6, 'p', 3.1, 'nero'], [-0.8, -3.2, 'c', 2.5, 'scuro/nero'], [8.4, 2.9, 'p', 2.4, 'chiaro/scuro']];
        alberi.forEach(([x, y, tipo, h, t], i) => { if (!d(x, y, 0.5)) return; const o = { x, z: y, ry: i * 1.7, t }; tipo === 'p' ? k.pino(h, o) : tipo === 'c' ? k.chioma(h, o) : k.secco(h, o); });
        z.semina({ n: 20, passo: 1.4, margine: 0.7, evita: alberi.map((a) => [...W(a[0], a[1]), 1.5]).concat([[...W(-12.4, 2.6), 2.6], [...W(10.4, 1.8), 2], [...W(FUOCO.x, FUOCO.z), 1.6], [...W(5.6, 4.3), 3.4], [...W(-4.6, 3.3), 1.6], [...W(7.4, 1.3), 1.4]]), se: (x, y) => lontano(...R(x, y)) > 1.9 },
          (x, y, i, r) => { const q = R(x, y); i % 4 === 3 ? k.cespuglio(r.tra(0.4, 0.7), { x: q[0], z: q[1], t: 'scuro/nero' }) : k.pino(r.tra(0.7, 1.3), { x: q[0], z: q[1], ry: r() * 6, t: ['scuro/nero', 'nero', 'chiaro/scuro'][i % 3] }); });
        z.semina({ n: 9, passo: 1, margine: 0.4, se: (x, y) => { const m = lontano(...R(x, y)); return m > 1.6 && m < 2.6; } }, (x, y, i, r) => { const q = R(x, y); k.roccia(r.tra(0.25, 0.5), { x: q[0], z: q[1], t: i % 2 ? 'nero' : 'carta/scuro' }); });
        // il ponticello di tavole dove il sentiero passa il ruscello
        k.oggetto({ x: -7.3, z: 0.4, ry: 0.1 }, () => { for (const a of [-0.5, 0.5]) k.box(3.5, 0.14, 0.14, { y: 0.06, z: a, t: 'nero', linea: 0 }); for (let i = 0; i < 5; i++) k.box(0.52, 0.12, 1.36, { x: (i - 2) * 0.64, y: 0.2, ry: sin(i * 3) * 0.08, t: i % 2 ? 'carta/scuro' : 'chiaro/scuro' }); });
        // la radura: tende basse, il fuoco, i ceppi, e il tronco caduto di traverso
        k.tenda(1.9, 1.3, { x: -4.6, z: 3.3, ry: 0.9, t: 'carta/scuro' }); k.tenda(1.5, 1.05, { x: 7.4, z: 1.3, ry: -0.8, t: 'nero' });
        alone(FUOCO.x, FUOCO.z, 2.3, 'tinta/scuro', 0.5);
        k.oggetto({ x: FUOCO.x, z: FUOCO.z }, () => { for (let i = 0; i < 7; i++) k.roccia(0.2, { x: sin(i * 0.9) * 0.55, z: cos(i * 0.9) * 0.55, t: 'nero', dett: 0 }); });
        k.oggetto({ x: 5.6, z: 4.3, ry: 1.42, rit: 0.45 }, () => {
          k.tubo([[0, 0.5, -2.9], [0.05, 0.6, 0], [0, 0.56, 2.7]], [0.42, 0.55, 0.62], { lati: 7, t: 'scuro/nero' }); for (const q of [-1.6, 0.4, 1.8]) k.anello(0.6, 0.05, { z: q, y: 0.56, lati: 3, giri: 7, t: 'nero', linea: 0 }); k.prisma(7, 1.15, 0.9, 0.3, { rx: PI / 2, y: 0.75, z: 2.65, t: 'scuro/nero' });
          for (let i = 0; i < 7; i++) { const a = i * 0.9 - 1.2; k.tubo([[sin(a) * 0.5, 0.75 + cos(a) * 0.5, 2.9], [sin(a) * 1.5, 0.75 + cos(a) * 1.5, 3.3]], [0.15, 0.03], { lati: 3, t: 'nero' }); }
          for (const a of [-0.16, 0.14]) k.cono(0.26, 0.9, { x: a, y: 0.5 + a, z: -2.85, rx: -PI / 2, lati: 4, t: 'chiaro/scuro' });
          k.tubo([[0, 0.9, -1], [0.3, 2.1, -1.2]], [0.15, 0.05], { lati: 4, t: 'nero' }); k.tubo([[0, 0.9, 0.9], [-0.5, 1.8, 1.1]], [0.15, 0.05], { lati: 4, t: 'nero' });
          for (let i = 0; i < 3; i++) k.prisma(5, 0.34, 0.26, 0.09, { x: -0.45, y: 0.5 + i * 0.22, z: -0.7 + i * 0.55, t: 'carta/chiaro' });
        });
        [[-2.4, -1.7], [-1.2, 5.6], [8.8, -0.9]].forEach(([x, y]) => d(x, y, 0.5) && k.oggetto({ x, z: y }, () => { k.prisma(7, 0.42, 0.36, 0.4, { t: 'nero' }); k.prisma(7, 0.3, 0.3, 0.05, { y: 0.4, t: 'chiaro', linea: 0 }); }));
      });

      /* 3 · le paludi: il relitto. Uno scafo sbandato nell'acqua nera, la chiglia e le costole dove il fasciame è saltato, la polena
       *     che sporge nel vuoto, l'albero spezzato con uno straccio di vela */
      zona(3, (z, d) => {
        k.oggetto({ x: -2.2, z: -6.2, y: -0.55, ry: PI + 0.3, rx: 0.47, rz: 0.1, rit: 0.5 }, () => {   // la prua è +x, il fianco che si vede è −z
          const X = [-5.4, -4.2, -2.8, -1.3, 0.2, 1.7, 3.2, 4.6, 5.9], B = [0.9, 1.5, 1.9, 2.05, 2.05, 1.9, 1.5, 0.9, 0.12], Gu = [3.9, 3.2, 2.6, 2.3, 2.3, 2.4, 2.8, 3.4, 4.3], Ch = [1, 0.25, 0, 0, 0, 0, 0.1, 0.5, 1.5];
          const p = (i, s, a, q) => [X[i], Ch[i] + (Gu[i] - Ch[i]) * [0, 0.22, 0.6, 1][s], a * B[i] * [0, 0.7, 1, 0.94][s] * (q || 1)];   // stazione i, corso s, fianco a
          const manca = (i, s, a) => (a < 0 ? (s === 2 && i >= 2 && i <= 5) || (s === 1 && (i === 3 || i === 4)) : s === 2 ? i > 0 && i < 7 : s === 1 && i > 1 && i < 6);
          const fuori = [[], [], []], dentro = [];
          for (const a of [-1, 1]) for (let i = 0; i < 8; i++) for (let s = 0; s < 3; s++) { if (manca(i, s, a)) continue; const q = [p(i, s, a), p(i + 1, s, a), p(i + 1, s + 1, a), p(i, s + 1, a)], r = [p(i, s, a, 0.92), p(i + 1, s, a, 0.92), p(i + 1, s + 1, a, 0.92), p(i, s + 1, a, 0.92)]; fuori[s].push(a > 0 ? q : q.reverse()); dentro.push(a > 0 ? r.reverse() : r); }
          fuori.forEach((f, s) => k.facce(f, { t: ['scuro/nero', 'chiaro/scuro', 'carta/tinta'][s] })); k.facce(dentro, { t: 'scuro/nero' });
          for (const s of [1, 2]) k.tubo(X.map((_, i) => p(i, s, -1, 1.03)), 0.05, { lati: 3, t: 'nero', linea: 0 });
          k.tubo([0, 1, 2].map((i) => p(i, 3, -1)), 0.1, { lati: 4, t: 'nero' }); k.tubo([6, 7, 8].map((i) => p(i, 3, -1)), 0.1, { lati: 4, t: 'nero' });
          // le costole: dove il fasciame manca salgono nude oltre il bordo
          for (const a of [-1, 1]) for (let i = 1; i < 8; i++) { const su = manca(i, 2, a) || manca(i - 1, 2, a) ? 0.5 + ((i * 7) % 3) * 0.45 : 0.1; k.tubo([p(i, 0, a, 0.96), p(i, 1, a, 0.96), p(i, 2, a, 0.96), p(i, 3, a, 0.96), [X[i], Gu[i] + su, a * B[i] * 0.74]], [0.16, 0.15, 0.13, 0.11, 0.04], { lati: 4, t: 'carta/tinta' }); }
          // chiglia e dritto di prua in un pezzo solo, lo specchio di poppa, il ponte del cassero, i bagli
          k.tubo([[-5.9, 2.4, 0], [-5.4, 1, 0], [-4.2, 0.2, 0], [-2.8, -0.06, 0], [3.2, 0.04, 0], [4.6, 0.5, 0], [5.9, 1.5, 0], [6.6, 3, 0], [6.9, 4.5, 0]], [0.2, 0.22, 0.24, 0.24, 0.24, 0.22, 0.22, 0.2, 0.16], { lati: 5, t: 'nero' });
          const poppa = [p(0, 0, 1), p(0, 1, 1), p(0, 2, 1), p(0, 3, 1), p(0, 3, -1), p(0, 2, -1), p(0, 1, -1)]; k.facce([poppa.slice().reverse()], { t: 'chiaro/scuro' }); k.facce([poppa.map((q) => [q[0] + 0.1, q[1], q[2] * 0.92])], { t: 'scuro/nero' });
          for (let i = 0; i < 2; i++) { const y0 = Gu[i] - 0.6, y1 = Gu[i + 1] - 0.6, a = B[i] * 0.9, b = B[i + 1] * 0.9; k.facce([[[X[i], y0, -a], [X[i], y0, a], [X[i + 1], y1, b], [X[i + 1], y1, -b]]], { t: 'tinta/scuro' }); }
          k.facce([[[X[2], Gu[2] - 0.6, -1.7], [X[2], Gu[2] - 0.6, 1.7], [X[2], 0.7, 1.4], [X[2], 0.7, -1.4]]], { t: 'nero' });
          for (let i = 3; i < 7; i++) k.tubo([[X[i], Gu[i] - 0.45, -B[i] * 0.93], [X[i], Gu[i] - 0.45, B[i] * 0.93]], 0.09, { lati: 4, t: 'nero' });
          // la polena: una testa di drago a spigoli, sul dritto di prua
          k.sagoma([[6.3, 3.4], [7, 3.7], [7.5, 4.6], [8.3, 4.9], [8.9, 4.5], [8.8, 5.1], [8.2, 5.7], [7.5, 5.8], [7.1, 6.5], [6.9, 5.7], [6.5, 4.8]], 0.46, { t: 'carta/tinta' }); k.box(0.16, 0.16, 0.5, { x: 8, y: 5.2, t: 'nero', linea: 0 });
          // il fanale di poppa
          k.tubo([[-5.6, 3.8, 0], [-6, 5.5, 0], [-6.6, 5.6, 0]], 0.07, { lati: 4, t: 'nero' }); k.prisma(6, 0.24, 0.17, 0.42, { x: -6.6, y: 5.05, t: 'chiaro', luce: 1 });
          // l'albero maestro spezzato, la coffa, il pennone con la vela a brandelli, il troncone che pende, le sartie
          k.gruppo({ x: 0.4, y: 0.3, rz: 0.2, rx: -0.12 }, () => { k.tubo([[0, 0, 0], [0, 6.4, 0]], [0.3, 0.2], { lati: 6, t: 'nero' }); for (const a of [-0.1, 0.12]) k.cono(0.1, 0.6, { x: a, y: 6.35, rz: a * 2, lati: 3, t: 'nero', linea: 0 }); k.prisma(6, 0.55, 0.72, 0.5, { y: 5.2, t: 'nero' }); k.tubo([[-3, 4.1, 0], [2.8, 4.6, 0]], 0.11, { lati: 4, t: 'nero' });
            k.sagoma([[-2.8, 4], [2.6, 4.5], [2.3, 2.8], [1.5, 1.4], [1.1, 2.5], [0.2, 0.9], [-0.5, 2.3], [-1.5, 1.3], [-1.8, 2.7], [-2.6, 2.1]], 0.06, { z: -0.2, t: 'carta/chiaro', vento: 0.6 });
            k.tubo([[0, 6.3, 0], [1.6, 4.9, -0.3], [2.5, 2.7, -0.4]], [0.16, 0.13, 0.08], { lati: 5, t: 'nero' }); k.sagoma([[2.5, 2.8], [3.6, 2.2], [2.6, 1.9]], 0.05, { z: -0.4, t: 'tinta/scuro', vento: 1.2 }); });
          for (const q of [[6.6, 3.1, 0], [-5.6, 4, 0], [-1.3, 2.3, -2], [1.7, 2.4, -1.9]]) k.tubo([[-0.85, 6.4, -0.7], q], 0.035, { lati: 3, t: 'nero', linea: 0 });
        });
        // alberi secchi sul bordo, canne, la passerella di tavole fino alla piazza, i paletti con le lanterne
        z.semina({ n: 9, passo: 2, quinta: true, evita: [[...W(-2.2, -6.2), 6.8]] }, (x, y, i, r) => { const q = R(x, y); k.secco(r.tra(2.2, 4.4), { x: q[0], z: q[1], ry: r() * 6, t: i % 4 ? 'nero' : 'carta/tinta' }); });
        z.semina({ n: 30, passo: 0.6, piazza: false, evita: [[...W(-2.2, -6.2), 4.6]] }, (x, y, i, r) => { const q = R(x, y); k.oggetto({ x: q[0], z: q[1], vento: 1.6 }, () => { for (let j = 0; j < 4; j++) k.cono(0.05, r.tra(0.6, 1.2), { x: sin(j * 2) * 0.16, z: cos(j * 2) * 0.16, rz: (j - 1.5) * 0.1, lati: 3, t: j % 2 ? 'tinta/scuro' : 'chiaro/scuro', linea: 0.5 }); }); });
        for (let i = 0; i < 7; i++) { const x = 3.2 - i * 0.62, y = 8.8 - i * 0.62; if (d(x, y, 0.4)) k.box(1.5, 0.12, 0.42, { x, y: 0.1, z: y, ry: 0.78 + sin(i * 3) * 0.12, t: i % 3 ? 'chiaro/scuro' : 'carta/scuro' }); }
        [[0.6, 2.6], [-7.4, 0.4], [1.8, -0.6]].forEach(([x, y], i) => d(x, y, 0.4) && k.oggetto({ x, z: y, rz: (i - 1) * 0.12 }, () => { k.tubo([[0, 0, 0], [0, 2.3, 0], [0.5, 2.5, 0]], 0.06, { lati: 4, t: 'nero' }); k.prisma(4, 0.2, 0.14, 0.34, { x: 0.5, y: 2.1, t: 'chiaro', luce: 1 }); }));
      });

      /* 4 · le rovine, in cima a tutto: il tempio col frontone spezzato e il colosso senza testa, col braccio troncato e la lancia
       *     rotta; la testa è lì davanti, grande come una casa, sdraiata di guancia e mezza sepolta */
      A.zona(4, (z) => z.segni({ n: 60, t: 'tinta', verso: 1.1, lungo: 1.1 }));
      zona(4, (z, d) => {
        const marmo = 'carta/tinta', col = (x, zz, h, rotta) => k.gruppo({ x, y: 1.2, z: zz }, () => { k.colonna(0.42, h, { rotta, t: 'carta/scuro' }); if (rotta) k.prisma(8, 0.36, 0.1, 0.3, { y: h + 0.3, rz: 0.2, t: 'nero', linea: 0 }); });
        k.oggetto({ x: 4.9, z: 0.6, ry: -0.12, rit: 0.55 }, () => {
          k.scala(9.4, 1.2, 2.4, 4, { z: 3, t: marmo }); k.box(9.4, 1.2, 4.8, { z: -0.6, t: marmo });
          [5.2, 5.2, 5.2, 5.2, 2.3, 0.9].forEach((h, i) => col(-3.7 + i * 1.48, 1.25, h, h < 5)); col(-3.7, -2.3, 5.2); col(-1.2, -2.3, 5.2); col(1.3, -2.3, 3.1, true);
          k.box(6.3, 0.8, 1.3, { x: -1.5, y: 7.28, z: 1.25, t: 'carta/scuro' }); k.box(1.3, 0.8, 4.2, { x: -3.7, y: 7.28, z: -0.5, t: 'carta/scuro' }); k.box(3.8, 0.8, 1.3, { x: -2.45, y: 7.28, z: -2.3, t: 'carta/scuro' });
          k.sagoma([[-3.5, 0], [3.3, 0], [2.6, 0.7], [1.5, 0.6], [0.7, 1.7], [-0.1, 2.3]], 1.1, { x: -1.5, y: 8.08, z: 1.25, t: 'tinta/nero' }); k.prisma(6, 0.42, 0.42, 0.16, { x: -1.6, y: 8.7, z: 1.85, rx: PI / 2, t: 'carta', linea: 0 });
          // il pezzo di trabeazione caduto di traverso e il braciere dell'altare
          k.box(3.2, 0.8, 1.2, { x: 3.4, y: 2.1, z: 1.6, rz: -0.62, ry: 0.2, t: 'carta/scuro' }); k.prisma(6, 0.6, 0.36, 0.9, { x: -1.2, y: 1.2, z: -0.6, t: 'nero' }); k.cono(0.4, 0.9, { x: -1.2, y: 2.05, z: -0.6, lati: 5, t: 'carta/chiaro', luce: 1 });
        });
        // il colosso: basamento, gambe, gonnellino a lamelle, torso coi pettorali, spallacci; il collo è una frattura
        k.oggetto({ x: -4.6, z: -1.7, ry: 0.15, rit: 0.6 }, () => {
          k.box(3.9, 0.5, 3.3, { t: 'carta/scuro' }); k.box(3.4, 1, 2.8, { y: 0.5, t: marmo });
          for (const a of [-1, 1]) { k.box(1.05, 0.4, 1.8, { x: a * 0.8, y: 1.5, z: 0.3 - a * 0.25, t: 'carta/scuro' }); k.tronco(1, 1.05, 0.85, 0.9, 3.4, { x: a * 0.8, y: 1.5, z: -a * 0.25, t: 'carta/scuro' }); k.box(1.02, 0.24, 1.04, { x: a * 0.8, y: 3.3, z: -a * 0.25, t: 'tinta/scuro', linea: 0.6 }); }
          k.tronco(2.7, 1.7, 2.9, 1.8, 1.9, { y: 4.4, t: 'tinta/nero' });
          for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2 + 0.26; k.box(0.74, 1.9, 0.16, { x: sin(a) * 1.55, y: 4.25, z: cos(a) * 1.02, ry: a, rx: -0.14, t: i % 2 ? 'tinta/scuro' : 'carta/scuro' }); k.box(0.7, 0.95, 0.16, { x: sin(a + 0.26) * 1.6, y: 5.3, z: cos(a + 0.26) * 1.08, ry: a + 0.26, rx: -0.1, t: 'carta/tinta' }); }
          k.tronco(3.2, 2.1, 3.1, 2, 0.36, { y: 6.2, t: 'nero' }); k.tronco(2.6, 1.6, 3.7, 2, 2.7, { y: 6.5, t: 'carta/scuro' });
          for (const a of [-1, 1]) { k.box(1.55, 1.05, 0.5, { x: a * 0.86, y: 8, z: 0.9, ry: a * 0.16, t: marmo }); k.tronco(1.5, 2.1, 1, 1.6, 0.75, { x: a * 2, y: 9, t: 'tinta/scuro' }); }
          k.box(0.07, 1.4, 0.06, { y: 6.6, z: 0.87, t: 'nero', linea: 0 }); for (let j = 0; j < 2; j++) k.box(1.5, 0.06, 0.06, { y: 7 + j * 0.45, z: 0.88, t: 'nero', linea: 0 }); k.box(4.4, 0.16, 0.08, { y: 7.9, z: 1.2, rz: -0.55, t: 'nero', linea: 0 });
          k.box(3.9, 0.36, 2, { y: 9.2, t: 'carta/scuro' }); k.prisma(6, 0.6, 0.5, 0.4, { y: 9.56, t: 'carta/scuro' }); k.cono(0.3, 0.55, { x: 0.15, y: 9.9, lati: 4, rz: 0.5, t: 'nero', linea: 0 }); k.cono(0.22, 0.4, { x: -0.2, y: 9.9, z: 0.1, lati: 3, rz: -0.4, t: 'nero', linea: 0 });
          // il braccio che regge la lancia: l'asta è spezzata sopra il pugno e la cima pende di traverso
          k.tubo([[2.1, 9.2, 0], [3, 7.5, 0.5], [3.3, 8.3, 1.4]], [0.56, 0.48, 0.4], { lati: 6, t: 'carta/scuro' }); k.box(0.62, 0.62, 0.62, { x: 3.3, y: 8, z: 1.4, t: 'carta/scuro' });
          k.tubo([[3.3, 0, 1.5], [3.3, 11.9, 1.4]], 0.11, { lati: 4, t: 'nero' }); k.cono(0.12, 0.5, { x: 3.3, y: 11.85, z: 1.4, lati: 3, t: 'nero', linea: 0 }); k.tubo([[3.3, 11.9, 1.4], [2, 10.9, 1.5]], 0.1, { lati: 4, t: 'nero' }); k.cono(0.3, 1.2, { x: 2, y: 10.9, z: 1.5, rz: 2.23, lati: 4, t: 'nero' });
          // l'altro braccio è troncato sotto la spalla: l'avambraccio è a terra, accanto alla testa
          k.tubo([[-2.1, 9.2, 0], [-2.9, 8, 0.3]], [0.56, 0.5], { lati: 6, t: 'carta/scuro' }); k.prisma(5, 0.5, 0.15, 0.36, { x: -2.9, y: 8, z: 0.3, rz: 2.56, t: 'nero', linea: 0 });
        });
        k.oggetto({ x: -7.6, z: 5.3, ry: -1.1 }, () => { k.tubo([[0, 0.5, -1.5], [0, 0.46, 0.7]], [0.6, 0.46], { lati: 6, t: 'carta/scuro' }); k.box(0.74, 0.7, 0.84, { y: 0.1, z: 1, t: 'carta/scuro' }); for (let i = 0; i < 3; i++) k.box(0.76, 0.05, 0.05, { y: 0.28 + i * 0.17, z: 1.42, t: 'nero', linea: 0 }); k.prisma(5, 0.56, 0.2, 0.3, { y: 0.5, z: -1.5, rx: -PI / 2, t: 'nero', linea: 0 }); });
        // la testa: viso a piani (mento, zigomi, arcata), naso dritto, bocca chiusa, elmo con paraguance, paranuca e cresta
        const an = (y, f, fx, fz, s, bx, bz, b) => [[0, y, f], [fx, y, fz], [s, y, 0], [bx, y, -bz], [0, y, -b], [-bx, y, -bz], [-s, y, 0], [-fx, y, fz]];
        k.gruppo({ x: -12.2, z: 2.9 }, () => { k.chiazza(3.6, { t: 'tinta', lunga: 1.5, alta: 0.045 }); for (let i = 0; i < 7; i++) k.roccia(0.3 + (i % 3) * 0.14, { x: sin(i * 0.95 + 0.4) * 4.3, z: 1.6 + cos(i * 0.95 + 0.4) * 1.5, t: 'carta/scuro' }); });
        k.oggetto({ x: -12.2, z: 2.9, y: 0.65, ry: 0.35, rx: -0.5, rz: 0.9, s: 1.3, rit: 0.6 }, () => k.gruppo({ y: -2 }, () => {
          // il viso è scolpito a mano, mezza faccia e poi lo specchio: c è il profilo (mento, labbra, naso, fronte), il resto sono occhio, arcata, zigomo, mascella
          const c = [[0, 0, 1.05], [0, 0.3, 1.3], [0, 0.6, 1.2], [0, 0.75, 1.36], [0, 0.86, 1.28], [0, 0.97, 1.38], [0, 1.12, 1.32], [0, 1.28, 1.95], [0, 2.05, 1.5], [0, 2.3, 1.58], [0, 2.6, 1.45]];
          const n1 = [0.34, 1.16, 1.3], n2 = [0.2, 2.02, 1.3], e1 = [0.27, 1.85, 1.12], e2 = [1.06, 1.92, 0.93], e3 = [0.66, 1.6, 1.12], e4 = [0.66, 2.1, 1.1], b1 = [0.62, 2.28, 1.48], b2 = [1.22, 2.22, 1.05], f1 = [1.15, 2.6, 0.95], z1 = [1.12, 1.5, 1], m1 = [0.5, 0.86, 1.15], j1 = [0.55, 0.12, 1], j2 = [1.2, 0.55, 0], t1 = [1.42, 1.6, 0], t2 = [1.4, 2.6, 0];
          const due = (l) => l.concat(l.map((t) => t.map((p) => [-p[0], p[1], p[2]]).reverse()));
          const sx = (l) => l.map((t) => t.map((p) => [-p[0], p[1], p[2]]).reverse());   // i toni sono dipinti piano per piano, come in una xilografia: non aspettano il sole
          k.facce(due([[c[9], b1, c[10]], [b1, f1, c[10]], [b1, b2, f1], [c[8], n2, c[9]], [n2, b1, c[9]], [c[8], c[7], n2], [e3, n1, z1], [e3, z1, e2], [c[4], c[3], m1], [c[2], c[1], m1], [c[1], j1, m1], [c[1], c[0], j1], [e1, e3, e4], [e3, e2, e4]]).concat([[c[7], n1, n2], [n2, n1, e1], [e1, n1, e3]]), { t: 'carta/chiaro' });
          k.facce(due([[n1, m1, z1], [c[6], c[5], n1], [c[5], m1, n1], [c[3], c[2], m1], [m1, j1, j2], [m1, j2, z1]]), { t: 'chiaro/tinta' });
          k.facce(due([[z1, j2, t1], [z1, t1, e2], [e2, t1, b2], [b2, t1, t2], [b2, t2, f1]]).concat(sx([[c[7], n1, n2], [n2, n1, e1], [e1, n1, e3]])), { t: 'tinta/scuro' });
          k.facce(due([[n2, e4, b1], [e4, b2, b1], [e4, e2, b2], [n2, e1, e4], [c[7], c[6], n1], [c[5], c[4], m1]]), { t: 'nero' });
          const nuca = [[0.55, 1.2, 0.85, 0.75, 1], [1.6, 1.42, 1, 1.1, 1.45], [2.6, 1.4, 1, 1.15, 1.5]].map(([y, s, bx, bz, b]) => [[s, y, 0], [bx, y, -bz], [0, y, -b], [-bx, y, -bz], [-s, y, 0]]); pelle(nuca, { t: 'carta/scuro' }, true);
          const sotto = [c[0], j1, j2, nuca[0][1], nuca[0][2], nuca[0][3], nuca[0][4], [-j1[0], j1[1], j1[2]]]; k.facce(sotto.map((p, i) => [[0, 0.1, -0.1], sotto[(i + 1) % 8], p]), { t: 'nero' });
          k.tubo([[0.5, 2.5, 1.3], [0.86, 1.62, 1.08], [0.7, 1.2, 1.2], [0.95, 0.6, 0.72]], 0.04, { lati: 3, t: 'nero', linea: 0 });
          // l'elmo calato sulla fronte, il paranuca, la cresta a ciuffi (uno nero e uno no)
          const elmo = [an(2.45, 1.75, 1.36, 1.25, 1.62, 1.2, 1.38, 1.8), an(3.25, 1.45, 1.14, 1.04, 1.44, 1, 1.18, 1.55), an(3.9, 0.8, 0.64, 0.6, 0.84, 0.6, 0.7, 0.9), an(4.1, 0.3, 0.24, 0.22, 0.3, 0.22, 0.26, 0.34)];
          pelle(elmo, { t: 'tinta/scuro' }); k.facce([elmo[3]], { t: 'tinta/scuro' }); k.facce([elmo[0].slice().reverse()], { t: 'nero', linea: 0 }); k.box(2.5, 1.6, 0.16, { y: 0.95, z: -2.05, rx: 0.2, t: 'tinta/scuro' });
          const cr = [[-1.7, 2.5, -2.55, 2.3], [-1.5, 3.25, -2.3, 3.7], [-0.9, 3.9, -1.35, 4.75], [0, 4.15, 0, 5.15], [0.9, 3.9, 1.35, 4.75], [1.5, 3.25, 2.3, 3.7], [1.7, 2.5, 2.55, 2.3]];
          for (let i = 0; i < cr.length - 1; i++) { const p = cr[i], q = cr[i + 1]; k.sagoma([[p[0], p[1]], [p[2], p[3]], [q[2] + (p[2] - q[2]) * 0.2, q[3] + (p[3] - q[3]) * 0.2 - 0.15], [q[0], q[1]]], i % 2 ? 0.32 : 0.4, { z: -0.15, t: i % 2 ? 'tinta/scuro' : 'nero' }); }
        }));
        // rocchi di colonna rotolati, blocchi, l'arco rimasto in piedi, due cipressi neri
        z.semina({ n: 9, passo: 1.7, margine: 0.8, evita: [[...W(4.9, 0.6), 6.6], [...W(-4.6, -1.7), 3.2], [...W(-12.2, 3), 5.4], [...W(-7.6, 5.3), 1.8]] }, (x, y, i, r) => { const q = R(x, y); i % 3 === 0 ? k.oggetto({ x: q[0], z: q[1], ry: r() * 3 }, () => k.prisma(8, 0.42, 0.42, r.tra(0.9, 1.8), { rx: PI / 2, y: 0.42, t: 'carta/scuro' })) : i % 3 === 1 ? k.colonna(0.32, r.tra(0.5, 1.6), { x: q[0], z: q[1], rotta: true, t: 'carta/scuro' }) : k.oggetto({ x: q[0], z: q[1], ry: r() * 3, rx: r.tra(-0.2, 0.2) }, () => k.box(r.tra(0.5, 1), r.tra(0.3, 0.6), r.tra(0.5, 0.9), { t: 'carta/scuro' })); });
        k.oggetto({ x: 11.6, z: 3.6, ry: -0.5 }, () => d(11.6, 3.6, 1) && k.arco(1.9, 3.2, 0.6, { prof: 0.8, t: 'carta/scuro' }));
        [[-17, 2.3, 4.8], [10.4, 0.2, 3.8]].forEach(([x, y, h]) => d(x, y, 0.6) && k.oggetto({ x, z: y, vento: 0.4 }, () => { k.prisma(5, 0.12, 0.1, h * 0.2, { t: 'nero' }); k.prisma(6, h * 0.16, 0, h * 0.9, { y: h * 0.12, t: 'nero' }); }));
      });

      /* 5 · l'altopiano: il falò dei segnali, una catasta di tronchi alta come una casa di tre piani (il fuoco è in vivo); tre menhir
       *     inclinati, la torre di vedetta storta sui pali, la sorgente tra le rocce */
      A.zona(5, (z) => z.segni({ n: 50, t: 'nero', verso: 0.2 }));
      zona(5, (z, d) => {
        const x0 = fiume[0][0] + passo(2, 5)[0], e = orlo(d, x0, 2.4, 0, 0.1); sorgente = [[x0 + 1.2, -0.5], [x0 + 0.5, 1.6], [x0, e[1] + 0.25]];
        k.oggetto({ x: x0 + 1.3, z: -1.2 }, () => { k.roccia(1.4, { t: 'carta/scuro', piatta: 1.1 }); k.roccia(0.95, { x: 1.2, z: 0.6, t: 'chiaro/scuro' }); k.roccia(0.8, { x: -1.2, z: 0.2, t: 'nero' }); });
        alone(FALO.x, FALO.z, 5.4, 'tinta/scuro', 0.55);
        k.oggetto({ x: FALO.x, z: FALO.z, rit: 0.5 }, () => {
          for (let i = 0; i < 11; i++) { const a = i * 0.571 + 0.2, r0 = 1.8 + (i % 3) * 0.14, h = 6.1 + (i % 4) * 0.42; k.tubo([[sin(a) * r0, 0, cos(a) * r0], [-sin(a) * 0.4, h, -cos(a) * 0.4]], [0.34, 0.2], { lati: 5, t: i % 3 ? 'nero' : 'scuro/nero' }); }
          for (let i = 0; i < 4; i++) k.gruppo({ ry: i * PI / 2 + 0.3 }, () => { k.tubo([[-2.3, 0.3 + (i % 2) * 0.5, 1.75], [2.3, 0.3 + (i % 2) * 0.5, 1.75]], 0.3, { lati: 6, t: 'nero' }); for (const a of [-1, 1]) k.prisma(6, 0.2, 0.2, 0.04, { x: a * 2.3, y: 0.3 + (i % 2) * 0.5, z: 1.75, rz: -a * PI / 2, t: 'chiaro', linea: 0 }); });
          k.anello(0.62, 0.09, { rx: PI / 2, y: 4.5, lati: 4, giri: 8, t: 'carta/scuro' }); k.cono(0.9, 4.2, { y: 0.15, lati: 6, t: 'carta/chiaro', luce: 1, linea: 0 });
          for (let i = 0; i < 10; i++) k.roccia(0.3, { x: sin(i * 0.63) * 2.25, z: cos(i * 0.63) * 2.25, t: i % 3 ? 'nero' : 'carta/scuro', dett: 0 });
        });
        const menhir = (x, y, h, rz, rx, ry) => d(x, y, 0.6) && k.oggetto({ x, z: y, y: -0.3, ry, rz, rx, rit: 0.5 }, () => { k.tronco(h * 0.36, h * 0.2, h * 0.27, h * 0.14, h * 0.72, { t: 'carta/scuro', luce: 0.3 }); k.cuneo(h * 0.14, h * 0.3, h * 0.27, { y: h * 0.72, ry: PI / 2, t: 'carta/scuro', luce: 0.3 }); k.anello(h * 0.075, 0.04, { y: h * 0.47, z: h * 0.088, lati: 3, giri: 8, t: 'nero', linea: 0 }); for (let i = 0; i < 2; i++) k.box(h * 0.2, 0.06, 0.05, { y: h * (0.26 + i * 0.07), z: h * 0.095, rz: 0.1 - i * 0.2, t: 'nero', linea: 0 }); });
        menhir(-5.6, -4, 5.2, 0.24, -0.1, 0.2); menhir(-0.4, -4.2, 4.3, -0.2, 0.12, -0.3); menhir(1.8, -3.3, 3.4, -0.36, -0.08, 0.3);
        // la torre di vedetta: pende, sta su per le croci di sant'Andrea; in cima la capanna con le finestre accese
        k.oggetto({ x: 7, z: -3, ry: 0.3, rz: -0.09, rit: 0.5 }, () => {
          for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.tubo([[a * 1.25, 0, b * 1.25], [a * 0.8, 4.6, b * 0.8]], 0.13, { lati: 4, t: 'nero' });
          for (let l = 0; l < 4; l++) k.gruppo({ ry: (l * PI) / 2 }, () => { k.tubo([[-1.2, 0.4, 1.2], [0.85, 4.2, 0.85]], 0.06, { lati: 3, t: 'nero' }); k.tubo([[-1, 2.3, 1], [1, 2.3, 1]], 0.06, { lati: 3, t: 'nero' }); });
          k.box(2.7, 0.22, 2.7, { y: 4.5, t: 'carta/scuro' }); k.box(1.9, 1.2, 1.9, { y: 4.7, t: 'chiaro/tinta' }); k.finestre(1.5, 0.7, { nx: 2, ny: 1, y: 5, z: 0.97, accese: 1 }); k.gruppo({ ry: -PI / 2 }, () => k.finestre(1.5, 0.7, { nx: 2, ny: 1, y: 5, z: 0.97, accese: 1 }));
          k.prisma(4, 2.1, 0, 1.9, { y: 5.9, fase: PI / 4, t: 'nero' }); for (let i = 0; i < 6; i++) k.box(0.5, 0.07, 0.07, { x: -1.5, y: 0.5 + i * 0.7, z: 1.3, rz: 0.1, t: 'nero', linea: 0 }); k.bandiera(2.4, { y: 7.4, t: 'carta/tinta' });
        });
        z.semina({ n: 5, passo: 1.9, quinta: true, evita: [[...W(7, -3), 2.6], [...W(FALO.x, FALO.z), 3], [...W(x0 + 0.6, 1), 2.8], [...W(-2.6, -4), 4.6]] }, (x, y, i, r) => { const q = R(x, y), s = r.tra(0.6, 1.1); k.oggetto({ x: q[0], z: q[1], ry: r() * 3 }, () => { k.prisma(5, s, s * 0.8, s * 1.1, { t: 'carta/scuro' }); if (i % 2) k.prisma(5, s * 0.6, s * 0.45, s * 1.2, { x: s * 0.2, y: s * 1.1, t: 'chiaro/scuro' }); }); });
        k.bandiera(3.6, { x: 5.4, z: 3.4, t: 'nero' });
      });
    },
    vivo(A) {
      const L = A.L, z = A.lastre, acqua = ['carta', 'chiaro', 'tinta', 'scuro'], qui = (x, y) => { const q = W(x, y); return { x: q[0], z: q[1] }; }, giro = (k, fn) => k.gruppo({ ry: F }, fn);
      const salto = (k, e, w, y0, y1, dz) => k.facce([[[e[0] - w, y1, e[1] + dz], [e[0] + w, y1, e[1] + dz], [e[0] + w, y0, e[1]], [e[0] - w, y0, e[1]]]]);   // un velo d'acqua che cade da un bordo
      // l'acqua, dall'alto in basso: sorgente e cascata, fiume e scivolo nel bosco, ruscello e salto nel vuoto; poi la palude
      A.acqua(5, { toni: acqua, corsa: 1.8 }, (k) => giro(k, () => { if (!sorgente) return; k.nastro(sorgente, [1.2, 1.5, 1.9], { alta: 0.07 }); k.chiazza(1.1, { x: sorgente[0][0], z: sorgente[0][1], alta: 0.07 }); salto(k, sorgente[2], 0.95, 0.07, z[2].y - z[5].y + 0.08, 0.9); }));
      A.acqua(2, { toni: acqua, corsa: 1.6 }, (k) => giro(k, () => { if (!fiume) return; k.nastro(fiume, LARGO, { alta: 0.08 }); k.chiazza(1.5, { x: fiume[0][0] - 0.3, z: fiume[0][1] + 1.1, alta: 0.085 }); salto(k, fiume[fiume.length - 1], 1.25, 0.08, z[1].y - z[2].y + 0.08, 1.2); }));
      A.acqua(1, { toni: acqua, corsa: 1.7 }, (k) => giro(k, () => { if (!ruscello) return; k.nastro(ruscello, STRETTO, { alta: 0.08 }); k.chiazza(1.3, { x: ruscello[0][0], z: ruscello[0][1] + 0.9, alta: 0.085 }); const e = ruscello[ruscello.length - 1]; salto(k, e, 1.2, 0.08, -5.5, 0.5);
        for (let i = 0; i < 4; i++) { const x = e[0] - 1.2 + i * 0.6; k.facce([[[x, -5.5, e[1] + 0.5], [x + 0.3, -8 - ((i * 3) % 4) * 1.1, e[1] + 0.55], [x + 0.6, -5.5, e[1] + 0.5]]]); } }));
      A.acqua(3, { toni: ['nero', 'scuro', 'chiaro', 'nero'], corsa: 0.3 }, (k) => giro(k, () => k.macchia([[-8.6, -4.2], [-7, -2.6], [-4, -2.1], [-1.2, -2.7], [0.5, -4], [2.3, -6.2], [3.3, -8], [2.2, -9.6], [-1, -10.4], [-4.5, -10.2], [-7.4, -8.6], [-8.6, -6.4]], { alta: 0.06 })));
      A.acqua(3, { toni: ['nero', 'scuro', 'chiaro', 'nero'], corsa: 0.35 }, (k) => giro(k, () => { [[-5.6, -0.4, 1.6, 1.2], [1.4, 4.6, 1.8, 1.3], [-4.6, 8, 1.7, 1.3], [0.6, -12.6, 1.4, 1.2]].forEach(([x, y, r, l]) => k.chiazza(r, { x, z: y, lunga: l, alta: 0.07 })); }));
      // la ruota del mulino: bianca, perché si stacchi dal muro scuro
      const r2 = qui(RUOTA.x, RUOTA.z), ruota = A.mobile(2, { x: r2.x, y: 2.75, z: r2.z, ry: F + RUOTA.ry }, (k) => { for (const a of [-0.55, 0.55]) k.anello(2.5, 0.14, { giri: 14, lati: 4, z: a, t: 'carta/chiaro' }); for (let i = 0; i < 10; i++) k.gruppo({ rz: (i / 10) * 6.283 }, () => { for (const a of [-0.55, 0.55]) k.box(0.16, 2.4, 0.12, { y: 0.1, z: a, t: 'carta/chiaro', linea: 0.6 }); k.box(0.9, 0.1, 1.3, { y: 2.5, rz: 0.5, t: i % 2 ? 'carta/tinta' : 'chiaro/tinta' }); }); k.tubo([[0, 0, -1.1], [0, 0, 1.1]], 0.24, { t: 'nero' }); });
      // i fuochi: quello del campo e il falò, fatto di lingue che girano una dentro l'altra
      const lingua = (k, x, y, h, r, t, s, px, py) => { px = px || 0; py = py || 0; return k.tubo([[x, 0, y], [x + (px * 0.28 + 0.08 * s) * h, h * 0.28, y + py * 0.28 * h], [x + (px * 0.55 - 0.07 * s) * h, h * 0.55, y + py * 0.55 * h], [x + (px * 0.8 + 0.06 * s) * h, h * 0.8, y + py * 0.8 * h], [x + px * h, h, y + py * h]], [r * 0.45, r, r * 0.7, r * 0.34, 0.02], { lati: 4, t, luce: 1 }); };
      const f1 = qui(FUOCO.x, FUOCO.z), fuoco = A.mobile(1, { x: f1.x, y: 0.05, z: f1.z, bordo: 1.6, ombra: false }, (k) => { k.cono(0.34, 1.15, { lati: 5, t: 'carta/chiaro', luce: 1 }); k.cono(0.22, 0.8, { x: 0.22, lati: 4, t: 'chiaro/tinta', luce: 1 }); k.cono(0.2, 0.7, { x: -0.2, z: 0.1, lati: 4, t: 'chiaro/tinta', luce: 1 }); });
      const f5 = qui(FALO.x, FALO.z), fiamma = (y, fn) => A.mobile(5, { x: f5.x, y, z: f5.z, bordo: 1.8, ombra: false }, fn);
      const falo = fiamma(4.6, (k) => { lingua(k, 0, 0, 6, 0.8, 'carta/chiaro', 1); lingua(k, 0.5, 0.2, 4.4, 0.55, 'tinta/scuro', -1, 0.14); lingua(k, -0.5, -0.3, 3.8, 0.5, 'chiaro/tinta', 1, -0.16); lingua(k, 0, 0.6, 4.8, 0.45, 'chiaro/tinta', -1, 0, 0.1); lingua(k, -0.1, -0.6, 3, 0.45, 'tinta/scuro', 1, 0, -0.16); });
      const falo2 = fiamma(0.5, (k) => { [[1.5, 0.2, 3.4, 0.55], [-1.2, 0.95, 2.8, 0.5], [-0.5, -1.5, 3.8, 0.55], [0.95, 1.3, 2.4, 0.45], [0.4, -1.3, 2.2, 0.4], [-1.5, -0.4, 3, 0.5]].forEach(([x, y, h, r], i) => lingua(k, x, y, h, r, i % 2 ? 'tinta/scuro' : 'carta/chiaro', i % 2 ? 1 : -1, x * 0.06, y * 0.06)); });
      const stormo = A.mobile(-1, { y: 15, ombra: false }, (k) => { for (let i = 0; i < 7; i++) k.gruppo({ x: 15 + (i % 3) * 1.3, y: (i % 2) * 1.2, z: i * 1.1 - 3 }, () => { k.facce([[[0, 0, 0], [-0.9, 0.35, -0.25], [-0.2, 0, 0.35]], [[0, 0, 0], [-0.2, 0, 0.35], [-0.9, 0.35, -0.25]], [[0, 0, 0], [0.9, 0.35, -0.25], [0.2, 0, 0.35]], [[0, 0, 0], [0.2, 0, 0.35], [0.9, 0.35, -0.25]]], { t: 'nero' }); }); });
      // la spuma ai piedi della cascata e lungo il salto nel vuoto, le faville del falò, le lucciole della palude (solo di notte)
      const c2 = W(fiume ? fiume[0][0] : 3, fiume ? fiume[0][1] + 0.8 : -3), c1 = ruscello ? W(ruscello[4][0], ruscello[4][1] + 0.7) : [0, 0], c5 = W(FALO.x, FALO.z), bianchi = ['carta', 'carta', 'chiaro', 'carta'];
      M.polvere(L, { tipo: 'bolle', seme: 'spuma', n: 22, grande: 0.3, area: [3, 2.4, 3], centro: [z[2].c[0] + c2[0], z[2].y + 1.2, z[2].c[1] + c2[1]], vel: [0, 1.1, 0], toni: bianchi, dove: A.gruppi[2] });
      M.polvere(L, { tipo: 'bolle', seme: 'salto', n: 30, grande: 0.34, area: [3.2, 9, 1.6], centro: [z[1].c[0] + c1[0], z[1].y - 5, z[1].c[1] + c1[1]], vel: [0, -2.2, 0], toni: bianchi, dove: A.gruppi[1] });
      M.polvere(L, { tipo: 'brace', seme: 'faville', n: 60, grande: 0.24, area: [4.5, 11, 4.5], centro: [z[5].c[0] + c5[0], z[5].y + 10, z[5].c[1] + c5[1]], vel: [0.6, 2.8, 0.2], toni: ['carta', 'chiaro', 'carta', 'chiaro'], dove: A.gruppi[5] });
      const lucciole = M.polvere(L, { tipo: 'lucciole', seme: 'palude', n: 60, grande: 0.24, area: [15, 5, 24], centro: [z[3].c[0], z[3].y + 2.6, z[3].c[1]], vel: [0.2, 0.3, 0.15], toni: ['carta', 'chiaro', 'carta', 'chiaro'], quanta: 0, dove: A.gruppi[3] });
      return {
        aggiorna(dt, t) {
          ruota.rotation.z = -t * 0.55; fuoco.scale.set(1 + sin(t * 9) * 0.1, 1 + sin(t * 13) * 0.18, 1); fuoco.rotation.y = t * 1.3;
          falo.rotation.y = t * 1.5; falo.scale.set(1 + sin(t * 6) * 0.1, 1 + sin(t * 9.5) * 0.12 + sin(t * 4.1) * 0.07, 1 + cos(t * 7) * 0.1); falo2.rotation.y = sin(t * 0.9) * 0.5 + t * 0.2; falo2.scale.set(1 + cos(t * 5) * 0.06, 1 + sin(t * 11 + 1) * 0.22, 1 + sin(t * 8) * 0.06);
          stormo.rotation.y = -t * 0.12; stormo.position.y = 15 + sin(t * 0.6);
        },
        ora(notte) { lucciole.userData.quanta = notte; },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
