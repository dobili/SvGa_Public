"""Zeilen unter einem Szenenbild in den Ink-Dialogen (``#szenenbild:kennung`` bis ``#szenenbild:aus``).

Warum: Seit dem Befund des Autors vom 29.11.2026 (Busfahrt am Ende von Akt 1) deckt ein Szenenbild
die Karte, solange der Text eine Fahrt oder einen anderen Ort erzählt (App:
``app/src/abenteuer/dialog/szenenbild.ts``). Unter dem Bild ist die Karte nicht zu sehen. Prüfungen,
die den Text gegen die Karte halten (Sichtbarkeit, Anwesenheit, Erzählzeit), nehmen diese Zeilen
deshalb aus: Ein Sprecher im Bus muss nicht auf der Karte stehen, eine erzählte Fahrt ist kein Weg.

Regel wie in der App, für den Leser vereinfacht: Das Bild gilt ab der Zeile mit der Marke bis zur
Zeile vor ``#szenenbild:aus`` (die Zeile mit ``aus`` erscheint wieder auf der Karte und wird
geprüft) oder bis zum nächsten Knoten (``=== name ===``). Die App
trägt das Bild zwar über Umleitungen weiter, ein Knoten, in den man auch direkt einsteigt, setzt die
Marke aber an seinem Kopf neu (Regel für Ink-Autoren, inhalte/abenteuer/README.md).

Abhängigkeiten: nur die Standardbibliothek. Genutzt von sichtbarkeit.py, anwesenheit.py,
erzaehlzeit.py und bildpruefung.py (Kennungen).
"""

from __future__ import annotations

import re
from functools import lru_cache
from pathlib import Path

MARKE = re.compile(r"#\s*szenenbild:\s*([A-Za-z0-9_]*)")
KNOTENKOPF = re.compile(r"^\s*={2,}")
AUS = "aus"


def zeilennummern(quelle: str) -> frozenset[int]:
    """Nummern (ab 1, wie ``inkfluss.Zeile.nummer``) der Zeilen unter einem Szenenbild.

    Eingabe: Text einer Ink-Datei. Ausgabe: Menge der Zeilennummern.
    Beispiel: cedar-creek-aussen.ink, Knoten ``ende_akt1_bus``: von „Die Witwe. – Der Hühnerstall.“
    bis „Später, denkst du.“. Sonderfall: Kommentare (``//``) setzen nichts.
    """
    unter: set[int] = set()
    aktiv = False
    for nummer, zeile in enumerate(quelle.splitlines(), 1):
        code = zeile.split("//", 1)[0]
        if KNOTENKOPF.match(code):
            aktiv = False
        marke = MARKE.search(code)
        if marke:
            aktiv = marke.group(1) not in ("", AUS)
        if aktiv:
            unter.add(nummer)
    return frozenset(unter)


@lru_cache(maxsize=256)
def _datei(pfad: str) -> frozenset[int]:
    return zeilennummern(Path(pfad).read_text(encoding="utf-8"))


def unter_szenenbild(datei: Path, nummer: int) -> bool:
    """Steht Zeile ``nummer`` der Ink-Datei unter einem Szenenbild? Fehlt die Datei: nein."""
    return datei.is_file() and nummer in _datei(str(datei))


def kennungen(quelle: str) -> list[str]:
    """Alle Bildkennungen der Marken einer Datei, ohne ``aus``. Beispiel: [„busfahrt“]."""
    gefunden = []
    for zeile in quelle.splitlines():
        gefunden += [k for k in MARKE.findall(zeile.split("//", 1)[0]) if k not in ("", AUS)]
    return gefunden


def dateiname(kennung: str) -> str:
    """Dateiname ohne Endung wie in grossbild.ts. Beispiel: ``sternenHimmel`` → ``sternen-himmel``.

    Warum hier: ohne Pillow ladbar (die Prüfung der Szenenbild-Marken läuft auch in Actions, wo
    bildpruefung.py mangels Pillow nicht geladen werden kann).
    """
    return re.sub(r"[A-Z]", lambda m: "-" + m.group(0).lower(), kennung).replace("_", "-")
