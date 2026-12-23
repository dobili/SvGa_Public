"""Prüfung „bild_nach_ansprechen“ der Ereignisfolge (ereignisfolge.py): Zeitsprungbild zu spät.

Warum: Befund des Autors (23.12.2026, 0.4.22): In Akt 1 stand der Held schon im Clubraum, Coach Delgado
kam auf ihn zu und sprach ihn an, und erst dann liefen die Bilder vom Schulvormittag, an dessen Ende
man den Raum zum ersten Mal betritt. Das Gespräch einer Figur begann mit einem Szenenbild.

Regel: Die erste Zeile, die das Gespräch mit einer Figur zeigt, trägt kein ``#szenenbild``. Erst
spricht die Figur oder der Text erzählt vom Raum, dann vergeht Zeit. Gehört das Bild vor das Betreten,
steht es am Übergang (maple-falls-aussen.schulvormittag) oder am Eingang der Karte. Wählt
der Spieler vorher selbst („Am Samstag mit Mama nach Ironwood fahren“), passt das Bild. Rückmeldungen
nach einer Partie zählen nicht: Sie sind kein Einstieg einer Figur. Begründete Stellen stehen in
``ereignisfolge_geprueft.GEPRUEFT``.
Abhängigkeiten: inkfluss.py (Fluss); genutzt von ereignisfolge.py.
"""

import re
from collections import deque

BILD = re.compile(r"#\s*szenenbild:\s*(?!aus\b)(\w+)")


def erste_zeilen(fluss, start: int) -> list[int]:
    """Alle Zeilen, die das Gespräch ab ``start`` als erste zeigen kann (jede Bedingung zählt)."""
    schlange, besucht, erste = deque([start]), {start}, []
    while schlange:
        index = schlange.popleft()
        text = fluss.zeilen[index].text
        if fluss.zeilen[index].art == "wahl":  # Der Spieler entscheidet selbst, dann vergeht Zeit.
            continue
        if "#sprecher" in text and text.split("#")[0].strip():
            erste.append(index)
            continue
        for weiter in sorted(fluss.nachfolger.get(index, ())):
            if weiter not in besucht:
                besucht.add(weiter)
                schlange.append(weiter)
    return sorted(erste)


def bilder_am_anfang(fluss, start: int) -> list[tuple[str, int]]:
    """Szenenbild und Zeile je Gesprächsbeginn mit Bild. Beispiel: [("brueckeSchulVormittag", 57)]."""
    return [
        (treffer.group(1), index)
        for index in erste_zeilen(fluss, start)
        if (treffer := BILD.search(fluss.zeilen[index].text))
    ]
