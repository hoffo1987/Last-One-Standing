/* Last One Standing — Stazione Orbitale (src/mondo/arene/scifi.js).
 * Il colosso: l'Astronauta perduto. Va alla deriva nel vuoto con le gambe che gli scappano via, il cavo ombelicale spezzato, e
 * stringe la stazione tra i guanti come l'ultimo giocattolo rimasto: una mano pinza il bordo sinistro, l'altra la regge da sotto.
 * Tuta di carta su cielo di tinta, visiera nera: dentro non si vede nessuno, solo quello che ci si riflette. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const AZ = 0.62, CA = Math.cos(AZ), SA = Math.sin(AZ), PI = Math.PI;
  // riferimento di chi guarda: h verso destra, d verso la camera di base. qui() lo riporta nel mondo
  const qui = (h, d) => [h * CA + d * SA, d * CA - h * SA], piazza = (h, d, r) => [...qui(h, d), r];
  const TUTA = 'carta/scuro', GIUNTO = 'tinta/nero';
  const TESTA = [3.4, 20.6, -27], R = 8.8;
  // un punto sulla sfera della visiera: a di lato, e in alto (radianti)
  const sfera = (r, a, e) => [r * Math.cos(e) * Math.sin(a), r * Math.sin(e), r * Math.cos(e) * Math.cos(a)];
  // il contorno della visiera: un ovale largo e squadrato, q 0–1 dal centro al bordo
  const VIS = { a: 0.98, e: 0.7, su: 0.06 }, sq = (x) => Math.sign(x) * Math.pow(Math.abs(x), 0.72), visiera = (q, g) => [VIS.a * q * sq(Math.cos(g)), VIS.su + VIS.e * q * sq(Math.sin(g))];
  // una pezza curva sulla visiera, tra due quote q e due angoli g
  const lama = (k, r, q0, q1, g0, g1, n, o) => { const f = []; for (let i = 0; i < n; i++) { const a = g0 + (g1 - g0) * i / n, b = g0 + (g1 - g0) * (i + 1) / n, w = (t) => { const s = o.punta ? Math.sin(t * PI) : 1; return [q0 + (q1 - q0) * (0.5 - s / 2), q0 + (q1 - q0) * (0.5 + s / 2)]; }, A = w(i / n), B = w((i + 1) / n);
    const p = (q, g) => sfera(r, ...visiera(q, g)); const v = [p(A[0], a), p(A[1], a), p(B[1], b), p(B[0], b)]; f.push(q0 === 0 ? [v[0], v[1], v[2]] : v); } k.facce(f, o); };
  // un soffietto: la gomma a pieghe dei gomiti, dei polsi e delle ginocchia
  const soffietto = (k, a, b, r, n, su) => { const p = [], q = []; for (let i = 0; i <= n * 2; i++) { const e = i / (n * 2); p.push(a.map((v, j) => v + (b[j] - v) * e)); q.push(r * (i % 2 ? 1 : 0.8)); } k.arto(p, q, { t: GIUNTO, lati: 8, su }); };
  // un dito del guanto: quattro falangi e il polpastrello di gomma
  const dito = (k, p, r) => { const [a, b, c] = p.slice(-3), q = a.map((v, i) => v + (b[i] - v) * 0.72); k.arto([...p.slice(0, -2), q], [r, r * 1.02, r, r * 0.95], { t: TUTA, lati: 7 }); k.arto([a.map((v, i) => v + (b[i] - v) * 0.62), q, b, c], [r * 1.07, r * 1.07, r * 0.98, r * 0.5], { t: 'tinta/nero', lati: 7 }); };
  const scarpone = (k) => { k.arto([[0, 5.5, -0.4], [0, 2.6, -0.4], [0, 0.6, 0]], [2.6, 2.9, 2.9], { t: TUTA, lati: 8 }); k.arto([[0, 0.4, -2.6], [0, 0.5, 0.6], [0, 0.1, 3.4], [0, -0.3, 5]], [[2.6, 2], [2.9, 2.2], [2.8, 1.7], [1.9, 0.9]], { t: TUTA, lati: 8 }); k.gruppo({ y: -2.6 }, () => { k.estrudi([[-2.7, -3], [2.7, -3], [3.1, 1], [2.8, 4.6], [1.4, 5.8], [-1.4, 5.8], [-2.8, 4.6], [-3.1, 1]], 1.3, { t: 'nero' }); for (let i = 0; i < 4; i++) k.box(5.4, 0.5, 0.9, { y: -0.4, z: -2 + i * 2, t: 'tinta/nero', linea: 0 }); }); k.prisma(8, 3, 3, 0.9, { y: 4.4, z: -0.4, t: 'tinta/nero' }); };
  // il nodo dei condotti: un trifoglio aperto in basso, coi due capi che scappano
  const NODO = () => { const p = [[-2.3, -5.6, 0.3]]; for (let i = 0; i <= 34; i++) { const t = PI + 0.3 + (2 * PI - 0.6) * i / 34; p.push([-(Math.sin(t) + 2 * Math.sin(2 * t)) * 1.3, (Math.cos(t) - 2 * Math.cos(2 * t)) * 1.3, -Math.sin(3 * t) * 1.5]); } p.push([2.6, -3.9, 0.6], [4.6, -3, 1.4], [5.4, -0.8, 2.2], [5.2, 0.8, 3.6]); return p; };

  M.arena('scifi', {
    terra: 'tinta/scuro', bordo: 'carta/chiaro', fianco: 'nero', fianco2: 'scuro/nero', sentiero: 'nero', ponte: 'carta/scuro', segno: 'nero', bandiere: ['tinta/nero', 'carta/chiaro'], linea: 2.2,
    cielo: { dipinto: null, disegno: 'cerchi', piega: [0.3, 0.62, 0], disco: [0.46, 0.2, 0.3] }, sole: [0.2, 0.62, 0.62], luna: [-0.5, 0.6, 0.5],
    pose: { base: { o: [-3.4, 5.6, -4.4], r: 119, az: AZ, el: 0.42, fov: 30, asp: 1.3 }, bassa: { o: [-3, 6.4, -4], r: 102, az: 0.46, el: 0.2, fov: 30, asp: 1.3 }, alta: { o: [-6, 1, -8], r: 124, az: AZ, el: 0.95, fov: 30, asp: 1.2 } },
    zone: [
      { alta: 1, terra: 'carta/chiaro', segno: 'nero', distanza: 41, lato: -0.1, piazza: piazza(3.4, 2, 2.9) },                  // hangar
      { alta: 2.4, terra: 'nero', segno: 'carta', lato: 0.42, sguardo: 0.44, distanza: 44, piazza: piazza(3.4, 4, 2.7) },                      // serra
      { alta: 4.8, terra: 'tinta/scuro', segno: 'nero', distanza: 37, piazza: piazza(3.6, 2.4, 2.9) },              // reattore
      { alta: -0.2, terra: 'nero', segno: 'carta', distanza: 38, piazza: piazza(-1.4, 3.4, 3.1) },                  // ponte di comando
      { alta: -2.6, terra: 'tinta/scuro', segno: 'nero', distanza: 37, lato: -0.15, piazza: piazza(3.4, 0.8, 3) },             // moduli
      { alta: 3.8, terra: 'scuro/nero', segno: 'carta', lato: -0.2, sguardo: 0.52, distanza: 40, piazza: piazza(-3.4, 1.2, 2.7) },             // condotti
    ],
    costruisci(k, A) {
      // dentro una zona, girati verso chi guarda: x a destra, z verso la camera
      const zona = (i, fn) => A.zona(i, (z) => fn(z, (h, d, o, f) => { const [x, y] = qui(h, d); k.oggetto(Object.assign({}, o, { x, z: y, ry: AZ + (o.ry || 0) }), f); }));
      // a terra tornano le orbite del cielo: archi spezzati attorno alla piazza [raggio, largo, da, a], solo dove c'è lastra
      const orbite = (z, t, l) => l.forEach(([q, w, a, b]) => { const n = Math.ceil((b - a) / 0.12); for (let i = 0; i < n; i++) { const g = a + AZ + (b - a) * i / n, e = a + AZ + (b - a) * (i + 1) / n; if ([g, e].every((c) => z.dentro(z.piazza[0] + Math.sin(c) * (q + w), z.piazza[1] + Math.cos(c) * (q + w), 0.2))) k.gruppo({ x: z.piazza[0], z: z.piazza[1], rit: 0.5 }, () => k.corona(q, q + w, g, e, { t, alta: 0.07 })); } });
      // HANGAR — una navetta sola, muso verso la piazza, nel portellone spalancato
      zona(0, (z, metti) => {
        metti(-3.9, -3, { ry: 1.02 }, () => { k.arco(7, 9.4, 1.3, { z: -2.4, prof: 1.8, t: 'tinta/scuro' }); k.gruppo({ z: -3 }, () => { k.prisma(16, 3.6, 3.6, 0.3, { y: 5.9, rx: PI / 2, t: 'nero' }); k.box(7.1, 5.9, 0.3, { z: 0.15, t: 'nero' }); });
          k.macchia([[-3.3, -2], [3.3, -2], [4, 6.6], [-4, 6.6]], { t: 'nero', alta: 0.08 });
          k.gruppo({ y: 5, z: 1.9, rx: -0.2, s: 1.12 }, () => { k.arto([[0, 0.5, -4.2], [0, 0.6, -2.6], [0, 0.4, 0.6], [0, 0, 3.2], [0, -0.5, 5]], [[1.3, 1.1], [1.6, 1.45], [1.55, 1.35], [1.1, 0.9], [0.3, 0.25]], { t: 'carta/scuro', lati: 8 });
            k.estrudi([[-1.2, 1.8], [-4, -2.6], [-4, -3.9], [4, -3.9], [4, -2.6], [1.2, 1.8]], 0.4, { y: -0.7, t: 'carta/nero' }); k.gruppo({ ry: -PI / 2 }, () => k.sagoma([[-0.4, 1.5], [-3.8, 1.5], [-5.4, 5.6], [-3.9, 5.6]], 0.45, { t: 'tinta/nero' }));
            k.arto([[0, 1.35, 1], [0, 1.25, 2.1], [0, 0.72, 3.1]], [[0.9, 0.55], [0.95, 0.5], [0.55, 0.2]], { t: 'nero', lati: 6, luce: 0.9 }); for (const x of [-1, 1]) k.box(1.25, 0.32, 4.6, { x: x * 1.02, y: 0.2, z: -1.8, t: 'nero', linea: 0 }); }); });
      });
      // SERRA — la cupola a spicchi e la pianta che l'ha bucata
      zona(1, (z, metti) => {
        metti(1.6, -4.6, { s: 1.08, y: 0.9 }, () => { k.prisma(10, 5.2, 4.9, 1.2, { y: -1.1, t: 'scuro/nero' }); k.prisma(10, 4.7, 4.5, 0.8, { t: 'carta/tinta' }); const q = (a, e, r) => sfera(r || 4.3, a, e).map((v, j) => v + (j === 1 ? 0.8 : 0));
          for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI + 0.2, alto = i % 3 === 1 ? 0.8 : 1.1; k.tubo([0, 0.35, 0.7, alto].map((e) => q(a, e)), 0.15, { t: 'carta/chiaro', lati: 4 }); for (const e of [0.42, 0.86]) k.tubo([q(a, e), q(a + PI / 5, e)], 0.12, { t: 'carta/chiaro', lati: 4 }); if (i === 9 || i === 3 || i === 6) k.facce([[q(a, 0), q(a + PI / 5, 0), q(a + PI / 5, 0.42), q(a, 0.42)]], { t: 'carta/tinta' }); if (i === 8 || i === 1) k.facce([[q(a, 0.42), q(a + PI / 5, 0.42), q(a + PI / 5, 0.86), q(a, 0.86)]], { t: 'chiaro/tinta' }); }
          k.arto([[0.4, 0.6, 0], [-1, 3, 0.4], [0.2, 5.6, 0], [-0.8, 8, 0.4]], [2.6, 1.7, 1.2, 0.8], { t: 'tinta/scuro', lati: 7 });
          for (const [a, l] of [[1.3, 3.2], [4.9, 3.2]]) k.arto([[0, 4.6, 0], [Math.sin(a) * l, 5.6, Math.cos(a) * l], [Math.sin(a) * l * 1.7, 4, Math.cos(a) * l * 1.7], [Math.sin(a) * l * 1.8, 1.6, Math.cos(a) * l * 1.8]], [0.5, [1.1, 0.24], [0.8, 0.2], 0], { t: 'tinta/scuro', lati: 5 }); });
      });
      // REATTORE — il nucleo sospeso tra due tenaglie (gli anelli girano: vedi vivo)
      zona(2, (z, metti) => {
        metti(-3.4, -3.4, { s: 0.94 }, () => { k.prisma(8, 4.4, 3.4, 1.2, { t: 'nero' }); k.sfera(2.3, { y: 6.2, dett: 2, t: 'tinta/scuro', luce: 1 });
          for (const s of [-1, 1]) { k.arto([[s * 2.6, 0.6, 0], [s * 5.4, 3.4, 0], [s * 5.4, 7.4, 0], [s * 3, 9.6, 0], [s * 1, 8.8, 0]], [[1.1, 1.5], [1, 1.5], [0.95, 1.3], [0.7, 1], 0.05], { t: 'nero', lati: 6, su: [0, 0, 1] }); k.arto([[s * 5.2, 5.4, 0], [s * 3.6, 6, 0], [s * 2.6, 6.2, 0]], [[0.7, 0.9], [0.5, 0.7], 0.05], { t: 'carta/tinta', lati: 5, su: [0, 0, 1] }); } });
      });
      // PONTE DI COMANDO — la poltrona del capitano, vuota, e lo schermo che la abbraccia
      zona(3, (z, metti) => {
        metti(6, -3.6, { ry: -0.25 }, () => { for (let i = -2; i <= 2; i++) { const a = i * 0.42; k.gruppo({ x: Math.sin(a) * 6.6, z: 2.6 - Math.cos(a) * 6.2, ry: -a }, () => { k.box(2.86, 8.4, 0.5, { y: 0.6, t: 'nero' }); k.box(2.5, 6.6, 0.1, { y: 1.6, z: 0.3, t: i % 2 ? 'tinta' : 'chiaro', linea: 0, luce: 0.9 }); }); }
          k.gruppo({ z: 1.4, ry: 0.5 }, () => { k.prisma(8, 2.2, 1.6, 0.6, { t: 'carta/scuro' }); k.prisma(8, 0.7, 0.7, 1.4, { y: 0.6, t: 'nero' }); k.tronco(3.6, 3.4, 4, 3.8, 1, { y: 2, t: 'carta/scuro' }); k.box(3, 0.5, 3, { y: 3, z: 0.3, t: 'nero' });
            k.gruppo({ y: 2.6, z: -1.6, rx: -0.14 }, () => { k.sagoma([[-1.9, 0], [1.9, 0], [2.3, 4.4], [1.5, 5.6], [1.2, 7.2], [-1.2, 7.2], [-1.5, 5.6], [-2.3, 4.4]], 0.9, { t: 'carta/scuro' }); k.sagoma([[-1.3, 0.6], [1.3, 0.6], [1.6, 4.2], [-1.6, 4.2]], 0.5, { z: 0.4, t: 'nero' }); k.box(1.7, 1, 0.5, { y: 5.7, z: 0.4, t: 'nero' }); });
            for (const x of [-2.3, 2.3]) { k.box(0.9, 2.2, 1, { x, y: 2.4, z: -0.4, t: 'nero' }); k.box(1.1, 0.5, 3.6, { x, y: 4.4, z: 0.3, t: 'carta/scuro' }); k.box(0.7, 0.2, 1, { x, y: 4.9, z: 1.4, t: 'tinta', luce: 1, linea: 0 }); } }); });
        orbite(z, 'tinta', [[5.2, 0.5, 0.2, 2.9], [7.2, 0.24, -0.9, 0.9], [7.2, 0.24, 1.5, 2.5]]);
      });
      // MODULI — quattro capsule esagonali impilate storte, una aperta con la branda
      const capsula = (o, aperta) => k.gruppo(o, () => { const r = 2.3, l = 5, h = l / 2, v = (g, q, z) => [Math.cos(g * PI / 3) * q, Math.sin(g * PI / 3) * q, z];
        if (!aperta) { k.gruppo({ rx: PI / 2, z: -h }, () => { k.prisma(6, r, r, l, { fase: PI / 6, t: o.t }); k.prisma(6, r * 0.62, r * 0.62, 0.2, { fase: PI / 6, y: l, t: 'nero', luce: o.acceso || 0 }); k.tornito([[r * 1.06, l * 0.3], [r * 1.06, l * 0.42]], 6, { ry: PI / 6, t: 'nero', linea: 0 }); }); return; }
        for (const g of [0, 2, 3, 4, 5]) { const a = r * 0.86; k.facce([[v(g, r, h), v(g + 1, r, h), v(g + 1, r, -h), v(g, r, -h)].reverse(), [v(g, r, h), v(g + 1, r, h), v(g + 1, a, h), v(g, a, h)]], { t: o.t }); k.facce([[v(g, a, h), v(g + 1, a, h), v(g + 1, a, -h), v(g, a, -h)]], { t: 'nero', linea: 0 }); }
        k.gruppo({ rx: PI / 2, z: -h }, () => k.prisma(6, r, r, 0.3, { fase: PI / 6, t: o.t })); k.box(2.8, 0.7, 6.4, { y: -1.5, z: 0.9, t: 'carta/scuro' }); k.box(3, 0.5, 3, { y: -0.95, z: 2.7, t: 'tinta/scuro' }); k.box(2, 0.7, 1.3, { y: -0.8, z: -0.9, t: 'carta/tinta', luce: 1 }); });
      zona(4, (z, metti) => {
        metti(-5.2, 1.6, { ry: 0.12, s: 0.9 }, () => { capsula({ x: -2.5, y: 2, z: -0.5, ry: -0.14, t: 'carta/scuro', acceso: 1 }); capsula({ x: 2.4, y: 2, z: 1.7, ry: 0.16, t: 'carta/scuro' }, true); capsula({ x: -0.2, y: 5.9, z: -1.9, rz: 0.2, ry: 0.26, t: 'chiaro/scuro', acceso: 1 }); capsula({ x: -4.5, y: 6, z: -1.1, rz: 0.52, ry: -0.3, t: 'carta/scuro', acceso: 1 }); });
        orbite(z, 'nero', [[5, 0.24, -0.5, 1.9], [7, 0.5, -0.7, 0.6]]);
      });
      // CONDOTTI — un tubo annodato davvero su se stesso, che finisce in una bocca ventola
      zona(5, (z, metti) => {
        metti(3.4, -3.4, { ry: -0.1, s: 1.16 }, () => k.gruppo({ y: 5.6 }, () => { const p = NODO(); k.tubo(p, 1.15, { t: 'tinta/nero', lati: 8 }); for (const i of [5, 13, 21, 29]) k.tubo([p[i].map((v, j) => v * 0.7 + p[i - 1][j] * 0.3), p[i], p[i].map((v, j) => v * 0.7 + p[i + 1][j] * 0.3)], 1.36, { t: 'carta/tinta', lati: 8 });
          k.gruppo({ x: 5.2, y: 0.9, z: 3.4, rx: PI / 2 - 0.2, ry: -0.2 }, () => { k.tornito([[1.1, 0], [2.4, 1.2], [2.4, 2]], 12, { t: 'carta/scuro' }); k.prisma(12, 2.1, 2.1, 0.2, { y: 1.1, t: 'nero' }); }); }));
      });

      // L'ASTRONAUTA — quello che non si muove: le braccia e i guanti
      k.gruppo({ ry: AZ, rit: 0.5 }, () => { k.st.perno = [0, -40, 0];
        // braccio sinistro (di chi guarda): spalla, gomito largo, polso sopra il bordo
        k.arto([[-9, 9, -32], [-17, 9.6, -31], [-25, 7.6, -28]], [5, 5.2, 4.4], { t: TUTA, lati: 9 }); k.arto([[-15.4, 9.5, -31.2], [-17.4, 9.6, -31]], 5.36, { t: 'nero', lati: 9 }); soffietto(k, [-25.2, 7.5, -27.8], [-30, 6, -23.6], 4.35, 3); k.arto([[-29.6, 6, -24.4], [-32.4, 5.8, -14], [-31.4, 6, -4.6]], [4.3, 4.4, 3.2], { t: TUTA, lati: 9 }); k.arto([[-31.5, 6, -5], [-31.1, 6.1, -3.2]], [3.75, 3.65], { t: 'nero', lati: 9 });
        k.gruppo({ x: -23.5, y: 2.4, z: 4.4, ry: 1.3 }, () => { k.arto([[-1.6, 3.6, -9.6], [-0.6, 3, -6], [0, 1.9, -2.4], [0, 1.6, 0.8]], [[2.8, 2.4], [4.4, 2.5], [5.4, 2.2], [5.3, 1.6]], { t: TUTA, lati: 8 });
          for (let i = 0; i < 4; i++) { const x = -4 + i * 2.7, l = [0.9, 1.05, 1, 0.82][i]; dito(k, [[x, 1.9, 0], [x * 1.06, 3, 3 * l], [x * 1.1, 2.7, 5.8 * l], [x * 1.12, 1, 7.6 * l], [x * 1.12, -0.3, 8 * l]], 1.32); }
          dito(k, [[-3.6, 1.4, -4.4], [-6.2, -1.4, -3.4], [-6.6, -4.6, -0.6], [-5.4, -5.9, 2.6], [-4.6, -5.8, 3.8]], 1.55); });
        // braccio destro: gomito basso e largo, il palmo sotto l'isola, le dita che risalgono sul bordo
        k.arto([[13, 8, -33], [21, 5.6, -31], [27.6, -1, -28]], [5, 5.2, 4.4], { t: TUTA, lati: 9 }); k.arto([[19.4, 6.1, -31.4], [21, 5.5, -31]], 5.36, { t: 'nero', lati: 9 }); soffietto(k, [27.7, -1.2, -27.8], [29.4, -6.6, -23], 4.3, 3); k.arto([[29.4, -6.2, -23.6], [27, -11, -12], [21, -13.4, 0]], [4.3, 4.3, 3.2], { t: TUTA, lati: 9 }); k.arto([[21.4, -13.4, -0.6], [20.4, -13.6, 1]], [3.75, 3.65], { t: 'nero', lati: 9 });
        k.gruppo({ x: 17.2, y: -0.2, z: 16.4, ry: 0.66 }, () => { k.arto([[0, -13, -12], [0, -12.6, -8], [0, -11.4, -3], [0, -10, 0.6]], [[3, 2.6], [4.6, 2.6], [5.5, 2.3], [5.3, 1.7]], { t: TUTA, lati: 8 });
          for (let i = 0; i < 4; i++) { const x = -4 + i * 2.7, l = [0.92, 1.04, 1, 0.86][i]; dito(k, [[x, -10.4, 0], [x * 1.05, -7.4, 3], [x * 1.08, -1.6, 3.2], [x * 1.08, 1.6 * l, 1.2], [x * 1.08, 1.5 * l, -1.8 * l]], 1.32); }
          dito(k, [[-3.6, -11.2, -4], [-7.2, -8.8, 0.2], [-8, -3.4, 1.9], [-7.8, 0.7, -0.1], [-7.6, 0.5, -1.6]], 1.6); }); });
    },
    vivo(A) {
      // IL CORPO — busto, zaino e gambe: tutto alla deriva
      const corpo = A.mobile(-1, { ry: AZ, bordo: 2.4 }, (k) => {
        k.arto([[-9, -28, -36], [-6, -17, -36], [-1, -4, -35], [1.6, 5, -34], [3, 10, -32]], [[8, 6.4], [9.4, 7], [11.6, 8], [12, 7.4], [6.6, 5.6]], { t: TUTA, lati: 10, su: [0, 0, 1] });
        k.gruppo({ x: 3.6, y: -2, z: -42, rz: -0.13 }, () => { k.tronco(23, 8, 21, 7, 23, { t: 'scuro/nero' }); k.box(5, 3, 5, { x: -7, y: 23, t: 'nero' }); k.box(5, 3, 5, { x: 7, y: 23, t: 'nero' }); });
        k.arto([[2.2, 7, -32], [2.8, 11, -29.6], [3.3, 14.6, -28]], [[9.6, 8], [8.4, 7.4], [7.4, 6.4]], { t: TUTA, lati: 12, su: [0, 0, 1] }); k.arto([[2.7, 10.6, -29.8], [2.9, 11.9, -29.2]], [[8.9, 7.9], [8.5, 7.5]], { t: 'tinta/nero', lati: 12, su: [0, 0, 1] });
        // la gamba vicina: coscia, ginocchio, stivale che scappa verso sinistra
        k.arto([[-11, -27, -34], [-19, -28, -29], [-26, -25, -26]], [5.6, 5.2, 4.4], { t: TUTA, lati: 9 }); soffietto(k, [-25.6, -25.2, -26], [-31, -26, -28], 4.2, 3); k.arto([[-30.6, -26, -28], [-37, -29, -33]], [4.2, 3], { t: TUTA, lati: 9 }); });
      // LA TESTA — il casco, la visiera nera e il suo bordo
      const [tx, tz] = qui(TESTA[0], TESTA[2]), testa = A.mobile(-1, { x: tx, y: TESTA[1], z: tz, ry: AZ, bordo: 2.6 }, (k) => {
        const pr = []; for (let i = 0; i <= 10; i++) { const e = -1.2 + i / 10 * (PI / 2 + 1.2); pr.push([Math.max(0, Math.cos(e) * R * 0.97), Math.sin(e) * R * 0.97]); } k.tornito(pr, 18, { t: TUTA });
        for (let i = 0; i < 4; i++) lama(k, R * 1.03, i / 4, (i + 1) / 4, 0, 2 * PI, 28, { t: 'nero', linea: 0 });
        const giro = []; for (let i = 0; i <= 28; i++) giro.push(sfera(R * 1.03, ...visiera(1.02, i / 28 * 2 * PI))); k.tubo(giro, 0.62, { t: 'tinta/nero', lati: 5 });
        lama(k, R * 1.045, 0.66, 0.86, PI * 0.56, PI * 1.02, 9, { t: 'carta', linea: 0, luce: 1, punta: 1 });
        for (const s of [-1, 1]) { k.prisma(10, 2.5, 2.1, 1.6, { x: s * R * 0.9, rz: -s * PI / 2, t: 'tinta/nero' }); k.prisma(8, 1.1, 0.9, 0.7, { x: s * (R * 0.9 + 1.5), rz: -s * PI / 2, t: 'nero' }); k.gruppo({ x: s * 5.6, y: 6, z: 1.4, rz: -s * 0.62 }, () => { k.box(2.6, 2, 3.4, { t: 'scuro/nero' }); k.box(2, 1.3, 0.2, { y: 0.35, z: 1.75, t: 'carta', luce: 1, linea: 0 }); }); } });
      const riflesso = A.mobile(-1, { dove: testa, bordo: 0, ombra: false }, (k) => { const p = (a, e) => sfera(R * 1.05, a, e), str = (a, w) => { const f = []; for (let i = 0; i < 6; i++) { const e0 = -0.42 + i * 0.15, e1 = e0 + 0.15, s = (e) => a + e * 0.5; f.push([p(s(e0), e0), p(s(e0) + w, e0), p(s(e1) + w, e1), p(s(e1), e1)]); } k.facce(f, { t: 'tinta', linea: 0, luce: 0.7 }); }; for (const [t, X] of [['tinta', [[-0.7, -0.13], [0.04, -0.2], [-0.06, -0.27], [-0.17, -0.29], [-0.25, -0.47], [-0.36, -0.3], [-0.46, -0.36], [-0.58, -0.22]]], ['carta', [[-0.71, -0.09], [-0.5, -0.1], [-0.49, 0.02], [-0.42, 0.02], [-0.41, -0.1], [0.05, -0.15], [0.05, -0.18], [-0.7, -0.115]]]]) k.facce(M.geom2.piani(X).map((q) => q.map((i) => sfera(R * 1.1, ...X[i])).reverse()), { t, linea: 0, luce: 0.5 }); str(0.14, 0.16); str(0.38, 0.05); k.prisma(8, 0.62, 0.5, 0.1, { ...(([x, y, z]) => ({ x, y, z }))(p(0.62, -0.16)), rx: PI / 2 + 0.16, ry: 0, t: 'carta', linea: 0, luce: 1 }); });
      // LO STIVALE — in fondo alla gamba, dondola più largo del corpo
      const [gx, gz] = qui(-37, -33), stivale = A.mobile(-1, { x: gx, y: -29, z: gz, ry: AZ, bordo: 2.4 }, (k) => k.gruppo({ rz: -1.15, rx: 0.5, y: 0 }, () => k.gruppo({ y: -5 }, () => scarpone(k))));
      // IL CAVO — l'ombelicale spezzato: un tubo a strisce che serpeggia
      const cavo = (u, t, p) => { const w = 0.25 + u; p[0] = 13 + 36 * u; p[1] = 14 - 3 * u + Math.sin(u * 8.6 - t * 0.5) * 6.4 * w * (1.15 - u * 0.5); p[2] = -45 + 14 * u + Math.cos(u * 6 + t * 0.4) * 3 * u; return p; }, c0 = [0, 0, 0], c1 = [0, 0, 0];
      const tubo = M.telo(A.L, { nu: 44, nv: 6, bordo: 2.2, tono: 'nero', rovescio: (u) => (Math.floor(u * 44) % 7 === 3 ? 'tinta' : 'nero'), forma(u, v, t, p) { cavo(u, t, c0); cavo(u + 0.01, t, c1); let x = c1[0] - c0[0], y = c1[1] - c0[1]; const l = Math.hypot(x, y); x /= l; y /= l; const a = v * 2 * PI, n = Math.cos(a) * 1.15, b = Math.sin(a) * 1.15, h = c0[0] - y * n, d = c0[2] + b; p[0] = h * CA + d * SA; p[1] = c0[1] + x * n; p[2] = d * CA - h * SA; } });
      const spina = A.mobile(-1, { bordo: 2.2 }, (k) => { k.gruppo({ rz: -PI / 2 }, () => { k.prisma(8, 1.5, 1.8, 2, { t: 'carta/scuro' }); k.prisma(8, 1.3, 1.3, 0.4, { y: 2, t: 'nero' }); }); [[1.6, 0.4], [0.3, -1.4], [-1.4, 0.8]].forEach(([y, z], i) => k.arto([[2.2, y * 0.3, z * 0.3], [4, y * 0.8, z], [5.4 + i * 0.6, y * 1.9, z * 1.4]], [0.34, 0.28, 0.06], { t: i ? 'nero' : 'carta', lati: 4 })); });
      // PEZZI DELLE ZONE — anelli del reattore, pale della ventola, la bocca della pianta
      const [rx, rz] = qui(-3.4, -3.4), anelli = A.mobile(2, { x: rx, y: 5.8, z: rz, s: 0.94 }, (k) => { k.gruppo({ rx: 1.2 }, () => k.anello(3.6, 0.22, { t: 'carta/chiaro', giri: 22, luce: 0.6 })); k.gruppo({ rx: 1.9, ry: 0.5 }, () => k.anello(4.3, 0.16, { t: 'nero', giri: 22 })); });
      const [px, pz] = qui(0.8, -4.2), pianta = A.mobile(1, { x: px, y: 9.8, z: pz, ry: AZ, s: 1.2 }, (k) => { for (const s of [-1, 1]) k.gruppo({ rx: s * -0.42 }, () => { k.arto([[0, s * 0.4, -0.8], [0, s * 0.9, 1.2], [0, s * 0.5, 3.4], [0, s * 0.1, 4.6]], [[0.8, 0.6], [2.2, 0.9], [1.7, 0.6], 0.1], { t: 'tinta/scuro', lati: 7 }); for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; k.prisma(4, 0.26, 0, 1, { x: Math.sin(a) * 1.9, y: s * 0.2, z: 1.6 + Math.cos(a) * 2.2, rx: s > 0 ? PI : 0, t: 'carta' }); } }); k.arto([[0, 0, 0], [0, 0, 2.6]], [[1.4, 0.5], [1.4, 0.3]], { t: 'nero' }); });
      const [vx, vz] = qui(3.4, -3.4), giraNodo = AZ - 0.1, vh = 5.2 * 1.16, vd = 4.75 * 1.16, ventola = A.mobile(5, { x: vx + Math.cos(giraNodo) * vh + Math.sin(giraNodo) * vd, y: 6.75 * 1.16, z: vz + Math.cos(giraNodo) * vd - Math.sin(giraNodo) * vh, s: 1.16 }, (k) => { for (let i = 0; i < 5; i++) k.gruppo({ rz: i / 5 * 2 * PI }, () => k.facce([[[-0.2, 0.3, 0.7], [0.3, 0.3, 0.6], [1.05, 1.75, 0.4], [-0.15, 2, 0.8]]], { t: 'carta/tinta', linea: 0 })); k.prisma(6, 0.55, 0.3, 0.5, { z: 0.6, rx: PI / 2, t: 'tinta/nero' }); });
      ventola.rotation.order = 'YXZ';
      return {
        aggiorna(dt, t) {
          const a = Math.sin(t * 0.32), b = Math.sin(t * 0.23 + 1); corpo.position.y = a * 0.45; corpo.position.x = b * 0.3; stivale.position.y = -29 + a * 0.45 + Math.sin(t * 0.4 + 2) * 0.5; stivale.rotation.set(Math.sin(t * 0.36) * 0.14, AZ, Math.sin(t * 0.27) * 0.12, 'YXZ');
          testa.position.y = TESTA[1] + a * 0.55; testa.rotation.set(-0.04 + Math.sin(t * 0.27) * 0.06, AZ - 0.1 + Math.sin(t * 0.19) * 0.16, -0.14 + b * 0.05, 'YXZ'); riflesso.rotation.y = Math.sin(t * 0.3) * 0.3 - 0.1;
          A.schegge.forEach((m) => { m.rotation.y += 0.62; }); tubo.aggiorna(t); cavo(1, t, c0); cavo(0.985, t, c1); spina.position.set(c0[0] * CA + c0[2] * SA, c0[1], c0[2] * CA - c0[0] * SA); spina.rotation.set(0, AZ, Math.atan2(c0[1] - c1[1], c0[0] - c1[0]), 'YXZ');
          ventola.rotation.set(-0.2, giraNodo - 0.2, -t * 1.6); anelli.rotation.set(Math.sin(t * 0.5) * 0.3, t * 0.7, 0); pianta.rotation.set(-0.1 + Math.sin(t * 0.7) * 0.12, AZ + 0.5 + Math.sin(t * 0.41) * 0.4, 0, 'YXZ');
        },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
