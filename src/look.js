/* Last One Standing — il «look»: le parti dell'aspetto che chiedono codice.
 * - colore del testo sopra la tinta piena dell'arena (--key-ink), scelto per contrasto;
 * - l'audio: un piccolo mixer WebAudio con gli effetti del sito e la musica di sottofondo (vedi SUONI E MUSICA);
 * - gli asset dipinti: le maschere diventano variabili CSS, volti e figure di riserva si scelgono con pickFor.
 * Va caricato dopo anim.js e prima di ui.js. */
(function (G) {
  'use strict';
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const store = {
    get(k) { try { return G.localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { G.localStorage.setItem(k, v); } catch (e) { /* niente */ } },
  };

  /* ================= TINTA E INCHIOSTRO ================= */
  // --key è hsl(h 92% 54%): per ogni tinta si sceglie nero o carta, quello che contrasta di più
  function lum(h) {
    const s = 0.92, l = 0.54, a = s * Math.min(l, 1 - l);
    const f = (n) => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    return 0.2126 * lin(f(0)) + 0.7152 * lin(f(8)) + 0.0722 * lin(f(4));
  }
  let lastHue = null;
  function syncInk() {
    const h = parseFloat(root.style.getPropertyValue('--h') || getComputedStyle(root).getPropertyValue('--h')); // quasi sempre è scritta sull'elemento: così non si ricalcola tutta la pagina
    if (isNaN(h) || h === lastHue) return;
    lastHue = h;
    const L = lum(((h % 360) + 360) % 360), onBlack = (L + 0.05) / 0.05, onPaper = 1.05 / (L + 0.05);
    root.style.setProperty('--key-ink', onBlack >= onPaper ? '#0a0a0c' : '#f7f5f0');
  }

  /* ================= SUONI E MUSICA =================
   * Un piccolo mixer WebAudio:
   *   effetti (campioni + sintesi) ─► busFx ───────────────────────┐
   *   musica (elemento <audio>) ─► passa-basso ─► busMusica ────────┼─► master ─► limitatore ─► uscita
   * - i campioni stanno in assets/audio (generati per il sito, vedi ASSETS.md), già normalizzati in fase di preparazione;
   *   qui ognuno ha il suo livello e, dove serve, un'intonazione diversa: lo stesso clic, più grave, diventa un timbro;
   * - la musica di sottofondo parte al primo gesto (i browser non lasciano partire l'audio da soli), entra in
   *   dissolvenza e gira in loop sotto tutto il resto, bassa; sotto i momenti forti (eliminazione, disastro, scontro
   *   finale, vittoria) si abbassa e si scurisce, poi torna; si ferma quando la scheda non si vede;
   * - i fruscii degli stacchi restano sintetizzati: non c'è un campione adatto.
   * Due interruttori nell'intestazione: tutto l'audio (los-sfx) e la sola musica (los-music). Acceso di default. */
  const AUD = (G.LOS_ASSETS && G.LOS_ASSETS.audio) || {};
  const SFX = (() => {
    let ctx = null, master = null, busFx = null, busMus = null, musLP = null, on = store.get('los-sfx') !== '0', lastUser = 0;
    let musicOn = store.get('los-music') !== '0', musicEl = null, musicStarted = false;
    const MUSIC = 0.2; // livello della musica: circa −30 LUFS, sotto i suoni e sotto la lettura
    const bufs = {}, active = new Set(); // le sorgenti che stanno suonando: spegnendo l'audio si fermano subito
    const ensure = () => {
      if (ctx) return ctx;
      const C = G.AudioContext || G.webkitAudioContext; if (!C) return null;
      ctx = new C();
      const lim = ctx.createDynamicsCompressor(); // limitatore morbido: i momenti forti non saturano mai
      lim.threshold.value = -10; lim.knee.value = 8; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.18;
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(lim).connect(ctx.destination);
      busFx = ctx.createGain(); busFx.gain.value = 1; busFx.connect(master);
      musLP = ctx.createBiquadFilter(); musLP.type = 'lowpass'; musLP.frequency.value = 18000; musLP.Q.value = 0.5;
      busMus = ctx.createGain(); busMus.gain.value = 0; musLP.connect(busMus).connect(master);
      // i campioni si decodificano una volta sola, in sottofondo
      Object.keys(AUD.sfx || {}).forEach((k) => {
        fetch(AUD.sfx[k]).then((r) => r.arrayBuffer()).then((a) => new Promise((ok, ko) => ctx.decodeAudioData(a, ok, ko))).then((b) => { bufs[k] = b; }).catch(() => { /* resta la sintesi */ });
      });
      return ctx;
    };
    // un campione nel bus degli effetti: livello, intonazione, porzione (offset/dur) e coda sfumata
    function sample(name, o) {
      const b = bufs[name]; if (!b) return false;
      o = o || {};
      const t = ctx.currentTime, s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = b; s.playbackRate.value = o.rate || 1; g.gain.value = o.gain == null ? 1 : o.gain;
      let tail = g;
      if (o.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; g.connect(f); tail = f; }
      s.connect(g); tail.connect(busFx);
      active.add(s); s.onended = () => { active.delete(s); try { s.disconnect(); g.disconnect(); } catch (e) { /* già staccata */ } };
      if (o.dur) { g.gain.setValueAtTime(g.gain.value, t + Math.max(0, o.dur - (o.fade || 0.08))); g.gain.linearRampToValueAtTime(0, t + o.dur); s.start(t, o.offset || 0, o.dur + 0.02); } else s.start(t, o.offset || 0);
      return true;
    }
    // la musica si fa da parte: scende al livello dato (e si scurisce), resta giù per «hold» secondi, poi torna
    let duckUntil = 0;
    function duck(level, hold, dark) {
      if (!ctx || !musicStarted) return;
      const t = ctx.currentTime, end = t + hold;
      duckUntil = Math.max(duckUntil, end);
      busMus.gain.cancelScheduledValues(t); busMus.gain.setTargetAtTime(MUSIC * level, t, 0.05);
      musLP.frequency.cancelScheduledValues(t); musLP.frequency.setTargetAtTime(dark || 18000, t, 0.06);
      busMus.gain.setTargetAtTime(MUSIC * level, duckUntil - 0.01, 0.05);
      busMus.gain.setTargetAtTime(MUSIC, duckUntil, 0.45);
      musLP.frequency.setTargetAtTime(18000, duckUntil, 0.5);
    }
    function startMusic() {
      if (musicStarted || !on || !musicOn || !AUD.music || !ensure()) return;
      if (!musicEl) {
        musicEl = new Audio(); musicEl.src = AUD.music; musicEl.loop = true; musicEl.preload = 'auto';
        try { ctx.createMediaElementSource(musicEl).connect(musLP); } catch (e) { musicEl = null; return; }
      }
      const p = musicEl.play();
      musicStarted = true;
      const t = ctx.currentTime; busMus.gain.cancelScheduledValues(t); busMus.gain.setValueAtTime(0, t); busMus.gain.linearRampToValueAtTime(MUSIC, t + 3.5);
      if (p && p.catch) p.catch(() => { musicStarted = false; });
    }
    function stopMusic(fast) {
      if (!musicEl || !musicStarted) return;
      musicStarted = false;
      const t = ctx.currentTime; busMus.gain.cancelScheduledValues(t); busMus.gain.setTargetAtTime(0, t, fast ? 0.05 : 0.3);
      setTimeout(() => { if (!musicStarted && musicEl) musicEl.pause(); }, fast ? 250 : 1400);
    }
    let noiseBuf = null;
    const noise = () => {
      if (noiseBuf) return noiseBuf;
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return noiseBuf;
    };
    const env = (g, t, a, peak, dur) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); };
    function tone(type, f0, f1, dur, peak, at) {
      const t = ctx.currentTime + (at || 0), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      env(g, t, 0.004, peak, dur); o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
    }
    function hiss(f0, f1, q, dur, peak, at, type) {
      const t = ctx.currentTime + (at || 0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise(); f.type = type || 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      env(g, t, 0.01, peak, dur); s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + dur + 0.02);
    }
    // ogni voce usa il campione se è pronto, altrimenti la sintesi di prima; la riga dice cosa suona e dove
    const jit = () => 0.97 + Math.random() * 0.06; // un filo di variazione: lo stesso suono ripetuto non stanca
    const voices = {
      hover() { sample('hover', { gain: 0.22, rate: jit() }); },                                              // passaggio su un comando
      move() { sample('hover', { gain: 0.42, rate: 1.12 * jit() }) || tone('square', 1500, 950, 0.035, 0.12); },  // il cursore che scivola
      tick() { sample('tick', { gain: 0.26, rate: jit(), dur: 0.26, fade: 0.12 }) || tone('triangle', 1050, 1050, 0.06, 0.15); }, // comandi secondari
      confirm() { if (!sample('click', { gain: 0.62, rate: jit() })) { tone('triangle', 660, 660, 0.07, 0.35); tone('triangle', 990, 990, 0.12, 0.3, 0.06); } }, // comandi principali
      cut() { hiss(500, 4200, 1.4, 0.26, 0.42); },                                                              // fruscio degli stacchi
      // il timbro: il clic due ottave sotto, sopra un tonfo sintetico
      stamp() { tone('sine', 140, 48, 0.2, 0.75); sample('click', { gain: 0.7, rate: 0.48, lp: 2600 }) || hiss(1800, 600, 0.8, 0.09, 0.5); },
      // la lama: un fruscio acuto più l'attacco del colpo stilizzato, accorciato
      slash() { hiss(7000, 900, 2, 0.22, 0.45, 0, 'highpass'); sample('battle', { gain: 0.5, rate: 1.08, dur: 0.6, fade: 0.25 }) || tone('sawtooth', 880, 220, 0.18, 0.12); },
      kill() { (sample('heavy', { gain: 0.72 }) || voices.stamp()); duck(0.3, 2.2, 1400); },                // eliminazione
      disaster() { (sample('battle', { gain: 0.7 }) || voices.stamp()); duck(0.3, 3, 1100); },               // disastro
      finale() { (sample('heavy', { gain: 0.68, rate: 0.84 }) || voices.stamp()); duck(0.32, 3.2, 1200); },  // scontro finale
      victory(o) { (sample('jazz', { gain: 0.66, offset: (o && o.da) || 0 }) || voices.confirm()); duck(0.12, 5.6, 900); }, // vittoria: rullata, primo colpo a 1,3 s
    };
    const mark = () => { lastUser = Date.now(); };
    ['pointerdown', 'keydown'].forEach((e) => document.addEventListener(e, mark, true));
    // il primo gesto sblocca l'audio: da lì parte la musica
    const unlock = (e) => {
      if (!on || (e && e.isTrusted === false)) return; // solo un gesto vero sblocca l'audio
      const c = ensure(); if (!c) return;
      const go = () => startMusic();
      if (c.state === 'suspended') c.resume().then(go, () => {}); else go();
    };
    ['pointerdown', 'keydown', 'touchend'].forEach((e) => document.addEventListener(e, unlock, true));
    // aprire l'uscita audio ferma la pagina fino a un quarto di secondo: si fa da soli, a cose calme, e il primo tocco non aspetta
    const scalda = () => { if (on && !ctx && !document.hidden) ensure(); }, calma = () => setTimeout(() => (G.requestIdleCallback ? G.requestIdleCallback(scalda, { timeout: 3000 }) : scalda()), 4500);
    if (document.readyState === 'complete') calma(); else G.addEventListener('load', calma, { once: true });
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return;
      if (document.hidden) { stopMusic(true); ctx.suspend && ctx.suspend(); }
      else if (on) { ctx.resume().then(() => startMusic(), () => {}); }
    });
    return {
      get on() { return on; },
      get musicOn() { return musicOn; },
      get hasMusic() { return !!AUD.music; },
      set(v) {
        on = !!v; store.set('los-sfx', on ? '1' : '0');
        if (on) { const c = ensure(); if (c && c.state === 'suspended') c.resume(); startMusic(); }
        else { stopMusic(true); active.forEach((x) => { try { x.stop(); } catch (e) { /* già finita */ } }); active.clear(); }
      },
      setMusic(v) { musicOn = !!v; store.set('los-music', musicOn ? '1' : '0'); if (musicOn) startMusic(); else stopMusic(); },
      duck,
      // per le prove: lo stato del mixer, senza toccarlo
      state: () => ({ ctx: ctx && ctx.state, buffers: Object.keys(bufs), musicGain: busMus && +busMus.gain.value.toFixed(3), lowpass: musLP && Math.round(musLP.frequency.value),
        music: musicEl && { playing: !musicEl.paused, t: +musicEl.currentTime.toFixed(1), ready: musicEl.readyState, loop: musicEl.loop } }),
      // userOnly: suona solo se il cambio arriva da un tocco o un tasto appena premuto (non dai cambi automatici)
      play(name, opt) {
        if (!on || !voices[name] || (!ctx && !lastUser)) return; // prima di un gesto il browser non farebbe comunque uscire niente
        if (opt && opt.userOnly && Date.now() - lastUser > 700) return;
        const c = ensure(); if (!c) return; if (c.state === 'suspended') c.resume();
        const run = () => { try { voices[name](opt); } catch (e) { /* audio non disponibile */ } };
        if (opt && opt.at) setTimeout(run, opt.at); else run();
      },
    };
  })();

  function bindSfxButton() {
    const b = document.getElementById('sfxBtn'), m = document.getElementById('musicBtn');
    const show = () => {
      if (b) { b.setAttribute('aria-pressed', SFX.on ? 'true' : 'false'); b.title = SFX.on ? 'Audio acceso' : 'Audio spento'; }
      if (m) {
        m.hidden = !SFX.hasMusic; m.disabled = !SFX.on;
        m.setAttribute('aria-pressed', SFX.on && SFX.musicOn ? 'true' : 'false');
        m.title = !SFX.on ? 'Musica (audio spento)' : SFX.musicOn ? 'Musica accesa' : 'Musica spenta';
      }
    };
    if (b) b.addEventListener('click', () => { SFX.set(!SFX.on); show(); SFX.play('confirm'); });
    if (m) m.addEventListener('click', () => { SFX.setMusic(!SFX.musicOn); show(); SFX.play('tick'); });
    show();
  }
  // il mixaggio dei comandi: conferma sui principali, un rintocco leggero sui secondari, un soffio al passaggio.
  // Navigazione e segmenti hanno già il loro suono (lo stacco, il cursore che scivola).
  const OWN = '.passi a, .seg button, #sfxBtn, #musicBtn';
  const SECONDARY = '.btn, .iconbtn, .arnese, [role="tab"], summary, .chip, .voce, .fetta, .ar-voce, .an-zone button, .tvolto, .av[data-prof], .pbtn';
  document.addEventListener('click', (e) => {
    const t = e.target.closest && e.target.closest('.btn.primary, ' + SECONDARY); if (!t || t.disabled || t.closest(OWN)) return;
    SFX.play(t.matches('.btn.primary') ? 'confirm' : 'tick');
  }, true);
  if (G.matchMedia && G.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let lastHover = null, lastAt = 0;
    document.addEventListener('pointerover', (e) => {
      const t = e.target.closest && e.target.closest('.btn, .iconbtn, .arnese, .passi a, [role="tab"], .fetta, .ar-voce, .tvolto, .pbtn');
      if (!t || t === lastHover || t.disabled) return;
      lastHover = t; const now = Date.now(); if (now - lastAt < 70) return; lastAt = now;
      SFX.play('hover');
    }, true);
    document.addEventListener('pointerout', (e) => { if (lastHover && !lastHover.contains(e.relatedTarget)) lastHover = null; }, true);
  }

  /* ================= IL SUONO DELLE SCELTE ================= */
  // quando in un gruppo di comandi (.seg) cambia quello premuto si sente uno scatto, solo se l'ha premuto qualcuno
  function watchSelection() {
    new MutationObserver((ms) => { if (ms.some((m) => { const b = m.target; return b.parentElement && b.parentElement.matches('.seg') && b.getAttribute(m.attributeName) === 'true'; })) SFX.play('move', { userOnly: true }); })
      .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
  }

  /* ================= ASSET DIPINTI ================= */
  // forme, impatto e mezzitoni sono maschere: chiedono la stessa origine (o un data URI), come le pennellate di anim.js
  const FXA = (G.LOS_ASSETS && G.LOS_ASSETS.fx) || {};
  const maskOk = (u) => !!u && (/^data:/.test(u) || (G.location && /^https?:$/.test(G.location.protocol)));
  const cssUrl = (u) => 'url("' + u + '")';
  function setupMasks() {
    const F = FXA.forme || {};
    // fendente e crepa sono facoltative: ognuna accende la sua classe solo se c'è, altrimenti resta il disegno procedurale
    ['fendente', 'crepa'].forEach((n) => { if (maskOk(F[n])) { root.style.setProperty('--fx-' + n, cssUrl(F[n])); root.classList.add('fx-' + n); } });
    if (![FXA.impatto, FXA.mezzitoni].every(maskOk)) return;
    root.style.setProperty('--fx-impatto', cssUrl(FXA.impatto));
    root.style.setProperty('--fx-mezzitoni', cssUrl(FXA.mezzitoni));
    root.classList.add('fx-forme');
  }
  // scelta stabile dentro un gruppo (volti, occhi, vincitori): stesso concorrente, stessa immagine; prima lo stesso genere
  function pickFor(group, g, key) {
    const all = Object.keys(group || {}); if (!all.length) return null;
    const gg = String(g || 'M').toLowerCase(), same = all.filter((k) => k[0] === gg), pool = same.length ? same : all;
    let h = 0; for (const c of String(key || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return group[pool.sort()[h % pool.length]];
  }

  function start() {
    syncInk();
    new MutationObserver(syncInk).observe(root, { attributes: true, attributeFilter: ['style', 'data-theme'] });
    setupMasks();
    bindSfxButton();
    watchSelection();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  G.LOS_LOOK = { sfx: SFX, pickFor, fx: FXA };
})(typeof window !== 'undefined' ? window : globalThis);
