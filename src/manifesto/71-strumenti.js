/* Last One Standing — le finestre degli strumenti (src/manifesto/71-strumenti.js).
 * Il lavoro lo fanno ui.js e studio.js: qui si guarda quello che scrivono e lo si mostra in grande a sinistra del taglio.
 *   importa/esporta   due nastri perforati che si incrociano: i fori sono i nomi del testo, in codice Baudot come nelle telescriventi
 *   elenco            il conto dei nomi mentre si scrive, le tacche, i numeri di riga e l'eco colorata sotto al testo
 *   foto              il nome nel titolo: misurato, così anche ventiquattro lettere stanno nella finestra
 *   archivio          il timbro dell'arena puntata; con due partite scelte il manifesto si divide in due
 *   laboratorio       l'ampolla che si riempie e le cifre sulle barre
 *   messaggi brevi    con una finestra aperta passano sopra, altrimenti non li vede nessuno
 * Solo decorazione: ogni pezzo è protetto e, se manca, le finestre funzionano lo stesso. Gli stili sono in 71-strumenti.css. */
(function (G) {
  'use strict';
  const doc = G.document; if (!doc) return;
  const $ = (s, r) => (r || doc).querySelector(s), $$ = (s, r) => [...(r || doc).querySelectorAll(s)];
  const prova = (fn) => { try { return fn(); } catch (e) { /* solo decorazione */ } };
  const guarda = (el, opz, fn) => { if (el) new MutationObserver(() => prova(fn)).observe(el, opz); };
  const quandoApre = (d, fn) => guarda(d, { attributes: true, attributeFilter: ['open'] }, () => { if (d.open) fn(); });
  // una classe che fa partire un'animazione e poi si toglie
  const scatta = (el, cls, ms) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); clearTimeout(el['_' + cls]); el['_' + cls] = setTimeout(() => el.classList.remove(cls), ms); };

  /* ================= IMPORTA / ESPORTA: i nastri perforati ================= */
  // alfabeto telegrafico n. 2: cinque fori per lettera (il bit più basso è il primo foro)
  const ITA2 = { A: 3, B: 25, C: 14, D: 9, E: 1, F: 13, G: 26, H: 20, I: 6, J: 11, K: 15, L: 18, M: 28, N: 12, O: 24, P: 22, Q: 23, R: 10, S: 5, T: 16, U: 7, V: 30, W: 19, X: 29, Y: 21, Z: 17, ' ': 4 };
  const RIGHE = 26, PASSO = 46, FORI = [34, 72, 110, 170, 208];
  const cerchio = (x, y, r) => 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0z';
  // un nastro con la testa tagliata a freccia; i fori sono buchi veri: si vede la sagoma nera che ha sotto
  const SAGOMA = 'M121 0 290 176H242V1420H0V176H-48z';
  function nastro(testo) {
    const t = testo.toUpperCase().normalize('NFD').replace(/[^A-Z ]+/g, ' ').replace(/ +/g, ' ').trim() || 'LAST ONE STANDING';
    let d = SAGOMA;
    for (let i = 0; i < RIGHE; i++) {
      const y = 206 + i * PASSO, c = ITA2[t[i % (t.length + 1)] || ' '];
      FORI.forEach((x, k) => { if (c >> k & 1) d += cerchio(x, y, 15); });
      d += cerchio(140, y, 6);
    }
    return '<svg viewBox="-50 0 342 1420" aria-hidden="true"><path class="io-dietro" d="' + SAGOMA + '"/><path fill-rule="evenodd" d="' + d + '"/></svg>';
  }
  function telescrivente() {
    const dlg = $('#ioDlg'), box = $('.io-nastri'), testo = $('#ioText'); if (!dlg || !box || !testo) return;
    let prima = null;
    const stampa = () => {
      let nomi = []; try { const d = JSON.parse(testo.value); nomi = (Array.isArray(d) ? d : d.cast).map((t) => t.name); } catch (e) { nomi = [testo.value.slice(0, 200)]; }
      const s = nomi.join(' '); if (s === prima) return; prima = s;
      const meta = Math.ceil(nomi.length / 2);
      box.innerHTML = nastro(nomi.slice(0, meta).join(' ')) + nastro(nomi.slice(meta).join(' '));
    };
    quandoApre(dlg, stampa);
    testo.addEventListener('input', () => prova(stampa));
  }

  /* ================= INCOLLA UN ELENCO: si conta mentre si scrive ================= */
  const GENERI = ['lui', 'm', 'maschio', 'uomo', 'lei', 'f', 'femmina', 'donna', 'neutro', 'n', 'loro']; // gli stessi che capisce ui.js
  const MASSIMO = 200;
  function convocazione() {
    const testo = $('#bulkText'), conta = $('.el-conta'), num = $('.el-num'), eco = $('.el-eco'); if (!testo || !conta || !num || !eco) return;
    const cifra = $('b', conta), nome = $('span', conta), tacche = $('.el-tacche', conta), foglio = testo.closest('.el-foglio');
    let prima = 0;
    const sposta = (box, x) => { if (box.firstChild) box.firstChild.style.transform = 'translate(' + x + 'px,' + -testo.scrollTop + 'px)'; };
    const scorri = () => { sposta(eco, -testo.scrollLeft); sposta(num, 0); };
    // una riga lunga non esce dal foglio: il testo si stringe quanto basta, ma resta da stadio (0,7); oltre si scorre di lato
    const stringi = () => {
      foglio.style.removeProperty('--st'); const pagina = eco.firstChild; if (!pagina) return;
      const s = G.getComputedStyle(testo), posto = testo.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      // a foglio vuoto comanda l'esempio: anche lui deve starci intero
      let riga = pagina; if (!testo.value && testo.placeholder) { riga = pagina.cloneNode(false); riga.textContent = testo.placeholder; riga.style.visibility = 'hidden'; eco.appendChild(riga); }
      const k = posto / riga.offsetWidth; if (riga !== pagina) riga.remove();
      if (k > 0 && k < 1) foglio.style.setProperty('--st', Math.max(0.7, k * 0.985).toFixed(3));
    };
    const leggi = () => {
      const righe = testo.value.split('\n'); let n = 0;
      const colonna = doc.createElement('div'), pagina = doc.createElement('div');
      righe.forEach((riga) => {
        const piena = !!riga.trim(), i = doc.createElement('i');
        if (piena) { n++; i.textContent = n; if (n > MASSIMO) i.className = 'oltre'; }
        colonna.appendChild(i);
        // il nome, poi genere e squadra: stesso testo e stesse misure, cambia solo il colore
        const r = doc.createElement('div'); let k = 0;
        riga.split(/([,;\t])/).forEach((pezzo) => {
          if (/^[,;\t]$/.test(pezzo)) k++;
          const s = doc.createElement('span'); s.textContent = pezzo; const p = pezzo.trim().toLowerCase();
          if (k) s.className = /^[,;\t]?$/.test(pezzo) ? 'virgola' : (k === 1 ? !p || GENERI.includes(p) : k === 2 ? !p || +p > 0 : false) ? 'bene' : 'male';
          r.appendChild(s);
        });
        pagina.appendChild(r);
      });
      if (!testo.value) { colonna.textContent = ''; for (let q = 1; q <= 4; q++) { const i = doc.createElement('i'); i.textContent = q; colonna.appendChild(i); } }
      num.replaceChildren(colonna); eco.replaceChildren(pagina);
      foglio.classList.add('con-eco'); foglio.classList.toggle('bianco', !testo.value);
      n = Math.min(n, MASSIMO);
      conta.classList.toggle('zero', !n); conta.style.setProperty('--n', String(n).length);
      cifra.textContent = n; nome.textContent = n === 1 ? 'nome' : 'nomi';
      // le tacche: una per nome, a gruppi di cinque come sul muro di una cella
      const gruppi = Math.ceil(n / 5);
      while (tacche.children.length > gruppi) tacche.lastChild.remove();
      while (tacche.children.length < gruppi) tacche.appendChild(doc.createElement('i'));
      [...tacche.children].forEach((g, q) => { g.dataset.t = Math.min(5, n - q * 5); });
      if (n !== prima) scatta(conta, n > prima ? 'piu' : 'meno', 260);
      prima = n; stringi(); scorri();
    };
    testo.addEventListener('input', () => prova(leggi)); testo.addEventListener('scroll', () => prova(scorri), { passive: true });
    quandoApre($('#bulkDlg'), leggi);
    if (G.ResizeObserver) new ResizeObserver(() => prova(stringi)).observe(foglio);
  }

  /* ================= quanto è lungo un nome ================= */
  // quanti «em» è larga la riga più lunga, col testo su una, due, tre o quattro righe (--n1 --n --n3 --n4): il foglio sceglie il corpo più grande che ci sta.
  // Si misura davvero, perché «Orlando» e «Isabella» non occupano lo stesso posto a parità di lettere; ogni nome una volta sola per posto.
  // riga: il testo da tenere su una riga sola (le scelte di un menu non vanno a capo)
  const larghezze = new Map();
  const misura = (el, posto, riga) => {
    const t = (riga || el.textContent).trim(); if (!t || el.dataset.misurato === t) return;
    let v = larghezze.get(posto + '|' + t);
    if (!v) {
      const c = G.getComputedStyle(el), sonda = doc.createElement('span'), casa = el.closest('dialog') || doc.body;
      sonda.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
      ['fontFamily', 'fontStyle', 'fontWeight', 'fontStretch', 'textTransform'].forEach((k) => { sonda.style[k] = c[k]; });
      ['letterSpacing', 'wordSpacing'].forEach((k) => { sonda.style[k] = ((parseFloat(c[k]) || 0) / (parseFloat(c.fontSize) || 1)).toFixed(4) + 'em'; });
      sonda.style.fontSize = '100px'; casa.appendChild(sonda);
      const largo = (x) => { sonda.textContent = x; return sonda.offsetWidth / 100; }, P = (riga ? [t] : t.split(/\s+/)).map(largo), vuoto = P.length > 1 ? Math.max(0, largo('n n') - largo('nn')) : 0;
      casa.removeChild(sonda); if (!P[0]) return;
      const righe = (w) => { let r = 1, x = P[0]; for (const p of P.slice(1)) if (x + vuoto + p > w) { r++; x = p; } else x += vuoto + p; return r; };
      v = [1, 2, 3, 4].map((k) => {
        let min = Math.max(...P), max = P.reduce((x, p) => x + vuoto + p, -vuoto); if (righe(min) <= k) return min;
        for (let i = 0; i < 14; i++) { const w = (min + max) / 2; if (righe(w) <= k) max = w; else min = w; }
        return max;
      });
      larghezze.set(posto + '|' + t, v);
    }
    el.dataset.misurato = t; ['--n1', '--n', '--n3', '--n4'].forEach((k, i) => el.style.setProperty(k, (v[i] * 1.006).toFixed(3)));
  };

  /* ================= FOTO: il nome nel titolo ================= */
  // un nome lunghissimo si rimpicciolisce, invece di allargare la finestra
  function provino() {
    const titolo = $('#h-photo'), nome = () => { const x = titolo.lastElementChild; if (x) misura(x, 'titolo'); };
    if (titolo) { guarda(titolo, { childList: true }, nome); quandoApre($('#photoDlg'), nome); }
  }

  /* ================= ARCHIVIO: il timbro dell'arena puntata, il manifesto diviso in due ================= */
  // lo stesso conto di look.js: sulla tinta piena si legge meglio il nero o la carta?
  function inchiostro(h) {
    const s = 0.92, l = 0.54, a = s * Math.min(l, 1 - l);
    const f = (n) => { const k = (n + h / 30) % 12, c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    const L = 0.2126 * f(0) + 0.7152 * f(8) + 0.0722 * f(4);
    return (L + 0.05) / 0.05 >= 1.05 / (L + 0.05) ? '#0a0a0c' : '#f7f5f0';
  }
  function schedario() {
    const dlg = $('#archiveDlg'), lista = $('#archiveList'), fig = $('.sk-fig'), scontro = $('#archiveComparison'); if (!dlg || !lista || !fig) return;
    const sigilli = ((G.LOS_ASSETS || {}).fx || {}).sigilli || {};
    ((G.LOS_DATA || {}).themes || []).forEach((t) => {
      dlg.style.setProperty('--ink-' + t.id, inchiostro(t.hue));
      if (sigilli[t.id]) dlg.style.setProperty('--sig-' + t.id, 'url("' + sigilli[t.id] + '")');
    });
    const meta = [...fig.children], righe = () => $$('.archive-entry', lista);
    const vesti = (el, riga) => {
      const id = riga ? riga.dataset.replay : ''; if (el.dataset.id === id) return; el.dataset.id = id;
      ['--h', '--sig', '--key-ink'].forEach((p) => el.style.setProperty(p, riga ? riga.style.getPropertyValue(p) : ''));
      el.classList.toggle('vuota', !riga); if (riga) scatta(el, 'batte', 300);
    };
    let puntata = null;
    const mostra = () => {
      const R = righe(), scelte = R.filter((r) => ($('[data-compare]', r) || {}).checked);
      R.forEach((r) => { const i = scelte.indexOf(r); if (i < 0) r.removeAttribute('data-lato'); else r.dataset.lato = i < 2 ? 'AB'[i] : '+' + (i - 1); });
      dlg.dataset.scelte = Math.min(3, scelte.length); fig.classList.toggle('diviso', scelte.length > 0);
      if (puntata && !puntata.isConnected) puntata = null;
      const altra = puntata && !scelte.includes(puntata) ? puntata : null;
      vesti(meta[0], scelte[0] || puntata || R[0]); vesti(meta[1], scelte[1] || (scelte.length ? altra : null));
    };
    const punta = (e) => { const r = e.target.closest && e.target.closest('.archive-entry'); if (r && r !== puntata) { puntata = r; prova(mostra); } };
    lista.addEventListener('pointerover', punta); lista.addEventListener('focusin', punta);
    lista.addEventListener('change', (e) => { if (e.target.matches('[data-compare]')) prova(mostra); });
    guarda(lista, { childList: true }, mostra);
    // il nome di chi ha vinto arriva dopo (50-esito.js): la sua lunghezza decide quanto può essere grande
    // «Vince la squadra 12» va su due righe: diritto sarebbe più alto della striscia
    const vincitori = () => $$('.es-win b', lista).forEach((x) => { misura(x, 'striscia'); const i = x.previousElementSibling; x.parentElement.classList.toggle('squadra', !!i && i.textContent.length > 12); });
    guarda(lista, { childList: true, subtree: true }, vincitori);
    guarda(scontro, { childList: true }, () => {
      const t = $('.scontro', scontro); if (!t) return;
      $$('.cf-vittoria td', t).forEach((x) => misura(x, 'scontro'));
      scatta(t, 'entra', 1400);
      const fermo = doc.documentElement.hasAttribute('data-reduced-motion') || (G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches);
      t.scrollIntoView({ block: 'start', behavior: fermo ? 'auto' : 'smooth' });
    });
    quandoApre(dlg, () => { puntata = null; mostra(); vincitori(); });
  }

  /* ================= LABORATORIO: l'ampolla ================= */
  const AMPOLLA = '<svg viewBox="0 0 520 900" aria-hidden="true"><defs><clipPath id="la-vetro"><path d="M206 84h108v252l170 470-28 46H64l-28-46 170-470z"/></clipPath></defs>' +
    '<path class="la-corpo" d="M190 84h140v252l168 466-34 64H56l-34-64 168-466z"/>' +
    '<g clip-path="url(#la-vetro)"><g class="la-liquido"><path d="M-60 300 40 282l90 24 110-30 100 26 90-22 150 24v620H-60z"/><g class="la-bolle"><circle cx="150" cy="560" r="26"/><circle cx="330" cy="470" r="17"/><circle cx="250" cy="690" r="38"/><circle cx="390" cy="640" r="22"/><circle cx="205" cy="410" r="11"/></g></g></g>' +
    '<path class="la-filo" d="M190 84h140v252l168 466-34 64H56l-34-64 168-466z"/><path class="la-bocca" d="M150 36h220l-10 58H160z"/>' +
    '<path class="la-tacche" d="M372 452h-70M408 552h-104M444 652h-70M480 752h-104M354 402h-36M390 502h-36M426 602h-36M462 702h-36"/><path class="la-luce" d="M196 372 84 690l22 8 104-296z"/></svg>';
  function laboratorio() {
    const dlg = $('#labDlg'), fig = $('.la-fig'), quante = $('#labCount'); if (!dlg || !fig || !quante) return;
    fig.innerHTML = AMPOLLA + '<b></b>';
    const cifra = $('b', fig);
    const barre = [['#labProgress', '#labCancel'], ['#expProgress', '#expCancel']].map(([p, stop]) => ({ p: $(p), stop: $(stop) })).filter((x) => x.p && x.stop);
    let ultima = barre[0];
    const segna = () => {
      barre.forEach((x) => {
        const box = x.p.parentElement, va = !x.stop.disabled, v = x.p.value, m = x.p.max || 1; if (va) ultima = x;
        box.classList.toggle('va', va); box.classList.toggle('fatto', !va && v >= m); box.style.setProperty('--v', (v / m).toFixed(4));
        const b = $('b', box); if (b) b.innerHTML = v || va ? v + '<small>/' + m + '</small>' : '';
      });
      const x = ultima, va = !x.stop.disabled, v = x.p.value, m = x.p.max || 1;
      fig.classList.toggle('va', va); fig.style.setProperty('--liv', (v / m).toFixed(4)); fig.classList.toggle('vuota', !v && !va);
      cifra.textContent = v || va ? v : ''; fig.style.setProperty('--n', String(v).length);
    };
    const cifre = () => quante.style.setProperty('--n', Math.max(2, String(quante.value).length));
    barre.forEach((x) => { guarda(x.p, { attributes: true }, segna); guarda(x.stop, { attributes: true, attributeFilter: ['disabled'] }, segna); });
    // i nomi: interi, anche quelli lunghi, nella tabella e nel menu dell’esperimento
    const nomi = $('#labResults'), chi = $('#expPerson'), scelto = () => { const o = chi && chi.selectedOptions[0]; if (o) misura(chi, 'menu', o.textContent); };
    if (nomi) guarda(nomi, { childList: true }, () => $$('.la-tab td:first-child', nomi).forEach((x) => misura(x, 'campione')));
    if (chi) chi.addEventListener('change', () => prova(scelto));
    quante.addEventListener('input', () => prova(cifre)); quandoApre(dlg, () => { cifre(); segna(); scelto(); }); segna();
  }

  /* ================= i messaggi brevi sopra una finestra aperta ================= */
  // una finestra sta nello strato più alto del browser e copre tutto: il messaggio («Copiato…») ci sale anche lui, e poi torna al suo posto
  function avvisi() {
    const t = doc.getElementById('toast'); if (!t || !t.showPopover) return;
    guarda(t, { attributes: true, attributeFilter: ['hidden'], childList: true }, () => {
      const su = t.matches(':popover-open');
      if (!t.hidden && $('dialog[open]')) { if (su) t.hidePopover(); else t.setAttribute('popover', 'manual'); t.showPopover(); }
      else if (t.hidden && t.hasAttribute('popover')) { if (su) t.hidePopover(); t.removeAttribute('popover'); }
    });
  }

  [telescrivente, convocazione, provino, schedario, laboratorio, avvisi].forEach(prova);
})(typeof window !== 'undefined' ? window : globalThis);
