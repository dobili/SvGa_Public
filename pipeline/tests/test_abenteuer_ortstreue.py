"""Dauertest der Ortstreue (pipeline/abenteuer/ortstreue.py): Dialoge passen zum Platz des Tagesablaufs.

Warum: Befund des Autors (28.11.2026). Mr. Dunmore saß abends auf einer Bank und erzählte von der
Drechselbank; die Zwillinge sollten bei der Ankunft auf der Bibliothekstreppe sitzen und saßen am
Fluss. Jeder Fund ist behoben oder steht mit Grund in ``ortstreue_geprueft.GEPRUEFT``.
"""

from pipeline.abenteuer.inkfluss import lies
from pipeline.abenteuer.ortstreue import DATEN, Dialoge, _gespraech, funde, lade_welt, ortsfunde
from pipeline.abenteuer.ortstreue_geprueft import GEPRUEFT
from pipeline.abenteuer.ortstreue_ink import entscheide, fassung, gesagte_zeilen


def test_keine_offenen_funde():
    """Jeder Fund ist behoben (Fassung, fest_wenn) oder mit Grund eingetragen."""
    offen = [f"{f.schluessel} (Zeile {f.zeile}) {f.text} | {f.lage}" for f in funde() if f.geprueft() is None]
    assert offen == [], "Fassung je Platz schreiben oder mit Grund eintragen:\n" + "\n".join(offen)


def test_eintraege_gibt_es_noch():
    """Jeder Eintrag trifft noch einen Fund (sonst ist er erledigt und gehört gelöscht)."""
    schluessel = {f.schluessel for f in funde()}
    assert [s for s in GEPRUEFT if s not in schluessel] == []


def test_dunmore_auf_der_bank():
    """Der Befund des Autors: Auf der Bank sagt Dunmore die Bankfassung, nicht die Drechselbank."""
    welt, dialoge = lade_welt(), Dialoge(DATEN)
    block = next(b for b in welt.ablauf["dunmore"]["bloecke"] if b.get("karte") == "cedarCreek.aussen")
    _, _, _, fluss, start, platz = _gespraech(welt, dialoge, "dunmore", block)
    assert platz is False
    werte = {"amplatz": platz, "ablauf": "freizeit", "tageszeit": "abend"}
    gesagt = " ".join(fassung(fluss.zeilen[i].text, werte) for i in gesagte_zeilen(fluss, start, werte))
    assert "draußen auf einer Bank" in gesagt and "Späne auf dem Boden" not in gesagt
    arbeit = next(b for b in welt.ablauf["dunmore"]["bloecke"] if b["art"] == "arbeit")
    assert _gespraech(welt, dialoge, "dunmore", arbeit)[5] is True


def test_zwillinge_sind_kinder_und_warten_bis_zu_ihrem_streit():
    """Kinder (21 bis 7 Uhr zu Hause) und fest_wenn, bis man sie getroffen hat (23.12.2026)."""
    ablauf = lade_welt().ablauf
    for person in ("zwillinge", "jonah"):
        assert ablauf[person]["kind"] is True
        assert ablauf[person]["fest_wenn"] == (
            "nicht ankunftCedarCreekGesehen oder (zwillingeStreitOffen und nicht teamAngekommen)"
        )


def test_bedingungen_mit_drei_werten():
    """Bekanntes entscheidet, Unbekanntes bleibt offen."""
    assert entscheide("not amplatz", {"amplatz": False}) is True
    assert entscheide("not amplatz and nadel > 0", {"amplatz": True}) is False
    assert entscheide("not amplatz and nadel > 0", {"amplatz": False}) is None
    assert entscheide('ablauf == "nacht" || x', {"ablauf": "nacht"}) is True
    assert fassung("Hallo {amplatz: hier|dort} {held}.", {"amplatz": False}) == "Hallo dort {held}."


def test_fluss_mit_umleitung_block_und_switch():
    """Umleitung am Knotenanfang, Block mit else und Switch nach hierKarte."""
    quelle = """=== a ===
{not amplatz: -> b}
{amplatz:
    Wahr. #sprecher:erzaehler
- else:
    Falsch. #sprecher:erzaehler
}
{
- hierKarte == "k1":
    Eins. #sprecher:erzaehler
- else:
    Zwei. #sprecher:erzaehler
}
-> END
=== b ===
Unterwegs. #sprecher:erzaehler
-> END
"""
    fluss = lies(quelle)

    def texte(werte):
        return [fluss.zeilen[i].text.strip() for i in gesagte_zeilen(fluss, 0, werte)]

    am_platz = texte({"amplatz": True, "hierKarte": "k1"})
    assert "Wahr. #sprecher:erzaehler" in am_platz and "Falsch. #sprecher:erzaehler" not in am_platz
    assert "Zwei. #sprecher:erzaehler" not in am_platz and "Unterwegs. #sprecher:erzaehler" not in am_platz
    assert texte({"amplatz": False})[-2:] == ["Unterwegs. #sprecher:erzaehler", "-> END"]


def test_namensregel_der_abseitsfassungen():
    """``{not amplatz: -> X}`` führt in einen Knoten ``…_unterwegs`` (ortstreue_ink.ABSEITS): Nur so
    wissen lageangabe.py, sprecherort.py und die anderen Werkzeuge, dass ortstreue.py ihn prüft."""
    import re

    from pipeline.abenteuer.ortstreue_ink import ABSEITS

    falsch = []
    for pfad in sorted((DATEN / "dialoge" / "de").glob("*.ink")):
        for ziel in re.findall(r"\{\s*not amplatz\s*:\s*->\s*(\w+)\s*\}", pfad.read_text(encoding="utf-8")):
            if not ziel.endswith(ABSEITS):
                falsch.append(f"{pfad.name}: {ziel}")
    assert falsch == []


def test_taetigkeit_braucht_ihr_ding_am_platz():
    """Befund des Autors 13.12.2026 (Foto 23): „wirft Körbe“ zwischen den Steintischen passt nicht,
    am Basketballplatz der Schule schon (ortstreue_taetigkeit.py)."""
    from pipeline.abenteuer.ortstreue import _grundszene
    from pipeline.abenteuer.ortstreue_taetigkeit import taetigkeiten_der_zeile, zeilenfunde

    welt = lade_welt()
    zeile = "Vor der Schule wirft eine Frau in Trainingsjacke Körbe."
    szene = _grundszene(welt, "hochebene.schule")
    assert [t.name for t in taetigkeiten_der_zeile(zeile)] == ["basketball"]
    assert zeilenfunde(zeile, "hochebene.schule", szene, welt.katalog, [28, 29]) == ["basketball"]
    assert zeilenfunde(zeile, "hochebene.schule", szene, welt.katalog, [46, 6]) == []
    assert taetigkeiten_der_zeile("Er schraubt eine Thermoskanne auf.") == []


def test_bierbank_und_seeufer_gelten_nur_am_ort():
    """N128 (28.12.2026): Sol stand im Bergladen „an einer Bierbank“, Abe im Wärterhaus „am Seeufer“."""
    welt = lade_welt()
    faelle = [
        ("Sol steht an einer Bierbank und isst ein Brot.", "summitCity.bergladen", [5, 4], ["bierbank"]),
        ("Sol steht an einer Bierbank und isst ein Brot.", "summitCity.aussen", [29, 25], []),
        ("Abe steht am Seeufer.", "wegGhostCapital.waerterhaus", [7, 5], ["seeufer"]),
        ("Abe steht am Seeufer.", "wegGhostCapital.seeufer", [13, 10], []),
    ]
    for text, karte, feld, soll in faelle:
        szene = welt.szenen[karte][0]
        assert ortsfunde(text, True, karte, szene, welt, feld) == soll, (text, karte)
