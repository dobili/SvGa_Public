"""Tests zu natürlichen Felswänden (Befund des Autors 2.12.2026, Zedernpfad).

Warum: Lange Felswände liefen gerade über die Karte, nur um eine Reihe versetzt, und die Wand selbst
war eine einzige glatte Kachel. Geprüft werden: die Messung „gerade Felswand“ (``felsgerade``) als
Dauertest, das Umlegen (``felsumlegen``), die Bahn der Zeichnung (``felsbahn``), das Felsbild
(``felstextur``) und dass Buchten einer schrägen Wand keine Treppen bekommen (``klippe``).
"""

import json

import pytest

from pipeline.abenteuer import felsgerade
from pipeline.abenteuer.felslage import Lage
from pipeline.abenteuer.felsumlegen import verlauf
from pipeline.abenteuer.felsumlegen_regeln import erlaubte_schuebe, verschiebe_spalte
from pipeline.abenteuer.kartenbau import INHALTE, K
from pipeline.abenteuer.klippe import treppenfeld
from pipeline.abenteuer.klippenrolle import Stapel


def test_felswaende_laufen_nicht_lange_gerade():
    """Dauertest: keine Felswand länger als ``ZIEL`` Felder gerade (Ausnahmen mit Grund)."""
    assert felsgerade.befunde() == []


def test_obergrenzen_sinken_nur():
    """Wer eine Szene natürlicher legt, senkt ihre Grenze (oder streicht sie)."""
    assert felsgerade.zu_hohe_grenzen() == []
    assert all(grenze > felsgerade.ZIEL for grenze in felsgerade.OBERGRENZEN.values())


def test_laengste_gerade_misst_den_spielraum_des_fusses():
    band = tuple(Stapel(x, 0, fuss) for x, fuss in enumerate([12, 12, 11, 12, 11, 11, 15, 16]))
    assert felsgerade.laengste_gerade(band) == (6, 0)
    schraeg = tuple(Stapel(x, 0, 10 + x) for x in range(20))
    assert felsgerade.laengste_gerade(schraeg)[0] == 2


def test_gerade_wand_ist_ein_befund_deich_nicht():
    lang = ["." * 30, "#" * 30, "#" * 30, "#" * 30, "." * 30]
    assert felsgerade.messung({"kante": "klippe", "raster": lang})[0] == 30
    assert felsgerade.messung({"kante": "klippe", "fels": "boeschung", "raster": lang})[0] == 0


def _lage(raster: list[str], **szene) -> Lage:
    return Lage.aus_szene({"raster": raster, **szene})


def test_umlegen_haelt_wege_figuren_und_gang_frei():
    raster = ["#" * 12, *["." * 12] * 5, *["#" * 12] * 3, *["." * 12] * 5, "e" * 12, "#" * 12]
    lage = _lage(raster, figuren=[{"name": "a", "feld": [6, 3]}])
    stapel = Stapel(6, 6, 8)
    erlaubt = erlaubte_schuebe(lage, stapel, 4)
    # Nach unten, bis drei freie Felder vor dem Rand bleiben; nach oben nicht an die Figur (Umkreis 1).
    assert max(erlaubt) == 3 and min(erlaubt) == -1
    verschiebe_spalte(lage, stapel, 2)
    assert "".join(lage.zeilen[y][6] for y in range(16)) == "#.......###...e#"


def test_verlauf_kehrt_an_die_enden_zurueck_und_bleibt_nicht_gerade():
    spalten_ = list(range(40))
    fuesse = {x: 10 for x in spalten_}
    erlaubt = {x: set(range(-4, 5)) if 0 < x < 39 else {0} for x in spalten_}
    schuebe = verlauf(spalten_, fuesse, erlaubt, "probe")
    assert schuebe[0] == schuebe[39] == 0
    assert max(abs(schuebe[x + 1] - schuebe[x]) for x in range(39)) <= 2
    band = tuple(Stapel(x, 0, 10 + schuebe[x]) for x in spalten_)
    assert felsgerade.laengste_gerade(band)[0] <= 12


def test_bahn_glaettet_kleine_spruenge_und_haelt_ecken():
    pytest.importorskip("PIL")  # felsbahn zeichnet mit Pillow und numpy
    pytest.importorskip("numpy")
    from pipeline.abenteuer.felsbahn import abschnitte, spalten

    band = (Stapel(0, 10, 12), Stapel(1, 10, 12), Stapel(2, 11, 13), Stapel(3, 11, 13), Stapel(4, 15, 17))
    teile = abschnitte(band)
    assert [len(t) for t in teile] == [4, 1]  # drei Reihen sind eine Ecke
    liste = spalten(teile[0], "probe")
    assert liste[0].schub_oben == 0 and liste[-1].schub_oben == 0  # Enden kachelgenau
    oben = [s.oben + s.schub_oben for s in liste]
    sprung = max(abs(b - a) for a, b in zip(oben, oben[1:], strict=False))
    assert sprung <= 3 and oben[2 * K - 1] - oben[0] > 0  # die Stufe ist eine Rampe


def test_felsbild_bleibt_in_der_palette():
    pytest.importorskip("PIL")
    from PIL import Image

    from pipeline.abenteuer.felstextur import BREITE, HOEHE, MOOS, felsbild

    kachel = Image.new("RGBA", (K, K), (150, 90, 60, 255))
    for x in range(K):
        kachel.putpixel((x, x), (110, 60, 50, 255))
    bild = felsbild("grau", "probe", kachel, (40, 40, 60, 255))
    farben = {p for p in bild.get_flattened_data()}
    assert bild.size == (BREITE, HOEHE) and len(farben) >= 3
    erlaubt = {(150, 90, 60, 255), (110, 60, 50, 255), *MOOS}
    assert all(f in erlaubt or f[0] < 110 for f in farben)  # Kachelfarben, Moos, dunkle Klüfte


def test_bucht_einer_schraegen_wand_ist_keine_treppe():
    """Regel: Befund des Autors 2.12.2026 – unter einer Nase der Wand steht keine Treppe."""
    raster = [
        "..........",
        "....##....",
        "...####...",
        "..##..##..",
        "###....###",
        "##......##",
        "..........",
    ]
    assert treppenfeld(raster, 4, 4) is None and treppenfeld(raster, 5, 5) is None
    rampe = ["......", "##..##", "##..##", "##..##", "......"]
    assert treppenfeld(rampe, 2, 2) is not None


def test_umgelegte_szenen_bleiben_lesbar():
    """Jede Szene mit gewachsenem Fels hat ein gleich breites Raster (der Textersatz hielt die Zeilen)."""
    for pfad in (INHALTE / "szenen").glob("*.json"):
        szene = json.loads(pfad.read_text("utf-8"))
        if szene.get("kante") == "klippe":
            assert len({len(z) for z in szene["raster"]}) == 1, pfad.stem
