/* Last One Standing — interfaccia */
(function () {
  'use strict';
  const D = window.LOS_DATA, L = window.LOS, ART = window.LOS_ART, AN = window.LOS_ANIM, REPLAY = window.LOS_REPLAY, RUNNER = window.LOS_SIMULATOR, PT = window.LOS_PARTITA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const THEMES = Object.fromEntries(D.themes.map((t) => [t.id, t]));
  const resultTheme = result => result?.spatial ? { ...THEMES[result.theme], lex:{...THEMES[result.theme].lex,luogo:result.spatial.zones.map(z=>z.name)} } : THEMES[result.theme];
  let mapSelection=null;
  let lastSideResult=null,lastSidePhase=-1,lastSideTab='';
  const TRAITS = Object.fromEntries(D.traits.map((t) => [t.id, t]));
  const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  const record = (x) => x != null && typeof x === 'object' && !Array.isArray(x);
  const validId = (id) => typeof id === 'string' && id.length > 0 && id.length <= 40 && !/[{}]/.test(id) && !own(Object.prototype, id) && id !== 'prototype';
  let inputSerial = 0;
  const inputId = (prefix) => prefix + Date.now().toString(36) + (++inputSerial).toString(36) + Math.random().toString(36).slice(2, 7);
  const KEY = 'last-one-standing:v1';
  const SPEED = { lenta: 7000, normale: 3800, veloce: 1700 };
  const G3 = (g, m, f, n) => (g === 'F' ? f : g === 'N' ? n : m);
  const COUNTS = L.countTemplates();
  // il ponte con il mondo 3D (src/mondo/90-ponte.js): la pagina dice che cosa succede, il ponte lo mette in scena.
  // Senza WebGL il ponte non c'è o tace, e la pagina funziona lo stesso.
  const PONTE = window.LOS_PONTE || {};
  const ponte = (che, ...dati) => { if (typeof PONTE[che] === 'function') try { return PONTE[che](...dati); } catch (e) { console.error('Ponte 3D, ' + che + ':', e); } };

  /* ---------------- icone ---------------- */
  const sv = (p, extra) => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '>' + p + '</svg>';
  const SKULL = '<path d="M12 3a8 8 0 0 0-8 8c0 2.8 1.4 4.6 3 5.6V20h10v-3.4c1.6-1 3-2.8 3-5.6a8 8 0 0 0-8-8z"/><circle cx="9" cy="11.5" r="1.6" fill="currentColor"/><circle cx="15" cy="11.5" r="1.6" fill="currentColor"/><path d="M10.5 20v-2.5M13.5 20v-2.5"/>';
  const IC = {
    b: sv('<path d="M5 21V4h11l-2 4 2 4H5"/>'),
    d: sv('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>'),
    n: sv('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>'),
    f: sv('<rect x="4" y="10" width="16" height="10" rx="1.5"/><path d="M3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0"/>'),
    dis: sv('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
    fallen: sv(SKULL),
    finale: sv('<path d="M3 18h18l-2-10-5 4-2-7-2 7-5-4z"/><path d="M3 21h18"/>'),
    kill: sv('<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>'),
    death: sv(SKULL),
    betray: sv('<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/><path d="m12.5 7.5-2 3.5 3 2-2 3.5"/>'),
    ally: sv('<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>'),
    heal: sv('<path d="M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6z"/>'),
    item: sv('<rect x="5" y="7" width="14" height="14" rx="3"/><path d="M9 7V5.5a3 3 0 0 1 6 0V7M9 13h6"/>'),
    hurt: sv('<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>'),
    love: sv('<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" fill="currentColor" fill-opacity=".25"/>'),
    cam: sv('<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
    play: '<path d="M8 5v14l11-7z" fill="currentColor"/>',
    pause: '<path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/>',
  };
  const GRIP = '<svg viewBox="0 0 10 16" fill="currentColor" aria-hidden="true"><circle cx="2.5" cy="3" r="1.4"/><circle cx="7.5" cy="3" r="1.4"/><circle cx="2.5" cy="8" r="1.4"/><circle cx="7.5" cy="8" r="1.4"/><circle cx="2.5" cy="13" r="1.4"/><circle cx="7.5" cy="13" r="1.4"/></svg>';
  const CAT = {
    kill: ['Uccisione', 'Eliminazione'], death: ['Morte', 'Fuori'], betray: ['Tradimento', 'Tradimento'], ally: ['Alleanza', 'Alleanza'],
    heal: ['Aiuto', 'Aiuto'], item: ['Bottino', 'Asso nella manica'], hurt: ['Guaio', 'Colpo basso'], love: ['Amore', 'Amore'], none: ['', ''],
  };
  const ATTRN = Object.fromEntries(D.attrs.map((a) => [a.id, a.name]));
  const WHY = { carattere: 'Carattere', vendetta: 'Vendetta', debito: 'Debito', coppia: 'Coppia', lutto: 'Lutto', fama: 'Fama', reputazione: 'Reputazione', oggetto: 'Oggetto', condizione: 'Conseguenza',
    legame: 'Legame', cotta: 'Cotta segreta', complotto: 'Complotto', obiettivo: 'Obiettivo', meteo: 'Meteo', conseguenza: 'Conseguenza', ferite: 'Ferite', stenti: 'Stenti', infezione: 'Infezione', tempesta: 'Tempesta', predatori: 'Pericolo notturno', trappola: 'Trappola', alleanza: 'Alleanza', cure: 'Cure', morale: 'Morale', riposo: 'Notte', esplorazione: 'Esplorazione', bottino: 'Bottino', incidente: 'Incidente' };
  const ECO = D.eco || { arenas: {} };
  const ITM = D.items || { types: {}, how: {}, order: [] }, MND = D.mind || { goals: {}, rel: {}, mem: {} };
  const ITIC = {
    arma: sv('<path d="M14.5 3.5 20.5 9.5 10 20l-4.5 1 1-4.5z"/><path d="m4 20 3-3"/>'), armatura: sv('<path d="M12 3 4.5 6v6c0 4.5 3.2 7.6 7.5 9 4.3-1.4 7.5-4.5 7.5-9V6z"/>'),
    med: sv('<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M9 7V5h6v2M12 10.5v6M9 13.5h6"/>'), cibo: sv('<path d="M12 6c-4 0-7 3-7 7s3 7 7 7 7-3 7-7-3-7-7-7z"/><path d="M12 6c0-2 1-3 3-3"/>'),
    attrezzo: sv('<path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L3.5 17.5l3 3 5.7-5.7a4 4 0 0 0 5.3-5.3l-2.5 2.5-2.5-.5-.5-2.5z"/>'), mappa: sv('<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>'),
    trap: sv('<path d="M3 17h18M5 17l2-7 2 7 2-7 2 7 2-7 2 7 2-7"/>'), esplosivo: sv('<circle cx="11" cy="14" r="6"/><path d="m15 9 3-3M18 6l2-1M18 6l1 2"/>'),
    veleno: sv('<path d="M9 3h6M10 3v5l-4 8a3 3 0 0 0 2.7 4.3h6.6A3 3 0 0 0 18 16l-4-8V3"/><path d="M8 14h8"/>'), amuleto: sv('<path d="M8 3h8l-4 5z"/><circle cx="12" cy="15" r="6"/><path d="m12 12 1 2.2 2.4.3-1.8 1.6.5 2.4-2.1-1.2-2.1 1.2.5-2.4-1.8-1.6 2.4-.3z"/>'),
    alcol: sv('<path d="M10 3h4M10.5 3v4L8 10v10h8V10l-2.5-3V3"/><path d="M8 14h8"/>'), valore: sv('<circle cx="12" cy="12" r="8"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6.5V8M12 16v1.5"/>'),
    ricordo: sv('<rect x="5" y="4" width="14" height="16" rx="1.5"/><path d="M9 4v4l1.5-1 1.5 1V4M8.5 13h7M8.5 16h5"/>'),
  };
  const nmOf = (id) => (BY[id] ? BY[id].name : 'qualcuno');
  const fill = (tpl, ids) => tpl.replace(/\{(\d)\}/g, (_, k) => esc(nmOf(ids[+k])));
  function goalLabel(m) { const g = (MND.goals || {})[m.g]; return g ? g.label.replace('{1}', m.tg ? nmOf(m.tg) : '') : ''; }
  // lo zaino: per ogni oggetto la descrizione della variante, cosa fa davvero (dagli stessi numeri del motore) e il peso
  function bagHTML(items, theme, t) {
    const DL = window.LOS_DATA || {}, meter = arenaOf(theme.id).meter, soft = !!theme.soft;
    const info = (it) => (DL.itemInfo ? DL.itemInfo(theme.id, it.t, it.n, soft) : { p: {}, d: '', td: '' });
    const capN = t && t.attr ? 8 + Math.floor(((t.attr.for != null ? t.attr.for : 5) - 5) / 2) : 0;
    const load = items.reduce((s2, it) => s2 + (info(it).p.posti || 0), 0);
    const head = capN ? '<div class="bagload' + (load >= capN ? ' full' : '') + '" style="--cap:' + capN + ';--load:' + load + '"><span>Peso <b>' + load + '</b> su ' + capN + ' posti · ' + items.length + ' oggetti su 8</span><i><b style="width:' + Math.min(100, Math.round((load / capN) * 100)) + '%"></b></i><small>La capienza dipende dalla Forza. Se non c’è posto, l’oggetto meno utile resta a terra.</small></div>' : '';
    if (!items.length) return head + '<p class="help">Zaino vuoto.</p>';
    const order = ITM.order || [];
    return head + '<div class="bag">' + items.slice().sort((a, b) => order.indexOf(a.t) - order.indexOf(b.t)).map((it) => {
      const ty = (theme.soft && (ITM.typesSoft || {})[it.t]) || (ITM.types || {})[it.t] || { label: it.t, desc: '' };
      const inf = info(it), uses = DL.itemUses ? DL.itemUses(inf, meter ? meter.name : '') : [];
      const how = ((ITM.how || {})[it.h] || 'Trovato').replace('{1}', esc(nmOf(it.f))) + (it.d ? ' · ' + (SIM ? whenLabel(resultTheme(SIM), null, it.d) : 'giorno ' + it.d).toLowerCase() : '');
      const stars = it.q ? '<span class="stars" title="Qualità">' + '★'.repeat(it.q) + '<i>' + '★'.repeat(3 - it.q) + '</i></span>' : '';
      const usesBar = it.u != null && it.m ? '<span class="uses" title="Usura: ' + it.u + ' su ' + it.m + '"><b style="width:' + Math.round((it.u / it.m) * 100) + '%"></b></span>' : '';
      const tag = it.x === 'veleno' ? '<span class="itag bad">Avvelenata</span>' : it.x === 'bomba' ? '<span class="itag bad">Esplosiva</span>' : '';
      const desc = inf.d ? esc(inf.d) + (inf.td ? ' ' + esc(inf.td) : '') : esc(ty.desc);
      const art = it.t === 'arma' && ATL.has(theme.id, 'armi', ATL.weaponKey(it.n)) ? ATL.pic(theme.id, 'armi', it.n, theme.hue) : null;
      return '<div class="bitem t-' + esc(it.t) + (art ? ' illustrated' : '') + '"><span class="bic">' + (art || ITIC[it.t] || ITIC.valore) + '</span><div class="bbody"><div class="btop"><b>' + esc(capFirst(stripArt(it.n))) + '</b>' + stars + tag + '</div>' +
        '<div class="bmeta"><span class="btype">' + esc(ty.label) + '</span><span>' + how + '</span>' + usesBar + '</div><p>' + desc + '</p>' +
        (uses.length ? '<ul class="buses">' + uses.map((u) => '<li>' + esc(u) + '</li>').join('') + '</ul>' : '') + '</div></div>';
    }).join('') + '</div>';
  }

  const BDS = D.bonds || { labels: {}, dims: {}, mem: {}, promises: { kinds: {} } };
  const NET_CLS = [['love', 'Amore'], ['friend', 'Amicizia'], ['ally', 'Alleanza'], ['hate', 'Odio'], ['fear', 'Paura'], ['rival', 'Rivalità'], ['plot', 'Segreti']];
  let netOff = new Set();
  // la mappa dei legami: un grafo dei vivi, colorato per tipo di legame
  let netSel = null;
  function netHTML(ph) {
    const ids = ph.snap.alive.slice();
    if (ids.length < 2) return '';
    if (netSel && !ids.includes(netSel)) netSel = null;
    const al = ph.snap.allies;
    ids.sort((a, b) => ((al[a] != null ? al[a] : 999) - (al[b] != null ? al[b] : 999)) || (BY[a].team - BY[b].team));
    const n = ids.length, R = n > 16 ? 128 : 112, C = 160, pos = {}, ang = {};
    ids.forEach((id, k) => { const a = -Math.PI / 2 + (2 * Math.PI * k) / n; ang[id] = a; pos[id] = [C + R * Math.cos(a), C + R * Math.sin(a)]; });
    const T0 = SIM.tributes, L2 = BDS.labels || {};
    const all = (ph.snap.edges || []).filter((e) => T0[e[0]] && T0[e[1]] && pos[T0[e[0]].id] && pos[T0[e[1]].id]);
    const count = {}; all.forEach((e) => (count[e[2]] = (count[e[2]] || 0) + 1));
    const es = all.filter((e) => !netOff.has(e[2]));
    const touches = (e) => netSel && (T0[e[0]].id === netSel || T0[e[1]].id === netSel);
    const lines = es.map((e) => {
      const a = T0[e[0]], b = T0[e[1]];
      let [x1, y1] = pos[a.id], [x2, y2] = pos[b.id];
      if (e[4] === 2) { [x1, y1, x2, y2] = [x2, y2, x1, y1]; }
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, cx = mx + (C - mx) * 0.35, cy = my + (C - my) * 0.35;
      const sw = (1.2 + Math.min(2.6, e[3] / 40)).toFixed(1);
      const cls = 'edge e-' + e[2] + (netSel ? (touches(e) ? ' on' : ' faded') : '');
      return '<path class="' + cls + '" data-a="' + esc(a.id) + '" data-b="' + esc(b.id) + '" d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" stroke-width="' + sw + '"' + (e[4] ? ' marker-end="url(#arr-' + e[2] + ')"' : '') + '/>';
    }).join('');
    const linked = new Set(); if (netSel) all.forEach((e) => { if (touches(e)) { linked.add(T0[e[0]].id); linked.add(T0[e[1]].id); } });
    const showNames = n <= 14;
    const nodes = ids.map((id) => {
      const t = BY[id], [x, y] = pos[id], deg = all.filter((e) => T0[e[0]].id === id || T0[e[1]].id === id).length;
      const cls = 'node' + (netSel === id ? ' sel' : netSel ? (linked.has(id) ? ' near' : ' faded') : '');
      const c = Math.cos(ang[id]), lx = C + (R + 19) * c, ly = C + (R + 19) * Math.sin(ang[id]) + 3, anchor = c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle';
      return '<g class="' + cls + '" data-net-node="' + esc(id) + '" tabindex="0" role="button" aria-pressed="' + (netSel === id) + '" aria-label="' + esc(t.name) + ': ' + plural(deg, 'legame', 'legami') + '">' +
        '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="13" style="fill:' + esc(t.color || '#888') + '"/><text class="ini" x="' + x.toFixed(1) + '" y="' + (y + 3).toFixed(1) + '">' + esc(initials(t.name)) + '</text>' +
        ((netSel ? (netSel === id || linked.has(id)) : showNames) ? '<text class="nm nm-' + anchor + '" x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '">' + esc(t.name) + '</text>' : '') + '</g>';
    }).join('');
    const marks = NET_CLS.map(([c]) => '<marker id="arr-' + c + '" viewBox="0 0 8 8" refX="22" refY="4" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L8 4L0 8z" class="mk-' + c + '"/></marker>').join('');
    const legend = '<div class="netlegend" role="group" aria-label="Mostra o nascondi i tipi di legame">' + NET_CLS.filter(([c]) => count[c]).map(([c, l]) => '<button type="button" class="nl e-' + c + (netOff.has(c) ? ' off' : '') + '" data-net="' + c + '" aria-pressed="' + !netOff.has(c) + '"><i></i>' + l + '<b>' + count[c] + '</b></button>').join('') + '</div>';
    // la scheda della persona scelta: tutti i suoi legami, in parole
    let focus = '';
    if (netSel) {
      const me = BY[netSel], mine = all.filter(touches);
      const row = (e) => {
        const mineIsA = T0[e[0]].id === netSel, other = mineIsA ? T0[e[1]] : T0[e[0]];
        const out = (L2[mineIsA ? e[5] : e[6]] || {}).n, back = (L2[mineIsA ? e[6] : e[5]] || {}).n;
        return '<li class="nf-row">' + avHTML(BY[other.id], { btn: true }) + '<span class="nf-txt"><b>' + esc(other.name) + '</b>' +
          '<span><em class="e-' + e[2] + '">' + esc(out || 'nessun legame') + '</em> da ' + esc(me.name) + '</span>' +
          '<span class="nf-back">' + (back ? '<em class="e-' + e[2] + '">' + esc(back) + '</em> in risposta' : 'non ricambiato') + '</span></span></li>';
      };
      focus = '<div class="netfocus">' + '<div class="nf-head">' + avHTML(me, { btn: true }) + '<span><b>' + esc(me.name) + '</b><span>' + plural(mine.length, 'legame', 'legami') + '</span></span><button type="button" class="btn sm" data-prof="' + esc(me.id) + '">Apri la scheda</button><button type="button" class="nf-x" data-net-node="' + esc(me.id) + '" aria-label="Chiudi">×</button></div>' +
        (mine.length ? '<ul class="nf-list">' + mine.sort((a, b) => b[3] - a[3]).map(row).join('') + '</ul>' : '<p class="help">Nessun legame forte con chi è ancora in gara.</p>') + '</div>';
    }
    return '<div class="netwrap"><div class="nw-head"><h4>Mappa dei legami</h4><span class="help">' + (netSel ? 'Tocca di nuovo per deselezionare' : 'Tocca un volto per vedere i suoi legami') + '</span></div>' +
      '<svg class="net' + (netSel ? ' focus' : '') + '" viewBox="-40 -6 400 332" role="group" aria-label="Mappa dei legami tra i concorrenti in gara"><defs>' + marks + '</defs>' + lines + nodes + '</svg>' + legend + focus +
      '<p class="help nw-note">Le frecce indicano un sentimento non ricambiato; lo spessore, quanto è forte.</p></div>';
  }
  function dimsHTML(d) {
    if (!d) return '';
    const DN = BDS.dims || {};
    const rows = [['f', d.f, true], ['r', d.r, true], ['p', d.p, false], ['t', d.t, false], ['k', d.k, false]].filter(([, v]) => Math.abs(v) >= 10);
    if (!rows.length) return '';
    return '<div class="dims">' + rows.map(([k, v, signed]) => '<span class="dim d-' + k + (v < 0 ? ' neg' : '') + '" title="' + esc(DN[k] || k) + ' ' + v + '"><em>' + esc(DN[k] || k) + '</em><i>' + (signed ? '<b style="' + (v >= 0 ? 'left:50%;width:' + v / 2 + '%' : 'left:' + (50 + v / 2) + '%;width:' + -v / 2 + '%') + '"></b>' : '<b style="left:0;width:' + v + '%"></b>') + '</i></span>').join('') + '</div>';
  }
  function promisesHTML(t, i, atRes) {
    const K = (BDS.promises || {}).kinds || {};
    const deathAt = (x) => x && Number.isInteger(x.deathPhase) && x.deathPhase >= 0 ? x.deathPhase : Infinity;
    const st = (q, from, to) => {
      if (!q.done) return 'in corso';
      if (atRes) return q.done;
      // Nei vecchi risultati mancava la fase di scioglimento. La vendetta può
      // continuare dopo la morte del destinatario, le altre promesse no.
      const end = q.end != null ? q.end : q.done === 'sciolta' ? Math.min(deathAt(from), q.k === 'vendetta' ? Infinity : deathAt(to)) : Infinity;
      return end <= i ? q.done : 'in corso';
    };
    const made = (t.promises || []).filter((q) => q.ph <= i);
    const got = []; SIM.tributes.forEach((x) => (x.promises || []).forEach((q) => { if (q.to === t.id && q.ph <= i) got.push([x, q]); }));
    if (!made.length && !got.length) return '';
    const row = (who, q, dir) => { const s2 = st(q, dir ? t : who, dir ? who : t); return '<div class="prom s-' + s2.replace(' ', '') + '"><span class="pk">' + esc(K[q.k] || q.k) + '</span><span>' + (dir ? 'a ' : 'da ') + '<b>' + esc(who.name) + '</b> · ' + esc(whenLabel(resultTheme(SIM), q.ph, q.d).toLowerCase()) + '</span><span class="ps2">' + s2 + '</span></div>'; };
    return '<div class="pf-promesse"><div class="sub">Promesse</div><div class="proms">' + made.map((q) => row(BY[q.to] || { name: '?' }, q, true)).join('') + got.map(([x, q]) => row(x, q, false)).join('') + '</div></div>';
  }
  function nowHTML(t, snap, i, theme) {
    const m = (snap.mind || {})[t.id]; const v = (snap.vit || {})[t.id]; const st = snap.st[t.id] || [];
    const zi = (snap.zones || {})[t.id], zone = (theme.lex && theme.lex.luogo[zi]) || '';
    const bits = [];
    if (v) { if (v[0] < 25) bits.push(theme.soft ? 'con la reputazione a pezzi' : 'ridott' + G3(t.gender, 'o', 'a', 'ə') + ' male'); else if (v[0] < 55) bits.push(statusLabel('ferito', t, theme).toLowerCase()); if (v[3] < 25) bits.push('affamat' + G3(t.gender, 'o', 'a', 'ə')); if (v[1] < 22) bits.push('sfinit' + G3(t.gender, 'o', 'a', 'ə')); if (v[2] < 22) bits.push('a pezzi'); else if (v[2] >= 80) bits.push('carichissim' + G3(t.gender, 'o', 'a', 'ə')); }
    if (st.includes('ubriaco')) bits.push(statusLabel('ubriaco', t, theme).toLowerCase());
    const allies = snap.allies[t.id] != null ? snap.alive.filter((x) => x !== t.id && snap.allies[x] === snap.allies[t.id]).length : 0;
    const partner = snap.rel && snap.rel[t.id] ? snap.rel[t.id].p : null;
    const nearby = snap.alive.filter((id) => id !== t.id && snap.zones && snap.zones[id] === zi && ((snap.allies[t.id] != null && snap.allies[id] === snap.allies[t.id]) || id === partner)).length;
    const up = (x) => x.charAt(0).toUpperCase() + x.slice(1);
    const place = zone ? up(zone.replace(/^(il |lo |la |l'|i |gli |le )/i, '')) : '';
    const lead = (bits.length ? up(bits.join(', ')) : 'In forma') + ', ' + (allies ? 'in alleanza con ' + plural(allies, 'alleato', 'alleati') : 'senza alleati') + '.';
    const near = allies || partner ? (nearby ? plural(nearby, 'compagno è', 'compagni sono') + ' qui con ' + G3(t.gender, 'lui', 'lei', 'ləi') + '.' : 'Nessun compagno nella stessa zona.') : '';
    const g = m ? (MND.goals || {})[m.g] : null;
    const pic = zone && typeof window !== 'undefined' && window.LOS_ATLAS ? window.LOS_ATLAS.pic(theme.id, 'luoghi', zone, theme.hue, { index: zi }) : '';
    const since = m && m.since != null && m.since < i && SIM.phases[m.since] ? calOf(theme).of(SIM.phases[m.since].day || 1).replace(/^del /, 'dal ') : '';
    // --n: quanto è lunga la parola più lunga (o metà della frase), per dare al nome la misura che riempie la riga
    const lung = (x) => ' style="--n:' + Math.max(Math.ceil(x.length / 2), ...x.split(' ').map((w) => w.length)) + '"';
    const contro = m && m.tg && typeof avHTML === 'function' && BY[m.tg] ? avHTML(BY[m.tg], { btn: true }) : '';
    return '<div class="nowcard">' +
      '<div class="now-place' + (pic ? '' : ' senza') + '">' + (pic ? '<div class="now-pic">' + pic + '</div>' : '') + '<div class="now-where"><span class="pf-kick">Adesso si trova</span><b' + lung(place || 'In gara') + '>' + esc(place || 'In gara') + '</b><p class="nowlead">' + esc(lead) + '</p>' + (near ? '<p class="now-near">' + esc(near) + '</p>' : '') + '</div></div>' +
      (m && g ? '<div class="goal' + (g.secret ? ' secret' : '') + (contro ? ' contro' : '') + '"><span class="glbl">Obiettivo</span><b' + lung(goalLabel(m)) + '>' + esc(goalLabel(m)) + '</b>' + (g.secret ? '<span class="gsec" title="Gli altri concorrenti non lo sanno">segreto</span>' : '') + (since ? '<span class="gsince">' + esc(since) + '</span>' : '') + contro + '</div>' : '') +
      (m && m.th ? '<blockquote class="thought"><span class="pf-kick">Cosa pensa</span><p>' + linkify(m.th) + '</p></blockquote>' : '') + '</div>';
  }
  // «a il Fiume» → «al Fiume» per i testi composti qui
  function fixA(s) { return s.replace(/^A (il|lo|la|i|gli|le|l') ?/, (m, a) => ({ il: 'Al ', lo: 'Allo ', la: 'Alla ', i: 'Ai ', gli: 'Agli ', le: 'Alle ', "l'": "All'" }[a])); }
  function peopleHTML(t, snap, i) {
    const top = ((snap.rel || {})[t.id] || {}).top || [];
    if (!top.length) return '';
    const soft2 = SIM && THEMES[SIM.theme].soft;
    const L2 = MND.rel || {}, MM = Object.assign({}, MND.mem || {}, BDS.mem || {}, soft2 ? Object.assign({}, MND.memSoft || {}, BDS.memSoft || {}) : {});
    const LB = BDS.labels || {};
    const rows = top.map(([id, a, lbl, dims, back]) => {
      const mem = ((t.mem || {})[id] || []).filter((m) => m.ph <= i).slice(-3).reverse();
      const pct = Math.round((a + 100) / 2);
      const info = LB[lbl] || { n: L2[lbl] || lbl, c: 'none', d: '' };
      const bk = back ? (LB[back] || {}).n || back : '';
      const asym = (lbl === 'cotta' && back !== 'cotta' && back !== 'amore') ? 'Non ricambiat' + G3(t.gender, 'o', 'a', 'ə') : '';
      return '<div class="person c-' + esc(info.c) + '" style="--f:' + Math.abs(a) / 100 + '">' + avHTML(BY[id], { btn: true }) + '<div class="pbody"><div class="ptop"><b>' + esc(nmOf(id)) + '</b><span class="plbl" style="--l:' + Math.max(...info.n.split(' ').map((w) => w.length)) + '" title="' + esc(info.d) + '">' + esc(info.n) + '</span>' + (asym ? '<span class="asym">' + asym + '</span>' : '') + '</div>' +
        '<span class="affbar' + (a < 0 ? ' neg' : '') + '" style="--a:' + a + '" title="Affetto ' + a + '"><i></i><b style="left:' + pct + '%"></b></span><em class="affn">' + (a > 0 ? '+' : a < 0 ? '−' : '') + Math.abs(a) + '</em>' + dimsHTML(dims) +
        '<span class="back">Per ' + esc(nmOf(id)) + ': <b>' + esc(bk || 'indifferenza') + '</b></span>' +
        (mem.length ? '<ul class="pmem">' + mem.filter((m) => MM[m.k]).map((m) => '<li>«' + fill(MM[m.k] || '', [t.id, id, m.x]) + '» <span>' + esc(whenLabel(resultTheme(SIM), m.ph, SIM.phases[m.ph] ? SIM.phases[m.ph].day || 1 : 1)) + '</span></li>').join('') + '</ul>' : '') + '</div></div>';
    }).join('');
    return '<div class="pf-cuore"><div class="sub">Cosa prova per gli altri</div><p class="help people-legend"><i class="pl-bar" aria-hidden="true"></i>La barra va dall’ostilità, in rosso a sinistra, all’affetto, a destra; il segno mostra dove si trova adesso. Sotto, cosa prova l’altra persona in risposta.</p><div class="people">' + rows + '</div></div>';
  }
  function diaryHTML(t, i) {
    const all = (t.diary || []).filter((d) => d.ph <= i);
    if (!all.length) return '<div class="pf-diario"><div class="sub">Diario segreto</div><p class="help">Ancora nessuna pagina.</p></div>';
    const K = { segreto: 'Segreto', pensiero: 'Pensiero', fatto: 'Fuori onda', mossa: 'Mossa' };
    const days = {}; all.forEach((d) => (days[d.d] = days[d.d] || []).push(d));
    const ds = Object.keys(days).map(Number).sort((a, b) => b - a);
    return '<div class="pf-diario"><div class="sub">Diario segreto <small>' + plural(all.length, 'pagina', 'pagine') + '</small></div><p class="help">Quello che la diretta non mostra: pensieri, segreti e fatti fuori onda.</p><div class="diary">' +
      ds.map((d) => '<div class="dday"><span class="dd">' + esc(whenLabel(resultTheme(SIM), null, d || 1)) + '</span><div>' + days[d].slice().reverse().map((x) => '<p class="dk-' + esc(x.k) + '"><span class="dk">' + (K[x.k] || '') + '</span>' + linkify(x.h) + '</p>').join('') + '</div></div>').join('') + '</div></div>';
  }
  const arenaOf = (id) => ECO.arenas[id] || {};
  const vitLabels = (th) => (th && th.soft ? ECO.labelsSoft : ECO.labels) || { hp: 'Salute', en: 'Energia', mo: 'Morale', food: 'Sazietà' };
  const whyLabel = (e, theme) => (e.why === 'arena' && arenaOf(theme.id).meter ? arenaOf(theme.id).meter.name : WHY[e.why] || '');
  const CAUSE_TXT = { wound: 'ferite', starve: 'fame', exhaust: 'sfinimento', poison: 'veleno', sick: 'malattia', infect: 'infezione', storm: 'tempesta', beast: 'aggressione notturna', trap: 'trappola', accident: 'incidente' };
  const CAUSE_SOFT = { wound: 'perdita di reputazione', starve: 'mancanza di energie', exhaust: 'sfinimento', poison: 'malessere', sick: 'malessere', trap: 'sabotaggio', accident: 'imprevisto' };
  const causeTxt = (t, theme) => (t.deathCause === 'meter' && arenaOf(theme.id).meter ? arenaOf(theme.id).meter.name.toLowerCase() : (theme.soft ? CAUSE_SOFT[t.deathCause] : CAUSE_TXT[t.deathCause]) || '');
  function statusLabel(s, t, theme) {
    if (theme.soft && s === 'ferito') return 'In difficoltà';
    if (theme.soft && (s === 'avvelenato' || s === 'malato')) return 'Indisposizione';
    if (theme.soft && s === 'ubriaco') return 'Poca lucidità';
    if (theme.soft && s === 'lutto') return 'Scoss' + G3(t.gender, 'o', 'a', 'ə') + ' per un\'eliminazione';
    const stems = { ferito: 'Ferit', avvelenato: 'Avvelenat', malato: 'Malat', affamato: 'Affamat', ubriaco: 'Ubriac', sconvolto: 'Sconvolt', esausto: 'Esaust', disperato: 'Disperat', assiderato: 'Assiderat', maledetto: 'Maledett', infetto: 'Infett', terrorizzato: 'Terrorizzat', irradiato: 'Irradiat', stressato: 'Stressat' };
    return own(stems, s) ? stems[s] + G3(t.gender, 'o', 'a', 'ə') : L.STATUS_LABEL[s] || s;
  }
  function vbars(v, theme, full) {
    if (!v) return '';
    const lb = vitLabels(theme), m = arenaOf(theme.id).meter;
    const rows = [['hp', lb.hp, v[0]], ['en', lb.en, v[1]], ['mo', lb.mo, v[2]], ['food', lb.food, v[3]]];
    if (m && v[4] >= 0) rows.push(['pr', m.name, v[4]]);
    if (!full) return '<span class="vmini" aria-hidden="true">' + rows.slice(0, 3).map(([k, , x]) => '<i class="' + k + (x < 25 ? ' low' : '') + '"><b style="width:' + x + '%"></b></i>').join('') + '</span>';
    return '<div class="vbars">' + rows.map(([k, n, x]) => { const bad = k === 'pr' ? x >= (m.thr || 60) : x < 25; return '<div class="vbar ' + k + (bad ? ' bad' : '') + '"><span>' + esc(n) + '</span><i><b style="width:' + x + '%"></b></i><em>' + x + '</em></div>'; }).join('') + '</div>';
  }
  const KIND = { b: 'Apertura', d: 'Giorno', n: 'Notte', f: 'Evento speciale', dis: 'Disastro', fallen: 'Bilancio', finale: 'Finale' };
  /* ---------------- calendario: nomi di giorni, notti, bilanci e finale, nel lessico di ogni arena ---------------- */
  const ORD = ['', 'primo', 'secondo', 'terzo', 'quarto', 'quinto', 'sesto', 'settimo', 'ottavo', 'nono', 'decimo', 'undicesimo', 'dodicesimo', 'tredicesimo', 'quattordicesimo', 'quindicesimo', 'sedicesimo', 'diciassettesimo', 'diciottesimo', 'diciannovesimo', 'ventesimo'];
  const ordinal = (n, fem) => (ORD[n] ? (fem ? ORD[n].slice(0, -1) + 'a' : ORD[n]) : n + (fem ? 'ª' : 'º'));
  const capW = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  // ogni arena: come si chiamano il giorno, la notte, l'unità di tempo e il bilancio dei caduti
  const CAL = {
    _: { unit: 'giorno', units: 'giorni', short: (d) => 'Giorno ' + d, day: (d) => capW(ordinal(d)) + ' giorno', night: (d) => capW(ordinal(d, true)) + ' notte', of: (d) => 'del ' + ordinal(d) + ' giorno', recap: 'Il bilancio' },
    classico: { recap: 'I colpi di cannone' },
    fantasy: { recap: 'Le campane del reame' },
    scifi: { unit: 'ciclo', units: 'cicli', short: (d) => 'Ciclo ' + d, day: (d) => capW(ordinal(d)) + ' ciclo diurno', night: (d) => capW(ordinal(d)) + ' ciclo notturno', of: (d) => 'del ' + ordinal(d) + ' ciclo', recap: 'Il rapporto di bordo' },
    zombie: { recap: 'L’appello via radio' },
    royale: { recap: 'Il contatore dei giocatori' },
    horror: { recap: 'I rintocchi del pendolo' },
    wasteland: { recap: 'Il fumo all’orizzonte' },
    liceo: { day: (d) => capW(ordinal(d)) + ' giorno di scuola', night: (d) => 'Dopo scuola del ' + ordinal(d) + ' giorno', recap: 'L’appello del mattino' },
    ufficio: { day: (d) => capW(ordinal(d)) + ' giorno di lavoro', night: (d) => 'Straordinari del ' + ordinal(d) + ' giorno', recap: 'Le scrivanie vuote' },
    cyberpunk: { day: (d) => capW(ordinal(d)) + ' giorno nella zona sigillata', night: (d) => capW(ordinal(d, true)) + ' notte di neon', recap: 'I segnali spenti' },
  };
  const calOf = (theme) => Object.assign({}, CAL._, CAL[theme.id] || {});
  // il limite di giorni scelto prima della partita (null se non si conosce, per esempio in un replay vecchio)
  function runMaxDays() { const m = S.run && S.run.cfg && +S.run.cfg.maxDays; return m ? Math.max(3, Math.min(60, m)) : null; }
  // nome, sottotitolo e gruppo di ogni fase, senza i nomignoli «G1»
  function phaseInfo(P, k, theme, hideTotal) {
    const p = P[k], c = calOf(theme), d = p.day || 1, meteo = p.meteo && p.meteo.n ? p.meteo.n : '';
    const firstFinale = P.findIndex((x) => x.kind === 'finale');
    const inFinale = firstFinale >= 0 && k >= firstFinale;
    const group = inFinale ? { key: 'finale', label: 'Finale' } : { key: 'd' + d, label: c.short(d) };
    const join = (...xs) => xs.filter(Boolean).join(' · ');
    if (p.kind === 'b') return { title: p.title, kicker: join(capW(ordinal(d)) + ' ' + c.unit, 'l’inizio', meteo), short: p.title, group };
    if (p.kind === 'd') return { title: c.day(d), kicker: meteo, short: c.day(d), group };
    if (p.kind === 'n') return { title: c.night(d), kicker: meteo, short: c.night(d), group };
    if (p.kind === 'f') return { title: p.title, kicker: join('Evento speciale', c.of(d)), short: p.title, group };
    if (p.kind === 'dis') return { title: p.title, kicker: join('Disastro', c.of(d)), short: 'Disastro: ' + p.title, group };
    if (p.kind === 'finale') {
      const acts = P.filter((x) => x.kind === 'finale').length, n = k - firstFinale + 1;
      return { title: p.title, kicker: 'Scontro finale · atto ' + n + (hideTotal ? '' : ' di ' + acts), short: 'Finale, atto ' + n + ': ' + p.title, group };
    }
    if (p.kind === 'fallen') {
      if (inFinale) return { title: 'Il verdetto', kicker: c.recap + ' · dopo lo scontro finale', short: 'Il verdetto', group };
      return { title: c.recap, kicker: 'Bilancio ' + c.of(d), short: c.recap + ', ' + c.of(d).replace(/^del /, ''), group };
    }
    return { title: p.title, kicker: KIND[p.kind] || '', short: p.title, group };
  }
  // perché è scattato lo scontro finale: il limite di giorni, pochi superstiti o due innamorati
  function finaleReason(P, theme) {
    const f = P.findIndex((x) => x.kind === 'finale'); if (f < 0) return '';
    const c = calOf(theme), max = runMaxDays(), before = f > 0 ? P[f - 1].snap.alive.length : P[f].snap.alive.length;
    if (P[f].title === 'L\'ultimo atto') return 'Restano solo due concorrenti, e si amano: l’arena prepara il loro ultimo atto.';
    if (max && P[f].day >= max) return 'Si è arrivati al limite di ' + max + ' ' + c.units + ' scelto prima della partita: chi è ancora in gara va allo scontro finale, che si gioca dopo l’ultima notte.';
    return 'Restano solo ' + before + ' concorrenti: l’arena non aspetta ' + (max ? 'il limite di ' + max + ' ' + c.units : 'la fine del calendario') + ' e chiama lo scontro finale.';
  }
  // un giorno detto per esteso, per tabelle e schede («3º giorno», «finale»)
  function whenLabel(theme, phaseIndex, day) {
    const P = SIM && SIM.phases; const f = P ? P.findIndex((x) => x.kind === 'finale') : -1;
    if (f >= 0 && phaseIndex != null && phaseIndex >= f) return 'Finale';
    return capW(calOf(theme).short(day || 1).toLowerCase());
  }
  // la durata detta chiaramente: quanti giorni, rispetto al limite scelto
  function durTxt(theme) { const c = calOf(theme), m = runMaxDays(); return plural(SIM.days, c.unit, c.units) + (m ? (SIM.days >= m ? ' (il limite scelto)' : ' su ' + m + ' al massimo') : ''); }
  // lo stesso nome di fase per gli strumenti facoltativi (studio.js)
  if (typeof window !== 'undefined') window.LOS_PHASE_NAME = (result, k) => { try { return result && result.phases[k] ? phaseInfo(result.phases, k, resultTheme(result), false).short : ''; } catch (e) { return ''; } };

  const DIFFS = [
    ['bassa', 'Bassa', 'Partite lunghe, pochi morti', 1], ['normale', 'Normale', 'L\'equilibrio classico', 2],
    ['alta', 'Alta', 'L\'arena non perdona', 3], ['massacro', 'Massacro', 'Finisce in pochi giorni', 4],
  ];
  function difficultyCopy(v, theme) {
    const base = DIFFS.find((d) => d[0] === v) || DIFFS[1];
    if (!theme.soft) return base;
    return [base[0], v === 'massacro' ? 'Spietata' : base[1], { bassa: 'Poche eliminazioni, ritmo tranquillo', normale: 'L\'equilibrio classico', alta: 'La competizione non perdona', massacro: 'Eliminazioni più frequenti' }[base[0]], base[3]];
  }
  function renderDifficulty() {
    $('#diffSeg').innerHTML = DIFFS.map(([v]) => difficultyCopy(v, THEMES[S.settings.theme])).map(([v, n, d, k]) => '<button type="button" role="radio" data-v="' + v + '" aria-checked="' + (S.settings.difficulty === v) + '"><span class="dtop"><b>' + n + '</b><span class="dmeter" aria-hidden="true">' + [1, 2, 3, 4].map((x) => '<i' + (x <= k ? ' class="on"' : '') + '></i>').join('') + '</span></span><small>' + d + '</small></button>').join('');
    radioFocus($('#diffSeg'));
  }

  /* ---------------- stato ---------------- */
  const S = {
    cast: [],
    settings: { theme: 'classico', difficulty: 'normale', seed: '', maxDays: 20, teamsAllied: true, teamWin: false, speed: 'normale', teamSize: 2, view: 'grid', adult: false, hideFuture: true, adaptivePlay: true, reduceMotion: false, followOnly: false, ritmo: 'giocatore', read: { density: 'comoda', size: 'normale', order: 'storia', echo: true, place: true, why: true, context: false, faces: true } },
    initialRelations: [], followed: [], seasons: [],
    custom: [],
    run: null,
    ui: null,
  };
  let SIM = null, BY = {}, playTimer = null, playing = false, lastRendered = -1, sideTab = 'map', editId = null, photoTarget = null;
  let runGeneration = 0;

  function newSeed() {
    const w = ['aurora', 'brace', 'cenere', 'duna', 'eco', 'falco', 'gelo', 'lampo', 'nebbia', 'ombra', 'quarzo', 'rovo', 'selce', 'tuono', 'vento', 'zolfo', 'ferro', 'corvo', 'lupo', 'brina'];
    return w[Math.floor(Math.random() * w.length)] + '-' + Math.floor(Math.random() * 9000 + 1000);
  }
  const teamColor = (team) => L.PALETTE[(Math.max(1, team) - 1) % L.PALETTE.length];

  let saveTimer = null, warnedQuota = false;
  function storeState(state) {
    const imgs = Object.fromEntries(state.cast.map((t) => [t.id, t.img]));
    const out = state.run && state.run.cfg ? Object.assign({}, state, { run: Object.assign({}, state.run, { cfg: Object.assign({}, state.run.cfg, { cast: state.run.cfg.cast.map((t) => (t.img && imgs[t.id] === t.img ? Object.assign({}, t, { img: '@cast' }) : t)) }) }) }) : state;
    try { localStorage.setItem(KEY, JSON.stringify(out)); warnedQuota = false; return true; }
    catch (e) { if (!warnedQuota) { warnedQuota = true; toast('Lo spazio del browser è pieno: le ultime modifiche non sono state salvate. Esporta i dati importanti o prova con foto più piccole.'); } return false; }
  }
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => storeState(S), 250);
  }
  function commitSeasons(seasons) {
    clearTimeout(saveTimer);
    if (!storeState({ ...S, seasons })) return false;
    S.seasons = seasons; return true;
  }
  function persistRun(run, result) {
    if (!REPLAY) return Promise.resolve(false);
    run.replayId = run.replayId || REPLAY.createId();
    run.replaySaved = false;
    return REPLAY.save(run.replayId, result, { configuration: run.cfg }).then(() => {
      run.replaySaved = true;
      if (S.run === run) save();
      return true;
    }).catch(() => {
      if (S.run === run) toast('La partita non è stata salvata. Mantieni aperta questa pagina per continuare.');
      return false;
    });
  }
  function load() {
    load.warning = '';
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return false;
      const d = JSON.parse(raw);
      if (!record(d)) return false;
      const warnings = [];
      const next = { cast: Array.isArray(d.cast) ? normalizeCast(d.cast) : S.cast,
        settings: sanitizeSettings(d.settings), custom: S.custom,
        run: null, ui: d.ui === 'light' || d.ui === 'dark' ? d.ui : S.ui };
      next.followed = Array.isArray(d.followed) ? [...new Set(d.followed.filter(validId))].slice(0, 2000) : [];
      try { next.initialRelations = d.initialRelations == null ? [] : L.normalizeInitialRelations(d.initialRelations, next.cast); }
      catch (e) { next.initialRelations = []; warnings.push('Legami iniziali non validi esclusi: ' + e.message); }
      next.seasons = Array.isArray(d.seasons) && typeof studio !== 'undefined' && studio ? studio.restoreSeasons(d.seasons, warnings) : [];
      if (own(d, 'custom')) {
        // I vecchi salvataggi potevano contenere eventi accettati senza tutti i controlli.
        // Si recuperano quelli validi; l'importazione di un nuovo file resta invece atomica.
        next.custom = [];
        const list = Array.isArray(d.custom) ? d.custom : [], used = new Set();
        const reserved = new Set(list.filter((c) => record(c) && validId(c.id)).map((c) => c.id));
        let discarded = Array.isArray(d.custom) ? 0 : 1;
        list.forEach((c) => {
          const out = sanitizeCustom(c);
          if (!out || used.has(out.id)) { discarded++; return; }
          if (c.id == null || c.id === '') while (used.has(out.id) || reserved.has(out.id)) out.id = inputId('e');
          used.add(out.id); next.custom.push(out);
        });
        if (discarded) warnings.push('Cast e regole recuperati; ' + discarded + (discarded === 1 ? ' evento personalizzato non valido escluso.' : ' eventi personalizzati non validi esclusi.'));
      }
      if (record(d.run) && record(d.run.cfg) && Array.isArray(d.run.cfg.cast) && own(THEMES, d.run.cfg.theme)) {
        // Una partita danneggiata non deve impedire di recuperare cast e impostazioni.
        try {
          const imgs = Object.fromEntries(next.cast.map((t) => [t.id, t.img]));
          const cast = normalizeCast(d.run.cfg.cast.map((t) => record(t) && t.img === '@cast' ? Object.assign({}, t, { img: imgs[t.id] || '' }) : t));
          const custom = d.run.cfg.custom == null ? [] : normalizeCustoms(d.run.cfg.custom);
          if (d.run.replayId != null && !validId(d.run.replayId)) throw new Error('Riferimento alla partita non valido.');
          const initialRelations = L.normalizeInitialRelations(d.run.cfg.initialRelations, cast);
          if (cast.length >= 2) next.run = Object.assign({}, d.run, { cfg: Object.assign({}, d.run.cfg, { cast, custom, initialRelations }) }, typeof PT !== 'undefined' && PT ? { gioco: PT.sano(d.run.gioco) } : {}, { ospite: undefined });
        } catch (e) { warnings.push('La partita salvata contiene dati non validi e non è stata ripresa.'); }
      }
      Object.assign(S, next);
      load.warning = warnings.join(' ');
      return true;
    } catch (e) {
      load.warning = 'Salvataggio non caricato: ' + e.message + ' I dati conservati nel browser non sono stati modificati.';
      return false;
    }
  }

  // preferenze di lettura della diretta, sempre complete e valide
  function readPrefs(r) {
    const d = { density: 'comoda', size: 'normale', order: 'storia', echo: true, place: true, why: true, context: false, faces: true }, o = Object.assign({}, d);
    if (!r || typeof r !== 'object') return o;
    if (['comoda', 'compatta'].includes(r.density)) o.density = r.density;
    if (['normale', 'grande'].includes(r.size)) o.size = r.size;
    if (['storia', 'gravi'].includes(r.order)) o.order = r.order;
    ['echo', 'place', 'why', 'context', 'faces'].forEach((k) => { if (typeof r[k] === 'boolean') o[k] = r[k]; });
    return o;
  }
  function sanitizeSettings(x, base) {
    const st = Object.assign({}, base || S.settings);
    if (!record(x)) return st;
    if (own(THEMES, x.theme)) st.theme = x.theme;
    if (own(L.DIFF, x.difficulty)) st.difficulty = x.difficulty;
    if (typeof x.seed === 'string') st.seed = x.seed.slice(0, 60);
    if (+x.maxDays >= 5 && +x.maxDays <= 40) st.maxDays = Math.round(+x.maxDays);
    if (own(SPEED, x.speed)) st.speed = x.speed;
    if ([1, 2, 3, 4].includes(+x.teamSize)) st.teamSize = +x.teamSize;
    if (x.view === 'grid' || x.view === 'team') st.view = x.view;
    ['teamsAllied', 'teamWin', 'adult', 'hideFuture', 'adaptivePlay', 'reduceMotion', 'followOnly'].forEach((k) => { if (typeof x[k] === 'boolean') st[k] = x[k]; });
    if (['spettatore', 'giocatore', 'regista'].includes(x.ritmo)) st.ritmo = x.ritmo;
    st.read = readPrefs(record(x.read) ? Object.assign({}, st.read, x.read) : st.read);
    return st;
  }
  function sanitizeTribute(t, i) {
    if (!record(t)) return null;
    const attr = {};
    D.attrs.forEach((a) => { const v = Math.round(+((t.attr || {})[a.id])); attr[a.id] = v >= 1 && v <= 10 ? v : 5; });
    const team = Math.max(1, Math.min(99, Math.round(+t.team) || (i || 0) + 1));
    return {
      id: validId(t.id) ? t.id : inputId('c'),
      name: String(t.name || '').slice(0, 40), gender: ['M', 'F', 'N'].includes(t.gender) ? t.gender : 'M', team, color: teamColor(team),
      img: typeof t.img === 'string' && /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(t.img) && t.img.length < 400000 ? t.img : '',
      traits: [...new Set((Array.isArray(t.traits) ? t.traits : []).filter((x) => own(TRAITS, x)))].slice(0, 3), attr,
    };
  }
  function normalizeCast(cast) {
    if (!Array.isArray(cast)) throw new Error('Il cast deve essere un elenco di concorrenti.');
    const used = new Set();
    cast.forEach((t, i) => {
      if (!record(t)) throw new Error('Concorrente ' + (i + 1) + ': dati non validi.');
      if (t.id == null || t.id === '') return;
      if (!validId(t.id)) throw new Error('Concorrente ' + (i + 1) + ': identificativo non valido (massimo 40 caratteri, senza parentesi graffe o nomi riservati).');
      if (used.has(t.id)) throw new Error('Identificativo duplicato nel cast: ' + t.id + '. Ogni concorrente deve averne uno diverso.');
      used.add(t.id);
    });
    return cast.map((t, i) => {
      const out = sanitizeTribute(t, i);
      if (t.id == null || t.id === '') { while (used.has(out.id)) out.id = inputId('c'); used.add(out.id); }
      return out;
    });
  }
  function sanitizeCustom(c) {
    if (!record(c)) return null;
    if (c.raw != null) {
      if (validateCustom(c)) return null;
      const ev = L.parseLine(c.raw, 'custom');
      const advanced = { id: c.id == null || c.id === '' ? inputId('e') : c.id, phase: c.phase == null ? 'tutte' : c.phase, raw: c.raw.trim(), n: ev.n, text: ev.text, dies: [], killer: '' };
      return validId(advanced.id) ? advanced : null;
    }
    const out = { id: c.id == null || c.id === '' ? inputId('e') : c.id,
      phase: c.phase == null ? 'tutte' : c.phase, n: c.n == null ? 1 : +c.n,
      text: typeof c.text === 'string' ? c.text.trim() : c.text,
      dies: c.dies == null ? [] : c.dies, killer: c.killer == null ? '' : c.killer };
    if (!validId(out.id) || validateCustom(out)) return null;
    out.dies = out.dies.slice();
    return out;
  }
  function normalizeCustoms(custom) {
    if (!Array.isArray(custom)) throw new Error('Gli eventi personalizzati devono essere un elenco.');
    const used = new Set();
    // Si riservano prima gli ID presenti, così quelli nuovi non possono sostituirli.
    custom.forEach((c, i) => {
      if (!record(c)) throw new Error('Evento ' + (i + 1) + ': dati non validi.');
      if (c.id == null || c.id === '') return;
      if (!validId(c.id)) throw new Error('Evento ' + (i + 1) + ': identificativo non valido.');
      if (used.has(c.id)) throw new Error('Identificativo duplicato negli eventi: ' + c.id + '.');
      used.add(c.id);
    });
    return custom.map((c, i) => {
      const out = sanitizeCustom(c);
      if (!out) throw new Error('Evento ' + (i + 1) + ': ' + (validateCustom(c) || 'dati non validi.'));
      if (c.id == null || c.id === '') { while (used.has(out.id)) out.id = inputId('e'); used.add(out.id); }
      return out;
    });
  }

  /* ---------------- utilità ---------------- */
  function initials(name) {
    const p = String(name || '?').trim().split(/\s+/).filter(Boolean);
    return ((p[0] || '?')[0] + (p.length > 1 ? p[p.length - 1][0] : (p[0] || '')[1] || '')).toUpperCase();
  }
  // chi non ha una foto ha un volto disegnato, sempre lo stesso: quello che ha anche la sua pedina nel mondo 3D
  function voltoDi(t) { const K = window.LOS_LOOK, F = K && K.fx && K.fx.volti; return F && K.pickFor ? K.pickFor(F, t.gender || 'M', t.id) : null; }
  function avHTML(t, opt) {
    opt = opt || {};
    const volto = t.img ? null : voltoDi(t), sil = !t.img && !volto && ART.assets.sagome && ART.assets.sagome.length ? silIndex(t.id) : -1;
    const ini = '<span class="ini">' + esc(initials(t.name)) + '</span>';
    const inner = t.img ? '<img src="' + esc(t.img) + '" alt="">' : volto ? '<img class="volto" src="' + esc(volto) + '" alt="" decoding="sync">' + ini : sil >= 0 ? '<i class="sil sil-' + sil + '" aria-hidden="true"></i>' + ini : esc(initials(t.name));
    const cls = 'av' + (opt.dead ? ' dead' : '') + (sil >= 0 ? ' has-sil' : volto ? ' has-volto' : '');
    // data-g e data-k: genere e chiave stabile, per scegliere volti e fasce di riserva coerenti (look.js)
    const st = 'style="--c:' + esc(t.color || teamColor(t.team || 1)) + '" data-g="' + esc(t.gender || 'M') + '" data-k="' + esc(t.id) + '"';
    if (opt.btn) return '<button type="button" class="' + cls + '" ' + st + ' data-prof="' + esc(t.id) + '" title="' + esc(t.name) + '" aria-label="Scheda di ' + esc(t.name) + '">' + inner + '</button>';
    return '<span class="' + cls + '" ' + st + ' title="' + esc(t.name) + '">' + inner + '</span>';
  }
  function silIndex(id) { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % ART.assets.sagome.length; }
  // solo i nomi diventano pulsanti: gli altri grassetti (oggetti nel diario, numeri) restano grassetti
  // i nomi diventano pulsanti; la punteggiatura che li segue resta attaccata (un pulsante, da solo, va a capo per conto suo)
  const linkify = (html) => String(html).replace(/<b class="nm" data-id="([^"]*)"([^>]*)>([\s\S]*?)<\/b>([.,;:!?»)…]*)/g, (m, id, att, nome, punto) => { const b = '<button type="button" class="nm" data-prof="' + id + '"' + att + '>' + nome + '</button>'; return punto ? '<span class="nb">' + b + punto + '</span>' : b; });
  let toastTimer;
  // un messaggio breve, con un'azione facoltativa (per esempio «Annulla»)
  function toast(msg, action) {
    const el = $('#toast'); el.textContent = msg; el.classList.toggle('withact', !!action);
    if (action) { const b = document.createElement('button'); b.type = 'button'; b.className = 'tact'; b.textContent = action.label; b.addEventListener('click', () => { el.hidden = true; action.fn(); }); el.appendChild(b); }
    el.hidden = false; if (!AN.reduced) el.animate([{ clipPath: 'inset(-20px 100% -20px 0)', translate: '-18px 0' }, { clipPath: 'inset(-20px -20px -20px 0)', translate: '6px 0', offset: 0.7 }, { clipPath: 'inset(-20px -20px -20px 0)', translate: '0 0' }], { duration: 200, easing: 'cubic-bezier(.2,.9,.25,1)' });
    clearTimeout(toastTimer); toastTimer = setTimeout(() => (el.hidden = true), action ? 6000 : 3400);
  }
  function copyText(text, okMsg) {
    const fallback = () => {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* niente */ }
      ta.remove(); toast(ok ? okMsg : 'Il browser ha bloccato la copia: seleziona il testo e copialo a mano.');
    };
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => toast(okMsg), fallback); else fallback(); }
    catch (e) { fallback(); }
  }
  const nTeams = () => new Set(S.cast.map((t) => t.team)).size;
  const plural = (n, s, p) => n + ' ' + (n === 1 ? s : p);
  // tinta e attributo dell'arena (data-arena; data-theme resta per chiaro/scuro). Segue l'arena della partita aperta, anche nei replay.
  function setHue(id) { const t = THEMES[id]; if (t) { document.documentElement.style.setProperty('--h', t.hue); document.documentElement.dataset.arena = t.id; AN.seal(t.id); } }

  /* ---------------- tema chiaro/scuro ---------------- */
  function applyUi() { if (S.ui) document.documentElement.dataset.theme = S.ui; else delete document.documentElement.dataset.theme; }
  $('#themeBtn').addEventListener('click', () => {
    const cur = S.ui || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'), html = document.documentElement;
    S.ui = cur === 'dark' ? 'light' : 'dark'; save();
    // giorno e notte si danno il cambio con un taglio in diagonale (disegno in 02-effetti.css); dove non si può, cambiano e basta
    if (!document.startViewTransition || AN.reduced || document.hidden || html.classList.contains('cambia-tema')) { applyUi(); return; }
    html.classList.add('cambia-tema'); const lama = document.createElement('i'); lama.className = 'tm-lama'; lama.setAttribute('aria-hidden', 'true');
    if (window.LOS_LOOK) window.LOS_LOOK.sfx.play('cut', { at: 40 });
    const via = () => { lama.remove(); html.classList.remove('cambia-tema'); };
    try { document.startViewTransition(() => { document.body.append(lama); applyUi(); }).finished.then(via, via); } catch (e) { via(); applyUi(); }
  });

  /* ---------------- grafica 3D ---------------- */
  const MONDO3 = window.LOS_MONDO, GRAFICHE = ['piena', 'leggera', 'spenta'];
  const mondoAssente = () => document.documentElement.classList.contains('senza-mondo') && MONDO3.scelta() !== 'spenta';
  function syncMondo() {
    const b = $('#mondoBtn'); if (!MONDO3 || !MONDO3.scegli) { b.hidden = true; return; }
    const g = MONDO3.scelta(), no = mondoAssente();
    b.dataset.v = no ? 'spenta' : g; b.title = 'Grafica 3D: ' + (no ? (MONDO3.lento ? 'spenta, qui andava a scatti' : 'non disponibile su questo dispositivo') : g); b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', String(!no && g !== 'spenta'));
  }
  $('#mondoBtn').addEventListener('click', () => {
    const g = MONDO3.lento ? 'leggera' : GRAFICHE[(GRAFICHE.indexOf(MONDO3.scelta()) + 1) % GRAFICHE.length]; MONDO3.scegli(g); syncMondo();
    toast(mondoAssente() ? 'La grafica 3D non è disponibile su questo dispositivo.' : 'Grafica 3D ' + g + '.');
  });
  ['los:mondo', 'los:grafica'].forEach((n) => document.addEventListener(n, syncMondo)); syncMondo();
  document.addEventListener('los:grafica', (e) => { if (e.detail && e.detail.lento) toast('Il 3D andava a scatti: al suo posto ora ci sono le stampe. Si riaccende dal cubo in alto.'); });

  /* ---------------- navigazione ---------------- */
  const VIEWS = ['home', 'cast', 'arena', 'diretta', 'esito', 'trofei'];
  let curView = '';
  function radioFocus(group) {
    if (!group) return;
    $$('[role="radio"]', group).forEach((b) => { b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1; });
  }
  document.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const b = e.target.closest('[role="radio"], [role="tab"]'); if (!b) return;
    const group = b.closest('[role="radiogroup"], [role="tablist"]'); if (!group) return;
    const options = $$('[role="radio"], [role="tab"]', group).filter((x) => !x.disabled);
    const current = options.indexOf(b); if (current < 0) return;
    const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
    const at = e.key === 'Home' ? 0 : e.key === 'End' ? options.length - 1 : (current + step + options.length) % options.length;
    e.preventDefault(); options[at].click(); options[at].focus();
  });
  function route() {
    let v = (location.hash || '').slice(1);
    if (!VIEWS.includes(v)) v = 'home';
    const changed = v !== curView; curView = v;
    VIEWS.forEach((x) => ($('#v-' + x).hidden = x !== v));
    const order = ['cast', 'arena', 'diretta', 'esito'];
    const reached = { cast: S.cast.length > 1, arena: !!SIM, diretta: !!SIM && S.run && (S.run.seen || 0) >= SIM.phases.length - 1, esito: false };
    document.documentElement.dataset.vista = v;
    segnaDiscesa();
    $$('.passi a').forEach((a) => {
      a.dataset.tab === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
      a.classList.toggle('done', !!reached[a.dataset.tab] && order.indexOf(a.dataset.tab) < order.indexOf(v));
    });
    $('#liveDot').hidden = !SIM;
    if (v !== 'diretta') stopPlay();
    if (v !== 'home') stopHomeLoop();
    if (v === 'home' && ART.assets.logo) { document.documentElement.style.setProperty('--h', 162); delete document.documentElement.dataset.arena; }
    else setHue((v === 'diretta' || v === 'esito') && SIM ? SIM.theme : S.settings.theme);
    ponte('vista', v, { arena: (v === 'diretta' || v === 'esito') && SIM ? SIM.theme : S.settings.theme, vuota: (v === 'diretta' || v === 'esito') && !SIM });
    if (v === 'home') renderHome();
    if (v === 'cast') { renderCast(); if (changed) playEntrance('castenter'); }
    if (v === 'arena') renderArena();
    if (v === 'diretta') renderLive(true);
    if (v === 'esito') renderResults();
    if (v === 'trofei') renderBacheca();
    if (changed) { window.scrollTo({ top: 0, behavior: 'auto' }); $('.dr-testo').scrollTop = 0; const sec = $('#v-' + v); sec.classList.remove('view-enter'); void sec.offsetWidth; sec.classList.add('view-enter'); const title = $('h1, h2', sec) || sec; title.tabIndex = -1; title.focus({ preventScroll: true }); }
  }
  // cambiare sezione è uno stacco: tre lastre in diagonale coprono la pagina nei colori dell'arena di arrivo,
  // il contenuto cambia mentre è coperto, poi le lastre escono dall'altra parte
  const VIEW_LABEL = { home: 'Last One Standing', cast: 'Concorrenti', arena: 'Arena', diretta: 'Diretta', esito: 'Esito', trofei: 'Trofei' };
  let trattieni = false;
  window.addEventListener('hashchange', () => {
    let v = (location.hash || '').slice(1); if (!VIEWS.includes(v)) v = 'home';
    // «indietro» del browser con una scelta aperta: si resta in partita finché non si è scelto
    if (PT && PT.aperto() && curView === 'diretta' && v !== 'diretta') { trattieni = true; location.hash = '#diretta'; return; }
    // tornare indietro prima che la pagina sia cambiata: il viaggio si ferma lì
    if (v === curView) { if (trattieni) { trattieni = false; return; } if (AN.wipe.ferma) AN.wipe.ferma(); route(); return; }
    const t = THEMES[(v === 'diretta' || v === 'esito') && SIM ? SIM.theme : S.settings.theme];
    if (window.LOS_PALCO) window.LOS_PALCO.via(); // un cartellone aperto non segue chi cambia sezione
    AN.wipe(route, { label: VIEW_LABEL[v] || '', hue: v === 'home' ? 162 : t ? t.hue : null, arena: v === 'home' || !t ? null : t.id, arenaName: v === 'home' || !t ? '' : t.name });
  });
  document.addEventListener('click', (e) => {
    const q = e.target.closest('[data-quick]'); if (q) { e.preventDefault(); quickPlay(); return; }
    const p = e.target.closest('[data-prof]'); if (p && SIM) { e.preventDefault(); openProfile(p.dataset.prof); return; }
    const c = e.target.closest('[data-close]'); if (c) c.closest('dialog').close();
  });
  // una finestra è grande quanto lo schermo: «fuori» è solo il mondo che resta a sinistra del taglio, letto dalla forma della lastra
  const fuori = (d, e) => { const p = getComputedStyle(d, '::before').clipPath.match(/^polygon\((-?[\d.]+)px\D.*,\s*(-?[\d.]+)px 100%\)$/); return !!p && e.clientX < +p[1] + (p[2] - p[1]) * e.clientY / window.innerHeight; };
  $$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d && !d.querySelector('.fin-figura') && fuori(d, e)) d.close(); }));

  /* =============== HOME =============== */
  let homeTimer = null, demo = null, demoI = 0, demoPending = false;
  function renderHome() {
    if (typeof studio !== 'undefined' && studio) studio.renderSeasons();
    $('#facts').innerHTML = [[COUNTS.written != null ? COUNTS.written : COUNTS.events, 'eventi scritti a mano, più ' + COUNTS.adultEvents + ' per adulti' + (COUNTS.combined ? ' e ' + COUNTS.combined + ' combinati dai luoghi' : '')], [COUNTS.disasters, 'disastri, più ' + COUNTS.adultDisasters + ' per adulti'], [D.themes.length, 'arene da esplorare'], [D.traits.length + ' · ' + D.attrs.length, 'tratti e caratteristiche che cambiano la storia']]
      .map(([n, l]) => '<div class="fact"><b>' + n + '</b><span>' + l + '</span></div>').join('');
    $('#arenaStrip').innerHTML = D.themes.map(fettaHTML).join('');
    // la voce «Riprendi» c'è solo se una partita c'è
    const r = $('#homeRiprendi'), done = !!SIM && (S.run.seen || 0) >= SIM.phases.length - 1;
    r.hidden = !SIM; r.href = done ? '#esito' : '#diretta';
    if (SIM) { r.querySelector('b').textContent = done ? 'Rivedi l\'esito' : 'Riprendi'; r.querySelector('small').innerHTML = esc(THEMES[SIM.theme].name) + '<span>, ' + SIM.tributes.length + ' concorrenti' + (done ? '' : ', fase ' + ((S.run.phase || 0) + 1) + (S.settings.hideFuture ? '' : ' di ' + SIM.phases.length)) + '</span>'; }
    $$('#menuHome .voce:not([hidden]) > i:first-child').forEach((x, k) => { x.textContent = k + 1; });
    if (!$('#menuHome .voce.scelta:not([hidden])')) scegliVoce(SIM && !done ? r : $('#quickPlay'), true);
    startHomeLoop();
    renderStories();
    $$('#facts .fact b').forEach((b) => { const n = parseInt(b.textContent, 10); if (!isNaN(n) && /^\d+$/.test(b.textContent)) AN.countTo(b, n, { from: 0, dur: 1400 }); });
  }
  // il menu della home: una voce è sempre scelta; cambiarla sposta anche l'inquadratura dell'isola
  function scegliVoce(v, zitta) {
    if (!v || v.classList.contains('scelta')) return;
    $$('#menuHome .voce').forEach((x) => x.classList.toggle('scelta', x === v));
    if (!zitta) { const K = window.LOS_LOOK; if (K && K.sfx) K.sfx.play('move', { userOnly: true }); }
    ponte('menu', v.dataset.posa, zitta);
  }
  $('#menuHome').addEventListener('pointerover', (e) => { const v = e.target.closest('.voce'); if (v && e.pointerType !== 'touch') scegliVoce(v); });
  $('#menuHome').addEventListener('focusin', (e) => scegliVoce(e.target.closest('.voce')));
  $('#menuHome').addEventListener('keydown', (e) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const l = $$('#menuHome .voce:not([hidden])'), i = l.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault(); l[e.key === 'Home' ? 0 : e.key === 'End' ? l.length - 1 : (i + (e.key === 'ArrowUp' ? -1 : 1) + l.length) % l.length].focus();
  });
  $('#homeFesta').addEventListener('click', () => $('#btnFesta').click());
  // in cima alla home comanda il menu: la testata compare quando si scende
  let ultimaY = 0;
  // «scesa»: sotto l'apertura della home. «giu»: si sta leggendo verso il basso, e sul telefono i ritagli in alto si tolgono di mezzo
  function segnaDiscesa() {
    const c = document.documentElement.classList, y = window.scrollY; c.toggle('scesa', curView !== 'home' || y > window.innerHeight * 0.55);
    if (Math.abs(y - ultimaY) > 6 || y < 80) { c.toggle('giu', y > ultimaY && y > 80 && y + window.innerHeight < document.documentElement.scrollHeight - 60); ultimaY = y; }
  }
  window.addEventListener('scroll', segnaDiscesa, { passive: true });
  // telefono sdraiato: nella diretta scorre la colonna del racconto, non la pagina; anche lì la testata si toglie di mezzo
  const sdraiato = matchMedia('(min-width: 640px) and (max-width: 999px) and (max-height: 520px)'); let ultimoT = 0;
  document.addEventListener('scroll', (e) => {
    const s = e.target; if (!sdraiato.matches || !s.matches || !s.matches('.dr-testo, .sbody')) return;
    if (Math.abs(s.scrollTop - ultimoT) > 6 || s.scrollTop < 40) { document.documentElement.classList.toggle('giu', s.scrollTop > ultimoT && s.scrollTop > 40); ultimoT = s.scrollTop; }
  }, { passive: true, capture: true });
  $('#homeGiu').addEventListener('click', (e) => { e.preventDefault(); $('.hm-corpo').scrollIntoView({ behavior: AN.reduced ? 'auto' : 'smooth' }); });
  // le arene: fette di locandina nella home, voci di un menu nella pagina dell'arena
  function fettaHTML(t, i) {
    return '<a class="fetta" href="#arena" data-theme="' + t.id + '" style="--ph:' + t.hue + ';--i:' + i + '"><span class="fetta-img" aria-hidden="true">' + ART.scene(t.id) + '</span><span class="fetta-t"><i>' + (i + 1) + '</i><b>' + esc(t.name.split(' — ')[0]) + '</b><small>' + esc(t.tag) + '</small></span></a>';
  }
  function arenaVoceHTML(t, i) {
    const on = S.settings.theme === t.id;
    return '<button type="button" class="ar-voce' + (t.name.split(' — ')[0].length > 17 ? ' lunga' : '') + '" role="radio" aria-checked="' + on + '" data-theme="' + t.id + '" style="--ph:' + t.hue + ';--i:' + i + '"><i>' + (i + 1) + '</i><b>' + esc(t.name.split(' — ')[0]) + '</b>' + (t.soft ? '<em>senza morti</em>' : '') + '</button>';
  }
  $('#arenaStrip').addEventListener('click', (e) => { const a = e.target.closest('[data-theme]'); if (a) { S.settings.theme = a.dataset.theme; save(); } });
  function startHomeLoop() {
    stopHomeLoop();
    if (!demo) {
      // la partita dimostrativa si calcola fuori dal filo principale, dove intanto gira l'apertura
      if (demoPending) return;
      demoPending = true;
      const arriva = (r) => { demoPending = false; demo = r || null; if (demo && curView === 'home') { startHomeLoop(); renderStories(); } };
      (window.requestIdleCallback || ((f) => setTimeout(f, 120)))(() => {
        const cfg = { cast: L.randomCast(24, 'vetrina', 2), theme: S.settings.theme, seed: 'vetrina', difficulty: 'alta', teamsAllied: true };
        Promise.resolve().then(() => (RUNNER ? RUNNER.simulate(cfg) : L.simulate(cfg))).then(arriva, () => arriva(null));
      }, { timeout: 700 });
      return;
    }
    const evs = []; demo.phases.forEach((p) => p.events.forEach((e) => evs.push({ e, p })));
    const total = demo.tributes.length;
    const draw = () => {
      if (demoI >= evs.length) demoI = 0;
      const { e, p } = evs[demoI];
      const deadSoFar = new Set();
      for (let k = 0; k <= demoI; k++) evs[k].e.deaths.forEach((id) => deadSoFar.add(id));
      $('#hbAlive').textContent = total - deadSoFar.size;
      $('#hbDay').textContent = (KIND[p.kind] === 'Apertura' ? 'Apertura' : 'Giorno ' + p.day);
      $('#hbTally').innerHTML = '<i class="d"></i>'.repeat(deadSoFar.size) + '<i></i>'.repeat(total - deadSoFar.size);
      $('#hbLine').innerHTML = e.html.replace(/<b class="nm"[^>]*>/g, '<b>');
      ponte('lumi', total - deadSoFar.size, total);
      demoI++;
    };
    draw();
    if (!AN.reduced) homeTimer = setInterval(draw, 2300);
  }
  function stopHomeLoop() { if (homeTimer) { clearInterval(homeTimer); homeTimer = null; } }
  function quickPlay() {
    const themes = D.themes.map((t) => t.id);
    const theme = themes[Math.floor(Math.random() * themes.length)];
    const cast = L.randomCast(24, Math.random().toString(36), 2).map(sanitizeTribute);
    runSim({ cast, theme, difficulty: 'normale', seed: newSeed(), maxDays: 20, teamsAllied: true, teamWin: false, custom: S.custom.slice(), adult: !!S.settings.adult });
    toast('Partita lampo: ' + THEMES[theme].name + ' con 24 concorrenti casuali. Il tuo cast non è stato toccato.');
  }
  $('#quickPlay').addEventListener('click', quickPlay);

  /* =============== CONCORRENTI =============== */
  const ATTR_SHORT = { for: 'FOR', agi: 'AGI', int: 'INT', car: 'CAR', fort: 'FRT', res: 'RES', furt: 'FUR', cor: 'COR', emp: 'EMP', sop: 'SOP' };
  // il punto forte e il punto debole, in parole
  function profileLine(t) {
    const a = D.attrs.map((x) => [x, t.attr[x.id] != null ? t.attr[x.id] : 5]);
    const hi = a.slice().sort((x, y) => y[1] - x[1])[0], lo = a.slice().sort((x, y) => x[1] - y[1])[0];
    const avg = a.reduce((s2, x) => s2 + x[1], 0) / a.length;
    if (hi[1] - lo[1] <= 2) return { txt: '<span class="pl-eq">Equilibrat' + G3(t.gender, 'o', 'a', 'ə') + ' in tutto</span>', avg };
    return { txt: '<span class="pl-hi">Forte in <b>' + esc(hi[0].name) + '</b></span>' + (lo[1] <= 4 ? '<span class="pl-lo">Debole in <b>' + esc(lo[0].name) + '</b></span>' : ''), avg };
  }
  const generi = (t) => '<div class="gsel" role="group" aria-label="Genere" style="--gi:' + ({ M: 0, F: 1, N: 2 }[t.gender] || 0) + '">' + ['M', 'F', 'N'].map((g) => '<button type="button" data-act="g" data-v="' + g + '" aria-pressed="' + (t.gender === g) + '">' + G3(g, 'Lui', 'Lei', 'Neutro') + '</button>').join('') + '</div>';
  const FRECCIA = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (d < 0 ? 'M15.5 5 8.5 12l7 7' : 'M8.5 5 15.5 12l-7 7') + '"/></svg>';
  // una carta del cast: il volto intero, senza niente sopra; sotto, il nome da riscrivere e il menu
  function tileHTML(t, i, showOrder) {
    const on = t.id === castSel, chi = esc(t.name || 'questo concorrente');
    return '<article class="tile' + (on ? ' scelta' : '') + '" data-id="' + esc(t.id) + '" style="--ti:' + Math.min(i, 30) + ';--c:' + esc(t.color || teamColor(t.team)) + '">' +
      '<button class="avbtn tvolto" type="button" data-act="sel" aria-pressed="' + on + '" aria-label="Metti sotto i riflettori ' + chi + '">' + avHTML(t) + '</button>' +
      '<span class="tsq" title="Squadra ' + t.team + '"><span class="sr-only">Squadra </span>' + t.team + '</span>' +
      '<div class="tbase">' +
        '<button class="grip" type="button" aria-label="Trascina per riordinare" title="Trascina per riordinare">' + GRIP + '</button>' +
        '<input class="tname" type="text" id="name-' + esc(t.id) + '" data-f="name" value="' + esc(t.name) + '" placeholder="Nome" aria-label="Nome" maxlength="40" autocomplete="off" spellcheck="false">' +
        '<button class="tmenu" type="button" data-act="menu" aria-haspopup="menu" aria-expanded="false" aria-label="Azioni per ' + chi + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg></button>' +
      '</div>' +
      '<div class="tpop" role="menu" hidden>' +
        '<button type="button" role="menuitem" data-act="edit">Modifica</button><button type="button" role="menuitem" data-act="photo">' + (t.img ? 'Cambia foto' : 'Scegli una foto') + '</button>' +
        (showOrder ? '<button type="button" role="menuitem" data-act="up"' + (i === 0 ? ' disabled' : '') + '>Sposta prima</button><button type="button" role="menuitem" data-act="down"' + (i === S.cast.length - 1 ? ' disabled' : '') + '>Sposta dopo</button>' : '') +
        '<button type="button" role="menuitem" data-act="dup">Duplica</button>' +
        '<button type="button" role="menuitem" data-act="rand">Caratteristiche casuali</button>' +
        '<button type="button" role="menuitem" data-act="del" class="danger">Elimina</button>' +
      '</div>' +
    '</article>';
  }
  /* chi è sotto i riflettori: nel mondo 3D c'è la sua carta grande, qui la sua scheda */
  let castSel = null;
  function schedaHTML(t) {
    const i = S.cast.indexOf(t), pf = profileLine(t), v = (a) => (t.attr[a.id] != null ? t.attr[a.id] : 5);
    return '<div class="sch" data-scheda="' + esc(t.id) + '" style="--c:' + esc(t.color || teamColor(t.team)) + '">' +
      '<div class="sch-foto" aria-hidden="true">' + avHTML(t) + '</div>' +
      '<div class="sch-capo"><span class="sch-n"><b>' + (i + 1) + '</b><i>di ' + S.cast.length + '</i></span><span class="teamchip"><i></i>Squadra ' + t.team + '</span></div>' +
      '<input class="tname sch-nome" type="text" data-f="name" value="' + esc(t.name) + '" placeholder="Nome" aria-label="Nome di chi è sotto i riflettori" maxlength="40" autocomplete="off" spellcheck="false" style="--n:' + Math.max(5, t.name.length) + '">' +
      '<div class="sch-corpo">' + generi(t) + '<p class="sch-pf tpl">' + pf.txt + '</p>' +
        '<div class="sch-attr" role="img" aria-label="Caratteristiche: ' + esc(D.attrs.map((a) => a.name + ' ' + v(a)).join(', ')) + '">' + D.attrs.map((a) => '<span class="' + (v(a) >= 8 ? 'hi' : v(a) <= 3 ? 'lo' : 'me') + '" style="--v:' + v(a) + '" title="' + esc(a.name) + ' ' + v(a) + '"><em>' + ATTR_SHORT[a.id] + '</em><i></i><b>' + v(a) + '</b></span>').join('') + '</div>' +
        '<div class="chips">' + t.traits.map((id) => '<span class="chip" title="' + esc(TRAITS[id].desc) + '">' + esc(TRAITS[id].name) + '</span>').join('') + (t.traits.length < 3 ? '<button type="button" class="chip addtrait" data-act="edit">+ ' + (t.traits.length ? 'tratto' : 'Aggiungi un tratto') + '</button>' : '') + '</div>' +
        '<div class="sch-azioni"><button class="btn primary" type="button" data-act="edit">Modifica</button><button class="btn" type="button" data-act="photo">Foto</button><button class="btn" type="button" data-act="rand">A caso</button>' +
          '<span class="sch-giro"><button type="button" data-giro="-1" aria-label="Concorrente precedente">' + FRECCIA(-1) + '</button><button type="button" data-giro="1" aria-label="Concorrente successivo">' + FRECCIA(1) + '</button></span></div>' +
      '</div></div>';
  }
  function renderScheda() { const t = S.cast.find((x) => x.id === castSel), box = $('#castScheda'); box.hidden = !t; if (t) patchHTML(box, schedaHTML(t)); else box.innerHTML = ''; }
  // la scelta resta valida anche quando il cast cambia; dopo un'eliminazione passa a chi viene dopo
  function tieniScelta(posto) { if (!S.cast.some((t) => t.id === castSel)) castSel = S.cast.length ? S.cast[Math.min(posto || 0, S.cast.length - 1)].id : null; }
  function scegliConc(id) {
    if (id === castSel || !S.cast.some((t) => t.id === id)) return;
    const era = castSel; castSel = id;
    [era, id].forEach((x) => { const el = x && $('#castList .tile[data-id="' + CSS.escape(x) + '"]'); if (el) { el.classList.toggle('scelta', x === id); $('.tvolto', el).setAttribute('aria-pressed', String(x === id)); } });
    renderScheda(); const box = $('#castScheda'); box.classList.remove('cambia'); void box.offsetWidth; box.classList.add('cambia');
    ponte('scelto', id);
  }
  // aggiorna il DOM sul posto: le schede già presenti restano gli stessi nodi
  // (niente foto ricaricate, niente animazioni ripartite), cambiano solo i pezzi diversi
  function morph(a, b) {
    if (a.isEqualNode(b)) return;
    for (const at of [...a.attributes]) if (!b.hasAttribute(at.name)) a.removeAttribute(at.name);
    for (const at of [...b.attributes]) if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value);
    if (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') { if (a !== document.activeElement && a.value !== b.value) a.value = b.value; return; }
    morphKids(a, b);
  }
  function morphKids(a, b) {
    const ac = [...a.childNodes], bc = [...b.childNodes];
    const keyed = bc.some((n) => n.nodeType === 1 && n.dataset.id);
    if (keyed) {
      const old = new Map(); ac.forEach((n) => { if (n.nodeType === 1 && n.dataset && n.dataset.id) old.set(n.dataset.id, n); });
      const next = bc.map((n) => { const o = n.nodeType === 1 && n.dataset.id && old.get(n.dataset.id); if (o) { old.delete(n.dataset.id); morph(o, n); return o; } return n; });
      // sposta solo i nodi fuori posto, così chi resta fermo non viene staccato
      ac.forEach((n) => { if (!next.includes(n)) n.remove(); });
      next.forEach((n, k) => { if (a.childNodes[k] !== n) a.insertBefore(n, a.childNodes[k] || null); });
      return;
    }
    if (ac.length !== bc.length || ac.some((n, k) => n.nodeType !== bc[k].nodeType || n.nodeName !== bc[k].nodeName || (n.nodeType === 1 && n.className !== bc[k].className && !n.classList.contains('tile')))) { a.replaceChildren(...bc); return; }
    ac.forEach((n, k) => { if (n.nodeType === 1) morph(n, bc[k]); else if (n.data !== bc[k].data) n.data = bc[k].data; });
  }
  function patchHTML(el, html) {
    const tmp = document.createElement(el.tagName); tmp.innerHTML = html; morphKids(el, tmp);
  }
  // animazioni della griglia: chi si sposta scivola, chi arriva si stampa (.fresh), chi esce viene strappato via (.via)
  function castRects() { const m = new Map(); $$('#castList .tile').forEach((el) => m.set(el.dataset.id, el.getBoundingClientRect())); return m; }
  function castFlip(before, fresh) {
    if (AN.reduced || !before) return;
    $$('#castList .tile').forEach((el) => {
      const a = before.get(el.dataset.id), b = el.getBoundingClientRect();
      if (a) {
        const dx = a.left - b.left, dy = a.top - b.top;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) el.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
      } else if (!fresh || fresh.has(el.dataset.id)) { el.classList.add('fresh'); setTimeout(() => el.classList.remove('fresh'), 1400); }
    });
  }
  function rerender(fresh) { const before = castRects(); renderCast(); castFlip(before, fresh); }
  // l'ingresso delle schede si vede una volta sola: poi la classe sparisce,
  // così le schede ridisegnate più tardi non rifanno l'animazione
  let entranceTimer = null;
  function playEntrance(cls) {
    const cl = $('#castList'); clearTimeout(entranceTimer);
    cl.classList.remove('castenter', 'castdeal');
    if (AN.reduced) return;
    void cl.offsetWidth; cl.classList.add(cls);
    entranceTimer = setTimeout(() => cl.classList.remove(cls), 1400 + Math.min(S.cast.length, 30) * 35);
  }
  function castLeave(id, done) {
    const el = $('#castList .tile[data-id="' + CSS.escape(id) + '"]');
    if (!el || AN.reduced) return done();
    el.style.pointerEvents = 'none'; el.classList.add('via');
    setTimeout(done, 210);
  }
  function renderCast() {
    if (typeof studio !== 'undefined' && studio) studio.renderRelations();
    $$('#viewSeg button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === S.settings.view));
    $('#teamSize').value = String(S.settings.teamSize || 2);
    const add = '<button class="addtile" type="button" id="addOne"><span class="plus" aria-hidden="true">+</span><span>Aggiungi concorrente</span></button>';
    closeMenus(); tieniScelta();
    if (!S.cast.length) {
      $('#castOverview').hidden = true;
      $('#castList').innerHTML = '<div class="castempty card"><div class="ce-art" aria-hidden="true">' + (ART.assets.sagome || []).slice(0, 3).map((u, k) => '<i class="sil sil-' + k + '"></i>').join('') + '</div><h2>Ancora nessun concorrente</h2><p>Genera un cast casuale, incolla un elenco di nomi oppure aggiungili uno alla volta.</p>' +
        '<div class="row center"><button class="btn primary lg" type="button" data-empty="gen">Genera ' + $('#presetSize').value + ' concorrenti</button><button class="btn lg" type="button" data-empty="bulk">Incolla un elenco</button><button class="btn lg" type="button" data-empty="add">Aggiungi a mano</button></div></div>';
      updateCounts(); renderScheda(); ponte('cast', S.cast, null); return;
    }
    if (S.settings.view === 'team') {
      const teams = {};
      S.cast.forEach((t, i) => (teams[t.team] = teams[t.team] || []).push([t, i]));
      patchHTML($('#castList'), '<div class="teamwrap">' + Object.keys(teams).sort((a, b) => a - b).map((k) => {
        const ms = teams[k].map((x) => x[0]);
        const avg = ms.reduce((s2, t) => s2 + D.attrs.reduce((q, a) => q + (t.attr[a.id] || 5), 0) / D.attrs.length, 0) / ms.length;
        return '<section class="teamblock card" style="--c:' + teamColor(+k) + '"><h3><i></i><b>Squadra ' + k + '</b><span class="tbfaces" aria-hidden="true">' + ms.map((t) => avHTML(t)).join('') + '</span><span class="tbcount"><em class="fcount">' + plural(ms.length, 'concorrente', 'concorrenti') + '</em><em class="fcount">Media <b>' + avg.toFixed(1).replace('.', ',') + '</b></em></span>' +
          '<button type="button" class="teamadd" data-team="' + k + '" aria-label="Aggiungi un concorrente alla squadra ' + k + '">+</button></h3><div class="castgrid">' + teams[k].map(([t, i]) => tileHTML(t, i, false)).join('') + '</div></section>';
      }).join('') + '</div><div class="castgrid" style="margin-top:14px">' + add + '</div>');
    } else {
      patchHTML($('#castList'), '<div class="castgrid">' + S.cast.map((t, i) => tileHTML(t, i, true)).join('') + add + '</div>');
    }
    updateCounts(); renderOverview(); applySearch(); renderScheda(); ponte('cast', S.cast, castSel);
  }
  let castQuery = '';
  // la panoramica del cast: numeri, generi, squadre, tratti, ricerca
  function renderOverview() {
    const n = S.cast.length, el = $('#castOverview'); el.hidden = !n; if (!n) return;
    const g = { M: 0, F: 0, N: 0 }; S.cast.forEach((t) => g[t.gender]++);
    const photos = S.cast.filter((t) => t.img).length;
    const tc = {}; S.cast.forEach((t) => t.traits.forEach((x) => (tc[x] = (tc[x] || 0) + 1)));
    const topT = Object.entries(tc).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const teams = [...new Set(S.cast.map((t) => t.team))].sort((a, b) => a - b);
    const avg = S.cast.reduce((s2, t) => s2 + D.attrs.reduce((q, a) => q + (t.attr[a.id] || 5), 0) / D.attrs.length, 0) / n;
    const had = !!$('#ovSearch');
    if (!had) el.innerHTML = '<label class="ovsearch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input type="search" id="ovSearch" placeholder="Cerca per nome, tratto o squadra" aria-label="Cerca tra i concorrenti" autocomplete="off"></label><div class="ovstats" id="ovStats"></div>';
    const stat = (v, l, extra) => '<div class="ovs"><b>' + v + '</b><span>' + l + '</span>' + (extra || '') + '</div>';
    $('#ovStats').innerHTML =
      '<div class="ovnums">' +
        stat(n, n === 1 ? 'Concorrente' : 'Concorrenti') +
        stat(teams.length, teams.length === 1 ? 'Squadra' : 'Squadre', '<span class="ovteams" aria-hidden="true">' + teams.slice(0, 16).map((k) => '<i style="--c:' + teamColor(k) + '"></i>').join('') + '</span>') +
        stat(g.M, 'Lui') + stat(g.F, 'Lei') + (g.N ? stat(g.N, g.N === 1 ? 'Neutro' : 'Neutri') : '') +
        stat(avg.toFixed(1).replace('.', ','), 'Media') +
        (photos ? stat(photos, 'Con foto') : '') +
      '</div>' +
      '<div class="ovtr">' + (topT.length ? '<span>Tratti più diffusi</span>' + topT.map(([x, c]) => '<span class="ovchip">' + esc(TRAITS[x].name) + '<i>' + c + '</i></span>').join('') : '<span>Nessun tratto assegnato: aprite <b>Modifica</b> per dare un carattere ai concorrenti.</span>') + '</div>';
  }
  function applySearch() {
    const q = castQuery.trim().toLowerCase();
    let shown = 0;
    $$('#castList .tile').forEach((el) => {
      const t = S.cast.find((x) => x.id === el.dataset.id); if (!t) return;
      const hay = (t.name + ' squadra ' + t.team + ' ' + t.traits.map((x) => TRAITS[x].name).join(' ')).toLowerCase();
      const ok = !q || hay.includes(q); el.classList.toggle('nomatch', !ok); if (ok) shown++;
    });
    $$('#castList .teamblock').forEach((b) => b.classList.toggle('nomatch', !!q && !b.querySelector('.tile:not(.nomatch)')));
    let nr = $('#castNoRes');
    if (q && !shown) { if (!nr) { nr = document.createElement('p'); nr.id = 'castNoRes'; nr.className = 'help noresult'; $('#castList').prepend(nr); } nr.textContent = 'Nessun concorrente corrisponde a «' + castQuery.trim() + '».'; }
    else if (nr) nr.remove();
  }
  $('#castOverview').addEventListener('input', (e) => { if (e.target.id === 'ovSearch') { castQuery = e.target.value; applySearch(); } });
  let lastCount = null;
  function updateCounts() {
    const n = S.cast.length;
    $('#tabCount').textContent = n || '';
    $('#castSummary').innerHTML = '<b id="dockN">' + n + '</b> ' + (n === 1 ? 'concorrente' : 'concorrenti') + ' · ' + plural(nTeams(), 'squadra', 'squadre');
    if (lastCount != null && lastCount !== n && curView === 'cast') { AN.countTo($('#dockN'), n, { from: lastCount, dur: 500 }); const d = $('#v-cast .molo-in'); if (d && !AN.reduced) d.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.015)' }, { transform: 'scale(1)' }], { duration: 300 }); }
    lastCount = n;
    const names = S.cast.map((t) => t.name.trim().toLowerCase()).filter(Boolean);
    const dup = names.filter((x, i) => names.indexOf(x) !== i);
    const empty = S.cast.filter((t) => !t.name.trim()).length;
    const msgs = [];
    if (n < 2) msgs.push('Servono almeno 2 concorrenti per giocare.');
    if (dup.length) msgs.push('Ci sono nomi ripetuti: ' + [...new Set(dup)].slice(0, 3).join(', ') + '. Nella diretta sarà difficile distinguerli.');
    if (empty) msgs.push(plural(empty, 'concorrente non ha', 'concorrenti non hanno') + ' un nome: verrà usato un nome provvisorio.');
    $('#castNotice').hidden = !msgs.length; $('#castNotice').textContent = msgs.join(' ');
  }
  const findT = (el) => { const c = el.closest('.tile, [data-scheda]'); return c ? S.cast.find((t) => t.id === (c.dataset.scheda || c.dataset.id)) : null; };
  function refreshTile(id) {
    const i = S.cast.findIndex((t) => t.id === id);
    const el = $('.tile[data-id="' + CSS.escape(id) + '"]');
    if (i < 0 || !el) return renderCast();
    const tmp = document.createElement('div'); tmp.innerHTML = tileHTML(S.cast[i], i, S.settings.view !== 'team');
    morph(el, tmp.firstChild);
    renderOverview(); applySearch(); if (id === castSel) renderScheda(); ponte('cast', S.cast, castSel);
  }
  function newName(g) { const used = new Set(S.cast.map((t) => t.name)); return D.names[g].find((x) => !used.has(x)) || 'Concorrente ' + (S.cast.length + 1); }
  let apriT = 0; // la scheda del concorrente nuovo si apre dopo che la sua carta si è stampata
  function addTribute(open, team) {
    const g = S.cast.length % 2 ? 'M' : 'F';
    const ts = +S.settings.teamSize || 1;
    const t = sanitizeTribute({ name: newName(g), gender: g, team: team || Math.floor(S.cast.length / ts) + 1, traits: [], attr: {} });
    D.attrs.forEach((a) => (t.attr[a.id] = 3 + Math.floor(Math.random() * 6)));
    if (team) { const last = S.cast.map((x) => x.team).lastIndexOf(team); S.cast.splice(last + 1, 0, t); } else S.cast.push(t);
    castSel = t.id; rerender(new Set([t.id]));
    save();
    const el = $('.tile[data-id="' + CSS.escape(t.id) + '"]'); if (el) el.scrollIntoView({ block: 'nearest', behavior: AN.reduced ? 'auto' : 'smooth' });
    clearTimeout(apriT);
    if (open) apriT = setTimeout(() => { if (!$('#v-cast').hidden && S.cast.includes(t)) openEditor(t.id); }, AN.reduced ? 0 : 380);
    else { const inp = $('#name-' + CSS.escape(t.id)); if (inp) { inp.focus({ preventScroll: true }); inp.select(); } }
  }
  // menu delle azioni di ogni scheda
  function closeMenus(except) { $$('#castList .tpop:not([hidden])').forEach((m) => { if (m !== except) { m.hidden = true; const b = m.parentElement.querySelector('.tmenu'); if (b) b.setAttribute('aria-expanded', 'false'); m.parentElement.classList.remove('menuopen'); } }); }
  document.addEventListener('click', (e) => { if (!e.target.closest('.tpop') && !e.target.closest('.tmenu')) closeMenus(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const open = $('#castList .tpop:not([hidden])'); if (open) { closeMenus(); const b = open.parentElement.querySelector('.tmenu'); if (b) b.focus(); } } });
  let undoCast = null;
  $('#btnAdd').addEventListener('click', () => addTribute(true));
  const castClick = (e) => {
    const em = e.target.closest('[data-empty]');
    if (em) { if (em.dataset.empty === 'gen') $('#btnRandom').click(); else if (em.dataset.empty === 'bulk') $('#btnBulk').click(); else addTribute(true); return; }
    if (e.target.closest('#addOne')) return addTribute(false);
    const ta = e.target.closest('.teamadd'); if (ta) return addTribute(false, +ta.dataset.team);
    const giro = e.target.closest('[data-giro]');
    if (giro) { const k = S.cast.findIndex((t) => t.id === castSel); if (k >= 0) scegliConc(S.cast[(k + (+giro.dataset.giro) + S.cast.length) % S.cast.length].id); return; }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const t = findT(b); if (!t) return;
    const i = S.cast.indexOf(t);
    const tile = b.closest('.tile');
    switch (b.dataset.act) {
      case 'sel': return scegliConc(t.id);
      case 'edit': case 'photo': {
        if (b.closest('.tpop')) { closeMenus(); const m = tile.querySelector('.tmenu'); if (m) m.focus(); } // il fuoco tornerà sul menu, non su una voce nascosta
        return b.dataset.act === 'edit' ? openEditor(t.id) : openPhoto(t.id);
      }
      case 'menu': {
        const m = tile.querySelector('.tpop'); const open = m.hidden;
        closeMenus(m); m.hidden = !open; b.setAttribute('aria-expanded', String(open)); tile.classList.toggle('menuopen', open);
        if (open) { const f = m.querySelector('button:not([disabled])'); if (f) f.focus(); if (!AN.reduced) m.animate([{ opacity: 0, transform: 'translateY(6px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 160, easing: 'ease-out' }); }
        return;
      }
      case 'g': {
        // il genere cambia sul posto: l'indicatore scivola
        t.gender = b.dataset.v; const gs = b.closest('.gsel');
        gs.style.setProperty('--gi', { M: 0, F: 1, N: 2 }[t.gender]);
        $$('button', gs).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        refreshTile(t.id); break;
      }
      case 'up': if (i > 0) { [S.cast[i - 1], S.cast[i]] = [S.cast[i], S.cast[i - 1]]; rerender(); $('.tile[data-id="' + CSS.escape(t.id) + '"] .tmenu')?.focus(); } break;
      case 'down': if (i < S.cast.length - 1) { [S.cast[i + 1], S.cast[i]] = [S.cast[i], S.cast[i + 1]]; rerender(); $('.tile[data-id="' + CSS.escape(t.id) + '"] .tmenu')?.focus(); } break;
      case 'dup': {
        const c = sanitizeTribute(JSON.parse(JSON.stringify(Object.assign({}, t, { id: undefined, name: (t.name + ' bis').slice(0, 40) }))));
        S.cast.splice(i + 1, 0, c); castSel = c.id; rerender(new Set([c.id])); toast(t.name + ' duplicat' + G3(t.gender, 'o', 'a', 'ə') + '.');
        break;
      }
      case 'rand': {
        D.attrs.forEach((a) => (t.attr[a.id] = 1 + Math.floor(Math.random() * 10)));
        refreshTile(t.id);
        const nt = $('.tile[data-id="' + CSS.escape(t.id) + '"]'); if (nt && !AN.reduced) { nt.classList.add('rolled'); setTimeout(() => nt.classList.remove('rolled'), 900); }
        break;
      }
      case 'del': {
        undoCast = { t, i }; closeMenus();
        castLeave(t.id, () => { S.cast = S.cast.filter((x) => x !== t); tieniScelta(i); rerender(); save(); });
        toast(t.name + ' eliminat' + G3(t.gender, 'o', 'a', 'ə') + '.', { label: 'Annulla', fn: () => { if (!undoCast) return; S.cast.splice(Math.min(undoCast.i, S.cast.length), 0, undoCast.t); const id = undoCast.t.id; undoCast = null; rerender(new Set([id])); save(); } });
        return;
      }
      default: return;
    }
    save();
  };
  const castInput = (e) => {
    if (e.target.dataset.f !== 'name') return;
    const t = findT(e.target); if (!t) return;
    t.name = e.target.value.slice(0, 40);
    // lo stesso nome sta sulla carta e sulla scheda: si riscrive in tutti e due i posti
    const posti = [$('#castList .tile[data-id="' + CSS.escape(t.id) + '"]'), $('#castScheda [data-scheda="' + CSS.escape(t.id) + '"]')].filter(Boolean);
    posti.forEach((p) => {
      const inp = $('[data-f="name"]', p), av = $('.av', p); if (inp !== e.target) inp.value = t.name; if (inp.classList.contains('sch-nome')) inp.style.setProperty('--n', Math.max(5, t.name.length));
      if (av && !t.img) { const ini = av.querySelector('.ini'); if (ini) ini.textContent = initials(t.name); else av.textContent = initials(t.name); }
    });
    save();
  };
  ['#castList', '#castScheda'].forEach((q) => {
    $(q).addEventListener('click', castClick); $(q).addEventListener('input', castInput);
    $(q).addEventListener('change', (e) => { if (e.target.dataset.f === 'name') { updateCounts(); renderOverview(); ponte('cast', S.cast, castSel); } });
    // scrivere un nome mette quella persona sotto i riflettori
    $(q).addEventListener('focusin', (e) => { if (e.target.dataset.f === 'name') { const t = findT(e.target); if (t) scegliConc(t.id); } });
  });
  // trascinamento
  let dragId = null;
  $('#castList').addEventListener('pointerdown', (e) => { const g = e.target.closest('.grip'); if (g) g.closest('.tile').draggable = true; });
  $('#castList').addEventListener('dragstart', (e) => {
    const c = e.target.closest('.tile'); if (!c) return;
    dragId = c.dataset.id; c.classList.add('dragging');
    try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragId); } catch (err) { /* niente */ }
  });
  $('#castList').addEventListener('dragover', (e) => {
    const c = e.target.closest('.tile'); if (!c || !dragId) return;
    e.preventDefault();
    $$('.tile.over').forEach((x) => x !== c && x.classList.remove('over'));
    if (c.dataset.id !== dragId) c.classList.add('over');
  });
  $('#castList').addEventListener('drop', (e) => {
    const c = e.target.closest('.tile'); if (!c || !dragId) return;
    e.preventDefault();
    const from = S.cast.findIndex((t) => t.id === dragId);
    const target = S.cast.find((t) => t.id === c.dataset.id);
    const [m] = S.cast.splice(from, 1);
    let to = S.cast.indexOf(target);
    const rect = c.getBoundingClientRect();
    if (e.clientX > rect.left + rect.width / 2) to += 1;
    if (S.settings.view === 'team' && target) { m.team = target.team; m.color = teamColor(m.team); }
    S.cast.splice(to, 0, m);
    rerender(); save();
  });
  $('#castList').addEventListener('dragend', () => { dragId = null; $$('.tile').forEach((c) => { c.draggable = false; c.classList.remove('dragging', 'over'); }); });
  /* ---------- foto: ricerca sul web (Wikipedia, Openverse, Wikimedia Commons), file, incolla, trascina ---------- */
  const PH = window.LOS_PHOTO;
  let photoSrc0 = 'anime'; try { photoSrc0 = localStorage.getItem('los-photo-src') || 'anime'; } catch (e) { /* niente */ }
  const photo = { src: photoSrc0, q: '', items: [], next: null, ctl: null, cache: new Map(), timer: 0, web: 'local' };
  // le fonti disponibili: «Web» solo se il sito ha la sua funzione di ricerca attiva
  const photoSources = () => Object.keys(PH.SOURCES).filter((k) => !PH.SOURCES[k].server || photo.web !== 'local');
  const WEB_OFF = { nokey: 'La ricerca sul web è installata ma manca la chiave: su Vercel aggiungi la variabile BRAVE_API_KEY (Settings → Environment Variables, ambiente Production) e poi rifai il deploy.', missing: 'La funzione di ricerca sul web non risponde su questo sito (/api/immagini). Controlla su Vercel che l’ultimo deploy sia riuscito e includa la cartella api.', limit: 'Il credito mensile della ricerca sul web è finito o le richieste sono troppe: riprova più tardi o usa le altre fonti.', error: 'La ricerca sul web non risponde in questo momento. Riprova tra poco o usa le altre fonti.' };
  function setPhotoSrc(k) {
    photo.src = photoSources().includes(k) ? k : 'anime';
    try { localStorage.setItem('los-photo-src', photo.src); } catch (e) { /* niente */ }
  }
  const photoT = () => S.cast.find((x) => x.id === photoTarget);
  function setPhoto(t, data) {
    t.img = data; save();
    if ($('#editDlg').open && editId === t.id) renderEditor();
    refreshTile(t.id);
    const nt = $('.tile[data-id="' + CSS.escape(t.id) + '"] .avbtn'); if (nt && !AN.reduced) nt.animate([{ transform: 'scale(.6) rotate(-12deg)' }, { transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.3,1.3)' });
  }
  function photoDone(t, how) { if ($('#photoDlg').open) $('#photoDlg').close(); toast('Foto ' + how + ' per ' + (t.name || 'il concorrente') + '.'); }
  function applyPhotoFile(f) {
    const t = photoT(); if (!f || !t) return;
    if (!/^image\//.test(f.type)) return toast('Il file scelto non è un\'immagine.');
    const rd = new FileReader();
    rd.onload = () => PH.loadImage(rd.result).then((img) => { setPhoto(t, PH.crop(img, 320)); photoDone(t, 'caricata'); }, () => toast('Non riesco a leggere questa immagine.'));
    rd.readAsDataURL(f);
  }
  async function applyPhotoSrc(src, el, alts) {
    const t = photoT(); if (!t) return;
    if (el) { el.classList.add('loading'); el.setAttribute('aria-busy', 'true'); }
    $('#phMsg').textContent = 'Scarico la foto…';
    try { setPhoto(t, await PH.toDataURL(src, 320, alts)); photoDone(t, 'applicata'); }
    catch (e) { $('#phMsg').textContent = 'Questa immagine non si lascia scaricare: scegline un’altra.'; if (el) el.classList.add('failed'); }
    finally { if (el) { el.classList.remove('loading'); el.removeAttribute('aria-busy'); } }
  }
  function renderPhotoHead() {
    const t = photoT(); if (!t) return;
    $('#h-photo').innerHTML = '<span>Foto di</span> <span>' + esc(t.name || 'questo concorrente') + '</span>';
    $('#phHead').innerHTML = avHTML(t) + '<div class="ph-did"><b>' + esc(t.name || 'Senza nome') + '</b><span class="help">' + (t.img ? 'Scegli una nuova foto per sostituire quella attuale.' : 'Cerca una foto e toccala: viene scaricata, ritagliata e applicata.') + '</span>' + (t.img ? '<button class="btn sm ghost" type="button" id="phRemove">Togli la foto</button>' : '') + '</div>';
  }
  function renderPhotoSrc() {
    if (!photoSources().includes(photo.src)) photo.src = 'anime';
    $('#phSrc').innerHTML = photoSources().map((k) => '<button type="button" data-phsrc="' + k + '" aria-pressed="' + (photo.src === k) + '">' + esc(PH.SOURCES[k].label) + '</button>').join('');
    $('#phHint').textContent = PH.SOURCES[photo.src].hint;
    $('#phSeriesRow').hidden = photo.src !== 'anime';
  }
  const phItemHTML = (it, k) => '<button type="button" class="ph-item" data-ph="' + k + '" style="--i:' + (k % PH_PAGE) + '" title="' + esc([it.title, it.note, it.credit].filter(Boolean).join(' · ')) + '" aria-label="Usa la foto: ' + esc([it.title, it.note].filter(Boolean).join(', ')) + '"><img src="' + esc(it.src) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="ph-cap">' + esc(it.title) + (it.note ? '<small>' + esc(it.note) + '</small>' : '') + '</span></button>';
  const PH_PAGE = 18;
  function photoEmpty(msg) {
    const others = photoSources().filter((k) => k !== photo.src);
    $('#phGrid').innerHTML = '<div class="ph-empty"><p>' + esc(msg) + '</p>' + (photo.q ? '<div class="row">' + others.map((k) => '<button class="btn sm" type="button" data-phsrc="' + k + '">Cerca in ' + esc(PH.SOURCES[k].label) + '</button>').join('') + '</div>' : '') + '</div>';
  }
  async function runPhotoSearch(more) {
    if (!PH) return;
    const q = $('#phQuery').value.trim();
    clearTimeout(photo.timer);
    if (!q) { photo.q = ''; photo.items = []; photo.next = null; $('#phMore').hidden = true; $('#phMsg').textContent = ''; photoEmpty('Scrivi chi o che cosa cercare: il nome di una persona nota, un personaggio, un animale, un mestiere.'); return; }
    if (PH.isURL(q)) { photoEmpty('Provo a usare l’immagine del link…'); return applyPhotoSrc(q, null); }
    if (!more) { photo.q = q; photo.items = []; photo.next = null; }
    if (photo.src === 'web' && photo.web !== 'on') { $('#phMore').hidden = true; $('#phMsg').textContent = 'Ricerca sul web non attiva.'; photoEmpty(WEB_OFF[photo.web] || WEB_OFF.missing); return; }
    const series = photo.src === 'anime' ? $('#phSeries').value.trim().slice(0, 60) : '';
    const cursor = more ? photo.next : null, key = photo.src + '|' + q + '|' + series + '|' + JSON.stringify(cursor);
    if (photo.ctl) photo.ctl.abort();
    const ctl = (photo.ctl = typeof AbortController === 'function' ? new AbortController() : { signal: undefined, abort() {} });
    const grid = $('#phGrid'), src = PH.SOURCES[photo.src];
    grid.setAttribute('aria-busy', 'true'); $('#phMore').disabled = true;
    if (!more) grid.innerHTML = Array.from({ length: 6 }, () => '<span class="ph-skel" aria-hidden="true"></span>').join('');
    $('#phMsg').textContent = 'Cerco «' + q + '» in ' + src.name + '…';
    try {
      const r = photo.cache.get(key) || (await PH.search(photo.src, q, cursor, ctl.signal, { series }));
      photo.cache.set(key, r);
      if (ctl !== photo.ctl) return;
      const seen = new Set(photo.items.map((x) => x.src)), start = photo.items.length;
      photo.items = photo.items.concat(r.items.filter((x) => !seen.has(x.src) && (seen.add(x.src), true)));
      photo.next = r.next;
      if (!photo.items.length) { photoEmpty('Nessuna immagine per «' + q + '» in ' + src.name + '. Prova un’altra fonte o un nome più preciso.'); $('#phMsg').textContent = 'Nessun risultato.'; }
      else {
        const html = photo.items.slice(start).map((it, k) => phItemHTML(it, start + k)).join('');
        if (more) grid.insertAdjacentHTML('beforeend', html); else grid.innerHTML = html;
        $('#phMsg').textContent = photo.items.length + (photo.items.length === 1 ? ' immagine' : ' immagini') + ' da ' + src.name + '. Tocca quella giusta.';
      }
      $('#phMore').hidden = !photo.next;
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      if (e && e.web) { if (e.web === 'nokey' || e.web === 'missing') photo.web = e.web; photoEmpty(WEB_OFF[e.web]); $('#phMsg').textContent = 'Ricerca sul web non riuscita.'; $('#phMore').hidden = true; return; }
      photoEmpty(navigator.onLine === false ? 'Sei offline: la ricerca ha bisogno di internet. Puoi sempre caricare una foto dal dispositivo.' : src.name + ' non risponde in questo momento. Riprova tra poco o cambia fonte.');
      $('#phMsg').textContent = 'Ricerca non riuscita.'; $('#phMore').hidden = true;
    } finally { if (ctl === photo.ctl) { grid.removeAttribute('aria-busy'); $('#phMore').disabled = false; } }
  }
  let photoDa = null; // chi ha aperto la finestra delle foto: alla chiusura il fuoco torna a lui
  async function openPhoto(id) {
    const t = S.cast.find((x) => x.id === id); if (!t) return;
    photoTarget = id; photoDa = document.activeElement;
    if (!PH) { $('#avatarFile').click(); return; }
    renderPhotoHead(); renderPhotoSrc();
    PH.webStatus().then((st) => { if (st === photo.web) return; photo.web = st; renderPhotoSrc(); });
    const name = (t.name || '').trim();
    $('#phQuery').value = name; $('#phMore').hidden = true; $('#phMsg').textContent = '';
    $('#photoDlg').showModal();
    // un nome e cognome è probabilmente una persona nota: si cerca subito; un nome solo darebbe risultati a caso
    if (name.split(/\s+/).length >= 2) runPhotoSearch(false);
    else { photo.q = ''; photo.items = []; photoEmpty(name ? 'Premi Cerca per trovare «' + name + '», oppure scrivi chi o che cosa vuoi come foto.' : 'Scrivi chi o che cosa cercare.'); }
    $('#phQuery').focus(); $('#phQuery').select();
  }
  if (PH) {
    $('#phForm').addEventListener('submit', (e) => { e.preventDefault(); runPhotoSearch(false); });
    // Esc chiude subito: il browser prima svuoterebbe il campo, che però contiene il nome messo da noi
    $('#phQuery').addEventListener('keydown', (e) => { const t = S.cast.find((x) => x.id === photoTarget); if (e.key === 'Escape' && t && $('#phQuery').value === (t.name || '').trim()) { e.preventDefault(); $('#photoDlg').close(); } });
    $('#phQuery').addEventListener('input', () => {
      clearTimeout(photo.timer); const v = $('#phQuery').value.trim();
      if (v.length >= 3 && !PH.isURL(v) && v !== photo.q) photo.timer = setTimeout(() => runPhotoSearch(false), 700);
    });
    $('#phMore').addEventListener('click', () => runPhotoSearch(true));
    $('#phSeries').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); runPhotoSearch(false); } });
    $('#phSeries').addEventListener('change', () => { if ($('#phQuery').value.trim()) runPhotoSearch(false); });
    $('#phFile').addEventListener('click', () => $('#avatarFile').click());
    $('#photoDlg').addEventListener('click', (e) => {
      const s = e.target.closest('[data-phsrc]');
      if (s) { setPhotoSrc(s.dataset.phsrc); renderPhotoSrc(); if ($('#phQuery').value.trim()) runPhotoSearch(false); else $('#phQuery').focus(); return; }
      const it = e.target.closest('[data-ph]');
      if (it && !it.classList.contains('loading')) { const x = photo.items[+it.dataset.ph]; if (x) applyPhotoSrc(x.src, it, [x.full]); return; }
      if (e.target.closest('#phRemove')) { const t = photoT(); if (t) { t.img = ''; save(); if ($('#editDlg').open && editId === t.id) renderEditor(); refreshTile(t.id); renderPhotoHead(); toast('Foto tolta.'); } }
    });
    // le anteprime che non si caricano spariscono dalla griglia
    $('#phGrid').addEventListener('error', (e) => { const b = e.target.tagName === 'IMG' && e.target.closest('.ph-item'); if (b) b.classList.add('broken'); }, true);
    $('#photoDlg').addEventListener('paste', (e) => {
      const f = e.clipboardData && [...e.clipboardData.files].find((x) => /^image\//.test(x.type));
      if (f) { e.preventDefault(); applyPhotoFile(f); }
    });
    const drop = $('#photoDlg');
    drop.addEventListener('dragover', (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { e.preventDefault(); drop.classList.add('drop'); } });
    drop.addEventListener('dragleave', (e) => { if (e.target === drop || !drop.contains(e.relatedTarget)) drop.classList.remove('drop'); });
    drop.addEventListener('drop', (e) => { drop.classList.remove('drop'); const f = e.dataTransfer && e.dataTransfer.files[0]; if (f) { e.preventDefault(); applyPhotoFile(f); } });
    $('#photoDlg').addEventListener('close', () => {
      if (photo.ctl) photo.ctl.abort(); clearTimeout(photo.timer); $('#photoDlg').classList.remove('drop');
      const back = $('#editDlg').open ? $('#editDlg .avbtn') : photoDa && photoDa !== document.body && photoDa.isConnected && photoDa.checkVisibility() ? photoDa : photoTarget && $('.tile[data-id="' + CSS.escape(photoTarget) + '"] .avbtn'); if (back) back.focus();
    });
  }
  $('#avatarFile').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; applyPhotoFile(f); });
  // barra strumenti
  $('#btnRandom').addEventListener('click', () => {
    S.cast = L.randomCast(+$('#presetSize').value, Math.random().toString(36), +S.settings.teamSize || 2).map(sanitizeTribute);
    castQuery = ''; if ($('#ovSearch')) $('#ovSearch').value = '';
    renderCast(); save(); toast('Cast generato: ' + S.cast.length + ' concorrenti.');
    playEntrance('castdeal');
  });
  $('#teamSize').addEventListener('change', (e) => { S.settings.teamSize = +e.target.value; save(); });
  $('#btnRegroup').addEventListener('click', () => {
    const ts = +S.settings.teamSize || 1;
    S.cast.forEach((t, i) => { t.team = Math.floor(i / ts) + 1; t.color = teamColor(t.team); });
    rerender(); save(); toast('Squadre ricomposte in ordine, da ' + ts + '.');
  });
  $('#viewSeg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || S.settings.view === b.dataset.v) return; S.settings.view = b.dataset.v; save(); rerender(); });
  // sul telefono le opzioni secondarie si aprono a richiesta
  $('#toolMore').addEventListener('click', () => { const g = $('#toolSecondary'), open = !g.classList.contains('open'); g.classList.toggle('open', open); $('#toolMore').setAttribute('aria-expanded', String(open)); if (open && !AN.reduced) g.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'ease-out' }); });
  $('#btnClear').addEventListener('click', () => ($('#clearConfirm').hidden = false));
  $('#clearNo').addEventListener('click', () => ($('#clearConfirm').hidden = true));
  $('#clearYes').addEventListener('click', () => {
    const old = S.cast.slice(); $('#clearConfirm').hidden = true;
    const done = () => { S.cast = []; renderCast(); save(); toast(plural(old.length, 'concorrente eliminato', 'concorrenti eliminati') + '.', { label: 'Annulla', fn: () => { S.cast = old; renderCast(); save(); playEntrance('castdeal'); } }); };
    const tiles = $$('#castList .tile'); if (AN.reduced || !tiles.length) return done();
    tiles.forEach((el, k) => el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(18px) scale(.9)' }], { duration: 260, delay: Math.min(k, 20) * 14, easing: 'ease-in', fill: 'forwards' }));
    setTimeout(done, 260 + Math.min(tiles.length, 20) * 14);
  });

  // scheda di modifica
  function openEditor(id) { editId = id; const t0 = S.cast.find((x) => x.id === id); editTeam0 = t0 ? t0.team : null; renderEditor(); if (!$('#editDlg').open) $('#editDlg').showModal(); }
  // tratti che si contraddicono: non si possono avere insieme
  const CLASH = [['leale', 'traditore'], ['pacifista', 'spietato'], ['pacifista', 'bruto'], ['fortunato', 'sfortunato'], ['clemente', 'vendicativo'], ['generoso', 'avido'], ['leader', 'solitario'], ['codardo', 'impulsivo']];
  const clashOf = (t, id) => { for (const [a, b] of CLASH) { if (a === id && t.traits.includes(b)) return b; if (b === id && t.traits.includes(a)) return a; } return null; };
  const PRESETS = [
    ['Combattente', { for: 9, agi: 8, cor: 8, res: 7 }], ['Stratega', { int: 9, furt: 7, car: 6, sop: 6 }], ['Sopravvissuto', { sop: 9, res: 8, fort: 6, agi: 6 }],
    ['Ombra', { furt: 9, agi: 8, int: 6 }], ['Leader', { car: 9, cor: 7, emp: 7, int: 6 }], ['Cuore d\'oro', { emp: 9, car: 7, res: 6 }], ['Fortunato', { fort: 10, agi: 6 }],
  ];
  // il radar delle dieci caratteristiche: non un poligono ma uno scoppio, una punta per ciascuna (i colori stanno in 72-concorrente.css)
  const RAD = { x: 224, y: 200, r: 160 }, radAng = (k) => -Math.PI / 2 + (2 * Math.PI * k) / D.attrs.length;
  const radStr = (pts) => pts.map((p) => p.map((x) => x.toFixed(1)).join(',')).join(' ');
  const livello = (v) => (v >= 8 ? 'hi' : v <= 3 ? 'lo' : '');
  function radarPts(t) { return D.attrs.map((a, k) => { const v = (RAD.r * (t.attr[a.id] || 5)) / 10; return [RAD.x + Math.cos(radAng(k)) * v, RAD.y + Math.sin(radAng(k)) * v]; }); }
  // tra una punta e l'altra il bordo rientra, e tanto di più quanto è bassa la più bassa delle due
  function radarStar(p) { const d = (z) => Math.hypot(z[0] - RAD.x, z[1] - RAD.y); return radStr(p.flatMap((a, k) => { const v = 0.64 * Math.min(d(a), d(p[(k + 1) % p.length])); return [a, [RAD.x + Math.cos(radAng(k + 0.5)) * v, RAD.y + Math.sin(radAng(k + 0.5)) * v]]; })); }
  function radarHTML(t) {
    const p = radarPts(t), giro = (f) => radStr(D.attrs.map((a, k) => [RAD.x + Math.cos(radAng(k)) * RAD.r * f, RAD.y + Math.sin(radAng(k)) * RAD.r * f]));
    const assi = D.attrs.map((a, k) => '<line x1="' + RAD.x + '" y1="' + RAD.y + '" x2="' + (RAD.x + Math.cos(radAng(k)) * RAD.r).toFixed(1) + '" y2="' + (RAD.y + Math.sin(radAng(k)) * RAD.r).toFixed(1) + '"/>').join('');
    const nomi = D.attrs.map((a, k) => { const s = Math.sin(radAng(k)), w = a.name.length * 4.4 + 11; return '<g class="rl ' + livello(t.attr[a.id]) + '" data-k="' + a.id + '" transform="translate(' + Math.min(442 - w, Math.max(6 + w, RAD.x + Math.cos(radAng(k)) * (RAD.r + 17))).toFixed(1) + ' ' + (RAD.y + s * RAD.r + (s < 0 ? -21 : 21)).toFixed(1) + ') rotate(-3)"><path d="M' + (5 - w) + ' -13H' + (w + 5) + 'L' + (w - 5) + ' 13H' + (-w - 5) + 'Z"/><text y="6">' + esc(a.name) + '</text></g>'; }).join('');
    return '<svg class="radar" viewBox="0 0 448 400" role="img" aria-label="Profilo delle caratteristiche"><g class="rg">' + [1, 0.8, 0.5, 0.3].map((f) => '<polygon points="' + giro(f) + '"/>').join('') + assi + '</g><polygon class="rv" id="radarPoly" points="' + radarStar(p) + '"/>' + p.map((q, k) => '<circle class="rp" data-k="' + D.attrs[k].id + '" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="4"/>').join('') + nomi + '</svg>';
  }
  function updateRadar(t) {
    const pts = radarPts(t), poly = $('#radarPoly'); if (!poly) return;
    poly.setAttribute('points', radarStar(pts));
    $$('#editBody .rp').forEach((c, k) => { c.setAttribute('cx', pts[k][0].toFixed(1)); c.setAttribute('cy', pts[k][1].toFixed(1)); });
    $$('#editBody .rl').forEach((g) => g.setAttribute('class', 'rl ' + livello(t.attr[g.dataset.k])));
    const pl = $('#editProfile'); if (pl) pl.innerHTML = profileLine(t).txt;
  }
  function renderEditor() {
    const t = S.cast.find((x) => x.id === editId); if (!t) return $('#editDlg').close();
    const sum = D.attrs.reduce((s2, a) => s2 + t.attr[a.id], 0), nome = t.name || 'Senza nome';
    $('#editBody').style.setProperty('--c', t.color || teamColor(t.team));
    $('#editBody').innerHTML =
      // la seconda striscia del titolo È il campo del nome: sotto c'è il testo che le dà la misura, sopra si scrive
      '<div class="dh"><h2 class="cartello" id="h-edit"><span>Modifica</span> <label class="field ed-nome" for="e-name" style="--n:' + nome.length + '"><span>Nome<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21l1.4-6L16 3.4l4.6 4.6L9 19.6z"/></svg></span><b id="edNome" aria-hidden="true">' + esc(nome) + '</b><input type="text" id="e-name" value="' + esc(t.name) + '" placeholder="Senza nome" maxlength="40" autocomplete="off" spellcheck="false"></label></h2><button class="fin-x" type="button" data-close autofocus aria-label="Chiudi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20"/></svg></button></div>' +
      // a sinistra del taglio: il ritratto, grande quanto lo spazio che resta
      '<aside class="fin-figura ed-figura" style="--c:' + esc(t.color || teamColor(t.team)) + '"><button class="avbtn" type="button" data-e="photo" aria-label="' + (t.img ? 'Cambia foto' : 'Carica una foto') + '">' + avHTML(t) + '<span class="cam">' + IC.cam + '</span></button>' +
        '<div class="ed-did"><span class="edmeta"><i></i><span id="edSquadra">Squadra ' + t.team + '</span></span><span class="edprof" id="editProfile">' + profileLine(t).txt + '</span>' +
          '<div class="row">' + (t.img ? '<button class="btn sm" type="button" data-e="photo">Cambia foto</button><button class="btn sm ghost" type="button" data-e="rmphoto">Togli la foto</button>' : '<button class="btn sm" type="button" data-e="photo">Carica una foto</button>') + '</div><small class="help">La foto resta solo in questo browser.</small></div></aside>' +
      // le frecce stanno fuori dal ritratto, che è ritagliato: sul telefono scendono sotto il pollice
      (S.cast.length > 1 ? '<div class="fin-gira"><button type="button" data-e="gira" data-v="-1" aria-label="Concorrente precedente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button><span><b>' + (S.cast.indexOf(t) + 1) + '</b> di ' + S.cast.length + '</span><button type="button" data-e="gira" data-v="1" aria-label="Concorrente successivo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg></button></div>' : '') +
      '<div class="db">' +
        '<section class="ed-chi"><div class="field ed-genere"><span>Genere (per le frasi)</span><div class="seg" role="group" aria-label="Genere">' + ['M', 'F', 'N'].map((g) => '<button type="button" data-e="g" data-v="' + g + '" aria-pressed="' + (t.gender === g) + '">' + G3(g, 'Lui', 'Lei', 'Neutro') + '</button>').join('') + '</div></div>' +
          '<div class="field ed-squadra"><label for="e-team">Squadra</label><div class="ed-num"><button type="button" data-sq="-1" aria-label="Squadra precedente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16"/></svg></button><input type="number" id="e-team" min="1" max="99" value="' + t.team + '"><button type="button" data-sq="1" aria-label="Squadra successiva"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M12 4v16"/></svg></button></div></div></section>' +
        '<section class="ed-tratti"><h3 class="fhead">Tratti <em class="fcount"><b>' + t.traits.length + '</b> su 3</em></h3><div class="traitpick">' + D.traits.map((x) => { const on = t.traits.includes(x.id), cl = !on && clashOf(t, x.id); const off = !on && (t.traits.length >= 3 || cl); return '<button type="button" data-e="trait" data-v="' + x.id + '" aria-pressed="' + on + '"' + (off ? ' disabled' : '') + ' title="' + esc(cl ? 'In contrasto con ' + TRAITS[cl].name : x.desc) + '"' + (cl ? ' class="clash"' : '') + '>' + esc(x.name) + '</button>'; }).join('') + '</div><p class="traitdesc" id="traitDesc">' + (t.traits.length ? t.traits.map((x) => '<b>' + esc(TRAITS[x].name) + '</b>: ' + esc(TRAITS[x].desc)).join(' ') : 'Passa sopra un tratto per leggerne l\'effetto. Alcuni tratti si escludono a vicenda.') + '</p></section>' +
        '<section class="ed-numeri"><h3 class="fhead">Caratteristiche</h3>' +
          '<div class="presets" role="group" aria-label="Profili pronti"><span class="et">Profili pronti</span>' + PRESETS.map(([n], k) => '<button class="btn sm" type="button" data-e="preset" data-v="' + k + '">' + esc(n) + '</button>').join('') + '<button class="btn sm" type="button" data-e="avg">Tutti a 5</button><button class="btn sm" type="button" data-e="rattr">Casuali</button></div>' +
          '<div class="edstats">' + radarHTML(t) + '<p class="ed-conti"><em class="fcount">Totale <b id="attrSum">' + sum + '</b></em> <em class="fcount">Media <b id="attrAvg">' + (sum / D.attrs.length).toFixed(1).replace('.', ',') + '</b></em></p></div>' +
          '<div class="attrgrid">' + D.attrs.map((a) => '<div class="attr"><label for="ea-' + a.id + '" title="' + esc((D.attrDesc || {})[a.id] || '') + '">' + a.name + '</label><input type="range" min="1" max="10" id="ea-' + a.id + '" data-k="' + a.id + '" value="' + t.attr[a.id] + '" style="--v:' + t.attr[a.id] + '"><output class="' + (t.attr[a.id] >= 8 ? 'hi' : t.attr[a.id] <= 3 ? 'lo' : '') + '">' + t.attr[a.id] + '</output></div>').join('') + '</div>' +
          '<p class="help" id="attrHelp">' + esc((D.attrDesc || {}).for || '') + '</p></section>' +
        '<div class="ed-fondo"><button class="btn danger ghost" type="button" data-e="del">Elimina concorrente</button><button class="btn primary lg" type="button" data-close>Fatto</button></div>' +
        // la conferma prende il posto di «Fatto»: le due cose non stanno mai una accanto all'altra
        '<div class="confirm" id="delConfirm" role="group" aria-label="Conferma eliminazione" hidden><b style="--n:' + (10 + (t.name || 'questo concorrente').length) + '">Eliminare ' + esc(t.name || 'questo concorrente') + '?</b> <button class="btn" type="button" data-e="delno">No, resta</button> <button class="btn danger" type="button" data-e="delyes">Elimina</button></div>' +
      '</div>';
  }
  let prevAttr = {};
  $('#editDlg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-e]'); if (!b) return;
    const t = S.cast.find((x) => x.id === editId); if (!t) return;
    prevAttr = Object.assign({}, t.attr);
    switch (b.dataset.e) {
      case 'photo': return openPhoto(t.id);
      case 'rmphoto': t.img = ''; break;
      case 'g': t.gender = b.dataset.v; break;
      case 'trait': t.traits.includes(b.dataset.v) ? (t.traits = t.traits.filter((x) => x !== b.dataset.v)) : t.traits.length < 3 && t.traits.push(b.dataset.v); break;
      case 'rattr': D.attrs.forEach((a) => (t.attr[a.id] = 1 + Math.floor(Math.random() * 10))); break;
      case 'avg': D.attrs.forEach((a) => (t.attr[a.id] = 5)); break;
      case 'preset': { const pr = PRESETS[+b.dataset.v][1]; D.attrs.forEach((a) => (t.attr[a.id] = pr[a.id] || 4)); break; }
      case 'del': $('#delConfirm').hidden = false; $('#delConfirm').scrollIntoView({ block: 'nearest' }); $('#delConfirm [data-e="delno"]').focus({ preventScroll: true }); return;
      case 'delno': $('#delConfirm').hidden = true; $('#editBody [data-e="del"]').focus({ preventScroll: true }); return;
      case 'gira': { const n = S.cast[(S.cast.indexOf(t) + +b.dataset.v + S.cast.length) % S.cast.length]; lasciaEditor(); editId = n.id; editTeam0 = n.team; renderEditor(); voltaPagina($('#editDlg'), +b.dataset.v); $('#editBody [data-e="gira"][data-v="' + b.dataset.v + '"]').focus(); return; }
      case 'delyes': { const i0 = S.cast.indexOf(t); S.cast = S.cast.filter((x) => x.id !== t.id); tieniScelta(i0); save(); $('#editDlg').close(); renderCast(); toast(t.name + ' eliminat' + G3(t.gender, 'o', 'a', 'ə') + '.', { label: 'Annulla', fn: () => { S.cast.splice(Math.min(i0, S.cast.length), 0, t); rerender(new Set([t.id])); save(); } }); return; }
      default: return;
    }
    // i valori cambiano con un'animazione del radar, invece di saltare
    const old = /preset|avg|rattr/.test(b.dataset.e) ? radarPts(Object.assign({}, t, { attr: Object.assign({}, prevAttr) })) : null;
    save(); renderEditor();
    if (old && !AN.reduced) {
      const to = radarPts(t), poly = $('#radarPoly'), dots = $$('#editBody .rp'), t0 = performance.now();
      const step = (now) => { const k = Math.min(1, (now - t0) / 420), e2 = 1 - Math.pow(1 - k, 3); const pts = to.map((p, j) => [old[j][0] + (p[0] - old[j][0]) * e2, old[j][1] + (p[1] - old[j][1]) * e2]); if (poly) poly.setAttribute('points', radarStar(pts)); dots.forEach((c, j) => { c.setAttribute('cx', pts[j][0].toFixed(1)); c.setAttribute('cy', pts[j][1].toFixed(1)); }); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
      $$('#editBody .attrgrid output').forEach((o, k) => o.animate([{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 300, delay: k * 18 }));
    }
    const again = $('#editBody [data-e="' + b.dataset.e + '"]' + (b.dataset.v ? '[data-v="' + b.dataset.v + '"]' : '')); if (again) again.focus();
  });
  $('#editDlg').addEventListener('input', (e) => {
    const t = S.cast.find((x) => x.id === editId); if (!t) return;
    if (e.target.id === 'e-name') { t.name = e.target.value.slice(0, 40); $('#edNome').textContent = t.name || 'Senza nome'; $('#edNome').parentElement.style.setProperty('--n', (t.name || 'Senza nome').length); }
    else if (e.target.id === 'e-team') { const v = Math.round(+e.target.value); if (v >= 1 && v <= 99) { t.team = v; t.color = teamColor(v); $('#edSquadra').textContent = 'Squadra ' + v; $('#editBody').style.setProperty('--c', t.color); $('#editBody .fin-figura').style.setProperty('--c', t.color); const av = $('#editBody .fin-figura .av'); if (av) av.style.setProperty('--c', t.color); } }
    else if (e.target.dataset.k) {
      const v = +e.target.value, o = e.target.nextElementSibling; t.attr[e.target.dataset.k] = v; o.textContent = v; o.className = v >= 8 ? 'hi' : v <= 3 ? 'lo' : '';
      e.target.style.setProperty('--v', v);
      const sm = D.attrs.reduce((s2, a) => s2 + t.attr[a.id], 0); $('#attrSum').textContent = sm; $('#attrAvg').textContent = (sm / D.attrs.length).toFixed(1).replace('.', ',');
      updateRadar(t); const dot = $('#editBody .rp[data-k="' + e.target.dataset.k + '"]'); if (dot && !AN.reduced) dot.animate([{ r: 4 }, { r: 15 }, { r: 4 }], { duration: 260 });
      $('#attrHelp').textContent = (D.attrDesc || {})[e.target.dataset.k] || '';
    }
    save();
  });
  $('#editDlg').addEventListener('mouseover', (e) => {
    const b = e.target.closest('[data-e="trait"]'); if (b) { const x = TRAITS[b.dataset.v], t = S.cast.find((y) => y.id === editId), cl = t && !t.traits.includes(x.id) && clashOf(t, x.id); $('#traitDesc').innerHTML = '<b>' + esc(x.name) + '</b>: ' + esc(x.desc) + (cl ? ' <span class="clashnote">In contrasto con ' + esc(TRAITS[cl].name) + '.</span>' : ''); }
    const r = e.target.closest('.attrgrid input, .attrgrid label'); if (r) { const k = r.dataset.k || (r.getAttribute('for') || '').replace('ea-', ''); if ((D.attrDesc || {})[k]) $('#attrHelp').textContent = D.attrDesc[k]; }
  });
  $('#editDlg').addEventListener('focusin', (e) => { const b = e.target.closest('[data-e="trait"]'); if (b) { const x = TRAITS[b.dataset.v]; $('#traitDesc').innerHTML = '<b>' + esc(x.name) + '</b>: ' + esc(x.desc); } });
  let editTeam0 = null;
  // dentro una finestra si passa al concorrente accanto senza chiuderla: la pagina gira (la grafica sta in 72-concorrente.css)
  function voltaPagina(d, verso) { d.scrollTop = 0; d.classList.remove('entra', 'gira'); if (AN.reduced) return; d.style.setProperty('--verso', verso); void d.offsetWidth; d.classList.add('gira'); clearTimeout(voltaPagina.t); voltaPagina.t = setTimeout(() => d.classList.remove('gira'), 620); }
  function lasciaEditor() {
    if (curView !== 'cast') return;
    const t = S.cast.find((x) => x.id === editId);
    const tile = t && $('.tile[data-id="' + CSS.escape(t.id) + '"]');
    // se è cambiata la squadra nella vista per squadra la scheda deve spostarsi; altrimenti basta aggiornarla
    if (!t || !tile) renderCast();
    else if (S.settings.view === 'team' && t.team !== editTeam0) rerender(new Set([t.id]));
    else { refreshTile(t.id); updateCounts(); }
    const el = t && $('.tile[data-id="' + CSS.escape(t.id) + '"]'); if (el && !AN.reduced) { el.classList.add('fresh'); setTimeout(() => el.classList.remove('fresh'), 1200); }
  }
  $('#editDlg').addEventListener('close', lasciaEditor);

  // elenco incollato
  $('#btnBulk').addEventListener('click', () => { $('#bulkMsg').textContent = ''; $('#bulkDlg').showModal(); $('#bulkText').focus(); });
  $('#bulkGo').addEventListener('click', () => {
    const lines = $('#bulkText').value.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) { $('#bulkMsg').textContent = 'Scrivi almeno un nome.'; return; }
    const G = { lui: 'M', m: 'M', maschio: 'M', uomo: 'M', lei: 'F', f: 'F', femmina: 'F', donna: 'F', neutro: 'N', n: 'N', loro: 'N' };
    const base = $('#bulkReplace').checked ? [] : S.cast.slice();
    const ts = +S.settings.teamSize || 1;
    const added = lines.slice(0, 200).map((l, k) => {
      const [name, g, team] = l.split(/[,;\t]/).map((x) => (x || '').trim());
      const i = base.length + k;
      const t = sanitizeTribute({ name, gender: G[(g || '').toLowerCase()] || (i % 2 ? 'M' : 'F'), team: +team || Math.floor(i / ts) + 1, traits: [] });
      D.attrs.forEach((a) => (t.attr[a.id] = 3 + Math.floor(Math.random() * 6)));
      return t;
    });
    S.cast = base.concat(added); save(); renderCast();
    $('#bulkDlg').close(); $('#bulkText').value = '';
    toast(plural(added.length, 'concorrente aggiunto', 'concorrenti aggiunti') + '.');
  });

  // importa / esporta
  const exportJSON = () => JSON.stringify({ app: 'last-one-standing', versione: 2, cast: S.cast, regole: S.settings, eventi: S.custom, legami: S.initialRelations || [] }, null, 2);
  function importJSON(text) {
    let d; try { d = JSON.parse(text); } catch (e) { return 'Il testo non è un JSON valido.'; }
    if (!record(d) && !Array.isArray(d)) return 'Il JSON deve contenere una configurazione o un elenco di concorrenti.';
    const cast = Array.isArray(d) ? d : d.cast;
    if (!Array.isArray(cast) || !cast.length) return 'Non trovo un elenco di concorrenti ("cast") nel testo.';
    if (cast.length > 200) return 'Puoi importare al massimo 200 concorrenti per volta: riduci il cast nel file.';
    let next;
    try {
      next = { cast: normalizeCast(cast), settings: Object.assign({}, S.settings), custom: S.custom };
      const r = own(d, 'regole') ? d.regole : own(d, 'settings') ? d.settings : undefined;
      if (r !== undefined) {
        if (!record(r)) return 'Le regole devono essere un oggetto JSON.';
        // La conferma per adulti resta una scelta esplicita nell'interfaccia.
        next.settings = sanitizeSettings({ ...r, adult: S.settings.adult });
      }
      const ev = own(d, 'eventi') ? d.eventi : own(d, 'custom') ? d.custom : undefined;
      if (ev !== undefined) {
        if (!Array.isArray(ev)) return 'Gli eventi personalizzati devono essere un elenco.';
        if (ev.length > 200) return 'Puoi importare al massimo 200 eventi personalizzati per volta: riduci l’elenco nel file.';
        next.custom = normalizeCustoms(ev);
      }
      const ids = new Set(next.cast.map((t) => t.id));
      next.initialRelations = own(d, 'legami') ? L.normalizeInitialRelations(d.legami, next.cast) : (S.initialRelations || []).filter((r) => ids.has(r.from) && ids.has(r.to));
    } catch (e) { return e.message; }
    // Nessuna parte della configurazione cambia finché tutti gli elementi sono validi.
    Object.assign(S, next);
    renderCast(); save(); return null;
  }
  $('#btnIO').addEventListener('click', () => { $('#ioText').value = exportJSON(); $('#ioMsg').textContent = ''; $('#ioDlg').showModal(); });
  $('#ioCopy').addEventListener('click', () => copyText($('#ioText').value, 'Configurazione copiata negli appunti.'));
  $('#ioImport').addEventListener('click', () => { const err = importJSON($('#ioText').value); if (err) $('#ioMsg').textContent = err; else { AN.setReduced(S.settings.reduceMotion); $('#ioDlg').close(); toast('Importati ' + S.cast.length + ' concorrenti.'); } });
  $('#ioFile').addEventListener('change', (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { $('#ioText').value = rd.result; const err = importJSON(rd.result); if (err) $('#ioMsg').textContent = err; else { AN.setReduced(S.settings.reduceMotion); $('#ioDlg').close(); toast('Importati ' + S.cast.length + ' concorrenti.'); } };
    rd.readAsText(f);
  });

  /* ---------------- archivio dei risultati ---------------- */
  // la tinta, il timbro e il colore del testo di un'arena addosso a un pezzo solo (71-strumenti.js prepara --sig-… e --ink-…)
  const vesteArena = (id) => '--h:' + THEMES[id].hue + ';--sig:var(--sig-' + THEMES[id].id + ');--key-ink:var(--ink-' + THEMES[id].id + ',#0a0a0c)';
  async function renderArchive() {
    const entries = await REPLAY.list();
    $('#archiveList').innerHTML = entries.length ? entries.map((e) => '<article class="archive-entry" data-replay="' + esc(e.id) + '" style="' + vesteArena(e.theme) + '">' +
      '<label class="archive-select"><input type="checkbox" data-compare value="' + esc(e.id) + '"> Confronta</label>' +
      '<label>Nome della partita<input data-title maxlength="100" value="' + esc(e.title || THEMES[e.theme].name + ' · ' + e.seed) + '"></label>' +
      '<p class="help">' + esc(new Date(e.createdAt).toLocaleString('it-IT')) + ' · ' + e.count + ' concorrenti · ' + plural(e.days, 'giorno', 'giorni') + ' · ' + esc(THEMES[e.theme].name) + (e.adult ? ' · 18+' : '') + '</p>' +
      '<div class="row"><button class="btn sm" type="button" data-archive="open">Rivedi dall’inizio</button><button class="btn sm" type="button" data-archive="rename">Salva nome</button><button class="btn sm" type="button" data-archive="export">Esporta replay</button></div></article>').join('') :
      '<p class="help">Nessuna partita archiviata. Le nuove partite vengono aggiunte automaticamente; puoi anche importare un replay completo.</p>';
  }
  async function openArchive() {
    if (!REPLAY) return toast('Archivio non disponibile.');
    stopPlay(); $('#archiveMsg').textContent = ''; $('#archiveComparison').innerHTML = ''; $('#archiveList').textContent = 'Caricamento…';
    $('#archiveDlg').showModal();
    try { await renderArchive(); } catch (e) { $('#archiveMsg').textContent = 'Archivio non disponibile: ' + e.message; }
  }
  function archiveConfiguration(entry) {
    const result = entry.result, raw = entry.configuration || (S.run && S.run.replayId === entry.id ? S.run.cfg : null) || {};
    const settings = sanitizeSettings(raw, S.settings);
    const cast = result.tributes.map((t) => ({ id: t.id, name: t.name, gender: t.gender, team: t.team, color: t.color, img: t.img, traits: t.traits.slice(), attr: { ...t.attr } }));
    return { cast, theme: result.theme, seed: result.seed, adult: result.adult && S.settings.adult, difficulty: settings.difficulty, maxDays: settings.maxDays,
      teamsAllied: settings.teamsAllied, teamWin: settings.teamWin, custom: raw.custom == null ? [] : normalizeCustoms(raw.custom), initialRelations: L.normalizeInitialRelations(raw.initialRelations, cast) };
  }
  async function openSavedReplay(id) {
    const generation = runGeneration, entry = await REPLAY.entry(id); if (!entry) throw new Error('Partita non disponibile.');
    if (entry.result.adult && !S.settings.adult) throw new Error('Per aprire questo replay attiva i contenuti 18+ nelle opzioni dell’arena.');
    const cfg = archiveConfiguration(entry); if (generation !== runGeneration) return;
    lasciaStanza(); runGeneration++; if (RUNNER) RUNNER.cancel(); simulationBusy(false); stopPlay();
    SIM = entry.result; BY = Object.fromEntries(SIM.tributes.map((t) => [t.id, t]));
    S.run = { cfg, phase: 0, seen: 0, replayId: id, replaySaved: true }; lastRendered = -1; save();
    $('#archiveDlg').close(); if (location.hash === '#diretta') route(); else location.hash = '#diretta';
  }
  $('#btnArchive').addEventListener('click', openArchive);
  $('#archiveList').addEventListener('click', async (e) => {
    const button = e.target.closest('[data-archive]'); if (!button) return;
    const row = button.closest('[data-replay]'), id = row.dataset.replay;
    button.disabled = true;
    try {
      if (button.dataset.archive === 'rename') {
        await REPLAY.rename(id, $('[data-title]', row).value); $('#archiveMsg').textContent = 'Nome salvato.';
      } else if (button.dataset.archive === 'export') {
        $('#replayText').value = await REPLAY.exportReplay(id); $('#replayIO').open = true;
        $('#archiveMsg').textContent = 'Replay completo pronto da copiare o scaricare.';
      } else {
        await openSavedReplay(id);
      }
    } catch (error) { $('#archiveMsg').textContent = error.message; }
    finally { button.disabled = false; }
  });
  $('#archiveImport').addEventListener('click', async () => {
    const button = $('#archiveImport'); button.disabled = true;
    try { await REPLAY.importReplay($('#replayText').value); await renderArchive(); $('#archiveMsg').textContent = 'Replay importato. La partita in corso è rimasta invariata.'; }
    catch (e) { $('#archiveMsg').textContent = e.message; }
    finally { button.disabled = false; }
  });
  $('#archiveCopy').addEventListener('click', () => copyText($('#replayText').value, 'Replay copiato negli appunti.'));
  let replayDownloadUrl = null;
  $('#archiveDownload').addEventListener('click', () => {
    if (!$('#replayText').value.trim()) { $('#archiveMsg').textContent = 'Esporta prima una partita dall’elenco.'; return; }
    if (replayDownloadUrl) URL.revokeObjectURL(replayDownloadUrl);
    replayDownloadUrl = URL.createObjectURL(new Blob([$('#replayText').value], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = replayDownloadUrl; link.download = 'last-one-standing-replay.json'; link.click();
  });
  $('#archiveDlg').addEventListener('close', () => { if (replayDownloadUrl) URL.revokeObjectURL(replayDownloadUrl); replayDownloadUrl = null; });
  $('#archiveCompare').addEventListener('click', async () => {
    const ids = $$('#archiveList [data-compare]:checked').map((x) => x.value);
    if (ids.length !== 2) { $('#archiveMsg').textContent = 'Seleziona esattamente due partite da confrontare.'; return; }
    try {
      const entries = await Promise.all(ids.map((id) => REPLAY.entry(id)));
      if (entries.some((e) => !e)) throw new Error('Una delle partite non è disponibile.');
      if (entries.some((e) => e.result.adult) && !S.settings.adult) throw new Error('Attiva i contenuti 18+ prima di confrontare questi replay.');
      const lato = (fn) => entries.map(fn), veste = lato((e) => vesteArena(e.result.theme));
      const headers = lato((e, i) => '<th scope="col" style="' + veste[i] + '"><i aria-hidden="true">' + 'AB'[i] + '</i>' + esc(e.title || e.result.seed) + '</th>');
      // [voce, valore, unità]: i numeri si affrontano, il resto si legge e basta
      const rows = [['Arena', (r) => THEMES[r.theme].name], ['Vittoria', (r) => r.winners.map((id) => r.tributes.find((t) => t.id === id).name).join(', ')],
        ['Concorrenti', (r) => r.tributes.length], ['Durata', (r) => r.days, (n) => n === 1 ? 'giorno' : 'giorni'], ['Eliminazioni attribuite', (r) => r.stats.killDeaths], ['Eliminazioni dell’arena', (r) => r.stats.envDeaths], ['Eventi', (r) => r.stats.events], ['Seme', (r) => r.seed]];
      $('#archiveComparison').innerHTML = '<div class="tablewrap" tabindex="0" role="region" aria-label="Confronto delle partite"><table class="scontro"><caption>Confronto delle partite selezionate</caption><thead><tr>' + headers[0] + '<th scope="col">Dato</th>' + headers[1] + '</tr></thead><tbody>' +
        rows.map(([label, get, unit]) => {
          const v = lato((e) => get(e.result)), num = typeof v[0] === 'number', max = num ? Math.max(1, ...v) : 1;
          const celle = v.map((x, i) => '<td' + (num && x > v[1 - i] ? ' class="piu"' : '') + ' style="' + veste[i] + (num ? ';--v:' + (x / max).toFixed(3) : '') + '">' + (num ? '<b>' + x + '</b>' + (unit ? ' <small>' + unit(x) + '</small>' : '') : esc(x)) + '</td>');
          return '<tr class="' + (num ? 'cf-num' : 'cf-' + label.toLowerCase()) + '">' + celle[0] + '<th scope="row">' + label + '</th>' + celle[1] + '</tr>';
        }).join('') + '</tbody></table></div>';
      $('#archiveMsg').textContent = 'Confronto aggiornato.';
    } catch (e) { $('#archiveMsg').textContent = e.message; }
  });

  /* =============== ARENA =============== */
  function renderArena() {
    $('#arenaSub').textContent = 'Ogni arena ha luoghi, armi, pericoli e disastri propri. In tutto ' + (COUNTS.written != null ? COUNTS.written : COUNTS.events) + ' eventi scritti a mano' + (COUNTS.combined ? ' (più ' + COUNTS.combined + ' combinati dai luoghi del mondo)' : '') + ' e ' + COUNTS.disasters + ' disastri, più quelli che scrivi tu.';
    $('#themeList').innerHTML = D.themes.map(arenaVoceHTML).join('');
    radioFocus($('#themeList'));
    zonaScelta = null; renderArenaNome();
    renderDifficulty();
    $('#maxDays').value = S.settings.maxDays; $('#maxDaysOut').textContent = S.settings.maxDays; rangeFill($('#maxDays'));
    $('#seed').value = S.settings.seed;
    $('#teamsAllied').checked = !!S.settings.teamsAllied; $('#teamWin').checked = !!S.settings.teamWin;
    renderRitmo();
    renderAdult();
    renderPreview(); renderCustomForm(); renderCustomList(); renderStartSum();
    requestAnimationFrame(() => centerPoster($('#themeList [aria-checked="true"]'), false));
  }
  // il nome dell'arena sopra al mondo 3D, con le sue zone: sceglierne una ci porta la camera
  function renderArenaNome() {
    const t = THEMES[S.settings.theme], box = $('#arenaNome'), pezzi = t.name.split(' — '), parole = pezzi[0].split(' ');
    const zone = window.LOS_GEOGRAPHY.describe(t, arenaOf(t.id));
    box.style.setProperty('--n', Math.max(...parole.map((p) => p.length))); box.style.setProperty('--righe', parole.length);
    box.innerHTML = '<h2 class="an-nome" aria-label="' + esc(t.name) + '">' + parole.map((p) => '<span>' + esc(p) + '</span>').join(' ') + '</h2>' + (pezzi[1] ? '<span class="an-coda" aria-hidden="true">' + esc(pezzi[1]) + '</span>' : '') +
      '<p class="an-tag">' + esc(t.tag) + '</p>' +
      '<div class="an-zone" role="group" aria-label="Le zone: sceglierne una la inquadra">' + zone.map((z, i) => '<button type="button" data-zona="' + i + '" aria-pressed="false"><i>' + (i + 1) + '</i>' + esc(capFirst(stripArt(z.name))) + '</button>').join('') + '</div>';
  }
  let zonaScelta = null;
  function scegliZona(i) { zonaScelta = i; $$('#arenaNome [data-zona]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.zona === i))); $$('#arenaPreview .zc').forEach((c, k) => c.classList.toggle('mirata', k === i)); ponte('zona', i); }
  $('#arenaNome').addEventListener('click', (e) => { const b = e.target.closest('[data-zona]'); if (b) scegliZona(zonaScelta === +b.dataset.zona ? null : +b.dataset.zona); });
  // la zona scelta resta scelta anche quando la pagina si riscrive da capo o il 3D si riaccende
  function rifaiArena() { const z = zonaScelta; renderArena(); if (z != null) scegliZona(z); }
  document.addEventListener('los:mondo', (e) => { if (e.detail && e.detail.attivo && curView === 'arena' && zonaScelta != null) scegliZona(zonaScelta); });
  // la guida dell'arena: intestazione illustrata e cinque capitoli (mappa, clima, minacce, zaino, anteprima)
  const ATL = window.LOS_ATLAS;
  let dxCh = 'mappa', sampleN = 0, dzOpen = null, dzAll = false, dzQuery = '', invSel = 'arma';
  const CH_ICON = {
    mappa: '<path d="M4 6.5 9 4l6 2.5L20 4v13.5L15 20l-6-2.5L4 20z"/><path d="M9 4v13.5M15 6.5V20"/>',
    clima: '<path d="M7 17.5h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 9.6 4 4 0 0 0 7 17.5z"/><path d="M12 2v1.5M4.2 4.7l1 1M19.8 4.7l-1 1"/>',
    minacce: '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.4 1.3-3.7 2.4-4.8.3 1.7 1.2 2.6 2.1 2.8C11 8.6 11 5.6 12 3z"/>',
    zaino: '<path d="M8 6V5a4 4 0 0 1 8 0v1"/><rect x="5" y="6" width="14" height="15" rx="4"/><path d="M9 13h6v3H9z"/>',
    anteprima: '<rect x="3" y="5" width="18" height="13" rx="3"/><path d="M10.5 9.2v5.6l4.6-2.8z"/><path d="M8 21h8"/>',
  };
  const CHAPTERS = [['mappa', 'Mappa'], ['clima', 'Clima'], ['minacce', 'Minacce'], ['zaino', 'Zaino'], ['anteprima', 'Anteprima']];
  const stripArt = (x) => x.replace(/^(il |lo |la |l'|i |gli |le |un |uno |una |un'|delle |dei |degli |del |della |dell')/i, '');
  const capFirst = (x) => x.charAt(0).toUpperCase() + x.slice(1);
  const chIcon = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + CH_ICON[k] + '</svg>';
  function renderPreview() {
    const t = THEMES[S.settings.theme], pt = COUNTS.perTheme[t.id], A = arenaOf(t.id);
    const adult = S.settings.adult && !t.noAdult;
    const prev = $$('#arenaPreview .dx-stat b').map((x) => parseInt(x.textContent, 10));
    const stat = (v, l) => '<div class="dx-stat"><b>' + v + '</b><span>' + l + '</span></div>';
    dzOpen = null; dzAll = false; dzQuery = '';
    $('#arenaPreview').innerHTML =
      '<header class="dx-hero"><div class="apv-banner" aria-hidden="true">' + ART.scene(t.id) + '</div>' +
        '<div class="dx-title"><span class="dx-kicker">Guida all\'arena</span><h2>' + esc(t.name) + '</h2><p>' + esc(t.tag) + '</p>' + (t.soft ? '<span class="dx-soft">Nessuno muore: si esce dai giochi</span>' : '') + '</div></header>' +
      '<div class="dx-stats">' + stat((pt.written != null ? pt.written : pt.events) + (adult ? pt.adultEvents : 0), 'Eventi scritti') + stat(pt.disasters + (adult ? pt.adultDisasters : 0), 'Disastri') + stat(window.LOS_GEOGRAPHY.describe(t,A).length, 'Zone') + stat((A.meteo || []).length, 'Tipi di meteo') + '</div>' +
      (pt.written != null ? '<p class="help dx-count">Eventi scritti a mano: ' + pt.own + ' solo per quest’arena, ' + (pt.written - pt.own) + ' condivisi con altre arene' + (adult && pt.adultEvents ? ', più ' + pt.adultEvents + ' per adulti' : '') + '. In più, ' + pt.combined + ' eventi nascono combinando ' + ((pt.world && pt.world.scenes) || 30) + ' luoghi descritti a mano con frasi-tipo comuni a tutte le arene.</p>' : '') +
      '<nav class="dx-nav" role="tablist" aria-label="Capitoli della guida">' + CHAPTERS.map(([k, l]) => '<button type="button" role="tab" id="dxt-' + k + '" data-dx="' + k + '" aria-controls="dxp-' + k + '" aria-selected="' + (dxCh === k) + '" tabindex="' + (dxCh === k ? 0 : -1) + '">' + chIcon(k) + '<span>' + l + '</span></button>').join('') + '</nav>' +
      CHAPTERS.map(([k]) => '<section class="dx-panel" role="tabpanel" id="dxp-' + k + '" aria-labelledby="dxt-' + k + '"' + (dxCh === k ? '' : ' hidden') + '>' + (dxCh === k ? chapter(k, t) : '') + '</section>').join('');
    AN.field($('#arenaPreview .apv-banner'), t.id, { intensity: 1.2 });
    const ap = $('#arenaPreview'); ap.classList.remove('swap'); void ap.offsetWidth; ap.classList.add('swap');
    if (prev.length && !AN.reduced) $$('#arenaPreview .dx-stat b').forEach((b, i) => { const n = parseInt(b.textContent, 10); if (!isNaN(prev[i]) && prev[i] !== n) AN.countTo(b, n, { from: prev[i], dur: 600 }); });
  }
  const chHead = (title, text, extra) => '<div class="ch-head"><div><h3>' + title + '</h3><p>' + text + '</p></div>' + (extra || '') + '</div>';
  function chapter(k, t) {
    if (k === 'mappa') return chMap(t);
    if (k === 'clima') return chClimate(t);
    if (k === 'minacce') return chThreats(t);
    if (k === 'zaino') return chBag(t);
    if (k === 'anteprima') return chSample(t);
    return '';
  }

  /* ----- Mappa: zone, regola speciale, armeria, pericoli ----- */
  const LEVEL = (v, hi, mid) => (v >= hi ? 2 : v >= mid ? 1 : 0);
  function meterRow(label, v, max, words, tone) {
    const pc = Math.max(8, Math.min(100, v / max * 100));
    return '<div class="zm ' + tone + '"><span>' + label + '</span><i><b style="width:' + pc.toFixed(0) + '%"></b></i><em>' + words + '</em></div>';
  }
  function chMap(t) {
    const A = arenaOf(t.id), geography=window.LOS_GEOGRAPHY.describe(t,A);
    t=window.LOS_GEOGRAPHY.enrich(t,geography);
    const Z = geography.map(z=>[z.resources,z.danger,z.shelter]);
    const best = (j, dir) => Z.reduce((bi, z, i) => (dir * z[j] > dir * Z[bi][j] ? i : bi), 0);
    const rich = best(0, 1), risk = best(1, 1), safe = best(2, 1);
    const zones = t.lex.luogo.map((name, i) => {
      const z = Z[i], nm = capFirst(stripArt(name));
      const tags = [i === rich ? '<span class="ztg good">Più ricca</span>' : '', i === risk ? '<span class="ztg bad">Più pericolosa</span>' : '', i === safe ? '<span class="ztg calm">Miglior riparo</span>' : ''].join('');
      return '<article class="zc" style="--i:' + i + '">' + ATL.pic(t.id, 'luoghi', name, t.hue, { index: i }) +
        '<div class="zc-body"><h4>' + esc(nm) + '</h4><p class="help">'+esc(geography[i].description)+'</p><p class="help">Passaggi: '+esc(geography[i].links.map(z=>stripArt(geography[z].name)).join(', '))+'</p>' + (tags ? '<div class="ztgs">' + tags + '</div>' : '') +
        meterRow('Risorse', z[0], 1.8, ['Scarse', 'Medie', 'Ricche'][LEVEL(z[0], 1.35, 0.95)], 'res') +
        meterRow('Pericolo', z[1], 1.8, ['Basso', 'Medio', 'Alto'][LEVEL(z[1], 1.35, 0.95)], 'dng') +
        meterRow('Riparo', z[2], 1, ['Scarso', 'Discreto', 'Buono'][LEVEL(z[2], 0.7, 0.45)], 'shl') + '</div></article>';
    }).join('');
    const m = A.meter, lb = vitLabels(t);
    const gauge = m ? '<div class="gauge" aria-hidden="true"><svg viewBox="0 0 120 72"><path d="M10 64 A50 50 0 0 1 110 64" fill="none" stroke="currentColor" stroke-opacity=".15" stroke-width="12" stroke-linecap="round"/><path class="gz" d="M10 64 A50 50 0 0 1 110 64" fill="none" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="' + (100 - (m.thr || 60)) + '"/><path class="gn" d="M60 64 L60 22" stroke-width="3.5" stroke-linecap="round" style="transform:rotate(' + (((m.thr || 60) / 100) * 180 - 90) + 'deg)"/><circle cx="60" cy="64" r="6"/></svg><b>' + esc(m.name) + '</b><span>Diventa grave oltre ' + (m.thr || 60) + '</span></div>' : '';
    const plaque = A.rule ? '<section class="plaque">' + gauge + '<div class="pl-body"><span class="dx-kicker">Regola speciale</span><h4>' + esc(A.rule) + '</h4><p>' + esc(A.desc) + '</p>' +
      (m ? '<p class="pl-meter"><b>' + esc(m.name) + '.</b> ' + esc(m.desc) + '</p>' : '') +
      '<div class="pl-cols"><div><h5>Contano di più</h5><ol class="pl-keys">' + (A.key || []).map((k) => '<li>' + esc(ECO.attrNames[k] || k) + '</li>').join('') + '</ol></div>' +
      '<div><h5>Da tenere d\'occhio</h5><div class="chips">' + [lb.hp, lb.en, lb.mo, lb.food].map((x) => '<span class="chip dim">' + esc(x) + '</span>').join('') + (m ? '<span class="chip st">' + esc(m.name) + '</span>' : '') + '</div></div></div></div></section>' : '';
    const arms = t.lex.arma.slice(0, 10).map((x) => '<li class="arm">' + ATL.pic(t.id, 'armi', x, t.hue) + '<span>' + esc(capFirst(stripArt(x))) + '</span></li>').join('');
    const baseKeys = new Set(t.lex.arma.map(ATL.weaponKey));
    const extraArms = [...new Set((D.world?.compile(t)?.items || []).filter(it => it.type === 'arma').map(it => ATL.weaponBaseName(it.name)))].filter(name => !baseKeys.has(ATL.weaponKey(name)));
    const moreArms = extraArms.length ? '<details class="weapon-more"><summary>Altri modelli dell’arena · ' + extraArms.length + '</summary><ul class="rack">' + extraArms.map(name => '<li class="arm">' + ATL.pic(t.id, 'armi', name, t.hue) + '<span>' + esc(capFirst(stripArt(name))) + '</span></li>').join('') + '</ul><p class="help">Le varianti conservano l’immagine del modello; qualità, impugnatura e provenienza sono indicate nello zaino.</p></details>' : '';
    const beasts = t.lex.mostro.map((x, i) => '<article class="wanted" style="--r:' + ((i % 2 ? 1 : -1) * (1 + i % 3)) + 'deg">' + ATL.pic(t.id, 'pericoli', x, t.hue) + '<div class="wd-body"><span class="wd-tag">' + (t.soft ? 'Attenzione' : 'Pericolo') + '</span><h4>' + esc(capFirst(stripArt(x))) + '</h4></div></article>').join('');
    return chHead('Il campo di gioco', plural(Z.length, 'zona', 'zone') + ' collegate da passaggi. Gli spostamenti consumano energia e gli incontri richiedono la presenza nello stesso luogo. Le zone ricche aiutano a trovare cibo; di notte il riparo e i compagni presenti favoriscono il recupero. Gli imprevisti locali coinvolgono chi è sul posto e possono riemergere nei dialoghi delle fasi successive.') +
      '<div class="zboard">' + zones + '</div>' + plaque +
      '<div class="dx-split"><section class="arsenal"><div class="ch-sub"><h4>' + (t.soft ? 'Armi improprie' : 'Armeria') + '</h4><p>' + (t.soft ? 'Con queste si fanno fuori i rivali, senza versare sangue.' : (t.id === 'cyberpunk' ? 'Si raccolgono in giro, si rubano agli altri o arrivano dai fixer. Gli impianti, una volta installati, non passano di mano.' : 'Si raccolgono in giro, si rubano agli altri o arrivano dagli sponsor.')) + '</p></div><ul class="rack">' + arms + '</ul>' + moreArms + '</section>' +
      '<section class="bestiary"><div class="ch-sub"><h4>' + (t.soft ? 'Da evitare' : 'Pericoli') + '</h4><p>' + (t.soft ? 'Girano per i corridoi: chi resta da solo rischia di finire nei guai.' : 'Di notte attaccano chi dorme da solo, soprattutto nelle zone pericolose.') + '</p></div><div class="wanted-grid">' + beasts + '</div></section></div>';
  }

  /* ----- Clima: ogni meteo con i suoi effetti veri ----- */
  function fxChips(fx, m) {
    const out = [], add = (txt, tone) => out.push('<li class="fx ' + tone + '">' + (tone === 'good' ? '+' : tone === 'bad' ? '−' : '•') + ' ' + txt + '</li>');
    const f = fx || {};
    if (f.forage) f.forage > 1 ? add('Più cibo da trovare', 'good') : add('Cibo più scarso', 'bad');
    if (f.food) f.food > 1 ? add('La fame cresce in fretta', 'bad') : add('La fame si sente meno', 'good');
    if (f.en) f.en > 1 ? add('Si fa più fatica', 'bad') : add('Ci si riposa meglio', 'good');
    if (f.heal) f.heal > 1 ? add('Le ferite guariscono meglio', 'good') : add('Le ferite guariscono peggio', 'bad');
    if (f.lethal) f.lethal > 1 ? add('Scontri più letali', 'bad') : add('Scontri meno letali', 'good');
    if (f.stl) f.stl > 1 ? add('Agguati più facili', 'neutral') : add('Difficile nascondersi', 'neutral');
    if (f.beast) f.beast > 1 ? add('Pericoli più attivi', 'bad') : add('Pericoli più tranquilli', 'good');
    if (f.trap) add(f.trap > 1 ? 'Trappole più efficaci' : 'Trappole meno efficaci', 'neutral');
    if (f.fame) f.fame > 1 ? add('Più attenzione del pubblico', 'good') : add('Il pubblico guarda altrove', 'neutral');
    if (f.storm) add('Tempesta nelle zone aperte', 'bad');
    // un indicatore che non cala da solo, con il meteo favorevole sale solo più piano
    if (f.pr && m) f.pr > 0 ? add(m.name + ' in salita', 'bad') : add(m.noDecay ? m.name + ' sale più piano' : m.name + ' in calo', 'good');
    if (f.tb) Object.entries(f.tb).forEach(([a, v]) => add('Prove di ' + (ECO.attrNames[a] || a) + (v > 0 ? ' più facili' : ' più difficili'), v > 0 ? 'good' : 'bad'));
    return out.length ? '<ul class="fxs">' + out.join('') + '</ul>' : '<ul class="fxs"><li class="fx neutral">• Nessun effetto particolare</li></ul>';
  }
  function chClimate(t) {
    const A = arenaOf(t.id);
    const cards = (A.meteo || []).map((w, i) => '<article class="wxc" style="--i:' + i + '">' + ATL.pic(t.id, 'meteo', w.n, t.hue, { extra: w.d }) + '<div class="wxc-body"><h4>' + esc(w.n) + '</h4><p>' + esc(w.d) + '</p>' + fxChips(w.fx, A.meter) + '</div></article>').join('');
    return chHead('Il meteo dell\'arena', 'Ogni giorno il cielo può cambiare. Ecco cosa può capitare e cosa cambia davvero per i concorrenti.') + '<div class="wx-board">' + (cards || '<p class="help">In questa arena il tempo non cambia mai.</p>') + '</div>';
  }

  /* ----- Minacce: i disastri e i tre destini ----- */
  const dzList = (t) => L.buildPools(t, [], S.settings.adult && !t.noAdult).disasters;
  function sampleName(text, t) {
    const who = S.cast[0] || { name: 'Alfa', gender: 'F' }, other = S.cast[1] || { name: 'Beta' };
    return esc(L.renderSample(text, t.id, who.gender || 'M')).replace(/\bAlfa\b/g, '<b>' + esc(who.name) + '</b>').replace(/\bBeta\b/g, '<b>' + esc(other.name) + '</b>');
  }
  function fates(d, t) {
    const pick = (c) => d.out.find((o) => o.cat === c);
    const dead = pick('death'), hurt = pick('hurt'), safe = pick('none');
    const st = hurt && (hurt.fx || []).find((f) => f.t === 'status');
    const row = (cls, icon, label, o) => o ? '<li class="fate ' + cls + '"><span class="fi" aria-hidden="true">' + icon + '</span><div><b>' + label + '</b><p>' + sampleName(o.text, t) + '</p></div></li>' : '';
    return '<ol class="fates">' +
      row('f-dead', '✕', t.soft ? 'Fuori dai giochi' : 'Non sopravvive', dead) +
      row('f-hurt', '!', 'Ne esce ' + (st ? (L.STATUS_LABEL[st.s] || st.s).toLowerCase() : 'malconcio'), hurt) +
      row('f-safe', '✓', 'Si salva', safe) + '</ol>';
  }
  function dzCard(d, i, t) {
    const open = dzOpen === d.n;
    return '<article class="dzc' + (open ? ' open' : '') + '" style="--i:' + i + '">' +
      '<button type="button" class="dzc-btn" data-dz="' + esc(d.n) + '" aria-expanded="' + open + '">' + ATL.pic(t.id, 'disastri', d.n, t.hue, { extra: d.intro }) +
      '<span class="dzc-txt"><b>' + esc(d.n) + '</b><span>' + esc(d.intro || '') + '</span><em>' + (open ? 'Chiudi' : 'Vedi come può finire') + '</em></span></button>' +
      (open ? '<div class="dzc-more">' + fates(d, t) + '</div>' : '') + '</article>';
  }
  function dzGrid(t) {
    const all = dzList(t), q = norm(dzQuery.trim());
    const list = q ? all.filter((d) => norm(d.n + ' ' + (d.intro || '')).includes(q)) : all;
    const shown = q || dzAll ? list : list.slice(0, 9);
    return '<div class="dz-board">' + (shown.map((d, i) => dzCard(d, i, t)).join('') || '<p class="help">Nessun disastro corrisponde a «' + esc(dzQuery.trim()) + '».</p>') + '</div>' +
      (!q && !dzAll && list.length > 9 ? '<div class="dz-more"><button type="button" class="btn" data-dz-all>Mostra tutti i ' + list.length + ' disastri</button></div>' : '');
  }
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function chThreats(t) {
    return chHead('I disastri', 'Quando arriva un disastro, ognuno può ' + (t.soft ? 'finire fuori dai giochi' : 'morire') + ', uscirne malconcio o salvarsi: decidono caratteristiche, oggetti e un po\' di fortuna. Tocca un disastro per vedere i tre destini.',
      '<label class="dz-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input type="search" id="dzSearch" placeholder="Cerca un disastro" aria-label="Cerca tra i disastri" autocomplete="off" value="' + esc(dzQuery) + '"></label>') +
      '<div id="dzWrap">' + dzGrid(t) + '</div>';
  }

  /* ----- Zaino: inventario a caselle con la scheda dell'oggetto ----- */
  function bagNames(t) {
    const names = Object.assign({}, (ITM.names || {})._ || {}, (ITM.names || {})[t.id] || {});
    const lex = Object.assign({}, D.lexDefault || {}, t.lex || {});
    (D.packs || []).forEach((pk) => { if (pk.lex && (pk.theme === t.id)) Object.assign(lex, pk.lex); });
    return (k) => (names[k] || (k === 'med' ? ['un kit medico'] : k === 'trap' ? ['una trappola'] : lex[k]) || []).slice(0, 4).map((x) => capFirst(stripArt(x)));
  }
  const itemType = (t, k) => (t.soft && (ITM.typesSoft || {})[k]) || ITM.types[k] || { label: k, desc: '' };
  function bagDetail(t) {
    const ty = itemType(t, invSel), ex = bagNames(t)(invSel);
    return '<div class="inv-art">' + ATL.pic(t.id, 'oggetti', invSel, t.hue) + '</div><div class="inv-txt"><span class="dx-kicker">Nello zaino</span><h4>' + esc(ty.label) + '</h4>' +
      (ex.length ? '<div class="inv-ex"><span>In questa arena</span><div class="chips">' + ex.map((x) => '<span class="chip">' + esc(x) + '</span>').join('') + '</div></div>' : '') + '<p>' + esc(ty.desc) + '</p></div>';
  }
  function chBag(t) {
    const slots = (ITM.order || []).map((k, i) => '<button type="button" class="slot" data-inv="' + k + '" aria-pressed="' + (invSel === k) + '" style="--i:' + i + '">' + ATL.pic(t.id, 'oggetti', k, t.hue) + '<span>' + esc(itemType(t, k).label) + '</span></button>').join('');
    return chHead('Lo zaino', (ITM.order || []).length + ' tipi di oggetto, ognuno con nomi propri in questa arena. ' + (t.soft ? 'Aiutano a restare in gara' : 'Possono decidere uno scontro') + ': si trovano, si scambiano e si rubano.') +
      '<div class="inv"><div class="inv-grid" role="group" aria-label="Oggetti">' + slots + '</div><div class="inv-detail" id="invDetail" aria-live="polite">' + bagDetail(t) + '</div></div>';
  }

  /* ----- Anteprima: una mini diretta ----- */
  function chSample(t) {
    let evs = [];
    try {
      const cast = (S.cast.length >= 4 ? S.cast.slice(0, 8) : L.randomCast(8, 'anteprima', 2));
      const r = L.simulate({ cast, theme: t.id, seed: 'anteprima-' + t.id + (sampleN ? '-' + sampleN : ''), difficulty: 'normale', teamsAllied: false });
      const all = r.phases.flatMap((p) => p.events).filter((e) => !e.note);
      // un'uscita di scena, un'alleanza, un oggetto; se uno manca il posto lo prende il primo fatto che resta
      const scelti = [], uno = () => true;
      for (const f of [(e) => e.cat === 'kill' || e.cat === 'death', (e) => e.cat === 'ally', (e) => e.cat === 'item' || e.cat === 'none', uno, uno, uno]) { const e = scelti.length < 3 && all.find((x) => !scelti.includes(x) && f(x)); if (e) scelti.push(e); }
      evs = all.filter((e) => scelti.includes(e)).map((e) => evHTML(e, r.tributes, t, false, true));
    } catch (e) { evs = []; }
    return chHead('Un assaggio', S.cast.length >= 4 ? 'Tre momenti da una partita breve con i primi concorrenti del tuo cast.' : 'Tre momenti da una partita breve con concorrenti casuali.') +
      '<div class="tv"><div class="tv-top"><span class="onair"><span class="rec"></span>In diretta</span><span class="tv-arena">' + ART.icon(t.id, 14) + ' ' + esc(t.name) + '</span></div>' +
      '<div class="tv-feed">' + (evs.length ? evs.map((h, i) => h.replace('class="ev', 'style="--d:' + (i * 420) + 'ms" class="ev in')).join('') : '<p class="help">Nessun assaggio disponibile per questa arena.</p>') + '</div>' +
      '<div class="tv-actions"><button class="btn primary sm" type="button" data-sample-again><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>Un altro assaggio</button></div></div>';
  }

  function showChapter(k, focus) {
    dxCh = k; const t = THEMES[S.settings.theme];
    $$('#arenaPreview [data-dx]').forEach((b) => { const on = b.dataset.dx === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: AN.reduced ? 'auto' : 'smooth' }); });
    $$('#arenaPreview .dx-panel').forEach((p) => { const on = p.id === 'dxp-' + k; p.hidden = !on; p.innerHTML = on ? chapter(k, t) : ''; });
  }
  function refreshThreats(focusSel) {
    const w = $('#dzWrap'); if (!w) return;
    w.innerHTML = dzGrid(THEMES[S.settings.theme]);
    if (focusSel) { const el = w.querySelector(focusSel); if (el) el.focus({ preventScroll: true }); }
  }
  $('#arenaPreview').addEventListener('click', (e) => {
    const t = THEMES[S.settings.theme];
    const ch = e.target.closest('[data-dx]'); if (ch) return showChapter(ch.dataset.dx);
    const dz = e.target.closest('[data-dz]');
    if (dz) {
      dzOpen = dzOpen === dz.dataset.dz ? null : dz.dataset.dz; refreshThreats('[data-dz="' + CSS.escape(dz.dataset.dz) + '"]');
      const card = $('#dzWrap .dzc.open'); if (card) { if (!AN.reduced) card.querySelector('.dzc-more').animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }], { duration: 180, easing: 'steps(4, jump-end)' }); card.scrollIntoView({ block: 'nearest', behavior: AN.reduced ? 'auto' : 'smooth' }); }
      return;
    }
    if (e.target.closest('[data-dz-all]')) { const n = $$('#dzWrap .dzc-btn').length; dzAll = true; refreshThreats(); const b = $$('#dzWrap .dzc-btn')[n]; if (b) b.focus({ preventScroll: true }); return; }
    const sl = e.target.closest('[data-inv]');
    if (sl) {
      invSel = sl.dataset.inv; $$('#arenaPreview [data-inv]').forEach((b) => b.setAttribute('aria-pressed', b === sl));
      const d = $('#invDetail'); d.innerHTML = bagDetail(t);
      if (!AN.reduced) d.animate([{ transform: 'translate(10px, -7px) rotate(1.4deg)', easing: 'steps(1, jump-end)' }, { transform: 'translate(-4px, 3px)', easing: 'steps(1, jump-end)' }, { transform: 'none' }], { duration: 170 });
      if (matchMedia('(max-width: 760px)').matches) d.scrollIntoView({ block: 'nearest', behavior: AN.reduced ? 'auto' : 'smooth' });
      return;
    }
    if (e.target.closest('[data-sample-again]')) { sampleN++; showChapter('anteprima'); const b = $('#arenaPreview [data-sample-again]'); if (b) b.focus(); }
  });
  $('#arenaPreview').addEventListener('input', (e) => { if (e.target.id === 'dzSearch') { dzQuery = e.target.value; dzOpen = null; refreshThreats(); } });
  $('#arenaPreview').addEventListener('keydown', (e) => {
    const tb = e.target.closest('[data-dx]'); if (!tb || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const ks = CHAPTERS.map((x) => x[0]), i = ks.indexOf(tb.dataset.dx);
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? ks.length - 1 : (i + (e.key === 'ArrowLeft' ? -1 : 1) + ks.length) % ks.length;
    e.preventDefault(); showChapter(ks[n], true);
  });
  function renderStartSum() {
    const t = THEMES[S.settings.theme];
    $('#startSum').innerHTML = '<span class="ss-icon" aria-hidden="true">' + ART.icon(t.id, 20) + '</span><span class="ss-text"><b>' + esc(t.name) + '</b><span class="ss-chips"><span>' + plural(S.cast.length, 'concorrente', 'concorrenti') + '</span><span>' + esc(difficultyCopy(S.settings.difficulty, t)[1]) + '</span><span>Fino a ' + plural(S.settings.maxDays, 'giorno', 'giorni') + '</span>' + (S.settings.adult && !t.noAdult ? '<span class="tag18">18+</span>' : '') + '</span></span>';
    $('#startMsg').textContent = S.cast.length < 2 ? 'Servono almeno 2 concorrenti: aggiungili nella sezione Concorrenti, oppure prova una partita lampo.' : '';
    $('#btnStart').disabled = S.cast.length < 2;
  }
  $('#themeList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-theme]'); if (!b) return;
    S.settings.theme = b.dataset.theme; save(); setHue(S.settings.theme);
    $$('#themeList [data-theme]').forEach((x) => x.setAttribute('aria-checked', x === b));
    radioFocus($('#themeList'));
    zonaScelta = null; renderArenaNome(); renderDifficulty(); renderPreview(); renderStartSum(); renderCustomForm(); renderCustomList(); renderAdult();
    centerPoster(b, true); ponte('arena', S.settings.theme);
  });
  // sul telefono le locandine scorrono in orizzontale: la scelta resta al centro
  function centerPoster(el, smooth) {
    const box = $('#themeList'); if (!el || box.scrollWidth <= box.clientWidth + 2) return;
    box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2, behavior: smooth && !AN.reduced ? 'smooth' : 'auto' });
  }
  $('#diffSeg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.settings.difficulty = b.dataset.v; save(); $$('#diffSeg button').forEach((x) => x.setAttribute('aria-checked', x === b)); radioFocus($('#diffSeg')); renderStartSum(); });
  $('#maxDays').addEventListener('input', (e) => { S.settings.maxDays = +e.target.value; $('#maxDaysOut').textContent = e.target.value; rangeFill(e.target); save(); renderStartSum(); });
  function rangeFill(r) { r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); }
  $('#seed').addEventListener('input', (e) => { S.settings.seed = e.target.value.slice(0, 60); save(); });
  $('#seedNew').addEventListener('click', () => { S.settings.seed = newSeed(); $('#seed').value = S.settings.seed; save(); });
  $('#teamsAllied').addEventListener('change', (e) => { S.settings.teamsAllied = e.target.checked; save(); });
  const RITMO_HELP = { spettatore: 'Guardi e basta: nessuna pausa, solo i doni quando vuoi tu.', giocatore: 'Alleni un concorrente: ogni mattina un ordine e una puntata, più i doni quando vuoi.', regista: 'Come Giocatore, con le puntate anche al tramonto.' };
  function renderRitmo() { const r = S.settings.ritmo || 'giocatore'; $$('#ritmoSeg button').forEach((b) => { b.setAttribute('aria-checked', String(b.dataset.v === r)); b.setAttribute('aria-pressed', String(b.dataset.v === r)); }); $('#ritmoHelp').textContent = RITMO_HELP[r] || ''; if (!PT) $('#ritmoSeg').closest('.field').hidden = true; }
  $('#ritmoSeg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.settings.ritmo = b.dataset.v; save(); renderRitmo(); });
  function renderAdult() {
    const t = THEMES[S.settings.theme], pt = COUNTS.perTheme[t.id];
    $('#adult').checked = !!S.settings.adult && !t.noAdult; $('#adultConfirm').hidden = true;
    $('#adultBox').classList.toggle('off', !!t.noAdult);
    $('#adult').disabled = !!t.noAdult;
    $('#adultNote').textContent = t.noAdult ? 'Non disponibili nel Liceo: i personaggi sono studenti.' :
      'Violenza esplicita, linguaggio volgare, alcol e sostanze, allusioni sessuali tra adulti. In questa arena: ' + pt.adultEvents + ' eventi e ' + pt.adultDisasters + ' disastri in più.';
  }
  $('#adult').addEventListener('change', (e) => {
    if (e.target.checked) { e.target.checked = false; $('#adultConfirm').hidden = false; $('#adultYes').focus(); return; }
    S.settings.adult = false; save(); rifaiArena();
  });
  $('#adultYes').addEventListener('click', () => { S.settings.adult = true; save(); rifaiArena(); toast('Contenuti 18+ attivi per le prossime partite.'); });
  $('#adultNo').addEventListener('click', () => { $('#adultConfirm').hidden = true; });
  $('#teamWin').addEventListener('change', (e) => { S.settings.teamWin = e.target.checked; save(); if (e.target.checked && nTeams() < 2) toast('Con una sola squadra la vittoria di squadra finisce subito: dividi il cast in più squadre.'); });

  // eventi personalizzati
  const PH_LABEL = { tutte: 'Sempre', b: 'Inizio', d: 'Giorno', n: 'Notte', f: 'Festino' };
  function renderCustomForm() {
    const soft = !!THEMES[S.settings.theme].soft;
    $('#cKillerLabel').textContent = soft ? 'Chi elimina' : 'Chi uccide';
    $('#cDiesLabel').textContent = soft ? 'Chi viene eliminato' : 'Chi muore';
    const n = +$('#cN').value, ls = 'ABCD'.slice(0, n).split('');
    const prevDies = $$('#cDies input:checked').map((x) => x.value), prevK = $('#cKiller').value;
    $('#cDies').innerHTML = ls.map((l) => '<label for="cd-' + l + '"><input type="checkbox" id="cd-' + l + '" value="' + l + '"' + (prevDies.includes(l) ? ' checked' : '') + '>' + l + '</label>').join('');
    $('#cKiller').innerHTML = '<option value="">Nessuno</option>' + ls.map((l) => '<option' + (prevK === l ? ' selected' : '') + '>' + l + '</option>').join('');
    updatePreview();
  }
  const readCustom = () => ({ phase: $('#cPhase').value, n: +$('#cN').value, text: $('#cText').value.trim(), dies: $$('#cDies input:checked').map((x) => x.value), killer: $('#cKiller').value });
  function validateCustom(c) {
    if (record(c) && c.raw != null) {
      if (!['tutte', 'b', 'd', 'n', 'f'].includes(c.phase == null ? 'tutte' : c.phase)) return 'La fase dell\'evento non è valida.';
      try { L.parseLine(L.customToLine(c), 'custom'); return null; } catch (e) { return e.message; }
    }
    if (!record(c) || typeof c.text !== 'string' || !c.text.trim()) return 'Scrivi il testo dell\'evento.';
    if (c.text.trim().length > 240) return 'Il testo dell\'evento può contenere al massimo 240 caratteri.';
    const n = c.n == null ? 1 : +c.n;
    if (!Number.isInteger(n) || n < 1 || n > 4) return 'Scegli da 1 a 4 concorrenti per l\'evento.';
    const phase = c.phase == null ? 'tutte' : c.phase;
    if (!['tutte', 'b', 'd', 'n', 'f'].includes(phase)) return 'La fase dell\'evento non è valida.';
    const letters = 'ABCD'.slice(0, n).split(''), dies = c.dies == null ? [] : c.dies, killer = c.killer == null ? '' : c.killer;
    if (!Array.isArray(dies) || dies.some((x) => !letters.includes(x)) || new Set(dies).size !== dies.length) return 'Indica solo concorrenti presenti nell\'evento, una volta ciascuno, tra chi muore.';
    if (killer !== '' && !letters.includes(killer)) return 'Chi uccide deve essere uno dei concorrenti dell\'evento.';
    for (const l of letters) if (!c.text.includes('{' + l + '}')) return 'Con ' + n + ' concorrenti il testo deve nominare anche {' + l + '}.';
    if (killer && !dies.filter((x) => x !== killer).length) return 'Hai scelto chi uccide: indica anche chi muore.';
    if (killer && dies.includes(killer)) return 'Chi uccide non può morire nello stesso evento.';
    try { L.parseLine(L.customToLine(Object.assign({}, c, { n, dies, killer })), 'custom'); } catch (e) { return e.message; }
    return null;
  }
  function updatePreview() {
    const c = readCustom();
    if (!c.text) { $('#cPreview').textContent = 'L\'anteprima apparirà qui mentre scrivi.'; return; }
    try { $('#cPreview').innerHTML = L.previewCustom(c, S.settings.theme); } catch (e) { $('#cPreview').textContent = e.message; }
  }
  function renderCustomList() {
    $('#customCount').textContent = S.custom.length ? '· ' + S.custom.length : '';
    $('#cList').innerHTML = S.custom.length
      ? S.custom.map((c) => '<div class="citem" data-id="' + esc(c.id) + '"><span class="tag">' + PH_LABEL[c.phase] + ' · ' + c.n + (c.raw ? ' · avanzato' : c.dies.length ? (THEMES[S.settings.theme].soft ? ' · con eliminazioni' : ' · letale') : '') + '</span><span class="txt">' + esc(c.text) + '</span><button class="btn sm" type="button" data-act="cedit">Modifica</button><button class="btn sm" type="button" data-act="cdup">Duplica</button><button class="x" type="button" data-act="cdel" aria-label="Elimina evento">✕</button></div>').join('')
      : '<p class="help">Nessun evento personalizzato. Gli eventi del modulo semplice hanno peso doppio; nell’editor avanzato puoi scegliere il peso.</p>';
    if (typeof studio !== 'undefined' && studio) studio.previewAdvanced();
  }
  $('#cN').addEventListener('change', renderCustomForm);
  ['cText', 'cKiller', 'cPhase'].forEach((id) => $('#' + id).addEventListener('input', updatePreview));
  $('#cDies').addEventListener('change', updatePreview);
  $('#cAdd').addEventListener('click', () => {
    const c = readCustom(), err = validateCustom(c);
    if (err) { $('#cMsg').textContent = err; return; }
    S.custom.push(sanitizeCustom(c)); save();
    $('#cText').value = ''; $('#cMsg').textContent = 'Evento aggiunto.';
    renderCustomList(); updatePreview();
  });
  $('#cList').addEventListener('click', (e) => { const b = e.target.closest('[data-act="cdel"]'); if (!b) return; S.custom = S.custom.filter((c) => c.id !== b.closest('.citem').dataset.id); save(); renderCustomList(); });

  // avvio
  function simulationBusy(busy) {
    $('#simProgress').hidden = !busy;
    $('main').setAttribute('aria-busy', busy);
    $$('#btnStart, #quickPlay, #rAgain, button[data-quick]').forEach((b) => { b.disabled = busy || b.id === 'btnStart' && S.cast.length < 2; });
  }
  $('#cancelSim').addEventListener('click', () => { runGeneration++; if (RUNNER) RUNNER.cancel(); simulationBusy(false); toast('Calcolo annullato.'); });
  async function runSim(cfg) {
    const daStanza = runSim.daStanza; runSim.daStanza = false; if (!daStanza) lasciaStanza();
    const generation = ++runGeneration;
    if (typeof studio !== 'undefined' && studio) studio.beforeSimulation();
    if (RUNNER) RUNNER.cancel(); stopPlay(); simulationBusy(true);
    let result;
    try { result = RUNNER ? await RUNNER.simulate(cfg) : L.simulate(cfg); }
    catch (e) { runSim.festa = null; runSim.pre = null; runSim.condivisa = false; if (generation === runGeneration && e.name !== 'AbortError') toast('Simulazione non riuscita: ' + e.message); return false; }
    finally { if (generation === runGeneration) simulationBusy(false); }
    if (generation !== runGeneration) return false;
    SIM = result;
    BY = Object.fromEntries(SIM.tributes.map((t) => [t.id, t]));
    S.run = { cfg, phase: 0, seen: 0, gioco: PT && !runSim.condivisa ? PT.nuovo(runSim.pre) : null, condivisa: !!runSim.condivisa || undefined }; runSim.pre = null; runSim.condivisa = false; lastRendered = -1;
    if (S.run.gioco && runSim.festa) S.run.gioco.festa = runSim.festa;
    runSim.festa = null;
    if (S.run.gioco && runSim.firstOrder && S.run.gioco.mentore) { const g = S.run.gioco, ev = SIM.phases[0].events.find((e) => e.mentor && e.ids[0] === g.mentore); g.ordini.push({ fase: 0, cosa: runSim.firstOrder, obeys: !!(ev && ev.obeys) }); }
    runSim.firstOrder = null;
    const run = S.run, stored = persistRun(run, SIM);
    if (typeof studio !== 'undefined' && studio) studio.recordResult(cfg, SIM, run.replayId, stored);
    save();
    runSim.nuova = SIM; // la scena apre con l'arrivo dei concorrenti
    if (location.hash === '#diretta') route(); else location.hash = '#diretta';
    return true;
  }
  function startRun(seed) {
    lasciaStanza(); // prima dei cartelli: la stanza non deve cambiare partita mentre si sceglie chi allenare
    if (S.cast.length < 2) { toast('Servono almeno 2 concorrenti.'); location.hash = '#cast'; return; }
    S.cast.forEach((t, i) => { if (!t.name.trim()) t.name = 'Concorrente ' + (i + 1); });
    S.settings.seed = seed || S.settings.seed || newSeed();
    const cfg = currentConfiguration();
    if (startRun.memoria) { cfg.memoria = startRun.memoria; cfg.edizione = startRun.memoria.edizione; startRun.memoria = null; }
    preGame(cfg).then((pre) => { if (pre === false) return; if (pre) { runSim.pre = pre; if (pre.interviste.length) cfg.interviste = pre.interviste; } runSim(cfg); });
  }
  /* ---------- prima dei giochi: il concorrente da allenare e la sua intervista ---------- */
  async function preGame(cfg) {
    if (!PT || S.settings.ritmo === 'spettatore') return null;
    const cast = cfg.cast;
    const m = await PT.chiedi({ kicker: 'Prima dei giochi', title: 'Chi vuoi allenare?', text: 'Sarai il suo mentore: ogni mattina potrai dargli un ordine, e le puntate partiranno da lui.', grid: true, cls: 'sc-pick',
      options: cast.map((t) => ({ value: t.id, html: avHTML(t) + '<b class="sc-l">' + esc(t.name) + '</b><small class="sc-s">Squadra ' + t.team + '</small>' })), skip: 'Nessuno, guardo e basta' });
    if (!m) return { mentore: null, interviste: [] };
    const t = cast.find((x) => x.id === m.value), eff = [];
    for (let k = 0; k < PT.INTERVISTA.length; k++) {
      const Q = PT.INTERVISTA[k];
      const r = await PT.chiedi({ kicker: 'Intervista · ' + (k + 1) + ' di ' + PT.INTERVISTA.length, title: Q.q, faces: avHTML(t), text: '<b>' + esc(t.name) + '</b> risponde come decidi tu.', cls: 'sc-interview',
        options: Q.a.map(([label, v, sub]) => ({ value: v, label: '«' + label + '»', sub })), skip: 'Salta l’intervista' });
      if (!r) break;
      if (r.value === 'legame') {
        const mates = cast.filter((x) => x.id !== t.id && x.team === t.team), pool = mates.length ? mates : cast.filter((x) => x.id !== t.id);
        const u = pool[(cfg.seed.length + k) % pool.length]; if (u) eff.push('legame:' + u.id);
      } else if (!eff.includes(r.value)) eff.push(r.value);
    }
    // il primo ordine vale già per l'apertura: chi alleni non deve cadere prima che tu possa fare qualcosa
    const go0 = await PT.chiedi({ kicker: 'Al via', title: 'Il primo consiglio a ' + t.name, faces: avHTML(t), text: 'L’apertura è il momento più pericoloso. Cosa deve fare appena suona il segnale?', cls: 'sc-mentor',
      options: [['nasconditi', 'Scappa subito', 'Lontano dalla mischia'], ['caccia', 'Prendi un’arma', 'Lotta per il bottino'], ['alleati', 'Trova un alleato', 'Insieme si resiste'], ['provviste', 'Arraffa le provviste', 'Cibo e zaino, poi via']].map(([value, label, sub]) => ({ value, label, sub })), skip: 'Lascia decidere a ' + himHer(t) });
    if (go0) { cfg.interventi = [{ fase: 0, tipo: 'ordine', chi: t.id, cosa: go0.value }]; runSim.firstOrder = go0.value; }
    return { mentore: t.id, interviste: eff.length ? [{ chi: t.id, effetti: eff }] : [] };
  }
  function currentConfiguration() { return { cast: JSON.parse(JSON.stringify(S.cast)), theme: S.settings.theme, difficulty: S.settings.difficulty, seed: S.settings.seed || newSeed(), maxDays: S.settings.maxDays, teamsAllied: S.settings.teamsAllied, teamWin: S.settings.teamWin, custom: JSON.parse(JSON.stringify(S.custom)), adult: !!S.settings.adult, initialRelations: L.normalizeInitialRelations(S.initialRelations, S.cast) }; }
  $('#btnStart').addEventListener('click', () => startRun());

  /* =============== DIRETTA =============== */
  function evHTML(e, tributes, theme, anim, plain, delay) {
    const by = tributes ? Object.fromEntries(tributes.map((t) => [t.id, t])) : BY;
    if (e.note) return '<div class="ev note' + (e.meteo ? ' meteo' : '') + (e.regia ? ' ev-regia rg-' + e.regia : '') + (anim ? ' in' : '') + '" style="--d:' + (delay || 0) + 'ms"><span class="note-ic" aria-hidden="true">' + (e.meteo ? '<svg viewBox="0 0 24 24"><path d="M7 17.5h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 9.6 4 4 0 0 0 7 17.5z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 16 0 8 8 0 0 0-16 0zM12 8v5M12 16v.5"/></svg>') + '</span><p>' + e.html + '</p></div>';
    const cat = e.cat || 'none';
    const lbl = CAT[cat][theme.soft ? 1 : 0];
    const avs = '<span class="avs">' + e.ids.slice(0, 4).map((id) => avHTML(by[id], { dead: e.deaths.includes(id), btn: !plain })).join('') + '</span>';
    const chip = lbl ? '<span class="cat">' + IC[cat] + (e.deaths.length > 1 && (cat === 'kill' || cat === 'death') ? e.deaths.length + ' ' + (theme.soft ? 'fuori' : 'morti') : lbl) + '</span>' : '';
    const fix = (h) => (plain ? h.replace(/<b class="nm"[^>]*>/g, '<b>') : linkify(h));
    const why = e.duel ? 'Confronto di ' + esc(ATTRN[e.duel.attr] || e.duel.attr) + ' · ' + esc(by[e.duel.a].name) + ' ' + e.duel.left + ' / ' + esc(by[e.duel.b].name) + ' ' + e.duel.right : e.test ? (e.intrigue ? 'Piano rivelato · ' : '') + '<span title="Tiro ' + e.test.roll + ' contro soglia ' + e.test.dc + '">Prova di ' + esc(ATTRN[e.test.attr] || e.test.attr) + ' · <span class="dice"><span class="roll">' + e.test.roll + '</span>/' + e.test.dc + '</span> · ' + (e.test.pass ? 'superata' : 'fallita') + '</span>' : e.sponsor ? 'Sponsor' : e.whyTxt ? esc(e.whyTxt) : whyLabel(e, theme);
    const echo = ((e.echo || []).length ? '<ul class="echo">' + e.echo.map((x) => '<li class="' + (x.cls || '') + '">' + fix(x.html) + '</li>').join('') + '</ul>' : '') +
      (e.reason ? '<details class="event-reason"><summary>Il contesto</summary><p>' + esc(e.reason) + '</p></details>' : '');
    const pin = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a4.5 4.5 0 0 0-4.5 4.5C3.5 9.5 8 14.5 8 14.5S12.5 9.5 12.5 6A4.5 4.5 0 0 0 8 1.5zm0 6.2a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4z"/></svg>';
    // il luogo è un comando: riporta la camera su quel fatto (o, senza 3D, apre la sua zona sulla mappa)
    const zona=e.place&&e.place.zone!=null?pin+esc(capFirst(stripArt(theme.lex.luogo[e.place.zone]||'Zona'))):'';
    const place=e.place?(!zona?'<span class="event-place">'+pin+'Zone diverse</span>':plain||tributes?'<span class="event-place">'+zona+'</span>':'<button type="button" class="event-place" data-guarda="'+e.place.seq+'" title="Rivedi nell\'arena">'+zona+'</button>'):'';
    return '<div class="ev c-' + cat + (!tributes && (S.followed || []).some((id) => e.ids.includes(id)) ? ' followed' : '') + (e.deaths.length ? ' lethal' : '') + (e.dono ? ' ev-dono' : '') + (e.mentor ? ' ev-mentor ' + (e.obeys ? 'ev-ok' : 'ev-ko') : '') + (anim ? ' in fx-' + cat + (e.sponsor ? ' fx-sponsor' : '') : '') + '"'+(e.place?' data-map-step="'+e.place.seq+'"':'')+' style="--cc:var(--c-' + cat + ');--d:' + (delay || 0) + 'ms">' + avs + '<div class="evbody">' + (chip || place ? '<div class="ev-meta">' + chip + place + '</div>' : '') + (why ? '<span class="why' + (e.test ? (e.test.pass ? ' ok' : ' ko') : '') + '">' + why + '</span>' : '') + '<p>' + fix(e.html) + '</p>' + echo + '</div><span class="ev-mark" aria-hidden="true">' + (IC[cat] || '') + '</span></div>';
  }
  function timelineHTML(P, i, seenAt, hideFuture) {
    const theme = resultTheme(SIM), groups = [];
    P.forEach((p, k) => {
      if (hideFuture && k > seenAt + 1) return;
      const masked = hideFuture && k > seenAt, inf = phaseInfo(P, k, theme, true);
      const key = masked ? 'next' : inf.group.key, label = masked ? 'Da scoprire' : inf.group.label;
      let g = groups.find((x) => x.key === key); if (!g) groups.push((g = { key, label, ks: [] })); g.ks.push(k);
    });
    return groups.map((g) => '<div class="tday' + (g.key === 'finale' ? ' tfin' : g.key === 'next' ? ' tnext' : '') + (g.ks.includes(i) ? ' tcur' : '') + '"><span class="tdl">' + esc(g.label) + '</span><div>' + g.ks.map((k) => {
      const p = P[k]; const dn = p.kind === 'fallen' ? p.deaths.length : p.events.reduce((s, e) => s + e.deaths.length, 0);
      const seen = k <= (seenAt || 0);
      const hidden = hideFuture && !seen, title = hidden ? 'Prossima fase' : phaseInfo(P, k, theme, true).short;
      return '<button type="button" class="tph k-' + p.kind + (k === i ? ' cur' : seen ? ' seen' : ' locked') + '" data-k="' + k + '"' + (k === i ? ' aria-current="step"' : '') + ' title="' + esc(title) + '" aria-label="Fase ' + (k + 1) + ': ' + esc(title) + '">' + (hidden ? '<span aria-hidden="true">?</span>' : IC[p.kind]) + (dn && seen && p.kind !== 'fallen' ? '<span class="dn">' + dn + '</span>' : '') + '</button>';
    }).join('') + '</div></div>').join('');
  }
  const EV_FILTERS = [['dead', ['Morti', 'Eliminati'], ['kill', 'death']], ['betray', ['Tradimenti', 'Tradimenti'], ['betray']], ['ally', ['Alleanze', 'Alleanze'], ['ally']], ['love', ['Amore', 'Amore'], ['love']], ['heal', ['Aiuti', 'Aiuti'], ['heal']], ['item', ['Oggetti', 'Assi nella manica'], ['item']], ['hurt', ['Guai', 'Colpi bassi'], ['hurt']], ['none', ['Altro', 'Altro'], ['none']]];
  let evFilter = null;
  const evMatch = (e, f) => { if (f === 'followed') return (S.followed || []).some((id) => e.ids.includes(id)); const F = EV_FILTERS.find((x) => x[0] === f); return !F || F[2].includes(e.cat || 'none'); };
  function readbarHTML(ph, theme, events) {
    const real = events.filter((e) => !e.note), soft = !!theme.soft;
    const chip = (key, label, n, icon) => '<button type="button" class="rbc' + (key ? ' f-' + key : '') + '" data-evf="' + (key || '') + '" aria-pressed="' + (evFilter === key) + '">' + (icon || '') + '<span>' + label + '</span><b>' + n + '</b></button>';
    const list = EV_FILTERS.map(([k, l, cats]) => [k, l[soft ? 1 : 0], real.filter((e) => cats.includes(e.cat || 'none')).length, IC[cats[0]] || '']).filter((x) => x[2] || evFilter === x[0]);
    const fol = real.filter((e) => evMatch(e, 'followed')).length;
    return chip(null, 'Tutti', real.length) + list.map(([k, l, n, ic]) => chip(k, l, n, ic)).join('') + (fol || evFilter === 'followed' ? chip('followed', 'Seguiti', fol, '') : '');
  }
  function syncReadControls() {
    const r = S.settings.read = readPrefs(S.settings.read);
    $$('#densSeg button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === r.density));
    $$('#sizeSeg button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === r.size));
    $$('#orderSeg button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === r.order));
    $$('#rbPanel [data-read]').forEach((c) => { c.checked = !!r[c.dataset.read]; });
    const body = $('#phBody');
    body.classList.toggle('dens-compatta', r.density === 'compatta'); body.classList.toggle('size-grande', r.size === 'grande');
    ['echo', 'place', 'why', 'faces'].forEach((k) => body.classList.toggle('no-' + k, !r[k]));
  }
  function renderLive(fromRoute) {
    if (!fromRoute) { clearTimeout(letturaT); scorreAlle = 0; } // si cambia fase: la pagina torna in cima da sola, e quello scorrimento non è lettura
    $('#liveEmpty').hidden = !!SIM; $('#liveBody').hidden = !SIM;
    if (!SIM) return;
    const theme = resultTheme(SIM), soft = !!theme.soft;
    const P = SIM.phases, i = Math.max(0, Math.min(P.length - 1, S.run.phase || 0));
    S.run.phase = i; S.run.seen = Math.max(S.run.seen || 0, i);
    const ph = P[i], total = SIM.tributes.length;
    const R0 = S.settings.read = readPrefs(S.settings.read);
    const followedEvents = ph.events.filter((e) => e.note || !S.settings.followOnly || (S.followed || []).some((id) => e.ids.includes(id)));
    let visibleEvents = followedEvents.filter((e) => e.note || !evFilter || evMatch(e, evFilter));
    if (R0.order === 'gravi') visibleEvents = visibleEvents.map((e, k) => [e, k]).sort((a, b) => (Number(!!b[0].note) - Number(!!a[0].note)) || (b[0].deaths.length - a[0].deaths.length) || (Number(b[0].cat === 'betray') - Number(a[0].cat === 'betray')) || (a[1] - b[1])).map((x) => x[0]);
    const forward = !fromRoute && i === lastRendered + 1;
    if (i !== lastRendered) { mostraMomento(null); if (window.LOS_PALCO) window.LOS_PALCO.via(); } // didascalia e cartellone della fase di prima se ne vanno con lei, anche se la partita va da sola
    lastRendered = i; const debutto = i === 0 && runSim.nuova === SIM; // la partita comincia adesso: i conti partono da tutti

    $('#bcArena').innerHTML = ART.icon(theme.id, 14) + ' ' + esc(theme.name) + (SIM.adult ? ' <span class="bc-18">18+</span>' : '');
    const prevAlive = i > 0 ? P[i - 1].snap.alive.length : total;
    const mondo3 = document.documentElement.classList.contains('col-mondo'), PL = window.LOS_PALCO; let cartello = 0;
    if (forward && PL && !AN.reduced && curView === 'diretta') { // l'ospite di una festa può essere altrove mentre la partita va avanti
      // i cartelloni: il calendario che gira quando cambia il giorno, la fascia del disastro, i volti dello scontro finale
      const prev = i > 0 ? P[i - 1] : null, cal = calOf(theme);
      if (ph.kind === 'finale' && P.findIndex((x) => x.kind === 'finale') === i) {
        const left = (prev ? prev.snap.alive : ph.snap.alive).slice(0, 6);
        const vv = document.createElement('div'); vv.innerHTML = left.map((id) => avHTML(BY[id])).join(''); cartello = 1500; PL.finBoard([...vv.children]);
      } else if (ph.kind === 'dis') { cartello = 1350; PL.disBoard(ph.title); }
      else if (prev && ph.day !== prev.day && ph.kind !== 'fallen') { cartello = 1150; PL.dayBoard(cal.unit, prev.day, ph.day, (ph.meteo && ph.meteo.n) || ''); }
    }
    const hideTotal = S.settings.hideFuture && S.run.seen < P.length - 1;
    const info = phaseInfo(P, i, theme, hideTotal), maxD = runMaxDays();
    $('#bcPhase').textContent = 'Fase ' + (i + 1) + (hideTotal ? '' : ' di ' + P.length);
    $('#bcLimit').hidden = !maxD;
    if (maxD) $('#bcLimit').textContent = 'Limite: ' + maxD + ' ' + calOf(theme).units;
    $('#bcKind').textContent = info.kicker;
    const dopo = Math.max(0, cartello - 300); // titolo e righe entrano mentre il cartellone se ne va
    $('#phTitle').removeAttribute('aria-label'); $('#phTitle').textContent = info.title; $('#phTitle').style.setProperty('--dopo', dopo + 'ms'); if (forward) AN.kinetic($('#phTitle'), ph.kind === 'dis' ? 'shake' : ph.kind === 'n' ? 'fade' : 'drop');
    $('#phIntro').textContent = ph.intro || '';
    AN.countTo($('#aliveBig'), ph.snap.alive.length, { from: forward && !mondo3 ? prevAlive : ph.snap.alive.length, dur: 1100 }); // anche fermo: un conto ancora in corso si interrompe
    $('#aliveTot').textContent = '/' + total;
    $('#aliveLbl').textContent = soft ? 'ancora in gioco' : 'superstiti';
    const deadNow = SIM.tributes.filter((t) => !t.alive && t.deathPhase <= i).sort((a, b) => a.order - b.order);
    const newly = new Set(ph.kind === 'fallen' ? [] : ph.events.flatMap((e) => e.deaths));
    $('#tally').innerHTML = deadNow.map((t) => '<i class="d' + (newly.has(t.id) && (forward || debutto) ? ' new' : '') + '" title="' + esc(t.name) + '"></i>').join('') + '<i></i>'.repeat(total - deadNow.length);

    const tl = $('#timeline'), eraQui = tl.contains(document.activeElement);
    tl.innerHTML = timelineHTML(P, i, S.run.seen, S.settings.hideFuture);
    const cur = $('.tph.cur', tl); if (cur) { if (eraQui) cur.focus({ preventScroll: true }); tl.scrollLeft = Math.max(0, cur.offsetLeft - tl.clientWidth / 2); }

    // contenuto
    if (ph.kind === 'fallen') {
      $('#phBody').innerHTML = '<div class="memorial' + (forward ? ' rise' : '') + '"><h2>' + (soft ? 'Fuori dai giochi' : 'In memoria') + '</h2>' +
        (ph.deaths.length ? '<div class="memgrid">' + ph.deaths.map((id) => { const t = BY[id]; return '<button type="button" class="mem" data-prof="' + esc(id) + '">' + avHTML(t, { dead: true }) + '<b>' + esc(t.name) + '</b><small>Squadra ' + t.team + (t.killerIds.length ? '<br>per mano di ' + esc(t.killerIds.map((k) => BY[k].name).join(', ')) : '<br>vittima dell\'arena') + '</small><span class="mono">' + (ph.snap.kills[t.id] || 0) + ' ' + (soft ? 'elim.' : 'ucc.') + '</span></button>'; }).join('') + '</div>' : '<div class="emptyday">' + esc(ph.intro) + '</div>') + '</div>';
    } else {
      const why = ph.kind === 'finale' && P.findIndex((x) => x.kind === 'finale') === i ? '<div class="ev note finale-why"><p><b>Perché lo scontro finale.</b> ' + esc(finaleReason(P, theme)) + '</p></div>' : '';
      const empty = evFilter ? '<div class="ev-empty"><p>Nessun evento di questo tipo in questa fase.</p><button type="button" class="btn sm" data-evf="">Mostra tutti</button></div>' : '<p class="help">Nessun evento per i concorrenti seguiti in questa fase. Puoi seguirne uno dalla sua scheda o disattivare il filtro nelle opzioni.</p>';
      $('#phBody').innerHTML = why + (visibleEvents.filter((e) => !e.note).length || !evFilter ? visibleEvents.map((e, k) => evHTML(e, null, theme, forward, false, dopo + Math.min(k * 90, 1800))).join('') : '') + (!visibleEvents.filter((e) => !e.note).length && (evFilter || S.settings.followOnly) ? empty : '');
      if (R0.context) $$('#phBody .event-reason').forEach((d) => (d.open = true));
    }
    renderSide(i);
    $('#rbChips').innerHTML = ph.kind === 'fallen' ? '<span class="rb-note">' + esc(phaseInfo(P, i, theme, true).kicker) + '</span>' : readbarHTML(ph, theme, followedEvents);
    syncReadControls();
    $('#phaseAnnouncement').textContent = 'Fase ' + (i + 1) + ': ' + ph.title + '. ' + plural(visibleEvents.length, 'evento visibile', 'eventi visibili') + ', ' + plural(ph.snap.alive.length, 'concorrente in gara', 'concorrenti in gara') + '.';
    ['hideFuture', 'adaptivePlay', 'reduceMotion', 'followOnly'].forEach((k) => { $('#' + k).checked = !!S.settings[k]; });
    if (forward && !AN.reduced && ph.kind !== 'fallen') {
      const cards = $$('#phBody .ev');
      visibleEvents.forEach((e, k) => {
        const c = cards[k]; if (!c) return;
        const at = dopo + Math.min(k * 90, 1800) + 260;
        setTimeout(() => {
          if (!c.isConnected || curView !== 'diretta') return;
          if (e.test) { const w = c.querySelector('.why'); AN.dice(w, e.test.roll, e.test.dc, e.test.pass); }
          if (e.cat === 'love') AN.domBurst(c, 'hearts', 7);
          else if (e.cat === 'heal') AN.domBurst(c, 'heal', 5);
          else if (e.sponsor) AN.domBurst(c, 'stars', 6);
          else if (e.deaths.length >= 2) AN.domBurst(c, 'skulls', 3 + e.deaths.length);
          if ((e.echo || []).some((x) => x.cls === 'twist')) AN.domBurst(c, 'sparks', 10);
        }, at);
      });
    }

    // la fase va in scena nel mondo 3D (dopo l'eventuale cartello a tutto schermo)
    lettura = null; const nuova = debutto; runSim.nuova = null; contoIn = null;
    const inScena = (forward || nuova) && mondo3 && !AN.reduced && ph.kind !== 'fallen' && prevAlive > ph.snap.alive.length; if (inScena) preparaConto(i, prevAlive);
    if (!ponte('fase', SIM, i, { avanti: forward, nuova, ritardo: cartello, tempo: playing ? Math.max(500, phaseReadDelay(ph, S.settings.speed, S.settings.adaptivePlay) - cartello) : 0, morbida: soft }) && inScena) chiudiConto();
    const last = i === P.length - 1;
    $('#prevBtn').disabled = i === 0;
    $('#nextLbl').textContent = last ? 'Esito' : 'Avanti';
    $$('#speedSeg button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === S.settings.speed));
    syncPlay();
    if (PT && S.run.gioco) { const closed = PT.risolvi(SIM, i, S.run.gioco); renderHud(); if (closed.length) announceBets(closed); }
    renderCommentary(i);
    publishState();
    save();
  }
  /* il numero dei superstiti scende con le morti che si vedono: parte da quanti erano, cala a ogni pedina che cade; se la scena
     salta (si legge, si va avanti, si torna indietro) arriva subito al valore giusto */
  let contoIn = null;
  function preparaConto(i, da) {
    contoIn = { i, da, via: new Set(), chi: new Set(SIM.phases[i].events.flatMap((e) => e.deaths)) }; $('#aliveBig').textContent = da;
    $$('#tally .new').forEach((b) => (b.className = 'attesa'));
  }
  function calaConto(id) {
    const c = contoIn; if (!c || !c.chi.has(id) || c.via.has(id)) return; c.via.add(id); const n = c.da - c.via.size, box = $('.dr-conto');
    $('#aliveBig').textContent = n; const b = $('#tally .attesa'); if (b) b.className = 'd new'; box.classList.remove('colpo'); void box.offsetWidth; box.classList.add('colpo'); if (c.via.size >= c.chi.size) chiudiConto();
  }
  function chiudiConto() { if (!contoIn || !SIM) return; const c = contoIn; contoIn = null; $('#aliveBig').textContent = SIM.phases[c.i].snap.alive.length; $$('#tally .attesa').forEach((b) => (b.className = 'd new')); }
  document.addEventListener('los:caduto', (e) => { if (contoIn && e.detail.fase === contoIn.i) calaConto(e.detail.id); });
  document.addEventListener('los:stato', (e) => { if (contoIn && e.detail.fase === contoIn.i) chiudiConto(); });
  /* il testo e la scena si parlano: la camera mostra un fatto e la sua riga si accende; chi scorre il racconto porta la camera
     sul fatto che sta leggendo; il luogo di un fatto è un comando che lo fa rivedere */
  let lettura = null, letturaT = 0, scorreAlle = 0, momentoT = 0;
  // quando la partita va da sola il racconto scorre con lei, ma non se la mano di chi legge è sulla pagina
  let scesa = false, manoAlle = -1e9;
  ['wheel', 'touchmove'].forEach((n) => document.addEventListener(n, () => { manoAlle = performance.now(); scesa = false; }, { passive: true }));
  const fattoDi = (seq) => (SIM ? SIM.phases[S.run.phase || 0].events.find((e) => e.place && e.place.seq === +seq) : null);
  const rigaDi = (ev) => (ev && ev.place ? $('#phBody .ev[data-map-step="' + ev.place.seq + '"]') : null);
  function mostraMomento(ev, ms) {
    const box = $('#momento'); clearTimeout(momentoT); $$('#phBody .in-scena').forEach((r) => r.classList.remove('in-scena'));
    if (!ev || curView !== 'diretta') { box.classList.remove('on'); return; }
    const r = rigaDi(ev), soft = !!resultTheme(SIM).soft, cat = ev.cat || 'none'; if (r) { r.classList.add('in-scena'); if (playing && performance.now() - manoAlle > 6000) { scesa = true; r.scrollIntoView({ block: 'center', behavior: AN.reduced ? 'auto' : 'smooth' }); } }
    box.className = 'dr-momento c-' + cat + (ev.deaths.length ? ' lethal' : ''); box.style.setProperty('--cc', 'var(--c-' + cat + ')');
    box.innerHTML = (CAT[cat][0] ? '<span class="cat">' + IC[cat] + CAT[cat][soft ? 1 : 0] + '</span>' : '') + '<p>' + ev.html.replace(/<b class="nm"[^>]*>/g, '<b>') + '</p>';
    void box.offsetWidth; box.classList.add('on'); momentoT = setTimeout(() => { box.classList.remove('on'); if (r) r.classList.remove('in-scena'); }, ms || 2000);
  }
  document.addEventListener('los:momento', (e) => {
    if (!SIM) return; const d = e.detail || {}; mostraMomento(d.ev, d.ms);
    const r = d.occhi && curView === 'diretta' ? rigaDi(d.ev) : null; if (r && window.LOS_PALCO && window.LOS_PALCO.killCut) window.LOS_PALCO.killCut(r);
  });
  function guardaLettura() {
    if (curView !== 'diretta' || !SIM || playing) return;
    const righe = $$('#phBody .ev[data-map-step]'); if (!righe.length) return;
    const sc = $('#liveScena').getBoundingClientRect(), H = window.innerHeight, sopra = sc.width > window.innerWidth * 0.8 ? Math.max(0, sc.bottom) : 0, riga = sopra + (H - sopra) * 0.4;
    let piu = null, d = 1e9; righe.forEach((r) => { const q = r.getBoundingClientRect(), k = q.top > riga ? q.top - riga : q.bottom < riga ? riga - q.bottom : 0; if (k < d) { d = k; piu = r; } });
    const ev = piu && piu.getBoundingClientRect().top - riga < 120 ? fattoDi(piu.dataset.mapStep) : null;
    if (ev === lettura) return; lettura = ev; ponte('evento', ev, {}); $$('#phBody .in-lettura').forEach((r) => r.classList.remove('in-lettura')); if (ev) piu.classList.add('in-lettura');
  }
  const gesto = () => { scorreAlle = performance.now(); };
  ['wheel', 'touchmove'].forEach((n) => window.addEventListener(n, gesto, { passive: true }));
  window.addEventListener('keydown', (e) => { if (['PageDown', 'PageUp', 'Home', 'End', 'ArrowDown', 'ArrowUp'].includes(e.key)) gesto(); });
  // solo lo scorrimento di chi legge: quello fatto dalla pagina non deve interrompere la regia
  window.addEventListener('scroll', (e) => { if (curView !== 'diretta' || performance.now() - scorreAlle > 900 || (e.target !== document && !(e.target.classList && e.target.classList.contains('dr-testo')))) return; scorreAlle = performance.now(); clearTimeout(letturaT); letturaT = setTimeout(guardaLettura, 160); }, { passive: true, capture: true });
  $('#phBody').addEventListener('click', (e) => {
    const b = e.target.closest('[data-guarda]'); if (!b) return; const ev = fattoDi(b.dataset.guarda); if (!ev) return;
    stopPlay(); lettura = ev; mapSelection = ev.place.zone; if (sideTab === 'map') renderSide(S.run.phase);
    if (ponte('evento', ev, { rifai: true })) { const sc = $('#liveScena').getBoundingClientRect(); if (sc.bottom < 80 || sc.top > window.innerHeight - 80) $('#liveScena').scrollIntoView({ block: 'nearest', behavior: AN.reduced ? 'auto' : 'smooth' }); }
    else { sideTab = 'map'; renderSide(S.run.phase); apriLato(true); }
  });
  // chi tocca il mondo: una pedina apre la scheda, una zona si inquadra, la giostra dei trofei gira
  document.addEventListener('los:pedina', (e) => { const id = e.detail.id; if (curView === 'cast') scegliConc(id); else if (SIM && BY[id]) openProfile(id); });
  document.addEventListener('los:zona', (e) => {
    const z = e.detail.zona; if (curView === 'arena') { if (z != null && THEMES[S.settings.theme]) scegliZona(zonaScelta === z ? null : z); return; }
    if (curView !== 'diretta' || !SIM) return; const era = e.detail.vai && window.LOS_PONTE && window.LOS_PONTE.stato.zona === z; if (e.detail.vai) ponte('zona', era ? null : z); mapSelection = era ? null : z;
    if (largo()) { if (mapSelection != null) { sideTab = 'map'; apriLato(true, latoDaZona || !lato); } else if (latoDaZona) apriLato(false); }
    if (sideTab === 'map') renderSide(S.run.phase);
  });
  document.addEventListener('los:giostra', (e) => { if (curView === 'trofei') girarTrofei(e.detail.d); });
  /* =============== TELECRONACA E PUBBLICO =============== */
  const TC = window.LOS_TELECRONACA;
  const tcCtx = () => ({ BY, soft: !!resultTheme(SIM).soft, mentore: S.run && S.run.gioco ? S.run.gioco.mentore : null, memoria: S.run && S.run.cfg ? S.run.cfg.memoria : null });
  function renderCommentary(i) {
    const box = $('#ptCast'); if (!box) return;
    if (!TC || !SIM) { box.hidden = true; return; }
    const lines = TC.commento(SIM, i, tcCtx());
    box.hidden = false;
    // sul telefono le due voci si danno il cambio: con la riproduzione accesa il giro dura quanto la fase, così si leggono tutte e due
    box.style.setProperty('--giro', (playing ? Math.min(9600, phaseReadDelay(SIM.phases[i], S.settings.speed, S.settings.adaptivePlay)) : 9600) + 'ms');
    box.innerHTML = '<span class="pc-on" aria-hidden="true">In onda</span>' + lines.map((l) => '<p class="pc-line pc-' + l.voce + '"><b class="pc-who">' + esc(l.nome) + '</b><span class="pc-say">' + l.html + '</span></p>').join('');
  }
  function chatHTML(i) {
    const ph = SIM.phases[i], g = S.run && S.run.gioco, day = ph.day;
    const msgs = TC.chat(SIM, i, tcCtx());
    const guest = !!(S.run && S.run.ospite && FS.stato);
    const voted = guest ? (FS.votati || {})['d' + day] : g && g.voti && g.voti['d' + day];
    const poll = TC.sondaggio(SIM, i, g && g.voti && g.voti.tot);
    const canVote = (g || guest) && !voted && (guest || atEdge()) && i < SIM.phases.length - 1 && ph.snap.alive.length > 2;
    return '<section class="aud-poll"><h4>Il preferito del pubblico <span>Giorno ' + day + '</span></h4><ol>' + poll.map((x) => '<li class="' + (voted === x.id ? 'mine' : '') + '">' + avHTML(BY[x.id]) + '<span class="ap-name">' + esc(BY[x.id].name) + '</span><i class="ap-bar"><b style="width:' + x.pct + '%"></b></i><em>' + x.pct + '%</em>' +
      (canVote ? '<button type="button" class="btn sm ap-vote" data-vote="' + esc(x.id) + '">Vota</button>' : voted === x.id ? '<span class="ap-mine">Il tuo voto</span>' : '') + '</li>').join('') + '</ol>' +
      (canVote ? '<p class="help">Un voto al giorno: dà un po’ di fama, e la fama attira gli sponsor.</p>' : '') + '</section>' +
      '<section class="aud-chat" aria-label="Chat del pubblico"><h4>Chat <span>dal vivo</span></h4><ul>' + msgs.map((m) => '<li class="' + m.cls + '"><b>' + esc(m.user) + '</b> ' + m.html + '</li>').join('') + '</ul></section>';
  }
  async function voteFor(id) {
    const g = S.run && S.run.gioco; if (!g || !SIM || gate) return;
    const i = S.run.phase || 0, k = i + 1, day = SIM.phases[i].day;
    if (g.voti['d' + day] || !atEdge() || k >= SIM.phases.length) return;
    gate = true; stopPlay();
    try {
      const before = S.run.cfg.interventi || [];
      S.run.cfg.interventi = before.concat([{ fase: k, tipo: 'fama', chi: id, cosa: '' }]);
      if (!await resimulate()) { S.run.cfg.interventi = before; return; }
      g.voti['d' + day] = id; g.voti.tot = Object.assign({}, g.voti.tot, { [id]: ((g.voti.tot || {})[id] || 0) + 1 }); save();
      toast('Voto registrato: ' + BY[id].name + ' guadagna fama.'); renderSide(S.run.phase);
    } finally { gate = false; }
  }

  /* =============== LA PARTITA GIOCATA: crediti, mentore, puntate, doni =============== */
  const himHer = (t) => (t.gender === 'F' ? 'lei' : t.gender === 'N' ? 'ləi' : 'lui');
  // l'ospite vede le sue puntate aperte (pubblicate dall'host)
  function myBetsHTML() {
    if (!(S.run && S.run.ospite && FS.stato)) return '';
    const me = (FS.stato.giocatori || []).find((p) => p.remoto === FS.gid); if (!me) return '';
    const open = (FS.stato.puntate || []).filter((b) => b.chi === me.id && !b.esito);
    return '<div class="pt-bets fs-mybets"><small>Le tue puntate</small>' + (open.length ? open.map((b) => '<span class="pt-bet"><b>' + esc(b.testo) + '</b><em>' + b.posta + ' × ' + b.q + '</em></span>').join('') : '<span class="pt-none">Nessuna</span>') + '</div>';
  }
  function renderHud() {
    const h = $('#ptHud'), gb = $('#giftBtn'), g = S.run && S.run.gioco;
    const fest = g && g.festa ? g.festa.giocatori : (S.run && S.run.ospite && FS.stato ? FS.stato.giocatori : null);
    if (PT && SIM && fest) {
      const alive = SIM.phases[Math.min(S.run.phase || 0, SIM.phases.length - 1)].snap.alive;
      h.hidden = false; gb.hidden = false; h.dataset.run = String(S.run.cfg.seed);
      h.innerHTML = '<div class="pt-festa"><small>Modalità festa' + (FS.code ? ' · stanza ' + esc(FS.code) : '') + '</small><ol>' + fest.map((p) => { const c = p.campione && BY[p.campione]; return '<li class="pf-pl' + (S.run.ospite && p.remoto === FS.gid ? ' me' : '') + (p.remoto && (FS.role === 'host' ? !online(p.remoto) : p.online === false) ? ' off' : '') + '" style="--pc:' + esc(p.colore || '#888') + ';--n:' + String(p.nome || '').length + ';--k:' + String(p.crediti).length + '"><b class="pf-nm">' + esc(p.nome) + '</b>' + (c ? avHTML(c, { dead: !alive.includes(c.id) }) + '<span class="pf-ch">' + esc(c.name) + '</span>' : '<span class="pf-ch">senza campione</span>') + '<em>' + p.crediti + '<small> cr</small></em></li>'; }).join('') + '</ol>' + myBetsHTML() + '</div>';
      return;
    }
    if (!PT || !SIM || !g) { h.hidden = true; gb.hidden = true; return; }
    gb.hidden = false; h.hidden = false; h.dataset.run = String(g.inizio || '');
    const i = Math.min(S.run.phase || 0, SIM.phases.length - 1), alive = SIM.phases[i].snap.alive;
    const m = g.mentore && BY[g.mentore], mAlive = m && alive.includes(m.id);
    const open = g.puntate.filter((b) => !b.esito);
    h.innerHTML = '<div class="pt-cr"><span>Crediti</span><b>' + g.crediti + '</b></div>' +
      (m ? '<button type="button" class="pt-men' + (mAlive ? '' : ' dead') + '" data-prof="' + esc(m.id) + '">' + avHTML(m, { dead: !mAlive }) + '<span><small>' + (mAlive ? 'Il tuo concorrente' : 'Il tuo concorrente è fuori') + '</small><b>' + esc(m.name) + '</b></span></button>' : '') +
      '<div class="pt-bets"><small>Puntate aperte</small>' + (open.length ? open.map((b) => '<span class="pt-bet"><b>' + esc(b.testo) + '</b><em>' + b.posta + ' × ' + b.q + '</em></span>').join('') : '<span class="pt-none">Nessuna</span>') + '</div>';
  }
  function announceBets(list) {
    list.forEach((b, k) => setTimeout(() => {
      const msg = b.esito === 'vinta' ? 'Puntata vinta: «' + b.testo + '» · +' + b.vincita + ' crediti' : b.esito === 'nulla' ? 'Puntata annullata, posta restituita: «' + b.testo + '»' : 'Puntata persa: «' + b.testo + '» · −' + b.posta;
      toast(msg);
      if (window.LOS_PARTITA_FX && window.LOS_PARTITA_FX.bet) try { window.LOS_PARTITA_FX.bet(b, $('#ptHud')); } catch (e) { /* solo grafica */ }
    }, 430 + k * 1600)); // prima si vede la fase nuova, poi si sa com'è andata
  }
  // rilancia la partita con gli interventi: il passato resta uguale, la Diretta riprende dalla stessa fase
  async function resimulate() {
    const run = S.run, generation = runGeneration;
    $('#ptHud').classList.add('busy');
    let r;
    try { r = RUNNER ? await RUNNER.simulate(run.cfg) : L.simulate(run.cfg); }
    catch (e) { if (e.name !== 'AbortError') toast('L’intervento non è riuscito: ' + e.message); return false; }
    finally { $('#ptHud').classList.remove('busy'); }
    if (S.run !== run || generation !== runGeneration) return false;
    SIM = r; BY = Object.fromEntries(SIM.tributes.map((t) => [t.id, t]));
    // l'archivio non sovrascrive mai una partita: finché si gioca si ricostruisce da seme + interventi, all'Esito si archivia la versione finale
    run.replayId = null; run.replaySaved = false; run.interattiva = true; save();
    return true;
  }
  const atEdge = () => S.run && (S.run.phase || 0) >= (S.run.seen || 0);
  function moodHTML(t, i) {
    const v = PT.vit(SIM, i, t.id), inv = (SIM.phases[i].snap.inv[t.id] || []).map((x) => x.n);
    return ['Salute', 'Energia', 'Morale', 'Cibo'].map((n, k) => '<span class="nb">' + n + ' <b>' + v[k] + '</b>' + (k < 3 ? ' ·' : '') + '</span>').join(' ') + (inv.length ? '<br>Ha con sé: ' + inv.slice(0, 4).map(esc).join(', ') : '');
  }
  // prima di mostrare la fase k: all'alba l'ordine del mentore e le puntate (col ritmo «regista» anche al tramonto)
  // prima di ogni fase nuova: le scelte dell'alba (e del tramonto), poi l'eventuale prova giocata
  async function beforePhase(k) {
    const P = SIM.phases, rit = S.settings.ritmo;
    if (!P[k] || (rit === 'spettatore' && !S.run.gioco.festa) || k <= (S.run.seen || 0)) return;
    if (playTimer) { clearTimeout(playTimer); playTimer = null; }
    await dayDecisions(k);
    if (S.run.gioco.festa) await festaTest(k); else await playableTest(k);
  }
  // la prova giocata: se nella prossima fase l'allievo affronta una prova, la si gioca con un minigioco
  async function playableTest(k) {
    const g = S.run.gioco, P = SIM.phases;
    if (!P[k] || !g.mentore || g.chiesto['p' + k]) return;
    const ev = P[k].events.find((e) => e.test && (e.test.who ? e.test.who === g.mentore : e.ids[0] === g.mentore));
    if (!ev) return;
    g.chiesto['p' + k] = 1; save();
    const t = BY[g.mentore], tipo = PT.tipoProva(ev.test.attr), an = ATTRN[ev.test.attr] || ev.test.attr;
    const titles = { tempismo: 'Questione di riflessi', sequenza: 'Questione di testa', via: 'Questione di istinto' };
    const score = await PT.gioca(tipo, { kicker: 'Prova di ' + an + ' · ' + t.name, title: titles[tipo], faces: avHTML(t), text: esc(t.name) + ' sta per affrontare una prova di <b>' + esc(an) + '</b>. Aiutal' + (t.gender === 'F' ? 'a' : t.gender === 'N' ? 'ə' : 'o') + ' tu.' });
    if (score == null) return;
    const v = PT.bonusProva(score), before = S.run.cfg.interventi || [];
    if (!v) return;
    S.run.cfg.interventi = before.concat([{ fase: k, tipo: 'prova', chi: t.id, cosa: String(v) }]);
    if (!await resimulate()) { S.run.cfg.interventi = before; return; }
    g.prove = (g.prove || []).concat([{ fase: k, punteggio: Math.round(score * 100), bonus: v }]); save();
  }
  async function dayDecisions(k) {
    const P = SIM.phases, g = S.run.gioco, rit = S.settings.ritmo;
    const dawn = PT.nuovoGiorno(P, k), dusk = rit === 'regista' && P[k].kind === 'n' && P[k - 1].kind !== 'n';
    const key = (dawn ? 'g' : 'n') + P[k].day;
    if (!(dawn || dusk) || g.chiesto[key]) return;
    g.chiesto[key] = 1; save();
    if (g.festa) { if (dawn) await festaDay(k); return; }
    const timer = playing ? 20 : 0, soft = !!resultTheme(SIM).soft, i = k - 1;
    // ogni alba gli sponsor versano qualcosa: 10 crediti, 5 in più se il tuo allievo è ancora in gara
    if (dawn) { const inc = 10 + (g.mentore && P[i].snap.alive.includes(g.mentore) ? 5 : 0); g.crediti += inc; renderHud(); }
    let changed = false;
    // chi alleni è caduto: all'alba se ne sceglie un altro, così la partita resta tua fino alla fine
    if (dawn && g.mentore && !P[i].snap.alive.includes(g.mentore) && P[i].snap.alive.length > 2) {
      const fallen = BY[g.mentore];
      const r = await PT.chiedi({ kicker: 'Giorno ' + P[k].day + ' · nuovo allievo', title: 'Chi alleni adesso?', text: esc(fallen.name) + ' è fuori dai giochi. Scegli chi seguire da qui in avanti.', grid: true, cls: 'sc-pick', timer,
        options: P[i].snap.alive.map((id) => ({ value: id, html: avHTML(BY[id]) + '<b class="sc-l">' + esc(BY[id].name) + '</b><small class="sc-s">Salute ' + PT.vit(SIM, i, id)[0] + '</small>' })), skip: 'Nessuno, guardo e basta' });
      g.mentore = r ? r.value : null; g.allievi = (g.allievi || []).concat([fallen.id]); save(); renderHud();
    }
    if (dawn && g.mentore && P[i].snap.alive.includes(g.mentore)) {
      const t = BY[g.mentore];
      const r = await PT.chiedi({ kicker: 'Giorno ' + P[k].day + ' · il mentore', title: 'Cosa deve fare ' + t.name + ' oggi?', faces: avHTML(t), text: moodHTML(t, i), cls: 'sc-mentor',
        options: PT.ORDINI.map((o) => ({ value: o.v, label: o.label, sub: o.sub })), timer, skip: 'Lascia decidere a ' + himHer(t) });
      if (r) { S.run.cfg.interventi = (S.run.cfg.interventi || []).concat([{ fase: k, tipo: 'ordine', chi: t.id, cosa: r.value }]); g.ordini.push({ fase: k, cosa: r.value }); changed = true; }
    }
    const offers = g.crediti >= 10 ? PT.proposte(SIM, k, g, BY, S.followed, soft) : [];
    if (offers.length) {
      const r = await PT.chiedi({ kicker: (dawn ? 'Giorno ' + P[k].day : 'Stanotte') + ' · puntate', title: 'Su cosa scommetti?', text: 'Vinci la posta per la quota. La puntata si chiude quando l’esito si vede in diretta.', cls: 'sc-bets',
        options: offers.map((b, j) => ({ value: j, label: b.testo, cost: '×' + b.q })), stake: [10, 25, 50].filter((v) => v <= g.crediti), credits: g.crediti, timer, skip: 'Non punto' });
      if (r && r.stake && r.stake <= g.crediti) { g.puntate.push(Object.assign({ id: 'b' + k + '-' + g.puntate.length, posta: r.stake, esito: null, aperta: k }, offers[r.value])); g.crediti -= r.stake; }
    }
    // la regia: col ritmo «Regista», all'alba una mano di tre carte (ognuna si gioca una volta sola)
    if (dawn && rit === 'regista') {
      const hand = PT.mano(SIM, k, g);
      if (hand.length) {
        const r = await PT.chiedi({ kicker: 'Giorno ' + P[k].day + ' · la regia', title: 'Come movimenti la giornata?', text: 'Ogni carta si gioca una volta sola. Il pubblico giudicherà la tua regia alla fine.', cls: 'sc-regia',
          options: hand.map((c) => ({ value: c.k, label: c.label, sub: (soft && c.soft) || c.sub })), timer, skip: 'Nessun intervento' });
        if (r) { S.run.cfg.interventi = (S.run.cfg.interventi || []).concat([{ fase: k, tipo: 'evento', chi: '', cosa: r.value }]); g.regia = (g.regia || []).concat([{ k: r.value, fase: k, day: P[k].day }]); changed = true; }
      }
    }
    if (changed && !await resimulate()) { S.run.cfg.interventi = (S.run.cfg.interventi || []).filter((x) => x.fase !== k || (x.tipo !== 'ordine' && x.tipo !== 'evento')); g.ordini = g.ordini.filter((x) => x.fase !== k); g.regia = (g.regia || []).filter((x) => x.fase !== k); }
    // l'ordine eseguito o ignorato si legge nella fase stessa: si annota per il riepilogo finale
    if (changed && SIM.phases[k]) { const ev = SIM.phases[k].events.find((e) => e.mentor && e.ids[0] === g.mentore); const o = g.ordini.find((x) => x.fase === k); if (ev && o) o.obeys = !!ev.obeys; }
    save(); renderHud();
  }
  async function giftFlow(preId) {
    if (S.run && S.run.ospite) return guestGift();
    if (!PT || !SIM || !S.run.gioco || gate) return;
    const i = S.run.phase || 0, k = i + 1, P = SIM.phases, g = S.run.gioco;
    if (k >= P.length) return toast('La partita è finita: niente più doni.');
    if (!atEdge()) return toast('Puoi mandare doni solo dalla fase più recente.');
    if (!g.festa && g.doni[k]) return toast('Hai già mandato un dono per la prossima fase.');
    stopPlay(); gate = true;
    try {
      // in festa paga chi manda il dono: ognuno ha i suoi crediti e un dono per fase
      let wallet = g, dkey = k;
      if (g.festa) {
        const locals = g.festa.giocatori.filter((x) => !x.remoto && !g.doni[k + ':' + x.id]);
        if (!locals.length) return toast('Tutti hanno già mandato un dono per la prossima fase.');
        const pr = locals.length === 1 ? { value: locals[0].id } : await PT.chiedi({ kicker: 'Sponsor', title: 'Chi manda il dono?', options: locals.map((x) => ({ value: x.id, label: x.nome, sub: x.crediti + ' crediti' })), skip: 'Annulla' });
        if (!pr) return;
        wallet = g.festa.giocatori.find((x) => x.id === pr.value); dkey = k + ':' + wallet.id;
      }
      const A = P[i].snap.alive;
      const who = typeof preId === 'string' && A.includes(preId) ? { value: preId } : await PT.chiedi({ kicker: 'Sponsor', title: 'A chi mandi un dono?', text: 'Crediti disponibili: <b>' + wallet.crediti + '</b>. I favoriti costano di più.', grid: true, cls: 'sc-pick',
        options: A.map((id) => ({ value: id, html: avHTML(BY[id]) + '<b class="sc-l">' + esc(BY[id].name) + '</b><small class="sc-s">Salute ' + PT.vit(SIM, i, id)[0] + '</small>' })), skip: 'Annulla' });
      if (!who) return;
      const t = BY[who.value], price = (x) => PT.prezzo(SIM, i, who.value, x);
      const d = await PT.chiedi({ kicker: 'Sponsor · ' + t.name, title: 'Che cosa mandi?', faces: avHTML(t), text: moodHTML(t, i) + '<br>Arriverà nella prossima fase.', credits: wallet.crediti, cls: 'sc-gift',
        options: PT.DONI.map((x) => ({ value: x.k, label: x.label, sub: x.sub, cost: price(x) + ' cr', disabled: price(x) > wallet.crediti })), skip: 'Annulla' });
      if (!d) return;
      const cost = price(PT.DONI.find((x) => x.k === d.value)), before = S.run.cfg.interventi || [];
      S.run.cfg.interventi = before.concat([{ fase: k, tipo: 'dono', chi: who.value, cosa: d.value }]);
      if (!await resimulate()) { S.run.cfg.interventi = before; return; }
      wallet.crediti -= cost; g.doni[dkey] = { chi: who.value, cosa: d.value, costo: cost, da: wallet.id || null }; save(); renderHud();
      toast('Dono in viaggio per ' + t.name + ': arriva nella prossima fase.');
      if (window.LOS_PARTITA_FX && window.LOS_PARTITA_FX.gift) try { window.LOS_PARTITA_FX.gift(t, d.value, $('#giftBtn')); } catch (e) { /* solo grafica */ }
    } finally { gate = false; }
  }
  $('#giftBtn').addEventListener('click', () => giftFlow());
  // «Manda un dono» da qualunque punto (mappa, scheda del concorrente): porta dritto alla scelta del dono
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-gift]'); if (!b || !SIM) return; e.preventDefault(); const d = $('#profDlg'); if (d && d.open) d.close(); giftFlow(b.dataset.gift); });
  $('#ptHud').addEventListener('click', (e) => { const b = e.target.closest('[data-prof]'); if (b && SIM) openProfile(b.dataset.prof); });
  // i segnalini sulla mappa: l'allievo, i concorrenti seguiti, chi riceve il tuo dono in questa fase
  function mapPins(i) {
    const ph = SIM.phases[i], g = S.run && S.run.gioco, out = [], seen = new Set();
    const add = (id, cls, label) => { if (!id || seen.has(id + cls) || !ph.snap.alive.includes(id) || ph.snap.zones[id] == null) return; seen.add(id + cls); out.push({ id, zone: ph.snap.zones[id], cls, label, short: initials(BY[id].name) }); };
    if (g && g.mentore) add(g.mentore, 'pin-men', 'Il tuo allievo: ' + BY[g.mentore].name);
    if (g && g.doni[i]) add(g.doni[i].chi, 'pin-gift', 'Ha ricevuto il tuo dono: ' + BY[g.doni[i].chi].name);
    (S.followed || []).forEach((id) => add(id, 'pin-fol', 'Seguito: ' + (BY[id] ? BY[id].name : '')));
    return out;
  }
  function renderSide(i) {
    const theme = resultTheme(SIM), ph = SIM.phases[i], soft = !!theme.soft;
    $$('.stabs button').forEach((b) => { const active = b.dataset.s === sideTab; b.setAttribute('aria-selected', active); b.tabIndex = active ? 0 : -1; });
    $('#sideBody').setAttribute('aria-labelledby', 'side-tab-' + sideTab);
    $('.stabs [data-s="fallen"]').textContent = soft ? (theme.id === 'ufficio' ? 'Licenziati' : 'Eliminati') : 'Caduti';
    const aliveSet = new Set(ph.snap.alive);
    let h = '';
    if (sideTab === 'map') {
      h=window.LOS_MAP_VIEW.render(SIM,i,{pins:mapPins(i),giftable:(id)=>!!(PT&&S.run.gioco&&atEdge()&&i<SIM.phases.length-1&&!S.run.gioco.doni[i+1]&&ph.snap.alive.includes(id)),theme,properties:arenaOf(theme.id).zones,selected:mapSelection,avatar:t=>avHTML(t,{btn:true}),zonePic:z=>window.LOS_ATLAS?window.LOS_ATLAS.pic(theme.id,'luoghi',z.name,theme.hue,{index:z.id}):''});
    } else if (sideTab === 'chat') {
      h = TC ? chatHTML(i) : '';
    } else if (sideTab === 'fallen') {
      const dead = SIM.tributes.filter((t) => !t.alive && t.deathPhase <= i).sort((a, b) => b.order - a.order);
      h = dead.length ? '<div class="plist">' + dead.map((t) => '<button type="button" class="prow" data-prof="' + esc(t.id) + '">' + avHTML(t, { dead: true }) + '<span style="min-width:0"><span class="pn">' + esc(t.name) + '</span><span class="ps">' + (t.killerIds.length ? 'per mano di ' + esc(t.killerIds.map((k) => BY[k].name).join(', ')) + (causeTxt(t, theme) ? ' · ' + causeTxt(t, theme) : '') : causeTxt(t, theme) ? 'per ' + causeTxt(t, theme) : 'vittima dell\'arena') + '</span></span><span class="pk">' + esc(whenLabel(theme, t.deathPhase, t.deathDay)) + '</span></button>').join('') + '</div>' : '<p class="help">Ancora nessuno.</p>';
    } else if (sideTab === 'alive') {
      const al = SIM.tributes.filter((t) => aliveSet.has(t.id)).sort((a, b) => Number((S.followed || []).includes(b.id)) - Number((S.followed || []).includes(a.id)) || (ph.snap.kills[b.id] || 0) - (ph.snap.kills[a.id] || 0));
      h = '<div class="plist">' + al.map((t) => {
        const st = ph.snap.st[t.id] || [], inv = ph.snap.inv[t.id] || [];
        const m = (ph.snap.mind || {})[t.id], g = m && (MND.goals || {})[m.g];
        const sub = [st.length ? st.map((s) => statusLabel(s, t, theme)).join(', ') : 'in forma', g && !g.secret && m.g !== 'sopravvivere' ? goalLabel(m) : '', inv.length ? plural(inv.length, 'oggetto', 'oggetti') : ''].filter(Boolean).join(' · ');
        const fresh = (t.diary || []).some((d) => d.ph === i);
        return '<button type="button" class="prow" data-prof="' + esc(t.id) + '">' + avHTML(t) + '<span style="min-width:0"><span class="pn">' + esc(t.name) + (fresh ? '<span class="newdiary" title="Nuova pagina nel diario segreto">diario</span>' : '') + '</span><span class="ps">' + esc(sub) + '</span>' + vbars((ph.snap.vit || {})[t.id], theme, false) + '</span><span class="pk"><b>' + (ph.snap.kills[t.id] || 0) + '</b>' + (soft ? ' elim.' : ' ucc.') + '</span></button>';
      }).join('') + '</div>';
    } else {
      const groups = {};
      ph.snap.alive.forEach((id) => { const g = ph.snap.allies[id]; if (g != null) (groups[g] = groups[g] || []).push(id); });
      const gs = Object.values(groups).filter((g) => g.length > 1);
      const solo = ph.snap.alive.filter((id) => ph.snap.allies[id] == null);
      const R = ph.snap.rel || {}, alive = new Set(ph.snap.alive);
      const av = (id) => avHTML(BY[id], { btn: true });
      const couples = [], seenC = new Set();
      ph.snap.alive.forEach((id) => { const p = R[id] && R[id].p; if (p && alive.has(p) && !seenC.has(p)) { seenC.add(id); couples.push([id, p]); } });
      const grudges = [], debts = [];
      ph.snap.alive.forEach((id) => { const r = R[id]; if (!r) return; r.g.forEach(([t, why, v]) => alive.has(t) && grudges.push([id, t, why, v])); r.o.forEach((t) => alive.has(t) && debts.push([id, t])); });
      const whyTxt = (why, v) => why === 'kill' && v && BY[v] ? 'per ' + esc(BY[v].name) : { betray: 'per un tradimento', steal: 'per un furto', attack: 'per un agguato', kill: 'per un lutto' }[why] || '';
      const stat = (v, l) => '<div class="rs"><b>' + v + '</b><span>' + l + '</span></div>';
      const sec = (cls, title, rows, empty) => '<section class="rsec ' + cls + '"><h4>' + title + '<span>' + rows.length + '</span></h4>' + (rows.length ? '<div class="rel">' + rows.join('') + '</div>' : '<p class="help">' + empty + '</p>') + '</section>';
      const nameOf = (id) => '<button type="button" class="rname" data-prof="' + esc(id) + '">' + esc(BY[id].name) + '</button>';
      const pair = (a, b, icon, text) => '<div class="relrow"><span class="rpair">' + av(a) + '<span class="ricon">' + icon + '</span>' + av(b) + '</span><span class="rtxt">' + text + '</span></div>';
      h = '<div class="rstats">' + stat(gs.length, gs.length === 1 ? 'Alleanza' : 'Alleanze') + stat(couples.length, couples.length === 1 ? 'Coppia' : 'Coppie') + stat(grudges.length, grudges.length === 1 ? 'Vendetta' : 'Vendette') + stat(debts.length, debts.length === 1 ? 'Debito' : 'Debiti') + '</div>' +
        netHTML(ph) +
        '<section class="rsec r-ally"><h4>Alleanze<span>' + gs.length + '</span></h4>' + (gs.length ? '<div class="rally">' + gs.map((g, k) => '<div class="rteam"><span class="rt-n">' + (k + 1) + '</span><div class="rt-faces">' + g.map(av).join('') + '</div><p>' + g.map(nameOf).join(', ') + '</p></div>').join('') + '</div>' : '<p class="help">Nessuna alleanza attiva.</p>') + '</section>' +
        sec('r-love', 'Coppie', couples.map(([a, b]) => pair(a, b, '♥', nameOf(a) + ' e ' + nameOf(b) + ' stanno insieme')), 'Ancora nessuna coppia.') +
        sec('r-hate', 'Vendette giurate', grudges.slice(0, 14).map(([a, b, why, v]) => pair(a, b, '→', nameOf(a) + ' vuole vendicarsi di ' + nameOf(b) + (whyTxt(why, v) ? ' <span class="rwhy">' + whyTxt(why, v) + '</span>' : ''))), 'Nessuno ha ancora giurato vendetta.') +
        sec('r-debt', 'Debiti', debts.slice(0, 10).map(([a, b]) => pair(a, b, '⇢', nameOf(a) + ' deve un favore a ' + nameOf(b))), 'Nessun debito in sospeso.') +
        (solo.length ? '<section class="rsec r-solo"><h4>Senza alleati<span>' + solo.length + '</span></h4><div class="rt-faces">' + solo.map(av).join('') + '</div></section>' : '');
    }
    $('#sideBody').innerHTML = h;
    if(lastSideResult!==SIM||lastSidePhase!==i||lastSideTab!==sideTab)$('#sideBody').scrollTop=0;
    lastSideResult=SIM;lastSidePhase=i;lastSideTab=sideTab;
  }
  // mappa dei legami: filtri per tipo ed evidenziazione al passaggio
  $('#sideBody').addEventListener('click', (e) => {
    const vote = e.target.closest('[data-vote]'); if (vote && SIM) { if (S.run && S.run.ospite) guestVote(vote.dataset.vote); else voteFor(vote.dataset.vote); return; }
    const zone=e.target.closest('[data-map-zone]');
    if(zone&&SIM){const era=mapSelection;mapSelection=zone.dataset.mapZone==='all'?null:+zone.dataset.mapZone;renderSide(S.run.phase);ponte('zona',mapSelection);$('#sideBody').scrollTop=0;$('#sideBody .map-node[data-map-zone="'+(mapSelection==null?era:mapSelection)+'"]')?.focus({preventScroll:true});return;}
    const event=e.target.closest('[data-map-event]');
    if(event&&SIM){const ev=SIM.phases[S.run.phase].events[+event.dataset.mapEvent];if(!ev?.place)return;stopPlay();if(S.settings.followOnly&&!ev.ids.some(id=>(S.followed||[]).includes(id))){S.settings.followOnly=false;renderLive(true);}const card=$('#phBody [data-map-step="'+ev.place.seq+'"]');if(card){if(!largo())apriLato(false);card.tabIndex=-1;card.scrollIntoView({block:'center',behavior:AN.reduced?'auto':'smooth'});card.focus({preventScroll:true});}return;}
    const nn = e.target.closest('[data-net-node]');
    if (nn && SIM) { const id = nn.dataset.netNode; netSel = netSel === id ? null : id; renderSide(S.run.phase); const back = $('#sideBody .net [data-net-node="' + CSS.escape(id) + '"]'); if (back) back.focus({ preventScroll: true }); return; }
    const b = e.target.closest('[data-net]'); if (!b || !SIM) return;
    const c = b.dataset.net; if (netOff.has(c)) netOff.delete(c); else netOff.add(c);
    renderSide(S.run.phase);
  });
  const netFocus = (id) => {
    const svg = $('#sideBody .net'); if (!svg || netSel) return;
    svg.classList.toggle('focus', !!id);
    $$('.edge', svg).forEach((p) => p.classList.toggle('on', !!id && (p.dataset.a === id || p.dataset.b === id)));
    $$('.node', svg).forEach((g) => g.classList.toggle('on', g.dataset.netNode === id));
  };
  $('#sideBody').addEventListener('mouseover', (e) => {
    const g = e.target.closest('.net .node'); netFocus(g ? g.dataset.netNode : null);
    // mappa delle zone: al passaggio si accendono i passaggi della zona
    const z = e.target.closest('.map-node'), svg = $('#sideBody .arena-graph svg');
    if (svg) $$('.link', svg).forEach((l) => l.classList.toggle('hl', !!z && (l.dataset.a === z.dataset.mapZone || l.dataset.b === z.dataset.mapZone)));
  });
  $('#sideBody').addEventListener('focusin', (e) => { const g = e.target.closest('.net .node'); if (g) netFocus(g.dataset.netNode); });
  $('#sideBody').addEventListener('mouseleave', () => netFocus(null));
  $('#sideBody').addEventListener('keydown', (e) => { const g = e.target.closest('.net .node'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  $('.stabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || !SIM) return; if (lato && sideTab === b.dataset.s) return apriLato(false); sideTab = b.dataset.s; renderSide(S.run.phase); apriLato(true); });
  /* il pannello di servizio è un cassetto: fuori restano le linguette. Toccarne una la apre, ritoccarla la richiude; toccare una
     zona nel mondo apre la sua scheda, e lasciarla la rimette via (solo se c'è posto per tutti e due) */
  let lato = window.innerWidth >= 1720, latoDaZona = false;
  $('.salta').addEventListener('click', (e) => { e.preventDefault(); $('#contenuto').focus(); });
  // la scena ferma di cast e arena viene coperta dalla pagina che le sale sopra: se il fuoco ci torna con la tastiera, si risale a mostrarla
  document.addEventListener('focusin', (e) => {
    const el = e.target; if (!el.matches(':focus-visible') || el.closest('dialog')) return;
    let s = el.parentElement; while (s && getComputedStyle(s).position !== 'sticky') s = s.parentElement;
    if (!s) return;
    const r = el.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (h && !s.contains(h) && !h.closest('.testa, .molo, .passi, .player')) window.scrollTo({ top: window.scrollY + s.parentElement.getBoundingClientRect().top, behavior: 'auto' });
  });
  const largo = () => window.innerWidth >= 1000;
  function apriLato(v, daZona) {
    lato = !!v; latoDaZona = !!(v && daZona); $('#liveBody').classList.toggle('lato-aperto', lato);
    $$('.stabs button').forEach((b) => b.setAttribute('aria-expanded', String(lato && b.dataset.s === sideTab))); coperto();
  }
  function coperto() { $('.dr-testo').inert = lato && !largo(); }
  apriLato(lato); window.addEventListener('resize', coperto);
  $('#liveLato').addEventListener('keydown', (e) => { if (e.key === 'Escape' && lato) { e.stopPropagation(); apriLato(false); $('.stabs [aria-selected="true"]').focus(); } });
  function go(k) { if (!SIM || (S.run.gioco && PT.aperto())) return; S.run.phase = Math.max(0, Math.min(SIM.phases.length - 1, k)); renderLive(false); if (playing) schedulePlay(); }
  let gate = false;
  async function next() {
    if (!SIM || gate) return;
    if (S.run && S.run.ospite) return;
    if (S.run.phase >= SIM.phases.length - 1) { stopPlay(); publishState(true); location.hash = '#esito'; return; }
    if (S.run.gioco && PT) { gate = true; try { await processActions(); await beforePhase(S.run.phase + 1); } finally { gate = false; } if (!SIM) return; }
    go(S.run.phase + 1);
    if (S.run.phase >= SIM.phases.length - 1) stopPlay();
    const col = $('.dr-testo'), chi = col.scrollTop > 0 ? col : window;
    if ((chi === col ? col.scrollTop : window.scrollY) > 200 && (!playTimer || scesa)) { scesa = false; chi.scrollTo({ top: 0, behavior: AN.reduced ? 'auto' : 'smooth' }); }
  }
  function phaseReadDelay(ph, speed, adaptive) {
    if (!adaptive) return SPEED[speed] || SPEED.normale;
    const text = [ph.title, ph.intro, ...ph.events.flatMap((e) => [e.plain, ...(e.echo || []).map((x) => x.plain)])].filter(Boolean).join(' ');
    const words = text.trim().split(/\s+/).length + (ph.deaths || []).length * 4;
    const factor = { lenta: 1, normale: 2, veloce: 4 }[speed] || 2;
    return Math.min(180000, Math.max(7000, 2000 + words * 285) / factor);
  }
  function syncPlay() { $('#playIcon').innerHTML = playing ? IC.pause : IC.play; $('#playBtn').setAttribute('aria-label', playing ? 'Pausa' : 'Riproduci'); }
  function stopPlay() { playing = false; if (playTimer) { clearTimeout(playTimer); playTimer = null; } if ($('#playIcon')) syncPlay(); }
  function schedulePlay() {
    if (playTimer) clearTimeout(playTimer);
    const ms = Math.round(phaseReadDelay(SIM.phases[S.run.phase], S.settings.speed, S.settings.adaptivePlay));
    $('#playBtn').setAttribute('data-ms', ms); // quanto manca alla fase dopo: la banda su «Avanti» si riempie in questo tempo
    playTimer = setTimeout(() => { playTimer = null; if (playing) next(); }, ms);
  }
  function startPlay() { stopPlay(); if (!SIM || (S.run && S.run.ospite) || document.hidden || S.run.phase >= SIM.phases.length - 1) return; playing = true; schedulePlay(); syncPlay(); }
  $('#nextBtn').addEventListener('click', () => { if (gate) return; stopPlay(); next(); });
  $('#prevBtn').addEventListener('click', () => { if (S.run && S.run.ospite) return; stopPlay(); lastRendered = -2; go(S.run.phase - 1); });
  $('#playBtn').addEventListener('click', () => { if (!SIM) return; if (playing) return stopPlay(); if (S.run.phase >= SIM.phases.length - 1) go(0); startPlay(); next(); });
  $('#speedSeg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.settings.speed = b.dataset.v; save(); $$('#speedSeg button').forEach((x) => x.setAttribute('aria-pressed', x === b)); if (playing) startPlay(); });
  $('#readBar').addEventListener('click', (e) => {
    const f = e.target.closest('[data-evf]');
    if (f) { const k = f.dataset.evf || null; evFilter = evFilter === k ? null : k; if (SIM) renderLive(true); const back = $('#rbChips [data-evf="' + (evFilter || '') + '"]'); if (back) back.focus({ preventScroll: true }); return; }
    const m = e.target.closest('#rbMore'); if (m) { const p = $('#rbPanel'); p.hidden = !p.hidden; m.setAttribute('aria-expanded', String(!p.hidden)); return; }
    const sg = e.target.closest('#densSeg button, #sizeSeg button, #orderSeg button');
    if (sg) { const key = { densSeg: 'density', sizeSeg: 'size', orderSeg: 'order' }[sg.parentElement.id]; S.settings.read = readPrefs(Object.assign({}, S.settings.read, { [key]: sg.dataset.v })); save(); if (SIM) renderLive(true); else syncReadControls(); }
  });
  $('#rbPanel').addEventListener('change', (e) => { const c = e.target.closest('[data-read]'); if (!c) return; S.settings.read = readPrefs(Object.assign({}, S.settings.read, { [c.dataset.read]: c.checked })); save(); if (SIM) renderLive(true); });
  $('#phBody').addEventListener('click', (e) => { const f = e.target.closest('.ev-empty [data-evf]'); if (f) { evFilter = null; if (SIM) renderLive(true); const b = $('#rbChips [data-evf=""]'); if (b) b.focus({ preventScroll: true }); } });
  ['hideFuture', 'adaptivePlay', 'reduceMotion', 'followOnly'].forEach((key) => $('#' + key).addEventListener('change', (e) => {
    S.settings[key] = e.target.checked; save();
    if (key === 'reduceMotion') AN.setReduced(S.settings.reduceMotion);
    if (SIM && curView === 'diretta') renderLive(true);
    if (playing) schedulePlay();
  }));
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stopPlay(); stopHomeLoop(); } else if (curView === 'home') startHomeLoop(); });
  $('#timeline').addEventListener('click', (e) => { const b = e.target.closest('.tph'); if (!b) return; stopPlay(); lastRendered = -2; go(+b.dataset.k); });
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || $('#v-diretta').hidden || /input|textarea|select/i.test(e.target.tagName) || $$('dialog').some((d) => d.open)) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); stopPlay(); next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stopPlay(); lastRendered = -2; go(S.run.phase - 1); }
    else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); $('#playBtn').click(); }
  });

  /* =============== SCHEDA CONCORRENTE =============== */
  function openProfile(id) {
    const t = BY[id]; if (!t) return;
    stopPlay();
    const theme = resultTheme(SIM), soft = !!theme.soft;
    const atRes = curView === 'esito';
    const i = atRes ? SIM.phases.length - 1 : S.run.phase || 0;
    const snap = SIM.phases[i].snap;
    const dead = !t.alive && t.deathPhase <= i;
    const kills = atRes ? t.kills : snap.kills[id] || 0;
    const hist = [];
    SIM.phases.slice(0, i + 1).forEach((p, k) => p.events.forEach((e) => { if (e.ids.includes(id)) hist.push({ e, p, k }); }));
    const ally = snap.allies[id] != null && !dead ? snap.alive.filter((x) => x !== id && snap.allies[x] === snap.allies[id]) : [];
    const st = dead ? [] : snap.st[id] || [], inv = dead ? [] : snap.inv[id] || [];
    const winner = atRes && t.alive;
    let tests = 0, passed = 0;
    if (atRes) { tests = t.tests || 0; passed = t.testsPassed || 0; } else SIM.phases.slice(0, i + 1).forEach((p) => p.events.forEach((e) => { if (e.test && e.test.who === id) { tests++; if (e.test.pass) passed++; } }));
    const tc = t.color || (typeof teamColor === 'function' ? teamColor(t.team || 1) : '');
    const outWhen = dead ? phaseInfo(SIM.phases, t.deathPhase, theme, true).short : '', outShort = dead ? whenLabel(theme, t.deathPhase, t.deathDay) : '';
    const status = winner ? (soft ? 'Ha vinto' : G3(t.gender, 'Vincitore', 'Vincitrice', 'Vincitorə')) : dead ? (soft ? 'Fuori dai giochi' : G3(t.gender, 'Morto', 'Morta', 'Mortə')) : 'In gara';
    const tile = (n, l, cls) => '<div class="pf-kpi' + (cls ? ' ' + cls : '') + '"><b>' + n + '</b><span>' + esc(l) + '</span></div>';
    const traits = t.traits.map((x) => TRAITS[x]).filter(Boolean);
    const people = !dead ? peopleHTML(t, snap, i) : '';
    const rel = relHTML(id, snap, dead, atRes), proms = promisesHTML(t, dead ? t.deathPhase : i, atRes);
    const bondsN = ally.length + (((snap.rel || {})[id] || {}).top || []).length * (dead ? 0 : 1);
    const tabs = [['now', dead ? 'Com’è finita' : 'Adesso', ''], ['bonds', 'Legami', bondsN || ''], ['story', 'Storia', hist.length || ''], ['self', 'Profilo', '']];
    const panel = (k, html) => '<section class="pf-panel" role="tabpanel" id="pfp-' + k + '" aria-labelledby="pft-' + k + '"' + (profTab === k ? '' : ' hidden') + '>' + html + '</section>';
    const sec = (title, body, extra) => '<section class="pf-sec"><h3>' + title + (extra ? ' <small>' + extra + '</small>' : '') + '</h3>' + body + '</section>';
    const nowPanel = dead
      ? '<div class="pf-death"><span class="pf-kick" style="--n:' + (outWhen.length + 8) + '">' + esc((soft ? 'Uscit' + G3(t.gender, 'o', 'a', 'ə') : G3(t.gender, 'Morto', 'Morta', 'Mortə')) + ' · ' + outWhen.replace(/atto (\d)/, 'atto\u00a0$1')) + '</span><p>' + linkify(t.deathHtml || '') + '</p>' +
        (t.deathCause && causeTxt(t, theme) ? '<p class="pf-cause"><span>Causa</span> <b style="--n:' + causeTxt(t, theme).length + '">' + esc(causeTxt(t, theme)) + '</b></p>' : '') +
        ((t.killerIds || []).length ? '<div class="pf-killers"><span>Per mano di</span>' + t.killerIds.filter((k) => BY[k]).map((k) => '<button type="button" class="pf-person" data-prof="' + esc(k) + '">' + avHTML(BY[k]) + '<b style="--n:' + BY[k].name.length + '">' + esc(BY[k].name) + '</b></button>').join('') + '</div>' : '') + '</div>'
      : nowHTML(t, snap, i, theme) +
        (snap.vit && snap.vit[id] ? sec('Condizione fisica', vitalsHTML(snap.vit[id], theme) + '<div class="chips pf-st">' + (st.length ? st.map((x) => '<span class="chip st">' + esc(statusLabel(x, t, theme)) + '</span>').join('') : '<span class="chip ok">Nessun malanno</span>') + '</div>') : '') +
        sec('Zaino', bagHTML(inv, theme, t), plural(inv.length, 'oggetto', 'oggetti'));
    const allyHTML = dead ? '' : sec('Alleanza', ally.length ? '<div class="pf-people">' + ally.map((x) => '<button type="button" class="pf-person" data-prof="' + esc(x) + '">' + avHTML(BY[x]) + '<b style="--n:' + Math.max(Math.ceil(BY[x].name.length / 2) + 1, ...BY[x].name.split(' ').map((p) => p.length)) + '">' + esc(BY[x].name) + '</b></button>').join('') + '</div>' : '<p class="help">Gioca da sol' + G3(t.gender, 'o', 'a', 'ə') + ', per ora.</p>', ally.length ? plural(ally.length, 'alleato', 'alleati') + ' in gara' : '');
    const bondsPanel = (allyHTML + rel + people + proms) || '<p class="help">Nessun legame da raccontare.</p>';
    const storyPanel = sec('Cronaca', chronHTML(hist, theme, id), plural(hist.length, 'evento', 'eventi')) + '<div id="profHistory"></div>';
    const selfPanel = sec('Tratti', traits.length ? '<div class="pf-traits-list">' + traits.map((x) => '<div class="pf-trait"><b style="--n:' + x.name.length + '">' + esc(x.name) + '</b><p>' + esc(x.desc || '') + '</p></div>').join('') + '</div>' : '<p class="help">Nessun tratto: conta solo sulle caratteristiche.</p>') + attrHTML(t, theme, i, atRes) + diaryHTML(t, dead ? t.deathPhase : i);
    const detto = status + (dead ? ' · ' + outShort.toLowerCase() : '') + (atRes && t.rank ? ' · ' + t.rank + '° posto' : '');
    // un nome lungo di più parole va a capo nel punto migliore, mai dopo un «de» o un «di»: --n è lungo quanto il nome, --m quanto la riga più lunga
    const pz = t.name.split(' '), riga = (k) => Math.max(pz.slice(0, k).join(' ').length, pz.slice(k).join(' ').length), peso = (k) => riga(k) + (/^(d[aei]l?|dell[aeo]|l[aeo]|e|el|al|van|von)$/i.test(pz[k - 1]) ? 4 : 0), capo = pz.reduce((m, _, k) => (k && peso(k) < peso(m) ? k : m), 1);
    const due = pz.length < 2 ? '' : t.name.length > 12 ? 'due due-t' : t.name.length > 9 ? 'due-t' : '';
    $('#profBody').innerHTML =
      '<div class="dh pf-dh" style="--tc:' + esc(tc) + '"><h2 class="cartello" id="h-prof"><span class="' + due + '" style="--n:' + t.name.length + ';--m:' + riga(capo) + '">' + esc(pz.slice(0, capo).join(' ')) + (pz.length > 1 ? ' <br>' + esc(pz.slice(capo).join(' ')) : '') + '</span> <span class="pf-status' + (dead ? ' fuori' : winner ? ' primo' : '') + '" style="--n:' + detto.length + '">' + esc(detto) + '</span></h2><button class="fin-x" type="button" data-close aria-label="Chiudi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20"/></svg></button></div>' +
      '<aside class="fin-figura pf-hero ' + (winner ? 's-win' : dead ? 's-dead' : 's-alive') + '" style="--tc:' + esc(tc) + ';--c:' + esc(tc) + '">' + avHTML(t, { dead }) +
        // chi è caduto ha la stampa tagliata in due: la seconda metà, spostata, è una copia
        (dead ? '<div class="pf-meta" aria-hidden="true">' + avHTML(t, { dead }) + '</div>' : winner ? '<b class="pf-primo" aria-hidden="true">1</b>' : '') +
        '<div class="pf-id"><p class="pf-team"><i></i>Squadra ' + t.team + '</p>' +
          '<div class="pf-tchips">' + (traits.length ? traits.map((x) => '<span class="chip" title="' + esc(x.desc || '') + '">' + esc(x.name) + '</span>').join('') : '<span class="chip dim">Nessun tratto</span>') + '</div>' +
          '<div class="pf-fare"><div id="profFollow" class="pf-actions"></div>' + (typeof PT !== 'undefined' && PT && S.run && S.run.gioco && atEdge() && S.run.phase < SIM.phases.length - 1 && SIM.phases[S.run.phase].snap.alive.includes(t.id) && !S.run.gioco.doni[S.run.phase + 1] ? '<button type="button" class="btn sm pf-gift" data-gift="' + esc(t.id) + '">Manda un dono</button>' : '') + (typeof CT !== 'undefined' && CT && SIM && !t.alive && t.deathPhase <= (S.run ? S.run.phase : 0) ? '<button type="button" class="btn sm pf-card" data-cart="eliminazione" data-id="' + esc(t.id) + '">Cartolina</button>' : '') + '</div></div></aside>' +
      (SIM.tributes.length > 1 ? (() => { const all = SIM.tributes, k = all.indexOf(t), v = (n) => all[(k + n + all.length) % all.length]; return '<div class="fin-gira"><button type="button" data-gira="-1" data-id="' + esc(v(-1).id) + '" aria-label="Scheda precedente: ' + esc(v(-1).name) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button><span><b>' + (k + 1) + '</b> di ' + all.length + '</span><button type="button" data-gira="1" data-id="' + esc(v(1).id) + '" aria-label="Scheda successiva: ' + esc(v(1).name) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg></button></div>'; })() : '') +
      '<div class="db pf-db">' +
        '<div class="pf-kpis">' + tile(kills, kills === 1 ? (soft ? 'eliminazione' : 'uccisione') : (soft ? 'eliminazioni' : 'uccisioni'), kills ? 'hot' : '') + tile(hist.length, hist.length === 1 ? 'evento vissuto' : 'eventi vissuti') + (dead ? tile(esc(outShort).replace(/^(\D+?)\s*(\d+)$/, '<small>$1</small>$2'), 'uscita', 'txt') : tile(ally.length, ally.length === 1 ? 'alleato in gara' : 'alleati in gara')) + tile(tests ? passed + '<small>/' + tests + '</small>' : '–', 'prove riuscite') + '</div>' +
        '<div class="pf-tabs" role="tablist" aria-label="Sezioni della scheda">' + tabs.map(([k, l, n]) => '<button type="button" role="tab" id="pft-' + k + '" data-ptab="' + k + '" aria-controls="pfp-' + k + '" aria-selected="' + (profTab === k) + '" tabindex="' + (profTab === k ? 0 : -1) + '"><span>' + esc(l) + '</span>' + (n ? '<span class="pf-n">' + n + '</span>' : '') + '</button>').join('') + '</div>' +
        panel('now', nowPanel) + panel('bonds', bondsPanel) + panel('story', storyPanel) + panel('self', selfPanel) +
      '</div>';
    if (typeof studio !== 'undefined' && studio) studio.renderProfile(t, i);
    if (!$('#profDlg').open) $('#profDlg').showModal();
    $('#profDlg').scrollTop = 0;
  }
  // la scheda è divisa in quattro schede interne; resta aperta quella scelta l'ultima volta
  let profTab = 'now';
  const VIT_WORD = (x) => (x >= 80 ? 'ottima' : x >= 55 ? 'buona' : x >= 25 ? 'bassa' : 'critica');
  function vitalsHTML(v, theme) {
    const lb = vitLabels(theme), m = arenaOf(theme.id).meter;
    const rows = [['hp', lb.hp, v[0]], ['en', lb.en, v[1]], ['mo', lb.mo, v[2]], ['food', lb.food, v[3]]].map(([k, n, x]) => ({ k, n, x, w: VIT_WORD(x), bad: x < 25 }));
    if (m && v[4] >= 0) { const thr = m.thr || 60; rows.push({ k: 'pr', n: m.name, x: v[4], w: v[4] >= thr ? 'pericoloso' : v[4] >= thr * 0.6 ? 'in aumento' : 'sotto controllo', bad: v[4] >= thr, note: 'pericoloso da ' + thr }); }
    return '<div class="pf-vit">' + rows.map((r) => '<div class="pv vbar ' + r.k + (r.bad ? ' bad' : '') + '" style="--x:' + r.x + '"><div class="pv-top"><span>' + esc(r.n) + '</span><b>' + r.x + '</b><em>' + esc(r.w) + '</em></div><i><b style="width:' + r.x + '%"></b>' + (r.k === 'pr' && m ? '<u style="left:' + (m.thr || 60) + '%" title="' + esc(r.note) + '"></u>' : '') + '</i></div>').join('') + '</div>';
  }
  // la cronaca di chi si sta guardando (id): il giorno è una cifra gigante, le sue uccisioni si contano, la sua fine chiude la colonna
  function chronHTML(hist, theme, id) {
    if (!hist.length) return '<p class="help">Nessun evento ancora.</p>';
    let conto = 0, prima = '';
    const giorno = (s) => { const m = /^(.*?)\s*(\d+)$/.exec(s); return m ? '<small>' + esc(m[1]) + '</small> <b style="--n:' + m[2].length + '">' + m[2] + '</b>' : '<b class="intero" style="--n:' + s.length + '">' + esc(s) + '</b>'; };
    // il momento si scrive solo quando cambia
    const voce = ({ e, inf }) => {
      const via = (e.deaths || []).filter((x) => BY[x]), fine = via.includes(id), presi = via.filter((x) => x !== id && (BY[x].killerIds || []).includes(id)), quando = inf.short === prima ? '' : inf.short; prima = inf.short; conto += presi.length;
      return '<li class="pf-ev' + (fine ? ' ev-fine' : presi.length ? ' ev-colpo' : via.length ? ' ev-lutto' : '') + '" style="--cc:var(--c-' + esc(e.cat || 'none') + ')">' + (quando ? '<span class="pf-when">' + esc(quando.replace(/atto (\d)/, 'atto\u00a0$1')) + '</span>' : '') +
        (presi.length ? '<span class="pf-preda">' + presi.map((x) => avHTML(BY[x], { dead: true, btn: true })).join('') + '<span class="pf-conta"><em>' + (theme.soft ? 'Eliminazione' : 'Uccisione') + '</em> <b>' + conto + '</b></span></span>' : '') + '<p>' + linkify(e.html) + '</p></li>';
    };
    const groups = [];
    hist.forEach(({ e, k }) => { const inf = phaseInfo(SIM.phases, k, theme, true); let g = groups[groups.length - 1]; if (!g || g.label !== inf.group.label) groups.push((g = { label: inf.group.label, items: [] })); g.items.push({ e, inf }); });
    return '<ol class="pf-chron">' + groups.map((g) => '<li><span class="pf-day">' + giorno(g.label) + '</span><ul>' + g.items.map(voce).join('') + '</ul></li>').join('') + '</ol>';
  }
  function setProfTab(k, focus) {
    if (!$('#pfp-' + k)) return;
    profTab = k;
    $$('#profBody [role="tab"]').forEach((b) => { const on = b.dataset.ptab === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    $$('#profBody .pf-panel').forEach((p) => (p.hidden = p.id !== 'pfp-' + k));
    // chi ha già letto più in basso riparte dall'inizio della sezione scelta, con le linguette in cima
    const dlg = $('#profDlg'), top = $('#profBody .pf-kpis'), y = top ? top.getBoundingClientRect().bottom - dlg.getBoundingClientRect().top + dlg.scrollTop : 0;
    if (top && dlg.scrollTop > y) dlg.scrollTop = y;
    // sul telefono sdraiato la sezione comincia sotto al bordo: si sale fin lì, sennò sembra che il tocco non faccia niente
    else if (top && y > dlg.scrollTop + dlg.clientHeight - 140) dlg.scrollTo({ top: y, behavior: AN.reduced ? 'auto' : 'smooth' });
  }
  function attrHTML(t, theme, i, atRes) {
    if (!t.attr) return '';
    let total = t.tests || 0, passed = t.testsPassed || 0;
    if (!atRes) {
      total = 0; passed = 0;
      SIM.phases.slice(0, i + 1).forEach((p) => p.events.forEach((e) => {
        if (e.test && e.test.who === t.id) { total++; if (e.test.pass) passed++; }
      }));
    }
    const tests = total ? '<small>prove superate ' + passed + ' su ' + total + '</small>' : '';
    const key = theme ? arenaOf(theme.id).key || [] : [];
    // dalla più alta alla più bassa: una torre che dice da sola che tipo è
    const righe = D.attrs.map((a) => ({ a, v: t.attr[a.id] != null ? t.attr[a.id] : 5 })).sort((x, y) => y.v - x.v);
    return '<div class="pf-doti"><div class="sub">Caratteristiche ' + tests + '</div>' + (key.length ? '<p class="help keylegend"><span class="keymark">★</span> Le caratteristiche con la stella contano di più in quest\'arena.</p>' : '') + '<div class="abars">' +
      righe.map(({ a, v }) => { return '<div class="abar' + (key.includes(a.id) ? ' key' : '') + (v >= 8 ? ' alta' : v <= 3 ? ' bassa' : '') + '" style="--v:' + v + '" title="' + esc((D.attrDesc || {})[a.id] || '') + '"><span>' + (key.includes(a.id) ? '<span class="keymark">★</span> ' : '') + a.name + '</span><i><b style="width:' + v * 10 + '%" class="' + (v >= 8 ? 'hi' : v <= 3 ? 'lo' : '') + '"></b></i><em>' + v + '</em></div>'; }).join('') + '</div></div>';
  }
  function relHTML(id, snap, dead, atRes) {
    const r = (snap.rel || {})[id]; if (!r) return '';
    const alive = new Set(snap.alive), av = (x, morto) => '<span class="relchi">' + avHTML(BY[x], { dead: !!morto, btn: true }) + '<b>' + esc(BY[x].name) + '</b></span>';
    const t = BY[id], rows = [], badges = [];
    if (r.f >= 5) badges.push('<span class="badge2 star">Beniamin' + G3(t.gender, 'o', 'a', 'ə') + ' del pubblico</span>');
    else if (r.f >= 3) badges.push('<span class="badge2 star">Popolare</span>');
    if ((snap.kills[id] || 0) >= 3) badges.push('<span class="badge2 hot">Temut' + G3(t.gender, 'o', 'a', 'ə') + '</span>');
    if (r.tr) badges.push('<span class="badge2 hot">' + G3(t.gender, 'Traditore', 'Traditrice', 'Traditorə') + '</span>');
    if (r.p && BY[r.p]) badges.push('<span class="badge2 love">In coppia</span>');
    if (!dead) {
      if (r.p && BY[r.p]) rows.push('<div class="relrow r-amore"><span class="lbl">Ama</span>' + av(r.p) + '</div>');
      else if (r.lost && BY[r.lost]) rows.push('<div class="relrow r-lutto"><span class="lbl">Ha perso</span>' + av(r.lost, true) + '</div>');
      r.g.filter(([x]) => alive.has(x)).forEach(([x, why, v]) => rows.push('<div class="relrow r-odio"><span class="lbl">Vuole vendetta su</span>' + av(x) + '<span class="lbl perche">' + (why === 'kill' && v && BY[v] ? 'per ' + esc(BY[v].name) : why === 'betray' ? 'per un tradimento' : why === 'steal' ? 'per un furto' : 'per un agguato') + '</span></div>'));
      r.o.filter((x) => alive.has(x)).forEach((x) => rows.push('<div class="relrow"><span class="lbl">Deve un favore a</span>' + av(x) + '</div>'));
      const hunters = snap.alive.filter((x) => x !== id && snap.rel[x] && snap.rel[x].g.some(([y]) => y === id));
      if (hunters.length) rows.push('<div class="relrow r-odio"><span class="lbl">Ricercat' + G3(t.gender, 'o', 'a', 'ə') + ' da</span>' + hunters.map((x) => av(x)).join('') + '</div>');

    }
    if (!badges.length && !rows.length) return '';
    return '<div class="pf-conti"><div class="sub">' + (rows.length ? 'Reputazione e conti in sospeso' : 'Reputazione') + '</div>' + (badges.length ? '<div class="badges">' + badges.join('') + '</div>' : '') + (rows.length ? '<div class="rel">' + rows.join('') + '</div>' : '') + '</div>';
  }

  $('#profDlg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-ptab]'); if (b) return setProfTab(b.dataset.ptab);
    const g = e.target.closest('[data-gira]'); if (g) { const v = g.dataset.gira; openProfile(g.dataset.id); voltaPagina($('#profDlg'), +v); const back = $('#profBody [data-gira="' + v + '"]'); if (back) back.focus({ preventScroll: true }); }
  });
  $('#profDlg').addEventListener('keydown', (e) => {
    const b = e.target.closest('[role="tab"]'); if (!b || !/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key)) return;
    const all = $$('#profBody [role="tab"]'), k = all.indexOf(b); e.preventDefault();
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : (k + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length;
    setProfTab(all[n].dataset.ptab, true);
  });

  /* =============== ESITO =============== */
  const STORY = {
    amore: ['La grande storia d\'amore', { insieme: 'Hanno attraversato l\'arena insieme.', tragico: 'Entrambe le persone sono uscite dai giochi.', spezzato: 'Una delle due persone non ce l\'ha fatta.', finito: 'La relazione è finita prima della fine della partita.' }],
    amicizia: ['L\'amicizia più forte', { armi: 'Hanno combattuto fianco a fianco.' }],
    nemesi: ['La nemesi', {}], tradimento: ['Il tradimento più crudele', { pagato: 'Chi ha tradito non è arrivato alla fine.' }],
    pieta: ['Un gesto di pietà', {}], nonCorrisposto: ['Amore non corrisposto', { respinto: 'Una dichiarazione. Risposta: no.' }],
    mentore: ['Una guida preziosa', {}], odio: ['L\'odio più profondo', {}], paura: ['La paura più grande', {}],
  };
  const STORY_LINE = { amore: '{a} e {b}', amicizia: '{a} e {b}', nemesi: '{a} contro {b}', tradimento: '{a} ha tradito {b}', pieta: '{a} ha risparmiato {b}', nonCorrisposto: '{a} per {b}', mentore: '{a} ha insegnato a {b}', odio: '{a} e {b}', paura: '{a} aveva paura di {b}' };
  function storiesHTML(st, soft) {
    const list = (st.stories || []).filter((x) => BY[x.a] && BY[x.b]);
    if (!list.length) return '';
    const MM = Object.assign({}, MND.mem || {}, BDS.mem || {}, soft ? Object.assign({}, MND.memSoft || {}, BDS.memSoft || {}) : {});
    const quotes = (a, b) => { const l = ((BY[a].mem || {})[b] || []).filter((m) => MM[m.k]).slice(-2).map((m) => '<li><b>' + esc(BY[a].name) + ':</b> «' + fill(MM[m.k], [a, b, m.x]) + '»</li>'); return l; };
    return '<section class="block" data-es="storie">' + strisce('Le storie', 'della partita') + '<p class="es-dice">I legami che hanno segnato questa partita, tra chi c\'è ancora e chi non c\'è più.</p><div class="bstories">' +
      list.map((x) => {
        const [title, notes] = STORY[x.k] || [x.k, {}];
        const line = (STORY_LINE[x.k] || '{a} e {b}').replace('{a}', esc(BY[x.a].name)).replace('{b}', esc(BY[x.b].name));
        const q = quotes(x.a, x.b).concat(quotes(x.b, x.a)).slice(0, 3);
        return '<article class="story2 k-' + esc(x.k) + '"><div class="s2av">' + avHTML(BY[x.a], { btn: true, dead: !BY[x.a].alive }) + avHTML(BY[x.b], { btn: true, dead: !BY[x.b].alive }) + '</div><div><span class="eyebrow">' + esc(title) + '</span><b>' + line + '</b>' + (notes[x.note] ? '<p class="help">' + esc(notes[x.note]) + '</p>' : '') + (q.length ? '<ul>' + q.join('') + '</ul>' : '') + '</div></article>';
      }).join('') + '</div></section>';
  }
  function ecoSummary(st, theme) {
    if (!st.causes) return '';
    const m = arenaOf(theme.id).meter;
    const lbl = theme.soft ? { wound: 'per perdita di reputazione', starve: 'per mancanza di energie', exhaust: 'per sfinimento', poison: 'per malessere', sick: 'per malessere', trap: 'per sabotaggio', accident: 'per un imprevisto', meter: m ? 'per ' + m.name.toLowerCase() : 'per le prove dell\'arena' } : { wound: 'per le ferite', starve: 'di fame', exhaust: 'di sfinimento', poison: 'di veleno', sick: 'di malattia', infect: 'per infezione', storm: 'nella tempesta', beast: 'per un\'aggressione notturna', trap: 'in trappola', accident: 'per incidente', meter: m ? 'per ' + m.name.toLowerCase() : 'per l\'arena' };
    const c = Object.entries(st.causes).filter(([k]) => lbl[k]).map(([k, v]) => v + ' ' + lbl[k]);
    const bits = [];
    if (st.shared) bits.push(plural(st.shared, 'pasto condiviso', 'pasti condivisi'));
    if (st.nursed) bits.push(plural(st.nursed, 'concorrente aiutato', 'concorrenti aiutati'));
    if (st.foraged) bits.push(plural(st.foraged, 'ricerca di cibo riuscita', 'ricerche di cibo riuscite'));
    if (st.trapsSet) bits.push(plural(st.trapsSet, 'trappola piazzata', 'trappole piazzate') + ' (' + plural(st.trapHits || 0, 'scatto', 'scatti') + ')');
    if (st.beasts) bits.push(plural(st.beasts, 'aggressione notturna', 'aggressioni notturne'));
    if (st.infected) bits.push(plural(st.infected, 'contagio', 'contagi') + ', ' + plural(st.cured || 0, 'cura riuscita', 'cure riuscite'));
    if (st.tough) bits.push(plural(st.tough, 'eliminazione evitata per un soffio', 'eliminazioni evitate per un soffio'));
    if (st.broken) bits.push(plural(st.broken, 'arma rotta', 'armi rotte'));
    if (st.looted) bits.push(plural(st.looted, 'oggetto razziato', 'oggetti razziati'));
    if (st.trades) bits.push(plural(st.trades, 'scambio', 'scambi'));
    if (st.promises) bits.push(plural(st.promises, 'promessa', 'promesse') + ' (' + plural(st.promisesKept || 0, 'mantenuta', 'mantenute') + ', ' + plural(st.promisesBroken || 0, 'tradita', 'tradite') + ')');
    if (st.spared) bits.push(plural(st.spared, theme.soft ? 'rivale risparmiato' : 'vita risparmiata', theme.soft ? 'rivali risparmiati' : 'vite risparmiate'));
    if (st.gossip) bits.push(plural(st.gossip, 'voce di corridoio', 'voci di corridoio'));
    if (st.breakups) bits.push(plural(st.breakups, 'rottura', 'rotture'));
    if (st.coalitions) bits.push(plural(st.coalitions, 'coalizione', 'coalizioni'));
    const met = (st.meteo || []).map((x) => x.n + ' (giorno ' + x.day + ')');
    if (!c.length && !bits.length && !met.length) return '';
    return '<div class="help eco-sum">' + (c.length ? '<p><b>Cause registrate</b>' + esc(c.join(', ')) + '</p>' : '') + (bits.length ? '<p><b>Conseguenze</b>' + esc(bits.join(', ')) + '</p>' : '') + (met.length ? '<p><b>Meteo</b>' + esc(met.join(', ')) + '</p>' : '') + '</div>';
  }
  function resultStats(st, soft) {
    const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
    const items = [
      [st.killDeaths, soft ? 'eliminazioni attribuite a un rivale' : 'morti per mano altrui', soft ? 'eliminazione attribuita a un rivale' : 'morte per mano altrui', true],
      [st.envDeaths, soft ? 'eliminazioni dovute all\'arena' : 'morti dovute all\'arena', soft ? 'eliminazione dovuta all\'arena' : 'morte dovuta all\'arena', true],
      [st.alliances, 'alleanze', 'alleanza'], [st.betrayals, 'tradimenti', 'tradimento'], [st.revenges, 'vendette', 'vendetta'],
      [st.couples, 'coppie', 'coppia'], [st.debtsRepaid, 'debiti saldati', 'debito saldato'], [st.amulets, 'salvataggi miracolosi', 'salvataggio miracoloso'],
      [st.sponsors, 'doni degli sponsor', 'dono degli sponsor'],
    ].filter((x) => x[3] || x[0]).map(([v, many, one]) => [v || 0, cap((v || 0) === 1 ? one : many)]);
    if (st.tests) items.push([(st.testsPassed || 0) + '<small>/' + st.tests + '</small>', 'Prove superate']);
    items.push([st.events, 'Eventi']);
    return '<div class="kstats">' + items.map(([v, l]) => '<div class="kstat"><b>' + v + '</b><span>' + l + '</span></div>').join('') + '</div>';
  }
  /* =============== LA BACHECA: trofei, album, rivincita, interviste =============== */
  const BC = window.LOS_BACHECA;
  // all'esito: si registra la partita (una volta sola) e si tengono i trofei nuovi per i ridisegni successivi
  function closeGame() {
    if (!BC || !S.run || !SIM) return [];
    const nuovi = BC.registra(S.run, SIM); closeGame.fresh = nuovi;
    if (nuovi.length) { S.run.trofeiNuovi = (S.run.trofeiNuovi || []).concat(nuovi.map((t) => t.id)); save(); }
    return (S.run.trofeiNuovi || []).map((id) => BC.TROFEI.find((t) => t.id === id)).filter(Boolean);
  }
  const trophyImg = (id) => { const T = (ART.assets.fx || {}).trofei || {}; return T[id] || T.coppa || ''; };
  function trophyHTML(t, on, when, scegli) {
    const hidden = t.segreto && !on;
    return '<li class="tr' + (on ? ' on' : '') + (hidden ? ' secret' : '') + '" data-tr="' + esc(t.id) + '" data-cat="' + esc(t.cat) + '">' + (scegli ? '<button type="button" class="tr-b" data-trofeo="' + esc(t.id) + '" aria-pressed="' + (t.id === trofeoSel) + '">' : '') + '<span class="tr-ic" aria-hidden="true">' + (trophyImg(t.id) && !hidden ? '<img src="' + esc(trophyImg(t.id)) + '" alt="" loading="lazy">' : '') + '</span><span class="tr-tx"><b>' + (hidden ? 'Trofeo segreto' : esc(t.nome)) + '</b><small>' + (hidden ? 'Si scopre giocando.' : esc(t.desc)) + '</small>' +
      (on && when ? '<em>' + new Date(when).toLocaleDateString('it-IT') + '</em>' : '') + '</span>' + (scegli ? '</button>' : '') + (on && CT ? '<button type="button" class="tr-share" data-cart="trofeo" data-id="' + esc(t.id) + '" aria-label="Cartolina del trofeo ' + esc(t.nome) + '">Condividi</button>' : '') + '</li>';
  }
  function resultsExtraHTML(nuovi) {
    if (!BC || !SIM) return { prima: '', dopo: '' };
    const theme = resultTheme(SIM), g = S.run && S.run.gioco, ctx = { soft: !!theme.soft, mentore: g && g.mentore, doni: g ? Object.values(g.doni) : [] };
    // le interviste: chi ha vinto e chi è caduto per ultimo
    const winner = SIM.winners[0], second = SIM.tributes.filter((t) => !t.alive).sort((a, b) => b.order - a.order)[0];
    const iv = (id, label) => { const t = BY[id]; if (!t) return ''; const qa = BC.intervista(SIM, id, ctx); return qa.length ? '<article class="iv">' + avHTML(t, { dead: !t.alive }) + '<div class="iv-in"><span class="iv-k">' + esc(label) + '</span><h3>' + esc(t.name) + '</h3><dl>' + qa.map((x) => '<dt>' + x.q + '</dt><dd>«' + x.a + '»</dd>').join('') + '</dl></div></article>' : ''; };
    const ivs = iv(winner, SIM.winners.length > 1 ? 'Tra chi ha vinto' : 'Chi ha vinto') + (second && second.id !== winner ? iv(second.id, theme.soft ? 'L’ultimo a uscire' : 'L’ultimo a cadere') : '');
    const ed = S.run.cfg.edizione || 1;
    const fest = g && g.festa ? g.festa : S.run.ospite && FS.stato ? { giocatori: FS.stato.giocatori || [] } : null;
    const festaH = fest && fest.giocatori.length ? (() => { const sc = PT.punteggi(SIM, fest); return '<section class="block fs-rank" data-es="festa">' + strisce('La classifica', 'della festa') + '<ol>' + sc.map((x, k) => '<li class="' + (k === 0 ? 'top' : '') + (S.run && S.run.ospite && x.p.remoto === FS.gid ? ' me' : '') + '" style="--pc:' + esc(x.p.colore || '#888') + '"><span class="fr-pos">' + (k + 1) + '</span><b class="fr-nm">' + esc(x.p.nome) + '</b>' + (x.campione ? avHTML(x.campione, { dead: !x.campione.alive }) + '<span class="fr-ch">' + esc(x.campione.name) + (x.win ? ' · vince' : ' · ' + x.campione.rank + 'º') + '</span>' : '<span class="fr-ch">senza campione</span>') + '<em class="fr-pt">' + x.punti + '<small> punti</small></em></li>').join('') + '</ol><p class="help">Punti: piazzamento del campione (10 per posizione guadagnata), 5 per eliminazione, 1 ogni 10 crediti, 50 se vince.</p></section>'; })() : '';
    return { prima: festaH + (nuovi.length ? '<section class="block tr-new" data-es="trofei">' + strisce('Trofei', 'sbloccati') + '<ul class="trlist">' + nuovi.map((t) => trophyHTML(t, true)).join('') + '</ul><button class="btn sm" type="button" data-bacheca="trofei">Tutti i trofei</button></section>' : ''), dopo:
      (ivs ? '<section class="block ivbox" data-es="interviste">' + strisce('Le interviste') + '<div class="ivs">' + ivs + '</div></section>' : '') +
      '<section class="block posterbox" data-es="locandina">' + strisce('Locandina') + '<img id="posterImg" alt="Locandina della partita" width="1080" height="1350"><div class="row"><button class="btn" type="button" data-cart="locandina">Salva la locandina</button></div></section>' +
      postcardsHTML() +
      '<section class="block rematch" data-es="rivincita"><h2>Rivincita' + (ed > 1 ? ' <span>edizione ' + (ed + 1) + '</span>' : '') + '</h2><p>Lo stesso cast torna nell’arena: chi è sopravvissuto porta una cicatrice e un po’ d’esperienza, chi è caduto torna con i conti in sospeso.</p><div class="row"><button class="btn primary" type="button" id="rRematch">Rivincita</button><button class="btn" type="button" data-bacheca="album">Album dei concorrenti</button></div></section>' };
  }
  /* =============== MODALITÀ FESTA: sullo stesso telefono e online =============== */
  const FE = window.LOS_FESTA;
  const FS = { tab: 'locale', giocatori: [], room: null, role: null, code: null, gid: null, off: null, stato: null, rev: 0, pubblicato: '', risposte: new Set(), ultimo: null };
  const fsPlayer = (i) => ({ id: 'p' + (i + 1) + Date.now().toString(36).slice(-3), nome: 'Giocatore ' + (i + 1), campione: null });
  function openFesta() {
    if (!PT) return;
    if (!FS.giocatori.length) FS.giocatori = [fsPlayer(0), fsPlayer(1)];
    stopPlay(); renderFesta(); const d = $('#festaDlg'); if (!d.open) d.showModal();
  }
  function castOptions(sel, taken) {
    return '<option value="">Chi scegli?</option>' + S.cast.map((t) => '<option value="' + esc(t.id) + '"' + (t.id === sel ? ' selected' : taken.has(t.id) ? ' disabled' : '') + '>' + esc(t.name || 'Senza nome') + ' · squadra ' + t.team + '</option>').join('');
  }
  function playersHTML() {
    const taken = new Set(FS.giocatori.map((p) => p.campione).filter(Boolean).concat(Object.values(FS.room && FS.role === 'host' ? FS.room.get().ingressi || {} : {}).map((x) => x.campione)));
    // ogni giocatore è una corsia nel suo colore: il volto del campione (o il posto vuoto), il nome, la scelta
    const volto = (p) => { const c = S.cast.find((t) => t.id === p.campione); return (c ? ' class="fs-c"' : '') + '><span class="fs-volto" aria-hidden="true">' + (c ? avHTML(c) : '?') + '</span>'; };
    return '<div class="fs-corsie" data-n="' + FS.giocatori.length + '"><ol class="fs-players">' + FS.giocatori.map((p, i) => '<li style="--pc:' + PT.COLORI[i % PT.COLORI.length] + ';--n:' + p.nome.length + '"' + volto(p) + '<input type="text" maxlength="24" value="' + esc(p.nome) + '" data-fs-nome="' + i + '" aria-label="Nome del giocatore ' + (i + 1) + '"><select data-fs-camp="' + i + '" aria-label="Campione di ' + esc(p.nome) + '">' + castOptions(p.campione, taken) + '</select>' +
      (FS.giocatori.length > 1 ? '<button type="button" class="iconbtn" data-fs-del="' + i + '" aria-label="Togli ' + esc(p.nome) + '">✕</button>' : '') + '</li>').join('') + '</ol>' +
      (FS.giocatori.length < 8 ? '<button type="button" class="btn sm" data-fs-add>Aggiungi un giocatore</button>' : '') + '</div>';
  }
  // l'ospite vede grande il campione che ha scelto (la foto, se c'è, arriva dalla stanza)
  function mioHTML(id) {
    const tree = FS.room ? FS.room.get() : {}, t = tree.cfg && tree.cfg.cast.find((x) => x.id === id);
    return t ? avHTML(Object.assign({}, t, { img: (tree.immagini || {})[t.id] || '' })) + '<b style="--n:' + Math.max(4, ...t.name.split(/\s+/).map((w) => w.length)) + '">' + esc(t.name) + '</b>' : '<i>?</i>';
  }
  function renderFesta() {
    $$('#festaDlg [data-fs]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.fs === FS.tab)));
    let h = '';
    if (FS.tab === 'locale') {
      h = playersHTML() + '<div class="fs-via"><p class="help">Lo schermo passa di mano a ogni turno. Servono almeno due giocatori, ognuno con il suo campione.</p><button type="button" class="btn primary lg" data-fs-start>Inizia la festa</button></div>';
    } else if (FS.role === 'host') {
      const ing = Object.entries(FS.room.get().ingressi || {});
      h = '<div class="fs-room"><span>Codice della stanza</span><b class="fs-code">' + esc(FS.code) + '</b><small>Gli amici aprono il gioco, scelgono «Online» → «Entra» e scrivono questo codice.</small></div>' +
        '<section class="fs-qui"><h3 class="fs-h">Giocatori su questo dispositivo</h3>' + playersHTML() + '</section>' +
        '<section class="fs-amici"><h3 class="fs-h">Amici collegati <span>' + ing.length + '</span></h3>' + (ing.length ? '<ul class="fs-guests">' + ing.map(([gid, x]) => { const c = x.campione && S.cast.find((t) => t.id === x.campione); return '<li class="' + (FS.visti[gid] && !online(gid) ? 'off' : 'on') + '">' + (c ? avHTML(c) : '') + '<b>' + esc(x.nome) + '</b> · ' + (c ? esc(c.name) : '<em>sta scegliendo…</em>') + '</li>'; }).join('') + '</ul>' : '<p class="help">Nessuno ancora: aspetta che entrino.</p>') + '</section>' +
        '<div class="fs-via"><button type="button" class="btn primary lg" data-fs-start>Inizia la festa</button><button type="button" class="btn" data-fs-leave>Chiudi la stanza</button></div>';
    } else if (FS.role === 'guest') {
      const cfg = FS.room.get().cfg, me = (FS.room.get().ingressi || {})[FS.gid] || {};
      const taken = new Set(Object.entries(FS.room.get().ingressi || {}).filter(([g]) => g !== FS.gid).map(([, x]) => x.campione));
      h = '<div class="fs-mio" aria-hidden="true">' + mioHTML(me.campione) + '</div>' +
        '<div class="fs-room"><span>Sei nella stanza</span><b class="fs-code">' + esc(FS.code) + '</b><small>' + (FS.room.get().stato ? 'La partita è cominciata.' : 'Aspetta che l’host inizi la partita.') + '</small></div>' +
        (cfg ? '<label class="field"><span>Il tuo campione</span><select data-fs-mycamp>' + '<option value="">Scegli…</option>' + cfg.cast.map((t) => '<option value="' + esc(t.id) + '"' + (t.id === me.campione ? ' selected' : taken.has(t.id) ? ' disabled' : '') + '>' + esc(t.name) + ' · squadra ' + t.team + '</option>').join('') + '</select></label>' : '<p class="help">In attesa della configurazione dall’host…</p>') +
        '<ol class="fs-poi" aria-label="Che cosa succede adesso"><li><b>L’intervista</b><span>Una domanda al tuo campione: rispondi tu.</span></li><li><b>Il primo consiglio</b><span>Che cosa fa appena suona il segnale.</span></li><li><b>La diretta</b><span>La manda avanti l’host. A ogni alba dai un ordine e fai una puntata.</span></li></ol>' +
        '<div class="fs-via"><button type="button" class="btn" data-fs-leave>Esci dalla stanza</button></div>';
    } else {
      const srv = FE ? FE.server() : '';
      h = '<div class="fs-online"><section><h3 class="fs-h"><b>Crea</b> una stanza</h3><p class="help">Questo dispositivo fa da regia: manda avanti la diretta, gli altri seguono e scelgono per il loro campione.</p><button type="button" class="btn primary" data-fs-create' + (srv ? '' : ' disabled') + '>Crea la stanza</button></section>' +
        '<section><h3 class="fs-h"><b>Entra</b> in una stanza</h3><label class="field"><span>Il tuo nome</span><input type="text" maxlength="24" id="fsName" value="' + esc(FS.ultimo || '') + '"></label><label class="field"><span>Codice</span><input type="text" maxlength="4" id="fsCode" autocomplete="off" style="text-transform:uppercase"></label><button type="button" class="btn" data-fs-join' + (srv ? '' : ' disabled') + '>Entra</button></section></div>' +
        '<details class="fs-server"' + (srv ? '' : ' open') + '><summary>Server della festa' + (srv ? ': collegato' : ': da impostare') + '</summary><p class="help">Per giocare online serve un database gratuito di Firebase: su console.firebase.google.com crea un progetto, aggiungi un «Realtime Database» in modalità di prova e incolla qui il suo indirizzo (finisce con firebasedatabase.app o firebaseio.com). Tutti i giocatori devono usare lo stesso indirizzo. Nella modalità di prova chiunque conosca l’indirizzo può leggere le stanze: non scriverci nulla di privato.</p>' +
        '<label class="field"><span>Indirizzo del database</span><input type="url" id="fsServer" placeholder="https://il-tuo-progetto-default-rtdb.europe-west1.firebasedatabase.app" value="' + esc(srv) + '"></label><button type="button" class="btn sm" data-fs-server>Salva l’indirizzo</button></details>';
    }
    // si riscrive solo se è cambiato qualcosa: il battito degli ospiti (ogni 6 s) non fa sfarfallare i volti né perdere il fuoco
    const b = $('#festaBody'); if (renderFesta.html === h && b.firstChild) return;
    renderFesta.html = h; b.innerHTML = h;
  }
  function leanCfg(cfg) { return Object.assign({}, cfg, { cast: cfg.cast.map((t) => Object.assign({}, t, { img: '' })) }); }
  function leaveRoom() { if (FS.stopBeat) FS.stopBeat(); FS.stopBeat = null; if (FE) FE.cancellaSessione(); FS.attese && FS.attese.forEach((w) => w.ctl.annulla && w.ctl.annulla()); if (FS.off) FS.off(); if (FS.room) { if (FS.role === 'host') FS.room.set('', null); else FS.room.set('ingressi/' + FS.gid, null); FS.room.close(); } Object.assign(FS, { room: null, role: null, code: null, gid: null, off: null, stato: null, pubblicato: '', visto: false, esitoDi: null, ripresa: false, finita: null }); FS.risposte = new Set(); document.body.classList.remove('fs-ospite');
    // la partita seguita resta: da qui in poi la guida chi la guarda
    if (S.run && S.run.ospite) { delete S.run.ospite; save(); if (SIM && curView === 'diretta') renderHud(); }
  }
  // chi è ospite e avvia (o riapre) una partita sua lascia la stanza: altrimenti al primo aggiornamento tornerebbe quella dell'host
  function lasciaStanza() {
    if (FS.role !== 'guest') return;
    const code = FS.code; leaveRoom(); runGeneration++; if (RUNNER) RUNNER.cancel(); simulationBusy(false);
    toast('Hai lasciato la stanza ' + code + ': questa partita è solo tua.');
  }
  $('#festaDlg').addEventListener('click', async (e) => {
    const tab = e.target.closest('[data-fs]'); if (tab) { FS.tab = tab.dataset.fs; renderFesta(); return; }
    if (e.target.closest('[data-fs-add]')) { FS.giocatori.push(fsPlayer(FS.giocatori.length)); renderFesta(); return; }
    const del = e.target.closest('[data-fs-del]'); if (del) { FS.giocatori.splice(+del.dataset.fsDel, 1); renderFesta(); return; }
    if (e.target.closest('[data-fs-server]')) { const u = $('#fsServer').value.trim(); if (u && !FE.serverValido(u)) { $('#festaMsg').textContent = 'Indirizzo non valido: deve essere un Realtime Database di Firebase (https://…firebasedatabase.app).'; return; } FE.setServer(u); $('#festaMsg').textContent = u ? 'Server salvato.' : 'Server rimosso.'; renderFesta(); return; }
    if (e.target.closest('[data-fs-create]')) { try { FS.code = FE.codice(); FS.room = FE.stanza(FS.code, 'host'); FS.role = 'host'; FS.room.set('meta', { build: window.LOS_BUILD || '', creata: Date.now() }); FS.room.set('cfg', leanCfg(currentConfiguration())); FS.off = FS.room.on((tree) => { if ($('#festaDlg').open && FS.role === 'host') renderFestaSoft(); hostInbox(tree); }); FE.salvaSessione({ code: FS.code, role: 'host' }); uploadImages(S.cast); renderFesta(); } catch (x) { $('#festaMsg').textContent = x.message; } return; }
    if (e.target.closest('[data-fs-join]')) {
      const code = $('#fsCode').value.trim().toUpperCase(), nome = $('#fsName').value.trim() || 'Ospite';
      if (!FE.okCodice(code)) { $('#festaMsg').textContent = 'Il codice è di quattro lettere.'; return; }
      try { FS.code = code; FS.room = FE.stanza(code, 'guest'); FS.role = 'guest'; FS.gid = FE.nuovoId('g'); FS.ultimo = nome; FS.room.set('ingressi/' + FS.gid, { nome, campione: '' }); FS.off = FS.room.on(guestSync); FS.stopBeat = FE.battito(FS.room, FS.gid); FE.salvaSessione({ code, role: 'guest', gid: FS.gid, nome }); document.body.classList.add('fs-ospite'); renderFesta(); $('#festaMsg').textContent = 'Sei dentro. Scegli il tuo campione.'; } catch (x) { $('#festaMsg').textContent = x.message; }
      return;
    }
    if (e.target.closest('[data-fs-leave]')) { const era = FS.role; leaveRoom(); renderFesta(); $('#festaMsg').textContent = era === 'host' ? 'Stanza chiusa.' : 'Sei fuori dalla stanza.'; return; }
    if (e.target.closest('[data-fs-start]')) startFesta();
  });
  $('#festaDlg').addEventListener('change', (e) => {
    const n = e.target.closest('[data-fs-nome]'); if (n) { FS.giocatori[+n.dataset.fsNome].nome = n.value.trim().slice(0, 24) || 'Giocatore'; return; }
    const c = e.target.closest('[data-fs-camp]'); if (c) { FS.giocatori[+c.dataset.fsCamp].campione = c.value || null; renderFesta(); return; }
    const m = e.target.closest('[data-fs-mycamp]'); if (m && FS.room) { FS.room.patch('ingressi/' + FS.gid, { campione: m.value }); const ss = FE.leggiSessione(); if (ss) FE.salvaSessione(Object.assign(ss, { campione: m.value })); const f = $('#festaBody .fs-mio'); if (f) f.innerHTML = mioHTML(m.value); }
  });
  // l'elenco degli ospiti si aggiorna senza rubare il fuoco a chi sta scrivendo
  function renderFestaSoft() { if (!$('#festaDlg').contains(document.activeElement) || document.activeElement.tagName === 'BUTTON') renderFesta(); }
  $('#btnFesta').addEventListener('click', openFesta);
  // chi gioca: la partita in corso, oppure (prima della partita) i giocatori appena preparati
  const fsPlayers = () => (S.run && S.run.gioco && S.run.gioco.festa ? S.run.gioco.festa.giocatori : FS.pronti || []);
  // la presenza degli ospiti: l'host guarda quando è cambiato il battito, col proprio orologio
  FS.visti = {};
  function trackPresence(tree) {
    Object.entries(tree.ingressi || {}).forEach(([gid, x]) => { const v = FS.visti[gid]; if (!v || v.b !== x.battito) FS.visti[gid] = { b: x.battito, t: Date.now() }; });
  }
  const online = (gid) => !!(FS.visti[gid] && Date.now() - FS.visti[gid].t < 20000);
  // le foto dei concorrenti: ridotte e caricate una volta, così tutti vedono gli stessi volti
  FS.foto = {};
  async function uploadImages(cast) {
    if (FS.role !== 'host' || !FS.room) return;
    for (const t of cast) {
      if (!t.img || FS.foto[t.id] === t.img.length) continue;
      FS.foto[t.id] = t.img.length;
      const small = await FE.riduci(t.img);
      if (small && FS.room) FS.room.set('immagini/' + t.id, small);
    }
  }
  // l'ospite applica le foto arrivate: alla partita, al cast dell'anteprima e alla schermata visibile
  function applyImages(tree) {
    const imgs = tree.immagini || {}, keys = Object.keys(imgs); if (!keys.length || !SIM) return;
    let changed = false;
    SIM.tributes.forEach((t) => { if (imgs[t.id] && t.img !== imgs[t.id]) { t.img = imgs[t.id]; changed = true; } });
    if (S.run && S.run.cfg) S.run.cfg.cast.forEach((t) => { if (imgs[t.id]) t.img = imgs[t.id]; });
    if (!changed) return;
    if (curView === 'diretta') renderLive(true); else if (curView === 'esito') renderResults(); else renderHud();
  }

  function startFesta() {
    lasciaStanza();
    const remote = FS.role === 'host' ? Object.entries(FS.room.get().ingressi || {}).filter(([, x]) => x.campione).map(([gid, x]) => ({ id: 'o' + gid, nome: x.nome, campione: x.campione, remoto: gid })) : [];
    const locals = FS.giocatori.filter((p) => p.campione);
    const seenC = new Set();
    const all = locals.concat(remote).map((p) => { if (seenC.has(p.campione)) return Object.assign({}, p, { campione: null }); seenC.add(p.campione); return p; });
    if (all.length < (FS.role === 'host' ? 1 : 2)) { $('#festaMsg').textContent = FS.role === 'host' ? 'Serve almeno un giocatore con un campione.' : 'Servono almeno due giocatori, ognuno con un campione.'; return; }
    if (S.cast.length < 2) { $('#festaMsg').textContent = 'Servono almeno 2 concorrenti nel cast.'; return; }
    S.cast.forEach((t, i) => { if (!t.name.trim()) t.name = 'Concorrente ' + (i + 1); });
    S.settings.seed = newSeed();
    const cfg = currentConfiguration();
    const festa = PT.festaSana({ giocatori: all.map((p, i) => Object.assign({ crediti: PT.START, colore: PT.COLORI[i % PT.COLORI.length] }, p)), stanza: FS.code });
    if (FS.role === 'host') { FS.room.set('cfg', leanCfg(cfg)); FS.room.set('stato', null); FS.room.set('richieste', null); FS.room.set('risposte', null); FS.room.set('azioni', null); FS.rev = 0; FS.pubblicato = ''; uploadImages(cfg.cast); }
    $('#festaDlg').close();
    festaPregame(festa, cfg).then(() => { runSim.festa = festa; runSim.pre = null; FS.pronti = null; runSim(cfg); });
  }
  // prima dei giochi, per ciascuno (gli ospiti in parallelo): una domanda d'intervista e il primo ordine al campione
  async function festaPregame(festa, cfg) {
    FS.pronti = festa.giocatori;
    const BYc = Object.fromEntries(cfg.cast.map((t) => [t.id, t])), eff = [], first = [];
    async function turn(p, k) {
      const t = BYc[p.campione]; if (!t) return;
      const Q = PT.INTERVISTA[k % PT.INTERVISTA.length];
      const r = await askPlayer(p, { kicker: 'Intervista', title: Q.q, faces: avHTML(t), text: '<b>' + esc(t.name) + '</b> risponde come decidi tu.', cls: 'sc-interview', options: Q.a.map(([label, v, sub]) => ({ value: v, label: '«' + label + '»', sub })), timer: 25, skip: 'Salta' });
      if (r && r.value && r.value !== 'legame') eff.push({ chi: t.id, effetti: [r.value] });
      else if (r && r.value === 'legame') { const mates = cfg.cast.filter((x) => x.id !== t.id && x.team === t.team), u = (mates[0] || cfg.cast.find((x) => x.id !== t.id)); if (u) eff.push({ chi: t.id, effetti: ['legame:' + u.id] }); }
      const o = await askPlayer(p, { kicker: 'Al via', title: 'Il primo consiglio a ' + t.name, faces: avHTML(t), text: 'Cosa deve fare appena suona il segnale?', cls: 'sc-mentor', options: [['nasconditi', 'Scappa subito', 'Lontano dalla mischia'], ['caccia', 'Prendi un’arma', 'Lotta per il bottino'], ['alleati', 'Trova un alleato', 'Insieme si resiste'], ['provviste', 'Arraffa le provviste', 'Cibo e zaino, poi via']].map(([value, label, sub]) => ({ value, label, sub })), timer: 25, skip: 'Lascia decidere' });
      if (o && PT.ORDINI.some((x) => x.v === o.value)) first.push({ fase: 0, tipo: 'ordine', chi: t.id, cosa: o.value });
    }
    const locals = festa.giocatori.filter((p) => !p.remoto), remotes = festa.giocatori.filter((p) => p.remoto);
    await Promise.all([(async () => { for (let k = 0; k < locals.length; k++) await turn(locals[k], k); })(), ...remotes.map((p, k) => turn(p, locals.length + k))]);
    if (eff.length) cfg.interviste = eff;
    if (first.length) cfg.interventi = first;
    lastLocal = null;
  }
  // l'host pubblica lo stato: fase, interventi, giocatori (crediti, campioni, presenza) e le puntate di ciascuno
  function publishState(esito) {
    if (FS.role !== 'host' || !FS.room || !SIM || !S.run || !S.run.gioco || !S.run.gioco.festa) return;
    const g = S.run.gioco;
    const st = { fase: S.run.phase || 0, interventi: S.run.cfg.interventi || [], giocatori: g.festa.giocatori.map((p) => Object.assign({}, p, { online: !p.remoto || online(p.remoto) })), esito: !!esito || curView === 'esito', ultima: (S.run.phase || 0) >= SIM.phases.length - 1, seme: S.run.cfg.seed,
      puntate: g.puntate.filter((b) => b.chi).map((b) => ({ id: b.id, chi: b.chi, testo: b.testo, posta: b.posta, q: b.q, esito: b.esito || '', vincita: b.vincita || 0 })) };
    const sig = JSON.stringify(st); if (sig === FS.pubblicato) return; FS.pubblicato = sig;
    FS.room.set('stato', Object.assign(st, { rev: ++FS.rev })); FE.rinnovaSessione();
  }
  // le azioni spontanee degli ospiti (doni e voti): si applicano prima della fase successiva
  let inboxBusy = false;
  function hostInbox(tree) { trackPresence(tree); renderWaiting(); }
  async function processActions() {
    if (FS.role !== 'host' || !FS.room || inboxBusy || !S.run || !S.run.gioco || !S.run.gioco.festa) return;
    const az = Object.entries(FS.room.get().azioni || {}); if (!az.length) return;
    inboxBusy = true;
    try {
      const g = S.run.gioco, i = S.run.phase || 0, k = i + 1, alive = SIM.phases[i].snap.alive, day = SIM.phases[i].day; let changed = false;
      for (const [aid, a] of az) {
        FS.room.set('azioni/' + aid, null);
        const p = g.festa.giocatori.find((x) => x.remoto === a.gid);
        if (!p || !a || !alive.includes(a.chi) || k >= SIM.phases.length) continue;
        if (a.tipo === 'voto') {
          const key = 'd' + day + ':' + p.id; if (g.voti[key]) continue;
          g.voti[key] = a.chi; S.run.cfg.interventi = (S.run.cfg.interventi || []).concat([{ fase: k, tipo: 'fama', chi: a.chi, cosa: '' }]); changed = true;
          continue;
        }
        const dono = PT.DONI.find((x) => x.k === a.cosa); if (!dono || g.doni[k + ':' + p.id]) continue;
        const cost = PT.prezzo(SIM, i, a.chi, dono); if (cost > p.crediti) continue;
        S.run.cfg.interventi = (S.run.cfg.interventi || []).concat([{ fase: k, tipo: 'dono', chi: a.chi, cosa: a.cosa }]); p.crediti -= cost; changed = true;
        g.doni[k + ':' + p.id] = { chi: a.chi, cosa: a.cosa, costo: cost, da: p.id };
        toast(p.nome + ' manda un dono a ' + BY[a.chi].name + '.');
      }
      if (changed) await resimulate();
      publishState();
    } finally { inboxBusy = false; }
  }
  // chi stiamo aspettando: un pannello sull'host con il conto alla rovescia e «Salta»
  FS.attese = new Map();
  function renderWaiting() {
    let box = $('#fsWait');
    if (!FS.attese.size) { if (box) box.hidden = true; return; }
    if (!box) { box = document.createElement('div'); box.id = 'fsWait'; box.className = 'fs-wait nuovo'; box.setAttribute('aria-live', 'off'); box.setAttribute('aria-label', 'Giocatori in attesa'); document.body.appendChild(box); box.addEventListener('click', (e) => { const b = e.target.closest('[data-fs-skip]'); if (b) { const w = FS.attese.get(b.dataset.fsSkip); if (w && w.ctl.annulla) w.ctl.annulla(); } }); }
    box.hidden = false;
    box.innerHTML = '<span class="fw-k">In attesa</span>' + [...FS.attese.entries()].map(([key, w]) => { const left = Math.max(0, Math.ceil((w.fine - Date.now()) / 1000)); return '<span class="fw-p' + (online(w.gid) ? '' : ' off') + '" data-left="' + Math.max(0, w.fine - Date.now()) + '" data-tot="' + w.tot + '" style="--pc:' + esc(w.colore || '#888') + '"><b>' + esc(w.nome) + '</b><em>' + esc(w.cosa) + ' · ' + left + ' s</em><button type="button" data-fs-skip="' + esc(key) + '">Salta</button></span>'; }).join('');
  }
  setInterval(() => { if (FS.attese.size) renderWaiting(); }, 1000);
  // una domanda a un giocatore: online va sul suo dispositivo (se è collegato), in locale si passa il telefono
  let lastLocal = null;
  async function askRemote(p, card, ms, cosa) {
    if (!online(p.remoto)) { if (!FS.avvisati) FS.avvisati = new Set(); if (!FS.avvisati.has(p.remoto)) { FS.avvisati.add(p.remoto); toast(p.nome + ' non è collegato: il suo campione fa da sé.'); } return null; }
    if (FS.avvisati) FS.avvisati.delete(p.remoto);
    const ctl = {}, key = FE.nuovoId('w');
    FS.attese.set(key, { nome: p.nome, gid: p.remoto, colore: p.colore, cosa, ctl, fine: Date.now() + ms, tot: ms }); renderWaiting();
    try { return await FE.chiediA(FS.room, p.remoto, card, ms, ctl); } finally { FS.attese.delete(key); renderWaiting(); }
  }
  async function askPlayer(p, opts) {
    if (p.remoto && FS.room) return askRemote(p, Object.assign({}, opts, { pc: p.colore, kicker: p.nome + ' · ' + (opts.kicker || '') }), ((opts.timer || 25) + 8) * 1000, opts.kicker || 'scelta');
    const locals = fsPlayers().filter((x) => !x.remoto);
    if (locals.length > 1 && lastLocal !== p.id) {
      const ok = await PT.chiedi({ pc: p.colore, kicker: 'Modalità festa', title: 'Passa il telefono a ' + p.nome, text: 'Tocca a ' + esc(p.nome) + '. Gli altri non guardano!', cls: 'sc-pass', options: [{ value: 1, label: 'Sono ' + p.nome + ', vai' }], skip: 'Salta il turno' });
      if (!ok) return null;
    }
    lastLocal = p.id;
    return PT.chiedi(Object.assign({}, opts, { pc: p.colore, kicker: p.nome + ' · ' + (opts.kicker || '') }));
  }
  async function askGame(p, tipo, opts) {
    if (p.remoto && FS.room) { const r = await askRemote(p, Object.assign({ gioco: tipo, pc: p.colore }, opts), 45000, 'prova'); return r && typeof r.value === 'number' ? r.value : null; }
    const locals = fsPlayers().filter((x) => !x.remoto);
    if (locals.length > 1 && lastLocal !== p.id) { const ok = await PT.chiedi({ pc: p.colore, kicker: 'Modalità festa', title: 'Passa il telefono a ' + p.nome, text: 'Il campione di ' + esc(p.nome) + ' affronta una prova.', cls: 'sc-pass', options: [{ value: 1, label: 'Sono ' + p.nome + ', vai' }], skip: 'Salta' }); if (!ok) return null; }
    lastLocal = p.id;
    return PT.gioca(tipo, opts);
  }
  // i giocatori sul dispositivo dell'host uno dopo l'altro, gli ospiti tutti insieme
  async function forPlayers(list, fn) {
    const locals = list.filter((p) => !p.remoto), remotes = list.filter((p) => p.remoto && FS.room);
    const others = list.filter((p) => p.remoto && !FS.room);
    await Promise.all([(async () => { for (const p of locals.concat(others)) await fn(p); })(), ...remotes.map((p) => fn(p))]);
  }
  // l'alba della festa: per ciascuno il nuovo campione (se serve), l'ordine e la puntata
  async function festaDay(k) {
    const P = SIM.phases, g = S.run.gioco, i = k - 1, soft = !!resultTheme(SIM).soft;
    let changed = false;
    // l'entrata dell'alba, per ciascuno: 10 crediti, 5 in più se il campione è in gara
    g.festa.giocatori.forEach((p) => { p.crediti += 10 + (p.campione && P[i].snap.alive.includes(p.campione) ? 5 : 0); });
    renderHud(); publishState();
    await forPlayers(g.festa.giocatori, async (p) => {
      const alive = P[i].snap.alive;
      if (!p.campione || !alive.includes(p.campione)) {
        if (p.campione) p.caduti = (p.caduti || []).concat([p.campione]);
        p.campione = null;
        const taken = () => new Set(g.festa.giocatori.map((x) => x.campione).filter(Boolean));
        const free = alive.filter((id) => !taken().has(id));
        if (free.length) {
          const r = await askPlayer(p, { kicker: 'Giorno ' + P[k].day + ' · nuovo campione', title: 'Il tuo campione è fuori. Chi scegli?', grid: true, cls: 'sc-pick', options: free.map((id) => ({ value: id, html: avHTML(BY[id]) + '<b class="sc-l">' + esc(BY[id].name) + '</b><small class="sc-s">Salute ' + PT.vit(SIM, i, id)[0] + '</small>' })), skip: 'Nessuno' });
          // due ospiti possono scegliere nello stesso momento: vince chi arriva prima
          p.campione = r && free.includes(r.value) && !taken().has(r.value) ? r.value : null;
        }
        save(); renderHud(); publishState();
      }
      if (!p.campione) return;
      const t = BY[p.campione];
      const o = await askPlayer(p, { kicker: 'Giorno ' + P[k].day + ' · ordine', title: 'Cosa deve fare ' + t.name + ' oggi?', faces: avHTML(t), text: moodHTML(t, i), cls: 'sc-mentor', options: PT.ORDINI.map((x) => ({ value: x.v, label: x.label, sub: x.sub })), timer: 25, skip: 'Lascia decidere' });
      if (o && PT.ORDINI.some((x) => x.v === o.value)) { S.run.cfg.interventi = (S.run.cfg.interventi || []).concat([{ fase: k, tipo: 'ordine', chi: t.id, cosa: o.value }]); g.ordini.push({ fase: k, cosa: o.value, da: p.id }); changed = true; }
      if (p.crediti >= 10) {
        const offers = PT.proposte(SIM, k, { mentore: p.campione }, BY, [], soft);
        if (offers.length) {
          const b = await askPlayer(p, { kicker: 'Giorno ' + P[k].day + ' · puntata', title: 'Su cosa scommetti?', options: offers.map((x, j) => ({ value: j, label: x.testo, cost: '×' + x.q })), stake: [10, 25, 50].filter((v) => v <= p.crediti), credits: p.crediti, cls: 'sc-bets', timer: 25, skip: 'Non punto' });
          const stake = b && +b.stake;
          if (b && offers[b.value] && stake && stake <= p.crediti) { g.puntate.push(Object.assign({ id: 'b' + k + '-' + p.id + '-' + g.puntate.length, posta: stake, esito: null, aperta: k, chi: p.id }, offers[b.value])); p.crediti -= stake; }
        }
      }
      save(); renderHud(); publishState();
    });
    if (changed && !await resimulate()) S.run.cfg.interventi = (S.run.cfg.interventi || []).filter((x) => x.fase !== k || x.tipo !== 'ordine');
    save(); renderHud(); publishState();
  }
  async function festaTest(k) {
    const g = S.run.gioco, P = SIM.phases, add = [];
    await forPlayers(g.festa.giocatori, async (p) => {
      if (!p.campione || g.chiesto['p' + k + p.id]) return;
      const ev = P[k].events.find((e) => e.test && (e.test.who ? e.test.who === p.campione : e.ids[0] === p.campione)); if (!ev) return;
      g.chiesto['p' + k + p.id] = 1;
      const t = BY[p.campione], tipo = PT.tipoProva(ev.test.attr), an = ATTRN[ev.test.attr] || ev.test.attr;
      const score = await askGame(p, tipo, { kicker: p.nome + ' · prova di ' + an, title: { tempismo: 'Questione di riflessi', sequenza: 'Questione di testa', via: 'Questione di istinto' }[tipo], faces: avHTML(t), text: esc(t.name) + ' affronta una prova di <b>' + esc(an) + '</b>.' });
      if (score == null) return;
      const v = PT.bonusProva(score); if (v) add.push({ fase: k, tipo: 'prova', chi: t.id, cosa: String(v) });
    });
    if (!add.length) return;
    const before = S.run.cfg.interventi || [];
    S.run.cfg.interventi = before.concat(add);
    if (!await resimulate()) S.run.cfg.interventi = before;
    publishState();
  }
  // l'ospite: segue la stanza, ricalcola la partita da sé, risponde alle domande che gli arrivano
  let guestBusy = false;
  async function guestSync(tree) {
    if (FS.role !== 'guest') return;
    if ($('#festaDlg').open) renderFestaSoft();
    // la stanza è sparita: l'host l'ha chiusa
    if ((FS.visto || (FS.room && FS.room.letta())) && !tree.cfg && !tree.meta) { const m = FS.visto ? 'L’host ha chiuso la stanza.' : 'La stanza ' + FS.code + ' non c’è più.'; leaveRoom(); toast(m); if ($('#festaDlg').open) { renderFesta(); $('#festaMsg').textContent = m; } return; }
    if (tree.cfg) FS.visto = true;
    const st = tree.stato, cfg = tree.cfg;
    FS.stato = st || null;
    if (tree.meta && tree.meta.build && window.LOS_BUILD && tree.meta.build !== window.LOS_BUILD && !FS.avvisato) { FS.avvisato = true; toast('Attenzione: l’host usa un’altra versione del gioco: ricaricate tutti la pagina.'); }
    // le domande per me
    Object.entries(tree.richieste || {}).forEach(([rid, r]) => {
      if (!r || r.gid !== FS.gid || FS.risposte.has(rid)) return;
      FS.risposte.add(rid); FS.aperta = rid;
      if ($('#festaDlg').open) $('#festaDlg').close();
      // il tempo lo decide l'host come durata (gli orologi dei dispositivi possono non coincidere)
      const card = Object.assign({}, r.card, { timer: Math.max(5, Math.round((r.durata || 30000) / 1000) - 4) });
      // i volti disegnati arrivano con l'indirizzo della pagina dell'host: si rimettono quelli di casa (il file portatile li ha dentro di sé)
      const diCasa = (h) => String(h).replace(/(data-g="([^"]*)" data-k="([^"]*)"[^>]*><img class="volto" src=")[^"]*/g, (m, a, g, k) => a + esc(voltoDi({ gender: g, id: k }) || ''));
      if (card.faces) card.faces = diCasa(card.faces);
      if (card.options) card.options = card.options.map((x) => (x && x.html ? Object.assign({}, x, { html: diCasa(x.html) }) : x));
      (card.gioco ? PT.gioca(card.gioco, card).then((s) => ({ value: s == null ? '__salta__' : s })) : PT.chiedi(card).then((x) => (x ? { value: x.value, stake: x.stake == null ? 0 : x.stake } : { value: '__salta__' })))
        .then((res) => { if (FS.aperta === rid) FS.aperta = null; if (FS.room && (FS.room.get().richieste || {})[rid]) FS.room.set('risposte/' + rid, res); });
    });
    // l'host ha smesso di aspettare: il cartello rimasto aperto si chiude
    if (FS.aperta && !(tree.richieste || {})[FS.aperta]) { FS.aperta = null; PT.chiudi(); }
    if (!st || !cfg) return;
    if (FS.revVista !== st.rev) { FS.revVista = st.rev; FE.rinnovaSessione(); }
    // chi riapre il sito a partita già finita non viene trascinato alla fine: resta nella stanza, in attesa della prossima
    if (FS.ripresa) { FS.ripresa = false; if (st.esito || st.ultima) FS.finita = st.seme; }
    if (FS.finita === st.seme) { document.body.classList.remove('fs-ospite'); return; }
    // un aggiornamento arrivato mentre si ricalcola non si perde: si rifà il giro con l'ultimo stato
    if (guestBusy) { FS.sporco = true; return; }
    guestBusy = true;
    try {
      const inter = (x) => JSON.stringify(x || []);
      if (!SIM || !S.run || !S.run.ospite || S.run.ospite.code !== FS.code || S.run.cfg.seed !== st.seme) {
        const imgs = tree.immagini || {};
        const c = Object.assign({}, cfg, { cast: normalizeCast(cfg.cast.map((t) => Object.assign({}, t, { img: imgs[t.id] || '' }))), custom: normalizeCustoms(cfg.custom || []), interventi: st.interventi || [] });
        runSim.condivisa = true; runSim.pre = null; runSim.daStanza = true; document.body.classList.add('fs-ospite');
        if (!await runSim(c) || FS.role !== 'guest') return;
        S.run.ospite = { code: FS.code, gid: FS.gid }; save();
        if ($('#festaDlg').open) $('#festaDlg').close();
      } else if (inter(S.run.cfg.interventi) !== inter(st.interventi)) {
        S.run.cfg.interventi = st.interventi || [];
        await resimulate(); if (FS.role !== 'guest') return;
      }
      applyImages(tree);
      guestBets(st);
      if (!st.esito) FS.esitoDi = null;
      if (st.esito) {
        // l'esito si apre da solo una volta per partita: poi l'ospite gira dove vuole, e la pagina si riscrive solo se l'host ha cambiato qualcosa
        if (FS.esitoDi !== st.seme) { FS.esitoDi = st.seme; FS.esitoRev = st.rev; if (PT.aperto()) PT.chiudi(); if (location.hash !== '#esito') location.hash = '#esito'; else renderResults(); }
        else if (FS.esitoRev !== st.rev) { FS.esitoRev = st.rev; if (curView === 'esito') renderResults(); }
      }
      else if ((S.run.phase || 0) !== st.fase) { S.run.phase = Math.min(st.fase, SIM.phases.length - 1); renderLive(false); }
      else renderHud();
    } catch (e) { /* un errore di sincronizzazione non deve fermare l'ospite: si riprova al prossimo aggiornamento */ }
    finally { guestBusy = false; if (FS.sporco && FS.room) { FS.sporco = false; setTimeout(() => FS.room && guestSync(FS.room.get()), 0); } }
  }
  // le mie puntate: quando l'host le chiude, l'esito si annuncia anche qui
  FS.esitiVisti = {};
  function guestBets(st) {
    const me = (st.giocatori || []).find((p) => p.remoto === FS.gid); if (!me) return;
    const done = (st.puntate || []).filter((b) => b.chi === me.id && b.esito && !FS.esitiVisti[b.id]);
    done.forEach((b) => { FS.esitiVisti[b.id] = 1; });
    if (done.length) announceBets(done);
  }
  async function guestGift() {
    if (!FS.room || !SIM || !FS.stato) return;
    const me = (FS.stato.giocatori || []).find((p) => p.remoto === FS.gid); if (!me) return toast('Non hai un posto in questa partita.');
    const i = S.run.phase || 0, A = SIM.phases[i].snap.alive;
    const who = await PT.chiedi({ kicker: 'Sponsor · ' + me.nome, title: 'A chi mandi un dono?', text: 'Crediti: <b>' + me.crediti + '</b>. L’host lo consegna alla prossima fase.', grid: true, cls: 'sc-pick', options: A.map((id) => ({ value: id, html: avHTML(BY[id]) + '<b class="sc-l">' + esc(BY[id].name) + '</b>' })), skip: 'Annulla' });
    if (!who) return;
    const t = BY[who.value], price = (x) => PT.prezzo(SIM, i, who.value, x);
    const d = await PT.chiedi({ kicker: 'Sponsor · ' + t.name, title: 'Che cosa mandi?', faces: avHTML(t), credits: me.crediti, cls: 'sc-gift', options: PT.DONI.map((x) => ({ value: x.k, label: x.label, sub: x.sub, cost: price(x) + ' cr', disabled: price(x) > me.crediti })), skip: 'Annulla' });
    if (!d) return;
    FS.room.set('azioni/' + FE.nuovoId('a'), { gid: FS.gid, tipo: 'dono', chi: who.value, cosa: d.value });
    toast('Richiesta inviata: il dono parte alla prossima fase.');
    if (window.LOS_PARTITA_FX && window.LOS_PARTITA_FX.gift) try { window.LOS_PARTITA_FX.gift(t, d.value, $('#giftBtn')); } catch (e) { /* solo grafica */ }
  }
  // il voto dell'ospite passa dall'host, come i doni
  function guestVote(id) {
    if (!FS.room || !SIM || !FS.stato) return;
    const day = SIM.phases[S.run.phase || 0].day; FS.votati = FS.votati || {};
    if (FS.votati['d' + day]) return;
    FS.votati['d' + day] = id;
    FS.room.set('azioni/' + FE.nuovoId('a'), { gid: FS.gid, tipo: 'voto', chi: id });
    toast('Voto inviato: ' + BY[id].name + ' guadagna fama alla prossima fase.'); renderSide(S.run.phase);
  }
  // chi ricarica la pagina rientra da solo nella sua stanza
  function resumeFesta() {
    const s = FE && FE.leggiSessione(); if (!s || !FE.server() || FS.room) return;
    try {
      if (s.role === 'guest') {
        Object.assign(FS, { code: s.code, room: FE.stanza(s.code, 'guest'), role: 'guest', gid: s.gid, ultimo: s.nome, ripresa: true });
        FS.room.patch('ingressi/' + FS.gid, { nome: s.nome || 'Ospite', campione: s.campione || '' });
        FS.off = FS.room.on(guestSync); FS.stopBeat = FE.battito(FS.room, FS.gid); document.body.classList.add('fs-ospite');
        toast('Rientro nella stanza ' + s.code + '…');
      } else if (S.run && S.run.gioco && S.run.gioco.festa && S.run.gioco.festa.stanza === s.code) {
        Object.assign(FS, { code: s.code, room: FE.stanza(s.code, 'host'), role: 'host' });
        FS.off = FS.room.on((tree) => { if ($('#festaDlg').open && FS.role === 'host') renderFestaSoft(); hostInbox(tree); });
        FS.pubblicato = ''; setTimeout(() => publishState(), 600);
        toast('Stanza ' + s.code + ' di nuovo aperta.');
      } else FE.cancellaSessione();
    } catch (e) { FE.cancellaSessione(); }
  }

  /* ---------- cartoline e link della partita ---------- */
  const CT = window.LOS_CARTOLINE;
  let cartCanvas = null, cartName = 'last-one-standing';
  function postcardsHTML() {
    if (!CT) return '';
    return '<section class="block cards-share" data-es="cartoline">' + strisce('Cartoline') + '<p>Immagini pronte per i social, e un link per far vedere a chiunque la stessa identica partita.</p><div class="row"><button class="btn" type="button" data-cart="vincitore">Il vincitore</button><button class="btn" type="button" data-cart="riepilogo">La partita</button><button class="btn primary" type="button" data-cart-link>Copia il link della partita</button></div></section>';
  }
  async function makePostcard(kind, id) {
    const partita = kind !== 'carta' && kind !== 'trofeo'; if (!CT || (partita && !SIM)) return; // le figurine dell'album e i trofei si condividono anche senza una partita aperta
    const theme = SIM && resultTheme(SIM), g = S.run && S.run.gioco, foglio = kind === 'locandina' ? 'locandina' : 'cartolina';
    $('#cartMsg').textContent = 'Preparo la ' + foglio + '…'; $('#cartImg').removeAttribute('src'); $('#h-cartolina > span').textContent = foglio === 'locandina' ? 'Locandina' : 'Cartolina';
    $('#cartShare').textContent = CT.siCondivide() ? 'Condividi' : 'Scarica';
    const d = $('#cartolinaDlg'); if (!d.open) d.showModal();
    try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) { /* niente */ }
    let c = null;
    if (kind === 'vincitore') { c = await CT.vincitore(SIM, theme); cartName = 'vincitore'; }
    else if (kind === 'locandina') { c = await CT.locandina(SIM, theme); cartName = 'locandina'; }
    else if (kind === 'riepilogo') { const m = g && g.mentore && BY[g.mentore]; c = await CT.riepilogo(SIM, theme, { tu: m ? 'Il mio allievo: ' + m.name + ' · ' + (SIM.winners.includes(m.id) ? 'vincitore' : m.rank + 'º') : g && g.puntate.length ? 'Le mie puntate: ' + g.puntate.filter((b) => b.esito === 'vinta').length + ' vinte su ' + g.puntate.length : '' }); cartName = 'partita'; }
    else if (kind === 'eliminazione') { c = await CT.eliminazione(SIM, id, theme); cartName = 'eliminazione-' + (BY[id] ? BY[id].name : id); }
    else if (kind === 'carta' && BC && PT) { const x = (PT.profilo().album || {})[id]; if (x) { c = await CT.carta(x, BC.rarita(x)); cartName = 'carta-' + x.name; } }
    else if (kind === 'trofeo' && BC && PT) { const t = BC.TROFEI.find((x) => x.id === id); if (t) { c = await CT.trofeo(t, (PT.profilo().trofei || {})[id]); cartName = 'trofeo-' + t.nome; } }
    cartCanvas = c;
    if (!c) { $('#cartMsg').textContent = (foglio === 'locandina' ? 'Locandina' : 'Cartolina') + ' non disponibile.'; return; }
    $('#cartImg').src = c.toDataURL('image/png'); $('#cartImg').alt = (foglio === 'locandina' ? 'Locandina della partita' : 'Cartolina: ' + cartName);
    $('#cartMsg').textContent = '';
    $('#cartLink').hidden = !SIM || kind === 'carta' || kind === 'trofeo';
    if (window.LOS_PARTITA_FX && window.LOS_PARTITA_FX.postcard) try { window.LOS_PARTITA_FX.postcard($('#cartolinaDlg'), kind); } catch (e) { /* solo grafica */ }
  }
  async function copyGameLink() {
    if (!CT || !S.run) return;
    try { const code = await CT.codifica(S.run.cfg); copyText(location.origin + location.pathname + '#vedi=' + code, 'Link copiato: chi lo apre vede la stessa partita, con le stesse scelte.'); }
    catch (e) { toast('Link non disponibile in questo browser.'); }
  }
  async function openShared(code) {
    let cfg;
    try { cfg = await CT.decodifica(code); if (!cfg || !Array.isArray(cfg.cast)) throw new Error('vuoto'); cfg.cast = normalizeCast(cfg.cast); cfg.custom = normalizeCustoms(cfg.custom || []); }
    catch (e) { toast('Il link della partita non è valido.'); location.hash = '#home'; route(); return; }
    runSim.condivisa = true; runSim.pre = null;
    toast('Partita condivisa: la stai guardando così come è stata giocata.');
    await runSim(cfg);
  }
  document.addEventListener('click', (e) => {
    const c = e.target.closest('[data-cart]'); if (c) { e.preventDefault(); makePostcard(c.dataset.cart, c.dataset.id); return; }
    if (e.target.closest('[data-cart-link]')) copyGameLink();
  });
  $('#cartShare').addEventListener('click', async () => { if (!cartCanvas) return; const r = await CT.condividi(cartCanvas, cartName.replace(/[^\wàèéìòù-]+/gi, '-').toLowerCase(), 'Last One Standing'); $('#cartMsg').textContent = r === 'condivisa' ? 'Condivisa.' : r === 'scaricata' ? 'Immagine scaricata.' : r === 'annullata' ? '' : 'Non riuscito.'; });
  $('#cartLink').addEventListener('click', copyGameLink);
  function startRematch() {
    if (!BC || !SIM || !S.run) return;
    const res = BC.rivincita(S.run.cfg, SIM, TRAITS);
    S.cast = normalizeCast(res.cast); try { S.initialRelations = L.normalizeInitialRelations(res.initialRelations, S.cast); } catch (e) { S.initialRelations = L.normalizeInitialRelations(S.run.cfg.initialRelations || [], S.cast); } S.settings.seed = newSeed();
    startRun.memoria = res.memoria; save();
    const notes = Object.keys(res.memoria.segni).length;
    toast('Edizione ' + res.edizione + ': ' + notes + ' concorrenti tornano cambiati, ' + res.memoria.rivali.length + ' conti in sospeso.');
    startRun(S.settings.seed);
  }
  // la bacheca: trofei, album, record
  let bcTab = 'trofei', trofeoSel = null;
  // nella sala c'è sempre un trofeo in vetrina: all'inizio l'ultimo vinto, poi quello scelto
  function trofeiInSala() { const tro = PT.profilo().trofei || {}; return BC.TROFEI.map((t) => ({ t, preso: !!tro[t.id], quando: tro[t.id], url: trophyImg(t.id) })); }
  function scegliTrofeo(id, o) {
    const l = trofeiInSala(), i = Math.max(0, l.findIndex((x) => x.t.id === id)), x = l[i], segreto = x.t.segreto && !x.preso; trofeoSel = x.t.id;
    $$('#bachecaBody [data-trofeo]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.trofeo === trofeoSel)));
    const box = $('#trofeoNome'); box.classList.toggle('preso', x.preso);
    box.innerHTML = '<span class="tn-k"><b>' + (i + 1) + '</b><i>º di ' + l.length + '</i><em>' + esc(x.t.cat) + '</em></span><h2>' + (segreto ? 'Trofeo segreto' : esc(x.t.nome)) + '</h2><p>' + (segreto ? 'Si scopre giocando.' : esc(x.t.desc)) + '</p>' +
      '<span class="targa">' + (x.preso ? 'Vinto' + (x.quando ? ' il ' + new Date(x.quando).toLocaleDateString('it-IT') : '') : 'Ancora da vincere') + '</span>' +
      '<span class="tn-giro"><button type="button" data-trgiro="-1" aria-label="Trofeo precedente">' + FRECCIA(-1) + '</button><button type="button" data-trgiro="1" aria-label="Trofeo successivo">' + FRECCIA(1) + '</button></span>';
    if (!(o && o.muto)) ponte('trofeo', trofeoSel, o);
  }
  function girarTrofei(d) { const l = BC.TROFEI, i = l.findIndex((t) => t.id === trofeoSel); scegliTrofeo(l[(i + d + l.length) % l.length].id); }
  function openBacheca(tab) {
    if (!BC || !PT) return;
    bcTab = tab || bcTab; stopPlay();
    if (location.hash === '#trofei') renderBacheca(); else location.hash = '#trofei';
  }
  function renderBacheca() {
    const p = PT.profilo(), tro = p.trofei || {}, album = Object.values(p.album || {});
    if (!trofeoSel) trofeoSel = Object.keys(tro).filter((id) => BC.TROFEI.some((t) => t.id === id)).sort((a, b) => (tro[b] || 0) - (tro[a] || 0))[0] || BC.TROFEI[0].id;
    $('#v-trofei').dataset.tab = bcTab; $$('#v-trofei [data-bc]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.bc === bcTab)));
    let h = '';
    if (bcTab === 'trofei') {
      const n = BC.TROFEI.filter((t) => tro[t.id]).length, cats = [...new Set(BC.TROFEI.map((t) => t.cat))];
      h = '<p class="bc-count"><b>' + n + '</b> trofei su ' + BC.TROFEI.length + '</p>' + cats.map((c) => '<section class="bc-cat"><h3>' + esc(c) + '</h3><ul class="trlist">' + BC.TROFEI.filter((t) => t.cat === c).map((t) => trophyHTML(t, !!tro[t.id], tro[t.id], true)).join('') + '</ul></section>').join('');
    } else if (bcTab === 'album') {
      const order = { leggendaria: 0, epica: 1, rara: 2, comune: 3 };
      const cards = album.map((x) => [x, BC.rarita(x)]).sort((a, b) => order[a[1].k] - order[b[1].k] || b[0].vittorie - a[0].vittorie || b[0].partite - a[0].partite);
      h = cards.length ? '<p class="bc-count"><b>' + cards.length + '</b> carte · ' + cards.filter((c) => c[1].k !== 'comune').length + ' rare o meglio</p><ul class="album">' + cards.map(([x, r]) => {
        const inCast = S.cast.some((t) => t.id === x.id);
        return '<li class="acard r-' + r.k + '"><span class="ac-r">' + esc(r.nome) + '</span>' + avHTML(x) + '<b class="ac-n">' + esc(x.name) + '</b><span class="ac-st"><span><b>' + x.partite + '</b> ' + (x.partite === 1 ? 'partita' : 'partite') + '</span><span><b>' + x.vittorie + '</b> ' + (x.vittorie === 1 ? 'vittoria' : 'vittorie') + '</span><span><b>' + x.uccisioni + '</b> ' + (x.uccisioni === 1 ? 'eliminazione' : 'eliminazioni') + '</span></span>' +
          '<span class="ac-best">Migliore: ' + (x.migliore === 1 ? 'vittoria' : x.migliore + 'º posto') + '</span><button type="button" class="btn sm" data-album-add="' + esc(x.id) + '"' + (inCast ? ' disabled' : '') + '>' + (inCast ? 'Già nel cast' : 'Porta nel cast') + '</button>' + (CT ? '<button type="button" class="btn sm ac-share" data-cart="carta" data-id="' + esc(x.id) + '">Cartolina</button>' : '') + '</li>';
      }).join('') + '</ul>' : '<p class="help">L’album si riempie a ogni partita che arriva all’esito: ogni concorrente diventa una carta, e la carta diventa più rara con le vittorie.</p>';
    } else {
      const uno = (n, s, pl) => [n === 1 ? s : pl, n || 0];
      const rows = [uno(p.partite, 'Partita giocata', 'Partite giocate'), ['Crediti record', p.record || 0], ['Puntate vinte', (p.vinte || 0) + ' su ' + (p.puntate || 0)], uno(p.doni, 'Dono mandato', 'Doni mandati'), ['Ordini seguiti', (p.seguiti || 0) + ' su ' + (p.ordini || 0)], uno(p.mentoriVincenti, 'Allievo vincitore', 'Allievi vincitori'), ['Arene visitate', (p.arene || []).length + ' su ' + D.themes.length]];
      h = '<dl class="bc-rec">' + rows.map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>').join('') + '</dl>';
    }
    $('#bachecaBody').innerHTML = h;
    ponte('trofei', trofeiInSala().map((x) => ({ id: x.t.id, url: x.url, nome: x.t.nome, preso: x.preso }))); scegliTrofeo(trofeoSel, { subito: true });
  }
  $('#v-trofei').addEventListener('click', (e) => {
    const tab = e.target.closest('[data-bc]'); if (tab) { bcTab = tab.dataset.bc; renderBacheca(); return; }
    const gi = e.target.closest('[data-trgiro]'); if (gi) { const d = +gi.dataset.trgiro; girarTrofei(d); $('#trofeoNome [data-trgiro="' + d + '"]').focus({ preventScroll: true }); return; }
    const tr = e.target.closest('[data-trofeo]'); if (tr) { scegliTrofeo(tr.dataset.trofeo); if (window.scrollY > 120 && !tr.closest('.tr-apre')) window.scrollTo({ top: 0, behavior: AN.reduced ? 'auto' : 'smooth' }); return; }
    const add = e.target.closest('[data-album-add]'); if (!add) return;
    const x = (PT.profilo().album || {})[add.dataset.albumAdd]; if (!x || S.cast.some((t) => t.id === x.id)) return;
    const t = sanitizeTribute({ id: x.id, name: x.name, gender: x.gender, team: x.team, traits: x.traits, attr: x.attr, img: x.img || '' }, S.cast.length);
    if (!t) return; S.cast.push(t); save(); updateCounts(); renderBacheca(); toast(x.name + ' torna nel cast.');
  });
  document.addEventListener('keydown', (e) => { if (curView !== 'trofei' || e.defaultPrevented || /input|textarea|select/i.test(e.target.tagName) || $$('dialog').some((d) => d.open)) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { if (e.target.closest && e.target.closest('[role="tablist"]')) return; e.preventDefault(); girarTrofei(e.key === 'ArrowRight' ? 1 : -1); } });
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-bacheca]'); if (b) openBacheca(b.dataset.bacheca); });
  $('#homeBacheca').addEventListener('click', () => openBacheca('trofei'));
  if (BC && PT) $('#homeBacheca').hidden = false;

  // un titolo di capitolo: strisce ritagliate, una per riga
  const strisce = (...r) => '<h2 class="cartello">' + r.filter(Boolean).map((x) => '<span>' + x + '</span>').join(' ') + '</h2>';
  // il nome di chi vince, più grande che si può: una riga, o due se è lungo; --n è la riga più lunga, --i conta le lettere
  function nomone(nome) {
    const w = String(nome).trim().split(/\s+/), tutto = w.join(' '); let r = [tutto], i = 0;
    if (w.length > 1 && tutto.length > 9) { let m = 1e9; for (let k = 1; k < w.length; k++) { const a = w.slice(0, k).join(' '), b = w.slice(k).join(' '), q = Math.max(a.length, b.length); if (q < m) { m = q; r = [a, b]; } } }
    return '<h1 class="fn-nome" style="--n:' + Math.max(...r.map((x) => [...x].length)) + ';--r:' + r.length + '" aria-label="' + esc(tutto) + '">' + r.map((x) => '<span class="fn-r" aria-hidden="true">' + [...x].map((c) => c === ' ' ? ' ' : '<i style="--i:' + i++ + '">' + esc(c) + '</i>').join('') + '</span>').join(' ') + '</h1>';
  }
  // il riepilogo del giocatore: crediti, puntate, doni, il destino del concorrente allenato
  function playerSummaryHTML() {
    const g = S.run && S.run.gioco; if (!PT || !g || !SIM) return '';
    const pts = g.puntate, won = pts.filter((b) => b.esito === 'vinta'), lost = pts.filter((b) => b.esito === 'persa');
    const doni = Object.values(g.doni), ord = g.ordini, m = g.mentore && BY[g.mentore];
    if (!pts.length && !doni.length && !ord.length && !m && !(g.regia || []).length && !(g.prove || []).length) return '';
    const p = PT.chiudiPartita(S.run, SIM) || PT.profilo();
    const fate = m ? (SIM.winners.includes(m.id) ? 'ha vinto' : 'è arrivat' + (m.gender === 'F' ? 'a' : m.gender === 'N' ? 'ə' : 'o') + ' ' + m.rank + 'º') : '';
    const best = won.slice().sort((a, b) => (b.vincita - b.posta) - (a.vincita - a.posta))[0];
    const stat = (v, l) => '<div class="ps-st"><b>' + v + '</b><span>' + l + '</span></div>';
    return '<section class="block ps-sum" id="playerSummary" data-es="tua">' + strisce('La tua', 'partita') +
      (m ? '<div class="ps-men">' + avHTML(m, { dead: !m.alive }) + '<p><small>Il tuo concorrente</small><b>' + esc(m.name) + '</b> ' + esc(fate) + (ord.length ? ' · ha seguito ' + ord.filter((o) => o.obeys).length + (ord.length === 1 ? ' ordine su 1' : ' ordini su ' + ord.length) : '') + '</p></div>' : '') +
      '<div class="ps-stats">' + stat(g.crediti, 'Crediti finali') + stat(won.length + '/' + (won.length + lost.length), 'Puntate vinte') + stat(doni.length, doni.length === 1 ? 'Dono mandato' : 'Doni mandati') + stat(p.record, 'Il tuo record') + '</div>' +
      ((g.prove || []).length ? '<p class="ps-tests">Prove giocate: <b>' + g.prove.length + '</b> · ' + g.prove.filter((x) => x.bonus > 0).length + ' con un vantaggio per il tuo allievo.</p>' : '') +
      ((g.regia || []).length ? (() => { const v = PT.votoRegia(SIM); return '<div class="ps-regia"><h3>Il voto della regia <b>' + v.tot + '</b><small>/100</small></h3><p>' + esc(v.giudizio) + '</p><div class="ps-rbars">' +
        [['Spettacolo', v.spettacolo], ['Ritmo', v.ritmo], ['Colpi di scena', v.sorprese]].map(([l, n]) => '<span class="ps-rb"><em>' + l + '</em><i><b style="width:' + n + '%"></b></i><strong>' + n + '</strong></span>').join('') +
        '</div><p class="help">Carte giocate: ' + g.regia.map((x) => esc((PT.REGIA.find((c) => c.k === x.k) || {}).label || x.k) + ' (giorno ' + x.day + ')').join(', ') + '.</p></div>'; })() : '') +
      (best ? '<p class="ps-best">Colpo migliore: «' + esc(best.testo) + '» · ' + best.posta + ' × ' + best.q + ' = <b>+' + best.vincita + '</b></p>' : '') +
      '<p class="help">Partite giocate: ' + p.partite + ' · puntate vinte in tutto: ' + p.vinte + ' su ' + p.puntate + '.</p></section>';
  }
  function renderResults() {
    if (typeof FS !== 'undefined' && FS.role === 'host') publishState(true);
    $('#resEmpty').hidden = !!SIM; $('#resBody').hidden = !SIM;
    if (!SIM) return;
    const theme = resultTheme(SIM), soft = !!theme.soft, st = SIM.stats;
    const W = SIM.winners.map((id) => BY[id]);
    const kN = (n) => n + ' ' + (soft ? (n === 1 ? 'eliminazione' : 'eliminazioni') : (n === 1 ? 'uccisione' : 'uccisioni'));
    // la rivelazione in tre fasce: in alto la testata della partita, al centro chi ha vinto, in basso i numeri
    const crown = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18 4.5 7l5 4.5L12 5l2.5 6.5 5-4.5L21 18z"/><path d="M3.5 21h17"/></svg>';
    const cal = calOf(theme), maxD = runMaxDays();
    const top = '<div class="fn-top"><span class="fn-arena">' + ART.icon(theme.id, 15) + '<span>' + esc(theme.name) + '</span></span><span class="fn-meta"><span>' + plural(SIM.days, cal.unit, cal.units) + (maxD ? ' su ' + maxD : '') + '</span><span>' + SIM.tributes.length + ' concorrenti</span></span></div>';
    const scene = '<div class="es-campo" data-finestra></div>';
    const comandi = '<div class="resactions"><button class="btn primary lg" type="button" id="rAgain">Rigioca con un nuovo seme</button><a class="btn" href="#cast">Nuova partita</a><a class="btn" href="#diretta">Rivedi la diretta</a><button class="btn" type="button" id="rCopy">Copia il riepilogo</button><button class="btn" type="button" id="rArchive">Archivio partite</button><span class="help mono">seme ' + esc(SIM.seed) + '</span></div>';
    let hero;
    if (W.length === 1) {
      const w = W[0];
      const sub = '<p class="fn-sub">Squadra ' + w.team + (w.traits.length ? ' · ' + w.traits.map((x) => TRAITS[x].name).join(', ') : '') + '</p>';
      const cell = (v, uno, tanti) => '<div><b>' + v + '</b><span>' + (v === 1 ? uno : tanti) + '</span></div>';
      hero = '<div class="winhero finale">' + scene + top +
        '<div class="fn-mid"><div class="fn-portrait"><div class="fn-halo" aria-hidden="true"></div>' + avHTML(w, { btn: true }) + '<span class="fn-crown">' + crown + '</span><span class="fn-seal" aria-hidden="true"></span></div>' +
        '<div class="fn-text"><div class="fn-title">' + G3(w.gender, 'Ultimo', 'Ultima', 'Ultimə') + ' in piedi</div>' + nomone(w.name) + sub + '</div></div>' +
        '<div class="wstats fn-stats">' + (soft ? cell(w.kills, 'eliminazione', 'eliminazioni') : cell(w.kills, 'uccisione', 'uccisioni')) + cell(w.events, 'evento', 'eventi') + cell(w.alliancesFormed, 'alleanza', 'alleanze') + cell(w.items, 'oggetto', 'oggetti') + '</div>' + comandi + '</div>';
    } else if (W.length > 1) {
      hero = '<div class="winhero finale team">' + scene + top +
        '<div class="fn-mid"><div class="fn-text"><div class="fn-title">Squadra vincitrice</div>' + nomone('Vince la squadra ' + W[0].team) + '<p class="fn-sub">' + plural(W.length, 'superstite', 'superstiti') + ', ' + kN(W.reduce((n, w) => n + w.kills, 0)) + ' in tutto</p></div></div>' +
        '<div class="fn-crew">' + W.map((w) => '<div class="fn-mate">' + avHTML(w, { btn: true }) + '<span><b>' + esc(w.name) + '</b><small>' + kN(w.kills) + '</small></span></div>').join('') + '</div>' + comandi + '</div>';
    } else hero = '<div class="winhero finale none">' + scene + top + '<div class="fn-mid"><div class="fn-text"><div class="fn-title">Nessun superstite</div>' + nomone('L\'arena ha vinto') + '<p class="fn-sub">Non è rimasto in piedi nessuno.</p></div></div>' + comandi + '</div>';

    const ranked = SIM.tributes.slice().sort((a, b) => a.rank - b.rank || b.kills - a.kills);
    const podiumT = ranked.slice(0, 3);
    const podium = podiumT.length >= 3 ? '<div class="podium">' + [podiumT[1], podiumT[0], podiumT[2]].map((t, k) => { const p = [2, 1, 3][k]; return '<button type="button" class="pod p' + p + '" data-prof="' + esc(t.id) + '">' + avHTML(t, { dead: !t.alive }) + '<b>' + esc(t.name) + '</b><small>' + kN(t.kills) + (t.alive ? '' : ' · ' + esc(whenLabel(resultTheme(SIM), t.deathPhase, t.deathDay).toLowerCase())) + '</small><span class="step">' + t.rank + '</span></button>'; }).join('') + '</div>' : '';

    const awards = [];
    const maxBy = (f) => SIM.tributes.slice().sort((a, b) => f(b) - f(a) || a.rank - b.rank)[0];
    const killer = maxBy((t) => t.kills); if (killer && killer.kills) awards.push([G3(killer.gender, 'Il più', 'La più', 'Lə più') + (soft ? ' temibile' : ' letale'), killer, kN(killer.kills)]);
    if (st.firstBlood) { const v = BY[st.firstBlood.victim]; awards.push([soft ? G3(v.gender, 'Primo', 'Prima', 'Primə') + ' a uscire' : 'Primo sangue', v, st.firstBlood.killers.length ? (soft ? 'eliminazione attribuita a ' : 'per mano di ') + st.firstBlood.killers.map((k) => BY[k].name).join(', ') : 'vittima dell\'arena']); }
    const trait = maxBy((t) => t.betrayals); if (trait && trait.betrayals) awards.push([G3(trait.gender, 'Il', 'La', 'Lə') + ' voltagabbana', trait, plural(trait.betrayals, 'tradimento', 'tradimenti')]);
    const soc = maxBy((t) => t.alliancesFormed); if (soc && soc.alliancesFormed) awards.push([G3(soc.gender, 'Il diplomatico', 'La diplomatica', 'Lə diplomaticə'), soc, plural(soc.alliancesFormed, 'alleanza stretta', 'alleanze strette')]);
    const rev = maxBy((t) => t.revenges); if (rev && rev.revenges) awards.push([G3(rev.gender, 'Il vendicatore', 'La vendicatrice', 'Lə vendicatorə'), rev, plural(rev.revenges, 'vendetta compiuta', 'vendette compiute')]);
    const fam = maxBy((t) => t.fame); if (fam && fam.fame >= 3) awards.push(['Beniamin' + G3(fam.gender, 'o', 'a', 'ə') + ' del pubblico', fam, fam.fame + ' punti di fama']);
    const sav = maxBy((t) => t.saves); if (sav && sav.saves) awards.push(['L\'angelo custode', sav, plural(sav.saves, 'aiuto prestato', 'aiuti prestati')]);
    const lucky = maxBy((t) => t.amulets); if (lucky && lucky.amulets) awards.push(['Miracolat' + G3(lucky.gender, 'o', 'a', 'ə'), lucky, 'salvat' + G3(lucky.gender, 'o', 'a', 'ə') + ' da un portafortuna']);
    const ab = maxBy((t) => t.testsPassed * 10 - (t.tests - t.testsPassed)); if (ab && ab.testsPassed) awards.push([G3(ab.gender, 'Il più abile', 'La più abile', 'Lə più abile'), ab, plural(ab.testsPassed, 'prova superata', 'prove superate') + ' su ' + ab.tests]);
    const hunter = maxBy((t) => t.foraged || 0); if (hunter && hunter.foraged >= 2) awards.push([soft ? G3(hunter.gender, 'Lo scroccone', 'La scroccona', 'Lə scrocconə') : G3(hunter.gender, 'Il cacciatore', 'La cacciatrice', 'Lə cacciatorə'), hunter, plural(hunter.foraged, 'pasto procurato', 'pasti procurati')]);
    const nurse = maxBy((t) => t.nursed || 0); if (nurse && nurse.nursed) awards.push([soft ? 'La spalla' : G3(nurse.gender, 'L\'infermiere', 'L\'infermiera', 'L\'infermierə'), nurse, plural(nurse.nursed, 'concorrente rimesso in sesto', 'concorrenti rimessi in sesto')]);
    const trapper = maxBy((t) => (t.trapKills || 0) * 3 + (t.trapsSet || 0)); if (trapper && trapper.trapsSet) awards.push(['Maestr' + G3(trapper.gender, 'o', 'a', 'ə') + ' di tranelli', trapper, plural(trapper.trapsSet, 'trappola piazzata', 'trappole piazzate') + (trapper.trapKills ? ', ' + kN(trapper.trapKills) : '')]);
    const merch = maxBy((t) => t.trades || 0); if (merch && merch.trades >= 2) awards.push([G3(merch.gender, 'Il mercante', 'La mercante', 'Lə mercante'), merch, plural(merch.trades, 'scambio', 'scambi')]);
    const inv2 = maxBy((t) => t.crafts || 0); if (inv2 && inv2.crafts) awards.push([G3(inv2.gender, 'L\'inventore', 'L\'inventrice', 'L\'inventorə'), inv2, plural(inv2.crafts, 'oggetto costruito o modificato', 'oggetti costruiti o modificati')]);
    const heart = maxBy((t) => t.rejected || 0); if (heart && heart.rejected) awards.push(['Cuore infranto', heart, plural(heart.rejected, 'dichiarazione respinta', 'dichiarazioni respinte')]);
    const soul = maxBy((t) => (t.diary || []).filter((d) => d.k === 'segreto').length); if (soul && (soul.diary || []).some((d) => d.k === 'segreto')) awards.push([G3(soul.gender, 'Il più misterioso', 'La più misteriosa', 'Lə più misteriosə'), soul, plural(soul.diary.filter((d) => d.k === 'segreto').length, 'segreto nel diario', 'segreti nel diario')]);
    const busy = maxBy((t) => t.events); if (busy) awards.push(['Sempre in mezzo', busy, plural(busy.events, 'evento vissuto', 'eventi vissuti')]);
    const loot = maxBy((t) => t.items); if (loot && loot.items) awards.push([G3(loot.gender, 'Il collezionista', 'La collezionista', 'Lə collezionistə'), loot, plural(loot.items, 'oggetto trovato', 'oggetti trovati')]);
    const awardsH = '<div class="awards">' + awards.map(([a, t, d]) => '<button type="button" class="award card" data-prof="' + esc(t.id) + '">' + avHTML(t, { dead: !t.alive }) + '<span class="aw-t"><span class="at">' + a + '</span><b>' + esc(t.name) + '</b><small>' + esc(d) + '</small></span></button>').join('') + '</div>';

    // grafico dei superstiti
    const P = SIM.phases, total = SIM.tributes.length;
    const stretto = innerWidth < 761, Wd = stretto ? 380 : 1240, Hd = stretto ? 250 : 400, pl = stretto ? 30 : 46, pr = stretto ? 14 : 26, pt = 34, pb = 34;
    const xs = (k) => pl + (P.length > 1 ? (k / (P.length - 1)) * (Wd - pl - pr) : 0);
    const ys = (n) => pt + (1 - n / total) * (Hd - pt - pb);
    const pts = P.map((p, k) => [xs(k), ys(p.snap.alive.length)]), f1 = (n) => n.toFixed(1);
    let path = 'M' + f1(xs(0)) + ' ' + f1(ys(total));
    pts.forEach(([x, y], k) => (path += (k ? ' H' + f1(x) : '') + ' V' + f1(y)));
    const area = path + ' V' + f1(ys(0)) + ' H' + f1(xs(0)) + ' Z';
    const inizi = P.map((p, k) => [p.day, k]).filter(([d], j, l) => !j || l[j - 1][0] !== d), ogni = Math.ceil(inizi.length / (stretto ? 8 : 26));
    const ticks = inizi.map(([d, k], j) => '<line class="ch-g" x1="' + f1(xs(k)) + '" x2="' + f1(xs(k)) + '" y1="' + pt + '" y2="' + (Hd - pb) + '"/>' + (j % ogni ? '' : '<text x="' + f1(xs(k)) + '" y="' + (Hd - 9) + '">' + d + '</text>')).join('');
    const yl = [total, Math.round(total / 2), 0].map((n) => '<text x="' + (pl - 9) + '" y="' + f1(ys(n) + 5) + '" text-anchor="end">' + n + '</text><line x1="' + pl + '" x2="' + (Wd - pr) + '" y1="' + f1(ys(n)) + '" y2="' + f1(ys(n)) + '"/>').join('');
    // quanti sono usciti in ogni fase: si segnano le tre più dure
    const persi = P.map((p, k) => (k ? P[k - 1].snap.alive.length : total) - p.snap.alive.length), dure = persi.map((n, k) => [n, k]).filter(([n]) => n > 1).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 3);
    const segni = dure.map(([n, k]) => { const x = xs(k), y = (ys(P[k].snap.alive.length + n) + ys(P[k].snap.alive.length)) / 2, a = x > Wd * 0.8 ? -1 : 1; return '<g class="ch-dura" transform="translate(' + f1(x) + ' ' + f1(y) + ')"><title>' + esc(P[k].title) + ': ' + n + ' fuori</title><path d="M' + (a * 9) + ' 0 L' + (a * 22) + ' -17 H' + (a * 64) + ' L' + (a * 56) + ' 17 H' + (a * 22) + ' Z"/><text x="' + (a * 41) + '" y="7" text-anchor="middle">−' + n + '</text></g>'; }).join('');
    const chart = '<div class="chart"><svg viewBox="0 0 ' + Wd + ' ' + Hd + '" role="img" aria-label="Concorrenti in gara fase per fase: da ' + total + ' a ' + P[P.length - 1].snap.alive.length + '"><path class="ch-area" d="' + area + '"/>' + yl + ticks + '<path class="ch-linea" d="' + path + '"/>' + segni + '<circle cx="' + f1(pts[pts.length - 1][0]) + '" cy="' + f1(pts[pts.length - 1][1]) + '" r="5"/></svg></div>';

    // momenti salienti
    const all = []; P.forEach((p, k) => p.events.forEach((e) => all.push({ e, p, k })));
    const hl = [];
    const add = (x) => x && !hl.includes(x) && hl.push(x);
    add(all.find((x) => x.e.deaths.length));
    all.filter((x) => x.e.deaths.length >= 2).slice(0, 2).forEach(add);
    all.filter((x) => x.e.cat === 'betray' && x.e.deaths.length).slice(0, 2).forEach(add);
    all.filter((x) => x.e.why === 'vendetta' && x.e.deaths.length).slice(0, 2).forEach(add);
    all.filter((x) => (x.e.echo || []).some((y) => y.cls === 'twist')).slice(0, 1).forEach(add);
    all.filter((x) => x.e.cat === 'love').slice(0, 1).forEach(add);
    all.filter((x) => x.p.kind === 'dis' && x.e.deaths.length).slice(0, 1).forEach(add);
    add([...all].reverse().find((x) => x.e.deaths.length));
    hl.sort((a, b) => a.k - b.k);
    const hlH = '<div class="highlights">' + hl.slice(0, 9).map((x) => evHTML(x.e, null, theme, false).replace(/data-guarda="[^"]*"/, 'data-story-phase="' + x.k + '"').replace('<p>', '<p><span class="sub">' + esc(x.p.title) + '</span>')).join('') + '</div>';

    const rows = ranked.map((t) => '<tr class="' + (t.alive ? 'win' : '') + '"><td class="n">' + t.rank + '°</td><td><button type="button" class="who" data-prof="' + esc(t.id) + '">' + avHTML(t, { dead: !t.alive }) + esc(t.name) + '</button></td><td class="n">' + t.team + '</td><td class="n">' + t.kills + '</td>' +
      '<td>' + (t.alive ? '<b>' + (W.length > 1 ? 'Squadra vincitrice' : G3(t.gender, 'Vincitore', 'Vincitrice', 'Vincitorə')) + '</b>' : t.killerIds.length ? esc(t.killerIds.map((k) => BY[k].name).join(', ')) : '<span class="muted">L\'arena</span>') + '</td>' +
      '<td class="n">' + (t.alive ? '–' : esc(whenLabel(theme, t.deathPhase, t.deathDay))) + '</td><td class="cause">' + (t.alive ? '' : linkify(t.deathHtml)) + '</td></tr>').join('');
    const killers = SIM.tributes.filter((t) => t.kills > 0).sort((a, b) => b.kills - a.kills).slice(0, 8);
    const maxK = Math.max(1, ...killers.map((t) => t.kills));
    const kbars = killers.length ? killers.map((t) => '<div class="bar"><span class="lbl">' + esc(t.name) + '</span><span class="tr"><i style="width:' + (100 * t.kills / maxK) + '%;background:' + esc(t.color) + '"></i></span><span class="v">' + t.kills + '</span></div>').join('') : '<p class="help">Nessuno ha eliminato un rivale.</p>';

    const tua = playerSummaryHTML(), altro = resultsExtraHTML(closeGame());
    $('#resBody').innerHTML = hero + '<div class="resgrid">' + tua + altro.prima +
      (podium ? '<section class="block" data-es="podio">' + strisce('Il podio') + podium + '</section>' : '') +
      '<section class="block" data-es="premi">' + strisce('I premi', 'della partita') + awardsH + '</section>' +
      '<section class="block" data-es="salienti">' + strisce('Momenti', 'salienti') + hlH + '</section>' +
      '<section class="block a-contro" data-es="andamento">' + strisce('Chi resta,', 'fase per fase') + chart + resultStats(st, soft) + ecoSummary(st, theme) + '</section>' +
      '<section class="block" data-es="uccisioni">' + strisce(soft ? 'Chi ha eliminato' : 'Chi ha ucciso', 'di più') + '<div class="bars">' + kbars + '</div></section>' + storiesHTML(st, soft) +
      '<section class="block" data-es="classifica">' + strisce('Classifica', 'completa') + '<div class="tablewrap" tabindex="0" role="region" aria-label="Classifica completa"><table><thead><tr><th>Pos.</th><th>Concorrente</th><th>Sq.</th><th>' + (soft ? 'Elim.' : 'Ucc.') + '</th><th>' + (soft ? 'Eliminazione attribuita a' : 'Per mano di') + '</th><th>Giorno</th><th>Come è andata</th></tr></thead><tbody>' + rows + '</tbody></table></div></section>' +
      altro.dopo + '</div>';
    $('#rAgain').addEventListener('click', () => { const cfg = Object.assign({}, S.run.cfg, { seed: newSeed() }); delete cfg.seasonId; delete cfg.interventi; delete cfg.interviste; runSim(cfg); });
    $('#rArchive').addEventListener('click', openArchive);
    if ($('#rRematch')) $('#rRematch').addEventListener('click', startRematch);
    // i trofei appena sbloccati: la grafica può annunciarli (una volta sola, al primo esito)
    if (closeGame.fresh && closeGame.fresh.length && window.LOS_PARTITA_FX && window.LOS_PARTITA_FX.trophy) { const f = closeGame.fresh; closeGame.fresh = null; try { window.LOS_PARTITA_FX.trophy(f, $('#resBody .tr-new')); } catch (e) { /* solo grafica */ } }
    $('#rCopy').addEventListener('click', () => copyText(summaryText(), 'Riepilogo copiato negli appunti.'));
    if (S.run && S.run.interattiva && !S.run.replayId) persistRun(S.run, SIM);
    if (typeof studio !== 'undefined' && studio) studio.renderResults();
    appendiLocandina(theme);
    const wh = $('#resBody .winhero'), mondo3 = document.documentElement.classList.contains('col-mondo');
    const first = S.run && !S.run.celebrated;
    ponte('esito', { vincitori: W, caduti: SIM.tributes.filter((t) => !t.alive).sort((a, b) => b.order - a.order), prima: !!first });
    if (first && !AN.reduced && wh) {
      // la regia della rivelazione (vedi «STACCHI» nel foglio di stile): un tocco o un tasto la chiude subito
      $('#resBody').classList.add('ceremony');
      setTimeout(() => $('#resBody') && $('#resBody').classList.remove('ceremony'), 4000);
      const nums = $$('#resBody .wstats b').map((b) => [b, parseInt(b.textContent, 10)]).filter((x) => !isNaN(x[1]));
      nums.forEach(([b]) => (b.textContent = '0'));
      const tc = setTimeout(() => nums.forEach(([b, n]) => AN.countTo(b, n, { from: 0, dur: 1300 })), 1500);
      AN.stage(wh, 'fn-play', 3200, () => { clearTimeout(tc); nums.forEach(([b, n]) => (b.textContent = n)); });
    }
    if (first && W.length) {
      S.run.celebrated = true; save(); const K = window.LOS_LOOK;
      // il primo colpo del brano (a 1,3 s) cade quando il buio si apre: 1,4 s, con una squadra 1,05. Il timbro lo mette 51-gloria.js
      if (K && K.sfx) { if (!AN.reduced && wh) K.sfx.play('victory', W.length > 1 ? { da: 0.2 } : { at: 160 }); else { K.sfx.play('victory', { at: 420 }); K.sfx.play('stamp', { at: 620 }); } }
      if (!mondo3) setTimeout(() => AN.confetti(theme.id, theme.hue), 620); // col 3D i coriandoli sono nel mondo
    }
  }
  function summaryText() {
    const theme = resultTheme(SIM), W = SIM.winners.map((id) => BY[id]);
    const lines = ['LAST ONE STANDING · ' + theme.name, SIM.tributes.length + ' concorrenti · ' + plural(SIM.days, 'giorno', 'giorni') + ' · seme ' + SIM.seed, ''];
    if (W.length === 1) lines.push(G3(W[0].gender, 'Ultimo', 'Ultima', 'Ultimə') + ' in piedi: ' + W[0].name + ' (' + W[0].kills + ')');
    else if (W.length) lines.push('Vince la squadra ' + W[0].team + ': ' + W.map((w) => w.name).join(', '));
    lines.push('', 'Classifica:');
    SIM.tributes.slice().sort((a, b) => a.rank - b.rank).forEach((t) => lines.push(t.rank + '. ' + t.name + ' · ' + t.kills + (t.alive ? '' : ' · ' + t.deathText)));
    return lines.join('\n');
  }
  // fa una cosa quando un pezzo di pagina si avvicina allo schermo (a mano: in una scheda ferma IntersectionObserver non avvisa mai)
  function quandoVicino(el, quanto, fai) {
    const guarda = () => { if (!el.isConnected) { smetti(); return; } const r = el.getBoundingClientRect(); if ((r.width || r.height) && r.top < innerHeight * quanto) { smetti(); fai(); } };
    const t = setInterval(guarda, 900), smetti = () => { removeEventListener('scroll', guarda); clearInterval(t); };
    addEventListener('scroll', guarda, { passive: true });
  }
  /* la locandina è una fotografia del podio più un foglio intero di disegno: si fa quando ci si avvicina, una volta per partita e per tema */
  let locandina = null;
  function appendiLocandina(theme) {
    const im = $('#posterImg'), box = im && im.closest('.block'); if (!box) return;
    if (!CT) { box.hidden = true; return; }
    const sim = SIM, dt = document.documentElement.dataset.theme, tema = dt || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); // niente getComputedStyle: qui costerebbe il ricalcolo di tutta la pagina
    const metti = (url) => { im.src = url; box.classList.add('appesa'); };
    if (locandina && locandina.sim === sim && locandina.tema === tema) { metti(locandina.url); return; }
    quandoVicino(box, 2.2, async () => {
      try {
        const c = await CT.locandina(sim, theme), b = c && await new Promise((ok) => c.toBlob(ok, 'image/png')); if (!b || sim !== SIM) return;
        if (locandina) URL.revokeObjectURL(locandina.url);
        locandina = { sim, tema, url: URL.createObjectURL(b) }; if (im.isConnected) metti(locandina.url);
      } catch (e) { if (box.isConnected) box.hidden = true; }
    });
  }

  /* ---------------- avvio ---------------- */
  function renderStories() {
    if (!demo) return;
    const evs = [];
    demo.phases.forEach((p) => p.events.forEach((e) => { if ((e.echo || []).length && e.ids.length) evs.push({ e, p }); }));
    const pick = [evs.find((x) => x.e.why === 'vendetta'), evs.find((x) => x.e.cat === 'love'), evs.find((x) => (x.e.echo || []).some((y) => y.cls === 'twist')) || evs.find((x) => x.e.why === 'debito') || evs.find((x) => x.e.test)].filter(Boolean);
    while (pick.length < 3 && evs.length) { const x = evs.shift(); if (!pick.includes(x)) pick.push(x); }
    const tributes = demo.tributes, theme = THEMES[demo.theme];
    $('#storyGrid').innerHTML = pick.slice(0, 3).map(({ e, p }) => '<article class="story card"><div class="sub">' + esc(theme.name) + ' · ' + esc(p.title) + '</div>' + evHTML(e, tributes, theme, false, true) + '</article>').join('');
  }
  async function restoreRun() {
    if (S.run && S.run.cfg) {
      const run = S.run, generation = runGeneration;
      try {
        let restored;
        if (run.replayId) {
          if (!REPLAY) throw new Error('Replay non disponibile.');
          restored = await REPLAY.load(run.replayId);
          if (!restored || !own(THEMES, restored.theme)) throw new Error('Partita salvata non disponibile.');
        } else {
          // I salvataggi precedenti contengono soltanto le regole: si migrano una volta.
          restored = RUNNER ? await RUNNER.simulate(run.cfg) : L.simulate(run.cfg);
          if (!run.interattiva) load.warning = [load.warning, 'La partita precedente è stata ricostruita con la versione attuale e salvata per le prossime riaperture.'].filter(Boolean).join(' ');
        }
        if (generation !== runGeneration || S.run !== run) return false;
        SIM = restored; BY = Object.fromEntries(SIM.tributes.map((t) => [t.id, t]));
        if (!run.replayId && !run.interattiva) {
          const stored = await persistRun(run, SIM);
          if (!stored) load.warning = 'La partita precedente è stata ricostruita, ma non è stato possibile salvarla. Mantieni aperta questa pagina per continuare.';
        } else run.replaySaved = true;
        if (generation !== runGeneration || S.run !== run) return false;
      } catch (e) {
        if (generation !== runGeneration || S.run !== run) return false;
        SIM = null; S.run = null;
        load.warning = [load.warning, 'La partita salvata non è disponibile. Cast e impostazioni sono stati conservati; avvia una nuova partita.'].filter(Boolean).join(' ');
      }
    }
    return true;
  }
  async function boot(hot) {
    const had = load();
    AN.setReduced(S.settings.reduceMotion);
    if (!had) { S.cast = L.randomCast(24, 'benvenuto', 2).map(sanitizeTribute); S.settings.seed = 'benvenuto-2026'; }
    if (!S.settings.seed) S.settings.seed = newSeed();
    applyUi();
    if (ART.assets.logo) {
      $('#brandLogo').innerHTML = ART.wordmark('wordmark'); $('.marchio').classList.add('has-wordmark');
      $('#heroLogo').innerHTML = ART.wordmark('wordmark-hero');
      $('#footLogo').innerHTML = ART.emblem(48);
    } else {
      $('#brandLogo').innerHTML = ART.logo(34, { bg: 'var(--screen)', ink: 'var(--screen-ink)', accent: 'var(--screen-accent)' });
      $('#footLogo').innerHTML = ART.logo(40, { bg: 'var(--screen)', ink: 'var(--screen-ink)', accent: 'var(--screen-accent)' });
      $('#heroLogo').innerHTML = ART.logo(76, { bg: 'var(--screen-2)', ink: 'var(--screen-ink)', accent: 'var(--screen-accent)' });
    }
    if (ART.assets.sagome && ART.assets.sagome.length) { const st = document.createElement('style'); st.textContent = ART.assets.sagome.map((u, k) => '.sil-' + k + '{-webkit-mask-image:url(' + u + ');mask-image:url(' + u + ')}').join(''); document.head.appendChild(st); }
    try { const ic = document.createElement('link'); ic.rel = 'icon'; ic.href = ART.logoDataUri('#e3b04b'); document.head.appendChild(ic); } catch (e) { /* niente */ }
    updateCounts();
    if (/^#vedi=/.test(location.hash)) { await openShared(location.hash.slice(6)); return; }
    if (!await restoreRun()) return;
    resumeFesta();
    if (hot && typeof hot.phase === 'number' && S.run) S.run.phase = hot.phase;
    updateCounts();
    route();
    if (load.warning) toast(load.warning);
  }
  const studio = window.LOS_STUDIO ? window.LOS_STUDIO.init({ S, L, D, REPLAY, RUNNER, save, commitSeasons, toast, esc, plural, inputId, normalizeCast, normalizeCustoms, sanitizeSettings, renderCustomList, currentConfiguration, runSim, simulationBusy, copyText, openSavedReplay, causeTxt, statusLabel, vitLabels, fill, linkify, getSIM: () => SIM, renderLive, go, openProfile }) : null;
  const H = window.claude && window.claude.hot;
  if (H && typeof H.snapshot === 'function') { try { H.snapshot(() => ({ phase: S.run ? S.run.phase : 0 })); } catch (e) { /* niente */ } }
  if (H && typeof H.ready === 'function') H.ready(boot); else boot((H && H.data) || {});
})();
