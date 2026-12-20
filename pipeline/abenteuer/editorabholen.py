"""Einsendungen des Karteneditors aus dem Dashboard abholen, einarbeiten und berichten.

Warum: Seit dem 20.12.2026 läuft der Karteneditor im Dashboard (schach-von-grund-auf.com/admin/
karten/). „An den Chat schicken“ legt die Änderungen dort ab (app/worker/editor.ts), statt dass
der Autor eine Datei herunterlädt und im privaten Repository nach editor/rueck/ hochlädt. Dieses
Werkzeug macht den Rest: Es holt jede Einsendung mit Stand „neu“, legt sie als
``PRIVAT/editor/rueck/dashboard-<id>.json`` ab (wie bisher die hochgeladenen Dateien), schickt sie
durch den Rücklauf (editorrueck.py, mit Vorschauen und Kartenbau) und legt Bericht, Vorschaubilder
und Stand zurück: „eingearbeitet“ oder „konflikt“ (Rücklauf meldet Konflikte mit Ausgang 1).
Danach sind die Szenen geändert wie nach jedem Rücklauf; prüfen, committen und pushen macht der
Chat wie gewohnt (Kollisionsänderungen nur mit Urteil des Verifizierers).

Zugang (Entscheidung des Hauptchats 20.12.2026): Service Token des Autors für Cloudflare Access.
``CF-Access-Client-Id`` kommt aus der Umgebungsvariablen ``CF_ACCESS_CLIENT_ID`` (kein Geheimnis).
``CF-Access-Client-Secret`` setzt der Netzwerk-Proxy der Sitzung als Netzwerk-Secret für
schach-von-grund-auf.com ein; das Werkzeug schickt dafür nur einen Platzhalter. Die Variable
``CF_ACCESS_CLIENT_SECRET`` liest es nicht. Fehlt etwas, leitet Access auf die Anmeldung um, und der
Abruf scheitert mit einer klaren Meldung.

Aufruf: ``python -m pipeline.abenteuer.editorabholen --privat PRIVAT [--nur 4] [--trocken]
[--ohne-bau] [--adresse URL]``. ``--trocken`` holt nur und legt die Datei ab, ohne Rücklauf und
ohne Bericht. Pins (Stufe 3) stehen als Liste im Bericht; antworten mit ``--pin ID --antwort TEXT
[--stand beantwortet|erledigt|offen]`` (ohne --privat).
"""

import argparse
import base64
import json
import os
import re
import sys
import urllib.request
from collections.abc import Callable
from pathlib import Path

from pipeline.abenteuer import editorrueck

ADRESSE = "https://schach-von-grund-auf.com"
PFAD = "/api/admin/editor"
# Stände eines Pins (worker/editorpins.ts, PINSTAND).
PINSTAND = ("offen", "beantwortet", "erledigt")
# Platzhalter für CF-Access-Client-Secret: der Proxy setzt das Netzwerk-Secret ein.
SECRET_PLATZHALTER = "vom-proxy-ersetzt"
# Vorschaubilder je Bericht und Größe, wie der Worker sie annimmt (worker/editor.ts).
BILDER_JE_BERICHT = 60
BILD_BYTES = 1_000_000
FRIST_S = 60
# Bericht höchstens so lang (Zeichen), wie der Worker annimmt.
BERICHT_ZEICHEN = 200_000

# Abruf: (Methode, Pfad, Körper oder None) → Antwort als Objekt. Austauschbar für Tests.
Abruf = Callable[[str, str, dict | None], dict]


def http_abruf(adresse: str) -> Abruf:
    """Abruf über HTTPS mit Client-ID aus der Umgebung und Platzhalter für das Secret (siehe oben).

    Sonderfall: ohne ID oder ohne Netzwerk-Secret antwortet Access mit einer Anmeldeseite oder
    401/403, und der Abruf scheitert mit einer klaren Meldung.
    """
    kopf = {
        "Content-Type": "application/json",
        "User-Agent": "svga-editorabholen",
        # Den Wert ersetzt der Proxy durch das Netzwerk-Secret; im Code steht nie ein Schlüssel.
        "CF-Access-Client-Secret": SECRET_PLATZHALTER,
    }
    if os.environ.get("CF_ACCESS_CLIENT_ID"):
        kopf["CF-Access-Client-Id"] = os.environ["CF_ACCESS_CLIENT_ID"]

    def abruf(methode: str, pfad: str, koerper: dict | None) -> dict:
        daten = None if koerper is None else json.dumps(koerper).encode("utf-8")
        anfrage = urllib.request.Request(adresse + pfad, data=daten, method=methode, headers=kopf)
        with urllib.request.urlopen(anfrage, timeout=FRIST_S) as antwort:
            text = antwort.read().decode("utf-8")
        try:
            return json.loads(text)
        except json.JSONDecodeError as fehler:
            meldung = f"{pfad}: keine JSON-Antwort (Access-Anmeldung? Schlüssel im Proxy prüfen)"
            raise RuntimeError(meldung) from fehler

    return abruf


def bilder_des_berichts(ordner: Path) -> list[dict]:
    """Die Vorschauen (PNG) eines Rücklaufs als Bilder für den Bericht, zu große übersprungen.

    Beispiel: buch/arbeit/editor/dashboard-4/maple-falls-diner.png → {"name": "maple-falls-diner.png",
    "art": "image/png", "daten": "iVBOR…"}.
    """
    bilder = []
    for pfad in sorted(ordner.glob("*.png"))[:BILDER_JE_BERICHT]:
        inhalt = pfad.read_bytes()
        if len(inhalt) > BILD_BYTES:
            print(f"  Vorschau {pfad.name} zu groß ({len(inhalt) // 1000} kB), nicht hochgeladen")
            continue
        bilder.append(
            {"name": pfad.name, "art": "image/png", "daten": base64.b64encode(inhalt).decode("ascii")}
        )
    return bilder


def pinliste(aenderungen: dict) -> str:
    """Die Pins einer Einsendung als Abschnitt für den Bericht (leer ohne Pins).

    Beispiel: ein Pin auf dem Diner → „## Aufträge (Pins)“ mit „- p1 maple-falls-diner (40, 72):
    Tisch zu hoch? [Foto]“. Antworten gibt der Chat mit ``--pin p1 --antwort … --stand …``.
    """
    pins = aenderungen.get("pins") or []
    if not pins:
        return ""
    zeilen = ["", "## Aufträge (Pins)", ""]
    for p in pins:
        karte = str(p.get("datei", "")).removesuffix(".json")
        foto = " [Foto]" if p.get("foto") else ""
        zeilen.append(f"- {p['id']} {karte} ({p.get('x')}, {p.get('y')}): {p.get('text', '')}{foto}")
    return "\n".join(zeilen) + "\n"


def arbeite_ein(datei: Path, privat: Path, ohne_bau: bool) -> tuple[str, str, Path]:
    """Rücklauf für eine abgelegte Einsendung. Ausgabe: (Stand, Bericht als Markdown, Berichtsordner)."""
    argumente = [str(datei), "--privat", str(privat)] + (["--ohne-bau"] if ohne_bau else [])
    ausgang = editorrueck.main(argumente)
    ordner = editorrueck.BERICHTSORDNER / datei.stem
    bericht = (ordner / "bericht.md").read_text(encoding="utf-8")[:BERICHT_ZEICHEN]
    return ("konflikt" if ausgang else "eingearbeitet"), bericht, ordner


def hole_ab(abruf: Abruf, privat: Path, nur: int | None, trocken: bool, ohne_bau: bool) -> list[int]:
    """Holt die neuen Einsendungen (oder nur eine), arbeitet sie ein und berichtet.

    Ausgabe: die Nummern der bearbeiteten Einsendungen.
    """
    if nur is not None:
        nummern = [nur]
    else:
        nummern = [e["id"] for e in abruf("GET", f"{PFAD}?stand=neu", None)["einsendungen"]]
    rueck = privat / "editor" / "rueck"
    rueck.mkdir(parents=True, exist_ok=True)
    for nummer in sorted(nummern):
        eine = abruf("GET", f"{PFAD}/{nummer}", None)
        datei = rueck / f"dashboard-{nummer}.json"
        datei.write_text(json.dumps(eine["aenderungen"], ensure_ascii=False, indent=2), encoding="utf-8")
        notiz = eine["einsendung"].get("notiz") or ""
        print(f"Einsendung {nummer}: {datei}" + (f" (Notiz: {notiz})" if notiz else ""))
        if trocken:
            continue
        stand, bericht, ordner = arbeite_ein(datei, privat, ohne_bau)
        if notiz:
            bericht = f"Notiz des Autors: {notiz}\n\n{bericht}"
        bericht += pinliste(eine["aenderungen"])
        abruf(
            "POST",
            f"{PFAD}/{nummer}/bericht",
            {"stand": stand, "bericht": bericht, "bilder": bilder_des_berichts(ordner)},
        )
        print(f"  Stand {stand}, Bericht hochgeladen")
    return sorted(nummern)


def beantworte_pin(abruf: Abruf, pin: str, stand: str, antwort: str | None) -> None:
    """Setzt Stand und Antwort eines Pins (Worker: POST editor/pin/<id>).

    Beispiel: ``beantworte_pin(abruf, "p1", "erledigt", "Zaun ergänzt in 0.4.8")``.
    """
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,64}", pin):
        raise ValueError(f"Ungültige Pin-Kennung {pin!r}")
    abruf("POST", f"{PFAD}/pin/{pin}", {"stand": stand, "antwort": antwort})


def main(argumente: list[str] | None = None) -> int:
    """Befehlszeile; Aufruf und Zweck im Dateikopf."""
    teiler = argparse.ArgumentParser(description="Einsendungen des Karteneditors abholen")
    teiler.add_argument("--privat", type=Path, help="Klon des privaten Repositorys (zum Abholen)")
    teiler.add_argument("--nur", type=int, help="nur diese Einsendung (auch wenn nicht mehr neu)")
    teiler.add_argument("--trocken", action="store_true", help="nur ablegen, kein Rücklauf")
    teiler.add_argument("--ohne-bau", action="store_true", help="Rücklauf ohne Kartenbau")
    teiler.add_argument("--adresse", default=ADRESSE)
    teiler.add_argument("--pin", help="Antwort an diesen Pin statt Abholen (mit --antwort, --stand)")
    teiler.add_argument("--antwort", help="Antwort des Chats am Pin")
    teiler.add_argument("--stand", choices=PINSTAND, default="beantwortet", help="Stand des Pins")
    a = teiler.parse_args(argumente)
    if a.pin:
        beantworte_pin(http_abruf(a.adresse), a.pin, a.stand, a.antwort)
        print(f"Pin {a.pin}: {a.stand}")
        return 0
    if a.privat is None:
        teiler.error("--privat fehlt (zum Abholen nötig)")
    nummern = hole_ab(http_abruf(a.adresse), a.privat, a.nur, a.trocken, a.ohne_bau)
    print(f"{len(nummern)} Einsendung(en) bearbeitet" if nummern else "Keine neuen Einsendungen.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
