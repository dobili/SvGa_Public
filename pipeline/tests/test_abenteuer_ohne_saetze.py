"""Daten des Abenteuers enthalten keinen sichtbaren Text: Sätze stehen nur in ``texte/<sprache>.json``.

Warum: Dokument 17 (Mehrsprachigkeit), Regel 1 und Abschnitt 3, Punkt 4: Für eine spätere
englische Fassung darf kein Satz, den der Spieler sieht, in Orten, Quests, Szenen oder Karten
stehen; dort stehen nur Kennungen und Textschlüssel. Ausgenommen sind Notizfelder für Menschen,
die das Spiel nie zeigt (``beschreibung``, ``hinweis``, ``tun`` …), Partieangaben (FEN, PGN,
Quelle) und Bauhilfen des Kartenbauers (Ortsprofile, Katalogkorrekturen, Materialien, Möbel).
Beispiel: ``"titel": "Der verlorene Läufer"`` in ``quests.json`` wäre ein Befund; richtig ist ein
Schlüssel wie ``"titel": "quest.verlorenerLaeufer.titel"``.
"""

import json
import re
from pathlib import Path

INHALTE = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"
# Notizen, Partieangaben und Verweise: nie im Spiel zu sehen.
NOTIZFELDER = {
    "beschreibung",
    "hinweis",
    "tun",
    "erklaerung",
    "partie",
    "quelle",
    "fen",
    "pgn",
    "eroeffnungen",
    # Linien als Schwarz (gegner.json, 8.12.2026): Kennungen „praxis:Name“ wie in eroeffnungen.
    "alsSchwarz",
    "wert",
    # Bedingungen (Zustände, Übergänge): Logik in der Bedingungssprache, kein Text für den Spieler.
    "zustand_der_karte",
    "wenn",
    "fest_wenn",
    # Nachts nach Hause (orte.json, regeln/nachtsheim.ts, 22.12.2026): true oder Bedingung.
    "nachts_heim",
    # Szenen, für die ein Ort nachts wach bleibt (orte.json, nachtsheim.ts, 23.12.2026): Bedingung.
    "nachtszenen",
    "braucht_wenn",
