"""Aussehen im Text gegen das Bild: Was der Text einer Person anzieht, zeigen auch Porträt und Figur.

Warum: Befund von S3 (23.12.2026): „Eine Frau in dunkelblauer Uniform“ trug ein rotes Karohemd, Juno
hatte im Text zwei Zöpfe und im Bild einen. Die Sätze waren älter als die Bilder, und keine Prüfung
verglich beides.

Vorgehen: Jeder Satz einer Erzählzeile in Ink (de und en, seit 24.12.2026), der ein Wort für Kleidung,
Haare, Kopfbedeckung oder ein getragenes Ding nennt (MERKMALE), gehört zu einer Person: zu der,
deren Name im Satz steht, sonst zu der, deren Dialog der Knoten ist (orte.json). Das Merkmal muss bei dieser Person in
``inhalte/abenteuer/aussehen.json`` stehen, unter ``passt`` (das Bild zeigt es) oder ``traegt`` (ein Ding,
das im Bild fehlen darf, etwa Junos Rucksack). Dort trägt nur ein, wer Porträt UND Spielfigur angesehen
hat; ``beschreibung`` sagt, was sie zeigen, und dient als Vorlage für neue Texte. Sachen des Helden („dein
Rucksack“) und wörtliche Rede zählen nicht. Dazu kommen alle Texte aus texte/de.json und
texte/en.json: Person ist, wessen Name im Satz oder im Schlüssel steht („moment.lin.vorsichtig“ → Dr. Lin).
Grenzen: Farben, Alter und Zeilen über Personen ohne Namen in fremden Dialogen sieht das Werkzeug nicht.

Jeder Fund ist behoben, steht mit Grund in ``GEPRUEFT`` (ein anderes Ding ist gemeint) oder in ``OFFEN``
(gemeldet, Text folgt). Der Dauertest (pipeline/tests/test_abenteuer_aussehen.py) meldet neue Funde und
Einträge ohne Fund. Regel: MENSCHLICHES_AUGE G1.

Aufruf: ``python -m pipeline.abenteuer.aussehen [--alle]``.
Abhängigkeiten: aussehen.json, aussehen_geprueft.py, aussehen_englisch.py, orte.json, texte und dialoge.
"""

import json
import re
import sys
from collections.abc import Iterator
from dataclasses import dataclass
from functools import cache
from pathlib import Path

from pipeline.abenteuer.aussehen_englisch import MERKMALE_ENGLISCH
from pipeline.abenteuer.aussehen_geprueft import GEPRUEFT, OFFEN

DATEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"
SPRACHEN = ("de", "en")

# Merkmal → Wortformen (Wortende zählt, damit „Strohhut“ und „Trainingsjacke“ gefunden werden).
MERKMALE = {
    "strohhut": r"[Ss]trohhut",
    "hut": r"(?:Hut|(?![Ss]troh|[Vv]or)\w*[a-zäöü]hut|[Zz]ylinder)",
    "muetze": r"(?:\w*[Mm]ütze|\w*[Kk]appe|\w*[Bb]asecap)",
    "kopftuch": r"[Kk]opftuch",
    "sonnenbrille": r"[Ss]onnenbrille",
    "schutzbrille": r"[Ss]chutzbrille",
    "brille": r"(?:Brille|[Ll]esebrille|[Ll]upenbrille)",
    "bart": r"\w*[Bb]art",
    "glatze": r"Glatze",
    "zoepfe": r"\w*[Zz]öpfen?",
    "zopf": r"\w*[Zz]opf",
    "dutt": r"(?:Dutt|\w*[Hh]aarknoten)",
    "locken": r"Locken",
    "lockenwickler": r"Lockenwicklern?",
    "straehne": r"Strähne",
    "haar": r"Haare?n?",
    "uniform": r"\w*[Uu]niform(?:jacke)?",
    "kapuze": r"\w*[Kk]apuzenpulli|Hoodie|Kapuze",
    "pullover": r"\w*(?:[Pp]ullover|(?<![Kk]apuzen)[Pp]ulli)",
    "strickjacke": r"Strickjacke",
    "jacke": r"(?:Jacke|(?![Ss]trick|[Uu]niform)\w+jacke)",
    "weste": r"\w*[Ww]este",
    "mantel": r"(?:Mantel|Kittel)",
    "schuerze": r"\w*[Ss]chürze|Lederschurz|Schürzentasche",
    "hemd": r"\w*[Hh]emd|T-Shirt",
    "bluse": r"Bluse",
    "kleid": r"Kleid",
    "rock": r"(?:Rock|Jeansrock)",
    "latzhose": r"(?:Latzhose|Overall|Blaumann)",
    "hose": r"(?![Ll]atz)\w*[Hh]ose",
    "laufkleidung": r"Laufkleidung",
    "oelzeug": r"Ölzeug",
    "krawatte": r"Krawatte",
    "hosentraeger": r"Hosenträgern?",
    "kette": r"Perlenkette",
    "helm": r"\w*[Hh]elm",
    "stiefel": r"\w*[Ss]tiefeln?",
    "rucksack": r"\w*[Rr]ucksack",
    "fernglas": r"Fernglas",
    "pfeife": r"\w*[Pp]feife",
    "fernrohr": r"Fernrohr",
}
_MUSTER = {
    "de": {m: re.compile(rf"(?<![\wÄÖÜäöüß]){w}(?![\wäöüß])") for m, w in MERKMALE.items()},
    "en": {m: re.compile(rf"(?<![\w-]){w}(?!\w)") for m, w in MERKMALE_ENGLISCH.items()},
}
_HELD = {
    "de": re.compile(r"\b(?:dein\w*|dir|du|Du)\b[^,.:]*$"),
    "en": re.compile(r"\b[Yy]ou(?:rs?)?\b[^,.:]*$"),
}
_REDE = re.compile(r"„[^“]*“|“[^”]*”")
# Titel und Artikel, die allein kein Name sind („Frau Schulz“ ist nicht „Frau“).
_TITEL = "Der Die Das Ein Eine Frau Herr Mr. Mrs. Miss Dr. Oma Opa Onkel Tante Coach Doktor Kapitän".split()
_TITEL += "Trainer Rangerin Junge Mädchen GM IM FM WGM WIM Prof. Jemand".split()
_TITEL += "The Grandma Grandpa Uncle Aunt Captain Someone Mama".split()


@dataclass(frozen=True)
class Fund:
    """Ein Merkmal, das der Text einer Person gibt und das ihr Bild nicht zeigt."""

    person: str
    merkmal: str
    stelle: str
    zeile: int
    satz: str
    sprache: str = "de"

    @property
    def schluessel(self) -> str:
        """Kennung für GEPRUEFT und OFFEN, ohne Zeilennummer (hält beim Einfügen von Zeilen)."""
        return f"{self.person}:{self.merkmal}:{self.stelle}"


@cache
def lade_aussehen(daten: Path = DATEN) -> dict[str, dict]:
    """Kennung der Person → {beschreibung, passt, traegt} aus aussehen.json."""
    return json.loads((daten / "aussehen.json").read_text(encoding="utf-8"))["personen"]


@cache
def _texte(daten: Path, sprache: str) -> dict[str, str]:
    """Alle Texte der Sprache (Schlüssel → Text); leer, wenn es die Datei nicht gibt."""
    pfad = daten / "texte" / f"{sprache}.json"
    return json.loads(pfad.read_text(encoding="utf-8")) if pfad.exists() else {}


@cache
def _personen(daten: Path, sprache: str = "de") -> tuple[dict[str, str], dict[str, str]]:
    """(Name im Text → Bildname, Dialogknoten „datei.knoten“ → Bildname) aus orte.json und den Texten."""
    texte = _texte(daten, sprache)
    namen: dict[str, str] = {}
    knoten: dict[str, str] = {}
    for ort in json.loads((daten / "orte.json").read_text(encoding="utf-8"))["orte"]:
        for figur in ort.get("figuren", []):
            bild = Path(figur["sprite"]).stem
            name = texte.get(figur.get("name", ""), "")
            if len(name) > 2:
                namen[name] = bild
                if name.split()[0] not in _TITEL:
                    namen.setdefault(name.split()[0], bild)
            if figur.get("dialog"):
                knoten.setdefault(figur["dialog"], bild)
    return namen, knoten


def person_am_knoten(knoten: dict[str, str], stelle: str) -> str | None:
    """Person, deren Dialog der Knoten ist: gleicher Name oder längster Anfang bis „_“.

    Beispiel: „bayou.theron_unterwegs“ → „theron“.
    """
    datei, _, name = stelle.partition(".")
    teile = name.split("_")
    for ende in range(len(teile), 0, -1):
        bild = knoten.get(f"{datei}.{'_'.join(teile[:ende])}")
        if bild:
            return bild
    return None


def person_im_schluessel(bilder: set[str], schluessel: str) -> str | None:
    """Person, deren Name ein Teil des Textschlüssels ist. Beispiel: „tisch.figur.bigJoe.sieg“ → „big-joe“."""
    teile = [re.sub(r"(?<!^)(?=[A-Z])", "-", teil).lower() for teil in schluessel.split(".")]
    return next((teil for teil in teile if teil in bilder), None)


def merkmale_im_satz(satz: str, sprache: str = "de") -> list[str]:
    """Merkmale, die der Satz jemand anderem als dem Helden gibt, ohne wörtliche Rede.

    Beispiel: „Ein Mann mit Strohhut sieht auf deine Jacke.“ → ["strohhut"].
    """
    rein = _REDE.sub(" ", satz)
    return [
        m
        for m, w in _MUSTER[sprache].items()
        if any(not _HELD[sprache].search(rein[: t.start()]) for t in w.finditer(rein))
    ]


def person_im_satz(namen: dict[str, str], satz: str) -> str | None:
    """Person, deren Name zuerst im Satz steht (längster Name gewinnt); None ohne Namen."""
    treffer = [
        (m.start(), -len(name), bild)
        for name, bild in namen.items()
        if (m := re.search(rf"(?<![\wÄÖÜäöü]){re.escape(name)}(?![\wäöüß])", satz))
    ]
    return min(treffer)[2] if treffer else None


def _teile(text: str) -> list[str]:
    """Sätze der Zeile, Ink-Fassungen „{a|b}“ getrennt („{bedingung: …|…}“ ohne die Bedingung)."""
    ohne = re.sub(r"\{(?:rv_\w+|rivale|held)\}", "", text)
    ohne = re.sub(r"\{[^{}:|]*:", " ", ohne)
    return [s for s in re.split(r"[|{}]|(?<!Mr\.)(?<!Mrs\.)(?<!Dr\.)(?<=[.!?])\s+", ohne) if s.strip()]


def _erzaehlzeilen(daten: Path, sprache: str) -> Iterator[tuple[str, int, str]]:
    """(Stelle „datei.knoten“, Zeile, Text) jeder Erzählzeile der Dialoge einer Sprache."""
    for pfad in sorted((daten / "dialoge" / sprache).glob("*.ink")):
        stelle = pfad.stem
        for nummer, roh in enumerate(pfad.read_text(encoding="utf-8").split("\n"), 1):
            if kopf := re.match(r"=+\s*(?:function\s+)?(\w+)", roh):
                stelle = f"{pfad.stem}.{kopf[1]}"
            text, _, marken = roh.strip().partition(" #")
            if "sprecher:erzaehler" in marken and not text.startswith("//"):
                yield stelle, nummer, text


def funde(daten: Path = DATEN) -> list[Fund]:
    """Alle Merkmale im Text, die in aussehen.json bei der Person fehlen, je Schlüssel einmal."""
    aussehen = lade_aussehen(daten)
    einmal: dict[str, Fund] = {}
    for sprache in SPRACHEN:
        namen, knoten = _personen(daten, sprache)
        bilder = {*namen.values(), *aussehen}
        zeilen = [(s, n, t, person_am_knoten(knoten, s)) for s, n, t in _erzaehlzeilen(daten, sprache)]
        zeilen += [
            (f"texte.{k}", 0, t, person_im_schluessel(bilder, k)) for k, t in _texte(daten, sprache).items()
        ]
        for stelle, nummer, text, zustaendig in zeilen:
            for satz in _teile(text):
                gefunden = merkmale_im_satz(satz, sprache)
                person = gefunden and (person_im_satz(namen, satz) or zustaendig)
                if not person:
                    continue
                eintrag = aussehen.get(person, {})
                for merkmal in gefunden:
                    if merkmal not in [*eintrag.get("passt", []), *eintrag.get("traegt", [])]:
                        fund = Fund(person, merkmal, stelle, nummer, satz.strip(), sprache)
                        einmal.setdefault(fund.schluessel, fund)
    return list(einmal.values())


def offene(alle: list[Fund]) -> list[Fund]:
    """Funde ohne Eintrag in GEPRUEFT und OFFEN."""
    return [f for f in alle if f.schluessel not in GEPRUEFT and f.schluessel not in OFFEN]


def veraltete(alle: list[Fund]) -> list[str]:
    """Einträge in GEPRUEFT und OFFEN, zu denen es keinen Fund mehr gibt."""
    da = {f.schluessel for f in alle}
    return sorted(k for k in [*GEPRUEFT, *OFFEN] if k not in da)


def zeile_fuer(fund: Fund) -> str:
    """Eine Zeile der Liste, mit dem Bild der Person als Vorlage."""
    bild = lade_aussehen().get(fund.person, {}).get("beschreibung", "kein Eintrag in aussehen.json")
    return f"{fund.schluessel} ({fund.sprache}, Zeile {fund.zeile}): „{fund.satz[:110]}“ – Bild: {bild}"


def main(argumente: list[str] | None = None) -> int:
    """Druckt die neuen Funde, mit ``--alle`` auch die eingetragenen."""
    argumente = sys.argv[1:] if argumente is None else argumente
    alle = funde()
    neu = offene(alle)
    for fund in alle if "--alle" in argumente else neu:
        print(zeile_fuer(fund))
    for eintrag in veraltete(alle):
        print(f"veraltet: {eintrag}")
    print(f"{len(alle)} Funde, {len(neu)} neu, {len(OFFEN)} gemeldet und noch offen")
    return 1 if neu else 0


if __name__ == "__main__":
    sys.exit(main())
