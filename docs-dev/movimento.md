# Il movimento

Nel sito ogni cambio di stato è un evento: una lastra che scatta, una stella che si apre, una parola che sbatte. Il riferimento
sono i menu della serie Persona, di cui prendiamo i **principi** e non l'aspetto: niente rosso e nero, niente lettere ritagliate da
giornale, niente forme riconoscibili. Questo documento dice le regole, dove sta il codice e che cosa succede in ogni momento.
Per le forme vedi `manifesto.md`, per il mondo in 3D `mondo-3d.md`.

## Le regole

1. **Mai una dissolvenza.** Una cosa arriva da un posto e sbatte in un altro. Il testo è pieno dal primo fotogramma: si taglia o cade,
   non sfuma.
2. **Si entra veloci e si frena** (`--e-fuori`), **si esce accelerando** (`--e-dentro`), **si rimbalza solo su un impatto** (`--e-colpo`).
3. **Anticipo, colpo, assestamento**: un cenno di 40–80 ms, uno scatto di 120–260, un assestamento di 100–200.
4. **I pezzi non arrivano insieme**: cascata di 30–60 ms, dal più importante al meno importante.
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
| Verso i concorrenti | 1,4 s | Strisce storte con gli sguardi sbattono da sopra e da sotto, la parola le taglia, poi si aprono a ventaglio; le carte vengono distribuite |
| Verso l'arena | 1,4 s | Un filo attraversa lo schermo, si spalanca in un taglio, il sigillo batte come un timbro; la pagina si richiude dalle due parti |
| Verso la diretta | 1,4 s | Pennellate a velocità diverse, poi cade un cartello da regia |
| Verso l'esito | 1,4 s | Tre stelle esplodono in versi opposti, la parola ci cade sopra. Alla prima vittoria si chiudono prima (0,6 s dal cambio pagina): il buio è della cerimonia |
| Verso i trofei | 1,4 s | Cinque fasce col bordo a punti avanzano in diagonale da un angolo, poi il foglio si volta come una pagina d'album |
| Verso la home | 1,4 s | L'anello del marchio si chiude girando attorno al nome, su tre righe, e si riapre |
| Una voce del menu | 0,25 s | La bandiera è già lì, strappata, e si ricompone; il mondo dietro si volta verso quella voce |
| Scelgo un concorrente | 0,7 s | La casella si schiaccia, la carta gigante gira, il nome sbatte in tre pezzi, le dieci lame risalgono da zero |
| Genera il cast | 0,7 s | Le carte partono dal volto scelto a ondate diagonali |
| Aggiungo, elimino | 0,2–0,35 s | La carta nuova si stampa, quella tolta viene strappata da un angolo |
| Scelgo un'arena | 0,7 s | La bandiera si strappa dalla voce vecchia e sbatte sulla nuova; il nome arriva a strisce, con tre regie a rotazione; dietro cambia il mondo |
| Avvia | 0,35 s, poi il viaggio | Fotogramma d'impatto, stella che scoppia dal pulsante |
| Avanti di una fase | 0,5 s | Il titolo vecchio viene tagliato via, il nuovo cade lettera per lettera, una lama passa sulle righe; tornando indietro tutto va al contrario |
| La partita va da sola | quanto dura la fase | In fondo alla lastra AVANTI una banda a righe si riempie nel tempo che manca (`data-ms` del pulsante); tutte le morti si vedono prima che la fase finisca |
| Una riga del racconto | 0,2–0,5 s | Ogni famiglia ha un gesto: l'uccisione cade sotto una lama rossa, il tradimento si spezza, il dono rimbalza, l'alleanza si aggancia, mentore e regia timbrano |
| Cade qualcuno | 0,35 s | Il numero nuovo schiaccia il conto, una sbarra rossa lo attraversa, la tacca si spezza; nel mondo la carta si spezza in due |
| Nuovo giorno | 1,6 s | Una fascia con il numero nuovo, alto quanto lo schermo, che butta fuori il vecchio |
| Disastro | 1,7 s | Nastri di pericolo in croce, il titolo crolla parola per parola; nel mondo una zona sprofonda |
| Scontro finale | da 2 a 2,3 s | Un cuneo per superstite, da lati alterni |
| Colpo decisivo | 1,6 s | Due fasce, occhi contro occhi; la lama spezza chi cade |
| I caduti della giornata | 1,2 s | Le carte cadono una alla volta e la sbarra rossa le segna; nel cielo i volti passano davanti alla luna |
| La prima vittoria | 3,2 s | Buio, solo gli occhi di chi ha vinto; a 1,4 s il buio si spacca (1 s se vince una squadra o nessuno), il nome si schianta lettera per lettera, i numeri sbattono e contano, i comandi arrivano per ultimi |
| Tornare sull'esito | 0,5 s | Una botta sola, niente cerimonia |
| Scendendo nell'esito | 0,45 s l'uno | Il podio cresce con tre colpi, i premi si girano, i momenti si srotolano, la classifica scatta a palette, la locandina oscilla una volta |
| Scelgo un trofeo | 0,4 s | Il trofeo gira sulla colonna, il nome sbatte; se è chiuso un lucchetto resiste |
| Trofei, album, record | 0,45 s | La pagina si volta dal lato della linguetta scelta; i record contano |
| Trofeo vinto | circa 3 s | Una lama taglia lo schermo, la lastra sbatte, il disegno si stampa. Aspetta la fine di cartelloni e cerimonie |
| Giorno e notte | 0,6 s | Una lama in diagonale passa sulla pagina; la luce del mondo cambia con lei |

Mentre un cartellone copre la diretta il titolo della fase aspetta (`--dopo`) ed entra subito dopo.

Il suono cade sul colpo, non prima: il timbro quando il titolo tocca terra, la lama quando taglia. Alla prima vittoria il brano parte
in anticipo perché la sua prima botta (a 1,3 s dall'inizio) coincida col buio che si spacca: chi cambia quei tempi deve spostare anche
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
| La schermata del calendario mostra la data vecchia, la cambia, poi tiene ferma la nuova | Studio della transizione di giorno, [itch.io](https://itch.io/blog/533534/making-ui-come-to-life-study-of-persona-5) | Il cartellone del giorno: il numero nuovo butta fuori il vecchio e si pianta |
| L'animazione 2D copre i punti deboli della scena; un fotogramma di passaggio nasconde il cambio | New Frame Plus, «The Overwhelming Style of Persona 5's All-Out Attacks» ([discussione](https://www.resetera.com/threads/new-frame-plus-the-overwhelming-style-of-persona-5s-all-out-attacks.255144/)) | La pagina e il mondo cambiano mentre la figura del viaggio li copre; sui colpi veri un fotogramma a due toni |
| Tempi di uscita leggermente diversi rendono la scena viva | New Frame Plus, ibid. | Strisce, lettere e carte hanno durate e pesi diversi |
| Il menu di Persona 3 Reload nasce da un tema e lo esprime nel movimento | Kumagai a Famitsu, in [Automaton](https://automaton-media.com/en/news/20240207-26873/) | Il tema è il manifesto strappato: tagli, timbri, fogli che si voltano |
| Ogni pezzo entra a strati | [Jiaxin Wen](https://jiaxinwen.wordpress.com/2017/04/27/the-ui-design-of-persona-5/) | Ogni lastra arriva con la sua ombra di tinta un attimo dopo |

## Asset dipinti

Gli asset sono montati in `assets/fx/`. Gli originali (nero su bianco) sono stati trasformati in maschere trasparenti: il colore lo mette il foglio di stile con la tinta dell'arena.

- **Pennellate** (`pennellata-1…4.webp`): il viaggio verso la diretta e i fondi dipinti.
- **Sigilli** (`sigillo-<arena>.webp`): il timbro nel viaggio verso l'arena e nell'archivio delle partite.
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
