/* Last One Standing — i nomi delle zone sopra la scena (src/mondo/85-targhe.js).
 * Sono elementi della pagina, non del 3D: dicono come si chiama una zona e quanti ci sono dentro, e si toccano. Le usano sia
 * il mondo (90-ponte.js, che le fa seguire alla camera) sia le stampe (95-stampe.js, che le tengono ferme sulla figura). */
(function (G) {
  'use strict';
  const doc = G.document; if (!doc) return;
  const $ = (s) => doc.querySelector(s), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const TG = (G.LOS_TARGHE = { lista: [] }); let sim = null, ingombri = [], giro = 0;
  TG.svuota = () => { TG.lista = []; sim = null; const box = $('#zoneTag'); if (box) box.textContent = ''; };
  // le scrive una volta per partita; scegli(i) è chiamata quando se ne tocca una
  TG.scrivi = (SIM, scegli) => {
    const box = $('#zoneTag'); if (!box) return; if (!SIM || !SIM.spatial) { TG.svuota(); return; } // le prime partite salvate non registravano le zone
    if (sim === SIM && TG.lista.length) return; sim = SIM; box.textContent = '';
    TG.lista = SIM.spatial.zones.map((z, i) => { const b = doc.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = 'zt'; const n = String(z.name).replace(/^(?:l['’]|il |lo |la |i |gli |le )/i, ''); b.innerHTML = '<b></b><i></i>'; b.firstChild.textContent = n.charAt(0).toUpperCase() + n.slice(1); b.addEventListener('click', () => scegli(i)); box.appendChild(b); return { b, n: b.lastChild, w: 0, h: 0 }; });
  };
  // chi è vivo, zona per zona
  TG.dentro = (SIM, i) => { const s = SIM.phases[i].snap, c = {}; Object.keys(s.zones || {}).forEach((id) => { if (s.alive.includes(id)) (c[s.zones[id]] = c[s.zones[id]] || []).push(id); }); return c; };
  TG.conta = (SIM, i) => { const c = TG.dentro(SIM, i), chiuse = SIM.phases[i].snap.closed || []; TG.lista.forEach((t, z) => { const n = (c[z] || []).length; t.n.textContent = n; t.b.classList.toggle('vuota', !n); t.b.classList.toggle('chiusa', chiuse.includes(z)); t.w = 0; }); };
  // quello che la pagina ha già messo sulla scena: il numero dei superstiti, le linguette
  function misuraIngombri() { ingombri = ['.dr-n', '.dr-l', '.tally', '.stabs'].map((s) => { const e = $('#v-diretta ' + s); return e && e.offsetParent !== null ? e.getBoundingClientRect() : null; }).filter((r) => r && r.width > 4); }
  // punti: uno per zona, { x, y, ok } in pixel dello schermo; f: la finestra libera. Due targhe non si coprono mai: quella
  // più in basso scende quanto basta, e davanti a un ingombro ci si sposta dalla parte più corta
  TG.posa = (punti, f, sub) => {
    if (sub || giro++ % 24 === 0) misuraIngombri(); const messe = [];
    TG.lista.map((t, i) => ({ t, q: punti[i] || { x: 0, y: 0, ok: false } })).sort((a, b) => a.q.y - b.q.y).forEach(({ t, q }) => {
      if (!t.w) { t.w = t.b.offsetWidth; t.h = t.b.offsetHeight; }
      const ok = q.ok && q.x > f.x + 8 && q.x < f.x + f.w - 8 && q.y > f.y + t.h && q.y < f.y + f.h - 20; if (t.ok !== ok) { t.ok = ok; t.b.classList.toggle('on', ok); } if (!ok) return;
      let y = q.y - t.h, x = clamp(q.x - t.w / 2, f.x + (f.x > 4 ? 18 + 46 * (1 - clamp((y - f.y) / f.h, 0, 1)) : 8), f.x + f.w - t.w - 6); // la lastra del testo ha il bordo storto: in alto sporge di più
      ingombri.forEach((r) => { if (x + t.w <= r.left - 6 || x >= r.right + 6 || y + t.h <= r.top - 4 || y >= r.bottom + 4) return; const via = x + t.w + 8 - r.left, giu = r.bottom + 5 - y; if (giu < via && giu < 46) y += giu; else x -= via; });
      if (x < f.x + 4) { t.ok = false; t.b.classList.remove('on'); return; }
      messe.forEach((p) => { if (Math.abs(p.x + p.w / 2 - x - t.w / 2) < (p.w + t.w) / 2 + 4 && Math.abs(p.y - y) < t.h + 3) y = p.y + t.h + 3; }); messe.push({ x, y, w: t.w }); t.x = x; t.y = y;
      t.b.style.transform = 'translate(' + (x - f.x).toFixed(1) + 'px,' + (y - f.y).toFixed(1) + 'px)';
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
