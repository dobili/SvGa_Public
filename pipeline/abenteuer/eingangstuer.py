"""Eingangstür: Jeder Übergang von einer Außenkarte in einen Innenraum liegt an einer gezeichneten Tür.

Warum: Befund des Autors (8.12.2026 abends): Am Bahnhof Riverton führt der Eingang in die Halle durch
eine Stelle, an der im Bild ein Fenster gezeichnet ist, keine Tür. Ein Spieler sucht die Tür und
findet sie nicht. Regel: MENSCHLICHES_AUGE B5 (Tür, die nirgends hinführt) umgekehrt: ein Durchgang
ohne Tür.

Vorgehen: Für jede Außenszene (``art: aussen``) jeder Auslöser der Szene, der in orte.json ein
Übergang ist und auf eine Innenkarte (``innen: true``) führt. Die Türen aller Gebäude der Szene
(Katalogart Gebäude/Haus, Türrahmen aus den Bauteilen, sonst aus tuermasse.json; Maßstab und
Spiegelung wie tuerschwelle.py) werden in Kartenpixel umgerechnet. Befunde:

- **ohne_tuer:** Kein Türrahmen liegt höchstens NAH Pixel vom Feld des Auslösers entfernt.
- **tuer_unbekannt:** Am Auslöser steht ein Gebäude, dessen Tür weder Bauteile noch Messung kennen
  (dann kann die Prüfung nichts sagen; Tür bitte in den Bauteilen eintragen).

Jeder Fund ist behoben oder steht mit Grund in ``GEPRUEFT`` (Eingang ohne Gebäudebild, etwa ein Tor
oder eine Treppe als eigenes Möbel). Dauertest: pipeline/tests/test_abenteuer_eingangstuer.py
(Obergrenze, die nur sinkt).

Aufruf: ``python -m pipeline.abenteuer.eingangstuer``.
Abhängigkeiten: tuerschwelle.py (Türen), objektform.py, moebelliste.py, bauteilregeln.py.
"""

import json
import sys
from dataclasses import dataclass
from pathlib import Path

from pipeline.abenteuer.objektform import geformt
from pipeline.abenteuer.tuergroesse import GEBAEUDE
from pipeline.abenteuer.tuerschwelle import INHALTE, tueren

KACHEL = 16
# Höchstens so viele Pixel zwischen Türrahmen und Feld des Auslösers (eine Kachel Spielraum).
NAH = 16
# Möbel, die selbst ein Durchgang sind (Tor, Treppe, Bogen, Tür als eigenes Bild).
DURCHGANG = (
    "tuer",
    "tür",
    "door",
    "tor",
    "gate",
    "treppe",
    "stair",
    "bogen",
    "eingang",
    "luke",
    "portal",
    "stollen",
    "mine",
    "ubahn",
    "abgang",
)

GEPRUEFT: dict[str, str] = {
    # Von Claude am Kartenbild geprüft (Spieltest-Helfer, 8.12.2026 abends): Tür ist da.
    "ohne_tuer:crossroads-aussen:raststaetteTuer": (
        "Diner-Tür mit Glasfeldern und Stufen im Bild (Kartenbild 8.12.2026, tuerbild S3); Tür fehlt nur "
        "in den Bauteilen"
    ),
    "ohne_tuer:crossroads-aussen-gatter-offen:raststaetteTuer": ("wie crossroads-aussen"),
    "ohne_tuer:ironwood-aussen:kantineTuer": (
        "Doppeltür mit Stufen unter „CANTEEN“ im Bild (Kartenbild 8.12.2026); dem Gebäude fehlt nur die "
        "Tür in den Bauteilen"
    ),
    "ohne_tuer:ironwood-aussen-meisterschaft:kantineTuer": ("wie ironwood-aussen"),
    "ohne_tuer:ironwood-aussen-vermietet:kantineTuer": ("wie ironwood-aussen"),
    "ohne_tuer:pelikaninsel-dorf:pfahlhausTuer": (
        "rote Tür mit Treppe vom Steg im Bild (Kartenbild 8.12.2026); Tür fehlt nur in den Bauteilen"
    ),
    "ohne_tuer:port-delacroix-aussen:musikhausTuer": (
        "verfallene Holztür unter „Maison de Musique“ im Bild (Kartenbild 8.12.2026); Tür fehlt nur in den "
        "Bauteilen"
    ),
    "ohne_tuer:port-delacroix-aussen-musikhaus-neu:musikhausTuer": (
        "wie port-delacroix-aussen (neues Musikhaus, Tür an derselben Stelle)"
    ),
    "ohne_tuer:weg-desert-summit-diner:dinerTuer": (
        "Diner-Tür mit Glasfeldern, zwei Stufen davor (tuerbild S3, 8.12.2026); Tür fehlt nur in den "
        "Bauteilen"
    ),
    "ohne_tuer:weg-desert-summit-diner-neon:dinerTuer": ("wie weg-desert-summit-diner"),
}

Rechteck = tuple[float, float, float, float]


@dataclass
class Fund:
    """Ein Fund: Prüfung, Szene, Auslöser, Ziel, nächstes Gebäude."""

    pruefung: str
    szene: str
    ausloeser: str
    ziel: str
    gebaeude: str

    @property
    def schluessel(self) -> str:
        """Kennung für GEPRUEFT: „Prüfung:Szene:Auslöser“."""
        return f"{self.pruefung}:{self.szene}:{self.ausloeser}"


def _abstand(a: Rechteck, b: Rechteck) -> float:
    dx = max(b[0] - a[2], a[0] - b[2], 0)
    dy = max(b[1] - a[3], a[1] - b[3], 0)
    return max(dx, dy)


def _innen_ziele() -> dict[str, dict[str, str]]:
    """Ort → {Auslösername: Zielkarte} für Übergänge auf Innenkarten."""
    daten = json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))
    innen = {k["kennung"] for o in daten["orte"] for k in o["karten"] if k.get("innen")}
    ziele: dict[str, dict[str, str]] = {}
    for ort in daten["orte"]:
        for a in ort.get("ausloeser", []):
            ziel = (a.get("ziel") or {}).get("karte")
            if a.get("art") == "uebergang" and ziel in innen:
                ziele.setdefault(ort["kennung"], {})[a["name"]] = ziel
    return ziele


def _tuerrechtecke(
    szene: dict, moebel: dict, bauteile: dict
) -> tuple[list[Rechteck], list[tuple[str, Rechteck]]]:
    """Türrahmen aller Gebäude (Kartenpixel) und Gebäude ohne bekannte Tür (Name, Bildrechteck)."""
    tueren_auf_karte: list[Rechteck] = []
    ohne: list[tuple[str, Rechteck]] = []
    for e in szene.get("objekte", []):
        name = e.get("moebel", "")
        angabe = moebel.get(name)
        if not angabe or "feld" not in e:
            continue
        form = geformt(angabe, e) or angabe
        massstab = float(e.get("massstab", 1))
        dx, dy = e.get("versatz", (0, 0))  # seit 1.1.2027: Die Tür steht, wo das Bild steht
        x, y = e["feld"][0] * KACHEL + dx, e["feld"][1] * KACHEL + dy
        bild = (x, y, x + form["breite"], y + form["hoehe"])
        if any(w in name.lower() for w in DURCHGANG):
            tueren_auf_karte.append(bild)
            continue
        if angabe.get("art") not in GEBAEUDE:
            continue
        liste = tueren(name, angabe, bauteile)
        if not liste:
            ohne.append((name, bild))
        for x0, y0, x1, y1 in liste:
            x0, y0, x1, y1 = (w * massstab for w in (x0, y0, x1, y1))
            if e.get("spiegeln"):
                x0, x1 = form["breite"] - x1, form["breite"] - x0
            tueren_auf_karte.append((x + x0, y + y0, x + x1, y + y1))
    return tueren_auf_karte, ohne


def funde() -> list[Fund]:
    """Alle Funde über die Außenszenen."""
    from pipeline.abenteuer.bauteilregeln import lade_bauteile
    from pipeline.abenteuer.moebelliste import lade_moebel

    moebel, bauteile, ziele = lade_moebel(), lade_bauteile(), _innen_ziele()
    ergebnis: list[Fund] = []
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        ort = str(szene.get("karte", "")).split(".")[0]
        if szene.get("art") != "aussen" or ort not in ziele:
            continue
        tueren_auf_karte, ohne = _tuerrechtecke(szene, moebel, bauteile)
        for a in szene.get("ausloeser", []):
            ziel = ziele[ort].get(a.get("name", ""))
            if not ziel or "feld" not in a:
                continue
            fx, fy = a["feld"][0] * KACHEL, a["feld"][1] * KACHEL
            feld = (fx, fy, fx + KACHEL, fy + KACHEL)
            if any(_abstand(feld, t) <= NAH for t in tueren_auf_karte):
                continue
            nahe = [n for n, b in ohne if _abstand(feld, b) <= NAH]
            art = "tuer_unbekannt" if nahe else "ohne_tuer"
            fund = Fund(art, pfad.stem, a["name"], ziel, ",".join(nahe))
            if all(f.schluessel != fund.schluessel for f in ergebnis):
                ergebnis.append(fund)
    return ergebnis


def offene(alle: list[Fund]) -> list[Fund]:
    """Funde ohne Grund in GEPRUEFT."""
    return [f for f in alle if f.schluessel not in GEPRUEFT]


def zeile_fuer(f: Fund) -> str:
    """Eine Zeile der Liste."""
    mehr = f" (Gebäude {f.gebaeude})" if f.gebaeude else ""
    return f"{f.pruefung} {f.szene}: Auslöser {f.ausloeser} → {f.ziel}{mehr}"


def main(argumente: list[str] | None = None) -> int:
    """Druckt die offenen Funde; mit ``--bericht DATEI`` als Liste."""
    argumente = sys.argv[1:] if argumente is None else argumente
    alle = funde()
    for f in offene(alle):
        print(zeile_fuer(f))
    if "--bericht" in argumente:
        ziel = Path(argumente[argumente.index("--bericht") + 1])
        ziel.write_text(
            "# Eingangstür\n\n" + "\n".join("- " + zeile_fuer(f) for f in offene(alle)) + "\n", "utf-8"
        )
    print(f"{len(alle)} Funde, {len(offene(alle))} offen")
    return 1 if offene(alle) else 0


if __name__ == "__main__":
    sys.exit(main())
