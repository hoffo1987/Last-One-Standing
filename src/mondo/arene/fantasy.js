/* Scenario «fantasy»: il regno spezzato sotto la luna. Dietro il picco nero con il drago morto arrotolato attorno, al centro
 * il lago con la mano che regge la spada, davanti la torre rotta, il cerchio di spade e le fauci della miniera.
 * 0 Torre in rovina · 1 Foresta elfica · 2 Lago nebbioso · 3 Miniere · 4 Palude stregata · 5 Picco del drago · 6 Altare delle armi */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.arena) return;
  const { sin, cos, PI } = Math;
  /* una spada gigante: la punta è a y = 0 (piantata: si affonda con y negativo), l'elsa in alto */
  const spada = (k, h, o) => k.oggetto(o, () => { const w = h * 0.064, g = h * 0.72;
    k.sagoma([[0, 0], [w * 0.8, h * 0.1], [w, g], [-w, g], [-w * 0.8, h * 0.1]], w * 0.5, { t: o.lama || 'carta/chiaro' });
    k.box(w * 0.34, g - h * 0.16, w * 0.56, { y: h * 0.14, t: o.sguscio || 'chiaro/tinta', linea: 0, luce: o.luce || 0 });
    k.sagoma([[-w * 2.6, g], [w * 2.6, g], [w * 3.6, g - w * 1.2], [w * 3.2, g + w * 0.9], [-w * 3.2, g + w * 0.9], [-w * 3.6, g - w * 1.2]], w * 0.9, { t: 'nero' });
    k.prisma(6, w * 0.5, w * 0.42, h * 0.19, { y: g + w * 0.9, t: o.manico || 'tinta/nero' });
    k.prisma(4, 0, w * 0.95, w * 0.9, { y: g + w * 0.9 + h * 0.19, t: 'nero' }); k.prisma(4, w * 0.95, 0, w * 1.1, { y: g + w * 1.8 + h * 0.19, t: 'nero' });
  });
  /* un cristallo: fusto a sei lati con la punta */
  const cristallo = (k, h, r, o) => k.gruppo(o, () => { k.prisma(6, r * 0.8, r, h * 0.72, {}); k.prisma(6, r, 0, h * 0.28, { y: h * 0.72 }); });
  /* i conci: pietre che sporgono a file sfalsate dalle otto facce di un fusto che si stringe (r0 sotto, r1 sopra) */
  const conci = (k, r0, r1, y0, h, righe, seme) => { for (let j = 0; j < righe; j++) for (let i = 0; i < 8; i++) { const q = (i * 7 + j * 5 + seme) % 11; if (q > 5) continue; const e = (j + 0.5) / righe, r = M.lerp(r0, r1, e) * 0.924, lw = r * 0.83, hh = (h / righe) * 0.62;
    k.gruppo({ ry: ((i + 0.5) / 8) * PI * 2 }, () => k.box(lw * (q % 2 ? 0.5 : 0.36), hh, 0.2, { x: ((q % 3) - 1) * lw * 0.24, y: y0 + e * h - hh / 2, z: r - 0.07, t: q % 3 ? 'chiaro/scuro' : 'carta/tinta', linea: 0.7 })); } };
  /* una finestra ad arco accesa, con cornice e davanzale: sta sulla faccia a distanza d dall'asse */
  const finestra = (k, y, d) => { k.sagoma([[-0.46, 0], [0.46, 0], [0.46, 0.8], [0, 1.45], [-0.46, 0.8]], 0.12, { y: y - 0.1, z: d - 0.06, t: 'chiaro/scuro' }); k.sagoma([[-0.3, 0], [0.3, 0], [0.3, 0.75], [0, 1.2], [-0.3, 0.75]], 0.16, { y, z: d - 0.02, t: 'nero', linea: 0, luce: 1 }); k.box(1.1, 0.14, 0.3, { y: y - 0.22, z: d, t: 'nero' }); };
  /* la riva del lago, in pianta (serve a chi costruisce e all'acqua) */
  const RIVA = [[-6.2, -3.2], [-6.3, 2.6], [-4.2, 5.6], [-1.6, 5.2], [-0.6, 2.6], [0.4, -0.2], [3.6, -1.8], [5.4, -3.6], [3, -5.8], [-1.6, -7], [-4.8, -5.8]];
  const inAcqua = (x, y) => { let c = false; for (let i = 0, j = RIVA.length - 1; i < RIVA.length; j = i++) { const a = RIVA[i], b = RIVA[j]; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  /* un albero colossale: tronco che si avvita, radici a zampa, chioma a palchi taglienti come ombrelli impilati */
  const colosso = (k, h, r, o) => k.oggetto(o, () => { const q = k.rnd, P = [], R = [], n = 8, f = q() * 6, toni = o.toni || ['tinta/scuro', 'chiaro/tinta', 'tinta/nero'], np = o.palchi || 4;
    for (let i = 0; i <= n; i++) { const e = i / n; P.push([sin(e * 5 + f) * r * 0.9 * sin(e * PI), e * h * 0.84, cos(e * 4 + f) * r * 0.9 * sin(e * PI)]); R.push(r * (1 - e * 0.74) * (i ? 1 : 1.6)); }
    k.tubo(P, R, { lati: 6, t: 'nero' });
    for (let i = 0; i < 5; i++) { const a = f + i * 1.26, l = r * q.tra(2, 3.1); k.tubo([[sin(a) * r * 0.5, r * 1.5, cos(a) * r * 0.5], [sin(a) * l * 0.6, r * 0.7, cos(a) * l * 0.6], [sin(a + 0.3) * l, -0.1, cos(a + 0.3) * l]], [r * 0.45, r * 0.32, r * 0.1], { lati: 4, t: 'nero' }); }
    for (let j = 0; j < np; j++) { const e = j / (np - 1 || 1), y = h * (0.5 + e * 0.36), c = P[Math.min(n, Math.round((y / (h * 0.84)) * n))], rr = h * (0.25 - e * 0.13), a = f + j * 2.3, d = rr * (j ? 0.3 : 0.12);
      k.gruppo({ x: c[0] + sin(a) * d, y, z: c[2] + cos(a) * d, ry: q() * 6, rz: q.tra(-0.09, 0.09), vento: 0.35 }, () => { k.prisma(7, rr * 0.3, rr, h * 0.04, { t: 'nero' }); k.prisma(7, rr, rr * 0.42, h * 0.055, { y: h * 0.04, t: toni[j % 3] });
        if (j < np - 1) for (let l = 0; l < 3; l++) { const b = l * 2.1 + j; k.tubo([[sin(b) * rr * 0.86, 0.1, cos(b) * rr * 0.86], [sin(b) * rr * 0.86, -h * 0.06, cos(b) * rr * 0.86]], 0.03, { lati: 3, t: 'nero', linea: 0.5 }); k.prisma(4, 0.16, 0.22, 0.42, { x: sin(b) * rr * 0.86, y: -h * 0.06 - 0.42, z: cos(b) * rr * 0.86, t: 'carta', luce: 1 }); } }); }
    k.prisma(6, h * 0.05, 0, h * 0.14, { x: P[n][0], y: h * 0.9, z: P[n][2], t: toni[0] });
  });
  /* una casetta sull'albero: pedana, capanna tonda, tetto a punta troppo lungo, lanterna appesa */
  const nido = (k, s, o) => k.gruppo(o, () => {
    k.prisma(7, s * 1.25, s * 1.4, s * 0.16, { t: 'nero' }); k.prisma(7, s * 0.8, s * 0.9, s * 0.95, { y: s * 0.16, t: 'carta/chiaro' });
    k.tubo([[0, s * 1.05, 0], [0, s * 1.9, 0], [s * 0.2, s * 2.9, 0], [s * 0.55, s * 3.5, 0]], [s * 1.25, s * 0.6, s * 0.22, 0.02], { lati: 7, t: 'tinta/nero' });
    k.box(s * 0.34, s * 0.5, 0.1, { y: s * 0.36, z: s * 0.82, t: 'nero', linea: 0, luce: 1 }); k.gruppo({ ry: 2 }, () => k.box(s * 0.3, s * 0.36, 0.1, { y: s * 0.5, z: s * 0.82, t: 'nero', linea: 0, luce: 1 }));
    k.tubo([[s * 1.15, s * 0.1, s * 0.5], [s * 1.15, -s * 0.7, s * 0.5]], 0.03, { lati: 3, t: 'nero', linea: 0.6 }); k.prisma(5, s * 0.16, s * 0.22, s * 0.4, { x: s * 1.15, y: -s * 1.1, z: s * 0.5, t: 'carta', luce: 1 });
  });

  M.arena('fantasy', {
    terra: 'chiaro/scuro', bordo: 'carta/tinta', fianco: 'scuro/nero', fianco2: 'tinta/scuro', sentiero: 'nero', ponte: 'carta/scuro',
    cielo: { disco: [0.3, 0.24, 0.3], disegno: 'fasce' }, sole: [0.5, 0.6, 0.42], luna: [-0.42, 0.55, 0.5],
    pose: { base: { o: [0, 2.4, 0], r: 98, az: 0.62, el: 0.56, fov: 30, asp: 1.32 } },
    zone: [
      { alta: -0.8, terra: 'carta/chiaro', bordo: 'carta/chiaro', piazza: [0.6, 6.6, 3.2], cartello: 5, distanza: 40 },
      { alta: 2.8, terra: 'tinta/scuro', bordo: 'chiaro/tinta', fianco: 'tinta/scuro', fianco2: 'scuro/nero', piazza: [0.8, 5.4, 3], distanza: 40 },
      { alta: 0.9, terra: 'carta/chiaro', bordo: 'carta/chiaro', peso: 36, piazza: [2.3, 2.3, 2.6], distanza: 40 },
      { alta: 0.5, terra: 'scuro/nero', bordo: 'chiaro/tinta', segno: 'chiaro', piazza: [1.6, 4.6, 3], distanza: 38 },
      { alta: 4, terra: 'nero', bordo: 'chiaro/tinta', segno: 'chiaro', piazza: [1.2, 2.2, 3], distanza: 38 },
      { alta: 6, terra: 'chiaro/tinta', bordo: 'carta/chiaro', piazza: [1.4, 2.4, 2.8], cartello: 5.4, distanza: 46, sguardo: 0.36 },
      { alta: -1.6, terra: 'scuro/nero', bordo: 'chiaro/tinta', segno: 'chiaro', piazza: [4.4, 3.6, 3], distanza: 38 },
    ],
    costruisci(k, A) {
      /* 0 · la torre in rovina, su una lastra di carta: fusto di conci con contrafforti, finestre ad arco accese e una scala
       * a chiocciola che gli gira attorno; spezzata di sbieco, la cima galleggia storta sopra al troncone (è in vivo) con i
       * mattoni sospesi in mezzo, e la scala continua da sola nel vuoto */
      A.zona(0, (z) => {
        z.segni({ n: 46, r: 14, t: 'chiaro', verso: 0.9, lungo: 0.9 }); z.segni({ n: 14, r: 14, t: 'tinta', verso: 0.9, lungo: 0.5, largo: 0.06 });
        k.chiazza(4.2, { x: 6.6, z: 2.6, t: 'chiaro/tinta', lati: 13 });
        const rT = (y) => M.lerp(2.6, 2.1, M.clamp((y - 1.4) / 6.6, 0, 1));
        k.oggetto({ x: 6.6, z: 2.6, rz: -0.05, ry: 0.5, rit: 0.5 }, () => {
          k.prisma(8, 3.3, 3, 0.9, { t: 'nero' }); k.prisma(8, 2.9, 2.72, 0.5, { y: 0.9, t: 'chiaro/scuro' });
          k.prisma(8, 2.6, 2.1, 6.6, { y: 1.4, t: 'carta/scuro' }); conci(k, 2.6, 2.1, 1.4, 6.6, 9, 0);
          [3.8, 6.1].forEach((y) => k.prisma(8, rT(y) + 0.14, rT(y) + 0.1, 0.22, { y, t: 'nero', linea: 0.6 }));
          // i contrafforti: quattro speroni a gradoni
          for (let i = 0; i < 4; i++) k.gruppo({ ry: ((i * 2 + 1.5) / 8) * PI * 2 - PI / 2 }, () => { k.sagoma([[2.1, 0], [3.9, 0], [3.8, 0.9], [3, 2.7], [2.85, 4.4], [2.1, 5.1]], 0.8, { t: 'chiaro/scuro' }); k.box(0.9, 0.24, 0.95, { x: 3.45, y: 0.9, rz: -0.2, t: 'nero', linea: 0.6 }); k.box(0.5, 0.2, 0.95, { x: 2.75, y: 4.55, rz: -0.6, t: 'nero', linea: 0.6 }); });
          // la porta con i suoi gradini, le finestre accese che salgono a spirale
          k.gruppo({ ry: (6.5 / 8) * PI * 2 }, () => { k.scala(1.4, 1.4, 1.7, 5, { z: 3.15, t: 'chiaro/scuro' }); k.sagoma([[-0.5, 0], [0.5, 0], [0.5, 1.2], [0, 1.9], [-0.5, 1.2]], 0.2, { y: 1.4, z: 2.36, t: 'nero', linea: 0, luce: 0.6 }); k.arco(1, 1.75, 0.2, { y: 1.4, z: 2.42, prof: 0.24, t: 'chiaro/scuro' }); });
          [[0, 2.5], [2, 3.4], [4, 4.5], [6, 4.4], [2, 6.2], [0, 6]].forEach(([f, y]) => k.gruppo({ ry: ((f + 0.5) / 8) * PI * 2 }, () => finestra(k, y, rT(y + 0.6) * 0.924)));
          // la chiocciola: gradini a sbalzo e corrimano nero
          const riga = []; for (let i = 0; i < 28; i++) { const a = 0.6 + i * 0.26, y = 0.9 + i * 0.235, q = rT(y) * 0.96 + 0.6;
            k.box(1.3, 0.15, 0.62, { x: sin(a) * q, z: cos(a) * q, y, ry: a - PI / 2, t: i % 2 ? 'chiaro/scuro' : 'carta/scuro', linea: 0.7 }); riga.push([sin(a) * (q + 0.58), y + 1, cos(a) * (q + 0.58)]);
            if (i % 3 === 0) k.box(0.08, 0.95, 0.08, { x: sin(a) * (q + 0.58), z: cos(a) * (q + 0.58), y: y + 0.1, t: 'nero', linea: 0 }); }
          k.tubo(riga, 0.06, { lati: 3, t: 'nero', linea: 0.6 });
          // lo spacco: di sbieco, alto da una parte e raso dall'altra
          [3.2, 2.3, 1.2, 0.4, 0, 0.5, 1.5, 2.6].forEach((h, i) => { if (h) k.gruppo({ ry: ((i + 0.5) / 8) * PI * 2 + 1 }, () => k.tronco(1.6, 0.4, i % 2 ? 0.2 : 0.8, 0.3, h, { y: 8, z: 1.8, t: i % 2 ? 'carta/scuro' : 'chiaro/scuro' })); });
          k.prisma(8, 2.1, 2.1, 0.08, { y: 8, t: 'nero', linea: 0 });
          // i gradini che restano per aria: sempre più staccati, sempre più storti
          for (let i = 0; i < 8; i++) { const a = 0.6 + 28 * 0.26 + i * 0.42, y = 7.7 + i * 0.5, q = 2.75 + i * 0.2; k.box(1.25 - i * 0.04, 0.15, 0.6, { x: sin(a) * q, z: cos(a) * q, y, ry: a - PI / 2 + i * 0.07, rz: ((i % 3) - 1) * i * 0.05, rx: i * 0.03, t: i % 2 ? 'chiaro/scuro' : 'carta/scuro' }); }
        });
        // quel che resta del recinto e i rocchi caduti dalla spaccatura
        k.muro([[3.4, -3.6], [5.6, -4.4]], 1.5, 0.6, { merli: true, t: 'chiaro/scuro' }); k.muro([[0.4, -5.6], [-2.4, -4.8]], 1.2, 0.6, { merli: true, t: 'chiaro/scuro' }); k.muro([[-5.2, 0.6], [-5.8, 3]], 0.9, 0.6, { merli: true, t: 'chiaro/scuro' });
        z.semina({ n: 12, r: 9, x: 2, z: 0, passo: 1.4, evita: [[6.6, 2.6, 4.4]] }, (x, y, i, r) => k.oggetto({ x, z: y, ry: r() * 3, rx: r.tra(-0.3, 0.3), rz: r.tra(-0.3, 0.3) }, () => (i % 3 ? k.box(r.tra(0.5, 1.1), r.tra(0.4, 0.7), r.tra(0.5, 1), { t: i % 2 ? 'chiaro/scuro' : 'nero' }) : k.prisma(8, 0.5, 0.45, r.tra(0.6, 1.4), { rx: 1.4, y: 0.4, t: 'chiaro/tinta' }))));
        k.bandiera(3.6, { x: -4.8, z: 4.6, t: 'tinta/scuro' });
      });

      /* 1 · la foresta elfica: tre alberi colossali dai tronchi che si avvitano, casette a punta sui rami, lanterne,
       * un ponte di corda teso tra due tronchi */
      A.zona(1, (z) => {
        z.segni({ n: 70, r: 14, t: 'nero', lungo: 0.6, largo: 0.07 });
        colosso(k, 15, 1.2, { x: -2.6, z: -6.4, rit: 0.55, palchi: 5 }); colosso(k, 10.5, 0.95, { x: 1.8, z: -2.6, rit: 0.5, toni: ['chiaro/tinta', 'tinta/scuro', 'tinta/nero'] }); colosso(k, 12.5, 1.05, { x: -4.6, z: 0.6, rit: 0.6, toni: ['tinta/nero', 'tinta/scuro', 'chiaro/tinta'] });
        nido(k, 1.15, { x: -1.3, y: 4.4, z: -5.3, ry: 0.6 }); nido(k, 0.95, { x: 2.9, y: 3.2, z: -1.8, ry: 0.9 }); nido(k, 1, { x: -3.5, y: 3.8, z: 1.6, ry: 0.3 });
        // il ponte di corda: assi appese a due funi che fanno la pancia
        const a = [-0.4, 4.5, -4.5], b = [2.1, 3.3, -2.5]; for (const s of [-0.38, 0.38]) k.tubo(Array.from({ length: 7 }, (_, i) => { const e = i / 6; return [M.lerp(a[0], b[0], e) + s * 0.45, M.lerp(a[1], b[1], e) - sin(e * PI) * 0.8 + 0.75, M.lerp(a[2], b[2], e) - s * 0.9]; }), 0.04, { lati: 3, t: 'nero', linea: 0.6 });
        for (let i = 0; i <= 10; i++) { const e = i / 10; k.box(0.34, 0.07, 1.05, { x: M.lerp(a[0], b[0], e), y: M.lerp(a[1], b[1], e) - sin(e * PI) * 0.8, z: M.lerp(a[2], b[2], e), ry: 1.1, t: i % 2 ? 'carta/scuro' : 'chiaro/scuro' }); }
        for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2 + 0.1, x = z.piazza[0] + sin(a) * 4, y = z.piazza[1] + cos(a) * 4; if (i % 4 !== 1 && z.dentro(x, y, 0.5)) k.oggetto({ x, z: y }, () => { const s = 0.3 + (i % 3) * 0.08; k.prisma(4, s * 0.2, s * 0.14, s * 1.1, { t: 'carta' }); k.prisma(6, s * 0.9, 0.05, s * 0.6, { y: s * 1.05, t: 'carta/chiaro', luce: 1 }); }); }
        // sottobosco: funghi giganti e felci, bassi davanti
        z.semina({ n: 12, r: 12, passo: 1.4, evita: [[-2.6, -6.4, 2.8], [1.8, -2.6, 2.4], [-4.6, 0.6, 2.4]] }, (x, y, i, r) => k.oggetto({ x, z: y, ry: r() * 6 }, () => { const s = r.tra(0.5, 1.1); if (i % 3 === 0) { k.roccia(s * 0.8, { t: 'scuro/nero' }); return; } k.tubo([[0, 0, 0], [s * 0.1, s * 0.6, 0], [0, s * 1.1, 0]], s * 0.13, { lati: 4, t: 'carta/chiaro' }); k.tornito([[s * 0.75, s * 1.05], [s * 0.5, s * 1.4], [0, s * 1.6]], 6, { t: i % 2 ? 'tinta/nero' : 'carta/tinta', luce: i % 2 ? 0 : 0.6 }); k.prisma(6, s * 0.75, s * 0.2, 0.04, { y: s * 1.02, t: 'nero', linea: 0 }); }));
      });

      /* 2 · il lago nebbioso: una lastra larga, riva bianca e acqua nera e ferma; ne esce un braccio di pietra grande come
       * una casa, bracciale al polso e dita strette attorno a una spada puntata alla luna; cerchi sull'acqua, pietre da guado */
      A.zona(2, (z) => {
        k.macchia(RIVA.map(([x, y]) => [(x + 0.8) * 1.08 - 0.8, (y + 0.8) * 1.08 - 0.8]), { t: 'chiaro/tinta', alta: 0.04 }); k.macchia(RIVA, { t: 'nero', alta: 0.07 });
        const mano = [-1.9, -1.9];
        k.oggetto({ x: mano[0], z: mano[1], ry: 0.7, rz: 0.08, s: 1.45, rit: 0.5 }, () => {
          k.tubo([[0.1, -0.5, 0], [0.2, 1.4, 0], [0.05, 2.9, 0]], [1.2, 0.95, 0.85], { lati: 6, t: 'carta/tinta' });
          // il bracciale: fascia nera, filo chiaro, borchie
          k.prisma(6, 1.2, 1.14, 0.66, { x: 0.17, y: 0.86, t: 'nero' }); k.prisma(6, 1.27, 1.27, 0.12, { x: 0.17, y: 1.13, t: 'carta', linea: 0, luce: 0.5 });
          for (let i = 0; i < 6; i++) k.prisma(4, 0.16, 0, 0.3, { x: 0.17 + sin(i * 1.047 + 0.52) * 1.02, y: 1.3, z: cos(i * 1.047 + 0.52) * 1.02, rx: 1.2, ry: i * 1.047 + 0.52, t: 'chiaro/tinta' });
          k.tronco(1.75, 1.2, 2.15, 1.45, 1.9, { x: 0.05, y: 2.7, t: 'carta/tinta' }); // il palmo
          // quattro dita a falangi chiuse attorno all'elsa, il pollice di traverso
          for (let i = 0; i < 4; i++) { const y = 2.95 + i * 0.44, l = i === 3 ? 0.78 : i === 0 ? 0.9 : 1; k.tubo([[1, y, 0.3], [1 * l, y + 0.03, 1.32], [0.12 * l, y, 1.58], [-0.78 * l, y - 0.04, 1.22]], [0.26, 0.25, 0.22, 0.16], { lati: 5, t: i % 2 ? 'carta/chiaro' : 'carta/tinta' }); }
          k.tubo([[-0.95, 3, 0.1], [-1.25, 3.7, 0.9], [-0.7, 4.5, 1.52], [0.1, 4.8, 1.46]], [0.36, 0.32, 0.26, 0.18], { lati: 5, t: 'carta/chiaro' });
          // la spada: pomo sotto il pugno, guardia sopra, la lama più alta di tutto, col filo che di notte riluce
          k.prisma(4, 0, 0.45, 0.45, { y: 1.75, z: 0.85, t: 'nero' }); k.prisma(4, 0.45, 0.3, 0.42, { y: 2.2, z: 0.85, t: 'nero' }); k.prisma(6, 0.3, 0.3, 2.4, { y: 2.6, z: 0.85, t: 'tinta/nero' });
          k.sagoma([[-1.9, 4.95], [1.9, 4.95], [2.6, 4.4], [2.3, 5.45], [0.5, 5.6], [-0.5, 5.6], [-2.3, 5.45], [-2.6, 4.4]], 0.5, { z: 0.85, t: 'nero' });
          k.sagoma([[-0.62, 5.6], [0.62, 5.6], [0.5, 10.6], [0, 12.2], [-0.5, 10.6]], 0.26, { z: 0.85, t: 'carta/chiaro' }); k.box(0.2, 4.6, 0.34, { y: 5.7, z: 0.85, t: 'carta', linea: 0, luce: 1 });
        });
        // cerchi sull'acqua attorno al polso (solo dove c'è acqua)
        [2.3, 3.2, 4.1].forEach((r, i) => { for (let a = i * 0.4; a < 6.2; a += 0.52) { const ok = (b) => inAcqua(mano[0] + sin(b) * (r + 0.5), mano[1] + cos(b) * (r + 0.5)); if (ok(a) && ok(a + 0.4) && (i + Math.round(a / 0.52)) % 4) k.corona(r, r + 0.13, a, a + 0.42, { x: mano[0], z: mano[1], t: i % 2 ? 'chiaro' : 'carta', alta: 0.15 }); } });
        // le pietre del guado: dove i sentieri attraversano il lago
        const c2 = A.lastre[2].c; [1, 4].forEach((j) => { const v = A.via(2, j); for (let s = 1; s < 11; s++) { const x = M.lerp(v[0][0], v[1][0], s / 11) - c2[0], y = M.lerp(v[0][2], v[1][2], s / 11) - c2[1]; if (inAcqua(x, y)) k.prisma(6, 0.4, 0.48, 0.2, { x, z: y, ry: s * 1.3, t: s % 2 ? 'carta/chiaro' : 'chiaro/tinta' }); } });
        // sassi sulla riva, canne, la barca tirata in secco
        z.semina({ n: 9, r: 8, passo: 1.1, margine: 0.5, se: (x, y) => !inAcqua(x * 0.9, y * 0.9) }, (x, y, i, r) => k.roccia(r.tra(0.3, 0.7), { x, z: y, t: i % 2 ? 'nero' : 'chiaro/scuro' }));
        z.semina({ n: 12, r: 8, passo: 0.8, margine: 0.4, se: (x, y) => !inAcqua(x * 0.9, y * 0.9) }, (x, y, i, r) => k.oggetto({ x, z: y, vento: 1.5 }, () => { for (let j = 0; j < 4; j++) k.cono(0.05, r.tra(0.7, 1.5), { x: sin(j * 2) * 0.15, z: cos(j * 2) * 0.15, rz: (j - 1.5) * 0.1, lati: 3, t: j % 2 ? 'nero' : 'tinta/scuro', linea: 0.5 }); }));
        k.oggetto({ x: 4.6, z: -0.2, ry: -0.5, rz: 0.1 }, () => { k.sagoma([[-1.2, 0.6], [-0.9, 0], [0.9, 0], [1.3, 0.7]], 0.8, { t: 'tinta/nero' }); k.box(1.7, 0.05, 0.6, { y: 0.48, t: 'nero', linea: 0 }); });
      });

      /* 3 · le miniere: la bocca è una testa di pietra con le zanne; ne escono i binari con il carrello, e attorno
       * crescono cristalli a grappolo più alti delle pedine */
      A.zona(3, (z) => {
        z.segni({ n: 40, r: 14, t: 'tinta', verso: 0.3, lungo: 0.7 });
        k.oggetto({ x: 3.2, z: -5.6, ry: 0.42, rit: 0.5 }, () => {
          k.roccia(4.6, { y: 0.6, z: -3, piatta: 1.25, t: 'tinta/nero' }); k.roccia(3, { x: -3.6, y: 0.2, z: -2.4, piatta: 1.1, t: 'tinta/scuro' }); k.roccia(2.6, { x: 3.8, y: 0.2, z: -2, piatta: 1, t: 'scuro/nero' });
          k.tronco(1.6, 3, 1.9, 2.6, 3.4, { x: -2.6, z: -0.6, rz: -0.12, t: 'chiaro/scuro' }); k.tronco(1.6, 3, 1.9, 2.6, 3.4, { x: 2.6, z: -0.6, rz: 0.12, t: 'chiaro/scuro' });
          k.box(4.2, 3.6, 2.4, { z: -1, t: 'nero', linea: 0 });
          // la mascella di sopra: sporge, alza il muso; sotto, le zanne
          k.gruppo({ y: 3.2, z: -0.4, rx: -0.2 }, () => {
            k.tronco(7.6, 4.2, 6, 2.6, 2, { t: 'chiaro/tinta' }); k.tronco(4.6, 2.6, 2.8, 1.4, 1.5, { y: 2, z: -0.2, t: 'chiaro/tinta' });
            k.cuneo(2.2, 1.2, 1.8, { y: 1.9, z: 1.5, ry: PI, t: 'chiaro/scuro' });
            for (const s of [-1, 1]) { k.sagoma([[0, 0], [1.5, 0.3], [1.2, 0.8]], 0.3, { x: s * 1.3, y: 0.9, z: 2.05, sx: s, t: 'nero', linea: 0, luce: 1 }); k.tubo([[s * 2.6, 1.6, -0.4], [s * 3.9, 3, -0.8], [s * 4.3, 4.8, -0.4]], [0.6, 0.42, 0.05], { lati: 5, t: 'carta/chiaro' }); }
            [-2.9, -1.8, -0.6, 0.6, 1.8, 2.9].forEach((x, i) => k.prisma(4, 0, 0.42, i % 5 ? 1.2 : 1.9, { x, y: i % 5 ? -1.2 : -1.9, z: 1.7, t: 'carta/chiaro' }));
          });
          k.tronco(7, 2.4, 6.4, 1.6, 0.7, { z: 1.2, t: 'chiaro/tinta' }); [-2.8, -1.7, 1.7, 2.8].forEach((x, i) => k.prisma(4, 0.4, 0, i % 3 ? 1 : 1.5, { x, y: 0.7, z: 1.4, t: 'carta/chiaro' }));
        });
        // i binari escono dalla gola e piegano verso il bordo; il carrello è carico di cristalli
        const bin = [[2.9, -4.4], [2.2, -1.6], [0.2, 0.6], [-2.6, 1.4], [-6.4, 1.7]];
        k.nastro(bin, 1.5, { t: 'nero', alta: 0.05 }); for (const s of [-0.5, 0.5]) k.nastro(bin.map(([x, y], i) => { const p = bin[Math.max(0, i - 1)], q = bin[Math.min(4, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [x + ((q[1] - p[1]) / l) * s, y - ((q[0] - p[0]) / l) * s]; }), 0.14, { t: 'carta', alta: 0.1 });
        k.oggetto({ x: 0.5, z: 0.4, ry: -0.9 }, () => { k.tronco(1.1, 1.7, 1.5, 2.1, 1, { y: 0.4, t: 'chiaro/scuro' }); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.prisma(8, 0.34, 0.34, 0.14, { x: a * 0.62, y: 0.36, z: b * 0.6, rz: PI / 2, t: 'nero' }); k.gruppo({ y: 1.2, t: 'carta/chiaro', luce: 0.7 }, () => { cristallo(k, 1.3, 0.3, { rz: 0.2 }); cristallo(k, 1, 0.26, { x: 0.3, z: 0.4, rz: -0.4 }); cristallo(k, 0.9, 0.24, { x: -0.2, z: -0.5, rx: -0.4 }); }); });
        // i grappoli
        const grappolo = (x, y, s, ry) => k.oggetto({ x, z: y, ry, s }, () => { k.roccia(1.1, { t: 'nero', piatta: 0.5 }); k.gruppo({ t: 'carta/chiaro', luce: 0.7 }, () => { cristallo(k, 5.2, 0.62, { rz: 0.1 }); cristallo(k, 3.6, 0.5, { x: 0.5, rz: -0.5, rx: 0.2 }); cristallo(k, 3, 0.44, { x: -0.4, rz: 0.6, rx: -0.2 }); }); k.gruppo({ t: 'chiaro/tinta', luce: 0.5 }, () => { cristallo(k, 2.4, 0.4, { z: 0.5, rx: 0.6 }); cristallo(k, 2, 0.36, { z: -0.5, rx: -0.7, rz: 0.2 }); cristallo(k, 1.3, 0.3, { x: 0.8, z: 0.4, rz: -0.9 }); }); });
        grappolo(6, 0.6, 1.1, 0.4); grappolo(-2.4, -2.4, 0.8, 2); grappolo(4.6, 8.2, 0.5, 1); grappolo(-0.6, -9.4, 0.7, 3);
        z.semina({ n: 8, r: 11, passo: 1.4, evita: [[3.2, -5.6, 5.4], [6, 0.6, 2], [0.5, 0.4, 2]] }, (x, y, i, r) => (i % 2 ? k.cassa(r.tra(0.6, 0.9), { x, z: y, ry: r() * 3, t: 'chiaro/scuro' }) : k.oggetto({ x, z: y, ry: r() * 3, t: 'carta/chiaro', luce: 0.6 }, () => cristallo(k, r.tra(0.8, 1.6), 0.24, { rz: r.tra(-0.4, 0.4) }))));
        k.lampione(2.6, { x: -1.2, z: 3.6, ry: 2 });
      });

      /* 4 · la palude stregata: la capanna della strega cammina su due zampe storte; il calderone bolle; attorno
       * pozze chiare nel nero e alberi morti */
      A.zona(4, (z) => {
        z.semina({ n: 14, r: 13, passo: 1.9, quinta: true, evita: [[-2.6, -4.2, 3.4], [5, -1.4, 2.4]] }, (x, y, i, r) => k.secco(r.tra(2.6, 5.4), { x, z: y, ry: r() * 6, t: i % 3 ? 'nero' : 'carta/tinta' }));
        k.oggetto({ x: -2.6, z: -4.2, ry: 0.5, rit: 0.5 }, () => {
          for (const s of [-1, 1]) { k.tubo([[s * 0.8, 5.2, 0], [s * 1.5, 3.1, 0.9], [s * 0.9, 1.3, -0.3], [s * 1.2, 0.1, 0.3]], [0.36, 0.3, 0.24, 0.3], { lati: 5, t: 'carta/tinta' }); for (let j = -1; j <= 1; j++) k.tubo([[s * 1.2, 0.2, 0.3], [s * 1.2 + j * 0.7, 0.12, 1.3], [s * 1.2 + j * 1, 0.02, 1.9]], [0.24, 0.16, 0.03], { lati: 4, t: 'carta/tinta' }); k.tubo([[s * 1.2, 0.2, 0.3], [s * 1.25, 0.1, -0.7]], [0.22, 0.03], { lati: 4, t: 'carta/tinta' }); }
          k.gruppo({ y: 5, rz: 0.1, rx: -0.05 }, () => {
            k.box(3.6, 0.3, 3.4, { t: 'nero' }); k.tronco(2.7, 2.6, 3.4, 3.1, 2.5, { y: 0.3, t: 'carta/tinta' });
            k.tubo([[0, 2.7, 0], [0.1, 4.2, 0], [0.9, 5.7, 0.1], [2.2, 6.7, 0.2], [3, 6.5, 0.2]], [2.9, 1.6, 0.8, 0.3, 0.02], { lati: 4, fase: 0, t: 'tinta/nero', ry: PI / 4 });
            k.box(0.8, 1.5, 0.1, { x: -0.5, y: 0.4, z: 1.5, rx: -0.09, t: 'nero', linea: 0 }); k.prisma(8, 0.42, 0.42, 0.1, { x: 0.85, y: 1.6, z: 1.5, rx: PI / 2 - 0.09, t: 'chiaro', linea: 0, luce: 1 });
            k.gruppo({ ry: PI / 2 }, () => k.prisma(8, 0.42, 0.42, 0.1, { y: 1.5, z: 1.55, rx: PI / 2, t: 'chiaro', linea: 0, luce: 1 }));
            k.tubo([[-0.9, 3.6, -0.6], [-1, 5.2, -0.6], [-1.4, 6, -0.6]], [0.3, 0.26, 0.3], { lati: 4, t: 'nero' });
          });
          for (let i = 0; i < 7; i++) k.box(0.9, 0.08, 0.14, { x: -0.5, y: 0.5 + i * 0.7, z: 2 + (7 - i) * 0.22, t: 'nero', linea: 0.6 });
          for (const s of [-0.95, -0.05]) k.tubo([[s, 0, 3.6], [s, 5.2, 1.75]], 0.05, { lati: 3, t: 'nero', linea: 0.6 });
        });
        // il calderone sul fuoco
        k.oggetto({ x: 5, z: -1.4 }, () => { k.tornito([[0.5, 0.5], [1.35, 0.8], [1.7, 1.6], [1.4, 2.4], [1.6, 2.56], [1.3, 2.56], [1.2, 2.3]], 8, { t: 'nero' }); for (let i = 0; i < 3; i++) k.tubo([[sin(i * 2.1) * 1.1, 0.9, cos(i * 2.1) * 1.1], [sin(i * 2.1) * 1.5, 0, cos(i * 2.1) * 1.5]], 0.12, { lati: 4, t: 'nero' }); for (let i = 0; i < 5; i++) k.cono(0.26, 0.7 + (i % 2) * 0.3, { x: sin(i * 1.3) * 0.6, z: cos(i * 1.3) * 0.6, lati: 4, t: 'carta/chiaro', luce: 1, linea: 0.6 }); });
        // funghi, teschi di bestia sui pali, lapidi storte
        z.semina({ n: 9, r: 12, passo: 1.5, evita: [[-2.6, -4.2, 3.6], [5, -1.4, 2.4]] }, (x, y, i, r) => (i % 3 === 0 ? k.lapide({ x, z: y, ry: r() * 2, t: 'chiaro/scuro' }) : k.oggetto({ x, z: y, ry: r() * 6 }, () => { const s = r.tra(0.4, 0.8); k.tubo([[0, 0, 0], [s * 0.1, s * 0.7, 0], [0, s * 1.2, 0]], s * 0.12, { lati: 4, t: 'carta/chiaro' }); k.tornito([[s * 0.8, s * 1.1], [s * 0.5, s * 1.5], [0, s * 1.7]], 6, { t: 'chiaro/tinta', luce: 0.6 }); })));
      });

      /* 5 · il picco del drago: un dente di roccia nera più alto di tutto; attorno, lo scheletro del drago arrotolato fino
       * in cima, dove il teschio spalanca la bocca contro la luna */
      A.zona(5, (z) => {
        z.segni({ n: 40, r: 14, t: 'tinta', verso: -0.4, lungo: 0.9 });
        const Y = [0, 2.6, 5.6, 8.2, 10.4, 12], CX = [0, 0.3, -0.5, 0.2, 1, 1.9], CZ = [0, -0.2, 0.3, 0.5, 1.1, 1.9], RR = [4.9, 3.7, 2.7, 1.8, 1, 0.3];
        const su = (y, V) => { let i = 0; while (i < 4 && Y[i + 1] < y) i++; const e = M.clamp((y - Y[i]) / (Y[i + 1] - Y[i]), 0, 1); return M.lerp(V[i], V[i + 1], e); };
        k.oggetto({ x: 3.6, z: -6.2, rit: 0.6 }, () => {
          k.tubo(Y.map((y, i) => [CX[i], y - (i ? 0 : 0.3), CZ[i]]), RR, { lati: 5, t: 'scuro/nero' });
          k.tubo([[-3.6, -0.2, 1.4], [-3.9, 3, 1.2], [-3.2, 6.2, 0.8]], [2.2, 1.3, 0.1], { lati: 4, t: 'nero' }); k.tubo([[3.4, -0.2, -1.6], [4.2, 3.6, -1.8], [3.6, 8.2, -1.4]], [2.6, 1.5, 0.1], { lati: 4, t: 'nero' }); k.tubo([[1.6, -0.2, 3.6], [2, 2, 3.9], [1.7, 4.2, 3.6]], [1.6, 0.9, 0.1], { lati: 4, t: 'scuro/nero' });
          // la neve: cappucci di carta sulle guglie minori, lingue bianche ai piedi del dente
          k.tubo([[-3.74, 3.9, 1.1], [-3.2, 6.3, 0.8]], [1.1, 0.12], { lati: 4, t: 'carta/chiaro' }); k.tubo([[4.1, 5.2, -1.7], [3.6, 8.3, -1.4]], [1.14, 0.12], { lati: 4, t: 'carta/chiaro' }); k.tubo([[1.9, 2.7, 3.8], [1.7, 4.3, 3.6]], [0.74, 0.12], { lati: 4, t: 'carta/chiaro' });
          // vene di brace nella roccia
          for (let i = 0; i < 7; i++) { const y = 1 + i * 1.45, a = 0.5 + i * 0.9; k.gruppo({ x: su(y, CX) + sin(a) * su(y, RR) * 0.84, y, z: su(y, CZ) + cos(a) * su(y, RR) * 0.84, ry: a }, () => k.sagoma([[0, 0], [0.16, 0.7], [-0.1, 1.2], [0.1, 1.9], [-0.06, 1.2], [-0.24, 0.7]], 0.3, { t: 'carta', linea: 0, luce: 1 })); }
          // la spina: dalla coda a terra fino al collo, due giri e mezzo attorno al dente
          const S = [], n = 44; for (let i = 0; i <= n; i++) { const e = i / n, y = 0.5 + Math.pow(e, 1.15) * 11.4, a = 2.2 - e * 15.2, q = su(y, RR) + 0.5 + Math.pow(1 - e, 4) * 4.6; S.push([su(y, CX) + sin(a) * q, y, su(y, CZ) + cos(a) * q, a]); }
          k.tubo(S.map((p) => p.slice(0, 3)), S.map((p, i) => 0.1 + sin((i / n) * PI) * 0.26), { lati: 4, t: 'carta/chiaro' });
          S.forEach((p, i) => { if (i < 2 || i > n - 1) return; const e = i / n, g = sin(e * PI); k.gruppo({ x: p[0], y: p[1], z: p[2], ry: p[3] }, () => {
            k.prisma(4, 0.16 + g * 0.16, 0, 0.5 + g * 0.9, { rx: PI / 2 - 0.5, t: 'carta/chiaro' });
            if (e > 0.42 && e < 0.86 && i % 4 === 1) for (const s of [-1, 1]) k.tubo([[0, s * 0.1, 0.1], [0, s * 1, 0.9 + g * 0.5], [0, s * 2, 0.8 + g * 0.3], [0, s * (2.5 + g * 0.5), 0.1]], [0.16, 0.13, 0.09, 0.03], { lati: 4, t: 'carta/chiaro' }); }); });
          // il teschio: sta sulla punta, guarda la piazza a bocca aperta
          k.gruppo({ x: 2.1, y: 12.3, z: 2.2, ry: 0.5, rx: 0.3, s: 0.9 }, () => {
            k.tronco(2.6, 2.4, 2, 1.7, 1.7, { y: -0.2, z: -1, t: 'carta/chiaro' });
            k.tronco(2.4, 1.5, 1, 0.7, 3.8, { rx: PI / 2, y: 0.75, z: -0.2, t: 'carta/chiaro' });
            k.tronco(1.9, 0.5, 0.8, 0.3, 3.4, { rx: PI / 2 + 0.5, y: -0.3, z: -0.4, t: 'chiaro/tinta' });
            for (const s of [-1, 1]) { k.box(0.16, 0.62, 0.8, { x: s * 1.18, y: 0.5, z: 0.1, rz: s * -0.2, t: 'nero', linea: 0, luce: 1 });
              k.tubo([[s * 1, 1.2, -1.2], [s * 1.9, 2.4, -2.6], [s * 2.1, 4.3, -3.6], [s * 1.7, 6, -3.4]], [0.5, 0.42, 0.26, 0.03], { lati: 5, t: 'carta/chiaro' });
              k.tubo([[s * 1.2, 0.2, -1.2], [s * 2.2, 0, -2.2], [s * 2.6, 0.5, -3.2]], [0.3, 0.2, 0.03], { lati: 4, t: 'carta/chiaro' });
              for (let i = 0; i < 4; i++) k.prisma(4, 0, 0.2, 0.75 - i * 0.08, { x: s * (0.8 - i * 0.13), y: -0.7, z: 0.6 + i * 0.7, t: 'carta' }); }
            for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.gruppo({ rx: 0.5, y: -0.3, z: -0.4 }, () => k.prisma(4, 0.16, 0, 0.55, { x: s * (0.7 - i * 0.1), y: 0.2, z: 0.7 + i * 0.55, t: 'carta' }));
          });
        });
        z.semina({ n: 10, r: 11, passo: 1.5, evita: [[3.6, -6.2, 6.4]] }, (x, y, i, r) => k.oggetto({ x, z: y, ry: r() * 6 }, () => (i % 3 ? k.prisma(5, r.tra(0.4, 0.8), 0.1, r.tra(0.8, 2), { rz: r.tra(-0.3, 0.3), t: i % 2 ? 'nero' : 'scuro/nero' }) : k.tubo([[0, 0, 0], [0.3, 0.9, 0], [0.9, 1.2, 0]], [0.16, 0.12, 0.03], { lati: 4, t: 'carta/chiaro' }))));
        [[-3.4, 2.6, 2.6], [5.6, 4, 1.8], [-5.4, -3.2, 2]].forEach(([x, y, r]) => { if (z.dentro(x, y, r)) k.chiazza(r, { x, z: y, t: 'carta', lunga: 1.4, alta: 0.04 }); });
      });

      /* 6 · l'altare delle armi: un'incudine scolpita grande come un carro, spaccata in due dallo spadone più alto di tutti
       * che ci è rimasto conficcato; la crepa brucia ancora e la sua luce corre a terra fino alla corona di spade */
      A.zona(6, (z) => {
        const c = [-0.2, 1]; k.chiazza(4.4, { x: c[0], z: c[1], t: 'nero', lati: 15 }); k.corona(4.9, 5.14, 0, PI * 2, { x: c[0], z: c[1], t: 'chiaro', alta: 0.07 }); k.corona(2.9, 3.02, 0, PI * 2, { x: c[0], z: c[1], t: 'tinta', alta: 0.07 });
        z.segni({ n: 40, r: 14, t: 'tinta', lungo: 0.6 });
        // la corona: lame di carta alte dietro e ai lati, basse davanti; a ognuna arriva una crepa di luce
        [[2.75, 8.2], [3.5, 10], [4.25, 8.6], [5, 10.8], [5.75, 7.4], [0.2, 4], [2.05, 5.6]].forEach(([a, h], i) => k.gruppo({ x: c[0], z: c[1], ry: a }, () => {
          k.macchia([[-0.2, 2.9], [0.26, 3.2], [-0.1, 3.7], [0.2, 4.25], [-0.26, 3.75], [0, 3.25]], { t: 'carta', alta: 0.09, luce: 1 });
          k.gruppo({ z: 4.4 }, () => spada(k, h, { y: -h * 0.1, rx: 0.2 + (i % 3) * 0.09, rz: i % 2 ? 0.1 : -0.08, ry: 0.5 + i, rit: 0.4 + i * 0.05, lama: i % 2 ? 'carta/chiaro' : 'carta/tinta', sguscio: 'carta', luce: 0.8 })); }));
        for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2 + 0.26; k.gruppo({ x: c[0] + sin(a) * 3.95, z: c[1] + cos(a) * 3.95, ry: a }, () => k.macchia(i % 2 ? [[-0.3, -0.5], [0.3, -0.5], [0, 0.5]] : [[-0.34, -0.3], [0.34, -0.3], [0.34, 0.3], [-0.34, 0.3]], { t: 'chiaro', alta: 0.08 })); }
        // l'incudine: ferro scuro su un basamento chiaro; due metà che si aprono, corno da una parte e tallone dall'altra,
        // rune incise che ardono; in mezzo la luce, e lo spadone che l'ha spaccata
        k.oggetto({ x: c[0], z: c[1], ry: 0.75, rit: 0.45 }, () => {
          k.prisma(6, 3.5, 3.2, 0.4, { t: 'nero' }); k.prisma(6, 2.9, 2.75, 0.34, { y: 0.4, t: 'carta/chiaro' });
          k.macchia([[0, 2.5], [0.34, 0.5], [2.3, 0.9], [0.5, 0], [2.3, -0.9], [0.34, -0.5], [0, -2.5], [-0.34, -0.5], [-2.3, -0.9], [-0.5, 0], [-2.3, 0.9], [-0.34, 0.5]], { alta: 0.76, t: 'carta', luce: 1 });
          const P = [[0.1, 0], [2, 0], [2, 0.5], [0.9, 0.95], [0.75, 1.75], [2.5, 2.2], [2.7, 3], [0.1, 3], [0.42, 2.2], [0.05, 1.5], [0.36, 0.8]], Q = [[-0.1, 0], [-0.36, 0.8], [-0.05, 1.5], [-0.42, 2.2], [-0.1, 3], [-2.4, 3], [-5.2, 2.86], [-2.4, 2.15], [-0.75, 1.75], [-0.9, 0.95], [-2, 0.5], [-2, 0]];
          for (const s of [-1, 1]) k.gruppo({ x: s * 0.62, y: 0.74, rz: -s * 0.13 }, () => { k.sagoma(s > 0 ? P : Q, 2, { t: 'tinta/nero' }); k.box(s > 0 ? 2.5 : 2.3, 0.14, 2.12, { x: s * (s > 0 ? 1.4 : 1.3), y: 3, t: 'chiaro/tinta', linea: 0.6 }); k.box(2, 0.22, 2.12, { x: s * 1.05, y: 0, t: 'nero', linea: 0.6 });
            for (let i = 0; i < 3; i++) for (const f of [-1, 1]) k.sagoma(i % 2 ? [[-0.12, 0], [0.12, 0], [0.12, 0.5], [-0.12, 0.5]] : [[-0.16, 0], [0.16, 0.1], [0, 0.56]], 0.06, { x: s * (0.82 + i * 0.52), y: 2.32, z: f * 1.01, t: 'carta', linea: 0, luce: 1 }); });
          k.sagoma([[-0.56, 0], [0.56, 0], [1, 3.2], [0.4, 2.4], [0, 3.6], [-0.4, 2.6], [-1, 3.2]], 2.16, { y: 0.74, t: 'carta', linea: 0, luce: 1 });
          k.gruppo({ y: 1.3, ry: -0.55, rz: 0.05, rx: -0.04 }, () => {
            k.sagoma([[0, -1], [0.55, 0.6], [0.74, 9.6], [-0.74, 9.6], [-0.55, 0.6]], 0.36, { t: 'carta/chiaro' }); k.box(0.26, 8, 0.44, { y: 1.3, t: 'chiaro/tinta', linea: 0 }); k.box(0.26, 4.4, 0.46, { y: 1.3, t: 'carta', linea: 0, luce: 1 });
            k.sagoma([[0, 1.6], [1.1, 2], [2.5, 2.9], [1.3, 3.1], [2.2, 4.9], [1.1, 4.2], [1, 6.6], [0, 5], [-1, 6.2], [-1.1, 4.2], [-2.3, 5.2], [-1.3, 3.1], [-2.6, 2.7], [-1.1, 2]], 0.08, { z: -0.24, t: 'carta', linea: 0.6, luce: 1 });
            k.sagoma([[-0.74, 9.5], [0.74, 9.5], [2.6, 9.6], [3.4, 10.6], [2.4, 10.25], [0.6, 10.5], [0, 10.2], [-0.6, 10.5], [-2.4, 10.25], [-3.4, 10.6], [-2.6, 9.6]], 0.6, { t: 'nero' });
            k.prisma(6, 0.34, 0.27, 2.7, { y: 10.3, t: 'tinta/nero' }); for (let i = 0; i < 3; i++) k.prisma(6, 0.37, 0.37, 0.14, { y: 10.8 + i * 0.75, t: 'nero', linea: 0 });
            k.prisma(4, 0, 0.62, 0.6, { y: 13, t: 'nero' }); k.prisma(4, 0.62, 0, 0.75, { y: 13.6, t: 'nero' }); });
        });
        // crepe nel terreno dal colpo, armi minori piantate qua e là, scudi
        k.gruppo({ x: c[0], z: c[1], ry: 0.75 }, () => { k.macchia([[-0.16, 1.5], [0.2, 2.2], [-0.1, 2.9], [0.3, 4.6], [0, 3], [-0.3, 2.2]], { t: 'carta', alta: 0.1, luce: 1 }); k.macchia([[0.1, -1.5], [-0.24, -2.4], [0.1, -3.2], [-0.1, -4.5], [-0.14, -3.1], [-0.34, -2.4], [-0.2, -1.5]], { t: 'carta', alta: 0.1, luce: 1 }); });
        z.semina({ n: 9, r: 11, passo: 1.6, evita: [[c[0], c[1], 5.6]] }, (x, y, i, r) => (i % 3 === 2 ? k.oggetto({ x, z: y, ry: r() * 6, rx: -0.5 }, () => { k.prisma(8, 0.6, 0.6, 0.12, { rx: PI / 2, y: 0.6, t: 'carta/chiaro' }); k.prisma(8, 0.2, 0.1, 0.12, { rx: PI / 2, y: 0.6, z: 0.12, t: 'nero' }); }) : spada(k, r.tra(1.8, 2.8), { x, y: -0.3, z: y, ry: r() * 6, rz: r.tra(-0.4, 0.4), rx: r.tra(-0.3, 0.3), lama: 'carta/chiaro' })));
      });
    },
    vivo(A) {
      const L = A.L, z0 = A.lastre[0], z5 = A.lastre[5], z1 = A.lastre[1], z4 = A.lastre[4];
      // il lago e le pozze della palude
      A.acqua(2, { toni: ['nero', 'scuro', 'carta', 'nero'], corsa: 0.25 }, (k) => k.macchia(RIVA.map(([x, y]) => [(x + 0.8) * 0.985 - 0.8, (y + 0.8) * 0.985 - 0.8]), { alta: 0.1 }));
      A.acqua(4, { toni: ['chiaro', 'tinta', 'carta', 'scuro'], corsa: 0.3 }, (k) => { [[-7, 0.6, 2.4], [3.6, -6.4, 2.2], [-1.6, 4, 1.4], [5.4, 3, 1.6], [0.6, -8.4, 1.5]].forEach(([x, y, r]) => k.chiazza(r, { x, z: y, lunga: 1.3, alta: 0.07 })); });
      // la cima della torre: galleggia sopra al troncone, storta, e dondola piano; sotto ha i conci strappati
      const cima = A.mobile(0, { x: 6.1, y: 12.4, z: 2.9, ry: 0.5 }, (k) => {
        k.prisma(8, 0.6, 2.1, 1.5, { y: -1.5, t: 'chiaro/scuro' }); for (let i = 0; i < 6; i++) { const a = i * 1.1; k.prisma(4, 0, 0.5, 1 + (i % 2) * 0.9, { x: sin(a) * 1.3, z: cos(a) * 1.3, y: -2.3 - (i % 2) * 0.7, t: 'carta/scuro' }); }
        k.prisma(8, 2.1, 2, 2.8, { t: 'carta/scuro' }); conci(k, 2.1, 2, 0, 2.8, 4, 3);
        for (let i = 0; i < 4; i++) k.gruppo({ ry: ((i * 2 + 0.5) / 8) * PI * 2 }, () => finestra(k, 0.8, 1.9));
        k.prisma(8, 2.3, 3, 0.55, { y: 2.8, t: 'nero' }); k.prisma(8, 3, 3, 0.4, { y: 3.35, t: 'chiaro/scuro' });
        for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * PI * 2; k.box(0.9, 0.75, 0.4, { x: sin(a) * 2.62, z: cos(a) * 2.62, y: 3.75, ry: a, t: 'carta/scuro' }); }
        k.tubo([[0, 3.75, 0], [0, 5.2, 0], [0.35, 6.6, 0], [1.2, 7.8, 0]], [2.3, 1.3, 0.55, 0.03], { lati: 8, t: 'tinta/nero' });
      });
      cima.rotation.z = 0.24;
      const pezzi = A.mobile(0, { x: 6.5, y: 9.6, z: 2.7 }, (k) => { for (let i = 0; i < 12; i++) { const a = i * 1.9, q = 0.9 + (i % 4) * 0.8; k.gruppo({ x: sin(a) * q, y: (i / 12) * 2.8 - 1.2, z: cos(a) * q, rx: i, rz: i * 2 }, () => k.box(0.55 + (i % 2) * 0.3, 0.36, 0.45, { t: i % 3 ? 'carta/scuro' : 'chiaro/scuro' })); } });
      // la brodaglia che ribolle nel calderone
      const brodo = A.mobile(4, { x: 5, y: 2.5, z: -1.4, ombra: false }, (k) => { k.prisma(8, 1.3, 1.3, 0.08, { t: 'chiaro', luce: 1, linea: 0 }); k.sfera(0.36, { x: 0.4, y: -0.1, t: 'carta', luce: 1, dett: 0 }); k.sfera(0.26, { x: -0.5, z: 0.3, y: -0.1, t: 'carta', luce: 1, dett: 0 }); k.sfera(0.2, { x: 0.1, z: -0.6, y: -0.06, t: 'carta', luce: 1, dett: 0 }); });
      /* il drago: gira lento attorno all'isola. Coda che serpeggia, collo a esse, corna, zampe raccolte; ogni ala è in due
       * pezzi (braccio e mano) con le dita nere e la membrana tinta tesa in mezzo, a festoni */
      const drago = A.mobile(-1, { y: 20, s: 0.8, ombra: false }, (k) => { k.gruppo({ t: 'nero' }, () => {
        k.tubo([[0.3, 0.5, -9.4], [0.7, 0.2, -7.6], [-0.5, 0, -5.6], [0.2, -0.1, -3.6], [0, 0, -1.6], [0, 0.2, 0.4], [0, 0.5, 1.6]], [0.03, 0.16, 0.32, 0.55, 0.95, 1.05, 0.7], { lati: 6 });
        k.tubo([[0, 0.5, 1.4], [0.3, 1.5, 2.6], [-0.2, 2.6, 3], [0, 3.3, 3.9], [0, 3, 4.9]], [0.7, 0.5, 0.4, 0.36, 0.42], { lati: 5 });
        k.gruppo({ y: 3, z: 4.8, rx: 0.25 }, () => { k.tronco(0.9, 0.8, 0.36, 0.3, 2, { rx: PI / 2 }); k.tronco(0.6, 0.3, 0.2, 0.14, 1.7, { rx: PI / 2 + 0.45, y: -0.25 });
          for (const s of [-1, 1]) { k.tubo([[s * 0.3, 0.3, 0], [s * 0.7, 0.9, -1], [s * 0.8, 1.7, -1.8]], [0.2, 0.13, 0.02], { lati: 4 }); k.box(0.1, 0.16, 0.3, { x: s * 0.42, y: 0.16, z: 0.5, t: 'carta', luce: 1, linea: 0 }); } });
        for (let i = 0; i < 7; i++) k.prisma(3, 0.24, 0, 0.75 - Math.abs(i - 4) * 0.08, { y: 0.4 + (i < 5 ? i * 0.12 : 0.5), z: -4.6 + i * 0.85, rx: -0.4 });
        k.sagoma([[0, 0], [1, 0.8], [0, 2.4], [-1, 0.8]], 0.08, { rx: -PI / 2, x: 0.3, y: 0.5, z: -9.1 });
        for (const s of [-1, 1]) { k.tubo([[s * 0.7, -0.5, -2.2], [s * 1, -1.3, -3], [s * 0.9, -1.5, -4.2]], [0.36, 0.24, 0.06], { lati: 4 }); k.tubo([[s * 0.6, -0.5, 0.6], [s * 0.8, -1.2, 0], [s * 0.7, -1.3, 1]], [0.26, 0.18, 0.05], { lati: 4 }); } }); });
      const due = (f) => f.concat(f.map((t) => t.slice().reverse())), O = [0, 0, 0];
      const ala = (s) => { const E = [s * 2.6, 0.7, 0.9], W = [s * 5, 0.3, 1.8], F3 = [s * 4.6, 0, -4.8], Cb = [s * 2.5, 0, -3], B = [0, -0.1, -4.6];
        const braccio = A.mobile(-1, { dove: drago, x: s * 0.7, y: 0.6, z: 0.6, ombra: false }, (k) => { k.facce(due([[O, E, Cb], [E, W, Cb], [W, F3, Cb], [O, Cb, B]]), { t: 'tinta/scuro' }); k.tubo([O, E, W], [0.34, 0.24, 0.16], { lati: 4, t: 'nero' }); k.tubo([W, F3], [0.14, 0.03], { lati: 3, t: 'nero' }); });
        const mano = A.mobile(-1, { dove: braccio, x: W[0], y: W[1], z: W[2], ombra: false }, (k) => { const F1 = [s * 6.4, -0.1, -1.8], F2 = [s * 3.8, -0.2, -5.6], G3 = [-s * 0.4, -0.3, -6.6], C12 = [s * 4, -0.1, -3], C23 = [s * 1.5, -0.2, -4.6];
          k.facce(due([[O, G3, C23], [O, C23, F2], [O, F2, C12], [O, C12, F1]]), { t: 'tinta/scuro' }); for (const F of [F1, F2, G3]) k.tubo([O, F], [0.15, 0.03], { lati: 3, t: 'nero' }); k.tubo([O, [s * 0.3, 0.3, 1]], [0.12, 0.02], { lati: 3, t: 'nero' }); });
        return [braccio, mano, s]; };
      const ali = [ala(-1), ala(1)];
      // brace che sale dal picco, lucciole tra gli alberi, il fumo della palude
      M.polvere(L, { tipo: 'brace', n: 110, area: [11, 20, 11], centro: [z5.c[0] + 3.6, z5.y + 9, z5.c[1] - 6], vel: [0.3, 2.2, 0.1], grande: 0.2, toni: ['carta', 'chiaro', 'carta', 'tinta'], dove: A.gruppi[5] });
      const lucc = M.polvere(L, { tipo: 'lucciole', n: 90, area: [13, 8, 18], centro: [z1.c[0] - 1, z1.y + 4.5, z1.c[1] - 1], vel: [0.2, 0.3, 0.2], grande: 0.2, toni: ['carta', 'carta', 'chiaro', 'carta'], dove: A.gruppi[1] });
      M.polvere(L, { tipo: 'bolle', n: 26, area: [2.4, 5, 2.4], centro: [z4.c[0] + 5, z4.y + 5, z4.c[1] - 1.4], vel: [0.2, 1.3, 0], grande: 0.3, toni: ['chiaro', 'carta', 'chiaro', 'tinta'], dove: A.gruppi[4] });
      return { ora(n) { lucc.userData.quanta = 0.25 + n * 0.75; }, aggiorna(dt, t) {
        cima.position.y = z0.y + 12.4 + sin(t * 0.5) * 0.3; cima.rotation.z = 0.24 + sin(t * 0.33) * 0.035; cima.rotation.y = 0.5 + sin(t * 0.21) * 0.08;
        pezzi.rotation.y = t * 0.1; pezzi.position.y = z0.y + 9.6 + sin(t * 0.7 + 1) * 0.25;
        brodo.rotation.y = t * 0.8; brodo.scale.y = 1 + sin(t * 5) * 0.5;
        // il volo: battito lento, la mano dell'ala arriva in ritardo, il corpo sale quando le ali scendono
        const a = -t * 0.12 + 2.33, f = t * 1.5, su = 0.12 + sin(f) * 0.42, punta = -0.1 + sin(f - 1) * 0.55;
        drago.position.set(-3 + sin(a) * 9, 19 + sin(t * 0.23) * 1.2 - sin(f) * 0.45, -5 + cos(a) * 9); drago.rotation.y = a - PI / 2; drago.rotation.z = -0.22; drago.rotation.x = sin(f - 0.6) * 0.05;
        for (const w of ali) { w[0].rotation.z = w[2] * su; w[1].rotation.z = w[2] * punta; }
      } };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
