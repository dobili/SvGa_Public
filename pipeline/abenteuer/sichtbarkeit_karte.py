"""Was die Sichtbarkeitsprüfung je Karte braucht: Felder der Figuren, Auslöser, Objekte, Einstiege.

Warum: sichtbarkeit.py rechnet, ob eine Figur, die spricht oder handelt, im Bild steht und dem
Helden nahe ist. Dafür braucht sie je Karte die Felder aller Figuren in allen Fassungen (Grundkarte
und ``zustaende``), die Felder der Auslöser und Übergänge, die Rechtecke der Möbel (für
``#schwenk``) und die Einstiege der Dialoge mit der Stelle, an der der Held steht.

Der Held steht: vor der Figur, die das Gespräch beginnt (auf einem ihrer vier Nachbarfelder), auf
dem Auslöser, oder beim Eingang einer Karte auf dem Übergang, durch den er ankommt (alle Übergänge,
die auf diese Karte führen; ohne sie das Startfeld).

Abhängigkeiten: anwesenheit.py (Statisten als Figur), figurenort.py (Orte), Standardbibliothek.
"""

import json
from dataclasses import dataclass, field
from pathlib import Path

from pipeline.abenteuer.anwesenheit import STATIST_ALS_FIGUR
from pipeline.abenteuer.figurenort import DATEN, lade_orte
from pipeline.abenteuer.karten import blockiert, lade_karte

Feld = tuple[int, int]
KACHEL = 16
NACHBARN = ((1, 0), (-1, 0), (0, 1), (0, -1))


@dataclass
class Karte:
    """Eine Karte für die Prüfung: Größe, Felder je Objektname, Sprecher je Objekt, Möbel."""

    kennung: str
    ort: str
    groesse: Feld = (0, 0)
    felder: dict[str, set[Feld]] = field(default_factory=dict)  # Figur, Statist, Auslöser
    sprecher: dict[str, str] = field(default_factory=dict)  # Objektname → Sprecher
    figuren: set[str] = field(default_factory=set)  # Objektnamen der Figuren und Statisten
    moebel: dict[str, tuple[float, float]] = field(default_factory=dict)  # Name → Schwenkpunkt
    ankunft: set[Feld] = field(default_factory=set)  # wo der Held beim Eingang steht
    uebergaenge: set[str] = field(default_factory=set)  # Namen der Übergänge dieser Karte
    gesperrt: set[Feld] = field(default_factory=set)  # Wände und Möbel der Grundkarte (karten.py)
    ohne_begleiter: set[str] = field(default_factory=set)  # Begleiter des Orts, die hier eigene Figur sind

    def objekte_von(self, sprecher: str) -> list[str]:
        """Objektnamen auf dieser Karte, die einen Sprecher zeigen (``juno`` → ``junoClub``)."""
        return sorted(o for o, s in self.sprecher.items() if s == sprecher)

    def nachbarn(self, felder: set[Feld]) -> set[Feld]:
        """Die Nachbarfelder (vier Richtungen) innerhalb der Karte."""
        breite, hoehe = self.groesse
        return {
            (x + dx, y + dy)
            for x, y in felder
            for dx, dy in NACHBARN
            if 0 <= x + dx < breite and 0 <= y + dy < hoehe
        }


@dataclass(frozen=True)
class Einstieg:
    """Ein Dialog auf einer Karte: Startknoten, Karte, Art (figur, ausloeser, eingang), Name."""

    dialog: str
    karte: str
    art: str
    name: str


def _rohobjekte(pfad: Path) -> tuple[Feld, list[dict]]:
    """Größe (Kacheln) und Objekte einer gebauten Karte; leer, wenn es sie nicht gibt."""
    if not pfad.exists():
        return (0, 0), []
    daten = json.loads(pfad.read_text(encoding="utf-8"))
    objekte = [o for ebene in daten.get("layers", []) for o in ebene.get("objects") or []]
    return (daten["width"], daten["height"]), objekte


def _objekt_eintragen(karte: Karte, objekt: dict, figuren: dict[str, str]) -> None:
    """Ein Objekt der Karte in Felder, Sprecher und Möbel eintragen."""
    name, art = objekt.get("name", ""), objekt.get("type")
    feld = (int(objekt["x"]) // KACHEL, int(objekt["y"]) // KACHEL)
    if art == "moebel":
        breite, hoehe = objekt.get("width", KACHEL), objekt.get("height", KACHEL)
        # Wie schwenk.ts: waagrecht die Mitte, senkrecht drei Viertel der Höhe (Vorderseite).
        karte.moebel.setdefault(name, (objekt["x"] + breite / 2, objekt["y"] + hoehe * 0.75))
        return
    karte.felder.setdefault(name, set()).add(feld)
    if art == "figur" and name in figuren:
        karte.sprecher[name] = figuren[name]
        karte.figuren.add(name)
    elif art == "statist":
        statt = STATIST_ALS_FIGUR.get((karte.kennung, name)) or STATIST_ALS_FIGUR.get((None, name))
        karte.sprecher[name] = statt or name
        karte.figuren.add(name)


def _ankuenfte(orte: list[dict]) -> dict[str, set[str]]:
    """Karte → Namen der Auslöser, an denen man auf ihr ankommt (``ziel`` der Übergänge)."""
    ankunft: dict[str, set[str]] = {}
    for ort in orte:
        for ausloeser in ort.get("ausloeser", []):
            ziel = ausloeser.get("ziel") or {}
            if ziel.get("karte") and ziel.get("ausloeser"):
                ankunft.setdefault(ziel["karte"], set()).add(ziel["ausloeser"])
    return ankunft


def lade_karten(daten: Path = DATEN) -> tuple[dict[str, Karte], list[Einstieg]]:
    """Alle Karten mit ihren Objekten in allen Fassungen und alle Einstiege der Dialoge."""
    orte = lade_orte(daten)
    ankunft = _ankuenfte(orte)
    karten: dict[str, Karte] = {}
    einstiege: list[Einstieg] = []
    for ort in orte:
        figuren = {f["kennung"].split(".", 1)[1]: f["name"].split(".")[1] for f in ort["figuren"]}
        dialoge = {f["kennung"].split(".", 1)[1]: f.get("dialog") for f in ort["figuren"]}
        for angabe in ort["karten"]:
            karte = Karte(angabe["kennung"], ort["kennung"])
            karte.uebergaenge = {
                a["name"]
                for a in ort.get("ausloeser", [])
                if a.get("art") == "uebergang" and a.get("karte") in (None, karte.kennung)
            }
            karte.ohne_begleiter = {
                b["name"] for b in ort.get("begleiter", []) if karte.kennung in b.get("wenn_karte", {})
            }
            for datei in [angabe["datei"], *(angabe.get("zustaende") or {}).values()]:
                groesse, objekte = _rohobjekte(daten / datei)
                karte.groesse = max(karte.groesse, groesse)
                for objekt in objekte:
                    _objekt_eintragen(karte, objekt, figuren)
            if (daten / angabe["datei"]).exists():
                karte.gesperrt = blockiert(lade_karte(daten / angabe["datei"]))
            for name in ankunft.get(karte.kennung, set()):
                karte.ankunft |= karte.felder.get(name, set())
            karte.ankunft = karte.ankunft or karte.felder.get("start", set())
            karten[karte.kennung] = karte
            einstiege += _einstiege(ort, angabe, karte, dialoge)
    einstiege += _nachher_einstiege(orte, karten)
    return karten, einstiege


def _nachher_einstiege(orte: list[dict], karten: dict[str, "Karte"]) -> list[Einstieg]:
    """Dialoge an Übergängen mit ``nachher``: Sie laufen erst auf der Zielkarte, der Held steht am
    Zielauslöser (Spieltest Akt 3, Szene 082: {rivale} sprach bei der Ankunft in Silicon Bay außer
    Bild, die Prüfung sah den Dialog vorher nur auf der Glasbrücke).
    Beispiel: weiterSilicon (nachher, Ziel siliconBay.aussen/glasbruecke) → Einstieg dort.
    """
    ergebnis: list[Einstieg] = []
    for ort in orte:
        for a in ort.get("ausloeser", []):
            ziel = a.get("ziel") or {}
            karte = karten.get(ziel.get("karte", ""))
            if not (a.get("nachher") and a.get("dialog") and karte and ziel.get("ausloeser")):
                continue
            if ziel["ausloeser"] in karte.felder:
                ergebnis.append(Einstieg(a["dialog"], karte.kennung, "ausloeser", ziel["ausloeser"]))
    return ergebnis


def _einstiege(ort: dict, angabe: dict, karte: Karte, dialoge: dict[str, str | None]) -> list[Einstieg]:
    """Die Einstiege einer Karte: Figuren mit Dialog, Auslöser mit Dialog, Eingang."""
    ergebnis = [
        Einstieg(dialog, karte.kennung, "figur", name)
        for name, dialog in dialoge.items()
        if dialog and name in karte.figuren
    ]
    # Wie weltdaten.ts: der Eintrag mit dieser Karte, sonst der ohne Karte.
    passend: dict[str, dict] = {}
    for ausloeser in ort.get("ausloeser", []):
        if ausloeser.get("karte") == karte.kennung:
            passend[ausloeser["name"]] = ausloeser
        elif ausloeser.get("karte") is None:
            passend.setdefault(ausloeser["name"], ausloeser)
    for name, ausloeser in passend.items():
        # Mit `nachher` läuft der Dialog auf der Zielkarte (_nachher_einstiege).
        if ausloeser.get("dialog") and name in karte.felder and not ausloeser.get("nachher"):
            ergebnis.append(Einstieg(ausloeser["dialog"], karte.kennung, "ausloeser", name))
    if dialog := (angabe.get("eingang") or {}).get("dialog"):
        ergebnis.append(Einstieg(dialog, karte.kennung, "eingang", ""))
    return ergebnis


def heldfelder(karte: Karte, einstieg: Einstieg) -> set[Feld]:
    """Wo der Held zu Beginn des Gesprächs stehen kann (siehe Dateikopf).

    Beispiel: Coach Delgado im Clubraum auf (15,4) → (14,4), (16,4), (15,3), (15,5).
    Sonderfall: ohne bekanntes Feld die Kartenmitte.
    """
    if einstieg.art == "figur":
        felder = karte.nachbarn(karte.felder.get(einstieg.name, set()))
    elif einstieg.art == "ausloeser":
        felder = set(karte.felder.get(einstieg.name, set()))
    else:
        felder = set(karte.ankunft)
    return felder or {(karte.groesse[0] // 2, karte.groesse[1] // 2)}
