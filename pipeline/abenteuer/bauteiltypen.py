"""Bauteiltypen und Maße der Regeln (KARTENREGELN 10.95): welche Typen sperren, verdecken, begehbar sind.

Warum ausgelagert: Regeln (bauteilregeln.py), Kanten und Zugänge (bauteilkanten.py), Teilbereiche
(bauteiltiefe.py) und Prüfung (bauteilpruefung.py) brauchen dieselben Mengen; so bleibt jede Datei
unter 400 Zeilen. Die Typen bestimmt Claude am vergrößerten Bild (Regel 7a: kein Gemini).

- ``sitzstufe``: Reihen einer Tribüne, begehbar wie eine Treppe (Grundsatz des Autors, 28.11.2026:
  „Alles, was begehbar aussieht, sollte auch begehbar sein“); ``reihen`` und ``richtung`` (tiefe Seite).
- ``hoch``: Teil in der Höhe (Tank auf Stelzen, Rotor, Umgang, Galerie, Balkon, Kranbrücke): sperrt
  nie, verdeckt; Beine und Leitern darunter als ``saeule`` oder ``sonstiges``.
- ``massiv``: Denkmal, Lok auf Sockel, Fels, Brunnenbecken von vorn: sperrt die Grundfläche
  (``tiefe`` Pixel über dem Fuß, ``form: "ellipse"`` für Rundes).
- ``flaeche``: runde oder flache Fläche in Draufsicht (Becken, Sitzinsel, Brunnen von oben): sperrt
  den ganzen Rahmen (oder die Ellipse), Sortierlinie in der Mitte.
- ``auslage``: Kasse, Dosenpyramide, Vitrine auf einer Theke: sperrt nie (die Theke sperrt), verdeckt.
- ``schwelle``: schmale Bodenplatte vor einer Tür: begehbar, ohne Mauer, kein Verdacht.
"""

from pipeline.abenteuer.kollisionfein import ZP, K

TYPEN = {
    "dach", "wand", "sockel", "fenster", "tuer", "treppe", "absatz", "veranda", "gelaender", "saeule",
    "markise", "schild", "schornstein", "zaun", "mauer", "pflanze", "steg", "bruecke", "sonstiges",
    "sitzstufe", "hoch", "massiv", "flaeche", "auslage", "schwelle",
}  # fmt: skip
VERDECKEN = {"dach", "schornstein", "markise", "schild", "fenster", "tuer", "hoch", "auslage"}
KOERPERWAND = {"wand", "sockel"}
FUSSTEILE = {"wand", "sockel", "mauer", "zaun"}
SCHMAL = {"gelaender", "saeule", "pflanze"}
LINIENTEILE = {"gelaender", "zaun", "mauer"}  # hoch und schmal im Bild: läuft in die Tiefe
BEGEHBAR = {"treppe", "absatz", "veranda", "steg", "bruecke", "sitzstufe", "schwelle"}
ANSCHLUSS = BEGEHBAR - {"sitzstufe"}  # begehbare Teile, die eine Tür erreichbar machen
PODEST = {"absatz", "veranda"}
GRUNDFLAECHE = {"massiv", "flaeche"}
FUSS = 8  # Bodenstreifen einer Wand oder Mauer (Pixel)
FUSS_SCHMAL = 4  # Fuß einer Säule, eines Geländers, eines Kübels
SONSTIGES_HOECHSTENS = 16  # sonstiges sperrt die untere Hälfte, höchstens eine Kachel
KOERPER = 3 * ZP  # Breite des Heldenkörpers (engstelle.HELD Zellen, 12 Pixel)
HOHE_WAND = 2 * K  # eine Wand ab zwei Kacheln Höhe ist Fassade eines Körpers
RUECKEN = K  # hinter dem First: eine Kachel, in der der Held verdeckt steht
SCHWELLE = ZP  # die Tür ist ab einer Zelle über ihrer Unterkante Zugang
TUER_HOEHE = K  # Unterkante der Tür höchstens so weit über dem Fuß des Körpers: Zugang
LINIE_VERHAELTNIS = 2  # Höhe ≥ 2 × Breite: Geländer oder Zaun in die Tiefe
DECKS = {"steg", "bruecke"}  # Decks mit Geländer vorn (Steg, Brücke; KARTENREGELN 6.14)
# So viele Pixel darf ein Geländer vorn am Deck die Füße des Helden höchstens decken (weniger als eine
# Zelle): Es sperrt ab dieser Höhe unter seiner Oberkante (bauteilregeln.gelaender_vorn, N2890).
GELAENDER_KNAPP = 3
GEGENSEITE = {"unten": "oben", "oben": "unten", "links": "rechts", "rechts": "links"}
QUER, LAENGS = ("links", "rechts"), ("oben", "unten")
NACHBARSEITEN = {"unten": QUER, "oben": QUER, "links": LAENGS, "rechts": LAENGS}
