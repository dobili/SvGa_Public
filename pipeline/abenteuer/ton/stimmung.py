"""Stimmungsregel der Hintergrundmusik (Wunsch des Autors, 14.12.2026; Klangplan A0.13).

Warum: Musik, die lange läuft, soll auf Dauer nicht runterziehen: nicht zu traurig, nicht wütend,
nicht aggressiv. Negative Stimmung ist nur dort erlaubt, wo man sich kurz aufhält: auf Wegen zwischen
den Orten (höchstens etwa 10 Minuten am Stück, dann kommt eine Karte mit anderer Musik) und als
kurze Musik einer Szene im Dialog (``#musik:`` in Ink). An Orten, in Häusern und überall, wo man
lange bleibt: freundlich, warm, neugierig, gern spannend, aber nicht bedrückend.

Rolle im Gesamtbild: Jeder Satzplan trägt ``stimmung`` (satzplan.py); der Dauertest
``pipeline/tests/test_abenteuer_stimmung.py`` prüft die Wörter und die Aufenthalte aus orte.json.
Beispiel: „weg.zedern“ dürfte „duester“ sein (ein Weg), „cedarCreek“ nicht (ein Ort).
"""

import json
import re
from pathlib import Path

# Freundlich bis spannend: überall erlaubt.
POSITIV = frozenset(
    {
        "warm",
        "heiter",
        "munter",
        "ruhig",
        "geborgen",
        "neugierig",
        "feierlich",
        "vertraeumt",
        "spannend",
        "geheimnisvoll",
        "entschlossen",
    }
)
# Runterziehend: nur auf Wegen und als kurze Szenenmusik.
NEGATIV = frozenset({"traurig", "duester", "bedrueckend", "wuetend", "aggressiv"})
# Karten, auf denen man sich kurz aufhält: Wege zwischen den Orten (Kennung „wegMapleCedar.…“).
KURZ = re.compile(r"^weg[A-Z]")
ORTE = Path("inhalte/abenteuer/orte.json")


def karten_je_musik(orte: Path = ORTE) -> dict[str, set[str]]:
    """Dateistamm der Kartenmusik → Kennungen der Karten. Beispiel: „cedar-creek“ → {cedarCreek.aussen, …}."""
    daten = json.loads(orte.read_text(encoding="utf-8"))
    ergebnis: dict[str, set[str]] = {}

    def besuche(knoten: object) -> None:
        if isinstance(knoten, dict):
            musik, kennung = knoten.get("musik"), knoten.get("kennung")
            if isinstance(musik, str) and isinstance(kennung, str):
                stamm = musik.rsplit("/", 1)[-1].removesuffix(".m4a")
                ergebnis.setdefault(stamm, set()).add(kennung)
            for wert in knoten.values():
                besuche(wert)
        elif isinstance(knoten, list):
            for wert in knoten:
                besuche(wert)

    besuche(daten)
    return ergebnis


def lange_karten(karten: set[str]) -> list[str]:
    """Die Karten, auf denen man lange bleibt (keine Wege). Beispiel: {wegMapleCedar.x} → []."""
    return sorted(k for k in karten if not KURZ.match(k))
