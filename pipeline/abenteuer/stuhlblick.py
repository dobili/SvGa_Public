"""Stuhlblick: Ein Stuhl neben einem Tisch blickt zum Tisch, und sein Katalogblick passt zum Bild.

Warum (Befund des Autors, Spieltest 9.12.2026, Sammlung Nr. 7): Im Clubraum der Kantine Ironwood
standen an den Clubtischen links und rechts Stühle mit der Lehne auf derselben Seite. Die Szene
war richtig (``wzStuhlRechts`` links, ``mf3StuhlDunkelLinks`` rechts), aber das Bild von
``wzStuhlRechts`` (generic_125) zeigt denselben Stuhl wie Kitchen 286, nach links blickend; der
Katalog sagte ``blick: rechts``. Die Ausrichtungsprüfung (ausrichtung.py, Regel 4) glaubt dem
Katalog und fand es deshalb nicht.

Regeln:

1. ``katalog``: Bei Sitzen in Seitenansicht liegt die Lehne gegenüber dem Blick (Lehne rechts →
   Blick links). Die Lehnenseite misst ``--messen PRIVAT`` am Bild (Spalten links und rechts, deren
   oberstes Pixel mindestens ``LEHNE_UEBER`` Pixel höher liegt als der Rest) und schreibt sie mit
   der Bildquelle nach ``katalog_korrekturen/lehnen.json``; ohne klare Lehne (Sessel mit Wangen,
   Vorder- und Rückansicht) steht nichts dort. ``neu_messen``: Die Quelle hat sich seit der
   Messung geändert.
2. ``ansicht``: Vorder- und Rückansicht verwechselt der Katalog sonst unbemerkt (Befund des Autors
   25.12.2026, Akademie Silicon Bay: ``sb8StuhlRuecken`` zeigte den Stuhl von vorn, die Schüler
   saßen verkehrt darauf; Messung und Szene glaubten beide dem Katalog). Darum steht jeder benutzte
   Sitz ohne gemessene Lehne mit seiner Ansicht in ``katalog_korrekturen/sitzansicht.json``, von
   Claude am vergrößerten Bild bestimmt (Regel 7a): „vorn“ (Blick unten), „hinten“ (Blick oben),
   „seite“ (Blick links oder rechts), „ohne“ (Hocker, Bank ohne Lehne: jeder Blick). Fehlt ein Sitz
   oder hat sich seine Quelle geändert, ist das ein Befund: Bild ansehen und eintragen. Ob die
   Figur zum Sitz passt, prüft ``bankblick`` mit demselben Katalogblick.
3. ``szene``: Ein Stuhl direkt an Tisch, Schreibtisch, Tresen oder Theke blickt zu ihm (Regel 4
   aus ausrichtung.py, mit Drehung und Spiegelung der Szene).

Aufruf: ``python -m pipeline.abenteuer.stuhlblick [--messen PRIVAT]``. Dauertest „0 Befunde“ ohne
private Bilder (pipeline/tests/test_abenteuer_stuhlblick.py); Ausnahmen mit Grund in ``GEPRUEFT``.
"""

import argparse
import json
import sys
from pathlib import Path

from pipeline.abenteuer.ausrichtung import pruefe_sitze
from pipeline.abenteuer.ausrichtung_teile import teile_der_szene
from pipeline.abenteuer.moebelliste import lade_moebel

WURZEL = Path(__file__).resolve().parents[2]
SZENEN = WURZEL / "inhalte" / "abenteuer" / "szenen"
LEHNEN = WURZEL / "inhalte" / "abenteuer" / "katalog_korrekturen" / "lehnen.json"
ANSICHTEN = WURZEL / "inhalte" / "abenteuer" / "katalog_korrekturen" / "sitzansicht.json"
SITZE = {"stuhl", "sessel", "bank", "sofa"}
LEHNE_UEBER = 4  # so viele Pixel höher muss die Lehne beginnen als Sitz und andere Seite
# Ansicht im Bild → erlaubter Katalogblick (ohne Angabe gilt „unten“).
BLICK_ZUR_ANSICHT = {
    "vorn": {"unten"},
    "hinten": {"oben"},
    "seite": {"links", "rechts"},
    "ohne": {"oben", "unten", "links", "rechts"},
}
GEGEN = {"links": "rechts", "rechts": "links"}
# (Szenenanfang oder Katalogname, Möbel) → Grund. Nur nach Ansicht am Bild.
GEPRUEFT: dict[tuple[str, str], str] = {}


def lehnenseite(alpha: list[list[bool]]) -> str | None:
    """Seite der Lehne aus der Deckung eines Bildes (Zeilen von oben, je Spalte deckend ja/nein).

    Beispiel: Stuhl, dessen rechtes Drittel ab Zeile 3 deckt, der Rest ab Zeile 10 → "rechts".
    """
    oberste = {}
    for x in range(len(alpha[0]) if alpha else 0):
        zeile = next((y for y, reihe in enumerate(alpha) if reihe[x]), None)
        if zeile is not None:
            oberste[x] = zeile
    if not oberste:
        return None
    x0, x1 = min(oberste), max(oberste)
    drittel = max(1, (x1 - x0 + 1) // 3)
    links = min(y for x, y in oberste.items() if x < x0 + drittel)
    rechts = min(y for x, y in oberste.items() if x > x1 - drittel)
    mitte = min((y for x, y in oberste.items() if x0 + drittel <= x <= x1 - drittel), default=len(alpha))
    if links + LEHNE_UEBER <= min(rechts, mitte):
        return "links"
    if rechts + LEHNE_UEBER <= min(links, mitte):
        return "rechts"
    return None


def messe(privat: Path) -> dict[str, list[str]]:
    """Lehnenseite aller Sitze des Katalogs am Bild: {Name: [Quelle, Seite]} (braucht Pillow)."""
    from PIL import Image

    ergebnis = {}
    for name, angabe in sorted(lade_moebel().items()):
        pfad = privat / angabe.get("quelle", "")
        if angabe.get("art") not in SITZE or not pfad.is_file():
            continue
        bild = Image.open(pfad).convert("RGBA").getchannel("A")
        breite, hoehe = bild.size
        alpha = [[bild.getpixel((x, y)) > 128 for x in range(breite)] for y in range(hoehe)]
        if seite := lehnenseite(alpha):
            ergebnis[name] = [angabe["quelle"], seite]
    return ergebnis


def katalogbefunde(katalog: dict, lehnen: dict) -> list[str]:
    """Regel 1: Katalogblick gegen die gemessene Lehne (ohne private Bilder)."""
    befunde = []
    for name, (quelle, seite) in sorted(lehnen.items()):
        angabe = katalog.get(name)
        if angabe is None or (name, name) in GEPRUEFT:
            continue
        if angabe.get("quelle") != quelle:
            befunde.append(f"neu_messen {name}: Quelle geändert seit der Messung (--messen PRIVAT)")
        elif angabe.get("blick") != GEGEN[seite]:
            befunde.append(
                f"katalog {name}: Lehne {seite} im Bild, Blick {angabe.get('blick')} (sollte {GEGEN[seite]})"
            )
    return befunde


def benutzte_sitze(katalog: dict, szenen: list[dict]) -> set[str]:
    """Namen aller Sitzmöbel (Katalogart), die in mindestens einer Szene stehen."""
    namen = {o.get("moebel") for szene in szenen for o in szene.get("objekte", [])}
    return {n for n in namen if katalog.get(n, {}).get("art") in SITZE}


def ansichtsbefunde(katalog: dict, ansichten: dict, lehnen: dict, benutzt: set[str]) -> list[str]:
    """Regel 2: Katalogblick gegen die von Hand bestimmte Ansicht jedes benutzten Sitzes.

    Beispiel: ``sb8StuhlRuecken`` mit Ansicht „vorn“ und Blick „oben“ → Befund.
    """
    befunde = []
    for name in sorted(benutzt - lehnen.keys()):
        quelle, ansicht = ansichten.get(name, (None, None))
        blick = katalog[name].get("blick", "unten")
        if ansicht is None:
            befunde.append(f"ansicht_fehlt {name}: Bild ansehen, in sitzansicht.json eintragen")
        elif katalog[name].get("quelle") != quelle:
            befunde.append(f"neu_ansehen {name}: Quelle geändert seit dem Ansehen (sitzansicht.json)")
        elif blick not in BLICK_ZUR_ANSICHT[ansicht]:
            befunde.append(f"ansicht {name}: Bild zeigt den Sitz von „{ansicht}“, Katalogblick {blick}")
    return befunde


def szenenbefunde(name: str, szene: dict, katalog: dict) -> list[str]:
    """Regel 3: Stühle an Tischen einer Szene blicken zum Tisch."""
    teile = teile_der_szene(szene, katalog)
    befunde = []
    for b in pruefe_sitze(szene, teile):
        if katalog.get(b.moebel, {}).get("art") != "stuhl" or "schaut" not in b.text:
            continue
        if not any(name.startswith(s) and b.moebel == m for s, m in GEPRUEFT):
            befunde.append(f"szene {name}: {b.moebel} {list(b.feld)} {b.text}")
    return befunde


def pruefe() -> list[str]:
    """Alle Befunde: Katalog gegen Messung, dann alle Szenen."""
    katalog = lade_moebel()
    lehnen = json.loads(LEHNEN.read_text(encoding="utf-8")) if LEHNEN.exists() else {}
    ansichten = json.loads(ANSICHTEN.read_text(encoding="utf-8"))
    szenen = {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted(SZENEN.glob("*.json"))}
    befunde = katalogbefunde(katalog, lehnen)
    befunde += ansichtsbefunde(katalog, ansichten, lehnen, benutzte_sitze(katalog, list(szenen.values())))
    for name, szene in szenen.items():
        befunde += szenenbefunde(name, szene, katalog)
    return befunde


def main() -> int:
    """Messen (``--messen PRIVAT``) und Befunde drucken."""
    teile = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teile.add_argument("--messen", type=Path, help="Lehnen am Bild messen (privates Paket)")
    args = teile.parse_args()
    if args.messen:
        gemessen = messe(args.messen)
        LEHNEN.write_text(json.dumps(gemessen, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"{len(gemessen)} Lehnen nach {LEHNEN.name}")
    befunde = pruefe()
    for zeile in befunde:
        print(zeile)
    print(f"{len(befunde)} Befunde")
    return 0


if __name__ == "__main__":
    sys.exit(main())
