"""Stadtende: Wo die Stadtstraße mit Gehweg in die Landstraße übergeht (braucht Pillow).

Warum: Am Ortsrand von Maple Falls (Park, Flussweg) endeten die Gehwege mit einem geraden
Bordstein quer zur Straße, und der dunkle Stadtasphalt stieß mit einer senkrechten Naht an den
ausgeblichenen Belag der Landstraße (Kartenblick 2.12.2026, Restbefunde Punkt 3). So sieht kein
echter Ortsausgang aus: Dort läuft der Gehweg in einem Bogen aus, der Bordstein biegt zur Fahrbahn
ein und endet, und der Asphalt wird über einige Meter heller und rissiger, bis er Landstraße ist.

Was gezeichnet wird (zuletzt in ``strasse.markiere``, nach Säumen und Linien):
- ``gehwegenden``: Das letzte Gehwegfeld vor dem Gras und das davor bekommen einen Viertelbogen;
  außerhalb wächst Gras (aus dem Grasfeld daneben), der Bordstein folgt dem Bogen bis zur Fahrbahn.
  Nur an einem schmalen Gehwegstreifen (``_ortsrand``): Ein Platz aus Pflaster endet an einer
  Grünfläche gerade (Befund des Autors 10.12.2026, Nr. 36).
- ``ausblenden``: Die letzten zwei Asphaltfelder vor der Landstraße gehen mit unregelmäßigem
  Verlauf in deren Farbe über; die Markierung verblasst mit (deshalb nach den Linien gezeichnet).

Nur gezeichnet: Begehbarkeit und Kollision hängen weiter an den Feldern.
"""

from pipeline.abenteuer.saum import NATUR, STEIN, STEIN_DUNKEL, STEIN_HELL

K = 16
GEHWEG = frozenset({"pflaster", "platten", "stein", "pflasterNass"})
STADTSTRASSE = frozenset({"asphalt", "asphaltMitte", "asphaltMitteSenkrecht"})
LANDSTRASSE = "landstrasse"
FAHRBAHN = STADTSTRASSE | {LANDSTRASSE}
RICHTUNGEN = ((1, 0), (-1, 0), (0, 1), (0, -1))
# Bogen über so viele Felder entlang der Straße; Bordstein von außen nach innen.
BOGEN_FELDER = 2
BORDSTEIN = (STEIN_DUNKEL, STEIN, STEIN_HELL)
# Ausblenden: über so viele Felder, mit so viel Streuung (Anteil) im Verlauf.
AUSBLEND_FELDER, STREUUNG = 2, 0.25

VOLL = 255


def _zufall(x: int, y: int) -> int:
    """Fester Zufall (0 bis 255) je Stelle, damit das Bild bei jedem Bau gleich bleibt."""
    wert = (x * 374761393 + y * 668265263 + 977) & 0xFFFFFFFF
    wert = ((wert ^ (wert >> 13)) * 1274126177) & 0xFFFFFFFF
    return (wert ^ (wert >> 16)) & 0xFF


def _art(gezeichnet: dict, x: int, y: int) -> str | None:
    """Bodenart des Felds (x, y) oder None (kein Boden, Kartenrand)."""
    return gezeichnet.get((x, y), (None, None))[0]


def _pixel(feld: tuple[int, int], a: tuple[int, int], s: tuple[int, int], p: int, q: int) -> tuple[int, int]:
    """Bildpixel zu den Streifenkoordinaten: ``p`` Pixel entlang ``a`` ab dem Anfang von ``feld``,
    ``q`` Pixel quer von der Seite zur Fahrbahn (Richtung ``s``) weg."""
    zelle = (feld[0] + a[0] * (p // K), feld[1] + a[1] * (p // K))
    laengs = p % K if a[0] + a[1] > 0 else K - 1 - p % K
    quer = K - 1 - q if s[0] + s[1] > 0 else q
    if a[0]:
        return zelle[0] * K + laengs, zelle[1] * K + quer
    return zelle[0] * K + quer, zelle[1] * K + laengs


def gehwegende(gezeichnet: dict, x: int, y: int) -> tuple[tuple[int, int], tuple[int, int]] | None:
    """(Richtung ins Gras, Richtung zur Fahrbahn), wenn (x, y) das letzte Gehwegfeld ist, sonst None.

    Beispiel: Park Maple Falls, Gehweg (40, 14) → Gras rechts (41, 14), Asphalt darunter → ((1, 0),
    (0, 1)). Sonderfall: Ein Gehweg aus nur einem Feld bekommt keinen Bogen.
    """
    if _art(gezeichnet, x, y) not in GEHWEG:
        return None
    for a in RICHTUNGEN:
        if _art(gezeichnet, x + a[0], y + a[1]) not in NATUR:
            continue
        if _art(gezeichnet, x - a[0], y - a[1]) not in GEHWEG:
            continue
        for s in ((a[1], a[0]), (-a[1], -a[0])):
            if _art(gezeichnet, x + s[0], y + s[1]) in FAHRBAHN and _ortsrand(gezeichnet, x, y, a, s):
                return a, s
    return None


def _ortsrand(gezeichnet: dict, x: int, y: int, a: tuple[int, int], s: tuple[int, int]) -> bool:
    """Ist das ein Gehwegstreifen, der hier ausläuft? Auf der Seite fern der Fahrbahn liegt kein Gehweg.

    Warum: Befund des Autors 10.12.2026, Nr. 36 (Raststätte, „häufig gesehen“): Ein breiter Platz aus
    Pflaster, der an einer Rasenfläche mit Bordstein endet, bekam den Bogen des Ortsrands, und zwischen
    Bogen und Bordstein blieb ein grüner Keil im Pflaster. Der Bogen gehört nur an den schmalen
    Gehweg neben der Straße. Beispiel: Flussweg (113, 14), darüber Gras → Bogen; Raststätte (150, 16),
    darüber Pflaster des Platzes → gerade Kante; Desert Springs (41, 22): schräg darüber geht der
    Gehweg als Treppe weiter → kein Bogen."""
    schraeg = _art(gezeichnet, x + a[0] + s[0], y + a[1] + s[1])  # Gehweg läuft schräg weiter (Treppe)
    return _art(gezeichnet, x - s[0], y - s[1]) not in GEHWEG and schraeg not in GEHWEG


def _bogen(px, ende: tuple[int, int], a: tuple[int, int], s: tuple[int, int]) -> None:
    """Viertelbogen über ``BOGEN_FELDER`` Felder bis ``ende``; Gras außen, Bordstein am Bogen."""
    spanne = BOGEN_FELDER * K
    anfang = (ende[0] - a[0] * (BOGEN_FELDER - 1), ende[1] - a[1] * (BOGEN_FELDER - 1))
    for p in range(spanne):
        anteil = (p + 0.5) / spanne
        breite = round(K * max(0.0, 1 - anteil * anteil) ** 0.5)
        for q in range(K):
            ort = _pixel(anfang, a, s, p, q)
            if q >= breite:  # Gras aus dem Grasfeld hinter dem Ende, gleiche Lage in der Kachel
                felder = BOGEN_FELDER - p // K
                px[ort] = px[ort[0] + a[0] * K * felder, ort[1] + a[1] * K * felder]
            elif breite - q <= len(BORDSTEIN):
                px[ort] = BORDSTEIN[breite - q - 1]


def ausblenden(px, gezeichnet: dict, x: int, y: int, d: tuple[int, int]) -> None:
    """Asphalt (x, y) grenzt in Richtung ``d`` an die Landstraße: die letzten Felder verblassen."""
    spanne = AUSBLEND_FELDER * K
    quelle = (x + d[0], y + d[1])
    for t in range(spanne):
        hinten = (x - d[0] * (t // K), y - d[1] * (t // K))
        if _art(gezeichnet, *hinten) not in STADTSTRASSE:
            return
        zurueck, quer = (-d[0], -d[1]), (abs(d[1]), abs(d[0]))
        for laengs in range(K):
            ort = _pixel(hinten, zurueck, quer, t % K, laengs)
            fern = _pixel(quelle, zurueck, quer, t % K, laengs)
            streu = (_zufall(ort[0] // 2, ort[1]) / VOLL - 0.5) * 2 * STREUUNG
            anteil = min(1.0, max(0.0, 1 - t / spanne + streu))
            alt, neu = px[ort], px[fern]
            px[ort] = (*(round(a + (b - a) * anteil) for a, b in zip(alt[:3], neu[:3], strict=True)), alt[3])


def stadtenden(bild, gezeichnet: dict) -> int:
    """Gehwegenden und Übergang Stadtstraße → Landstraße; gibt die Zahl der Stellen zurück.

    Beispiel: Flussweg (x ≈ 100 bis 113): Der Gehweg läuft vor dem Gras in einem Bogen aus, der
    Asphalt wird zur Landstraße hin heller. Sonderfall: Karten ohne solche Stellen bleiben gleich.
    """
    px, zahl = bild.load(), 0
    for (x, y), (art, _) in sorted(gezeichnet.items()):
        if (ende := gehwegende(gezeichnet, x, y)) is not None:
            _bogen(px, (x, y), *ende)
            zahl += 1
        if art in STADTSTRASSE:
            for d in RICHTUNGEN:
                if _art(gezeichnet, x + d[0], y + d[1]) == LANDSTRASSE:
                    ausblenden(px, gezeichnet, x, y, d)
                    zahl += 1
    return zahl
