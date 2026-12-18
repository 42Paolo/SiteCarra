#!/usr/bin/env python3
"""
CREA IL FILE ZIP DA CARICARE A MANO SU HOSTINGER (alternativa al collegamento con GitHub)

Di solito il sito si aggiorna da solo: Hostinger è collegato al ramo main della repo e non serve nessun
ZIP. Questo strumento serve per caricare il sito a mano (o per fare una prova) in versione ancora più
pulita: senza commenti e con le date della sitemap aggiornate.

Cosa fa: prepara in ~/Downloads il file  inpiazzacaldine-sito.zip  con SOLO ciò che serve per
mettere il sito online. Il progetto in questa cartella NON viene toccato (i commenti restano qui,
nel ZIP no).

Nel ZIP finiscono:  le pagine .html, css/, js/, fonts/, image/, favicon, robots.txt, sitemap.xml, .htaccess
                    (solo file già salvati in git: niente foto-vecchie, niente file di lavoro)
Nel ZIP NON ci sono: README.md, strumenti/, .gitignore, .nojekyll, file nascosti del Mac
Cosa cambia nelle copie dentro il ZIP (e solo lì):
  • spariscono tutti i commenti (html, css, js) e le righe vuote che restano
  • nella sitemap la data di ogni pagina è quella dell'ultima modifica salvata in git
  • se si usa --dominio con un altro indirizzo, quello della repo viene sostituito con il nuovo

Prima di creare il file controlla tutto: indirizzi, collegamenti, JSON per Google, sintassi dei js,
nessun commento rimasto, nessun file inutile. Se qualcosa non torna non crea nulla e spiega perché.

La consegna è bloccata finché ci sono dati da compilare (le scritte [[COSÌ]], il link Instagram vuoto):
strumenti/controlla-sito.py li elenca. Per fare solo una prova con i dati mancanti: --bozza
(crea inpiazzacaldine-sito-BOZZA.zip, da NON caricare online).

Come si usa (da Terminale, nella cartella del progetto):
    python3 strumenti/crea-zip.py
Opzioni:
    --dominio https://altro-indirizzo.it   (se il dominio cambia; di solito non serve)
    --bozza                                (prova con dati mancanti, file con BOZZA nel nome)
    --uscita /percorso/file.zip            (dove salvare; di solito non serve)
    --estrai /cartella/vuota               (lascia anche il sito già aperto in una cartella, per provarlo)
"""
import argparse
import datetime
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile

RADICE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
os.chdir(RADICE)

DOMINIO_STANDARD = "https://inpiazzacaldine.it"  # è l'indirizzo scritto nei file della repo
NOMI_ESCLUSI = {".gitignore", ".nojekyll", "README.md"}
CARTELLE_ESCLUSE = ("strumenti/",)
TESTO = (".html", ".css", ".js", ".xml", ".txt")
GIA_COMPRESSI = (".webp", ".jpg", ".jpeg", ".png", ".mp4", ".woff2", ".ico")
DATA_FISSA = (2026, 1, 1, 0, 0, 0)  # stessa data per tutti i file: due ZIP uguali sono identici, byte per byte


class Stop(Exception):
    pass


def ferma(msg):
    raise Stop(msg)


# ---------------------------------------------------------------- togliere i commenti
def togli_commenti_css(t):
    out, i, n = [], 0, len(t)
    while i < n:
        c = t[i]
        if c in "\"'":
            j = i + 1
            while j < n and t[j] != c:
                j += 2 if t[j] == "\\" else 1
            out.append(t[i:j + 1])
            i = j + 1
        elif t.startswith("/*", i):
            j = t.find("*/", i + 2)
            if j < 0:
                ferma("commento CSS non chiuso")
            i = j + 2
            if out and out[-1][-1:].strip() and i < n and t[i].strip():
                out.append(" ")  # a/**/b non deve diventare ab
        else:
            out.append(c)
            i += 1
    return "".join(out)


PAROLE_PRIMA_DI_REGEX = {"return", "typeof", "case", "in", "of", "delete", "void", "throw", "new", "else", "do", "instanceof"}


def togli_commenti_js(t):
    """toglie // e /* */ senza toccare stringhe, template e regex"""
    out, i, n = [], 0, len(t)
    pila = []  # dentro un template: ("expr", livello graffe) quando siamo in ${ … }
    ultimo = ""  # ultimo carattere "vero" scritto (serve per capire se una / è una regex o una divisione)
    ultima_parola = ""

    def regex_possibile():
        if ultima_parola in PAROLE_PRIMA_DI_REGEX:
            return True
        return ultimo == "" or ultimo in "(,=:[!&|?{};+-*%<>~^"

    def scrivi(s):
        nonlocal ultimo, ultima_parola
        out.append(s)
        s2 = s.rstrip()
        if s2:
            ultimo = s2[-1]
            m = re.search(r"[A-Za-z_$][\w$]*$", s2)
            ultima_parola = m.group(0) if m else ""

    def template(i):
        """legge da dopo il ` fino al ` finale, restituendo la posizione dopo la chiusura"""
        j = i
        while j < n:
            c = t[j]
            if c == "\\":
                j += 2
            elif c == "\n":
                ferma("un template JS va a capo: lo script non sa tenerlo intatto (scrivilo su una riga)")
            elif c == "`":
                return j + 1
            elif t.startswith("${", j):
                livello, j = 1, j + 2
                while j < n and livello:
                    if t[j] in "\"'":
                        q, j = t[j], j + 1
                        while t[j] != q:
                            j += 2 if t[j] == "\\" else 1
                    elif t[j] == "{":
                        livello += 1
                    elif t[j] == "}":
                        livello -= 1
                    j += 1
            else:
                j += 1
        ferma("template JS non chiuso")

    while i < n:
        c = t[i]
        if c in "\"'":
            j = i + 1
            while j < n and t[j] != c:
                if t[j] == "\n":
                    ferma("stringa JS non chiusa su una riga")
                j += 2 if t[j] == "\\" else 1
            scrivi(t[i:j + 1])
            i = j + 1
        elif c == "`":
            j = template(i + 1)
            scrivi(t[i:j])
            i = j
        elif t.startswith("//", i):
            j = t.find("\n", i)
            i = n if j < 0 else j
        elif t.startswith("/*", i):
            j = t.find("*/", i + 2)
            if j < 0:
                ferma("commento JS non chiuso")
            i = j + 2
            if out and out[-1][-1:].strip() and i < n and t[i].strip():
                out.append(" ")
        elif c == "/" and regex_possibile():
            j, in_classe = i + 1, False
            while j < n:
                if t[j] == "\\":
                    j += 2
                    continue
                if t[j] == "\n":
                    ferma("regex JS non chiusa")
                if t[j] == "[":
                    in_classe = True
                elif t[j] == "]":
                    in_classe = False
                elif t[j] == "/" and not in_classe:
                    break
                j += 1
            j += 1
            while j < n and t[j].isalpha():
                j += 1
            scrivi(t[i:j])
            i = j
        else:
            prima = out[-1][-1:] if out else ""
            out.append(c)
            if c.isalnum() or c in "_$":
                ultima_parola = ultima_parola + c if prima and (prima.isalnum() or prima in "_$") else c
                ultimo = c
            elif c.strip():
                ultima_parola = ""
                ultimo = c
            i += 1
    return "".join(out)


def togli_commenti_html(t):
    """toglie <!-- … --> dall'html e i commenti dentro gli <script> e <style> (il JSON per Google resta com'è)"""
    if re.search(r"<(pre|textarea)\b", t):
        ferma("c'è un <pre> o <textarea>: lo script non sa togliere le righe vuote senza rovinarlo")
    pezzi, pos = [], 0
    for m in re.finditer(r"(<(script|style)\b([^>]*)>)(.*?)(</\2>)", t, flags=re.S | re.I):
        pezzi.append(re.sub(r"<!--.*?-->", "", t[pos:m.start()], flags=re.S))
        apertura, tag, attr, corpo, chiusura = m.group(1), m.group(2).lower(), m.group(3), m.group(4), m.group(5)
        if "<!--" in corpo:
            ferma("c'è un <!-- dentro uno script o uno stile")
        if tag == "style":
            corpo = togli_commenti_css(corpo)
        elif "json" not in attr.lower():
            corpo = togli_commenti_js(corpo)
        pezzi.append(apertura + corpo + chiusura)
        pos = m.end()
    pezzi.append(re.sub(r"<!--.*?-->", "", t[pos:], flags=re.S))
    return "".join(pezzi)


def senza_righe_vuote(t):
    return "\n".join(r.rstrip() for r in t.split("\n") if r.strip()) + "\n"


# ---------------------------------------------------------------- git
def git(*args):
    return subprocess.check_output(["git", *args], text=True, cwd=RADICE)


def file_del_sito():
    tutti = git("ls-files").split("\n")
    return sorted(
        f for f in tutti
        if f and os.path.basename(f) not in NOMI_ESCLUSI and not f.startswith(CARTELLE_ESCLUSE)
        and os.path.basename(f) != ".DS_Store"
    )


def data_ultima_modifica(f):
    d = git("log", "-1", "--format=%cs", "--", f).strip()
    return d or datetime.date.today().isoformat()


# ---------------------------------------------------------------- costruzione del contenuto
def prepara(files, dominio):
    """restituisce {percorso: bytes} con le copie pulite e il nuovo indirizzo"""
    risultato, risparmiati = {}, 0
    for f in files:
        if not os.path.exists(f):
            ferma(f"{f} è salvato in git ma non c'è più nella cartella")
        with open(f, "rb") as fh:
            dati = fh.read()
        if f.endswith(TESTO):
            testo = dati.decode("utf-8")
            prima = len(dati)
            try:
                if f.endswith(".html"):
                    testo = togli_commenti_html(testo)
                elif f.endswith(".css"):
                    testo = togli_commenti_css(testo)
                elif f.endswith(".js"):
                    testo = togli_commenti_js(testo)
                if f.endswith((".html", ".css", ".js")):
                    testo = senza_righe_vuote(testo)
            except Stop as e:
                ferma(f"{f}: {e}")
            testo = testo.replace(DOMINIO_STANDARD, dominio)
            if f == "sitemap.xml":
                def data_pagina(m):
                    loc = m.group(1)
                    pagina = loc.replace(dominio, "").lstrip("/") or "index.html"
                    return f"<loc>{loc}</loc><lastmod>{data_ultima_modifica(pagina)}</lastmod>"
                testo = re.sub(r"<loc>([^<]+)</loc><lastmod>[^<]*</lastmod>", data_pagina, testo)
            dati = testo.encode("utf-8")
            risparmiati += prima - len(dati)
        risultato[f] = dati
    return risultato, risparmiati


# ---------------------------------------------------------------- verifiche sul contenuto finale
def locale(rif):
    return bool(rif) and not re.match(r"^(https?:|mailto:|tel:|#|data:|//|javascript:)", rif)


def verifica(contenuto, dominio, bozza):
    errori = []
    nomi = set(contenuto)

    def testo(f):
        return contenuto[f].decode("utf-8")

    def a_percorso(rif, base=""):
        if rif.startswith(dominio):
            rif = rif[len(dominio):]
        rif = rif.split("#")[0].split("?")[0]
        if rif.startswith("/"):
            rif = rif[1:]
        p = os.path.normpath(os.path.join(base, rif)) if rif else "index.html"
        return "index.html" if p in (".", "") else p

    citati = set()
    pagine = [f for f in nomi if f.endswith(".html")]
    for p in pagine:
        t = testo(p)
        rifs = re.findall(r'(?:href|src|poster)="([^"]+)"', t)
        rifs += [c for c in re.findall(r'content="([^"]+)"', t) if c.startswith(dominio)]  # og:image, twitter:image
        for rif in rifs:
            if rif.startswith(dominio) or locale(rif):
                f = a_percorso(rif)
                citati.add(f)
                if f not in nomi:
                    errori.append(f"{p} cita «{rif}» ma nel ZIP non c'è")
        for r in re.findall(r'(?:imagesrcset|srcset)="([^"]+)"', t):
            for pezzo in r.split(","):
                f = a_percorso(pezzo.strip().split(" ")[0])
                citati.add(f)
                if f not in nomi:
                    errori.append(f"{p} cita «{f}» (srcset) ma nel ZIP non c'è")
        for url in re.findall(r'<link rel="canonical" href="([^"]+)"', t) + re.findall(r'property="og:url" content="([^"]+)"', t):
            atteso = dominio + "/" + ("" if p == "index.html" else p)
            if url != atteso:
                errori.append(f"{p}: canonical/og:url è «{url}», doveva essere «{atteso}»")
        for blocco in re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', t, flags=re.S):
            try:
                json.loads(blocco)
            except ValueError as e:
                errori.append(f"{p}: i dati per Google (JSON-LD) non sono validi: {e}")
    for c in (f for f in nomi if f.endswith(".css")):
        for rif in re.findall(r"url\(['\"]?([^'\")]+)['\"]?\)", testo(c)):
            if locale(rif) and "%" not in rif:
                f = a_percorso(rif, os.path.dirname(c))
                citati.add(f)
                if f not in nomi:
                    errori.append(f"{c} cita «{rif}» ma nel ZIP non c'è")
    for j in (f for f in nomi if f.endswith(".js")):
        for rif in re.findall(r"[\"']((?:image|fonts)/[^\"']+\.[a-z0-9]+)[\"']", testo(j)):
            citati.add(rif)
            if rif not in nomi:
                errori.append(f"{j} cita «{rif}» ma nel ZIP non c'è")

    # file nel ZIP che nessuno nomina
    sorgenti = "".join(testo(f) for f in nomi if f.endswith((".html", ".css", ".js")))
    for f in sorted(nomi):
        if f.endswith((".html", ".css", ".js")) or f in ("robots.txt", "sitemap.xml", ".htaccess"):
            continue
        base = os.path.basename(f)
        grezzo = re.sub(r"-(450|1400)\.webp$", ".webp", base)
        if f in citati or base in sorgenti or (grezzo != base and grezzo in sorgenti):
            continue
        errori.append(f"nel ZIP c'è «{f}» ma nessuna pagina lo usa")

    # niente di vecchio o di lavoro rimasto
    for f in sorted(nomi):
        if f.endswith(TESTO):
            t = testo(f)
            for cattivo, perche in (("github.io", "indirizzo vecchio"), ("42paolo", "nome dell'account git")):
                if cattivo in t:
                    errori.append(f"{f}: c'è ancora «{cattivo}» ({perche})")
            if not bozza and "[[" in t:
                errori.append(f"{f}: c'è ancora un dato da compilare [[…]]")
            if f.endswith(".html") and "<!--" in t:
                errori.append(f"{f}: è rimasto un commento html")
            if f.endswith((".css", ".js")):
                rifatto = togli_commenti_css(t) if f.endswith(".css") else togli_commenti_js(t)
                if senza_righe_vuote(rifatto) != t:
                    errori.append(f"{f}: sono rimasti dei commenti")
        if f != ".htaccess" and (re.search(r"(^|/)(\.|__MACOSX)", f) or f.endswith(".DS_Store")):
            errori.append(f"nel ZIP c'è un file nascosto: {f}")
    for f in ("robots.txt", "sitemap.xml"):
        if f in nomi and dominio not in testo(f):
            errori.append(f"{f}: non cita il nuovo dominio")
    if "index.html" not in nomi:
        errori.append("manca index.html alla radice")
    if ".htaccess" not in nomi:
        errori.append("manca .htaccess (nasconde README, strumenti e file di git sul sito)")
    return errori


def verifica_js(cartella):
    """controlla la sintassi dei js con node, se c'è"""
    if not shutil.which("node"):
        return [], False
    errori = []
    for nome in sorted(os.listdir(os.path.join(cartella, "js"))):
        r = subprocess.run(["node", "--check", os.path.join(cartella, "js", nome)], capture_output=True, text=True)
        if r.returncode:
            errori.append(f"js/{nome}: errore di sintassi: {r.stderr.strip().splitlines()[0] if r.stderr else ''}")
    return errori, True


# ---------------------------------------------------------------- scrittura del ZIP
def scrivi_zip(contenuto, percorso):
    tmp = percorso + ".tmp"
    with zipfile.ZipFile(tmp, "w") as z:
        for f in sorted(contenuto, key=lambda x: (x != "index.html", x)):
            info = zipfile.ZipInfo(f, DATA_FISSA)
            info.external_attr = 0o644 << 16
            info.compress_type = zipfile.ZIP_STORED if f.endswith(GIA_COMPRESSI) else zipfile.ZIP_DEFLATED
            z.writestr(info, contenuto[f])
    with zipfile.ZipFile(tmp) as z:
        if z.testzip() is not None:
            os.remove(tmp)
            ferma("il file ZIP creato è rovinato")
    os.replace(tmp, percorso)


def main():
    ap = argparse.ArgumentParser(description="Crea il ZIP del sito per il nuovo dominio", add_help=True)
    ap.add_argument("--dominio", default=DOMINIO_STANDARD)
    ap.add_argument("--bozza", action="store_true")
    ap.add_argument("--uscita")
    ap.add_argument("--estrai")
    a = ap.parse_args()
    dominio = a.dominio.rstrip("/")
    if not re.match(r"^https://[a-z0-9.-]+$", dominio):
        ferma("il dominio deve essere tipo https://inpiazzacaldine.it (con https, senza / in fondo)")

    print("1) Controllo del sito")
    r = subprocess.run([sys.executable, os.path.join(RADICE, "strumenti", "controlla-sito.py")], capture_output=True, text=True)
    if r.returncode:
        print(r.stdout)
        ferma("il controllo del sito ha trovato errori: sistemali (strumenti/controlla-sito.py) e riprova")
    pronta = "CONSEGNA: pronta" in r.stdout
    if pronta:
        print("   nessun errore, nessun dato da compilare ✔")
    elif a.bozza:
        print("   ⚠ ci sono dati da compilare: va bene solo per una BOZZA di prova, NON da caricare online")
    else:
        mancanti = [r_ for r_ in r.stdout.split("\n") if "⏳" in r_]
        print("\n".join("   " + m.strip() for m in mancanti))
        ferma("mancano dei dati da compilare (elenco qui sopra): finché non ci sono non preparo il file per la consegna.\n"
              "   (per una prova con i dati mancanti: --bozza)")

    modificati = git("status", "--porcelain", "--untracked-files=no").strip()
    if modificati and not a.bozza:
        ferma("ci sono modifiche non salvate in git:\n" + modificati + "\n   salvale (commit) e riprova: il ZIP deve corrispondere a una versione salvata")

    print("2) Preparo i file")
    files = file_del_sito()
    contenuto, risparmiati = prepara(files, dominio)
    print(f"   {len(contenuto)} file, tolti {risparmiati / 1024:.1f} KB di commenti e righe vuote")

    print("3) Verifiche")
    errori = verifica(contenuto, dominio, a.bozza)
    if errori:
        for e in errori:
            print("   ✖", e)
        ferma(f"{len(errori)} problemi: il ZIP non è stato creato")
    print("   tutti i collegamenti, gli indirizzi e i dati per Google sono a posto ✔")

    nome = "inpiazzacaldine-sito-BOZZA.zip" if a.bozza and not pronta else "inpiazzacaldine-sito.zip"
    uscita = os.path.abspath(os.path.expanduser(a.uscita or os.path.join("~/Downloads", nome)))

    print("4) Creo il ZIP")
    tmp_dir = tempfile.mkdtemp(prefix="crea-zip-")
    try:
        for f, dati in contenuto.items():
            dest = os.path.join(tmp_dir, f)
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            with open(dest, "wb") as fh:
                fh.write(dati)
        err_js, node_c_e = verifica_js(tmp_dir)
        if err_js:
            for e in err_js:
                print("   ✖", e)
            ferma("i js non passano il controllo di sintassi: il ZIP non è stato creato")
        print("   sintassi dei js controllata con node ✔" if node_c_e else "   (node non trovato: sintassi dei js non controllata)")
        scrivi_zip(contenuto, uscita)
        if a.estrai:
            if os.path.exists(a.estrai) and os.listdir(a.estrai):
                ferma(f"la cartella {a.estrai} non è vuota")
            with zipfile.ZipFile(uscita) as z:
                z.extractall(a.estrai)
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)

    dimensione = os.path.getsize(uscita) / 1024 / 1024
    try:
        ramo = git("rev-parse", "--abbrev-ref", "HEAD").strip() + " " + git("rev-parse", "--short", "HEAD").strip()
    except Exception:
        ramo = "?"
    print(f"\nFATTO: {uscita}\n       {len(contenuto)} file, {dimensione:.1f} MB, dominio {dominio}, versione salvata {ramo}")
    if a.bozza and not pronta:
        print("       BOZZA con dati mancanti: NON caricarla online.")
    else:
        print("       Da caricare in public_html su Hostinger (File manager → carica ed estrai), poi collegare il dominio.")


if __name__ == "__main__":
    try:
        main()
    except Stop as e:
        print("\nSTOP:", e)
        sys.exit(1)
