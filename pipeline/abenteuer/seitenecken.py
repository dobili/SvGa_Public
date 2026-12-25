"""Ecken der Seitenkanten: Der Felsstreifen einer Seitenwand trifft oben und unten die Querkante.

Warum: Befund des Autors (25.12.2026, Canyonpfad): Die senkrechten Felsstreifen standen frei im Sand.
``klippenbild._seitenwaende`` zeichnet sie kachelweise, die Querkanten (``felsdecke``) liegen aber einige
Pixel tiefer in ihrer Kachel und sind verwackelt. Oben und unten blieb deshalb an jeder Ecke eine Lücke
von fünf bis sieben Pixeln, ohne Eckstück.

Regel, je senkrechtem Lauf der Streifen (``felskante.laeufe``):
- unten: Steht der Streifen auf der Oberkante einer Wand von Süden, reicht er bis an deren Kantenlinie. Liegt
  schräg darunter auf der tiefen Seite die Hinterkante eines Felsblocks (Wand unter Boden,
  keine Wand von Süden), läuft der Streifen samt Schatten bis zu dieser Linie weiter.
- oben: Neben einer höheren Felswand läuft der Streifen bis zu deren Oberkante. Liegt über dem obersten
  Feld Boden, beginnt jede Pixelspalte des Streifens an der Linie, die dort in die Ecke läuft.
Gesucht wird die Linie im fertigen Bild (dunkelstes Pixel der Spalte, deutlich dunkler als ihr Boden).
Findet sich keine, bleibt die Stelle, wie sie ist. Raster und Kollision ändern sich nicht.

Rolle im Gesamtbild: ``klippenbild._seitenwaende`` ruft ``schliesse`` nach den Streifen auf. Den Dauertest
am fertigen Hintergrund macht ``offene_ecken`` (test_abenteuer_seitenecken.py, braucht das private Paket).
"""

from functools import partial

from PIL import Image

from pipeline.abenteuer.felskante import laeufe
from pipeline.abenteuer.klippenrolle import WAND, rolle
from pipeline.abenteuer.seitenkante import WANDROLLEN

K = 16
# So viel dunkler als das Mittel ihrer Pixelspalte ist eine Kantenlinie.
LINIE_ANTEIL = 0.72
# So viele Pixelspalten neben dem Streifen darf die Linie der Querkante gesucht werden.
SUCHBREITE = 4
# So viele Zeilen Boden über einer Wandkante geben die Helligkeit vor.
BODENPROBE = 4
# Schatten neben dem Streifen wie in ``klippenbild`` (zwei Pixel, gleiche Helligkeit).
SCHATTENBREITE, SCHATTEN = 2, 0.74

Feld = tuple[int, int]


def _hell(farbe: tuple) -> float:
    return sum(farbe[:3]) / 3


def linie_in_spalte(px, a: int, von: int, bis: int) -> int | None:
    """Zeile der Kantenlinie in der Pixelspalte ``a`` zwischen ``von`` und ``bis`` (ohne ``bis``)."""
    werte = [(_hell(px[a, b]), b) for b in range(von, bis)]
    if not werte:
        return None
    dunkel, zeile = min(werte)
    mittel = sum(w for w, _ in werte) / len(werte)
    return zeile if dunkel < LINIE_ANTEIL * mittel else None


def wandkante(px, a: int, ab: int) -> int | None:
    """Erste dunkle Zeile ab ``ab``: die Oberkante einer Wand von Süden unter dem Boden der Hochfläche.

    Der Fels darunter ist selbst dunkel, darum zählt der Vergleich mit dem Boden über ``ab``. Bis zwei
    Kacheln tief: Schräge Wände (``felsbahn``) beginnen am Rand oft tiefer (Park Maple Falls, (35, 0)).
    """
    boden = sum(_hell(px[a, b]) for b in range(ab - BODENPROBE, ab)) / BODENPROBE
    return next((b for b in range(ab, ab + 2 * K) if _hell(px[a, b]) < LINIE_ANTEIL * boden), None)


def _schatten(px, aussen: int, tief: int, zeilen: range) -> None:
    """Dunkelt den Boden neben dem verlängerten Streifen ab."""
    for n in range(1, SCHATTENBREITE + 1):
        for b in zeilen:
            farbe = px[aussen + n * tief, b]
            px[aussen + n * tief, b] = (*(round(w * SCHATTEN) for w in farbe[:3]), *farbe[3:])


def _setze_fort(px, spalten: list[int], ab: int, bis: int, schritt: int, umriss: tuple) -> None:
    """Zeichnet den Streifen von ``ab`` in Richtung ``schritt`` bis ``bis`` weiter (an ``ab`` gespiegelt)."""
    for b in range(ab, bis, schritt):
        quelle = 2 * ab - schritt - b
        for a in spalten:
            px[a, b] = px[a, quelle]
    for a in spalten:
        px[a, bis] = umriss


def _unten(
    grund: Image.Image, zeilen: list[str], lauf: tuple, spalten: list[int], tief: int, umriss, hoehe: int
) -> None:
    """Streifen und Schatten bis zur Wandkante darunter oder zur Hinterkante des Blocks schräg darunter."""
    x, _, unten = lauf
    if unten + 1 >= len(zeilen) or zeilen[unten + 1][x] != WAND:
        return
    px, ab, aussen = grund.load(), (unten + 1) * K, spalten[0]
    # Steht der Streifen auf der Kante einer Wand von Süden, zählt deren Oberkante.
    if rolle(zeilen, x, unten + 1, hoehe) is not None:
        spuren, suche = [spalten[-1] - n * tief for n in range(2, SUCHBREITE + 2)], wandkante
    elif zeilen[unten + 1][x + tief] == WAND and rolle(zeilen, x + tief, unten + 1, hoehe) is None:
        spuren = [aussen + n * tief for n in range(1, SUCHBREITE + 1)]
        suche = partial(linie_in_spalte, bis=ab + K)
    else:
        return
    zeile = next((z for a in spuren if (z := suche(px, a, ab))), None)
    if zeile is None:
        return
    _schatten(px, aussen, tief, range(ab, zeile))
    _setze_fort(px, spalten, ab, zeile, 1, umriss)


def _neben_oberer_wand(grund: Image.Image, spalten: list[int], tief: int, ab: int, umriss: tuple) -> None:
    """Zieht den Streifen am senkrechten Umriss der oberen Felswand entlang bis zu deren Kante hinauf."""
    px, a = grund.load(), spalten[0] + tief
    zeile = ab
    while zeile > 0 and px[a, zeile - 1][:3] == umriss[:3]:
        zeile -= 1
    if zeile < ab:
        _setze_fort(px, spalten, ab - 1, zeile, -1, umriss)


def _oben(
    grund: Image.Image, zeilen: list[str], lauf: tuple, spalten: list[int], tief: int, umriss, hoehe: int
) -> None:
    """Jede Pixelspalte des Streifens beginnt an der Kantenlinie, die in die Ecke läuft."""
    x, oben, _ = lauf
    # Das Eckfeld selbst trägt oft keinen Streifen (nur seine Randkachel); darüber muss Boden liegen.
    ecke = oben - 1 if oben > 0 and zeilen[oben - 1][x] == WAND else oben
    if rolle(zeilen, x + tief, oben, hoehe) in WANDROLLEN:
        _neben_oberer_wand(grund, spalten, tief, oben * K, umriss)
        return
    if ecke == 0 or zeilen[ecke - 1][x] == WAND or rolle(zeilen, x, ecke, hoehe) is not None:
        return
    px, start = grund.load(), oben * K
    # Der Streifen beginnt, wo beide Umrisslinien stehen; darüber kann schon die Ecke der Querkante liegen.
    while start < (oben + 1) * K and any(px[a, start][:3] != umriss[:3] for a in (spalten[0], spalten[-1])):
        start += 1
    kante = linie_in_spalte(px, spalten[-1], max(0, start - K), start)
    if kante is not None:
        _schatten(px, spalten[0], tief, range(kante + SCHATTENBREITE, start))
    for a in spalten:
        zeile = linie_in_spalte(px, a, max(0, start - K), start)
        if zeile is not None:
            _setze_fort(px, [a], start - 1, zeile, -1, umriss)


def schliesse(
    grund: Image.Image, zeilen: list[str], felder: dict[Feld, str], breite: int, umriss: tuple, hoehe: int
) -> None:
    """Schließt die Ecken aller Streifen ``felder`` (Feld → Seite der Hochfläche; ändert ``grund``);
    ``hoehe`` ist die Kantenhöhe der Szene (``klippenhoehe``).

    Beispiel: Canyonpfad, Streifen (23, 20) bis (23, 23), Hochfläche links → oben an die Rundung der Kante
    aus Reihe 19, unten bis auf die Kante in Reihe 24.
    """
    for lauf in laeufe(felder):
        x, oben, _ = lauf
        links = felder[(x, oben)] == "links"
        spalten = [x * K + (K - 1 - i if links else i) for i in range(breite)]
        tief = 1 if links else -1
        _oben(grund, zeilen, lauf, spalten, tief, umriss, hoehe)
        _unten(grund, zeilen, lauf, spalten, tief, umriss, hoehe)


def offene_ecken(bild: Image.Image, zeilen: list[str], felder: dict[Feld, str], breite: int) -> list[Feld]:
    """Enden von Streifen im fertigen Hintergrund, die an keine Kante anschließen (oben oder unten).

    Ein Ende ist geschlossen, wenn vom letzten Streifenfeld aus die äußere Umrisslinie des Streifens ohne
    Lücke weiterläuft, bis in ihrer Zeile auch daneben (Hochfläche oder tiefe Seite) Kante oder Fels liegt.
    Beispiel: Canyonpfad vor dem 25.12.2026 → fast jedes Ende, etwa (23, 23): fünf Pixel Boden bis zur Kante.
    """
    px, funde = bild.load(), []
    for x, oben, unten in laeufe(felder):
        links = felder[(x, oben)] == "links"
        aussen, tief = x * K + (K - 1 if links else 0), 1 if links else -1
        innen = aussen - (breite + 1) * tief
        for feld, start, schritt in (
            ((x, oben), oben * K + K // 2, -1),
            ((x, unten), (unten + 1) * K - 1, 1),
        ):
            if not _angeschlossen(px, bild.size, (aussen, innen, tief), start, schritt):
                funde.append(feld)
    return funde


def _angeschlossen(px, groesse: tuple, spalten: tuple[int, int, int], start: int, schritt: int) -> bool:
    """Läuft die Umrisslinie ab ``start`` bis zu einer Querkante oder an den Bildrand?"""
    aussen, innen, tief = spalten
    dunkel = _hell(px[aussen, start])
    boden = max(_hell(px[aussen + 4 * tief, start]), _hell(px[innen, start]), 1)
    b = start
    while 0 <= b < groesse[1] and _hell(px[aussen, b]) <= dunkel + LINIE_ANTEIL * (boden - dunkel) / 2:
        umkreis = range(max(0, b - 3), min(groesse[1], b + 4))
        for a in (innen, innen - tief, aussen + 3 * tief, aussen + 4 * tief):
            if 0 <= a < groesse[0] and any(
                _hell(px[a, c]) < LINIE_ANTEIL * _hell(px[a, start]) for c in umkreis
            ):
                return True
        b += schritt
    return not 0 <= b < groesse[1]
