"""Jede Stadt des Reisefensters hat ihr eigenes Zeichen (Rückmeldung des Autors, 28.12.2026)."""

import json
from pathlib import Path

from pipeline.abenteuer.menuesymbole import SYMBOLE, zeichne
from pipeline.abenteuer.menuesymbole_orte import ORTSZEICHEN

NAMEN = [s.__name__ for s in SYMBOLE]


def test_jede_stadt_hat_ein_eigenes_zeichen() -> None:
    orte = json.loads(Path("inhalte/abenteuer/orte.json").read_text(encoding="utf-8"))["orte"]
    staedte = {o["kennung"] for o in orte if o.get("art", "stadt") == "stadt"}
    assert staedte == {z.__name__ for z in ORTSZEICHEN}
    bilder = {zeichne(z).tobytes() for z in ORTSZEICHEN}
    assert len(bilder) == len(ORTSZEICHEN)


def test_namensliste_der_app_passt_zum_bogen() -> None:
    liste = json.loads(Path("app/src/abenteuer/ui/menuesymbole.json").read_text(encoding="utf-8"))
    assert liste == NAMEN
    assert len(set(NAMEN)) == len(NAMEN)
