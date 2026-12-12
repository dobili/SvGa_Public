"""Dauertest der Prüfung aufzaehlung.py: Wen eine Erzählzeile als da nennt, der steht auf der Karte.

Warum: Befund im Spieltest 8.12.2026 abends (Riverton-Pavillon: „Pops, Mr. Harlan, Mrs. Albescu, Mr.
Quinn“ ohne Figuren). Obergrenze nur senken.
Abhängigkeiten: pipeline/abenteuer/aufzaehlung.py, pytest.
"""

from pipeline.abenteuer import aufzaehlung as az

# Stand 12.12.2026: alle Funde behoben oder mit Grund geprüft; nur senken.
OBERGRENZE = 0


def test_offene_funde_unter_obergrenze():
    offen = az.offene(az.funde())
    assert len(offen) <= OBERGRENZE, "\n".join(az.zeile_fuer(f) for f in offen)


def test_namen_in_aufzaehlung():
    namen = {"Pops": {"pops"}, "Mr. Harlan": {"harlan"}, "Mrs. Albescu": {"albescu"}}
    satz = "Pops, Mr. Harlan, Mrs. Albescu sehen zu."
    assert sorted(az.namen_im_satz(namen, satz)) == ["Mr. Harlan", "Mrs. Albescu", "Pops"]
    assert az.namen_im_satz(namen, "Pops sieht nicht zu.") == []
    assert az.namen_im_satz(namen, "„Pops steht da“, sagt sie.") == []
