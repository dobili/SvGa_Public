"""Dauertest: Kein flaches Bild liegt halb unter dem Geländer eines Stegs, einer Brücke oder Bühne.

Befund des Autors, 21.12.2026 (Fotos 1/2): Von der Seilrolle auf dem Kanalsteg war nur ein Bogen zu
sehen, der Rest lag unter dem vorderen Geländer (pipeline/abenteuer/teilverdeckt.py).
"""

from pipeline.abenteuer import teilverdeckt


def test_keine_halb_verdeckten_bodenbilder() -> None:
    befunde = teilverdeckt.pruefe()
    assert befunde == [], "\n".join(b.text() for b in befunde)


def test_geprueft_nur_mit_grund() -> None:
    assert all(grund.strip() for grund in teilverdeckt.GEPRUEFT.values())
