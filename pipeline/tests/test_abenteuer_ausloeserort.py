"""Dauertest zu pipeline/abenteuer/ausloeserort.py (Befund des Autors, 28.12.2026, Greifarm Z-1)."""

import json

from pipeline.abenteuer import ausloeserort
from pipeline.abenteuer.moebelliste import lade_moebel

# Stand 28.12.2026, je Fassung gezählt; die Liste liegt beim Hauptchat. Nur senken (Ziel 0).
OBERGRENZE = 44
KARTE = "wegPinewoodGhost.tankstelle"


def test_hoechstens_die_bekannten_stellen() -> None:
    befunde = ausloeserort.pruefe()
    assert len(befunde) <= OBERGRENZE, "\n".join(befunde)


def test_greifarm_am_tisch_und_nicht_mitten_im_raum() -> None:
    pfad = ausloeserort.INHALTE / "szenen" / "weg-pinewood-ghost-tankstelle.json"
    szene = json.loads(pfad.read_text(encoding="utf-8"))
    gesucht = {(KARTE, "greifarm")}
    assert ausloeserort.pruefe_szene("probe", szene, lade_moebel(), gesucht) == []
    vorher = [{"name": "greifarm", "feld": [7, 7]}]
    befunde = ausloeserort.pruefe_szene("probe", {**szene, "ausloeser": vorher}, lade_moebel(), gesucht)
    assert len(befunde) == 1
    assert "abseits" in befunde[0]
