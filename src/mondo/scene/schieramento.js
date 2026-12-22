/* Scenario dei concorrenti: il palco dello schieramento, la sera prima del grande incontro.
 * Tre tribune spezzate ad arco (quote e pendenze diverse) per il cast; davanti a destra la pedana che sporge nel vuoto
 * con la carta gigante di chi è scelto; dietro l'anello spezzato del logo, il ponte luci, il tabellone, le casse. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.scenario) return;
  const { sin, cos, PI, max, min, ceil, floor, round, sqrt, hypot, atan2 } = Math;
  /* ---------- le tribune: centro della prima fila, giro, quota, posti per fila, pendenza ---------- */
  const TRIB = [{ x: -5, z: -8.5, ry: 0.05, y: 0.5, m: 8, rz: 0 }, { x: -19.8, z: -3.2, ry: 0.66, y: 1.7, m: 5, rz: -0.04 }, { x: 9.6, z: -10, ry: -0.42, y: 2.6, m: 4, rz: 0.045 }];
  const PASSO = 2.3, ALZ = 2.2, FONDO = 2.6, FILE = 6, PER_FILA = TRIB.reduce((s, t) => s + t.m, 0), PRIMO = [10, 1.5, 7];
  const nelMondo = (t, x, y, z) => { const a = x * cos(t.rz) - y * sin(t.rz), b = x * sin(t.rz) + y * cos(t.rz); return [t.x + a * cos(t.ry) + z * sin(t.ry), t.y + b, t.z - a * sin(t.ry) + z * cos(t.ry)]; };
  /* i posti: si riempiono prima le file basse e il centro di ogni tribuna (la centrale per prima), così con pochi concorrenti
   * nessuno resta solo in piccionaia; da 1 a 3 scendono sul palco, accanto alla pedana. Sei file per 17: fino a 102 senza stringere le carte. */
  const SEDI = []; TRIB.forEach((t, b) => { for (let f = 0; f < FILE; f++) for (let j = 0; j < t.m; j++) { const d = j - (t.m - 1) / 2; SEDI.push({ p: nelMondo(t, d * PASSO, f * ALZ + 0.22, -f * FONDO - 0.25), peso: f + (Math.abs(d) / t.m) * 0.9 + (b ? 0.3 : 0), o: f * 100 + b * 20 + j }); } });
  const ORDINE = SEDI.slice().sort((a, b) => a.peso - b.peso || a.o - b.o), VICINI = [[2.6, 0.2, 3.4], [-0.8, 0.2, 5.6], [0.2, 0.2, 0.6]];
  const posti = (n) => (n <= VICINI.length ? VICINI.slice(0, n) : ORDINE.slice(0, n).sort((a, b) => a.o - b.o).map((q) => q.p));
  // uno spicchio d'anello disegnato in verticale: angoli da «mezzogiorno», in senso orario
  const spicchio = (k, r1, r2, a0, a1, sp, o) => { const n = max(2, ceil((a1 - a0) / 0.15)), p = []; for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([sin(a) * r2, cos(a) * r2]); } for (let i = n; i >= 0; i--) { const a = a0 + ((a1 - a0) * i) / n; p.push([sin(a) * r1, cos(a) * r1]); } return k.sagoma(p, sp, o); };
  // una trave a traliccio lungo x, lunga l
  const trave = (k, l, h, o) => k.gruppo(o || {}, () => { const n = round(l / h / 1.1); for (const [y, z] of [[0, 0], [h, 0], [0, -h], [h, -h]]) k.tubo([[-l / 2, y, z], [l / 2, y, z]], 0.13, { t: 'nero', lati: 4 }); for (let i = 0; i < n; i++) { const a = -l / 2 + (l * i) / n, b = a + l / n; k.tubo([[a, i % 2 ? h : 0, 0], [b, i % 2 ? 0 : h, 0]], 0.08, { t: 'nero', lati: 3 }); k.tubo([[a, 0, i % 2 ? -h : 0], [b, 0, i % 2 ? 0 : -h]], 0.08, { t: 'nero', lati: 3 }); } });
  // una cassa da concerto: scatola nera, bocca chiara, cono
  const cassa = (k, w, h, o) => k.gruppo(o || {}, () => { k.box(w, h, w * 0.8, { t: 'scuro/nero' }); k.box(w * 0.86, h * 0.84, 0.1, { y: h * 0.08, z: w * 0.4, t: 'nero', linea: 0 }); const r = min(w, h) * 0.36; k.prisma(10, r, r * 0.5, 0.3, { rx: PI / 2, y: h / 2, z: w * 0.4 - 0.16, t: 'tinta/scuro' }); k.prisma(10, r * 0.4, r * 0.3, 0.16, { rx: PI / 2, y: h / 2, z: w * 0.4 + 0.1, t: 'carta/chiaro', luce: 0.6 }); });
  // un faro appeso: guarda in basso e in avanti
  const faro = (k, o) => k.gruppo(o, () => { k.tubo([[0, 0, 0], [0, -0.7, 0]], 0.07, { t: 'nero', lati: 4 }); k.gruppo({ y: -1.1, rx: 0.9 }, () => { k.prisma(8, 0.42, 0.62, 1.3, { rx: PI / 2, z: -0.5, t: 'nero' }); k.prisma(8, 0.5, 0.5, 0.08, { rx: PI / 2, z: 0.82, t: 'carta', linea: 0, luce: 1 }); }); });

  M.scenario('schieramento', {
    tinta: 43, sole: [0.3, 0.62, 0.7], luna: [-0.45, 0.6, 0.6], cielo: { disegno: 'fasce' }, ombra: { centro: [-2, 2, -6], raggio: 30 }, nebbia: [80, 190, 0, 5],
    posti, primo: PRIMO, altaPrimo: 8, altaPedina: 2.6,
    pose: { base: { o: [7.4, 6.2, 8.2], r: 21, az: 0.45, el: -0.04, fov: 30, asp: 1.2 }, tutti: { o: [-5.5, 7.5, -9], r: 70, az: 0.06, el: 0.4, fov: 30, asp: 1.6 } },
    costruisci(k) {
      const r = k.rnd;
      /* il piano del palco: una lastra chiara spezzata, con le strisce diagonali da pista e la freccia verso la pedana */
      const orlo = [[-33, 3], [-30, 9], [-21, 12.5], [-12, 10.5], [-4, 13], [3, 9.5], [7, 6], [17, 3.5], [24, -4], [27, -15], [21, -27], [6, -33], [-12, -34], [-27, -28], [-35, -14]];
      k.gruppo({ y: -1.8 }, () => { k.estrudi(orlo, 1.8, { t: 'carta/tinta' }); k.estrudi(orlo.map((p) => [p[0] * 0.97, p[1] * 0.97 - 0.4]), 1.4, { y: -1.4, t: 'nero' }); orlo.forEach((p, i) => { const h = r.tra(5, 13); k.prisma(5, 0, r.tra(5, 9), h, { x: p[0] * 0.66, z: p[1] * 0.66, y: -h - 1.3, ry: i, t: 'scuro/nero' }); }); });
      k.oggetto({}, () => {
        for (let i = 0; i < 3; i++) { const x = -37 + i * 3.1; k.macchia([[x, 12], [x + 1.5, 12], [x + 9.5, 0.4], [x + 8, 0.4]], { t: i === 1 ? 'tinta' : 'nero' }); }
        k.macchia([[-12, 5.4], [-9.6, -2.6], [4.5, 1.2], [5.2, -0.8], [9.4, 3.4], [3.4, 6.8], [4, 4.6]], { t: 'tinta', alta: 0.09 }); k.macchia([[-11.2, 4.8], [-9.2, -1.8], [-6.6, -1.1], [-8.6, 5.3]], { t: 'nero', alta: 0.13 });
      });
      /* le tre tribune: gradoni neri, piani chiari, un filo di luce sotto ogni fila, i fianchi sbrecciati */
      TRIB.forEach((t, b) => k.oggetto({ x: t.x, y: t.y, z: t.z, ry: t.ry, rz: t.rz, rit: 0.2 + b * 0.12 }, () => {
        const W = t.m * PASSO + 1.5;
        for (let f = 0; f < FILE; f++) { const a = r.tra(0.1, b === 2 ? 1 : 2.4), c = r.tra(0.1, b === 1 ? 1 : 2.4), w = W + a + c, x = (c - a) / 2, y = f * ALZ, z = -f * FONDO;
          k.box(w, y + t.y + 4, FONDO, { x, y: -t.y - 4, z, t: 'nero' }); k.box(w + 0.24, 0.22, FONDO + 0.14, { x, y, z, t: f % 2 ? 'tinta/scuro' : 'chiaro/tinta' });
          k.box(w - 0.4, 0.1, 0.06, { x, y: y - 0.42, z: z + FONDO / 2 + 0.04, t: 'carta', linea: 0, luce: 1 }); }
        for (let i = 0; i < 5; i++) k.sagoma([[0, 0], [0.7, 0], [1.6, 1.25], [0.9, 1.25]], 0.05, { x: -W / 2 + 0.6 + (i * (W - 2.4)) / 4, y: -t.y, z: FONDO / 2 + 0.04, sy: (t.y - 0.1) / 1.25, t: 'tinta', linea: 0 });
        [[-W / 2 - 1.2, 6.4], [W / 2 + 1.2, 4.6]].forEach(([x, h], i) => k.gruppo({ x, z: -FILE * FONDO + 1.2 }, () => { const H = FILE * ALZ + h; k.tubo([[0, -t.y, 0], [0, H, 0]], 0.13, { t: 'nero', lati: 4 }); k.sagoma([[0, H], [3.4, H - 0.7], [0.9, H - 1.4], [3, H - 2.4], [0, H - 2.6]], 0.05, { t: (b + i) % 2 ? 'carta/chiaro' : 'tinta/scuro', vento: 1.3 }); }));
      }));
      /* la pedana che sporge nel vuoto: esagono di carta su mensole nere */
      k.oggetto({ x: PRIMO[0], z: PRIMO[2], ry: 0.3, rit: 0.5 }, () => {
        k.prisma(6, 6.2, 5.4, 0.7, { t: 'nero' }); k.prisma(6, 5.2, 5.2, 0.2, { y: 0.7, t: 'tinta/scuro' });
        
        for (const a of [0.5, 1.4, 2.2]) k.gruppo({ ry: a }, () => k.sagoma([[0, 0], [0, -4.6], [5.4, 0]], 0.5, { ry: PI / 2, t: 'scuro/nero' }));
      });
      /* l'anello spezzato del logo, gigante, piantato dietro: carta con l'ombra nera fuori registro */
      k.oggetto({ x: -7, y: 9.8, z: -28, s: 0.92, rit: 0.75 }, () => {
        for (let i = 0; i < 4; i++) spicchio(k, 11.2, 16.4, (i * PI) / 2, ((i + 1) * PI) / 2 + 0.01, 0.5, { z: -1.4, t: 'nero', linea: 0 });
        for (let i = 0; i < 15; i++) { const a = (i / 15) * PI * 2 + 0.2, l = i % 2 ? r.tra(4, 6) : r.tra(7.5, 11); k.sagoma([[-1.9, 16], [1.9, 16], [r.tra(-0.8, 0.8), 16 + l]], 0.4, { rz: -a, z: -1.4, t: 'nero', linea: 0 }); }
        const S = [[-2.86, -2.2], [-2.06, -1.22], [-0.36, 0.5], [0.64, 1.34], [1.46, 2.26], [2.4, 3.0]];
        S.forEach(([a, b], i) => { spicchio(k, 12.2, 15.2, a, b, 1.5, { t: 'carta/chiaro', linea: 1.4 }); if (i % 2) spicchio(k, 16, 16.5, a + 0.1, b - 0.1, 0.4, { z: -0.6, t: 'tinta/scuro' }); });
        k.gruppo({ x: -3.4, y: 2.6, z: 1.5, rz: 0.26, ry: 0.3 }, () => spicchio(k, 12.2, 15.2, -1.1, -0.48, 1.5, { t: 'carta/chiaro', linea: 1.4 })); // il pezzo che si stacca
        for (let i = 0; i < 9; i++) { const a = -1.25 + r.tra(0, 0.9), q = r.tra(16.5, 22); k.prisma(3, r.tra(0.3, 0.9), 0, r.tra(0.8, 2.2), { x: sin(a) * q, y: cos(a) * q, z: r.tra(-1, 2), rz: r.tra(0, 6), rx: r.tra(0, 3), t: i % 3 ? 'carta/chiaro' : 'nero' }); }
        for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2; if (S.some(([p, q]) => { const e = a > PI ? a - PI * 2 : a; return e > p + 0.08 && e < q - 0.08; })) k.box(0.34, 0.34, 0.1, { x: sin(a) * 13.7, y: cos(a) * 13.7, z: 0.76, rz: -a, t: 'nero', linea: 0, luce: 1 }); }
      });
      /* il ponte luci: due torri a traliccio, la trave, i fari; a destra, appeso storto, il tabellone */
      k.traliccio(24, { x: -29, z: -19, w: 1.5 }); k.traliccio(26, { x: 22, z: -22, w: 1.5 }); trave(k, 53, 1.5, { x: -3.5, y: 22.5, z: -19.6, rz: 0.035 });
      k.oggetto({ x: -3.5, y: 22.5, z: -20.4, rz: 0.035, rit: 0.9 }, () => { [-21, -17, -13, -4, 0, 4, 13, 17].forEach((x, i) => faro(k, { x, ry: ((i % 3) - 1) * 0.5 })); });
      k.oggetto({ x: 15.5, y: 14.6, z: -17.6, ry: -0.36, rz: 0.07, rit: 0.85 }, () => {
        k.box(10.6, 5.4, 0.9, { t: 'nero' }); k.box(9.8, 4.6, 0.1, { y: 0.4, z: 0.46, t: 'carta/chiaro', linea: 0, luce: 1 }); for (let i = 0; i < 2; i++) k.box(9.8, 0.12, 0.06, { y: 0.75 + i * 0.34, z: 0.54, t: 'nero', linea: 0 });
        k.tubo([[-4, 5.4, 0], [-4.4, 8.6, -1.6]], 0.1, { t: 'nero', lati: 3 }); k.tubo([[4, 5.4, 0], [3.4, 7.6, -1.6]], 0.1, { t: 'nero', lati: 3 });
      });
      k.oggetto({ x: -14, z: -17.5, rit: 0.7 }, () => { k.tronco(2.6, 2.6, 1.7, 1.7, 12.4, { t: 'nero' }); k.box(2.4, 0.3, 2.4, { y: 12.4, t: 'tinta/scuro' }); }); // il pilone del faro di sinistra
      /* le casse enormi: due pile a terra, storte */
      k.oggetto({ x: -29.5, z: -10, ry: 0.9, rit: 0.6 }, () => { cassa(k, 5, 4.4, {}); cassa(k, 4.6, 4, { y: 4.4, ry: 0.1 }); cassa(k, 4.2, 3.4, { y: 8.4, ry: -0.08, rz: 0.03 }); });
      k.oggetto({ x: 21.5, z: -11, ry: -0.75, rit: 0.6 }, () => { cassa(k, 5.4, 4.8, {}); cassa(k, 5, 4.2, { y: 4.8, ry: -0.12 }); cassa(k, 4.4, 3.6, { y: 9, ry: 0.06, rz: -0.04 }); cassa(k, 3.2, 2.6, { y: 12.6, ry: 0.2 }); k.box(2.2, 0.3, 2.2, { y: 15.2, t: 'tinta/scuro' }); });
      /* cavi e bandierine */
      k.oggetto({ rit: 0.95 }, () => {
        const cavo = (a, b, giu, rr) => { const p = []; for (let i = 0; i <= 8; i++) { const q = i / 8; p.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - sin(q * PI) * giu, a[2] + (b[2] - a[2]) * q]); } k.tubo(p, rr || 0.09, { t: 'nero', lati: 3, linea: 0.6 }); return p; };
        cavo([-29, 23.5, -19], [-29.5, 11.6, -10], 3); cavo([22, 25.5, -22], [21.5, 15, -11], 3);
        for (const [da, a2, giu] of [[[-29, 21, -18.5], [-12, 22.4, -27.5], 4]]) { const fest = cavo(da, a2, giu, 0.06); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { const q = j / 2, a = fest[i], b = fest[i + 1], c = i * 2 + j; k.sagoma([[-0.75, 0], [0.75, 0], [0, -1.9]], 0.04, { x: a[0] + (b[0] - a[0]) * q, y: a[1] + (b[1] - a[1]) * q, z: a[2] + (b[2] - a[2]) * q, t: c % 3 === 0 ? 'carta' : c % 3 === 1 ? 'tinta/scuro' : 'nero', vento: 1.2, linea: 0.8 }); } }
        // davanti, bassi: le spie di palco e i cavi a terra
        [[-20, 9.6, 2.6], [-14.5, 8.2, 2.9], [-2.5, 10.4, 3.3]].forEach(([x, z, ry]) => k.gruppo({ x, z, ry }, () => { k.cuneo(2.4, 1.3, 1.7, { t: 'nero' }); k.box(1.9, 0.08, 1.2, { y: 0.66, rx: -0.65, z: 0.06, t: 'tinta/scuro', linea: 0 }); }));
        k.tubo([[-20, 0.1, 9], [-17, 0.1, 6.5], [-18, 0.1, 4], [-22, 0.1, 2.5], [-27, 0.1, 3.6]], 0.1, { t: 'nero', lati: 3 }); k.tubo([[-2.5, 0.1, 10], [-1, 0.1, 7.4], [-4, 0.1, 6], [-13, 0.1, 7.4], [-14.5, 0.1, 8]], 0.1, { t: 'nero', lati: 3 });
      });
      
    },
    vivo(S) {
      const fascio = S.fascio({ da: [PRIMO[0] + 12, 38, PRIMO[2] - 3], a: PRIMO, r1: 0.7, r2: 5.6, forza: 1 });
      // due teste mobili sulle torri: spazzano lente le tribune
      const testa = (x, y, z) => { const m = S.mobile({ x, y, z }, (k) => { k.box(1.6, 0.5, 1.6, { y: -0.5, t: 'nero' }); k.prisma(8, 0.6, 0.85, 1.9, { rx: PI / 2, z: -0.7, t: 'scuro/nero' }); k.prisma(8, 0.72, 0.72, 0.1, { rx: PI / 2, z: 1.2, t: 'carta', linea: 0, luce: 1 }); }); m.rotation.order = 'YXZ'; return { m, f: S.fascio({ da: [x, y, z], a: [0, 0, 0], r1: 0.5, r2: 5.5, tono: 'carta', forza: 0.55, dietro: 0 }) }; };
      const A = testa(-14, 13.4, -17.5), B = testa(21.4, 16.2, -11.2);
      const punta = (h, x, y, z) => { const p = h.m.position, dx = x - p.x, dy = y - p.y, dz = z - p.z; h.m.rotation.y = atan2(dx, dz); h.m.rotation.x = atan2(-dy, hypot(dx, dz)); h.f.a.set(x, y, z); };
      S.scritta('IL CAST', { x: 15.3, y: 17.5, z: -16.7, ry: -0.36, rz: 0.07, alta: 1.9, tono: 'nero' });
      const lumi = S.polvere({ tipo: 'lucciole', n: 110, area: [60, 26, 34], centro: [-4, 14, -10], vel: [0.25, 0.4, 0.1], grande: 0.26, toni: ['carta', 'chiaro', 'carta'], quanta: 0 });
      // il piatto della pedana gira piano sotto la carta: esagono di carta, anello nero, tacche e luci sul bordo
      const piatto = S.mobile({ x: PRIMO[0], y: 0.9, z: PRIMO[2] }, (k) => { k.prisma(6, 5.1, 4.8, 0.62, { t: 'carta/tinta' }); k.corona(3.5, 3.9, 0, PI * 2, { y: 0.58, t: 'nero' }); k.corona(4.25, 4.45, 0.4, 2.6, { y: 0.58, t: 'tinta' }); k.corona(4.25, 4.45, 3.5, 5.7, { y: 0.58, t: 'nero' });
        for (let i = 0; i < 6; i++) k.gruppo({ ry: (i / 6) * PI * 2 + PI / 6 }, () => { k.box(1.5, 0.12, 0.08, { y: 0.26, z: 4.3, t: 'carta', linea: 0, luce: 1 }); k.sagoma([[-0.5, 0], [0.5, 0], [0, 0.9]], 0.3, { y: 0.62, z: 3.2, rx: -PI / 2, t: i % 2 ? 'nero' : 'tinta/scuro', linea: 0 }); }); });
      // l'aureola: le schegge dell'anello spezzato orbitano dietro la carta, in piedi, girate verso chi guarda
      const AZ = 0.45, aureola = S.mobile({ x: PRIMO[0] - sin(AZ) * 3.4, y: PRIMO[1] + 4.6, z: PRIMO[2] - cos(AZ) * 3.4 }, (k) => {
        [[0.15, 1.2], [1.5, 2.25], [2.6, 3.9], [4.25, 4.7], [5, 6.05]].forEach(([a, b], i) => { spicchio(k, 6.2, 7.6, a, b, 0.5, { t: 'carta/chiaro', linea: 1.3 }); spicchio(k, 6.5, 7.9, a + 0.06, b + 0.06, 0.3, { z: -0.5, t: 'nero', linea: 0 }); if (i % 2) spicchio(k, 8.2, 8.5, a + 0.1, b - 0.1, 0.3, { z: -0.2, t: 'tinta/scuro' }); });
        for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, q = 8.6 + (i % 3) * 0.8; k.prisma(3, 0.5, 0, 1.3, { x: sin(a) * q, y: cos(a) * q, rz: -a + (i % 2 ? 0.6 : -0.4), t: i % 3 ? 'carta/chiaro' : 'nero' }); } });
      aureola.rotation.order = 'YXZ'; aureola.rotation.y = AZ; aureola.rotation.x = -0.08;
      const cori = S.polvere({ tipo: 'coriandoli', seme: 'pedana', n: 70, area: [15, 15, 15], centro: [PRIMO[0], 8, PRIMO[2]], vel: [0.15, -0.55, 0.1], vento: 0.6, grande: 0.3, toni: ['carta', 'tinta', 'nero', 'chiaro'] });
      let forza = 1, notte = 0, c = 1;
      return {
        aggiorna(dt, t) { piatto.rotation.y = t * 0.16; aureola.rotation.z = -t * 0.12; c += ((forza > 0.5 ? 1 : 0) - c) * Math.min(1, dt * 5); aureola.scale.setScalar(0.001 + c * (0.9 + sin(t * 0.8) * 0.014)); punta(A, -20 + sin(t * 0.21) * 17, 60, -30 + cos(t * 0.17) * 8); punta(B, 16 + sin(t * 0.18 + 2) * 17, 62, -26 + sin(t * 0.13) * 8); }, // verso il cielo: non passano mai davanti alle facce
        ora(n) { notte = n; A.f.forza(0.25 + n * 0.6); B.f.forza(0.25 + n * 0.6); lumi.userData.quanta = n; fascio.forza(forza * (0.7 + n * 0.3)); },
        scelto(v) { forza = v ? 1 : 0.2; cori.userData.quanta = v ? 1 : 0.25; fascio.forza(forza * (0.7 + notte * 0.3)); },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
