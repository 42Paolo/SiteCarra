#!/usr/bin/env python3
"""
CONTROLLO DEL SITO — da lanciare PRIMA di pubblicare

Cosa fa (in pochi secondi, non cambia nessun file):
  • controlla che ogni foto, font, css e js nominato nel sito ESISTA davvero
  • controlla che ogni piatto con foto abbia anche la versione piccola (-450)
  • controlla che le parti ripetute (menu a tendina, footer) siano uguali in tutte le pagine
  • controlla titolo, descrizione, h1, alt delle immagini (cose che contano per Google)
  • ti dice se ci sono immagini in image/ che nessuno usa più

Come si usa (da Terminale, nella cartella del progetto):
    python3 strumenti/controlla-sito.py

Legenda:  ✔ tutto bene   ⚠ da guardare (non blocca)   ✖ errore da sistemare
"""
import glob
import os
import re
import subprocess
import sys

RADICE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
os.chdir(RADICE)

errori, avvisi = [], []


def ok(msg):
    print("  ✔", msg)


def err(msg):
    errori.append(msg)
    print("  ✖", msg)


def avv(msg):
    avvisi.append(msg)
    print("  ⚠", msg)


def leggi(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def pagina(p):
    """testo della pagina senza i commenti <!-- … --> (dentro ci sono esempi che non sono file veri)"""
    return re.sub(r"<!--.*?-->", "", leggi(p), flags=re.S)


PAGINE = sorted(glob.glob("*.html"))
CSS = sorted(glob.glob("css/*.css"))
JS = sorted(glob.glob("js/*.js"))


def locale(rif):
    """True se il riferimento è un file del sito (non un link esterno, mail, telefono, ancora)."""
    return rif and not re.match(r"^(https?:|mailto:|tel:|#|data:|//)", rif)


def senza_commenti(testo):
    """toglie i commenti /* … */ (dentro ci sono esempi che non sono file veri)"""
    return re.sub(r"/\*.*?\*/", "", testo, flags=re.S)


def pulisci(rif):
    return rif.split("#")[0].split("?")[0]


# ------------------------------------------------------------------ 1. file nominati ma mancanti
print("\n1) File nominati nel sito: esistono tutti?")
mancanti, usati = [], set()
for p in PAGINE:
    t = pagina(p)
    rifs = re.findall(r'(?:href|src|imagesrcset|srcset)="([^"]+)"', t)
    espansi = []
    for r in rifs:  # srcset = "file 450w, file 900w"
        for pezzo in r.split(","):
            espansi.append(pezzo.strip().split(" ")[0])
    for r in espansi:
        if locale(r):
            f = os.path.normpath(pulisci(r))
            usati.add(f)
            if f and not os.path.exists(f) and not f.endswith("/"):
                mancanti.append((p, r))
for c in CSS:
    t = senza_commenti(leggi(c))
    for r in re.findall(r"url\(['\"]?([^'\")]+)['\"]?\)", t):
        if locale(r) and "%" not in r:
            f = os.path.normpath(os.path.join(os.path.dirname(c), pulisci(r)))
            usati.add(f)
            if not os.path.exists(f):
                mancanti.append((c, r))
for j in JS:
    t = senza_commenti(leggi(j))
    for r in re.findall(r"[\"'](image/[^\"']+\.(?:webp|jpg|jpeg|png|svg))[\"']", t):
        usati.add(os.path.normpath(r))
        if not os.path.exists(r):
            mancanti.append((j, r))
if mancanti:
    for dove, r in mancanti:
        err(f"{dove} cita «{r}» ma il file non c'è")
else:
    ok(f"tutti i file nominati esistono ({len(usati)} controllati)")

# ------------------------------------------------------------------ 2. menu
print("\n2) Piatti (js/menu-data.js)")
dati = senza_commenti(leggi("js/menu-data.js"))
piatti = re.findall(r"\{\s*n:\s*\"((?:[^\"\\]|\\.)*)\"([^}]*)\}", dati)
nomi = [n for n, _ in piatti]
doppi = {n for n in nomi if nomi.count(n) > 1}
if doppi:
    avv("nome ripetuto: " + ", ".join(sorted(doppi)) + " (va bene solo se è voluto)")
senza_foto = [n for n, resto in piatti if "img:" not in resto]
errori_prima = len(errori)
for n, resto in piatti:
    m = re.search(r'img:\s*"([^"]+)"', resto)
    if m:
        grande = m.group(1)
        piccola = re.sub(r"\.webp$", "-450.webp", grande)
        usati.add(os.path.normpath(grande))
        usati.add(os.path.normpath(piccola))
        if not os.path.exists(grande):
            err(f"«{n}»: manca la foto {grande}")
        if not os.path.exists(piccola):
            err(f"«{n}»: manca la versione piccola {piccola} (si crea con strumenti/prepara-foto.py)")
if len(errori) == errori_prima:
    ok(f"{len(piatti)} piatti, tutte le foto indicate ci sono (grandi e piccole)")
if senza_foto:
    print(f"    (senza foto per ora: {len(senza_foto)} piatti — va bene, compare il cerchio vuoto)")

# ------------------------------------------------------------------ 3. parti ripetute
print("\n3) Parti uguali in tutte le pagine (menu a tendina, footer)")


def overlay(t):
    a = t.index('<div class="menu-overlay"')
    b = t.index('<script src="js/overlay.js')
    blocco = t[a:b]
    blocco = blocco.replace(" ov-link--gold", "").replace(' aria-current="page"', "")
    blocco = re.sub(r'href="(?:index\.html)?#antipasti"', 'href="#antipasti"', blocco)
    return blocco


rif = None
for p in PAGINE:
    t = leggi(p)
    if '<div class="menu-overlay"' not in t:
        avv(f"{p}: non ha il menu a tendina")
        continue
    o = overlay(t)
    if rif is None:
        rif, nome_rif = o, p
    elif o != rif:
        err(f"il menu a tendina di {p} è diverso da quello di {nome_rif}: va cambiato uguale in tutte le pagine")
if not any("menu a tendina" in e for e in errori):
    ok("menu a tendina identico in tutte le pagine")

footer = {}
for p in PAGINE:
    t = leggi(p)
    if "<footer" in t:
        footer[p] = t[t.index("<footer"):t.index("</footer>")]
if len(set(footer.values())) > 1:
    err("il footer è diverso tra: " + ", ".join(footer) + " (indirizzo e orari vanno cambiati uguali)")
else:
    ok("footer identico (" + ", ".join(footer) + ")")

# ------------------------------------------------------------------ 4. versioni css/js
print("\n4) Numero di versione dei file css/js (?v=…)")
versioni = set()
for p in PAGINE:
    versioni |= set(re.findall(r'(?:css|js)/[\w.-]+\.(?:css|js)\?v=(\d{8}[a-z]*)', leggi(p)))
if len(versioni) == 1:
    ok(f"stessa versione ovunque ({next(iter(versioni))})")
else:
    avv("versioni diverse tra le pagine: " + ", ".join(sorted(versioni)) + "  → lancia strumenti/aggiorna-versione.py")
for p in PAGINE:
    for f in re.findall(r'(?:href|src)="((?:css|js)/[\w.-]+\.(?:css|js))"', leggi(p)):
        avv(f"{p}: «{f}» è senza ?v=… (il telefono potrebbe tenere la versione vecchia)")

# ------------------------------------------------------------------ 5. SEO / accessibilità
print("\n5) Google e accessibilità (per ogni pagina)")
for p in PAGINE:
    t = pagina(p)
    titolo = re.search(r"<title>(.*?)</title>", t, re.S)
    desc = re.search(r'<meta name="description" content="([^"]*)"', t)
    problemi = []
    if not titolo or not titolo.group(1).strip():
        problemi.append("manca il <title>")
    if not desc:
        problemi.append("manca la description")
    elif not 50 <= len(desc.group(1)) <= 180:
        problemi.append(f"la description è lunga {len(desc.group(1))} caratteri (meglio 50–180)")
    if '<link rel="canonical"' not in t:
        problemi.append("manca il link canonical")
    if 'property="og:image"' not in t:
        problemi.append("manca og:image (anteprima WhatsApp/Facebook)")
    n_h1 = len(re.findall(r"<h1[\s>]", t))
    if n_h1 != 1:
        problemi.append(f"ci sono {n_h1} titoli h1 (ne serve 1)")
    for tag in re.findall(r"<img\b[^>]*>", t):
        if "alt=" not in tag:
            problemi.append("c'è un'immagine senza alt: " + tag[:70])
    if '<html lang="it">' not in t:
        problemi.append('manca <html lang="it">')
    if problemi:
        for pr in problemi:
            err(f"{p}: {pr}")
    else:
        ok(f"{p}: titolo, descrizione, h1, canonical, anteprima social a posto")
sm = leggi("sitemap.xml") if os.path.exists("sitemap.xml") else ""
for p in PAGINE:
    if p != "index.html" and p not in sm:
        avv(f"{p} non è nella sitemap.xml")

# ------------------------------------------------------------------ 6. immagini non usate
print("\n6) Immagini che nessuno usa")
try:
    tracciati = subprocess.check_output(["git", "ls-files", "image", "fonts"], text=True).split("\n")
except Exception:
    tracciati = [f for f in glob.glob("image/**/*", recursive=True) if os.path.isfile(f)]
inutili = []
sorgenti = "".join(leggi(f) for f in PAGINE + CSS + JS)
for f in tracciati:
    if not f or f.startswith("image/og-image"):
        continue
    base = os.path.basename(f)
    if os.path.normpath(f) in usati or base in sorgenti:
        continue
    if re.search(r"-(450|1400)\.webp$", base) and re.sub(r"-(450|1400)\.webp$", ".webp", base) in sorgenti:
        continue
    inutili.append(f)
if inutili:
    for f in inutili:
        avv(f"non usata: {f}  → se non serve, spostala in foto-vecchie/")
else:
    ok("nessuna immagine inutilizzata")

# ------------------------------------------------------------------ esito
print()
if errori:
    print(f"RISULTATO: {len(errori)} errori da sistemare, {len(avvisi)} avvisi.")
    sys.exit(1)
print(f"RISULTATO: nessun errore ✔  ({len(avvisi)} avvisi da guardare)")
