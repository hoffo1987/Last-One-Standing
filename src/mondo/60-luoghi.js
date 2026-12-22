/* Last One Standing — il mondo 3D, luoghi del sito (src/mondo/60-luoghi.js).
 * Chi c'è e che cosa fa nei luoghi che non sono arene. Lo scenario attorno (src/mondo/scene/<nome>.js) dice solo dove
 * mettersi: def.posti(n), def.primo, def.gradini, def.caduti(n), def.posto(d). */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const { lerp, E, clamp } = M;

  /* ================= isola (home) =================
   * Attorno all'isola bruciano i lumi dei concorrenti della partita dimostrativa: quando uno cade, il suo si spegne. */
  M.logica('isola', (S) => { let n = -1; return {
    lumi(vivi, tot) { if (vivi === n) return; const meno = n >= 0 && vivi < n; n = vivi; if (S.vivo.lumi) S.vivo.lumi(vivi, tot || 24, meno); },
  }; });

  /* ================= schieramento (concorrenti) =================
   * Tutto il cast in fila sulle gradinate, e davanti la carta grande di chi è scelto. */
  M.logica('schieramento', (S, L) => {
    const d = S.def, P = M.pedine(L, { alta: d.altaPedina || 2.6, crescono: false }), B = M.pedine(L, { alta: d.altaPrimo || 8, crescono: false, nitida: 4 }); let lista = [], scelto = null, visto = null;
    const cade = (id, i, tutti) => { const a = P.una(id); if (!a) return; M.anima({ ms: 460, ritardo: tutti ? Math.min(i * 24, 900) : 0, ease: E.in }, (k) => { a.vista = k > 0; a.su = (1 - k) * 15; a.giro = (1 - k) * 5; }).fine.then(() => { a.su = 0; a.giro = 0; P.sobbalza(id, { forza: 0.35, ms: 260 }); if (!tutti) M.effetti.scossa(0.35); }); };
    return {
      pedine: P, primo: B,
      elenco(l, o) {
        o = o || {}; lista = l.slice(); const { nuovi } = P.elenco(lista), q = d.posti(lista.length), primi = nuovi.length === lista.length;
        lista.forEach((t, i) => { const a = P.una(t.id), p = q[i % q.length]; if (nuovi.includes(t.id)) { P.poni(t.id, p); if (!o.subito && !M.ridotto) cade(t.id, i, primi || nuovi.length > 3); } else if (Math.hypot(a.x - p[0], a.z - p[2]) > 0.05) { if (o.subito) P.poni(t.id, p); else P.muovi(t.id, [p], { ms: 420 }); } });
        if (scelto && !lista.some((t) => t.id === scelto)) this.scegli(null); else if (scelto) { const t = lista.find((x) => x.id === scelto); B.elenco([t]); B.poni(t.id, d.primo); }
        M.sporca();
      },
      scegli(id, o) {
        o = o || {}; if (id === scelto) return; scelto = id; P.evidenzia(id ? [id] : [], { spegni: 0 }); const t = lista.find((x) => x.id === id); if (S.vivo.scelto) S.vivo.scelto(!!t);
        const metti = () => { B.elenco(t ? [t] : []); visto = t ? t.id : null; if (!t) return; B.poni(t.id, d.primo); if (o.subito) { B.una(t.id).giro = 0; return; } B.una(t.id).giro = Math.PI / 2; M.anima({ ms: 420, ease: E.kick }, (k) => { const a = B.una(t.id); if (a) { a.giro = (Math.PI / 2) * (1 - k); a.su = Math.sin(Math.PI * clamp(k, 0, 1)) * 0.5; } }).fine.then(() => { const a = B.una(t.id); if (a) { a.giro = 0; a.su = 0; } }); };
        const v = visto && B.una(visto); if (v && !o.subito) M.anima({ ms: 150, ease: E.in }, (k) => { v.giro = -(Math.PI / 2) * k; }).fine.then(() => { if (scelto === id) metti(); }); else metti(); M.sporca();
      },
      sobbalza(id) { P.sobbalza(id); }, tocca: (x, y) => P.tocca(x, y),
    };
  });

  /* ================= podio (esito) =================
   * Chi ha vinto sul piedistallo rotto, a figura intera dove c'è; chi è caduto dietro, spento. */
  M.logica('podio', (S, L) => {
    const d = S.def, F = [], carte = M.pedine(L, { alta: d.altaCarta || 6, crescono: false, nitida: 3 }), P = M.pedine(L, { alta: d.altaPedina || 2.4, crescono: false }); let chiave = '', festa = null;
    return {
      vincitori(l, o) {
        o = o || {}; const g = d.gradini, k0 = l.map((t) => t.id + (t.img ? t.img.length : '')).join('|'); if (k0 === chiave && !o.ancora) return Promise.resolve(); chiave = k0; const chi = l.slice(0, g.length), senza = []; if (S.vivo.vincitori) S.vivo.vincitori(chi.length);
        F.forEach((f, i) => { if (i >= chi.length) f.visibile(false); });
        return Promise.all(chi.map((t, i) => { const f = F[i] || (F[i] = M.figura(L, { alta: (d.altaFigura || 9) * (i ? 0.84 : 1) })); f.gruppo.position.set(...g[i]); f.visibile(true); f.scopri(o.subito || M.ridotto ? 1 : 0); return f.metti(t).then((ok) => { if (chiave !== k0) return; if (!ok) { f.visibile(false); senza.push([t, g[i]]); return; } if (!o.subito) return M.anima({ ms: 900, ritardo: 160 + i * 140, ease: E.lin }, (k) => f.scopri(k)).fine; }); })).then(() => { if (chiave !== k0) return; carte.elenco(senza.map((x) => x[0])); senza.forEach((x) => carte.poni(x[0].id, x[1])); });
      },
      caduti(l) { const q = d.caduti ? d.caduti(l.length) : []; P.elenco(q.length ? l.slice(0, q.length) : []); l.slice(0, q.length).forEach((t, i) => { P.poni(t.id, q[i]); const a = P.una(t.id); a.spento = 0.5; a.tiltR = (a.caso - 0.5) * 0.5; }); M.sporca(); },
      festa(v) { if (!festa && v) festa = S.polvere(Object.assign({ tipo: 'coriandoli', n: 420, area: [46, 34, 46], centro: [0, 13, 0], vel: [0.5, -4.2, 0.4], grande: 0.36, toni: ['carta', 'tinta', 'chiaro', 'nero'], quanta: 0 }, d.coriandoli)); if (festa) { const a = festa.userData.quanta; M.anima({ ms: 900, sempre: true }, (k) => { festa.userData.quanta = lerp(a, v ? 1 : 0, k); }); } },
      aggiorna() { F.forEach((f) => f.guarda(L.camera.cam, 0.86)); },
    };
  });

  /* ================= sala (trofei) =================
   * Una giostra di insegne ritagliate: quella scelta sta al centro, grande; le altre scorrono ai lati lungo def.posto(d),
   * dove d è la distanza (con segno) da quella scelta. Quelle ancora da vincere sono sagome nere. */
  M.logica('sala', (S, L) => {
    const d = S.def, posto = d.posto || ((q) => ({ p: [q * 5.2, 0.4 - Math.abs(q) * 0.1, -Math.min(9, Math.abs(q) * 2.6)], s: 1 / (1 + Math.abs(q) * 0.42), ry: clamp(-q * 0.35, -0.9, 0.9) })); const V = 5; let lista = [], dove = 0, volo = null, t0 = 0; const vive = new Map();
    const disponi = () => { lista.forEach((x, i) => { const q = i - dove; let f = vive.get(x.id); if (Math.abs(q) > V + 0.6) { if (f) { f.libera(); vive.delete(x.id); } return; } if (!f) { f = M.figura(L, { alta: d.altaInsegna || 7 }); f.arriva = f.metti({ id: x.id, name: x.nome || '' }, x.url).then(() => { f.spento(!x.preso); }); vive.set(x.id, f); } const p = posto(q); f.gruppo.position.set(...p.p); f.gruppo.scale.setScalar(p.s * clamp(V + 0.6 - Math.abs(q), 0, 1)); f.gruppo.rotation.y = p.ry || 0; f.q = q; }); M.sporca(); };
    return {
      elenco(l) { lista = l.slice(); vive.forEach((f, id) => { if (!lista.some((x) => x.id === id)) { f.libera(); vive.delete(id); } }); dove = clamp(dove, 0, Math.max(0, lista.length - 1)); disponi(); lista.forEach((x) => { const f = vive.get(x.id); if (f && f.fogli[3].u.uMappa.value) f.spento(!x.preso); }); },
      scegli(id, o) { const i = lista.findIndex((x) => x.id === id); if (i < 0) return; if (volo) volo.ferma(); if (S.vivo.scelto) S.vivo.scelto(!!lista[i].preso); const a = dove, lontano = Math.abs(i - a); if (o && o.subito) { dove = i; disponi(); return; } volo = M.anima({ ms: clamp(320 + lontano * 70, 320, 900), ease: E.out }, (k) => { dove = lerp(a, i, k); disponi(); }); },
      // quando l'immagine di quello scelto (e di quelli accanto) è davvero sul piedistallo: serve a chi scatta una foto
      pronto() { return Promise.all([...vive.values()].map((f) => f.arriva)); },
      aggiorna(dt, t) { t0 = t; vive.forEach((f) => { if (Math.abs(f.q) < 0.5) f.gruppo.rotation.y = Math.sin(t0 * 0.9) * 0.34 * (1 - Math.abs(f.q) * 2); }); },
      libera() { vive.forEach((f) => f.libera()); vive.clear(); },
    };
  });
})(typeof window !== 'undefined' ? window : globalThis);
