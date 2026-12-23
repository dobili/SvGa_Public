"""Prüfung „schwenk“ der Ortstreue (pipeline/abenteuer/ortstreue.py): Ein fremder Dialog schwenkt auf
eine Figur mit Tagesablauf (``#schwenk:NAME``), die die Uhr gerade woanders hinstellen könnte.

Warum: Befund des Autors (28.11.2026). Die Ankunft in Cedar Creek erzählt „Auf ihrer Treppe sitzen
zwei Kinder“ und schwenkt auf die Zwillinge, die abends aber auf der Bank am Fluss saßen. Abhilfe:
``fest_wenn`` im Tagesablauf („nicht ankunftCedarCreekGesehen“) hält die Figur am Szenenplatz, solange
der Knoten läuft, der die Variable setzt (app/src/abenteuer/regeln/tagesablauf.ts, festgehaltene).
Ausgelagert aus ortstreue.py (Dateien unter 400 Zeilen).

Abhängigkeiten: ortstreue.py, inkfluss.py.
"""

import re

from pipeline.abenteuer.inkfluss import erreichbar
from pipeline.abenteuer.ortstreue import Dialoge, Fund, Welt, _start, _text, namen_der_person

SCHWENK = re.compile(r"#schwenk:(\w+)")
SETZT = re.compile(r"^\s*~\s*(\w+)\s*=\s*true\b")
WACHE = re.compile(r"^\s*\{\s*(\w+)\s*:\s*->\s*END\s*\}")
FUND = re.compile(r'gibFund\("(\w+)"\)')


def _person_zur_figur(welt: Welt, ort: str, name: str) -> str | None:
    """Die Person mit Tagesablauf zu einem Objektnamen (gleiches Bild wie ihre Figur im Ort)."""
    for person, eintrag in welt.ablauf.items():
        if (
            eintrag.get("ort") == ort
            and eintrag.get("bloecke")
            and not eintrag.get("folgt_geschichte")
            and name in namen_der_person(welt, ort, person)
        ):
            return person
    return None


def _eigene_zeilen(welt: Welt, fluss, datei: str, ort: str, person: str) -> set[int]:
    """Zeilen, die die Person selbst im Gespräch sagt (von den Einstiegen ihrer Figuren erreichbar)."""
    zeilen: set[int] = set()
    for f in welt.orte[ort]["figuren"]:
        name = f["kennung"].split(".", 1)[1]
        if name in namen_der_person(welt, ort, person) and f.get("dialog", "").startswith(f"{datei}."):
            start = _start(fluss, f["dialog"])
            zeilen |= erreichbar(fluss, start) if start is not None else set()
    return zeilen


def _gesetzt_oder_bewacht(fluss, knoten: str) -> set[str]:
    """Variablen, die der Knoten setzt (``~ V = true``, ``gibFund("x")`` → gefundenX) oder mit
    ``{V: -> END}`` abwehrt: Solange der Knoten spricht, sind sie noch falsch."""
    namen = set()
    for z in fluss.zeilen:
        if z.knoten != knoten:
            continue
        for muster in (SETZT, WACHE):
            if m := muster.match(z.text):
                namen.add(m.group(1))
        if m := FUND.search(z.text):
            namen.add("gefunden" + m.group(1)[:1].upper() + m.group(1)[1:])
    return namen


def _haelt_fest(eintrag: dict, fluss, knoten: str) -> bool:
    """Hält ``fest_wenn`` die Person fest, solange der Knoten läuft? Ein Glied „nicht V“ der
    ``oder``-Kette genügt, wenn der Knoten V setzt oder abwehrt (V ist dann noch falsch)."""
    glieder = [g.strip() for g in eintrag.get("fest_wenn", "").split(" oder ")]
    variablen = {m.group(1) for g in glieder if (m := re.fullmatch(r"nicht (\w+)", g))}
    return bool(variablen & _gesetzt_oder_bewacht(fluss, knoten))


def _gleiche_bedingung(eintrag: dict, ort: dict, fluss, datei: str, index: int) -> bool:
    """Hält ``fest_wenn`` die Person genau so lange fest, wie die Sprechenden der Zeile da sind?

    Beispiel (23.12.2026): {rivale} steht nach dem Epilog im Antiquariat (``wenn`` „epilogGesehen und
    nicht kisteSiebenFertig“), Mr. Okoro hat dieselbe Bedingung als ``fest_wenn`` → ja.
    """
    fest = eintrag.get("fest_wenn")
    if not fest:
        return False
    bedingungen = []
    for f in ort["figuren"]:
        if not f.get("dialog", "").startswith(f"{datei}."):
            continue
        start = _start(fluss, f["dialog"])
        if start is not None and index in erreichbar(fluss, start):
            bedingungen.append(f.get("wenn"))
    return bool(bedingungen) and all(b == fest for b in bedingungen)


def schwenkfunde(welt: Welt, dialoge: Dialoge) -> list[Fund]:
    """Funde „schwenk“: Ein fremder Dialog schwenkt auf eine Person, die die Uhr woanders hinstellt."""
    funde = []
    for ort, eintrag in sorted(welt.orte.items()):
        dateien = sorted({f["dialog"].split(".", 1)[0] for f in eintrag["figuren"] if f.get("dialog")})
        dateien += sorted(
            {a["dialog"].split(".", 1)[0] for a in eintrag.get("ausloeser", []) if a.get("dialog")}
        )
        for datei in dict.fromkeys(dateien):
            fluss = dialoge.fluss(datei)
            for index, zeile in enumerate(fluss.zeilen if fluss else []):
                for name in SCHWENK.findall(zeile.text):
                    person = _person_zur_figur(welt, ort, name)
                    if not person or index in _eigene_zeilen(welt, fluss, datei, ort, person):
                        continue
                    ablauf = welt.ablauf[person]
                    if _haelt_fest(ablauf, fluss, zeile.knoten):
                        continue
                    if _gleiche_bedingung(ablauf, eintrag, fluss, datei, index):
                        continue
                    text = _text(zeile.text, {})
                    funde.append(Fund("schwenk", person, f"{datei}.{zeile.knoten}", zeile.nummer, text, ort))
    return funde
