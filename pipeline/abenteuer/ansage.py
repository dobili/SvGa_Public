"""Ansagen der Gegner gegen ihr Spiel (Spieltest Akt 1 Bündel 9 und Akt 2 Bündel E, 8.12.2026).

Warum: Gegner kündigen vor der Partie an, wie sie spielen („Im zweiten Zug geht meine Dame los“,
„Tauschen, tauschen, tauschen“, „Damengambit“), und spielten dann ganz anders. Die Bots sind auf
ihrer Stufe schwach und spielen ohne festes Buch das Praxisbuch ihres Elo-Bands; ihre Spielstärke
soll bleiben. Darum passen jetzt Eröffnung (gegner.json ``eroeffnung: fest`` mit ``alsSchwarz``,
begegnungen.json ``startstellung: eroeffnung``) oder Ansage zum Spiel.

Dieses Werkzeug liest die Ansagen: in den Herausforderer-Dateien die Zeilen der Bots in
``bot_X_erst`` und ``bot_X_wieder``, dazu die Vorgesprächsknoten in ``KNOTEN``. Jede Zeile mit einem
Stichwort aus ``MUSTER`` (Dame, Schach, tauschen, Gabel, Kombination, Eröffnung …) braucht

- einen Eintrag in ``inhalte/abenteuer/ansagen.json`` (Gegner, Merkmal, Grenze, Stichwort aus der
  Zeile), den der Messlauf ``app/src/abenteuer/ansagen.messung.ts`` an echten Testpartien prüft,
- oder einen Eintrag in ``GEPRUEFT`` mit Grund (etwa: die Zeile ist schon ehrlich vorsichtig).

Umgekehrt muss jedes Stichwort aus ansagen.json noch in einer Ansage seines Gegners stehen, damit
Text und Messung nicht auseinanderlaufen. Ein Dauertest verlangt „0 Befunde“.

Aufruf: ``python -m pipeline.abenteuer.ansage`` (Befunde, sonst die Zahl der geprüften Zeilen).
"""

import json
import re
import sys
from pathlib import Path

from pipeline.abenteuer.ansage_geprueft import GEPRUEFT

WURZEL = Path(__file__).resolve().parents[2]
DIALOGE = WURZEL / "inhalte" / "abenteuer" / "dialoge" / "de"
ANSAGEN = WURZEL / "inhalte" / "abenteuer" / "ansagen.json"

# Stichwörter, an denen man eine Ansage über das eigene Spiel erkennt.
MUSTER = re.compile(
    r"(\bDamen?\b|\bSchach\b|[Tt]ausch|Gabel|Kombination|verliere nie|\bKönig\b|Eröffnung|[Gg]ambit"
    r"|Variante|verteidig|Angriff|greift|\bmatt\b|\bMatt\b|solide|normal)"
)
SPRECHER = re.compile(r"#sprecher:(\w+)")
KNOTENKOPF = re.compile(r"^\s*={1,3}\s*(\w+)")
BOTKNOTEN = re.compile(r"^bot_(\w+?)_(erst|wieder)$")

# Vorgespräche außerhalb der Herausforderer: (Datei, Knoten) → Gegnerkennung (gegner.json).
KNOTEN = {
    ("ironwood-kantine.ink", "mama_partie_angebot"): "ironwood.mama",
    ("weg-riverton-ironwood.ink", "brueckenbauern"): "wegRivertonIronwood.dime",
    ("weg-ironwood-silicon.ink", "testteam_bruecke"): "wegIronwoodSilicon.testteam",
    ("riverton-pavillon.ink", "slick_erstes_treffen"): "riverton.slick",
    ("bullies.ink", "zane_vor_partie"): "riverton.bullyZane",
    ("bullies.ink", "rae_vor_partie"): "siliconBay.bullyRae",
    ("bullies.ink", "kip_vor_partie"): "capitalArena.bullyKip",
}


def _text(zeile: str) -> str:
    """Der gesprochene Text einer Ink-Zeile ohne Tags und Antwortklammern."""
    return zeile.split("#", 1)[0].strip().lstrip("-+*").strip()


def _bot_gegner(knoten: str, sprecher: str) -> str | None:
    """Gegnerkennung eines Herausforderer-Bots, wenn der Knoten seine Ansage ist (bot_X_erst)."""
    treffer = BOTKNOTEN.match(knoten)
    if not treffer or not sprecher.startswith("bot"):
        return None
    name = sprecher[len("bot") :]
    if name.lower() != treffer.group(1).replace("_", "").lower():
        return None
    return "herausforderer." + name[:1].lower() + name[1:]


def ansagezeilen(ordner: Path = DIALOGE, nur_muster: bool = True) -> list[tuple[str, str, str]]:
    """Alle Ansagezeilen als (Datei, Gegner, Text); mit ``nur_muster`` nur die mit Stichwort aus MUSTER."""
    zeilen: list[tuple[str, str, str]] = []
    for pfad in sorted(ordner.glob("*.ink")):
        knoten = ""
        for zeile in pfad.read_text(encoding="utf-8").splitlines():
            kopf = KNOTENKOPF.match(zeile)
            if kopf:
                knoten = kopf.group(1)
                continue
            sprecher = SPRECHER.search(zeile)
            gegner = KNOTEN.get((pfad.name, knoten))
            if gegner is None and sprecher and pfad.name.startswith("herausforderer"):
                gegner = _bot_gegner(knoten, sprecher.group(1))
            text = _text(zeile)
            if gegner and sprecher and (MUSTER.search(text) or not nur_muster):
                zeilen.append((pfad.name, gegner, text))
    return zeilen


def _ansagen(pfad: Path = ANSAGEN) -> list[dict[str, object]]:
    """Die gemessenen Ansagen aus ansagen.json."""
    return list(json.loads(pfad.read_text(encoding="utf-8"))["ansagen"])


def _gemessen(gegner: str, text: str, ansagen: list[dict[str, object]]) -> bool:
    """Steht für diesen Gegner eine Messung, deren Stichwort in der Zeile vorkommt?"""
    return any(a["gegner"] == gegner and str(a["stichwort"]) in text for a in ansagen)


def befunde(ordner: Path = DIALOGE, pfad: Path = ANSAGEN) -> list[str]:
    """Ansagen ohne Messung oder Grund und Messungen, deren Stichwort im Text fehlt."""
    ansagen = _ansagen(pfad)
    zeilen = ansagezeilen(ordner)
    liste = [
        f"{datei} [{gegner}]: „{text}“ ohne Messung in ansagen.json und ohne GEPRUEFT"
        for datei, gegner, text in zeilen
        if not _gemessen(gegner, text, ansagen) and not _geprueft(datei, text)
    ]
    alle = ansagezeilen(ordner, nur_muster=False)
    for a in ansagen:
        if not any(g == a["gegner"] and str(a["stichwort"]) in t for _, g, t in alle):
            liste.append(f"ansagen.json [{a['gegner']}]: Stichwort „{a['stichwort']}“ in keiner Ansage")
    return liste


def _geprueft(datei: str, text: str) -> bool:
    """Ist die Zeile mit Grund als passend eingetragen (Anfang des Textes genügt)?"""
    return any(d == datei and text.startswith(anfang) for d, anfang in GEPRUEFT)


def main() -> int:
    """Befunde ausgeben; Rückgabe 1, wenn es welche gibt."""
    liste = befunde()
    for befund in liste:
        print(befund)
    print(f"{len(ansagezeilen())} Ansagezeilen, {len(liste)} Befunde")
    return 1 if liste else 0


if __name__ == "__main__":
    sys.exit(main())
