// Il mondo 3D vero in un browser finto: orologio, fotogrammi e disegnatore li comanda la prova, così venti secondi di diretta
// passano in un attimo e si può premere «indietro» al momento peggiore. Lo usa tools/test-regia.js.
//   const B = banco({ ridotto, w, h, tema }); B.P (il ponte) · B.M (il mondo) · await B.scorri(ms) · B.eventi · B.errori · B.conti
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const src = path.join(__dirname, '..', '..', 'src'), leggi = (f) => fs.readFileSync(path.join(src, f), 'utf8');
const lista = (d) => fs.readdirSync(path.join(src, d)).filter((f) => f.endsWith('.js')).sort().map((f) => d + '/' + f);
for (const f of ['data-core.js', 'data-themes.js', ...lista('content'), 'engine-systems.js', 'engine-geography.js', 'engine.js']) require(path.join(src, f));
const LOS = globalThis.LOS, micro = () => new Promise((r) => setImmediate(r)), letti = new Map();

function banco(opz) {
  opz = opz || {}; const niente = () => {}, errori = [], eventi = [], osservatori = [], conti = { render: 0 }; let adesso = 1000, seq = 0; const timers = new Map(), rafs = new Map();
  const bersaglio = (extra) => { const l = {}; return Object.assign({ addEventListener(n, f) { (l[n] = l[n] || []).push(f); }, removeEventListener(n, f) { l[n] = (l[n] || []).filter((x) => x !== f); }, dispatchEvent(e) { (l[e.type] || []).slice().forEach((f) => f(e)); return true; } }, extra); };
  const penna = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'measureText' ? (s) => ({ width: String(s).length * 15 }) : /^create(Linear|Radial)Gradient$|createPattern/.test(String(k)) ? () => ({ addColorStop: niente }) : k === 'getImageData' || k === 'createImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray((w || x) * (h || y) * 4) }) : niente), set: (t, k, v) => { t[k] = v; return true; } });
  const classi = () => { const s = new Set(); return { add: (...a) => a.forEach((x) => s.add(x)), remove: (...a) => a.forEach((x) => s.delete(x)), toggle: (x, v) => { const on = v === undefined ? !s.has(x) : v; if (on) s.add(x); else s.delete(x); return on; }, contains: (x) => s.has(x) }; };
  const elemento = () => bersaglio({ style: { setProperty: niente, getPropertyValue: () => '' }, dataset: {}, width: 1, height: 1, clientWidth: opz.w || 1440, clientHeight: opz.h || 900, classList: classi(), setAttribute: niente, append: niente, prepend: niente, appendChild: niente, remove: niente, querySelector: () => null, querySelectorAll: () => [], getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }), isConnected: true, firstChild: { textContent: '' }, lastChild: { textContent: '' }, getContext: (tipo) => (tipo === '2d' ? penna : { finto: true }) });
  const root = elemento(); root.dataset.theme = opz.tema || 'dark'; let aperta = null;
  const doc = bersaglio({ documentElement: root, body: elemento(), hidden: false, fonts: null, createElement: elemento, createElementNS: elemento, getElementById: () => null, querySelector: (q) => (q === 'dialog[open]' ? aperta : null), querySelectorAll: () => [] });
  const G = bersaglio({ document: doc, location: { protocol: 'https:', hash: '' }, devicePixelRatio: 1, innerWidth: opz.w || 1440, innerHeight: opz.h || 900, scrollY: 0, navigator: { hardwareConcurrency: 8, deviceMemory: 8 }, performance: { now: () => adesso }, localStorage: { getItem: () => null, setItem: niente },
    setTimeout: (f, ms, ...a) => { const id = ++seq; timers.set(id, { t: adesso + Math.max(0, ms || 0), f, a, id }); return id; }, clearTimeout: (id) => { timers.delete(id); }, setInterval: () => 0, clearInterval: niente, requestAnimationFrame: (f) => { const id = ++seq; rafs.set(id, f); return id; }, cancelAnimationFrame: (id) => { rafs.delete(id); },
    matchMedia: (q) => ({ matches: !!(opz.ridotto && /reduced-motion/.test(q)) || (/max-width: 760px/.test(q) && (opz.w || 1440) <= 760), addEventListener: niente }), getComputedStyle: () => ({ getPropertyValue: () => '38' }),
    MutationObserver: class { constructor(f) { osservatori.push(f); } observe() {} disconnect() {} }, IntersectionObserver: class { observe() {} disconnect() {} }, CustomEvent: class { constructor(n, d) { this.type = n; Object.assign(this, d); } },
    console: { log: niente, warn: niente, info: niente, error: (...a) => errori.push(a.map((x) => (x && x.stack) || String(x)).join(' ')) } });
  G.Image = class { constructor() { this.width = this.naturalWidth = 320; this.height = this.naturalHeight = 440; } set src(u) { this._u = u; G.setTimeout(() => this.onload && this.onload(), 30); } get src() { return this._u; } decode() { return Promise.resolve(); } addEventListener(n, f) { this['on' + n] = f; } };
  G.window = G.self = G.globalThis = G; vm.createContext(G);
  const carica = (f) => { if (!letti.has(f)) letti.set(f, new vm.Script(leggi(f), { filename: f })); letti.get(f).runInContext(G); };
  carica('vendor/three.js');
  // il disegnatore finto conta soltanto quante volte lo si chiama
  G.THREE = Object.assign({}, G.THREE, { WebGLRenderer: class { constructor(o) { this.domElement = o.canvas; this.debug = {}; this.shadowMap = {}; this.capabilities = { maxTextureSize: 8192, getMaxAnisotropy: () => 4 }; this.info = { render: {}, memory: {} }; } setPixelRatio() {} setSize() {} setRenderTarget() {} clear() {} setClearColor() {} getClearColor() {} setViewport() {} setScissor() {} setScissorTest() {} compileAsync() { return Promise.resolve(); } dispose() {} render() { conti.render++; } readRenderTargetPixels() {} readRenderTargetPixelsAsync() { return Promise.resolve(); } } });
  const nome = (f) => path.basename(f), base = lista('mondo').filter((f) => nome(f) !== '95-stampe.js');
  [...base.filter((f) => /^[0-4]/.test(nome(f))), ...lista('mondo/arene'), ...lista('mondo/scene'), ...base.filter((f) => /^[5-9]/.test(nome(f)))].forEach(carica);
  G.LOS_MONDO.giudica = (g) => g.livello; // i fotogrammi finti non dicono niente sulla macchina
  ['los:caduto', 'los:stato', 'los:momento'].forEach((n) => doc.addEventListener(n, (e) => eventi.push({ t: Math.round(adesso), n, d: e.detail })));
  const passo = async (dt) => {
    adesso += dt; const pronti = [...timers.values()].filter((x) => x.t <= adesso).sort((a, b) => a.t - b.t || a.id - b.id); for (const x of pronti) if (timers.delete(x.id)) { x.f(...x.a); await micro(); }
    if (!doc.hidden) { const r = [...rafs.values()]; rafs.clear(); r.forEach((f) => f(adesso)); } await micro();
  };
  const scorri = async (ms, dt) => { dt = dt || 1000 / 40; const fine = adesso + ms; while (adesso < fine - 0.01) await passo(Math.min(dt, fine - adesso)); };
  return { G, M: G.LOS_MONDO, P: G.LOS_PONTE, doc, root, errori, eventi, conti, passo, scorri, finestra(v) { aperta = v ? elemento() : null; osservatori.forEach((f) => f([])); } };
}
const partita = (o) => LOS.simulate(Object.assign({ cast: LOS.randomCast(o.n || 24, o.seme || 'x', o.squadre || 2), theme: 'classico', seed: o.seme || 's1', difficulty: 'normale', teamWin: false, teamsAllied: true, maxDays: 20, adult: false }, o));
module.exports = { banco, partita, temi: globalThis.LOS_DATA.themes };
