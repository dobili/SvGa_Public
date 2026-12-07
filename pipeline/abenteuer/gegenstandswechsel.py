"""X3 Gegenstände erscheinen ohne Erzählung: Kartenfassungen vergleichen, Unterschied ohne Text.

Regel: MENSCHLICHES_AUGE X3 („Gegenstände erscheinen und verschwinden sichtbar: Brett liegt
plötzlich auf dem Tisch, Kiste weg ohne Erzählung“). Eine Kartenfassung (``zustaende`` in
``orte.json``) tauscht Möbel aus, sobald eine Bedingung gilt (``ersterAbendGesehen``, ``musikhausOffen``).
Der Spieler sieht das Brett auftauchen; erwähnt kein Text, dass jemand es hingelegt hat, wirkt es
wie ein Fehler.

Verfahren: Je Fassung die Möbelnamen gegen die Grundkarte zählen (hinzu und weg). Beachtet werden
nur Möbel mit Bedeutung (``STICHWOERTER``: Brett, Kiste, Tor, Boot, Bus, Schild …); Pfützen, Stühle und
Zierrat zählen nicht. Dann die Variablen der Bedingung aus Ink suchen: Dateien, die sie setzen
(``~ var = …``), plus die Datei der Karte selbst. Kommt das Stichwort (deutsches Wort des Ink-Textes,
``INK_WORT``) in keiner dieser Dateien vor, ist es ein Fund. Setzt kein Ink die Variable (die App oder
ein Ereignis tut es), sinkt die Gewissheit auf ``niedrig``.

Grenze: Der Text steht oft in einem anderen Dialog als der, der die Variable setzt. Ein Fund heißt
darum „im Dialog der Variable und der Karte nicht erwähnt“; über die Funde mit Gewissheit ``mittel``
entscheidet der Hauptchat. Funde mit Grund in ``gegenstandswechsel_geprueft.GEPRUEFT``.

Aufruf: ``python -m pipeline.abenteuer.gegenstandswechsel [--alle]``. Rückgabe 1 bei offenen Funden.
Abhängigkeiten: spieltest_daten.py.
"""

import re
import sys
from collections import Counter

from pipeline.abenteuer.gegenstandswechsel_geprueft import GEPRUEFT
from pipeline.abenteuer.spieltest_daten import Fund, Welt, lade_ink, lade_welt, melde

# Stamm im Möbelnamen (klein) → Wort im Ink-Text, mit dem eine Erzählung das Möbel nennt.
STICHWOERTER: dict[str, str] = {
    "brett": r"Brett|Schach",
    "truhe": r"Truhe|Kiste",
    "kiste": r"Kiste|Truhe|Kisten",
    "holztor": r"Tor\b|Gatter|Tür",
    "gatter": r"Gatter|Tor\b",
    "boot": r"Boot|Kahn|Kutter|Nachen",
    "bus": r"Bus\b|Busse|Schulbus",
    "schild": r"Schild|Leuchtreklame|Neon|Tafel|Aufschrift",
    "neon": r"Neon|Leuchtreklame|Schild",
    "jukebox": r"Jukebox|Musikbox|Musik",
    "tischset": r"Tischset|Platzset|Deckchen|Untersetzer",
    "pokal": r"Pokal|Trophäe",
    "bildschirm": r"Bildschirm|Monitor|Fernseher|Screen",
    "stollen": r"Stollen|Mine|Schacht|Eingang",
    "steg": r"Steg|Brücke|Planken|Bohlen",
    "musikhaus": r"Musikhaus|Haus",
    "vitrine": r"Vitrine|Schaukasten",
    "schlafsack": r"Schlafsack|Schlafsäcke|Schlafplatz",
    "rucksack": r"Rucksack|Rucksäcke",
    "fahrrad": r"Fahrrad|Rad\b",
    "karton": r"Karton|Kartons|Umzug|Kisten",
    "banner": r"Banner|Transparent",
    "plakat": r"Plakat|Poster",
    "programmheft": r"Programmheft|Heft",
    "esstisch": r"Esstisch|Tisch",
    "instrumentenwand": r"Instrument|Gitarre|Geige",
    "schachregal": r"Schach|Regal",
    "graffiti": r"Graffiti|Sprüh|Wand",
    "schreibtisch": r"Schreibtisch|Tisch",
    "klapptisch": r"Klapptisch|Tisch",
    "absperrbock": r"Absperr|Bock|gesperrt|Sperre",
    "kuriertasche": r"Tasche|Kurier",
}
# Wörter in Bedingungen, die keine Variablen sind.
SCHLUESSEL = {"und", "oder", "nicht", "true", "false", "not", "and", "or"}
VARIABLE = re.compile(r"[A-Za-z_]\w*")


def stichwort(name: str) -> str | None:
    """Das erste Stichwort, das im Möbelnamen steckt (länger zuerst), sonst None."""
    klein = name.lower()
    for stamm in sorted(STICHWOERTER, key=len, reverse=True):
        if stamm in klein:
            return stamm
    return None


def variablen(bedingung: str) -> list[str]:
    """Namen aus einer Bedingung wie „teamAngekommen und nadelCedarCreek == 0“."""
    ohne_text = re.sub(r'"[^"]*"', "", bedingung)
    return [v for v in VARIABLE.findall(ohne_text) if v not in SCHLUESSEL]


def setzer(ink: dict[str, str], var: str) -> list[str]:
    """Ink-Dateien, die die Variable setzen (``~ var = …``, ``var++``, ``var +=``)."""
    muster = re.compile(rf"^\s*~\s*{re.escape(var)}\s*(=|\+\+|\+=|-=)", re.M)
    return [name for name, text in ink.items() if muster.search(text)]


def unterschied(basis: dict, fassung: dict) -> tuple[list[str], list[str]]:
    """Möbelnamen, die in der Fassung hinzukommen und wegfallen (nach Anzahl, ohne Lage)."""
    a = Counter(o.get("moebel", "") for o in basis["objekte"])
    b = Counter(o.get("moebel", "") for o in fassung["objekte"])
    return sorted((b - a).elements()), sorted((a - b).elements())


def pruefe(welt: Welt, ink: dict[str, str]) -> list[Fund]:
    """Alle Möbelwechsel in Kartenfassungen, die kein Ink-Text der Variablen oder Karte nennt."""
    funde: dict[str, Fund] = {}
    for ort in welt.orte:
        for karte in ort["karten"]:
            basis = next(
                (s for s in welt.szenen.get(karte["kennung"], []) if s["datei"] == karte["datei"]), None
            )
            for bedingung, datei in karte.get("zustaende", {}).items():
                fassung = next(
                    (s for s in welt.szenen.get(karte["kennung"], []) if s["datei"] == datei), None
                )
                if not basis or not fassung:
                    continue
                dateien = {d for v in variablen(bedingung) for d in setzer(ink, v)}
                dateien |= {karte["datei"].split("/")[-1].removesuffix(".json")} & set(ink)
                text = "\n".join(ink[d] for d in dateien)
                hinzu, weg = unterschied(basis, fassung)
                for richtung, namen in (("kommt hinzu", hinzu), ("verschwindet", weg)):
                    _pruefe_namen(funde, karte["kennung"], bedingung, richtung, namen, text, bool(dateien))
    return list(funde.values())


def _pruefe_namen(
    funde: dict[str, Fund],
    karte: str,
    bedingung: str,
    richtung: str,
    namen: list[str],
    text: str,
    setzt: bool,
) -> None:
    for name in namen:
        stamm = stichwort(name)
        if not stamm or re.search(STICHWOERTER[stamm], text):
            continue
        stelle = f"{karte} [{bedingung}] {stamm}"
        funde.setdefault(
            stelle,
            Fund(
                "X3",
                stelle,
                f"Plötzlich {richtung}: {name}. Niemand hat es erwähnt.",
                "mittel" if setzt else "niedrig",
            ),
        )


def main(argv: list[str]) -> int:
    offen = melde(pruefe(lade_welt(), lade_ink()), GEPRUEFT, "--alle" in argv)
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
