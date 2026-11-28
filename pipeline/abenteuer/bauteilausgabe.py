"""Ausgabe der Bauteilregeln: Pixelklassen für die Bögen, Katalogfelder und das Schreiben in den
Katalog (KARTENREGELN 10.95; Regeln in bauteilregeln.py, Teilbereiche in bauteiltiefe.py).

Warum ausgelagert: bauteilregeln.py bleibt unter 400 Zeilen; Bögen (bauteil_bogen.py), Prüfung
(bauteilpruefung.py) und das Schreiben brauchen dieselbe Sicht auf das Ergebnis.
"""

from __future__ import annotations

import json

from pipeline.abenteuer.bauteilregeln import Ableitung, ableiten
from pipeline.abenteuer.kollisionfein import ZP


def linie_bei(erg: Ableitung, x: int, y: int, vorgabe: int) -> int | None:
    """Die Sortierlinie am Pixel (x, y): die des Teilbereichs, der ihn enthält, sonst die des Bildes.

    Ausgabe None heißt Bodenebene (Teilbereich mit ``ebene: "boden"``).
    """
    for b in erg.teilbereiche:
        x0, y0, x1, y1 = b["rechteck"]
        if x0 <= x < x1 and y0 <= y < y1:
            return None if b.get("ebene") == "boden" else b.get("sortierlinie", vorgabe)
    return vorgabe


def pixelklassen(erg: Ableitung, alpha: bytes, breite: int, hoehe: int, deckend: int = 200) -> list[str]:
    """Je Pixelreihe ein Text: „s“ Sperre, „v“ Held davor oder darauf, „h“ verdeckt, „.“ durchsichtig.

    Mit Teilbereichen gilt je Pixel die Linie seines Bereichs (Tribünenreihe, Vordach, Seitenflügel):
    „h“ heißt dann, der Held wäre verdeckt, wenn er auf Höhe der Linie dieses Bereichs dahinter steht.
    """
    reihen = []
    vorgabe = erg.sortierlinie if erg.sortierlinie is not None else hoehe
    for y in range(hoehe):
        zeile = []
        for x in range(breite):
            zelle = (x // ZP, y // ZP)
            linie = linie_bei(erg, x, y, vorgabe)
            if alpha[y * breite + x] <= deckend:
                zeile.append(".")
            elif zelle in erg.sperre:
                zeile.append("s")
            elif erg.ebene == "boden" or linie is None or zelle in erg.boden or y >= linie:
                zeile.append("v")
            else:
                zeile.append("h")
        reihen.append("".join(zeile))
    return reihen


def katalogfelder(erg: Ableitung, breite: int, hoehe: int, quelle: str) -> dict:
    """Die Katalogfelder aus der Ableitung: maske_fein (mit Grund), sortierlinie, ebene,
    boden_bereiche, teilbereiche.

    Beispiel: Schule → {"maske_fein": […], "maske_fein_von_hand": "Bauteile (…)", "sortierlinie": 336}.
    """
    from pipeline.abenteuer.konturkollision import feine_maske

    felder: dict = {
        "maske_fein": feine_maske(erg.sperre, breite, hoehe),
        "maske_fein_von_hand": f"Bauteile (bauteilregeln.py, Regel 10.95): {quelle}",
    }
    if erg.ebene:
        felder["ebene"] = erg.ebene
    if erg.sortierlinie is not None:
        felder["sortierlinie"] = erg.sortierlinie
    if erg.boden_bereiche:
        felder["boden_bereiche"] = erg.boden_bereiche
    if erg.teilbereiche:
        felder["teilbereiche"] = erg.teilbereiche
    return felder


def deckung(angabe: dict) -> set | None:
    """Die deckenden Zellen des Katalogbilds aus dem privaten Paket, oder None ohne Paket oder Bild."""
    from pipeline.abenteuer.anordnung_bild import privat
    from pipeline.abenteuer.bauteil_bogen import _bild
    from pipeline.abenteuer.bauteilgeometrie import deckende_zellen

    paket = privat()
    if paket is None or not (paket / angabe["quelle"]).is_file():
        return None
    bild = _bild(angabe, paket)
    return deckende_zellen(bild.getchannel("A").tobytes(), *bild.size)


def schreibe(namen: list[str], bauteile: dict[str, dict], moebel: dict[str, dict]) -> int:
    """Schreibt die abgeleiteten Felder der genannten Einträge in den Katalog (katalogfeld.setze).

    Mit dem privaten Paket gegen das Bild abgeglichen (nur Deckendes sperrt, keine unsichtbaren Wände).
    """
    from pipeline.abenteuer.katalogfeld import setze
    from pipeline.abenteuer.moebelliste import moebeldateien

    zahl = 0
    for datei in moebeldateien():
        text = neu = datei.read_text(encoding="utf-8")
        for name in set(namen) & set(json.loads(text)["moebel"]):
            a = moebel[name]
            felder = katalogfelder(
                ableiten(bauteile[name]["bauteile"], deckung(a)),
                a["breite"],
                a["hoehe"],
                bauteile[name].get("geprueft", ""),
            )
            for feld_name, wert in felder.items():
                neu = setze(neu, name, feld_name, wert)
            zahl += 1
        if neu != text:
            json.loads(neu)  # bricht ab, statt eine kaputte Datei zu schreiben
            datei.write_text(neu, encoding="utf-8")
    return zahl
