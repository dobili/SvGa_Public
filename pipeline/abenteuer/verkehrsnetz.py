"""Verkehrsnetz: Fahrbahn, Gleis, Sperren und Endziele je Karte, Prüfung einer Route als Feldfolge.

Warum: Wunsch des Autors (11.12.2026): Auf den Karten soll vereinzelt Verkehr fahren, Autos auf der
Straße, Züge auf dem Gleis. Die App (S4) liest Routen aus dem Szenenfeld ``verkehr``; dieses Modul
ist der Kern des Prüfwerkzeugs ``verkehrsweg``, unabhängig vom genauen Format der Szene: Eine Route
ist hier eine Folge von Feldern (x, y) mit ihrer Art („strasse“ oder „gleis“).

Eine Route ist in Ordnung, wenn
- jeder Schritt zum Nachbarfeld geht (auch schräg, acht Richtungen),
- jedes Feld auf ihrer Fahrbahn liegt (Straßenböden oder Gleisstücke) und keine Sperre trifft,
- sie an beiden Enden am Kartenrand liegt oder an einem Bahnhof oder Depot,
- die Fahrtrichtung je Schritt höchstens um 45° dreht (die Fahrzeugbilder kennen acht Richtungen;
  ein Knick um 90° in einem Schritt sähe aus wie ein Sprung).

Abhängigkeiten: kartenbau.py (platziere, raster, sperrfelder), gleisnaht.py (gleisfelder).
"""

from pipeline.abenteuer.gleisnaht import gleisfelder
from pipeline.abenteuer.kartenbau import platziere, raster, sperrfelder
from pipeline.abenteuer.kartentiled import GESPERRT

Feld = tuple[int, int]

STRASSENBOEDEN = {"asphalt", "asphaltMitte", "asphaltMitteSenkrecht", "landstrasse"}
# Ziele, an denen eine Route enden darf, ohne den Rand zu erreichen (Name des Möbels enthält es).
ENDZIELE = ("Bahnhof", "Bahnsteig", "Depot", "Garage", "Prellbock", "Tankstelle")
ENDZIEL_NAH = 2  # Felder zwischen Routenende und Endziel
RAND_NAH = 0  # „rand“ heißt genau auf dem Kartenrand, wie kartenverkehr.py von S4 prüft
FAHRWEG_ARTEN = {"gleis", "bruecke"}  # Möbel, die die Fahrbahn bilden und sie nicht sperren


def fahrbahn(szene: dict) -> set[Feld]:
    """Felder mit Straßenboden (``boeden`` der Szene oder Grundboden ``boden``).

    Beispiel: Desert Springs, Reihen 18 bis 20 (Asphalt mit Mittelstreifen) bis zum Westrand.
    """
    zeichen = {z for z, boden in (szene.get("boeden") or {}).items() if boden in STRASSENBOEDEN}
    if szene.get("boden") in STRASSENBOEDEN:
        zeichen.add(".")
    return {(x, y) for y, zeile in enumerate(szene["raster"]) for x, z in enumerate(zeile) if z in zeichen}


def gleis(szene: dict, katalog: dict) -> set[Feld]:
    """Felder aller Gleisstücke ohne Prellböcke (gleisnaht.gleisfelder)."""
    return gleisfelder(szene, katalog)[0]


def _nie_zugleich(objekt_wenn: str, route_wenn: str) -> bool:
    """Steht das Objekt nie, während die Route fährt? Objekt „nicht X“ und Route setzt X voraus.

    Beispiel: Umzugs-LKW in Maple Falls (``nicht ankunftGesehen``) gegen die Route der Hauptstraße
    (``ankunftGesehen``): Wenn Autos fahren, ist der LKW weg.
    """
    worte = objekt_wenn.split()
    if len(worte) != 2 or worte[0] != "nicht":
        return False
    teile = route_wenn.replace("(", " ").replace(")", " ").split()
    return any(w == worte[1] and (i == 0 or teile[i - 1] != "nicht") for i, w in enumerate(teile))


def sperren(szene: dict, katalog: dict, route_wenn: str = "") -> set[Feld]:
    """Gesperrte Felder: Wand, Wasser, Leere im Raster und Möbel mit Kollision, ohne Gleis und Brücke.

    Sonderfall: Ein geparktes Auto auf der Fahrbahn sperrt; eine Route muss um es herum. Ein Möbel,
    das nie zugleich mit der Route steht (``route_wenn``, siehe _nie_zugleich), sperrt nicht.
    """
    zeilen = raster(szene)
    gesperrt = {(x, y) for y, zeile in enumerate(zeilen) for x, z in enumerate(zeile) if z in GESPERRT}
    gesetzt, _ = platziere(szene, katalog)
    for stueck in gesetzt:
        if katalog.get(stueck["name"], {}).get("art") in FAHRWEG_ARTEN:
            continue
        if not _nie_zugleich(stueck.get("wenn", ""), route_wenn):
            gesperrt |= sperrfelder(stueck)
    return gesperrt


def endziele(szene: dict, katalog: dict) -> set[Feld]:
    """Felder der Bahnhöfe, Bahnsteige, Depots, Garagen und Prellböcke der Karte."""
    gesetzt, _ = platziere(szene, katalog)
    felder: set[Feld] = set()
    for stueck in gesetzt:
        if any(wort in stueck["name"] for wort in ENDZIELE):
            felder |= sperrfelder(stueck) or {(stueck["x"] // 16, stueck["y"] // 16)}
    return felder


def _am_rand(feld: Feld, breite: int, hoehe: int) -> bool:
    """Liegt das Feld auf dem Kartenrand oder jenseits davon (negativer Abstand zählt mit)?"""
    x, y = feld
    return min(x, y, breite - 1 - x, hoehe - 1 - y) <= RAND_NAH


def _nahe(feld: Feld, ziele: set[Feld]) -> bool:
    return any(max(abs(feld[0] - x), abs(feld[1] - y)) <= ENDZIEL_NAH for x, y in ziele)


def drehung(a: Feld, b: Feld) -> int:
    """Drehung zwischen zwei Schritten in Achteln (0 geradeaus, 1 = 45°, 2 = 90°, 4 = Kehrt)."""
    richtungen = [(1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1)]
    unterschied = abs(richtungen.index(a) - richtungen.index(b)) % 8
    return min(unterschied, 8 - unterschied)


def pruefe_route(
    felder: list[Feld],
    erlaubt: set[Feld],
    gesperrt: set[Feld],
    ziele: set[Feld],
    groesse: tuple[int, int],
    enden: tuple[str, str] | None = None,
) -> list[str]:
    """Befunde einer Route (leer = in Ordnung).

    Eingaben: Feldfolge, Fahrbahn (Straße oder Gleis), Sperren, Endziele, (Breite, Höhe) der Karte,
    ``enden`` je Ende „rand“ oder „station“ (Format von S4, Szenenfeld ``verkehr``); ohne Angabe
    genügt eines von beiden.
    Beispiel: Wüstenzug in Desert Springs vom Ostrand (59,28) über den Bogen zum Bahnhof → [].
    """
    befunde = []
    if len(felder) < 2:
        return ["Route hat weniger als zwei Felder"]
    for feld in felder:
        if not (0 <= feld[0] < groesse[0] and 0 <= feld[1] < groesse[1]):
            continue  # jenseits des Kartenrands unsichtbar (S4, 12.12.2026: Gleis hinter dem Rand)
        if feld not in erlaubt:
            befunde.append(f"{feld} liegt nicht auf der Fahrbahn")
        if feld in gesperrt:
            befunde.append(f"{feld} trifft eine Sperre")
    schritte = [(b[0] - a[0], b[1] - a[1]) for a, b in zip(felder, felder[1:], strict=False)]
    for (a, b), schritt in zip(zip(felder, felder[1:], strict=False), schritte, strict=False):
        if schritt == (0, 0) or max(abs(schritt[0]), abs(schritt[1])) > 1:
            befunde.append(f"Sprung von {a} nach {b}")
    gueltig = [s for s in schritte if s != (0, 0) and max(abs(s[0]), abs(s[1])) == 1]
    for nummer, (a, b) in enumerate(zip(gueltig, gueltig[1:], strict=False)):
        if drehung(a, b) > 1:
            befunde.append(f"Knick über 45° nach Schritt {nummer + 1}")
    for ende, art in zip((felder[0], felder[-1]), enden or (None, None), strict=True):
        am_rand, an_station = _am_rand(ende, *groesse), _nahe(ende, ziele)
        if art == "rand" and not am_rand:
            befunde.append(f"Ende {ende} soll am Kartenrand liegen")
        elif art == "station" and not an_station:
            befunde.append(f"Ende {ende} soll an Bahnhof oder Depot liegen")
        elif art is None and not (am_rand or an_station):
            befunde.append(f"Ende {ende} weder am Rand noch an Bahnhof oder Depot")
    return befunde
