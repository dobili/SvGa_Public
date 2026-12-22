"""Tests für die Zugstrecke (pipeline/abenteuer/zugstrecke.py, Befund des Autors 22.12.2026)."""

from pipeline.abenteuer.zugstrecke import befunde, lade_gleiskarten, lade_reisen, zugreisen

GLEISE = {"riverton.aussen": "Riverton", "cedarCreek.aussen": "Cedar Creek"}
ABENDZUG = """=== heimfahrt ===
* [Mit dem Abendzug nach Hause fahren]
    Der Zug ruckelt durch die Dunkelheit. #sprecher:erzaehler #szenenbild:nachtzug
    ~ reise("mapleFalls.wohnzimmer", "haustuer")
    -> END
"""
JUNO = """=== juno_fahrrad ===
* [Mit Juno nach Riverton fahren]
    Im Zug lehnt Junos grünes Rad an der Tür. #sprecher:erzaehler #szenenbild:zugFahrrad
    Juno zählt die Stationen bis Riverton. #sprecher:erzaehler
    ~ reise("riverton.aussen", "bahnhof")
    -> END
"""


def test_dauertest_null_befunde():
    gleise, reisen = lade_gleiskarten(), lade_reisen()
    assert "cedarCreek.aussen" in gleise and "mapleFalls.park" not in gleise
    assert len(reisen) >= 7
    assert [b for r in reisen for b in befunde(r, gleise)] == []


def test_abendzug_bis_ins_wohnzimmer_ist_ein_befund():
    (reise,) = zugreisen("riverton-wohnwagen", ABENDZUG, "riverton.wohnwagen")
    assert [b.split(":")[0] for b in befunde(reise, GLEISE)] == ["ende"]


def test_mit_dem_bus_fuers_letzte_stueck_ist_es_in_ordnung():
    text = ABENDZUG.replace("    ~ reise", "    In Cedar Creek wartet der Bus.\n    ~ reise")
    (reise,) = zugreisen("riverton-wohnwagen", text, "riverton.wohnwagen")
    assert befunde(reise, GLEISE) == []


def test_abfahrt_ohne_gleis_ist_ein_befund_bis_der_bahnhof_genannt_ist():
    (reise,) = zugreisen("maple-falls-aussen", JUNO, "mapleFalls.aussen")
    assert [b.split(":")[0] for b in befunde(reise, GLEISE)] == ["anfang"]
    (reise,) = zugreisen(
        "maple-falls-aussen",
        JUNO.replace("Im Zug", "In Cedar Creek steht der Zug. Im Zug"),
        "mapleFalls.aussen",
    )
    assert befunde(reise, GLEISE) == []


def test_ein_schachzug_ist_keine_zugfahrt():
    text = '=== a ===\nZug zwölf. Da hat es angefangen.\n~ reise("mapleFalls.park", "start")\n'
    assert zugreisen("a", text, "a.b") == []
