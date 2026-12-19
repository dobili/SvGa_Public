"""Festes Verkehrsmittel: Bus oder Zug als Möbel auf einer Karte, auf der Busse oder Züge fahren.

Zweck: Ein Bus- oder Zug-Möbel (Katalogart „fahrzeug“ oder Name mit Bus, Zug, Lok, Waggon) in einer
benutzten Szene (orte.json: Karte oder Fassung), die zugleich eine Verkehrsroute derselben Art hat
(`verkehr`, Art bus, fernbus oder zug, mit Story-Fahrten über `#fahrzeug`), ist ein Befund.
Warum (Befund des Autors zu 0.4.2, 19.12.2026): In Cedar Creek stand ein fester Schulbus an der
Haltestelle, während der Bus mit dem Team erst ankam; ähnlich in Ironwood, Port Delacroix und im
Park von Maple Falls. Was die Geschichte ankommen oder abfahren lässt, fährt als Fahrzeug des
Verkehrs; wo es danach stehen bleiben muss, trägt die Route `steht: BEDINGUNG` (verkehrsroute.ts).
Eingaben: inhalte/abenteuer/orte.json, szenen/*.json, moebel/*.json.
Ausgabe: Befunde „Szene|Möbel“ mit Text; GEPRUEFT hält geparkte Kulisse mit Grund fest.
Beispiel: cedar-creek-aussen-samstag.json mit fz11SchulbusRechts und Route „bus“ → Befund (behoben:
Route mit `steht`, Möbel entfernt).
Sonderfälle: Pkw, Lastwagen und Sattelzüge zählen nicht (Kulisse auf Parkplätzen); ein Sattelzug ist
kein Zug. Szenen, die keine Karte und keine Fassung benutzt, zählen nicht.
"""

import json
import re
import sys
from functools import lru_cache
from pathlib import Path

DATEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"

# Geparkte Fahrzeuge ohne Bezug zu einer Fahrt der Geschichte (Regel 2 des Hauptchats, 19.12.2026).
GEPRUEFT: dict[str, str] = {
    "crossroads-aussen.json|fz11SchulbusAb": "Abgestellt auf dem Parkplatz, neben Werksbus und Sattelzug.",
    "crossroads-aussen-gatter-offen.json|fz11SchulbusAb": "Wie crossroads-aussen: auf dem Parkplatz.",
    "crossroads-aussen.json|cr12WerksbusRost": "Rostiges Wrack auf dem Parkplatz, fährt nie.",
    "crossroads-aussen-gatter-offen.json|cr12WerksbusRost": "Rostiges Wrack auf dem Parkplatz, fährt nie.",
    "weg-ironwood-silicon-raststaette.json|fz11BusAuf": (
        "Reisebus in einer Parkbucht der Raststätte neben dem Lastwagen; der Fernbus der Geschichte hält "
        "weiter östlich an [137,19]."
    ),
    "ironwood-aussen-vermietet.json|fz11BusAb": "Abgestellt im Werkshof, weit weg von der Haltestelle.",
    "capital-arena-aussen.json|ca12KleinbusRiverton": (
        "Geparkt auf dem Platz vor der Arena (Gäste aus Riverton zum Finale, eigener Ansehen-Schwenk); "
        "keine Fahrt der Geschichte, die Busse der Arenastraße fahren auf Reihe 38."
    ),
    "capital-arena-aussen.json|cr12WerksbusRost": "Rostiges Wrack am Rand, fährt nie.",
}

ROUTENART = {"bus": "bus", "fernbus": "bus", "zug": "zug"}
ZUG = re.compile(r"(?<!sattel)(zug|lok|waggon|personenwagen|triebwagen)", re.IGNORECASE)
BUS = re.compile(r"bus", re.IGNORECASE)
NICHT = re.compile(r"(?i)busch|haltestelle|bushalt|fahrplan|schild|wartehaus|zugang|zugbr")


def _katalog(daten: Path) -> dict[str, dict]:
    katalog: dict[str, dict] = {}
    for datei in sorted((daten / "moebel").glob("*.json")):
        katalog.update(json.loads(datei.read_text(encoding="utf-8")).get("moebel") or {})
    return katalog


def benutzte_szenen(daten: Path = DATEN) -> list[str]:
    """Dateinamen der Szenen, die eine Karte oder Fassung in orte.json benutzt."""
    orte = json.loads((daten / "orte.json").read_text(encoding="utf-8"))["orte"]
    namen = set()
    for ort in orte:
        for karte in ort.get("karten", []):
            for datei in [karte.get("datei"), *(karte.get("zustaende") or {}).values()]:
                if datei:
                    namen.add(Path(datei).name)
    return sorted(n for n in namen if (daten / "szenen" / n).exists())


def verkehrsarten_je_karte(daten: Path = DATEN) -> dict[str, set[str]]:
    """Kartenkennung → Arten der Verkehrsrouten („bus“, „zug“) über alle Fassungen der Karte.
    Für textgegenstand.py: Ein Bus im Text ist auf der Karte, wenn dort Busse fahren."""
    orte = json.loads((daten / "orte.json").read_text(encoding="utf-8"))["orte"]
    ergebnis: dict[str, set[str]] = {}
    for ort in orte:
        for karte in ort.get("karten", []):
            arten: set[str] = set()
            for datei in [karte.get("datei"), *(karte.get("zustaende") or {}).values()]:
                pfad = daten / "szenen" / Path(datei or "").name
                if datei and pfad.exists():
                    szene = json.loads(pfad.read_text(encoding="utf-8"))
                    arten |= {ROUTENART.get(r.get("art", "")) for r in szene.get("verkehr") or []} - {None}
            ergebnis[karte["kennung"]] = arten
    return ergebnis


@lru_cache(maxsize=1)
def _verkehr_der_karten() -> dict[str, set[str]]:
    return verkehrsarten_je_karte()


def faehrt_dort(ding: str, karte: str) -> bool:
    """Fährt ein Ding des Textes („bus“, „zug“) auf dieser Karte als Fahrzeug des Verkehrs?
    Beispiel: faehrt_dort("bus", "cedarCreek.aussen") → True (Story-Route „bus“)."""
    return ding in ("bus", "zug") and ding in _verkehr_der_karten().get(karte, set())


def art_des_moebels(name: str, eintrag: dict | None) -> str | None:
    """„bus“, „zug“ oder None. Beispiel: fz11SchulbusRechts → bus, cr10SattelzugVorn → None."""
    if NICHT.search(name) or (eintrag is not None and eintrag.get("art") not in (None, "fahrzeug")):
        return None
    if ZUG.search(name):
        return "zug"
    return "bus" if BUS.search(name) else None


def befunde(daten: Path = DATEN) -> list[tuple[str, str]]:
    """Alle festen Busse und Züge neben einer Route derselben Art, ohne GEPRUEFT."""
    katalog = _katalog(daten)
    ergebnis = []
    for datei in benutzte_szenen(daten):
        szene = json.loads((daten / "szenen" / datei).read_text(encoding="utf-8"))
        arten = {ROUTENART.get(r.get("art", "")) for r in szene.get("verkehr") or []} - {None}
        for objekt in szene.get("objekte", []):
            name = objekt.get("moebel", "")
            art = art_des_moebels(name, katalog.get(name))
            schluessel = f"{datei}|{name}"
            if art in arten and schluessel not in GEPRUEFT:
                ergebnis.append((schluessel, f"{art}-Möbel an {objekt.get('feld')} neben einer {art}-Route"))
    return sorted(set(ergebnis))


def veraltete_ausnahmen(daten: Path = DATEN) -> list[str]:
    """GEPRUEFT-Einträge, deren Möbel nicht mehr neben einer Route derselben Art steht."""
    katalog = _katalog(daten)
    lebend = set()
    for datei in benutzte_szenen(daten):
        szene = json.loads((daten / "szenen" / datei).read_text(encoding="utf-8"))
        arten = {ROUTENART.get(r.get("art", "")) for r in szene.get("verkehr") or []} - {None}
        for objekt in szene.get("objekte", []):
            name = objekt.get("moebel", "")
            if art_des_moebels(name, katalog.get(name)) in arten:
                lebend.add(f"{datei}|{name}")
    return sorted(set(GEPRUEFT) - lebend)


def main() -> int:
    funde = befunde()
    for schluessel, text in funde:
        print(f"{schluessel}: {text}")
    print(f"{len(funde)} Befunde (festes Verkehrsmittel neben einer Route derselben Art)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
