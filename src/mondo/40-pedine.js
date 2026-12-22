/* Last One Standing — il mondo 3D, pedine (src/mondo/40-pedine.js).
 * I concorrenti nel mondo sono sagome di carta, come quelle di un gioco da tavolo stampato male apposta: un ritratto, il
 * bordo bianco, il cartoncino nero sfalsato dietro, la fascia col nome e il colore della squadra. Si girano sempre verso
 * chi guarda. Saltellano da una zona all'altra; quando muoiono la carta si spezza lungo un taglio e resta una macchia.
 *
 * Tutte insieme sono una sola chiamata di disegno; i ritratti stanno in un'unica immagine (l'atlante). Le foto vere
 * restano a colori; i volti di riserva (inchiostro bianco e nero) prendono un tono della tavolozza. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const T = M.T, TONI = M.TONI, { clamp, lerp, E } = M;
  // misure di un ritratto nell'atlante: con tanti concorrenti si rimpicciolisce, così l'immagine resta entro i limiti di ogni scheda
  const misureDi = (n) => (n > 260 ? [80, 110] : n > 130 ? [112, 154] : [160, 220]);

  /* ================= il volto di ognuno ================= */
  // { url, vero }: la foto se c'è, altrimenti il volto di riserva di sempre (lo stesso che ha nelle altre schermate)
  M.volto = (t) => { if (t.img) return { url: t.img, vero: true }; const K = G.LOS_LOOK || {}, F = (K.fx || (G.LOS_ASSETS && G.LOS_ASSETS.fx) || {}).volti; const u = K.pickFor && F ? K.pickFor(F, t.gender || 'M', t.id) : F && Object.keys(F).length ? Object.values(F)[M.caso(t.id).int(0, Object.keys(F).length - 1)] : null; return { url: u || null, vero: false }; };
  // la figura intera ritagliata, dove c'è (solo versione web)
  M.figuraDi = (t) => { const K = G.LOS_LOOK || {}, F = (K.fx || (G.LOS_ASSETS && G.LOS_ASSETS.fx) || {}).vincitori; if (!F || !Object.keys(F).length) return null; return K.pickFor ? K.pickFor(F, t.gender || 'M', t.id) : Object.values(F)[M.caso(t.id).int(0, Object.keys(F).length - 1)]; };
  const leggibile = (url) => !!url && (/^(data|blob):/.test(url) || /^https?:$/.test(G.location.protocol));
  const iniziali = (n) => { const p = String(n || '?').trim().split(/\s+/).filter(Boolean); return ((p[0] || '?')[0] + (p.length > 1 ? p[p.length - 1][0] : (p[0] || '')[1] || '')).toUpperCase(); };

  /* ================= il corredo =================
   * Quello che ogni concorrente si porta dietro, ritagliato nello stesso cartone e infilato dietro alla carta: quattro per arena,
   * uno a testa. Misure in altezze di carta: la carta va da x -0.36 a 0.36 e da y 0 a 1; sporge solo quello che sta fuori, quindi
   * né il volto né il nome si coprono mai. Ogni pezzo: [tono, punti]. */
  const riga = (t, x1, y1, x2, y2, w, w2) => { const l = Math.hypot(x2 - x1, y2 - y1) || 1, a = -(y2 - y1) / l, b = (x2 - x1) / l, q = w / 2, k = (w2 != null ? w2 : w) / 2; return [t, [[x1 + a * q, y1 + b * q], [x1 - a * q, y1 - b * q], [x2 - a * k, y2 - b * k], [x2 + a * k, y2 + b * k]]]; };
  const giro = (t, x, y, q, n, f, sy) => [t, Array.from({ length: n }, (_, i) => { const a = (f || 0) + (i / n) * Math.PI * 2; return [x + Math.sin(a) * q, y + Math.cos(a) * q * (sy || 1)]; })];
  const orlo = (t, x, y, q, sp, a0, a1, n) => Array.from({ length: n }, (_, i) => { const a = lerp(a0, a1, i / n), b = lerp(a0, a1, (i + 1) / n), p = (g, k) => [x + Math.sin(g) * k, y + Math.cos(g) * k]; return [t, [p(a, q), p(b, q), p(b, q - sp), p(a, q - sp)]]; });
  const due = (l) => [...l, ...l.map(([t, p]) => [t, p.map(([x, y]) => [-x, y])])];
  const CORREDI = (M.CORREDI = {
    classico: [
      [riga(4, 0.2, 0.7, 0.46, 1.2, 0.035), [2, [[0.38, 1.02], [0.29, 1.1], [0.42, 1.3], [0.47, 1.2]]], [2, [[0.4, 1], [0.52, 1.04], [0.58, 1.26], [0.47, 1.2]]]],
      [riga(2, -0.1, 0.6, -0.42, 1.16, 0.055), [4, [[-0.32, 1.02], [-0.5, 0.9], [-0.62, 1.04], [-0.6, 1.2], [-0.44, 1.18]]]],
      [...orlo(2, -0.12, 0.52, 0.5, 0.055, -2.5, -0.65, 7), riga(4, -0.42, 0.1, -0.42, 0.92, 0.012)],
      [[2, [[0, 0.98], [-0.24, 1.08], [-0.34, 1.26], [-0.1, 1.2]]], [3, [[0, 0.98], [0.06, 1.2], [0.26, 1.28], [0.2, 1.08]]], [4, [[-0.04, 0.98], [-0.05, 1.22], [0.04, 1.3], [0.05, 0.98]]]] ],
    fantasy: [
      [riga(4, 0.1, 0.6, 0.5, 1.26, 0.075, 0.03), riga(2, 0.27, 1.0, 0.42, 0.9, 0.05), riga(4, -0.1, 0.4, -0.44, -0.02, 0.04)],
      due([[4, [[0.2, 0.96], [0.36, 0.9], [0.52, 1.02], [0.5, 1.26], [0.42, 1.1], [0.3, 1.06]]]]),
      [riga(2, -0.44, 0, -0.44, 1.14, 0.045), giro(4, -0.44, 1.2, 0.09, 7), riga(2, -0.5, 1.1, -0.38, 1.1, 0.04)],
      [riga(0, 0.44, 0, 0.44, 1.24, 0.03), [2, [[0.44, 1.22], [0.44, 0.78], [0.58, 0.88], [0.72, 0.78], [0.72, 1.18]]]] ],
    scifi: [
      [riga(4, 0.24, 0.9, 0.3, 1.2, 0.025), giro(3, 0.3, 1.22, 0.05, 6), riga(4, 0.12, 0.96, 0.14, 1.1, 0.02), giro(2, 0.14, 1.12, 0.035, 6)],
      due([[4, [[0.34, 0.24], [0.47, 0.24], [0.47, 0.74], [0.42, 0.84], [0.34, 0.8]]], [3, [[0.36, 0.23], [0.47, 0.23], [0.415, 0.02]]]]),
      [...orlo(4, 0, 0.72, 0.54, 0.06, -1.25, 1.25, 9)],
      due([riga(0, 0.3, 0.56, 0.42, 0.56, 0.03), [2, [[0.42, 0.42], [0.66, 0.44], [0.66, 0.72], [0.42, 0.7]]], riga(4, 0.54, 0.43, 0.54, 0.71, 0.016)]) ],
    zombie: [
      [riga(2, 0.12, 0.6, 0.48, 1.18, 0.05, 0.12), riga(4, 0.36, 1.12, 0.28, 1.18, 0.022, 0), riga(4, 0.45, 1.02, 0.56, 0.98, 0.022, 0), riga(4, 0.46, 1.16, 0.5, 1.28, 0.022, 0)],
      [riga(2, -0.56, 0.72, 0.56, 0.88, 0.11), riga(4, -0.54, 0.3, 0.55, 0.18, 0.11), giro(0, -0.48, 0.735, 0.018, 5), giro(0, 0.48, 0.87, 0.018, 5)],
      [[2, [[0.34, 0.5], [0.5, 0.56], [0.62, 0.74], [0.56, 0.8], [0.34, 0.74]]], riga(2, 0.6, 0.74, 0.62, 0.94, 0.05, 0.02), riga(2, 0.55, 0.77, 0.52, 0.98, 0.05, 0.02), riga(2, 0.48, 0.76, 0.42, 0.95, 0.05, 0.02)],
      [riga(0, -0.44, 0, -0.44, 1.02, 0.035), [4, [[-0.44, 1.3], [-0.6, 1.02], [-0.28, 1.02]]], riga(0, -0.44, 1.2, -0.44, 1.11, 0.03), giro(0, -0.44, 1.065, 0.016, 5)] ],
    royale: [
      [[4, [[-0.3, 1.2], [-0.22, 1.34], [0, 1.41], [0.22, 1.34], [0.3, 1.2], [0.15, 1.24], [0, 1.2], [-0.15, 1.24]]], [2, [[-0.07, 1.22], [-0.08, 1.38], [0.08, 1.38], [0.07, 1.22]]], riga(0, -0.28, 1.21, -0.1, 0.98, 0.014), riga(0, 0.28, 1.21, 0.1, 0.98, 0.014)],
      [riga(0, 0.2, 0.7, 0.42, 1.02, 0.045), giro(1, 0.49, 1.13, 0.13, 9), giro(2, 0.49, 1.13, 0.09, 9)],
      due([[2, [[0.3, 0.3], [0.46, 0.34], [0.48, 0.72], [0.4, 0.86], [0.3, 0.86]]], riga(4, 0.36, 0.56, 0.47, 0.56, 0.05)]),
      [riga(0, -0.2, 0.66, -0.46, 1.22, 0.05, 0.035), riga(4, -0.44, 1.0, -0.56, 1.12, 0.06), riga(2, -0.3, 0.88, -0.36, 1.02, 0.08)] ],
    horror: [
      due([[1, [[0.34, 0.66], [0.46, 0.96], [0.66, 1.02], [0.72, 0.7], [0.62, 0.76], [0.55, 0.6], [0.46, 0.68], [0.36, 0.5]]]]),
      [[4, [[-0.07, 0.98], [-0.07, 1.16], [0.07, 1.14], [0.07, 0.98]]], [2, [[-0.05, 1.18], [0.02, 1.36], [0.06, 1.2], [0, 1.15]]], [3, [[-0.02, 1.18], [0.015, 1.27], [0.03, 1.18]]]],
      [riga(2, -0.34, 1.3, 0.34, 1.36, 0.045), riga(2, -0.03, 1.22, 0.03, 1.44, 0.045), riga(4, -0.3, 1.3, -0.28, 0.96, 0.012), riga(4, 0.3, 1.34, 0.28, 0.96, 0.012)],
      due([[2, [[0.16, 1.02], [0.44, 1.2], [0.5, 1.02], [0.44, 0.88]]], [4, [[0.09, 1.08], [0.18, 1.08], [0.2, 0.98], [0.09, 0.96]]]]) ],
    wasteland: [
      [-0.28, -0.14, 0, 0.14, 0.28].map((x, i) => [i % 2 ? 4 : 2, [[x - 0.07, 0.97], [x + 0.02, 1.16 + (2 - Math.abs(i - 2)) * 0.05], [x + 0.07, 0.97]]]),
      [riga(4, 0.16, 0.64, 0.42, 1.08, 0.065), [4, [[0.36, 1.06], [0.36, 1.2], [0.44, 1.26], [0.44, 1.14], [0.51, 1.1], [0.6, 1.17], [0.58, 1.05], [0.47, 0.99]]]],
      due([[2, [[0.34, 0.2], [0.49, 0.2], [0.49, 0.62], [0.34, 0.62]]], riga(0, 0.34, 0.41, 0.49, 0.41, 0.04), riga(4, 0.4, 0.62, 0.4, 0.72, 0.05)]),
      [...orlo(0, 0, 0.56, 0.6, 0.13, -2.2, 2.2, 12), ...[-1.9, -1.2, -0.5, 0.5, 1.2, 1.9].map((a) => riga(2, Math.sin(a) * 0.5, 0.56 + Math.cos(a) * 0.5, Math.sin(a) * 0.58, 0.56 + Math.cos(a) * 0.58, 0.05))] ],
    liceo: [
      [riga(2, -0.16, 0.6, -0.44, 1.1, 0.085), [4, [[-0.477, 1.08], [-0.403, 1.12], [-0.5, 1.22]]], [0, [[-0.482, 1.17], [-0.458, 1.185], [-0.5, 1.23]]]],
      due([[1, [[0.12, 0.97], [0.12, 1.2], [0.2, 1.42], [0.31, 1.22], [0.28, 0.97]]], [3, [[0.17, 1.0], [0.17, 1.2], [0.205, 1.33], [0.25, 1.2], [0.23, 1.0]]]]),
      [riga(4, 0.44, 0.06, 0.44, 1.12, 0.12), ...[0.2, 0.34, 0.48, 0.62, 0.76, 0.9, 1.04].map((y, i) => riga(0, i % 2 ? 0.45 : 0.42, y, 0.5, y, 0.016))],
      [[0, [[-0.4, 1.14], [0, 1.28], [0.4, 1.14], [0, 1.0]]], [1, [[-0.2, 1.08], [0.2, 1.08], [0.18, 0.96], [-0.18, 0.96]]], riga(4, 0.36, 1.13, 0.42, 0.9, 0.018), giro(4, 0.425, 0.87, 0.04, 5)] ],
    ufficio: [
      [riga(2, -0.3, 1.34, -0.04, 0.97, 0.06), riga(2, 0.3, 1.34, 0.04, 0.97, 0.06), [4, [[-0.08, 1.05], [0.08, 1.05], [0.08, 0.96], [-0.08, 0.96]]]],
      [[4, [[0.34, 0.12], [0.56, 0.12], [0.58, 0.42], [0.34, 0.42]]], ...orlo(4, 0.57, 0.28, 0.1, 0.035, 0.2, 2.9, 5), riga(3, 0.42, 0.47, 0.46, 0.62, 0.022), riga(3, 0.51, 0.47, 0.49, 0.6, 0.022)],
      [...orlo(4, -0.2, 1.06, 0.13, 0.03, -1.6, 1.6, 7), riga(4, -0.315, 0.8, -0.315, 1.06, 0.03), riga(4, -0.085, 0.8, -0.085, 1.06, 0.03), ...orlo(4, -0.2, 1.05, 0.07, 0.026, -1.6, 1.6, 5)],
      [riga(0, 0.44, 0, 0.44, 0.86, 0.028), [2, [[0.36, 0.52], [0.31, 0.9], [0.44, 1.16], [0.57, 0.9], [0.52, 0.52]]], riga(4, 0.44, 0.54, 0.44, 1.1, 0.014), riga(0, 0.44, 1.14, 0.44, 1.24, 0.02)] ],
    cyberpunk: [
      [riga(4, 0.14, 0.7, 0.5, 1.28, 0.05, 0.03), riga(2, 0.2, 0.92, 0.36, 0.83, 0.04), riga(0, -0.12, 0.3, -0.48, -0.02, 0.055)],
      due([[2, [[0.12, 0.98], [0.23, 1.22], [0.34, 0.95]]], [3, [[0.18, 0.99], [0.23, 1.12], [0.28, 0.98]]]]),
      [riga(3, -0.44, 0.16, -0.44, 0.86, 0.04), riga(4, -0.52, 0.3, -0.52, 0.7, 0.03), riga(3, 0.44, 0.16, 0.44, 0.86, 0.04), riga(4, 0.52, 0.3, 0.52, 0.7, 0.03)],
      [...orlo(0, 0, 0.66, 0.47, 0.05, -1.3, 1.3, 8), ...due([[2, [[0.34, 0.46], [0.49, 0.5], [0.52, 0.72], [0.46, 0.84], [0.34, 0.84]]]]), riga(4, -0.45, 0.84, -0.5, 1.12, 0.02), giro(3, -0.5, 1.13, 0.03, 5)] ],
  });

  /* ================= la carta =================
   * Strati della stessa sagoma: 0 cartoncino nero sfalsato, 1 bordo bianco, 2 ritratto con fascia, 3 basetta a terra (3 il piatto,
   * 4 lo spessore), da 10 in su il corredo (10 + variante). Ogni strato è doppio: le due metà combaciano finché il taglio è chiuso. */
  const ISTANZE = ['iPos', 'iStato', 'iAltro', 'iColore', 'iPiu'];
  const FORMA = [[-0.5, 0.02], [0.47, 0], [0.5, 0.9], [0.4, 1], [-0.46, 0.975]];
  function geometria(max, corredo) {
    const v = [], s = [], w = []; const cx = 0, cy = 0.5;
    const poli = (pts, strato, meta, tono) => { for (let i = 1; i < pts.length - 1; i++) for (const p of [pts[0], pts[i], pts[i + 1]]) { v.push(p[0], p[1], 0); s.push(strato, meta); w.push(tono || 0); } };
    // il contorno nero del corredo: la stessa figura spinta in fuori lungo gli spigoli
    const spinta = (p, d) => { const n = p.length, a = p.reduce((q, b, i) => q + b[0] * p[(i + 1) % n][1] - p[(i + 1) % n][0] * b[1], 0) < 0 ? -1 : 1; return p.map((b, i) => { const o = p[(i + n - 1) % n], c = p[(i + 1) % n], u = (h, k) => { const l = Math.hypot(k[0] - h[0], k[1] - h[1]) || 1; return [((k[1] - h[1]) / l) * a, (-(k[0] - h[0]) / l) * a]; }, m = u(o, b), e = u(b, c), k = Math.max(0.45, 1 + m[0] * e[0] + m[1] * e[1]); return [b[0] + ((m[0] + e[0]) / k) * d, b[1] + ((m[1] + e[1]) / k) * d]; }); };
    const cresce = (k, d) => FORMA.map(([x, y]) => [cx + (x - cx) * (1 + k * 1.375) + d[0], cy + (y - cy) * (1 + k) + d[1]]);
    (corredo || []).forEach((pezzi, q) => { const st = (p) => p.map(([x, y]) => [x / 0.727, y]); for (const m of [-1, 1]) { pezzi.forEach(([, p]) => poli(st(spinta(p, 0.022)), 10 + q, m, -1)); pezzi.forEach(([t, p], i) => poli(st(p), 10 + q, m, t + i * 0.01)); } });
    for (const m of [-1, 1]) { poli(cresce(0.035, [0.07, -0.035]), 0, m); poli(cresce(0, [0, 0]), 1, m); poli(cresce(-0.085, [0, 0]), 2, m); }
    const b = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; b.push([Math.sin(a) * 0.46, Math.cos(a) * 0.46]); } poli(b, 4, 0); poli(b, 3, 0);
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('aStrato', new T.Float32BufferAttribute(s, 2)); g.setAttribute('aTinta', new T.Float32BufferAttribute(w, 1));
    for (const n of ISTANZE) { const a = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); }
    g.instanceCount = 0; return g;
  }
  const VERT = (ombra) => `
    attribute vec2 aStrato; attribute float aTinta; varying float vTinta; attribute vec4 iPos, iStato, iAltro, iColore, iPiu; uniform vec3 uDestra, uVerso; uniform float uAlta, uScala; uniform vec4 uGriglia;
    varying vec2 vC; varying vec2 vUv; varying vec2 vStrato; varying vec4 vStato; varying vec4 vAltro; varying vec3 vCol; varying float vDist; varying vec2 vGiro; varying vec3 vM;
    void main(){
      float s = iPos.w*uScala, h = uAlta*s, w = h*.727; vec3 p; vC = position.xy; vStrato = aStrato; vTinta = aTinta; vStato = iStato; vAltro = iAltro; vCol = iColore.rgb;
      vec2 q = position.xy; vUv = vec2(clamp((q.x+.5),0.,1.), clamp(q.y,0.,1.));
      float col = floor(mod(iStato.x+.5, uGriglia.x)), riga = floor((iStato.x+.5)/uGriglia.x); vUv = vec2((col+vUv.x)/uGriglia.x, 1.-(riga+1.-vUv.y)/uGriglia.y); vGiro = vec2(cos(iPiu.x), iPiu.y);
      if(aStrato.x>2.5&&aStrato.x<5.){ float g = aStrato.x>3.5 ? 1.13 : 1.; p = iPos.xyz+vec3(q.x*w*1.05*g, aStrato.x>3.5 ? .06 : .06+.09*s, q.y*w*1.05*g); p.y -= iColore.w; }
      else if(aStrato.x>9.5&&(abs(aStrato.x-10.-floor(iAltro.z*3.999))>.5||iPos.w<.001)){ p = iPos.xyz; gl_Position = vec4(2.,2.,2.,1.); vDist = 1.; vM = p; return; }
      else {
        float c = iStato.z; // il taglio: la metà alta scivola giù lungo la lama, la bassa si inclina dall'altra parte
        if(c>0.){ float m = aStrato.y; float g = m*c*(.9+.5*iAltro.z); vec2 o = vec2(0.,.32); q -= o; q = mat2(cos(g),sin(g),-sin(g),cos(g))*q; q += o+vec2(m*c*.62, m>0.?c*.35-c*c*1.25:-c*c*.42); }
        float t = iStato.y; q = mat2(cos(t),sin(t),-sin(t),cos(t))*q; q.x += (iAltro.z-.5)*.1*q.y; q.x *= vGiro.x;
        vec3 su = normalize(vec3(0.,1.,0.)-uVerso*.32*max(0.,uVerso.y)); vec3 de = normalize(uDestra+uVerso*(iAltro.z-.5)*.34);
        p = iPos.xyz + de*q.x*w*(1.+iStato.w*.3) + su*q.y*h*(1.+iStato.w*.3) + uVerso*(aStrato.x>9.5 ? (aTinta<-.5 ? -.05 : -.03+fract(aTinta)*.1) : aStrato.x*.05+.04)*s; p.y += .07*s;
      }
      vM = p; vec4 v = viewMatrix*vec4(p,1.); vDist = -v.z; gl_Position = projectionMatrix*v; ${ombra ? '' : 'gl_Position.z -= .0004*gl_Position.w*(aStrato.x<2.5?1.:aStrato.x>9.5?.4:0.); if(aStrato.x>9.5){ vec4 b = projectionMatrix*viewMatrix*vec4(p-uVerso*1.25,1.); gl_Position.z = b.z/b.w*gl_Position.w; }'}
    }`;
  const TAGLIO = `float lama = (vC.y-.5)-(vC.x*.62+.04*sin(vC.x*31.+vAltro.z*20.)); if((vStrato.x<2.5||vStrato.x>9.5)&&vStrato.y*lama<0.) discard;`;
  const FRAG = `precision highp float; ${M.GLSL.comune}
    varying vec2 vC; varying vec2 vUv; varying vec2 vStrato; varying vec4 vStato; varying vec4 vAltro; varying vec3 vCol; varying float vDist; varying vec2 vGiro; varying vec3 vM; uniform sampler2D uAtlante; uniform vec4 uMira; varying float vTinta; uniform float uBasetta;
    vec3 viva(float i){ vec3 c = tono(i); return i>2.5 ? mix(c, vec3(.968,.96,.941), uNotte*(i>3.5?.86:.42)) : c; }
    // la folla tra la camera e chi conta si apre a punti: di chi sta davanti non resta niente, di chi sta ai lati la sagoma
    void fai(){ if(uMira.w<=.01||vStato.w>.5||vAltro.w<.05) return; vec3 d = uMira.xyz-cameraPosition; float l = length(d); d /= l; vec3 q = vM-cameraPosition; float t = dot(q,d); if(t>l-.5) return; float r = length(q-d*t); if(punti(smoothstep(uMira.w*1.15, uMira.w*.8, r)*min(1.,vAltro.w*2.2)*1.05)>.5) discard; }
    void main(){ ${TAGLIO} fai();
      vec3 c, carta = viva(4.); float k = vStrato.x;
      if(k>9.5) { c = vTinta<-.5 ? uPal[0] : viva(floor(vTinta+.02)); if(vTinta>-.5&&vTinta<.5) c = uPal[1]; if(vAltro.y>.5) c = uPal[2]; }
      else if(k>3.5) c = uPal[0];
      else if(k>2.5) { float q = length(vC), g = atan(vC.y,vC.x); c = carta; // il piatto della basetta: un disegno per ambiente, e l'anello del colore di squadra
        if(uBasetta>.5) { float d = uBasetta<1.5 ? step(.62,rumore(vC*26.)) : uBasetta<2.5 ? step(abs(fract(vC.x*7.)-.5),.07) : uBasetta<3.5 ? max(step(abs(fract(vC.x*5.+.5)-.5),.06),step(abs(fract(vC.y*5.+.5)-.5),.06)) : step(.5,fract((vC.x+vC.y)*4.5)); c = mix(carta, uPal[2], d); }
        if(q>.3) c = uPal[0]; if(q>.335&&q<.405) c = vCol; }
      else if(k<.5) c = mix(uPal[0], uPal[2], step(.5,vStato.w));
      else if(k<1.5) c = vAltro.y>.5 ? uPal[2] : carta;
      else if(vGiro.x<0.) c = step(.5,fract((vC.x*.727+vC.y)*4.))>.5 ? uPal[2] : uPal[0]; // il dorso: strisce
      else { vec4 t = texture2D(uAtlante, vUv); float l = dot(t.rgb,vec3(.3,.59,.11)); float fascia = step(vC.y+vC.x*.05,.235);
        if(fascia>.5) { c = vC.y+vC.x*.05>.2 ? vCol : mix(uPal[0], carta, smoothstep(.35,.65,l)); }
        else if(vAltro.x<0.) c = t.rgb; else c = mix(uPal[0], viva(vAltro.x), smoothstep(.1,.72,l));
        if(vStato.z>0.) { float b = step(.5,l); c = mix(uPal[0],carta,b); } }
      if(vAltro.w>0.&&(k<2.5||k>9.5)) { float b = dot(c,vec3(.3,.59,.11)); c = mix(c, b>.4 ? uPal[1] : uPal[0], punti(vAltro.w*1.9)); }  // chi non c'entra si spegne a punti e resta una sagoma scura
      if(vGiro.y>0.&&k>.5&&k<2.5&&vGiro.x>0.) { float d = (vC.y-.54)-vC.x*.74-.012*sin(vC.x*23.+vAltro.z*9.); if(abs(d)<.036*(1.-abs(vC.x)*.9)&&vC.x+.56<vGiro.y*1.12) c = vec3(.93,.13,.18); }   // il segno di chi non c'è più
      if(vStato.z>.72) { if(punti((vStato.z-.72)*3.6)>.5) discard; }   // la carta tagliata si consuma
      gl_FragColor = vec4(nebbia(c,vDist),1.);
    }`;
  const FRAG_O = `precision highp float; varying vec2 vC; varying vec2 vStrato; varying vec4 vStato; varying vec4 vAltro; void main(){ if((vStrato.x>2.5&&vStrato.x<9.5)||vStato.z>.72) discard; ${TAGLIO} gl_FragColor = vec4(1.); }`;

  /* ================= l'atlante dei ritratti ================= */
  class Atlante {
    constructor(max, nitida) { const [TW, TH] = nitida ? [160 * nitida, 220 * nitida] : misureDi(max); this.TW = TW; this.TH = TH; this.k = TW / 160; this.col = Math.max(nitida ? 1 : 4, Math.ceil(Math.sqrt(max * 1.4))); this.righe = Math.ceil(max / this.col); const c = (this.c = document.createElement('canvas')); c.width = this.col * TW; c.height = this.righe * TH; this.x = c.getContext('2d'); this.t = new T.CanvasTexture(c); this.t.colorSpace = T.NoColorSpace; this.t.minFilter = T.LinearMipmapLinearFilter; this.t.anisotropy = 4; this.giro = 0; this.versi = {}; }
    scrivi(i, p) { // dipinge il ritratto i; ritorna il tono con cui stamparlo (-1 = a colori)
      const { x } = this, TW = 160, TH = 220, X = (i % this.col) * this.TW, Y = Math.floor(i / this.col) * this.TH, r = M.caso(p.id), v = M.volto(p), giro = this.giro + ':' + (this.versi[i] = (this.versi[i] || 0) + 1); const dentro = (fn) => { x.save(); x.translate(X, Y); x.scale(this.k, this.k); x.beginPath(); x.rect(0, 0, TW, TH); x.clip(); fn(); x.restore(); this.t.needsUpdate = true; M.sporca(); };
      const nome = () => { const y0 = TH * 0.795; x.fillStyle = '#000'; x.fillRect(0, y0, TW, TH - y0); const s = String(p.name || '').toUpperCase(); let px = 34; x.textBaseline = 'middle'; x.textAlign = 'center'; const f = () => { x.font = 'italic 900 ' + px + 'px Archivo, "Arial Narrow", Arial, sans-serif'; if ('fontStretch' in x) x.fontStretch = 'extra-condensed'; }; f(); let w = x.measureText(s).width; const primo = s.split(/\s+/)[0]; const testo = w > TW * 1.5 ? primo : s; w = x.measureText(testo).width; if (w > TW * 0.8) { px = Math.max(17, px * (TW * 0.8) / w); f(); } x.fillStyle = '#fff'; x.fillText(testo, TW / 2, TH * 0.882, TW * 0.84); };
      const sagoma = () => { x.fillStyle = '#fff'; x.fillRect(0, 0, TW, TH); x.fillStyle = '#000'; x.beginPath(); x.moveTo(0, TH * 0.8); x.lineTo(TW * 0.1, TH * 0.62); x.lineTo(TW * 0.36, TH * 0.52); x.lineTo(TW * 0.3, TH * 0.34); x.lineTo(TW * 0.36, TH * 0.16); x.lineTo(TW * 0.56, TH * 0.1); x.lineTo(TW * 0.7, TH * 0.2); x.lineTo(TW * 0.69, TH * 0.38); x.lineTo(TW * 0.62, TH * 0.52); x.lineTo(TW * 0.9, TH * 0.62); x.lineTo(TW, TH * 0.8); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'italic 900 58px Archivo, Impact, sans-serif'; x.fillText(iniziali(p.name), TW * 0.5, TH * 0.67); };
      dentro(() => { sagoma(); nome(); });
      if (leggibile(v.url)) M.immagine(v.url).then((im) => { if (!im || giro !== this.giro + ':' + this.versi[i]) return; dentro(() => { const area = TH * 0.82, k = Math.max(TW / im.width, area / im.height) * (v.vero ? 1 : 1.04 + r() * 0.14), w = im.width * k, h = im.height * k; if (!v.vero && r() < 0.5) { x.translate(TW, 0); x.scale(-1, 1); } x.drawImage(im, (TW - w) / 2, v.vero ? Math.min(0, (area - h) * 0.28) : (area - h) * 0.42, w, h); }); dentro(nome); });
      return v.vero ? -1 : [TONI.carta, TONI.carta, TONI.chiaro, TONI.carta, TONI.tinta][r.int(0, 4)];
    }
    libera() { this.giro++; this.t.dispose(); }
  }

  const _d = new T.Vector3(), _v = new T.Vector3();
  const coloreDi = (c) => { const k = new T.Color(); try { k.set(c || '#ffffff'); } catch (e) { k.set('#ffffff'); } return [k.r, k.g, k.b]; };
  /* ================= la compagnia =================
   * const P = M.pedine(L, { alta }); P.elenco([{ id, name, gender, img, color }]); P.poni(id, [x, y, z]); P.muovi(id, punti) … */
  class Pedine {
    constructor(L, o) {
      this.L = L; this.o = Object.assign({ alta: 2.1, max: 12, crescono: true }, o); this.liberi = []; this.capienza = 0; this.tutte = new Map(); this.macchie = [];
      const u = (this.u = { uDestra: { value: new T.Vector3(1, 0, 0) }, uVerso: { value: new T.Vector3(0, 0, 1) }, uAlta: { value: this.o.alta }, uScala: { value: 1 }, uGriglia: { value: new T.Vector4(4, 4, 0, 0) }, uAtlante: { value: null }, uBasetta: { value: 0 } });
      const ar = L.arena; this.corredo = this.o.corredo || (ar && (ar.def.corredo || CORREDI[ar.id])) || null; if (ar) u.uBasetta.value = { classico: 1, fantasy: 1, wasteland: 1, horror: 2, liceo: 2, scifi: 3, cyberpunk: 3, ufficio: 3, zombie: 4, royale: 4 }[ar.id] || 0;
      this.g = geometria(this.o.max, this.corredo); this.m = new T.Mesh(this.g, new T.ShaderMaterial({ uniforms: Object.assign(M.uniformi(), u), vertexShader: VERT(false), fragmentShader: FRAG, side: T.DoubleSide })); this.m.frustumCulled = false; (this.o.dove || L.scena).add(this.m);
      if (this.o.ombra !== false) { this.getto = M.getta(L, this.m, new T.ShaderMaterial({ uniforms: u, vertexShader: VERT(true), fragmentShader: FRAG_O, side: T.DoubleSide })); L.ombraViva = true; }
      this.testi = document.fonts && document.fonts.status !== 'loaded' ? document.fonts.ready.then(() => { if (this.atlante) this.ridipingi(); }) : null;
    }
    // chi c'è: aggiunge, toglie e aggiorna senza rifare tutto. Ritorna { nuovi, tolti }
    elenco(lista) {
      const voluti = new Map(lista.map((p) => [p.id, p])), nuovi = [], tolti = []; if (!this.atlante || lista.length > this.capienza) this.ingrandisci(lista.length);
      [...this.tutte.keys()].forEach((id) => { if (!voluti.has(id)) { tolti.push(id); this.togli(id); } });
      lista.forEach((p) => { const f = [p.name, p.gender, p.img ? p.img.length + p.img.slice(-24) : ''].join('|'), a = this.tutte.get(p.id); if (a) { a.dati = p; a.colore = coloreDi(p.color); if (a.firma !== f) { a.firma = f; a.tono = this.atlante.scrivi(a.i, p); } return; }
        const r = M.caso(p.id), i = this.liberi.pop(); nuovi.push(p.id); this.tutte.set(p.id, { i, id: p.id, dati: p, firma: f, x: 0, y: 0, z: 0, su: 0, s: 1, tilt: 0, tiltR: r.tra(-0.05, 0.05), taglio: 0, evid: 0, spento: 0, colpita: 0, giro: 0, segno: 0, caso: r(), colore: coloreDi(p.color), tono: this.atlante.scrivi(i, p), viva: true, vista: true, zona: -1 }); });
      this.scrivi(); return { nuovi, tolti };
    }
    // più posto: atlante e geometria nuovi, chi c'era resta dov'era
    ingrandisci(n) {
      this.capienza = this.o.nitida ? Math.max(2, n) : Math.max(12, Math.ceil(n * 1.3)); if (this.atlante) this.atlante.libera(); this.atlante = new Atlante(this.capienza, this.o.nitida); this.u.uAtlante.value = this.atlante.t; this.u.uGriglia.value.set(this.atlante.col, this.atlante.righe, 0, 0);
      const g = geometria(this.capienza, this.corredo), vecchia = this.g; this.g = g; this.m.geometry = g; if (this.getto) this.getto.geometry = g; if (vecchia) vecchia.dispose(); g.instanceCount = this.capienza;
      this.liberi = Array.from({ length: this.capienza }, (_, i) => this.capienza - 1 - i); this.tutte.forEach((a) => { a.i = this.liberi.pop(); a.tono = this.atlante.scrivi(a.i, a.dati); });
    }
    togli(id) { const a = this.tutte.get(id); if (!a) return; this.fermo(a); if (a.viaggio) a.viaggio.ferma(); if (a.luceA) a.luceA.ferma(); this.liberi.push(a.i); this.tutte.delete(id); this.g.attributes.iPos.array[a.i * 4 + 3] = 0; }
    ridipingi() { this.tutte.forEach((p) => { p.tono = this.atlante.scrivi(p.i, p.dati); }); }
    una(id) { return this.tutte.get(id); }
    // un gesto per volta: quello nuovo ferma il vecchio, e annulla dice come si torna in riga. Il risultato dice se è arrivato in
    // fondo: chi viene rimesso in piedi mentre si spezza non deve sparire un attimo dopo
    gesto(a, o, fn, annulla) { this.fermo(a); const v = M.anima(o, fn); a.atto = { v, annulla }; return v.fine.then((ok) => { if (a.atto && a.atto.v === v) a.atto = null; return ok; }); }
    fermo(a) { const q = a.atto; if (!q) return; a.atto = null; if (!q.v.viva) return; q.v.ferma(); if (q.annulla) q.annulla(); }
    poni(id, p, zona) { const a = this.tutte.get(id); if (!a) return; this.fermo(a); if (a.viaggio) { a.viaggio.ferma(); a.viaggio = null; } a.x = p[0]; a.y = p[1]; a.z = p[2]; a.su = 0; a.tilt = 0; if (zona != null) a.zona = zona; }
    // lungo una strada di punti, a saltelli: un salto ogni passo e mezzo, la carta dondola
    muovi(id, punti, o) {
      const a = this.tutte.get(id); if (!a || !punti.length) return Promise.resolve(); o = o || {}; this.fermo(a); const da = [a.x, a.y, a.z], via = [da, ...punti]; const lung = [0]; for (let i = 1; i < via.length; i++) lung.push(lung[i - 1] + Math.hypot(via[i][0] - via[i - 1][0], (via[i][1] - via[i - 1][1]) * 0.8, via[i][2] - via[i - 1][2]));
      const tot = lung[lung.length - 1]; if (tot < 0.05) { this.poni(id, punti[punti.length - 1]); return Promise.resolve(); } const salti = Math.max(1, Math.round(tot / 1.7)), ms = o.ms || clamp(tot * 82, 340, 1700); if (a.viaggio) a.viaggio.ferma();
      const v = (a.viaggio = M.anima({ ms, ritardo: o.ritardo || 0, ease: E.lin }, (k) => { const e = k < 0.12 ? k * k * 4.1 : k > 0.88 ? 1 - (1 - k) * (1 - k) * 4.1 : k, d = clamp(e, 0, 1) * tot; let i = 1; while (i < lung.length - 1 && lung[i] < d) i++; const q = lung[i] > lung[i - 1] ? (d - lung[i - 1]) / (lung[i] - lung[i - 1]) : 1; a.x = lerp(via[i - 1][0], via[i][0], q); a.y = lerp(via[i - 1][1], via[i][1], q); a.z = lerp(via[i - 1][2], via[i][2], q); const f = clamp(k, 0, 1) * salti * Math.PI; a.su = Math.abs(Math.sin(f)) * 0.62 * a.s; a.tilt = Math.sin(f) * (Math.floor(f / Math.PI) % 2 ? 0.17 : -0.17); }));
      return v.fine.then(() => { if (a.viaggio === v) { a.viaggio = null; a.su = 0; a.tilt = 0; } });
    }
    // un sobbalzo sul posto: chi parla, chi riceve qualcosa
    sobbalza(id, o) { const a = this.tutte.get(id); if (!a || !a.viva || a.viaggio) return Promise.resolve(); o = o || {}; const f = o.forza || 1; return this.gesto(a, { ms: o.ms || 420, ritardo: o.ritardo, ease: E.lin }, (k) => { a.su = Math.sin(Math.PI * k) * 0.9 * f; a.tilt = Math.sin(k * Math.PI * 3) * 0.12 * f * (1 - k); }, () => { a.su = 0; a.tilt = 0; }); }
    // colpita ma viva: lampo sul bordo e strattone all'indietro
    colpisci(id, da) { const a = this.tutte.get(id); if (!a || !a.viva) return Promise.resolve(); const d = da ? Math.sign(_v.set(a.x - da.x, 0, a.z - da.z).dot(this.u.uDestra.value)) || 1 : 1; return this.gesto(a, { ms: 460, ease: E.lin }, (k) => { a.colpita = k < 0.55 ? 1 : 0; a.tilt = -d * 0.42 * Math.sin(Math.PI * Math.min(1, k * 1.2)) * (1 - k * 0.5); a.su = Math.sin(Math.PI * k) * 0.35; }, () => { a.colpita = 0; a.tilt = 0; a.su = 0; }); }
    // chi attacca si butta verso chi subisce e torna
    affonda(id, verso) { const a = this.tutte.get(id), b = this.tutte.get(verso); if (!a || !a.viva || !b || a.viaggio) return Promise.resolve(); this.fermo(a); const x = a.x, z = a.z, dx = b.x - x, dz = b.z - z, l = Math.hypot(dx, dz) || 1, q = Math.min(l * 0.72, 1.7) / l, s = Math.sign(_v.set(dx, 0, dz).dot(this.u.uDestra.value)) || 1; const torna = () => { a.x = x; a.z = z; a.tilt = 0; a.su = 0; }; return this.gesto(a, { ms: 380, ease: E.lin }, (k) => { const e = k < 0.38 ? E.in(k / 0.38) : 1 - E.out((k - 0.38) / 0.62); a.x = x + dx * q * e; a.z = z + dz * q * e; a.tilt = -s * 0.5 * e; a.su = 0.25 * e; if (k >= 1) torna(); }, torna); }
    // la fine: due metà che scivolano, la macchia che resta
    spezza(id, o) {
      const a = this.tutte.get(id); if (!a || !a.viva) return Promise.resolve(); o = o || {}; this.fermo(a); a.viva = false; if (a.viaggio) { a.viaggio.ferma(); a.viaggio = null; } a.su = 0; if (o.macchia !== false) this.macchia(a.x, a.y, a.z, o.subito);
      if (o.subito) { a.taglio = 1; a.vista = false; return Promise.resolve(); }
      return this.gesto(a, { ms: o.ms || 950, ease: (t) => t }, (k) => { a.colpita = k < 0.12 ? 1 : 0; a.taglio = k < 0.12 ? 0.02 : 0.02 + 0.98 * E.in((k - 0.12) / 0.88); }).then((ok) => { if (ok) a.vista = false; });
    }
    // nelle arene dove non muore nessuno si esce di scena: la carta si gira di taglio e vola via
    esce(id, o) { const a = this.tutte.get(id); if (!a || !a.viva) return Promise.resolve(); this.fermo(a); a.viva = false; if (o && o.subito) { a.vista = false; return Promise.resolve(); } return this.gesto(a, { ms: 800, ease: E.lin }, (k) => { a.su = E.in(k) * 16; a.s = 1 - k * 0.5; a.tilt = k * k * 3; }).then((ok) => { if (ok) { a.vista = false; a.s = 1; a.su = 0; a.tilt = 0; } }); }
    rianima(id) { const a = this.tutte.get(id); if (!a) return; this.fermo(a); Object.assign(a, { viva: true, vista: true, taglio: 0, colpita: 0, su: 0, s: 1, tilt: 0 }); }
    macchia(x, y, z, subito) {
      const url = ((G.LOS_ASSETS || {}).fx || {}).impatto; if (!url) return; if (!this.trama) { this.trama = M.trama(url); this.L.roba.push(this.trama); }
      const m = new T.Mesh(this.quadro || (this.quadro = new T.PlaneGeometry(1, 1)), M.stampa({ mappa: this.trama, modo: 'maschera', tono: 'nero', terra: true })), r = M.caso(x + ',' + z), s = r.tra(2.3, 3.4); m.rotation.set(-Math.PI / 2, 0, r() * 6.28); m.position.set(x, y + 0.075, z); m.renderOrder = 2; this.L.scena.add(m); this.macchie.push(m); if (this.macchie.length > 40) this.togliMacchia(this.macchie.shift());
      if (subito) m.scale.setScalar(s); else M.anima({ ms: 260, ritardo: 90, ease: E.out }, (k) => m.scale.setScalar(Math.max(0.001, s * k)));
    }
    // la carta si gira su se stessa: da chi c'era a chi arriva (o entra di taglio se prima non c'era nessuno)
    gira(id, o) { const a = this.tutte.get(id); if (!a) return Promise.resolve(); o = o || {}; const da = o.da != null ? o.da : -Math.PI * 1.5; return M.anima({ ms: o.ms || 520, ritardo: o.ritardo, ease: E.out }, (k) => { a.giro = lerp(da, 0, k); a.su = Math.sin(Math.PI * Math.min(1, k * 1.3)) * (o.salto || 0.4); }).fine; }
    togliMacchia(m) { this.L.scena.remove(m); m.material.dispose(); }
    pulisci() { this.macchie.forEach((m) => this.togliMacchia(m)); this.macchie = []; }
    // mette in luce qualcuno e spegne gli altri; senza elenco torna tutto normale
    // il segno rosso che cancella un volto
    segna(id, o) { const a = this.tutte.get(id); if (!a) return Promise.resolve(); o = o || {}; if (o.subito) { a.segno = 1; return Promise.resolve(); } return M.anima({ ms: o.ms || 240, ritardo: o.ritardo, ease: E.out }, (k) => { a.segno = k; }).fine; }
    evidenzia(ids, o) { const s = new Set(ids || []); this.tutte.forEach((p) => { const e = s.has(p.id) ? 1 : 0, q = s.size && !e ? (o && o.spegni != null ? o.spegni : 0.55) : 0; if (p.eT !== e || p.sT !== q) { p.eT = e; p.sT = q; const a = p.evid, b = p.spento; if (p.luceA) p.luceA.ferma(); p.luceA = M.anima({ ms: 240, sempre: true }, (k) => { p.evid = lerp(a, e, k); p.spento = lerp(b, q, k); }); } }); }
    // chi è sotto il puntatore: la carta più vicina allo schermo che contiene il punto
    tocca(cx, cy) { let id = null, best = 1e9; const h = this.o.alta * this.u.uScala.value; this.tutte.forEach((p) => { if (!p.vista || !p.viva) return; const a = M.proietta(p.x, p.y, p.z, this.L), b = M.proietta(p.x, p.y + h * p.s, p.z, this.L); if (!a || !a.davanti) return; const H = a.y - b.y, w = H * 0.42; if (cy < b.y - 4 || cy > a.y + 6 || Math.abs(cx - (a.x + b.x) / 2) > w + 4) return; _v.set(p.x, p.y, p.z); const d = _v.distanceTo(this.L.camera.cam.position); if (d < best) { best = d; id = p.id; } }); return id; }
    testa(id) { const p = this.tutte.get(id); return p ? [p.x, p.y + p.su + this.o.alta * this.u.uScala.value * p.s, p.z] : null; }
    aggiorna(dt, t) {
      const c = this.L.camera.cam, u = this.u; _d.setFromMatrixColumn(c.matrixWorld, 0); _d.y = 0; u.uDestra.value.copy(_d.normalize()); _v.setFromMatrixColumn(c.matrixWorld, 2); u.uVerso.value.copy(_v.normalize());
      if (this.o.crescono) { const r = this.L.camera.p.r * this.L.camera.extra.r; u.uScala.value = clamp(r / 38, 1, 2.05); }
      this.tempo = t; this.scrivi();
    }
    scrivi() {
      const g = this.g.attributes, P = g.iPos.array, S = g.iStato.array, A = g.iAltro.array, C = g.iColore.array, X = g.iPiu.array, t = this.tempo || 0, calma = M.ridotto ? 0 : 1;
      this.tutte.forEach((p) => { const i = p.i * 4, b = p.viaggio || !p.viva ? 0 : calma; P[i] = p.x; P[i + 1] = p.y + p.su + p.evid * 0.25; P[i + 2] = p.z; P[i + 3] = p.vista ? p.s : 0; S[i] = p.i; S[i + 1] = p.tilt + p.tiltR + Math.sin(t * 1.6 + p.caso * 30) * 0.018 * b; S[i + 2] = p.taglio; S[i + 3] = p.evid; A[i] = p.tono; A[i + 1] = p.colpita; A[i + 2] = p.caso; A[i + 3] = p.spento; C[i] = p.colore[0]; C[i + 1] = p.colore[1]; C[i + 2] = p.colore[2]; C[i + 3] = p.su + p.evid * 0.25; X[i] = p.giro; X[i + 1] = p.segno; });
      for (const n of ISTANZE) g[n].needsUpdate = true;
    }
    svuota() { this.tutte.forEach((p) => { this.fermo(p); if (p.viaggio) p.viaggio.ferma(); if (p.luceA) p.luceA.ferma(); }); this.tutte.clear(); this.pulisci(); this.g.attributes.iPos.array.fill(0); this.g.attributes.iPos.needsUpdate = true; this.liberi = Array.from({ length: this.capienza }, (_, i) => this.capienza - 1 - i); }
    libera() { this.svuota(); if (this.atlante) this.atlante.libera(); (this.o.dove || this.L.scena).remove(this.m); this.g.dispose(); this.m.material.dispose(); if (this.getto) { this.L.scenaOmbra.remove(this.getto); this.L.gettano = this.L.gettano.filter((x) => x[1] !== this.getto); } this.L.ombraViva = false; }
  }
  // la tavola dei volti è la cosa più pesante che ha: se ne va insieme al luogo
  M.pedine = (L, o) => { const P = new Pedine(L, o); (L.dopo = L.dopo || []).push((dt, t) => P.aggiorna(dt, t)); L.roba.push({ dispose: () => { if (P.atlante) P.atlante.libera(); } }); return P; };

  /* ================= la figura grande =================
   * Una persona sola, da palco: la figura intera ritagliata (o il ritratto) su più fogli distanziati, con il cartoncino
   * dietro e la base. → { gruppo, metti(t), aggiorna(dt, t) } */
  const FIG_V = 'varying vec2 vUv; varying float vDist; uniform float uSfasa; void main(){ vUv = uv; vec4 v = modelViewMatrix*vec4(position,1.); vDist = -v.z; gl_Position = projectionMatrix*v; }';
  const FIG_F = `precision highp float; ${M.GLSL.comune} varying vec2 vUv; varying float vDist; uniform sampler2D uMappa; uniform float uModo, uTonoS, uScopri; uniform vec2 uPx;
    // dove la figura esce dal foglio (spalle, busto) il bordo è strappato, mai un taglio dritto
    float al(vec2 u){ if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) return 0.; float d = min(u.x, 1.-u.x), s = .012+.05*rumore(vec2(u.y*13.,u.x>.5?3.:9.))+.02*rumore(vec2(u.y*47.,5.)); float f = u.y-(.01+.045*rumore(vec2(u.x*11.,7.))+.02*rumore(vec2(u.x*39.,2.))); return (d<s||f<0.)?0.:texture2D(uMappa,u).a; }
    void main(){ float a = al(vUv); float taglio = step(vUv.y+(rumore(vec2(vUv.x*9.,2.))-.5)*.16, uScopri*1.2-.05); vec3 c;
      if(uModo<.5){ if(a<.5||taglio<.5) discard; vec3 t = texture2D(uMappa,vUv).rgb; float l = dot(t,vec3(.3,.59,.11)); c = l<.2?uPal[0]: mix(uPal[0], l>.62?uPal[4]:uPal[2], step(.5,1.-punti(clamp((.58-l)*2.1,0.,1.)))); }
      else if(uModo<1.5){ if(a<.5||taglio<.5) discard; c = texture2D(uMappa,vUv).rgb; }
      else { float m = a; for(int i=0;i<8;i++){ float g = float(i)*.785398; m = max(m, al(vUv+vec2(cos(g),sin(g))*uPx)); } if(m<.5||taglio<.5) discard; c = tono(uTonoS); }
      gl_FragColor = vec4(nebbia(c,vDist),1.); }`;
  M.figura = (L, o) => {
    o = Object.assign({ alta: 9 }, o); const gruppo = new T.Group(); (o.dove || L.scena).add(gruppo); const fogli = [];
    const foglio = (modo, tono, z, px, dx, dy) => { const u = Object.assign(M.uniformi(), { uMappa: { value: null }, uModo: { value: modo }, uTonoS: { value: TONI[tono] || 0 }, uScopri: { value: 1 }, uPx: { value: new T.Vector2(px, px) }, uSfasa: { value: 0 } }); const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: u, vertexShader: FIG_V, fragmentShader: FIG_F, side: T.DoubleSide })); m.position.set(dx, dy, z); m.visible = false; m.frustumCulled = false; gruppo.add(m); fogli.push({ m, u, px, dx, dy, t0: u.uTonoS.value }); return m; };
    foglio(2, 'nero', -0.35, 0.02, 0.35, -0.12); foglio(2, o.tono || 'tinta', -0.7, 0.024, 0.85, 0.1); foglio(2, 'carta', -0.12, 0.011, 0, 0); foglio(0, 'carta', 0, 0, 0, 0);
    const api = { gruppo, chi: null, fogli, guarda(cam, q) { gruppo.rotation.y = Math.atan2(cam.position.x - gruppo.position.x, cam.position.z - gruppo.position.z) * (q != null ? q : 1); }, spento(v) { fogli.forEach((f, i) => { f.u.uModo.value = v ? 2 : i === 3 ? 0 : 2; f.u.uTonoS.value = v ? (i === 2 ? TONI.scuro : TONI.nero) : f.t0; }); M.sporca(); }, visibile(v) { gruppo.visible = v; }, scopri(k) { fogli.forEach((f, i) => { f.u.uScopri.value = clamp(k * 1.35 - (3 - i) * 0.1, 0, 1); }); },
      metti(t, url) { api.chi = t; const f = url || M.figuraDi(t), v = M.volto(t), foto = !!t.img && !url, src = foto ? t.img : f || v.url; if (!leggibile(src)) { fogli.forEach((x) => (x.m.visible = false)); return Promise.resolve(false); }
        return M.immagine(src).then((im) => { if (!im || api.chi !== t) return false; const tr = new T.Texture(im); tr.colorSpace = T.NoColorSpace; tr.minFilter = T.LinearFilter; tr.generateMipmaps = false; tr.needsUpdate = true; if (api.trama) api.trama.dispose(); api.trama = tr; const k = im.width / im.height, H = o.alta * (foto || !f ? 0.86 : 1), W = H * k;
          fogli.forEach((x, i) => { x.u.uMappa.value = tr; const q = o.alta / 9; x.m.scale.set(W, H, 1); x.m.position.set(x.dx * q, H / 2 + x.dy * q, x.m.position.z); x.u.uPx.value.set((x.px * H) / W, x.px); if (i === 3) x.u.uModo.value = foto ? 1 : 0; x.m.visible = true; }); M.sporca(); return true; }); },
      libera() { if (api.trama) api.trama.dispose(); (o.dove || L.scena).remove(gruppo); fogli.forEach((f) => { f.m.geometry.dispose(); f.m.material.dispose(); }); } };
    return api;
  };
})(typeof window !== 'undefined' ? window : globalThis);
