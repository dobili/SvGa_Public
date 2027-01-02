"""Dauertest: Waren am Marktstand liegen unter der Markise (markise.py, 2.1.2027)."""

import pytest

from pipeline.abenteuer.markise import pruefe, pruefe_szene
from pipeline.abenteuer.moebelliste import lade_moebel


def _szene(versatz_y: int, versatz_x: int = 0, ware: str = "iw8KorbKohl") -> dict:
    stand = {"moebel": "wg4Marktstand", "feld": [2, 2], "massstab": 0.8, "id": "stand"}
    korb = {"moebel": ware, "auf": "stand", "versatz": [versatz_x, versatz_y], "massstab": 0.7}
    return {"art": "aussen", "raster": ["." * 12] * 12, "objekte": [stand, korb]}


def _arten(szene: dict, katalog: dict) -> list[str]:
    return [b.split(": ")[1] for b in pruefe_szene("probe", szene, katalog)]


def test_kohl_unter_der_markise_ist_in_ordnung():
    assert _arten(_szene(12), lade_moebel()) == []


def test_kiste_auf_dem_pfosten_ist_ein_befund():
    """„An den Seiten auf der Kante des Tresens“ (Autor, 2.1.2027)."""
    assert _arten(_szene(12, versatz_x=-6), lade_moebel()) == ["kante"]


def test_ohne_teilbereich_ist_der_stand_ein_befund():
    """So stand der Markt in Ironwood, als der Autor ihn fotografierte."""
    katalog = lade_moebel()
    stand = {k: v for k, v in katalog["wg4Marktstand"].items() if k != "teilbereiche"}
    assert _arten(_szene(10), {**katalog, "wg4Marktstand": stand}) == ["ohne_markise"]


@pytest.mark.parametrize(("versatz", "art"), [(4, "versteckt"), (-8, "davor")])
def test_zu_hoch_gelegte_ware_ist_ein_befund(versatz, art):
    assert _arten(_szene(versatz), lade_moebel())[-1:] == [art]


def test_alle_staende_in_allen_fassungen():
    assert pruefe() == []
