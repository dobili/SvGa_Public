"""Verkehrsweg: Prüft die Routen im Szenenfeld ``verkehr`` (Autos auf der Straße, Züge auf dem Gleis).

Warum: Wunsch des Autors (11.12.2026), vereinzelt Verkehr auf den Karten, mehr auf dem Highway.
Format von S4 (App: verkehrsroute.ts, Kartenbau: kartenverkehr.py):
``{"name", "art": "auto"|"zug", "route": [[x,y], …] Eckpunkte, "enden": ["rand"|"station", …],
"dichte": "stadt"|"land"|"highway", "gegen": N, "halt": [x,y], "bilder": [...], "wenn": …}``.

Je Route:
- jeder Abschnitt waagrecht, senkrecht oder 45°; die Felder dazwischen schrittweise;
- Auto auf Straßenboden, Zug auf Gleis; kein Feld in einer Sperre (verkehrsnetz.py);
- Enden nach ``enden`` am Kartenrand oder an Bahnhof und Depot;
- an einer Ecke dreht die Fahrt höchstens 45° (acht Fahrzeugbilder; eine Ecke um 90° bekommt ein
  schräges Feld dazwischen);
- Gegenspur (``gegen``): dieselbe Route rückwärts, N Felder nach rechts versetzt, an Ecken um die
  Summe beider Normalen (Regel von S4), liegt ebenfalls auf der Fahrbahn und frei;
- ``halt`` liegt auf der Route, die ``bilder`` stehen im Katalog, ``dichte`` ist bekannt;
- ``"story": true`` (Story-Fahrt auf Ansage, S4 12.12.2026) prüft dasselbe; ``"piste": true``
  erlaubt unbefestigte Böden (verkehrsnetz.PISTENBOEDEN), etwa die Lehmstraße in Ghost Town;
- niemand steht auf einer Fahrspur oder geht auf ihr entlang (verkehrsstau.py, 24.12.2026).

Aufruf: ``python -m pipeline.abenteuer.verkehrsweg`` (Rückgabe 1 bei Befunden).
Dauertest: ``pipeline/tests/test_abenteuer_verkehrsweg.py`` („0 Befunde“).
"""

import json
import os
import sys
from pathlib import Path

from pipeline.abenteuer.gleisnaht import gleisfelder
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.verkehrsnetz import (
    Feld,
    drehung,
    endziele,
    fahrbahn,
    gleis,
    piste,
    pruefe_route,
    sperren,
)
from pipeline.abenteuer.verkehrsstau import stationen_je_szene, staubefunde
from pipeline.abenteuer.weltpuzzle import groesse

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
DICHTEN = {"stadt", "land", "highway"}
BOGEN_HOECHSTENS = 20  # Felder; Grenze der Prüfung von S4 (kartenverkehr.py)
ARTEN = {"auto", "bus", "fernbus", "zug"}  # Straßenfahrzeuge und Zug (Vorgaben der App je Art)
SACKGASSE_NAH = 2  # Felder Fahrbahn, die hinter einem Sackgassenende noch liegen dürfen


def _richtung(a: Feld, b: Feld) -> Feld | None:
    """Einheitsschritt von a nach b oder None, wenn der Abschnitt nicht gerade oder 45° ist."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    if (dx, dy) == (0, 0) or (dx and dy and abs(dx) != abs(dy)):
        return None
    return ((dx > 0) - (dx < 0), (dy > 0) - (dy < 0))


def _punkte(ecken: list) -> list[Feld]:
    """Eckpunkte ohne Bogenhalbmesser: [x, y] oder [x, y, r] → (x, y)."""
    return [(int(e[0]), int(e[1])) for e in ecken]


def bogenecken(ecken: list) -> set[Feld]:
    """Ecken mit Bogenhalbmesser r > 0 (Format von S4, 11.12.2026: [x, y, r], oberwelt/verkehrsbogen.ts).

    Warum: Dort fährt die App einen Kreisbogen, der beide Abschnitte berührt; die Ecke ist kein Knick.
    Beispiel: Wüstenzug Desert Springs [56, 4, 3.5] am Gleisbogen wc15GleisbogenLinksUnten.
    """
    return {(int(e[0]), int(e[1])) for e in ecken if len(e) > 2 and e[2] > 0}


def bogenbefunde(ecken: list) -> list[str]:
    """Halbmesser außerhalb 0 bis BOGEN_HOECHSTENS Felder (Grenze der Prüfung von S4)."""
    return [
        f"Bogen an {tuple(e[:2])}: Halbmesser {e[2]} nicht in 0 bis {BOGEN_HOECHSTENS}"
        for e in ecken
        if len(e) > 2 and not 0 <= e[2] <= BOGEN_HOECHSTENS
    ]


def routenfelder(ecken: list) -> tuple[list[Feld], list[str]]:
    """Alle Felder einer Route aus ihren Eckpunkten (Ecken einmal) und Befunde zu schiefen Abschnitten.

    Beispiel: [(0, 20), (3, 20), (5, 18)] → (0,20) (1,20) (2,20) (3,20) (4,19) (5,18).
    Sonderfall: Eckpunkte mit Bogenhalbmesser [x, y, r] zählen wie [x, y]; der Bogen schneidet die
    Ecke, die Felder des Rechtecks dazwischen liegen auf Gleisbögen ohnehin im Gleis.
    """
    ecken = _punkte(ecken)
    felder, befunde = [tuple(ecken[0])], []
    for a, b in zip(ecken, ecken[1:], strict=False):
        schritt = _richtung(tuple(a), tuple(b))
        if schritt is None:
            befunde.append(f"Abschnitt {tuple(a)} → {tuple(b)} weder gerade noch 45°")
            continue
        x, y = a
        while (x, y) != tuple(b):
            x, y = x + schritt[0], y + schritt[1]
            felder.append((x, y))
    return felder, befunde


# Halbe Länge eines haltenden Fahrzeugs in Feldern, mit Luft (Bus mit Bögen in echten Proportionen
# etwa 6,5 Felder lang). Züge prüft das nicht: ihr Halt ist der Bahnsteig am Gleis.
HALT_HALB = {"bus": 3.5, "fernbus": 3.5, "auto": 2.0}
HALT_HALB_SONST = 2.5


def haltbefunde(eintrag: dict) -> list[str]:
    """Ein Fahrzeug hält nur auf einem geraden Abschnitt (Wunsch des Hauptchats 19.12.2026: Ein
    stehender Bus steht nie schräg). Der Halt liegt auf einem waagrechten oder senkrechten Abschnitt
    und ist von beiden Ecken mindestens die halbe Fahrzeuglänge entfernt, dazu der Bogenhalbmesser
    einer runden Ecke.
    Beispiel: Cedar Creek, Route … [29,22] [33,26] [42,26] …, Halt (35,26): nur 2 Felder hinter der
    Schräge, Befund; Halt (37,26): 4 Felder, in Ordnung.
    """
    if eintrag.get("art") == "zug":
        return []
    halb = HALT_HALB.get(eintrag.get("art", "auto"), HALT_HALB_SONST)
    hx, hy = eintrag["halt"][:2]
    roh = eintrag["route"]
    for a, b in zip(roh, roh[1:], strict=False):
        (ax, ay), (bx, by) = a[:2], b[:2]
        waagrecht = ay == by == hy and min(ax, bx) <= hx <= max(ax, bx)
        senkrecht = ax == bx == hx and min(ay, by) <= hy <= max(ay, by)
        if not (waagrecht or senkrecht):
            continue
        bis_a = abs(hx - ax) + abs(hy - ay) - (a[2] if len(a) > 2 else 0)
        bis_b = abs(hx - bx) + abs(hy - by) - (b[2] if len(b) > 2 else 0)
        erstes, letztes = a is roh[0], b is roh[-1]
        if (erstes or bis_a >= halb) and (letztes or bis_b >= halb):
            return []
    return [
        f"halt {tuple(eintrag['halt'][:2])} nicht auf einem geraden Stück (je {halb} Felder bis zur Ecke)"
    ]


def gegenspur(ecken: list[Feld], versatz: int) -> list[Feld]:
    """Eckpunkte der Gegenspur: rückwärts, je Ecke um die Summe der Normalen (dy, -dx) mal N versetzt.

    Beispiel von S4: [[0,20],[39,20],[39,10]] mit gegen 2 → [[37,10],[37,18],[0,18]].
    """
    punkte = _punkte(ecken)
    normalen = []
    for a, b in zip(punkte, punkte[1:], strict=False):
        dx, dy = _richtung(a, b) or (0, 0)
        normalen.append((dy, -dx))
    versetzt = []
    for i, (x, y) in enumerate(punkte):
        anliegend = normalen[max(i - 1, 0) : i + 1]
        nx = (sum(n[0] for n in set(anliegend)), sum(n[1] for n in set(anliegend)))
        punkt = [x + nx[0] * versatz, y + nx[1] * versatz]
        versetzt.append(punkt + list(ecken[i][2:3]))  # Bogenhalbmesser bleibt an der Ecke
    return versetzt[::-1]


def _knicke(felder: list[Feld], boegen: frozenset[Feld] = frozenset()) -> list[str]:
    """Ecken, an denen die Fahrt mehr als 45° auf einmal dreht (Ecken mit Bogen ausgenommen)."""
    schritte = [(b[0] - a[0], b[1] - a[1]) for a, b in zip(felder, felder[1:], strict=False)]
    return [
        f"Ecke {felder[i + 1]} dreht über 45° (schräges Feld dazwischen setzen)"
        for i, (a, b) in enumerate(zip(schritte, schritte[1:], strict=False))
        if drehung(a, b) > 1 and felder[i + 1] not in boegen
    ]


def bogenenden(felder: list[Feld], bogen: set[Feld]) -> set[Feld]:
    """Zugenden, hinter denen das Gleis in einen Bogen übergeht (bis SACKGASSE_NAH + 1 Felder voraus).

    Warum: Wunsch des Autors (12.12.2026), der Wüstenzug fährt im Bild nur gerade: Er blendet aus,
    wo das senkrechte Gleis am Ostrand aus dem Bild biegt, und ein, wo es aus dem Bogen vom Ostrand
    kommt. Beispiel: Desert Springs [[56, 25], [56, 12]], Bögen auf (56, 26) und (56, 8).
    """
    enden = set()
    for ende, nachbar in ((felder[0], felder[1]), (felder[-1], felder[-2])):
        dx, dy = ende[0] - nachbar[0], ende[1] - nachbar[1]
        if any((ende[0] + k * dx, ende[1] + k * dy) in bogen for k in range(1, SACKGASSE_NAH + 2)):
            enden.add(ende)
    return enden


def sackgassenenden(felder: list[Feld], fahrbahn_felder: set[Feld], gesperrt: set[Feld]) -> set[Feld]:
    """Enden, hinter denen die Fahrbahn in Fahrtrichtung aufhört (Wendehammer, Hafen, Vorplatz).

    Warum: Ein Auto, das in eine Sackgasse fährt, blendet dort aus wie an einer Station (Format von
    S4: „station“ blendet über ein Feld ein und aus). Beispiel: Maple Falls, Ende der Hauptstraße
    bei x 3 (Schild „Sackgasse“); Port Delacroix, Sandsäcke auf der Fahrbahn am Hafen.
    """
    enden = set()
    for ende, nachbar in ((felder[0], felder[1]), (felder[-1], felder[-2])):
        dx, dy = ende[0] - nachbar[0], ende[1] - nachbar[1]
        voraus = [(ende[0] + k * dx, ende[1] + k * dy) for k in range(1, SACKGASSE_NAH + 2)]
        if any(f not in fahrbahn_felder or f in gesperrt for f in voraus):
            enden.add(ende)
    return enden


def _spur(
    felder: list[Feld], eintrag: dict, netz: dict, enden: tuple[str, str], boegen: frozenset[Feld]
) -> list[str]:
    """Befunde einer Spur (Hauptroute oder Gegenspur) ohne die Knickzählung von pruefe_route."""
    auto = eintrag.get("art", "auto") != "zug"  # Pkw und Busse fahren auf der Straße
    erlaubt = netz["fahrbahn"] if auto else netz["gleis"]
    if auto and eintrag.get("piste"):
        erlaubt = erlaubt | piste(netz["szene"])
    gesperrt = sperren(netz["szene"], netz["katalog"], eintrag.get("wenn", ""), eintrag.get("story", False))
    if len(felder) < 2:
        zusatz: set[Feld] = set()
    elif auto:
        zusatz = sackgassenenden(felder, erlaubt, gesperrt)
    else:
        zusatz = bogenenden(felder, netz["bogen"])
    ziele = netz["ziele"] | zusatz
    befunde = pruefe_route(felder, erlaubt, gesperrt, ziele, netz["groesse"], enden)
    # Die Ecke eines Bogens fährt das Fahrzeug nicht an (es schneidet sie); in der abgerundeten
    # Außenkurve einer Straße liegt sie oft auf Gras (Serpentine der Bergstraße, 12.12.2026).
    ecken = {f"{e} liegt nicht auf der Fahrbahn" for e in boegen}
    return [b for b in befunde if "Knick" not in b and b not in ecken] + _knicke(felder, boegen)


def pruefe_eintrag(eintrag: dict, netz: dict) -> list[str]:
    """Befunde einer Route aus ``verkehr`` (netz: szene, katalog, fahrbahn, gleis, ziele, groesse).

    Beispiel: Highway hinter dem Diner, Reihe 17 nach Osten mit ``gegen`` 2 (Reihe 15 nach Westen) → [].
    """
    befunde = []
    if eintrag.get("art", "auto") not in ARTEN:
        befunde.append(f"art {eintrag.get('art')} unbekannt")
    if eintrag.get("dichte", "stadt") not in DICHTEN:
        befunde.append(f"dichte {eintrag.get('dichte')} unbekannt")
    felder, schief = routenfelder(eintrag["route"])
    enden = tuple(eintrag.get("enden", ["rand", "rand"]))
    befunde += schief + bogenbefunde(eintrag["route"])
    befunde += _spur(felder, eintrag, netz, enden, frozenset(bogenecken(eintrag["route"])))
    if eintrag.get("gegen"):
        gegen_ecken = gegenspur(eintrag["route"], int(eintrag["gegen"]))
        gegen, _ = routenfelder(gegen_ecken)
        boegen = frozenset(bogenecken(gegen_ecken))
        befunde += [f"Gegenspur: {b}" for b in _spur(gegen, eintrag, netz, enden[::-1], boegen)]
    if "halt" in eintrag and tuple(eintrag["halt"]) not in felder:
        befunde.append(f"halt {tuple(eintrag['halt'])} liegt nicht auf der Route")
    if "halt" in eintrag:
        befunde += haltbefunde(eintrag)
    if "steht" in eintrag and not (eintrag.get("story") and "halt" in eintrag):
        befunde.append("steht nur mit story und halt (Fahrzeug steht am Halt)")
    bekannt = netz.get("fahrzeuge")
    if bekannt is not None:
        teile = [t for bild in eintrag.get("bilder", []) for t in bild.split("+")]
        befunde += [f"Fahrzeugbild {t} fehlt in spiel/fahrzeuge" for t in teile if t not in bekannt]
    return befunde


def fahrzeugbilder() -> set[str] | None:
    """Namen der Fahrzeugbögen im privaten Paket (spiel/fahrzeuge/<pkw|bus|zug>/NAME.png).

    Warum: ``bilder`` nennt Bögen, keine Katalogmöbel (S4, 11.12.2026); ein Zug ist eine Kette
    „lok+personenwagen+…“. Ohne Paket (``SVGA_PRIVAT`` fehlt) entfällt die Prüfung (None).
    """
    wurzel = os.environ.get("SVGA_PRIVAT")
    ordner = Path(wurzel) / "spiel" / "fahrzeuge" if wurzel else None
    if ordner is None or not ordner.is_dir():
        return None
    return {p.stem for p in ordner.glob("*/*.png") if not p.stem.endswith("_abbiegen")}


def _bogenfelder(szene: dict, katalog: dict) -> set[Feld]:
    """Felder der Gleisbögen (gleisnaht.gleisfelder: alle Gleisfelder ohne gerade Stücke)."""
    alle, waagrecht, senkrecht = gleisfelder(szene, katalog)
    return alle - waagrecht - senkrecht


def namensgleiche(szene: dict) -> list[str]:
    """Routen, die wie ein Auslöser, eine Figur oder ein Möbel (``id``) der Szene heißen.

    Warum: Viele Werkzeuge lesen die Objekte aller Kartenebenen nach Namen; eine Route „wuestenzug“
    neben dem Auslöser „wuestenzug“ machte ihren Startpunkt zur Ankunft (Port Delacroix, 12.12.2026).
    """
    andere = {a["name"] for a in szene.get("ausloeser", [])}
    andere |= {f.get("name") for f in szene.get("figuren", [])}
    andere |= {o.get("id") for o in szene.get("objekte", [])}
    routen = [r["name"] for r in szene.get("verkehr", [])]
    return [f"Route {name} heißt wie ein Objekt der Szene" for name in routen if name in andere]


def befunde_der_szene(datei: Path, katalog: dict) -> list[str]:
    """Alle Befunde der Routen einer Szene, je Zeile „szene route: Befund“."""
    szene = json.loads(datei.read_text(encoding="utf-8"))
    if not szene.get("verkehr"):
        return []
    netz = {
        "szene": szene,
        "fahrbahn": fahrbahn(szene),
        "gleis": gleis(szene, katalog),
        "bogen": _bogenfelder(szene, katalog),
        "ziele": endziele(szene, katalog),
        "groesse": groesse(szene),
        "katalog": katalog,
        "fahrzeuge": fahrzeugbilder(),
    }
    return [f"{datei.stem}: {b}" for b in namensgleiche(szene)] + [
        f"{datei.stem} {e.get('name', '?')}: {b}" for e in szene["verkehr"] for b in pruefe_eintrag(e, netz)
    ]


def fahrspuren(szene: dict) -> dict[str, set[Feld]]:
    """Spurname → Felder der Autos und Busse, mit Gegenspuren, ohne Story-Fahrten und Züge.

    Beispiel: „arenastrasse“ (Reihe 38, ``gegen`` 2) → arenastrasse und arenastrasse:gegen (Reihe 36).
    """
    spuren = {}
    for e in szene.get("verkehr") or []:
        if e.get("story") or e.get("art") == "zug":
            continue
        spuren[e["name"]] = set(routenfelder(e["route"])[0])
        if e.get("gegen"):
            spuren[f"{e['name']}:gegen"] = set(routenfelder(gegenspur(e["route"], int(e["gegen"])))[0])
    return spuren


def alle_befunde(ordner: Path = SZENEN) -> list[str]:
    """Befunde aller Szenen mit ``verkehr``: Routen und wer auf ihnen steht."""
    katalog = lade_moebel()
    stationen = stationen_je_szene()
    aus = []
    for datei in sorted(ordner.glob("*.json")):
        aus += befunde_der_szene(datei, katalog)
        szene = json.loads(datei.read_text(encoding="utf-8"))
        aus += staubefunde(datei.stem, szene, fahrspuren(szene), stationen.get(datei.stem, []))
    return aus


def main(argumente: list[str]) -> int:
    """Druckt die Befunde; Rückgabe 1, wenn es welche gibt."""
    befunde = alle_befunde()
    print("\n".join(befunde) or "0 Befunde")
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
