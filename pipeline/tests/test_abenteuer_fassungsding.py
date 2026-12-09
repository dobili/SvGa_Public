"""Dauertest der Prüfung fassungsding.py: erzählte Dinge am Auslöser fehlen in keiner Kartenfassung.

Warum: Befund des Autors 9.12.2026 (Foto am Kanal in Riverton): „Am Anleger hängt ein Blechschild“,
aber in der Nachspiel-Fassung fehlte das Schild. textgegenstand.py sah das nicht, weil es die Möbel
aller Fassungen zusammenlegt. Ziel „0 offen“; Ausnahmen nur mit Grund in GEPRUEFT.
Abhängigkeiten: pipeline/abenteuer/fassungsding.py, pytest.
"""

from pipeline.abenteuer import fassungsding as fd


def test_keine_verlorenen_dinge():
    offen = fd.offene(fd.funde())
    assert not offen, "\n".join(f.schluessel for f in offen)


def test_geprueft_ohne_leichen():
    schluessel = {f.schluessel for f in fd.funde()}
    veraltet = sorted(set(fd.GEPRUEFT) - schluessel)
    assert not veraltet, f"GEPRUEFT ohne Fund, bitte löschen: {veraltet}"


def test_knotentext_ohne_tags():
    text = fd.knotentext("riverton-aussen.anleger_schild")
    assert "Blechschild" in text and "#sprecher" not in text
