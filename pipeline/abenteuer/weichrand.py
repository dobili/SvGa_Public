"""Weichrand: Ufer und Wegränder als geglätteter Umriss statt als Rand- und Eckkacheln (braucht Pillow).

Warum: Die Gutachter sahen an 27 Karten Ufer in rechtwinkligen Treppenstufen und an 43 Karten Wege,
die alle zwei, drei Kacheln um eine Kachel springen oder Pfeilspitzen bilden (Kartenblick
24.11.2026, M03 und M04). Die Kacheln von LimeZu können das nicht besser. Dieses Modul malt deshalb
nach dem Kachelbild die Ränder neu: Es nimmt den Umriss jeder Wasser- und Wegfläche, glättet ihn
(randzug.py), füllt ihn und zeichnet den Rand in LimeZus Farben hinein (randmaler.py).

Rolle im Gesamtbild: ``kartenbild.zeichne`` ruft ``weiche_raender`` nach Bodenvariation, Säumen und
Markierung auf, vor dem Winter. Was weich wird, entscheidet für Wasser ``uferart.weich`` (Kaimauern
bleiben Kacheln), für Wege jede Bodenart mit Randkacheln (``rand`` in materialien.json).

Begriffe: „offen“ ist ein Nachbarfeld, in das die Fläche ohne Rand weiterläuft (Steg, anderer
Belag, Fels); „Land“ ein Nachbarfeld, gegen das sie ihren Rand zeigt. Nur Felder am Rand werden neu
gemalt; die Mitte der Fläche bleibt, wie die Kacheln sie gezeichnet haben (Wellen, Körnung).
"""

from collections.abc import Callable
from dataclasses import dataclass, field

from PIL import Image

from pipeline.abenteuer.bodenraster import HOLZ_BOEDEN
from pipeline.abenteuer.furt import furtfelder
from pipeline.abenteuer.kartenbau import WAND, WASSER, K, raster
from pipeline.abenteuer.klippe import (
    HOEHE_STANDARD,
    REIHE_FUSS,
    REIHE_KANTE,
    SPALTEN,
    grasboden,
    klippenfeld,
    strassenzeichen,
    treppenfelder,
)
from pipeline.abenteuer.randmaler import Ringe, landfarbe, maske, ringe, wasserfarbe, wegfarbe
from pipeline.abenteuer.randzug import flaeche, in_rechtecken, randzuege
from pipeline.abenteuer.saum import BUESCHEL_TIEFE, GRUEN
from pipeline.abenteuer.uferart import gezeichnetes_raster, uferart, weich
from pipeline.abenteuer.uferweg import als_wiese, gruenes_ufer

Feld = tuple[int, int]
ACHT = ((0, -1), (1, 0), (0, 1), (-1, 0), (1, 1), (-1, 1), (1, -1), (-1, -1))
# Watt ist dem Namen nach Wasser, im Raster aber ein Boden mit Rand wie Sand oder Erde.
WATT = "wasser_watt"
# Böden, gegen die ein Weg im Grundbild keine Randkacheln zeigt (``_schlicht``). Nur Nadelstreu: An rotem
# Sand, Sumpf und Watt tragen die Wegfelder eigene Ränder und müssen flach neu gemalt werden (Probe
# über alle 190 Kartenbilder, 22.12.2026).
OHNE_RANDKACHEL = frozenset({"nadelstreu"})


@dataclass
class Auftrag:
    """Eine Fläche, deren Rand neu gemalt wird."""

    felder: set[Feld]  # Felder der Fläche (Wasser oder eine Wegart)
    innen: Image.Image  # Kachel der Fläche (Wasser, Erde)
    stil: Callable[[str], str]  # Bodenart des Landes → Stil des Randes („gras“, „boden“, …)
    wasser: bool
    land: dict[Feld, str] = field(default_factory=dict)  # Landfelder am Rand → Bodenart
    offen: set[Feld] = field(default_factory=set)  # Nachbarfelder ohne Rand
    rund: Callable[[tuple[float, float]], bool] | None = None  # Ufer nachrunden (Szenenfeld ufer_rund)
    hart: set[Feld] = field(default_factory=set)  # Felder der Fläche, die Kacheln bleiben
    stirn: set[tuple[Feld, Feld]] = field(default_factory=set)  # feste Kanten (Wegende an der Tür)
    nur_umriss: set[Feld] = field(default_factory=set)  # Land für den Umriss, wird nicht bemalt
    treppen: set[Feld] = field(default_factory=set)  # Treppenfelder im Fels (``_schlicht``)
    furt: set[Feld] = field(default_factory=set)  # Trittsteine im Bach (furt.py)
    gruen: set[Feld] = field(default_factory=set)  # Wasserfelder am Weg mit Grasstreifen (uferweg.py)
    vorher: object = None  # Pixel des Bodens vor den Säumen (``_schlicht``, ``_lose_franse``), sonst None

    def fest(self, feld: Feld, richtung: Feld) -> bool:
        """Ob die Kante des Felds zu diesem Nachbarn bleibt, wo sie ist."""
        nachbar = (feld[0] + richtung[0], feld[1] + richtung[1])
        return feld in self.hart or nachbar not in self.land or (feld, richtung) in self.stirn


def _nachbarn(auftrag: Auftrag, gezeichnet: dict, ist_land: Callable[[str], bool]) -> None:
    """Trägt die Nachbarfelder der Fläche als Land oder offen ein.

    Felder ohne Eintrag in ``gezeichnet`` (Klippe, Felswand, Wandfläche) sind offen: Dort steht die
    Fläche am Fuß der Wand und hat keinen eigenen Rand.
    """
    for x, y in auftrag.felder:
        for dx, dy in ACHT:
            nachbar = (x + dx, y + dy)
            if nachbar in auftrag.felder:
                continue
            art = gezeichnet.get(nachbar, (None, None))[0]
            if art is not None and ist_land(art):
                auftrag.land[nachbar] = art
            else:
                auftrag.offen.add(nachbar)


def wasserauftrag(szene: dict, gezeichnet: dict, kachel_aus: Callable[[str], Image.Image]) -> Auftrag:
    """Der Auftrag für alles Wasser der Szene.

    Eingaben: Szene, ``gezeichnet`` aus ``kartenbild.hintergrund`` (Feld → (Bodenart, Kachel)),
    ``kachel_aus(bodenart)``: die Innenkachel einer Bodenart. Ausgabe: Auftrag; ``hart`` sind die
    Felder an Kaimauern und eigenen Ufern (``uferart.weich``) und die Felder unter einer Brücke
    (Szene „bruecken“, ohne Furten): Dort läuft das Kachelufer gerade unter dem Brückenbild durch.
    Beispiel: Seeufer → Land sind Strand und Gras, offen der Steg; nichts ist hart.
    """
    zeilen, roh, bruecken = gezeichnetes_raster(szene), raster(szene), set(szene.get("bruecken", []))
    felder = {(x, y) for y, zeile in enumerate(zeilen) for x, z in enumerate(zeile) if z == WASSER}
    ufer, furt = szene.get("ufer"), furtfelder(szene)
    auftrag = Auftrag(
        felder=felder,
        innen=kachel_aus(f"wasser_{ufer}" if ufer else "wasser"),
        stil=lambda art: uferart(ufer, art),
        wasser=True,
        hart={f for f in felder if not weich(szene, zeilen, *f) or roh[f[1]][f[0]] in bruecken} - furt,
        furt=furt,
    )
    _nachbarn(auftrag, gezeichnet, lambda art: art not in HOLZ_BOEDEN)
    _ufer_am_fuss(auftrag, klippenfuesse(szene))
    return auftrag


def klippenfuesse(szene: dict) -> dict[Feld, str]:
    """Felder der untersten Wandreihe (Fuß) einer Klippe mit ihrem Boden: „gras“ oder „erde“.

    Warum (Befund des Autors 9.12.2026, Nr. 25 a, Park Maple Falls): Der Fuß einer Klippe zeigt
    unten Wiese oder Erde, das Grundbild setzt darunter die Uferkachel. Der weiche Rand nahm den Fuß
    als offen und malte das Wasser am Ende der Klippe bis an die Kachelgrenze: eine eckige Kerbe
    ohne Uferecke.
    """
    if szene.get("kante") != "klippe":
        return {}
    zeilen, gras = raster(szene), grasboden(szene)
    hoehe = int(szene.get("klippenhoehe", HOEHE_STANDARD))
    fuesse = {}
    for y, zeile in enumerate(zeilen):
        for x, zeichen in enumerate(zeile):
            feld = klippenfeld(zeilen, x, y, gras, hoehe) if zeichen == WAND else None
            if feld and feld[1] == REIHE_FUSS:
                fuesse[(x, y)] = "gras" if feld[0] in SPALTEN["gras"] else "erde"
    return fuesse


def _ufer_am_fuss(auftrag: Auftrag, fuesse: dict[Feld, str]) -> None:
    """Klippenfüße über dem Wasser zählen für den Umriss als Land (nicht bemalt): Das Ufer läuft unter
    dem Fuß entlang und um sein Ende herum, wie die Uferkacheln des Grundbilds."""
    for feld in [f for f in auftrag.offen if f in fuesse]:
        if (feld[0], feld[1] + 1) in auftrag.felder:
            auftrag.offen.discard(feld)
            auftrag.land[feld] = fuesse[feld]
            auftrag.nur_umriss.add(feld)


def felstreppen(szene: dict) -> set[Feld]:
    """Die Felder der Felstreppen (``klippe.treppenfelder``), auf denen ein Weg die Kante quert.

    Warum: Kartendurchsicht Zedernpfad (6.12.2026): Der weiche Wegrand malte den Erdweg über die
    halbe Treppe, jede der vier Treppen sah zerrissen aus (eine Hälfte eine halbe Kachel tiefer).
    Diese Felder bleiben deshalb Kacheln (``hart``). Beispiel: Zedernpfad, Treppe (59..60, 22..24).
    Sonderfall: Szenen ohne ``"kante": "klippe"`` haben keine Felstreppen (leere Menge).
    """
    if szene.get("kante") != "klippe":
        return set()
    bruecken = set(szene.get("bruecken", []))
    zeilen = ["".join(WASSER if z in bruecken else z for z in zeile) for zeile in raster(szene)]
    stufen = {(x, y) for x, y, _ in treppenfelder(zeilen, strassenzeichen(szene))}
    return {f for f in stufen if _zwischen_fels(zeilen, stufen, f)}


def _zwischen_fels(zeilen: list[str], stufen: set[Feld], feld: Feld) -> bool:
    """Ob die Stufenreihe des Felds links und rechts direkt an Fels stößt.

    Warum: ``treppenfelder`` erkennt auch eine Reihe über der Kante als Treppe, wenn die Wand erst
    zwei, drei Felder daneben liegt (Zedernpfad, Treppe 3, Reihe 9). Dort malt der Weg weiter
    darüber; sonst schwebte eine Stufe über der Felskante.
    """
    x, y = feld
    links = next(a for a in range(x, -1, -1) if (a - 1, y) not in stufen) - 1
    rechts = next(a for a in range(x, len(zeilen[y])) if (a + 1, y) not in stufen) + 1
    return all(0 <= a < len(zeilen[y]) and zeilen[y][a] == WAND for a in (links, rechts))


def wegauftraege(
    szene: dict, gezeichnet: dict, boeden: dict, kachel_aus: Callable[[str], Image.Image]
) -> list[Auftrag]:
    """Je Bodenart mit Randkacheln (Erdweg, Sandplatz, Strand, Piste, Watt) ein Auftrag.

    Land ist für einen Weg der Grundboden, Gras, die Hecke am Rand (``wandart``) und was die Bodenart in
    ``rand_gegen`` nennt; alles andere (Pflaster, Wasser, Steg) ist offen, dort läuft der Weg ohne
    Rand weiter. Beispiel: Erdweg der Hütten → Land ist Gras, offen sind Steg und Steinplatte.
    Für das Watt ist jeder Boden Land außer Wasser und Holz (Raststätte am Wattenmeer: Vorher
    stieß es in Kachelstufen an den Strand).
    Sonderfall: Der Grundboden der Szene selbst bekommt keinen Auftrag.
    Felstreppen (``felstreppen``) bleiben Kacheln, damit der Weg die Treppe nicht übermalt.
    """
    grund = szene.get("boden", "gras")
    treppen, kronen = felstreppen(szene), grasige_kanten(szene)
    auftraege, ufergras = [], gruenes_ufer(szene, boeden)
    for art in sorted({a for a, _ in gezeichnet.values()}):
        angabe = boeden.get(art, {})
        if "rand" not in angabe or art == grund or (art.startswith("wasser") and art != WATT):
            continue
        gegen = {grund, szene.get("wandart"), *GRUEN, *angabe.get("rand_gegen", [])}
        auftrag = Auftrag(
            felder={f for f, (a, _) in gezeichnet.items() if a == art},
            innen=kachel_aus(art),
            stil=lambda land: "gras" if land in GRUEN else "schlicht",
            wasser=False,
        )
        auftrag.hart = auftrag.felder & treppen
        # Watt liegt wie Wasser in der Landschaft: Sein Rand ist gegen jeden Boden weich.
        watt = art == WATT
        _nachbarn(
            auftrag, gezeichnet, lambda land, gegen=gegen, watt=watt: land in gegen or _watt_land(watt, land)
        )
        _grasige_kronen(auftrag, kronen)  # nach den Nachbarn: Kronen sind dort erst offen
        als_wiese(auftrag, ufergras)  # Grasstreifen zwischen Weg und rundem Ufer
        auftraege.append(auftrag)
    return auftraege


def grasige_kanten(szene: dict) -> set[Feld]:
    """Felder der obersten Wandreihe (Kante) mit Graskrone (``klippe.klippenfeld``, Spalten „gras“).

    Warum (Durchsicht Deich Silicon–Delacroix 6.12.2026, „Kronenweg zeichnet an jedem Versatz eine
    eckige Stufe“): Ein Weg auf der Krone eines Deichs grenzt unten an die Kante, deren Kachel oben
    Wiese zeigt. Die Randkacheln des Wegs setzen dort einen Grasrand, der weiche Rand nahm die Kante
    dagegen als offen und malte das Feld am Versatz bis an die Kachelgrenze: ein eckiger Kasten.
    """
    if szene.get("kante") != "klippe":
        return set()
    zeilen, gras = raster(szene), grasboden(szene)
    hoehe = int(szene.get("klippenhoehe", HOEHE_STANDARD))
    kronen = set()
    for y, zeile in enumerate(zeilen):
        for x, zeichen in enumerate(zeile):
            feld = klippenfeld(zeilen, x, y, gras, hoehe) if zeichen == WAND else None
            if feld and feld[1] == REIHE_KANTE and feld[0] in SPALTEN["gras"]:
                kronen.add((x, y))
    return kronen


def _grasige_kronen(auftrag: Auftrag, kronen: set[Feld]) -> None:
    """Graskronen unter dem Weg (``grasige_kanten``) zählen für den Umriss als Wiese: Der Weg endet
    dort mit Grasrand wie seine Randkacheln. Die Kante selbst wird nicht bemalt (``nur_umriss``)."""
    for x, y in [f for f in auftrag.offen if f in kronen]:
        if (
            (x, y - 1) in auftrag.felder
            or (x - 1, y - 1) in auftrag.felder
            or (x + 1, y - 1) in auftrag.felder
        ):
            auftrag.offen.discard((x, y))
            auftrag.land[(x, y)] = "gras"
            auftrag.nur_umriss.add((x, y))


def _watt_land(watt: bool, land: str) -> bool:
    """Ob ``land`` für das Watt Land ist: alles außer Wasser und Holz (Steg)."""
    return watt and land not in HOLZ_BOEDEN and not land.startswith("wasser")


def _naechste_art(nachbarn: list[tuple[int, int, str]], u: int, v: int) -> str:
    """Die Bodenart des Landfelds, das dem Pixel (u, v) im Feld am nächsten liegt."""

    def abstand(eintrag: tuple[int, int, str]) -> int:
        dx, dy, _ = eintrag
        quer = u + 1 if dx < 0 else K - u if dx > 0 else 0
        hoch = v + 1 if dy < 0 else K - v if dy > 0 else 0
        return quer * quer + hoch * hoch

    return min(nachbarn, key=abstand)[2]


def _schlicht(auftrag: Auftrag, feld: Feld, land: list[tuple[int, int, str]]) -> bool:
    """Ob ein Weg hier an Boden ohne Randkacheln grenzt (Nadelstreu) und sein Grundbild deshalb sauber ist.

    Warum (Durchsicht Akt 1, 22.12.2026, Zedernpfad): Die Randfelder des Wegs wurden mit der flachen
    Innenkachel neu gemalt. Körnung und Felsschatten fehlten dort und blieben nur in den inneren Feldern
    stehen: ein hartes Schattenrechteck und helle Kachelflecken. An Gras und Sand trägt das Grundbild
    Randkacheln, dort bleibt die Innenkachel nötig (``OHNE_RANDKACHEL``). Treppenfelder ebenso: Über der
    Rampe (149..150, 9) des Zedernpfads käme sonst ein einzelner Balken quer über dem Weg zum Vorschein.
    """
    if auftrag.vorher is None or feld in auftrag.treppen:
        return False
    return {art for _, _, art in land} <= OHNE_RANDKACHEL


def _lose_franse(r: Ringe, auftrag: Auftrag, feld: Feld, u: int, v: int) -> bool:
    """Ob das Landpixel im Saumstreifen einer Wegkante liegt, von der sich der Umriss gelöst hat.

    Warum (Durchsicht Akt 1, 22.12.2026): Der Saum „fransen“ setzt an der Kachelkante an, danach zieht
    sich der geglättete Umriss an Wegecken zurück; die Fransen blieben als dünne eckige Linie neben dem
    Weg stehen. Lose ist eine Franse, wenn das Wegpixel an ihrer Wurzel nicht mehr zum Weg gehört.
    """
    lose = False
    for dx, dy in ACHT[:4]:
        tiefe = {(1, 0): K - 1 - u, (-1, 0): u, (0, 1): K - 1 - v, (0, -1): v}[(dx, dy)]
        if tiefe >= BUESCHEL_TIEFE[1] or (feld[0] + dx, feld[1] + dy) not in auftrag.felder:
            continue
        wurzel = (feld[0] * K + u + dx * (tiefe + 1), feld[1] * K + v + dy * (tiefe + 1))
        if r.drin(*wurzel):
            return False
        lose = True
    return lose


def _male_feld(px, r: Ringe, auftrag: Auftrag, feld: Feld, kacheln: Callable) -> None:
    """Malt ein Feld am Rand neu: Fläche innerhalb des Umrisses, Land außerhalb, dazu der Rand.

    Ein Feld der Fläche wird ganz neu gemalt (die alte Randkachel verschwindet), ein Landfeld nur,
    wo der Umriss hineinreicht oder Büschel am Rand stehen.
    """
    eigen = auftrag.land.get(feld)
    nachbarn = [
        (dx, dy, auftrag.land[n]) for dx, dy in ACHT if (n := (feld[0] + dx, feld[1] + dy)) in auftrag.land
    ]
    innen, vorher = kacheln(None), auftrag.vorher
    furt = any((feld[0] + dx, feld[1] + dy) in auftrag.furt for dx, dy in (*ACHT, (0, 0)))
    schlicht = _schlicht(auftrag, feld, nachbarn + ([(0, 0, eigen)] if eigen else []))
    einheitlich = eigen or (nachbarn[0][2] if len({n[2] for n in nachbarn}) == 1 else None)
    for v in range(K):
        for u in range(K):
            x, y = feld[0] * K + u, feld[1] * K + v
            drin = r.drin(x, y)
            if schlicht and eigen and not drin and _lose_franse(r, auftrag, feld, u, v):
                px[x, y] = vorher[x, y]
            if eigen and not drin and not r.ferne(x, y):
                continue
            art = "gras" if feld in auftrag.gruen else einheitlich or _naechste_art(nachbarn, u, v)
            # An einer Furt gilt der Erdweg als loser Boden: Schaumkante statt Grasbüschel.
            stil = "boden" if furt and art == "erde" else auftrag.stil(art)
            land = px[x, y] if eigen else kacheln(art)[u, v]
            if not drin:
                px[x, y] = landfarbe(r, x, y, land, stil)
            elif auftrag.wasser:
                px[x, y] = wasserfarbe(r, x, y, innen[u, v], land, stil)
            else:
                weg = vorher[x, y] if schlicht and not eigen else innen[u, v]
                px[x, y] = wegfarbe(r, x, y, weg, stil)


def male(bild: Image.Image, auftrag: Auftrag, kachel_aus: Callable[[str], Image.Image]) -> int:
    """Malt den Rand eines Auftrags ins Bild; gibt die Zahl der neu gemalten Felder zurück.

    Eingaben: Bodenbild (K Pixel je Feld), Auftrag, ``kachel_aus`` wie in ``wasserauftrag``.
    Beispiel: Bach im Zedernwald, der alle drei Felder um eins nach rechts springt → ein Ufer,
    das schräg und leicht geschwungen läuft, mit Erdkante im Norden.
    Sonderfälle: Felder ohne Land in der Nachbarschaft und harte Felder bleiben unberührt.
    """
    frei = {
        f
        for f in auftrag.felder - auftrag.hart
        if any((f[0] + dx, f[1] + dy) in auftrag.land for dx, dy in ACHT)
    }
    if not frei:
        return 0
    zuege = randzuege(auftrag.felder, auftrag.fest, auftrag.rund)
    r = ringe(maske(bild.size, zuege, [flaeche(z) for z in zuege]), auftrag.offen)
    lager: dict[str | None, object] = {None: auftrag.innen.load()}

    def kacheln(art: str | None):
        if art not in lager:
            lager[art] = kachel_aus(art).load()
        return lager[art]

    am_rand = {n for f in frei for dx, dy in ACHT if (n := (f[0] + dx, f[1] + dy)) in auftrag.land}
    am_rand -= auftrag.nur_umriss
    px = bild.load()
    for feld in sorted(frei) + sorted(am_rand):
        _male_feld(px, r, auftrag, feld, kacheln)
    return len(frei) + len(am_rand)


def weiche_raender(
    bild: Image.Image,
    szene: dict,
    gezeichnet: dict,
    boeden: dict,
    kachel_aus: Callable[[str], Image.Image],
    stirn: set[tuple[Feld, Feld]] = frozenset(),
    vorher: Image.Image | None = None,
) -> int:
    """Malt alle weichen Ränder einer Außenkarte: erst die Wege, dann das Wasser.

    Eingaben: Bodenbild nach Variation und Säumen, Szene, ``gezeichnet`` und Böden wie oben,
    ``kachel_aus(bodenart)`` für die Innenkachel, ``stirn``: Kanten von Wegenden an Tür oder Tor,
    die gerade bleiben (``treppenrand.stirnkanten``), ``vorher``: das Bodenbild vor den Säumen, für Wege
    an Boden ohne Randkacheln (``_schlicht``, ``_lose_franse``). Ausgabe: Zahl der neu gemalten Felder.
    Beispiel: Hütten am Long Ridge Trail → der Erdweg schwingt, der Bach hat schräge Ufer.
    Sonderfall: Innenkarten bleiben unverändert (0).
    """
    if szene.get("art") != "aussen":
        return 0
    gemalt = 0
    treppen = {(x, y) for x, y, _ in treppenfelder(raster(szene), strassenzeichen(szene))}
    for auftrag in wegauftraege(szene, gezeichnet, boeden, kachel_aus):
        auftrag.stirn = set(stirn)
        auftrag.treppen = treppen
        auftrag.vorher = vorher.load() if vorher else None
        gemalt += male(bild, auftrag, kachel_aus)
    wasser = wasserauftrag(szene, gezeichnet, kachel_aus)
    wasser.rund, wasser.gruen = in_rechtecken(szene.get("ufer_rund")), gruenes_ufer(szene, boeden)
    return gemalt + male(bild, wasser, kachel_aus)
