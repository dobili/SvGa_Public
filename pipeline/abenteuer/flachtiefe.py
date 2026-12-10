"""Flache Bilder über dem Helden (Teil der Z-Prüfung konturkollision_tiefe.py, seit 9.12.2026).

Warum (Befund des Autors, Spieltest 9.12.2026, Bahnsteig Ironwood im Winter): Die Figuren auf dem
Bahnsteig lagen unter den Schienen. Das Gleis (cc4Gleis, 16 × 32) hatte keine Bodenebene und
sortierte nach seiner Bildunterkante wie ein aufrechtes Möbel; wer nördlich davon stand, wurde vom
Gleis zugedeckt. Was flach am Boden liegt (Gleis, Markierung), gehört unter jede Figur.

Befund: Ein Bild einer flachen Art (``FLACHE_ARTEN``), das man nicht betritt, hat in seinem
deckenden Rahmen eine Stelle des Helden, an der ein Teil des Bildes tiefer liegt als er.
Ausnahmen: Prellböcke (Art „gleis“, aber aufrecht) und Bilder mit ``vorn`` in der Szene (Gleis auf
einer Brücke über dem Weg); beides entscheidet konturkollision_tiefe.py.

Rolle im Gesamtbild: aufgerufen von pipeline/abenteuer/konturkollision_tiefe.py (pruefe_stueck).
Abhängigkeiten: heldtiefe.py (Bildteile wie die App).
"""

from collections.abc import Callable

from pipeline.abenteuer.heldtiefe import bildteile, heldbild, in_welt, schneiden

# Flache Arten: liegen am Boden; ein Teil über dem Helden in ihrem Rahmen ist falsch.
FLACHE_ARTEN = {"gleis", "markierung"}
# Diese Namen haben eine flache Art, stehen aber aufrecht.
AUFRECHT_TROTZ_ART = ("prellbock",)


def ist_flach(stueck: dict, angabe: dict) -> bool:
    """Ob das Bild flach am Boden liegt. Beispiel: cc4Gleis → True, cc8PrellbockQuer → False."""
    name = stueck["name"].lower()
    return angabe.get("art") in FLACHE_ARTEN and not any(t in name for t in AUFRECHT_TROTZ_ART)


def flach_falsch(stueck: dict, angabe: dict, innen: list, heldtiefe: Callable[[float, float], float]) -> list:
    """Stellen im Rahmen eines flachen Bildes, an denen ein Teil davon tiefer liegt als der Held.
    Beispiel: cc4Gleis ohne Bodenebene am Bahnsteig Ironwood → jede Stelle nördlich der Unterkante;
    mit ``ebene: "boden"`` keine."""
    teile = [(in_welt(stueck, t), t.tiefe) for t in bildteile(stueck, angabe)]
    return [
        (x, y)
        for x, y in innen
        if any(t > heldtiefe(x, y) and schneiden(r, heldbild(x, y)) for r, t in teile)
    ]
