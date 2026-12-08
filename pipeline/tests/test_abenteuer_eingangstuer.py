"""Dauertest der Prüfung eingangstuer.py: Übergänge in Innenräume liegen an einer gezeichneten Tür.

Warum: Befund des Autors 8.12.2026 abends (Bahnhof Riverton: Eingang durch ein Fenster). Obergrenze nur
senken. Abhängigkeiten: pipeline/abenteuer/eingangstuer.py, pytest.
"""

from pipeline.abenteuer import eingangstuer as et

# Stand 8.12.2026 abends (Spieltest-Helfer): nur senken.
OBERGRENZE = 10


def test_offene_funde_unter_obergrenze():
    offen = et.offene(et.funde())
    assert len(offen) <= OBERGRENZE, "\n".join(et.zeile_fuer(f) for f in offen)


def test_abstand_von_rechtecken():
    assert et._abstand((0, 0, 16, 16), (16, 0, 32, 16)) == 0
    assert et._abstand((0, 0, 16, 16), (0, 40, 16, 56)) == 24
