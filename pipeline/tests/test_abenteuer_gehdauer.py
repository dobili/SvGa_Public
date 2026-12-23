"""Dauertest der Gehdauer im Gespräch (pipeline/abenteuer/gehdauer.py).

Warum: Spieler-Durchlauf (2.12.2026): Ein ``#gehe`` ohne ``>nebenbei`` sperrt „Weiter“, bis die Figur
ankommt; {rivale} brauchte in Silicon Bay 9 s über den Platz, Mama, der Weg zum Wirt in der Kantine
Ironwood und Mr. Pruitt je um 8 s. Das fühlt sich wie ein Hänger an. Seit die Kamera die Figur
begleitet (Vorschlag des Autors, 3.12.2026), gilt GRENZE_MS (12 s): Jeder längere Weg ist behoben
oder steht mit Grund in GEPRUEFT, „0 Befunde“; ab 8 s meldet das Werkzeug Hinweise.
"""

from pathlib import Path

from pipeline.abenteuer import gehdauer, gehdauer_fahrzeug
from pipeline.abenteuer.gehdauer import GEPRUEFT, GRENZE_MS, alle_wege, befunde, hinweise, weglaenge
from pipeline.abenteuer.sichtbarkeit_karte import Karte

INK = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "dialoge" / "de"


def test_keine_befunde():
    """Kein wartender Weg ab zwölf Sekunden ohne Grund."""
    offen = [gehdauer.zeile_fuer(f) for f in befunde()]
    assert offen == [], "beheben (näher, >nebenbei, kürzeres Ziel) oder GEPRUEFT:\n" + "\n".join(offen)


def test_eintraege_gibt_es_noch():
    """Jeder Eintrag in GEPRUEFT trifft noch einen langen Weg (sonst veraltet)."""
    lang = {f.schluessel for f in alle_wege() if f.ms >= GRENZE_MS}
    assert [s for s in GEPRUEFT if s not in lang] == []


def test_victor_ohne_nebenbei_waere_ein_hinweis(monkeypatch):
    """Der Fund aus dem Durchlauf: Ohne den Weg nebenbei käme {rivale} erst in dash_victor, gut 30 Felder."""
    from pipeline.abenteuer.inkfluss import lies

    echt = gehdauer._fluss

    def wie_vorher(daten, datei):
        if datei != "silicon-bay-aussen":
            return echt(daten, datei)
        text = (INK / f"{datei}.ink").read_text(encoding="utf-8")
        text = text.replace(" #gehe:victor>held>nebenbei", "")
        zeile = "{rv_Er} hat nichts gegessen. #sprecher:erzaehler"
        text = text.replace(zeile, zeile + " #gehe:victor>held")
        return lies(text)

    monkeypatch.setattr(gehdauer, "_fluss", wie_vorher)
    stellen = {(f.datei, f.knoten, f.wer) for f in hinweise()}
    assert ("silicon-bay-aussen", "dash_victor", "victor") in stellen


def test_weglaenge_um_die_sperre():
    """Kürzester Weg in vier Richtungen um eine Wand; ohne Weg die Manhattan-Strecke."""
    karte = Karte("probe", "probe", groesse=(5, 5), gesperrt={(2, 0), (2, 1), (2, 2), (2, 3)})
    assert weglaenge(karte, frozenset({(0, 0)}), frozenset({(4, 0)})) == 12
    zu = Karte("probe", "probe", groesse=(5, 1), gesperrt={(2, 0)})
    assert weglaenge(zu, frozenset({(0, 0)}), frozenset({(4, 0)})) == 4


def test_danach_dialoge_kennt_partien_runden_und_simultan():
    """Die App öffnet nach Runde 2 im Finale capital-arena-halle.runde2_danach, nach dem Simultan in
    der Turnhalle den Dialog des letzten Bretts."""
    danach = gehdauer.danach_dialoge()
    assert danach["capitalArena.runde2"] == "capital-arena-halle.runde2_danach"
    assert danach["portDelacroix.simultan"] == danach["portDelacroix.simultan3"]


def test_rueckweg_nach_partie_zaehlt(monkeypatch):
    """Befund aus S4s Lauf (11.12.2026): Ohne den Weg nebenbei bei der Ansage ginge der Held nach
    Runde 4 von seinem Tisch (17,19) erst in runde3_vorher zu Tisch eins, 16 Felder. Diesen Weg
    sieht nur der Rückweg nach der Partie, nicht der Einstieg bei der Turnierleiterin."""
    from pipeline.abenteuer.inkfluss import lies

    echt = gehdauer._fluss

    def wie_vorher(daten, datei):
        if datei != "capital-arena-halle":
            return echt(daten, datei)
        text = (INK / f"{datei}.ink").read_text(encoding="utf-8")
        return lies(text.replace(" #gehe:held>7,13>nebenbei;turnierleiterin>8,14>nebenbei", ""))

    monkeypatch.setattr(gehdauer, "_fluss", wie_vorher)
    wege = [f for f in alle_wege() if f.knoten == "runde3_vorher" and f.wer == "held"]
    assert wege and max(f.ms for f in wege) >= gehdauer.UEBERSICHT_MS
    assert any("nach capitalArena.runde" in f.einstieg for f in wege)


def test_figur_steht_noch_wo_ein_gespraech_sie_liess(monkeypatch):
    """Stahlbrücke Ironwood (Probelauf Akt 2, 23.12.2026): Nach dem Kauf stand {rivale} am Werkstor;
    führte der Dialog dort wieder zur Brücke, rannte der Held gut 60 Felder."""
    from pipeline.abenteuer.inkfluss import lies

    echt = gehdauer._fluss

    def wie_vorher(daten, datei):
        if datei != "ironwood-aussen":
            return echt(daten, datei)
        text = (INK / f"{datei}.ink").read_text(encoding="utf-8")
        text = text.replace(
            "- not einladungVerabredet: -> einladung_verabreden", "- nadelIronwood > 0: -> einladung"
        )
        return lies(text)

    monkeypatch.setattr(gehdauer, "_fluss", wie_vorher)
    assert ("einladung", "held") in {(f.knoten, f.wer) for f in befunde()}


def test_aussteigen_zaehlt_vom_halt_bis_zum_helden():
    """Probelauf Akt 3 (23.12.2026): Mama lief vom Morgenzug durch die Stadt, und nichts meldete es."""
    kennung, route = "desertSprings.aussen", "morgenzug"
    halt = gehdauer_fahrzeug.haltepunkte()[(kennung, route)]
    karte = Karte(kennung=kennung, ort="desertSprings", groesse=(60, 40))
    lauf = gehdauer.sicht.Lauf(karte, [], set(), {})
    nah = gehdauer.sicht.Stand(frozenset({(halt[0] + 3, halt[1] + 5)}), {})
    fern = gehdauer.sicht.Stand(frozenset({(halt[0] + 3, halt[1] + 33)}), {})
    tags = [("fahrzeug", f"{route}>ankunft>aus:mamaZug")]
    assert gehdauer.wege_der_zeile(lauf, nah, tags)[0][3] < GRENZE_MS
    assert gehdauer.wege_der_zeile(lauf, fern, tags)[0][3] >= GRENZE_MS


def test_fahrzeugankunft_ueber_acht_sekunden_ist_ein_befund(monkeypatch):
    """Befund aus dem Akt-4-Probelauf (23.12.2026): Lief {rivale} in Ghost Town vom Bus zum Grab, war
    „Weiter“ 12 Sekunden gesperrt. Für Wege allein läge das noch unter der Grenze."""
    from pipeline.abenteuer.inkfluss import lies

    echt = gehdauer._fluss

    def ohne_ziel(daten, datei):
        if datei != "ghost-town-aussen":
            return echt(daten, datei)
        text = (INK / f"{datei}.ink").read_text(encoding="utf-8")
        assert ">aus:victorBus>zu:50,24" in text
        return lies(text.replace(">aus:victorBus>zu:50,24", ">aus:victorBus"))

    monkeypatch.setattr(gehdauer, "_fluss", ohne_ziel)
    offen = gehdauer.befunde()
    assert [(f.wer, f.ziel) for f in offen] == [("victorBus", gehdauer.AUSGESTIEGEN)]
