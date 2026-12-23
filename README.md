# In Piazza — il sito 🐟

Sito del ristorante *In Piazza · Café del Mar* (Caldine, Fiesole). Online su
**https://inpiazzacaldine.it/** (ospitato su Hostinger, collegato a questa repo: vedi «7. Pubblicazione e dominio»).

Sono quattro pagine fatte a mano (menu, chi siamo, dove siamo, privacy), senza programmi da installare:
si modifica un file, si salva, si controlla, si pubblica.

---

## Dove sta ogni cosa

```
index.html, chi-siamo.html, dove-siamo.html, privacy.html   le pagine
css/  js/  fonts/                  stile, codice, caratteri
image/
  piatti/           foto dei piatti (grande + -450)
  chi-siamo/        foto e video di «Chi siamo»
  sfondi/mobile/    disegni di sfondo per telefono
  sfondi/desktop/   i 32 disegni di sfondo per computer (e il panorama del menu a tendina, anche su tablet)
  separatori/       foto panoramiche tra le sezioni (-1400 = versione telefono)
  logo/  social/    logo del locale, icone dei social
strumenti/          script di controllo e di preparazione; avvia-sito.command apre il sito in locale
archivio/           originali delle foto, sorgenti del logo, documenti: resta solo sul computer, mai online
foto-vecchie/       foto sostituite: solo sul computer, mai online
```

I file nella cartella principale (favicon, icone, `robots.txt`, `sitemap.xml`, `.htaccess`, il file `google…html`)
devono restare lì: li cercano il browser e Google.

---

## 1. Voglio cambiare… → dove vado

| Voglio cambiare | Apro questo file | Come faccio |
|---|---|---|
| **Nome, descrizione o foto di un piatto**, aggiungere o togliere un piatto | `js/menu-data.js` | Ogni piatto è una riga. In cima al file ci sono le istruzioni. Poi lancia `python3 strumenti/aggiorna-versione.py`: riscrive anche i piatti dentro `index.html` (li legge Google). |
| **Preparare la foto di un piatto nuovo** | `strumenti/prepara-foto.py` | Vedi «Foto di un piatto» qui sotto. |
| **I testi di «Chi siamo»** | `chi-siamo.html` | Cerca la frase con Cmd+F e cambiala. Tre sezioni: L'ambiente, Il personale, I vini (titolo in commento). Foto e video: `image/chi-siamo/`. |
| **Indirizzo, telefono, orari** | `dove-siamo.html` (scheda), il footer di `index.html` e `chi-siamo.html`, i dati per Google in `index.html` (`openingHoursSpecification`) | Gli orari sono tre blocchi (Pizzeria, Cucina di mare, Bar · Pasticceria): cerca `orari` e cambiali uguali nei tre posti. La frase in fondo a `chi-siamo.html` (`chi-cta__sub`) cita i giorni della cucina di mare. |
| **Link Facebook / Instagram / Tripadvisor / Google** | `js/overlay.js` (elenco `SOCIAL`) | Cambia solo l'indirizzo tra virgolette. Instagram è `inpiazza_`. Se un link resta vuoto il controllo lo segnala. |
| **Dati dell'impresa (ragione sociale, partita IVA, sede, email), privacy, allergeni** | `privacy.html` e la riga in fondo a ogni pagina (`footer__legal`); l'avviso allergeni anche in fondo a `index.html` (`menu-note`) | I dati ancora da compilare sono scritti `[[COSÌ]]`: cercali con Cmd+F in tutto il progetto. Se cambiano, cambiali in tutte le pagine (`controlla-sito.py` verifica che la riga legale sia uguale ovunque). Le frasi sul pesce crudo e sui prodotti congelati devono essere confermate dal ristorante. |
| **Il logo** | `image/logo/` | Sostituisci `logo-lettering.webp` (scritte) e `logo-ornaments.webp` (stella) con file della stessa forma. Il logo in alto è un link a «Menu Galleria» (`index.html#antipasti`) in tutte le pagine: il tocco vale solo sulle scritte (classe `logo-link`, in `css/base.css`). |
| **Colori e caratteri** | `css/base.css`, in cima (`:root`) | I colori hanno un nome (`--navy`, `--gold`…): cambia il valore. |
| **Titolo e descrizione su Google** | l'inizio (`<head>`) di ogni pagina | Righe `<title>` e `<meta name="description">`. |
| **Sfondi disegnati e foto di Porto Venere tra i piatti** | cartelle `image/sfondi/desktop/`, `image/sfondi/mobile/` e `image/separatori/` | Sono usati da `css/menu.css`. Su computer i 32 disegni e il loro ordine sono in `js/menu-art.js` (`SEQUENZE`): ogni disegno sta in una sola sezione, mai lo stesso due volte di fila. Meglio tenere stessa forma e nome. |

---

## 2. Foto di un piatto (3 passi)

1. **Prepara** la foto (PNG con sfondo trasparente) dal Terminale, nella cartella del progetto:
   ```bash
   python3 strumenti/prepara-foto.py ~/Desktop/branzino.png branzino
   ```
   Crea da sola le due misure che servono (`branzino.webp` e `branzino-450.webp`) in `image/piatti/`.
2. **Collegala** al piatto in `js/menu-data.js`: nella riga del piatto metti `img:"image/piatti/branzino.webp"`.
3. **Foto vecchia?** Dai alla nuova un **nome nuovo** (così i telefoni non tengono la vecchia) e sposta la vecchia nella cartella `foto-vecchie/` (non va online).

Se manca Pillow: `pip3 install pillow`.

---

## 3. Prima di pubblicare

```bash
python3 strumenti/controlla-sito.py       # controlla foto mancanti, testi dimenticati, parti non uguali, indirizzi
python3 strumenti/aggiorna-versione.py    # solo se hai toccato file dentro css/ o js/ (anche menu-data.js): cambia il numero di versione e riscrive i piatti in index.html
```

Il controllo ti dice in italiano cosa non va. Se alla fine c'è scritto «nessun errore ✔» sei a posto.
Nella sezione 7 elenca anche i **dati ancora da compilare** (le scritte `[[COSÌ]]`, un link social vuoto):
finché ce n'è anche uno solo, la riga finale dice che la consegna non è pronta. **Non pubblicare finché non
c'è scritto «CONSEGNA: pronta»**: il sito sul dominio si aggiorna a ogni push, quindi i dati mancanti si vedrebbero subito.

**Pubblicare** (da VS Code, scheda *Source Control*):
1. Seleziona **solo i file che hai cambiato tu** (le foto nuove comprese). Le cartelle di lavoro come
   `FOTO MENU COMPLETO CARRA`, i PDF e le immagini `ChatGPT…` **non** vanno online.
2. Scrivi un messaggio breve (es. «Nuova foto del branzino»), poi **Commit** e **Sync / Push**.
3. Hostinger riceve la modifica dal ramo `main` (vedi «7. Pubblicazione e dominio»). Sul telefono/computer ricarica forzando (Cmd+Maiusc+R).

**Vedere il sito sul proprio computer prima di pubblicare:**
```bash
python3 -m http.server 8080      # poi apri http://localhost:8080
```
(Per fermarlo: Ctrl+C nel Terminale.)

---

## 4. Poche regole d'oro

- **Se la pagina del menu diventa vuota** dopo una modifica a `js/menu-data.js`: quasi sempre manca o c'è una virgola/virgoletta di troppo nella riga appena toccata. Controlla anche la finestra Console del browser (F12): dice la riga.
- **Menu a tendina e footer sono ripetuti** in più pagine (sono identici): se ne cambi uno, cambialo in tutte. `controlla-sito.py` ti avvisa se si disallineano.
- **Mai rinominare o cancellare cartelle** (`image`, `css`, `js`, `fonts`): le pagine le cercano con quei nomi.
- **Prezzi:** nel sito non compaiono, scelta voluta.

---

## 5. Com'è fatta la cartella

```
index.html            la pagina del MENU (Antipasti · Il Crudo · Primi · Secondi · Dolci)
chi-siamo.html        Sala · Personale · Vini (foto e video in image/chi-siamo/)
dove-siamo.html       indirizzo, orari, mappa, chiamata
privacy.html          privacy, cookie, allergeni e note legali (con i dati dell'impresa)
google19e04eda292cbef3.html   NON TOCCARE: prova a Google Search Console che il sito è nostro (se lo cancelli, Google toglie la verifica)

js/
  menu-data.js        ★ I PIATTI (nomi, descrizioni, foto): il file che si tocca di più
  menu-render.js      disegna i piatti e i divisori partendo da menu-data.js (di solito non si tocca)
  menu.js             comportamento della pagina menu: header che si restringe, schede, apparizioni
  overlay.js          menu a tendina, finestra recensioni e link social (tutte le pagine)
  chi-siamo.js        apparizione dolce delle sezioni di «Chi siamo»

css/
  base.css            colori, caratteri, logo, barra in alto, footer, menu a tendina (tutte le pagine)
  menu.css            aspetto della pagina menu
  chi-siamo.css       aspetto di «Chi siamo»
  dove-siamo.css      aspetto di «Dove siamo»
  legale.css          aspetto di «Privacy e note legali»

fonts/                i caratteri del sito (Playfair Display, Inter, Cormorant Garamond)
image/
  chi-siamo/          foto e video di «Chi siamo» (sala, personale, vini)
  piatti/             foto dei piatti (due misure: nome.webp e nome-450.webp)
  sfondi/             disegni a china sullo sfondo (telefono e desktop)
  separatori/         foto di Porto Venere tra i piatti e in cima alle pagine
  logo/               logo del sito (scritte + stella)
  og-image.jpg        anteprima quando il sito si condivide su WhatsApp/Facebook

strumenti/            piccoli programmi di aiuto (foto, controllo, versione, piatti nell'HTML per Google, ZIP per il caricamento a mano)
foto-vecchie/         archivio locale delle foto sostituite (NON va online)
sitemap.xml, robots.txt, favicon.ico, icon-192.png, apple-touch-icon.png   per Google e le schede del browser
                      (le icone sono la stella del logo in un tondo color crema; i link nelle pagine hanno `?v=3`: se si
                      rifanno le icone, cambiare il numero in tutte e 4 le pagine, altrimenti i browser tengono le vecchie.
                      L'anteprima quando si condivide il link è `image/og-image.jpg`: logo e stella su fondo crema)
.htaccess             istruzioni per Hostinger: nasconde README.md, strumenti/ e i file di git (non toccare)
```

---

## 6. Per chi vuole approfondire (note tecniche)

- **Il menu è guidato dai dati:** `js/menu-data.js` → `js/menu-render.js` costruisce blocchi da 5 piatti
  con foto e testo alternati a specchio e, tra un blocco e l'altro, un divisorio (foto o onda).
  Le impostazioni dei divisori (`INLINE_PHOTO`, `INLINE_PHOTO_AT`, `BLOCK_SIZES`…) sono in cima a `menu-render.js`.
  Ogni categoria in `index.html` ha un `<div class="dish-list">` seguito da `IPMenu.render('…')`:
  i piatti compaiono mentre la pagina viene letta, quindi niente salti di layout.
- **I piatti sono scritti anche nell'HTML (per Google):** Google di solito esegue il JavaScript, ma può farlo in ritardo o
  non riuscire a caricare qualche file (è successo alla prima visita, vedi Search Console). Per questo `index.html` contiene
  già i piatti pronti dentro ogni `<div class="dish-list">`, tra `<!--MENU-STATICO-->` e `<!--/MENU-STATICO-->`, più l'elenco
  del menu per Google (`<!--MENU-SCHEMA-->`, nella testa della pagina). Li scrive `node strumenti/prerender-menu.js`
  (lo lancia da solo `aggiorna-versione.py`; serve Node.js) usando lo STESSO `menu-render.js`, quindi il risultato è identico.
  **Non vanno modificati a mano** (si rigenerano). Nel browser nulla cambia: `menu-render.js` confronta la «firma»
  (`data-sig`) e, se i piatti nell'HTML sono già quelli giusti, non ridisegna niente; se invece `menu-data.js` è stato
  cambiato senza rigenerare l'HTML, ridisegna tutto da zero come prima (il sito mostra sempre i dati veri).
  `controlla-sito.py` segnala un errore se i piatti nell'HTML non sono aggiornati.
- **SEO (come Google legge il sito):** ogni pagina ha titolo e descrizione suoi, un solo `<h1>`, l'indirizzo `canonical` e i
  dati strutturati (JSON-LD) nella testa. Sulla home ci sono il ristorante (`Restaurant`, con `@id` `…/#ristorante`), il nome del
  sito (`WebSite`, serve a Google per scrivere «In Piazza» sopra il risultato) e il menu (`Menu`, generato, vedi sopra); sulle
  altre pagine una scheda di pagina (`AboutPage`/`ContactPage`/`WebPage`) più le «briciole» (`BreadcrumbList`). Gli `<h1>` di Chi siamo e
  Dove siamo mostrano solo «In Piazza» ma contengono anche un testo nascosto (`sr-only`) con il nome della pagina e la zona:
  non toglierlo. Se cambi indirizzo, telefono o orari aggiornali anche nei dati della home. **`sitemap.xml`:** quando
  una pagina cambia in modo importante, aggiorna la sua data `<lastmod>` (formato `2026-12-18`). Le coordinate GPS non sono
  nei dati perché non sono scritte da nessuna parte nel sito: se le avete, si possono aggiungere come `geo`.
- **Layout:** telefono (< 768px) a due colonne sfalsate (la colonna destra parte 24px più in basso: zig-zag); la distanza
  verticale tra un piatto e il successivo è `--stack-gap` in `css/base.css` (56px; Dolci ha 20px in più). Tablet
  (768–1023px) piatto e titolo allineati a righe; desktop (≥ 1024px) un piatto per schermata con barra laterale. Le regole
  per tablet e desktop sono tutte in `@media (min-width…)`, quindi non cambiano con quelle del telefono. Gli sfondi
  su telefono si adattano alla larghezza. Nel secondo blocco dei Primi la piovra e il pulsante «Chi siamo» sono
  ancorati al fondo (vedi `.primi-cta` in `css/menu.css`). Su desktop, le illustrazioni panoramiche
  `bg-*-desktop.webp` si ripetono in verticale per seguire le righe dei piatti.
  (Provata anche una disposizione a righe uguali, una per piatto: troppo spazio, scartata.)
- **Desktop di Chi siamo, Dove siamo e Privacy (≥ 1024px):** layout a parte, ridisegnato il 22 dicembre 2026. Le tre pagine hanno
  `<body class="pg-int">`: è la classe che attiva le regole condivise in fondo a `css/base.css` (barra in alto con hamburger a sinistra, logo al centro e i link
  Menu / Chi siamo / Dove siamo a destra; piè di pagina a colonne). La home non ha questa classe, ma la sua barra in alto (`.desktop-bar` + `.topbar-nav`) è identica a quella delle altre pagine: stessa altezza (76px), sfondo, hamburger, logo e link. Se si cambia una, va cambiata anche l'altra.
  Il resto sta nei file di ogni pagina, dentro `@media (min-width:1024px)`: apertura a tutto schermo con titolo a sinistra,
  sezioni di Chi siamo a due colonne con testo fisso e foto a mosaico, scheda di Dove siamo che sale sopra la foto, indice fisso
  a sinistra in Privacy. Sotto i 1024px tutto è come prima (misurato: stesse posizioni di ogni elemento a 430 e 820px). I link
  nuovi della barra (`<nav class="topbar-nav">`) sono nascosti sotto i 1024px, dove resta l'hamburger;
  In Chi siamo il testo di ogni sezione è dentro `<div class="chi-sec__txt">` (serve a tenerlo
  fermo mentre le foto scorrono). La foto di apertura di Chi siamo sul desktop è `image/separatori/dv_4-ampia.webp`: la stessa
  di `dv_4.webp` senza le due fasce chiare ai lati, che su schermi larghi si vedrebbero.
  Anche la fine della home sul desktop è ridisegnata: la nota su allergie e intolleranze (`.menu-note`, regole in fondo a `css/menu.css`)
  e il piè di pagina a colonne, che è lo stesso di Chi siamo (classe `site-footer--cols`, regole in `css/base.css`). Il testo non cambia.
- **Intestazione che si rimpicciolisce:** niente cambia altezza scorrendo (era la causa degli scatti su iPhone: la pagina
  veniva ricalcolata a ogni passo). `.header-bar` (hamburger, sfondo del banner, logo) resta ferma in alto; `.site-header`
  (schede) scorre con la pagina e si ferma sotto la barra (`top` negativo). Sfondo, sole, skyline e logo si muovono solo
  con `transform` e `opacity`. Il movimento è legato allo scorrimento in due modi, con lo stesso risultato:
  1. nei browser che sanno farlo (`animation-timeline`: Safari 26+, Chrome, Edge) lo fa il **CSS** (`@keyframes hdr-*` in
     fondo al blocco intestazione di `css/menu.css`), senza JavaScript a ogni passo: è l'unico modo fluido su iPhone,
     dove il JS arriva a ondate e il logo si rimpiccioliva a scatti;
  2. negli altri browser (iPhone con iOS vecchio) lo fa **`js/menu.js`** a mano, a ogni evento di scroll.
  `js/menu.js` decide con la stessa condizione del `@supports` del CSS e ricalcola `--hdr-range`, `--hdr-end`, `--logo-k`,
  `--logo-start` dalle misure vere. In più c'è un controllo di sicurezza: se l'animazione CSS non risponde allo scorrimento
  (3 volte di fila) mette `html.no-sda` e torna al JS. Se si cambiano `--hero-exp`/`--hero-cmp` (base.css) o il logo
  (`--logo-h` in menu.css) vanno aggiornate le costanti in cima a `js/menu.js` (HERO_CMP, LOGO_EXP, LOGO_CMP) e, nel CSS,
  i valori di partenza di `--hdr-end` e `--logo-k`. Chi modifica un movimento deve cambiarlo in tutti e due i posti.
- **Ombra delle foto dei piatti:** è un `drop-shadow` sul blocco `.plate-block--photo` (classe messa da
  `js/menu-render.js`), NON sull'immagine, e i piatti vicini allo schermo prendono `.is-near` (`will-change:filter`,
  messa e tolta da `js/menu.js`): su Safari iPhone altrimenti l'ombra veniva tagliata a riquadro attorno al piatto
  (all'apparire e dopo lo scorrimento). Non spostare il filtro sull'`img` e non togliere `.is-near`.
- **Immagini:** i piatti hanno `srcset` (450 px / 900 px) e `loading="lazy"`; la prima foto visibile è
  precaricata. Gli sfondi e i divisori con `data-lazy` si caricano solo quando stanno per servire
  (classe `.is-loaded`, `css/base.css`).
- **Caratteri:** serviti dal sito stesso (`fonts/`, definiti in cima a `css/base.css`): nessuna chiamata a Google
  Fonts, più veloce e senza coinvolgere servizi esterni.
- **Cache:** i browser tengono i file per un po'. Per questo css/js sono richiamati con
  `?v=numero`; `strumenti/aggiorna-versione.py` cambia il numero in tutte le pagine.
- **Menu a tendina tra pagine:** cliccando una voce che porta in un'altra pagina, `overlay.js` salva un segnale in
  `sessionStorage` (`ip-menu-return`); la pagina nuova nasce con il menu già aperto e l'onda si ritira, così
  l'animazione è continua.
- **Accessibilità:** con menu o finestra recensioni aperti il resto della pagina è `inert`; Esc li chiude; il
  focus torna al pulsante di partenza; `prefers-reduced-motion` è rispettato.
- **Google:** titoli e descrizioni unici, `canonical`, Open Graph/Twitter (con `image/og-image.jpg`), dati strutturati
  JSON-LD («Restaurant» scritto in `index.html`; «Menu» con tutti i piatti generato da `menu-data.js`, quindi sempre
  aggiornato), `sitemap.xml`, `robots.txt`. L'indirizzo è `https://inpiazzacaldine.it`: se cambia, vanno aggiornati
  questi file (il controllo segnala gli indirizzi che non tornano).
- **Pubblicazione:** repo `42Paolo/SiteCarra`, ramo `main`, cartella radice. Il file vuoto `.nojekyll` serve solo
  a GitHub Pages (se è ancora acceso) per pubblicare i file così come sono.

## 7. Pubblicazione e dominio (inpiazzacaldine.it)

Il sito sta sul dominio `inpiazzacaldine.it`, ospitato su Hostinger. Gli indirizzi scritti nei file (canonical,
anteprime social, dati per Google, sitemap, robots) sono già quelli del dominio.

**Come si aggiorna.** Hostinger è collegato a questa repo (sezione *Git* del pannello, ramo `main`): quello che
viene salvato su `main` finisce sul sito. Il collegamento lo imposta il titolare dell'account Hostinger; se
l'aggiornamento non è automatico, nello stesso pannello c'è il pulsante per distribuire l'ultima versione.
Dato che ogni modifica va online, prima di fare push lancia sempre `python3 strumenti/controlla-sito.py`.

**File di lavoro.** Nella repo ci sono anche `README.md`, `strumenti/`, `.gitignore` e `.nojekyll`: il file
`.htaccess` li nasconde sul sito (risposta «pagina non trovata»). Non va modificato senza provarlo: un errore lì
mette in errore tutto il sito. Il controllo verifica che ci sia e che nasconda i file giusti.

**Commenti.** Le pagine, i css e i js della repo contengono commenti di spiegazione per chi modifica: sul sito
sono leggibili da chi guarda il codice sorgente. Se non si vogliono online c'è il ZIP pulito (sotto).

**github.io.** GitHub Pages (`https://42paolo.github.io/SiteCarra/`) non serve più. Finché è acceso mostra lo
stesso sito e indica il nuovo dominio come indirizzo principale; si spegne da GitHub, *Settings → Pages*.

**ZIP per il caricamento a mano (alternativa).** Se serve caricare il sito senza il collegamento a GitHub:

```bash
python3 strumenti/crea-zip.py          # crea ~/Downloads/inpiazzacaldine-sito.zip
```

Dentro il ZIP ci sono solo le pagine, `css/`, `js/`, `fonts/`, `image/`, i file per Google e `.htaccess`: niente
`README.md`, `strumenti/`, foto vecchie né file di lavoro. Nelle copie del ZIP (e solo lì) spariscono commenti e
righe vuote: il progetto qui resta com'è, con le sue note. Prima di creare il file lo script controlla indirizzi,
collegamenti, dati per Google e sintassi dei js; se qualcosa non torna, non crea nulla e dice perché. Si rifiuta
anche di creare il file finché ci sono dati da compilare: `--bozza` serve solo per una prova (il file ha BOZZA nel
nome e non va caricato online). Il ZIP si carica dal gestore file di Hostinger (cartella `public_html`).
