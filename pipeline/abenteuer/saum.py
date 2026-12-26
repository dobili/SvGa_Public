"""Säume an Bodenkanten: Randstein, Bankett und weicher Rand (Rückmeldung R041, R042, R049).

Warum: Der Autor sah befestigte Flächen (Flohmarktplatz, Pflaster am Flussweg), die mit einer
nackten geraden Kante im Gras enden: „als wäre das Boden-Asset auf das Gras geklebt“. Der Erdweg
hat dafür Randkacheln, Pflaster, Platten, Asphalt, Stein, Sand und Schotter haben keine. Statt je
Material einen Kachelbogen zu malen, zeichnet dieses Modul den Saum ins fertige Bodenbild.

Rolle im Gesamtbild: ``kartenbild.main`` ruft ``saeume`` nach der Bodenvariation auf. Welcher Boden
welchen Saum bekommt, steht in ``materialien.json`` (``"saum"``):

- ``randstein``: Reihe heller Kantensteine mit Fugen (Pflaster, Platten, Stein).
- ``bankett``: dunkler, ausgefranster Streifen ohne Bordstein (Asphalt der Landstraße).
- ``weich``: Der Nachbarboden greift unregelmäßig ein bis drei Pixel herein (Sand, Schotter, Fels).
- ``fransen``: Übergang wie in den Gemini-Bodenübergängen (Wunsch des Autors, 15.11.2026): Der
  Nachbarboden greift in Büscheln zwei bis fünf Pixel tief herein, jedes Büschel mit dunkler
  Kontur, dazwischen flache Stellen; gegen jeden Naturboden (Sand an Gras und Erde, Nadelstreu an
  Gras und Erdweg), damit Böden nicht mehr mit gerader Kachelkante aneinanderstoßen.

Dazu der **Übergang Belag an Belag** (Kartenblick 24.11.2026, M04: „Wo Pflaster auf Erde oder
Asphalt trifft, steht eine gerade Kante“): Wo zwei verschiedene Böden aneinanderstoßen und keiner
der Säume oben greift, zeichnet ``belaguebergaenge`` zwischen zwei befestigten Böden eine dunkle
Fuge und sonst eine Verzahnung, bei der der losere Boden in Fransen in den anderen greift
(seit 6.12.2026 wie der Saum ``fransen``; die alten Zähne lasen sich als Zinnen).

Gezeichnet wird nur an Kanten zu Naturboden (``NATUR``; für ``weich`` nur zu Gras), nie zu Wasser
(das hat sein Ufer), zu Wänden oder zu anderem befestigtem Boden. ``saumbefunde`` meldet im
Kartenbau Böden, die an Gras grenzen und weder Randkacheln noch einen Saum haben.
"""

K = 16
# Naturböden, gegen die ein befestigter Boden einen Saum zeigt.
NATUR = frozenset(
    {
        "gras",
        "hecke",
        "erde",
        "sand",
        "strand",
        "sandRot",
        "sandRotRand",
        "erdeRot",
        "sumpfboden",
        "nadelstreu",
    }
)
# Gras und seine Verwandten: Nur dagegen bekommt Naturboden (Sand, Schotter) seinen weichen Rand.
GRUEN = frozenset({"gras", "hecke"})
ARTEN = ("randstein", "bankett", "weich", "fransen")
# Holzböden draußen sind Stege und Brücken mit eigener Kante (wie bodenraster.HOLZ_BOEDEN; dort
# nicht importiert, weil bodenraster den Kartenbau lädt und der dieses Modul).
HOLZ_BOEDEN = frozenset({"dielen", "holzDunkel", "holzHell"})
# Randstein: Breite in Pixeln, Abstand der Fugen, Farben (Schattenfuge außen, Stein, Glanzkante).
STEIN_BREITE, FUGE = 3, 8
STEIN_DUNKEL, STEIN, STEIN_HELL = (96, 92, 96, 255), (176, 172, 168, 255), (204, 200, 194, 255)
# Bankett: Breite und Abdunklung des Streifens.
BANKETT_BREITE, ABDUNKELN = 2, 0.8
# Weicher Rand: so tief greift der Nachbarboden höchstens herein.
WEICH_TIEFE = 3
# Fransen: Büschelbreite (Pixel), Tiefe eines Büschels und dazwischen, Abdunklung der Kontur.
BUESCHEL_BREITE, BUESCHEL_TIEFE, ZWISCHEN_TIEFE, KONTUR = 3, (2, 5), (0, 1), 0.72
RICHTUNGEN = ((0, -1), (0, 1), (-1, 0), (1, 0))
# Böden, die für den Übergang als derselbe Belag gelten (Markierung auf der Fahrbahn, dasselbe
# Pflaster mit anderem Rand, derselbe Sand mit Grasrand): zwischen ihnen keine Kante.
GLEICHER_BELAG = {
    "asphaltMitte": "asphalt",
    "asphaltMitteSenkrecht": "asphalt",
    "pflasterWeich": "pflaster",
    "sandRotRand": "sandRot",
}
# Säume befestigter Böden; alle anderen Böden mit Saum oder Randkacheln und die Naturböden sind lose.
BEFESTIGT = frozenset({"randstein", "bankett"})
# Fuge zwischen zwei befestigten Böden: Abdunklung der letzten Pixelreihe.
FUGE_DUNKEL = 0.72


def _zufall(x: int, y: int) -> int:
    """Fester Zufall je Pixel (0 bis 255), damit das Bild bei jedem Bau gleich bleibt."""
    wert = (x * 374761393 + y * 668265263) & 0xFFFFFFFF
    wert = ((wert ^ (wert >> 13)) * 1274126177) & 0xFFFFFFFF
    return (wert ^ (wert >> 16)) & 0xFF


def saumart(boeden: dict, art: str, nachbar: str | None) -> str | None:
    """Welcher Saum an der Kante von ``art`` zu ``nachbar`` gezeichnet wird, oder None.

    Eingaben: Böden aus materialien.json, Name des Bodens und des Nachbarbodens (None: kein Boden,
    etwa Felswand oder Kartenrand). Beispiel: „pflaster“ neben „gras“ → „randstein“; „pflaster“
    neben „asphalt“ → None; „schotter“ (weich) neben „erde“ → None (weich nur gegen Gras);
    „sand“ (fransen) neben „erde“ → „fransen“.
    """
    saum = boeden.get(art, {}).get("saum")
    if saum is None or nachbar is None or nachbar == art:
        return None
    if saum == "weich":
        return saum if nachbar in GRUEN else None
    return saum if nachbar in NATUR else None


def _pixel(x: int, y: int, dx: int, dy: int, tiefe: int, laengs: int) -> tuple[int, int]:
    """Pixel im Feld (x, y): ``tiefe`` Pixel von der Kante in Richtung (dx, dy) nach innen,
    ``laengs`` Pixel entlang der Kante."""
    if dx:
        return (x * K + (K - 1 - tiefe if dx > 0 else tiefe), y * K + laengs)
    return (x * K + laengs, y * K + (K - 1 - tiefe if dy > 0 else tiefe))


def _randstein(px, x: int, y: int, dx: int, dy: int) -> None:
    """Kantensteine: außen eine dunkle Fuge, dann Stein; unten und rechts die Glanzkante innen."""
    for laengs in range(K):
        welt = (x if dy else y) * K + laengs
        for tiefe, farbe in enumerate((STEIN_DUNKEL, STEIN, STEIN_HELL)[:STEIN_BREITE]):
            if tiefe and welt % FUGE == 0:
                farbe = STEIN_DUNKEL
            px[_pixel(x, y, dx, dy, tiefe, laengs)] = farbe


def _bankett(px, x: int, y: int, dx: int, dy: int) -> None:
    """Bankett: Der Asphalt wird am Rand dunkler; außen bricht er unregelmäßig aus."""
    for laengs in range(K):
        for tiefe in range(BANKETT_BREITE):
            ort = _pixel(x, y, dx, dy, tiefe, laengs)
            if tiefe == 0 and _zufall(*ort) < 96:
                px[ort] = px[_pixel(x + dx, y + dy, -dx, -dy, 0, laengs)]
            else:
                r, g, b, a = px[ort]
                px[ort] = (int(r * ABDUNKELN), int(g * ABDUNKELN), int(b * ABDUNKELN), a)


def _weich(px, x: int, y: int, dx: int, dy: int) -> None:
    """Weicher Rand: Der Nachbarboden greift je Pixel der Kante null bis drei Pixel herein."""
    for laengs in range(K):
        welt = ((x if dy else y) * K + laengs) // 2  # je zwei Pixel dieselbe Tiefe: Büschel
        reihe = y * K if dy else x * K
        for tiefe in range(_zufall(welt, reihe + 7 * (dx + 2 * dy)) % (WEICH_TIEFE + 1)):
            px[_pixel(x, y, dx, dy, tiefe, laengs)] = px[_pixel(x + dx, y + dy, -dx, -dy, tiefe, laengs)]


def fransenkante(
    px, x: int, y: int, dx: int, dy: int, tiefen: tuple[int, int] = BUESCHEL_TIEFE, salz: int = 7
) -> None:
    """Fransen: Büschel des Nachbarbodens mit dunkler Kontur greifen über die Kante herein.

    Je BUESCHEL_BREITE Pixel entlang der Kante entscheidet ein fester Zufall, ob dort ein Büschel
    (Tiefe ``tiefen``, zur Mitte hin am tiefsten) oder eine flache Stelle liegt. Der innerste
    übernommene Pixel wird um KONTUR abgedunkelt: die Umrisslinie der Gemini-Übergänge.
    Eingaben: Pixelzugriff, Feld (x, y), Richtung (dx, dy) zum Nachbarn, ``tiefen`` (kleinste und
    größte Büscheltiefe), ``salz`` (trennt den Zufall verschiedener Aufrufer an derselben Kante).
    Beispiel: Sand an Gras (``saeume``), Schotter an Landstraße (``belaguebergaenge``) und Erde an
    Landstraße (strassenart.belagwechsel) zeichnen alle dieselben Büschel.
    Warum geteilt: Die Zähne der alten Verzahnung (2 Pixel breit, gerade Tiefe, harte Bruchlinie)
    lasen sich in Spielgröße als Zinnen (Großkachel-Durchsicht 6.12.2026, Weidetor Landstraße).
    """
    for laengs in range(K):
        welt = (x if dy else y) * K + laengs
        reihe = (y * K if dy else x * K) + salz * (dx + 2 * dy)
        bueschel, lage = divmod(welt, BUESCHEL_BREITE)
        wurf = _zufall(bueschel, reihe)
        if wurf % 3:  # zwei von drei Stellen tragen ein Büschel
            unten, oben = tiefen
            tiefe = unten + wurf % (oben - unten + 1) - (lage != BUESCHEL_BREITE // 2)
        else:
            tiefe = ZWISCHEN_TIEFE[0] + wurf % (ZWISCHEN_TIEFE[1] + 1)
        for schritt in range(tiefe):
            farbe = px[_pixel(x + dx, y + dy, -dx, -dy, schritt, laengs)]
            if schritt == tiefe - 1 and tiefe > 1:
                farbe = (int(farbe[0] * KONTUR), int(farbe[1] * KONTUR), int(farbe[2] * KONTUR), farbe[3])
            px[_pixel(x, y, dx, dy, schritt, laengs)] = farbe


def _fransen(px, x: int, y: int, dx: int, dy: int) -> None:
    """Saum „fransen“ (Sand, Nadelstreu, Pflaster weich) an Naturboden: siehe ``fransenkante``."""
    fransenkante(px, x, y, dx, dy)


ZEICHNER = {"randstein": _randstein, "bankett": _bankett, "weich": _weich, "fransen": _fransen}


def saeume(
    bild,
    gezeichnet: dict,
    boeden: dict,
    ohne: frozenset = frozenset(),
    unter_bild: dict | None = None,
    natur: frozenset = frozenset(),
) -> int:
    """Zeichnet alle Säume ins Bodenbild und gibt die Zahl der gezeichneten Kanten zurück.

    Eingaben: ``bild`` (Pillow, K Pixel je Feld), ``gezeichnet`` aus ``kartenbild.hintergrund``
    (Feld → (Bodenart, Kachel)), Böden aus materialien.json, ``ohne``: Felder, die ausgelassen
    werden (Quadrate runder Kehren, dort zeichnet kehren.py den Rand); ``unter_bild``: Felder, auf
    denen ein Bild den Boden weiterführt (Schrägstück der Landstraße, Feld → Bodenart). Sie zählen
    als Nachbar mit diesem Boden, bekommen selbst aber keinen Saum.
    Beispiel: Flohmarktplatz aus Pflaster im Gras → ringsum eine Reihe Kantensteine.
    Sonderfall: Felder ohne Eintrag in ``gezeichnet`` (Felswand, Klippe) sind kein Nachbar; Paare
    in ``natur`` (Bodenart, Nachbar) hat naturkante.py schon gezeichnet, sie bekommen keinen Saum.
    """
    px, kanten = bild.load(), 0
    nachbarn = {**gezeichnet, **{f: (art, None) for f, art in (unter_bild or {}).items()}}
    # Erst die weichen Ränder, dann Bankett, zuletzt Randsteine: Steine liegen obenauf.
    for art_saum in ("fransen", "weich", "bankett", "randstein"):
        for (x, y), (art, _) in gezeichnet.items():
            if (x, y) in ohne:
                continue
            for dx, dy in RICHTUNGEN:
                nachbar = nachbarn.get((x + dx, y + dy), (None, None))[0]
                if saumart(boeden, art, nachbar) == art_saum and (art, nachbar) not in natur:
                    ZEICHNER[art_saum](px, x, y, dx, dy)
                    kanten += 1
    return kanten


def _klasse(boeden: dict, art: str) -> str | None:
    """„fest“, „lose“ oder None (unbekannt) für eine Bodenart."""
    angabe = boeden.get(art, {})
    if angabe.get("saum") in BEFESTIGT:
        return "fest"
    if "saum" in angabe or "rand" in angabe or art in NATUR:
        return "lose"
    return None


def uebergangsart(boeden: dict, art: str, nachbar: str | None) -> str | None:
    """Welchen Übergang ``belaguebergaenge`` im Feld von ``art`` zur Kante mit ``nachbar`` zeichnet.

    Ausgabe: „fuge“ (zwei befestigte Böden), „verzahnt“ (der Nachbar ist loser oder beide sind
    lose) oder None: gleicher Belag, ein Saum greift schon, eine der Arten ist unbekannt, oder das
    Feld des Nachbarn zeichnet den Übergang. Je Kante zeichnet genau eine Seite: bei „verzahnt“
    der festere Boden (bei zwei losen der im Alphabet spätere), bei „fuge“ der im Alphabet spätere.
    Beispiel: „pflaster“ neben „asphalt“ → „fuge“, umgekehrt None; „pflaster“ neben „schotter“ →
    „verzahnt“ (Schotter liegt auf dem Pflasterrand); „asphalt“ neben „asphaltMitte“ → None.
    Sonderfälle: Wasser und Holz (Steg, Brücke) haben eigene Kanten und bekommen nie einen Übergang.
    """
    if nachbar is None or art.startswith("wasser") or nachbar.startswith("wasser"):
        return None
    a, b = GLEICHER_BELAG.get(art, art), GLEICHER_BELAG.get(nachbar, nachbar)
    if a == b or {art, nachbar} & (HOLZ_BOEDEN | GRUEN):
        return None
    if saumart(boeden, art, nachbar) or saumart(boeden, nachbar, art):
        return None
    hier, dort = _klasse(boeden, a), _klasse(boeden, b)
    if hier is None or dort is None:
        return None
    if hier == dort:
        return ("fuge" if hier == "fest" else "verzahnt") if a > b else None
    return "verzahnt" if hier == "fest" else None


def _fuge(px, x: int, y: int, dx: int, dy: int) -> None:
    """Fuge: Die letzte Pixelreihe vor der Kante wird dunkler (Stoß zweier Pflaster, Bordkante)."""
    for laengs in range(K):
        ort = _pixel(x, y, dx, dy, 0, laengs)
        r, g, b, a = px[ort]
        px[ort] = (int(r * FUGE_DUNKEL), int(g * FUGE_DUNKEL), int(b * FUGE_DUNKEL), a)


def _verzahnt(px, x: int, y: int, dx: int, dy: int) -> None:
    """Verzahnung: Der losere Nachbarboden greift in Fransen herein (``fransenkante``).

    Früher Zähne von 2 Pixeln Breite und 0 bis 4 Pixeln Tiefe: In Spielgröße sah das an der
    Landstraße wie eine Reihe Zinnen aus (Durchsicht 6.12.2026, Empfehlung „Fransen statt Zähne“).
    """
    fransenkante(px, x, y, dx, dy, salz=11)


def belaguebergaenge(
    bild, gezeichnet: dict, boeden: dict, ohne: frozenset = frozenset(), natur: frozenset = frozenset()
) -> int:
    """Zeichnet die Übergänge Belag an Belag ins Bodenbild; gibt die Zahl der Kanten zurück.

    Eingaben wie ``saeume``; aufgerufen nach den Säumen und vor den weichen Rändern (kartenbild).
    Beispiel: Schotterplatz neben Pflaster → der Schotter läuft in kleinen Fransen auf das Pflaster
    aus, statt mit gerader Kachelkante zu enden.
    Sonderfall: Kanten, an denen ein Boden mit Randkacheln an seinen Grundboden grenzt, zeichnet
    ``weichrand``; sie kommen hier nicht vor, weil der Grundboden dann Gras ist (``GRUEN``). Paare
    in ``natur`` zeichnet naturkante.py, Stadtasphalt an Landstraße stadtende.py.
    """
    px, kanten = bild.load(), 0
    for (x, y), (art, _) in sorted(gezeichnet.items()):
        if (x, y) in ohne:
            continue
        for dx, dy in RICHTUNGEN:
            nachbar = gezeichnet.get((x + dx, y + dy), (None, None))[0]
            wie = uebergangsart(boeden, art, nachbar)
            if wie and (art, nachbar) not in natur and {art, nachbar} != {"asphalt", "landstrasse"}:
                (_fuge if wie == "fuge" else _verzahnt)(px, x, y, dx, dy)
                kanten += 1
    return kanten


def wegwechsel(bild, szene: dict, gezeichnet: dict) -> int:
    """Verzahnt zwei Wegböden, wo ein Weg quer zu seiner Richtung den Belag wechselt; Zahl der Kanten.

    Warum (Kartenblick 26.12.2026, Seeufer): Auf einem zwei Reihen breiten Weg malt weichrand.py jedes Feld
    neu und nimmt damit die Naturkante zwischen Sand und Erde wieder weg; übrig blieb ein gerader Schnitt
    über den Weg. Nur für Paare im Szenenfeld ``wegwechsel`` [Boden, der den Übergang trägt, Nachbar].
    Beispiel: ``"wegwechsel": [["erde", "sand"]]``. Ohne das Feld bleibt jede Karte, wie sie war.
    """
    px, kanten = bild.load(), 0
    paare = {tuple(paar) for paar in szene.get("wegwechsel", [])}
    for (x, y), (art, _) in sorted(gezeichnet.items()):
        for dx, dy in RICHTUNGEN:
            if (art, gezeichnet.get((x + dx, y + dy), (None, None))[0]) in paare:
                _verzahnt(px, x, y, dx, dy)
                kanten += 1
    return kanten


def saumbefunde(szene: dict, zeilen: list[str], boeden: dict) -> list[str]:
    """Befunde für den Kartenbau: Böden, die mit nackter Kante an Gras grenzen (Regel 10.72).

    Ein Boden ist in Ordnung, wenn er Randkacheln hat (``rand``) oder einen Saum (``saum``). Geprüft
    werden nur Außenkarten mit Gras als Grundboden. Beispiel: ein neuer Boden „beton“ ohne ``saum``
    neben „.“ → „Boden beton („b“) endet bei (12, 7) mit nackter Kante im Gras“ (einmal je Boden).
    """
    if szene.get("art") != "aussen" or szene.get("boden", "gras") != "gras":
        return []
    arten = {".": "gras", **szene.get("boeden", {})}
    befunde, gemeldet = [], set()
    for y, zeile in enumerate(zeilen):
        for x, zeichen in enumerate(zeile):
            art = arten.get(zeichen)
            if art is None or art in GRUEN | HOLZ_BOEDEN or art in gemeldet or art.startswith("wasser"):
                continue
            angabe = boeden.get(art, {})
            if "rand" in angabe or angabe.get("saum") in ARTEN:
                continue
            for dx, dy in RICHTUNGEN:
                nx, ny = x + dx, y + dy
                if 0 <= ny < len(zeilen) and 0 <= nx < len(zeile) and arten.get(zeilen[ny][nx]) == "gras":
                    befunde.append(
                        f"Boden {art} („{zeichen}“) endet bei ({x}, {y}) mit nackter Kante im Gras: "
                        "in materialien.json „saum“ oder Randkacheln ergänzen (Regel 10.72)"
                    )
                    gemeldet.add(art)
                    break
    return befunde
