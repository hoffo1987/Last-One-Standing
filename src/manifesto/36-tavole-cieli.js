/* Le tavole dei cieli: sole, luna, buio, luce, pioggia, vento, nebbia, gelo, caldo, fulmine, sabbia, cielo, acqua. Si registrano in 35-tavole.js.
   Ogni tavola si stampa in tre lastre, come il nome nei viaggi tra le sezioni: prima la carta, poi la tinta scivolata di 7 e 6 unità in basso a destra, sopra il
   nero a registro. Il filo di carta che resta scoperto in alto a sinistra è la luce: una sola, dura, sempre da lì.
   Il soggetto è un dettaglio enorme colto in un attimo e tagliato dal bordo; il resto del foglio è nero.
     sole     sdraiati a terra, la mano davanti agli occhi (o le bacche)
     gelo     da sotto il ghiaccio, la suola e il primo cristallo di crepa (o il chicco che sfonda il vetro)
     luna     dal fondo della fossa, chi scava è controluce            caldo    il termometro scoppia (o il rubinetto è all'ultima goccia)
     buio     la porta si apre e l'ombra arriva prima di chi la fa     fulmine  la saetta entra nella torre, vista dal marciapiede
              (eclissi, candele, silenzio, blackout: una tavola loro)  sabbia   le impronte sulla duna finiscono lì
     luce     una lama di luce sull'occhio (o le lucciole)              cielo    a cavallo della freccia, il bersaglio è laggiù
     pioggia  a piombo sull'ombrello, dalla nuvola                     acqua    sotto la cresta che si chiude
     vento    il cappello è già andato
     nebbia   qualcuno con la lanterna, a tre passi */
(function (T) {
  'use strict'; if (!T) return;
  const R = Math.round, C = Math.cos, S = Math.sin, PI = Math.PI, VIA = 'translate(7 6)', FOGLIO = 'M-20-20h240v240h-240z';
  const p = (c, d, x) => '<path class="' + c + '" d="' + d + '"' + (x || '') + '/>';
  const tr = (t) => (t ? ' transform="' + t + '"' : '');
  const F = (c) => p(c, FOGLIO);
  const ret = (u, d) => '<path fill="' + u + '" d="' + d + '"/>';
  const tinta = (d, c, t) => p(c || 'tk', d, tr(VIA + (t ? ' ' + t : '')));                       // la lastra scivolata
  const buco = (d) => p('tn', FOGLIO + d, ' fill-rule="evenodd"');                                 // il nero dappertutto, tranne lì
  const filo = (d, g, t) => p(g ? 'tbb' : 'tb', d, ' fill="none"' + tr(t));
  const lastre = (d, c, g, t) => p('tc', d, tr(t)) + tinta(d, c, t) + filo(d, g, t);               // un pezzo in tre lastre
  const G = (x, y, a, s, f) => '<g transform="translate(' + R(x) + ' ' + R(y) + ') rotate(' + R(a) + ') scale(' + s + ')">' + f + '</g>';
  // un tondo tagliato a mano
  const tondo = (x, y, r, n, a0, sy) => { let d = ''; n = n || 14; for (let i = 0; i < n; i++) { const a = (a0 || 0) + i * 2 * PI / n, q = r * (1 - ((i * 7) % 5) * 0.012); d += (i ? 'L' : 'M') + R(x + C(a) * q) + ' ' + R(y + S(a) * q * (sy || 1)); } return d + 'z'; };
  // lame che partono da un punto: [angolo, mezza apertura] in gradi, da r0 a r1
  const lame = (x, y, l, r0, r1) => l.map(([a, w]) => { const q = PI / 180, u = (a - w) * q, v = (a + w) * q, m = a * q; return 'M' + R(x + C(m) * r0) + ' ' + R(y + S(m) * r0) + 'L' + R(x + C(u) * r1) + ' ' + R(y + S(u) * r1) + ' ' + R(x + C(v) * r1) + ' ' + R(y + S(v) * r1) + 'z'; }).join('');
  const schizzo = (x, y, r, n, a0, q) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = (a0 || 0) + i * PI / n, l = i % 2 ? r * (q || 0.3) : r * (0.72 + ((i * 5) % 7) * 0.06); d += (i ? 'L' : 'M') + R(x + C(a) * l) + ' ' + R(y + S(a) * l); } return d + 'z'; };
  const luce = (d, t, q) => p('tc', d, tr('translate(' + (q || '-6 -5') + ')' + (t ? ' ' + t : ''))) + p('tn', d, tr(t));   // una massa nera col suo filo di luce
  const ha = (k, re) => re.test(k.n || '');
  // chi scappa, alto una sessantina; i piedi stanno sullo zero
  const CORRE = 'M4-65L13-64 17-55 12-47 18-37 22-31 31-33 33-26 20-23 13-29 9-19 20-9 15 7 7 5 11-6-2-14-9-1-27 1-28-7-14-9-9-21-5-33-13-25-20-31-8-45 3-49 0-56z';

  T.cieli({
    sole: (k) => {
      if (ha(k, /bacch/)) {
        const b = [[134, 88, 40], [64, 112, 44], [114, 168, 40]];
        return F('tk') + p('tc', lame(44, 30, [[20, 8], [58, 7], [96, 9], [140, 8], [186, 9], [230, 8], [280, 8], [330, 8]], 0, 300)) + p('tc', tondo(38, 26, 40)) + filo(tondo(44, 32, 40), 1) + luce('M220-20V36L176 30 150 20 128 34 96 30 70 44 78 20 104 4 130-20z') + p('ts', 'M200-10L128 12 90 32 132 20 200 6z') + p('tn', 'M150 16L160 20 144 62 134 60zM112 24L120 28 78 80 70 76zM128 26L136 26 124 140 114 138z')
          + b.map(([x, y, r]) => lastre(tondo(x, y, r, 11, 0.2), 'ts', 1) + p('tn', 'M' + (x + r - 4) + ' ' + (y - 14) + 'Q' + (x + r) + ' ' + (y + r) + ' ' + (x - 18) + ' ' + (y + r - 4) + 'Q' + (x + 16) + ' ' + (y + 14) + ' ' + (x + r - 4) + ' ' + (y - 14) + 'z') + p('tc', schizzo(x - 4, y - r + 18, 11, 5, 0.3, 0.45) + 'M' + (x - r + 9) + ' ' + (y + 6) + 'l4-14 8-8-4 14z')).join('');
      }
      const x = 84, y = 66, a = R(k.r() * 14), mano = 'M100 214L92 180 74 158 44 146 20 122 28 111 54 122 82 132 70 98 54 62 62 51 74 57 98 108 98 72 94 28 105 17 116 26 120 106 132 72 144 36 156 32 163 44 146 114 168 84 181 78 187 89 166 134 160 168 148 188 152 214z';
      return F('tk') + p('tc', lame(x, y, [8, 47, 92, 131, 172, 214, 251, 287, 327].map((g, i) => [g + a, 5 + (i % 3) * 3]), 40, 300)) + p('tc', tondo(x - 7, y - 6, 50)) + filo(tondo(x, y, 50), 1)
        + p('tc', mano, tr('translate(-7 -6)')) + p('tn', mano) + p('tn', 'M148 188L210 150V214H150z');
    },
    luna: (k) => {
      const nera = ha(k, /senza|nuova/), x = 92, y = 74, L = tondo(x, y, 52, 22, 0.2);
      const crateri = tondo(82, 42, 13, 9, 0, 0.8) + tondo(106, 34, 5, 7) + tondo(60, 60, 5, 7) + tondo(66, 98, 8, 8, 0.3) + tondo(90, 110, 12, 9, 0.3, 0.7);
      const chi = 'M116 170L120 130 112 98 118 74 130 64 126 50 130 36 142 28 156 34 160 48 154 62 168 74 174 104 166 132 172 172 152 172 146 138 136 172z';
      return F('tk') + p('tc', L) + (nera ? p('ts', tondo(x + 9, y + 8, 50, 22, 0.2)) : p('ts', crateri, tr('translate(-3 -3)')) + p('tk', crateri)) + buco('M20 26L64 4 126 12 180 2 194 60 184 116 192 156 134 166 84 152 26 164 10 104z')
        + p('tc', chi, tr('translate(-6 -5)')) + p('tc', 'M50 72L146 98 144 104 48 78z') + p('tn', chi) + p('tn', 'M46 78L148 106 146 114 44 86zM120 76L134 92 106 106 90 102 88 94 106 94z') + lastre('M52 70L46 92 24 96 8 84 14 64 34 60z', 'ts')
        + lastre('M50 140L72 134 80 152 66 164 50 158z', 'tk') + lastre('M92 178L122 170 136 192 112 214 88 206z', 'tk', 1) + p('tc', 'M36 116l8-4 4 9-9 3zM84 168l6-4 4 7-7 3z');
    },
    buio: (k) => {
      if (ha(k, /black-?out|radar/)) {
        const b = 'M68-20H124V14C126 36 170 50 172 102 172 144 140 176 98 176 56 176 22 144 22 102 24 50 66 36 68 14z', x = R(k.r() * 6);
        return F('tn') + p('ts', lame(96, 100, [[20, 7], [58, 6], [122, 6], [160, 7], [200, 6], [-20, 6]], 60, 260)) + p('tc', b, tr('translate(-6 -5)')) + p('tk', b, tr('translate(5 5)')) + p('tn', 'M68 20H124C130 44 160 56 164 102 162 140 134 168 98 168 74 168 52 154 42 136 78 146 128 128 126 82 124 56 70 58 68 20z') + p('tn', 'M60-20H132V20H60z') + p('tc', 'M60-6H132V-1L60 5zM60 8H132V13L60 19z')
          + p('tn', 'M74 16L82 16 76 88 66 92zM108 16H116L128 82 118 86z') + p('tn', 'M66 92L58 78 64 74 72 84 78 70 84 72 86 90 80 90z') + p('tc', 'M128 82L122 70 116 74 112 60 106 74 100 72 104 90 112 82 120 92z') + p('tc', schizzo(92 + x / 2, 92, 20, 7, 0.4, 0.3)) + p('tc', 'M32 92L42 68 56 54 48 78 42 102 36 110z') + p('tk', 'M88 112l5-8 4 10-5 6zM104 118l6-6 2 10-6 4z');
      }
      if (ha(k, /eclissi|sole nero/)) {
        const x = 96, y = 104, c = ha(k, /sangue|ross/) ? 'tr' : 'tk', corona = lame(x, y, [[-128, 9], [-98, 5], [-66, 8], [-34, 5], [-8, 9], [24, 6], [58, 8], [92, 5], [124, 9], [156, 5], [186, 8], [212, 5]], 210, 40);
        return F('tn') + p('ts', tondo(x, y, 88, 18)) + p('tc', corona) + p(c, corona, tr(VIA)) + p('tc', tondo(x - 7, y - 6, 66, 22)) + p(c, tondo(x + 5, y + 5, 66, 22)) + p('tn', tondo(x, y, 60, 22)) + p('tc', schizzo(54, 60, 32, 4, 0.5, 0.18));
      }
      if (ha(k, /candel|cero/)) {
        const f = 'M96 96C70 78 78 52 98 34 100 20 96 10 90-4 124 14 140 52 126 78 120 90 110 96 104 98z';
        return F('ts') + p('tk', lame(104, 66, [[-150, 9], [-98, 7], [-52, 9], [-8, 8], [34, 6], [150, 8], [-200, 6]], 30, 260)) + lastre(f, 'tk', 1) + p('tc', 'M100 92C88 78 94 66 102 54 114 66 118 80 108 92z') + p('tn', 'M100 74l7-3 3 28h-9z')
          + lastre('M62 104L96 96 146 106 150 214H58z', 'tl', 1) + p('tn', 'M112 100L146 106 150 214H104L112 150z') + p('tc', 'M70 106L82 104 84 142 78 158 72 140z')
          + p('tn', 'M-20 40L20 34 58 52 76 66 78 78 66 80 44 70 58 84 54 94 34 88 10 78-20 92z') + p('tn', 'M214 30L176 32 150 50 134 62 132 74 146 78 170 66 214 74z') + p('tc', 'M66 62L76 66 78 78 68 78zM144 56L134 62 132 74 142 74z');
      }
      if (ha(k, /silenzi|sussurr|voce|muta/)) {
        return F('tk') + p('tn', 'M-20-20H220V60L176 48 150 62 128 48 104 58 84 44 56 56 30 44-20 62z') + p('tn', 'M150 60L220 40V220H96L126 190 160 150z')
          + lastre('M20 118L58 92 84 88 100 96 118 86 148 92 184 114 150 122 100 126 54 124z', 'ts', 1) + lastre('M20 118L54 124 100 126 150 122 184 114 150 152 108 162 64 154z', 'tl', 1)
          + lastre('M78 214L74 150 78 74 88 58 108 56 120 72 124 150 126 214z', 'tl', 1) + p('tc', 'M86 74L94 66 108 66 113 76 111 94 90 96z') + filo('M86 74L94 66 108 66 113 76 111 94 90 96z') + p('tn', 'M116 96L124 214H100L112 160z') + filo('M80 132L94 136M80 142L92 145');
      }
      const porta = 'M84 14L126 8V112L84 106z', luce = 'M84 106L126 112 204 214H-10z';
      return F('tc') + tinta(luce) + buco(porta + luce) + p('tn', 'M100 30l10-1 4 9-4 9-9 1-5-9zM96 48h18l6 34-4 14-5-1-2-20 2 34h-6l-3-28-3 28h-7l2-34-3 20-5 1-3-14z')
        + p('tn', 'M94 106L114 109 128 140 148 158 164 190 158 192 146 172 152 204 146 206 134 176 134 210 126 210 118 168 122 188 112 200 110 216H64L74 196 62 184 70 164 56 206 48 206 54 174 34 200 28 196 46 168 28 180 24 174 52 152 82 136z')
        + p('tk', 'M126 8L134 14V116L126 112z') + p('tn', 'M126 60l5 1v6l-5-1z');
    },
    luce: (k) => {
      if (ha(k, /lucciol/)) {
        // il barattolo è rimasto aperto, e la prima è già fuori
        const b = 'M52 74L62 60H142L152 74 166 92V220H36V92z', v = [[72, 168, -34, 0.8], [122, 132, 28, 0.86], [104, 26, 14, 1.24]];
        return F('tn') + p('ts', lame(100, 44, [[10, 8], [52, 6], [96, 5], [142, 7], [186, 8], [-40, 7]], 30, 260)) + p('tc', b, tr('translate(-7 -5)')) + p('ts', b) + tinta('M52 104L74 92H128L150 112V220H52z') + filo(b, 1) + p('tn', 'M146 84L166 92V220H142L150 150z') + p('tc', 'M46 104L56 94V176L46 190z')
          + p('tn', 'M56 62H148V74H56z') + p('tc', 'M60 65H110V69H60z')
          + v.map(([x, y, a, s]) => G(x, y, a, s, p('tc', schizzo(0, 20, 42, 9, 0.2, 0.6)) + p('tk', 'M-12 6H12L14 22 0 40-14 22z') + p('tn', 'M-13 16H13V20H-13zM-11 26H11L8 30H-8zM-12 8L-9-10-4-14-8-22-16-28-14-31-5-24H5L14-31 16-28 8-22 4-14 9-10 12 8zM-10-8L-40-26-46-10-34 4-11 4zM10-8L40-26 46-10 34 4 11 4z') + p('tl', 'M-15-5L-37-18-40-10-32-1-14 0zM15-5L37-18 40-10 32-1 14 0z'))).join('');
      }
      const lama = 'M-60 85L260 11V127L-60 197z', o = 'M20 128L58 84 102 66 148 70 186 96 156 120 108 140 58 142z';
      return G(14, 14, 0, 0.86, F('tc') + tinta(lama) + p('tn', 'M-60 85L60 58 130 40 260 32V8L-60 60zM10 96L52 66 104 48 160 50 220 72V58L162 36 100 36 44 56 0 84z') + p('tc', o)
        + tinta(tondo(108, 100, 38, 16)) + filo(tondo(108, 100, 38, 16)) + p('tn', lame(108, 100, [20, 62, 104, 146, 188, 230, 272, 314].map((a) => [a, 5]), 12, 40)) + p('tn', tondo(108, 100, 15, 10)) + p('tn', 'M20 128L58 84 102 66 148 70 186 96 150 88 104 84 60 100z')
        + p('tc', 'M92 58L98 82 118 88 98 94 90 120 84 96 62 92 84 84z') + filo(o) + p('tn', 'M64 142L56 168 78 143zM96 142L96 172 112 140zM128 134L138 162 144 126z') + buco(lama));
    },
    pioggia: (k) => {
      const x = 98, y = 92, P = [], M = []; for (let i = 0; i < 8; i++) { const a = 0.28 + i * PI / 4; P.push([R(x + C(a) * 82), R(y + S(a) * 82)]); M.push([R(x + C(a + PI / 8) * 66), R(y + S(a + PI / 8) * 66)]); }
      const v = (i) => 'M' + x + ' ' + y + 'L' + P[i].join(' ') + 'L' + M[i].join(' ') + ' ' + P[(i + 1) % 8].join(' ') + 'z', tutto = 'M' + P.map((q, i) => q.join(' ') + 'L' + M[i].join(' ')).join('L') + 'z';
      const giu = [14, 41, 66, 98, 121, 152, 178, 203, 229, 262, 291, 318, 344].map((a, i) => [a + R(k.r() * 8), 1.8 + (i % 3) * 0.8]);
      const cosa = ha(k, /cass/) ? lastre('M84 96L150 78 172 140 104 160z', 'tk', 1) + p('tn', 'M84 96L98 92 172 134 160 144zM136 82L150 78 118 156 104 160z')
        : ha(k, /monet/) ? lastre(tondo(128, 126, 44, 16, 0, 0.84), 'tk', 1) + filo(tondo(126, 124, 28, 12, 0.2, 0.84)) + p('tn', 'M122 110L134 108 136 140 124 142z') + lastre(tondo(48, 70, 17, 10, 0, 0.5), 'tk')
          : ha(k, /pesc/) ? lastre('M52 116C76 74 120 78 142 108L180 78 172 152 142 128C118 154 76 152 52 116z', 'tk', 1) + p('tn', 'M72 106l11-6 4 11-10 4zM100 90C112 108 110 128 98 142L90 140C100 124 102 108 92 92z')
            : ha(k, /rottam|carne/) ? lastre('M78 108L104 78 146 84 158 106 178 112 166 146 128 142 112 164 82 146z', 'tk', 1) + p('tn', 'M112 108L132 104 140 122 124 132 110 126zM146 84L158 106 178 112 166 146 150 122z') : '';
      return F('tk') + p('ts', tutto, tr('translate(30 36)')) + p('tc', lame(x, y, giu, 56, 220)) + p('tc', tutto, tr('translate(-7 -6)')) + p('tn', tutto) + tinta(v(4) + v(6)) + tinta(v(1) + v(7), 'ts') + p('tc', v(5)) + filo(v(4) + v(5) + v(6) + v(1) + v(7))
        + (cosa || p('tc', lame(x, y, [[78, 4], [100, 3], [122, 5], [138, 3], [152, 3], [168, 4], [34, 3], [54, 4], [8, 3]], 34, 58)) + p('tc', tondo(x, y, 10, 8)) + p('tn', tondo(x + 2, y + 2, 5, 6)));
    },
    vento: (k) => {
      const a = -26 + R(k.r() * 14), t = 'translate(106 62) rotate(' + a + ')';
      return F('tk') + p('tc', 'M-20 96C40 60 80 128 150 108 190 96 188 62 162 66 176 74 168 90 146 90 90 92 50 40-20 74zM-20 26C30 0 60 40 220-6V8C80 62 40 14-20 42z') + p('ts', 'M-20 112C50 86 90 150 220 118V134C100 164 50 104-20 128z')
        + lastre('M-44 10C-46-30-40-52-24-54-10-54-4-44 4-46 22-54 42-46 46 8z', 'ts', 1, t) + p('tn', 'M8-46C22-54 42-46 46 8L10 10C24-6 22-30 8-46z', tr(t)) + p('tc', 'M-44-8L46-10 46 8-44 12z', tr(t)) + tinta('M-44-8L46-10 46 8-44 12z', 'tk', t) + filo('M-44-8L46-10 46 8-44 12z', 0, t)
        + p('tn', 'M-82 26C-60 4-30 14 0 10 34 6 58-8 84 6 60 34 30 30 0 32-34 34-60 24-82 26z', tr(t)) + p('tc', 'M-66 20C-40 12-20 18 4 14L4 18C-20 22-40 18-66 20z', tr(t))
        + p('tc', 'M-26 208L14 158 38 150 40 128 46 104 56 106 56 138 72 98 82 100 74 142 96 110 105 115 88 152 112 136 118 144 96 172 78 196 72 214z') + p('tn', 'M-20 214L20 164 44 156 46 134 52 110 62 112 62 144 78 104 88 106 80 148 102 116 111 121 94 158 118 142 124 150 102 178 84 202 78 220z');
    },
    nebbia: (k) => {
      const d = R(k.r() * 8), chi = 'M80 214L84 150 76 128 50 104 58 92 86 100 96 82 88 56 96 30 116 16 136 28 144 54 138 78 164 90 184 124 192 214z';
      return F('tk') + p('ts', 'M14-20H34L30 110 42 214H4L14 100zM168-20H200L192 80 206 214H176L178 90z') + p('tc', lame(56, 134, [[-172, 9], [-132, 8], [-92, 7], [-48, 6], [172, 8], [128, 8], [88, 7], [46, 7]], 18, 96)) + p('tc', chi, tr('translate(-7 -6)')) + p('tn', chi)
        + p('ts', 'M98 52L104 34 116 26 128 34 134 54 128 74 112 78 100 68z') + p('tn', 'M104 54L108 38 118 32 130 42 134 56 128 74 114 78z') + p('tn', 'M50 98h8v18h-8zM38 114L54 104 72 114z') + lastre('M38 116H72L68 152H42z', 'tl', 1) + p('tc', 'M56 122l7 14-4 12h-8l-4-10z')
        + p('tc', 'M220 ' + (62 + d) + 'L160 68 104 80 132 92 176 92 220 104zM-20 ' + (164 + d) + 'L40 158 120 164 160 174 110 188 40 184-20 194z') + ret(k.punti, 'M220 ' + (88 + d) + 'L176 84 116 84 132 92 176 92 220 104zM-20 ' + (182 + d) + 'L40 176 146 176 110 188 40 184-20 194z') + p('tc', 'M220 146L176 148 132 140 172 132 220 126zM-20 220V210L60 204 140 206 220 196V220z');
    },
    gelo: (k) => {
      if (ha(k, /grandin|chicch/)) {
        // il chicco ha appena sfondato il vetro, e viene verso di noi
        const c = 'M58 86L76 54 112 46 142 66 150 104 130 138 92 146 62 122z', v = [8, 37, 64, 98, 131, 158, 190, 222, 251, 284, 318, 342].map((a, i) => [a + R(k.r() * 8), 2 + (i % 3) * 1.4]);
        return F('tk') + p('ts', 'M-20-20H70L-20 90zM220 220V120L130 220z') + p('tc', lame(104, 96, v, 30, 260), tr('translate(-5 -4)')) + p('tn', lame(104, 96, v, 30, 260)) + p('tn', schizzo(104, 96, 88, 11, 0.2, 0.74)) + filo('M20 60L44 24 88 14M148 18L182 52 190 96M176 146L138 182M66 184L28 158 16 116')
          + p('tc', c) + p('tl', 'M58 86L90 82 112 46 142 66 118 92 150 104 130 138 104 118 62 122z', tr('translate(4 4)')) + p('tk', 'M118 92L150 104 130 138 104 118z') + p('ts', 'M104 118L130 138 92 146z') + filo(c, 1) + filo('M58 86L90 82 112 46M90 82L104 118 118 92 142 66M118 92L150 104M104 118L130 138M104 118L62 122') + p('tc', 'M74 72L86 60 98 58 84 74z') + p('tc', 'M20 34l14-8-2 16zM170 24l12 4-10 10zM180 168l-14 2 8 12zM30 178l10-10 4 14z');
      }
      // la crepa cresce come un cristallo di neve: sei bracci, ognuno coi suoi rami
      const x = 92, y = 112, a0 = 8 + R(k.r() * 14), ramo = 'M-5 8l1-38-20-16 3-6 18 12V-62l-25-20 4-7 21 17 3-46 3 46 23-18 4 7-26 21V-40l18-13 3 7-20 16 2 38z';
      const cristallo = (c, dx, dy) => '<g class="' + c + '" transform="translate(' + (x + dx) + ' ' + (y + dy) + ') rotate(' + a0 + ')">' + [0, 60, 120, 180, 240, 300].map((r, i) => '<path d="' + ramo + '" transform="rotate(' + r + ') scale(' + [1, 0.86, 1.1, 0.9, 1, 0.8][i] + ')"/>').join('') + '</g>';
      const suola = 'M-30 66L-34 20-26-8-36-44-30-92-10-114 14-112 32-90 36-44 26-6 32 24 28 66 8 76-14 76z', passo = 'M-24-86L0-98 26-84V-74L0-88-24-76zM-28-62L0-74 28-62V-51L0-63-28-51zM-28-38L0-50 28-38V-28L0-39-26-28zM-24 24L26 24V34H-25zM-24 44L24 44 23 54H-22z';
      const orma = (t) => luce(suola, t, '-7 -6') + p('ts', passo, tr(t));
      return F('tk') + p('tl', 'M-20-20H40L-20 70z') + p('tn', 'M-20 220V150L30 190 90 220zM220 220H150L200 180 220 130z') + orma('translate(134 88) rotate(16)') + orma('translate(36 96) rotate(-10)') + filo([0, 1, 2, 3, 4, 5].map((i) => { const a = (a0 + i * 60) * PI / 180, q = (l, b) => R(x + 6 + C(a + (b || 0)) * l) + ' ' + R(y + 7 + S(a + (b || 0)) * l); return 'M' + q(0) + 'L' + q(100) + 'M' + q(62, -0.34) + 'L' + q(40) + ' ' + q(62, 0.34); }).join(''), 1) + cristallo('tc', 0, 0) + p('tn', 'M84 106L98 102 104 114 94 124 82 118z') + p('tc', 'M20 30l10-6 2 12-10 2zM176 140l12-4-2 12-10 0z');
    },
    caldo: (k) => {
      if (ha(k, /sete|siccit|vento|sud/)) return F('tl') + p('tc', lame(20, 150, [[-88, 8], [-60, 7], [-32, 8], [-6, 6]], 10, 300)) + p('tk', 'M-20 150L220 132V220H-20z') + p('tn', 'M-20 148L40 150 58 162 104 152 122 138 128 140 116 160 160 172 220 160V167L160 180 120 170 104 190 116 220H106L94 190 58 172 40 200 44 220H34L30 198 48 164 36 158-20 156zM160 174L176 220H168L152 178z')
        + G(-32, 0, 0, 1, luce('M-20 14H64V-20H108V14H120C156 16 180 40 180 80V96H128V84C128 70 120 66 106 66H-20z', '', '-8 -6') + p('tk', 'M-20 34H110C140 34 160 50 162 84H152C148 60 136 48 108 48H-20z') + p('tn', 'M120 90H188V108H120z') + p('tc', 'M112 84H120V108H112z') + lastre('M154 112C162 124 172 132 172 142 172 152 164 158 154 158 144 158 136 152 136 142 136 132 146 124 154 112z', 'tk') + p('tc', 'M144 142l5-9 1 12-3 5z') + p('ts', 'M130 176L154 170 180 176 156 184z'));
      const t = 'translate(86 116) rotate(32)', vetro = 'M-23-50L-14-66-6-52 4-70 12-54 23-66V18L40 34 48 58 40 84 18 98-18 98-40 84-48 58-40 34-23 18z', su = 'M-10 40V-56L-24-66-52-60-32-80-54-104-22-98-16-132 0-102 24-128 24-98 56-98 32-78 46-56 20-66 10-54V40L28 48 34 62 26 80 10 87-14 86-30 76-34 58-26 46z';
      return F('tl') + p('tc', lame(134, 34, [[52, 8], [92, 7], [128, 9], [163, 8], [198, 8], [238, 8], [282, 8], [326, 8]], 40, 260)) + p('tn', 'M220 20V220H40L92 196 122 160 138 120 178 74z') + p('tc', vetro, tr(t)) + p('tc', su, tr('translate(-5 -5) ' + t)) + tinta(su, 'tk', 'translate(-5 -4) ' + t)
        + filo(su, 0, t) + filo(vetro, 1, t) + p('tn', 'M-23-34H-3V-27H-23zM-23-16H-9V-9H-23zM-23 2H-3V9H-23z', tr(t)) + p('tn', 'M28 40L38 58 30 82 10 92-6 90 16 78 24 60z', tr(t)) + p('tc', 'M-34 54L-26 46-22 58-30 70z', tr(t)) + lastre('M-46-34L-34-54-26-34zM34-40L50-50 48-28z', 'tk', 0, t);
    },
    fulmine: (k) => {
      const x = R(k.r() * 6), s = 'M196-20L122-20 78 48 112 46 82 112 170 28 134 32 176-20z';
      return F('tn') + p('ts', lame(84, 112, [[-168, 7], [-140, 5], [-108, 6], [-14, 6], [12, 5]], 10, 260)) + tinta(s, 'tk') + p('tc', s, tr('translate(-3 -3)'))
        + p('tk', 'M96 108L106 112 200 220H122z') + p('tn', 'M66 112L96 108 122 220H-10z') + p('tc', 'M64 111L68 110-6 220H-20zM94 108L99 108 128 220H120z')
        + p('tc', 'M74 124l8-1 1 9-10 1zM68 144l11-1 1 12-14 1zM88 142l8-1 3 12-10 1zM' + (60 - x) + ' 168l14-1 0 16-17 1zM88 166l11-1 4 16-14 1zM50 196l18-1v20H46z') + p('tn', 'M106 122l6 6 8 12-9-2zM118 146l8 8 14 20-14-4zM134 176l12 12 20 28-20-4z')
        + p('tc', schizzo(84, 108, 40, 8, 0.2, 0.26)) + tinta('M46 62l12 4-6 10zM128 104l14 4-10 8z');
    },
    sabbia: (k) => {
      const d = R(k.r() * 6);
      if (ha(k, /architrav|viadott|lamier|scaff|silos|insegna|facciat|pietre|fran|croll|serranda|scala|muro|cistern|guardrail|paratia|griglia/)) {
        const b = 'M34 24L160-30 214 48 86 104z';
        return F('tk') + p('tc', 'M-20 90L34 24 40-20H-20z') + p('tn', 'M96 220L112 176 220 128V220z') + p('ts', 'M-20 214L60 196 104 194 96 220H-20z') + p('tn', 'M22 32L34 24 86 104 220 46V84L84 138z') + p('ts', 'M28 38L34 27 86 109 82 130z') + lastre(b, 'tl', 1) + p('tn', 'M96 0L108 20 98 34 122 48 112 70 124 88 114 92 98 74 106 54 84 40 94 22 86 4zM122 48L152 40 176 52 150 48 124 56z')
          + p('tc', 'M92 132l12-6 6 14-12 6zM128 118l14-8 6 16-14 4zM170 98l16-6 2 16-12 4z') + p('tk', 'M116 146l10-4 4 12-10 4zM156 124l12-4 2 14-12 4z') + luce(CORRE, 'translate(' + (70 - d) + ' 198) scale(-1.05 1.05)', '-5 -4');
      }
      const cresta = 'C176 176 36 142 90 104 124 80 156 72 142 32', mano = 'M50 146L50 116 38 98 44 93 54 104 50 76 58 74 63 100 68 72 76 74 73 102 82 84 89 87 82 110 95 102 98 108 80 128 78 146z';
      return F('tl') + p('tc', 'M-20-20H120L-20 40z') + p('tn', 'M220-20V84L142 32C164 20 186 4 192-20z') + p('tc', 'M-20 66L60 58 142 32 104 74 40 100-20 104z') + tinta('M88 220' + cresta + 'L96 62 34 80-20 84V220z') + p('tn', 'M96 220' + cresta + 'L176 58 220 78V220z')
        + p('ts', 'M150 96L220 116V132L156 112zM128 150L220 180V198L140 168z') + p('tc', 'M142 32C170 38 196 22 220 26V40C196 38 172 52 148 46zM146 56C170 60 194 50 220 58V66C194 60 172 72 146 68z') + ret(k.punti, 'M-20 52L60 38 142 32 60 58-20 76z')
        + p('ts', 'M78 146L92 134 120 128 112 136 138 138 116 144 132 152 104 152 94 160 66 152z') + p('tc', mano, tr('translate(-5 -4)')) + p('tn', mano) + p('tn', 'M30 152L46 142 82 142 98 150 78 156 44 158z') + p('tn', 'M' + (44 + d) + ' 178l12-8 7 7-12 8zM64 196l14-8 7 8-14 8zM40 206l14-8 7 8-14 8z');
    },
    cielo: (k) => {
      const st = ha(k, /stell|meteor|asteroid|detrit|bullon/), ag = ha(k, /agh|spin/), sa = ha(k, /sangue|frattagl|carne/), x = R(k.r() * 6);
      // laggiù: una testa vista dall'alto; che è un uomo in fuga lo dice l'ombra
      const X = 60, preda = p('ts', CORRE, ' transform="matrix(-1 .1 -1.25 -.42 ' + X + ' 174)"') + luce(CORRE, 'translate(' + X + ' 172) scale(-1 1)', '-5 -4');
      const goccia = 'M0-96L32-14 28 16 0 32-28 16-32-14z';
      const cade = (X, Y, a, s) => { const q = a * PI / 180, L = (d, c, g) => p('tc', d) + p(c, d, tr('translate(' + R((7 * C(q) + 6 * S(q)) / s) + ' ' + R((6 * C(q) - 7 * S(q)) / s) + ')')) + filo(d, g); return G(X, Y, a, s, ag ? L('M0 150L-20-40-14-74 14-74 20-40z', 'tl', 1) + p('tn', 'M-6-62h12l3 28-9 14-9-14zM4 0L18-30 2 130z')
        : sa ? L(goccia, 'tr', 1) + p('tc', 'M-16-10L-6-40-6 6-14 8z')
          : p('tc', 'M-9-4L9-4 5 54-5 54z') + filo('M-9-4L-5 54M9-4L5 54') + L('M0 86L-18 40 0 52 18 40z', 'tl') + p('tn', 'M-10 8L-48-22-58-122 0-84 58-122 48-22 10 8z') + p('tc', 'M-41-30L-44-56-13-34V-10zM-46-68L-49-96-13-72V-48z') + p('tk', 'M41-30L44-56 13-34V-10zM46-68L49-96 13-72V-48z')); };
      const masso = 'M78 74L88 44 112 28 142 34 160 58 158 86 138 106 106 110 86 98z';
      return F('tk') + (st ? p('tc', 'M74 62L78 24 92 30 118-20H220V72L178 88 190 106 140 112z') + tinta('M84 48L92 22 102 28 130-20H214V56L166 76 176 92 146 98z') + p('tn', 'M96 40L128-4 134 10 176-20H220V28L176 48 192 56 158 76z') + p('tk', 'M130 30L176-8 166 14 206-6 162 42z') + p('ts', 'M96 178L128 168 172 170 200 180 170 192 122 192z') + preda + luce(masso, '', '-9 6') + p('ts', 'M96 54L112 36 138 42 150 62 140 84 112 90 98 76z') + p('tn', tondo(116, 58, 12, 9, 0.2, 0.8) + tondo(138, 74, 7, 8, 0.4) + tondo(108, 82, 5, 7)) + p('tk', 'M108 62C110 52 122 50 127 56 120 56 114 60 113 67z') + lastre('M170 126L184 118 194 130 184 144 172 140z', 'ts') + lastre('M44 62L54 54 62 64 54 74z', 'ts')
        : p('tl', 'M-20-20H70L-20 90z') + preda + (sa ? p('tn', 'M220 120V-20H76L92 14 124 10 136 40 160 34 176 74 200 78z') + cade(112, 70, 18, 1.1) + cade(44, 44, 14, 0.5) + cade(168, 128, 20, 0.6) + p('tr', schizzo(140, 186, 26, 7, 0.4, 0.4)) 
          : (ag ? cade(24, -20, 22, 0.7) + cade(98, -66, 28, 0.9) + cade(200, 70, 36, 0.64) + cade(158 + x, 14, 40, 0.94) : cade(34, 20, 20, 0.42) + cade(176, 124, 40, 0.42) + cade(124 + x, 54, 42, 0.98))));
    },
    acqua: () => {
      const onda = 'M-20 220V34C20-14 96-30 146 4 186 32 190 82 164 118 168 88 148 62 114 64 78 68 62 104 86 142 104 170 150 186 220 180V220z';
      return F('tl') + p('tc', 'M100 70L220 40V150L90 160z') + p('tc', onda, tr('translate(7 -7)')) + p('tn', onda) + tinta('M-20 60C20 10 84-10 132 18 96 8 40 30 8 76L-20 120zM-20 150C-4 96 30 50 82 38 44 64 26 108 40 160 48 186 70 204 90 214H60C20 196-6 176-20 150z') + p('tk', 'M52 130C50 100 62 74 84 58 70 86 68 120 84 146 100 172 130 190 170 196 110 202 60 176 52 130z')
        + lastre('M112 6L146 4 176 32 186 70 178 96 172 124 160 106 152 128 146 98 134 112 132 82 114 92 118 66 98 72 110 52 92 48 114 38z', 'tl', 1) + p('tn', 'M152 128L160 106 172 124 178 96 172 60 158 84 150 66 146 98z')
        + p('tc', 'M142 138l8 4-6 8-6-6zM166 134l5 7-7 4z') + G(132, 180, 0, 0.62, p('tn', CORRE));
    },
  });
})(window.LOS_TAVOLE);
