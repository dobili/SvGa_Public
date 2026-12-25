"""Dauertests Ort nach dem Zeitsprung (Befund des Autors 25.12.2026: Neujahr zu Hause, danach Ironwood).

Prüft pipeline/abenteuer/zeitsprungort.py: Es geht dort weiter, wo die Erzählung endet.
"""

from pipeline.abenteuer.inkfluss import lies
from pipeline.abenteuer.zeitsprungort import befunde, erzaehlter_ort, pruefe, veraltete

BRUECKE = "ironwood.aussen"


def arten(*zeilen: str) -> list[str]:
    """Die Prüfungen, die ein Knoten mit diesen Zeilen auf der Brücke in Ironwood auslöst."""
    fluss = lies("\n".join(["=== folge ===", *zeilen, "-> END"]))
    return [b.art for b in pruefe(fluss, fluss.namen[("folge",)], "probe", BRUECKE)]


def test_null_befunde():
    assert [f"{b.schluessel} {b.text}" for b in befunde()] == []


def test_keine_veralteten_ausnahmen():
    assert veraltete() == []


def test_meldet_den_stand_des_autors():
    """Beta 0.4.28, ironwood-aussen.weihnachten_folge: Kein Satz sagte, wo der Held danach ist."""
    silvester = "An Silvester steigt das Feuerwerk auf. #sprecher:erzaehler #uhr:nacht+5"
    packen = (
        "Du packst den Rucksack für Silicon Bay. Mama bringt dich zum Bus. #sprecher:erzaehler #uhr:morgen+3"
    )
    halt = '~ reise("ironwood.aussen", "bushaltestelle")'
    assert arten(silvester, packen, halt) == ["ohne_ort"]
    heim = "Nach Neujahr fahrt ihr wieder nach Hause. #sprecher:erzaehler #uhr:morgen+3"
    assert arten(silvester, heim, halt) == ["ort"]
    assert arten(silvester, heim, '~ reise("mapleFalls.wohnzimmer", "start")') == []


def test_nur_nach_einem_zeitsprung():
    assert arten("Du denkst an zu Hause. #sprecher:erzaehler") == []


def test_letzter_ort_im_satz_zaehlt():
    assert erzaehlter_ort("Neun Tage nach Ironwood fahrt ihr nach Hause.") == "mapleFalls"
    assert erzaehlter_ort("Du packst den Rucksack für Silicon Bay.") is None
