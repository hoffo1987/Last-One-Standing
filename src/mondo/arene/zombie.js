/* Scenario «zombie»: una città tagliata a fette. Dietro, alti, l'ospedale con la croce e la scuola con l'orologio fermo;
 * a destra la torre dell'acqua che pende; al centro il commissariato nero col distintivo bianco; davanti, bassi, la piazza
 * vuota con la statua senza testa, il parcheggio con la borsa gigante e il vagone che strappa l'asfalto. L'orda preme in
 * fila sui cigli. Di notte restano la croce, l'orologio, i lampeggianti e i due riflettori della polizia.
 * 0 Ospedale · 1 Centro commerciale · 2 Metropolitana · 3 Scuola · 4 Stazione di polizia · 5 Periferia · 6 Piazza */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.arena) return;
  const AZ = 0.62, CA = Math.cos(AZ), SA = Math.sin(AZ);
  const V = (r, b) => [r * CA - b * SA, -r * SA - b * CA]; // da «destra, dietro» (come si vede dalla camera base) a x, z della lastra
  const PZ = (r, b, q) => [...V(r, b), q];
  // le sagome dell'orda: chi barcolla a braccia tese, il curvo, quello di fronte con un braccio in aria, chi striscia, l'enorme
  const ZOMBI = [[-0.42, 0], [-0.2, 0], [-0.06, 0.45], [0.04, 0.8], [0.16, 0.42], [0.12, 0], [0.36, 0], [0.3, 0.5], [0.22, 0.95], [0.3, 1.25], [0.78, 1.2], [0.92, 1.08], [0.96, 1.2], [0.8, 1.34], [0.36, 1.48], [0.5, 1.5], [0.62, 1.62], [0.56, 1.8], [0.36, 1.84], [0.24, 1.7], [0.1, 1.6], [-0.12, 1.4], [-0.22, 1], [-0.2, 0.6], [-0.3, 0.3]];
  const CURVO = [[-0.3, 0], [-0.06, 0], [0, 0.5], [0.1, 0.85], [0.2, 0.45], [0.16, 0], [0.42, 0], [0.4, 0.5], [0.34, 0.95], [0.5, 1.2], [0.62, 1], [0.66, 0.55], [0.8, 0.5], [0.84, 0.62], [0.8, 1.1], [0.7, 1.42], [0.86, 1.4], [0.98, 1.52], [0.94, 1.72], [0.74, 1.76], [0.6, 1.62], [0.4, 1.66], [0.1, 1.56], [-0.12, 1.3], [-0.2, 0.9], [-0.16, 0.5]];
  const FRONTE = [[-0.34, 0], [-0.12, 0], [-0.04, 0.7], [0.06, 0], [0.3, 0], [0.24, 0.9], [0.3, 1.3], [0.52, 1.5], [0.95, 1.95], [1, 2.12], [0.86, 2.14], [0.42, 1.72], [0.2, 1.62], [0.22, 1.74], [0.3, 1.88], [0.2, 2.06], [0, 2.08], [-0.14, 1.94], [-0.1, 1.74], [-0.2, 1.62], [-0.5, 1.5], [-0.92, 1.1], [-1, 0.86], [-0.86, 0.84], [-0.44, 1.26], [-0.3, 1.2], [-0.26, 0.8]];
  const STRISCIA = [[-1.3, 0], [-0.5, 0], [0.1, 0], [0.5, 0], [0.9, 0], [1.3, 0.05], [1.42, 0.2], [1.3, 0.3], [0.9, 0.22], [0.62, 0.34], [0.8, 0.6], [1.2, 0.95], [1.3, 1.15], [1.16, 1.18], [0.7, 0.86], [0.5, 0.62], [0.52, 0.8], [0.4, 0.95], [0.2, 0.94], [0.1, 0.78], [0.16, 0.6], [-0.1, 0.56], [-0.5, 0.4], [-0.9, 0.3], [-1.3, 0.22]];
  const ENORME = [[-0.5, 0], [-0.14, 0], [-0.06, 0.6], [0.08, 0.6], [0.16, 0], [0.52, 0], [0.46, 0.8], [0.6, 1.2], [0.74, 1], [0.86, 0.3], [1.12, 0.2], [1.2, 0.4], [1.14, 1.2], [1, 1.8], [0.6, 2.05], [0.3, 2.02], [0.28, 2.2], [0.12, 2.34], [-0.1, 2.3], [-0.18, 2.12], [-0.14, 2], [-0.6, 2], [-1, 1.7], [-1.16, 1.1], [-1.3, 0.5], [-1.16, 0.36], [-0.96, 0.46], [-0.84, 1], [-0.68, 1.25], [-0.52, 0.8]];
  const TIPI = [ZOMBI, CURVO, FRONTE, ZOMBI, STRISCIA, CURVO, ZOMBI, FRONTE];
  const MANO = [[-0.1, 0], [0.1, 0], [0.12, 0.45], [0.3, 0.7], [0.22, 0.78], [0.1, 0.62], [0.08, 0.9], [0, 0.92], [-0.02, 0.64], [-0.12, 0.86], [-0.2, 0.82], [-0.14, 0.5]];
  const CROCE = (a, e) => [[-a, 0], [a, 0], [a, e - a], [e, e - a], [e, e + a], [a, e + a], [a, 2 * e], [-a, 2 * e], [-a, e + a], [-e, e + a], [-e, e - a], [-a, e - a]];
  M.arena('zombie', {
    terra: 'chiaro/scuro', bordo: 'carta/tinta', fianco: 'scuro/nero', fianco2: 'tinta/scuro', sentiero: 'nero', ponte: 'carta/scuro', bandiere: ['carta/chiaro', 'nero'],
    cielo: { disco: [-0.17, 0.33, 0.2], disegno: 'righe' }, sole: [0.7, 0.55, 0.3], luna: [-0.55, 0.6, 0.45],
    pose: { base: { o: [0, 3.6, 0], r: 91, az: AZ, el: 0.5, fov: 30, asp: 1.34 } },
    zone: [
      { alta: 4.4, terra: 'carta/chiaro', bordo: 'carta/tinta', piazza: PZ(-3.6, -1.8, 3.2), cartello: 7, lato: 0.1 },
      { alta: -0.8, terra: 'scuro/nero', bordo: 'chiaro/tinta', piazza: PZ(2.4, -6, 3.2) },
      { alta: -2, terra: 'carta/chiaro', piazza: PZ(2.6, -4.2, 2.8) },
      { alta: 6.4, terra: 'tinta/scuro', piazza: PZ(3.2, -1.6, 3), cartello: 6 },
      { alta: 1.9, terra: 'nero', bordo: 'chiaro/tinta', segno: 'carta', piazza: PZ(0, -2.4, 2.6) },
      { alta: 3.2, terra: 'chiaro/scuro', piazza: PZ(1.4, -5.6, 2.8) },
      { alta: 0.3, terra: 'tinta/scuro', bordo: 'carta/chiaro', piazza: PZ(-1.6, -1.8, 3.4), lato: -0.25 },
    ],
    costruisci(k, A) {
      const { sin, cos, PI } = Math, lerp = M.lerp;
      const O = (r, b, o, fn) => { const [x, z] = V(r, b); return k.oggetto(Object.assign({}, o, { x, z, ry: AZ + ((o && o.ry) || 0) }), fn); }; // un oggetto rivolto alla camera base
      // una sagoma dell'orda, di taglio alla camera base: alta una volta e mezza una pedina, così si legge da lontano
      const figura = (x, y, o) => { o = o || {}; const F = o.forma || TIPI[o.n != null ? o.n % TIPI.length : Math.floor(k.rnd() * TIPI.length)], s = o.s || k.rnd.tra(1.35, 1.75);
        k.oggetto({ x, z: y, ry: AZ + (o.ry != null ? o.ry : k.rnd.tra(-0.3, 0.3)), rit: 0.9 }, () => k.sagoma(F, 0.1, { sx: (o.verso || 1) * s, sy: s * k.rnd.tra(0.94, 1.1), rz: F === STRISCIA || F === ENORME ? 0 : k.rnd.tra(-0.13, 0.13), t: o.t || 'nero', linea: 0.9 })); };
      // una fila dell'orda sul ciglio della lastra: dir = da che parte (sullo schermo: 0 destra, PI sinistra, -PI/2 davanti),
      // u0…u1 quanto è lunga di traverso; ogni figura guarda la piazza e resta fuori dai piedi delle pedine
      const fila = (z, dir, u0, u1, n, t, o) => { o = o || {}; const [px, pz, pr] = z.piazza, dr = cos(dir), db = sin(dir), rp = px * CA - pz * SA;
        for (let i = 0; i < n; i++) { const u = lerp(u0, u1, (i + 0.5) / n) + k.rnd.tra(-0.2, 0.2);
          for (let d = 20; d > 1; d -= 0.3) { const [x, y] = V(dr * d - db * u, db * d + dr * u); if (!z.dentro(x, y, 0.9)) continue;
            const e = d - (o.dentro || 0) - (i % 2) * (o.sfalsa != null ? o.sfalsa : 1.2), r = dr * e - db * u, [x2, y2] = V(r, db * e + dr * u);
            if (Math.hypot(x2 - px, y2 - pz) > pr + 1.5 && z.dentro(x2, y2, 0.5)) figura(x2, y2, { t, verso: r < rp ? 1 : -1, n: i + (o.da || 0) }); break; } } };
      const mani = (z, n, t, o) => z.semina(Object.assign({ n, passo: 1.6, margine: 0.7 }, o), (x, y, i, r) => k.oggetto({ x, z: y, ry: AZ + r.tra(-0.5, 0.5), rit: 0.95 }, () => { k.sagoma(MANO, 0.09, { s: r.tra(1.3, 1.8), sx: i % 2 ? 1 : -1, rz: r.tra(-0.3, 0.3), t: t || 'nero', linea: 0.8 }); k.chiazza(0.5, { t: t || 'nero', lati: 7 }); }));
      const auto = (o, t, t2) => k.oggetto(o, () => { k.box(1.5, 0.55, 3.3, { y: 0.26, t }); k.tronco(1.42, 2, 1.1, 1.2, 0.6, { y: 0.81, z: -0.15, t: t2 || t }); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.prisma(8, 0.36, 0.36, 0.26, { rz: PI / 2, x: a * 0.8 + 0.13, y: 0.36, z: b * 1.05, t: 'nero', linea: 0.6 }); });
      const sacchi = (cx, cz, r, a0, a1, file) => { for (let f = 0; f < file; f++) { const n = Math.round(((a1 - a0) * r) / 0.62) - f; for (let i = 0; i < n; i++) { const a = a0 + ((i + 0.5 + f * 0.5) / (n + f)) * (a1 - a0); k.roccia(0.4, { x: cx + sin(a) * r, y: 0.08 + f * 0.36, z: cz + cos(a) * r, ry: a + PI / 2, sz: 0.72, piatta: 0.55, dett: 0, t: (i + f) % 3 ? 'carta/scuro' : 'chiaro/scuro', linea: 0.8 }); } } };
      // lampione spento (di notte la città è al buio) e tenda da campo
      const palo = (r, b, h, o) => O(r, b, o, () => { k.tubo([[0, 0, 0], [0, h * 0.86, 0], [h * 0.06, h * 0.97, 0], [h * 0.24, h, 0]], h * 0.022, { t: 'nero', lati: 4 }); k.prisma(6, h * 0.075, h * 0.03, h * 0.07, { x: h * 0.24, y: h * 0.93, t: 'chiaro/scuro' }); });
      const tenda = (r, b, w, h, ry, t) => O(r, b, { ry }, () => { k.falda(w, w * 1.1, h, { t }); k.sagoma([[-w * 0.14, 0], [w * 0.14, 0], [0, h * 0.7]], 0.06, { z: w * 0.56, t: 'nero', linea: 0 }); });

      /* 0 · l'ospedale: la facciata strappata mostra i piani come un armadio aperto, sopra la croce enorme (l'unica luce della
       * notte, quassù); a terra la croce dipinta dove si radunano i vivi, le tende della quarantena, l'ambulanza di traverso */
      A.zona(0, (z) => {
        z.segni({ n: 50, t: 'chiaro', lungo: 1, verso: 0.9 });
        const [px, pz] = z.piazza; k.gruppo({ x: px, z: pz, ry: AZ + 0.2 }, () => { k.macchia([[-4.6, -1.3], [4.6, -1.3], [4.6, 1.3], [-4.6, 1.3]], { t: 'tinta', alta: 0.06 }); k.macchia([[-1.3, -4.6], [1.3, -4.6], [1.3, 4.6], [-1.3, 4.6]], { t: 'tinta', alta: 0.07 }); });
        O(1.6, 6.2, { rit: 0.35 }, () => {
          k.box(9.6, 0.3, 4.6, { t: 'nero' }); k.box(9, 10, 0.36, { z: -1.82, t: 'nero' }); k.box(0.36, 10, 4, { x: -4.32, t: 'carta/chiaro' });
          k.gruppo({ x: 4.32, ry: PI / 2 }, () => k.sagoma([[-2, 0], [2, 0], [2, 6.4], [1.5, 3.6], [1, 4.2], [0.3, 1.5], [-0.5, 2.1], [-1.2, 0.7], [-2, 1.2]], 0.36, { t: 'chiaro/scuro' }));
          [[2.5, 8.6, 0], [5, 8.6, 0], [7.5, 7.2, -0.7]].forEach(([y, w, x], i) => { k.box(w, 0.32, 3.7, { x, y, t: 'carta/chiaro' }); for (let j = 0; j < 3; j++) k.tubo([[x + w / 2 - 0.1, y + 0.1, 1.2 - j * 1.1], [x + w / 2 + 0.5, y - 0.2 - j * 0.2, 1.3 - j * 1.1], [x + w / 2 + 0.7, y - 0.9 - i * 0.2, 1.2 - j * 1.1]], 0.04, { t: 'nero', lati: 3, linea: 0.5 }); });
          k.box(6.4, 0.4, 4.3, { x: -1.5, y: 10, t: 'carta/chiaro' });
          k.sagoma([[-4.5, 0], [-0.7, 0], [0.1, 1.6], [-0.6, 2.3], [0.8, 3.9], [0, 4.7], [1.5, 6.2], [0.7, 7], [2.3, 8.6], [1.7, 10], [-4.5, 10]], 0.36, { z: 1.82, t: 'carta/chiaro' });
          for (let j = 0; j < 4; j++) for (let i = 0; i < [2, 3, 4, 5][j]; i++) if (j || i !== 1) k.box(0.62, 1.15, 0.1, { x: -3.75 + i * 1.22, y: 0.75 + j * 2.5, z: 2.03, t: 'nero', linea: 0, luce: j === 3 && i === 1 ? 1 : 0 });
          k.box(1.5, 2, 0.1, { x: -2.5, y: 0.3, z: 2.03, t: 'nero', linea: 0 }); k.tronco(3.2, 1.9, 3.2, 1.6, 0.24, { x: -2.5, y: 2.3, z: 2.9, t: 'tinta/scuro' }); k.scala(2.6, 0.3, 0.9, 2, { x: -2.5, z: 2.5, t: 'chiaro/scuro' });
          // dentro: letti, uno in bilico, il verde che cola
          [[2.6, 0.3, 0.2, 0], [1.2, 2.82, -0.4, 0], [3.1, 2.82, 0.3, 0.2], [2.4, 5.32, -0.2, 0], [3.9, 5.2, 0.9, -0.5]].forEach(([x, y, zz, rz]) => k.gruppo({ x, y, z: zz, rz }, () => { k.box(1.5, 0.3, 0.8, { y: 0.34, t: 'carta/chiaro', linea: 0.8 }); k.box(0.1, 0.9, 0.8, { x: -0.75, t: 'chiaro/scuro', linea: 0.6 }); k.box(0.08, 0.34, 0.7, { x: 0.7, t: 'chiaro/scuro', linea: 0.6 }); }));
          k.sagoma([[0, 0], [1.5, 0], [1.4, -0.9], [1.1, -0.5], [0.9, -1.9], [0.6, -0.7], [0.3, -1.3], [0.1, -0.5]], 0.06, { x: 0.6, y: 7.5, z: 1.7, t: 'tinta', linea: 0.6 }); k.sagoma([[0, 0], [1.2, 0], [1, -1.4], [0.7, -0.6], [0.4, -2.2], [0.15, -0.8]], 0.06, { x: 1.9, y: 5, z: 1.75, t: 'tinta', linea: 0.6 });
          // la croce: nera dietro, tinta davanti, storta sul suo castello
          k.gruppo({ x: -1.5, y: 10.4, rz: 0.11 }, () => { for (const a of [-1, 1]) { k.tubo([[a * 1.6, 0, 0.7], [a * 0.5, 2.2, 0]], 0.09, { t: 'nero', lati: 4 }); k.tubo([[a * 1.6, 0, -0.9], [a * 0.5, 2.2, 0]], 0.09, { t: 'nero', lati: 4 }); } k.sagoma(CROCE(1.12, 2.95), 0.5, { y: 0.9, z: -0.2, t: 'nero', linea: 1.4 }); k.sagoma(CROCE(0.85, 2.7), 0.5, { y: 1.15, z: 0.12, t: 'tinta/scuro', luce: 1, linea: 1.3 }); });
        });
        O(5.2, -0.6, { ry: 0.95, rz: 0.09 }, () => { k.box(1.8, 1.6, 3.4, { y: 0.4, z: -0.5, t: 'carta/chiaro' }); k.box(1.7, 1, 1.2, { y: 0.4, z: 1.8, t: 'carta/chiaro' }); k.box(1.72, 0.5, 0.1, { y: 0.9, z: 2.38, t: 'nero', linea: 0 }); k.box(1.86, 0.34, 3.44, { y: 1.05, z: -0.5, t: 'tinta', linea: 0 }); k.sagoma(CROCE(0.11, 0.36), 0.05, { x: -0.93, y: 1.18, z: -0.5, ry: PI / 2, t: 'carta', linea: 0 }); k.box(1.1, 0.22, 0.3, { y: 2, z: 0.6, t: 'tinta' }); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.prisma(8, 0.4, 0.4, 0.26, { rz: PI / 2, x: a * 0.86 + 0.13, y: 0.4, z: b * 1.3 + 0.3, t: 'nero', linea: 0.6 }); k.box(0.86, 1.4, 0.07, { x: -1.2, y: 0.5, z: -2.5, ry: 1.1, t: 'chiaro/scuro' }); k.box(0.86, 1.4, 0.07, { x: 1.25, y: 0.5, z: -2.6, ry: -0.7, t: 'chiaro/scuro' }); });
        // quarantena: tende, sacchi in fila, recinto bucato
        tenda(-8.8, 0.6, 2.6, 1.9, 0.5, 'chiaro/scuro'); tenda(-11.4, -1.9, 2.2, 1.6, -0.3, 'tinta/scuro');
        for (let i = 0; i < 6; i++) O(-9.6 + i * 1.02, -4.3 - i * 0.1, { ry: 0.2 + (i % 2) * 0.15 }, () => { k.tronco(0.5, 1.7, 0.36, 1.5, 0.3, { t: i === 3 ? 'tinta/scuro' : 'nero', linea: 0.8 }); });
        k.recinto([V(-13.4, 0.4), V(-9, 4.6), V(-4, 8)], { h: 1.3, buchi: 0.22, passo: 1, t: 'nero' });
        [[-5.6, 2.6], [0.8, -3.6]].forEach(([r, b], i) => O(r, b, {}, () => { k.tubo([[0, 0, 0], [0, 1.9, 0]], 0.04, { t: 'nero', lati: 3 }); k.box(0.5, 0.05, 0.05, { y: 1.9, t: 'nero', linea: 0 }); k.box(0.2, 0.34, 0.1, { x: 0.2, y: 1.5, t: i ? 'tinta' : 'chiaro', linea: 0.6 }); k.prisma(5, 0.3, 0.05, 0.08, { t: 'nero', linea: 0 }); }));
        fila(z, PI, -3, 8, 8, 'nero'); mani(z, 2, 'nero', { evita: [[...V(1.6, 6.2), 5.5]] });
      });

      /* 1 · il centro commerciale: parcheggio nero a strisce, il blocco bianco dei negozi e sopra la borsa gigante (in vivo),
       * bianca contro il fianco scuro; scale mobili che salgono al tetto, carrelli in fuga, l'auto che brucia sul ciglio */
      A.zona(1, (z) => {
        for (let i = 0; i < 9; i++) { const [x, y] = V(-5 + i * 1.9, -1.6 - (i % 2) * 0.1); if (z.dentro(x, y, 0.8)) k.nastro([[x, y], V(-5.5 + i * 1.9, -4.4)], 0.16, { t: 'carta' }); }
        for (let i = 0; i < 7; i++) { const [x, y] = V(-1 + i * 1.9, -9.2); if (z.dentro(x, y, 0.6) && z.dentro(...V(-1.5 + i * 1.9, -11.6), 0.3)) k.nastro([[x, y], V(-1.5 + i * 1.9, -11.6)], 0.16, { t: 'carta' }); }
        z.segni({ n: 20, t: 'nero', lungo: 1.2, largo: 0.07 });
        O(1.2, 2.2, { rit: 0.4 }, () => {
          k.box(9, 3.3, 3.6, { t: 'carta/chiaro' }); k.box(9.5, 0.4, 4.1, { y: 3.3, t: 'tinta/scuro' }); k.box(9.2, 0.5, 0.2, { y: 2.1, z: 1.85, t: 'nero', linea: 0 });
          k.box(3.4, 1.9, 0.1, { x: 1.6, z: 1.84, t: 'nero', linea: 0 }); [-0.02, 1.1, 2.2, 3.3].forEach((x, i) => k.box(0.1, 1.9, 0.14, { x, z: 1.86, t: 'carta', linea: 0 })); k.sagoma([[-0.5, 0], [0.4, 0], [0.9, 0.9], [0.2, 1.3], [0.5, 1.9], [-0.5, 1.9]], 0.05, { x: 0.5, z: 1.92, t: 'carta', linea: 0.6 });
          for (let i = 0; i < 3; i++) k.box(0.9, 1.1, 0.1, { x: -3.7 + i * 1.25, y: 0.6, z: 1.84, t: 'nero', linea: 0 });
          k.gruppo({ x: -2.6, y: 3.7, z: -0.4 }, () => { k.box(1.6, 0.8, 1.4, { t: 'chiaro/scuro' }); k.prisma(8, 0.45, 0.45, 0.5, { x: 1.6, t: 'nero' }); }); k.box(5.6, 0.3, 2.6, { x: 2.3, y: 3.7, t: 'nero' });
          // le scale mobili: due rampe affiancate dal piazzale al tetto
          k.gruppo({ x: -6.6, z: 0.7, ry: PI / 2 }, () => { for (const a of [-1, 1]) { k.cuneo(1, 3.5, 4.6, { x: a * 0.62, t: a < 0 ? 'chiaro/scuro' : 'tinta/scuro' }); k.gruppo({ x: a * 0.62, rx: -0.65 }, () => { for (const s of [-1, 1]) k.box(0.1, 0.5, 5.9, { x: s * 0.5, y: 1.36, z: 0.3, t: 'nero', linea: 0.7 }); for (let j = 0; j < 9; j++) k.box(0.84, 0.05, 0.1, { y: 1.42, z: -2.2 + j * 0.6, t: 'nero', linea: 0 }); }); } });
        });
        // auto: una chiara nel parcheggio, una ribaltata, una che brucia sul ciglio con un filo di fumo che va via di lato
        auto({ x: V(-3.6, -4.2)[0], z: V(-3.6, -4.2)[1], ry: AZ - 0.2 }, 'carta/chiaro', 'chiaro/scuro');
        O(7.2, -8.4, { ry: 1.2 }, () => k.gruppo({ y: 1.42, rz: PI }, () => auto({}, 'chiaro/scuro', 'chiaro/scuro')));
        const [fr, fb] = [[11.6, -4.6], [10.4, -5], [9.4, -5]].find((p) => z.dentro(...V(...p), 1.4)) || [9.4, -5];
        auto({ x: V(fr, fb)[0], z: V(fr, fb)[1], ry: AZ + 0.5 }, 'nero', 'nero');
        O(fr, fb, { vento: 0.4, rit: 0.8 }, () => { k.tubo([[0, 0.9, 0], [0.3, 2.2, 0], [0, 3.6, 0], [0.9, 5, 0], [1.2, 6.6, 0], [2.6, 7.8, 0], [3.6, 9.2, 0]], [0.2, 0.4, 0.34, 0.6, 0.5, 0.8, 0.08], { lati: 5, t: 'nero', linea: 0.8 }); k.cono(0.5, 1.3, { y: 0.9, lati: 5, t: 'tinta/chiaro', luce: 1 }); k.cono(0.3, 0.9, { x: 0.4, y: 0.9, z: 0.3, lati: 4, t: 'carta/tinta', luce: 1 }); });
        // carrelli: una fila rovesciata, gli altri sparsi
        const carrello = (o) => k.oggetto(o, () => { k.tronco(0.5, 0.8, 0.62, 1, 0.5, { y: 0.34, t: 'carta/chiaro', linea: 0.9 }); k.box(0.56, 0.06, 0.94, { y: 0.26, t: 'nero', linea: 0 }); k.tubo([[-0.3, 0.84, -0.5], [-0.3, 1.1, -0.72], [0.3, 1.1, -0.72], [0.3, 0.84, -0.5]], 0.035, { t: 'nero', lati: 3, linea: 0.5 }); for (const a of [-1, 1]) k.box(0.08, 0.26, 0.08, { x: a * 0.22, z: 0.3, t: 'nero', linea: 0 }); });
        for (let i = 0; i < 5; i++) { const [x, y] = V(-2.6 + i * 0.42, 0.1 - i * 0.5); carrello({ x, z: y, ry: AZ + 0.7, rz: i > 2 ? 1.5 : 0, y: i > 2 ? 0.3 : 0 }); }
        z.semina({ n: 4, passo: 1.8, margine: 0.8, evita: [[...V(1.2, 2.2), 5.6], [...V(8, -0.2), 1.6]] }, (x, y, i, r) => carrello({ x, z: y, ry: r() * 6, rz: i % 3 === 0 ? 1.5 : 0, y: i % 3 === 0 ? 0.3 : 0 }));
        palo(-5.6, -0.6, 4.6, {}); palo(11.2, -2.4, 4.6, { ry: 2.6, rz: 0.2 });
        fila(z, 0, -9, 0, 6, 'carta/chiaro'); fila(z, PI, -9, -3, 4, 'carta/chiaro', { da: 3 }); mani(z, 2, 'carta', { evita: [[...V(1.2, 2.2), 5.5]] });
      });

      /* 2 · la metropolitana: il vagone, enorme e storto, sfonda il pavimento coi fari accesi e lo strappa fino al ciglio;
       * lastre divelte, binari piegati, la bocca della scala con l'insegna; sul bianco l'orda in fila e il gigante */
      A.zona(2, (z) => {
        z.segni({ n: 40, t: 'chiaro', lungo: 1.3, verso: -0.6 }); z.segni({ n: 12, t: 'nero', lungo: 0.7, largo: 0.06 });
        // lo strappo: una crepa nera a zig zag dal buco al ciglio, con le lastre alzate ai lati
        const crepa = [[-3.6, -0.6], [-2.2, -1.9], [-3.6, -3], [-2, -4.1], [-3.2, -5.2], [-1.8, -6.3], [-2.8, -7.4], [-1.8, -8.6], [-2.4, -9.8]].filter((p) => z.dentro(...V(...p), 0.15));
        if (crepa.length > 1) { k.nastro(crepa.map((p) => V(...p)), crepa.map((p, i) => Math.max(0.3, 2.1 - i * 0.34)), { t: 'nero', alta: 0.07 }); crepa.slice(1, 5).forEach(([r, b], i) => O(r + (i % 2 ? 1.7 : -1.7), b + 0.3, { ry: i * 1.3 }, () => k.cuneo(1.4, 0.4 + (i % 3) * 0.25, 1.1, { t: i % 2 ? 'carta/chiaro' : 'chiaro/scuro' }))); }
        O(-4.6, 1.2, { rit: 0.3 }, () => {
          k.chiazza(3.8, { t: 'nero', lunga: 1.5, lati: 13 });
          k.gruppo({ x: 0, y: 0.4, ry: PI / 2 - 0.5, rx: -0.64, rz: 0.18, s: 1.12 }, () => k.gruppo({ z: 1.3 }, () => {
            k.box(2.3, 2.5, 11.4, { t: 'carta/chiaro', linea: 1.4 }); k.box(2.36, 0.5, 11.44, { y: 0.5, t: 'tinta/scuro', linea: 0 }); k.box(2.1, 0.3, 11, { y: 2.5, t: 'chiaro/scuro' }); k.box(2.2, 0.5, 9.6, { y: -0.5, t: 'nero' });
            for (let i = 0; i < 6; i++) for (const a of [-1, 1]) k.box(0.1, 0.95, 1.05, { x: a * 1.14, y: 1.25, z: -3.2 + i * 1.45, t: 'nero', linea: 0 });
            for (const a of [-1, 1]) k.box(0.08, 1.7, 0.9, { x: a * 1.15, y: 0.4, z: 2.1, t: 'tinta', linea: 0.6 });
            // il muso: parabrezza nero, la fascia della linea, i due fari accesi
            k.box(1.9, 1, 0.1, { y: 1.3, z: 5.7, t: 'nero', linea: 0 }); k.box(1.5, 0.26, 0.12, { y: 2.06, z: 5.72, t: 'tinta', linea: 0, luce: 1 }); for (const a of [-1, 1]) { k.prisma(8, 0.54, 0.54, 0.16, { rx: PI / 2, x: a * 0.62, y: 0.62, z: 5.7, t: 'nero', linea: 0 }); k.prisma(8, 0.42, 0.42, 0.16, { rx: PI / 2, x: a * 0.62, y: 0.62, z: 5.78, t: 'carta', linea: 0, luce: 1 }); }
            for (const zz of [3.6, 1.4]) k.box(2.5, 0.7, 1.5, { y: -1, z: zz, t: 'nero' });
          }));
          // il pavimento divelto attorno al buco
          [[-2.8, 1.6, 0.5, 0.7], [-0.5, 2.3, 0.1, 0.5], [2, 1.8, -0.6, 0.8], [3.4, 0, -1.4, 0.55], [1.4, -2, 2.8, 0.6], [-1.2, -2.3, 3.4, 0.45], [-3.5, -0.7, 1.7, 0.6]].forEach(([x, zz, ry, h], i) => k.gruppo({ x, z: -zz, ry }, () => k.cuneo(1.9, 1.5 * h + 0.3, 1.7, { t: i % 3 ? 'carta/chiaro' : 'chiaro/scuro' })));
          for (const a of [-0.5, 0.5]) k.tubo([[-3.4, 0.1, a - 2.3], [-1, 0.4, a - 2.5], [1, 1.6, a - 2.7], [1.9, 3.2, a - 3], [1.6, 4.2, a - 3.3]], 0.07, { t: 'nero', lati: 4 });
        });
        // la bocca della scala: gradini che scendono nel nero, ringhiere, l'arco con l'insegna
        O(6, 2.3, { ry: -0.25 }, () => { k.macchia([[-1.3, -1.9], [1.3, -1.9], [1.3, 2.4], [-1.3, 2.4]], { t: 'nero', alta: 0.06 }); for (let i = 0; i < 5; i++) k.macchia([[-1.2, 2.2 - i * 0.72], [1.2, 2.2 - i * 0.72], [1.2, 1.9 - i * 0.72 + i * 0.05], [-1.2, 1.9 - i * 0.72 + i * 0.05]], { t: i < 2 ? 'carta' : i < 4 ? 'chiaro' : 'scuro', alta: 0.09 }); for (const a of [-1, 1]) { k.box(0.16, 1, 4.4, { x: a * 1.42, z: 0.2, t: 'chiaro/scuro' }); k.box(0.26, 0.12, 4.5, { x: a * 1.42, y: 1, z: 0.2, t: 'nero' }); } k.box(3, 1, 0.16, { z: -2, t: 'chiaro/scuro' }); k.arco(2.9, 3.5, 0.3, { z: 2.4, prof: 0.3, t: 'nero' }); k.box(3.6, 0.9, 0.2, { y: 3.4, z: 2.4, t: 'tinta/scuro' }); });
        // colonne piastrellate
        [[-10.4, 1.6, 3.4], [8, -6.4, 2.1]].forEach(([r, b, h]) => O(r, b, {}, () => { k.box(0.8, h, 0.8, { t: 'carta/chiaro' }); for (let j = 0; j * 0.7 < h - 0.4; j++) k.box(0.84, 0.1, 0.84, { y: 0.4 + j * 0.7, t: 'tinta', linea: 0 }); k.prisma(4, 0.5, 0.2, 0.3, { y: h, fase: PI / 4, t: 'nero' }); }));
        fila(z, PI, -8, -2, 3, 'nero', { da: 1 }); fila(z, -PI / 2, -11, -4.5, 4, 'nero', { sfalsa: 0.9 });
        const g = [[-10.2, -3.4], [-9.2, -3.4], [-8.4, -3], [-8, -4.4]].find((p) => z.dentro(...V(...p), 1.6)); if (g) figura(...V(...g), { forma: ENORME, s: 2.35, ry: 0.1, verso: 1 });
        mani(z, 2, 'nero', { evita: [[...V(-4.6, 1.2), 5.4]] });
      });

      /* 3 · la scuola: la torre dell'orologio, ferma e storta, col tetto troppo grande (il quadrante è la luna della scuola);
       * lo scuolabus sul fianco, il canestro, i banchi ammucchiati a barricata */
      A.zona(3, (z) => {
        z.segni({ n: 40, t: 'scuro', lungo: 0.9, verso: 0.3 });
        const [px, pz] = z.piazza; k.gruppo({ x: px, z: pz, ry: AZ }, () => { k.corona(3.3, 3.5, 0, PI * 2, { t: 'carta' }); k.nastro([[-6, 0], [6, 0]], 0.16, { t: 'carta' }); k.corona(1, 1.16, 0, PI * 2, { t: 'carta' }); });
        O(-2.4, 5.6, { rit: 0.35 }, () => {
          k.box(10.4, 3.4, 3.2, { t: 'carta/chiaro' }); k.box(10.9, 0.34, 3.7, { y: 3.4, t: 'nero' });
          for (let i = 0; i < 6; i++) if (i !== 3) for (let j = 0; j < 2; j++) k.box(0.9, 0.95, 0.1, { x: -4.3 + i * 1.5, y: 0.5 + j * 1.45, z: 1.62, t: 'nero', linea: 0 });
          for (let i = 0; i < 4; i++) k.box(1.5, 0.14, 0.14, { x: -4.3 + (i % 2) * 1.5, y: 0.8 + (i >> 1) * 0.5, z: 1.7, rz: i % 2 ? 0.3 : -0.25, t: 'chiaro/scuro', linea: 0.6 });
          // l'ala destra è crollata
          k.gruppo({ x: 6.7 }, () => { k.sagoma([[-1.5, 0], [1.9, 0], [1.2, 1.1], [0.5, 0.8], [-0.2, 2.3], [-0.8, 1.9], [-1.5, 3.4]], 3, { t: 'chiaro/scuro' }); k.roccia(0.9, { x: 1.2, z: 1.6, t: 'carta/chiaro', dett: 0 }); k.roccia(0.6, { x: 2.3, z: 0.6, t: 'chiaro/scuro', dett: 0 }); });
          k.gruppo({ x: 0.2, z: 0.4, rz: -0.075 }, () => {
            k.tronco(3, 3, 2.5, 2.5, 9.2, { t: 'carta/chiaro', linea: 1.3 }); k.box(3.3, 0.4, 3.3, { y: 5.6, t: 'tinta/scuro' }); k.box(3, 0.5, 3, { y: 9.2, t: 'nero' });
            k.prisma(4, 2.7, 0, 5, { y: 9.7, fase: PI / 4, t: 'nero', linea: 1.3 }); k.tubo([[0, 14.6, 0], [0.2, 16, 0]], 0.05, { t: 'nero', lati: 3 }); k.sagoma([[0, 0], [0.9, -0.2], [0.3, -0.4], [0.8, -0.7], [0, -0.6]], 0.05, { x: 0.2, y: 16, t: 'tinta', vento: 1.4 });
            for (const [ry, zz] of [[0, 1.3], [PI / 2, 1.3]]) k.gruppo({ ry }, () => { k.prisma(12, 1.26, 1.26, 0.14, { rx: PI / 2, y: 7.5, z: zz + 0.02, t: 'nero', linea: 0 }); k.prisma(12, 1.04, 1.04, 0.1, { rx: PI / 2, y: 7.5, z: zz + 0.14, t: 'carta', linea: 0, luce: 1 }); k.box(0.13, 0.82, 0.06, { y: 7.5, z: zz + 0.27, rz: 0.5, t: 'nero', linea: 0 }); k.box(0.13, 0.58, 0.06, { y: 7.5, z: zz + 0.27, rz: -1.9, t: 'nero', linea: 0 }); for (let i = 0; i < 12; i++) k.box(0.07, 0.16, 0.05, { x: sin(i * PI / 6) * 0.86, y: 7.5 + cos(i * PI / 6) * 0.86 - 0.08, z: zz + 0.26, t: 'nero', linea: 0 }); });
            k.box(1.3, 2.2, 0.1, { y: 0.4, z: 1.52, t: 'nero', linea: 0 }); k.sagoma([[-1.1, 0], [1.1, 0], [0, 0.9]], 0.3, { y: 2.7, z: 1.6, t: 'tinta/scuro' }); k.box(0.8, 1.1, 0.1, { y: 3.9, z: 1.42, t: 'nero', linea: 0 });
          });
          k.scala(2.4, 0.4, 1.2, 3, { x: 0.2, z: 2.5, t: 'chiaro/scuro' });
        });
        // lo scuolabus sul fianco: le ruote in aria verso chi guarda
        O(-3.2, 0.3, { ry: 0.5, rit: 0.6 }, () => { k.box(2.2, 1.9, 6.2, { t: 'carta/chiaro', linea: 1.3 }); k.box(2.24, 0.34, 6.24, { y: 0.5, t: 'nero', linea: 0 }); k.box(1.2, 1.5, 0.9, { x: 0.3, y: 0, z: 3.5, t: 'carta/chiaro' }); for (let i = 0; i < 5; i++) k.box(0.9, 0.06, 0.84, { x: -0.3, y: 1.9, z: -2.3 + i * 1.12, t: 'nero', linea: 0 }); for (const [y, zz] of [[0.45, -1.9], [1.45, -1.9], [0.45, 2], [1.45, 2]]) k.prisma(8, 0.44, 0.44, 0.3, { rz: -PI / 2, x: 1.1, y, z: zz, t: 'nero', linea: 0.7 }); k.box(0.1, 1.7, 5.4, { x: 1.12, y: 0.1, t: 'chiaro/scuro', linea: 0 }); k.sagoma([[0, 0], [0.9, 0], [1.1, 0.5], [0.4, 0.74], [0, 0.6]], 0.06, { x: -1.4, y: 0.02, z: 2.2, ry: 0.4, t: 'nero', linea: 0.6 }); });
        // il canestro, l'asta con lo straccio, i banchi a barricata
        O(8.2, 0.6, { ry: -0.5 }, () => { k.tubo([[0, 0, 0], [0, 3.1, 0], [0.5, 3.6, 0]], 0.08, { t: 'nero', lati: 4 }); k.box(0.1, 1.2, 1.8, { x: 0.56, y: 3.1, rz: 0.12, t: 'carta/chiaro' }); k.anello(0.36, 0.04, { x: 1, y: 3.3, rx: PI / 2, t: 'nero', lati: 3, giri: 8 }); });
        k.bandiera(5.4, { x: V(-7, 2.2)[0], z: V(-7, 2.2)[1], ry: AZ, t: 'nero' });
        z.semina({ n: 7, da: 3.5, r: 5.6, x: px, z: pz, passo: 0.9, margine: 0.6, arco: [AZ - 1.2, AZ + 1.2] }, (x, y, i, r) => k.oggetto({ x, z: y, ry: r() * 6, rz: i % 3 ? 0 : 1.2, y: i % 3 ? 0 : 0.3 }, () => { k.box(0.9, 0.08, 0.6, { y: 0.62, t: 'carta/chiaro', linea: 0.8 }); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.box(0.06, 0.62, 0.06, { x: a * 0.38, z: b * 0.24, t: 'nero', linea: 0 }); }));
        fila(z, 0, -5, 3, 6, 'nero', { da: 2 }); fila(z, PI, -6, -1, 4, 'nero'); mani(z, 2, 'nero', { evita: [[...V(-2.4, 5.6), 6]] });
      });

      /* 4 · la stazione di polizia: l'ultima trincea. Un blocco nero con la fascia a scacchi e sopra il distintivo bianco;
       * sacchi di sabbia in arco, due volanti di traverso, sul tetto i due riflettori (i fasci e i lampeggianti sono in vivo) */
      A.zona(4, (z) => {
        z.segni({ n: 18, t: 'scuro', lungo: 1, largo: 0.08 });
        O(-0.3, 3.4, { rit: 0.4 }, () => {
          k.box(7.2, 3.9, 3, { t: 'nero' }); k.box(7.6, 0.18, 3.4, { y: 3.9, t: 'carta', linea: 0 }); k.box(7.5, 0.4, 3.3, { y: 4.08, t: 'scuro/nero' });
          for (let i = 0; i < 12; i++) if (i < 5 || i > 6) k.box(0.3, 0.3, 0.06, { x: -3.3 + i * 0.6, y: 3.1 + (i % 2) * 0.3, z: 1.52, t: 'carta', linea: 0 });
          k.box(1.6, 2.3, 0.1, { z: 1.5, t: 'scuro', linea: 0 }); for (let i = 0; i < 3; i++) k.box(2.1, 0.22, 0.12, { y: 0.6 + i * 0.6, z: 1.58, rz: [0.2, -0.15, 0.3][i], t: 'carta/chiaro', linea: 0.7 });
          for (const a of [-1, 1]) { k.box(1.4, 1.2, 0.1, { x: a * 2.45, y: 1.3, z: 1.5, t: 'scuro', linea: 0, luce: a > 0 ? 1 : 0 }); for (let i = 0; i < 4; i++) k.box(0.08, 1.3, 0.1, { x: a * 2.45 - 0.48 + i * 0.32, y: 1.25, z: 1.56, t: 'carta', linea: 0 }); }
          k.traliccio(5.4, { x: 2.9, y: 4.48, z: -0.7, w: 0.5, t: 'carta' });
          // il distintivo: scudo bianco bordato di nero, la stella nera
          k.gruppo({ x: -0.9, y: 4.48, z: 0.2, rz: 0.06, s: 1.34 }, () => { k.sagoma([[-1.7, 3.6], [0, 4.2], [1.7, 3.6], [1.55, 1.5], [0, 0], [-1.55, 1.5]], 0.3, { z: -0.12, t: 'nero', linea: 1.5 }); k.sagoma([[-1.4, 3.3], [0, 3.8], [1.4, 3.3], [1.28, 1.6], [0, 0.4], [-1.28, 1.6]], 0.3, { z: 0.1, t: 'carta/chiaro', luce: 0.55, linea: 0.8 }); k.sagoma(Array.from({ length: 10 }, (_, i) => [sin(i * PI / 5) * (i % 2 ? 0.42 : 1.05), 2.2 + cos(i * PI / 5) * (i % 2 ? 0.42 : 1.05)]), 0.1, { z: 0.3, t: 'nero', linea: 0 }); });
          // i due riflettori sul tetto
          for (const a of [-1, 1]) k.gruppo({ x: a * 3.1, y: 4.48, z: 0.6 }, () => { k.box(0.5, 0.5, 0.5, { t: 'scuro/nero' }); k.prisma(8, 0.36, 0.56, 0.7, { y: 0.45, rz: a * -0.4, t: 'nero' }); k.prisma(8, 0.46, 0.46, 0.08, { x: a * 0.27, y: 1.1, rz: a * -0.4, t: 'carta', linea: 0, luce: 1 }); });
        });
        const [px, pz] = z.piazza; k.gruppo({ x: px, z: pz, ry: AZ }, () => { sacchi(0, 0, 3.9, -1.25, -0.42, 2); sacchi(0, 0, 3.9, 0.42, 1.25, 2); sacchi(0, 0, 4, 1.9, 2.6, 2); sacchi(0, 0, 4, -2.6, -1.9, 2); });
        const volante = (r, b, ry) => O(r, b, { ry }, () => { auto({}, 'carta/chiaro', 'nero'); k.box(1.56, 0.3, 1.2, { y: 0.4, z: 1.1, t: 'nero', linea: 0 }); k.box(1.56, 0.3, 1, { y: 0.4, z: -1.2, t: 'nero', linea: 0 }); k.box(1, 0.1, 0.3, { y: 1.42, z: -0.15, t: 'nero' }); });
        volante(-4.4, -0.6, 1.1); volante(4.2, 0.4, -0.75);
        for (const [r, b] of [[3.6, -3.4], [4.4, -2.6]]) O(r, b, { ry: 0.8 }, () => { k.sagoma([[-0.8, 0], [-0.6, 0], [0, 0.8], [0.6, 0], [0.8, 0], [0.1, 1], [-0.1, 1]], 0.1, { t: 'carta/chiaro' }); k.box(1.9, 0.3, 0.12, { y: 0.6, t: 'tinta', linea: 0.7 }); });
        fila(z, PI, -5, 1, 4, 'carta/chiaro', { da: 2, sfalsa: 0.8 }); fila(z, 0, -4.5, 0, 3, 'carta/chiaro', { sfalsa: 0.8 });
      });

      /* 5 · la periferia: villette tutte uguali e tutte storte (una sola finestra accesa), steccati bianchi, e sopra la torre
       * dell'acqua che pende come se dovesse cadere sul vialetto */
      A.zona(5, (z) => {
        z.segni({ n: 46, t: 'scuro', lungo: 0.6, largo: 0.07 });
        k.nastro([V(3.6, -12.2), V(1.6, -7), V(0.2, -1), V(1.2, 4.6), V(0.4, 8)], 2.2, { t: 'nero', alta: 0.05 }); const via = [[3.6, -12.6], [1.6, -7], [0.2, -1], [1.2, 4.6], [0.4, 8]]; for (let i = 0; i < 4; i++) for (const q of [0.2, 0.5, 0.8]) { const a = via[i], b = via[i + 1], p = (e) => V(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e); k.nastro([p(q), p(q + 0.13)], 0.14, { t: 'carta', alta: 0.08 }); }
        O(3.8, 9.2, { rit: 0.3 }, () => k.gruppo({ rz: -0.2, rx: 0.06 }, () => {
          for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.tubo([[a * 2, 0, b * 2], [a * 1.3, 6.9, b * 1.3]], 0.16, { t: 'nero', lati: 4 });
          for (let i = 0; i < 3; i++) for (let l = 0; l < 4; l++) k.gruppo({ ry: (l * PI) / 2 }, () => { const p = 2 - i * 0.24, q = 2 - (i + 1) * 0.24, y = i * 2.3; k.tubo([[-p, y, p], [q, y + 2.3, q]], 0.06, { t: 'nero', lati: 3, linea: 0.6 }); k.tubo([[p, y, p], [-q, y + 2.3, q]], 0.06, { t: 'nero', lati: 3, linea: 0.6 }); });
          k.tubo([[0, 0, 0], [0, 7, 0]], 0.26, { t: 'nero', lati: 5 });
          k.tornito([[0.02, 6.4], [1.7, 6.8], [2.9, 7.9], [3.1, 10], [2.6, 11.2]], 10, { t: 'carta/chiaro', linea: 1.4 }); k.tornito([[2.95, 8.5], [3.14, 8.6], [3.2, 9.3], [3.1, 9.4]], 10, { t: 'tinta/scuro', linea: 0 }); k.tornito([[2.8, 11.2], [1.7, 12.2], [0.02, 12.8]], 10, { t: 'nero' }); k.tubo([[0, 12.7, 0], [0, 13.8, 0]], 0.05, { t: 'nero', lati: 3 });
          k.sagoma([[0, 0], [1.3, 0], [1.2, -1.2], [0.9, -0.6], [0.7, -2.6], [0.4, -0.9], [0.2, -1.6]], 0.06, { x: -0.6, y: 7.2, z: 2.55, t: 'tinta', linea: 0.6 });
        }));
        const villa = (r, b, ry, rz, accesa) => { const [x, y] = V(r, b); if (!z.dentro(x, y, 1.3)) return; k.oggetto({ x, z: y, ry: AZ + ry, rz }, () => { k.box(2.3, 1.7, 2, { t: 'carta/chiaro' }); k.falda(2.8, 2.32, 2.1, { y: 1.7, t: 'nero' }); k.box(0.46, 1.05, 0.1, { z: 1, t: 'nero', linea: 0 }); for (const a of [-1, 1]) { k.box(0.42, 0.52, 0.1, { x: a * 0.74, y: 0.78, z: 1, t: 'nero', linea: 0, luce: accesa && a > 0 ? 1 : 0 }); k.box(0.1, 0.52, 0.7, { x: a * 1.15, y: 0.72, t: 'nero', linea: 0 }); } k.box(0.24, 0.8, 0.24, { x: 0.6, y: 2.2, z: -0.4, t: 'nero' }); }); };
        villa(-3.4, 4.4, 0.5, 0.1); villa(-3.6, 0, 0.6, -0.12, true); villa(-3, -4.4, 0.5, 0.08); villa(5.6, 3.6, -0.6, -0.1); villa(5.9, -0.8, -0.6, 0.13); villa(6.4, -5.4, -0.5, -0.07);
        [[[-5.2, 6], [-1.6, 6.2], [-1.6, 2.2]], [[-1.7, 1.8], [-1.8, -2.2]], [[-1.6, -2.8], [-1.2, -6.6], [-4, -5.6]], [[3.4, 5.6], [3.6, 1.6]], [[3.8, 1], [4, -3]], [[4.2, -3.6], [4.6, -7.4]]].forEach((l) => k.recinto(l.map((p) => V(...p)), { h: 0.72, passo: 0.62, buchi: 0.18, t: 'carta' }));
        O(1.4, 1.8, { ry: 0.3 }, () => auto({}, 'nero', 'nero')); [[-1, -3.4], [2.9, -1.8], [-0.9, 5.2]].forEach(([r, b], i) => O(r, b, { rz: i === 1 ? 1.4 : 0, y: i === 1 ? 0.3 : 0 }, () => k.barile(0.3, { t: i ? 'tinta/scuro' : 'nero' })));
        fila(z, 0, -9, 1, 7, 'nero', { da: 4 }); mani(z, 2, 'nero', { evita: [[...V(3.8, 9.2), 3]] });
      });

      /* 6 · la piazza: vuota. Solo il selciato a cerchi, la statua del fondatore senza testa (cappotto lungo, la fiaccola
       * alzata, il libro contro il petto) e la testa a terra, coi baffi, che guarda chi arriva; l'orda entra in fila da sinistra */
      A.zona(6, (z) => {
        const [px, pz] = z.piazza; k.gruppo({ x: px, z: pz }, () => { k.corona(4.3, 4.7, 0, PI * 2, { t: 'carta' }); k.corona(6.4, 6.6, AZ + 1.9, AZ + 4.4, { t: 'chiaro' }); for (let i = 0; i < 12; i++) k.gruppo({ ry: (i * PI) / 6 }, () => k.macchia([[-0.08, 4.9], [0.08, 4.9], [0.2, 6.2], [-0.2, 6.2]], { t: 'chiaro' })); });
        z.segni({ n: 26, t: 'nero', lungo: 0.7, largo: 0.06 });
        O(-8.8, 2.8, { rit: 0.3 }, () => { const S = 'carta/chiaro', S2 = 'chiaro/scuro';
          k.box(4.2, 0.5, 3.6, { t: 'nero' }); k.tronco(3.4, 2.8, 2.8, 2.3, 2.4, { y: 0.5, t: S, linea: 1.3 }); k.box(3.2, 0.34, 2.7, { y: 2.9, t: S2 }); k.box(1.7, 0.8, 0.08, { y: 1.3, z: 1.3, rx: -0.1, t: 'nero', linea: 0 });
          k.gruppo({ y: 3.24, rz: -0.03 }, () => {
            for (const a of [-1, 1]) k.box(0.7, 0.5, 1.1, { x: a * 0.5, z: 0.2, t: 'nero' }); // le scarpe
            k.sagoma([[-1.25, 3.3], [1.25, 3.3], [1.7, 1.2], [2.5, 0.2], [1.3, 0.6], [0.4, 0.2], [-0.7, 0.6], [-1.7, 0.2]], 0.14, { y: 0.3, z: -0.72, t: 'tinta/scuro' }); // la falda del cappotto presa dal vento
            k.tronco(2.5, 1.6, 1.7, 1.15, 3.1, { y: 0.3, t: S, linea: 1.3 }); k.sagoma([[-0.17, 0], [0.17, 0], [0.03, 2.9]], 0.06, { y: 0.3, z: 0.82, rx: -0.07, t: 'nero', linea: 0 }); // il cappotto lungo, lo spacco
            k.box(1.8, 0.24, 1.25, { y: 3.3, t: 'nero', linea: 0 }); k.tronco(1.7, 1.15, 2.5, 1.3, 2, { y: 3.5, t: S, linea: 1.3 }); // la cintura, il busto
            for (const a of [-1, 1]) k.sagoma([[0, 0], [a * 0.8, 1.8], [a * 0.12, 1.8]], 0.07, { y: 3.66, z: 0.66, t: S2, linea: 0.7 }); // i baveri
            k.tronco(2.6, 1.35, 1.3, 0.9, 0.5, { y: 5.5, t: S2 }); k.prisma(6, 0.42, 0.36, 0.4, { y: 6, t: S }); k.sagoma([[-0.38, 0], [0.38, 0], [0.42, 0.3], [0.2, 0.12], [0.06, 0.5], [-0.14, 0.18], [-0.36, 0.42]], 0.55, { y: 6.4, t: 'nero', linea: 0.8 }); // le spalle, il collo spezzato
            k.tubo([[1.1, 5.5, 0], [2.3, 6.4, 0.2], [2.6, 8.1, 0.3]], [0.5, 0.42, 0.34], { t: S, lati: 4 }); // il braccio alzato…
            k.tronco(0.3, 0.3, 0.6, 0.6, 1.2, { x: 2.6, y: 7.9, z: 0.3, t: 'nero' }); k.tronco(0.9, 0.9, 1.3, 1.3, 0.4, { x: 2.6, y: 9.1, z: 0.3, t: S2 }); k.sagoma([[-0.55, 0], [0.55, 0], [0.7, 0.9], [0.36, 0.6], [0.3, 1.7], [0, 1], [-0.2, 2.3], [-0.42, 0.9], [-0.7, 1.2]], 0.3, { x: 2.6, y: 9.5, z: 0.3, t: 'tinta/scuro', linea: 1 }); // …con la fiaccola di pietra
            k.tubo([[-1.1, 5.5, 0], [-1.8, 4.2, 0.4], [-0.7, 3.9, 0.95]], [0.5, 0.42, 0.34], { t: S, lati: 4 }); k.gruppo({ x: -0.3, y: 3.5, z: 0.98, rz: 0.22 }, () => { k.box(1.2, 1.5, 0.36, { t: 'tinta/scuro' }); k.box(0.16, 1.5, 0.4, { x: -0.54, t: 'nero', linea: 0 }); }); // il braccio piegato, il libro contro il petto
          });
        });
        // la testa: grande come un'auto, mezza affondata e piegata su una guancia; sopracciglia, naso, baffi: una faccia
        O(-6.8, -5, { ry: 0.2, rit: 0.5 }, () => k.gruppo({ y: -0.35, rz: 0.42, rx: -0.16, s: 1.25 }, () => { const S = 'carta/chiaro';
          k.tronco(1.9, 2.1, 2.5, 2.5, 1.7, { t: S, linea: 1.3 }); k.tronco(2.5, 2.5, 2.2, 2.2, 1.5, { y: 1.7, t: S, linea: 1.3 }); // la mascella, il cranio
          k.tronco(2.6, 2.6, 1.7, 1.9, 0.7, { y: 3.05, z: -0.1, t: 'nero' }); k.box(2.62, 1.3, 1.5, { y: 1.9, z: -0.56, t: 'nero', linea: 0 }); // i capelli
          for (const a of [-1, 1]) { k.box(0.9, 0.22, 0.24, { x: a * 0.62, y: 2.3, z: 1.2, rz: a * 0.2, t: 'nero', linea: 0 }); k.box(0.52, 0.2, 0.12, { x: a * 0.62, y: 1.95, z: 1.22, t: 'nero', linea: 0 }); k.box(0.26, 0.8, 0.5, { x: a * 1.34, y: 1.3, z: 0.1, t: 'chiaro/scuro' }); } // sopracciglia, occhi, orecchie
          k.cuneo(0.56, 1.2, 0.7, { y: 1.22, z: 1.58, t: 'chiaro/scuro' }); // il naso
          k.sagoma([[0, 0.3], [0.5, 0.42], [1.05, 0.2], [1.34, -0.2], [0.9, 0.02], [0.45, 0.05], [0, 0.12], [-0.45, 0.05], [-0.9, 0.02], [-1.34, -0.2], [-1.05, 0.2], [-0.5, 0.42]], 0.3, { y: 0.84, z: 1.26, t: 'nero', linea: 0.8 }); // i baffi
          k.box(0.6, 0.1, 0.12, { y: 0.56, z: 1.14, t: 'nero', linea: 0 }); k.tronco(0.9, 0.3, 0.7, 0.2, 0.36, { y: 0.06, z: 1.12, t: 'chiaro/scuro' }); // la bocca, il mento
        }));
        palo(-12.6, 5, 4.4, {}); palo(3.6, -3.2, 4.4, { ry: 2.6, rz: 0.24 });
        fila(z, PI, -8, -3.5, 3, 'nero', { da: 1 }); mani(z, 3, 'nero', { evita: [[...V(-8.8, 2.8), 3.6], [...V(-6.8, -5), 3.4], [...V(-12, -5.5), 3.6]] });
      });
    },
    vivo(A) {
      const { sin, cos, PI } = Math, L = A.L, z4 = A.lastre[4];
      const m = (i, r, b, o, fn) => { const [x, z] = V(r, b); return A.mobile(i, Object.assign({ x, z, ry: AZ }, o), fn); };
      // la borsa-insegna sul tetto del centro commerciale: bianca, dondola piano; di notte resta acceso solo il bollo
      const borsa = m(1, 4.6, 2.2, { y: 3.95, s: 1.2 }, (k) => { k.tronco(3.5, 1.5, 4.5, 2, 4.8, { t: 'carta/chiaro', luce: 0.2, linea: 1.6 }); k.box(4.56, 0.4, 2.06, { y: 4.4, t: 'nero', linea: 0 }); for (const a of [-1, 1]) k.anello(1.05, 0.13, { y: 4.7, z: a * 0.7, arco: PI, lati: 4, giri: 8, t: 'nero' }); k.prisma(10, 1.4, 1.4, 0.12, { rx: PI / 2, y: 2.3, z: 0.86, t: 'tinta', linea: 0, luce: 1 }); k.sagoma([[-0.7, -0.6], [-0.44, -0.74], [0.7, 0.6], [0.44, 0.74]], 0.08, { y: 2.3, z: 1, t: 'nero', linea: 0 }); for (const a of [-1, 1]) k.prisma(6, 0.24, 0.24, 0.08, { rx: PI / 2, x: a * 0.5, y: 2.3 - a * 0.42, z: 1, t: 'nero', linea: 0 }); });
      // i lampeggianti del commissariato: due gruppi che si danno il cambio
      const lampi = [0, 1].map((n) => A.mobile(4, { ombra: false, bordo: 1 }, (k) => { const su = (r, b, y, ry) => { const [x, z] = V(r, b); k.gruppo({ x, y, z, ry: AZ + ry }, () => k.box(0.5, 0.34, 0.36, { x: n ? 0.3 : -0.3, t: n ? 'tinta' : 'carta', luce: 1, linea: 0.8 })); }; su(-4.4, -0.6, 1.52, 1.1); su(4.2, 0.4, 1.52, -0.75); const [x, z] = V(-0.3 + (n ? 1.9 : 0.9), 2.2); k.prisma(6, 0.26, 0.18, 0.4, { x, y: 4.48, z, t: n ? 'tinta' : 'carta', luce: 1 }); }));
      // due drappelli dell'orda che ondeggiano sul posto, con gli occhi accesi; di notte si fanno avanti verso la piazza
      const drappello = (i, r, b, n, ry) => { const [px, pz] = A.lastre[i].def.piazza, [x, z] = V(r, b), l = Math.hypot(px - x, pz - z) || 1, d = m(i, r, b, { ry: AZ + ry, bordo: 1.4 }, (k) => { for (let j = 0; j < n; j++) { const F = [ZOMBI, FRONTE, CURVO][j % 3], s = k.rnd.tra(1.4, 1.8), v = j % 2 ? 1 : -1, xx = (j - n / 2) * 1.15 + k.rnd.tra(-0.15, 0.15), zz = (j % 3) * 0.6, e = F === ZOMBI ? [0.46, 1.7] : F === FRONTE ? [0.08, 1.92] : [0.82, 1.58]; k.sagoma(F, 0.1, { x: xx, z: zz, sx: v * s, sy: s, rz: k.rnd.tra(-0.1, 0.1), t: 'nero', linea: 0.9 }); k.box(0.16, 0.1, 0.22, { x: xx + v * e[0] * s, y: e[1] * s, z: zz, t: 'tinta', luce: 1, linea: 0 }); } }); d.userData.via = [d.position.x, d.position.z, (px - x) / l, (pz - z) / l]; return d; };
      const d1 = drappello(6, -12.2, -4.6, 5, 0.3), d2 = drappello(2, -9.4, 0.6, 5, 0.2);
      // i corvi sopra la croce
      const [cx, cz] = V(1.6, 6.2), stormo = A.mobile(0, { x: cx, y: 17, z: cz, ombra: false }, (k) => { for (let i = 0; i < 7; i++) k.gruppo({ x: 5 + (i % 3) * 1.2, y: (i % 2) * 1.1, z: i * 1.2 - 3, ry: 0.3 * i }, () => k.facce([[[0, 0, 0], [-0.9, 0.35, -0.25], [-0.2, 0, 0.35]], [[0, 0, 0], [-0.2, 0, 0.35], [-0.9, 0.35, -0.25]], [[0, 0, 0], [0.9, 0.35, -0.25], [0.2, 0, 0.35]], [[0, 0, 0], [0.2, 0, 0.35], [0.9, 0.35, -0.25]]], { t: 'nero' })); });
      // i due riflettori della polizia: fasci a retino che spazzano il cielo, solo di notte
      const fasci = M.fascio ? [-1, 1].map((a) => { const [x, z] = V(-0.3 + a * 3.1, 3.4 - 0.6); return M.fascio(L, { da: [z4.c[0] + x, z4.y + 5.5, z4.c[1] + z], a: [0, 40, 0], r1: 0.3, r2: 5.4, tono: 'carta', forza: 0, dietro: 0.4 }); }) : [];
      M.polvere(L, { tipo: 'lucciole', n: 70, area: [56, 14, 56], centro: [0, 6, 0], vel: [0.3, 0.5, 0.1], grande: 0.34, toni: ['tinta', 'carta', 'tinta'] });
      let notte = 0;
      return { aggiorna(dt, t) {
        borsa.rotation.z = -0.1 + sin(t * 0.8) * 0.035;
        const q = (t * 2.2) % 2 < 1; lampi[0].visible = q; lampi[1].visible = !q;
        [d1, d2].forEach((d, i) => { const v = d.userData.via, e = notte * 2.2; d.rotation.z = sin(t * (1.5 - i * 0.3) + i) * 0.07; d.position.x = v[0] + v[2] * e; d.position.z = v[1] + v[3] * e; d.position.y = A.lastre[i ? 2 : 6].y + Math.abs(sin(t * (1.5 - i * 0.3) + i)) * (0.07 + notte * 0.12); });
        stormo.rotation.y = -t * 0.25; stormo.position.y = 17 + sin(t * 0.7) * 0.8;
        const acceso = A.chiuse.has(4) ? 0 : notte; fasci.forEach((f, i) => { const a = (i ? 0.95 : 0.3) + sin(t * (0.45 - i * 0.09) + i * 2) * 0.3, h = cos(a) * 46, w = sin(a) * 46; f.forza(acceso * 1.7); f.a.set(f.da.x + CA * w - SA * 6, f.da.y + h, f.da.z - SA * w - CA * 6); });
      }, ora(n) { notte = n; } };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
