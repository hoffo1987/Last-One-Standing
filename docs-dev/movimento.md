# Il movimento

Nel sito ogni cambio di stato è un colpo di stampa: tre lastre (nero, tinta, carta) arrivano da lati diversi, si schiantano **fuori
registro** e dopo un istante scattano a posto. Prima del colpo c'è silenzio. Ogni sezione ha poi un gesto solo, suo. Il riferimento
sono i menu della serie Persona, di cui prendiamo i **principi** e non l'aspetto: niente rosso e nero, niente lettere ritagliate da
giornale, niente forme riconoscibili. Questo documento dice le regole, dove sta il codice e che cosa succede in ogni momento.
Per le forme vedi `manifesto.md`, per il mondo in 3D `mondo-3d.md`.

## Le regole

1. **Mai una dissolvenza.** Una cosa arriva da un posto e sbatte in un altro. Il testo è pieno dal primo fotogramma: si taglia o cade,
   non sfuma.
2. **Si entra veloci e si frena** (`--e-fuori`), **si esce accelerando** (`--e-dentro`), **si rimbalza solo su un impatto** (`--e-colpo`).
3. **Anticipo, colpo, assestamento**: un cenno di 40–80 ms, uno scatto di 120–260, un assestamento di 100–200.
4. **Una massa per volta.** Si muovono poche lastre grandi, non tanti pezzetti; quello che è figura va a scatti (`steps()`), quello che si
   legge scorre o sta fermo.
5. **Si risponde entro 100 ms** al tocco. Le entrate durano 250–500 ms, un momento di regia al massimo 1,2 s.
6. **I viaggi tra le sezioni durano circa 1,4 s**: più corti sono già stati provati e si perdevano.
7. **Dopo il colpo tutto sta fermo.** Il moto continuo c'è solo dove racconta qualcosa, lento, su un pezzo per schermata.
8. **Tutto si salta, niente blocca**: chi tocca a metà vede subito il risultato giusto, senza strati rimasti in mezzo.
9. **Passando col mouse niente si sposta e niente viene coperto.** Cambia la cornice, subito.
10. **Col movimento ridotto le forme restano e il movimento no** (`99-fermo.css`): il contenuto cambia di netto.
11. **Mai più di tre lampi al secondo**, mai scosse di tutta la pagina, mai sfocature o bagliori.
12. **Si muove solo quello che costa poco**: `transform`, `translate`, `rotate`, `scale`, `clip-path`, `opacity`. Pochi elementi grandi.

## Dove sta il codice

| Che cosa | Dove |
|---|---|
| Il motore dei moti del mondo (camera, colpi, tagli, scosse) | `src/mondo/00-nucleo.js` (`M.anima`, `M.effetti`), `70-regia3d.js`, `90-ponte.js` |
| I viaggi tra le sezioni: tempi, ordine, salto | `src/mondo/80-viaggio.js` |
| I viaggi tra le sezioni: la figura di ogni destinazione, il menu | `src/manifesto/06-viaggi.js` e `.css` |
| La prima apertura e il sipario | `src/manifesto/05-apertura.css` e `.js` |
| La regia di ogni schermata | i fogli `*-moto.css`, con la regia scritta in testa, e i `.js` accanto, che mettono solo classi e decorazioni |
| Lettere dei titoli, dadi, conteggi, scoppi, coriandoli | `src/anim.js` (`kinetic`, `dice`, `countTo`, `domBurst`, `confetti`), disegnati da `02-effetti.css` |
| I cartelloni a tutto schermo della diretta | `src/palco.js` (`dayBoard`, `disBoard`, `finBoard`, `killCut`), disegnati da `78-cartelloni.css` |

La posa finale sta sempre nel foglio di impaginazione: se si toglie un foglio `*-moto` il sito è identico, solo fermo.

## Che cosa succede

| Momento | Durata | Regia |
|---|---|---|
| Ogni viaggio | 1,4 s | Una massa presa dal posto dove si arriva chiude lo schermo (330 ms), il nome ci si stampa in tre lastre (a registro a 440), la pagina cambia sotto a 430, si legge fino a 800, poi la massa se ne va col suo gesto |
| Verso i concorrenti | 1,4 s | La veneziana della sala interrogatori: otto stecche si girano e chiudono la vista, e si riaprono dall'altra parte |
| Verso l'arena | 1,4 s | Sette frammenti dell'isola si incastrano da fuori, poi precipitano uno alla volta |
| Verso la diretta | 1,4 s | Il conto alla rovescia: una lancetta spazza lo schermo, 3, 2, 1, in onda; la stessa lancetta lo cancella |
| Verso l'esito | 1,4 s | Cinque dita salgono e si chiudono sullo schermo, poi si aprono a ventaglio. Alla prima vittoria restano chiuse: il buio è della cerimonia |
| Verso i trofei | 1,4 s | Si spegne la luce: il cerchio di una torcia scorre sul nome, poi si spalanca sulla sala |
| Verso la home | 1,4 s | La folla arriva dai due lati e fa muro, poi cadono tutti tranne uno |
| Una voce del menu | 0,25 s | La lastra si stampa fuori registro e va a posto; il mondo dietro si volta verso quella voce |
| Scelgo un concorrente | 0,5 s | Lo scatto: scheda e sala in negativo per 80 ms, il nome in tre lastre, l'asticella del metro sale e tira su le dieci barre |
| Genera il cast | 0,7 s | Ogni riga è un fascicolo intero buttato sul tavolo; un cartello col numero riempie la scheda |
| Aggiungo, elimino | 0,2–0,35 s | Chi entra viene schedato (telo con le tacche, negativo, positivo), chi esce si abbatte di piatto e le file scorrono |
| Passo al prossimo | 0,6 s | Il cartello col numero riempie la scheda, sta fermo, viene sfilato |
| Scelgo un'arena | 0,44 s | Il nome è fatto di lastre grandi come mezza scena: si schiantano, stanno ferme, precipitano nella loro misura; dietro cambia il mondo |
| Avvia | 0,35 s, poi il viaggio | Il pulsante si schiaccia, 90 ms di silenzio, il colpo, due ganasce chiudono lo schermo e restano chiuse fino al conto alla rovescia (`los:cover`) |
| La guida | 0,3 s | Ogni capitolo è fatto di lastre su un cardine: girano una dietro l'altra |
| Avanti di una fase | 0,4 s | Cambio di canale: la pagina si spezza in due fasce che scappano ai lati, sotto c'è il numero della fase, enorme, col titolo in tre lastre; indietro è lo stesso film al contrario |
| La partita va da sola | quanto dura la fase | Sulla lastra AVANTI gira la lancetta del conto alla rovescia (`data-ms` del pulsante); tutte le morti si vedono prima che la fase finisca |
| Una riga del racconto | 0,23–0,35 s | La testina la stampa da sinistra. Ogni famiglia ha un gesto: l'uccisione è una lastra rossa tagliata in due, la morte una saracinesca, il tradimento due metà che non combaciano, il dono un pacco, l'alleanza un incastro, il mentore una freccia, la regia un monitor che si accende |
| Cade qualcuno | 0,56 s | La lastra col numero vecchio diventa rossa, cede, resta appesa a un angolo e cade; nel mondo la pedina si spezza in due |
| Nuovo giorno | 1,5 s | Un monolite cade in piedi, la luna gli passa dietro; la lapide col numero vecchio cade di faccia e dal botto è giorno |
| Disastro | 1,7 s | L'inquadratura si inclina, col mondo dietro; il titolo scivola giù a blocchi, si incastra, poi frana; nel mondo una zona sprofonda |
| Scontro finale | 1,9 s più 60 ms a testa | I superstiti salgono neri, silenzio, si apre una fessura di luce sola: si vedono gli occhi |
| Colpo decisivo | 1,6 s | Due volti si avvicinano a scatti, silenzio, un taglio: metà di chi cade scivola via e nel vuoto rosso c'è scritto che cosa è stato |
| I caduti della giornata | 1,2 s | Le lapidi si piantano una alla volta, silenzio, un colpo solo le segna tutte; nel cielo i volti passano davanti alla luna |
| La prima vittoria | 3,2 s | Buio: due mani chiuse. Una feritoia, dentro solo gli occhi di chi ha vinto; a 1,4 s le dita si spalancano (1,05 s se vince una squadra o nessuno), il nome si stampa largo quanto lo schermo e cade al suo posto, i numeri cadono come pesi e contano da quando toccano terra |
| Tornare sull'esito | 0,5 s | Una spinta sola, niente cerimonia |
| Scendendo nell'esito | sotto 0,7 s l'uno | Un gesto a capitolo: il podio è un montacarichi, i premi uno schiaffo sul tavolo, i momenti due strattoni, il grafico una frana, la classifica un mazzo pareggiato, la locandina un'affissione |
| Scelgo un trofeo | 0,64 s | Il cono di luce cerca nel buio: il nome si vede solo dove passa, poi si stampa. Se è chiuso la luce si ferma a metà e un lucchetto resiste a due strattoni (0,76 s) |
| Trofei, album, record | 0,56 s | Un disco di luce si stringe sulla linguetta scelta, sta fermo, si spalanca sulla pagina nuova; le cifre dei record girano su rulli |
| Trofeo vinto | circa 3,3 s | L'allarme: due riflettori si incrociano e si fermano sul trofeo, piombano tre lastre. Aspetta la fine di cartelloni e cerimonie |
| Giorno e notte | 0,6 s | Una lama in diagonale passa sulla pagina; la luce del mondo cambia con lei |

Mentre un cartellone copre la diretta il titolo della fase aspetta (`--dopo`) ed entra subito dopo.

Il suono cade sul colpo, non prima: il timbro quando il titolo tocca terra, la lama quando taglia. Alla prima vittoria il brano parte
in anticipo perché la sua prima botta (a 1,3 s dall'inizio) coincida con le mani che si aprono: chi cambia quei tempi deve spostare anche
le chiamate a `sfx.play('victory', …)` in `ui.js` e il timbro in `51-gloria.js`.

## Aggiungere un momento

1. Si scrive la regia in testa al foglio `*-moto` della schermata: che cosa succede, in che ordine, in quanti millisecondi.
2. Si anima dal foglio, partendo dalla posa finale che c'è già. Un elemento già inclinato si muove con `translate`, `rotate`, `scale`
   o con WAAPI `composite: 'add'`, altrimenti perde la sua inclinazione.
3. Se servono pezzi in più si usano `::before` e `::after`; se non bastano, un elemento `aria-hidden` messo e tolto dal `.js` accanto.
4. Un colpo importante passa anche dal mondo: `LOS_MONDO.effetti.scossa(0…1)`, `.colpo({x, y, forza})`, `.taglio({x, y, angolo, ms})`.
5. Si prova toccando tre volte di fila a 80 ms, sul telefono, in chiaro, col movimento ridotto e con la grafica spenta.

## Da dove vengono queste idee

Le fonti le abbiamo lette attraverso la ricerca web.

| Principio osservato | Fonte | Come lo usiamo |
|---|---|---|
| Ogni menu è un programma a sé con la sua regia; l'interfaccia non è secondaria alla grafica | Hashino, in [PC Gamer](https://www.pcgamer.com/games/rpg/persona-series-director-says-atluss-flashy-menus-are-actually-really-annoying-to-design) e [Kotaku](https://kotaku.com/-metaphor-refantazio-persona-5-menu-ui-hashino-1851667088) | Sei viaggi diversi, uno per sezione, e una regia scritta per ogni momento |
| All'inizio era illeggibile: lo stile si è piegato alla leggibilità | Hashino, ibid. | Dopo il colpo tutto sta fermo; il testo è leggibile entro 260 ms e sta sempre su una lastra piena |
| Un solo colore d'accento; linee centrali che guidano lo sguardo; l'informazione importante sempre dalla stessa parte | Atlus al CEDEC+KYUSHU 2017, in [Siliconera](https://www.siliconera.com/?p=668266) | La tinta dell'arena più nero e carta; le diagonali portano dal volto al nome e dal nome al comando |
| La schermata del calendario mostra la data vecchia, la cambia, poi tiene ferma la nuova | Studio della transizione di giorno, [itch.io](https://itch.io/blog/533534/making-ui-come-to-life-study-of-persona-5) | Il cartellone del giorno: la lapide col numero vecchio cade di faccia e scopre il nuovo, che resta fermo |
| L'animazione 2D copre i punti deboli della scena; un fotogramma di passaggio nasconde il cambio | New Frame Plus, «The Overwhelming Style of Persona 5's All-Out Attacks» ([discussione](https://www.resetera.com/threads/new-frame-plus-the-overwhelming-style-of-persona-5s-all-out-attacks.255144/)) | La pagina e il mondo cambiano mentre la figura del viaggio li copre; sui colpi veri un fotogramma a due toni |
| Tempi di uscita leggermente diversi rendono la scena viva | New Frame Plus, ibid. | Le tre lastre di una stampa partono da lati diversi e non arrivano mai nello stesso istante |
| Il menu di Persona 3 Reload nasce da un tema e lo esprime nel movimento | Kumagai a Famitsu, in [Automaton](https://automaton-media.com/en/news/20240207-26873/) | Il tema è la stampa a tre inchiostri: lastre, fuori registro, silenzio prima del colpo |
| Ogni pezzo entra a strati | [Jiaxin Wen](https://jiaxinwen.wordpress.com/2017/04/27/the-ui-design-of-persona-5/) | Ogni lastra arriva con la sua ombra di tinta un attimo dopo |

## Asset dipinti

Gli asset sono montati in `assets/fx/`. Gli originali (nero su bianco) sono stati trasformati in maschere trasparenti: il colore lo mette il foglio di stile con la tinta dell'arena.

- **Pennellate** (`pennellata-1…4.webp`): i fondi dipinti. I viaggi non le usano più: le loro figure sono disegnate in codice.
- **Sigilli** (`sigillo-<arena>.webp`): filigrana dell'arena, usata solo dalle regole di base in `src/style.css`.
- **Grana** (`grana.webp`): la puntinatura della carta, pronta in `--fx-grana` (oggi nessun foglio la usa).

Le maschere chiedono la stessa origine: nel file portatile sono incorporate e funzionano sempre; il sito le carica dal suo dominio. Se non si possono caricare (per esempio aprendo `docs/index.html` da disco), restano le forme del foglio di stile.

Qui sotto i prompt usati, per rigenerarli o aggiungerne.

### 1. Pennellate per le tendine (la richiesta più utile)

Servono per dare un bordo dipinto alle lastre e alle fasce, al posto del taglio dritto. Quattro varianti, nero su bianco: le trasformo io in maschere trasparenti.

- Formato: PNG o WebP, almeno **2400 × 1200**, poi li riduco io.
- Nomi: `assets/fx/pennellata-1.png` … `pennellata-4.png`.

```text
A single bold horizontal sweep of thick black ink made with a wide dry brush, crossing the whole frame from left to right on plain white paper, ragged bristle edges, a few flying ink splatters at the end of the stroke, strong contrast, flat even lighting, scanned artwork, nothing else in the frame. --v 8.2 --ar 2:1 --style raw --no color, gray background, text, letters, signature, watermark, frame, border, shadow
```

Per le varianti cambia solo l'inizio della frase: «a short diagonal slash», «two parallel strokes», «a stroke that starts thin and ends very wide».

### 2. Sigilli delle arene (per il timbro della vittoria e i cartelli)

Un sigillo per arena, da far «stampare» sul ritratto di chi vince e da usare come filigrana nei cartelli della diretta. Nero su bianco, li coloro io con la tinta dell'arena.

- Formato: PNG, **1024 × 1024**, soggetto centrato.
- Nomi: `assets/fx/sigillo-<arena>.png`.

```text
A round emblem seal stamped in solid black ink on plain white paper, thick outer ring with a rough worn print texture, a single bold silhouette icon of {SOGGETTO} in the center, woodcut style, perfectly symmetrical and centered, high contrast, nothing else in the frame. --v 8.2 --ar 1:1 --style raw --no color, gray, text, letters, numbers, signature, watermark, frame, border, shadow
```

| Arena | {SOGGETTO} |
|---|---|
| `classico` | a golden horn of plenty spilling arrows |
| `fantasy` | a dragon coiled around a castle tower |
| `scifi` | a ring-shaped space station |
| `zombie` | a hand rising from the ground |
| `royale` | a supply crate hanging from a parachute |
| `horror` | a gothic mansion under a full moon |
| `wasteland` | a gas mask over crossed wrenches |
| `liceo` | a school bell with a paper plane |
| `ufficio` | a coffee mug and a stapler |
| `cyberpunk` | a cybernetic eye inside a hexagon |

### 3. Grana della carta (facoltativa)

Una trama che si ripete, da passare sopra le fasce dei cartelli per legarle alla grana dei banner.

- Formato: PNG, **1024 × 1024**, `assets/fx/grana.png`.

```text
Seamless tileable texture of rough watercolor paper with dry brush grain, subtle black speckles on white, even lighting, flat scan, no objects. --v 8.2 --ar 1:1 --tile --style raw --no color, text, signature, watermark, frame, border, shadow
```
