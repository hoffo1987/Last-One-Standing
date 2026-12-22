/* Last One Standing — il mondo 3D, regia della diretta (src/mondo/70-regia3d.js).
 * Una fase della partita (SIM.phases[i]) diventa una scena sull'arena: arriva l'ora giusta, il tempo cambia, le pedine si
 * spostano lungo i passaggi, i fatti più gravi si vedono uno per uno con la camera addosso, le zone chiuse precipitano.
 *
 *   const R = M.regia(L)          // L è il luogo dell'arena, già costruito
 *   R.apre(SIM, o)                // comincia una partita nuova: le pedine cadono al loro posto, poi parte la prima fase
 *   R.metti(SIM, i, o)            // lo stato a fine fase, senza animazioni: arrivo sulla pagina, salti, passi indietro
 *   R.avanza(SIM, i, o)           // la fase messa in scena
 *   R.guarda(ev, { rifai })       // chi legge è su questo fatto: la camera ci va (rifai: lo si rivede)
 *   R.campo()                     // campo lungo
 *   R.zona(z)                     // la camera la prende chi guarda; quello che deve succedere succede lo stesso
 *   R.lascia()                    // si esce dalla pagina: al ritorno la fase si rimette in scena da capo
 *   R.smonta()                    // l'arena torna vuota, com'è nella pagina di scelta
 * o: { morbida: nessuno muore, tempo: ms prima della fase seguente (se la riproduzione è accesa) }
 * Quando un fatto prende la camera, sul documento parte «los:momento» { ev, ms, occhi }: la pagina ne accende il testo (occhi:
 * prima del colpo c'è il tempo per la fascia degli sguardi). Ogni pedina che esce manda «los:caduto» { id, fase }, uno stato
 * messo senza animazioni «los:stato» { fase }: è da qui che la pagina conta i superstiti.
 * La regia non decide niente: legge quello che il motore del gioco ha già stabilito. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const { E, clamp } = M;

  // che ora fa in ogni tipo di fase: 0 giorno, 1 notte
  const ORA = { b: 0, d: 0, n: 1, f: 0.25, dis: 0.55, fallen: 1, finale: 0.85 };
  // quanto pesa un fatto per la camera
  const PESO = { kill: 10, death: 9, betray: 7, love: 5, ally: 3, heal: 2, item: 2, hurt: 2, none: 0 };

  // la stessa partita, anche se un intervento ne ha riscritto il seguito
  const stessa = (a, b) => !!a && !!b && (a === b || (a.seed === b.seed && a.theme === b.theme && a.tributes.length === b.tributes.length));

  class Regia {
    constructor(L) { this.L = L; this.A = L.arena; this.P = M.pedine(L, { alta: 2.1 }); this.sim = null; this.fase = -1; this.timer = new Set(); this.attesa = []; this.posti = new Map(); this.auto = 0; this.su = null; this.allarmi = new Set(); this.alto = null; }

    /* ---------- il tempo della scena: si può tagliare in ogni momento ---------- */
    dopo(ms, fn) { const a = M.anima({ ms: 1, ritardo: ms }, () => {}); const v = { a }; this.timer.add(v); a.fine.then((ok) => { this.timer.delete(v); if (ok) try { fn(); } catch (e) { console.error('Regia:', e); } }); return v; }
    ferma() { this.auto++; this.timer.forEach((v) => v.a.ferma()); this.timer.clear(); }
    // quello che della fase non si è ancora visto succede subito, senza effetti
    concludi() { this.ferma(); this.pareggia(true); this.coriandoli(0); this.fuori = null; this.attesa.splice(0).forEach((x) => this.toglie(x.id, true)); this.posti.forEach((p, id) => { const a = this.P.una(id); if (a && a.viaggio) this.P.poni(id, p.p, p.z); }); this.cieloVia(true); }
    // la terra è quella di fine fase anche per chi legge o va avanti prima del tempo: le strisce d'allarme si spengono e le zone
    // che dovevano ancora precipitare lo fanno adesso
    pareggia(subito) { this.allarmi.forEach((z) => this.A.allarme(z, false)); this.allarmi.clear(); const ph = this.sim && this.fase >= 0 && this.sim.phases[this.fase]; if (ph) (ph.snap.closed || []).forEach((z) => this.A.chiudi(z, { subito })); }

    /* ---------- chi sta dove ---------- */
    zonaDi(SIM, i, id) { const z = (SIM.phases[i].snap.zones || {})[id]; return z != null && this.A.lastre[z] ? z : 0; }
    // un posto nella piazza per ognuno; chi c'era già resta il più possibile dov'era
    disponi(SIM, i, ids, dove) {
      const per = new Map(); ids.forEach((id) => { const z = dove && dove[id] != null ? dove[id] : this.zonaDi(SIM, i, id); if (!per.has(z)) per.set(z, []); per.get(z).push(id); });
      const q = new Map(); per.forEach((l, z) => { const n = (id) => { const p = this.posti.get(id); return p && p.z === z ? p.n : 1e3; }; l.sort((a, b) => n(a) - n(b)); l.forEach((id, k) => q.set(id, { z, n: k, p: this.A.posto(z, k, l.length) })); });
      return q;
    }
    persone(SIM, ids) { const s = new Set(ids); return SIM.tributes.filter((t) => s.has(t.id)); }

    /* ---------- lo stato a fine fase ---------- */
    metti(SIM, i, o) {
      this.o = o || {}; this.concludi(); const ph = SIM.phases[i], A = this.A, P = this.P, vivi = ph.snap.alive; this.sim = SIM; this.fase = i;
      P.elenco(this.persone(SIM, vivi)); vivi.forEach((id) => P.rianima(id)); P.evidenzia([]); this.posti = this.disponi(SIM, i, vivi); this.posti.forEach((p, id) => P.poni(id, p.p, p.z));
      P.pulisci(); if (!this.o.morbida) ((SIM.spatial || {}).deaths || []).filter((d) => d.ph <= i && A.lastre[d.zone]).slice(-36).forEach((d, k) => { const p = A.posto(d.zone, k % 9, 9); P.macchia(p[0], p[1], p[2], true); });
      A.riapri(); (ph.snap.closed || []).forEach((z) => A.chiudi(z, { subito: true })); A.accendi(-1);
      A.ora(ORA[ph.kind] != null ? ORA[ph.kind] : 0, 0); if (ph.kind !== 'fallen') A.meteo(ph.meteo && ph.meteo.n);
      if (ph.kind === 'fallen') this.caduti(ph, true); else this.campo(700); this.dice('los:stato', { fase: i }); M.sporca();
    }

    /* ---------- l'apertura: tutti cadono nella zona di partenza ---------- */
    apre(SIM, o) {
      if (M.ridotto || !M.attivo) return this.metti(SIM, 0, o);
      this.o = o = o || {}; this.concludi(); this.P.svuota(); this.posti = new Map(); this.sim = SIM; this.fase = -1; const A = this.A, P = this.P, via = (SIM.spatial || {}).start || {}, per = new Map();
      A.riapri(); A.accendi(-1); A.ora(0, 0); A.meteo(''); P.elenco(SIM.tributes); P.pulisci(); P.evidenzia([]);
      SIM.tributes.forEach((t) => { const z = A.lastre[via[t.id]] ? via[t.id] : 0; if (!per.has(z)) per.set(z, []); per.get(z).push(t.id); });
      let k = 0, zona = 0; per.forEach((l, z) => { if (l.length > (per.get(zona) || []).length) zona = z; l.forEach((id, n) => { const p = A.posto(z, n, l.length), a = P.una(id), r = M.caso(id); this.posti.set(id, { z, n, p }); P.poni(id, p, z); a.vista = false; const rit = 520 + k * Math.min(46, 1100 / SIM.tributes.length); k++; const giri = r.tra(3, 7), giu = () => { a.vista = true; a.su = 0; a.giro = 0; }; P.gesto(a, { ms: 420, ritardo: rit, ease: E.in }, (q) => { a.vista = q > 0; a.su = (1 - q) * 26; a.giro = (1 - q) * giri; }, giu).then((ok) => { if (!ok) return; giu(); P.sobbalza(id, { forza: 0.4, ms: 260 }); if (n % 3 === 0) M.effetti.scossa(0.22); }); }); });
      const base = this.L.pose.base; this.L.camera.metti(Object.assign({}, A.inquadra(zona, { r: 34 }), { el: 0.95 })); this.L.camera.vola(per.size > 1 ? base : A.inquadra(zona, { r: 30, el: 0.4 }), { ms: 2100, ease: E.io });
      M.sporca(); this.dopo(2300, () => this.avanza(SIM, 0, o));
    }

    /* ---------- la fase in scena ---------- */
    avanza(SIM, i, o) {
      if (M.ridotto || !M.attivo || !stessa(SIM, this.sim) || i !== this.fase + 1) return this.metti(SIM, i, o);
      this.concludi(); this.sim = SIM; this.o = o = o || {}; this.fase = i; const giro = this.auto, ph = SIM.phases[i], A = this.A, P = this.P, veloce = o.tempo && o.tempo < 2600;
      A.ora(ORA[ph.kind] != null ? ORA[ph.kind] : 0, veloce ? 500 : 1500); if (ph.kind === 'fallen') {
        // chi aveva fatto il passo avanti torna al suo posto anche se nessuno si sposta
        this.posti.forEach((p, id) => { const a = this.P.una(id); if (a && a.viva && Math.hypot(a.x - p.p[0], a.z - p.p[2]) > 0.08) this.P.muovi(id, [p.p], { ms: 360 }); });
        return this.caduti(ph);
      }
      A.meteo(ph.meteo && ph.meteo.n); P.evidenzia([]); this.campo(veloce ? 500 : 1100); // si riparte dal campo lungo: la camera era dove l'ha lasciata la fase prima
      // chi cade in questa fase è ancora qui, nella zona dove succederà
      const morti = [], dove = {}; ph.events.forEach((e) => (e.deaths || []).forEach((id) => { morti.push(id); if (e.place && e.place.zone != null) dove[id] = e.place.zone; else if (e.place && e.place.positions && e.place.positions[id] != null) dove[id] = e.place.positions[id]; }));
      ((SIM.spatial || {}).deaths || []).forEach((d) => { if (d.ph === i) dove[d.id] = d.zone; });
      const tutti = [...new Set([...ph.snap.alive, ...morti])]; P.elenco(this.persone(SIM, tutti)); morti.forEach((id) => P.rianima(id)); this.attesa = morti.map((id) => ({ id }));
      // i viaggi: lungo i passaggi, uno dopo l'altro
      const prima = this.posti; this.posti = this.disponi(SIM, i, tutti, dove); const strade = {}; ((SIM.spatial || {}).moves || []).forEach((m) => { if (m.ph === i) (strade[m.id] = strade[m.id] || []).push(...m.path); });
      let n = 0; this.posti.forEach((p, id) => {
        const v = prima.get(id), a = P.una(id); if (!a) return; if (!v) { P.poni(id, p.p, p.z); return; }
        if (v.z === p.z) { if (Math.hypot(a.x - p.p[0], a.z - p.p[2]) > 0.08) P.muovi(id, [p.p], { ms: 420, ritardo: 60 + (n % 12) * 22 }); return; }
        const punti = []; let q = v.z; const via = (strade[id] || []).filter((z, k, l) => z !== l[k - 1]); (via[via.length - 1] === p.z ? via : [q, p.z]).forEach((z) => { if (z !== q) { punti.push(...A.via(q, z)); q = z; } });
        punti.push(p.p); P.muovi(id, punti, { ms: veloce ? 520 : null, ritardo: 100 + n * (veloce ? 8 : 26) }); a.zona = p.z; n++;
      });
      // il disastro si annuncia sulle zone colpite
      if (ph.kind === 'dis') { (ph.affectedZones || []).forEach((z) => { this.allarmi.add(z); A.allarme(z, true); this.dopo(5200, () => { this.allarmi.delete(z); A.allarme(z, false); }); }); M.effetti.scossa(0.8); }
      // le zone che chiudono precipitano dopo che chi c'era è uscito
      const chiudono = ((SIM.spatial || {}).closures || []).filter((c) => c.ph === i && !A.chiuse.has(c.zone)); let t0 = veloce ? 420 : n ? 1250 : 650;
      if (chiudono.length) { chiudono.forEach((c, k) => { if (veloce) A.chiudi(c.zone, { subito: true }); else this.dopo(t0 + k * 380, () => A.chiudi(c.zone)); }); if (!veloce) t0 += 1500 + chiudono.length * 380; }
      this.momenti(ph, giro, t0, veloce, i);
    }
    // i momenti che meritano la camera, nell'ordine in cui sono successi; tutti gli altri succedono comunque, in campo lungo
    momenti(ph, giro, t0, veloce, i) {
      const o = this.o, fatti = ph.events.filter((e) => !e.note), pesa = (e) => (e.deaths.length ? 10 + e.deaths.length * 3 : PESO[e.cat] || 0) + (e.sponsor || e.dono ? 4 : 0) + ((e.echo || []).some((x) => x.cls === 'twist') ? 3 : 0);
      const spazio = o.tempo ? Math.max(0, o.tempo - t0 - 500) : 9000, durata = 1750, quanti = veloce ? 0 : clamp(Math.floor(spazio / durata), 0, o.tempo ? 4 : 3);
      const entro = (ms, prima) => (o.tempo ? Math.min(ms, Math.max(200, o.tempo - prima)) : ms); // se la partita va da sola tutto succede prima che la fase finisca
      const scelti = new Set(fatti.filter((e) => e.place && e.place.zone != null && pesa(e) >= 5).sort((a, b) => pesa(b) - pesa(a)).slice(0, quanti)); let t = t0; const primo = o.morbida ? null : fatti.find((e) => scelti.has(e) && e.deaths.length && e.ids.length > 1);
      fatti.forEach((e) => {
        if (scelti.has(e)) { const occhi = e === primo ? 820 : 0, dura = durata + occhi + (e.deaths.length > 1 ? e.deaths.length * 220 : 0); this.dopo(t, () => { if (this.auto !== giro) return; this.inquadra(e, 720); this.annuncia(e, dura + 350, !!occhi); }); this.dopo(entro(t + 560 + occhi, 1300), () => this.azione(e, this.auto === giro)); t += dura; }
        else if (e.deaths.length || e.cat === 'betray' || e.sponsor || e.dono) this.dopo(entro(t0 + 300 + Math.min(2600, fatti.indexOf(e) * 130), 1300), () => this.azione(e, false));
      });
      const ultima = i === this.sim.phases.length - 1; this.dopo(scelti.size ? t + 250 : t0 + 200, () => { if (this.auto !== giro) return; if (ultima) this.vittoria(); else { this.P.evidenzia([]); if (scelti.size) this.campo(1500); } });
      // chi non è stato mostrato (una pedina già fuori vista, un fatto senza luogo) esce comunque: i conti devono tornare
      this.dopo(entro(Math.max(t, t0 + 2900) + 900, 450), () => this.attesa.slice().forEach((x) => this.toglie(x.id, true)));
      this.fineMomenti = scelti.size ? t : t0;
    }

    annuncia(ev, ms, occhi) { this.dice('los:momento', { ev, ms, occhi }); }
    dice(nome, detail) { try { document.dispatchEvent(new CustomEvent(nome, { detail })); } catch (e) { /* niente */ } }

    /* ---------- le inquadrature ---------- */
    campo(ms) { this.su = null; this.rientra(); this.A.accendi(-1); return this.L.camera.vola(this.alto || this.L.pose.base, { ms: ms || 1300 }); }
    inquadra(ev, ms) {
      const z = ev.place && ev.place.zone; if (z == null || !this.A.lastre[z] || this.A.chiuse.has(z)) { this.P.evidenzia(ev.ids); return this.campo(ms); }
      const r = M.caso(ev.plain || ''), forte = ev.deaths.length > 0, el = forte ? 0.27 + r() * 0.1 : 0.36; this.su = z; this.P.evidenzia(ev.ids); this.A.accendi(z);
      const q = this.proscenio(ev, z, this.A.inquadra(z).az + r.tra(-0.2, 0.2), el), az = q.az, largo = Math.max(0, q.n - 1) * (q.n > 4 ? 1.3 : 1.75);
      return this.L.camera.vola(this.A.inquadra(z, { o: q.o, az, asp: 1, sy: 0.16, mira: 2.6 + largo * 0.5, r: (forte ? 13.5 : 16.5) + largo * 1.25, el, roll: forte ? r.segno() * r.tra(0.04, 0.1) : r.tra(-0.02, 0.02) }), { ms: ms || 1000, ease: E.io });
    }
    // chi è nel fatto fa un passo avanti verso la camera, gli altri restano sullo sfondo; finito il fatto, torna al suo posto.
    // Si provano più lati e più distanze, partendo da quello chiesto, e si tiene il primo da cui i protagonisti si vedono puliti
    proscenio(ev, z, az0, el) {
      const l = this.A.lastre[z], q = l.piazza, P = this.P, A = this.A;
      const chi = [...new Set(ev.ids)].filter((id) => { const a = P.una(id); return a && a.vista && a.viva && Math.hypot(a.x - q.x, a.z - q.z) < 15; }).slice(0, 7), n = chi.length, passo = n > 4 ? 1.3 : 1.75;
      const fila = (az, piu) => {
        const sx = Math.sin(az), cz = Math.cos(az); let serve = q.r * 0.45, avanti = q.r * 0.4;
        // davanti alla folla, finché c'è terra sotto i piedi
        this.posti.forEach((p, id) => { if (p.z !== z || chi.includes(id)) return; const dx = p.p[0] - q.x, dz = p.p[2] - q.z; if (Math.abs(dx * cz - dz * sx) < (n - 1) * passo * 0.5 + 2) serve = Math.max(serve, dx * sx + dz * cz + 1.5); });
        serve += piu; while (avanti < serve && A.quale(q.x + sx * (avanti + 1.3), q.z + cz * (avanti + 1.3)) === z) avanti += 0.35;
        const punti = chi.map((id, k) => { const d = (k - (n - 1) / 2) * passo, f = avanti + (n > 2 ? (k % 2) * -0.7 : 0); return [q.x + sx * f + cz * d, l.y, q.z + cz * f - sx * d]; });
        // si paga per quello che copre, per chi finisce dentro a un oggetto e un poco per ogni passo lontano dal lato chiesto
        const male = punti.reduce((s, p) => s + A.coperta(p[0], p[1], p[2], az, el) + (A.quota(p[0], p[2]) > l.y + 0.45 ? 2.5 : 0) + (A.quale(p[0], p[2]) === z ? 0 : 3), 0) / Math.max(1, n);
        return { n, az, avanti, punti, male: male + Math.abs(az - az0) * 0.9 + piu * 0.12, o: [q.x + sx * avanti * 0.86, l.y + 1.35, q.z + cz * avanti * 0.86] };
      };
      let meglio = null; for (const piu of [0, 1.1]) for (const g of [0, 0.16, -0.16, 0.32, -0.32, 0.5, -0.5, 0.7, -0.7]) { const f = fila(az0 + g, piu); if (!meglio || f.male < meglio.male) meglio = f; }
      this.rientra(chi); chi.forEach((id, k) => P.muovi(id, [meglio.punti[k]], { ms: 330, ritardo: k * 35 }));
      if (n) this.fuori = new Set(chi); return meglio;
    }
    rientra(tranne) {
      const f = this.fuori; if (!f) return; this.fuori = null;
      f.forEach((id) => { if (tranne && tranne.includes(id)) return; const p = this.posti.get(id), a = this.P.una(id); if (p && a && a.viva) this.P.muovi(id, [p.p], { ms: 360 }); });
    }
    // chi tocca una zona prende la camera fino alla fase dopo; i fatti vanno avanti da soli, visti da lì
    zona(z, ms) { this.auto++; this.P.evidenzia([]); if (z == null || z < 0 || this.A.chiuse.has(z)) return this.campo(ms); this.rientra(); this.su = z; this.A.accendi(z); return this.L.camera.vola(this.A.inquadra(z), { ms: ms || 1000 }); }

    /* ---------- le azioni ---------- */
    // un fatto si vede: chi colpisce si butta, chi cade si spezza, chi aiuta saluta, chi riceve prende il pacco
    azione(ev, vicino) {
      const P = this.P, ids = ev.ids.filter((id) => { const a = P.una(id); return a && a.vista; }), morti = ev.deaths.filter((id) => ids.includes(id)), altri = ids.filter((id) => !morti.includes(id));
      if (morti.length) { morti.forEach((id, k) => this.dopo(k * 230, () => this.muore(id, altri[0], vicino && !k))); altri.slice(1).forEach((id, k) => P.sobbalza(id, { ritardo: 200 + k * 90, forza: 0.5 })); return; }
      if (ev.sponsor || ev.dono) { this.pacco(ids[0]); return; }
      if ((ev.cat === 'betray' || ev.cat === 'hurt') && ids.length) { if (ids[1]) { P.affonda(ids[0], ids[1]); this.dopo(150, () => P.colpisci(ids[1], P.una(ids[0]))); } else P.colpisci(ids[0]); if (vicino) M.effetti.scossa(0.4); return; }
      ids.forEach((id, k) => P.sobbalza(id, { ritardo: k * 130, forza: ev.cat === 'love' ? 1.3 : 0.8 }));
    }
    muore(id, chi, forte) {
      const P = this.P, a = P.una(id), b = chi && P.una(chi); if (!a || !a.viva) return; const vicini = b && b.viva && Math.hypot(a.x - b.x, a.z - b.z) < 9; if (vicini) P.affonda(chi, id);
      const via = () => { if (forte && !this.o.morbida) { const q = M.proietta(a.x, a.y + 1.7, a.z, this.L); if (q) { M.effetti.colpo({ x: q.x, y: q.y, forza: 0.75 }); M.effetti.taglio({ x: q.x, y: q.y, angolo: M.caso(id).tra(-0.7, 0.7), ms: 380 }); } } else M.effetti.scossa(forte ? 0.5 : 0.25); this.toglie(id); };
      if (vicini) this.dopo(140, via); else via();
    }
    // esce dal gioco: spezzata dove si muore, volata via dove si viene solo eliminati
    toglie(id, subito) { this.attesa = this.attesa.filter((x) => x.id !== id); this.posti.delete(id); this.dice('los:caduto', { id, fase: this.fase }); if (this.o && this.o.morbida) this.P.esce(id, { subito }); else this.P.spezza(id, { subito, macchia: true }); }
    // il dono dello sponsor: una cassa col paracadute
    pacco(id) {
      const a = this.P.una(id), L = this.L; if (!a) return;
      if (!this.cassa) { const k = M.kit('pacco'); k.gruppo({ y: 0 }, () => { k.cassa(1.1, { t: 'carta/tinta' }); for (let i = 0; i < 4; i++) k.tubo([[Math.sin(i * 1.571 + 0.785) * 0.6, 1.1, Math.cos(i * 1.571 + 0.785) * 0.6], [Math.sin(i * 1.571 + 0.785) * 1.5, 3.1, Math.cos(i * 1.571 + 0.785) * 1.5]], 0.035, { t: 'nero', linea: 0 }); }); k.gruppo({ y: 3.1 }, () => k.sfera(1.9, { t: 'chiaro/tinta', sy: 0.62, meta: true })); this.cassa = M.monta(L, k.geometria(), { stato: M.stato(), bordo: 2, ombra: false }); this.cassa.visible = false; }
      const m = this.cassa, r = M.caso(id); m.visible = true; m.position.set(a.x + r.tra(-0.8, 0.8), a.y + 22, a.z + 0.9);
      M.anima({ ms: 1300, ease: E.out }, (k) => { m.position.y = a.y + 22 * (1 - k); m.rotation.z = Math.sin(k * 9) * 0.16 * (1 - k); }).fine.then(() => { this.P.sobbalza(id, { forza: 1.1 }); return M.anima({ ms: 260, ritardo: 900, ease: E.in }, (k) => m.scale.setScalar(Math.max(0.001, 1 - k))).fine; }).then(() => { m.visible = false; m.scale.setScalar(1); });
    }

    /* ---------- il cielo dei caduti: i volti proiettati sopra l'isola ---------- */
    caduti(ph, subito) {
      const L = this.L, base = L.pose.base, l = this.persone(this.sim, ph.deaths || []), giro = this.auto, ultima = !subito && this.fase === this.sim.phases.length - 1; this.P.evidenzia([]); this.A.accendi(-1); this.su = null;
      if (!l.length) { if (ultima) this.vittoria(); else this.campo(1200); return; }
      if (!this.cielo) this.cielo = M.pedine(L, { alta: 9.5, crescono: false, nitida: 2, ombra: false });
      const C = this.cielo, n = l.length, ogni = this.o && this.o.tempo ? clamp((this.o.tempo - 1700) / n, 60, 420) : 420, righe = n > 5 ? 2 : 1, per = Math.ceil(n / righe), dx = Math.cos(base.az), dz = -Math.sin(base.az), passo = Math.min(8.6, 38 / per), yc = 15.8 + (righe - 1) * 5.75;
      // più sono, più la camera sta lontana; la luna sorge dietro di loro. Un po' a sinistra: in alto a destra c'è il contatore
      C.svuota(); C.elenco(l); this.alto = { o: [0, yc - 2.2, 0], r: clamp(42 + per * 5.4 + (righe - 1) * 9, 46, 76), az: base.az, el: 0.12, fov: 33, asp: 1.3, roll: 0, sx: -0.14 }; L.camera.vola(this.alto, { ms: subito ? 700 : 1700 });
      this.A.luna([0, yc, 0], 6.2 + per * 1.7 + (righe - 1) * 3.4, subito ? 0 : 1500);
      l.forEach((t, i) => { const r = Math.floor(i / per), q = Math.min(per, n - r * per), x = ((i % per) - (q - 1) / 2) * passo, a = C.una(t.id); C.poni(t.id, [dx * x, 11 + (righe - 1 - r) * 11.5, dz * x]); a.vista = !!subito; if (subito) C.segna(t.id, { subito: true }); else this.dopo(900 + i * ogni, () => { a.vista = true; C.gira(t.id, { da: Math.PI * 1.5, ms: 460, salto: 0.8 }); C.segna(t.id, { ritardo: 400 }); M.effetti.scossa(0.28); }); });
      this.fineMomenti = 1000 + n * ogni;
      // la partita finisce sempre con i caduti: quando ci sono tutti la camera scende da chi è rimasto
      if (ultima) this.dopo(this.fineMomenti + 1700, () => { if (this.auto !== giro) return; this.cieloVia(); this.vittoria(); });
    }
    cieloVia(subito) { const C = this.cielo; this.alto = null; this.A.luna(null, 0, subito ? 0 : 900); if (!C || !C.tutte.size) return; if (subito) { C.svuota(); return; } const l = [...C.tutte.values()]; l.forEach((a) => M.anima({ ms: 420, ease: E.in }, (k) => { a.su = k * 20; })); this.dopo(430, () => C.svuota()); }

    /* ---------- l'ultima inquadratura ---------- */
    vittoria() {
      const W = (this.sim.winners || []).filter((id) => this.P.una(id)); if (!W.length) return this.campo(1500);
      const z = this.zonaDi(this.sim, this.fase, W[0]); this.P.evidenzia(W); this.L.camera.vola(this.A.inquadra(z, { r: 21, el: 0.3 }), { ms: 1500 }); W.forEach((id, k) => this.P.sobbalza(id, { ritardo: 900 + k * 120, forza: 1.6 }));
      if (!this.festa) this.festa = M.polvere(this.L, { tipo: 'coriandoli', n: 260, area: [40, 26, 40], centro: [0, 12, 0], vel: [0.5, -3.6, 0.3], grande: 0.3, toni: ['carta', 'chiaro', 'tinta', 'nero'], quanta: 0 }); this.coriandoli(1);
    }
    coriandoli(v) { const f = this.festa; if (this.festaA) this.festaA.ferma(); this.festaA = null; if (!f) return; if (v) this.festaA = M.anima({ ms: 900 }, (k) => { f.userData.quanta = k; }); else f.userData.quanta = 0; }

    /* ---------- chi legge comanda la camera ---------- */
    guarda(ev, o) {
      o = o || {}; if (!this.sim || this.fase < 0 || !ev || ev.note || this.sim.phases[this.fase].kind === 'fallen') return;
      if (M.ridotto) { const z = ev.place && ev.place.zone; this.P.evidenzia(ev.ids); this.A.accendi(z == null ? -1 : z); this.L.camera.metti(z == null ? this.L.pose.base : this.A.inquadra(z)); M.sporca(); return; }
      const nuovo = ev !== this.ev; this.ev = ev; this.ferma(); this.pareggia(false);
      // quello che non si è ancora visto succede adesso: il fatto guardato per ultimo, con la camera addosso
      const suoi = this.attesa.filter((x) => ev.deaths.includes(x.id)); this.attesa.filter((x) => !ev.deaths.includes(x.id)).forEach((x) => this.toglie(x.id, true));
      if (o.rifai && !suoi.length) ev.deaths.forEach((id) => { const t = this.sim.tributes.find((x) => x.id === id), z = ev.place && ev.place.zone; if (!t || z == null) return; this.P.elenco([...[...this.P.tutte.values()].map((a) => a.dati), t]); this.P.rianima(id); const p = this.A.posto(z, 4, 9); this.P.poni(id, p, z); this.attesa.push({ id }); }); // se intanto si guarda altro, esce subito
      this.inquadra(ev, nuovo ? 900 : 500); if (suoi.length || o.rifai || (nuovo && !ev.deaths.length)) this.dopo(o.rifai || suoi.length ? 620 : 420, () => this.azione(ev, !!(suoi.length || o.rifai)));
    }
    // si esce dalla pagina: primi piani, targhe e cielo restano a metà, quindi al ritorno la fase si rimette per intero
    lascia() { this.concludi(); this.fase = -9; this.su = null; }
    // l'arena torna quella della pagina di scelta
    smonta() { this.concludi(); this.sim = null; this.fase = -1; this.posti = new Map(); this.P.svuota(); this.A.riapri(); this.A.accendi(-1); this.A.meteo(''); }
  }
  M.regia = (L) => L.regia || (L.regia = new Regia(L));
})(typeof window !== 'undefined' ? window : globalThis);
