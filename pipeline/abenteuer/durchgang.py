"""Übergänge decken ihren ganzen Durchgang: Luke, Treppe, Tür, Wegbreite am Rand, Lücke in der Wand.

Warum: Der Autor kam beim ersten Spielen (10.11.2026) kaum durch Übergänge. Viele Durchgänge sind
breiter als ihr Auslöser: Die Luke im Dachboden ist zwei Kacheln breit, der Auslöser lag nur auf
einer; ein Spieler tritt aber auf irgendeine Kachel der Luke. Ein Übergang löst in der App nur
aus, wenn der Held AUF einer Kachel des Auslösers steht (oberwelt/ausloeserebene.ts).

Regeln je Übergang (Auslöser mit ``art: uebergang`` in orte.json):
1. Kein Feld des Auslösers ist gesperrt (Wand, Wasser, Möbel mit Kollision).
2. Liegt er unter einer Treppe, Luke oder Leiter, trägt jede begehbare Kachel dieses Möbels den
   Auslöser (man betritt sie irgendwo). Unter Tür, Steg, Brücke oder Fußmatte trägt ihn jede
   begehbare Kachel der Reihen des Möbels, in denen er liegt (oder jede der Spalten: ein Steg, den
   man von der Seite betritt).
3. Liegt er am Kartenrand, trägt ihn die ganze begehbare Strecke des Rands, in der er liegt (die
   volle Breite des Wegs oder der Straße).
4. Liegt er in einer Lücke der Wand (links und rechts Wand, höchstens LUECKE_MAX Kacheln, auf einer
   Seite zu, auf der anderen ein breiterer Raum: die Schwelle einer Tür), trägt ihn die ganze Lücke; ebenso
   senkrecht.

5. Führt er in ein Gebäude, liegt er genau an der Tür des Gebäudebilds (Befund des Autors: Er
   ging am Clubhaus vorbei und stand plötzlich drinnen). Das Möbel nennt die Felder vor oder in
   seiner Tür in ``tuer`` (Spalte, Reihe ab der linken oberen Kachel des ungeskalierten Bildes;
   mit ``massstab`` am gesetzten Gebäude umgerechnet, objektmassstab.py); der Auslöser liegt auf
   genau diesen Feldern. Gebäude mit Veranda oder Stufen lassen den Weg zur Tür in
   ihrer ``maske`` frei. Übergänge an Gebäuden ohne ``tuer`` listet ``tueren_ohne_angabe`` zur
   Sichtprüfung.

Mehrere Felder bekommt ein Auslöser in der Szene durch mehrere Einträge gleichen Namens; der
Kartenbau schreibt je Feld ein Objekt, die App nimmt für die Ankunft das erste.
Aufruf über ``python -m pipeline.abenteuer.uebergaenge``.
"""

import json
import re

from pipeline.abenteuer.bauweisen import im_loch
from pipeline.abenteuer.kartenbau import GESPERRT, INHALTE, WAND, K, platziere, raster
from pipeline.abenteuer.kollisionfein import hat_fein, hat_feine_moebel, kacheln_aus, sperrzellen
from pipeline.abenteuer.kollisionspinsel import wende_an
from pipeline.abenteuer.maske import maskenfelder
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.objektmassstab import skalierte_tuerfelder

# Möbel, durch die man geht: nach ``art`` oder nach dem Namen.
DURCHGANGSART = {"tuer", "treppe", "luke", "leiter", "steg", "bruecke"}
DURCHGANGSNAME = re.compile(r"treppe|luke|tuer|leiter|steg|bruecke|fussmatte|rampe", re.I)
# Breiteste Lücke in einer Wand, die noch als Tür gilt (darüber ist es ein Raum).
# Möbel, die man auf jeder Kachel betritt (nicht nur in einer Reihe).
GANZ = re.compile(r"treppe|luke|leiter", re.I)
LUECKE_MAX = 4
Feld = tuple[int, int]


def gesperrte_felder(zeilen: list[str], gesetzt: list[dict], szene: dict | None = None) -> set[Feld]:
    """Alle gesperrten Kacheln: Raster (Wand, Wasser, Leere) und Möbel mit Kollision.

    Wie app/src/abenteuer/oberwelt/begehbar.ts: Ein Möbel sperrt jede Kachel, die seine
    Sperrfläche in Pixeln berührt (ein Feinschub von 8 Pixeln sperrt die Nachbarkachel mit). Mit
    ``szene`` gelten auch die gemalten Sperren und Freigaben (kollisionspinsel.py).
    Kollision fein (kollisionfein.py): Mit feinen Sperren, Freigaben oder Möbelmasken rechnet sie
    in Zellen; gesperrt ist jede Kachel mit einer gesperrten Zelle (der Held stünde mittig darauf).
    """
    if hat_fein(szene or {}) or hat_feine_moebel(gesetzt):
        return kacheln_aus(sperrzellen(zeilen, gesetzt, szene or {}))
    gesperrt = {(x, y) for y, zeile in enumerate(zeilen) for x, z in enumerate(zeile) if z in GESPERRT}
    for s in gesetzt:
        if not s["kollision"]:
            continue
        for a, b in maskenfelder(s):
            x0, y0 = s["x"] + a * K, s["y"] + b * K
            for x in range(x0 // K, (x0 + K - 1) // K + 1):
                for y in range(y0 // K, (y0 + K - 1) // K + 1):
                    gesperrt.add((x, y))
    return gesperrt if szene is None else wende_an(gesperrt, szene)


def _flaeche(stueck: dict) -> set[Feld]:
    """Die Kacheln, die das Bild eines Möbels berührt."""
    return {
        (x, y)
        for x in range(stueck["x"] // K, (stueck["x"] + stueck["breite"] - 1) // K + 1)
        for y in range(stueck["y"] // K, (stueck["y"] + stueck["hoehe"] - 1) // K + 1)
    }


def _strecke(frei, feld: Feld, dx: int, dy: int) -> list[Feld]:
    """Die zusammenhängende begehbare Strecke durch ``feld`` in Richtung ±(dx, dy)."""
    strecke = [feld]
    for vz in (1, -1):
        x, y = feld[0] + vz * dx, feld[1] + vz * dy
        while frei(x, y):
            strecke.append((x, y))
            x, y = x + vz * dx, y + vz * dy
    return sorted(strecke)


def _tuerluecke(zeilen: list[str], frei, feld: Feld, dx: int, dy: int) -> list[Feld]:
    """Die Lücke in einer Wand, in der ``feld`` liegt (Regel 4), sonst eine leere Liste.

    Schwelle einer Tür: beide Enden der Strecke sind Wand, auf einer Seite ist alles zu, auf der
    anderen liegt ein Raum, der breiter ist als die Lücke. Ohne die letzte Bedingung wäre jede
    Reihe eines schmalen Raums oder die Spalte neben einer Wand eine „Lücke“.
    """
    strecke = _strecke(frei, feld, dx, dy)
    (ax, ay), (ex, ey) = strecke[0], strecke[-1]
    enden = ((ax - dx, ay - dy), (ex + dx, ey + dy))
    hoehe, breite = len(zeilen), len(zeilen[0])
    wand = all(0 <= q < breite and 0 <= p < hoehe and zeilen[p][q] == WAND for q, p in enden)
    if not wand or len(strecke) > LUECKE_MAX:
        return []
    for vz in (1, -1):
        zu = all(not frei(q + vz * dy, p + vz * dx) for q, p in strecke)
        offen = all(frei(q - vz * dy, p - vz * dx) for q, p in (enden[0], *strecke, enden[1]))
        if zu and offen:
            return strecke
    return []


def _fehlend_im_moebel(felder: set[Feld], flaeche: set[Feld], frei, ganz: bool) -> set[Feld]:
    """Begehbare Kacheln eines Durchgangsmöbels ohne Auslöser: bei ``ganz`` alle, sonst ganze
    Reihen oder ganze Spalten."""
    if ganz:
        return {f for f in flaeche if frei(*f)} - felder
    reihen = {(x, y) for x, y in flaeche if frei(x, y) and any(fy == y for _, fy in felder & flaeche)}
    spalten = {(x, y) for x, y in flaeche if frei(x, y) and any(fx == x for fx, _ in felder & flaeche)}
    return min(reihen - felder, spalten - felder, key=len)


def fehlende_felder(szene: dict, name: str, moebel: dict) -> tuple[set[Feld], set[Feld]]:
    """(gesperrte Felder des Auslösers, begehbare Felder des Durchgangs ohne Auslöser).

    Beispiel: Dachboden, „treppe“ nur auf (1, 4), Luke auf (1..2, 3..5) → fehlt (2, 4).
    """
    zeilen = raster(szene)
    gesetzt, _ = platziere(szene, moebel)
    gesperrt = gesperrte_felder(zeilen, gesetzt, szene)
    hoehe, breite = len(zeilen), len(zeilen[0])

    def frei(x: int, y: int) -> bool:
        return 0 <= x < breite and 0 <= y < hoehe and (x, y) not in gesperrt

    felder = {tuple(a["feld"]) for a in szene.get("ausloeser", []) if a["name"] == name}
    fehlt: set[Feld] = set()
    # Eine Treppe im Freien, die über den Kartenrand hinausführt (alter Hafen, Aufgang zum Campus),
    # ist ein Weg: Der Übergang liegt auf der Randreihe, dafür gilt die Wegbreite am Rand.
    am_rand = all(x in (0, breite - 1) or y in (0, hoehe - 1) for x, y in felder)
    for s in gesetzt:
        art = moebel.get(s["name"], {}).get("art")
        durchgang = art in DURCHGANGSART or DURCHGANGSNAME.search(s["name"])
        # Eine Treppe unter dem Boden eines Treppenlochs ist nur Bild; man betritt das Loch über
        # den Auslöser, auf dem Absatz davor kommt man an (bauweisen.im_loch, Zimmer 16.11.2026).
        if durchgang and not s["kollision"] and felder & _flaeche(s) and not im_loch(s, zeilen):
            ganz = bool(GANZ.search(f"{art} {s['name']}")) and not am_rand
            fehlt |= _fehlend_im_moebel(felder, _flaeche(s), frei, ganz)
    for x, y in felder:
        if x in (0, breite - 1):
            fehlt |= set(_strecke(frei, (x, y), 0, 1)) - felder
        if y in (0, hoehe - 1):
            fehlt |= set(_strecke(frei, (x, y), 1, 0)) - felder
        for dx, dy in ((1, 0), (0, 1)):
            fehlt |= set(_tuerluecke(zeilen, frei, (x, y), dx, dy)) - felder
    betretbar = betretbare_kacheln(zeilen, gesetzt, szene) if not all(frei(*f) for f in felder) else set()
    return {f for f in felder if not frei(*f) and f not in betretbar}, fehlt


def betretbare_kacheln(zeilen: list[str], gesetzt: list[dict], szene: dict) -> set[Feld]:
    """Kacheln, auf denen der Fußkörper des Helden (12 × 4 px) stehen kann, obwohl die Kachel nach der
    Ganzkachel-Regel als gesperrt gilt (Kollision fein, 4-px-Zellen). Warum: Der Autor baut
    Treppenlöcher mit fein gesetzten Geländerkanten (Karteneditor, 16.11.2026); der Held passt
    hinein, und ein Übergang löst aus, sobald seine Mitte auf dem Auslöser steht.
    Ohne feine Felder gibt es keine solchen Kacheln (leere Menge)."""
    if not (hat_fein(szene) or hat_feine_moebel(gesetzt)):
        return set()
    from pipeline.abenteuer.engstelle import HELD, mittenkachel, stellplaetze
    from pipeline.abenteuer.kollisionfein import Z

    breite, hoehe = len(zeilen[0]) * Z, len(zeilen) * Z
    frei = stellplaetze(sperrzellen(zeilen, gesetzt, szene), breite, hoehe, HELD)
    return {mittenkachel(x, y, HELD) for y in range(hoehe) for x in range(breite) if frei[y * breite + x]}


def tuerbefund(szene: dict, name: str, moebel: dict) -> str | None:
    """Regel 5: Befund, wenn der Auslöser an einem Gebäude mit ``tuer`` nicht genau an der Tür liegt.

    Ein Gebäude gehört zum Auslöser, wenn ein Auslöserfeld in seinem Bild, in der Reihe darunter
    oder auf einem seiner Türfelder liegt. Beispiel: Schule auf (39, 0) mit ``tuer``
    [[8, 20], [9, 20]] → der Auslöser „schule“ liegt auf (47, 20) und (48, 20). Steht das Gebäude
    mit ``massstab`` auf der Karte, gelten die umgerechneten Türfelder (``_tuerfelder``).
    """
    felder = {tuple(a["feld"]) for a in szene.get("ausloeser", []) if a["name"] == name}
    for s in platziere(szene, moebel)[0]:
        tuer = moebel.get(s["name"], {}).get("tuer")
        if not tuer:
            continue
        erwartet = _tuerfelder(s, moebel)
        nah = _flaeche(s) | {(x, y + 1) for x, y in _flaeche(s)} | erwartet
        if felder & nah and felder != erwartet:
            return f"liegt nicht an der Tür von {s['name']}: {sorted(felder)} statt {sorted(erwartet)}"
    return None


def tueren_ohne_angabe(alle: dict[str, dict], liste: list[dict]) -> list[str]:
    """Übergänge von draußen in einen Innenraum, deren Gebäude keine ``tuer`` nennt (Sichtprüfung)."""
    from pipeline.abenteuer.uebergaenge import rand, regel_fuer

    moebel = lade_moebel()
    offen = []
    for karte, szene in alle.items():
        for name in sorted({a["name"] for a in szene.get("ausloeser", [])}):
            regel = regel_fuer(liste, karte, name)
            ziel = alle.get((regel or {}).get("ziel", {}).get("karte", ""))
            if not regel or regel.get("art") != "uebergang" or not ziel or szene.get("art") == "innen":
                continue
            felder = {tuple(a["feld"]) for a in szene["ausloeser"] if a["name"] == name}
            if ziel.get("art") != "innen" or any(rand(szene, f) for f in felder):
                continue
            gesetzt = platziere(szene, moebel)[0]
            if not any(
                moebel.get(s["name"], {}).get("tuer") and felder & _tuerfelder(s, moebel) for s in gesetzt
            ):
                offen.append(f"{karte} {name} {sorted(felder)}")
    return offen


def _tuerfelder(stueck: dict, moebel: dict) -> set[Feld]:
    """Die Türfelder eines gesetzten Möbels in Kartenkoordinaten.

    ``tuer`` nennt Felder des ungeskalierten Bildes; mit ``massstab`` am Stück rechnet
    ``objektmassstab.skalierte_tuerfelder`` sie um. Beispiel: Kantine Ironwood auf (56, 0) mit 1.7,
    ``tuer`` [[7, 10], [8, 10]] → (68, 17), (69, 17), (70, 17); ohne Maßstab (63, 10), (64, 10).
    """
    x0, y0 = stueck["x"] // K, stueck["y"] // K
    angabe = moebel[stueck["name"]]
    return {(x0 + a, y0 + b) for a, b in skalierte_tuerfelder(angabe["tuer"], angabe, stueck)}


def alle_fassungen(grund: dict[str, dict]) -> list[tuple[str, dict]]:
    """(Name für den Befund, Szene) für jede Grundkarte und jeden Zustand aus orte.json.

    Die Paarprüfung in ``uebergaenge`` braucht nur die Grundkarten; ein Durchgang muss aber in
    jeder Fassung stimmen, die ein Spieler betritt (Dachboden ohne Brett, Wohnzimmer ausgepackt).
    """
    orte = json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))["orte"]
    zustaende = {d for o in orte for k in o["karten"] for d in k.get("zustaende", {}).values()}
    fassungen = list(grund.items())
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        if szene.get("datei") in zustaende:
            fassungen.append((f"{szene['karte']} ({pfad.stem})", szene))
    return fassungen


def pruefe_durchgaenge(alle: dict[str, dict], liste: list[dict]) -> list[str]:
    """Befunde aller Karten: gesperrte Auslöserfelder und Durchgänge, die breiter sind als ihr
    Auslöser. ``alle`` und ``liste`` wie in ``uebergaenge.pruefe``."""
    from pipeline.abenteuer.uebergaenge import regel_fuer

    moebel = lade_moebel()
    befunde = []
    for marke, szene in alle_fassungen(alle):
        karte = szene["karte"]
        for name in sorted({a["name"] for a in szene.get("ausloeser", [])}):
            regel = regel_fuer(liste, karte, name)
            if not regel or regel.get("art") != "uebergang":
                continue
            zu, fehlt = fehlende_felder(szene, name, moebel)
            if tuer := tuerbefund(szene, name, moebel):
                befunde.append(f"{marke} {name}: {tuer}")
            if zu:
                befunde.append(f"{marke} {name}: Feld {sorted(zu)} ist gesperrt")
            if fehlt:
                befunde.append(
                    f"{marke} {name}: Durchgang breiter als der Auslöser, es fehlt {sorted(fehlt)}"
                )
    return befunde
