/* Scenario «cyberpunk»: la città al neon. Al centro la torre a lama, la cosa più alta dell'isola, con l'anello olografico e
 * il traffico che le gira attorno; dietro a destra il megablocco con il cartellone dell'occhio che si guarda in giro; davanti,
 * basse, l'officina e il nodo dati. Ogni volume nero ha il suo filo di luce. La notte è la stampa regina: tutto si accende,
 * le insegne si specchiano a terra e attorno alla lama esce a nuotare il pesce olografico.
 * 0 Mercato di Kabuki · 1 Megablocco · 2 Clinica del ripperdoc · 3 Club della braindance · 4 Officina dei Maelstrom ·
 * 5 Nodo dati corporativo · 6 Piazza della torre
 * Dentro ogni zona si lavora girati verso la camera base: x = destra dello schermo, z = verso chi guarda. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.arena) return;
  const { sin, cos, PI } = Math, AZ = 0.62, C = cos(AZ), S = sin(AZ);
  const W = (a, b) => [a * C + b * S, -a * S + b * C], pz = (a, b, r) => [...W(a, b), r]; // dallo schermo alla lastra
  const gira = (p, a) => [p[0] * cos(a) + p[2] * sin(a), p[1], -p[0] * sin(a) + p[2] * cos(a)];
  const TORRE = [1.4, -2.2], BLOCCO = [1.7, -3.1, -0.535], CLUB = [-1.2, -6.4, 0.3], BOX = [-5.6, -0.6, 0.4], NODO = [2.6, 5.6];
  // le insegne grandi: [zona, parola, x, z, quota del centro, altezza, tono della lastra, giro]. Poche, lontane tra loro, parola nera su lastra accesa
  const SEGNI = [[0, 'RAMEN', -1.6, -4.6, 9.2, 2.1, 'carta', 0], [0, 'H24', 4.8, -7.4, 6.5, 2.2, 'tinta', 0], [0, 'APERTO', 5.3, -0.6, 5.3, 1.5, 'chiaro', 0], [3, 'BALLA', CLUB[0] + 7.4, CLUB[1] + 1, 7.2, 1.5, 'carta', 0], [4, 'OFFICINA', BOX[0], BOX[1], 4.5, 1.15, 'tinta', BOX[2]]];
  const largo = (parola, a) => parola.length * a * 0.52 + 0.9;
  M.arena('cyberpunk', {
    terra: 'scuro/nero', bordo: 'tinta/scuro', fianco: 'scuro/nero', fianco2: 'nero', sentiero: 'carta', ponte: 'tinta/scuro', segno: 'carta',
    cielo: { disegno: 'vuoto', disco: [0.07, 0.27, 0.2] }, sole: [0.7, 0.6, 0.32], luna: [-0.5, 0.55, 0.5],
    pose: { base: { o: [0, 6.4, 0], r: 98, az: AZ, el: 0.6, fov: 30, asp: 1.32 } },
    zone: [
      { alta: 1.4, terra: 'scuro/nero', piazza: pz(0.5, 4.6, 3) },
      { alta: 5, terra: 'nero', piazza: pz(-3.2, 2, 2.7), cartello: 5, lato: 0.1, sguardo: 0.6, distanza: 44 },
      { alta: 3.8, terra: 'scuro/nero', piazza: pz(-1.4, 1, 2.8), distanza: 37 },
      { alta: 0.8, terra: 'nero', piazza: pz(1.6, 1.4, 2.8), lato: -0.3 },
      { alta: -1.2, terra: 'nero', bordo: 'chiaro/tinta', piazza: pz(1.5, 7.4, 3) },
      { alta: -1.8, terra: 'tinta/scuro', bordo: 'chiaro/tinta', segno: 'nero', piazza: pz(2.6, 5.6, 2.9) },
      { alta: 2, terra: 'chiaro/tinta', segno: 'nero', piazza: pz(-2.6, 1.8, 2.4), distanza: 44, sguardo: 0.42 },
    ],
    costruisci(k, A) {
      const dritto = (fn) => k.gruppo({ ry: AZ }, fn);
      // finestre piatte su una facciata (z = 0, verso +z): accese di giorno in tinta e chiaro, di notte tutte bianche.
      // o.disegno(i, j, nx, ny) decide la finestra: 0 chiara, 1 tinta, 2 spenta; senza risposta va a caso
      const vetri = (w, h, nx, ny, o) => { o = o || {}; const L = [[], [], []], a = (w / nx) * (o.larga || 0.6), b = (h / ny) * (o.alta || 0.58), acc = o.accese != null ? o.accese : 0.6; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = (i + 0.5) * (w / nx) - w / 2, y = (o.y || 0) + (j + 0.5) * (h / ny), r = k.rnd(), d = o.disegno ? o.disegno(i, j, nx, ny, r) : null; L[d != null ? d : r < acc * 0.3 ? 1 : r < acc ? 0 : 2].push([[x - a / 2, y - b / 2, 0], [x + a / 2, y - b / 2, 0], [x + a / 2, y + b / 2, 0], [x - a / 2, y + b / 2, 0]]); } const p = { x: o.x || 0, z: o.z || 0, linea: 0 }; k.facce(L[0], Object.assign({ t: 'chiaro', luce: 1 }, p)); k.facce(L[1], Object.assign({ t: 'tinta', luce: 1 }, p)); k.facce(L[2], Object.assign({ t: o.spente || 'scuro' }, p)); };
      // un'insegna: cornice nera e lastra accesa, rivolta a chi guarda; cartello la mette sui pali col suo tubo al neon
      const insegna = (w, h, o) => k.gruppo(o, () => { k.box(w + 0.24, h + 0.24, 0.24, { t: 'nero' }); k.box(w, h, 0.1, { y: 0.12, z: 0.1, t: o.t || 'tinta', luce: 1, linea: 0 }); });
      const cartello = ([, parola, x, z, yc, a, t, ry], pali) => { const w = largo(parola, a); k.oggetto({ x, z, ry, rit: 0.45 }, () => { if (pali !== false) for (const l of [-1, 1]) { k.box(0.26, yc, 0.26, { x: l * (w / 2 - 0.5), z: -0.26, t: 'nero' }); k.box(0.08, yc - a / 2, 0.08, { x: l * (w / 2 - 0.5), z: -0.1, t: l > 0 ? 'tinta' : 'chiaro', luce: 1, linea: 0 }); }
        insegna(w, a, { y: yc - a / 2 - 0.12, t }); k.box(w + 0.6, 0.1, 0.1, { y: yc + a / 2 + 0.2, z: 0.12, t: t === 'tinta' ? 'chiaro' : 'tinta', luce: 1, linea: 0 }); k.box(w + 0.6, 0.1, 0.1, { y: yc - a / 2 - 0.3, z: 0.12, t: t === 'tinta' ? 'chiaro' : 'tinta', luce: 1, linea: 0 }); }); return w; };
      // il filo di luce: il ciglio in alto e i due spigoli davanti di un volume nero largo w, alto h, profondo d
      const filo = (w, h, d, o) => { o = o || {}; const p = { t: o.t || 'tinta', luce: 1, linea: 0 }, s = o.s || 0.09; k.gruppo({ x: o.x || 0, y: o.y || 0, z: o.z || 0 }, () => { k.box(w + s, s, s, Object.assign({ y: h, z: d / 2 }, p)); for (const l of [-1, 1]) k.box(s, s, d + s, Object.assign({ x: (l * w) / 2, y: h }, p)); if (o.dietro !== false) k.box(w + s, s, s, Object.assign({ y: h, z: -d / 2 }, p)); if (o.ritti !== false) for (const l of [-1, 1]) k.box(s, h, s, Object.assign({ x: (l * w) / 2, z: d / 2 }, p)); }); };
      // i riflessi: strisce spezzate a terra sotto le luci, che scendono verso chi guarda come su una strada bagnata
      const riflessi = (x, z, w, t, lunga) => { for (let i = 0; i < 4; i++) { const q = x + (i - 1.5) * (w / 4), l = (lunga || 3) * (0.5 + ((i * 7) % 5) * 0.14), g = 0.2 + (i % 3) * 0.3, a = w * 0.07; k.macchia([[q - a, z + g], [q + a, z + g], [q + a * 0.8, z + g + l], [q - a * 0.8, z + g + l]], { t, luce: 0.85, alta: 0.045 }); k.macchia([[q - a * 0.7, z + g + l + 0.35], [q + a * 0.7, z + g + l + 0.35], [q + a * 0.4, z + g + l * 1.5 + 0.35], [q - a * 0.4, z + g + l * 1.5 + 0.35]], { t, luce: 0.6, alta: 0.045 }); } };
      const righe = (z, t, n) => z.segni({ n: n || 30, t, lungo: 1.8, largo: 0.04, verso: AZ + 0.2, passo: 1.2 });
      // l'arredo di strada
      const tombino = (x, z) => k.gruppo({ x, z }, () => { k.prisma(8, 0.62, 0.62, 0.07, { t: 'scuro/nero', linea: 0.6 }); k.corona(0.68, 0.84, 0, PI * 2, { alta: 0.05, t: 'tinta', luce: 0.5 }); for (let i = -1; i <= 1; i++) k.box(0.9 - Math.abs(i) * 0.3, 0.02, 0.07, { y: 0.07, z: i * 0.26, t: 'nero', linea: 0 }); });
      const strisce = (x, z, ry, n, t) => k.gruppo({ x, z, ry }, () => { for (let i = 0; i < n; i++) k.macchia([[i * 0.9 - 0.28, -1.2], [i * 0.9 + 0.28, -1.2], [i * 0.9 + 0.28, 1.2], [i * 0.9 - 0.28, 1.2]], { t: t || 'carta', alta: 0.045 }); });
      const cassonetto = (o) => k.oggetto(o, () => { k.tronco(1.5, 0.8, 1.7, 1, 1, { y: 0.16, t: 'tinta/scuro' }); k.box(1.76, 0.12, 1.06, { y: 1.16, rx: -0.12, t: 'nero' }); for (const l of [-0.6, 0.6]) k.box(0.2, 0.16, 0.2, { x: l, t: 'nero', linea: 0 }); k.box(1, 0.1, 0.04, { y: 0.7, z: 0.47, t: 'carta', linea: 0 }); });
      const moto = (o) => k.oggetto(o, () => { for (const q of [-0.85, 0.85]) { k.prisma(8, 0.42, 0.42, 0.22, { x: q, y: 0.42, z: -0.11, rx: PI / 2, t: 'nero' }); k.prisma(8, 0.18, 0.18, 0.26, { x: q, y: 0.42, z: -0.13, rx: PI / 2, t: 'tinta', linea: 0, luce: 1 }); }
        k.sagoma([[-1, 0.5], [-0.3, 0.3], [0.5, 0.35], [1.05, 0.75], [0.8, 1.25], [0.2, 0.95], [-0.5, 1.05], [-1.2, 0.95]], 0.3, { t: 'carta/chiaro' }); k.sagoma([[0.6, 1.1], [0.95, 1.6], [0.8, 1.65], [0.45, 1.2]], 0.5, { t: 'nero' }); k.box(0.1, 0.16, 0.2, { x: 1.08, y: 0.9, t: 'carta', linea: 0, luce: 1 }); k.box(0.5, 0.07, 0.06, { x: -0.3, y: 0.3, z: 0.16, t: 'tinta', linea: 0, luce: 1 }); });
      const transenna = (o) => k.oggetto(o, () => { for (const l of [-0.9, 0.9]) k.box(0.1, 1, 0.5, { x: l, t: 'nero', linea: 0.6 }); k.box(2.1, 0.34, 0.08, { y: 0.6, t: 'carta' }); for (let i = 0; i < 3; i++) k.box(0.3, 0.34, 0.1, { x: (i - 1) * 0.7, y: 0.6, t: 'nero', linea: 0 }); k.box(0.16, 0.16, 0.16, { x: 0.9, y: 1, t: 'tinta', linea: 0, luce: 1 }); });
      const cavo = (pts) => k.tubo(pts.map(([x, z]) => [x, 0.07, z]), 0.07, { t: 'tinta/scuro', lati: 3, linea: 0.5 });

      /* 0 · il mercato: le bancarelle a tende rigate sotto tre insegne enormi (RAMEN, H24, APERTO), i fili di lanterne,
       * e a terra i loro riflessi */
      A.zona(0, (z) => {
        righe(z, 'tinta');
        dritto(() => {
          const banco = (o, t) => k.oggetto(o, () => { k.box(2.5, 1, 1.1, { t: 'nero' }); k.box(2.3, 0.1, 0.9, { y: 1, t: 'chiaro/tinta' }); k.box(2.3, 0.08, 0.06, { y: 0.5, z: 0.57, t: 'tinta', luce: 1, linea: 0 }); for (const l of [-1.2, 1.2]) k.box(0.1, 2.6, 0.1, { x: l, z: -0.5, t: 'nero', linea: 0 });
            k.gruppo({ y: 2.75, z: -0.6, rx: 0.42 }, () => { for (let i = 0; i < 5; i++) k.box(0.6, 0.1, 2.3, { x: (i - 2) * 0.6, z: 1, t: i % 2 ? 'carta/chiaro' : t || 'tinta/scuro' }); });
            k.prisma(7, 0.34, 0.28, 0.4, { x: -0.6, y: 1.1, t: 'nero' }); k.prisma(6, 0.2, 0.2, 0.3, { x: 0.5, y: 1.1, t: 'carta/chiaro' }); k.box(0.5, 0.5, 0.06, { x: 0.9, y: 1.9, z: -0.4, t: 'chiaro', luce: 1, linea: 0 }); });
          banco({ x: -5, z: -1.4, ry: 0.4 }); banco({ x: -1.2, z: -3.4, ry: 0.2 }, 'nero'); banco({ x: 2.2, z: -4.6, ry: 0.1 }); banco({ x: 6.2, z: -2.4, ry: -0.9 }, 'nero'); banco({ x: 6.6, z: 2.4, ry: -1.1 });
          SEGNI.filter((s) => s[0] === 0).forEach((s) => cartello(s));
          // la scodella che fuma, accanto a RAMEN
          k.gruppo({ x: -5.9, y: 8.2, z: -4.5 }, () => { k.box(2.1, 2.1, 0.2, { t: 'nero' }); k.box(1.86, 1.86, 0.1, { y: 0.12, z: 0.1, t: 'tinta', luce: 1, linea: 0 }); k.sagoma([[-0.7, 1], [0.7, 1], [0.45, 0.4], [-0.45, 0.4]], 0.06, { z: 0.17, t: 'nero', linea: 0 }); for (const l of [-0.3, 0.1, 0.5]) k.box(0.07, 0.5, 0.06, { x: l, y: 1.2, z: 0.17, rz: 0.2, t: 'nero', linea: 0 }); });
          // i fili di lanterne che scendono verso il davanti
          [[[-4.2, 10.4, -4.8], [-2, 5, 0], [-5.4, 3.2, 4.4]], [[6.4, 7.8, -7.6], [7.6, 4.8, -3], [7.4, 3.2, 5]]].forEach((f, n) => { const pts = []; for (let i = 0; i <= 8; i++) { const e = i / 8, u = 1 - e, p = [0, 1, 2].map((c) => u * u * f[0][c] + 2 * u * e * f[1][c] + e * e * f[2][c]); pts.push(p); if (i && i < 8) { k.prisma(6, 0.24, 0.3, 0.5, { x: p[0], y: p[1] - 0.62, z: p[2], t: (i + n) % 2 ? 'carta' : 'tinta', luce: 1 }); k.box(0.3, 0.07, 0.3, { x: p[0], y: p[1] - 0.14, z: p[2], t: 'nero', linea: 0 }); } } k.tubo(pts, 0.035, { t: 'nero', lati: 3, linea: 0.5 }); k.box(0.14, pts[8][1], 0.14, { x: pts[8][0], z: pts[8][2], t: 'nero' }); });
          // a terra: i riflessi delle insegne, le pozze, il tombino, le moto e la transenna
          riflessi(-1.6, -2, 5.4, 'carta', 2.6); riflessi(4.8, -5.4, 3.6, 'tinta', 2.4); riflessi(5.3, 1, 4.4, 'chiaro', 2.2);
          k.chiazza(1.5, { x: 3.2, z: 9.2, t: 'tinta', lunga: 1.6, alta: 0.06, luce: 0.5 }); k.chiazza(0.9, { x: -2.6, z: 7.4, t: 'chiaro', lunga: 1.4, alta: 0.06, luce: 0.5 });
          tombino(-3.4, 2.4); moto({ x: -4.6, z: 4.6, ry: 0.5 }); moto({ x: -5.2, z: 6, ry: 0.35 }); transenna({ x: 4.2, z: 9.6, ry: -0.5 }); cavo([[-1.2, -2.6], [-2.4, -0.6], [-3.2, 0.4], [-3.4, 2.2]]);
          [[4.6, 6.4], [0.4, 11], [-1.6, -1.2]].forEach(([x, y], i) => (i % 2 ? k.cassa(0.8, { x, z: y, ry: i, t: 'tinta/nero' }) : k.barile(0.36, { x, z: y, t: 'tinta/nero' })));
        });
      });

      /* 1 · il megablocco: tre corpi di finestre, ognuno acceso col suo disegno (a fasce, a diagonali, a colonne), le vetrine
       * al piano terra, i cigli al neon, e in cima il cartellone dell'occhio con la sua incastellatura dietro */
      A.zona(1, (z) => {
        righe(z, 'scuro', 20);
        dritto(() => k.oggetto({ x: BLOCCO[0], z: BLOCCO[1], ry: BLOCCO[2], rit: 0.15 }, () => {
          const pezzi = [[-6.4, 6.2, 6.6, 3.2, 0], [0.1, 6.8, 11.4, 3.8, 0.3], [6.5, 6, 15.4, 3.4, -0.2]];
          const disegni = [(i, j, nx, ny, r) => (j % 3 === 1 ? 0 : r < 0.16 ? 1 : 2), (i, j, nx, ny, r) => ((i + j) % 6 < 2 ? 1 : r < 0.3 ? 0 : 2), (i, j, nx, ny, r) => (j > ny - 6 && j < ny - 1 && i > nx / 2 ? 0 : i % 4 === 1 ? (j % 5 ? 0 : 2) : r < 0.32 ? (r < 0.1 ? 1 : 0) : 2)];
          pezzi.forEach(([x, w, h, d, dz], i) => k.gruppo({ x, z: dz }, () => { k.box(w, h, d, { t: i === 1 ? 'nero' : 'scuro/nero' }); const nx = Math.round(w * 2), ny = Math.round((h - 2) / 0.62);
            k.gruppo({ z: d / 2 + 0.03 }, () => { vetri(w * 0.92, h - 2, nx, ny, { y: 1.5, disegno: disegni[i], spente: i === 1 ? 'scuro' : 'nero' }); k.box(w * 0.9, 0.9, 0.06, { y: 0.24, t: i === 1 ? 'carta' : 'chiaro', luce: 1, linea: 0 }); for (let q = 0; q < 5; q++) k.box(0.12, 0.9, 0.08, { x: (q - 2) * w * 0.2, y: 0.24, t: 'nero', linea: 0 }); });
            k.gruppo({ z: -d / 2 - 0.03, ry: PI }, () => vetri(w * 0.9, h - 1.4, Math.round(w * 1.2), Math.round((h - 1.4) / 0.9), { y: 0.9, accese: 0.4, spente: i === 1 ? 'scuro' : 'nero' }));
            for (let q = 3.4; q < h - 1; q += 3.3) k.box(w + 0.3, 0.16, d + 0.3, { y: q, t: i === 1 ? 'tinta/scuro' : 'nero' }); k.box(w + 0.2, 0.3, d + 0.2, { y: h, t: 'nero' }); filo(w + 0.2, h + 0.3, d + 0.2, { t: i === 1 ? 'chiaro' : 'tinta', s: 0.12 }); }));
          // il fianco di destra, i serbatoi, le antenne
          k.gruppo({ x: 9.53, ry: PI / 2, z: -0.2 }, () => vetri(3, 13.6, 5, 20, { y: 0.9, disegno: (i, j, nx, ny, r) => (i === 2 ? 0 : r < 0.3 ? 1 : 2) })); k.gruppo({ x: -9.53, ry: -PI / 2, z: 0 }, () => vetri(2.8, 5, 4, 6, { y: 0.9, accese: 0.5, spente: 'nero' })); k.gruppo({ x: -3.33, ry: -PI / 2, z: 0.3 }, () => vetri(3.4, 3.8, 5, 4, { y: 7, accese: 0.7 })); k.gruppo({ x: 3.47, ry: -PI / 2, z: -0.2 }, () => vetri(3, 3.2, 4, 4, { y: 11.8, accese: 0.7 }));
          k.prisma(8, 0.9, 0.9, 1.6, { x: -7.6, y: 6.9, t: 'tinta/nero' }); k.prisma(8, 0.9, 0, 0.7, { x: -7.6, y: 8.5, t: 'nero' }); k.box(1.6, 0.9, 1.2, { x: -4.9, y: 6.9, t: 'nero' }); k.box(1.3, 0.1, 0.06, { x: -4.9, y: 7.4, z: 0.62, t: 'carta', luce: 1, linea: 0 });
          k.tubo([[8, 15.7, 0], [8, 19.4, 0]], 0.07, { t: 'nero', lati: 4 }); k.box(1.6, 0.08, 0.08, { x: 8, y: 18, t: 'nero', linea: 0 }); k.box(1, 0.08, 0.08, { x: 8, y: 18.7, t: 'nero', linea: 0 }); k.box(0.2, 0.2, 0.2, { x: 8, y: 19.4, t: 'carta', luce: 1, linea: 0 });
          k.box(0.5, 4.4, 0.5, { x: -3.1, y: 1, z: 1.9, t: 'tinta/scuro' }); k.box(1.9, 8.6, 0.3, { x: 4.6, y: 5.6, z: 1.8, t: 'nero' }); k.box(1.6, 8.3, 0.1, { x: 4.6, y: 5.75, z: 1.96, t: 'tinta', luce: 1, linea: 0 });
          // il cartellone: un occhio enorme a sagoma (l'iride si muove: è in vivo); dietro, l'incastellatura
          k.gruppo({ x: -0.4, y: 11.7, z: 0.6, ry: 0.42 }, () => { for (const l of [-2.6, 2.6]) { k.box(0.3, 2, 0.3, { x: l, t: 'nero' }); k.tubo([[l, 0.1, -2], [l, 5.8, -0.3]], 0.1, { t: 'scuro/nero', lati: 4 }); k.box(0.5, 0.3, 2.3, { x: l, z: -1, t: 'nero' }); }
            k.box(8.6, 5.4, 0.4, { y: 1.9, t: 'nero' }); k.box(8.1, 4.9, 0.12, { y: 2.15, z: 0.2, t: 'carta', luce: 1, linea: 0 }); filo(8.6, 5.4, 0.4, { y: 1.9, t: 'tinta', ritti: false, s: 0.12 });
            for (const y of [2.7, 4.6, 6.5]) k.box(8.2, 0.18, 0.2, { y, z: -0.3, t: 'tinta/scuro' }); for (const l of [-1, 1]) k.box(9.4, 0.16, 0.12, { y: 4.5, z: -0.36, rz: l * 0.52, t: 'scuro/nero' }); for (let i = 0; i < 4; i++) k.box(0.22, 0.22, 0.1, { x: (i - 1.5) * 2.2, y: 6.9, z: -0.26, t: 'carta', luce: 1, linea: 0 });
            k.gruppo({ y: 4.6, z: 0.3 }, () => { k.sagoma([[-3.6, 0], [-2, 1.25], [0, 1.75], [2, 1.25], [3.6, 0], [2, -1.25], [0, -1.75], [-2, -1.25]], 0.1, { t: 'nero', linea: 0 }); k.sagoma([[-2.9, 0], [-1.7, 0.85], [0, 1.25], [1.7, 0.85], [2.9, 0], [1.7, -0.85], [0, -1.25], [-1.7, -0.85]], 0.14, { t: 'carta', luce: 1, linea: 0 });
              for (let i = 0; i < 5; i++) k.sagoma([[-0.16, 0], [0.16, 0], [0.05, 0.75]], 0.08, { x: (i - 2) * 1.15, y: 1.75 - Math.abs(i - 2) * 0.42, rz: -(i - 2) * 0.3, t: 'nero', linea: 0 }); }); });
          riflessi(-6.4, 2, 5, 'chiaro', 2.4); riflessi(0.1, 2.6, 5.6, 'carta', 3); tombino(-1.6, 4.4);
        }));
        z.semina({ n: 6, passo: 1.8, se: (x, y) => { const a = x * C - y * S, b = x * S + y * C; return (a - BLOCCO[0]) * -0.51 + (b - BLOCCO[1]) * 0.86 > 3.2; } }, (x, y, i, r) => (i % 3 === 0 ? cassonetto({ x, z: y, ry: AZ + r.tra(-0.4, 0.4) }) : i % 3 === 1 ? k.oggetto({ x, z: y, ry: r() * 3 }, () => { k.box(1.2, 0.9, 0.8, { t: 'tinta/nero' }); k.box(0.8, 0.08, 0.06, { y: 0.5, z: 0.42, t: 'carta', luce: 1, linea: 0 }); }) : k.lampione(3.2, { x, z: y, ry: r() * 3 })));
      });

      /* 2 · la clinica: il braccio meccanico enorme piegato sopra la poltrona, la croce al neon sul tetto */
      A.zona(2, (z) => {
        righe(z, 'tinta', 26);
        dritto(() => {
          k.oggetto({ x: -5.2, z: -8.2, ry: 0.3, rit: 0.3 }, () => { k.box(7.4, 3.4, 3.6, { t: 'carta/chiaro' }); k.box(7.8, 0.3, 4, { y: 3.4, t: 'nero' }); filo(7.8, 0.3, 4, { y: 3.4, ritti: false }); k.box(1.3, 2.2, 0.1, { x: 1.9, z: 1.82, t: 'nero', linea: 0 }); k.box(1.5, 0.1, 0.1, { x: 1.9, y: 2.3, z: 1.84, t: 'tinta', luce: 1, linea: 0 }); k.gruppo({ x: -1.2, z: 1.83 }, () => vetri(4, 1.3, 4, 1, { y: 1.3, larga: 0.82, alta: 0.9, accese: 1 }));
            k.gruppo({ ry: PI, z: -1.83 }, () => vetri(6.4, 1.2, 5, 1, { y: 1.5, larga: 0.7, alta: 0.8, accese: 0.7 }));
            k.box(0.26, 3.6, 0.26, { x: -2.2, y: 3.7, t: 'nero' }); k.sagoma([[-0.55, -1.7], [0.55, -1.7], [0.55, -0.55], [1.7, -0.55], [1.7, 0.55], [0.55, 0.55], [0.55, 1.7], [-0.55, 1.7], [-0.55, 0.55], [-1.7, 0.55], [-1.7, -0.55], [-0.55, -0.55]], 0.36, { x: -2.2, y: 8.6, z: 0.2, t: 'tinta', luce: 1 }); k.sagoma([[-2, -2], [2, -2], [2, 2], [-2, 2]], 0.2, { x: -2.2, y: 8.6, t: 'nero' }); k.gruppo({ x: -2.2, y: 6.6, z: -0.1 }, () => filo(4, 4, 0.2, { ritti: false, t: 'chiaro' })); });
          // la pedana, la poltrona, il braccio
          k.oggetto({ x: -3.4, z: -3.4, rit: 0.35 }, () => { k.prisma(8, 2.6, 2.8, 0.4, { t: 'chiaro/tinta' }); k.corona(1.9, 2.3, 0, PI * 2, { alta: 0.44, t: 'nero' }); k.corona(2.9, 3.1, 0, PI * 2, { alta: 0.05, t: 'tinta', luce: 1 });
            k.gruppo({ y: 0.4, ry: 0.35 }, () => { k.prisma(6, 0.5, 0.7, 0.6, { t: 'nero' }); k.sagoma([[-1.9, 1.5], [-1.5, 0.7], [-0.2, 0.6], [0.5, 0.9], [1.7, 2.3], [1.5, 2.6], [0.3, 1.3], [-0.3, 1.1], [-1.4, 1.2], [-1.7, 1.7]], 1.1, { t: 'carta/chiaro' }); k.box(0.6, 0.3, 1.3, { x: 1.65, y: 2.3, t: 'tinta/nero' }); }); });
          k.oggetto({ x: -9, z: -3.6, rit: 0.4 }, () => { k.prisma(8, 1.5, 1.2, 1.5, { t: 'nero' }); k.prisma(8, 1.54, 1.54, 0.1, { y: 0.5, t: 'tinta', luce: 1, linea: 0 }); k.prisma(8, 1, 1, 0.5, { y: 1.5, t: 'tinta/scuro' });
            k.tubo([[0, 2, 0], [0.6, 6, 0.2], [1.6, 9.6, 0.5]], [0.62, 0.56, 0.5], { t: 'carta/chiaro', lati: 6 }); k.sfera(0.85, { x: 1.6, y: 9.6, z: 0.5, dett: 0, t: 'nero' });
            k.tubo([[1.6, 9.6, 0.5], [4.4, 9.9, 0.6], [6.4, 8.4, 0.5]], [0.46, 0.42, 0.38], { t: 'chiaro/tinta', lati: 6 }); k.sfera(0.62, { x: 6.4, y: 8.4, z: 0.5, dett: 0, t: 'nero' });
            k.tubo([[6.4, 8.4, 0.5], [6.2, 5.6, 0.4]], [0.32, 0.3], { t: 'carta/chiaro', lati: 6 }); k.prisma(6, 0.6, 0.4, 0.5, { x: 6.2, y: 5.1, z: 0.4, t: 'nero' }); k.box(0.3, 0.3, 0.3, { x: 6.2, y: 4.7, z: 0.4, t: 'carta', luce: 1, linea: 0 });
            for (let i = 0; i < 3; i++) k.gruppo({ x: 6.2, y: 5.1, z: 0.4, ry: (i / 3) * PI * 2 }, () => k.sagoma([[0.3, 0], [0.9, -0.5], [0.75, -1.3], [0.3, -1.9], [0.5, -1.2], [0.5, -0.6], [0.2, -0.3]], 0.14, { t: 'carta/chiaro' })); k.tubo([[6.2, 5.1, 0.4], [6.2, 3.5, 0.4]], [0.07, 0.01], { t: 'nero', lati: 4 });
            k.tubo([[0.4, 2.4, 0.6], [1.6, 5, 1.2], [1.9, 8.6, 0.9]], 0.09, { t: 'tinta', lati: 4, luce: 1, linea: 0 }); k.tubo([[2, 9.2, 0.9], [4, 8.2, 1.2], [6, 8, 0.9]], 0.07, { t: 'tinta', lati: 4, luce: 1, linea: 0 }); });
          // carrelli con gli schermi, le strisce davanti alla porta, il riflesso della croce
          [[1.6, -5.4], [3.4, -8], [-11, -7]].forEach(([x, y], i) => k.oggetto({ x, z: y, ry: 0.3 - i * 0.3 }, () => { k.box(0.16, 1.9, 0.16, { t: 'nero' }); k.box(1.5, 1, 0.14, { y: 1.5, t: 'nero' }); k.box(1.3, 0.8, 0.06, { y: 1.6, z: 0.08, t: i % 2 ? 'tinta' : 'chiaro', luce: 1, linea: 0 }); k.box(0.9, 0.12, 0.6, { t: 'nero' }); }));
          strisce(-4.6, -4.9, 0.3 + PI / 2, 3, 'carta'); riflessi(-7.2, -5.6, 3, 'tinta', 2.6); moto({ x: 2.6, z: -2.2, ry: -0.4 }); tombino(0.6, -2.6); cavo([[-8.2, -2.6], [-6.6, -1.4], [-5, -1.8], [-4.2, -2.6]]);
        });
      });

      /* 3 · il club: l'ingresso è una testa col visore acceso e le cuciture al neon; la piazza è la pista a scacchi che si accende */
      A.zona(3, (z) => {
        righe(z, 'tinta', 22);
        // la pista: piastrelle a scacchi dentro la piazza, sotto i piedi di chi balla
        { const [px, py, pr] = z.piazza; k.gruppo({ x: px, z: py, ry: AZ }, () => { for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { if (Math.hypot(i, j) > 3.3) continue; const a = 0.4; k.macchia([[i * 0.92 - a, j * 0.92 - a], [i * 0.92 + a, j * 0.92 - a], [i * 0.92 + a, j * 0.92 + a], [i * 0.92 - a, j * 0.92 + a]], { t: (i + j) % 2 ? 'tinta' : (i * 3 + j) % 4 ? 'scuro' : 'chiaro', luce: (i + j) % 2 ? 0.75 : (i * 3 + j) % 4 ? 0 : 1, alta: 0.04 }); } }); }
        dritto(() => k.oggetto({ x: CLUB[0], z: CLUB[1], ry: CLUB[2], rit: 0.3 }, () => {
          // la testa: collo, mascella, cranio a otto facce; il visore è una fascia accesa che gira attorno
          const F = PI / 8, prof = [[3.1, 0], [3.5, 2.2], [4.3, 3.1], [4.3, 5.9], [3.5, 7.6], [1.9, 8.7], [0, 9]]; k.tornito(prof, 8, { ry: F, t: 'scuro/nero' });
          k.prisma(8, 4.75, 4.75, 2, { y: 3.5, fase: F, t: 'tinta', luce: 1 }); for (const y of [3.3, 5.5]) k.prisma(8, 4.95, 4.95, 0.3, { y, fase: F, t: 'nero' });
          for (let i = 0; i < 3; i++) k.prisma(8, 4.8, 4.8, 0.07, { y: 3.95 + i * 0.5, fase: F, t: 'nero', linea: 0 });
          for (const a of [F, -F, 3 * F, -3 * F]) { k.tubo(prof.slice(0, 3).map(([r, y]) => [sin(a) * (r + 0.06), y, cos(a) * (r + 0.06)]), 0.08, { t: 'chiaro', luce: 1, lati: 3, linea: 0 }); k.tubo(prof.slice(3, 6).map(([r, y]) => [sin(a) * (r + 0.06), y, cos(a) * (r + 0.06)]), 0.08, { t: 'tinta', luce: 1, lati: 3, linea: 0 }); }
          k.box(10.2, 3, 5, { y: 3.1, z: -2.9, t: 'nero' }); filo(10.2, 3, 5, { y: 3.1, z: -2.9, ritti: false }); k.gruppo({ y: 3.1, z: -5.43, ry: PI }, () => vetri(9, 2.2, 7, 2, { y: 0.4, accese: 0.5, spente: 'scuro' })); k.box(10.2, 3.1, 5, { z: -2.9, t: 'scuro/nero' });
          k.sagoma([[-0.5, 0], [0.5, 0], [0.3, 2.6], [-0.3, 3.4]], 6.4, { y: 6.6, ry: -PI / 2, z: -0.4, t: 'nero' }); k.sagoma([[-0.12, 0], [0.12, 0], [0.1, 3], [-0.1, 3.7]], 6.2, { y: 6.6, ry: -PI / 2, z: -0.4, t: 'tinta', luce: 1, linea: 0 });
          for (const l of [-1, 1]) { k.prisma(6, 0.9, 0.9, 0.7, { x: l * 4.6, y: 3.9, z: 0.3, rz: l * PI / 2, t: 'nero' }); k.box(1.6, 5, 1.6, { x: l * 6.6, z: 2.6, t: 'nero' }); filo(1.6, 5, 1.6, { x: l * 6.6, z: 2.6, t: l > 0 ? 'chiaro' : 'tinta' }); for (let i = 0; i < 3; i++) { k.prisma(8, 0.5, 0.5, 0.1, { x: l * 6.6, y: 0.8 + i * 1.5, z: 3.42, rx: PI / 2, t: i % 2 ? 'tinta' : 'chiaro', linea: 0, luce: 0.8 }); k.prisma(8, 0.2, 0.2, 0.12, { x: l * 6.6, y: 0.8 + i * 1.5, z: 3.44, rx: PI / 2, t: 'nero', linea: 0 }); } }
          // la bocca e la rampa
          k.sagoma([[-1.5, 0], [1.5, 0], [1.5, 1.6], [1, 2.3], [-1, 2.3], [-1.5, 1.6]], 0.5, { y: 0.7, z: 3.5, t: 'nero' }); k.box(2.3, 1.7, 0.08, { y: 0.7, z: 3.76, t: 'carta', luce: 1, linea: 0 }); k.sagoma([[-0.4, 0], [0.4, 0], [0.4, 1.1], [0, 1.4], [-0.4, 1.1]], 0.1, { y: 0.7, z: 3.8, t: 'nero', linea: 0 });
          k.box(4.4, 0.7, 1.6, { z: 4, t: 'tinta/scuro' }); k.cuneo(3.4, 0.7, 3.4, { z: 6.5, ry: PI, t: 'tinta/scuro' }); for (const l of [-1, 1]) for (let i = 0; i < 3; i++) k.box(0.14, 1, 0.14, { x: l * 2.2, y: 0, z: 5.2 + i * 1.3, t: 'carta', luce: 1 });
        }));
        dritto(() => { cartello(SEGNI[3]); transenna({ x: -6.4, z: 3, ry: 0.5 }); transenna({ x: -8.4, z: 1.8, ry: 0.6 }); moto({ x: 6.4, z: 2.2, ry: 2.6 }); moto({ x: 7.6, z: 3.2, ry: 2.5 }); tombino(-4, 5.4); riflessi(-1.2, 2.6, 6, 'tinta', 2.4); });
        z.semina({ n: 4, passo: 2, evita: [[...W(CLUB[0], CLUB[1] + 1.5), 8.4]] }, (x, y, i, r) => k.lampione(3.4, { x, z: y, ry: r() * 6 }));
      });

      /* 4 · l'officina: il mech smontato appeso al carroponte dentro la sua piazzola di luce, la testa a terra che guarda la piazza */
      A.zona(4, (z) => {
        righe(z, 'scuro', 34);
        dritto(() => { for (let i = 0; i < 9; i++) k.macchia([[-2 + i * 1.3, -2.4], [-1.4 + i * 1.3, -2.4], [-2.2 + i * 1.3, -3.4], [-2.8 + i * 1.3, -3.4]].map(([x, y]) => [x, y + 5.6 - x * 0.12]), { t: i % 2 ? 'tinta' : 'carta', alta: 0.06, luce: i % 2 ? 0.6 : 0.9 }); k.chiazza(1.6, { x: 6.4, z: 7.6, t: 'scuro', lunga: 1.5, alta: 0.055 }); k.chiazza(1.1, { x: -2, z: 9.6, t: 'scuro', alta: 0.055 });
          // il pavimento: le frecce che stringono sulla piazza, gli stalli, la guida di luce lungo il bordo
          for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 + 0.3, c = cos(a), n = sin(a), q = (r, d) => [1.5 + c * r - n * d, 7.4 + n * r + c * d]; k.macchia([q(3.7, 0), q(4.7, 0.55), q(4.4, 0), q(4.7, -0.55)], { t: i % 2 ? 'tinta' : 'carta', luce: 0.9, alta: 0.05 }); }
          for (let i = 0; i < 4; i++) k.nastro([[-3.2 - i * 1.5, 7.6], [-3.2 - i * 1.5, 10.4]], 0.12, { t: 'carta', luce: 0.8, alta: 0.05 }); k.nastro([[-8, 10.6], [-3, 10.6], [-1.6, 12.2], [5.4, 12.2], [7, 11], [11, 11]], 0.14, { t: 'tinta', luce: 1, alta: 0.05 }); k.nastro([[-7.4, 11.3], [-3.4, 11.3], [-2, 12.9], [5.8, 12.9]], 0.07, { t: 'chiaro', luce: 1, alta: 0.05 }); });
        dritto(() => {
          k.oggetto({ x: 3.4, z: -0.4, ry: -0.15, s: 1.3, rit: 0.3 }, () => {
            k.nastro([[-5, -2.2], [5, -2.2], [5, 1.6], [-5, 1.6], [-5, -2.2]], 0.14, { t: 'tinta', luce: 1, alta: 0.05 });
            for (const l of [-1, 1]) { k.tubo([[l * 4.4, 0, 1.2], [l * 4, 7, 0]], 0.22, { t: 'nero', lati: 4 }); k.tubo([[l * 4.4, 0, -1.2], [l * 4, 7, 0]], 0.22, { t: 'nero', lati: 4 }); k.tubo([[l * 4.4 + l * 0.2, 0.2, 1.36], [l * 4 + l * 0.2, 6.8, 0.16]], 0.06, { t: 'tinta', luce: 1, lati: 3, linea: 0 }); k.box(0.5, 0.5, 0.2, { x: l * 4.1, y: 5.4, z: 0.5, t: 'carta', luce: 1 }); }
            k.box(9.4, 0.6, 0.7, { y: 6.9, t: 'tinta/scuro' }); for (let i = 0; i < 7; i++) k.box(0.5, 0.62, 0.72, { x: (i - 3) * 1.3, y: 6.9, t: i % 2 ? 'nero' : 'carta', linea: 0 }); k.box(9.4, 0.08, 0.08, { y: 6.8, z: 0.4, t: 'chiaro', luce: 1, linea: 0 });
            k.box(0.9, 0.7, 0.9, { x: 0.3, y: 6.3, t: 'nero' }); k.tubo([[0.3, 6.3, 0], [0.3, 5.3, 0]], 0.06, { t: 'nero', lati: 4 });
            // il busto appeso, senza testa
            k.gruppo({ x: 0.3, y: 2.9, rz: 0.08 }, () => { k.tronco(2.2, 1.6, 3.6, 2.2, 2.4, { t: 'tinta/scuro' }); k.tronco(1.6, 0.3, 2.4, 0.3, 1.3, { y: 0.7, z: 1.02, t: 'carta/chiaro' }); k.prisma(8, 0.34, 0.34, 0.1, { y: 1.3, z: 1.2, rx: PI / 2, t: 'tinta', luce: 1, linea: 0 }); k.prisma(6, 0.6, 0.5, 0.4, { y: 2.4, t: 'nero' }); k.box(1.7, 0.7, 1.3, { y: -0.7, t: 'nero' }); k.box(1.76, 0.08, 1.36, { y: -0.4, t: 'tinta', luce: 1, linea: 0 });
              for (let i = 0; i < 3; i++) k.tubo([[(i - 1) * 0.25, 2.8, 0.2], [(i - 1) * 0.6, 3.3, 0.5], [(i - 1) * 0.9, 2.5 - i * 0.3, 0.9]], 0.06, { t: i === 1 ? 'tinta' : 'nero', lati: 3, luce: i === 1 ? 1 : 0 });
              for (const l of [-1, 1]) { k.prisma(6, 0.9, 0.7, 1, { x: l * 2.2, y: 1.5, rz: -l * 0.5, t: 'nero' }); k.prisma(6, 0.95, 0.95, 0.09, { x: l * 2.2, y: 1.5, rz: -l * 0.5, t: 'chiaro', luce: 1, linea: 0 }); }
              k.tubo([[-2.5, 1.5, 0], [-3, -0.4, 0.2]], 0.42, { t: 'tinta/scuro', lati: 6 }); k.box(0.9, 1.7, 0.9, { x: -3.1, y: -2.1, z: 0.2, rz: -0.1, t: 'carta/chiaro' }); for (let i = 0; i < 3; i++) k.cono(0.16, 0.7, { x: -3.2 + (i - 1) * 0.3, y: -2.1, z: 0.2, rx: PI, lati: 4, t: 'nero' }); });
            // le gambe, in piedi da sole
            for (const l of [-1, 1]) k.gruppo({ x: 0.3 + l * 1, z: 0.1, ry: l * 0.2 }, () => { k.cuneo(1, 0.6, 1.8, { z: 0.3, ry: PI, t: 'nero' }); k.box(1.04, 0.08, 0.06, { y: 0.14, z: 1.2, t: 'tinta', luce: 1, linea: 0 }); k.tronco(0.7, 0.7, 0.9, 0.9, 1.3, { y: 0.4, t: 'carta/chiaro' }); k.prisma(6, 0.5, 0.5, 0.4, { y: 1.6, t: 'nero' }); });
          });
          // il braccio staccato sul banco, la testa a terra
          k.oggetto({ x: 8.6, z: 4.6, ry: -0.7 }, () => { k.box(3.4, 0.9, 1.4, { t: 'nero' }); filo(3.4, 0.9, 1.4, { ritti: false, t: 'chiaro' }); k.tubo([[-1.3, 1.3, 0], [0.2, 1.3, 0]], 0.4, { t: 'tinta/scuro', lati: 6 }); k.box(1.5, 0.8, 0.8, { x: 0.9, y: 0.9, t: 'carta/chiaro' }); });
          k.oggetto({ x: 7.6, z: 8.4, ry: -0.3, rz: -0.3, rx: 0.1, s: 1.8 }, () => { k.tronco(2.2, 2.2, 2.7, 2.5, 2, { y: 0.1, t: 'tinta/scuro' }); k.tronco(2.7, 2.5, 1.6, 1.5, 0.7, { y: 2.1, t: 'nero' }); k.box(2.9, 0.9, 0.5, { y: 1, z: 1.05, t: 'nero' }); k.box(2.3, 0.5, 0.2, { y: 1.2, z: 1.26, t: 'carta', luce: 1, linea: 0 }); k.sagoma([[0, 0], [0.5, 0], [0.1, 1.6]], 0.14, { x: 1.2, y: 2.3, t: 'nero' }); k.box(0.1, 0.1, 0.1, { x: 1.3, y: 3.86, t: 'carta', luce: 1, linea: 0 }); for (let i = 0; i < 3; i++) k.tubo([[(i - 1) * 0.4, 0.1, 0], [(i - 1) * 0.8, -0.2, -0.6], [(i - 1) * 1.2, -0.1, -1.4 - i * 0.3]], 0.08, { t: i === 1 ? 'tinta' : 'nero', lati: 3 }); });
          // il box con la saracinesca e l'insegna, le gomme, i cassonetti, le moto in fila
          k.oggetto({ x: BOX[0], z: BOX[1], ry: BOX[2] }, () => { k.box(4.6, 3.2, 2.4, { t: 'scuro/nero' }); k.box(5, 0.3, 2.8, { y: 3.2, t: 'nero' }); filo(5, 0.3, 2.8, { y: 3.2, ritti: false }); for (let i = 0; i < 5; i++) k.box(3.4, 0.3, 0.08, { y: 0.9 + i * 0.4, z: 1.22, t: i % 2 ? 'nero' : 'chiaro', linea: 0, luce: i % 2 ? 0 : 0.5 }); });
          cartello([4, 'OFFICINA', BOX[0], BOX[1], 4.5, 1.15, 'tinta', BOX[2]], false);
          [[-4.4, 3.4], [-5.2, 4.6], [-3.6, 11]].forEach(([x, y], i) => k.oggetto({ x, z: y }, () => { for (let j = 0; j < 3 - i; j++) { k.anello(0.5, 0.22, { rx: PI / 2, y: 0.22 + j * 0.44, lati: 5, giri: 8, t: 'nero' }); k.prisma(8, 0.3, 0.3, 0.05, { y: 0.44 + j * 0.44, t: j === 2 - i ? 'tinta' : 'scuro', linea: 0, luce: j === 2 - i ? 0.6 : 0 }); } }));
          cassonetto({ x: -8.4, z: 2.2, ry: 0.5 }); cassonetto({ x: -6.6, z: 6.6, ry: 0.2 }); moto({ x: -1.6, z: 1.4, ry: 0.5 }); moto({ x: -2.6, z: 2.2, ry: 0.45 }); tombino(4.4, 11.4); transenna({ x: 10.4, z: 1, ry: -0.9 }); cavo([[7.4, 3.8], [6, 2.6], [5.2, 1.4], [4.6, 0.4]]); cavo([[6.8, 6.4], [5, 5], [4.2, 2.4]]);
        });
      });

      /* 5 · il nodo dati: monoliti neri piantati storti con le loro righe di luce (anche dietro), il circuito a terra che porta
       * alla piazza e l'anello dove girano gli impulsi */
      A.zona(5, (z) => {
        dritto(() => {
          const P = [[-5.6, -0.6, 4.6, 0.1], [-3, -2.2, 7, -0.06], [0.2, -3.6, 5.4, 0.05], [3.2, -4.4, 8.2, -0.04], [5.8, -3, 4.2, 0.09], [7.4, -0.2, 2.8, -0.1], [-6.4, 3.4, 1.8, 0.14], [8.4, 6.6, 1.5, -0.12]];
          P.forEach(([x, y, h, rz], i) => { k.oggetto({ x, z: y, rz, ry: (i % 3 - 1) * 0.16, rit: 0.3 + i * 0.04 }, () => { const w = 1.5 + (i % 2) * 0.4; k.box(w, h, 1.1, { t: 'nero' }); k.cuneo(w, 0.7, 1.1, { y: h, t: 'nero' }); for (let j = 0; j < 3; j++) k.box(0.09, h * (0.5 + j * 0.18), 0.06, { x: (j - 1) * w * 0.28, y: h * 0.12, z: 0.56, t: j % 2 ? 'tinta' : 'carta', luce: 1, linea: 0 }); k.box(w * 0.7, 0.12, 0.06, { y: h * 0.86, z: 0.56, t: 'carta', luce: 1, linea: 0 });
              // il retro e i fianchi: due righe, la griglia di spie, lo spigolo acceso
              for (let j = 0; j < 2; j++) k.box(0.09, h * (0.7 - j * 0.3), 0.06, { x: (j - 0.5) * w * 0.5, y: h * 0.1, z: -0.56, t: j ? 'chiaro' : 'carta', luce: 1, linea: 0 }); for (let j = 0; j < 4; j++) k.box(0.16, 0.16, 0.06, { x: -w * 0.3 + (j % 2) * 0.3, y: h * 0.84 - Math.floor(j / 2) * 0.3, z: -0.56, t: 'carta', luce: 1, linea: 0 });
              for (const l of [-1, 1]) k.box(0.06, h * 0.94, 0.09, { x: l * (w / 2 + 0.01), y: h * 0.03, z: l * 0.3, t: l > 0 ? 'chiaro' : 'tinta', luce: 1, linea: 0 }); k.box(w + 0.1, 0.09, 0.09, { y: h, z: 0.55, t: 'chiaro', luce: 1, linea: 0 }); });
            // il circuito a terra: dal piede del monolite alla piazza, a gomito
            const q = NODO; k.nastro([[x, y + 0.7], [x, y + 1.6 + (i % 3) * 0.5], [q[0] + (x - q[0]) * 0.4, q[1] - 3.4 + (i % 2) * 0.6], [q[0] + (x - q[0]) * 0.3, q[1] - 2.2]], 0.16, { t: i % 2 ? 'carta' : 'nero', luce: i % 2, alta: 0.07 }); });
          k.corona(3.5, 3.72, 0, PI * 2, { x: NODO[0], z: NODO[1], t: 'chiaro', luce: 0.4, alta: 0.07 }); k.corona(4.5, 4.6, 0.4, PI * 1.5, { x: NODO[0], z: NODO[1], t: 'nero', alta: 0.07 });
          for (let i = 0; i < 5; i++) { k.box(0.7, 0.5, 0.5, { x: -1.5 + i * 0.4, z: 9.6 + i * 0.3, y: 0, ry: i, t: 'nero' }); k.box(0.4, 0.06, 0.06, { x: -1.5 + i * 0.4, z: 9.6 + i * 0.3, y: 0.5, ry: i, t: 'carta', luce: 1, linea: 0 }); }
          cavo([[-6.2, 4.4], [-4.6, 6], [-2.4, 7.4], [-1.4, 9.2]]); tombino(6.6, 2.6);
        });
      });

      /* 6 · la piazza della torre: la lama corporativa, nera, la più alta di tutte, con gli spigoli al neon; a terra le rotaie
       * di luce ad anello e le strisce pedonali */
      A.zona(6, (z) => {
        righe(z, 'tinta', 14);
        dritto(() => k.oggetto({ x: TORRE[0], z: TORRE[1], ry: -0.12, rit: 0.1 }, () => {
          k.tronco(6.4, 4.2, 5.4, 3.4, 0.8, { t: 'nero' }); filo(5.4, 0, 3.4, { y: 0.8, ritti: false }); k.scala(2.4, 0.8, 1.4, 3, { x: -1, z: 2.5, t: 'carta/chiaro' });
          const D = [[3, 0], [2.6, 9.4], [1.6, 9.9], [1.3, 16], [0.4, 22.4]], Sx = [[-2.9, 0], [-2.9, 5], [-2.3, 5.4], [-1.7, 13.2], [-0.7, 13.8], [0.4, 22.4]];
          k.sagoma([[-2.9, 0], [3, 0], [2.6, 9.4], [1.6, 9.9], [1.3, 16], [0.4, 22.4], [-0.7, 13.8], [-1.7, 13.2], [-2.3, 5.4], [-2.9, 5]], 2.8, { y: 0.8, t: 'nero' });
          // gli spigoli della lama: quattro tubi al neon che ne seguono il profilo, davanti e dietro
          for (const q of [-1.42, 1.42]) { k.tubo(D.map(([x, y]) => [x + 0.04, y + 0.8, q]), 0.08, { t: q > 0 ? 'tinta' : 'chiaro', luce: 1, lati: 3, linea: 0 }); k.tubo(Sx.map(([x, y]) => [x - 0.04, y + 0.8, q]), 0.08, { t: q > 0 ? 'chiaro' : 'tinta', luce: 1, lati: 3, linea: 0 }); }
          k.sagoma([[0.5, 0], [3.7, 0], [3.2, 7.6], [2, 17.6], [1.5, 8]], 1.1, { y: 0.8, z: 1.2, t: 'scuro/nero' }); k.sagoma([[-3.6, 0], [-1.4, 0], [-1.9, 7.2], [-3.1, 9.6]], 1.3, { y: 0.8, z: -0.4, t: 'scuro/nero' });
          // le linee di luce sulla lama, davanti e dietro
          k.sagoma([[0.1, 1], [0.44, 1], [0.34, 20.8], [0.24, 20.8]], 0.1, { y: 0.8, z: 1.42, t: 'tinta', luce: 1, linea: 0 });
          for (let i = 0; i < 16; i++) k.box(1.3 - i * 0.05, 0.16, 0.06, { x: -1.1 + (i % 2) * 0.2 + i * 0.03, y: 2 + i * 0.7, z: 1.42, t: i % 3 ? 'chiaro' : 'carta', luce: 1, linea: 0 });
          for (let i = 0; i < 9; i++) k.box(0.14, 0.5, 0.06, { x: 2.7 - i * 0.07, y: 1.6 + i * 0.8, z: 1.77, t: 'carta', luce: 1, linea: 0 });
          for (let i = 0; i < 14; i++) k.box(1.6 - i * 0.07, 0.16, 0.06, { x: 0.4 - (i % 2) * 0.3 - i * 0.02, y: 1.8 + i * 0.85, z: -1.42, t: i % 3 ? 'tinta' : 'carta', luce: 1, linea: 0 }); k.sagoma([[-0.2, 1], [0.1, 1], [0.3, 19.6], [0.2, 19.6]], 0.1, { y: 0.8, z: -1.42, t: 'chiaro', luce: 1, linea: 0 });
          k.box(1.6, 2, 0.08, { x: -1.3, y: 0.8, z: 1.42, t: 'carta', luce: 1, linea: 0 }); k.tubo([[0.3, 22.6, 0], [0.3, 25.4, 0]], 0.05, { t: 'nero', lati: 4 }); k.box(0.24, 0.24, 0.24, { x: 0.3, y: 25.3, t: 'carta', luce: 1, linea: 0 });
          // a terra: le rotaie ad anello (gli impulsi che ci girano sono in vivo) e i riflessi della lama
          k.corona(4.3, 4.42, 0, PI * 2, { t: 'nero', alta: 0.05 }); k.corona(5.1, 5.18, 0.3, PI * 1.6, { t: 'nero', alta: 0.05 }); riflessi(-0.6, 2.6, 4, 'carta', 2.2);
        }));
        dritto(() => { strisce(-5.6, 4.6, 0.5, 4, 'nero'); tombino(3.6, 3.2); transenna({ x: 5, z: 1.6, ry: -0.7 }); });
        z.semina({ n: 3, passo: 2.4, evita: [[...W(TORRE[0], TORRE[1]), 5.4]] }, (x, y) => k.lampione(3, { x, z: y, ry: AZ + 2 }));
      });
    },
    vivo(A) {
      const L = A.L, mondo = (i, a, b) => { const z = A.lastre[i], w = W(a, b); return [z.c[0] + w[0], z.y, z.c[1] + w[1]]; }, T6 = mondo(6, TORRE[0], TORRE[1]), tw = W(TORRE[0], TORRE[1]);
      const scr = (i, t, a, b, y, alta, tono, o) => { const w = W(a, b); return A.scritta(i, t, Object.assign({ x: w[0], y, z: w[1], ry: AZ, alta, tono }, o)); };
      // l'anello olografico attorno alla lama: tre lastre con le parole, le tacche, il filo
      const olo = A.mobile(6, { x: tw[0], y: 13.4, z: tw[1], bordo: 1, ombra: false }, (k) => { for (let i = 0; i < 12; i++) k.gruppo({ ry: (i / 12) * PI * 2 }, () => { if (i % 4 === 0) { k.box(4.6, 1.2, 0.1, { y: -0.6, z: 5.3, t: i % 8 ? 'carta' : 'chiaro', luce: 1, linea: 0 }); k.box(4.9, 0.1, 0.12, { y: 0.7, z: 5.3, t: 'tinta', luce: 1, linea: 0 }); } else if (i % 4 === 2) k.box(0.6, 1.9, 0.1, { z: 5.3, y: -0.4, t: 'tinta', luce: 1, linea: 0 }); else k.box(1.1, 0.3, 0.1, { z: 5.3, t: 'carta', luce: 1, linea: 0 }); }); k.anello(5.3, 0.09, { rx: PI / 2, lati: 3, giri: 20, t: 'carta', luce: 1, linea: 0 }); });
      ['ULTIMO', 'IN PIEDI', 'IN ONDA'].forEach((p, i) => { const a = (i / 3) * PI * 2, m = A.scritta(6, p, { alta: 0.8, tono: 'nero' }).mesh; olo.add(m); m.position.set(sin(a) * 5.38, 0, cos(a) * 5.38); m.rotation.set(0, a, 0); });
      const olo2 = A.mobile(6, { x: tw[0], y: 17.4, z: tw[1], bordo: 1, ombra: false }, (k) => { for (let i = 0; i < 9; i++) k.gruppo({ ry: (i / 9) * PI * 2 }, () => k.box(0.9, 0.22, 0.06, { z: 2.9, t: i % 2 ? 'tinta' : 'carta', luce: 1, linea: 0 })); });
      // le auto volanti: due corsie strette attorno alla lama, alte sopra le piazze; la scia è spezzata in tratti corti
      const auto = (r, n, verso) => (k) => { for (let i = 0; i < n; i++) k.gruppo({ ry: (i / n) * PI * 2 + (i % 3) * 0.12 }, () => k.gruppo({ z: r, ry: verso > 0 ? PI / 2 : -PI / 2, y: (i % 3) * 0.5, s: 1.3 }, () => { k.cuneo(0.8, 0.5, 2, { t: 'nero' }); k.box(0.7, 0.3, 0.9, { y: 0.02, z: -0.6, t: 'tinta/nero' }); k.box(0.6, 0.14, 0.1, { y: 0.16, z: -1.06, t: 'carta', luce: 1, linea: 0 }); k.box(0.5, 0.08, 0.1, { y: 0.1, z: 0.96, t: 'chiaro', luce: 1, linea: 0 }); for (const l of [-0.25, 0.25]) { k.box(0.1, 0.05, 0.7, { x: l, y: 0.2, z: -1.5, t: 'chiaro', luce: 1, linea: 0 }); k.box(0.08, 0.05, 0.4, { x: l, y: 0.2, z: -2.3, t: 'tinta', luce: 1, linea: 0 }); } })); };
      const fila1 = A.mobile(-1, { x: T6[0], y: T6[1] + 15.8, z: T6[2], rx: 0.08, ombra: false, bordo: 1.4 }, auto(8.6, 5, 1)), fila2 = A.mobile(-1, { x: T6[0], y: T6[1] + 20.4, z: T6[2], rx: -0.07, rz: 0.06, ombra: false, bordo: 1.4 }, auto(12, 6, -1));
      // l'iride dell'occhio: scorre dentro al cartellone e guarda la città
      const R1 = AZ + BLOCCO[2] + 0.42, z1 = A.lastre[1]; let e0 = gira([0, 4.6, 0.36], 0.42); e0 = gira([e0[0] - 0.4, e0[1] + 11.7, e0[2] + 0.6], BLOCCO[2]); e0 = gira([e0[0] + BLOCCO[0], e0[1], e0[2] + BLOCCO[1]], AZ);
      const iride = A.mobile(1, { x: e0[0], y: e0[1], z: e0[2], ry: R1, bordo: 1, ombra: false }, (k) => { k.prisma(12, 1.1, 1.1, 0.1, { rx: PI / 2, t: 'tinta', linea: 0 }); k.prisma(12, 0.86, 0.86, 0.1, { rx: PI / 2, z: 0.03, t: 'scuro', linea: 0 }); k.prisma(8, 0.5, 0.5, 0.1, { rx: PI / 2, z: 0.06, t: 'nero', linea: 0 }); k.box(0.28, 0.28, 0.06, { x: 0.36, y: 0.22, z: 0.2, t: 'carta', linea: 0, luce: 1 }); });
      const ix = z1.c[0] + e0[0], iy = z1.y + e0[1], iz = z1.c[1] + e0[2], idx = cos(R1), idz = -sin(R1);
      // gli impulsi: tratti di luce che corrono sulle rotaie ad anello, al nodo dati e ai piedi della lama
      const n5 = W(NODO[0], NODO[1]), impulsi5 = A.mobile(5, { x: n5[0], y: 0.02, z: n5[1], bordo: 1, ombra: false }, (k) => { for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2; k.corona(3.42, 3.8, a, a + 0.5, { t: 'carta', luce: 1, alta: 0.08 }); k.corona(3.5, 3.72, a + 0.6, a + 0.75, { t: 'carta', luce: 1, alta: 0.08 }); k.corona(4.44, 4.66, a + 1.1, a + 1.5, { t: 'carta', luce: 1, alta: 0.08 }); } });
      const impulsi6 = A.mobile(6, { x: tw[0], y: 0.02, z: tw[1], bordo: 1, ombra: false }, (k) => { for (let i = 0; i < 4; i++) { const a = (i / 4) * PI * 2; k.corona(4.2, 4.52, a, a + 0.4, { t: 'tinta', luce: 1, alta: 0.06 }); k.corona(4.28, 4.44, a + 0.5, a + 0.62, { t: 'tinta', luce: 1, alta: 0.06 }); } });
      // il pesce olografico: una carpa a fette di luce che di notte esce a nuotare attorno alla lama
      const koi = A.mobile(6, { x: tw[0], y: 23, z: tw[1], bordo: 1, ombra: false }, (k) => k.gruppo({ z: 8.6, s: 1.4 }, () => { const n = 12; for (let i = 0; i < n; i++) { const e = i / (n - 1), r = (0.25 + 1.45 * Math.pow(sin(Math.min(1, 0.16 + e * 1.05) * PI), 0.7)) * (0.55 + e * 0.5), P = []; for (let j = 0; j < 8; j++) { const a = (j / 8) * PI * 2; P.push([cos(a) * r * 0.62, sin(a) * r]); }
          k.sagoma(P, 0.14, { x: -3.6 + e * 7.4, ry: PI / 2, rx: 0, t: i % 3 ? 'carta' : 'chiaro', luce: 1, linea: 0.5 }); }
        k.sagoma([[-3.4, 0], [-6, 2], [-5.3, 0.1], [-6.2, -1.9]], 0.08, { t: 'carta', luce: 1, linea: 0.5 }); k.sagoma([[-0.6, 1.3], [1.4, 1.5], [0, 2.7], [-1.2, 2.3]], 0.08, { t: 'chiaro', luce: 1, linea: 0.5 }); for (const l of [-1, 1]) k.sagoma([[1.6, -0.6], [2.6, -0.9], [1.4, -2.2]], 0.08, { z: l * 0.7, rx: l * 0.7, t: 'chiaro', luce: 1, linea: 0.5 });
        k.sfera(0.26, { x: 3.2, y: 0.4, z: 0.74, dett: 0, t: 'nero', linea: 0 }); k.sfera(0.26, { x: 3.2, y: 0.4, z: -0.74, dett: 0, t: 'nero', linea: 0 }); }));
      // i fasci del club e i droni, accesi solo di notte
      const cl = mondo(3, CLUB[0], CLUB[1]), fasci = [-1, 1].map((l) => { const f = M.fascio(L, { da: [cl[0] + W(l * 4, 0)[0], cl[1] + 7.6, cl[2] + W(l * 4, 0)[1]], a: [cl[0], cl[1] + 40, cl[2]], r1: 0.4, r2: 3.4, tono: l > 0 ? 'chiaro' : 'carta', forza: 0, dietro: 0 }); A.gruppi[3].add(f.mesh); return f; });
      const droni = M.polvere(L, { tipo: 'lucciole', seme: 'droni', n: 46, grande: 0.34, area: [46, 12, 46], centro: [0, 21, 0], vel: [0.5, 0.1, -0.3], toni: ['carta', 'chiaro', 'carta'], quanta: 0 });
      // il fumo delle pentole, le scintille dell'officina, il vapore dei tombini
      const m0 = mondo(0, -1.6, -4.6), m4 = mondo(4, 2.4, -0.2);
      M.polvere(L, { tipo: 'bolle', seme: 'fumo', n: 26, grande: 0.5, area: [7, 4, 3], centro: [m0[0], m0[1] + 4.6, m0[2]], vel: [0.3, 1.2, 0.2], toni: ['carta', 'chiaro', 'carta'], dove: A.gruppi[0] });
      M.polvere(L, { tipo: 'brace', seme: 'scintille', n: 40, grande: 0.2, area: [3, 3.4, 3], centro: [m4[0], m4[1] + 2.4, m4[2]], vel: [0.8, -2.4, 0.6], toni: ['carta', 'chiaro', 'carta'], dove: A.gruppi[4] });
      [[0, -3.4, 2.4], [6, 3.6 + TORRE[0], 3.2 + TORRE[1]], [4, 4.4, 11.4]].forEach(([i, a, b], j) => { const p = mondo(i, a, b); M.polvere(L, { tipo: 'bolle', seme: 'vapore' + j, n: 9, grande: 0.42, area: [1, 2.6, 1], centro: [p[0], p[1] + 1.5, p[2]], vel: [0.1, 0.9, 0.1], toni: ['carta', 'chiaro', 'carta'], dove: A.gruppi[i] }); });
      // le parole: nere sulle lastre accese, si leggono di giorno e di notte
      { const r = BLOCCO[2], a = BLOCCO[0] + 4.6 * cos(r) + 2.06 * sin(r), b = BLOCCO[1] - 4.6 * sin(r) + 2.06 * cos(r); scr(1, 'BLOCCO 7', a, b, 9.9, 1.15, 'nero', { ry: AZ + r, rz: PI / 2 }); }
      SEGNI.forEach(([i, parola, x, z, yc, a, t, ry]) => scr(i, parola, x + sin(ry) * 0.2, z + cos(ry) * 0.2, yc, a * 0.72, 'nero', { ry: AZ + ry }));
      const sguardo = M.fascio(L, { da: [ix, iy, iz], a: [T6[0], T6[1], T6[2] + 6], r1: 0.5, r2: 3, tono: 'carta', forza: 0, dietro: 0 });
      let buio = 0, acceso = -1;
      const luci = () => { const v = A.chiuse && A.chiuse.has(1) ? 0 : buio * 0.75; if (v !== acceso) sguardo.forza((acceso = v)); };
      return {
        aggiorna(dt, t) { olo.rotation.y = t * 0.35; olo.rotation.z = sin(t * 0.4) * 0.08 + 0.12; olo2.rotation.y = -t * 0.6; fila1.rotation.y = t * 0.16; fila2.rotation.y = -t * 0.11;
          const u = Math.max(-1, Math.min(1, sin(t * 0.45) * 1.7)) * 0.55, v = sin(t * 0.8) * 0.14; iride.position.set(ix + idx * u, iy + v, iz + idz * u); luci(); sguardo.da.set(ix + idx * u, iy + v, iz + idz * u); sguardo.a.set(T6[0] + u * 16 * C + 5 * S, T6[1], T6[2] - u * 16 * S + 5 * C + v * 20);
          impulsi5.rotation.y = t * 0.9; impulsi6.rotation.y = -t * 0.7;
          koi.rotation.y = t * 0.24; koi.rotation.z = sin(t * 0.7) * 0.07; koi.position.y = A.lastre[6].y + 23 + sin(t * 0.5) * 0.8;
          fasci.forEach((f, i) => { const a = t * 0.5 + i * 2.4; f.a.set(cl[0] + sin(a) * 16 * (i ? 1 : -1), cl[1] + 40, cl[2] + cos(a * 0.7) * 14); }); },
        // di notte: i fasci del club, lo sguardo dell'occhio che fruga le piazze, lo sciame dei droni, e il pesce olografico che esce e cresce attorno alla lama
        ora(n) { buio = n; luci(); fasci.forEach((f) => f.forza(n * 0.9)); droni.userData.quanta = n; koi.visible = n > 0.04; koi.scale.setScalar(Math.max(0.01, n)); },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
