"""Kartenbild passt zur Karte: alle Hintergründe neu zeichnen und mit dem privaten Paket vergleichen.

Warum (Haupt-Chat, 22.12.2026): Die Hintergründe liegen als fertige Bilder im privaten Repository. Ändert
sich eine Szene oder der Zeichner und niemand zeichnet neu, zeigt das Spiel den alten Boden, und keine
Prüfung merkt es. So lagen vier Bilder veraltet im Paket: drei der Brücke Riverton–Ironwood (Szene am
18.12. geändert, Bilder vom 12.12.) und das Winterbild des Geysirbeckens (Stegkante).

Wie: Ein Wegwerfordner spiegelt das Paket mit Verweisen, nur ``grafik/karten`` ist leer. Dort hinein
zeichnet ``kartenbild`` alle Szenen samt Jahreszeiten, danach vergleicht das Werkzeug Pixel für Pixel.
Am Paket selbst ändert es nichts; ein Bild zu erneuern bleibt eine Entscheidung (``kartenbild``).

Aufruf (vor jeder Version; ``SVGA_PRIVAT`` oder ``--privat``):
``python -m pipeline.abenteuer.kartenbildstand [--nur TEIL …] [--prozesse 6] [--behalte ORDNER]``
Ausgabe je abweichender Karte: Pixelzahl, Anteil und Rahmen; Rückgabe 1 bei Befunden. Kein Dauertest,
weil der volle Lauf etliche Rechenminuten braucht; getestet sind Spiegelordner und Vergleich.
Abhängigkeiten: Pillow, kartenbild.py.
"""

import argparse
import os
import subprocess
import sys
import tempfile
import time
from collections.abc import Iterable
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageChops

SZENEN = Path("inhalte/abenteuer/szenen")
KARTEN = Path("spiel/grafik/karten")
# So viele Szenen zeichnet ein Aufruf: genug, damit das Laden der Kacheln sich lohnt.
SZENEN_JE_AUFRUF = 6
PROZESSE = 6


def spiegle(privat: Path, ziel: Path) -> Path:
    """Ein Paket in ``ziel``, das auf ``privat`` verweist und ein leeres ``grafik/karten`` hat.

    Eingaben: Wurzel des privaten Repositorys, leerer Ordner. Ausgabe: ``ziel`` als neue Wurzel.
    Beispiel: ziel/spiel/moebel → Verweis, ziel/spiel/grafik/karten → leerer Ordner zum Zeichnen.
    """
    karten = ziel / KARTEN
    karten.mkdir(parents=True)
    for ebene in (".", "spiel", "spiel/grafik"):  # Kachelpakete liegen neben spiel/
        ordner = ziel / ebene
        for eintrag in (privat / ebene).iterdir():
            if eintrag.name != ".git" and not (ordner / eintrag.name).exists():
                (ordner / eintrag.name).symlink_to(eintrag.resolve())
    return ziel


def zeichne(szenen: list[Path], ziel: Path, prozesse: int) -> list[str]:
    """Zeichnet die Szenen in das gespiegelte Paket; Ausgabe: Fehlertexte abgebrochener Aufrufe."""
    haufen = [szenen[i : i + SZENEN_JE_AUFRUF] for i in range(0, len(szenen), SZENEN_JE_AUFRUF)]
    befehl = [sys.executable, "-W", "ignore", "-m", "pipeline.abenteuer.kartenbild"]

    def lauf(teil: list[Path]) -> str | None:
        ergebnis = subprocess.run(
            [*befehl, str(ziel), str(ziel / "vorschau"), *map(str, teil)], capture_output=True, text=True
        )
        return None if ergebnis.returncode == 0 else ergebnis.stderr.strip()[-600:]

    with ThreadPoolExecutor(prozesse) as pool:
        return [fehler for fehler in pool.map(lauf, haufen) if fehler]


def abweichung(alt: Path, neu: Path) -> tuple[int, float, tuple[int, int, int, int]] | str | None:
    """Unterschied zweier Kartenbilder: (Pixel, Anteil in Prozent, Rahmen), Text oder None (gleich).

    Beispiel: Brücke Riverton–Ironwood, Stand 22.12.2026 → (81, 0.01, (282, 826, 314, 835)).
    Sonderfall: verschiedene Größe → Text „Größe …“.
    """
    a, b = Image.open(alt).convert("RGB"), Image.open(neu).convert("RGB")
    if a.size != b.size:
        return f"Größe {a.size[0]}×{a.size[1]} im Paket, {b.size[0]}×{b.size[1]} neu gezeichnet"
    kanaele = ImageChops.difference(a, b).split()
    groesster = ImageChops.lighter(ImageChops.lighter(kanaele[0], kanaele[1]), kanaele[2])
    maske = groesster.point(lambda wert: 255 if wert else 0)
    rahmen = maske.getbbox()
    if rahmen is None:
        return None
    pixel = maske.histogram()[255]
    return pixel, round(100 * pixel / (a.size[0] * a.size[1]), 2), rahmen


def befunde(paket: Path, neu: Path, vollstaendig: bool = True) -> list[str]:
    """Je Bild ein Text, wenn Paket und Neuzeichnung nicht übereinstimmen.

    Eingaben: die beiden Ordner ``grafik/karten``; ``vollstaendig``: auch Bilder melden, die nur im
    Paket liegen (bei einem Teillauf mit ``--nur`` sagt ihr Fehlen nichts).
    """
    im_paket, gezeichnet = ({p.name for p in ordner.glob("*.png")} for ordner in (paket, neu))
    texte = [f"{name}: fehlt im Paket" for name in sorted(gezeichnet - im_paket)]
    if vollstaendig:
        texte += [f"{name}: nur im Paket, keine Szene zeichnet es" for name in sorted(im_paket - gezeichnet)]
    for name in sorted(im_paket & gezeichnet):
        unterschied = abweichung(paket / name, neu / name)
        if isinstance(unterschied, str):
            texte.append(f"{name}: {unterschied}")
        elif unterschied:
            pixel, anteil, (x0, y0, x1, y1) = unterschied
            texte.append(f"{name}: {pixel} Pixel anders ({anteil} %), x {x0} bis {x1}, y {y0} bis {y1}")
    return texte


def pruefe(privat: Path, ordner: Path, nur: Iterable[str], prozesse: int) -> list[str]:
    """Zeichnet (alle oder nur passende Szenen) in ``ordner`` und vergleicht mit ``privat``."""
    teile = tuple(nur)
    szenen = [s for s in sorted(SZENEN.glob("*.json")) if not teile or any(t in s.stem for t in teile)]
    fehler = zeichne(szenen, spiegle(privat, ordner), prozesse)
    return [f"Zeichner abgebrochen: {f}" for f in fehler] + befunde(
        privat / KARTEN, ordner / KARTEN, vollstaendig=not teile
    )


def main(argumente: list[str] | None = None) -> int:
    zerleger = argparse.ArgumentParser(description="Vergleicht neu gezeichnete Hintergründe mit dem Paket.")
    zerleger.add_argument("--privat", default=os.environ.get("SVGA_PRIVAT"), help="privates Repository")
    zerleger.add_argument("--nur", nargs="*", default=[], help="nur Szenen, deren Name das enthält")
    zerleger.add_argument("--prozesse", type=int, default=PROZESSE)
    zerleger.add_argument("--behalte", type=Path, help="leerer Ordner, in dem die Neuzeichnung bleibt")
    a = zerleger.parse_args(argumente)
    if not a.privat:
        zerleger.error("--privat oder SVGA_PRIVAT fehlt")
    beginn = time.monotonic()
    with tempfile.TemporaryDirectory() as wegwerf:
        ordner = a.behalte or Path(wegwerf) / "paket"
        texte = pruefe(Path(a.privat).resolve(), ordner, a.nur, a.prozesse)
        zahl = len(list((ordner / KARTEN).glob("*.png")))
    print("\n".join(texte))
    print(f"{len(texte)} Befunde, {zahl} Bilder neu gezeichnet, {time.monotonic() - beginn:.0f} s")
    return 1 if texte else 0


if __name__ == "__main__":
    raise SystemExit(main())
