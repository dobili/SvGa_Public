"""Prüfung: Lage von Äckern und Beeten (Befunde des Autors 9.12.2026, Kanalweg Riverton–Ironwood).

Zweck: Drei Fehler, die der Autor auf Fotos gefunden hat, sollen auf keiner Karte mehr vorkommen:
- **ueberlappung:** Zwei Acker- oder Beetbilder liegen übereinander. Jedes Bild hat einen eigenen
  Holzrahmen; versetzt übereinander entsteht eine Leiste mitten im Feld (Kanalweg: ein zweiter Acker
  eine Spalte links als „Randstreifen bis an den Bildrand“, das Gemüse stand auf der Leiste).
- **gebaeude_im_acker:** Die unterste Reihe eines Gebäudes (Wand und Tür, also der Grund, auf dem es
  steht) liegt im Acker (Kanalweg: Gartenhaus mit einer Ecke im Kohlbeet). Ein Dach, das von Süden
  über den Rand eines Beets dahinter ragt, ist Perspektive und kein Fund.
- **pflanze_neben_acker:** Eine Feldpflanze (Kohl, Kürbis …), deren Bild einen Acker berührt, steht
  sichtbar nicht in seinem Inneren: Fuß auf dem Rahmen oder Kopf über dem oberen Rand (Ironwood:
  unterster Kohl der Beete auf der Leiste).
Warum: Der Autor sieht solche Fehler sofort; die Kartenprüfung (kartenbau) kennt keine Äcker.
Regel: KARTENREGELN 6.3 (Felder reichen bis zum Rand) gilt weiter; der Acker selbst liegt dann an
der Randspalte, nicht ein zweiter darunter.
Eingaben: gebaute Karten inhalte/abenteuer/karten/*.json (Rechtecke in Pixeln, wie die App sie zeichnet).
Ausgabe: Funde mit Karte, Art und Namen; Ausnahmen mit Grund in GEPRUEFT. Dauertest „0 Befunde“.
Sonderfälle: Blumenbeete und Beete mit Baum (ca9BeetBaum) sind Schmuck, keine Äcker. Fertige
Feldbilder mit gezeichneten Pflanzen (kh12KuerbisFeld) zählen als Acker.
Sichtbar: Gerechnet wird mit dem deckenden Teil der Bilder (katalog_korrekturen/deckrahmen.json,
deckrahmen.py), nicht mit dem ganzen Rechteck: Das Gemüsebeet mf4Gemuesebeet hat oben 11 px Luft,
ein Kohl dort stünde sonst scheinbar im Beet und sichtbar darüber.
Abhängigkeiten: deckrahmen.py, moebelliste.py, Standardbibliothek.
"""

import json
import re
import sys
from dataclasses import dataclass
from functools import cache
from pathlib import Path

from pipeline.abenteuer import deckrahmen
from pipeline.abenteuer.moebelliste import lade_moebel

KARTEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "karten"
KACHEL = 16
# Holzrahmen der Ackerbilder in Pixeln (wr8Acker6x5, mf4Gemuesebeet): Pflanzenfüße liegen innen.
RAHMEN = 3

ACKER = re.compile(r"acker|beet|feld", re.I)
# Ein Acker ist mindestens zwei Kacheln breit und hoch; kleiner sind Pflanzen und Bodenstücke.
MINDESTMASS = 2 * KACHEL
KEIN_ACKER = re.compile(r"blumen|beetbaum|beetzypresse|beetbusch", re.I)
# Einzelne Feldpflanzen (wr5Kohl, n12AckerKuerbis, n1Mais), nicht Körbe und Kisten mit Ernte.
PFLANZE = re.compile(r"^(?!.*(?:korb|kiste|waage)).*(?:kohl|kuerbis|salat|mais|karotte|tomate|weizen)", re.I)
GEBAEUDE = re.compile(r"haus|schuppen|huette|scheune|stall|garage|kiosk", re.I)

# Schlüssel „datei|art|name|x,y“ → Grund (am Bild geprüft).
GEPRUEFT: dict[str, str] = {}

Rechteck = tuple[int, int, int, int]


@dataclass(frozen=True)
class Fund:
    datei: str
    art: str
    name: str
    lage: tuple[int, int]
    mit: str

    @property
    def schluessel(self) -> str:
        return f"{self.datei}|{self.art}|{self.name}|{self.lage[0]},{self.lage[1]}"


def _rechteck(o: dict) -> Rechteck:
    """Das ganze Bildrechteck in Kartenpixeln (wie in der gebauten Karte)."""
    x, y = int(o["x"]), int(o["y"])
    return (x, y, x + int(o.get("width", KACHEL)), y + int(o.get("height", KACHEL)))


@cache
def _katalog() -> tuple[dict, dict]:
    return lade_moebel(), deckrahmen.lade()


def _sichtbar(o: dict) -> Rechteck:
    """Der deckende Teil des Bilds in Kartenpixeln, umgerechnet mit dem Maßstab des Objekts."""
    r = _rechteck(o)
    katalog, rahmen = _katalog()
    angabe = katalog.get(o["name"])
    if not angabe or o["name"] not in rahmen:
        return r
    sx = (r[2] - r[0]) / angabe["breite"]
    sy = (r[3] - r[1]) / angabe["hoehe"]
    links, oben, rechts, unten = rahmen[o["name"]]
    return (r[0] + links * sx, r[1] + oben * sy, r[0] + rechts * sx, r[1] + unten * sy)


def _flaeche(a: Rechteck, b: Rechteck) -> int:
    breite = min(a[2], b[2]) - max(a[0], b[0])
    hoehe = min(a[3], b[3]) - max(a[1], b[1])
    return max(0, breite) * max(0, hoehe)


def _innen_ganz(pflanze: Rechteck, acker: Rechteck) -> bool:
    """Steht die Pflanze sichtbar im Acker? Fuß (Unterkante) innerhalb des Rahmens, Mitte im Acker
    und der Kopf nicht über dem oberen Rand (Blätter dürfen über die Leiste hängen, aber nicht
    darüber schweben)."""
    mitte = (pflanze[0] + pflanze[2]) / 2
    return (
        acker[0] + RAHMEN <= mitte <= acker[2] - RAHMEN
        and acker[1] + RAHMEN <= pflanze[3] <= acker[3] - RAHMEN
        and pflanze[1] >= acker[1]
    )


def _moebel(datei: Path) -> list[dict]:
    roh = json.loads(datei.read_text(encoding="utf-8"))
    return [o for e in roh.get("layers", []) for o in e.get("objects") or [] if o.get("type") == "moebel"]


def _ist_acker(o: dict) -> bool:
    """Acker nach Name und Größe: Die Namen allein täuschen (n12AckerKuerbis ist das ganze Feld,
    kh12KuerbisFeld eine einzelne Kürbispflanze)."""
    r = _rechteck(o)
    gross = r[2] - r[0] >= MINDESTMASS and r[3] - r[1] >= MINDESTMASS
    return gross and bool(ACKER.search(o["name"])) and not KEIN_ACKER.search(o["name"])


def _ist_pflanze(o: dict) -> bool:
    r = _rechteck(o)
    return r[2] - r[0] <= KACHEL and bool(PFLANZE.search(o["name"]))


def pruefe_karte(datei: Path) -> list[Fund]:
    """Alle Funde einer gebauten Karte."""
    moebel = _moebel(datei)
    aecker = [(o["name"], _sichtbar(o)) for o in moebel if _ist_acker(o)]
    funde = []

    def fund(art: str, o_name: str, r: Rechteck, mit: str) -> None:
        funde.append(Fund(datei.name, art, o_name, (r[0] // KACHEL, r[1] // KACHEL), mit))

    for i, (name, r) in enumerate(aecker):
        for anderer, r2 in aecker[i + 1 :]:
            if _flaeche(r, r2):
                fund("ueberlappung", name, r, anderer)
    for o in moebel:
        r = _rechteck(o)
        if GEBAEUDE.search(o["name"]) and not _ist_acker(o):
            grund = (r[0], r[3] - KACHEL, r[2], r[3])
            for name, ra in aecker:
                if _flaeche(grund, ra):
                    fund("gebaeude_im_acker", o["name"], r, name)
        elif _ist_pflanze(o) and aecker:
            # Nur Pflanzen, die zu einem Acker gehören (Bild berührt ihn); Maisfelder auf Erde ohne
            # Rahmen (Kürbishof, Prärie) haben keinen Acker und sind kein Fund.
            s = _sichtbar(o)
            beruehrt = [ra for _, ra in aecker if _flaeche(r, ra)]
            if beruehrt and not any(_innen_ganz(s, ra) for ra in beruehrt):
                fund("pflanze_neben_acker", o["name"], r, "")
    return funde


def funde(karten: Path = KARTEN) -> list[Fund]:
    return [f for datei in sorted(karten.glob("*.json")) for f in pruefe_karte(datei)]


def offene(alle: list[Fund]) -> list[Fund]:
    return [f for f in alle if f.schluessel not in GEPRUEFT]


def main() -> int:
    offen = offene(funde())
    for f in offen:
        print(f"{f.datei}: {f.art} {f.name} bei {f.lage} {f.mit}".rstrip())
    print(f"{len(offen)} offen")
    return 0


if __name__ == "__main__":
    sys.exit(main())
