"""Befehl: Sehen die Figuren an ihren Stationen vernünftig aus? (Befund des Autors, 1.12.2026)

Warum: „Figuren setzen sich auf Bänke, sitzen aber nicht richtig auf der Bank, leicht überstehend,
oder landen von ihrem Z-Level hinter Assets statt vor ihnen.“ Jede Station jedes Tagesablaufs
(tagesablaeufe.json), dazu die Sitzenden der Szenen und die Endpunkte aus Ink (``#stelle``,
``#gehe`` auf ein Feld), wird an ihrem Endpunkt in jeder Fassung der Karte geprüft, mit derselben
Rechnung wie die App (sitzplatz.py wie sitzplatz.ts, heldtiefe.py wie heldtiefe.ts):

1. Sitzen (``ueberstand``, ``hoehe``): Die Sitzende rückt auf ihr Sitzmöbel (sitzplatz.sitzlage).
   Ihr Bild (SITZ_HALB je Seite, SITZ_HOEHE hoch) muss waagerecht in der sichtbaren Sitzfläche
   liegen (ohne die Lehne einer seitlich gesehenen Bank), die Füße zwischen Ober- und Unterkante.
   Ein Sessel von der Seite (``armlehne``, Befund des Autors 27.12.2026) nennt im Katalog die
   Oberkante seiner vorderen Armlehne (``sitzkante``, ``vordergrund.seite``); das Knie liegt an ihr.
2. Zeichentiefe (``verdeckt``, ``darueber``, ``widerspruch``): Ein Bild mit Sperre, das die Figur
   schneidet, liegt über ihr nur, wenn sie dahinter steht (heldtiefe.steht_dahinter), und unter
   ihr nur, wenn sie davor oder daneben steht. Stehende zeichnet die App seit 1.12.2026 nach der
   Regel des Helden (stehtiefe.ts), Sitzende knapp über ihrem Möbel
   (sitzplatz.ts); über Bildern derselben Reihe (Tisch, an dem sie seitlich sitzt) mit Absicht.
3. Stehen (``gesperrt``): Der Fußstreifen liegt nicht in einer Sperre (Wand, Wasser, Möbel), außer
   die Figur steht auf ihrem eigenen Platz der Szene (hinter der Theke).
4. Zwei zugleich (``doppelt``, stationslage_paare.py): zwei Sitzblöcke mit gemeinsamer Stunde auf
   demselben Platz (ein Stuhl, eine kleine Bank, eine kurze Seitenbank).
   Hintereinander auf einer Seitenbank mindestens 16 Pixel Abstand (seit 1.1.2027).
   Hüfte je Person an der Sitzkante (``huefte``, stationslage_huefte.py, seit 1.1.2027).
5. Verborgen (``verborgen``, stationslage_verborgen.py): Bilder davor verdecken die Figur fast ganz.
Sitzende einer Szene ohne Sitzmöbel sitzen am Boden (BODENSITZ) und gelten wie Stehende; Liegende
prüft verdeckung.py.

Ausnahmen mit Grund in stationslage_geprueft.py. Dauertest „0 Befunde“
(pipeline/tests/test_abenteuer_stationslage.py).
Aufruf (im Hauptordner): python -m pipeline.abenteuer.stationslage [--bericht DATEI]
"""

import argparse
import re
import sys
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.engstelle import KOERPER_HALB, KOERPER_OBEN, KOERPER_UNTEN
from pipeline.abenteuer.heldtiefe import heldbild, heldtiefe, schneiden, steht_dahinter, tiefenmoebel
from pipeline.abenteuer.kartenbau import INHALTE
from pipeline.abenteuer.kollisionfein import ZP, sperrzellen
from pipeline.abenteuer.sitzplatz import (
    FUSS_UNTER_MOEBEL,
    KNIE_UEBER_FUSS,
    LEHNENANTEIL,
    K,
    finde_sitz,
    sitzlage,
)
from pipeline.abenteuer.stationslage_geprueft import GEPRUEFT
from pipeline.abenteuer.stationslage_sitze import sitzmoebel_der_karte
from pipeline.abenteuer.stationslage_verborgen import verborgen

# Bild einer Sitzenden (PixelLab-Sitzbilder, Median 19 × 30 Figurenpixel, Maßstab 2/3): halbe
# Breite und Höhe in Kartenpixeln.
SITZ_HALB, SITZ_HOEHE = 6, 20
STEH_HOEHE = 29  # Stehende: sichtbare Höhe eines Erwachsenen in Kartenpixeln
# So viele Pixel darf das Bild seitlich überstehen (Arme, Rundung des Bildes).
UEBERSTAND_ERLAUBT = 1
# So viele Pixel dürfen die Füße unter der sichtbaren Unterkante des Möbels hängen; so weit unter
# seiner Oberkante müssen sie mindestens liegen (sonst schwebt die Figur über dem Möbel).
FUSS_UNTER_KANTE, FUSS_UEBER_OBERKANTE = FUSS_UNTER_MOEBEL, 4  # Knie an der Sitzkante (8.12.2026)
RUNDUNG = 0.5  # halbes Pixel aus dem Runden der Verschiebung
STELLE = re.compile(r"#(stelle|gehe):([^>\s#;]+)>(\d+),(\d+)(?:>(sitzt|liegt))?")


@dataclass(frozen=True)
class Station:
    """Ein Endpunkt: Quelle, Karte (Kennung), Feld, Haltung (steht, sitzt, boden, liegt)."""

    quelle: str
    karte: str
    feld: tuple[int, int]
    haltung: str
    richtung: str = ""
    # Nur in dieser Fassung (Sitzende einer Szene); leer: in jeder Fassung der Karte (Tagesablauf).
    fassung: str = ""


@dataclass(frozen=True)
class Befund:
    """Ein Befund an einer Station in einer Fassung der Karte."""

    station: Station
    fassung: str
    art: str
    text: str

    def zeile(self) -> str:
        """Eine Zeile für Bericht und Dauertest."""
        s = self.station
        return f"{s.quelle} in {s.karte} {s.feld} ({self.fassung}): {self.art}: {self.text}"


def haltung_aus(tut: str) -> str:
    """Haltung aus ``tut`` des Tagesablaufs. Beispiel: „sitzt am Boden“ → „boden“."""
    return {"sitzt": "sitzt", "liegt": "liegt", "sitzt am Boden": "boden"}.get(tut, "steht")


def ablaufstationen(ablaeufe: dict) -> list[Station]:
    """Je Block mit Karte eine Station; gleiche Endpunkte einmal (erste Person nennt die Quelle)."""
    gesehen: dict[tuple, Station] = {}
    for name, eintrag in ablaeufe.items():
        for b in eintrag.get("bloecke", []):
            if not b.get("karte"):
                continue
            haltung = haltung_aus(b.get("tut", "steht"))
            schluessel = (b["karte"], tuple(b["feld"]), haltung)
            quelle = f"ablauf {name} {b['art']} {b['von']}–{b['bis']}"
            gesehen.setdefault(schluessel, Station(quelle, b["karte"], tuple(b["feld"]), haltung))
    return list(gesehen.values())


def _sitzende(szene: dict) -> list[tuple[str, list[int], object]]:
    """(Quelle, Feld, Sitzrichtung) der Sitzenden einer Szene: Figuren und sitzende Statisten."""
    figuren = [(f"szene {f['name']}", f["feld"], f.get("sitzt")) for f in szene.get("figuren", [])]
    statisten = [
        (f"statist {b['name']}", b["feld"], b.get("eigenschaften", {}).get("sitzt"))
        for b in szene.get("belebung", [])
        if b.get("typ") == "statist" and "feld" in b
    ]
    return [s for s in figuren + statisten if s[2]]


def szenenstationen(fassungen: dict[str, list[dict]]) -> list[Station]:
    """Sitzende Figuren und Statisten der Szenen (``sitzt``), je Fassung und Feld einmal."""
    gesehen: dict[tuple, Station] = {}
    for karte, liste in fassungen.items():
        for szene in liste:
            for quelle, feld, sitzt in _sitzende(szene):
                if sitzt:
                    richtung = sitzt if isinstance(sitzt, str) else ""
                    fassung = Path(szene.get("datei", "")).stem
                    st = Station(quelle, karte, tuple(feld), "sitzt", richtung, fassung)
                    gesehen.setdefault((karte, st.feld, fassung), st)
    return list(gesehen.values())


def inkstationen(grund: dict[str, dict]) -> list[Station]:
    """Endpunkte aus Ink: ``#stelle:wer>x,y[>sitzt|liegt]`` und ``#gehe:wer>x,y`` (Held nur bei ``#stelle``).
    Die Karte ist die gleichnamige des Dialogs (maple-falls-park.ink → mapleFalls.park). Ein
    ``#gehe`` auf einen Auslöser (Treppe, Tür) ist ein Abgang: Die App blendet die Figur dort aus
    (Okafor auf der Wendeltreppe im Archiv)."""
    je_szene = {Path(s.get("datei", "")).stem: (k, s) for k, s in grund.items()}
    gefunden = []
    for datei in sorted((INHALTE / "dialoge" / "de").glob("*.ink")):
        if datei.stem not in je_szene:
            continue
        karte, szene = je_szene[datei.stem]
        tueren = {tuple(a["feld"]) for a in szene.get("ausloeser", [])}
        for befehl, wer, x, y, haltung in STELLE.findall(datei.read_text(encoding="utf-8")):
            abgang = befehl == "gehe" and (int(x), int(y)) in tueren
            # Der Held zählt bei `#stelle` mit (Spieltest S5 Akt 3, 9.12.2026: `#stelle:held>92,19`
            # zeigte auf der Glasbrücke in einen Baum, der Held blieb stehen); `#gehe` sucht selbst.
            mit_held = befehl == "stelle"
            if (wer != "held" or mit_held) and not abgang:
                feld = (int(x), int(y))
                gefunden.append(Station(f"ink {datei.stem} {befehl} {wer}", karte, feld, haltung or "steht"))
    return gefunden


def armlehne(fuss: float, sitz: dict) -> list[tuple[str, str]]:
    """Sitzt jemand in einem seitlich gesehenen Sessel auf dem Polster statt auf der Armlehne?

    Beispiel: Ohrensessel sichtbar 84 bis 111 ohne ``sitzkante``, Füße 111 → „armlehne“ (Mutter in
    der Hütte, 27.12.2026); mit ``sitzkante`` 0,67 (Armlehne ab 102) und Füßen 107 → kein Befund.
    """
    if not sitz.get("sessel") or sitz.get("blick") not in ("links", "rechts"):
        return []
    if "sitzkante" not in sitz:
        return [("armlehne", f"{sitz['name']}: Oberkante der vorderen Armlehne (sitzkante) fehlt im Katalog")]
    _, sy, _, sh = sitz["sichtbar"] or (sitz["x"], sitz["y"], sitz["breite"], sitz["hoehe"])
    knie = fuss - KNIE_UEBER_FUSS - (sy + sh * sitz["sitzkante"])
    if knie > 1 + RUNDUNG:
        return [("armlehne", f"sitzt {knie:.0f} px zu tief, wie auf der Armlehne von {sitz['name']}")]
    return []


def ueberstand(lage: tuple[float, float], sitz: dict) -> list[tuple[str, str]]:
    """Befunde zur Lage einer Sitzenden auf der sichtbaren Sitzfläche ihres Möbels.

    Eingaben: Mitte des Bildes und Fußlinie in Kartenpixeln, das Sitzmöbel (sitzplatz.sitzmoebel).
    Beispiel: Bank sichtbar 100 bis 130, Mitte 128 → steht 3 Pixel rechts über (128 + 6 − 130 − 1).
    """
    mitte, fuss = lage
    sx, sy, sb, sh = sitz["sichtbar"] or (sitz["x"], sitz["y"], sitz["breite"], sitz["hoehe"])
    blick = sitz.get("blick")
    seitlich = blick in ("links", "rechts") and not sitz.get("einzeln")
    lehne = sb * LEHNENANTEIL if seitlich else 0  # Stühle und Sessel: ganze Breite (sitzplatz.py)
    links = sx + (lehne if blick == "rechts" else 0)
    rechts = sx + sb - (lehne if blick == "links" else 0)
    befunde = armlehne(fuss, sitz)
    for seite, mass in (("links", links - (mitte - SITZ_HALB)), ("rechts", mitte + SITZ_HALB - rechts)):
        if mass > UEBERSTAND_ERLAUBT and (rechts - links) >= 2 * SITZ_HALB:
            befunde.append(("ueberstand", f"steht {mass:.0f} px {seite} über {sitz['name']}"))
    if fuss > sy + sh + FUSS_UNTER_KANTE + RUNDUNG:  # dy ist gerundet, die Kante nicht
        befunde.append(("hoehe", f"Füße {fuss - sy - sh:.0f} px unter {sitz['name']}"))
    if fuss < sy + FUSS_UEBER_OBERKANTE:
        zu_hoch = sy + FUSS_UEBER_OBERKANTE - fuss
        befunde.append(("hoehe", f"Füße {zu_hoch:.0f} px zu hoch auf {sitz['name']}"))
    return befunde


def zeichentiefe(
    x: float, y: float, tiefe: float, bild: tuple, moebel: list, boden: float | None = None
) -> list[tuple[str, str]]:
    """Befunde zur Tiefe einer Figur mit Punkt (x, y), Tiefe und Bild gegen die Bildteile der Karte.

    Ein Bild über der Figur, das sie schneidet und vor dem sie steht → ``verdeckt``; ein Bild unter
    ihr, hinter dem sie steht → ``darueber``. Beispiel: Ada vor dem Zaun, Tiefe 264, Zaun 284 →
    verdeckt. ``boden``: Tiefe des Sitzmöbels einer Sitzenden; über Bildern derselben Reihe (Tisch,
    an dem sie seitlich sitzt) liegt sie mit Absicht knapp (sitzplatz.SITZ_TIEFENABSTAND).
    """
    sichtbar = (bild[0], bild[1], bild[2], min(bild[3], y + KOERPER_UNTEN))
    befunde = []
    for m in moebel:
        if not schneiden(sichtbar, m.bild) or m.tiefe == tiefe:
            continue
        dahinter = steht_dahinter(m, x, y)
        if m.tiefe > tiefe and not dahinter and m.tiefe >= y:
            befunde.append(("verdeckt", f"{m.name} (Tiefe {m.tiefe:g}) liegt über ihr ({tiefe:g})"))
        elif m.tiefe < tiefe and dahinter and m.tiefe >= y and (boden is None or m.tiefe < boden):
            befunde.append(("darueber", f"liegt über {m.name} ({m.tiefe:g}), steht aber dahinter"))
    return befunde


def _teil_von(bild: tuple, sitz: dict) -> bool:
    """Liegt ein Bildteil im Rechteck des Sitzmöbels (das Möbel selbst oder einer seiner Teile)?"""
    x, y = sitz["x"], sitz["y"]
    return x <= bild[0] and y <= bild[1] and bild[2] <= x + sitz["breite"] and bild[3] <= y + sitz["hoehe"]


class Karte:
    """Eine Fassung einer Karte: gesetzte Stücke, Bildteile mit Sperre, Sitzmöbel, Sperrzellen."""

    def __init__(self, szene: dict, gesetzt: list[dict], katalog: dict, rahmen: dict, zeilen: list[str]):
        self.szene = szene
        self.fassung = Path(szene.get("datei", "")).stem or szene.get("karte", "")
        self.tiefen = [m for s in gesetzt for m in tiefenmoebel(s, katalog.get(s["name"], {}))]
        self.sitze = sitzmoebel_der_karte(gesetzt, katalog, rahmen)
        self.zellen = sperrzellen(zeilen, gesetzt, szene)
        self.eigene = {tuple(f["feld"]) for f in szene.get("figuren", [])}

    def stehend(self, st: Station) -> list[tuple[str, str]]:
        """Stehende (und am Boden Sitzende): Sperre unter dem Fuß und Zeichentiefe wie die App."""
        x, y = st.feld[0] * K + K / 2, st.feld[1] * K + K / 2
        befunde = []
        if st.feld not in self.eigene and self._fuss_gesperrt(x, y):
            befunde.append(("gesperrt", "Fußstreifen in einer Sperre (Wand, Wasser, Möbel)"))
        tiefe, widerspruch = heldtiefe(x, y, heldbild(x, y), self.tiefen)
        if widerspruch:
            return befunde + [("widerspruch", "vor einem Bild und hinter einem anderen mit kleinerer Tiefe")]
        befunde += zeichentiefe(x, y, tiefe, heldbild(x, y), self.tiefen)
        # Am Boden Sitzende sind niedriger als Stehende (Lily hinter der Truhe, 24.12.2026).
        hoehe = STEH_HOEHE if st.haltung == "steht" else SITZ_HOEHE
        fuss = y + KOERPER_UNTEN
        return befunde + verborgen((x - SITZ_HALB, fuss - hoehe, x + SITZ_HALB, fuss), tiefe, self.tiefen)

    def _fuss_gesperrt(self, x: float, y: float) -> bool:
        """Liegt eine Zelle des Fußstreifens (12 × 4 px) in einer Sperre?"""
        for zx in range(int((x - KOERPER_HALB) // ZP), int((x + KOERPER_HALB - 1) // ZP) + 1):
            for zy in range(int((y + KOERPER_OBEN) // ZP), int((y + KOERPER_UNTEN - 1) // ZP) + 1):
                if (zx, zy) in self.zellen:
                    return True
        return False

    def sitzend(self, st: Station) -> list[tuple[str, str]]:
        """Sitzende: Lage auf dem Möbel und Tiefe gegen die anderen Bilder."""
        sitz = finde_sitz(self.sitze, st.feld)
        # Szene oder Ink ohne Möbel: am Boden (BODENSITZ, Lily am Bordstein; `#stelle … >sitzt` setzt
        # ohne Sitzmöbel auf den Boden, stellschicht.ts, Ambrose auf der Gehsteigkante 9.12.2026).
        if sitz is None and (st.fassung or st.quelle.startswith("ink ")):
            return self.stehend(st)
        if sitz is None:
            return [("kein_sitz", "sitzt, aber kein Sitzmöbel auf dem Feld")]
        mitte, fuss, tiefe = self.sitzpunkt(st, sitz)
        punkt = (mitte, fuss - KOERPER_UNTEN)
        bild = (mitte - SITZ_HALB, fuss - SITZ_HOEHE, mitte + SITZ_HALB, fuss)
        andere = [m for m in self.tiefen if not _teil_von(m.bild, sitz)]
        lage = ueberstand((mitte, fuss), sitz) + zeichentiefe(*punkt, tiefe, bild, andere, sitz["tiefe"])
        return lage + verborgen(bild, tiefe, andere)

    def sitzpunkt(self, st: Station, sitz: dict | None = None) -> tuple[float, float, float]:
        """Mitte des Bildes, Fußlinie und Tiefe einer Sitzenden auf ihrem Möbel (wie die App)."""
        sitz = sitz or finde_sitz(self.sitze, st.feld)
        if sitz is None:
            return st.feld[0] * K + K / 2, (st.feld[1] + 1) * K, st.feld[1] * K + K / 2
        dx, dy, tiefe = sitzlage(sitz, st.feld, st.richtung or sitz.get("blick") or "unten")
        return st.feld[0] * K + K / 2 + dx, (st.feld[1] + 1) * K + dy, tiefe

    def ohne_sitzkante(self, st: Station) -> list[tuple[str, str]]:
        """Von vorn Sitzende brauchen die am Bild gemessene ``sitzkante`` ihres Möbels (Regel 1).

        Warum: Mit der Vorgabe lagen die Hüften auf 22 Bänken unter der Sitzfläche, die Figur schien davor
        zu stehen (Sitzprüfung 28.12.2026, Foto des Autors vom Wanderer am See). Ein neues Möbel ohne
        Messung fällt damit auf.
        """
        sitz = finde_sitz(self.sitze, st.feld)
        vorn = sitz is not None and sitz["hoehe"] <= 2 * K and (st.richtung or sitz.get("blick")) == "unten"
        if vorn and sitz.get("sitzkante") is None:
            return [("sitzkante", f"{sitz['name']} ohne gemessene Sitzkante im Katalog")]
        return []

    def pruefe(self, st: Station) -> list[tuple[str, str]]:
        """Alle Befunde einer Station in dieser Fassung."""
        if st.haltung == "sitzt":
            return self.sitzend(st) + self.ohne_sitzkante(st)
        if st.haltung in ("steht", "boden"):
            return self.stehend(st)
        return []


def karten_und_stationen() -> tuple[dict[str, list[Karte]], list[Station]]:
    """Alle Fassungen aller Karten mit Stationen und die Stationen selbst."""
    from collections import defaultdict

    from pipeline.abenteuer.durchgang import alle_fassungen
    from pipeline.abenteuer.kartenbau import platziere, raster
    from pipeline.abenteuer.moebelliste import lade_moebel
    from pipeline.abenteuer.tagesablauf import lade
    from pipeline.abenteuer.uebergaenge import szenen

    grund, katalog, rahmen = szenen(), lade_moebel(), lade_rahmen()
    fassungen: dict[str, list[dict]] = defaultdict(list)
    for _, szene in alle_fassungen(grund):
        fassungen[szene["karte"]].append(szene)
    stationen = ablaufstationen(lade()) + szenenstationen(fassungen) + inkstationen(grund)
    noetig = {st.karte for st in stationen}
    karten = {
        k: [Karte(s, platziere(s, katalog)[0], katalog, rahmen, raster(s)) for s in fassungen[k]]
        for k in sorted(noetig)
        if k in fassungen
    }
    return karten, stationen


def befunde() -> list[Befund]:
    """Alle Befunde ohne die geprüften Ausnahmen (stationslage_geprueft.py)."""
    from pipeline.abenteuer.stationslage_huefte import befunde as hueftbefunde
    from pipeline.abenteuer.stationslage_paare import doppelte
    from pipeline.abenteuer.tagesablauf import lade

    karten, stationen = karten_und_stationen()
    gefunden = doppelte(karten, lade(), GEPRUEFT) + hueftbefunde(karten, lade(), stationen)
    for st in stationen:
        for karte in karten.get(st.karte, []):
            if st.fassung and karte.fassung != st.fassung:
                continue
            for art, text in karte.pruefe(st):
                if (st.karte, st.feld, art) not in GEPRUEFT:
                    gefunden.append(Befund(st, karte.fassung, art, text))
    return gefunden


def main(argv: list[str] | None = None) -> int:
    """Druckt die Befunde (je Art gezählt) und schreibt auf Wunsch einen Bericht."""
    parser = argparse.ArgumentParser(description=(__doc__ or "").splitlines()[0])
    parser.add_argument("--bericht", type=Path)
    args = parser.parse_args(argv)
    gefunden = befunde()
    zeilen = sorted({b.zeile() for b in gefunden})
    for z in zeilen:
        print(z)
    arten: dict[str, int] = {}
    for b in gefunden:
        arten[b.art] = arten.get(b.art, 0) + 1
    print(f"{len(zeilen)} Befunde", arten)
    if args.bericht:
        args.bericht.parent.mkdir(parents=True, exist_ok=True)
        text = "# Stationslage\n\n" + "".join(f"- {z}\n" for z in zeilen)
        args.bericht.write_text(text, encoding="utf-8")
    return 1 if zeilen else 0


if __name__ == "__main__":
    sys.exit(main())
