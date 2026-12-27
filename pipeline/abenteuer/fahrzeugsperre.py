"""Fahrzeuge sperren bis unter ihr Dach: Niemand läuft durch Auflieger, Kabine oder Bus.

Warum (Befund des Autors, 27.12.2026, Sattelzug vor dem Diner): Der Held, Juno und die Mutter standen
mitten auf dem Auflieger. Der Lkw sperrte nur seine Räder (untere 16 Pixel), dahinter blieben 52
Pixel frei. Eine Figur ist rund 30 Pixel hoch: Sie verschwand ganz hinter dem Laster, die App blendete
ihn durchscheinend (durchblick.ts), und es sah aus, als liefe sie hindurch. ``aufrecht.py`` und
``katalogeinstellung.py`` merkten nichts, weil sie nur fragen, ob der Fuß überhaupt sperrt.

Regel: Zwischen der deckenden Oberkante eines Fahrzeugs und der ersten Zeile seiner Sperre liegen
höchstens ``FREI_HOECHSTENS`` Pixel. Dann deckt das Fahrzeug eine Figur dahinter zu weniger als 60
Prozent (GANZ_ANTEIL in durchblick.ts), sie schaut mit Kopf und Schultern heraus und nichts wird
durchscheinend. Darunter sperrt jede Zeile bis zum alten Fuß mindestens ``BREIT`` der deckenden Breite.
Gilt für die Art ``fahrzeug`` mit ``kollision`` und ``maske_fein``, die in einer Szene steht.

Vorschlag nach der Kontur (``--schreiben NAME …`` nur für die genannten Einträge): Je Spalte der
Viertelkacheln sperrt alles Deckende ab ``FREI_ZELLEN`` Zellen unter der eigenen Oberkante (die
Motorhaube liegt tiefer als das Dach); die alten Zellen am Fuß bleiben, wie sie sind.
Aufruf: ``python -m pipeline.abenteuer.fahrzeugsperre [--schreiben NAME … --privat PRIVAT]``.
Dauertest „0 Befunde“; Ausnahmen mit Grund in ``GEPRUEFT``.
"""

import argparse
import json
import sys
from pathlib import Path

from pipeline.abenteuer.deckrahmen import DECKEND_AB, _bild, rahmen_von
from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.katalogfeld import setze
from pipeline.abenteuer.moebelliste import ORDNER, lade_moebel

SZENEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "szenen"
ZELLE = 4  # Pixel je Zelle der feinen Maske
FREI_ZELLEN = 4  # so viele deckende Zellen über der Sperre: 16 Pixel Dach verdecken die Beine
FREI_HOECHSTENS = 20  # Pixel; eine angefangene Zelle über FREI_ZELLEN hinaus (Rahmen nicht im Raster)
BREIT = 0.5  # so viel der deckenden Breite sperrt jede Zeile zwischen Dach und Fuß
HALB = 0.5  # ab diesem Anteil deckender Pixel gehört eine Zelle zum Fahrzeug
VON_HAND = "maske_fein_von_hand"
GRUND = "; seit 27.12.2026 sperrt auch der Aufbau ab 16 px unter der Dachkante (fahrzeugsperre.py)"
# Name → Grund (Bild vergrößert angesehen).
GEPRUEFT: dict[str, str] = {}


def erste_sperre(maske: list[str]) -> int | None:
    """Erste Zeile mit gesperrter Zelle. Beispiel: ["....", ".##."] → 1."""
    return next((i for i, zeile in enumerate(maske) if "#" in zeile), None)


def freier_streifen(angabe: dict, rahmen: tuple) -> int | None:
    """Pixel zwischen deckender Oberkante und Sperre. Beispiel: Sattelzug bis 27.12.2026 → 52."""
    oben = erste_sperre(angabe.get("maske_fein") or [])
    return None if oben is None else oben * ZELLE - rahmen[1]


def luecke(angabe: dict, rahmen: tuple) -> int | None:
    """Erste zu schmal gesperrte Zeile zwischen Dach und letzter voller Zeile, sonst None.

    Die unterste gesperrte Reihe und alles darunter (Räder, Lücken zwischen den Achsen) zählt nicht.
    """
    maske = angabe["maske_fein"]
    voll = [i for i, z in enumerate(maske) if z.count("#") * ZELLE >= BREIT * (rahmen[2] - rahmen[0])]
    erste = erste_sperre(maske)
    if not voll or erste is None:
        return erste
    return next((i for i in range(voll[0], voll[-1]) if i not in voll), None)


def pruefe(katalog: dict | None = None, rahmen: dict | None = None, namen: set | None = None) -> list[str]:
    """Befunde aller Fahrzeuge in den Szenen (oder der übergebenen Namen)."""
    katalog = katalog if katalog is not None else lade_moebel()
    rahmen = rahmen if rahmen is not None else lade_rahmen()
    benutzt = namen if namen is not None else in_szenen()
    befunde = []
    for name in sorted(benutzt & katalog.keys()):
        angabe = katalog[name]
        if angabe.get("art") != "fahrzeug" or not angabe.get("kollision") or name in GEPRUEFT:
            continue
        if not angabe.get("maske_fein"):
            continue
        rand = rahmen_von(name, angabe, rahmen)
        frei = freier_streifen(angabe, rand)
        if frei is None or frei > FREI_HOECHSTENS:
            befunde.append(f"{name}: {frei} px hinter dem Dach frei (höchstens {FREI_HOECHSTENS})")
        elif (zeile := luecke(angabe, rand)) is not None:
            befunde.append(f"{name}: Zeile {zeile} der Sperre ist im Aufbau offen")
    return befunde


def in_szenen() -> set[str]:
    """Namen aller Möbel, die in einer Szene stehen."""
    szenen = (json.loads(p.read_text(encoding="utf-8")) for p in SZENEN.glob("*.json"))
    return {o["moebel"] for s in szenen for o in s.get("objekte", [])}


def vorschlag(bild, maske: list[str]) -> list[str]:
    """Die Sperre nach der Kontur: alte Zellen und je Spalte alles Deckende unter dem Dachstreifen.

    Eingaben: Katalogbild (RGBA) und die alte ``maske_fein``. Zeilen ab der letzten alten vollen Zeile
    bleiben unverändert, damit vor den Rädern derselbe Platz bleibt.
    """
    alpha = bild.getchannel("A").point(lambda a: 1 if a > DECKEND_AB else 0)
    neu = [list(z) for z in maske]
    unten = max((i for i, z in enumerate(maske) if "#" in z), default=0)
    voll = max(maske, key=lambda z: z.count("#")).count("#")
    grenze = max((i for i, z in enumerate(maske) if z.count("#") == voll), default=unten)
    for spalte in range(len(maske[0])):
        x = spalte * ZELLE
        summen = [
            sum(alpha.crop((x, y, x + ZELLE, y + ZELLE)).tobytes()) / ZELLE**2
            for y in range(0, len(maske) * ZELLE, ZELLE)
        ]
        dach = next((i for i, s in enumerate(summen) if s >= HALB), None)
        if dach is None:
            continue
        for zeile in range(dach + FREI_ZELLEN, grenze):
            if summen[zeile] >= HALB:
                neu[zeile][spalte] = "#"
    return ["".join(z) for z in neu]


def schreibe(namen: list[str], privat: Path) -> int:
    """Trägt den Vorschlag für die genannten Einträge in den Katalog ein; gibt ihre Zahl zurück."""
    katalog, geaendert = lade_moebel(), 0
    for datei in sorted(ORDNER.glob("*.json")):
        text = datei.read_text(encoding="utf-8")
        for name in set(namen) & json.loads(text).get("moebel", {}).keys():
            bild = _bild(privat, katalog[name])
            neu = vorschlag(bild, katalog[name]["maske_fein"])
            if neu == katalog[name]["maske_fein"]:
                continue
            hand = katalog[name].get(VON_HAND) or "Fuß nach feinmasken.py"
            text = setze(setze(text, name, "maske_fein", neu), name, VON_HAND, hand + GRUND)
            geaendert += 1
        datei.write_text(text, encoding="utf-8")
    return geaendert


def main() -> int:
    """Befunde drucken; mit ``--schreiben NAME …`` vorher die Sperre dieser Einträge ergänzen."""
    teile = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teile.add_argument("--schreiben", nargs="+", default=[], help="nur diese Einträge")
    teile.add_argument("--privat", type=Path, help="privates Paket (für --schreiben)")
    args = teile.parse_args()
    if args.schreiben:
        print(f"{schreibe(args.schreiben, args.privat)} Einträge geändert")
    befunde = pruefe()
    print("\n".join(befunde))
    print(f"{len(befunde)} Befunde")
    return 0


if __name__ == "__main__":
    sys.exit(main())
