"""PixelLab über die Schnittstelle: drehen, Figuren und Objekte holen (Schach-Abenteuer).

Zweck: Bisher hat der Autor PixelLab im Browser bedient und die Exporte nach ki-roh/ gelegt
(pixellabimport.py, pixellab_tiere.py lesen sie). Seit dem 11.12.2026 gibt es einen Zugang zur
Schnittstelle (Abo „Generierungen“, kein USD-Guthaben). Dieses Werkzeug ruft sie auf, damit
Drehungen und Exporte auch ohne Browser gehen. Gemini bleibt für Bilder ohne Drehung (Regel 7a:
erzeugt wird außerhalb, geprüft wird von Claude).

Ablauf:
    python -m pipeline.abenteuer.pixellabapi guthaben
    python -m pipeline.abenteuer.pixellabapi drehen BILD.png --richtung west --ziel ORDNER \
        [--weitere east=O.png,north=N.png,south=S.png] [--ansicht "high top-down"] [--beschreibung TEXT]
    python -m pipeline.abenteuer.pixellabapi figur ID ZIEL.zip      # Export einer Figur (wie im Browser)
    python -m pipeline.abenteuer.pixellabapi objekt ID ZIEL.zip     # Export eines Objekts

Drehen (POST /generate-8-rotations-v3): Das Bild zeigt in ``--richtung``; mit ``--weitere`` gibt man
schon gezeichnete Richtungen mit (höchstens 6), dann zeichnet PixelLab nur die fehlenden passend dazu
und gibt die eigenen unverändert zurück. Alle Bilder brauchen dieselbe Leinwand (höchstens 256 × 256).
Kosten laut Anleitung: aufgerundet Breite × Höhe × 8 / 65536 Generierungen (160 × 160: 4).
Ergebnis: ORDNER/<richtung>.png je Richtung (south, south-east, …).

Animationen aus einer anderen Grundhaltung (Tipp des Autors, 11.12.2026): Beginnt eine Animation
nicht im Idle der Figur (Fliegen, Sitzen, Liegen, Schwimmen), erst die Grundhaltung als neuen State
anlegen (POST /create-character-state, bei Objekten /objects/{id}/states) und die Animation dann von
diesem State aus erzeugen. Beispiel Vögel: State „fliegend“, dann der Flugzyklus. Sonst springt die
Animation aus dem Stand in die Haltung. Mehr in docs/spiel/24_Figuren_und_Portraets.md, Punkt 6.

Schlüssel: Der Netzproxy der Cloud-Umgebung setzt den Kopf Authorization selbst; das Werkzeug schickt
nur einen Platzhalter. Lokal liest es PIXELLAB_API_KEY. Der Schlüssel steht nie im Code oder Chat.
"""

from __future__ import annotations

import argparse
import base64
import json
import math
import os
import ssl
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

BASIS = "https://api.pixellab.ai/v2"
PLATZHALTER_SCHLUESSEL = "vom-proxy-gesetzt"
WARTEZEIT_SEKUNDEN = 120
ABFRAGE_ABSTAND = 5  # Sekunden zwischen zwei Abfragen eines Hintergrundauftrags
ABFRAGE_HOECHSTENS = 120  # also höchstens 10 Minuten warten
LEINWAND_MAX = 256
GENERIERUNG_FLAECHE = 65536  # Pixel × 8 je Generierung (Anleitung der Schnittstelle)
RICHTUNGEN = ["south", "south-east", "east", "north-east", "north", "north-west", "west", "south-west"]
ANSICHTEN = ["low top-down", "high top-down", "side"]


def _ssl_kontext() -> ssl.SSLContext:
    """Zertifikate der Umgebung (Proxy der Cloud-Umgebung) oder die des Systems."""
    datei = os.environ.get("SSL_CERT_FILE") or os.environ.get("REQUESTS_CA_BUNDLE")
    return ssl.create_default_context(cafile=datei) if datei else ssl.create_default_context()


def _oeffnen(methode: str, pfad: str, inhalt: dict | None) -> bytes:
    """Rohantwort einer Anfrage; Fehler der Schnittstelle kommen mit ihrem Text zurück."""
    daten = json.dumps(inhalt).encode() if inhalt is not None else None
    schluessel = os.environ.get("PIXELLAB_API_KEY", PLATZHALTER_SCHLUESSEL)
    kopf = {"Content-Type": "application/json", "Authorization": f"Bearer {schluessel}"}
    req = urllib.request.Request(f"{BASIS}{pfad}", data=daten, headers=kopf, method=methode)
    try:
        with urllib.request.urlopen(req, context=_ssl_kontext(), timeout=WARTEZEIT_SEKUNDEN) as a:
            return a.read()
    except urllib.error.HTTPError as fehler:
        raise RuntimeError(f"PixelLab {fehler.code}: {fehler.read().decode(errors='replace')}") from None


def anfrage(methode: str, pfad: str, inhalt: dict | None = None) -> dict:
    """Eine Anfrage mit JSON-Antwort. Beispiel: anfrage("GET", "/balance")."""
    return json.loads(_oeffnen(methode, pfad, inhalt))


def guthaben() -> dict:
    """Abo und Guthaben, etwa {"subscription": {"generations": 4172.4, "total": 12800, …}, …}."""
    return anfrage("GET", "/balance")


def generierungen() -> float:
    """Freie Generierungen im Abo (für den Verbrauch je Auftrag: vorher und nachher abfragen)."""
    return float(guthaben()["subscription"]["generations"])


def bild64(pfad: Path) -> dict:
    """PNG als Base64Image der Schnittstelle."""
    return {"type": "base64", "base64": base64.b64encode(pfad.read_bytes()).decode(), "format": "png"}


def kosten_drehen(breite: int, hoehe: int) -> int:
    """Generierungen für eine Drehung (Anleitung: aufgerundet B × H × 8 / 65536, mindestens 1)."""
    return max(1, math.ceil(breite * hoehe * 8 / GENERIERUNG_FLAECHE))


def warten(auftrag: str) -> dict:
    """Hintergrundauftrag abfragen, bis er fertig ist; Rückgabe: ``last_response``."""
    for _ in range(ABFRAGE_HOECHSTENS):
        stand = anfrage("GET", f"/background-jobs/{auftrag}")
        if stand.get("status") == "completed":
            return stand.get("last_response") or {}
        if stand.get("status") == "failed":
            raise RuntimeError(f"PixelLab-Auftrag {auftrag} fehlgeschlagen: {stand.get('last_response')}")
        time.sleep(ABFRAGE_ABSTAND)
    raise TimeoutError(
        f"PixelLab-Auftrag {auftrag} nach {ABFRAGE_HOECHSTENS * ABFRAGE_ABSTAND} s nicht fertig"
    )


def drehen(
    bild: Path, richtung: str, weitere: dict[str, Path], ansicht: str | None, beschreibung: str | None
) -> list[bytes]:
    """8 Richtungen zu einem Bild (und schon gezeichneten Richtungen); Rückgabe: PNG je Richtung in der
    Reihenfolge von RICHTUNGEN, beginnend bei ``richtung`` (wie die Schnittstelle sie liefert).

    Beispiel: Lok in West (160 × 160) mit east, north, south → PixelLab zeichnet die vier Diagonalen.
    Sonderfall: mit ``weitere`` verlangt die Schnittstelle ``ansicht``."""
    if richtung not in RICHTUNGEN or any(r not in RICHTUNGEN for r in weitere):
        raise ValueError(f"Richtungen nur aus {RICHTUNGEN}")
    if weitere and ansicht not in ANSICHTEN:
        raise ValueError(f"Mit weiteren Richtungen braucht es --ansicht aus {ANSICHTEN}")
    inhalt: dict = {"first_frame": bild64(bild), "first_frame_direction": richtung, "no_background": True}
    if weitere:
        inhalt["direction_images"] = {r: bild64(p) for r, p in weitere.items()}
        inhalt["view"] = ansicht
    if beschreibung:
        inhalt["description"] = beschreibung
    antwort = anfrage("POST", "/generate-8-rotations-v3", inhalt)
    ergebnis = warten(antwort["background_job_id"])
    return [base64.b64decode(b["base64"]) for b in ergebnis.get("images", [])]


def herunterladen(pfad: str, ziel: Path) -> None:
    """Datei der Schnittstelle (ZIP-Export) nach ``ziel``."""
    ziel.write_bytes(_oeffnen("GET", pfad, None))


def _weitere(angabe: str | None) -> dict[str, Path]:
    """„east=O.png,north=N.png“ → {"east": Path("O.png"), …}."""
    if not angabe:
        return {}
    return {r: Path(p) for r, p in (teil.split("=", 1) for teil in angabe.split(","))}


def befehl_drehen(args: argparse.Namespace) -> None:
    """Drehen mit Verbrauchsmeldung; legt ORDNER/<richtung>.png ab."""
    from PIL import Image

    breite, hoehe = Image.open(args.bild).size
    if max(breite, hoehe) > LEINWAND_MAX:
        raise ValueError(f"Leinwand {breite} × {hoehe} größer als {LEINWAND_MAX}")
    vorher = generierungen()
    print(f"Drehen {args.bild} ({breite} × {hoehe}), erwartet {kosten_drehen(breite, hoehe)} Generierungen")
    bilder = drehen(args.bild, args.richtung, _weitere(args.weitere), args.ansicht, args.beschreibung)
    args.ziel.mkdir(parents=True, exist_ok=True)
    start = RICHTUNGEN.index(args.richtung)
    for nr, png in enumerate(bilder):
        (args.ziel / f"{RICHTUNGEN[(start + nr) % len(RICHTUNGEN)]}.png").write_bytes(png)
    print(f"{len(bilder)} Bilder nach {args.ziel}; verbraucht {vorher - generierungen():.2f} Generierungen")


def main(argv: list[str] | None = None) -> None:
    """Befehle guthaben, drehen, figur, objekt (siehe Dateikopf)."""
    teiler = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    unter = teiler.add_subparsers(dest="befehl", required=True)
    unter.add_parser("guthaben")
    d = unter.add_parser("drehen")
    d.add_argument("bild", type=Path)
    d.add_argument("--richtung", default="south", choices=RICHTUNGEN)
    d.add_argument("--weitere")
    d.add_argument("--ansicht", choices=ANSICHTEN)
    d.add_argument("--beschreibung")
    d.add_argument("--ziel", type=Path, required=True)
    for name in ("figur", "objekt"):
        e = unter.add_parser(name)
        e.add_argument("id")
        e.add_argument("ziel", type=Path)
    args = teiler.parse_args(argv)
    if args.befehl == "guthaben":
        print(json.dumps(guthaben(), ensure_ascii=False, indent=2))
    elif args.befehl == "drehen":
        befehl_drehen(args)
    else:
        art = "characters" if args.befehl == "figur" else "objects"
        herunterladen(f"/{art}/{args.id}/zip", args.ziel)
        print(f"Export nach {args.ziel}")


if __name__ == "__main__":
    sys.exit(main())
