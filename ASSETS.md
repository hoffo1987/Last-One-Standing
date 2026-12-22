# Origine delle risorse visive e sonore

Il progetto mantiene i diritti riservati: vedere [LICENSE](LICENSE). Questo elenco
descrive la provenienza documentata, senza attribuire una licenza alle immagini.

| Risorse | Provenienza documentata |
| --- | --- |
| `assets/arene/*.webp` | Dieci banner (3:1) generati con Midjourney dai prompt di [docs-dev/banner-arene.md](docs-dev/banner-arene.md), forniti per il progetto e ottimizzati in WebP a 1500 × 500. Sostituiscono i nove banner precedenti, che restano nello storico del repository. |
| `assets/arene/cyberpunk.webp` e `assets/arene/cyberpunk/` | Banner, 7 luoghi e 4 pericoli di Night City — Zona Rossa generati con Midjourney dai prompt di [docs-dev/immagini-arene.md](docs-dev/immagini-arene.md), forniti per il progetto e ottimizzati in WebP. I prompt dei banner di tutte le arene sono in [docs-dev/banner-arene.md](docs-dev/banner-arene.md). Nessun personaggio, marchio o logo di opere esistenti. |
| `assets/logo.webp` | Logo creato con imagegen per Last One Standing, reinterpretando il riferimento del progetto nello stile illustrato dei banner. |
| `assets/icona.webp`, `favicon.png`, `icona-180.png` | Icona dedicata generata per il progetto; favicon e icona per dispositivi derivate dall'immagine. |
| `assets/panoramica.webp` | Illustrazione della home precedente, generata con imagegen per il progetto. Oggi la home è una scena 3D: il file non entra più nella build. |
| `assets/anteprima.jpg`, `assets/stampe/*.webp` | Anteprima per i link e stampe dei luoghi per chi non ha il 3D: fotografie del mondo 3D del sito, fatte con `tools/mondo/anteprima.mjs` e `tools/mondo/stampe.mjs`. |
| `assets/sagome/*.webp` | Tre sagome generiche generate con imagegen per il progetto. |
| SVG e icone prodotti da `src/art.js` e `src/ui.js` | Disegnati e conservati nel codice del progetto. |
| `assets/fx/*.webp` | Quattro pennellate, dieci sigilli delle arene e una grana della carta generati con Midjourney dai prompt di [docs-dev/movimento.md](docs-dev/movimento.md), forniti per il progetto e trasformati in maschere trasparenti WebP. Nessun simbolo o marchio di opere esistenti. |
| `assets/fx/fondale-<arena>.webp`, `forma-*.webp` (nella pagina entrano solo `forma-fendente` e `forma-crepa`, per le eliminazioni), `trofeo-*.webp`, `foil-oro.webp`, `impatto.webp`, `mezzitoni.webp`, `volto-*.webp`, `occhi-*.webp` e `assets/vincitori/*.webp` | Asset del nuovo look (9 novembre 2026), generati con Midjourney v8.2 dai prompt di [docs-dev/prompt-midjourney.md](docs-dev/prompt-midjourney.md), forniti per il progetto e convertiti con `tools/import-fx.py`. Le forme sono maschere trasparenti; i vincitori sono stati scontornati; le fasce `occhi-*` sono ritagli dei volti alle quote di `assets/fx/volti.json`. Personaggi originali, nessun simbolo o marchio di opere esistenti. I fondali sono solo nella versione web; di volti e vincitori il file portatile incorpora le copie ridotte `*-p.webp`, fatte dallo stesso strumento. |
| `assets/stampe/*` | Quattordici fotografie in scala di grigi dei luoghi 3D disegnati in codice per il progetto (`src/mondo/`), scattate con `tools/mondo/stampe.mjs`. `segni.json` dice dove stanno zone, gradini e piedistalli. |
| `src/vendor/three.js` | [three.js](https://threejs.org) r187, licenza MIT (il testo completo è in testa al file), ridotto alle parti usate con `tools/three/crea.mjs`. È l'unica libreria esterna inclusa nel sito. |
| `assets/audio/*` | Audio fornito per il progetto (10 novembre 2026): `musica-dark-hour.mp3` è il brano «ダークアワー (Dark Hour)», generato con Suno (lo dichiarano i metadati del file originale); `ui-hover`, `ui-tick`, `ui-click`, `colpo`, `scontro` e `vittoria` sono effetti generati per il sito. Ridotti, sfumati e normalizzati con ffmpeg (effetti brevi in WAV mono a 32 kHz, il resto in MP3); la musica è solo nella versione web. Il mixaggio è in `src/look.js`. |
| `assets/arene/<arena>/<sezione>/*.webp` | Immagini della guida delle arene, da fornire. Specifiche, nomi dei file e prompt di luoghi, pericoli e armi sono in [docs-dev/immagini-arene.md](docs-dev/immagini-arene.md); meteo, disastri e oggetti sono tavole a inchiostro disegnate in codice per il progetto (`src/manifesto/36-tavole-*.js`). |

Il registro di lavorazione dei pacchetti di immagini documenta la creazione il
1 novembre 2026, con prompt conservati negli archivi originali di consegna. La
repo contiene le versioni ottimizzate usate dal sito, non tutti gli originali.
L'origine e gli eventuali diritti delle immagini di riferimento non sono
documentati nel repository; non viene dichiarata un'attribuzione non verificata.

Archivo, Figtree e JetBrains Mono vengono richiesti a Google Fonts dal markup
del sito. Nessun file di questi caratteri è incluso nella repo.
Le foto caricate dai giocatori restano nei loro browser e nei replay che
decidono di esportare; non sono risorse distribuite con il gioco.

La build ricava `docs/img/` e le immagini incorporate in `dist/` dai file in
`assets/`. Questi output mantengono la stessa provenienza degli originali.
