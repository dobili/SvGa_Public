"""Unbestimmte Handelnde: „Jemand reicht dir …“ verlangt eine sichtbare Figur, die es tut.

Warum: Befund des Autors (12.12.2026, Musikhaus-Saal in Port Delacroix): „Miss Odile, Remy, Lou und
Henri warten unter der Tür. Jemand reicht dir eine Leiter.“ Niemand stand in der Tür, eine Leiter gab
es nicht, und „Jemand“ war keine Figur auf der Karte. Die übrigen Prüfungen suchen Namen (anwesenheit,
aufzaehlung, lageangabe); ein namenloser Handelnder fällt dort durch. Grundsatz des Autors: Was der
Text zeigt, zeigt auch die Karte.

Vorgehen: Jede Erzählzeile (``#sprecher:erzaehler``) aller deutschen Dialoge, in der „jemand“ eine
sichtbare Handlung am Helden oder in der Szene ausführt (HANDLUNG: reicht, gibt, drückt, klopft, legt,
bringt, schiebt, zeigt, winkt, stellt sich, nimmt), ist ein Fund. Vergangenes und Vergleiche („hat
jemand …“, „wie jemand“, „als stünde jemand“) zählen nicht (NICHT). Beheben heißt: die handelnde
Figur nennen, die auf der Karte steht (und sie mit ``#gehe`` kommen lassen), oder die Zeile ändern.
Passt die Zeile (der „Jemand“ ist eine der angesprochenen Figuren, weit weg, hinter einem Fenster),
steht sie mit Grund in ``GEPRUEFT``. Regel: MENSCHLICHES_AUGE G1, X1.

Aufruf: ``python -m pipeline.abenteuer.unbestimmt``. Dauertest: pipeline/tests/test_abenteuer_unbestimmt.py
(Obergrenze, die nur sinkt; Ziel 0).
Abhängigkeiten: Standardbibliothek.

Beispiel: „Jemand reicht dir im Vorbeigehen etwas Heißes“ (port-delacroix-aussen) → Fund.
"""

import re
import sys
from dataclasses import dataclass
from pathlib import Path

WURZEL = Path(__file__).resolve().parents[2]
DIALOGE = WURZEL / "inhalte" / "abenteuer" / "dialoge" / "de"
VERBEN = r"reicht|gibt|drückt|klopft|legt|bringt|schiebt|zeigt|winkt|stellt sich|nimmt"
HANDLUNG = re.compile(rf"\b[Jj]emand (?:{VERBEN})\b|\b(?:{VERBEN})(?: dir| dich)? jemand\b")
NICHT = re.compile(r"\b(?:hat jemand|jemand hat|wie jemand|als (?:ob|stünde|wäre) jemand)\b", re.I)
TAG = re.compile(r"#\S+")
ANFANG = 40

# „Datei:Zeilenanfang“ (die ersten 40 Zeichen ohne Tags) → Grund.
GEPRUEFT: dict[str, str] = {
    "maple-falls-aussen:Drüben an der Bushaltestelle winkt dir j": (
        "Juno wartet an der Haltestelle (calloway_ruft, Akt 1), die Kamera schwenkt dorthin "
        "(#schwenk:mfBushaltestelle); sie ist zu sehen und bleibt bis zum Hingehen namenlos"
    ),
    "capital-arena-aussen:{~Sie winken dir zu. Drinnen geht es gle": (
        "Dialog der Clubgäste auf der Treppe (treppe_gaeste): Der Held spricht sie an, „jemand“ ist einer "
        "von ihnen und steht vor ihm"
    ),
    "capital-arena-halle:{~Ein Finger an den Lippen: Hier wird nu": (
        "Dialog der Gäste an der Tribüne (tribuene_gaeste): „jemand“ ist einer der angesprochenen Gäste"
    ),
    "capital-arena-aussen:Jemand stellt sich neben dich. Juno, mit": (
        "Der nächste Satz nennt Juno; sie geht in derselben Zeile zum Helden"
    ),
    "crossroads-raststaette:Drei-Schach, von Juniper am Canyon. Bei ": (
        "Beschreibt die Regel der Variante („bei jedem Schach klopft jemand“), keine Handlung im Bild"
    ),
    'port-delacroix-aussen:{tageszeit == "nacht":Hier warst du scho': (
        "„aus dem Fenster“: hinter der Scheibe, nicht auf der Karte zu sehen"
    ),
    "weg-silicon-delacroix:Ein tiefer Ton rollt über das Wasser. Au": (
        "„auf einem Fischerboot in der Ferne“: außerhalb der Karte"
    ),
}


@dataclass(frozen=True)
class Fund:
    """Eine Erzählzeile mit unbestimmtem Handelnden."""

    datei: str
    zeile: int
    text: str

    @property
    def schluessel(self) -> str:
        """Kennung für ``GEPRUEFT``: Datei und die ersten 40 Zeichen der Zeile ohne Tags."""
        return f"{self.datei}:{self.text[:ANFANG]}"


def funde(ordner: Path = DIALOGE) -> list[Fund]:
    """Alle Erzählzeilen mit „jemand“ als Handelndem (GEPRUEFT eingeschlossen)."""
    liste = []
    for pfad in sorted(ordner.glob("*.ink")):
        for nummer, roh in enumerate(pfad.read_text(encoding="utf-8").splitlines(), 1):
            if roh.lstrip().startswith("//") or "#sprecher:erzaehler" not in roh:
                continue
            text = TAG.sub("", roh).strip().lstrip("-*+ ").strip()
            if HANDLUNG.search(text) and not NICHT.search(text):
                liste.append(Fund(pfad.stem, nummer, text))
    return liste


def offene(liste: list[Fund]) -> list[Fund]:
    """Funde ohne Eintrag in ``GEPRUEFT``."""
    return [f for f in liste if f.schluessel not in GEPRUEFT]


def veraltete(liste: list[Fund]) -> list[str]:
    """Einträge in ``GEPRUEFT``, die keine Zeile mehr treffen."""
    da = {f.schluessel for f in liste}
    return sorted(k for k in GEPRUEFT if k not in da)


def main(argumente: list[str] | None = None) -> int:
    """Liste ausgeben; Rückgabe 1 bei offenen Funden."""
    del argumente
    liste = funde()
    offen = offene(liste)
    for f in liste:
        status = "offen  " if f in offen else "geprüft"
        print(f"{status}  {f.datei}.ink:{f.zeile}  {f.text[:110]}")
    for k in veraltete(liste):
        print(f"veraltet  {k}")
    print(f"{len(liste)} Funde, {len(offen)} offen")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
