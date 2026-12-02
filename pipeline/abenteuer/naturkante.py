"""Naturkante: weiche, natürliche Übergänge zwischen zwei Naturböden (braucht Pillow und numpy).

Warum: Wo Gras an Nadelstreu, Sand, Felsboden oder Sinter stößt (Pinewood Camp, Hütten-Lichtung,
Leuchtturm am Seeufer, Geysirbecken), lief die Grenze genau auf den Kachelkanten: lange gerade
Linien und Treppenstufen, im Wald eine Wegtreppe aus Erde (Kartenblick 2.12.2026, Restbefunde
Punkt 1). Ufer und Wege haben dafür schon ihren geglätteten Umriss (weichrand.py); für zwei
Naturböden gab es nur die Fransen und den weichen Saum (saum.py), die der Kachelkante folgen.

Wie: Je Paar zweier Naturböden wird die Zugehörigkeit jedes Pixels neu bestimmt. Der Anteil des
einen Bodens in der Umgebung (normierte Unschärfe der Kachelzuordnung, nur über die beiden Böden)
plus zweierlei festes Rauschen (große Wellen, kleine Büschel) entscheidet über 50 Prozent. Gerade
Kanten bleiben im Mittel auf der Kachelkante und schwingen leicht; Treppenstufen werden zu Hängen,
Ecken rund. Pixel, die den Boden wechseln, bekommen die Textur des neuen Bodens aus der Kachel
eine oder zwei Kacheln daneben (gleiche Lage im Kachelraster). Ist einer der Böden Gras, zeichnet
eine leicht dunklere Umrisslinie am Gras die Kante wie bei den Fransen (Gemini-Übergänge).

Rolle im Gesamtbild: ``kartenbild.zeichne`` ruft ``naturkanten`` nach der Bodenvariation auf; die
Säume (saum.py) lassen die Paare aus ``paare`` danach aus. Paare, deren Rand weichrand.py malt (ein
Boden mit Randkacheln gegen sein Land, etwa Erdweg im Gras), bleiben hier unberührt. Begehbarkeit
und Kollision hängen weiter an den Feldern: Die Kante wandert höchstens einige Pixel.
"""

import numpy as np
from PIL import Image

from pipeline.abenteuer.saum import GRUEN, NATUR

K = 16
# Böden mit eigenem Saum, die trotzdem keine Naturkante bekommen (Pflaster mit Fransen, Acker mit
# gerader Furche: von Menschen angelegt).
ANGELEGT = frozenset({"pflasterWeich", "acker"})
SAEUME = frozenset({"fransen", "weich"})
# Weite der Unschärfe in Pixeln (je Kastenschritt; drei Schritte ergeben fast eine Glocke).
UNSCHAERFE, SCHRITTE = 6, 3
# Rauschen: Rasterweite in Pixeln und Ausschlag für große Wellen und kleine Büschel.
WELLE, WELLE_AUSSCHLAG = 22, 0.2
KORN, KORN_AUSSCHLAG = 3, 0.06
# Grasbüschel wie bei den Fransen: so breit (Pixel), so tief greifen sie höchstens in den anderen
# Boden, und von 256 Würfen trägt eine Stelle so oft ein Büschel.
BUESCHEL_BREITE, BUESCHEL_TIEFE, WURF_BUESCHEL = 3, 4, 170
# Umrisslinie am Gras: Abdunklung des äußersten Graspixels.
UMRISS = 0.8
# Abstände (in Kacheln), aus denen die Textur eines Bodens geholt wird, nächste zuerst.
RICHTUNGEN = ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, 1), (1, -1), (-1, -1))
QUELLEN = tuple((dx * K * weite, dy * K * weite) for weite in (1, 2) for dx, dy in RICHTUNGEN)


def natuerlich(boeden: dict, art: str) -> bool:
    """Ob ``art`` ein Naturboden ist (Gras, Nadelstreu, Sand, Fels, Sinter …), kein Belag."""
    if art in ANGELEGT or art.startswith("wasser"):
        return False
    return art in NATUR or boeden.get(art, {}).get("saum") in SAEUME


def _weichrand_malt(szene: dict, boeden: dict, art: str, nachbar: str) -> bool:
    """Ob weichrand.py die Kante von ``art`` zu ``nachbar`` malt (Randkacheln gegen ihr Land)."""
    angabe = boeden.get(art, {})
    land = {szene.get("boden", "gras"), szene.get("wandart"), *GRUEN, *angabe.get("rand_gegen", [])}
    return "rand" in angabe and nachbar in land


def paare(szene: dict, gezeichnet: dict, boeden: dict) -> frozenset[tuple[str, str]]:
    """Die Bodenpaare (beide Reihenfolgen), deren Kante diese Naturkante zeichnet.

    Eingaben: Szene, ``gezeichnet`` (Feld → (Bodenart, Kachel)), Böden aus materialien.json.
    Beispiel: Pinewood Camp → (gras, nadelstreu), (gras, sandSee), (erde, nadelstreu) …; nicht
    (erde, gras): Den Erdweg im Gras malt weichrand.py. Sonderfall: Innenkarten → leer.
    """
    if szene.get("art") != "aussen":
        return frozenset()
    gefunden = set()
    for (x, y), (art, _) in gezeichnet.items():
        for dx, dy in ((1, 0), (0, 1)):
            nachbar = gezeichnet.get((x + dx, y + dy), (None, None))[0]
            if nachbar is None or nachbar == art or {art, nachbar} <= GRUEN:
                continue
            if not (natuerlich(boeden, art) and natuerlich(boeden, nachbar)):
                continue
            if _weichrand_malt(szene, boeden, art, nachbar) or _weichrand_malt(szene, boeden, nachbar, art):
                continue
            gefunden |= {(art, nachbar), (nachbar, art)}
    return frozenset(gefunden)


def _wurf(gx: np.ndarray, gy: np.ndarray, salz: int) -> np.ndarray:
    """Fester Zufall (0 bis 1) je Rasterpunkt, damit das Bild bei jedem Bau gleich bleibt."""
    wert = (gx * 374761393 + gy * 668265263 + salz * 2246822519) & 0xFFFFFFFF
    wert = ((wert ^ (wert >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((wert ^ (wert >> 16)) & 0xFFFF) / 0xFFFF


def rauschen(hoehe: int, breite: int, weite: int, salz: int) -> np.ndarray:
    """Glattes Wertrauschen (−0,5 bis 0,5) mit Rasterweite ``weite`` Pixel, bilinear gemischt."""
    ys, xs = np.mgrid[0:hoehe, 0:breite]
    gx, gy = xs // weite, ys // weite
    fx, fy = (xs % weite) / weite, (ys % weite) / weite
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    oben = _wurf(gx, gy, salz) * (1 - fx) + _wurf(gx + 1, gy, salz) * fx
    unten = _wurf(gx, gy + 1, salz) * (1 - fx) + _wurf(gx + 1, gy + 1, salz) * fx
    return oben * (1 - fy) + unten * fy - 0.5


def _kasten(feld: np.ndarray, weite: int) -> np.ndarray:
    """Kastenunschärfe in beide Richtungen (Rand: Werte am Rand fortgesetzt)."""
    for achse in (0, 1):
        rand = [(0, 0), (0, 0)]
        rand[achse] = (weite + 1, weite)
        breit = np.pad(feld, rand, mode="edge")
        summe = np.cumsum(breit, axis=achse)
        oben = np.take(summe, range(2 * weite + 1, summe.shape[achse]), axis=achse)
        unten = np.take(summe, range(0, summe.shape[achse] - 2 * weite - 1), axis=achse)
        feld = (oben - unten) / (2 * weite + 1)
    return feld


def unscharf(feld: np.ndarray) -> np.ndarray:
    """Fast glockenförmige Unschärfe (``SCHRITTE`` Kastenschritte der Weite ``UNSCHAERFE``)."""
    for _ in range(SCHRITTE):
        feld = _kasten(feld, UNSCHAERFE)
    return feld


def _verschoben(feld: np.ndarray, dx: int, dy: int) -> np.ndarray:
    """``feld`` so verschoben, dass Pixel (x, y) den Wert von (x + dx, y + dy) trägt (außen 0)."""
    neu = np.zeros_like(feld)
    h, w = feld.shape[:2]
    quelle = feld[max(dy, 0) : h + min(dy, 0), max(dx, 0) : w + min(dx, 0)]
    neu[max(-dy, 0) : h + min(-dy, 0), max(-dx, 0) : w + min(-dx, 0)] = quelle
    return neu


def _gespiegelt(laenge: int, schritt: int) -> np.ndarray:
    """Quellindex je Pixel einer Achse: an der Kachelgrenze in Richtung ``schritt`` gespiegelt.

    Warum (Restbefund 2.12.2026, Canyonrand): Mit gleicher Lage im Kachelraster holte ein Pixel am
    oberen Rand eines Felds die oberste Zeile der Kachel darüber, und trug dieses Feld oben einen
    Grasrand (roter Sandsaum), stand ein grüner Strich mitten im Sand. Gespiegelt kommt ein Pixel
    d Zeilen unter der Grenze von d Zeilen darüber, also aus der Nähe der gemeinsamen Grenze.
    Ausgabe: Indizes (außerhalb des Bilds −1). Beispiel: K = 16, schritt −16, Pixel 18 → 13.
    """
    pos = np.arange(laenge)
    if schritt == 0:
        return pos
    weite = abs(schritt) // K
    lage = pos % K
    if schritt < 0:
        quelle = pos - lage - 1 - lage - (weite - 1) * K
    else:
        quelle = pos - lage + K + (K - 1 - lage) + (weite - 1) * K
    return np.where((quelle >= 0) & (quelle < laenge), quelle, -1)


def textur(pixel: np.ndarray, bekannt: np.ndarray) -> np.ndarray:
    """Pixelbild, in dem unbekannte Pixel die Farbe aus einer Kachel daneben tragen (``QUELLEN``),
    an der Kachelgrenze gespiegelt (``_gespiegelt``)."""
    ergebnis, gefuellt = pixel.copy(), bekannt.copy()
    hoehe, breite = bekannt.shape
    for dx, dy in QUELLEN:
        qy, qx = _gespiegelt(hoehe, dy)[:, None], _gespiegelt(breite, dx)[None, :]
        innen = (qy >= 0) & (qx >= 0)
        qy, qx = np.maximum(qy, 0), np.maximum(qx, 0)
        holen = ~gefuellt & innen & bekannt[qy, qx]
        ergebnis[holen] = pixel[qy, qx][holen]
        gefuellt |= holen
    return ergebnis


def _zellen(gezeichnet: dict, groesse: tuple[int, int], art: str) -> np.ndarray:
    """Kachelmaske eines Bodens, auf Pixel vergrößert (True, wo die Kachel dieser Boden ist)."""
    breite, hoehe = groesse[0] // K, groesse[1] // K
    zellen = np.zeros((hoehe, breite), dtype=bool)
    for (x, y), (name, _) in gezeichnet.items():
        if name == art and 0 <= x < breite and 0 <= y < hoehe:
            zellen[y, x] = True
    return np.kron(zellen, np.ones((K, K), dtype=bool))


def _umriss(pixel: np.ndarray, gras: np.ndarray, anderer: np.ndarray) -> None:
    """Dunkelt Graspixel ab, die links, rechts, oben oder unten an den anderen Boden grenzen."""
    rand = np.zeros_like(gras)
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        rand |= gras & _verschoben(anderer, dx, dy)
    pixel[rand, :3] = (pixel[rand, :3] * UMRISS).astype(pixel.dtype)


def bueschel(gras: np.ndarray, beide: np.ndarray, salz: int) -> np.ndarray:
    """Gras samt Büscheln, die bis ``BUESCHEL_TIEFE`` Pixel in den Nachbarboden greifen.

    Je Block von ``BUESCHEL_BREITE`` × ``BUESCHEL_BREITE`` Pixeln legt ein fester Zufall fest, wie
    tief das Gras dort hereinwächst (0 an flachen Stellen); gewachsen wird nur innerhalb ``beide``.
    """
    hoehe, breite = gras.shape
    ys, xs = np.mgrid[0:hoehe, 0:breite]
    wurf = (_wurf(xs // BUESCHEL_BREITE, ys // BUESCHEL_BREITE, salz + 2) * 255).astype(int)
    tiefe = np.where(wurf < WURF_BUESCHEL, 1 + wurf % BUESCHEL_TIEFE, 0)
    gewachsen, ring = gras.copy(), gras.copy()
    for schritt in range(1, BUESCHEL_TIEFE + 1):
        ring = ring | _verschoben(ring, 1, 0) | _verschoben(ring, -1, 0)
        ring = ring | _verschoben(ring, 0, 1) | _verschoben(ring, 0, -1)
        gewachsen |= ring & (tiefe >= schritt) & beide
    return gewachsen


def kante(pixel: np.ndarray, gezeichnet: dict, a: str, b: str, salz: int) -> int:
    """Zeichnet die Naturkante zwischen ``a`` und ``b`` in ``pixel`` (H × B × 4, uint8).

    Ausgabe: Zahl der Pixel, die den Boden gewechselt haben. Beispiel: Grasinsel im See des Pinewood
    Camp (Rechteck aus Gras im Sand) → runde Ecken, leicht welliger Rand. Sonderfall: Ein Feld, das
    nur aus einer Kachel besteht, schrumpft zu einem runden Fleck.
    """
    groesse = (pixel.shape[1], pixel.shape[0])
    ist_a, ist_b = _zellen(gezeichnet, groesse, a), _zellen(gezeichnet, groesse, b)
    beide = ist_a | ist_b
    anteil = unscharf(ist_a.astype(np.float64)) / np.maximum(unscharf(beide.astype(np.float64)), 1e-6)
    hoehe, breite = ist_a.shape
    anteil += WELLE_AUSSCHLAG * 2 * rauschen(hoehe, breite, WELLE, salz)
    anteil += KORN_AUSSCHLAG * 2 * rauschen(hoehe, breite, KORN, salz + 1)
    neu_a = beide & (anteil > 0.5)
    if b in GRUEN:
        neu_a &= ~bueschel(~neu_a & beide, beide, salz)
    elif a in GRUEN:
        neu_a |= bueschel(neu_a, beide, salz)
    neu_b = beide & ~neu_a
    zu_a, zu_b = neu_a & ist_b, neu_b & ist_a
    if zu_a.any():
        pixel[zu_a] = textur(pixel, ist_a)[zu_a]
    if zu_b.any():
        pixel[zu_b] = textur(pixel, ist_b)[zu_b]
    if b in GRUEN:
        _umriss(pixel, neu_b, neu_a)
    elif a in GRUEN:
        _umriss(pixel, neu_a, neu_b)
    return int(zu_a.sum() + zu_b.sum())


def naturkanten(bild: Image.Image, szene: dict, gezeichnet: dict, boeden: dict) -> Image.Image:
    """Alle Naturkanten einer Außenkarte; gibt das neue Bodenbild zurück.

    Eingaben: Bodenbild nach der Variation (K Pixel je Feld), Szene, ``gezeichnet``, Böden.
    Beispiel: Hütten am Long Ridge Trail → der Erdweg im Nadelwald läuft schräg statt in Stufen.
    Sonderfall: ohne passende Paare unverändert (dasselbe Bild).
    """
    liste = sorted({tuple(sorted(p)) for p in paare(szene, gezeichnet, boeden)})
    if not liste:
        return bild
    pixel = np.asarray(bild.convert("RGBA")).copy()
    for nummer, (a, b) in enumerate(liste):
        kante(pixel, gezeichnet, a, b, 11 + 5 * nummer)
    return Image.fromarray(pixel, "RGBA").copy()
