"""Wasserpalette: Möbel mit eigenem Wasser (Seerosen, Stege, Boote) im Wasserton der Karte.

Warum (Sichtprüfung 30.11.2026): Seerosen, Stegenden und Boote aus LimeZu bringen ein Stück
Paketwasser im Bild mit. Den Hintergrund färbt die Pipeline je Gewässerart um (wasserton.py) und im
Winter kühler (winter.py); die Möbel blieben im Paketton. So lagen Seerosen auf hellcyanfarbenen
Quadraten (Steinbruch, Pinewood Camp) und unter Stegen und Booten ein Wasserrechteck in anderer Farbe
(Flussweg, Kanalweg).

Wie: Die Pipeline rechnet für die wenigen Farben des Paketwassers (``PAKETWASSER``) je Gewässerart
und Jahreszeit die Farbe aus, die das Wasser im Hintergrund bekommt (erst Jahreszeit, dann Wasserton,
wie ``kartenbild.jahreszeitlich``), und schreibt die Tabelle nach
``app/src/abenteuer/oberwelt/wasserpalette.json``. Die App (wasserpalette.ts) ersetzt in den
Möbelbildern genau diese Farben; andere Blautöne (Autos, Schilder) bleiben, wie sie sind.
Aufruf: ``python -m pipeline.abenteuer.wasserpalette`` (schreibt die Tabelle; danach prettier).
Der Dauertest vergleicht die Tabelle mit der Rechnung.
"""

import json
from pathlib import Path

from pipeline.abenteuer.wasserton import TOENE, ton
from pipeline.abenteuer.winter import winterfarbe

TABELLE = Path(__file__).resolve().parents[2] / "app/src/abenteuer/oberwelt/wasserpalette.json"
# Die Farben des Paketwassers: Innenkachel und Ufer des Bogens ``gelaende`` (Wasser 0–2, 35–37), die
# Wellenbilder und der Schatten unter den Stegen (Pier_3, Pier_4, Pier_15), gemessen 30.11.2026.
PAKETWASSER = (
    (60, 163, 178), (54, 154, 176), (54, 144, 174), (42, 112, 155), (34, 100, 141),
    (41, 135, 166), (63, 171, 183), (52, 85, 93), (71, 186, 189), (33, 92, 129),
)  # fmt: skip
# Schlüssel für Karten ohne eigenen Wasserton (das Paketwasser bleibt, im Winter wird es kühler).
OHNE_TON = "paket"


def farbe_im_hintergrund(farbe: tuple[int, int, int], art: str, winter: bool) -> tuple[int, int, int]:
    """Die Farbe, die Paketwasser ``farbe`` im Hintergrund der Karte bekommt.

    Eingaben: Paketfarbe, Gewässerart (``TOENE`` oder ``OHNE_TON``), Winter mit Schnee.
    Beispiel: (60, 163, 178) im Kanal → (73, 142, 121), im Winter → (56, 125, 109).
    Sonderfall: Winter ohne Schnee färbt Wasser nicht um (winter.fahlfarbe ändert nur Grün).
    """
    if winter:
        farbe = winterfarbe(*farbe)
    return farbe if art == OHNE_TON else ton(*farbe, art)


def tabelle() -> dict[str, dict[str, dict[str, list[int]]]]:
    """Gewässerart → „sommer“ oder „winter“ → „r,g,b“ → neue Farbe (nur Farben, die sich ändern)."""
    ergebnis: dict[str, dict[str, dict[str, list[int]]]] = {}
    for art in [OHNE_TON, *TOENE]:
        ergebnis[art] = {}
        for zeit, winter in (("sommer", False), ("winter", True)):
            paare = {",".join(map(str, f)): list(farbe_im_hintergrund(f, art, winter)) for f in PAKETWASSER}
            ergebnis[art][zeit] = {k: v for k, v in paare.items() if v != [int(z) for z in k.split(",")]}
    return ergebnis


def main() -> None:
    """Schreibt die Tabelle für die App (Aufruf im Dateikopf)."""
    TABELLE.write_text(json.dumps(tabelle(), ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{TABELLE}: {len(PAKETWASSER)} Farben, {len(TOENE) + 1} Arten")


if __name__ == "__main__":
    main()
