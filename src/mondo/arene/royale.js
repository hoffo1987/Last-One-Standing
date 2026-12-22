/* Scenario «royale»: l'isola dell'ultimo lancio. Davanti la pista nera che taglia l'isola in diagonale, con l'aereo spezzato
 * sopra; dietro le due torri della centrale che fumano contro il fronte del temporale; in mezzo la macchia nera dei pini con
 * il paracadute impigliato e la cassa che dondola. A destra il villaggio sull'acqua con il faro.
 * 0 Aeroporto · 1 Base militare · 2 Villaggio costiero · 3 Centrale elettrica · 4 Fattoria · 5 Foresta */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.arena) return;
  const { sin, cos, PI } = Math;
  /* una cupola a spicchi di due toni (paracadute): profilo [[raggio, altezza]…] dal bordo alla cima */
  const spicchi = (k, prof, n, toni, o) => k.gruppo(o || {}, () => { for (let j = 0; j < n; j++) { const P = (i, q) => { const a = (q / n) * PI * 2; return [sin(a) * prof[i][0], prof[i][1], cos(a) * prof[i][0]]; }, f = [];
    for (let i = 0; i < prof.length - 1; i++) { const a = P(i, j), b = P(i, j + 1), c = P(i + 1, j + 1), d = P(i + 1, j); f.push(prof[i + 1][0] < 0.01 ? [a, b, c] : [a, b, c, d], prof[i + 1][0] < 0.01 ? [a, c, b] : [a, d, c, b]); } k.facce(f, { t: toni[j % toni.length] }); } });
  /* una torre di raffreddamento: la vita stretta, la bocca nera, le fasce in cima */
  const ciminiera = (k, h, r, o) => k.oggetto(o, () => {
    k.tornito([[r, 0], [r * 0.8, h * 0.28], [r * 0.64, h * 0.56], [r * 0.6, h * 0.72], [r * 0.66, h * 0.88], [r * 0.74, h]], 12, { t: 'carta/tinta' });
    k.tornito([[r * 0.67, h * 0.885], [r * 0.71, h * 0.94], [r * 0.7, h * 0.94], [r * 0.66, h * 0.885]], 12, { t: 'nero', linea: 0 }); k.tornito([[r * 0.615, h * 0.76], [r * 0.64, h * 0.82], [r * 0.63, h * 0.82], [r * 0.605, h * 0.76]], 12, { t: 'tinta/nero', linea: 0 });
    k.prisma(12, r * 0.7, r * 0.7, 0.1, { y: h - 0.04, t: 'nero', linea: 0 }); k.prisma(12, r * 1.06, r * 1.02, 0.5, { t: 'nero' });
    for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * PI * 2; k.box(0.22, h * 0.12, 0.1, { x: sin(a) * r * 0.97, z: cos(a) * r * 0.97, y: 0.5, ry: a, rx: -0.2, t: 'nero', linea: 0 }); }
    k.tubo([[0, 0.4, r * 0.98], [0, h * 0.5, r * 0.74], [0, h * 0.98, r * 0.78]], 0.07, { lati: 3, t: 'nero', linea: 0.5 });
  });
  /* tiene il pezzo di poligono dove nx·x + nz·z ≤ d */
  const taglio = (p, nx, nz, d) => { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], u = nx * a[0] + nz * a[1] - d, v = nx * b[0] + nz * b[1] - d; if (u <= 0) o.push(a); if (u * v < 0) { const t = u / (u - v); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };
  /* uno sbuffo di fumo: sempre la stessa gemma, così una colonna di sbuffi in scala può salire senza scatti */
  const sbuffo = (k, r, o) => k.tornito([[0, -0.72 * r], [0.78 * r, -0.4 * r], [r, 0.1 * r], [0.66 * r, 0.62 * r], [0, 0.86 * r]], 7, o);
  const CRESCE = 1.5; // di quanto cresce il fumo in un giro: ogni sbuffo arriva dov'era quello due posti più su

  M.arena('royale', {
    terra: 'chiaro/scuro', bordo: 'carta/tinta', fianco: 'scuro/nero', fianco2: 'tinta/scuro', sentiero: 'nero', ponte: 'carta/scuro',
    cielo: { disco: [-0.46, 0.3, 0.13], disegno: 'fasce' }, sole: [0.55, 0.62, 0.36], luna: [-0.5, 0.56, 0.46],
    pose: { base: { o: [0, 2.6, 0], r: 100, az: 0.62, el: 0.56, fov: 30, asp: 1.32 } },
    zone: [
      { alta: -1.6, terra: 'chiaro/tinta', segno: 'nero', piazza: [2.4, 3.8, 3], peso: 44, distanza: 40 },
      { alta: 2.2, terra: 'scuro/nero', bordo: 'chiaro/tinta', segno: 'carta', piazza: [-0.6, 5.4, 3], distanza: 40 },
      { alta: -1, terra: 'carta/chiaro', bordo: 'carta/tinta', piazza: [-2.6, 2.4, 2.6], distanza: 42 },
      { alta: 4, terra: 'tinta/scuro', bordo: 'chiaro/tinta', segno: 'carta', piazza: [-0.6, 2.4, 3], cartello: 5.4, distanza: 46, sguardo: 0.4 },
      { alta: 2.8, terra: 'chiaro/tinta', piazza: [3.6, 0.8, 2.8], distanza: 40 },
      { alta: 0.8, terra: 'tinta/scuro', piazza: [0.4, 0.9, 2.6], distanza: 36 },
    ],
    costruisci(k, A) {
      /* 0 · l'aeroporto: la pista nera taglia la lastra da un bordo all'altro ed è la diagonale più forte dell'isola; sopra,
       * in fila, l'aereo spezzato: la coda con la deriva, il varco dove passa il sentiero, il muso impennato con l'ala in aria */
      A.zona(0, (z) => {
        const AX = -15.3, AZ = 0.6, RY = 0.1974, c = cos(RY), s = sin(RY), HW = 3.1, R = 1.3; // lungo la pista: u = avanti, w = verso chi guarda
        const qui = (u, w) => [AX + u * c + w * s, AZ - u * s + w * c], largo = (x, y) => (x - AX) * s + (y - AZ) * c;
        const P = z.poligono.map(([x, y]) => [((x * 0.985 - AX) * c - (y * 0.985 - AZ) * s), (x * 0.985 - AX) * s + (y * 0.985 - AZ) * c]);
        const pezzo = (u0, u1, w0, w1) => taglio(taglio(taglio(taglio(P, 0, 1, w1), 0, -1, -w0), 1, 0, u1), -1, 0, -u0), tinta = (u0, u1, w0, w1, t) => { const p = pezzo(u0, u1, w0, w1); if (p.length > 2) k.macchia(p, { t: t || 'carta', alta: 0.09 }); };
        z.segni({ n: 26, r: 14, t: 'tinta', verso: PI / 2 + RY, lungo: 1.2, se: (x, y) => Math.abs(largo(x, y)) > HW + 0.5 });
        k.gruppo({ x: AX, z: AZ, ry: RY }, () => {
          k.macchia(pezzo(-9, 40, -HW, HW), { t: 'nero', alta: 0.05 }); for (const w of [-2.74, 2.58]) k.macchia(pezzo(-9, 40, w, w + 0.16), { t: 'carta', alta: 0.09, luce: 1 });
          // i segni: freccia, soglia, tasti, tacche di contatto, blocchi di mira, mezzeria (lo 09 è scritto in vivo)
          k.macchia([[1.5, -0.2], [1.95, -0.2], [2.6, 0.5], [1.95, 1.2], [1.5, 1.2], [2.15, 0.5]], { t: 'carta', alta: 0.09 }); tinta(2.9, 3.14, -2.4, 2.4);
          for (let j = 0; j < 8; j++) tinta(3.5, 5, -2.41 + j * 0.63, -2.01 + j * 0.63);
          for (const l of [-1, 1]) { for (let j = 0; j < 3; j++) tinta(10.3, 11.7, l * (1.02 + j * 0.52) - 0.16, l * (1.02 + j * 0.52) + 0.16); tinta(13.5, 15.7, l * 2 - 0.45, l * 2 + 0.45); for (let j = 0; j < 2; j++) tinta(20.2, 21.4, l * (1.3 + j * 0.6) - 0.17, l * (1.3 + j * 0.6) + 0.17); }
          for (let u = 9.9; u < 25; u += 2.1) tinta(u, u + 1.2, -0.17, 0.17);
          k.nastro([[9.8, 2.1], [12.4, 1.95], [15, 1.75], [17.2, 1.5], [19.4, 1.9]], 0.2, { t: 'tinta', alta: 0.09 }); k.nastro([[11.6, -2], [14, -1.9], [16.4, -1.75]], 0.2, { t: 'tinta', alta: 0.09 });
          // le luci di bordo: di notte sono loro a disegnare la diagonale
          for (let u = 0.4; u < 28; u += 1.7) for (const w of [-HW - 0.36, HW + 0.36]) if (z.dentro(...qui(u, w), 0.25)) { k.box(0.46, 0.34, 0.46, { x: u, z: w, t: 'carta', luce: 1, linea: 0.5 }); k.box(0.62, 0.08, 0.62, { x: u, z: w, t: 'nero', linea: 0 }); }
          // le valigie sparse dal taglio
          [[14.3, 2.6, 0.8], [15.2, 2.2, 0.3], [15.9, 2.7, 1.2], [16.3, 1.95, 2.2], [19.9, 2.5, 0.5], [20.8, 2.2, 1.6]].forEach(([u, w, ry], i) => k.gruppo({ x: u, z: w, ry }, () => { k.box(0.56, i % 3 ? 0.4 : 0.16, 0.34, { t: ['tinta/scuro', 'carta/tinta', 'scuro/nero'][i % 3] }); k.box(0.1, i % 3 ? 0.42 : 0.18, 0.36, { t: 'nero', linea: 0 }); }));
          // la coda: mezza carlinga sul ventre, finestrini, deriva e piani di coda; nel taglio centine, pavimento e cavi
          k.gruppo({ x: 16.7, z: -0.2, ry: -0.2 }, () => {
            k.tubo([[0, R, 0], [-3.4, R, 0], [-5.2, R + 0.35, 0], [-6.6, R + 0.75, 0]], [R, R, 0.85, 0.28], { lati: 8, t: 'carta/chiaro' }); k.tubo([[0.05, R, 0], [-0.2, R, 0]], R - 0.2, { lati: 8, t: 'nero', linea: 0 });
            for (let i = 0; i < 5; i++) k.box(0.34, 0.42, 0.08, { x: -0.6 - i * 0.62, y: R + 0.32, z: R * 0.93, t: 'nero', linea: 0, luce: i === 3 ? 1 : 0 }); k.box(4.4, 0.12, 0.06, { x: -2.3, y: R - 0.14, z: R * 0.93, t: 'tinta', linea: 0 });
            k.sagoma([[-3.9, R + 1], [-6.5, R + 0.95], [-7.5, R + 5], [-6.2, R + 5]], 0.24, { t: 'carta/chiaro' }); k.sagoma([[-5.05, R + 2.9], [-6.95, R + 2.9], [-7.2, R + 4], [-5.65, R + 4]], 0.3, { t: 'nero', linea: 0 }); k.sagoma([[-5.9, R + 4.45], [-7.32, R + 4.45], [-7.5, R + 5.02], [-6.2, R + 5.02]], 0.3, { t: 'tinta', linea: 0 });
            for (const l of [-1, 1]) k.estrudi([[-4.9, l * 0.3], [-6.6, l * 0.3], [-7.3, l * 2.7], [-6.5, l * 2.7]], 0.14, { y: R + 0.75, t: 'carta/tinta' });
            for (const x of [0.45, 1]) k.tubo(Array.from({ length: 7 }, (_, j) => { const a = -0.4 + j * 0.5 + x; return [x, R + cos(a) * (R - 0.06), sin(a) * (R - 0.06)]; }), 0.07, { lati: 3, t: 'nero', linea: 0.4 });
            k.box(1.5, 0.1, 2.1, { x: 0.6, y: R - 0.4, rz: -0.12, t: 'tinta/scuro' }); for (const [y, w] of [[2 * R - 0.1, 0.5], [R + 0.3, -1.2], [0.5, 0.9]]) k.tubo([[-0.1, y, w], [0.9 + (w + 1.2) * 0.3, y - 0.1, w]], 0.05, { lati: 3, t: 'nero', linea: 0.4 });
          });
          for (const pts of [[[17.75, 2.2, 0.3], [17.6, 1.2, 0.5], [17.95, 0.3, 1], [17.4, 0.08, 1.7]], [[17.9, 1.9, -0.6], [17.75, 1, -0.7], [17.9, 0.5, -0.6]], [[16.75, 2.45, -0.5], [17.2, 1.75, -0.4], [17.6, 1.8, -0.3], [17.85, 2.25, -0.2]]]) k.tubo(pts, 0.045, { lati: 3, t: 'nero', linea: 0.4 });
          // il muso: impennato sul carrello, vetri della cabina accesi, finestrini, l'ala lontana in aria con il motore
          k.gruppo({ x: 19, z: 0.1, ry: -0.15 }, () => k.gruppo({ rz: 0.5 }, () => {
            k.tubo([[0, R, 0], [3.3, R, 0], [4.3, R - 0.12, 0], [5, R - 0.3, 0], [5.45, R - 0.42, 0]], [R, R, 1.02, 0.6, 0.14], { lati: 8, t: 'carta/chiaro' }); k.tubo([[4.98, R - 0.3, 0], [5.48, R - 0.43, 0]], [0.63, 0.16], { lati: 8, t: 'nero', linea: 0 });
            k.tubo([[-0.05, R, 0], [0.2, R, 0]], R - 0.2, { lati: 8, t: 'nero', linea: 0 });
            const V = (x, a) => { const r = (R - (x - 3.3) * 0.28) * 1.04, q = (a * PI) / 180; return [x, R - (x - 3.3) * 0.12 + sin(q) * r, cos(q) * r]; }, f = [];
            for (const [a, b] of [[24, 66], [70, 110], [114, 156]]) { const q = [V(3.42, a), V(3.42, b), V(4.4, b), V(4.4, a)]; f.push(q, q.slice().reverse()); } k.facce(f, { t: 'nero', linea: 0, luce: 1 });
            for (let i = 0; i < 5; i++) k.box(0.34, 0.42, 0.08, { x: 0.5 + i * 0.6, y: R + 0.32, z: R * 0.93, t: 'nero', linea: 0, luce: i === 1 ? 1 : 0 }); k.box(4, 0.12, 0.06, { x: 2.1, y: R - 0.14, z: R * 0.93, t: 'tinta', linea: 0 });
            for (const x of [-0.45, -0.95]) k.tubo(Array.from({ length: 7 }, (_, j) => { const a = -0.2 + j * 0.5 - x; return [x, R + cos(a) * (R - 0.06), sin(a) * (R - 0.06)]; }), 0.07, { lati: 3, t: 'nero', linea: 0.4 });
            k.tubo([[3.4, 0.12, 0], [2.9, -1.1, 0]], 0.09, { lati: 4, t: 'nero' }); k.prisma(8, 0.38, 0.38, 0.6, { x: 2.87, y: -1.135, z: -0.3, rx: PI / 2, t: 'nero' });
            k.gruppo({ x: 1.7, y: R - 0.45, z: -R * 0.8, rx: 0.7 }, () => { k.estrudi([[1.3, 0], [-1.1, 0], [-3, -5], [-2.5, -5.6], [-2.1, -5], [-1.6, -5.5], [-1.3, -4.9]], 0.2, { t: 'carta/tinta' });
              k.tubo([[1, -0.62, -2.4], [-1.2, -0.62, -2.4]], [0.62, 0.5], { lati: 8, t: 'chiaro/tinta' }); k.tubo([[1.06, -0.62, -2.4], [0.9, -0.62, -2.4]], 0.5, { lati: 8, t: 'nero', linea: 0 }); k.box(1.2, 0.5, 0.14, { x: -0.2, y: -0.5, z: -2.4, t: 'nero' }); });
            k.gruppo({ x: 1.7, y: R - 0.45, z: R * 0.8, rx: -0.3, rz: -0.5 }, () => { k.estrudi([[1.3, 0], [-1.1, 0], [-1.7, 2.3], [-1.2, 2.9], [-0.6, 2.4], [0, 3], [0.5, 2.5]], 0.2, { t: 'carta/tinta' });
              k.tubo([[1.1, -0.6, 1.5], [-1.1, -0.6, 1.5]], [0.62, 0.5], { lati: 8, t: 'chiaro/tinta' }); k.tubo([[1.16, -0.6, 1.5], [1, -0.6, 1.5]], 0.5, { lati: 8, t: 'nero', linea: 0 }); k.box(1.2, 0.5, 0.14, { x: -0.1, y: -0.5, z: 1.5, t: 'nero' }); });
          }));
        });
        // l'ala strappata e il suo motore, rimasti sul piazzale
        k.oggetto({ x: -3.7, z: 4.7, ry: 0.35 }, () => { k.estrudi([[-2.3, -0.9], [2.2, -0.4], [2.5, 0.3], [-2, 1.1], [-2.6, 0.5], [-2.1, 0.1], [-2.7, -0.4]], 0.2, { y: 0.1, rx: -0.06, t: 'carta/tinta' });
          k.tubo([[0.6, 0.56, 1.5], [-1.4, 0.5, 1.9]], [0.6, 0.48], { lati: 8, t: 'chiaro/tinta' }); k.tubo([[0.66, 0.56, 1.49], [0.5, 0.56, 1.52]], 0.48, { lati: 8, t: 'nero', linea: 0 }); });
        // la torre di controllo: stelo storto, cabina più larga in alto
        k.oggetto({ x: -7.6, z: 4.9, rz: 0.04, ry: 0.2, rit: 0.5 }, () => {
          k.tronco(2.6, 2.4, 2.2, 2, 1.2, { t: 'nero' }); k.tronco(1.5, 1.5, 1.05, 1.05, 6.4, { y: 1.2, t: 'carta/tinta' }); for (let i = 0; i < 4; i++) k.box(0.36, 0.5, 0.1, { y: 2 + i * 1.3, z: 0.7 - i * 0.05, t: 'nero', linea: 0, luce: i === 3 ? 1 : 0 });
          k.prisma(8, 1.3, 2.2, 0.5, { y: 7.4, t: 'tinta/nero' }); k.prisma(8, 1.9, 2.5, 1.3, { y: 7.9, t: 'carta', luce: 1 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; k.tubo([[sin(a) * 1.9, 7.9, cos(a) * 1.9], [sin(a) * 2.5, 9.2, cos(a) * 2.5]], 0.07, { lati: 3, t: 'nero', linea: 0.4 }); }
          k.prisma(8, 2.8, 2.3, 0.4, { y: 9.2, t: 'nero' }); k.tubo([[0.5, 9.6, 0], [0.5, 12.4, 0]], 0.06, { lati: 3, t: 'nero' }); k.box(0.2, 0.2, 0.2, { x: 0.5, y: 12.4, t: 'carta', luce: 1 }); k.prisma(6, 0.7, 0.3, 0.5, { x: -0.8, y: 9.6, t: 'carta/tinta' });
        });
        // la manica a vento in fondo alla pista
        k.oggetto({ x: 9.8, z: 1.6, ry: 0.4 }, () => { k.tubo([[0, 0, 0], [0, 3.6, 0]], 0.06, { lati: 4, t: 'nero' }); for (let i = 0; i < 4; i++) k.tubo([[0.1 + i * 0.55, 3.4 - i * 0.06, 0], [0.66 + i * 0.55, 3.34 - i * 0.06, 0]], [0.36 - i * 0.07, 0.29 - i * 0.07], { lati: 6, t: i % 2 ? 'carta' : 'tinta/scuro', vento: 1 }); });
        z.semina({ n: 9, r: 12, x: 2, z: 3, passo: 1.4, evita: [[-7.6, 4.9, 2.4], [-3.7, 4.9, 3.2], [9.8, 1.6, 1]], se: (x, y) => Math.abs(largo(x, y)) > HW + 0.9 }, (x, y, i, r) => (i % 3 ? k.cassa(r.tra(0.55, 0.85), { x, z: y, ry: r() * 3, t: i % 2 ? 'chiaro/tinta' : 'carta/tinta' }) : k.oggetto({ x, z: y }, () => { k.cono(0.26, 0.7, { lati: 6, t: 'carta/chiaro' }); k.prisma(6, 0.2, 0.15, 0.16, { y: 0.24, t: 'tinta', linea: 0 }); })));
      });

      /* 1 · la base militare: il bunker a gradoni con le feritoie accese e il radar in cima (gira, è in vivo), il carro
       * armato con il cannone alzato, l'eliporto, il filo spinato lungo il bordo */
      A.zona(1, (z) => {
        z.segni({ n: 60, r: 18, t: 'nero', verso: 0.4, lungo: 0.8 });
        k.oggetto({ x: -4.4, z: -5.6, ry: 0.5, rit: 0.5 }, () => {
          k.tronco(9.4, 7.4, 8.4, 6.4, 1.8, { t: 'carta/tinta' }); k.tronco(6.8, 5.2, 6, 4.4, 1.7, { y: 1.8, x: -0.5, z: -0.4, t: 'chiaro/tinta' }); k.tronco(4, 3.2, 3.2, 2.4, 1.6, { y: 3.5, x: -1, z: -0.8, t: 'carta/tinta' });
          for (const [w, y, x, zz] of [[7, 0.8, 0, 3.5], [4.8, 2.5, -0.5, 2.1], [2.2, 4.2, -1, 0.6]]) k.box(w, 0.34, 0.2, { x, y, z: zz, rx: -0.07, t: 'nero', linea: 0, luce: 1 });
          k.gruppo({ ry: PI / 2 }, () => { k.box(4.6, 0.34, 0.2, { y: 0.8, z: 4.5, rx: -0.07, t: 'nero', linea: 0, luce: 1 }); k.box(1.4, 1.4, 0.2, { x: 1.6, z: 4.56, t: 'nero', linea: 0 }); });
          k.cuneo(2.4, 1.8, 2.8, { x: 3, z: 4.6, ry: PI, t: 'chiaro/tinta' }); k.box(1.5, 1.2, 0.2, { x: 3, z: 3.4, t: 'nero', linea: 0 });
          for (let i = 0; i < 9; i++) k.box(0.7, 0.3, 0.5, { x: -4.4 + (i % 5) * 0.72 + (i > 4 ? 0.36 : 0), y: 1.8 + (i > 4 ? 0.3 : 0), z: 2.9, t: i % 2 ? 'chiaro/scuro' : 'carta/scuro', linea: 0.7 });
          k.tubo([[1.6, 3.5, -1.6], [1.6, 6.8, -1.6]], 0.05, { lati: 3, t: 'nero' }); k.sagoma([[0, 6.8], [1.3, 6.4], [0, 6]], 0.05, { x: 1.6, z: -1.6, t: 'nero', vento: 1.4 });
        });
        // il carro: scafo basso, torretta, cannone alzato verso la piazza dell'aeroporto
        k.oggetto({ x: 2.2, z: -1.6, ry: 0.9, s: 1.25, rit: 0.4 }, () => { for (const s of [-1, 1]) { k.tronco(0.7, 4.4, 0.7, 3.4, 0.9, { x: s * 1.15, t: 'nero' }); for (let i = 0; i < 5; i++) k.prisma(8, 0.3, 0.3, 0.1, { x: s * 1.52, y: 0.3, z: -1.5 + i * 0.75, rz: PI / 2, t: 'chiaro', linea: 0 }); }
          k.tronco(2.2, 4.2, 1.9, 3.2, 0.7, { y: 0.5, t: 'chiaro/tinta' }); k.cuneo(2, 0.5, 0.9, { y: 0.7, z: 1.9, ry: PI, t: 'chiaro/tinta' }); k.prisma(6, 1.15, 0.9, 0.75, { y: 1.2, z: -0.3, t: 'carta/tinta' });
          k.tubo([[0, 1.6, 0.4], [0, 2.3, 3.4]], [0.2, 0.15], { lati: 6, t: 'nero' }); k.tubo([[0, 2.22, 3.1], [0, 2.34, 3.6]], 0.24, { lati: 6, t: 'nero' }); k.box(0.5, 0.3, 0.6, { x: 0.4, y: 1.95, z: -0.6, t: 'nero' }); k.tubo([[-0.7, 1.9, -0.8], [-0.9, 3.6, -1]], 0.03, { lati: 3, t: 'nero', linea: 0.5 }); });
        // l'eliporto
        k.oggetto({ x: -5.2, z: 8.4, ry: 0.5 }, () => { k.prisma(10, 2.5, 2.5, 0.12, { t: 'nero', linea: 0.6 }); k.corona(1.9, 2.15, 0, PI * 2, { t: 'carta', alta: 0.16 }); for (const s of [-0.6, 0.6]) k.macchia([[s - 0.16, -0.9], [s + 0.16, -0.9], [s + 0.16, 0.9], [s - 0.16, 0.9]], { t: 'carta', alta: 0.16 }); k.macchia([[-0.6, -0.16], [0.6, -0.16], [0.6, 0.16], [-0.6, 0.16]], { t: 'carta', alta: 0.16 }); for (let i = 0; i < 4; i++) k.box(0.2, 0.2, 0.2, { x: sin(i * 1.57) * 2.3, z: cos(i * 1.57) * 2.3, y: 0.1, t: 'carta', luce: 1, linea: 0.5 }); });
        // il filo spinato: cavalletti a X e una spirale che corre lungo il bordo
        const filo = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 1.6); k.oggetto({ x: a[0], z: a[1], ry: Math.atan2(b[0] - a[0], b[1] - a[1]) }, () => { for (let i = 0; i <= n; i++) for (const s of [-1, 1]) k.tubo([[s * 0.5, 0, (i / n) * l], [-s * 0.5, 1.1, (i / n) * l]], 0.06, { lati: 3, t: 'nero', linea: 0.5 });
          k.tubo(Array.from({ length: Math.round(l * 5) + 1 }, (_, i) => [sin(i * 1.3) * 0.36, 0.62 + cos(i * 1.3) * 0.36, i / 5]), 0.025, { lati: 3, t: 'nero', linea: 0.4 }); }); };
        filo([4.6, -4.6], [4.4, 3.2]); filo([2.9, 5.5], [-2.2, 10]);
        // la torretta di guardia e l'antenna, in fondo
        k.oggetto({ x: -7.6, z: -12.6, ry: 0.6 }, () => { for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.tubo([[a * 1.2, 0, b * 1.2], [a * 0.8, 5, b * 0.8]], 0.12, { lati: 4, t: 'nero' }); k.box(2.4, 0.2, 2.4, { y: 5, t: 'nero' }); k.box(2, 1.1, 2, { y: 5.2, t: 'carta/tinta' }); k.box(1.6, 0.5, 0.1, { y: 5.6, z: 1.02, t: 'nero', linea: 0, luce: 1 }); k.prisma(4, 1.9, 0, 1.1, { y: 6.3, fase: PI / 4, t: 'tinta/nero' }); });
        k.traliccio(9, { x: -2.6, z: -13.4, w: 0.9 });
        z.semina({ n: 10, r: 12, passo: 1.5, evita: [[-4.4, -5.6, 6.6], [2.2, -1.6, 3.4], [-5.2, 8.4, 3]] }, (x, y, i, r) => (i % 3 === 0 ? k.barile(0.34, { x, z: y, t: 'tinta/nero' }) : k.cassa(r.tra(0.6, 1), { x, z: y, ry: r() * 3, t: i % 2 ? 'tinta/scuro' : 'carta/tinta' })));
      });

      /* 2 · il villaggio costiero: metà lastra è mare; le case stanno sulle palafitte, il molo arriva alla barca, e sullo
       * scoglio c'è il faro a strisce, alto il doppio di tutto il resto (il fascio gira, è in vivo) */
      A.zona(2, (z) => {
        const mare = [[1.6, -5.5], [9.4, -5.3], [9.4, -1.6], [7.5, 4.8], [4, 10.2], [1.6, 12.2], [0.2, 8.2], [2.8, 3.2], [2.2, -1.4]];
        k.macchia(mare.map(([x, y], i) => [i > 5 || i === 0 ? x - 0.5 : x, y]), { t: 'chiaro/tinta', alta: 0.04 }); k.macchia(mare, { t: 'scuro/nero', alta: 0.07 });
        z.segni({ n: 30, r: 9, t: 'chiaro', lungo: 0.5, se: (x) => x < 0.5 });
        // il faro
        k.oggetto({ x: 7.9, z: 1.9, rit: 0.5 }, () => { k.roccia(2.1, { piatta: 0.6, t: 'nero' }); k.roccia(1.2, { x: -1.4, z: 0.9, piatta: 0.6, t: 'scuro/nero' });
          const n = 7; for (let i = 0; i < n; i++) { const r0 = 1.35 - i * 0.09, r1 = 1.35 - (i + 1) * 0.09; k.prisma(10, r0, r1, 1.3, { y: 0.8 + i * 1.3, t: i % 2 ? 'tinta/nero' : 'carta/chiaro' }); }
          k.prisma(10, 1.4, 1.5, 0.3, { y: 9.9, t: 'nero' }); k.prisma(8, 0.8, 0.8, 1.1, { y: 10.2, t: 'carta', luce: 1 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; k.box(0.08, 1.1, 0.08, { x: sin(a) * 0.82, z: cos(a) * 0.82, y: 10.2, t: 'nero', linea: 0 }); }
          k.prisma(8, 1.25, 0, 1.5, { y: 11.3, t: 'tinta/nero' }); k.tubo([[0, 12.7, 0], [0, 13.6, 0]], 0.04, { lati: 3, t: 'nero' }); k.box(0.4, 0.9, 0.1, { y: 0.8, z: 1.36, ry: 0, t: 'nero', linea: 0 });
          for (let i = 0; i < 3; i++) k.gruppo({ ry: 0.62 + i * 0.4 }, () => k.box(0.3, 0.44, 0.1, { y: 3 + i * 2.4, z: 1.15 - i * 0.2, t: 'nero', linea: 0, luce: 1 })); });
        // le palafitte
        const casa = (x, y, ry, s, tetto) => k.oggetto({ x, z: y, ry, s }, () => { for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.tubo([[a * 1, 0, b * 0.8], [a * 0.9, 1.7, b * 0.75]], 0.1, { lati: 4, t: 'nero' }); k.tubo([[-1, 0.2, 0.8], [1, 1.5, 0.8]], 0.05, { lati: 3, t: 'nero', linea: 0.5 });
          k.box(2.8, 0.16, 2.4, { y: 1.7, t: 'nero' }); k.box(2.1, 1.4, 1.7, { y: 1.86, z: -0.2, t: 'carta/tinta' }); k.falda(2.7, 2.3, 1.7, { y: 3.26, z: -0.2, rz: 0.05, t: tetto });
          k.box(0.5, 0.9, 0.1, { x: -0.4, y: 1.86, z: 0.66, t: 'nero', linea: 0 }); k.box(0.5, 0.46, 0.1, { x: 0.5, y: 2.4, z: 0.66, t: 'nero', linea: 0, luce: 1 }); k.gruppo({ ry: PI / 2 }, () => k.box(0.5, 0.46, 0.1, { y: 2.4, z: 1.06, t: 'nero', linea: 0, luce: 1 })); });
        casa(5.2, -3.4, 0.5, 1.15, 'tinta/nero'); casa(6, 5.2, 0.9, 0.95, 'nero'); casa(2.6, -3.9, 0.3, 0.9, 'nero');
        // il molo e la barca
        k.oggetto({ x: 1.4, z: 5.6, ry: 1 }, () => { for (let i = 0; i < 9; i++) { k.box(1.3, 0.1, 0.46, { y: 0.6, z: i * 0.56, t: i % 2 ? 'carta/scuro' : 'chiaro/scuro', linea: 0.7 }); if (i % 3 === 0) for (const s of [-0.6, 0.6]) k.box(0.14, 1.1 + (i % 2) * 0.3, 0.14, { x: s, z: i * 0.56, t: 'nero' }); } });
        k.oggetto({ x: 4.2, z: 8.2, ry: 0.3, rz: 0.06 }, () => { k.sagoma([[-1.7, 0.8], [-1.2, 0], [1.2, 0], [1.9, 0.95]], 1.1, { t: 'carta/tinta' }); k.box(2.6, 0.05, 0.9, { y: 0.62, t: 'nero', linea: 0 }); k.tubo([[0.2, 0.5, 0], [0.3, 3.4, 0]], 0.05, { lati: 4, t: 'nero' }); k.sagoma([[0.36, 3.3], [0.36, 1.2], [1.7, 1.2]], 0.04, { t: 'carta/chiaro', vento: 0.6 }); });
        // reti stese, barili, pali
        k.oggetto({ x: -4.4, z: -3, ry: 0.6 }, () => { for (const s of [-1.4, 1.4]) k.tubo([[s, 0, 0], [s, 2, 0]], 0.07, { lati: 4, t: 'nero' }); k.sagoma([[-1.4, 1.9], [1.4, 1.9], [1.2, 0.7], [0.4, 1], [-0.5, 0.6], [-1.3, 0.9]], 0.04, { t: 'tinta/scuro', vento: 0.5 }); });
        z.semina({ n: 6, r: 6, x: -3, z: 2, passo: 1.3, se: (x) => x < 0.6 }, (x, y, i, r) => (i % 2 ? k.barile(0.3, { x, z: y, t: 'tinta/nero' }) : k.cassa(r.tra(0.5, 0.8), { x, z: y, ry: r() * 3, t: 'chiaro/tinta' })));
      });

      /* 3 · la centrale: due torri di raffreddamento enormi che fumano (il fumo è in vivo), la sala macchine con la
       * ciminiera a strisce, i tralicci che portano via i cavi */
      A.zona(3, (z) => {
        z.segni({ n: 40, r: 16, t: 'nero', verso: 0.9, lungo: 1 });
        ciminiera(k, 11.6, 4.2, { x: -7.4, z: -6.2, rit: 0.6 }); ciminiera(k, 9.4, 3.6, { x: 0.6, z: -9, ry: 0.4, rit: 0.5 });
        k.oggetto({ x: 4.6, z: -4.4, ry: 0.3 }, () => { k.box(3.4, 2.4, 4.4, { t: 'chiaro/tinta' }); k.cuneo(3.4, 0.8, 4.4, { y: 2.4, ry: PI / 2, t: 'nero' }); k.finestre(3.6, 1.2, { nx: 5, ny: 1, y: 0.9, z: 2.22, accese: 1, larga: 0.4, alta: 0.9 }); for (let i = 0; i < 6; i++) k.prisma(8, 0.5 - i * 0.03, 0.47 - i * 0.03, 1.1, { x: 1, y: 2.4 + i * 1.1, z: -1.3, t: i % 2 ? 'carta/chiaro' : 'tinta/nero' }); });
        // tubi dalle torri alla sala macchine
        k.tubo([[-3.6, 0.6, -4.6], [-0.6, 0.6, -3.6], [3, 0.6, -3.4]], 0.34, { lati: 6, t: 'carta/tinta' }); k.tubo([[0.8, 0.5, -5.6], [2, 0.5, -4.6], [3, 0.5, -4.6]], 0.3, { lati: 6, t: 'tinta/scuro' });
        // i tralicci e i cavi, in fila verso il bordo
        const T3 = [[-12.4, -6.6, 7.4], [-9.4, -1.4, 6.4], [-5.6, 2.9, 5.6]]; T3.forEach(([x, y, h]) => k.oggetto({ x, z: y, ry: 0.72 }, () => { k.traliccio(h, { w: h * 0.16 }); k.box(h * 0.5, 0.12, 0.12, { y: h * 0.86, t: 'nero' }); k.box(h * 0.36, 0.1, 0.1, { y: h * 0.98, t: 'nero' }); }));
        for (let i = 0; i < 2; i++) for (const s of [-1, 1]) { const a = T3[i], b = T3[i + 1], ox = s * 1.2, oz = -s * 0.9; k.tubo(Array.from({ length: 6 }, (_, j) => { const e = j / 5; return [M.lerp(a[0], b[0], e) + ox, M.lerp(a[2], b[2], e) * 0.86 - sin(e * PI) * 1.1, M.lerp(a[1], b[1], e) + oz]; }), 0.035, { lati: 3, t: 'nero', linea: 0.4 }); }
        // strisce di pericolo davanti alla sala macchine, bidoni
        for (let i = 0; i < 7; i++) k.macchia([[2.2 + i * 0.7, 0.4], [2.6 + i * 0.7, 0.4], [2.2 + i * 0.7, 1.4], [1.8 + i * 0.7, 1.4]], { t: i % 2 ? 'nero' : 'carta', alta: 0.06 });
        z.semina({ n: 8, r: 9, x: 0, z: -1, passo: 1.4, evita: [[-7.4, -6.2, 5], [0.6, -9, 4.4], [4.6, -4.4, 3.4]] }, (x, y, i, r) => (i % 2 ? k.barile(0.36, { x, z: y, t: 'carta/tinta' }) : k.oggetto({ x, z: y, ry: r() * 3 }, () => { k.box(0.9, 1.2, 0.7, { t: 'tinta/nero' }); k.box(0.5, 0.3, 0.06, { y: 0.7, z: 0.36, t: 'carta', linea: 0, luce: 1 }); })));
      });

      /* 4 · la fattoria: il mulino a vento americano (la girante è in vivo), il granaio con il tetto a mansarda, i silos,
       * le balle di fieno e i campi a righe */
      A.zona(4, (z) => {
        // i campi: righe chiare sul fondo, storte quanto la lastra
        for (let i = 0; i < 9; i++) { const x = -4.6 + i * 0.75; k.nastro([[x, 4.2], [x + 0.5, 1], [x + 1.6, -1.8]], 0.3, { t: i % 2 ? 'carta' : 'tinta', alta: 0.06 }); }
        for (let i = 0; i < 7; i++) { const y = -11 + i * 0.7; k.nastro([[-3.6 + i * 0.2, y], [0.4 + i * 0.45, y + 0.5]], 0.28, { t: i % 2 ? 'carta' : 'tinta', alta: 0.06 }); }
        // il granaio
        k.oggetto({ x: -1.8, z: -5.6, ry: 0.5, rit: 0.5 }, () => { const P = [[-2.2, 0], [2.2, 0], [2.2, 2.4], [1.5, 3.9], [0, 4.8], [-1.5, 3.9], [-2.2, 2.4]];
          k.sagoma(P, 5.4, { t: 'tinta/scuro' }); k.sagoma([[2.5, 2.2], [1.7, 4.05], [0, 5.1], [-1.7, 4.05], [-2.5, 2.2], [-2.2, 2.2], [-1.45, 3.75], [0, 4.6], [1.45, 3.75], [2.2, 2.2]], 6, { t: 'nero' });
          k.box(1.7, 2, 0.1, { z: 2.72, t: 'carta', linea: 0.6 }); for (const s of [-1, 1]) k.tubo([[-0.8, 0.1, 2.8], [0.8 * s * -1 * -1, 1.9, 2.8]].map((p, i) => [i ? s * 0.8 : -s * 0.8, p[1], p[2]]), 0.06, { lati: 3, t: 'nero', linea: 0.4 });
          k.box(0.7, 0.7, 0.1, { y: 3.2, z: 2.72, t: 'nero', linea: 0, luce: 1 }); k.box(0.3, 0.9, 0.3, { y: 4.9, z: 1.2, t: 'nero' }); k.sagoma([[0, 5.8], [0.7, 6], [0, 6.2]], 0.05, { z: 1.2, t: 'nero', linea: 0.5 }); });
        // i silos
        k.oggetto({ x: -4.4, z: -1.2 }, () => { for (const [x, zz, h, r] of [[0, 0, 5.4, 1.15], [1.9, -1.1, 4.2, 1]]) { k.prisma(10, r, r, h, { x, z: zz, t: 'carta/chiaro' }); k.prisma(10, r * 1.04, 0.2, r * 0.8, { x, y: h, z: zz, t: 'tinta/nero' }); for (let i = 1; i < 4; i++) k.prisma(10, r * 1.03, r * 1.03, 0.1, { x, y: (h * i) / 4, z: zz, t: 'nero', linea: 0 }); } k.tubo([[1.2, 0, 0.6], [1.2, 5.3, 0.3]], 0.05, { lati: 3, t: 'nero', linea: 0.5 }); });
        // il castello del mulino (la girante sta in vivo)
        k.oggetto({ x: 2.6, z: -4.6, ry: 0.62, rit: 0.5 }, () => { k.traliccio(8.6, { w: 1.3 }); k.box(1.2, 0.14, 1.2, { y: 6.6, t: 'nero' }); k.tubo([[0, 9.1, 0.3], [0, 9.1, -2.6]], 0.06, { lati: 3, t: 'nero' }); k.sagoma([[-2.4, 8.8], [-2.4, 9.4], [-4.4, 10.1], [-4, 9.1], [-4.4, 8.1]], 0.06, { ry: -PI / 2, t: 'tinta/nero' }); k.tubo([[0, 9.1, 0], [0, 8.2, 0]], 0.12, { lati: 4, t: 'nero' }); k.prisma(8, 0.9, 0.9, 0.9, { x: 1.9, y: 0.0, z: 0.6, t: 'carta/tinta' }); k.prisma(8, 0.96, 0.96, 0.1, { x: 1.9, y: 0.9, z: 0.6, t: 'nero', linea: 0 }); });
        // balle di fieno, steccato
        z.semina({ n: 9, r: 8, x: 2, z: -2, passo: 1.5, evita: [[-1.8, -5.6, 4.4], [-4.4, -1.2, 2.6], [2.6, -4.6, 2]] }, (x, y, i, r) => k.oggetto({ x, z: y, ry: r() * 3 }, () => { k.prisma(10, 0.62, 0.62, 0.9, { rx: PI / 2, y: 0.62, z: -0.45, t: 'carta/chiaro' }); k.prisma(10, 0.36, 0.36, 0.92, { rx: PI / 2, y: 0.62, z: -0.46, t: 'chiaro/tinta', linea: 0 }); k.prisma(10, 0.12, 0.12, 0.94, { rx: PI / 2, y: 0.62, z: -0.47, t: 'tinta', linea: 0 }); }));
        k.recinto([[-5, 4.6], [-1, 5], [3, 4.9], [7.6, 5.2]], { h: 0.8, buchi: 0.2, t: 'nero' });
      });

      /* 5 · la foresta: una sola macchia nera a ferro di cavallo, più alta verso il fondo, aperta davanti sulla piazza; sopra
       * le cime la calotta a spicchi del paracadute, e nel varco a sinistra la cassa che dondola (è in vivo) */
      A.zona(5, (z) => {
        z.segni({ n: 36, r: 7, t: 'nero', lungo: 0.5, largo: 0.06 });
        z.semina({ n: 34, r: 8, passo: 1.22, margine: 0.5, quinta: true, evita: [[-3.4, 0.5, 1.6], [-2.7, 1.5, 1.2], [-2, 2.5, 1.1]] }, (x, y, i, r) => k.pino(2.6 + M.clamp((2.4 - y) / 6, 0, 1) * 4.2 + r.tra(-0.3, 0.5), { x, z: y, ry: r() * 6, t: i % 3 ? 'nero' : 'scuro/nero' }));
        // il paracadute: calotta grande, bianca e tinta, appoggiata storta su tre cime; le funi scendono tutte alla cassa
        k.oggetto({ x: -3, z: -1.1, rit: 0.6 }, () => { const C = [-0.4, 5.4, 1.5];
          for (const [x, y, h] of [[-2.4, -1, 7.7], [0.8, -2.4, 8.1], [2.6, -1.6, 7.4]]) k.pino(h, { x, z: y, ry: x, t: 'nero' });
          spicchi(k, [[3.7, 0], [3.5, 1], [2.7, 2], [1.4, 2.6], [0.3, 2.8]], 12, ['carta/chiaro', 'tinta/scuro'], { y: 8, rz: 0.22, rx: 0.3 }); k.gruppo({ y: 8, rz: 0.22, rx: 0.3 }, () => k.prisma(12, 0.36, 0.3, 0.1, { y: 2.76, t: 'nero', linea: 0 }));
          for (let i = 0; i < 12; i += 1) { const a = (i / 12) * PI * 2, x = sin(a) * 3.7, w = cos(a) * 3.7; k.tubo([[x * 0.976, 8 + x * 0.208 - w * 0.296, x * 0.064 + w * 0.955], C], 0.03, { lati: 3, t: 'nero', linea: 0.4 }); } });
        k.oggetto({ x: 3.6, z: -0.8, ry: 0.4 }, () => { k.cassa(1, { t: 'carta/tinta' }); k.cassa(0.7, { x: 0.9, z: 0.5, ry: 0.5, t: 'chiaro/tinta' }); });
      });
    },
    vivo(A) {
      const L = A.L, Z = A.lastre;
      // il mare del villaggio
      A.acqua(2, { toni: ['scuro', 'tinta', 'carta', 'nero'], corsa: 0.5 }, (k) => k.macchia([[1.7, -5.4], [9.3, -5.2], [9.3, -1.6], [7.4, 4.7], [3.9, 10.1], [1.7, 12], [0.3, 8.2], [2.9, 3.2], [2.3, -1.4]], { alta: 0.1 }));
      { const q = [-15.3 + 7.5 * cos(0.1974) + 0.45 * sin(0.1974), 0.6 - 7.5 * sin(0.1974) + 0.45 * cos(0.1974)]; A.scritta(0, '09', { x: q[0], y: 0.1, z: q[1], rx: -PI / 2, ry: 0.1974, alta: 3, tono: 'carta' }); }
      // il radar sul bunker
      const radar = A.mobile(1, { x: -5.6, y: 5.1, z: -6.6 }, (k) => { k.tubo([[0, 0, 0], [0, 1.3, 0]], 0.14, { lati: 5, t: 'nero' }); k.gruppo({ y: 1.9, rx: -0.5 }, () => { spicchi(k, [[1.9, 0.5], [1.4, 0.16], [0, 0]], 8, ['carta/tinta', 'chiaro/tinta'], { rx: PI / 2 }); k.tubo([[0, 0, 0], [0, 0, 1.1]], 0.05, { lati: 3, t: 'nero' }); k.box(0.24, 0.24, 0.24, { y: -0.12, z: 1.1, t: 'carta', luce: 1 }); }); });
      // la girante del mulino
      const mulino = A.mobile(4, { x: 2.6, y: 9.1, z: -4.6, ry: 0.62 }, (k) => { k.prisma(8, 0.34, 0.34, 0.5, { rx: PI / 2, z: 0.2, t: 'nero' }); for (let i = 0; i < 14; i++) k.gruppo({ rz: (i / 14) * PI * 2, z: 0.6 }, () => k.sagoma([[-0.1, 0.5], [0.1, 0.5], [0.42, 2.5], [-0.3, 2.5]], 0.06, { ry: 0.4, t: i % 2 ? 'carta/chiaro' : 'chiaro/tinta' })); k.anello(1.5, 0.05, { z: 0.6, lati: 4, giri: 14, t: 'nero', linea: 0.5 }); });
      // la cassa appesa al paracadute, nel varco tra i pini
      const cassa = A.mobile(5, { x: -3.4, y: 5.4, z: 0.4 }, (k) => { k.gruppo({ y: -2.5 }, () => { k.box(1.5, 1.25, 1.5, { t: 'carta/tinta' }); k.box(1.56, 0.18, 1.56, { y: 0.54, t: 'nero', linea: 0 }); k.box(0.18, 1.29, 1.56, { t: 'nero', linea: 0 }); k.box(0.46, 0.46, 0.06, { y: 0.06, z: 0.78, x: 0.44, t: 'tinta', linea: 0, luce: 1 }); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.tubo([[a * 0.7, 1.25, b * 0.7], [0, 2.5, 0]], 0.03, { lati: 3, t: 'nero', linea: 0.4 }); }); });
      // il fumo delle due torri: una colonna di sbuffi in scala, sempre più grandi; crescendo tutta insieme dal fondo della
      // bocca ogni sbuffo sale e si gonfia fino al posto di quello sopra, e in cima si sbriciola
      const fumo = (x, y, zz) => A.mobile(3, { x, y, z: zz, ombra: false }, (k) => { for (let i = 0; i < 12; i++) { const d = 1.6 * Math.pow(CRESCE, i / 2), l = i % 2 ? 1 : -1, c = [d * 0.42 + l * d * 0.04, d * 0.9, l * d * 0.14], r = d * 0.36, t = i % 2 ? 'chiaro/tinta' : 'carta/chiaro';
        if (i < 8) sbuffo(k, r, { x: c[0], y: c[1], z: c[2], ry: l * 0.6, rz: l * 0.25, t }); else for (let j = 0; j < 3; j++) { const a = j * 2.1 + l; sbuffo(k, r * (i < 10 ? 0.58 : 0.3), { x: c[0] + cos(a) * r * 0.55, y: c[1] + sin(a) * r * 0.5, z: c[2] + sin(a * 1.7) * r * 0.5, ry: j, t }); } } });
      const fumi = [fumo(-7.4, 9, -6.2), fumo(0.6, 7.27, -9)];
      // l'aereo da carico: passa lento dietro all'isola
      const aereo = A.mobile(-1, { y: 24, ombra: false }, (k) => { k.gruppo({ t: 'nero' }, () => { k.tubo([[0, 0, -6], [0, 0.3, -3], [0, 0, 0], [0, 0, 3.4], [0, -0.3, 5]], [0.3, 1, 1.3, 1.3, 0.5], { lati: 8 }); k.tronco(15, 2.2, 15, 1.4, 0.24, { y: 1.1, z: 0.6 }); k.sagoma([[-3.2, 0.4], [-5.6, 0.6], [-6.4, 3.4], [-5.4, 3.4]], 0.2, { ry: PI / 2 }); k.box(5.2, 0.16, 1.2, { y: 3.3, z: -5.8 });
        for (const x of [-5.2, -2.7, 2.7, 5.2]) k.tubo([[x, 0.8, 0.2], [x, 0.8, 2.2]], [0.42, 0.36], { lati: 6 }); }); k.box(0.7, 0.3, 0.1, { y: 0.4, z: 4.5, rx: -0.5, t: 'carta', linea: 0, luce: 1 }); });
      // il fronte del temporale: un arco di nubi basse a blocchi lontano dietro l'isola, che gira con chi guarda e non gli
      // passa mai davanti; le saette gli stanno attaccate: lame di carta a zigzag bordate di nero
      const nubi = A.mobile(-1, { ombra: false }, (k) => { const r = k.rnd; [-1.04, -0.78, -0.52, -0.3, -0.06, 0.18, 0.42, 0.66, 0.9, 1.1].forEach((a, i) => { const q = i % 2 ? 92 : 106, w = r.tra(13, 21), l = r.segno();
        k.gruppo({ x: sin(a) * q, y: (i % 2 ? -47 : -41) + r.tra(-1.5, 1.5), z: -cos(a) * q, ry: -a }, () => { k.box(w, 2.4, 8, { t: 'tinta/nero' }); k.box(w * 0.68, 2.6, 7, { x: l * w * 0.1, y: 2.4, t: 'chiaro/scuro' }); k.box(w * 0.4, 2.4, 5.6, { x: l * w * 0.18, y: 5, t: 'carta/tinta' }); k.box(w * 0.2, 1.8, 4, { x: -l * w * 0.02, y: 7.4, t: 'carta/chiaro' });
          k.box(w * 0.3, 1.7, 6, { x: -l * w * 0.6, y: 0.5, t: 'chiaro/scuro' }); k.box(w * 0.18, 1.5, 4.4, { x: l * w * 0.68, y: 1.2, t: 'tinta/nero' }); }); }); });
      const saette = A.mobile(-1, { ombra: false, bordo: 0.1, dove: nubi }, (k) => { const C = [[0, 0], [-3, -11], [2.6, -12.6], [-1, -24.6], [3.8, -26], [1.4, -37]], W = [3.6, 3.3, 3, 2.2, 1.8, 0];
        [-0.62, -0.3, 0.52].forEach((a, i) => k.gruppo({ x: sin(a) * 55, y: 26 + (i % 2) * 3, z: -cos(a) * 55, ry: -a }, () => { const m = i % 2 ? -1 : 1, lama = (g) => C.map((p, j) => [(p[0] - (W[j] + g) * 0.3) * m, p[1] - (W[j] + g) * 0.27]).concat(C.slice().reverse().map((p, j) => [(p[0] + (W[5 - j] + g) * 0.3) * m, p[1] + (W[5 - j] + g) * 0.27]));
          k.sagoma(lama(1.1), 0.1, { z: -0.3, t: 'nero', linea: 0 }); k.sagoma(lama(0), 0.1, { t: 'carta', linea: 0, luce: 1 });
          const ramo = (g, o) => k.sagoma([[-0.3 - g, 0.3 + g], [5 + g, -6 + g], [4.5, -11 - g * 2], [3.7 - g, -6.6], [0.2 - g, -1.8 - g]].map((p) => [(C[2][0] + p[0]) * m, C[2][1] + p[1]]), 0.1, o); ramo(0.6, { z: -0.3, t: 'nero', linea: 0 }); ramo(0, { t: 'carta', linea: 0, luce: 1 }); })); });
      const cam = L.camera.cam.position;
      const faro = M.fascio(L, { da: [Z[2].c[0] + 7.9, Z[2].y + 10.8, Z[2].c[1] + 1.9], a: [0, 0, 0], r1: 0.7, r2: 7, tono: 'carta', forza: 0.5, dietro: 0 });
      M.polvere(L, { tipo: 'foglie', n: 40, area: [12, 9, 12], centro: [Z[5].c[0], Z[5].y + 4, Z[5].c[1]], vel: [1.2, -0.8, 0.5], grande: 0.2, toni: ['nero', 'chiaro', 'tinta', 'nero'], dove: A.gruppi[5] });
      let notte = 0;
      return { ora(n) { notte = n; }, aggiorna(dt, t) {
        radar.rotation.y = t * 0.9; mulino.rotation.z = -t * 1.3;
        cassa.rotation.z = sin(t * 1.1) * 0.2; cassa.rotation.x = sin(t * 0.8 + 1) * 0.1;
        fumi.forEach((m, i) => { m.scale.setScalar((i ? 0.82 : 1) * Math.pow(CRESCE, (t * 0.12 + i * 0.37) % 1)); m.rotation.y = 0.9 + sin(t * 0.23 + i) * 0.1; });
        const a = -t * 0.07 + 1.9; aereo.position.set(-4 + sin(a) * 17, 17 + sin(t * 0.2) * 1.2, -7 + cos(a) * 17); aereo.rotation.y = a - PI / 2; aereo.rotation.z = -0.16;
        nubi.rotation.y = Math.atan2(cam.x, cam.z); const q = (t * 0.6) % 1, n = Math.floor(t * 0.6); saette.visible = q < 0.42 && sin(q * 60) > -0.4; saette.rotation.y = ((n * 7) % 5) * 0.07 - 0.14;
        const b = t * 0.5 - 2.2; faro.a.set(faro.da.x + sin(b) * 34, faro.da.y - 5, faro.da.z + cos(b) * 34); faro.forza(A.chiuse.has(2) ? 0 : 0.5 + notte * 1.1);
      } };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
