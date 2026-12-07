"""Kampfmusik der App (app/src/abenteuer/ton/kampfmusik.ts) gegen die Satzpläne.

Warum: Die App nennt die Kampfthemen als Kennungen; fehlt ein Stück oder ist es kein Kampfthema
(Zusatzspur „steigerung“), bliebe die Partie still oder spielte ohne Steigerung (Wunsch des Autors,
7.12.2026: Kampfmusik in jeder Partie).
"""

import re
from pathlib import Path

from pipeline.abenteuer.ton.stuecke import alle

KAMPFMUSIK = Path("app/src/abenteuer/ton/kampfmusik.ts")


def test_jedes_kampfthema_ist_ein_stueck_mit_steigerung():
    namen = set(re.findall(r'"([a-zA-Z]+\.clubkampf)"', KAMPFMUSIK.read_text(encoding="utf-8")))
    stuecke = {s.kennung: s for s in alle()}
    assert len(namen) >= 7
    for name in sorted(namen):
        assert name in stuecke, f"{name}: kein Satzplan"
        assert stuecke[name].zusatz == "steigerung", f"{name}: kein Kampfthema"
        assert stuecke[name].schleife, f"{name}: keine Schleife"
