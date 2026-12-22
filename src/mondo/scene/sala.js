/* Scenario dei trofei: la cripta-caveau.
 * Un'abside larga, in penombra: in fondo il portone rotondo da caveau, spalancato, con la raggiera di luce dietro; il battente
 * chiaro è girato contro la parete di sinistra. Sotto l'unica cornice corre uno zoccolo di pannelli chiari, sopra c'è il buio
 * con poche coppe grandi. Le insegne girano come una giostra su un binario ovale disegnato nel mosaico: quella scelta viene
 * avanti e sale sul piedistallo, davanti al portone. Pavimento, zoccolo, battente e portone sono chiari apposta: le insegne
 * ancora da vincere sono sagome nere e devono sempre staccare. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.scenario) return;
  const { sin, cos, PI, max, min, abs, atan2, hypot } = Math, clamp = M.clamp;
  const GIOSTRA = { z: -9, rx: 17, rz: 11 }, AVANTI = 1.4, muro = (f) => [sin(f) * 28, -6 - cos(f) * 19], PORTA = [1.4, 8.6, -22.7], PS = 1, GIRO = -2.68, CARD = [PORTA[0] - 9.3 * PS, PORTA[2] + 4.6];
  // la giostra: un ovale; la scelta viene avanti e sale sul piedistallo (prima sale, poi arriva), le altre stanno un passo indietro e sono molto più piccole
  const posto = (q) => { const a = clamp(q, -4.4, 4.4) * 0.4, d = abs(q), v = max(0, 1 - d), su = 1 - (1 - v) * (1 - v) * (1 - v), c = min(1, d), m = c * c * (3 - 2 * c); return { p: [sin(a) * GIOSTRA.rx, 0.14 + 2.16 * su, GIOSTRA.z + cos(a) * GIOSTRA.rz + AVANTI * v], s: (1 - 0.4 * m) / (1 + max(0, d - 1) * 0.2), ry: clamp(-q * 0.3, -0.9, 0.9) }; };
  const spicchio = (k, r1, r2, a0, a1, sp, o) => { const n = max(2, Math.ceil((a1 - a0) / 0.15)), p = []; for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([sin(a) * r2, cos(a) * r2]); } for (let i = n; i >= 0; i--) { const a = a0 + ((a1 - a0) * i) / n; p.push([sin(a) * r1, cos(a) * r1]); } return k.sagoma(p, sp, o); };
  // coppe e urne: profili torniti, sempre diversi
  const COPPE = [[[0.5, 0], [0.5, 0.12], [0.14, 0.3], [0.12, 0.8], [0.6, 1.3], [0.74, 1.9], [0.62, 1.9]], [[0.42, 0], [0.16, 0.2], [0.14, 0.5], [0.66, 0.9], [0.7, 1.5], [0.4, 1.7], [0.44, 1.9]], [[0.36, 0], [0.4, 0.1], [0.1, 0.24], [0.1, 1], [0.5, 1.2], [0.56, 1.75], [0.46, 1.75]]];
  const coppa = (k, i, o) => { k.tornito(COPPE[i % 3], 7, o); if (i % 2) for (const s of [-1, 1]) k.tubo([[s * 0.6, 1.7, 0], [s * 1.05, 1.5, 0], [s * 0.9, 1.05, 0], [s * 0.5, 0.95, 0]], 0.06, Object.assign({}, o, { lati: 3, x: (o.x || 0), y: (o.y || 0), s: o.s })); };

  M.scenario('sala', {
    tinta: 45, sole: [0.3, 0.62, 0.7], luna: [-0.35, 0.6, 0.7], cielo: { disegno: 'vuoto' }, ombra: { centro: [0, 3, -8], raggio: 32 }, nebbia: [90, 200, 0, 5], altaInsegna: 8.6, posto,
    pose: { base: { o: [0, 5.7, -3], r: 38.5, az: -0.08, el: 0.13, fov: 30, asp: 1.2 } },
    costruisci(k) {
      const r = k.rnd;
      /* il pavimento: una lastra chiara spezzata sul davanti, col mosaico a ovali attorno al centro della giostra */
      const orlo = []; for (let i = 0; i <= 22; i++) { const p = muro(-1.62 + (i * 3.24) / 22); orlo.push([p[0] * 1.06, p[1] - 1.6]); } [[27, 1], [21, 5.4], [14, 4.4], [9.5, 8], [5.4, 8.4], [1, 9.2], [-5, 8.6], [-9, 8.2], [-13, 4.6], [-19, 6], [-27, 1.5]].forEach((p) => orlo.push(p));
      k.gruppo({ y: -2.4 }, () => { k.estrudi(orlo, 2.4, { t: 'tinta/scuro' }); k.estrudi(orlo.map((q) => [q[0] * 0.985, q[1] - 0.3]), 1.6, { y: -1.6, t: 'nero' }); for (let i = 0; i < 12; i++) { const h = r.tra(6, 14), a = (i / 12) * 6.28; k.prisma(5, 0, r.tra(6, 10), h, { x: sin(a) * 15, z: -8 + cos(a) * 11, y: -h + 0.05, ry: i, t: 'scuro/nero' }); } });
      k.oggetto({ z: GIOSTRA.z, sx: GIOSTRA.rx / GIOSTRA.rz }, () => {
        const giro = (r1, r2, n, toni, alta, sfasa) => { for (let i = 0; i < n; i++) if (toni[i % toni.length]) k.corona(r1, r2, ((i + (sfasa || 0)) / n) * PI * 2, ((i + 1 + (sfasa || 0)) / n) * PI * 2 - 0.012, { t: toni[i % toni.length], alta }); };
        giro(3.9, 5.4, 16, ['chiaro', 'carta'], 0.05); giro(5.7, 5.95, 1, ['nero'], 0.05); giro(9.9, 10.2, 1, ['nero'], 0.05); giro(11.8, 12.1, 1, ['nero'], 0.05); giro(10.2, 11.8, 1, ['chiaro'], 0.04); giro(10.8, 11.2, 44, ['nero', 0], 0.09); giro(12.5, 14.1, 36, ['chiaro', 0, 'carta', 0], 0.05); giro(14.5, 14.8, 1, ['nero'], 0.05);
        for (let i = 0; i < 28; i++) { const a = (i / 28) * PI * 2, b = a + 0.1; k.macchia([[sin(a - 0.09) * 6.4, cos(a - 0.09) * 6.4], [sin(a + 0.09) * 6.4, cos(a + 0.09) * 6.4], [sin(a) * (i % 2 ? 8.2 : 9.3), cos(a) * (i % 2 ? 8.2 : 9.3)]], { t: i % 2 ? 'chiaro' : 'nero' }); }
        for (const [q, t, f] of [[3.5, 'nero', 0], [2.3, 'carta', PI / 8]]) k.macchia(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * PI * 2 + f, l = i % 2 ? q * 0.42 : q; return [sin(a) * l, cos(a) * l]; }), { t, alta: t === 'nero' ? 0.05 : 0.09 });
      });
      /* la lama di luce che esce dal portone e arriva al piedistallo: di notte è lei a rischiarare la sala */
      k.oggetto({ rit: 0.3 }, () => k.macchia([[PORTA[0] - 3.4, PORTA[2] + 4.4], [PORTA[0] + 3.4, PORTA[2] + 4.4], [6.6, 0.6], [4, 2.2], [-4, 2.2], [-6.6, 0.6]], { t: 'chiaro', alta: 0.12, luce: 0.6 }));
      /* il piedistallo di chi è scelto: quattro gradini a otto lati, alto, col bordo acceso */
      k.oggetto({ z: GIOSTRA.z + GIOSTRA.rz + AVANTI, rit: 0.2 }, () => { k.prisma(8, 4.2, 4, 0.4, { t: 'nero' }); k.prisma(8, 3.5, 3.3, 0.9, { y: 0.4, t: 'carta/tinta' }); k.prisma(8, 2.7, 2.5, 0.9, { y: 1.3, t: 'tinta/scuro' }); k.prisma(8, 1.8, 1.7, 0.25, { y: 2.2, t: 'carta/chiaro' }); k.prisma(8, 3.56, 3.56, 0.12, { y: 1.2, t: 'carta', linea: 0, luce: 0.6 }); for (let i = 0; i < 8; i++) k.box(0.5, 0.9, 0.12, { ry: (i / 8) * PI * 2, y: 1.3, z: 2.42, t: 'nero', linea: 0 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; k.macchia([[sin(a - 0.12) * 4.4, cos(a - 0.12) * 4.4], [sin(a + 0.12) * 4.4, cos(a + 0.12) * 4.4], [sin(a) * 6.2, cos(a) * 6.2]], { t: i % 2 ? 'carta' : 'nero', alta: 0.16 }); } });
      /* la parete: sette campate. Zoccolo di pannelli chiari (le insegne nere ci staccano sopra), una sola cornice, e sopra il buio */
      const giunti = [-1.56, -1.14, -0.78, -0.5, 0.5, 0.78, 1.14, 1.56], tipo = ['scaffale', 'nicchia', 'mensola', 'porta', 'mensola', 'nicchia', 'scaffale'];
      for (let b = 0; b < 7; b++) { const A = muro(giunti[b]), B = muro(giunti[b + 1]), x = (A[0] + B[0]) / 2, z = (A[1] + B[1]) / 2, w = hypot(B[0] - A[0], B[1] - A[1]) + 0.5;
        k.oggetto({ x, z, ry: atan2(-(B[1] - A[1]), B[0] - A[0]), rit: 0.5 + abs(b - 3) * 0.08 }, () => {
          k.box(w, 6.4, 1.4, { z: -0.7, t: 'carta/chiaro', luce: 0.12 }); k.box(w, 0.7, 1.7, { z: -0.7, t: 'nero' }); k.box(w, 0.6, 2.1, { y: 6.4, z: -0.7, t: 'tinta/scuro' }); k.box(w, 0.14, 0.1, { y: 5.8, z: 0.02, t: 'nero', linea: 0 }); k.box(w, 30, 1.2, { y: 7, z: -0.7, t: 'scuro/nero' });
          if (tipo[b] === 'nicchia') { const p = [[-2.7, 0]]; for (let i = 0; i <= 10; i++) { const a = PI - (i / 10) * PI; p.push([cos(a) * 2.7, 5.6 + sin(a) * 2.7]); } p.push([2.7, 0]); k.sagoma(p, 0.1, { y: 7, z: -0.06, t: 'chiaro', linea: 0, luce: 0.25 }); k.arco(5.4, 8.3, 0.6, { y: 7, z: 0.2, prof: 0.9, t: 'nero' }); k.gruppo({ y: 7, z: 0.5, s: 3.3 }, () => coppa(k, b, { t: 'nero' })); }
          if (tipo[b] === 'scaffale') { k.box(w - 2.4, 8.6, 0.5, { y: 7, z: 0, t: 'nero' }); k.box(w - 2, 0.34, 1.5, { y: 11.4, z: 0.5, t: 'tinta/scuro' }); k.gruppo({ x: -1.5, y: 7, z: 0.7, s: 2.2 }, () => coppa(k, b, { t: 'tinta/nero' })); k.gruppo({ x: 1.3, y: 11.74, z: 0.7, s: 1.9 }, () => coppa(k, b + 1, { t: 'carta/chiaro' })); }
          if (tipo[b] === 'mensola') { k.tronco(3.8, 1.5, 1.6, 0.4, 1.2, { y: 9, z: 0.6, t: 'nero' }); k.box(4.2, 0.4, 1.8, { y: 10.2, z: 0.6, t: 'tinta/scuro' }); k.gruppo({ y: 10.6, z: 0.7, s: 2.9 }, () => coppa(k, b > 3 ? 1 : 2, { t: 'tinta/nero' })); }
        }); }
      /* le colonne ai giunti: chiare, con una sola cinta nera all'altezza della cornice */
      giunti.forEach((f) => { const p = muro(f), d = hypot(p[0], p[1] + 6), x = p[0] * (1 - 1.5 / d), z = -6 + (p[1] + 6) * (1 - 1.5 / d);
        k.oggetto({ x, z, rit: 0.4 }, () => { k.box(3.3, 1, 3.3, { ry: f, t: 'nero' }); k.prisma(10, 1.25, 1.08, 17, { y: 1, t: 'carta/tinta' }); k.prisma(10, 1.32, 1.32, 0.6, { y: 6.4, t: 'nero', linea: 0 }); k.tronco(2.2, 2.2, 3.4, 3.4, 1.3, { y: 18, ry: f, t: 'nero' }); k.box(3.8, 14, 3.8, { y: 19.3, ry: f, t: 'nero' }); }); });
      /* il portone del caveau: la luce calda, la cornice di pietra chiara coi bulloni, i gradini */
      k.oggetto({ x: PORTA[0], y: PORTA[1], z: PORTA[2], s: PS, rit: 0.3 }, () => {
        k.prisma(36, 7.3, 7.3, 0.2, { rx: PI / 2, z: 0, t: 'chiaro', linea: 0, luce: 0.8 }); for (let i = 0; i < 4; i++) { spicchio(k, 7.2, 9.3, (i * PI) / 2, ((i + 1) * PI) / 2 + 0.01, 1.8, { z: 0.6, t: 'carta/chiaro', linea: 1.4 }); spicchio(k, 6.5, 7.2, (i * PI) / 2, ((i + 1) * PI) / 2 + 0.01, 1.2, { z: 0.5, t: 'tinta/scuro' }); }
        for (let i = 0; i < 16; i++) k.prisma(6, 0.34, 0.26, 0.3, { rz: -(i / 16) * PI * 2, y: 8.25, z: 2.4, rx: PI / 2, t: 'nero' });
      });
      k.oggetto({ x: PORTA[0], z: PORTA[2] + 2.4, rit: 0.3 }, () => { for (let i = 0; i < 2; i++) k.prisma(12, 9.4 - i * 1.5, 9.4 - i * 1.5, 0.5, { y: i * 0.5, sz: 0.42, t: i % 2 ? 'tinta/scuro' : 'carta/tinta' }); });
      /* il battente: spalancato, girato contro la parete di sinistra; chiaro, fa da fondo alle insegne di quel lato */
      k.oggetto({ x: CARD[0], y: PORTA[1], z: CARD[1], ry: GIRO, s: PS, rit: 0.6 }, () => {
        k.prisma(28, 7.1, 7.5, 1.5, { rx: -PI / 2, x: 8, z: 0.75, t: 'chiaro/tinta', linea: 1.6 }); k.prisma(28, 6, 6, 0.16, { rx: -PI / 2, x: 8, z: -0.75, t: 'tinta/scuro', linea: 0 }); k.prisma(28, 5.4, 5.4, 0.16, { rx: -PI / 2, x: 8, z: -0.8, t: 'carta/chiaro', linea: 0 });
        for (let i = 0; i < 12; i++) k.gruppo({ x: 8, rz: (i / 12) * PI * 2 }, () => { k.prisma(6, 0.36, 0.3, 0.3, { rx: -PI / 2, y: 6.6, z: -0.75, t: 'nero' }); if (i % 3 === 0) k.box(0.9, 1.9, 0.7, { y: 6.6, z: 0.36, t: 'nero' }); });
        k.prisma(8, 0.8, 0.8, 15, { y: -8.6, t: 'nero' }); for (const y of [3, -5]) k.box(1.4, 1.4, 4.4, { y, x: -0.6, z: 2.4, ry: -GIRO, t: 'nero' });
      });
    },
    vivo(S) {
      const faro = S.fascio({ da: [7, 34, 12], a: [0, 2.4, GIOSTRA.z + GIOSTRA.rz + AVANTI], r1: 0.5, r2: 4.2 }), lama = S.fascio({ da: [PORTA[0], PORTA[1], PORTA[2] + 1], a: [0.4, 0.5, 0], r1: 5, r2: 7, tono: 'chiaro', forza: 0.4, dietro: 0 });
      // la ruota del battente e la raggiera di luce dietro il portone: girano lente in versi opposti
      const ruota = S.mobile({ x: CARD[0] + PS * (8 * cos(GIRO) - 1.3 * sin(GIRO)), y: PORTA[1], z: CARD[1] + PS * (-8 * sin(GIRO) - 1.3 * cos(GIRO)), ry: GIRO, s: PS }, (k) => { k.anello(2.9, 0.3, { t: 'tinta/scuro', giri: 16, lati: 5 }); for (let i = 0; i < 5; i++) k.gruppo({ rz: (i / 5) * PI * 2 }, () => { k.box(0.44, 2.9, 0.34, { z: -0.17, t: 'nero' }); k.prisma(6, 0.44, 0.44, 0.5, { y: 3.2, x: 0, t: 'nero' }); }); k.prisma(8, 0.9, 0.9, 0.9, { rx: PI / 2, z: -0.45, t: 'nero' }); });
      const raggi = S.mobile({ x: PORTA[0], y: PORTA[1], z: PORTA[2] + 0.26, s: PS, ombra: false, bordo: 0.01 }, (k) => { for (let i = 0; i < 14; i++) k.sagoma([[0, 0], [0.62, 7.1], [-0.62, 7.1]], 0.04, { rz: (i / 14) * PI * 2, t: 'carta', linea: 0, luce: 1 }); k.prisma(20, 2.4, 2.4, 0.06, { rx: PI / 2, t: 'carta', linea: 0, luce: 1 }); });
      const oro = S.polvere({ tipo: 'neve', n: 200, area: [40, 16, 30], centro: [0, 8, -8], vel: [0.12, 0.22, 0.05], grande: 0.15, toni: ['chiaro', 'carta', 'tinta'] });
      let notte = 0, preso = 1;
      return {
        aggiorna(dt, t) { ruota.rotation.z = t * 0.12; raggi.rotation.z = -t * 0.05; lama.forza((0.3 + notte * 0.45) * (1 + 0.1 * sin(t * 0.7))); },
        ora(n) { notte = n; lama.forza(0.3 + n * 0.45); oro.userData.quanta = 0.5 + n * 0.3; faro.forza(preso * (0.7 - n * 0.4)); },
        scelto(v) { preso = v ? 1 : 0.35; faro.forza(preso * (0.7 - notte * 0.4)); },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
