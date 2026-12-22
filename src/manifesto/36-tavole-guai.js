/* Le tavole dei guai: fuoco, esplosione, terremoto, tossico, sciame, bestie, magia, tech, sangue, spettacolo, burocrazia, festa, cassa. Si registrano in 35-tavole.js.
   Stessa stampa a tre lastre dei cieli (36-tavole-cieli.js): carta, tinta scivolata di 7 e 6 in basso a destra, nero a registro; il filo di carta scoperto è la luce.
     fuoco       l'incendio corre più di chi scappa                    tech        la sciarpa è già tra i denti dell'ingranaggio
     esplosione  la bomba tocca terra adesso (dal mirino, i cecchini)               (il volto sullo schermo che salta, se è un guasto di rete)
     terremoto   le tue scarpe, e in mezzo il vuoto                    sangue      il gancio, un attimo prima della goccia
     tossico     nelle lenti della maschera qualcuno scappa            spettacolo  il ciak si chiude su chi è in scena (o il pollice verso)
                 (sotto l'ombrello bucato, se piove acido)             burocrazia  la penna firma, la sua ombra è una lama
     sciame      il pungiglione è a un dito dalla pelle                            (il distruggidocumenti in ufficio, la sedia ai colloqui)
                 (la gola del corvo, il drone da sotto, i ratti)       festa       sulla torta le candeline hanno la miccia
     bestie      da dentro le fauci, l'uscita è laggiù (o gli squarci di un artiglio) (l'ago e il palloncino, alle gite e alle fiere)
     magia       la sfera tra gli artigli, e dentro ci sei tu          cassa       da sotto, a piombo: la cassa arriva qui
                 (gli astri in fila, se è una congiunzione) */
(function (T) {
  'use strict'; if (!T) return;
  const R = Math.round, C = Math.cos, S = Math.sin, PI = Math.PI, VIA = 'translate(7 6)', FOGLIO = 'M-20-20h240v240h-240z';
  const p = (c, d, x) => '<path class="' + c + '" d="' + d + '"' + (x || '') + '/>';
  const tr = (t) => (t ? ' transform="' + t + '"' : '');
  const F = (c) => p(c, FOGLIO);
  const ret = (u, d) => '<path fill="' + u + '" d="' + d + '"/>';
  const tinta = (d, c, t) => p(c || 'tk', d, tr(VIA + (t ? ' ' + t : '')));
  const buco = (d) => p('tn', FOGLIO + d, ' fill-rule="evenodd"');
  const filo = (d, g, t) => p(g ? 'tbb' : 'tb', d, ' fill="none"' + tr(t));
  const lastre = (d, c, g, t) => p('tc', d, tr(t)) + tinta(d, c, t) + filo(d, g, t);
  const luce = (d, t, q) => p('tc', d, tr('translate(' + (q || '-6 -5') + ')' + (t ? ' ' + t : ''))) + p('tn', d, tr(t));   // una massa nera col suo filo di luce
  const tondo = (x, y, r, n, a0, sy) => { let d = ''; n = n || 14; for (let i = 0; i < n; i++) { const a = (a0 || 0) + i * 2 * PI / n, q = r * (1 - ((i * 7) % 5) * 0.012); d += (i ? 'L' : 'M') + R(x + C(a) * q) + ' ' + R(y + S(a) * q * (sy || 1)); } return d + 'z'; };
  const lame = (x, y, l, r0, r1) => l.map(([a, w]) => { const q = PI / 180, u = (a - w) * q, v = (a + w) * q, m = a * q; return 'M' + R(x + C(m) * r0) + ' ' + R(y + S(m) * r0) + 'L' + R(x + C(u) * r1) + ' ' + R(y + S(u) * r1) + ' ' + R(x + C(v) * r1) + ' ' + R(y + S(v) * r1) + 'z'; }).join('');
  const schizzo = (x, y, r, n, a0, q) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = (a0 || 0) + i * PI / n, l = i % 2 ? r * (q || 0.3) : r * (0.72 + ((i * 5) % 7) * 0.06); d += (i ? 'L' : 'M') + R(x + C(a) * l) + ' ' + R(y + S(a) * l); } return d + 'z'; };
  const G = (x, y, a, s, f) => '<g transform="translate(' + R(x) + ' ' + R(y) + ') rotate(' + R(a) + ') scale(' + s + ')">' + f + '</g>';
  const ha = (k, re) => re.test(k.n || '');
  const CORRE = 'M4-65L13-64 17-55 12-47 18-37 22-31 31-33 33-26 20-23 13-29 9-19 20-9 15 7 7 5 11-6-2-14-9-1-27 1-28-7-14-9-9-21-5-33-13-25-20-31-8-45 3-49 0-56z';
  const FERMO = 'M-6-64L5-65 10-56 5-47-5-47-10-55zM-11-44L11-44 17-18 12-16 7-32 8-18 11 4 3 4 0-16-3 4-11 4-8-18-7-32-12-16-17-18z';

  T.cieli({
    fuoco: (k) => {
      const f = 'M8 220C2 176 18 152 32 130 42 112 40 98 28 82 54 88 66 108 62 132 76 112 82 84 64 50 60 36 62 24 68 8 78 32 98 46 98 76 100 90 98 102 95 114 112 92 120 70 110 38 108 20 114 6 124-10 124 18 144 38 141 70 140 86 134 102 127 116 142 104 150 90 149 72 150 58 156 48 166 38 164 60 178 74 175 100 172 132 194 160 190 220z';
      return F('tn') + p('ts', 'M-20-20H40L10 40 30 80 0 120-20 130zM220-20V130L196 96 200 40 176 10 150-20z') + p('tc', f) + tinta(f) + p('tn', 'M64 50C82 84 76 112 62 132 66 100 70 80 64 50zM110 38C120 70 112 92 95 114 104 86 110 66 110 38zM149 72C150 90 142 104 127 116 138 98 146 86 149 72zM28 82C40 98 42 112 32 130 34 110 34 98 28 82z')
        + p('tc', 'M44 220C38 186 56 170 66 146 74 162 82 166 86 148 92 134 98 128 106 120 106 142 114 150 122 160 128 150 134 142 144 130 142 160 162 180 156 220z') + p('tn', CORRE, tr('translate(' + (100 + R(k.r() * 6)) + ' 200) rotate(-6) scale(.92)')) + p('tc', 'M150 14l6-10 5 11-6 9zM20 56l6-9 5 9-6 8z') + p('tk', 'M184 30l5-9 5 9-5 8zM42 26l5-9 5 9-5 8z');
    },
    esplosione: (k) => {
      if (ha(k, /cecchin|maxtac|ronda|rastrell|torrett|cyberps|strage|blocco|pattuglia|elicott/)) {
        const o = tondo(100, 98, 78, 22, 0.1), x = 92 + R(k.r() * 8);
        return F('tl') + p('tc', o) + tinta('M0 120L70 104 120 116 200 96V200H0z') + p('tn', CORRE, ' transform="matrix(1.3 .2 1.1 -.6 ' + (x - 24) + ' 146)"') + p('tn', CORRE, tr('translate(' + (x - 10) + ' 146) scale(1.28)')) + p('tr', 'M98 90l9 9-9 9-9-9z')
          + buco(o) + p('tk', 'M160 40C184 66 188 122 164 150 194 128 198 66 160 40z') + p('tn', 'M95-10H102L101 78H96zM96 124H101L102 220H95zM-10 95L72 97V101L-10 104zM128 97L210 95V104L128 101zM84 120h30v4H84zM88 134h22v4H88zM92 148h14v4H92z');
      }
      const t = 'translate(98 110) rotate(28) scale(.8)', c = 'M0 92C24 70 38 38 36 4 34-24 24-44 17-60H-17C-24-44-34-24-36 4-38 38-24 70 0 92z', q = 'M-17-50L-54-84V-136L-16-100V-128H16V-100L54-136V-84L17-50z';
      return F('tk') + p('ts', lame(64, 182, [[-172, 6], [-148, 5], [-122, 6], [-14, 6], [-34, 4]], 20, 280)) + p('tc', lame(64, 182, [[-160, 5], [-135, 6], [-108, 4], [-4, 5], [-24, 5]], 20, 280)) + luce(q, t) + luce(c, t, '-8 -6') + p('tk', 'M-36-8C-12 2 12 2 36-8L37 16C12 28-12 28-37 16z', tr(t)) + p('tc', 'M-36-8C-24-3-18-2-12-1L-14 24C-24 22-30 20-37 16z', tr(t)) + p('tk', 'M36 40C24 70 10 80 0 92 8 70 14 60 20 36z', tr(t))
        + p('tn', 'M-20 184L30 176 50 188 76 180 110 188 160 178 220 186V220H-20z') + p('tc', schizzo(62, 184, 50, 9, 0.35, 0.3)) + p('tk', schizzo(64, 182, 26, 7, 0.1, 0.4)) + p('tc', 'M20 206l16-4-6 10zM112 200l18 2-10 8zM150 206l10-6 4 10z');
    },
    terremoto: () => {
      const v = 'M80-20L70 26 90 54 70 90 82 128 64 166 70 220H134L122 170 126 132 114 96 134 56 112 28 122-20z', sc = 'M-24 70L-28 20-24-24-12-46 6-48 20-30 26 4 24 70z';
      const scarpa = (t, r) => lastre(sc, 'tl', 1, t) + p('tn', 'M-26-6C-10-18 8-18 24-8L23 0C8-8-10-8-27 3zM-14 6L14 0V7L-14 13zM-14 20L14 14V21L-14 27zM-14 34L14 28V35L-14 41zM8-46L20-30 26 4 24 60 12 60 14 0z', tr(t)) + p('tn', 'M-34 54L34 46 44 160H-44z', tr(t)) + p('tc', 'M-34 54L-20 52-28 160H-44z', tr(t));
      return F('tk') + p('tl', 'M-20-20H88L76 26 40 40-20 60z') + p('ts', 'M220 60L150 80 118 96 148 132 220 140z') + p('tc', v, tr('translate(-8 -4)')) + p('tk', v, tr('translate(9 8)')) + p('tn', v) + p('ts', 'M110 28L134 56 118 96 126 58 104 32zM114 96L126 132 122 170 134 132zM70 26L90 54 70 90 74 54z')
        + filo('M70 26L36 14 16 26M70 90L56 62 30 56M134 56L168 44 196 54') + scarpa('translate(54 126) rotate(-7) scale(.86)') + scarpa('translate(142 134) rotate(15) scale(.86)') + p('tc', 'M94 74l14-4 4 14-12 6zM88 118l10-6 6 12-12 6zM112 108l7-3 3 8-8 2z');
    },
    tossico: (k) => {
      if (ha(k, /acid|pioggia nera|cenere/)) {
        const x = 100, y = 80, P = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => 0.2 + i * PI / 4), q = (a, r) => R(x + C(a) * r) + ' ' + R(y + S(a) * r), o = 'M' + P.map((a) => q(a, 96) + 'L' + q(a + PI / 8, 80)).join('L') + 'z';
        const B = 'M42 42L56 26 78 24 92 36 84 48 88 62 70 60 60 70 52 58z M130 62L140 46 160 40 176 52 170 64 178 80 160 78 152 92 142 78z M44 112L58 100 72 108 70 124 54 130z';
        return F('tk') + p('tc', lame(x, y, [6, 26, 47, 72, 95, 118, 141, 163, 188, 214, 236, 262, 290, 312, 338].map((a, i) => [a + R(k.r() * 8), 1.4 + (i % 3) * 0.6]), 60, 260)) + p('tc', o, tr('translate(-6 -5)')) + p('tn', o) + p('ts', [0, 2, 4, 6].map((i) => 'M' + x + ' ' + y + 'L' + q(P[i], 88) + 'L' + q(P[i] + PI / 8, 74) + ' ' + q(P[i] + PI / 4, 88) + 'z').join('')) + p('tk', lame(x, y, P.map((a) => [a * 180 / PI, 1]), 0, 94))
          + p('tc', B) + tinta(B) + filo(B) + p('tc', 'M60 62l5 38-10 0zM74 54l4 22-8 0zM150 90l7 48-13 0zM166 78l4 28-8 0zM56 126l4 26-9 0z') + p('tk', 'M55 108l5 16 6-16zM144 146l6 20 7-20z')
          + luce('M88 84L100 80 126 220H104z', '', '-5 -3') + luce('M96 186L122 174 150 180 156 194 150 214 160 230H100L92 210z') + p('tc', 'M112 195L148 189V193L114 200zM112 210L146 205V209L114 215z') + p('tn', tondo(96, 86, 13, 9)) + p('tk', tondo(95, 85, 6, 7));
      }
      const m = 'M40-40C10 20-2 84 24 126L56 156 62 220H148L154 158 184 122C202 80 194 20 164-40z', a = 'M32 66L52 42 82 42 97 66 90 98 64 110 38 98z', b = 'M112 66L127 42 157 40 176 62 170 94 146 108 118 98z', x = R(k.r() * 5);
      return F('tk') + G(13, 10, 0, 0.88, p('tl', 'M-20 40L10 30 4 80 20 130-20 150zM220 20L196 40 200 90 180 140 220 160z') + luce(m, '', '-8 -5') + p('ts', 'M92-40H112L108 60 116 110 104 122 92 110 100 60z') + p('tc', 'M92-40H98L104 60 98 108 92 110 100 60z') + p('tc', a + b) + tinta('M32 74L97 60 90 98 64 110 38 98zM112 72L176 56 170 94 146 108 118 98z')
        + p('tn', CORRE, tr('translate(' + (66 - x) + ' 100) scale(.78)')) + p('tn', CORRE, tr('translate(' + (146 - x) + ' 98) scale(.78)')) + p('tc', 'M40 60L54 45 62 45 44 66zM121 60L130 45 138 44 124 66z') + filo(a, 1) + filo(b, 1)
        + lastre(tondo(104, 162, 42, 12, 0.26), 'tk', 1) + p('tn', tondo(106, 164, 30, 12, 0.26)) + p('tk', [0, 1, 2, 3, 4, 5].map((i) => lame(106, 164, [[i * 60 + 20, 14]], 8, 24)).join('')) + p('tl', 'M-20 220V176L4 164 24 178 40 168 58 186 66 220zM220 220V170L196 160 176 176 162 170 150 190 146 220z') + ret(k.punti, 'M-20 220V196L20 190 58 206 62 220zM220 220V190L180 190 154 206 150 220z'));
    },
    sciame: (k) => {
      const nugolo = (d, l) => l.map(([x, y, a, s]) => p('tn', d, tr('translate(' + (x + R(k.r() * 6)) + ' ' + y + ') rotate(' + a + ') scale(' + s + ')'))).join('');
      if (ha(k, /uccell|corv|gabbian|storm|pipistr|pixie/)) {
        const V = 'M0 0L-10-14-26-18-14-4 0 8 16-6 30-16 12-14z';
        return F('tk') + p('tl', 'M-20-20H110L-20 90z') + nugolo(V, [[30, 40, -10, 0.9], [66, 22, 14, 0.7], [20, 84, 8, 0.6], [104, 14, -20, 0.6], [30, 184, 10, 1], [64, 196, -14, 0.7]]) + luce('M220-20L176-10 140 14 112 40 78 50 30 88 74 86 112 92 118 100 104 118 58 134 40 154 84 156 120 150 146 160 160 190 156 220H220z', '', '-7 -6')
          + p('tk', 'M112 92L160 96 156 120 104 118 118 100z') + p('tc', 'M100 104L144 100 136 112 108 114z') + lastre(tondo(142, 58, 15, 9), 'tl') + p('tn', tondo(140, 58, 6, 6)) + p('ts', 'M176 30L220 10V24L184 42zM184 70L220 58V72L188 82zM176 130L220 124V138L180 144zM172 170L220 172V186L170 184z');
      }
      if (ha(k, /dron|nanobot|robot/)) {
        const e = (x, y, a) => tinta(tondo(x, y, 34, 11), 'tl') + filo(tondo(x, y, 34, 11), 1) + p('tn', 'M-32-5L-4-7 32 3 32 9 4 7-32 1z', tr('translate(' + x + ' ' + y + ') rotate(' + a + ')'));
        return F('tk') + p('tc', lame(100, 96, [[70, 13]], 10, 260)) + nugolo('M-14-12L-8-14 0-4 8-14 14-12 6 0 14 12 8 14 0 4-8 14-14 12-6 0z', [[24, 100, 10, 0.8], [178, 96, 20, 0.7]]) + luce('M44 28L60 22 100 66 146 16 162 26 128 90 166 146 152 160 104 122 60 168 44 156 74 92z') + e(48, 38, 20) + e(152, 32, -34) + e(158, 146, 60) + e(50, 156, -12)
          + lastre(tondo(102, 94, 30, 8, 0.39), 'ts', 1) + p('tc', tondo(102, 94, 17, 10)) + p('tr', tondo(104, 96, 11, 8));
      }
      if (ha(k, /ratt|topi|scoiatt/)) return F('tk') + p('ts', 'M-20 158L220 120V220H-20z') + lastre('M116 44L108 10 130-12 160-6 168 24 152 52z', 'tl', 1) + p('tn', 'M126 40L122 14 136 0 154 6 156 28 146 44z') + luce('M220 0L170 22 140 26 112 38 82 60 44 86 34 100 42 114 62 118 78 124 70 142 60 150 78 162 106 158 140 176 156 220H220z', '', '-7 -6')
        + p('tc', 'M46 114L58 116 60 144 52 156 44 142zM61 118L74 122 72 146 64 152z') + filo('M46 114L58 116 60 144 52 156 44 142zM61 118L74 122 72 146 64 152z') + p('tk', 'M34 100L46 86 56 92 50 106 40 110z') + lastre(tondo(108, 72, 13, 9), 'tk') + p('tn', tondo(106, 72, 6, 6)) + p('tc', 'M68 92L-4 58-6 62 66 97zM68 100L-10 94V99L68 106zM74 108L0 134 2 138 76 113z') + p('ts', 'M130 80L170 70 160 82 134 90zM126 108L176 104 164 116 128 118z');
      const t = 'translate(126 60) rotate(38)', c = 'M-46-110C-60-50-54 6-32 44-20 64-8 76 0 96 8 76 20 64 32 44 54 6 60-50 46-110z';
      return F('tl') + p('tc', 'M-20-20H80L-20 70z') + nugolo('M0 0L-14-10-5-1-10 12-3 5 0 18 4 5 11 11 5-1 14-9 3-3z', [[40, 60, 20, 0.9], [26, 104, -30, 0.7], [72, 92, 50, 0.5], [150, 162, 10, 0.8], [120, 176, 60, 0.6], [180, 150, -20, 0.6]]) + lastre('M176 24L96-14 10-10 0 14 40 34 110 40z', 'tl') + filo('M170 24L20 6M150 30L50 28') + p('tc', c, tr(t)) + tinta(c, 'tk', t)
        + p('tn', 'M-58-66C-20-50 20-50 58-66L58-36C20-20-20-20-58-36zM-53-8C-20 8 20 8 53-8L43 24C20 36-20 36-43 24zM-31 46C-12 54 12 54 31 46L16 68C8 74-8 74-16 68z', tr(t)) + p('tn', 'M22-108C34-50 26 34 0 96 8 76 20 64 32 44 54 6 60-50 46-110z', tr(t)) + filo(c, 1, t) + p('tn', 'M-7 88L0 128 7 88z', tr(t))
        + p('tn', 'M-20 184C20 164 36 168 48 172 70 166 120 164 220 190V220H-20z') + filo('M20 176L14 152M84 170L92 146M112 172L124 150M150 178L166 158') + p('tk', 'M30 186L48 178 68 186 48 192z');
    },
    bestie: (k) => {
      if (ha(k, /scimmi|artigl|unghi|lup|felin|pant|tigr|gatt|orso|orsi/)) {
        // quattro unghie nella lamiera, e da uno squarcio qualcuno guarda
        const s = 'M34-20L60-20C54 40 44 96 18 168 22 104 30 44 34-20z M82-20L116-20C112 50 98 124 62 204 72 128 80 56 82-20z M136-20L166-20C164 52 150 122 116 196 126 126 134 54 136-20z M188-20L212-20C210 40 198 92 172 146 180 92 186 36 188-20z', o = 'M80 74L112 58 106 94 74 104z', x = R(k.r() * 4);
        return F('tn') + p('tc', s, tr('translate(-7 -4)')) + p('tk', s) + p('ts', 'M52-20H60C54 40 44 96 18 168 36 104 48 40 52-20zM104-20H116C112 50 98 124 62 204 86 128 100 56 104-20zM156-20H166C164 52 150 122 116 196 138 126 152 54 156-20zM204-20H212C210 40 198 92 172 146 190 92 202 36 204-20z')
          + p('tn', 'M80 46L116 30 110 100 70 124z') + p('tc', o) + p('tr', tondo(95 + x, 80, 11, 10, 0, 1.1)) + p('tn', 'M' + (94 + x) + ' 66l4 13-4 15-4-14z') + p('tn', 'M130 60L164 44 158 96 124 114z') + p('tc', 'M132 80L160 64 156 90 128 104z') + p('tr', tondo(144 + x, 82, 9, 9, 0, 1.1)) + p('tn', 'M' + (143 + x) + ' 70l3 11-3 13-3-12z') + p('tc', 'M18 168l-8 14 12-4zM62 204l-10 10 14-2zM116 196l-4 14 12-8zM172 146l-2 14 10-10z');
      }
      const o = 'M10 84C22 40 60 30 100 30 142 30 180 42 192 86 200 128 176 158 146 172 116 182 82 182 52 172 22 158 0 126 10 84z', x = 98 + R(k.r() * 8);
      const su = 'M12 78L34 48 44 118zM38 46L62 34 62 92zM66 32L86 28 80 62zM90 28L110 28 102 56zM114 28L134 32 124 64zM138 32L164 46 142 96zM166 46L190 80 160 122z', giu = 'M22 150L46 170 34 112zM50 172L70 178 56 134zM132 178L152 172 146 130zM156 170L180 148 168 108z';
      return F('tk') + p('tl', 'M-20-20H220V112L120 104-20 116z') + p('tc', lame(x + 4, 92, [[-162, 7], [-126, 6], [-92, 7], [-56, 6], [-20, 7]], 20, 130)) + p('ts', CORRE, ' transform="matrix(1 .1 .6 -.8 ' + (x - 2) + ' 132)"') + p('tn', CORRE, tr('translate(' + x + ' 130) scale(.86)')) + buco(o)
        + p('tn', su + giu, tr('translate(7 3)')) + p('tc', su + giu) + tinta('M34 54L34 48 44 118zM62 40L62 34 62 92zM150 40L164 46 142 96zM182 70L190 80 160 122zM46 164L46 170 34 112z', 'tk', 'translate(-7 -6)')
        + lastre('M50 220C52 184 78 166 101 178 126 164 152 184 154 220z', 'tk', 1) + p('tn', 'M97 186L105 184 108 220H95z') + p('ts', 'M16 44C56 0 146-2 186 44 146 12 60 12 16 44zM4 64C-8 104 4 148 30 172-8 148-18 96 4 64z') + p('tc', 'M20 34C44 12 70 4 92 2 68 10 46 20 28 36z');
    },
    magia: (k) => {
      if (ha(k, /congiunz|allineam|planet|astral|eclissi/)) {
        const a = [[150, 26, 14, 'tl'], [128, 58, 24, 'tk'], [98, 104, 40, 'ts']];
        return F('tn') + p('ts', lame(170, 0, [[128, 10], [112, 5], [146, 5]], 0, 300)) + p('tc', schizzo(166, 6, 34, 4, 0.2, 0.2)) + a.map((q, i) => lastre(tondo(q[0], q[1], q[2], 11 + i * 2), q[3], 0) + p('tn', 'M' + (q[0] + q[2] * 0.8 | 0) + ' ' + (q[1] - q[2] * 0.5 | 0) + 'A' + q[2] + ' ' + q[2] + ' 0 0 1 ' + (q[0] - q[2] * 0.6 | 0) + ' ' + (q[1] + q[2] * 0.75 | 0) + 'A' + (q[2] * 1.5 | 0) + ' ' + (q[2] * 1.5 | 0) + ' 0 0 0 ' + (q[0] + q[2] * 0.8 | 0) + ' ' + (q[1] - q[2] * 0.5 | 0) + 'z')).join('')
          + lastre(tondo(30, 196, 84, 18), 'tk', 1) + p('tn', 'M100 150A84 84 0 0 1 60 276A130 130 0 0 0 100 150z') + p('tn', 'M-40 216C0 160 70 130 150 134L156 142C90 146 20 176-20 230z') + p('tc', 'M-40 206C0 154 70 124 146 130 70 132 6 162-34 212z') + p('tc', 'M40 40l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM182 110l2 6 6 2-6 2-2 6-2-6-6-2 6-2z');
      }
      const s = tondo(100, 78, 66, 18), dito = 'M-12 60C-26 20-22-20-4-50L4-78 10-48C2-16 2 20 14 56z';
      return F('ts') + p('tk', lame(100, 78, [[-150, 8], [-118, 6], [-90, 9], [-60, 6], [-28, 8]], 60, 280)) + p('tc', s) + tinta(s, 'tk') + p('tc', schizzo(100, 78, 54, 8, 0.2, 0.42)) + p('tn', FERMO, tr('translate(100 112) scale(1.05)')) + p('tn', 'M150 34C176 84 146 142 84 142 126 162 178 124 164 58z') + p('tc', 'M50 52L66 32 82 24 62 48 52 72z') + filo(s, 1)
        + p('tn', 'M40 220L46 178 70 152 104 146 138 152 160 180 164 220z') + [[44, 134, -14, 1.02], [160, 130, 16, 1.02], [84, 156, -5, 0.88], [122, 156, 5, 0.88]].map((q) => { const t = 'translate(' + q[0] + ' ' + q[1] + ') rotate(' + q[2] + ') scale(' + q[3] + ')'; return '<g transform="' + t + '">' + luce(dito, '', '-4 -2') + p('tc', 'M-8-40L4-78 8-44C2-36-4-34-8-40z') + '</g>'; }).join('');
    },
    tech: (k) => {
      if (ha(k, /server|rete\b|interfer|ottic|trasmission|radio|segnal|\bia\b|intellig|android|robot|clon|console|virus|scherm|software|password|\blag\b|\bbot|circuit|telecamer|dati|sistema/)) {
        const v = p('tc', 'M34 220L42 176 24 128 28 56 60 14 120 4 164 30 176 80 164 150 150 220z') + tinta('M60 220L58 172 40 124 46 60 74 28 120 12 164 30 176 80 164 150 150 220z') + p('tn', 'M120 4L164 30 176 80 164 150 150 220H116L134 160 128 110 146 60zM38 72L94 66 98 106 48 110zM112 66L166 72 156 112 110 106zM60 136H142V178H64z')
          + p('tc', 'M56 82H74V98H60zM128 82H146V98H130zM68 144H82V170H70zM90 144H104V170H90zM112 144H128V170H112z') + filo('M34 220L42 176 24 128 28 56 60 14 120 4 164 30 176 80 164 150 150 220', 1);
        const q = R(k.r() * 6), f = [[0, 38, -8], [38, 20, 20 + q], [58, 142, -2]];
        return F('tk') + p('ts', 'M-20 38H220V58H-20z') + f.map((b) => '<svg x="' + b[2] + '" y="' + b[0] + '" width="200" height="' + b[1] + '" viewBox="0 ' + b[0] + ' 200 ' + b[1] + '">' + v + '</svg>').join('') + p('tn', 'M-20 35H70V41H-20zM110 55H220V61H110z') + p('tc', 'M6 43H34V53H6z');
      }
      const g = (x, y, r1, r2, n, a0, da, m) => { let d = 'M' + x + ' ' + y; const s = PI / n; for (let i = da; i < da + m; i++) { const a = a0 * PI / 180 + i * 2 * s; [[-0.62, r2], [-0.34, r1], [0.34, r1], [0.62, r2]].forEach(([b, r]) => { d += 'L' + R(x + C(a + b * s) * r) + ' ' + R(y + S(a + b * s) * r); }); } return d + 'z'; };
      const A = g(38, 188, 92, 72, 14, -49, -3, 6), B = g(144, 64, 90, 70, 13, 144.8, 0, 13), s = 'M20-30H74L82 20 104 66 118 104 122 134 104 138 88 114 70 82 44 40z';
      return F('tk') + p('tl', 'M-20-20H20L-20 40z') + p('ts', B, tr('translate(5 5)')) + filo(B, 1) + p('tn', tondo(144, 64, 48, 12)) + p('tk', tondo(148, 68, 30, 9)) + p('tn', tondo(144, 64, 14, 6)) + luce(A, '', '-7 -7') + p('ts', tondo(38, 188, 54, 16)) + p('tn', tondo(42, 192, 40, 14))
        + G(-14, -2, 0, 1, p('tc', s) + tinta('M28-4L78-2 80 12 34 14zM42 34L88 28 96 44 52 50zM66 72L106 64 112 80 76 88zM92 112L118 100 122 114 100 126z') + p('tn', 'M76-20L82 20 104 66 118 104 122 134 112 136 108 106 92 66 70 22 64-20z') + filo(s, 1) + p('tc', 'M130 128l18-6-10 14zM118 146l4 18-12-10zM84 128l-14 2 10 10z'));
    },
    sangue: (k) => {
      const g = 'M78-30L106-30 104 78C102 116 148 118 152 84L144 66 176 28 186 86C186 164 72 166 74 78z', x = R(k.r() * 4), q = 'M129 142C136 154 144 162 144 174 144 188 136 196 128 196 119 196 111 188 111 176 111 162 122 156 129 142z';
      return F('tr') + p('tc', 'M-20 30L50-20H70L-20 50z') + p('tn', 'M-20 152L40 146 90 140 160 146 220 134V220H-20z') + G(-12, 2, 0, 0.9, luce(g, '', '-7 -5') + p('tk', 'M96-30L106-30 104 78C102 116 148 118 152 84 156 130 94 130 96 78z') + p('tc', 'M176 28L144 66 150 78 172 48z')
        + p('tc', q, tr('translate(-6 -5)')) + p('tr', q) + p('tc', 'M118 176l7-10 0 14-4 7z')) + p('tr', 'M' + (26 + x) + ' 172l22 2-6 12-20-4zM168 168l24-4-8 16-14-2zM64 198l18-2-6 14z');
    },
    spettacolo: (k) => {
      if (ha(k, /pubblico|vota|fama|\bfan\b|quiz|sondagg|ospite|replica|annull|cancell/)) {
        const x = R(k.r() * 6), m = 'M20-20H158L172 8 170 34 166 62 158 84 134 92 116 90 118 102 120 128 108 148 92 150 80 138 76 114 64 98 40 78 26 44z';
        return F('tk') + p('tc', 'M60-20H140L176 220H22z') + p('ts', 'M-20 184L60 176 140 180 220 170V220H-20z') + p('tc', 'M22 220L30 192 100 184 170 190 176 220z') + luce(m, '', '-8 -6') + p('tk', 'M112 20L170 14 170 22 114 28zM112 44L168 38 166 46 114 52zM112 68L162 62 160 70 116 74z') + p('ts', 'M104-20H112L114 88 106 84z') + lastre('M89 126L100 120 111 127 106 142 95 144z', 'tl') + p('tn', FERMO, tr('translate(' + (98 + x) + ' 200) scale(.58)')) + p('tc', 'M46 20L60 60 84 92 80 96 54 72z');
      }
      const riga = (t) => p('tc', 'M0-16H230V16H0z', tr(t)) + tinta('M0-16H230V16H0z', 'tk', t) + p('tn', [6, 58, 110, 162, 214].map((x) => 'M' + x + '-16H' + (x + 28) + 'L' + (x + 8) + ' 16H' + (x - 20) + 'z').join(''), tr(t)) + filo('M0-16H230V16H0z', 1, t);
      const su = 'translate(8 118) rotate(-37)', giu = 'translate(4 146) rotate(-3)', x = 92 + R(k.r() * 10);
      return F('tk') + p('tc', 'M120-20H160L' + (x + 44) + ' 130 ' + (x - 34) + ' 134z') + p('ts', 'M-20-20H60L-20 60z') + p('tn', CORRE, tr('translate(' + (x + 14) + ' 130) scale(.9)')) + riga(su) + p('tn', 'M-20 158L220 146V220H-20z') + p('tc', 'M20 176L96 172V178L20 182zM20 194L80 191V197L20 200zM112 172L200 167V173L112 178z') + p('tk', 'M112 190L190 185V210H112z') + riga(giu) + luce('M-20 96L18 100 34 128 28 160-20 166z') + p('tc', tondo(8, 128, 8, 7)) + p('tc', 'M40 74l-14-10 4 16zM54 60l-6-16-4 14z');
    },
    burocrazia: (k) => {
      if (ha(k, /colloqu|assemblea|consiglio|preside|\bceo|interrogaz|ispezion|notaio|perquis|genitori|professor|elezione/)) {
        const s = 'M62 62L108 56 112 66 114 108 136 122 138 132 134 184 126 184 124 138 92 142 96 200 86 200 80 142 74 134 76 176 68 176 64 124z';
        return F('tn') + p('ts', 'M66-20H124L220 150V206H-20V170z') + p('tk', 'M80-20H112L198 176 100 206 6 178z') + p('tc', tondo(94, 176, 94, 18, 0, 0.36)) + tinta(tondo(100, 178, 86, 18, 0, 0.34)) + p('tn', 'M90 200L96 196 126 184 134 184 220 190V220H120z') + p('tn', 'M128 186L184 160 176 176 206 168 190 182 220 182V196H128z') + luce(s, '', '-7 -5') + p('tk', 'M72 72L102 68 104 82 73 86zM74 94L105 90 106 104 75 108z') + p('tc', 'M66 120L112 114 132 126 84 132z') + luce('M54-20H138L150 14 44 18z', '', '0 7');
      }
      if (ha(k, /riorganizz|licenz|tagli|inventar|audit|fusion|valutazion|trasloc|notaio|software|macchinett|riunion|badge|open space|contratt|budget|stagist|ferie|verbale|password|registro/)) {
        const s = [36, 52, 68, 84, 100, 116, 132, 148].map((x, i) => 'M' + x + ' 128H' + (x + 13) + 'L' + (x + 11 + ((i * 5) % 7) - 3) + ' ' + (176 + ((i * 11) % 30)) + ' ' + (x - 2 + ((i * 5) % 9)) + ' ' + (172 + ((i * 7) % 28)) + 'z').join('');
        return F('tk') + p('ts', 'M-20 130H220V220H-20z') + p('tn', 'M170-20H220V120H176z') + lastre('M34-20H162L166 110H30z', 'tl', 1) + p('tc', 'M34-20H158L160 100H36z') + tinta('M88 24H144V104H88z') + p('tn', 'M116 34L130 40 134 56 128 70 144 82 148 110H86L90 84 106 70 100 56 104 40z') + filo('M88 24H146V110H88z') + p('tn', 'M46 30H78V38H46zM46 48H74V56H46zM46 66H78V74H46zM46 84H70V92H46z')
          + p('tc', s) + tinta(s, 'tl') + filo(s) + p('tn', 'M118 128h12l2 26-16 0zM100 128h8l2 20-10 0z') + luce('M-20 104L24 96H178L220 102V142L180 150H20L-20 144z', '', '0 -8') + p('tk', 'M24 108H176L172 114H28z') + p('tc', [30, 50, 70, 90, 110, 130, 150].map((x) => 'M' + x + ' 124h12l-6 12z').join(''));
      }
      const t = 'translate(52 156) rotate(40)', n = 'M0 0L-24-58-20-86H20L24-58z', x = R(k.r() * 6);
      return F('tc') + p('tk', 'M-20 40L220 4V12L-20 48zM-20 76L220 40V48L-20 84zM-20 112L220 76V84L-20 120zM-20 184L220 148V156L-20 192z', tr(VIA)) + p('ts', 'M52 156L120 148 220 112V168L134 172z') + p('tn', 'M52 156L128 160 220 134V190L140 180z') + p('tc', 'M-20-20H20V30L-20 36z') + tinta('M-20-20H14V24L-20 30z')
        + p('tc', n, tr(t)) + tinta(n, 'tk', t) + p('tn', 'M0 0L10-86H20L24-58z', tr(t)) + filo(n, 1, t) + p('tn', 'M-2-4L-3-46H3L2-4z', tr(t)) + p('tn', tondo(0, -50, 8, 7), tr(t)) + p('tn', 'M-27-82H27L38-120V-260H-38V-120z', tr(t)) + p('tc', 'M-27-86L-37-120V-240H-26V-118L-18-86z', tr(t)) + p('tk', 'M-38-112H38V-124H-38z', tr(t))
        + p('tn', 'M56 152L46 164 30 160 34 138 22 134 8 168-4 160 14 120 28 118 46 126 42 148z') + p('tn', schizzo(74 + x, 190, 13, 6, 0.3, 0.5));
    },
    festa: (k) => {
      if (ha(k, /fiera|gita|ponte|parata|viaggio|foll|bambin|istruzione|team|lantern|gelat|fondi/)) {
        const b = 'M84 8C126 4 154 38 150 78 146 112 118 136 90 146 58 136 28 108 28 70 28 36 52 10 84 8z';
        return F('tn') + p('ts', lame(140, 92, [[150, 14], [190, 9], [228, 10], [104, 9], [60, 8], [-60, 9]], 0, 280)) + p('tc', b) + tinta(b) + p('tn', 'M150 78C146 112 118 136 90 146 70 140 54 130 44 116 92 128 132 100 134 44 146 52 152 64 150 78z') + p('tc', 'M52 40L70 26 82 28 62 50 52 74 46 60z') + lastre('M84 146L98 144 106 160 80 162z', 'tk') + p('tc', 'M90 162L96 162 92 180 100 196 94 220H88L93 196 84 180z')
          + p('tc', 'M134 74L220 100V126z', tr('translate(-3 -4)')) + p('tn', 'M136 76L220 104V136z') + p('tk', 'M150 84L220 108V116z') + p('tc', schizzo(136, 76, 20, 6, 0.3, 0.25));
      }
      const g = 'M-20 122L10 112 60 106 110 104 160 108 220 118V146L200 150 196 172 182 172 178 150 160 146 154 190 138 190 134 148 116 144 110 164 96 164 92 144 74 146 70 200 54 200 50 148 32 150 28 170 14 170 10 150-20 146z', t = 'translate(' + (92 + R(k.r() * 6)) + ' 104) rotate(9)', c = 'M-42-50L-36-60H-20L-14-52-8-62H8L14-52 20-60H36L42-50V34H-42z';
      return F('tk') + p('tc', lame(144, 16, [[20, 9], [62, 7], [146, 9], [184, 8]], 20, 260)) + p('tn', 'M-20 130H220V220H-20z') + p('tk', 'M-20 196L220 188V204L-20 212z') + lastre('M-20 122L30 96 100 88 170 94 220 114V130L110 116-20 134z', 'tl') + p('tc', g) + tinta('M116 144L110 164 134 148zM74 146L70 200 92 144zM160 146L154 190 178 150z', 'ts') + filo(g, 1)
        // tre candelotti legati; la miccia è già corta
        + p('tc', c, tr('translate(-8 -6) ' + t)) + p('tk', c, tr(t)) + p('tc', 'M-40-46H-33V32H-40zM-11-46H-4V32H-11zM18-46H25V32H18z', tr(t)) + p('ts', 'M32-46H42V32H32z', tr(t)) + p('tl', 'M-40-50L-34-58H-22L-16-50-22-44H-34zM-12-52L-7-60H7L12-52 7-45H-7zM16-50L22-58H34L40-50 34-44H22z', tr(t)) + filo('M-14-50V34M14-50V34M-42-50L-34-42H-22L-14-50-7-42H7L14-50 22-42H34L42-50', 0, t) + filo(c, 1, t) + p('tn', 'M-46-20H46V8H-46z', tr(t)) + p('tc', 'M-42-15H4V-10H-42z', tr(t))
        + filo('M102 50C96 20 116 34 124 26 128 20 132 22 140 18', 1) + p('tc', schizzo(144, 16, 32, 9, 0.2, 0.35)) + p('tk', schizzo(145, 17, 15, 6, 0.5, 0.4));
    },
    cassa: (k) => {
      const a = R(-13 + k.r() * 6), t = 'translate(96 124) rotate(' + a + ')', q = 'M-62-62H62V62H-62z';
      return F('tk') + p('tc', lame(150, 16, [[96, 6], [124, 7], [152, 7], [182, 7], [214, 7], [70, 6], [40, 7]], 20, 280)) + lastre('M110-6L134-22H176L196 0 190 26 160 38 126 30z', 'tl', 1) + p('tn', 'M150 6L134-22H156zM150 6L196 0 190 26zM150 6L126 30 110-6z') + p('tn', 'M126 28L132 26 58 74 48 66zM150 34L156 34 150 80 142 78zM186 26L192 28 176 100 168 92z')
        + p('tn', 'M34 74L74 46 158 36 176 58 168 170 150 190z') + p('ts', 'M150 56L166 60 160 160 152 170z') + p('tc', q, tr('translate(-8 -7) ' + t)) + p('tn', q, tr(t)) + p('tk', 'M-48-48H-22V48H-48zM-16-48H-3V48H-16zM3-48H16V48H3zM22-48H48V48H22z', tr(VIA + ' ' + t)) + p('tn', 'M-62-62H62V-46H-62zM-62 46H62V62H-62zM-62-62H-46V62H-62zM46-62H62V62H46zM-50-34L-34-50 50 34 34 50zM34-50L50-34-34 50-50 34z', tr(t))
        + p('tc', 'M-57-57h6v6h-6zM51-57h6v6h-6zM-57 51h6v6h-6zM51 51h6v6h-6zM-44-32L-32-44-30-42-42-30z', tr(t));
    },
  });
})(window.LOS_TAVOLE);
