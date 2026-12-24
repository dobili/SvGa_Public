"""Regel 8 der Tagesabläufe (tagesablauf.py): Kinder sind gekennzeichnet und nachts zu Hause.

Ausgelagert aus tagesablauf.py (Dateien unter 400 Zeilen). Aufruf über tagesablauf.pruefe.
Abhängigkeiten: tagesablauf.py (Stunden, Rollen), tagesablauf_entwurf.py (ist_kind).
"""

import json
from collections import defaultdict
from pathlib import Path

from pipeline.abenteuer.tagesablauf import INHALTE, rollen, stunden

# Kinder, die am Tag nur für ein paar Stunden kommen: Tilly (Drachentisch) und Ida (mittags zu Hause).
STUNDENGAESTE = frozenset({"tilly", "botJuna"})


def pruefe_kinder(daten: dict) -> list[str]:
    """Regel 8 der Prüfung: Kinder laut Dokument 25 haben ``kind`` und sind 21 bis 7 Uhr zu Hause."""
    from pipeline.abenteuer.tagesablauf_entwurf import ist_kind

    alle_rollen = rollen()
    orte = json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))["orte"]
    bilder: dict[str, set[str]] = defaultdict(set)
    for o in orte:
        for f in o["figuren"]:
            bilder[f["kennung"].split(".", 1)[1]].add(Path(f["sprite"]).stem.replace("-", ""))
    befunde = []
    for n, e in sorted(daten.items()):
        if not e.get("bloecke") or e.get("ohne_schlaf"):
            continue
        eigene_bilder = {b.lower() for b in bilder.get(n, set())}
        kind = ist_kind(alle_rollen.get(n, {})) or any(
            ist_kind(r) for k, r in alle_rollen.items() if k.lower() in eigene_bilder
        )
        zuhause = {h for b in e["bloecke"] if b["art"] == "zuhause" for h in stunden(b["von"], b["bis"])}
        if kind and not e.get("kind"):
            befunde.append(f'{n}: Kind laut Dokument 25, aber ohne "kind": true')
        # Wer nur stundenweise zu Gast ist (Tilly am Drachentisch), ist auch am Tag oft zu Hause.
        gast = n in STUNDENGAESTE
        nacht = set(stunden(21, 7))
        if e.get("kind") and (not zuhause >= nacht if gast else zuhause != nacht):
            befunde.append(f"{n}: Kind, aber nicht genau von 21 bis 7 Uhr zu Hause")
    return befunde
