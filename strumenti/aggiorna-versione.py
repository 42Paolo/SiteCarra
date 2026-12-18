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
Mette la data di oggi come nuovo numero in tutte le pagine e, già che c'è, riscrive i piatti dentro
index.html (strumenti/prerender-menu.js) perché Google li legga subito.
"""
import datetime
import glob
import os
import re
import shutil
import subprocess

radice = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")

# prima di tutto riscrive i piatti dentro index.html (li legge Google): usa gli stessi js/menu-data.js e js/menu-render.js
nodo = shutil.which("node")
if nodo:
    r = subprocess.run([nodo, os.path.join(radice, "strumenti", "prerender-menu.js")], capture_output=True, text=True)
    print((r.stdout + r.stderr).strip())
else:
    print("ATTENZIONE: Node.js non trovato, i piatti scritti nell'HTML di index.html NON sono stati aggiornati (node strumenti/prerender-menu.js)")
oggi = datetime.date.today().strftime("%Y%m%d")

# se oggi hai già aggiornato, aggiunge una lettera in più (a, b, c... poi aa, ab, ...) per avere un numero sempre NUOVO
trovati = set()
pagine = glob.glob(os.path.join(radice, "*.html"))
for p in pagine:
    trovati |= set(re.findall(r"\?v=(\d{8}[a-z]*)", open(p, encoding="utf-8").read()))
nuovo = oggi + "a"
di_oggi = sorted((v for v in trovati if v.startswith(oggi)), key=lambda v: (len(v), v))
if di_oggi:
    # la lettera avanza come un contatore: ...y, z, aa, ab, ... (mai simboli strani dopo la «z»)
    lettere = list(di_oggi[-1][8:] or "")
    i = len(lettere) - 1
    while i >= 0 and lettere[i] == "z":
        lettere[i] = "a"
        i -= 1
    if i >= 0:
        lettere[i] = chr(ord(lettere[i]) + 1)
    else:
        lettere.insert(0, "a")
    nuovo = oggi + "".join(lettere) if di_oggi[-1][8:] else oggi + "a"

for p in pagine:
    testo = open(p, encoding="utf-8").read()
    # solo i link a css/ e js/ delle pagine (le immagini negli stili hanno il loro numero)
    nuovo_testo = re.sub(r'((?:css|js)/[\w.-]+\.(?:css|js))\?v=\d{8}[a-z]*', r"\1?v=" + nuovo, testo)
    if nuovo_testo != testo:
        open(p, "w", encoding="utf-8").write(nuovo_testo)
        print("Aggiornato:", os.path.basename(p))
print("Nuova versione:", nuovo)
