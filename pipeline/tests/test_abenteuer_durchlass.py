"""Prüfung auf pixelgenaue Durchlässe (durchlass.py).

Warum: Im Spieler-Durchlauf vom 18.11.2026 (Fable, Fund 4) kam der Held in der Bergstation von
Summit City kaum vom Geländer zurück zur Seilbahn: Zwischen Spind und Kabinenwand blieb nur eine
Lücke von genau seiner Körperbreite.
"""

import copy
import json

from pipeline.abenteuer.durchlass import pruefe, pruefe_szene
from pipeline.abenteuer.kartenbau import INHALTE
from pipeline.abenteuer.moebelliste import lade_moebel

# Feine Maske des Spinds vor der Kollisionsprüfung vom 13.12.2026 (nur der Fuß gesperrt).
SPIND_DAMALS = [
    "........",
    "........",
    "........",
    "........",
    "#######.",
    "#######.",
    "#######.",
    ".######.",
]


# Gondel vor dem neuen Bild vom 2.1.2027: 64 × 64, ein Feld tiefer, die untersten acht Pixel frei.
GONDEL_DAMALS = {
    "hoehe": 64,
    "maske_fein": ["." * 16] * 5
    + ["..############.."] * 3
    + [".##############."] * 5
    + ["..############.."]
    + ["." * 16] * 2,
}


def _szene(datei: str) -> dict:
    return copy.deepcopy(json.loads((INHALTE / "szenen" / f"{datei}.json").read_text(encoding="utf-8")))


def test_keine_szene_hat_einen_pixelgenauen_durchlass_zu_einem_ziel():
    """Alle Szenen: Jedes Ziel ist mit Spielraum (16 px) erreichbar."""
    befunde, _ = pruefe()
    assert befunde == []


def test_bergstation_vor_dem_umbau_wird_gemeldet():
    """Spind auf (11, 16), Geländer 4 px tiefer, ohne Sperre über Victor: Seilbahn, Victor abgeschnitten.
    Mit der Spindmaske von damals: Seit der Kollisionsprüfung vom 13.12.2026 sperrt iwSpind auch seinen
    oberen Teil (Held nicht dahinter), dann bliebe an dieser Stelle gar keine Lücke mehr."""
    szene = _szene("summit-city-bergstation")
    szene.pop("sperren_fein")
    for stueck in szene["objekte"]:
        if stueck["moebel"] == "iwSpind":
            stueck["feld"] = [11, 16]
        if stueck["moebel"] == "sc16Gelaender":
            stueck["versatz"] = [4, 4]
        if stueck["moebel"] == "sc7Gondel":
            stueck["feld"] = [13, 13]
    moebel = lade_moebel()
    moebel["iwSpind"] = {**moebel["iwSpind"], "maske_fein": SPIND_DAMALS}
    moebel["sc7Gondel"] = {**moebel["sc7Gondel"], **GONDEL_DAMALS}
    befunde, _ = pruefe_szene(szene, moebel)
    assert any("fahrplan" in b for b in befunde)
    assert any("Figur victor" in b for b in befunde)


def test_bergstation_nach_dem_umbau_ist_frei():
    """Spind auf (10, 16), Geländer auf Höhe der Ecken, Sperre über Victor: kein Befund, kein Hinweis."""
    assert pruefe_szene(_szene("summit-city-bergstation"), lade_moebel()) == ([], [])
