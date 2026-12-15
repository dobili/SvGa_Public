"""Akkordeon für die Musik von Akt 2: Proben des FreePats-Knopfakkordeons, gestimmt und lang gemacht.

Warum: Akt 2 soll anders klingen als Akt 1 (Wunsch des Autors, 15.12.2026), und ein echtes Akkordeon
gehört nach Ironwood und an den Fluss. Bisher stand die Zugriegelorgel dafür (akt2_ironwood.py,
Dateikopf). FreePats bietet ein Knopfakkordeon (Hohner, aufgenommen von Jeff Stauffer, CC0 1.0), aber
nur als SFZ: kurze Proben von etwa 1,5 Sekunden mit Schleifenpunkten und einer Stimmkorrektur in
Cent. Unser Sampler (sampler.py) spielt eine Probe von vorn bis zum Notenende und kennt keine
Schleifen; deshalb macht ``laden`` aus jeder Probe einmal eine lange, richtig gestimmte WAV-Datei:
Anfang bis zum Schleifenende, danach die Schleife mit kurzer Überblendung wiederholt.

Ergebnis: ``PROBEN/freepats/akkordeon/akk_<Ton><Oktave>.wav`` (C4 = MIDI 60), passend zum
Namensmuster des Instruments ``akkordeon`` in orchester.py. Umfang B2 bis G5 (rechte Hand).
"""

import re
import subprocess
import tempfile
import warnings
from pathlib import Path

import numpy as np
from scipy.io import wavfile

ADRESSE = (
    "https://github.com/freepats/button-accordion-HN/releases/download/2024-03-29/"
    "ButtonAccordionHN-SFZ+WAV-20240329.7z"
)
BIBLIOTHEK = "freepats"
ORDNER = "akkordeon"
# Länge der fertigen Töne in Sekunden (länger als jede gehaltene Note der Stücke).
LAENGE = 9.0
# Überblendung an jeder Schleifennaht in Abtastwerten (etwa 10 ms), damit es nicht knackt.
NAHT = 441
CENT_JE_OKTAVE = 1200
TONNAMEN = ("C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B")
MIDI_OKTAVE_NULL = 1
HALBTOENE_JE_OKTAVE = 12
REGION = re.compile(
    r"sample=(?P<datei>.+?\.wav)\s+pitch_keycenter=(?P<ton>\d+).*?tune=(?P<cent>-?\d+)"
    r"\s+loop_start=(?P<von>\d+)\s+loop_end=(?P<bis>\d+)",
    re.S,
)


def regionen(sfz: str) -> list[dict[str, str]]:
    """Die Regionen der SFZ-Datei. Beispiel: „B3.wav“ mit Grundton 47 und −34 Cent, Schleife 36018–62654."""
    return [treffer.groupdict() for treffer in REGION.finditer(sfz)]


def tonname(midi: int) -> str:
    """Dateiname eines Tons. Beispiel: 60 ist „akk_C4.wav“, 47 ist „akk_B2.wav“."""
    oktave = midi // HALBTOENE_JE_OKTAVE - MIDI_OKTAVE_NULL
    return f"akk_{TONNAMEN[midi % HALBTOENE_JE_OKTAVE]}{oktave}.wav"


def verlaengere(ton: np.ndarray, von: int, bis: int, laenge: int) -> np.ndarray:
    """Anfang bis ``bis``, dann die Schleife ``von``–``bis`` wiederholt, bis ``laenge`` erreicht ist.

    Jede Naht wird über NAHT Abtastwerte überblendet. Sonderfall: Ist die Schleife kürzer als zwei
    Nähte, wird der Ton nur abgeschnitten (kommt bei diesen Proben nicht vor).
    """
    schleife = ton[von:bis]
    stuecke = [ton[:bis]]
    if len(schleife) <= 2 * NAHT:
        return ton[:laenge]
    rampe = np.linspace(0.0, 1.0, NAHT, dtype=np.float32)[:, None]
    while sum(len(s) for s in stuecke) < laenge:
        vorher = stuecke[-1]
        uebergang = vorher[-NAHT:] * (1 - rampe) + schleife[:NAHT] * rampe
        stuecke[-1] = vorher[:-NAHT]
        stuecke += [uebergang, schleife[NAHT:]]
    return np.concatenate(stuecke)[:laenge]


def stimme(ton: np.ndarray, cent: int) -> np.ndarray:
    """Hebt oder senkt den Ton um ``cent`` durch Umrechnen der Abtastung (−34 Cent macht ihn tiefer)."""
    faktor = 2 ** (cent / CENT_JE_OKTAVE)
    alt = np.arange(len(ton))
    neu = np.arange(0, len(ton) - 1, faktor)
    return np.stack([np.interp(neu, alt, ton[:, k]) for k in range(ton.shape[1])], axis=1).astype(np.float32)


def bereite_vor(quelle: Path, ziel: Path) -> int:
    """Schreibt die langen Töne aus dem entpackten SFZ-Ordner ``quelle`` nach ``ziel``; Anzahl Töne."""
    ziel.mkdir(parents=True, exist_ok=True)
    sfz = next(quelle.rglob("*.sfz")).read_text(encoding="utf-8")
    anzahl = 0
    for region in regionen(sfz):
        with warnings.catch_warnings():
            # Die Proben tragen Zusatzblöcke (Schleifenpunkte), die scipy überspringt.
            warnings.simplefilter("ignore", wavfile.WavFileWarning)
            rate, daten = wavfile.read(next(quelle.rglob(region["datei"])))
        ton = daten.astype(np.float32) / float(np.iinfo(daten.dtype).max)
        ton = ton[:, None] if ton.ndim == 1 else ton
        lang = verlaengere(ton, int(region["von"]), int(region["bis"]), int(LAENGE * rate))
        # Die SFZ-Stimmung „tune“ gilt beim Abspielen: −34 heißt 34 Cent tiefer spielen (Probe zu hoch).
        fertig = stimme(lang, int(region["cent"]))
        wavfile.write(ziel / tonname(int(region["ton"])), rate, (fertig * 32767).astype(np.int16))
        anzahl += 1
    return anzahl


def laden(proben: Path) -> None:
    """Holt das Akkordeon und legt die langen Töne an, wenn sie noch fehlen (etwa 6 MB Download)."""
    ziel = proben / BIBLIOTHEK / ORDNER
    if ziel.is_dir() and any(ziel.glob("akk_*.wav")):
        return
    with tempfile.TemporaryDirectory(prefix="akkordeon-") as ordner:
        archiv = Path(ordner) / "akkordeon.7z"
        subprocess.run(["curl", "-sSLf", "-o", str(archiv), ADRESSE], check=True)
        subprocess.run(["7z", "x", "-y", "-bso0", f"-o{ordner}", str(archiv)], check=True)
        bereite_vor(Path(ordner), ziel)
