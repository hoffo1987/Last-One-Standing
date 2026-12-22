/* Last One Standing — Terre Desolate (src/mondo/arene/wasteland.js).
 * Il colosso: una testa ciclopica con la maschera antigas, mezza sepolta in una duna dietro l'isola. Respira dal tubo, che
 * serpeggia nelle spaccature fra le lastre, e guida: una mano di metallo esce dalla sabbia e stringe un volante.
 * Dappertutto x va a destra sullo schermo e z verso la camera di base: ogni gruppo gira di AZ. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const AZ = 0.62, C = Math.cos(AZ), N = Math.sin(AZ), P = Math.PI;
  const q = (d, f) => [d * C + f * N, f * C - d * N];                                 // da (destra, verso camera) a (x, z) del mondo
  const [TX, TZ] = q(-7, -38), [VX, VZ] = q(23.5, -28), TY = 15.5, VY = 20, S = 1.08;     // la testa e il volante
  const cerchio = (y, w, f, b, e, n) => Array.from({ length: n || 14 }, (_, i) => { const a = (i / (n || 14)) * P * 2, s = Math.sin(a), c = Math.cos(a), g = (v) => Math.sign(v) * Math.pow(Math.abs(v), e || 0.8); return [g(s) * w, y, g(c) * (c > 0 ? f : b)]; });
  // il tubo a soffietto: anelli larghi e gole strette, lungo una linea morbida per i punti dati
  const liscia = (p, passo) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]) / passo)); for (let j = 0; j < n; j++) { const t = j / n; o.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); } } o.push(p[p.length - 1]); return o; };
  const soffietto = (k, p, r0) => { const l = liscia(p, 0.62 * (r0[1] || r0) / 1.6); for (let i = 0; i + 2 < l.length; i += 2) { const r = r0[1] ? M.lerp(r0[0], r0[1], i / l.length) : r0; k.arto([l[i], l[i + 1]], [r, r], { t: 'carta/scuro', lati: 8, linea: 0.8 }); k.arto([l[i + 1], l[i + 2]], [r * 0.76, r * 0.76], { t: 'nero', lati: 8, linea: 0 }); } };
  const gomma = (k, r, o) => k.gruppo(o, () => { k.anello(r, r * 0.4, { t: 'scuro/nero', giri: 12, lati: 6 }); k.prisma(8, r * 0.62, r * 0.62, r * 0.3, { rx: P / 2, z: -r * 0.15, t: 'carta/tinta' }); });

  M.arena('wasteland', {
    terra: 'tinta/nero', bordo: 'carta/chiaro', fianco: 'nero', fianco2: 'scuro/nero', sentiero: 'nero', ponte: 'carta/scuro', segno: 'nero', bandiere: ['nero', 'scuro/nero'], linea: 2.2, fune: 4.6,
    cielo: { dipinto: null, disegno: 'raggi', disco: [-0.09, 0.19, 0.4] }, sole: [0.62, 0.8, 0.36], luna: [-0.35, 0.6, 0.62],
    pose: { base: { o: [-5.6, 12.6, -7.7], r: 132, az: AZ, el: 0.4, fov: 30, asp: 1.36 }, bassa: { o: [-5, 14, -6], r: 126, az: 0.46, el: 0.2, fov: 30, asp: 1.3 }, alta: { o: [-3, 0, -4], r: 104, az: AZ, el: 0.95, fov: 30, asp: 1.2 } },
    zone: [
      { alta: 3, terra: 'scuro/nero', segno: 'carta', piazza: [...q(-1.6, 2.4), 3], distanza: 38 },                     // discarica
      { alta: -2.4, terra: 'carta/chiaro', piazza: [...q(2.2, 1.8), 3], distanza: 62 },                                    // autostrada spezzata
      { alta: 0.4, terra: 'tinta/scuro', piazza: [...q(0.4, 3.8), 2.7], distanza: 38 },                                // raffineria
      { alta: 4.2, terra: 'carta/chiaro', piazza: [...q(2.8, 1.4), 3], distanza: 38 },                                   // città fantasma
      { alta: 4.8, terra: 'tinta/scuro', piazza: [...q(0.6, 2.8), 2.8], distanza: 38 },                          // cratere
      { alta: -0.4, terra: 'scuro/nero', segno: 'carta', piazza: [...q(1.6, 5), 2.9], distanza: 38 },                    // diga
      { alta: -1.2, terra: 'nero', segno: 'carta', piazza: [...q(-1.6, 4.6), 3], distanza: 36 },                          // deposito
    ],
    costruisci(k, A) {
      const zona = (i, fn) => A.zona(i, (z) => k.gruppo({ ry: AZ }, () => fn(z)));
      // DISCARICA — la gru a calamita; il cubo d'automobile appeso dondola (vedi vivo)
      zona(0, () => {
        k.oggetto({ x: 8.4, z: -5.4 }, () => { k.prisma(8, 2.4, 2.2, 0.8, { t: 'nero' }); k.tronco(3.4, 3, 3, 2.6, 2.8, { x: 0.8, y: 0.8, t: 'tinta/nero' }); k.box(1.4, 1.2, 0.2, { x: -0.1, y: 1.8, z: 1.45, t: 'carta', linea: 0, luce: 1 });
          const a = [-0.6, 1.6], b = [-6, 13.4], g = (u, l, z) => [a[0] + (b[0] - a[0]) * u + l * (1 - u * 0.6), a[1] + (b[1] - a[1]) * u + l * 0.45 * (1 - u * 0.6), z]; for (const l of [-0.8, 0.8]) k.tubo([g(0, l, 0), g(1, l, 0)], 0.3, { t: 'nero', lati: 4 }); for (let i = 0; i < 7; i++) k.tubo([g(i / 7, i % 2 ? 0.8 : -0.8, 0), g((i + 1) / 7, i % 2 ? -0.8 : 0.8, 0)], 0.2, { t: 'nero', lati: 4, linea: 0 }); k.tubo([[2.2, 3.4, 0], [2.4, 6, 0], g(1, 0, 0)], 0.1, { t: 'nero', lati: 3, linea: 0 }); });
      });
      zona(0, (z) => z.segni({ n: 14, t: 'carta', lungo: 1.1, largo: 0.12 }));
      // AUTOSTRADA SPEZZATA — il cavalcavia sale verso il vuoto e finisce; il camion è già metà di là
      zona(1, () => {
        const st = [[1.4, -0.2, -3.4], [-3, 0.4, -3], [-8, 2, -1.6], [-13, 4, 0.8], [-17.4, 5.6, 4]], L = liscia(st, 1.5);
        k.oggetto({ x: -4, z: -3 }, () => k.gruppo({ x: 4, z: 3 }, () => {
          const orlo = L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz); return [p, -dz / l, dx / l]; }), at = (o, s, y) => [o[0][0] + o[1] * s, o[0][1] + y, o[0][2] + o[2] * s];
          k.pelle(orlo.map((o) => [at(o, -2.5, 0.75), at(o, -2.2, 0.75), at(o, -2.2, 0.1), at(o, 2.2, 0.1), at(o, 2.2, 0.75), at(o, 2.5, 0.75), at(o, 2.5, -0.5), at(o, 1.4, -1.3), at(o, -1.4, -1.3), at(o, -2.5, -0.5)]), { t: 'carta/nero' });
          for (let i = 0; i < L.length - 1; i++) { const a = orlo[i], b = orlo[i + 1]; k.facce([[at(a, -2.1, 0.16), at(a, 2.1, 0.16), at(b, 2.1, 0.16), at(b, -2.1, 0.16)].reverse(), [at(a, -2.1, 0.16), at(a, 2.1, 0.16), at(b, 2.1, 0.16), at(b, -2.1, 0.16)]], { t: 'nero', linea: 0 }); if (i % 2) k.facce([[at(a, -0.16, 0.22), at(a, 0.16, 0.22), at(b, 0.16, 0.22), at(b, -0.16, 0.22)].reverse(), [at(a, -0.16, 0.22), at(a, 0.16, 0.22), at(b, 0.16, 0.22), at(b, -0.16, 0.22)]], { t: 'carta', linea: 0 }); }
          for (const [x, y, z] of [[-6.4, 1.4, -2.2], [-11.4, 3.3, 0]]) k.gruppo({ x, z, ry: 0.5 }, () => { k.tronco(1.5, 1.5, 1.1, 1.1, y - 1.2, { t: 'nero' }); });
          const f = orlo[orlo.length - 1]; for (const s of [-1.8, -0.7, 0.5, 1.7]) k.tubo([at(f, s, -0.5), [f[0][0] - 1.2 - (s > 0 ? 0.5 : 0), f[0][1] - 0.5, f[0][2] + s * 0.9 + 0.5], [f[0][0] - 1.8, f[0][1] - 1.3, f[0][2] + s + 0.6]], 0.12, { t: 'nero', lati: 4, linea: 0 });
          k.gruppo({ x: -17.4, y: 6.4, z: 4, ry: -P / 2 + 0.63, rx: 0.3 }, () => { k.box(2.9, 3.4, 7, { y: 0.6, z: -3, t: 'carta/tinta' }); k.box(3, 0.8, 7.1, { y: 1.7, z: -3, t: 'tinta/nero', linea: 0 }); k.pelle([[0.4, 3.9], [1.8, 4], [2, 3.7], [3.7, 2.9]].map(([y, z]) => [[-1.4, y, z], [1.4, y, z], [1.4, y, 0.9], [-1.4, y, 0.9]]), { t: 'nero' }); k.facce([[[-1.1, 2.1, 3.75], [1.1, 2.1, 3.75], [1.1, 3.4, 3.14], [-1.1, 3.4, 3.14]]], { t: 'carta', linea: 0, luce: 1 }); k.box(3, 0.4, 0.4, { y: 0.4, z: 4, t: 'carta/tinta' }); for (const l of [-1, 1]) { k.box(0.6, 0.5, 0.2, { x: l * 0.9, y: 1, z: 3.95, t: 'carta', luce: 1, linea: 0 }); for (const z of [2.7, -1.4, -5]) k.prisma(9, 0.95, 0.95, 0.5, { x: l * 1.35 - 0.25, y: 0.3, z, rz: -P / 2, t: 'nero' }); } });
        }));
      });
      zona(1, (z) => z.segni({ n: 26, t: 'nero', lungo: 2, largo: 0.16, verso: 0.9 }));
      // RAFFINERIA — la pompa a testa di martello: qui il cavalletto e la manovella (il bilanciere è in vivo)
      zona(2, () => k.oggetto({ x: 0.6, z: -3.2, ry: -0.3, s: 1.2 }, () => {
        k.box(8.4, 0.6, 2.8, { t: 'nero' }); for (const s of [-1, 1]) for (const l of [-1.7, 1.7]) k.arto([[l, 0.5, s * 1.1], [0, 6.2, s * 0.5]], [0.46, 0.36], { t: 'carta/tinta', lati: 4 });
        k.box(2.4, 1.9, 2.2, { x: 3, y: 0.6, t: 'carta/tinta' }); k.prisma(6, 0.8, 0.6, 1.5, { x: -4.5, y: 0, t: 'carta/tinta' }); }));
      zona(2, (z) => z.segni({ n: 16, t: 'nero', lungo: 1.2, largo: 0.14 }));
      // CITTÀ FANTASMA — l'insegna del motel, una freccia grande come un palazzo che indica la piazza
      zona(3, () => k.oggetto({ x: 6.8, z: -4.4, rz: -0.08, ry: -0.12 }, () => {
        const f = [[4.4, 5.8], [4.4, 10], [-2.4, 10], [-4, 8.6], [-4, 4.8], [-5.4, 4.8], [-2.9, 1.8], [-0.4, 4.8], [-1.8, 4.8], [-1.8, 5.8]], g = (m) => f.map(([x, y]) => [x + (x < -3 ? m : x > 0 ? -m : x < -2 ? m * 0.4 : x < -1 ? -m * 0.8 : -m * 1.6), y + (y > 8 ? -m : y < 2 ? m * 1.5 : y > 5 ? (x > 0 || x > -2 ? m : -m * 0.2) : m * 0.7)]);
        for (const x of [0.4, 3]) k.box(0.6, 6.4, 0.6, { x, z: -0.2, t: 'nero' });
        k.sagoma(f, 1, { t: 'carta/tinta' }); k.sagoma(g(0.42), 1.16, { t: 'nero', linea: 0 }); const b = g(0.75);
        b.forEach((a, i) => { const d = b[(i + 1) % b.length], l = Math.hypot(d[0] - a[0], d[1] - a[1]), n = Math.max(1, Math.round(l / 0.85)); for (let j = 0; j < n; j++) k.box(0.3, 0.3, 0.3, { x: a[0] + (d[0] - a[0]) * j / n, y: a[1] + (d[1] - a[1]) * j / n - 0.15, z: 0.6, t: 'carta', linea: 0, luce: 1 }); }); }));
      zona(3, (z) => z.segni({ n: 24, t: 'nero', lungo: 1.4, largo: 0.14, verso: 0.2 }));
      // CRATERE — tre anelli di terra e la bomba piantata nel centro, che nessuno ha il coraggio di toccare
      zona(4, () => { k.oggetto({ x: -3.6, z: -4 }, () => {
        [[2.6, 1.1], [4.3, 0.8], [5.9, 0.5]].forEach(([r, h], j) => k.tornito([[r - 0.7, 0], [r, h], [r + 0.9, 0]], 11 + j * 2, { t: j % 2 ? 'tinta/scuro' : 'carta/scuro' }));
        k.gruppo({ y: -1, rz: 0.26, rx: 0.1 }, () => { k.tornito([[0.5, 0], [1.6, 1.6], [2.1, 3.6], [1.9, 6], [0.9, 8.8], [0.7, 9.4]], 10, { t: 'tinta/nero' }); k.tornito([[2.14, 3.7], [2.1, 4.5]], 10, { t: 'carta', linea: 0 }); for (let i = 0; i < 4; i++) k.gruppo({ ry: i * P / 2 + 0.5 }, () => k.sagoma([[0.7, 7.2], [2.7, 8.8], [2.7, 10.8], [0.6, 9.8]], 0.24, { t: 'carta/nero' })); k.tornito([[2.7, 9.2], [2.7, 10.6], [2.5, 10.6], [2.5, 9.2]], 10, { t: 'tinta/nero' }); }); }); });
      // DIGA — un muro curvo, una crepa a saetta e il filo d'acqua che ne esce
      zona(5, () => k.oggetto({ x: -1.4, z: -3 }, () => {
        const s = []; for (let i = 0; i <= 10; i++) { const a = -1.05 + i * 0.21, d = (r, y) => [Math.sin(a) * r, y, 5.6 - Math.cos(a) * r]; s.push([d(6, 0), d(7, 6.4), d(6.5, 6.4), d(6.5, 7.2), d(8, 7.2), d(8.4, 0)]); } k.pelle(s, { t: 'carta/scuro' });
        for (let i = 0; i < 5; i++) { const a = -0.84 + i * 0.42; if (i !== 2) k.gruppo({ x: Math.sin(a) * 6.4, z: 5.6 - Math.cos(a) * 6.4, ry: -a, rx: -0.15 }, () => k.box(0.5, 5.6, 0.5, { t: 'tinta/nero' })); }
        k.gruppo({ z: -0.38, rx: -0.155 }, () => k.sagoma([[-0.2, 0.2], [0.5, 1.7], [0.1, 1.9], [0.9, 3.8], [0.3, 4], [0.7, 6.4], [-0.5, 4.4], [-0.1, 4.2], [-0.9, 2.2], [-0.3, 2.1], [-0.9, 0.2]], 0.3, { t: 'nero', linea: 0 })); }));
      // DEPOSITO — il portellone tondo di un caveau, socchiuso su una luce accesa
      zona(6, () => k.oggetto({ x: 6, z: -1, ry: -0.3 }, () => {
        k.tronco(10.5, 6.4, 8.2, 4, 7.4, { z: -3.4, t: 'scuro/nero' }); k.gruppo({ y: 3.7 }, () => { k.prisma(16, 4.2, 4.2, 1, { rx: P / 2, z: -0.4, t: 'tinta/nero' }); k.prisma(16, 3.2, 3.2, 0.1, { rx: P / 2, z: 0.62, t: 'carta', linea: 0, luce: 1 }); k.prisma(16, 3.3, 3.3, 0.1, { rx: P / 2, z: 0.6, t: 'nero', linea: 0 });
          k.gruppo({ x: 3.6, z: 0.9, ry: 0.95 }, () => k.gruppo({ x: -3.6 }, () => { k.prisma(16, 3.5, 3.5, 1.1, { rx: P / 2, t: 'carta/scuro' }); k.prisma(16, 2.5, 2.5, 0.3, { rx: P / 2, z: 1.1, t: 'tinta/nero' }); k.anello(1.5, 0.18, { z: 1.8, t: 'nero', giri: 12, lati: 4 }); for (let i = 0; i < 3; i++) k.gruppo({ z: 1.7, rz: i * P / 3 + 0.2 }, () => k.box(0.26, 3, 0.24, { y: -1.5, t: 'nero', linea: 0 })); for (let i = 0; i < 8; i++) k.prisma(5, 0.3, 0.3, 0.4, { x: Math.sin(i * P / 4) * 3, y: Math.cos(i * P / 4) * 3, z: 1.1, rx: P / 2, t: 'nero', linea: 0 }); })); }); }));
      zona(6, (z) => z.segni({ n: 18, t: 'carta', lungo: 1.3, largo: 0.12 }));
      // IL TUBO — scende dal filtro ed entra ed esce dalle spaccature, come un serpente: ogni ansa cade con la sua lastra
      const tubo = (i, p) => k.gruppo({ ry: AZ, zona: i, rit: 0.6 }, () => { k.st.perno = [...q(p[1][0], p[1][2])].reduce((a, v, j) => (j ? [a[0], p[1][1], v] : [v]), []); soffietto(k, p, 1.3); });
      tubo(3, [[-3.6, 1, -13], [-4.2, 5.2, -11.6], [-4.8, 5.9, -9], [-5.6, 4, -6.6], [-6.4, -1, -5.4]]);
      tubo(5, [[-7.4, -3, -2.6], [-8.4, 0.6, -1], [-9.4, 1.3, 2.4], [-9.8, 0.6, 5.6], [-9.2, -4, 7.6]]);
      // LA DUNA — la scheggia di deserto in cui è sepolto: un'onda di sabbia col filo netto, chiara al sole e nera dietro
      k.gruppo({ ry: AZ, rit: 0.3 }, () => { k.st.perno = [TX, -30, TZ];
        const duna = (x, z, w, l, h, s) => k.pelle([0, 0.14, 0.34, 0.6, 0.84, 1].map((u) => { const e = Math.pow(Math.sin(P * Math.min(1, u * 0.94 + 0.03)), 0.7), c = x + Math.sin(u * 3.4 + 0.4) * w * 0.42 * s; return [[x - w * e, -3, z + (u - 0.5) * l], [c, h * e - 3, z + (u - 0.5) * l + 1], [x + w * e, -3, z + (u - 0.5) * l]]; }), { t: 'carta/scuro' });
        duna(-24, -34, 13, 24, 11, 1); duna(-4, -31, 13, 20, 8, -1); duna(16, -34, 14, 26, 12, 1); duna(33, -31, 12, 18, 7.5, 1); duna(45, -38, 12, 20, 10, -1);
        k.pelle([[-46, 0, 3, -5], [-34, 4, 12, -14], [-14, 5, 14, -20], [6, 5, 14, -17], [28, 5, 13, -22], [45, 4, 12, -15], [58, 0, 2, -6]].map(([x, a, d, y]) => [[x, -2.8, -35 + d], [x, -2.8, -35 - d], [x, -5, -35 - d * 0.9], [x + 2, y, -36], [x, -5, -35 + d * 0.95]]), { t: 'scuro/nero' }); });
    },
    vivo(A) {
      // LA MASCHERA
      const testa = A.mobile(-1, { x: TX, y: TY, z: TZ, ry: AZ, s: S, bordo: 2.6 }, (k) => {
        k.pelle([cerchio(-15, 6, 6, 6), cerchio(-9, 9.4, 8, 8.5), cerchio(-3, 12, 9.6, 11), cerchio(3, 13, 9.8, 12.6), cerchio(8.4, 12, 8.6, 12.4), cerchio(12.6, 8.8, 5.6, 10), cerchio(15, 4, 1.4, 6)], { t: 'tinta/nero' });       // il cappuccio
        const viso = (y, w, f, z) => Array.from({ length: 9 }, (_, i) => { const a = -P / 2 + (i / 8) * P; return [Math.sin(a) * w, y, z + Math.cos(a) * f]; });                                                                  // la gomma
        k.pelle([viso(-13, 4.6, 6, 4.4), viso(-9.4, 8, 7.4, 4), viso(-4, 11.2, 8, 3.4), viso(1.6, 12.2, 8.4, 3), viso(6.4, 11.6, 8, 2.6), viso(8.8, 8.4, 7, 2.2)], { t: 'scuro/nero' });
        for (const s of [-1, 1]) {
          k.gruppo({ x: s * 5.5, y: 1.8, z: 9.2, ry: s * 0.36, rx: 0.04 }, () => { k.tornito([[5.4, -1.6], [5.6, 1], [5, 2], [4.1, 2], [4, 1]], 16, { rx: P / 2, t: 'carta/scuro' }); k.prisma(16, 4.1, 4.1, 0.2, { rx: P / 2, z: 0.9, t: 'nero', linea: 0 }); for (let i = 0; i < 8; i++) k.prisma(5, 0.34, 0.34, 0.4, { x: Math.sin(i * P / 4 + 0.2) * 4.8, y: Math.cos(i * P / 4 + 0.2) * 4.8, z: 1.9, rx: P / 2, t: 'nero', linea: 0 }); });
          k.arto([[s * 0.8, 4.6, 12.6], [s * 5.4, 7.2, 12.4], [s * 11.6, 9.4, 6.4]], [[1.2, 1.1], [1.5, 1.7], [0.6, 0.5]], { t: 'scuro/nero', lati: 6 });                         // le sopracciglia di gomma: arrabbiato
          k.arto([[s * 10.6, 2.6, 8], [s * 13.2, 3.4, 1], [s * 11.6, 4.4, -7]], [[0.4, 1.3], [0.4, 1.3], [0.4, 1.3]], { t: 'nero', lati: 4, fase: P / 4 }); k.arto([[s * 9, -7, 8], [s * 11.6, -5.4, 1], [s * 10.4, -4, -7]], [[0.4, 1.1], [0.4, 1.1], [0.4, 1.1]], { t: 'nero', lati: 4, fase: P / 4 });
          k.gruppo({ x: s * 8.2, y: -7, z: 9, ry: s * 0.75, rx: 0.2 }, () => { k.prisma(10, 2.9, 2.9, 2.6, { rx: P / 2, t: 'carta/tinta' }); k.prisma(10, 2.2, 2.2, 0.2, { rx: P / 2, z: 2.6, t: 'nero', linea: 0 }); }); }
        k.gruppo({ y: -2.6, z: 10.4, rx: 0.3 }, () => { k.tornito([[4.9, -2], [4.4, 1.6], [4.7, 1.7], [4.7, 3.2], [4, 3.4], [3.6, 4.4]], 14, { rx: P / 2, t: 'tinta/nero' }); for (let i = 0; i < 7; i++) k.prisma(5, 0.36, 0.36, 0.5, { x: Math.sin(i * P * 2 / 7) * 4.7, y: Math.cos(i * P * 2 / 7) * 4.7, z: 2.3, rx: P / 2, t: 'nero', linea: 0 }); });   // il collare
        soffietto(k, [[0, -3.8, 14.4], [-0.3, -5.6, 18.6], [-1.6, -9.6, 21.4], [-4, -15, 21.6], [-5.6, -21, 20], [-6, -27, 19]], [3.5, 2.2]);
        k.arto([[0, 6.4, 11.4], [0, 11.6, 8.6], [0, 15.2, 3.4]], [[1.1, 0.5], [1.1, 0.5], [1.1, 0.5]], { t: 'nero', lati: 4, fase: P / 4 }); k.box(2.6, 1.6, 0.5, { y: 9.4, z: 10.3, rx: -0.5, t: 'carta/scuro' });
        // la cresta: lamiere strappate e gomme infilzate, dalla fronte alla nuca
        [[0.92, 6.4, 1.2], [0.5, 9.4, 0], [0.06, 9.6, -0.6], [-0.38, 9.8, 0.2], [-0.8, 6.8, 1.4]].forEach(([rz, h, z], i) => k.gruppo({ x: -rz * 3, y: 10.5, z, rz, rx: -0.16, ry: i % 2 ? 0.3 : -0.2 }, () => k.sagoma([[-1.7, 0], [1.7, 0], [2.1, h * 0.55 + 2], [1.2, h * 0.6 + 2], [1.5, h + 2.6], [-0.2, h * 0.86 + 2], [-0.9, h + 4], [-2.1, h * 0.62 + 2]], 0.6, { t: ['scuro/nero', 'nero', 'tinta/nero', 'nero', 'scuro/nero'][i] })));
        k.gruppo({ x: -0.6, y: 17.4, z: -0.4, rx: 0.42, rz: 0.24 }, () => { k.anello(3.4, 1.3, { rx: P / 2, t: 'nero', giri: 16, lati: 6 }); k.anello(3.3, 0.5, { rx: P / 2, y: 1.1, t: 'carta', giri: 16, lati: 4, linea: 0 }); for (let i = 0; i < 12; i++) k.gruppo({ ry: i * P / 6 }, () => k.box(0.9, 1.5, 0.7, { y: -0.75, z: 4.6, t: 'nero' })); });
      });
      const iridi = [-1, 1].map((s) => A.mobile(-1, { x: s * 5.5, y: 1.8, z: 9.2, ry: s * 0.36, rx: 0.04, dove: testa, bordo: 1.4, ombra: false }, (k) => {
        k.prisma(12, 2.5, 2.3, 0.2, { rx: P / 2, z: 1.1, t: 'tinta/tinta', linea: 0 }); k.prisma(10, 1.45, 1.35, 0.2, { rx: P / 2, z: 1.25, t: 'carta', linea: 0, luce: 1 });
        if (s > 0) [[0.4, 2.6], [1.7, 3.2], [2.9, 2.2], [4.1, 3.4], [5.3, 2.8]].forEach(([a, l]) => k.gruppo({ z: 1.55, rz: a }, () => k.sagoma([[-0.3, 0], [0.1, l * 0.5], [-0.25, l * 0.55], [0.1, l * 1.15], [0.12, l * 0.5], [0.3, l * 0.42], [0.2, 0]], 0.1, { t: 'carta', linea: 0 }))); }));
      // LA MANO SUL VOLANTE — tutto gira attorno al piantone: il gomito resta sotto la sabbia
      const R = 8.6, volante = A.mobile(-1, { x: VX, y: VY, z: VZ, ry: AZ, bordo: 2.4 }, (k) => {
        k.anello(R, 0.95, { t: 'nero', giri: 28, lati: 7 }); k.prisma(10, 2, 1.6, 1.2, { rx: P / 2, z: -0.4, t: 'tinta/nero' }); for (const a of [P, P * 0.36, -P * 0.36]) k.gruppo({ rz: -a }, () => k.sagoma([[-0.8, 1.2], [0.8, 1.2], [0.6, R - 0.6], [-0.6, R - 0.6]], 0.6, { t: 'scuro/nero' }));
        k.gruppo({ rz: 0.32 }, () => k.gruppo({ x: R }, () => {                                                                     // x: in fuori, y: lungo la corona, z: verso chi guarda
          k.pelle([[[1.2, -3.6, -1.6], [1.2, 3.6, -1.6], [2.2, 3.6, 1.3], [2.2, -3.6, 1.3]], [[4, -3.9, -2.4], [4, 3.9, -2.4], [4, 3.7, 1.5], [4, -3.7, 1.5]], [[8, -2.5, -2.2], [8, 2.5, -2.2], [8, 2.4, 1.3], [8, -2.4, 1.3]]], { t: 'carta/tinta' });
          k.arto([[4, -3.4, -1.4], [2, -4.6, -2.2], [-0.4, -3.8, -2.3], [-1.6, -2.6, -1.4]], [1.1, 1, 0.85, 0.5], { t: 'carta/tinta', lati: 5 });
          k.arto([[7.6, 0, -0.4], [9.4, -0.6, -0.8]], [[2, 2]].concat([[2.1, 2.1]]), { t: 'nero', lati: 7 });
          k.prisma(6, 1.9, 1.7, 0.35, { x: 5.7, z: 1.25, rx: P / 2, t: 'tinta/nero' }); k.prisma(6, 0.75, 0.75, 0.35, { x: 5.7, z: 1.6, rx: P / 2, t: 'nero', linea: 0 });
          const via = [[8.8, -0.8, -0.8], [10.4, -3.8, -1.8], [10, -12.4, -4], [6.4, -24.4, -7]], lar = [2.4, 3.6, 5, 4.8], su = [0, 0, 1], a = (e) => { const n = Math.min(2, Math.floor(e)), u = e - n; return [via[n].map((v, c) => M.lerp(v, via[n + 1][c], u)), M.lerp(lar[n], lar[n + 1], u)]; };       // l'avambraccio di lamiera, con le fasce
          k.arto(via, lar.map((l) => [l, l * 0.9]), { t: 'carta/scuro', lati: 7, su }); for (const [e, h, t] of [[1.12, 0.22, 'tinta/nero'], [1.95, 0.14, 'nero'], [2.2, 0.06, 'nero']]) { const [p1, l1] = a(e), [p2, l2] = a(e + h); k.arto([p1, p2], [[l1 + 0.6, l1 * 0.9 + 0.6], [l2 + 0.6, l2 * 0.9 + 0.6]], { t, lati: 7, su }); } })); });
      const dita = [0, 1].map((g) => A.mobile(-1, { x: Math.cos(0.32) * R, y: Math.sin(0.32) * R, z: 0, rz: 0.32, dove: volante, bordo: 2 }, (k) => { for (const i of [g, g + 2]) { const y = -2.85 + i * 1.9, l = i === 0 || i === 3 ? 0.92 : 1; [[[2.6, 0.4], [1.8, 2.3]], [[1.6, 2.4], [-1.2 * l, 2.3]], [[-1.4 * l, 2.2], [-2.3 * l, 0]]].forEach(([a, b], j) => k.arto([[a[0], y, a[1]], [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2 + 0.15], [b[0], y, b[1]]], [[0.86, 0.86], [0.92, 0.9], [0.74, 0.74]].map((r) => r.map((v) => v * (1 - j * 0.1))), { t: j === 1 ? 'carta/scuro' : 'carta/tinta', lati: 6 })); } }));
      // il cubo d'automobile, appeso alla calamita
      const [cx, cz] = q(2.4, -5.4), cubo = A.mobile(0, { x: cx, y: 13, z: cz, ry: AZ, s: 1.1 }, (k) => {
        k.tubo([[0, 0.4, 0], [0, -3.6, 0]], 0.2, { t: 'nero', lati: 4 }); k.prisma(12, 2.9, 2.7, 0.8, { y: -4.6, t: 'nero' }); k.prisma(8, 1.2, 0.6, 0.7, { y: -3.8, t: 'nero' });
        k.gruppo({ y: -9.5, ry: 0.3 }, () => { const s = 2.5; k.pelle([[-s, 0], [-s * 0.94, 1.7], [-s * 1.08, 3.2], [-s * 0.96, 5]].map(([w, y], i) => { const a = Math.abs(w); return [[-a, y, a], [-a * 0.1, y + 0.2, a * (i % 2 ? 0.86 : 1.06)], [a, y, a * 0.96], [a * (i % 2 ? 1.1 : 0.9), y, 0], [a, y, -a], [0, y, -a], [-a, y, -a], [-a * (i % 2 ? 0.88 : 1.05), y, 0]]; }), { t: 'tinta/scuro' });
          for (const x of [-1.5, 1.4]) { k.prisma(8, 0.62, 0.62, 0.4, { x, y: 1.6, z: 2.4, rx: P / 2, t: 'nero' }); k.prisma(8, 0.42, 0.42, 0.2, { x, y: 1.6, z: 2.75, rx: P / 2, t: 'carta', luce: 1, linea: 0 }); } k.box(1.5, 0.7, 0.3, { y: 1.2, z: 2.5, t: 'nero', linea: 0 }); k.box(5.2, 0.5, 0.5, { y: 0.2, z: 2.6, rz: 0.06, t: 'nero' }); k.sagoma([[-1.9, 3], [1.8, 2.8], [1.4, 4.4], [-1.4, 4.6]], 0.3, { z: 2.55, t: 'nero', linea: 0 });
          gomma(k, 1.1, { x: 2.6, y: 1.5, z: 0.7, ry: P / 2 }); }); });
      // il bilanciere della pompa
      const [px, pz] = q(0.6, -3.2), pompa = A.mobile(2, { x: px, y: 7.6, z: pz, ry: AZ - 0.3, s: 1.2 }, (k) => { k.tronco(1.1, 1, 1.1, 1, 0.1, { y: -0.6, t: 'nero' }); k.sagoma([[-4.4, -0.5], [-4.4, 0.6], [0, 1], [4.6, 0.5], [4.6, -0.5], [0, -0.7]], 0.9, { t: 'nero' }); k.sagoma([[-3.7, 1.9], [-4.6, 1.8], [-5.5, 0.6], [-5.7, -1], [-5.1, -2.5], [-4.1, -3], [-3.5, -0.8]], 1.5, { t: 'tinta/nero' }); k.box(1.9, 2.4, 2, { x: 4.2, y: -1.8, t: 'nero' }); k.tubo([[-4.9, -2.4, 0], [-4.7, -5.4, 0]], 0.14, { t: 'nero', lati: 4, linea: 0 }); });
      A.scritta(3, 'MOTEL', { ...(([x, z]) => ({ x, z }))(q(7.55, -3.65)), y: 7.95, ry: AZ - 0.12, rz: -0.08, alta: 1.75, tono: 'carta' });
      A.acqua(5, { toni: ['carta', 'carta', 'chiaro', 'carta'], corsa: 3 }, (k) => k.gruppo({ ry: AZ }, () => { k.tubo([[-1.3, 3.2, -2.6], [-1, 3.3, -0.6], [-0.9, 2.4, 1], [-0.8, 0.1, 2]], [0.3, 0.34, 0.4, 0.5], { lati: 6 }); k.chiazza(1.7, { x: -0.8, z: 2.2 }); }));
      const bz = q(13, -35), sbuffo = M.polvere(A.L, { tipo: 'neve', n: 40, grande: 1.7, area: [6, 9, 6], centro: [bz[0], 15, bz[1]], vel: [3.4, 4, -2], toni: ['tinta', 'scuro', 'tinta'], quanta: 0 });
      return {
        aggiorna(dt, t) {
          const f = t * 0.9, r = Math.sin(f); testa.position.y = TY + r * 0.35; testa.rotation.set(0.12 + r * 0.025, AZ + 0.3 + Math.sin(t * 0.27) * 0.1, 0.17 + Math.sin(t * 0.21) * 0.03, 'YXZ');
          iridi.forEach((m) => m.scale.set(1 + r * 0.16, 1 + r * 0.16, 1)); sbuffo.userData.quanta = Math.max(0, -Math.cos(f)) * 0.9;
          volante.rotation.set(-0.12, AZ - 0.25, Math.sin(t * 0.5) * 0.09, 'YXZ'); dita.forEach((m, i) => { const c = (t * 0.35) % 1; m.rotation.y = c < 0.4 ? -Math.max(0, Math.sin(t * 13 + i * 2)) * 0.22 : 0; });
          cubo.rotation.set(Math.sin(t * 0.9) * 0.05, AZ + Math.sin(t * 0.3) * 0.5, Math.sin(t * 0.7) * 0.08); pompa.rotation.set(0, AZ - 0.3, Math.sin(t * 1.3) * 0.24);
        },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
