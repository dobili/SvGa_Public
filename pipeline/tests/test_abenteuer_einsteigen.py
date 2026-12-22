"""Dauertests Einsteigen (Foto des Autors 22.12.2026: „Ihr steigt ein“ über leerer Haltestelle).

Prüft pipeline/abenteuer/einsteigen.py: Fahrzeug im Bild und Personenliste passend zum Text.
"""

from pipeline.abenteuer.einsteigen import befunde, fehlende, pruefe, veraltete

ALT = "Ihr steigt ein. Mr. Kettering schließt die Tür hinter euch."


def test_null_befunde():
    assert befunde() == []


def test_keine_veralteten_ausnahmen():
    assert veraltete() == []


def test_meldet_die_zeile_des_autors():
    """Stand beta ef220b82b, cedar-creek-aussen.ink:325: Nur {held} und der Fahrer standen in der Liste."""
    zeilen = [
        "=== ende_akt1_bus ===",
        "Hinter euch hupt der Bus. #fahrzeug:bus>ankunft",
        f"{ALT} #sprecher:erzaehler #fahrzeug:bus>abfahrt:held,kettering",
    ]
    assert [b.art for b in pruefe("probe", zeilen, set())] == ["fehlt_in_liste begleitung"]


def test_wer_einsteigt():
    assert fehlende("Juno und du steigt ein, Mama winkt.", ["held"]) == ["juno"]
    assert (
        fehlende("Mama setzt sich ans Steuer, Juno nach hinten, du daneben.", ["held", "mutter", "juno"])
        == []
    )
    assert fehlende("Du steigst ein.", ["held"]) == []


def test_fahrzeug_muss_da_sein():
    knoten = "=== k ==="
    assert [b.art for b in pruefe("p", [knoten, "Du steigst ein. #fahrzeug:bus>abfahrt:held"], set())] == [
        "steht_nicht"
    ]
    assert pruefe("p", [knoten, "Du steigst ein. #fahrzeug:bus>abfahrt:held"], {"bus"}) == []
    assert [b.art for b in pruefe("p", [knoten, "Du steigst aus. #uhr:tag"], set())] == ["kein_fahrzeug"]
    assert pruefe("p", [knoten, "Du steigst aus. #szenenbild:zug"], set()) == []
