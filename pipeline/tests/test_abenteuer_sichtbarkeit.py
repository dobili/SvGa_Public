"""Dauertest der Sichtbarkeitsprüfung (pipeline/abenteuer/sichtbarkeit.py).

Warum: Befunde des Autors (28.11.2026): Juno umarmte den Helden nach dem Sieg gegen den Coach und
stand nicht im Bild; Hale gab jedem die Hand, ohne im Bild zu sein. Wer spricht oder handelt, steht
im Hochformat und (seit 4.12.2026) im Querformat im Ausschnitt der Kamera, wer dich berührt, steht
bei dir. Jeder Fund ist behoben oder steht mit Grund in sichtbarkeit_geprueft.py: „0 offen“.
"""

from pathlib import Path

from pipeline.abenteuer import sichtbarkeit, sichtbarkeit_fahrzeug, sichtbarkeit_kamera
from pipeline.abenteuer.sichtbarkeit import NAEHE, funde, lesetext, offene
from pipeline.abenteuer.sichtbarkeit_geprueft import GEMELDET, GEPRUEFT
from pipeline.abenteuer.sichtbarkeit_namen import satzanfaenge
from pipeline.abenteuer.sichtbarkeit_zuruf import REDE

INK = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "dialoge" / "de"


def test_keine_offenen_funde():
    """Hochformat und Nähe: jede Stelle behoben oder mit Grund eingetragen."""
    offen = [sichtbarkeit.zeile_fuer(f, o) for f, o in offene(funde())]
    assert offen == [], "beheben oder in sichtbarkeit_geprueft.py:\n" + "\n".join(offen)


def test_keine_offenen_funde_quer():
    """Querformat (844 × 390, seit 4.12.2026 im Dauertest): jede Stelle behoben oder mit Grund."""
    offen = [sichtbarkeit.zeile_fuer(f, o) for f, o in offene(funde(), quer=True)]
    assert offen == [], "beheben (#schwenk, #gehe) oder in sichtbarkeit_geprueft.py:\n" + "\n".join(offen)


def test_eintraege_gibt_es_noch():
    """Jeder Eintrag trifft noch einen Fund (sonst ist er veraltet und gehört gelöscht)."""
    schluessel = {f.schluessel for f, _ in funde()}
    assert [s for s in [*GEPRUEFT, *GEMELDET] if s not in schluessel] == []


def test_juno_ohne_gehe_waere_ein_fund(monkeypatch):
    """Der Befund des Autors: Ohne ``#gehe:junoClub>held`` umarmt Juno aus sechs Feldern."""
    from pipeline.abenteuer.inkfluss import lies

    echt = sichtbarkeit._fluss

    def ohne_gehe(daten, datei):
        if datei != "maple-falls-clubraum":
            return echt(daten, datei)
        text = (INK / f"{datei}.ink").read_text(encoding="utf-8")
        return lies(
            text.replace("fällt. #sprecher:erzaehler #gehe:junoClub>held", "fällt. #sprecher:erzaehler")
        )

    monkeypatch.setattr(sichtbarkeit, "_fluss", ohne_gehe)
    stellen = {(f.pruefung, f.wer, f.knoten) for f, _ in funde()}
    assert ("naehe", "juno", "coach_nach_sieg") in stellen
    assert ("ausser_sicht", "juno", "coach_nach_sieg") in stellen


def test_mama_im_sessel_ohne_schwenk_waere_ein_fund(monkeypatch):
    """Probelauf Akt 4 (23.12.2026): Mama setzt sich links außerhalb des Bildes in den Sessel."""
    from pipeline.abenteuer.inkfluss import lies

    echt = sichtbarkeit._fluss

    def ohne_schwenk(daten, datei):
        if datei != "summit-city-huette":
            return echt(daten, datei)
        return lies((INK / f"{datei}.ink").read_text(encoding="utf-8").replace(" #schwenk:8,6", ""))

    monkeypatch.setattr(sichtbarkeit, "_fluss", ohne_schwenk)
    stellen = {(f.pruefung, f.wer, f.knoten) for f, _ in funde()}
    assert ("teils_ausser_sicht", "mutter", "ward_laurie") in stellen


def test_ausschnitt_wie_die_app():
    """Hochformat 390 × 844 bei ZOOM 3: 130 × 281⅓ Kartenpixel, unten 80 (Knöpfe), mit Dialog 108."""
    hoch = sichtbarkeit_kamera.ansicht("hoch")
    assert round(hoch.breite) == 130 and hoch.raender == (19, 80, 0, 0)
    assert hoch.dialograender[1] == 108
    # Clubraum 26 × 15, Held neben dem Coach (15,5): Juno auf (22,8) außer Sicht, Sam daneben nicht.
    ecke = sichtbarkeit_kamera.ausschnitt(hoch, (26, 15), sichtbarkeit_kamera.kachelmitte((15, 5)), None)
    assert not sichtbarkeit_kamera.im_bild(hoch, ecke, (22, 8))
    assert sichtbarkeit_kamera.im_bild(hoch, ecke, (16, 5))


def test_muster():
    """Nähe-Wendungen und der lesbare Zeilenanfang."""
    assert NAEHE.search("Juno umarmt dich so heftig")
    assert NAEHE.search("Der Mann gibt jedem die Hand, auch dir.")
    assert NAEHE.search("Bell steckt dir ein Abzeichen an")
    assert NAEHE.search("Miss Odile steckt sie dir an, neben das Glas.")
    assert not NAEHE.search("Juno winkt dir vom Nebentisch zu")
    assert lesetext("{not x:Juno umarmt dich") == "Juno umarmt dich"
    assert lesetext("{rv_Er} sieht auf deine Nadel.").startswith("Er sieht")


def test_aufzaehlung_und_spaetere_saetze_nennen_handelnde():
    """Pavillon Riverton (Probelauf Akt 2, 23.12.2026): Die drei stehen im zweiten Satz."""
    namen = [("Mrs. Albescu", "albescu"), ("Mr. Harlan", "harlan"), ("Pops", "pops")]
    text = "Trotzdem sind alle gekommen. Pops, Mr. Harlan und Mrs. Albescu stehen am Geländer."
    assert satzanfaenge(text, namen) == ["pops", "harlan", "albescu"]
    assert satzanfaenge("Es klopft. „Pops wartet“, sagt sie.", namen) == []
    assert satzanfaenge("Hinten hängt ein Zettel. Pops: drei Dollar.", namen) == []


def test_zuruf_erkennt_woertliche_rede():
    """Nur eine Wahl in Anführungszeichen ist gesprochen (Ankunft Cedar Creek, 23.12.2026)."""
    assert REDE.match("* [„Wer hat denn gewonnen?“]").group(1) == "Wer hat denn gewonnen?"
    assert REDE.match("+ {nadelRiverton < 3} [„Noch einmal.“]").group(1) == "Noch einmal."
    assert REDE.match("* [Leise vorbeigehen]") is None


def test_ankunft_cedar_creek_ruft_den_zwillingen_nichts_zu():
    """Der Streit der Zwillinge beginnt erst in ihrer Nähe, nicht in der Ankunft."""
    text = (INK / "cedar-creek-aussen.ink").read_text(encoding="utf-8")
    ankunft = text.split("=== ankunft ===")[1].split("=== ankunft_nacht ===")[0]
    assert "#sprecher:ivy" not in ankunft
    assert "zwillingeStreitOffen = true" in ankunft


def test_haltender_bus_verdeckt_die_reihe_dahinter():
    """Ironwood (24.12.2026): Der Fernbus hielt vor dem Gehsteig, der Abschied war nicht zu sehen."""
    f = sichtbarkeit_fahrzeug
    bus = {"art": "fernbus", "route": [[84, 29], [-4, 29]], "halt": [13, 29]}
    hinter = f.verdeckte_felder(bus)
    assert {(13, 28), (9, 28), (17, 28)} <= hinter
    assert not hinter & {(18, 28), (13, 27), (13, 29)}
    # Senkrecht haltender Zug (Port Delacroix) und Durchfahrt ohne Halt: nichts dahinter.
    assert f.verdeckte_felder({"art": "zug", "route": [[1, 13], [1, 62]], "halt": [1, 14]}) == frozenset()
    assert f.verdeckte_felder({"art": "zug", "route": [[-4, 8], [50, 8]]}) == frozenset()
    # Er steht nach der Zeile der Ankunft und bis zum Ende der Zeile der Abfahrt.
    da = f.nach_zeile("ironwood.aussen", "#fahrzeug:fernbus>ankunft", frozenset())
    assert (13, 28) in da and f.nach_zeile("ironwood.aussen", "#sprecher:juno", da) == da
    assert f.nach_zeile("ironwood.aussen", "#fahrzeug:fernbus>abfahrt:held,juno", da) == frozenset()
    assert f.einsteigende("#fahrzeug:fernbus>abfahrt:held,juno #schwenk:mamaBus") == {"held", "juno"}
    assert f.verdeckt({(14, 28), (16, 28), (15, 27)}, da)
    assert not f.verdeckt({(18, 28)}, da)
