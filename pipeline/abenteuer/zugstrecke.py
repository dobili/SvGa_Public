"""Zugstrecke: Eine Reise mit dem Zug beginnt und endet nur, wo Gleise liegen.

Warum: Befund des Autors (22.12.2026): Maple Falls hat keine Schienen, trotzdem fuhr dort der Abendzug
ein, und Juno nahm mit den Rädern den Zug. Die Strecke endet in Cedar Creek am Prellbock.

Regel: Zu jedem ``reise("KARTE", …)`` gehören die Zeilen davor bis zur Wahl oder zum Kopf des Knotens. Es
ist eine Zugreise, wenn eine von ihnen ein Zugbild (``ZUGBILDER``) oder eine Zugroute (``#fahrzeug``) hat
oder vom fahrenden Zug erzählt.
Befunde: **ende**, wenn der Zielort kein Gleis hat und keine Zeile ein anderes Verkehrsmittel fürs letzte
Stück nennt; **anfang**, wenn die Karte des Dialogs kein Gleis hat und keine Zeile den Ort mit Gleis nennt,
in dem der Zug steht.
Grenze: Die Karte des Dialogs folgt aus dem Dateinamen (``riverton-aussen.ink`` → riverton.aussen).

Aufruf: ``python -m pipeline.abenteuer.zugstrecke [--alle]`` (alle Zugreisen); Rückgabe 1 bei Befunden.
Dauertest: pipeline/tests/test_abenteuer_zugstrecke.py. Abhängigkeiten: nur die Standardbibliothek.
"""

import json
import re
import sys
from pathlib import Path
from typing import NamedTuple

DATEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"
ZUGBILDER = frozenset({"nachtzug", "wuestenzug", "zugFahrrad", "zugRegen", "zugWueste"})
FAHREND = re.compile(
    r"\bDer (\w+)?[Zz]ug (rollt|ruckelt|fährt|hält|rattert|steht)|[Dd]er Zug schon|\b[Ii]m Zug\b"
)
ZUGROUTE = re.compile(r"#fahrzeug:\w*zug\w*>abfahrt")
SZENENBILD = re.compile(r"#szenenbild:(\w+)")
WEITER = re.compile(r"\b(Bus|Rad|Rädern|zu Fuß)\b")
REISE = re.compile(r'\breise\("([\w.]+)"')
KNOTEN = re.compile(r"^=== (?:function )?(\w+)")
WAHL = re.compile(r"^\s*[*+]")


class Zugreise(NamedTuple):
    """Eine Zugreise: Datei, Knoten, Zeile der Reise, Karten an beiden Enden und die Zeilen davor."""

    datei: str
    knoten: str
    zeile: int
    von: str
    nach: str
    text: tuple[str, ...]


def ist_zugzeile(zeile: str) -> bool:
    """Erzählt die Zeile von einer Zugfahrt? „… #szenenbild:zugRegen“ → True, „Zug drei“ → False."""
    bild = SZENENBILD.search(zeile)
    return bool((bild and bild[1] in ZUGBILDER) or ZUGROUTE.search(zeile) or FAHREND.search(zeile))


def zugreisen(datei: str, quelle: str, von: str) -> list[Zugreise]:
    """Alle Zugreisen einer Ink-Datei; ``von`` ist die Karte ihrer Dialoge."""
    knoten, davor, gefunden = "", [], []
    for nummer, zeile in enumerate(quelle.splitlines(), 1):
        if kopf := KNOTEN.match(zeile):
            knoten, davor = kopf[1], []
        elif WAHL.match(zeile):
            davor = []
        elif zeile.lstrip().startswith("//"):
            continue
        elif reise := REISE.search(zeile):
            if any(ist_zugzeile(z) for z in davor):
                gefunden.append(Zugreise(datei, knoten, nummer, von, reise[1], tuple(davor)))
        else:
            davor.append(zeile.strip())
    return gefunden


def befunde(reise: Zugreise, mit_gleis: dict[str, str]) -> list[str]:
    """Befunde einer Zugreise. ``mit_gleis``: Karten mit Gleis → Name ihres Orts.

    Beispiel: riverton.wohnwagen → mapleFalls.wohnzimmer ohne „Bus“ → ende.
    """
    text = " ".join(reise.text)
    wo = f"{reise.datei}.{reise.knoten} (Zeile {reise.zeile})"
    gefunden = []
    # In einem Ort mit Bahnhof geht es das letzte Stück zu Fuß (Riverton: Bahnhof → Pavillon).
    orte_mit_gleis = {k.split(".")[0] for k in mit_gleis}
    if reise.nach.split(".")[0] not in orte_mit_gleis and not WEITER.search(text):
        gefunden.append(f"ende: {wo}: Der Zug fährt nach {reise.nach}, dort liegt kein Gleis")
    ort = reise.von.split(".")[0]
    am_gleis = ort in orte_mit_gleis
    # Der Zielort allein („die Stationen bis Riverton“) sagt nicht, wo man einsteigt.
    bahnhoefe = set(mit_gleis.values()) - {mit_gleis.get(reise.nach)}
    if not am_gleis and not any(name in text for name in bahnhoefe):
        gefunden.append(f"anfang: {wo}: In {reise.von} liegt kein Gleis, und der Text nennt keinen Bahnhof")
    return gefunden


def lade_gleiskarten(daten: Path = DATEN) -> dict[str, str]:
    """Karten, deren Szene ein Gleisstück hat, mit dem Namen ihres Orts."""
    orte = json.loads((daten / "orte.json").read_text(encoding="utf-8"))["orte"]
    texte = json.loads((daten / "texte" / "de.json").read_text(encoding="utf-8"))
    namen = {k["kennung"]: texte.get(o["name"], o["kennung"]) for o in orte for k in o["karten"]}
    szenen = [json.loads(p.read_text(encoding="utf-8")) for p in sorted((daten / "szenen").glob("*.json"))]
    return {
        s["karte"]: namen[s["karte"]]
        for s in szenen
        if s.get("karte") in namen and any("Gleis" in str(o.get("moebel")) for o in s.get("objekte", []))
    }


def lade_reisen(daten: Path = DATEN) -> list[Zugreise]:
    """Alle Zugreisen der deutschen Dialoge."""
    orte = json.loads((daten / "orte.json").read_text(encoding="utf-8"))["orte"]
    karten = {Path(k["datei"]).stem: k["kennung"] for o in orte for k in o["karten"]}
    reisen = []
    for ink in sorted((daten / "dialoge" / "de").glob("*.ink")):
        reisen += zugreisen(ink.stem, ink.read_text(encoding="utf-8"), karten.get(ink.stem, ink.stem))
    return reisen


if __name__ == "__main__":
    gleise, alle = lade_gleiskarten(), lade_reisen()
    if "--alle" in sys.argv:
        for r in alle:
            print(f"{r.datei}.{r.knoten}: {r.von} → {r.nach}")
    offen = [b for r in alle for b in befunde(r, gleise)]
    print("\n".join([*offen, f"{len(alle)} Zugreisen, {len(offen)} Befunde"]))
    sys.exit(1 if offen else 0)
