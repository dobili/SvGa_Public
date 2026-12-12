"""Muster der Prüfung pipeline/abenteuer/textgegenstand.py: Dinge im Text und ihre Möbel auf der Karte.

Warum: ausgelagert, damit textgegenstand.py unter 400 Zeilen bleibt. Je Gegenstand ein Muster für das
Wort im Text (Erzählzeile) und eines für den Möbelnamen der Karte (Katalogschlüssel wie
„mf4Laterne“, „ca7Mikrofon2“, „rv27Stationsschild“). Dazu die Handlungen, die einen Ort verlangen
(„ins Mikrofon“, „auf der Bühne“), und Wendungen, nach denen ein Ding gerade nicht da ist.

Regel: MENSCHLICHES_AUGE X2 (Gezeigtes im Bild?), G2 (Ort im Text falsch), Befunde des Autors 8.12.2026
(Blechschild am Anleger, Plakat an jeder Laterne, Meisterin am Mikrofon, Rivalin „ins Mikrofon“).

Abhängigkeiten: Standardbibliothek.
"""

import re

# Gegenstand → (Wort im Text, Möbelname auf der Karte).
GEGENSTAENDE: dict[str, tuple[re.Pattern, re.Pattern]] = {
    "schild": (
        re.compile(r"\b(?:Blech|Holz|Orts|Straßen|Wander|Laden|Hinweis|Warn)?[Ss]child\b"),
        # Absperrböcke tragen das Schild „GESPERRT“ (mf9AbsperrbockBreit, Lockport- und Park-Steg),
        # ein Aushang ist ein Schild auf Pfosten (hb7Aushang, Hochebene; 9.12.2026).
        re.compile(r"schild|sign|wegweiser|tafel|plakat|absperrbock|aushang", re.I),
    ),
    "plakat": (re.compile(r"\bPlakat(?:e|en)?\b"), re.compile(r"plakat|poster|anschlag|litfa", re.I)),
    "mikrofon": (re.compile(r"\bMikrofon\b"), re.compile(r"mikro|micro", re.I)),
    "tafel": (
        re.compile(r"\b(?:Kreide|Blech|Schiefer|Anzeige)?[Tt]afel\b(?<!lange Tafel)"),
        re.compile(r"tafel|board|schild|fahrplan", re.I),
    ),
    # Nur Uhren, die an Wand oder Turm hängen; die Schachuhr steht auf dem Tisch, der Uhrschlag ist ein Klang.
    "uhr": (
        re.compile(r"\b(?:Wand|Turm|Bahnhofs|Kirch)uhr\b|\bUhr (?:an|über) der\b"),
        re.compile(r"uhr|clock", re.I),
    ),
    "kiste": (re.compile(r"\b(?:Holz)?[Kk]iste\b"), re.compile(r"kiste|crate|box|karton|truhe", re.I)),
    "laterne": (re.compile(r"\bLaterne\b"), re.compile(r"laterne|lamp|leuchte", re.I)),
    # Auf der Karte kein „Busch“ (wg4Busch, cc3Busch …), sonst zählen Hecken als Bus (9.12.2026).
    "bus": (
        re.compile(r"\b(?:Überland|Schul|Werks)?[Bb]us\b(?!se)"),
        re.compile(r"bus(?!halt|stop|ch)", re.I),
    ),
    "auto": (
        re.compile(r"\b(?:Auto|Lastwagen|Laster|Lieferwagen|Pick-up|Pickup|Wagen)\b"),
        re.compile(r"auto|wagen|car\b|truck|pickup|laster|van|transporter|foodtruck", re.I),
    ),
    "boot": (re.compile(r"\b(?:Boot|Ruderboot|Kahn|Lastkahn)\b"), re.compile(r"boot|kahn|boat|schiff", re.I)),
    "buehne": (re.compile(r"\b(?:Bühne|Podium|Podest)\b"), re.compile(r"buehne|podium|podest|stage", re.I)),
    "zelt": (re.compile(r"\bZelt\b"), re.compile(r"zelt|tent|pavillon", re.I)),
    # „faess“: Ölfässer (ds27Oelfaesser in der Garage von Desert Springs; 9.12.2026).
    "fass": (
        re.compile(r"\b(?:Fass|Ölfass|Ölkanister)\b"),
        re.compile(r"fass|faess|tonne|barrel|kanister", re.I),
    ),
    "leiter": (re.compile(r"\bLeiter\b(?!in)"), re.compile(r"leiter|ladder", re.I)),
    "brunnen": (re.compile(r"\bBrunnen\b"), re.compile(r"brunnen|fountain", re.I)),
    "fernrohr": (re.compile(r"\b(?:Teleskop|Fernrohr)\b"), re.compile(r"teleskop|fernrohr|telescope", re.I)),
}

# Satzteile, in denen das Ding gerade fehlt, nur gedacht oder anderswo ist: kein Fund.
ABWESEND = re.compile(
    r"\b(?:kein(?:e[nrms]?)?|nicht|nichts|ohne|weg|fehlt|fehlen|verschwunden|früher|einmal|damals|"
    r"stell dir|irgendwo|wie ein|wie eine|als ob|träum\w*|erinner\w*|gestern|morgen|bald|würde|wäre|"
    r"nächste|wann|fährt ohne|trägt|um den Hals|in die Hand|in der Hand|"
    r"unter dem Arm|lange Tafel)\b",
    re.I,
)
# Übergabe („reicht dir“): Kleines bringt die Figur in der Hand mit, Großes muss auf der Karte stehen
# (Befund des Autors 12.12.2026, Musikhaus-Saal: „Jemand reicht dir eine Leiter“, keine Leiter im Bild).
UEBERGABE = re.compile(r"\b(?:reicht|gibt|drückt) dir\b", re.I)
GROSS = frozenset({"leiter", "kiste", "fass"})

# Was durch ein Fenster, von oben, in der Ferne oder im Telefon erzählt wird, muss nicht im Bild sein.
FERNE = re.compile(
    r"\b(?:durchs? Fenster|draußen|in der Ferne|weit (?:hinten|weg)|am Horizont|auf dem Foto|"
    r"im Handy|auf dem Bildschirm|im Fernsehen|auf der Karte|im Buch|in der Zeitung)\b",
    re.I,
)

# „An jeder Laterne ein Plakat“: Menge → (Träger, Ding) aus dem Text.
JEDE = re.compile(r"\b[Aa]n jede[mnr]? (\w+) (?:hängt |klebt )?ein(?:e|en)? (\w+)")

# Handlung → (Muster im Text, Möbel, an dem die Figur stehen muss, höchstens so viele Felder weg).
HANDLUNGEN: dict[str, tuple[re.Pattern, re.Pattern, int]] = {
    "mikrofon": (
        re.compile(r"\b[Ii]ns Mikrofon\b|\b[Aa]m Mikrofon\b|\b[Aa]ns Mikrofon\b"),
        re.compile(r"mikro", re.I),
        2,
    ),
    "buehne": (
        re.compile(r"\bauf der Bühne\b|\bauf dem Podium\b|\bauf dem Podest\b"),
        re.compile(r"buehne|podium|podest|stage", re.I),
        1,
    ),
    "uhr": (
        re.compile(r"\bdrückt (?:auf )?die Uhr\b|\bdrückt auf die Uhr\b"),
        re.compile(r"uhr|clock|tisch", re.I),
        2,
    ),
    "tisch": (
        re.compile(
            r"\b(?:sitzt|spielt) (?:am|an einem) (?:Tisch|Brett|Klapptisch|Clubtisch)\b"
            r"|\bspielt (?:gerade |noch )?(?:Blitz|eine Partie|Partien)\b"
            # „Hinter ihr zieht Slick.“, „Slicks Hand bleibt … über dem Brett“ (Pavillon Riverton, 8.12.2026)
            r"|\bzieht \w+\.|\bzieht [A-Z]\w+\b(?! \w+ (?:aus|heraus|an|weg))|\büber dem Brett\b"
            r"|\bstellt (?:die Figuren|das Brett) auf\b|\bdrückt (?:auf )?die Uhr\b"
        ),
        re.compile(r"tisch|table|brett|board|schach", re.I),
        1,
    ),
    "tresen": (
        re.compile(r"\b(?:hinter|am) (?:dem |der )?(?:Tresen|Theke)\b"),
        re.compile(r"tresen|theke|counter|bar(?!re)|kasse", re.I),
        2,
    ),
}

# Haltung: Der Text lässt die Figur sich erst setzen oder aufstehen.
SETZT_SICH = re.compile(r"\bsetzt sich\b|\bnimmt Platz\b|\blässt sich (?:auf|in) \w+ (?:fallen|sinken)\b")
STEHT_AUF = re.compile(r"\bsteht auf\b|\bspringt auf\b|\berhebt sich\b")

# Bühnen und Podeste, auf denen man nicht von vorn hindurchlaufen darf (kollision false = Fund).
BUEHNE = re.compile(r"buehne|podium|podest", re.I)
BUEHNE_BEGEHBAR = re.compile(r"begehbar", re.I)

# Ort → Akt für den Bericht (Reihenfolge der Geschichte; Nebenorte beim Akt ihres Wegs).
AKT = {
    **dict.fromkeys(["mapleFalls", "wegMapleCedar", "cedarCreek", "kuerbishof"], 1),
    **dict.fromkeys(
        [
            "wegCedarRiverton",
            "riverton",
            "wegRivertonIronwood",
            "lockport",
            "ironwood",
            "steinbruch",
            "erinnerungLondon",
        ],
        2,
    ),
    **dict.fromkeys(
        [
            "wegIronwoodSilicon",
            "siliconBay",
            "pelikaninsel",
            "wegSiliconDelacroix",
            "portDelacroix",
            "wegDelacroixDesert",
            "desertSprings",
            "sternwarte",
        ],
        3,
    ),
}
