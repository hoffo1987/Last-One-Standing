/* Scenario dell'esito: il piedistallo rotto dell'ultimo rimasto.
 * Al centro il monolite: sei conci di roccia tagliata che salgono a gradini attorno al cuore, spaccati da crepe piene di luce
 * (di notte è lui a illuminare la scena); dietro, come un'aureola, il sole di carta con l'anello spezzato del logo che gira
 * piano, l'alloro e i raggi neri; ai lati i rocchi di colonna dove sale la squadra e le gradinate dei caduti, schierati ad
 * arco come carte spente; gli stendardi appesi ai pennoni storti; ai piedi dei gradini il mucchio delle armi. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.scenario) return;
  const { sin, cos, PI, max, min, ceil, floor } = Math, lerp = M.lerp;
  const GRADINI = [[0, 5, 0], [-7.6, 3.3, -1.4], [7.6, 2.7, -1.2], [-14.4, 1.5, 1.6], [14.4, 1, 1.9]], SOLE = [0, 10.6, -10.5], SCALA = 0.76;
  /* ---------- i caduti: due ali di gradinate ad arco, ai lati e dietro (mai davanti). Ogni fila sta più in alto di quella
   * davanti quasi quanto una carta, così si leggono tutte; il passo è regolare e le file sono centrate sull'ala ---------- */
  const ALA = [0.9, 1.82], GRADONI = 4, PASSO = 2.45, raggio = (j) => 16.8 + j * 2.6, quota = (j) => 1.5 + j * 1.9, capienza = (j) => 2 * floor(((ALA[1] - ALA[0]) * raggio(j)) / PASSO);
  const caduti = (n) => {
    const o = []; let file = 1, posti = capienza(0); while (file < GRADONI && posti < n) posti += capienza(file++); n = min(n, posti); let resto = n;
    for (let j = 0; j < file; j++) { const c = capienza(j), q = j === file - 1 ? resto : min(c, Math.round((n * c) / posti)); resto -= q;
      for (const lato of [-1, 1]) { const m = lato < 0 ? ceil(q / 2) : floor(q / 2), passo = PASSO / raggio(j), centro = (ALA[0] + ALA[1]) / 2; for (let i = 0; i < m; i++) { const a = lato * (centro + (i - (m - 1) / 2) * passo); o.push([sin(a) * raggio(j), quota(j), -cos(a) * raggio(j)]); } } }
    return o;
  };
  // spicchio d'anello in verticale (angoli da mezzogiorno, in senso orario) e settore di gradone in pianta (0 = dietro)
  const spicchio = (k, r1, r2, a0, a1, sp, o) => { const n = max(2, ceil((a1 - a0) / 0.15)), p = []; for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([sin(a) * r2, cos(a) * r2]); } for (let i = n; i >= 0; i--) { const a = a0 + ((a1 - a0) * i) / n; p.push([sin(a) * r1, cos(a) * r1]); } return k.sagoma(p, sp, o); };
  const settore = (k, r1, r2, a0, a1, h, o) => { const n = max(2, ceil((a1 - a0) / 0.14)), p = []; for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([sin(a) * r2, -cos(a) * r2]); } for (let i = n; i >= 0; i--) { const a = a0 + ((a1 - a0) * i) / n; p.push([sin(a) * r1, -cos(a) * r1]); } return k.estrudi(p, h, o); };
  /* ---------- il monolite: i tagli (angoli, 0 = davanti), le altezze dei conci, i raggi e lo zig-zag delle crepe ---------- */
  const TAGLI = [0.5, 1.5, 2.5, 3.6, 4.6, 5.6], ALTE = [3.1, 4.2, 4.9, 4.45, 3.3, 1.9], RAGGI = [2.5, 3.2, 4, 4.8, 5.7], ORLI = [1, 0.93, 1.07, 0.97, 1.05, 0.92], ZIG = [0, 0.3, -0.24, 0.28, 0], FESSURA = 0.5, SALTO = 1.1;
  const polo = (r, a, d) => [sin(a) * r + cos(a) * (d || 0), cos(a) * r - sin(a) * (d || 0)]; // punto a raggio r e angolo a, spostato di d lungo il giro
  const taglio = (i, j, lato) => polo(RAGGI[j] * (j === 4 ? ORLI[i % 6] : 1), TAGLI[i % 6], (i % 2 ? -1 : 1) * ZIG[j] + (lato * FESSURA) / 2);
  // un concio di roccia: poligono in pianta, quota di ogni vertice (la cima è storta), e quali lati danno sulla crepa (gole)
  const concio = (k, pts, alte, gole, o) => { const n = pts.length, gira = M.geom2.area(pts) < 0, p = gira ? pts.slice().reverse() : pts, h = gira ? alte.slice().reverse() : alte, g = (i) => gole.includes(gira ? (2 * n - 2 - i) % n : i), F = [], Go = [], C = [];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = p[i], b = p[j]; (g(i) ? Go : F).push([[b[0], h[j], b[1]], [a[0], h[i], a[1]], [a[0], 0, a[1]], [b[0], 0, b[1]]]); }
    M.geom2.piani(p).forEach((t) => C.push(t.map((i) => [p[i][0], h[i], p[i][1]]))); k.facce(F, { t: o.t, linea: 1.4 }); k.facce(C, { t: o.cima, linea: 1.4 }); if (Go.length) k.facce(Go, { t: 'carta/chiaro', linea: 1.4, luce: 0.75 }); };
  const fulmine = [[0.1, 0], [0.44, 1], [0.1, 1.16], [0.52, 2.3], [0.16, 2.42], [0.4, 3.75], [0.08, 3.75], [-0.2, 2.75], [0.1, 2.62], [-0.3, 1.5], [0.04, 1.36], [-0.26, 0]]; // la crepa sul cuore
  /* ---------- le armi e le sagome del mucchio ---------- */
  const spada = (k) => { k.sagoma([[0, 0], [0.2, 0.5], [0.2, 2.7], [-0.2, 2.7], [-0.2, 0.5]], 0.07, { t: 'carta/chiaro' }); k.box(1.1, 0.17, 0.17, { y: 2.7, t: 'nero' }); k.box(0.15, 0.8, 0.15, { y: 2.86, t: 'tinta/scuro' }); k.prisma(4, 0.17, 0.17, 0.22, { y: 3.64, t: 'nero' }); };
  const lancia = (k) => { k.tubo([[0, 0, 0], [0, 5.4, 0]], 0.07, { t: 'nero', lati: 4 }); k.prisma(4, 0.26, 0, 1, { y: 5.4, t: 'carta/chiaro' }); k.sagoma([[0, 5.3], [0.9, 5], [0.3, 4.7], [0.8, 4.3], [0, 4.4]], 0.04, { t: 'tinta/scuro', vento: 1 }); };
  const ascia = (k) => { k.tubo([[0, 0, 0], [0, 3.2, 0]], 0.08, { t: 'nero', lati: 4 }); k.sagoma([[0, 2.2], [1.05, 1.9], [1.2, 3.2], [0, 2.9]], 0.09, { t: 'carta/chiaro' }); k.sagoma([[0, 2.35], [-0.6, 2.2], [-0.6, 2.9], [0, 2.75]], 0.09, { t: 'nero' }); };
  const scudo = (k) => k.gruppo({ rx: -1.05, y: 0.5 }, () => { k.prisma(8, 1.2, 1.1, 0.16, { t: 'tinta/scuro' }); k.prisma(8, 0.9, 0.86, 0.05, { y: 0.16, t: 'nero', linea: 0 }); k.prisma(8, 0.36, 0.2, 0.2, { y: 0.2, t: 'carta/chiaro' }); });
  const caduta = (k) => { k.sagoma([[-0.8, 0], [0.8, 0], [0.8, 1.85], [0.5, 2.2], [-0.8, 2.2]], 0.08, { t: 'chiaro/scuro' }); k.sagoma([[-0.55, 0.3], [0.55, 0.3], [0.5, 0.9], [0.22, 1.05], [0.3, 1.6], [0, 1.9], [-0.3, 1.6], [-0.22, 1.05], [-0.5, 0.9]], 0.02, { z: 0.06, t: 'nero', linea: 0 }); };
  // una colonna a rocchi, spezzata in cima
  const colonna = (k, r, n, o) => k.oggetto(o, () => { const R = k.rnd; k.box(r * 2.7, r * 0.5, r * 2.7, { t: 'carta/scuro' }); let y = r * 0.5; for (let i = 0; i < n; i++) { const h = r * R.tra(1.5, 2.3); k.prisma(10, r * (i ? 1 : 1.08), r * 0.98, h, { x: R.tra(-0.08, 0.08) * r * i, y, ry: i, t: i % 2 ? 'chiaro/scuro' : 'carta/scuro' }); y += h; } k.prisma(10, r * 0.98, r * 0.6, r * 0.9, { y, x: r * 0.2, rz: -0.22, t: 'carta/scuro' }); k.prisma(5, r * 0.5, 0, r * 1.3, { y: y + r * 0.2, x: -r * 0.36, z: r * 0.2, rz: 0.2, t: 'nero' }); });

  M.scenario('podio', {
    tinta: 42, sole: [0.42, 0.62, 0.62], luna: [-0.4, 0.66, 0.6], cielo: { disegno: 'raggi' }, ombra: { centro: [0, 3, -2], raggio: 30 }, nebbia: [80, 190, 0, 5],
    gradini: GRADINI, caduti, altaFigura: 9, altaCarta: 6, altaPedina: 3,
    pose: { base: { o: [0, 9.3, 0], r: 42.5, az: -0.16, el: -0.03, fov: 30, asp: 1.1 }, larga: { o: [0, 8, -2], r: 64, az: 0.36, el: 0.2, fov: 30, asp: 1.5 }, basso: { o: [0, 9.6, 0], r: 31, az: 0.3, el: -0.2, fov: 30, asp: 0.9 } },
    costruisci(k) {
      const r = k.rnd;
      /* l'isola: una lastra scura spezzata, con il bordo d'oro e sotto le punte di roccia */
      const orlo = Array.from({ length: 17 }, (_, i) => { const a = (i / 17) * PI * 2, q = 30.5 * (0.88 + r() * 0.2) * (cos(a) > 0.55 ? 0.72 : 1); return [sin(a) * q, cos(a) * q - 4]; });
      k.gruppo({ y: -1.6 }, () => { k.estrudi(orlo, 1.6, { t: 'scuro/nero' }); orlo.forEach((p, i) => { const h = r.tra(5, 14); k.prisma(5, 0, r.tra(5, 9), h, { x: p[0] * 0.66, z: p[1] * 0.66 - 1.4, y: -h + 0.05, ry: i, t: i % 2 ? 'scuro/nero' : 'tinta/nero' }); }); });
      k.oggetto({}, () => { for (let i = 0; i < 7; i++) { const a = -2.4 + i * 0.8; k.corona(13.9, 14.5, a, a + 0.62, { t: 'tinta' }); } k.corona(9.6, 9.9, 0.9, 5.4, { t: 'nero' }); });
      /* le crepe a terra: continuano quelle del monolite fino al bordo; di notte fanno luce */
      TAGLI.forEach((a, i) => k.oggetto({ ry: a, rit: 0.1 }, () => { const l = [15, 12, 14, 13, 12, 14][i], p = [], w = []; for (let j = 0; j <= 7; j++) { p.push([(j % 2 ? 0.7 : -0.7) * (j ? 1 : 0) + r.tra(-0.3, 0.3), 5 + (j * l) / 7]); w.push(1.1 * (1 - j / 7.6)); } k.nastro(p, w, { t: 'carta', luce: 1, alta: 0.07 }); k.nastro([p[3], [p[3][0] + (i % 2 ? 2.4 : -2.4), p[3][1] + 2.2], [p[3][0] + (i % 2 ? 3 : -3), p[3][1] + 4.6]], [0.4, 0.26, 0.04], { t: 'carta', luce: 1, alta: 0.07 }); }));
      /* il monolite. Sotto, uno zoccolo irregolare e un tappeto di luce che si vede solo dentro le crepe; sopra, i sei conci:
       * ognuno ha una fascia interna alta e una esterna più bassa (i gradini), il corpo scuro e la cima chiara. Dal davanti
       * (basso) salgono ai lati fino allo schienale dietro; in mezzo il cuore, con la lastra dove sta chi ha vinto */
      k.oggetto({ rit: 0 }, () => {
        k.estrudi(Array.from({ length: 11 }, (_, i) => polo(r.tra(6.1, 6.9), (i / 11) * PI * 2 + 0.2)), 0.9, { t: 'scuro/nero' }); k.prisma(12, 5.1, 5.1, 0.06, { y: 0.9, t: 'carta', linea: 0, luce: 1 });
        for (let i = 0; i < 6; i++) { const a0 = TAGLI[i], a1 = i < 5 ? TAGLI[i + 1] : TAGLI[0] + PI * 2, m = (a0 + a1) / 2, h = ALTE[i], hb = max(0.8, h - SALTO);
          const dentro = [taglio(i, 0, 1), taglio(i, 1, 1), taglio(i, 2, 1), polo(4, m), taglio(i + 1, 2, -1), taglio(i + 1, 1, -1), taglio(i + 1, 0, -1), polo(2.5, m)];
          const fuori = [taglio(i, 2, 1), taglio(i, 3, 1), taglio(i, 4, 1), polo(5.7 * r.tra(0.94, 1.1), lerp(a0, a1, 0.34)), polo(5.7 * r.tra(0.9, 1.08), lerp(a0, a1, 0.68)), taglio(i + 1, 4, -1), taglio(i + 1, 3, -1), taglio(i + 1, 2, -1), polo(4, m)];
          const su = (q, n) => Array.from({ length: n }, (_, j) => q[j] + r.tra(-0.14, 0.14));
          k.gruppo({ x: sin(m) * 0.08, z: cos(m) * 0.08, y: 0.9, rz: (i % 2 ? 1 : -1) * 0.022 }, () => {
            concio(k, dentro, su([h, h - 0.1, h - 0.3, h - 0.4, h - 0.3, h - 0.1, h, h + 0.2], 8), [0, 1, 4, 5], { t: 'scuro/nero', cima: 'tinta/scuro' });
            concio(k, fuori, su([hb, hb - 0.15, hb - 0.45, hb - 0.5, hb - 0.5, hb - 0.45, hb - 0.15, hb, hb + 0.1], 9), [0, 1, 5, 6], { t: 'scuro/nero', cima: i === 5 ? 'chiaro/tinta' : 'tinta/scuro' }); });
          // la luce nella crepa: una parete sottile che segue lo zig-zag, alta quanto il più basso dei due conci
          const hm = min(h, ALTE[(i + 5) % 6]), f = []; for (let j = 0; j < 4; j++) { const p = polo(RAGGI[j], a0, (i % 2 ? -1 : 1) * ZIG[j]), q = polo(RAGGI[j + 1], a0, (i % 2 ? -1 : 1) * ZIG[j + 1]), y = 0.45 + (j < 2 ? hm : max(0.8, hm - SALTO)); f.push([[p[0], 0.9, p[1]], [q[0], 0.9, q[1]], [q[0], y, q[1]], [p[0], y, p[1]]], [[p[0], y, p[1]], [q[0], y, q[1]], [q[0], 0.9, q[1]], [p[0], 0.9, p[1]]]); } k.facce(f, { t: 'carta', linea: 0, luce: 1 }); }
        // il cuore: una colonna scura, spaccata da tre fulmini di luce; sopra, la lastra chiara di chi ha vinto
        k.prisma(9, 2.42, 2.36, 3.85, { y: 0.9, fase: 0.3, t: 'scuro/nero' });
        [[8.5, 1, 1], [0.5, 0.8, -1], [7.5, 0.86, 1]].forEach(([n, s, v]) => k.gruppo({ ry: 0.3 + (n * PI * 2) / 9 }, () => k.sagoma(fulmine.map((p) => [p[0] * v * s, p[1] * (s > 0.9 ? 1 : 1.02)]), 0.05, { y: 0.95, z: 2.3, t: 'carta', linea: 0, luce: 1 })));
        k.estrudi(Array.from({ length: 7 }, (_, i) => polo(i % 2 ? 2.75 : 3.25, (i / 7) * PI * 2 + 0.1)), 0.34, { y: 4.66, t: 'carta/chiaro', linea: 1.5 });
        // i gradini tagliati nella roccia, dal terreno al cuore
        k.estrudi([polo(6.2, 5.5), polo(8.9, 5.62), polo(9.5, 6.04), polo(8.7, 6.46), polo(6.3, 6.6)], 0.46, { t: 'tinta/scuro' }); k.estrudi([polo(6.3, 5.68), polo(7.6, 5.76), polo(7.9, 6.1), polo(7.3, 6.42), polo(6.3, 6.5)], 0.4, { y: 0.46, t: 'chiaro/tinta' });
        k.estrudi([polo(2.4, 5.84), polo(3.5, 5.9), polo(3.75, 6.2), polo(3.4, 6.5), polo(2.4, 6.56)], 1.05, { y: 0.9 + ALTE[5], t: 'scuro/nero' }); k.estrudi([polo(2.4, 5.82), polo(3.56, 5.88), polo(3.82, 6.2), polo(3.46, 6.52), polo(2.4, 6.58)], 0.2, { y: 1.95 + ALTE[5], t: 'tinta/scuro' });
        // i pezzi saltati via dal concio di destra
        for (let i = 0; i < 7; i++) { const q = r.tra(0.45, 0.95); k.prisma(5, q, q * r.tra(0.5, 0.9), r.tra(0.5, 1.1), { x: 6.6 + r.tra(-1, 2.4), z: 4.4 + r.tra(-1.6, 2), y: i < 2 ? 0.9 : 0, ry: r.tra(0, 3), rz: r.tra(-0.5, 0.5), rx: r.tra(-0.3, 0.3), t: i % 3 ? 'scuro/nero' : 'tinta/scuro' }); }
      });
      /* l'aureola: il sole di carta, la fascia nera, l'alloro d'oro, i raggi */
      k.oggetto({ x: SOLE[0], y: SOLE[1], z: SOLE[2], s: SCALA, rit: 0.6 }, () => {
        k.prisma(40, 16.2, 16.2, 0.4, { rx: PI / 2, z: -1.6, t: 'nero', linea: 0 }); k.prisma(40, 8.9, 8.9, 0.3, { rx: PI / 2, z: -0.9, t: 'carta/chiaro', luce: 1, linea: 0 });
        for (let i = 0; i < 20; i++) { const a = (i / 20) * PI * 2 + 0.1, l = i % 2 ? r.tra(3, 6) : r.tra(8, 15); k.sagoma([[-1.7, 15.8], [1.7, 15.8], [r.tra(-1, 1), 16 + l]], 0.4, { rz: -a, z: -1.4, t: 'nero', linea: 0 }); }
        for (const s of [-1, 1]) { spicchio(k, 14.2, 14.5, s > 0 ? 0.7 : -2.8, s > 0 ? 2.8 : -0.7, 0.3, { z: -0.9, t: 'tinta/scuro', linea: 0 }); for (let i = 0; i < 12; i++) { const a = s * (2.8 - i * 0.185), f = [[0, 0], [0.52, 0.8], [0, 2.3], [-0.52, 0.8]]; k.gruppo({ rz: -a, z: -0.8 }, () => k.gruppo({ y: 14.35 }, () => { k.sagoma(f, 0.16, { rz: s * (PI / 2 - 0.7), t: 'tinta/scuro', linea: 0.8 }); k.sagoma(f, 0.16, { rz: s * (PI / 2 + 0.6), s: 0.84, t: 'chiaro/tinta', linea: 0.8 }); })); } }
      });
      /* i rocchi della squadra: quattro colonne mozze di altezza diversa, ben distanti (vuote, restano rovine) */
      GRADINI.slice(1).forEach(([x, y, z], i) => k.oggetto({ x, z, rit: 0.3 }, () => { k.box(5, 0.5, 5, { ry: 0.2 + i, t: 'tinta/scuro' }); k.prisma(12, 2.45, 2.3, y - 0.8, { y: 0.5, t: i % 2 ? 'chiaro/scuro' : 'carta/scuro' }); k.prisma(12, 2.65, 2.65, 0.3, { y: y - 0.3, t: 'chiaro/tinta' }); k.prisma(12, 2.2, 2.2, 0.05, { y, t: 'tinta', linea: 0 }); k.prisma(12, 2.5, 2.5, 0.22, { y: 0.5 + (y - 0.8) * 0.5, t: 'tinta/scuro' }); for (let j = 0; j < 12; j++) k.box(0.2, y - 1, 0.1, { y: 0.6, ry: (j / 12) * PI * 2, z: 2.34, t: 'nero', linea: 0 }); }));
      /* le gradinate dei caduti: chiare, perché le carte spente ci stacchino sopra; un filo nero segna l'orlo di ogni fila */
      for (let j = 0; j < GRADONI; j++) for (const s of [-1, 1]) k.oggetto({ rit: 0.4 + j * 0.1 }, () => { const a = [ALA[0] - 0.13 + r.tra(0, 0.05), ALA[1] + 0.1 + r.tra(0, 0.08) - j * 0.03], da = s > 0 ? a[0] : -a[1], fino = s > 0 ? a[1] : -a[0];
        settore(k, raggio(j) - 1.3, raggio(j) + 1.3, da, fino, quota(j) + 2, { y: -2, t: 'chiaro/tinta' }); settore(k, raggio(j) - 1.36, raggio(j) - 1.1, da, fino, 0.14, { y: quota(j), t: 'nero', linea: 0 });
        if (j) for (let i = 0; i < 5; i++) { const q = lerp(a[0] + 0.1, a[1] - 0.1, i / 4) * s; k.box(0.16, 1.5, 0.1, { x: sin(q) * (raggio(j) - 1.33), z: -cos(q) * (raggio(j) - 1.33), y: quota(j) - 1.9, ry: PI - q, t: 'tinta', linea: 0 }); } });
      /* il colonnato rotto dietro le gradinate, e i rocchi caduti davanti */
      [[1.02, 27.4, 1.5, 9], [1.5, 27.6, 1.3, 7], [0.62, 26, 1.4, 10], [-1.08, 27.2, 1.6, 8], [-1.56, 27.6, 1.25, 6], [-0.66, 26.2, 1.3, 11]].forEach(([a, q, g, n], i) => colonna(k, g, n, { x: sin(a) * q, z: -cos(a) * q, ry: i, rz: (i % 2 ? 1 : -1) * 0.03 }));
      [[-9.4, 10, 0.4], [14.6, 7.6, 2.2], [8.4, 9.8, 1.1]].forEach(([x, z, ry], i) => k.oggetto({ x, z, ry }, () => k.prisma(10, 1.15, 1.1, 2.6 - i * 0.5, { rx: PI / 2, y: 1.15, z: -1, t: 'carta/scuro' })));
      /* il mucchio ai piedi dei gradini: armi piantate, scudi, sagome cadute */
      [[4.2, 11.4, 15], [-18.6, 10.4, 6]].forEach(([x, z, n], b) => k.oggetto({ x, z, rit: 0.5 }, () => {
        k.roccia(3.2 - b, { piatta: 0.3, t: 'scuro/nero' }); k.roccia(1.8, { x: 2.4, z: 0.8, piatta: 0.3, t: 'nero' });
        for (let i = 0; i < n; i++) { const a = r.tra(0, 6.28), q = r.tra(0.2, 2.6), o = { x: sin(a) * q * 1.2, z: cos(a) * q * 0.7, y: 0.6 - q * 0.2, ry: r.tra(-0.7, 0.7), s: 1 }; if (i % 5 === 4) k.gruppo(o, () => scudo(k)); else if (i % 5 === 3) k.gruppo(Object.assign(o, { rx: -1.1 - r() * 0.3, ry: r.tra(-1, 1), y: o.y + 0.2 }), () => caduta(k)); else k.gruppo(Object.assign(o, i % 5 === 1 ? { rz: (i % 2 ? 1 : -1) * r.tra(1.05, 1.3), y: o.y + 0.3 } : { rz: r.tra(-0.55, 0.55), rx: r.tra(-0.3, 0.3) }), () => [spada, lancia, ascia][i % 5](k)); }
      }));
      [[-3.4, 13, 0.4, -1.45], [9.6, 10, -0.6, -1.3], [-7.6, 10.6, 0.8, -1.4], [0.2, 14.4, 1.3, -1.5]].forEach(([x, z, ry, rx]) => k.oggetto({ x, z, ry, rx, y: 0.12, s: 1.3 }, () => caduta(k)));
      /* i pennoni storti degli stendardi */
      for (const s of [-1, 1]) k.oggetto({ x: s * 25.1, z: -9, rit: 0.8 }, () => { k.tubo([[0, 0, 0], [-s * 4, 13, 2], [-s * 8.6, 25.4, 4.6]], [0.5, 0.36, 0.2], { t: 'nero', lati: 5 }); k.tubo([[-s * 11.6, 24.2, 4.6], [-s * 5.2, 24.9, 4.6]], 0.16, { t: 'nero', lati: 4 }); k.prisma(4, 0.5, 0, 1.4, { x: -s * 8.6, y: 25.4, z: 4.6, t: 'carta/chiaro' }); k.box(2.6, 1, 2.6, { t: 'nero' }); });
    },
    vivo(S) {
      // gli stendardi: appesi in alto, dondolano piano
      const stendardo = (s) => S.mobile({ x: s * 16.6, y: 24.4, z: -4.4 }, (k) => { const w = 2.7, l = 14.5; k.sagoma([[-w, 0], [w, 0], [w, -l], [0, -l + 2.6], [-w, -l]], 0.08, { t: 'tinta/scuro', vento: 0.5 }); k.box(w * 2 + 0.5, 0.3, 0.3, { y: -0.15, t: 'nero' });
        for (const x of [-w + 0.45, w - 0.45]) k.box(0.3, l - 1.2, 0.04, { x, y: -l + 0.6, z: 0.06, t: 'nero', linea: 0, vento: 0.5 });
        k.gruppo({ y: -5.2, z: 0.07 }, () => { for (const [a, b] of [[-2.7, -1.5], [-1.2, 0.6], [0.9, 2.5]]) spicchio(k, 1.3, 1.85, a, b, 0.04, { t: 'carta', linea: 0, vento: 0.5 }); k.sagoma([[0, 0.9], [0.6, 0], [0, -0.9], [-0.6, 0]], 0.04, { t: 'nero', linea: 0, vento: 0.5 }); });
        for (let i = 0; i < 3; i++) k.box(w * 2 - 1.4, 0.22, 0.04, { y: -8.6 - i * 0.7, z: 0.06, t: i === 1 ? 'carta' : 'nero', linea: 0, vento: 0.5 }); });
      const st = [stendardo(-1), stendardo(1)];
      // l'anello spezzato del logo: gira lento attorno al sole
      const anello = S.mobile({ x: SOLE[0], y: SOLE[1], z: SOLE[2] - 0.6, s: SCALA, ombra: false }, (k) => { [[-2.9, -2.1], [-1.9, -1.0], [-0.84, 0.2], [0.36, 1.3], [1.46, 2.0], [2.2, 3.1]].forEach(([a, b]) => spicchio(k, 10.2, 12.7, a, b, 0.5, { t: 'carta/chiaro', linea: 1.2 })); for (let i = 0; i < 24; i++) k.box(0.3, 0.3, 0.1, { rz: (i / 24) * PI * 2, y: 11.45, z: 0.3, t: 'nero', linea: 0 }); });
      const fasci = [S.fascio({ da: [-25, 8, -10], a: [-34, 52, -16], r1: 0.5, r2: 5, forza: 0.5, dietro: 0 }), S.fascio({ da: [25, 8, -10], a: [34, 52, -16], r1: 0.5, r2: 5, forza: 0.5, dietro: 0 })];
      // dal cuore del monolite sale un fascio stretto, alle spalle di chi ha vinto: di giorno si vede appena, di notte è la luce della scena
      const cuore = S.fascio({ da: [0, 4.6, -1.2], a: [0, 30, -4], r1: 2.2, r2: 6.5, forza: 0.2, dietro: 4 });
      const braci = S.polvere({ tipo: 'brace', n: 120, area: [18, 16, 14], centro: [0, 8, 2], vel: [0.2, 1.7, 0.1], grande: 0.2, toni: ['carta', 'chiaro', 'tinta'] });
      let notte = 0;
      return {
        aggiorna(dt, t) { st[0].rotation.z = sin(t * 0.55) * 0.05 - 0.02; st[0].rotation.x = sin(t * 0.4 + 1) * 0.05; st[1].rotation.z = sin(t * 0.5 + 2) * 0.05 + 0.02; st[1].rotation.x = sin(t * 0.43) * 0.05; anello.rotation.z = -t * 0.035;
          fasci[0].a.x = -34 + sin(t * 0.2) * 12; fasci[1].a.x = 34 + sin(t * 0.17 + 1) * 12; cuore.forza(notte * (0.5 + 0.08 * sin(t * 1.3) + 0.04 * sin(t * 3.7))); },
        ora(n) { notte = n; fasci.forEach((f) => f.forza(0.15 + n * 0.6)); braci.userData.quanta = 0.4 + n * 0.6; cuore.forza(n * 0.5); },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
