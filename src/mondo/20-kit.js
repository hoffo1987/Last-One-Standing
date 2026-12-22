/* Last One Standing — il mondo 3D, kit (src/mondo/20-kit.js).
 * Il banco di lavoro degli scenari. Si costruisce con pezzi semplici (scatole, prismi, tetti, rocce, tubi, profili) e con
 * pezzi già pronti (alberi, case, palazzi, tralicci, ponti…): alla fine tutto diventa UNA geometria sola, da passare a
 * M.monta. Misure in «metri di plastico»: una lastra è larga una dozzina di unità, una pedina è alta circa 2.
 *
 *   const k = M.kit('seme');
 *   k.oggetto({ x: 3, z: -2, ry: 0.4 }, () => {            // un oggetto: spunta dal terreno tutto insieme, dal suo punto
 *     k.box(2, 1.4, 1.6, { t: 'carta' });                    // largo, alto, profondo; la base poggia a y = 0
 *     k.falda(2.4, 2, 0.9, { y: 1.4, t: 'tinta/nero' });    // t: tono in luce / tono in ombra
 *   });
 *   const geo = k.geometria();
 *
 * Opzioni comuni a ogni pezzo: x y z (posizione), rx ry rz (rotazione in radianti), s oppure sx sy sz (scala),
 * t ('luce/ombra', toni: nero scuro tinta chiaro carta cielo), linea (spessore del bordo, 0 = niente), luce (0–1: si
 * accende di notte, per finestre e lampade), vento (quanto si piega, 0–3), m (la materia disegnata sulla superficie: 'legno',
 * 'mattoni', 'lamiera'… l'elenco è in 10-inchiostro.js, M.MATERIE; si eredita dai gruppi, 'liscia' la toglie). */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const T = M.T, TONI = M.TONI;
  const AUTO = { 0: 0, 1: 0, 2: 1, 3: 2, 4: 2, 5: 1 }; // l'ombra di ogni tono, se non è scritta
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3();
  const toni = (t) => { if (Array.isArray(t)) return t; const a = String(t).split('/'); const l = TONI[a[0]] != null ? TONI[a[0]] : 2; return [l, a[1] != null && TONI[a[1]] != null ? TONI[a[1]] : AUTO[l]]; };
  const materia = (m) => (typeof m === 'number' ? m : (M.MATERIE || {})[m] || 0);
  function matrice(o) { _e.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); _q.setFromEuler(_e); const s = o.s != null ? o.s : 1; return _m.compose(_p.set(o.x || 0, o.y || 0, o.z || 0), _q, _s.set(o.sx != null ? o.sx : s, o.sy != null ? o.sy : s, o.sz != null ? o.sz : s)); }

  class Kit {
    constructor(seme) {
      this.rnd = M.caso(seme || 'kit'); this.P = []; this.N = []; this.L = []; this.Ma = []; this.To = []; this.Pe = []; this.Mo = [];
      this.m = new T.Matrix4(); this.pila = []; this.st = { t: [2, 1], linea: 1, luce: 0, vento: 0, zona: 9, lastra: 0, perno: [0, 0, 0], rit: 0, caso: 0.5, m: 0 };
    }
    get triangoli() { return this.P.length / 9; }
    /* ---------- struttura ---------- */
    gruppo(o, fn) { // sposta quello che c'è dentro; eredita tono, vento, linea se indicati
      const m0 = this.m, s0 = this.st; this.m = m0.clone().multiply(matrice(o)); this.st = Object.assign({}, s0);
      if (o.t != null) this.st.t = toni(o.t); for (const c of ['linea', 'luce', 'vento', 'zona', 'lastra', 'libero', 'aperto']) if (o[c] != null) this.st[c] = o[c];
      if (o.m != null) this.st.m = materia(o.m); if (o.rit != null) this.st.rit = o.rit;
      try { fn(this); } finally { this.m = m0; this.st = s0; } return this;
    }
    oggetto(o, fn) { // un gruppo che cresce dal proprio punto d'appoggio
      return this.gruppo(o, () => { const c = new T.Vector3().setFromMatrixPosition(this.m); this.st.perno = [c.x, c.y, c.z]; this.st.caso = this.rnd();
        if (o.rit == null) this.st.rit = M.clamp(0.25 + Math.hypot(c.x, c.z) / 60 + this.st.caso * 0.35, 0, 1); fn(this); });
    }
    /* ---------- triangoli ----------
     * v: elenco piatto di vertici, tre per triangolo, in senso antiorario visti da fuori */
    triangoliDa(v, o) {
      if (M.registra) this.nota(v, o); // solo nelle prove: tools/mondo/giunture.js
      o = o || {}; const loc = o.x || o.y || o.z || o.rx || o.ry || o.rz || o.s != null || o.sx != null || o.sy != null || o.sz != null;
      const m = loc ? new T.Matrix4().copy(this.m).multiply(matrice(o)) : this.m, e = m.elements, st = this.st;
      const t = o.t != null ? toni(o.t) : st.t, luce = o.luce != null ? o.luce : st.luce, linea = o.linea != null ? o.linea : st.linea, vento = o.vento != null ? o.vento : st.vento, mat = o.m != null ? materia(o.m) : st.m;
      const n = v.length / 3, w = new Float32Array(v.length); const specchio = m.determinant() < 0;
      for (let i = 0; i < n; i++) { const x = v[i * 3], y = v[i * 3 + 1], z = v[i * 3 + 2]; w[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; w[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; w[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
      const chiavi = new Array(n), medie = new Map(), facce = new Float32Array(v.length);
      for (let i = 0; i < n; i += 3) {
        const a = i * 3, b = specchio ? a + 6 : a + 3, c = specchio ? a + 3 : a + 6;
        const ux = w[b] - w[a], uy = w[b + 1] - w[a + 1], uz = w[b + 2] - w[a + 2], vx = w[c] - w[a], vy = w[c + 1] - w[a + 1], vz = w[c + 2] - w[a + 2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        for (let j = 0; j < 3; j++) { const q = i + j; facce[q * 3] = nx; facce[q * 3 + 1] = ny; facce[q * 3 + 2] = nz;
          const k = Math.round(w[q * 3] * 200) + ',' + Math.round(w[q * 3 + 1] * 200) + ',' + Math.round(w[q * 3 + 2] * 200); chiavi[q] = k; let g = medie.get(k); if (!g) medie.set(k, (g = [0, 0, 0, []]));
          if (!g[3].some((f) => f[0] * nx + f[1] * ny + f[2] * nz > 0.97)) { g[3].push([nx, ny, nz]); g[0] += nx; g[1] += ny; g[2] += nz; } }
      }
      const pe = st.perno, zona = st.zona;
      for (let i = 0; i < n; i += 3) for (const j of specchio ? [0, 2, 1] : [0, 1, 2]) {
        const q = i + j, g = medie.get(chiavi[q]), l = Math.hypot(g[0], g[1], g[2]) || 1;
        this.P.push(w[q * 3], w[q * 3 + 1], w[q * 3 + 2]); this.N.push(facce[q * 3], facce[q * 3 + 1], facce[q * 3 + 2]); this.L.push(g[0] / l, g[1] / l, g[2] / l); this.Ma.push(mat);
        this.To.push(t[0], t[1], luce, linea); this.Pe.push(pe[0], pe[1], pe[2], st.rit); this.Mo.push(vento, zona, st.caso, st.lastra);
      }
      return this;
    }
    // chi è questo pezzo e da dove viene: serve al controllo delle giunture (pezzi staccati, arti che finiscono nel vuoto)
    nota(v, o) { (this.pezzi = this.pezzi || []).push({ da: this.P.length / 9, n: v.length / 9, zona: this.st.zona, libero: (o && o.libero) || this.st.libero || 0, aperto: (o && o.aperto) || this.st.aperto || 0, capi: (o && o.capi) || null, riga: (new Error().stack.match(/(?:arene|scene)\/[\w-]+\.js:\d+:\d+/) || [''])[0] }); }
    // poligoni convessi: ognuno è un elenco di punti [x,y,z] in senso antiorario visto da fuori
    facce(lista, o) { const v = []; for (const f of lista) for (let i = 1; i < f.length - 1; i++) v.push(...f[0], ...f[i], ...f[i + 1]); return this.triangoliDa(v, o); }
    /* ---------- pezzi semplici (la base poggia a y = 0) ---------- */
    box(w, h, d, o) { return this.tronco(w, d, w, d, h, o); }
    // scatola che si stringe: base wb×db, cima wt×dt
    tronco(wb, db, wt, dt, h, o) { const a = wb / 2, b = db / 2, c = wt / 2, e = dt / 2; const B = [[-a, 0, b], [a, 0, b], [a, 0, -b], [-a, 0, -b]], C = [[-c, h, e], [c, h, e], [c, h, -e], [-c, h, -e]];
      return this.facce([[B[0], B[1], C[1], C[0]], [B[1], B[2], C[2], C[1]], [B[2], B[3], C[3], C[2]], [B[3], B[0], C[0], C[3]], [C[0], C[1], C[2], C[3]], [B[3], B[2], B[1], B[0]]], o); }
    // prisma a n lati, raggio sotto e sopra (0 = punta)
    prisma(n, r1, r2, h, o) { const f = [], g = (o && o.fase) || 0, B = [], C = []; for (let i = 0; i < n; i++) { const a = g + (i / n) * Math.PI * 2; B.push([Math.sin(a) * r1, 0, Math.cos(a) * r1]); C.push([Math.sin(a) * r2, h, Math.cos(a) * r2]); }
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (r2 > 0.001 && r1 > 0.001) f.push([B[i], B[j], C[j], C[i]]); else if (r1 > 0.001) f.push([B[i], B[j], [0, h, 0]]); else f.push([[0, 0, 0], C[j], C[i]]); }
      if (r2 > 0.001) f.push(C.slice()); if (r1 > 0.001) f.push(B.slice().reverse()); return this.facce(f, o); }
    cono(r, h, o) { return this.prisma((o && o.lati) || 6, r, 0, h, o); }
    cilindro(r, h, o) { return this.prisma((o && o.lati) || 8, r, r, h, o); }
    // tetto a due falde: largo w (x), lungo d (z), alto h
    falda(w, d, h, o) { const a = w / 2, b = d / 2; return this.facce([[[-a, 0, b], [a, 0, b], [0, h, b]], [[a, 0, -b], [-a, 0, -b], [0, h, -b]], [[a, 0, b], [a, 0, -b], [0, h, -b], [0, h, b]], [[-a, 0, -b], [-a, 0, b], [0, h, b], [0, h, -b]], [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b]]], o); }
    cuneo(w, h, d, o) { const a = w / 2, b = d / 2; return this.facce([[[-a, 0, b], [a, 0, b], [a, h, -b], [-a, h, -b]], [[a, 0, -b], [-a, 0, -b], [-a, h, -b], [a, h, -b]], [[a, 0, b], [a, 0, -b], [a, h, -b]], [[-a, 0, -b], [-a, 0, b], [-a, h, -b]], [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b]]], o); }
    sfera(r, o) { return this.solido(new T.IcosahedronGeometry(r, (o && o.dett) || 1), o); }
    // roccia: un solido schiacciato e ammaccato, diverso a ogni chiamata
    roccia(r, o) { const g = new T.IcosahedronGeometry(r, (o && o.dett) || 1), p = g.attributes.position, mem = {}, q = (o && o.piatta) || 0.7; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(3)).join(); const f = mem[k] || (mem[k] = 0.72 + this.rnd() * 0.5); p.setXYZ(i, p.getX(i) * f, Math.max(-r * 0.12, p.getY(i) * f * q), p.getZ(i) * f); } return this.solido(g, o); }
    solido(g, o) { const q = g.index ? g.toNonIndexed() : g; this.triangoliDa(Array.from(q.attributes.position.array), o); g.dispose(); return this; }
    // profilo ruotato attorno all'asse y: punti [raggio, altezza] dal basso in alto
    tornito(prof, n, o) { const P = (i, j) => { const a = (j / n) * Math.PI * 2; return [Math.sin(a) * prof[i][0], prof[i][1], Math.cos(a) * prof[i][0]]; }; const q = []; for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < n; j++) { const a = P(i, j), b = P(i, j + 1), c = P(i + 1, j + 1), d = P(i + 1, j); if (prof[i][0] < 0.001) q.push([a, c, d]); else if (prof[i + 1][0] < 0.001) q.push([a, b, c]); else q.push([a, b, c, d]); } return this.facce(q, o); }
    // poligono in pianta [[x,z],…] alzato di h
    estrudi(pts, h, o) { const p = area(pts) < 0 ? pts.slice().reverse() : pts, f = [], n = p.length; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; f.push([[b[0], 0, b[1]], [a[0], 0, a[1]], [a[0], h, a[1]], [b[0], h, b[1]]].reverse()); } const v = []; for (const g of f) v.push(...g[0], ...g[1], ...g[2], ...g[0], ...g[2], ...g[3]); piani(p).forEach((t) => { const a = p[t[0]], b = p[t[1]], c = p[t[2]]; v.push(a[0], h, a[1], b[0], h, b[1], c[0], h, c[1]); }); return this.triangoliDa(v, o); }
    // sagoma disegnata in verticale [[x,y],…] con uno spessore: insegne, archi, creste, merli
    sagoma(pts, sp, o) { const p = area(pts) > 0 ? pts.slice().reverse() : pts, v = [], n = p.length, a = sp / 2; for (let i = 0; i < n; i++) { const b = p[i], c = p[(i + 1) % n]; v.push(b[0], b[1], a, b[0], b[1], -a, c[0], c[1], -a, b[0], b[1], a, c[0], c[1], -a, c[0], c[1], a); } piani(p).forEach((t) => { const [x, y, z] = t.map((i) => p[i]); v.push(x[0], x[1], a, z[0], z[1], a, y[0], y[1], a, x[0], x[1], -a, y[0], y[1], -a, z[0], z[1], -a); }); return this.triangoliDa(v, o); }
    // una macchia piatta sul terreno: pozze, sentieri, piazze, ombre dipinte
    macchia(pts, o) { const p = area(pts) < 0 ? pts.slice().reverse() : pts, v = [], y = (o && o.alta) || 0.05; piani(p).forEach((t) => { const [a, b, c] = t.map((i) => p[i]); v.push(a[0], y, a[1], b[0], y, b[1], c[0], y, c[1]); }); return this.triangoliDa(v, Object.assign({ linea: 0 }, o)); }
    // un arco piatto a terra, tra due raggi e due angoli
    corona(r1, r2, a0, a1, o) { const n = Math.max(2, Math.ceil(((a1 - a0) / Math.PI) * 14)), v = [], y = (o && o.alta) || 0.05; for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * i) / n, b = a0 + ((a1 - a0) * (i + 1)) / n, p = [Math.sin(a) * r1, y, Math.cos(a) * r1], q = [Math.sin(a) * r2, y, Math.cos(a) * r2], c = [Math.sin(b) * r2, y, Math.cos(b) * r2], d = [Math.sin(b) * r1, y, Math.cos(b) * r1]; v.push(...p, ...q, ...c, ...p, ...c, ...d); } return this.triangoliDa(v, Object.assign({ linea: 0 }, o)); }
    chiazza(r, o) { const n = (o && o.lati) || 11, p = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, q = r * (0.74 + this.rnd() * 0.42); p.push([Math.sin(a) * q * ((o && o.lunga) || 1), Math.cos(a) * q]); } return this.macchia(p, o); }
    // nastro piatto lungo una linea [[x,z],…]: strade, fiumi, binari
    nastro(pts, w, o) { const v = [], y = (o && o.alta) || 0.05, L = [], R = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const q = (Array.isArray(w) ? w[i] : w) / 2; L.push([pts[i][0] + dz * q, pts[i][1] - dx * q]); R.push([pts[i][0] - dz * q, pts[i][1] + dx * q]); } for (let i = 0; i < pts.length - 1; i++) v.push(L[i][0], y, L[i][1], R[i][0], y, R[i][1], R[i + 1][0], y, R[i + 1][1], L[i][0], y, L[i][1], R[i + 1][0], y, R[i + 1][1], L[i + 1][0], y, L[i + 1][1]); return this.triangoliDa(v, Object.assign({ linea: 0 }, o)); }
    // tubo lungo una linea nello spazio [[x,y,z],…]: rami, cavi, tubature, costole
    tubo(pts, r, o) { const n = (o && o.lati) || 5, A = pts.map((p) => new T.Vector3(...p)), f = [], anelli = []; const dir = A.map((p, i) => A[Math.min(i + 1, A.length - 1)].clone().sub(A[Math.max(0, i - 1)]).normalize());
      // un solo riferimento per tutto il tubo (l'asse meno allineato), così gli anelli non si avvitano
      const su = [new T.Vector3(0, 1, 0), new T.Vector3(1, 0, 0), new T.Vector3(0, 0, 1)].map((v) => [v, Math.max(...dir.map((d) => Math.abs(d.dot(v))))]).sort((a, b) => a[1] - b[1])[0][0];
      A.forEach((p, i) => { const d = dir[i]; const x = new T.Vector3().crossVectors(su, d).normalize(), y = new T.Vector3().crossVectors(d, x); const q = Array.isArray(r) ? r[i] : r; anelli.push(Array.from({ length: n }, (_, j) => { const a = (j / n) * Math.PI * 2; return p.clone().addScaledVector(x, Math.cos(a) * q).addScaledVector(y, Math.sin(a) * q).toArray(); })); });
      for (let i = 0; i < anelli.length - 1; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n; f.push([anelli[i][j], anelli[i][k], anelli[i + 1][k], anelli[i + 1][j]]); } f.push(anelli[0].slice().reverse(), anelli[anelli.length - 1].slice()); return this.facce(f, o); }
    /* corpi modellati per sezioni: colossi, mani, creature, tronchi, scafi. anelli: elenco di anelli, tutti con lo stesso numero
     * di punti [x,y,z]; il verso lo trova da sé (il volume deve venire positivo), le due estremità si chiudono */
    pelle(anelli, o) {
      const n = anelli[0].length, v = [], tri = (a, b, c) => v.push(...a, ...b, ...c), vicini = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 1e-4;
      const quad = (a, b, c, d) => { if (!vicini(a, b) && !vicini(b, c)) tri(a, b, c); if (!vicini(c, d) && !vicini(d, a)) tri(a, c, d); };
      for (let i = 0; i < anelli.length - 1; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n; quad(anelli[i][j], anelli[i][k], anelli[i + 1][k], anelli[i + 1][j]); }
      const tappo = (l, giro) => { const c = [0, 1, 2].map((q) => l.reduce((x, y) => x + y[q], 0) / n); if (l.every((q) => vicini(q, c))) return; for (let j = 0; j < n; j++) { const a = l[j], b = l[(j + 1) % n]; if (giro) tri(c, b, a); else tri(c, a, b); } };
      if (!(o && o.aperta)) { tappo(anelli[0], true); tappo(anelli[anelli.length - 1], false); }
      if (M.registra) o = Object.assign({}, o, { capi: this.capiDi(anelli, o) });
      let vol = 0; for (let i = 0; i < v.length; i += 9) vol += v[i] * (v[i + 4] * v[i + 8] - v[i + 5] * v[i + 7]) - v[i + 1] * (v[i + 3] * v[i + 8] - v[i + 5] * v[i + 6]) + v[i + 2] * (v[i + 3] * v[i + 7] - v[i + 4] * v[i + 6]);
      if (vol < 0) for (let i = 0; i < v.length; i += 9) for (let q = 0; q < 3; q++) { const t = v[i + 3 + q]; v[i + 3 + q] = v[i + 6 + q]; v[i + 6 + q] = t; }
      return this.triangoliDa(v, o);
    }
    /* un arto: segue i punti con sezioni schiacciate. raggi: per ogni punto un numero o [largo, spesso, giro]; o.su: la direzione
     * dello spessore (se non c'è, la verticale). Con raggio 0 finisce a punta: dita, corna, lame, code, colli, mantelli */
    arto(punti, raggi, o) {
      o = o || {}; const n = o.lati || 6, fase = o.fase != null ? o.fase : Math.PI / n, A = punti.map((p) => new T.Vector3(...p)), dir = A.map((p, i) => A[Math.min(i + 1, A.length - 1)].clone().sub(A[Math.max(0, i - 1)]).normalize());
      let su = o.su ? new T.Vector3(...o.su).normalize() : new T.Vector3(0, 1, 0); if (Math.abs(dir[0].dot(su)) > 0.96) su = new T.Vector3(0, 0, 1);
      return this.pelle(A.map((p, i) => { const d = dir[i], lato = new T.Vector3().crossVectors(su, d); if (lato.lengthSq() < 0.002) lato.set(1, 0, 0); lato.normalize(); const alto = new T.Vector3().crossVectors(d, lato).normalize(); su = alto.clone();
        const r = Array.isArray(raggi) ? raggi[i] : raggi, a = Array.isArray(r) ? r[0] : r, b = Array.isArray(r) ? r[1] : r, g = Array.isArray(r) ? r[2] || 0 : 0;
        return Array.from({ length: n }, (_, j) => { const q = (j / n) * Math.PI * 2 + fase, x = Math.cos(q) * a, y = Math.sin(q) * b, c = Math.cos(g), s = Math.sin(g); return p.clone().addScaledVector(lato, x * c - y * s).addScaledVector(alto, x * s + y * c).toArray(); }); }), o);
    }
    capiDi(anelli, o) { const m = new T.Matrix4().copy(this.m).multiply(matrice(o || {})), n = anelli.length; return [anelli[0], anelli[1], anelli[n - 1], anelli[n - 2]].map((l) => l.map((p) => new T.Vector3(...p).applyMatrix4(m).toArray())); }
    // il punto p di un gruppo messo con o, letto da fuori: così un braccio finisce proprio dove comincia la sua mano
    punto(o, p) { return new T.Vector3(...p).applyMatrix4(new T.Matrix4().copy(matrice(o))).toArray(); }
    /* un membro tutto d'un pezzo: la curva morbida che passa per i punti (spalla, gomito, polso…), con i raggi in mezzo. n: quante
     * sezioni tra un punto e l'altro; gomiti e polsi vengono tondi e non c'è niente da incollare. Le altre opzioni: vedi arto */
    membro(punti, raggi, o) { o = o || {}; const n = o.n || 3, c = new T.CatmullRomCurve3(punti.map((p) => new T.Vector3(...p)), false, 'centripetal'), m = punti.length - 1, P = [], R = [], r = (i) => { const q = Array.isArray(raggi) ? raggi[i] : raggi; return Array.isArray(q) ? q : [q, q]; };
      for (let i = 0; i <= m * n; i++) { const j = Math.min(m - 1, Math.floor(i / n)), e = i / n - j, f = e * e * (3 - 2 * e), a = r(j), b = r(j + 1); P.push(c.getPoint(i / (m * n)).toArray()); R.push([M.lerp(a[0], b[0], f), M.lerp(a[1], b[1], f), M.lerp(a[2] || 0, b[2] || 0, f)]); } return this.arto(P, R, o); }
    /* una mano intera, attaccata al polso. o.polso: dov'è; o.verso: dove puntano le dita; o.dorso: da che parte guarda il dorso; o.s: lunga
     * quanto il palmo; o.lato: 1 o −1, da che parte sta il pollice. Il palmo entra nell'avambraccio e le dita entrano nel palmo: niente fessure.
     * Dentro: x verso il pollice, y verso il dorso, z verso le dita, il palmo lungo 1.
     * o.dita: quattro voci (indice → mignolo), ognuna una chiusura (0 dritta, 1 pugno) oppure i punti [x,y,z] dalla nocca alla punta;
     * o.pollice: una chiusura o i punti; o.apre: quanto si allargano; o.grosse: spessore delle dita; o.t, o.tDita, o.unghie (tono), o.lati.
     * o.finite(k, dita): per aggiungere anelli, cuciture, nocche; dita[i] = { p: punti, r: raggi }, l'ultimo è il pollice */
    mano(o) {
      const V = (p) => new T.Vector3(...p), z = V(o.verso).normalize(), x0 = new T.Vector3().crossVectors(V(o.dorso), z).normalize(), y = new T.Vector3().crossVectors(z, x0), l = o.lato || 1, e = new T.Euler().setFromRotationMatrix(new T.Matrix4().makeBasis(x0, y, z), 'YXZ'), s = o.s || 1, g = o.grosse || 1, t = o.t || 'carta/tinta', nd = o.lati || 6;
      return this.gruppo({ x: o.polso[0], y: o.polso[1], z: o.polso[2], rx: e.x, ry: e.y, rz: e.z, s }, () => {
        const w = o.largo || 1, dita = [];
        this.arto([[0, 0, -0.42], [0, 0, -0.05], [l * 0.02, 0.01, 0.3], [l * 0.01, 0.01, 0.72], [0, 0, 1.02]], [[0.25 * w, 0.2], [0.27 * w, 0.2], [0.43 * w, 0.23], [0.51 * w, 0.2], [0.47 * w, 0.13]], { t, lati: 10, fase: 0, su: [0, 1, 0] });
        const NX = [0.36, 0.12, -0.125, -0.355], NZ = [0.94, 1.02, 0.98, 0.86], LU = [0.94, 1.06, 0.98, 0.76], R = [0.135, 0.142, 0.136, 0.118];
        const dito = (p, r) => { // sezioni più fitte alle giunture: la piega resta piena anche a pugno chiuso
          const P = [], Q = []; p.forEach((q, i) => { if (!i || i === p.length - 1) { P.push(q); Q.push(r[i]); return; } const a = p[i - 1], b = p[i + 1], k = 0.2; P.push(q.map((v, j) => v + (a[j] - v) * k), q.map((v, j) => v + (b[j] - v) * k)); Q.push(r[i], r[i] * 0.97); });
          const n = p.length, a = p[n - 1], b = p[n - 2], d = V(a).sub(V(b)).normalize(); P.push(V(a).addScaledVector(d, r[n - 1] * 0.55).toArray()); Q.push(r[n - 1] * 0.5); this.arto(P, Q, { t: o.tDita || t, lati: nd, su: [0, 1, 0] });
          if (o.unghie) { const su = V([0, 1, 0]).addScaledVector(d, -d.y); if (su.lengthSq() < 0.01) su.set(0, 0, -1).addScaledVector(d, d.z); su.normalize(); const c = V(a).addScaledVector(d, -r[n - 1] * 0.2).addScaledVector(su, r[n - 1] * 0.62); this.arto([c.clone().addScaledVector(d, -r[n - 1] * 0.5).toArray(), c.clone().addScaledVector(d, r[n - 1] * 0.6).toArray(), c.clone().addScaledVector(d, r[n - 1] * (o.artigli || 1)).toArray()], [[r[n - 1] * 0.62, r[n - 1] * 0.4], [r[n - 1] * 0.6, r[n - 1] * 0.36], [r[n - 1] * 0.2, r[n - 1] * 0.1]], { t: o.unghie, lati: 5, su: su.toArray(), linea: 0.6 }); }
          dita.push({ p, r }); };
        for (let i = 0; i < 4; i++) { const r = [1.02, 1.08, 1.04, 0.92, 0.8].map((q) => q * R[i] * g), d = (o.dita || [])[i], x = NX[i] * l * w, base = [x * 0.94, -0.01, NZ[i] - 0.3];
          if (Array.isArray(d)) { dito([base, ...d], [base, ...d].map((_, j) => r[Math.min(4, j)])); continue; }
          const c = d || 0, a = [0.12 + c * 1.35, c * 1.6, c * 1.15], ap = (o.apre != null ? o.apre : 0.16) * (1 - c * 0.7) * (1.5 - i) * l, p = [base, [x, 0.02, NZ[i]]]; let g0 = 0, q = p[1]; for (let j = 0; j < 3; j++) { g0 += a[j]; const h = LU[i] * [0.45, 0.31, 0.24][j], f = Math.cos(g0) * h; q = [q[0] + Math.sin(ap) * f, q[1] - Math.sin(g0) * h, q[2] + Math.cos(ap) * f]; p.push(q); } dito(p, r); }
        const c = Array.isArray(o.pollice) ? 0 : o.pollice || 0, po = Array.isArray(o.pollice) ? o.pollice : [[l * 0.52 * w, -0.1 - c * 0.12, 0.46], [l * (0.72 - c * 0.42), -0.18 - c * 0.24, 0.82], [l * (0.76 - c * 0.78), -0.24 - c * 0.32, 1.12 - c * 0.12]];
        dito([[l * 0.12, -0.03, 0.08], ...po], [0.17, 0.185, 0.155, 0.125, 0.11].map((q) => q * g)); if (o.finite) o.finite(this, dita);
      });
    }
    /* una figura affettata: profilo [[y, rx, rz, cx, cz], …] dal basso in alto, tagliato in n lastre staccate. o.pieno: quanta
     * parte del passo è lastra (0–1); o.tono(i, e): tono di ogni lastra, e: quota da 0 a 1 */
    fette(profilo, n, o) {
      o = o || {}; const y0 = profilo[0][0], y1 = profilo[profilo.length - 1][0], passo = (y1 - y0) / n, h = passo * (o.pieno != null ? o.pieno : 0.72);
      for (let i = 0; i < n; i++) { const y = y0 + (i + 0.5) * passo; let j = 0; while (j < profilo.length - 2 && profilo[j + 1][0] < y) j++; const a = profilo[j], b = profilo[j + 1], q = M.clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1), v = [1, 2, 3, 4].map((c) => M.lerp(a[c] || 0, b[c] || 0, q)); if (v[0] < 0.02 || v[1] < 0.02) continue;
        const m = o.lati || 10, pts = Array.from({ length: m }, (_, c) => { const g = (c / m) * Math.PI * 2 + (o.fase || 0); return [Math.sin(g) * v[0] + v[2], Math.cos(g) * v[1] + v[3]]; }); this.estrudi(pts, h, { y: y - h / 2, t: o.tono ? o.tono(i, (i + 0.5) / n) : o.t, luce: typeof o.luce === 'function' ? o.luce(i, (i + 0.5) / n) : o.luce, linea: o.linea }); }
      return this;
    }
    anello(r, sp, o) { return this.solido(new T.TorusGeometry(r, sp, (o && o.lati) || 5, (o && o.giri) || 14, (o && o.arco) || Math.PI * 2), o); }
    // arco di pietra: due piedi e una volta, luce w, alto h
    arco(w, h, sp, o) { const e = [], n = 8, r = w / 2, R = r + sp; for (let i = 0; i <= n; i++) { const a = Math.PI - (i / n) * Math.PI; e.push([Math.cos(a) * R, h - r + Math.sin(a) * R]); } const i = []; for (let j = 0; j <= n; j++) { const a = (j / n) * Math.PI; i.push([Math.cos(a) * r, h - r + Math.sin(a) * r]); } return this.sagoma([[-R, 0], ...e, [R, 0], [r, 0], ...i, [-r, 0]], (o && o.prof) || sp, o); }

    /* ---------- pezzi già pronti ---------- */
    pino(h, o) { o = o || {}; const t = o.t || 'tinta/nero'; return this.oggetto(Object.assign({ vento: 0.7 }, o, { t }), () => { this.prisma(5, h * 0.05, h * 0.035, h * 0.3, { t: 'nero' }); const n = h > 3 ? 4 : 3; for (let i = 0; i < n; i++) { const k = i / n; this.cono(h * (0.27 - k * 0.17), h * 0.4, { y: h * (0.18 + k * 0.56), lati: 6, ry: i * 0.5, t }); } }); }
    chioma(h, o) { o = o || {}; const t = o.t || 'tinta/scuro'; return this.oggetto(Object.assign({ vento: 0.5 }, o, { t }), () => { this.tubo([[0, 0, 0], [h * 0.04, h * 0.3, 0], [-h * 0.02, h * 0.55, h * 0.03]], [h * 0.06, h * 0.045, h * 0.03], { t: 'nero' }); this.roccia(h * 0.32, { y: h * 0.62, piatta: 0.85, t }); this.roccia(h * 0.2, { x: h * 0.2, y: h * 0.5, z: h * 0.08, t }); this.roccia(h * 0.18, { x: -h * 0.18, y: h * 0.56, z: -h * 0.06, t }); }); }
    secco(h, o) { o = o || {}; const r = this.rnd; return this.oggetto(Object.assign({ vento: 0.3 }, o), () => { const t = o.t || 'nero'; this.tubo([[0, 0, 0], [h * 0.05, h * 0.35, 0.02], [-h * 0.04, h * 0.7, 0], [h * 0.03, h, 0]], [h * 0.055, h * 0.04, h * 0.025, 0.02], { t }); for (let i = 0; i < 5; i++) { const y = h * (0.38 + i * 0.12), a = i * 2.4 + r(), l = h * (0.34 - i * 0.04); this.tubo([[0, y, 0], [Math.sin(a) * l * 0.55, y + l * 0.35, Math.cos(a) * l * 0.55], [Math.sin(a + 0.3) * l, y + l * 0.95, Math.cos(a + 0.3) * l]], [h * 0.026, h * 0.016, 0.012], { t, lati: 4 }); } }); }
    palma(h, o) { o = o || {}; return this.oggetto(Object.assign({ vento: 0.9 }, o), () => { this.tubo([[0, 0, 0], [h * 0.06, h * 0.4, 0], [h * 0.16, h * 0.75, 0], [h * 0.3, h, 0]], [h * 0.05, h * 0.036, h * 0.03, h * 0.026], { t: o.tronco || 'nero' }); for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; this.gruppo({ x: h * 0.3, y: h, ry: a }, () => this.facce([[[0, 0, -0.06], [0, 0.05, 0.06], [h * 0.22, h * 0.09, h * 0.09], [h * 0.22, h * 0.09, -h * 0.09]].reverse(), [[h * 0.22, h * 0.09, -h * 0.09], [h * 0.22, h * 0.09, h * 0.09], [h * 0.46, -h * 0.1, 0]].reverse(), [[0, 0, -0.06], [0, 0.05, 0.06], [h * 0.22, h * 0.09, h * 0.09], [h * 0.22, h * 0.09, -h * 0.09]].map((p) => [p[0], p[1] - 0.05, p[2]]), [[h * 0.22, h * 0.04, -h * 0.09], [h * 0.22, h * 0.04, h * 0.09], [h * 0.46, -h * 0.12, 0]]], { t: o.t || 'tinta/nero' })); } }); }
    cespuglio(r, o) { return this.oggetto(Object.assign({ vento: 0.4 }, o), () => { this.roccia(r, { piatta: 0.8, t: (o && o.t) || 'tinta/scuro' }); this.roccia(r * 0.6, { x: r * 0.7, z: r * 0.2, t: (o && o.t) || 'tinta/scuro' }); }); }
    // una griglia di finestre su una facciata: davanti a z = d/2 (usare ry per le altre facce)
    finestre(w, h, o) { o = o || {}; const nx = o.nx || Math.max(1, Math.round(w / 0.7)), ny = o.ny || Math.max(1, Math.round(h / 0.9)), a = o.larga || 0.34, b = o.alta || 0.46, q = o.accese != null ? o.accese : 0.55; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) this.box(a, b, 0.08, { x: (i + 0.5) * (w / nx) - w / 2, y: (o.y || 0) + (j + 0.5) * (h / ny) - b / 2, z: o.z || 0, t: o.t || 'nero', linea: 0, luce: this.rnd() < q ? 1 : 0 }); return this; }
    casa(o) { o = o || {}; const w = o.w || 2, d = o.d || 1.7, h = o.h || 1.3; return this.oggetto(o, () => { this.box(w, h, d, { t: o.muro || 'carta/tinta' }); this.falda(w * 1.22, d * 1.16, o.tetto || h * 0.75, { y: h, t: o.copertura || 'tinta/nero' }); this.box(w * 0.2, h * 0.62, 0.1, { z: d / 2, t: 'nero', linea: 0 }); this.finestre(w * 0.86, h * 0.5, { nx: 2, ny: 1, y: h * 0.42, z: d / 2 + 0.01, accese: 0.8 }); [Math.PI / 2, -Math.PI / 2].forEach((a) => this.gruppo({ ry: a }, () => this.finestre(d * 0.8, h * 0.5, { nx: 2, ny: 1, y: h * 0.38, z: w / 2 + 0.01 }))); if (o.camino !== false) this.box(0.24, 0.8, 0.24, { x: w * 0.26, y: h + 0.15, z: -d * 0.2, t: 'nero' }); }); }
    palazzo(o) { o = o || {}; const w = o.w || 2.4, d = o.d || 2.2, h = o.h || 6; return this.oggetto(o, () => { this.box(w, h, d, { t: o.muro || 'scuro/nero' }); this.box(w * 1.06, 0.18, d * 1.06, { y: h, t: o.bordo || 'tinta/scuro' }); for (let i = 0; i < 4; i++) { const l = i % 2 ? d : w, z = (i % 2 ? w : d) / 2 + 0.01; this.gruppo({ ry: (i * Math.PI) / 2 }, () => this.finestre(l * 0.88, h * 0.86, { y: h * 0.07, z, accese: o.accese != null ? o.accese : 0.5, t: o.vetri || 'nero' })); } if (o.tetto !== false) { this.box(w * 0.3, 0.6, d * 0.3, { x: w * 0.18, y: h + 0.18, z: -d * 0.16, t: 'nero' }); if (h > 5) this.prisma(4, 0.05, 0.02, h * 0.28, { x: -w * 0.22, y: h + 0.18, z: d * 0.2, t: 'nero' }); } }); }
    torre(r, h, o) { o = o || {}; const n = o.lati || 8; return this.oggetto(o, () => { this.prisma(n, r * 1.12, r, h, { t: o.muro || 'carta/scuro' }); this.prisma(n, r * 1.25, r * 1.3, h * 0.08, { y: h, t: o.bordo || 'tinta/nero' }); if (o.merli) for (let i = 0; i < n; i += 1) { const a = ((i + 0.5) / n) * Math.PI * 2; this.box(r * 0.34, h * 0.09, r * 0.22, { x: Math.sin(a) * r * 1.15, z: Math.cos(a) * r * 1.15, y: h * 1.08, ry: a, t: o.muro || 'carta/scuro' }); } else this.prisma(n, r * 1.42, 0, r * (o.punta || 2.2), { y: h * 1.08, t: o.copertura || 'tinta/nero' }); for (let i = 0; i < 3; i++) this.gruppo({ ry: i * 2.1 }, () => this.box(r * 0.26, r * 0.5, 0.1, { y: h * (0.45 + i * 0.14), z: r * 1.02, t: 'nero', linea: 0, luce: 1 })); }); }
    colonna(r, h, o) { o = o || {}; return this.oggetto(o, () => { this.box(r * 2.8, r * 0.7, r * 2.8, { t: o.t || 'carta/tinta' }); this.prisma(8, r, r * 0.86, h, { y: r * 0.7, t: o.t || 'carta/tinta' }); if (!o.rotta) this.box(r * 2.8, r * 0.7, r * 2.8, { y: h + r * 0.7, t: o.t || 'carta/tinta' }); }); }
    traliccio(h, o) { o = o || {}; const w = o.w || h * 0.2; return this.oggetto(o, () => { const t = o.t || 'nero', g = (y) => w * (1 - y / h * 0.72); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) this.tubo([[a * w, 0, b * w], [a * g(h) , h, b * g(h)]], h * 0.014, { t, lati: 4 }); for (let i = 0; i < 4; i++) { const y = (h * i) / 4, y2 = (h * (i + 1)) / 4, p = g(y), q = g(y2); for (let l = 0; l < 4; l++) this.gruppo({ ry: (l * Math.PI) / 2 }, () => { this.tubo([[-p, y, p], [q, y2, q]], h * 0.008, { t, lati: 3 }); this.tubo([[p, y, p], [-q, y2, q]], h * 0.008, { t, lati: 3 }); }); } }); }
    cassa(s, o) { return this.oggetto(Object.assign({}, o), () => { this.box(s, s * 0.8, s, { t: (o && o.t) || 'carta/tinta' }); this.box(s * 1.05, s * 0.12, s * 1.05, { y: s * 0.32, t: 'nero', linea: 0 }); }); }
    barile(r, o) { return this.oggetto(Object.assign({}, o), () => { this.prisma(8, r, r, r * 2.4, { t: (o && o.t) || 'tinta/nero' }); this.prisma(8, r * 1.06, r * 1.06, r * 0.2, { y: r * 1.1, t: 'nero', linea: 0 }); }); }
    tenda(w, h, o) { o = o || {}; return this.oggetto(o, () => { this.falda(w, w * 1.1, h, { t: o.t || 'tinta/nero' }); this.sagoma([[-w * 0.14, 0], [w * 0.14, 0], [0, h * 0.7]], 0.06, { z: w * 0.56, t: 'nero', linea: 0, luce: 0.7 }); }); }
    lapide(o) { o = o || {}; const h = o.h || 0.9; return this.oggetto(Object.assign({}, o, { rz: (o.rz || 0) + (this.rnd() - 0.5) * 0.24 }), () => { this.sagoma([[-0.28, 0], [0.28, 0], [0.28, h * 0.66], [0.17, h * 0.92], [0, h], [-0.17, h * 0.92], [-0.28, h * 0.66]], 0.16, { t: o.t || 'carta/scuro' }); }); }
    lampione(h, o) { o = o || {}; return this.oggetto(o, () => { this.tubo([[0, 0, 0], [0, h * 0.86, 0], [h * 0.06, h * 0.97, 0], [h * 0.24, h, 0]], h * 0.02, { t: 'nero', lati: 4 }); this.prisma(6, h * 0.075, h * 0.03, h * 0.07, { x: h * 0.24, y: h * 0.93, t: 'chiaro/tinta', luce: 1 }); }); }
    bandiera(h, o) { o = o || {}; return this.oggetto(Object.assign({ vento: 1.4 }, o), () => { this.tubo([[0, 0, 0], [0, h, 0]], h * 0.016, { t: 'nero', lati: 4, vento: 0 }); this.sagoma([[0, h * 0.98], [h * 0.42, h * 0.84], [0, h * 0.68]], 0.05, { t: o.t || 'tinta/scuro' }); }); }
    recinto(pts, o) { o = o || {}; const h = o.h || 0.7; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / (o.passo || 0.9))), a = Math.atan2(bx - ax, bz - az); for (let j = 0; j <= n; j++) { const q = j / n; if (o.buchi && this.rnd() < o.buchi) continue; this.oggetto({ x: M.lerp(ax, bx, q), z: M.lerp(az, bz, q), ry: a }, () => { this.box(0.12, h, 0.12, { t: o.t || 'nero' }); if (j < n) { this.box(0.06, 0.08, l / n, { y: h * 0.72, z: l / n / 2, t: o.t || 'nero', linea: 0.6 }); this.box(0.06, 0.08, l / n, { y: h * 0.38, z: l / n / 2, t: o.t || 'nero', linea: 0.6 }); } }); } } return this; }
    muro(pts, h, sp, o) { o = o || {}; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az); this.oggetto({ x: (ax + bx) / 2, z: (az + bz) / 2, ry: Math.atan2(bx - ax, bz - az) }, () => { this.box(sp, h, l, { t: o.t || 'carta/scuro' }); if (o.merli) { const n = Math.max(2, Math.round(l / 0.8)); for (let j = 0; j < n; j += 2) this.box(sp * 1.1, 0.3, l / n, { y: h, z: (j + 0.5) * (l / n) - l / 2, t: o.t || 'carta/scuro' }); } }); } return this; }
    scala(w, h, d, n, o) { for (let i = 0; i < n; i++) this.box(w, (h * (i + 1)) / n, d / n, Object.assign({}, o, { z: ((o && o.z) || 0) + d / 2 - (i + 0.5) * (d / n) })); return this; }
    /* ---------- pezzi da dettaglio ----------
     * Piccoli e leggeri: si attaccano alle cose grandi o si posano accanto a loro. Tra parentesi i triangoli. */
    // una piastra appoggiata a una faccia (davanti a z = 0), senza il dietro: pannelli, targhe, toppe, sportelli (10)
    placca(w, h, d, o) { const a = w / 2; return this.facce([[[-a, 0, d], [a, 0, d], [a, h, d], [-a, h, d]], [[a, 0, d], [a, 0, 0], [a, h, 0], [a, h, d]], [[-a, 0, 0], [-a, 0, d], [-a, h, d], [-a, h, 0]], [[-a, h, d], [a, h, d], [a, h, 0], [-a, h, 0]], [[-a, 0, 0], [a, 0, 0], [a, 0, d], [-a, 0, d]]], o); }
    // un segno piatto su una faccia verticale, z = 0: righe, macchie, scrostature, numeri a mano (n - 2)
    segno(pts, o) { return this.facce([area(pts) > 0 ? pts.map((p) => [p[0], p[1], 0]).reverse() : pts.map((p) => [p[0], p[1], 0])], Object.assign({ linea: 0 }, o)); }
    // una fila di borchie quadrate tra due punti [x,y] di una faccia (2 l'una)
    borchie(a, b, n, r, o) { r = r || 0.06; for (let i = 0; i < n; i++) { const q = n > 1 ? i / (n - 1) : 0.5, x = M.lerp(a[0], b[0], q), y = M.lerp(a[1], b[1], q); this.facce([[[x - r, y, 0.02], [x, y - r, 0.02], [x + r, y, 0.02], [x, y + r, 0.02]]], Object.assign({ t: 'nero', linea: 0 }, o)); } return this; }
    // una crepa a terra che si apre in rami (pochi): s quanto è lunga
    crepa(s, o) { const r = this.rnd; return this.gruppo(Object.assign({ y: 0.05 }, o), () => { const ramo = (x, z, a, l, w, n) => { const p = [[x, z]]; for (let i = 1; i <= 4; i++) { a += r.tra(-0.6, 0.6); x += Math.sin(a) * l / 4; z += Math.cos(a) * l / 4; p.push([x, z]); if (n && i === 2) ramo(x, z, a + (r() < 0.5 ? 0.9 : -0.9), l * 0.5, w * 0.6, n - 1); } this.nastro(p, [w * 0.6, w, w * 0.8, w * 0.5, 0], { t: (o && o.t) || 'nero', alta: 0 }); }; ramo(0, 0, 0, s, s * 0.07, 2); }); }
    // una pozza: bordo e specchio, con un riflesso (~30)
    pozza(r, o) { o = o || {}; return this.gruppo(Object.assign({ y: 0 }, o, { t: null }), () => { const n = 10, p = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, q = r * (0.7 + this.rnd() * 0.42); return [Math.sin(a) * q * 1.3, Math.cos(a) * q]; }); this.macchia(p, { alta: 0.045, t: o.orlo || 'nero' }); this.macchia(p.map((v) => [v[0] * 0.86, v[1] * 0.84]), { alta: 0.055, t: o.t || 'tinta/scuro', luce: o.luce }); this.macchia([[-r * 0.6, -r * 0.1], [-r * 0.3, r * 0.16], [r * 0.5, -r * 0.24], [r * 0.2, -r * 0.34]], { alta: 0.065, t: o.riflesso || 'carta' }); }); }
    // macerie: qualche sasso squadrato e schegge attorno (12–14 l'uno)
    macerie(r, n, o) { o = o || {}; const q = this.rnd; return this.gruppo(o, () => { for (let i = 0; i < n; i++) { const a = q() * 6.28, d = Math.sqrt(q()) * r, s = q.tra(0.14, 0.46) * (1.25 - (d / r) * 0.6); this.oggetto({ x: Math.sin(a) * d, z: Math.cos(a) * d, y: -0.05, ry: q() * 6, rz: q.tra(-0.4, 0.4) }, () => this.tronco(s, s * q.tra(0.7, 1.4), s * 0.7, s * 0.8, s * q.tra(0.5, 1), { t: i % 3 ? o.t || 'carta/tinta' : 'tinta/nero', linea: 0.7 })); } }); }
    // un ciuffo d'erba o di spine (2 a lama)
    ciuffo(h, o) { o = o || {}; const n = o.n || 5; return this.oggetto(Object.assign({ vento: 1 }, o), () => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + this.rnd(), l = h * this.rnd.tra(0.6, 1.1), w = h * 0.1, dx = Math.sin(a), dz = Math.cos(a), P = [dx * h * 0.08 - dz * w, 0, dz * h * 0.08 + dx * w], R = [dx * h * 0.08 + dz * w, 0, dz * h * 0.08 - dx * w], C = [dx * h * 0.42, l, dz * h * 0.42]; this.facce([[P, R, C], [R, P, C]], { t: o.t || 'tinta/nero', linea: 0 }); } }); }
    fungo(h, o) { o = o || {}; return this.oggetto(o, () => { this.prisma(5, h * 0.14, h * 0.1, h * 0.6, { t: 'carta/tinta', linea: 0.7 }); this.tornito([[h * 0.46, h * 0.5], [h * 0.4, h * 0.72], [h * 0.16, h * 0.96], [0, h]], 7, { t: o.t || 'tinta/nero' }); }); }
    // un cavo che fa pancia tra due punti [x,y,z] (6 a tratto)
    cavo(a, b, giu, r, o) { const n = (o && o.tratti) || 5, p = []; for (let i = 0; i <= n; i++) { const q = i / n; p.push([M.lerp(a[0], b[0], q), M.lerp(a[1], b[1], q) - Math.sin(q * Math.PI) * giu, M.lerp(a[2], b[2], q)]); } return this.tubo(p, r || 0.05, Object.assign({ t: 'nero', lati: 3, linea: 0 }, o)); }
    // edera, crepe d'umido, rovi: un ramo che sale sulla faccia z = 0 con le foglie (2 a foglia)
    rampicante(h, o) { o = o || {}; const r = this.rnd; return this.gruppo(o, () => { let x = 0; const p = [[0, 0]]; for (let i = 1; i <= 6; i++) { x += r.tra(-0.16, 0.16) * h; p.push([x, (h * i) / 6]); } for (let i = 0; i < 6; i++) { const [a, b] = p[i], [c, d] = p[i + 1]; this.segno([[a - 0.04, b], [a + 0.04, b], [c + 0.03, d], [c - 0.03, d]], { z: 0.03, t: 'nero' }); for (const l of [-1, 1]) { const f = h * r.tra(0.07, 0.13), y = M.lerp(b, d, r()); this.facce([[[a, y, 0.05], [a + l * f, y - f * 0.4, 0.09], [a + l * f * 1.7, y + f * 0.2, 0.05], [a + l * f * 0.9, y + f * 0.7, 0.05]]], { t: o.t || 'tinta/nero', linea: 0 }); this.facce([[[a, y, 0.05], [a + l * f * 0.9, y + f * 0.7, 0.05], [a + l * f * 1.7, y + f * 0.2, 0.05], [a + l * f, y - f * 0.4, 0.09]]], { t: o.t || 'tinta/nero', linea: 0 }); } } }); }
    // un foglio o un volantino a terra, con le righe scritte (6)
    foglio(s, o) { const a = s * 0.38, b = s * 0.5; return this.gruppo(Object.assign({ y: 0.06, ry: this.rnd() * 6 }, o, { t: null }), () => { this.facce([[[-a, 0, b], [a, 0, b], [a, 0.02, -b], [-a, s * 0.1, -b]], [[-a, s * 0.1, -b], [a, 0.02, -b], [a, 0, b], [-a, 0, b]]], { t: (o && o.t) || 'carta/chiaro', m: 'scritta', linea: 0 }); this.facce([[[-a * 1.1, -0.02, b * 1.08], [a * 1.1, -0.02, b * 1.08], [a * 1.1, 0, -b * 1.08], [-a * 1.1, s * 0.07, -b * 1.08]]], { t: 'nero', linea: 0 }); }); }
    libro(w, h, d, o) { o = o || {}; return this.gruppo(Object.assign({}, o, { t: null }), () => { this.box(w, h * 0.16, d, { t: o.t || 'tinta/nero' }); this.box(w * 0.94, h * 0.68, d * 0.92, { x: w * 0.02, y: h * 0.16, t: 'carta/chiaro', m: 'tratti', linea: 0.5 }); this.box(w, h * 0.16, d, { y: h * 0.84, t: o.t || 'tinta/nero' }); }); }
    candela(h, o) { return this.oggetto(Object.assign({}, o), () => { this.prisma(6, h * 0.2, h * 0.16, h * 0.7, { t: 'carta/tinta', linea: 0.7 }); this.prisma(4, h * 0.09, 0, h * 0.34, { y: h * 0.74, t: 'chiaro/tinta', luce: 1, linea: 0.5 }); }); }
    bottiglia(h, o) { o = o || {}; return this.oggetto(o, () => { this.tornito([[h * 0.16, 0], [h * 0.17, h * 0.52], [h * 0.06, h * 0.7], [h * 0.06, h * 0.94], [0, h * 0.94]], 6, { t: o.t || 'tinta/nero', linea: 0.8 }); this.prisma(6, h * 0.18, h * 0.18, h * 0.22, { y: h * 0.18, t: 'carta/chiaro', linea: 0 }); }); }
    // un cartello su palo: forma 'tondo' | 'triangolo' | 'freccia' | 'quadro'
    cartello(h, o) { o = o || {}; const q = h * 0.24, f = { tondo: Array.from({ length: 10 }, (_, i) => [Math.sin(i * 0.6283) * q, Math.cos(i * 0.6283) * q]), triangolo: [[-q * 1.1, -q * 0.8], [q * 1.1, -q * 0.8], [0, q]], freccia: [[-q * 1.4, -q * 0.5], [q * 0.8, -q * 0.5], [q * 1.5, 0], [q * 0.8, q * 0.5], [-q * 1.4, q * 0.5]], quadro: [[-q, -q], [q, -q], [q, q], [-q, q]] }[o.forma || 'quadro']; return this.oggetto(o, () => { this.box(h * 0.05, h * 0.8, h * 0.05, { t: 'nero', linea: 0.5 }); this.gruppo({ y: h * 0.84, z: h * 0.05 }, () => { this.sagoma(f, 0.07, { t: o.t || 'carta/tinta' }); this.sagoma(f.map((p) => [p[0] * 0.72, p[1] * 0.72]), 0.02, { z: 0.05, t: o.segno || 'nero', linea: 0 }); }); }); }
    // grata o tombino a terra: cornice e sbarre (~20)
    tombino(r, o) { return this.gruppo(Object.assign({ y: 0 }, o), () => { this.prisma(10, r, r * 0.96, 0.08, { t: 'carta/tinta', linea: 0.7 }); this.prisma(10, r * 0.8, r * 0.8, 0.02, { y: 0.08, t: 'nero', linea: 0 }); for (let i = -2; i <= 2; i++) { const l = Math.sqrt(0.6 - (i * 0.28) ** 2) * r; this.facce([[[-l, 0.115, i * r * 0.28 + 0.05 * r], [l, 0.115, i * r * 0.28 + 0.05 * r], [l, 0.115, i * r * 0.28 - 0.05 * r], [-l, 0.115, i * r * 0.28 - 0.05 * r]]], { t: 'tinta', linea: 0 }); } }); }
    // una tubatura lungo i punti, con le flange a ogni giunto
    tubatura(pts, r, o) { o = o || {}; this.tubo(pts, r, Object.assign({ lati: 6 }, o)); const V = pts.map((p) => new T.Vector3(...p)); V.forEach((p, i) => { const d = V[Math.min(i + 1, V.length - 1)].clone().sub(V[Math.max(0, i - 1)]).normalize().multiplyScalar(r * 0.35); this.tubo([p.clone().sub(d).toArray(), p.clone().add(d).toArray()], r * 1.35, { lati: 6, t: o.giunti || 'nero', linea: 0.6 }); }); return this; }
    catena(a, b, giu, o) { const n = (o && o.n) || 8; for (let i = 0; i < n; i++) { const p = (q) => [M.lerp(a[0], b[0], q), M.lerp(a[1], b[1], q) - Math.sin(q * Math.PI) * giu, M.lerp(a[2], b[2], q)], u = p(i / n), v = p((i + 0.86) / n); this.tubo([u, v], (o && o.r) || (i % 2 ? 0.05 : 0.09), { lati: 4, t: i % 2 ? 'nero' : (o && o.t) || 'carta/nero', linea: 0.5 }); } return this; }
    // una ragnatela tesa in un angolo: tre fili e tre archi, sul piano z = 0
    ragnatela(s, o) { return this.gruppo(Object.assign({}, o), () => { const g = [0, 0.52, 1.05, 1.57], P = (a, q) => [Math.cos(a) * q * s, Math.sin(a) * q * s]; for (const a of g) { const [x, y] = P(a, 1), w = 0.02 * s; this.facce([[[-Math.sin(a) * w, Math.cos(a) * w, 0], [Math.sin(a) * w, -Math.cos(a) * w, 0], [x, y, 0]], [[Math.sin(a) * w, -Math.cos(a) * w, 0], [-Math.sin(a) * w, Math.cos(a) * w, 0], [x, y, 0]]], { t: 'carta', linea: 0 }); } for (const q of [0.35, 0.62, 0.88]) for (let i = 0; i < 3; i++) { const m = (g[i] + g[i + 1]) / 2, a = P(g[i], q), b = P(m, q * 0.84), c = P(g[i + 1], q), a2 = P(g[i], q - 0.035), b2 = P(m, q * 0.84 - 0.035), c2 = P(g[i + 1], q - 0.035), f = [[[...a, 0], [...a2, 0], [...b2, 0], [...b, 0]].reverse(), [[...b, 0], [...b2, 0], [...c2, 0], [...c, 0]].reverse()]; this.facce(f, { t: 'carta', linea: 0 }); this.facce(f.map((w) => w.slice().reverse()), { t: 'carta', linea: 0 }); } }); }
    osso(l, o) { o = o || {}; return this.gruppo(Object.assign({ y: 0.1, rz: Math.PI / 2 }, o), () => { this.prisma(5, l * 0.07, l * 0.07, l * 0.8, { y: -l * 0.4, t: o.t || 'carta/tinta', linea: 0.7 }); for (const y of [-l * 0.44, l * 0.36]) for (const x of [-l * 0.07, l * 0.07]) this.prisma(5, l * 0.1, l * 0.09, l * 0.12, { x, y, t: o.t || 'carta/tinta', linea: 0.7 }); }); }
    teschio(s, o) { o = o || {}; return this.oggetto(o, () => { this.tornito([[s * 0.22, s * 0.24], [s * 0.46, s * 0.4], [s * 0.5, s * 0.66], [s * 0.36, s * 0.92], [0, s]], 8, { t: o.t || 'carta/tinta' }); this.box(s * 0.46, s * 0.3, s * 0.4, { z: s * 0.18, t: o.t || 'carta/tinta', m: 'tratti', linea: 0.7 }); for (const x of [-0.18, 0.18]) this.prisma(5, s * 0.13, s * 0.13, s * 0.06, { x: x * s, y: s * 0.56, z: s * 0.4, rx: Math.PI / 2, t: 'nero', linea: 0 }); this.segno([[-s * 0.05, s * 0.34], [s * 0.05, s * 0.34], [0, s * 0.44]], { z: s * 0.47, t: 'nero' }); }); }
    // una pila di scatoloni, casse o fascicoli un po' storta
    catasta(n, w, h, d, o) { o = o || {}; const r = this.rnd; return this.oggetto(o, () => { let y = 0; for (let i = 0; i < n; i++) { const k = 1 - i * 0.05; this.box(w * k, h, d * k, { y, x: r.tra(-0.08, 0.08) * w, ry: r.tra(-0.2, 0.2), t: Array.isArray(o.toni) ? o.toni[i % o.toni.length] : o.t || 'carta/tinta' }); y += h; } }); }
    /* ---------- disposizione ----------
     * semina n cose a caso in un cerchio (o in un anello), lontane tra loro e fuori dai posti da lasciare liberi */
    semina(o, fn) { const r = this.rnd, presi = (o.evita || []).slice(); let messi = 0; for (let i = 0; i < o.n * 14 && messi < o.n; i++) { const a = o.arco ? r.tra(o.arco[0], o.arco[1]) : r() * Math.PI * 2, q = Math.sqrt(r.tra(Math.pow((o.da || 0) / o.r, 2), 1)) * o.r; const x = (o.x || 0) + Math.sin(a) * q, z = (o.z || 0) + Math.cos(a) * q, d = o.passo || 0.9; if (presi.some((p) => Math.hypot(p[0] - x, p[1] - z) < (p[2] || d))) continue; if (o.se && !o.se(x, z)) continue; presi.push([x, z, d]); fn(x, z, messi++, r); } return this; }

    /* ---------- chiusura ---------- */
    geometria() {
      const g = new T.BufferGeometry(), n = this.P.length / 3; const i8 = (a, w) => { const o = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) o[i * 4 + j] = Math.round(a[i * 3 + j] * 127); if (w) for (let i = 0; i < n; i++) o[i * 4 + 3] = w[i]; return o; };
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('normal', new T.BufferAttribute(i8(this.N), 4, true)); g.setAttribute('aLiscia', new T.BufferAttribute(i8(this.L, this.Ma), 4, true));
      g.setAttribute('aTono', new T.BufferAttribute(new Float32Array(this.To), 4)); g.setAttribute('aPerno', new T.BufferAttribute(new Float32Array(this.Pe), 4)); g.setAttribute('aMoto', new T.BufferAttribute(new Float32Array(this.Mo), 4));
      if (this.pezzi) { g.userData.pezzi = this.pezzi; this.pezzi = null; }
      this.P = this.N = this.L = this.Ma = this.To = this.Pe = this.Mo = []; return g;
    }
  }
  // area con segno di un poligono in pianta: positiva se, visto dall'alto (y verso chi guarda), i punti girano in senso antiorario
  function area(p) { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[1] * b[0] - a[0] * b[1]; } return s / 2; }
  // divide un poligono qualsiasi in triangoli (indici)
  function piani(p) { const v = p.map((q) => new T.Vector2(q[0], q[1])); const r = T.ShapeUtils.triangulateShape(v, []); return r.map((t) => { const [a, b, c] = t.map((i) => p[i]); const s = (a[1] * (b[0] - c[0]) + b[1] * (c[0] - a[0]) + c[1] * (a[0] - b[0])); return s >= 0 ? t : [t[0], t[2], t[1]]; }); }
  M.kit = (seme) => new Kit(seme); M.Kit = Kit; M.geom2 = { area, piani };
})(typeof window !== 'undefined' ? window : globalThis);
