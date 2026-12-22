/* Last One Standing — le stampe (src/mondo/95-stampe.js).
 * Quando il 3D manca o è spento, dietro alla pagina c'è una stampa: lo stesso luogo, fotografato una volta sola in scala di
 * grigi (tools/mondo/stampe.mjs → assets/stampe) e tinto dal foglio di stile con la tinta della pagina. Si compone nella
 * finestra libera come farebbe la camera, e ci si avvicina quando si sceglie una zona. Sopra ci sta quello che nel mondo
 * sarebbe in scena: il concorrente scelto, chi ha vinto sul piedistallo, il trofeo, chi c'è in ogni zona, i caduti in cielo.
 * Ascolta le stesse chiamate del ponte (90-ponte.js) e non fa nulla finché il 3D è acceso. */
(function (G) {
  'use strict';
  const doc = G.document; if (!doc || !doc.body) return;
  const root = doc.documentElement, P = (G.LOS_PONTE = G.LOS_PONTE || {}), TG = G.LOS_TARGHE, A = G.LOS_ASSETS || {}, ST = A.stampe || {}, SEGNI = A.segni || {}, LK = G.LOS_LOOK || {};
  const LW = 1600, $$ = (s) => [...doc.querySelectorAll(s)], esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const DOVE = { home: 'isola', cast: 'schieramento', esito: 'podio', trofei: 'sala' }, BUIO = { n: 1, fallen: 1, finale: 1, dis: 1 };
  // per ogni stampa: il centro del soggetto e quanto ne deve stare per forza nella finestra (frazioni del foglio)
  const FUOCO = { isola: [0.5, 0.5, 0.74, 0.96], schieramento: [0.5, 0.52, 0.34, 0.74], podio: [0.5, 0.42, 0.5, 0.8], sala: [0.52, 0.49, 0.44, 0.74], arena: [0.5, 0.49, 0.64, 0.9] };
  // i fogli delle arene sono più alti (tools/mondo/stampe.mjs)
  const alto = () => (DOVE[st.vista] ? 1000 : 1280);
  const st = { vista: 'home', arena: 'classico', vuota: true, scelto: null, cast: [], trofei: [], trofeo: null, esito: null, sim: null, fase: 0, zona: null };
  let box = null, foglio = null, lastra = null, sopra = null, cielo = null, gruppi = null, ore = '', chi = '', messo = '', firma = '', chiesto = 0;
  const serve = () => root.classList.contains('senza-mondo');

  const volto = (t) => { const F = LK.fx || A.fx || {}, da = F.volti && Object.keys(F.volti).length ? F.volti : F.occhi; return t.img || (LK.pickFor && da && LK.pickFor(da, t.gender || 'M', t.id)) || ''; };
  const carta = (t, cl, stile) => '<div class="st-carta ' + (cl || '') + (t.img ? ' foto' : '') + '" style="' + (stile || '') + '">' + (volto(t) ? '<img src="' + esc(volto(t)) + '" alt="">' : '') + '<b>' + esc(t.name) + '</b></div>';

  /* ---------- che cosa c'è sul foglio ---------- */
  const nomeDi = () => DOVE[st.vista] || st.arena;
  function stampa() {
    const nome = nomeDi(); if (nome === messo) return; messo = nome;
    const url = ST[nome], dipinta = !url && (A.arene || {})[nome]; lastra.classList.toggle('dipinta', !!dipinta); lastra.classList.remove('pronta');
    const u = url || dipinta; if (!u) { lastra.style.backgroundImage = 'none'; return; }
    const im = new Image(); im.onload = () => { if (messo !== nome) return; lastra.style.backgroundImage = 'url("' + u + '")'; lastra.classList.add('pronta'); root.classList.add('mondo-su'); }; im.src = u;
  }
  const posto = (a, b) => 'left:' + (a[0] * 100).toFixed(2) + '%;top:' + (b[1] * 100).toFixed(2) + '%;height:' + ((a[1] - b[1]) * 100).toFixed(2) + '%';
  // chi vince in due sta al centro e a destra: a sinistra c'è il titolo
  const gradino = (i) => (i === 1 && st.esito.vincitori.length === 2 ? 2 : i);
  function figure() {
    let h = '', su = '', giu = ''; const S = SEGNI[messo] || [];
    if (st.vista === 'cast' && S.length > 1) { const t = st.cast.find((x) => x.id === st.scelto) || st.cast[0]; if (t) h = carta(t, 'st-prima', posto(S[0], S[1])); }
    else if (st.vista === 'esito' && st.esito) (st.esito.vincitori || []).slice(0, 5).forEach((t, i) => {
      const p = gradino(i), a = S[p * 2], b = S[p * 2 + 1], F = (LK.fx || {}).vincitori; if (!a || !b) return; const f = !t.img && F && LK.pickFor && LK.pickFor(F, t.gender || 'M', t.id);
      h += f ? '<div class="st-figura" style="--k:' + i + ';' + posto(a, b) + '"><img src="' + esc(f) + '" alt=""></div>' : carta(t, 'st-vince', '--k:' + i + ';' + posto(a, b));
    });
    else if (st.vista === 'trofei' && S.length > 1) { const x = st.trofei.find((q) => q.id === st.trofeo); if (x && x.url) h = '<div class="st-figura st-trofeo' + (x.preso ? '' : ' manca') + '" style="' + posto(S[0], S[1]) + '"><img src="' + esc(x.url) + '" alt=""></div>'; }
    else if (st.vista === 'diretta' && st.sim && !st.vuota) {
      const ph = st.sim.phases[st.fase], uno = (id) => st.sim.tributes.find((t) => t.id === id);
      if (ph.kind === 'fallen') su = (ph.deaths || []).slice(0, 10).map((id, i) => { const t = uno(id); return t ? carta(t, 'st-caduto', '--k:' + i) : ''; }).join('');
      else { const c = TG ? TG.dentro(st.sim, st.fase) : {}; S.forEach((q, z) => { const l = c[z] || []; if (l.length) giu += '<div class="st-gruppo via" data-z="' + z + '">' + l.slice(0, 5).map((id, i) => { const t = uno(id); return t ? carta(t, '', '--k:' + i) : ''; }).join('') + (l.length > 5 ? '<i>+' + (l.length - 5) + '</i>' : '') + '</div>'; }); }
    }
    if (h !== firma) { firma = h; sopra.innerHTML = h; } if (su !== ore) { ore = su; cielo.innerHTML = su; } if (giu !== chi) { chi = giu; gruppi.innerHTML = giu; }
  }

  /* ---------- come una camera: il soggetto sta nella finestra, il foglio copre tutto quello che si vede ---------- */
  let guardata = null; const RO = G.ResizeObserver ? new ResizeObserver(() => serve() && presto()) : null; // un pannello che si apre stringe la finestra
  function finestra() {
    const W = G.innerWidth, H = G.innerHeight; if ((st.vista === 'home' || st.vista === 'esito') && G.scrollY > H * 0.6) return null;
    const e = $$('#v-' + st.vista + ' [data-finestra]').find((x) => x.getClientRects().length && x.offsetWidth > 40 && x.offsetHeight > 40); if (!e) return null; if (RO && e !== guardata) { RO.disconnect(); RO.observe((guardata = e)); }
    const r = e.getBoundingClientRect(); return r.bottom < 80 || r.top > H - 80 ? null : { x: r.left, y: r.top, w: r.width, h: r.height, W, H };
  }
  function posa(subito) {
    if (!box || !serve()) return; const W = G.innerWidth, H = G.innerHeight, f = finestra() || { x: 0, y: 0, w: W, h: H }, q = FUOCO[messo] || FUOCO.arena, S = SEGNI[messo] || [], z = st.zona != null && !DOVE[st.vista] ? S[st.zona] : null, LH = alto();
    const fx = z ? z[0] : q[0], fy = z ? Math.min(0.8, z[1] + 0.05) : q[1], cx = f.x + f.w / 2, cy = f.y + f.h / 2;
    let w = Math.min(f.w / q[2], (f.h / q[3]) * (LW / LH)) * (z ? 1.75 : 1);
    // che cosa si vede davvero: nell'esito e tra i trofei tutta la larghezza; altrove la finestra e un po' di più, perché le
    // lastre hanno i bordi storti. Una finestra alta quanto lo schermo si vede da cima a fondo
    const m = W * 0.13, largo = st.vista === 'esito' || st.vista === 'trofei', ritta = st.vista !== 'cast' && st.vista !== 'trofei' && f.h > H * (W > 760 ? 0.5 : 0.7); // tra i concorrenti e i trofei sotto alla finestra c'è sempre la scheda
    const x0 = largo ? 0 : Math.max(0, f.x - m), x1 = largo ? W : Math.min(W, f.x + f.w + m), y0 = ritta || f.y < H * 0.3 ? 0 : f.y - 130, y1 = ritta ? H : Math.min(H, f.y + f.h + 60); // sotto al foglio c'è il suo riflesso
    w = Math.max(w, (cx - x0) / fx, (x1 - cx) / (1 - fx), ((cy - y0) / fy) * (LW / LH), ((y1 - cy) / (1 - fy)) * (LW / LH)); const k = w / LW, y = cy - fy * LH * k; let x = cx - fx * w;
    // in due devono starci tutti e due: il foglio scorre di quanto serve, senza scoprire i bordi
    if (st.vista === 'esito' && st.esito && st.esito.vincitori.length === 2) { const fuori = x + 0.83 * w - W + 6; if (fuori > 0) x = Math.max(W - w, x - Math.min(fuori, Math.max(0, x + 0.39 * w - 6))); }
    if (subito) box.classList.add('ferma'); foglio.style.setProperty('--alto', LH + 'px'); foglio.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')';
    if (st.vista === 'diretta' && TG && TG.lista.length) {
      TG.posa(S.map((p) => ({ x: x + p[0] * w, y: y + p[1] * LH * k, ok: !ore })), f, true);
      // i volti stanno appesi sotto alla targa della loro zona
      [...gruppi.children].forEach((g) => { const l = TG.lista[+g.dataset.z], ok = !!(l && l.ok && l.y + l.h + g.offsetHeight < f.y + f.h - 34); g.classList.toggle('via', !ok); if (ok) g.style.transform = 'translate(' + Math.max(f.x + 8, Math.min(f.x + f.w - g.offsetWidth - 4, l.x + l.w / 2 - g.offsetWidth / 2)).toFixed(1) + 'px,' + (l.y + l.h + 1).toFixed(1) + 'px)'; });
    }
    // i caduti stanno in cielo: nella parte alta della finestra, più grandi se sono pochi, senza finire sotto al contatore
    if (ore) {
      const n = cielo.children.length, e = doc.querySelector('#v-diretta .dr-conto'), r = e && e.offsetParent !== null ? e.getBoundingClientRect() : null, sx = f.x + (W > 760 ? 40 : 4), vw = (r && r.width > 20 ? Math.min(r.left - 6, f.x + f.w) : f.x + f.w) - sx, su = Math.max(f.y, W > 760 ? 84 : 62), vh = (f.y + f.h - su) * 0.76; let per = 1, c = 0;
      for (let q = 1; q <= n; q++) { const v = Math.min(W > 760 ? 210 : 124, vw / q - 18, vh / Math.ceil(n / q) / 1.4 - 18); if (v > c) { c = v; per = q; } } // la disposizione in cui vengono più grandi
      c = Math.max(40, Math.floor(c)); const lar = per * (c + 18); cielo.style.cssText = 'left:' + (sx + Math.max(0, (vw - lar) / 2)).toFixed(0) + 'px;top:' + su + 'px;width:' + lar + 'px;--c:' + c + 'px';
    }
    if (subito) { void foglio.offsetWidth; box.classList.remove('ferma'); }
  }
  function disegna(subito) {
    if (!serve()) { if (box) { box.remove(); box = null; messo = firma = ore = chi = ''; } return; }
    if (!box) { box = doc.createElement('div'); box.id = 'stampa'; box.setAttribute('aria-hidden', 'true'); box.innerHTML = '<div class="st-foglio"><div class="st-lastra"><i class="st-specchio"></i><i class="st-velo"></i><div class="st-sopra"></div></div></div><div class="st-gruppi"></div><div class="st-cielo"></div>'; doc.body.prepend(box); foglio = box.firstChild; lastra = foglio.firstChild; sopra = lastra.lastChild; cielo = box.lastChild; gruppi = cielo.previousSibling; subito = true; }
    const diretta = st.vista === 'diretta' && st.sim && !st.vuota; box.dataset.vista = st.vista; box.classList.toggle('buio', !!(diretta && BUIO[st.sim.phases[st.fase].kind])); box.classList.toggle('giorno', !!(diretta && !BUIO[st.sim.phases[st.fase].kind]));
    if (TG) { if (diretta) { TG.scrivi(st.sim, toccaZona); TG.conta(st.sim, st.fase); } else TG.svuota(); }
    const cambia = nomeDi() !== messo; stampa(); figure(); posa(subito || cambia);
  }
  // la pagina finisce di impaginarsi subito dopo aver parlato col ponte: si misura al fotogramma seguente
  const presto = (subito) => { chiesto = chiesto || (subito ? 2 : 1); if (chiesto === 1 && subito) chiesto = 2; if (presto.id) return; presto.id = requestAnimationFrame(() => { presto.id = 0; const s = chiesto === 2; chiesto = 0; disegna(s); }); };
  function toccaZona(i) { const v = st.zona === i ? null : i; P.zona(v); doc.dispatchEvent(new CustomEvent('los:zona', { detail: { zona: v } })); }

  /* ---------- le chiamate della pagina ---------- */
  const ascolta = (nome, fn) => { const prima = P[nome]; P[nome] = function (...d) { try { fn(...d); if (serve()) presto(); } catch (e) { console.error('Stampe, ' + nome + ':', e); } return prima ? prima.apply(this, d) : undefined; }; };
  ascolta('vista', (v, d) => { d = d || {}; st.vista = v; if (d.arena) st.arena = d.arena; st.vuota = !!d.vuota; st.zona = null; });
  ascolta('arena', (id) => { st.arena = id; st.zona = null; });
  ascolta('zona', (i) => { st.zona = i == null ? null : i; });
  ascolta('cast', (l, id) => { st.cast = l || []; if (id !== undefined) st.scelto = id; });
  ascolta('scelto', (id) => { st.scelto = id; });
  ascolta('trofei', (l) => { st.trofei = l || []; });
  ascolta('trofeo', (id) => { st.trofeo = id; });
  ascolta('esito', (d) => { st.esito = d; });
  ascolta('fase', (SIM, i) => { if (st.sim !== SIM || st.fase !== i) st.zona = null; st.sim = SIM; st.fase = i; st.arena = SIM.theme; st.vuota = false; });
  ascolta('evento', (ev) => { st.zona = ev && ev.place && ev.place.zone != null ? ev.place.zone : null; });
  doc.addEventListener('los:mondo', () => presto(true)); G.addEventListener('resize', () => serve() && presto(true));
  G.addEventListener('scroll', () => serve() && presto(), { passive: true });
  new MutationObserver(() => { if (serve() !== !!box) presto(true); }).observe(root, { attributes: true, attributeFilter: ['class'] });
  if (serve()) presto(true);
})(typeof window !== 'undefined' ? window : globalThis);
