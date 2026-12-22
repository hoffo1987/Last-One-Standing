/* Last One Standing — Isola Battle Royale (src/mondo/arene/royale.js).
 * Il colosso: un paracadutista grande come una montagna sta per atterrare. Le suole sono già sopra l'isola, i pugni tirano le
 * bretelle, la calotta a spicchi nero e carta gli esplode dietro come un sole e tutto oscilla come un pendolo. Ai lati, le lame
 * oblique del muro della zona che si stringe. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const AZ = 0.62, CA = Math.cos(AZ), SA = Math.sin(AZ);
  const q = (d, v, o) => Object.assign({ x: d * CA + v * SA, z: v * CA - d * SA }, o);          // d: verso destra sullo schermo, v: verso la camera di base
  const TUTA = 'tinta/nero', GILET = 'scuro/nero', GUANTO = 'carta/tinta', CINGHIA = 'carta/chiaro';
  const RC = 41, SPICCHI = 16, PERNO = 34, CAL = { y: 23, z: -15, rx: -1.3 };                    // calotta: raggio, spicchi, dove sta l'orlo rispetto ai fianchi (gonfiata dal vento, all'indietro); PERNO: quanto sta sopra il punto del pendolo
  const PUGNI = [[-12.6, 18.6, 3.4], [12.8, 14.2, 5.4]];                                        // sinistro (alto) e destro (tira il comando)
  const polare = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
  const orlo = (a) => { const x = Math.sin(a) * RC, z = Math.cos(a) * RC; return [x, CAL.y - z * Math.sin(CAL.rx), CAL.z + z * Math.cos(CAL.rx)]; };   // un punto dell'orlo, visto dai fianchi

  // un pugno chiuso attorno a una cinghia verticale; s: da che parte stanno le nocche
  const pugno = (k, s) => { const t = GUANTO; k.arto([[0.7 * s, -4, -1], [0.9 * s, -1.8, -1], [0.8 * s, 2.4, -0.9]], [[1.35, 1.2], [1.9, 1.15], [1.6, 0.9]], { t, su: [0, 0, 1], lati: 6 });
    for (let i = 0; i < 4; i++) { const y = 2.05 - i * 1.28, l = i === 0 || i === 3 ? 0.9 : 1; k.arto([[1.9 * s, y, -1], [2.5 * s * l, y + 0.1, 0.5], [1.5 * s, y, 2 * l], [-0.4 * s, y - 0.12, 2 * l], [-1.3 * s, y - 0.2, 0.9]], [0.6, 0.72, 0.7, 0.62, 0.4], { t, lati: 5, su: [0, 1, 0] }); }
    k.arto([[-0.6 * s, -3, -0.6], [-1.7 * s, -2, 0.9], [-1.1 * s, -0.4, 2.5], [0.3 * s, 0.5, 3]], [0.8, 0.8, 0.66, 0.4], { t, lati: 5 }); };
  // un anfibio: caviglia nell'origine, punta verso +z, suola a carrarmato in vista
  const SUOLA = [[-1.2, -2.7], [1.2, -2.7], [1.75, -1.6], [1.5, 0.6], [2.1, 3], [1.9, 5.2], [0.9, 6.5], [-0.7, 6.5], [-1.8, 5.2], [-2, 3], [-1.5, 0.6], [-1.75, -1.6]];
  const anfibio = (k) => { k.arto([[0, 4.4, -0.4], [0, 1.6, -0.5], [0, -0.8, -0.2]], [[2.1, 2], [1.75, 1.75], [1.8, 2.1]], { t: 'nero/nero', su: [0, 0, 1], lati: 8 });
    k.arto([[0, -1, -2.4], [0, -0.7, -0.4], [0, -0.9, 2.4], [0, -1.4, 4.8], [0, -1.8, 6.1]], [[1.5, 1.5], [1.8, 1.8], [1.9, 1.45], [1.7, 1], [0.9, 0.5]], { t: TUTA, lati: 8 });
    k.estrudi(SUOLA, 0.9, { y: -2.9, t: 'carta/chiaro' }); k.estrudi(SUOLA.map((p) => [p[0] * 0.86, p[1] * 0.9 + 0.15]), 0.3, { y: -3.15, t: 'nero', linea: 0 });
    for (let i = 0; i < 5; i++) { const z = 5 - i * 1.25, w = i < 3 ? 1.5 : 1.15; for (const s of [-1, 1]) k.facce([[[0, -3.2, z + 0.5], [0, -3.2, z - 0.2], [s * w, -3.2, z - 0.8], [s * w, -3.2, z - 0.1]]].map((f) => (s > 0 ? f : f.slice().reverse())), { t: 'carta/chiaro', linea: 0 }); }
    k.box(2.2, 0.1, 1.2, { y: -3.24, z: -1.75, t: 'carta/chiaro', linea: 0 }); };
  const gamba = (k, a, g, c, o) => { const m = (p, r, e) => [M.lerp(p[0], r[0], e), M.lerp(p[1], r[1], e), M.lerp(p[2], r[2], e)];
    k.arto([a, m(a, g, 0.45), g], [[3.3, 3.3], [3.2, 3.1], [2.3, 2.3]], { t: TUTA, lati: 8 }); k.arto([g, m(g, c, 0.4), c], [[2.4, 2.4], [2.5, 2.5], [1.7, 1.7]], { t: TUTA, lati: 8 });
    k.gruppo({ x: g[0], y: g[1], z: g[2], rx: o.gin }, () => { k.prisma(6, 2.95, 2.7, 1.5, { y: 0.2, t: 'nero', fase: 0.5 }); k.prisma(6, 2.8, 1.7, 1.5, { y: 1.5, t: 'carta/tinta', fase: 0.5 }); });
    k.gruppo({ x: c[0], y: c[1], z: c[2], rx: o.rx, ry: o.ry, rz: o.rz, s: o.s }, () => anfibio(k)); };

  M.arena('royale', {
    terra: 'tinta/scuro', bordo: 'carta/chiaro', fianco: 'nero', fianco2: 'scuro/nero', sentiero: 'nero', ponte: 'carta/scuro', segno: 'nero', bandiere: ['carta/chiaro', 'tinta/scuro'], linea: 2.2,
    cielo: { dipinto: null, disegno: 'sbarre', piega: [0.34, 2.6, 0] }, sole: [0.72, 0.55, 0.3], luna: [-0.35, 0.6, 0.62],
    pose: { base: { o: [-4, 11, -5.4], r: 121, az: AZ, el: 0.34, fov: 30, asp: 1.3 }, bassa: { o: [-3, 10.6, -4], r: 104, az: 0.44, el: 0.2, fov: 30, asp: 1.3 }, alta: { o: [-4, 3, -7], r: 118, az: AZ, el: 0.86, fov: 30, asp: 1.2 } },
    zone: [
      { alta: 0, terra: 'carta/chiaro', segno: 'nero', bordo: 'tinta/nero', lato: 0.12, piazza: [1.9, 0.2, 3.2] },      // aeroporto
      { alta: 2.8, terra: 'nero', segno: 'carta', lato: -0.15, piazza: [1, 1, 3] },                                        // base militare
      { alta: -1.4, terra: 'scuro/nero', segno: 'carta', piazza: [-2, 0.5, 3.2] },                              // villaggio costiero
      { alta: 4, terra: 'carta/chiaro', segno: 'nero', bordo: 'tinta/nero', piazza: [0.6, 1.6, 3] },         // centrale elettrica
      { alta: 1.6, terra: 'nero', segno: 'carta', piazza: [0.8, 0.2, 2.8] },                                    // fattoria
      { alta: 0.8, terra: 'tinta/scuro', segno: 'nero', peso: 50, piazza: [2.5, 0, 2.7] },                                // foresta
    ],
    costruisci(k, A) {
      // AEROPORTO — l'aereo di linea spezzato in due: la coda è rimasta piantata dritta, il muso è scivolato sul bordo
      A.zona(0, () => {
        const F = 'tinta/nero', oblo = (n, y0, y1, r) => { for (let i = 0; i < n; i++) k.box(0.5, 0.62, 0.2, { x: r * 0.5, y: M.lerp(y0, y1, i / (n - 1)), z: r * 0.84, ry: 0.55, t: 'carta', linea: 0, luce: 1 }); };
        k.oggetto(q(-9.2, -4, { ry: AZ - 0.25, rz: 0.1 }), () => { k.arto([[0, -1, 0], [0, 3.6, 0], [0, 7.4, -0.5], [0, 10.4, -1.2]], [2.3, 2.3, 1.6, 0.5], { t: F, lati: 10, su: [0, 0, 1] }); oblo(4, 0.9, 5, 2.2);
          k.sagoma([[-0.6, 4.6], [-6.2, 9.4], [-6.2, 12.4], [-4.4, 12.4], [-0.2, 9.8]], 0.6, { z: -0.6, t: 'carta/tinta' }); k.sagoma([[-3.6, 7.2], [-4.9, 8.3], [-3.1, 11.6], [-1.9, 10.9]], 0.7, { z: -0.6, t: 'nero', linea: 0 });
          for (const s of [-1, 1]) k.facce([[[0, 7.2, s * 1.2], [0, 9.6, s * 0.8], [0, 10.6, s * 4.6], [0, 9.2, s * 5]], [[0, 7.2, s * 1.2], [0, 9.2, s * 5], [0, 10.6, s * 4.6], [0, 9.6, s * 0.8]]], { t: 'nero' }); });
        k.oggetto(q(-7.6, 4.8, { ry: AZ - 1.12, y: 1.9, rx: 0.07, rz: 0.1 }), () => { k.arto([[0, 0, -4.6], [0, 0, 2.6], [0, -0.15, 4.8], [0, -0.5, 6.4], [0, -0.8, 7.1]], [2.3, 2.3, 1.95, 1.1, 0.2], { t: F, lati: 10 }); k.prisma(10, 2.05, 2.05, 0.2, { rx: -Math.PI / 2, z: -4.55, t: 'nero', linea: 0 });
          for (const s of [-1, 1]) { for (const [a, b] of [[0.06, 0.5], [0.6, 1.1]]) { const w = (g, d) => [s * Math.sin(g) * (d ? 1.72 : 2.16), (d ? -0.28 : -0.12) + Math.cos(g) * (d ? 1.72 : 2.16), d ? 5.6 : 4.6], f = [w(a, 0), w(b, 0), w(b, 1), w(a, 1)]; k.facce([s > 0 ? f.reverse() : f], { t: 'nero', linea: 0 }); } for (let i = 0; i < 6; i++) k.box(0.2, 0.62, 0.5, { x: s * 2.12, y: 0.25, z: -3.7 + i * 1.15, t: 'carta', linea: 0, luce: 1 }); }
          k.pelle([[1.4, 1.8, -2.4], [7.6, -2.8, -4.5]].map(([x, z1, z2], i) => [[x, -0.5 + i * 1.3, z1], [x, -0.1 + i * 1.3, z1], [x, -0.1 + i * 1.3, z2], [x, -0.5 + i * 1.3, z2]]), { t: 'tinta/scuro' }); k.pelle([[6.2, -1.75, -4.02], [6.9, -2.27, -4.25]].map(([x, z1, z2]) => { const y = -0.02 + ((x - 1.4) / 6.2) * 1.3; return [[x, y - 0.55, z1 + 0.05], [x, y, z1 + 0.05], [x, y, z2 - 0.05], [x, y - 0.55, z2 - 0.05]]; }), { t: 'carta', linea: 0 }); k.prisma(8, 0.8, 0.6, 2.2, { x: 4.2, y: -0.4, z: 0.6, rx: -Math.PI / 2, t: 'carta/tinta' }); });
        k.gruppo(q(5.2, 4.6, { ry: AZ - 1.12, y: 0.07 }), () => { for (let i = 0; i < 3; i++) k.macchia([[-0.35, i * 2.2], [0.35, i * 2.2], [0.35, i * 2.2 + 1.3], [-0.35, i * 2.2 + 1.3]], { t: 'nero' }); });
      });
      // BASE MILITARE — il piede del radar (la parabola gira: vedi vivo)
      A.zona(1, (z) => { k.oggetto(q(-4.6, -4.4, { ry: AZ }), () => { k.prisma(6, 3, 2, 1.1, { t: 'carta/tinta' }); k.prisma(6, 1.3, 0.9, 4.4, { y: 1, t: 'tinta/scuro' }); }); z.segni({ n: 16, t: 'carta', lungo: 1.2, largo: 0.12 }); });
      // VILLAGGIO COSTIERO — l'ancora più grande del porto, e un peschereccio in secca, prua al cielo
      A.zona(2, () => {
        k.oggetto(q(8.2, 1.2, { ry: AZ + 0.2, rz: -0.24, y: -0.8, s: 1 }), () => { const t = 'carta/tinta'; k.box(1.1, 8.2, 1, { y: 1.2, t }); k.box(5.6, 0.9, 1, { y: 7.2, t }); k.gruppo({ y: 10.5 }, () => k.anello(1.15, 0.38, { t, giri: 12 }));
          k.arto([[-4.6, 4.4, 0], [-3.7, 1.9, 0], [0, 0.4, 0], [3.7, 1.9, 0], [4.6, 4.4, 0]], [[0.5, 0.5], [0.8, 0.9], [1, 1.1], [0.8, 0.9], [0.5, 0.5]], { t, su: [0, 0, 1] }); for (const s of [-1, 1]) k.sagoma([[-1.3, 0], [1.3, 0], [0, 2.3]], 1.1, { x: s * 4.75, y: 3.9, rz: -s * 0.35, t }); });
        k.oggetto(q(5.4, 6, { ry: AZ - 0.15, rz: 0.3, rx: 0.22, y: 0.5 }), () => { const S = [[-3.6, 1.2, 1.5, 0.1], [-1.6, 1.6, 1.35, -0.3], [0.8, 1.6, 1.5, -0.4], [2.7, 1, 2.1, 0], [4.3, 0.05, 2.9, 1.4]], lato = (a, b) => S.map(([x, w, h, y]) => [[x, h + a, w + b], [x, M.lerp(y, h, 0.45), w * 0.86], [x, y, w * 0.12], [x, y, -w * 0.12], [x, M.lerp(y, h, 0.45), -w * 0.86], [x, h + a, -w - b]]); k.pelle(lato(0, 0), { t: 'tinta/nero' });
          for (const s of [-1, 1]) k.arto(S.map(([x, w, h]) => [x, h, s * w]), 0.2, { t: 'carta/chiaro', lati: 4 }); k.tronco(2, 1.9, 1.7, 1.6, 1.9, { x: -1.4, y: 1.3, t: 'carta/tinta' }); k.box(1.3, 0.8, 0.1, { x: -1.4, y: 2.1, z: 0.92, t: 'nero', linea: 0, luce: 1 }); k.box(2.3, 0.3, 2.1, { x: -1.4, y: 3.2, t: 'nero' }); k.tubo([[0.6, 1.4, 0], [0.6, 5.2, 0]], 0.13, { t: 'nero', lati: 4 }); });
        for (const [d, v, l] of [[-6.6, 4.2, 1], [-4.2, 5.8, 0.8], [-1.4, 6.8, 1]]) for (const i of [0, 1]) k.gruppo(q(d + i * 1.5 * l, v, { ry: AZ + (i ? Math.PI : 0) }), () => k.corona(0.62 * l, 0.9 * l, -1.5, 1.5, { t: 'carta' }));
      });
      // CENTRALE ELETTRICA — una lampadina avvitata nel terreno, col fulmine dentro
      A.zona(3, (z) => {
        k.oggetto(q(2.6, -4.6, { ry: AZ, rz: -0.12 }), () => { k.prisma(10, 1.7, 2, 0.6, { t: 'nero' }); for (let i = 0; i < 4; i++) k.prisma(10, 2.1, 1.8, 0.62, { y: 0.4 + i * 0.66, t: i % 2 ? 'nero' : 'scuro/nero' });
          k.tornito([[1.9, 3], [2.4, 4.2], [3.9, 6.2], [4.4, 8.2], [3.9, 10.2], [2.4, 11.6], [0, 12.1]], 12, { t: 'chiaro/tinta', luce: 0.9 }); k.sagoma([[0.6, 11], [-2, 7.6], [-0.3, 7.6], [-1.2, 4.2], [2, 8.4], [0.4, 8.4], [1.9, 11]], 0.4, { z: 4.4, t: 'nero' }); });
        z.segni({ n: 18, t: 'nero', lungo: 1.4, largo: 0.14 });
      });
      // FATTORIA — un forcone piantato per il manico, con una rotoballa infilzata
      A.zona(4, (z) => {
        k.oggetto(q(3.6, -4, { ry: AZ - 0.1, rz: -0.2 }), () => { k.tubo([[0, -0.6, 0], [0, 6, 0]], 0.5, { t: 'carta/tinta', lati: 6 }); const f = 'tinta/nero'; k.arto([[-3.3, 7.6, 0], [-2.7, 6.3, 0], [0, 5.8, 0], [2.7, 6.3, 0], [3.3, 7.6, 0]], [0.42, 0.5, 0.6, 0.5, 0.42], { t: f, su: [0, 0, 1] }); for (let i = 0; i < 4; i++) k.arto([[-3.3 + i * 2.2, 6.4, 0], [-3.3 + i * 2.2, 10, 0.1], [-3.3 + i * 2.2, 15.4, 0.6]], [0.4, 0.38, 0.05], { t: f, lati: 5 });
          k.gruppo({ y: 10.6, z: -1.7, rx: Math.PI / 2 }, () => { k.prisma(12, 2.9, 2.9, 3.4, { t: 'carta/chiaro' }); for (const r of [0.7, 1.5, 2.3]) k.corona(r, r + 0.24, 0.3 + r, 5.4 + r, { alta: 3.45, t: 'nero' }); }); });
        z.segni({ n: 18, t: 'carta', lungo: 1.6, largo: 0.12, verso: 0.3 });
      });
      // FORESTA — la cassa dei rifornimenti è caduta qui: i pini si sono piegati tutti attorno
      A.zona(5, () => {
        const c = q(-3.4, -1.4); k.oggetto(Object.assign({ ry: AZ + 0.62, rz: 0.2, rx: -0.1, y: -0.7, s: 1.05 }, c), () => { const n = { t: 'nero', linea: 0 }; k.box(5, 4.8, 5, { t: 'carta/tinta' });
          for (const y of [0, 4.4]) for (const a of [0, 1, 2, 3]) k.gruppo({ ry: a * Math.PI / 2 }, () => k.box(5.2, 0.5, 0.5, Object.assign({ y, z: 2.4, sy: 0.8 }, n))); for (const a of [0, 1, 2, 3]) k.gruppo({ ry: a * Math.PI / 2 }, () => { k.box(0.4, 4.8, 0.4, Object.assign({ x: 2.4, z: 2.4 }, n)); k.sagoma([[-2.3, 0.6], [-1.85, 0.4], [2.3, 4.2], [1.85, 4.4]], 0.1, Object.assign({ z: 2.5 }, n)); });
          k.box(5.1, 0.12, 0.6, { y: 4.8, t: 'tinta/nero', linea: 0 }); k.box(0.6, 0.14, 5.1, { y: 4.8, t: 'tinta/nero', linea: 0 }); k.prisma(6, 0.7, 0.4, 0.9, { y: 4.9, t: 'tinta', luce: 1 }); });
        for (let i = 0; i < 5; i++) { const a = AZ + [-1.9, -1.15, -0.35, 0.5, 1.9][i], l = i === 3 ? 0.8 : 1; k.oggetto({ x: c.x + Math.sin(a) * 3.1, z: c.z + Math.cos(a) * 3.1, y: 0.5, ry: a, rx: 1.3, s: l }, () => { k.prisma(5, 0.36, 0.26, 1.6, { t: 'carta/scuro' }); for (let j = 0; j < 3; j++) k.cono(1.5 - j * 0.32, 2.3, { y: 1 + j * 1.3, t: 'scuro/nero', lati: 6 }); }); }
      });
    },
    vivo(A) {
      // IL PARACADUTISTA — un pendolo solo: calotta, cinghie, corpo. L'origine è il perno, in alto; i fianchi stanno PERNO più sotto
      const p0 = q(-1, -44), corpo = A.mobile(-1, { x: p0.x, y: 41.5, z: p0.z, s: 0.86, bordo: 2.4 }, (k) => k.gruppo({ y: -PERNO }, () => {
        k.arto([[0, -2, 0], [0, 2, 0.3], [0, 7, 0.4], [0, 10.6, 0], [0, 12.6, 0]], [[3.6, 3], [4.3, 3.2], [6.8, 4], [6.6, 3.4], [2.6, 2.4]], { t: GILET, lati: 10, su: [0, 0, 1] });
        for (const s of [-1, 1]) { k.arto([[s * 4.9, 12, -0.6], [s * 4.4, 10.8, 3], [s * 3.6, 7.4, 4.5], [s * 2.2, 3, 3.9], [s * 1.2, -1.4, 3.4]], [[0.75, 0.3], [0.75, 0.3], [0.75, 0.3], [0.7, 0.3], [0.6, 0.3]], { t: CINGHIA, su: [0, 0, 1], lati: 4 }); }
        k.box(8, 1, 0.7, { y: 6.6, z: 4.3, t: CINGHIA }); k.box(5.6, 3.6, 2.4, { y: 0.2, z: 4.2, t: 'carta/tinta' }); k.box(5.7, 0.8, 2.5, { y: 1.6, z: 4.2, t: 'nero', linea: 0 });
        gamba(k, [-2.8, -1, 1], [-8.6, 3.6, 9.6], [-8, -5.8, 12.6], { gin: 0.75, rx: -0.5, ry: -0.3, rz: 0.12, s: 1.35 });
        gamba(k, [2.8, -1, 1], [7.6, 1.6, 11], [8.6, -4.4, 20], { gin: 0.95, rx: -1.05, ry: 0.25, rz: -0.16, s: 1.65 });
        PUGNI.forEach((p, i) => { const s = i ? 1 : -1, gx = s * (i ? 15.2 : 15.8), gy = i ? 5.4 : 8.4; k.arto([[s * 5.4, 10.6, 0], [s * 8.4, 10.4, 0.2], [(gx + s * 8) / 2, (gy + 10) / 2, 1], [gx, gy, 2]], [2.6, 3, 2.6, 2.1], { t: TUTA, lati: 8 }); k.arto([[gx, gy, 2], [M.lerp(gx, p[0], 0.4), M.lerp(gy, p[1] - 4, 0.4), 2.6], [p[0] + s * 0.8, p[1] - 4, p[2] - 1.2]], [2.2, 2.2, 1.5], { t: TUTA, lati: 8 });
          k.gruppo({ x: p[0], y: p[1], z: p[2], s: 1.2, ry: -s * 0.25 }, () => pugno(k, s));
          k.arto([[s * 4.9, 11.6, 0.6], [p[0] * 0.96, p[1] - 1.5, p[2] - 0.2], [p[0], p[1] + 5, p[2]]], [[0.8, 0.26], [0.7, 0.3], [0.5, 0.3]], { t: CINGHIA, lati: 4, su: [0, 0, 1] });
          for (let j = 0; j < SPICCHI; j++) { const a = ((j + 0.5) / SPICCHI) * Math.PI * 2, h = orlo(a); if (h[0] * s > 0) k.tubo([[p[0], p[1] + 4.6, p[2]], h], 0.12, { t: 'nero', lati: 3, linea: 0.6 }); } });
      }));
      const calotta = A.mobile(-1, { y: CAL.y - PERNO, z: CAL.z, dove: corpo, bordo: 2.6 }, (k) => { const P = [[RC, 0], [RC, 6], [RC * 0.93, 12], [RC * 0.68, 18.4], [RC * 0.36, 22], [RC * 0.08, 23]];
        const v = (i, m, r, z) => { const a = ((i + 0.5 + m / 4) / SPICCHI) * Math.PI * 2, g = Math.sin((m / 4) * Math.PI); return polare(a, P[r][0] * (1 + g * 0.05) * z, P[r][1] - (1 - z) * 6); };
        for (let i = 0; i < SPICCHI; i++) for (let r = 0; r < P.length - 1; r++) for (let m = 0; m < 4; m++) { k.facce([[v(i, m, r, 1), v(i, m + 1, r, 1), v(i, m + 1, r + 1, 1), v(i, m, r + 1, 1)]], { t: i % 2 ? 'carta/chiaro' : 'nero' }); k.facce([[v(i, m + 1, r, 0.985), v(i, m, r, 0.985), v(i, m, r + 1, 0.985), v(i, m + 1, r + 1, 0.985)]], { t: i % 2 ? 'carta/carta' : 'nero/nero', linea: 0 }); }
        for (let i = 0; i < SPICCHI; i++) for (let m = 0; m < 6; m++) { const w = (n, d) => polare(((i + 0.5 + n / 6) / SPICCHI) * Math.PI * 2, RC * (d ? 0.955 : 1 + 0.085 * Math.sin((n / 6) * Math.PI)), -0.12), f = [w(m, 0), w(m + 1, 0), w(m + 1, 1), w(m, 1)], t = i % 2 ? 'nero/nero' : 'carta/carta'; k.facce([f], { t }); k.facce([f.slice().reverse()], { t }); } });   // l'orlo a festoni, a toni scambiati
      // la testa: casco integrale, visiera a V e maschera col filtro
      const testa = A.mobile(-1, { y: 12 - PERNO, z: 0.6, dove: corpo, bordo: 2.4, s: 1.3 }, (k) => {
        const N = 14, giro = (y, w, f, b, cz) => Array.from({ length: N }, (_, i) => { const a = (i / N) * Math.PI * 2, c = Math.cos(a); return [Math.sin(a) * w, y, (c > 0 ? c * f : c * b) + (cz || 0)]; });
        k.pelle([giro(-0.4, 2.6, 2.4, 2.6), giro(0.8, 3.8, 3.7, 3.6), giro(3.2, 4.5, 4.2, 4.7), giro(5.8, 4.7, 4.3, 5.1), giro(7.8, 4.2, 3.9, 4.7), giro(9.3, 2.7, 2.5, 3.2), giro(9.9, 0.9, 0.8, 1.2)], { t: TUTA });
        const fascia = (da, a, n, f, t, o) => k.pelle(Array.from({ length: n + 1 }, (_, i) => { const g = M.lerp(da, a, i / n), [b, h, r, sp] = f(g, Math.abs(g)); return [[r, b], [r, h], [r - sp, h], [r - sp, b]].map(([R, y]) => [Math.sin(g) * R * 1.06, y, Math.cos(g) * R]); }), Object.assign({ t }, o));
        fascia(-1.35, 1.35, 10, (g, m) => [1.9 + m * 1.7, 5.9 + m * 1, 4.75, 1], 'nero');
        for (const s of [-1, 1]) fascia(s * 0.14, s * 1.2, 6, (g, m) => [2.9 + m * 1.35 - (m > 1 ? -0.5 : 0), 4 + m * 2.3 - (m > 1 ? 0.35 : 0), 5, 0.6], 'carta', { luce: 1, linea: 0.6 });
        fascia(-1.45, 1.45, 10, (g, m) => [5.5 + m * 1.1, 6.6 + m * 1.2, 5.3 - m * 0.2, 1.6], 'nero');
        k.arto([[0, 2, 3], [0, 1.7, 5], [0, 0.9, 6.4]], [[3, 1.8], [2.2, 1.7], [1.5, 1.4]], { t: 'nero', lati: 8 }); k.gruppo({ y: 0.8, z: 6.2, rx: Math.PI / 2 + 0.3 }, () => k.prisma(6, 1.3, 1, 0.8, { t: 'scuro/nero' }));
        for (const s of [-1, 1]) k.gruppo({ x: s * 2.7, y: 0.7, z: 4, ry: s * 0.6, rx: Math.PI / 2 + 0.3 }, () => { k.prisma(10, 1.5, 1.8, 2, { t: 'carta/tinta' }); k.prisma(10, 1.3, 1.3, 0.1, { y: 2, t: 'nero', linea: 0 }); for (let i = -1; i < 2; i++) k.box(0.26, 0.1, 1.9 - Math.abs(i) * 0.4, { x: i * 0.7, y: 2.1, t: 'carta', linea: 0 }); });
        k.arto([[0, 7.6, 3.9], [0, 8.8, 3], [0, 9.9, 0.4], [0, 8.8, -3.4]], [[0.7, 0.3], [0.8, 0.4], [0.8, 0.4], [0.7, 0.3]], { t: 'carta/tinta', lati: 4 }); });
      // IL MURO DELLA ZONA — lame di luce oblique ai due lati: si stringono e si riaprono, piano
      const muro = [-1, 1].map((s) => A.mobile(-1, Object.assign({ ry: AZ, bordo: 2, ombra: false }, q(0, -62)), (k) => { for (const [d, w] of s < 0 ? [[-56, 1.5], [-61, 5]] : [[57, 5], [65, 1.6]]) k.sagoma([[d - w / 2 - 66, -204], [d + w / 2 - 66, -204], [d + w / 2 + 32, 98], [d - w / 2 + 32, 98]], 0.4, { t: 'carta/carta', luce: 0.6 }); }));
      // la parabola del radar
      const b = q(-4.6, -4.4), radar = A.mobile(1, { x: b.x, y: 5.6, z: b.z, bordo: 2.2 }, (k) => k.gruppo({ rx: 1.05 }, () => { k.tornito([[0.6, -0.6], [3, 0.1], [4.6, 1.4], [5.2, 2.6]], 14, { t: 'carta/tinta' }); k.tornito([[5.2, 2.6], [4.4, 1.7], [2.8, 0.5], [0, 0]], 14, { t: 'chiaro/tinta' }); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.tubo([polare(a, 0.5, 0.3), polare(a, 2.8, 0.75), polare(a, 4.4, 1.95), polare(a, 5.3, 2.8)], 0.07, { t: 'nero', lati: 3, linea: 0 }); if (i % 3 === 0) k.tubo([polare(a, 4.4, 1.9), [0, 4.6, 0]], 0.1, { t: 'nero', lati: 3 }); } k.tubo([[0, 0, 0], [0, 4.6, 0]], [0.3, 0.16], { t: 'nero' }); k.sfera(0.6, { y: 4.8, t: 'tinta/nero', luce: 1 }); }));
      return {
        aggiorna(dt, t) {
          const a = Math.sin(t * 0.5), g = Math.sin(t * 0.5 - 0.9);
          corpo.rotation.set(-0.3 + Math.sin(t * 0.37) * 0.025, AZ + Math.sin(t * 0.21) * 0.05, -0.26 + a * 0.05, 'YXZ'); testa.rotation.set(0.12 + Math.sin(t * 0.43) * 0.05, Math.sin(t * 0.27) * 0.2 - 0.04, 0.2 - g * 0.05, 'YXZ');
          const c = A.L.camera, dietro = c ? M.clamp((-0.5 - Math.cos(c.p.az + c.mano.az - AZ)) / 0.4, 0, 1) : 0; corpo.position.y = 41.5 + dietro * dietro * (3 - 2 * dietro) * 78;   // chi gira dietro l'isola non se lo trova davanti: una raffica lo riporta su
          const s = 1 + Math.sin(t * 1.1) * 0.012; calotta.scale.set(s, 2 - s, s); calotta.rotation.x = CAL.rx; radar.rotation.y = AZ + Math.sin(t * 0.4) * 0.9;
          const m = Math.sin(t * 0.3) * 1.6; muro.forEach((w, i) => { const e = i ? -m : m, p = -62; w.position.set(e * CA + p * SA, 0, p * CA - e * SA); });
        },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
