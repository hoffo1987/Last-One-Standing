/* Last One Standing — Città degli Infetti (src/mondo/arene/zombie.js).
 * Il colosso: un titano infetto si è tirato su da sotto la città. Una mano sfonda il bordo dell'isola, l'altra tiene in pugno
 * un vagone della metropolitana. Sotto, ogni quartiere è una cosa sola, enorme e fuori posto. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const AZ = 0.62, X0 = -21, Z0 = -27.5, S = 1.42;                                   // dove sta il colosso: dietro, rivolto alla camera di base
  const vagone = (k, l, n) => { k.tronco(3, l, 2.5, l, 3, { t: 'carta/tinta' }); k.box(3.12, 0.95, l * 0.94, { y: 1.35, t: 'nero', linea: 0 }); for (let i = 0; i < n; i++) k.box(3.2, 0.66, l / n * 0.56, { y: 1.5, z: (i + 0.5) * (l / n) - l / 2, t: 'chiaro/tinta', linea: 0, luce: 1 }); k.box(3.2, 0.3, l * 0.98, { y: 0.55, t: 'tinta/nero', linea: 0 }); };
  const PELLE = 'tinta/nero', OSSO = 'carta/chiaro';
  // una mano: palmo e quattro dita che si chiudono di "c" radianti attorno all'asse x e si aprono a ventaglio di "v"; z avanti, y dorso.
  // Ogni dito finisce in un artiglio d'osso, così le dita si contano anche da lontano
  const mano = (k, c, t, v) => { v = v || 0; k.arto([[0, 0, -2.2], [0, 0.1, 0], [0, 0, 2.2]], [[1.5, 1.1], [2.3, 1.05], [2.5, 0.8]], { t });
    for (let i = 0; i < 4; i++) { const x = -1.95 + i * 1.3, g = (i - 1.5) * v, p = [[x, 0, 1.9]]; let a = 0; for (let j = 0; j < 4; j++) { a += c; const l = [2, 1.7, 1.3, 1.5][j] * (i === 0 || i === 3 ? 0.84 : 1), q = p[p.length - 1], n = Math.cos(a) * l; p.push([q[0] + x * 0.05 + Math.sin(g) * n, q[1] - Math.sin(a) * l, q[2] + Math.cos(g) * n]); } k.arto(p.slice(0, 4), [0.7, 0.66, 0.6, 0.48], { t, lati: 6 }); k.arto(p.slice(3), [0.46, 0.05], { t: OSSO, lati: 5 }); }
    k.arto([[1.7, -0.2, -1], [3.6, -0.6 - c, 0.5], [4.4 + v, -1 - c * 1.6, 1.9]], [0.85, 0.7, 0.5], { t, lati: 6 }); k.arto([[4.4 + v, -1 - c * 1.6, 1.9], [4.6 + v, -1.4 - c * 2, 3.2]], [0.46, 0.05], { t: OSSO, lati: 5 }); };

  M.arena('zombie', {
    terra: 'scuro/nero', bordo: 'carta/chiaro', fianco: 'nero', fianco2: 'scuro/nero', sentiero: 'carta', ponte: 'carta/scuro', segno: 'carta', bandiere: ['tinta/nero', 'carta/chiaro'], linea: 2.2,
    cielo: { dipinto: null, disegno: 'lama', piega: [-0.62, -0.1, 1.2], disco: [-0.06, 0.2, 0.34] }, sole: [0.72, 0.55, 0.28], luna: [-0.35, 0.6, 0.62],
    pose: { base: { o: [-5, 7.6, -7], r: 112, az: AZ, el: 0.42, fov: 30, asp: 1.3 }, bassa: { o: [-4, 8.4, -6], r: 94, az: 0.44, el: 0.22, fov: 30, asp: 1.3 }, alta: { o: [-1, 0, -2], r: 100, az: AZ, el: 0.95, fov: 30, asp: 1.2 } },
    zone: [
      { alta: 2.6, terra: 'carta/chiaro', segno: 'nero', bordo: 'tinta/nero', piazza: [1.6, 1.6, 3.1] },       // ospedale
      { alta: 0, terra: 'tinta/scuro', segno: 'nero', piazza: [-0.6, 2.2, 3.2] },                                // centro commerciale
      { alta: -1.4, terra: 'nero', piazza: [2.6, 1, 2.9] },                                                      // metropolitana
      { alta: 4.4, terra: 'tinta/nero', segno: 'nero', piazza: [-1.6, 1.4, 3] },                                 // scuola
      { alta: 1.2, terra: 'nero', piazza: [0.8, 1.6, 2.7] },                                                     // polizia
      { alta: 3.2, terra: 'carta/scuro', segno: 'nero', piazza: [0.4, 2.2, 3] },                                 // periferia
      { alta: -0.4, terra: 'scuro/nero', piazza: [0.6, 1.2, 3.2] },                                              // piazza
    ],
    costruisci(k, A) {
      // OSPEDALE — l'edificio è la croce: una croce alta dodici metri, piantata storta
      A.zona(0, (z) => {
        k.oggetto({ x: -2.6, z: -2.4, ry: AZ, rz: 0.09 }, () => {
          k.sagoma([[-2, 0], [2, 0], [2, 4.4], [5.4, 4.4], [5.4, 8.2], [2, 8.2], [2, 12], [-2, 12], [-2, 8.2], [-5.4, 8.2], [-5.4, 4.4], [-2, 4.4]], 3.2, { t: 'carta/tinta' });
          k.sagoma([[-0.75, 1.2], [0.75, 1.2], [0.75, 5.5], [4.2, 5.5], [4.2, 7.1], [0.75, 7.1], [0.75, 10.8], [-0.75, 10.8], [-0.75, 7.1], [-4.2, 7.1], [-4.2, 5.5], [-0.75, 5.5]], 3.32, { t: 'tinta/nero', linea: 0.8, luce: 0.9 });
          k.box(2, 1.9, 0.3, { z: 1.7, t: 'nero', linea: 0 }); });
        k.oggetto({ x: 5.2, z: -3.4, ry: 0.9 }, () => { k.box(1.7, 1.7, 3.6, { t: 'carta/chiaro' }); k.box(1.76, 0.4, 3.66, { y: 0.8, t: 'tinta/nero', linea: 0 }); k.box(1, 0.4, 0.5, { y: 1.7, z: 1.1, t: 'tinta', luce: 1 }); });
        z.segni({ n: 26, t: 'nero', lungo: 1.3, largo: 0.16 });
      });
      // CENTRO COMMERCIALE — un carrello della spesa grande come un palazzo, finito su un fianco
      A.zona(1, (z) => {
        k.oggetto({ x: 1.4, z: -3.2, ry: AZ - 0.55, rz: -0.2, y: 0.5 }, () => {
          const g = (x, y, z2) => [x * (1 + y * 0.055), y + 2.2, z2 * (1 + y * 0.05)], f = (p, r, t) => k.tubo(p, r || 0.15, { t: t || 'carta/chiaro', lati: 4 });
          for (let y = 0; y <= 4; y += 1) f([g(-3.4, y, 2), g(3.4, y, 2), g(3.4, y, -2), g(-3.4, y, -2), g(-3.4, y, 2)], y === 4 ? 0.26 : 0.12);
          for (let x = -3.4; x < 3.5; x += 1.13) for (const l of [2, -2]) f([g(x, 0, l), g(x, 4, l)], 0.12);
          for (let l = -1; l <= 1; l += 1) { f([g(3.4, 0, l), g(3.4, 4, l)], 0.12); f([g(-3.4, 0, l), g(-3.4, 4, l)], 0.12); }
          k.box(7, 0.2, 4, { y: 2.1, t: 'nero' }); f([[-4, 6.2, 2.2], [-5.6, 7.4, 2.2], [-5.6, 7.4, -2.2], [-4, 6.2, -2.2]], 0.3, 'tinta/nero');
          for (const [a, b] of [[-2.6, 1.6], [2.6, 1.6], [-2.6, -1.6], [2.6, -1.6]]) { f([[a, 2.1, b], [a, 0.7, b]], 0.18, 'nero'); k.gruppo({ x: a, y: 0.62, z: b, rx: Math.PI / 2, rz: 0.3 }, () => k.anello(0.44, 0.24, { t: 'nero', giri: 9 })); }
          k.box(2.2, 3.4, 1.6, { x: -1, y: 2.4, z: 0.2, rz: 0.2, t: 'tinta/nero' }); k.box(1.4, 4.6, 1.2, { x: 1.4, y: 2.4, z: -0.6, rz: -0.16, t: 'scuro/nero' }); });
        z.segni({ n: 22, t: 'nero', lungo: 2.2, largo: 0.14, verso: AZ });
      });
      // METROPOLITANA — la bocca nel terreno e il convoglio che esce come un serpente
      A.zona(2, () => {
        k.oggetto({ x: -3.6, z: 0.4, ry: 0.35 }, () => { k.box(5.4, 0.7, 6, { t: 'carta/scuro' }); k.box(4, 0.75, 5.2, { z: 0.6, t: 'nero', linea: 0 }); k.arco(4.2, 4.4, 0.9, { z: -2.2, prof: 1.2, t: 'carta/tinta' }); });
        k.oggetto({ x: -3.9, z: -0.4, ry: 0.35, rx: -0.5, y: -0.4 }, () => vagone(k, 7, 4));
        k.oggetto({ x: 6.4, z: -1.6, ry: AZ, s: 0.8 }, () => { k.tubo([[0, 0, 0], [0, 5.2, 0]], 0.2, { t: 'nero' }); k.prisma(20, 1.7, 1.7, 0.5, { y: 6.4, rx: Math.PI / 2, z: -0.25, t: 'tinta/nero' }); k.sagoma([[-0.9, -0.9], [-0.9, 0.9], [-0.4, 0.9], [0, 0.1], [0.4, 0.9], [0.9, 0.9], [0.9, -0.9], [0.45, -0.9], [0.45, 0.1], [0, -0.7], [-0.45, 0.1], [-0.45, -0.9]], 0.1, { y: 6.4, z: 0.32, t: 'carta', linea: 0, luce: 1 }); });
      });
      // SCUOLA — lo scuolabus conficcato nel cortile, muso in giù
      A.zona(3, (z) => {
        k.oggetto({ x: 5, z: -2.6, ry: AZ + 0.5, rz: -0.24, s: 0.92 }, () => { k.tronco(3.4, 3, 3.5, 3.1, 9.6, { y: -0.6, t: 'chiaro/nero' }); k.box(3.62, 0.35, 3.24, { y: 0.9, t: 'nero', linea: 0 }); for (let i = 0; i < 6; i++) k.box(3.64, 0.86, 1.2, { y: 2 + i * 1.2, z: 0.62, t: 'nero', linea: 0, luce: i % 2 ? 0.9 : 0 }); k.box(0.24, 8.4, 3.3, { x: 0, y: 0.4, t: 'nero', linea: 0 }); k.gruppo({ y: 6.8 }, () => [-1.75, 1.75].forEach((x) => k.prisma(12, 0.95, 0.95, 0.5, { x: x - (x < 0 ? 0 : 0.5), z: -1.1, rz: -Math.PI / 2, y: 0, t: 'nero' }))); });
        k.oggetto({ x: 5, z: -2.4 }, () => { for (let i = 0; i < 9; i++) { const a = i * 0.7; k.cuneo(1.3, 0.9 + (i % 3) * 0.5, 1.6, { x: Math.sin(a) * 2.9, z: Math.cos(a) * 2.9, ry: a + Math.PI, t: 'nero/nero' }); } });
        z.segni({ n: 18, t: 'nero', lungo: 1.6, largo: 0.18 });
      });
      // POLIZIA — un lampeggiante da volante, alto come una torre (la calotta gira: vedi vivo)
      A.zona(4, () => { k.oggetto({ x: -2.6, z: -2, ry: AZ }, () => { k.prisma(8, 2.5, 2.2, 1.1, { t: 'carta/scuro' }); k.prisma(8, 2.1, 2.1, 0.5, { y: 1.1, t: 'nero' }); }); k.recinto([[-4.6, 3.6], [-1.6, 5.2]], { h: 1.1, t: 'carta' }); });
      // PERIFERIA — tre case uguali in fila, e quella in mezzo strappata via dal terreno
      A.zona(5, (z) => {
        [-1, 0, 1].forEach((i) => k.oggetto({ x: 0.6 + i * 3.7 * Math.cos(AZ), z: -3.2 - i * 3.7 * Math.sin(AZ), ry: AZ + (i ? 0 : 0.14), rz: i ? 0 : 0.2 }, () => {
          if (!i) { k.prisma(6, 0.3, 2.2, 3.2, { y: 0, t: 'nero' }); } k.gruppo({ y: i ? 0 : 3.2 }, () => { k.box(2.7, 2.6, 2.4, { t: i ? 'nero' : 'tinta/nero' }); k.falda(3.4, 2.9, 2.2, { y: 2.6, t: i ? 'tinta/nero' : 'carta/scuro' }); k.box(0.7, 1.5, 0.1, { z: 1.2, t: 'carta', linea: 0, luce: 1 }); k.box(0.6, 0.6, 0.1, { x: 0.86, y: 1.2, z: 1.2, t: 'carta', linea: 0, luce: 1 }); }); }));
        z.segni({ n: 20, t: 'nero', lungo: 1.1, largo: 0.12 });
      });
      // PIAZZA — la statua del fondatore: restano gli stivali e il cavallo impennato
      A.zona(6, (z) => {
        k.oggetto({ x: -3.2, z: -2.6, ry: AZ + 1.2 }, () => { k.tronco(3.6, 5, 3, 4.2, 2.2, { t: 'carta/scuro' });
          k.gruppo({ y: 2.2, rx: -0.5 }, () => { const t = 'scuro/nero'; k.arto([[0, 2.2, -1.9], [0, 2.7, -0.4], [0, 3, 1.2]], [[0.6, 0.8], [1, 1.15], [0.9, 1.1]], { t, lati: 7 }); k.arto([[0, 3.2, 1.3], [0, 4.7, 2.3], [0, 5.5, 2.5]], [[0.6, 0.9], [0.42, 0.7], [0.3, 0.5]], { t }); k.arto([[0, 5.7, 2.2], [0, 5.3, 3.2], [0, 4.7, 4]], [[0.4, 0.5], [0.34, 0.42], [0.22, 0.24]], { t });
            for (const x of [-0.6, 0.6]) { k.arto([[x, 2.2, -1.5], [x, 1, -2.1], [x, -0.6, -1.3]], [0.5, 0.3, 0.2], { t, lati: 5 }); k.arto([[x, 2.8, 1.4], [x, 2.4, 2.7], [x, 1.2, 2.6 + x * 0.6]], [0.44, 0.28, 0.16], { t, lati: 5 }); k.arto([[x * 1.5, 3.6, 0.2], [x * 1.9, 2.2, 0.8], [x * 1.9, 2, 1.5]], [0.36, 0.34, 0.2], { t: 'carta/tinta', lati: 5 }); } k.arto([[0, 2.4, -1.9], [0, 2.2, -3], [0, 0.6, -3.5]], [0.3, 0.4, 0.05], { t, lati: 5 }); }); });
        z.segni({ n: 24, t: 'carta', lungo: 0.8, largo: 0.1 });
      });
      // IL TITANO — quello che sta fermo: schiena, spalle e il braccio che sfonda il bordo, sulla sinistra
      k.gruppo({ x: X0, z: Z0, ry: AZ, s: S, rit: 0.5 }, () => { k.st.perno = [X0, -40, Z0];
        k.arto([[0, -30, -2], [0, -14, 0], [0, -3, 0.6], [0, 5, 0], [0, 9.4, -0.8]], [[7, 5], [8.6, 5.6], [11, 6.4], [11.6, 5.8], [4.2, 3.4]], { t: 'scuro/nero', lati: 10, su: [0, 0, 1] });
        for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.arto([[s * 0.7, 1.4 - i * 2.5, 6.4], [s * 4.4, 2.4 - i * 2.5, 5.9], [s * 7.6, 0.6 - i * 2.4, 3.6]], [[0.46, 0.8], [0.4, 0.66], [0.06, 0.1]], { t: OSSO, lati: 5 });
        k.arto([[-9.6, 5.6, 0], [-16.6, 3.4, 2.6], [-19.4, -1.6, 9], [-17.4, 1.2, 14.6]], [3.6, 3, 2.5, 1.6], { t: 'scuro/nero', lati: 8 });
        k.gruppo({ x: -15.6, y: 2, z: 16, ry: 0.95, rx: 0.1, rz: -0.12, s: 1.2 }, () => mano(k, 0.2, PELLE, 0.26)); });
    },
    vivo(A) {
      const testa = A.mobile(-1, { x: X0 + Math.sin(AZ) * 3.2 * S, y: 9.4 * S, z: Z0 + Math.cos(AZ) * 3.2 * S, ry: AZ, s: S, bordo: 2.4 }, (k) => {
        k.arto([[0, -1.4, -2.6], [0, 1.6, -1], [0, 4.8, 0.4], [0, 8.4, 0.4], [0, 10.4, -0.8]], [[2.4, 2.2], [3.2, 3], [4.3, 4], [4, 4.1], [1.8, 2.2]], { t: PELLE, lati: 9, su: [0, 0, 1] });
        for (const s of [-1, 1]) { k.prisma(7, 1.15, 0.9, 0.7, { x: s * 1.75, y: 5.3, z: 3.9, rx: Math.PI / 2, t: 'nero' }); k.prisma(6, 0.5, 0.4, 0.3, { x: s * 1.7, y: 5.3, z: 4.55, rx: Math.PI / 2, t: 'carta', linea: 0, luce: 1 }); k.arto([[s * 0.4, 6.8, 4.5], [s * 2, 7, 4.1], [s * 3.6, 6, 2.6]], [0.5, 0.7, 0.2], { t: PELLE, lati: 5 }); }
        k.sagoma([[-0.55, 3.6], [0.55, 3.6], [0, 4.9]], 0.5, { z: 4.3, t: 'nero' }); for (let i = 0; i < 7; i++) k.prisma(4, 0.42, 0.12, 1.1 + (i % 2) * 0.5, { x: -2.1 + i * 0.7, y: 2.9, z: 3.9 - Math.abs(i - 3) * 0.34, rx: Math.PI, t: OSSO }); });
      const mascella = A.mobile(-1, { x: 0, y: 1.9, z: 0.6, dove: testa, bordo: 2.2 }, (k) => { k.arto([[-3.5, 0.6, -0.4], [-2.8, -1.8, 2.2], [0, -2.6, 3.6], [2.8, -1.8, 2.2], [3.5, 0.6, -0.4]], [[0.7, 0.5], [0.9, 0.8], [1, 1], [0.9, 0.8], [0.7, 0.5]], { t: PELLE, lati: 6 }); for (let i = 0; i < 6; i++) k.prisma(4, 0.36, 0.1, 1 + (i % 2) * 0.4, { x: -1.75 + i * 0.7, y: -2, z: 3.5 - Math.abs(i - 2.5) * 0.4, t: OSSO }); });
      const braccio = A.mobile(-1, { x: X0 + Math.cos(AZ) * 9.6 * S, y: 5.6 * S, z: Z0 - Math.sin(AZ) * 9.6 * S, ry: AZ, s: S, bordo: 2.4 }, (k) => { k.arto([[-1.2, 0, 0], [6.4, 2.6, 0.6], [8, 10.4, 2.4]], [3.7, 2.8, 1.7], { t: 'scuro/nero', lati: 8, su: [0, 0, 1] });
        k.gruppo({ x: 8.4, y: 12.4, z: 2.8, rx: -1.35, rz: 0.1 }, () => mano(k, 0.62, PELLE)); k.gruppo({ x: 8.3, y: 13.4, z: 4.6, ry: Math.PI / 2 - 0.12, rx: 0.2 }, () => { k.gruppo({ y: -1.4 }, () => vagone(k, 13, 7)); }); });
      const calotta = A.mobile(4, { x: -2.6, y: 1.6, z: -2, bordo: 2 }, (k) => { k.tornito([[1.95, 0], [1.95, 2.2], [1.5, 3.3], [0, 3.8]], 12, { t: 'tinta/scuro', luce: 0.25 }); for (const a of [0, Math.PI]) k.sagoma([[-0.9, 0.3], [0.9, 0.3], [0.9, 2.3], [-0.9, 2.3]], 0.12, { ry: a, x: Math.sin(a) * 1.95, z: Math.cos(a) * 1.95, t: 'carta', linea: 0, luce: 1 }); });
      const fari = [0, Math.PI].map(() => M.fascio(A.L, { da: [0, 0, 0], a: [0, 0, 0], r1: 0.7, r2: 4.2, tono: 'carta', forza: 0, dietro: 0 })), l = A.lastre[4], c = [l.c[0] - 2.6, l.y + 3.2, l.c[1] - 2];
      let notte = 0;
      return {
        ora(n) { notte = n; },
        aggiorna(dt, t) {
          const r = Math.sin(t * 0.55); testa.rotation.set(0.1 + r * 0.05, AZ + Math.sin(t * 0.31) * 0.22, Math.sin(t * 0.23) * 0.09, 'YXZ'); mascella.rotation.x = 0.12 + Math.max(0, Math.sin(t * 0.8)) * 0.24;
          braccio.rotation.set(0, AZ, Math.sin(t * 0.42) * 0.05 + Math.max(0, Math.sin(t * 0.42 - 0.6)) * Math.sin(t * 9) * 0.008, 'YXZ'); calotta.rotation.y = t * 2.1; const viva = A.chiuse.has(4) ? 0 : notte;
          fari.forEach((f, i) => { const a = t * 2.1 + i * Math.PI; f.da.set(...c); f.a.set(c[0] + Math.sin(a) * 15, c[1] - 1, c[2] + Math.cos(a) * 15); f.forza(viva * 0.7); });
        },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
