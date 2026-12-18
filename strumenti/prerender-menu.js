#!/usr/bin/env node
/* ============================================================
   SCRIVE I PIATTI NELL'HTML DELLA HOME (serve a Google)

   Perché: i piatti vengono disegnati dal JavaScript (js/menu-render.js, partendo da js/menu-data.js).
   Google di solito esegue il JavaScript, ma può farlo in ritardo o non caricare qualche file: in
   quel caso vedrebbe la home senza piatti. Questo strumento fa girare lo STESSO codice di
   menu-render.js e scrive il risultato direttamente dentro index.html, tra due segni:
       <!--MENU-STATICO-->  ...piatti...  <!--/MENU-STATICO-->
   Nel browser dei clienti non cambia niente: il codice riconosce che i piatti sono già lì
   (stessa «firma», attributo data-sig) e non li ridisegna; se invece i piatti sono cambiati
   e l'HTML non è stato rigenerato, ridisegna tutto da zero come prima.

   Quando serve: ogni volta che cambi js/menu-data.js o js/menu-render.js.
   (Lo fa da solo anche  python3 strumenti/aggiorna-versione.py)

   Come si usa (da Terminale, nella cartella del progetto):
       node strumenti/prerender-menu.js           riscrive i piatti in index.html
       node strumenti/prerender-menu.js --check   controlla soltanto (esce con errore se sono vecchi)
   Serve Node.js (già installato su questo Mac). Non ha bisogno di altro.
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const SITO = 'https://inpiazzacaldine.it/';
const soloControllo = process.argv.includes('--check');
const leggi = f => fs.readFileSync(path.join(root, f), 'utf8');

/* --- un finto «document» con quel poco che serve a menu-render.js --- */
const contenitori = {};
let tagSchema = null;
const finto = {
  baseURI: SITO,                                   /* gli indirizzi delle foto nei dati per Google partono da qui */
  querySelector(sel) {
    const m = /data-cat="([^"]+)"/.exec(sel);
    if (!m) return null;
    return contenitori[m[1]] || (contenitori[m[1]] = {
      innerHTML: '', attrs: {},
      getAttribute(n) { return Object.prototype.hasOwnProperty.call(this.attrs, n) ? this.attrs[n] : null; },
      setAttribute(n, v) { this.attrs[n] = String(v); }
    });
  },
  getElementById() { return null; },
  createElement() { return {}; },
  head: { appendChild(el) { tagSchema = el; } }
};
const sandbox = { document: finto, URL, console };
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(leggi('js/menu-data.js'), sandbox, { filename: 'js/menu-data.js' });
vm.runInContext(leggi('js/menu-render.js'), sandbox, { filename: 'js/menu-render.js' });

/* --- legge index.html e riscrive i piatti nell'ordine in cui compaiono nella pagina --- */
const FILE = 'index.html';
const originale = leggi(FILE);
let html = originale;

const categorie = [...originale.matchAll(/<div class="dish-list" data-cat="([a-z]+)"/g)].map(m => m[1]);
if (!categorie.length) { console.error('Non trovo nessun <div class="dish-list"> in index.html'); process.exit(2); }

categorie.forEach(cat => {
  sandbox.IPMenu.render(cat);                      /* stesso ordine della pagina: la prima foto è «eager», le altre «lazy» */
  const c = contenitori[cat];
  if (!c || !c.innerHTML) { console.error('Nessun piatto per la categoria «' + cat + '» in menu-data.js'); process.exit(2); }
  if (c.innerHTML.includes('-->')) { console.error('Un testo dei piatti contiene «-->»: non posso scriverlo nell\'HTML'); process.exit(2); }
  const nuovo = '<div class="dish-list" data-cat="' + cat + '" data-sig="' + c.attrs['data-sig'] + '">'
    + '<!--MENU-STATICO-->' + c.innerHTML + '<!--/MENU-STATICO--></div>';
  const re = new RegExp('<div class="dish-list" data-cat="' + cat + '"[^>]*>(?:<!--MENU-STATICO-->[\\s\\S]*?<!--/MENU-STATICO-->)?</div>');
  if (!re.test(html)) { console.error('Non riesco a riscrivere la categoria «' + cat + '» in index.html'); process.exit(2); }
  html = html.replace(re, () => nuovo);
});

/* --- anche l'elenco del menu «per Google» (dati strutturati) nella testa della pagina --- */
sandbox.IPMenu.addSchema();
const json = tagSchema.textContent;
if (json.includes('</') || json.includes('<!--')) { console.error('I dati del menu contengono un carattere che non posso scrivere nell\'HTML'); process.exit(2); }
const blocco = '<!--MENU-SCHEMA--><script type="application/ld+json" id="menu-schema">' + json + '</script><!--/MENU-SCHEMA-->';
const reSchema = /<!--MENU-SCHEMA-->[\s\S]*?<!--\/MENU-SCHEMA-->/;
if (reSchema.test(html)) {
  html = html.replace(reSchema, () => blocco);
} else {
  /* prima volta: lo mette subito dopo i dati del ristorante, nella testa */
  const i = html.indexOf('<script type="application/ld+json">');
  const fine = i < 0 ? -1 : html.indexOf('</script>', i);
  if (fine < 0) { console.error('Non trovo i dati del ristorante (ld+json) nella testa di index.html'); process.exit(2); }
  const pos = fine + '</script>'.length;
  html = html.slice(0, pos) + '\n' + blocco + html.slice(pos);
}

if (html === originale) { console.log('Piatti già scritti nell\'HTML e aggiornati: niente da fare.'); process.exit(0); }
if (soloControllo) {
  console.error('I piatti scritti in index.html non corrispondono a js/menu-data.js: lancia  node strumenti/prerender-menu.js');
  process.exit(1);
}
fs.writeFileSync(path.join(root, FILE), html);
console.log('Piatti scritti nell\'HTML di index.html (' + categorie.join(', ') + ').');
