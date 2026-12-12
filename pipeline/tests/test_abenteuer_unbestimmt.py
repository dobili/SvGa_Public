"""Dauertest der Prüfung unbestimmt.py: „Jemand reicht dir …“ verlangt eine sichtbare Figur.

Warum: Befund des Autors 12.12.2026 (Musikhaus-Saal Port Delacroix: „Jemand reicht dir eine Leiter“,
weder Figur noch Leiter auf der Karte). Obergrenze nur senken, Ziel 0.
Abhängigkeiten: pipeline/abenteuer/unbestimmt.py, pytest.
"""

from pipeline.abenteuer import unbestimmt as ub

# Stand 12.12.2026: alle Funde behoben oder mit Grund geprüft; nur senken.
OBERGRENZE = 0


def test_offene_funde_unter_obergrenze():
    offen = ub.offene(ub.funde())
    assert len(offen) <= OBERGRENZE, "\n".join(f"{f.datei}:{f.zeile} {f.text}" for f in offen)


def test_gepruefte_gibt_es_noch():
    assert ub.veraltete(ub.funde()) == []


def test_muster():
    assert ub.HANDLUNG.search("Jemand reicht dir eine Leiter.")
    assert ub.HANDLUNG.search("Ein Daumen hoch, dann zeigt jemand auf dein Brett.")
    assert not ub.HANDLUNG.search("Jemand hat einen Turm danebengemalt.")
    assert ub.NICHT.search("wie jemand, der das Winken noch übt")
