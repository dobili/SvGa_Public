"""Selbstauftritt: Eine Figur startet mit ihrem eigenen Dialog die Sequenz neu, in der sie auftritt.

Warum: Eilbefund des Autors (15.12.2026, 0.3.220, Ghost Town): {rivale} steigt am Grab aus dem Bus
und bleibt am Zaun stehen; wer sie anspricht, erlebt Pruitt, die Geschichte und den Bus von vorn,
endlos. ``ghostTown.victorBus`` hatte als Dialog ``ghost-town-aussen.grab``, und ``grab`` führte in
``grab_erstes``, die Sequenz, die die Figur selbst hereinholt (``#gehe:victorBus>…``). Die Variable,
die ihr ``wenn`` beendet (``grabGesehen``), setzte der Knoten erst ganz am Ende, nach dem Weg
``>nebenbei``. Endete das Gespräch vorher (Neuladen, Abbruch, Weg blockiert), stand die Figur da und
startete beim Ansprechen alles neu.

Vorgehen: Für jede Figur in orte.json mit Dialog und „nicht X“ in ``wenn`` werden ab ihrem
Dialogknoten alle Knoten derselben Datei verfolgt, die über ``-> knoten`` (auch Tunnel) erreichbar
sind. Enthält ein solcher Knoten ein ``#gehe`` dieser Figur und setzt ``X = true`` erst nach diesem
``#gehe``, ist das ein Fund **selbstauftritt**: Spricht der Spieler die Figur an, solange X noch
falsch ist, beginnt ihre eigene Auftrittssequenz von vorn. Beheben: eigener kurzer Dialog für die
Figur oder ein Abschlussknoten, den eine früher gesetzte Variable erreicht.

Aufruf: ``python -m pipeline.abenteuer.selbstauftritt``. Dauertest:
pipeline/tests/test_abenteuer_selbstauftritt.py („0 offen“, Ausnahmen mit Grund in ``GEPRUEFT``).
Abhängigkeiten: Standardbibliothek.

Beispiel: ghostTown.victorBus → grab → grab_erstes (#gehe:victorBus, danach ~ grabGesehen = true) → Fund.
"""

import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path

WURZEL = Path(__file__).resolve().parents[2]
DATEN = WURZEL / "inhalte" / "abenteuer"
KNOTEN = re.compile(r"^\s*===\s*(\w+)\s*===")
VERWEIS = re.compile(r"->\s*(\w+)")
FELD = re.compile(r"^\d+,\d+$")
ENDEN = {"END", "DONE"}

_VORLAEUFIG = (
    "Story-Ankunft mit Fahrzeug; „Abbrechen“ beim Warten (Befund 8) entfernt S4 für Story-Ankünfte "
    "(Eilbefund 15.12.2026). Ohne Abbruchpunkt läuft die Sequenz bis zur Variable, ein Neuladen startet "
    "sie einmal neu"
)
_OHNE_ABBRUCH = (
    "Kein Abbruchpunkt in der Sequenz (keine Fahrzeugankunft, keine Partie); ein Neuladen startet sie "
    "einmal neu, sie läuft dann bis zur Variable"
)
# „Figurkennung“ → Grund.
GEPRUEFT: dict[str, str] = {
    "ghostTown.victorBus": (
        "Behoben 15.12.2026: eigener Dialog grab_abschluss holt {rivale} an den Zaun und setzt "
        "grabGesehen; der Stein führt nach dem Bus (grabBusGekommen) ebenfalls dorthin"
    ),
    "cedarCreek.coachCedar": _VORLAEUFIG,
    "cedarCreek.samCedar": _VORLAEUFIG,
    "desertSprings.mamaZug": _VORLAEUFIG,
    "mapleFalls.lilyDachboden": _OHNE_ABBRUCH,
    "lockport.henrikKai": _OHNE_ABBRUCH,
    "summitCity.victorHuette": _OHNE_ABBRUCH,
    "mapleFalls.mutter": (
        "Mama steht schon im Wohnzimmer und kommt nur näher (vier Zeilen vor der Fahrt nach Silicon Bay); "
        "nach einem Neuladen sagt sie sie noch einmal, ohne Zeitsprung oder Schleife"
    ),
}


@dataclass(frozen=True)
class Fund:
    """Eine Figur, deren Dialog ihre eigene Auftrittssequenz neu starten kann."""

    figur: str
    dialog: str
    knoten: str
    variable: str
    zeile: int

    @property
    def schluessel(self) -> str:
        """Kennung für ``GEPRUEFT``."""
        return self.figur


def knoten_der_datei(pfad: Path) -> dict[str, list[tuple[int, str]]]:
    """Knotenname → [(Zeilennummer, Text)] ohne Kommentare."""
    erg: dict[str, list[tuple[int, str]]] = {}
    name = ""
    for i, roh in enumerate(pfad.read_text(encoding="utf-8").splitlines(), start=1):
        if m := KNOTEN.match(roh):
            name = m.group(1)
            erg[name] = []
            continue
        if name and not roh.lstrip().startswith("//"):
            erg[name].append((i, roh))
    return erg


def erreichbare(knoten: dict[str, list[tuple[int, str]]], start: str) -> set[str]:
    """Knoten, die von ``start`` über Verweise in derselben Datei erreichbar sind (mit start)."""
    gesehen, offen = set(), [start]
    while offen:
        k = offen.pop()
        if k in gesehen or k not in knoten:
            continue
        gesehen.add(k)
        for _, text in knoten[k]:
            offen += [z for z in VERWEIS.findall(text.split("#")[0]) if z not in ENDEN]
    return gesehen


def holt_herein(text: str, figur: str) -> bool:
    """Bringt die Zeile die Figur auf ein Feld oder zum Helden (Auftritt, nicht hinaus in eine Tür)?"""
    for wert in re.findall(r"#gehe:(\S+)", text):
        for teil in wert.split(";"):
            wer, _, wohin = teil.partition(">")
            ziel = wohin.split(">")[0]
            if wer == figur and (FELD.match(ziel) or ziel == "held"):
                return True
    return False


def spaete_zuweisung(zeilen: list[tuple[int, str]], figur: str, var: str) -> int | None:
    """Zeile von ``~ var = true`` nach dem ersten ``#gehe``, das die Figur hereinholt, sonst None."""
    zuweisung = re.compile(rf"^\s*~\s*{re.escape(var)}\s*=\s*true\b")
    herein = False
    for nr, text in zeilen:
        if zuweisung.match(text):
            return nr if herein else None
        herein = herein or holt_herein(text, figur)
    return None


def funde(daten: Path = DATEN) -> list[Fund]:
    """Alle Selbstauftritte (GEPRUEFT eingeschlossen)."""
    orte = json.loads((daten / "orte.json").read_text(encoding="utf-8"))["orte"]
    liste: list[Fund] = []
    cache: dict[str, dict[str, list[tuple[int, str]]]] = {}
    for ort in orte:
        for f in ort.get("figuren", []):
            datei, _, start = f.get("dialog", "").partition(".")
            pfad = daten / "dialoge" / "de" / f"{datei}.ink"
            if not start or not pfad.is_file():
                continue
            knoten = cache.setdefault(datei, knoten_der_datei(pfad))
            name = f["kennung"].split(".", 1)[1]
            for var in set(re.findall(r"\bnicht\s+(\w+)", f.get("wenn", ""))):
                for k in sorted(erreichbare(knoten, start)):
                    if (nr := spaete_zuweisung(knoten[k], name, var)) is not None:
                        liste.append(Fund(f["kennung"], f["dialog"], k, var, nr))
    return liste


def offene(liste: list[Fund]) -> list[Fund]:
    """Funde ohne Eintrag in ``GEPRUEFT``."""
    return [f for f in liste if f.schluessel not in GEPRUEFT]


def main(argumente: list[str] | None = None) -> int:
    """Liste ausgeben; Rückgabe 1 bei offenen Funden."""
    del argumente
    liste = funde()
    offen = offene(liste)
    for f in liste:
        status = "offen  " if f in offen else "geprüft"
        print(f"{status}  {f.figur}: Dialog {f.dialog} → {f.knoten}, ~ {f.variable} erst in Zeile {f.zeile}")
    print(f"{len(liste)} Funde, {len(offen)} offen")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
