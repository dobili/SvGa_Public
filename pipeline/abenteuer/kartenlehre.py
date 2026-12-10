"""Kartenlehre: Hat jede Kartensorte Ambroses Erklärung mit Beispielbrett, und stimmt sie?

Warum (Wunsch des Autors, 6.12.2026, wörtlich): „Generell wäre es gut, wenn beim allerersten Mal,
wenn im Spiel eine Karte gespielt wird, Ambrose die Verwendung/Funktion ausführlich erklärt. Am
besten mit Beispielbildern, die aufpoppen …“ Die App zeigt die Erklärung aus
``inhalte/abenteuer/kartenlehre.json`` (anbindung/Kartenlehre.tsx); die Bretter stehen in
``brettbeispiele.json`` und werden dort schachlich geprüft (``brettbeispiel_pruefung.py``).

Befunde:
- eine Karte aus ``karten.json`` ohne Lehre; eine Lehre zu einer unbekannten Karte (außer den
  angekündigten in ``ERWARTET``, die ein anderer Arbeitsschritt in karten.json einträgt);
- ein Textschlüssel, der in den Spieltexten (de und en) oder, bei ``apptext``, in den Texten der App
  (``app/src/i18n/de.json`` und ``en.json``) fehlt;
- ein Brett, das es nicht gibt, oder ein Bild außerhalb des Beispiels; eine Lehre ohne Brett;
- ``werkzeug: true`` an einer Seite ohne Werkzeug an der Lehre (ein Werkzeugname an der Seite,
  seit 7.12.2026 für Karten mit Auswahl, braucht keins).

Aufruf (Hauptordner): ``python -m pipeline.abenteuer.kartenlehre``; Rückgabe 1 bei Befunden.
Dauertest ``pipeline/tests/test_abenteuer_kartenlehre.py``.
"""

import json
import sys
from pathlib import Path

HAUPT = Path(__file__).resolve().parents[2]
INHALTE = HAUPT / "inhalte" / "abenteuer"
LEHRE = INHALTE / "kartenlehre.json"
KARTEN = INHALTE / "karten.json"
BEISPIELE = INHALTE / "brettbeispiele.json"
SPIELTEXTE = {s: INHALTE / "texte" / f"{s}.json" for s in ("de", "en")}
APPTEXTE = {s: HAUPT / "app" / "src" / "i18n" / f"{s}.json" for s in ("de", "en")}
# Karten, deren Lehre schon steht, bevor ihre Regeln in karten.json kommen (Refresh, 6.12.2026).
ERWARTET: set[str] = set()


def lade(pfad: Path) -> dict:
    return json.loads(pfad.read_text(encoding="utf-8"))


def seitenbefunde(karte: str, lehre: dict, beispiele: dict, texte: dict) -> list[str]:
    """Befunde der Seiten einer Lehre: Texte in beiden Sprachen, Bretter und Bilder."""
    befunde = []
    for nr, seite in enumerate(lehre["seiten"], 1):
        ort = f"{karte}, Seite {nr}"
        for feld, quelle in (("text", "spiel"), ("apptext", "app")):
            schluessel = seite.get(feld)
            if schluessel is None:
                continue
            for sprache, vorrat in texte[quelle].items():
                if schluessel not in vorrat:
                    befunde.append(f"{ort}: Text {schluessel} fehlt ({quelle}, {sprache})")
        if "text" not in seite and "apptext" not in seite:
            befunde.append(f"{ort}: ohne Text")
        brett = seite.get("brett")
        if brett is not None:
            b = beispiele.get(brett)
            if b is None or seite.get("bild", 0) >= len(b["bilder"]):
                befunde.append(f"{ort}: Brett {brett}.{seite.get('bild', 0)} gibt es nicht")
        # Ein Werkzeugname an der Seite (Karten mit Auswahl) braucht kein Werkzeug an der Lehre.
        if seite.get("werkzeug") is True and "werkzeug" not in lehre:
            befunde.append(f"{ort}: Werkzeugmarkierungen ohne Werkzeug an der Lehre")
    if not any("brett" in s for s in lehre["seiten"]):
        befunde.append(f"{karte}: kein Beispielbrett")
    # Zeichenerklärung (Befund des Autors 10.12.2026): Stichwörter in beiden Sprachen; ob jede
    # Markierung erklärt ist, prüft die App (anbindung/kartenzeichen.test.ts).
    for zeichen in lehre.get("zeichen", []):
        for sprache, vorrat in texte["spiel"].items():
            if zeichen["text"] not in vorrat:
                befunde.append(f"{karte}: Zeichentext {zeichen['text']} fehlt (spiel, {sprache})")
    return befunde


def befunde(lehren: list[dict], karten: list[str], beispiele: dict, texte: dict) -> list[str]:
    """Alle Befunde der Kartenlehre (leer, wenn alles stimmt)."""
    liste = []
    gelehrt = [lehre["karte"] for lehre in lehren]
    liste += [f"{k}: keine Lehre" for k in karten if k not in gelehrt]
    liste += [f"{k}: unbekannte Karte" for k in gelehrt if k not in karten and k not in ERWARTET]
    liste += [f"{k}: Lehre doppelt" for k in set(gelehrt) if gelehrt.count(k) > 1]
    for lehre in lehren:
        liste += seitenbefunde(lehre["karte"], lehre, beispiele, texte)
    return liste


def benutzte_bretter(lehren: list[dict] | None = None) -> set[str]:
    """Die Kennungen der Brettbeispiele, die eine Lehre zeigt (für brettbeispiel.py)."""
    lehren = lade(LEHRE)["lehren"] if lehren is None else lehren
    return {s["brett"] for lehre in lehren for s in lehre["seiten"] if "brett" in s}


def alle_befunde() -> list[str]:
    texte = {
        "spiel": {s: lade(p) for s, p in SPIELTEXTE.items()},
        "app": {s: lade(p) for s, p in APPTEXTE.items()},
    }
    beispiele = {b["kennung"]: b for b in lade(BEISPIELE)["beispiele"]}
    karten = [k["kennung"] for k in lade(KARTEN)["karten"]]
    return befunde(lade(LEHRE)["lehren"], karten, beispiele, texte)


def hauptprogramm() -> int:
    liste = alle_befunde()
    for b in liste:
        print(b)
    print(f"{len(lade(LEHRE)['lehren'])} Lehren, {len(liste)} Befunde")
    return 1 if liste else 0


if __name__ == "__main__":
    sys.exit(hauptprogramm())
