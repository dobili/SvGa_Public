"""Dauertest der Anwesenheitsprüfung (pipeline/abenteuer/anwesenheit.py).

Warum: Befund des Autors (25.11.2026): Dialoge passten „ganz häufig“ nicht zu Ort und Anwesenden
(Hector redete im Wohnzimmer, Mama sprach im Zimmer des Helden, ohne dort zu stehen). Regel des
Autors: Wer spricht oder im Text vorkommt, ist anwesend. Die offenen Funde dürfen nur weniger werden
(OBERGRENZE senken, sobald Stellen behoben sind); Akt 1 ist vollständig angesehen.
"""

import re
from pathlib import Path

from pipeline.abenteuer.anwesenheit import BEGLEITUNG, SCHAUPLATZ, funde, offene
from pipeline.abenteuer.anwesenheit_geprueft import GEMELDET, GEPRUEFT

# Offene Funde (ohne Grund in GEPRUEFT oder GEMELDET); darf nur sinken. Stand 28.11.2026: alle Akte
# angesehen: behoben (Figuren mit Bedingung, Auftritte, Szenen am richtigen Ort) oder mit Grund in
# GEPRUEFT, mit Vorschlag in GEMELDET (Bilder für Kletterinnen, Ruben, Henrik; Big Joes Garage).
OBERGRENZE = 0


def test_offene_funde_unter_der_obergrenze():
    """Neue Stellen, an denen jemand spricht, der nicht da ist, kommen nicht hinzu."""
    offen = offene(funde())
    liste = "\n".join(f"A{f.akt} {f.schluessel} {f.text[:80]}" for f in offen)
    assert len(offen) <= OBERGRENZE, f"{len(offen)} offen, Obergrenze {OBERGRENZE}:\n{liste}"


def test_akt1_ist_vollstaendig_angesehen():
    """In Akt 1 ist jede Stelle behoben oder mit Grund eingetragen (Auftrag 25.11.2026)."""
    offen = [f"{f.schluessel} {f.text[:80]}" for f in offene(funde()) if f.akt <= 1]
    assert offen == [], "Akt 1: beheben oder mit Grund in GEPRUEFT:\n" + "\n".join(offen)


def test_eintraege_gibt_es_noch():
    """Jeder Eintrag in GEPRUEFT trifft noch einen Fund (sonst ist er veraltet)."""
    schluessel = {f.schluessel for f in funde()}
    assert [s for s in [*GEPRUEFT, *GEMELDET] if s not in schluessel] == []


def test_muster():
    """Schauplätze: „Im Diner“ und „Das Diner …“ am Satzanfang, nicht „vor dem Diner“."""
    assert SCHAUPLATZ.search("Das Diner an der Hauptstraße ist lang und schmal.")
    assert SCHAUPLATZ.search("Im Diner riecht es nach Kaffee.")
    assert not SCHAUPLATZ.search("Vor dem Diner parkt ein Pick-up.")


def test_begleiter_werden_in_ink_gesetzt():
    """Jeder Begleiter der Prüfung wird in Ink gesetzt (`~ begleiter = "juno"`), sonst ist er veraltet."""
    ordner = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "dialoge" / "de"
    gesetzt = {
        m.group(1)
        for datei in ordner.glob("*.ink")
        for m in re.finditer(r'~\s*begleiter\s*=\s*"(\w+)"', datei.read_text(encoding="utf-8"))
    }
    assert set(BEGLEITUNG) <= gesetzt


def test_tagebuch_ohne_begleiter_ist_ein_fund(monkeypatch):
    """Ohne Juno als Begleiterin wäre „Mit Juno zu Fuß nach Cedar Creek gehen“ ein Fund."""
    from pipeline.abenteuer import anwesenheit

    monkeypatch.setattr(anwesenheit, "BEGLEITUNG", {})
    stellen = {f.stelle for f in anwesenheit.tagebuchfunde(anwesenheit.lade_welt())}
    assert "quest.besserWerden.schritt5" in stellen


def test_handelnde_mitten_im_satz():
    """Prüfung 5 (Spieltest Akt 4, 8.12.2026): Name mit Handlungsverb an beliebiger Stelle der Zeile,
    nicht in Vergleich, Genitiv, mit Artikel oder in wörtlicher Rede."""
    from pipeline.abenteuer.anwesenheit_handlung import handelnde

    namen = {"Slick": {"slick"}, "Tamsin": {"tamsin"}, "Big Joe": {"bigJoe"}, "Vogel": {"botHerrVogel"}}
    assert handelnde(namen, "Oben auf der Tribüne winkt Slick mit beiden Armen.") == ["Slick"]
    assert handelnde(namen, "Am Tisch sitzen Slick und Tamsin.") == ["Slick", "Tamsin"]
    assert handelnde(namen, "Eine Fernfahrerin mit Armen wie Big Joe steht am Automaten.") == []
    assert handelnde(namen, "Irgendwo platscht etwas, irgendwo ruft ein Vogel.") == []
    assert handelnde(namen, "Eine Minute später: „Landesmeisterschaft. Slick spielt auch.“") == []
    assert handelnde(namen, "Aus dem Führerhaus hört man Slick und Tamsin streiten.") == []
