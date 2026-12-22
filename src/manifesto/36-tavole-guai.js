/* Le tavole dei guai: i tredici disastri provocati da qualcuno o da qualcosa (fuoco, esplosione, terremoto, tossico, sciame, bestie, magia, tech,
   sangue, spettacolo, burocrazia, festa, cassa), a inchiostro pieno sul foglio 200 × 200 di 35-tavole.js. Un soggetto solo, in diagonale, per tavola. */
(function (T) {
  'use strict';
  if (!T) return;
  const R = Math.round, PI = Math.PI;
  const p = (c, d, x) => '<path class="' + c + '" d="' + d + '"' + (x || '') + '/>';
  const g = (t, s) => '<g transform="' + t + '">' + s + '</g>';
  const F = (c) => p(c, 'M-30-30h260v260h-260z');
  // raggi a spicchio da un punto, fino fuori dal foglio
  const raggi = (c, cx, cy, n, rot, w) => { let d = ''; for (let i = 0; i < n; i++) { const a = rot + i * 2 * PI / n; d += 'M' + cx + ' ' + cy + 'L' + R(cx + Math.cos(a - w) * 360) + ' ' + R(cy + Math.sin(a - w) * 360) + ' ' + R(cx + Math.cos(a + w) * 360) + ' ' + R(cy + Math.sin(a + w) * 360) + 'z'; } return p(c, d); };
  // poligono a punte (r2 < r1) o tondo storto (r2 = r1), con le misure mosse da k
  const giro = (k, cx, cy, r1, r2, n, rot, ry) => { let d = ''; const q = (ry || r1) / r1; for (let i = 0; i < n * 2; i++) { const a = (rot || 0) + i * PI / n, r = (i % 2 ? r2 : r1) * (.86 + k.r() * .28); d += (i ? 'L' : 'M') + R(cx + Math.cos(a) * r) + ' ' + R(cy + Math.sin(a) * r * q); } return d + 'z'; };
  // ingranaggio: denti squadrati
  const ingr = (cx, cy, r1, r2, n, rot) => { let d = ''; for (let i = 0; i < n; i++) { const a = rot + i * 2 * PI / n, s = PI / n; [[a - s * .62, r1], [a - s * .36, r2], [a + s * .36, r2], [a + s * .62, r1]].forEach((v, j) => { d += (i + j ? 'L' : 'M') + R(cx + Math.cos(v[0]) * v[1]) + ' ' + R(cy + Math.sin(v[0]) * v[1]); }); } return d + 'z'; };
  const occhi = (c, x, y, s) => g('translate(' + x + ' ' + y + ') scale(' + s + ')', p(c, 'M-5 0L-36-16-25 8zM5 0L36-16 25 8z'));

  T.cieli({
    // dal basso: la lingua di fuoco che sale storta, il fumo nero che mangia il cielo
    fuoco: (k) => {
      const vulc = /eruz|vulcan|lava/.test(k.n), a = R(-10 + k.r() * 8);
      return F('ts') + p('tn', 'M230-30V96l-28-22-20 26-30-34-34 12 10-44-36-12 22-42z') +
        g('rotate(' + a + ' 100 210)', p('tk tbb', 'M30 236L12 150 44 172 28 86 70 136 76 22 112 104 132 44 150 122 180 80 170 164 194 140 176 236z') +
          p('tc tb', 'M66 236L54 172 82 190 88 114 112 164 126 122 140 182 158 164 146 236z') + p('tk', 'M96 236L92 198 106 208 114 170 126 206 124 236z')) +
        p('tc', 'M34 58l8-14 6 14-7 12zM150 26l6-12 6 12-6 10z') + p('tk', 'M184 106l5-9 5 9-5 8zM20 104l5-9 5 9-5 8z') +
        (vulc ? p('tn', 'M-30 230L40 162 70 174 92 156 126 172 150 160 230 230z') : p('tn', 'M-30 230V184l24 8 8-60 10 54 30 6 12-30 8 34 40 4 10-68 12 64 34-2 10-42 10 46 42-10v46z'));
    },
    // lo scoppio a punte, le schegge nere; se spara il cecchino, il mirino sul bersaglio
    esplosione: (k) => {
      if (/cecchin|mirino/.test(k.n)) {
        const a = R(-8 + k.r() * 16);
        return F('tl') + p('tk', 'M-30 128L60 116 120 128 230 108V230H-30z') + p('tn', 'M99 70l11-2 4 11-9 6-8-6zM94 88l20-2 9 24-8 2 11 28-11 4-13-26-9 28-11-2 9-34-9 2z') +
          g('rotate(' + a + ' 104 96)', p('tn', 'M-60-60h330v330h-330zM104 12L152 26 184 64 188 112 162 156 116 178 66 168 30 132 20 84 42 38z', ' fill-rule="evenodd"') +
            p('tc', 'M42 38L104 12 66 42 34 96 20 84z') + p('tn', 'M100-30h8v92h-8zM100 132h8v100h-8zM-30 92h96v8h-96zM142 92h96v8h-96zM100 72h8v10h-8zM100 112h8v10h-8z') + p('tr', 'M104 86l10 10-10 10-10-10z'));
      }
      const c = R(92 + k.r() * 16), rot = k.r() * 2;
      return F('tk') + raggi('tn', c, 104, 9, rot, .13) + p('tc tbb', giro(k, c, 104, 104, 46, 10, rot)) + p('tk tb', giro(k, c, 104, 60, 26, 7, rot + 1)) +
        g('translate(' + c + ' 104) rotate(' + R(rot * 90) + ')', p('tn', 'M-12-10L8-16 16 4 2 16-14 8zM30-44l20-22 6 26zM-34 30l-30 14 10-28zM40 30l34 22-30-2zM-30-30l-26-30 30 14z'));
    },
    // la crepa sale dal basso e spacca la casa in due metà che si aprono
    terremoto: (k) => {
      const a = R(8 + k.r() * 8), b = R(9 + k.r() * 9);
      return F('tk') + raggi('ts', 100, 236, 9, -1.5 + k.r() * .2, .08) + p('tn', 'M-30 172L50 160 96 170 150 158 236 166V236H-30z') +
        g('rotate(-' + a + ' 44 166)', p('tc tbb', 'M48 88L98 44 90 76 100 100 88 128 96 166H48z') + p('tn', 'M30 94L98 32 96 56 50 98zM60 112h18v20H60z')) +
        g('rotate(' + b + ' 156 166)', p('tc tbb', 'M104 44L152 88V166H106l-8-38 12-28-10-24z') + p('tn', 'M104 32L172 94 150 98 102 56zM122 112h18v20h-18zM120 144h16v22h-16z')) +
        p('tn', 'M60 236L88 188 78 168 98 138 92 104 100 60 106 106 104 138 124 166 112 188 142 236z') + p('tk', 'M92 200l10-22 8 24-10 34z') +
        p('tc', 'M8 60l26 12-28 6zM196 44l-22 16 28 2zM10 132l22-4-18 14z');
    },
    // la nuvola che sale dal fusto rovesciato ha la faccia della morte
    tossico: (k) => {
      const a = R(-12 + k.r() * 10);
      return F('ts') + p('tn', 'M-30 190L230 168V230H-30z') + p('tl', 'M178 138l10 30-14 2zM160 164l8 26-12 1zM24 16l8 24-12 2z') +
        g('rotate(' + a + ' 100 90) translate(16 10) scale(.84)', p('tc tbb', 'M62 152L30 122 34 78 20 58 50 18 96 2 152 12 186 48 178 92 190 118 160 152 150 130 128 154 110 132 90 156 76 136z') +
          p(' ', 'M152 12L186 48 178 92 190 118 160 152 150 130 164 96 150 50z', ' fill="' + k.punti + '"') + p('tn', 'M52 66L94 58 98 92 64 102zM118 56L160 64 152 100 116 92zM98 100l14-2 8 24-26 2z')) +
        g('rotate(-24 60 180)', p('tn tb', 'M30 150h74v52H30z') + p('tk', 'M30 166h74v9H30zM104 158l18 4-2 30-16 2z'));
    },
    // il nugolo che cala in diagonale e la prima vespa già addosso (o il corvo, se sono uccelli)
    sciame: (k) => {
      const ali = /uccell|corv|gabbian|storm|pipistrell/.test(k.n); let s = '';
      for (let i = 0; i < 13; i++) { const t = i / 12, z = .4 + t * t * 1.3; s += g('translate(' + R(190 - t * 150 + (k.r() - .5) * 70) + ' ' + R(6 + t * 96 + (k.r() - .5) * 50) + ') rotate(' + R(-40 + k.r() * 50) + ') scale(' + z.toFixed(2) + ')', p('tn', 'M0 0L-12-9-5 2-13 9 0 5 13 9 5 2 12-9z')); }
      return F('tl') + p('tn', 'M-30 182L60 160 120 174 230 146V236H-30z') + s +
        (ali ? g('translate(96 150) rotate(-14) scale(1.25)', p('tn tb', 'M-76-12L-22-22-4-66 24-28 72-44 36-6 56 34 10 14-30 40-24 6z') + p('tc', 'M-52-10l8-3 1 7-7 2z') + p('tk', 'M-76-12l-20 10 22 2z'))
          : g('translate(120 128) rotate(-38) scale(1.15)', p('tc tb', 'M-4-16L-66-64-30-76 10-22zM10-18L20-84 48-66 24-14z') + p('tk tbb', 'M-14-18L-56-26-92-12-118 8-90 26-52 28-14 16z') +
            p('tn', 'M-34-24l14 2-2 48-14 0zM-64-24l14 2-6 46-14-2zM-92-12l-26 20 28 18zM-118 8l-26 4 24 8zM-14-18L12-22 28-8 24 14 0 20-14 16zM28-12L48-16 60 0 48 14 28 10zM48-16l26-18 4 6-22 20z') + p('tc', 'M40-9l10 2-2 9-10-2z')));
    },
    // gli occhi nel buio, tra i tronchi; oppure l'artigliata che strappa il foglio
    bestie: (k) => {
      if (k.r() < .5) {
        const x = R(92 + k.r() * 18);
        return F('tn') + p('ts', 'M-30-30H2l-8 120 12 140h-36zM152-30h28l8 100-12 160h-32l10-150zM84-30h16l-4 62-14 2z') + occhi('tk', 36, 62, .6) + occhi('tk', 150, 44, .5) + occhi('tc', 122, 86, .7) + occhi('tk', 186, 112, .55) +
          occhi('tc', x, 142, 2.3) + p('tn', 'M' + (x - 44) + ' 128l10 14-14 4zM' + (x + 44) + ' 128l-10 14 14 4z') + p('tk', 'M' + (x - 12) + ' 158h24l-12 14z') +
          p('tc', 'M' + (x - 40) + ' 180l12 34 8-30zM' + (x - 14) + ' 186l8 26 8-26zM' + (x + 10) + ' 186l6 24 8-28zM' + (x + 40) + ' 180l-6 30-8-28z') + p(' ', 'M-30 196h260v40h-260z', ' fill="' + k.punti2 + '"');
      }
      let s = ''; for (let i = 0; i < 3; i++) s += g('translate(' + (-46 + i * 42) + ' ' + (i * 14 + R(k.r() * 8)) + ')', p('tn', 'M154 26L164 70 100 172 52 206 88 122z') + p('tc', 'M148 56L150 72 96 158 74 174 96 124z'));
      return F('tk') + p('ts', 'M-30 236V120L60 236z') + s + p('tr', 'M30 212l10 24-16 2zM78 222l6 14-12 1z') +
        p('tn', 'M236-30V70L176 62 164 40 132 36 122 12 92 10 86-30z') + p('tc tb', 'M92 10l-4 42 26-36zM132 36l-8 42 28-34zM170 52l-4 44 26-34z');
    },
    // il segno che nessuno ha tracciato: sospeso sopra il cerchio, con le ombre che salgono
    magia: (k) => {
      const a = R(-14 + k.r() * 28), e = (rx, ry) => giro(k, 100, 156, rx, rx, 7, .2, ry).replace(/L/g, ' L');
      return F('tn') + p('ts', 'M-30 150L230 128V230H-30z') + p('tk', e(84, 32) + e(64, 21), ' fill-rule="evenodd"') + p(' ', e(54, 16), ' fill="' + k.punti2 + '"') +
        p('tl', 'M26 156L18 108 36 126 30 76 48 122 44 156zM160 150l6-40 8 22 10-50 4 68z') + p('tk', 'M92 150L84 128 100 136 108 112 116 150z') +
        g('rotate(' + a + ' 100 70)', p('tc', 'M100-8L172 116 28 116zM100 30L140 98 60 98z', ' fill-rule="evenodd"') + p('tn', 'M22 34L182 78 178 100 18 56z') + p('tc', 'M28 40L176 82 174 94 26 52z') +
          p('tk', 'M74 76L100 56 126 76 100 92z') + p('tn', 'M96 60h8v28h-8z'));
    },
    // l'ingranaggio che morde il bordo e il cavo che frusta; oppure le paratie che si chiudono a denti
    tech: (k) => {
      if (k.r() < .5) {
        const rot = k.r();
        return F('tk') + raggi('ts', 124, 150, 8, rot, .09) + p('tn', ingr(124, 150, 62, 88, 8, rot)) + p('tk', giro(k, 124, 150, 38, 38, 5, rot)) + p('tn', giro(k, 124, 150, 18, 18, 4, .4)) +
          
          p('tc tbb', 'M236-22L120 14 150 44 60 70 68 90 184 56 154 26 236 0z') + p('tc tb', giro(k, 54, 82, 34, 10, 6, .5));
      }
      const fig = 'M93 134l9-2 4 9-7 6-8-5zM88 150l20-2 6 14-6 6 8 34-9 2-7-24-6 26-9-2 6-36-6-6z';
      return F('tc') + raggi('tk', 100, 110, 10, k.r(), .1) + p('tn', fig) +
        p('tn', 'M-30-30H62L84 18 58 50 88 92 60 132 86 172 62 236H-30zM236-30H118L138 22 110 52 140 94 114 132 142 174 116 236H236z') +
        p('tk', 'M-30 36L22-16h24L-30 60zM-30 132L40 62l8 16-78 78zM-30 214l64-64 10 14-74 74zM236 20l-70 70 10 14 60-60zM236 110l-74 74 10 14 64-64zM176-30l-22 22 8 16 38-38z') +
        p('ts', 'M62-30L84 18 58 50 88 92 60 132 86 172 62 236H50L72 172 46 132 74 92 44 50 70 18 50-30z');
    },
    // qui il rosso: la mannaia di traverso e lo schizzo che riempie il foglio
    sangue: (k) => {
      const a = R(-38 + k.r() * 12);
      return F('tn') + raggi('ts', 96, 120, 7, k.r(), .07) + p('tr', giro(k, 96, 124, 100, 40, 9, k.r() * 2)) + p('tr', 'M30 150l10 76 10-74zM150 160l8 66 10-68zM100 176l4 54 8-54z') +
        g('rotate(' + a + ' 100 100) translate(4 22) scale(.8)', p('tc tbb', 'M26 50L150 42 160 124 52 132 22 96z') + p('tl', 'M52 132L160 124 158 108 40 116z') + p('tn', 'M130 54h13v13h-13z') + p('tk tbb', 'M152 58L222 48 226 76 156 88z') +
          p('tr', 'M22 96L52 132 104 128 86 104 62 112 50 84z'));
    },
    // i fari che si incrociano su chi è rimasto in scena; oppure la telecamera in faccia
    spettacolo: (k) => {
      if (k.r() < .5) {
        const x = R(92 + k.r() * 16);
        return F('tn') + p('tk', 'M-30 172L230 156V230H-30z') + p('tl', 'M186-16L218-6 ' + (x + 50) + ' 190 ' + (x - 40) + ' 180z') + p('tc', 'M8-8L44-18 ' + (x + 44) + ' 184 ' + (x - 46) + ' 194z') +
          p(' ', 'M186-16L218-6 ' + (x + 50) + ' 190 ' + (x + 20) + ' 150z', ' fill="' + k.punti + '"') +
          p('tk tbb', 'M-10-26L56-34 50 8 6 16zM170-30L232-20 222 20 178 10z') +
          g('translate(' + x + ' 150)', p('tn', 'M-5-34l10-2 4 10-8 6-8-6zM-10-18l20-2 22-26 8 6-22 32 2 22 8 34-10 2-10-28-8 30-10-2 8-38-2-14-26-20 6-8z'));
      }
      const a = R(-18 + k.r() * 12);
      return F('tk') + raggi('ts', 96, 112, 9, k.r(), .1) + g('rotate(' + a + ' 100 100) translate(16 34) scale(.8)', p('tn', giro(k, 66, 14, 40, 40, 5, .2) + giro(k, 146, 4, 48, 48, 5, .5) + 'M34 34L184 26 192 176 42 184zM96 180l-40 60h30l34-58zM130 178l30 62h28l-32-64zM184 60l50-24 6 70-52-16z') +
        p('tk', giro(k, 66, 14, 14, 14, 4, .2) + giro(k, 146, 4, 18, 18, 4, .5)) + p('tc tb', giro(k, 100, 114, 58, 58, 6, .3)) + p('tn', giro(k, 100, 114, 44, 44, 6, .6)) + p('tk', giro(k, 100, 114, 30, 30, 5, .2)) + p('tn', giro(k, 100, 114, 14, 14, 4, .2)) +
        p('tc', 'M74 96l16-14 4 10-12 14z'));
    },
    // il timbro che cala di traverso sul modulo; oppure la pila di pratiche che crolla addosso
    burocrazia: (k) => {
      if (k.r() < .5) {
        const a = R(22 + k.r() * 14);
        return F('tk') + raggi('ts', 110, 130, 8, k.r(), .08) + p('tc tbb', 'M4 138L166 112 196 236H26z') + p('tn', 'M34 160l60-10 2 9-60 10zM38 180l44-8 2 9-44 8z') + p('tk', 'M60 200l92-16 8 36-92 16zM70 208l5 20 74-13-5-20z', ' fill-rule="evenodd"') +
          g('rotate(' + a + ' 100 90) translate(14 34) scale(.86)', p('tn', 'M70-34L82-52h40l12 18-8 22 4 54H76l4-54zM58 30h92l14 38H44z') + p('ts tb', 'M38 68h132v18H38z') + p('tc', 'M92-40h10l2 60H90z')) +
          p('tc', 'M10 96l30 14-34 4zM200 96l-26 16 32 4z');
      }
      let s = ''; const c = ['tc', 'tc', 'tn', 'tc', 'tk'];
      for (let i = 0; i < 10; i++) s += g('translate(' + R(36 + i * i * .55 + (k.r() - .5) * 22) + ' ' + (180 - i * 16) + ') rotate(' + R(i * 2.4 + (k.r() - .5) * 9) + ')', p(c[i % 5] + ' tb', i % 5 === 2 ? 'M-4-4h88v18h-88z' : 'M0 0h80l4 12H-2z'));
      return F('tl') + p('tn', 'M-30-30H124L-30 130z') + p('tn', 'M-30 198L230 184V236H-30z') + s +
        g('translate(118 -4) rotate(28)', p('tc tb', 'M0 0h40v50H0z') + p('tn', 'M7 9h26v6H7zM7 22h26v6H7z')) + g('translate(142 70) rotate(-16)', p('tc tb', 'M0 0h32v42H0z') + p('tk', 'M6 22h20v12H6z')) +
        p('tn', 'M146 146l9-2 4 9-7 6-8-5zM140 160l20-2 12-24 8 4-12 32 4 26-9 2-7-20-6 22-9-2 6-30z');
    },
    // il bicchiere che vola di traverso, il brindisi rovesciato, i coriandoli su tutto
    festa: (k) => {
      const a = R(-28 + k.r() * 14); let s = ''; const c = ['tc', 'tl', 'tc', 'tk'];
      for (let i = 0; i < 16; i++) { const y = R(k.r() * 200), x = R(k.r() * 200); s += g('translate(' + x + ' ' + y + ') rotate(' + R(k.r() * 90) + ')', p(c[i % 4] === 'tk' && y < 110 ? 'tn' : c[i % 4], 'M0 0h12l3 8H-2z')); }
      return F('tk') + p('tn', 'M-30 126L236 56V236H-30z') + raggi('ts', 100, 236, 6, -1.4, .09) + s + p('tc', 'M8 20l16 10-10 14 16 10-10 14 6 4 14-18-16-10 10-14-18-12zM170 150l14 12-12 12 14 12-6 6-20-18 12-12-12-8z') +
        g('rotate(' + a + ' 100 100)', p('tc tbb', 'M30 34H170L108 118V170l34 16v10H58v-10l34-16V118z') + p('tl', 'M58 54H142L100 108z') + p('tn', 'M128 14l9-2-34 86-8-4z') + p('tk tb', 'M118 20l16-6 6 14-16 6z') +
          p('tc', 'M170 34l34-30 6 20zM176 56l40-4-8 16zM160 14l10-34 10 30z'));
    },
    // dal basso: la cassa appesa che cede, una fune già saltata, il fondo che si apre
    cassa: (k) => {
      const a = R(8 + k.r() * 14);
      return F('tn') + raggi('ts', 104, -60, 9, .17, .08) + p('tc', 'M92-30h10L86 62 76 58zM146-30h10l-4 44-12 12 2-22z') +
        g('rotate(' + a + ' 100 90) translate(18 22) scale(.82)', p('tc', 'M150 46L132 6l10-4 20 40z') + p('tl tb', 'M38 52l30-20h108l-30 20z') + p('tk tb', 'M146 52l30-20v92l-30 24z') + p('tc tbb', 'M38 52h108v96H38z') +
          p('tn', 'M38 52h108v14H38zM38 134h108v14H38zM38 52h12v96H38zM134 52h12v96h-12zM56 66h10l66 68h-10zM122 66h10l-66 68H56z') + p('tn', 'M70 148h44l-8 14H78z')) +
        p('tc tb', 'M96 160l30 6 12 40-14 4z') + p('tk tb', 'M56 172l22-6 6 22-22 6zM146 180l16 8-8 18-16-8z') + p('tc', 'M82 200l10 22-16-4zM120 216l14 16-18 2z');
    },
  });
})(window.LOS_TAVOLE);
