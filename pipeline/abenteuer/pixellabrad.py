"""Befehl: Fahrradbilder von Held, Heldin, Juno und den Radfahrern der Karten aus PixelLab übernehmen.

Warum: Wer das Fahrrad hat (Quest riverton.schuppen), fährt draußen schneller; ein Rad war bisher
nicht zu sehen (Aufgabe des Autors, 9.12.2026: PixelLab-Mappe Fahrrad, Leinwand 48 × 48). Der Autor
hat Held, Heldin und Juno je drei neue Zustände gegeben, alle auf 48 × 48 (Figur im selben Maßstab
wie auf 32 × 32, nur die Leinwand ist größer):
- „sitting on a small …“: Fahren, Standbilder und eine Tretanimation in acht Richtungen (11 Bilder),
- „standing still on th…“: auf dem Rad stehen, nur Standbilder in acht Richtungen,
- „pushing a small …“: Aufsteigen, Standbilder in acht Richtungen und eine Animation in vier
  (Süd, Nord, Ost, West, je 9 Bilder).
Seit dem 28.12.2026 haben auch die beiden Radfahrer der Karten (statist.radler, statist.radlerin) ihr
Rad im Bild; „pushing …“ ist bei ihnen das Schieben (Dauerschleife) und zugleich das Aufsteigen.
Nach Osten verdeckte das Rad dort die Beine (es sah nach Fahren aus): SCHIEBEN_GESPIEGELT nimmt für
Osten das Spiegelbild von Westen.
Die Exporte liegen im privaten Repository unter ``ki-roh/<figur>_rad_09-12.zip`` (Tabelle
RADEXPORTE). Dieses Werkzeug legt sie wie die übrigen Zustände ab (zustaende/sitzstuhl usw.,
figurenzustaende.mjs, docs/spiel/24_Figuren_und_Portraets.md, Punkt 6):
``figuren-neu/<figur>/zustaende/<radfahren|radstehen|radaufsteigen>/rotations/<richtung>.png`` und
``…/animations/<richtung>/frame_NNN.png`` (der lange Animationsname von PixelLab fällt weg, je
Zustand gibt es eine Animation), dazu ein kleines metadata.json mit Leinwand und Herkunft.

Fußlinie: Die Bilder bleiben, wie PixelLab sie liefert. Der Paketbau (app/skripte/figurrad.mjs)
setzt sie in den Radbogen und stellt dabei je Richtung und Zustand die Unterkante (Reifen) auf die
Fußlinie der Gehbilder; so gilt eine Regel für alle Lieferungen, wie bei den Gehbögen.
Erkannt werden die Zustände an ihrem Namen in metadata.json (RADZUSTAENDE), nicht am Ordner, den
PixelLab auf 20 Zeichen abschneidet.

Ablauf (im Hauptordner, PRIVAT ist das private Repository):
    python -m pipeline.abenteuer.pixellabrad PRIVAT
Der volle Import (pixellabimport.py) ruft dasselbe nach dem Neubau eines Figurenordners auf.
"""

import argparse
import json
import re
import shutil
import zipfile
from pathlib import Path

ZIEL = Path("spiel") / "figuren-neu"

# Figur → Export mit den Radzuständen (Lieferung des Autors, 9.12.2026).
RADEXPORTE: dict[str, str] = {
    "held-0": "ki-roh/held_rad_09-12.zip",
    "heldin-0": "ki-roh/heldin_rad_09-12.zip",
    "juno": "ki-roh/juno_rad_09-12.zip",
    "statist.radler": "ki-roh/radler_28-12/radler.zip",
    "statist.radlerin": "ki-roh/radler_28-12/radlerin.zip",
}
# Figuren, deren Schieben nach Osten das Spiegelbild von Westen ist.
SCHIEBEN_GESPIEGELT = frozenset({"statist.radler", "statist.radlerin"})
# Anfang des Zustandsnamens in PixelLab → Ordner unter zustaende/.
RADZUSTAENDE: tuple[tuple[str, str], ...] = (
    ("sitting on a small", "radfahren"),
    ("standing still on", "radstehen"),
    ("pushing a small", "radaufsteigen"),
    ("pushing bicycle", "radaufsteigen"),
)
# Rahmen des Radbogens und die Zeile, auf der dort die Reifen stehen (figurrad.mjs RAD_FUSSZEILE).
LEINWAND = 48
REIFEN = 46
RUMPF = (0.5, 0.75)  # Anteil der Bildhöhe, in dem eine Zeile entfallen darf (unter dem Kopf)
RICHTUNGEN = ("south", "north", "east", "west", "north-east", "north-west", "south-west", "south-east")
BILD = re.compile(r"frame_\d+\.png$")


def radordner(name: str) -> str | None:
    """Ordner unter zustaende/ für einen Zustandsnamen aus PixelLab, oder None.

    Beispiel: „sitting on a small r“ → „radfahren“; „Idle“ → None.
    """
    klein = name.lower().replace("_", " ")
    return next((ordner for anfang, ordner in RADZUSTAENDE if klein.startswith(anfang)), None)


def radzustaende(archiv: zipfile.ZipFile) -> dict[str, dict]:
    """Die Radzustände im Export: Ordner unter zustaende/ → Eintrag aus metadata.json."""
    if "metadata.json" not in archiv.NameToInfo:
        return {}
    daten = json.loads(archiv.read("metadata.json"))
    gefunden: dict[str, dict] = {}
    for zustand in daten.get("states", []):
        name = str(zustand.get("character", {}).get("name") or zustand.get("folder", ""))
        ordner = radordner(name)
        if ordner and ordner not in gefunden:
            gefunden[ordner] = zustand
    return gefunden


def _kopiere(archiv: zipfile.ZipFile, quelle: str, ziel: Path) -> bool:
    """Kopiert eine Datei aus dem Zip, falls vorhanden."""
    if quelle not in archiv.NameToInfo:
        return False
    ziel.parent.mkdir(parents=True, exist_ok=True)
    ziel.write_bytes(archiv.read(quelle))
    return True


def _animationsbilder(zustand: dict) -> dict[str, list[str]]:
    """Richtung → Bildpfade im Zip der (ersten) Animation des Zustands."""
    animationen = zustand.get("frames", {}).get("animations", {})
    erste = next(iter(animationen.values()), {})
    return {r: sorted(p for p in pfade if BILD.search(p)) for r, pfade in erste.items()}


def uebernimm_zustand(archiv: zipfile.ZipFile, zustand: dict, ziel: Path) -> dict[str, int]:
    """Standbilder und Animation eines Radzustands nach ``ziel`` (vorher geleert).

    Ausgabe: Zahl der Standbilder, Richtungen mit Animation und Bilder je Animationsrichtung
    (höchste Zahl). Beispiel Aufsteigen des Helden: {"rotations": 8, "richtungen": 4, "bilder": 9}.
    """
    if ziel.exists():
        shutil.rmtree(ziel)
    ordner = str(zustand.get("folder", ""))
    standbilder = sum(
        _kopiere(archiv, f"{ordner}/rotations/{r}.png", ziel / "rotations" / f"{r}.png") for r in RICHTUNGEN
    )
    bilder = 0
    animation = _animationsbilder(zustand)
    for richtung, pfade in animation.items():
        for i, pfad in enumerate(pfade):
            _kopiere(archiv, pfad, ziel / "animations" / richtung / f"frame_{i:03d}.png")
        bilder = max(bilder, len(pfade))
    figur = zustand.get("character", {})
    meta = {
        "states": [{"name": figur.get("name", ordner), "character": {"size": figur.get("size", {})}}],
        "quelle": {"ordner": ordner},
    }
    (ziel / "metadata.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", "utf-8")
    return {"rotations": standbilder, "richtungen": len(animation), "bilder": bilder}


def uebernimm(archiv: zipfile.ZipFile, figur: Path) -> dict[str, dict[str, int]]:
    """Alle Radzustände eines Exports in den Figurenordner ``figur``; Ausgabe je Zustand die Zahlen."""
    return {
        ordner: uebernimm_zustand(archiv, zustand, figur / "zustaende" / ordner)
        for ordner, zustand in radzustaende(archiv).items()
    }


def spiegele_osten(zustand: Path) -> int:
    """Ersetzt in einem Zustandsordner die Bilder nach Osten durch das Spiegelbild von Westen.

    Ausgabe: Zahl der gespiegelten Bilder. Beispiel: Schieben des Radlers, 1 Standbild + 9 Bilder → 10.
    """
    from PIL import Image, ImageOps  # nur hier: Tests ohne Bilder brauchen Pillow nicht

    paare = [(zustand / "rotations" / "west.png", zustand / "rotations" / "east.png")]
    paare += [
        (p, zustand / "animations" / "east" / p.name) for p in (zustand / "animations" / "west").glob("*.png")
    ]
    for quelle, ziel in paare:
        with Image.open(quelle) as bild:
            ImageOps.mirror(bild.convert("RGBA")).save(ziel)
    return len(paare)


def _ohne_zeile(bild):
    """Das Bild ohne die Zeile im Rumpf, die ihrer Nachbarzeile am ähnlichsten ist (fällt nicht auf)."""
    from PIL import Image, ImageChops, ImageStat

    def abstand(y: int) -> float:
        oben, unten = (bild.crop((0, z, bild.width, z + 1)) for z in (y, y + 1))
        return sum(ImageStat.Stat(ImageChops.difference(oben, unten)).sum)

    y = min(range(int(bild.height * RUMPF[0]), int(bild.height * RUMPF[1])), key=abstand)
    aus = Image.new("RGBA", (bild.width, bild.height - 1))
    aus.paste(bild.crop((0, 0, bild.width, y)), (0, 0))
    aus.paste(bild.crop((0, y + 1, bild.width, bild.height)), (0, y))
    return aus


def auf_leinwand(ordner: Path) -> int:
    """Bringt eine Bildfolge mit größerer Leinwand auf LEINWAND, die Reifen auf die Zeile REIFEN.

    Warum: PixelLab liefert manche Animation auf 68 × 68; der Radbogen (figurrad.mjs) nimmt die unteren
    48 Zeilen und schnitt dem Radfahrer den Helm ab (28.12.2026). Alle Bilder der Folge rücken gleich,
    damit das Auf und Ab bleibt; ist eines höher als der Platz, verliert es unauffällige Rumpfzeilen.
    Ausgabe: Zahl der geänderten Bilder. Beispiel: Fahren nach Süden, 9 Bilder 68 × 68 → 9.
    """
    from PIL import Image

    pfade = sorted(ordner.glob("*.png"))
    bilder = [Image.open(p).convert("RGBA") for p in pfade]
    if not bilder or bilder[0].height <= LEINWAND:
        return 0
    rahmen = [b.getchannel("A").getbbox() for b in bilder]
    boden = max(r[3] for r in rahmen)
    links = (bilder[0].width - LEINWAND) // 2
    for pfad, bild, (_, oben, _, unten) in zip(pfade, bilder, rahmen, strict=True):
        figur = bild.crop((links, oben, links + LEINWAND, unten))
        platz = REIFEN + 1 - (boden - unten)
        while figur.height > platz:
            figur = _ohne_zeile(figur)
        aus = Image.new("RGBA", (LEINWAND, LEINWAND))
        aus.paste(figur, (0, platz - figur.height))
        aus.save(pfad)
    return len(bilder)


def uebernimm_figur(privat: Path, figur: str) -> dict[str, dict[str, int]] | None:
    """Übernimmt die Radzustände einer Figur aus RADEXPORTE; None ohne Eintrag, Export oder Ordner."""
    quelle = RADEXPORTE.get(figur)
    ziel = privat / ZIEL / figur
    if quelle is None or not (privat / quelle).exists() or not ziel.exists():
        return None
    with zipfile.ZipFile(privat / quelle) as archiv:
        zahlen = uebernimm(archiv, ziel)
    if figur in SCHIEBEN_GESPIEGELT:
        for ordner in ziel.glob("zustaende/rad*/animations/*"):
            auf_leinwand(ordner)
        spiegele_osten(ziel / "zustaende" / "radaufsteigen")
    return zahlen


def main() -> None:
    """Übernimmt die Radzustände aller Figuren aus RADEXPORTE und nennt die Zahlen."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("privat", type=Path, help="privates Repository (schach-abenteuer-inhalte)")
    parser.add_argument("--nur", nargs="*", default=list(RADEXPORTE), help="nur diese Figuren")
    args = parser.parse_args()
    for figur in args.nur:
        print(figur, uebernimm_figur(args.privat, figur) or "kein Export")


if __name__ == "__main__":
    main()
