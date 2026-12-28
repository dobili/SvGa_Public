"""Wörter der Ortstreue-Prüfung (pipeline/abenteuer/ortstreue.py): Ortswörter, Grüße der Tageszeit.

Warum: ausgelagert, damit die Prüfung unter 400 Zeilen bleibt und die Listen an einer Stelle wachsen.
Ein Ortswort sagt, dass das Gespräch an einem bestimmten Ort oder neben einem Ding spielt
(„Späne auf dem Boden“, „hinter dem Tresen“, „auf der Treppe“). Es gilt als erfüllt, wenn die Karte
dazu passt (``karten``), die Szene die passende Art hat (``art``: innen) oder ein passendes Ding in
der Nähe des Platzes liegt (``dinge``: Muster über Möbelkennung, Bildquelle, Katalogart,
Auslösername und Bodenname).

Abhängigkeiten: figurenort.py (Innenorte und ihre Karten), Standardbibliothek.
"""

import re
from dataclasses import dataclass
from functools import lru_cache

from pipeline.abenteuer.figurenort import ORTSWOERTER as INNENORTE

# Phasen der Spieluhr (app/src/abenteuer/regeln/spieluhr.ts, PHASEN): Name und Beginn.
PHASEN = (("morgen", 6), ("tag", 9), ("abend", 18), ("nacht", 21))
TAGHELL = frozenset({"morgen", "tag", "abend"})
DUNKEL = frozenset({"abend", "nacht"})

# Gesprochene Zeilen zählen nur, wenn sie den Ort als den eigenen meinen.
GESPROCHEN_HIER = re.compile(r"\bhier\b|\b[Dd]ies(?:e[rnms]?)?\b|\bWillkommen\b|\bmeine[rnms]? \w+\b")


@dataclass(frozen=True)
class Ortswort:
    """Ein Ortswort: Name, Muster im Text, passende Karten, Art der Szene, Muster für Dinge und wie
    viele Felder das Ding höchstens entfernt sein darf (0: die Vorgabe der Prüfung)."""

    name: str
    muster: re.Pattern
    karten: frozenset[str] = frozenset()
    art: str = ""
    dinge: re.Pattern | None = None
    umkreis: int = 0


def phase(stunde: int) -> str:
    """Tageszeit zu einer Stunde wie die App. Beispiel: 7 → morgen, 2 → nacht."""
    gefunden = "nacht"
    for name, von in PHASEN:
        if stunde >= von:
            gefunden = name
    return gefunden


def _m(muster: str, flags: int = 0) -> re.Pattern:
    return re.compile(muster, flags)


WERKSTATT = INNENORTE["Werkstatt"] | {"desertSprings.garage"}
DINGWOERTER = (
    Ortswort(
        "werkstatt",
        _m(r"\b(?:Drechselbank|Werkbank|Hobelbank|Späne|Spänen|Sägemehl|Schraubstock|Amboss)\b"),
        WERKSTATT,
        dinge=_m(r"Drehbank|Drechsel|Werkbank|Hobel|Workbench|Amboss|Anvil", re.I),
    ),
    Ortswort(
        "tresen",
        _m(r"\b(?:Tresen|Theke|Ladentisch|Kasse)\b"),
        dinge=_m(r"Tresen|Theke|Kasse|Ladentisch|Counter|Register|Bar\b", re.I),
    ),
    Ortswort("regal", _m(r"\bRegal(?:e|en)?\b"), dinge=_m(r"Regal|Shelf|Bookcase", re.I)),
    Ortswort(
        "treppe",
        _m(r"\b(?:Treppe|Stufen|Treppenstufe)\b"),
        dinge=_m(r"Treppe|Stufe|Stair|Steps|Veranda|Porch|Bibliothek|Library", re.I),
    ),
    Ortswort("steg", _m(r"\b(?:Steg|Bootssteg|Anleger)\b"), dinge=_m(r"Steg|Pier|Dock|Anleger", re.I)),
    Ortswort(
        "haltestelle",
        _m(r"\b(?:Haltestelle|Bushaltestelle|Wartehäuschen)\b"),
        dinge=_m(r"Haltestelle|Wartehaeuschen|bushalt|Busstop", re.I),
    ),
    Ortswort("plakat", _m(r"\b(?:Plakat|Anschlagtafel)\b"), dinge=_m(r"Plakat|Anschlagtafel|Poster", re.I)),
    Ortswort("brunnen", _m(r"\b(?:am|vom|den|dem) Brunnen\b"), dinge=_m(r"Brunnen|Fountain", re.I)),
    Ortswort(
        "bank",
        _m(r"\bauf (?:der|einer|seiner|ihrer) (?:Bank|Parkbank)\b"),
        dinge=_m(r"Bank|Bench|Sofa|Couch", re.I),
    ),
    # N128 (28.12.2026): Sol stand im Bergladen „an einer Bierbank“, Abe im Wärterhaus „am Seeufer“.
    Ortswort("bierbank", _m(r"\b(?:an|auf) (?:der|einer) Bierbank\b"), dinge=_m(r"Bierbank", re.I)),
    Ortswort(
        "seeufer",
        _m(r"\b(?:am|ans|vom) (?:See|Seeufer|Flussufer|Teich|Strand)\b"),
        frozenset({"wegGhostCapital.seeufer"}),
        dinge=_m(r"Boden wasser|Wasser|Ufer|Strand", re.I),
    ),
    # Ein Text für mehrere Plätze (Probelauf 22.12.2026): Dunmore saß mittags am Bahnsteig und erzählte
    # von der Stammbank an der Wiese, Nia auf dem Zedernpfad von der Bank am Flussweg.
    Ortswort("stammbank", _m(r"\bStammbank\b|\bder Baumstammbank\b(?! am Gleis)"), dinge=_m(r"Stammbank")),
    Ortswort("bahnsteig", _m(r"\b(?:am|auf dem) Bahnsteig\b"), dinge=_m(r"Bahnsteig|Gleis|Bahnhof", re.I)),
    Ortswort("flussweg", _m(r"\bam Flussweg\b"), frozenset({"wegMapleCedar.flussweg"})),
    Ortswort("stellwerk", _m(r"\bam Stellwerk\b"), dinge=_m(r"Stellwerk", re.I)),
    Ortswort("rundtisch", _m(r"\b(?:am|einem) runden Tisch\b"), dinge=_m(r"Rundtisch"), umkreis=1),
    Ortswort(
        "tuer",
        _m(r"\b(?:in|an|vor) der Tür\b|\bim Türrahmen\b"),
        art="innen",
        dinge=_m(r"t(?:ue|ü)r|door|eingang|ausgang|\btor\b", re.I),
    ),
    Ortswort("fenster", _m(r"\bam Fenster\b|\bFensterbank\b|\bdurchs Fenster\b"), art="innen"),
    Ortswort("drinnen", _m(r"\b[Hh]ier drinnen\b"), art="innen"),
    Ortswort(
        "wasser",
        _m(r"\b(?:am|ans|vom|im|über den) (?:Bach|Fluss|Ufer|Wasser)\b"),
        dinge=_m(r"Boden wasser|Wasser|Ufer|Steg", re.I),
    ),
)

# Tageszeit: Name, Muster, Tageszeiten, in denen die Zeile passt.
ZEITWOERTER: tuple[tuple[str, re.Pattern, frozenset[str]], ...] = (
    ("morgen", _m(r"\b(?:Guten|Schönen) Morgen\b"), frozenset({"morgen"})),
    ("abend", _m(r"\b(?:Guten|Schönen) Abend\b|\bN'Abend\b"), DUNKEL),
    ("nacht", _m(r"\bGute Nacht\b|\bmitten in der Nacht\b"), DUNKEL),
    ("tag", _m(r"\bGuten Tag\b|\bin der Sonne\b|\bMittagssonne\b"), TAGHELL),
    ("dunkel", _m(r"\bunter den Sternen\b|\bEs ist (?:schon )?dunkel\b"), DUNKEL),
)

# Der Arbeitstag ist vorbei: passt nur, wenn danach keine Arbeit mehr kommt.
DIENSTSCHLUSS = _m(r"\bFeierabend\b|\bDienstschluss\b|\bFür heute\b|\bmorgen wieder\b", re.I)


def feierabend_zu_frueh(text: str, bloecke: list[dict], block: dict) -> bool:
    """Sagt die Zeile in einer Pause (Block „freizeit“) Feierabend, obwohl am selben Tag noch ein
    Arbeitsblock folgt?

    Warum: Die Tageszeit „tag“ reicht von 9 bis 18 Uhr; „Feierabend“ um 12 Uhr fiel deshalb nicht auf.
    Beispiel: Dunmore 12 bis 13 Uhr, Arbeit wieder ab 13 Uhr → True; 16 bis 21 Uhr → False.
    """
    spaeter = any(b.get("art") == "arbeit" and b["von"] >= block["bis"] > block["von"] for b in bloecke)
    return block.get("art") == "freizeit" and spaeter and bool(DIENSTSCHLUSS.search(text))


@lru_cache(maxsize=1)
def ortswoerter() -> tuple[Ortswort, ...]:
    """Alle Ortswörter: Dinge und die Innenorte aus figurenort.py („In der Kantine“, „Im Diner“)."""
    innen = tuple(
        Ortswort(
            wort.lower(),
            _m(rf"\b(?:In der|Im|In dem|Hier im|Hier in der|Auf dem|Am) {wort}\b", re.I),
            karten,
            dinge=_m(re.escape(wort), re.I),
        )
        for wort, karten in INNENORTE.items()
        if wort not in ("Werkstatt",)
    )
    werkstatt = Ortswort(
        "werkstatt_ort", _m(r"\b(?:In der|Hier in der|In meiner) Werkstatt\b", re.I), WERKSTATT
    )
    return (*DINGWOERTER, werkstatt, *innen)
