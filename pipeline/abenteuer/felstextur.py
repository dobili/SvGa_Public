"""Felsbild ohne Kachelwiederholung: Felsmassen, Klüfte, Lichtkanten und Moos (braucht Pillow).

Warum: Befund des Autors (2.12.2026): „Die Wand selbst ist im Asset zu ordentlich und glatt.“ Die
Felswand bestand aus einer einzigen Mittelkachel von 16 Pixeln, die sich über ganze Karten wiederholte
(Zedernpfad: 240 Felder). Die Flecken aus ``klippenfels`` ändern nur die Helligkeit dieser einen
Zeichnung. Natürlicher Fels hat Massen verschiedener Größe, Klüfte, oben beleuchtete und unten
verschattete Vorsprünge und, wo es feucht ist, Moos.

Vorgehen: Für jede Gesteinsart entsteht ein breites, ringsum nahtloses Felsbild (``BREITE`` ×
``HOEHE`` Pixel). Es zerfällt in Felsmassen (verschobene Zellen, Voronoi). Jede Masse zeigt die
Zeichnung der Wandkachel des Bogens (LimeZus Strichbild, gleiche Palette) mit eigenem Versatz, so
dass die 16-Pixel-Wiederholung an jeder Massengrenze bricht. Oben ist eine Masse eine Palettenstufe
heller, unten eine dunkler (Licht von oben); manche Massen sind ganz heller oder dunkler. Zwischen
den Massen laufen Klüfte in der Umrissfarbe, nicht überall, sondern abgerissen wie echte Risse.
Die Gesteinsart bestimmt die Form: Sandstein in Platten, Canyonfels in flachen Schichten, Granit in
großen Quadern, grauer Fels mit Moos auf den Lichtkanten.

Gemini (Regel 7a) lieferte für diese Aufgabe Probebilder (2.12.2026), aber mit zu groben
„Pixeln“ (etwa 80 Spielpixel Breite) und gespiegelten Hälften; das Felsbild hier ist deshalb aus
der Kachel des Bogens gerechnet (gekaufte Grafik oder die eingebauten Gemini-Bögen).

Rolle im Gesamtbild: ``felsbahn`` füllt damit den Körper der Felswand (unter der Lichtkante der
Kante, über dem Fuß); ``klippenfels`` legt danach Flecken, Risse und Simse darüber.
Seit dem Befund „plastischer“ (02.12.2026) übermalt ``felsplastik`` die Wandflächen der Bahn; das
Felsbild bleibt Grund für Wandpixel außerhalb der Bahn, ``tonleiter`` liefert die Palette.
"""

from functools import cache
from typing import NamedTuple

from PIL import Image

from pipeline.abenteuer.kartenbau import K
from pipeline.abenteuer.klippenfels import getoent, rauschen, streuwert

# Größe des nahtlosen Felsbilds in Pixeln (32 Felder breit, höher als jede Wand der Szenen).
BREITE, HOEHE = 512, 112
TAUSEND = 1000
# Kluft: so nah müssen zwei Massenmitten gleich weit sein (in Zellmaß), damit das Pixel Kluft ist;
# und so viel Rauschen braucht die Stelle, damit die Kluft dort sichtbar ist (abgerissene Linien).
KLUFT, KLUFT_SICHTBAR = 0.09, 0.5
# Oberes und unteres Stück einer Masse (Anteil des Zellmaßes), das heller bzw. dunkler ist.
LICHT_OBEN, SCHATTEN_UNTEN = -0.35, 0.4
# Helligkeit der Klüfte gegenüber der dunkelsten Farbe der Kachel.
KLUFTTON = 0.72


class Gestein(NamedTuple):
    """Form einer Gesteinsart: Zellraster (Pixel), Zellmaß quer und hoch, Schichtung (an/aus),
    Moos (Tausendstel der Lichtkanten), Anteil dunkler und heller Massen (Tausendstel)."""

    raster_x: int
    raster_y: int
    mass_x: float
    mass_y: float
    schichten: bool
    moos: int
    dunkle: int
    helle: int


GESTEINE = {
    # Brauner Sandstein (LimeZus Erdklippe): Platten, etwas breiter als hoch.
    "erde": Gestein(19, 13, 1.3, 1.0, False, 0, 260, 220),
    # Roter Sandstein (Westen): flachere Platten.
    "rot": Gestein(22, 11, 1.5, 1.0, False, 0, 260, 240),
    # Canyonwand: lange, flache Schichten, ganze Lagen heller oder dunkler.
    "canyon": Gestein(30, 8, 2.4, 1.0, True, 0, 240, 240),
    # Grauer Fels mit Moos (Stadtpark, Bergstadt).
    "grau": Gestein(16, 14, 1.0, 1.0, False, 100, 280, 220),
    # Granit: große Quader, senkrechte Fugen.
    "granit": Gestein(22, 20, 0.8, 1.2, False, 90, 240, 260),
}
# Bogen der Szene → Gesteinsart (``klippe.klippenbogen``).
GESTEIN_JE_BOGEN = {
    "gelaende": "erde",
    "klippeRot": "rot",
    "klippeCanyon": "canyon",
    "klippeGrau": "grau",
    "klippeGranit": "granit",
}
# Moosfarben (aus dem grauen Bogen, Gemini 16.11.2026): dunkel und hell.
MOOS = ((90, 122, 58, 255), (112, 142, 70, 255))


class Masse(NamedTuple):
    """Eine Felsmasse: Mitte, Versatz der Kachelzeichnung, Tonstufe (−1, 0, 1)."""

    x: float
    y: float
    versatz_x: int
    versatz_y: int
    ton: int


def _massen(art: str, saat: str) -> dict[tuple[int, int], Masse]:
    """Die Massen des Felsbilds je Rasterzelle, versetzt wie Mauerwerk."""
    g = GESTEINE[art]
    massen = {}
    for gy in range(HOEHE // g.raster_y):
        for gx in range(BREITE // g.raster_x):
            w = streuwert(saat, art, gx, gy)
            x = (gx + (gy % 2) * 0.5) * g.raster_x + (w % TAUSEND / TAUSEND - 0.5) * g.raster_x * 0.8
            y = gy * g.raster_y + (w // TAUSEND % TAUSEND / TAUSEND - 0.5) * g.raster_y * 0.6
            ton = w // 10**6 % TAUSEND
            stufe = -1 if ton < g.dunkle else 1 if ton > TAUSEND - g.helle else 0
            massen[(gx, gy)] = Masse(x, y, w // 7 % K, w // 11 % K, stufe)
    return massen


def _naechste(massen: dict, x: int, y: int, g: Gestein) -> tuple[Masse, float, float, float]:
    """Nächste Masse, Abstand zu ihr und zur zweitnächsten, senkrechte Lage in ihr (Zellmaß)."""
    erste, zweite, beste, lage = float("inf"), float("inf"), None, 0.0
    spalten, reihen = BREITE // g.raster_x, HOEHE // g.raster_y
    for gy in range(y // g.raster_y - 1, y // g.raster_y + 2):
        for gx in range(x // g.raster_x - 2, x // g.raster_x + 2):
            m = massen[(gx % spalten, gy % reihen)]
            dx = (x - m.x + BREITE / 2) % BREITE - BREITE / 2
            dy = (y - m.y + HOEHE / 2) % HOEHE - HOEHE / 2
            d = ((dx / g.mass_x) ** 2 + (dy / g.mass_y) ** 2) ** 0.5 / g.raster_y
            if d < erste:
                erste, zweite, beste, lage = d, erste, m, dy / g.raster_y
            elif d < zweite:
                zweite = d
    return beste, erste, zweite, lage


# Stufen außerhalb der Tonleiter: Kluft und die beiden Moosfarben.
KLUFTSTUFE, MOOSSTUFEN = 99, (-99, -98)


@cache
def aufbau(art: str, saat: str) -> tuple[tuple[tuple[int, int, int], ...], ...]:
    """Je Pixel des Felsbilds (Versatz x, Versatz y, Stufe), zeilenweise.

    Stufe: Verschiebung in der Palette (−2 bis 2), ``KLUFTSTUFE`` oder eine der ``MOOSSTUFEN``.
    Eingaben: Gesteinsart (``GESTEINE``), Saat (fester Zufall, gleiches Bild bei jedem Bau).
    Beispiel: „canyon“ → flache Schichten, ganze Lagen heller oder dunkler, Klüfte dazwischen.
    """
    g, massen = GESTEINE[art], _massen(art, saat)
    roh = [[_naechste(massen, x, y, g) for x in range(BREITE)] for y in range(HOEHE)]

    def kluft(x: int, y: int) -> bool:
        _, erste, zweite, _ = roh[y % HOEHE][x % BREITE]
        return zweite - erste < KLUFT and rauschen(saat + "riss", x / 7, y / 7) > KLUFT_SICHTBAR

    zeilen = []
    for y in range(HOEHE):
        zeile = []
        for x in range(BREITE):
            masse, _, _, lage = roh[y][x]
            if kluft(x, y):
                zeile.append((0, 0, KLUFTSTUFE))
                continue
            licht = kluft(x, y - 1) or kluft(x, y - 2)
            stufe = masse.ton + (1 if lage < LICHT_OBEN or licht else -1 if lage > SCHATTEN_UNTEN else 0)
            stufe -= 1 if kluft(x, y + 1) else 0
            stufe += _schicht(g, saat, y)
            if licht and g.moos and rauschen(saat + "moos", x / 8, y / 4) * TAUSEND < g.moos:
                stufe = MOOSSTUFEN[streuwert(saat, x, y) % 2]
            zeile.append((masse.versatz_x, masse.versatz_y, stufe))
        zeilen.append(tuple(zeile))
    return tuple(zeilen)


def _schicht(g: Gestein, saat: str, y: int) -> int:
    """Schichtung (Canyon): ganze Lagen eine Stufe heller oder dunkler."""
    if not g.schichten:
        return 0
    wert = rauschen(saat + "schicht", 0.5, y / g.raster_y * 1.5)
    return 1 if wert > 0.64 else -1 if wert < 0.34 else 0


def tonleiter(kachel: Image.Image) -> tuple[tuple[int, ...], ...]:
    """Die deckenden Farben der Wandkachel von dunkel nach hell (die Palette des Bogens)."""
    farben = {p for p in kachel.get_flattened_data() if p[3]}
    return tuple(sorted(farben, key=lambda f: f[0] * 3 + f[1] * 6 + f[2]))


@cache
def _felsbild(art: str, saat: str, kachel_daten: bytes, umriss: tuple[int, ...]) -> Image.Image:
    kachel = Image.frombytes("RGBA", (K, K), kachel_daten)
    leiter = tonleiter(kachel)
    stelle = {f: i for i, f in enumerate(leiter)}
    # Klüfte in der dunkelsten Felsfarbe, noch eine Stufe dunkler (der blaue Umriss wirkte wie Fugen).
    kluft = getoent(leiter[0], KLUFTTON) if leiter else umriss
    bild = Image.new("RGBA", (BREITE, HOEHE))
    px, quelle = bild.load(), kachel.load()
    for y, zeile in enumerate(aufbau(art, saat)):
        for x, (vx, vy, stufe) in enumerate(zeile):
            if stufe == KLUFTSTUFE:
                px[x, y] = kluft
            elif stufe in MOOSSTUFEN:
                px[x, y] = MOOS[MOOSSTUFEN.index(stufe)]
            else:
                grund = quelle[(x + vx) % K, (y + vy) % K]
                i = stelle.get(grund, len(leiter) // 2) + stufe
                px[x, y] = leiter[max(0, min(len(leiter) - 1, i))]
    return bild


def felsbild(art: str, saat: str, kachel: Image.Image, umriss: tuple[int, ...]) -> Image.Image:
    """Das nahtlose Felsbild einer Gesteinsart aus der Wandkachel des Bogens (zwischengespeichert).

    Eingaben: Gesteinsart, Saat, Wandkachel (16 × 16, deckend), Umrissfarbe des Kachelsatzes.
    Ausgabe: Bild ``BREITE`` × ``HOEHE``, nur aus Farben der Kachel, Umriss und Moos.
    Beispiel: LimeZus Erdklippe → braune Felsmassen mit der Strichzeichnung der Kachel, Klüfte dunkel.
    """
    deckend = kachel.convert("RGBA")
    return _felsbild(art, saat, deckend.tobytes(), tuple(umriss))
