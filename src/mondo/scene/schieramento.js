/* Last One Standing — lo schieramento dei concorrenti (src/mondo/scene/schieramento.js).
 * Il confronto all'americana: una parete con le tacche dell'altezza, tagliata dalla luce di una veneziana, e il cast in fila sui
 * gradoni storti. Il colosso è l'OMBRA di chi è scelto: si è staccata dal muro, ci tiene appoggiata una mano aperta e con due dita
 * regge per il filo la lampada da interrogatorio, dritta sulla carta grande. Quando cambia il prescelto la lampada sobbalza e
 * l'ombra scatta in un'altra posa. */
(function (G) {
  'use strict';
  const M = G.LOS_MONDO; if (!M || !M.T) return;
  const { lerp, clamp, E } = M, BUIO = 'nero/nero', OCCHI = { az: 0.26, el: 0.13, r: 69, o: [0.6, 14.4, -3] };
  const PRIMO = [-8.6, 0.35, 8.4], ALTA = 9.8, MURO = -16, FILE = 6, ALZA = 1.5, PASSO = 1.95, FRONTE = 2.6, SALE = 0.05;
  // il bordo dei gradoni: una saetta in pianta, uguale per tutti ma ogni volta un po' più indietro; e tutta la gradinata sale verso destra
  const SAETTA = [[-34, 0.5], [-3.5, 0.6], [4, 2.4], [14.5, -1.9], [24, 0.8], [40, -1.5]];
  const zig = (x) => { for (let i = 1; i < SAETTA.length; i++) { const a = SAETTA[i - 1], b = SAETTA[i]; if (x <= b[0]) return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); } return 0; };
  // un dito nel piano dello schermo: parte da p, gira di "c" a ogni falange; a: angolo di partenza (0 = verso sinistra, + = in giù); dà le tre giunture dopo la nocca
  const dito = (p, a, c, l) => { const q = []; let u = p; for (let j = 0; j < 3; j++) { u = [u[0] - Math.cos(a) * l * [1, 0.82, 0.66][j], u[1] - Math.sin(a) * l * [1, 0.82, 0.66][j], u[2]]; q.push(u); a += c; } return q; };
  // una mano del kit con dita e pollice dati per punti nello spazio di chi la chiama: le punte arrivano dove devono, le nocche le mette il palmo
  const V = (p) => new M.T.Vector3(...p), manoA = (k, o, dita, pol) => { const z = V(o.verso).normalize(), x = V(o.dorso).cross(z).normalize(), y = z.clone().cross(x), b = V(o.polso), loc = (p) => { const d = V(p).sub(b); return [d.dot(x) / o.s, d.dot(y) / o.s, d.dot(z) / o.s]; };
    k.mano(Object.assign({ t: BUIO, lati: 8, dita: dita.map((d, i) => [[[0.36, 0.12, -0.125, -0.355][i] * (o.largo || 1), 0.02, [0.94, 1.02, 0.98, 0.86][i]], ...d.map(loc)]), pollice: pol.map(loc) }, o)); };

  /* ---------- i posti ----------
   * File sfalsate dal gradone basso a quello alto; stanno tutte a destra della carta grande, misurando da dove guarda la camera. */
  const CAM = [OCCHI.o[0] + Math.sin(OCCHI.az) * Math.cos(OCCHI.el) * OCCHI.r, OCCHI.o[2] + Math.cos(OCCHI.az) * Math.cos(OCCHI.el) * OCCHI.r], ca = Math.cos(OCCHI.az), sa = Math.sin(OCCHI.az);
  const vista = (x, z) => { const dx = x - CAM[0], dz = z - CAM[1], f = -(dx * sa + dz * ca); return [(dx * ca - dz * sa) / f, f]; }; // [dove cade di lato, quanto è lontano]
  const VP = vista(PRIMO[0], PRIMO[2]), libero = (x, z) => { const v = vista(x, z); return v[0] - VP[0] > (ALTA * 0.727 * 0.5 + 0.55) / VP[1] + 1.32 / v[1]; };
  function posti(n) {
    const quali = n <= 8 ? [2] : n <= 18 ? [0, 2] : n <= 36 ? [0, 2, 4] : n <= 48 ? [0, 1, 2, 4] : n <= 64 ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5], file = quali.length, out = []; let passo = 3.2;
    for (let giro = 0; giro < 40; giro++, passo *= 0.965) { // si stringe solo se non ci stanno
      const righe = []; let tot = 0;
      for (let f = 0; f < file; f++) { const r = quali[f], l = []; for (let j = -30; j <= 30; j++) { const x = 3.4 + (j + (f % 2) * 0.5) * passo, z = FRONTE - r * PASSO + zig(x) - 1.15, v = vista(x, z)[0]; if (v > 0.322 || !libero(x, z)) continue; l.push([x, r * ALZA + 0.35 + x * SALE, z, Math.abs(v - 0.05)]); } righe.push(l); tot += l.length; }
      if (tot < n && giro < 39) continue;
      const quota = righe.map(() => 0); for (let i = 0, f = 0; i < n; f = (f + 1) % file) if (quota[f] < righe[f].length || tot < n) { quota[f]++; i++; }
      righe.forEach((l, f) => { const s = l.slice().sort((a, b) => a[3] - b[3]).slice(0, quota[f]); while (s.length < quota[f]) s.push(l[s.length % l.length]); s.sort((a, b) => a[0] - b[0]); s.forEach((p) => out.push([p[0], p[1], p[2]])); });
      break;
    }
    return out;
  }

  M.scenario('schieramento', {
    tinta: 43, nebbia: [90, 200, 0, 0], sole: [-0.52, 0.5, 0.69], luna: [-0.52, 0.5, 0.69], ombra: { centro: [0, 8, -3], raggio: 30 }, linea: 2,
    cielo: { disegno: 'vuoto' },
    pose: { base: { o: OCCHI.o, r: OCCHI.r, az: OCCHI.az, el: OCCHI.el, fov: 30, roll: 0, asp: 1.3 }, tutti: { o: [1, 14, -3], r: 76, az: 0.1, el: 0.26, fov: 30, asp: 1.35 } },
    primo: PRIMO, altaPrimo: ALTA, altaPedina: 3.3, posti,
    costruisci(k, S) {
      // LA PARETE — nera; dentro, la finestra di luce: un campo di tinta e le lame della veneziana
      k.gruppo({ z: MURO, rit: 0.1 }, () => {
        k.box(260, 90, 1, { y: -8, z: -0.6, t: 'nero/nero', linea: 0 });
        k.sagoma([[-22.4, -2], [44, -2], [48, 48], [-17.4, 33]], 0.1, { z: 0.02, t: 'tinta/tinta', linea: 0 });
        for (let i = 0; i < 12; i++) { const h = 1.25 + (i % 3) * 0.35, a = 3 + i * 4.7, m = (x) => a - (x + 21) * 0.24, sx = -21.8 + clamp(a, 0, 33) * 0.13; k.sagoma([[sx, m(sx)], [46, m(46) - h * 0.8], [46, m(46) + h * 0.9], [sx + 0.3, m(sx) + h]], 0.1, { z: 0.1, t: 'carta/carta', linea: 0 }); }
        k.sagoma([[-60, -8], [20, -8], [20, 5], [-14, 6.6], [-60, 9]], 0.1, { z: 0.22, t: 'nero/nero', linea: 0 });
      });
      // IL METRO — un righello nero alto come la parete, tacche e numeri giganti
      k.gruppo({ z: MURO + 0.17 }, () => { for (let i = 0; i <= 34; i++) { const g = i % 5 === 0; k.box(g ? 5 : 1.5, g ? 0.42 : 0.2, 0.36, { x: g ? -24.2 : -22.8, y: i, t: 'carta/carta', linea: 0 }); if (g && i) k.box(64, 0.13, 0.36, { x: 10.2, y: i + 0.1, t: 'nero/nero', linea: 0 }); } });
      // I GRADONI — sei blocchi neri a saetta, con la testata tagliata storta; il filo bianco uno sì e uno no, ai piedi delle file
      for (let i = FILE - 1; i >= 0; i--) { const z0 = FRONTE - i * PASSO, y = i * ALZA + 0.35, x0 = -4.6 - i * 1.15 - (i % 2) * 1.5, bordo = [[x0, zig(x0) + z0]].concat(SAETTA.filter((p) => p[0] > x0 + 1).map(([x, z]) => [x, z + z0]));
        k.oggetto({ rz: Math.atan(SALE), rit: 0.2 + i * 0.1 }, () => { k.estrudi([...bordo, [40, MURO + 1], [x0 - 3, MURO + 1]], y, { t: 'nero/nero' });
          if (i % 2 === 0) k.gruppo({ y: y - 0.32 + i * 0.02 }, () => k.estrudi([...bordo.map(([x, z]) => [x, z + 0.14]), ...bordo.slice().reverse().map(([x, z]) => [x, z - 0.2])], 0.4 - i * 0.03, { t: 'carta/carta', linea: 0 })); }); }
      // IL PAVIMENTO — nero, con le lame di luce che arrivano fino alla carta e la pozza della lampada
      k.box(120, 1, 70, { y: -1, z: 18, t: 'nero/nero', linea: 0 });
      k.chiazza(1, { x: PRIMO[0], z: PRIMO[2], y: 0.05, sx: 7.4, sz: 3.6, lati: 13, t: 'carta/carta' });
      for (let i = 0; i < 4; i++) k.macchia([[4 + i * 5.4, 5.4 + i * 0.6], [6.2 + i * 5.4, 5.2 + i * 0.6], [1 + i * 7, 24], [-3 + i * 7, 24]], { t: 'tinta/tinta', alta: 0.03 });
    },
    vivo(S) {
      for (let i = 1; i <= 6; i++) S.scritta(String(i), { x: -27.2, y: i * 5 + 0.2, z: MURO + 0.5, alta: 6.2, tono: i % 2 ? 'carta' : 'tinta', larga: 'condensed' });
      // l'ombra è nera piena, col contorno di tinta: sparisce sulla luce, si legge sul buio
      const ombra = (o, fn) => { const m = S.mobile(Object.assign({ bordo: 2.6 }, o), fn); m.userData.bordo.material.uniforms.uTonoB.value = M.TONI.tinta; return m; };
      // LA MANO SUL MURO — aperta, col braccio che ci si appoggia sopra
      const MM = { x: 17.8, y: 22, z: -14.95, rz: -0.06 }, sul = (p) => new M.T.Vector3(...p).applyEuler(new M.T.Euler(0, 0, MM.rz)).add(new M.T.Vector3(MM.x, MM.y, MM.z)).toArray(), PM = sul([0, -2, 0.05]);
      ombra({}, (k) => { k.membro([[8.6, 16.6, -11.4], [12.6, 17.2, -11], [18.7, 13.9, -9.5], [18.5, 17.3, -12.4], PM], [[3, 3], [3.1, 2.9], [2.35, 2.25], [1.75, 1.65], [1.16, 1]], { t: BUIO, lati: 10, n: 4 });
        manoA(k, { polso: sul([0, -1.35, 0]), verso: [0.06, 1, 0], dorso: [0, 0, 1], s: 3.5, largo: 1.14, grosse: 1.3 }, [[-1.6, 1.8, 2.02, 1.9], [-0.55, 2.2, 1.7, 2.25], [0.6, 2.1, 1.42, 2.1], [1.6, 1.5, 1.08, 1.7]].map(([x, y, a, l]) => dito([x, y - 0.4, -0.15], a - Math.PI, 0.03, l).map(sul)), dito([-0.9, -0.9, 0.05], -0.35, -0.2, 2).map(sul));
        k.arto([[18.02, 18.45, -13.65], [17.72, 19.5, -14.75]], [[1.72, 1.6], [1.78, 1.5]], { t: 'carta/carta', lati: 10 }); });   // il polsino della camicia abbraccia manica e mano
      // IL CORPO — cappotto a spalle larghe, piegato verso la carta; bavero alzato, camicia e cravatta
      const N = 18, giro = (rx, rz, y, on) => Array.from({ length: N }, (_, i) => { const a = (i / N) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [s * rx, y + (on ? on(s, c) : 0), c * rz]; });
      const corpo = ombra({ x: 13, y: 2, z: -12 }, (k) => { k.gruppo({ x: -13, y: -2, z: 12 }, () => {
        k.arto([[14.5, 1, -13.1], [13.6, 6, -13.1], [11, 12, -12.4], [8.6, 16.6, -10.7], [6.4, 19.6, -9.4]], [[8, 2.4], [7, 2.6], [6.6, 3.1], [6.7, 3.4], [2.5, 2.2]], { t: BUIO, lati: 10, su: [0, 0, 1] });
        k.membro([[7.4, 16.2, -10.2], [5.6, 18.8, -8.9], [4.4, 21.9, -7.9]], [[2.4, 2.2], [1.75, 1.7], [1.7, 1.65]], { t: BUIO, lati: 10, su: [0, 0, 1] });   // il collo sta col corpo: la testa ci gira sopra
        k.gruppo({ x: 6.2, y: 18.6, z: -9, rz: 0.36, ry: -0.5 }, () => k.pelle([giro(2.7, 2.5, -1.4), giro(3.5, 3.2, 1.4, (s, c) => -c * 1.7), giro(3.1, 2.8, 1.3, (s, c) => -c * 1.7), giro(2.3, 2.1, -1.2)], { t: BUIO }));
        k.gruppo({ x: 6.5, y: 15.6, z: -6.3, rz: 0.4, rx: 0.2, ry: -0.12 }, () => { const orlo = (s, z) => [[-1.8, 1.5], [1.8, 2.2], [0.1, -3]].map(([x, y]) => [x * s, y * (y < 0 ? s : 1), z]); k.pelle([orlo(1.1, 0.1), orlo(1.25, -0.9), orlo(1.4, -3)], { t: BUIO }); k.sagoma([[-1.8, 2.7], [1.8, 2.7], [0.1, -3]], 0.3, { t: 'carta/carta', linea: 0 }); k.sagoma([[-0.5, 2.6], [0.5, 2.6], [0.28, 1.7], [0.55, -1.4], [0.06, -2.7], [-0.45, -1.4], [-0.28, 1.7]], 0.3, { z: 0.14, t: 'nero/nero', linea: 0 }); }); }); });
      // LA TESTA — profilo tagliato con l'accetta, tesa larga; una lama di luce le scopre soltanto gli occhi
      const testa = ombra({ x: 4.2 - 13, y: 20.4 - 2, z: -7.6 + 12, dove: corpo }, (k) => {
        const an = (y, w, f, g, b) => [[0, f], [w * 0.3, g], [w * 0.74, g - 0.55], [w, 0.2], [w * 0.86, -1.5], [w * 0.42, b], [-w * 0.42, b], [-w * 0.86, -1.5], [-w, 0.2], [-w * 0.74, g - 0.55], [-w * 0.3, g]].map(([x, z]) => [x, y, z]);
        k.pelle([an(-0.2, 1, 2.3, 2.2, -0.2), an(0.5, 1.5, 3.1, 2.7, -1.2), an(1.2, 1.9, 2.4, 2.3, -2), an(1.55, 2, 3, 2.4, -2.2), an(1.85, 2.05, 2.7, 2.35, -2.3), an(2.1, 2.15, 4.9, 2.4, -2.4), an(3.6, 2.35, 3.05, 2.2, -2.6), an(4.05, 2.45, 3.4, 2.95, -2.7), an(5.6, 2.4, 2.6, 2.4, -2.6)], { t: BUIO });
        k.pelle([an(2.75, 2.29, 4.2, 2.42, -2.52), an(3.62, 2.4, 3.14, 2.32, -2.66)], { t: 'carta/carta', linea: 0, luce: 1 });
        k.arto([[0, 4.3, 2.7], [0, 3.3, 3.2], [0, 2.3, 4.2]], [[0.42, 0.5], [0.34, 0.5], [0.4, 0.5]], { t: BUIO, su: [0, 0, 1], lati: 6 });
        for (const s of [-1, 1]) k.sagoma([[s * 0.34, 2.98], [s * 0.7, 2.86], [s * 1.5, 3.3], [s * 1.62, 3.62], [s * 0.34, 3.2]], 0.5, { z: 2.24, ry: s * 0.32, t: 'nero/nero', linea: 0 });
        k.gruppo({ y: 4.9, rx: -0.06 }, () => { const o = (s, c) => s * s * 1.1 - Math.max(0, c) * 0.7; k.pelle([giro(2.4, 2.7, 0.2), giro(4.7, 5.5, 0.1, o), giro(4.6, 5.4, -0.2, o), giro(2.4, 2.7, -0.2)], { t: BUIO });
          k.pelle([giro(2.75, 3.05, 0), giro(2.7, 3, 1.1)], { t: 'tinta/tinta', linea: 0.6 }); k.pelle([giro(2.7, 3, 1.05), giro(2.5, 2.9, 2.6), giro(1.9, 2.6, 3.7).map(([x, y, z]) => [x * (z > 0 ? 0.72 : 1), y + (z < 0 ? 0.35 : -0.1), z]), giro(0.5, 1.7, 3.1)], { t: BUIO }); });
      });
      // IL BRACCIO — regge il filo con due dita
      const braccio = ombra({ x: 4 - 13, y: 15.6 - 2, z: -8 + 12, dove: corpo }, (k) => { const GM = { x: -7, y: 6, z: 12.8, s: 0.86, rz: 0.1 }, qua = (p) => k.punto(GM, p), PL = qua([0.5, -0.75, 0]);
        k.membro([[3.6, 0.8, -2.4], [0.4, 0.3, 0.2], [-5.4, -2, 6], [-6.1, 2.4, 10.4], PL], [[2.9, 2.8], [2.9, 2.7], [2.35, 2.2], [1.75, 1.65], [1.02, 0.95]], { t: BUIO, lati: 10, n: 4 });
        manoA(k, { polso: [PL[0] - 1.2, PL[1] + 0.36, PL[2]], verso: [-1, 0.36, 0], dorso: [0.15, 0.55, 0.83], s: 3, largo: 1.12, grosse: 1.18 }, [[0.55, 0.5, 0.62, 1], [0.12, 0.34, 0.2, 1.08], [-0.3, 0.22, -0.4, 1.02], [-0.72, 0.12, -1, 0.84]].map(([a, c, z, l], i) => dito([-3, 0.3 + i * 0.12, z * 1.2], a, c, 2 * l).map(qua)), [[-2.3, -2.3, 1], [-4, -2.9, 0.9], [-5.1, -3.2, 0.7]].map(qua));
        k.arto([[-6.32, 3.45, 11.25], [-6.55, 4.45, 12.15]], [[1.66, 1.56], [1.62, 1.5]], { t: 'carta/carta', lati: 10 }); });
      // LA LAMPADA — appesa alle dita
      const filo = 4.6, lampada = S.mobile({ x: -7 - 4.55, y: 6 - 3, z: 12.8 + 0.6, dove: braccio, bordo: 2.4 }, (k) => { k.tubo([[0, 0.3, 0], [0, -filo, 0]], 0.12, { t: 'carta/carta', lati: 4 });
        k.gruppo({ y: -filo }, () => { k.prisma(8, 0.55, 0.45, 1, { t: 'nero' }); k.tornito([[3.1, -2.3], [2.9, -1.9], [1.3, -0.6], [0.6, 0.2]], 12, { t: 'carta/tinta' }); k.prisma(12, 3.12, 3.12, 0.3, { y: -2.5, t: 'nero' }); k.sfera(1.15, { y: -2.5, t: 'carta/carta', linea: 0.6, luce: 1 }); }); });
      const luce = S.fascio({ da: [0, 0, 0], a: [PRIMO[0], 0, PRIMO[2]], r1: 2.6, r2: 7.6, tono: 'carta', forza: 0.9, dietro: 3 }), v = new M.T.Vector3();
      // le pose dell'ombra: testa (su-giù, giro, piega), corpo (piega), braccio (alza)
      const POSE = [[0.2, -1.16, 0.04, 0, 0], [0.14, -0.2, 0.17, -0.035, 0.03], [0.3, 0.62, -0.1, 0.05, -0.05]], ora = POSE[2].slice(); let p = 2, colpo = 9, si = false, moto = null;
      return {
        scelto(c) { si = c; colpo = 0; p = (p + 1) % POSE.length; const da = ora.slice(), a = POSE[p]; if (moto) moto.ferma(); if (M.ridotto) { a.forEach((x, i) => (ora[i] = x)); return; } moto = M.anima({ ms: 520, ease: E.kick }, (k) => { for (let i = 0; i < 5; i++) ora[i] = lerp(da[i], a[i], k); }); },
        aggiorna(dt, t) {
          colpo += dt; const e = Math.exp(-colpo * 1.5), g = Math.sin(t * 0.9) * 0.05 + Math.sin(colpo * 7) * e * 0.34;
          corpo.rotation.z = ora[3] + Math.sin(t * 0.4) * 0.012; testa.rotation.set(ora[0] + Math.sin(t * 0.33) * 0.05, ora[1] + Math.sin(t * 0.21) * 0.12, ora[2] + Math.sin(t * 0.27) * 0.03, 'YXZ');
          braccio.rotation.z = ora[4] + Math.sin(t * 0.5) * 0.014; lampada.rotation.z = g - braccio.rotation.z - corpo.rotation.z; lampada.rotation.x = Math.cos(t * 0.7) * 0.04;
          lampada.updateWorldMatrix(true, false); v.set(0, -filo - 2.4, 0).applyMatrix4(lampada.matrixWorld); luce.da.copy(v); luce.a.set(PRIMO[0] + g * 12, 0, PRIMO[2]); luce.forza(si ? 0.85 - e * 0.5 * (Math.sin(colpo * 60) > 0 ? 1 : 0) : 0.3);
        },
      };
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
