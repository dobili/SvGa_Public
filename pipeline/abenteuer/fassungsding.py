"""Prüfung: Dinge am Auslöser in jeder Kartenfassung (Befund des Autors 9.12.2026, Blechschild am Anleger).

Zweck: Ein Auslöser (orte.json `ausloeser` mit `dialog`) erzählt ein Ding („Am Anleger hängt ein
Blechschild“). Steht das Ding in der Grundfassung der Karte neben dem Auslöser, muss es in jeder
Fassung (`zustaende`) da sein, in der der Auslöser auch steht. Sonst liest der Spieler in dieser
Fassung vom Schild und sieht keines.

Warum: textgegenstand.py legt die Möbel aller Fassungen einer Karte zusammen (lade_moebel) und sieht
deshalb nicht, wenn eine Fassung das Ding verliert. So blieb das Blechschild in der Nachspiel-Fassung
von Riverton (riverton-aussen-nachspiel.json) unbemerkt weg, obwohl der Auslöser dort steht.

Eingaben: inhalte/abenteuer/orte.json, gebaute Karten (inhalte/abenteuer/karten/), Ink-Dialoge
(inhalte/abenteuer/dialoge/de/). Ausgabe: Funde (Karte, Fassung, Auslöser, Ding); Ausnahmen mit Grund
in GEPRUEFT. Beispiel: riverton.aussen, riverton-aussen-nachspiel.json, anlegerSchild, schild.
Sonderfälle: Ein Ding, das schon in der Grundfassung fehlt, meldet textgegenstand.py; hier zählt nur
der Verlust zwischen Grundfassung und Fassung. Das Wort wird im ganzen Knoten gesucht, also auch in
Zweigen, die in der Fassung nicht gelesen werden: solche Fälle mit Grund in GEPRUEFT.
Abhängigkeiten: textgegenstand_muster.py, textgegenstand._dinge, Standardbibliothek.
"""

import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer.textgegenstand import _dinge
from pipeline.abenteuer.textgegenstand_muster import GEGENSTAENDE

DATEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"
KACHEL = 16
# Felder um den Auslöser, in denen das erzählte Ding stehen muss (Schilder hängen am Pfosten daneben).
UMKREIS = 3

# Schlüssel „Karte|Fassung|Auslöser|Ding“ → Grund. Nur mit Grund, der am Bild oder Text geprüft ist.
GEPRUEFT: dict[str, str] = {
    "mapleFalls.park|maple-falls-park-steg-neu.json|steg|schild": (
        "Das Schild der Stadt steht nur im Zweig nadelMapleFalls < 1; "
        "die Fassung gilt ab nadelMapleFalls >= 1."
    ),
    "lockport.aussen|lockport-aussen-steg-offen.json|steg|schild": (
        "In der Fassung (lockportSteg) ist die Tafel bestanden; "
        "steg_s3 liest dann nur den ersten Zweig ohne Schild."
    ),
    "lockport.aussen|lockport-aussen-boot-an-land.json|steg|schild": (
        "Die Taue kommen nach der Tafel (Szenenbeschreibung: „der Steg ist dann schon offen“); "
        "Zweig ohne Schild."
    ),
    "ironwood.aussen|ironwood-aussen-meisterschaft.json|busRiverton|bus": (
        "Der Text nennt die Buslinie und ihre Abfahrt, keinen stehenden Bus; die Fahrt zeigt ein Szenenbild."
    ),
    "portDelacroix.aussen|port-delacroix-aussen-musikhaus-neu.json|bauzaun|schild": (
        "„Am Musikhaus hängt ein neues Schild“: das Bild pd18MusikhausNeu trägt die Schildtafel über der Tür "
        "(am Bild geprüft 9.12.2026); der Möbelname enthält kein Schild-Wort."
    ),
    "crossroads.aussen|crossroads-aussen-gatter-offen.json|viehgatter|schild": (
        "Mit gatterschluessel springt der Knoten nach viehgatter_offen; "
        "das Schild am Gatter wird nicht gelesen."
    ),
}


@dataclass(frozen=True)
class Fund:
    karte: str
    fassung: str
    ausloeser: str
    ding: str

    @property
    def schluessel(self) -> str:
        return f"{self.karte}|{self.fassung}|{self.ausloeser}|{self.ding}"


def _objekte(datei: Path) -> list[dict]:
    roh = json.loads(datei.read_text(encoding="utf-8"))
    return [o for ebene in roh.get("layers", []) for o in ebene.get("objects") or []]


def _felder(objekt: dict) -> set[tuple[int, int]]:
    x0, y0 = int(objekt["x"]) // KACHEL, int(objekt["y"]) // KACHEL
    breite = max(1, round(objekt.get("width", KACHEL) / KACHEL))
    hoehe = max(1, round(objekt.get("height", KACHEL) / KACHEL))
    return {(x0 + dx, y0 + dy) for dx in range(breite) for dy in range(hoehe)}


def _nah(a: set, b: set) -> bool:
    return min(max(abs(p[0] - q[0]), abs(p[1] - q[1])) for p in a for q in b) <= UMKREIS


def knotentext(dialog: str, daten: Path = DATEN) -> str:
    """Erzählzeilen eines Knotens („datei.knoten“) ohne Kommentare, Tags und Logikzeilen."""
    datei, knoten = dialog.split(".", 1)
    pfad = daten / "dialoge" / "de" / f"{datei}.ink"
    if not pfad.exists():
        return ""
    text = pfad.read_text(encoding="utf-8")
    treffer = re.search(rf"^===\s*{re.escape(knoten)}\s*===\s*$", text, re.M)
    if not treffer:
        return ""
    rest = text[treffer.end() :]
    ende = re.search(r"^===", rest, re.M)
    zeilen = (rest[: ende.start()] if ende else rest).splitlines()
    sauber = [re.sub(r"#\S+", "", z).strip() for z in zeilen if not z.strip().startswith(("//", "~"))]
    return "\n".join(z for z in sauber if z)


def _moebel_nah(objekte: list[dict], ziel: set, muster: re.Pattern) -> bool:
    return any(
        o.get("type") == "moebel" and muster.search(o["name"]) and _nah(_felder(o), ziel) for o in objekte
    )


def _pruefe_karte(angabe: dict, dialoge: dict[str, str], daten: Path) -> list[Fund]:
    basis_pfad = daten / angabe["datei"]
    if not basis_pfad.exists():
        return []
    basis = _objekte(basis_pfad)
    funde = []
    for datei in (angabe.get("zustaende") or {}).values():
        pfad = daten / datei
        if not pfad.exists():
            continue
        fassung = _objekte(pfad)
        for ausl in (o for o in fassung if o.get("type") == "ausloeser" and o["name"] in dialoge):
            ziel = _felder(ausl)
            for ding in _dinge(knotentext(dialoge[ausl["name"]], daten)):
                muster = GEGENSTAENDE[ding][1]
                if _moebel_nah(basis, ziel, muster) and not _moebel_nah(fassung, ziel, muster):
                    funde.append(Fund(angabe["kennung"], Path(datei).name, ausl["name"], ding))
    return funde


def funde(daten: Path = DATEN) -> list[Fund]:
    """Alle Verluste erzählter Dinge zwischen Grundfassung und Fassung, über alle Orte."""
    orte = json.loads((daten / "orte.json").read_text(encoding="utf-8"))["orte"]
    alle = []
    for ort in orte:
        dialoge = {a["name"]: a["dialog"] for a in ort.get("ausloeser") or [] if a.get("dialog")}
        for angabe in ort["karten"]:
            alle.extend(_pruefe_karte(angabe, dialoge, daten))
    return list(dict.fromkeys(alle))


def offene(alle: list[Fund]) -> list[Fund]:
    return [f for f in alle if f.schluessel not in GEPRUEFT]


def main() -> int:
    offen = offene(funde())
    for f in offen:
        print(f"{f.karte}: {f.fassung} verliert „{f.ding}“ am Auslöser {f.ausloeser}")
    print(f"{len(offen)} offen")
    return 0


if __name__ == "__main__":
    sys.exit(main())
