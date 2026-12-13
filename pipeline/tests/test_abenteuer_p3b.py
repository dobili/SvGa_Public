"""Dauertests der Spieltest-Prüfungen auf den Daten (Paket P3: B5, B6, X3, X4, G12).

Regel: MENSCHLICHES_AUGE B5, B6, X3, X4, G12. Jede Prüfung hat eine Obergrenze offener Funde, die nur
sinken darf: Wer einen Fund behebt, senkt die Zahl hier; wer einen neuen erzeugt, muss ihn beheben
oder mit Grund in die Liste ``*_geprueft.py`` eintragen.
"""

import pytest

from pipeline.abenteuer import anfassbares, anrede, gegenstandswechsel, tierort, tueren
from pipeline.abenteuer.spieltest_daten import Fund, lade_ink, lade_welt

# Stand 7.12.2026. Nur senken. 12.12.2026: Anfassbares 0 (ansehdinge.py, ansehen-dinge.ink), Wechsel 3
# (Riverton Programmheft und Plakat, Vitrine im Antiquariat: Akt 3/4, an S2 gemeldet).
OBERGRENZE_TUEREN = 0
OBERGRENZE_ANFASSBARES = 0
OBERGRENZE_WECHSEL = 2
OBERGRENZE_TIERE = 0
OBERGRENZE_ANREDE = 0


@pytest.fixture(scope="module")
def welt():
    return lade_welt()


def offen(funde: list[Fund], geprueft: dict[str, str]) -> list[Fund]:
    return [f for f in funde if f.stelle not in geprueft]


def test_tueren_haben_ein_ziel(welt):
    n = len(offen(tueren.pruefe(welt), tueren.GEPRUEFT))
    assert n <= OBERGRENZE_TUEREN, f"{n} Türen ohne Ziel, erlaubt {OBERGRENZE_TUEREN}"


def test_anfassbares_hat_einen_ausloeser(welt):
    n = len(offen(anfassbares.pruefe(welt), anfassbares.GEPRUEFT))
    assert n <= OBERGRENZE_ANFASSBARES, f"{n} Möbel ohne Auslöser, erlaubt {OBERGRENZE_ANFASSBARES}"


def test_gegenstandswechsel_wird_erzaehlt(welt):
    n = len(offen(gegenstandswechsel.pruefe(welt, lade_ink()), gegenstandswechsel.GEPRUEFT))
    assert n <= OBERGRENZE_WECHSEL, f"{n} Wechsel ohne Text, erlaubt {OBERGRENZE_WECHSEL}"


def test_tiere_am_richtigen_ort(welt):
    n = len(offen(tierort.pruefe(welt), tierort.GEPRUEFT))
    assert n <= OBERGRENZE_TIERE, f"{n} Tiere am falschen Ort, erlaubt {OBERGRENZE_TIERE}"


def test_anrede_bleibt_gleich():
    ink = lade_ink()
    funde = anrede.pruefe_anrede(ink) + anrede.pruefe_namen(ink)
    n = len(offen(funde, anrede.GEPRUEFT))
    assert n <= OBERGRENZE_ANREDE, f"{n} Wechsel der Anrede oder Namensform, erlaubt {OBERGRENZE_ANREDE}"


def test_anrede_erkennt_du_und_sie():
    assert anrede.DU.search("Hast du Zeit?") and not anrede.DU.search("Hast Zeit?")
    assert anrede.SIE.search("Haben Sie Zeit?") and anrede.SIE.search("Das gehört Ihnen.")
    assert not anrede.SIE.search("Sie hat Zeit.")


def test_tierort_erkennt_wasser_und_gegend():
    szene = {"raster": ["..~~", "..~~"], "bruecken": []}
    assert tierort.ist_wasser(szene, 2, 0) and not tierort.ist_wasser(szene, 0, 0)
    assert tierort.gegend("desertSprings.aussen") == "trocken"


def test_wechsel_findet_variablen_und_stichworte():
    assert gegenstandswechsel.variablen("teamAngekommen und nadelCedarCreek == 0") == [
        "teamAngekommen",
        "nadelCedarCreek",
    ]
    assert gegenstandswechsel.stichwort("mf3BrettKlein") == "brett"
