# Il mondo 3D

Il sito non è una pagina che scorre con dentro delle immagini: è **un mondo solo, a tutto schermo**, in cui si viaggia.
Ogni sezione è un *luogo*; cambiare sezione è un volo di camera; i menu sono testi e lastre storte appoggiati sopra al
mondo. Il riferimento di stile sono i menu della serie Persona (vedi `look-persona.md`): ne prendiamo il coraggio, non i
marchi. Niente loghi, caratteri, personaggi, motivi riconoscibili di Atlus, mai.

## 1. Come deve apparire

**Un manifesto stampato in tre dimensioni.** Ogni fotogramma, fermato, deve reggere come illustrazione.

- **Un colosso per luogo.** Ogni posto è dominato da **un corpo solo, gigantesco**, che sta dietro all'isola e si muove piano: un drago che
  la avvolge, un astronauta che ci si aggrappa, un titano che esce da sotto la città. È lui che si ricorda; il resto gli fa da scala.
- **Una cosa sola per zona, fuori misura**: un carrello della spesa alto come un palazzo, un libro grande come una casa. Mai una raccolta
  di oggettini.
- **Il dettaglio sta attaccato alle cose grandi.** Tre livelli: *grande* (il gigante), *medio* (le parti che spiegano com'è fatto: giunti, cornici,
  cuciture, bulloni, scalini), *piccolo* (i segni d'uso: crepe, toppe, ruggine, edera). Vive sui giganti, dove toccano terra e sui bordi delle
  lastre; mai sparso a caso. Strizzando gli occhi si devono vedere ancora le stesse masse.
- **Sei toni e basta**: nero, scuro, tinta, chiaro, carta, cielo. La tinta è quella dell'arena; tutto il resto è nero e
  carta. Niente colori fuori tavolozza (le uniche eccezioni sono le foto dei concorrenti e il filo del colore di squadra).
- **Luce netta**: ogni faccia è in luce o in ombra; nelle luci radenti i due toni si mescolano a **retino**. Le ombre
  portate disegnano: sono lunghe, piatte, scure.
- **Inchiostro**: bordo nero attorno alle forme, più spesso da vicino. Le sagome si leggono prima dei dettagli.
- **Masse**: grandi zone di nero e grandi zone chiare una contro l'altra. Se tutto è a metà tono, è sbagliato.
- **Storto e tagliente**: poligoni pochi e voluti, angoli vivi, proporzioni esagerate (tetti troppo grandi, torri che
  pendono, corni giganti). Niente low-poly carino e tondeggiante, niente forme generiche.
- **Notte e giorno** sono due stampe della stessa scena: di notte i toni scendono e le finestre si accendono.

## 2. Pezzi e file

| File | Cosa fa |
|---|---|
| `src/vendor/three.js` | three.js r187 ridotto all'osso (si rigenera con `tools/three/crea.mjs`) |
| `src/mondo/00-nucleo.js` | tela, qualità, animazioni a tempo, tavolozza, camera e «finestra», viaggi, effetti a tutto schermo |
| `src/mondo/10-inchiostro.js` | materiali, ombre, cielo, acqua, stampe, parole giganti, polveri |
| `src/mondo/20-kit.js` | il banco di lavoro: forme base e pezzi pronti |
| `src/mondo/30-arena.js` | l'isola spezzata: lastre, passaggi, piazze, ora, meteo, inquadrature |
| `src/mondo/35-scena.js` | i luoghi che non sono arene: banco comune, fasci di luce |
| `src/mondo/40-pedine.js` | i concorrenti come sagome di carta; la figura grande da palco |
| `src/mondo/arene/<id>.js` | lo scenario di ogni arena |
| `src/mondo/scene/<nome>.js` | lo scenario degli altri luoghi: isola (home), schieramento (concorrenti), podio (esito), sala (trofei) |
| `src/mondo/60-luoghi.js` | che cosa succede in quei luoghi: chi c'è, chi è scelto, chi ha vinto |
| `src/mondo/70-regia3d.js` | la diretta: dalle fasi della partita ai movimenti nel mondo |
| `src/mondo/80-viaggio.js` | le transizioni tra sezioni |
| `src/mondo/85-targhe.js` | i nomi delle zone sopra la scena: elementi della pagina, usati sia dal 3D sia dalle stampe |
| `src/mondo/90-ponte.js` | il collegamento con l'interfaccia (`window.LOS_PONTE`) |
| `src/mondo/95-stampe.js` | che cosa si vede quando il 3D manca o è spento (vedi la sezione 9) |
| `tools/mondo/prova.html` | banco di prova: un luogo solo, a un istante scelto (parametri in cima al file) |
| `tools/mondo/stampe.mjs` | rifà le stampe di `assets/stampe` |
| `tools/mondo/banco.js` | fa girare in Node i file veri del mondo, con un orologio e una scheda video finti |
| `tools/test-mondo.js` | costruisce tutti i luoghi in Node e controlla che siano d'accordo con il gioco |
| `tools/test-regia.js` | gioca partite intere sul banco e controlla che la scena torni sempre con la partita |

**La finestra.** L'interfaccia segna con `data-finestra` il rettangolo che lascia libero; la camera inquadra il soggetto lì
dentro, il resto della tela mostra quello che c'è attorno. Su telefono la finestra è la fascia alta dello schermo.

**Ripiego.** Senza WebGL2, o con la grafica spenta, `LOS_MONDO.attivo` è falso, la pagina ha la classe `senza-mondo` e al
posto del 3D c'è una stampa dello stesso luogo (sezione 9). Con il movimento ridotto il mondo resta, ma fermo: si ridisegna
solo quando cambia qualcosa. La grafica si sceglie dal cubo in alto a destra: piena, leggera, spenta.

Su una macchina lenta il motore scende da solo di qualità (`M.livello` da 3 a 0, evento `los:qualita`). Misura i fotogrammi a
finestre di 1,2 secondi e lascia fuori i momenti in cui si costruisce un luogo o si viaggia. `M.giudica(stato, secondi)` decide
senza effetti, quindi si prova senza browser: scende di un gradino (o in fondo, se va malissimo), torna su se scendere non è
servito (una batteria o uno schermo fermi a 30) o se la fatica è passata. Se nemmeno il gradino più basso basta, il 3D si spegne
(`M.lento`), compaiono le stampe e un avviso dice come riaccenderlo. Il livello raggiunto resta in `los-grafica-auto` per tre
giorni (uno, se si è spento). Chi sceglie dal cubo decide lui: da quel momento il motore può scendere di qualità, ma non spegnersi.
Dove non c'è scheda video e disegnerebbe il processore (`M.finta`: SwiftShader, llvmpipe…) il 3D non parte proprio: subito le stampe.

**Quando non si vede.** `M.copri(true)` dice che una finestra copre tutto lo schermo (sul telefono succede con le schede): il
disegno si ferma e riparte, con mezzo secondo di riposo, a `M.copri(false)`. Lo comanda `90-ponte.js`. Allo stesso modo il mondo
si ferma con la scheda nascosta: le animazioni si chiudono al loro arrivo, nessuna resta a metà.

**Costruire prima.** Un luogo si costruisce la prima volta che serve (da 0,3 a 1 secondo). Per non farlo durante il viaggio, si
comincia appena il puntatore o il fuoco si posa su una voce che ci porta, e nei momenti morti.

## 3. Lo scenario di un'arena

Un'arena è un'**isola spezzata**, come quella del logo: ogni zona del gioco è una lastra sospesa, separata dalle altre da una
fessura e unita da passerelle e scale (le mette il motore). Quando una zona chiude, la sua lastra crolla nel vuoto.

```js
LOS_MONDO.arena('classico', {
  terra: 'chiaro/scuro', bordo: 'carta/tinta', fianco: 'scuro/nero', fianco2: 'tinta/scuro', // toni comuni: luce/ombra
  sentiero: 'nero', ponte: 'carta/scuro', segno: 'nero',      // tratteggio, passerelle, anello a terra delle piazze
  cielo: { disco: [0.5, 0.2, 0.2], disegno: 'raggi' },        // sole o luna [x, y, raggio] (x: ±0.8, y: ±0.5; 0 = centro); disegno: raggi | fasce | righe | vuoto | lama | cerchi | sbarre | macchie | scacchi
                                                              // con dipinto: null il cielo è solo grafico; piega regola gli ultimi cinque (vedi 10-inchiostro.js)
  sole: [0.62, 0.62, 0.34], luna: [-0.5, 0.62, 0.5],          // direzione della luce di giorno e di notte
  pose: { base: { o: [0, -0.4, 0], r: 84, az: 0.5, el: 0.5 } },
  zone: [ { alta: 1.2, terra: 'carta/tinta', piazza: [-0.6, 0.6, 3.4] }, … ], // nell'ordine delle zone del gioco
  costruisci(k, A) { A.zona(0, (z) => { … }); … },
  vivo(A) { …; return { aggiorna(dt, t) {}, ora(notte) {}, meteo(nome, aggiungi) {} }; },
});
```

**Funi e bandiere.** Le passerelle sono appese a due pali con le bandierine: `fune` è l'altezza dei pali (5,6 se non si dice),
`bandiere` i toni delle bandierine, in ordine.

**La pelle dell'arena.** Ogni ambiente sceglie i suoi materiali e i suoi passaggi con un nome, o con una funzione dalla stessa firma (elenchi in cima a
`30-arena.js`): `m` e `mFianco` materia di sopra e del taglio · `passerella` (assi tronchi pietre luce grata righelli libri ossa lamiere asfalto schede) ·
`cammino` (tratti orme sassi frecce gomme strisce luci binari gocce) · `appesi` alle funi (bandierine lanterne panni fogli neon ossa gomme cartelli) ·
`orlo` del bordo (ciuffi erba mattoni colature piastre bulloni spuntoni luci) · `sotto` la lastra (radici tubi tondini ossa cavi travi putrelle cristalli
libri matite cassetti) con `quantiSotto` · `scheggia(k, r, i)` i frammenti che galleggiano · `fondoPiazza: { t, m }`. `m`, `mFianco`, `orlo`, `sotto`,
`sentiero`, `fondoPiazza` valgono anche per una zona sola.

**L'orizzonte.** `cielo.profilo` (pini grattacieli montagne guglie mesa palme cupole sventrati tetti) mette dietro all'isola tre file di sagome che
scorrono a velocità diverse; `cielo.orizzonte: [quota, grandezza, valle]` le regola (di base −0.13, 0.26, 0.12); un quarto numero da 0 a 1 schiarisce la fila davanti, quando il nero pieno pesa troppo.

**Zone.** `alta` quota della lastra (da −2 a +8: le differenze di quota fanno la scena) · `terra`, `bordo`, `fianco`, `segno`
toni propri · `piazza: [dx, dz, raggio]` dove si mettono le pedine, dal centro della zona (raggio 2,3–3,6) · `peso` positivo
allarga la lastra, negativo la rimpicciolisce (da −60 a +60) · `c: [x, z]` sposta il centro (i confini cambiano: le zone
collegate dal gioco devono restare confinanti) · `cartello` altezza dell'etichetta · `lato`, `sguardo`, `distanza` per
correggere l'inquadratura ravvicinata.

**`A.zona(i, fn)`** lavora dentro una lastra: `x`,`z` partono dal suo centro, `y = 0` è il terreno. La funzione riceve `z`:
- `z.poligono`, `z.raggio`, `z.piazza` `[x, z, r]`, `z.dentro(x, z, margine)`
- `z.semina({ n, r, passo, margine, evita: [[x, z, r]…], quinta, piazza, sentieri, se }, (x, z, i, rnd) => …)` sparge cose nella
  lastra, fuori dalla piazza e dai sentieri. **`quinta: true`** per tutto ciò che è alto: resta dietro o ai lati della
  piazza e non copre le pedine.
- `z.segni({ n, t, lungo, largo, verso })` tratti di pennello sul terreno: le superfici grandi e chiare non restano vuote.

**`vivo(A)`** le cose che si muovono:
- `A.mobile(i, { x, y, z, ry, s, bordo, ombra }, (k) => …)` → maglia da animare (pale, treni, insegne). Con `i = -1` sta nel mondo.
- `A.acqua(i, { toni: [base, seconda, schiuma, ombra], corsa }, (k) => k.nastro(…) o k.chiazza(…))` acqua, lava, melma.
- `A.scritta(i, 'HOTEL', { x, y, z, ry, rx, alta, tono, larga })` parole sulle facciate o a terra (solo parole nostre).
- `M.polvere(L, { tipo, n, area, centro, vel, grande, toni, dove: A.gruppi[i] })` fumo, scintille, foglie. Tipi: neve pioggia brace
  foglie fogli lucciole bolle pixel schegge coriandoli. Il meteo di base lo mette già il motore guardando il nome.
- In `aggiorna` niente oggetti nuovi a ogni fotogramma: si cambiano `position`, `rotation`, `scale`.

## 4. Il kit

Tono: `'luce/ombra'` (`'carta/tinta'`, `'chiaro/scuro'`, `'tinta/nero'`, `'nero'`…). Opzioni di ogni pezzo: `x y z rx ry rz s sx sy sz t
linea luce vento`. `linea: 0` toglie il bordo (dettagli piatti e piccoli), `luce: 1` si accende di notte, `vento` 0–3.

**Materie.** `m: 'nome'` su un pezzo o un gruppo (si eredita; `'liscia'` la toglie) incide a inchiostro la superficie: `legno assi pietra mattoni roccia erba terra
asfalto piastrelle lamiera tegole stoffa sabbia circuiti vetro pelo scritta squame tratti ruggine cartone moquette foglie finestre strati grata neve parquet
ghiaia muscolo oro`. È un disegno nello shader (`TRAME` in `10-inchiostro.js`): non costa triangoli, segue la faccia, svanisce da lontano (nel campo lungo le trame delle zone si diradano a retino e restano le masse), sparisce al
livello di qualità 0. `finestre` di notte si accende. Volti, dischi e qualche grande campitura restano lisci: servono a far respirare.

- `k.oggetto({ x, z, ry, s, t }, () => …)` un oggetto intero: **spunta dal terreno tutto insieme** dal suo punto d'appoggio. Usalo
  per ogni cosa. `k.gruppo(…)` sposta e basta.
- Forme: `box(w, h, d)` · `tronco(wBase, dBase, wCima, dCima, h)` · `prisma(lati, r1, r2, h)` · `cono(r, h)` · `cilindro(r, h)` ·
  `falda(w, d, h)` tetto · `cuneo(w, h, d)` · `sfera(r)` · `roccia(r)` · `tornito([[r, y]…], lati)` · `estrudi([[x, z]…], h)` ·
  `sagoma([[x, y]…], spessore)` disegno verticale · `tubo([[x, y, z]…], r)` (r anche a elenco) · `anello(r, sp)` · `arco(w, h, sp)` ·
  `scala(w, h, d, n)` · `facce([[[x, y, z]…]…])` poligoni a mano (antiorari visti da fuori).
- Corpi: `arto([[x, y, z]…], raggi, { su, lati })` una membra che segue i punti (un raggio per punto, oppure `[largo, spesso, giro]`; raggio
  quasi zero = punta) · `pelle([[[x, y, z]…]…], { aperta })` una pelle tesa su anelli di punti, per teste, busti, elmi ·
  `fette([[y, rx, rz, cx, cz]…], n, { pieno, tono })` una figura tagliata in lastre staccate.
- Braccia e mani: `membro(punti, raggi, { n, su, lati })` un arto tutto d'un pezzo, con la curva morbida per spalla, gomito e polso
  (niente due cilindri accostati) · `mano({ polso, verso, dorso, s, lato, dita: [indice…mignolo], pollice, apre, t, unghie, finite })` una mano
  intera: il palmo nasce dentro il polso e le dita dentro il palmo; ogni dito è una chiusura da 0 a 1 oppure i suoi punti ·
  `punto(o, [x, y, z])` dove sta, visto da fuori, un punto di un gruppo messo con `o`: serve a far finire un braccio proprio sulla sua mano.
- Giunture: chi arriva entra in chi riceve di almeno mezzo raggio, coi diametri simili; un salto si copre con una cosa vera (polsino,
  ghiera, bracciale). La scena si gira a mano a 360°: un colosso deve reggere da ogni lato, non solo dalla posa di base.
- Stoffa viva: `S.telo({ nu, nv, forma(u, v, t, p), tono, rovescio, spessore })` → `{ mesh, aggiorna(t) }`, per sciarpe, mantelli, onde
  (nelle arene `M.telo(A.L, …)`).
- A terra: `macchia([[x, z]…])` · `chiazza(r)` · `nastro([[x, z]…], w)` · `corona(r1, r2, a0, a1)`.
- Pronti: `pino(h)` `chioma(h)` `secco(h)` `palma(h)` `cespuglio(r)` `casa({ w, d, h })` `palazzo({ w, d, h, accese })` `torre(r, h, { merli })`
  `colonna(r, h, { rotta })` `traliccio(h)` `cassa(s)` `barile(r)` `tenda(w, h)` `lapide()` `lampione(h)` `bandiera(h)` `recinto(pts, { h, buchi })`
  `muro(pts, h, sp, { merli })` `finestre(w, h, { nx, ny, accese })`.
- Da dettaglio (10–100 triangoli): `placca(w, h, d)` `segno([[x, y]…])` `borchie(a, b, n)` `rampicante(h)` `ragnatela(s)` sulle facce; `crepa(s)` `pozza(r)`
  `macerie(r, n)` `ciuffo(h)` `fungo(h)` `foglio(s)` `tombino(r)` a terra; `cavo(a, b, giu)` `catena(a, b, giu)` `tubatura(pts, r)` tese; `libro` `candela`
  `bottiglia` `cartello(h, { forma })` `osso` `teschio` `catasta(n, w, h, d)`.
- Una faccia doppia (davanti e dietro coincidenti) vuole `linea: 0`, altrimenti esce nera.
- `k.rnd()` caso ripetibile (`.tra(a, b)`, `.int(a, b)`, `.scegli([…])`): mai `Math.random`.

La base di ogni forma poggia a `y = 0`; `z` positivo è «davanti». Le pedine sono alte circa 2 (fino a 4 da lontano).

**Le pedine.** La carta è uguale ovunque; il resto lo decide l'arena (`CORREDI` in `40-pedine.js`): quattro corredi ritagliati nel cartone, uno a testa (arco,
torcia, ali da drago, antenne, chiave inglese…), infilati dietro alla carta così non coprono mai volto e nome, e una basetta con il disegno del
pavimento e l'anello del colore di squadra.

## 5. Regole di composizione

1. **Si riconosce in un secondo, da lontano e in piccolo.** Prima il colosso (la testa sopra l'isola, contro il disco del cielo), poi
   **un oggetto gigante per zona**. Il colosso sta dietro (`-x -z`, la camera base guarda da `az` 0,62) e non passa mai davanti a una pedina.
2. **Le pedine si vedono sempre.** Dall'inquadratura base, davanti alla piazza solo cose basse. Le cose alte dietro (`quinta`).
3. **Dietro alto, davanti basso.** Le lastre lontane dalla camera salgono, quelle vicine scendono: il palco si apre.
4. **Zone vicine, terreni diversi.** Alterna carta, nero, tinta, scuro: le lastre si devono distinguere a colpo d'occhio.
5. **Una diagonale che guida** (una strada, un binario, una frana, un fulmine) e un disco nel cielo che la bilancia.
6. **Il vuoto conta.** Un terzo di ogni lastra resta libero, con solo segni a terra.
7. **Qualcosa si muove sempre**, poco e con carattere: una cosa grande e lenta, due piccole.
8. Numeri: al massimo 32.000 triangoli per arena, costruzione sotto i 600 ms, non più di 8 parti mobili.

## 6. Gli altri luoghi

Isola, schieramento, podio e sala si scrivono come le arene, con `LOS_MONDO.scenario(nome, def)`: `costruisci(k, S)` per le parti
ferme (il kit lavora in coordinate del mondo, si comincia da `k.oggetto`), `vivo(S)` per quelle mobili. `S` offre gli stessi
aiuti di `A`, senza il numero di zona: `S.mobile({ x, y, z, ry, s, dove }, k => …)` (`dove`: un'altra maglia o un gruppo a cui
appenderla: figure articolate), `S.gruppo({ x, y, z })`, `S.acqua(o, fn)`, `S.scritta('TESTO', o)`, `S.polvere(o)`, e
`S.fascio({ da, a, r1, r2, tono, forza })` → `{ da, a, forza(v), tono(n) }`, un fascio di luce a retino.

`pose` sono le inquadrature che il sito chiama per nome: `o` punto guardato, `r` distanza, `az` ed `el` angoli, `fov`, `roll` inclinazione,
`asp` proporzione minima da tenere dentro la finestra (più è grande, più la camera si allarga su schermi stretti).

| Luogo | Pose | Che cosa deve dichiarare lo scenario |
|---|---|---|
| `isola` | `base` (prima vista), una per voce del menu: `gioca` `cast` `arena` `riprendi` `festa` `trofei`, e `giu1` `giu2` `giu3` mentre si scorre | `vivo` restituisce `lumi(vivi, tot, appenaSpento)`: 24 lumi, uno per concorrente della partita dimostrativa |
| `schieramento` | `base`, `tutti` | `posti(n)` → n posizioni `[x, y, z]` per le sagome (da 1 a 60 e oltre), `primo` dove sta la carta grande di chi è scelto, `altaPrimo`, `altaPedina`; `vivo` può avere `scelto(si)` |
| `podio` | `base`, `larga`, `basso` | `gradini` fino a 5 posizioni per chi vince (la prima è il vincitore), `caduti(n)` posizioni per chi è caduto, `altaFigura`, `altaCarta` |
| `sala` | `base` | `altaInsegna`, facoltativo `posto(d)` → `{ p, s, ry }`: dove sta l'insegna a distanza `d` da quella scelta; `vivo` può avere `scelto(preso)` |

## 7. La diretta

`70-regia3d.js` traduce una partita già calcolata in movimenti: non decide nulla, racconta. A ogni fase le pedine vanno nella
loro zona, poi la camera va a vedere i fatti uno per uno.

- **Il proscenio.** Prima di stringere su un fatto, `proscenio()` prova nove angoli e due distanze e sceglie quello da cui i
  protagonisti si vedono: `A.quota(x, z)` dice a che altezza è il terreno, `A.coperta(x, y, z, az, el)` se c'è qualcosa davanti.
- **`mira`.** Se malgrado questo qualcosa si mette in mezzo, attorno alla mira della camera la geometria si buca a retino:
  dietro si continua a vedere chi agisce.
- **La folla.** Con molti presenti, chi non c'entra col fatto si dissolve finché la camera è vicina.
- **I caduti.** Nella fase del bilancio la luna si alza dietro all'isola e i volti ci salgono sopra, uno per colpo di cannone, ognuno
  con il suo taglio rosso.
- **Chi arriva prima del tempo.** Avanti veloce, salti sulla linea del tempo, un tocco su una zona: la scena si mette in pari
  (`concludi`, `pareggia`) prima di fare altro. La terra è quella di fine fase, chi doveva cadere è caduto, le strisce d'allarme
  sono spente. Vale per ogni cosa nuova: un'animazione della regia parte da `dopo()` o da `M.anima`, mai da un timer suo.
- **Zone che precipitano.** `A.allarme(i, v)` accende le strisce, `A.chiudi(i, { subito })` la fa cadere. Una scena per zona alla
  volta: quella nuova ferma quella vecchia. Una zona già chiusa non si allarma più.
- **`R.zona(z)`** lascia la camera a chi guarda senza fermare la fase; **`R.lascia()`** quando si esce dalla pagina.
- **L'ultima inquadratura.** Finita l'ultima fase la camera scende su chi ha vinto, da solo sull'isola, con i coriandoli.
- **Che cosa dice alla pagina** (eventi su `document`): `los:caduto { id, fase }` quando qualcuno cade davvero in scena (il
  contatore scala lì, non prima), `los:stato { fase }` quando la scena salta a uno stato senza raccontarlo, `los:momento
  { ev, ms, occhi }` quando inizia un fatto (il cartello in basso, e per i duelli la fascia con gli occhi).
- **Che cosa ascolta**: `LOS_PONTE.fase(sim, i, o)`, `LOS_PONTE.evento(ev, o)` per tornare su un fatto, `LOS_PONTE.zona(i)`.

### I viaggi

`80-viaggio.js` tiene i tempi (sono scritti in cima al file) e il movimento comune dei pezzi. La **figura** di ogni destinazione,
quello che attraversa lo schermo, sta nel manifesto: `window.LOS_VIAGGI[sezione] = { entra(strato, v), esce(strato, v), via(pezzo,
i, v), pezzo(pezzo, i, v) }` (`src/manifesto/06-viaggi.js`). `v` è `{ a, da, dir, h, parola, n, gioca }` e ogni moto passa da
`v.gioca(elemento, fotogrammi, opzioni)`, così un tocco ferma tutto. Quello che manca lo mette il viaggio comune.

## 8. Le fotografie

`LOS_PONTE.ritratto({ scena, … })` scatta una foto del mondo fuori dallo schermo, a qualunque misura, e restituisce una tela (o
niente, se il 3D non c'è: chi la usa ha sempre un disegno di riserva). Serve alla locandina e alle cartoline. `scena` è `podio`
(chi ha vinto), `arena` (con `arena: id`) o `sala` (con `trofeo: id`). Si possono dare `w`, `h`, `posa`, `notte` (0–1) e `tinta` (0–360).

`LOS_MONDO.ritratto` è lo strato sotto: in più accetta `grigi: true` (i sei toni in scala di grigi), `punti` (la grana del retino) e
`segna: [[x, y, z]…]`, punti del mondo di cui restituisce la posizione nella foto in `tela.segni`.

## 9. Le stampe

Chi non ha il 3D non vede un sito più povero, vede **la stampa dello stesso posto**. `tools/mondo/stampe.mjs` fotografa i quattordici
luoghi in scala di grigi (`assets/stampe/<luogo>.webp`) e segna dove stanno le zone, la carta grande, i gradini del podio e il
trofeo (`segni.json`). Il foglio di stile li tinge: `hard-light` sulla tinta della pagina, un velo moltiplicato per la notte. Così
quattordici immagini bastano per qualunque arena, tema e ora.

`95-stampe.js` ascolta le stesse chiamate del ponte e compone la stampa nella finestra libera come farebbe la camera: si
avvicina alla zona scelta, ci appoggia sopra la carta del concorrente, chi ha vinto, il trofeo, i volti sotto alle targhe, i caduti.
Sotto al foglio c'è il suo riflesso, così il terreno continua anche in una finestra più alta.

Nel file portatile entrano solo i quattro scenari, piccoli (`<luogo>-p.webp`): le arene usano il loro dipinto, virato nella tinta.

**Quando uno scenario cambia, le stampe vanno rifatte**: `node tools/build.js`, poi `node tools/mondo/stampe.mjs <cartella
node_modules con playwright-core> [nome,nome…]`, poi di nuovo la build.

## 10. Provare

Il banco disegna un luogo senza il resto del sito. Con un server statico sulla cartella del progetto:
`/tools/mondo/prova.html?luogo=arena:fantasy&pedine=24&notte=1&zona=3&meteo=pioggia`. Tutti i parametri sono in cima al file.

`node tools/test-mondo.js` costruisce tutto in Node, senza scheda video: controlla che ogni arena abbia le stesse zone e gli stessi
passaggi del gioco, che triangoli e parti mobili restino sotto i limiti della sezione 5 e che senza WebGL2 nessuna chiamata si
blocchi. Il tempo di costruzione lo stampa soltanto: dipende dal computer.

`node tools/mondo/giunture.js [luogo…] [--zone]` controlla le giunture dei colossi in cinque istanti dell'animazione: segnala i pezzi
che non toccano il corpo (STACCATO) e gli arti che finiscono con la faccia tagliata in vista (MONCONE), con file e riga. Quello che è
voluto si dichiara sul pezzo o sul gruppo: `libero: 1` (un satellite, dei fogli in volo) o `aperto: 1` (una manica vuota); un'arena
fatta apposta di fette mette `fessura` nella sua definizione. `test-mondo.js` pretende zero difetti.

`node tools/test-regia.js [partite] [seme]` fa girare la diretta vera sul banco (`tools/mondo/banco.js`): partite intere con mosse
a caso (avanti veloce, passi indietro, salti, cambi di pagina, zone toccate, schede aperte) e alla fine di ogni mossa i conti
devono tornare: chi è vivo sta nella sua zona, chi è caduto non c'è, le zone chiuse sono giù, niente allarmi rimasti accesi.

Nel banco si accende `window.LOS_MONDO_PROVA`: gli errori degli shader si vedono in console. Sul sito resta spento, perché il
controllo ferma la scheda grafica a ogni programma nuovo.
