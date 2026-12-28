"""Dauertest der Auftrittsprüfung (pipeline/abenteuer/auftritt.py).

Warum: Befund des Autors (26.11.2026): Nach der gewonnenen Partie gegen den Coach standen Hale und
{rivale} plötzlich im Clubraum, der Dialog erzählte erst danach, wie sie hereinkommen; nach der Partie
gegen {rivale} blieben beide vor der Tür stehen. Wer kommt oder geht, während der Held da ist, tut es
sichtbar: allgemein durch den nächsten Übergang (app/src/abenteuer/regeln/auftritt.ts) oder mit dem
``#gehe`` der Erzählzeile. Ziel und Stand: 0 Befunde.
"""

from types import SimpleNamespace

from pipeline.abenteuer.auftritt import (
    Fund,
    Kartenlage,
    _ausgangsart,
    _gehe_auftraege,
    befunde,
    funde,
    gesetzte_variablen,
    kann_kommen,
)
from pipeline.abenteuer.auftritt_geprueft import GEPRUEFT
from pipeline.abenteuer.auftritt_vorbei import begleiter_fort


def test_keine_befunde():
    """Jede Stelle im ganzen Spiel ist behoben oder mit Grund in GEPRUEFT."""
    offen = [f"{f.schluessel}  {f.text[:90]}" for f in befunde(funde())]
    assert offen == [], "beheben oder mit Grund in auftritt_geprueft.GEPRUEFT:\n" + "\n".join(offen)


def test_eintraege_gibt_es_noch():
    """Jeder Eintrag in GEPRUEFT trifft noch einen Fund (sonst ist er veraltet)."""
    schluessel = {f.schluessel for f in funde()}
    assert [s for s in GEPRUEFT if s not in schluessel] == []


def test_clubraum_victor_kommt_mit_gehe():
    """Hale und {rivale} warten in der Tür und kommen mit dem #gehe der Erzählzeile herein."""
    stellen = {f.schluessel for f in funde() if f.pruefung == "erzaehlt"}
    assert not any("victor_trifft" in s for s in stellen)


def test_ergebnisse_setzen_variablen():
    """Partie, Runde und Fund setzen die Variablen der Hülle (regeln/dialogvariablen.ts)."""
    partie = gesetzte_variablen('~ beginnePartie("mapleFalls.clubkampf")')
    assert {"ausgangMapleFallsClubkampf", "nadelMapleFalls"} <= partie
    assert "reiheSamBestanden" in gesetzte_variablen('~ beginneAufgaben("mapleFalls.reiheSam")')
    assert gesetzte_variablen("~ kenntHale = true") == {"kenntHale"}


def test_kommen_und_gehen():
    """Die Richtung eines Umschlags: Juno kommt mit clubBeigetreten, Pratt geht mit dem Heimweg."""
    juno = "clubBeigetreten und (nicht aufbruchGesehen oder endeAkt1Gesehen)"
    assert kann_kommen(juno, "clubBeigetreten", (True,))
    pratt = "nadelMapleFalls > 0 und nicht heimwegNadelGesehen"
    assert not kann_kommen(pratt, "heimwegNadelGesehen", (True,))


def test_ausgang_und_davor():
    """Ein #gehe in den Übergang führt hinaus, eines auf das Feld davor nicht."""
    lage = Kartenlage({"schule": {(13, 14), (14, 14)}}, {"prattClub"})
    assert _ausgangsart("schule", lage) == "hinein"
    assert _ausgangsart("14,14", lage) == "hinein"
    assert _ausgangsart("13,13", lage) == "davor"
    assert _ausgangsart("9,3", lage) is None


def test_beamen_und_vorbeilauf():
    """Tessa (Befund des Autors, 28.11.2026): Wer sichtbar dasteht, wird nicht mit #stelle versetzt.

    Mit Vorbeilauf (``auftritt.vorbei``) wartet sie unsichtbar; erst nach ihrem #gehe ist sie da.
    """
    from types import SimpleNamespace

    from pipeline.abenteuer.auftritt import Fund
    from pipeline.abenteuer.auftritt_vorbei import AUFTRITT, beamen

    assert AUFTRITT.search("Eine Frau läuft vorbei, rot im Gesicht.")
    assert AUFTRITT.search("Die Joggerin kommt dir am Fluss entgegen.")
    zeile = SimpleNamespace(text="Sie springt. #sprecher:erzaehler #stelle:tessa>62,13", knoten="tessa_a")
    einstieg = SimpleNamespace(dialog="weg.tessa", ort="weg", karte="weg.landstrasse", zeilen=[zeile])
    lage = Kartenlage({}, {"tessa"})
    steht = {("weg", "tessa"): {"wenn": "nadel == 0"}}
    assert [f.schluessel for f in beamen(einstieg, lage, steht, Fund)] == [
        "beamt:tessa:weg.tessa_a@weg.landstrasse"
    ]
    vorbei = {("weg", "tessa"): {"auftritt": {"vorbei": {"von": "66,12", "radius": 5, "merker": "m"}}}}
    assert beamen(einstieg, lage, vorbei, Fund) == []


def test_tessa_laeuft_vorbei():
    """Tessas drei Stufen: kein Befund mehr, keine von ihnen springt mit #stelle."""
    assert not [f for f in funde() if f.figur.startswith("tessa") and f.pruefung != "umschlag"]


def test_erzaehlter_abgang_ohne_gehe():
    """Spieltest Akt 1 (7.12.2026, Bündel 4): „Ihre Schritte auf der Wendeltreppe“ ohne ``#gehe`` ist
    ein Befund, mit ``#gehe`` in dieser Zeile nicht; „wo die Straße verschwindet“ nach Ambrose nicht."""
    from types import SimpleNamespace as N

    from pipeline.abenteuer.auftritt import Fund
    from pipeline.abenteuer.auftritt_vorbei import abgaenge

    def einstieg(*texte):
        zeilen = [N(text=t, knoten="ordnen_fertig") for t in [*texte, "* [Den Karton öffnen]"]]
        return N(
            dialog="cedar-creek-archiv.ordnen_fertig",
            karte="cedarCreek.archiv",
            ort="cedarCreek",
            zeilen=zeilen,
        )

    lage = Kartenlage({}, {"okaforArchiv"})
    angaben = {("cedarCreek", "okaforArchiv"): {"name": "figur.okafor.name", "wenn": "nicht archivGeordnet"}}
    namen = {"Mrs. Okafor": {"okafor"}}
    sprich = "Ich muss nach oben. #sprecher:okafor"
    ohne = einstieg(sprich, "Ihre Schritte auf der Wendeltreppe. Dann nichts mehr. #sprecher:erzaehler")
    mit = einstieg(
        sprich, "Ihre Schritte auf der Wendeltreppe. #sprecher:erzaehler #gehe:okaforArchiv>kellerAusgang"
    )
    strasse = einstieg(
        sprich, "Ambrose ist still. Er sieht nach Osten, wo die Straße verschwindet. #sprecher:erzaehler"
    )

    def pruefe(e):
        return [f.figur for f in abgaenge(e, lage, angaben, namen, Fund, gesetzte_variablen, lambda w: set())]

    assert pruefe(ohne) == ["okaforArchiv"]
    assert pruefe(mit) == [] and pruefe(strasse) == []


def test_rufname_und_unbekannte():
    """Kira (24.12.2026): Der Text nennt sie beim Rufnamen, die Figur heißt „Kira Vell“; ein Unbekannter,
    der angelaufen kommt, ist, wer danach spricht. „Ein Gast“ neben Hector ist nicht Hector."""
    from types import SimpleNamespace as N

    from pipeline.abenteuer.auftritt import Fund
    from pipeline.abenteuer.auftritt_vorbei import erzaehlte, mit_rufnamen

    namen = mit_rufnamen({"Kira Vell": {"kira"}, "Ezra": {"ezra"}, "Hector": {"hector"}, "Mira": {"mira"}})
    lage = Kartenlage({}, {"kiraSchule", "ezra", "hector", "mira"})
    angaben = {("ort", n): {"name": f"figur.{n.removesuffix('Schule')}.name"} for n in lage.figuren}

    def kommt(*texte):
        zeilen = [N(text=t, knoten="k", nummer=i) for i, t in enumerate(texte)]
        e = N(dialog="datei.k", karte="ort.karte", ort="ort", zeilen=zeilen, danach=lambda z: zeilen)
        return [f.figur for f in erzaehlte(e, lage, angaben, namen, Fund)]

    assert kommt("Kira kommt über den Hof gerannt. #sprecher:erzaehler") == ["kiraSchule"]
    assert kommt("Samira kommt angelaufen. #sprecher:erzaehler") == []
    assert kommt("Ein Mann kommt angelaufen. #sprecher:erzaehler", "Ezra, Betreuer. #sprecher:ezra") == [
        "ezra"
    ]
    gast = "Ein Gast kommt herein. Hector dreht sich um. #sprecher:erzaehler"
    assert kommt(gast, "Kaffee? #sprecher:hector") == []


def test_begleitung_kommt_sichtbar_zurueck():
    """Ghost Town (Befund des Autors 28.12.2026): Juno ging in den Saloon und stand plötzlich wieder da."""
    lage = Kartenlage({"saloonTuer": {(5, 5)}}, set())

    def fort(*texte: str) -> list:
        zeilen = [SimpleNamespace(text=t, knoten="nacht", nummer=i) for i, t in enumerate(texte)]
        einstieg = SimpleNamespace(dialog="ghost-town-aussen.nacht", karte="k", zeilen=zeilen)
        einstieg.danach = lambda z: zeilen[z.nummer + 1 :]
        return begleiter_fort(einstieg, lage, {"juno"}, _ausgangsart, _gehe_auftraege, Fund)

    geht, bleibt = "Mondlicht. #gehe:juno>saloonTuer>nebenbei", "Setz dich. #sprecher:ambrose"
    assert [f.pruefung for f in fort(geht, bleibt)] == ["begleiter_poppt"]
    assert fort(geht, bleibt, "Die Tür knarrt. #gehe:juno>held") == []
    assert fort(geht, '~ reise("a.b", "c")') == []
