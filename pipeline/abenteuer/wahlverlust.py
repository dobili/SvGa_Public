"""Verlorene Antworten: eine Auswahl im Bedingungsblock, hinter dem das Gespräch gleich weitergeht.

Warum: Befund der Ankunftsprobe (23.12.2026): Am Anleger von Ironwood sagt Kapitän Ruben „Die Fahrt kostet
5 Münzen“, und das Gespräch war zu Ende. Die Antworten standen in ``{lastkahnFrei: …}``, dahinter folgte
``-> END``. Ink sammelt Antworten nur und läuft weiter; am ``-> END`` hinter dem Block verfallen sie, und
niemand konnte mit dem Kahn fahren.

Was sie tut: Sie liest jede Ink-Datei zeilenweise mit einem Stapel der offenen ``{``-Blöcke. Schließt ein
Block, in dem eine Antwort (``*`` oder ``+``) steht, darf danach nur etwas folgen, das auf die Wahl wartet:
eine weitere Antwort, ein Sammelpunkt (``-``), ``-> DONE``, der nächste Knoten oder das Dateiende. Alles
andere ist ein Befund. Abhilfe: ``-> END`` in den anderen Zweig ziehen.

Aufruf: ``python -m pipeline.abenteuer.wahlverlust`` (Befunde, letzte Zeile „N Befunde“).
Dauertest: pipeline/tests/test_abenteuer_wahlverlust.py („0 Befunde“).
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

DIALOGE = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "dialoge"
ANTWORT = re.compile(r"^\s*[*+]")
WARTET = re.compile(r"^\s*([*+]|-(?!>)|->\s*DONE\b|=)")


def ohne_kommentar(zeile: str) -> str:
    """Die Zeile ohne ``//``-Kommentar. Beispiel: „-> END // fertig“ → „-> END “."""
    return zeile.split("//")[0]


def verluste(text: str) -> list[tuple[int, str]]:
    """(Zeile des Blockendes, folgende Zeile) je Block, dessen Antworten verfallen.

    Beispiel: „{a:“, „* [Ja]“, „}“, „-> END“ → [(3, "-> END")].
    """
    zeilen = [ohne_kommentar(z) for z in text.splitlines()]
    stapel: list[bool] = []  # je offenem Block: enthält er eine Antwort?
    offen: int | None = None  # Zeile des Blockendes, dessen Antworten noch warten
    funde = []
    for nummer, zeile in enumerate(zeilen, 1):
        if not zeile.strip():
            continue
        if zeile.lstrip().startswith("="):
            stapel, offen = [], None
        if offen is not None and zeile.strip() != "}":
            if not WARTET.match(zeile):
                funde.append((offen, zeile.strip()))
            offen = None
        if ANTWORT.match(zeile) and stapel:
            stapel[-1] = True
        for zeichen in zeile:
            if zeichen == "{":
                stapel.append(False)
            elif zeichen == "}" and stapel:
                antwort = stapel.pop()
                if antwort and zeile.strip() == "}":
                    offen = nummer
                    if stapel:
                        stapel[-1] = True
    return funde


def pruefe(ordner: Path = DIALOGE) -> list[str]:
    """Alle Befunde aller Sprachen, je „sprache/datei.ink:Zeile: folgende Zeile“."""
    return [
        f"{ink.relative_to(ordner)}:{nummer}: Antworten verfallen, danach „{danach[:60]}“"
        for ink in sorted(ordner.glob("*/*.ink"))
        for nummer, danach in verluste(ink.read_text(encoding="utf-8"))
    ]


def main() -> int:
    """Befehlszeile; Aufruf und Zweck im Dateikopf."""
    befunde = pruefe()
    for b in befunde:
        print(f"Befund   {b}")
    print(f"{len(befunde)} Befunde")
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main())
