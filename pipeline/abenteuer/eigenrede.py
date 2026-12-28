"""Erzählung in der eigenen Rede: Eine Sprecherzeile beschreibt ihren Sprecher von außen.

Warum: Probelauf Akt 2 (23.12.2026). Oma Ruth sagte über sich selbst „Sie legt es dir in die Hände.
Nimm es mit.“; der erste Satz ist Erzählung und gehört in eine Zeile des Erzählers. Dasselbe stand bei
Sol, Tilly, Theo, Joss, Pip, Elias und Greta.

Befunde je Zeile mit ``#sprecher:X`` (X nicht der Erzähler), deutsch und englisch:

- ``name``: Der eigene Name am Anfang der Zeile oder eines Satzes, danach ein klein geschriebenes Wort
  („Sol zieht den Drachen …“).
- ``fuerwort``: „Er“ oder „Sie“ am Zeilenanfang tut etwas mit dem Helden („Sie legt es dir …“, „She
  puts it in your …“). Meist redet jemand über einen Dritten; solche Zeilen stehen mit Grund in
  ``GEPRUEFT``.

Beheben: Erzählung in eine eigene Zeile ``#sprecher:erzaehler``, die Rede danach.
Aufruf: ``python -m pipeline.abenteuer.eigenrede`` (Rückgabe 1 bei Befunden).
Dauertest: pipeline/tests/test_abenteuer_eigenrede.py.
"""

import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path

DATEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"
SPRACHEN = ("de", "en")
SPRECHER = re.compile(r"#sprecher:(\w+)")
# Vorspann einer Zeile: Wahl, Sammelpunkt, Bedingung mit Doppelpunkt, Variante.
VORSPANN = re.compile(r"^\s*(?:[-*+]+\s*|\{[^{}:|]*:|\{~)*\s*")
ANREDEN = {"mr", "mrs", "ms", "miss", "herr", "frau", "oma", "opa", "coach", "dr", "der", "die", "the"}
FUERWORT = {
    "de": re.compile(r"^(?:Er|Sie) [a-zäöü]+ (?:\w+ ){0,3}(?:dir|dich|deine\w*)\b"),
    "en": re.compile(r"^(?:He|She) [a-z]+ (?:\w+ ){0,4}(?:you|your)\b"),
}

# Der Geist reicht nichts und fasst niemanden an; „Er wartet auf deinen Fehler“ meint den Gegner.
OHNE_HAENDE = {"ambrose"}

# Zeile (Datei.Sprecher: Anfang) → Grund, warum hier jemand über einen Dritten spricht.
GEPRUEFT: dict[str, str] = {
    "de/bayou.pepe: Thibodeaux. Pépé sagen alle.": "Pépé erklärt seinen Spitznamen.",
    "de/herausforderer-10.botOpaWalter: Walter! Opa Walter für": "Stellt sich vor.",
    "de/herausforderer-6.botHerrVogel: Vogel heiße ich, und": "Stellt sich vor.",
    "de/lockport-aussen.ruben: Ruben Castellano. Kapitän der": "Stellt sich vor (Name und Amt).",
    "de/silicon-bay-kellerclub.lin: Sie wartet auf dich,": "Dr. Lin spricht über Nova, die wartet.",
    "de/weg-desert-summit.ruthKeene: Mama Bear macht Pause.": "Funk: Mama Bear nennt ihren Rufnamen.",
    "en/herausforderer-10.botOpaWalter: Walter! Grandpa Walter to": "Stellt sich vor.",
    "en/herausforderer-8.botDoktorFalk: Falk. Doctor and mountain": "Stellt sich vor (Name und Beruf).",
    "en/lockport-aussen.ruben: Ruben Castellano. Captain of": "Stellt sich vor (Name und Amt).",
    "en/weg-desert-summit.mamaBear: Mama Bear here, {funkschachFertig:today": (
        "Meldet sich am Funk mit ihrem Rufnamen."
    ),
}


@dataclass(frozen=True)
class Befund:
    """Eine Zeile, die ihren Sprecher von außen beschreibt."""

    sprache: str
    datei: str
    nummer: int
    sprecher: str
    art: str
    text: str

    @property
    def schluessel(self) -> str:
        """Schlüssel für ``GEPRUEFT``. Beispiel: „de/silicon-bay-kellerclub.lin: Sie wartet auf dich“."""
        return f"{self.sprache}/{self.datei}.{self.sprecher}: {' '.join(self.text.split()[:4])}"

    def zeile(self) -> str:
        """Eine Zeile für Bericht und Dauertest."""
        return f"{self.art}: {self.sprache}/{self.datei}.ink:{self.nummer} {self.sprecher}: {self.text}"


def lade_namen(sprache: str, daten: Path = DATEN) -> dict[str, set[str]]:
    """Sprecher → Namensteile ohne Anrede. Beispiel: omaRuth → {"Ruth"}."""
    texte = json.loads((daten / "texte" / f"{sprache}.json").read_text(encoding="utf-8"))
    namen: dict[str, set[str]] = {}
    for schluessel, name in texte.items():
        treffer = re.fullmatch(r"(?:figur|sprecher)\.(\w+)\.name", schluessel)
        if treffer:
            teile = {t for t in re.findall(r"\w+", name) if len(t) > 2 and t.lower() not in ANREDEN}
            namen[treffer[1]] = teile
    return namen


def art_der_zeile(text: str, sprecher: str, namen: dict[str, set[str]], sprache: str) -> str | None:
    """``name``, ``fuerwort`` oder None. Beispiel: „Sol zieht …“ von sol → name."""
    eigene = namen.get(sprecher, set()) | {sprecher[:1].upper() + sprecher[1:]}
    for teil in eigene:
        if re.search(rf"(?:^|[.!?…“] )(?:\w+\.? )?{re.escape(teil)} [a-zäöü]", text):
            return "name"
    if sprecher in OHNE_HAENDE:
        return None
    return "fuerwort" if FUERWORT[sprache].match(text) else None


def pruefe_text(sprache: str, datei: str, quelle: str, namen: dict[str, set[str]]) -> list[Befund]:
    """Alle Befunde einer Ink-Datei, auch die geprüften."""
    befunde = []
    for nummer, zeile in enumerate(quelle.split("\n"), 1):
        treffer = SPRECHER.search(zeile)
        if not treffer or treffer[1] == "erzaehler" or zeile.lstrip().startswith("//"):
            continue
        text = VORSPANN.sub("", zeile.split(" #")[0]).strip()
        if art := art_der_zeile(text, treffer[1], namen, sprache):
            befunde.append(Befund(sprache, datei, nummer, treffer[1], art, text))
    return befunde


def alle(daten: Path = DATEN) -> list[Befund]:
    """Alle Befunde beider Sprachen."""
    gefunden = []
    for sprache in SPRACHEN:
        namen = lade_namen(sprache, daten)
        for ink in sorted((daten / "dialoge" / sprache).glob("*.ink")):
            gefunden += pruefe_text(sprache, ink.stem, ink.read_text(encoding="utf-8"), namen)
    return gefunden


def offene(daten: Path = DATEN) -> list[Befund]:
    """Befunde ohne geprüften Grund."""
    return [b for b in alle(daten) if b.schluessel not in GEPRUEFT]


if __name__ == "__main__":
    offen = offene()
    print("\n".join([*(b.zeile() for b in offen), f"{len(offen)} Befunde"]))
    sys.exit(1 if offen else 0)
