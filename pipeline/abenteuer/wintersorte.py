"""Welche Sorte ein Möbel im Winter ist: Baum, Busch, Pflanze, Haus, Schild oder sonst.

Zweck: ``winter.py`` färbt Karten in den Winter um; hier steht nur die Einordnung nach Katalogart und
Name. Dieselbe Regel steht in ``app/src/abenteuer/oberwelt/jahreszeitfarben.ts``, Änderungen gehören in
beide. Aus ``winter.py`` herausgelöst am 27.12.2026 (Dateien unter 400 Zeilen).
"""

import re

HECKE = re.compile(r"hecke|busch", re.I)
# Gezeichnete Grashänge (Möbel der Art „boden“) färben sich wie das Gras um sie (Bahndamm, 22.12.2026)
HANG = re.compile(r"boeschung", re.I)
# Schilder mit Schrift: Der Schnee deckte sie halb zu („GESPERRT“, das H der Haltestelle; 27.12.2026)
SCHILD = re.compile(r"absperrbock|haltestelle", re.I)
NADEL = re.compile(r"nadel|kiefer|tanne|zeder|fichte|zypresse|pinie|kegelbaum|mammut", re.I)


def sorte(name: str, art: str | None) -> str:
    """Wie ein Möbel im Winter gefärbt wird: laubbaum, nadelbaum, busch, pflanze, haus, schild oder sonst.
    Beispiel: (``pw7Tanne``, baum) → nadelbaum; (``wg4Laubbaum``, baum) → laubbaum;
    (``wc9BoeschungNord``, boden) → pflanze: Der Grashang blieb sommergrün im fahlen Gras."""
    if art == "baum":
        return "nadelbaum" if NADEL.search(name) else "laubbaum"
    if art in ("busch", "hecke") or HECKE.search(name):
        return "busch"
    if art == "pflanze" or HANG.search(name):
        return "pflanze"
    if SCHILD.search(name):
        return "schild"
    return "haus" if art in ("gebaeude", "haus") else "sonst"
