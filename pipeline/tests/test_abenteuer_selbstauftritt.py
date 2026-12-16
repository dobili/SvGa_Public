"""Dauertest der Prüfung selbstauftritt.py: Keine Figur startet ihre eigene Auftrittssequenz neu.

Warum: Eilbefund des Autors 15.12.2026 (Ghost Town, 0.3.220): {rivale} stand am Zaun, und jedes Ansprechen
begann die Grabsequenz von vorn. Ziel 0 offen, Ausnahmen mit Grund in selbstauftritt.GEPRUEFT.
Abhängigkeiten: pipeline/abenteuer/selbstauftritt.py, pytest.
"""

from pipeline.abenteuer import selbstauftritt as sa


def test_keine_offenen_selbstauftritte():
    offen = sa.offene(sa.funde())
    assert not offen, "\n".join(f"{f.figur}: {f.dialog} → {f.knoten} (~ {f.variable})" for f in offen)


def test_gepruefte_gibt_es_noch():
    """Was nicht mehr gefunden wird, muss aus GEPRUEFT heraus."""
    gefunden = {f.schluessel for f in sa.funde()}
    assert set(sa.GEPRUEFT) <= gefunden, sorted(set(sa.GEPRUEFT) - gefunden)


def test_nur_auftritte_zaehlen():
    assert sa.holt_herein("#gehe:victorBus>50,23", "victorBus")
    assert sa.holt_herein("#gehe:abe>held", "abe")
    assert not sa.holt_herein("#gehe:victorBus>saloonTuer>nebenbei", "victorBus")
