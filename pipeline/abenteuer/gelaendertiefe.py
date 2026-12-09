"""Geländer unter dem Helden: Teil der Z-Prüfung (konturkollision_tiefe.py, KARTENREGELN 10.95).

Warum (Befund eines Helfers, 2.12.2026): Brücken, Stege und Bühnen liegen auf der Bodenebene (Tiefe 1,
unter allen Figuren). Ihre Geländer, Holme und Kanten stehen aber aufrecht im Bild. Steht der Held auf
dem Deck, muss das Geländer südlich von ihm (weiter unten im Bild) über ihm liegen, sonst steht er im
Bild vor oder auf dem Geländer. Das leisten Teilbereiche mit eigener Sortierlinie (teilbereiche.ts);
sie wirkten an flachen Bildern bis 2.12.2026 nicht, und die alte Z-Prüfung fand das nicht, weil sie
bei Bildern, die man betritt, nur nach Teilen über dem Helden suchte.

Regel: Der Held steht auf einem Bild, das man betritt (Punkt im deckenden Rahmen). Eine Sperrzelle des
Bildes (``maske_fein``, auch ohne Kollision: die Bauteile tragen dort Geländer und Holme ein) liegt in
den Spalten seines Fußkörpers und beginnt an oder bis eine halbe Kachel unter seiner Fußlinie (so weit
ragt das gezeichnete Geländer über seinen Fuß, also über die Füße des Helden); Spalten, in denen er mit
den Füßen schon in der Sperre steht, zählen nicht. Liegt das Bildteil mit dieser Zelle (Teilbereich
oder Rest des Bildes) unter ihm und schneidet sein Bild, ist es ein Befund.
Abhilfe: Teilbereich mit Sortierlinie um das Geländer (Katalog, bauteilregeln.py) oder ein Aufsatz
(aufsaetze.py).

Zweite Regel „Geländer deckt“ (Befund N2890, 2.12.2026, Foto: auf der unteren Bahn eines quer liegenden
Stegs sah man vom Helden fast nur den Kopf): Ein quer liegendes Geländer vor dem Helden (Teilbereich mit
eigener Linie, breiter als doppelt so hoch, über ihm gezeichnet) darf seine Füße höchstens
GELAENDER_KNAPP Pixel decken: Seine Oberkante liegt in den Spalten des Fußkörpers höchstens so weit über
der Fußlinie. Abhilfe: Das Geländer sperrt bis knapp unter seine Oberkante (bauteilregeln.gelaender_vorn).
Beispiel: cc7Fussbruecke mit Sperre nur am Fuß des Geländers (Zellreihe 7), Held mit den Füßen auf
Reihe 6 (Fußlinie 28, Geländer ab 24) → 4 Pixel gedeckt: Befund.
Beispiel: mf11HolzbrueckeQuer ohne wirksame Teilbereiche, Held auf dem Deck mit dem Punkt 30 px unter
der Oberkante → das Südgeländer (Zellen 40 bis 48) liegt mit Tiefe 1 unter ihm: Befund.
"""

from collections.abc import Callable

from pipeline.abenteuer.bauteiltypen import GELAENDER_KNAPP, LINIE_VERHAELTNIS
from pipeline.abenteuer.engstelle import KOERPER_HALB, KOERPER_OBEN, KOERPER_UNTEN
from pipeline.abenteuer.heldtiefe import bildteile, heldbild, in_welt, schneiden
from pipeline.abenteuer.kollisionfein import ZP, K, maskenzellen

Punkt = tuple[float, float]
Rechteck = tuple[float, float, float, float]
Tiefe = Callable[[float, float], float]  # Tiefe des Helden an einem Punkt
# So weit über seinem Fuß (der Sperre) reicht ein gezeichnetes Geländer höchstens: eine halbe Kachel.
GELAENDERHOEHE = K // 2
# Bilder, deren Lage geprüft ist (Name → Grund); sie zählen für diesen Befund nicht.
GEPRUEFT: dict[str, str] = {
    "sc27Festbuehne": "Vorderkante der Bühne ist die Sperre selbst (52 bis 56), sie ragt nicht über die Füße",
    "treppeZumBetrachter": "Handläufe laufen neben dem Lauf in die Tiefe, keine Querkante vor dem Helden",
    "wr9EisenbrueckeHoch": "Brückenköpfe: Pfeilerkante unter dem begehbaren Kopf, kein Geländer",
    "wr18EisenbrueckeFlach": "Brückenköpfe wie wr9EisenbrueckeHoch (flache Fassung)",
    "gt27SaloonTreppe": (
        "OFFEN: Fuß in boden_bereiche hebt den Helden über alle Teile des Bildes (heldtiefe.ts), auch über "
        "den vorderen Handlauf; ein Teilbereich hilft erst, wenn Bodenbereiche Geländerteile auslassen"
    ),
}


# Bilder, an denen ein Geländer den Helden gewollt mehr als knapp deckt (Name → Grund); leer seit 3.12.2026.
GEPRUEFT_DECKT: dict[str, str] = {}


def gelaenderzellen(stueck: dict) -> list[Rechteck]:
    """Die Sperrzellen der feinen Maske in Weltpixeln, auch ohne Kollision (Geländer, Holme, Kanten).
    Nur ``maske_fein``: Die grobe Maske fehlt flachen Bildern oft und gälte dann als ganz gesperrt.
    Beispiel: Steg auf (0, 0) mit ``maske_fein`` [„....“, „#...“] → [(0, 4, 4, 8)]."""
    if not isinstance(stueck.get("maske_fein"), list):
        return []
    x, y = stueck["x"], stueck["y"]
    return [(x + a * ZP, y + b * ZP, x + (a + 1) * ZP, y + (b + 1) * ZP) for a, b in maskenzellen(stueck)]


def _teil_von(teile: list[tuple[Rechteck, float]], zelle: Rechteck) -> tuple[Rechteck, float] | None:
    """Das Bildteil, in dem die Mitte der Zelle liegt (wie heldtiefe.ts, imAusschnitt)."""
    mx, my = (zelle[0] + zelle[2]) / 2, (zelle[1] + zelle[3]) / 2
    for r, t in teile:
        if r[0] <= mx < r[2] and r[1] <= my < r[3]:
            return r, t
    return None


def liegt_darunter(teile: list, zellen: list[Rechteck], x: float, y: float, tiefe: float) -> bool:
    """Ob ein Geländer vor dem Helden (Punkt x, y, Zeichentiefe ``tiefe``) unter ihm liegt. Steht er mit
    den Füßen in einer Spalte schon in der Sperre (im Geländer selbst, neben dem Längsgeländer eines
    Stegs), zählt diese Spalte nicht: Dort ist vorn und hinten nicht bestimmt."""
    fuss = y + KOERPER_UNTEN
    sichtbar = heldbild(x, y)[:3] + (fuss,)
    spalten = [z for z in zellen if z[0] < x + KOERPER_HALB and z[2] > x - KOERPER_HALB]
    unter_den_fuessen = {z[0] for z in spalten if z[1] < fuss <= z[3]}
    for z in spalten:
        if z[0] in unter_den_fuessen or z[1] < fuss or z[1] >= fuss + GELAENDERHOEHE:
            continue  # im Geländer, nördlich der Füße oder tiefer, als ein Geländer hoch ist
        teil = _teil_von(teile, z)
        if teil and teil[1] < tiefe and schneiden(teil[0], sichtbar):
            return True
    return False


def gelaender_falsch(stueck: dict, angabe: dict, innen: list[Punkt], tiefe: Tiefe) -> list:
    """Stellen (Punkte des Helden auf dem Bild), an denen ein Geländer vor ihm unter ihm liegt.
    ``innen``: Punkte im deckenden Rahmen eines Bildes, das man betritt; ``tiefe``: Tiefe des Helden
    an einem Punkt wie die App (konturkollision_tiefe.Heldtiefen.tiefe)."""
    zellen = gelaenderzellen(stueck)
    if not zellen or stueck["name"] in GEPRUEFT:
        return []
    teile = [(in_welt(stueck, t), t.tiefe) for t in bildteile(stueck, angabe)]
    return [(x, y) for x, y in innen if liegt_darunter(teile, zellen, x, y, tiefe(x, y))]


def _quer(r: Rechteck) -> bool:
    """Ob ein Bildteil quer liegt wie ein Geländer vor dem Deck (breiter als doppelt so hoch)."""
    return r[2] - r[0] >= LINIE_VERHAELTNIS * (r[3] - r[1])


def auf_dem_deck(zellen: list[Rechteck], x: float, y: float) -> bool:
    """Ob der Held (Punkt x, y) zwischen zwei Sperren steht: in den Spalten seines Fußkörpers eine
    Sperrzelle nördlich seines Körpers (hinteres Geländer) und eine südlich seiner Fußlinie (vorderes).
    Warum: Wer am Ufer nördlich der Brücke hinter dem hinteren Fachwerk steht, steht zu Recht dahinter.
    Beispiel: cc7Fussbruecke, Punkt 20 px unter der Oberkante → Reihe 1 darüber, Reihe 7 darunter: ja."""
    fuss = y + KOERPER_UNTEN
    spalten = [z for z in zellen if z[0] < x + KOERPER_HALB and z[2] > x - KOERPER_HALB]
    return any(z[3] <= y + KOERPER_OBEN for z in spalten) and any(z[1] >= fuss for z in spalten)


def deckt_zu_viel(teile: list, zellen: list[Rechteck], x: float, y: float, tiefe: float) -> bool:
    """Ob ein quer liegendes, aufrechtes Teil (Teilbereich mit Linie) über dem Helden (Punkt x, y,
    Zeichentiefe ``tiefe``) auf dem Deck mehr als GELAENDER_KNAPP Pixel seiner Füße deckt: Es liegt
    tiefer als er, überdeckt die Spalten seines Fußkörpers und beginnt mehr als GELAENDER_KNAPP über
    seiner Fußlinie."""
    if not auf_dem_deck(zellen, x, y):
        return False
    fuss = y + KOERPER_UNTEN
    for r, t, linie in teile:
        if not linie or t <= tiefe or not _quer(r) or r[3] <= fuss:
            continue
        if r[0] < x + KOERPER_HALB and r[2] > x - KOERPER_HALB and fuss - r[1] > GELAENDER_KNAPP:
            return True
    return False


def gelaender_deckt(stueck: dict, angabe: dict, innen: list[Punkt], tiefe: Tiefe) -> list:
    """Stellen (Punkte des Helden auf einem Bild, das man betritt), an denen ein Geländer vor ihm mehr als
    seine Füße deckt (zweite Regel im Dateikopf). ``tiefe`` wie bei ``gelaender_falsch``."""
    zellen = gelaenderzellen(stueck)
    if not zellen or stueck["name"] in GEPRUEFT_DECKT:
        return []
    teile = [(in_welt(stueck, t), t.tiefe, t.linie) for t in bildteile(stueck, angabe)]
    if not any(linie for _, _, linie in teile):
        return []
    return [(x, y) for x, y in innen if deckt_zu_viel(teile, zellen, x, y, tiefe(x, y))]


def gelaender_befund(stueck: dict, angabe: dict, innen: list[Punkt], tiefe: Tiefe) -> tuple[str, list] | None:
    """(Art, Stellen) für ein Bild, das man betritt: „gelaender“ (Geländer vor dem Helden liegt unter
    ihm) vor „deckt“ (Geländer deckt mehr als seine Füße), sonst None."""
    falsch = gelaender_falsch(stueck, angabe, innen, tiefe)
    if falsch:
        return ("gelaender", falsch)
    falsch = gelaender_deckt(stueck, angabe, innen, tiefe)
    return ("deckt", falsch) if falsch else None
