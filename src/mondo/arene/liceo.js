/* Last One Standing — Liceo Spietato (src/mondo/arene/liceo.js).
 * Il colosso: la Prof. Gigantesca si sporge da dietro l'isola come da dietro la cattedra. Gli occhiali le scivolano sul naso, guarda da
 * sopra le lenti, un sopracciglio in cima alla fronte: con una mano tamburella le unghie sul bordo, con l'altra sta per correggere
 * qualcuno con una penna rossa lunga come una lancia. Nessuno muore, ma nessuno prende la sufficienza. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const AZ = 0.62, CA = Math.cos(AZ), SA = Math.sin(AZ), PI = Math.PI;
  // si ragiona come a teatro: d = destra sullo schermo, f = verso la platea (dal centro dell'isola, o dal centro della zona)
  const qui = (d, f, o) => Object.assign({ x: d * CA + f * SA, z: -d * SA + f * CA, ry: AZ }, o), pz = (d, f, r) => { const p = qui(d, f); return [p.x, p.z, r]; };
  const VISO = 'carta/tinta', NERO = 'nero/nero', UNGHIA = 'tinta/scuro', ABITO = 'nero/nero';
  const TESTA = [-3.4, 12.6, -25.5], GOMITO = [30.5, 11, -27], DITA = [-21.8, 5.9, -5.6];
  // un dito che tamburella: dalla nocca, su ad arco, poi giù fino all'unghia a punta
  const dito = (k, x, s, w) => { k.arto([[x, 0, -0.4], [x * 1.06, 1.5 * s, 2.3 * s], [x * 1.12, 0.7 * s, 4.7 * s], [x * 1.14, -1.6 * s, 5.8 * s]], [w, w * 0.92, w * 0.86, w * 0.62], { t: VISO, lati: 6 }); k.arto([[x * 1.13, -0.7 * s, 5.75 * s], [x * 1.15, -2.5 * s, 6.5 * s], [x * 1.16, -4.4 * s, 7.1 * s]], [[w * 0.86, 0.3], [w * 0.78, 0.26], 0.05], { t: UNGHIA, lati: 5, su: [0, 0.3, 1] }); };

  // i cinque volumi, dal basso: largo, profondo, alto, giro, scarto, tono, titolo, di taglio
  const LIBRI = [[8, 5, 1.8, 0.06, 0, 'tinta/scuro', 'LATINO'], [7, 5, 1.4, -0.2, 0.3, 'carta/tinta', '', 1], [7.6, 4.8, 1.9, 0.16, -0.3, 'carta/tinta', 'ALGEBRA'], [6.4, 4.6, 1.3, -0.3, 0.6, 'tinta/scuro', '', 1], [6.2, 4.2, 1.8, 0.2, 0.7, 'tinta/scuro', 'NOIA']];

  M.arena('liceo', {
    terra: 'tinta/scuro', bordo: 'carta/chiaro', fianco: 'nero', fianco2: 'scuro/nero', sentiero: 'carta', ponte: 'carta/scuro', segno: 'carta', bandiere: ['carta/chiaro', 'nero/nero'], linea: 2.2,
    cielo: { dipinto: null, disegno: 'raggi', disco: [-0.08, 0.2, 0.3] }, sole: [0.72, 0.55, 0.32], luna: [-0.3, 0.6, 0.66],
    pose: { base: { o: [-6, 10.1, -8.2], r: 121, az: AZ, el: 0.4, fov: 30, asp: 1.36 }, bassa: { o: [-5, 11, -7], r: 104, az: 0.46, el: 0.2, fov: 30, asp: 1.36 }, alta: { o: [-8, 3, -11], r: 124, az: AZ, el: 0.92, fov: 30, asp: 1.25 } },
    zone: [
      { alta: 1.4, terra: 'nero', segno: 'carta', piazza: pz(-1.2, 3, 3), distanza: 38, sguardo: 0.4 },                                       // palestra
      { alta: -1, terra: 'carta/chiaro', segno: 'nero', bordo: 'tinta/nero', piazza: pz(-2.8, 1, 3.2) },          // mensa
      { alta: -0.6, terra: 'nero', piazza: pz(2.6, 1.4, 3.1) },                                                   // biblioteca
      { alta: 2.2, terra: 'scuro/nero', segno: 'carta', piazza: pz(2.3, 3.2, 2.9), distanza: 38, sguardo: 0.42 },                               // laboratorio
      { alta: 0.6, terra: 'tinta/nero', segno: 'nero', piazza: pz(-0.2, 1.8, 2.8), distanza: 35, sguardo: 0.42 },                              // cortile
      { alta: 4.6, terra: 'scuro/nero', piazza: pz(1.6, 3.2, 2.8), distanza: 37, sguardo: 0.4 },                                              // aula magna
      { alta: 3, terra: 'carta/chiaro', segno: 'nero', bordo: 'tinta/nero', piazza: pz(0.8, 3.2, 2.9), distanza: 37, sguardo: 0.4 },          // aule
    ],
    costruisci(k, A) {
      // PALESTRA — il canestro piegato dal pallone che ci è rimasto incastrato
      A.zona(0, (z) => {
        k.oggetto(qui(3.4, -3), () => {
          k.prisma(8, 1.5, 1.2, 0.6, { t: 'carta/tinta' }); k.arto([[0, 0.4, 0], [0.5, 4.4, 0], [-0.2, 8, 0], [-2.2, 9.6, 0]], [0.5, 0.46, 0.42, 0.4], { t: 'tinta/scuro', lati: 6, su: [0, 0, 1] });
          k.gruppo({ x: -2.6, y: 7.2, z: 0.7, rz: 0.24, rx: 0.12 }, () => { k.box(6.6, 4.6, 0.4, { t: 'carta/tinta' }); k.box(2.8, 0.26, 0.1, { y: 2.6, z: 0.24, t: 'nero', linea: 0 }); k.box(2.8, 0.26, 0.1, { y: 0.7, z: 0.24, t: 'nero', linea: 0 }); for (const x of [-1.27, 1.27]) k.box(0.26, 2.1, 0.1, { x, y: 0.7, z: 0.24, t: 'nero', linea: 0 });
            k.gruppo({ y: 0.5, z: 2.2, rx: PI / 2 + 0.2 }, () => k.anello(1.9, 0.2, { t: 'tinta/nero', giri: 16 }));
            k.sfera(2.35, { y: 1.1, z: 2.3, dett: 2, t: 'tinta/scuro' }); for (const [rx, ry] of [[0.3, 0.5], [PI / 2 + 0.3, 0.2]]) k.gruppo({ y: 1.1, z: 2.3, rx, ry }, () => k.anello(2.33, 0.1, { t: 'nero', giri: 22, lati: 4, linea: 0 }));
            for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI; k.tubo([[Math.sin(a) * 1.9, 0.4, 2.2 + Math.cos(a) * 1.9], [Math.sin(a + 0.4) * 1.3, -1.6, 2 + Math.cos(a + 0.4) * 1.3], [Math.sin(a) * 1.1, -2.6 - (i % 3) * 0.4, 2 + Math.cos(a) * 1.1]], 0.09, { t: 'carta', lati: 3, linea: 0.6 }); } }); });
        k.gruppo(qui(1, -1.6), () => { k.corona(6.6, 6.95, -1.35, 1.3, { t: 'carta' }); for (const x of [-1.9, 1.9]) k.macchia([[x - 0.16, 0], [x + 0.16, 0], [x + 0.16, 4.2], [x - 0.16, 4.2]], { t: 'carta' }); });
      });
      // MENSA — il vassoio con la forchetta piantata nel tavolo (il budino trema: vedi vivo)
      A.zona(1, (z) => {
        k.oggetto(qui(4.6, -1.4, { ry: AZ - 0.2 }), () => { k.tronco(8.6, 6.2, 9.4, 7, 0.6, { t: 'nero/nero' }); k.box(8.2, 0.1, 5.8, { y: 0.58, t: 'tinta/scuro', linea: 0 }); k.prisma(14, 2.7, 3.1, 0.34, { x: -0.9, y: 0.6, t: 'carta/chiaro' });
          k.gruppo({ x: 3.2, y: 0.4, z: 0.6, rz: -0.3, rx: -0.06 }, () => { k.arto([[0, 2.6, 0], [0, 4, 0.14], [0, 9.6, 0]], [[0.62, 0.3], [0.3, 0.24], [0.56, 0.3]], { t: 'carta/scuro', su: [0, 0, 1] }); k.sagoma([[-0.95, 0], [-0.95, 2], [-0.6, 2.8], [0.6, 2.8], [0.95, 2], [0.95, 0], [0.58, 0], [0.58, 1.7], [0.18, 1.7], [0.18, 0], [-0.18, 0], [-0.18, 1.7], [-0.58, 1.7], [-0.58, 0]], 0.4, { t: 'carta/scuro' }); }); });
        k.gruppo(qui(2.6, 7.3), () => { k.macchia([[-3.6, 0], [3.8, -0.5], [3.9, -0.2], [-3.4, 0.4]], { t: 'tinta' }); k.macchia([[-2.8, 0.9], [3, 0.5], [3, 0.75], [-2.7, 1.25]], { t: 'tinta' }); });
      });
      // BIBLIOTECA — cinque volumi impilati che nessuno ha mai aperto
      A.zona(2, () => {
        k.oggetto(qui(-6.7, 5.6), () => { let y = 0; LIBRI.forEach(([w, d, h, ry, x, t, , taglio], i) => { k.gruppo({ x, y, ry: ry + (taglio ? PI : 0), rz: i === 4 ? -0.12 : 0 }, () => {
          k.box(w, 0.28, d, { t }); k.box(w, 0.28, d, { y: h - 0.28, t }); k.box(w, h, 0.36, { z: d / 2 - 0.18, t }); k.box(w - 0.6, h - 0.5, d - 0.5, { y: 0.25, t: t[0] === 'c' ? 'nero/nero' : 'carta/chiaro' }); if (!taglio) for (const q of [-1, 1]) k.box(0.3, h * 1.02, 0.1, { x: q * (w / 2 - 0.5), y: -0.01, z: d / 2, t: t[0] === 'c' ? 'tinta' : 'carta', linea: 0 }); }); y += h; }); });
      });
      // LABORATORIO — la beuta che ribolle: lo schizzo è rimasto a mezz'aria, solido
      A.zona(3, (z) => {
        k.oggetto(qui(-1.4, -4), () => { k.tornito([[3.5, 0], [3.8, 0.6], [2.5, 4]], 12, { t: 'tinta/scuro' }); k.tornito([[2.5, 4], [1.15, 7], [1.1, 8.8]], 12, { t: 'carta/tinta' }); k.tornito([[1.5, 8.7], [1.6, 9.2], [1.2, 9.3]], 12, { t: 'nero/nero' }); for (let i = 0; i < 4; i++) k.box(1.3 - (i % 2) * 0.5, 0.22, 0.2, { y: 1.8 + i * 0.9, z: 3.4 - i * 0.35, rx: -0.37, t: 'nero', linea: 0 });
          for (const [x, y, zz, q] of [[0, 9.6, 0.4, 1.5], [-1.5, 10, 0.2, 1.1], [1.4, 9.8, 0.5, 1.2], [0.5, 11.3, 0, 1.2], [-0.9, 11.6, 0.2, 0.9], [1.7, 8.2, 1, 0.8], [-1.3, 8.3, 1, 0.7]]) k.sfera(q, { x, y, z: zz, dett: 2, t: 'tinta/scuro' });
          k.arto([[-0.6, 11, 0], [-1.7, 13.6, 0], [-3.6, 14.9, 0.2], [-5.4, 14, 0.4], [-5.9, 12.4, 0.5]], [1.1, 0.8, 0.55, 0.5, 0.7], { t: 'tinta/scuro', lati: 7, su: [0, 0, 1] }); k.arto([[1, 11, 0], [2.2, 13, 0], [3.2, 14.4, 0]], [0.8, 0.5, 0.5], { t: 'tinta/scuro', lati: 6, su: [0, 0, 1] });
          for (const [x, y, q] of [[-5.95, 11.8, 1.05], [3.4, 14.9, 0.85], [-6.1, 9.3, 0.6], [0.2, 15.4, 0.6], [-3.2, 10.3, 0.5]]) k.sfera(q, { x, y, z: 0.5, dett: 2, t: 'tinta/scuro' }); });
        z.segni({ n: 14, t: 'carta', lungo: 1.2, largo: 0.16 });
      });
      // CORTILE — la forca della campanella (la campana suona: vedi vivo)
      A.zona(4, (z) => {
        k.oggetto(qui(-4.4, -3.6), () => { k.box(4.2, 0.6, 2.4, { t: 'carta/tinta' }); k.arto([[-1.5, 0.4, 0], [-1.6, 6, 0], [-1, 9, 0], [1, 9.9, 0], [2.2, 9.4, 0]], [[0.46, 0.5], [0.42, 0.46], [0.42, 0.46], [0.4, 0.44], [0.3, 0.34]], { t: 'carta/tinta', su: [0, 0, 1] }); });
        z.segni({ n: 16, t: 'nero', lungo: 1.4, largo: 0.14 });
      });
      // AULA MAGNA — il microfono aspetta, il sipario è già aperto
      A.zona(5, () => {
        k.oggetto(qui(-1.8, 0.8), () => { k.prisma(12, 1.7, 1.4, 0.5, { t: 'nero/nero' }); k.tubo([[0, 0.4, 0], [0, 4.4, 0]], 0.26, { t: 'carta/tinta' }); k.gruppo({ y: 4.4, x: -0.5, s: 1.08, rx: 0.05, rz: -0.62 }, () => { k.prisma(10, 0.5, 0.95, 4.2, { y: -2.2, t: 'carta/tinta' }); k.prisma(12, 1.1, 1.1, 0.5, { y: 1.8, t: 'tinta/scuro' }); k.tornito([[1.15, 2.2], [1.6, 3], [1.5, 4], [0.9, 4.8], [0, 5]], 12, { t: 'nero/nero' }); for (const [r1, r2, y] of [[1.52, 1.68, 2.75], [1.68, 1.62, 3.5], [1.4, 1.2, 4.24]]) k.tornito([[r1, y], [r2, y + 0.24]], 12, { t: 'carta', linea: 0 }); for (const g of [0.3, 1.35, 2.4]) k.gruppo({ y: 3.35, ry: g }, () => k.anello(1.64, 0.09, { t: 'carta', lati: 4, giri: 14, arco: PI, linea: 0 })); }); });
        // il sipario, mezzo tirato
        k.oggetto(qui(4.6, -2.4), () => { k.tubo([[-4, 8.6, 0], [3.7, 8.6, 0]], 0.3, { t: 'carta/tinta' }); k.tubo([[3.4, 0, -0.3], [3.4, 8.6, -0.3]], 0.26, { t: 'carta/tinta' }); for (const x of [-4.2, 3.9]) k.sfera(0.5, { x, y: 8.6, t: 'carta/tinta' });
          for (let i = 0; i < 8; i++) k.arto([[-3.1 + i * 0.82, 8.5, 0], [-1.4 + i * 0.6, 5, 0.3 * (i % 2)], [1 + i * 0.24, 3, 0], [0.4 + i * 0.4, 0, 0.3]], [[0.56, 0.6], [0.46, 0.55], [0.26, 0.46], [0.42, 0.55]], { t: i % 2 ? 'tinta/scuro' : 'scuro/nero', lati: 5, su: [0, 0, 1] }); k.box(2.5, 0.5, 1.3, { x: 1.85, y: 2.8, t: 'carta/chiaro' }); });
      });
      // AULE — un banco grande come una casa, con la sedia ribaltata sopra
      A.zona(6, () => {
        k.oggetto(qui(-3, -3.2, { ry: AZ + 0.22 }), () => { for (const [a, b] of [[-3.2, 1.8], [3.2, 1.8], [-3.2, -1.8], [3.2, -1.8]]) k.box(0.5, 4.4, 0.5, { x: a, z: b, t: 'nero/nero' }); k.box(7.8, 0.6, 5, { y: 4.3, t: 'tinta/scuro' }); k.box(6.9, 1.5, 4.2, { y: 2.8, t: 'tinta/scuro' });
          k.gruppo({ x: 0.5, y: 8.1, z: -0.4, ry: 0.5, rz: 0.42, s: 1.12 }, () => { const t = 'tinta/scuro'; k.box(3.3, 0.5, 2.9, { t }); for (const b of [-1.2, 1.2]) { k.arto([[1.35, 0.2, b], [1.8, -3, b]], 0.3, { t, lati: 4 }); k.arto([[-1.9, -3, b], [-1.4, 0.2, b], [-1.85, 4, b]], 0.31, { t, lati: 4, su: [0, 0, 1] }); } k.box(0.42, 1.8, 2.9, { x: -1.76, y: 2.3, rz: 0.1, t }); }); });
      });
      // LA PROF, quello che sta fermo: il busto che si sporge, le spalle a punta, le maniche, il palmo appoggiato al bordo
      k.gruppo({ ry: AZ, rit: 0.5 }, () => { k.st.perno = [-20, -40, -28];
        k.arto([[0, -36, -40], [0, -16, -39], [-0.4, 0, -36], [-1, 9, -32.5], [-2, 13, -30]], [[8, 5], [9, 6], [12.5, 6.4], [11, 5.4], [3, 2.6]], { t: ABITO, lati: 10, su: [0, 0, 1] });
        // le spalline: due punte da avvoltoio
        k.arto([[-4, 9, -32], [-12.5, 12.4, -31.4], [-19.5, 17.4, -31]], [[5, 5.2], [4.6, 4.2], 0.1], { t: ABITO, lati: 6, su: [0, 0, 1] }); k.arto([[4, 9, -32], [12.5, 12.6, -31.4], [19.5, 19.4, -31]], [[5, 5.2], [4.6, 4.2], 0.1], { t: ABITO, lati: 6, su: [0, 0, 1] });
        // bavero e camicia
        k.sagoma([[-4.4, 12], [0.4, 12], [-1.6, -4]], 0.6, { z: -26.6, t: 'carta/tinta' }); k.sagoma([[-10, 13.4], [-5, 14.6], [-1.6, -3], [-4.4, -1]], 0.8, { z: -26.2, t: 'tinta/nero' }); k.sagoma([[6.4, 13.4], [1.4, 14.6], [-1.6, -3], [1.4, -1]], 0.8, { z: -26.2, t: 'tinta/nero' });
        for (let i = 0; i < 7; i++) { const a = (i - 3) / 3; k.sfera(0.72, { x: -1.7 + a * 2.7, y: 6.9 + a * a * 4, z: -25.9, t: 'nero/nero' }); }   // il filo di perle
        // braccio che regge la penna, fino al gomito
        k.arto([[12, 11, -31.6], [21, 9, -30.4], GOMITO], [[4.4, 4.2], [3.6, 3.4], [2.9, 2.9]], { t: ABITO, lati: 8, su: [0, 0, 1] });
        // braccio che si appoggia: gomito largo, polso, palmo sul bordo
        k.arto([[-12, 10, -31.6], [-22.5, 3.4, -30], [-29.6, 0.4, -24], [-26.6, 4.4, -15]], [4.2, 3.4, 2.9, 2.2], { t: ABITO, lati: 8, su: [0, 0, 1] });
        k.arto([[-27.2, 4.1, -16], [-26, 5, -13.2]], [[2.5, 2.4], [2.7, 2.5]], { t: 'carta/chiaro', lati: 8 });
        k.arto([[-26, 5, -13.8], [-24.4, 6.2, -10.4], [-22.6, 6.2, -6.4], [-21.8, 5.8, -5]], [[1.4, 1.2], [2.1, 1.2], [2.9, 1.1], [2.6, 0.8]], { t: VISO, lati: 8 });
        k.arto([[-23.4, 5.8, -10.4], [-20.8, 5.6, -9.4], [-18.6, 4.6, -7.4]], [1.1, 0.92, 0.6], { t: VISO, lati: 6 }); k.arto([[-19, 4.8, -7.8], [-17.8, 4, -6.6], [-17, 2.7, -5.6]], [[0.6, 0.3], [0.52, 0.26], 0.05], { t: UNGHIA, lati: 5 }); });
    },
    vivo(A) {
      const metti = (p, o) => Object.assign(qui(p[0], p[2]), { y: p[1] }, o);
      const testa = A.mobile(-1, metti(TESTA, { bordo: 2.4 }), (k) => {
        // collo lungo, da struzzo
        k.arto([[2, -5, -6], [0.8, -1.6, -3.4], [0, 2.4, -1.4]], [[2.3, 2.1], [1.9, 1.8], [2.2, 2]], { t: VISO, lati: 8, su: [0, 0, 1] });
        // il viso: anelli dal mento alla fronte [y, largo, davanti, rientro delle guance, dietro, spostamento]
        const L = [[-1.3, 1.1, 5.6, 0.3, 2, -0.7], [0.2, 2.2, 6, 0.6, 0.6, -0.5], [2.6, 3.8, 5, 0.8, -1.6, -0.3], [4.6, 4.7, 5, 1.1, -3, -0.1], [6.8, 5.5, 5.2, 0.8, -3.6, 0], [8.6, 5, 4.5, 0.6, -3.8, 0], [10.4, 5.1, 5.2, 0.9, -3.8, 0], [14, 5, 5, 1.1, -3.6, 0], [17, 3.6, 2.8, 0.8, -2.8, 0]];
        k.pelle(L.map(([y, w, f, a, b, s]) => [[0, f], [0.42, f - a * 0.5], [0.82, f - a * 0.9 - 1.2], [1, f * 0.3], [0.86, b * 0.6], [0.45, b], [0, b], [-0.45, b], [-0.86, b * 0.6], [-1, f * 0.3], [-0.82, f - a * 0.9 - 1.2], [-0.42, f - a * 0.5]].map(([x, z]) => [x * w + s, y, z])), { t: VISO });
        // capelli tirati, due bande che incorniciano il viso, chignon trafitto dalla matita
        k.pelle([[10, 5.4, 1.2, -5.2], [13.6, 5.8, 2.6, -5.6], [16, 5.2, 4.6, -5], [18, 3, 2.4, -3.4]].map(([y, w, f, b]) => [[0, f], [0.6, f * 0.86], [1, 0.4], [0.7, b * 0.8], [0, b], [-0.7, b * 0.8], [-1, 0.4], [-0.6, f * 0.86]].map(([x, z]) => [x * w, y, z])), { t: NERO });
        k.arto([[0, 14, -3], [0, 8, -4], [0, 2.6, -3.4]], [[5, 2.4], [5, 2.2], [2.4, 1]], { t: NERO, lati: 8, su: [0, 0, 1] });
        for (const s of [-1, 1]) { k.arto([[s * 0.1, 16.8, 4.2], [s * 3.6, 16.6, 3.6], [s * 6, 12.4, 0.9], [s * 6, 8, -1.2], [s * 4.6, 5, -2.4]], [[0.9, 1.4], [1.7, 1.6], [1.9, 1.9], [1.5, 1.9], [0.2, 0.3]], { t: NERO, lati: 7, su: [0, 0, 1] });
          k.sagoma([[s * 5.6, 4.6], [s * 6.9, 1.2], [s * 4.5, 1.2]], 0.5, { z: 1.2, t: 'tinta/scuro', luce: 0.5 }); }
        k.sfera(3.8, { y: 20.4, z: -2.6, dett: 2, t: NERO }); for (const [r, y] of [[3.7, 19.4], [2.5, 22.2]]) k.gruppo({ y, z: -2.4, rx: PI / 2 + 0.24 }, () => k.anello(r, 0.32, { t: 'scuro/nero', giri: 18, lati: 4 }));
        k.gruppo({ y: 20.8, z: 0.4, rz: 1.02 }, () => { k.prisma(6, 0.62, 0.62, 13, { y: -6.5, t: 'tinta/scuro' }); k.prisma(6, 0.62, 0.16, 1.6, { y: 6.5, t: 'carta/chiaro' }); k.prisma(6, 0.17, 0, 0.6, { y: 8.1, t: 'nero' }); k.prisma(6, 0.66, 0.66, 0.7, { y: -7.2, t: 'carta/scuro' }); k.prisma(6, 0.5, 0.66, 1, { y: -8.2, t: 'nero' }); });
        // occhi: palpebre pesanti di ombretto; il destro spalancato, il sinistro una fessura
        for (const [s, a, b] of [[-1, 0.62, 0.7], [1, 1.35, 1]]) { k.gruppo({ x: s * 2.35, y: 9, z: 4.5, ry: s * 0.24, rz: s * 0.14 }, () => {
          k.sagoma([[-1.9, 0], [-0.8, a + 0.36], [0.9, a + 0.4], [2.2, a * 0.6 + 0.3], [1.3, -b], [-0.7, -b]], 0.5, { t: 'nero', linea: 0.6 }); k.sagoma([[-1.4, 0], [-0.6, a], [0.8, a], [1.7, 0.1], [1, -b + 0.3], [-0.5, -b + 0.3]], 0.5, { z: 0.1, t: 'carta', linea: 0, luce: 1 });
          k.arto([[-2.1, 0.2, 0.2], [-0.7, a + 0.75, 0.35], [1, a + 0.8, 0.35], [2.7, a * 0.7 + 0.5, 0]], [[0.2, 0.2], [0.62, 0.4], [0.62, 0.4], 0.06], { t: 'tinta/scuro', lati: 5, su: [0, 1, 0] }); }); }
        // sopracciglia: una in cima alla fronte, l'altra schiacciata sull'occhio
        k.arto([[0.9, 12, 5.5], [2, 13.7, 5.4], [3.3, 13.9, 4.8], [5, 12, 3.4]], [[0.3, 0.3], [0.7, 0.4], [0.62, 0.4], 0.08], { t: NERO, lati: 5 }); k.arto([[-0.4, 9.7, 5.7], [-2.4, 10.7, 5.6], [-5, 11.3, 4]], [[0.44, 0.4], [0.7, 0.42], 0.08], { t: NERO, lati: 5 });
        // naso a lama
        k.pelle([[10.4, 0.5, 5.2], [8.2, 0.62, 6.5], [6.4, 0.86, 8], [5, 1.25, 9.2], [4.3, 1.05, 7.4], [4.2, 0.7, 5]].map(([y, w, f]) => [[-1.2, 4], [-0.75, M.lerp(4, f, 0.62)], [0, f], [0.75, M.lerp(4, f, 0.62)], [1.2, 4]].map(([x, z]) => [x * w, y, z])), { t: VISO });
        // bocca storta e neo
        k.sagoma([[-3, 1.7], [-1.7, 3.1], [-0.4, 3.7], [0.3, 3.4], [1.2, 3.9], [2.6, 3.9], [3.5, 2.9], [2.2, 1.7], [0.4, 1.3], [-1, 1.5]], 0.9, { z: 5, t: 'tinta/scuro' }); k.sagoma([[-2.5, 1.95], [-0.9, 2.8], [0.5, 2.9], [2.4, 3.2], [3, 2.8], [1.9, 2.1], [0.2, 2], [-1, 1.95]], 1, { z: 5.1, t: 'nero', linea: 0 });
        for (let i = 0; i < 4; i++) k.sagoma([[0.35 + i * 0.6, 2.86 + i * 0.09], [0.88 + i * 0.6, 2.92 + i * 0.09], [0.84 + i * 0.6, 2.3 + i * 0.12], [0.4 + i * 0.6, 2.2 + i * 0.12]], 1.1, { z: 5.15, t: 'carta', linea: 0 });
        k.prisma(6, 0.3, 0.22, 0.3, { x: -2.9, y: 4.4, z: 4.3, rx: PI / 2, t: 'nero', linea: 0 });
      });
      const pupille = A.mobile(-1, { x: 0, y: 9, z: 4.9, dove: testa, bordo: 0, ombra: false }, (k) => { for (const s of [-1, 1]) k.prisma(8, s < 0 ? 0.52 : 0.62, s < 0 ? 0.52 : 0.62, 0.1, { x: s * 2.4, y: s < 0 ? -0.06 : 0.12, z: s < 0 ? 0 : 0.02, rx: PI / 2, t: 'nero', linea: 0 }); });
      // occhiali a farfalla: a riposo stanno in fondo al naso
      const occhiali = A.mobile(-1, { x: 0, y: 6.4, z: 7, dove: testa, bordo: 2.2 }, (k) => { for (const s of [-1, 1]) k.gruppo({ x: s * 2.9, ry: s * 0.2 }, () => {
        k.sagoma([[-s * 2.1, 0.6], [s * 0.6, 1.2], [s * 4, 2.7], [s * 2.6, -0.4], [s * 1.2, -1.6], [-s * 1.1, -1.5], [-s * 2, -0.5]], 0.5, { t: NERO }); k.sagoma([[-s * 1.6, 0.3], [s * 0.6, 0.72], [s * 2.6, 1.4], [s * 2, -0.4], [s * 0.95, -1.15], [-s * 0.9, -1.05], [-s * 1.55, -0.4]], 0.6, { t: 'carta', linea: 0, luce: 1 });
        k.sagoma([[0.5, 0.65], [1.2, 0.76], [-0.1, -1.05], [-0.7, -1]], 0.66, { t: 'tinta', linea: 0 }); k.tubo([[s * 2.9, 1.2, -0.1], [s * 3, 2, -6]], 0.18, { t: NERO, lati: 4 }); }); k.tubo([[-0.9, 0.5, 0], [0, 0.95, 0.2], [0.9, 0.5, 0]], 0.26, { t: NERO, lati: 5 }); });
      // avambraccio, mano e penna: ruotano attorno al gomito
      const MANO = [20 - GOMITO[0], 21 - GOMITO[1], -13 - GOMITO[2]], PUNTA = [7 - GOMITO[0], 7.4 - GOMITO[1], -3 - GOMITO[2]];
      const braccio = A.mobile(-1, metti(GOMITO, { bordo: 2.4 }), (k) => {
        const [mx, my, mz] = MANO, v = [mx - PUNTA[0], my - PUNTA[1], mz - PUNTA[2]], l = Math.hypot(...v), rx = Math.acos(v[1] / l), ry = Math.atan2(v[0], v[2]);
        k.arto([[0.4, -1.2, -0.6], [-1.2, 3, 5], [mx * 0.72 + 1.4, my * 0.72, mz * 0.8]], [[3.1, 3.1], [3, 2.8], [2.1, 2.1]], { t: ABITO, lati: 8 }); k.arto([[mx * 0.68 + 1.5, my * 0.68, mz * 0.76], [mx * 0.84 + 1, my * 0.82, mz * 0.88]], [2.4, 2.7], { t: 'carta/chiaro', lati: 8 });
        // la penna: asse y, punta in basso, la mano nell'origine
        k.gruppo({ x: mx, y: my, z: mz, ry, rx }, () => { k.prisma(8, 1.25, 1.25, l + 4, { y: -l + 8, t: 'carta/tinta' }); k.prisma(8, 1.32, 1.32, 0.7, { y: -l + 7.6, t: 'nero' }); k.prisma(8, 0.62, 1.3, 4.6, { y: -l + 3, t: 'tinta/scuro' }); k.prisma(8, 0.2, 0.55, 2.2, { y: -l + 0.8, t: 'carta/chiaro' }); k.prisma(6, 0.04, 0.24, 0.9, { y: -l, t: 'nero' }); k.prisma(8, 1.36, 1.36, 5.4, { y: 12, t: 'tinta/scuro' }); k.prisma(8, 1.12, 1.12, 0.5, { y: 6.4, t: 'nero' }); k.box(0.5, 7, 0.4, { y: 9.6, z: 1.3, t: 'nero/nero' }); });
        k.gruppo({ x: mx, y: my, z: mz, ry, rx }, () => { {
          const c = Math.atan2(-Math.sin(ry) * 0.92, Math.cos(rx) * Math.cos(ry) * 0.92 - Math.sin(rx) * 0.39), g = (a, r, y) => [Math.sin(c - a) * r, y, Math.cos(c - a) * r];   // c: da che parte guarda la platea
          k.arto([g(-2.3, 2.6, 3.4), g(-1.9, 2.2, 0.6), g(-1.6, 1.9, -1.8)], [[2, 1.3], [2.5, 1.2], [1.6, 0.9]], { t: VISO, lati: 7 });
          for (let i = 0; i < 4; i++) { const y = 3.2 - i * 1.6; k.arto([g(-1.5, 2.4, y), g(-0.5, 2.5, y - 0.2), g(0.5, 2.3, y - 0.4), g(1.4, 1.7, y - 0.4)], [0.9, 0.88, 0.76, 0.6], { t: VISO, lati: 6 }); k.arto([g(1.2, 1.9, y - 0.4), g(2.1, 2.3, y - 0.5), g(2.7, 3.2, y - 0.6)], [[0.5, 0.3], [0.5, 0.24], 0.05], { t: UNGHIA, lati: 5 }); }
          k.arto([g(-1.9, 2.4, -2.6), g(-1.1, 2.6, -4.6), g(-0.4, 2, -5.9)], [1, 0.86, 0.6], { t: VISO, lati: 6 }); k.arto([g(-0.6, 2.2, -5.5), g(-0.2, 1.9, -7.2), g(0, 1.5, -8.4)], [[0.62, 0.3], [0.5, 0.26], 0.05], { t: UNGHIA, lati: 5 }); } }); });
      // le unghie che tamburellano: due coppie di dita, alternate
      const MA = metti(DITA, { bordo: 2.2 }); MA.ry = AZ + 0.32; const dita = [0, 1].map((i) => A.mobile(-1, Object.assign({}, MA), (k) => { k.st.linea = 1; dito(k, i ? -0.65 : -2, i ? 0.98 : 0.84, 0.72); dito(k, i ? 2.05 : 0.7, i ? 0.92 : 1, 0.74); }));
      const budino = A.mobile(1, Object.assign(qui(3.75, -1.55), { y: 0.95, bordo: 2 }), (k) => { k.tornito([[2.5, 0], [2.3, 1.6], [1.75, 3.6]], 14, { t: 'tinta/scuro' }); k.tornito([[2.02, 2.8], [2.1, 3.4], [1.75, 4], [0, 4.1]], 14, { t: 'nero/nero' }); k.sfera(0.7, { y: 4.6, t: 'carta/tinta' }); });
      const PC = qui(-4.4 + 2.2, -3.6), campana = A.mobile(4, { x: PC.x, z: PC.z, y: 9.3, bordo: 2.2 }, (k) => { k.tubo([[0, 0, 0], [0, -0.8, 0]], 0.2, { t: 'nero' }); k.tornito([[3, -5.4], [2.75, -5], [1.95, -3.9], [1.7, -2.4], [1.45, -1.5], [0.8, -0.9], [0, -0.8]], 14, { t: 'carta/tinta' }); k.tornito([[1.8, -5.45], [3.1, -5.42], [2.86, -4.95]], 14, { t: 'nero/nero' }); k.tornito([[1.83, -3.1], [1.76, -2.7]], 14, { t: 'nero', linea: 0 }); k.sfera(0.85, { y: -6, t: 'nero/nero' }); });
      // i compiti in classe volano alle sue spalle
      const DIETRO = qui(0, -52); M.polvere(A.L, { tipo: 'fogli', n: 16, grande: 4.6, area: [130, 80, 16], centro: [DIETRO.x, 6, DIETRO.z], vel: [2.2, -1.6, 0.6], toni: ['carta', 'carta', 'carta', 'nero'] });
      // scritte: i titoli dei libri, il voto sulla tovaglia, le incisioni sul banco
      let y = 0; const L0 = qui(-6.7, 5.6); LIBRI.forEach(([, d, h, ry, x, t, nome], i) => { const a = AZ + ry, u = d / 2 + 0.06; if (nome) A.scritta(2, nome, { alta: h * (nome.length > 6 ? 0.62 : 0.74), tono: t[0] === 'c' ? 'nero' : 'carta', x: L0.x + x * CA + Math.sin(a) * u, y: y + h / 2, z: L0.z - x * SA + Math.cos(a) * u, ry: a, rz: i === 4 ? -0.12 : 0 }); y += h; });
      A.scritta(1, '4--', qui(2.6, 4.6, { alta: 5, tono: 'tinta', y: 0.07, rx: -PI / 2, ry: AZ + 0.1 }));
      const B0 = qui(-3, -3.2), inc = (t, x, z, o) => A.scritta(6, t, Object.assign({ x: B0.x + x * Math.cos(AZ + 0.22) + z * Math.sin(AZ + 0.22), z: B0.z - x * Math.sin(AZ + 0.22) + z * Math.cos(AZ + 0.22), ry: AZ + 0.22 }, o)); inc('AIUTO', -0.8, 2.14, { y: 3.55, alta: 1.45, tono: 'carta' }); inc('ABBASSO', -1.7, -0.5, { y: 4.93, rx: -PI / 2, alta: 1.15, tono: 'nero' }); inc('LA PROF', -1.7, 0.8, { y: 4.93, rx: -PI / 2, alta: 1.15, tono: 'nero' });
      return {
        aggiorna(dt, t) {
          // lo sguardo passa in rassegna le zone: si ferma, poi scatta sulla prossima
          const q = t * 0.42, p = Math.floor(q), e = M.clamp((q - p) * 3.2, 0, 1), s = e * e * (3 - 2 * e), g = (n) => Math.sin(n * 2.4) * 0.3, mira = M.lerp(g(p - 1), g(p), s);
          testa.rotation.set(0.1 + Math.sin(t * 0.6) * 0.02, AZ + mira * 0.8, 0.12 + Math.sin(t * 0.3) * 0.03, 'YXZ'); pupille.position.x = M.clamp(g(p) * 1.8, -0.5, 0.5) * M.clamp((q - p) * 9, 0, 1); pupille.position.y = 9 - 0.1;
          // gli occhiali scendono piano e tornano su di colpo
          const o = (t * 0.13 + 0.45) % 1, su = o < 0.86 ? 1 - Math.min(1, o * 1.5) : M.clamp((o - 0.86) * 12, 0, 1); occhiali.position.y = 6.3 + su * 2.6; occhiali.position.z = 7 - su * 0.9; occhiali.rotation.x = 0.16 * (1 - su);
          braccio.rotation.set(Math.sin(t * 0.9) * 0.02 + Math.max(0, Math.sin(t * 0.45)) * Math.sin(t * 7) * 0.012, AZ + Math.sin(t * 0.37) * 0.03, Math.sin(t * 0.5) * 0.02, 'YXZ');
          dita.forEach((d, i) => { const f = (t * 1.7 + i * 0.5) % 1; d.rotation.set(-(f < 0.5 ? Math.sin(f * 2 * PI) * 0.42 : 0), MA.ry, 0, 'YXZ'); });
          const b = Math.sin(t * 5.2) * (0.5 + 0.5 * Math.sin(t * 0.8)); budino.rotation.set(b * 0.06, AZ, Math.cos(t * 5.2) * 0.07, 'YXZ'); budino.scale.set(1 - b * 0.03, 1 + b * 0.05, 1 - b * 0.03);
          campana.rotation.set(0, AZ, Math.sin(t * 3.4) * 0.42, 'YXZ');
        },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
