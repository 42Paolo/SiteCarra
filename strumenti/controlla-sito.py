#!/usr/bin/env python3
"""
CONTROLLO DEL SITO — da lanciare PRIMA di pubblicare

Cosa fa (in pochi secondi, non cambia nessun file):
  • controlla che ogni foto, font, css e js nominato nel sito ESISTA davvero
  • controlla che ogni piatto con foto abbia anche la versione piccola (-450)
  • controlla che le parti ripetute (menu a tendina, footer) siano uguali in tutte le pagine
  • controlla titolo, descrizione, h1, alt delle immagini (cose che contano per Google)
  • controlla che gli indirizzi (canonical, anteprime social, sitemap, robots) siano quelli del dominio vero
    e che .htaccess nasconda README.md, strumenti/ e i file di git sul sito
  • ti dice se ci sono immagini in image/ che nessuno usa più
  • elenca i dati ancora da compilare (scritti [[COSÌ]], più il link Instagram vuoto): finché ce n'è
    anche uno solo il sito NON è pronto per la consegna (e strumenti/crea-zip.py non prepara il file ZIP)

Come si usa (da Terminale, nella cartella del progetto):
    python3 strumenti/controlla-sito.py

Legenda:  ✔ tutto bene   ⚠ da guardare (non blocca)   ✖ errore da sistemare
"""
import glob
import os
import re
import shutil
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


# I file google*.html (verifica di Google Search Console) non sono pagine del sito: restano fuori dai controlli.
PAGINE = sorted(f for f in glob.glob("*.html") if not os.path.basename(f).startswith("google"))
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

# i piatti sono scritti anche nell'HTML di index.html (per Google): devono essere uguali a menu-data.js
nodo = shutil.which("node")
if nodo:
    r = subprocess.run([nodo, "strumenti/prerender-menu.js", "--check"], capture_output=True, text=True)
    if r.returncode == 0:
        ok("i piatti scritti nell'HTML di index.html (per Google) sono aggiornati")
    else:
        err("i piatti scritti nell'HTML di index.html non sono aggiornati (lancia: node strumenti/prerender-menu.js)  " + (r.stderr or r.stdout).strip())
else:
    avv("Node.js non trovato: non posso controllare che i piatti scritti nell'HTML di index.html siano aggiornati")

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

footer, legale = {}, {}
for p in PAGINE:
    t = leggi(p)
    if "<footer" in t:
        blocco = t[t.index("<footer"):t.index("</footer>")]
        m = re.search(r'<p class="footer__legal">.*?</p>', blocco, re.S)
        legale[p] = m.group(0) if m else None
        if "site-footer--min" not in blocco:  # il footer completo (con indirizzo e orari) c'è solo nelle pagine «grandi»
            footer[p] = blocco
if len(set(footer.values())) > 1:
    err("il footer è diverso tra: " + ", ".join(footer) + " (indirizzo e orari vanno cambiati uguali)")
else:
    ok("footer completo identico (" + ", ".join(footer) + ")")
senza_legale = [p for p in PAGINE if not legale.get(p)]
if senza_legale:
    err("manca la riga legale (ragione sociale, partita IVA, link a privacy.html) in: " + ", ".join(senza_legale))
elif len(set(legale.values())) > 1:
    err("la riga legale in fondo alle pagine è diversa: va cambiata uguale in tutte")
else:
    ok("riga legale identica in tutte le " + str(len(PAGINE)) + " pagine")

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

# indirizzo del sito: ogni pagina deve dichiarare quello vero (il sito esce da Hostinger, non più da github.io)
DOMINIO = "https://inpiazzacaldine.it"
problemi_ind = []
for p in PAGINE:
    t = pagina(p)
    atteso = DOMINIO + "/" + ("" if p == "index.html" else p)
    for nome, rx in (("canonical", r'<link rel="canonical" href="([^"]*)"'), ("og:url", r'property="og:url" content="([^"]*)"')):
        m = re.search(rx, t)
        if m and m.group(1) != atteso:
            problemi_ind.append(f"{p}: {nome} è «{m.group(1)}», doveva essere «{atteso}»")
    for nome, rx in (("og:image", r'property="og:image" content="([^"]*)"'), ("twitter:image", r'name="twitter:image" content="([^"]*)"')):
        m = re.search(rx, t)
        if m:
            if not m.group(1).startswith(DOMINIO + "/"):
                problemi_ind.append(f"{p}: {nome} non parte da {DOMINIO}/ («{m.group(1)}»)")
            elif not os.path.exists(m.group(1)[len(DOMINIO) + 1:]):
                problemi_ind.append(f"{p}: {nome} punta a un file che non esiste («{m.group(1)}»)")
for loc in re.findall(r"<loc>([^<]*)</loc>", sm):
    if not loc.startswith(DOMINIO + "/"):
        problemi_ind.append(f"sitemap.xml: «{loc}» non parte da {DOMINIO}/")
rb = leggi("robots.txt") if os.path.exists("robots.txt") else ""
if f"Sitemap: {DOMINIO}/sitemap.xml" not in rb:
    problemi_ind.append(f"robots.txt: manca la riga «Sitemap: {DOMINIO}/sitemap.xml»")
for f in PAGINE + CSS + JS + ["sitemap.xml", "robots.txt"]:
    if os.path.exists(f) and re.search(r"github\.io|42paolo", pagina(f) if f.endswith(".html") else leggi(f), re.I):
        problemi_ind.append(f"{f}: c'è ancora un indirizzo di github.io o dell'account git")
for pr in problemi_ind:
    err(pr)
if not problemi_ind:
    ok(f"indirizzo del sito ({DOMINIO}): canonical, anteprime social, sitemap e robots sono coerenti")

# .htaccess: nasconde sul sito i file di lavoro che stanno nella repo
ht = leggi(".htaccess") if os.path.exists(".htaccess") else ""
if not ht:
    err(".htaccess mancante: README.md e strumenti/ sarebbero pubblici sul dominio")
elif "README" not in ht or "strumenti" not in ht or r"\.(git" not in ht:
    err(".htaccess non nasconde tutti i file di lavoro (README.md, strumenti/, file di git)")
else:
    ok(".htaccess presente: README.md, strumenti/ e file di git non sono visibili sul sito")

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

# ------------------------------------------------------------------ 7. dati ancora da compilare
print("\n7) Dati ancora da compilare (servono per la consegna)")
da_compilare = []
for f in PAGINE + JS:
    t = pagina(f) if f.endswith(".html") else senza_commenti(leggi(f))
    for m in sorted(set(re.findall(r"\[\[[^\]]+\]\]", t))):
        da_compilare.append(f"{f}: {m}")
for nome in re.findall(r"name:\s*'([^']+)',\s*href:\s*''", leggi("js/overlay.js")):
    da_compilare.append(f"js/overlay.js: link {nome} vuoto (l'icona si vede ma non si può premere: scrivi il link, o togli l'icona)")
if da_compilare:
    for d in da_compilare:
        print("  ⏳", d)
else:
    ok("niente da compilare")

# ------------------------------------------------------------------ esito
print()
if errori:
    print(f"RISULTATO: {len(errori)} errori da sistemare, {len(avvisi)} avvisi.")
    sys.exit(1)
print(f"RISULTATO: nessun errore ✔  ({len(avvisi)} avvisi da guardare)")
if da_compilare:
    print(f"CONSEGNA: NON ancora pronta, mancano {len(da_compilare)} dati da compilare (sezione 7).")
else:
    print("CONSEGNA: pronta, si può preparare il file ZIP con strumenti/crea-zip.py")
