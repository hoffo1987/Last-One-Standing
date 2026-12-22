/* Scenario «wasteland»: quello che resta, sotto un sole troppo grande. Ogni lastra ha un valore solo: dietro, contro il
 * disco, gli scheletri neri dei grattacieli e la bomba bianca nel cratere nero; a destra le torri arancio di carcasse e la
 * gru nera col magnete; al centro, sul bianco, le tre ciminiere nere con la fiamma; a sinistra la diga bianca con la crepa
 * e la cascata; davanti il viadotto spezzato col camion in bilico e la fortezza di container chiari irta di spuntoni.
 * 0 Discarica · 1 Autostrada spezzata · 2 Raffineria · 3 Città fantasma · 4 Cratere · 5 Diga · 6 Deposito */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.arena) return;
  const AZ = 0.62, CA = Math.cos(AZ), SA = Math.sin(AZ);
  const V = (r, b) => [r * CA - b * SA, -r * SA - b * CA]; // da «destra, dietro» (come si vede dalla camera base) a x, z della lastra
  const PZ = (r, b, q) => [...V(r, b), q];
  const carcassa = (k, o, t, t2) => k.gruppo(o, () => { k.box(1.6, 0.52, 3.4, { y: 0.04, t, linea: 0.9 }); k.tronco(1.5, 1.9, 1.15, 1, 0.42, { y: 0.56, z: -0.2, t: t2 || t, linea: 0.9 }); });
  const STRACCIO = [[0, 0], [1.9, -0.2], [1.2, -0.5], [2.2, -0.9], [1, -1], [1.5, -1.5], [0, -1.3]];
  const FIAMMA = [[-0.7, 0], [0.7, 0], [0.95, 0.9], [0.55, 0.7], [0.7, 2], [0.25, 1.5], [0.1, 3.6], [-0.3, 2], [-0.5, 2.6], [-0.85, 1.2], [-0.6, 0.9]];
  const H = 4.4;            // quota del viadotto: basso, così non copre la raffineria
  const GRU = [-9.5, 13.6, 3.6]; // la punta del braccio della gru, dal piede della torre
  let greto = null;         // dove il torrente della diga arriva al ciglio (lo trova costruisci, lo usa vivo)
  M.arena('wasteland', {
    terra: 'chiaro/tinta', bordo: 'carta/tinta', fianco: 'scuro/nero', fianco2: 'tinta/scuro', sentiero: 'nero', ponte: 'carta/scuro', bandiere: ['carta/chiaro', 'nero'],
    cielo: { disco: [0.04, 0.16, 0.4], disegno: 'fasce' }, sole: [0.5, 0.42, 0.5], luna: [-0.5, 0.6, 0.4],
    pose: { base: { o: [0, 4.4, 0], r: 96, az: AZ, el: 0.5, fov: 30, asp: 1.34 } },
    zone: [
      { alta: 3.4, terra: 'scuro/nero', bordo: 'chiaro/tinta', segno: 'carta', piazza: PZ(0.4, -1.6, 3), cartello: 6 },
      { alta: -2.6, terra: 'scuro/nero', bordo: 'chiaro/tinta', segno: 'carta', piazza: PZ(1.2, -3.6, 3.2) },
      { alta: 1.6, terra: 'carta/chiaro', bordo: 'carta/tinta', piazza: PZ(1.4, -2.6, 2.6) },
      { alta: 6, terra: 'chiaro/tinta', fianco: 'tinta/scuro', fianco2: 'chiaro/tinta', piazza: PZ(2.6, -2.2, 3), cartello: 6, lato: 0 },
      { alta: 7, terra: 'nero', bordo: 'tinta/scuro', fianco: 'tinta/scuro', fianco2: 'scuro/nero', segno: 'carta', piazza: PZ(2.6, -4.2, 2.4), cartello: 7, lato: 0 },
      { alta: 1.2, terra: 'tinta/scuro', bordo: 'carta/chiaro', segno: 'carta', piazza: PZ(-1.6, -2.6, 2.8), lato: -0.3 },
      { alta: -0.6, terra: 'tinta/scuro', bordo: 'chiaro/tinta', piazza: PZ(1.6, -4.4, 3.2), lato: 0.15 },
    ],
    costruisci(k, A) {
      const { sin, cos, PI } = Math, R = k.rnd;
      const O = (r, b, o, fn) => { const [x, z] = V(r, b); return k.oggetto(Object.assign({}, o, { x, z, ry: AZ + ((o && o.ry) || 0) }), fn); }; // un oggetto rivolto alla camera base
      const sassi = (z, n, t, o) => z.semina(Object.assign({ n, passo: 1.1 }, o), (x, y, i, r) => k.roccia(r.tra(0.22, 0.6), { x, z: y, dett: 0, t: Array.isArray(t) ? t[i % t.length] : t, linea: 0.8 }));
      const duna = (r, b, q, t) => { const [x, z] = V(r, b); k.oggetto({ x, z, ry: R() * 6 }, () => k.roccia(q, { piatta: 0.32, sx: 1.5, t: t || 'carta/chiaro', linea: 0.9 })); };
      // una torre di carcasse: quasi tutta arancio, così non si confonde con gli scheletri neri della città
      const pila = (r, b, n, o) => O(r, b, o, () => { const toni = ['tinta/scuro', 'tinta/scuro', 'chiaro/tinta', 'tinta/scuro', 'nero', 'tinta/scuro', 'chiaro/tinta']; for (let i = 0; i < n; i++) carcassa(k, { y: i * 0.94, x: R.tra(-0.16, 0.16), ry: R.tra(-0.3, 0.3) + (i % 2 ? PI : 0), rz: R.tra(-0.05, 0.05) }, toni[(i + n) % 7], 'nero'); });
      const spunzoni = (n, l, o) => k.gruppo(o, () => { for (let i = 0; i < n; i++) k.cono(0.24, R.tra(1.2, 1.9), { z: (i + 0.5) * (l / n) - l / 2, rx: R.tra(-0.3, 0.3), rz: R.tra(-0.22, 0.22), lati: 4, t: 'nero', linea: 0.8 }); });
      const straccio = (h, o, t) => k.oggetto(Object.assign({ vento: 1.5 }, o), () => { k.tubo([[0, 0, 0], [0.05, h, 0]], 0.05, { t: 'nero', lati: 4, vento: 0 }); k.sagoma(STRACCIO, 0.05, { x: 0.05, y: h, t: t || 'tinta/scuro', linea: 0.8 }); });
      // un bidone acceso: di notte, con le ciminiere e la spia della bomba, è tutta la luce che c'è
      const bidone = (r, b) => O(r, b, {}, () => { k.barile(0.42, { t: 'nero' }); k.cono(0.36, 1.15, { y: 0.95, lati: 4, t: 'tinta/chiaro', luce: 1, vento: 1.6, linea: 0.8 }); k.cono(0.2, 0.75, { x: 0.1, y: 0.95, z: 0.14, lati: 4, t: 'carta/tinta', luce: 1, vento: 1.6, linea: 0 }); k.chiazza(0.9, { t: 'nero', lati: 7 }); });
      // un grattacielo ridotto allo scheletro, tutto nero: quattro pilastri, la spina del vano scale, i solai (gli ultimi mozzi)
      const scheletro = (w, d, h, n, o) => k.gruppo(o, () => { const p = h / n;
        for (const a of [-1, 1]) for (const b of [-1, 1]) { const q = h * R.tra(0.92, 1.08); k.box(0.36, q, 0.36, { x: (a * w) / 2, z: (b * d) / 2, t: 'nero' }); if (b > 0) k.box(0.08, 1.7, 0.08, { x: (a * w) / 2, y: q - 0.1, z: d / 2, rz: R.tra(-0.5, 0.5), t: 'nero', linea: 0 }); }
        k.box(w * 0.26, h * 0.96, d * 0.8, { x: -w * 0.28, t: 'nero' });
        for (let i = 1; i <= n; i++) { const f = i > n - 2 ? R.tra(0.45, 0.8) : 1; k.box(w * f + 0.5, 0.28, d + 0.5, { x: (-w * (1 - f)) / 2, y: i * p - 0.28, t: 'nero' }); } });
      // un palo piegato (i lampioni sono spenti da anni)
      const palo = (o) => k.gruppo(o, () => { k.tubo([[0, 0, 0], [0, 2.4, 0], [0.5, 2.9, 0]], 0.07, { t: 'nero', lati: 4 }); k.box(0.5, 0.12, 0.2, { x: 0.7, y: 2.9, t: 'nero', linea: 0 }); });

      /* 0 · la discarica: lastra scura. Due torri arancio di carcasse, e la gru nera col braccio lunghissimo teso sopra il
       * piazzale (il magnete con l'auto appesa dondola: è in vivo); il resto è poco: gomme, un furgone, un bidone acceso */
      A.zona(0, (z) => {
        z.segni({ n: 34, t: 'nero', lungo: 0.9 }); z.segni({ n: 14, t: 'tinta', lungo: 0.5, largo: 0.07 });
        pila(0.8, 10.4, 10, { rz: -0.05, ry: 0.5 }); pila(3.4, 7, 5, { rz: 0.08, ry: -0.4 });
        O(6.6, 2.4, { rit: 0.35 }, () => { const p = GRU, sotto = (e) => [0.6 + (p[0] - 0.6) * e, 13.3 + (p[1] - 13.3) * e, p[2] * e], sopra = (e) => [p[0] * e, 14.6 - Math.max(0, e * 2 - 1) * (14.6 - p[1]), p[2] * e];
          k.box(2.6, 0.5, 2.6, { t: 'nero' }); k.traliccio(11.4, { w: 0.8, y: 0.3, t: 'nero' }); k.box(1.8, 1.5, 1.6, { y: 11.6, t: 'carta/chiaro' }); k.box(1.84, 0.5, 0.1, { y: 12.3, z: 0.82, t: 'nero', linea: 0 }); k.box(0.1, 0.5, 1, { x: -0.92, y: 12.3, t: 'nero', linea: 0 });
          for (const s of [-0.45, 0.45]) k.tubo([[0.6, 13.3, s], [p[0], p[1], p[2] + s * 0.4]], 0.15, { t: 'nero', lati: 4 }); k.tubo([sopra(0), sopra(0.5), p], [0.12, 0.12, 0.07], { t: 'nero', lati: 4 });
          for (let i = 0; i < 8; i++) k.tubo([sotto(i / 8), sopra((i + 0.5) / 8), sotto((i + 1) / 8)], 0.055, { t: 'nero', lati: 3, linea: 0.5 });
          k.tubo([[0, 13, 0], [0, 16, 0]], 0.15, { t: 'nero', lati: 4 }); k.tubo([[0.6, 13.3, 0], [4.2, 13.3, -1]], 0.17, { t: 'nero', lati: 4 }); k.box(1.7, 1.5, 1.4, { x: 3.6, y: 11.8, z: -0.9, t: 'tinta/scuro' }); k.tubo([[0, 16, 0], [4.2, 13.4, -1]], 0.05, { t: 'nero', lati: 3 }); k.tubo([[0, 16, 0], sopra(0.75)], 0.05, { t: 'nero', lati: 3 });
        });
        // cumuli di gomme, il muso di un furgone che spunta
        [[4.4, -4.6, 5], [-5, -1.2, 4]].forEach(([r, b, n]) => O(r, b, {}, () => { for (let i = 0; i < n; i++) k.anello(0.5, 0.2, { y: 0.2 + i * 0.36, x: R.tra(-0.1, 0.1), rx: PI / 2, lati: 4, giri: 8, t: i % 3 === 1 ? 'tinta/scuro' : 'nero', linea: 0.8 }); k.anello(0.5, 0.2, { x: 0.9, y: 0.5, rz: 0.3, lati: 4, giri: 8, t: 'nero', linea: 0.8 }); }));
        O(7.4, -2.6, { ry: -0.4 }, () => { k.box(2, 1.9, 2.6, { y: 0.1, rx: -0.2, t: 'carta/chiaro' }); k.box(1.7, 0.7, 0.1, { y: 1.3, z: 1.2, rx: -0.2, t: 'nero', linea: 0 }); k.roccia(1.5, { z: -1.4, piatta: 0.5, t: 'nero', dett: 0 }); });
        k.recinto([V(-4, 4), V(-1.6, 10.2)], { h: 1.5, passo: 1.1, buchi: 0.2, t: 'nero' });
        bidone(-3.4, 1.6); sassi(z, 6, ['nero', 'tinta/scuro', 'chiaro/scuro']);
      });

      /* 1 · l'autostrada spezzata: il viadotto bianco arriva basso da sinistra, si spezza e lascia il camion col muso nel
       * vuoto (è in vivo: oscilla); il moncone di destra regge una campata caduta che fa da scivolo */
      A.zona(1, (z) => {
        z.segni({ n: 34, t: 'nero', lungo: 1.1, verso: 1.2 }); z.segni({ n: 12, t: 'chiaro', lungo: 0.6 });
        const pilone = (x, zz, h, rz) => k.gruppo({ x, z: zz, rz: rz || 0 }, () => { k.tronco(1.7, 1.5, 1.1, 1.1, h - 0.9, { t: 'carta/chiaro', linea: 1.2 }); k.tronco(1.3, 1.3, 3.4, 2.6, 0.9, { y: h - 0.9, t: 'carta/chiaro', linea: 1.2 }); k.box(2.2, 0.4, 2, { t: 'nero' }); for (let i = 1; i < 3; i++) k.box(1.5 - i * 0.1, 0.12, 1.5, { y: (i * (h - 1)) / 3, t: 'tinta', linea: 0 }); });
        const campata = (l, o, rotto) => k.gruppo(o, () => { k.box(l, 0.7, 3.2, { t: 'carta/chiaro', linea: 1.2 }); k.box(l, 0.1, 2.7, { y: 0.7, t: 'nero', linea: 0 }); for (const s of [-1, 1]) k.box(l, 0.5, 0.2, { y: 0.7, z: s * 1.5, t: 'carta/chiaro' }); for (let i = 0; i < l / 1.6 - 0.5; i++) k.box(0.8, 0.04, 0.14, { x: -l / 2 + 0.9 + i * 1.6, y: 0.81, t: 'carta', linea: 0 });
          if (rotto) for (let i = 0; i < 5; i++) k.tubo([[(rotto * l) / 2, 0.35, -1.2 + i * 0.6], [rotto * (l / 2 + 0.5), 0.2 - i * 0.1, -1.2 + i * 0.6 + 0.1], [rotto * (l / 2 + 0.7 + (i % 2) * 0.3), -0.6 - (i % 3) * 0.3, -1.1 + i * 0.6]], 0.05, { t: 'nero', lati: 3, linea: 0.5 }); });
        O(-2.6, 1.8, { ry: 0.1, rit: 0.3 }, () => {
          pilone(-7, 0, H); pilone(-2.6, 0, H); campata(6.6, { x: -5.6, y: H }); campata(3.4, { x: -0.7, y: H - 0.2, rz: -0.12 }, 1); // la metà di sinistra, con la punta che cede
          pilone(6.2, 0, H, -0.06); campata(2.8, { x: 6.7, y: H - 0.1, rz: -0.06 }, -1); k.gruppo({ x: 3.6, y: 1, z: 0.6, rz: 0.5, ry: 0.12 }, () => campata(5.4, {}, 0)); // il moncone e la campata caduta
          // il cartello e i pali piegati
          k.gruppo({ x: -6.8, y: H + 0.7 }, () => { for (const s of [-1, 1]) k.tubo([[0, 0, s * 1.5], [0, 2.8, s * 1.5]], 0.07, { t: 'nero', lati: 4 }); k.box(0.14, 1.4, 3.3, { y: 1.6, t: 'tinta/scuro' }); k.sagoma([[-0.5, 0.2], [0, 0.2], [0, 0], [0.5, 0.4], [0, 0.8], [0, 0.6], [-0.5, 0.6]], 0.05, { x: 0.12, y: 1.8, z: 0.6, ry: PI / 2, rz: 0.6, t: 'carta', linea: 0 }); });
          palo({ x: -4.4, y: H + 0.7, z: -1.5, rz: -0.3 }); palo({ x: 6.6, y: H + 0.4, z: -1.5, ry: PI, rz: -0.35 });
          carcassa(k, { x: 5, y: 0, z: 2.6, ry: 0.5 }, 'tinta/scuro', 'nero'); k.roccia(1.1, { x: 2, z: 1.6, t: 'chiaro/scuro', dett: 0 }); k.roccia(0.8, { x: 0.6, z: 2.2, t: 'carta/chiaro', dett: 0 });
        });
        // sotto: il guardrail divelto, un'auto finita di muso, un bidone acceso
        O(-9.4, -1, { ry: 0.5 }, () => { k.box(3.4, 0.3, 0.1, { y: 0.6, rz: 0.12, t: 'carta/chiaro' }); for (let i = 0; i < 3; i++) k.box(0.12, 0.8, 0.12, { x: -1.4 + i * 1.4, t: 'nero', linea: 0 }); });
        O(8.2, -4.4, { ry: 0.3 }, () => carcassa(k, { y: 1.3, rx: 1.15 }, 'chiaro/scuro', 'nero'));
        bidone(-4.6, -3.4); sassi(z, 8, ['chiaro/scuro', 'nero', 'carta/chiaro'], { evita: [[...V(-2.6, 1.8), 3]] });
      });

      /* 2 · la raffineria: lastra bianca macchiata d'olio, e sopra solo tre ciminiere nere a fasce di carta con la fiamma in
       * cima (in vivo), il serbatoio a sfera arancio e un tubo nero che scavalca il bordo */
      A.zona(2, (z) => {
        z.segni({ n: 26, t: 'chiaro', lungo: 0.8 }); [[-3, -3.6, 1.6], [3.6, -0.2, 1.2], [-1, 1.6, 1]].forEach(([r, b, q]) => k.chiazza(q, { x: V(r, b)[0], z: V(r, b)[1], t: 'nero', lunga: 1.4 }));
        const ciminiera = (r, b, h, q, rz) => O(r, b, { rz, rit: 0.3 }, () => { const f = (y) => q * (1.1 - ((y - h * 0.22) / (h * 0.78)) * 0.3) + 0.04;
          k.tornito([[q * 1.5, 0], [q * 1.1, h * 0.22], [q * 0.8, h]], 8, { t: 'nero', linea: 1.4 }); for (let i = 0; i < 2; i++) { const y = h * (0.58 + i * 0.17); k.tornito([[f(y), y], [f(y + h * 0.08), y + h * 0.08]], 8, { t: 'carta', linea: 0 }); }
          k.tornito([[q * 0.86, h], [q * 0.98, h + 0.34], [q * 0.6, h + 0.34]], 8, { t: 'nero' }); k.box(q * 3.4, 0.4, q * 3.4, { t: 'nero' }); });
        ciminiera(-4.4, 3.6, 9.4, 1, 0.03); ciminiera(-2.2, 5, 7.4, 0.84, -0.04); ciminiera(-5.6, 0.8, 5.6, 0.72, 0.07);
        O(4, 2.6, { rit: 0.4 }, () => { for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; k.tubo([[sin(a) * 1.7, 0, cos(a) * 1.7], [sin(a) * 1.25, 2.4, cos(a) * 1.25]], 0.1, { t: 'nero', lati: 4 }); } k.sfera(1.9, { y: 3.1, t: 'tinta/scuro', linea: 1.3 }); k.tornito([[1.86, 2.8], [1.96, 3.1], [1.86, 3.4]], 12, { t: 'nero', linea: 0 }); k.prisma(6, 0.3, 0.3, 0.3, { y: 4.9, t: 'nero' }); });
        // il tubo: fa il giro della piazza e si butta oltre il bordo
        k.tubo([[-4.4, 0.6, 2.8], [-6, 0.6, -1.6], [-5, 0.6, -4.2], [-3.2, 0.6, -5.4], [-2.6, -1.6, -6.6]].map(([r, y, b]) => [V(r, b)[0], y, V(r, b)[1]]), 0.36, { t: 'nero', lati: 6, linea: 1 });
        [[-6, -1.6], [-5, -4.2]].forEach(([r, b], i) => O(r, b, { ry: i * 0.8 }, () => { k.box(1, 0.3, 0.6, { t: 'nero' }); if (i) { k.tubo([[0, 0.6, 0], [0, 1.5, 0]], 0.06, { t: 'nero', lati: 3 }); k.anello(0.36, 0.07, { y: 1.5, rx: PI / 2, lati: 3, giri: 8, t: 'tinta', linea: 0.6 }); } }));
        z.semina({ n: 4, passo: 1.5, evita: [[...V(-3.6, 3.4), 3.8], [...V(4, 2.6), 2.8]] }, (x, y, i, r) => k.barile(0.34, { x, z: y, rz: i % 3 ? 0 : 1.5, y: i % 3 ? 0 : 0.34, ry: r() * 3, t: i % 2 ? 'nero' : 'tinta/scuro' }));
      });

      /* 3 · la città fantasma: tre scheletri di grattacieli, neri contro il sole: uno dritto, uno che gli si appoggia, uno
       * affondato di sbieco; sotto solo sabbia chiara, dune, e l'insegna di un motel */
      A.zona(3, (z) => {
        z.segni({ n: 50, t: 'carta', lungo: 1.6, largo: 0.1, verso: 1.1 }); z.segni({ n: 16, t: 'scuro', lungo: 0.6, largo: 0.06, verso: 1.1 });
        O(-1.8, 9, { rit: 0.3 }, () => scheletro(4.2, 1.9, 14, 6, { rz: -0.04 }));
        O(4.4, 8.4, { rit: 0.4 }, () => scheletro(3.4, 1.7, 12.4, 5, { rz: 0.26, y: -0.6 }));
        O(-5, 3.4, { rit: 0.5, ry: 0.3 }, () => scheletro(3.4, 1.7, 8.6, 4, { rz: -0.62, rx: 0.1, y: -2.4 }));
        duna(-2.6, 6, 3.4); duna(4.4, 5.4, 3); duna(-5.6, 0.4, 2.6); duna(8.4, 1, 2.2); duna(0.6, -5.6, 1.5);
        O(-3.6, -2, { ry: 0.7 }, () => carcassa(k, { y: -0.3, rx: -0.3, rz: 0.2 }, 'nero')); O(-1.4, -0.2, { ry: 0.4, rz: 0.16 }, () => { for (const s of [-1, 1]) k.tubo([[s * 1.5, 0, 0], [s * 1.5, 3.4, 0]], 0.08, { t: 'nero', lati: 4 }); k.box(4.2, 1.3, 0.2, { y: 2.6, t: 'nero' }); k.sagoma([[0, 0], [1.3, 0.5], [0, 1], [0.3, 0.5]], 0.14, { x: 2.2, y: 2.75, t: 'tinta/scuro' }); });
        bidone(7.4, -1.6); sassi(z, 5, ['nero', 'chiaro/scuro']);
      });

      /* 4 · il cratere: lastra nera e vuota. L'orlo di terra bruciata, il fondo che ancora brucia, e al centro la bomba
       * gigante, bianca, inesplosa, piantata di muso e storta (la spia in coda lampeggia: è in vivo); attorno solo i cartelli */
      A.zona(4, (z) => {
        const c = V(0.8, 3.2);
        k.oggetto({ x: c[0], z: c[1], rit: 0.3 }, () => {
          k.tornito([[6.3, 0], [5, 1.5], [4.5, 1.6], [3.5, 0.14], [0.02, 0.14]], 13, { t: 'scuro/nero', linea: 1.2 }); k.tornito([[4.46, 1.62], [3.5, 0.18]], 13, { t: 'tinta/scuro', linea: 0 }); k.tornito([[3.5, 0.2], [0.02, 0.2]], 13, { t: 'tinta', linea: 0, luce: 0.5 });
          for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2 + 0.24; k.roccia(R.tra(0.5, 1), { x: sin(a) * 4.8, y: 1.3, z: cos(a) * 4.8, dett: 0, t: i % 3 ? 'nero' : 'scuro/nero', linea: 0.9 }); k.macchia([[sin(a) * 0.5, cos(a) * 0.5], [sin(a + 0.1) * 3.3, cos(a + 0.1) * 3.3], [sin(a - 0.12) * 3.2, cos(a - 0.12) * 3.2]], { alta: 0.24, t: 'nero' }); }
        });
        O(0.8, 3.2, { rit: 0.2 }, () => k.gruppo({ y: -0.7, rz: 0.27, rx: 0.1 }, () => {
          k.tornito([[0.02, 0], [1, 0.8], [1.5, 1.9]], 10, { t: 'nero', linea: 1.4 }); k.tornito([[1.5, 1.9], [1.82, 3.6], [1.86, 5.2], [1.5, 7], [0.9, 8.4], [0.5, 8.9]], 10, { t: 'carta/chiaro', linea: 1.4 });
          k.tornito([[1.86, 3.9], [1.95, 4], [1.95, 4.8], [1.9, 4.9]], 10, { t: 'tinta', linea: 0 }); k.tornito([[1.7, 2.6], [1.78, 2.7], [1.8, 2.95]], 10, { t: 'nero', linea: 0 });
          for (let i = 0; i < 4; i++) k.gruppo({ ry: (i * PI) / 2 + 0.4 }, () => k.sagoma([[0.6, 7.6], [2, 8.9], [2, 10.4], [0.5, 9.2]], 0.12, { t: 'nero', linea: 1.2 })); k.tornito([[1.9, 9.1], [1.9, 10.4]], 10, { t: 'nero', linea: 1 }); k.tornito([[1.8, 10.4], [1.8, 9.1]], 10, { t: 'scuro', linea: 0 });
          for (let i = 0; i < 3; i++) k.box(0.5, 0.16, 0.1, { y: 5.7 + i * 0.3, z: 1.72 - i * 0.07, rx: -0.2, t: 'nero', linea: 0 }); k.prisma(8, 0.8, 0.8, 0.08, { rx: PI / 2 - 0.05, x: -0.6, y: 3.2, z: 1.66, t: 'nero', linea: 0 });
          k.tubo([[0, 9.6, 0], [0, 11, 0]], 0.1, { t: 'nero', lati: 4 }); k.sfera(0.4, { y: 11.1, dett: 0, t: 'scuro/nero' }); // lo stelo della spia
        }));
        // i cartelli di pericolo di chi è arrivato prima, e le crepe che corrono fino al bordo
        [[-6.4, 0.6, 0.4, -0.14], [6.6, 1.2, -0.3, 0.1], [-3.6, -4.6, 0.1, 0.16], [6.4, -2.6, -0.2, -0.2]].forEach(([r, b, ry, rz]) => O(r, b, { ry, rz, s: 1.2 }, () => { k.tubo([[0, 0, 0], [0, 1.8, 0]], 0.08, { t: 'carta', lati: 4 }); k.sagoma([[-1, 1.5], [1, 1.5], [0, 3.2]], 0.1, { t: 'tinta/scuro', linea: 1 }); k.sagoma([[-0.74, 1.64], [0.74, 1.64], [0, 2.9]], 0.14, { t: 'carta/chiaro', linea: 0 }); k.box(0.14, 0.56, 0.18, { y: 2.04, t: 'nero', linea: 0 }); k.box(0.16, 0.16, 0.18, { y: 1.76, t: 'nero', linea: 0 }); }));
        for (let i = 0; i < 5; i++) { const a = [-2.6, -1.9, 0.9, 1.7, 2.5][i] + AZ + PI, l = [5, 3.6, 3, 4.4, 3.4][i]; const p = [[c[0] + sin(a) * 6.2, c[1] + cos(a) * 6.2], [c[0] + sin(a + 0.1) * (6.2 + l * 0.5), c[1] + cos(a + 0.1) * (6.2 + l * 0.5)], [c[0] + sin(a - 0.05) * (6.2 + l), c[1] + cos(a - 0.05) * (6.2 + l)]].filter((q) => z.dentro(q[0], q[1], 0.2)); if (p.length > 1) k.nastro(p, [0.34, 0.22, 0.06], { t: 'tinta', alta: 0.06, luce: 0.7 }); }
      });

      /* 5 · la diga: un arco a gradoni tutto bianco, alto come un palazzo, spaccato da una crepa nera; dalla crepa esce
       * l'acqua, attraversa la lastra arancio e si butta nel vuoto in una cascata larga (in vivo); sul greto una barca */
      A.zona(5, (z) => {
        z.segni({ n: 44, t: 'scuro', lungo: 1.2, verso: 0.2 }); z.segni({ n: 14, t: 'carta', lungo: 0.5, largo: 0.07 });
        O(-0.4, 3.6, { rit: 0.25, s: 1.08 }, () => {
          const arco = (ri, re, n) => { const p = []; for (let i = 0; i <= n; i++) { const a = -0.62 + (1.24 * i) / n; p.push([sin(a) * re, 9 - cos(a) * re]); } for (let i = n; i >= 0; i--) { const a = -0.62 + (1.24 * i) / n; p.push([sin(a) * ri, 9 - cos(a) * ri]); } return p; };
          k.estrudi(arco(8.4, 11, 9), 3, { t: 'carta/chiaro', linea: 1.4 }); k.estrudi(arco(9.1, 11, 9), 2.8, { y: 3, t: 'carta/chiaro', linea: 1.4 }); k.estrudi(arco(9.8, 11, 9), 2.6, { y: 5.8, t: 'carta/chiaro', linea: 1.4 }); k.estrudi(arco(9.6, 11.2, 9), 0.3, { y: 8.4, t: 'nero' });
          // gli scarichi con le colature, la casa delle paratoie, il parapetto
          [-0.46, -0.24, 0.42].forEach((a, i) => k.gruppo({ x: sin(a) * 9.08, y: 3.9, z: 9 - cos(a) * 9.08, ry: a + PI }, () => { k.prisma(8, 0.6, 0.6, 0.16, { rx: PI / 2, y: 0.5, t: 'nero', linea: 0.7 }); k.sagoma([[-0.4, 0], [0.4, 0], [0.3, -1.6 - i * 0.5], [0, -0.8], [-0.2, -2.2]], 0.05, { y: 0.1, z: 0.14, t: 'tinta', linea: 0 }); }));
          k.gruppo({ x: sin(-0.5) * 10.4, y: 8.7, z: 9 - cos(-0.5) * 10.4, ry: -0.5 }, () => { k.box(1.5, 1.6, 1.2, { t: 'chiaro/scuro' }); k.prisma(4, 1.2, 0, 0.8, { y: 1.6, fase: PI / 4, t: 'nero' }); k.box(0.5, 0.6, 0.1, { y: 0.6, z: -0.62, t: 'nero', linea: 0 }); });
          for (let i = 0; i < 9; i++) { const a = -0.56 + i * 0.14; k.box(0.1, 0.7, 0.1, { x: sin(a) * 9.75, y: 8.7, z: 9 - cos(a) * 9.75, t: 'nero', linea: 0 }); }
          // la crepa: scende a zigzag sui tre gradoni, sempre più larga
          k.gruppo({ x: 1.2 }, () => { k.sagoma([[0.1, 8.5], [0.6, 8.5], [0.2, 7.2], [0.9, 6.6], [0.3, 5.8], [-0.2, 5.8], [0.2, 6.7], [-0.4, 7.3]], 0.3, { z: -0.66, t: 'nero', linea: 0 }); k.sagoma([[-0.2, 5.8], [0.6, 5.8], [-0.2, 4.6], [0.6, 4], [-0.1, 3], [-0.8, 3], [-0.3, 3.9], [-1, 4.7]], 0.3, { z: 0.04, t: 'nero', linea: 0 }); k.sagoma([[-0.9, 3], [0.1, 3], [-0.5, 1.9], [0.5, 1.2], [0.1, 0], [-1.5, 0], [-0.8, 1.1], [-1.5, 1.9]], 0.3, { z: 0.74, t: 'nero', linea: 0 }); });
        });
        // il torrente arriva al ciglio davanti a sinistra: si cerca dove finisce la lastra
        let e = [-5.8, -1.4]; for (let i = 0; i < 60 && z.dentro(...V(e[0] - 0.1, e[1] - 0.3), 0); i++) e = [e[0] - 0.1, e[1] - 0.3]; greto = e;
        O(e[0], e[1], { ry: -0.25 }, () => { [[-1.1, 7], [-0.5, 11], [0.2, 5], [0.7, 9], [1.2, 6]].forEach(([x, l], i) => k.box(0.09, l, 0.03, { x, y: -1.2 - l - (i % 2) * 1.5, z: 0.62 + (l + 1.2) * 0.028, t: 'nero', linea: 0 })); }); // i fili neri della cascata
        // la barca in secca, la centrale spenta
        O(4.8, -3.6, { ry: 0.5, rz: 0.3 }, () => { k.sagoma([[-2.1, 1.1], [-1.5, 0], [1.4, 0], [2.3, 1.2]], 1.3, { t: 'carta/chiaro', linea: 1.2 }); k.box(3, 0.08, 1, { y: 1, t: 'nero', linea: 0 }); k.box(1, 0.8, 0.9, { x: -0.6, y: 1.05, t: 'nero' }); k.tubo([[0.6, 1, 0], [0.7, 3.6, 0]], 0.06, { t: 'nero', lati: 4 }); });
        O(5.4, 0.6, { ry: -0.3 }, () => { k.box(2.6, 1.8, 2, { t: 'chiaro/scuro' }); k.cuneo(2.8, 0.7, 2.2, { y: 1.8, t: 'nero' }); k.box(0.7, 1.1, 0.1, { y: 0.1, z: 1.02, t: 'nero', linea: 0 }); k.box(0.6, 0.5, 0.1, { x: 0.8, y: 0.9, z: 1.02, t: 'nero', linea: 0 }); });
        bidone(2.6, -0.6); sassi(z, 9, ['scuro/nero', 'nero', 'carta/chiaro'], { evita: [[...V(-0.4, 3.6), 2], [...V(-3, 1), 2.4], [...V(-5.8, -3), 3]] });
      });

      /* 6 · il deposito: una fortezza di container chiari a ferro di cavallo, irta di spuntoni neri, stracci al posto delle
       * bandiere, due bidoni accesi alla porta; la pala eolica è fatta di rottami (gira: è in vivo) */
      A.zona(6, (z) => {
        z.segni({ n: 40, t: 'scuro', lungo: 1, verso: -0.5 }); z.segni({ n: 12, t: 'carta', lungo: 0.5, largo: 0.06 });
        const cont = (o, t) => k.gruppo(o, () => { k.box(2.4, 2.4, 6, { t, linea: 1.3 }); for (let i = 0; i < 7; i++) { k.box(0.06, 2, 0.1, { x: 1.21, y: 0.2, z: -2.6 + i * 0.86, t: 'nero', linea: 0 }); k.box(0.06, 2, 0.1, { x: -1.21, y: 0.2, z: -2.6 + i * 0.86, t: 'nero', linea: 0 }); } k.box(2, 2, 0.06, { y: 0.2, z: 3.02, t: 'nero', linea: 0 }); k.box(0.08, 2, 0.1, { y: 0.2, z: 3.04, t, linea: 0 }); });
        O(1.2, 2.6, { rit: 0.35 }, () => {
          cont({ x: -3.2, ry: PI / 2 }, 'carta/chiaro'); cont({ x: 3, ry: PI / 2 + 0.05 }, 'chiaro/scuro'); cont({ x: -0.4, y: 2.4, z: -0.1, ry: PI / 2 - 0.08, rz: 0.03 }, 'carta/chiaro');
          cont({ x: -7.2, z: 2.6, ry: 0.25 }, 'chiaro/scuro'); cont({ x: 7.4, z: 1.4, ry: -0.5 }, 'carta/chiaro');
          spunzoni(8, 5.6, { x: -0.4, y: 4.8, ry: PI / 2 - 0.08 }); spunzoni(3, 2.2, { x: 4.8, y: 2.4, ry: PI / 2 }); spunzoni(3, 2.2, { x: -5, y: 2.4, ry: PI / 2 }); spunzoni(7, 5.6, { x: -7.2, y: 2.4, z: 2.6, ry: 0.25 }); spunzoni(7, 5.6, { x: 7.4, y: 2.4, z: 1.4, ry: -0.5 });
          // la porta: due battenti di lamiera nera con le punte chiare
          k.box(2.8, 2.6, 0.2, { x: -0.1, z: 1.3, t: 'nero' }); for (let i = 0; i < 6; i++) k.cono(0.18, 1, { x: -1.3 + i * 0.48, y: 1.5, z: 1.4, rx: PI / 2, lati: 4, t: 'carta/chiaro', linea: 0.7 });
          straccio(3.4, { x: -3.6, y: 4.8, z: 0.4 }, 'nero'); straccio(3, { x: 8, y: 2.4, z: 2 }, 'nero');
        });
        bidone(-1.4, 0.2); bidone(3.4, 0);
        // il traliccio della pala
        O(10, -3.8, { rit: 0.4, rz: -0.05 }, () => { k.traliccio(9.4, { w: 0.9, t: 'nero' }); k.box(1, 0.9, 1.8, { y: 9.2, t: 'nero' }); k.sagoma([[0, 0], [1.8, 0.6], [1.8, -1], [0, -0.3]], 0.06, { y: 9.8, z: -0.9, ry: PI / 2, t: 'nero' }); k.box(2, 0.4, 2, { t: 'nero' }); });
        // cavalli di frisia, casse
        [[-4.6, -5.6], [6.4, -7]].forEach(([r, b], i) => O(r, b, { ry: i }, () => { for (let j = 0; j < 3; j++) k.gruppo({ ry: (j * PI) / 1.5 }, () => k.tubo([[-0.8, 0, -0.5], [0.8, 1.4, 0.5]], 0.09, { t: 'nero', lati: 4 })); }));
        z.semina({ n: 5, passo: 1.4, evita: [[...V(1.2, 2.6), 7]] }, (x, y, i, r) => (i % 2 ? k.barile(0.36, { x, z: y, ry: r() * 3, t: 'nero' }) : k.cassa(r.tra(0.6, 0.9), { x, z: y, ry: r() * 3, t: 'carta/chiaro' })));
      });
    },
    vivo(A) {
      const { sin, cos, PI } = Math, L = A.L;
      const m = (i, r, b, o, fn) => { const [x, z] = V(r, b); return A.mobile(i, Object.assign({ x, z, ry: AZ }, o), fn); };
      // il magnete della gru con la sua preda: una carcassa arancio che dondola sopra il piazzale
      const magnete = m(0, 6.6 + GRU[0], 2.4 - GRU[2], { y: GRU[1] }, (k) => { k.tubo([[0, 0, 0], [0, -5.4, 0]], 0.06, { t: 'nero', lati: 3 }); k.prisma(10, 0.5, 1.3, 0.5, { y: -5.9, t: 'nero' }); k.prisma(10, 1.34, 1.34, 0.24, { y: -6.14, t: 'carta/chiaro' }); k.gruppo({ y: -7.2, rz: 0.24, ry: PI / 2 + 0.3, s: 1.15 }, () => { carcassa(k, {}, 'tinta/scuro', 'tinta/scuro'); k.box(1.2, 0.3, 0.1, { y: 0.62, z: 0.72, rx: -0.5, t: 'nero', linea: 0 }); for (const a of [-1, 1]) { k.box(0.08, 0.26, 1.3, { x: a * 0.66, y: 0.64, z: -0.2, t: 'nero', linea: 0 }); for (const b of [-1, 1]) k.prisma(8, 0.34, 0.34, 0.24, { rz: PI / 2, x: a * 0.82 + 0.12, y: 0.06, z: b * 1.1, t: 'nero', linea: 0.6 }); } }); });
      // il camion in bilico sulla punta della campata: cabina di carta col muso nel vuoto, rimorchio arancio, ruote nere
      const camion = m(1, -2.6 + 0.5, 1.8, { y: H + 0.86, ry: AZ + 0.1 }, (k) => k.gruppo({ ry: PI / 2 }, () => {
        k.box(1.9, 0.3, 7.4, { y: 0.5, z: -1.5, t: 'nero' }); k.box(2.1, 2.3, 5.4, { y: 0.8, z: -2.6, t: 'tinta/scuro', linea: 1.4 }); k.box(2.14, 0.5, 5.44, { y: 1.7, z: -2.6, t: 'carta', linea: 0 });
        k.box(2, 1.9, 1.9, { y: 0.6, z: 1.4, t: 'carta/chiaro', linea: 1.4 }); k.box(1.9, 0.3, 1.5, { y: 2.5, z: 1.2, t: 'chiaro/scuro' }); k.box(1.7, 0.7, 0.1, { y: 1.6, z: 2.36, t: 'nero', linea: 0 }); for (const a of [-1, 1]) { k.box(0.1, 0.62, 0.9, { x: a * 1, y: 1.62, z: 1.6, t: 'nero', linea: 0 }); k.box(0.36, 0.3, 0.12, { x: a * 0.72, y: 0.84, z: 2.38, t: 'carta', linea: 0, luce: 1 }); }
        k.box(1, 0.42, 0.1, { y: 0.8, z: 2.36, t: 'nero', linea: 0 }); k.box(2.14, 0.24, 0.24, { y: 0.5, z: 2.4, t: 'nero' }); k.tubo([[0.9, 0.8, 0.3], [0.9, 3.4, 0.3]], 0.09, { t: 'nero', lati: 4 });
        for (const zz of [1.4, -0.8, -3.8, -4.9]) for (const a of [-1, 1]) k.prisma(8, 0.58, 0.58, 0.36, { rz: PI / 2, x: a * 0.9 + 0.18, y: 0.5, z: zz, t: 'nero', linea: 0.8 });
      }));
      // le fiamme in cima alle ciminiere: due lingue incrociate e il cuore bianco
      const fiamme = [[-4.4, 3.6, 9.74, 1.35], [-2.2, 5, 7.74, 1.15], [-5.6, 0.8, 5.94, 0.95]].map(([r, b, y, s]) => m(2, r, b, { y, s, bordo: 1.6, ombra: false }, (k) => { for (const ry of [0, PI / 2]) k.sagoma(FIAMMA, 0.16, { ry, t: 'tinta/chiaro', luce: 1, linea: 1.3 }); k.sagoma(FIAMMA, 0.5, { s: 0.5, t: 'carta', luce: 1, linea: 0 }); })), SC = [1.35, 1.15, 0.95];
      // la pala di rottami: tre pale diverse, una è una portiera
      const pala = m(6, 10.5, -3.8, { y: 9.6 }, (k) => k.gruppo({ z: 1.1 }, () => { k.prisma(8, 0.46, 0.34, 0.5, { rx: PI / 2, t: 'nero' }); k.sagoma([[-0.34, 0], [0.34, 0], [0.6, 2.4], [0.24, 5.6], [-0.24, 5.3]], 0.08, { t: 'carta/chiaro', linea: 1.2 }); k.gruppo({ rz: 2.1 }, () => { k.sagoma([[-0.24, 0], [0.24, 0], [0.34, 2], [1.1, 2.1], [1.2, 4.6], [-0.5, 4.7], [-0.5, 2]], 0.08, { t: 'chiaro/scuro', linea: 1.2 }); k.box(0.9, 0.8, 0.1, { x: 0.36, y: 3.4, t: 'nero', linea: 0 }); }); k.gruppo({ rz: 4.2 }, () => k.sagoma([[-0.3, 0], [0.3, 0], [0.36, 4], [0.8, 4.6], [-0.1, 5], [-0.5, 3.9]], 0.08, { t: 'nero', linea: 1.2 })); }));
      // la spia della bomba: un globo acceso coi raggi, in cima allo stelo, e l'occhio sul fianco
      const spia = m(4, 0.8, 3.2, { ombra: false, bordo: 1 }, (k) => k.gruppo({ y: -0.7, rz: 0.27, rx: 0.1 }, () => { k.sfera(0.62, { y: 11.1, dett: 0, t: 'carta', luce: 1 }); for (let i = 0; i < 8; i++) k.gruppo({ y: 11.1, rz: (i * PI) / 4 }, () => k.sagoma([[-0.09, 0.95], [0.09, 0.95], [0, i % 2 ? 1.6 : 2.1]], 0.05, { t: 'carta', luce: 1, linea: 0 })); k.prisma(8, 0.66, 0.66, 0.08, { rx: PI / 2 - 0.05, x: -0.6, y: 3.2, z: 1.74, t: 'carta', luce: 1, linea: 0 }); k.prisma(8, 0.4, 0.4, 0.08, { rx: PI / 2 - 0.05, x: -0.6, y: 3.2, z: 1.8, t: 'tinta', luce: 1, linea: 0 }); }));
      // l'acqua: sgorga dalla crepa, attraversa la lastra fino al ciglio e cade nel vuoto in una cascata larga
      const e = greto || [-6.6, -4], via = [[0.6, 2.9], [-1.6, 1.6], [-4.2, 0.8], [-5.8, -1.4], e].map((p) => V(...p)), fine = via[via.length - 1];
      A.acqua(5, { corsa: 2.4, toni: ['carta', 'chiaro', 'tinta', 'scuro'] }, (k) => { k.nastro(via, [1.6, 1.5, 1.8, 2.2, 2.6], { alta: 0.08 }); k.chiazza(1.5, { x: via[0][0], z: via[0][1], alta: 0.09 });
        k.gruppo({ x: fine[0], z: fine[1], ry: AZ - 0.25 }, () => k.facce([[[-1.4, 0.08, -0.3], [1.4, 0.08, -0.3], [1.5, -0.6, 0.5], [-1.5, -0.6, 0.5]], [[-1.5, -0.6, 0.5], [1.5, -0.6, 0.5], [1.2, -15, 0.9], [-1.2, -15, 0.9]], [[1.5, -0.6, 0.5], [-1.5, -0.6, 0.5], [-1.2, -15, 0.9], [1.2, -15, 0.9]]], { linea: 0 }));
        const c = V(-0.4, 3.6); k.gruppo({ x: c[0], z: c[1], ry: AZ, s: 1.08 }, () => k.facce([[[-0.3, 0.07, 1.16], [1.5, 0.07, 1.16], [1.4, 1.4, 1.06], [0.9, 2.9, 0.98], [0.5, 2.9, 0.98]]], { linea: 0 })); });
      // gli avvoltoi sopra la città
      const cc = V(1, 8), stormo = A.mobile(3, { x: cc[0], y: 19, z: cc[1], ombra: false }, (k) => { for (let i = 0; i < 5; i++) k.gruppo({ x: 5 + (i % 2) * 2, y: i * 0.7, z: i * 2.2 - 4, ry: 0.4 * i, s: 1.4 }, () => k.facce([[[0, 0, 0], [-1.1, 0.3, -0.25], [-0.2, 0, 0.4]], [[0, 0, 0], [-0.2, 0, 0.4], [-1.1, 0.3, -0.25]], [[0, 0, 0], [1.1, 0.3, -0.25], [0.2, 0, 0.4]], [[0, 0, 0], [0.2, 0, 0.4], [1.1, 0.3, -0.25]]], { t: 'nero' })); });
      M.polvere(L, { tipo: 'brace', n: 130, area: [60, 22, 60], centro: [0, 9, 0], vel: [1.6, 1.1, 0.4], grande: 0.3, toni: ['tinta', 'carta', 'tinta'] });
      let notte = 0;
      return { aggiorna(dt, t) {
        magnete.rotation.z = sin(t * 0.8) * 0.2; magnete.rotation.x = cos(t * 0.55) * 0.08;
        camion.rotation.z = -0.09 + sin(t * 0.9) * 0.09 + sin(t * 2.3) * 0.012; // fa l'altalena sul bordo
        const g = 1 + notte * 0.25; for (let i = 0; i < 3; i++) { const f = fiamme[i], s = SC[i]; f.scale.set(s * (1 + sin(t * 9 + i) * 0.12), s * g * (1 + sin(t * 13 + i * 2) * 0.22), s); f.rotation.y = AZ + sin(t * 2.2 + i * 2) * 0.5; }
        pala.rotation.z = -t * 0.7;
        const q = (t * (1.1 + notte * 1.3)) % 1 < 0.5; spia.scale.setScalar(q ? 1 : 0.001); // di notte batte più in fretta
        stormo.rotation.y = t * 0.2; stormo.position.y = 19 + sin(t * 0.6) - notte * 5;
      }, ora(n) { notte = n; } };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
