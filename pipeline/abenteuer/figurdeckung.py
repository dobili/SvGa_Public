"""Kartenregel „überdeckt eine Figur“: Kacheln, die ein Möbelbild wirklich bedeckt.

Rolle im Gesamtbild: kartenregeln.pruefe_regeln meldet ein Möbel über einer Figur (Gegenstände über
Figuren, Rückmeldung des Autors vom 9.11.2026). Gezählt wird das Bild ohne seinen durchsichtigen
Rand (deckende Bildränder aus ``katalog_korrekturen/deckrahmen.json``, deckrahmen.py).

Warum (Sichtprüfung 30.11.2026, Wards Hütte): Der Clubtisch mf2Schachtisch ist 48 Pixel breit, die
Platte nur 22; mit dem ganzen Bildrechteck „überdeckte“ er die Kachel, auf der Kit am Tisch sitzt,
obwohl dort nur leerer Rand liegt. Mit Stühlen nah an der Platte (Tischlage, Regel 10.79) konnte so
niemand an einem solchen Tisch sitzen. Ohne gemessenen Rahmen oder mit Form (Maßstab, Drehung,
Zuschnitt aus dem Karteneditor) bleibt das ganze Bild; dann meldet die Regel eher zu viel.
"""

from functools import cache

from pipeline.abenteuer.deckrahmen import Rahmen
from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.objektform import hat_form

K = 16


@cache
def _rahmen() -> dict[str, Rahmen]:
    return lade_rahmen()


def gedeckte_kacheln(s: dict) -> tuple[int, int, int, int]:
    """Die Kacheln (links, oben, rechts, unten, jeweils einschließlich), die das deckende Bild eines
    gesetzten Stücks berührt.

    Eingabe: ein Stück aus ``kartenbau.platziere`` (Pixel ``x``, ``y``, ``breite``, ``hoehe``, Name).
    Beispiel: mf2Schachtisch (deckend 13 bis 35) auf x 28 → Spalten 2 bis 3 statt 1 bis 4.
    Sonderfall: ungemessen oder geformt → das ganze Bildrechteck.
    """
    links, oben, rechts, unten = 0, 0, s["breite"], s["hoehe"]
    if s["name"] in _rahmen() and not hat_form(s):
        links, oben, rechts, unten = _rahmen()[s["name"]]
    return (
        (s["x"] + links) // K,
        (s["y"] + oben) // K,
        (s["x"] + rechts - 1) // K,
        (s["y"] + unten - 1) // K,
    )


def geprueft_davor(eintrag: dict) -> set[tuple[int, int]]:
    """Fuß- und Kopfkachel einer Figur, die nach Ansicht sichtbar vor genau diesem Möbel steht.

    Format am Szeneneintrag: ``"figur_davor": {"feld": [6, 5], "hinweis": "…"}`` (Fußfeld der Figur).
    Ohne Hinweis (Grund) gilt die Ausnahme nicht; jede andere Figur und jedes andere Möbel bleibt ein Befund.
    Beispiel: Victor am Geländer der Bergstation → {(6, 5), (6, 4)}.
    """
    ausnahme = eintrag.get("figur_davor", {})
    if not str(ausnahme.get("hinweis", "")).strip():
        return set()
    x, y = ausnahme["feld"]
    return {(x, y), (x, y - 1)}
