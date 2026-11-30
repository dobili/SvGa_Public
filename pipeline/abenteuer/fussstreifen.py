"""Figuren sperren nur ihren Fußstreifen: Wird dadurch ein Bereich erreichbar, den eine Figur verschloss?

Warum (Befund des Autors, 30.11.2026 abends, Gehweg in Maple Falls): Bis dahin sperrten Figuren,
stehende Statisten und Tiere in der App ihre ganze Fußkachel (16 × 16 Pixel). Der Held kam nicht
dicht hinter einer Figur vorbei: „Ich müsste ja in der Lage sein, hinter einer anderen Figur lang zu
gehen.“ Seitdem sperren sie nur ihren Fußstreifen von 12 × 4 Pixeln an der Fußlinie, so groß wie der
Körper des Helden (app/src/abenteuer/oberwelt/heldkoerper.ts, FUSSFLAECHE). Steht eine Figur in einem
Durchgang von einer Kachel Höhe, geht der Held jetzt in den oberen 12 Pixeln ihrer Kachel hinter
ihr durch. Wie die Prüfung der Kopfkacheln am 18.11.2026 (kopfkachel.py) fragt diese: Kommt er
dadurch irgendwohin, wo er vorher nicht hinkam (hinter einen Tresen, in einen abgetrennten Raum)?

Regel: Erreichbarkeit in Zellen von 4 Pixeln mit dem Fußkörper und der Körpertiefe (engstelle.py,
wie die App), einmal mit den ganzen Kacheln der Figuren (vorher), einmal mit ihren Fußstreifen
(``figurensperre.fusszellen``, nachher; in einer Enge, also mit nicht freier Kachel darüber und
ohne Weg unten herum, sperrt eine Figur weiter ihre ganze Kachel: ``figurensperre.in_der_enge``,
app/src/abenteuer/oberwelt/heldkoerper.ts, inDerEnge).
Ausgangspunkte: Start und Übergänge der Szene. Neu sind Kacheln, die nachher erreichbar sind und
vorher nicht, ohne die Kacheln der Figuren selbst (dort steht der Held jetzt dicht hinter ihnen).
- Befund: Im neuen Bereich oder direkt daneben liegt ein Ziel (Auslöser, Figur, Statist mit Satz),
  das vorher von keinem erreichbaren Feld aus nah war. Abhilfe: ``sperren`` in der Szene
  (kollisionspinsel.py) oder die Figur an eine andere Stelle.
- Hinweis: eine leere Nische hinter einer Figur (der Held tritt hinter sie, kommt aber nirgends
  neu hin). Stand 30.11.2026: 43 Szenen, meist ein Feld (Nische oder Türnische über der
  Figur), höchstens 8 (Marktstände in Ironwood); Dauertest mit Obergrenze.
Absichtliche Sperren hängen nicht an Figuren: Die Wegsperren S15 bis S17 sind Übergänge mit ``wenn``
(docs/spiel/32_Wegsperren.md, Folge 1: „Figuren dürfen keinen Weg versperren“), die Truppe steht
daneben (Dauertest test_abenteuer_fussstreifen.py).

Aufruf: ``python -m pipeline.abenteuer.fussstreifen`` (druckt die Befunde, Rückgabe 1 bei Befund).
"""

import json
import sys
from dataclasses import dataclass

from pipeline.abenteuer.engstelle import HELD, erreichte_kacheln
from pipeline.abenteuer.figurensperre import (
    ansprechbare,
    figurenfelder,
    fusszellen,
    sitzkacheln,
    uebergangsnamen,
)
from pipeline.abenteuer.kartenbau import INHALTE, platziere, raster
from pipeline.abenteuer.kollisionfein import kachelzellen, sperrzellen
from pipeline.abenteuer.moebelliste import lade_moebel

Feld = tuple[int, int]


@dataclass(frozen=True)
class Streifenbefund:
    """Neu erreichbare Kacheln einer Szene (``szene``: Dateiname ohne Endung), Figuren und Ziele dort."""

    szene: str
    bereich: frozenset[Feld]
    figuren: tuple[str, ...]
    # Auslöser, Figuren und Statisten mit Satz im neuen Bereich oder direkt daneben (ansehen).
    ziele: tuple[str, ...]


def zugaenge(szene: dict, uebergaenge: set[str]) -> set[Feld]:
    """Start und Übergangsfelder der Szene: Von hier aus betritt der Held die Karte."""
    namen = uebergaenge | {"start"}
    return {tuple(a["feld"]) for a in szene.get("ausloeser", []) if a["name"] in namen}


def _neben(feld: Feld, felder: frozenset[Feld], weite: int = 1) -> bool:
    return any(abs(feld[0] - x) + abs(feld[1] - y) <= weite for x, y in felder)


def pruefe_szene(szene: dict, moebel: dict, uebergaenge: set[str], name: str = "") -> Streifenbefund | None:
    """Was eine Szene durch die Fußstreifen neu erreichbar macht; None ohne Figuren oder ohne Neues.

    Beispiel: Wächter in einer Lücke von einer Kachel Höhe, darüber frei → der Raum dahinter.
    """
    figuren = figurenfelder(szene)
    if not figuren:
        return None
    zeilen = raster(szene)
    gesetzt, _ = platziere(szene, moebel)
    grund = sperrzellen(zeilen, gesetzt, szene)
    kacheln = set(figuren) | set(sitzkacheln(szene, gesetzt, moebel))
    vorher = grund | {z for f in kacheln for z in kachelzellen(f)}
    nachher = grund | fusszellen(szene, gesetzt, moebel, grund)
    start = zugaenge(szene, uebergaenge)
    groesse = (len(zeilen[0]), len(zeilen))
    alt = erreichte_kacheln(vorher, groesse, HELD, start)
    bereich = frozenset(erreichte_kacheln(nachher, groesse, HELD, start) - alt - kacheln)
    if not bereich:
        return None
    nah = sorted({n for f, n in figuren.items() if _neben(f, bereich, 2)})
    # Ziele, die erst über den neuen Bereich nah sind (die Figur davor war es schon vorher).
    ziele = sorted(
        n
        for n, f in ansprechbare(szene, uebergaenge).items()
        if _neben(f, bereich) and not _neben(f, frozenset(alt))
    )
    return Streifenbefund(name or szene.get("karte", ""), bereich, tuple(nah), tuple(ziele))


def pruefe() -> list[Streifenbefund]:
    """Neue Bereiche aller Grundkarten und Zustände (ohne Archivvarianten)."""
    moebel = lade_moebel()
    namen = uebergangsnamen()
    befunde = []
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        befund = pruefe_szene(szene, moebel, namen.get(szene.get("karte", ""), set()), pfad.stem)
        if befund:
            befunde.append(befund)
    return befunde


def bericht(befunde: list[Streifenbefund]) -> list[str]:
    """Je Szene eine Zeile: Befund mit Ziel im neuen Bereich, sonst Hinweis auf eine leere Nische."""
    zeilen = []
    for b in befunde:
        art = f"BEFUND, Ziele {', '.join(b.ziele)}" if b.ziele else "Hinweis, leere Nische"
        hinter = ", ".join(b.figuren) or "?"
        zeilen.append(f"{b.szene}: {art} hinter {hinter}, {len(b.bereich)} Felder: {sorted(b.bereich)}")
    zahl = sum(bool(b.ziele) for b in befunde)
    zeilen.append(f"{zahl} Befunde, {len(befunde) - zahl} Hinweise (Nischen hinter einer Figur).")
    return zeilen


if __name__ == "__main__":
    gefunden = pruefe()
    print("\n".join(bericht(gefunden)))
    sys.exit(1 if any(b.ziele for b in gefunden) else 0)
