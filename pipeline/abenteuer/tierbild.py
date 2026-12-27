"""Tiere als Kartenobjekt: Kein Tier steht als flaches Standbild in der Karte.

Warum (Befund des Autors, 27.12.2026, Pferdegehege der Hochebene): Neben dem gehenden Pferd standen
zwei grasende Pferde als Möbelbilder, größer, gröber und ohne Bewegung. Alle Tiere kommen seit
November aus den PixelLab-Bögen (``belebung`` mit ``typ: tier``, app tierarten.json).

Regel: Ein Objekt der Szenen, dessen Katalogart mit „tier“ beginnt oder dessen Name ein Tier nennt
(``TIER``), ist ein Befund. Dinge, die nur nach einem Tier heißen, stehen mit Grund in ``KEIN_TIER``.
Zusatz: Eine Tierart, die eine Szene in der Belebung nutzt, hat einen PixelLab-Bogen (``schnitt``).
Aufruf: ``python -m pipeline.abenteuer.tierbild``. Dauertest „0 Befunde“.
"""

import json
import re
import sys
from pathlib import Path

from pipeline.abenteuer.moebelliste import lade_moebel

WURZEL = Path(__file__).resolve().parents[2]
SZENEN = WURZEL / "inhalte" / "abenteuer" / "szenen"
TIERARTEN = WURZEL / "app" / "src" / "abenteuer" / "oberwelt" / "tierarten.json"
TIER = re.compile(
    r"(?:^|[a-z0-9])(Pferd|Schimmel|Kuh|Kuehe|Rind|Schaf|Ziege|Huhn|Huehner|Ente(?!n)|Gans|Hund|Katze|Hase|Esel"
    r"|Schwein|Bison|Reh|Hirsch|Vogel|Moewe|Taube|Eule|Fuchs|Frosch|Fisch|Krebs|Pelikan|Alligator|Geier"
    r"|Kraehe|Rabe|Reiher|Kojote|Schlange|Eidechse|Murmeltier|Robbe|Falke|Adler)"
)
KEIN_TIER: dict[str, str] = {
    "Geierkreis": "Schatten kreisender Geier auf dem Boden, kein Tier",
    "Fischerboot": "Boot",
    "Fischhalle": "Gebäude",
    "Fischeimer": "Eimer",
    "Fischkiste": "Kiste mit Eis und Fang",
    "Vogelscheuche": "Vogelscheuche",
    "Huehnerstall": "Stall, ein Haus",
    "Ziegel": "Ziegelsteine und Ziegelhäuser",
    "PfahlhausVogel": "Vogelwarte, ein Haus",
    "HuetteKrebs": "Krebshütte, ein Haus",
    "Holzente": "geschnitzte Ente auf dem Variantentisch",
    "Entenfeld": "Brett für Entenschach auf dem Boden",
}


def tiername(name: str) -> bool:
    """Nennt der Katalogname ein Tier? Beispiel: tier12PferdGrast → True; sb5Fischerboot → False."""
    return bool(TIER.search(name)) and not any(w in name for w in KEIN_TIER)


def pruefe() -> list[str]:
    """Tierbilder als Kartenobjekt und Tierarten ohne PixelLab-Bogen, je Zeile „Szene: Befund“."""
    katalog = lade_moebel()
    arten = json.loads(TIERARTEN.read_text(encoding="utf-8"))
    befunde = []
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        for o in szene.get("objekte", []):
            art = str(katalog.get(o["moebel"], {}).get("art", ""))
            if tiername(o["moebel"]) or (art.startswith("tier") and o["moebel"] not in KEIN_TIER):
                befunde.append(f"{pfad.stem}: {o['moebel']} {o.get('feld')} steht als Bild in der Karte")
        for b in szene.get("belebung", []):
            if b.get("typ") != "tier":
                continue
            stamm = max((s for s in arten["staemme"] if b["name"].startswith(s)), key=len, default=None)
            art = arten["arten"].get(arten["staemme"].get(stamm, ""), {})
            if art and art.get("schnitt") != "pixellab":
                befunde.append(f"{pfad.stem}: Tier {b['name']} hat keinen PixelLab-Bogen")
    return befunde


def main() -> int:
    """Befunde drucken."""
    befunde = pruefe()
    print("\n".join(befunde))
    print(f"{len(befunde)} Befunde")
    return 0


if __name__ == "__main__":
    sys.exit(main())
