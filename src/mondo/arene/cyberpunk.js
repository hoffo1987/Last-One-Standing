/* Last One Standing — Night City, Zona Rossa (src/mondo/arene/cyberpunk.js).
 * Il colosso: l'Ologramma. Un busto di donna fatto di fette di luce esce da un proiettore dietro la città e allunga la mano
 * sopra i palazzi, fino a sfiorare la punta della torre; l'altro braccio scende e svanisce in fette sempre più rade, e sotto il busto
 * sei bracci reggono l'anello del proiettore attorno all'occhio che la accende. Ogni tanto il segnale salta: le fette scartano e si ricompongono.
 * Sotto, monoliti neri e poche cose enormi. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const AZ = 0.62, C = Math.cos(AZ), D = Math.sin(AZ), lerp = M.lerp, clamp = M.clamp;
  const qui = (r, n, o) => Object.assign({ x: r * C + n * D, z: n * C - r * D, ry: AZ }, o);          // r: a destra sullo schermo, n: verso la camera
  const S = 1.12, X0 = -9.6 * C - 31 * D, Z0 = -31 * C + 9.6 * D;                                     // dove sta l'ologramma: dietro, rivolto alla camera

  /* ---------- le fette ---------- */
  const PASSO = 0.62, PIENO = 0.78, PELLE = 'carta/tinta', VUOTO = 'nero';
  // una lastra di luce: il contorno [[x, z], …] a quota y; i fianchi hanno il tono, sopra e sotto si vede il vuoto tra una fetta e l'altra
  function fetta(k, p, y, h, t, o) {
    const v = [], w = [], n = p.length; o = o || {}; if (M.geom2.area(p) < 0) p = p.slice().reverse();
    for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; v.push(a[0], y, a[1], b[0], y, b[1], b[0], y + h, b[1], a[0], y, a[1], b[0], y + h, b[1], a[0], y + h, a[1]); }
    M.geom2.piani(p).forEach((q) => { const [a, b, c] = q.map((i) => p[i]); w.push(a[0], y + h, a[1], b[0], y + h, b[1], c[0], y + h, c[1], a[0], y, a[1], c[0], y, c[1], b[0], y, b[1]); });
    k.triangoliDa(v, { t, luce: o.luce, linea: o.linea, libero: o.libero }); k.triangoliDa(w, { t: o.sopra || VUOTO, luce: 0, linea: 0, libero: o.libero });
  }
  /* un corpo solo tagliato a fette: catene di sfere [x, y, z, r] fuse tra loro (o.fuso, catena per catena: quanto la pelle passa morbida),
   * poi a ogni quota i contorni veri. Così la spalla entra nel busto, il gomito e il polso girano senza gradini e ogni dito nasce dal palmo */
  const unisci = (a, b, k) => { const q = k - Math.abs(a - b); return (a < b ? a : b) - (q > 0 ? q * q / k / 4 : 0); };
  function affetta(catene, o) {
    const ossa = [], K = 0.9, c = o.maglia || 0.42, R = [], fuso = o.fuso || [0.9]; catene.forEach((l, n) => l.slice(1).forEach((b, i) => ossa.push([l[i], b, n])));
    const quote = catene.flat(), alto = Math.max(...quote.map((q) => q[1] + q[3])), basso = Math.min(...quote.map((q) => q[1] - q[3]));
    for (let i = Math.floor((basso - (o.sfasa || 0)) / PASSO); i * PASSO + (o.sfasa || 0) < alto; i++) {
      const y = i * PASSO + (o.sfasa || 0), m = y + PASSO * PIENO / 2, su = ossa.filter(([a, b]) => Math.min(a[1] - a[3], b[1] - b[3]) < m + K && Math.max(a[1] + a[3], b[1] + b[3]) > m - K); if (!su.length) continue;
      const pr = su.map(([a, b, n]) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; return [a[0], a[2], d[0], d[1], d[2], (m - a[1]), a[3], b[3] - a[3], 1 / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1), n]; }), P = su.flatMap((q) => [q[0], q[1]]);
      const x0 = Math.min(...P.map((q) => q[0] - q[3])) - c, z0 = Math.min(...P.map((q) => q[2] - q[3])) - c, nx = Math.ceil((Math.max(...P.map((q) => q[0] + q[3])) + c - x0) / c) + 1, nz = Math.ceil((Math.max(...P.map((q) => q[2] + q[3])) + c - z0) / c) + 1, F = new Float32Array(nx * nz);
      for (let j = 0; j < nz; j++) for (let h = 0; h < nx; h++) { const x = x0 + h * c, z = z0 + j * c; let v = 9, v1 = 9, cat = -1; for (const e of pr) { if (e[9] !== cat) { if (cat >= 0) v = unisci(v, v1, cat < fuso.length ? fuso[cat] : 0.2); v1 = 9; cat = e[9]; } const ax = x - e[0], az = z - e[1]; let g = (ax * e[2] + e[5] * e[3] + az * e[4]) * e[8]; g = g < 0 ? 0 : g > 1 ? 1 : g; const dx = ax - e[2] * g, dy = e[5] - e[3] * g, dz = az - e[4] * g, w = Math.sqrt(dx * dx + dy * dy + dz * dz) - e[6] - e[7] * g; v1 = unisci(v1, w, cat ? 0.3 : K); } v = unisci(v, v1, cat < fuso.length ? fuso[cat] : 0.2); F[j * nx + h] = v; for (let l = Math.abs(v) - 2.4 * c; l > 0 && h < nx - 1; l -= 1.3 * c) F[j * nx + ++h] = v; }   // lontano dalla pelle si salta: il segno non cambia
      contorni(F, nx, nz).forEach((l) => { const p = sfoltisci(l.map(([a, b]) => [x0 + a * c, z0 + b * c]), o.toll || 0.11); if (p.length < 3 || M.geom2.area(p) > -0.12) return; const X = p.map((q) => q[0]), Z = p.map((q) => q[1]), a = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]; R.push({ p, y, i, x: (a[0] + a[1]) / 2, z: (a[2] + a[3]) / 2, d: Math.max(a[1] - a[0], a[3] - a[2]) }); });
    }
    return R;
  }
  function contorni(F, nx, nz) { // le linee di livello zero di una griglia: chi è negativo è dentro
    const poi = new Map(), punto = new Map(), id = (i, j, v) => (j * nx + i) * 2 + v, L = [];
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const A = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], E = [id(i, j, 0), id(i + 1, j, 1), id(i, j + 1, 0), id(i, j, 1)], v = A.map(([a, b]) => F[b * nx + a]); let entra = -1; const esce = [];
      for (let q = 0; q < 8; q++) { const e = q % 4, a = v[e], b = v[(e + 1) % 4]; if (a < 0 === b < 0) continue; if (a >= 0) entra = e; else if (entra >= 0 && !esce.includes(e)) { esce.push(e); poi.set(E[e], E[entra]); const g = a / (a - b), s = A[e], t = A[(e + 1) % 4]; punto.set(E[e], [s[0] + (t[0] - s[0]) * g, s[1] + (t[1] - s[1]) * g]); } } }
    for (const k0 of [...poi.keys()]) { const l = []; let k = k0; while (poi.has(k)) { l.push(punto.get(k)); const n = poi.get(k); poi.delete(k); k = n; } if (l.length > 2) L.push(l); } return L;
  }
  function sfoltisci(l, toll) { // toglie i punti che non piegano la linea
    const meta = (a) => { if (a.length < 3) return a; const p = a[0], q = a[a.length - 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; let m = 0, k = 0; for (let i = 1; i < a.length - 1; i++) { const d = Math.abs((q[0] - p[0]) * (a[i][1] - p[1]) - (q[1] - p[1]) * (a[i][0] - p[0])) / L; if (d > m) { m = d; k = i; } } return m > toll ? meta(a.slice(0, k + 1)).slice(0, -1).concat(meta(a.slice(k))) : [p, q]; };
    let a = 0, b = 0, d = -1; l.forEach((p, i) => { if (p[0] < l[a][0]) a = i; }); l.forEach((p, i) => { const e = Math.hypot(p[0] - l[a][0], p[1] - l[a][1]); if (e > d) { d = e; b = i; } }); const g = l.slice(a).concat(l.slice(0, a)), m = (b - a + l.length) % l.length; return meta(g.slice(0, m + 1)).slice(0, -1).concat(meta(g.slice(m).concat([g[0]])).slice(0, -1));
  }
  const chiave = (T, y) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < y) i++; const a = T[i], b = T[i + 1], q = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return a.slice(1).map((v, j) => lerp(v, b[j + 1], q)); };
  /* ---------- il volto ----------
   * mezzo contorno a ogni quota (il mento è a 0, la cima a 15): z davanti, poi sei punti x z fino alla nuca, z dietro */
  const VOLTO = [
    [-0.5, 5.1, 0.8, 4.9, 1.5, 4.3, 2.1, 3.3, 2.6, 2, 2.9, 0, 2.2, -3, -3.6],
    [0.5, 6, 0.9, 5.8, 1.7, 5.1, 2.7, 3.8, 3.5, 2.3, 4, 0, 3, -4, -5],
    [2, 5.4, 1, 5.3, 2.1, 4.9, 3.3, 3.8, 4.3, 2.2, 4.7, 0, 3.4, -4.6, -6],
    [2.9, 6.05, 0.9, 5.9, 1.9, 5, 3.6, 4, 4.7, 2.3, 5, 0, 3.6, -5, -6.4],
    [4.3, 6.15, 0.8, 6, 1.9, 5, 3.8, 4.2, 4.9, 2.4, 5.2, 0, 3.8, -5, -6.6],
    [5, 5.6, 0.8, 5.5, 1.8, 5.1, 3.9, 4.4, 5, 2.5, 5.3, 0, 3.8, -5, -6.6],
    [5.4, 7.7, 0.55, 7.2, 1.15, 5.6, 3.9, 4.5, 5.1, 2.6, 5.4, 0, 3.8, -5, -6.6],
    [6.4, 7.2, 0.5, 6.7, 1.05, 5.4, 3.8, 4.6, 5.2, 2.7, 5.4, 0, 3.8, -5, -6.6],
    [8, 6.1, 0.45, 5.8, 1.1, 4.5, 3.3, 3.8, 5, 2.6, 5.3, 0, 3.8, -5, -6.6],
    [9.1, 6.1, 0.8, 5.9, 1.9, 5.4, 3.6, 4.5, 4.9, 2.7, 5.2, 0, 3.8, -5, -6.6],
    [11, 6, 1.4, 5.7, 2.7, 5.1, 3.8, 4.1, 4.7, 2.6, 5, 0, 3.6, -5, -6.4],
    [14.5, 4, 1.2, 3.8, 2.2, 3.3, 2.9, 2.6, 3.4, 1.6, 3.6, 0, 2.6, -3.4, -4.4]];
  const viso = (y) => { const v = chiave(VOLTO, y), p = [[0, v[0]]], n = [[0, v[13]]]; for (let i = 1; i < 13; i += 2) p.push([v[i], v[i + 1]]); return p.concat(n, p.slice(1).reverse().map((q) => [-q[0], q[1]])); };
  // il caschetto: quota, larghezza, davanti, dietro, apertura a sinistra e a destra (radianti dal naso), fine dietro (3.14: chiuso)
  const CHIOMA = [
    [-3, 9.2, 8, 6.4, -0.62, 0.62, 0.8], [-1, 9.5, 8, 6.6, -0.62, 0.62, 1.6], [1.6, 9.4, 7.7, 7.2, -0.66, 0.66, 3.14], [5, 8.7, 7.2, 8, -0.74, 0.74, 3.14], [8.8, 7.9, 6.9, 8.2, -0.76, 0.76, 3.14],
    [14, 6.7, 6.4, 7.4, 0.46, 0.72, 3.14], [15, 6, 5.7, 6.7, 0.6, 0.62, 3.14], [16.6, 4, 3.8, 4.8, 0.6, 0.61, 3.14], [17.4, 2, 1.8, 2.4, 0.6, 0.61, 3.14]];
  function capelli(k, y, t, o) {
    const [w, a, b, sx, dx, fine] = chiave(CHIOMA, y), h = PASSO * PIENO, orlo = (g, s) => [Math.sin(g) * w * s, Math.cos(g) * (Math.cos(g) > 0 ? a : b) * s];
    if (dx - sx < 0.12) { const p = []; for (let i = 0; i < 18; i++) p.push(orlo(i / 18 * 6.2832, 1)); return fetta(k, p, y - h / 2, h, t, o); }
    const spicchio = (g0, g1) => { const n = Math.max(2, Math.ceil(Math.abs(g1 - g0) / 0.34)), p = []; for (let i = 0; i <= n; i++) p.push(orlo(lerp(g0, g1, i / n), 1)); for (let i = n; i >= 1; i--) p.push(orlo(lerp(g0, g1, i / n), 0.74)); fetta(k, p, y - h / 2, h, t, o); };
    if (fine > 3.1) spicchio(dx, 6.2832 + sx); else { spicchio(dx, fine); spicchio(sx, -fine); }
  }
  // una fascia della testa, da una quota all'altra: volto, capelli e labbra a fette
  function fascia(k, da, a) {
    for (let i = Math.ceil(da / PASSO); i * PASSO < a; i++) { const y = i * PASSO, h = PASSO * PIENO;
      if (y > -0.6 && y < 14.6) fetta(k, viso(y), y - h / 2, h, PELLE, { luce: 0.4 });
      if (y > 2.8 && y < 4.6) { const l = [1.5, 2.2, 1.6][i - 5] || 1.5; fetta(k, [[-l, 4.9], [-0.7, 6.5], [0, 6.3], [0.7, 6.5], [l, 4.9]], y - h / 2, h, i === 6 ? 'nero' : 'tinta/scuro', { luce: 0 }); }
      capelli(k, y, y > 11.9 && y < 13.2 ? 'chiaro/tinta' : 'tinta/scuro', { sopra: 'tinta/tinta' }); }   // la riga di luce sul caschetto
  }

  /* ---------- pezzi di città ----------
   * tutto quello che si appoggia a una faccia guarda verso +z; una faccia sola, senza dietro */
  const PI = Math.PI, ACCESO = { t: 'carta/carta', luce: 1, linea: 0, m: 'liscia' };
  const quadro = (k, x0, y0, x1, y1, z, o) => k.facce([[[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]], Object.assign({ linea: 0, m: 'liscia' }, o));
  const adosso = (k, pts, z, o) => k.segno(pts, Object.assign({ z, m: 'liscia' }, o));
  // le insegne a diodi: lettere di 3 × 5 punti (la N di 4), una cifra esadecimale per riga. px quanto è grande un punto; o.giu le mette in colonna
  const LED = { A: '25755', B: '65656', C: '74447', D: '65556', E: '74647', G: '74557', I: '22222', L: '44447', N: '9DB99', O: '75557', P: '75744', R: '75655', S: '74717', T: '72222', Z: '71247', '-': '00700', '>': '42124' };
  function led(k, testo, px, o) {
    o = o || {}; const f = [], largo = (c) => (c === 'N' ? 4 : 3), riga = (x, y, a, b) => f.push([[x + a * px, y - px, 0], [x + b * px, y - px, 0], [x + b * px, y, 0], [x + a * px, y, 0]]); let x = o.giu ? 0 : -([...testo].reduce((q, c) => q + largo(c) + 1, -1) / 2) * px, y = 0;
    for (const c of testo) { const g = LED[c], L = largo(c), x0 = o.giu ? -L / 2 * px : x; if (g) for (let r = 0; r < 5; r++) { const v = parseInt(g[r], 16); let a = -1; for (let q = 0; q <= L; q++) { const su = q < L && v & (1 << (L - 1 - q)); if (su && a < 0) a = q; if (!su && a >= 0) { riga(x0, y - r * px, a, q); a = -1; } } } if (o.giu) y -= 6.4 * px; else x += (L + 1) * px; }
    return k.facce(f, Object.assign({}, ACCESO, o, { y: (o.y || 0) + (o.giu ? 0 : 5 * px) }));
  }
  // un tubo al neon squadrato lungo dei punti [x, y] di una faccia
  const neon = (k, p, w, z, o) => { for (let i = 0; i < p.length - 1; i++) { const [a, b] = p[i], [c, d] = p[i + 1], l = Math.hypot(c - a, d - b) || 1, x = -(d - b) / l * w / 2, y = (c - a) / l * w / 2; k.facce([[[a - x, b - y, z], [c - x, d - y, z], [c + x, d + y, z], [a + x, b + y, z]]], Object.assign({}, ACCESO, o)); } };
  const clima = (k, o) => k.gruppo(o, () => { k.placca(1.1, 0.8, 0.5, { t: o.t || 'carta/tinta', m: 'liscia' }); k.segno(Array.from({ length: 8 }, (_, i) => [Math.sin(i * 0.785) * 0.3 - 0.18, Math.cos(i * 0.785) * 0.3 + 0.4]), { z: 0.51, t: 'nero' }); quadro(k, -0.24, 0.12, -0.12, 0.68, 0.52, { t: 'tinta' }); for (const y of [0.2, 0.4, 0.6]) quadro(k, 0.22, y - 0.04, 0.46, y + 0.04, 0.51, { t: 'nero' }); });
  const parabola = (k, r, o) => k.oggetto(o, () => { k.box(0.1, r * 1.1, 0.1, { t: 'nero', linea: 0 }); k.gruppo({ y: r * 1.2, rx: 0.9 }, () => { k.tornito([[0.02, 0], [r * 0.7, r * 0.18], [r, r * 0.5]], 8, { t: 'carta/tinta' }); k.tornito([[r * 0.96, r * 0.48], [r * 0.6, r * 0.24], [0.02, r * 0.1]], 8, { t: 'tinta/nero', linea: 0 }); k.prisma(3, 0.05, 0.05, r * 0.7, { t: 'nero', linea: 0 }); }); });
  const antenna = (k, h, o) => k.gruppo(o, () => { k.prisma(3, 0.12, 0.04, h, { t: 'nero', linea: 0.6 }); for (const e of [0.55, 0.75]) k.box(h * 0.22 * (1.5 - e), 0.06, 0.06, { y: h * e, t: 'nero', linea: 0 }); k.prisma(4, 0.14, 0.14, 0.2, { y: h, t: 'chiaro/tinta', luce: 1, linea: 0.5 }); });
  // vapore: due nastri a carta che ondeggiano al vento
  const vapore = (k, h, o) => k.oggetto(Object.assign({ vento: 2.4 }, o), () => { for (const l of [-1, 1]) { const f = []; for (let i = 0; i < 5; i++) { const e = i / 5, g = (i + 1) / 5, x = (q) => l * (0.12 + Math.sin(q * 5 + l) * 0.16), w = (q) => h * 0.1 * Math.sin(Math.min(1, q + 0.18) * PI); f.push([[x(e) - w(e), e * h, 0], [x(e) + w(e), e * h, 0], [x(g) + w(g), g * h, 0], [x(g) - w(g), g * h, 0]]); } k.facce(f, { t: 'carta/chiaro', linea: 0, z: l * 0.1 }); } });
  const sacco = (k, r, o) => k.oggetto(o, () => k.tornito([[r * 0.9, 0], [r, r * 0.6], [r * 0.3, r * 1.25], [r * 0.42, r * 1.55]], 6, { t: 'nero/scuro', m: 'stoffa', linea: 0.8 }));
  const sgabello = (k, h, o) => k.oggetto(o, () => { k.prisma(5, 0.32, 0.26, 0.08, { t: 'nero' }); k.box(0.1, h, 0.1, { t: 'nero', linea: 0 }); k.prisma(8, 0.36, 0.36, 0.16, { y: h, t: 'carta/tinta' }); });
  const bulloni = (k, r, n, z, g, o) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, x = Math.sin(a) * r, y = Math.cos(a) * r; k.facce([[[x - g, y, z], [x, y - g, z], [x + g, y, z], [x, y + g, z]]], Object.assign({ t: 'nero', linea: 0 }, o)); } };
  // strisce oblique da cantiere dentro un rettangolo sulla faccia
  const cantiere = (k, x, y, w, h, z, n, o) => { const p = w / n; quadro(k, x, y, x + w, y + h, z, { t: 'carta' }); for (let i = 0; i < n; i++) adosso(k, [[x + i * p, y], [x + (i + 0.5) * p, y], [x + (i + 1) * p, y + h], [x + (i + 0.5) * p, y + h]], z + 0.01, Object.assign({ t: 'nero' }, o)); };
  function drone(k, s, o) { k.oggetto(Object.assign({ s }, o), () => { k.tronco(1.3, 0.9, 0.8, 0.6, 0.5, { t: 'nero/scuro' }); k.tronco(0.8, 0.6, 1.3, 0.9, 0.24, { y: -0.24, t: 'carta/tinta' }); quadro(k, -0.34, -0.1, 0.34, 0.14, 0.47, ACCESO); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { k.tubo([[a * 0.4, 0.2, b * 0.3], [a * 1.2, 0.42, b * 0.9]], 0.09, { lati: 3, t: 'nero', linea: 0 }); k.prisma(8, 0.62, 0.62, 0.05, { x: a * 1.2, y: 0.46, z: b * 0.9, t: 'nero/scuro', linea: 0.6 }); } }); }

  // le schegge che galleggiano: rottami di città staccati con le lastre
  function rottame(k, r, i) {
    const q = i % 5;
    if (q === 0) k.gruppo({ m: 'lamiera' }, () => { k.box(1.6, 1.2, 0.8, { t: 'carta/tinta' }); k.gruppo({ y: 0.6, z: 0.42, rx: PI / 2 }, () => { k.prisma(8, 0.46, 0.46, 0.03, { t: 'nero', linea: 0 }); k.box(0.16, 0.06, 0.84, { t: 'tinta', linea: 0 }); }); });
    else if (q === 1) { k.box(2.6, 0.9, 0.3, { t: 'nero/scuro' }); led(k, 'APE', 0.13, { y: 0.14, z: 0.17 }); led(k, 'APE', 0.13, { y: 0.14, z: -0.17, ry: PI }); k.tubo([[1.3, 0.5, 0], [1.9, 0.2, 0.2], [2.1, -0.8, 0]], 0.05, { lati: 3, t: 'nero', linea: 0 }); }
    else if (q === 2) drone(k, 1, {});
    else if (q === 3) { k.gruppo({ rz: 0.4 }, () => k.tubatura([[0, -1.2, 0], [0, 0.2, 0], [1.1, 0.8, 0]], 0.3, { t: 'carta/tinta', m: 'lamiera' })); }
    else { k.tronco(1.5, 0.9, 1.3, 0.8, 0.9, { t: 'scuro/nero', m: 'finestre' }); k.tronco(0.9, 0.7, 0.2, 0.1, 1.1, { y: -1.1, rx: 0, t: 'scuro/nero', m: 'finestre' }); k.box(1.6, 0.12, 1, { y: 0.9, t: 'carta/tinta' }); }
  }

  M.arena('cyberpunk', {
    terra: 'nero', bordo: 'carta/chiaro', fianco: 'nero', fianco2: 'scuro/nero', sentiero: 'carta', ponte: 'carta/tinta', segno: 'carta', bandiere: ['tinta/nero', 'carta/chiaro'], linea: 2.2,
    m: 'asfalto', mFianco: 'lamiera', passerella: 'grata', cammino: 'strisce', appesi: 'neon', orlo: 'luci', sotto: ['tubi', 'cavi', 'putrelle'], quantiSotto: 6, scheggia: rottame,
    cielo: { dipinto: null, profilo: 'grattacieli', orizzonte: [-0.2, 0.13, 0.2], disegno: 'sbarre', piega: [0.2, 7, 0], disco: [-0.36, 0.16, 0.25] }, sole: [0.78, 0.5, 0.3], luna: [-0.2, 0.55, 0.8],
    pose: { base: { o: [-3, 5.2, -4.4], r: 113, az: AZ, el: 0.42, fov: 30, asp: 1.3 }, bassa: { o: [-3, 6, -4], r: 90, az: 0.46, el: 0.22, fov: 30, asp: 1.3 }, alta: { o: [-6, 5, -8], r: 116, az: AZ, el: 0.95, fov: 30, asp: 1.2 } },
    zone: [
      { alta: 1.6, m: 'asfalto', terra: 'scuro/nero', piazza: [2.4, 2.2, 3], fondoPiazza: { t: 'nero/nero', m: 'piastrelle' } },     // mercato di Kabuki
      { alta: 3.4, m: 'piastrelle', terra: 'tinta/scuro', segno: 'nero', piazza: [0.6, 3.4, 3] },                                  // megablocco
      { alta: 2.8, m: 'piastrelle', terra: 'carta/chiaro', segno: 'nero', bordo: 'tinta/nero', piazza: [2.4, 2.8, 3] },           // clinica
      { alta: 1.4, m: 'asfalto', terra: 'tinta/scuro', segno: 'nero', piazza: [1.4, 1.6, 3.1], fondoPiazza: { t: 'scuro/nero', m: 'parquet' } },   // club
      { alta: -0.6, m: 'lamiera', terra: 'tinta/scuro', segno: 'nero', piazza: [-2.2, 1.2, 3.1] },                                // officina
      { alta: -1.6, m: 'circuiti', terra: 'carta/chiaro', segno: 'nero', bordo: 'tinta/nero', piazza: [2.2, 0.4, 3] },            // nodo dati
      { alta: 0.4, m: 'asfalto', terra: 'nero', piazza: [1, 2, 3.1], fondoPiazza: { t: 'scuro/nero', m: 'grata' } },               // piazza della torre
    ],
    costruisci(k, A) {
      const terra = (l) => l.map(([a, b]) => { const q = qui(a, b); return [q.x, q.z]; });      // da [destra, verso camera] alla lastra
      const scrittaTerra = (testo, px, r, n, o) => k.gruppo(qui(r, n, { y: 0.07 }), () => led(k, testo, px, Object.assign({ rx: -PI / 2, luce: 0 }, o)));
      const pozza = (r, a, b, o) => k.gruppo(qui(a, b), () => k.pozza(r, Object.assign({ orlo: 'nero', t: 'nero', riflesso: 'chiaro' }, o)));

      // MERCATO DI KABUKI — un ombrello di carta grande come un tendone da circo, sopra un banco solo
      A.zona(0, (z) => {
        k.oggetto(qui(3, -3), () => { k.prisma(10, 1.7, 1.4, 0.4, { t: 'carta/tinta', m: 'pietra' }); k.prisma(8, 0.75, 0.6, 0.5, { y: 0.4, t: 'nero' }); });
        k.oggetto(qui(3, -3), () => k.gruppo({ rx: 0.42, rz: -0.16 }, () => { k.prisma(6, 0.3, 0.22, 9.6, { t: 'nero' }); const n = 16, R = 5.8, p = (i, r, y) => [Math.sin(i / n * 6.2832) * r, y, Math.cos(i / n * 6.2832) * r], su = (r) => 9 - (r - 2.2) / 3.6 * 2 + 0.03;
          k.prisma(8, 0.55, 0.3, 0.5, { y: 9.3, t: 'carta/tinta' });
          for (let i = 0; i < n; i++) { const t = i % 2 ? 'carta/chiaro' : 'tinta/nero', c = i % 2 ? 'tinta/nero' : 'carta/chiaro'; k.facce([[p(i, R, 7), p(i + 1, R, 7), p(i + 1, 2.2, 9), p(i, 2.2, 9)]], { t }); k.facce([[p(i, 2.2, 9), p(i + 1, 2.2, 9), [0, 9.8, 0]]], { t: 'nero' }); k.facce([[p(i + 1, R, 7), p(i, R, 7), [0, 8.9, 0]]], { t: 'nero' });
            k.facce([[p(i, 5.35, su(5.35)), p(i + 1, 5.35, su(5.35)), p(i + 1, 4.95, su(4.95)), p(i, 4.95, su(4.95))]], { t: c, linea: 0 });                                    // la fascia dipinta
            const o = (f) => k.facce([f, f.slice().reverse()], { t: c, linea: 0 }); o([p(i + 0.06, R, 6.5), p(i + 0.94, R, 6.5), p(i + 1, R, 7), p(i, R, 7)]);                    // la balza che pende
            k.facce([[p(i - 0.03, R, su(R)), p(i + 0.03, R, su(R)), p(i + 0.05, 2.2, su(2.2)), p(i - 0.05, 2.2, su(2.2))]], { t: 'nero', linea: 0 });                              // le stecche
            if (i % 2 && i !== 1) k.gruppo({ x: p(i, R, 0)[0], y: 7, z: p(i, R, 0)[2] }, () => { k.box(0.05, 0.5, 0.05, { y: -0.8, t: 'nero', linea: 0 }); k.prisma(6, 0.2, 0.36, 0.3, { y: -1.1, t: 'chiaro/tinta', luce: 1 }); k.prisma(6, 0.36, 0.2, 0.3, { y: -1.4, t: 'chiaro/tinta', luce: 1 }); }); }
          for (const [i, a, b, c, d] of [[1.22, 3.2, 4.2, 0.5, 0.06], [15.3, 2.7, 3.5, 0.46, -0.05]]) for (const [e, y, t] of [[0, 0.03, 'nero'], [0.05, 0.05, i < 9 ? 'tinta/scuro' : 'carta/tinta']]) k.facce([[p(i + e, b - e, su(b - e) + y), p(i + c - e, b + d - e, su(b + d - e) + y), p(i + c - e, a + e, su(a + e) + y), p(i + 0.05 + e, a + d + e, su(a + d + e) + y)]], { t, m: 'tratti', linea: 0 });   // due toppe cucite
        }));
        // il banco del brodo: pentoloni, ciotole, tre sgabelli
        k.oggetto(qui(6.4, 0.6, { ry: AZ + 0.25 }), () => { k.box(4.2, 1.5, 1.6, { t: 'carta/tinta', m: 'assi' }); k.box(4.6, 0.3, 2, { y: 1.5, t: 'tinta/nero' }); k.placca(4, 1.2, 0.34, { y: 0.42, z: 0.8, t: 'nero', m: 'liscia' }); led(k, 'BRODO', 0.17, { y: 0.59, z: 1.16 });
          for (const [x, zz, r] of [[-1.5, -0.35, 0.52], [-0.3, -0.45, 0.42]]) { k.prisma(8, r, r * 1.06, r * 1.25, { x, y: 1.8, z: zz, t: 'nero/scuro' }); k.prisma(8, r * 1.14, r * 1.14, 0.09, { x, y: 1.8 + r * 1.25, z: zz, t: 'carta/tinta' }); vapore(k, 1.9, { x, y: 1.95 + r * 1.25, z: zz }); }
          for (const [x, zz] of [[0.6, 0.45], [1.25, 0.4], [-0.75, 0.6]]) { k.prisma(7, 0.13, 0.27, 0.2, { x, y: 1.8, z: zz, t: 'carta/chiaro' }); k.box(0.04, 0.04, 0.6, { x: x + 0.1, y: 2.02, z: zz, ry: 0.5, t: 'nero', linea: 0 }); }
          k.bottiglia(0.8, { x: 1.7, y: 1.8, z: -0.4 }); k.bottiglia(0.66, { x: 2, y: 1.8, z: -0.1, t: 'nero/scuro' }); for (const [x, zz] of [[-2.7, 0.5], [-2.5, 1.7]]) sgabello(k, 0.7, { x, z: zz }); });
        // dietro: il distributore automatico, con il retro buono per nascondersi, e le casse della merce
        k.oggetto(qui(-1.1, -3.7, { ry: AZ + 0.14 }), () => { k.box(2.1, 3.7, 1.3, { t: 'carta/tinta', m: 'lamiera' }); quadro(k, -0.92, 1.05, 0.5, 2.85, 0.67, { t: 'nero' }); for (let i = 0; i < 9; i++) { const x = -0.72 + (i % 3) * 0.46, y = 1.16 + Math.floor(i / 3) * 0.56; adosso(k, [[x + 0.04, y], [x + 0.26, y], [x + 0.32, y + 0.4], [x - 0.02, y + 0.4]], 0.69, { t: i % 4 === 1 ? 'tinta' : 'carta', luce: 1 }); } quadro(k, -0.92, 0.35, 0.5, 0.75, 0.67, { t: 'nero' }); quadro(k, 0.66, 1.9, 0.92, 2.4, 0.67, ACCESO); quadro(k, 0.66, 1.5, 0.92, 1.62, 0.67, { t: 'nero' }); k.placca(2.1, 0.62, 0.12, { y: 3, z: 0.65, t: 'nero', m: 'liscia' }); led(k, 'CALDI', 0.09, { y: 3.09, z: 0.79 }); });
        k.catasta(3, 1.2, 0.75, 1, qui(5.6, -4.4, { toni: ['carta/tinta', 'tinta/nero', 'carta/tinta'], m: 'assi' })); k.catasta(2, 1.1, 0.8, 1.1, qui(7, -3.2, { toni: ['tinta/nero', 'carta/tinta'], m: 'assi' }));
        // davanti: i teli dei venditori, con la roba di contrabbando posata sopra
        const telo = (r, n, g, t, fn) => k.oggetto(qui(r, n, { ry: AZ + g }), () => { k.macchia([[-1.4, 1], [1.45, 0.92], [1.36, -1], [-1.3, -0.94]], { alta: 0.05, t: 'nero' }); k.macchia([[-1.28, 0.88], [1.32, 0.8], [1.24, -0.88], [-1.2, -0.82]], { alta: 0.07, t, m: 'stoffa' }); fn(); });
        telo(0.1, 8, 0.3, 'carta/tinta', () => { for (let i = 0; i < 6; i++) k.box(0.42, 0.1, 0.42, { x: -0.72 + (i % 3) * 0.7, y: 0.07, z: -0.36 + Math.floor(i / 3) * 0.76, ry: i * 0.13, t: i % 4 ? 'nero/scuro' : 'tinta/nero', linea: 0.7 }); for (let i = 0; i < 3; i++) k.macchia([[-0.84 + i * 0.7, 0.5], [-0.6 + i * 0.7, 0.5], [-0.6 + i * 0.7, 0.3], [-0.84 + i * 0.7, 0.3]], { alta: 0.18, t: 'carta', luce: 1 }); });
        telo(3.1, 8.6, -0.04, 'tinta/scuro', () => { for (let i = 0; i < 4; i++) { const x = -0.9 + i * 0.44; k.macchia([[x - 0.09, 0.7], [x + 0.09, 0.7], [x + 0.09, 0.22], [x - 0.09, 0.22]], { alta: 0.1, t: 'nero' }); k.macchia([[x - 0.09, 0.18], [x + 0.09, 0.18], [x + 0.07, -0.4], [x - 0.08, -0.7]], { alta: 0.1, t: 'carta' }); }
          k.gruppo({ x: 0.92, z: 0.1, y: 0.16, ry: 0.2 }, () => { k.arto([[0, 0, 0.7], [0, 0, 0.1]], [0.16, 0.2], { t: 'carta/tinta', linea: 0.7 }); for (const f of [-0.17, 0, 0.17]) k.arto([[f * 0.7, 0, 0.1], [f * 1.3, 0.1, -0.3], [f * 1.5, 0, -0.62]], [0.09, 0.08, 0.03], { t: 'carta/tinta', lati: 4, linea: 0.6 }); }); });
        telo(5.5, 6.9, -0.34, 'carta/tinta', () => { for (const [x, zz, h] of [[-0.8, 0.3, 0.5], [-0.4, -0.3, 0.42], [-0.1, 0.35, 0.48]]) k.bottiglia(h, { x, z: zz, y: 0.06 }); k.cassa(0.62, { x: 0.72, z: 0, y: 0.06, ry: 0.2 }); });
        pozza(1.1, 2.7, 11.6); k.gruppo(qui(4.7, 10.4), () => k.tombino(0.72)); k.nastro(terra([[-3.6, 6.6], [-1.6, 8.8], [1.4, 13.4]]), 0.16, { t: 'carta' }); k.nastro(terra([[6.9, 5.2], [6.5, 8.6], [4.5, 13]]), 0.16, { t: 'carta' });
        k.tubo([[7.4, 0.1, 0], [7.1, 0.1, 2.8], [6.9, 0.1, 5], [7, 0.1, 7.4], [5.6, 0.1, 9.4], [4.8, 0.12, 10.2]].map(([a, y, b]) => { const q = qui(a, b); return [q.x, y, q.z]; }), 0.09, { lati: 4, t: 'nero', linea: 0.4 });
        for (const [a, b] of [[-3.4, 0.6], [4.4, 5.8], [1.2, 9.9]]) k.gruppo(qui(a, b), () => k.foglio(0.6));
        z.segni({ n: 12, t: 'tinta', lungo: 1.3, largo: 0.1 });
      });

      // MEGABLOCCO — un monolite col buco in mezzo; le finestre accese gli disegnano un occhio attorno
      A.zona(1, () => { k.oggetto(qui(0.4, -2.6), () => { const w = 9.4, h = 11.5, b = 3.4, y0 = 4.4; k.gruppo({ m: 'mattoni' }, () => { for (const s of [-1, 1]) k.box((w - b) / 2, h, 4.4, { x: s * (w + b) / 4, t: 'scuro/nero' }); k.box(b, y0, 4.4, { t: 'scuro/nero' }); k.box(b, h - y0 - b, 4.4, { y: y0 + b, t: 'scuro/nero' }); });
          k.box(b + 0.5, 0.35, 4.6, { y: y0 - 0.35, t: 'tinta/tinta', luce: 1 }); for (let i = 0; i < 13; i++) for (let j = 0; j < 15; j++) { const x = (i - 6) * 0.68, y = 0.7 + j * 0.72, q = Math.abs(x) / 4.6 + Math.abs(y - y0 - b / 2) / 3.7; if (q > 0.84 && q < 1.13) k.placca(0.42, 0.42, 0.1, { x, y, z: 2.2, t: 'carta', linea: 0, luce: 1, m: 'liscia' }); }
          // lo scheletro: zoccolo, spigoli, cornicione, i ballatoi dentro il buco
          k.box(w + 0.5, 0.5, 4.9, { t: 'nero', m: 'lamiera' }); k.box(w + 0.5, 0.45, 4.9, { y: h, t: 'tinta/scuro', m: 'lamiera' }); for (const s of [-1, 1]) k.box(0.4, h, 0.4, { x: s * (w / 2 - 0.05), z: 2.1, t: 'nero' }); for (const s of [-1, 1]) k.gruppo({ ry: s * PI / 2 }, () => quadro(k, -2, 0.5, 1.9, h, w / 2 + 0.02, { t: 'scuro/nero', m: 'finestre' }));
          for (const y of [5.4, 6.3]) quadro(k, -b / 2, y, b / 2, y + 0.07, 1.9, { t: 'nero' }); for (const x of [-1.2, -0.4, 0.4, 1.2]) quadro(k, x - 0.03, y0, x + 0.03, 6.3, 1.9, { t: 'nero' });
          k.cavo([-1.7, 7.5, 1.7], [1.7, 7.35, 1.7], 0.3, 0.03); for (const [x, t] of [[-0.95, 'tinta/scuro'], [-0.1, 'chiaro/tinta'], [0.75, 'tinta/scuro']]) k.sagoma([[-0.3, 0], [0.3, 0], [0.26, -0.75], [-0.28, -0.7]], 0.05, { x, y: 7.18, z: 1.72, t, m: 'stoffa', linea: 0.6, vento: 0 });
          // l'ingresso, con la tettoia e i gradini
          quadro(k, -1, 0.3, 1, 2.1, 2.24, { t: 'nero' }); quadro(k, -0.72, 0.5, -0.08, 1.9, 2.26, ACCESO); quadro(k, 0.08, 0.5, 0.72, 1.9, 2.26, ACCESO); k.box(2.8, 0.18, 1, { y: 2.15, z: 2.6, t: 'carta/tinta' }); k.box(2.6, 0.2, 0.7, { z: 2.75, t: 'carta/tinta' });
          // la facciata vissuta: balconi, condizionatori, un pluviale
          for (const [x, y] of [[-3.7, 1.6], [3.4, 9.6], [-3.5, 9.5]]) { k.box(1.6, 0.14, 0.8, { x, y, z: 2.6, t: 'tinta/scuro' }); quadro(k, x - 0.8, y + 0.14, x + 0.8, y + 0.62, 2.99, { t: 'tinta/nero', m: 'tratti' }); quadro(k, x - 0.8, y + 0.62, x + 0.8, y + 0.7, 3, { t: 'chiaro' }); quadro(k, x - 0.4, y + 0.14, x + 0.4, y + 1.3, 2.22, { t: 'chiaro', luce: 1 }); }
          for (const [x, y] of [[2.5, 1.3], [3.8, 1.3], [3.8, 2.3], [-2.2, 10.4], [2.2, 10.4]]) clima(k, { x, y, z: 2.2, t: 'tinta/nero' }); k.tubatura([[4.35, 0.4, 2.45], [4.35, 3.6, 2.45], [4.35, 8.9, 2.45], [4.1, 9.4, 2.3]], 0.13, { t: 'tinta/scuro' });
          // sul fianco l'insegna a bandiera: posti letto
          k.box(0.35, 7.9, 1.5, { x: -w / 2 - 0.55, y: 3, z: 1.4, t: 'nero' }); k.box(1.35, 8.1, 0.3, { x: -w / 2 - 0.85, y: 2.9, z: 2.3, t: 'nero' }); led(k, 'LETTI', 0.24, { giu: 1, x: -w / 2 - 0.85, y: 10.6, z: 2.47 }); neon(k, [[-w / 2 - 1.42, 3.05], [-w / 2 - 1.42, 10.85], [-w / 2 - 0.28, 10.85], [-w / 2 - 0.28, 3.05], [-w / 2 - 1.42, 3.05]], 0.07, 2.47, { t: 'chiaro' });
          // il tetto: cisterna, casotto, antenne, parabole
          k.gruppo({ y: h + 0.45 }, () => { for (const [x, zz] of [[-3.4, 0.5], [-2.2, 0.5], [-3.4, -0.7], [-2.2, -0.7]]) k.box(0.12, 0.7, 0.12, { x, z: zz, t: 'nero', linea: 0 }); k.prisma(8, 0.95, 0.95, 1.5, { x: -2.8, y: 0.7, z: -0.1, t: 'carta/tinta', m: 'assi' }); k.prisma(8, 1.05, 0.1, 0.6, { x: -2.8, y: 2.2, z: -0.1, t: 'nero' }); k.box(2, 1.1, 1.6, { x: 0.4, t: 'tinta/nero', m: 'lamiera' }); clima(k, { x: 0.3, y: 0.15, z: 0.8 }); antenna(k, 3.4, { x: 1, y: 1.1 }); antenna(k, 2.2, { x: 4, z: 1 }); parabola(k, 0.8, { x: 2.7, z: 0.6, ry: -0.5 }); parabola(k, 0.55, { x: -1.3, z: 1.2, ry: 0.4 }); }); });
        // l'ala bassa, i sacchi e il cassonetto
        k.oggetto(qui(-6.7, -3.6, { ry: AZ + 0.06 }), () => { k.box(2.8, 4.6, 3.6, { t: 'tinta/nero', m: 'finestre' }); k.box(3.1, 0.3, 3.9, { y: 4.6, t: 'carta/tinta' }); k.box(3.05, 0.35, 3.85, { t: 'nero' }); clima(k, { x: 0.6, y: 1, z: 1.8 }); clima(k, { x: -0.7, y: 3.2, z: 1.8 }); k.box(1, 0.7, 1, { x: 0.5, y: 4.9, t: 'nero', m: 'lamiera' }); antenna(k, 1.8, { x: -0.9, y: 4.9 }); });
        k.oggetto(qui(5.4, 0.7, { ry: AZ - 0.12 }), () => { k.tronco(1.7, 0.9, 2, 1.1, 1, { t: 'tinta/nero', m: 'lamiera' }); k.box(2.1, 0.14, 1.2, { y: 1, t: 'nero', rx: -0.1 }); }); sacco(k, 0.45, qui(4, 0.8)); sacco(k, 0.38, qui(4.2, 1.4)); sacco(k, 0.42, qui(6.9, 1));
        k.gruppo(qui(3.6, 3.4), () => k.tombino(0.62)); k.oggetto(qui(8.6, 0.1), () => { k.box(0.16, 3.4, 0.16, { t: 'nero' }); k.box(1.1, 0.2, 0.3, { x: -0.4, y: 3.3, t: 'carta/chiaro', luce: 1 }); });
      });

      // CLINICA — il braccio del chirurgo, alto dieci metri, sopra una poltrona
      A.zona(2, () => {
        k.oggetto(qui(-6.6, -2.4, { s: 0.76 }), () => { const t = 'nero', nodo = (x, y, r) => { k.prisma(12, r, r, 1.9, { x, y, z: -0.95, rx: PI / 2, t: 'tinta/scuro' }); k.gruppo({ x, y }, () => { bulloni(k, r * 0.72, 6, 0.97, 0.13); k.prisma(8, r * 0.42, r * 0.36, 0.22, { z: 0.95, rx: PI / 2, t: 'carta/tinta' }); }); };
          k.prisma(8, 2.7, 2.6, 0.3, { t: 'carta/tinta', m: 'lamiera' }); k.prisma(8, 2, 1.5, 1.2, { y: 0.2, t: 'nero' }); for (const a of [-0.785, 0, 0.785]) k.gruppo({ ry: a }, () => cantiere(k, -0.55, 0.35, 1.1, 0.34, 1.86, 3));
          k.gruppo({ m: 'lamiera' }, () => { k.arto([[0, 1, 0], [-0.6, 3.6, 0], [-0.2, 6.8, 0]], [[0.9, 0.9], [1.25, 1.1], [0.8, 0.8]], { t, su: [0, 0, 1] }); k.arto([[-0.2, 7.2, 0], [2.4, 8.9, 0], [5, 8.4, 0]], [[0.7, 0.7], [1.05, 0.95], [0.6, 0.6]], { t }); k.arto([[5.2, 8.2, 0], [5.5, 6.2, 0], [5.2, 4.6, 0]], [0.7, 0.8, 0.4], { t, su: [0, 0, 1] }); }); nodo(-0.2, 7, 1.15); nodo(5.2, 8.4, 0.95);
          // pistoni, cavi, la fascia di stoffa sterile al polso
          for (const [a, b, r] of [[[0.6, 1.4, 1], [0.2, 4.2, 1.35], 0.24], [[0.7, 7.5, 1], [2.6, 8.5, 1.15], 0.2]]) { k.tubo([a, b], r, { lati: 6, t: 'carta/tinta' }); const c = b.map((v, i) => v + (v - a[i]) * 0.55); k.tubo([b, c], r * 0.5, { lati: 5, t: 'chiaro/tinta', linea: 0.6 }); }
          k.tubo([[-1.3, 0.8, 0.8], [-2.3, 3.4, 0.9], [-1.7, 6.6, 0.9], [0.2, 8.9, 0.6], [2.4, 10.3, 0.2], [4.6, 9.6, 0]], 0.12, { lati: 4, t: 'nero', linea: 0 }); k.tubo([[5.24, 5.2, 0], [5.28, 5.7, 0]], 0.72, { lati: 6, t: 'carta/tinta' });
          // la siringa: il vetro col liquido, l'ago e una goccia
          k.prisma(6, 0.05, 0.36, 2.2, { x: 5.2, y: 2.6, t: 'chiaro/tinta', luce: 0.7 }); k.prisma(6, 0.42, 0.42, 0.18, { x: 5.2, y: 4.1, t: 'carta/tinta' }); k.prisma(4, 0.02, 0.06, 1.1, { x: 5.2, y: 1.7, t: 'carta', linea: 0.6 });
          for (const s of [-1, 1]) k.arto([[5.2 + s * 0.4, 4.8, 0], [5.2 + s * 1.5, 4, 0.2], [5.2 + s * 0.9, 2.9, 0.4]], [0.3, 0.24, 0.02], { t: 'nero', lati: 4 }); });
        k.oggetto(qui(-2.6, -2.2, { ry: AZ - 0.2, s: 0.85 }), () => { k.prisma(10, 1.7, 1.6, 0.14, { t: 'carta/tinta', m: 'lamiera' }); k.prisma(8, 1.1, 0.5, 0.8, { y: 0.05, t: 'nero' }); k.sagoma([[-2.4, 1.1], [-0.4, 0.8], [1, 0.8], [2.9, 3], [2.4, 3.4], [0.8, 1.5], [-0.4, 1.4], [-2.3, 1.6]], 1.9, { t: 'tinta/nero' });
          k.gruppo({ m: 'stoffa' }, () => { k.sagoma([[-2.2, 1.6], [-0.6, 1.42], [-0.6, 1.62], [-2.2, 1.82]], 1.5, { t: 'chiaro/tinta' }); k.sagoma([[-0.4, 1.42], [0.75, 1.5], [0.75, 1.72], [-0.4, 1.64]], 1.5, { t: 'chiaro/tinta' }); k.sagoma([[0.95, 1.65], [2, 2.88], [1.82, 3.05], [0.76, 1.82]], 1.5, { t: 'chiaro/tinta' }); }); k.sagoma([[2.1, 3], [2.5, 3.45], [2.2, 3.75], [1.86, 3.3]], 1, { t: 'nero' });
          for (const s of [-1, 1]) { k.box(1.5, 0.16, 0.3, { x: 0.1, y: 2.05, z: s * 1.05, t: 'nero' }); k.box(0.14, 0.9, 0.14, { x: 0.5, y: 1.2, z: s * 1.05, t: 'nero', linea: 0 }); } for (const x of [-1.6, -1.1]) k.box(0.2, 0.06, 1.98, { x, y: x < -1.4 ? 1.78 : 1.72, t: 'nero', linea: 0 }); });
        // la lampada scialitica, il carrello dei ferri, il monitor col battito
        k.oggetto(qui(0.2, -4.6), () => { k.prisma(8, 0.9, 0.7, 0.25, { t: 'nero' }); k.tubo([[0, 0.2, 0], [0, 5.6, 0], [-0.7, 6.3, 0.4], [-2.2, 6.1, 1.2]], 0.13, { lati: 5, t: 'nero' }); k.gruppo({ x: -2.5, y: 5.6, z: 1.5, rx: 0.75, rz: -0.2 }, () => { k.prisma(10, 1.35, 1.1, 0.4, { t: 'carta/tinta' }); for (let i = 0; i < 6; i++) k.prisma(6, 0.27, 0.27, 0.05, { x: Math.sin(i * 1.047) * 0.8, z: Math.cos(i * 1.047) * 0.8, y: -0.04, t: 'chiaro', luce: 1, linea: 0.5 }); }); });
        k.oggetto(qui(1.7, -2.9, { ry: AZ - 0.25 }), () => { k.box(0.16, 1.7, 0.16, { t: 'nero' }); k.box(1.1, 0.12, 0.7, { t: 'nero' }); k.box(1.9, 1.3, 0.3, { y: 1.6, t: 'nero/scuro' }); quadro(k, -0.82, 1.72, 0.82, 2.78, 0.16, { t: 'chiaro/tinta', luce: 0.5 }); neon(k, [[-0.82, 2.2], [-0.3, 2.2], [-0.15, 2.6], [0.08, 1.85], [0.25, 2.35], [0.36, 2.2], [0.82, 2.2]], 0.08, 0.18, { t: 'nero', luce: 0 }); });
        k.oggetto(qui(-5, 1.6, { ry: AZ + 0.3 }), () => { for (const [x, zz] of [[-0.7, 0.4], [0.7, 0.4], [-0.7, -0.4], [0.7, -0.4]]) k.box(0.08, 1, 0.08, { x, z: zz, t: 'nero', linea: 0 }); k.box(1.7, 0.1, 1, { y: 0.3, t: 'tinta/nero' }); k.box(1.7, 0.12, 1, { y: 1, t: 'tinta/scuro' }); for (let i = 0; i < 4; i++) k.gruppo({ x: -0.55 + i * 0.34, y: 1.13, ry: (i - 1.5) * 0.12 }, () => { k.macchia([[-0.04, 0.36], [0.04, 0.36], [0.05, 0], [-0.05, 0]], { alta: 0.01, t: 'nero' }); k.macchia([[-0.06, 0], [0.06, 0], [0, -0.4]], { alta: 0.01, t: 'carta' }); }); k.prisma(6, 0.16, 0.2, 0.18, { x: 0.62, y: 1.12, t: 'carta/tinta' }); });
        // le vasche con gli innesti: un braccio di ricambio per ognuna
        [[3.2, -5.6, 0.1], [4.5, -4.4, -0.1]].forEach(([r, n, g], i) => k.oggetto(qui(r, n, { ry: AZ + g }), () => { k.prisma(8, 0.95, 0.85, 0.55, { t: 'nero', m: 'lamiera' }); k.prisma(8, 0.72, 0.72, 2.6, { y: 0.5, t: 'chiaro/tinta', m: 'vetro', luce: 0.7, fase: 0.3927 }); k.prisma(8, 0.85, 0.7, 0.45, { y: 3.1, t: 'nero' }); k.gruppo({ z: 0.7, y: 0.9, rz: i ? 0.08 : -0.06 }, () => { adosso(k, [[-0.13, 2], [0.13, 2], [0.2, 1.4], [0.1, 0.8], [-0.12, 0.8], [-0.16, 1.4]], 0, { t: 'nero' }); for (const x of [-0.15, -0.05, 0.05, 0.15]) adosso(k, [[x * 0.7 - 0.045, 0.78], [x * 0.7 + 0.045, 0.78], [x * 1.3 + 0.035, 0.36], [x * 1.3 - 0.035, 0.36]], 0, { t: 'nero' }); }); k.tubo([[0, 3.5, 0], [0.2, 4, -0.2], [1, 3.6, -0.7], [1.2, 0.2, -1]], 0.08, { lati: 3, t: 'nero', linea: 0 }); }));
        // il paravento e la croce accesa
        k.oggetto(qui(-9.6, -5.6, { ry: AZ + 0.2 }), () => { for (let i = 0; i < 3; i++) k.gruppo({ x: (i - 1) * 1.55, ry: i % 2 ? 0.34 : -0.34 }, () => { k.box(1.55, 3.05, 0.1, { y: -0.05, t: 'tinta/scuro', m: 'stoffa' }); k.box(1.66, 0.12, 0.16, { y: 3, t: 'nero' }); }); });
        k.oggetto(qui(-10, -1.2, { ry: AZ + 0.12 }), () => { k.prisma(8, 0.55, 0.4, 0.24, { t: 'nero' }); for (const x of [-0.8, 0.8]) k.box(0.16, 1.4, 0.16, { x, t: 'nero' }); k.box(2.5, 2.4, 0.4, { y: 1.3, t: 'nero' }); quadro(k, -1.12, 1.42, 1.12, 3.58, 0.21, { t: 'tinta/tinta' }); quadro(k, -0.85, 2.24, 0.85, 2.76, 0.23, ACCESO); quadro(k, -0.26, 1.65, 0.26, 2.24, 0.23, ACCESO); quadro(k, -0.26, 2.76, 0.26, 3.35, 0.23, ACCESO); });
        // per terra: gocce fino alla piazza, lo scolo, i tubi del braccio
        for (const [r, n, s] of [[-2, -0.4, 0.3], [-1.5, 0.3, 0.16], [-2.6, 0.6, 0.12], [-7.6, 0.6, 0.2]]) k.gruppo(qui(r, n), () => k.chiazza(s, { t: 'tinta', alta: 0.06, lati: 8 })); k.gruppo(qui(-7.2, 1.4), () => k.tombino(0.5)); k.nastro(terra([[-7.6, -1], [-8.6, 0.2], [-8.2, 1.4], [-7.4, 1.4]]), 0.16, { t: 'nero' });
      });

      // CLUB — la cassa acustica è un tempio: gradini, frontone, e il cono al posto della porta (pulsa: vedi vivo)
      A.zona(3, () => { k.oggetto(qui(-2.4, -2.6, { ry: AZ + 0.3 }), () => { k.box(9.4, 0.6, 7, { t: 'carta/chiaro', m: 'pietra' }); k.box(8.2, 0.6, 6, { y: 0.6, t: 'nero' }); k.box(7, 7.4, 4.4, { y: 1.2, t: 'nero', m: 'stoffa' }); k.box(8.2, 0.6, 5.4, { y: 8.6, t: 'carta/chiaro' }); k.falda(8.6, 5.6, 2.8, { y: 9.2, t: 'carta/scuro', m: 'lamiera' }); k.sagoma([[-3, 9.55], [3, 9.55], [0, 11.45]], 0.2, { z: 2.82, t: 'tinta/nero' }); neon(k, [[-2.75, 9.62], [0, 11.36], [2.75, 9.62]], 0.08, 2.94); led(k, 'SOGNI', 0.145, { y: 9.72, z: 2.95 });
          k.gruppo({ y: 4.5, z: 2.2 }, () => { k.prisma(20, 3.1, 3.1, 0.3, { rx: PI / 2, t: 'carta/chiaro' }); k.prisma(20, 2.55, 2.55, 0.36, { rx: PI / 2, t: 'nero', linea: 0 }); bulloni(k, 2.83, 12, 0.32, 0.12); });
          // il cassone: cornice al neon, paraspigoli, viti, due tweeter, il condotto dei bassi
          neon(k, [[-3.3, 1.4], [-3.3, 8.4], [3.3, 8.4], [3.3, 1.4]], 0.12, 2.24, { t: 'chiaro' }); for (const [x, y] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) k.gruppo({ x: x * 2.62, y: y ? 7.62 : 1.95, z: 2.2 }, () => { if (y) { k.prisma(10, 0.56, 0.5, 0.2, { rx: PI / 2, t: 'carta/tinta' }); k.prisma(8, 0.3, 0.1, 0.26, { rx: PI / 2, t: 'nero', linea: 0.6 }); } else { quadro(k, -0.42, -0.2, 0.42, -0.02, 0.03, { t: 'tinta' }); quadro(k, -0.42, 0.12, 0.42, 0.3, 0.03, { t: 'tinta' }); } });
          for (const s of [-1, 1]) { k.box(0.34, 0.9, 0.34, { x: s * 3.4, y: 1.2, z: 2.1, t: 'carta/tinta', linea: 0.7 }); k.box(0.34, 0.9, 0.34, { x: s * 3.4, y: 7.7, z: 2.1, t: 'carta/tinta', linea: 0.7 }); }
          // l'equalizzatore corre sul gradino, sotto l'architrave i denti
          for (let i = 0; i < 22; i++) { const h = 0.12 + 0.34 * Math.abs(Math.sin(i * 1.9) * Math.cos(i * 0.7)); quadro(k, -3.85 + i * 0.35, 0.66, -3.62 + i * 0.35, 0.66 + h, 3.03, { t: i % 5 ? 'tinta' : 'carta', luce: 1 }); } for (let i = 0; i < 13; i++) quadro(k, -3.95 + i * 0.63, 8.68, -3.62 + i * 0.63, 8.95, 2.72, { t: 'tinta' });
          k.scala(3, 0.6, 0.9, 2, { z: 3.95, t: 'carta/chiaro' });
          for (const s of [-1, 1]) k.gruppo({ x: s * 3.6, y: 9.2, z: 2.4, ry: s * 0.4, rx: -0.5 }, () => { k.box(0.5, 0.6, 0.5, { t: 'nero' }); k.prisma(8, 0.42, 0.42, 0.1, { z: 0.27, y: 0.3, rx: PI / 2, t: 'chiaro/tinta', luce: 1 }); }); });
        // le casse spia impilate, coi cavi che entrano nel tempio
        k.oggetto(qui(3.9, -3.3, { ry: AZ - 0.2 }), () => { for (const [y, h, w, r] of [[0, 1.7, 1.8, 0.62], [1.7, 1.4, 1.6, 0.5], [3.1, 1, 1.4, 0.34]]) { k.box(w, h, 1.3, { y, t: y === 1.7 ? 'tinta/nero' : 'nero/scuro', ry: y * 0.04, m: 'lamiera' }); k.gruppo({ y, ry: y * 0.04 }, () => { k.prisma(10, r, r, 0.1, { y: h / 2, z: 0.65, rx: PI / 2, t: 'carta/tinta' }); k.prisma(8, r * 0.66, r * 0.3, 0.14, { y: h / 2, z: 0.66, rx: PI / 2, t: 'nero', linea: 0 }); quadro(k, -w * 0.4, 0.08, -w * 0.1, 0.16, 0.67, ACCESO); }); } });
        k.tubo([[3, 0.1, -3], [2.4, 0.1, -1.4], [1.7, 0.1, -1.9]].map(([a, y, b]) => { const q = qui(a, b); return [q.x, y, q.z]; }), 0.09, { lati: 3, t: 'nero', linea: 0 });
        // la fila: paletti e cordone di velluto; davanti, le mattonelle accese della pista
        const F = [[-5.9, 1.9], [-5.2, 3.4], [-4.4, 4.9], [-3.5, 6.2]].map(([a, b]) => qui(a, b)); F.forEach((q) => k.oggetto(q, () => { k.prisma(6, 0.26, 0.22, 0.1, { t: 'nero' }); k.box(0.1, 0.95, 0.1, { t: 'carta/tinta', linea: 0.6 }); k.prisma(5, 0.13, 0.13, 0.14, { y: 0.92, t: 'nero', linea: 0.5 }); })); for (let i = 0; i < 3; i++) k.cavo([F[i].x, 0.86, F[i].z], [F[i + 1].x, 0.86, F[i + 1].z], 0.34, 0.07, { t: 'nero', lati: 4 });
        for (const [r, n, t] of [[-2.9, 4.6, 'carta'], [-1.88, 5.32, 'nero'], [-0.86, 5.32, 'carta'], [-1.88, 6.04, 'carta'], [3.6, 3.3, 'nero']]) k.gruppo(qui(r, n), () => k.macchia([[-0.5, 0.36], [0.5, 0.36], [0.5, -0.36], [-0.5, -0.36]], { alta: 0.06, t, luce: t === 'carta' ? 1 : 0 }));
        for (const [r, n] of [[5.4, 0.4], [-3, 3.9], [4.6, 1.8]]) k.gruppo(qui(r, n), () => k.foglio(0.55)); k.bottiglia(0.5, qui(5.3, -1.4)); k.bottiglia(0.46, qui(5.7, -1.1));
      });

      // OFFICINA DEI MAELSTROM — la moto del capo, ritta sulla ruota di dietro
      A.zona(4, () => {
        k.oggetto(qui(6.6, 0.6, { ry: AZ + PI + 0.1 }), () => k.gruppo({ y: 2.35, rz: 0.94 }, () => {
          for (const x of [0, 7.4]) k.gruppo({ x }, () => { k.anello(1.72, 0.62, { t: 'nero', giri: 18, lati: 6 }); k.prisma(14, 1.25, 1.25, 1, { z: -0.5, rx: PI / 2, t: 'carta/tinta' }); k.prisma(6, 0.6, 0.6, 1.9, { z: -0.95, rx: PI / 2, t: 'tinta/scuro' });
            for (let i = 0; i < 15; i++) k.gruppo({ rz: i / 15 * 2 * PI }, () => k.box(0.42, 0.16, 1, { y: 2.24, z: 0, t: 'nero/scuro', linea: 0.5 })); });
          for (const l of [-0.75, 0.75]) { k.arto([[7.4, 0, l], [6.6, 1.9, l], [5.9, 3.6, l]], [0.18, 0.24, 0.24], { t: 'tinta/scuro' }); k.arto([[0, 0, l], [1.6, 0.6, l], [3.2, 0.6, l]], [0.18, 0.34, 0.4], { t: 'tinta/scuro' }); }
          k.sagoma([[-2.2, 4.7], [0.2, 3.4], [2.1, 3.2], [3.1, 4.5], [4.6, 4.9], [5.7, 4.7], [6.7, 3.9], [8.4, 2.7], [7.2, 2.4], [6, 2.2], [5.4, 0.2], [3.7, -1.1], [2, -0.8], [2.5, 1.2], [1.5, 2.2], [-0.2, 2.8]], 1.5, { t: 'carta/tinta' });
          k.sagoma([[0.2, 3.45], [2.1, 3.25], [2.9, 4.2], [2.3, 4.1], [1.7, 3.7], [0.4, 3.95]], 1.3, { t: 'nero', m: 'stoffa' }); k.sagoma([[4.9, 4.8], [6.2, 6.4], [7.4, 3.6], [6.6, 4]], 1, { t: 'tinta/nero', m: 'vetro' }); k.sagoma([[2.6, 0.8], [5, 1], [4.6, 0.2], [3.6, -0.6], [2.5, -0.4]], 1.7, { t: 'nero' }); k.sagoma([[2.9, 2.4], [6.4, 3.1], [5.2, 2.1], [3.2, 1.7]], 1.62, { t: 'tinta/scuro', linea: 0 });
          k.box(0.7, 0.5, 1.7, { x: 7.3, y: 2.75, t: 'carta', luce: 1 }); k.arto([[4.9, 5.7, -2.1], [5.5, 5.2, 0], [4.9, 5.7, 2.1]], 0.24, { t: 'nero' });
          for (const s of [-1, 1]) { k.box(0.5, 0.34, 0.12, { x: 5.1, y: 6, z: s * 1.7, t: 'carta/tinta', rz: 0.4 }); k.tubo([[4.95, 5.7, s * 1.5], [5.8, 5.4, s * 1], [6.4, 3.4, s * 0.95], [6.9, 1.2, s * 0.95]], 0.07, { lati: 3, t: 'nero', linea: 0 }); }
          // il fianco che si vede: x è girata (vedi F)
          k.gruppo({ ry: PI }, () => { const F = (l, z1, o) => adosso(k, l.map(([x, y]) => [-x, y]), z1, o), riga = (l, w, z1, o) => neon(k, l.map(([x, y]) => [-x, y]), w, z1, Object.assign({ t: 'nero', luce: 0 }, o));
            riga([[-1.6, 4.25], [0.3, 3.1], [2.3, 2.95], [3.3, 4], [5.2, 4.35]], 0.07, 0.77); riga([[2.75, 1.4], [5.5, 1.75], [6.1, 2.4]], 0.07, 0.77); riga([[6, 2.5], [6.3, 3.6], [5.8, 4.5]], 0.07, 0.77); riga([[-1.9, 4.1], [-1.4, 4.5]], 0.09, 0.77); for (let i = 0; i < 3; i++) riga([[6.3 + i * 0.3, 2.62 + i * 0.03], [6.42 + i * 0.3, 3.1 - i * 0.02]], 0.12, 0.77);
            for (const p of [[[-0.45, 0.84], [0.5, 0.84], [0.5, 1.12], [-0.45, 1.12]], [[-0.26, 0], [0.06, 0], [0.5, 0.86], [0.16, 0.86]]]) adosso(k, p, 0.78, { x: -4.3, y: 3.15, rz: 0.8, t: 'nero' }); F([[-2, 4.62], [-1.6, 4.4], [-1.5, 4.55], [-1.9, 4.75]], 0.78, { t: 'tinta', luce: 1 }); for (const [x, y] of [[0.2, 3.25], [2.7, 3.35], [6.2, 2.75], [2.4, -0.62], [5.1, 0.35]]) k.gruppo({ x: -x, y }, () => bulloni(k, 0, 1, 0.78, 0.1));
            for (let i = 0; i < 4; i++) F([[2.75 + i * 0.05, 0.55 - i * 0.26], [4.75 - i * 0.24, 0.72 - i * 0.28], [4.7 - i * 0.24, 0.6 - i * 0.28], [2.75 + i * 0.05, 0.43 - i * 0.26]], 0.87, { t: 'carta' });                                                        // le alette del motore
            for (const x of [0, 7.4]) k.gruppo({ x: -x }, () => { bulloni(k, 0.92, 8, 0.52, 0.12); bulloni(k, 0.34, 3, 0.97, 0.1); }); });
          k.arto([[3.2, 0.2, -1], [2.3, 0.9, -1.1], [1.7, 1.7, -1.1], [1, 2.2, -1.1]], [0.16, 0.18, 0.18, 0.2], { t: 'chiaro/tinta', lati: 6 }); k.arto([[1.1, 2.15, -1.12], [0.8, 2.35, -1.12], [-1.4, 3.75, -1.12]], [0.24, 0.42, 0.36], { t: 'carta/tinta', lati: 8, m: 'tratti' }); k.arto([[-1.38, 3.74, -1.12], [-1.55, 3.85, -1.12]], [0.24, 0.24], { t: 'nero', lati: 8 }); }));
        // il fumo della gomma e la sgommata
        for (const [r, n, y, s] of [[8.7, 1.5, 0, 0.8], [9.6, 0.8, 0.2, 0.62], [8.5, 0.5, 0.9, 0.55], [9.9, 1.9, 0, 0.45]]) k.oggetto(qui(r, n, { y, vento: 0.6 }), () => k.tornito([[s * 0.7, 0], [s * 1.05, s * 0.55], [s * 0.72, s * 1.2], [0, s * 1.5]], 7, { t: 'carta/chiaro' }));
        const g = (d) => { const l = []; for (let i = 0; i <= 12; i++) { const e = i / 12, q = qui(6.6 + d - e * 9 + e * e * 3, 0.8 + Math.sin(e * 3.3) * 6.6 + d * 0.5); l.push([q.x, q.z]); } k.nastro(l, 0.62, { t: 'nero', m: 'tratti' }); }; g(0); g(1.3);   // la sgommata
        // la saracinesca col nome del mestiere, le gomme, la cassettiera
        k.oggetto(qui(1.7, -3.8, { ry: AZ + 0.1 }), () => { k.box(4, 2.5, 0.7, { t: 'nero' }); quadro(k, -1.6, 0.1, 1.6, 1.75, 0.37, { t: 'carta/tinta', m: 'tratti' }); quadro(k, -1.6, 0.1, 1.6, 0.24, 0.38, { t: 'nero' }); k.box(4.3, 0.95, 0.9, { y: 2.1, t: 'nero', m: 'lamiera' }); led(k, 'PEZZI', 0.14, { y: 2.23, z: 0.47 }); });
        k.oggetto(qui(10.4, 5), () => { for (let i = 0; i < 3; i++) k.gruppo({ y: 0.26 + i * 0.5, x: i === 1 ? 0.12 : 0, rx: PI / 2 }, () => k.anello(0.72, 0.27, { giri: 12, lati: 5, t: 'nero/scuro' })); }); k.oggetto(qui(11.2, 6.9, { ry: AZ + 1.2 }), () => k.gruppo({ y: 0.95, rx: -0.24 }, () => k.anello(0.7, 0.26, { giri: 12, lati: 5, t: 'nero/scuro' })));
        k.oggetto(qui(9, 7.3, { ry: AZ - 0.4 }), () => { k.box(2, 1.15, 1, { y: 0.16, t: 'carta/tinta' }); for (let i = 0; i < 3; i++) { quadro(k, -0.9, 0.24 + i * 0.36, 0.9, 0.52 + i * 0.36, 0.52, { t: 'nero' }); quadro(k, -0.3, 0.38 + i * 0.36, 0.3, 0.44 + i * 0.36, 0.54, { t: 'carta' }); } k.box(2.1, 0.12, 1.1, { y: 1.3, t: 'nero' }); for (const x of [-0.8, 0.8]) k.box(0.2, 0.18, 0.9, { x, t: 'nero', linea: 0 }); });
        // davanti: la chiave da gigante coi suoi dadi, la fossa accesa, l'olio
        k.oggetto(qui(-1.6, 9.6, { ry: AZ + 0.42 }), () => { const E = [[-2.6, -0.32], [-2.2, -0.75], [-1.5, -0.66], [-1.15, -0.26], [1.4, -0.22], [1.75, -0.68], [2.4, -0.82], [2.95, -0.55], [2.3, -0.24], [2.3, 0.24], [2.95, 0.55], [2.4, 0.82], [1.75, 0.68], [1.4, 0.22], [-1.15, 0.26], [-1.5, 0.66], [-2.2, 0.75], [-2.6, 0.32]]; k.estrudi(E, 0.3, { y: 0.03, t: 'carta/tinta' }); k.macchia([[-0.8, 0.1], [1.1, 0.08], [1.1, -0.08], [-0.8, -0.1]], { alta: 0.34, t: 'nero' }); k.gruppo({ x: -1.9 }, () => k.prisma(6, 0.36, 0.36, 0.02, { y: 0.33, t: 'nero', linea: 0 })); });
        for (const [r, n, s] of [[1.9, 8.4, 0.42], [2.8, 9.3, 0.3], [-3.2, 7.3, 0.34]]) k.oggetto(qui(r, n), () => { k.prisma(6, s, s, s * 0.8, { t: 'carta/tinta', fase: s * 3 }); k.prisma(8, s * 0.5, s * 0.5, 0.02, { y: s * 0.8, t: 'nero', linea: 0 }); });
        k.gruppo(qui(5.2, 11.6, { ry: AZ + 0.2 }), () => { const R = (a, b, c, d, y, o) => k.macchia([[a, d], [c, d], [c, b], [a, b]], Object.assign({ alta: y }, o)); R(-2.5, -1.2, 2.5, 1.2, 0.05, { t: 'carta' }); R(-2.25, -0.95, 2.25, 0.95, 0.065, { t: 'nero' }); for (let i = 0; i < 5; i++) R(-2.05 + i * 0.5, -0.95, -1.95 + i * 0.5, 0.95, 0.08, { t: 'scuro' }); R(0.7, -0.8, 2, -0.66, 0.08, { t: 'carta', luce: 1 }); R(0.7, 0.66, 2, 0.8, 0.08, { t: 'carta', luce: 1 }); for (let i = 0; i < 10; i++) k.macchia([[-2.4 + i * 0.5, 1.2], [-2.15 + i * 0.5, 1.2], [-1.98 + i * 0.5, 0.95], [-2.23 + i * 0.5, 0.95]], { alta: 0.075, t: 'nero' }); });
        for (const [r, n, s] of [[-3.6, 4.4, 0.7], [-2.5, 5, 0.28], [2.6, 5.2, 0.34], [0.2, 12.9, 0.8], [1.3, 12.2, 0.3]]) k.gruppo(qui(r, n), () => { k.chiazza(s, { t: 'nero', alta: 0.055, lunga: 1.3 }); if (s > 0.5) k.macchia([[-s * 0.6, -s * 0.05], [s * 0.2, -s * 0.4], [s * 0.4, -s * 0.28], [-s * 0.3, s * 0.12]], { alta: 0.065, t: 'chiaro' }); });
      });

      // NODO DATI — un cubo nero sospeso con l'angolo portato via: dentro è tutta luce. ci gira un nucleo (vedi vivo)
      A.zona(5, () => { k.oggetto(qui(-5, 0.4, { ry: AZ - 0.785 }), () => { const L = 5.6, h = L / 2, t = 'scuro/nero', b = { t: 'carta', linea: 0.6, luce: 1, m: 'liscia' }; k.prisma(4, 2.6, 2.4, 0.22, { t: 'carta/tinta', fase: 0.785, m: 'lamiera' }); k.prisma(4, 1.5, 0.3, 1.5, { t: 'tinta/nero', fase: 0.785 });
          k.gruppo({ y: 1.6 }, () => { k.gruppo({ m: 'lamiera' }, () => { k.box(L, h, L, { t }); k.box(L, h, h, { y: h, z: -h / 2, t }); k.box(h, h, h, { x: -h / 2, y: h, z: h / 2, t }); }); k.box(h, 0.12, h, Object.assign({ x: h / 2, y: h, z: h / 2 }, b)); k.box(h, h, 0.12, Object.assign({ x: h / 2, y: h, z: 0.06 }, b)); k.box(0.12, h, h, Object.assign({ x: 0.06, y: h, z: h / 2 }, b));
            for (let i = 0; i < 4; i++) { k.box(0.16, h * (0.3 + 0.16 * (i % 3)), 0.06, { x: -2.2 + i * 1.35, y: 0, z: h, t: 'tinta', linea: 0, luce: 1 }); k.box(0.06, h * (0.62 - 0.16 * (i % 3)), 0.16, { x: h, y: 0, z: -2.2 + i * 1.35, t: 'tinta', linea: 0, luce: 1 }); }
            // sulle due facce: lo sportello, le feritoie, le spie; il bordo del taglio è vivo, in cima le alette di raffreddamento
            { neon(k, [[-2.65, 0.15], [-2.65, 5.45], [-0.15, 5.45]], 0.09, 2.83, { t: 'tinta', luce: 0 }); k.gruppo({ x: -1.4, y: 3.15, z: 2.8 }, () => { k.placca(1.9, 1.75, 0.1, { t: 'nero', linea: 0.8, m: 'liscia' }); for (let i = 0; i < 5; i++) quadro(k, -0.75, 0.25 + i * 0.28, 0.2, 0.37 + i * 0.28, 0.11, { t: 'tinta' }); for (let i = 0; i < 6; i++) quadro(k, 0.42 + (i % 2) * 0.24, 0.3 + Math.floor(i / 2) * 0.4, 0.56 + (i % 2) * 0.24, 0.48 + Math.floor(i / 2) * 0.4, 0.11, i % 4 === 1 ? { t: 'tinta', luce: 1 } : ACCESO); }); }
            led(k, 'DATI', 0.17, { x: 1.35, y: 1.83, z: 2.83 }); neon(k, [[0, 2.8], [2.8, 2.8]], 0.12, 2.83); k.gruppo({ ry: PI / 2 }, () => { neon(k, [[-2.8, 2.8], [0, 2.8], [0, 5.6]], 0.12, 2.83); quadro(k, 0.35, 3.3, 2.5, 5.1, 2.82, { t: 'nero' }); for (let i = 0; i < 6; i++) quadro(k, 0.5, 3.45 + i * 0.27, 2.35, 3.56 + i * 0.27, 2.84, { t: i % 3 ? 'scuro' : 'tinta', luce: i % 3 ? 0 : 1 }); });
            for (let i = 0; i < 6; i++) k.box(0.16, 0.6, 2, { x: -2.3 + i * 0.4, y: L, z: -1.5, t: 'nero/scuro', linea: 0.6 }); k.box(1.3, 0.5, 1.3, { x: 1.6, y: L, z: -1.6, t: 'nero', m: 'lamiera' }); antenna(k, 2.4, { x: 1.6, y: L + 0.5, z: -1.6 }); });
          for (const [x, zz] of [[2.95, 0.8], [2.85, 2.28], [2.55, 3.45]]) k.tubo([[x * 0.45, 1.75, zz * 0.45], [x * 0.6, 0.8, zz * 0.6], [x * 0.78, 0.18, zz * 0.78], [x, 0.08, zz]], 0.15, { lati: 4, t: 'nero', linea: 0.5 }); });
        // le tre piste corrono dal cubo fino al chip, con le loro piazzole
        const g = (l, w) => { k.nastro(terra(l), w, { t: 'nero' }); const [a, b] = l[l.length - 1]; if (w > 0.3) return; k.gruppo(qui(a, b), () => k.corona(0.16, 0.36, 0, 6.2832, { t: 'nero', alta: 0.06 })); }; g([[-3.5, 3], [-1, 5.5], [5.4, 5.5], [6, 6.4]], 0.34); g([[-4.6, 4], [-2, 6.8], [4.5, 6.8]], 0.34); g([[-5.6, 4.6], [-3.4, 7.2], [2.4, 7.2], [3.4, 8.2], [4.5, 8.2]], 0.34); g([[-0.6, 9.4], [1.2, 8.8], [4.4, 9.4]], 0.16); g([[8.2, 8.4], [9.4, 9.4], [9.4, 11]], 0.16); g([[6.2, 9.8], [6.2, 11], [3.6, 10.7]], 0.16);
        k.oggetto(qui(6.1, 8, { ry: AZ }), () => { for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { k.box(0.24, 0.14, 0.42, { x: -1.25 + i * 0.5, z: s * 1.65, t: 'tinta/nero', linea: 0.5 }); k.box(0.42, 0.14, 0.24, { x: s * 1.75, z: -1.25 + i * 0.5, t: 'tinta/nero', linea: 0.5 }); } k.box(3.3, 0.36, 3.1, { y: 0.02, t: 'nero/scuro' }); k.gruppo({ y: 0.4 }, () => { led(k, 'ICE', 0.2, { rx: -PI / 2, z: 0.5, y: -1 }); }); k.macchia([[1.05, -1], [1.35, -1], [1.35, -1.3], [1.05, -1.3]], { alta: 0.4, t: 'tinta', luce: 1 }); });
        for (const [r, n, h] of [[8.3, 4.9, 0.5], [7.5, 5.6, 0.36], [-6.2, 5.4, 0.42], [-5.2, 6.1, 0.3]]) k.oggetto(qui(r, n), () => { k.prisma(8, 0.36, 0.36, h, { t: 'tinta/scuro', linea: 0.8 }); k.macchia([[-0.2, 0.05], [0.2, 0.05], [0.2, -0.05], [-0.2, -0.05]], { alta: h + 0.01, t: 'carta' }); });
        // l'armadio dei server e le due torrette che fanno la guardia
        for (const [r, n, h] of [[-2.6, -3.1, 2.7], [-1.2, -3.6, 2.4], [0.2, -4.1, 2.7]]) k.oggetto(qui(r, n, { ry: AZ - 0.1 }), () => { k.box(1.25, h, 1.1, { t: 'nero/scuro' }); for (let i = 0; i < 6; i++) { quadro(k, -0.5, 0.25 + i * 0.38, 0.5, 0.52 + i * 0.38, 0.56, { t: i % 3 === 1 ? 'tinta' : 'scuro' }); quadro(k, 0.16 + (i % 2) * 0.12, 0.34 + i * 0.38, 0.4, 0.43 + i * 0.38, 0.58, ACCESO); } });
        for (const [r, n, g2] of [[-7.6, 3.6, -0.3], [8.2, 1.9, 0.2]]) k.oggetto(qui(r, n, { ry: AZ + g2 }), () => { for (let i = 0; i < 3; i++) k.gruppo({ ry: i * 2.094 }, () => k.tubo([[0, 0.8, 0], [0, 0, 0.62]], 0.08, { lati: 3, t: 'nero', linea: 0.5 })); k.gruppo({ y: 1, rx: 0.12 }, () => { k.box(0.72, 0.5, 0.9, { y: -0.2, t: 'tinta/nero' }); for (const x of [-0.18, 0.18]) k.box(0.13, 0.13, 0.8, { x, y: 0, z: 0.75, t: 'nero', linea: 0.6 }); k.prisma(6, 0.13, 0.13, 0.14, { y: 0.3, t: 'carta', luce: 1 }); }); });
      });

      // PIAZZA DELLA TORRE — un ago di vetro che si china verso il dito dell'ologramma
      A.zona(6, () => { k.oggetto(qui(-2.6, -2.6), () => { k.prisma(6, 2.7, 2.6, 0.3, { t: 'nero/scuro', m: 'lamiera' }); k.prisma(6, 2.2, 1.7, 0.9, { y: 0.2, t: 'carta/tinta', m: 'lamiera' });
          k.gruppo({ rz: -0.33, y: 0.6 }, () => { k.prisma(4, 1.4, 0.02, 14, { t: 'chiaro/tinta', fase: 0.4, luce: 0.7, m: 'vetro' }); const E = (y) => 1.4 * (1 - y / 14) + 0.1; for (const y of [1.6, 4.4, 9.6]) k.prisma(4, E(y), E(y + 0.22), 0.22, { y, fase: 0.4, t: 'nero', linea: 0.6 });
            // un piano sfondato: da lì sono scesi quelli del colpo
            for (const f of [-0.385, 1.185]) k.gruppo({ ry: f }, () => k.gruppo({ z: 1.0, rx: -0.0706 }, () => { for (let i = 0; i < 9; i++) { const y = 2.2 + i * 1.02, w = 0.99 * (1 - y / 14); if (i === 2 || (f < 0 && i === 1)) continue; quadro(k, -w * 0.78, y, w * 0.78, y + 0.07, 0.02, { t: 'tinta' }); if (i % 2) quadro(k, -w * 0.5, y + 0.2, -w * 0.05, y + 0.7, 0.02, ACCESO); else quadro(k, w * 0.12, y + 0.2, w * 0.55, y + 0.7, 0.02, { t: 'nero' }); } if (f < 0) adosso(k, [[-0.5, 3.4], [-0.1, 3.05], [0.2, 3.3], [0.56, 3.2], [0.4, 3.7], [0.52, 4.1], [0.1, 4], [-0.2, 4.3], [-0.3, 3.8]], 0.03, { t: 'nero' }); })); });
          k.tubo([[0.72, 4.05, 1.0], [0.62, 2.6, 1.35], [0.7, 1.1, 1.9], [0.5, 0.36, 2.2]], 0.07, { lati: 4, t: 'nero', linea: 0.4 });
          for (let i = 0; i < 3; i++) k.gruppo({ ry: (i - 1) * 1.0472 }, () => { quadro(k, -0.5, 0.36, 0.5, 0.95, 1.86, i === 1 ? ACCESO : { t: 'nero' }); }); k.box(1.4, 0.16, 0.5, { y: 0.28, z: 2.1, t: 'carta/tinta', linea: 0.7 }); });
        // le transenne della polizia, le schegge di vetro, un drone abbattuto, il semaforo
        for (const [r, n, g] of [[-6.2, -0.1, 0.35], [-4.6, -0.4, -0.1]]) k.oggetto(qui(r, n, { ry: AZ + g }), () => { for (const x of [-0.6, 0.6]) k.box(0.1, 0.9, 0.4, { x, t: 'nero', linea: 0.5 }); k.box(1.6, 0.36, 0.12, { y: 0.56, t: 'nero' }); cantiere(k, -0.78, 0.6, 1.56, 0.28, 0.07, 5); k.prisma(5, 0.1, 0.08, 0.16, { x: 0.6, y: 0.92, t: 'chiaro/tinta', luce: 1 }); });
        for (const [r, n, s] of [[-1.1, 0.3, 0.26], [-0.4, -0.7, 0.2], [0.4, -0.3, 0.16], [-1.8, 0.5, 0.18]]) k.gruppo(qui(r, n, { ry: r * 3 }), () => k.macchia([[-s, s * 0.6], [s, s * 0.2], [s * 0.1, -s]], { alta: 0.07, t: 'carta' }));
        drone(k, 0.8, qui(4.5, -2, { y: 0.1, rz: 0.4, ry: AZ + 0.6 })); k.oggetto(qui(1.5, -3.7), () => { k.prisma(6, 0.35, 0.28, 0.2, { t: 'carta/tinta' }); k.box(0.16, 3, 0.16, { t: 'nero' }); k.box(0.62, 1.7, 0.4, { y: 2.8, t: 'nero' }); for (let i = 0; i < 3; i++) k.segno(Array.from({ length: 8 }, (_, j) => [Math.sin(j * 0.785) * 0.19, 3.07 + i * 0.54 + Math.cos(j * 0.785) * 0.19]), { z: 0.21, t: i === 2 ? 'carta' : 'tinta', luce: 1 }); });
        k.gruppo(qui(5.4, 1.9), () => k.tombino(0.6)); pozza(0.8, -5.6, 3.4);
      });

      // LA CITTÀ DIETRO — grattacieli neri che salgono dal vuoto: il buio su cui l'ologramma si accende.
      // Sono quinte: hanno solo la facciata, così chi guarda da dietro ci vede attraverso
      for (const [r, n, w, h, f] of [[-12, -52, 17, 36, 0], [3, -56, 17, 27, 0], [15, -50, 14, 19, 0], [28, -58, 9, 23, 3], [-34, -60, 9, 4, 3]]) k.gruppo(qui(r, n, { rz: -0.2, zona: 9, rit: 0.3, libero: 1 }), () => { k.st.perno = [0, -60, 0]; const q = (x0, y0, x1, y1, y2, z, t, luce) => k.facce([[[x0, y0, z], [x1, y0, z], [x1, y2, z], [x0, y1, z]]], { t, luce, linea: 0 });
        q(-w / 2, -130, w / 2, h, h + 5, 0, 'nero/nero', 0); for (let i = 0; i < f * 7; i++) { const x = w / 2 - 2 - (i % f) * 1.6, y = h - 2.4 - Math.floor(i / f) * 2.1; q(x, y, x + 0.9, y + 1.1, y + 1.1, 0.1, (i * 7) % 5 < 2 ? 'tinta' : 'carta', 1); }
        if (f) { k.facce([[[-w / 2, h - 0.35, 0.1], [w / 2, h + 4.65, 0.1], [w / 2, h + 5, 0.1], [-w / 2, h, 0.1]]], { t: 'chiaro/tinta', luce: 1, linea: 0 }); k.gruppo({ x: -w / 2 + 1.8, y: h + 1, linea: 0 }, () => { k.box(0.22, 6, 0.1, { t: 'nero/nero' }); k.box(0.5, 0.5, 0.1, { y: 6, t: 'chiaro', luce: 1 }); }); } });

      // il dirigibile che recita lo stesso slogan per tutta la notte, fermo davanti al disco
      k.gruppo(qui(-46, -56, { y: 9, rz: -0.1, s: 0.78, zona: 9, rit: 0.5, libero: 1 }), () => { k.st.perno = [0, 9, 0]; k.gruppo({ rz: -PI / 2, y: 0 }, () => k.tornito([[0, -9], [1.5, -8], [2.6, -5], [3, -1], [2.5, 3.4], [1.2, 7], [0.4, 8.4], [0, 8.6]], 8, { t: 'nero/scuro' })); for (const [g, l] of [[0, 1], [PI, -1]]) k.sagoma([[6, l * 1], [9.4, l * 3.6], [10.2, l * 3.4], [9, l * 0.4]], 0.4, { t: 'nero' }); k.box(5, 1.1, 1.6, { x: -1.6, y: -4, t: 'nero' }); quadro(k, -3.8, -3.5, 0.6, -3.15, 0.82, ACCESO); k.box(9.6, 2.7, 0.4, { x: -1.4, y: -1.35, z: 3, t: 'nero' }); led(k, 'SORRIDI', 0.33, { x: -1.4, y: -0.82, z: 3.24 }); });

      // L'OLOGRAMMA — quello che sta fermo: collo, spalle, il busto che si stringe fino al proiettore
      k.gruppo({ x: X0, z: Z0, ry: AZ, s: S, rit: 0.5, m: 'liscia' }, () => { k.st.perno = [X0, -30, Z0];
        const BUSTO = [[-26, 1.4, 1.4, 0], [-20, 6, 4, 0], [-12, 10.5, 5.6, 0], [-6, 13.2, 5.6, 0], [-3, 13.8, 5, 0], [-1.4, 12.6, 4.4, 0], [-0.2, 9, 3.8, -0.2], [1, 5, 3.2, -0.2], [2.4, 2.9, 2.8, 0], [6.4, 2.6, 2.7, 0.4], [8, 2.5, 2.6, 0.5]];
        for (let i = -42; i * PASSO < 7.6; i++) { const y = i * PASSO, [w, d, cz] = chiave(BUSTO, y), p = []; for (let a = 0; a < 16; a++) { const g = a / 16 * 6.2832; p.push([Math.sin(g) * w, Math.cos(g) * d + cz]); } const spalle = y < 2.6, collare = i === 5 || i === 6; fetta(k, p, y, PASSO * PIENO, collare ? 'tinta/scuro' : spalle ? 'nero' : PELLE, { luce: spalle ? 0 : 0.55, sopra: spalle ? 'carta/tinta' : VUOTO });
          // disturbi: accanto a ogni fetta qualche tratto scappato di lato
          const c = Math.abs(Math.sin(i * 12.9)), u = Math.abs(Math.sin(i * 7.7)); if (i > -20 && i < 1 && c > 0.35) { const s = i % 2 ? 1 : -1, x = s * (w + 0.7 + u * 1.6), l = 0.5 + c * 1.6; quadro(k, x - l / 2, y, x + l / 2, y + 0.4, cz, { t: i % 3 ? 'carta/chiaro' : 'tinta', luce: 1, libero: 1 }); if (c > 0.7) quadro(k, x + s * (l + 0.5) - 0.25, y, x + s * (l + 0.5) + 0.25, y + 0.4, cz, { t: 'tinta', luce: 1, libero: 1 }); } }
        // l'altro braccio pende lungo il fianco e il segnale lo perde: dal gomito in giù le fette sono sempre più rade e sottili
        let prossima = 99; affetta([[[-5, -1.6, 0, 2.6], [-12.6, -4.4, 0.3, 3.4], [-16, -10.6, 0.8, 2.7], [-17.2, -16, 1.6, 2.3], [-16.2, -22, 4.4, 2.1], [-14.6, -29, 8.4, 1.2]]], {}).sort((a, b) => b.y - a.y).forEach((f) => { if (f.y > prossima) return; const v = clamp((-13 - f.y) / 15, 0, 1), manica = f.y > -6.5, orlo = f.y < -5.4 && manica; prossima = f.y - PASSO * (0.9 + Math.floor(v * 3.4));
          fetta(k, f.p, f.y + PASSO * PIENO * v * 0.3, PASSO * PIENO * (1 - v * 0.6), orlo ? 'tinta/scuro' : manica ? 'nero' : v > 0.75 ? 'tinta/scuro' : PELLE, { luce: manica ? 0 : 0.4, sopra: manica && !orlo ? 'carta/tinta' : VUOTO, libero: v > 0 }); });
        // il proiettore: un anello nero attorno al busto, con le lampade accese
        k.gruppo({ y: -3, sy: 0.6 }, () => k.anello(22.5, 1.2, { rx: PI / 2, t: 'tinta/scuro', giri: 30, lati: 4, m: 'lamiera' })); for (let i = 0; i < 30; i++) if (i % 5) k.gruppo({ y: -2.2, ry: i / 30 * 6.2832 }, () => k.box(2.6, 0.12, 0.5, { z: 22.5, t: 'carta', linea: 0, luce: 1 })); else k.gruppo({ y: -3.1, ry: i / 30 * 6.2832, z: 0 }, () => { k.gruppo({ z: 22.5 }, () => { k.prisma(8, 1.7, 1.4, 1.5, { t: 'nero/scuro', m: 'lamiera' }); k.prisma(8, 1, 1.15, 0.3, { y: 1.5, t: 'carta/chiaro', luce: 1 }); }); k.tubo([[0, -0.2, 22.3], [0, -13, 15.5], [0, -25.2, 2.4]], [0.5, 0.42, 0.6], { t: 'nero/scuro', lati: 4 }); });
        k.gruppo({ y: 0.3, m: 'lamiera' }, () => { k.tornito([[0, -33], [1.5, -30.4], [3.6, -28.6], [3.9, -27.4], [2.7, -26.6]], 12, { t: 'nero/scuro' }); k.prisma(12, 2.7, 2.3, 0.3, { y: -26.6, t: 'carta/chiaro', luce: 1, linea: 0.6 }); }); });   // l'occhio da cui sale tutta l'immagine
    },
    vivo(A) {
      // disturbi: tratti di segnale staccati, sulle stesse righe delle fette
      const scarti = (k, da, a, r) => { for (let i = Math.ceil(da / PASSO); i * PASSO < a; i++) { const c = Math.abs(Math.sin(i * 12.9)), l = 0.4 + c * 1.5, y = i * PASSO; if (c < 0.45) continue; const x = -(r + c * 1.8 - (y > 12 ? (y - 12) * 0.9 : 0)); quadro(k, x - l / 2, y - 0.2, x + l / 2, y + 0.2, 0, { t: i % 3 ? 'tinta/tinta' : 'carta/chiaro', luce: 1, libero: 1 }); } };
      const testa = A.mobile(-1, { x: X0 + D * 0.8, y: 7 * S, z: Z0 + C * 0.8, ry: AZ, s: S, ombra: false }, (k) => k.gruppo({ z: -0.8 }, () => fascia(k, -3, 5)));
      const occhi = A.mobile(-1, { dove: testa, ombra: false }, (k) => k.gruppo({ z: -0.8 }, () => { fascia(k, 5, 10.2);
        for (const s of [-1, 1]) k.gruppo({ x: s * 2.75, y: 7.9, z: 4.75, ry: s * 0.42, rz: s * 0.16 }, () => { k.sagoma([[-1.7 * s, -0.5], [0, -0.75], [1.9 * s, 0.1], [2.3 * s, 0.9], [0, 0.75], [-1.6 * s, 0.1]], 0.9, { t: 'nero' }); k.box(2.3, 0.52, 0.2, { x: s * 0.1, y: -0.3, z: 0.5, t: 'carta', linea: 0, luce: 1 }); quadro(k, 0.32, -0.3, 0.86, 0.22, 0.62, { t: 'tinta/tinta' }); quadro(k, 0.48, -0.3, 0.7, 0.22, 0.63, { t: 'nero' }); });
        scarti(k, 5, 10, 9.6); }));
      const cima = A.mobile(-1, { dove: testa, ombra: false }, (k) => k.gruppo({ z: -0.8 }, () => { fascia(k, 10.2, 17); scarti(k, 10.6, 16, 8.4); }));
      // il braccio parte dalla spalla destra dello schermo, passa alto sopra la città e lascia cadere la mano
      // dentro la mano: u da un lato all'altro, d verso le dita, n verso il dorso; il polso è P, la punta dell'indice sfiora la torre
      const V = M.T.Vector3, H = 1.18, d = new V(-0.5, -0.8, 0.34).normalize(), n = new V(0.1, 0.3, 0.95), u = new V().crossVectors(d, n).normalize(); n.crossVectors(u, d).normalize(); if (u.x < 0) u.negate();
      const punta = [-1.1, 15.5, 24.2], P = [0, 1, 2].map((i) => punta[i] - d.toArray()[i] * 12.4 * H), q = ([a, b, c, r]) => [P[0] + (u.x * a + d.x * b + n.x * c) * H, P[1] + (u.y * a + d.y * b + n.y * c) * H, P[2] + (u.z * a + d.z * b + n.z * c) * H, r * H];
      const dita = [[[-2.2, 4.2, 0.5, 0.8], [-2.6, 7.4, 1.1, 0.7], [-1.8, 10, 0.7, 0.58], [0, 12.1, 0, 0.34]], [[-0.65, 4.7, 0.7, 0.82], [-0.5, 8, 1.1, 0.7], [0, 10, -0.2, 0.58], [0.3, 10.6, -2, 0.38]], [[0.95, 4.5, 0.6, 0.78], [1.7, 7.6, 0.8, 0.67], [2.2, 9.2, -0.5, 0.56], [2.3, 9.4, -2.2, 0.36]], [[2.4, 3.9, 0.3, 0.7], [4, 6.2, 0.4, 0.58], [5.1, 7.6, -0.1, 0.48], [6, 8.6, -0.9, 0.3]], [[-1.9, 2.3, -0.2, 1.05], [-3.7, 3.9, -0.4, 0.84], [-4.7, 5.9, -0.7, 0.68], [-4.6, 7.8, -1, 0.4]]].map((f) => f.map(q));
      const fette = affetta([[[-7, 0.6, 0, 2.6], [0.4, -0.4, 0.4, 3.7], [8.5, 6.6, 3.9, 2.7], [16.4, 12.8, 7.6, 2.3], [17.2, 14.8, 8.8, 2.2], [14.8, 20, 12.6, 2.5], [9.6, 26, 16.8, 1.8], P.concat(1.45)],
        [[0, 0, 0, 1.25], [-1.1, 2.4, 0.1, 1.15], [-2.15, 4, 0.5, 0.85]].map(q), [[0, 0, 0, 1.25], [-0.4, 2.6, 0.2, 1.1], [-0.65, 4.4, 0.7, 0.9]].map(q), [[0, 0, 0, 1.25], [0.5, 2.6, 0.2, 1.1], [0.95, 4.2, 0.6, 0.86]].map(q), [[0, 0, 0, 1.25], [1.3, 2.3, 0, 1.05], [2.35, 3.7, 0.3, 0.78]].map(q), [[0, 0.4, 0, 1.2], [-1.9, 2.3, -0.2, 1.05]].map(q), ...dita], { sfasa: 2.6, fuso: [0.9, 0.7, 0.5, 0.5, 0.5, 0.5] });
      const SP = [12.4, -2.6, 0], braccio = A.mobile(-1, { x: X0 + S * (SP[0] * C + SP[2] * D), y: SP[1] * S, z: Z0 + S * (SP[2] * C - SP[0] * D), ry: AZ, s: S, ombra: false }, (k) => braccia(k, false));
      const strappo = A.mobile(-1, { dove: braccio, ombra: false }, (k) => braccia(k, true));
      function braccia(k, solo) {
        fette.forEach((f) => { const st = f.x > 9 && f.y > 17.6 && f.y < 20; if (st !== solo || (f.y > 27.4 && f.d < 2)) return; const manica = f.x < 8 && f.z < 8 && f.y < 4.2, orlo = manica && f.y > 3.5, nocca = f.d < 3 && dita.some((d) => [1, 2].some((i) => Math.abs(f.y + 0.24 - d[i][1]) < PASSO / 2 && Math.hypot(f.x - d[i][0], f.z - d[i][2]) < 1.4));
          fetta(k, f.p, f.y, PASSO * PIENO, solo || orlo || nocca ? 'tinta/scuro' : manica ? 'nero' : PELLE, { luce: manica ? 0 : 0.4, sopra: manica && !orlo ? 'carta/tinta' : VUOTO }); });
        if (solo) return;
        for (const f of dita) { const e = f[f.length - 2], b = f[f.length - 1], U = (s, su) => [0, 1, 2].map((j) => lerp(e[j], b[j], s) + n.toArray()[j] * su); k.arto([U(0.45, 0.62), U(0.85, 0.56), U(1.3, 0.2)], [[0.42, 0.12], [0.42, 0.12], [0.1, 0.05]], { t: 'tinta/scuro', su: n.toArray(), lati: 6 }); }
        for (const [r, a0, a1] of [[1.2, 0.3, 2.6], [1.2, 3.3, 5.7], [2.2, 1.2, 3.9], [2.2, 4.6, 6.6]]) k.corona(r, r + 0.26, a0, a1, { x: punta[0], y: punta[1] - 0.6, z: punta[2], t: 'carta/carta', luce: 1, libero: 1 }); }   // l'onda dove il dito tocca
      const cono = A.mobile(3, Object.assign(qui(-2.4, -2.6, { ry: AZ + 0.3 }), { y: 4.5 }), (k) => k.gruppo({ z: 2.5, rx: Math.PI / 2 }, () => { k.prisma(20, 2.45, 2.2, 0.16, { t: 'nero/scuro' }); k.prisma(20, 2.2, 1.2, 0.5, { t: 'tinta/scuro' }); k.prisma(20, 1.72, 1.6, 0.05, { y: 0.27, t: 'nero', linea: 0 }); k.prisma(12, 1.15, 0.5, 1, { y: 0.4, t: 'carta/chiaro', luce: 1 }); }));
      const nucleo = A.mobile(5, Object.assign(qui(-5, 2.1), { y: 6.2 }), (k) => { k.prisma(4, 0.02, 1.15, 1.3, { y: -1.3, t: 'tinta/scuro', luce: 0.4 }); k.prisma(4, 1.15, 0.02, 1.3, { t: 'tinta/scuro', luce: 0.4 }); k.prisma(4, 1.24, 1.24, 0.1, { y: -0.05, t: 'nero' }); });
      const giro = A.mobile(6, Object.assign(qui(-0.1, -2.6), { y: 7.4 }), (k) => { const p = (i, r, y) => [Math.sin(i / 20 * 6.2832) * r, y, Math.cos(i / 20 * 6.2832) * r]; for (let i = 0; i < 18; i++) { k.facce([[p(i, 3.9, -0.8), p(i + 1, 3.9, -0.8), p(i + 1, 3.9, 0.8), p(i, 3.9, 0.8)]], { t: 'carta/chiaro', luce: 1 }); k.facce([[p(i + 1, 3.75, -0.8), p(i, 3.75, -0.8), p(i, 3.75, 0.8), p(i + 1, 3.75, 0.8)]], { t: 'tinta/tinta' }); k.gruppo({ ry: (i + 0.5) / 20 * 6.2832 }, () => { const c = 'ZONA-ROSSA>>>'[i - 1]; if (c) led(k, c, 0.25, { z: 3.88, y: -0.62, t: 'nero', luce: 0 }); quadro(k, -0.62, 0.68, 0.62, 0.8, 3.875, { t: 'tinta' }); quadro(k, -0.62, -0.8, 0.62, -0.68, 3.875, { t: 'tinta' }); }); }
        drone(k, 0.85, { x: -5.4, y: 0.7, z: 3, ry: 0.6 }); });
      const ny = nucleo.position.y;
      const raggio = M.fascio(A.L, { da: [X0, -26, Z0], a: [X0 + 8, 50, Z0], r1: 8, r2: 34, tono: 'tinta', forza: 0, dietro: 9 });
      const salto = (n) => { const q = Math.sin(n * 91.7) * 4375.85; return q - Math.floor(q); };
      return {
        ora(n) { raggio.forza(n * 0.62); },
        aggiorna(dt, t) {
          const q = t % 4.6, s = q < 0.5 ? Math.floor(t * 14) : 0; testa.rotation.set(0.12 + Math.sin(t * 0.4) * 0.03, AZ + 0.1 + Math.sin(t * 0.27) * 0.14, -0.1 + Math.sin(t * 0.33) * 0.03, 'YXZ');
          occhi.position.x = s ? (salto(s) - 0.5) * 3 : 0; cima.position.x = s ? (salto(s + 7) - 0.5) * 6 : 0; strappo.position.x = s ? (salto(s + 3) - 0.5) * 3 : 0; braccio.rotation.set(Math.sin(t * 0.5) * 0.012, AZ, Math.sin(t * 0.37) * 0.012, 'YXZ');
          const b = Math.pow(Math.max(0, Math.sin(t * 6.6)), 4); cono.scale.set(1 + b * 0.05, 1 + b * 0.05, 1 + b * 0.5); nucleo.rotation.y = t * 0.9; nucleo.position.y = ny + Math.sin(t * 1.1) * 0.35; giro.rotation.set(0, AZ + t * 0.5, -0.33, 'ZYX');
        },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
