"""PixelLab-Tiere: welcher Zustand je Art Standbild, Bewegung, Zustand und Schwimmen ist, mit Grund.

Warum: PixelLab hat viele Tiere auf den Hinterbeinen stehend erzeugt (Hinweis des Autors,
23.11.2026). Der Autor hat dann einen Zustand „auf allen vieren“ oder bei Vögeln und Fischen „in
Bewegungsrichtung gestreckt“ angelegt und die Animation an diesem Zustand erzeugt. Je Animation
gilt deshalb der Zustand, an dem sie hängt; für das Standbild wählt diese Tabelle den passendsten
Zustand je Art und Ort (aufrecht stehend ist meist falsch, Vögel am Boden stehen oder sitzen,
Schwimmer liegen im Wasser).

Felder (``Wahl``): Zustände über den Anfang ihres Namens in ``zuordnung_23-11.json`` (klein, ohne
Anführungszeichen; „idle“, „walking on“, „sitting“ …).
- ``stand``: Zustand der Standbilder (Reihe 0 des Bogens).
- ``bewegung``: Zustand mit der Animation für Gehen, Rennen oder Fliegen (Reihe 1). „wippen:<z>“:
  keine Animation, das Standbild von <z> wippt (wie die Gemini-Tiere); „wechsel:<a>:<b>“: zwei
  Haltungen im Wechsel (Frosch hüpft).
- ``zustaende``: Verhalten der Belebung → Zustand (Reihe 2: sitzen, schlafen, grasen).
- ``schwimmen``: Zustand mit Schwimmanimation (Reihen 3 und 4), sonst None.
- ``wasser``: Palette für das mitgezeichnete Wasser (pixellab_wasser.py), dort, wo die Art schwimmt.
- ``waten``: Schnittzeile (in der Leinwand) für ein Tier, das ganz gezeichnet ist und im Wasser
  steht (Reiher, Mappe 20): Schwimmreihen und Zustände werden dort abgeschnitten und bekommen einen
  Ring in der Palette (pixellab_wasser.waten) statt umgefärbten Wassers.
- ``flug``: Zustand mit Flugbildern für eine eigene Reihe nach allen anderen (``flugreihe`` in
  tierarten.json, die App spielt sie beim Auffliegen; Gans, Wunsch des Autors 12.12.2026: Gänse
  laufen am Boden und fliegen auf), sonst None.
- ``ost_aus_west``: Bewegung nach Osten ist die gespiegelte Westbewegung (fehlerhafte Ostbilder).
- ``grund``: warum so (für die Tabelle der Übersichtsseite).

Saugroboter, Drohne und Waschbär kamen mit der Nachlieferung des Autors (23.11.2026,
ki-roh/selected_characters_new.zip; die neuen Gruppen stehen in der Zuordnung vorn und ersetzen
die alten).
"""

from dataclasses import dataclass, field

# Bögen feiner nachgezeichnet (Ja des Autors 23.12.2026: zu pixelig): Sie kommen nicht mehr aus dem
# Export, sondern aus privat werkzeuge/tierbogen_2312.py und tiersatz_2312.py (Leinwand 64, Pony 54);
# pixellab_tiere.py lässt sie stehen. ``massstab`` unten gilt für den alten Bogen; der neue steht in
# tierarten.json und hält die Größe auf der Karte.
FEIN_NACHGEZEICHNET = {"pferd", "pony", "kuh", "hirsch"}


@dataclass(frozen=True)
class Wahl:
    """Wahl der Zustände einer Art (siehe Dateikopf)."""

    stand: str
    bewegung: str
    grund: str
    zustaende: dict[str, str] = field(default_factory=dict)
    schwimmen: str | None = None
    wasser: str = "standard"
    # Fester Maßstab, wenn Höhe und Länge von der Seite das Tier falsch messen (Grund in ``grund``).
    massstab: float | None = None
    # Schnittzeile für Waten (siehe Dateikopf), sonst None.
    waten: int | None = None
    # Bewegung nach Osten aus der gespiegelten Westbewegung (Ostbilder fehlerhaft, Grund in ``grund``).
    ost_aus_west: bool = False
    # Zustand der Flugreihe (siehe Dateikopf), sonst None.
    flug: str | None = None


SITZ = {"sitzen": "sitting"}
VOGEL_IDLE = "Vogel steht am Boden (Idle); Fliegen ist die Animation am gestreckten Flugzustand."
VOGEL_SITZT = VOGEL_IDLE + " Verhalten „sitzen“ zeigt den Sitzzustand."
# Große Tiere im Maß des Menschen (Autor 22.12.2026: „Ja, Tiere gerne realistisch“).
MENSCHENMASS = " Fester Maßstab, realistisch groß (1,75 m = 30,5 Pixel, nie über 1,0): "
VIERBEINER = "Idle steht schon auf vier Beinen, die Animation hängt an Idle."
AUFRECHT = (
    "Idle steht aufrecht auf den Hinterbeinen: Standbild ist der Vierbeiner-Zustand, "
    "an dem auch die Animation hängt."
)
NUR_WASSER = "Lebt nur im Wasser: Standbild und Bewegung sind der Schwimmzustand (Wasser umgefärbt)."
MASCHINE = "Maschine: Idle mit Fahranimation."
# Befund des Autors 12.12.2026 (Tiere nach der Natur): Der PixelLab-Zustand „sitting still“ zeigte Reh,
# Hirsch und Ziege von vorn und hinten wie einen Hund auf den Hinterbeinen. Neue Zustände „lying“ und
# „grazing“ (werkzeuge/tiere_natur.py); die App behält ihre Verhaltensnamen (abgestimmt mit S4).
LIEGT = "„liegen“: Beine untergeschlagen (vorher „sitzen“, hundeartig auf den Hinterbeinen)."
AEST = "„grasen“: äst mit dem Kopf am Boden."
ZIEGE_LIEGT = LIEGT
HUFTIER_RUHE = {"liegen": "lying", "grasen": "grazing"}

WAHL: dict[str, Wahl] = {
    # Vögel
    "taube": Wahl("idle", "flying", VOGEL_IDLE),
    "spatz": Wahl("idle", "flying", VOGEL_IDLE),
    "eichelhaeher": Wahl("idle", "flying", VOGEL_IDLE),
    "kraehe": Wahl("idle", "flying", VOGEL_SITZT, SITZ),
    "moewe": Wahl("idle", "flying", VOGEL_IDLE),
    "seeschwalbe": Wahl("idle", "flying", VOGEL_IDLE),
    "geier": Wahl("idle", "flying", VOGEL_IDLE),
    "adler": Wahl("idle", "flying", VOGEL_IDLE),
    "falke": Wahl("idle", "flying", VOGEL_IDLE),
    "eisvogel": Wahl("idle", "flying", VOGEL_IDLE),
    "fasan": Wahl("idle", "flying", VOGEL_IDLE + " Läuft weg mit Auffliegen (keine Gehanimation)."),
    "roadrunner": Wahl(
        "idle", "flying", VOGEL_IDLE + " Rennt im Spiel mit den Flugbildern (keine Laufanimation)."
    ),
    "specht": Wahl("idle", "flying", VOGEL_SITZT, SITZ),
    "eule": Wahl(
        "idle",
        "flying",
        VOGEL_SITZT + " „schlafen“ zeigt die eingerollte Eule.",
        {"sitzen": "sitting", "schlafen": "sleeping"},
    ),
    "reiher": Wahl(
        "idle",
        "fliegend",
        "Graureiher aus Mappe 20 (7.12.2026; der alte Bogen sah aus wie ein Häher). An Land steht er "
        "ungeschnitten (Idle; „stehen“ und „sitzen“ zeigen ihn so); Bewegung ist der Flug (Zustand "
        "„fliegend“, auch „ausweichen“ fliegt auf). Im Wasser watet er: Verhalten „schwimmen“ zeigt "
        "Idle und die Wat-Animation, unter der Wasserlinie abgeschnitten (still stehend mit von = "
        "bis). PixelLab hat ihn mit ganzen Beinen gezeichnet (Hinweis des Autors); Schnitt in Zeile "
        "24 der Leinwand: Wasser bis zur Mitte der Unterschenkel, Füße unsichtbar (verglichen mit 26: "
        "Zehen schauen heraus, und 22: Beine fast weg, er wirkt schwimmend). Der geduckte Zustand "
        "„standing hunched“ steht mit eigenem Ring im Wasser und hat keine Füße; als „sitzen“ "
        "zeigte die App ihn auch an Land, und Ruhende im Wasser zählt sie als Tier am Boden "
        "(tierweg.ts). Er bleibt darum ungenutzt. Der Flug nach Osten zeigt in zwei Bildern den "
        "Bauch nach oben (PixelLab); Osten ist darum der gespiegelte Westflug.",
        {},
        "idle",
        waten=24,
        ost_aus_west=True,
    ),
    "strandlaeufer": Wahl("idle", "flying", VOGEL_SITZT, SITZ),
    "fledermaus": Wahl(
        "flying", "flying", "Fledermäuse stehen nicht am Boden: auch das Standbild ist der Flugzustand."
    ),
    "huhn": Wahl("idle", "walking", "Huhn steht (Idle); Bewegung ist Gehen und Picken am eigenen Zustand."),
    "gans": Wahl(
        "idle",
        "walking",
        "Gans steht (Idle), geht und pickt (Animation am Gehzustand); keine Schwimmfassung, "
        "schwimmende Gänse behalten die Wasserlinie. Fliegt auf mit dem Flügelschlag am Flugzustand "
        "(eigene Reihe, Wunsch des Autors 12.12.2026).",
        SITZ,
        flug="flying",
    ),
    "kormoran": Wahl("idle", "flying", VOGEL_SITZT + " Schwimmt mit eigenem Zustand.", SITZ, "swimming"),
    "pelikan": Wahl(
        "idle",
        "flying",
        "Pelikan steht am Ufer (Idle); Bewegung ist der Flügelschlag am Flugzustand (Befund des Autors "
        "12.12.2026: er lief nur, Pelikane fliegen auf; Zustand und Animation werkzeuge/tiere_natur.py). "
        "Schwimmt mit eigenem Zustand." + MENSCHENMASS + "1,2 m hoch, 21 Pixel.",
        SITZ,
        "swimming",
        massstab=0.57,
    ),
    "ente": Wahl(
        "idle",
        "flying",
        "Ente steht am Ufer (Idle), fliegt auf; im Wasser der Schwimmzustand.",
        {},
        "swimming",
    ),
    "schwan": Wahl(
        "idle",
        "flying",
        "Schwan steht am Ufer (Idle); im Wasser der Schwimmzustand." + MENSCHENMASS + "1,2 m hoch, 21 Pixel.",
        {},
        "swimming",
        massstab=0.7,
    ),
    # Kleine Säuger und Kriechtiere
    "maus": Wahl("walking on", "walking on", AUFRECHT),
    "ratte": Wahl("standing in", "standing in", AUFRECHT),
    "eichhoernchen": Wahl("standing on", "standing on", AUFRECHT),
    "praeriehund": Wahl(
        "idle",
        "walking on",
        "Präriehunde halten aufrecht Wache: Idle bleibt das Standbild, Laufen am Vierbeiner-Zustand.",
    ),
    "murmeltier": Wahl(
        "idle",
        "walking on",
        "Murmeltiere halten aufrecht Wache: Idle bleibt das Standbild, Laufen am Vierbeiner-Zustand.",
    ),
    "eidechse": Wahl(
        "standing on",
        "standing on",
        AUFRECHT + " „schlafen“ zeigt die flach ruhende Eidechse (Befund des Autors 12.12.2026: "
        "eingerollt wie eine Katze schläft keine Eidechse).",
        {"schlafen": "standing on"},
    ),
    "frosch": Wahl(
        "sitting",
        "wechsel:sitting:running",
        "Frosch sitzt; ohne Animation hüpft er im Wechsel von Sitzen und Sprung.",
    ),
    "krebs": Wahl("idle", "idle", "Krebs krabbelt seitwärts (Animation an Idle)."),
    "schildkroete": Wahl(
        "walking on", "walking on", AUFRECHT + " Schwimmt im Moor des Bayou.", {}, "swimming", "moor"
    ),
    "nutria": Wahl(
        "walking on", "walking on", AUFRECHT + " Schwimmt im Moor des Bayou.", {}, "swimming", "moor"
    ),
    "alligator": Wahl(
        "standing on",
        "wippen:standing on",
        AUFRECHT.replace(", an dem auch die Animation hängt", "")
        + " Keine Laufanimation (wippt); schwimmt im Moor des Bayou (auch auf der Pelikaninsel; "
        "das Moorwasser ist halb durchsichtig)."
        + MENSCHENMASS
        + "33 Pixel lang statt 60: Von vorn ist er gestaucht gezeichnet und wäre sonst breiter als "
        "zwei Menschen (Haupt-Chat 22.12.2026, Mittelwert).",
        {},
        "swimming",
        "moor",
        massstab=0.55,
    ),
    # Wasser
    "robbe": Wahl(
        "idle",
        "swimming",
        "Robbe liegt an Land (Idle); im Spiel schwimmt sie immer (Schwimmzustand)."
        + MENSCHENMASS
        + "1,6 m lang, 28 Pixel.",
        {},
        "swimming",
        massstab=0.53,
    ),
    "delfin": Wahl(
        "swimming",
        "swimming",
        NUR_WASSER
        + MENSCHENMASS
        + "30 Pixel lang statt 44: Von hinten wirkte er sonst wie ein Wal (Haupt-Chat 22.12.2026).",
        {},
        "swimming",
        massstab=0.5,
    ),
    "qualle": Wahl("swimming", "swimming", NUR_WASSER, {}, "swimming"),
    "hecht": Wahl("swimming", "swimming", NUR_WASSER, {}, "swimming"),
    # Insekten
    "schmetterling": Wahl(
        "idle",
        "flying",
        "Schmetterling mit offenen Flügeln; Flugbilder nur nach Süden, "
        "die anderen Richtungen nehmen sie mit.",
    ),
    "libelle": Wahl("idle", "idle", "Libelle schwebt (Animation an Idle)."),
    # Vierbeiner
    "hund": Wahl(
        "idle", "idle", VIERBEINER + " „schlafen“ zeigt den eingerollten Hund.", {"schlafen": "sleeping"}
    ),
    "dackel": Wahl(
        "idle",
        "idle",
        VIERBEINER + " Laufbilder nur nach Osten (Westen gespiegelt, Norden und Süden von der Seite).",
    ),
    "katze": Wahl(
        "idle",
        "idle",
        VIERBEINER + " „sitzen“ und „schlafen“ mit eigenen Zuständen.",
        {"sitzen": "sitting", "schlafen": "sleeping"},
    ),
    "fuchs": Wahl("idle", "idle", VIERBEINER),
    "kojote": Wahl("idle", "idle", VIERBEINER),
    "hase": Wahl("idle", "idle", "Hase sitzt geduckt (Idle) und hoppelt (Animation an Idle)."),
    "schwein": Wahl(
        "idle",
        "idle",
        VIERBEINER + " Von zwei Animationen das Traben (das Rennen fällt weg); „schlafen“ eigener Zustand.",
        {"schlafen": "sleeping"},
    ),
    "schaf": Wahl("idle", "idle", VIERBEINER),
    "ziege": Wahl("idle", "idle", VIERBEINER + " " + ZIEGE_LIEGT, {"liegen": "lying"}),
    "reh": Wahl(
        "idle",
        "idle",
        VIERBEINER + " " + LIEGT + " " + AEST + MENSCHENMASS + "1,2 m.",
        HUFTIER_RUHE,
        massstab=0.78,
    ),
    "hirsch": Wahl(
        "idle",
        "idle",
        VIERBEINER
        + " "
        + LIEGT
        + " "
        + AEST
        + MENSCHENMASS
        + "2,0 m mit Geweih wären 35; nicht höher als das Pferd.",
        HUFTIER_RUHE,
        massstab=0.93,
    ),
    "kuh": Wahl(
        "idle",
        "idle",
        VIERBEINER + " „liegen“: die liegende Kuh (PixelLab-Zustand heißt „sitting“, das Bild liegt; bis "
        "12.12.2026 als „sitzen“ geführt), „grasen“ mit gesenktem Kopf. Fester Maßstab 0,96 (Autor "
        "22.12.2026: „Die Kühe darfst du gerne realistisch groß machen“): Nach der Höhe (0,63) war die "
        "Kuh 17 hoch und reichte dem Erwachsenen (30,5) bis zur Hüfte. 0,96 gibt 26 hoch, den Rücken "
        "auf 16 Pixeln, Brusthöhe, und bleibt dicht am Bild (scharf).",
        {"liegen": "sitting", "grasen": "grazing"},
        massstab=0.96,
    ),
    "pferd": Wahl(
        "idle",
        "idle",
        VIERBEINER
        + " „grasen“ mit gesenktem Kopf."
        + MENSCHENMASS
        + "2,1 m mit Kopf wären 37 Pixel, das Bild reicht bis 29.",
        {"grasen": "grazing"},
        massstab=1,
    ),
    "pony": Wahl("idle", "idle", VIERBEINER + MENSCHENMASS + "1,3 m.", massstab=0.92),
    "bison": Wahl(
        "idle",
        "idle",
        VIERBEINER
        + MENSCHENMASS
        + "1,9 m wären 33; etwas höher als die Kuh, unter dem Pferd. Bis 22.12.2026 0,5 (24 × 26).",
        massstab=0.58,
    ),
    # Maschinen
    "lieferroboter": Wahl("idle", "idle", MASCHINE),
    "kehrroboter": Wahl("idle", "idle", MASCHINE),
    "roboterhund": Wahl("idle", "idle", "Roboterhund auf vier Beinen (Idle), Gang an Idle."),
    # Nachlieferung des Autors (23.11.2026, ki-roh/selected_characters_new.zip).
    "drohne": Wahl("idle", "idle", "Drohne schwebt (Animation an Idle, auch im Stand)."),
    "saugroboter": Wahl(
        "idle",
        "idle",
        MASCHINE + " Flacher Saugroboter mit Bürste und Licht. Fester Maßstab 0,35: Von der Seite "
        "misst er 24 × 24 px, weil die Draufsicht die Oberseite zeigt; nach der Höhe wäre er nur "
        "6 Spielpixel breit. Vorgabe des Hauptchats etwa 9–10 hoch und 14 breit neben der "
        "30-px-Figur, also gut 6 × 9 Spielpixel; 0,35 gibt gut 8 × 8 dazwischen.",
        massstab=0.35,
    ),
    "waschbaer": Wahl(
        "walking on",
        "walking on",
        "Idle steht halb aufgerichtet; Standbild ist der Vierbeiner-Zustand. Dessen Animation heißt "
        "„shifts its weight onto its hind legs“, die Bilder zeigen aber einen Gehzyklus auf vier "
        "Beinen (Beine wechseln, geprüft 23.11.2026): Bewegung.",
    ),
}
