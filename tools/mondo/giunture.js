/* Le giunture dei colossi, controllate senza browser.
 *   node tools/mondo/giunture.js scifi horror        (senza nomi: tutte le arene e le scene; con --zone: le cose delle zone)
 * Dei pezzi che non appartengono a una zona dice due cose, in più istanti dell'animazione:
 *   STACCATO  un gruppo di pezzi che non tocca il corpo (il gruppo più grosso): una mano senza braccio, un dito nel vuoto;
 *   MONCONE   un arto che finisce con la sua faccia tagliata bene in vista, senza entrare in niente.
 * Se è voluto: { libero: 1 } su un pezzo o un gruppo che sta per conto suo (un satellite, dei fogli che volano),
 * { aperto: 1 } su un arto che deve finire così (una manica vuota, il fondo del busto nascosto). */
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const src = path.join(__dirname, '..', '..', 'src'), lista = (d) => fs.readdirSync(path.join(src, d)).filter((f) => f.endsWith('.js')).sort().map((f) => d + '/' + f);
function mondo() {
  const niente = () => {}, penna = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'measureText' ? (s) => ({ width: String(s).length * 90 }) : /^create/.test(String(k)) ? () => ({ addColorStop: niente }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : niente), set: (t, k, v) => { t[k] = v; return true; } });
  const el = () => ({ style: {}, dataset: {}, width: 1, height: 1, classList: { add: niente, remove: niente, toggle: niente, contains: () => false }, setAttribute: niente, addEventListener: niente, removeEventListener: niente, append: niente, prepend: niente, remove: niente, getContext: (t) => (t === '2d' ? penna : null) }), root = el(); root.dataset.theme = 'dark';
  const doc = { documentElement: root, body: el(), hidden: false, createElement: el, createElementNS: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: niente, removeEventListener: niente, dispatchEvent: niente };
  const G = { document: doc, location: { protocol: 'file:', hash: '' }, devicePixelRatio: 1, innerWidth: 1440, innerHeight: 900, addEventListener: niente, removeEventListener: niente, requestAnimationFrame: () => 1, cancelAnimationFrame: niente, performance, matchMedia: () => ({ matches: false, addEventListener: niente }), getComputedStyle: () => ({ getPropertyValue: () => '38' }), CustomEvent: class { constructor(n, d) { this.type = n; Object.assign(this, d); } }, Image: class {}, setTimeout, clearTimeout, console: { log: niente, warn: niente, info: niente, error: (...a) => console.error(...a) } };
  G.window = G.self = G.globalThis = G; vm.createContext(G); const base = lista('mondo'), n = (f) => path.basename(f);
  ['vendor/three.js', ...base.filter((f) => /^[0-4]/.test(n(f))), ...lista('mondo/arene'), ...lista('mondo/scene'), ...base.filter((f) => /^[56]/.test(n(f)))].forEach((f) => vm.runInContext(fs.readFileSync(path.join(src, f), 'utf8'), G, { filename: f }));
  G.LOS_MONDO.registra = true; return G.LOS_MONDO;
}
let EPS = 0.22; // quanto possono stare lontani due pezzi che si toccano; def.fessura dell'arena la allarga (le fette dell'ologramma)
// quanto un punto è «dentro» un solido (numero di avvolgimento): regge anche superfici con qualche buco
function dentro(t, x, y, z) { let w = 0; for (let i = 0; i < t.length; i += 9) { const ax = t[i] - x, ay = t[i + 1] - y, az = t[i + 2] - z, bx = t[i + 3] - x, by = t[i + 4] - y, bz = t[i + 5] - z, cx = t[i + 6] - x, cy = t[i + 7] - y, cz = t[i + 8] - z, a = Math.hypot(ax, ay, az), b = Math.hypot(bx, by, bz), c = Math.hypot(cx, cy, cz); w += 2 * Math.atan2(ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx), a * b * c + (ax * bx + ay * by + az * bz) * c + (bx * cx + by * cy + bz * cz) * a + (cx * ax + cy * ay + cz * az) * b); } return w / (4 * Math.PI); }
function distanza2(t, i, x, y, z) { // dal triangolo i al punto (Ericson)
  const ax = t[i], ay = t[i + 1], az = t[i + 2], ux = t[i + 3] - ax, uy = t[i + 4] - ay, uz = t[i + 5] - az, vx = t[i + 6] - ax, vy = t[i + 7] - ay, vz = t[i + 8] - az, px = x - ax, py = y - ay, pz = z - az, d1 = ux * px + uy * py + uz * pz, d2 = vx * px + vy * py + vz * pz, q = (s, r) => { const a = px - ux * s - vx * r, b = py - uy * s - vy * r, c = pz - uz * s - vz * r; return a * a + b * b + c * c; };
  if (d1 <= 0 && d2 <= 0) return q(0, 0); const uu = ux * ux + uy * uy + uz * uz, uv = ux * vx + uy * vy + uz * vz, vv = vx * vx + vy * vy + vz * vz, d3 = d1 - uu, d4 = d2 - uv; if (d3 >= 0 && d4 <= d3) return q(1, 0); const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return q(d1 / (d1 - d3), 0);
  const d5 = d1 - uv, d6 = d2 - vv; if (d6 >= 0 && d5 <= d6) return q(0, 1); const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return q(0, d2 / (d2 - d6)); const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6); return q(1 - w, w); } const n = 1 / (va + vb + vc || 1e-9); return q(vb * n, vc * n);
}
const taglia = (t, i, p, q) => { // il segmento p–q buca il triangolo i?
  const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], ux = t[i + 3] - t[i], uy = t[i + 4] - t[i + 1], uz = t[i + 5] - t[i + 2], vx = t[i + 6] - t[i], vy = t[i + 7] - t[i + 1], vz = t[i + 8] - t[i + 2], hx = dy * vz - dz * vy, hy = dz * vx - dx * vz, hz = dx * vy - dy * vx, a = ux * hx + uy * hy + uz * hz; if (Math.abs(a) < 1e-9) return false;
  const f = 1 / a, sx = p[0] - t[i], sy = p[1] - t[i + 1], sz = p[2] - t[i + 2], u = f * (sx * hx + sy * hy + sz * hz); if (u < 0 || u > 1) return false; const kx = sy * uz - sz * uy, ky = sz * ux - sx * uz, kz = sx * uy - sy * ux, v = f * (dx * kx + dy * ky + dz * kz); if (v < 0 || u + v > 1) return false; const w = f * (vx * kx + vy * ky + vz * kz); return w >= 0 && w <= 1; };
const tocca = (a, b, lim) => { // a e b: { t, b: [min, max] }
  const S = [0, 1, 2].map((c) => Math.max(a.b[0][c], b.b[0][c]) - EPS), D = [0, 1, 2].map((c) => Math.min(a.b[1][c], b.b[1][c]) + EPS), nel = (t, i) => [0, 1, 2].every((c) => Math.min(t[i + c], t[i + 3 + c], t[i + 6 + c]) <= D[c] && Math.max(t[i + c], t[i + 3 + c], t[i + 6 + c]) >= S[c]), scelti = (t) => { const r = []; for (let i = 0; i < t.length; i += 9) if (nel(t, i)) r.push(i); return r; };
  const A = scelti(a.t), B = scelti(b.t); if (!A.length || !B.length) return false;
  for (const [x, X, y, Y] of [[a.t, A, b.t, B], [b.t, B, a.t, A]]) for (const i of X) for (let j = 0; j < 9; j += 3) { const p = [x[i + j], x[i + j + 1], x[i + j + 2]], n = (j + 3) % 9, q = [x[i + n], x[i + n + 1], x[i + n + 2]]; for (const k of Y) if (distanza2(y, k, ...p) < lim * lim || taglia(y, k, p, q)) return true; }
  return dentro(b.t, a.t[A[0]], a.t[A[0] + 1], a.t[A[0] + 2]) > 0.5 || dentro(a.t, b.t[B[0]], b.t[B[0] + 1], b.t[B[0] + 2]) > 0.5;
};
function esamina(M, id, tempi, zona) { // zona: un numero guarda le cose di quella zona, suolo compreso, invece del colosso
  const arena = !!M.arene[id]; EPS = (arena && M.arene[id].fessura) || 0.22; const L = M.costruisci((arena ? 'arena:' : '') + id), trovati = new Map();
  for (const t of tempi) {
    if (t != null) for (let k = 0; k < 12; k++) L.vivo.aggiorna(0.05, t - 0.55 + k * 0.05);
    L.scena.updateMatrixWorld(true); const P = [];
    L.scena.traverse((m) => { const z = m.geometry && m.geometry.userData && m.geometry.userData.pezzi; if (!z || !m.material) return; let dove = -1; for (let q = m; arena && q; q = q.parent) { const g = L.arena.gruppi.indexOf(q); if (g >= 0) dove = g; } if (arena && dove !== (zona == null ? -1 : zona) && dove >= 0) return; for (let q = m; arena && q; q = q.parent) if ( L.arena.schegge.some((h) => h === q || h.mesh === q)) return; const pos = m.geometry.attributes.position, e = m.matrixWorld.elements;
      if (P.some((x) => x.g === m.geometry)) return; // il bordo è la stessa geometria disegnata due volte
      for (const q of z) { if ((arena && (dove >= 0 ? dove : q.zona) !== (zona == null ? 9 : zona)) || q.libero) continue; const v = new Float64Array(q.n * 9), b = [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]], mondo = (x, y, z) => [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]];
        for (let i = 0; i < q.n * 3; i++) mondo(pos.array[(q.da * 3 + i) * 3], pos.array[(q.da * 3 + i) * 3 + 1], pos.array[(q.da * 3 + i) * 3 + 2]).forEach((x, c) => { v[i * 3 + c] = x; b[0][c] = Math.min(b[0][c], x); b[1][c] = Math.max(b[1][c], x); }); P.push({ g: m.geometry, t: v, b, q, capi: q.capi && !q.aperto ? q.capi.map((l) => l.map((p) => mondo(...p))) : null }); } });
    const n = P.length, su = P.map((_, i) => i), capo = (i) => { while (su[i] !== i) i = su[i] = su[su[i]]; return i; }, vicini = (a, b) => [0, 1, 2].every((c) => a.b[0][c] <= b.b[1][c] + EPS && b.b[0][c] <= a.b[1][c] + EPS);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (capo(i) !== capo(j) && vicini(P[i], P[j]) && tocca(P[i], P[j], EPS)) su[capo(i)] = capo(j);
    const G = new Map(); P.forEach((p, i) => { const c = capo(i), g = G.get(c) || { n: 0, tri: 0, b: [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]], righe: new Set() }; g.n++; g.tri += p.q.n; g.righe.add(p.q.riga); [0, 1, 2].forEach((k) => { g.b[0][k] = Math.min(g.b[0][k], p.b[0][k]); g.b[1][k] = Math.max(g.b[1][k], p.b[1][k]); }); G.set(c, g); });
    const isole = [...G.values()].sort((a, b) => b.tri - a.tri), dico = (k, v) => { if (!trovati.has(k)) trovati.set(k, Object.assign({ quando: [] }, v)); trovati.get(k).quando.push(t == null ? 'fermo' : t); };
    isole.slice(1).forEach((g) => { const c = [0, 1, 2].map((k) => (g.b[0][k] + g.b[1][k]) / 2), d = Math.hypot(...[0, 1, 2].map((k) => g.b[1][k] - g.b[0][k])); if (d < 0.5) return; dico('S' + [...g.righe].sort()[0], { tipo: 'STACCATO', c, d, tri: g.tri, pezzi: g.n, righe: [...g.righe] }); });
    P.forEach((p, i) => { if (!p.capi) return; const mz = (l) => [0, 1, 2].map((c) => l.reduce((s, x) => s + x[c], 0) / l.length), u = mz(p.capi[0]), w = mz(p.capi[2]), larg = Math.max(...p.capi[0].map((x) => Math.hypot(...x.map((y, c) => y - u[c])))); if (Math.hypot(...u.map((x, c) => x - w[c])) < larg * 0.8) return; /* fasce e anelli */ for (const f of [0, 2]) { const A = p.capi[f], B = p.capi[f + 1], m = (l) => [0, 1, 2].map((c) => l.reduce((s, x) => s + x[c], 0) / l.length), a = m(A), b = m(B), r = Math.min(...A.map((x) => Math.hypot(x[0] - a[0], x[1] - a[1], x[2] - a[2]))), rb = Math.max(...B.map((x) => Math.hypot(x[0] - b[0], x[1] - b[1], x[2] - b[2]))), rr = Math.max(...A.map((x) => Math.hypot(x[0] - a[0], x[1] - a[1], x[2] - a[2])));
        if (r < 0.7 || rr < rb * 0.66) continue; const l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) || 1, prova = (q) => { const x = [0, 1, 2].map((c) => q[c] + ((a[c] - b[c]) / l) * 0.06); return P.some((o, j) => j !== i && [0, 1, 2].every((c) => o.b[0][c] <= x[c] && o.b[1][c] >= x[c]) && Math.abs(dentro(o.t, ...x)) > 0.5); };
        const punti = [a, ...A.map((x) => [0, 1, 2].map((c) => a[c] + (x[c] - a[c]) * 0.55))], coperti = punti.filter(prova).length / punti.length; if (coperti < (prova(a) ? 0.36 : 0.6)) dico('M' + p.q.riga + f + a.map((x) => Math.round(x / 4)).join(), { tipo: 'MONCONE', c: a, d: r * 2, coperti, righe: [p.q.riga] }); } });
  }
  return [...trovati.values()].sort((a, b) => b.d - a.d);
}
module.exports = { mondo, esamina };
if (require.main === module) {
  const M = mondo(), zone = process.argv.includes('--zone'), chi = process.argv.slice(2).filter((a) => a[0] !== '-'), tutti = [...Object.keys(M.arene), ...Object.keys(M.scenari)], n = (x) => x.map((v) => v.toFixed(1)).join(' ');
  for (const id of chi.length ? chi : tutti) { const t0 = Date.now(), r = zone && M.arene[id] ? M.arene[id].zone.flatMap((_, i) => esamina(M, id, [null, 7.3], i).map((g) => (g.righe[0] = 'z' + i + ' ' + g.righe[0], g))) : esamina(M, id, [null, 2.3, 7.3, 13.1, 21.7]); console.log(`${id}: ${r.length ? r.length + ' difetti' : 'tutto attaccato'} (${Date.now() - t0} ms)`);
    r.forEach((g) => console.log(`  ${g.tipo} in [${n(g.c)}] grande ${g.d.toFixed(1)}${g.pezzi ? ', ' + g.pezzi + ' pezzi' : ', coperto al ' + Math.round(g.coperti * 100) + '%'} · ${g.righe.slice(0, 3).map((x) => x.replace(/^(arene|scene)\//, '')).join(' ')}${g.quando.length < 5 ? ' · a ' + g.quando.join(', ') : ''}`)); }
  process.exit(0);
}
