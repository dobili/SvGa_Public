"""Feldbelegung: Zwei Figuren stehen nie auf einem Feld (Szenen, Tagesabläufe, ``#gehe`` und ``#stelle``).

Warum: Spieltest Akt 2 aus Kindersicht (8.12.2026, Bündel D „Figuren auf einem Feld“): Der Held
stand auf Tamsin und auf Big Joe, Priya unter Big Joe, Juno in Slick, ein Bauarbeiter auf dem Feld
des Helden. Die App weicht seitdem aus (app/src/abenteuer/regeln/feldbelegung.ts: ``#stelle`` auf
ein besetztes Feld nimmt das nächste freie, der Held tritt beim Ansprechen von einem besetzten Feld,
Ziele neben einer Figur seitlich vor oben und unten). Was die Daten selbst doppelt belegen, findet
diese Prüfung, damit die Ausweichregel nicht still die Absicht des Autors verbiegt.

Drei Befunde:

- **szene**: In einer gebauten Karte (jede Fassung für sich) stehen zwei Figuren oder feste
  Statisten (``von`` gleich ``bis``) auf einem Feld.
- **ablauf**: Zu einer Stunde stellen die Tagesabläufe zwei Personen auf dasselbe Feld einer Karte,
  oder eine Station liegt auf dem Feld einer Szenenfigur ohne Tagesablauf oder eines festen
  Statisten der Grundkarte.
- **gehe**: Ein ``#gehe`` oder ``#stelle`` auf ein Feld (``#gehe:mama>12,7``), auf dem zu dieser
  Zeile sicher schon jemand steht (der Held oder eine Figur mit nur einer möglichen Lage; Durchlauf
  wie sichtbarkeit.py).

Ausnahmen mit Grund in GEPRUEFT (Schlüssel aus ``Fund.schluessel``; bei „gehe“ Datei und Ink-Knoten
statt Zeilennummer, damit eingefügte Zeilen den Eintrag nicht veralten lassen). Dauertest:
pipeline/tests/test_abenteuer_feldbelegung.py („0 Befunde“).

Aufruf: ``python -m pipeline.abenteuer.feldbelegung``.
Abhängigkeiten: sichtbarkeit.py (Durchlauf), sichtbarkeit_karte.py, figurenort.py, anwesenheit.py.
"""

import json
import sys
from collections import deque
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer import sichtbarkeit as sicht
from pipeline.abenteuer.anwesenheit import lade_welt
from pipeline.abenteuer.figurenort import DATEN, _fluss, lade_orte
from pipeline.abenteuer.sichtbarkeit_karte import KACHEL, Einstieg, Feld, Karte, heldfelder, lade_karten

STUNDEN = range(24)

# Schlüssel → Grund. Nur eintragen, wenn zwei Figuren auf einem Feld gewollt sind.
GEPRUEFT: dict[str, str] = {
    "gehe:capital-arena-halle.finale_angebot@capitalArena.halle@16,7:victorFanshop+victor": (
        "Dieselbe Person, nie zugleich: victorFanshop gilt bis vorDemFinaleGesehen, victor danach "
        "(regeln/umzug.ts, 1.1.2027)"
    ),
    "gehe:summit-city-huette.victor_krise@summitCity.huette@6,6:victorHuette+mutterHuette": (
        "Nie zugleich: {rivale} sitzt im Ohrensessel nur bei der Partie gegen Ward (victor_krise, vor "
        "Victors Seite); Mama ist erst ab victorSeiteGegeben in der Hütte (orte.json "
        "summitCity.mutterHuette) und setzt sich dann in denselben Sessel (Spieltest S5, 9.12.2026)"
    ),
}


@dataclass(frozen=True)
class Fund:
    """Ein Fund: Art (szene, ablauf, gehe), Ort (Datei oder Karte), Feld, Beteiligte, Angabe."""

    art: str
    ort: str
    feld: Feld
    wer: tuple[str, ...]
    angabe: str = ""

    @property
    def schluessel(self) -> str:
        """Kennung für GEPRUEFT: „art:ort@x,y:wer+wer“."""
        return f"{self.art}:{self.ort}@{self.feld[0]},{self.feld[1]}:{'+'.join(self.wer)}"


def _eigenschaft(objekt: dict, name: str):
    return next((p.get("value") for p in objekt.get("properties") or [] if p.get("name") == name), None)


def stehende(objekte: list[dict]) -> dict[Feld, list[str]]:
    """Feld → Namen der Figuren und festen Statisten (``von`` gleich ``bis``) einer gebauten Karte."""
    felder: dict[Feld, list[str]] = {}
    for o in objekte:
        art = o.get("type")
        fest = art == "statist" and _eigenschaft(o, "von") == _eigenschaft(o, "bis")
        if art == "figur" or fest:
            feld = (int(o["x"]) // KACHEL, int(o["y"]) // KACHEL)
            felder.setdefault(feld, []).append(o.get("name", "?"))
    return felder


def _objekte(pfad: Path) -> list[dict]:
    if not pfad.exists():
        return []
    daten = json.loads(pfad.read_text(encoding="utf-8"))
    return [o for ebene in daten.get("layers", []) for o in ebene.get("objects") or []]


def szenenfunde(daten: Path = DATEN) -> list[Fund]:
    """Befund „szene“: doppelt belegte Felder in jeder Fassung jeder Karte."""
    funde = []
    for ort in lade_orte(daten):
        for angabe in ort["karten"]:
            for datei in sorted({angabe["datei"], *(angabe.get("zustaende") or {}).values()}):
                for feld, namen in stehende(_objekte(daten / datei)).items():
                    if len(namen) > 1:
                        funde.append(Fund("szene", datei, feld, tuple(sorted(namen))))
    return funde


def _in_block(stunde: int, von: int, bis: int) -> bool:
    """Liegt die Stunde im Block [von, bis)? Über Mitternacht (21 bis 7) eingeschlossen."""
    return von <= stunde < bis if von < bis else stunde >= von or stunde < bis


def stationen(ablaeufe: dict, karte: str, stunde: int) -> dict[str, Feld]:
    """Person → Feld ihrer Station auf `karte` zu `stunde` (nur Blöcke mit Karte und Feld)."""
    lagen = {}
    for person, ablauf in ablaeufe.items():
        for block in ablauf.get("bloecke") or []:
            if block.get("karte") != karte or not block.get("feld"):
                continue
            if _in_block(stunde, block.get("von", 0), block.get("bis", 0)):
                lagen[person] = (block["feld"][0], block["feld"][1])
                break
    return lagen


def ablauffunde(daten: Path = DATEN) -> list[Fund]:
    """Befund „ablauf“: zwei Stationen zur selben Stunde auf einem Feld, oder auf einem Festen."""
    ablaeufe = json.loads((daten / "tagesablaeufe.json").read_text(encoding="utf-8"))["figuren"]
    gesehen: dict[str, Fund] = {}
    blockfiguren = {b["figur"] for a in ablaeufe.values() for b in a.get("bloecke") or [] if "figur" in b}
    for ort in lade_orte(daten):
        for angabe in ort["karten"]:
            # Wer ohne Tagesablauf auf der Grundkarte steht, steht dort immer; Objektnamen aus `figur`
            # eines Blocks (Sol am Drachentisch als solFest, 13.12.2026) gehören zu ihrer Person.
            feste = {
                feld: [n for n in namen if n not in ablaeufe and n not in blockfiguren]
                for feld, namen in stehende(_objekte(daten / angabe["datei"])).items()
            }
            for stunde in STUNDEN:
                belegt: dict[Feld, list[str]] = {f: list(n) for f, n in feste.items() if n}
                for person, feld in stationen(ablaeufe, angabe["kennung"], stunde).items():
                    belegt.setdefault(feld, []).append(person)
                for feld, namen in belegt.items():
                    if len(namen) > 1 and any(n in ablaeufe for n in namen):
                        fund = Fund("ablauf", angabe["kennung"], feld, tuple(sorted(namen)), f"{stunde} Uhr")
                        gesehen.setdefault(fund.schluessel, fund)
    return list(gesehen.values())


def _einzeln(lauf: sicht.Lauf, stand: sicht.Stand, ausser: str) -> dict[Feld, str]:
    """Feld → wer dort sicher steht (Held und Figuren mit genau einer Lage), ohne `ausser`."""
    belegt = {}
    if ausser != "held" and len(stand.held) == 1:
        belegt[next(iter(stand.held))] = "held"
    for objekt in sorted(lauf.karte.figuren - {ausser}):
        lage = sicht._lage(lauf.karte, stand, objekt)
        if len(lage) == 1:
            belegt.setdefault(next(iter(lage)), objekt)
    return belegt


def zeilenfunde(
    lauf: sicht.Lauf, stand: sicht.Stand, tags: list[tuple[str, str]]
) -> list[tuple[str, Feld, str]]:
    """(wer, Feld, wer dort steht) für jedes ``#gehe`` oder ``#stelle`` auf ein besetztes Feld."""
    funde = []
    for name, wert in tags:
        if name not in ("gehe", "stelle"):
            continue
        for teil in wert.split(";"):
            wer, _, rest = (s.strip() for s in teil.partition(">"))
            ziel = rest.split(">")[0].strip()
            treffer = sicht.FELD.match(ziel)
            if not wer or not treffer or "liegt" in rest:
                continue
            feld = (int(treffer.group(1)), int(treffer.group(2)))
            if dort := _einzeln(lauf, stand, wer).get(feld):
                funde.append((wer, feld, dort))
    return funde


def _durchlaufe(lauf: sicht.Lauf, einstieg: Einstieg, funde: dict[str, Fund]) -> None:
    """Geht die Zeilen eines Einstiegs ab (Breitensuche wie sichtbarkeit.py)."""
    datei, _, knoten = einstieg.dialog.partition(".")
    fluss = _fluss(DATEN, datei)
    start = fluss.namen.get((knoten,)) if fluss else None
    if start is None:
        return
    schlange = deque([(start, sicht.Stand(frozenset(heldfelder(lauf.karte, einstieg))))])
    besucht = {start}
    while schlange:
        index, stand = schlange.popleft()
        zeile = fluss.zeilen[index]
        if (gelesen := sicht._zeile_lesen(zeile)) is not None:
            tags = sicht._tags(gelesen[1])
            for wer, feld, dort in zeilenfunde(lauf, stand, tags):
                # Knoten statt Zeilennummer: Der Schlüssel in GEPRUEFT bleibt stabil, wenn
                # darüber Zeilen eingefügt werden (Meldung S2, 11.12.2026: :449 → :451).
                ort = f"{datei}.{zeile.knoten}@{lauf.karte.kennung}"
                angabe = f"Zeile {zeile.nummer}: {gelesen[0][:60]}"
                fund = Fund("gehe", ort, feld, (wer, dort), angabe)
                funde.setdefault(fund.schluessel, fund)
            stand = sicht._bewege(lauf, stand, tags)
        for weiter in sorted(fluss.nachfolger.get(index, ())):
            if weiter not in besucht:
                besucht.add(weiter)
                schlange.append((weiter, stand))


def gehefunde(daten: Path = DATEN) -> list[Fund]:
    """Befund „gehe“: Ziel eines ``#gehe`` oder ``#stelle`` ist sicher schon besetzt."""
    karten, einstiege = lade_karten(daten)
    welt = lade_welt(daten)
    funde: dict[str, Fund] = {}
    for einstieg in sorted(set(einstiege), key=lambda e: (e.karte, e.dialog, e.art, e.name)):
        karte: Karte = karten[einstieg.karte]
        if karte.ort in welt.erinnerungsorte:
            continue
        _durchlaufe(sicht.Lauf(karte, [], set(), {}), einstieg, funde)
    return list(funde.values())


def alle(daten: Path = DATEN) -> list[Fund]:
    """Alle Funde der drei Prüfungen, sortiert."""
    return sorted(szenenfunde(daten) + ablauffunde(daten) + gehefunde(daten), key=lambda f: f.schluessel)


def befunde(funde: list[Fund] | None = None) -> list[Fund]:
    """Funde ohne Grund in GEPRUEFT."""
    return [f for f in (alle() if funde is None else funde) if f.schluessel not in GEPRUEFT]


def main(argumente: list[str] | None = None) -> int:
    """Druckt die Befunde (mit ``--alle`` auch die geprüften)."""
    argumente = sys.argv[1:] if argumente is None else argumente
    funde = alle()
    offen = befunde(funde)
    for fund in funde if "--alle" in argumente else offen:
        marke = "geprüft " if fund.schluessel in GEPRUEFT else "Befund  "
        print(f"{marke}{fund.schluessel} {fund.angabe}".rstrip())
    print(f"{len(offen)} Befunde (zwei Figuren auf einem Feld)")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main())
