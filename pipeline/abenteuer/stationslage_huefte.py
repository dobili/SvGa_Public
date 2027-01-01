"""Hüftlinie je Person auf ihrem Sitzplatz (Teil der Stationsprüfung, stationslage.py).

Warum: Ob jemand auf der Bank sitzt oder davor zu stehen scheint, entscheidet die Hüfte, nicht der Fuß
(Entscheidung des Autors, 1.1.2027: „Hüfte auf der Sitzfläche, Beine davor herunter“). stationslage
prüfte bisher nur die Füße und die gemessene Sitzkante, für alle mit demselben Bild. Kinder und ältere
Figuren haben aber kürzere Beine, und die App setzt Kleinere höher (``kinderhub`` in figurensitz.ts).

Regel: Wer zum Betrachter schaut, hat die Hüfte (Ansatz der Oberschenkel, unterer Rand von Hemd oder
Händen) höchstens HUEFTE_ERLAUBT Kartenpixel über oder unter der vorderen Sitzkante seines Möbels.
Geprüft wird jede Person einzeln, auch wenn sich mehrere einen Platz über den Tag teilen; von der Seite
und von hinten gesehen verdeckt das Möbel die Hüfte, dort gilt nur die Fußregel von stationslage.

Daten: hueftlinien.json, je Figurenbild [Zeilen von der Sohle bis zur Hüfte, sichtbare Höhe des
Sitzbilds], in Figurenpixeln des Südbilds. Die Hüfte hat Claude am vergrößerten Bild abgelesen (1.1.2027,
alle 257 Sitzbilder), die Höhe ist gemessen. Ein neues Sitzbild ohne Eintrag fällt als Befund auf.
Abhängigkeiten ohne Pillow.
"""

import json
import math
from pathlib import Path

from pipeline.abenteuer.sitzplatz import K, finde_sitz

DATEI = Path(__file__).resolve().parent / "hueftlinien.json"
HOEHEN = Path(__file__).resolve().parents[2] / "app/src/abenteuer/oberwelt/figurhoehen.json"
FIGURMASSSTAB = 2 / 3
# So weit darf die Hüfte von der vorderen Sitzkante abweichen (Kartenpixel).
HUEFTE_ERLAUBT = 2
# Kinderhub wie in figurensitz.ts (ERWACHSEN_SITZHOEHE, KINDERHUB_ANTEIL).
ERWACHSEN_SITZHOEHE, KINDERHUB_ANTEIL = 31, 0.5


def lade() -> dict[str, list[int]]:
    """Bild → [Hüfte, Höhe]. Beispiel: „lily“ → [5, 22]."""
    return json.loads(DATEI.read_text(encoding="utf-8"))


def massstab(bild: str, hoehen: dict) -> float:
    """Kartenpixel je Figurenpixel des Sitzbilds. Beispiel: Okafor 2/3 × 1,0 × 1,125 = 0,75."""
    zustand = hoehen.get("zustaende", {}).get(bild, {}).get("sitzstuhl", 1)
    return FIGURMASSSTAB * hoehen["faktoren"].get(bild, 1) * zustand


def kinderhub(hoehe: int, skala: float) -> int:
    """Um so viele Kartenpixel sitzt eine kleinere Figur höher (wie figurensitz.ts).

    Beispiel: Owen, 23 Zeilen, Maßstab 2/3 → 3.
    """
    return math.floor(max(0, ERWACHSEN_SITZHOEHE - hoehe) * KINDERHUB_ANTEIL * skala + 0.5)


def huefte_unter_kante(fuss: float, sitz: dict, mass: list[int], skala: float) -> float:
    """Abstand der Hüfte unter der vorderen Sitzkante (negativ: darüber) in Kartenpixeln.

    Beispiel: Bank sichtbar 100 bis 116, Sitzkante 0,62 (109,9), Füße 115, Hüfte 7 Zeilen, Maßstab 2/3,
    Höhe 30 → Hüfte 110,3 → 0,4.
    """
    _, sy, _, sh = sitz["sichtbar"] or (sitz["x"], sitz["y"], sitz["breite"], sitz["hoehe"])
    huefte, hoehe = mass
    return fuss - kinderhub(hoehe, skala) - huefte * skala - (sy + sh * sitz["sitzkante"])


def sitzende_je_person(karten: dict, ablaeufe: dict, stationen: list) -> list[tuple]:
    """(Bild, Station, Karte) jeder sitzenden Person in jeder Fassung: Tagesablauf, Szene, Ink."""
    from pipeline.abenteuer.figurenort import lade_orte
    from pipeline.abenteuer.figurenzustaende import _bilder_je_figur
    from pipeline.abenteuer.stationslage import Station
    from pipeline.abenteuer.statistenwahl import angaben_der_szene, bilder_der_szene

    bilder = {k.split(".", 1)[1]: b for k, b in _bilder_je_figur(lade_orte()).items()}
    gefunden = []
    for wer, eintrag in ablaeufe.items():
        for b in eintrag.get("bloecke", []):
            if b.get("karte") and b.get("tut") == "sitzt":
                st = Station(f"ablauf {wer} {b['von']}–{b['bis']}", b["karte"], tuple(b["feld"]), "sitzt")
                gefunden += [(bilder.get(wer, wer), st, karte) for karte in karten.get(b["karte"], [])]
    for name, fassungen in karten.items():
        for karte in fassungen:
            szene = karte.szene
            sitze = [(bilder.get(f["name"], f["name"]), f, f.get("sitzt")) for f in szene.get("figuren", [])]
            statisten = [b for b in szene.get("belebung", []) if b.get("typ") == "statist"]
            wahl = zip(angaben_der_szene(szene), bilder_der_szene(szene), statisten, strict=True)
            sitze += [(bild, b, b.get("eigenschaften", {}).get("sitzt")) for a, bild, b in wahl if a.sitzt]
            for bild, eintrag, sitzt in sitze:
                if sitzt and "feld" in eintrag:
                    richtung = sitzt if isinstance(sitzt, str) and sitzt != "ja" else ""
                    st = Station(f"szene {eintrag['name']}", name, tuple(eintrag["feld"]), "sitzt", richtung)
                    gefunden.append((bild, st, karte))
    for st in stationen:
        wer = st.quelle.split()[-1]
        if st.quelle.startswith("ink ") and st.haltung == "sitzt" and wer != "held":
            gefunden += [(bilder.get(wer, wer), st, karte) for karte in karten.get(st.karte, [])]
    return gefunden


def befunde(karten: dict, ablaeufe: dict, stationen: list) -> list:
    """Befunde ``huefte``: Hüfte neben der Sitzkante, oder ein Sitzbild ohne gemessene Hüftlinie."""
    from pipeline.abenteuer.stationslage import Befund

    masse = lade()
    hoehen = json.loads(HOEHEN.read_text(encoding="utf-8"))
    gefunden = []
    for bild, st, karte in sitzende_je_person(karten, ablaeufe, stationen):
        sitz = finde_sitz(karte.sitze, st.feld)
        if sitz is None or sitz["hoehe"] > 2 * K or (st.richtung or sitz.get("blick")) != "unten":
            continue
        if bild not in masse:
            gefunden.append(Befund(st, karte.fassung, "huefte", f"{bild} fehlt in {DATEI.name}"))
        elif "sitzkante" in sitz:  # sonst meldet stationslage die fehlende Sitzkante
            _, fuss, _ = karte.sitzpunkt(st, sitz)
            px = huefte_unter_kante(fuss, sitz, masse[bild], massstab(bild, hoehen))
            if abs(px) > HUEFTE_ERLAUBT:
                lage = "unter" if px > 0 else "über"
                text = f"{bild}: Hüfte {abs(px):.1f} px {lage} der Sitzkante von {sitz['name']}"
                gefunden.append(Befund(st, karte.fassung, "huefte", text))
    return gefunden
