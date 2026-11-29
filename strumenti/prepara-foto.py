#!/usr/bin/env python3
"""
PREPARA UNA FOTO DI UN PIATTO PER IL SITO

Cosa fa: prende la foto del piatto (PNG o WebP con lo sfondo trasparente, come quelle
che ci mandano) e crea le DUE versioni che servono al sito:
    image/piatti/<nome>.webp        (grande, 900px)
    image/piatti/<nome>-450.webp    (piccola, 450px, per i telefoni)

Come si usa (da Terminale, nella cartella del progetto):
    python3 strumenti/prepara-foto.py  percorso/della/foto.png  nome-del-piatto

Esempio:
    python3 strumenti/prepara-foto.py ~/Desktop/branzino.png branzino

Poi nel file js/menu-data.js aggiungi/cambia la riga del piatto con:
    img:"image/piatti/branzino.webp"

Importante:
  • Usa un NOME NUOVO (non quello della foto vecchia): così i telefoni non
    restano con la foto vecchia in memoria.
  • La foto vecchia mettila nella cartella  foto-vecchie/  (non va online).
  • Se manca il programma Pillow:   pip3 install pillow
"""
import os
import sys

try:
    from PIL import Image
except ImportError:
    sys.exit("Manca Pillow. Scrivi nel Terminale:  pip3 install pillow   e riprova.")

if len(sys.argv) != 3:
    sys.exit(__doc__)

origine, nome = sys.argv[1], sys.argv[2].strip().lower().replace(" ", "-")
if not os.path.isfile(origine):
    sys.exit(f"Non trovo il file: {origine}")

cartella = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "image", "piatti")
img = Image.open(origine).convert("RGBA")

# Ritaglia stretto attorno al piatto (la parte non trasparente)...
riquadro = img.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
if riquadro is None or riquadro == (0, 0, img.width, img.height) and img.getchannel("A").getextrema() == (255, 255):
    print("Attenzione: la foto NON ha lo sfondo trasparente. Verrà usata intera, ma sul sito")
    print("si vedrà il suo sfondo. Meglio ritagliare il piatto prima.")
    riquadro = (0, 0, img.width, img.height)

# ...e lo centra in un quadrato con un piccolo margine (come le altre foto).
lato = round(max(riquadro[2] - riquadro[0], riquadro[3] - riquadro[1]) * 900 / 890)
cx, cy = (riquadro[0] + riquadro[2]) / 2, (riquadro[1] + riquadro[3]) / 2
sx, sy = round(cx - lato / 2), round(cy - lato / 2)
tela = Image.new("RGBA", (lato, lato), (0, 0, 0, 0))
tela.paste(img, (-sx, -sy))

for dim, qualita, suffisso in ((900, 90, ""), (450, 88, "-450")):
    percorso = os.path.join(cartella, f"{nome}{suffisso}.webp")
    tela.resize((dim, dim), Image.LANCZOS).save(percorso, quality=qualita)
    print("Creato:", os.path.relpath(percorso), f"({os.path.getsize(percorso) // 1024} KB)")

print(f'\nOra in js/menu-data.js usa:  img:"image/piatti/{nome}.webp"')
