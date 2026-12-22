"""Ortstreue der Dialoge: Passt, was eine Figur mit Tagesablauf sagt, zu dem Platz, an dem die Uhr sie
hinstellt?

Warum: Befund des Autors (28.11.2026, auf dem Handy gespielt). Mr. Dunmore sitzt ab 16 Uhr draußen
auf einer Bank in Cedar Creek und erzählt trotzdem „Späne auf dem Boden … dreht ein Stück Ahorn auf
der Drechselbank“. Die Zwillinge sollten laut Ankunft auf der Bibliothekstreppe sitzen und saßen
abends auf der Parkbank am Fluss. Wunsch des Autors: Dialoge, die nur an einem Ort Sinn ergeben,
haben für die anderen Orte des Tagesablaufs eine eigene, kurze Fassung (lieber als Schweigen).

Die App setzt beim Ansprechen ``amplatz``, ``ablauf`` und ``tageszeit`` (app/src/abenteuer/regeln/
ortstreue.ts); ortstreue_ink.py rechnet daraus die Fassung, die der Dialog dann sagt.

Prüfungen je Person mit Tagesablauf (tagesablaeufe.json) und je Block, in dem sie ansprechbar ist
(Karte mit Feld; nicht zuhause), und je Tageszeit des Blocks:

- **einstieg** (nur abseits vom Szenenplatz): Das Gespräch beginnt mit einer Erzählzeile, und der
  Dialog fragt nirgends nach ``amplatz`` oder ``ablauf``. Erzählzeilen am Anfang beschreiben fast
  immer den Szenenplatz („dreht ein Stück Ahorn“); die Wortlisten fänden das nicht immer.
- **ort** (nur abseits vom Szenenplatz, ``amplatz`` falsch): Eine gesagte Zeile nennt einen Ort oder
  ein Ding, das am Platz des Blocks nicht ist. Erzählzeilen zählen mit jedem Ortswort
  (``ORTSWOERTER``: Werkstatt, Drechselbank, Tresen, Regal, Treppe, Steg, Haltestelle, Plakat …,
  dazu die Innenorte aus figurenort.py), gesprochene Zeilen nur mit „hier“ oder „dies-“ davor.
  Erfüllt ist ein Wort, wenn die Karte dazu passt oder ein passendes Möbel, ein Auslöser oder ein
  Boden höchstens ``UMKREIS`` Felder vom Platz liegt.
- **zeit** (in jedem Block, außer in Knoten mit eigener Uhr ``#uhr:``): Ein Gruß oder eine
  Angabe der Tageszeit („Guten Morgen“, „Guten Abend“, „Gute Nacht“) passt nicht zur Tageszeit, in
  der die Figur dort steht.
- **haltung** (nur in Abseits-Knoten ``…_unterwegs``): Der Text lässt die Person sitzen, der Block
  stellt sie hin (``tut``), oder umgekehrt.
- **schwenk**: Ein fremder Dialog schwenkt auf eine Figur mit Tagesablauf (``#schwenk:NAME``), etwa
  die Ankunft in Cedar Creek auf die Zwillinge. Die Figur muss dann am Szenenplatz sein: Ihr Ablauf
  hält sie mit ``fest_wenn`` fest (ein Glied „nicht V“, und der Knoten setzt V oder wehrt mit
  ``{V: -> END}`` ab; ortstreue_schwenk.py). Nur im Heimatort der Person: Anderswo stellt ohnehin die
  Geschichte sie hin.

Jeder Fund ist behoben (Fassung in Ink, Karte, Ablauf) oder steht mit Grund in
``ortstreue_geprueft.GEPRUEFT``. Dauertest: pipeline/tests/test_abenteuer_ortstreue.py („0 offen“).

Aufruf: ``python -m pipeline.abenteuer.ortstreue [--alle] [--bericht DATEI]``. Rückgabe 1 bei offenen.
Abhängigkeiten: figurenort.py, lageangabe.py (Szenen, Katalog), ortstreue_ink.py, inkfluss.py.
"""

import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer.figurenort import DATEN, _fluss, lade_orte
from pipeline.abenteuer.inkfluss import erreichbar
from pipeline.abenteuer.lageangabe import _belegte_felder, _katalog, _szenen
from pipeline.abenteuer.ortstreue_geprueft import GEPRUEFT
from pipeline.abenteuer.ortstreue_ink import erste_zeilen, fassung, gesagte_zeilen, ist_abseits
from pipeline.abenteuer.ortstreue_taetigkeit import szenenfunde, zeilenfunde
from pipeline.abenteuer.ortstreue_woerter import (
    GESPROCHEN_HIER,
    PHASEN,
    ZEITWOERTER,
    Ortswort,
    feierabend_zu_frueh,
    ortswoerter,
    phase,
)

NAH_AM_PLATZ = 2  # wie NAH_AM_PLATZ in app/src/abenteuer/regeln/ortstreue.ts
UMKREIS = 4  # so weit darf das Ding vom Platz der Figur sein (Felder, Schachbrettabstand)
ERZAEHLER = "#sprecher:erzaehler"
STUNDEN = 24
OHNE_GESPRAECH = ("zuhause",)  # Blöcke ohne Karte oder ohne Ansprechen
ANKUNFT = re.compile(r"^ankunft\w*Gesehen$")
SITZEN = re.compile(r"\b(?:sitzt|sitzen|hockt)\b")
STEHEN = re.compile(r"\b(?:steht|stehen|lehnt)\b")
ORTSVARIABLE = re.compile(r"\b(?:amplatz|ablauf|hierKarte)\b")


@dataclass
class Fund:
    """Ein Fund: Prüfung, Person, Fundstelle (Datei.Knoten), Zeile, Text und Lage des Blocks."""

    pruefung: str
    person: str
    stelle: str
    zeile: int
    text: str
    lage: str

    @property
    def schluessel(self) -> str:
        """Kennung für ``GEPRUEFT``: Prüfung, Person und Fundstelle."""
        return f"{self.pruefung}:{self.person}:{self.stelle}"

    def geprueft(self) -> str | None:
        """Der Grund aus ``GEPRUEFT`` oder None."""
        return GEPRUEFT.get(self.schluessel)


@dataclass
class Welt:
    """Was die Prüfung braucht: Orte, Szenen je Karte, Katalog, Abläufe, Karte → Ort."""

    orte: dict[str, dict]
    szenen: dict[str, list[dict]]
    katalog: dict[str, dict]
    ablauf: dict[str, dict]
    ort_der_karte: dict[str, str]


def lade_welt(daten: Path = DATEN) -> Welt:
    """Alles aus inhalte/abenteuer (ohne privates Paket)."""
    orte = {o["kennung"]: o for o in lade_orte(daten)}
    ablauf = json.loads((daten / "tagesablaeufe.json").read_text(encoding="utf-8"))["figuren"]
    karte_ort = {k["kennung"]: o["kennung"] for o in orte.values() for k in o["karten"]}
    return Welt(orte, _szenen(daten), _katalog(daten), ablauf, karte_ort)


def _bild(figur: dict) -> str:
    return Path(figur.get("sprite", "")).stem


def namen_der_person(welt: Welt, ort: str, person: str) -> set[str]:
    """Objektnamen der Figuren eines Orts, die die App der Person zuordnet (gleiches Bild).

    Beispiel: (cedarCreek, zwillinge) → {zwillinge, zwillingeDrinnen}.
    """
    figuren = welt.orte.get(ort, {}).get("figuren", [])
    eigene = next((f for f in figuren if f["kennung"] == f"{ort}.{person}"), None)
    if eigene is None:
        return set()
    return {f["kennung"].split(".", 1)[1] for f in figuren if _bild(f) == _bild(eigene)}


def szenenfelder(welt: Welt, karte: str, namen: set[str]) -> list[tuple[int, int]]:
    """Felder der Szenenfiguren der Person auf einer Karte (alle Fassungen)."""
    return [
        tuple(f["feld"])
        for s in welt.szenen.get(karte, [])
        for f in s.get("figuren", [])
        if f["name"] in namen
    ]


def am_platz(feld: list[int], felder: list[tuple[int, int]], innen: bool = False) -> bool:
    """Wie amPlatz in der App: drinnen der ganze Raum, draußen höchstens NAH_AM_PLATZ Felder vom
    Szenenfeld."""
    return (innen and bool(felder)) or any(
        max(abs(x - feld[0]), abs(y - feld[1])) <= NAH_AM_PLATZ for x, y in felder
    )


def phasen_des_blocks(block: dict) -> list[str]:
    """Die Tageszeiten (Phasen der Spieluhr), die der Block berührt, in fester Reihenfolge."""
    gefunden = {
        phase((block["von"] + i) % STUNDEN) for i in range((block["bis"] - block["von"]) % STUNDEN or STUNDEN)
    }
    return [p for p, _ in PHASEN if p in gefunden]


def _dinge_nahe(szene: dict, katalog: dict, feld: list[int], umkreis: int = UMKREIS) -> str:
    """Kennzeichen (Möbelkennung, Bildquelle, Art, Auslösername, Boden) im Umkreis um das Feld."""
    px, py = feld
    teile = []
    for objekt in szene.get("objekte", []):
        if objekt.get("feld") and any(
            max(abs(x - px), abs(y - py)) <= umkreis for x, y in _belegte_felder(objekt, katalog)
        ):
            eintrag = katalog.get(objekt.get("moebel", ""), {})
            teile.append(f"{objekt.get('moebel', '')} {eintrag.get('quelle', '')} {eintrag.get('art', '')}")
    for ausloeser in szene.get("ausloeser", []):
        x, y = ausloeser.get("feld", (-99, -99))
        if max(abs(x - px), abs(y - py)) <= umkreis:
            teile.append(f"Auslöser {ausloeser['name']}")
    raster, boeden = szene.get("raster") or [], szene.get("boeden") or {}
    for y in range(py - umkreis, py + umkreis + 1):
        for x in range(px - umkreis, px + umkreis + 1):
            if 0 <= y < len(raster) and 0 <= x < len(raster[y]):
                teile.append(f"Boden {boeden.get(raster[y][x], '')}")
    return " ".join(teile)


def erfuellt(wort: Ortswort, karte: str, szene: dict, katalog: dict, feld: list[int]) -> bool:
    """Passt das Ortswort zum Platz? Karte, Art der Szene (innen, außen) oder Dinge in der Nähe."""
    if wort.karten and karte in wort.karten:
        return True
    if wort.art and szene.get("art", "aussen") == wort.art:
        return True
    return bool(wort.dinge and wort.dinge.search(_dinge_nahe(szene, katalog, feld, wort.umkreis or UMKREIS)))


def _text(zeile_text: str, werte: dict) -> str:
    """Der gesagte Text einer Zeile (Fassung entschieden, ohne Tags und Wahlzeichen)."""
    return re.sub(r"^\s*[*+\-]+\s*(\(\w+\)\s*)?", "", fassung(zeile_text, werte).partition(" #")[0]).strip()


def ortsfunde(text: str, erzaehler: bool, karte: str, szene: dict, welt: Welt, feld: list[int]) -> list[str]:
    """Ortswörter der Zeile, die am Platz nicht passen."""
    falsch = []
    for wort in ortswoerter():
        treffer = wort.muster.search(text)
        if not treffer or (not erzaehler and not GESPROCHEN_HIER.search(_umgebung(text, treffer))):
            continue
        if not erfuellt(wort, karte, szene, welt.katalog, feld):
            falsch.append(wort.name)
    return falsch


def falsche_haltung(text: str, knoten: str, block: dict) -> bool:
    """Erzählt eine Abseits-Fassung Sitzen oder Stehen anders, als der Block die Person hinstellt?

    Beispiel: „In der Kantine steht Gus an einem Tisch“ mit ``tut: steht`` passt; „sitzt auf der
    Bank“ mit ``tut: steht`` nicht. Nur in Abseits-Knoten (…_unterwegs): Andere Zeilen erzählen oft
    von anderen Leuten („Die Wanderer sitzen …“).
    """
    if not ist_abseits(knoten):
        return False
    tut = block.get("tut", "steht")
    if SITZEN.search(text):
        return not tut.startswith(("sitzt", "liegt"))
    return bool(STEHEN.search(text)) and tut.startswith("sitzt")


def _umgebung(text: str, treffer: re.Match) -> str:
    """Der Satz um einen Treffer (für „hier“ und „dies-“ vor dem Wort)."""
    anfang = max(text.rfind(z, 0, treffer.start()) for z in ".!?„“") + 1
    ende = min([i for i in (text.find(z, treffer.end()) for z in ".!?") if i >= 0] or [len(text)])
    return text[anfang:ende]


def _start(fluss, dialog: str) -> int | None:
    return fluss.namen.get((dialog.split(".", 1)[1],)) if "." in dialog else None


class Dialoge:
    """Gelesene Ink-Dateien, je Datei einmal."""

    def __init__(self, daten: Path):
        self.daten, self._vorrat = daten, {}

    def fluss(self, datei: str):
        """Der Fluss einer Dialogdatei (None, wenn sie fehlt)."""
        if datei not in self._vorrat:
            self._vorrat[datei] = _fluss(self.daten, datei)
        return self._vorrat[datei]


def _grundszene(welt: Welt, karte: str) -> dict | None:
    """Die Szene der Grundkarte (kürzester Dateiname; Fassungen heißen länger)."""
    szenen = welt.szenen.get(karte, [])
    return min(szenen, key=lambda s: len(s["_datei"])) if szenen else None


def _figur(welt: Welt, ort: str, person: str) -> dict | None:
    return next(
        (f for f in welt.orte.get(ort, {}).get("figuren", []) if f["kennung"] == f"{ort}.{person}"), None
    )


class Werte(dict):
    """Die Dialogvariablen der Prüfung; ``ankunft…Gesehen`` gilt als wahr.

    Warum: Die Ankunft läuft beim Betreten der Karte (orte.json ``nachher``); wer danach eine Figur
    anspricht, hat sie schon gesehen. Ohne diese Annahme zählte jede Ankunft zum Gespräch.
    """

    def get(self, name, ersatz=None):
        if name in self:
            return self[name]
        return True if ANKUNFT.match(str(name)) else ersatz


def _gespraech(welt: Welt, dialoge: Dialoge, person: str, block: dict):
    """Karte, Szene, Datei, Fluss, Start und ``amplatz`` eines Blocks (None ohne Gespräch dort)."""
    karte = block.get("karte")
    ort = welt.ort_der_karte.get(karte or "")
    # Block `figur` (13.12.2026): eigener Dialog am Platz, etwa Sol abends am Drachentisch (solFest).
    figur = _figur(welt, ort, block.get("figur") or person) if ort else None
    szene = _grundszene(welt, karte) if karte else None
    if not figur or not figur.get("dialog") or szene is None or block["art"] in OHNE_GESPRAECH:
        return None
    datei = figur["dialog"].split(".", 1)[0]
    fluss = dialoge.fluss(datei)
    start = _start(fluss, figur["dialog"]) if fluss else None
    if start is None:
        return None
    innen = any(k["kennung"] == karte and k.get("innen") for k in welt.orte[ort]["karten"])
    platz = am_platz(block["feld"], szenenfelder(welt, karte, namen_der_person(welt, ort, person)), innen)
    return karte, szene, datei, fluss, start, platz


def blockfunde(welt: Welt, dialoge: Dialoge, person: str, block: dict) -> list[Fund]:
    """Funde „einstieg“, „ort“, „zeit“ und „taetigkeit“ (ortstreue_taetigkeit.py, in jedem Block) eines
    Blocks: was die Person dort sagt, gegen den Platz."""
    gespraech = _gespraech(welt, dialoge, person, block)
    if gespraech is None:
        return []
    karte, szene, datei, fluss, start, platz = gespraech
    funde = []
    for tageszeit in phasen_des_blocks(block):
        werte = Werte(amplatz=platz, ablauf=block["art"], tageszeit=tageszeit, hierKarte=karte)
        lage = f"{karte} {block['feld']} {block['art']} {block['von']}–{block['bis']} Uhr ({tageszeit}), " + (
            "am Platz" if platz else "abseits"
        )
        gesagt = gesagte_zeilen(fluss, start, werte)
        # Knoten mit eigener Uhr (#uhr:…) erzählen ihre Zeit selbst (Ward: „Nach dem Abendessen …“).
        erzaehlte_zeit = {fluss.zeilen[i].knoten for i in gesagt if "#uhr:" in fluss.zeilen[i].text}
        if not platz:
            funde += _einstieg(fluss, start, werte, gesagt, person, datei, lage)
        for index in gesagt:
            zeile = fluss.zeilen[index]
            text = _text(zeile.text, werte) if zeile.art in ("sonst", "wahl", "sammler") else ""
            if not text:
                continue
            stelle = f"{datei}.{zeile.knoten}"
            if not platz:
                for wort in ortsfunde(text, ERZAEHLER in zeile.text, karte, szene, welt, block["feld"]):
                    funde.append(Fund("ort", person, stelle, zeile.nummer, text, f"{lage}: {wort}"))
                if ERZAEHLER in zeile.text and falsche_haltung(text, zeile.knoten, block):
                    funde.append(
                        Fund("haltung", person, stelle, zeile.nummer, text, f"{lage}, tut {block.get('tut')}")
                    )
            for name in (
                zeilenfunde(text, karte, szene, welt.katalog, block["feld"])
                if ERZAEHLER in zeile.text
                else ()
            ):
                funde.append(Fund("taetigkeit", person, stelle, zeile.nummer, text, f"{lage}: {name}"))
            for name, muster, passend in ZEITWOERTER if zeile.knoten not in erzaehlte_zeit else ():
                if muster.search(text) and tageszeit not in passend:
                    funde.append(Fund("zeit", person, stelle, zeile.nummer, text, f"{lage}: {name}"))
            if ist_abseits(zeile.knoten) and feierabend_zu_frueh(
                text, welt.ablauf[person].get("bloecke", []), block
            ):
                funde.append(Fund("zeit", person, stelle, zeile.nummer, text, f"{lage}: Arbeit folgt noch"))
    return funde


def _einstieg(
    fluss, start: int, werte: Werte, gesagt: list[int], person: str, datei: str, lage: str
) -> list[Fund]:
    """Fund „einstieg“: Abseits beginnt das Gespräch mit einer Erzählzeile (sie beschreibt fast
    immer den Szenenplatz), und der Dialog fragt nirgends nach ``amplatz`` oder ``ablauf``."""
    if any(ORTSVARIABLE.search(fluss.zeilen[i].text) for i in erreichbar(fluss, start)):
        return []
    for index in erste_zeilen(fluss, start, werte):
        zeile = fluss.zeilen[index]
        if ERZAEHLER in zeile.text:
            stelle = f"{datei}.{zeile.knoten}"
            return [Fund("einstieg", person, stelle, zeile.nummer, _text(zeile.text, werte), lage)]
    return []


def funde(daten: Path = DATEN) -> list[Fund]:
    """Alle Funde, je Schlüssel einmal (der erste Text zählt)."""
    welt, dialoge = lade_welt(daten), Dialoge(daten)
    alle = []
    for person, eintrag in sorted(welt.ablauf.items()):
        for block in eintrag.get("bloecke", []):
            alle += blockfunde(welt, dialoge, person, block)
    from pipeline.abenteuer.ortstreue_schwenk import schwenkfunde

    alle += schwenkfunde(welt, dialoge) + szenenfunde(welt, dialoge)
    einmal: dict[str, Fund] = {}
    for fund in alle:
        einmal.setdefault(fund.schluessel, fund)
    return list(einmal.values())


def bericht(alle: list[Fund]) -> str:
    """Markdown-Tabelle aller Funde mit Stand und Grund."""
    zeilen = [
        "| Stand | Prüfung | Person | Datei.Knoten (Zeile) | Text | Platz | Grund |",
        "| --- " * 7 + "|",
    ]
    for f in sorted(alle, key=lambda f: (f.geprueft() is not None, f.stelle, f.pruefung)):
        text, ort = f.text.replace("|", "/")[:140], f"`{f.stelle}` ({f.zeile})"
        stufe = "geprüft" if f.geprueft() else "offen"
        grund = f.geprueft() or ""
        zeilen.append(f"| {stufe} | {f.pruefung} | {f.person} | {ort} | {text} | {f.lage} | {grund} |")
    return "\n".join(zeilen) + "\n"


def main(argumente: list[str] | None = None) -> int:
    """Druckt die offenen Funde (``--alle``: auch die geprüften); Rückgabe 1 bei offenen."""
    argumente = sys.argv[1:] if argumente is None else argumente
    alle = funde()
    offen = [f for f in alle if f.geprueft() is None]
    for fund in alle if "--alle" in argumente else offen:
        stufe = "geprüft" if fund.geprueft() else "offen"
        print(f"{stufe:8} {fund.schluessel} (Zeile {fund.zeile})")
        print(f"         Text:  {fund.text[:120]}")
        print(f"         Platz: {fund.lage}")
    if "--bericht" in argumente:
        Path(argumente[argumente.index("--bericht") + 1]).write_text(bericht(alle), encoding="utf-8")
    print(f"{len(alle)} Funde, {len(offen)} offen")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main())
