/* Le tavole dei cieli: le 13 famiglie del tempo (Clima, in piedi) e dei disastri (quasi quadrate), a inchiostro pieno. Si registrano in 35-tavole.js */
(function (T) {
  'use strict'; if (!T) return;
  const R = Math.round, C = Math.cos, S = Math.sin;
  const p = (c, d, x) => '<path class="' + c + '" d="' + d + '"' + (x || '') + '/>';
  const ret = (u, d) => '<path fill="' + u + '" d="' + d + '"/>';
  const F = (c) => p(c, 'M0 0h200v200H0z');
  // un tondo tagliato a mano: n lati, mai uguali
  const tondo = (x, y, r, k, n, j) => { let d = ''; n = n || 12; j = j == null ? 0.1 : j; const a0 = k.r() * 6; for (let i = 0; i < n; i++) { const a = a0 + i * 6.283 / n, q = r * (1 - j / 2 + k.r() * j); d += (i ? 'L' : 'M') + R(x + C(a) * q) + ' ' + R(y + S(a) * q); } return d + 'z'; };
  // una stella a punte: raggi lunghi e corti alternati, storti
  const stella = (x, y, lunghi, corti, n, k, a0) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = (a0 || 0) + i * 3.1416 / n, q = (i % 2 ? corti : lunghi) * (0.8 + k.r() * 0.4); d += (i ? 'L' : 'M') + R(x + C(a) * q) + ' ' + R(y + S(a) * q); } return d + 'z'; };
  // i raggi da manifesto: spicchi pieni che arrivano ai bordi
  const raggi = (x, y, n, k, a0) => { let d = ''; for (let i = 0; i < n; i++) { const a = (a0 || 0) + i * 6.283 / n + k.r() * 0.12, w = 3.1416 / n * (0.7 + k.r() * 0.5); d += 'M' + x + ' ' + y + 'L' + R(x + C(a) * 320) + ' ' + R(y + S(a) * 320) + ' ' + R(x + C(a + w) * 320) + ' ' + R(y + S(a + w) * 320) + 'z'; } return d; };
  // lo spicchio d'ombra dentro un tondo
  const spicchio = (x, y, r, a, g) => { const x0 = R(x + C(a) * r), y0 = R(y + S(a) * r), x1 = R(x + C(a + 2.6) * r), y1 = R(y + S(a + 2.6) * r); return 'M' + x0 + ' ' + y0 + 'A' + r + ' ' + r + ' 0 0 1 ' + x1 + ' ' + y1 + 'A' + R(r * g) + ' ' + R(r * g) + ' 0 0 0 ' + x0 + ' ' + y0 + 'z'; };
  const rombi = (k, n, x0, y0, w, h, s) => { let d = ''; for (let i = 0; i < n; i++) { const x = R(x0 + k.r() * w), y = R(y0 + k.r() * h), q = R(s * (0.6 + k.r())); d += 'M' + x + ' ' + (y - q) + 'l' + R(q * 0.6) + ' ' + q + '-' + R(q * 0.6) + ' ' + q + '-' + R(q * 0.6) + '-' + q + 'z'; } return d; };
  const occhi = (x, y, s) => 'M' + R(x - 8 * s) + ' ' + y + 'L' + R(x - 46 * s) + ' ' + R(y - 19 * s) + ' ' + R(x - 33 * s) + ' ' + R(y + 7 * s) + 'zM' + R(x + 8 * s) + ' ' + y + 'L' + R(x + 46 * s) + ' ' + R(y - 19 * s) + ' ' + R(x + 33 * s) + ' ' + R(y + 7 * s) + 'z';
  const g = (x, y, a, s, f) => '<g transform="translate(' + R(x) + ' ' + R(y) + ') rotate(' + R(a) + ') scale(' + s.toFixed(2) + ')">' + f + '</g>';
  const ha = (k, re) => re.test(k.n || '');

  T.cieli({
    // il sole enorme sopra l'erba nera, visto da sdraiati
    sole: (k) => {
      const d = k.tipo === 'disastri', x = 104 + R(k.r() * 12), y = 74;
      return F(d ? 'tk' : 'tl') + p(d ? 'tn' : 'tk', raggi(x, y, 12, k, k.r())) + p('tc tbb', tondo(x, y, 52, k, 13, 0.08)) + p(d ? 'tr' : 'tk', spicchio(x, y, 46, 1.5, 1.3))
        + p('tn', 'M-10 204V158L14 104 26 150 44 84 56 146 70 118 82 160 98 96 108 152 124 122 132 158 150 78 160 150 176 110 186 152 210 120V204z')
        + p('tc', 'M44 84L56 146 50 150zM150 78L160 150 153 152zM98 96L108 152 102 156z');
    },
    // la luna vicinissima, tagliata da una nube nera
    luna: (k) => {
      const x = 96 + R(k.r() * 10), y = 84, senza = ha(k, /senza/);
      return F('tn') + p('ts', tondo(x, y, 78, k, 9, 0.2)) + p('tc', rombi(k, 5, 30, 6, 140, 40, 5))
        + (senza ? p('tn', tondo(x, y, 58, k, 13, 0.06)) + p('tk', spicchio(x, y, 58, 3.4, 1.25))
          : p('tc', tondo(x, y, 58, k, 13, 0.06)) + p('tk', spicchio(x, y, 58, 5.6, 1.45)) + p('tl', tondo(x - 22, y - 16, 13, k, 7, 0.3) + tondo(x + 4, y + 22, 8, k, 6, 0.3) + tondo(x - 30, y + 18, 6, k, 5, 0.3)))
        + p('tk', 'M-10 142L36 120 62 132 104 106 140 120 210 90V118L140 138 104 126 62 150 36 140-10 164z')
        + p('tn', 'M-10 150L36 128 62 140 104 114 140 128 210 98V204H-10z') + ret(k.punti2, 'M-10 176L60 160 130 150 210 128V150L130 168 60 180-10 196z');
    },
    // occhi nel buio; con l'eclissi, il disco nero e la sua corona
    buio: (k) => {
      if (ha(k, /eclissi|sole nero/)) {
        const x = 100, y = 82;
        return F('ts') + p('tk', raggi(x, y, 9, k, k.r())) + p('tc', stella(x, y, 86, 50, 11, k, k.r())) + p('tn', tondo(x, y, 46, k, 14, 0.05)) + p('tk', spicchio(x, y, 46, 3.6, 1.12))
          + p('tn', 'M-10 204V170L24 150 40 164 66 140 84 160 110 148 128 166 156 138 170 160 210 146V204z') + ret(k.punti, 'M-10 150L66 122 156 118 210 128V150L156 138 66 140-10 170z');
      }
      const rossa = ha(k, /ross/);
      return F(rossa ? 'tr' : 'ts') + ret(k.punti, 'M-10 0H210V40L-10 76z') + p('tn', 'M-10 204V70L12 30 24 62 44 8 58 58 76 26 88 66 108 0 124 60 142 22 154 64 176 12 190 58 210 30V204z')
        + p('tc', occhi(100, 132, 1.2)) + p('tn', 'M64 112l7 14-7 12-7-12zM136 112l7 14-7 12-7-12z')
        + p('tk', occhi(64, 92, 0.42) + occhi(144, 88, 0.36) + occhi(66, 180, 0.5)) + p('tc', occhi(140, 176, 0.34));
    },
    // un bagliore che chiama: quattro punte nel nero
    luce: (k) => {
      const x = 98 + R(k.r() * 8), y = 92 + R(k.r() * 10), a = k.r() * 0.5 + 0.2;
      return F('tn') + p('ts', raggi(x, y, 8, k, a)) + p('tk', stella(x, y, 64, 30, 8, k, a + 0.4)) + p('tc tb', stella(x, y, 92, 16, 4, k, a))
        + p('tn', stella(x, y, 20, 7, 4, k, a)) + p('tc', rombi(k, 5, 30, 10, 140, 180, 7)) + p('tk', rombi(k, 4, 30, 10, 140, 180, 6));
    },
    // rovescio in diagonale e la corona dello schizzo; se piovono casse o monete, quelle
    pioggia: (k) => {
      let d = '', e = '', cose = '';
      for (let i = 0; i < 11; i++) { const x = R(24 + i * 16 + k.r() * 10), y = R(40 + k.r() * 90), l = R(30 + k.r() * 26), s = 'M' + x + ' ' + y + 'l' + (-R(l * 0.36)) + ' ' + l + 'h10l' + R(l * 0.36) + '-' + l + 'z'; if (i % 3 === 1) e += s; else d += s; }
      if (ha(k, /cass/)) cose = [[62, 70, -14, 0.8], [132, 104, 18, 1.2], [84, 138, 8, 0.6]].map((c) => g(c[0], c[1], c[2], c[3], p('tc tb', 'M-18-18h36v36h-36z') + p('tn', 'M-18-18l36 36h-8l-28-28zM-18-4h36v8h-36z'))).join('');
      else if (ha(k, /monet/)) cose = [[62, 72, -30, 0.8], [130, 104, 24, 1.2], [86, 138, -12, 0.6]].map((c) => '<g transform="translate(' + c[0] + ' ' + c[1] + ') rotate(' + c[2] + ') scale(' + c[3] + ' ' + (c[3] * 0.5).toFixed(2) + ')">' + p('tn', tondo(0, 14, 24, k, 9, 0.05)) + p('tc tb', tondo(0, 0, 21, k, 9, 0.05)) + p('tk', 'M-10-6L8-10 12 2-8 6z') + '</g>').join('');
      return F('tk') + p('tl', 'M-10 60L210 20V70L-10 120z') + p('tc', d) + p('tn', e) + cose
        + p('tn', 'M-10-4H210V40L182 58 160 42 132 66 104 44 76 68 50 46 22 62-10 50z') + p('ts', 'M132 66L160 42 172 20 140 30zM76 68L104 44 110 18 84 34zM22 62L50 46 52 22 30 34z')
        + p('tn', 'M-10 174L210 158V204H-10z') + p('tc tb', 'M66 180L50 132 80 160 86 116 100 158 118 124 122 162 150 138 134 182z') + p('tc', 'M10 186l40-4-4 8zM150 180l44-6-10 10z');
    },
    // l'albero piegato fino a spezzarsi, le foglie strappate
    vento: (k) => {
      const y = R(k.r() * 14);
      return F('tk') + p('tl', 'M-10 ' + (30 + y) + 'L120 ' + (18 + y) + ' 210 ' + (y - 6) + 'V' + (y + 20) + 'L120 ' + (34 + y) + 'zM-10 120L70 112 210 84V102L70 126z')
        + p('tc', 'M-10 62L96 50 210 26 100 64zM20 150L130 134 210 112 132 146zM-10 96L60 90 30 100z')
        + p('tn', 'M150 204L142 160 126 126 98 104 60 96 22 100 4 92 40 84 12 66 54 72 34 44 78 68 76 40 104 72 122 60 120 88 146 112 162 150 172 204z')
        + p('tn', 'M-10 204V186L210 172V204z') + p('tc', 'M98 104L126 126 142 160 136 162 120 132 96 112z')
        + p('tn', rombi(k, 5, 20, 110, 80, 50, 7)) + p('tc', rombi(k, 3, 30, 20, 60, 30, 6));
    },
    // tronchi neri che affogano in tre banchi di nebbia
    nebbia: (k) => {
      const y = R(k.r() * 10), banco = (b, h, v) => { const X = (x) => (v ? 200 - x : x); return 'M' + X(-10) + ' ' + b + 'L' + X(60) + ' ' + (b - 8) + ' ' + X(130) + ' ' + (b + 2) + ' ' + X(190) + ' ' + (b + 12) + ' ' + X(126) + ' ' + (b + h) + ' ' + X(56) + ' ' + (b + h + 6) + ' ' + X(-10) + ' ' + (b + h) + 'z'; };
      return F('tk') + p('tn', 'M40-4h30l-6 90 10 118H34l8-110zM92-4h44l-8 70 14 138H88l10-120zM150-4h18l-2 208h-22z') + p('tn', 'M68 40L96 14v14L68 58zM134 70l20-22v12l-18 26zM40 110L14 84v14l26 28z')
        + p('tl', banco(40 + y, 26, 1)) + p('tc', banco(88 + y, 30)) + ret(k.punti, banco(120 + y, 14)) + p('tl', banco(134 + y, 20, 1)) + p('tc', 'M-10 ' + (176 + y) + 'L50 166 110 174 210 160V204H-10z') + p('tl', 'M-10 190L80 182 210 188V204H-10z');
    },
    // sotto i ghiaccioli, guardando in su; con la grandine cadono i pezzi
    gelo: (k) => {
      const m = 96 + R(k.r() * 12);
      return F('ts') + p('tk', 'M-10 204L60 110 100 150 150 96 210 160V204z') + p('tc', rombi(k, 6, 34, 90, 130, 100, 6))
        + (ha(k, /grandin/) ? p('tc tb', tondo(62, 148, 19, k, 5, 0.3) + tondo(140, 124, 25, k, 6, 0.3) + tondo(112, 180, 14, k, 5, 0.3)) + p('tl', 'M134 112l14 4-10 18zM58 138l10 4-8 12z') : '')
        + p('tc tb', 'M30 20L62 22 50 104zM' + (m - 26) + ' 22L' + (m + 26) + ' 20 ' + (m + 6) + ' 178zM140 22L170 20 152 122zM60 22l20 0-8 50zM122 22h20l-8 62z')
        + p('tl', 'M' + (m + 4) + ' 24L' + (m + 26) + ' 20 ' + (m + 6) + ' 178zM158 24L170 20 152 122zM54 24L62 22 50 104z')
        + p('tn', 'M-10-4H210V30L176 24 150 34 118 22 84 32 50 24 20 34-10 26z');
    },
    // la terra spaccata vista dall'alto e la borraccia vuota
    caldo: (k) => {
      const a = -24 + R(k.r() * 14);
      return F('tk') + p('tl', 'M52 66L84 44 136 76 150 134 96 156 44 126z') + p('tn tbb', 'M-10 36L52 66 84 44 136 76 210 54M52 66L44 126 96 156 84 210M136 76L150 134 210 146M96 156L150 134M44 126L-10 150M84 44L92-10', ' fill="none"')
        + p('tn', 'M70 150L170 96 196 120 110 176z')
        + g(104, 104, a, 1, p('tc tbb', 'M-34-30L30-36 40 34 28 54-30 56-42 36z') + p('tn', 'M-14-64h26l4 28h-34z') + p('tk', 'M-22-12L20-16 22-4-20 0z') + p('tn', 'M18-30l12-6 10 70-12 20z'))
        + p('tc tb', 'M52 30l12 22-12 10-12-10z');
    },
    // la saetta di carta che spacca il nero e tocca terra
    fulmine: (k) => {
      const x = R(k.r() * 14) - 6;
      return F('tn') + p('ts', raggi(74 + x, 196, 9, k, 3.3)) + p('tk tb', 'M-10-6H210V52L180 70 152 52 122 76 90 56 60 78 30 58-10 72z') + p('ts', 'M122 76L152 52 160 22 128 36zM60 78L90 56 96 26 66 40zM180 70L210 52V20l-26 14z')
        + p('tk', 'M160 70L140 116 156 112 142 160 178 104 162 108 174 70z')
        + p('tc tbb', 'M' + (112 + x) + ' 34L' + (52 + x) + ' 122 ' + (92 + x) + ' 116 ' + (62 + x) + ' 204 ' + (146 + x) + ' 92 ' + (106 + x) + ' 98 ' + (140 + x) + ' 32z')
        + p('tc', stella(70 + x, 200, 40, 12, 7, k, 0.3));
    },
    // il muro di sabbia che arriva sulla tenda; con frane e crolli, i massi che rotolano
    sabbia: (k) => {
      if (ha(k, /fran|croll|mass|smott/)) {
        return F('tl') + p('tc', 'M210 0L60 204H20L190 0z') + p('tn', 'M210-4V204H96L130 150 122 110 160 70 156 30 190-4z') + p('tk', 'M156 30L190-4h20v40z')
          + g(74, 132, k.r() * 40, 1, p('tk tbb', 'M-40-10L-14-40 26-34 42 0 24 36-22 38z') + p('ts', 'M26-34L42 0 24 36 4 6z')) + g(118, 60, k.r() * 60, 0.6, p('tk tbb', 'M-40-10L-14-40 26-34 42 0 24 36-22 38z') + p('ts', 'M26-34L42 0 24 36 4 6z'))
          + g(52, 60, 20, 0.3, p('tn', 'M-40-10L-14-40 26-34 42 0 24 36-22 38z')) + p('tc tb', 'M30 204L22 172 44 184 50 158 66 182 88 170 84 204z') + p('tn', rombi(k, 4, 40, 20, 60, 70, 5));
      }
      const y = R(k.r() * 12);
      return F('tl') + p('tc tb', tondo(66, 40 + y, 21, k, 9, 0.1)) + p('tk tbb', 'M-14 210V140L20 132 30 104 58 108 66 76 96 84 104 46 134 56 146 18 176 30 190-14H214V210z')
        + p('tc', 'M30 104L58 108 44 116zM66 76L96 84 80 94zM104 46L134 56 118 66zM146 18L176 30 160 40z') + p('ts', 'M20 132L50 140 90 124 128 100 170 76 214 70V112L150 122 90 158 20 166-14 160V140z')
        + ret(k.punti, 'M134 150L214 122V192L134 186z') + p('tn', 'M-14 210V186L60 180 214 190V210z') + p('tn', 'M62 192L96 132 134 192z') + p('tc', 'M96 132l12 60H88z') + p('tn', 'M94 134v-26l20 10-16 6z');
    },
    // punte che piovono addosso: aghi, frecce, stelle
    cielo: (k) => {
      const st = ha(k, /stell|meteor|comet/), ag = ha(k, /agh|spin/), a = 24 + R(k.r() * 10);
      const testa = st ? p('tc tb', 'M0 34L-10 8-34 0-10-8 0-34 10-8 34 0 10 8z') : ag ? p('tc tb', 'M0 40L-7-60 7-60z') : p('tc tb', 'M0 36L-20-22 0-10 20-22z');
      const dardo = p('tl', 'M-9-230L9-230 5-20-5-20z') + (st ? '' : p('tn', 'M-4-120h8v104h-8zM-4-120l-14-16v-22l18 16 18-16v22l-14 16z')) + testa;
      return F('tk') + p('ts', 'M210-10V90L120-10z') + g(60, 78, a, 0.7, dardo) + g(150, 92, a, 0.55, dardo) + g(126, 44, a, 0.4, dardo)
        + p('tn', 'M-10 204V170L40 160 70 172 120 156 160 170 210 158V204z') + p('tc', stella(88, 172, 30, 9, 6, k, 0.4)) + g(100, 142, a, 1.25, dardo);
    },
    // la cresta che si chiude sulla casa
    acqua: (k) => {
      const y = R(k.r() * 10);
      return F('tl') + p('tc', 'M130 110L210 90V130L140 140z')
        + p('tk tbb', 'M-14 210V' + (120 + y) + 'L26 84 66 50 112 30 156 36 188 64 168 62 146 70 130 92 126 122 136 150 160 174 214 184V210z')
        + p('tn', 'M130 92L146 70 168 62 188 64 190 92 172 82 152 90 142 112 146 140 126 122z')
        + p('ts', 'M-14 ' + (150 + y) + 'L40 116 92 96 60 136 20 170-14 190zM70 150L112 112 108 150 130 180 90 190z')
        + p('tn', 'M138 176V146l14-18 14 18v34z') + p('tc', 'M148 150h8v10h-8z')
        + p('tc tb', 'M26 84L66 50 112 30 156 36 188 64 198 100 182 82 178 110 164 72 150 92 146 60 126 74 118 50 98 70 86 58 66 88 54 80 40 104z')
        + p('tn', 'M-14 210V186L40 176 90 190 150 180 214 192V210z') + p('tc', 'M40 176l50 14-30 2zM150 180l40 6-30 4z');
    },
  });
})(window.LOS_TAVOLE);
