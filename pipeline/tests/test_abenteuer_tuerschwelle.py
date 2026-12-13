"""Tests: Türschwelle (Befund des Autors 6.12.2026, pipeline/abenteuer/tuerschwelle.py).

Vor einer Haustür stehen die Füße des Helden höchstens auf der Unterkante der Tür, nicht im Haus.
"""

from pipeline.abenteuer.konturkollision import feine_maske
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.objektform import geformt
from pipeline.abenteuer.tuerschwelle import pruefe, pruefe_wasser, reichweite


def test_alle_tueren_ohne_befund():
    # Dauertest: „0 Befunde“; Ausnahmen nur mit Grund in tuerschwelle.AUSNAHMEN.
    assert pruefe() == []


def test_keine_haustuer_oeffnet_ins_wasser():
    # Dauertest (Hütte am Bach in Cedar Creek, 6.12.2026): nur Bootsschuppen (zum_wasser) dürfen.
    assert pruefe_wasser() == []


def test_angefangene_kachel_zaehlt_in_der_feinen_maske():
    # Schuppen 48 × 72: Raster in angefangenen Kacheln (5 Kacheln, 20 Zellreihen); Reihe 17 sperrt.
    maske = feine_maske({(0, 17)}, 48, 72)
    assert len(maske) == 20 and maske[17].startswith("#")


def test_schuppen_sperrt_bis_zur_tuer():
    # cc27SchuppenBraun: Tür 16..32, Unterkante 72 = Unterkante des Bildes. Seit der Kollisionsprüfung
    # vom 13.12.2026 (Foto 1 des Autors) schneidet der Zugang die Fassade nicht mehr auf: gesperrt bis
    # 72, die Füße enden mit dem Fußkörper (4 px) bei 76, ganz unter der Fassade.
    angabe = geformt(lade_moebel()["cc27SchuppenBraun"], {"moebel": "cc27SchuppenBraun", "feld": [0, 0]})
    zellen = {(x, y) for y, z in enumerate(angabe["maske_fein"]) for x, c in enumerate(z) if c == "#"}
    assert reichweite(zellen, (16, 40, 32, 72)) == 76


def test_reichweite_ohne_sperre_unter_der_tuer():
    assert reichweite(set(), (0, 0, 16, 32)) is None
