"""Dauertest der Prüfung fruehabgang.py: Eine wartende Figur kommt herein, bevor ihre Bedingung umschlägt.

Warum: Befund des Autors 12.12.2026 abends (Hütte Summit City: {rivale} fehlte in victor_krise, weil die
erste Zeile victorKriseGesehen setzte). Ziel 0, Ausnahmen mit Grund in fruehabgang.GEPRUEFT.
Abhängigkeiten: pipeline/abenteuer/fruehabgang.py, pytest.
"""

from pipeline.abenteuer import fruehabgang as fa


def test_keine_fruehen_abgaenge():
    offen = fa.offene(fa.funde())
    assert not offen, "\n".join(f"{f.datei}.ink:{f.zeile} ~ {f.variable} → {f.figur}" for f in offen)


def test_gehe_hinaus_zaehlt_nicht():
    assert fa._nennt("#gehe:victorHuette>6,7", "victorHuette", "")
    assert fa._nennt("#gehe:abe>held", "abe", "")
    assert not fa._nennt("#gehe:victorHuette>huetteAusgang>rennt", "victorHuette", "")
