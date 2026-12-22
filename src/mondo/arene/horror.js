/* Scenario «horror»: una villa maledetta esplosa in stanze che galleggiano. Ogni lastra è una stanza aperta come una casa
 * di bambola: due pareti strappate dietro, il pavimento con il suo disegno, un simbolo gigante. Dietro e in alto la cantina
 * con la volta a costole, il salone e la soffitta (la più alta, a destra); a sinistra la cappella contro la luna; davanti e in
 * basso il cimitero e la biblioteca; al centro la serra sfondata dalla pianta.
 * 0 Cantina · 1 Soffitta · 2 Cappella · 3 Cimitero · 4 Biblioteca · 5 Serra · 6 Salone */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.arena) return;
  const { sin, cos, PI, hypot, atan2, abs } = Math;

  /* ---------- attrezzi di scena ---------- */
  // quota del bordo strappato di una parete: c = [[u, k]…], u lungo il muro (0–1), k frazione dell'altezza
  const quota = (c, u) => { for (let i = 1; i < c.length; i++) if (u <= c[i][0]) { const a = c[i - 1], b = c[i]; return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0] || 1); } return c[c.length - 1][1]; };
  // parete da a a b (in pianta) con la cima strappata; l'interno della stanza è dalla parte (−dz, dx). fn(l, alta) decora la
  // faccia interna: x lungo il muro, y in su, z verso la stanza
  const parete = (k, a, b, h, o, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = hypot(dx, dz), sp = o.sp || 0.5, c = o.cima || [[0, 1], [1, 1]];
    k.oggetto({ x: a[0], z: a[1], ry: atan2(-dz, dx), rit: o.rit }, () => {
      k.sagoma([[0, 0], [l, 0]].concat(c.slice().reverse().map((p) => [p[0] * l, p[1] * h])), sp, { t: o.t || 'scuro/nero' });
      if (o.zoccolo) k.box(l, o.zoccolo, sp + 0.24, { x: l / 2, t: o.tz || 'nero' });
      if (fn) k.gruppo({ z: sp / 2 + 0.03 }, () => fn(l, (x) => quota(c, x / l) * h)); }); };
  // mezzo arco a sesto acuto (lato sinistro, dal piede alla punta): luce w, piedritto hs
  const ogiva = (w, hs, n) => { const p = []; for (let i = 0; i <= n; i++) { const a = ((i / n) * PI) / 3; p.push([w / 2 - w * cos(a), hs + w * sin(a)]); } return p; };
  const spec = (p) => [-p[0], p[1]];
  const arcoAcuto = (k, w, hs, sp, prof, o) => { const E = ogiva(w + sp * 2, hs, 5), I = ogiva(w, hs, 5); k.sagoma([[-w / 2 - sp, 0], ...E, ...E.slice(0, -1).reverse().map(spec), [w / 2 + sp, 0], [w / 2, 0], ...I.map(spec), ...I.slice(0, -1).reverse(), [-w / 2, 0]], prof, o); };
  const pienoAcuto = (k, w, hs, prof, o) => { const I = ogiva(w, hs, 5); k.sagoma([[-w / 2, 0], ...I, ...I.slice(0, -1).reverse().map(spec), [w / 2, 0]], prof, o); };
  // costola spezzata: il lato destro di un arco acuto, dal piede fin dove si è rotta (fino: 1–5)
  const costola = (k, w, hs, sp, prof, fino, o) => { const E = ogiva(w + sp * 2, hs, 5).slice(0, fino + 1).map(spec), I = ogiva(w, hs, 5).slice(0, fino + 1).map(spec); k.sagoma([[w / 2 + sp, 0], ...E, ...I.reverse(), [w / 2, 0]], prof, o); };
  // tratti dritti sul pavimento, tagliati sulla lastra: assi, fughe, piastrelle. ang: verso delle righe, passo: distanza
  const righe = (k, z, o) => { const c = cos(o.ang || 0), s = sin(o.ang || 0), p = o.passo || 1.5, g = o.tratto || 1.3, w = (o.largo || 0.08) / 2, R = z.raggio + 1;
    for (let j = Math.ceil(-R / p); j * p < R; j++) for (let q = -R; q < R; q += g) { const x = c * (q + g / 2) - s * j * p, y = s * (q + g / 2) + c * j * p; if (!z.dentro(x, y, 0.4) || (o.rado && k.rnd() < o.rado) || (o.se && !o.se(x, y))) continue;
      k.triangoliDa([-g / 2, 0, -w, -g / 2, 0, w, g / 2, 0, w, -g / 2, 0, -w, g / 2, 0, w, g / 2, 0, -w], { x, y: o.alta || 0.035, z: y, ry: -(o.ang || 0), t: o.t || 'nero', linea: 0 }); } };
  // scacchiera tagliata sulla lastra
  const scacchi = (k, z, o) => { const c = cos(o.ang || 0), s = sin(o.ang || 0), p = o.passo, h = p / 2;
    for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) { if ((i + j) & 1) continue; const x = (i * c - j * s) * p, y = (i * s + j * c) * p; if (!z.dentro(x, y, p * 0.72) || (o.se && !o.se(x, y, i, j))) continue;
      k.triangoliDa([-h, 0, -h, -h, 0, h, h, 0, h, -h, 0, -h, h, 0, h, h, 0, -h], { x, y: o.alta || 0.035, z: y, ry: -(o.ang || 0), t: o.t || 'nero', linea: 0 }); } };
  // botte coricata, la bocca verso +z
  const botte = (k, r, L, o) => k.gruppo(Object.assign({ y: r + 0.2, rx: PI / 2 }, o), () => { k.tornito([[0, 0], [r * 0.8, 0], [r, L * 0.3], [r, L * 0.7], [r * 0.8, L], [0, L]], 10, { t: 'tinta/scuro' });
    for (const y of [0.2, 0.78]) k.prisma(10, r * 1.02, r * 1.02, L * 0.06, { y: L * y, t: 'nero', linea: 0 }); k.prisma(10, r * 0.6, r * 0.6, 0.05, { y: L, t: 'carta/chiaro', linea: 0 }); k.box(0.16, 0.5, 0.16, { y: L, z: r * 0.45, t: 'nero' }); });
  // ritratto: di giorno gli occhi sono due tagli neri, di notte si accendono
  const ritratto = (k, w, h, o) => k.gruppo(o, () => { k.box(w, h, 0.14, { t: 'carta/chiaro' }); k.box(w - 0.34, h - 0.34, 0.05, { y: 0.17, z: 0.08, t: 'nero', linea: 0 });
    k.sagoma([[-0.3 * w, 0.18], [0.3 * w, 0.18], [0.2 * w, h * 0.42], [0.24 * w, h * 0.62], [0.12 * w, h * 0.82], [-0.12 * w, h * 0.82], [-0.24 * w, h * 0.62], [-0.2 * w, h * 0.42]], 0.04, { z: 0.12, t: 'tinta/scuro', linea: 0 });
    for (const e of [-1, 1]) k.box(w * 0.1, h * 0.04, 0.04, { x: e * w * 0.1, y: h * 0.64, z: 0.15, t: 'nero', luce: 1, linea: 0 }); });
  const lume = (k, o) => k.gruppo(o, () => { k.prisma(5, 0.07, 0.07, 0.42, { t: 'carta/chiaro', linea: 0.6 }); k.cono(0.1, 0.3, { y: 0.42, lati: 4, t: 'carta', luce: 1, linea: 0 }); });
  const baule = (k, o) => k.oggetto(o, () => { k.box(1.7, 0.8, 1.05, { t: 'tinta/scuro' }); k.tronco(1.7, 1.05, 1.5, 0.6, 0.42, { y: 0.8, t: 'tinta/scuro' }); for (const x of [-0.5, 0.5]) k.box(0.16, 1.26, 1.1, { x, t: 'nero', linea: 0 }); k.box(0.3, 0.3, 0.08, { y: 0.56, z: 0.53, t: 'carta', linea: 0 }); });
  // scaffale: largo lungo z, i dorsi dei libri sulla faccia +x (un quadro per libro)
  const scaffale = (k, w, h, o) => k.oggetto(o, () => { const r = k.rnd, toni = ['carta', 'tinta', 'chiaro', 'carta', 'scuro', 'tinta'], n = 5, hr = (h - 0.5) / n;
    k.box(1, h, w, { t: 'nero' }); k.box(1.2, 0.3, w + 0.2, { y: h, t: 'scuro/nero' });
    for (let j = 0; j < n; j++) { const y0 = 0.32 + j * hr; let q = -w / 2 + 0.14; while (q < w / 2 - 0.2) { const l = Math.min(r.tra(0.16, 0.42), w / 2 - 0.14 - q), y1 = y0 + (hr - 0.2) * r.tra(0.62, 1), v = r(), a = q + 0.03, b = q + l - 0.03;
      if (v > 0.12) k.facce([[[0.52, y0, b], [0.52, y0, a], [0.52, y1, a], [0.52, y1, b]]], { t: toni[r.int(0, 5)], linea: 0 }); q += l; } } });

  M.arena('horror', {
    terra: 'chiaro/scuro', bordo: 'carta/tinta', fianco: 'scuro/nero', fianco2: 'nero', sentiero: 'nero', ponte: 'carta/scuro',
    cielo: { disco: [-0.3, 0.2, 0.33], disegno: 'vuoto' }, sole: [0.56, 0.6, 0.5], luna: [0.2, 0.5, 0.75],
    zone: [
      { alta: 5.8, terra: 'scuro/nero', bordo: 'chiaro/tinta', segno: 'carta', piazza: [2.6, 1.6, 2.8], cartello: 3.2, lato: -0.25, sguardo: 0.85 },
      { alta: 7.6, terra: 'scuro/nero', bordo: 'chiaro/tinta', segno: 'carta', piazza: [5.2, 5, 2.8], cartello: 3.2 },
      { alta: 2.6, terra: 'carta/chiaro', piazza: [1, 3.2, 3], lato: 0.3 },
      { alta: -1.2, terra: 'nero', bordo: 'chiaro/tinta', fianco: 'nero', segno: 'carta', piazza: [2.6, 3, 3] },
      { alta: -1.8, terra: 'tinta/scuro', piazza: [-2.4, 7, 3] },
      { alta: 0.6, terra: 'chiaro/tinta', piazza: [2, 2.6, 2.5], sguardo: 0.36, distanza: 36 },
      { alta: 4.2, terra: 'carta/chiaro', piazza: [0.6, 2, 3], lato: -0.25, sguardo: 0.42, distanza: 35 },
    ],
    costruisci(k, A) {
      /* 0 · la cantina: due muri neri di pietra, le costole chiare della volta spezzata, la fornace accesa, le botti in catasta */
      A.zona(0, (z) => {
        k.oggetto({}, () => { righe(k, z, { ang: 0.5, passo: 2.2, t: 'nero', largo: 0.1 }); righe(k, z, { ang: 0.5 + PI / 2, passo: 3.1, tratto: 2.2, t: 'nero', largo: 0.1, rado: 0.45 }); });
        k.chiazza(2.2, { x: 5, z: -3.2, t: 'tinta', lunga: 1.4 });
        const C = [-0.3, -9.6], pietre = (l, alta, n) => { for (let i = 0; i < n; i++) { const x = k.rnd.tra(0.8, l - 0.8), y = k.rnd.tra(0.9, Math.max(1, alta(x) - 0.9)); k.box(k.rnd.tra(0.7, 1.3), 0.36, 0.05, { x, y, t: 'scuro', linea: 0 }); } };
        const volta = (x, h0, lung) => { k.box(0.9, h0, 0.5, { x, z: 0.2, t: 'scuro/nero' }); k.box(1.2, 0.3, 0.8, { x, y: h0, z: 0.3, t: 'carta/scuro' });
          k.tubo([[x, h0, 0.3], [x, h0 + 2.2, 0.9], [x, h0 + 3.7, 2.2], [x, h0 + 4.5, 3.8], [x, h0 + 4.7, 3.8 + lung]], [0.4, 0.38, 0.35, 0.32, 0.3], { lati: 4, t: 'carta/scuro' }); };
        parete(k, [-8, -0.6], C, 8.6, { t: 'nero', cima: [[0, 0.2], [0.08, 0.34], [0.14, 0.24], [0.24, 0.44], [0.3, 0.3], [0.35, 0.1], [0.52, 0.08], [0.55, 0.3], [0.6, 0.78], [0.7, 0.72], [0.82, 1], [1, 1]], zoccolo: 0.7, tz: 'scuro/nero' }, (l, alta) => {
          pietre(l, alta, 9); volta(l * 0.56, 3.2, 0.4);
          // la breccia: il muro è venuto giù, resta la forca di travi con le catene, il gancio e la gabbia
          const tr = (p, r) => k.tubo(p, r || 0.2, { lati: 4, t: 'carta/chiaro' }), catena = (x, y0, n) => { for (let i = 0; i < n; i++) k.anello(0.17, 0.05, { x, y: y0 - 0.2 - i * 0.27, z: 0.5, ry: ((i % 2) * PI) / 2, lati: 3, giri: 5, t: 'nero', linea: 0.6 }); return y0 - 0.2 - n * 0.27; };
          tr([[3.3, 0, 0.5], [3.3, 6.5, 0.5]], 0.24); tr([[2.6, 5.7, 0.5], [7.5, 6.2, 0.5]], 0.22); tr([[3.3, 3.5, 0.5], [5, 5.9, 0.5]], 0.15); tr([[6.5, 0, 1.7], [4.6, 3.6, 0.3]], 0.17);
          const yg = catena(5.3, 6, 6); catena(4.2, 5.9, 9); const yh = catena(6.3, 6.1, 4);
          k.tubo([[6.3, yh, 0.5], [6.3, yh - 0.5, 0.5], [6.55, yh - 0.75, 0.5], [6.75, yh - 0.5, 0.5]], [0.07, 0.07, 0.06, 0.02], { lati: 4, t: 'nero', linea: 0.6 });
          k.gruppo({ x: 5.3, y: yg - 2.3, z: 0.5 }, () => { k.prisma(6, 0.56, 0.12, 0.5, { y: 1.8, t: 'nero' }); k.prisma(6, 0.6, 0.6, 0.1, { y: 1.7, t: 'nero' }); k.prisma(6, 0.6, 0.5, 0.12, { t: 'nero' }); k.prisma(6, 0.62, 0.62, 0.07, { y: 0.9, t: 'nero', linea: 0 });
            for (let i = 0; i < 6; i++) k.box(0.07, 1.7, 0.07, { x: sin(i * 1.047) * 0.55, z: cos(i * 1.047) * 0.55, t: 'nero', linea: 0.5 }); k.roccia(0.26, { y: 0.34, x: 0.1, t: 'carta/chiaro', dett: 0, piatta: 1 }); k.box(0.5, 0.07, 0.07, { y: 0.14, x: -0.1, ry: 0.6, t: 'carta/chiaro', linea: 0.5 }); });
          for (const [x, zz, sx, ry] of [[4.2, 1.3, 1.1, 0.4], [5.4, 0.7, 0.8, 1.2], [5.9, -0.9, 1.2, 0.2], [4.6, -1.2, 0.7, 2]]) k.box(sx, 0.5, 0.7, { x, z: zz, ry, rz: 0.12, t: 'scuro/nero' }); volta(l * 0.76, 3.4, 1.6); volta(l * 0.94, 3.4, 0.9);
          k.tubo([[l * 0.76, 7.9, 4.6], [l * 0.76, 4.4, 4.6]], 0.06, { lati: 3, t: 'nero', linea: 0.7 }); k.anello(0.32, 0.07, { x: l * 0.76, y: 4.1, z: 4.6, lati: 3, giri: 8, t: 'nero' }); });
        parete(k, C, [7.6, -10.2], 8.6, { t: 'nero', cima: [[0, 1], [0.2, 1], [0.3, 0.84], [0.5, 0.9], [0.6, 0.66], [0.78, 0.7], [0.86, 0.44], [1, 0.36]], zoccolo: 0.7, tz: 'scuro/nero' }, (l, alta) => {
          pietre(l, alta, 7); volta(l * 0.14, 3.4, 1.2); volta(l * 0.46, 3.2, 0.2);
          k.tubo([[l * 0.14, 7.9, 4.4], [l * 0.14, 5.2, 4.4]], 0.06, { lati: 3, t: 'nero', linea: 0.7 }); k.prisma(4, 0.3, 0.1, 0.5, { x: l * 0.14, y: 4.7, z: 4.4, t: 'nero' });
          // la catasta delle botti
          [[1.9, 0], [4.25, 0], [6.6, 0], [3.1, 1.95], [5.45, 1.95], [4.25, 3.9]].forEach(([x, y]) => botte(k, 1.12, 2.5, { x, y: 1.32 + y, z: 0.5 })); for (const x of [1.9, 4.25, 6.6]) k.box(1.5, 0.3, 2.2, { x, z: 1.7, t: 'nero' }); });
        // la fornace: corpo a tronco, bocca accesa, canna storta
        k.oggetto({ x: -4.2, z: -2.2, ry: 0.86, rit: 0.5 }, () => { k.box(4, 0.36, 3.2, { t: 'carta/scuro' }); k.tronco(3.6, 2.8, 2.8, 2.2, 3.3, { y: 0.36, t: 'tinta/nero' }); k.box(3.1, 0.3, 2.5, { y: 3.66, t: 'carta/scuro' });
          k.box(2.2, 2, 0.5, { y: 0.36, z: 1.2, t: 'nero' }); k.box(1.6, 1.4, 0.08, { y: 0.56, z: 1.44, t: 'carta', luce: 1, linea: 0 }); for (const x of [-0.5, 0, 0.5]) k.box(0.1, 1.4, 0.08, { x, y: 0.56, z: 1.5, t: 'nero', linea: 0 });
          for (let i = 0; i < 4; i++) { const a = -0.72 + i * 0.5, b = a + 0.34; k.macchia([[a, 1.75], [b, 1.75], [b * 3.1, 6.4 - abs(i - 1.5) * 0.7], [a * 3.1, 6.4 - abs(i - 1.5) * 0.7]], { t: 'scuro/nero', luce: 0.85, alta: 0.02 }); }
          k.tubo([[0, 3.9, -0.2], [0, 6.2, -0.2], [0.5, 8, -0.7], [0.5, 11, -0.7]], [0.62, 0.55, 0.5, 0.46], { lati: 6, t: 'nero' }); k.prisma(6, 0.75, 0.6, 0.4, { x: 0.5, y: 11, z: -0.7, t: 'scuro/nero' });
          k.roccia(0.9, { x: 2.6, z: 1.3, t: 'nero', dett: 0 }); k.roccia(0.5, { x: 2.2, z: 2.2, t: 'nero', dett: 0 }); k.box(0.1, 2.4, 0.1, { x: -2.4, z: 1.3, rz: 0.3, t: 'nero' }); });
        k.oggetto({ x: 5.2, z: 0.6 }, () => { k.triangoliDa([-0.9, 0.04, -0.9, -0.9, 0.04, 0.9, 0.9, 0.04, 0.9, -0.9, 0.04, -0.9, 0.9, 0.04, 0.9, 0.9, 0.04, -0.9], { t: 'nero', linea: 0 }); for (let i = -2; i <= 2; i++) k.box(0.1, 0.09, 1.8, { x: i * 0.36, t: 'carta/chiaro', linea: 0.5 }); });
        z.semina({ n: 5, r: 7, passo: 1.6, evita: [[-4.2, -2.2, 3.6], [4, -8, 4.5]] }, (x, y, i, r) => (i % 2 ? k.barile(0.42, { x, z: y, t: 'scuro/nero' }) : k.cassa(r.tra(0.7, 1), { x, z: y, ry: r() * 3, t: 'carta/scuro' })));
      });

      /* 1 · la soffitta: il timpano ripido con l'abbaino tondo, la falda nera di dietro, le capriate nude davanti, il comignolo */
      A.zona(1, (z) => {
        k.oggetto({}, () => righe(k, z, { ang: -1.43, passo: 1.25, tratto: 2.4, t: 'nero', largo: 0.09, rado: 0.12 }));
        const W = 4.6, H = 9.3, B = 1.3, trave = (p, r, t) => k.tubo(p, r || 0.24, { lati: 4, t: t || 'carta/chiaro' }), sx = (y) => (W * (H - y)) / (H - B);
        k.oggetto({ x: -3, z: -3.6, ry: 1.43, rit: 0.5 }, () => {
          k.sagoma([[-W, 0], [W, 0], [W, B], [0, H], [-W, B]], 0.4, { t: 'chiaro/scuro' });
          for (let i = -4; i <= 4; i++) k.box(0.08, B + (H - B) * (1 - abs(i) / W) - 0.4, 0.05, { x: i, z: 0.21, t: 'scuro', linea: 0 });
          k.gruppo({ y: 3.9, z: 0.22, rx: PI / 2 }, () => { k.prisma(16, 1.75, 1.75, 0.12, { t: 'nero' }); k.prisma(16, 1.42, 1.42, 0.16, { t: 'carta', luce: 1, linea: 0 }); k.box(0.16, 0.22, 2.9, { t: 'nero', linea: 0 }); k.box(2.9, 0.22, 0.16, { t: 'nero', linea: 0 }); });
          // la falda di dietro, lunga e nera, strappata in fondo; davanti resta solo l'orlo: si guarda dentro
          k.box(10.2, 0.24, 6.6, { x: 2.55, y: 4.88, z: 3, rz: -1.047, t: 'nero' }); k.box(4.6, 0.24, 1.7, { x: 1.15, y: 7.31, z: 7.1, rz: -1.047, t: 'nero' }); k.box(2.6, 0.24, 1.2, { x: 3.9, y: 2.55, z: 6.8, rz: -1.047, t: 'nero' });
          k.box(10.2, 0.24, 0.8, { x: -2.55, y: 4.88, z: 0.1, rz: 1.047, t: 'nero' });
          k.box(0.3, B, 7.4, { x: W, z: 3.6, t: 'chiaro/scuro' }); k.box(0.3, B, 2.8, { x: -W, z: 1.3, t: 'chiaro/scuro' });
          // capriate: puntoni, catena alta, monaco, ritti; la seconda è spezzata
          for (const [q, rotta] of [[3.2, 0], [6.3, 1]]) { trave([[W, B, q], [0, H, q]]); if (!rotta) { trave([[-W, B, q], [0, H, q]]); trave([[-sx(5.6), 5.6, q], [sx(5.6), 5.6, q]], 0.2); trave([[-sx(5.6), 0, q], [-sx(5.6), 5.6, q]], 0.2); } else { trave([[-W, B, q], [-3.2, 3.73, q], [-2.7, 3.4, q]], [0.24, 0.24, 0.1]); trave([[0.4, 5.6, q], [sx(5.6), 5.6, q]], 0.2); }
            trave([[sx(5.6), 0, q], [sx(5.6), 5.6, q]], 0.2); trave([[0, 5.6, q], [0, H, q]], 0.18); k.sagoma([[0, 0], [1.5, 0], [0, 1.6]], 0.03, { x: sx(5.6) + 0.1, y: 4, z: q, t: 'carta', linea: 0 }); }
          trave([[0, H, 0], [0, H, 7.9], [0.2, H - 0.3, 8.6]], [0.28, 0.28, 0.12]); trave([[-sx(4), 4, 0.2], [-sx(4), 4, 4.6]], 0.16); trave([[-sx(6.8), 6.8, 0.2], [-sx(6.8), 6.8, 3.2], [-sx(6.8) - 0.1, 6.6, 5]], [0.16, 0.16, 0.08]); trave([[-W, B, 1.6], [0, H, 1.6]], 0.16);
          // il comignolo che buca la falda
          k.box(1.4, 12.6, 1.4, { x: 2.9, z: 1.5, t: 'scuro/nero' }); k.box(1.8, 0.4, 1.8, { x: 2.9, y: 12.6, z: 1.5, t: 'carta/scuro' }); for (const x of [-0.35, 0.35]) k.prisma(6, 0.26, 0.2, 0.9, { x: 2.9 + x, y: 13, z: 1.5, t: 'nero' });
          // la luce della luna a terra, i bauli, lo specchio, il manichino
          k.gruppo({ z: 5.2, sz: 1.9 }, () => { for (let i = 0; i < 4; i++) k.corona(0.14, 1.5, (i * PI) / 2 + 0.09, ((i + 1) * PI) / 2 - 0.09, { t: 'carta', alta: 0.05, luce: 1 }); });
          baule(k, { x: 2.3, z: 3.4, ry: 0.3, s: 1.25 }); baule(k, { x: -2.6, z: 1.3, ry: -0.25 }); baule(k, { x: -2.5, y: 1.22, z: 1.3, ry: 0.2, s: 0.7 }); k.cassa(1, { x: 3.6, z: 5.4, ry: 0.4, t: 'chiaro/scuro' });
          k.oggetto({ x: 3.5, z: 7.6, ry: 0.9 }, () => { k.tubo([[0, 0, 0], [0, 1.1, 0]], 0.07, { lati: 4, t: 'nero' }); k.tornito([[0.34, 1.1], [0.5, 1.5], [0.3, 2.1], [0.52, 2.8], [0.2, 3.1], [0, 3.1]], 7, { t: 'carta/chiaro' }); k.prisma(4, 0.5, 0.06, 0.2, { t: 'nero' }); });
          k.oggetto({ x: 0.2, z: 0.7, rx: -0.12 }, () => { k.sagoma([[-0.7, 0], [0.7, 0], [0.8, 2], [0.5, 2.9], [0, 3.2], [-0.5, 2.9], [-0.8, 2]], 0.14, { t: 'nero' }); k.sagoma([[-0.52, 0.2], [0.52, 0.2], [0.6, 2], [0.36, 2.7], [0, 2.95], [-0.36, 2.7], [-0.6, 2]], 0.05, { z: 0.08, t: 'carta/chiaro', linea: 0, luce: 0.6 }); k.sagoma([[-0.3, 0.6], [0.34, 1.5], [0.24, 1.56], [-0.36, 0.7]], 0.02, { z: 0.12, t: 'nero', linea: 0 }); });
        });
        k.oggetto({ x: 7.6, z: 0.6, ry: -0.5 }, () => { k.tubo([[0, 0, 0], [0, 2.2, 0], [0.5, 2.7, 0]], 0.05, { lati: 4, t: 'nero' }); k.prisma(6, 0.5, 0.5, 0.06, { t: 'nero' }); k.prisma(6, 0.42, 0.3, 0.9, { x: 0.5, y: 1.7, t: 'carta', luce: 1 }); k.prisma(6, 0.3, 0, 0.4, { x: 0.5, y: 2.6, t: 'nero' }); });
        z.semina({ n: 4, r: 8, passo: 1.8, quinta: true, evita: [[0, -3, 7.2], [1.2, 0.6, 2.4]] }, (x, y, i, r) => k.cassa(r.tra(0.7, 1.1), { x, z: y, ry: r() * 3, t: i % 2 ? 'chiaro/scuro' : 'tinta/nero' }));
      });

      /* 2 · la cappella: la facciata nera col rosone contro la luna, una torre intera e una mozza, la navata scoperchiata */
      A.zona(2, (z) => {
        const nav = (x, y) => { const a = x + 5.6, b = y + 2.4, u = a * 0.34 - b * 0.94, v = a * 0.94 + b * 0.34; return abs(u) < 2.9 && v > 0.6 && v < 12; };
        k.oggetto({}, () => { scacchi(k, z, { passo: 1.15, ang: -1.22 + PI / 4, t: 'nero', se: nav, alta: 0.06 }); righe(k, z, { ang: -1.22 + PI / 2, passo: 2.3, tratto: 1.5, t: 'chiaro', largo: 0.1, se: (x, y) => !nav(x, y) }); });
        k.oggetto({ x: -5.6, z: -2.4, ry: 1.22, rit: 0.55 }, () => {
          k.sagoma([[-3.3, 0], [3.3, 0], [3.3, 7.6], [0, 13.2], [-3.3, 7.6]], 0.7, { t: 'scuro/nero' }); k.tubo([[-3.5, 7.5, 0.3], [0, 13.5, 0.3], [3.5, 7.5, 0.3]], 0.17, { lati: 4, t: 'carta/chiaro' }); k.box(0.2, 1.7, 0.2, { y: 13.3, t: 'nero' }); k.box(1, 0.2, 0.2, { y: 14.2, t: 'nero' });
          k.gruppo({ y: 8.3, z: 0.37, rx: PI / 2 }, () => { k.prisma(16, 2.3, 2.3, 0.12, { t: 'nero' }); k.prisma(16, 1.95, 1.95, 0.16, { t: 'carta', luce: 1, linea: 0 }); for (let i = 0; i < 4; i++) k.box(0.13, 0.22, 3.9, { ry: (i * PI) / 4, t: 'nero', linea: 0 }); k.anello(1.05, 0.07, { rx: PI / 2, y: 0.2, lati: 4, giri: 12, t: 'nero', linea: 0 }); k.prisma(8, 0.4, 0.4, 0.26, { t: 'nero', linea: 0 }); });
          arcoAcuto(k, 2.2, 2.3, 0.34, 1, { t: 'carta/chiaro' }); pienoAcuto(k, 2.2, 2.3, 0.1, { z: 0.38, t: 'nero', linea: 0 }); k.box(0.1, 4, 0.06, { z: 0.44, t: 'scuro', linea: 0 });
          for (const x of [-2.25, 2.25]) pienoAcuto(k, 0.6, 2, 0.06, { x, y: 1.6, z: 0.36, t: 'carta', luce: 1, linea: 0 });
          // di notte il rosone e le bifore disegnano la loro luce sul pavimento della navata (di giorno è carta su carta)
          k.gruppo({ z: 9.2, sz: 1.55 }, () => { for (let i = 0; i < 8; i++) k.corona(0.5, 1.95, (i * PI) / 4 + 0.07, ((i + 1) * PI) / 4 - 0.07, { t: 'carta/chiaro', luce: 1, alta: 0.03 }); k.corona(0, 0.34, 0, PI * 2, { t: 'carta/chiaro', luce: 1, alta: 0.03 }); });
          for (const q of [1.7, 3.7, 6]) for (const s of [-1, 1]) k.macchia([[3, q + s * 0.08], [3, q + s * 0.52], [0.5, q + 2.5 + s * 0.4], [-0.1, q + 2.75], [0.5, q + 2.5 + s * 0.06]], { t: 'carta/chiaro', luce: 1, alta: 0.03 });
          for (const [x, ys] of [[4.7, [3.7, 7]], [-4.7, [3.6]]]) for (const y of ys) k.box(2.95, 0.34, 2.95, { x, y, z: 0.5, t: 'carta/scuro' });
          for (const [x, y] of [[-4.7, 1.4], [4.7, 8.4]]) k.gruppo({ x: x - 1.37, y, z: 0.5, ry: -PI / 2 }, () => pienoAcuto(k, 0.6, 1.3, 0.06, { t: 'carta', luce: 1, linea: 0 }));
          // torre intera (dietro) con la cuspide, torre mozza (davanti)
          k.box(2.7, 10.4, 2.7, { x: 4.7, z: 0.5, t: 'nero' }); k.box(3.1, 0.4, 3.1, { x: 4.7, y: 10.4, z: 0.5, t: 'scuro/nero' }); k.prisma(4, 2.05, 0, 6.4, { x: 4.7, y: 10.8, z: 0.5, fase: PI / 4, t: 'nero' }); k.box(0.16, 1.5, 0.16, { x: 4.7, y: 17, z: 0.5, t: 'nero' }); k.box(0.8, 0.16, 0.16, { x: 4.7, y: 17.8, z: 0.5, t: 'nero' });
          pienoAcuto(k, 0.9, 1.5, 0.06, { x: 4.7, y: 7.2, z: 1.87, t: 'carta', luce: 1, linea: 0 }); pienoAcuto(k, 0.5, 1.2, 0.06, { x: 4.7, y: 3, z: 1.87, t: 'carta', luce: 1, linea: 0 });
          k.box(2.7, 5.2, 2.7, { x: -4.7, z: 0.5, t: 'nero' }); k.sagoma([[-1.35, 0], [1.35, 0], [1.35, 0.8], [0.7, 0.5], [0.3, 2.3], [-0.5, 1.1], [-1.35, 1.9]], 2.7, { x: -4.7, y: 5.2, z: 0.5, t: 'nero' }); pienoAcuto(k, 0.5, 1.2, 0.06, { x: -4.7, y: 2.6, z: 1.87, t: 'carta', luce: 1, linea: 0 });
          // la campana caduta e i calcinacci
          k.oggetto({ x: -5, z: 3.6, rz: 0.5, ry: 0.4 }, () => { k.tornito([[1.25, 0], [1.05, 0.25], [0.8, 0.9], [0.66, 1.6], [0.3, 2], [0, 2.05]], 8, { t: 'tinta/scuro' }); k.prisma(8, 1.3, 1.3, 0.14, { t: 'carta/chiaro', linea: 0.6 }); });
          for (const [x, zz, s] of [[-3.6, 2.2, 0.7], [-5.6, 5.4, 0.5], [-3.4, 4.4, 0.4]]) k.box(s * 1.4, s, s, { x, z: zz, ry: x, rz: 0.2, t: 'nero' });
          // il muro della navata: bifore accese, contrafforti; le costole che restano della volta
          k.gruppo({ x: 3.4, z: 0.3, ry: -PI / 2 }, () => { k.sagoma([[0, 0], [8.2, 0], [8.2, 2.2], [7.4, 3.4], [6.6, 5.4], [5.2, 6], [4.5, 7.8], [0, 7.8]], 0.5, { t: 'scuro/nero' });
            [[1.4, 2.8], [3.4, 2.8], [5.7, 1.5]].forEach(([x, hs]) => { pienoAcuto(k, 1.1, hs, 0.06, { x, y: 1.6, z: 0.27, t: 'carta', luce: 1, linea: 0 }); k.box(0.1, hs + 0.9, 0.05, { x, y: 1.6, z: 0.3, t: 'nero', linea: 0 }); k.box(1.1, 0.1, 0.05, { x, y: 1.6 + hs * 0.6, z: 0.3, t: 'nero', linea: 0 }); });
            for (const [x, h] of [[0.3, 7.8], [2.4, 7.8], [4.5, 7.4], [6.9, 3.6]]) { k.box(0.5, h, 0.6, { x, z: 0.4, t: 'nero' }); k.box(0.8, 0.26, 0.9, { x, y: Math.min(h, 5), z: 0.45, t: 'carta/scuro' }); } });
          costola(k, 6.6, 5, 0.42, 0.55, 3, { z: 2.7, t: 'carta/scuro' }); costola(k, 6.6, 5, 0.42, 0.55, 2, { z: 4.8, t: 'carta/scuro' });
          [[1.7, 3.2], [4.7, 1.3], [7.4, 0.6]].forEach(([q, h]) => k.colonna(0.42, h, { x: -3.4, z: q, rotta: true, t: 'carta/scuro' }));
          // le panche, una rovesciata
          for (const x of [-1.55, 1.55]) for (let j = 0; j < 3; j++) k.oggetto({ x, z: 1.9 + j * 1.3, rz: x < 0 && j === 2 ? 1.2 : 0, ry: x < 0 && j === 2 ? 0.5 : 0 }, () => { k.box(2.3, 0.5, 0.55, { t: 'nero' }); k.box(2.3, 1.15, 0.12, { z: -0.3, t: 'nero' }); });
        });
        // il leggio e i ceri in fondo alla navata
        k.oggetto({ x: 4.2, z: 1.2, ry: -2 }, () => { k.box(1.9, 0.3, 1, { t: 'nero' }); k.box(1.5, 1.1, 0.7, { y: 0.3, t: 'scuro/nero' }); k.box(1.9, 0.16, 1, { y: 1.4, t: 'carta/chiaro' }); for (const x of [-0.7, 0, 0.7]) lume(k, { x, y: 1.56, s: x ? 1.3 : 1.9 }); });
      });

      /* 3 · il cimitero: l'albero secco ad artiglio, la cripta con la porta socchiusa, il cancello di ferro, lapidi storte */
      A.zona(3, (z) => {
        z.segni({ n: 80, r: 13, t: 'tinta', lungo: 0.6, largo: 0.07 }); const ramo = (p, r) => k.tubo(p, r, { t: 'nero', lati: 5 });
        k.oggetto({ x: -8.4, z: 0, vento: 0.2, rit: 0.5 }, () => {
          ramo([[0, 0, 0], [0.4, 2.6, 0.2], [-0.5, 5.2, 0], [0.2, 7.6, -0.3], [1.2, 9.8, 0]], [1.15, 0.85, 0.66, 0.44, 0.2]);
          for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4; ramo([[0, 0.9, 0], [sin(a) * 1.4, 0.3, cos(a) * 1.4], [sin(a) * 2.6, -0.05, cos(a) * 2.6]], [0.5, 0.3, 0.08]); }
          ramo([[-0.5, 5.2, 0], [-2.2, 6.8, 0.6], [-3.2, 8.8, 0.2], [-2.7, 10.4, 0]], [0.46, 0.3, 0.18, 0.04]); ramo([[-2.2, 6.8, 0.6], [-3.8, 7, 1.7], [-4.6, 8.2, 1.5]], [0.26, 0.16, 0.03]); ramo([[-3.2, 8.8, 0.2], [-4.4, 9.4, -0.6], [-4.6, 10.6, -0.4]], [0.16, 0.1, 0.02]);
          ramo([[0.2, 7.6, -0.3], [1.9, 8.4, 0.9], [3, 10, 1.2], [2.8, 11.6, 0.8]], [0.4, 0.26, 0.15, 0.03]); ramo([[1.9, 8.4, 0.9], [3.1, 7.9, 2.2], [3.9, 8.6, 2.8]], [0.22, 0.13, 0.02]); ramo([[1.2, 9.8, 0], [0.7, 11.8, -0.6], [1.5, 13.2, -0.4]], [0.2, 0.1, 0.02]);
          ramo([[0.4, 2.6, 0.2], [2, 3.9, 1.3], [3, 3.9, 2.4], [3.8, 4.9, 2.8]], [0.4, 0.24, 0.13, 0.02]); ramo([[3, 3.9, 2.4], [3.3, 3.1, 3.2]], [0.1, 0.02]);
          for (const [x, y] of [[-0.25, 3.3], [0.45, 3.5]]) k.sagoma([[-0.2, 0], [0.2, 0.06], [0, 0.44]], 0.06, { x: x * 0.82 + 0.5, y, z: 0.72, ry: 0.5, t: 'carta', luce: 1, linea: 0 });
          k.sagoma([[-0.34, 0], [0.34, 0], [0.2, -0.3], [0, -0.14], [-0.2, -0.3]], 0.06, { x: 0.6, y: 2.9, z: 0.86, ry: 0.5, t: 'carta', luce: 1, linea: 0 });
          for (const [x, y, zz] of [[-2.2, 7.05, 0.6], [3, 4.15, 2.4], [1.9, 8.66, 0.9]]) k.gruppo({ x, y, z: zz, ry: x }, () => { k.sagoma([[-0.3, 0], [0.1, 0], [0.34, 0.3], [0.5, 0.3], [0.3, 0.5], [0, 0.42], [-0.5, 0.14]], 0.16, { t: 'nero' }); });
        });
        // la cripta
        k.oggetto({ x: -1.4, z: -3.5, ry: 0.5, rit: 0.5 }, () => { k.box(4.6, 0.4, 3.8, { t: 'carta/scuro' }); k.box(3.7, 3.1, 3, { y: 0.4, t: 'chiaro/scuro' }); k.box(4.4, 0.34, 3.7, { y: 3.5, t: 'carta/scuro' }); k.falda(4.6, 3.8, 1.7, { y: 3.84, t: 'nero' });
          for (const x of [-1.7, 1.7]) k.prisma(8, 0.26, 0.22, 3.1, { x, y: 0.4, z: 1.7, t: 'carta/chiaro' }); k.box(1.5, 2.5, 0.1, { y: 0.4, z: 1.52, t: 'nero', linea: 0 }); k.box(0.34, 2.3, 0.08, { x: 0.36, y: 0.5, z: 1.56, t: 'carta', luce: 1, linea: 0 }); k.macchia([[0.2, 3], [0.56, 3], [2.5, 9.6], [1.1, 10.2]], { t: 'nero', luce: 0.9, alta: 0.03 }); k.box(1.1, 2.5, 0.12, { x: -0.5, y: 0.4, z: 1.9, ry: 0.7, t: 'scuro/nero' });
          k.box(0.18, 1.5, 0.18, { y: 5.5, z: 1.6, t: 'nero' }); k.box(0.9, 0.18, 0.18, { y: 6.3, z: 1.6, t: 'nero' }); k.scala(2.2, 0.4, 1, 2, { z: 2.4, t: 'carta/scuro' }); });
        // il cancello: due pilastri, l'arco di ferro con le punte, un battente che pende
        k.oggetto({ x: 4.4, z: -2.6, ry: 0.25, rit: 0.5 }, () => { for (const x of [-1.9, 1.9]) { k.box(0.8, 3.6, 0.8, { x, t: 'chiaro/scuro' }); k.box(1.05, 0.3, 1.05, { x, y: 3.6, t: 'carta/scuro' }); k.prisma(4, 0.6, 0, 0.9, { x, y: 3.9, fase: PI / 4, t: 'nero' }); }
          const arco = []; for (let i = 0; i <= 8; i++) { const a = (i / 8) * PI; arco.push([-cos(a) * 1.5, 3.7 + sin(a) * 1.5, 0]); } k.tubo(arco, 0.08, { lati: 4, t: 'nero' }); k.tubo(arco.map((p) => [p[0] * 0.72, 3.7 + (p[1] - 3.7) * 0.72, 0]), 0.06, { lati: 4, t: 'nero' });
          for (let i = 1; i < 8; i++) { const a = (i / 8) * PI; k.prisma(3, 0.07, 0, 0.6, { x: -cos(a) * 1.5, y: 3.7 + sin(a) * 1.5, rz: -(a - PI / 2), t: 'nero', linea: 0.6 }); }
          for (const [x, ry, rz] of [[-1.5, -1.1, 0], [1.5, 0.5, 0.12]]) k.gruppo({ x, ry, rz }, () => { const v = x < 0 ? 1 : -1; for (let i = 0; i < 5; i++) { k.box(0.07, 2.9 + (i % 2) * 0.3, 0.07, { x: v * (0.14 + i * 0.3), y: 0.2, t: 'nero', linea: 0.6 }); } for (const y of [0.5, 2.6]) k.box(1.4, 0.08, 0.08, { x: v * 0.74, y, t: 'nero', linea: 0.6 }); }); });
        // lapidi, croci, la fossa aperta con la bara
        z.semina({ n: 17, r: 13, passo: 1.75, margine: 0.9, evita: [[-8.4, 0, 2.6], [-1.4, -3.5, 3.6], [4.4, -2.6, 2.8], [6.4, 6.4, 2.6]] }, (x, y, i, r) => { const ry = 0.6 + r.tra(-0.5, 0.5); k.chiazza(0.75, { x: x + 0.45, z: y + 0.75, t: 'scuro', lunga: 1.5, lati: 7 });
          if (i % 4 === 1) k.oggetto({ x, z: y, ry, rz: r.tra(-0.22, 0.22) }, () => { k.box(0.24, 2, 0.2, { t: 'carta/scuro' }); k.box(1.1, 0.24, 0.2, { y: 1.25, t: 'carta/scuro' }); }); else k.lapide({ x, z: y, ry, s: r.tra(1.5, 2.3), t: i % 3 ? 'carta/scuro' : 'chiaro/scuro' }); });
        k.oggetto({ x: 6.4, z: 6.4, ry: 0.5 }, () => { k.triangoliDa([-0.8, 0.05, -1.5, -0.8, 0.05, 1.5, 0.8, 0.05, 1.5, -0.8, 0.05, -1.5, 0.8, 0.05, 1.5, 0.8, 0.05, -1.5], { t: 'nero', linea: 0 }); k.roccia(1, { x: 1.7, z: 0.2, t: 'scuro/nero', dett: 0 }); k.roccia(0.6, { x: 1.5, z: -1.1, t: 'scuro/nero', dett: 0 });
          k.sagoma([[-0.34, 0], [0.34, 0], [0.56, 1.9], [0.3, 2.6], [-0.3, 2.6], [-0.56, 1.9]], 0.16, { x: -1.3, z: -0.3, rx: -0.3, ry: 0.4, t: 'carta/scuro' }); k.box(0.08, 2.1, 0.08, { x: 1.9, y: 0.4, z: 0.9, rz: 0.4, t: 'nero' }); k.sagoma([[-0.2, 0], [0.2, 0], [0.24, 0.4], [-0.24, 0.4]], 0.05, { x: 1.5, y: 2.3, z: 0.9, rz: 0.4, t: 'carta/chiaro' }); });
        k.recinto([[-9.6, 2], [-6.6, 4.2], [-3.3, 6.1], [-0.6, 6.4]], { h: 1.2, passo: 1.1, buchi: 0.12 }); k.recinto([[7.4, 8.6], [10.6, 7.8], [10.8, 5.6]], { h: 1.2, passo: 1.1 });
        k.lampione(3.2, { x: 7.2, z: -1.2, ry: 2.4 });
      });

      /* 4 · la biblioteca: scaffali altissimi che cadono uno sull'altro, la scala a pioli, il librone aperto, i libri a pile */
      A.zona(4, (z) => {
        z.segni({ n: 60, r: 15, t: 'scuro', lungo: 1.3, largo: 0.1, verso: 0.78 }); z.segni({ n: 60, r: 15, t: 'nero', lungo: 1.3, largo: 0.1, verso: -0.78 });
        k.corona(3.5, 3.85, 0, PI * 2, { x: -2.4, z: 7, t: 'carta', alta: 0.04 });
        [[11, 0.05, 7.6], [9, 0.3, 7.3], [7, 0.62, 7], [5.1, 0.99, 6.8]].forEach(([x, rz, h], i) => scaffale(k, 3.4, h, { x, z: 2.6 + (i % 2) * 0.16, rz, rit: 0.4 + i * 0.08 }));
        // libri rovesciati dove finisce il domino, e pile come torri
        const libro = (o, t) => k.box(0.9, 0.24, 0.66, Object.assign({ t }, o)), toni = ['carta/chiaro', 'nero', 'chiaro/scuro', 'carta/tinta', 'scuro/nero'];
        k.oggetto({ x: 1.6, z: 2.4 }, () => { for (let i = 0; i < 16; i++) { const r = k.rnd; libro({ x: r.tra(-2.2, 2.6), z: r.tra(-1.8, 1.8), y: r() < 0.3 ? 0.24 : 0, ry: r() * 3, rz: r.tra(-0.2, 0.2), s: r.tra(0.9, 1.5) }, toni[i % 5]); } });
        [[-3.6, -2.6, 9], [-5.4, 0.4, 6], [-2, -4.6, 12], [0.4, -3.4, 5], [8.6, 7.4, 4]].forEach(([x, y, n], q) => k.oggetto({ x, z: y }, () => { for (let i = 0; i < n; i++) libro({ y: i * 0.3, ry: k.rnd.tra(-0.5, 0.5) + q, s: 1.25, x: k.rnd.tra(-0.08, 0.08) + (i > 7 ? (i - 7) * 0.07 : 0) }, toni[(i + q) % 5]); }));
        // la scala a pioli
        k.oggetto({ x: 12.3, z: 3.3, rz: 0.13 }, () => { for (const s of [-0.4, 0.4]) k.box(0.12, 7.4, 0.12, { z: s, t: 'carta/chiaro' }); for (let i = 1; i < 11; i++) k.box(0.09, 0.09, 0.8, { y: i * 0.66, t: 'carta/chiaro', linea: 0.6 }); });
        // il librone aperto, grande come un letto: pagine a onda, righe, un occhio disegnato, il segnalibro
        k.oggetto({ x: 3.8, z: 10, ry: 0.45, rit: 0.5 }, () => { k.box(6.2, 0.22, 4.2, { t: 'nero' });
          for (const s of [-1, 1]) { k.gruppo({ x: s * 1.5, y: 0.22, rz: s * 0.1 }, () => { k.box(2.9, 0.5, 3.9, { t: 'carta/chiaro' }); for (let i = 0; i < 7; i++) if (!(s > 0 && i > 1 && i < 5)) k.box(2.2 - (i === 6 ? 0.9 : 0), 0.03, 0.11, { x: i === 6 ? -0.45 : 0, y: 0.5, z: -1.45 + i * 0.48, t: 'nero', linea: 0 }); if (s > 0) { k.gruppo({ y: 0.5 }, () => { k.corona(0.5, 0.62, 0, PI * 2, { t: 'nero', alta: 0.02 }); k.corona(0, 0.2, 0, PI * 2, { t: 'tinta', alta: 0.02, luce: 1 }); }); } }); }
          k.box(0.3, 0.05, 4.9, { y: 0.74, z: 0.5, t: 'tinta/scuro', linea: 0.6 }); k.sagoma([[0, 0], [2.6, 0.2], [2.5, 1.3], [1.2, 1.9], [0.1, 0.6]], 0.04, { x: 0.1, y: 0.7, z: -0.6, t: 'carta/chiaro' }); });
        // lo scrittoio con la lampada
        k.oggetto({ x: -4.3, z: 12.3, ry: 0.9 }, () => { k.box(2.4, 0.16, 1.2, { y: 1, t: 'nero' }); for (const [x, y] of [[-1, -0.45], [1, -0.45], [-1, 0.45], [1, 0.45]]) k.box(0.14, 1, 0.14, { x, z: y, t: 'nero' }); k.tubo([[0.7, 1.16, 0], [0.7, 1.9, 0], [0.4, 2.1, 0]], 0.05, { lati: 4, t: 'nero' }); k.prisma(6, 0.46, 0.2, 0.36, { x: 0.3, y: 1.8, t: 'carta', luce: 1 }); k.corona(0, 1.9, 0, PI * 2, { x: 0.3, z: 0.2, t: 'tinta/scuro', luce: 0.7, alta: 0.03 }); libro({ x: -0.4, y: 1.16, ry: 0.3 }, 'carta/chiaro'); });
      });

      /* 5 · la serra: la gabbia vittoriana di ferro e vetro, sfondata da una pianta carnivora che sale come un serpente */
      A.zona(5, (z) => {
        k.oggetto({}, () => { righe(k, z, { ang: 0.3, passo: 1.5, t: 'tinta', largo: 0.07 }); righe(k, z, { ang: 0.3 + PI / 2, passo: 1.5, t: 'tinta', largo: 0.07 }); });
        const R = 3.3, N = 12, PR = [[1, 0.9], [1, 3.3], [0.97, 4.4], [0.85, 5.4], [0.65, 6.3], [0.42, 6.9], [0.27, 7.15]], ang = (i) => (i * PI * 2) / N, pt = (j, a) => [sin(a) * R * PR[j][0], PR[j][1], cos(a) * R * PR[j][0]];
        const ferro = (p, r) => k.tubo(p, r || 0.17, { lati: 4, t: 'carta/chiaro' }), fino = [2, 1, 4, 6, 6, 6, 6, 6, 6, 6, 6, 3]; // quanti tratti restano di ogni nervatura: davanti la cupola è sfondata
        k.oggetto({ x: -1.8, z: -1.8, rit: 0.45, s: 0.88 }, () => {
          k.prisma(N, R + 0.3, R + 0.3, 0.9, { t: 'carta/scuro' }); k.prisma(N, R - 0.1, R - 0.1, 0.06, { y: 0.9, t: 'nero', linea: 0 }); k.prisma(N, R + 0.42, R + 0.42, 0.16, { y: 0.9, t: 'carta/chiaro' });
          // le nervature bianche: intere dietro, spezzate e piegate in fuori davanti
          for (let i = 0; i < N; i++) { const a = ang(i), f = fino[i], P = PR.slice(0, f + 1).map((_, j) => pt(j, a)); if (f < 6) { const u = P[f]; P[f] = [u[0] * 1.14 + cos(a) * 0.4, u[1] - 0.25, u[2] * 1.14 - sin(a) * 0.4]; } ferro(P, f < 6 ? [0.2, 0.2, 0.18, 0.16, 0.1].slice(0, f).concat(0.05) : 0.19); }
          for (const j of [1, 3, 5]) for (let i = 0; i < N; i++) { const q = (i + 1) % N; if (fino[i] > j && fino[q] > j) ferro([pt(j, ang(i)), pt(j, ang(i + 1))], j === 1 ? 0.13 : 0.1); }
          k.anello(R * 0.27, 0.17, { rx: PI / 2, y: 7.15, lati: 4, giri: 12, t: 'carta/chiaro' });
          // i vetri rimasti: rossi, con il riflesso; qualcuno è solo una scheggia, due brillano di notte
          const vetro = (P, o) => k.facce([P, P.slice().reverse()], Object.assign({ t: 'tinta/scuro', linea: 0.5 }, o));
          for (let i = 3; i < 11; i++) { const a = ang(i) + 0.03, b = ang(i + 1) - 0.03, m = (a + b) / 2, r = k.rnd;
            const A0 = pt(0, a), B0 = pt(0, b), L = (u, y) => [(A0[0] + (B0[0] - A0[0]) * u) * 0.985, y, (A0[2] + (B0[2] - A0[2]) * u) * 0.985];
            if (i !== 6) { vetro([A0, B0, pt(1, b), pt(1, a)], { luce: i === 4 || i === 8 ? 0.5 : 0 }); vetro([L(0.2, 1.3), L(0.38, 1.3), L(0.78, 2.9), L(0.6, 2.9)], { t: 'chiaro', linea: 0 }); }
            else vetro([pt(0, a), pt(0, b), [pt(1, b)[0], 2.1, pt(1, b)[2]], [sin(m) * R, 1.5, cos(m) * R], [pt(1, a)[0], 2.7, pt(1, a)[2]]]);
            if (i !== 4 && i !== 9) vetro(i === 7 ? [pt(1, a), pt(1, b), pt(2, b), pt(3, a)] : [pt(1, a), pt(1, b), pt(2, b), pt(3, b), pt(3, a), pt(2, a)], { luce: i === 5 ? 0.5 : 0 });
            if (i > 4 && i < 10 && i !== 8) vetro(r() < 0.5 ? [pt(3, a), pt(3, b), pt(4, b), pt(5, b), pt(5, a), pt(4, a)] : [pt(3, a), pt(3, b), pt(4, b), pt(4, a)]); }
          // la pianta: il fusto esce dall'occhio della cupola, spine, foglie a lama, viticci tra i ferri, due boccioli
          const fusto = [[0, 0.9, 0], [0.7, 3, 0.4], [-0.6, 5.2, -0.2], [0, 7.2, 0], [0.5, 8.7, 0.6]];
          k.tubo(fusto, [1.1, 0.9, 0.74, 0.6, 0.54], { lati: 7, t: 'scuro/nero' });
          for (let i = 0; i < 7; i++) { const q = 0.6 + i * 0.5, j = Math.floor(q), u = q - j, a = fusto[j], b = fusto[j + 1], g = i * 2.4; k.cono(0.16, 0.8, { x: a[0] + (b[0] - a[0]) * u + sin(g) * 0.5, y: a[1] + (b[1] - a[1]) * u, z: a[2] + (b[2] - a[2]) * u + cos(g) * 0.5, rx: cos(g) * 1.2, rz: -sin(g) * 1.2, lati: 3, t: 'carta/chiaro', linea: 0.6 }); }
          for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; k.gruppo({ ry: a, y: 0.9 }, () => k.sagoma([[0, 0], [1.05, 1.3], [0.75, 3.3], [0, 5], [-0.75, 3.3], [-1.05, 1.3]], 0.1, { z: 0.5, rx: 0.75 + (i % 2) * 0.3, t: i % 2 ? 'nero' : 'scuro/nero', vento: 0.5 })); }
          k.tubo([[0.7, 3, 0.4], [2.6, 3.6, 1.6], [4, 2.6, 2.4], [4.6, 0.6, 2.2], [5.4, 0.2, 3]], [0.4, 0.3, 0.22, 0.15, 0.05], { lati: 5, t: 'scuro/nero' });
          k.tubo([[-0.6, 5.2, -0.2], [-3, 5.6, 0.8], [-4.2, 4.4, 1.6], [-4.4, 3.2, 1.2]], [0.36, 0.26, 0.16, 0.04], { lati: 5, t: 'scuro/nero' }); k.tubo([[0, 0.9, 0.6], [1.6, 0.5, 3.2], [1, 0.16, 5.2], [2.2, 0.12, 6.4]], [0.4, 0.26, 0.16, 0.04], { lati: 5, t: 'scuro/nero' });
          k.tubo([[0, 7.2, 0], [-1.6, 8.4, 0.6], [-2.5, 7.9, 1.5], [-2.3, 6.9, 2]], [0.3, 0.2, 0.12, 0.03], { lati: 5, t: 'scuro/nero', vento: 0.4 });
          for (const [x, y, zz, ry] of [[4.75, 0.3, 2.4, 0.6], [-4.4, 2.9, 1.2, -1.2]]) k.gruppo({ x, y, z: zz, ry, rx: 0.5 }, () => { k.sfera(0.62, { sy: 1.35, y: 0.5, t: 'tinta/nero', dett: 0 }); for (let i = -2; i <= 2; i++) k.cono(0.09, 0.3, { x: i * 0.2, y: 1.1 - abs(i) * 0.1, z: 0.5, rx: 1.2, lati: 3, t: 'carta', linea: 0 }); });
        });
        // vasi, cocci, il bancone
        k.oggetto({ x: 4.2, z: -1.8, ry: -0.5 }, () => { k.box(2.6, 0.16, 1.1, { y: 1, t: 'nero' }); for (const x of [-1.1, 1.1]) k.box(0.14, 1, 0.9, { x, t: 'nero' }); for (const [x, s] of [[-0.8, 1], [0, 0.7], [0.8, 1.2]]) { k.tronco(0.4 * s, 0.4 * s, 0.6 * s, 0.6 * s, 0.5 * s, { x, y: 1.16, t: 'tinta/scuro' }); k.cono(0.16 * s, 0.9 * s, { x, y: 1.16 + 0.5 * s, lati: 4, t: 'nero', vento: 1 }); } });
        z.semina({ n: 6, r: 7, passo: 1.5, evita: [[-1.8, -1.8, 4.4], [4.2, -1.8, 2]] }, (x, y, i, r) => k.oggetto({ x, z: y, ry: r() * 3, rz: i % 3 ? 0 : 1.4 }, () => { const s = r.tra(0.8, 1.3); k.tronco(0.5 * s, 0.5 * s, 0.8 * s, 0.8 * s, 0.7 * s, { t: i % 2 ? 'tinta/scuro' : 'carta/scuro' }); if (i % 3) k.cono(0.2 * s, 1.2 * s, { y: 0.7 * s, lati: 4, t: 'nero', vento: 1 }); }));
        z.semina({ n: 12, r: 6, passo: 0.6, piazza: false, evita: [[-1.8, -1.8, 3.4]] }, (x, y, i, r) => k.triangoliDa([0, 0.05, 0, 0.5, 0.05, 0.3, 0.2, 0.05, -0.4], { x, z: y, ry: r() * 6, s: r.tra(0.6, 1.4), t: 'carta', linea: 0 }));
      });

      /* 6 · il salone: scacchiera, pareti scure coi ritratti, lo scalone col tappeto, la tavola lunghissima apparecchiata */
      A.zona(6, (z) => {
        k.oggetto({}, () => { scacchi(k, z, { passo: 1.7, ang: 0.3, t: 'nero', alta: 0.06 }); k.corona(0, 2.7, 0, PI * 2, { x: 1.9, z: -4.4, t: 'carta/chiaro', luce: 0.9, alta: 0.03 }); for (let i = 0; i < 12; i++) k.corona(3.5, 4.5, (i * PI) / 6 + 0.1, ((i + 1) * PI) / 6 - 0.1, { x: 1.9, z: -4.4, t: 'carta/chiaro', luce: 0.9, alta: 0.03 }); });
        const C = [-2.8, -12.6], tappezz = (l, alta) => { for (let x = 0.7; x < l - 0.3; x += 1.15) k.box(0.1, Math.max(0.2, alta(x) - 2.1), 0.04, { x, y: 1.5, t: 'tinta', linea: 0 }); };
        parete(k, [-6.2, 1.2], C, 9.4, { t: 'scuro/nero', cima: [[0, 0.2], [0.08, 0.3], [0.14, 0.25], [0.3, 0.55], [0.4, 0.5], [0.52, 0.8], [0.66, 0.76], [0.8, 1], [1, 1]], zoccolo: 1.3, tz: 'nero' }, (l, alta) => { tappezz(l, alta);
          ritratto(k, 2.4, 3.2, { x: l * 0.68, y: 2.6 }); ritratto(k, 1.5, 2, { x: l * 0.9, y: 4.4 }); ritratto(k, 1.3, 1.7, { x: l * 0.44, y: 2, rz: 0.16 }); ritratto(k, 1.2, 1.5, { x: l * 0.9, y: 2 });
          // la pendola
          k.gruppo({ x: l * 0.24, z: 0.4 }, () => { k.box(1, 3.4, 0.7, { t: 'nero' }); k.prisma(8, 0.42, 0.42, 0.1, { y: 2.9, z: 0.36, rx: PI / 2, t: 'carta', luce: 0.7, linea: 0 }); k.falda(1.3, 0.9, 0.6, { y: 3.4, t: 'nero' }); k.box(0.1, 1.2, 0.06, { y: 0.8, z: 0.38, t: 'carta/chiaro', linea: 0 }); k.prisma(8, 0.2, 0.2, 0.06, { y: 0.8, z: 0.38, rx: PI / 2, t: 'carta/chiaro', linea: 0 }); }); });
        parete(k, C, [6.5, -11.8], 9.4, { t: 'scuro/nero', cima: [[0, 1], [0.3, 1], [0.42, 0.84], [0.56, 0.9], [0.7, 0.6], [0.85, 0.64], [1, 0.38]], zoccolo: 1.3, tz: 'nero' }, (l, alta) => { tappezz(l, alta);
          // lo scalone: pianerottolo, porta accesa in cima, tappeto, balaustre
          const X = 5.2; k.box(3.6, 3.6, 1.5, { x: X, z: 0.75, t: 'carta/chiaro' }); k.scala(3.6, 3.6, 5.4, 9, { x: X, z: 4.2, t: 'carta/chiaro' }); k.box(1.5, 0.06, 1.5, { x: X, y: 3.6, z: 0.75, t: 'tinta/scuro', linea: 0 }); k.scala(1.5, 3.66, 5.4, 9, { x: X, z: 4.24, t: 'tinta/scuro', linea: 0.5 });
          arcoAcuto(k, 1.7, 2.2, 0.28, 0.3, { x: X, y: 3.6, z: 0.1, t: 'carta/chiaro' }); pienoAcuto(k, 1.7, 2.2, 0.08, { x: X, y: 3.6, z: 0.06, t: 'carta', luce: 1, linea: 0 }); k.sagoma([[-0.3, 0], [0.3, 0], [0.22, 1.3], [0.34, 1.7], [0, 2.2], [-0.34, 1.7], [-0.22, 1.3]], 0.05, { x: X + 0.1, y: 3.62, z: 0.14, t: 'nero', linea: 0 });
          for (const s of [-1.7, 1.7]) { for (let i = 0; i < 9; i += 2) k.box(0.14, 1.1, 0.14, { x: X + s, y: 3.6 - i * 0.4, z: 1.8 + i * 0.6, t: 'nero', linea: 0.6 }); k.tubo([[X + s, 4.75, 1.5], [X + s, 1.5, 6.9]], 0.1, { lati: 4, t: 'nero' }); k.box(0.34, 1.7, 0.34, { x: X + s, z: 7, t: 'nero' }); k.sfera(0.26, { x: X + s, y: 1.9, z: 7, t: 'carta/chiaro', dett: 0 }); }
          ritratto(k, 2.2, 2.9, { x: 1.7, y: 4.6 }); ritratto(k, 1.3, 1.7, { x: 1.2, y: 2.2, rz: -0.1 }); ritratto(k, 1.4, 1.8, { x: 8.3, y: 1.7 }); });
        // la tavola: tovaglia, piatti, candelabri, sedie dallo schienale a punta (una rovesciata)
        k.oggetto({ x: -2.1, z: -5.4, ry: -0.24, rit: 0.5 }, () => { k.box(1.9, 1.2, 8.6, { t: 'carta/chiaro' }); k.box(0.56, 0.04, 8.6, { y: 1.2, t: 'tinta/scuro', linea: 0 }); k.box(1.4, 0.3, 8, { t: 'nero', linea: 0 });
          for (let i = 0; i < 6; i++) { const q = -3.6 + i * 1.44; for (const s of [-1, 1]) { k.prisma(8, 0.3, 0.3, 0.05, { x: s * 0.62, y: 1.2, z: q, t: 'nero', linea: 0 });
            const giu = s > 0 && i === 4; k.oggetto({ x: s * 1.55, z: q + (giu ? 0.3 : 0), ry: s > 0 ? -PI / 2 : PI / 2, rx: giu ? -1.45 : 0 }, () => { k.box(0.74, 0.8, 0.7, { t: 'nero' }); k.sagoma([[-0.37, 0], [0.37, 0], [0.37, 1.6], [0, 2.3], [-0.37, 1.6]], 0.12, { y: 0.8, z: -0.3, t: 'tinta/nero' }); }); } }
          for (const q of [-2.9, 0, 2.9]) k.gruppo({ y: 1.2, z: q }, () => { k.prisma(6, 0.22, 0.08, 0.2, { t: 'nero' }); k.tubo([[0, 0.2, 0], [0, 1.1, 0]], 0.05, { lati: 4, t: 'nero' }); k.tubo([[0, 0.7, -0.5], [0, 0.55, -0.25], [0, 0.55, 0.25], [0, 0.7, 0.5]], 0.04, { lati: 4, t: 'nero' }); lume(k, { y: 1.1 }); lume(k, { y: 0.7, z: -0.5 }); lume(k, { y: 0.7, z: 0.5 }); }); });
        k.oggetto({ x: 4.6, z: -1.6, ry: -0.7 }, () => { k.box(1.5, 0.9, 1.2, { t: 'tinta/scuro' }); k.box(1.5, 1.5, 0.3, { y: 0.9, z: -0.45, t: 'tinta/scuro' }); for (const x of [-0.75, 0.75]) k.box(0.3, 1.3, 1.2, { x, t: 'nero' }); });
      });
    },
    vivo(A) {
      // il fuoco della fornace
      const fuoco = A.mobile(0, { x: -3.05, y: 0.9, z: -1.2, ry: 0.86, bordo: 1.4, ombra: false }, (k) => { k.cono(0.5, 1.3, { lati: 5, t: 'carta/chiaro', luce: 1 }); k.cono(0.3, 0.9, { x: 0.4, lati: 4, t: 'chiaro/tinta', luce: 1 }); k.cono(0.3, 0.8, { x: -0.4, lati: 4, t: 'chiaro/tinta', luce: 1 }); });
      // il cavallo a dondolo che va da solo
      const cavallo = A.mobile(1, { x: 1.2, z: 0.6, ry: 0.5 }, (k) => { const arco = []; for (let i = 0; i <= 8; i++) { const a = -0.9 + (i / 8) * 1.8; arco.push([sin(a) * 2.6, 2.6 - cos(a) * 2.6 + 0.08]); }
        for (const s of [-0.5, 0.5]) k.sagoma(arco.concat(arco.slice().reverse().map((p) => [p[0] * 0.93, p[1] + 0.22])), 0.14, { z: s, t: 'tinta/scuro' });
        for (const [x, rz] of [[-0.9, 0.2], [0.9, -0.2]]) for (const s of [-0.42, 0.42]) k.box(0.2, 1.3, 0.2, { x, y: 0.3, z: s, rz, t: 'carta/chiaro' });
        k.gruppo({ x: -1.2, y: 2, rz: -PI / 2 }, () => k.tornito([[0, 0], [0.5, 0.1], [0.62, 0.8], [0.56, 1.7], [0.5, 2.3], [0, 2.4]], 7, { t: 'carta/chiaro' })); k.box(0.9, 0.12, 1.3, { y: 2.56, t: 'tinta/scuro' });
        k.sagoma([[0.7, 2.2], [1.3, 1.9], [1.75, 3.2], [2.5, 3.1], [2.7, 3.5], [2.1, 4.1], [1.75, 4.5], [1.5, 4.2], [0.8, 3]], 0.5, { t: 'carta/chiaro' }); k.sagoma([[0.75, 2.8], [1.55, 4.25], [1.2, 4.3], [0.5, 2.9]], 0.56, { t: 'nero' }); k.box(0.14, 0.12, 0.54, { x: 2, y: 3.72, t: 'nero', linea: 0, luce: 1 });
        k.tubo([[-1.2, 2.3, 0], [-1.9, 2.6, 0], [-2.3, 1.6, 0]], [0.16, 0.14, 0.03], { lati: 4, t: 'nero' }); });
      // il lampadario colossale, appeso al nulla
      const lamp = A.mobile(6, { x: 1.9, y: 14.8, z: -4.4 }, (k) => {
        k.prisma(8, 1.5, 1.1, 0.34, { y: -0.1, t: 'nero' }); k.prisma(8, 0.8, 0.3, 0.5, { y: -0.6, t: 'carta/scuro' }); for (const [a, l] of [[0.4, 2.6], [2.3, 1.7], [4.1, 2.1]]) k.box(0.4, 0.3, l, { y: 0.1, x: sin(a) * l * 0.5, z: cos(a) * l * 0.5, ry: a, t: 'nero' });
        for (let i = 0; i < 5; i++) k.anello(0.33, 0.09, { y: -0.95 - i * 0.54, ry: ((i % 2) * PI) / 2, lati: 3, giri: 6, t: 'nero', linea: 0.7 });
        k.gruppo({ y: 1.6 }, () => { k.prisma(6, 0.25, 1, 0.6, { y: -5.7, t: 'nero' });
        k.tornito([[0, -10.4], [0.55, -9.9], [0.3, -9], [1.15, -8.2], [0.5, -7.2], [0.85, -6.4], [0.35, -5.7], [0.25, -5.1]], 8, { t: 'carta/tinta' });
        for (const [r, y, n, g] of [[4.3, -8.6, 12, 0.26], [2.5, -6.8, 6, 0.2]]) { k.anello(r, g, { rx: PI / 2, y, lati: 4, giri: n * 2, t: 'carta/chiaro' }); for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, b = ((i + 0.5) / n) * PI * 2, sa = sin(a), ca = cos(a);
          k.tubo([[sa * 0.4, y + 1.2, ca * 0.4], [sa * r * 0.5, y + 1.5, ca * r * 0.5], [sa * r * 0.8, y - 0.5, ca * r * 0.8], [sa * r, y, ca * r]], 0.09, { lati: 4, t: 'nero', linea: 0.7 });
          k.gruppo({ x: sa * r, y, z: ca * r }, () => { k.prisma(6, 0.2, 0.42, 0.22, { y: 0.2, t: 'nero', linea: 0.6 }); lume(k, { y: 0.4, s: 2.3 }); k.prisma(4, 0, 0.22, 0.9, { y: -1.15, t: 'carta/chiaro', linea: 0.5 }); });
          k.prisma(4, 0, 0.15, 0.6, { x: sin(b) * r, y: y - 0.85, z: cos(b) * r, t: 'carta/chiaro', linea: 0.5 }); } }
        k.prisma(6, 0, 0.5, 1.3, { y: -11.7, t: 'carta/chiaro' }); }); });
      // la testa della pianta, con la mascella che si apre
      const bocca = (k, giu) => { const P = [[0, 0], [0.9, 0.12], [1.5, 0.55], [1.75, 1.15]]; k.gruppo({ sz: 1.35, sy: giu ? 1 : -1 }, () => { k.tornito(P, 9, { t: 'tinta/nero' }); k.tornito(P.slice().reverse().map((p) => [p[0] * 0.94, p[1] + 0.06]), 9, { t: giu ? 'nero' : 'scuro/nero', linea: 0 });
        for (let i = 0; i < 9; i++) { const a = ((i + (giu ? 0 : 0.5)) / 9) * PI * 2; k.cono(0.19, 0.8, { x: sin(a) * 1.66, y: 1.1, z: cos(a) * 1.66, lati: 3, t: 'carta', linea: 0.6 }); } for (const [x, zz, r] of [[0.6, 0.5, 0.26], [-0.7, 0.2, 0.2], [0.1, -0.9, 0.3], [-0.3, 0.95, 0.16]]) k.prisma(6, r, r, 0.03, { x, y: -0.02, z: zz, rx: PI, t: 'carta', linea: 0 }); }); };
      const testa = A.mobile(5, { x: -1.3, y: 8.4, z: -1.2, ry: 0.6, rx: 0.8, s: 1.45 }, (k) => { k.gruppo({ y: -0.5 }, () => bocca(k, true)); k.tubo([[0, -0.3, -0.3], [0.2, 0.3, 0.6], [0.3, 0.5, 1.6], [0, 0.2, 2.5]], [0.5, 0.42, 0.26, 0.06], { lati: 4, t: 'carta/chiaro', linea: 0.6 });
        for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.95; k.sagoma([[-0.4, 0], [0.4, 0], [0.12, 1.9], [0, 2.3]], 0.08, { x: sin(a) * 1.1, y: -0.55, z: -1.6 + abs(cos(a)) * -0.3 + 0.3, ry: a + PI, rx: 1.05, t: 'nero' }); } });
      const sopra = A.mobile(5, { y: 1.9, z: -2.2, dove: testa }, (k) => k.gruppo({ z: 2.2 }, () => bocca(k, false)));
      // i libri che scappano dagli scaffali
      const libri = A.mobile(4, { x: 8, y: 9, z: 2.6, ombra: false }, (k) => { for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 1.6 + (i % 3) * 1.3; k.gruppo({ x: sin(a) * r, y: i * 0.62 - 1.5, z: cos(a) * r, ry: a + 1.57, rz: (i % 3) * 0.3 - 0.3 }, () => { for (const s of [-1, 1]) k.box(0.7, 0.07, 0.9, { x: s * 0.33, rz: s * 0.5, t: i % 2 ? 'carta/chiaro' : 'nero' }); }); } });
      // il fantasma del cimitero e i pipistrelli
      const spettro = A.mobile(3, { x: 1.6, y: 2.4, z: -1.2, ombra: false, bordo: 1.4 }, (k) => { k.tornito([[0.5, -2.3], [0.95, -1.7], [0.62, -1.3], [0.82, -0.9], [0.5, 0.2], [0.42, 0.7], [0, 1]], 7, { t: 'carta/chiaro', luce: 0.5 }); for (const x of [-0.17, 0.17]) k.box(0.13, 0.22, 0.1, { x, y: 0.42, z: 0.4, t: 'nero', linea: 0 }); k.box(0.16, 0.3, 0.1, { y: -0.02, z: 0.47, t: 'nero', linea: 0 });
        for (const s of [-1, 1]) k.tubo([[s * 0.4, 0, 0.1], [s * 0.95, -0.2, 0.5], [s * 1.2, 0.5, 0.8]], [0.2, 0.15, 0.03], { lati: 4, t: 'carta/chiaro', luce: 0.5 }); });
      const stormo = A.mobile(-1, { y: 17, ombra: false }, (k) => { for (let i = 0; i < 9; i++) k.gruppo({ x: -15 + (i % 3) * 1.9, y: (i % 4) * 1.3, z: i * 1.5 - 6, ry: 1.2, s: 0.8 + (i % 3) * 0.3 }, () => { for (const s of [-1, 1]) k.facce([[[0, 0, 0.3], [s * 0.5, 0.3, 0], [s * 1.3, 0.1, 0.2], [s * 0.9, 0, -0.2], [s * 0.5, 0.05, -0.05], [0, 0, -0.35]], [[0, 0, -0.35], [s * 0.5, 0.05, -0.05], [s * 0.9, 0, -0.2], [s * 1.3, 0.1, 0.2], [s * 0.5, 0.3, 0], [0, 0, 0.3]]], { t: 'nero' }); }); });
      const L = A.L, c0 = A.lastre[0], c3 = A.lastre[3];
      M.polvere(L, { tipo: 'brace', n: 60, area: [5, 9, 5], centro: [c0.c[0] - 3.8, c0.y + 6, c0.c[1] - 2], vel: [0.3, 2.2, 0.2], grande: 0.2, toni: ['carta', 'chiaro', 'carta'], dove: A.gruppi[0] });
      const fatui = M.polvere(L, { tipo: 'lucciole', n: 46, area: [20, 4, 13], centro: [c3.c[0], c3.y + 2, c3.c[1]], vel: [0.25, 0.3, 0.2], grande: 0.26, toni: ['carta', 'chiaro', 'carta'], quanta: 0, dove: A.gruppi[3] });
      // di notte: lo spettro esce dalla cripta e sale sulle tombe, i pipistrelli scendono dal campanile e stringono il giro
      let buio = 0, giro = 0, sx = 1.6, sy = 2.5, sz = -1.2;
      return {
        aggiorna(dt, t) {
          fuoco.scale.set(1 + sin(t * 9) * 0.12, 1 + sin(t * 13) * 0.2, 1); cavallo.rotation.z = sin(t * 1.7) * 0.2;
          lamp.rotation.z = sin(t * 0.7) * 0.2; lamp.rotation.x = cos(t * 0.55) * 0.1;
          const q = 0.5 - 0.5 * cos(t * 0.55), ap = q * q * (3 - 2 * q); // la bocca: si spalanca piano e si richiude
          testa.rotation.y = 0.6 + sin(t * 0.37) * 0.3; testa.rotation.x = 0.72 + ap * 0.2 + sin(t * 0.8) * 0.05; sopra.rotation.x = -0.06 - ap * 0.95;
          libri.rotation.y = t * 0.35; libri.position.y = A.lastre[4].y + 9 + sin(t * 0.7) * 0.5;
          spettro.position.set(A.lastre[3].c[0] + sx + sin(t * 0.33) * 0.5 * buio, A.lastre[3].y + sy + sin(t * 0.9) * 0.4, A.lastre[3].c[1] + sz); spettro.rotation.y = 0.6 + sin(t * 0.4) * 0.5; spettro.rotation.z = sin(t * 0.7) * 0.1;
          giro += dt * (0.1 + buio * 0.22); stormo.rotation.y = giro; stormo.position.y = 17 - buio * 4 + sin(t * 0.5) * 1.2;
        },
        ora(notte) { const e = M.clamp((notte - 0.3) / 0.7, 0, 1), g = e * e * (3 - 2 * e); buio = notte; fatui.userData.quanta = notte; spettro.visible = notte > 0.3;
          sx = -0.6 + 2.2 * g; sy = 0.9 + 1.9 * g; sz = -2 + 0.8 * g; spettro.scale.setScalar(0.35 + 1.05 * g); stormo.scale.setScalar(1 + notte * 0.55); },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
