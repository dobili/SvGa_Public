"""Kollision und Tiefe neuer Katalogeinträge: Jedes neue oder Gemini-Bild ist eingestellt.

Warum (Wunsch des Autors, 2.12.2026): „Bitte bei allen neuen Assets auch auf die korrekte Kollision
und Tiefenebenen achten bzw. diese einstellen.“ Neue Bilder kamen bisher oft mit der groben
Standardregel in den Katalog (unterste Kachelreihe sperrt, Linie eine halbe Kachel über der
Bildunterkante) oder als flaches Bild ohne Kollision, ohne dass jemand Sperre und Tiefe am Bild
angesehen hatte. Diese Prüfung verlangt für jeden Eintrag, dessen Bild aus Gemini stammt
(``katalog_korrekturen/gemini_bilder.json``) oder der nicht zum Altbestand vom 25.11.2026 gehört
(``katalog_korrekturen/altbestand.json``), eine bewusste Einstellung (KARTENREGELN 10.95):

- **mit Kollision**: eine Sperre ``maske_fein`` mit mindestens einer Zelle (oder ``ohne_maske_fein``
  mit Grund) und eine ``sortierlinie`` (oder ``teilbereiche`` oder ``ebene: "boden"``). Ausnahme:
  Bilder, die in jeder Szene auf einer Unterlage stehen (``auf``), haben dort keine Kollision.
- **ohne Kollision**: ``ebene: "boden"`` (flach, begehbar: Blumen, Pfützen, Teppiche, Laub,
  Markierungen), ``begehbar`` mit ``begehbar_grund``, Art ``boden_teil`` (Bodenkacheln aus
  bodenkacheln.py), oder jede Stelle in den Szenen hängt an der Wand, steht auf einer Unterlage
  oder ist ``vorn`` gesetzt.
- sonst eine Ausnahme mit Grund in ``AUSNAHMEN`` (Boote im Wasser, Türen, Leitern an der Mauer).

Wie man einstellt: Bild vergrößert ansehen (Regel 7a), Sperre am Fuß des aufrechten Teils (Bäume
nur der Stamm, Möbel ihre Standfläche, Gebäude über ``bauteile.json`` und ``bauteilregeln``),
Sortierlinie an der Fußlinie; Bögen mit ``konturkollision --boegen`` oder ``bauteil_bogen``.

Aufruf: ``python -m pipeline.abenteuer.katalogeinstellung [--liste]``. Dauertest „0 Befunde“.
"""

import argparse
import json
from pathlib import Path

from pipeline.abenteuer.feinmasken import FELD_GROB, FELD_HAND
from pipeline.abenteuer.moebelliste import ORDNER, lade_moebel

KORREKTUREN = ORDNER.parent / "katalog_korrekturen"
GEMINI = KORREKTUREN / "gemini_bilder.json"
ALTBESTAND = KORREKTUREN / "altbestand.json"
SZENEN = ORDNER.parent / "szenen"
BODEN = "boden"
BODENKACHEL = "boden_teil"
# Stellen, an denen ein Bild ohne Kollision nicht flach am Boden liegt (kartenbau.py).
NICHT_AM_BODEN = {"auf", "wand", "vorn"}

# Geprüfte Ausnahmen: Name → Grund (Bild vergrößert angesehen, 2.12.2026). Nur mit Grund eintragen.
AUSNAHMEN: dict[str, str] = {
    "caGlastuerDreifachOffen": "Tür in der Wand: der Durchgang ist begehbar, das Bild liegt flach",
    "ds20RolltorInnen": "Rolltor in der Südwand: Durchgang, das Bild liegt flach",
    "st20StollenmundGrau": "Stolleneingang im Felsband: Durchgang, der Fels daneben sperrt als Gelände",
    "wgEhrlichkeitskasseOhne": "Kasse für den Stand (noch in keiner Karte): kommt mit „auf“ auf die Theke",
    "mf12SchaukelstuhlSchraeg": "19 × 26, nicht im Kachelraster (noch in keiner Karte): grobe Regel",
    "mf12TreppenlochDachboden": "nicht mehr verwendet (Hinweis im Katalog)",
    "mf12TreppenlochZimmer": "nicht mehr verwendet (Hinweis im Katalog)",
    **{
        f"gelaenderHolz{teil}": (
            "Teilbild für zusammengesetzte Geländer (nicht im Kachelraster, noch in keiner Karte): "
            "Sperre und Tiefe stellt der Bereich Geländer beim Einbau ein"
        )
        for teil in (
            "AntrittLinks",
            "LaufPfostenLinks",
            "LaufPfostenRechts",
            "Pfosten",
            "SchraegPfostenLinks",
            "SchraegPfostenRechts",
            "Senkrecht",
            "Waagrecht",
            "WaagrechtKurz",
        )
    },
}


def stellenarten(ordner: Path = SZENEN) -> dict[str, list[str]]:
    """Je Möbelname die Arten seiner Stellen in allen Szenen: „auf“, „wand“, „vorn“ oder „feld“.

    Beispiel: ``{"iw5Kreidebrett": ["feld", "wand", …], …}``.
    """
    arten: dict[str, list[str]] = {}

    def lauf(knoten: object) -> None:
        if isinstance(knoten, dict):
            if isinstance(knoten.get("moebel"), str):
                art = (
                    "auf"
                    if "auf" in knoten
                    else "wand"
                    if knoten.get("an_wand")
                    else "vorn"
                    if knoten.get("vorn")
                    else "feld"
                )
                arten.setdefault(knoten["moebel"], []).append(art)
            for wert in knoten.values():
                lauf(wert)
        elif isinstance(knoten, list):
            for wert in knoten:
                lauf(wert)

    for datei in sorted(ordner.rglob("*.json")):
        lauf(json.loads(datei.read_text(encoding="utf-8")))
    return arten


def befunde_eines(angabe: dict, stellen: list[str]) -> list[str]:
    """Was an einem Eintrag nicht eingestellt ist (leer, wenn alles da ist).

    Eingaben: Katalogangabe, Arten seiner Stellen (``stellenarten``).
    Beispiel: Baum mit Kollision, ohne ``maske_fein`` und ``sortierlinie`` → ["Sperre fehlt",
    "Sortierlinie fehlt"]; Pfütze ohne Kollision und ohne Ebene → ["Ebene fehlt"].
    Sonderfall: Bild nur „auf“ Unterlagen → mit Kollision ohne Befund (dort ohne Kollision gesetzt).
    """
    nur_abseits = bool(stellen) and all(s in NICHT_AM_BODEN for s in stellen)
    if not angabe.get("kollision"):
        # Begehbar mit Grund (Stuhl, auf dem eine Figur sitzt) oder Bodenkachel (bodenkacheln.py
        # erzeugt sie, Teil des Bodens): bewusst flach.
        bewusst = "begehbar_grund" in angabe or angabe.get("art") == BODENKACHEL
        return [] if angabe.get("ebene") == BODEN or nur_abseits or bewusst else ["Ebene fehlt"]
    if stellen and all(s == "auf" for s in stellen):
        return []
    befunde = []
    fein = angabe.get("maske_fein")
    if not fein and FELD_GROB not in angabe:
        befunde.append("Sperre fehlt")
    elif fein and not any("#" in z for z in fein) and FELD_HAND not in angabe:
        befunde.append("Sperre leer")
    if "sortierlinie" not in angabe and not angabe.get("teilbereiche") and angabe.get("ebene") != BODEN:
        befunde.append("Sortierlinie fehlt")
    return befunde


def zu_pruefen(moebel: dict[str, dict]) -> set[str]:
    """Namen der Einträge mit Gemini-Bild oder außerhalb des Altbestands."""
    gemini = set(json.loads(GEMINI.read_text(encoding="utf-8")))
    alt = set(json.loads(ALTBESTAND.read_text(encoding="utf-8")))
    return {n for n, a in moebel.items() if a.get("quelle") in gemini or n not in alt}


def pruefe(moebel: dict[str, dict] | None = None) -> dict[str, list[str]]:
    """Name → Befunde für alle zu prüfenden Einträge ohne Ausnahme; dazu veraltete Ausnahmen."""
    moebel = moebel if moebel is not None else lade_moebel()
    arten = stellenarten()
    namen = zu_pruefen(moebel)
    ergebnis = {}
    for name in sorted(namen):
        befunde = befunde_eines(moebel[name], arten.get(name, []))
        if befunde and name not in AUSNAHMEN:
            ergebnis[name] = befunde
        if not befunde and name in AUSNAHMEN:
            ergebnis[name] = ["Ausnahme veraltet: eingestellt, Eintrag in AUSNAHMEN löschen"]
    for name in sorted(set(AUSNAHMEN) - set(moebel)):
        ergebnis[name] = ["Ausnahme ohne Katalogeintrag"]
    return ergebnis


def main(argv: list[str] | None = None) -> int:
    """Befehlszeile; Aufruf und Zweck im Dateikopf."""
    teil = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teil.add_argument("--liste", action="store_true", help="alle geprüften Namen zeigen")
    args = teil.parse_args(argv)
    moebel = lade_moebel()
    if args.liste:
        print("\n".join(sorted(zu_pruefen(moebel))))
    ergebnis = pruefe(moebel)
    for name, befunde in ergebnis.items():
        print(f"{name}: {', '.join(befunde)}")
    print(f"{len(zu_pruefen(moebel))} Einträge geprüft, {len(ergebnis)} mit Befund")
    return 1 if ergebnis else 0


if __name__ == "__main__":
    raise SystemExit(main())
