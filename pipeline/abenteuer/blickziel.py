"""Blickpunkte: Ist im Bild, wovon Ambrose spricht? (Befund des Verifizierers, 22.12.2026.)

Warum: An sieben Blickpunkten sprach Ambrose von etwas, das beim Auslösen nicht zu sehen war, etwa vom
Schiff im Hafen von Silicon Bay, sechs Felder neben dem Rand. blickpunkte.py prüft nur, dass Eintrag und
Knoten zusammenpassen und die Stelle erreichbar ist.

Ein Eintrag in ``ambrose_blickpunkte.json`` nennt dafür ``"ziele": [[x, y], …]``: die Felder der Dinge, von
denen der Knoten spricht. Jedes Ziel muss im Hochformat (390 × 844, über dem Dialogfenster) zu sehen sein,
entweder von jedem erreichbaren Feld im Radius (man löst am Rand aus, nicht in der Mitte) oder nach einem
``#schwenk:x,y`` des Knotens.
Grenze: Ob auf dem Feld wirklich das Genannte steht, prüft der Mensch, wenn er ``ziele`` einträgt.
Einträge ohne ``ziele`` zählt der Dauertest; ihre Zahl darf nur sinken.

Aufruf: ``python -m pipeline.abenteuer.blickziel`` (Befunde, dann „N Befunde, M ohne Ziele“; Rückgabe 1
bei Befunden). Dauertest: pipeline/tests/test_abenteuer_blickziel.py.
Abhängigkeiten: blickpunkte.py (Daten, Radius), sichtbarkeit_kamera.py (Ausschnitt wie die App).
"""

import re
import sys

from pipeline.abenteuer.blickpunkte import INK, KNOTENKOPF, ankunftsfelder, grundszenen, im_radius
from pipeline.abenteuer.blickpunkte import lade_blickpunkte as lade
from pipeline.abenteuer.durchgang import gesperrte_felder
from pipeline.abenteuer.figurensperre import erreichbar, figurenfelder, uebergangsnamen
from pipeline.abenteuer.kartenbau import platziere, raster
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.sichtbarkeit_kamera import ansicht, ausschnitt, im_bild, kachelmitte

Feld = tuple[int, int]
SCHWENK = re.compile(r"#schwenk:(\d+),(\d+)")


def schwenks(quelle: str) -> dict[str, list[Feld]]:
    """Je Knoten die Felder seiner Schwenks. Beispiel: „… #schwenk:42,33“ → {"blick_…": [(42, 33)]}."""
    teile = KNOTENKOPF.split(quelle)[1:]
    paare = zip(teile[::2], teile[1::2], strict=True)
    return {name: [(int(x), int(y)) for x, y in SCHWENK.findall(text)] for name, text in paare}


def ausloesefelder(p: dict, szene: dict, moebel: dict, uebergaenge: set[str]) -> list[Feld]:
    """Die Felder im Radius, die der Held erreicht: Von dort sieht er den Blickpunkt."""
    zeilen = raster(szene)
    gesetzt, _ = platziere(szene, moebel)
    gesperrt = gesperrte_felder(zeilen, gesetzt, szene) | figurenfelder(szene).keys()
    begehbar = erreichbar(ankunftsfelder(szene, uebergaenge, gesperrt), gesperrt, len(zeilen[0]), len(zeilen))
    return sorted(f for f in begehbar if im_radius(tuple(p["feld"]), p["radius"], f))


def nicht_im_bild(ziel: Feld, felder: list[Feld], schwenkfelder: list[Feld], karte: Feld) -> Feld | None:
    """Das erste Auslösefeld, von dem das Ziel nicht zu sehen ist; None, wenn alles passt.

    Beispiel: Schiff auf (41, 34), Auslösefeld (51, 31), kein Schwenk → (51, 31); mit Schwenk nach
    (41, 34) → None.
    """
    sicht = ansicht("hoch")
    for s in schwenkfelder:
        if im_bild(sicht, ausschnitt(sicht, karte, kachelmitte(s), kachelmitte(s)), ziel):
            return None
    for f in felder:
        if not im_bild(sicht, ausschnitt(sicht, karte, kachelmitte(f), None), ziel):
            return f
    return None


def pruefe(punkte: list[dict] | None = None, quelle: str | None = None) -> list[str]:
    """Alle Befunde: Ziele, die beim Auslösen außerhalb des Bilds liegen."""
    punkte = lade() if punkte is None else punkte
    wohin = schwenks(INK.read_text(encoding="utf-8") if quelle is None else quelle)
    szenen, moebel, namen = grundszenen(), lade_moebel(), uebergangsnamen()
    befunde = []
    for p in punkte:
        if not p.get("ziele"):
            continue
        szene = szenen[p["karte"]]
        zeilen = raster(szene)
        felder = ausloesefelder(p, szene, moebel, namen.get(p["karte"], set()))
        for x, y in p["ziele"]:
            von = nicht_im_bild((x, y), felder, wohin.get(p["knoten"], []), (len(zeilen[0]), len(zeilen)))
            if von is not None:
                befunde.append(f"{p['knoten']}: Ziel ({x}, {y}) ist von {von} aus nicht im Bild")
    return befunde


def ohne_ziele(punkte: list[dict] | None = None) -> list[str]:
    """Die Knoten der Einträge, die noch nicht sagen, wovon Ambrose spricht."""
    return [p["knoten"] for p in (lade() if punkte is None else punkte) if not p.get("ziele")]


if __name__ == "__main__":
    gefunden = pruefe()
    print("\n".join([*gefunden, f"{len(gefunden)} Befunde, {len(ohne_ziele())} ohne Ziele"]))
    sys.exit(1 if gefunden else 0)
