# Il manifesto: l'interfaccia

Dietro a tutto c'è il mondo in 3D (vedi `mondo-3d.md`). Davanti c'è un **manifesto strappato**: lastre storte, tipografia da
poster, retini. Questo documento dice come è fatto e quali regole tengono insieme le schermate. Il riferimento di stile sono i
menu della serie Persona: ne prendiamo l'energia, le diagonali, l'idea che ogni cambio di stato sia un evento. Mai loghi,
caratteri, personaggi o motivi riconoscibili di Atlus, e mai la coppia rosso e nero come tavolozza del sito.

## 1. Le regole

1. **Una tinta, nero e carta.** La tinta è quella dell'arena (`--h`). Il rosso serve solo per la morte e il pericolo. Le
   eccezioni sono le foto dei concorrenti e il filo del colore di squadra.
2. **La gerarchia si fa con la massa**, non con i grigi: un numero è almeno sei volte la sua etichetta.
3. **Ogni contenitore è una forma voluta**: un taglio, uno strappo, una fascia. Niente riquadri grigi, pillole, vetri sfocati, ombre
   morbide, angoli tondi, emoji usate come icone.
4. **Le diagonali guidano l'occhio** dal volto al nome, dal nome al comando.
5. **La scelta è un evento**: la voce scelta cambia forma, colore e misura, e il mondo dietro si muove con lei.
6. **Niente copre un volto o un testo**, e niente si sposta passando col mouse.
7. **Testo**: corpo da 14 px in su, contrasto AA. Le scritte da manifesto sono in Archivo corsivo 900 stretto, il resto in Figtree.
8. **Tutto si salta, tutto si raggiunge da tastiera**, e senza 3D o col movimento ridotto non manca nessuna funzione.

## 2. I fogli

La build (`tools/build.js`) unisce `src/manifesto/*.css` in ordine alfabetico: sono gli unici stili del sito. A parità di peso vince
l'ultimo, quindi il numero davanti al nome conta. I `.js` accanto sono solo decorazione e si caricano dopo `ui.js`.

| Foglio | Che cosa veste |
|---|---|
| `00-base`, `00-carta`, `01-eredita` | punto di partenza, gettoni e pezzi comuni, nomi di prima ancora usati |
| `02-effetti` | scintille, scoppi, lettere dei titoli, dadi, coriandoli, taglio giorno/notte |
| `05-apertura`, `06-viaggi` | la prima apertura; le figure dei viaggi tra le sezioni e il menu |
| `10-casa`, `11-capitoli` | la home e i suoi capitoli |
| `20-cast`, `21-cast-moto` | i concorrenti |
| `30-arena`, `31-arena-moto` | la scelta dell'arena e la guida |
| `35-tavole`, `36-tavole-cieli`, `36-tavole-guai`, `36-tavole-cose` | le tavole a inchiostro della guida: cieli, disastri, oggetti dello zaino |
| `40-diretta`, `41-diretta-moto` | la diretta |
| `50-esito`, `51-esito-moto` | l'esito |
| `60-trofei`, `61-trofei-moto` | trofei, album, record |
| `70-finestre`, `71-strumenti`, `72-concorrente`, `74-festa` | le finestre: struttura comune, strumenti, scheda del concorrente, festa |
| `76-scelte`, `78-cartelloni` | le carte che fermano il gioco e chiedono; i cartelloni a tutto schermo |
| `80-stampe` | quello che si vede quando il 3D manca |
| `99-fermo` | movimento ridotto: durate a zero, forme intatte |

I fogli `*-moto` contengono soltanto regia: la posa finale è sempre quella del foglio che li precede.

Le tavole sono stampe a tre lastre scritte in codice (SVG): nero, carta e la tinta dell'arena, che sta fuori registro di −7, +6. Il
soggetto è uno solo, enorme, e riempie il foglio. `window.LOS_TAVOLE` (in `35-tavole.js`) tiene
l'elenco delle famiglie; `src/atlas.js` lo chiede per primo e solo se una famiglia manca ripiega sull'illustrazione vettoriale di prima.
Per aggiungerne una basta `LOS_TAVOLE.cieli({ famiglia: (k) => svg })` o `.cose({ tipo: (k) => svg })`.

## 3. I gettoni

Stanno in cima a `00-carta.css`. Di notte la lastra principale è nera, di giorno è di carta; chi scrive un pezzo non deve saperlo.

| Gettone | Uso |
|---|---|
| `--lastra`, `--lastra-2`, `--scritta`, `--tenue`, `--filo` | la lastra, il suo secondo tono, il testo, il testo secondario, i fili |
| `--contro`, `--contro-2`, `--su-contro`, `--tenue-contro` | la lastra opposta e il testo che ci sta sopra |
| `--key`, `--key-ink` | la tinta piena e il testo leggibile sopra (lo sceglie `look.js` misurando il contrasto) |
| `--key-scritta`, `--key-contro` | la tinta quando fa da testo, sulla lastra e sulla lastra opposta |
| `--rosso`, `--rosso-vivo`, `--rosso-pieno` | rosso per i testi, per i testi sulla lastra opposta, per sbarre e cartellini con scritta di carta |
| `--cifra`, `--cifra-ombra` | le cifre giganti |
| `--e-fuori`, `--e-dentro`, `--e-colpo` | si entra e si frena; si esce accelerando; rimbalzo, solo su un impatto |
| `--testa`, `--bordo`, `--passi` | lo spazio della testata, il margine laterale, la barra in basso sul telefono |

La classe `.a-contro` scambia i ruoli: dentro ci si scrive con gli stessi nomi e i colori tornano da soli.

## 4. I pezzi comuni

`.titolone` (titolo di sezione), `.cartello` (titolo di capitolo a strisce, una per riga), `.targa`, `.lastra`, `.molo` (la barra dei
comandi in basso), `.btn` (`primary`, `danger`, `ghost`, `sm`, `lg`, `xl`), `.seg` (scelta fra poche voci), `.switch`, `.field`, `.et`
(etichetta), `.av` (volto, con `.dead` per la sbarra), `.vuoto` (stato vuoto con la sua scena), `.fondo` (piè di pagina).

**La finestra libera.** Ogni sezione ha un elemento con `data-finestra`: è il pezzo di schermo lasciato al mondo, e la camera mette lì
il soggetto. Se si cambia l'impaginazione basta spostare quello.

## 5. Trappole già trovate

- **`var()` nella stessa regola che ridefinisce la variabile legge il valore nuovo.** `--scritta: var(--su-contro); --su-contro: …` nella
  stessa regola dà testo invisibile. Quando si scambiano i ruoli si parte sempre da una variabile che lì non cambia.
- **Un elemento tagliato con `clip-path` taglia anche il contorno del fuoco.** I comandi tagliati hanno il loro segno interno
  (vedi «fuoco» in `00-carta.css`).
- **Un `transform` su un contenitore rompe i figli `position: fixed`**: mai su `.fs-wait`, sulle finestre o su `main`.
- **Un elemento già inclinato** si anima con `translate`, `rotate`, `scale` o con WAAPI `composite: 'add'`, altrimenti perde l'inclinazione.
- **`visibility: hidden` e `display: none` tolgono il testo ai lettori di schermo**: per dare il cambio a due righe si usa l'opacità.
- **Taglio e giro in 3D non stanno sullo stesso elemento**: finita l'animazione Chrome lo ridisegna senza `clip-path`. Fondo e taglio vanno
  su `::before` o `::after`, il giro sull'elemento.
- **`::before` e `::after` non valgono dentro `:is()`**: vengono ignorati senza avvisi. Vanno scritti per esteso.
- **Le regole per 761–999 px prendono anche il telefono sdraiato** (844×390): per la sola tavoletta serve `and (min-height: 521px)`.
- **La pagina non scorre mai di lato**: `html` e `body` hanno tutti e due `overflow-x: clip` (col solo `body` una pagina lunga si allargava
  lo stesso sul telefono). Chi esce dal bordo lo fa apposta e non allarga niente.

## 6. Prima di chiudere una modifica

`node tools/build.js`, poi `node tools/check.js`. A occhio: 1440×900, 1024×768, 768×1024, 390×844 e 844×390, in chiaro e in scuro, con il movimento
ridotto e con la grafica spenta (il cubo in alto a destra). La console deve restare vuota.
