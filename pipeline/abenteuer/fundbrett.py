"""Stellungen der losen Seiten (funde.json, Feld ``brett``; Paket „Buchseiten“, 19.12.2026).

Warum: Die 13 losen Seiten (seite00 bis seite12) zeigen im Tagebuch, im Fund-Fenster und im
Fund-Dialog (``#brett:fund.<kennung>``) eine Stellung als kleines Brett im Spielstil
(app/src/abenteuer/oberwelt/Fundbrett.tsx, dialog/fundbeispiel.ts). Eine kaputte FEN zeigte ein
leeres Brett. Die Kennung der Abbildung (``abbildung``) ist reine Datenangabe und wird nicht geprüft.

Befunde: FEN nicht lesbar oder nicht legal (python-chess, ``Board.is_valid``); eine Marke
``#brett:fund.<kennung>`` nennt einen Fund ohne ``brett`` oder ein Bild über 0.
Dauertest: pipeline/tests/test_abenteuer_fundbrett.py („0 Befunde“).
Aufruf (im Hauptordner): python -m pipeline.abenteuer.fundbrett
"""

import json
from pathlib import Path

import chess

from pipeline.abenteuer.kartenbau import INHALTE

FUNDE = INHALTE / "funde.json"
FUNDMARKE = "fund."


def stellungen(pfad: Path = FUNDE) -> dict[str, str]:
    """Kennung → FEN aller Funde mit ``brett``."""
    daten = json.loads(pfad.read_text(encoding="utf-8"))
    return {f["kennung"]: f["brett"]["fen"] for f in daten["funde"] if f.get("brett")}


def fenbefund(kennung: str, fen: str) -> str | None:
    """Ein Satz, wenn die FEN nicht taugt, sonst None. Beispiel: König fehlt → „… nicht legal“."""
    try:
        brett = chess.Board(fen)
    except ValueError as fehler:
        return f"{kennung}: FEN nicht lesbar ({fehler})"
    return None if brett.is_valid() else f"{kennung}: FEN nicht legal ({brett.status()!r})"


def markenbefunde(marken: list[tuple[str, int, str, int]], funde: dict[str, str]) -> list[str]:
    """Marken ``#brett:fund.<kennung>``, deren Fund keine Stellung hat oder die ein Bild über 0 wollen."""
    liste = []
    for datei, nr, kennung, bild in marken:
        if not kennung.startswith(FUNDMARKE):
            continue
        fund = kennung[len(FUNDMARKE) :]
        if fund not in funde or bild != 0:
            liste.append(f"{datei}:{nr}: #brett:{kennung}.{bild} hat keine Stellung in funde.json")
    return liste


def befunde() -> list[str]:
    """Alle Befunde: FEN der Funde und Marken in den Dialogen."""
    from pipeline.abenteuer.brettbeispiel import marken

    funde = stellungen()
    liste = [b for k, fen in funde.items() if (b := fenbefund(k, fen))]
    return liste + markenbefunde(marken(), funde)


def main() -> None:
    """Druckt die Befunde."""
    liste = befunde()
    for b in liste:
        print(b)
    print(f"{len(stellungen())} Funde mit Stellung, {len(liste)} Befunde")


if __name__ == "__main__":
    main()
