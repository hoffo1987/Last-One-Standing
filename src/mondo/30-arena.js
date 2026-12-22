/* Last One Standing — il mondo 3D, arene (src/mondo/30-arena.js).
 * Un'arena è un'isola spezzata, come quella del logo: ogni zona è un frammento sospeso nel vuoto, separato dagli altri da una
 * fessura e unito da passaggi. Quando una zona chiude, il suo frammento si stacca e cade.
 *
 * Qui c'è la parte comune a tutte: la forma dei frammenti, i passaggi, le piazze dove stanno le pedine, il giorno e la
 * notte, il meteo, le inquadrature. Quello che cresce sopra i frammenti sta in src/mondo/arene/<id>.js:
 *
 *   LOS_MONDO.arena('classico', {
 *     terra: 'chiaro/scuro', bordo: 'carta/tinta', fianco: 'scuro/nero',   // toni comuni dei frammenti
 *     cielo: { disco: [x, y, raggio], disegno: 'raggi' }, sole: [x, y, z],
 *     zone: [{ alta: 0, terra: '…', piazza: [dx, dz, raggio], peso: 0, c: [x, z] }, …],   // nell'ordine delle zone del gioco
 *     costruisci(k, A) { A.zona(0, (z) => { k.pino(2.4, { x: 3, z: 1 }); }); … },          // dentro zona() si lavora
 *     vivo(A) { return { aggiorna(dt, t) {…}, ora(notte) {…}, meteo(nome) {…} }; },        // in coordinate del frammento
 *   }); */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const T = M.T, { clamp, lerp, E } = M;
  /* Dove stanno i frammenti: calcolato perché le zone collegate confinino. Un'arena può spostarli con zone[i].c */
  const POSTI = {
    classico: [[9.5, -6.9], [8.5, 10.7], [-0.1, 1.5], [-9.1, 10.4], [-9.2, -7.2], [0.4, -15.6]],
    fantasy: [[8.5, 7.8], [-16, 2], [-3.2, 2.4], [15.9, -2.8], [-8.3, -11.8], [4.1, -8.1], [-6, 15]],
    scifi: [[-1.9, 1.7], [-13.7, 6.1], [-6.7, -10.1], [10.1, -1.9], [2.2, 13.8], [5.3, -13.8]],
    zombie: [[-13.3, -5], [11, 5.3], [3.1, 15.7], [-3.2, -14.8], [0.9, -2.6], [12.2, -9.4], [-6.9, 7.8]],
    royale: [[0.1, 16.1], [-11.5, 3.1], [13.6, 4.9], [1.3, -9.1], [13.9, -7.8], [1, 3.6]],
    horror: [[-9.7, -12.1], [15.6, -4], [-16.1, -0.2], [-7.9, 14], [8.6, 6.9], [-3.4, 1.8], [3.7, -9]],
    wasteland: [[8.2, -11.6], [4.8, 15.5], [0.5, 3.8], [-3.8, -8.1], [-15.9, -2.8], [-11.7, 9.2], [12.4, 0.3]],
    liceo: [[11.9, -11.3], [13.4, 5.6], [-3.6, 7.1], [-17, 0.5], [3.5, -2.6], [-6.5, -14.1], [-12.6, -7.6]],
    ufficio: [[6.4, 13.3], [1.3, -0.2], [-9.1, -10.6], [-7.1, 13.2], [-15.4, 1.3], [7.5, -14]],
    cyberpunk: [[12.3, -9.9], [0.8, -15.9], [-7.8, -5.6], [-13.6, 9.9], [7, 3.2], [-4, 15.5], [0.2, -1.8]],
  };
  const PASSAGGI = {
    classico: [[1, 2, 4], [0, 2, 3], [0, 1, 3, 5], [1, 2, 4], [0, 3, 5], [2, 4]], fantasy: [[3, 5, 6], [2, 4, 6], [1, 4, 6], [0, 5], [1, 2, 5], [0, 3, 4], [0, 1, 2]], scifi: [[1, 4, 5], [0, 2, 4], [1, 3, 5], [2, 4, 5], [0, 1, 3], [0, 2, 3]],
    zombie: [[3, 4, 6], [2, 5, 6], [1, 4, 6], [0, 5], [0, 2, 5], [1, 3, 4], [0, 1, 2]], royale: [[1, 2, 5], [0, 3, 5], [0, 3, 4], [1, 2, 4], [2, 3, 5], [0, 1, 4]], horror: [[2, 5, 6], [4, 6], [0, 3], [2, 5], [1, 6], [0, 3, 6], [0, 1, 4, 5]],
    wasteland: [[2, 3, 6], [2, 5, 6], [0, 1, 4], [0, 4, 5, 6], [2, 3, 5], [1, 3, 4], [0, 1, 3]], liceo: [[1, 4, 5], [0, 2, 4], [1, 3, 5, 6], [2, 4, 6], [0, 1, 3, 5, 6], [0, 2, 4, 6], [2, 3, 4, 5]], ufficio: [[1, 3], [0, 2, 4, 5], [1, 4, 5], [0, 4], [1, 2, 3], [1, 2]], cyberpunk: [[1, 4, 6], [0, 2, 6], [1, 3, 5], [2, 4, 6], [0, 3, 5], [2, 4, 6], [0, 1, 3, 5]],
  };
  const TINTE = { classico: 38, fantasy: 275, scifi: 190, zombie: 95, royale: 210, horror: 350, wasteland: 25, liceo: 330, ufficio: 160, cyberpunk: 305 };

  /* ================= geometria in pianta ================= */
  // tiene il pezzo di poligono dove n·p ≤ d; ogni punto porta con sé di chi è il lato che comincia lì (chi = la zona confinante)
  function taglia(p, nx, nz, d, chi) { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], u = nx * a[0] + nz * a[1] - d, v = nx * b[0] + nz * b[1] - d; if (u <= 0) o.push(a); if ((u < 0 && v > 0) || (u > 0 && v < 0)) { const t = u / (u - v); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, u < 0 ? chi : a[2]]); } } return o; }
  const dentro = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const baricentro = (p) => { let x = 0, z = 0, s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], c = a[0] * b[1] - b[0] * a[1]; s += c; x += (a[0] + b[0]) * c; z += (a[1] + b[1]) * c; } return [x / (3 * s), z / (3 * s)]; };
  function frastaglia(p, r, amp) { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.8)), nx = -(b[1] - a[1]) / (l || 1), nz = (b[0] - a[0]) / (l || 1); if (l < 0.15) continue; o.push(a); for (let j = 1; j < n; j++) { const k = (j + r.tra(-0.25, 0.25)) / n, q = r.tra(-amp, amp); o.push([a[0] + (b[0] - a[0]) * k + nx * q, a[1] + (b[1] - a[1]) * k + nz * q]); } } return o; }

  /* ================= quello che lega un'arena al suo ambiente =================
   * Ogni voce è un nome da scrivere nella definizione dell'arena (o di una zona); al posto del nome si può dare una funzione con
   * gli stessi argomenti. Dentro ognuna k lavora già nel punto giusto. */
  // il cammino a terra tra la piazza e il ponte (def.cammino). q: numero del segno; z è il verso di marcia
  const quadro = (k, w, l, o) => k.triangoliDa([-w, 0, -l, -w * 0.8, 0, l, w, 0, l, -w, 0, -l, w, 0, l, w * 0.8, 0, -l], Object.assign({ linea: 0 }, o));
  const CAMMINI = (M.CAMMINI = {
    tratti: (k, q, r, t) => quadro(k, 0.17, 0.3, { t }),
    orme: (k, q, r, t) => { for (const l of [0, 1]) k.gruppo({ x: l ? 0.2 : -0.2, z: l ? 0.26 : -0.26, ry: l ? -0.12 : 0.12 }, () => { k.macchia([[-0.1, 0.06], [-0.12, -0.14], [0, -0.26], [0.12, -0.14], [0.1, 0.06]], { t, alta: 0 }); k.macchia([[-0.08, 0.12], [-0.08, 0.24], [0.08, 0.24], [0.08, 0.12]], { t, alta: 0 }); }); },
    sassi: (k, q, r, t) => k.prisma(6, r.tra(0.34, 0.46), 0.3, 0.1, { y: -0.05, x: r.tra(-0.14, 0.14), ry: r() * 6, sx: r.tra(0.9, 1.3), t: t === 'nero' ? 'scuro/nero' : 'carta/tinta', linea: 0.6 }),
    frecce: (k, q, r, t) => k.macchia([[-0.34, 0.22], [0, -0.2], [0.34, 0.22], [0.34, 0], [0, -0.42], [-0.34, 0]].map((p) => [p[0], -p[1]]), { t, alta: 0 }),
    gomme: (k, q, r, t) => { for (const l of [-0.36, 0.36]) for (const d of [-0.36, -0.1, 0.16, 0.42]) k.gruppo({ x: l, z: d, ry: l > 0 ? 0.5 : -0.5 }, () => quadro(k, 0.15, 0.055, { t })); },
    strisce: (k, q, r, t) => { for (const l of [-0.42, 0, 0.42]) k.gruppo({ x: l }, () => quadro(k, 0.13, 0.36, { t })); },
    luci: (k, q, r, t) => { for (const l of [-0.42, 0.42]) k.box(0.12, 0.05, 0.5, { x: l, t: 'carta/chiaro', luce: 1, linea: 0.5 }); },
    binari: (k, q, r, t) => { for (const l of [-0.32, 0.32]) k.box(0.07, 0.09, 1.06, { x: l, t, linea: 0 }); k.box(0.98, 0.06, 0.2, { t: 'scuro/nero', linea: 0.4 }); },
    gocce: (k, q, r, t) => { k.chiazza(r.tra(0.1, 0.24), { t, alta: 0, x: r.tra(-0.2, 0.2), lati: 7 }); k.chiazza(0.07, { t, alta: 0, x: r.tra(-0.4, 0.4), z: 0.4, lati: 5 }); },
  });
  // un gradino della passerella (def.passerella). p: quanto è profondo, q: quale, n: quanti; z è il verso di marcia
  const PASSERELLE = (M.PASSERELLE = {
    assi: { sponda: 'corda', f: (k, p, q, r, t) => { const w = r.tra(1.15, 1.5); k.box(w, 0.12, p * r.tra(0.72, 0.88), { t, ry: r.tra(-0.07, 0.07), x: r.tra(-0.06, 0.06), rx: r.tra(-0.03, 0.03) }); } },
    tronchi: { sponda: 'corda', f: (k, p, q, r, t) => k.gruppo({ rz: Math.PI / 2, y: 0.02, ry: r.tra(-0.05, 0.05) }, () => k.prisma(6, p * 0.44, p * 0.4, r.tra(1.3, 1.6), { y: -0.75, t })) },
    pietre: { f: (k, p, q, r, t) => k.prisma(6, p * 0.62, p * 0.5, 0.26, { y: -0.14, sx: 1.75, ry: r.tra(-0.3, 0.3), rz: r.tra(-0.05, 0.05), t }) },
    luce: { m: 'liscia', f: (k, p, q, r, t) => { k.box(1.4, 0.07, p * 0.74, { t }); k.box(1.52, 0.05, p * 0.16, { y: -0.06, z: p * 0.3, t: 'chiaro/tinta', luce: 1, linea: 0.5 }); } },
    grata: { sponda: 'ringhiera', f: (k, p, q, r, t) => { k.box(1.36, 0.1, p * 0.86, { t }); for (const l of [-0.42, -0.14, 0.14, 0.42]) k.gruppo({ x: l, y: 0.115 }, () => quadro(k, 0.055, p * 0.3, { t: 'nero' })); } },
    righelli: { m: 'liscia', f: (k, p, q, r, t) => { k.box(1.6, 0.08, p * 0.8, { t, ry: r.tra(-0.05, 0.05) }); for (let i = 0; i < 7; i++) k.gruppo({ x: -0.66 + i * 0.22, y: 0.095, z: p * 0.2 }, () => quadro(k, 0.028, p * (i % 3 ? 0.09 : 0.17), { t: 'nero' })); } },
    libri: { m: 'liscia', f: (k, p, q, r, t) => { const c = q % 3 ? (q % 3 === 1 ? 'tinta/nero' : 'nero/scuro') : t; k.gruppo({ ry: r.tra(-0.12, 0.12) }, () => { k.box(1.5, 0.05, p * 0.9, { y: 0.17, t: c }); k.box(1.42, 0.13, p * 0.8, { y: 0.04, x: 0.03, t: 'carta/chiaro', m: 'tratti', linea: 0.5 }); k.box(1.5, 0.05, p * 0.9, { t: c }); }); } },
    ossa: { sponda: 'corda', m: 'liscia', f: (k, p, q, r, t) => { k.gruppo({ rz: Math.PI / 2 }, () => k.prisma(4, p * 0.24, p * 0.24, 1.1, { y: -0.55, t })); for (const l of [-0.62, 0.62]) k.prisma(4, 0.2, 0.17, 0.22, { x: l, y: -0.11, sz: 1.3, t, linea: 0.7 }); } },
    lamiere: { sponda: 'ringhiera', f: (k, p, q, r, t) => { if (q % 2) return; k.box(r.tra(1.25, 1.6), 0.07, p * 1.75, { z: p * 0.4, t: q % 4 ? 'tinta/nero' : t, ry: r.tra(-0.12, 0.12), rz: r.tra(-0.06, 0.06) }); } },
    asfalto: { m: 'asfalto', f: (k, p, q, r, t) => { k.box(r.tra(1.4, 1.7), 0.24, p * 0.92, { y: -0.12, t: 'scuro/nero', x: r.tra(-0.08, 0.08), rz: r.tra(-0.05, 0.05) }); if (q % 2) k.box(0.16, 0.02, p * 0.8, { y: 0.125, t: 'carta', m: 'liscia', linea: 0 }); } },
    schede: { m: 'cartone', f: (k, p, q, r, t) => { k.box(1.4, 0.1, p * 0.84, { t: q % 2 ? t : 'tinta/nero', m: 'liscia', ry: r.tra(-0.06, 0.06) }); k.box(0.42, 0.1, p * 0.2, { x: ((q % 3) - 1) * 0.42, z: p * 0.44, t: q % 2 ? t : 'tinta/nero', m: 'liscia', linea: 0.6 }); } },
  });
  // quello che pende dalla fune tesa (def.appesi): y scende dalla fune
  const APPESI = (M.APPESI = {
    bandierine: (k, q, r, t) => k.sagoma([[-0.42, 0], [0.42, 0], [0.1, -0.95]], 0.05, { t, linea: 0.5 }),
    lanterne: (k, q, r, t) => { k.box(0.04, 0.3, 0.04, { y: -0.3, t: 'nero', linea: 0 }); k.prisma(6, 0.16, 0.3, 0.24, { y: -0.56, t: q % 2 ? 'chiaro/tinta' : 'carta/tinta', luce: 1 }); k.prisma(6, 0.3, 0.16, 0.24, { y: -0.8, t: q % 2 ? 'chiaro/tinta' : 'carta/tinta', luce: 1 }); k.box(0.05, 0.26, 0.05, { y: -1.06, t: 'nero', linea: 0 }); },
    panni: (k, q, r, t) => { if (q % 3 === 2) k.sagoma([[-0.4, 0], [0.4, 0], [0.4, -0.5], [0.24, -1], [0.05, -0.55], [-0.12, -1.05], [-0.4, -0.5]], 0.05, { t, m: 'stoffa', linea: 0.6 }); else k.sagoma([[-0.3, 0], [0.3, 0], [0.62, -0.3], [0.42, -0.5], [0.3, -0.36], [0.32, -1], [-0.32, -1], [-0.3, -0.36], [-0.42, -0.5], [-0.62, -0.3]], 0.05, { t, m: 'stoffa', linea: 0.6 }); },
    fogli: (k, q, r, t) => { k.box(0.6, 0.8, 0.03, { y: -0.84, rz: r.tra(-0.16, 0.16), t: 'carta/chiaro', m: 'scritta', linea: 0.6 }); k.box(0.1, 0.18, 0.09, { y: -0.12, t: 'nero', linea: 0 }); },
    neon: (k, q, r, t) => { k.box(0.05, 0.26, 0.05, { y: -0.26, t: 'nero', linea: 0 }); k.box(0.16, 0.1, 0.66, { y: -0.36, t: 'carta/chiaro', luce: 1, linea: 0.6 }); },
    ossa: (k, q, r, t) => { k.box(0.03, 0.3, 0.03, { y: -0.3, t: 'nero', linea: 0 }); k.gruppo({ y: -0.34, rz: r.tra(-0.2, 0.2) }, () => { k.prisma(5, 0.05, 0.05, 0.56, { y: -0.56, t: 'carta/tinta', linea: 0.6 }); for (const y of [0, -0.6]) for (const x of [-0.06, 0.06]) k.prisma(5, 0.08, 0.08, 0.1, { x, y: y - 0.04, t: 'carta/tinta', linea: 0.6 }); }); },
    gomme: (k, q, r, t) => { k.box(0.03, 0.36, 0.03, { y: -0.36, t: 'nero', linea: 0 }); k.anello(0.3, 0.11, { y: -0.72, giri: 9, lati: 4, t: 'nero/scuro', linea: 0.6 }); },
    cartelli: (k, q, r, t) => { for (const x of [-0.2, 0.2]) k.box(0.03, 0.3, 0.03, { x, y: -0.3, t: 'nero', linea: 0 }); const g = q % 3; if (g === 0) k.sagoma([[-0.44, -1], [0.44, -1], [0, -0.26]], 0.06, { t: 'carta/tinta', linea: 0.7 }); else if (g === 1) k.box(0.72, 0.5, 0.06, { y: -0.8, t, linea: 0.7 }); else k.gruppo({ y: -0.62, rx: Math.PI / 2 }, () => k.prisma(8, 0.4, 0.4, 0.06, { y: -0.03, t: 'carta/tinta', linea: 0.7 })); },
  });
  // quello che pende o spunta dal bordo della lastra (def.orlo). z guarda in fuori, y = 0 è il terreno, l quanto è lungo il lato
  const ORLI = (M.ORLI = {
    ciuffi: (k, l, r, t) => { for (let i = 0; i < 3; i++) { const x = r.tra(-0.42, 0.42) * l, h = r.tra(0.35, 0.8), w = r.tra(0.16, 0.3); k.facce([[[x - w, 0.03, -0.12], [x + r.tra(-0.2, 0.2), -h, 0.22], [x + w, 0.03, -0.12]]], { t, linea: 0 }); } },
    erba: (k, l, r, t) => { for (let i = 0; i < 3; i++) { const x = r.tra(-0.42, 0.42) * l, h = r.tra(0.3, 0.75), d = r.tra(-0.2, 0.2); k.facce([[[x - 0.09, 0, -0.06], [x + 0.09, 0, -0.06], [x + d, h, 0.05]], [[x + 0.09, 0, -0.06], [x - 0.09, 0, -0.06], [x + d, h, 0.05]]], { t, linea: 0, vento: 0.8 }); } },
    mattoni: (k, l, r, t) => { for (let i = 0; i < 2; i++) k.box(r.tra(0.34, 0.6), 0.24, r.tra(0.3, 0.7), { x: r.tra(-0.4, 0.4) * l, y: -0.26 - (i % 2) * 0.27, z: r.tra(-0.05, 0.16), ry: r.tra(-0.2, 0.2), t, linea: 0.7 }); },
    colature: (k, l, r, t) => { for (let i = 0; i < 2; i++) { const x = r.tra(-0.4, 0.4) * l, h = r.tra(0.5, 1.5), w = r.tra(0.08, 0.2); k.facce([[[x - w, 0.02, 0.07], [x - w * 0.6, -h, 0.16], [x + w * 0.6, -h, 0.16], [x + w, 0.02, 0.07]], [[x - w * 0.6, -h, 0.16], [x, -h - w * 1.6, 0.17], [x + w * 0.6, -h, 0.16]]], { t, linea: 0 }); } },
    piastre: (k, l, r, t) => { if (r() < 0.6) k.box(l * r.tra(0.4, 0.8), 0.13, r.tra(0.4, 0.8), { x: r.tra(-0.2, 0.2) * l, y: -0.1, z: r.tra(-0.06, 0.12), rx: r.tra(-0.05, 0.16), t, linea: 0.8 }); },
    bulloni: (k, l, r, t) => { for (const x of [-0.32, 0, 0.32]) k.facce([[[x * l - 0.08, -0.36, 0.09], [x * l + 0.08, -0.36, 0.09], [x * l + 0.08, -0.2, 0.09], [x * l - 0.08, -0.2, 0.09]]], { t: 'nero', linea: 0 }); if (r() < 0.4) k.box(l * 0.5, 0.36, 0.16, { y: -0.44, z: 0.06, t: 'tinta/nero', m: 'tratti', linea: 0.6 }); },
    spuntoni: (k, l, r, t) => { for (let i = 0; i < 2; i++) k.gruppo({ x: r.tra(-0.42, 0.42) * l, y: -0.2, rx: r.tra(1, 1.6), rz: r.tra(-0.3, 0.3) }, () => k.cono(r.tra(0.1, 0.2), r.tra(0.5, 1.1), { lati: 4, t, linea: 0.6 })); },
    luci: (k, l, r, t) => k.box(l * 0.7, 0.09, 0.1, { y: -0.3, z: 0.05, t: 'chiaro/tinta', luce: 1, linea: 0.4 }),
  });
  // quello che esce dal fianco spezzato della lastra (def.sotto, un nome o un elenco). z guarda in fuori
  const SOTTO = (M.SOTTO = {
    radici: (k, r) => { for (let i = 0; i < 2; i++) { const x = r.tra(-0.7, 0.7), d = r.tra(-0.9, 0.9), h = r.tra(1.8, 4); k.arto([[x, 0.3, -0.5], [x + d * 0.3, -h * 0.2, 0.55], [x + d, -h * 0.62, 0.5], [x + d * 0.7, -h, 0.1]], [0.26, 0.2, 0.11, 0], { t: 'tinta/nero', lati: 4, m: 'legno', linea: 0.8 }); } },
    tubi: (k, r) => { const a = r.tra(0.3, 0.55); k.gruppo({ rx: Math.PI / 2 }, () => { k.prisma(8, a, a, 1.5, { y: -0.4, t: 'carta/tinta', m: 'lamiera' }); k.prisma(8, a * 1.22, a * 1.22, 0.26, { y: 0.85, t: 'tinta/nero' }); k.prisma(8, a * 0.8, a * 0.8, 0.03, { y: 1.1, t: 'nero', linea: 0 }); }); if (r() < 0.6) k.facce([[[-a * 0.5, -a * 0.2, 1.16], [-a * 0.25, -2.4, 1.3], [a * 0.25, -2.4, 1.3], [a * 0.5, -a * 0.2, 1.16]]], { t: 'chiaro/tinta', linea: 0.4 }); },
    tondini: (k, r) => { k.roccia(0.8, { t: 'carta/tinta', m: 'ghiaia', piatta: 0.8, z: -0.1 }); for (let i = 0; i < 4; i++) { const x = r.tra(-0.8, 0.8), y = r.tra(-0.4, 0.4); k.tubo([[x, y, -0.2], [x, y + 0.1, 0.9], [x + r.tra(-0.3, 0.3), y - r.tra(-0.2, 0.7), 1.5]], 0.05, { lati: 3, t: 'nero', linea: 0 }); } },
    ossa: (k, r) => { if (r() < 0.5) { k.roccia(0.62, { t: 'carta/tinta', piatta: 0.95, y: -0.1, z: 0.1 }); for (const x of [-0.22, 0.22]) k.prisma(5, 0.15, 0.15, 0.1, { x, y: 0.02, z: 0.58, rx: Math.PI / 2, t: 'nero', linea: 0 }); k.box(0.5, 0.22, 0.4, { y: -0.52, z: 0.26, t: 'carta/tinta', m: 'tratti' }); } else for (let i = 0; i < 4; i++) k.arto([[-0.7 + i * 0.46, 0.4, -0.2], [-0.7 + i * 0.46, 0.2, 0.7], [-0.62 + i * 0.4, -0.7, 0.85], [-0.4 + i * 0.3, -1.2, 0.4]], [0.12, 0.12, 0.09, 0], { t: 'carta/tinta', lati: 4, linea: 0.7 }); },
    cavi: (k, r) => { for (let i = 0; i < 3; i++) { const x = r.tra(-0.8, 0.8), h = r.tra(1.4, 3.6); k.tubo([[x, 0.2, -0.3], [x + 0.1, 0, 0.5], [x + r.tra(-0.4, 0.4), -h * 0.6, 0.6], [x + r.tra(-0.7, 0.7), -h, 0.4]], 0.06, { lati: 3, t: i ? 'nero' : 'tinta/nero', linea: 0.3, vento: 0.3 }); if (!i) k.box(0.2, 0.3, 0.2, { x, y: -h * 0.6 - 0.2, z: 0.55, t: 'chiaro/tinta', luce: 1, linea: 0.6 }); } },
    travi: (k, r) => { for (let i = 0; i < 2; i++) k.gruppo({ x: r.tra(-0.7, 0.7), y: r.tra(-0.6, 0.3), rx: r.tra(-0.1, 0.25), ry: r.tra(-0.3, 0.3) }, () => { const l = r.tra(1.2, 2.2); k.box(0.36, 0.36, l, { z: l / 2 - 0.4, t: 'tinta/nero', m: 'assi' }); k.gruppo({ rx: Math.PI / 2, z: l - 0.4, y: 0.18 }, () => k.cono(0.2, 0.4, { lati: 4, t: 'carta/tinta', linea: 0.6 })); }); },
    putrelle: (k, r) => k.gruppo({ rx: r.tra(-0.05, 0.3), ry: r.tra(-0.3, 0.3) }, () => { const l = r.tra(1.6, 2.6); k.box(0.6, 0.1, l, { y: 0.24, z: l / 2 - 0.4, t: 'carta/tinta', m: 'ruggine' }); k.box(0.1, 0.5, l, { y: -0.25, z: l / 2 - 0.4, t: 'tinta/nero' }); k.box(0.6, 0.1, l, { y: -0.34, z: l / 2 - 0.4, t: 'carta/tinta' }); }),
    cristalli: (k, r) => { for (let i = 0; i < 3; i++) k.gruppo({ x: (i - 1) * 0.42, rx: 1.2 + r.tra(-0.3, 0.3), rz: (i - 1) * -0.4 }, () => k.prisma(5, 0.2, 0.3, r.tra(0.6, 1.2), { t: 'chiaro/tinta', luce: 0.6 }).prisma(5, 0.3, 0, 0.5, { y: 1, t: 'carta/tinta', luce: 0.6 })); },
    libri: (k, r) => { for (let i = 0; i < 4; i++) k.gruppo({ x: -0.6 + i * 0.36, rz: r.tra(-0.14, 0.14) }, () => { const h = r.tra(0.9, 1.4), t = ['tinta/nero', 'carta/tinta', 'nero/scuro', 'chiaro/tinta'][i]; k.box(0.28, h, 1, { y: -h / 2, z: r.tra(0, 0.4), t }); }); },
    matite: (k, r) => { for (let i = 0; i < 2; i++) k.gruppo({ x: r.tra(-0.6, 0.6), y: r.tra(-0.3, 0.3), rx: Math.PI / 2 + r.tra(-0.3, 0.3), rz: r.tra(-0.3, 0.3) }, () => { k.prisma(6, 0.2, 0.2, 1.4, { y: -0.4, t: i ? 'tinta/nero' : 'nero/scuro' }); k.prisma(6, 0.2, 0.07, 0.34, { y: 1, t: 'carta/tinta' }); k.prisma(6, 0.07, 0, 0.14, { y: 1.34, t: 'nero', linea: 0.5 }); }); },
    cassetti: (k, r) => { k.box(1.2, 0.6, 1.4, { y: -0.3, z: 0.2, t: 'carta/tinta', m: 'lamiera' }); k.box(1, 0.08, 1.2, { y: 0.26, z: 0.24, t: 'nero', linea: 0 }); k.box(0.36, 0.1, 0.1, { y: -0.05, z: 0.94, t: 'nero', linea: 0 }); for (let i = 0; i < 3; i++) k.box(0.8, 0.5, 0.04, { y: 0.2, z: -0.1 + i * 0.3, rx: r.tra(-0.2, 0.2), t: 'carta/chiaro', m: 'scritta', linea: 0.5 }); },
  });

  /* ================= l'arena ================= */
  class Arena {
    constructor(L, id, def) {
      Object.assign(this, { L, id, def, stato: M.stato(), rnd: M.caso('arena-' + id), mobili: [], gruppi: [], scelta: -1, chiuse: new Set() });
      const posti = def.zone.map((z, i) => z.c || (POSTI[id] && POSTI[id][i]) || [Math.sin(i * 1.05) * 13, Math.cos(i * 1.05) * 13]);
      const raggio = (this.raggio = def.raggio || 24), fes = def.fessura != null ? def.fessura : 1.1, r = this.rnd;
      let base = def.contorno; if (!base) { base = []; const n = 22; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, q = raggio * (0.92 + r() * 0.13); base.push([Math.sin(a) * q, Math.cos(a) * q]); } }
      if (M.geom2.area(base) < 0) base = base.slice().reverse(); base = base.map((q) => [q[0], q[1], -1]); this.fessura = fes;
      this.passaggi = def.passaggi || PASSAGGI[id] || def.zone.map(() => []);
      this.lastre = def.zone.map((z, i) => {
        let p = base; posti.forEach((d, j) => { if (j === i) return; const c = posti[i], nx = 2 * (d[0] - c[0]), nz = 2 * (d[1] - c[1]), l = Math.hypot(nx, nz), k = d[0] * d[0] + d[1] * d[1] - c[0] * c[0] - c[1] * c[1] + (z.peso || 0) - (def.zone[j].peso || 0); p = taglia(p, nx / l, nz / l, k / l - fes / 2, j); });
        const c = posti[i], q = z.piazza || [0, 0, 3.2];
        return { i, c, y: z.alta || 0, bordo: p, poligono: frastaglia(p, r, 0.24), centro: baricentro(p), piazza: { x: c[0] + q[0], z: c[1] + q[1], r: q[2] || 3.2 }, def: z };
      });
      this.lastre.forEach((z, i) => this.stato.uPerni.value[i].set(z.centro[0], z.y - 3, z.centro[1]));
      for (let i = 0; i < this.lastre.length; i++) { const g = new T.Group(); g.matrixAutoUpdate = false; L.scena.add(g); this.gruppi.push(g); }
      const k = (this.k = M.kit('kit-' + id));
      this.lastre.forEach((z) => this.lastra(k, z)); this.sentieri(k); this.piazze(k);
      if (def.costruisci) def.costruisci(k, this);
      this.triangoli = k.triangoli; this.maglia = M.monta(L, k.geometria(), { stato: this.stato, bordo: def.linea || 2, tonoBordo: def.tonoBordo, ombra: true });
      this.detriti(); this.cielo = M.cielo(L, Object.assign({ dipinto: ((G.LOS_ASSETS && G.LOS_ASSETS.fx && G.LOS_ASSETS.fx.fondali) || {})[id] }, def.cielo));
      this.soleGiorno = new T.Vector3(...(def.sole || [0.55, 0.72, 0.42])).normalize(); this.soleNotte = new T.Vector3(...(def.luna || [-0.5, 0.62, 0.5])).normalize();
      this.discoGiorno = (def.cielo && def.cielo.disco) || null;
      this.vivo = (def.vivo && def.vivo(this)) || {}; this.k = null; this.ora(L.notte, 0);
    }
    /* ---------- un frammento ---------- */
    lastra(k, z) {
      const r = this.rnd, d = this.def, p = z.poligono, n = p.length, t = z.def.terra || d.terra || 'chiaro/scuro', b = z.def.bordo || d.bordo || 'carta/tinta', f = z.def.fianco || d.fianco || 'scuro/nero', f2 = z.def.fianco2 || d.fianco2 || 'tinta/scuro';
      const fondo = d.fondo || 12, punte = Array.from({ length: 2 + (r() < 0.5 ? 1 : 0) }, () => { const q = p[Math.floor(r() * n)], s = r.tra(0.12, 0.5); return [lerp(z.centro[0], q[0], s), -r.tra(0.62, 1.1) * fondo, lerp(z.centro[1], q[1], s)]; });
      const vicina = p.map((q) => punte.reduce((m, a) => (Math.hypot(a[0] - q[0], a[2] - q[1]) < Math.hypot(m[0] - q[0], m[2] - q[1]) ? a : m)));
      const giro = (s, y0) => p.map((q, i) => { const a = vicina[i], e = s * (0.86 + r() * 0.26); return [lerp(q[0], a[0], e), lerp(y0, a[1], Math.min(1, s * (0.8 + r() * 0.36))), lerp(q[1], a[2], e)]; });
      const cima = p.map((q) => [q[0], 0, q[1]]), orlo = p.map((q) => [z.centro[0] + (q[0] - z.centro[0]) * 1.012, -0.5 - r() * 0.16, z.centro[1] + (q[1] - z.centro[1]) * 1.012]), A = giro(0.3, -0.5), B = giro(0.66, -0.5), C = vicina.map((a) => a.slice());
      k.gruppo({ y: z.y, zona: z.i, lastra: 1, rit: clamp(0.02 + Math.hypot(...z.centro) / 90, 0, 0.4) }, () => {
        k.st.caso = r(); const mT = z.def.m || d.m || 0, mF = z.def.mFianco || d.mFianco || 'strati', v = []; M.geom2.piani(p).forEach((q) => q.forEach((i) => v.push(...cima[i]))); k.triangoliDa(v, { t, m: mT });
        const fascia = (U, V, tono) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n; k.facce([[V[i], V[j], U[j], U[i]]], { t: typeof tono === 'function' ? tono() : tono, m: typeof tono === 'function' ? mF : 0 }); } };
        fascia(cima, orlo, b); const q = () => (r() < 0.3 ? f2 : f); fascia(orlo, A, q); fascia(A, B, q); fascia(B, C, q);
        // l'orlo e quello che esce dal taglio: un caso proprio, così la forma delle lastre resta quella di sempre
        const s = M.caso(this.id + 'orlo' + z.i), O = z.def.orlo != null ? z.def.orlo : d.orlo, F = [].concat(z.def.sotto != null ? z.def.sotto : d.sotto || []).filter(Boolean), tO = z.def.tonoOrlo || d.tonoOrlo || String(b).split('/')[0] + '/' + (String(b).split('/')[1] || 'tinta');
        const lati = p.map((a, i) => { const c = p[(i + 1) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; let nx = -(c[1] - a[1]) / l, nz = (c[0] - a[0]) / l; if (nx * (m[0] - z.centro[0]) + nz * (m[1] - z.centro[1]) < 0) { nx = -nx; nz = -nz; } return { l, m, a: Math.atan2(nx, nz), i, fuori: a[2] === -1 }; });
        const fO = typeof O === 'function' ? O : ORLI[O]; if (fO) lati.forEach((e) => { if (e.l < 0.5 || s() < 0.22) return; k.gruppo({ x: e.m[0], z: e.m[1], ry: e.a }, () => fO(k, e.l, s, tO)); });
        const larghi = lati.filter((e) => e.l > 0.8), quanti = z.def.quantiSotto != null ? z.def.quantiSotto : d.quantiSotto || 5; if (F.length) for (let j = 0; j < quanti; j++) { const e = larghi[Math.floor(((j + s.tra(0.1, 0.8)) / quanti) * larghi.length)]; if (!e) continue; const e2 = (e.i + 1) % n, q = s.tra(0.25, 0.75), y = [lerp(orlo[e.i][0], A[e.i][0], q), lerp(orlo[e.i][1], A[e.i][1], q), lerp(orlo[e.i][2], A[e.i][2], q)], w = [lerp(orlo[e2][0], A[e2][0], q), lerp(orlo[e2][1], A[e2][1], q), lerp(orlo[e2][2], A[e2][2], q)], fS = F[j % F.length], f1 = typeof fS === 'function' ? fS : SOTTO[fS]; if (f1) k.gruppo({ x: (y[0] + w[0]) / 2, y: (y[1] + w[1]) / 2, z: (y[2] + w[2]) / 2, ry: e.a }, () => f1(k, s, j)); }
      });
    }
    // schegge staccate che galleggiano attorno all'isola
    detriti() {
      const r = this.rnd, st = Object.assign(M.stato(), { uPop: this.stato.uPop }); this.schegge = [];
      for (let g = 0; g < 3; g++) { const k = M.kit(this.id + 'd' + g); for (let i = 0; i < 9; i++) { const a = r() * Math.PI * 2, q = this.raggio * r.tra(0.75, 1.32), y = -r.tra(3.5, 13); k.oggetto({ x: Math.sin(a) * q, y, z: Math.cos(a) * q, ry: r() * 6, rz: r.tra(-0.5, 0.5), rx: r.tra(-0.4, 0.4), s: r.tra(0.35, 1.25), rit: 0.6 + r() * 0.4 }, () => { const n = r.int(4, 6), mF = this.def.mFianco || 'strati', mT = this.def.m || 0, fa = this.def.scheggia; if (fa && i % 3 !== 2) return fa(k, r, g * 9 + i); k.prisma(n, r.tra(0.8, 1.1), 0.9, 0.35, { t: this.def.bordo || 'carta/tinta', m: mT }); k.prisma(n, 0.02, r.tra(0.8, 1), r.tra(1.4, 2.6), { y: -r.tra(1.4, 2.2), t: this.def.fianco || 'scuro/nero', m: mF }); }); }
        const m = M.monta(this.L, k.geometria(), { stato: st, bordo: 1.7, ombra: false }); this.schegge.push(m); }
    }
    /* ---------- passaggi tra frammenti ----------
     * Due zone confinanti si incontrano a un varco sul lato comune: tratteggio fino al varco, poi una passerella o, se le
     * quote sono diverse, una scala che parte dalla lastra bassa. Se il gioco collega due zone che non si toccano, un
     * fune tesa passa sopra a quello che c'è in mezzo. */
    varco(i, j) {
      const a = this.lastre[i], b = this.lastre[j], e = a.bordo.findIndex((p) => p[2] === j); if (e < 0) return null;
      const p = a.bordo[e], q = a.bordo[(e + 1) % a.bordo.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]); if (len < 2) return null;
      const ux = (q[0] - p[0]) / len, uz = (q[1] - p[1]) / len; let nx = -uz, nz = ux; if (nx * (b.centro[0] - a.centro[0]) + nz * (b.centro[1] - a.centro[1]) < 0) { nx = -nx; nz = -nz; }
      const P = [a.piazza.x, a.piazza.z], Q = [b.piazza.x, b.piazza.z], da = (P[0] - p[0]) * nx + (P[1] - p[1]) * nz, db = (Q[0] - p[0]) * nx + (Q[1] - p[1]) * nz, k = Math.abs(db - da) > 0.01 ? clamp(-da / (db - da), 0, 1) : 0.5;
      const x = lerp(P[0], Q[0], k), z = lerp(P[1], Q[1], k), m = Math.min(1.2, len * 0.4), t = clamp((x - p[0]) * ux + (z - p[1]) * uz, m, len - m); return { x: p[0] + ux * t, z: p[1] + uz * t, nx, nz };
    }
    sentieri(k) {
      const t = this.def.sentiero || 'nero', ponte = this.def.ponte || 'carta/scuro', rp = M.caso(this.id + 'passi'), scegli = (v, T0, pre) => (typeof v === 'function' ? v : T0[v] || T0[pre]); let nP = 0; this.vie = {};
      const passo = scegli(this.def.cammino, CAMMINI, 'tratti'), PS = typeof this.def.passerella === 'function' ? { f: this.def.passerella } : PASSERELLE[this.def.passerella] || PASSERELLE.assi, appeso = scegli(this.def.appesi, APPESI, 'bandierine'), mP = this.def.mPonte || PS.m || 0, tS = this.def.tonoSponda || 'nero', sponda1 = this.def.sponda !== undefined ? this.def.sponda : PS.sponda;
      const tratti = (p, q, da, fino, zona, rit) => { const len = Math.hypot(q[0] - p[0], q[2] - p[2]), dx = (q[0] - p[0]) / (len || 1), dz = (q[2] - p[2]) / (len || 1); for (let s = da; s < len - fino; s += 1.05) k.gruppo({ x: p[0] + dx * s, y: p[1] + 0.07, z: p[2] + dz * s, ry: Math.atan2(dx, dz), zona, lastra: 0, rit: rit || 0.5 }, () => { k.st.perno = [p[0] + dx * s, p[1], p[2] + dz * s]; passo(k, nP++, rp, (this.lastre[zona] && this.lastre[zona].def.sentiero) || t); }); };
      const gradini = (a, b, za, zb, sponda) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dz), n = Math.max(4, Math.round(Math.max(len / 0.52, Math.abs(dy) / 0.3))), ry = Math.atan2(dx, dz); for (let q = 0; q < n; q++) { const e = (q + 0.5) / n, p = [a[0] + dx * e, a[1] + dy * e, a[2] + dz * e]; k.gruppo({ x: p[0], y: p[1], z: p[2], ry, zona: e < 0.5 ? za : zb, rit: 0.55 + e * 0.25 }, () => { k.st.perno = p; k.st.m = M.MATERIE ? M.MATERIE[mP] || 0 : 0; PS.f(k, Math.max(0.26, len / n), q, rp, ponte, n); }); }
        // le sponde: paletti e corda che fa pancia, oppure una ringhiera dritta. Metà va giù con una lastra, metà con l'altra
        if (sponda1 && len > 1.6) { const np = Math.max(2, Math.round(len / 1.5)), alto = sponda1 === 'corda' ? 0.78 : 0.92, su = (e, l, y) => [a[0] + dx * e + (dz / len) * l, a[1] + dy * e + y, a[2] + dz * e - (dx / len) * l];
          for (const l of [-0.74, 0.74]) for (let q = 0; q <= np; q++) { const e = q / np, p = su(e, l, 0); k.gruppo({ zona: e < 0.5 ? za : zb, rit: 0.7 }, () => { k.st.perno = p; k.gruppo({ x: p[0], y: p[1], z: p[2], ry }, () => k.box(0.1, alto + 0.08, 0.1, { y: -0.08, t: tS, linea: 0 })); if (q === np) return; const e2 = (q + 1) / np, me = (e + e2) / 2; k.tubo(sponda1 === 'corda' ? [su(e, l, alto), su(me, l, alto - 0.26), su(e2, l, alto)] : [su(e, l, alto), su(e2, l, alto)], sponda1 === 'corda' ? 0.035 : 0.05, { lati: 3, t: tS, linea: 0 }); if (sponda1 !== 'corda') k.tubo([su(e, l, alto * 0.5), su(e2, l, alto * 0.5)], 0.035, { lati: 3, t: tS, linea: 0 }); }); } }
      };
      this.passaggi.forEach((l, i) => l.forEach((j) => {
        if (j <= i) return; const a = this.lastre[i], b = this.lastre[j]; if (!a || !b) return;
        const P = [a.piazza.x, a.y, a.piazza.z], Q = [b.piazza.x, b.y, b.piazza.z], v = this.varco(i, j);
        if (v) {
          const dy = b.y - a.y, corsa = Math.min(4.4, Math.abs(dy) * 0.8), ra = 0.35 + (dy > 0 ? corsa : 0), rb = 0.35 + (dy < 0 ? corsa : 0), f = this.fessura;
          const A = [v.x - v.nx * ra, a.y, v.z - v.nz * ra], B = [v.x + v.nx * (f + rb), b.y, v.z + v.nz * (f + rb)];
          tratti(P, A, a.piazza.r * 1.02, 0.5, i); tratti(B, Q, 0.8, b.piazza.r * 1.02, j); gradini(A, B, i, j, Math.abs(dy) > 1.5); this.vie[i + '-' + j] = [P, A, B, Q];
        } else {
// una fune tesa tra due pali, con le bandierine: ci si passa appesi, e non copre niente
          const len = Math.hypot(Q[0] - P[0], Q[2] - P[2]), dx = (Q[0] - P[0]) / len, dz = (Q[2] - P[2]) / len, h = this.def.fune || 5.6, ra = a.piazza.r + 0.55, rb = b.piazza.r + 0.55, tf = this.def.bandiere || ['carta/chiaro', 'tinta/scuro'];
          // il palo che cadrebbe tra la camera e la piazza gira attorno all'anello finché è di lato: davanti alle carte non ci sta niente
          const palo = (C, ux, uz, q) => { let g = Math.atan2(ux, uz) - 0.62; g = Math.atan2(Math.sin(g), Math.cos(g)); if (Math.abs(g) < 1.15) g = (g < 0 ? -1 : 1) * 1.15; return [C[0] + Math.sin(g + 0.62) * q, C[2] + Math.cos(g + 0.62) * q]; }, pa = palo(P, dx, dz, ra), pb = palo(Q, -dx, -dz, rb);
          const A = [pa[0], a.y + h, pa[1]], B = [pb[0], b.y + h, pb[1]], tesa = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), giu = Math.min(1.5, tesa * 0.045), pt = (e) => [lerp(A[0], B[0], e), lerp(A[1], B[1], e) - Math.sin(e * Math.PI) * giu, lerp(A[2], B[2], e)], ry = Math.atan2(dx, dz);
          [[A, a, i, -0.09], [B, b, j, 0.09]].forEach(([p, z, zona, storto]) => k.gruppo({ x: p[0], y: z.y, z: p[2], ry, zona, rit: 0.6 }, () => { k.st.perno = [p[0], z.y, p[2]]; k.gruppo({ rx: storto }, () => { k.prisma(5, 0.12, 0.07, h + 0.45, { t: 'nero', linea: 0.6 }); k.prisma(5, 0.16, 0.16, 0.28, { y: h - 0.12, t: ponte, linea: 0.6 }); }); k.prisma(5, 0.42, 0.3, 0.24, { t: ponte }); }));
          for (const meta of [0, 1]) { const pts = []; for (let q = 0; q <= 5; q++) pts.push(pt(meta * 0.5 + q / 10)); k.gruppo({ zona: meta ? j : i, rit: 0.75 }, () => { k.st.perno = pts[meta ? 5 : 0]; k.tubo(pts, 0.055, { t: 'nero', lati: 3, linea: 0 }); }); }
          const nb = Math.max(2, Math.round(tesa / 2.3)); for (let q = 0; q < nb; q++) { const e = (q + 0.5) / nb, c = pt(e); k.gruppo({ x: c[0], y: c[1] - 0.04, z: c[2], ry: ry + Math.PI / 2, zona: e < 0.5 ? i : j, rit: 0.8, vento: 0.5 }, () => { k.st.perno = c; appeso(k, q, rp, tf[q % tf.length]); }); }
          this.vie[i + '-' + j] = [P, [A[0], A[1] - 2.7, A[2]], ...[0.25, 0.5, 0.75].map((e) => { const c = pt(e); c[1] -= 2.7; return c; }), [B[0], B[1] - 2.7, B[2]], Q];
        }
      }));
    }
    // il segno di ogni piazza: l'anello spezzato in otto del logo, dipinto a terra
    piazze(k) {
      this.lastre.forEach((z) => { const o = z.def, r = z.piazza.r, t = o.segno || this.def.segno || 'nero'; if (o.segno === false) return; const giro = this.rnd() * 6, f = o.fondoPiazza !== undefined ? o.fondoPiazza : this.def.fondoPiazza;
        // il pavimento della piazza ({ t, m }): consumato, con il bordo morsicato; e le tacche fuori dall'anello
        k.gruppo({ x: z.piazza.x, y: z.y, z: z.piazza.z, zona: z.i, rit: 0.25 }, () => { k.st.perno = [z.piazza.x, z.y, z.piazza.z]; const s = M.caso(this.id + 'piazza' + z.i); if (f) k.macchia(Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2, q = r * (i % 2 ? 1.03 : s.tra(0.93, 1.14)); return [Math.sin(a) * q, Math.cos(a) * q]; }), Object.assign({ alta: 0.035 }, f)); for (let i = 0; i < 24; i++) { if (s() < 0.25) continue; const a = giro + (i / 24) * Math.PI * 2; k.gruppo({ ry: a }, () => k.gruppo({ z: r * 1.07, y: 0.055 }, () => quadro(k, i % 3 ? 0.03 : 0.06, i % 3 ? 0.07 : 0.15, { t }))); } });
        for (let i = 0; i < 8; i++) { if (i === (z.i * 3) % 8) continue; k.gruppo({ x: z.piazza.x, y: z.y, z: z.piazza.z, zona: z.i, rit: 0.3 + i * 0.03 }, () => { k.st.perno = [z.piazza.x, z.y, z.piazza.z]; k.corona(r * 0.9, r * 0.985, giro + (i / 8) * Math.PI * 2 + 0.05, giro + ((i + 1) / 8) * Math.PI * 2 - 0.05, { t, alta: 0.06 }); }); } });
    }
    // la strada da una zona all'altra, come elenco di punti [x,y,z]
    via(i, j) { const v = this.vie[i + '-' + j]; if (v) return v; const w = this.vie[j + '-' + i]; if (w) return w.slice().reverse(); const a = this.lastre[i], b = this.lastre[j]; return [[a.piazza.x, a.y, a.piazza.z], [(a.piazza.x + b.piazza.x) / 2, Math.max(a.y, b.y) + 7, (a.piazza.z + b.piazza.z) / 2], [b.piazza.x, b.y, b.piazza.z]]; }
    /* ---------- per chi costruisce ---------- */
    // lavora dentro un frammento: x e z partono dal suo centro, y = 0 è il terreno. fn riceve la zona
    zona(i, fn) {
      const z = this.lastre[i], k = this.k, A = this; if (!z) return;
      const locale = z.poligono.map((p) => [p[0] - z.c[0], p[1] - z.c[1]]), pz = [z.piazza.x - z.c[0], z.piazza.z - z.c[1], z.piazza.r];
      const aiuto = { i, poligono: locale, piazza: pz, raggio: Math.max(...locale.map((p) => Math.hypot(...p))),
        dentro: (x, z2, m) => { m = m || 0; return dentro(locale, x, z2) && (!m || [0, 1, 2, 3, 4, 5, 6, 7].every((q) => dentro(locale, x + Math.sin(q * 0.785) * m, z2 + Math.cos(q * 0.785) * m))); },
        // semina dentro al frammento, fuori dalla piazza e dai sentieri; altri posti da evitare in o.evita [[x,z,r],…]
        // con o.quinta le cose alte restano dietro o ai lati della piazza, viste dall'inquadratura base: non coprono mai le pedine
        semina(o, f) { const strade = [], az = (A.L.pose.base || {}).az || 0.6, davanti = (x, y) => { const dx = x - pz[0], dz = y - pz[1]; return dx * Math.sin(az) + dz * Math.cos(az) > -0.4 && Math.abs(dx * Math.cos(az) - dz * Math.sin(az)) < pz[2] * 1.2; }; A.passaggi[i].forEach((j) => A.via(i, j).slice(0, 2).forEach((p, q, l) => { if (q) for (let s = 0; s <= 6; s++) strade.push([lerp(l[0][0], p[0], s / 6) - z.c[0], lerp(l[0][2], p[2], s / 6) - z.c[1], 0.95]); }));
          k.semina(Object.assign({ r: aiuto.raggio, n: 10 }, o, { evita: [[pz[0], pz[1], o.piazza === false ? 0 : pz[2]]].concat(o.sentieri === false ? [] : strade, o.evita || []), se: (x, y) => aiuto.dentro(x, y, o.margine != null ? o.margine : 0.7) && !(o.quinta && davanti(x, y)) && (!o.se || o.se(x, y)) }), f); },
        // tratti a pennello sul terreno: ciuffi, crepe, venature. n quanti, t tono, lungo, verso (radianti; senza, a caso)
        segni(o) { o = o || {}; aiuto.semina(Object.assign({ n: 40, passo: 0.9, margine: 0.4 }, o), (x, y, m, r) => { const g = (o.lungo || 0.8) * r.tra(0.5, 1.3), w = (o.largo || 0.09) * r.tra(0.7, 1.4), a = o.verso != null ? o.verso + r.tra(-0.2, 0.2) : r() * 6.283; k.gruppo({ x, y: 0.05, z: y, ry: a, rit: 0.4 }, () => { k.st.perno = new T.Vector3().setFromMatrixPosition(k.m).toArray(); k.triangoliDa([-w, 0, -g / 2, w * 0.6, 0, g / 2, w, 0, -g / 2, -w, 0, -g / 2, -w * 0.2, 0, g / 2, w * 0.6, 0, g / 2], { t: o.t || 'nero', linea: 0 }); }); }); } };
      k.gruppo({ x: z.c[0], y: z.y, z: z.c[1], zona: i }, () => fn(aiuto, k));
    }
    // una parte che si muove da sola (pale, treni, giostre): costruita con un kit a parte, segue il frammento quando cade
    mobile(i, o, fn) {
      const z = this.lastre[i], k = M.kit(this.id + 'm' + this.mobili.length); fn(k); const st = Object.assign(M.stato(), { uPop: this.stato.uPop, uVento: this.stato.uVento });
      const m = M.monta(this.L, k.geometria(), { stato: st, bordo: o.bordo || 2, ombra: o.ombra !== false, dove: o.dove || (z ? this.gruppi[i] : this.L.scena) }); m.position.set((z && !o.dove ? z.c[0] : 0) + (o.x || 0), (z && !o.dove ? z.y : 0) + (o.y || 0), (z && !o.dove ? z.c[1] : 0) + (o.z || 0)); m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); if (o.s) m.scale.setScalar(o.s); this.mobili.push(m); return m;
    }
    // una parola su una facciata o a terra, legata alla sua lastra
    scritta(i, testo, o) { o = o || {}; const z = this.lastre[i], w = M.parola(Object.assign({ testo, alta: 1, tono: 'carta' }, o)), m = w.mesh; m.position.set((z ? z.c[0] : 0) + (o.x || 0), (z ? z.y : 0) + (o.y || 0), (z ? z.c[1] : 0) + (o.z || 0)); m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); (z ? this.gruppi[i] : this.L.scena).add(m); this.L.roba.push(m.userData.trama); (this.parole = this.parole || []).push(w); return w; }
    acqua(i, o, fn) { const z = this.lastre[i], k = M.kit(this.id + 'a' + i); k.gruppo({ x: z ? z.c[0] : 0, y: (z ? z.y : 0) + (o.y || 0), z: z ? z.c[1] : 0, zona: z ? i : 9, rit: 0.3 }, () => { k.st.lastra = 1; fn(k); }); return M.acqua(this.L, k.geometria(), { stato: this.stato, toni: o.toni, corsa: o.corsa }); }
    /* ---------- per chi dirige ---------- */
    posto(i, n, quanti) { // dove sta la pedina n di quanti: a spirale nella piazza, mai una sull'altra
      const z = this.lastre[i]; if (!z) return [0, 0, 0]; const passo = Math.min(1.55, (z.piazza.r * 1.12) / Math.sqrt(Math.max(1, quanti - 0.4))), q = quanti === 1 ? 0 : passo * Math.sqrt(n + 0.6), a = n * 2.39996 + i * 1.3;
      return [z.piazza.x + Math.sin(a) * q, z.y, z.piazza.z + Math.cos(a) * q];
    }
    ancora(i) { const z = this.lastre[i]; return z ? [z.centro[0], z.y + (z.def.cartello != null ? z.def.cartello : 4.2), z.centro[1]] : [0, 0, 0]; }
    // quanto è alta la roba costruita in un punto, a celle di mezzo metro (-99: niente). La mappa si fa una volta sola, la prima
    // volta che serve: la regia la usa per non far passare lo sguardo dietro a un albero o a una cassa
    quota(x, z) {
      const N = 200, P = 0.5; let g = this.altezze;
      if (!g) {
        g = this.altezze = { y: new Float32Array(N * N).fill(-99), z: new Uint8Array(N * N).fill(9) }; const at = this.maglia.geometry.attributes, v = at.position.array, m = at.aMoto.array;
        for (let i = 0; i < v.length; i += 9) {
          const ax = v[i], ay = v[i + 1], az = v[i + 2], bx = v[i + 3] - ax, by = v[i + 4] - ay, bz = v[i + 5] - az, cx = v[i + 6] - ax, cy = v[i + 7] - ay, cz = v[i + 8] - az, n = Math.min(60, Math.max(1, Math.ceil(Math.max(Math.hypot(bx, bz), Math.hypot(cx, cz), Math.hypot(bx - cx, bz - cz)) / 0.35)));
          for (let a = 0; a <= n; a++) for (let b = 0; b <= n - a; b++) { const s = a / n, r = b / n, i1 = Math.floor((ax + bx * s + cx * r) / P) + N / 2, j1 = Math.floor((az + bz * s + cz * r) / P) + N / 2; if (i1 < 0 || j1 < 0 || i1 >= N || j1 >= N) continue; const q = j1 * N + i1, h = ay + by * s + cy * r; if (h > g.y[q]) { g.y[q] = h; g.z[q] = m[(i / 3) * 4 + 1]; } }
        }
      }
      const i = Math.floor(x / P) + N / 2, j = Math.floor(z / P) + N / 2; if (i < 0 || j < 0 || i >= N || j >= N) return -99; const q = j * N + i; return this.chiuse.has(g.z[q]) ? -99 : g.y[q];
    }
    // quanto è coperta una pedina alta poco più di due metri vista dal lato az, con la camera alta el (0 = si vede tutta)
    coperta(x, y, z, az, el) {
      const sx = Math.sin(az), cz = Math.cos(az), k = Math.tan(el); let s = 0;
      for (const [h, peso, l] of [[0.35, 1, 0], [0.35, 0.6, 0.6], [0.35, 0.6, -0.6], [1.3, 1.6, 0]]) for (let d = 0.7; d < 8; d += 0.45) if (this.quota(x + sx * d + cz * l, z + cz * d - sx * l) > y + h + d * k) { s += peso * (d < 4 ? 1 : 0.4); break; }
      return s;
    }
    quale(x, z) { const l = this.lastre.find((a) => dentro(a.bordo, x, z)); return l ? l.i : -1; }
    // sotto il puntatore: si prova con le quote dei frammenti, dalla più alta
    tocca(cx, cy) { const q = [...new Set(this.lastre.map((z) => z.y))].sort((a, b) => b - a); for (const y of q) { const p = M.terra(cx, cy, y); if (!p) continue; const i = this.quale(p.x, p.z); if (i >= 0 && this.lastre[i].y === y && !this.chiuse.has(i)) return i; } return -1; }
    // la zona da vicino, senza girare attorno all'isola: chi guarda non deve perdere l'orientamento
    inquadra(i, o) {
      const z = this.lastre[i], b = this.L.pose.base || {}; if (!z) return Object.assign({}, b, o);
      const giro = Math.PI * 2, d = Math.hypot(...z.centro), diff = (((Math.atan2(z.centro[0], z.centro[1]) - b.az + Math.PI) % giro) + giro) % giro - Math.PI, az = b.az + (z.def.lato != null ? z.def.lato : d > 5 ? clamp(diff, -0.62, 0.62) : 0);
      return Object.assign({ o: [lerp(z.centro[0], z.piazza.x, 0.75), z.y + 1.3, lerp(z.centro[1], z.piazza.z, 0.75)], r: z.def.distanza || 31, az, el: z.def.sguardo || 0.5, fov: 30, roll: 0, asp: 1.2, sx: 0, sy: 0, mira: z.piazza.r * 1.05 }, o);
    }
    spunta(ms) { const L = this.L; if (this.nascita) this.nascita.ferma(); this.nascita = M.anima({ ms: ms || 1500, ease: E.lin }, (k) => { this.stato.uPop.value = k; const q = clamp(k * 1.8 - 0.8, 0, 1); (this.parole || []).forEach((w) => { w.mesh.material.uniforms.uScopri.value = q; }); M.ombreNuove(L); }); return this.nascita.fine.then(() => { M.ombreNuove(L, 3); }); }
    accendi(i) {
      if (this.scelta === i) return; this.scelta = i; const u = this.stato.uZone.value, da = u.map((v) => v.y); if (this.lume) this.lume.ferma();
      this.lume = M.anima({ ms: 260, sempre: true }, (k) => { u.forEach((v, j) => { v.y = lerp(da[j], j === i ? 1 : 0, k); }); M.sporca(); });
    }
    allarme(i, v) { const u = this.stato.uZone.value[i]; if (!u || this.chiuse.has(i)) return; const a = u.z; this.scena(i, { ms: 400, sempre: true }, (k) => { u.z = lerp(a, v ? 1 : 0, k); M.sporca(); }); }
    // quello che sta succedendo a una zona, una cosa per volta: riapri() lo ferma a metà. fine dice se è arrivato in fondo
    scena(i, o, fn) { const q = (this.scene = this.scene || new Map()); if (q.has(i)) q.get(i).ferma(); const a = M.anima(o, fn); q.set(i, a); return a.fine; }
    attenua(i, v) { const u = this.stato.uZone.value[i]; if (u) { const a = u.w; M.anima({ ms: 400, sempre: true }, (k) => { u.w = lerp(a, v, k); M.sporca(); }); } }
    chiudi(i, o) {
      if (this.chiuse.has(i)) return Promise.resolve(); this.chiuse.add(i); const u = this.stato.uZone.value[i], L = this.L; if (!u) return Promise.resolve();
      const metti = (k) => { u.x = k; u.z = 0; this.cade(i, k); M.sporca(); M.ombreNuove(L, 3); };
      if (o && o.subito) { if (this.scene && this.scene.has(i)) this.scene.get(i).ferma(); metti(1); this.gruppi[i].visible = false; return Promise.resolve(); }
      return this.scena(i, { ms: 900, ease: E.lin }, (k) => { u.z = 1; if (k > 0.5) M.effetti.scossa(0.35 * k); }).then((ok) => ok && this.scena(i, { ms: 2300, ease: E.lin }, metti)).then((ok) => { if (ok) this.gruppi[i].visible = false; });
    }
    // tutta l'isola in piedi, anche se qualche pezzo stava ancora precipitando
    riapri() { if (this.scene) { this.scene.forEach((a) => a.ferma()); this.scene.clear(); } this.gruppi.forEach((g, i) => { const u = this.stato.uZone.value[i]; if (u) u.set(0, u.y, 0, 0); this.cade(i, 0); g.visible = true; }); this.chiuse.clear(); M.ombreNuove(this.L, 3); M.sporca(); }
    // le parti mobili seguono il frammento: la stessa caduta dello shader, calcolata qui
    cade(i, c) {
      const g = this.gruppi[i], q = this.stato.uPerni.value[i]; if (!g) return; if (!c) { g.matrix.identity(); g.matrixWorldNeedsUpdate = true; return; }
      const asse = new T.Vector3(Math.sin(i * 2.3 + 0.6), 0, Math.cos(i * 1.7)).normalize(); g.matrix.makeTranslation(q.x, q.y - c * c * 34, q.z).multiply(new T.Matrix4().makeRotationAxis(asse, c * c * 0.62)).multiply(new T.Matrix4().makeTranslation(-q.x, -q.y, -q.z)); g.matrixWorldNeedsUpdate = true;
    }
    // da giorno (0) a notte (1): tavolozza, direzione della luce, disco nel cielo
    ora(v, ms) {
      const L = this.L, a = L.notte, s0 = L.sole.clone(), s1 = this.soleGiorno.clone().lerp(this.soleNotte, v).normalize(); if (this.oraA) this.oraA.ferma();
      const metti = (k) => { L.notte = lerp(a, v, k); L.sole.copy(s0).lerp(s1, k).normalize(); M.ombreNuove(L, 2); this.disco(); if (this.vivo && this.vivo.ora) this.vivo.ora(L.notte); };
      if (!ms) { metti(1); return Promise.resolve(); } this.oraA = M.anima({ ms, ease: E.io }, metti); return this.oraA.fine;
    }
    // il disco nel cielo: al suo posto (tramonta e risorge col passare delle ore), oppure dietro a un punto del mondo, come una luna piena
    disco() {
      const g = this.discoGiorno, m = this.lunaDi; if (!g && !m) return; const d = g || [0, 0, 0], n = this.L.notte, u = this.cielo.material.uniforms.uDisco.value; let x = d[0], y = d[1] + Math.sin(n * Math.PI) * 0.35, r = d[2] * lerp(1, 0.72, n);
      if (m && m.k > 0.001) {
        const S = M.misure(), a = M.proietta(m.p[0], m.p[1], m.p[2], this.L), s = new T.Vector3(0, m.r, 0).applyQuaternion(this.L.camera.cam.quaternion), b = M.proietta(m.p[0] + s.x, m.p[1] + s.y, m.p[2] + s.z, this.L);
        x = lerp(x, (a.x - S.W / 2) / S.H, m.k); y = lerp(y, 0.5 - a.y / S.H, m.k); r = lerp(r, Math.hypot(b.x - a.x, b.y - a.y) / S.H, m.k);
      }
      u.set(x, y, r, 0);
    }
    // luna([x, y, z], raggio in unità del mondo, durata); senza punto il disco torna al suo posto
    luna(p, r, ms) {
      if (!p && !this.lunaDi) return; const m = this.lunaDi || (this.lunaDi = { k: 0, p: p, r: r }), da = m.k, a = p ? 1 : 0; if (p) { m.p = p; m.r = r; } if (m.anim) m.anim.ferma(); if (!ms) { m.k = a; if (!p) this.lunaDi = null; this.disco(); M.sporca(); return; }
      m.anim = M.anima({ ms, ease: E.io }, (k) => { m.k = lerp(da, a, k); this.disco(); }); m.anim.fine.then((ok) => { if (ok && !p) this.lunaDi = null; });
    }
    /* ---------- meteo: i nomi li decide il gioco, qui si guarda che cosa raccontano ---------- */
    meteo(nome) {
      const s = String(nome || '').toLowerCase(); if (s === this.tempoCheFa) return; this.tempoCheFa = s; const L = this.L;
      (this.voli || []).forEach((p) => { const a = p.userData.quanta; M.anima({ ms: 700, sempre: true }, (k) => { p.userData.quanta = a * (1 - k); }).fine.then(() => { if (p.parent) p.parent.remove(p); p.geometry.dispose(); p.material.dispose(); }); });
      this.voli = []; let neb = 0, vento = 1; const C = [];
      const usa = (re, o) => { if (re.test(s)) { if (o.nebbia) neb = Math.max(neb, o.nebbia); if (o.vento) vento = o.vento; if (o.p) C.push(o.p); return true; } return false; };
      if (!(this.vivo.meteo && this.vivo.meteo(s, (p) => C.push(p)))) {
        usa(/pioggia di petali/, { p: { tipo: 'foglie', n: 320, grande: 0.42, vel: [1.4, -2.2, 0.8], toni: ['carta', 'chiaro', 'tinta'] } }) || usa(/cenere/, { nebbia: 0.35, p: { tipo: 'neve', n: 420, grande: 0.2, vel: [0.8, -1.4, 0.3], toni: ['carta', 'nero', 'chiaro'] } }) || usa(/micrometeor/, { p: { tipo: 'pioggia', n: 130, grande: 0.5, vel: [-26, -30, 8], toni: ['carta', 'chiaro', 'tinta'] } }) || usa(/pioggia|temporale|acida/, { vento: 1.8, nebbia: 0.2, p: { tipo: 'pioggia', n: 620, grande: 0.2, vel: [-6, -44, 3], toni: ['carta', 'chiaro', 'carta'] } });
        usa(/nebbia|smog|foschia|sussurri|silenzio inquietante/, { nebbia: 0.72 }); usa(/gelata|gelida|neve/, { p: { tipo: 'neve', n: 460, grande: 0.17, vel: [0.9, -1.9, 0.5], toni: ['carta', 'carta', 'chiaro'] } });
        usa(/sabbia|tempesta accelerata/, { nebbia: 0.6, vento: 2.6, p: { tipo: 'pioggia', n: 420, grande: 0.32, vel: [-46, -4, 12], toni: ['carta', 'chiaro', 'tinta'] } }); usa(/vento/, { vento: 2.6, p: { tipo: 'foglie', n: 120, grande: 0.34, vel: [-13, -1.6, 4], toni: ['chiaro', 'nero', 'carta'] } });
        usa(/lucciole|rune|candele|neon|lanterne|folletti|astrale|aurora|eclissi/, { p: { tipo: 'lucciole', n: 190, grande: 0.22, vel: [0.3, 0.5, 0.2], toni: ['carta', 'chiaro', 'chiaro'] } }); usa(/calura|caldo|solare|rossa|sangue|raid|orda/, { p: { tipo: 'brace', n: 240, grande: 0.17, vel: [0.6, 2.6, 0.2], toni: ['chiaro', 'carta', 'tinta'] } });
        usa(/bacche/, { p: { tipo: 'foglie', n: 110, grande: 0.32, vel: [0.9, -1.7, 0.6], toni: ['carta', 'chiaro', 'tinta'] } }); usa(/leggendaria|provviste|scorte|festa|compleanno|studente|doppia fama|parata|gara|speciale/, { p: { tipo: 'coriandoli', n: 260, grande: 0.3, vel: [0.6, -3.4, 0.3], toni: ['carta', 'chiaro', 'nero'] } });
        usa(/matematica|pagelle|trimestrale|inventario|valutazione|notaio|assemblea/, { p: { tipo: 'fogli', n: 110, grande: 0.8, vel: [1.2, -2.2, 0.8], toni: ['carta', 'carta', 'chiaro', 'scuro'] } }); usa(/blackout|interferenze|server|ottici|radio/, { p: { tipo: 'pixel', n: 170, grande: 0.3, vel: [0, 4.6, 0], toni: ['carta', 'chiaro', 'nero'] } });
      }
      const n0 = L.nebbia.z, v0 = this.stato.uVento.value; M.anima({ ms: 1200, sempre: true }, (k) => { L.nebbia.z = lerp(n0, neb, k); this.stato.uVento.value = lerp(v0, vento, k); });
      C.forEach((o) => { const q = this.raggio * 2.5, p = M.polvere(L, Object.assign({ area: [q, 30, q], centro: [0, 10, 0], quanta: 0 }, o)); this.voli.push(p); M.anima({ ms: 1200, sempre: true }, (k) => { p.userData.quanta = k; }); });
    }
    aggiorna(dt, t) {
      if (this.lunaDi) this.disco();
      this.schegge.forEach((m, i) => { m.position.y = Math.sin(t * 0.5 + i * 2.1) * 0.5; m.rotation.y = Math.sin(t * 0.07 + i) * 0.06; }); if (this.vivo.aggiorna) this.vivo.aggiorna(dt, t);
    }
    libera() { if (this.oraA) this.oraA.ferma(); if (this.lume) this.lume.ferma(); }
  }
  M.Arena = Arena; M.passaggi = PASSAGGI; M.posti = POSTI;

  /* ================= registrazione ================= */
  const luogoDi = (id, def) => ({
    tinta: def.tinta != null ? def.tinta : TINTE[id], notte: null, nebbia: def.nebbia || [62, 128, 0, 5], ombra: { raggio: (def.raggio || 24) + 5, centro: [0, 0, 0] },
    pose: Object.assign({ base: { o: [0, -1.6, 0], r: 88, az: 0.62, el: 0.6, fov: 30, asp: 1.32 }, bassa: { o: [0, 0.5, 0], r: 74, az: 0.2, el: 0.3, fov: 30, asp: 1.3 }, alta: { o: [0, -1, 0], r: 92, az: 0.62, el: 1.02, fov: 30, asp: 1.2 } }, def.pose),
    crea(L) { const A = (L.arena = new Arena(L, id, def)); return { aggiorna(dt, t) { A.aggiorna(dt, t); if (L.dopo) L.dopo.forEach((f) => f(dt, t)); }, entra(da) { if (da !== L.nome && !M.ridotto) A.spunta(1600); }, libera() { A.libera(); } }; },
  });
  M.arena = (id, def) => { M.arene[id] = def; M.luogo('arena:' + id, luogoDi(id, def)); };
  // un'arena senza scenario proprio ha comunque i suoi frammenti
  M.arenaPronta = (id) => { if (M.arene[id]) return 'arena:' + id; const n = (PASSAGGI[id] || PASSAGGI.classico).length; M.arena(id, { zone: Array.from({ length: n }, (_, i) => ({ alta: (i % 3) * 0.8 })), costruisci(k, A) { A.lastre.forEach((z, i) => A.zona(i, (q) => q.semina({ n: 9 }, (x, y, m, r) => k.oggetto({ x, z: y, ry: r() * 6 }, () => k.roccia(r.tra(0.4, 1.1), { t: r() < 0.5 ? 'carta/scuro' : 'tinta/nero' }))))); } }); return 'arena:' + id; };
})(typeof window !== 'undefined' ? window : globalThis);
