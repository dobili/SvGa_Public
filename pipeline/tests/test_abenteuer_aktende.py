"""Nach jedem Aktende ein Hauptquestschritt mit Ziel.

Warum: Befund des Autors (Spieltest 0.3.195, 11.12.2026): Nach dem Ende von Akt 3 am Bahnhof Desert
Springs gab es keinen Schritt mehr, und nichts wies auf den Highway; der Pfeil blieb am Bahnhof, und
der Zug fuhr nur zu besuchten Orten. Jetzt hat die Hauptquest nach dem Aktende einen Schritt mit
Ziel (Quest desertSprings.versoehnung, Schritt 8: der Highway am Ende der Hauptstraße).

Regel: Ein Schritt einer Hauptquest, dessen Wirkungen die Szene „aktN.ende“ zeigen, ist nicht der
letzte seiner Quest, und der nächste Schritt hat ein Ziel. Ausnahmen mit Grund in AUSNAHMEN.
Aufruf: ``python -m pytest pipeline/tests/test_abenteuer_aktende.py``
"""

import json
from pathlib import Path

QUESTS = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "quests.json"

# Szene → Grund, warum nach diesem Aktende kein eigener Schritt nötig ist.
AUSNAHMEN = {
    "akt1.ende": (
        "Nach dem Clubkampf in Cedar Creek führt die Lücke zur nächsten Hauptquest "
        "(oberwelt/wasjetzt.ts, HAUPTLUECKEN) zum Zedernwald, zu Fuß erreichbar; Akt 2 beginnt dort"
    ),
}


def _aktenden() -> list[tuple[str, int, str, list[dict]]]:
    quests = json.loads(QUESTS.read_text(encoding="utf-8"))["quests"]
    return [
        (q["kennung"], i, w["szene"], q["schritte"])
        for q in quests
        if q.get("haupt")
        for i, s in enumerate(q["schritte"])
        for w in s.get("wirkungen", [])
        if w.get("art") == "szene" and str(w.get("szene", "")).endswith(".ende")
    ]


def test_nach_jedem_aktende_ein_schritt_mit_ziel():
    offen = [
        f"{kennung}#{i} ({szene})"
        for kennung, i, szene, schritte in _aktenden()
        if szene not in AUSNAHMEN and (i + 1 >= len(schritte) or "ziel" not in schritte[i + 1])
    ]
    assert offen == [], "nach dem Aktende fehlt ein Schritt mit Ziel:\n" + "\n".join(offen)


def test_akt3_fuehrt_zum_highway():
    ende = [x for x in _aktenden() if x[2] == "akt3.ende"]
    assert ende, "Aktende 3 nicht gefunden"
    _, i, _, schritte = ende[0]
    assert schritte[i + 1]["ziel"] == {"karte": "desertSprings.aussen", "objekt": "highway"}


def test_ausnahmen_gibt_es_noch():
    assert set(AUSNAHMEN) <= {szene for _, _, szene, _ in _aktenden()}
