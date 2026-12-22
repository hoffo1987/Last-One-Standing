// Il mondo 3D senza browser: ogni arena del gioco ha il suo scenario, con le stesse zone e gli stessi passaggi; tutto si
// costruisce, si muove, cambia ora e meteo senza errori, e resta dentro i limiti di peso di docs-dev/mondo-3d.md.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const src = path.join(__dirname, '..', 'src'), leggi = (f) => fs.readFileSync(path.join(src, f), 'utf8');
const lista = (d) => fs.readdirSync(path.join(src, d)).filter((f) => f.endsWith('.js')).sort().map((f) => d + '/' + f);
let fatti = 0; const test = (nome, fn) => { fn(); fatti++; console.log('OK: ' + nome); };

/* ---------- le regole del gioco: arene, zone, passaggi, meteo ---------- */
for (const f of ['data-core.js', 'data-themes.js', ...lista('content'), 'engine.js']) require(path.join(src, f));
const D = globalThis.LOS_DATA, Geo = globalThis.LOS_GEOGRAPHY, zoneDi = (t) => Geo.describe(t, D.eco.arenas[t.id]);

/* ---------- un browser finto, con quel poco che serve a costruire (non a disegnare) ---------- */
function mondo(opzioni) {
  const o = opzioni || {}, niente = () => {}, errori = [];
  const penna = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'measureText' ? (s) => ({ width: String(s).length * 90 }) : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? () => ({ addColorStop: niente }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : niente), set: (t, k, v) => { t[k] = v; return true; } });
  const elemento = () => ({ style: {}, dataset: {}, width: 1, height: 1, classList: { add: niente, remove: niente, toggle: niente, contains: () => false }, setAttribute: niente, addEventListener: niente, removeEventListener: niente, append: niente, prepend: niente, remove: niente, getContext: (tipo) => (tipo === '2d' ? penna : null) });
  const root = elemento(); root.dataset.theme = 'dark';
  const doc = { documentElement: root, body: elemento(), hidden: false, createElement: elemento, createElementNS: elemento, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: niente, removeEventListener: niente, dispatchEvent: niente };
  const G = { document: doc, location: { protocol: 'file:', hash: '' }, devicePixelRatio: 1, innerWidth: 1440, innerHeight: 900, addEventListener: niente, removeEventListener: niente, requestAnimationFrame: () => 1, cancelAnimationFrame: niente, performance, matchMedia: () => ({ matches: false, addEventListener: niente }), getComputedStyle: () => ({ getPropertyValue: () => '38' }),
    CustomEvent: class { constructor(n, d) { this.type = n; Object.assign(this, d); } }, Image: class {}, setTimeout, clearTimeout, console: { log: niente, warn: niente, info: niente, error: (...a) => errori.push(a.map((x) => (x && x.stack) || String(x)).join(' ')) } };
  G.window = G.self = G.globalThis = G; vm.createContext(G);
  const carica = (f) => vm.runInContext(leggi(f), G, { filename: f });
  const nome = (f) => path.basename(f), base = lista('mondo');
  if (!o.senzaTre) carica('vendor/three.js');
  [...base.filter((f) => /^[0-4]/.test(nome(f))), ...lista('mondo/arene'), ...lista('mondo/scene'), ...base.filter((f) => /^[56]/.test(nome(f)))].forEach(carica);
  return { G, M: G.LOS_MONDO, errori };
}
const uguali = (a, b, dove) => assert.equal(JSON.stringify(a), JSON.stringify(b), dove); // le liste nate nel browser finto hanno un altro prototipo
const { M, errori } = mondo();
const pulito = (dove) => uguali(errori.splice(0), [], dove);
// tutte le geometrie di un luogo: nessuna coordinata persa per strada
function numeri(L, dove) {
  let n = 0; L.scena.traverse((x) => { const p = x.geometry && x.geometry.attributes && x.geometry.attributes.position; if (!p) return; for (let i = 0; i < p.array.length; i += 1) if (!Number.isFinite(p.array[i])) assert.fail(dove + ': coordinata non valida'); n += p.count; }); return n;
}

test('senza WebGL2 il mondo resta spento e chi lo chiama non si blocca', () => {
  assert.equal(M.attivo, false); let fine = null; M.anima({ ms: 400 }, (k) => { fine = k; }); assert.equal(fine, 1);
  const spento = mondo({ senzaTre: true }); assert.equal(spento.M.attivo, false); uguali(spento.errori, []);
});

test('la qualità segue la macchina: scende se va piano, torna se non serve, si spegne solo quando non basta niente', () => {
  // ms per livello (0…3) → dove si ferma, e dopo quante misure
  const gira = (ms, quante, tetto) => { const s = M.governo(tetto == null ? 3 : tetto); let ultima = 0; for (let i = 1; i <= quante; i++) { const l = M.giudica(s, (typeof ms === 'function' ? ms(i, s.livello) : ms[s.livello]) / 1000); if (l < 0) return [-1, i]; if (l !== s.livello) ultima = i; s.livello = l; } return [s.livello, ultima]; };
  uguali(gira([16.7, 16.7, 16.7, 16.7], 40), [3, 0], 'a 60 non si tocca niente');
  uguali(gira([6, 7, 8, 9], 40), [3, 0], 'a 120 nemmeno');
  uguali(gira([16.7, 16.7, 16.7, 28], 4), [2, 1], 'un gradino basta');
  uguali(gira([16.7, 16.7, 33.3, 33.3], 5), [1, 2], 'ne servono due, anche se il primo non cambia niente');
  uguali(gira([33.3, 33.3, 33.3, 33.3], 40), [3, 4], 'batteria o schermo a 30: si torna alla qualità piena e lì si resta');
  uguali(gira([25, 25, 25, 25], 40, 2), [2, 3], 'schermo a 40, su un telefono');
  uguali(gira([30, 60, 120, 250], 40), [0, 1], 'a quattro al secondo si scende subito in fondo');
  uguali(gira([240, 250, 250, 250], 40), [-1, 3], 'se non basta niente si spegne');
  uguali(gira([80, 90, 95, 100], 40), [-1, 4], 'a dodici al secondo si aspetta una misura in più');
  uguali(gira([50, 52, 55, 58], 40), [0, 2], 'lento ma guardabile: resta acceso al minimo');
  uguali(gira((i, l) => (i <= 2 ? 300 : [9, 10, 12, 16][l]), 60), [2, 12], 'una fatica passeggera: si risale, un gradino alla volta');
  uguali(gira([16.7, 16.7, 16.7, 28], 60), [2, 7], 'chi risale e non ce la fa torna giù e ci resta');
});

test('ogni arena del gioco ha il suo scenario: stesse zone, stessi passaggi, stessa tinta', () => {
  uguali(Object.keys(M.arene).sort(), D.themes.map((t) => t.id).sort());
  for (const t of D.themes) {
    const z = zoneDi(t), def = M.arene[t.id]; assert.equal(def.zone.length, z.length, t.id + ': numero di zone');
    uguali(M.passaggi[t.id].map((l) => l.slice().sort((a, b) => a - b)), z.map((x) => x.links.slice().sort((a, b) => a - b)), t.id + ': passaggi');
    assert.equal(M.definizione('arena:' + t.id).tinta, t.hue, t.id + ': tinta');
  }
});

let funi = 0; const pesi = [];
for (const t of D.themes) test('arena ' + t.id + ': si costruisce, si vive, cambia ora e meteo, crolla e torna', () => {
  const t0 = performance.now(), L = M.costruisci('arena:' + t.id); pulito(t.id); assert.ok(L && L.arena, t.id); const A = L.arena, z = zoneDi(t), ms = Math.round(performance.now() - t0);
  assert.ok(A.triangoli > 4000 && A.triangoli <= 32000, t.id + ': ' + A.triangoli + ' triangoli'); assert.ok(A.mobili.length <= 8, t.id + ': ' + A.mobili.length + ' parti mobili'); numeri(L, t.id); pesi.push(t.id + ' ' + Math.round(A.triangoli / 100) / 10 + 'k in ' + ms + ' ms');
  z.forEach((x, i) => {
    const l = A.lastre[i], p = l.piazza; assert.equal(A.quale(p.x, p.z), i, t.id + ': la piazza di «' + x.name + '» sta sulla sua lastra'); assert.ok(p.r >= 2 && p.r <= 4, t.id + ': raggio della piazza ' + i);
    x.links.forEach((j) => { const via = A.via(i, j); assert.ok(via.length > 3, t.id + ': la via ' + i + '-' + j + ' esiste'); assert.ok(via.flat().every(Number.isFinite)); if (i < j && !A.varco(i, j)) funi++; });
    for (const quanti of [1, 6, 24, 60]) for (let n = 0; n < quanti; n++) assert.ok(A.posto(i, n, quanti).every(Number.isFinite));
    assert.ok(Object.values(A.inquadra(i)).flat().every(Number.isFinite), t.id + ': inquadratura di ' + i);
  });
  const tempi = D.eco.arenas[t.id].meteo; assert.ok(tempi.length > 2, t.id + ': meteo'); for (const m of tempi) { assert.equal(typeof m.n, 'string'); A.meteo(m.n); for (let k = 0; k < 3; k++) L.vivo.aggiorna(0.016, k * 0.4); }
  A.meteo(''); for (const v of [0, 1, 0.5]) { A.ora(v, 0); L.vivo.aggiorna(0.016, 2 + v); }
  A.chiudi(0, { subito: true }); assert.equal(A.gruppi[0].visible, false); assert.equal(A.tocca.length, 2); A.riapri(); assert.equal(A.gruppi[0].visible, true);
  pulito(t.id); M.libera('arena:' + t.id); assert.equal(M.luoghi['arena:' + t.id], undefined);
});

test('isola, schieramento, podio e sala hanno le pose e i posti che il sito chiede', () => {
  const pose = { isola: ['base', 'gioca', 'cast', 'arena', 'riprendi', 'festa', 'trofei', 'giu1', 'giu2', 'giu3'], schieramento: ['base', 'tutti'], podio: ['base', 'larga', 'basso'], sala: ['base'] };
  for (const nome of Object.keys(pose)) {
    const L = M.costruisci(nome); pulito(nome); assert.ok(L && L.scenaria, nome); pose[nome].forEach((p) => assert.ok(L.pose[p], nome + ': posa ' + p)); numeri(L, nome); assert.ok(L.scenaria.triangoli <= 32000, nome + ': ' + L.scenaria.triangoli + ' triangoli');
    for (let k = 0; k < 4; k++) L.vivo.aggiorna(0.016, k * 0.7); L.scenaria.ora(0, 0); L.scenaria.ora(1, 0); pesi.push(nome + ' ' + Math.round(L.scenaria.triangoli / 100) / 10 + 'k');
  }
  const s = M.scenari; for (const n of [1, 2, 7, 24, 48, 60]) { const q = s.schieramento.posti(n); assert.equal(q.length, n, 'schieramento: ' + n + ' posti'); assert.ok(q.flat().every(Number.isFinite)); const c = s.podio.caduti(n); assert.ok(c.length <= n && c.flat().every(Number.isFinite)); }
  assert.ok(s.podio.gradini.length >= 5); assert.equal(s.schieramento.primo.length, 3);
  const isola = M.luoghi.isola; [24, 23, 10, 1, 0].forEach((n) => isola.vivo.lumi(n, 24)); pulito('isola');
});

test('i colossi sono interi: nessun pezzo staccato dal corpo, nessun arto tagliato nel vuoto', () => {
  const g = require('./mondo/giunture.js'), W = g.mondo();
  for (const id of [...Object.keys(W.arene), ...Object.keys(W.scenari)]) { const r = g.esamina(W, id, [null, 2.3, 7.3, 13.1, 21.7]); uguali(r.map((x) => x.tipo + ' ' + x.righe[0] + ' in ' + x.c.map(Math.round)), [], id); }
});

test('le parti del mondo chiamate dalla regia esistono', () => {
  for (const f of ['vai', 'posa', 'finestra', 'proietta', 'terra', 'ogni', 'sporca', 'costruisci', 'libera', 'avvia', 'spegni', 'pedine', 'figura', 'polvere', 'parola', 'fascio', 'kit']) assert.equal(typeof M[f], 'function', 'manca M.' + f);
  for (const f of ['taglio', 'colpo', 'scossa', 'lampo', 'velo']) assert.equal(typeof M.effetti[f], 'function', 'manca M.effetti.' + f);
});

console.log('Mondo 3D: ' + fatti + ' prove · ' + pesi.join(' · ') + ' · funi ' + funi);
process.exit(0); // le animazioni in sospeso hanno una rete a tempo: qui non serve aspettarla
