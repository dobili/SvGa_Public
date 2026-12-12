"""Hängen Wandobjekte an einer Wand? (Befunde des Autors 9.12.2026, Spieltest Nr. 2 und 11)

Warum: Der Autor fand eine Tür, die mitten im Raum stand (zwei Gebäude), und eine Garderobe mit Jacke
und Hut, die in der Luft hing, ohne Wand dahinter. Solche Bilder sind von vorn gezeichnet: Sie
brauchen eine Nordwand (oder die Südwand bei Türen nach draußen), an der ihre Oberkante sitzt.
Regel: In Innenräumen liegt die sichtbare Oberkante jedes Wandobjekts (Arten in ``WANDARTEN``, dazu
Namen nach ``WANDNAME``) in einer Wandkachel (``#`` im Raster: Krone oder Wandfläche). Gemessen in der
Mitte des deckenden Teils (deckrahmen.py) und 2 px unter seiner Oberkante (eine Pixelzeile Rand
zählt nicht). Liegt sie auf dem Boden, steht das Bild frei im Raum: Befund. Türen sitzen oft in einer
Öffnung der Wand (Südtür in der Lücke der Südwand, ``.`` zwischen ``#``): Bei Türen genügt deshalb
auch, dass Ober- oder Unterkante in der Wand oder in einer Wandöffnung liegt (links oder rechts Wand).
Eine Tür in der Nordwand endet unten mit der Wand: Reicht ihre sichtbare Unterkante mehr als
``TUER_SPIEL`` Pixel auf den Boden, steht sie vor der Wand im Raum (Foto 01_tuer_b: eine Kachel tiefer).
Dasselbe gilt für alles, was an der Nordwand hängt (Funde von S2, 9.12.2026: Garderobe in der Feuerwache
eine Kachel zu tief, Rahmen 5 bis 6 px unter der Wand).
Eingaben: Szenen inhalte/abenteuer/szenen/*.json, Katalog, deckende Bildränder.
Ausgabe: Befunde mit Szene, Möbel, Feld; Ausnahmen mit Grund in ``AUSNAHMEN``.
Aufruf: ``python -m pipeline.abenteuer.wandobjekte [--alle]``. Dauertest „0 Befunde“
(pipeline/tests/test_abenteuer_wandobjekte.py).
Sonderfälle: Außenkarten zählen nicht (Türen sitzen dort in Fassaden). Objekte mit ``auf`` liegen auf
einer Unterlage (Bilderrahmen auf der Kommode) und zählen nicht.
"""

import argparse
import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.deckrahmen import rahmen_von
from pipeline.abenteuer.kartenbau import WAND, K, platziere, raster
from pipeline.abenteuer.moebelliste import lade_moebel

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
WANDARTEN = {"tuer", "bild", "garderobe", "spiegel", "plakat", "wandschmuck", "wandregal", "tafel"}
WANDNAME = re.compile(r"garderobe|wandregal|wandspiegel|wandhaken", re.I)
RAND = 2  # so weit unter der sichtbaren Oberkante wird gemessen
TUER_LUECKE = 2  # so viele Kacheln neben einer Tür darf die Wand der Öffnung entfernt sein
TUER_SPIEL = 4  # so weit darf eine Nordtür oder ein Wandbild unten auf den Boden reichen (Schwelle, Schatten)
# (Szenenanfang, Möbel) → Grund.
_ZU_HOCH = "höher als die Wandfläche (34 bis 36 px auf 32 px): ragt 4 bis 5 px auf die Lippe oder den Boden"
AUSNAHMEN: dict[tuple[str, str], str] = {
    ("capital-arena-halle", "ca27TurniertafelGross"): _ZU_HOCH,
    ("capital-arena-ubahnhof", "ci8GraffitiSchrift"): _ZU_HOCH,
    ("capital-arena-ubahnhof", "ci8GraffitiBlume"): _ZU_HOCH,
}


@dataclass
class Befund:
    """Ein Wandobjekt, dessen Oberkante nicht an einer Wand liegt."""

    szene: str
    moebel: str
    feld: list | None

    def text(self) -> str:
        return f"{self.szene}: {self.moebel} {self.feld} hängt nicht an einer Wand"


def _tuerplatz(zeilen: list[str], spalten: range, reihen: tuple[int, int]) -> bool:
    """Tür in der Wand oder in einer Wandöffnung: In ihrer Reihe liegt Wand neben ihren Spalten (bis
    TUER_LUECKE Kacheln, so zählt auch die mittlere von drei einzelnen Türen in einer Öffnung)."""
    weit = range(spalten.start - TUER_LUECKE, spalten.stop + TUER_LUECKE)
    return any(_wand(zeilen, (x, y)) for y in reihen for x in weit)


def ueber_boden(zeilen: list[str], oben: tuple[int, int], unterkante: float) -> float:
    """Wie weit eine Tür, deren Oberkante in der Nordwand sitzt, unter die Wand auf den Boden reicht."""
    x, y = oben
    while _wand(zeilen, (x, y)):
        y += 1
    return unterkante - y * K


def ist_wandobjekt(name: str, angabe: dict) -> bool:
    """Gehört das Bild an eine Wand (Art oder Name)? Der Name zählt nur ohne stehende Art: Ein
    Garderobenschrank (Art „schrank“) steht auf dem Boden."""
    art = angabe.get("art")
    return art in WANDARTEN or (art in (None, "deko") and bool(WANDNAME.search(name)))


def kanten(stueck: dict, angabe: dict, rahmen: tuple) -> tuple[tuple[int, int], tuple[int, int]]:
    """Kacheln unter der Mitte der sichtbaren Ober- und über der Unterkante (je 2 px nach innen)."""
    links, oben, rechts, unten = rahmen
    sx, sy = stueck["breite"] / angabe["breite"], stueck["hoehe"] / angabe["hoehe"]
    x = int((stueck["x"] + (links + rechts) / 2 * sx) // K)
    return (x, int((stueck["y"] + oben * sy + RAND) // K)), (x, int((stueck["y"] + unten * sy - RAND) // K))


def _wand(zeilen: list[str], feld: tuple[int, int]) -> bool:
    x, y = feld
    return 0 <= y < len(zeilen) and 0 <= x < len(zeilen[y]) and zeilen[y][x] == WAND


def ausgenommen(szene: str, moebel: str) -> bool:
    """Steht die Stelle mit Grund in AUSNAHMEN?"""
    return any(szene.startswith(a) and moebel == m for a, m in AUSNAHMEN)


def pruefe_szene(name: str, szene: dict, katalog: dict, rahmen: dict) -> list[Befund]:
    """Befunde einer Innenszene (außen: keine)."""
    if szene.get("art") != "innen":
        return []
    zeilen = raster(szene)
    objekte = szene.get("objekte", [])
    eintraege = {o.get("id", f"{o['moebel']}@{i}"): o for i, o in enumerate(objekte)}
    befunde = []
    for stueck in platziere(szene, katalog)[0]:
        angabe, eintrag = katalog[stueck["name"]], eintraege.get(stueck["id"], {})
        if "auf" in eintrag or not ist_wandobjekt(stueck["name"], angabe):
            continue
        rand = rahmen_von(stueck["name"], angabe, rahmen)
        oben, unten = kanten(stueck, angabe, rand)
        tuer = angabe.get("art") == "tuer"
        spalten = range(int(stueck["x"] // K), int((stueck["x"] + stueck["breite"] - 1) // K) + 1)
        auf_wand = _wand(zeilen, oben) or (tuer and _tuerplatz(zeilen, spalten, (oben[1], unten[1])))
        if _wand(zeilen, oben) and not _wand(zeilen, unten):
            unterkante = stueck["y"] + rand[3] * stueck["hoehe"] / angabe["hoehe"]
            auf_wand = ueber_boden(zeilen, oben, unterkante) <= TUER_SPIEL
        # Seitentür in der linken oder rechten Wand (Diner, 12.12.2026): steht in der Öffnung der
        # Seitenwand und reicht deshalb bis auf die Bodenreihe der Öffnung.
        seitenwand = spalten.start == 0 or spalten.stop - 1 == len(zeilen[0]) - 1
        auf_wand = auf_wand or (tuer and seitenwand and _wand(zeilen, oben))
        if not auf_wand and not ausgenommen(name, stueck["name"]):
            befunde.append(Befund(name, stueck["name"], eintrag.get("feld")))
    return befunde


def pruefe() -> list[Befund]:
    """Alle Befunde über alle Szenen."""
    katalog, rahmen = lade_moebel(), lade_rahmen()
    befunde: list[Befund] = []
    for pfad in sorted(SZENEN.glob("*.json")):
        befunde += pruefe_szene(pfad.stem, json.loads(pfad.read_text(encoding="utf-8")), katalog, rahmen)
    return befunde


def main() -> int:
    """Befunde drucken (``--alle``: ohne Kürzung)."""
    teile = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teile.add_argument("--alle", action="store_true", help="alle Befunde drucken")
    befunde = pruefe()
    for b in befunde if teile.parse_args().alle else befunde[:40]:
        print(b.text())
    print(f"{len(befunde)} Befunde")
    return 0


if __name__ == "__main__":
    sys.exit(main())
