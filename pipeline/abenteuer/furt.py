"""Furten: Bachfelder, durch die man über Trittsteine geht, statt über eine Brücke.

Warum (Durchsicht Akt 1, 22.12.2026, Fund 16, Zedernwald): Eine Furt steht in der Szene wie eine Brücke
unter „bruecken“. Unter einer Brücke behält das Wasser gerade Uferkacheln mit Grasrand, weil das
Brückenbild sie verdeckt. Über einer Furt liegt kein Bild: Auf dem braunen Waldboden lagen zwei grüne
Streifen quer über den Weg. Furtfelder bekommen deshalb denselben weichen Rand wie der übrige Bach.
Gebraucht von weichrand.py (``wasserauftrag``). Abhängigkeiten: kartenbau.py (Raster).
"""

from pipeline.abenteuer.kartenbau import raster

# Katalogeinträge, die eine Furt ausmachen (Steine im Wasser, auf die man tritt).
TRITTSTEIN = "Trittstein"


def furtfelder(szene: dict) -> set[tuple[int, int]]:
    """Die Brückenfelder der Szene, auf denen ein Trittstein steht.

    Beispiel: Zedernwald → {(55, 6), (56, 6), (55, 7), (56, 7)}.
    Sonderfall: Brücke mit Brückenbild oder Szene ohne „bruecken“ → leere Menge.
    """
    bruecken = set(szene.get("bruecken", []))
    if not bruecken:
        return set()
    zeilen = raster(szene)
    steine = {tuple(o["feld"]) for o in szene.get("objekte", []) if TRITTSTEIN in o.get("moebel", "")}
    return {
        (x, y) for x, y in steine if 0 <= y < len(zeilen) and x < len(zeilen[0]) and zeilen[y][x] in bruecken
    }
