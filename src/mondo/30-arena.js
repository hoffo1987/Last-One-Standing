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
        k.st.caso = r(); const v = []; M.geom2.piani(p).forEach((q) => q.forEach((i) => v.push(...cima[i]))); k.triangoliDa(v, { t });
        const fascia = (U, V, tono) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n; k.facce([[V[i], V[j], U[j], U[i]]], { t: typeof tono === 'function' ? tono() : tono }); } };
        fascia(cima, orlo, b); const q = () => (r() < 0.3 ? f2 : f); fascia(orlo, A, q); fascia(A, B, q); fascia(B, C, q);
      });
    }
    // schegge staccate che galleggiano attorno all'isola
    detriti() {
      const r = this.rnd, st = Object.assign(M.stato(), { uPop: this.stato.uPop }); this.schegge = [];
      for (let g = 0; g < 3; g++) { const k = M.kit(this.id + 'd' + g); for (let i = 0; i < 9; i++) { const a = r() * Math.PI * 2, q = this.raggio * r.tra(0.75, 1.32), y = -r.tra(3.5, 13); k.oggetto({ x: Math.sin(a) * q, y, z: Math.cos(a) * q, ry: r() * 6, rz: r.tra(-0.5, 0.5), rx: r.tra(-0.4, 0.4), s: r.tra(0.35, 1.25), rit: 0.6 + r() * 0.4 }, () => { const n = r.int(4, 6); k.prisma(n, r.tra(0.8, 1.1), 0.9, 0.35, { t: this.def.bordo || 'carta/tinta' }); k.prisma(n, 0.02, r.tra(0.8, 1), r.tra(1.4, 2.6), { y: -r.tra(1.4, 2.2), t: this.def.fianco || 'scuro/nero' }); }); }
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
      const t = this.def.sentiero || 'nero', ponte = this.def.ponte || 'carta/scuro'; this.vie = {};
      const tratti = (p, q, da, fino, zona, rit) => { const len = Math.hypot(q[0] - p[0], q[2] - p[2]), dx = (q[0] - p[0]) / (len || 1), dz = (q[2] - p[2]) / (len || 1); for (let s = da; s < len - fino; s += 1.05) k.gruppo({ x: p[0] + dx * s, y: p[1] + 0.07, z: p[2] + dz * s, ry: Math.atan2(dx, dz), zona, lastra: 0, rit: rit || 0.5 }, () => { k.st.perno = [p[0] + dx * s, p[1], p[2] + dz * s]; k.triangoliDa([-0.17, 0, -0.3, -0.12, 0, 0.3, 0.17, 0, 0.3, -0.17, 0, -0.3, 0.17, 0, 0.3, 0.12, 0, -0.3], { t, linea: 0 }); }); };
      const gradini = (a, b, za, zb, sponda) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dz), n = Math.max(4, Math.round(Math.max(len / 0.52, Math.abs(dy) / 0.3))), ry = Math.atan2(dx, dz); for (let q = 0; q < n; q++) { const e = (q + 0.5) / n, p = [a[0] + dx * e, a[1] + dy * e, a[2] + dz * e]; k.gruppo({ x: p[0], y: p[1], z: p[2], ry, zona: e < 0.5 ? za : zb, rit: 0.55 + e * 0.25 }, () => { k.st.perno = p; k.box(1.3, 0.13, Math.max(0.2, (len / n) * 0.8), { t: ponte }); if (sponda && q % 3 === 1) for (const l of [-0.62, 0.62]) k.box(0.08, 0.72, 0.08, { x: l, t: 'nero', linea: 0 }); }); } };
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
          const A = [P[0] + dx * ra, a.y + h, P[2] + dz * ra], B = [Q[0] - dx * rb, b.y + h, Q[2] - dz * rb], tesa = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), giu = Math.min(1.5, tesa * 0.045), pt = (e) => [lerp(A[0], B[0], e), lerp(A[1], B[1], e) - Math.sin(e * Math.PI) * giu, lerp(A[2], B[2], e)], ry = Math.atan2(dx, dz);
          [[A, a, i, -0.09], [B, b, j, 0.09]].forEach(([p, z, zona, storto]) => k.gruppo({ x: p[0], y: z.y, z: p[2], ry, zona, rit: 0.6 }, () => { k.st.perno = [p[0], z.y, p[2]]; k.gruppo({ rx: storto }, () => { k.prisma(5, 0.17, 0.1, h + 0.45, { t: 'nero' }); k.prisma(5, 0.2, 0.2, 0.28, { y: h - 0.12, t: ponte, linea: 0.6 }); }); k.prisma(5, 0.42, 0.3, 0.24, { t: ponte }); }));
          for (const meta of [0, 1]) { const pts = []; for (let q = 0; q <= 5; q++) pts.push(pt(meta * 0.5 + q / 10)); k.gruppo({ zona: meta ? j : i, rit: 0.75 }, () => { k.st.perno = pts[meta ? 5 : 0]; k.tubo(pts, 0.055, { t: 'nero', lati: 3, linea: 0 }); }); }
          const nb = Math.max(2, Math.round(tesa / 2.3)); for (let q = 0; q < nb; q++) { const e = (q + 0.5) / nb, c = pt(e); k.gruppo({ x: c[0], y: c[1] - 0.04, z: c[2], ry: ry + Math.PI / 2, zona: e < 0.5 ? i : j, rit: 0.8, vento: 0.5 }, () => { k.st.perno = c; k.sagoma([[-0.42, 0], [0.42, 0], [0.1, -0.95]], 0.05, { t: tf[q % tf.length], linea: 0.5 }); }); }
          this.vie[i + '-' + j] = [P, [A[0], A[1] - 2.7, A[2]], ...[0.25, 0.5, 0.75].map((e) => { const c = pt(e); c[1] -= 2.7; return c; }), [B[0], B[1] - 2.7, B[2]], Q];
        }
      }));
    }
    // il segno di ogni piazza: l'anello spezzato in otto del logo, dipinto a terra
    piazze(k) {
      this.lastre.forEach((z) => { const o = z.def, r = z.piazza.r, t = o.segno || this.def.segno || 'nero'; if (o.segno === false) return; const giro = this.rnd() * 6;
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
