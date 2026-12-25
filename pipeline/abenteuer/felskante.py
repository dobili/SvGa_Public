"""Seitenwände der Felsen: unterbrochen oder vor einer Südwand (Befund 13 des Autors, 10.12.2026).

Warum: Der Autor sah in den Wüstenkarten den schmalen, dunklen Felsstreifen der Seitenwand
(``klippenbild._seitenwaende``, Regel 10.74) an zwei falschen Stellen: einmal zufällig neben einer
Felswand, die man von Süden sieht und auf die man von oben schaut (Foto 12), einmal unterbrochen
statt durchgezogen, zwei Stücke versetzt mit einer Lücke dazwischen (Foto 13). Beides entsteht aus
dem Raster: Eine einzelne Spalte „#“ mit Boden links und rechts zeichnet der Kartenbauer als
Seitenkante. Ohne Prüfung fällt das erst auf dem Handy auf.

Regel (wie der Zeichner, ohne Pillow): Ein Feld trägt einen Seitenstreifen, wenn es Wand ist, nicht
in der Randspalte liegt, keine weiche Stufe ist (Boden darüber und daneben eine Wand, deren
Hinterkante höchstens ``WEICH_REIHEN`` Reihen höher liegt) und ``klippe.hochseite`` eine Seite nennt.
- ``unterbrochen``: Zwei Streifen in derselben oder der Nachbarspalte, mit höchstens ``LUECKE``
  Reihen Abstand übereinander, auch direkt aneinander (Canyonpfad (54, 21) über (53, 22), 25.12.2026:
  ein Versatz um ein Feld ohne Eckstück). Ein durchgezogener Streifen wäre richtig (Foto 13).
- ``leiste``: Eine einzelne Spalte „#“, mindestens zwei Reihen hoch, mit Boden links, rechts und
  darunter steht als dunkle Leiste mitten im Sand (das sichtbare Muster der Fotos 12 und 13).
- ``stummel``: Ein Streifen von nur einer Reihe, der unten in die Ecke einer tieferen Kante läuft
  (Absatz von zwei Reihen vor einem tieferen Band). Man sieht oben die Rundung der Ecke, darunter
  ein kurzes Stück Streifen: Die Felskante wirkt nicht bis ganz oben durchgezogen (Foto 11).
- ``endet_vor_plateau``: Der Streifen endet am Fuß einer oberen Felswand, statt neben ihr bis aufs
  Plateau zu laufen (Regel des Autors 13.12.2026, Foto 19; ``seitenkante.bis_zum_plateau``).
- ``vor_suedwand``: Der Streifen liegt direkt neben einem Feld einer Felswand von Süden (Rolle
  „kante“, „wand“ oder „fuss“ in ``klippenrolle``). Dort sieht man auf die Wand, nicht auf eine
  Seitenkante (Foto 12).
Ausnahmen stehen mit Grund in ``GEPRUEFT`` (Schlüssel „szene:x,y:art“).

Aufruf: ``python -m pipeline.abenteuer.felskante [--alle] [SZENE …]`` (Rückgabe 1 bei Befunden).
Dauertest: pipeline/tests/test_abenteuer_felskante.py (Obergrenze, die nur sinkt).
"""

import json
import sys
from dataclasses import dataclass

from pipeline.abenteuer.kartenbau import INHALTE
from pipeline.abenteuer.klippe import (
    HOEHE_STANDARD,
    REIHE_OBEN,
    REIHE_RAND,
    grasboden,
    hochseite,
    klippenfeld,
)
from pipeline.abenteuer.klippenrolle import WAND, rolle
from pipeline.abenteuer.seitenkante import bis_zum_plateau, schraege_seitenkanten

Feld = tuple[int, int]
WEICH_REIHEN = 2  # wie felsbahn.WEICH_REIHEN: so hoch darf eine weiche Stufe sein
LUECKE = 2  # so viele Reihen Abstand zwischen zwei Streifen gelten als Unterbrechung
MINDESTLAENGE = 2  # so hoch muss jedes der beiden Stücke sein (sonst Stufe einer Schräge)
WANDROLLEN = frozenset({"kante", "wand", "fuss"})

# Probe 10.12.2026: Der Zeichner ließ den Streifen an diesen Stellen testweise weg; alle 68 Felskarten
# blieben pixelgleich (Felsplastik und Fuß decken ihn). Sichtbar ist dort der Umriss am Bandende.
PIXELGLEICH = "unsichtbar: Streifen weggelassen, Bild pixelgleich (Probe 10.12.2026)"

# „szene:x,y:art“ → Grund.
GEPRUEFT: dict[str, str] = {
    "weg-pinewood-ghost-canyonrand:142,19:vor_suedwand": PIXELGLEICH,
}


@dataclass(frozen=True)
class Befund:
    """Ein Seitenstreifen an falscher Stelle."""

    szene: str
    feld: Feld
    art: str
    grund: str

    @property
    def schluessel(self) -> str:
        return f"{self.szene}:{self.feld[0]},{self.feld[1]}:{self.art}"

    def __str__(self) -> str:
        return f"{self.art:<13}{self.szene}: {self.feld[0]},{self.feld[1]}: {self.grund}"


def weiche_stufe(zeilen: list[str], x: int, y: int) -> bool:
    """Ob die Hinterkante hier als schräge Linie läuft (``felsdecke``), also kein Streifen steht.

    Entweder liegt Boden darüber und daneben eine höchstens ``WEICH_REIHEN`` höhere Hinterkante, oder das
    Feld gehört zur höheren Seite einer solchen Stufe (Canyonpfad (139, 18) und (139, 19), 25.12.2026:
    Neben der schrägen Linie stand noch ein Stück Streifen).
    """
    if y == 0:
        return False
    if zeilen[y - 1][x] != WAND:
        for n in (x - 1, x + 1):
            hoehe = 0
            while y - hoehe >= 0 and zeilen[y - hoehe][n] == WAND:
                hoehe += 1
            if 0 < hoehe <= WEICH_REIHEN and y - hoehe >= 0:
                return True
    return _hohe_seite_weicher_stufe(zeilen, x, y)


def _hohe_seite_weicher_stufe(zeilen: list[str], x: int, y: int) -> bool:
    """Ob (x, y) über einer höchstens ``WEICH_REIHEN`` tieferen Hinterkante im Nachbarfeld liegt."""
    oben = y
    while oben > 0 and zeilen[oben - 1][x] == WAND:
        oben -= 1
    for n in (x - 1, x + 1):
        tiefer = next((t for t in range(y, len(zeilen)) if zeilen[t][n] == WAND), None)
        if tiefer is None or tiefer == y or oben == 0 or tiefer - oben > WEICH_REIHEN:
            continue
        frei = all(zeilen[t][n] != WAND for t in range(oben, tiefer))
        dach = rolle(zeilen, n, tiefer) is None and rolle(zeilen, x, oben) is None
        if frei and dach and zeilen[tiefer][x] == WAND:
            return True
    return False


def randstueck(zeilen: list[str], x: int, y: int, seite: str) -> bool:
    """Ein einzelnes Feld Seitenkante in Reihe 0, unter dem sich die Hochfläche zur tiefen Seite verbreitert.

    Es stünde als kurzer Pfosten am oberen Kartenrand im Gras und stieße an nichts an (Park Maple Falls,
    (28, 0) und (35, 0), Durchsicht 25.12.2026); der Zeichner lässt es weg.
    """
    tief = x + 1 if seite == "links" else x - 1
    return y == 0 and len(zeilen) > 1 and zeilen[1][x] == WAND and zeilen[1][tief] == WAND


def streifen(zeilen: list[str], szene: dict | None = None) -> dict[Feld, str]:
    """Felder mit Seitenstreifen und die Seite der Hochfläche („links“ oder „rechts“).

    Genau wie ``klippenbild._seitenwaende``: dazu die Kachel der Kante (nur obere Fläche oder Rand
    tragen den Streifen) und die Seitenkanten mit schrägem Fuß (``seitenkante``).
    """
    szene = szene or {}
    gras, hoehe = grasboden(szene), int(szene.get("klippenhoehe", HOEHE_STANDARD))
    schraeg = schraege_seitenkanten(zeilen)
    ergebnis = {}
    for y, zeile in enumerate(zeilen):
        for x, zeichen in enumerate(zeile):
            if zeichen != WAND or not 0 < x < len(zeile) - 1 or weiche_stufe(zeilen, x, y):
                continue
            seite = hochseite(zeilen, x, y) or schraeg.get((x, y))
            if seite and randstueck(zeilen, x, y, seite):
                continue
            feld = klippenfeld(zeilen, x, y, gras, hoehe) if seite else None
            feld = (feld[0], REIHE_OBEN) if feld and (x, y) in schraeg else feld
            if feld is not None and feld[1] in (REIHE_OBEN, REIHE_RAND):
                ergebnis[(x, y)] = seite
                # Neben einer oberen Felswand bis aufs Plateau (wie der Zeichner, Foto 19, 13.12.2026).
                for weiter in bis_zum_plateau(zeilen, x, y, seite) if (x, y - 1) not in schraeg else []:
                    ergebnis[weiter] = seite
    return ergebnis


def endet_vor_plateau(zeilen: list[str], felder: dict[Feld, str]) -> list[Feld]:
    """Oberste Streifenfelder, über denen neben einer oberen Felswand kein Streifen weiterläuft.

    Regel des Autors (13.12.2026, Foto 19): Die Seitenkante reicht von der unteren Felswand bis aufs
    Plateau über der oberen Felswand. Wächter für Zeichner und Raster: 0 im Dauertest.
    """
    return [
        (x, oben)
        for x, oben, _ in laeufe(felder)
        if any(f not in felder for f in bis_zum_plateau(zeilen, x, oben, felder[(x, oben)]))
    ]


def laeufe(felder: dict[Feld, str]) -> list[tuple[int, int, int]]:
    """Senkrechte Läufe der Streifen: (Spalte, oberste Reihe, unterste Reihe)."""
    liste = []
    for x, y in sorted(felder, key=lambda f: (f[0], f[1])):
        if liste and liste[-1][0] == x and liste[-1][2] == y - 1:
            liste[-1] = (x, liste[-1][1], y)
        else:
            liste.append((x, y, y))
    return liste


def unterbrochen(felder: dict[Feld, str]) -> list[Feld]:
    """Anfänge von Läufen, die einen Lauf darüber mit kleiner Lücke fortsetzen."""
    funde = []
    alle = laeufe(felder)
    for x, oben, unten in alle:
        for x2, oben2, unten2 in alle:
            # Stufen einer schrägen Seitenkante (je ein Feld) sind gewollt; unterbrochen ist eine
            # Wand erst, wenn beide Stücke mindestens MINDESTLAENGE Reihen hoch sind (Foto 13).
            lang = min(unten - oben, unten2 - oben2) + 1 >= MINDESTLAENGE
            if lang and abs(x2 - x) <= 1 and 0 <= oben - unten2 - 1 <= LUECKE:
                funde.append((x, oben))
                break
    return funde


def vor_suedwand(zeilen: list[str], felder: dict[Feld, str], hoehe: int = HOEHE_STANDARD) -> list[Feld]:
    """Streifenfelder, deren Nachbar auf der Hochseite eine Felswand von Süden ist (Kantenhöhe der Szene)."""
    funde = []
    for (x, y), seite in felder.items():
        nachbar = x - 1 if seite == "links" else x + 1
        # Liegt auch auf der Bodenseite eine Felswand, läuft die Kante bis aufs Plateau (Foto 19).
        tief = x + 1 if seite == "links" else x - 1
        bis_plateau = rolle(zeilen, tief, y, hoehe) in WANDROLLEN
        if (
            rolle(zeilen, nachbar, y, hoehe) in WANDROLLEN
            and rolle(zeilen, x, y, hoehe) is None
            and not bis_plateau
        ):
            funde.append((x, y))
    return funde


def leisten(zeilen: list[str]) -> list[Feld]:
    """Frei stehende Felsleisten: eine Spalte „#“, mindestens ``MINDESTLAENGE`` Reihen hoch, mit
    Boden links und rechts und unten Boden statt Wand (Fotos 12 und 13: dunkle Leiste mitten im
    Sand). Ausgabe: oberstes Feld je Leiste. Beispiel: Canyonpfad bis 10.12.2026, Pfosten neben
    der Treppe (28, 13) bis (28, 16).
    """
    funde = []
    breite = len(zeilen[0]) if zeilen else 0
    for x in range(1, breite - 1):
        y = 0
        while y < len(zeilen):
            if zeilen[y][x] == WAND and zeilen[y][x - 1] != WAND and zeilen[y][x + 1] != WAND:
                oben = y
                while (
                    y < len(zeilen)
                    and zeilen[y][x] == WAND
                    and WAND not in (zeilen[y][x - 1], zeilen[y][x + 1])
                ):
                    y += 1
                frei_unten = y < len(zeilen) and zeilen[y][x] != WAND
                if frei_unten and y - oben >= MINDESTLAENGE:
                    funde.append((x, oben))
            else:
                y += 1
    return funde


def stummel(zeilen: list[str], felder: dict[Feld, str]) -> list[Feld]:
    """Streifen von einer Reihe, unter dem und schräg darunter auf der Bodenseite Wand liegt.

    Foto 11 (Canyonpfad bis 10.12.2026, (26, 23)): Absatz x 24 bis 26 in Reihe 22 und 23 vor dem
    Band ab Reihe 24; gezeichnet wird oben die Ecke, darunter ein Streifen von einer Reihe. Ein
    Lauf von zwei Reihen und mehr ist eine Wand; Stummel an einer Wand von Süden (darunter Boden)
    sind die obere Fläche einer Felsstufe und bleiben.
    """
    funde = []
    for x, oben, unten in laeufe(felder):
        boden = x + 1 if felder[(x, oben)] == "links" else x - 1
        # In Reihe 0 läuft die Wand über den Kartenrand weiter; dort ist der Lauf nicht zu Ende.
        if oben == 0 or unten - oben + 1 >= MINDESTLAENGE or unten + 1 >= len(zeilen):
            continue
        if zeilen[unten + 1][x] == WAND and zeilen[unten + 1][boden] == WAND:
            funde.append((x, oben))
    return funde


def pruefe_szene(name: str, szene: dict) -> list[Befund]:
    """Befunde einer Außenkarte mit Felsen."""
    zeilen = szene.get("raster", [])
    if szene.get("art") != "aussen" or szene.get("kante") != "klippe" or not zeilen:
        return []
    felder = streifen(zeilen, szene)
    befunde = [
        Befund(name, f, "unterbrochen", "Seitenwand bricht ab und setzt versetzt wieder an (durchziehen)")
        for f in unterbrochen(felder)
    ]
    befunde += [
        Befund(
            name,
            f,
            "leiste",
            "frei stehende Felsleiste mitten im Boden (entfernen oder an die Wand anschließen)",
        )
        for f in leisten(zeilen)
    ]
    befunde += [
        Befund(
            name, f, "stummel", "Seitenwand nur eine Reihe hoch über einer tieferen Kante (Absatz entfernen)"
        )
        for f in stummel(zeilen, felder)
    ]
    befunde += [
        Befund(name, f, "vor_suedwand", "Seitenwand neben einer Felswand, die man von oben sieht")
        for f in vor_suedwand(zeilen, felder, int(szene.get("klippenhoehe", HOEHE_STANDARD)))
    ]
    befunde += [
        Befund(
            name,
            f,
            "endet_vor_plateau",
            "Seitenkante endet neben der oberen Felswand (bis aufs Plateau ziehen)",
        )
        for f in endet_vor_plateau(zeilen, felder)
    ]
    return befunde


def alle_befunde(nur: list[str] | None = None) -> list[Befund]:
    """Alle Szenen (oder die genannten), ohne Filter nach GEPRUEFT."""
    befunde = []
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        if not nur or pfad.stem in nur:
            befunde += pruefe_szene(pfad.stem, json.loads(pfad.read_text(encoding="utf-8")))
    return befunde


def befunde(nur: list[str] | None = None) -> list[Befund]:
    """Offene Befunde (ohne die geprüften)."""
    return [b for b in alle_befunde(nur) if b.schluessel not in GEPRUEFT]


def main(argv: list[str]) -> int:
    """Befunde ausgeben; mit ``--alle`` auch die geprüften."""
    nur = [a for a in argv if not a.startswith("--")] or None
    liste = alle_befunde(nur)
    offen = [b for b in liste if b.schluessel not in GEPRUEFT]
    for b in liste if "--alle" in argv else offen:
        print(b)
    print(f"{len(offen)} offen, {len(liste) - len(offen)} geprüft")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
