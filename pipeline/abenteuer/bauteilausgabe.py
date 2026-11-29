"""Ausgabe der Bauteilregeln: Pixelklassen für die Bögen, Katalogfelder und das Schreiben in den
Katalog (KARTENREGELN 10.95; Regeln in bauteilregeln.py, Teilbereiche in bauteiltiefe.py).

Warum ausgelagert: bauteilregeln.py bleibt unter 400 Zeilen; Bögen (bauteil_bogen.py), Prüfung
(bauteilpruefung.py) und das Schreiben brauchen dieselbe Sicht auf das Ergebnis.
"""

from __future__ import annotations

import json

from pipeline.abenteuer.bauteilregeln import Ableitung, ableiten
from pipeline.abenteuer.kollisionfein import ZP, K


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


# Alle Katalogfelder, die aus den Bauteilen kommen. Beim Schreiben wird jedes gesetzt oder gelöscht
# (Probe 28.11.2026: ein alter Teilbereich von Hand und die alte grobe Maske blieben sonst stehen).
# ``frei_unten`` bleibt: Es sagt den Kartenregeln, wo die Vorderseite liegt (kartenregeln._felder).
ABGELEITET = (
    "maske_fein",
    "maske_fein_von_hand",
    "maske",
    "sortierlinie",
    "ebene",
    "boden_bereiche",
    "teilbereiche",
)


def grobe_maske(sperre: set, breite: int, hoehe: int) -> list[str]:
    """Die Kachelmaske zur Sperre: ``#``, wo die Sperrzellen eine Kachel zu mehr als einem Viertel decken.

    Warum: Ungeformt rechnet der Kartenbau die grobe Maske selbst aus ``maske_fein``
    (objektform._mit_feiner_maske); mit Maßstab und für die Belegung (kartenbau._belegung) gilt die
    grobe Maske des Katalogs. Sie muss zur feinen passen, sonst sperrt ein skaliertes Gebäude anders
    als das ungeskalierte. Die Schwelle ist die von ``objektmassstab.deckmaske`` (ein Viertel): Ein
    Geländer von 4 Pixeln am Rand einer Kachel sperrt nicht die ganze Kachel.
    Beispiel: 32 × 16 mit gesperrter linker Kachel und einer Zelle rechts → ["#."].
    """
    from pipeline.abenteuer.kollisionfein import Z
    from pipeline.abenteuer.objektmassstab import SPERRANTEIL

    zeilen = []
    for reihe in range(max(1, hoehe // K)):
        zeile = ""
        for spalte in range(max(1, breite // K)):
            zahl = sum((spalte * Z + i, reihe * Z + j) in sperre for i in range(Z) for j in range(Z))
            zeile += "#" if zahl > SPERRANTEIL * Z * Z else "."
        zeilen.append(zeile)
    return zeilen


def katalogfelder(erg: Ableitung, breite: int, hoehe: int, quelle: str) -> dict:
    """Die Katalogfelder aus der Ableitung, je Feld aus ABGELEITET ein Wert oder None (löschen):
    maske_fein (mit Grund), grobe maske passend dazu, sortierlinie, ebene, boden_bereiche, teilbereiche.

    Beispiel: Schule → {"maske_fein": […], "maske_fein_von_hand": "Bauteile (…)", "sortierlinie": 336,
    "ebene": None, …}.
    """
    from pipeline.abenteuer.konturkollision import feine_maske

    return {
        "maske_fein": feine_maske(erg.sperre, breite, hoehe),
        "maske_fein_von_hand": f"Bauteile (bauteilregeln.py, Regel 10.95): {quelle}",
        "maske": grobe_maske(erg.sperre, breite, hoehe),
        "sortierlinie": erg.sortierlinie,
        "ebene": erg.ebene,
        "boden_bereiche": erg.boden_bereiche or None,
        "teilbereiche": erg.teilbereiche or None,
    }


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
    from pipeline.abenteuer.katalogfeld import handtiefe, setze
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
            for feld_name in ABGELEITET:  # jedes abgeleitete Feld gesetzt oder gelöscht,
                if not handtiefe(text, name, feld_name):  # außer der Tiefe von Hand (Editor 2.0)
                    neu = setze(neu, name, feld_name, felder.get(feld_name))
            zahl += 1
        if neu != text:
            json.loads(neu)  # bricht ab, statt eine kaputte Datei zu schreiben
            datei.write_text(neu, encoding="utf-8")
    _ohne_handkontur(namen)
    schreibe_szenen(namen, bauteile, moebel)
    return zahl


def skalierte_feinmaske(sperre: set, angabe: dict, massstab: float) -> list[str]:
    """Die feine Maske eines skalierten Objekts im Raster des skalierten, ungedrehten Bildes
    (so liest ``objektform.geformt`` eine ``maske_fein`` am Szeneneintrag; Drehen und Spiegeln
    macht der Kartenbau). Eine Zelle sperrt, wenn ihre Mitte, zurückgerechnet, in einer Sperrzelle
    des Katalogbilds liegt.

    Beispiel: Haus 80 × 64 mit ``massstab`` 1.6 → 32 × 28 Zellen, Wandfuß bei 56 → Reihe 22 frei.
    """
    from pipeline.abenteuer.kollisionfein import Z
    from pipeline.abenteuer.objektform import wirksame_groesse
    from pipeline.abenteuer.objektzuschnitt import raster

    spalten, reihen = raster(*wirksame_groesse(angabe["breite"], angabe["hoehe"], {"massstab": massstab}))
    return [
        "".join(
            "#"
            if (int((i * ZP + ZP / 2) / massstab // ZP), int((j * ZP + ZP / 2) / massstab // ZP)) in sperre
            else "."
            for i in range(spalten * Z)
        )
        for j in range(reihen * Z)
    ]


def schreibe_szenen(namen: list[str], bauteile: dict[str, dict], moebel: dict[str, dict]) -> int:
    """Setzt an jedem skalierten Szeneneintrag der genannten Bilder die feine Maske aus den Bauteilen
    (``maske_fein`` am Eintrag, eine eigene grobe ``maske`` entfällt). Ohne Zuschnitt.

    Warum (Probe 28.11.2026, Befund des Autors am hellblauen Holzhaus in Maple Falls): Mit
    ``massstab`` gilt die feine Katalogmaske nicht (objektform._feine_maske_von); es blieb die grobe
    Regel, die das ganze Bild bis zur Unterkante sperrte. Der Held kam nicht an Wand und Stufen. Ein
    Haus mit eigener grober Maske (pd6HausGruen2) sperrte eine Kachel neben dem Bild und ließ eine
    Kachel im Haus frei. Ausgabe: Zahl geänderter Einträge.
    """
    from pipeline.abenteuer.editorrueck import als_text
    from pipeline.abenteuer.kartenbau import INHALTE

    zahl = 0
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        alt = pfad.read_text(encoding="utf-8")
        szene = json.loads(alt)
        for e in szene.get("objekte", []) if isinstance(szene, dict) else []:
            m = float(e.get("massstab", 1))
            if e.get("moebel") not in namen or m == 1 or e.get("zuschnitt"):
                continue
            a = moebel[e["moebel"]]
            erg = ableiten(bauteile[e["moebel"]]["bauteile"], deckung(a))
            e.pop("maske", None)
            e["maske_fein"] = skalierte_feinmaske(erg.sperre, a, m)
            zahl += 1
        neu = als_text(szene, alt)
        if json.loads(neu) != json.loads(alt):
            pfad.write_text(neu, encoding="utf-8")
    return zahl


def _ohne_handkontur(namen: list[str]) -> None:
    """Entfernt die Handangaben (kontur_hand.json) der geschriebenen Einträge: Ihre Kontur kommt jetzt
    aus den Bauteilen; ``konturkollision --schreiben`` überschriebe sie sonst wieder mit der alten Hand.

    Nur Einträge ohne ``szenen`` (die gelten an einer Stelle in einer Szene, nicht im Katalog).
    """
    from pipeline.abenteuer.konturkollision import HANDDATEI

    if not HANDDATEI.is_file():
        return
    text = HANDDATEI.read_text(encoding="utf-8")
    hand = json.loads(text)
    zeilen = text.split("\n")
    for name in (n for n in namen if n in hand and not hand[n].get("szenen")):
        kopf = zeilen.index(f'  "{name}": {{')  # Prettier: ein Eintrag je Block, Einrückung 2
        ende = next(i for i in range(kopf + 1, len(zeilen)) if zeilen[i].startswith("  }"))
        if not zeilen[ende].endswith(","):  # letzter Eintrag: Komma des vorigen weg
            zeilen[kopf - 1] = zeilen[kopf - 1].rstrip(",")
        del zeilen[kopf : ende + 1]
    neu = "\n".join(zeilen)
    if neu != text:
        json.loads(neu)  # bricht ab, statt eine kaputte Datei zu schreiben
        HANDDATEI.write_text(neu, encoding="utf-8")
