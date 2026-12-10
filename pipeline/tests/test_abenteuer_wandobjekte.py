"""Tests für wandobjekte.py und die Lippe in kronenhoehe.py (Befunde des Autors 9.12.2026, Nr. 2, 11, 12).

Warum: Eine Tür stand mitten im Raum, eine Garderobe hing in der Luft, eine Duschkabine ragte in die
Mauerkrone. Die Proben stellen die Fälle aus den Fotos nach; der Dauertest hält alle Karten bei 0.
"""

from pipeline.abenteuer import kronenhoehe, wandobjekte
from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.moebelliste import lade_moebel

# Kleiner Raum: Krone (Reihe 0), Wandfläche (Reihen 1 und 2), Boden, Südwand mit Türlücke in Spalte 3.
RASTER = ["#######", "#######", "#######", "#.....#", "#.....#", "###.###"]


def _befunde(*objekte: dict) -> list:
    szene = {"art": "innen", "raster": RASTER, "objekte": list(objekte)}
    return wandobjekte.pruefe_szene("probe", szene, lade_moebel(), lade_rahmen())


def test_innentuer_eine_kachel_zu_tief_steht_im_raum():
    """Foto 01_tuer_b: Oberkante an der Wand, Unterkante eine Kachel auf dem Boden."""
    assert len(_befunde({"moebel": "mf12InnentuerHolz", "feld": [2, 1]})) == 1
    assert _befunde({"moebel": "mf12InnentuerHolz", "feld": [2, 0]}) == []


def test_garderobe_mitten_im_raum_haengt_in_der_luft():
    """Foto 03_garderobe: Haken mit Jacke auf dem Boden statt an der Wand."""
    assert len(_befunde({"moebel": "iw9GarderobeHelm", "feld": [1, 3]})) == 1
    assert _befunde({"moebel": "iw9GarderobeHelm", "feld": [1, 1], "an_wand": True}) == []


def test_garderobe_eine_kachel_zu_tief_haengt_ueber_dem_boden():
    """Funde von S2: Garderobe der Feuerwache mit der Oberkante in der Wand, unten eine Kachel tiefer."""
    zu_tief = {"moebel": "iw9GarderobeHelm", "feld": [1, 2], "an_wand": True}
    assert len(_befunde(zu_tief)) == 1


def test_suedtuer_in_der_wandluecke_ist_richtig():
    assert _befunde({"moebel": "rv5TuerSuedHolz", "feld": [3, 5], "an_wand": True}) == []


def test_lippe_der_oberen_wandflaeche_zaehlt_zur_krone():
    """Die Dusche in der Umkleide deckte genau die 6 px Lippe unter der Kronenkachel."""
    stuecke = kronenhoehe.kronenflaechen(RASTER, mit_lippe=True)
    lippen = [r for r, mindest in stuecke if mindest == kronenhoehe.LIPPE_MIN]
    assert (16, 16, 32, 16 + kronenhoehe.LIPPE) in lippen
    ohne = kronenhoehe.kronenflaechen(RASTER, mit_lippe=False)
    assert all(mindest == kronenhoehe.MIN_PIXEL for _, mindest in ohne)


def test_alle_karten_ohne_befund():
    befunde = wandobjekte.pruefe()
    assert befunde == [], [b.text() for b in befunde[:10]]
