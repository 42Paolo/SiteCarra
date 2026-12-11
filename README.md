# In Piazza — il sito 🐟

Sito del ristorante *In Piazza · Café del Mar* (Caldine, Fiesole). Online su
**https://42paolo.github.io/SiteCarra/**

Sono tre pagine fatte a mano, senza programmi da installare: si modifica un file, si salva,
si controlla, si pubblica.

---

## 1. Voglio cambiare… → dove vado

| Voglio cambiare | Apro questo file | Come faccio |
|---|---|---|
| **Nome, descrizione o foto di un piatto**, aggiungere o togliere un piatto | `js/menu-data.js` | Ogni piatto è una riga. In cima al file ci sono le istruzioni. |
| **Preparare la foto di un piatto nuovo** | `strumenti/prepara-foto.py` | Vedi «Foto di un piatto» qui sotto. |
| **I testi di «Chi siamo»** | `chi-siamo.html` | Cerca la frase con Cmd+F e cambiala. Tre sezioni: Sala, Personale, Vini (titolo in commento). In fondo ai Vini c'è il riquadro «Dalla cantina» con il collegamento al sito de La Baia del Sole (cerca `chi-cantina` in `chi-siamo.html`). Foto e video: `image/chi-siamo/`. |
| **Indirizzo, telefono, orari** | `dove-siamo.html` (scheda), il footer di `index.html` e `chi-siamo.html`, i dati per Google in `index.html` (`openingHoursSpecification`) | Gli orari sono tre blocchi (Pizzeria, Cucina di mare, Bar · Pasticceria): cerca `orari` e cambiali uguali nei tre posti. La frase in fondo a `chi-siamo.html` (`chi-cta__sub`) cita i giorni della cucina di mare. |
| **Link Facebook / Tripadvisor / Google** | `js/overlay.js` (elenco `SOCIAL`) | Cambia solo l'indirizzo tra virgolette. |
| **Il logo** | `image/logo/` | Sostituisci `logo-lettering.webp` (scritte) e `logo-ornaments.webp` (stella) con file della stessa forma. |
| **Colori e caratteri** | `css/base.css`, in cima (`:root`) | I colori hanno un nome (`--navy`, `--gold`…): cambia il valore. |
| **Titolo e descrizione su Google** | l'inizio (`<head>`) di ogni pagina | Righe `<title>` e `<meta name="description">`. |
| **Sfondi disegnati e foto di Porto Venere tra i piatti** | cartelle `image/sfondi/` e `image/separatori/` | Sono usati da `css/menu.css`. Meglio tenere stessa forma e nome. |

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
python3 strumenti/controlla-sito.py       # controlla foto mancanti, testi dimenticati, parti non uguali
python3 strumenti/aggiorna-versione.py    # solo se hai toccato file dentro css/ o js/ (anche menu-data.js)
```

Il controllo ti dice in italiano cosa non va. Se alla fine c'è scritto «nessun errore ✔» sei a posto.

**Pubblicare** (da VS Code, scheda *Source Control*):
1. Seleziona **solo i file che hai cambiato tu** (le foto nuove comprese). Le cartelle di lavoro come
   `FOTO MENU COMPLETO CARRA`, i PDF e le immagini `ChatGPT…` **non** vanno online.
2. Scrivi un messaggio breve (es. «Nuova foto del branzino»), poi **Commit** e **Sync / Push**.
3. Dopo circa un minuto è online. Sul telefono/computer ricarica forzando (Cmd+Maiusc+R).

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

js/
  menu-data.js        ★ I PIATTI (nomi, descrizioni, foto): il file che si tocca di più
  menu-render.js      disegna i piatti e i divisori partendo da menu-data.js (di solito non si tocca)
  menu.js             comportamento della pagina menu: header che si restringe, schede, apparizioni
  overlay.js          menu a tendina, finestra recensioni e link social (tutte le pagine)
  chi-siamo.js        apparizione dolce delle sezioni di «Chi siamo»

css/
  base.css            colori, caratteri, logo, footer, menu a tendina (tutte le pagine)
  menu.css            aspetto della pagina menu
  chi-siamo.css       aspetto di «Chi siamo»
  dove-siamo.css      aspetto di «Dove siamo»

fonts/                i caratteri del sito (Playfair Display, Inter, Cormorant Garamond)
image/
  chi-siamo/          foto e video di «Chi siamo» (sala, personale, vini)
  piatti/             foto dei piatti (due misure: nome.webp e nome-450.webp)
  sfondi/             disegni a china sullo sfondo (solo telefono e tablet)
  separatori/         foto di Porto Venere tra i piatti e in cima alle pagine
  logo/               logo del sito (scritte + stella)
  og-image.jpg        anteprima quando il sito si condivide su WhatsApp/Facebook

strumenti/            piccoli programmi di aiuto (foto, controllo, versione)
foto-vecchie/         archivio locale delle foto sostituite (NON va online)
sitemap.xml, robots.txt, favicon.ico, icon-192.png, apple-touch-icon.png   per Google e le schede del browser
```

---

## 6. Per chi vuole approfondire (note tecniche)

- **Il menu è guidato dai dati:** `js/menu-data.js` → `js/menu-render.js` costruisce blocchi da 5 piatti
  con foto e testo alternati a specchio e, tra un blocco e l'altro, un divisorio (foto o onda).
  Le impostazioni dei divisori (`INLINE_PHOTO`, `INLINE_PHOTO_AT`, `BLOCK_SIZES`…) sono in cima a `menu-render.js`.
  Ogni categoria in `index.html` ha un `<div class="dish-list">` seguito da `IPMenu.render('…')`:
  i piatti compaiono mentre la pagina viene letta, quindi niente salti di layout.
- **Layout:** telefono (< 768px) a due colonne sfalsate; tablet (768–1023px) piatto e titolo allineati a righe;
  desktop (≥ 1024px) un piatto per schermata con barra laterale. Le regole per tablet e desktop sono tutte in
  `@media (min-width…)`, quindi il telefono non cambia.
- **Immagini:** i piatti hanno `srcset` (450 px / 900 px) e `loading="lazy"`; la prima foto visibile è
  precaricata. Gli sfondi e i divisori con `data-lazy` si caricano solo quando stanno per servire
  (classe `.is-loaded`, `css/base.css`).
- **Caratteri:** serviti dal sito stesso (`fonts/`, definiti in cima a `css/base.css`): nessuna chiamata a Google
  Fonts, più veloce e senza coinvolgere servizi esterni.
- **Cache:** GitHub Pages fa tenere i file ai browser per ~10 minuti. Per questo css/js sono richiamati con
  `?v=numero`; `strumenti/aggiorna-versione.py` cambia il numero in tutte le pagine.
- **Menu a tendina tra pagine:** cliccando una voce che porta in un'altra pagina, `overlay.js` salva un segnale in
  `sessionStorage` (`ip-menu-return`); la pagina nuova nasce con il menu già aperto e l'onda si ritira, così
  l'animazione è continua.
- **Accessibilità:** con menu o finestra recensioni aperti il resto della pagina è `inert`; Esc li chiude; il
  focus torna al pulsante di partenza; `prefers-reduced-motion` è rispettato.
- **Google:** titoli e descrizioni unici, `canonical`, Open Graph/Twitter (con `image/og-image.jpg`), dati strutturati
  JSON-LD («Restaurant» scritto in `index.html`; «Menu» con tutti i piatti generato da `menu-data.js`, quindi sempre
  aggiornato), `sitemap.xml`, `robots.txt`. Se cambia l'indirizzo del sito, aggiornare questi file.
- **Pubblicazione:** GitHub Pages dal ramo `main`, cartella radice (repo `42Paolo/SiteCarra`). Il file vuoto
  `.nojekyll` dice a GitHub di pubblicare i file così come sono, senza elaborarli.
