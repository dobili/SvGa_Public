"""Übergänge sichtbar: Jeder Kartenübergang ist auf der Karte zu erkennen (Befund 14 des Autors).

Warum (Befund 14, 10.12.2026): Am Anleger zur „4“ musste man auf die Tür eines Hauses zulaufen statt
auf die Gangway der Fähre, auf der Fähre kam die Ankunft über eine unmarkierte Stelle auf dem Deck,
und auf dem Weg von der Glasbrücke nach Silicon Bay führte man ganz links über den Rand, ohne dass
ein Weg dorthin lief. Der Autor wünscht: Jeder Übergang ist optisch erkennbar (Weg führt hin, Tür,
Tor, Treppe, Steg, Markierung).

Regeln je Übergang (Art ``uebergang`` in ``orte.json``) jeder Karte in jeder Fassung (Szenen):
- ``rand``: Ein Übergang am Kartenrand (höchstens ``RANDABSTAND`` Felder vom Rand) braucht einen
  Weg dorthin: Auf dem Feld des Auslösers und ``WEGLAENGE`` Feldern davor (zur Kartenmitte hin)
  liegt ein Wegboden (Pflaster, Erde, Dielen …, nicht der Naturboden der Karte wie Gras oder
  Wüstensand) oder ein Bild eines Stegs, einer Brücke, eines Gleises oder einer Markierung.
- ``ohne_ziel``: Ein Übergang im Inneren der Karte braucht ein sichtbares Ziel auf seinem Feld oder
  daneben: Tür, Tor, Treppe, Leiter, Gangway, Luke, Tunnel, Gebäude (Haustür) oder Fahrzeug
  (Katalogart, sonst Name des Katalogeintrags).
- ``falsches_ziel``: Führt der Übergang auf ein Schiff (Zielszene mit ``ufer: rumpf``), muss am
  Auslöser ein Boot, Steg, eine Brücke oder Gangway stehen, nicht nur ein Gebäude.
- ``fahrzeug``: Auf einem Fahrzeug (Szene mit ``ufer: rumpf``) gibt es keinen Übergang zum Betreten:
  Die Reise läuft über eine Figur (Kapitän) oder einen Auslöser zum Ansehen, dessen Dialog reist.
- ``richtung``: Nennt die Erzählzeile eines Randübergangs eine Himmelsrichtung („Die Straße führt nach
  Osten zum See“), liegt der Übergang auf dieser Seite der Außenkarte (Norden oben). Befund 24.12.2026: In
  Crossroads und Ghost Town sagte der Text Norden, der Ausgang lag links oder rechts.
Innenräume (Art ``innen``) gehen am unteren Rand durch die Tür in der Südwand hinaus; ihr Rand gilt
als Tür, wenn das Feld unter dem Auslöser außerhalb der Karte liegt oder Wand ist.
Ausnahmen stehen mit Grund in ``GEPRUEFT`` (Schlüssel „szene:auslöser“).

Aufruf: ``python -m pipeline.abenteuer.uebergangssicht [--alle] [SZENE …]``; ohne ``--alle`` nur
die Befunde, mit ``--alle`` auch die geprüften. Rückgabe 1 bei Befunden.
Dauertest: pipeline/tests/test_abenteuer_uebergangssicht.py (Obergrenze, die nur sinkt).
"""

import json
import re
import sys
from dataclasses import dataclass

from pipeline.abenteuer.kartenbau import INHALTE
from pipeline.abenteuer.moebelliste import lade_moebel

Feld = tuple[int, int]
KACHEL = 16
RANDABSTAND = 1  # so nah am Rand gilt ein Übergang als Randübergang (Felder)
WEGLAENGE = 2  # so viele Felder vor dem Randübergang muss der Weg liegen
SCHLUCHT = 6  # so breit darf ein Gang zwischen Felswänden höchstens sein, um als Weg zu gelten
WAND, WASSER, LEER = "#", "~", " "
# Böden ohne Wegcharakter: Die Fläche der Karte, auf der ein Weg zu sehen sein muss.
NATURBOEDEN = frozenset(
    {
        "gras",
        "nadelstreu",
        "sandRot",
        "sandRotRand",
        "sumpfboden",
        "acker",
        "hecke",
        "sandSee",
        "strand",
        "sand",
    }
)
# Bilder, die einen Weg zum Rand bilden (Steg, Brücke, Gleis, Wegplatten, Markierung).
WEGARTEN = frozenset({"steg", "bruecke", "gleis", "boden_teil", "markierung", "boden", "treppe"})
# Sichtbare Ziele eines Übergangs im Inneren der Karte.
ZIELARTEN = frozenset(
    {"tuer", "treppe", "gebaeude", "haus", "gebaeude_teil", "fahrzeug", "boot", "steg", "bruecke", "stollen"}
)
ZIELNAME = re.compile(
    r"tuer|tür|tor[A-Z]|tor$|treppe|leiter|gangway|luke|tunnel|eingang|portal|gatter|matte|haltestelle|"
    r"bahnsteig|stationsschild|fahrplan|wartehaus|stollen",
    re.I,
)
SCHIFFSZIEL = frozenset({"boot", "steg", "bruecke", "fahrzeug"})
# Ziele, die nur ein Verkehrsmittel zeigen, keinen Durchgang (Wunsch des Autors 12.12.2026, Foto
# Bahnsteig Desert Springs): Dort braucht es Fahrplan, Fahrkartenautomat oder Seemann zum Ansprechen.
VERKEHRSARTEN = frozenset({"fahrzeug", "boot", "steg", "bruecke"})
VERKEHRSNAME = re.compile(r"bahnsteig|stationsschild", re.I)
# Was an einer Haltestelle, einem Bahnsteig oder Kai erkennbar sagt „hier fährt etwas ab“.
REISEZEICHEN = re.compile(r"fahrplan|haltestell|wartehaus|gangway|fahrkart|abfahrt|anleger", re.I)

# Himmelsrichtung im Text → Richtung vom Rand zur Kartenmitte (einwaerts) an diesem Rand.
RANDSEITE = {"Norden": (0, 1), "Süden": (0, -1), "Westen": (1, 0), "Osten": (-1, 0)}
RICHTUNG = re.compile(r"\bnach (Norden|Süden|Westen|Osten)\b")
ERZAEHLT = "#sprecher:erzaehler"

# „szene:auslöser“ → Grund.
_SCHLEUSENSTEG = "Fußsteg über die Schleuse: man geht den sichtbaren Steg entlang, kein Verkehrsmittel"
_HIGHWAY = "Der Highway biegt nach dem Diner nach Norden ab; gemeint ist die ganze Strecke zu den Bergen"
GEPRUEFT: dict[str, str] = {
    "desert-springs-aussen:highway": _HIGHWAY,
    "desert-springs-aussen-meisterschaft:highway": _HIGHWAY,
    "lockport-aussen:steg": _SCHLEUSENSTEG,
    "lockport-aussen:stegSued": _SCHLEUSENSTEG,
    "silicon-bay-hafen:inselfaehre": (
        "Boot am Stegende, Fahrplantafel am Stegkopf (44,28) und Fährmann Pike am Steg; der Dialog nennt "
        "Fahrplan und Fährmann (12.12.2026)"
    ),
}


@dataclass(frozen=True)
class Befund:
    """Ein nicht erkennbarer Übergang."""

    szene: str
    ausloeser: str
    feld: Feld
    art: str
    grund: str

    @property
    def schluessel(self) -> str:
        return f"{self.szene}:{self.ausloeser}"

    def __str__(self) -> str:
        return f"{self.art:<14}{self.szene}: {self.ausloeser} auf {self.feld[0]},{self.feld[1]}: {self.grund}"


def uebergaenge() -> dict[str, dict[str, dict]]:
    """Kennung der Karte → Name des Übergangs → Eintrag aus orte.json (mit ``dialog``, ``ziel``)."""
    ergebnis: dict[str, dict[str, dict]] = {}
    for ort in json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))["orte"]:
        alle = [k["kennung"] for k in ort.get("karten", [])]
        for a in ort.get("ausloeser", []):
            if a.get("art") == "uebergang":
                for karte in [a["karte"]] if a.get("karte") else alle:
                    ergebnis.setdefault(karte, {})[a["name"]] = a
    return ergebnis


def objektfelder(szene: dict, katalog: dict) -> list[tuple[str, dict, set[Feld]]]:
    """Je Bild der Szene: Name, Katalogeintrag und die Felder, die das Bild bedeckt."""
    liste = []
    for objekt in szene.get("objekte", []):
        angabe = katalog.get(objekt.get("moebel", ""))
        if not angabe or "feld" not in objekt:
            continue
        dx, dy = objekt.get("versatz", [0, 0])
        mass = objekt.get("massstab", 1)
        x0, y0 = objekt["feld"][0] * KACHEL + dx, objekt["feld"][1] * KACHEL + dy
        x1, y1 = x0 + angabe["breite"] * mass, y0 + angabe["hoehe"] * mass
        felder = {
            (x, y)
            for x in range(int(x0 // KACHEL), int((x1 - 1) // KACHEL) + 1)
            for y in range(int(y0 // KACHEL), int((y1 - 1) // KACHEL) + 1)
        }
        liste.append((objekt["moebel"], angabe, felder))
    return liste


def ist_weg(szene: dict, zeilen: list[str], feld: Feld, bilder: list) -> bool:
    """Ob auf dem Feld ein Weg zu sehen ist: Wegboden oder ein Bild aus WEGARTEN."""
    x, y = feld
    if not (0 <= y < len(zeilen) and 0 <= x < len(zeilen[y])):
        return False
    zeichen = zeilen[y][x]
    grund = szene.get("boden", "")
    art = grund if zeichen == "." else szene.get("boeden", {}).get(zeichen, "")
    # Ein eigener Boden, der sich von der Fläche der Karte abhebt, ist ein Weg (in der Wüste auch
    # Sand als Trampelpfad); die Fläche selbst nur, wenn sie kein Naturboden ist (Stadtpflaster).
    abgehoben = zeichen != "." and art not in (grund, "hecke")
    if (
        zeichen not in (WAND, WASSER, LEER)
        and art
        and (abgehoben or art not in NATURBOEDEN)
        and not art.startswith("wasser")
    ):
        return True
    return any(angabe.get("art") in WEGARTEN and feld in felder for _, angabe, felder in bilder)


def einwaerts(feld: Feld, breite: int, hoehe: int) -> Feld:
    """Richtung vom Rand zur Kartenmitte (für den nächstgelegenen Rand)."""
    x, y = feld
    abstaende = {(1, 0): x, (-1, 0): breite - 1 - x, (0, 1): y, (0, -1): hoehe - 1 - y}
    return min(abstaende, key=lambda r: abstaende[r])


def in_schlucht(zeilen: list[str], feld: Feld, richtung: Feld) -> bool:
    """Ob der Randübergang in einem Gang zwischen Felswänden liegt (Canyon, Schlucht).

    Warum: In den Wüstenkarten ist der Talboden Naturboden, aber zwischen den Felswänden als Weg
    zu sehen. Quer zur Richtung zum Rand liegt auf beiden Seiten nach höchstens ``SCHLUCHT``
    Feldern Wand. Beispiel: Felsbogen, Westrand Reihen 19 bis 22 zwischen Fels → True.
    """
    qx, qy = richtung[1], richtung[0]
    for vorzeichen in (1, -1):
        for i in range(1, SCHLUCHT + 1):
            x, y = feld[0] + qx * i * vorzeichen, feld[1] + qy * i * vorzeichen
            if not (0 <= y < len(zeilen) and 0 <= x < len(zeilen[y])):
                return False
            if zeilen[y][x] == WAND:
                break
        else:
            return False
    return True


def ziele_bei(feld: Feld, bilder: list) -> list[tuple[str, dict]]:
    """Bilder auf dem Feld oder in seinen acht Nachbarn, die als Ziel eines Übergangs taugen."""
    nahe = {(feld[0] + dx, feld[1] + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1)}
    return [
        (name, angabe)
        for name, angabe, felder in bilder
        if felder & nahe and (angabe.get("art") in ZIELARTEN or ZIELNAME.search(name))
    ]


def ist_verkehrsziel(name: str, angabe: dict) -> bool:
    """Ob das Ziel nur ein Verkehrsmittel zeigt (Bus, Zug, Boot, Steg, Haltestelle, Bahnsteig)."""
    if re.search(r"gangway|tuer|tür|treppe|tunnel|portal", name, re.I) or REISEZEICHEN.search(name):
        return False
    return angabe.get("art") in VERKEHRSARTEN or bool(VERKEHRSNAME.search(name))


def ist_schiff(szene: dict | None) -> bool:
    """Ob die Szene auf einem Schiff spielt (Deck mit Bordwand, ``ufer: rumpf``)."""
    return bool(szene) and szene.get("ufer") == "rumpf"


def innen_tuer(szene: dict, zeilen: list[str], feld: Feld) -> bool:
    """Innenraum: Auslöser am unteren Rand, darunter Rand der Karte oder Wand (Tür der Südwand)."""
    x, y = feld
    return szene.get("art") == "innen" and (y + 1 >= len(zeilen) or zeilen[y + 1][x] == WAND)


def pruefe_feld(
    szene: dict, zeilen: list[str], feld: Feld, bilder: list, eintrag: dict, szenen: dict
) -> tuple[str, str] | None:
    """Art und Grund des Befunds eines Übergangsfelds, sonst None."""
    hoehe, breite = len(zeilen), max(len(z) for z in zeilen)
    x, y = feld
    if ist_schiff(szene):
        return "fahrzeug", "Übergang auf dem Schiff über eine Bodenstelle (Kapitän ansprechen oder „Ansehen“)"
    ziel = szenen.get((eintrag.get("ziel") or {}).get("karte", ""))
    ziele = ziele_bei(feld, bilder)
    if ist_schiff(ziel) and not any(a.get("art") in SCHIFFSZIEL or "gangway" in n.lower() for n, a in ziele):
        return "falsches_ziel", "führt aufs Schiff, am Auslöser steht keine Gangway, kein Steg, kein Boot"
    durchgaenge = [(n, a) for n, a in ziele if not ist_verkehrsziel(n, a)]
    am_rand = min(x, y, breite - 1 - x, hoehe - 1 - y) <= RANDABSTAND
    if am_rand:
        if innen_tuer(szene, zeilen, feld) or durchgaenge:
            return None
        dx, dy = einwaerts(feld, breite, hoehe)
        weg = [(x + dx * i, y + dy * i) for i in range(WEGLAENGE + 1)]
        if all(ist_weg(szene, zeilen, f, bilder) for f in weg) or in_schlucht(zeilen, feld, (dx, dy)):
            return None
        return "rand", "kein Weg zum Rand (Boden am Auslöser und davor ist Naturboden)"
    if durchgaenge:
        return None
    if ziele:
        namen = ", ".join(sorted({n for n, _ in ziele}))
        return "verkehrsmittel", f"nur Verkehrsmittel daneben ({namen}): Fahrplan oder Seemann ansprechen"
    return "ohne_ziel", "kein sichtbares Ziel (Tür, Tor, Treppe, Gangway …) auf dem Feld oder daneben"


def erzaehlzeilen(dialog: str | None) -> list[str]:
    """Zeilen des Erzählers im Knoten „datei.knoten“. Beispiel: „crossroads-aussen.weg_pinewood“ → eine."""
    datei, _, knoten = (dialog or "").partition(".")
    pfad = INHALTE / "dialoge" / "de" / f"{datei}.ink"
    if not knoten or not pfad.exists():
        return []
    teile = re.split(rf"^===\s*{re.escape(knoten)}\s*===\s*$", pfad.read_text(encoding="utf-8"), flags=re.M)
    zeilen = re.split(r"^===", teile[1], flags=re.M)[0].splitlines() if len(teile) > 1 else []
    return [z for z in zeilen if ERZAEHLT in z and not z.strip().startswith("//")]


def falsche_richtung(zeilen: list[str], feld: Feld, breite: int, hoehe: int) -> str | None:
    """Himmelsrichtung in den Erzählzeilen eines Randübergangs, die nicht zu seiner Seite passt, sonst None.

    Beispiel: „Die Straße führt nach Norden zum See.“ am rechten Rand → "Norden". Sonderfall: Übergang im
    Inneren der Karte → None. Reden der Figuren zählen nicht (sie können einen anderen Weg meinen).
    """
    x, y = feld
    if min(x, y, breite - 1 - x, hoehe - 1 - y) > RANDABSTAND:
        return None
    seite = einwaerts(feld, breite, hoehe)
    genannt = [r for z in zeilen for r in RICHTUNG.findall(z)]
    return next((r for r in genannt if RANDSEITE[r] != seite), None)


def pruefe_szene(name: str, szene: dict, katalog: dict, namen: dict[str, dict], szenen: dict) -> list[Befund]:
    """Befunde einer Szene; je Auslöser über mehrere Felder genügt ein erkennbares Feld."""
    zeilen = szene.get("raster", [])
    if not zeilen:
        return []
    bilder = objektfelder(szene, katalog)
    gruppen: dict[str, list[Feld]] = {}
    for a in szene.get("ausloeser", []):
        if a["name"] in namen:
            gruppen.setdefault(a["name"], []).append((a["feld"][0], a["feld"][1]))
    befunde = []
    for ausloeser, felder in sorted(gruppen.items()):
        innen = szene.get("art") == "innen"  # dort meint die Richtung den Blick aus dem Fenster
        erzaehlt = [] if innen else erzaehlzeilen(namen[ausloeser].get("dialog"))
        if richtung := falsche_richtung(erzaehlt, felder[0], max(map(len, zeilen)), len(zeilen)):
            grund = f"der Text sagt „nach {richtung}“, der Übergang liegt an einem anderen Rand"
            befunde.append(Befund(name, ausloeser, felder[0], "richtung", grund))
        ergebnisse = [pruefe_feld(szene, zeilen, f, bilder, namen[ausloeser], szenen) for f in felder]
        if any(e is None for e in ergebnisse):
            continue
        art, grund = ergebnisse[0]
        befunde.append(Befund(name, ausloeser, felder[0], art, grund))
    return befunde


def alle_befunde(nur: list[str] | None = None) -> list[Befund]:
    """Alle Szenen (oder die genannten), ohne Filter nach GEPRUEFT."""
    katalog, namen = lade_moebel(), uebergaenge()
    pfade = sorted((INHALTE / "szenen").glob("*.json"))
    alle = {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in pfade}
    grund = {s["karte"]: s for n, s in alle.items() if s.get("karte") and not n.count("-") > 2}
    szenen = {s.get("karte", ""): grund.get(s.get("karte", ""), s) for s in alle.values()}
    befunde = []
    for name, szene in alle.items():
        if nur and name not in nur:
            continue
        befunde += pruefe_szene(name, szene, katalog, namen.get(szene.get("karte", ""), {}), szenen)
    return befunde


def befunde(nur: list[str] | None = None) -> list[Befund]:
    """Offene Befunde (ohne die geprüften)."""
    return [b for b in alle_befunde(nur) if b.schluessel not in GEPRUEFT]


def main(argv: list[str]) -> int:
    """Befunde ausgeben; mit ``--alle`` auch die geprüften."""
    alle = "--alle" in argv
    nur = [a for a in argv if not a.startswith("--")] or None
    liste = alle_befunde(nur)
    offen = [b for b in liste if b.schluessel not in GEPRUEFT]
    for b in liste if alle else offen:
        zusatz = f"  [geprüft: {GEPRUEFT[b.schluessel]}]" if b.schluessel in GEPRUEFT else ""
        print(f"{b}{zusatz}")
    print(f"{len(offen)} offen, {len(liste) - len(offen)} geprüft")
    return 1 if offen else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
