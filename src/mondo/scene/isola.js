/* Last One Standing — l'isola della home (src/mondo/scene/isola.js).
 * «Ultimo in piedi», alla lettera: l'anello del logo è coricato a terra, spezzato in otto, e sopra ci stanno in cerchio
 * ventiquattro sagome da poligono, una per concorrente. Quando uno cade la sua si abbatte all'indietro e gli occhi si
 * spengono. In mezzo, sulla punta di una lama di roccia, lei: di spalle, controluce, con una sciarpa che non finisce mai. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const T = M.T, TONI = M.TONI, PI = Math.PI, H = 10.6, S = 1.72, LEI = [0.4, H, 0], PIEDE = [0.4, 0, 0], GIRO = -2.5, R1 = 10.6, R2 = 17, RF = 24.5;
  // ridipinge i triangoli già messi (da i0 in poi) guardando da che parte sono rivolti: roccia sfaccettata con una pelle sola
  const dipingi = (k, i0, fn) => { for (let v = i0 / 4; v < k.To.length / 4; v += 3) { const q = v * 3, t = fn(k.N[q], k.N[q + 1], k.N[q + 2], (k.P[q + 1] + k.P[q + 4] + k.P[q + 7]) / 3); if (t) for (let j = 0; j < 3; j++) { k.To[(v + j) * 4] = TONI[t[0]]; k.To[(v + j) * 4 + 1] = TONI[t[1]]; } } };
  const roccia = (nx, ny, nz) => (ny > 0.62 ? ['tinta', 'nero'] : nz * 0.8 + nx * 0.62 > 0.72 ? ['scuro', 'scuro'] : nx < -0.25 && ny > -0.5 ? ['tinta', 'scuro'] : ['scuro', 'nero']);

  /* ---------- le sagome: otto persone e più, ritagliate nel cartone nero ----------
   * alte 8, piedi a y = 0. o(punti, larghezze) è un osso piatto; p(punti) un ritaglio qualsiasi; occhi(x, y, largo) la fessura */
  const testa = (p, x, y, s) => p([[-0.46, 0.05], [-0.3, -0.42], [0, -0.58], [0.3, -0.42], [0.46, 0.05], [0.42, 0.5], [0.16, 0.74], [-0.2, 0.74], [-0.44, 0.5]].map((q) => [x + q[0] * (s || 1), y + q[1] * (s || 1)]));
  const gambe = (o, p, a, b, l) => { l = l || 1; o([[-0.42, 4.2], [a * 0.86, 2.3], [a, 0.35]], [0.96 * l, 0.72 * l, 0.5]); o([[0.42, 4.2], [b * 0.86, 2.3], [b, 0.35]], [0.96 * l, 0.72 * l, 0.5]); p([[a - 0.56, 0], [a + 0.32, 0], [a + 0.3, 0.55], [a - 0.26, 0.55]]); p([[b - 0.32, 0], [b + 0.56, 0], [b + 0.26, 0.55], [b - 0.3, 0.55]]); };
  const busto = (p, sp, vi, y) => p([[-0.86, 3.9], [0.86, 3.9], [vi, 4.9], [sp, 6.3], [sp * 0.72, 6.62], [0.26, 6.84], [0.24, 7.05], [-0.24, 7.05], [-0.26, 6.84], [-sp * 0.72, 6.62], [-sp, 6.3], [-vi, 4.9]].map((q) => [q[0], q[1] + (y || 0)]));
  const GENTE = [
    // braccia conserte, gambe larghe
    (o, p, occhi) => { gambe(o, p, -0.95, 0.95); busto(p, 1.32, 0.86); testa(p, 0, 7.4); o([[-1.1, 6.3], [-1.62, 5.2], [0.2, 5.05]], [0.62, 0.6, 0.5]); o([[1.1, 6.3], [1.62, 5.35], [-0.3, 5.5]], [0.62, 0.6, 0.5]); p([[-0.5, 7.7], [-0.62, 8.2], [0.1, 8.34], [0.66, 8.02], [0.48, 7.6]]); occhi(0, 7.42, 0.62); },
    // cappuccio e mani in tasca
    (o, p, occhi) => { gambe(o, p, -0.62, 0.7, 1.12); p([[-1.02, 3.6], [1.02, 3.6], [1.1, 5], [1.3, 6.1], [0.8, 6.8], [0.74, 7.5], [0.4, 8.12], [0.02, 8.36], [-0.42, 8.1], [-0.74, 7.5], [-0.8, 6.8], [-1.3, 6.1], [-1.1, 5]]); o([[-1.1, 6.1], [-1.72, 5], [-0.95, 4.1]], [0.7, 0.66, 0.56]); o([[1.1, 6.1], [1.72, 5], [0.95, 4.1]], [0.7, 0.66, 0.56]); occhi(0, 7.36, 0.6); },
    // due trecce, mani sui fianchi, gonna
    (o, p, occhi) => { o([[-0.36, 3.2], [-0.5, 0.35]], [0.62, 0.42]); o([[0.36, 3.2], [0.62, 0.35]], [0.62, 0.42]); p([[-0.96, 0], [-0.22, 0], [-0.26, 0.6], [-0.76, 0.6]]); p([[0.34, 0], [1.1, 0], [0.88, 0.6], [0.38, 0.6]]); p([[-1.36, 2.7], [1.36, 2.7], [0.6, 4.7], [-0.6, 4.7]]); busto(p, 1.02, 0.6); testa(p, 0, 7.42); o([[-0.95, 6.3], [-1.86, 5.4], [-0.74, 4.5]], [0.44, 0.4, 0.36]); o([[0.95, 6.3], [1.86, 5.4], [0.74, 4.5]], [0.44, 0.4, 0.36]); o([[-0.42, 7.8], [-0.98, 7.2], [-1.02, 6.1], [-1.24, 5.7]], [0.34, 0.42, 0.34, 0.1]); o([[0.42, 7.8], [0.98, 7.2], [1.02, 6.1], [1.24, 5.7]], [0.34, 0.42, 0.34, 0.1]); p([[-0.5, 7.5], [-0.4, 8.1], [0.4, 8.1], [0.5, 7.5]]); occhi(0, 7.4, 0.6); },
    // coda alta, una mano sul fianco e l'altra giù, peso su una gamba
    (o, p, occhi) => { gambe(o, p, -0.3, 1.2, 0.94); busto(p, 1.04, 0.62); testa(p, -0.06, 7.44); o([[0.95, 6.3], [1.78, 5.3], [0.8, 4.4]], [0.44, 0.42, 0.38]); o([[-0.95, 6.3], [-1.3, 5.1], [-1.42, 3.8]], [0.46, 0.4, 0.32]); p([[-1.62, 3.9], [-1.2, 3.9], [-1.26, 3.2], [-1.58, 3.24]]); o([[-0.1, 8.1], [0.9, 8.5], [1.36, 7.6], [1.16, 6.5]], [0.3, 0.5, 0.44, 0.06]); occhi(-0.06, 7.42, 0.58); },
    // cappotto lungo e cappello a tesa larga
    (o, p, occhi) => { gambe(o, p, -0.6, 0.6); p([[-1.42, 1.5], [-0.2, 1.7], [0, 2.4], [0.3, 1.6], [1.5, 1.4], [1.06, 4.6], [1.36, 6.2], [0.9, 6.7], [0.5, 7.2], [-0.5, 7.2], [-0.9, 6.7], [-1.36, 6.2], [-1.06, 4.6]]); testa(p, 0, 7.4); o([[-1.12, 6.2], [-1.6, 4.9], [-1.5, 3.4]], [0.64, 0.56, 0.44]); o([[1.12, 6.2], [1.6, 4.9], [1.5, 3.4]], [0.64, 0.56, 0.44]); p([[-1.3, 7.72], [1.3, 7.9], [0.56, 8.02], [0.42, 8.7], [-0.42, 8.6], [-0.58, 7.94]]); occhi(0, 7.38, 0.6); },
    // cresta, spalle grosse, braccia staccate
    (o, p, occhi) => { gambe(o, p, -1.05, 1.05, 1.16); busto(p, 1.62, 1); testa(p, 0, 7.36, 1.06); o([[-1.4, 6.3], [-2.12, 5.1], [-1.96, 3.9]], [0.86, 0.72, 0.5]); o([[1.4, 6.3], [2.12, 5.1], [1.96, 3.9]], [0.86, 0.72, 0.5]); p([[-2.3, 4], [-1.66, 4], [-1.7, 3.2], [-2.24, 3.2]]); p([[2.3, 4], [1.66, 4], [1.7, 3.2], [2.24, 3.2]]); p([[-0.16, 7.8], [-0.36, 8.5], [-0.1, 8.4], [0.02, 8.9], [0.18, 8.42], [0.42, 8.5], [0.2, 7.8]]); occhi(0, 7.36, 0.66); },
    // riccia, borsa a tracolla, una mano alla cinghia
    (o, p, occhi) => { gambe(o, p, -0.66, 0.5, 0.94); busto(p, 1.04, 0.66); p([[-0.6, 6.86], [-1.02, 7.1], [-1, 7.62], [-1.14, 7.9], [-0.8, 8.3], [-0.5, 8.64], [0, 8.56], [0.46, 8.7], [0.8, 8.3], [1.1, 7.98], [0.98, 7.56], [1.06, 7.1], [0.6, 6.86]]); o([[-0.95, 6.3], [-1.44, 5.2], [-0.36, 5.8]], [0.44, 0.42, 0.34]); o([[0.95, 6.3], [1.3, 5.1], [1.3, 3.9]], [0.44, 0.4, 0.32]); p([[0.7, 4.7], [1.9, 4.5], [2, 3.2], [0.86, 3.2]]); occhi(0, 7.42, 0.6); },
    // berretto, mazza sulla spalla
    (o, p, occhi) => { gambe(o, p, -0.8, 0.9); busto(p, 1.24, 0.82); testa(p, 0, 7.4); p([[-0.5, 7.56], [-0.46, 8.06], [0, 8.24], [0.46, 8.04], [0.52, 7.7], [1.12, 7.62], [1.1, 7.5]]); o([[-1.08, 6.3], [-1.66, 5.3], [-1.3, 6.4]], [0.56, 0.52, 0.42]); o([[1.08, 6.3], [1.5, 5.1], [1.46, 3.8]], [0.56, 0.48, 0.4]); o([[-1.06, 6.2], [-1.9, 7.6], [-2.5, 8.9]], [0.2, 0.32, 0.5]); occhi(0, 7.34, 0.62); },
    // chignon, abito lungo, braccia conserte strette
    (o, p, occhi) => { p([[-1.2, 0], [1.3, 0], [0.86, 2.4], [0.8, 3.9], [0.56, 4.9], [-0.56, 4.9], [-0.8, 3.9], [-0.78, 2.4]]); busto(p, 1, 0.56); testa(p, 0, 7.42); p([[-0.3, 8.1], [-0.42, 8.5], [-0.1, 8.86], [0.26, 8.8], [0.42, 8.44], [0.26, 8.1]]); o([[-0.9, 6.3], [-1.4, 5.3], [0.4, 5.3]], [0.42, 0.42, 0.36]); o([[0.9, 6.3], [1.4, 5.5], [-0.4, 5.66]], [0.42, 0.42, 0.36]); occhi(0, 7.42, 0.58); },
    // pugno alzato
    (o, p, occhi) => { gambe(o, p, -0.9, 0.8); busto(p, 1.2, 0.78); testa(p, 0, 7.4); o([[1.02, 6.3], [1.8, 7], [1.62, 8.5]], [0.58, 0.54, 0.42]); p([[1.34, 8.4], [1.94, 8.46], [2, 9.06], [1.34, 9.02]]); o([[-1.02, 6.3], [-1.5, 5.1], [-1.38, 3.9]], [0.56, 0.5, 0.4]); p([[-0.52, 7.5], [-0.72, 8.1], [-0.2, 8.02], [0.04, 8.44], [0.24, 8.04], [0.7, 8.24], [0.5, 7.5]]); occhi(0, 7.4, 0.62); },
  ];
  // da che parte si volta la sagoma che sta all'angolo a, se la camera guarda da w: verso di lei, ma mai di taglio
  const verso = (a, w) => { const c = Math.atan2(Math.sin(a - w), Math.cos(a - w)); return w + (Math.abs(c) < 1.35 ? PI + M.clamp(c, -0.58, 0.58) : M.clamp(c - Math.sign(c) * PI, -0.58, 0.58)); };
  // dove sta ognuna: nove dentro, quindici fuori. [disegno, specchio, scala]
  const POSTI = [[0, 1, 1], [3, 1, 0.95], [5, 1, 1.05], [2, 1, 0.84], [4, -1, 1.04], [1, 1, 0.96], [8, 1, 0.94], [7, -1, 1], [6, 1, 0.92], [1, -1, 1.02], [4, 1, 1], [2, -1, 0.88], [0, -1, 0.98], [9, 1, 1], [6, -1, 0.96], [5, -1, 0.98], [3, -1, 0.94], [8, -1, 0.9], [7, 1, 1.02], [1, 1, 0.9], [9, -1, 0.96], [0, 1, 1.03], [3, 1, 0.9], [4, 1, 0.94]]
    .map((d, i) => { const dentro = i < 9, a = dentro ? (i + 0.5) / 9 * PI * 2 : (i - 9 + 0.1) / 15 * PI * 2, r = dentro ? R1 : R2; return { d: d[0], sp: d[1], s: d[2] * 0.82, a, g: verso(a, 0.2), x: Math.sin(a) * r, z: Math.cos(a) * r }; });
  const CADE = [18, 3, 21, 14, 8, 16, 11, 5, 22, 19, 0, 13, 7, 23, 17, 2, 10, 6, 4, 15, 12, 1, 9, 20]; // chi cade prima
  const quota = (a) => [0.5, -0.5, 0.15, 0.9, -0.2, 0.6, -0.7, 0.25][Math.floor((((a + PI / 8) / (PI * 2)) % 1 + 1) % 1 * 8)];

  // una mano: palmo in giù dal polso (−y), dorso verso +x; c quanto si chiudono le dita
  const mano = (k, c, t) => { k.arto([[0, 0.1, 0], [0, -0.2, 0], [0, -0.52, 0.01]], [[0.13, 0.11], [0.24, 0.12], [0.25, 0.1]], { t, su: [1, 0, 0] });
    for (let i = 0; i < 4; i++) { const z = -0.18 + i * 0.12; let a = 0, x = 0, y = -0.48; const p = [[x, y, z]]; for (let j = 0; j < 3; j++) { a += c * (1 + i * 0.06); const l = [0.2, 0.17, 0.14][j]; x -= Math.sin(a) * l; y -= Math.cos(a) * l; p.push([x, y, z * (1 + (1.4 - c) * 0.25 * (j + 1))]); } k.arto(p, [0.075, 0.07, 0.06, 0.03], { t, lati: 5, su: [1, 0, 0] }); }
    k.arto([[-0.04, -0.12, 0.2], [-0.12, -0.32, 0.34], [-0.2 - c * 0.04, -0.52, 0.34 - c * 0.12]], [0.09, 0.08, 0.04], { t, lati: 5 }); };

  const P = (o, r, az, el, x) => Object.assign({ o, r, az, el, fov: 26, asp: 0.98 }, x);
  M.scenario('isola', {
    tinta: 162, nebbia: [120, 260, 0, 5], linea: 2.4, sole: [0.36, 0.6, -0.72], luna: [0.36, 0.6, -0.72], ombra: { centro: [0, 5, 0], raggio: 33 },
    cielo: { dipinto: null, disegno: 'cerchi', piega: [0.115, 0.52, 0], disco: [0, 0.1, 0.36] },
    pose: {
      base: P([1.4, 12.4, 0], 80, 0, 0.2), gioca: P([1.7, 16.2, 0], 55, 0.34, 0.3), cast: P([1, 15.2, 0], 45, -0.46, -0.2, { fov: 34 }), arena: P([0.6, 3, 1], 100, 0.2, 1.08), riprendi: P([0, 23, 0], 13.5, 3.62, 0.04, { sx: 0.2, sy: -0.06 }), festa: P([-0.4, 15.7, 0], 53, 2.5, -0.23, { roll: 0.14, sx: 0.16 }),
      trofei: P([0, 12.6, 0], 78, -1.02, 0.3), giu1: P([0, 14, 0], 70, -0.75, 0.2, { sx: 0.4 }), giu2: P([0, 14, 0], 60, 2.2, 0.16), giu3: P([0, 17, 0], 76, 3.7, 0.24, { sx: 0.3, sy: 0.34 }),
    },
    costruisci(k) {
      const r = k.rnd;
      // L'ANELLO — otto spicchi staccati, ognuno alla sua quota; sul bordo la fascia di carta: è l'anello del logo, coricato
      for (let i = 0; i < 8; i++) { const a = i * PI / 4, y = quota(a), g = 0.05, n = 7, b = [];
        for (let j = 0; j < n; j++) { const c = a - PI / 8 + g + (PI / 4 - g * 2) * j / (n - 1), q = RF + (j % 2 ? 0.5 : -0.2); b.push([Math.sin(c) * q, Math.cos(c) * q]); } for (let j = 2; j >= 0; j--) { const c = a - PI / 8 + g * 3 + (PI / 4 - g * 6) * j / 2; b.push([Math.sin(c) * 5.4, Math.cos(c) * 5.4]); }
        const cx = Math.sin(a) * 16, cz = Math.cos(a) * 16, giu = (s, d) => b.map((q) => [cx + (q[0] - cx) * s, y - d * (0.75 + r() * 0.5), cz + (q[1] - cz) * s]);
        k.oggetto({ rit: 0.05 + i * 0.03, libero: 1 }, () => { k.st.perno = [cx, y - 6, cz]; const i0 = k.To.length; k.pelle([b.map((q) => [q[0], y, q[1]]), giu(0.97, 1.6), giu(0.72, 4.5), giu(0.24, 9)]); dipingi(k, i0, (nx, ny, nz) => (ny > 0.9 ? (i % 2 ? ['tinta', 'nero'] : ['scuro', 'nero']) : roccia(nx, ny * 0.5, nz)));
          k.corona(RF - 5.2, RF - 0.9, a - PI / 8 + g * 1.7, a + PI / 8 - g * 1.7, { y, t: 'carta/nero' }); k.corona(R1 - 0.12, R1 + 0.12, a - PI / 8 + g * 2.4, a + PI / 8 - g * 2.4, { y, t: i % 2 ? 'nero' : 'tinta/nero' }); }); }
      // LA LAMA — una zanna di roccia che sale storta e si sporge verso sinistra: le sta sotto i piedi
      k.oggetto({ rit: 0 }, () => { k.st.perno = PIEDE; const i0 = k.To.length, st = [[9.5, -5, 5.4, 4], [6.8, 3.2, 4.6, 11], [3.4, H - 1.6, 3, 14], [-0.6, H + 0.35, 2.5, 9.6], [-4, H + 1.5, 1.7, 5.4], [-11.4, H + 4.1, 0.06, 0.12]];
        k.pelle(st.map(([x, y, w, d], i) => [[x, y, w], [x + 0.2, y + 0.05, 0], [x, y, -w], [x + 0.5, y - d * 0.36, -w * 1.12], [x + 1.4 - i * 0.2, y - d, -w * 0.3], [x + 1.6 - i * 0.2, y - d * 1.04, w * 0.34], [x + 0.9, y - d * 0.42, w * 1.2]]), { aperto: 1 }); dipingi(k, i0, roccia); });
      // schegge attorno alla lama
      [[-6.5, 3.4, 2.2, 6, 0.4], [7.2, 6, 1.7, 5, -0.3], [-3.4, -6, 1.8, 7, 0.24]].forEach(([x, z, w, h, g]) => k.oggetto({ x, z, rz: g, y: -1, libero: 1 }, () => { const i0 = k.To.length; k.prisma(5, w, 0, h, { fase: x }); dipingi(k, i0, roccia); }));
      // i piedistalli delle sagome: girano sul posto e si ribaltano
      POSTI.forEach((q) => k.oggetto({ x: q.x, y: quota(q.a), z: q.z, libero: 1 }, () => k.prisma(9, 1.4 * q.s, 1.25 * q.s, 0.24, { t: 'nero' })));
      // LEI — tutto tranne la testa, che si gira. Ogni membro è un corpo solo: la coscia nasce nel bacino, il deltoide nel busto, il palmo nel polso
      k.gruppo({ x: LEI[0], y: LEI[1], z: LEI[2], ry: GIRO, s: S, rit: 0 }, () => { k.st.perno = PIEDE; const N = 'chiaro/nero', T2 = 'tinta/scuro', Z = [0, 0, 1];
        // gambe: il peso sta sulla destra, la sinistra è un passo avanti, più in alto sul dorso della lama
        [[1, 0.34, 0.46], [-1, -0.34, -0.36]].forEach(([l, y, z]) => { const x = l * 0.92, av = l > 0 ? 0.26 : 0.02, gin = [l * 0.7, 2.26 + y * 0.6, z * 0.72 + av], cav = [x, 0.62 + y, z - 0.1];
          k.membro([[l * 0.26, 4.2, -0.03], [l * 0.44, 3.55, z * 0.24 + av * 0.5], gin, [l * 0.8, 1.6 + y * 0.8, z * 0.86 - 0.04]], [[0.36, 0.42], [0.41, 0.45], [0.27, 0.29], [0.26, 0.29]], { t: T2, lati: 9, su: Z, n: 3 });
          // stivale: gambale col risvolto, polpaccio pieno dietro, collo del piede e suola col tacco
          k.membro([[l * 0.725, 2.1 + y * 0.63, z * 0.75 + av * 0.75], [l * 0.8, 1.56 + y * 0.8, z * 0.86 - 0.1], cav, [x, 0.22 + y, z - 0.1]], [[0.345, 0.36], [0.335, 0.39], [0.21, 0.24], [0.24, 0.28]], { t: N, lati: 9, su: Z, n: 2 });
          k.arto([[l * 0.715, 2.2 + y * 0.62, z * 0.745 + av * 0.8], [l * 0.74, 1.96 + y * 0.66, z * 0.77 + av * 0.6]], [[0.36, 0.38], [0.39, 0.41]], { t: 'nero', lati: 9, su: Z }); for (const e of [0.42, 0.86]) k.arto([[l * 0.8 + (x - l * 0.8) * e, 1.56 + y * 0.8 + (cav[1] - 1.56 - y * 0.8) * e, z * 0.86 - 0.1 + (cav[2] - z * 0.86 + 0.1) * e], [l * 0.8 + (x - l * 0.8) * (e + 0.12), 1.56 + y * 0.8 + (cav[1] - 1.56 - y * 0.8) * (e + 0.12), z * 0.86 - 0.1 + (cav[2] - z * 0.86 + 0.1) * (e + 0.12)]], e < 0.5 ? [0.325, 0.31] : [0.265, 0.265], { t: 'nero', lati: 9, su: Z, linea: 0 });
          k.gruppo({ x, y, z, ry: l * 0.3 }, () => { k.arto([[0, 0.24, -0.4], [0, 0.32, -0.12], [0, 0.28, 0.2], [0, 0.2, 0.52], [0, 0.15, 0.84], [0, 0.12, 0.98]], [[0.17, 0.18], [0.27, 0.31], [0.27, 0.26], [0.29, 0.18], [0.22, 0.13], [0.08, 0.07]], { t: N, lati: 8 }); k.estrudi([[-0.22, -0.44], [0.22, -0.44], [0.27, -0.1], [0.3, 0.5], [0.22, 0.92], [0, 1.04], [-0.22, 0.92], [-0.3, 0.5], [-0.27, -0.1]], 0.13, { y: -0.02, t: 'nero' }); k.box(0.46, 0.14, 0.36, { z: -0.28, y: -0.12, t: 'nero', linea: 0 }); }); });
        // bacino e cintura
        k.arto([[0, 3.66, -0.02], [0, 3.96, -0.05], [0, 4.3, -0.02], [0, 4.7, 0]], [[0.36, 0.32], [0.63, 0.5], [0.58, 0.44], [0.44, 0.34]], { t: T2, lati: 12, su: Z }); k.arto([[0, 4.24, -0.01], [0, 4.46, 0]], [[0.62, 0.475], [0.575, 0.445]], { t: 'carta/tinta', lati: 12, su: Z }); k.box(0.3, 0.22, 0.1, { y: 4.24, z: 0.45, t: 'nero' });
        for (const l of [-1, 1]) k.arto([[l * 0.12, 4.1, -0.52], [l * 0.42, 4.14, -0.44]], [0.02, 0.02], { t: 'nero', lati: 4, linea: 0 });
        // la cinghia sulla coscia, con la fondina
        k.arto([[-0.47, 3.42, -0.08], [-0.51, 3.2, -0.11]], [[0.46, 0.5], [0.45, 0.485]], { t: 'nero', lati: 9, su: Z, linea: 0 }); k.box(0.18, 0.74, 0.4, { x: -0.92, y: 2.86, z: -0.04, rz: 0.08, t: 'nero' });
        k.gruppo({ y: 4.55, ry: 0.1, rz: -0.035 }, () => k.gruppo({ y: -4.55 }, () => {
          // il busto: vita stretta, gabbia larga, trapezi che salgono al collo
          k.arto([[0, 4.5, 0], [0, 4.72, 0], [0, 5.02, 0.02], [0, 5.42, 0.03], [0, 5.86, 0.01], [0, 6.2, -0.03], [0, 6.46, -0.05], [0, 6.66, -0.03], [0, 6.86, 0]], [[0.53, 0.41], [0.47, 0.37], [0.44, 0.34], [0.55, 0.41], [0.73, 0.46], [0.8, 0.42], [0.57, 0.34], [0.31, 0.27], [0.25, 0.24]], { t: N, lati: 12, su: Z }); k.arto([[0, 4.42, 0], [0, 4.6, 0]], [[0.62, 0.485], [0.56, 0.44]], { t: 'nero', lati: 12, su: Z });
          // davanti: cerniera e tracolla; dietro: cucitura delle spalle, spina e l'anello del logo spezzato in otto
          k.arto([[0, 4.7, 0.4], [0, 5.42, 0.435], [0, 5.88, 0.47], [0, 6.3, 0.38], [0, 6.6, 0.28]], [[0.035, 0.02]].concat(Array(4).fill([0.035, 0.03])), { t: 'nero', lati: 4, su: Z, linea: 0 });
          k.membro([[0.66, 6.42, -0.06], [0.5, 6.32, 0.33], [0.08, 5.8, 0.5], [-0.36, 5.2, 0.38], [-0.6, 4.84, 0.02]], [[0.1, 0.05], [0.1, 0.06], [0.1, 0.05], [0.1, 0.06], [0.1, 0.05]], { t: 'nero', lati: 4, su: Z, linea: 0, n: 2 }); k.membro([[0.66, 6.42, -0.06], [0.5, 6.24, -0.42], [0.1, 5.86, -0.49], [-0.36, 5.24, -0.38], [-0.6, 4.84, 0.02]], [[0.1, 0.05], [0.09, 0.05], [0.09, 0.05], [0.09, 0.05], [0.1, 0.05]], { t: 'nero', lati: 4, su: Z, linea: 0, n: 2 });
          for (const l of [-1, 1]) { k.membro([[l * 0.06, 6.34, -0.36], [l * 0.42, 6.22, -0.4], [l * 0.7, 5.98, -0.33]], [[0.022, 0.03]].concat([[0.022, 0.03], [0.022, 0.03]]), { t: 'tinta/scuro', lati: 4, su: Z, linea: 0, n: 2 }); k.membro([[l * 0.56, 5.7, -0.34], [l * 0.36, 5.2, -0.31], [l * 0.32, 4.72, -0.31]], [[0.022, 0.04], [0.022, 0.05], [0.022, 0.04]], { t: 'tinta/scuro', lati: 4, su: Z, linea: 0, n: 2 }); }
          k.gruppo({ y: 5.68, z: -0.485, rx: -PI / 2 - 0.05 }, () => { k.prisma(16, 0.44, 0.44, 0.03, { y: -0.05, t: 'nero', linea: 0 }); for (let i = 0; i < 8; i++) k.corona(0.25, 0.38, i * PI / 4 + 0.07, (i + 1) * PI / 4 - 0.07, { t: 'carta/carta' }); });
          // braccia: la sinistra chiude il pugno, la destra è aperta e pronta
          [[1, [1.3, 5.12, -0.34], [1.5, 4.08, 0.1], 0.95, [0.12, -1, 0.24]], [-1, [-1.3, 5.18, -0.3], [-1.78, 4.2, 0.06], 0.3, [-0.3, -1, 0.2]]].forEach(([l, g, w, c, v]) => {
            k.membro([[l * 0.44, 6.24, -0.02], [l * 0.84, 6.1, -0.05], g, w], [[0.27, 0.28], [0.27, 0.3], [0.175, 0.19], [0.125, 0.135]], { t: N, lati: 9, n: 4, su: Z }); const a = (e) => g.map((q, i) => q + (w[i] - q) * e);
            k.arto([a(0.2), a(0.46)], [[0.2, 0.215], [0.195, 0.205]], { t: 'nero', lati: 9, su: Z, linea: 0 }); for (const e of [0.62, 0.74, 0.86]) k.arto([a(e), a(e + 0.09)], [[0.2 - e * 0.045, 0.21 - e * 0.045], [0.195 - e * 0.045, 0.205 - e * 0.045]], { t: 'carta/tinta', lati: 9, su: Z, linea: 0.5 });
            k.gruppo({ x: l * 0.86, y: 6.2, z: -0.05, rz: -l * 0.5 }, () => k.arto([[0, -0.3, 0], [0, 0.02, 0], [0, 0.22, 0]], [[0.3, 0.33], [0.3, 0.32], [0.13, 0.15]], { t: 'nero', lati: 9, su: Z }));
            k.mano({ polso: w, verso: v, dorso: [l, 0.1, -0.1], lato: l > 0 ? 1 : -1, s: 0.57, grosse: 1.1, dita: c > 0.8 ? [1, 1, 1, 1] : [0.22, 0.3, 0.36, 0.42], pollice: c > 0.8 ? 0.9 : 0.1, apre: 0.26, t: 'carta/nero', lati: 6 }); });
        }));
        // la sciarpa attorno al collo: due giri morbidi, e sulla nuca il nodo da cui partono le code
        k.membro(Array.from({ length: 12 }, (_, i) => { const a = 2.6 + i / 11 * PI * 2.15; return [Math.sin(a) * (0.4 - i * 0.004), 6.74 + Math.cos(a) * 0.09 + i * 0.014, Math.cos(a) * 0.37]; }), Array.from({ length: 12 }, (_, i) => [0.17 + (i % 3) * 0.02, 0.2]), { t: T2, lati: 7, n: 2 }); k.membro([[0.3, 6.98, 0.2], [0, 6.94, 0.42], [-0.34, 7.02, 0.18], [-0.24, 7.06, -0.24], [0.1, 7.02, -0.36]], [0.1, 0.14, 0.13, 0.13, 0.1], { t: T2, lati: 6, n: 2 }); k.sfera(0.23, { y: 6.86, z: -0.44, x: -0.04, sx: 1.2, t: T2 });
      });
    },
    vivo(S_) {
      const L = S_.L;
      // le sagome: una maglia sola; chi cade riscrive i suoi vertici, gli altri non costano niente
      const k = M.kit('sagome'), tratti = [];
      POSTI.forEach((q) => { const y = quota(q.a) + 0.2, v0 = k.P.length / 3; let e0 = 0, e1 = 0;
        k.gruppo({ x: q.x, y, z: q.z, ry: q.g, sx: q.s * q.sp, sy: q.s, sz: q.s, rit: 0.3 + (Math.abs(q.a - PI) / PI) * 0.6, libero: 1 }, () => { k.st.perno = [q.x, y, q.z];
          const p = (l) => k.sagoma(l, 0.3, { t: 'nero' }), o = (l, w) => { const a = [], b = []; l.forEach((c, i) => { const s = l[Math.max(0, i - 1)], f = l[Math.min(l.length - 1, i + 1)], m = Math.hypot(f[0] - s[0], f[1] - s[1]) || 1, nx = -(f[1] - s[1]) / m * w[i] / 2, ny = (f[0] - s[0]) / m * w[i] / 2; a.push([c[0] + nx, c[1] + ny]); b.unshift([c[0] - nx, c[1] - ny]); }); p(a.concat(b)); };
          GENTE[q.d](o, p, (x, h, w) => { e0 = k.P.length / 3; k.sagoma([[x - w / 2, h + 0.13], [x - w * 0.08, h + 0.03], [x + w * 0.08, h + 0.03], [x + w / 2, h + 0.13], [x + w * 0.4, h - 0.1], [x - w * 0.4, h - 0.1]], 0.4, { t: 'carta/carta', linea: 0, luce: 1 }); e1 = k.P.length / 3; }); });
        tratti.push({ v0, v1: k.P.length / 3, e0, e1, y, a: q.a, g: q.g, giro: 0, x: q.x, z: q.z, k: 0, v: 0, meta: 0, ritardo: 0, acceso: true }); });
      const geo = k.geometria(), A = ['position', 'normal', 'aLiscia'].map((n) => geo.attributes[n]), B = A.map((a) => a.array.slice()), To = geo.attributes.aTono; A.concat(To).forEach((a) => a.setUsage(T.DynamicDrawUsage || 35048));
      S_.sagome = M.monta(L, geo, { stato: S_.stato, bordo: 2, tonoBordo: 'carta' });
      // rimette in posa la sagoma d: voltata di d.giro sul perno e abbattuta di d.k radianti, sempre verso fuori
      const piega = (d) => { const c = Math.cos(d.k), s = Math.sin(d.k), g = d.g + d.giro, cg = Math.cos(d.giro), sg = Math.sin(d.giro), fuori = Math.cos(g - d.a) > 0 ? -1 : 1, ux = -Math.cos(g) * fuori, uz = Math.sin(g) * fuori;
        for (let n = 0; n < 3; n++) { const arr = A[n].array, b = B[n], w = n ? 4 : 3, ox = n ? 0 : d.x, oy = n ? 0 : d.y, oz = n ? 0 : d.z; for (let i = d.v0 * w; i < d.v1 * w; i += w) { const x0 = b[i] - ox, y = b[i + 1] - oy, z0 = b[i + 2] - oz, x = x0 * cg + z0 * sg, z = z0 * cg - x0 * sg, q = (ux * x + uz * z) * (1 - c); arr[i] = ox + x * c - uz * y * s + ux * q; arr[i + 1] = oy + y * c + (uz * x - ux * z) * s; arr[i + 2] = oz + z * c + ux * y * s + uz * q; } A[n].needsUpdate = true; } };
      // le sagome sono bersagli girevoli: quando la camera cambia lato ruotano sul perno (davanti e dietro sono uguali: basta mezzo giro)
      const volta = (d, w) => { const x = verso(d.a, w) - d.g; return x - Math.round(x / PI) * PI; };
      const occhi = (d, si) => { if (d.acceso === si) return; d.acceso = si; for (let i = d.e0; i < d.e1; i++) { To.array[i * 4] = To.array[i * 4 + 1] = si ? TONI.carta : TONI.nero; To.array[i * 4 + 2] = si ? 1 : 0; } To.needsUpdate = true; };
      const GIU = PI / 2 - 0.01; let raffica = 0, detto = -1;

      // la testa, col suo collo e i capelli al vento
      const cs = Math.cos(GIRO), sn = Math.sin(GIRO), qui = (x, y, z) => [LEI[0] + (x * cs + z * sn) * S, LEI[1] + y * S, LEI[2] + (-x * sn + z * cs) * S], c0 = qui(0, 6.86, 0);
const testone = S_.mobile({ x: c0[0], y: c0[1], z: c0[2], ry: GIRO, s: S, bordo: 2.4 }, (k) => { const PELLE = 'carta/tinta', CAP = 'tinta/nero', Z = [0, 0, 1]; k.st.luce = 0.4; k.st.perno = [0, -c0[1] / S, 0];
        k.arto([[0, -0.25, -0.06], [0, 0.1, -0.05], [0, 0.42, -0.04]], [[0.23, 0.22], [0.19, 0.2], [0.22, 0.24]], { t: PELLE, lati: 9, su: Z });
        // il volto scolpito a quote: mezzo profilo dalla nuca al centro della faccia [x, z], specchiato
        k.pelle([[0.17, [0, 0.02], [0.05, 0.05], [0.08, 0.13], [0.1, 0.21], [0.085, 0.29], [0.05, 0.345], [0, 0.36]], [0.28, [0, -0.14], [0.13, -0.1], [0.21, 0.01], [0.225, 0.14], [0.165, 0.28], [0.08, 0.375], [0, 0.4]], [0.44, [0, -0.28], [0.2, -0.24], [0.295, -0.05], [0.295, 0.1], [0.225, 0.27], [0.1, 0.375], [0, 0.4]], [0.57, [0, -0.36], [0.25, -0.3], [0.34, -0.07], [0.34, 0.1], [0.28, 0.27], [0.12, 0.365], [0, 0.39]], [0.69, [0, -0.41], [0.29, -0.33], [0.37, -0.07], [0.37, 0.11], [0.315, 0.27], [0.13, 0.35], [0, 0.385]], [0.8, [0, -0.43], [0.31, -0.34], [0.375, -0.07], [0.365, 0.12], [0.3, 0.255], [0.13, 0.315], [0, 0.37]], [0.9, [0, -0.43], [0.31, -0.34], [0.375, -0.06], [0.36, 0.14], [0.3, 0.3], [0.14, 0.39], [0, 0.405]], [1.1, [0, -0.4], [0.29, -0.31], [0.35, -0.05], [0.33, 0.14], [0.26, 0.28], [0.12, 0.35], [0, 0.365]], [1.27, [0, -0.28], [0.2, -0.22], [0.25, -0.03], [0.23, 0.1], [0.17, 0.2], [0.08, 0.25], [0, 0.26]]].map(([y, ...h]) => h.map(([x, z]) => [x, y, z]).concat(h.slice(1, -1).reverse().map(([x, z]) => [-x, y, z]))), { t: PELLE });
        k.pelle([[0.87, 0.03, 0.37, 0.4], [0.74, 0.045, 0.35, 0.455], [0.63, 0.065, 0.35, 0.53], [0.575, 0.075, 0.35, 0.49], [0.555, 0.05, 0.36, 0.41]].map(([y, w, z0, z1]) => [[-w * 1.3, y, z0], [-w * 0.5, y, z1], [w * 0.5, y, z1], [w * 1.3, y, z0]]), { t: PELLE, linea: 0.4 });   // il naso
        for (const l of [-1, 1]) { k.arto([[l * 0.36, 0.6, -0.02], [l * 0.4, 0.74, -0.06], [l * 0.37, 0.86, -0.04]], [[0.03, 0.05], [0.05, 0.09], [0.03, 0.05]], { t: PELLE, lati: 6, su: Z });
          // l'occhio: palpebra nera a taglio, bianco, iride accesa; sopra il sopracciglio che scende verso il naso
          k.gruppo({ x: l * 0.195, y: 0.775, z: 0.312, ry: l * 0.4, rx: -0.06, linea: 0, luce: 0 }, () => { const q = (p, z, t, u) => k.sagoma(p.map(([a, b]) => [a * l, b]), 0.02, { z, t, luce: u || 0 });
            q([[-0.12, -0.03], [-0.05, 0.045], [0.06, 0.075], [0.16, 0.085], [0.11, 0.015], [0.06, -0.05], [-0.04, -0.06]], 0.012, 'nero'); q([[-0.085, -0.024], [-0.03, 0.012], [0.09, 0.03], [0.05, -0.032], [-0.03, -0.042]], 0.026, 'carta', 0.6); q([[-0.012, 0.016], [0.046, 0.024], [0.044, -0.03], [-0.006, -0.036]], 0.04, 'tinta', 1); q([[0.006, 0.01], [0.03, 0.012], [0.028, -0.018], [0.008, -0.02]], 0.052, 'nero');
            q([[-0.13, 0.1], [0, 0.155], [0.17, 0.185], [0.14, 0.145], [0.01, 0.112], [-0.12, 0.062]], 0.075, 'nero'); }); }
        // la bocca: una riga dura, il labbro sotto, l'ombra del mento; sulla guancia un graffio vecchio
        k.gruppo({ linea: 0, luce: 0 }, () => { k.sagoma([[-0.105, 0.452], [-0.04, 0.466], [0, 0.456], [0.04, 0.466], [0.105, 0.452], [0.05, 0.436], [0, 0.44], [-0.05, 0.436]], 0.03, { z: 0.4, t: 'nero' }); k.sagoma([[-0.055, 0.415], [0.055, 0.415], [0.035, 0.392], [-0.035, 0.392]], 0.02, { z: 0.402, t: 'tinta' }); k.gruppo({ x: -0.235, y: 0.62, z: 0.31, ry: -0.7 }, () => k.sagoma([[-0.07, 0.045], [-0.055, 0.06], [0.075, -0.03], [0.065, -0.05]], 0.02, { t: 'nero' })); });
        k.st.luce = 0;
        // i capelli: una calotta e ciocche piene, dalla radice alla punta, tutte spinte dallo stesso vento della sciarpa
        k.arto([[0, 0.42, -0.3], [0, 0.7, -0.2], [0, 1.0, -0.12], [0, 1.24, -0.06], [0, 1.42, -0.06], [0, 1.52, -0.08]], [[0.26, 0.16], [0.43, 0.34], [0.46, 0.42], [0.41, 0.42], [0.26, 0.28], [0.08, 0.1]], { t: CAP, lati: 10, su: Z });
        [[[0.3, 1.16, 0.26], [-0.06, 1.44, 0.24], [-0.6, 1.5, -0.08], [-1.24, 1.3, -0.5], 0.19], [[0.34, 1.3, 0.06], [-0.2, 1.66, -0.04], [-0.96, 1.72, -0.5], [-1.84, 1.98, -1.02], 0.25], [[0.2, 1.36, -0.2], [-0.42, 1.52, -0.36], [-1.2, 1.38, -0.86], [-2.18, 1.6, -1.42], 0.3], [[-0.02, 1.12, -0.36], [-0.56, 1.12, -0.6], [-1.24, 0.9, -1.08], [-2.02, 1.06, -1.62], 0.3], [[0.1, 0.86, -0.42], [-0.36, 0.74, -0.66], [-0.92, 0.5, -1.06], [-1.6, 0.56, -1.5], 0.24], [[0.06, 0.6, -0.4], [-0.2, 0.42, -0.58], [-0.56, 0.2, -0.84], [-1.02, 0.2, -1.12], 0.16], [[-0.36, 1.0, 0.1], [-0.56, 0.84, -0.04], [-0.88, 0.62, -0.34], [-1.34, 0.62, -0.62], 0.13]].forEach(([a, b, c, d, w]) => k.membro([a, b, c, d], [[w * 0.9, w * 0.62], [w, w * 0.6], [w * 0.68, w * 0.42], 0.012], { t: CAP, lati: 6, n: 2 }));
        // il ciuffo: tre lame corte sulla fronte, e la basetta davanti all'orecchio
        [[[0.24, 1.3, 0.24], [0.06, 1.22, 0.4], [-0.14, 0.98, 0.42], 0.13], [[0.32, 1.22, 0.16], [0.27, 1.12, 0.33], [0.13, 0.93, 0.41], 0.11], [[0.36, 1.14, 0.06], [0.39, 0.9, 0.14], [0.33, 0.58, 0.15], 0.08], [[-0.32, 1.2, 0.12], [-0.38, 0.94, 0.13], [-0.35, 0.68, 0.1], 0.07]].forEach(([a, b, c, w]) => k.membro([a, b, c], [[w, w * 0.6], [w * 0.9, w * 0.45], 0.012], { t: CAP, lati: 5, n: 2, su: Z })); });

      // la sciarpa: parte dalla nuca e attraversa tutto, verso destra e verso chi guarda
      const lunga = (nuca, X, Y, Z, w0, w1, f0, giri) => (u, v, t, p) => { const g = 1 + raffica * 0.6, a = Math.min(1, u * 2.4), f = u * giri - t * 1.25 * 1 + f0, onda = Math.sin(f) * (0.6 + 3 * u) * a * g, tw = Math.sin(f * 0.86 + 0.9) * 1.9 * a + 0.3, w = (M.lerp(w0, w1, Math.min(1, u * 1.6)) * (1 - Math.max(0, u - 0.86) * 3 * Math.abs(v - 0.35))) * (v - 0.5);
        p[0] = nuca[0] + X * u + Math.cos(f) * 0.9 * a; p[1] = nuca[1] + Y * u + onda + Math.cos(tw) * w; p[2] = nuca[2] + Z * u * u + Math.sin(f * 0.7 + 1) * 1.8 * a + Math.sin(tw) * w; };
      const tessuto = (u, v) => (v > 0.8 && u > 0.2 ? 'carta/carta' : 'tinta/tinta'), tinge = (n) => teli.forEach((q) => { const a = q.mesh.geometry.attributes.aTono, da = n ? TONI.tinta : TONI.chiaro, x = n ? TONI.chiaro : TONI.tinta; for (let i = 0; i < a.array.length; i += 4) if (a.array[i] === da) a.array[i] = a.array[i + 1] = x; a.needsUpdate = true; }); let buio = false;   // di notte la stoffa sale di un tono: resta la cosa più accesa
      const teli = [S_.telo({ nu: 60, nv: 5, tono: tessuto, rovescio: 'scuro/scuro', bordo: 2.6, spessore: 0.1, ombra: false, forma: lunga(qui(0, 6.86, -0.3), 38, 5, 26, 1.3, 5.6, 0, 11) }), S_.telo({ nu: 24, nv: 5, tono: tessuto, rovescio: 'scuro/scuro', bordo: 2.6, spessore: 0.1, ombra: false, forma: lunga(qui(-0.1, 6.66, -0.22), 14, -5, 6, 0.4, 2.8, 2.6, 6.4) })];

      teli.forEach((q) => { const a = q.mesh.geometry.attributes.aPerno.array; for (let i = 0; i < a.length; i += 4) a[i] = PIEDE[0]; });   // lama, lei e sciarpa salgono da terra insieme
      S_.polvere({ tipo: 'schegge', n: 34, area: [64, 30, 44], centro: [0, 17, 2], vel: [8, 0.5, 3.4], grande: 0.5, toni: ['carta', 'tinta', 'nero', 'chiaro'] });
      S_.luna([1.4, H + 7.6, 0], 13.6);
      return {
        lumi(vivi, tot) { const n = Math.round(24 * M.clamp(vivi / (tot || 24), 0, 1)), subito = detto < 0 || M.ridotto, prima = detto; detto = n; let coda = 0;
          CADE.forEach((s, i) => { const d = tratti[s], giu = i < 24 - n ? 1 : 0; if (d.meta === giu && !subito) return; d.meta = giu; d.ritardo = subito ? 0 : coda++ * 0.045; if (subito) { d.k = giu * GIU; d.v = 0; d.giro = volta(d, L.camera.p.az); piega(d); occhi(d, !giu); } });
          if (n < prima) raffica = 1; M.ombreNuove(L, 4); M.sporca(); },
        aggiorna(dt, t) {
          let mosso = false; const C = L.camera, morbido = C.volo && !M.ridotto ? 1 - Math.exp(-dt * 11) : 1;
          for (let i = 0; i < 24; i++) { const d = tratti[i]; if (d.ritardo > 0) { d.ritardo -= dt; continue; } const m = d.meta * GIU;
            if (d.k === m && !d.v) { if (m) continue; let x = volta(d, C.p.az) - d.giro; x -= Math.round(x / PI) * PI; if (Math.abs(x) < 0.01) continue; d.giro += x * morbido; piega(d); mosso = true; continue; }
            mosso = true; occhi(d, !d.meta);
            if (d.meta) { d.v += (3 + Math.sin(d.k) * 26) * dt; d.k += d.v * dt; if (d.k >= GIU) { d.k = GIU; d.v = d.v > 1.6 ? -d.v * 0.24 : 0; } } else { d.v += ((m - d.k) * 190 - d.v * 15) * dt; d.k += d.v * dt; if (Math.abs(d.k) < 0.004 && Math.abs(d.v) < 0.05) { d.k = 0; d.v = 0; } }
            piega(d); }
          if (mosso) M.ombreNuove(L, 2);
          raffica = Math.max(0, raffica - dt * 0.7); testone.rotation.set(Math.sin(t * 0.6) * 0.03, GIRO + Math.sin(t * 0.27) * 0.16 - raffica * 0.35, 0, 'YXZ'); if (buio !== L.notte > 0.5) tinge((buio = !buio)); teli[0].aggiorna(t); teli[1].aggiorna(t);
          const p = L.camera.p; if (S_.lunaDi) { const v = M.clamp((30 - p.r) / 15, 0, 1); S_.lunaDi.r = p.r * (0.172 + v * 0.05); S_.lunaDi.p[0] = 1.4 - v; S_.lunaDi.p[1] = Math.max(H + 7.6, p.o[1] + 0.7); } S_.disco();   // il disco le fa da aureola, sempre della stessa misura
        },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
