"""Kopfanteil der Figuren: Erwachsene und Alte mit zu großem Kopf (Befund des Autors 10.12.2026, Nr. 44/45).

Warum: Im Angelladen und im Clubraum standen Erwachsene mit riesigen Köpfen neben der Heldin, der Coach hat
keinen so großen Kopf. Unser Stil ist der des Coachs (Kopfanteil 0,45, Ziel 0,45 bis 0,50, figurstil.py);
alle Prompts verlangten „chibi … head about half the body height“, bei den Bots setzte PixelLab das
stärker um (0,55 bis 0,64).
Regel: Kopfanteil = (Kinn − Scheitel) / (Sohle − Scheitel), von Hand gemessen in kopfanteil_gemessen.py.
Erwachsene und Alte ab ``GRENZE`` sind auffällig: Die Messung trifft ±1 Zeile (±0,035), also liegt ab 0,55
sicher mehr als das Ziel von höchstens 0,50 vor. Kinder und Jugendliche dürfen höher liegen.
Abhilfe: Neubau in PixelLab im Stil des Coachs (Wortlaut: ``wortlaut``), danach das Porträt neu; ein Bild
einer anderen Figur passt nicht, wo die Figur ein eigenes Porträt hat (Befund 38).
Aufruf: ``python -m pipeline.abenteuer.kopfanteil [--wortlaut PRIVAT]`` (Liste der auffälligen Figuren).
"""

import argparse
import sys
from pathlib import Path

from pipeline.abenteuer.kopfanteil_gemessen import GEMESSEN

GRENZE = 0.55
# Neue Erwachsene und Alte höchstens so (Entscheidung des Autors 10.12.2026: Bestand bleibt im Original,
# Coach Delgado 0,45 ist das Maß; docs/spiel/24_Figuren_und_Portraets.md, Abschnitt Größe)
ZIEL_HOECHSTENS = 0.52
# Anfang der Proportionsangaben in den alten Prompts (alles danach wird ersetzt)
CHIBI_ANFAENGE = ("chibi proportions", "slightly stylized proportions")
GEPRUEFTE_GRUPPEN = ("erwachsen", "alt")
GESICHT_TEXT = "detailed expressive face with clear eyes, eyebrows and mouth, soft shading"
ZIEL_TEXT = (
    "adult proportions like the other adult townsfolk: head about 45 percent of the body height, "
    "not chibi, normal sized head and longer legs"
)


def kopfanteil(name: str) -> float:
    """Kopfanteil einer gemessenen Figur. Beispiel: coach-delgado (1, 14, 30) → 0,448."""
    scheitel, kinn, sohle, _ = GEMESSEN[name]
    return (kinn - scheitel) / (sohle - scheitel)


def auffaellig() -> list[tuple[str, float, str]]:
    """Erwachsene und Alte ab GRENZE, größter Kopf zuerst: (Name, Kopfanteil, Gruppe)."""
    funde = [(n, kopfanteil(n), g[3]) for n, g in GEMESSEN.items() if g[3] in GEPRUEFTE_GRUPPEN]
    return sorted([f for f in funde if f[1] >= GRENZE - 1e-9], key=lambda f: (-f[1], f[0]))


def ueber_ziel() -> dict[str, float]:
    """Erwachsene und Alte über ZIEL_HOECHSTENS mit Kopfanteil (3 Stellen). Beispiel: bot-miriam → 0,621."""
    return {
        n: round(kopfanteil(n), 3)
        for n, g in GEMESSEN.items()
        if g[3] in GEPRUEFTE_GRUPPEN and kopfanteil(n) > ZIEL_HOECHSTENS + 1e-9
    }


def wortlaut(prompt: str) -> str:
    """PixelLab-Auftrag für den Neubau: der alte Prompt ohne Proportionszusatz, mit denen des Coachs.

    Fast alle Figuren bestellten „chibi proportions like a cute RPG sprite: big round head about half the
    body height …“ (ältere „slightly stylized proportions with a larger head“); PixelLab setzte das meist
    mit 0,45 bis 0,52 um, bei den Bots mit 0,55 bis 0,64. Der Zusatz fällt im neuen Auftrag weg."""
    alt = prompt
    for anfang in CHIBI_ANFAENGE:
        alt = alt.split(anfang)[0]
    return f"{alt.rstrip(', ')}, {ZIEL_TEXT}, {GESICHT_TEXT}"


def main(argumente: list[str] | None = None) -> int:
    """Liste ausgeben; mit --wortlaut auch den PixelLab-Auftrag je Figur (Prompts aus dem Paket)."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--wortlaut", type=Path, help="privates Paket (PixelLab-Prompts der Figuren)")
    args = parser.parse_args(argumente)
    texte = {}
    if args.wortlaut:
        from pipeline.abenteuer.pixellabhoehen import prompts

        texte = prompts(args.wortlaut)
    for name, anteil, gruppe in auffaellig():
        zeile = f"{name}: {anteil:.2f} ({gruppe})"
        print(zeile + (f"\n    {wortlaut(texte[name])}" if name in texte else ""))
    print(f"{len(auffaellig())} Erwachsene und Alte ab {GRENZE:.2f}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
