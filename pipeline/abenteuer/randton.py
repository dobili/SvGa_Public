"""Tonflecken bis an den Wegrand (Szenenfeld ``rand_ton``, 26.12.2026).

Warum: Die Bodenvariation legt Tonflecken über die ganze Breite eines Wegs, danach malt weichrand.py
seine Randfelder neu in einer Farbe. Auf einem drei Felder breiten Weg blieben die Flecken so nur in der
mittleren Reihe stehen und sahen wie flache Bänder mit geraden Kanten aus (Canyonrand, Hinweis des
Verifizierers, Teil 189).

Wie: Die Wolken von bodenstreuung.py hängen nur an Karte, Boden und Bildgröße. Dieselben Wolken noch
einmal, diesmal allein auf den Randfeldern, setzen die Flecken ohne Naht fort. Gefärbt werden nur Pixel in
der Grundfarbe des Bodens; der gezackte Saum bleibt.

Schalter: ``"rand_ton": ["erde", "erdeRot"]`` in der Szene (Böden); ohne Angabe ändert sich nichts.
Die genannten Böden teilen sich ein Fleckenmuster (``tonname``). Felder in ``boden_glatt`` lässt die
Bodenvariation aus; hier bekommen sie den Ton zusammen mit ihrem Rand, also ohne Flicken.
Abhängigkeiten: bodenstreuung.py, bodenvariation.py, Pillow.
"""

from PIL import Image

from pipeline.abenteuer.bodenstreuung import bodenmaske, grundfarbe, koernung, wolken, zufall
from pipeline.abenteuer.bodenvariation import innenkachel, tonname


def randton(grund: Image.Image, szene: dict, gezeichnet: dict, boeden: dict, kachel_aus) -> None:
    """Tonflecken und Krume der Randfelder ergänzen (``grund`` wird verändert).

    Eingaben: ``gezeichnet`` ist Feld → (Boden, Kachel); ``kachel_aus(art, feld)`` wie bei ``variiere``.
    Beispiel: Canyonrand, Weg (91 bis 123, 10 bis 12): Die Flecken der Reihe 11 reichen jetzt über den
    ganzen Weg. Sonderfall: Boden ohne ``variation`` → nichts.
    """
    glatt = {
        (x + i, y + j) for x, y, b, h in szene.get("boden_glatt", []) for i in range(b) for j in range(h)
    }
    for name in szene.get("rand_ton", []):
        art = boeden[name]
        v = art.get("variation", {})
        rand = {
            ort
            for ort, (boden, feld) in gezeichnet.items()
            if boden == name and (ort in glatt or not innenkachel(art, feld))
        }
        if not rand or not v.get("wolken"):
            continue
        maske = bodenmaske(grund, set(), rand, {grundfarbe(kachel_aus(art, art["feld"]))})
        wolken(grund, maske, v["wolken"], zufall(szene["karte"], tonname(szene, name), "wolken"))
        koernung(grund, maske, sorted(rand), v.get("koernung", 0), (szene["karte"], name))
