"""Hängeteile: Lichterketten, Banner, Wimpel und Girlanden hängen mit beiden Enden an etwas.

Warum: Befunde B9 und B9b des Autors (18.12.2026, Fotos 08 und 16). Am Strand schwebte eine
Lichterkette neben der Laterne, und das Banner „State Championship“ hing mit seinen Seilen in der
Luft zwischen zwei Laternen. Was zwischen Laternen, Masten oder Pfosten hängt, muss dort auch
ankommen.

Regel: Jedes Hängeteil einer Außenkarte hat zwei Enden, die Außenkanten seines deckenden Bildes
(``deckrahmen.json``) auf der Höhe seiner Oberkante. Ein Ende ist gehalten, wenn
- dort das Ende eines anderen Hängeteils sitzt (Kette aus mehreren Stücken, höchstens
  ``KETTE_LUFT`` Pixel waagrecht und ``KETTE_HOEHE`` Pixel senkrecht entfernt), oder
- es im Kopf einer Laterne, eines Masts oder Pfostens liegt: waagrecht innerhalb des deckenden
  Bildes des Trägers (``TRAEGER_LUFT`` Pixel Spielraum), senkrecht zwischen seiner Oberkante und
  der Hälfte seiner Höhe.
Geprüft wird jede Kartenfassung (karten/*.json über ``tagesablauf.Karten``). Teile an einer Wand
oder auf einer Bühne ohne Träger stehen mit Grund in ``GEPRUEFT``.

Aufruf: ``python -m pipeline.abenteuer.haengeteile`` (Befunde, Rückgabe 1 bei Befund).
Dauertest: pipeline/tests/test_abenteuer_haengeteile.py („0 Befunde“).
"""

import json
import sys
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer.proportionen import lade_katalog
from pipeline.abenteuer.tagesablauf import Karten

WURZEL = Path(__file__).resolve().parents[2]
DECKRAHMEN = WURZEL / "inhalte" / "abenteuer" / "katalog_korrekturen" / "deckrahmen.json"

#: Namensteile der Hängeteile im Katalog.
HAENGEWORTE = ("Lichterkette", "Banner", "Wimpel", "Girlande")
#: Namensteile der Träger (Laternen, Masten, Pfosten).
TRAEGERWORTE = ("laterne", "mast", "pfosten", "pfahl", "stange")
#: Größter Abstand zweier Kettenstücke, die als verbunden gelten (Pixel waagrecht, senkrecht).
KETTE_LUFT = 3
KETTE_HOEHE = 4
#: Spielraum am Rand des Trägerbildes (Pixel).
TRAEGER_LUFT = 1
#: Anteil der Trägerhöhe von oben, in dem ein Ende hängen darf (Kopf und oberer Mast).
TRAEGER_KOPF = 0.5

#: Bewusst ohne Träger: "karte:name@x,y" → Grund.
GEPRUEFT: dict[str, str] = {
    "capitalArena.halle:ca7Banner@192,20": (
        "Das Banner hängt in der Halle an der Nordwand (Wandfläche), nicht zwischen Masten"
    ),
}


@dataclass(frozen=True)
class Befund:
    """Ein freies Ende eines Hängeteils."""

    karte: str
    datei: str
    name: str
    x: int
    y: int
    seite: str
    ende: tuple[float, float]

    def schluessel(self) -> str:
        """Schlüssel für GEPRUEFT, etwa "summitCity.aussen:sc7Wimpel6@448,464"."""
        return f"{self.karte}:{self.name}@{self.x},{self.y}"

    def zeile(self) -> str:
        """Lesbare Zeile für den Bericht."""
        return (
            f"{self.karte} ({self.datei}): {self.name} bei ({self.x}, {self.y}), {self.seite}es Ende "
            f"({self.ende[0]:.0f}, {self.ende[1]:.0f}) hängt an keinem Träger und keinem Kettenstück"
        )


def _deckend(obj: dict, rahmen: dict, katalog: dict) -> tuple[float, float, float, float]:
    """Deckendes Rechteck eines gesetzten Objekts in Kartenpixeln (links, oben, rechts, unten).

    Beispiel: ds30BannerHaengend bei (464, 464), Rahmen [20, 23, 108, 50] → (484, 487, 572, 514).
    Ohne Rahmen gilt das ganze Bild; ein Maßstab im Eintrag streckt den Rahmen mit.
    """
    eintrag = katalog.get(obj["name"], {})
    faktor = obj["breite"] / eintrag.get("breite", obj["breite"])
    ganz = [0, 0, eintrag.get("breite", obj["breite"]), eintrag.get("hoehe", obj["hoehe"])]
    links, oben, rechts, unten = rahmen.get(obj["name"], ganz)
    return (
        obj["x"] + links * faktor,
        obj["y"] + oben * faktor,
        obj["x"] + rechts * faktor,
        obj["y"] + unten * faktor,
    )


def ist_haengeteil(name: str) -> bool:
    """Lichterkette, Banner, Wimpel oder Girlande nach dem Katalognamen."""
    return any(wort in name for wort in HAENGEWORTE)


def ist_traeger(name: str) -> bool:
    """Laterne, Mast, Pfosten nach dem Katalognamen (Hängeteile selbst zählen nicht)."""
    klein = name.lower()
    return not ist_haengeteil(name) and any(wort in klein for wort in TRAEGERWORTE)


def _haengt_an_traeger(ende: tuple[float, float], traeger: list[tuple]) -> bool:
    """Liegt das Ende im Kopf eines Trägers? Träger als (links, oben, rechts, unten)."""
    x, y = ende
    for links, oben, rechts, unten in traeger:
        kopf_unten = oben + (unten - oben) * TRAEGER_KOPF
        if links - TRAEGER_LUFT <= x <= rechts + TRAEGER_LUFT and oben - KETTE_HOEHE <= y <= kopf_unten:
            return True
    return False


def _haengt_an_kette(ende: tuple[float, float], andere: list[tuple[float, float]]) -> bool:
    """Sitzt am Ende ein Ende eines anderen Kettenstücks?"""
    return any(abs(ende[0] - x) <= KETTE_LUFT and abs(ende[1] - y) <= KETTE_HOEHE for x, y in andere)


def pruefe_fassung(karte: str, info: dict, rahmen: dict, katalog: dict) -> list[Befund]:
    """Alle freien Enden der Hängeteile einer Kartenfassung."""
    gesetzt = info["gesetzt"]
    traeger = [_deckend(o, rahmen, katalog) for o in gesetzt if ist_traeger(o["name"])]
    teile = [(o, _deckend(o, rahmen, katalog)) for o in gesetzt if ist_haengeteil(o["name"])]
    enden = {id(o): ((r[0], r[1]), (r[2], r[1])) for o, r in teile}
    befunde = []
    for obj, _ in teile:
        fremde = [e for oid, paar in enden.items() if oid != id(obj) for e in paar]
        for seite, ende in zip(("link", "recht"), enden[id(obj)], strict=True):
            if _haengt_an_kette(ende, fremde) or _haengt_an_traeger(ende, traeger):
                continue
            befunde.append(Befund(karte, info.get("datei", ""), obj["name"], obj["x"], obj["y"], seite, ende))
    return befunde


def pruefe_alle() -> list[Befund]:
    """Befunde aller Kartenfassungen ohne GEPRUEFT, je Teil und Seite einmal."""
    rahmen = json.loads(DECKRAHMEN.read_text(encoding="utf-8"))
    rahmen = rahmen.get("rahmen", rahmen)
    # Katalog aus inhalte/abenteuer/moebel/*.json wie proportionen.py: app/public ist in Actions leer.
    katalog = lade_katalog()
    karten = Karten()
    gesehen, befunde = set(), []
    for karte in sorted(karten.szenen):
        for info in karten.alle(karte):
            for befund in pruefe_fassung(karte, info, rahmen, katalog):
                schluessel = (befund.schluessel(), befund.seite)
                if befund.schluessel() in GEPRUEFT or schluessel in gesehen:
                    continue
                gesehen.add(schluessel)
                befunde.append(befund)
    return befunde


def main() -> None:
    """Bericht auf der Konsole."""
    befunde = pruefe_alle()
    for befund in befunde:
        print(befund.zeile())
    print(f"{len(befunde)} Befunde")
    sys.exit(1 if befunde else 0)


if __name__ == "__main__":
    main()
