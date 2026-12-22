/* Last One Standing — le scelte (src/manifesto/76-scelte.js).
 * Solo decorazione attorno alle schede che apre partita.js; le forme stanno in 76-scelte.css. Allunga i ganci LOS_PARTITA_FX.card e .game:
 * - il ritratto: gli occhi sempre alla stessa altezza, qualunque sia la foto, e le foto a colori stampate a punti; nelle prove restano solo gli occhi;
 * - scegli tra tanti: quante colonne e quante file servono, e a lato il volto gigante di chi è puntato (.sc-chi);
 * - intervista: i microfoni; puntate: la quota spezzata in segno e numero, e quanto si vince con la posta scelta; dono: le casse;
 * - prove: l'esplosione dove l'ago si è fermato, le frecce ritagliate, il conto alla rovescia gigante, il verdetto a strisce.
 * Tutto quello che si aggiunge è aria-hidden; ogni passo è protetto: senza questo file le schede funzionano lo stesso. */
(function (G) {
  'use strict';
  const doc = G.document; if (!doc) return;
  const FX = G.LOS_PARTITA_FX = G.LOS_PARTITA_FX || {}, cartaPrima = FX.card, provaPrima = FX.game;
  const safe = (fn) => { try { return fn(); } catch (e) { /* solo decorazione */ } };
  const h = (tag, cls, txt) => { const el = doc.createElement(tag); if (cls) el.className = cls; if (txt != null) el.textContent = txt; return el; };
  const muto = (tag, cls, txt) => { const el = h(tag, cls, txt); el.setAttribute('aria-hidden', 'true'); return el; };
  const largo = (t) => (FX.largo ? FX.largo(t) : Math.max(1, String(t).length * 0.5));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const stretto = () => !!(G.matchMedia && G.matchMedia('(max-width: 760px) and (max-aspect-ratio: 5/4), (max-aspect-ratio: 4/5)').matches);   // la stessa soglia del foglio
  const guarda = (el, fn, o) => { const m = new MutationObserver(() => safe(fn)); m.observe(el, o); return m; };

  /* ---------- 1 · il ritratto ---------- */
  const SPOSTA = { 'm-5': '-4.6vw', 'm-4': '-3vw', 'm-1': '-1vw', 'f-1': '-1vw' };   // i disegni di tre quarti: l'occhio in luce finirebbe sotto alle risposte
  function ritratto(dove) {
    const im = dove && dove.querySelector('.av img'); if (!im) return; stampa(im);
    const V = ((G.LOS_LOOK || {}).fx || {}).volti || {}, src = im.getAttribute('src'); dove.style.setProperty('--sx', SPOSTA[Object.keys(V).find((k) => V[k] === src)] || '0vw');
    if (!G.LOS_OCCHI) return;
    G.LOS_OCCHI.locate(im.currentSrc || im.src).then((e) => { if (e) dove.style.setProperty('--occhi', clamp(e.y, 0.3, 0.62)); }).catch(() => {});
  }
  // la foto di un amico è piccola (160 px) e a colori: il foglio la stampa a punti; qui se ne misurano i grigi, così le ombre cadono sul nero e le luci sulla carta
  const grigi = new Map();
  function stampa(im) {
    const av = im.closest('.av'); if (!av || im.classList.contains('volto')) return; av.classList.add('sc-foto');
    const misura = () => safe(() => {
      let q = grigi.get(im.src);
      if (!q) {
        const c = doc.createElement('canvas'), g = (c.width = c.height = 40, c.getContext('2d', { willReadFrequently: true })); g.drawImage(im, 0, 0, 40, 40);
        const d = g.getImageData(8, 5, 24, 30).data, v = []; for (let i = 0; i < d.length; i += 4) v.push((0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255);
        v.sort((a, b) => a - b); const a = (f) => v[Math.floor(f * (v.length - 1))], lo = a(0.1), k = clamp(Math.max(0.94 / Math.max(0.16, a(0.88) - lo), 0.42 / Math.max(0.05, a(0.5) - lo)), 1, 6), co = 2 * (lo * k + 0.46);
        grigi.set(im.src, q = [(k / co).toFixed(3), co.toFixed(3)]);
      }
      av.style.setProperty('--lu', q[0]); av.style.setProperty('--co', q[1]);
    });
    if (im.complete && im.naturalWidth) misura(); else im.addEventListener('load', misura, { once: true });
  }
  // nelle prove si vedono solo gli occhi, da un lato all'altro dello schermo
  function sguardo(el) {
    const av = el.querySelector('.sc-faces .av'), im = av && av.querySelector('img'); if (!im) return;
    // la fascia sugli occhi serve dove il riquadro è lungo quanto lo schermo; davanti alle tre porte e sul telefono è corto e basta la foto
    const L = G.LOS_LOOK || {}, occhi = L.fx && L.fx.occhi, lungo = av.clientWidth > av.clientHeight * 3.2, u = lungo && im.classList.contains('volto') && occhi && L.pickFor ? L.pickFor(occhi, av.dataset.g, av.dataset.k || av.title) : '';
    // il titolo copre il basso della fascia lunga, e in una foto si trova il sopracciglio più che l'occhio: si tengono più in alto
    stampa(im); if (u) im.src = u; else if (G.LOS_OCCHI) G.LOS_OCCHI.fit(im, lungo ? 0.35 : im.classList.contains('volto') ? 0.5 : 0.42);
  }

  /* ---------- 2 · scegli tra tanti: la parete e il volto gigante ---------- */
  // mandare a capo un nome senza rimpicciolirlo: dove si taglia e quanto è larga (in em) la riga più lunga; una parola lunga si spezza tra due sillabe
  const sillaba = (w) => { let m = 0; for (let i = 3; i < w.length - 3; i++) if (/[bcdfglmnpqrstvz]/i.test(w[i]) && /[aeiouàèéìòù]/i.test(w[i + 1]) && Math.abs(i - w.length / 2) < Math.abs(m - w.length / 2)) m = i; return m; };
  const pezzi = (t, sill) => { const p = t.trim().split(/\s+/).flatMap((w) => { const i = sill && w.length > 8 ? sillaba(w) : 0; return i ? [w.slice(0, i), '', w.slice(i), ' '] : [w, ' ']; }); p.pop(); return p; };
  function spezza(p, righe) {
    let m = { n: largo(p.join('')), tagli: [] }; if (righe < 2) return m;
    for (let i = 1; i < p.length; i += 2) { const r = spezza(p.slice(i + 1), righe - 1), n = Math.max(largo(p.slice(0, i).join('') + (p[i] ? '' : '-')), r.n); if (n < m.n) m = { n, tagli: [i, ...r.tagli.map((x) => x + i + 1)] }; }
    return m;
  }
  function parete(el) {
    const box = el.querySelector('.sc-opts'), voci = box ? [...box.querySelectorAll('.sc-opt')] : [], n = voci.length; if (!n) return;
    const file = n <= 8 ? 1 : n > 24 ? Math.ceil(n / 8) : G.innerWidth <= 1200 ? Math.ceil(n / 6) : n <= 16 ? 2 : 3;   // sugli schermi stretti sei per fila: i nomi ci stanno interi
    box.style.setProperty('--col', Math.max(Math.min(n, 5), Math.ceil(n / file))); box.style.setProperty('--file', file); if (n > 24) box.classList.add('sc-tanti');
    // telefono coricato: quante colonne ci stanno perché un nome si legga, senza lasciare qualcuno da solo nell'ultima fila
    const cb = Math.max(3, Math.floor((Math.max(G.innerWidth, G.innerHeight) * 0.6 - 24) / 80)); box.style.setProperty('--colb', Math.ceil(n / Math.ceil(n / cb)));
    box.querySelectorAll('.av img').forEach(stampa);
    // i nomi lunghi vanno su due o tre righe; tra due sillabe un trattino che si vede solo se la parola si spezza davvero
    const cella = voci[0].clientWidth, tel = stretto(), corpo = (k) => cella * 0.86 / (k + 0.7);
    box.querySelectorAll('.sc-l').forEach((l) => {
      const t = l.textContent; if (l.children.length || corpo(largo(t.trim())) >= (n <= 16 ? 19 : 16)) return;
      const p = pezzi(t, true); let m = spezza(p, 2); if (!tel && corpo(m.n) < 14.5) m = spezza(p, 3); if (!m.tagli.length) return;
      l.textContent = ''; p.forEach((x, k) => { if (x) l.append(x); else if (m.tagli.includes(k)) l.append('\u00ad'); }); l.normalize(); if (!tel) l.style.setProperty('--n', m.n);
    });
    const chi = muto('div', 'sc-faces sc-chi'), foto = h('div', 'ch-foto'), nome = h('b', 'ch-nome'), sotto = h('span', 'ch-sotto'), conto = h('span', 'ch-conto');
    chi.append(foto); el.querySelector('.sc-head').after(chi); el.querySelector('.sc-card').append(...[nome, sotto, conto].map((x) => { x.setAttribute('aria-hidden', 'true'); return x; }));
    let ora = null;
    const mostra = () => {
      const b = box.querySelector('.sc-opt.qui'); if (!b || b === ora) return; const primo = !ora, k = voci.indexOf(b); ora = b;
      const av = b.querySelector('.av'), t = ((b.querySelector('.sc-l') || {}).textContent || '').replace(/\u00ad/g, '').trim(), s = ((b.querySelector('.sc-s') || {}).textContent || '').trim();
      if (av) { const c = av.cloneNode(true); foto.querySelectorAll('.av').forEach((x) => x.remove()); foto.append(c); ritratto(chi); }
      // il nome: una parola per striscia, le corte insieme
      const righe = []; t.split(/\s+/).forEach((p) => { const u = righe[righe.length - 1]; if (u && (u + ' ' + p).length <= 10) righe[righe.length - 1] = u + ' ' + p; else righe.push(p); });
      nome.textContent = ''; righe.forEach((r) => { const x = h('span', '', r); x.style.setProperty('--n', largo(r)); nome.append(x); }); nome.style.setProperty('--righe', righe.length);
      sotto.textContent = s; conto.textContent = ''; conto.append(h('b', '', String(k + 1)), h('i', '', '/' + n));
      if (!primo) [chi, nome].forEach((x) => { x.classList.remove('cambia'); void x.offsetWidth; x.classList.add('cambia'); });
    };
    guarda(box, mostra, { subtree: true, attributes: true, attributeFilter: ['class'] }); mostra();
  }

  /* ---------- 3 · l'intervista: i microfoni sotto il volto ---------- */
  const MIC = '<svg viewBox="0 0 120 420"><path class="mi-n" d="M36 8h46q22 0 22 26v44q0 24-22 24H36q-22 0-22-24V34Q14 8 36 8z"/><path class="mi-g" d="M20 34h78M18 54h82M20 74h78M40 12v86M59 10v90M78 12v86"/><path class="mi-c" d="M18 104h82l-3 14H21z"/><path class="mi-n" d="M38 118h44l-6 302H46z"/><path class="mi-k" d="M4 134l112-7-5 74-100 7z"/><text x="60" y="187" text-anchor="middle" transform="rotate(-3.6 60 168)">LOS</text></svg>';
  function palco(el) {
    const f = el.querySelector('.sc-faces'); if (!f || f.querySelector('.sc-mic')) return;
    const m = muto('div', 'sc-mic'); m.innerHTML = MIC + MIC + MIC; f.append(m);
  }

  /* ---------- 4 · le cifre: il segno piccolo, il numero gigante; e quanto si vince ---------- */
  function cifre(el) {
    el.querySelectorAll('.sc-cost').forEach((c) => {
      const m = /^(\D*)([\d.,]+)(\D*)$/.exec(c.textContent.trim()); if (!m) return;
      c.textContent = ''; if (m[1]) c.append(h('i', '', m[1])); c.append(h('b', '', m[2])); if (m[3].trim()) c.append(' ', h('i', '', m[3].trim())); c.style.setProperty('--n', largo(m[2]));
    });
  }
  function vincite(el) {
    // sul biglietto il testo sta su due righe (tre, se il telefono è stretto e il nome lungo): conta la più larga
    el.querySelectorAll('.sc-l').forEach((l) => { const p = pezzi(l.textContent); let m = spezza(p, 2); if (stretto() && m.n > 10) m = spezza(p, 3); l.style.setProperty('--n', Math.max(4, m.n * 2)); });
    const st = el.querySelector('.sc-stake'); if (!st) return;
    const voci = [...el.querySelectorAll('.sc-opt')].map((b) => { const q = parseFloat(((b.querySelector('.sc-cost') || {}).textContent || '').replace(/[^\d.]/g, '')); if (!Number.isFinite(q)) return null; const v = muto('span', 'sc-vinci', 'Vinci '), n = h('b'); v.append(n); b.append(v); return { q, n }; }).filter(Boolean);
    const conta = () => { const p = st.querySelector('[aria-pressed="true"]'), s = p ? +p.dataset.s : 0; voci.forEach((v) => { v.n.textContent = Math.round(s * v.q); }); };
    guarda(st, conta, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] }); conta();
  }

  /* ---------- 5 · il dono: una cassa per ogni regalo ---------- */
  const COSE = {
    cibo: '<path fill-rule="evenodd" d="M10 12c0-4 6-7 14-7s14 3 14 7v25c0 4-6 7-14 7s-14-3-14-7zm4 8v13c6 3 14 3 20 0V20c-6 3-14 3-20 0z"/><path d="M19 24h10v5H19z"/>',
    med: '<path d="M17 4h14v13h13v14H31v13H17V31H4V17h13z"/>',
    arma: '<path d="M44 3l1 9-21 23-8-8L37 4zM7 25l5-4 15 15-4 5-5-4-9 9-6-6 9-9z"/>',
    armatura: '<path fill-rule="evenodd" d="M24 2l19 6v15c0 11-7 19-19 23C12 42 5 34 5 23V8zm0 8v27c7-3 11-8 11-15v-8z"/>',
    attrezzo: '<path d="M42 11l-8 8-6-1-2-6 8-8a12 12 0 0 0-15 15L3 35l9 10 17-16a12 12 0 0 0 13-18z"/>',
    mappa: '<path fill-rule="evenodd" d="M3 10l14-6 14 6 14-6v34l-14 6-14-6-14 6zm13 1v22l3 1V12zm14 4v22l3-1V14z"/>',
    amuleto: '<path fill-rule="evenodd" d="M7 4h11v19a6 6 0 0 0 12 0V4h11v20a17 17 0 0 1-34 0zm3.500 4v4H14V8zm23 0v4H37V8z"/>',
  };
  const CASSA = '<svg class="cs" viewBox="0 0 220 284" preserveAspectRatio="none"><g class="cs-b"><path class="cs-r" d="M20 92L2 34l50 18L62 4l34 40L132 0l12 44 58-30-10 66z"/></g><path class="cs-d" d="M6 70l34-26h174l-34 26z"/><path class="cs-l" d="M180 70l34-26v200l-34 30z"/><path class="cs-f" d="M6 70h174v204H6z"/><path class="cs-t" d="M6 70h174v14H6zM6 260h174v14H6zM6 84h11v176H6zM169 84h11v176h-11z"/><path class="cs-c" d="M6 70l34-26h174l-34 26z"/></svg>';
  function casse(el, o) {
    const def = (o && o.options) || [];
    el.querySelectorAll('.sc-opt').forEach((b, k) => {
      if (b.querySelector('.cs')) return; const w = muto('span', 'cs-in'), v = def[k] && def[k].value;
      w.innerHTML = CASSA + (COSE[v] ? '<svg class="cs-i" viewBox="0 0 48 48">' + COSE[v] + '</svg>' : ''); b.prepend(w);
    });
  }

  /* ---------- 5b · la regia: su ogni carta una scena, non un'icona ---------- */
  // gli inchiostri: .i-a la tinta (nera quando la carta è puntata), .i-p la carta, .i-n il nero, .i-r il rosso del pericolo; .i-c .i-o .i-l .i-f i contorni
  const SCENE = {
    tempesta: '<path class="i-f" d="M-8 150L-52 262M30 128L-22 262M72 140L20 274M120 132L62 282M218 122L156 282M250 134L196 278"/><path class="i-a i-c" d="M44 112L14 172 34 169 16 232 70 154 46 158 66 114zM212 108L188 156 206 153 192 204 238 140 217 143 230 106z"/><path class="i-a i-c" d="M-14 104L6 64 34 70 46 28 84 42 106 2 150 22 172-2 210 30 232 24 256 58 256 112 214 130 172 112 134 134 92 114 52 136 18 114-14 128z"/><path class="i-n" opacity=".28" d="M46 28L84 42 62 70 34 70zM106 2L150 22 120 54 84 42zM172-2L210 30 176 58 150 22zM256 58v54l-42 18-10-44z"/><path class="i-p i-c" d="M150 78L70 186 116 179 84 282 188 150 140 157 176 80z"/>',
    banchetto: '<path class="i-a" d="M-10 226L250 208V280H-10z"/><path class="i-p" d="M58 210L30 138 86 196 70 112 112 194 120 98 138 192 172 118 164 190 214 142 190 206z"/><path class="i-p i-c" d="M16 216L222 202 200 230 44 242z"/><g transform="rotate(-19 118 120) translate(-6 -40)"><path class="i-a i-c" d="M30 150C30 80 74 52 120 52s90 28 90 98z"/><path class="i-p" d="M52 138c2-40 26-64 56-72-22 20-32 44-34 72z"/><path class="i-p i-c" d="M16 148h208v18H16z"/><path class="i-p i-c" d="M103 26h34l8 26h-50z"/></g><g transform="rotate(11 206 120)"><path class="i-a i-c" d="M190-22h28l3 76h-34z"/><path class="i-p i-c" d="M184 52h40l-3 104-16 74-18-74z"/></g>',
    disastro: '<path class="i-p" d="M282 192 184 199 277 279 165 225 206 333 139 245 123 318 104 248 57 301 73 232 4 259 58 201 -48 200 41 168 -18 127 62 138 -6 39 80 104 73 0 118 104 167 -32 149 117 252 21 177 135 258 120 187 167z"/><path class="i-n" d="M-10 262L40 244 66 256 118 240 150 254 196 240 250 258V290H-10z"/><path class="i-a i-c" d="M54 214L188 206 216 272 28 278z"/><path class="i-n" d="M40 246L204 240 208 250 36 257z"/><path class="i-r i-c" d="M68 214c0-30 22-44 52-46 30-2 56 10 56 40z"/><path class="i-a i-c" d="M82-20h98l-8 62H92z"/><path class="i-p i-c" d="M84 38L176 34 186 94 170 120 94 120 78 92z"/><path class="i-p i-c" d="M148 88l24-4 4 38-22 8zM122 92l26-2 4 42-24 4z"/><path class="i-p i-c" d="M88 92l32-2 6 74-14 14-14-10z"/><path class="i-p i-c" d="M82 62L58 92 66 130 88 124 94 96z"/><path class="i-l" d="M104 58l54-4M106 72l50-4"/>',
    buio: '<path class="i-p" d="M178 8a56 56 0 1 0 40 92 47 47 0 1 1-40-92z"/><path class="i-n" d="M-6 282V142L12 98l10 42L42 58l14 76 18-48 10 52L108 30l16 96 18-50 12 54 22-88 14 84 18-56 10 52 24-70 10 52V282z"/><path class="i-p" d="M66 180L29 162L41 186zM82 180L119 162L107 186z"/><path class="i-a2" d="M171 153L144 141L153 157zM181 153L208 141L199 157z"/><path class="i-p" d="M151 229L108 208L122 236zM169 229L212 208L198 236z"/><path class="i-a2" d="M26 130L9 122L15 133zM34 130L51 122L45 133z"/><path class="i-p" d="M113 114L97 106L102 116zM119 114L135 106L130 116z"/><path class="i-a2" d="M212 198L194 190L200 201zM220 198L238 190L232 201z"/><path class="i-a2" d="M54 238L34 229L40 242zM62 238L82 229L76 242z"/>',
    bestie: '<path class="i-a i-c" d="M2-10h20l-10 94 14 66-16 136H-10V80zM238-10h-20l10 94-14 66 16 136h20V80zM54-10h18l4 26-20 4zM186-10h-18l-4 26 20 4z"/><path class="i-n i-o" d="M30 2L88 54 120 42 152 54 210 2 212 92 236 132 196 172 180 236 120 278 60 236 44 172 4 132 28 92z"/><path class="i-a" d="M88 54L104 94 66 84zM152 54L136 94 174 84zM120 42L131 92H109zM44 172L70 160 60 206zM196 172L170 160 180 206z"/><path class="i-p" d="M50 100L108 130 66 136zM190 100L132 130 174 136z"/><path class="i-n" d="M80 116l12 6-6 10-10-3zM160 116l-12 6 6 10 10-3z"/><path class="i-a" d="M98 144h44l12 28-34 14-34-14z"/><path class="i-n" d="M102 150h36l-18 19z"/><path class="i-r" d="M62 188L120 202 178 188 166 240 120 270 74 240z"/><path class="i-p" d="M64 188L80 226 94 195zM97 196L107 222 118 201zM176 188L160 226 146 195zM143 196L133 222 122 201zM80 243L94 214 104 258zM160 243L146 214 136 258zM108 262L120 234 132 262z"/>',
    rifornimenti: '<g transform="translate(196 58) rotate(9) scale(0.62)"><path class="i-f" d="M-49 2L-18 62M-17 2L-10 60M17 2L10 58M49 2L18 60"/><path class="i-a i-c" d="M-54 4L-44-30-18-52 18-52 44-30 54 4 35-7 18 4 0-7-18 4-35-7z"/><path class="i-p" d="M-18 4L-11-52 11-52 18 4 0-7z"/><path class="i-p" d="M-54 4L-44-30-34-39-37-6z"/><path class="i-p i-c" d="M-22 62h34v36h-34z"/><path class="i-a i-c" d="M-22 62l11-12h34l-11 12z"/><path class="i-n" d="M12 62l11-12v36l-11 12z"/><path class="i-n" d="M-22 76h34v7h-34z"/></g><g transform="translate(46 92) rotate(-9) scale(0.86)"><path class="i-f" d="M-49 2L-18 62M-17 2L-10 60M17 2L10 58M49 2L18 60"/><path class="i-a i-c" d="M-54 4L-44-30-18-52 18-52 44-30 54 4 35-7 18 4 0-7-18 4-35-7z"/><path class="i-p" d="M-18 4L-11-52 11-52 18 4 0-7z"/><path class="i-p" d="M-54 4L-44-30-34-39-37-6z"/><path class="i-p i-c" d="M-22 62h34v36h-34z"/><path class="i-a i-c" d="M-22 62l11-12h34l-11 12z"/><path class="i-n" d="M12 62l11-12v36l-11 12z"/><path class="i-n" d="M-22 76h34v7h-34z"/></g><g transform="translate(142 152) rotate(5) scale(1.42)"><path class="i-f" d="M-49 2L-18 62M-17 2L-10 60M17 2L10 58M49 2L18 60"/><path class="i-a i-c" d="M-54 4L-44-30-18-52 18-52 44-30 54 4 35-7 18 4 0-7-18 4-35-7z"/><path class="i-p" d="M-18 4L-11-52 11-52 18 4 0-7z"/><path class="i-p" d="M-54 4L-44-30-34-39-37-6z"/><path class="i-p i-c" d="M-22 62h34v36h-34z"/><path class="i-a i-c" d="M-22 62l11-12h34l-11 12z"/><path class="i-n" d="M12 62l11-12v36l-11 12z"/><path class="i-n" d="M-22 76h34v7h-34z"/></g>',
  };
  function carte(el, o) {
    const def = (o && o.options) || [];
    el.querySelectorAll('.sc-opt').forEach((b, k) => {
      const v = def[k] && def[k].value, ic = b.querySelector('.rg-ic'); if (!ic || !SCENE[v]) return;
      ic.classList.add('sc-scena'); ic.innerHTML = '<svg viewBox="0 0 240 270" preserveAspectRatio="xMidYMid slice">' + SCENE[v] + '</svg>';
    });
  }

  /* ---------- 6 · le prove ---------- */
  // il colpo si vede dove l'ago si è fermato, e la fascia presa resta un attimo mentre quella nuova è già altrove
  function tempismo(el) {
    const box = el.querySelector('.mg'), bar = el.querySelector('.mg-bar'), z = el.querySelector('.mg-zone'), ago = el.querySelector('.mg-needle'); if (!bar || !z || !ago) return;
    let fascia = z.style.cssText;
    guarda(box, () => {
      const ok = box.classList.contains('mg-hit'); if (!ok && !box.classList.contains('mg-miss')) return;
      const era = muto('i', 'mg-era ' + (ok ? 'ok' : 'ko')), b = muto('i', 'mg-botto ' + (ok ? 'ok' : 'ko')); era.style.cssText = fascia; fascia = z.style.cssText; b.style.left = ago.style.left;
      bar.append(era, b); setTimeout(() => { era.remove(); b.remove(); }, 620);
    }, { attributes: true, attributeFilter: ['class'] });
  }
  // ogni casella sa quale freccia mostra: la disegna il foglio
  function sequenza(el) {
    const box = el.querySelector('.mg-seq'); if (!box) return;
    const segna = () => box.querySelectorAll('.mg-cell').forEach((c) => { const f = '←↑→↓'.indexOf(c.textContent); if (c.textContent && f >= 0) { if (c.dataset.f !== String(f)) c.dataset.f = f; } else if (c.dataset.f) delete c.dataset.f; });
    guarda(box, segna, { subtree: true, childList: true, characterData: true }); segna();
  }
  function vie(el) {
    const sec = el.querySelector('.mg-sec'), c = el.querySelector('.sc-card'); if (!sec || !c) return;
    const n = muto('b', 'mg-conto', sec.textContent); c.append(n);
    // una porta sola accesa: dove passa il mouse va anche il fuoco, così Invio apre quella che si vede
    const porte = [...el.querySelectorAll('.mg-doors button')], qui = (b) => { if (b && !b.disabled) porte.forEach((x) => x.classList.toggle('qui', x === b)); };
    el.addEventListener('focusin', (e) => qui(e.target.closest('.mg-doors button'))); qui(porte[0]);
    el.addEventListener('pointermove', (e) => { const b = e.pointerType !== 'touch' && e.target.closest('.mg-doors button:not([disabled]):not(.qui)'); if (b) b.focus({ preventScroll: true }); });
    guarda(sec, () => { n.textContent = sec.textContent; n.classList.toggle('poco', +sec.textContent <= 4); n.classList.remove('batte'); void n.offsetWidth; n.classList.add('batte'); }, { subtree: true, childList: true, characterData: true });
  }
  function verdetto(el) {
    const b = el.querySelector('.mg-score b'); if (!b || b.querySelector('span')) return;
    const p = b.textContent.trim().split(/\s+/); b.textContent = ''; p.forEach((w, k) => { if (k) b.append(' '); const s = h('span', '', w); s.style.setProperty('--n', largo(w)); s.style.setProperty('--k', k); b.append(s); }); b.style.setProperty('--righe', p.length); if (p.length === 2) p.forEach((w, k) => b.style.setProperty('--n' + (k + 1), largo(w)));
  }

  /* ---------- 7 · movimento ridotto: la lama del tempo non scorre, cala di uno scatto al secondo ---------- */
  function scatti(el) {
    const i = el.querySelector('.sc-timer i'); if (!i || !(doc.documentElement.hasAttribute('data-reduced-motion') || (G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches))) return;
    const s = parseFloat(i.style.getPropertyValue('--sc-t')) || 0; let k = 0; if (!s) return;
    const t = setInterval(() => { if (!el.isConnected || el.matches('.sc-hold, .sc-out') || ++k > s) { clearInterval(t); return; } i.style.setProperty('--arso', (k / s).toFixed(3)); if (k / s >= 0.76) i.style.background = 'var(--rosso-vivo)'; }, 1000);
  }

  FX.card = function (el, o) {
    if (cartaPrima) safe(() => cartaPrima.call(FX, el, o)); if (!el || !el.classList.contains('tocca')) return;
    const e = (c) => el.classList.contains(c);
    if (e('sc-game')) { safe(() => sguardo(el)); safe(() => ({ tempismo, sequenza, via: vie }[(o || {}).game] || (() => {}))(el)); return; }
    safe(() => ritratto(el.querySelector('.sc-faces'))); safe(() => cifre(el)); safe(() => scatti(el));
    if (e('sc-pick')) safe(() => parete(el)); if (e('sc-interview')) safe(() => palco(el)); if (e('sc-bets')) safe(() => vincite(el)); if (e('sc-gift')) safe(() => casse(el, o)); if (e('sc-regia')) safe(() => carte(el, o));
  };
  FX.game = function (el, s) { if (el) safe(() => verdetto(el)); if (provaPrima) safe(() => provaPrima.call(FX, el, s)); };
})(typeof window !== 'undefined' ? window : globalThis);
