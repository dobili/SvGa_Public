"""Schneeflächen der Gebäude aus ihren Bauteilen ableiten und prüfen (Fotos des Autors 9.12.2026).

Warum: Ohne Katalogangabe ``dach`` suchte winter.py den Dachschnee je Spalte bis zur ersten dunklen Linie;
auf hellen Fassaden lief er als Schleier über Wand, Türme und Portal. Die Regel des Autors: Schnee nur auf
Flächen, die zum Himmel zeigen. Die Bauteile (katalog_korrekturen/bauteile.json, von Claude am
vergrößerten Bild bestimmt, Regel 7a) kennen die Dachflächen schon; daraus werden Schneeflächen
[x0, y0, x1, y1] in Spielpixeln: jedes ``dach``-Rechteck ohne die Rechtecke von Schild, Fenster, Tür und
Sonstigem (Uhr, Werbefigur), die im Dach sitzen. Wo das nicht reicht (Giebelfront der Kirche), stehen die
Flächen von Hand in ``HAND``; Markisen bleiben ohne Schnee.

Aufruf:
  python -m pipeline.abenteuer.schneeflaechen_bau            # Gebäude der Winterkarten ohne ``dach``
  python -m pipeline.abenteuer.schneeflaechen_bau NAME … --schreiben   # Flächen in den Katalog schreiben
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

WURZEL = Path(__file__).resolve().parents[2]
INHALTE = WURZEL / "inhalte" / "abenteuer"
SCHNEE_TYPEN = ("dach",)
AUSSPAREN = ("schild", "fenster", "tuer", "sonstiges", "schornstein")
# Dächer, deren Schnee je Pixel am Bild bestimmt ist (Warum: Rechtecke um Aufbauten blieben frei, unter
# Traufen fehlte Schnee; Deckungsprüfung 22.12.2026). Gilt vor HAND, GIEBEL und den Bauteilen.
PIXELDATEI = INHALTE / "katalog_korrekturen" / "schneeflaechen_pixel.json"
PIXELGENAU: dict[str, list] = {
    name: gruppe["dach"]
    for gruppe in json.loads(PIXELDATEI.read_text(encoding="utf-8"))["daecher"]
    for name in gruppe["namen"]
}
# Von Claude am vergrößerten Bild bestimmt, wo die Bauteile nicht reichen
HAND: dict[str, list[list[int]]] = {
    # Kirche Ironwood: braune Dachflächen links und rechts des Giebels bis zur Giebelkante (gestuft je
    # 4 Pixel), ohne Turmspitze mit Kreuz (x 36 bis 44) und ohne die senkrechte Giebelfront mit Rosette
    # Wärterhaus am Kanal: Dachfirst, links und rechts die Dachschrägen, nicht die Giebelfront mit Fenster
    "wr12WaerterhausVernagelt": [[16, 1, 32, 14], [6, 8, 16, 22], [32, 8, 42, 22]],
    # Fabrikruine: kein Dach mehr, also kein Dachschnee (Leerliste: keine Fläche)
    "wr12Fabrikruine": [],
    # Summit City und Hochebene (Fund D11, 22.12.2026: Schnee über Fenstern und Wänden). Die Giebelfront
    # schneidet GIEBEL aus; Schornsteine, Maschinenraum der Talstation und Balkon bleiben frei.
    "pw7Campbude": [[0, 4, 80, 47]],
    "sc7FerienhuetteB": [[0, 8, 58, 44], [58, 24, 63, 44], [63, 8, 80, 44]],
    "pw21BlockhuetteRot": [[0, 8, 67, 46], [0, 46, 72, 60]],
    "sc01Stadel": [[3, 0, 77, 71]],
    "gcFaehrhausHolz": [[0, 3, 80, 76]],
    "sc7Talstation": [[0, 4, 40, 57], [88, 4, 128, 57], [40, 5, 88, 8]],
    "sc8Stall": [[0, 0, 160, 93]],
    # Diese beiden Dächer zeigten im Schnee schon ihren dunklen Rand; die Flächen lassen ihn stehen
    "hb7TurnhalleBogendach": [[20, 16, 139, 21], [19, 21, 141, 33], [18, 33, 142, 95]],
    "cp8Schuppen": [[8, 2, 88, 62]],
    "hb7Schule": [
        [156, 4, 228, 24],
        [7, 24, 76, 188],
        [100, 24, 278, 188],
        [302, 24, 377, 188],
        [76, 45, 100, 188],
        [278, 24, 302, 49],
        [278, 73, 302, 188],
    ],
    "iw5Kirche": [
        [8, 4, 36, 56],
        [44, 4, 72, 56],
        [8, 56, 34, 60],
        [46, 56, 72, 60],
        [8, 60, 31, 64],
        [49, 60, 72, 64],
        [8, 64, 27, 68],
        [53, 64, 72, 68],
        [8, 68, 24, 72],
        [56, 68, 72, 72],
        [8, 72, 21, 76],
        [59, 72, 72, 76],
        [8, 76, 17, 80],
        [63, 76, 72, 80],
        [8, 80, 14, 84],
        [66, 80, 72, 84],
    ],
}

# Giebel zur Kamera (Spitze x, Spitze y, links, rechts, unten): die senkrechte Giebelfront im Dachrechteck
# bekommt keinen Schnee. Von Claude am vergrößerten Bild bestimmt; Häuser mit gleichem Bild teilen ihn.
SCHUPPENGIEBEL = (24, 26, 0, 48, 36)
FARMHAUS2 = (52, 74, 10, 96, 112)
# Schuppen in Lockport (rot, blau, Bootsschuppen): gleiche Vorlage, Spitze der Giebelleiste bei y 28, unten
# bei y 44 über die ganze Breite (Befund des Autors 10.12.2026, Nr. 42: Schnee auf der Giebelfront)
LOCKPORTSCHUPPEN = (24, 28, 0, 48, 44)
GIEBEL: dict[str, tuple[int, int, int, int, int]] = {
    "ld14BlockhuetteGruen": (40, 28, 4, 76, 56),
    "ld14BlockhuetteKamin": (34, 26, 4, 64, 54),
    "ld20Dorfbaeckerei": (56, 36, 8, 104, 88),
    "iw5Kesselhaus": (40, 104, -4, 84, 124),
    "wc5Gartenhaus": SCHUPPENGIEBEL,
    "wc5GartenhausB": SCHUPPENGIEBEL,
    "ld14HausGruen": FARMHAUS2,
    "mf4BauernhausBreit": FARMHAUS2,
    "mf8FlohmarktHof": FARMHAUS2,
    "pd10WerkGruen": FARMHAUS2,
    # Summit City (Fund D11, 22.12.2026), gleiche Bilder wie die Häuser oben
    "sc8HofBreit": FARMHAUS2,
    "rv5Schuppen": SCHUPPENGIEBEL,
    # Summit City und Hochebene, Dachkante je Bild am vergrößerten Bild bestimmt
    "pw7Campbude": (40, 27, 0, 80, 47),
    "pw21BlockhuetteRot": (37, 33, 0, 74, 60),
    "sc01Stadel": (39, 43, 4, 74, 71),
    "gcFaehrhausHolz": (40, 45, 3, 77, 76),
    "sc7Talstation": (64, 20, 0, 128, 57),
    "hb7Schule": (191, 160, 131, 251, 198),
    "ld14SchuppenRot": LOCKPORTSCHUPPEN,
    "ld14SchuppenBlau": LOCKPORTSCHUPPEN,
    "ld14Bootsschuppen": LOCKPORTSCHUPPEN,
}
GIEBEL_STUFE = 2  # Höhe der Stufen, mit denen das Dreieck aus den Rechtecken geschnitten wird

# Farmhaus 1 (Bauernhaus, Lockport blau, Port Delacroix grün, gleiche Vorlage). Befund des Autors
# 10.12.2026, Nr. 42: Der Seitenflügel bekam Schnee als Rechteck bis y 118, darunter lag aber schon seine
# Vorderwand (die Traufe fällt schräg von x 56, y 110 nach x 4, y 129), links blieb ein Streifen Dach frei;
# unter dem Hauptdach lag Schnee auf dem kleinen Holzgiebel über dem Fenster. Von Claude am vergrößerten
# Bild bestimmt: Traufe des Flügels als Gerade, Giebel als Dreieck.
FARMHAUS1 = ("mf4Bauernhaus", "ld14HausBlau", "pd10HausGruen", "sc8Hof")
FARMHAUS1_HAUPTDACH = [52, 12, 126, 93]
FARMHAUS1_GIEBEL = (88, 82, 60, 116, 93)
FARMHAUS1_FLUEGEL = (2, 58, 56)  # links, rechts, oben
FARMHAUS1_TRAUFE = (4, 129, 0.37)  # x, y an der linken Ecke, Anstieg nach rechts je Pixel

Rechteck = list[int]


def ohne_giebel(flaechen: list[Rechteck], giebel: tuple[int, int, int, int, int]) -> list[Rechteck]:
    """Das Giebeldreieck in Stufen aus den Flächen schneiden. Beispiel Schuppen: unter der Spitze (24, 26)
    wird jede Stufe breiter, bis sie bei y 36 von x 0 bis 48 reicht."""
    sx, sy, links, rechts, unten = giebel
    for y in range(sy, unten, GIEBEL_STUFE):
        anteil = (y + GIEBEL_STUFE - sy) / (unten - sy)
        loch = [round(sx - (sx - links) * anteil), y, round(sx + (rechts - sx) * anteil), y + GIEBEL_STUFE]
        flaechen = [teil for f in flaechen for teil in ohne(f, loch)]
    return flaechen


def ohne(rechteck: Rechteck, loch: Rechteck) -> list[Rechteck]:
    """Rechteck ohne ein anderes, als bis zu vier Teile. Beispiel: [0,0,10,10] ohne [4,4,6,6] → 4 Teile."""
    x0, y0, x1, y1 = rechteck
    a0, b0, a1, b1 = loch
    if a1 <= x0 or a0 >= x1 or b1 <= y0 or b0 >= y1:
        return [rechteck]
    teile = [
        [x0, y0, x1, b0],
        [x0, b1, x1, y1],
        [x0, max(y0, b0), a0, min(y1, b1)],
        [a1, max(y0, b0), x1, min(y1, b1)],
    ]
    return [t for t in teile if t[2] > t[0] and t[3] > t[1]]


def flaechen_aus_bauteilen(teile: list[dict]) -> list[Rechteck]:
    """Dachrechtecke ohne Schilder, Fenster, Türen und Sonstiges darin."""
    flaechen = [list(t["rahmen"]) for t in teile if t["typ"] in SCHNEE_TYPEN]
    for loch in (t["rahmen"] for t in teile if t["typ"] in AUSSPAREN):
        flaechen = [teil for f in flaechen for teil in ohne(f, loch)]
    return flaechen


WANDANTEIL = 0.8  # die häufigsten Wandfarben, die zusammen so viel der Wandfläche ausmachen
WAND_TYPEN = ("wand",)


def wandfarben(bild, teile: list[dict]) -> set[tuple[int, int, int]]:
    """Die häufigsten Farben der Wandflächen: Pixel in diesen Farben liegen im Dachrechteck auf einer
    senkrechten Giebelfront (Blockhütte: Holz im Giebel wie an der Wand) und bekommen keinen Schnee."""
    zaehlung: dict[tuple[int, int, int], int] = {}
    p = bild.load()
    for t in teile:
        if t["typ"] not in WAND_TYPEN:
            continue
        x0, y0, x1, y1 = t["rahmen"]
        for y in range(max(0, y0), min(bild.height, y1)):
            for x in range(max(0, x0), min(bild.width, x1)):
                if p[x, y][3]:
                    zaehlung[p[x, y][:3]] = zaehlung.get(p[x, y][:3], 0) + 1
    gesamt, farben, summe = sum(zaehlung.values()), set(), 0
    for farbe, n in sorted(zaehlung.items(), key=lambda e: -e[1]):
        if summe >= WANDANTEIL * gesamt:
            break
        farben.add(farbe)
        summe += n
    return farben


def zu_rechtecken(maske: list[list[bool]]) -> list[Rechteck]:
    """Maske (Zeilen) als Rechtecke: Läufe je Zeile, gleiche Läufe untereinander zusammengefasst."""
    offen: dict[tuple[int, int], list[int]] = {}
    fertig: list[Rechteck] = []
    for y, zeile in enumerate(maske + [[]]):
        laeufe, x = set(), 0
        while x < len(zeile):
            if zeile[x]:
                anfang = x
                while x < len(zeile) and zeile[x]:
                    x += 1
                laeufe.add((anfang, x))
            x += 1
        for lauf in list(offen):
            if lauf not in laeufe:
                fertig.append(offen.pop(lauf))
        for lauf in laeufe:
            if lauf in offen:
                offen[lauf][3] = y + 1
            else:
                offen[lauf] = [lauf[0], y, lauf[1], y + 1]
    return sorted(fertig, key=lambda r: (r[1], r[0]))


def flaechen_aus_bild(bild, teile: list[dict]) -> list[Rechteck]:
    """Dachrechtecke ohne Aussparungen und ohne Pixel in Wandfarbe, pixelgenau, als Rechtecke."""
    erlaubt = flaechen_aus_bauteilen(teile)
    wand = wandfarben(bild, teile)
    p = bild.load()
    maske = [[False] * bild.width for _ in range(bild.height)]
    for x0, y0, x1, y1 in erlaubt:
        for y in range(max(0, y0), min(bild.height, y1)):
            for x in range(max(0, x0), min(bild.width, x1)):
                maske[y][x] = bool(p[x, y][3]) and p[x, y][:3] not in wand
    return zu_rechtecken(maske)


def farmhaus1() -> list[Rechteck]:
    """Hauptdach ohne Holzgiebel, Seitenflügel in Streifen von 2 Pixeln bis zur schrägen Traufe."""
    flaechen = ohne_giebel([list(FARMHAUS1_HAUPTDACH)], FARMHAUS1_GIEBEL)
    links, rechts, oben = FARMHAUS1_FLUEGEL
    tx, ty, anstieg = FARMHAUS1_TRAUFE
    for x in range(links, rechts, GIEBEL_STUFE):
        flaechen.append([x, oben, x + GIEBEL_STUFE, int(ty - (x + GIEBEL_STUFE / 2 - tx) * anstieg)])
    return flaechen


# Chalets in Summit City: Hauptdach mit Giebelfront, darunter das Vordach mit der kleinen Gaube; Balkon
# und Fenster bleiben frei. Von Claude am vergrößerten Bild bestimmt (Fund D11, 22.12.2026).
CHALET = ("sc8ChaletBlau", "sc8ChaletBraun")
CHALET_HAUPTDACH = [0, 0, 128, 102]
CHALET_GIEBEL = (64, 68, 0, 128, 102)
CHALET_VORDACH = [1, 120, 127, 148]
CHALET_BALKON = [87, 108, 121, 142]
CHALET_GAUBE = (40, 112, 120)  # Mitte, Spitze und Beginn des Vordachs: darüber ragt das Gaubendach heraus
CHALET_GAUBENGIEBEL = (40, 128, 20, 60, 147)


def chalet() -> list[Rechteck]:
    """Hauptdach ohne Giebelfront, Vordach ohne Balkon, Gaube ohne ihre Giebelfront."""
    mitte, spitze, vordach = CHALET_GAUBE
    unten = ohne(list(CHALET_VORDACH), CHALET_BALKON)
    for y in range(spitze, vordach, GIEBEL_STUFE):
        halb = y + GIEBEL_STUFE - spitze  # das Gaubendach fällt mit 45 Grad
        unten.append([mitte - halb, y, mitte + halb, y + GIEBEL_STUFE])
    return ohne_giebel([list(CHALET_HAUPTDACH)], CHALET_GIEBEL) + ohne_giebel(unten, CHALET_GAUBENGIEBEL)


def schneeflaechen(name: str, bauteile: dict) -> list[Rechteck]:
    """Je Pixel (PIXELGENAU), von Hand (HAND, FARMHAUS1, CHALET) oder aus den Bauteilen, ohne Giebelfront (GIEBEL)."""
    if name in PIXELGENAU:
        return list(PIXELGENAU[name])
    if name in FARMHAUS1:
        return farmhaus1()
    if name in CHALET:
        return chalet()
    hand = HAND.get(name)
    flaechen = (
        flaechen_aus_bauteilen(bauteile.get(name, {}).get("bauteile", []))
        if hand is None
        else [list(f) for f in hand]
    )
    return ohne_giebel(flaechen, GIEBEL[name]) if name in GIEBEL else flaechen


def katalog() -> dict:
    eintraege: dict = {}
    for datei in sorted((INHALTE / "moebel").glob("*.json")):
        eintraege.update(json.loads(datei.read_text(encoding="utf-8"))["moebel"])
    return eintraege


def winterkarten() -> list[str]:
    """Szenen, auf denen im Spiel Schnee liegt: jede Fassung einer Karte mit ``winter`` in den
    ``jahreszeit_zustaende`` (orte.json) und Szenen, die selbst ``winter`` tragen.
    Warum (Fund D11, 22.12.2026): Eine feste Liste kannte Summit City und die Hochebene nicht, dort lag
    der Schnee über Fenstern und Wänden. Beispiel: ``summit-city-aussen``, ``riverton-aussen-nachspiel``."""
    orte = json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))["orte"]
    namen = set()
    for karte in (k for ort in orte for k in ort["karten"]):
        verschneit = "winter" in karte.get("jahreszeit_zustaende", {}).values()
        for datei in (karte["datei"], *karte.get("zustaende", {}).values()):
            szene = INHALTE / "szenen" / Path(datei).name
            if verschneit or json.loads(szene.read_text(encoding="utf-8")).get("jahreszeit") == "winter":
                namen.add(szene.stem)
    return sorted(namen)


def gebaeude_ohne_dach() -> list[str]:
    """Gebäude auf Winterkarten ohne Katalogangabe ``dach`` (Dauertest „0 Befunde“)."""
    kat, namen = katalog(), set()
    for szene in winterkarten():
        daten = json.loads((INHALTE / "szenen" / f"{szene}.json").read_text(encoding="utf-8"))
        for o in daten["objekte"]:
            angabe = kat.get(o.get("moebel"), {})
            if angabe.get("art") in ("gebaeude", "haus") and "dach" not in angabe:
                namen.add(o["moebel"])
    return sorted(namen)


def _klammerende(text: str, anfang: int) -> int:
    """Index hinter der Klammer, die die Liste ab ``anfang`` (``[``) schließt."""
    tiefe = 0
    for i in range(anfang, len(text)):
        tiefe += {"[": 1, "]": -1}.get(text[i], 0)
        if tiefe == 0:
            return i + 1
    raise ValueError("Liste ohne Ende")


def schreibe(name: str, flaechen: list[Rechteck] | list[int]) -> None:
    """``dach`` im Katalogeintrag setzen: ersetzen, wenn es schon steht, sonst direkt nach ``hoehe``
    einfügen (als Text, Formatierung der übrigen Zeilen bleibt)."""
    for datei in sorted((INHALTE / "moebel").glob("*.json")):
        text = datei.read_text(encoding="utf-8")
        kopf = f'    "{name}": {{'
        if kopf not in text:
            continue
        anfang = text.index(kopf)
        ende = text.index("\n    }", anfang)
        stelle = text.find('"dach": ', anfang, ende)
        if stelle >= 0:
            liste = stelle + len('"dach": ')
            bis = _klammerende(text, liste) if text[liste] == "[" else min(text.index(",", liste), ende)
            text = text[:liste] + json.dumps(flaechen) + text[bis:]
        else:
            hoehe = text.index('"hoehe":', anfang)
            zeilenende = text.index("\n", hoehe)
            assert text[:zeilenende].endswith(","), f"{name}: Zeile mit hoehe endet nicht mit Komma"
            text = text[:zeilenende] + f'\n      "dach": {json.dumps(flaechen)},' + text[zeilenende:]
        json.loads(text)
        datei.write_text(text, encoding="utf-8")
        return
    raise SystemExit(f"{name}: kein Katalogeintrag")


def main() -> None:
    namen = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not namen:
        for name in gebaeude_ohne_dach():
            print(name)
        return
    bauteile = json.loads((INHALTE / "katalog_korrekturen" / "bauteile.json").read_text(encoding="utf-8"))
    for name in namen:
        flaechen = schneeflaechen(name, bauteile)
        print(name, flaechen)
        if "--schreiben" in sys.argv:
            schreibe(name, flaechen)


if __name__ == "__main__":
    main()
