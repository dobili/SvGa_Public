"""Schräge Übergänge an Dämmen statt Kachelstufen (Befund des Autors 9.12.2026, Nr. 31; braucht Pillow).

Warum: Am Bahndamm zwischen Cedar Creek und Riverton flacht die Böschung in ganzen Kachelstufen ab (drei
Reihen, zwei, eine) und wirkt kantig; der Autor wünschte ausdrücklich schräge Übergänge. Eine Böschung ist
ein Erdhang: Wo ihr Fuß zwischen zwei Spalten um eine Reihe höher liegt, läuft er schräg hinauf.
Regel: In Szenen mit Dammböschung (``fels`` in ``DAMMARTEN``) wird an jeder Stufe des Fußes die Front
über zwei Kacheln (hohe und niedrige Spalte) weich auf die niedrigere Höhe verkürzt: Lippe oben und
Graskante mit Schattensaum unten bleiben ganz und folgen der Schräge, die Erde dazwischen wird kürzer,
die Flanke dunkelt in der Mitte leicht ab (Rückmeldung des Autors 10.12.2026: ein 45-Grad-Schnitt allein
wirkt flach, die Graskante muss mitlaufen). Eine Stufe ist eine Fußkachel (Rolle „fuss“, klippenrolle.py)
mit Boden darunter, deren Nachbarspalte denselben oberen Bandrand hat und deren Fuß genau eine Reihe
höher endet.
Eingaben: Szene, gezeichneter Grund (nach ``klippenbild.veredle``). Ausgabe: Zahl der gezeichneten Stufen.
Beispiel: Bahndamm, Spalten 111/112 (3 auf 2 Reihen) und 115/116 (2 auf 1 Reihe).
Sonderfälle: Felswände (grau, rot, Canyon, Granit) behalten ihre Stufen, Fels bricht kantig. Die
Kollision bleibt die der Kacheln; der Verlauf ist nur Bild.
"""

from PIL import Image

from pipeline.abenteuer.kartenbau import WAND, K, raster
from pipeline.abenteuer.klippenrolle import HOEHE_STANDARD
from pipeline.abenteuer.klippenrolle import rolle as klippenrolle

DAMMARTEN = frozenset({"boeschung"})
Feld = tuple[int, int]
LUFT = 4  # Bezugsreihe des Belags über dem Band (Pixel über der obersten Bandreihe)
ABWEICHUNG = 40  # Farbabstand, ab dem ein Pixel nicht mehr Belag ist
MEHRHEIT = 0.75  # Anteil der Pixel einer Kachelreihe, die abweichen müssen
SAUM = 16  # unterste Pixel der Front (Graskante mit Umriss), die beim Verkürzen ganz bleiben
SCHATTEN = 3  # Schattensaum auf dem Boden unter der Front (mit der gepunkteten Reihe), wandert mit
FLANKE = 0.14  # Abdunkelung der Flanke in der Mitte der Schräge
HANG_LICHT = 0.22  # Aufhellung der Wiese, wo sie zur hohen Seite ansteigt (zum Licht gewandt)
HANG_TIEFE = 88  # Pixel unter dem Dammfuß, bis der Hang ausläuft (Autor 10.12.2026: weiter nach unten)
HANG_STUFE = 0.07  # Tonstufen der Aufhellung (Pixelstil: wenige Töne statt Verlauf)
HANG_FUSS = 0.1  # Abdunkelung der Hangfußlinie auf der niedrigen Seite
GRUENABSTAND = 10  # so viel muss Grün über Rot und Blau liegen, damit ein Pixel als Wiese gilt
HANG_FUSSBREITE = 0.06  # Lage und Breite der Hangfußlinie (Anteil der Hangbreite)


def _oben(zeilen: list[str], x: int, y: int) -> int:
    """Oberste Wandreihe des Bands über (x, y) in dieser Spalte."""
    while y > 0 and zeilen[y - 1][x] == WAND:
        y -= 1
    return y


def fuesse(zeilen: list[str], hoehe: int) -> dict[int, list[int]]:
    """Je Spalte die Reihen, in denen ein Band mit seinem Fuß auf Boden endet."""
    ergebnis: dict[int, list[int]] = {}
    for y in range(len(zeilen) - 1):
        for x, zeichen in enumerate(zeilen[y]):
            if zeichen == WAND and zeilen[y + 1][x] != WAND and klippenrolle(zeilen, x, y, hoehe) == "fuss":
                ergebnis.setdefault(x, []).append(y)
    return ergebnis


def stufen(szene: dict) -> list[tuple[Feld, str]]:
    """Stufen des Dammfußes: (Kachel der höheren Spalte, Seite der niedrigeren Nachbarspalte)."""
    if szene.get("kante") != "klippe" or szene.get("fels") not in DAMMARTEN:
        return []
    zeilen = raster(szene)
    fuss = fuesse(zeilen, int(szene.get("klippenhoehe", HOEHE_STANDARD)))
    ergebnis = []
    for x, reihen in fuss.items():
        for y in reihen:
            for dx, seite in ((1, "rechts"), (-1, "links")):
                nachbar = fuss.get(x + dx, [])
                if y - 1 in nachbar and _oben(zeilen, x, y) == _oben(zeilen, x + dx, y - 1):
                    ergebnis.append(((x, y), seite))
    return ergebnis


def _oberkante(alt: "_Zugriff", spalte: int, oben: int, fuss: int) -> int:
    """Erste Pixelreihe der Böschungsfront in einer Kachelspalte (Lippe oder Erde unter dem Belag).

    Warum: Hohe Bänder tragen oben eine Lippe, das einreihige Band nicht; die Front beginnt deshalb je
    Höhe an einer anderen Reihe und wird am gezeichneten Bild gemessen. Gemessen wird gegen die Reihe
    ``LUFT`` Pixel über dem Band (der Belag oben); eine Reihe zählt zur Front, wenn die meisten Pixel
    der Kachel um mehr als ``ABWEICHUNG`` abweichen.
    """
    px = alt.px
    bezug = oben * K - LUFT
    for reihe in range(bezug + 1, (fuss + 1) * K):
        anders = sum(
            max(
                abs(a - b)
                for a, b in zip(px[spalte * K + u, reihe][:3], px[spalte * K + u, bezug][:3], strict=False)
            )
            > ABWEICHUNG
            for u in range(K)
        )
        if anders >= K * MEHRHEIT:
            return reihe
    return oben * K


def _quellreihe(reihe: int, oben: int, unten: int, oben_hoch: int, unten_hoch: int) -> int:
    """Reihe der hohen Front, die an ``reihe`` der verkürzten Front erscheint (Mitte fällt heraus)."""
    if unten - reihe <= SAUM or unten - oben <= SAUM:
        return unten_hoch - (unten - reihe)
    return min(oben_hoch + (reihe - oben), unten_hoch - SAUM - 1)


def _ausserhalb(alt: "_Zugriff", p: int, reihe: int, grenze: int, schritt: int):
    """Belag über oder Boden unter der Front: dasselbe Feldmuster um ganze Kacheln verschoben."""
    while (reihe < grenze) if schritt > 0 else (reihe >= grenze):
        reihe += schritt
    return alt[p, min(max(reihe, 0), alt.hoehe - 1)]


class _Zugriff:
    """Pixel des unveränderten Bilds mit Höhe (für Belag und Boden außerhalb der Front)."""

    def __init__(self, bild: Image.Image):
        self.px, self.hoehe = bild.load(), bild.height

    def __getitem__(self, stelle):
        return self.px[stelle]


def _getoent(farbe, faktor: float):
    """Farbe heller oder dunkler (Faktor unter 1 dunkler), Alphakanal bleibt."""
    return tuple(min(255, round(k * faktor)) for k in farbe[:3]) + tuple(farbe[3:])


def _spalte(px, alt, p: int, s: float, quelle: int, hoch: tuple, tief: tuple, eigen: tuple) -> None:
    """Zeichnet eine Pixelspalte der Schräge: Belag, verkürzte Front mit Flankenton, Boden."""
    oben = round(hoch[0] + s * (tief[0] - hoch[0]))
    unten = round(hoch[1] + s * (tief[1] - hoch[1]))
    flanke = 1 - FLANKE * 4 * s * (1 - s)
    for reihe in range(min(hoch[0], tief[0]), max(hoch[1], tief[1])):
        if reihe < oben:
            px[p, reihe] = _ausserhalb(alt, p, reihe, eigen[0], -K) if reihe >= eigen[0] else alt[p, reihe]
        elif reihe >= unten:
            px[p, reihe] = _ausserhalb(alt, p, reihe, eigen[1], K) if reihe < eigen[1] else alt[p, reihe]
        else:
            px[p, reihe] = _getoent(alt[quelle, _quellreihe(reihe, oben, unten, *hoch)], flanke)


def _innere_spalte(zeilen: list[str], x: int, y: int, richtung: int, hoehe: int) -> int:
    """Quellspalte der hohen Front eine Kachel weiter im Band (ohne Abschlussrand der Bandkante)."""
    innen = x - richtung
    return innen if y in fuesse(zeilen, hoehe).get(innen, []) else x


def _hangton(quer: float, tief: float, kuppe: bool) -> float:
    """Tonfaktor der Wiese im Hang: quer 0 (Fuß, niedrige Seite) bis 1 (Kuppe), tief 0 (Damm) bis 1."""
    if kuppe:  # Dammende: Der Hang steigt bis an die Kante des Wegs und bleibt dort hell
        quer = min(quer, 1 / 2)
    licht = HANG_LICHT * 4 * quer * (1 - quer) * (1 - tief) ** 1.2
    licht = round(licht / HANG_STUFE) * HANG_STUFE
    fuss = HANG_FUSS if abs(quer - HANG_FUSSBREITE) < HANG_FUSSBREITE / 2 and tief < 1 / 2 else 0
    return 1 + licht - fuss


def _gruen(farbe) -> bool:
    """Grünes Pixel (Wiese): Weg, Erde und Blüten in der Wiese bleiben ungetönt."""
    return farbe[1] > max(farbe[0], farbe[2]) + GRUENABSTAND


def _gleicher_boden(zeilen: list[str], p: int, reihe: int, fuss: int) -> bool:
    """Liegt das Pixel auf demselben Rasterboden wie die Kachel direkt unter dem Dammfuß?"""
    unter = min(fuss // K, len(zeilen) - 1)
    if reihe // K < unter:  # Reihen des Damms selbst, wo die Front weggefallen ist (Hang bis an die Kante)
        return True
    return reihe // K < len(zeilen) and zeilen[reihe // K][p // K] == zeilen[unter][p // K]


def _hang(px, hoehe: int, zeilen: list[str], spanne: tuple[int, int, int], seite: str, ende: bool) -> None:
    """Wiese unter der Schräge steigt zur hohen Seite an (Rückmeldung des Autors 10.12.2026).

    Warum: Mit verkürzter Front allein sah es aus, als liefe der Damm nach hinten; die Wiese links liegt
    aber tiefer als rechts. Unter der Schräge wird deshalb ein Hang gezeichnet: Die ansteigende Fläche ist
    dem Licht (links oben) zugewandt und heller, ihr Fuß auf der niedrigen Seite eine dunklere Linie. Nach
    unten wird der Hang schmaler und läuft zur hohen Seite hin aus.
    Eingaben: ``spanne`` = (erste Pixelspalte, unterste Pixelreihe der hohen Front, Pixel, um die der Fuß
    über die Spanne steigt); ``ende``: am Dammende bleibt die Kuppe bis an die Kante hell (Autor 10.12.2026).
    Getönt wird nur derselbe Boden wie direkt unter dem Damm (ein Weg weiter unten bleibt eben).
    """
    links, fuss, abfall = spanne
    for tiefe in range(HANG_TIEFE):
        tief = tiefe / HANG_TIEFE
        breite = 2 * K * (1 - tief)
        for p in range(links, links + 2 * K):
            quer = (p + 0.5 - links - K * tief) / breite
            if seite == "links":
                quer = (links + 2 * K - p - 0.5 - K * tief) / breite
            t = (p - links + 0.5) / (2 * K)
            reihe = round(fuss - abfall * _glatt(t if seite == "rechts" else 1 - t)) + tiefe
            if (
                0 <= quer <= 1
                and reihe < hoehe
                and _gleicher_boden(zeilen, p, reihe, fuss)
                and _gruen(px[p, reihe])
            ):
                px[p, reihe] = _getoent(px[p, reihe], _hangton(quer, tief, ende))


def _glatt(t: float) -> float:
    """Weicher Verlauf von 0 nach 1 (Smoothstep): die Front knickt nicht, sie rundet sich ab."""
    return t * t * (3 - 2 * t)


def enden(szene: dict) -> list[tuple[Feld, str]]:
    """Enden eines einreihigen Damms an offenem Boden: (letzte Fußkachel, Seite des offenen Bodens).

    Warum: Rückmeldung des Autors (10.12.2026): Auch die letzte Stufe, wo der Damm in den Weg auf
    Bodenhöhe übergeht, braucht die Schräge. Ein Ende ist eine Fußkachel eines einreihigen Bands, deren
    Nachbarspalte in dieser Reihe und darüber keine Wand hat. Beispiel: Bahndamm (119, 10) rechts.
    """
    if szene.get("kante") != "klippe" or szene.get("fels") not in DAMMARTEN:
        return []
    zeilen = raster(szene)
    ergebnis = []
    for x, reihen in fuesse(zeilen, int(szene.get("klippenhoehe", HOEHE_STANDARD))).items():
        for y in reihen:
            for dx, seite in ((1, "rechts"), (-1, "links")):
                n = x + dx
                offen = 0 <= n < len(zeilen[y]) and WAND not in (zeilen[y][n], zeilen[y - 1][n])
                if y == _oben(zeilen, x, y) and offen:
                    ergebnis.append(((x, y), seite))
    return ergebnis


def _uebergang(px, alt, zeilen, szene, stelle: tuple[Feld, str], ende: bool) -> None:
    """Zeichnet eine Stufe (hohe auf niedrige Spalte) oder ein Ende (Front läuft auf null aus)."""
    (x, y), seite = stelle
    richtung = 1 if seite == "rechts" else -1
    oben = _oben(zeilen, x, y)
    hoch = (_oberkante(alt, x, oben, y), (y + 1) * K + SCHATTEN)
    if ende:  # Spanne liegt ganz im Band: vorletzte und letzte Kachel
        x, tief, hohe = x - richtung, (hoch[0], hoch[0]), {x - richtung, x}
    else:
        tief, hohe = (_oberkante(alt, x + richtung, oben, y - 1), y * K + SCHATTEN), {x}
    links = min(x, x + richtung) * K
    innen = _innere_spalte(zeilen, x, y, richtung, int(szene.get("klippenhoehe", HOEHE_STANDARD)))
    for p in range(links, links + 2 * K):
        t = (p - links + 0.5) / (2 * K)
        eigen = hoch if (p // K) in hohe else tief
        _spalte(px, alt, p, _glatt(t if seite == "rechts" else 1 - t), innen * K + p % K, hoch, tief, eigen)
    _hang(px, alt.hoehe, zeilen, (links, hoch[1], hoch[1] - tief[1]), seite, ende)


def schraege_stufen(grund: Image.Image, szene: dict) -> int:
    """Lässt die Böschungsfront an jeder Stufe und jedem Ende über zwei Kacheln plastisch niedriger werden.

    Warum: Der Autor (10.12.2026) fand den 45-Grad-Schnitt flach: Die Graskante am Fuß lief gerade
    weiter, als fehle ein Stück. Jetzt wird die Front über die Spanne aus hoher und niedriger Kachel auf
    die Höhe der niedrigen verkürzt (weicher Verlauf), an einem Ende über die letzten zwei Kacheln auf
    null: Lippe oben und Graskante mit Schattensaum unten bleiben ganz, die Erde dazwischen wird kürzer,
    die Flanke in der Mitte dunkler (``FLANKE``), weil sie sich vom Licht abwendet. Über der Front
    erscheint Belag, darunter Boden aus demselben Feldmuster, der als Hang ansteigt (``_hang``).
    Ausgabe: Zahl der gezeichneten Übergänge.
    """
    alt = _Zugriff(grund.copy())
    zeilen, px = raster(szene), grund.load()
    auftraege = [(s, False) for s in stufen(szene)] + [(s, True) for s in enden(szene)]
    auftraege = [(s, e) for s, e in auftraege if (s[0][1] + 2) * K <= grund.height]
    for stelle, ende in auftraege:
        _uebergang(px, alt, zeilen, szene, stelle, ende)
    return len(auftraege)


def spruenge(szene: dict) -> list[tuple[Feld, Feld]]:
    """Stufenabfälle des Dammfußes um mehr als eine Reihe, die keine Schräge bekommen.

    Warum: Regel des Autors (9.12.2026, Nr. 31) „kein Stufenabfall an Dämmen“. Nur Stufen von einer Reihe
    werden schräg gezeichnet; ein Fuß, der zur Nachbarspalte um zwei und mehr Reihen springt, bliebe
    kantig. Bänder, die am Kartenrand oben beginnen (Randmauer, Reihe 0), zählen nicht.
    Ausgabe: Paare (Fußkachel unten, Fußkachel der Nachbarspalte oben). Beispiel: Bahndamm (63,12)/(64,10)
    am Tunnelportal.
    """
    if szene.get("kante") != "klippe" or szene.get("fels") not in DAMMARTEN:
        return []
    zeilen = raster(szene)
    fuss = fuesse(zeilen, int(szene.get("klippenhoehe", HOEHE_STANDARD)))
    ergebnis = []
    for x, reihen in sorted(fuss.items()):
        for y in reihen:
            oben = _oben(zeilen, x, y)
            for dx in (1, -1):
                for y2 in fuss.get(x + dx, []):
                    if oben > 0 and y2 < y - 1 and _oben(zeilen, x + dx, y2) == oben:
                        ergebnis.append(((x, y), (x + dx, y2)))
    return ergebnis
