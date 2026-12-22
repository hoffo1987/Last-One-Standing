/* Scenario «scifi»: la stazione andata in pezzi. Ogni lastra è una sezione di scafo tagliata (ponti, oblò, travi, cavi che
 * pendono); dietro, alto, il reattore ancora acceso che di notte tinge i bordi delle lastre vicine, davanti i moduli
 * abitativi; sullo sfondo il pianeta con l'anello.
 * 0 Hangar · 1 Serra idroponica · 2 Reattore · 3 Ponte di comando · 4 Moduli abitativi · 5 Condotti di servizio
 * Dentro ogni zona si lavora girati verso la camera base: x = destra dello schermo, z = verso chi guarda. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.arena) return;
  const T = M.T, { sin, cos, PI } = Math, AZ = 0.62, C = cos(AZ), S = sin(AZ);
  const W = (a, b) => [a * C + b * S, -a * S + b * C], pz = (a, b, r) => [...W(a, b), r]; // dallo schermo alla lastra
  let scint = []; // dove sprizzano le scintille dei cavi tranciati: [zona, [x, y, z]]
  M.arena('scifi', {
    terra: 'chiaro/scuro', bordo: 'carta/tinta', fianco: 'scuro/nero', fianco2: 'nero', sentiero: 'nero', ponte: 'carta/scuro',
    cielo: { disegno: 'vuoto' }, sole: [0.72, 0.6, 0.3], luna: [-0.55, 0.5, 0.45],
    pose: { base: { o: [0, 4.6, 0], r: 95, az: AZ, el: 0.6, fov: 30, asp: 1.32 } },
    zone: [
      { alta: 0.4, peso: 60, terra: 'scuro/nero', segno: 'carta', piazza: pz(-0.6, 4, 3.2) },
      { alta: 2.4, terra: 'carta/chiaro', piazza: pz(-2.6, 5.4, 2.8) },
      { alta: 4.2, terra: 'tinta/scuro', bordo: 'chiaro/scuro', piazza: pz(2.4, 0.6, 2.7), cartello: 5, lato: 0.3, sguardo: 0.8 },
      { alta: -0.4, terra: 'chiaro/scuro', piazza: pz(1.4, 6, 3) },
      { alta: -1.8, terra: 'carta/tinta', piazza: pz(-3.4, 4.2, 3) },
      { alta: 5.8, terra: 'chiaro/tinta', piazza: pz(2.6, 2.4, 2.7), lato: -0.25, sguardo: 0.62 },
    ],
    costruisci(k, A) {
      scint = [];
      const dritto = (fn) => k.gruppo({ ry: AZ }, fn);
      // una costola: sagoma che sale e si richiude in avanti (verso z), spessa sp
      const costola = (h, o) => k.gruppo(Object.assign({}, o, { ry: (o.ry || 0) - PI / 2 }), () => {
        const n = 8, fine = o.fine || 2.05, giro = (w0, sp, t, extra) => { const E = [], I = []; for (let i = 0; i <= n; i++) { const e = i / n, a = e * fine, w = w0 * (1 - e * 0.8), cx = h * 0.6 * (1 - cos(a)), cy = h * sin(a), l = Math.hypot(cos(a), 0.6 * sin(a)), nx = -cos(a) / l, ny = (0.6 * sin(a)) / l; E.push([cx + nx * w, cy + ny * w]); I.unshift([cx - nx * w, cy - ny * w]); } k.sagoma(E.concat(I), sp, Object.assign({ t }, extra)); };
        giro(o.w || 0.62, o.sp || 0.8, o.t || 'carta/chiaro'); giro((o.w || 0.62) * 0.36, (o.sp || 0.8) * 1.3, o.t2 || 'nero', { linea: 0, luce: 1 });
      });
      // piastre: righe sottili sul terreno, in squadra con lo scafo
      const piastre = (z, t, n) => { z.segni({ n: n || 26, t, lungo: 2.6, largo: 0.035, verso: AZ, passo: 1.3 }); z.segni({ n: n || 26, t, lungo: 2.6, largo: 0.035, verso: AZ + PI / 2, passo: 1.3 }); };
      // il fianco: dove la lastra dà sul vuoto (o su una lastra molto più bassa) si vede lo scafo tagliato:
      // un ponte con la fila di oblò, la soletta chiara, travi mozze, un tubo tranciato, cavi che pendono
      const scafo = (i, max) => { const z = A.lastre[i], B = z.bordo, m = B.length, r = k.rnd; let fatti = 0;
        for (let e = 0; e < m && fatti < (max || 3); e++) { const a = B[e], b = B[(e + 1) % m], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 3.4) continue;
          const giu = a[2] < 0 ? 99 : z.y - A.lastre[a[2]].y; if (giu < 2.8) continue;
          const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; let nx = (b[1] - a[1]) / len, nz = -(b[0] - a[0]) / len; if (nx * (mx - z.centro[0]) + nz * (mz - z.centro[1]) < 0) { nx = -nx; nz = -nz; }
          if (nx * S + nz * C < 0.25) continue; fatti++; const w = Math.min(len * 0.74, 7.5), l = fatti % 2 ? 1 : -1;
          k.oggetto({ x: mx - z.c[0], z: mz - z.c[1], ry: Math.atan2(nx, nz), rit: 0.5 }, () => {
            k.box(w, 1.5, 3, { y: -2.2, z: -1.85, t: 'scuro/nero' }); k.box(w * 1.05, 0.16, 3.1, { y: -2.36, z: -1.8, t: 'carta/chiaro' });
            k.finestre(w * 0.88, 0.5, { nx: Math.max(3, Math.round(w / 0.85)), ny: 1, y: -1.7, z: -0.33, larga: 0.4, alta: 0.34, accese: 0.78 });
            if (giu > 5) { k.box(w * 0.56, 1.4, 2.6, { x: l * w * 0.18, y: -3.8, z: -2.5, t: 'nero' }); k.box(w * 0.4, 0.12, 0.08, { x: l * w * 0.18, y: -3.1, z: -1.18, t: 'carta', linea: 0, luce: 1 }); }
            if (giu < 50) return;
            for (const q of [-1, 1]) { k.box(0.34, 0.5, 3.2, { x: q * w * 0.4, y: -3, z: -0.5, t: 'chiaro/scuro' }); k.tubo([[q * w * 0.4, -2.7, 1], [q * w * 0.4, -4.6, -1.2]], 0.09, { t: 'nero', lati: 4, linea: 0.6 }); }
            const rr = 0.3 + r() * 0.22; k.prisma(7, rr, rr, 2.2, { rx: PI / 2, x: -l * w * 0.2, y: -3.2, z: -1.1, t: fatti % 2 ? 'tinta/scuro' : 'nero' }); k.prisma(7, rr * 1.3, rr * 1.3, 0.2, { rx: PI / 2, x: -l * w * 0.2, y: -3.2, z: 0.6, t: 'nero' });
            for (let j = 0; j < 3; j++) { const x = (j - 1) * w * 0.27 + r.tra(-0.3, 0.3), h = r.tra(2.2, 5.2); k.tubo([[x, -2.4, -0.3], [x + 0.2, -2.6 - h * 0.4, 0.3], [x - 0.15, -2.6 - h * 0.8, 0.45], [x + 0.1, -2.6 - h, 0.3]], [0.07, 0.06, 0.05, 0.03], { t: 'nero', lati: 4, linea: 0.6 });
              if (j === 1) { k.box(0.2, 0.2, 0.2, { x: x + 0.1, y: -2.8 - h, z: 0.3, t: 'carta', linea: 0, luce: 1 }); if (scint.length < 3 && fatti === 1) scint.push([i, new T.Vector3(x + 0.1, -3.6 - h, 0.3).applyMatrix4(k.m).toArray()]); } }
          });
        } };
      // l'alone del reattore: sui lati che guardano la lastra 2 una fascia e dei raggi che di giorno non si vedono e di notte si accendono
      const alone = (i, t) => { const z = A.lastre[i], B = z.bordo, m = B.length; for (let e = 0; e < m; e++) { const a = B[e], b = B[(e + 1) % m]; if (a[2] !== 2) continue; const len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 2) continue;
          const ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len; let nx = uz, nz = -ux; if (nx * (z.centro[0] - a[0]) + nz * (z.centro[1] - a[1]) < 0) { nx = -nx; nz = -nz; }
          const P = (s, d) => [a[0] + ux * len * s + nx * d - z.c[0], a[1] + uz * len * s + nz * d - z.c[1]], o = { t, luce: 0.6, alta: 0.035 };
          k.nastro([P(0.06, 0.75), P(0.94, 0.75)], 0.8, o); const n = Math.max(2, Math.round(len / 1.5)); for (let j = 0; j < n; j++) { const s = 0.08 + (0.84 * (j + 0.5)) / n, d = 0.36 / n; k.macchia([P(s - d, 1.1), P(s + d, 1.1), P(s, 2.4 + ((j * 7) % 4) * 0.7)], o); } } };

      /* 0 · l'hangar: la bocca ad arco in fondo, due file di costole aperte come una gabbia toracica, e in mezzo, alto sulla
       * culla di lancio, il caccia a cuneo col muso al vuoto */
      A.zona(0, (z) => {
        piastre(z, 'tinta'); scafo(0, 2); alone(0, 'scuro/nero');
        dritto(() => {
          [[-7.8, -6.6, 9.4, 1.95, 6.9, 9.4, 1.95], [-5.2, -7.3, 8.2, 1.3, 7.6, 8.4, 0.85], [-2, -7.6, 6.6, 1.1, 7.9, 6, 0.45]].forEach(([b, x0, h0, f0, x1, h1, f1], i) => {
            k.oggetto({ x: x0, z: b, rit: 0.3 + i * 0.06 }, () => { costola(h0, { ry: PI / 2, fine: f0, w: 0.8, sp: 0.9 }); k.box(2, 0.8, 1.6, { t: 'nero' }); k.box(1.5, 0.12, 0.08, { y: 0.4, z: 0.82, t: 'carta', linea: 0, luce: 1 }); });
            k.oggetto({ x: x1, z: b, rit: 0.34 + i * 0.06 }, () => { costola(h1, { ry: -PI / 2, fine: f1, w: 0.8, sp: 0.9 }); k.box(2, 0.8, 1.6, { t: 'nero' }); k.box(1.5, 0.12, 0.08, { y: 0.4, z: 0.82, t: 'carta', linea: 0, luce: 1 }); }); });
          // la piazzola a strisce di pericolo e il caccia sulla culla
          k.oggetto({ x: 0.9, z: -5, ry: 0.8, rit: 0.35 }, () => {
            k.prisma(8, 3.9, 4.1, 0.3, { t: 'tinta/scuro', fase: PI / 8 }); for (let i = 0; i < 14; i++) k.corona(3.1, 3.85, (i / 14) * PI * 2, ((i + 0.5) / 14) * PI * 2, { alta: 0.34, t: 'carta', luce: 0.9 });
            k.tronco(2.2, 3, 0.9, 1.6, 1.5, { y: 0.3, t: 'nero' }); k.box(0.5, 1.1, 2.6, { y: 1.5, rx: -0.2, t: 'chiaro/scuro' }); for (const l of [-1, 1]) k.tubo([[l * 1.6, 0.3, -1.4], [l * 0.5, 2.3, -0.4]], 0.1, { t: 'nero', lati: 4 });
            k.gruppo({ y: 2.5, rz: 0.08, rx: -0.2, s: 1.3 }, () => {
              k.cuneo(1.9, 1.25, 5.6, { z: 0.4, t: 'carta/chiaro', luce: 0.35 }); k.cuneo(1.0, 0.6, 2.2, { y: 0.62, z: -0.9, t: 'nero' }); k.box(0.5, 0.05, 1.6, { y: 0.78, z: 0.4, rx: 0.22, t: 'tinta', linea: 0 });
              for (const l of [-1, 1]) { k.estrudi([[l * 0.8, 1.4], [l * 3.9, -2.9], [l * 3.6, -3.4], [l * 0.8, -2.3]], 0.16, { y: 0.1, t: 'chiaro/scuro' }); k.estrudi([[l * 2.3, -0.7], [l * 2.9, -1.6], [l * 2.5, -2.9], [l * 1.9, -2.6]], 0.04, { y: 0.27, t: 'nero', linea: 0 }); k.sagoma([[-1.1, 0], [0.5, 0], [-1.3, 1.9], [-1.7, 1.9]], 0.14, { x: l * 0.85, y: 0.9, z: -1.6, ry: PI / 2, t: 'tinta/nero' }); k.prisma(6, 0.42, 0.34, 0.9, { x: l * 0.5, y: 0.55, z: -2.6, rx: -PI / 2, t: 'nero' }); k.prisma(6, 0.3, 0.3, 0.06, { x: l * 0.5, y: 0.55, z: -3.5, rx: -PI / 2, t: 'carta', linea: 0, luce: 1 }); k.box(0.2, 0.2, 0.3, { x: l * 3.75, y: 0.14, z: -3.1, t: 'carta', linea: 0, luce: 1 }); }
            });
          });
          // la corsia di lancio: frecce a terra che puntano al vuoto, la transenna a strisce sul ciglio
          for (let i = 0; i < 4; i++) k.macchia([[3.6 + i * 1.5, 3.9], [4.3 + i * 1.5, 2.8], [3.6 + i * 1.5, 1.7], [4.2 + i * 1.5, 1.7], [4.9 + i * 1.5, 2.8], [4.2 + i * 1.5, 3.9]].map(([x, y]) => [x, y - x * 0.3 + 1]), { t: i % 2 ? 'carta' : 'tinta', alta: 0.06, luce: i % 2 ? 0.9 : 0.5 });
          for (let i = 0; i < 6; i++) { k.box(0.22, 0.22, 0.22, { x: 3.2 + i * 1.3, z: 5.2 - (3.2 + i * 1.3) * 0.3, t: 'nero', luce: 1 }); k.box(0.22, 0.22, 0.22, { x: 3.2 + i * 1.3, z: 2.2 - (3.2 + i * 1.3) * 0.3, t: 'nero', luce: 1 }); }
          [[-5.2, 1.8, 1.1], [-6.3, 2.6, 0.8], [-5.3, 2, 0.7], [-4.4, 3.2, 0.9]].forEach(([x, y, s], i) => k.cassa(s, { x, z: y, y: i === 2 ? 0.88 : 0, ry: i, t: i % 2 ? 'tinta/nero' : 'carta/chiaro' }));
        });
      });

      /* 1 · la serra: la cupola geodetica è esplosa da dentro. Ne esce una pianta carnivora alta come una torre: la bocca a
       * tagliola in cima al collo, e attorno foglie giganti a lama (monstera coi tagli, fronde di palma), i vetri fermi in aria */
      A.zona(1, (z) => {
        z.segni({ n: 50, t: 'tinta', lungo: 0.7, largo: 0.08 }); scafo(1, 2); alone(1, 'carta/chiaro');
        const cupola = (R, rotta, lati) => { const m = 4, n = lati || 8, P = (i, j) => { const f = (i / m) * PI * 0.5, a = (j / n) * PI * 2; return [sin(a) * cos(f) * R, sin(f) * R, cos(a) * cos(f) * R]; }, fuori = [[], []], dentro = [];
          for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { if (i > 0 && k.rnd() < rotta * (i === m - 1 ? 2 : 1)) continue; const q = i === m - 1 ? [P(i, j), P(i, j + 1), P(m, 0)] : [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)]; fuori[(i + j) % 2].push(q); dentro.push(q.slice().reverse()); }
          k.facce(fuori[0], { t: 'carta/chiaro' }); k.facce(fuori[1], { t: 'chiaro/tinta', luce: 0.4 }); k.facce(dentro, { t: 'scuro/nero', linea: 0 }); k.prisma(n, R * 1.06, R * 1.06, 0.36, { t: 'nero' }); for (let i = 1; i < m; i++) { const f = (i / m) * PI * 0.5; k.prisma(n, R * cos(f) * 1.015, R * cos(f) * 1.015, R * 0.035, { y: R * sin(f) - R * 0.017, t: 'nero', linea: 0 }); }
          k.prisma(n, R * 1.075, R * 1.075, 0.12, { y: 0.4, t: 'carta', linea: 0, luce: 1 }); }; // di notte la cupola è una lanterna: metà dei vetri e la fascia alla base
        // tre foglie, tre sagome: la lama a sciabola, la monstera a cuore coi tagli, la fronda di palma a pettine
        const lama = (l, o) => k.sagoma([[0, -0.03 * l], [l * 0.3, -0.13 * l], [l * 0.72, -0.09 * l], [l, 0.05 * l], [l * 0.62, 0.1 * l], [l * 0.22, 0.07 * l], [0, 0.03 * l]], 0.1, o);
        const monstera = (l, o) => { const w = l * 0.4, su = [[0, 0.014 * l], [0.16 * l, 0.014 * l]]; for (let i = 0; i < 3; i++) { const x = l * (0.2 + i * 0.2), y = w * [0.8, 1, 0.74][i]; if (!i) su.push([0.1 * l, y * 0.9]); su.push([x, y], [x + l * 0.2, y * (i === 2 ? 0.66 : 1.04)], [x + l * 0.15, y * 0.26]); }
          k.sagoma(su.concat([[l, 0]], su.slice().reverse().map(([x, y]) => [x, -y])), 0.1, o); };
        const fronda = (l, o) => { const n = 7, sp = (e) => [l * e, l * 0.26 * sin(e * 2.5)], su = [[0, 0.014 * l]], giu = [[0, -0.014 * l]]; for (let i = 0; i < n; i++) { const a = sp(0.1 + (0.9 * i) / n), b = sp(0.1 + (0.9 * (i + 0.85)) / n), h = l * 0.2 * (1 - (i / n) * 0.55); su.push([a[0], a[1] + l * 0.014], [b[0] + l * 0.03, b[1] + h]); giu.push([a[0], a[1] - l * 0.014], [b[0] + l * 0.03, b[1] - h]); }
          k.sagoma(su.concat([sp(1)], giu.reverse()), 0.1, o); };
        // la bocca: due ganasce spesse incernierate, i denti a sega in carta, il palato chiaro
        const trappola = (R) => { for (const su of [1, 0]) k.gruppo({ rz: su ? 0.8 : -0.22, sy: su ? 1 : -1 }, () => {
          k.sagoma([[0, 0], [R * 1.55, 0], [R * 1.3, R * 0.5], [R * 0.62, R * 0.82], [0, R * 0.6], [-R * 0.3, R * 0.22]], R * 1.1, { t: su ? 'tinta/nero' : 'scuro/nero' });
          k.box(R * 1.3, 0.08, R * 0.92, { x: R * 0.82, y: -0.08, t: 'chiaro/tinta', linea: 0 });
          const D = [[R * 0.3, 0.04]], n = 5, d = (R * 1.2) / n; for (let i = 0; i < n; i++) D.push([R * 0.3 + (i + 0.5) * d, -R * (0.36 - i * 0.03)], [R * 0.3 + (i + 1) * d, 0.04]); D.push([R * 1.5, R * 0.14], [R * 0.3, R * 0.14]);
          for (const q of [-1, 1]) k.sagoma(D, 0.1, { z: q * R * 0.5, t: 'carta' }); k.sagoma([[-R * 0.3, -R * 0.3], [R * 0.3, -R * 0.3], [0, 0.04]], 0.1, { x: R * 1.5, ry: PI / 2, t: 'carta' });
          for (let i = 0; i < 3; i++) k.cono(R * 0.14, R * 0.5, { x: R * (0.2 + i * 0.36), y: R * (0.66 + (i === 1 ? 0.12 : 0)), rz: 0.5 - i * 0.5, lati: 4, t: 'nero' }); }); };
        const cespo = (h, tipo, o) => k.oggetto(Object.assign({ vento: 0.6 }, o), () => { k.tubo([[0, 0, 0], [h * 0.08, h * 0.4, 0], [-h * 0.05, h * 0.75, 0.1]], [h * 0.09, h * 0.07, h * 0.04], { t: 'tinta/nero', lati: 5 });
          [[0, 0.5], [PI, 0.7], [0.3, 1.1], [PI - 0.3, 1.25], [PI + 0.4, 0.25]].forEach(([ry, rz], i) => k.gruppo({ y: h * (0.3 + i * 0.1), ry, rz, rx: i % 2 ? 0.3 : -0.2 }, () => tipo(h * (0.8 - i * 0.06), { t: ['tinta/nero', 'carta/tinta', 'chiaro/tinta'][i % 3] }))); });
        dritto(() => {
          k.oggetto({ x: -3, z: -4.4, rit: 0.35 }, () => { cupola(4.6, 0.42, 9);
            k.gruppo({ vento: 0.45 }, () => {
              k.tubo([[0, 0, 0], [1.1, 3.6, 0.4], [-0.9, 7.4, 0.9], [0.6, 10.8, 1.3], [2.2, 12.4, 1.6]], [0.95, 0.8, 0.62, 0.5, 0.44], { t: 'tinta/nero', lati: 6 });
              k.gruppo({ x: 2.2, y: 12.4, z: 1.6, ry: -0.45, rz: -0.4 }, () => trappola(1.9));
              [[-0.8, 2.8, 0.5, PI + 0.15, 0.34, 10.6, monstera, 'tinta/nero'], [-0.5, 5.4, 0.8, PI - 0.1, 0.74, 10, fronda, 'chiaro/tinta'], [-0.9, 7.6, 0.9, PI + 0.3, 1.18, 8.6, lama, 'carta/tinta'], [1, 3.6, 0.4, -0.15, 1.02, 9.4, lama, 'carta/tinta'],
                [0.4, 6.4, 0.9, 0.25, 1.24, 7, fronda, 'tinta/nero'], [0.4, 9.6, 1.2, PI - 0.3, 0.46, 6.4, monstera, 'chiaro/tinta'], [-1.5, 2.4, 1.3, PI - 0.7, 0.2, 7, lama, 'tinta/scuro']].forEach(([x, y, zz, ry, rz, l, f, t], i) => k.gruppo({ x, y, z: zz, ry, rz, rx: i % 2 ? 0.25 : -0.2 }, () => f(l, { t })));
            });
            // i vetri saltati via, fermi in aria: di notte qualcuno prende la luce
            for (let i = 0; i < 14; i++) { const a = i * 1.7 + 0.3, q = 3.4 + (i % 4) * 1.1, s = 0.8 + (i % 3) * 0.4; k.sagoma([[-0.7, 0], [0.7, 0.1], [0.1, 1.1]], 0.07, { x: sin(a) * q, y: 5.2 + ((i * 1.9) % 9), z: cos(a) * q * 0.5 + 1, rx: i, ry: i * 1.7, rz: i * 0.8, s, t: i % 2 ? 'carta/chiaro' : 'chiaro/tinta', luce: i % 3 ? 0 : 0.7 }); } });
          k.oggetto({ x: 0.4, z: -11 }, () => { cupola(2.3, 0.34, 7); cespo(5.4, fronda, { ry: 0.2 }); });
          k.oggetto({ x: -6.2, z: 8.6 }, () => { cupola(2, 0.3, 7); cespo(3.2, lama, { ry: -0.2 }); });
          // radici che scavalcano il bordo e pendono nel vuoto
          [[-8.6, -1, -1.2], [-8.4, 2.6, -1]].forEach(([x, y, dx], i) => k.tubo([[-4.6, 0.3, y - 1 + i * 2.4], [x + 1, 0.5, y], [x + dx * 0.6, -0.4, y + 0.2], [x + dx, -3.6 - i * 1.6, y + 0.5], [x + dx * 0.4, -6 - i * 2, y + 0.4]], [0.36, 0.32, 0.26, 0.16, 0.04], { t: 'nero', lati: 5 }));
        });
        z.semina({ n: 9, passo: 1.3, evita: [[...W(-3, -4.4), 5.4], [...W(0.4, -11), 3], [...W(-6.2, 8.6), 2.5]] }, (x, y, i, r) => k.oggetto({ x, z: y, ry: AZ }, () => { k.box(1.6, 0.3, 0.8, { t: 'nero' }); k.box(1.2, 0.07, 0.08, { y: 0.1, z: 0.41, t: 'carta', linea: 0, luce: 1 }); for (let j = 0; j < 3; j++) k.roccia(r.tra(0.26, 0.4), { x: (j - 1) * 0.5, y: 0.34, dett: 0, t: j % 2 ? 'tinta/nero' : 'chiaro/tinta', vento: 0.6 }); }));
      });

      /* 2 · il reattore, il cuore: la colonna di luce che sfonda il cielo, gli artigli che la tengono, gli anelli; la terra è
       * rigata di luce e tutto il bordo della lastra, di notte, brucia */
      A.zona(2, (z) => {
        piastre(z, 'nero', 18); scafo(2, 3);
        { const B = A.lastre[2].bordo, m = B.length, c = A.lastre[2].centro, q = A.lastre[2].c, P = (p, s) => [c[0] + (p[0] - c[0]) * s - q[0], c[1] + (p[1] - c[1]) * s - q[1]];
          for (let e = 0; e < m; e++) { const a = B[e], b = B[(e + 1) % m]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 1.5) continue; k.macchia([P(a, 0.95), P(b, 0.95), P(b, 0.87), P(a, 0.87)], { t: 'tinta/scuro', luce: 0.7, alta: 0.035 }); } }
        dritto(() => k.oggetto({ x: -3, z: -5.4, rit: 0.2 }, () => {
          k.tornito([[4.8, 0], [4.8, 0.5], [3.6, 0.5], [3.4, 1.4], [2.3, 1.4], [2, 2.8], [1.4, 2.8]], 8, { t: 'scuro/nero' });
          k.corona(3.62, 4.7, 0, PI * 2, { alta: 0.53, t: 'chiaro', luce: 1 }); k.corona(2.36, 3.3, 0, PI * 2, { alta: 1.43, t: 'carta', luce: 1 });
          k.prisma(6, 1.15, 0.5, 14.2, { y: 2.8, t: 'carta', luce: 1 }); [[5.4, 1.5, 0.6], [9.2, 1.25, 0.5], [12.8, 1, 0.45]].forEach(([y, r, h]) => { k.prisma(6, r, r, h, { y, t: 'nero' }); for (let i = 0; i < 3; i++) k.box(0.3, h * 1.8, 0.9, { y: y - h * 0.4, ry: (i / 3) * PI * 2 + 0.5, z: 0, x: 0, t: 'nero' }); });
          k.prisma(6, 0.4, 1.2, 0.9, { y: 17, t: 'nero' }); k.prisma(6, 0.9, 0.2, 1.2, { y: 17.9, t: 'carta', luce: 1 });
          for (let i = 0; i < 8; i++) k.gruppo({ ry: (i / 8) * PI * 2 + 0.39 }, () => { k.box(0.16, 0.06, 1.1, { y: 0.5, z: 4.1, t: 'carta', linea: 0, luce: 1 }); if (i !== 3) k.nastro([[0, 4.9], [0, 7 + (i % 3) * 1.4]], 0.24, { t: 'carta', luce: 1, alta: 0.06 }); });
          // schegge del contenimento, ferme a mezz'aria attorno alla colonna
          for (let i = 0; i < 9; i++) { const a = i * 2.2, q = 2.1 + (i % 3) * 0.9; k.sagoma([[-0.5, 0], [0.5, 0.15], [0.2, 0.9], [-0.3, 0.7]], 0.12, { x: sin(a) * q, y: 6.6 + i * 1.2, z: cos(a) * q, rx: i * 1.3, ry: a, rz: i * 0.7, t: i % 3 ? 'chiaro/scuro' : 'nero' }); }
          [[-2.5, 12.6], [0.7, 11], [2.3, 4.4]].forEach(([a, h], i) => k.gruppo({ ry: a }, () => k.gruppo({ z: -5.6 }, () => { costola(h, { w: 0.85, sp: 1, t: 'chiaro/scuro', fine: i === 2 ? 1.1 : 1.8 }); k.box(1.7, 1, 2.2, { t: 'nero' }); })));
        }));
        z.semina({ n: 6, passo: 2.2, evita: [[...W(-3, -5.4), 6.8]] }, (x, y, i, r) => k.oggetto({ x, z: y, ry: AZ + r.tra(-0.2, 0.2) }, () => { k.box(1.1, r.tra(0.7, 1.5), 0.9, { t: 'nero' }); k.box(0.7, 0.14, 0.06, { y: 0.5, z: 0.46, t: 'carta', linea: 0, luce: 1 }); }));
      });

      /* 3 · il ponte di comando: una prua a sbalzo sul vuoto con la fila di oblò, la torre con la vetrata a visiera, la
       * poltrona del comandante; davanti il nome a terra e le luci di bordo */
      A.zona(3, (z) => {
        piastre(z, 'tinta'); scafo(3, 3); alone(3, 'chiaro/scuro');
        dritto(() => {
          k.oggetto({ x: 9, z: -1.2, ry: 0.1, rit: 0.3 }, () => {
            k.estrudi([[-6.4, -3.4], [-6.4, 2], [3, 2.6], [13.5, -0.5], [4, -3.7]], 1.1, { t: 'carta/scuro' }); k.estrudi([[3.4, 2.1], [12.2, -0.45], [4.2, -3.1]], 0.25, { y: 1.1, t: 'tinta/scuro' });
            k.gruppo({ x: -1.7, z: 2.3, ry: -0.064 }, () => k.finestre(8.6, 0.5, { nx: 10, ny: 1, y: 0.3, z: 0.03, larga: 0.44, alta: 0.3, accese: 0.85 })); k.gruppo({ x: 8.25, z: 1.05, ry: 0.287 }, () => k.finestre(9.6, 0.5, { nx: 10, ny: 1, y: 0.3, z: 0.03, larga: 0.44, alta: 0.3, accese: 0.7 }));
            k.tubo([[5, -0.4, -0.6], [8, -4.2, -0.6], [12.8, 0.3, -0.5]], 0.24, { t: 'nero', lati: 4 }); k.tubo([[8, -4.2, -0.6], [8, 0, -0.6]], 0.2, { t: 'nero', lati: 4 });
            // la torre: collo stretto, testa a martello che sporge, la vetrata inclinata in giù come una visiera
            k.gruppo({ x: -2.4, y: 1.1, z: -0.9 }, () => { k.tronco(6.6, 3.4, 4.2, 2.6, 4.4, { t: 'scuro/nero' }); k.tronco(9.4, 2.6, 11.6, 4.6, 2.3, { y: 4.4, t: 'carta/chiaro' }); k.tronco(11.9, 4.9, 8, 3, 0.9, { y: 6.7, t: 'scuro/nero' });
              k.gruppo({ y: 4.4, z: 1.3, rx: 0.41 }, () => { for (let i = 0; i < 9; i++) k.sagoma([[-0.5, 0.3], [0.5, 0.3], [0.56, 2.1], [-0.56, 2.1]], 0.1, { x: (i - 4) * 1.17, z: 0.03, t: 'nero', linea: 0, luce: i === 6 ? 0 : 1 }); });
              for (const l of [-1, 1]) { k.box(0.5, 0.5, 0.1, { x: l * 1.2, y: 1.6, z: 1.55, t: 'carta', linea: 0, luce: 1 }); k.sagoma([[0, 0], [2.6, 0.6], [2.6, 1.1], [0, 1.6]], 0.3, { x: l * 5.8, y: 4.9, ry: l > 0 ? 0 : PI, t: 'tinta/nero' }); }
              k.box(3.6, 0.1, 0.06, { y: 3.2, z: 1.55, t: 'carta', linea: 0, luce: 1 });
              k.sagoma([[-1.9, 0], [1.2, 0], [-0.9, 5.4], [-1.9, 6.2]], 0.5, { ry: -PI / 2, x: 2.4, y: 7.6, t: 'nero' }); k.tubo([[-3, 7.6, 0], [-3, 11.2, 0]], 0.07, { t: 'nero', lati: 4 }); k.tubo([[-3.7, 7.6, 0.6], [-3.7, 9.8, 0.6]], 0.05, { t: 'nero', lati: 4 }); });
            // la poltrona
            k.gruppo({ x: 2.4, y: 1.1, z: -0.6, ry: 0.5 }, () => { k.prisma(6, 1.4, 1.2, 0.4, { t: 'nero' }); k.sagoma([[-0.7, 0], [0.8, 0], [0.9, 0.9], [-0.1, 0.9], [-0.6, 3.8], [-1.1, 4]], 1.4, { y: 0.4, ry: -PI / 2, t: 'tinta/nero' }); for (const l of [-0.8, 0.8]) k.box(0.22, 0.5, 1.3, { x: l, y: 1.2, z: 0.2, t: 'nero' }); });
            k.bandiera(3, { x: 13, z: -0.5, y: 1.1, t: 'nero' });
          });
          // la parabola grande caduta, mezza piantata nel pavimento: sta di lato, lontana dal nome a terra
          k.oggetto({ x: 10.6, z: 4.8, ry: 0.7, rx: 1.0, rz: 0.2 }, () => { k.tornito([[0, 0], [1.6, 0.3], [2.9, 1.3], [2.7, 1.42], [1.5, 0.52], [0, 0.26]], 10, { y: -1.1, t: 'carta/chiaro' }); k.tubo([[0, -0.9, 0], [0, 1.6, 0]], 0.08, { t: 'nero', lati: 4 }); k.prisma(4, 0.2, 0.2, 0.36, { y: 1.5, t: 'nero' }); });
          [[0, 11.96], [-0.85, 12.22], [-1.7, 12.48], [8.6, 9.3], [9.27, 9.1]].forEach(([x, y]) => k.box(0.34, 0.16, 0.34, { x, z: y, t: 'nero', luce: 1 }));
        });
        z.semina({ n: 5, passo: 1.8, evita: [[...W(9, -1.2), 7.5], [...W(10.6, 4.8), 3.4], [...W(4.4, 10.6), 4.4]] }, (x, y, i, r) => k.oggetto({ x, z: y, ry: AZ + 0.2 }, () => { k.cuneo(1.3, 0.9, 0.9, { ry: PI, t: 'carta/scuro' }); k.box(1.1, 0.5, 0.06, { y: 0.14, z: 0.1, rx: -0.78, t: 'nero', linea: 0, luce: 1 }); }));
      });

      /* 4 · i moduli abitativi: un alveare di capsule esagonali accatastate storte, gli oblò accesi */
      A.zona(4, (z) => {
        piastre(z, 'scuro'); scafo(4, 4);
        const capsula = (o, lunga) => k.gruppo(o, () => { const r = 1, l = lunga || 3; k.prisma(6, r, r, l, { rx: PI / 2, z: -l / 2, fase: PI / 6, t: o.t || 'chiaro/scuro' }); for (const q of [-l * 0.5 + 0.14, l * 0.5 - 0.5]) k.prisma(6, r * 1.08, r * 1.08, 0.36, { rx: PI / 2, z: q, fase: PI / 6, t: 'nero' }); k.prisma(8, 0.5, 0.5, 0.08, { rx: PI / 2, z: l / 2, t: 'carta', luce: o.spenta ? 0 : 1, linea: 0 }); k.prisma(8, 0.62, 0.62, 0.05, { rx: PI / 2, z: l / 2, t: 'nero', linea: 0 }); });
        dritto(() => {
          k.oggetto({ x: 8.4, z: 2.8, ry: -0.42, s: 1.2, rit: 0.3 }, () => { const alte = [1, 2, 3, 3, 2, 1];
            alte.forEach((n, c) => { for (let j = 0; j < n; j++) k.oggetto({ x: (c - 2.5) * 1.56, y: 0.87 + j * 1.76 + (c % 2) * 0.87, z: k.rnd.tra(-0.5, 0.5), rz: k.rnd.tra(-0.05, 0.05), ry: k.rnd.tra(-0.08, 0.08) }, () => capsula({ t: (c + j) % 3 ? 'chiaro/scuro' : 'scuro/nero', spenta: (c * 3 + j) % 5 === 1 })); });
            k.box(0.3, 0.9, 0.3, { x: -1.56, t: 'nero' }); k.box(0.3, 0.9, 0.3, { x: 1.56, t: 'nero' }); k.tubo([[1.2, 6.9, 0], [1.2, 9.6, 0]], 0.06, { t: 'nero', lati: 4 }); k.box(1.4, 0.1, 0.1, { x: 1.2, y: 8.8, t: 'nero', linea: 0 }); k.box(0.2, 0.2, 0.2, { x: 1.2, y: 9.6, t: 'carta', linea: 0, luce: 1 }); });
          k.oggetto({ x: -9.4, z: 0.2, ry: 0.5 }, () => { capsula({ y: 0.87, t: 'scuro/nero' }); capsula({ y: 0.87, x: 2.05, z: 0.3, t: 'chiaro/scuro', spenta: 1 }); k.oggetto({ x: 1, y: 2.4, rz: 0.2, ry: 0.1 }, () => capsula({ y: 0, t: 'tinta/scuro' })); });
          k.oggetto({ x: 2.6, z: 0.4, ry: 1.3, rz: 0.1 }, () => capsula({ y: 0.8, t: 'tinta/scuro', spenta: 1 }));
          // la vela solare: un'ala a pannelli che sporge storta oltre il bordo
          k.oggetto({ x: 9.6, z: 7.6, ry: 0.5, rz: -0.5 }, () => { k.tubo([[0, 0, 0], [0, 3.4, 0]], 0.16, { t: 'nero', lati: 4 }); k.gruppo({ y: 3.4, rz: 0.9, rx: 0.2 }, () => { k.box(2.6, 0.14, 7.4, { y: 0, z: 0.4, t: 'scuro/nero' }); for (let i = 0; i < 5; i++) k.box(2.3, 0.05, 1.1, { y: 0.14, z: -2.4 + i * 1.4, t: i === 3 ? 'nero' : 'chiaro', linea: 0 }); k.box(0.2, 0.2, 0.2, { y: 0.1, z: 4.2, t: 'carta', linea: 0, luce: 1 }); }); });
          // una capsula in bilico sul bordo, mezza nel vuoto
          k.oggetto({ x: -6.6, z: 8.2, ry: -0.5, rx: 0.4 }, () => capsula({ y: 0.5, t: 'chiaro/scuro' }));
        });
      });

      /* 5 · i condotti di servizio: un nodo di tubi enormi, la cisterna a strisce, il volante della valvola, il tubo che sfiata */
      A.zona(5, (z) => {
        z.segni({ n: 40, t: 'scuro', lungo: 1.2, verso: AZ + 0.3 }); scafo(5, 3); alone(5, 'chiaro/tinta');
        const tubone = (pts, r, t) => k.tubo(pts, r, { lati: 7, t });
        const flangia = (x, y, zz, r, o) => k.prisma(8, r * 1.32, r * 1.32, 0.32, Object.assign({ x, y, z: zz, t: 'nero' }, o));
        dritto(() => k.oggetto({ x: 1, z: -4.6, rit: 0.3 }, () => {
          k.tornito([[2.3, 0], [2.3, 4.6], [1.8, 5.5], [0.9, 5.9], [0, 6]], 8, { x: -3.4, z: -0.6, t: 'carta/chiaro' }); [1.2, 3.2].forEach((y) => k.prisma(8, 2.42, 2.42, 0.3, { x: -3.4, y, z: -0.6, t: 'nero' }));
          for (let i = 0; i < 8; i++) k.gruppo({ x: -3.4, z: -0.6, ry: (i / 8) * PI * 2 + PI / 8 }, () => { if (i % 2) k.box(1.1, 1.7, 0.1, { y: 1.5, z: 2.14, t: 'nero', linea: 0 }); else k.box(0.5, 0.3, 0.1, { y: 3.8, z: 2.14, t: 'nero', linea: 0, luce: 1 }); });
          tubone([[-3.4, 5.6, -0.6], [-3.4, 8.6, -0.6], [-2.4, 9.8, -0.6], [1.6, 9.8, -0.4], [3.2, 9, -0.2], [3.6, 6, 0], [3.6, 0, 0]], 0.8, 'tinta/scuro'); flangia(3.6, 3.4, 0, 0.8); flangia(3.6, 0, 0, 0.8); flangia(-3.4, 7, -0.6, 0.8);
          k.gruppo({ x: 3.6, y: 3.6, z: 0.95 }, () => { k.anello(1, 0.11, { giri: 12, t: 'nero' }); for (let i = 0; i < 3; i++) k.box(1.9, 0.12, 0.12, { rz: (i / 3) * PI + 0.3, t: 'nero', linea: 0 }); k.tubo([[0, 0, -0.9], [0, 0, 0.15]], 0.12, { t: 'nero', lati: 5 }); });
          tubone([[-1.2, 0, 1.4], [-1.2, 3.2, 1.4], [-0.4, 4.2, 1.4], [5.4, 4.2, 1.2], [6.4, 3.4, 1.2], [6.6, 0, 1.2]], 0.62, 'scuro/nero'); flangia(-1.2, 1.4, 1.4, 0.62); flangia(6.6, 0.9, 1.2, 0.62);
          tubone([[0.8, 0, -2.4], [0.8, 6.4, -2.4], [1.4, 7.4, -1.6], [1.6, 7.6, 2.2], [1.7, 6.9, 3.4]], 0.7, 'carta/chiaro'); flangia(0.8, 2.4, -2.4, 0.7); flangia(0.8, 5, -2.4, 0.7);
          k.prisma(7, 0.92, 0.82, 0.4, { x: 1.7, y: 6.9, z: 3.3, rx: 1.1, t: 'nero' });
          tubone([[-6, 1, 1.8], [-3, 1, 2.4], [0, 1, 2.9]], 0.45, 'nero'); tubone([[-5.6, 0, -3], [-5.6, 7.4, -3], [-4.8, 8.6, -3], [2, 11, -3.4], [4.6, 11.6, -3.6]], 0.6, 'nero'); k.prisma(7, 0.8, 0.7, 0.4, { x: 4.6, y: 11.6, z: -3.6, rz: -1.3, t: 'carta/chiaro' }); tubone([[5.2, 0, -2.2], [5.2, 2.2, -2.2], [7.6, 2.6, -2.2], [10.4, 2.6, -2.4], [12.6, 1.4, -2.4]], 0.5, 'nero');
          [[-1.2, 2.4, 2.06], [6.6, 1.9, 1.86], [0.8, 3.7, -1.66]].forEach(([x, y, zz]) => k.box(0.3, 0.3, 0.08, { x, y, z: zz, t: 'carta', linea: 0, luce: 1 }));
        }));
        z.semina({ n: 5, passo: 1.7, evita: [[...W(1, -4.6), 7]] }, (x, y, i, r) => k.barile(r.tra(0.34, 0.5), { x, z: y, t: i % 2 ? 'nero' : 'tinta/nero' }));
      });
    },
    vivo(A) {
      const L = A.L, c2 = W(-3, -5.4), z2 = A.lastre[2], z3 = A.lastre[3], z5 = A.lastre[5];
      // gli anelli del reattore: tre giostre, ognuna col suo passo (l'ultima ne porta due)
      const anelli = [[[5.3, 6.2, 0.5]], [[4.1, 10, 0.42]], [[3, 13.4, 0.36], [2, 15.8, 0.3]]].map((gr, i) => A.mobile(2, { x: c2[0], y: gr[0][1], z: c2[1] }, (k) => gr.forEach(([r, y, sp], j) => k.gruppo({ y: y - gr[0][1], rx: j * 0.5 }, () => { const chiaro = (i + j) % 2 === 0;
        k.anello(r, sp, { lati: 4, giri: 18, rx: PI / 2, t: chiaro ? 'carta/chiaro' : 'chiaro/scuro', luce: chiaro ? 0.5 : 0 }); for (let q = 0; q < 4; q++) k.gruppo({ ry: (q / 4) * PI * 2 }, () => { k.box(sp * 2.4, sp * 1.9, sp * 2.2, { x: r, y: -sp * 0.95, t: 'nero' }); k.box(sp * 1.2, sp * 0.5, sp * 2.3, { x: r, y: -sp * 0.25, t: 'carta', linea: 0, luce: 1 }); }); }))));
      // le scariche: saette a zigzag dalla colonna agli anelli, che saltano da un posto all'altro
      const scariche = A.mobile(2, { x: c2[0], y: 0, z: c2[1] }, (k) => { for (let i = 0; i < 5; i++) { const n = 6, R = 6.6 - i * 0.7, y0 = 4.2 + i * 2.8, dy = (i % 2 ? -1 : 1) * 1.6, su = [], giu = []; for (let j = 0; j <= n; j++) { const e = j / n, x = 0.8 + (R - 0.8) * e, y = y0 + dy * e + (j > 0 && j < n ? (j % 2 ? 0.9 : -0.8) : 0), w = 0.42 * (1 - e) + 0.04; su.push([x, y + w]); giu.unshift([x + 0.3, y - w]); }
        k.sagoma(su.concat(giu), 0.12, { ry: i * 1.26, t: 'carta', luce: 1, linea: 0.7 }); } });
      // la parabola del ponte
      const p3 = W(5.6, -2.6), parabola = A.mobile(3, { x: p3[0], y: 9.6, z: p3[1] }, (k) => { k.gruppo({ rx: 0.95 }, () => { k.tornito([[0, 0], [0.9, 0.2], [1.6, 0.75], [1.48, 0.82], [0.85, 0.36], [0, 0.2]], 9, { t: 'carta/chiaro' }); k.tubo([[0, 0.2, 0], [0, 1.7, 0]], 0.06, { t: 'nero', lati: 4 }); k.prisma(4, 0.16, 0.16, 0.3, { y: 1.6, t: 'nero' }); }); k.tubo([[0, -1.6, 0], [0, 0.2, 0]], 0.14, { t: 'nero', lati: 4 }); });
      // le luci di posizione: lampeggiano a turno sull'hangar e sul ponte
      const lume = (k, x, y, z) => { k.box(0.34, 0.34, 0.34, { x, y, z, t: 'carta', luce: 1 }); k.box(0.5, 0.1, 0.5, { x, y: y - 0.1, z, t: 'nero', linea: 0 }); };
      const fari0 = A.mobile(0, { ry: AZ }, (k) => { lume(k, 0.15, 9.9, -7.8); lume(k, -3.7, 8.3, -5.2); lume(k, -5.4, 6.3, -2); lume(k, 5.9, 6.5, -5.2); }), fari3 = A.mobile(3, { ry: AZ }, (k) => k.gruppo({ x: 9, z: -1.2, ry: 0.1 }, () => { lume(k, -5.4, 12.4, -0.9); lume(k, -6.1, 11, -0.3); lume(k, 13.4, 1.3, -0.5); lume(k, 0, 15, -2.8); }));
      const s5 = W(1.7 + 1, 3.9 - 4.6); M.polvere(L, { tipo: 'bolle', seme: 'vapore', n: 34, grande: 0.7, area: [2.6, 5, 2.6], centro: [z5.c[0] + s5[0], z5.y + 9, z5.c[1] + s5[1]], vel: [0.5, 1.6, 0.4], toni: ['carta', 'chiaro', 'carta'], dove: A.gruppi[5] });
      scint.forEach(([i, p], j) => M.polvere(L, { tipo: 'brace', seme: 'scintille' + j, n: 14, grande: 0.2, area: [1.6, 3.6, 1.6], centro: p, vel: [0.3, -2.4, 0.2], toni: ['carta', 'chiaro', 'carta'], dove: A.gruppi[i] }));
      // il pianeta con l'anello, lontano dietro l'isola
      const pp = W(-68, -120), pianeta = A.mobile(-1, { x: pp[0], y: -42, z: pp[1], ombra: false, bordo: 3 }, (k) => { k.sfera(24, { dett: 3, t: 'carta/tinta' }); k.gruppo({ rz: 0.5, rx: 0.42 }, () => { for (const q of [0, PI]) k.gruppo({ rx: q }, () => { k.corona(31, 36, 0, PI * 2, { t: 'carta', alta: 0.01 }); k.corona(37.5, 44, 0, PI * 2, { t: 'chiaro', alta: 0.01 }); k.corona(45.5, 47, 0, PI * 2, { t: 'carta', alta: 0.01 }); }); }); });
      // il raggio del reattore, che sale oltre il cielo, e il faro del ponte che di notte spazza il vuoto
      const cima = [z2.c[0] + c2[0], z2.y + 18.8, z2.c[1] + c2[1]], raggio = M.fascio(L, { da: cima, a: [cima[0], cima[1] + 70, cima[2]], r1: 0.8, r2: 3.4, tono: 'carta', forza: 0.3, dietro: 1 });
      const alone2 = M.fascio(L, { da: [cima[0], z2.y + 1.5, cima[2]], a: [cima[0], cima[1] + 4, cima[2]], r1: 4.6, r2: 2, tono: 'chiaro', forza: 0, dietro: 3 });
      const t3 = W(9 - 2.4, -1.2 - 0.9), torre = [z3.c[0] + t3[0], z3.y + 9.4, z3.c[1] + t3[1]], faro = M.fascio(L, { da: torre, a: [torre[0] + 40, torre[1] + 8, torre[2] + 40], r1: 0.3, r2: 5.5, tono: 'chiaro', forza: 0, dietro: 2 });
      A.scritta(0, 'H-7', { x: W(5.4, 6.2)[0], y: 0.09, z: W(5.4, 6.2)[1], rx: -PI / 2, ry: AZ - 0.3, alta: 2.4, tono: 'tinta' });
      A.scritta(3, 'PONTE 01', { x: W(4.4, 10.6)[0], y: 0.09, z: W(4.4, 10.6)[1], rx: -PI / 2, ry: AZ - 0.3, alta: 1.5, tono: 'tinta' });
      A.scritta(4, 'SETTORE C', { x: W(1.6, 8.4)[0], y: 0.09, z: W(1.6, 8.4)[1], rx: -PI / 2, ry: AZ, alta: 1.5, tono: 'chiaro' });
      let buio = 0, f2 = -1, f3 = -1, g2 = -1;
      const luci = () => { const a = A.chiuse.has(2) ? 0 : 0.3 + 0.7 * buio, b = A.chiuse.has(3) ? 0 : buio; if (a !== f2) raggio.forza((f2 = a)); const c = A.chiuse.has(2) ? 0 : buio * 0.85; if (c !== g2) alone2.forza((g2 = c)); if (b !== f3) faro.forza((f3 = b)); };
      return {
        aggiorna(dt, t) {
          anelli.forEach((m, i) => { m.rotation.set(sin(t * 0.3 + i * 1.7) * 0.22, t * (0.5 + i * 0.35) * (i % 2 ? -1 : 1), 0.14 + i * 0.05); }); parabola.rotation.y = t * 0.25; pianeta.rotation.y = t * 0.004;
          const b = Math.floor(t * 8); scariche.rotation.y = b * 2.4; scariche.scale.y = 0.9 + ((b * 7) % 5) * 0.05; scariche.visible = b % 4 !== 3;
          const q = Math.floor(t * 1.6) % 2; fari0.visible = q === 0; fari3.visible = q === 1;
          faro.a.set(torre[0] + sin(t * 0.35) * 60, torre[1] + 10 + sin(t * 0.21) * 8, torre[2] + cos(t * 0.35) * 60); luci();
        },
        // di notte: il raggio del reattore si accende pieno e il faro del ponte comincia a girare
        ora(notte) { buio = notte; luci(); },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
