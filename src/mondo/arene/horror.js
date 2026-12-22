/* Last One Standing — Villa Maledetta (src/mondo/arene/horror.js).
 * Il colosso: la Bambola. L'isola è la sua casa di bambola: ha appena tolto il tetto con una mano e si affaccia a guardare
 * dentro, il mento sull'orlo; con l'altra mano tiene la croce di una marionetta. Un occhio è di vetro, l'altro è un buco.
 * Le stanze restano senza soffitto e senza pareti davanti, e in ognuna c'è un giocattolo solo, enorme. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const AZ = 0.62, CO = Math.cos(AZ), SI = Math.sin(AZ), S = 1.34;
  // dallo schermo alla pianta: r verso destra, a verso la camera (nella vista di base)
  const qui = (r, a, o) => Object.assign({ x: r * CO + a * SI, z: a * CO - r * SI, ry: AZ }, o);
  const D = qui(-1, -34.5), PORC = 'carta/tinta', BRACCIO = 'carta/scuro', CAPO = 'nero';

  /* ---------- il volto: una superficie sola, f(x, y) → z, su cui poggiano occhi, crepe, trucco e frangia ---------- */
  const curva = (T, c) => (y) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < y) i++; const p = (j) => T[Math.max(0, Math.min(T.length - 1, j))], a = p(i), b = p(i + 1), h = b[0] - a[0], u = M.clamp((y - a[0]) / h, 0, 1), m0 = (b[c] - p(i - 1)[c]) / (b[0] - p(i - 1)[0]) * h, q = p(i + 2), m1 = (q[c] - a[c]) / (q[0] - a[0]) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[c] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[c] + (u3 - u2) * m1; };
  const VISO = [[-0.5, 1, 4.6], [0, 2.2, 5.6], [1, 3.9, 6.6], [2.6, 5.8, 7.3], [5, 7.9, 7.8], [8, 8.9, 7.9], [11, 9, 8.2], [15, 8.4, 7.8], [19, 6, 5.4]];
  const ELMO = [[11.4, 10.9, 9.7], [13, 11.2, 10], [15.4, 10.9, 9.5], [17.8, 9.4, 8], [19.8, 6.8, 5.6], [21.2, 3.6, 3], [21.8, 1, 0.9]];
  const lato = (w, d, x, p) => d * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / w), p)), 1 / p), g2 = (a, b) => Math.exp(-a - b);
  const vw = curva(VISO, 1), vd = curva(VISO, 2), ew = curva(ELMO, 1), ed = curva(ELMO, 2);
  const viso = (x, y) => lato(vw(y), vd(y), x, 2.5) + 0.95 * g2(x * x / 0.42, (y - 4.9) * (y - 4.9) / 0.9) - 0.7 * g2(Math.pow(Math.abs(x) - 4, 2) / 3.4, Math.pow(y - 7.4, 2) / 2.6);
  const elmo = (x, y) => lato(ew(y), ed(y), x, 2.3);
  const guscio = (k, f, w, dietro, ys, n, o) => k.pelle(ys.map((y) => { const l = [], a = w(y); for (let i = 0; i <= n; i++) { const x = a * Math.sin((i / n - 0.5) * Math.PI); l.push([x, y, f(x, y)]); } for (let i = 1; i < 6; i++) { const q = i / 6 * Math.PI; l.push([a * Math.cos(q), y, -dietro(y) * Math.sin(q)]); } return l; }), o);
  // una macchia piatta appoggiata alla superficie f: i triangoli grandi si dividono, così segue la curva
  const posa = (k, f, pts, e, o) => { const v = [], giu = (a, b, c, n) => { if (n && Math.max(Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(c[0] - b[0], c[1] - b[1]), Math.hypot(a[0] - c[0], a[1] - c[1])) > 1.1) { const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], x = m(a, b), y = m(b, c), z = m(c, a); giu(a, x, z, n - 1); giu(x, b, y, n - 1); giu(z, y, c, n - 1); giu(x, y, z, n - 1); } else for (const p of [a, b, c]) v.push(p[0], p[1], f(p[0], p[1]) + e); };
    const V = pts.map((p) => new M.T.Vector2(p[0], p[1])); M.T.ShapeUtils.triangulateShape(V, []).forEach((t) => { const [a, b, c] = t.map((i) => pts[i]), s = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (s > 0) giu(a, b, c, 3); else giu(a, c, b, 3); }); return k.triangoliDa(v, Object.assign({ linea: 0 }, o)); };
  const tondo = (x, y, a, b, n, da) => Array.from({ length: n || 12 }, (_, i) => { const q = (i / (n || 12)) * Math.PI * 2 + (da || 0); return [x + Math.cos(q) * a, y + Math.sin(q) * b]; });
  // il pizzo in fondo alla manica: un anello a punte che si apre verso il polso
  const polsino = (k, a, b, r) => { const V = M.T.Vector3, p = new V(...a), d = new V(...b).sub(p), n = 9; const u = new V(0, 0, 1).cross(d).normalize(), w = d.clone().cross(u).normalize(), at = (g, q, e) => p.clone().addScaledVector(d, e).addScaledVector(u, Math.cos(g) * q).addScaledVector(w, Math.sin(g) * q).toArray(); const f = []; for (let i = 0; i < n; i++) { const g = i / n * Math.PI * 2, h = (i + 1) / n * Math.PI * 2, m = (g + h) / 2; for (const l of [[at(g, r * 1.02, 0), at(h, r * 1.02, 0), at(h, r * 1.14, 0.62), at(m, r * 1.24, 1.15), at(g, r * 1.14, 0.62)]]) f.push(l, l.slice().reverse()); } k.facce(f, { t: 'carta/tinta' }); };
  // un dito di porcellana: tre falangi e l'unghia laccata
  const dito = (k, p, r) => { k.arto(p, p.map((_, i) => r * (i === p.length - 1 ? 0.55 : 1 - i * 0.08)), { t: PORC, lati: 6 }); };

  M.arena('horror', {
    terra: 'nero', bordo: 'carta/chiaro', fianco: 'nero', fianco2: 'scuro/nero', sentiero: 'carta', ponte: 'carta/scuro', segno: 'carta', bandiere: ['tinta/nero', 'carta/chiaro'], linea: 2.2,
    cielo: { dipinto: null, disegno: 'scacchi', piega: [1.15, 0.03, 0], disco: [-0.02, 0.2, 0.31] }, sole: [0.8, 0.52, 0.42], luna: [0.1, 0.55, 0.8],
    pose: { base: { o: [-3.2, 8.2, -7.5], r: 122, az: AZ, el: 0.4, fov: 30, asp: 1.46 }, bassa: { o: [-4.5, 9.5, -7], r: 116, az: 0.5, el: 0.2, fov: 30, asp: 1.3 }, alta: { o: [-7, 4, -11], r: 130, az: AZ, el: 0.82, fov: 30, asp: 1.25 } },
    zone: [
      { alta: 0.5, terra: 'nero', piazza: [3.6, 0.6, 2.8] },                                  // cantina
      { alta: 0.8, terra: 'nero', piazza: [-2.4, 1.6, 3] },                                   // soffitta
      { alta: 3.6, terra: 'tinta/scuro', segno: 'nero', piazza: [1.4, 1.8, 2.9] },            // cappella
      { alta: -1, terra: 'carta/chiaro', segno: 'nero', bordo: 'tinta/nero', piazza: [2.2, 0.4, 3] },   // cimitero
      { alta: -1.4, terra: 'tinta/scuro', segno: 'nero', piazza: [-1.2, 2.2, 3.2] },          // biblioteca
      { alta: 0.4, terra: 'scuro/nero', piazza: [1.6, 0.8, 2.8] },                            // serra
      { alta: 1.4, terra: 'carta/chiaro', segno: 'tinta', bordo: 'tinta/nero', piazza: [-1.2, 1.6, 2.9] },  // salone
    ],
    costruisci(k, A) {
      // LE PARETI — tagliate dove stava il tetto: solo sui lati esterni lontani, così la casa resta aperta davanti
      const pareti = (i, h, t, riga) => A.zona(i, () => { const z = A.lastre[i], b = z.bordo; b.forEach((p, j) => { if (p[2] !== -1) return; const q = b[(j + 1) % b.length], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), mx = (p[0] + q[0]) / 2 - z.c[0], mz = (p[1] + q[1]) / 2 - z.c[1], fuori = ((p[0] + q[0]) / 2) * SI + ((p[1] + q[1]) / 2) * CO; if (fuori > -9 || l < 1) return;
        k.oggetto({ x: mx * 0.965, z: mz * 0.965, ry: Math.atan2(dx, dz) }, () => { k.box(0.6, h, l, { t }); k.box(0.7, 0.3, l + 0.1, { y: h, t: 'carta' }); const n = Math.round(l / 1.5); for (let s = 0; s < n; s++) k.box(0.68, h - 0.9, l / n * 0.42, { y: 0.9, z: (s + 0.5) * (l / n) - l / 2, t: riga, linea: 0 }); }); }); });
      pareti(2, 3.4, 'nero', 'scuro/nero'); pareti(6, 3.6, 'nero', 'tinta/scuro');

      // CANTINA — una botte grande come una stanza: perde, e la pozza arriva fino alla piazza
      A.zona(0, () => {
        k.oggetto(qui(-3.6, -1.8, { ry: AZ + 0.4, y: 2.35, s: 0.76 }), () => { k.gruppo({ rx: Math.PI / 2, y: 0 }, () => { k.tornito([[2.3, -3.6], [2.95, -1.6], [3.1, 0], [2.95, 1.6], [2.3, 3.6]], 12, { t: 'carta/tinta' }); k.prisma(12, 2.25, 2.25, 0.2, { y: 3.4, t: 'tinta/nero' }); for (const y of [-2.9, -1.3, 1.1, 2.7]) k.prisma(12, 3.12 - Math.abs(y) * 0.2, 3.12 - Math.abs(y) * 0.2, 0.45, { y, t: 'nero', linea: 0 }); });
          k.box(0.9, 0.9, 1.4, { y: -1.9, z: 4, t: 'nero' }); k.box(0.3, 1.3, 0.3, { y: -1, z: 4.2, t: 'nero' }); });
        k.oggetto(qui(-2, 2.6, { y: 0 }), () => { k.macchia([[-3.4, -1.4], [-1.6, -2.2], [0.2, -1.4], [1.4, -0.2], [0.8, 1.2], [2.2, 2.6], [0.4, 3], [-1, 2.2], [-2.2, 2.8], [-2.6, 1], [-4, 0.4]], { t: 'tinta', alta: 0.07 }); });
      });
      // SOFFITTA — la trave del tetto, caduta e spezzata in due (il cavallo a dondolo si muove: vedi vivo)
      A.zona(1, (z) => {
        const trave = (l, o) => k.oggetto(o, () => k.sagoma([[0, 0], [l, 0], [l + 1.5, 0.35], [l + 0.5, 0.6], [l + 1.9, 1.05], [l - 0.2, 1.4], [0, 1.4]], 1.4, { t: 'tinta/scuro' })); trave(4.4, qui(-3.4, 6.4, { ry: AZ + 0.28, rz: 0.06, y: -0.05 })); trave(3.2, qui(7.6, 3.6, { ry: AZ + 0.2 + Math.PI, rz: 0.2, y: -0.1 }));
        z.segni({ n: 22, t: 'scuro', lungo: 3.4, largo: 0.14, verso: AZ });
      });
      // CAPPELLA — la vetrata, in piedi da sola: la chiesa non c'è più
      A.zona(2, () => {
        k.oggetto(qui(-3.4, -3.2, { ry: AZ + 0.16, rz: 0.05, s: 0.94 }), () => { const og = (w, h) => { const p = [[-w, 0], [w, 0], [w, h * 0.6]]; for (let i = 1; i < 6; i++) { const u = i / 6; p.push([w * (1 - u * u * 0.95), h * (0.6 + 0.4 * u * (1.35 - 0.35 * u))]); } p.push([0, h * 1.02]); for (let i = 5; i > 0; i--) { const u = i / 6; p.push([-w * (1 - u * u * 0.95), h * (0.6 + 0.4 * u * (1.35 - 0.35 * u))]); } p.push([-w, h * 0.6]); return p; };
          k.sagoma(og(4.1, 14.2), 1.2, { t: 'carta/tinta' }); k.gruppo({ z: 0.08 }, () => k.sagoma(og(3.5, 13.4), 1.24, { t: 'nero', linea: 0 })); k.box(9.4, 1, 2.6, { t: 'nero/scuro' });
          const v = (p, t) => k.sagoma(p, 0.1, { z: 0.74, t, linea: 0, luce: 1 });
          for (let c = 0; c < 3; c++) { const x = (c - 1) * 2.15, w = 0.92, al = c === 1 ? 7.4 : 6.2; [[1.3, 2.9, 2.2], [3.2, 4.6, 5.4], [5.7, al - 0.5, al - 0.5]].forEach(([a, b, d], j) => { const e = c === 1 ? (b + d) / 2 : c ? d : b, f = c === 1 ? e : c ? b : d; const q = [[0, 0]]; q.length = 0; const y0 = j ? a : 1.3; q.push([x - w, y0], [x + w, y0], [x + w, f], [x, c === 1 ? e + 0.7 : (e + f) / 2], [x - w, e]); v(q, ['carta', 'tinta', 'chiaro', 'carta', 'tinta'][(c + j * 2) % 5]); }); }
          for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.39, b = a + 0.66; v([[Math.cos(a) * 0.7, 9.2 + Math.sin(a) * 0.7], [Math.cos(a) * 1.9, 9.2 + Math.sin(a) * 1.9], [Math.cos(b) * 1.9, 9.2 + Math.sin(b) * 1.9], [Math.cos(b) * 0.7, 9.2 + Math.sin(b) * 0.7]], i % 2 ? 'carta' : 'tinta'); } v(tondo(0, 9.2, 0.5, 0.5, 8), 'chiaro'); v([[-0.5, 11.4], [0.5, 11.4], [0, 12.7]], 'carta'); });
      });
      // CIMITERO — l'angelo ha le ali come lame, e la testa in mano
      A.zona(3, (z) => {
        k.oggetto(qui(-5.7, -0.9, { ry: AZ + 0.2, s: 1.02 }), () => { const t = 'nero/scuro'; k.tronco(3.6, 3.2, 3, 2.6, 1.7, { t: 'tinta/nero' });
          k.arto([[0, 1.6, 0], [0, 3.4, 0.1], [0, 5.2, 0], [0, 6.6, -0.1], [0, 7.4, -0.1]], [[1.5, 1.3], [1.15, 1], [0.95, 0.7], [1.35, 0.8], [0.4, 0.4]], { t, lati: 8, su: [0, 0, 1] }); k.prisma(6, 0.42, 0.36, 0.3, { y: 7.3, t: 'tinta', linea: 0.6 });
          for (const s of [-1, 1]) { k.arto([[s * 1.2, 6.7, 0], [s * 1.9, 5.2, 0.5], [s * 0.7, 4.6, 1.6]], [0.45, 0.4, 0.3], { t, lati: 5 }); k.sagoma([[s * 0.3, 7], [s * 1.6, 7.8], [s * 2.6, 9.8], [s * 5.6, 12.4], [s * 5, 10], [s * 6, 9.6], [s * 4.9, 8], [s * 5.7, 7.2], [s * 4.3, 6.2], [s * 4.9, 5.2], [s * 3.4, 4.7], [s * 3.6, 3.4], [s * 1.7, 4], [s * 0.3, 5.4]], 0.4, { z: -1, ry: -s * 0.12, t: 'carta/tinta' }); for (const [a, b, c, d] of [[2.2, 7.6, 4.6, 9.8], [2, 6.8, 4.4, 7.8], [1.7, 6, 3.8, 6.1], [1.4, 5.3, 2.9, 4.7]]) k.sagoma([[s * a, b - 0.12], [s * a, b + 0.12], [s * c, d]], 0.06, { z: -0.74, ry: -s * 0.12, t: 'nero', linea: 0 }); } k.sfera(0.86, { y: 4.9, z: 1.9, t: 'carta/tinta', sy: 1.15 }); for (const s of [-0.3, 0.3]) k.box(0.3, 0.12, 0.1, { x: s, y: 4.9, z: 2.72, t: 'nero', linea: 0 }); });
        z.segni({ n: 26, t: 'nero', lungo: 1, largo: 0.13 });
      });
      // BIBLIOTECA — tre volumi: due impilati, il terzo aperto in cima (la pagina che si volta è in vivo)
      A.zona(4, (z) => {
        const libro = (w, h, d, t) => { k.box(w, 0.26, d, { t }); k.box(w * 0.94, h, d * 0.92, { x: w * 0.02, y: 0.26, t: 'carta/chiaro' }); k.box(w, 0.26, d, { y: h + 0.26, t }); k.box(0.3, h + 0.52, d, { x: -w / 2, t }); for (const q of [0.35, 0.65]) k.box(w * 0.9, 0.05, d * 0.93, { x: w * 0.045, y: 0.26 + h * q, t: 'nero', linea: 0 }); };
        k.oggetto(qui(5.6, -2.4, { ry: AZ + 0.5 }), () => { libro(6, 1.5, 4.8, 'nero'); k.gruppo({ y: 2.02, ry: -0.5 }, () => libro(5.4, 1.2, 4.4, 'scuro/nero')); k.gruppo({ y: 3.75, ry: -0.2 }, () => { k.box(7.2, 0.24, 5, { t: 'nero' }); for (const s of [-1, 1]) k.pelle([-2.3, 2.3].map((q) => [[0, 0.2, q], [s * 3.4, 0.2, q], [s * 3.4, 0.5, q], [s * 2.2, 1.05, q], [s * 0.9, 1.15, q], [0, 0.5, q]]), { t: 'carta/chiaro' }); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.box(1.5, 0.05, 0.16, { x: s * 1.6, y: 1.13, z: -1.6 + i * 0.75, t: 'nero', linea: 0 }); }); });
        z.segni({ n: 20, t: 'nero', lungo: 1.5, largo: 0.13 });
      });
      // SERRA — la pianta carnivora ha già spinto fuori le costole di ferro
      A.zona(5, () => {
        k.oggetto(qui(-4, -0.6, { ry: AZ, s: 0.94 }), () => { for (const [a, n, m] of [[0.3, 0, 8], [1.35, 0, 5], [1.35, 6, 8], [2.4, 0, 3], [2.4, 6, 8]]) k.gruppo({ ry: a }, () => { const p = []; for (let j = n; j <= m; j++) { const q = j / 8 * Math.PI; p.push([Math.cos(q) * 3.8, Math.sin(q) * 5, 0]); } k.tubo(p, 0.22, { t: 'carta/chiaro', lati: 4 }); }); k.anello(3.8, 0.26, { rx: Math.PI / 2, y: 0.2, t: 'carta/chiaro', lati: 4, giri: 16 });
          k.arto([[0, 0, 0], [-1.1, 2.2, 0.3], [-0.6, 4.6, -0.4], [-0.6, 6.4, 0]], [0.95, 0.7, 0.62, 0.7], { t: 'tinta/nero' }); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.5; k.arto([[0, 0.2, 0], [Math.sin(a) * 1.9, 1.5, Math.cos(a) * 1.9], [Math.sin(a) * 3.5, 0.4, Math.cos(a) * 3.5]], [[0.3, 0.16], [1.15, 0.2], 0.03], { t: 'tinta/nero', lati: 4 }); }
          k.gruppo({ x: -0.5, y: 7.4, z: 0.5, ry: 0.5, rx: -0.2, s: 1.24 }, () => { for (const s of [1, -1]) k.gruppo({ rx: s > 0 ? -0.6 : 0.42, sy: s }, () => { k.arto([[0, 0.5, -1.7], [0, 1, 0], [0, 0.75, 2], [0, 0.2, 3.2]], [[0.8, 0.6], [2, 1], [1.7, 0.75], [0.3, 0.2]], { t: 'tinta/nero', lati: 8 }); for (let i = 0; i < 7; i++) { const a = -1.3 + i * 0.433; k.prisma(4, 0.28, 0, 1.3, { x: Math.sin(a) * 1.65, z: 0.9 + Math.cos(a) * 1.9, y: 0.35, rx: Math.PI, t: 'carta' }); } }); k.sfera(1.2, { t: 'nero', linea: 0, sz: 1.5 }); }); });
      });
      // SALONE — il pavimento a scacchi e la pendola che oscilla storta (il pendolo è in vivo)
      A.zona(6, (z) => {
        const q = 2.1; for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) if ((i + j) & 1) { const x = i * q, y = j * q, p = [[x - q / 2, y - q / 2], [x + q / 2, y - q / 2], [x + q / 2, y + q / 2], [x - q / 2, y + q / 2]]; if (z.dentro(x, y, 1.35)) k.macchia(p, { t: 'nero', alta: 0.04 }); }
        k.oggetto(qui(3.4, -2.4, { ry: AZ - 0.16, rz: -0.1 }), () => { const t = 'tinta/nero'; k.box(4.2, 1.9, 2.4, { t }); k.box(0.7, 5.2, 1.9, { x: -1.35, y: 1.9, t }); k.box(0.7, 5.2, 1.9, { x: 1.35, y: 1.9, t }); k.box(2.2, 5.2, 0.4, { y: 1.9, z: -0.7, t: 'nero' }); k.box(4.4, 3.8, 2.5, { y: 7.1, t }); k.falda(5.4, 2.8, 1.9, { y: 10.9, t: 'nero' }); k.prisma(5, 0.4, 0, 1.4, { y: 12.6, t: 'carta' });
          k.sagoma(tondo(0, 9, 1.6, 1.6, 14), 0.2, { z: 1.3, t: 'carta', luce: 1 }); k.sagoma([[-0.13, 8.9], [0.13, 8.9], [0.06, 10.3], [-0.06, 10.3]], 0.1, { z: 1.46, t: 'nero', linea: 0 }); k.sagoma([[0, 8.86], [0, 9.12], [-1, 9.7], [-1.05, 9.6]], 0.1, { z: 1.46, t: 'nero', linea: 0 }); });
      });

      // LA BAMBOLA, le parti ferme — capelli che cadono dietro, maniche a sbuffo, il braccio della marionetta
      k.gruppo(Object.assign({}, D, { s: S, rit: 0.5 }), () => { k.st.perno = [D.x, -40, D.z];
        k.arto([[0, -34, -6], [0, -12, -5], [0, 0, -5]], [[16, 5], [13.4, 5.4], [8, 5]], { t: 'nero', lati: 8, su: [0, 0, 1] });
        for (const s of [-1, 1]) k.arto([[s * 6, -9, -3], [s * 11, -6, -2], [s * 15.5, -5, -0.6], [s * 18, -4, 0.6]], [[3, 3], [5.4, 5], [5, 4.6], [2.6, 2.4]], { t: 'nero/scuro', lati: 9 });
        // il braccio sinistro: gomito in alto a sinistra, il polso piegato, le dita che pendono sulla croce
        k.arto([[-17, -4.4, 0.4], [-25, 0, 2], [-31, 6.4, 3]], [2.6, 2.5, 2.9], { t: 'nero/scuro', lati: 8 }); polsino(k, [-30.2, 5.6, 2.8], [-31.9, 8.2, 3.2], 2.9); k.sfera(1.75, { x: -31.6, y: 7.9, z: 3.2, t: 'nero' });
        k.arto([[-31.6, 8, 3.2], [-31.6, 13, 5], [-30, 19.6, 7]], [1.5, 1.75, 1.15], { t: BRACCIO, lati: 8 }); k.sfera(1.45, { x: -29.8, y: 20.4, z: 7.2, t: 'nero' });
        k.arto([[-29.4, 21, 7.4], [-27.4, 22, 8.2], [-25.2, 21.4, 9]], [[1.2, 0.9], [2.1, 1], [2, 0.85]], { t: PORC, lati: 8 });
        for (const [z, dx, dy, a] of [[1.7, 1, 0, 0], [0.6, 2.2, 1.2, 1], [-0.6, 3, 2.2, 1.2], [-1.6, 3.2, 3.2, 1.3]]) dito(k, a ? [[-25.6, 21.4, 9 + z], [-23.4, 21 + dy * 0.5, 9.4 + z], [-21.8 + dx * 0.2, 19.2 + dy, 9.6 + z], [-21.6 + dx * 0.3, 16.9 + dy, 9.4 + z]] : [[-25.6, 21.2, 9 + z], [-23.6, 20.6, 10.2], [-22.6, 18.6, 10.2], [-23, 16.4, 9.8]], 0.78);
        dito(k, [[-27.6, 21, 9.8], [-26.2, 19, 10.8], [-24.4, 17.4, 10.6], [-23.4, 16.2, 10]], 0.8); });
    },
    vivo(A) {
      // LA TESTA — il perno è il mento: si inclina a scatti, come un automa caricato a molla
      const testa = A.mobile(-1, { x: D.x + SI * 2 * S, y: 1.6, z: D.z + CO * 2 * S, ry: AZ, s: S, bordo: 2.6 }, (k) => {
        const ys = []; for (let y = -0.5; y < 16; y += 0.92) ys.push(y); guscio(k, viso, vw, (y) => vd(y) * 0.7, ys, 18, { t: PORC });
        guscio(k, elmo, ew, (y) => ed(y) * 1.15, [11.4, 13, 14.6, 16.2, 17.6, 18.8, 19.8, 20.7, 21.4, 21.8], 14, { t: CAPO });
        // le ciocche dritte ai lati e la nuca
        for (const s of [-1, 1]) k.pelle([[14, 10.6, 8.6, 6], [6, 10.9, 8.7, 6.2], [-2, 11.5, 8.6, 6], [-9, 12.2, 8.2, 5.6]].map(([y, a, b, z]) => [[s * b, y, z], [s * (a - 0.7), y, z - 0.4], [s * a, y, z - 3], [s * a, y, -3], [s * b, y, -3]]), { t: CAPO });
        // la frangia: tagli netti e la lama di luce sui capelli
        const f = (p, t, e) => posa(k, elmo, p, e || 0.08, { t }); for (const [x, h] of [[-8.4, 4], [-6.2, 2.4], [-3.9, 5], [-1.2, 3], [1.4, 4.6], [3.6, 2.2], [6, 4.4], [8.6, 2.6]]) f([[x - 0.16, 11.45], [x + 0.16, 11.45], [x * 0.92, 11.5 + h * 0.62]], 'tinta');
        for (const [a, b] of [[-9.2, 2.6], [3.6, 9]]) { const l = [], n = Math.round((b - a) / 0.62), arco = (x) => 16.9 - x * x * 0.012; for (let i = 0; i <= n; i++) { const x = M.lerp(a, b, i / n); l.push([x, arco(x) + Math.sin(i / n * Math.PI) * 0.4]); } for (let i = n - 1; i > 0; i--) { const x = M.lerp(a, b, i / n), q = Math.sin(i / n * Math.PI); l.push([x, arco(x) - 0.1 - q * (i % 2 ? 0.45 : 1.2 + (i % 3) * 0.45)]); } f(l, 'tinta'); }
        // i nastri, come due corna
        for (const s of [-1, 1]) k.gruppo({ x: s * 8.6, y: 17.6, z: 2.4, rz: -s * 0.62, ry: s * 0.25 }, () => { for (const q of [-1, 1]) { k.arto([[q * 0.4, 0, 0], [q * 3, 0.9, 0.3], [q * 6, 1.2, 0]], [[0.5, 0.9], [1.6, 1.1], [2.6, 0.5]], { t: 'tinta/nero', lati: 4, fase: 0, su: [0, 0, 1] }); k.sagoma([[q * 0.2, 0.2], [q * 2.4, -6.4], [q * 3.2, -5], [q * 4.6, -5.6], [q * 1.4, 0]], 0.5, { z: -0.6, t: 'tinta/nero' }); } k.box(1.9, 2, 2, { y: -1, t: 'carta/tinta' }); });
        const v = (p, t, e, o) => posa(k, viso, p, e || 0.1, Object.assign({ t }, o));
        // l'occhio di vetro
        v([[-6.6, 7.5], [-5.6, 6.1], [-4, 5.5], [-2.4, 6], [-1.6, 7.2], [-2.3, 8.7], [-4, 9.4], [-5.8, 8.9]], 'nero', 0.08); v([[-6.1, 7.5], [-5.3, 6.4], [-4, 5.9], [-2.7, 6.3], [-2.1, 7.2], [-2.7, 8.2], [-4, 8.7], [-5.4, 8.4]], 'carta', 0.14, { luce: 1 });
        v(tondo(-3.8, 7.3, 1.36, 1.5, 14), 'tinta', 0.2); v(tondo(-3.8, 7.3, 0.62, 0.95, 10), 'nero', 0.26); v(tondo(-3.3, 8, 0.36, 0.36, 8), 'carta', 0.32, { luce: 1 });
        for (const [x, y, a] of [[-6.3, 8.1, 2.7], [-6, 6.6, 3.5], [-5.1, 5.9, 4.1], [-3.9, 5.6, 4.6], [-2.9, 5.8, 5]]) v([[x - Math.sin(a) * 0.2, y + Math.cos(a) * 0.2], [x + Math.cos(a) * 1, y + Math.sin(a) * 1], [x + Math.sin(a) * 0.2, y - Math.cos(a) * 0.2]], 'nero', 0.12);
        // l'occhio che manca, e la crepa che lo attraversa dalla frangia alla mascella
        v([[2, 7.4], [2.9, 8.8], [4.3, 9.5], [5.7, 8.8], [6.5, 7.6], [5.9, 6.2], [4.8, 5.2], [3.9, 5.7], [2.6, 6.1]], 'nero', 0.1);
        v(tondo(4.2, 7.3, 0.42, 0.42, 8), 'scuro', 0.2, { luce: 1 });
        v([[4.2, 9.2], [5, 9.2], [5.6, 10.6], [4.9, 12], [4.4, 12], [4.8, 10.6]], 'nero', 0.1); v([[4.3, 5.6], [5.4, 5.6], [5.1, 4.2], [5.9, 3], [5, 1.6], [5.2, 3], [4.4, 4.1]], 'nero', 0.1); v([[5, 4.4], [5, 4], [6.6, 3.9], [7.6, 4.6]], 'nero', 0.1); v([[6.1, 7.9], [6.2, 7.3], [7.4, 7.9], [8.4, 7.4], [7.5, 8.3]], 'nero', 0.1); v([[2.5, 7], [2.7, 6.4], [1.6, 5.9], [1, 6.2]], 'nero', 0.1);
        // il trucco: guance tonde, naso, bocca a cuore
        v(tondo(-6.2, 3.9, 1.35, 1.25, 14), 'tinta', 0.09); v([[-0.5, 4.2], [-0.2, 4.35], [-0.25, 4.1]], 'nero', 0.12); v([[0.5, 4.2], [0.25, 4.1], [0.2, 4.35]], 'nero', 0.12);
        v([[-1.62, 2.9], [1.62, 2.9], [1.56, 0.4], [0.9, -0.42], [-0.9, -0.42], [-1.56, 0.4]], 'nero', 0.08); v([[-1.85, 2.8], [-0.75, 3.65], [0, 3.3], [0.75, 3.65], [1.85, 2.8], [0, 2.72]], 'tinta', 0.34); });
      const palpebra = A.mobile(-1, { x: 0, y: 9.1, z: 0, dove: testa, bordo: 1.6, ombra: false }, (k) => { const v = (p, t, e) => posa(k, (x, y) => viso(x, y + 9.1), p.map((q) => [q[0], q[1] - 9.1]), e, { t }); v([[-6.6, 7.5], [-5.6, 6.1], [-4, 5.5], [-2.4, 6], [-1.6, 7.2], [-2.3, 8.7], [-4, 9.4], [-5.8, 8.9]], 'carta/tinta', 0.36); v([[-6.8, 7.4], [-5.7, 5.9], [-4, 5.2], [-2.3, 5.8], [-1.4, 7.1], [-2.4, 6.5], [-4, 6], [-5.6, 6.6]], 'nero', 0.4); });
      const mento = A.mobile(-1, { dove: testa, bordo: 1.8, ombra: false }, (k) => { posa(k, viso, [[-1.35, 2.75], [1.35, 2.75], [1.3, 0.5], [0.7, -0.3], [-0.7, -0.3], [-1.3, 0.5]], 0.24, { t: PORC }); posa(k, viso, [[-1.35, 2.75], [1.35, 2.75], [0.75, 1.95], [0, 1.75], [-0.75, 1.95]], 0.32, { t: 'tinta' }); });
      // IL TETTO — sollevato come un coperchio: le dita passano sopra al colmo
      const tetto = A.mobile(-1, { x: D.x + CO * 17 * S, y: -5.2 * S, z: D.z - SI * 17 * S, ry: AZ, s: S, bordo: 2.6 }, (k) => {
        k.arto([[0, 0, 0.6], [5, 4, 0], [8.4, 9, -0.6]], [2.8, 2.6, 3], { t: 'nero/scuro', lati: 8 }); polsino(k, [7.9, 8, -0.5], [9, 10.8, -0.6], 3); k.sfera(1.75, { x: 8.9, y: 10.2, z: -0.6, t: 'nero' }); k.arto([[9, 10.6, -0.5], [9.4, 16, 0], [9.6, 22, 1]], [1.6, 1.8, 1.3], { t: BRACCIO, lati: 8 });
        k.gruppo({ x: 10.5, y: 19.4, z: 4.6, rz: 0.24, ry: 0.5, rx: 0.02 }, () => { const H = 8.6, P = 6, X = 8.5;
          k.falda(P * 2, X * 2, H, { ry: Math.PI / 2, t: 'tinta/scuro' }); k.gruppo({ x: -X, ry: -Math.PI / 2 }, () => { k.sagoma([[-P + 0.9, 0], [P - 0.9, 0], [0, H - 1.3]], 0.3, { t: 'carta/chiaro' }); k.sagoma(tondo(0, 2.7, 1.35, 1.35, 12), 0.2, { z: 0.2, t: 'nero', linea: 0, luce: 1 }); k.box(0.3, 2.7, 0.1, { y: 1.35, z: 0.34, t: 'carta', linea: 0 }); k.box(2.7, 0.3, 0.1, { y: 2.55, z: 0.34, t: 'carta', linea: 0 }); });
          for (const q of [-1, 1]) k.gruppo({ x: 0, y: H + 0.1, z: 0, rx: q * Math.atan2(H, P) }, () => k.box(X * 2 + 1.6, 0.5, 1.2, { y: -0.25, z: q * 0.5, t: 'carta/tinta' }));
          const pt = (x, u) => [x, H * (1 - u) + 0.1, P * u + 0.09]; for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) { const x = -7.6 + i * 2.1 + (r % 2 ? 1.05 : 0), u = 0.32 + r * 0.17; if (x > 8 || (r < 2 && Math.abs(x) < 3.8)) continue; k.facce([[pt(x - 0.95, u - 0.06), pt(x, u + 0.1), pt(x + 0.95, u - 0.06), pt(x, u + 0.02)]], { t: 'nero', linea: 0 }); }
          k.box(2.3, 4.2, 2.2, { x: 5.6, y: H - 2.6, z: -0.8, t: 'nero' }); k.box(3, 0.8, 2.9, { x: 5.6, y: H + 1.6, z: -0.8, t: 'carta/tinta' });
          // il bordo strappato: legni e intonaco che pendono
          const denti = [], n = 17; for (let i = 0; i <= n; i++) denti.push([-X + i * X * 2 / n, i % 2 ? -0.5 - ((i * 7) % 5) * 0.42 : -0.25]); denti.push([X, 0.5], [-X, 0.5]); k.sagoma(denti, 0.5, { z: P - 0.3, t: 'nero' }); k.gruppo({ x: -X + 0.2, ry: -Math.PI / 2 }, () => k.sagoma([[-P, 0.3], [-P, -1.4], [-4, -0.4], [-2.6, -2], [-0.8, -0.4], [1.4, -1.6], [2.8, -0.4], [4.6, -1.9], [P, -0.3], [P, 0.3]], 0.5, { t: 'nero' }));
          k.arto([[1, H - 8, -5], [0.6, H - 2.4, -3.4], [0.4, H + 0.6, -1.9]], [[1.6, 1.2], [3.4, 1.3], [3.9, 1.2]], { t: PORC, lati: 8, su: [0, 0, 1] });
          for (let i = 0; i < 4; i++) { const x = -2.7 + i * 2.05, l = [0.8, 1, 0.95, 0.76][i]; dito(k, [[x, H - 0.2, -2.2], [x, H + 1.5, -0.4], [x * 1.04, H + 0.1, 1.9 * l], [x * 1.08, H - 4.1 * l, 4.1 * l]], 1.05); k.arto([[x * 1.065, H - 2.9 * l, 3.75 * l], [x * 1.08, H - 4.1 * l + 0.1, 4.1 * l + 0.45], [x * 1.09, H - 4.9 * l, 4.5 * l + 0.35]], [[0.3, 0.2], [0.56, 0.34], [0.2, 0.1]], { t: 'tinta/scuro', lati: 5, linea: 0.7 }); }
          k.arto([[-3, H - 5, -4.4], [-4.6, H - 2.6, -2.6], [-4.7, H - 1.4, 0.4]], [1.2, 1, 0.6], { t: PORC, lati: 6 }); }); });
      // LA MARIONETTA — appesa alla croce, dondola dal punto dove le dita la stringono
      const pd = qui(-23.2 * S, 10.6 * S), burattino = A.mobile(-1, { x: D.x + pd.x, y: 16.4 * S, z: D.z + pd.z, ry: AZ, s: S, bordo: 2 }, (k) => { const t = 'carta/tinta', J = (x, y) => k.sfera(0.34, { x, y, t: 'nero', linea: 0 });
        k.gruppo({ rz: 0.14 }, () => { k.box(7.4, 0.5, 0.7, { y: -0.4, t: 'nero' }); k.gruppo({ ry: Math.PI / 2 - 0.3 }, () => k.box(5, 0.5, 0.7, { y: -0.42, t: 'nero' })); });
        const filo = (a, b) => k.tubo([a, b], 0.08, { t: 'carta', lati: 3, linea: 0.6 }); filo([-3.4, -0.7, 0], [-3.3, -5.1, 0.3]); filo([3.4, 0.1, 0], [3, -3.3, 0.3]); filo([0, -0.4, 0], [0, -4.4, 0]); filo([0.7, -0.4, 2], [1.8, -11.5, 1.7]);
        k.gruppo({ y: 2.1, s: 1.08 }, () => {
        k.arto([[0, -9.5, 0], [0, -8.1, 0], [0, -6.6, 0], [0, -6.2, 0]], [[0.8, 0.7], [1.45, 1.2], [1.25, 1.1], [0.4, 0.4]], { t, lati: 8, su: [0, 0, 1] }); for (const s of [-0.55, 0.55]) for (const r of [-0.78, 0.78]) k.box(0.2, 0.9, 0.1, { x: s - Math.sin(-r) * 0.45, y: -8.05 - 0.05, z: 1.2, rz: r, t: 'nero', linea: 0 });
        k.tronco(1.6, 1, 2.5, 1.3, 2.7, { y: -12.4, t: 'tinta/nero' }); const l = (p) => { k.arto(p, [0.42, 0.46, 0.34], { t, lati: 5 }); J(p[1][0], p[1][1]); }; l([[-1.1, -10.2, 0], [-2.7, -9.4, 0.2], [-3.05, -6.7, 0.3]]); l([[1.1, -10.2, 0], [2.5, -8, 0.2], [2.8, -5, 0.3]]); l([[-0.5, -12.4, 0], [-1, -14.6, 0.2], [-0.7, -17, 0]]); l([[0.5, -12.4, 0], [1.6, -12.6, 1.6], [1.8, -15, 1]]); }); });
      // le cose piccole: cavallo, pagina, pendolo
      const cp = qui(3.4, -1), cavallo = A.mobile(1, { x: cp.x, y: 0, z: cp.z, ry: AZ - 0.35, bordo: 2.2 }, (k) => { const t = 'carta/tinta'; k.gruppo({}, () => {
        for (const s of [-1, 1]) { const a = [], b = []; for (let i = 0; i <= 10; i++) { const q = -0.62 + i * 0.124; a.push([Math.sin(q) * 7.4, 7.4 - Math.cos(q) * 7.4]); b.unshift([Math.sin(q) * 6.6, 7.5 - Math.cos(q) * 6.7]); } k.sagoma(a.concat(b), 0.5, { z: s * 1.35, ry: 0, t: 'tinta/nero' }); }
        k.gruppo({ ry: Math.PI / 2 }, () => { k.arto([[0, 4.7, -2.7], [0, 4.6, -1], [0, 4.7, 1], [0, 5.2, 2.2]], [[1, 1], [1.3, 1.35], [1.25, 1.3], [0.9, 1.2]], { t, lati: 8 }); k.arto([[0, 5, 1.7], [0, 7, 2.9], [0, 8.4, 3.2]], [[0.8, 1.3], [0.6, 1], [0.5, 0.75]], { t, lati: 7, su: [0, 0, 1] }); k.arto([[0, 8.8, 2.6], [0, 8.3, 3.8], [0, 7.4, 5.1]], [[0.62, 0.8], [0.56, 0.66], [0.42, 0.42]], { t, lati: 7 });
          for (const s of [-1, 1]) { k.arto([[s * 0.7, 4.4, 1.8], [s * 1.1, 2.6, 3], [s * 1.35, 0.8, 3.1]], [0.6, 0.42, 0.34], { t, lati: 6 }); k.arto([[s * 0.7, 4.4, -2], [s * 1.1, 2.6, -2.8], [s * 1.35, 0.8, -3.1]], [0.72, 0.44, 0.34], { t, lati: 6 }); k.prisma(4, 0.22, 0, 0.9, { x: s * 0.4, y: 9.1, z: 2.6, t }); k.prisma(6, 0.26, 0.26, 0.1, { x: s * 0.6, y: 8.5, z: 3.4, rz: -s * Math.PI / 2, t: 'nero', linea: 0 }); k.sagoma([[-1, 4], [1, 4], [0.8, 6], [-0.8, 6]], 0.2, { x: s * 1.24, ry: Math.PI / 2, t: 'tinta/nero' }); }
          k.box(1.9, 0.5, 2, { y: 5.75, t: 'tinta/nero' }); for (let i = 0; i < 5; i++) k.sagoma([[0, 0], [-1.5, 0.5], [-0.2, 1.3]], 0.5, { y: 5.6 + i * 0.75, z: 1 + i * 0.3, ry: -Math.PI / 2, t: 'nero' }); k.arto([[0, 5.2, -3.4], [0, 5.4, -4.8], [0, 2.6, -5.2]], [0.3, 0.7, 0.05], { t: 'nero', lati: 5 }); }); }); });
      const lp = qui(5.6, -2.4), pagina = A.mobile(4, { x: lp.x, y: 4.5, z: lp.z, ry: AZ + 0.3, bordo: 1.6 }, (k) => { k.pelle([-2.25, 2.25].map((q) => [[0, 0, q], [1.2, 0.5, q], [2.6, 0.45, q], [3.3, 0.1, q], [2.6, 0.55, q], [1.2, 0.6, q]]), { t: 'carta/chiaro' }); });
      const op = qui(3.4, -2.4), pendolo = A.mobile(6, { x: op.x, y: 6.9, z: op.z, ry: AZ - 0.16, bordo: 1.6 }, (k) => { k.box(0.22, 3.6, 0.16, { x: 0.6, y: -3.6, t: 'carta', linea: 0.6 }); k.prisma(12, 0.72, 0.72, 0.3, { x: 0.6, y: -3.9, z: 0, rx: Math.PI / 2, t: 'carta', luce: 1 }); });
      const lv = A.lastre[2], w = qui(-3.4, -3.2), luce = M.fascio(A.L, { da: [lv.c[0] + w.x - SI * 2, lv.y + 1, lv.c[1] + w.z - CO * 2], a: [lv.c[0] + w.x - SI * 2 - CO * 3, lv.y + 24, lv.c[1] + w.z - CO * 2 + SI * 3], r1: 3.4, r2: 9, tono: 'chiaro', forza: 0, dietro: 3 });
      // uno scatto d'automa: resta fermo, poi in due decimi salta alla posa dopo e rimbalza appena
      const caso = (n) => { const x = Math.sin(n * 91.7) * 4375.5; return (x - Math.floor(x)) * 2 - 1; }, scatto = (t, ogni, seme) => { const n = Math.floor(t / ogni), u = (t - n * ogni) / 0.26, e = u >= 1 ? 1 + Math.exp(-(u - 1) * 1.6) * Math.sin((u - 1) * 7) * 0.12 : u * u * (3 - 2 * u); return caso(n + seme) + (caso(n + 1 + seme) - caso(n + seme)) * e; };
      let notte = 0;
      return {
        ora(n) { notte = n; },
        aggiorna(dt, t) {
          testa.rotation.set(-0.1 + scatto(t, 3.7, 3) * 0.05, AZ + scatto(t, 3.7, 1) * 0.17, -0.13 + scatto(t, 3.7, 8) * 0.1, 'YXZ');
          const b = (t + 1.2) % 4.6; palpebra.scale.y = b < 0.34 ? Math.max(0.02, Math.sin(b / 0.34 * Math.PI)) : 0.02; palpebra.visible = b < 0.34;
          const m = t % 7.4; mento.position.y = m > 6.4 ? -Math.abs(Math.sin((m - 6.4) * Math.PI * 3)) * 0.8 : 0;
          tetto.rotation.set(0, AZ, Math.sin(t * 0.5) * 0.028 + 0.01, 'YXZ'); burattino.rotation.set(Math.sin(t * 0.9) * 0.05, AZ + Math.sin(t * 0.4) * 0.3, Math.sin(t * 1.15) * 0.1, 'YXZ');
          cavallo.rotation.set(0, AZ - 0.35, Math.sin(t * 1.5) * 0.1, 'YXZ'); const p = M.clamp(((t % 5) - 1.2) / 1.6, 0, 1); pagina.rotation.set(0, AZ + 0.3, p * p * (3 - 2 * p) * Math.PI, 'YXZ');
          pendolo.rotation.set(0, AZ - 0.16, -0.1 + Math.sin(t * 2.1) * 0.22, 'YXZ'); luce.forza(A.chiuse.has(2) ? 0 : notte * 0.8);
        },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
