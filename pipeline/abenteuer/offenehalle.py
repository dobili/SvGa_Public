"""Winter in einer offenen Halle: draußen Schnee, unter dem Dach bleibt der Boden (Fund D12, 22.12.2026).

Warum: Der Pavillon in Riverton ist eine Innenkarte, zeigt aber ringsum Rasen und Fluss. Liegt draußen
Schnee, soll auch dieser Rand verschneit sein. Der Winterfilter färbt jedoch das ganze Bild und machte aus
den Dielen unter dem Dach graue Streifen und legte Schnee auf Bänke und Topfpflanzen.

Rolle im Gesamtbild: kartenbild.py ruft ``unter_dach_wie_sommer`` nach dem Winterfilter auf; Karten im
Freien (``art`` nicht „innen“) bleiben unberührt. Die App zeigt solche Karten mit ``offen`` (orte.json).
Abhängigkeiten: Pillow, winter.py (was als Grün gilt).
"""

from __future__ import annotations

from PIL import Image

from pipeline.abenteuer.winter import _laub, winterfarbe

# Fluss: Auf diesen Feldern gilt der Winter für jedes Pixel (kühles Wasser, helle Uferkante).
WASSER = "~"
KACHEL = 16
# Teile am Rand der Halle, deren Bild ein Stück Rasen enthält: Geländer und der Durchgang darin.
RANDARTEN = ("zaun", "tuer")


def unter_dach_wie_sommer(sommer: Image.Image, winter: Image.Image, szene: dict) -> Image.Image:
    """Der Winterhintergrund, auf einer Innenkarte nur dort, wo Rasen oder Wasser liegt.

    Eingaben: Hintergrund vor und nach dem Winterfilter, Szene (``art``, ``raster``). Ausgabe: neues
    Bild, bei ``art`` außer „innen“ ``winter`` selbst. Entschieden wird je Pixel nach der Farbe, nicht nach
    dem Feld: Die Dielen reichen links und rechts unter das Geländer in die Wandfelder hinein.
    Beispiel Pavillon Riverton: Rasen und Ufer werden Schnee, Dielen und Brettfelder bleiben gleich.
    """
    if szene.get("art") != "innen":
        return winter
    farben, schnee = list(sommer.convert("RGB").getdata()), list(winter.convert("RGB").getdata())
    felder, breite = szene["raster"], sommer.width
    fertig = [
        neu if felder[i // breite // KACHEL][i % breite // KACHEL] == WASSER or _laub(*alt)[0] else alt
        for i, (alt, neu) in enumerate(zip(farben, schnee, strict=True))
    ]
    halle = Image.new("RGB", sommer.size)
    halle.putdata(fertig)
    return halle.convert(winter.mode)


def moebel_in_halle(bild: Image.Image, art: str | None) -> Image.Image:
    """Ein Möbelbild der Halle im Schnee: Alles unter dem Dach bleibt wie im Sommer.

    Ausnahme sind ``RANDARTEN``: Die schrägen Geländer des Pavillons und sein Durchgang tragen ein Stück
    Rasen im Bild, dessen Grün wird Schnee wie der Boden daneben. Beispiel: ``rv18SchraegzaunObenLinks``
    → Rasenecke weiß, Geländer gleich; ``wzPflanze`` → unverändert.
    """
    rgba = bild.convert("RGBA")
    if art not in RANDARTEN:
        return rgba
    neu = Image.new("RGBA", rgba.size)
    neu.putdata(
        [
            (*winterfarbe(*p[:3], wasser=False), p[3]) if p[3] and _laub(*p[:3])[0] else p
            for p in rgba.getdata()
        ]
    )
    return neu
