"""Gesäß auf der Sitzfläche, Kopf über der Lehne (Teil der Stationsprüfung, stationslage.py).

Warum (Befund des Autors, 2.1.2027, vier Fotos aus Akt 1): Mama zu Hause, die Trainerin im Diner und
Moritz in der Bibliothek saßen zu niedrig, Harlans Kopf lag am Bahnsteig vor der Lehne, hinter der er
sitzt. Die Prüfung meldete nichts: Von der Seite und von hinten zählte sie nur die Sohlen gegen die
Unterkante des Möbels, und drinnen rechnete sie mit dem Maßstab von draußen (dort ist die Figur um ein
Drittel größer).

Regeln für jede Sitzende von der Seite (links, rechts) und von hinten (oben), je Person und Fassung:
- ``gesaess``: Sie sitzt in der Tiefe mittig. Von der Seite läuft die Tiefe im Bild von oben nach unten;
  ihre Körpermitte (halbe Hüftbreite über dem sichtbaren Schenkel) liegt höchstens MITTE_ERLAUBT
  Kartenpixel neben der Mitte der Sitzfläche. Von hinten und auf langen Bänken: das Gesäß auf der Fläche.
- ``armlehne``: Im Sessel beginnt das Bild über der Figur erst unter der Sitzfläche.
- ``kopf``: Von hinten an einer Lehne ragt mindestens der halbe Kopf über sie (KOPF_VERDECKT; ein Kind
  verschwindet hinter einem Bürostuhl weiter als ein Erwachsener).
- ``lehne``: Von hinten verdeckt das Möbel sie ab der Oberkante der Lehne, kein Kopf davor.
- ``ungemessen``: Möbel ohne Eintrag in sitzflaechen.json oder Sitzbild ohne Eintrag in sitzgesaess.json.

Daten: sitzflaechen.json, je Möbel ``flaeche`` [erste Zeile, erste Zeile darunter] der Sitzfläche und
``lehne`` (erste Zeile) im Bild in voller Größe, von Claude am vergrößerten Bild abgelesen und unabhängig
vom Katalogfeld ``sitzlinie``, nach dem die App rechnet; sitzgesaess.json (gemessene Sitzbilder).
Die Lage ist die der App: figurensitz.ts und sitzkante.ts. Waagerecht hängt sie am geladenen Bild
(Kniekehle an der Vorderkante, sitzgesaess.ts); das prüfen die Tests der App.
Abhängigkeiten ohne Pillow.
"""

import json
import math
from pathlib import Path

from pipeline.abenteuer.proportionen import INNEN_FIGURFAKTOR
from pipeline.abenteuer.sitzgesaess import ABSTAND_VORGABE, HALBE_KOERPERTIEFE, KINNANTEIL
from pipeline.abenteuer.sitzgesaess import lade as lade_sitzbilder
from pipeline.abenteuer.sitzplatz import K, finde_sitz, gesaesslinie
from pipeline.abenteuer.stationslage_huefte import HOEHEN, kinderhub, massstab, sitzende_je_person

DATEI = Path(__file__).resolve().parent / "sitzflaechen.json"
SEITLICH = ("links", "rechts")
# So viel vom Kopf darf die Lehne höchstens verdecken (Anteil der Kopfhöhe).
KOPF_VERDECKT = 0.5
# So weit darf die Körpermitte neben der Mitte der Sitzfläche liegen (Kartenpixel).
MITTE_ERLAUBT = 0.75
RUNDUNG = 0.5  # halbes Pixel aus dem Runden der Verschiebung


def skala_auf_karte(bild: str, hoehen: dict, szene: dict) -> float:
    """Kartenpixel je Figurenpixel: in Innenräumen mal INNEN_FIGURFAKTOR (weltmassstab.ts)."""
    return massstab(bild, hoehen) * (INNEN_FIGURFAKTOR if szene.get("art") == "innen" else 1)


def sohle(sitz: dict, richtung: str, fuss: float, mass: dict, skala: float) -> float:
    """Kartenzeile der Sohlen, wie figurensitz.ts sie setzt.

    Mit ``sitzlinie`` liegt das Gesäß auf ihr (gerundet wie dort), sonst stehen die Sohlen auf ``fuss``
    (stationslage.Karte.sitzpunkt) samt Kinderhub.
    Beispiel: Linie 112,5, Gesäß 5 Zeilen über der Sohle, halbe Hüfte 4, Maßstab 8/9 → 121.
    """
    linie = gesaesslinie(sitz, richtung)
    if linie is None:
        return fuss - kinderhub(mass.get("hoehe", 31), skala)
    halb = HALBE_KOERPERTIEFE if richtung in SEITLICH else 0
    return math.floor(linie + (mass.get(richtung, ABSTAND_VORGABE) + halb) * skala + 0.5)


def pruefe_sitz(
    sitz: dict, richtung: str, unten: float, mass: dict, flaeche: dict, skala: float
) -> list[tuple[str, str]]:
    """Befunde einer Sitzenden mit den Sohlen auf ``unten``.

    Eingaben: Sitzmöbel (stationslage_sitze), Blick, Kartenzeile der Sohlen, Maße des Sitzbilds, Eintrag
    aus sitzflaechen.json samt ``zeile0`` und ``m`` (Lage und Maßstab des Bilds), Maßstab der Figur.
    Beispiel: Stuhl ab Zeile 100, Fläche [9, 16], Gesäß auf 117,6 → „1,6 px unter der Sitzfläche“.
    """
    null, m = flaeche["zeile0"], flaeche["m"]
    oben, ende = (null + z * m for z in flaeche["flaeche"])
    gesaess = unten - mass.get(richtung, ABSTAND_VORGABE) * skala
    befunde = []
    kurz = richtung in SEITLICH and sitz["hoehe"] <= 2 * K
    if kurz:
        neben = gesaess - HALBE_KOERPERTIEFE * skala - (oben + ende) / 2
        if abs(neben) > MITTE_ERLAUBT + RUNDUNG:
            wo = "vor" if neben > 0 else "hinter"
            befunde.append(("gesaess", f"sitzt {abs(neben):.1f} px {wo} der Mitte von {sitz['name']}"))
        seite = sitz.get("vordergrund", {}).get("seite")
        _, sy, _, sh = sitz["sichtbar"]
        if sitz["sichtbar"][2] > K and seite is not None and sy + sh * seite < ende - m:
            befunde.append(("armlehne", f"{sitz['name']} verdeckt die Figur schon ab der Sitzfläche"))
    elif gesaess > ende + RUNDUNG:
        befunde.append(("gesaess", f"sitzt {gesaess - ende:.1f} px unter der Sitzfläche von {sitz['name']}"))
    elif gesaess < oben - RUNDUNG:
        befunde.append(("gesaess", f"schwebt {oben - gesaess:.1f} px über der Sitzfläche von {sitz['name']}"))
    if richtung != "oben" or "lehne" not in flaeche:
        return befunde
    lehne = null + flaeche["lehne"] * m
    hoehe = mass.get("hoehe", 30) * skala
    verdeckt = unten - hoehe * KINNANTEIL - lehne
    if verdeckt > hoehe * (1 - KINNANTEIL) * KOPF_VERDECKT + RUNDUNG:
        text = f"{verdeckt:.1f} px des Kopfs liegen an der Lehne von {sitz['name']}"
        befunde.append(("kopf", text))
    _, sy, _, sh = sitz["sichtbar"]
    ab = sy + sh * sitz.get("vordergrund", {}).get("ab", 1)
    if ab > lehne + m:
        befunde.append(("lehne", f"{sitz['name']} verdeckt sie erst {ab - lehne:.0f} px unter der Lehne"))
    return befunde


def _eintrag(sitz: dict, flaechen: dict) -> dict | None:
    """Sitzfläche eines gesetzten Möbels mit Lage und Maßstab; Bank am Tisch: ihr ganzes Rechteck."""
    if sitz.get("tischbank"):
        return {"flaeche": [0, sitz["hoehe"]], "zeile0": sitz["y"], "m": 1}
    eintrag = flaechen.get(sitz["name"])
    return eintrag and {**eintrag, "zeile0": sitz["y"], "m": sitz["massstab"]}


def befunde(karten: dict, ablaeufe: dict, stationen: list) -> list:
    """Alle Befunde der Sitzenden von der Seite und von hinten in jeder Fassung."""
    from pipeline.abenteuer.stationslage import Befund

    flaechen = json.loads(DATEI.read_text(encoding="utf-8"))
    sitzbilder, hoehen = lade_sitzbilder(), json.loads(HOEHEN.read_text(encoding="utf-8"))
    gefunden = []
    for bild, st, karte in sitzende_je_person(karten, ablaeufe, stationen):
        sitz = finde_sitz(karte.sitze, st.feld)
        richtung = (st.richtung or sitz.get("blick") or "unten") if sitz else "unten"
        if richtung == "unten":
            continue
        flaeche = _eintrag(sitz, flaechen)
        braucht_linie = sitz["hoehe"] <= 2 * K and not sitz.get("tischbank")
        if flaeche is None or (braucht_linie and gesaesslinie(sitz, richtung) is None):
            text = f"{sitz['name']}: Sitzfläche (sitzflaechen.json) oder Katalogfeld sitzlinie fehlt"
            gefunden.append(Befund(st, karte.fassung, "ungemessen", text))
            continue
        if bild not in sitzbilder:
            gefunden.append(Befund(st, karte.fassung, "ungemessen", f"{bild} fehlt in sitzgesaess.json"))
            continue
        skala = skala_auf_karte(bild, hoehen, karte.szene)
        _, fuss, _ = karte.sitzpunkt(st, sitz)
        unten = sohle(sitz, richtung, fuss, sitzbilder[bild], skala)
        for art, text in pruefe_sitz(sitz, richtung, unten, sitzbilder[bild], flaeche, skala):
            gefunden.append(Befund(st, karte.fassung, art, f"{bild}: {text}"))
    return gefunden
