"""Der Fuß einer Felswand: Geröllkegel, Brocken, Pflanzen und Schlagschatten (braucht Pillow).

Warum: Befund des Autors (2.12.2026, Zedernpfad): Die Felswand sah aus „wie die Assets eines
Waldweges statt tatsächlicher Felsen“. Ein Grund war der Fuß: Die Wand endete überall in derselben
Höhe auf einer geraden Linie, mit zwei Zeilen Schatten, und stand damit nicht im Boden. Echte
Felswände haben unten Geröllkegel, die die Wand verschieden hoch verdecken, abgebrochene Brocken,
Gras und Farn in Ritzen und am Fuß, und sie werfen einen breiten Schatten.

Was dieses Modul zeichnet (nur ins Bild; Raster und Kollision bleiben, wie sie sind):
1. Deckung: Je Pixelspalte verdeckt Geröll die untersten Zeilen der Wand, mal kaum, mal als Kegel
   bis ``KEGEL[1]`` Pixel hoch; vorspringende Pfeiler (Felsnasen) tragen weniger Geröll. So wechselt
   die sichtbare Wandhöhe. Das Geröll liegt nur auf Wandpixeln (gesperrten Feldern).
2. Geröll: Boden unter der Wand mit Steinen in der Felspalette (oben hell, unten dunkel).
3. Schlagschatten: ``SCHATTEN_LAENGE`` Pixel weich in drei Stufen auf dem Boden unter der Wand.
4. Brocken: abgebrochene Felsblöcke mit Umriss, Licht oben links, auf der Fußlinie.
5. Pflanzen: Farn und Grasbüschel am Fuß und in Klüften (Wald grün, Wüste und Canyon trocken).

Rolle im Gesamtbild: ``felsplastik`` fragt mit ``fussplan`` die Deckung je Spalte ab und malt die
Wand darüber; ``klippenbild._gewachsener_fels`` ruft danach ``geroell``, ``schatten``, ``brocken``
und ``pflanzen`` auf dem fertigen Hintergrund.
"""

from typing import NamedTuple

from PIL import Image

from pipeline.abenteuer.kartenbau import K
from pipeline.abenteuer.klippenfels import getoent, rauschen, streuwert

TAUSEND = 1000
# Geröllkegel: Abstand der möglichen Kegel (Pixel), Anteil mit Kegel (Tausendstel), Höhe und halbe
# Breite (kleinste, größte, Pixel); überall liegt etwas Geröll (Grunddeckung bis ``GRUNDDECKUNG``).
KEGELABSTAND, KEGELANTEIL, KEGEL, KEGELBREITE, GRUNDDECKUNG = 24, 780, (5, 14), (7, 16), 4
# So viele Pixel Wand bleiben über dem Geröll mindestens sichtbar.
MINDESTWAND = 14
# Steine im Geröll und daneben auf dem Boden (Tausendstel der Zellen) und Zellmaß in Pixeln.
STEIN, STEIN_BODEN, KORN = 780, 160, 3
# So viele Zeilen unter dem Fuß liegen noch einzelne Steine.
STREUSTEINE = 3
# Schlagschatten: Länge (kleinste, größte, Pixel) und Helligkeit der drei Stufen.
SCHATTEN_LAENGE, SCHATTEN_STUFEN = (10, 20), (0.6, 0.73, 0.87)
# Kernschatten direkt unter der Wand (Pixel).
KERN = 2
# Brocken: Abstand der möglichen Stellen, Anteil, Breite und Höhe (kleinste, größte, Pixel),
# so weit sinkt ein Brocken unter die Fußlinie.
BROCKENABSTAND, BROCKENANTEIL, BROCKENBREITE, BROCKENHOEHE, EINSINKEN = 34, 520, (5, 9), (4, 6), 2
# Pflanzen: Abstand der möglichen Stellen am Fuß und Anteil; Anteil der Klüfte mit Pflanze.
PFLANZENABSTAND, PFLANZENANTEIL, KLUFTPFLANZEN = 22, 520, 150

# Pflanzenbilder: H hell, M mittel, D dunkel, Punkt frei. Unterste Zeile steht auf dem Boden.
PFLANZEN = (
    ("H.....H", ".H...H.", "M.H.H.M", ".M.M.M.", "..DMD.."),  # Farn
    ("..H...", "H.M.H.", ".MHM.H", "MDMDM."),  # Grasbüschel
    ("..H..", "H.M.H", ".MDM."),  # kleiner Farn
)
RITZE = ("H.H", ".M.", "DM.")
GRUEN = {"H": (128, 160, 72, 255), "M": (88, 124, 56, 255), "D": (56, 84, 44, 255)}
TROCKEN = {"H": (184, 164, 96, 255), "M": (146, 126, 70, 255), "D": (104, 88, 52, 255)}
# Grasfuß der Treppenkachel (``ohne_grasfuss``): so viel heller als Rot muss Grün sein, damit ein
# Pixel als Gras gilt; so viele Pixelzeilen unten können Grasfuß sein.
GRUENABSTAND, GRASFUSS = 15, 5


class Fuss(NamedTuple):
    """Fuß einer Wandspalte: so viele Pixel unten verdeckt das Geröll."""

    deckung: int


def _deckung(a: int, saat: str) -> float:
    """Höhe des Gerölls an der Pixelspalte a (Kegel und Grunddeckung, ohne Obergrenze)."""
    wert = 1 + rauschen(saat + "grund", a / 7, 0.5) * (GRUNDDECKUNG - 1)
    for kegel in range(a // KEGELABSTAND - 1, a // KEGELABSTAND + 2):
        w = streuwert(saat, "kegel", kegel)
        if w % TAUSEND >= KEGELANTEIL:
            continue
        mitte = kegel * KEGELABSTAND + w // TAUSEND % KEGELABSTAND
        hoehe = KEGEL[0] + w // 10**5 % (KEGEL[1] - KEGEL[0] + 1)
        breite = KEGELBREITE[0] + w // 10**7 % (KEGELBREITE[1] - KEGELBREITE[0] + 1)
        wert = max(wert, hoehe * (1 - abs(a - mitte) / breite))
    return wert


def fussplan(stuecke: list, pfeiler: tuple, saat: str) -> dict[tuple[int, int], Fuss]:
    """Je Wandstück (Pixelspalte, unterste Zeile) die Deckung durch Geröll.

    Eingaben: Wandstücke (``felsplastik.wandspalten``), Pfeilerplan, Saat. Beispiel: Kegel von zehn
    Pixeln Höhe → die Wand ist dort zehn Pixel niedriger; auf einer Felsnase nur halb so hoch.
    Sonderfall: Eine niedrige Wand behält mindestens ``MINDESTWAND`` Pixel.
    """
    plan = {}
    for s in stuecke:
        deckung = _deckung(s.a, saat)
        if pfeiler[s.a].sprung > 0:
            deckung /= 2
        frei = s.unten - s.oben - MINDESTWAND
        plan[(s.a, s.unten)] = Fuss(max(0, min(frei, round(deckung))))
    return plan


def geroell(
    grund: Image.Image, maske: Image.Image, stuecke: list, plan: dict, leiter: tuple, saat: str
) -> None:
    """Das Geröll über den untersten Wandzeilen und ein paar Steine auf dem Boden davor.

    Beispiel: Kegel von acht Pixeln → acht Zeilen dicht an dicht liegender Steine (2 × 2 Pixel,
    oben links hell), in den Lücken Schatten; darunter einzelne Steine auf dem Boden.
    """
    px, wand = grund.load(), maske.load()
    for s in stuecke:
        deckung = plan[(s.a, s.unten)].deckung
        if s.unten + 1 >= grund.height or wand[s.a, s.unten + 1]:
            continue
        for y in range(s.unten - deckung + 1, s.unten + 1):
            px[s.a, y] = _stein(saat, s.a, y, STEIN, leiter) or leiter[1]
        for y in range(s.unten + 1, min(grund.height, s.unten + 1 + STREUSTEINE)):
            if not wand[s.a, y]:
                px[s.a, y] = _stein(saat, s.a, y, STEIN_BODEN, leiter) or px[s.a, y]


def _stein(saat: str, a: int, y: int, anteil: int, leiter: tuple) -> tuple[int, ...] | None:
    """Farbe eines Steins am Pixel oder None (Lücke).

    Steine liegen in Zellen von ``KORN`` Pixeln, jede zweite Zellreihe versetzt; ein Stein füllt
    seine Zelle bis auf die letzte Zeile und Spalte (die Lücke): oben links hell, unten rechts dunkel.
    """
    reihe = y // KORN
    x = a + (reihe % 2) * (KORN // 2)
    i, j = x % KORN, y % KORN
    if i == KORN - 1 or j == KORN - 1 or streuwert(saat, "stein", x // KORN, reihe) % TAUSEND >= anteil:
        return None
    if i == 0 and j == 0:
        return leiter[-2]
    if i == KORN - 2 and j == KORN - 2:
        return leiter[2]
    return leiter[-3]


def schatten(grund: Image.Image, maske: Image.Image, stuecke: list, saat: str) -> None:
    """Weicher Schlagschatten unter jeder Wandspalte (drei Stufen, Länge wechselt langsam)."""
    px, wand = grund.load(), maske.load()
    for s in stuecke:
        w = rauschen(saat + "schatten", s.a / 12, 0.5)
        laenge = SCHATTEN_LAENGE[0] + round(w * (SCHATTEN_LAENGE[1] - SCHATTEN_LAENGE[0]))
        for d in range(1, laenge + 1):
            y = s.unten + d
            if y >= grund.height or wand[s.a, y]:
                break
            stufe = 0 if d <= KERN else 1 if d <= laenge // 2 else 2
            px[s.a, y] = getoent(px[s.a, y], SCHATTEN_STUFEN[stufe])


def brocken(grund: Image.Image, stuecke: list, leiter: tuple, saat: str) -> None:
    """Abgebrochene Brocken auf der Fußlinie jedes Wandstücks, mit Umriss und Licht von oben links."""
    for s in stuecke:
        stelle = s.a // BROCKENABSTAND
        w = streuwert(saat, "brocken", stelle)
        if s.a != stelle * BROCKENABSTAND + w // TAUSEND % BROCKENABSTAND or w % TAUSEND >= BROCKENANTEIL:
            continue
        breite = BROCKENBREITE[0] + w // 10**5 % (BROCKENBREITE[1] - BROCKENBREITE[0] + 1)
        hoehe = BROCKENHOEHE[0] + w // 10**7 % (BROCKENHOEHE[1] - BROCKENHOEHE[0] + 1)
        _brocken(grund, (s.a, s.unten + EINSINKEN), (breite, hoehe), leiter)


def _brocken(grund: Image.Image, fuss: tuple[int, int], masse: tuple[int, int], leiter: tuple) -> None:
    """Ein Brocken als Ellipse: Umriss dunkel, oben links hell, unten rechts dunkel."""
    px = grund.load()
    (mx, unten), (breite, hoehe) = fuss, masse
    rx, ry, my = breite / 2, hoehe / 2, unten - hoehe / 2

    def innen(x: int, y: int) -> bool:
        return ((x + 0.5 - mx) / rx) ** 2 + ((y + 0.5 - my) / ry) ** 2 <= 1

    for y in range(round(my - ry) - 1, unten + 1):
        for x in range(round(mx - rx) - 1, round(mx + rx) + 1):
            if not (0 <= x < grund.width and 0 <= y < grund.height) or not innen(x, y):
                continue
            rand = not all(innen(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            lage = (x + 0.5 - mx) / rx + (y + 0.5 - my) / ry
            stufe = 0 if rand else -1 if lage < -0.7 else -2 if lage < -0.2 else 2 if lage > 0.6 else -3
            px[x, y] = leiter[stufe]


def pflanzen(grund: Image.Image, stuecke: list, plan: dict, pfeiler: tuple, saat: str, trocken: bool) -> None:
    """Farn und Gras am Fuß der Wand (auf dem Geröll) und in manchen Klüften."""
    farben, px = TROCKEN if trocken else GRUEN, grund.load()
    for s in stuecke:
        w = streuwert(saat, "pflanze", s.a // PFLANZENABSTAND)
        if s.a % PFLANZENABSTAND == w // TAUSEND % PFLANZENABSTAND and w % TAUSEND < PFLANZENANTEIL:
            boden = s.unten - plan[(s.a, s.unten)].deckung + 2
            _setze(px, grund, PFLANZEN[w // 10**6 % len(PFLANZEN)], (s.a, boden), farben)
        p = pfeiler[s.a]
        if p.kluft and streuwert(saat, "ritze", p.nummer) % TAUSEND < KLUFTPFLANZEN:
            hoehe = s.oben + (s.unten - s.oben) * (40 + streuwert(saat, "ritzenhoehe", p.nummer) % 40) // 100
            _setze(px, grund, RITZE, (s.a, hoehe), farben)


def _setze(px, grund: Image.Image, bild: tuple[str, ...], fuss: tuple[int, int], farben: dict) -> None:
    """Ein Pflanzenbild mit der Mitte der untersten Zeile auf ``fuss``."""
    x0, y0 = fuss[0] - len(bild[0]) // 2, fuss[1] - len(bild) + 1
    for dy, zeile in enumerate(bild):
        for dx, z in enumerate(zeile):
            x, y = x0 + dx, y0 + dy
            if z in farben and 0 <= x < grund.width and 0 <= y < grund.height:
                px[x, y] = farben[z]


def ohne_grasfuss(kachel: Image.Image) -> Image.Image:
    """Die Treppenkachel ohne ihren Grasfuß (Restbefund 2.12.2026, Zedernpfad).

    Warum: Die unterste Treppenkachel des Bogens steht auf einem Grasbüschel mit dunklem Umriss.
    Führt die Treppe einen Erdweg durch eine Wand im Nadelwald, standen so grüne Büschel an den
    Treppenwangen. Ohne Gras im Treppenfeld werden die grünen Pixel und ihr Umriss im Fußstreifen
    durchsichtig; dort zeigt sich der Weg darunter.
    Beispiel: Zedernpfad (109, 12), Erdweg → Stufen ohne Grasfuß.
    """
    neu = kachel.copy()
    px = neu.load()
    for b in range(K):
        for a in range(K):
            r, g, bl, alpha = px[a, b]
            gruen = alpha and g > r + GRUENABSTAND and g > bl
            umriss = alpha and b >= K - GRASFUSS and bl > r and bl > g - GRUENABSTAND
            if gruen or umriss:
                px[a, b] = (0, 0, 0, 0)
    return neu
