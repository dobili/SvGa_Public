"""Annäherung: Wo bleibt der Held stehen, wenn er aus allen vier Richtungen an ein Möbel läuft?

Warum (Befund des Autors, 22.12.2026, Stehlampe im Wohnzimmer des Heldenhauses): Von unten kam der
Held so nah heran, dass er zu schweben schien. Eine grobe Maske der Szene sperrte nur die Kachel über
dem Lampenfuß; seine Füße standen 4 Pixel über der Unterkante des Fußes. Die Prüfung misst dasselbe an
jedem sperrenden Möbel jeder Karte.

Rechnung: alle vom Start erreichbaren Lagen des Fußkörpers (12 × 4 Pixel, engstelle.py, dieselbe
Kollision wie die App); gemessen wird, wo mindestens ``ANSTOSS`` seiner Zellen an Sperrzellen des
Möbels stoßen (wer nur mit einer Ecke streift, steht daneben), gegen die deckenden Pixel des Bildes in
seiner Form (Zuschnitt, Maßstab, Spiegelung, Drehung), quer nur in der Mitte des Fußes:
- ``unten`` (er kommt von unten): Unterkante der Füße minus Unterkante des Bildes. Üblich sind 4 bis
  6 Pixel; unter ``-SCHWEBT`` steht er sichtbar auf dem Möbel: Befund ``schwebt``.
- jede Richtung: Liegt im Umkreis von ``LUFT`` Pixeln um die Füße kein sichtbarer Pixel des Möbels,
  das ihn aufhält, ist es eine unsichtbare Wand: Befund ``luft``.
Beispiel: Stehlampe vorher unten -4 (schwebt), mit der Maske des Katalogs +4.

Nicht geprüft: Bilder auf der Bodenebene, Gebäude und begehbare Bauten (``OHNE_ARTEN``, Bilder mit
``teilbereiche`` oder ``boden_bereiche``: dort steht man auf Stufen und Absätzen), Bäume und Büsche
gegen ``luft`` (die Krone hat Lücken). Gewolltes steht mit Grund in ``GEPRUEFT``,
noch nicht geänderte Funde in ``OFFEN``.
Aufruf: ``python -m pipeline.abenteuer.annaeherung [--privat PRIVAT] [--json DATEI] [SZENE …]``
(braucht die Bilder des privaten Pakets und Pillow). Dauertest „0 Befunde“ mit SVGA_PRIVAT.
"""

import argparse
import json
import os
from collections import defaultdict
from dataclasses import asdict, dataclass
from pathlib import Path

from pipeline.abenteuer.annaeherung_geprueft import GEPRUEFT, OFFEN
from pipeline.abenteuer.deckrahmen import _bild
from pipeline.abenteuer.durchlass import gesperrte_zellen, startkacheln
from pipeline.abenteuer.engstelle import HELD, Laufgitter, erreichte_lagen
from pipeline.abenteuer.kartenbau import platziere
from pipeline.abenteuer.kollisionfein import ZP, Z, stueckzellen
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.objektform import formbild

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
OHNE_ARTEN = {
    "gebaeude",
    "gebaeude_teil",
    "haus",
    "buehne",
    "tribuene",
    "stollen",
    "treppe",
    "bruecke",
    "steg",
}
OHNE_LUFT = {"baum", "busch", "pflanze"}
FORM = ("drehung", "spiegeln", "massstab", "zuschnitt")
DECKEND = 160  # ab dieser Deckkraft zählt ein Pixel (Schatten liegen darunter)
ANSTOSS = 2  # von drei Zellen des Fußstreifens
SCHWEBT = 2
LUFT = 8
UMKREIS = 40
RAND_QUER = 2  # Pixel des Fußstreifens, die links und rechts nicht zählen
RICHTUNGEN = ("unten", "oben", "links", "rechts")

Zelle = tuple[int, int]


@dataclass(frozen=True)
class Messung:
    """Kleinster Abstand und größter leerer Umkreis (Pixel) eines Möbels in einer Richtung, je mit Lage."""

    szene: str
    bild: str
    feld: tuple[int, int]
    richtung: str
    kleinster: int
    lage_kleinster: Zelle
    groesster: int
    lage_groesster: Zelle

    def befund(self, art: str | None) -> str | None:
        """``schwebt``, ``luft`` oder None."""
        if self.richtung == "unten" and self.kleinster < -SCHWEBT:
            return "schwebt"
        return "luft" if self.groesster > LUFT and art not in OHNE_LUFT else None


class Bilder:
    """Deckende Pixel je Katalogbild und Form (Wahrheitsfeld je Zeile), nur einmal geladen."""

    def __init__(self, privat: Path, katalog: dict) -> None:
        self.privat, self.katalog = privat, katalog
        self.vorrat: dict[str, list[list[bool]] | None] = {}

    def deckend(self, stueck: dict) -> list[list[bool]] | None:
        form = {k: stueck[k] for k in FORM if k in stueck}
        schluessel = json.dumps([stueck["name"], form], sort_keys=True)
        if schluessel not in self.vorrat:
            bild = _bild(self.privat, self.katalog[stueck["name"]])
            if bild is not None:
                bild = formbild(bild, form).getchannel("A")
                b, h = bild.size
                roh = bild.tobytes()
                self.vorrat[schluessel] = [[a > DECKEND for a in roh[y * b : (y + 1) * b]] for y in range(h)]
            else:
                self.vorrat[schluessel] = None
        return self.vorrat[schluessel]


def _abstand(richtung: str, lage: Zelle, ort: Zelle, pixel: list[list[bool]]) -> int | None:
    """Abstand des Fußstreifens an ``lage`` (Zelle links oben) zum Bild an ``ort`` (Kartenpixel)."""
    links, oben = lage[0] * ZP - ort[0], lage[1] * ZP - ort[1]
    rechts, unten = links + HELD[0] * ZP, oben + HELD[1] * ZP
    hoehe, breite = len(pixel), len(pixel[0])
    if richtung in ("unten", "oben"):
        spalten = range(max(0, links + RAND_QUER), min(breite, rechts - RAND_QUER))
        zeilen = [y for y in range(hoehe) if any(pixel[y][x] for x in spalten)]
        if not zeilen:
            return None
        return unten - (zeilen[-1] + 1) if richtung == "unten" else zeilen[0] - unten
    zeilen = range(max(0, oben - RAND_QUER), min(hoehe, unten + RAND_QUER))
    spalten = [x for x in range(breite) if any(pixel[y][x] for y in zeilen)]
    if not spalten:
        return None
    return spalten[0] - rechts if richtung == "links" else links - (spalten[-1] + 1)


def _leerer_umkreis(lage: Zelle, ort: Zelle, pixel: list[list[bool]]) -> int:
    """Abstand (Pixel, größere der beiden Achsen) des Fußstreifens zum nächsten sichtbaren Pixel des
    Bildes, höchstens ``UMKREIS``. Beispiel: direkt neben dem Mast des Basketballkorbs → 1."""
    links, oben = lage[0] * ZP - ort[0], lage[1] * ZP - ort[1]
    rechts, unten = links + HELD[0] * ZP, oben + HELD[1] * ZP
    for rand in range(UMKREIS):
        for y in range(max(0, oben - rand), min(len(pixel), unten + rand)):
            if any(pixel[y][max(0, links - rand) : max(0, rechts + rand)]):
                return rand
    return UMKREIS


def _lagen(richtung: str, zellen: set[Zelle], erreicht: set[Zelle]) -> set[Zelle]:
    """Die erreichten Lagen, die in ``richtung`` an den Zellen des Möbels anstoßen."""
    kb = HELD[0]
    lagen: set[Zelle] = set()
    for x, y in zellen:
        if richtung == "links":
            lagen.add((x - kb, y))
        elif richtung == "rechts":
            lagen.add((x + 1, y))
        else:
            dy = 1 if richtung == "unten" else -1
            for lx in range(x - kb + 1, x + 1):
                if sum((lx + i, y) in zellen for i in range(kb)) >= ANSTOSS:
                    lagen.add((lx, y + dy))
    return lagen & erreicht


def _messe_stueck(stueck: dict, pixel: list[list[bool]], erreicht: set[Zelle]) -> dict[str, list]:
    """Je Richtung die Liste (Abstand, leerer Umkreis, Lage)."""
    ort = (int(stueck["x"]), int(stueck["y"]))
    zellen = stueckzellen(stueck)
    werte: dict[str, list] = defaultdict(list)
    for richtung in RICHTUNGEN:
        for lage in _lagen(richtung, zellen, erreicht):
            abstand = _abstand(richtung, lage, ort, pixel)
            if abstand is None:
                abstand = UMKREIS
            werte[richtung].append((abstand, _leerer_umkreis(lage, ort, pixel), lage))
    return werte


def messe_szene(name: str, szene: dict, katalog: dict, bilder: Bilder) -> list[Messung]:
    """Alle Messungen einer Szene."""
    gesetzt, _ = platziere(szene, katalog)
    gesperrt, (kb, kh) = gesperrte_zellen(szene, katalog)
    erreicht = erreichte_lagen(Laufgitter(gesperrt, kb * Z, kh * Z, HELD), HELD, startkacheln(szene))
    messungen = []
    for s in gesetzt:
        angabe = katalog[s["name"]]
        begehbar = (
            angabe.get("teilbereiche") or angabe.get("boden_bereiche") or angabe.get("ebene") == "boden"
        )
        if not s["kollision"] or begehbar or angabe.get("art") in OHNE_ARTEN:
            continue
        pixel = bilder.deckend(s)
        if not pixel:
            continue
        for richtung, werte in _messe_stueck(s, pixel, erreicht).items():
            klein = min((abstand, lage) for abstand, _, lage in werte)
            gross = max((umkreis, lage) for _, umkreis, lage in werte)
            feld = (int(s["x"] // 16), int(s["y"] // 16))
            messungen.append(Messung(name, s["name"], feld, richtung, *klein, *gross))
    return messungen


def pruefe(
    privat: Path, namen: list[str] | None = None, mit_geprueften: bool = False
) -> list[tuple[str, Messung]]:
    """(Art, Messung) aller Befunde ohne GEPRUEFT und OFFEN (oder mit ihnen, für den Test)."""
    katalog = lade_moebel()
    bilder = Bilder(privat, katalog)
    befunde = []
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        if not szene.get("objekte") or (namen and pfad.stem not in namen):
            continue
        for m in messe_szene(pfad.stem, szene, katalog, bilder):
            art = m.befund(katalog[m.bild].get("art"))
            if art and (mit_geprueften or (m.bild, art) not in GEPRUEFT | OFFEN):
                befunde.append((art, m))
    return befunde


def main() -> int:
    teiler = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teiler.add_argument("szenen", nargs="*")
    teiler.add_argument("--privat", type=Path, default=os.environ.get("SVGA_PRIVAT"))
    teiler.add_argument("--json", type=Path)
    args = teiler.parse_args()
    if not args.privat:
        teiler.error("braucht --privat oder SVGA_PRIVAT")
    befunde = pruefe(Path(args.privat), args.szenen)
    for art, m in befunde:
        wert, lage = (m.kleinster, m.lage_kleinster) if art == "schwebt" else (m.groesster, m.lage_groesster)
        print(f"{art:8} {m.szene}: {m.bild} {m.feld} von {m.richtung}, {wert} px, Lage {lage}")
    if args.json:
        args.json.write_text(json.dumps([{"art": a, **asdict(m)} for a, m in befunde]), encoding="utf-8")
    print(f"{len(befunde)} Befunde")
    return 1 if befunde else 0


if __name__ == "__main__":
    raise SystemExit(main())
