#!/usr/bin/env python3
"""
AGGIORNA IL "NUMERO DI VERSIONE" DEI FILE (serve dopo aver cambiato CSS o JS)

Perché: il telefono di chi ha già visitato il sito si tiene in memoria i vecchi file
css/js. Cambiando il numero dopo il "?v=" (es. css/base.css?v=20261130a) il telefono
capisce che c'è una versione nuova e la scarica.

Quando serve: ogni volta che modifichi un file dentro  css/  o  js/
(compreso js/menu-data.js, cioè l'elenco dei piatti). Se cambi solo
una pagina .html o un'immagine NON serve.

Come si usa (da Terminale, nella cartella del progetto):
    python3 strumenti/aggiorna-versione.py
Mette la data di oggi come nuovo numero in tutte le pagine.
"""
import datetime
import glob
import os
import re

radice = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
oggi = datetime.date.today().strftime("%Y%m%d")

# se oggi hai già aggiornato, aggiunge una lettera in più (a, b, c...) per avere un numero sempre NUOVO
trovati = set()
pagine = glob.glob(os.path.join(radice, "*.html"))
for p in pagine:
    trovati |= set(re.findall(r"\?v=(\d{8}[a-z]?)", open(p, encoding="utf-8").read()))
nuovo = oggi + "a"
di_oggi = sorted(v for v in trovati if v.startswith(oggi))
if di_oggi:
    ultima = di_oggi[-1][8:] or "`"       # "`" è il carattere prima di "a"
    nuovo = oggi + chr(ord(ultima) + 1)

for p in pagine:
    testo = open(p, encoding="utf-8").read()
    # solo i link a css/ e js/ delle pagine (le immagini negli stili hanno il loro numero)
    nuovo_testo = re.sub(r'((?:css|js)/[\w.-]+\.(?:css|js))\?v=\d{8}[a-z]?', r"\1?v=" + nuovo, testo)
    if nuovo_testo != testo:
        open(p, "w", encoding="utf-8").write(nuovo_testo)
        print("Aggiornato:", os.path.basename(p))
print("Nuova versione:", nuovo)
