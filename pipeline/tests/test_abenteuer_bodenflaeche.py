"""Tests der Prüfung Bodenfläche (bodenflaeche.py): Kein Boden zeigt das Kachelraster.

Warum: Kartenblick M01 (24.11.2026), Arbeitspaket AP1. Die Messung läuft ohne privates Paket an
nachgebauten Bildern; der Dauertest über alle Szenen braucht das Paket (``SVGA_PRIVAT``).
"""

import os
from pathlib import Path

import pytest

pytest.importorskip("PIL.Image")

from PIL import Image  # noqa: E402

from pipeline.abenteuer import bodenflaeche as B  # noqa: E402
from pipeline.abenteuer.bodenvariation import variiere  # noqa: E402
from pipeline.abenteuer.kartenbau import INHALTE, K, lade  # noqa: E402

ERDE, GRAS = (170, 143, 90, 255), (71, 151, 87, 255)
BREIT, HOCH = 10, 6
MATERIALIEN = {
    "bodenvariation_standard": True,
    "boeden": {"erde": {"bogen": "x", "feld": [0, 0], "variation": {"koernung": 4, "wolken": 0.03}}},
}


def _platz() -> tuple[Image.Image, dict]:
    """Ein Erdplatz von 10 × 6 Feldern, rechts daneben ein Streifen Wasser."""
    bild = Image.new("RGBA", ((BREIT + 1) * K, HOCH * K), ERDE)
    gezeichnet = {(x, y): ("erde", [0, 0]) for x in range(BREIT) for y in range(HOCH)}
    gezeichnet.update({(BREIT, y): ("wasser_stein", [1, 1]) for y in range(HOCH)})
    return bild, gezeichnet


def test_glatte_flaeche_ist_befund_wasser_nicht():
    bild, gezeichnet = _platz()
    assert B.gleiche_flaechen(bild, gezeichnet) == [("erde", BREIT * HOCH, (0, 0))]
    assert B.ausgenommen("wasser") and B.ausgenommen("wasser_stein") and not B.ausgenommen("erde")


def test_kleine_flaeche_und_getrennte_flaechen_sind_keine_befunde():
    bild, gezeichnet = _platz()
    for y in range(HOCH):  # eine Spalte anderer Zeichnung teilt den Platz in 4 × 6 und 5 × 6
        bild.putpixel((4 * K + 3, y * K + 3), GRAS)
    assert B.gleiche_flaechen(bild, gezeichnet) == [("erde", 5 * HOCH, (5, 0))]
    assert B.gleiche_flaechen(bild, gezeichnet, mehr_als=5 * HOCH) == []


def test_einzelfleck_auf_dem_erdweg_ist_befund_boden_glatt_behebt_ihn():
    weg = {(x, y): ("erde", [0, 0] if y == 1 and x in (3, 4) else [5, 5]) for x in range(8) for y in range(3)}
    boeden = MATERIALIEN["boeden"]
    assert B.einzelflecken({"karte": "a.b"}, weg, boeden) == [("erde", 2, (3, 1))]
    assert B.einzelflecken({"karte": "a.b", "boden_glatt": [[3, 1, 2, 1]]}, weg, boeden) == []
    platz = {(x, y): ("erde", [0, 0]) for x in range(BREIT) for y in range(HOCH)}
    assert B.einzelflecken({"karte": "a.b"}, platz, boeden) == []


def test_variation_behebt_die_glatte_flaeche():
    bild, gezeichnet = _platz()
    neu = variiere(
        {"karte": "a.b"}, bild, gezeichnet, MATERIALIEN, lambda _art, _feld: bild.crop((0, 0, K, K))
    )
    assert B.gleiche_flaechen(neu, gezeichnet) == []


def test_jeder_boden_ausser_wasser_hat_eine_variation():
    # Ohne Variation bliebe der Boden auf großen Flächen pixelgleich (Befund im Dauertest).
    materialien = lade(INHALTE / "materialien.json")
    assert materialien["bodenvariation_standard"] is True
    ohne = [
        name
        for name, art in materialien["boeden"].items()
        if not B.ausgenommen(name) and not art.get("variation")
    ]
    assert ohne == []


def _nadelplatz(fuge: bool) -> tuple[Image.Image, dict, dict]:
    """Ein Nadelboden 10 × 6 aus verrauschten, verschiedenen Feldern, mit oder ohne dunkle Randspalte."""
    import random

    zufall = random.Random(7)
    bild = Image.new("RGBA", (BREIT * K, HOCH * K))
    bild.putdata([(110 + zufall.randint(-12, 12), 62, 50, 255) for _ in range(BREIT * K * HOCH * K)])
    if fuge:
        for x in range(BREIT):
            for y in range(HOCH * K):
                bild.putpixel((x * K + K - 1, y), (76, 49, 53, 255))
    gezeichnet = {(x, y): ("nadelstreu", [0, 0]) for x in range(BREIT) for y in range(HOCH)}
    return bild, gezeichnet, {"nadelstreu": {"feld": [0, 0], "variation": {"koernung": 1.5}}}


def test_fugen_an_den_kachelgrenzen_sind_befund():
    # Sichtprüfung 30.11.2026: Die Nadelstreu hatte eine dunkle Randspalte; jedes Feld war anders,
    # deshalb fand die Prüfung auf gleiche Felder das Fugengitter nicht.
    bild, gezeichnet, boeden = _nadelplatz(fuge=True)
    assert B.gleiche_flaechen(bild, gezeichnet) == []
    funde = B.fugenbefunde(bild, gezeichnet, boeden)
    assert [(f[0], f[3]) for f in funde] == [("nadelstreu", (0, 0))]
    assert B.fugenbefunde(*_nadelplatz(fuge=False)) == []


def test_pflaster_darf_fugen_haben():
    bild, gezeichnet, _ = _nadelplatz(fuge=True)
    gezeichnet = {ort: ("pflaster", feld) for ort, (_, feld) in gezeichnet.items()}
    assert B.fugenbefunde(bild, gezeichnet, {"pflaster": {"feld": [0, 0]}}) == []


def test_angleichen_nimmt_die_randfuge():
    from pipeline.abenteuer.kachelnaht import angeglichen, gedreht, mittelfarbe

    bild, gezeichnet, boeden = _nadelplatz(fuge=True)
    kachel = bild.crop((0, 0, K, K))
    ziel = mittelfarbe([kachel])
    for x in range(BREIT):
        for y in range(HOCH):
            teil = gedreht(angeglichen(bild.crop((x * K, y * K, (x + 1) * K, (y + 1) * K)), ziel), x + y)
            bild.paste(teil, (x * K, y * K))
    assert B.fugenbefunde(bild, gezeichnet, boeden) == []


def test_befundtext():
    befund = B.Befund("jahrmarkt-festplatz", "jahrmarkt.festplatz", "erde", (9, 9), "1400 gleiche Felder")
    assert befund.text() == "jahrmarkt-festplatz: erde bei 9,9: 1400 gleiche Felder"


@pytest.mark.skipif(not os.environ.get(B.UMGEBUNG), reason="privates Paket nicht da (SVGA_PRIVAT)")
def test_kein_boden_zeigt_das_kachelraster():
    # Dauertest: „0 Befunde“ in allen Szenen und Varianten (Ausnahmen mit Grund im Werkzeug).
    je_szene = B.alle_befunde(Path(os.environ[B.UMGEBUNG]))
    assert [b.text() for befunde in je_szene.values() for b in befunde] == []
