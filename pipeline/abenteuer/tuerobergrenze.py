"""Häuser im Maß der Figur: Jede Tür draußen passt zur Spielfigur (Befunde des Autors, 1.1.2027).

Warum: Das Antiquariat in Desert Springs und die Blockhütte in Summit City standen mit Türen auf der
Karte, die fast doppelt so hoch waren wie die Figur (20 Kartenpixel); die Häuser wirkten zu groß. Die
Möbelprüfung (proportionen.py) lässt Gebäude aus, und tuergroesse.py kannte nur die Untergrenze.

Regel (KARTENREGELN 10.92): Das Türblatt ist höchstens GRENZEN[sorte] mal so hoch wie die Figur.
- tuer 1,5: Eine Haustür ist etwa 2,0 bis 2,1 Meter hoch, ein Mensch 1,4 (Kind) bis 1,8 Meter, also
  1,2- bis 1,5-mal so hoch. Der Autor hat auch die Scheune mit 1,55 (Rahmen 1,75) als zu groß gemeldet.
  Das gilt auch für Flügeltüren öffentlicher Häuser (Autor, 1.1.2027, Kantine Ironwood: „Solche Türen
  musst du natürlich auch berücksichtigen“), gemessen an einem Erwachsenen.
- portal 1,75: Kirchenportal; Kirchen dürfen größer sein (Autor, 2.1.2027: „bei Kirchen üblich
  zum Protzen“), deshalb eine eigene Grenze und keine Ausnahme.
- tor 2,0: für Löschfahrzeug, Boote, Pferde und Wagen.
- offen: keine Tür (Pavillon), keine Grenze.
Der Türrahmen ist wie bisher mindestens so hoch und breit wie die Figur.

Gemessen wird das Türblatt aus ``katalog_korrekturen/tuerblatt.json`` (ohne Zarge, Oberlicht, Vordach),
sonst der Türrahmen aus tuermasse.json, mal Maßstab der Szene. Andere Sorten als „tuer“ brauchen dort
einen Grund. Ein Gebäude ohne gemessene Tür ist ein Befund, außer tuermasse.json sagt mit Grund,
warum keine messbar ist (Wasserturm, Hauswand ohne Eingang, Tür an der Schmalseite des Stellwerks).

Aufruf: ``python -m pipeline.abenteuer.tuerobergrenze [--alle]``; Dauertest „0 Befunde“
(pipeline/tests/test_abenteuer_tuerobergrenze.py).
"""

import json
import sys
from functools import cache
from pathlib import Path

from pipeline.abenteuer.tuergroesse import (
    FIGUR_BREITE,
    FIGUR_HOEHE,
    GEBAEUDE,
    INHALTE,
    offen,
    tuer_von,
)

SORTE_TUER, SORTE_OFFEN = "tuer", "offen"
GRENZEN = {SORTE_TUER: 1.5, "portal": 1.75, "tor": 2.0, SORTE_OFFEN: float("inf")}
RUNDUNG = 1e-6


@cache
def tuerblaetter() -> dict:
    """``{"blatt": {Bild: [oben, unten]}, "sorten": {Bild: {sorte, grund}}}`` aus tuerblatt.json."""
    return json.loads((INHALTE / "katalog_korrekturen" / "tuerblatt.json").read_text(encoding="utf-8"))


def messe(eintrag: dict, angabe: dict) -> dict | None:
    """Tür eines gesetzten Gebäudes im Verhältnis zur Figur, None ohne gemessene Tür.

    Beispiel: sc26BlockhuetteKamin → {"sorte": "tuer", "blatt": 1.4, "rahmen": 1.4, "breite": 1.76}.
    """
    tuer = tuer_von(angabe)
    if not tuer:
        return None
    faktor = float(eintrag.get("massstab", 1))
    bild = Path(angabe["quelle"]).name
    oben, unten = tuerblaetter()["blatt"].get(bild, (tuer[1], tuer[3]))
    return {
        "sorte": tuerblaetter()["sorten"].get(bild, {}).get("sorte", SORTE_TUER),
        "blatt": (unten - oben) * faktor / FIGUR_HOEHE,
        "rahmen": (tuer[3] - tuer[1]) * faktor / FIGUR_HOEHE,
        "breite": (tuer[2] - tuer[0]) * faktor / FIGUR_BREITE,
    }


def befund(mass: dict) -> str | None:
    """Was an dieser Tür nicht zur Figur passt, None wenn alles passt."""
    grenze = GRENZEN[mass["sorte"]]
    if mass["blatt"] > grenze + RUNDUNG:
        return f"Türblatt {mass['blatt']:.2f} Figuren hoch, höchstens {grenze:g}"
    if min(mass["rahmen"], mass["breite"]) < 1 - RUNDUNG:
        return f"Tür kleiner als die Figur ({mass['breite']:.2f} breit, {mass['rahmen']:.2f} hoch)"
    return None


def gebaeude(szene: dict, moebel: dict) -> list[dict]:
    """Die gesetzten Gebäude einer Außenkarte (innen: keine)."""
    if szene.get("art") != "aussen":
        return []
    return [e for e in szene.get("objekte", []) if moebel.get(e.get("moebel"), {}).get("art") in GEBAEUDE]


def pruefe_szene(szene: dict, moebel: dict) -> list[str]:
    """Befunde einer Karte. Beispiel: ds6BahnhofAlt ohne Maßstab → Türblatt 1,8; mit 0,8 → []."""
    befunde = [f"{bild}: Tür nicht gemessen (tuermasse.json)" for bild in sorted(offen(szene, moebel))]
    for e in gebaeude(szene, moebel):
        mass = messe(e, moebel[e["moebel"]])
        if mass and (text := befund(mass)):
            befunde.append(f"{e['moebel']} {e.get('feld')}: {text}")
    return befunde


def aussenkarten() -> list[tuple[str, dict]]:
    """Alle Szenen samt Fassungen als (Dateiname, Szene)."""
    pfade = sorted((INHALTE / "szenen").glob("*.json"))
    szenen = [(p.stem, json.loads(p.read_text(encoding="utf-8"))) for p in pfade]
    return [(name, szene) for name, szene in szenen if szene.get("art") == "aussen"]


def pruefe() -> list[str]:
    """Befunde aller Außenkarten in allen Fassungen."""
    from pipeline.abenteuer.moebelliste import lade_moebel

    moebel = lade_moebel()
    return [f"{name}: {b}" for name, szene in aussenkarten() for b in pruefe_szene(szene, moebel)]


def liste() -> list[str]:
    """Alle Gebäude mit gemessener Tür, größtes Türblatt zuerst."""
    from pipeline.abenteuer.moebelliste import lade_moebel

    moebel = lade_moebel()
    zeilen = []
    for name, szene in aussenkarten():
        for e in gebaeude(szene, moebel):
            if mass := messe(e, moebel[e["moebel"]]):
                zeilen.append((-mass["blatt"], f"{mass['blatt']:.2f} {mass['sorte']} {name} {e['moebel']}"))
    return [text for _, text in sorted(zeilen)]


def main() -> int:
    if "--alle" in sys.argv:
        print("\n".join(liste()))
    befunde = pruefe()
    print("\n".join([*befunde, f"{len(befunde)} Befunde"]))
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main())
