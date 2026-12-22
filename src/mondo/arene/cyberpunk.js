/* Last One Standing — Night City, Zona Rossa (src/mondo/arene/cyberpunk.js).
 * Il colosso: l'Ologramma. Un busto di donna fatto di fette di luce esce da un proiettore dietro la città e allunga la mano
 * sopra i palazzi, fino a sfiorare la punta della torre. Ogni tanto il segnale salta: le fette scartano e si ricompongono.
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
    k.triangoliDa(v, { t, luce: o.luce, linea: o.linea }); k.triangoliDa(w, { t: o.sopra || VUOTO, luce: 0, linea: 0 });
  }
  // il guscio teso attorno a una manciata di sfere [x, y, z, r], tagliato a fette: arti, palmi, falangi
  function guscio(k, sfere, t, o) {
    o = o || {}; const da = o.da != null ? o.da : -99, a1 = o.a != null ? o.a : 99; const s = o.passo || PASSO, alto = Math.max(...sfere.map((q) => q[1] + q[3])), basso = Math.min(...sfere.map((q) => q[1] - q[3]));
    for (let i = Math.ceil(basso / s); i * s < alto; i++) {
      const y = i * s, P = []; if (y < da || y >= a1) continue; const cerchio = (x, z, r) => { if (r > 0.08) for (let a = 0; a < 8; a++) P.push([x + Math.sin(a * 0.7854 + 0.39) * r, z + Math.cos(a * 0.7854 + 0.39) * r]); };
      for (let a = 0; a < sfere.length; a++) for (let b = a; b < sfere.length; b++) for (let e = a === b ? 1 : 0; e <= (a === b ? 1 : 8); e++) { const p = sfere[a], q = sfere[b], g = a === b ? 0 : e / 8, r = lerp(p[3], q[3], g), dy = y - lerp(p[1], q[1], g); if (Math.abs(dy) < r) cerchio(lerp(p[0], q[0], g), lerp(p[2], q[2], g), Math.sqrt(r * r - dy * dy)); }
      const h = tesa(P); if (h.length > 2 && Math.max(...h.map((q) => Math.hypot(q[0] - h[0][0], q[1] - h[0][1]))) > (o.minimo || 0)) fetta(k, h, y - s * PIENO / 2, s * PIENO, typeof t === 'function' ? t(y) : t, o);
    }
  }
  function tesa(P) { // inviluppo convesso, senza lati minuscoli
    if (P.length < 3) return []; P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const giro = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), meta = (l) => { const h = []; for (const p of l) { while (h.length > 1 && giro(h[h.length - 2], h[h.length - 1], p) <= 1e-6) h.pop(); h.push(p); } h.pop(); return h; };
    const h = meta(P).concat(meta(P.reverse())), m = Math.max(...h.map((p) => Math.hypot(p[0] - h[0][0], p[1] - h[0][1]))) * 0.07; return h.filter((p, i) => { const q = h[(i + 1) % h.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > m; });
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
      capelli(k, y, 'tinta/scuro', { sopra: 'tinta/tinta' }); }
  }

  M.arena('cyberpunk', {
    terra: 'nero', bordo: 'carta/chiaro', fianco: 'nero', fianco2: 'scuro/nero', sentiero: 'carta', ponte: 'carta/tinta', segno: 'carta', bandiere: ['tinta/nero', 'carta/chiaro'], linea: 2.2,
    cielo: { dipinto: null, disegno: 'sbarre', piega: [0.2, 7, 0], disco: [-0.36, 0.16, 0.25] }, sole: [0.78, 0.5, 0.3], luna: [-0.2, 0.55, 0.8],
    pose: { base: { o: [-3, 5.2, -4.4], r: 113, az: AZ, el: 0.42, fov: 30, asp: 1.3 }, bassa: { o: [-3, 6, -4], r: 90, az: 0.46, el: 0.22, fov: 30, asp: 1.3 }, alta: { o: [-6, 5, -8], r: 116, az: AZ, el: 0.95, fov: 30, asp: 1.2 } },
    zone: [
      { alta: 1.6, terra: 'scuro/nero', piazza: [2.4, 2.2, 3] },                                       // mercato di Kabuki
      { alta: 3.4, terra: 'tinta/scuro', segno: 'nero', piazza: [0.6, 3.4, 3] },    // megablocco
      { alta: 2.8, terra: 'carta/chiaro', segno: 'nero', bordo: 'tinta/nero', piazza: [2.4, 2.8, 3] },                         // clinica
      { alta: 1.4, terra: 'tinta/scuro', segno: 'nero', piazza: [1.4, 1.6, 3.1] },                                              // club
      { alta: -0.6, terra: 'tinta/scuro', segno: 'nero', piazza: [-2.2, 1.2, 3.1] },                       // officina
      { alta: -1.6, terra: 'carta/chiaro', segno: 'nero', bordo: 'tinta/nero', piazza: [2.2, 0.4, 3] },  // nodo dati
      { alta: 0.4, terra: 'nero', piazza: [1, 2, 3.1] },                                                 // piazza della torre
    ],
    costruisci(k, A) {
      // MERCATO DI KABUKI — un ombrello di carta grande come un tendone da circo, sopra un banco solo
      A.zona(0, (z) => {
        k.oggetto(qui(3, -3), () => k.gruppo({ rx: 0.42, rz: -0.16 }, () => { k.prisma(6, 0.3, 0.22, 9.6, { t: 'nero' }); const n = 16, R = 5.8, p = (i, r, y) => [Math.sin(i / n * 6.2832) * r, y, Math.cos(i / n * 6.2832) * r];
          for (let i = 0; i < n; i++) { const t = i % 2 ? 'carta/chiaro' : 'tinta/nero'; k.facce([[p(i, R, 7), p(i + 1, R, 7), p(i + 1, 2.2, 9), p(i, 2.2, 9)]], { t }); k.facce([[p(i, 2.2, 9), p(i + 1, 2.2, 9), [0, 9.8, 0]]], { t: 'nero' }); k.facce([[p(i + 1, R, 7), p(i, R, 7), [0, 8.9, 0]]], { t: 'nero' }); } }));
        k.oggetto(qui(6.4, 0.6, { ry: AZ + 0.25 }), () => { k.box(4.2, 1.5, 1.6, { t: 'carta/tinta' }); k.box(4.6, 0.3, 2, { y: 1.5, t: 'tinta/nero' }); k.box(3.6, 0.7, 0.1, { y: 0.4, z: 0.8, t: 'nero', linea: 0, luce: 1 }); });
        z.segni({ n: 22, t: 'tinta', lungo: 1.5, largo: 0.14 });
      });
      // MEGABLOCCO — un monolite col buco in mezzo; le finestre accese gli disegnano un occhio attorno
      A.zona(1, () => k.oggetto(qui(0.4, -2.6), () => { const w = 9.4, h = 11.5, b = 3.4, y0 = 4.4; for (const s of [-1, 1]) k.box((w - b) / 2, h, 4.4, { x: s * (w + b) / 4, t: 'scuro/nero' }); k.box(b, y0, 4.4, { t: 'scuro/nero' }); k.box(b, h - y0 - b, 4.4, { y: y0 + b, t: 'scuro/nero' });
        k.box(b + 0.5, 0.35, 4.6, { y: y0 - 0.35, t: 'tinta/tinta', luce: 1 }); for (let i = 0; i < 13; i++) for (let j = 0; j < 15; j++) { const x = (i - 6) * 0.68, y = 0.7 + j * 0.72, q = Math.abs(x) / 4.6 + Math.abs(y - y0 - b / 2) / 3.7; if (q > 0.84 && q < 1.13) k.box(0.42, 0.42, 0.1, { x, y, z: 2.2, t: 'carta', linea: 0, luce: 1 }); } }));
      // CLINICA — il braccio del chirurgo, alto dieci metri, sopra una poltrona
      A.zona(2, () => {
        k.oggetto(qui(-6.6, -2.4, { s: 0.76 }), () => { const t = 'nero', nodo = (x, y, r) => k.prisma(12, r, r, 1.9, { x, y, z: -0.95, rx: Math.PI / 2, t: 'tinta/scuro' }); k.prisma(8, 2, 1.5, 1.2, { t: 'nero' }); k.arto([[0, 1, 0], [-0.6, 3.6, 0], [-0.2, 6.8, 0]], [[0.9, 0.9], [1.25, 1.1], [0.8, 0.8]], { t, su: [0, 0, 1] }); k.arto([[-0.2, 7.2, 0], [2.4, 8.9, 0], [5, 8.4, 0]], [[0.7, 0.7], [1.05, 0.95], [0.6, 0.6]], { t }); k.arto([[5.2, 8.2, 0], [5.5, 6.2, 0], [5.2, 4.6, 0]], [0.7, 0.8, 0.4], { t, su: [0, 0, 1] }); nodo(-0.2, 7, 1.15); nodo(5.2, 8.4, 0.95);
          k.prisma(6, 0.05, 0.36, 2.2, { x: 5.2, y: 2.6, t: 'tinta/nero' }); for (const s of [-1, 1]) k.arto([[5.2 + s * 0.4, 4.8, 0], [5.2 + s * 1.5, 4, 0.2], [5.2 + s * 0.9, 2.9, 0.4]], [0.3, 0.24, 0.02], { t: 'nero', lati: 4 }); });
        k.oggetto(qui(-2.6, -2.2, { ry: AZ - 0.2, s: 0.85 }), () => { k.prisma(8, 1.1, 0.5, 0.8, { t: 'nero' }); k.sagoma([[-2.4, 1.1], [-0.4, 0.8], [1, 0.8], [2.9, 3], [2.4, 3.4], [0.8, 1.5], [-0.4, 1.4], [-2.3, 1.6]], 1.9, { t: 'tinta/nero' }); });
      });
      // CLUB — la cassa acustica è un tempio: gradini, frontone, e il cono al posto della porta (pulsa: vedi vivo)
      A.zona(3, () => k.oggetto(qui(-2.4, -2.6, { ry: AZ + 0.3 }), () => { k.box(9.4, 0.6, 7, { t: 'carta/chiaro' }); k.box(8.2, 0.6, 6, { y: 0.6, t: 'nero' }); k.box(7, 7.4, 4.4, { y: 1.2, t: 'nero' }); k.box(8.2, 0.6, 5.4, { y: 8.6, t: 'carta/chiaro' }); k.falda(8.6, 5.6, 2.8, { y: 9.2, t: 'carta/scuro' }); k.sagoma([[-3, 9.55], [3, 9.55], [0, 11.45]], 0.2, { z: 2.82, t: 'tinta/nero', luce: 0.8 });
        k.gruppo({ y: 4.5, z: 2.2 }, () => { k.prisma(20, 3.1, 3.1, 0.3, { rx: Math.PI / 2, t: 'carta/chiaro' }); k.prisma(20, 2.55, 2.55, 0.36, { rx: Math.PI / 2, t: 'nero', linea: 0 }); }); }));
      // OFFICINA DEI MAELSTROM — la moto del capo, ritta sulla ruota di dietro
      A.zona(4, (z) => {
        k.oggetto(qui(6.6, 0.6, { ry: AZ + Math.PI + 0.1 }), () => k.gruppo({ y: 2.35, rz: 0.94 }, () => {
          for (const x of [0, 7.4]) k.gruppo({ x }, () => { k.anello(1.72, 0.62, { t: 'nero', giri: 18, lati: 6 }); k.prisma(14, 1.25, 1.25, 1, { z: -0.5, rx: Math.PI / 2, t: 'carta/tinta' }); k.prisma(6, 0.6, 0.6, 1.9, { z: -0.95, rx: Math.PI / 2, t: 'tinta/scuro' }); });
          for (const l of [-0.75, 0.75]) { k.arto([[7.4, 0, l], [6.6, 1.9, l], [5.9, 3.6, l]], [0.18, 0.24, 0.24], { t: 'tinta/scuro' }); k.arto([[0, 0, l], [1.6, 0.6, l], [3.2, 0.6, l]], [0.18, 0.34, 0.4], { t: 'tinta/scuro' }); }
          k.sagoma([[-2.2, 4.7], [0.2, 3.4], [2.1, 3.2], [3.1, 4.5], [4.6, 4.9], [5.7, 4.7], [6.7, 3.9], [8.4, 2.7], [7.2, 2.4], [6, 2.2], [5.4, 0.2], [3.7, -1.1], [2, -0.8], [2.5, 1.2], [1.5, 2.2], [-0.2, 2.8]], 1.5, { t: 'carta/tinta' });
          k.sagoma([[0.2, 3.45], [2.1, 3.25], [2.9, 4.2], [2.3, 4.1], [1.7, 3.7], [0.4, 3.95]], 1.3, { t: 'nero' }); k.sagoma([[4.9, 4.8], [6.2, 6.4], [7.4, 3.6], [6.6, 4]], 1, { t: 'tinta/nero' }); k.sagoma([[2.6, 0.8], [5, 1], [4.6, 0.2], [3.6, -0.6], [2.5, -0.4]], 1.7, { t: 'nero' }); k.sagoma([[2.9, 2.4], [6.4, 3.1], [5.2, 2.1], [3.2, 1.7]], 1.62, { t: 'tinta/scuro', linea: 0 });
          k.box(0.7, 0.5, 1.7, { x: 7.3, y: 2.75, t: 'carta', luce: 1 }); k.arto([[4.9, 5.7, -2.1], [5.5, 5.2, 0], [4.9, 5.7, 2.1]], 0.24, { t: 'nero' }); }));
        const g = (d) => { const l = []; for (let i = 0; i <= 12; i++) { const e = i / 12, q = qui(6.6 + d - e * 9 + e * e * 3, 0.8 + Math.sin(e * 3.3) * 6.6 + d * 0.5); l.push([q.x, q.z]); } k.nastro(l, 0.62, { t: 'nero' }); }; g(0); g(1.3);   // la sgommata
      });
      // NODO DATI — un cubo nero sospeso con l'angolo portato via: dentro è tutta luce. ci gira un nucleo (vedi vivo)
      A.zona(5, (z) => { k.oggetto(qui(-5, 0.4, { ry: AZ - 0.785 }), () => { const L = 5.6, h = L / 2, t = 'scuro/nero', b = { t: 'carta', linea: 0.6, luce: 1 }; k.prisma(4, 1.5, 0.3, 1.5, { t: 'tinta/nero', fase: 0.785 });
        k.gruppo({ y: 1.6 }, () => { k.box(L, h, L, { t }); k.box(L, h, h, { y: h, z: -h / 2, t }); k.box(h, h, h, { x: -h / 2, y: h, z: h / 2, t }); k.box(h, 0.12, h, Object.assign({ x: h / 2, y: h, z: h / 2 }, b)); k.box(h, h, 0.12, Object.assign({ x: h / 2, y: h, z: 0.06 }, b)); k.box(0.12, h, h, Object.assign({ x: 0.06, y: h, z: h / 2 }, b));
          for (let i = 0; i < 4; i++) { k.box(0.16, h * (0.3 + 0.16 * (i % 3)), 0.06, { x: -2.2 + i * 1.35, y: 0, z: h, t: 'tinta', linea: 0, luce: 1 }); k.box(0.06, h * (0.62 - 0.16 * (i % 3)), 0.16, { x: h, y: 0, z: -2.2 + i * 1.35, t: 'tinta', linea: 0, luce: 1 }); } }); }); const g = (l, w) => k.nastro(l.map(([a, b]) => { const q = qui(a, b); return [q.x, q.z]; }), w, { t: 'nero' }); g([[-3.5, 3], [-1, 5.5], [5.4, 5.5]], 0.34); g([[-4.6, 4], [-2, 6.8], [3.4, 6.8]], 0.34); g([[-5.6, 4.6], [-3.4, 7.2]], 0.34); });
      // PIAZZA DELLA TORRE — un ago di vetro che si china verso il dito dell'ologramma
      A.zona(6, () => k.oggetto(qui(-2.6, -2.6), () => { k.prisma(6, 2.2, 1.7, 0.9, { t: 'carta/tinta' }); k.gruppo({ rz: -0.33, y: 0.6 }, () => k.prisma(4, 1.4, 0.02, 14, { t: 'chiaro/tinta', fase: 0.4, luce: 0.7 })); }));

      // LA CITTÀ DIETRO — grattacieli neri che salgono dal vuoto: il buio su cui l'ologramma si accende.
      // Sono quinte: hanno solo la facciata, così chi guarda da dietro ci vede attraverso
      for (const [r, n, w, h, f] of [[-12, -52, 17, 36, 0], [3, -56, 17, 27, 0], [15, -50, 14, 19, 0], [28, -58, 9, 23, 3], [-34, -60, 9, 4, 3]]) k.gruppo(qui(r, n, { rz: -0.2, zona: 9, rit: 0.3 }), () => { k.st.perno = [0, -60, 0]; const q = (x0, y0, x1, y1, y2, z, t, luce) => k.facce([[[x0, y0, z], [x1, y0, z], [x1, y2, z], [x0, y1, z]]], { t, luce, linea: 0 });
        q(-w / 2, -130, w / 2, h, h + 5, 0, 'nero/nero', 0); for (let i = 0; i < f * 7; i++) { const x = w / 2 - 2 - (i % f) * 1.6, y = h - 2.4 - Math.floor(i / f) * 2.1; q(x, y, x + 0.9, y + 1.1, y + 1.1, 0.1, (i * 7) % 5 < 2 ? 'tinta' : 'carta', 1); } });

      // L'OLOGRAMMA — quello che sta fermo: collo, spalle, il busto che si stringe fino al proiettore
      k.gruppo({ x: X0, z: Z0, ry: AZ, s: S, rit: 0.5 }, () => { k.st.perno = [X0, -30, Z0];
        const BUSTO = [[-26, 1.4, 1.4, 0], [-20, 6, 4, 0], [-12, 10.5, 5.6, 0], [-6, 13.2, 5.6, 0], [-3, 13.8, 5, 0], [-1.4, 12.6, 4.4, 0], [-0.2, 9, 3.8, -0.2], [1, 5, 3.2, -0.2], [2.4, 2.9, 2.8, 0], [6.4, 2.6, 2.7, 0.4]];
        for (let i = -42; i * PASSO < 6; i++) { const y = i * PASSO, [w, d, cz] = chiave(BUSTO, y), p = []; for (let a = 0; a < 16; a++) { const g = a / 16 * 6.2832; p.push([Math.sin(g) * w, Math.cos(g) * d + cz]); } const spalle = y < 2.6; fetta(k, p, y, PASSO * PIENO, spalle ? 'nero' : PELLE, { luce: spalle ? 0 : 0.55, sopra: spalle ? 'carta/tinta' : VUOTO }); }
        // il proiettore: un anello nero attorno al busto, con le lampade accese
        k.gruppo({ y: -3, sy: 0.6 }, () => k.anello(22.5, 1.2, { rx: Math.PI / 2, t: 'tinta/scuro', giri: 30, lati: 4 })); for (let i = 0; i < 30; i++) if (i % 5) k.gruppo({ y: -2.2, ry: i / 30 * 6.2832 }, () => k.box(2.6, 0.12, 0.5, { z: 22.5, t: 'carta', linea: 0, luce: 1 })); });
    },
    vivo(A) {
      const testa = A.mobile(-1, { x: X0 + D * 0.8, y: 7 * S, z: Z0 + C * 0.8, ry: AZ, s: S, ombra: false }, (k) => k.gruppo({ z: -0.8 }, () => fascia(k, -3, 5)));
      const occhi = A.mobile(-1, { dove: testa, ombra: false }, (k) => k.gruppo({ z: -0.8 }, () => { fascia(k, 5, 10.2);
        for (const s of [-1, 1]) k.gruppo({ x: s * 2.75, y: 7.9, z: 4.75, ry: s * 0.42, rz: s * 0.16 }, () => { k.sagoma([[-1.7 * s, -0.5], [0, -0.75], [1.9 * s, 0.1], [2.3 * s, 0.9], [0, 0.75], [-1.6 * s, 0.1]], 0.9, { t: 'nero' }); k.box(2.3, 0.52, 0.2, { x: s * 0.1, y: -0.3, z: 0.5, t: 'carta', linea: 0, luce: 1 }); }); }));
      const cima = A.mobile(-1, { dove: testa, ombra: false }, (k) => k.gruppo({ z: -0.8 }, () => fascia(k, 10.2, 17)));
      // il braccio parte dalla spalla destra dello schermo, passa alto sopra la città e lascia cadere la mano
      const SP = [12.4, -2.6, 0], braccio = A.mobile(-1, { x: X0 + S * (SP[0] * C + SP[2] * D), y: SP[1] * S, z: Z0 + S * (SP[2] * C - SP[0] * D), ry: AZ, s: S, ombra: false }, (k) => braccia(k, false));
      const strappo = A.mobile(-1, { dove: braccio, ombra: false }, (k) => braccia(k, true));
      function braccia(k, solo) {
        const V = M.T.Vector3, H = 1.18, d = new V(-0.5, -0.8, 0.34).normalize(), n = new V(0.1, 0.3, 0.95), u = new V().crossVectors(d, n).normalize(); n.crossVectors(u, d).normalize(); if (u.x < 0) u.negate();
        const punta = [-1.1, 15.5, 24.2], p = [punta[0] - d.x * 12.4 * H, punta[1] - d.y * 12.4 * H, punta[2] - d.z * 12.4 * H], g = [17, 13.5, 8], t = PELLE, l = { luce: 0.4 };
        if (!solo) guscio(k, [[0, 0, 0, 3], [g[0], g[1], g[2], 2.1]], t, l); for (const [x, y] of solo ? [[17.6, 20]] : [[-9, 17.6], [20, 99]]) guscio(k, [[g[0], g[1], g[2], 2.15], [lerp(g[0], p[0], 0.35), lerp(g[1], p[1], 0.35) + 0.2, lerp(g[2], p[2], 0.35), 2.4], [p[0], p[1], p[2], 1.4]], t, { luce: 0.4, da: x, a: y, minimo: 2.6 }); if (solo) return;
        const q = (a, b, c, r) => [p[0] + (u.x * a + d.x * b + n.x * c) * H, p[1] + (u.y * a + d.y * b + n.y * c) * H, p[2] + (u.z * a + d.z * b + n.z * c) * H, r * H], m = { luce: 0.4, passo: 0.5 };
        guscio(k, [q(0, 0, 0, 1.2), q(-1.7, 1.8, 0, 0.95), q(1.7, 1.8, 0, 0.95), q(-2.1, 4.8, 0.3, 0.8), q(0.6, 5, 0.4, 0.8), q(2.2, 4.4, 0.1, 0.7)], t, Object.assign({ minimo: 2 }, m));
        for (const f of [[[-2.1, 4.8, 0.3, 0.8], [-2.2, 7.6, 0.8, 0.72], [-1.7, 9.9, 0.4, 0.6], [0, 12.2, 0, 0.26]], [[-0.7, 5.1, 0.45, 0.8], [-0.3, 7.6, 0.6, 0.72], [0.2, 9.1, -0.8, 0.6], [0.3, 9.3, -2.6, 0.32]], [[0.8, 5, 0.35, 0.78], [1.7, 7.2, 0.3, 0.7], [2.2, 8.3, -1.2, 0.58], [2.2, 8, -2.8, 0.32]], [[2.2, 4.4, 0.1, 0.68], [3.7, 6.2, 0.2, 0.6], [4.8, 7.3, -0.3, 0.5], [5.7, 8, -1, 0.26]], [[-1.5, 1.6, 0, 0.95], [-3.6, 3.2, -0.3, 0.82], [-4.6, 5.3, -0.7, 0.66], [-4.6, 7.2, -1, 0.32]]]) for (let i = 0; i < 3; i++) guscio(k, [q(...f[i]), q(...f[i + 1])], t, m); }
      const cono = A.mobile(3, Object.assign(qui(-2.4, -2.6, { ry: AZ + 0.3 }), { y: 4.5 }), (k) => k.gruppo({ z: 2.5, rx: Math.PI / 2 }, () => { k.prisma(20, 2.2, 1.2, 0.5, { t: 'tinta/scuro' }); k.prisma(12, 1.15, 0.5, 1, { y: 0.4, t: 'carta/chiaro', luce: 1 }); }));
      const nucleo = A.mobile(5, Object.assign(qui(-5, 2.1), { y: 6.2 }), (k) => { k.prisma(4, 0.02, 1.15, 1.3, { y: -1.3, t: 'tinta/scuro', luce: 0.4 }); k.prisma(4, 1.15, 0.02, 1.3, { t: 'tinta/scuro', luce: 0.4 }); });
      const giro = A.mobile(6, Object.assign(qui(-0.1, -2.6), { y: 7.4 }), (k) => { const p = (i, r, y) => [Math.sin(i / 20 * 6.2832) * r, y, Math.cos(i / 20 * 6.2832) * r]; for (let i = 0; i < 18; i++) { k.facce([[p(i, 3.9, -0.8), p(i + 1, 3.9, -0.8), p(i + 1, 3.9, 0.8), p(i, 3.9, 0.8)]], { t: 'carta/chiaro', luce: 1 }); k.facce([[p(i + 1, 3.75, -0.8), p(i, 3.75, -0.8), p(i, 3.75, 0.8), p(i + 1, 3.75, 0.8)]], { t: 'tinta/tinta' }); if (i % 3 < 2) k.gruppo({ ry: (i + 0.5) / 20 * 6.2832 }, () => { k.box(0.7, i % 2 ? 0.9 : 0.24, 0.1, { z: 3.9, y: -0.45, t: 'nero', linea: 0 }); if (i % 2 === 0) k.box(0.24, 0.9, 0.1, { z: 3.9, y: -0.45, t: 'nero', linea: 0 }); }); } });
      const ny = nucleo.position.y;
      const raggio = M.fascio(A.L, { da: [X0, -26, Z0], a: [X0 + 8, 50, Z0], r1: 8, r2: 34, tono: 'tinta', forza: 0, dietro: 9 });
      const salto = (n) => { const q = Math.sin(n * 91.7) * 4375.85; return q - Math.floor(q); };
      return {
        ora(n) { raggio.forza(n * 0.62); },
        aggiorna(dt, t) {
          const q = t % 4.6, s = q < 0.5 ? Math.floor(t * 14) : 0; testa.rotation.set(0.12 + Math.sin(t * 0.4) * 0.03, AZ + 0.1 + Math.sin(t * 0.27) * 0.14, -0.1 + Math.sin(t * 0.33) * 0.03, 'YXZ');
          occhi.position.x = s ? (salto(s) - 0.5) * 3 : 0; cima.position.x = s ? (salto(s + 7) - 0.5) * 6 : 0; strappo.position.x = s ? (salto(s + 3) - 0.5) * 7 : 2; braccio.rotation.set(Math.sin(t * 0.5) * 0.012, AZ, Math.sin(t * 0.37) * 0.012, 'YXZ');
          const b = Math.pow(Math.max(0, Math.sin(t * 6.6)), 4); cono.scale.set(1 + b * 0.05, 1 + b * 0.05, 1 + b * 0.5); nucleo.rotation.y = t * 0.9; nucleo.position.y = ny + Math.sin(t * 1.1) * 0.35; giro.rotation.set(0, AZ + t * 0.5, -0.33, 'ZYX');
        },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
