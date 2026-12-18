"""Schwimmer bleiben im Wasser (Befund des Autors, 25.11.2026 abends: drei Enten auf der Wiese im Park).

Prüft jede Szene: Jedes Feld der Laufwege eines Tiers mit ``verhalten: schwimmen`` liegt auf Wasser:
vom Startfeld zu ``bis``, von ``von`` nach ``bis`` und zurück, jeder Gang erst waagerecht, dann
senkrecht wie in der App (belebungsbewegung.ts, geheZu); ein L-förmiger Weg muss also in beiden
Richtungen im Wasser liegen (``~`` im
gezeichneten Raster, Brückenfelder zählen als Wasser). Die App setzt die Tiere einer Schar auf
diesen Weg (tiere.ts, scharplatz), also bleibt die ganze Schar im Wasser. Eine Art mit Gehbildern an
Land dürfte das Wasser verlassen; die App kennt das Wasser zur Laufzeit aber nicht, darum gilt die
Regel für alle Schwimmer.

Seit dem 29.11.2026 (Befund des Autors: „Enten schwimmen über Boote“, eine Reihe Enten zog über ein
Ruderboot) gilt auch: Kein Wegfeld liegt unter einem Möbel im Wasser (Boot, Steg, Boje, Fass). Das
Raster zeigt dort Wasser, das Möbel liegt aber als Bild darauf (Kollision aus, „dort läuft niemand“),
und die App zeichnet den Schwimmer darüber. Gezählt wird das Bildrechteck des Möbels in der gebauten
Karte (``inhalte/abenteuer/karten/``, Lage und Größe in Pixeln). Seerosen und Schilf
(Art ``pflanze``) sind durchschwimmbar.

Seit dem 9.12.2026 (Ente pickte im Wasser) auch umgekehrt: Ein Tier mit Landverhalten (grasen, sitzen,
schlafen, stehen, rennen, flitzen) hat kein Wegfeld im Wasser (``landtiere_im_wasser``).
Seit dem 10.12.2026 (Möwen saßen nach dem Verscheuchen auf dem Wasser) braucht jeder Schwimmer ein
Schwimmbild seiner Art (``schwimmer_ohne_schwimmbild``); die Landeregel der App (kein Landen auf Wasser
ohne Schwimmbild) liegt in oberwelt/tierweg.ts.
Aufruf: ``python -m pipeline.abenteuer.schwimmweg [--alle]`` (ohne ``--alle`` nur Befunde).
Ausgabe: je Befund Szene, Tier und erstes Feld an Land oder unter einem Möbel; Dauertest
„0 Befunde“ (pipeline/tests/test_abenteuer_schwimmweg.py).
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from pipeline.abenteuer.klippenbild import gezeichnetes_raster
from pipeline.abenteuer.moebelliste import lade_moebel

ABENTEUER = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"
SZENEN = ABENTEUER / "szenen"
WASSER = "~"
KACHEL = 16
# Möbelarten, durch die ein Schwimmer schwimmt (Seerosen, Schilf): flach im Wasser oder durchlässig.
DURCHSCHWIMMBAR = {"pflanze"}


def moebelfelder(szene: dict) -> dict[tuple[int, int], str]:
    """Felder unter dem Bild eines Möbels der gebauten Karte → Name des Möbels.

    Eingabe: die Szene (``datei`` nennt die Karte). Ohne gebaute Karte: leer.
    Beispiel: Ruderboot 80 × 32 bei (64, 512) → (4, 32) bis (8, 33) → „ld5Ruderboot“.
    """
    pfad = ABENTEUER / szene.get("datei", "")
    if not szene.get("datei") or not pfad.exists():
        return {}
    katalog = _katalog()
    karte = json.loads(pfad.read_text(encoding="utf-8"))
    felder: dict[tuple[int, int], str] = {}
    for ebene in karte.get("layers", []):
        for o in ebene.get("objects", []):
            angabe = katalog.get(o.get("name", "")) if o.get("type") == "moebel" else None
            if not angabe or angabe.get("art") in DURCHSCHWIMMBAR:
                continue
            x0, y0 = int(o["x"]) // KACHEL, int(o["y"]) // KACHEL
            x1 = -(-(int(o["x"]) + int(o.get("width", KACHEL))) // KACHEL)
            y1 = -(-(int(o["y"]) + int(o.get("height", KACHEL))) // KACHEL)
            for y in range(y0, y1):
                for x in range(x0, x1):
                    felder.setdefault((x, y), o["name"])
    return felder


_KATALOG: dict[str, dict] = {}


def _katalog() -> dict[str, dict]:
    """Der Möbelkatalog, einmal gelesen."""
    if not _KATALOG:
        _KATALOG.update(lade_moebel())
    return _KATALOG


def _feld(text: str) -> tuple[int, int]:
    x, y = text.split(",")
    return int(x), int(y)


def laufweg(von: tuple[int, int], bis: tuple[int, int]) -> list[tuple[int, int]]:
    """Die Felder des Wegs, erst waagerecht, dann senkrecht (wie tiere.ts, laufwegfelder)."""
    felder = []
    x, y = von
    while x != bis[0]:
        felder.append((x, y))
        x += 1 if bis[0] > x else -1
    while y != bis[1]:
        felder.append((x, y))
        y += 1 if bis[1] > y else -1
    return [*felder, bis]


def befunde(szene: dict, moebel: dict[tuple[int, int], str] | None = None) -> list[str]:
    """Schwimmer mit einem Wegfeld an Land oder unter einem Möbel im Wasser.

    Eingaben: die Szene; ``moebel`` (Feld → Name) statt der gebauten Karte, für Tests.
    Beispiel: „enten: (30, 27) an Land (2 Felder)“, „enten: (54, 28) unter cc5BootUfer (3 Felder)“.
    """
    zeilen = gezeichnetes_raster(szene)
    unter = moebelfelder(szene) if moebel is None else moebel

    def wasser(x: int, y: int) -> bool:
        return 0 <= y < len(zeilen) and 0 <= x < len(zeilen[y]) and zeilen[y][x] == WASSER

    gefunden = []
    for b in szene.get("belebung", []):
        e = b.get("eigenschaften", {})
        if b.get("typ") != "tier" or e.get("verhalten") != "schwimmen":
            continue
        feld = tuple(b.get("feld", (0, 0)))
        # Ohne Laufweg bleibt der Schwimmer auf seinem Feld (wie belebung.ts in der App).
        von = _feld(e["von"]) if e.get("von") else (feld[0], feld[1])
        bis = _feld(e["bis"]) if e.get("bis") else von
        gaenge = [laufweg((feld[0], feld[1]), bis), laufweg(von, bis), laufweg(bis, von)]
        felder = {f for gang in gaenge for f in gang}
        an_land = sorted(f for f in felder if not wasser(*f))
        if an_land:
            gefunden.append(f"{b.get('name')}: {an_land[0]} an Land ({len(an_land)} Felder)")
        im_weg = sorted(f for f in felder if f in unter)
        if im_weg:
            gefunden.append(f"{b.get('name')}: {im_weg[0]} unter {unter[im_weg[0]]} ({len(im_weg)} Felder)")
    return gefunden


# Verhalten, die ein Tier an Land zeigt; ihre Bilder (grasen, picken, liegen) gehören nicht ins Wasser
LANDVERHALTEN = ("grasen", "sitzen", "schlafen", "stehen", "rennen", "flitzen")


def landtiere_im_wasser(szene: dict) -> list[str]:
    """Tierzustand passt zum Untergrund (Befund des Autors 9.12.2026: Ente pickte im Wasser): ein Tier mit
    Landverhalten hat kein Feld seines Weges im Wasser. Beispiel: „enten: grasen auf Wasser (25, 27)“."""
    zeilen = gezeichnetes_raster(szene)
    gefunden = []
    for b in szene.get("belebung", []):
        e = b.get("eigenschaften", {})
        if b.get("typ") != "tier" or e.get("verhalten") not in LANDVERHALTEN:
            continue
        feld = tuple(b.get("feld", (0, 0)))
        von = _feld(e["von"]) if e.get("von") else (feld[0], feld[1])
        bis = _feld(e["bis"]) if e.get("bis") else von
        felder = {f for gang in (laufweg(feld, bis), laufweg(von, bis), laufweg(bis, von)) for f in gang}
        nass = sorted(
            f
            for f in felder
            if 0 <= f[1] < len(zeilen) and 0 <= f[0] < len(zeilen[f[1]]) and zeilen[f[1]][f[0]] == WASSER
        )
        if nass:
            gefunden.append(f"{b.get('name')}: {e['verhalten']} auf Wasser {nass[0]} ({len(nass)} Felder)")
    return gefunden


TIERARTEN = Path(__file__).resolve().parents[2] / "app" / "src" / "abenteuer" / "oberwelt" / "tierarten.json"


def schwimmer_ohne_schwimmbild(szene: dict) -> list[str]:
    """Befund des Autors 10.12.2026, Nr. 35 (Möwen auf dem Wasser in Sitzhaltung): Wer auf dem Wasser ist,
    braucht ein Schwimmbild (``schwimmen`` in tierarten.json: Bogenreihen Schwimmen still und in Bewegung),
    sonst zeigt die App Gehen oder Sitzen auf dem Wasser. Tiere ohne Bild (Art unbekannt) zählen nicht.
    Beispiel: „gans1: gans schwimmt ohne Schwimmbild“."""
    from pipeline.abenteuer.belebungsvorschau import tierart

    arten = json.loads(TIERARTEN.read_text(encoding="utf-8"))["arten"]
    gefunden = []
    for b in szene.get("belebung", []):
        if b.get("typ") != "tier" or b.get("eigenschaften", {}).get("verhalten") != "schwimmen":
            continue
        art = tierart(b.get("name", ""))
        if art and "schwimmen" not in arten.get(art, {}):
            gefunden.append(f"{b.get('name')}: {art} schwimmt ohne Schwimmbild")
    return gefunden


# Flieger, die nie rasten, sondern schweben (Insekten, Drohne): ihr Weg darf über dem Wasser enden.
SCHWEBER = frozenset({"libelle", "schmetterling", "drohne", "fledermaus"})
RASTVERHALTEN = ("fliegen", "ausweichen")
# Scharen wie in der App (tiere.ts, SCHARWOERTER und SCHARVERSATZ): Ein Objekt mit einem dieser Wörter
# im Namen zeigt bis zu fünf Tiere auf dem Feld und vier Nachbarfeldern. Befund B22 des Autors
# (18.12.2026): Pelikane standen auf dem Wasser und auf dem Dach eines Pfahlhauses.
SCHARWOERTER = (
    "tauben", "moewen", "kraehen", "raben", "enten", "gaense", "huehner", "ziegen", "schafe", "kuehe",
    "rinder", "pelikane", "herde", "schar", "spatzen", "amseln", "lerchen", "seeschwalben",
    "wildpferde", "praeriehunde", "murmeltiere",
)  # fmt: skip
SCHARVERSATZ = ((0, 0), (1, 0), (0, 1), (-1, 0), (1, 1))
# Watvögel stehen im flachen Wasser, so sehen sie auch im Standbild richtig aus.
WATVOEGEL = frozenset({"reiher", "storch", "flamingo"})


def rastfelder(b: dict) -> list[tuple[int, int]]:
    """Felder, auf denen die Tiere eines Objekts rasten: ``feld`` (bei einer Schar mit den vier
    Nachbarfeldern der App), dazu ``von`` und ``bis``. Beispiel: „pelikane“ bei (40, 24) → (40, 24),
    (41, 24), (40, 25), (39, 24), (41, 25)."""
    e = b.get("eigenschaften", {})
    fx, fy = b.get("feld", (0, 0))
    schar = any(w in b.get("name", "").lower() for w in SCHARWOERTER)
    punkte = [(fx + dx, fy + dy) for dx, dy in (SCHARVERSATZ if schar else SCHARVERSATZ[:1])]
    return punkte + [_feld(e[k]) for k in ("von", "bis") if e.get(k)]


def rast_auf_wasser(szene: dict) -> list[str]:
    """Befund des Autors 10.12.2026, Nr. 35: Fliegende und scheue Vögel rasten an ``feld``, ``von`` und
    ``bis`` (belebungsbewegung.ts: Pause am Wegziel, Standbild). Liegt ein Rastpunkt auf Wasser und hat
    die Art kein Schwimmbild, stand die Möwe auf dem Wasser. Die App kennt das Wasser zur Laufzeit nicht,
    darum gilt die Regel für die Daten, auch für die Nachbarfelder einer Schar und für Arten mit
    Schwimmbild. Beispiel: „moewen: Rast auf Wasser (57, 8)“."""
    from pipeline.abenteuer.belebungsvorschau import tierart

    zeilen, gefunden = None, []
    for b in szene.get("belebung", []):
        e = b.get("eigenschaften", {})
        art = tierart(b.get("name", ""))
        if b.get("typ") != "tier" or e.get("verhalten") not in RASTVERHALTEN or not art:
            continue
        # Seit B22 (18.12.2026) auch Arten mit Schwimmbild: Wer rastet (fliegen, ausweichen), steht im
        # Standbild; schwimmend zeichnet die App nur ``verhalten: schwimmen``.
        if art in SCHWEBER or art in WATVOEGEL:
            continue
        zeilen = zeilen or gezeichnetes_raster(szene)
        for x, y in rastfelder(b):
            if 0 <= y < len(zeilen) and 0 <= x < len(zeilen[y]) and zeilen[y][x] == WASSER:
                gefunden.append(f"{b.get('name')}: Rast auf Wasser {(x, y)}")
    return gefunden


def alle_befunde() -> dict[str, list[str]]:
    """Befunde je Szenendatei (nur Szenen mit Befund)."""
    ergebnis = {}
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        gefunden = befunde(szene) + landtiere_im_wasser(szene) + schwimmer_ohne_schwimmbild(szene)
        gefunden += rast_auf_wasser(szene)
        if gefunden:
            ergebnis[pfad.name] = gefunden
    return ergebnis


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--alle", action="store_true", help="auch Szenen ohne Befund nennen")
    args = parser.parse_args()
    ergebnis = alle_befunde()
    for datei, gefunden in ergebnis.items():
        for zeile in gefunden:
            print(f"{datei}: {zeile}")
    if args.alle:
        print(f"{len(list(SZENEN.glob('*.json')))} Szenen geprüft")
    print(f"{sum(len(g) for g in ergebnis.values())} Befunde")


if __name__ == "__main__":
    main()
