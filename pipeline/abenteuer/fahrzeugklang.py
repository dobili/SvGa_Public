"""Fahrzeugklang: Wer ein Fahrzeug hört oder vorbeifahren sieht, soll es auch sehen.

Zweck: Jede Dialogzeile mit dem Geräusch eines Fahrzeugs (``#klang:bus``, ``gueterzug``, ``wagen`` …)
oder mit einem Fahrzeug, das „vorbeirattert“ oder „vorbeifährt“, braucht ein sichtbares Fahrzeug: eine
Fahrt (``#fahrzeug``) in derselben Zeile oder in den ZEILEN_DAVOR Zeilen davor im selben Knoten, oder
ein Szenenbild in der Zeile. Sonst steht sie mit Grund in GEPRUEFT
oder gemeldet in OFFEN.
Warum (Befund des Autors, 23.12.2026, Bahndamm): „Hier spielt im Hintergrund Musik eines heranfahrenden
Zugs, es kommt aber nie einer.“ Das Geräusch des Güterzugs lief 26 Sekunden, auf der Karte fuhr keiner.
Ein Geräusch, das zur Route gehört (Szenenfeld ``verkehr``, ``klang``), klingt von selbst nur mit einem
Fahrzeug (app/src/abenteuer/oberwelt/vorbeifahrt.ts) und braucht hier nichts.
Eingaben: inhalte/abenteuer/dialoge/de/*.ink. Ausgabe: Befunde „Datei|Knoten|Anlass“ mit Zeile.
Beispiel: weg-cedar-riverton, Knoten gueterzug, ``#klang:gueterzug`` ohne ``#fahrzeug`` → Befund.
Sonderfall: ``#szenenbild:aus`` ist kein Szenenbild.

Aufruf: ``python -m pipeline.abenteuer.fahrzeugklang``; Rückgabe 1 bei Befunden.
Dauertest: pipeline/tests/test_abenteuer_fahrzeugklang.py („0 Befunde“, keine veralteten Ausnahmen).
"""

import re
import sys
from pathlib import Path

DIALOGE = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "dialoge" / "de"
FAHRZEUGKLAENGE = "auto_nacht|bus|bus_abfahrt|bus_hupe|gueterzug|lieferroboter|wagen|wagen_weg|zug"
KLANG = re.compile(rf"#klang:({FAHRZEUGKLAENGE})\b")
FAHRZEUG = r"(?:Zug|\w+zug|Bus|\w+bus|Auto|Wagen|Laster|Lastwagen|Pickup|Kahn|Boot|Fähre|Traktor|Taxi)"
FAEHRT = r"(?:rattert|rollt|braust|donnert|rast|fährt|tuckert|saust|dröhnt)"
VORBEI = re.compile(rf"\b{FAHRZEUG}\b[^.!?]{{0,40}}\b{FAEHRT}\b[^.!?]{{0,40}}\bvorbei\b")
VORBEI_UMGESTELLT = re.compile(rf"\b{FAEHRT}\b[^.!?]{{0,30}}\b{FAHRZEUG}\b[^.!?]{{0,30}}\bvorbei\b")
FAHRT = re.compile(r"#fahrzeug:")
SZENENBILD = re.compile(r"#szenenbild:(?!aus\b)")
KNOTEN = re.compile(r"^===\s*(?:function\s+)?(\w+)")
KOMMENTAR = re.compile(r"^\s*(//|~|VAR\b|INCLUDE\b|\{?\s*$)")
# So viele Textzeilen davor darf die Fahrt beginnen („Erst singt die Schiene“, dann der Zug).
ZEILEN_DAVOR = 2

# Man hört das Fahrzeug nur, oder es ist auf andere Art zu sehen.
GEPRUEFT: dict[str, str] = {
    "cedar-creek-bibliothek|bus_hupe": "In der Bibliothek: Der Bus hupt draußen, man hört ihn nur.",
    "maple-falls-dachboden|auto_nacht": "Auf dem Dachboden, nachts: ein Auto unten, man hört es nur.",
    "maple-falls-clubraum|wagen": "Im Clubraum: Der Wagen hält vor der Schule, man hört ihn nur.",
    "maple-falls-wohnzimmer|wagen": "Im Wohnzimmer: Mama fährt zur Nachtschicht, die Tür ist schon zu.",
    "silicon-bay-aussen|lieferroboter": "Der Lieferroboter fährt als Statist über den Platz (Szene).",
}
# Gemeldet, noch ohne Fahrzeug im Bild (Hauptchat, 23.12.2026): Die Liste darf nur kürzer werden.
OFFEN: dict[str, str] = {
    "ironwood-aussen|wagen": "Mama hält vor dem Werkstor, der Motor läuft; auf der Karte steht kein Wagen.",
}


def _textzeilen(text: str) -> list[tuple[str, int, str]]:
    """(Knoten, Zeilennummer, Zeile) aller Zeilen mit Text, ohne Kommentare und Zuweisungen."""
    knoten = ""
    zeilen = []
    for nummer, zeile in enumerate(text.splitlines(), 1):
        if kopf := KNOTEN.match(zeile):
            knoten = kopf[1]
        elif not KOMMENTAR.match(zeile):
            zeilen.append((knoten, nummer, zeile))
    return zeilen


def anlaesse(zeile: str) -> list[str]:
    """Was in der Zeile ein Fahrzeug verlangt: Name des Klangs, „vorbei“ für eine erzählte Vorbeifahrt."""
    gefunden = [m[1] for m in KLANG.finditer(zeile)]
    text = zeile.split(" #")[0]
    if VORBEI.search(text) or VORBEI_UMGESTELLT.search(text):
        gefunden.append("vorbei")
    return gefunden


def befunde_im_text(datei: str, text: str) -> list[tuple[str, str]]:
    """(Schlüssel „Datei|Anlass“, Meldung) je Stelle ohne sichtbares Fahrzeug."""
    zeilen = _textzeilen(text)
    funde = []
    for i, (knoten, nummer, zeile) in enumerate(zeilen):
        davor = [z for k, _, z in zeilen[max(0, i - ZEILEN_DAVOR) : i + 1] if k == knoten]
        if SZENENBILD.search(zeile) or any(FAHRT.search(z) for z in davor):
            continue
        for anlass in anlaesse(zeile):
            meldung = f"{datei}.ink:{nummer} ({knoten}, {anlass}): {zeile.strip()[:110]}"
            funde.append((f"{datei}|{anlass}", meldung))
    return funde


def alle_befunde(ordner: Path = DIALOGE) -> list[tuple[str, str]]:
    """Alle Befunde der deutschen Dialoge, auch die geprüften."""
    return [
        fund
        for datei in sorted(ordner.glob("*.ink"))
        for fund in befunde_im_text(datei.stem, datei.read_text(encoding="utf-8"))
    ]


def pruefe(funde: list[tuple[str, str]]) -> tuple[list[str], list[str]]:
    """(neue Befunde, veraltete Ausnahmen) aus allen Funden."""
    offen = [text for schluessel, text in funde if schluessel not in GEPRUEFT | OFFEN]
    veraltet = sorted(set(GEPRUEFT | OFFEN) - {schluessel for schluessel, _ in funde})
    return offen, veraltet


def main() -> int:
    """Meldet offene Befunde und veraltete Ausnahmen."""
    funde = alle_befunde()
    offen, veraltet = pruefe(funde)
    for text in offen:
        print("ohne Fahrzeug:", text)
    for schluessel in veraltet:
        print("Ausnahme veraltet:", schluessel)
    print(f"{len(offen)} Befunde, {len(funde) - len(offen)} geprüft, {len(veraltet)} veraltet")
    return 1 if offen or veraltet else 0


if __name__ == "__main__":
    sys.exit(main())
