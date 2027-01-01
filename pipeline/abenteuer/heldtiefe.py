"""Zeichentiefe des Helden und der Bildteile wie in der App (KARTENREGELN 10.95, Phase 2B/2C).

Rolle im Gesamtbild: Kopie der Rechnung aus app/src/abenteuer/oberwelt/teilbereiche.ts
(``bildteile``, ``bodenbereiche``) und heldtiefe.ts (``tiefenquellen``, ``tiefenmoebel``,
``stehtDahinter``, ``heldtiefe``) für die Z-Prüfung (konturkollision_tiefe.py).

Warum (Auftrag 28.11.2026): Bevor die Bauteil-Ableitung (bauteilregeln.py) auf alle Gebäude geht,
muss die Z-Prüfung genau wie die App rechnen. Sie kannte bisher nur eine Tiefe je Bild; die App
zeichnet ein Bild mit ``teilbereiche`` aber in Teilen mit eigener Tiefe und hebt den Helden über
das ganze Bild, wenn sein Fuß in einem ``boden_bereich`` steht. Die Gleichheit prüfen feste Fälle
(app/src/abenteuer/oberwelt/heldtiefe.faelle.json), die der App-Test und pytest beide rechnen.

Ein gesetztes Stück ist ein Eintrag aus ``kartenbau.platziere`` (Pixel der Karte, ``tiefe`` aus der
Karte, Formfelder nur wenn geformt), dazu die Katalogangabe. Zellen haben 4 Pixel (kollisionfein).
Beispiel: Villa pd7Villa2 auf (160, 320), Fuß auf der Veranda (240, 496) → Tiefe zwischen 490 und 526.
"""

import math
from collections.abc import Iterable
from dataclasses import dataclass, field

from pipeline.abenteuer.bauteilgeometrie import abziehen
from pipeline.abenteuer.engstelle import HELD, KOERPER_HALB, KOERPER_OBEN, KOERPER_UNTEN, punkt_der_lage
from pipeline.abenteuer.kollisionfein import ZP, K, stueckzellen
from pipeline.abenteuer.objektform import hat_form
from pipeline.abenteuer.objekttiefe import katalogsicht

# Fußkörper des Helden (heldkoerper.ts, engstelle.py): HELD, KOERPER_HALB, KOERPER_OBEN, KOERPER_UNTEN.
Zelle = tuple[int, int]
Rechteck = tuple[float, float, float, float]  # x0, y0, x1, y1 (Ende ausschließlich)
# So knapp rückt der Held über eine Möbeltiefe (heldtiefe.ts KNAPP).
KNAPP = 0.01
# So knapp liegt eine Auflage über ihrer Unterlage (auflagetiefe): weniger als KNAPP, damit eine Figur
# vor der Unterlage (ueber + KNAPP) auch vor der Auflage liegt; bis zu neun Auflagen übereinander.
AUFLAGE_STUFE = 0.001
# Tiefe der Bodenebene (zeichentiefe.ts BODENTIEFE).
BODENTIEFE = 1
#: Hängeteile in der Luft (Banner, Lichterketten, Wimpel, Girlanden) liegen über allem auf der Karte,
#: wie HAENGETIEFE in zeichentiefe.ts (Befund des Autors 21.12.2026, Foto 3, Desert Springs).
HAENGETIEFE = 90_000
#: Namensteile der Hängeteile (auch haengeteile.py).
HAENGEWORTE = ("Lichterkette", "Banner", "Wimpel", "Girlande")
# Arten mit der einfachen Regel (Krone über dem Stamm, heldtiefe.ts OHNE_SEITENREGEL).
OHNE_SEITENREGEL = {"baum"}
# Bild des Helden um den Fußpunkt (heldtiefe.karten.test.ts: großzügig, PixelLab 2/3).
BILD_HALB, BILD_OBEN, BILD_UNTEN = 10, 28, 10


@dataclass(frozen=True)
class Bildteil:
    """Ein Teil des Bildes (Pixel im Katalogbild) mit Zeichentiefe; ``boden`` für ``ebene: boden``,
    ``linie`` für einen Teilbereich mit eigener Sortierlinie (Geländer, Holm, Hauswand)."""

    rechteck: Rechteck
    tiefe: float
    ganz: bool
    boden: bool = False
    linie: bool = False


@dataclass
class Tiefenmoebel:
    """Was die Regel von einem Bildteil braucht (heldtiefe.ts, Tiefenmoebel), Rechtecke in Weltpixeln."""

    name: str
    tiefe: float
    bild: Rechteck
    unterkante: dict[int, int]
    oberkante: float
    boden: list[Rechteck] = field(default_factory=list)


def maskenregel(stueck: dict) -> float:
    """Tiefe nach der Maske wie ``zeichentiefe`` ohne Sortierlinie (Mitte der letzten ganz
    gesperrten Kachelreihe, sonst der letzten mit Sperre, sonst Bildunterkante minus halbe Kachel)."""
    unten = stueck["y"] + stueck["hoehe"] - K / 2
    maske = stueck.get("maske")
    if not maske:
        return unten
    volle = [r for r, z in enumerate(maske) if z and "." not in z]
    teils = [r for r, z in enumerate(maske) if "#" in z]
    reihe = (volle or teils or [None])[-1]
    return unten if reihe is None else min(unten, stueck["y"] + (reihe + 1) * K - K / 2)


def vorgabe(stueck: dict) -> float:
    """Die Vorgabetiefe des Kartenbaus (Bildunterkante minus halbe Kachel), zählt wie keine Angabe."""
    return stueck["y"] + stueck["hoehe"] - K // 2


def app_tiefe(stueck: dict, katalog: dict) -> float:
    """Zeichentiefe des Bildes wie ``moebeltiefe`` in der App.

    Die Tiefe der Karte zählt, außer sie ist die Vorgabe des Kartenbaus; dann Bodenebene (1),
    Sortierlinie des Katalogs (ungedreht, mit Zuschnitt und Maßstab), Regel der Maske.
    Beispiel: Laterne auf y 400, sortierlinie 64 → 464.
    """
    if any(wort in stueck.get("name", "") for wort in HAENGEWORTE):
        return HAENGETIEFE  # Hängeteile über allem (zeichentiefe.ts, Befund des Autors 21.12.2026)
    if stueck["tiefe"] != vorgabe(stueck):
        return stueck["tiefe"]
    katalog = katalogsicht(katalog, stueck.get("objekttiefe") or {})  # Tiefe der Stelle
    if katalog.get("ebene") == "boden":
        return BODENTIEFE
    linie = katalog.get("sortierlinie")
    if isinstance(linie, (int, float)) and stueck.get("drehung", 0) % 360 == 0:
        oben = (stueck.get("zuschnitt") or [0, 0, 0, 0])[1]
        return stueck["y"] + max(0, linie - oben) * float(stueck.get("massstab", 1))
    return maskenregel(stueck)


def tiefe_ist_vorgabe(stueck: dict, katalog: dict) -> bool:
    """Wie ``tiefeIstVorgabe`` in teilbereiche.ts: Die Tiefe der Karte ist eine Vorgabe des Kartenbaus,
    die Bildunterkante minus halbe Kachel oder bei flachen Bildern (Bodenebene oder ohne Kollision im
    Katalog) die Bodentiefe 1 (Befund 2.12.2026: Geländer von Brücken und Stegen lagen unter dem Helden).
    Beispiel: cc7Fussbruecke mit Tiefe 1 → True; dasselbe mit Ebene 2 aus dem Editor (Tiefe 3) → False."""
    if stueck["tiefe"] == vorgabe(stueck):
        return True
    flach = katalog.get("ebene") == "boden" or not katalog.get("kollision")
    return flach and stueck["tiefe"] == BODENTIEFE


def reiner_massstab(stueck: dict) -> float | None:
    """Der Maßstab, wenn das Bild höchstens skaliert ist, sonst None (gedreht, gespiegelt, beschnitten);
    wie ``reinerMassstab`` in teilbereiche.ts. Beispiel: Schule mit Maßstab 0,802 → 0.802."""
    return None if hat_form({**stueck, "massstab": 1}) else float(stueck.get("massstab", 1))


def _geltende(stueck: dict, katalog: dict) -> list[dict]:
    """Die Teilbereiche, die gelten: höchstens skaliert, ohne eigene Tiefe der Karte (teilbereiche.ts)."""
    katalog = katalogsicht(katalog, stueck.get("objekttiefe") or {})
    bereiche = katalog.get("teilbereiche") or []
    if not bereiche or reiner_massstab(stueck) is None or not tiefe_ist_vorgabe(stueck, katalog):
        return []
    return bereiche


def bildteile(stueck: dict, katalog: dict) -> list[Bildteil]:
    """Die Teile des Bildes mit Zeichentiefe wie ``bildteile`` in teilbereiche.ts: je geltender
    Teilbereich einer (eigene Linie, Bodenebene oder Tiefe des Bildes), dann der Rest.
    Beispiel: Villa pd7Villa2 auf y 320 → Teil Haus mit 490, drei Restteile mit 526."""
    tiefe = app_tiefe(stueck, katalog)
    breite, hoehe = stueck["breite"], stueck["hoehe"]
    bereiche = _geltende(stueck, katalog)
    if not bereiche:
        return [Bildteil((0, 0, breite, hoehe), tiefe, True)]
    massstab = reiner_massstab(stueck)
    b1, h1 = (math.ceil(n / massstab) * massstab for n in (breite, hoehe))  # bis zum ganzen Bildpixel
    rest = [[0, 0, b1, h1]]
    teile: list[Bildteil] = []
    for b in bereiche:
        x0, y0, x1, y1 = (n * massstab for n in b["rechteck"])
        r = [max(0, x0), max(0, y0), min(b1, x1), min(h1, y1)]
        if r[2] <= r[0] or r[3] <= r[1]:
            continue
        rest = [s for teil in rest for s in abziehen(teil, r)]
        boden = b.get("ebene") == "boden"
        linie = b.get("sortierlinie")
        eigene = (
            BODENTIEFE
            if boden
            else stueck["y"] + linie * massstab
            if isinstance(linie, (int, float))
            else tiefe
        )
        teile.append(Bildteil(tuple(r), eigene, False, boden, not boden and isinstance(linie, (int, float))))
    return teile + [Bildteil(tuple(r), tiefe, False) for r in rest]


def auflagetiefe(
    basis: dict, katalog: dict, eigene_vorgabe: float, fuss: tuple[float, float] | None = None
) -> float:
    """Zeichentiefe eines Gegenstands ``auf`` einer Unterlage (Schild auf dem Pfosten, Korb auf der
    Theke, Teller auf dem Tisch): knapp (``AUFLAGE_STUFE``) über der höchsten Tiefe, mit der die App die
    Unterlage zeichnet (``app_tiefe`` mit Sortierlinie und Teilbereiche; ``bildteile``). Mit ``fuss``
    (Fußpunkt der Auflage in Kartenpixeln) zählen nur die Bildteile, in denen er steht: Der Teddy auf
    der Theke der Glücksradbude liegt über der Theke, nicht über dem Dach (Teilbereiche der Bude).

    Warum (Sichtprüfung 30.11.2026, 81 Fälle in 16 Szenen): Der Kartenbau gab bisher die Tiefe der
    Unterlage aus der Karte + 1. Die App zeichnet eine Unterlage mit Sortierlinie aber nach dieser
    Linie (zeichentiefe.ts), oft tiefer als die Bildunterkante; die Auflage lag dann hinter ihr.
    Warum knapp und ohne die Tiefe der Karte (objektgruppen.py, Wunsch des Autors 3.12.2026): Eine
    Figur vor der Unterlage hebt die App nur um ``KNAPP`` über sie (heldtiefe.ts). Mit „+ 1“ lag die
    Auflage über der Figur und deckte ihren Kopf (Kaffeemaschine auf dem Buffet im Diner, Leselampe
    auf dem Schreibtisch, 64 Stellen); die Vorgabe der Karte (Bildunterkante) zählt in der App nicht und
    hob die Auflage bis zu 8 Pixel zu hoch.
    Eingaben: das gesetzte Stück der Unterlage (``kartenbau.platziere``), ihr Katalogeintrag und die
    Vorgabetiefe des Gegenstands selbst (Bildunterkante minus halbe Kachel, ohne Ebene). Trifft die
    Tiefe zufällig diese Vorgabe, rechnete die App sie neu (``moebeltiefe``); dann eine Stufe mehr.
    Ausgabe: Zahl für Tiled (Typ ``float``, wenn nicht ganz). Beispiel: Pfosten auf y 100, Höhe 48,
    Sortierlinie 46 → 146,001.
    """
    teile = bildteile(basis, katalog)
    if fuss is not None:
        darin = [t for t in teile if _enthaelt(in_welt(basis, t), fuss)]
        teile = darin or teile
    hoechste = max(t.tiefe for t in teile)
    tiefe = round(hoechste + AUFLAGE_STUFE, 3)
    return round(tiefe + AUFLAGE_STUFE, 3) if tiefe == eigene_vorgabe else tiefe


def _enthaelt(r: Rechteck, punkt: tuple[float, float]) -> bool:
    """Liegt der Punkt im Rechteck (Ende ausschließlich)?"""
    return r[0] <= punkt[0] < r[2] and r[1] <= punkt[1] < r[3]


def bodenbereiche(stueck: dict, katalog: dict) -> list[Rechteck]:
    """Die Bodenbereiche (Katalogfeld ``boden_bereiche``) in Weltpixeln, höchstens skaliert; wie teilbereiche.ts.
    Beispiel: Kantine auf (896, 0) mit [[144, 254, 208, 256]] → [(1040, 254, 1104, 256)]."""
    if (m := reiner_massstab(stueck)) is None:
        return []
    x, y = stueck["x"], stueck["y"]
    bereiche = katalog.get("boden_bereiche") or []
    return [(x + a * m, y + b * m, x + c * m, y + d * m) for a, b, c, d in bereiche]


def in_welt(stueck: dict, teil: Bildteil) -> Rechteck:
    """Das Rechteck eines Bildteils in Weltpixeln."""
    x0, y0, x1, y1 = teil.rechteck
    return (stueck["x"] + x0, stueck["y"] + y0, stueck["x"] + x1, stueck["y"] + y1)


def tiefenmoebel(stueck: dict, katalog: dict, zellen: set[Zelle] | None = None) -> list[Tiefenmoebel]:
    """Die Angaben der Regel für ein Stück, je Bildteil eines (heldtiefe.ts ``tiefenmoebel`` über
    ``tiefenquellen``): nur mit Kollision und Sperrzellen im Teil (Zellmitte darin), ohne Bäume.
    Die Oberkante gilt für das ganze Möbel (nördlich des ganzen Möbels steht der Held dahinter)."""
    if not stueck.get("kollision") or katalog.get("art") in OHNE_SEITENREGEL:
        return []
    zellen = stueckzellen(stueck) if zellen is None else zellen
    if not zellen:
        return []
    oberkante = min(y for _, y in zellen) * ZP
    boden = bodenbereiche(stueck, katalog)
    ergebnis = []
    for teil in bildteile(stueck, katalog):
        bild = in_welt(stueck, teil)
        unten: dict[int, int] = {}
        for sx, sy in zellen:
            mx, my = (sx + 0.5) * ZP, (sy + 0.5) * ZP
            if teil.ganz or (bild[0] <= mx < bild[2] and bild[1] <= my < bild[3]):
                unten[sx] = max(unten.get(sx, 0), (sy + 1) * ZP)
        if unten:
            # Teilbereiche mit eigener Linie (vorderer Handlauf) ohne Bodenbereich, wie heldtiefe.ts.
            eigener_boden = [] if teil.linie else boden
            ergebnis.append(Tiefenmoebel(stueck["name"], teil.tiefe, bild, unten, oberkante, eigener_boden))
    return ergebnis


def steht_dahinter(m: Tiefenmoebel, x: float, y: float) -> bool:
    """Wie ``stehtDahinter`` in heldtiefe.ts: Körper ganz nördlich der Sperre des Möbels oder eine
    Sperrzelle reicht in seinen Spalten tiefer als die Unterkante seines Fußkörpers."""
    fuss = y + KOERPER_UNTEN
    if fuss <= m.oberkante:
        return True
    spalte = int((x - KOERPER_HALB) // ZP)
    while spalte * ZP < x + KOERPER_HALB:
        if m.unterkante.get(spalte, -1) > fuss:
            return True
        spalte += 1
    return False


def steht_dahinter_zellen(zellen: set[Zelle], x: float, y: float) -> bool:
    """Wie ``stehtDahinter`` in heldtiefe.ts für ein ganzes Bild aus seinen Sperrzellen (ohne Sperre:
    dahinter). Beispiel: Wange in Pixelreihe 40, Fuß (16, 30) im Lauf darüber → True."""
    if not zellen:
        return True
    unten: dict[int, int] = {}
    for sx, sy in zellen:
        unten[sx] = max(unten.get(sx, 0), (sy + 1) * ZP)
    m = Tiefenmoebel("", 0, (0, 0, 0, 0), unten, min(sy for _, sy in zellen) * ZP)
    return steht_dahinter(m, x, y)


def heldbild(x: float, y: float) -> Rechteck:
    """Das Bild des Helden um seinen Fußpunkt (wie heldtiefe.karten.test.ts)."""
    return (x - BILD_HALB, y - BILD_OBEN, x + BILD_HALB, y + BILD_UNTEN)


def schneiden(a: Rechteck, b: Rechteck) -> bool:
    """Ob sich zwei Rechtecke (Ende ausschließlich) überlappen."""
    return a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]


def im_boden(m: Tiefenmoebel, x: float, y: float) -> bool:
    """Steht der Fuß (x, y) in einem Bodenbereich des Möbels?"""
    return any(r[0] <= x < r[2] and r[1] <= y < r[3] for r in m.boden)


def heldtiefe(x: float, y: float, bild: Rechteck, moebel: Iterable[Tiefenmoebel]) -> tuple[float, bool]:
    """(Tiefe, Widerspruch) des Helden wie ``heldtiefe`` in heldtiefe.ts: Fuß im Bodenbereich hebt
    über das Möbel; sonst nur Möbel über dem Fuß, die sein Bild schneiden: dahinter → darunter,
    davor oder daneben → knapp darüber; gleiche Tiefe hinter und neben → knapp darunter (Probe der
    Bauteil-Ableitung, 28.11.2026); widersprechen sich beide, bleibt der Fußpunkt."""
    # Unter der Fußlinie ist das Bild leer (Fußrand des Bogens): Was erst dort beginnt, deckt nichts.
    sichtbar = (bild[0], bild[1], bild[2], min(bild[3], y + KOERPER_UNTEN))
    vorn: list[Tiefenmoebel] = []
    hinten: list[Tiefenmoebel] = []
    for m in moebel:
        if im_boden(m, x, y):
            vorn.append(m)
        elif m.tiefe >= y and schneiden(sichtbar, m.bild):
            (hinten if steht_dahinter(m, x, y) else vorn).append(m)
    ueber = max((m.tiefe for m in vorn), default=float("-inf"))
    unter = min((m.tiefe for m in hinten), default=float("inf"))
    if ueber == float("-inf"):
        return y, False
    if ueber == unter:  # gleiche Tiefe vor und hinter: Teile eines Bildes darunter, zwei Bilder darüber
        teile = {m.name for m in hinten if m.tiefe == unter}
        ein_bild = any(m.tiefe == ueber and m.name in teile for m in vorn)
        return (unter - KNAPP if ein_bild else ueber + KNAPP), False
    if ueber > unter:
        return y, True
    return min(ueber + KNAPP, (ueber + unter) / 2), False


def widersprueche(moebel: list[Tiefenmoebel], frei: list[bool], breite: int, hoehe: int) -> set[str]:
    """Stellen, an denen die Regel keine Tiefe findet, wie der Dauertest heldtiefe.karten.test.ts
    (gleiche Aufzählung: jede freie Lage des Fußkörpers um jedes Bildteil, Punkt nach
    ``engstelle.punkt_der_lage``).

    Warum: Die App zählt diese Widersprüche je Karte gegen heldtiefe.obergrenzen.json (darf nur
    sinken). Mit dieser Kopie sieht die Pipeline vor dem Schreiben der Bauteil-Ableitung, ob eine
    Karte über ihre Obergrenze steigt. Eingaben: alle Bildteile der Szene, ``frei`` je Zelle
    (engstelle.stellplaetze), Breite und Höhe in Zellen. Ausgabe: „Name bei (x, y)“ wie die App.
    """
    funde: set[str] = set()
    for m in moebel:
        sy = int((m.bild[1] - BILD_UNTEN) // ZP)
        while sy * ZP < m.bild[3] + BILD_OBEN + KOERPER_OBEN:
            sx = int(m.bild[0] // ZP) - HELD[0]
            while sx * ZP < m.bild[2]:
                if 0 <= sx < breite and 0 <= sy < hoehe and frei[sy * breite + sx]:
                    x, y = punkt_der_lage(sx, sy)
                    if heldtiefe(x, y, heldbild(x, y), moebel)[1]:
                        funde.add(f"{m.name} bei ({x}, {y})")
                sx += 1
            sy += 1
    return funde
