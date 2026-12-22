// La regia 3D della diretta sotto le dita di chi guarda: si torna indietro mentre l'isola crolla, si legge durante il cartello, si
// tocca una zona, si esce a metà di un primo piano. Alla fine il mondo deve essere quello della fase in pagina.
const assert = require('node:assert/strict'), { banco, partita, temi } = require('./mondo/banco.js');
let fatti = 0; const test = async (nome, fn) => { await fn(); fatti++; console.log('OK: ' + nome); };
const morti = (ph) => ph.events.reduce((a, e) => a + e.deaths.length, 0), caduti = (B) => B.eventi.filter((e) => e.n === 'los:caduto').length;
const conLuogo = (ph, f) => ph.events.find((e) => !e.note && e.place && e.place.zone != null && (!f || f(e)));
const cerca = (f, tema) => { for (let k = 0; k < 90; k++) { const S = partita({ theme: tema || temi[k % temi.length].id, seme: 'r' + k, n: 24 }), i = f(S); if (i > 0) return [S, i]; } throw new Error('nessuna partita adatta'); };
const inPiedi = (R) => [...R.P.tutte.values()].filter((a) => a.vista && a.viva).map((a) => a.id);
// apre la diretta su una fase, già ferma
async function diretta(S, i, o) { const B = banco(o); B.P.vista('diretta', { arena: S.theme }); B.P.fase(S, i, {}); await B.scorri(1500); B.eventi.length = 0; return B; }
const terra = (B, ph, dove) => { const A = B.M.qui.arena, giu = new Set(ph.snap.closed || []); A.gruppi.forEach((g, z) => { assert.equal(g.visible, !giu.has(z), dove + ': zona ' + z + (giu.has(z) ? ' ancora in piedi' : ' sparita')); if (!giu.has(z)) { assert.equal(A.stato.uZone.value[z].x, 0, dove + ': zona ' + z + ' storta'); assert.ok(A.stato.uZone.value[z].z < 0.01, dove + ': strisce accese sulla zona ' + z); } }); };

(async () => {
  const [S, m] = cerca((s) => s.phases.findIndex((p, q) => q > 1 && p.kind !== 'fallen' && s.phases[q - 1].kind !== 'fallen' && conLuogo(p, (e) => e.deaths.length) && conLuogo(p, (e) => !e.deaths.length))), ph = S.phases[m];
  const [F, f] = cerca((s) => { const c = (s.spatial.closures || []); return c.length > 2 && conLuogo(s.phases[c[0].ph]) && s.phases[c[0].ph + 1] ? c[0].ph : -1; }), [Q, d] = cerca((s) => s.phases.findIndex((p, q) => q > 0 && p.kind === 'dis' && (p.affectedZones || []).length > 0 && conLuogo(p) && s.phases[q + 1]));

  await test('indietro mentre l\'isola crolla: le zone tornano, anche nella partita dopo', async () => {
    const B = await diretta(F, f - 1); B.P.fase(F, f, { avanti: true }); await B.scorri(4200); B.P.fase(F, f - 1, {}); await B.scorri(6000); terra(B, F.phases[f - 1], 'indietro');
    const N = partita({ theme: F.theme, seme: 'nuova', n: 12 }); B.P.fase(N, 0, { nuova: true }); await B.scorri(9000); terra(B, N.phases[0], 'partita nuova'); assert.deepEqual(B.errori, []);
  });
  await test('le zone chiuse precipitano anche se si legge, si tocca una zona o si corre avanti', async () => {
    for (const [nome, fai] of [['si legge', (P) => P.evento(conLuogo(F.phases[f]), {})], ['si tocca una zona', (P) => P.zona(0)], ['si corre avanti', null]]) {
      const B = await diretta(F, f - 1); B.P.fase(F, f, { avanti: true, ritardo: 1500 }); await B.scorri(2300); if (fai) fai(B.P); else B.P.fase(F, f + 1, { avanti: true }); await B.scorri(12000); terra(B, F.phases[fai ? f : f + 1], nome); assert.deepEqual(B.errori, []);
    }
  });
  await test('le strisce d\'allarme del disastro si spengono sempre', async () => {
    for (const [ms, fai] of [[3200, (P) => P.evento(conLuogo(Q.phases[d]), {})], [2000, (P) => P.fase(Q, d + 1, { avanti: true })], [9000, () => {}]]) { const B = await diretta(Q, d - 1); B.P.fase(Q, d, { avanti: true }); await B.scorri(ms); fai(B.P); await B.scorri(4000); terra(B, Q.phases[d], 'dopo ' + ms + ' ms'); }
  });
  await test('leggere durante il cartello fa solo partire prima la fase: nessuna morte va persa', async () => {
    const B = await diretta(S, m - 1); B.P.fase(S, m, { avanti: true, ritardo: 1150 }); await B.scorri(700); assert.equal(B.P.evento(conLuogo(ph), {}), true); await B.scorri(12000);
    assert.equal(B.M.qui.regia.fase, m); assert.equal(caduti(B), morti(ph)); assert.deepEqual(inPiedi(B.M.qui.regia).sort(), ph.snap.alive.slice().sort());
  });
  await test('una zona toccata sposta soltanto la camera', async () => {
    for (const ms of [300, 1700, 2600]) { const B = await diretta(S, m - 1); B.P.fase(S, m, { avanti: true, ritardo: ms === 300 ? 1150 : 0 }); await B.scorri(ms); B.P.zona(2); await B.scorri(12000); assert.equal(caduti(B), morti(ph), 'toccata a ' + ms + ' ms'); assert.equal(B.M.qui.regia.su, 2); assert.equal(B.M.qui.regia.attesa.length, 0); }
    const B = banco(); B.P.vista('diretta', { arena: S.theme }); B.P.fase(S, 0, { nuova: true }); await B.scorri(1200); B.P.zona(2); await B.scorri(16000); assert.equal(B.M.qui.regia.fase, 0, 'toccata durante l\'arrivo'); assert.equal(caduti(B), morti(S.phases[0]));
  });
  await test('indietro subito dopo una morte: chi è vivo si vede', async () => {
    const B = await diretta(S, m - 1); B.P.fase(S, m, { avanti: true }); for (let k = 0; k < 800 && !caduti(B); k++) await B.passo(20); const id = B.eventi.find((e) => e.n === 'los:caduto').d.id; await B.scorri(300); B.P.fase(S, m - 1, {}); await B.scorri(2500);
    const a = B.M.qui.regia.P.una(id); assert.ok(a.vista && a.viva && a.taglio === 0, id); assert.deepEqual(inPiedi(B.M.qui.regia).sort(), S.phases[m - 1].snap.alive.slice().sort());
  });
  await test('rivedere una morte e guardare subito altro: chi è morto non resta in piedi', async () => {
    const morte = conLuogo(ph, (e) => e.deaths.length), altro = conLuogo(ph, (e) => !e.deaths.length); for (const fai of [(P) => P.evento(altro, {}), (P) => P.zona(1), () => {}]) { const B = await diretta(S, m); B.P.evento(morte, { rifai: true }); await B.scorri(300); fai(B.P); await B.scorri(6000); assert.deepEqual(inPiedi(B.M.qui.regia).sort(), ph.snap.alive.slice().sort()); }
  });
  await test('chi sta cadendo non fa altri gesti: finisce di cadere e sparisce', async () => {
    for (const gesto of ['sobbalza', 'colpisci', 'affonda']) {
      const B = await diretta(S, m), P = B.M.qui.regia.P, [id, altro] = ph.snap.alive; P.spezza(id); await B.scorri(200); P[gesto](id, gesto === 'colpisci' ? P.una(altro) : gesto === 'affonda' ? altro : {}); await B.scorri(4000);
      assert.equal(P.una(id).vista, false, gesto + ': è rimasto a metà'); assert.deepEqual(B.errori, []);
    }
  });
  await test('dopo «I caduti» la camera scende subito dal cielo', async () => {
    const [C, c] = cerca((s) => s.phases.findIndex((p, q) => p.kind === 'fallen' && (p.deaths || []).length && s.phases[q + 1])); const B = await diretta(C, c); const L = B.M.qui, cielo = L.camera.p.o[1], terra0 = L.pose.base.o[1]; assert.ok(L.regia.alto && cielo > terra0 + 0.5, 'camera a ' + cielo); // ogni arena ha la sua quota di base
    B.P.fase(C, c + 1, { avanti: true }); await B.scorri(1300); assert.equal(L.regia.alto, null); assert.ok(L.camera.p.o[1] < terra0 + (cielo - terra0) * 0.25, 'camera a ' + L.camera.p.o[1]);
  });
  await test('la partita finisce sul vincitore, coi coriandoli; tornando indietro spariscono', async () => {
    const u = S.phases.length - 1, B = await diretta(S, u - 1); B.P.fase(S, u, { avanti: true }); await B.scorri(16000); const R = B.M.qui.regia; assert.equal(R.festa.userData.quanta, 1); assert.ok(B.M.qui.camera.p.o[1] < 8); assert.equal(R.P.una(S.winners[0]).eT, 1);
    B.P.fase(S, 2, {}); await B.scorri(2000); assert.equal(R.festa.userData.quanta, 0); assert.ok([...R.P.tutte.values()].every((a) => a.spento < 0.01));
  });
  await test('uscire durante un primo piano e rientrare: la scena è in ordine', async () => {
    const B = await diretta(S, m); B.P.evento(conLuogo(ph, (e) => !e.deaths.length), { rifai: true }); await B.scorri(1600); B.P.vista('cast', { arena: S.theme }); await B.scorri(1500); B.P.vista('diretta', { arena: S.theme }); B.P.fase(S, m, {}); await B.scorri(3000); const R = B.M.qui.regia;
    assert.equal(R.su, null); assert.ok([...R.P.tutte.values()].every((a) => a.spento < 0.01)); R.posti.forEach((p, id) => { const a = R.P.una(id); assert.ok(Math.hypot(a.x - p.p[0], a.z - p.p[2]) < 0.1, id + ' fuori posto'); });
  });
  await test('dalla diretta alla pagina dell\'arena la camera torna larga', async () => {
    const B = await diretta(S, 2), L = B.M.qui; B.M.posa(L.arena.inquadra(0, { r: 60 }), { ms: 700 }); await B.scorri(280); B.P.vista('arena', { arena: S.theme }); await B.scorri(4000); assert.ok(Math.abs(L.camera.p.r - L.pose.base.r) < 0.5, 'distanza ' + L.camera.p.r); assert.equal(L.regia.sim, null);
  });
  await test('un\'arena tolta libera anche le tavole dei volti', async () => {
    const B = await diretta(S, 3); let via = 0; const R = B.M.qui.regia; R.P.atlante.t.addEventListener('dispose', () => via++); B.P.vista('home', {}); await B.scorri(3000); B.M.libera('arena:' + S.theme); assert.equal(via, 1);
  });
  await test('sul telefono, dietro a una finestra, il mondo non si disegna', async () => {
    const B = banco({ w: 390, h: 844 }); B.P.vista('home', {}); await B.scorri(800); B.finestra(true); await B.scorri(900); const a = B.conti.render; await B.scorri(2000); assert.equal(B.conti.render, a); B.finestra(false); await B.scorri(300); assert.ok(B.conti.render > a);
    const C = banco(); C.P.vista('home', {}); await C.scorri(800); C.finestra(true); await C.scorri(900); const b = C.conti.render; await C.scorri(500); assert.ok(C.conti.render > b, 'sul computer la finestra lascia vedere il mondo');
  });
  await test('movimento ridotto: si ridisegna quando cambia l\'inquadratura, e la scena girata torna a posto', async () => {
    const B = banco({ ridotto: true }); B.P.vista('home', {}); await B.scorri(1000); const a = B.conti.render; await B.scorri(500); assert.equal(B.conti.render, a, 'a riposo non si disegna'); B.P.menu('cast'); await B.scorri(300); assert.ok(B.conti.render > a);
    const t = { classList: { add() {}, remove() {} }, setPointerCapture() {}, closest: () => t }, e = (type, x) => B.doc.dispatchEvent({ type, target: t, pointerId: 1, clientX: x, clientY: 300, button: 0 }); e('pointerdown', 600); for (let k = 1; k < 12; k++) { e('pointermove', 600 - k * 15); await B.scorri(20); } assert.ok(Math.abs(B.M.qui.camera.mano.az) > 0.3); e('pointerup', 420); await B.scorri(300); assert.equal(B.M.qui.camera.mano.az, 0);
  });
  await test('la partita che va da sola: tutte le morti si vedono prima che la fase finisca, a ogni velocità', async () => {
    let viste = 0; for (let k = 0; k < 5; k++) {
      const X = partita({ theme: temi[k].id, seme: 'auto' + k, n: 24 }), B = await diretta(X, 0);
      for (let i = 1; i < X.phases.length; i++) { const q = X.phases[i], tempo = [500, 1700, 2300, 3800, 7000][(i + k) % 5]; B.eventi.length = 0; B.P.fase(X, i, { avanti: true, tempo }); await B.scorri(tempo); if (q.kind !== 'fallen' && morti(q)) { viste++; assert.equal(caduti(B), morti(q), X.theme + ' fase ' + i + ' in ' + tempo + ' ms'); assert.deepEqual(inPiedi(B.M.qui.regia).sort(), q.snap.alive.slice().sort()); } }
      assert.deepEqual(B.errori, []);
    } assert.ok(viste > 15, 'fasi con morti: ' + viste);
  });
  await test('le partite salvate prima delle zone vanno in scena lo stesso', async () => {
    const V = partita({ theme: S.theme, seme: 'vecchia', n: 16, mapVersion: 0 }); assert.equal(V.spatial, undefined);
    const B = banco(), box = B.doc.createElement('div'), cerca0 = B.doc.querySelector; B.doc.querySelector = (s) => (s === '#zoneTag' ? box : cerca0(s)); B.P.vista('diretta', { arena: V.theme }); B.P.fase(S, 1, {}); await B.scorri(1500);
    for (const i of [2, 3, 4]) { B.P.fase(V, i, { avanti: i > 2 }); await B.scorri(9000); assert.deepEqual(inPiedi(B.M.qui.regia).sort(), V.phases[i].snap.alive.slice().sort(), 'fase ' + i); } assert.deepEqual(B.errori, []);
  });
  await test('la zona scelta vale finché la camera è lì: dopo Avanti o un fatto riletto si riparte da zero', async () => {
    const B = await diretta(S, m - 1); B.P.zona(2); assert.equal(B.P.stato.zona, 2); B.P.fase(S, m - 1, {}); assert.equal(B.P.stato.zona, 2, 'ridisegnare il testo non cambia la scelta'); B.P.fase(S, m, { avanti: true }); assert.equal(B.P.stato.zona, null); B.P.zona(1); B.P.evento(conLuogo(ph), {}); assert.equal(B.P.stato.zona, null);
  });
  await test('mosse a caso: alla fine il mondo è quello della fase in pagina', async () => {
    let s = 7919; const r = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }, int = (a, b) => a + Math.floor(r() * (b - a + 1)), quante = +(process.argv[2] || 10);
    for (let q = 0; q < quante; q++) {
      const X = partita({ theme: temi[q % temi.length].id, seme: 'f' + q + (process.argv[3] || ''), n: [6, 12, 24][q % 3] }), fine = X.phases.length - 1; let i = int(0, fine - 1); const B = await diretta(X, i), mosse = ['messa ' + i];
      for (let k = 0; k < 9; k++) {
        const x = r(); if (x < 0.5) { if (i < fine) { i++; const t = X.phases[i].kind; B.P.fase(X, i, { avanti: true, ritardo: t === 'dis' ? 1350 : t === 'd' ? 1150 : 0, tempo: [0, 0, 3800, 1700][int(0, 3)] }); mosse.push('avanti ' + i + ' ' + t); } }
        else if (x < 0.65) { if (i) { i--; B.P.fase(X, i, {}); mosse.push('indietro ' + i); } } else if (x < 0.72) { i = int(0, fine); B.P.fase(X, i, {}); mosse.push('salto ' + i); }
        else if (x < 0.86) { const l = X.phases[i].events.filter((e) => !e.note); if (l.length) B.P.evento(l[int(0, l.length - 1)], r() < 0.3 ? { rifai: true } : {}); mosse.push('legge'); } else if (x < 0.93) { B.P.zona(r() < 0.3 ? null : int(0, B.M.qui.arena.lastre.length - 1)); mosse.push('zona'); }
        else { B.P.vista('cast', { arena: X.theme }); await B.scorri(700); B.P.vista('diretta', { arena: X.theme }); B.P.fase(X, i, {}); mosse.push('esce e rientra'); }
        const ms = [120, 400, 900, 1600, 3000][int(0, 4)]; await B.scorri(ms); mosse.push('…' + ms);
      }
      await B.scorri(12000); const R = B.M.qui.regia, p = X.phases[i], dove = X.theme + ' #' + q + ': ' + mosse.join(' '); assert.deepEqual(B.errori, [], dove); assert.equal(R.fase, i, dove); terra(B, p, dove);
      assert.deepEqual(inPiedi(R).sort(), p.snap.alive.slice().sort(), dove); assert.equal(R.attesa.length, 0, dove); assert.equal([...R.P.tutte.values()].filter((a) => a.vista && !a.viva).length, 0, dove + ' · qualcuno è rimasto a metà');
      R.posti.forEach((t, id) => { const a = R.P.una(id); if (!(R.fuori && R.fuori.has(id))) assert.ok(Math.hypot(a.x - t.p[0], a.z - t.p[2]) < 0.3, dove + ' · ' + id + ' fuori posto'); });
    }
  });
  console.log('Regia 3D: ' + fatti + ' prove'); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
