"""Ort nach dem Zeitsprung: Steht der Held danach dort, wo die Erzählung endet?

Zweck: Geht jeden Dialog von seiner Karte aus durch und vergleicht nach einem Zeitsprung den zuletzt
erzählten Ort („fahrt ihr nach Hause“, „in der Turnhalle“) mit der Karte, auf der es weitergeht (Ziel von
``reise``, sonst die Karte des Dialogs).
Warum (Befund des Autors, 25.12.2026): Nach Weihnachten und Silvester stand der Held wieder auf der Brücke
in Ironwood, ohne dass die Erzählung ihn dorthin brachte. Grundsatz des Autors: Man landet dort, wo die
Erzählung endet.
Zeitsprung: eine Zeile mit ``#uhr:ZIEL+N`` (N Tage später) oder mit Uhr und Szenenbild (Bildfolge).
Befunde:
- ``ort``: Der zuletzt erzählte Ort passt nicht zur Karte, auf der es weitergeht.
- ``ohne_ort``: Nach einem Sprung über Tage nennt keine Zeile einen Ort; der Leser muss raten. Entweder
  den Ort erzählen oder den Knoten mit Grund in GEPRUEFT eintragen.
Eingaben: orte.json, gebaute Karten, inhalte/abenteuer/dialoge/de/*.ink. Ausgabe: Befunde je Zeile.
Aufruf: python -m pipeline.abenteuer.zeitsprungort [--alle]
Dauertest: pipeline/tests/test_abenteuer_zeitsprungort.py, „0 Befunde“.
"""

import re
import sys
from collections import deque
from dataclasses import dataclass
from functools import cache
from pathlib import Path

from .anwesenheit import lade_welt
from .inkfluss import Fluss, lies
from .zeitbruecken import lade

DATEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"

# Zeitbrücken ohne feste Karte beginnen, wo der Held gerade ist.
UEBERALL = "irgendwo"
TAGE = re.compile(r"#uhr:\w+\+\d")
BILDFOLGE = re.compile(r"(?=.*#uhr:)(?=.*#szenenbild:(?!aus\b))")
REISE = re.compile(r'reise\("([\w.]+)"')
STAEDTE = {
    "Maple Falls": "mapleFalls",
    "Cedar Creek": "cedarCreek",
    "Riverton": "riverton",
    "Ironwood": "ironwood",
    "Lockport": "lockport",
    "Silicon Bay": "siliconBay",
    "Port Delacroix": "portDelacroix",
    "Desert Springs": "desertSprings",
    "Summit City": "summitCity",
    "Crossroads": "crossroads",
    "Ghost Town": "ghostTown",
}
# Muster im Satz → Anfang der Kartenkennung, auf der es danach weitergehen darf.
ORTE: tuple[tuple[re.Pattern[str], str], ...] = (
    (re.compile(r"\b(?:nach|zu) Hause\b|\bheim[.,]"), "mapleFalls"),
    (re.compile(r"\bin (?:der|die) Turnhalle\b"), "portDelacroix.turnhalle"),
    (re.compile(r"\b(?:in|riecht) (?:der|die) Kantine\b"), "ironwood.kantine"),
    (re.compile(r"\bist die Akademie\b"), "siliconBay.akademie"),
    (re.compile(r"\bim Saloon\b|\bhat Mr\. Pruitt den Saloon\b"), "ghostTown.saloon"),
    (re.compile(r"\bdraußen am Brunnen\b"), "siliconBay.aussen"),
    (
        re.compile(r"\bvor der Hütte\b|\bstellt Ward die Schneeschuhe in der Hütte an den Kamin\b"),
        "summitCity.huette",
    ),
    (re.compile(r"\bstehst du wieder am Bahnhof\b"), "desertSprings.aussen"),
    (re.compile(r"\bDas Camp liegt zwischen den Bäumen\b"), "pinewoodCamp.aussen"),
    *(
        (re.compile(rf"\b(?:in|nach|zurück nach) {name}\b(?! fahrt| fährt)"), ort)
        for name, ort in STAEDTE.items()
    ),
)

# „Prüfung:Datei.Knoten@Karte“ → Grund, warum die Stelle passt.
GEPRUEFT: dict[str, str] = {
    "ohne_ort:ghost-town-aussen.nacht_ambrose@ghostTown.aussen": (
        "Tag in Ghost Town als Bildfolge (Friedhof, Schmiede, Gehsteig); abends auf demselben Gehsteig"
    ),
    "ohne_ort:ghost-town-aussen.weg_capital@ghostTown.aussen": (
        "Dialog des Übergangs am Ortsrand: „Ihr nehmt den Weg am See entlang“, danach führt er ans Seeufer"
    ),
    "ohne_ort:ironwood-kantine.mama_ankunft@ironwood.kantine": (
        "Fahrt nach Ironwood; die nächsten Zeilen zeigen die Kantine (Ofen, Hank, Priya, Mama in der Tür)"
    ),
    "ohne_ort:maple-falls-aussen.angeln_einladung@mapleFalls.aussen": (
        "Juno klingelt am Haus in Maple Falls; der Dialog beginnt und endet auf dieser Straße"
    ),
    "ohne_ort:maple-falls-aussen.angeln_einladung@riverton.aussen": (
        "Danach fahren beide mit dem Rad los (juno_fahrrad); die Fahrt endet erzählt in Riverton"
    ),
    "ohne_ort:maple-falls-aussen.lily_samstag@mapleFalls.aussen": (
        "Lilys Kreidebrett liegt auf der Straße, auf der {held} sie angesprochen hat"
    ),
    "ohne_ort:maple-falls-wohnzimmer.mama_fahrt@ironwood.kantine": (
        "Die Wahl heißt „Am Samstag mit Mama nach Ironwood fahren“; die Kantine beginnt mit der Fahrt"
    ),
    "ohne_ort:maple-falls-wohnzimmer.mama_foto@mapleFalls.wohnzimmer": (
        "{held} geht nach oben, Mama kommt am nächsten Nachmittag in dieselbe Küche"
    ),
    "ohne_ort:port-delacroix-aussen.fahrplan_wueste@wegDelacroixDesert.canyonpfad": (
        "der Satz endet am Canyon, und dort steigt der Held auch aus (Fahrplan, 25.12.2026)"
    ),
    "ohne_ort:port-delacroix-aussen.wuestenzug@portDelacroix.aussen": (
        "Dialog des Übergangs am Bahnsteig: „bis er am Canyon hält“, danach führt er an den Canyon"
    ),
    "ohne_ort:riverton-pavillon.slick_clubkampf@riverton.pavillon": (
        "Der Regen trommelt aufs Blechdach des Pavillons, auf dem {held} mit Slick spricht"
    ),
    "ohne_ort:summit-city-huette.victor_krise@summitCity.huette": (
        "Nächster Tag in Wards Hütte, in der {held} die Woche verbringt (ward_woche)"
    ),
    "ohne_ort:summit-city-huette.ward_laurie@summitCity.huette": (
        "Nächster Morgen in Wards Hütte; zwei Zeilen später „quer durch die Hütte“"
    ),
    "ohne_ort:weg-crossroads-pinewood.greta_warten@wegCrossroadsPinewood.huetten": (
        "„Du schläfst in der Hütte … und bist am Abend darauf zurück“: Gretas Hütte, dieselbe Karte"
    ),
    "ohne_ort:weg-silicon-delacroix.bug_fahrt@wegSiliconDelacroix.deich": (
        "Überfahrt; die Zeilen danach erzählen die Ankunft am Deich von Port Delacroix"
    ),
    "ohne_ort:weg-silicon-delacroix.bug_fahrt@wegSiliconDelacroix.faehre": (
        "Überfahrt: {held} bleibt auf dem Deck, bis die Fähre anlegt"
    ),
    "ohne_ort:weg-silicon-delacroix.rueckfahrt@siliconBay.hafen": (
        "Die nächste Zeile nennt die Glastürme von Silicon Bay, dort legt die Fähre an"
    ),
    "ohne_ort:capital-arena-aussen.abschied_ende@mapleFalls.zimmer": (
        "Heimkehr vor eurem Haus; die Reise führt ins Zimmer darin, und der Eingang erzählt gleich weiter"
    ),
    "ort:maple-falls-dachboden.epilog@mapleFalls.dachboden": (
        "Der Epilog blendet kurz zu Frau Lin in Silicon Bay; {held} steht zu Hause und wählt den Dachboden"
    ),
    "ort:maple-falls-wohnzimmer.aufbruch_morgen@mapleFalls.wohnzimmer": (
        "Wegweisung: Juno wartet am Park; {held} steht am Freitagmorgen in der Küche"
    ),
    "ort:pinewood-camp-aussen.lagerfeuer_abend@pinewoodCamp.aussen": (
        "Erinnerung an die Sternennacht in Cedar Creek, erzählt am Feuer im Camp"
    ),
    "ort:silicon-bay-aussen.hotel_nacht@siliconBay.aussen": (
        "Mamas Anruf aus Port Delacroix; {held} steht am Morgen an der Glasbrücke in Silicon Bay"
    ),
}


@dataclass(frozen=True)
class Befund:
    """Ein Befund: Prüfung, Knoten des Sprungs, Karte danach und die Zeile."""

    art: str
    stelle: str
    karte: str
    text: str

    @property
    def schluessel(self) -> str:
        """Kennung für GEPRUEFT. Beispiel: „ohne_ort:ironwood-aussen.weihnachten_folge@ironwood.aussen“."""
        return f"{self.art}:{self.stelle}@{self.karte}"


def erzaehlter_ort(text: str) -> str | None:
    """Der letzte Ort, den der Satz als Ziel oder Aufenthalt nennt (Anfang der Kartenkennung).

    Beispiel: „Neun Tage nach Ironwood fahrt ihr nach Hause.“ → „mapleFalls“; ohne Ort → None.
    """
    treffer = [(m.start(), ort) for muster, ort in ORTE for m in muster.finditer(text)]
    return max(treffer)[1] if treffer else None


@dataclass(frozen=True)
class _Stand:
    """Was der Pfad bis hierher erzählt hat: Knoten des Sprungs, über Tage, letzter Ort, letzte Zeile."""

    sprung: str = ""
    tage: bool = False
    ort: str | None = None
    text: str = ""


def _nach_zeile(stand: _Stand, datei: str, knoten: str, zeile: str) -> _Stand:
    """Der Stand nach einer Zeile; nur Erzählzeilen nennen den Aufenthalt, Figuren reden auch von anderswo."""
    if "#sprecher:erzaehler" not in zeile:
        return stand
    text = re.split(r"\s#\w+:", zeile)[0].strip()
    tage = bool(TAGE.search(zeile))
    if tage or BILDFOLGE.search(zeile):
        stand = _Stand(f"{datei}.{knoten}", stand.tage or tage, None, text)
    if stand.sprung and (ort := erzaehlter_ort(text)):
        return _Stand(stand.sprung, stand.tage, ort, text)
    return stand


def _urteil(stand: _Stand, karte: str) -> Befund | None:
    """Der Befund am Ende eines Pfads auf ``karte``, oder None."""
    if not stand.sprung:
        return None
    if stand.ort is None:
        return Befund("ohne_ort", stand.sprung, karte, stand.text) if stand.tage else None
    passt = karte == stand.ort or karte.startswith(stand.ort + ".")
    return None if passt else Befund("ort", stand.sprung, karte, stand.text)


def pruefe(fluss: Fluss, start: int, datei: str, karte: str) -> set[Befund]:
    """Alle Befunde der Pfade ab ``start``, wenn der Dialog auf ``karte`` beginnt."""
    befunde: set[Befund] = set()
    schlange, besucht = deque([(start, _Stand())]), set()
    while schlange:
        index, stand = schlange.popleft()
        if (index, stand) in besucht:
            continue
        besucht.add((index, stand))
        zeile = fluss.zeilen[index]
        stand = _nach_zeile(stand, datei, zeile.knoten, zeile.text)
        if m := REISE.search(zeile.text):
            ende, folgen = m[1], frozenset()
        else:
            ende, folgen = karte, fluss.nachfolger[index]
        if not folgen and (b := _urteil(stand, ende)):
            befunde.add(b)
        schlange.extend((n, stand) for n in folgen)
    return befunde


@cache
def alle(daten: Path = DATEN) -> tuple[Befund, ...]:
    """Befunde aller Dialoge auf allen Karten, auch die geprüften."""
    funde: set[Befund] = set()
    fluesse: dict[str, Fluss] = {}
    einstiege = {(dialog, karte) for dialog, karte, _ort in lade_welt(daten).einstiege}
    einstiege |= {(e["dialog"], e.get("karte") or UEBERALL) for e in lade()}
    for dialog, karte in sorted(einstiege):
        datei, _, knoten = dialog.partition(".")
        pfad = daten / "dialoge" / "de" / f"{datei}.ink"
        if datei not in fluesse and pfad.exists():
            fluesse[datei] = lies(pfad.read_text(encoding="utf-8"))
        start = fluesse[datei].namen.get((knoten,)) if datei in fluesse else None
        if start is not None:
            funde |= pruefe(fluesse[datei], start, datei, karte)
    return tuple(sorted(funde, key=lambda b: b.schluessel))


def befunde(daten: Path = DATEN) -> list[Befund]:
    """Befunde ohne die geprüften Stellen."""
    return [b for b in alle(daten) if b.schluessel not in GEPRUEFT]


def veraltete(daten: Path = DATEN) -> list[str]:
    """Einträge in GEPRUEFT, zu denen es keinen Befund mehr gibt."""
    return sorted(set(GEPRUEFT) - {b.schluessel for b in alle(daten)})


def main(argumente: list[str] | None = None) -> int:
    """Gibt die Befunde aus (mit --alle auch die geprüften); Rückgabewert 1, wenn es offene gibt."""
    offen = befunde()
    for b in alle() if "--alle" in (argumente if argumente is not None else sys.argv[1:]) else offen:
        print(f"{b.schluessel} „{b.text[:120]}“ {GEPRUEFT.get(b.schluessel, 'OFFEN')}")
    print(f"{len(offen)} Befunde")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main())
