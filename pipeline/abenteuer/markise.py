"""Waren am Marktstand liegen unter der Markise, nicht auf ihr (Befund des Autors, 2.1.2027).

Warum: Die Marktstände sind kleiner geworden, die Körbe darauf nicht im selben Maß; in Ironwood und
Silicon Bay ragte das Gemüse vor den Stoff der Markise. Die Markise hängt aber vorn über der Theke.

Regel: Jeder Stand mit Markise, auf dem Waren liegen (``auf``), hat die Markise als Teilbereich im
Katalog (``teilbereiche``, Streifen ab Oberkante 0 über die ganze Breite) mit einer Sortierlinie, die
vor den Waren liegt. Dann verdeckt sie, was unter sie reicht. Befunde:
- ``davor``: Eine Ware wird über die Markise gezeichnet. Schilder und Zettel (SCHILDER) hängen dort.
- ``versteckt``: Die Markise verdeckt mehr als HOECHSTENS der Ware; sie soll tiefer liegen.
- ``kante``: Eine Ware liegt auf dem Pfosten oder hängt über die Platte (PLATTEN; Befund des
  Autors, 2.1.2027: „teilweise Waren an den Seiten auf der Kante des Tresens“).
- ``ohne_markise``: Ein Stand mit Waren hat keinen solchen Teilbereich und steht nicht in OHNE_MARKISE.

Aufruf: ``python -m pipeline.abenteuer.markise``; Dauertest „0 Befunde“
(pipeline/tests/test_abenteuer_markise.py).
"""

import json
import sys

from pipeline.abenteuer.deckrahmen import ABLAGE
from pipeline.abenteuer.heldtiefe import app_tiefe, bildteile, in_welt
from pipeline.abenteuer.kartenbau import platziere
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.tuergroesse import INHALTE

STANDNAMEN = ("marktstand", "standgross", "bude", "gebaeckstand", "obstkarren", "marktkarren", "kioskstand")
SCHILDER = ("schild", "zettel", "plakat")
LUFT = 1.0  # Kartenpixel, um die eine Ware auf den Rand der Platte reichen darf
HOECHSTENS = 0.35  # Anteil der Warenhöhe, der unter der Markise verschwinden darf
#: Platte des Tresens je Stand in Bildpixeln (links, oben, rechts, unten), am vergrößerten Bild abgelesen.
PLATTEN = {
    "wg4Marktstand": (7, 40, 41, 52),
    "wg6StandGross": (8, 40, 72, 52),
    "rv5Marktstand": (6, 46, 74, 55),
}
OHNE_MARKISE = {
    "n6GluecksradBude": "Die Preise stehen vor der Rückwand, weit unter dem Dach (Jahrmarkt)",
}


def ist_stand(name: str) -> bool:
    """Ist das Möbel ein Verkaufsstand? Beispiel: wg4Marktstand → True."""
    return any(teil in name.lower() for teil in STANDNAMEN) and not ist_schild(name)


def ist_schild(name: str) -> bool:
    """Hängt das Ding absichtlich an Balken oder Markise? Beispiel: pw17SchildKiosk → True."""
    return any(teil in name.lower() for teil in SCHILDER)


def markise(stand: dict, angabe: dict):
    """Der Bildteil der Markise (Streifen ab der Oberkante), None ohne einen solchen Teilbereich."""
    return next((t for t in bildteile(stand, angabe) if t.linie and t.rechteck[:2] == (0, 0)), None)


def _waren(stand: dict, gesetzt: list[dict], namen: set[str]) -> list[dict]:
    """Was auf dem Stand liegt: laut Szene ``auf`` ihm (``namen``), Fußpunkt in seinem Bild, kein Schild."""
    links, oben = stand["x"], stand["y"]
    rechts, unten = links + stand["breite"], oben + stand["hoehe"]
    return [
        s
        for s in gesetzt
        if s["name"] in namen
        and not ist_schild(s["name"])
        and links <= s["x"] + s["breite"] / 2 < rechts
        and oben < s["y"] + s["hoehe"] < unten
    ]


def _deckend(ware: dict, katalog: dict, rahmen: dict) -> tuple[float, float, float, float]:
    """Das deckende Rechteck der Ware in Kartenpixeln (deckrahmen.json, mit ihrem Maßstab)."""
    angabe = katalog[ware["name"]]
    faktor = ware["breite"] / angabe["breite"]
    x0, y0, x1, y1 = rahmen.get(ware["name"], (0, 0, angabe["breite"], angabe["hoehe"]))
    x, y = ware["x"], ware["y"]
    return (x + x0 * faktor, y + y0 * faktor, x + x1 * faktor, y + y1 * faktor)


def neben_der_platte(stand: dict, angabe: dict, ware: tuple) -> bool:
    """Steht die Ware (deckendes Rechteck) nicht ganz auf der Platte? Ohne Eintrag in PLATTEN: nein.

    Beispiel: Kiste ganz links in Ironwood, 22 Pixel breit auf dem Pfosten → True."""
    platte = PLATTEN.get(stand["name"])
    if platte is None:
        return False
    faktor = stand["breite"] / angabe["breite"]
    x0, y0, x1, y1 = (n * faktor for n in platte)
    links, rechts = ware[0] - stand["x"], ware[2] - stand["x"]
    fuss = ware[3] - stand["y"]
    return links < x0 - LUFT or rechts > x1 + LUFT or not y0 <= fuss <= y1 + LUFT


def pruefe_stand(stand: dict, waren: list[dict], katalog: dict, rahmen: dict) -> list[str]:
    """Befunde eines Stands mit seinen Waren (alle in Kartenpixeln aus ``platziere``)."""
    if not waren or stand["name"] in OHNE_MARKISE:
        return []
    teil = markise(stand, katalog[stand["name"]])
    if teil is None:
        return [f"ohne_markise: {stand['name']} hat Waren, aber keinen Teilbereich für die Markise"]
    kante = in_welt(stand, teil)[3]
    befunde = []
    for ware in waren:
        deckend = _deckend(ware, katalog, rahmen)
        if neben_der_platte(stand, katalog[stand["name"]], deckend):
            befunde.append(f"kante: {ware['name']} liegt nicht ganz auf der Platte von {stand['name']}")
        darunter = (kante - deckend[1]) / (deckend[3] - deckend[1])
        if darunter <= 0:
            continue
        if app_tiefe(ware, katalog[ware["name"]]) >= teil.tiefe:
            befunde.append(f"davor: {ware['name']} ragt über die Markise von {stand['name']}")
        elif darunter > HOECHSTENS:
            befunde.append(f"versteckt: {ware['name']} liegt zu {darunter:.0%} unter der Markise")
    return befunde


def pruefe_szene(marke: str, szene: dict, katalog: dict) -> list[str]:
    """Alle Stände einer Szene; Beispiel: ironwood-aussen mit sechs Ständen → []."""
    if not any(ist_stand(o["moebel"]) for o in szene.get("objekte", [])):
        return []
    auf: dict[str, set[str]] = {}
    for o in szene["objekte"]:
        auf.setdefault(o.get("auf", ""), set()).add(o["moebel"])
    gesetzt, _ = platziere(szene, katalog)
    rahmen = json.loads(ABLAGE.read_text(encoding="utf-8"))
    namen = {o["moebel"]: set() for o in szene["objekte"]}
    for o in szene["objekte"]:
        namen[o["moebel"]] |= auf.get(o.get("id", "ohne Kennung"), set())
    return [
        f"{marke} ({s['x'] / 16:.0f},{s['y'] / 16:.0f}): {b}"
        for s in gesetzt
        if ist_stand(s["name"])
        for b in pruefe_stand(s, _waren(s, gesetzt, namen[s["name"]]), katalog, rahmen)
    ]


def pruefe() -> list[str]:
    """Alle Szenen in allen Fassungen."""
    katalog = lade_moebel()
    return [
        b
        for pfad in sorted((INHALTE / "szenen").glob("*.json"))
        for b in pruefe_szene(pfad.stem, json.loads(pfad.read_text(encoding="utf-8")), katalog)
    ]


def main() -> int:
    befunde = pruefe()
    print("\n".join([*befunde, f"{len(befunde)} Befunde"]))
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main())
