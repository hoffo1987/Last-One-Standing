/* Scenario della home: il logo, vivo. Un'isola di roccia spezzata che pende nel vuoto; sul blocco più alto l'ultimo rimasto,
 * di spalle, con la sciarpa tesa dal vento; dietro di lui l'anello in otto pezzi e il disco che gli fa da aureola.
 * Sull'orlo i 24 lumi dei concorrenti; lontano, i mondi che si possono scegliere. La luce viene da dietro, a sinistra:
 * tutto quello che guarda la camera è in ombra, e la luce resta una lama sul bordo delle cose. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.scenario) return;
  const T = M.T, { sin, cos, PI, hypot, max, min, abs, pow } = Math, { lerp, clamp, E } = M;
  /* ---------- misure ---------- */
  const SOLE = [-0.72, 0.55, -0.42], LUNA = [-0.66, 0.5, -0.56];
  const ORLO = [[-3, -3.3], [2.6, -3.6], [6.6, -2.4], [10.6, 0.4], [12.8, 4.2], [10.2, 8], [6.2, 10.6], [1, 12.2], [-4.6, 11], [-9.2, 8.8], [-12.9, 4.6], [-11, 0.4], [-7, -2.5]]; // l'orlo dell'isola, in pianta
  const SEMI = [[0.5, -0.5, 2.3], [-4.8, 0, 1.3], [5.6, 0.4, 0.9], [-2.3, 4.3, 1.5], [3.4, 4.5, 1.1], [-9.3, 2.6, 0.5], [-7.6, 6.6, -0.5], [-3.4, 9, 0.6], [1.6, 9.2, -0.2], [6.2, 7.6, 0.4], [9.8, 4, -0.7], [9.2, 0.2, 0.2]]; // i blocchi: x, z, quota
  const CENTRO = [0, 4.2], FIG = [0.5, 2.3, -0.5], GIRO = PI - 0.36, AUREOLA = [0.2, 9.2, -4.6], R_ANELLO = 7.7, R_DISCO = 5.5, FOLATA = [8.6, 13.6, 2.8]; // la folata: prima volta, ogni quanto, quanto dura (secondi)
  /* ---------- geometria spicciola ---------- */
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unita = (a) => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, media = (l) => { const c = [0, 0, 0]; l.forEach((p) => { c[0] += p[0] / l.length; c[1] += p[1] / l.length; c[2] += p[2] / l.length; }); return c; };
  const normale = (f) => unita(croce(sub(f[1], f[0]), sub(f[2], f[0])));
  // gira una faccia perché guardi lontano dal centro dato
  const fuori = (f, c) => (dot(normale(f), sub(media(f), c)) < 0 ? f.slice().reverse() : f);
  const S0 = unita(SOLE);
  // un blocco di Voronoi: l'orlo tagliato dalle mezzerie con gli altri semi
  function blocco(i) { let p = ORLO.map((q) => q.slice()); const a = SEMI[i]; SEMI.forEach((b, j) => { if (j === i || !p.length) return; const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, dx = b[0] - a[0], dz = b[1] - a[1], d = (q) => (q[0] - mx) * dx + (q[1] - mz) * dz, o = [];
      p.forEach((q, n) => { const r = p[(n + 1) % p.length], dq = d(q), dr = d(r); if (dq <= 0) o.push(q); if (dq * dr < 0) { const t = dq / (dq - dr); o.push([lerp(q[0], r[0], t), lerp(q[1], r[1], t)]); } }); p = o; });
    if (M.geom2.area(p) < 0) p.reverse(); return p; }
  const quota = (x, z) => { let b = 0, d = 1e9; SEMI.forEach((s) => { const q = hypot(s[0] - x, s[1] - z); if (q < d) { d = q; b = s[2]; } }); return b; };
  // 24 posti sull'orlo, a passo regolare; il primo è davanti al centro, gli ultimi dietro: si spengono da dietro in avanti
  const POSTI = (() => { const l = ORLO.map((p, i) => { const q = ORLO[(i + 1) % ORLO.length]; return hypot(q[0] - p[0], q[1] - p[1]); }), tot = l.reduce((a, b) => a + b, 0), o = [];
    for (let n = 0; n < 24; n++) { let s = ((n + 0.5) / 24) * tot, i = 0; while (s > l[i]) { s -= l[i]; i++; } const p = ORLO[i], q = ORLO[(i + 1) % ORLO.length], t = s / l[i]; let x = lerp(p[0], q[0], t), z = lerp(p[1], q[1], t); const d = hypot(x - CENTRO[0], z - CENTRO[1]); x += ((CENTRO[0] - x) / d) * 0.95; z += ((CENTRO[1] - z) / d) * 0.95; o.push([x, quota(x, z), z, Math.atan2(x - CENTRO[0], z - CENTRO[1])]); }
    return o.sort((a, b) => abs(a[3]) - abs(b[3])); })();

  /* ---------- parti rigide dentro una maglia sola: si spostano riscrivendo i vertici, senza oggetti nuovi ---------- */
  function rigide(m, parti) {
    const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, L = g.attributes.aLiscia, p0 = P.array.slice(), n0 = N.array.slice(), l0 = L.array.slice(), e = new T.Euler(), q = new T.Matrix4(), r = q.elements;
    return { n: parti.length, parti,
      metti(i, dx, dy, dz, rx, ry, rz, sx, sy, sz) { const a = parti[i], c = a.c, p = P.array, n = N.array, l = L.array; e.set(rx, ry, rz, 'YXZ'); q.makeRotationFromEuler(e);
        for (let v = a.da; v < a.a; v++) { const j = v * 3, k = v * 4, x = (p0[j] - c[0]) * sx, y = (p0[j + 1] - c[1]) * sy, z = (p0[j + 2] - c[2]) * sz;
          p[j] = r[0] * x + r[4] * y + r[8] * z + c[0] + dx; p[j + 1] = r[1] * x + r[5] * y + r[9] * z + c[1] + dy; p[j + 2] = r[2] * x + r[6] * y + r[10] * z + c[2] + dz;
          n[k] = r[0] * n0[k] + r[4] * n0[k + 1] + r[8] * n0[k + 2]; n[k + 1] = r[1] * n0[k] + r[5] * n0[k + 1] + r[9] * n0[k + 2]; n[k + 2] = r[2] * n0[k] + r[6] * n0[k + 1] + r[10] * n0[k + 2];
          l[k] = r[0] * l0[k] + r[4] * l0[k + 1] + r[8] * l0[k + 2]; l[k + 1] = r[1] * l0[k] + r[5] * l0[k + 1] + r[9] * l0[k + 2]; l[k + 2] = r[2] * l0[k] + r[6] * l0[k + 1] + r[10] * l0[k + 2]; } },
      fine() { P.needsUpdate = N.needsUpdate = L.needsUpdate = true; } };
  }

  /* ---------- la figura ----------
   * Modellata a sezioni: ogni pezzo è una pila di anelli a otto lati, cuciti a triangoli piani. Il tono di ogni triangolo lo
   * decide la luce: nero dove guarda la camera, una lama chiara dove guarda il sole. Lungo lo spigolo in luce di gambe, busto,
   * braccia e testa corre un filo chiaro (di notte si accende); ciuffi, falde e nastri sono pezzi a parte, che il vento muove. */
  function figura(k) {
    const c = cos(GIRO), s = sin(GIRO), W = (p) => [FIG[0] + p[0] * c + p[2] * s, FIG[1] + p[1], FIG[2] - p[0] * s + p[2] * c];
    const vuoto = () => ({ 'carta/nero': [], 'chiaro/nero': [], 'tinta/nero': [], 'scuro/nero': [], 'carta/chiaro': [], 'tinta/scuro': [], 'chiaro/scuro': [] }), parti = [], fili = []; let B = vuoto();
    const versa = () => { Object.keys(B).forEach((t) => { if (B[t].length) k.facce(B[t], { t, linea: 1.25 }); }); B = vuoto(); };
    const parte = (perno, fn) => { versa(); const da = k.P.length / 3; fn(); versa(); parti.push({ da, a: k.P.length / 3, c: W(perno) }); }; // un pezzo vivo: triangoli in fila, attorno a un perno
    const tri = (f, ctr, forza) => { const w = fuori(f, ctr).map(W), d = dot(normale(w), S0); B[forza || (d > 0.8 ? 'carta/nero' : d > 0.5 ? 'chiaro/nero' : d > 0.2 ? 'tinta/nero' : 'scuro/nero')].push(w); };
    // anello a otto lati: centro, mezza larghezza, mezza profondità davanti e dietro; smusso, giro, pendenza
    const ott = (x, y, z, a, df, db, o) => { o = o || {}; const m = o.c != null ? o.c : 0.55, g = o.ry || 0, cg = cos(g), sg = sin(g), t = o.tilt || 0, tz = o.tiltz || 0;
      return [[a * m, df], [a, df * m], [a, -db * m], [a * m, -db], [-a * m, -db], [-a, -db * m], [-a, df * m], [-a * m, df]].map((p) => [x + p[0] * cg + p[1] * sg, y + p[0] * t + p[1] * tz, z - p[0] * sg + p[1] * cg]); };
    const quad = (x, y, z, a, b, g) => { const cg = cos(g || 0), sg = sin(g || 0); return [[a, b], [a, -b], [-a, -b], [-a, b]].map((p) => [x + p[0] * cg + p[1] * sg, y, z - p[0] * sg + p[1] * cg]); };
    // cuce una pila di anelli; sotto e sopra chiude (0 = no)
    const pelle = (an, o) => { o = o || {}; for (let i = 0; i < an.length - 1; i++) { const a = an[i], b = an[i + 1], ctr = media(a.concat(b)), n = a.length; for (let j = 0; j < n; j++) { const q = (j + 1) % n; if ((i + j) % 2) { tri([a[j], a[q], b[q]], ctr, o.t); tri([a[j], b[q], b[j]], ctr, o.t); } else { tri([a[j], a[q], b[j]], ctr, o.t); tri([a[q], b[q], b[j]], ctr, o.t); } } }
      const tappo = (r, altro) => { const m = media(r), ctr = media(r.concat(altro)); r.forEach((p, j) => tri([m, p, r[(j + 1) % r.length]], ctr, o.t)); }; if (o.sotto !== 0) tappo(an[0], an[1]); if (o.sopra !== 0) tappo(an[an.length - 1], an[an.length - 2]); return an; };
    const arto = (l, o) => pelle(l.map((p) => ott(p[0], p[1], p[2], p[3], p[4], p[4], Object.assign({ c: 0.5 }, o, { ry: p[5] != null ? p[5] : (o && o.ry) || 0 }))), o);
    const scatola = (x, y, z, a, h, b, g, t) => pelle([quad(x, y, z, a, b, g), quad(x, y + h, z, a, b, g)], { t });
    const punta = (base, apice, t) => { const ctr = media(base.concat([apice])); base.forEach((p, j) => tri([p, base[(j + 1) % base.length], apice], ctr, t)); tri(base, ctr, t); };
    // un arto a una certa quota, e una fascia che lo cinge tra due quote
    const lungo = (l, y) => { for (let i = 0; i < l.length - 1; i++) { const a = l[i], b = l[i + 1]; if ((y - a[1]) * (y - b[1]) <= 0) { const q = (y - a[1]) / (b[1] - a[1] || 1); return a.map((v, j) => lerp(v, b[j], q)); } } return l[l.length - 1]; };
    const fascia = (l, y0, y1, piu, t, g) => pelle([y0, y1].map((y) => { const p = lungo(l, y); return ott(p[0], y, p[2], p[3] + piu, p[4] + piu, p[4] + piu, { c: 0.5, ry: g }); }), { t });
    // il filo di luce: corre sullo smusso che guarda insieme il sole e la camera, appena dentro la sagoma (fuori resta il nero)
    const filo = (an) => fili.push(an.map((r) => { const m = media(r), p = [0, 1, 2].map((j) => lerp(r[2][j], r[3][j], 0.3)), l = hypot(p[0] - m[0], p[2] - m[2]) || 1; return W([p[0] + ((p[0] - m[0]) / l) * 0.05, p[1], p[2] + ((p[2] - m[2]) / l) * 0.05]); }));
    const locale = (d) => [d[0] * c - d[2] * s, d[1], d[0] * s + d[2] * c]; // una direzione del mondo, vista dalla figura
    const zl = locale([0, 0, 1]), lama = (b, d, l, w, th, t) => { const p = [b[0] + d[0] * l, b[1] + d[1] * l, b[2] + d[2] * l], u = unita(croce(d, zl)), v = unita(croce(d, u)), q = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([e, f]) => [b[0] + u[0] * w * e + v[0] * th * f, b[1] + u[1] * w * e + v[1] * th * f, b[2] + u[2] * w * e + v[2] * th * f]), ctr = [b[0] + d[0] * l * 0.25, b[1] + d[1] * l * 0.25, b[2] + d[2] * l * 0.25]; for (let j = 0; j < 4; j++) tri([q[j], q[(j + 1) % 4], p], ctr, t); tri([q[0], q[1], q[2]], ctr, t); tri([q[0], q[2], q[3]], ctr, t); };
    // gambe lunghe: il peso sta sulla sinistra (x > 0), l'altra è larga e un po' avanti
    const GS = [[0.8, 0.5, -0.02, 0.22, 0.27], [0.76, 1.1, -0.08, 0.31, 0.37], [0.72, 1.95, -0.04, 0.36, 0.4], [0.68, 2.62, 0.08, 0.29, 0.32], [0.62, 3.7, 0.06, 0.42, 0.44], [0.5, 4.8, 0, 0.47, 0.48]], GD = [[-1.78, 0.5, 0.34, 0.22, 0.27], [-1.64, 1.1, 0.26, 0.31, 0.37], [-1.46, 1.95, 0.32, 0.36, 0.4], [-1.24, 2.62, 0.46, 0.29, 0.32], [-0.84, 3.7, 0.28, 0.42, 0.44], [-0.4, 4.8, 0.02, 0.47, 0.48]];
    filo(arto(GS, { sotto: 0 })); filo(arto(GD, { sotto: 0, ry: -0.3 }));
    // stivali: risvolto a campana, una cinghia sullo stinco, una punta dietro il ginocchio, suola larga con la punta in fuori
    [[0.72, 1.98, -0.04, 0, GS], [-1.46, 1.98, 0.32, -0.3, GD]].forEach(([x, y, z, g, l]) => { pelle([ott(x, y - 0.14, z, 0.38, 0.42, 0.42, { ry: g }), ott(x, y + 0.36, z, 0.48, 0.5, 0.58, { ry: g, tilt: 0.3 })], { sotto: 0, t: 'tinta/scuro' });
      fascia(l, 1.1, 1.3, 0.04, 'tinta/scuro', g); const p = lungo(l, 2.7); punta([[p[0] - 0.24, 2.5, p[2] - p[4] + 0.02], [p[0] + 0.24, 2.5, p[2] - p[4] + 0.02], [p[0], 2.5, p[2] - p[4] + 0.2]], [p[0], 3.2, p[2] - p[4] - 0.12], 'tinta/scuro'); });
    [[0.8, -0.02, 0.2], [-1.78, 0.34, -0.52]].forEach(([x, z, g]) => { const q = (a, zf, zb, y) => { const cg = cos(g), sg = sin(g); return [[a, zf], [a, zb], [-a, zb], [-a, zf]].map((p) => [x + p[0] * cg + p[1] * sg, y, z - p[0] * sg + p[1] * cg]); };
      pelle([q(0.38, 1.24, -0.52, 0), q(0.38, 1.24, -0.52, 0.13)], { t: 'tinta/scuro' }); pelle([q(0.31, 1.08, -0.42, 0.1), q(0.34, 1.16, -0.46, 0.22), q(0.25, 0.36, -0.38, 0.62)], {}); });
    // bacino e giacca: vita stretta, spalle larghe e storte rispetto ai fianchi, orlo che si apre
    pelle([ott(0.06, 4.1, 0, 0.36, 0.36, 0.4), ott(0.1, 4.9, 0, 0.8, 0.46, 0.5, { tilt: 0.08 })], { sopra: 0 });
    filo(pelle([ott(0.12, 4.74, -0.06, 1.0, 0.56, 0.74, { tilt: 0.1 }), ott(0.1, 5.16, 0, 0.78, 0.46, 0.52, { tilt: 0.08 }), ott(0.06, 5.72, 0.02, 0.62, 0.4, 0.42, { tilt: 0.03, ry: 0.04 }), ott(0.02, 6.4, 0.06, 0.88, 0.54, 0.5, { ry: 0.08, tilt: -0.02 }), ott(0, 7.0, 0.1, 1.14, 0.62, 0.56, { ry: 0.12, tilt: -0.05 }), ott(-0.02, 7.44, 0.06, 1.3, 0.46, 0.52, { ry: 0.14, tilt: -0.07, c: 0.72 }), ott(-0.02, 7.66, 0.02, 0.62, 0.34, 0.42, { ry: 0.14 }), ott(0, 7.84, 0, 0.26, 0.26, 0.28)]).slice(0, 6));
    // cintura con la fibbia, un cinturone storto sui fianchi, le tasche dietro
    pelle([ott(0.1, 5.1, 0, 0.84, 0.5, 0.57, { tilt: 0.08 }), ott(0.1, 5.3, 0, 0.78, 0.47, 0.53, { tilt: 0.08 })], { t: 'tinta/scuro', sotto: 0, sopra: 0 });
    pelle([ott(0.1, 4.84, -0.04, 0.99, 0.6, 0.76, { tilt: 0.2 }), ott(0.1, 5.0, -0.03, 0.93, 0.56, 0.7, { tilt: 0.2 })], { t: 'chiaro/scuro' });
    scatola(-0.5, 4.56, -0.8, 0.2, 0.4, 0.11, 0.12, 'tinta/scuro'); scatola(0.66, 4.82, -0.76, 0.15, 0.32, 0.1, -0.2, 'tinta/scuro'); scatola(0.1, 5.08, -0.6, 0.15, 0.24, 0.05, 0, 'carta/chiaro');
    // le falde della giacca, dietro, tirate dal vento
    const vento = locale(unita([-0.62, -0.74, 0.26]));
    [[0.52, 0.4, 1.5], [-0.3, 0.38, 1.15]].forEach(([x, w, l]) => parte([x, 4.86, -0.66], () => { const a = [x - w, 4.86, -0.66], b = [x + w, 4.9, -0.7], e = [x, 4.4, -0.42], p = [x + vento[0] * l, 4.7 + vento[1] * l, -0.7 + vento[2] * l], ctr = media([a, b, e, p]); tri([a, b, p], ctr); tri([a, e, p], ctr); tri([b, e, p], ctr); tri([a, b, e], ctr); }));
    // spalline a punta
    [[1, -0.07], [-1, 0.07]].forEach(([v, dy]) => { const b = [[v * 0.9, 7.52 + dy, 0.44], [v * 0.9, 7.52 + dy, -0.5], [v * 1.16, 7.0 + dy, -0.46], [v * 1.16, 7.0 + dy, 0.42]], p = [v * 1.84, 7.66 + dy * 2, -0.08], ctr = [v * 1.16, 7.24, 0]; for (let j = 0; j < 4; j++) tri([b[j], b[(j + 1) % 4], p], ctr); });
    // braccia: gomiti appena in fuori; al braccio in luce una fascia chiara annodata, i capi al vento
    const BS = [[1.3, 7.22, 0, 0.35, 0.36], [1.5, 6.5, -0.1, 0.3, 0.32], [1.68, 5.84, -0.18, 0.24, 0.26], [1.74, 5.46, -0.04, 0.27, 0.28], [1.74, 4.98, 0.16, 0.2, 0.22]], BD = [[-1.32, 7.3, 0, 0.35, 0.36], [-1.62, 6.62, -0.12, 0.3, 0.32], [-1.9, 5.96, -0.22, 0.24, 0.26], [-2.02, 5.56, -0.06, 0.27, 0.28], [-2.1, 5.1, 0.18, 0.2, 0.22]];
    filo(arto(BS, { ry: 0.2 })); filo(arto(BD, { ry: -0.25 })); fascia(BS, 6.74, 6.5, 0.045, 'carta/chiaro', 0.2);
    [[0.95, 0.15], [0.6, 0.11]].forEach(([l, w], i) => parte([1.5, 6.62, -0.4], () => lama([1.5, 6.62 - i * 0.06, -0.4], locale(unita([-0.8, -0.45 - i * 0.35, 0.4])), l, w, 0.035, 'carta/chiaro')));
    // avambracci e mani: guanto a campana con la pinna, pugno chiuso con le nocche avanti, placca sul dorso
    [[1.74, 4.98, 0.16, 0.2, 1, BS], [-2.1, 5.1, 0.18, -0.3, -1, BD]].forEach(([x, y, z, g, v, l]) => { const p = lungo(l, y + 0.62);
      pelle([ott(x, y + 0.02, z, 0.26, 0.28, 0.28, { ry: g }), ott(p[0], y + 0.62, p[2], 0.4, 0.4, 0.45, { ry: g, tilt: v * 0.28 })], { t: 'tinta/scuro' });
      punta([[p[0] + v * 0.36, y + 0.7, p[2] + 0.22], [p[0] + v * 0.36, y + 0.7, p[2] - 0.32], [x + v * 0.25, y + 0.16, z - 0.04]], [p[0] + v * 0.8, y + 1.22, p[2] - 0.26]);
      pelle([ott(x, y - 0.74, z + 0.12, 0.2, 0.2, 0.1, { ry: g, c: 0.7 }), ott(x, y - 0.56, z + 0.17, 0.31, 0.43, 0.2, { ry: g, c: 0.7 }), ott(x, y - 0.26, z + 0.1, 0.3, 0.38, 0.27, { ry: g, c: 0.7 }), ott(x, y + 0.04, z + 0.03, 0.21, 0.24, 0.23, { ry: g, c: 0.7 })]);
      scatola(x + v * 0.3, y - 0.52, z + 0.1, 0.05, 0.34, 0.22, g, 'tinta/scuro'); });
    // testa: girata verso destra, mento in avanti
    const gt = -0.62; filo(pelle([ott(0, 7.8, 0, 0.22, 0.22, 0.24), ott(0, 8.0, 0.08, 0.25, 0.4, 0.26, { ry: gt, tiltz: -0.14 }), ott(0, 8.3, 0.06, 0.4, 0.5, 0.42, { ry: gt }), ott(0, 8.62, 0.02, 0.43, 0.45, 0.48, { ry: gt }), ott(0, 8.86, -0.04, 0.3, 0.26, 0.38, { ry: gt })]).slice(1));
    // capelli a lame: partono dalla nuca e dalla cima, il vento li tira indietro
    for (let i = 0; i < 9; i++) { const f = i / 8, d = locale(unita([-0.22 - 0.95 * f, 1 - 0.8 * f, 0.05 + 0.3 * f * (i % 2 ? 1 : -0.4)])), l = 0.75 + 1.25 * sin(PI * (0.12 + 0.8 * f)) * (i % 2 ? 0.74 : 1), b = [d[0] * 0.24, 8.56 + d[1] * 0.22, -0.04 + d[2] * 0.24]; parte(b, () => lama(b, d, l, 0.25, 0.13)); }
    [[0.5, 0.75, 0.75, 0.6], [0.9, 0.5, 0.25, 0.5]].forEach(([x, y, z, l]) => { const d = locale(unita([x, y, -z])), b = [d[0] * 0.2, 8.6, d[2] * 0.2]; parte(b, () => lama(b, d, l, 0.2, 0.12)); });
    // la sciarpa al collo (le code sono vive, più sotto)
    pelle([ott(0, 7.52, -0.02, 0.5, 0.44, 0.52, { ry: 0.1, tilt: -0.05 }), ott(0.02, 7.78, -0.04, 0.6, 0.52, 0.64, { ry: 0.1, tilt: -0.1 }), ott(0, 8.04, -0.06, 0.46, 0.38, 0.56, { ry: 0.1, tilt: -0.12 })], { t: 'carta/chiaro' });
    versa(); fili.forEach((p) => k.tubo(p, 0.09, { lati: 4, t: 'chiaro/chiaro', luce: 1, linea: 0 }));
    return { W, parti }; // parti: 0-1 falde, 2-3 capi della fascia, 4-14 ciuffi
  }

  /* ---------- la sciarpa ----------
   * Due code a griglia (cinque fili per il lungo). A ogni fotogramma si ricalcolano i nodi: l'onda corre dal collo alla punta e
   * cresce andando, la striscia si torce, i fili di mezzo escono dal piano e fanno le pieghe, la punta frulla. Nella folata
   * (fo da 0 a 1) la stoffa si tende, si alza e corre più in fretta. Il bordo nero segue i lati della striscia. */
  function sciarpa(S, anc) {
    const NJ = 5, PIEGA = [0, 1, -0.6, 0.85, 0], CODA = [0, 0.5, 1.15, 0.5, 0], code = [{ n: 14, lung: 8.8, dir: unita([-1, 0.12, 0.22]), larga: 0.92, fase: 0, onda: 1 }, { n: 11, lung: 6.4, dir: unita([-1, -0.2, 0.42]), larga: 0.64, fase: 2.3, onda: 0.8 }]; let nn = 0; const tri = [];
    code.forEach((q) => { q.da = nn; nn += (q.n + 1) * NJ; q.z = unita(croce(q.dir, [0, 1, 0])); for (let i = 0; i < q.n; i++) for (let j = 0; j < NJ - 1; j++) { const a = q.da + i * NJ + j, b = a + NJ, d = a + 1, e = b + 1; if ((i + j) % 2) tri.push(a, b, e, a, e, d, a, e, b, a, d, e); else tri.push(a, b, d, b, e, d, a, d, b, b, d, e); } });
    const nodo = new Float32Array(nn * 3), lato = new Float32Array(nn * 3);
    const calcola = (t, fo, corsa) => { for (const q of code) { const d = q.dir, z = q.z, raff = (1 + 0.28 * sin(t * 0.7 + q.fase)) * (1 - 0.5 * fo), tt = t * 3.3 + corsa * 8.5; for (let i = 0; i <= q.n; i++) { const u = i / q.n, s = u * q.lung * (1 + 0.07 * fo), g = pow(u, 1.15) * q.onda * raff, th = s * 1.3 - tt + q.fase;
          const fr = u * u * (0.14 + 0.2 * fo) * sin(s * 2.3 - tt * 2.7 + q.fase * 2), sy = g * 0.8 * sin(th) + (1.1 * u * u - 0.55 * sin(PI * u)) * (1 - 0.65 * fo) + fo * 0.8 * u + fr, sz = g * 1.05 * sin(th * 0.63 + 1.2) + fr * 0.5, tw = 0.15 + min(1, u * 3) * 0.85 * sin(th * 0.5 + 2 + q.fase) * (1 - 0.3 * fo), ct = cos(tw), st = sin(tw);
          const ax = z[0] * st, ay = ct, az = z[2] * st, nx = d[1] * az - d[2] * ay, ny = d[2] * ax - d[0] * az, nz = d[0] * ay - d[1] * ax, hw = q.larga * (u < 0.3 ? lerp(0.34, 1, (u / 0.3) * (2 - u / 0.3)) : lerp(1, 0.62, (u - 0.3) / 0.7)), cx = anc[0] + d[0] * s + z[0] * sz, cy = anc[1] + d[1] * s + sy, cz = anc[2] + d[2] * s + z[2] * sz, punta = i === q.n ? 1 : 0, pg = q.larga * 0.34 * max(0.4, min(1, u * 3.5)) * (1 - 0.35 * fo);
          for (let j = 0; j < NJ; j++) { const o = (q.da + i * NJ + j) * 3, e = j / 2 - 1, rit = -punta * CODA[j], pz = PIEGA[j] * pg * (0.62 + 0.38 * sin(th * 1.4 + j * 1.9)), orlo = j === 0 || j === NJ - 1 ? e : 0;
            nodo[o] = cx + ax * hw * e + nx * pz + d[0] * rit; nodo[o + 1] = cy + ay * hw * e + ny * pz + d[1] * rit; nodo[o + 2] = cz + az * hw * e + nz * pz + d[2] * rit;
            lato[o] = ax * orlo + d[0] * punta * (orlo ? 0.8 : -1); lato[o + 1] = ay * orlo + d[1] * punta * (orlo ? 0.8 : -1); lato[o + 2] = az * orlo + d[2] * punta * (orlo ? 0.8 : -1); } } } };
    calcola(0, 0, 0); const v = []; tri.forEach((n) => v.push(nodo[n * 3], nodo[n * 3 + 1], nodo[n * 3 + 2]));
    const m = S.mobile({}, (k) => k.oggetto({ x: anc[0], y: anc[1], z: anc[2], rit: 0.95 }, () => k.gruppo({ x: -anc[0], y: -anc[1], z: -anc[2] }, () => k.triangoliDa(v, { t: 'carta/chiaro', linea: 1.2 })))), g = m.geometry, P = g.attributes.position, N = g.attributes.normal, Li = g.attributes.aLiscia;
    return { maglia: m, aggiorna(t, fo, corsa) { calcola(t, fo, corsa); const p = P.array, n = N.array, l = Li.array;
      for (let f = 0; f < tri.length; f += 3) { const a = tri[f] * 3, b = tri[f + 1] * 3, c = tri[f + 2] * 3, ux = nodo[b] - nodo[a], uy = nodo[b + 1] - nodo[a + 1], uz = nodo[b + 2] - nodo[a + 2], vx = nodo[c] - nodo[a], vy = nodo[c + 1] - nodo[a + 1], vz = nodo[c + 2] - nodo[a + 2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const q = 127 / (hypot(nx, ny, nz) || 1); nx *= q; ny *= q; nz *= q;
        for (let j = 0; j < 3; j++) { const o = tri[f + j] * 3, w = (f + j) * 3, x = (f + j) * 4; p[w] = nodo[o]; p[w + 1] = nodo[o + 1]; p[w + 2] = nodo[o + 2]; n[x] = nx; n[x + 1] = ny; n[x + 2] = nz;
          const lx = lato[o], ly = lato[o + 1], lz = lato[o + 2], ll = hypot(lx, ly, lz); if (ll > 0.01) { l[x] = (lx / ll) * 127; l[x + 1] = (ly / ll) * 127; l[x + 2] = (lz / ll) * 127; } else { l[x] = nx; l[x + 1] = ny; l[x + 2] = nz; } } }
      P.needsUpdate = N.needsUpdate = Li.needsUpdate = true; } };
  }

  M.scenario('isola', {
    tinta: 162, sole: SOLE, luna: LUNA, cielo: { disco: [0, 0.1, 0.22], disegno: 'raggi' }, ombra: { centro: [0, 2, 3], raggio: 22 }, nebbia: [60, 170, 0.6, 5],
    pose: {
      base: { o: [0, 5.8, 0], r: 42, az: 0.1, el: 0, fov: 30, asp: 1.05 },
      gioca: { o: [0.4, 8.0, -1.5], r: 25, az: 0.1, el: -0.19, fov: 38, asp: 0.9 },
      cast: { o: [0, 5.4, 2.5], r: 26, az: 1.05, el: 0.03, fov: 32, asp: 1.3 },
      arena: { o: [0, 2, -12], r: 82, az: 0.16, el: 0.5, fov: 30, asp: 1.3 },
      riprendi: { o: [6, 9, -8], r: 22, az: -0.35, el: 0.1, fov: 40, asp: 1.2 },
      festa: { o: [-2.6, 8.7, -1], r: 21.5, az: 0.36, el: -0.1, fov: 32, roll: 0.17, asp: 1.1 },
      trofei: { o: [1.2, 3.8, 3.6], r: 15, az: 0.75, el: 0.2, fov: 34, asp: 1.2 },
      giu1: { o: [-13, -1, 4], r: 44, az: -0.34, el: -0.24, fov: 30, asp: 1.2 },
      giu2: { o: [-22, 8, -30], r: 84, az: 0.5, el: 0.1, fov: 30, asp: 1.2 },
      giu3: { o: [6, 0, 3], r: 52, az: 0.5, el: -0.8, fov: 30, asp: 1.2 },
    },
    costruisci(k) {
      const r = k.rnd;
      /* l'isola: dodici blocchi a quote diverse, separati da crepe; sotto ogni blocco la roccia scende a strati e finisce a punta */
      const cime = ['carta/chiaro', 'chiaro/tinta', 'carta/tinta', 'chiaro/scuro'], cristalli = [];
      SEMI.forEach((sm, i) => {
        const p = blocco(i); if (p.length < 3) return; const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cz = p.reduce((a, q) => a + q[1], 0) / p.length, h = sm[2], dc = hypot(cx - CENTRO[0], cz - CENTRO[1]);
        const stringi = (f, y, tx, tz) => p.map((q) => { const g = f * r.tra(0.86, 1.1); return [cx + (q[0] - cx) * g + tx, y, cz + (q[1] - cz) * g + tz]; });
        const A = stringi(0.965, h, 0, 0).map((q, j) => [cx + (p[j][0] - cx) * 0.965 - (p[j][0] - cx) / hypot(p[j][0] - cx, p[j][1] - cz) * 0.1, h, cz + (p[j][1] - cz) * 0.965 - (p[j][1] - cz) / hypot(p[j][0] - cx, p[j][1] - cz) * 0.1]);
        const tx = (CENTRO[0] - cx) * 0.16, tz = (CENTRO[1] - cz) * 0.16, B = A.map((q) => [q[0], h - 0.5, q[2]]), C = stringi(0.86, h - r.tra(1.9, 2.8), tx, tz), D = stringi(0.6, h - r.tra(4.2, 5.4), tx * 2, tz * 2), F = stringi(0.3, h - r.tra(6.6, 8), tx * 3, tz * 3), punta = [cx + tx * 3.4 + r.tra(-0.8, 0.8), -lerp(17, 9, clamp(dc / 11, 0, 1)) + r.tra(-1, 1), cz + tz * 3.4 + r.tra(-0.8, 0.8)];
        k.oggetto({ x: CENTRO[0], z: CENTRO[1], rit: 0.05 + dc / 40 }, () => k.gruppo({ x: -CENTRO[0], z: -CENTRO[1] }, () => { const n = p.length, t0 = i === 0 ? 'carta/chiaro' : cime[i % 4], f = { [t0]: [A.slice()], a: [], b: [], c: [], d: [] };
          for (let j = 0; j < n; j++) { const q = (j + 1) % n; f[t0].push([B[j], B[q], A[q], A[j]]); const v = r(); f[(i % 2 ? v < 0.7 : v < 0.25) ? 'a' : 'b'].push([C[j], C[q], B[q]], [C[j], B[q], B[j]]); f[(i % 3 ? v < 0.75 : v < 0.2) ? 'b' : 'c'].push([D[j], D[q], C[q]], [D[j], C[q], C[j]]); f[v < 0.2 ? 'b' : 'c'].push([F[j], F[q], D[q]], [F[j], D[q], D[j]]); f[v > 0.7 ? 'c' : 'd'].push([punta, F[q], F[j]]);
            if (v > 0.8) cristalli.push([(D[j][0] + D[q][0]) / 2, D[j][1] - 0.4, (D[j][2] + D[q][2]) / 2]); }
          k.facce(f[t0], { t: t0 }); k.facce(f.a, { t: 'chiaro/tinta' }); k.facce(f.b, { t: 'tinta/scuro' }); k.facce(f.c, { t: 'scuro/nero' }); k.facce(f.d, { t: 'nero' }); }));
      });

      /* sotto, tra le punte, i cristalli: di notte sono l'unica luce della pancia dell'isola */
      cristalli.forEach((q, i) => k.oggetto({ x: q[0], y: q[1], z: q[2], rx: PI + r.tra(-0.5, 0.5), rz: r.tra(-0.5, 0.5), rit: 0.8 }, () => { const g = r.tra(0.28, 0.6); k.prisma(4, g, g * 0.7, g * 1.2, { t: 'chiaro/tinta', luce: 0.85 }); k.prisma(4, g * 0.7, 0, g * 3.2, { y: g * 1.2, t: 'carta/tinta', luce: 0.85 }); }));
      /* sopra: lastre più piccole appoggiate (la roccia è a strati), crepe che partono dal blocco della figura, segni di pennello */
      SEMI.forEach((sm, i) => { const p = blocco(i), cx = p.reduce((a, q) => a + q[0], 0) / p.length, cz = p.reduce((a, q) => a + q[1], 0) / p.length, h = sm[2];
        k.oggetto({ x: cx, y: h, z: cz }, () => {
          if (i && i % 3 !== 1) { const g = r.tra(0.42, 0.6), ox = r.tra(-0.8, 0.8), oz = r.tra(-1.2, -0.2); k.estrudi(p.map((q) => [(q[0] - cx) * g + ox, (q[1] - cz) * g + oz]), r.tra(0.22, 0.4), { t: cime[(i + 1) % 4] }); }
          const na = hypot(cx - FIG[0], cz - FIG[2]) || 1, dx = (cx - FIG[0]) / na, dz = (cz - FIG[2]) / na; if (i) for (let c = 0; c < 2; c++) { const a = r.tra(-0.5, 0.5) + (c ? 1.2 : 0), ux = dx * cos(a) - dz * sin(a), uz = dx * sin(a) + dz * cos(a), l = r.tra(1.4, 2.6), q = [0, 1, 2, 3].map((n) => [ux * l * (n / 3 - 0.6) + (n % 2 ? 1 : -1) * uz * 0.28, uz * l * (n / 3 - 0.6) - (n % 2 ? 1 : -1) * ux * 0.28]); if (q.every((e) => hypot(e[0], e[1]) < 2.2)) k.nastro(q, [0.2, 0.13, 0.09, 0.02], { t: 'nero', alta: 0.05 }); }
          for (let n = 0; n < 7; n++) { const x = r.tra(-2, 2), z = r.tra(-2, 2), l = r.tra(0.4, 1); k.macchia([[x, z], [x + l, z + l * 0.55], [x + l * 0.96, z + l * 0.66]], { t: n % 2 ? 'tinta' : 'scuro', alta: 0.04 }); }
        }); });
      /* i resti: la spada piantata con lo straccio, la bandiera storta, i cartoncini di chi è caduto */
      const y4 = SEMI[4][2], y3 = SEMI[3][2], y8 = SEMI[8][2], y7 = SEMI[7][2], y9 = SEMI[9][2];
      k.oggetto({ x: 4.9, y: y4, z: 3.5, ry: 0.5, rz: -0.2, rx: 0.1, s: 1.7 }, () => { k.sagoma([[-0.12, 0], [0.12, 0], [0.15, 1.5], [-0.15, 1.5]], 0.06, { t: 'carta/chiaro' }); k.box(0.86, 0.12, 0.16, { y: 1.5, t: 'nero' }); k.box(0.13, 0.56, 0.13, { y: 1.62, t: 'scuro/nero' }); k.prisma(4, 0.13, 0.13, 0.16, { y: 2.18, t: 'tinta/nero' });
        k.sagoma([[0, 1.56], [-1.5, 1.86], [-1.0, 1.5], [-1.7, 1.2], [-0.9, 1.16], [-1.2, 0.8], [0, 1.4]], 0.04, { z: 0.1, t: 'tinta/scuro', vento: 1.6 }); k.roccia(0.4, { x: 0.3, z: 0.2, t: 'nero', dett: 0 }); });
      k.oggetto({ x: -4.4, y: y3, z: 3.3, rz: 0.24, rx: -0.12 }, () => { k.tubo([[0, 0, 0], [0, 4.6, 0]], 0.07, { t: 'nero', lati: 4 }); k.sagoma([[0, 4.5], [-2.3, 4.3], [-1.7, 3.9], [-2.6, 3.5], [-1.5, 3.3], [-2.1, 2.8], [0, 3.0]], 0.05, { t: 'chiaro/tinta', vento: 1.1 }); k.prisma(4, 0, 0.16, 0.4, { y: 4.6, t: 'carta/chiaro' }); k.roccia(0.5, { x: 0.3, z: 0.3, t: 'tinta/nero', dett: 0 }); k.roccia(0.34, { x: -0.5, z: -0.1, t: 'nero', dett: 0 }); });
      const carta = (x, y, z, o) => k.oggetto(Object.assign({ x, y, z }, o), () => { k.box(1.05, 1.5, 0.07, { t: 'carta/chiaro' }); k.sagoma([[-0.4, 0.12], [0.4, 0.12], [0.34, 0.6], [0.16, 0.74], [0.24, 1.0], [0.1, 1.26], [-0.12, 1.26], [-0.25, 1.0], [-0.16, 0.74], [-0.34, 0.6]], 0.03, { z: 0.045, t: 'nero', linea: 0 }); if (!o.rotta) k.box(0.5, 0.07, 0.36, { y: -0.04, t: 'nero' }); });
      carta(1.2, y8 + 0.06, 8.6, { rx: -1.52, ry: 0.5 }); carta(4.9, y9 + 0.07, 8.1, { rx: -1.5, ry: -0.9 }); carta(-2.6, y7 + 0.06, 9.4, { rx: -1.53, ry: 2.2 }); carta(-5.9, y7 + 0.3, 8.6, { rx: -1.1, ry: 0.4, rotta: 1 }); carta(6.6, y9 + 0.5, 6.2, { rx: -0.9, ry: -0.5 }); carta(-1.2, y3 + 0.06, 5.6, { rx: -1.5, ry: -0.3 }); carta(2.3, y8 + 0.4, 10.3, { rx: 0.7, ry: 0.2, rotta: 1 });
      k.roccia(0.6, { x: 6.5, y: y9, z: 5.6, t: 'chiaro/scuro', dett: 0 }); k.roccia(0.5, { x: -6.1, y: y7, z: 8.1, t: 'tinta/nero', dett: 0 });
      /* i pezzi che si sono già staccati: scogli che pendono attorno e una frana che scende dall'angolo */
      const scoglio = (x, y, z, q, d, t, o) => k.oggetto(Object.assign({ x, y, z, lastra: 1, rit: 0.5 }, o), () => { k.prisma(5, q * 0.94, q, 0.36, { t }); k.prisma(5, 0, q * 0.94, d, { y: -d, t: 'tinta/scuro' }); });
      scoglio(-15.4, -1.6, 7.6, 1.5, 3.4, 'carta/chiaro', { ry: 0.4, rz: 0.2 }); scoglio(-14, -5.4, 1.4, 0.9, 2.2, 'chiaro/tinta', { ry: 1, rz: -0.3 }); scoglio(14.8, -3, 7.8, 1.7, 3.8, 'chiaro/tinta', { ry: 2, rz: -0.24 }); scoglio(15.6, 1.2, -0.6, 1.0, 2.4, 'carta/tinta', { ry: 0.7, rx: 0.2 }); scoglio(-9.6, -3.4, -4.4, 1.1, 2.6, 'carta/tinta', { ry: 0.2, rx: -0.2 });
      for (let i = 0; i < 9; i++) { const f = i / 8; k.oggetto({ x: 11.6 + f * 3.2 + r.tra(-0.6, 0.6), y: -2 - f * f * 12 - f * 2, z: 8.6 + f * 1.6 + r.tra(-0.8, 0.8), rx: r() * 3, rz: r() * 3 }, () => k.prisma(4, 0, r.tra(0.25, 0.6) * (1.2 - f * 0.6), r.tra(0.5, 1.1), { t: i % 3 ? 'tinta/nero' : 'chiaro/scuro' })); }
      /* lontano, i mondi che si possono scegliere: un castello, una città, una stazione ad anello, una torre */
      const mondo = (x, y, z, q, o, fn) => k.oggetto(Object.assign({ x, y, z, rit: 0.2 }, o), () => { k.prisma(7, q * 0.96, q, 1, { y: -1, t: 'carta/chiaro' }); k.prisma(7, q * 0.3, q * 0.93, q * 0.8, { y: -1 - q * 0.8, t: 'chiaro/tinta' }); k.prisma(7, 0, q * 0.3, q * 0.9, { y: -1 - q * 1.7, x: q * 0.1, t: 'tinta/scuro' }); fn(); });
      mondo(-36, -1, -56, 8, { ry: 0.3 }, () => { // il castello: torri troppo alte, tetti a punta
        k.muro([[-5.5, 2.5], [5.5, 3], [6, -3], [-5, -3.5], [-5.5, 2.5]], 2.2, 0.8, { merli: true, t: 'carta/chiaro' });
        [[-5.5, 2.5, 1.1, 6], [5.5, 3, 1.2, 7.5], [6, -3, 1, 5], [-5, -3.5, 1.2, 9], [0.4, -0.4, 2.1, 12.5]].forEach(([a, b, q, h], i) => k.torre(q, h, { x: a, z: b, muro: i % 2 ? 'chiaro/tinta' : 'carta/chiaro', copertura: 'tinta/scuro', bordo: 'tinta/scuro', punta: 3.4, lati: 6 }));
        k.sagoma([[0, 0], [2.6, -0.5], [0, -1]], 0.06, { x: 0.4, y: 21.8, z: -0.4, t: 'tinta/scuro', vento: 1 }); k.tubo([[0.4, 19, -0.4], [0.4, 22, -0.4]], 0.07, { t: 'nero', lati: 4 }); });
      mondo(33, -3, -60, 9, { ry: -0.2 }, () => { // la città: palazzi storti, uno altissimo
        [[-5.5, 1, 2.4, 7, 0.05], [-2.4, -1.5, 2.8, 13, -0.04], [0.8, 1.6, 2.2, 9, 0.03], [3.6, -1, 3, 18, 0.02], [6.2, 2, 2, 6, -0.06], [-3.6, 3.6, 2, 4.5, 0], [2.2, 4.4, 2.4, 5.5, 0.04]].forEach(([a, b, w, h, rz], i) => k.palazzo({ x: a, z: b, w, d: w * 0.9, h, rz, muro: i % 2 ? 'carta/chiaro' : 'chiaro/tinta', bordo: 'tinta/scuro', vetri: 'tinta', accese: 0.6 }));
        k.tubo([[3.6, 18, -1], [3.9, 24, -1]], [0.14, 0.03], { t: 'nero', lati: 4 }); });
      k.oggetto({ x: 31, y: 25, z: -76, rx: 0.62, rz: 0.34, s: 1.25, rit: 0.3 }, () => { // la stazione: un anello attorno a un fuso, sospesa più in alto di tutto
        k.gruppo({ rx: PI / 2 }, () => { k.anello(7.5, 1.05, { lati: 4, giri: 18, arco: PI * 1.72, t: 'carta/chiaro' }); k.anello(4.2, 0.4, { lati: 4, giri: 12, t: 'chiaro/tinta' }); });
        k.tornito([[0, -6.5], [0.7, -4], [1.5, -0.6], [1.5, 0.6], [0.6, 3.4], [0, 8]], 6, { t: 'carta/chiaro' }); for (let i = 0; i < 4; i++) k.tubo([[0, 0, 0], [cos(i * 1.4 + 0.3) * 7.4, 0, sin(i * 1.4 + 0.3) * 7.4]], 0.34, { t: 'chiaro/tinta', lati: 4 }); k.box(0.5, 0.5, 0.5, { y: -0.25, x: 1.6, t: 'nero', linea: 0, luce: 1 }); });
      mondo(60, 1, -46, 5.5, { ry: 0.5, rz: 0.06, s: 1.2 }, () => { // la torre: sola, storta, con il faro acceso in cima
        k.prisma(6, 2.6, 1.7, 13, { t: 'carta/chiaro', rz: 0.07 }); k.gruppo({ y: 13, x: -0.9, rz: 0.07 }, () => { k.prisma(6, 2.5, 2.5, 0.5, { t: 'tinta/scuro' }); k.prisma(6, 1.5, 1.5, 2, { y: 0.5, t: 'nero', linea: 0, luce: 1 }); k.prisma(6, 2.6, 0, 3.4, { y: 2.5, t: 'chiaro/tinta' }); }); for (let i = 0; i < 4; i++) k.box(0.6, 0.9, 0.1, { y: 2.5 + i * 2.4, z: 2.35 - i * 0.17, x: -0.2 * i, t: 'nero', linea: 0, luce: 1 }); });
    },
    vivo(S) {
      const L = S.L, cam = L.camera.cam, disco = S.cielo.material.uniforms.uDisco.value, v3 = new T.Vector3();
      /* la figura: una maglia sua, così di notte il bordo può diventare chiaro */
      let Fi = null; const fig = S.mobile({}, (k) => { k.oggetto({ x: FIG[0], y: FIG[1], z: FIG[2] }, () => k.gruppo({ x: -FIG[0], y: -FIG[1], z: -FIG[2] }, () => { Fi = figura(k); })); }), Wf = Fi.W, Fg = rigide(fig, Fi.parti);
      /* l'anello: otto pezzi attorno all'aureola; gira tutto insieme, ogni pezzo ha una deriva sua */
      const pezzi = []; const anello = S.mobile({ x: AUREOLA[0], y: AUREOLA[1], z: AUREOLA[2] }, (k) => {
        for (let i = 0; i < 8; i++) { const da = k.P.length / 3, a0 = (i / 8) * PI * 2 + 0.085, a1 = ((i + 1) / 8) * PI * 2 - 0.085, sp = 0.26 + (i % 3) * 0.05, ri = R_ANELLO - 1.5 - (i % 2) * 0.12, re = R_ANELLO + ((i * 5) % 3) * 0.14, n = 5, F = [], Bd = [];
          for (let j = 0; j < n; j++) { const a = lerp(a0, a1, j / n), b = lerp(a0, a1, (j + 1) / n), P = (g, q, z) => [cos(g) * q, sin(g) * q, z], ctr = P((a + b) / 2, (ri + re) / 2, 0);
            F.push(fuori([P(a, ri, sp), P(a, re, sp), P(b, re, sp), P(b, ri, sp)], ctr), fuori([P(a, ri, -sp), P(a, re, -sp), P(b, re, -sp), P(b, ri, -sp)], ctr));
            Bd.push(fuori([P(a, re, sp), P(a, re, -sp), P(b, re, -sp), P(b, re, sp)], ctr), fuori([P(a, ri, sp), P(a, ri, -sp), P(b, ri, -sp), P(b, ri, sp)], ctr));
            if (!j) Bd.push(fuori([P(a, ri, sp), P(a, re, sp), P(a, re, -sp), P(a, ri, -sp)], ctr)); if (j === n - 1) Bd.push(fuori([P(b, ri, sp), P(b, re, sp), P(b, re, -sp), P(b, ri, -sp)], ctr)); }
          k.facce(F, { t: 'carta/carta', linea: 1.3, luce: 0.4 }); k.facce(Bd, { t: 'chiaro/tinta', linea: 1.3 }); pezzi.push({ da, a: k.P.length / 3, c: [0, 0, 0], m: (a0 + a1) / 2 }); }
      });
      const An = rigide(anello, pezzi);
      /* i lumi: uno stelo piantato sull'orlo, una coppa, una fiamma. Stelo e fiamma sono parti rigide della stessa maglia */
      const pl = []; const lumi = S.mobile({}, (k) => {
        POSTI.forEach((p, i) => { const rr = M.caso('lume' + i), h = rr.tra(1.3, 2.0), g = p[3] + rr.tra(-0.3, 0.3); let da = k.P.length / 3;
          k.oggetto({ x: p[0], y: p[1], z: p[2], rz: rr.tra(-0.07, 0.07), rit: 0.5 + i * 0.012 }, () => { k.tronco(0.3, 0.22, 0.11, 0.1, h, { t: 'scuro/nero' }); k.prisma(4, 0.1, 0.3, 0.24, { y: h - 0.04, fase: PI / 4, t: 'tinta/nero' }); k.box(0.5, 0.12, 0.36, { y: 0, t: 'nero' }); });
          pl.push({ da, a: k.P.length / 3, c: [p[0], p[1], p[2]], h }); da = k.P.length / 3;
          k.oggetto({ x: p[0], y: p[1] + h + 0.2, z: p[2], ry: g, rit: 0.9 }, () => { k.prisma(4, 0.04, 0.24, 0.28, { t: 'carta/chiaro', luce: 1 }); k.prisma(4, 0.24, 0, 0.66, { y: 0.28, t: 'carta/chiaro', luce: 1 }); });
          pl.push({ da, a: k.P.length / 3, c: [p[0], p[1] + h + 0.2, p[2]] }); });
      });
      const Sc = sciarpa(S, Wf([0.3, 7.82, -0.62])); L.ombraViva = true;
      /* le schegge: un giro lento di frammenti attorno all'isola, e i detriti che cadono da sotto */
      const schegge = S.mobile({ x: CENTRO[0], z: CENTRO[1] }, (k) => { const rr = k.rnd; for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2 + rr.tra(-0.1, 0.1), q = rr.tra(15.5, 21), g = rr.tra(0.3, 1.15) * (i % 6 ? 1 : 1.7);
        k.oggetto({ x: sin(a) * q, y: rr.tra(-9, 5.5) - (i % 4 ? 0 : 3), z: cos(a) * q, rx: rr() * 6, ry: rr() * 6, rz: rr() * 6, rit: 0.6 }, () => { k.prisma(3 + (i % 2), g * 0.5, 0, g * 1.5, { t: ['chiaro/scuro', 'tinta/nero', 'carta/tinta', 'scuro/nero'][i % 4] }); k.prisma(3 + (i % 2), 0, g * 0.5, g * 0.6, { y: -g * 0.6, t: 'tinta/nero' }); }); } });
      S.polvere({ tipo: 'schegge', seme: 'frana', n: 70, area: [22, 16, 12], centro: [0, -11, 4.5], vel: [0.5, -2.6, 0.2], grande: 0.34, toni: ['nero', 'tinta', 'chiaro', 'nero'], vento: 0.4 });
      const faville = S.polvere({ tipo: 'brace', seme: 'faville', n: 60, area: [30, 16, 20], centro: [0, 8, 3], vel: [-1.6, 1.5, 0.3], grande: 0.2, toni: ['carta', 'chiaro', 'carta', 'chiaro'], vento: 0.8 }), ventoF = faville.material.uniforms.uVento, ventoS = S.stato.uVento;
      const fumo = S.polvere({ tipo: 'neve', seme: 'fumo', n: 34, area: [1.6, 5, 1.6], centro: [0, 0, 0], vel: [-0.5, 2.6, 0.1], grande: 0.34, toni: ['nero', 'scuro', 'nero', 'nero'], vento: 0.25, quanta: 0 }), fumoQui = fumo.material.uniforms.uCentroP.value;
      const Lu = rigide(lumi, pl), acceso = new Float32Array(24).fill(1), crollo = new Float32Array(24), fresco = new Uint8Array(24).fill(1), su = new Uint8Array(24).fill(1), corso = []; let quanti = 24, primo = true;
      // un lume muore: la fiamma guizza alta e si strozza, lo stelo cede e cade fuori dall'orlo, resta un filo di fumo
      const spegni = (i, rit, conFumo) => { (corso[i] || []).forEach((a) => a.ferma()); const p = POSTI[i];
        corso[i] = [M.anima({ ms: 560, ritardo: rit, ease: E.lin }, (q) => { acceso[i] = q < 0.32 ? 1 + (q / 0.32) * 1.1 : 2.1 * pow(1 - (q - 0.32) / 0.68, 2); }), M.anima({ ms: 760, ritardo: rit + 420, ease: E.in }, (q) => { crollo[i] = q; fresco[i] = 1; M.ombreNuove(L, 2); })];
        if (conFumo) { fumoQui.set(p[0], p[1] + pl[i * 2].h + 2.4, p[2]); corso[i].push(M.anima({ ms: 2600, ritardo: rit + 300, ease: E.lin }, (q) => { fumo.userData.quanta = sin(PI * clamp(q, 0, 1)); })); } };
      // partita nuova: lo stelo si rialza di scatto e la fiamma riparte
      const accendi = (i, rit) => { (corso[i] || []).forEach((a) => a.ferma()); const c0 = crollo[i];
        corso[i] = [M.anima({ ms: 420, ritardo: rit, ease: E.kick }, (q) => { crollo[i] = c0 * (1 - q); fresco[i] = 1; M.ombreNuove(L, 2); }), M.anima({ ms: 520, ritardo: rit + 260, ease: E.kick }, (q) => { acceso[i] = max(0, q); })]; };
      return {
        aggiorna(dt, t) {
          // la folata: ogni FOLATA[1] secondi il vento rinforza di colpo. fo è la sua forza (0–1), corsa quante ne sono passate, con la frazione di quella in corso
          const fx = (((t - FOLATA[0]) % FOLATA[1]) + FOLATA[1]) % FOLATA[1], fq = min(1, fx / FOLATA[2]), fo = fq < 1 ? pow(sin(PI * pow(fq, 0.62)), 2) : 0, corsa = Math.floor((t - FOLATA[0]) / FOLATA[1]) + fq - sin(2 * PI * fq) / (2 * PI);
          // il disco del cielo segue la figura: resta la sua aureola da ogni inquadratura
          v3.set(AUREOLA[0], AUREOLA[1], AUREOLA[2]); const d = v3.distanceTo(cam.position); v3.project(cam); const asp = M.U.uRis.value.x / M.U.uRis.value.y; disco.x = v3.x * 0.5 * asp; disco.y = v3.y * 0.5; disco.z = (R_DISCO * cam.projectionMatrix.elements[5] * 0.5) / max(1, d);
          Sc.aggiorna(t, fo, corsa); anello.rotation.z = t * 0.035 + corsa * 0.05; for (let i = 0; i < 8; i++) { const m = pezzi[i].m, q = sin(t * 0.31 + i * 1.9) * 0.22 + fo * 0.34; An.metti(i, cos(m) * q, sin(m) * q, sin(t * 0.23 + i * 2.7) * 0.4, 0, 0, sin(t * 0.17 + i * 1.3) * 0.022, 1, 1, 1); } An.fine();
          schegge.rotation.y = t * 0.028 + corsa * 0.42; schegge.position.y = sin(t * 0.21) * 0.5 + fo * 0.6; ventoF.value = 0.8 + fo * 2.2; ventoS.value = 1 + fo * 1.6;
          // falde della giacca, capi della fascia, ciuffi: ognuno gira appena attorno al suo perno, di più nella folata
          for (let i = 0; i < Fg.n; i++) { const a = i < 2 ? 0.12 : i < 4 ? 0.28 : 0.05, f = i < 4 ? 3.1 : 5.2, w = sin(t * f + i * 2.3) + 0.5 * sin(t * f * 2.3 + i); Fg.metti(i, 0, 0, 0, w * a * (1 + fo), 0, sin(t * f * 0.8 + i * 1.7) * a * 0.7 + fo * (i < 4 ? 0.3 : 0.14), 1, 1, 1); } Fg.fine();
          // i lumi: la fiamma guizza; nella folata si piega sottovento e trema
          for (let i = 0; i < 24; i++) { const a = acceso[i], g = POSTI[i][3], f = a * (1 + 0.16 * sin(t * 9 + i * 2.1) + 0.1 * sin(t * 15.3 + i) + 0.24 * fo * sin(t * 29 + i * 2.7)), w = a * (1 + 0.1 * sin(t * 11 + i * 3)) * (1 - 0.2 * fo), gy = t * 0.9 + i, pi = fo * (0.6 + 0.3 * sin(t * 23 + i * 1.9));
            Lu.metti(i * 2 + 1, (sin(t * 6 + i) * 0.04 - fo * 0.1) * a, 0, 0, -pi * sin(gy), gy, pi * cos(gy), w, f, w);
            if (fresco[i]) { fresco[i] = 0; const c = crollo[i]; Lu.metti(i * 2, 0, -c * 0.22, 0, c * (1.18 + (i % 3) * 0.12), g, 0, 1, 1, 1); } } Lu.fine();
        },
        ora(n) { const b = fig.userData.bordo; if (b) b.material.uniforms.uTonoB.value = n > 0.5 ? 3 : 0; },
        lumi(vivi, tot, appenaSpento) { const q = clamp(Math.round((vivi / (tot || 24)) * 24), 0, 24), giu = [], sali = []; for (let i = 0; i < 24; i++) { const v = i < q ? 1 : 0; if (v !== su[i]) (v ? sali : giu).push(i); su[i] = v; }
          if (primo && !appenaSpento) { giu.forEach((i) => { acceso[i] = 0; crollo[i] = 1; fresco[i] = 1; }); M.ombreNuove(L, 2); } else { giu.reverse().forEach((i, n) => spegni(i, n * (giu.length > 4 ? 60 : 240), n === giu.length - 1)); sali.forEach((i, n) => accendi(i, n * 70)); }
          quanti = q; primo = false; M.sporca(); },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
