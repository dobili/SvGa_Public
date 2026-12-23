"""Weg am Wasser: wo ein kurzes Stück Weg zwischen zwei Wiesen direkt ans Wasser stößt (ohne Pillow).

Warum (Befund des Hauptchats 23.12.2026, Cedar Creek, Bucht am Bootsschuppen): Der Uferweg berührt dort nur
zwei Felder lang den Bach. Das geglättete Ufer rückt vom Weg ab, und ``weichrand.py`` füllte die Lücke mit dem
nächsten Boden: in der Mitte Erde, an den Enden Gras. So entstand eine spitze Erdzacke, die aufs Wasser zeigt.
In einer nachgerundeten Stelle (Szenenfeld ``ufer_rund``) zählt das Wasserfeld am Weg deshalb als Wiese: Der
Wegrand läuft gerade durch, dazwischen bleibt ein Grasstreifen, das Ufer bleibt rund.

Rolle im Gesamtbild: ``weichrand.py`` malt mit ``gruenes_ufer``; ``treppenrand.py`` meldet mit ``erdzacken``
jede Stelle, die noch als Zacke gezeichnet würde. Länger als ``ZACKE_HOECHSTENS`` Felder ist es ein Weg am
Wasser, dort gehört die Erde bis ans Ufer. Abhängigkeiten: kartenbau.py, uferart.py, randzug.py, saum.py.
"""

from pipeline.abenteuer.kartenbau import WASSER, K, raster
from pipeline.abenteuer.randzug import in_rechtecken
from pipeline.abenteuer.saum import GRUEN
from pipeline.abenteuer.uferart import bodenart, gezeichnetes_raster, weich

Feld = tuple[int, int]
# Bis zu so vielen Feldern am Wasser wirkt der Weg als Zacke, darüber als Weg am Ufer.
ZACKE_HOECHSTENS = 3
# (Szene, erstes Wasserfeld) → Grund, warum die Stelle so bleibt (von Claude am Bild geprüft).
_PARK = "Der Weg macht am Bach eine Kurve und liegt breit am Ufer; im Bild keine Spitze, Gras säumt ihn."
GEPRUEFT: dict[tuple[str, Feld], str] = {
    ("maple-falls-park", (29, 8)): _PARK,
    ("maple-falls-park-steg-neu", (29, 8)): _PARK,
}
# Richtung vom Wasserfeld zum Weg → Laufrichtung entlang des Ufers.
LAGEN = {(-1, 0): (0, 1), (1, 0): (0, 1), (0, -1): (1, 0), (0, 1): (1, 0)}


def zackenstuecke(szene: dict, boeden: dict) -> list[list[Feld]]:
    """Kurze Uferstücke, an denen ein Weg ans Wasser stößt und an beiden Enden Wiese liegt.

    Eingaben: Szene, Böden aus materialien.json (Wege sind Böden mit ``rand``). Ausgabe: je Stück seine
    Wasserfelder in Laufrichtung. Beispiel: Cedar Creek → [[(50, 31), (50, 32)]].
    Sonderfälle: Brückenfelder (das Brückenbild deckt sie) und Kaimauern zählen nicht; liegt an einem
    Ende Wasser oder der Kartenrand, läuft das Ufer weiter und es entsteht keine Zacke.
    """
    zeilen, roh = gezeichnetes_raster(szene), raster(szene)

    def wasser(x: int, y: int) -> bool:
        return (
            0 <= y < len(roh) and 0 <= x < len(roh[0]) and roh[y][x] == WASSER and weich(szene, zeilen, x, y)
        )

    def weg(x: int, y: int) -> bool:
        art = bodenart(szene, zeilen, x, y)
        if art is None or art.startswith("wasser") or art == szene.get("boden", "gras"):
            return False
        return "rand" in boeden.get(art, {})

    stuecke = []
    for (dx, dy), (lx, ly) in LAGEN.items():

        def kante(x: int, y: int, dx: int = dx, dy: int = dy) -> bool:
            return wasser(x, y) and weg(x + dx, y + dy)

        for y in range(len(roh)):
            for x in range(len(roh[0])):
                if not kante(x, y) or kante(x - lx, y - ly):
                    continue
                stueck = [(x, y)]
                while kante(stueck[-1][0] + lx, stueck[-1][1] + ly):
                    stueck.append((stueck[-1][0] + lx, stueck[-1][1] + ly))
                enden = ((x - lx, y - ly), (stueck[-1][0] + lx, stueck[-1][1] + ly))
                if len(stueck) <= ZACKE_HOECHSTENS and all(
                    bodenart(szene, zeilen, *ende) in GRUEN for ende in enden
                ):
                    stuecke.append(stueck)
    return stuecke


def gruenes_ufer(szene: dict, boeden: dict) -> set[Feld]:
    """Wasserfelder aus ``zackenstuecke``, die in ``ufer_rund`` liegen: Am Weg entsteht ein Grasstreifen.

    Beispiel: Cedar Creek mit ``ufer_rund`` [[49, 28, 6, 8]] → {(50, 31), (50, 32)}.
    Sonderfall: ohne ``ufer_rund`` leer, das Bild bleibt, wie es ist.
    """
    rund = in_rechtecken(szene.get("ufer_rund"))
    if rund is None:
        return set()
    mitte = K / 2
    return {
        (x, y)
        for stueck in zackenstuecke(szene, boeden)
        for x, y in stueck
        if rund((x * K + mitte, y * K + mitte))
    }


def als_wiese(auftrag, felder: set[Feld]) -> None:
    """Zählt offene Nachbarfelder eines Wegs für seinen Umriss als Wiese, ohne sie zu bemalen.

    Eingaben: Auftrag aus ``weichrand.py`` (wird geändert), Felder aus ``gruenes_ufer``. Wirkung: Der Weg
    bekommt an diesen Feldern denselben Grasrand wie im übrigen Verlauf; das Wasser malt danach sein Ufer.
    """
    for feld in felder & auftrag.offen:
        auftrag.offen.discard(feld)
        auftrag.land[feld] = "gras"
        auftrag.nur_umriss.add(feld)


def erdzacken(name: str, szene: dict, boeden: dict) -> list[str]:
    """Befunde für ``treppenrand``: kurze Wegstücke am Wasser, die als Erdzacke gezeichnet werden.

    Beispiel: Cedar Creek ohne ``ufer_rund`` → „… Erdzacke am Ufer bei (50, 31), 2 Felder“.
    """
    gruen = gruenes_ufer(szene, boeden)
    return [
        f"{name}: Erdzacke am Ufer bei {stueck[0]}, {len(stueck)} Felder zwischen zwei Wiesen"
        for stueck in zackenstuecke(szene, boeden)
        if not set(stueck) <= gruen and (name, stueck[0]) not in GEPRUEFT
    ]
