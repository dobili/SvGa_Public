"""Kopfanteil je Figur, von Hand gemessen (Befund des Autors 10.12.2026, Nr. 44/45: zu große Köpfe).

Warum eine eigene Datei: Die Tabelle ist lang, die Prüfung (kopfanteil.py) bleibt kurz (Regel 4).
Messung (Regel 7a, Claude am vergrößerten Standbild south, 32 × 32, Bögen mit Zeilenlineal): Scheitel ohne
Hut, Mütze und Dutt, Sohle ohne Bodenschatten. Kinn: Norm des Autors (11.12.2026, Kopfneubau) ist der Kopf
ohne Kopfbedeckung und ohne Bart; bei Bärtigen zählt das Kinn unter dem Bart (aus der Mundlinie geschätzt),
der Wert mit Bart steht nur zum Vergleich in werkzeuge/kopfneubau_mappe.py (privat; Günter neu: ohne Bart
0,43, mit Bart 0,46). Die Einträge unten stammen vom 10.12.2026 und maßen das Kinn mit Bart, außer den 15
Figuren des Kopfneubaus (Freigabe des Autors 12.12.2026, Vermerk „Kopfneubau“, ohne Bart gemessen, neu
gebaut mit „about 48 percent“); dazu die Altersgruppe wie in
pixellabhoehen.py (kind, jugend, erwachsen, alt). Neue Figuren hier eintragen; ``figurstil.py`` schreibt
für sie ein Lineal-Bild. Rolle im Gesamtbild: gelesen von kopfanteil.py.
"""

# Name → (Scheitel, Kinn, Sohle, Altersgruppe), Zeilen im Standbild
GEMESSEN: dict[str, tuple[int, int, int, str]] = {
    "abe": (3, 14, 30, "alt"),  # Kopfneubau 12.12.2026
    "abernathy": (2, 14, 29, "alt"),
    "ada": (2, 13, 30, "erwachsen"),
    "albescu": (0, 13, 30, "erwachsen"),
    "ambrose": (0, 9, 30, "erwachsen"),
    "ambrose-jung": (1, 11, 30, "erwachsen"),
    "anderssen": (1, 13, 30, "erwachsen"),  # 22.12.2026 (London 1851, neu gebaut)
    "annek": (1, 14, 30, "erwachsen"),
    "arceneaux": (2, 16, 30, "erwachsen"),
    "batiste": (5, 17, 30, "erwachsen"),
    "bea": (0, 16, 30, "jugend"),
    "bell": (6, 16, 30, "erwachsen"),
    "benji": (0, 16, 30, "jugend"),
    "big-joe": (1, 13, 30, "erwachsen"),  # Kopfneubau 12.12.2026 abends (Probe, Kinn ohne Bart)
    "blaeser": (1, 13, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "boateng": (2, 14, 30, "alt"),
    "bot-amaya": (1, 16, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-arjun": (2, 18, 31, "erwachsen"),
    "bot-bastian": (1, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-bodo": (0, 14, 31, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-clara": (1, 16, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-david": (2, 15, 30, "erwachsen"),  # 25.12.2026: ans Porträt angeglichen, ohne Hut
    "bot-defne": (1, 18, 30, "erwachsen"),
    "bot-dennis": (1, 16, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-derya": (1, 17, 30, "jugend"),
    "bot-doktor-falk": (2, 16, 30, "erwachsen"),  # Kopfneubau 12.12.2026
    "bot-elias": (1, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-ella": (1, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-erik": (1, 16, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-felix": (1, 17, 29, "jugend"),
    "bot-fiona": (3, 17, 28, "jugend"),
    "bot-fm-duarte": (2, 17, 29, "erwachsen"),
    "bot-frau-albrecht": (2, 14, 30, "alt"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-frau-demir": (1, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-frau-hoffmann": (2, 16, 30, "erwachsen"),  # Kopfneubau 12.12.2026
    "bot-frau-prof-reich": (2, 15, 30, "erwachsen"),  # Kopfneubau 12.12.2026
    "bot-frau-romero": (1, 16, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-frau-schulz": (1, 14, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-frau-sommer": (2, 14, 30, "erwachsen"),  # Kopfneubau 12.12.2026
    "bot-frau-wagner": (1, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-gm-berglund": (2, 15, 29, "alt"),  # Kopfneubau 12.12.2026
    "bot-gm-ivanova": (1, 16, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-gm-novak": (2, 14, 29, "alt"),  # Kopfneubau 12.12.2026
    "bot-gm-okoro": (1, 15, 30, "erwachsen"),  # Kopfneubau 12.12.2026 abends (Probe, Kinn ohne Bart)
    "bot-guenter": (2, 14, 30, "alt"),  # Kopfneubau 12.12.2026
    "bot-henry": (5, 17, 26, "kind"),
    "bot-herr-hartmann": (1, 14, 30, "erwachsen"),  # Kopfneubau 12.12.2026
    "bot-herr-krause": (1, 16, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-herr-kuehn": (2, 15, 29, "erwachsen"),  # Kopfneubau 12.12.2026
    "bot-herr-lorenz": (2, 14, 30, "alt"),  # Kopfneubau 12.12.2026
    "bot-herr-vogel": (0, 14, 31, "alt"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-herr-wolff": (0, 14, 30, "alt"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-herr-yilmaz": (1, 14, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-holger": (1, 14, 30, "erwachsen"),
    "bot-igor": (1, 16, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-im-becker": (2, 17, 30, "erwachsen"),
    "bot-im-kraft": (0, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-im-lindgren": (1, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-jakob": (1, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-jana": (1, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-johanna": (2, 18, 29, "erwachsen"),
    "bot-juna": (1, 17, 30, "jugend"),
    "bot-katrin": (1, 16, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-kiki": (5, 17, 26, "kind"),
    "bot-lars": (2, 15, 30, "erwachsen"),  # Kopfneubau 12.12.2026
    "bot-leyla": (1, 16, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-lina": (1, 17, 30, "jugend"),
    "bot-lotte": (4, 17, 27, "kind"),
    "bot-luca": (1, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-luis": (5, 16, 26, "kind"),
    "bot-mara": (1, 18, 30, "erwachsen"),
    "bot-marco": (1, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-marie": (4, 18, 27, "kind"),
    "bot-mats": (1, 16, 30, "erwachsen"),
    "bot-melek": (1, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-miriam": (2, 15, 30, "erwachsen"),  # Kopfneubau 12.12.2026
    "bot-moritz": (1, 16, 31, "jugend"),
    "bot-nele": (0, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-nora": (1, 14, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-ole": (1, 17, 30, "erwachsen"),
    "bot-oma-erna": (1, 18, 30, "alt"),
    "bot-oma-ilse": (1, 15, 30, "alt"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-onkel-bernd": (2, 14, 29, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-onkel-otto": (1, 15, 30, "alt"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-opa-heinz": (1, 13, 30, "alt"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-opa-walter": (1, 13, 30, "alt"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-philipp": (1, 16, 30, "erwachsen"),
    "bot-pia": (1, 17, 30, "erwachsen"),
    "bot-rolf": (1, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-ronja": (1, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-samira": (2, 16, 29, "erwachsen"),  # Kopfneubau 12.12.2026
    "bot-simon": (1, 16, 29, "erwachsen"),
    "bot-svenja": (1, 14, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-tante-hilde": (1, 17, 30, "alt"),
    "bot-tarik": (1, 15, 29, "erwachsen"),
    "bot-tom": (4, 16, 27, "kind"),
    "bot-trainer-maier": (1, 13, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-wgm-tanaka": (1, 18, 30, "erwachsen"),
    "bot-wim-okafor": (1, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "bot-yusuf": (1, 14, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "brick": (1, 14, 30, "jugend"),  # Bully-Clique 14.12.2026 (neu gebaut, Kopf 44 %)
    "buck": (2, 14, 30, "erwachsen"),
    "calloway": (1, 13, 29, "alt"),
    "carla": (3, 13, 30, "jugend"),
    "celeste": (1, 14, 30, "jugend"),
    "clover": (4, 16, 30, "kind"),
    "coach-delgado": (1, 14, 30, "erwachsen"),
    "coral": (5, 16, 26, "kind"),
    "dale": (5, 16, 29, "erwachsen"),
    "dante": (1, 14, 30, "jugend"),  # Bully-Clique 14.12.2026 (neu gebaut, Kopf 44 %)
    "darlene": (2, 15, 29, "erwachsen"),
    "dash": (1, 15, 30, "erwachsen"),
    "delphine": (1, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu, Gehen ohne Korb)
    "dex": (1, 17, 30, "jugend"),
    "dime": (1, 14, 29, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "dolores": (0, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "dot": (1, 17, 30, "alt"),
    "dunmore": (1, 15, 30, "erwachsen"),
    "earl": (2, 14, 29, "erwachsen"),
    "edna": (1, 17, 30, "alt"),
    "eli": (1, 14, 30, "kind"),  # 24.12.2026 (neu gebaut)
    "elias": (3, 14, 30, "erwachsen"),  # Blindschach 14.12.2026
    "emmett-bramwell": (1, 14, 30, "alt"),  # Varianten-Gegner 13.12.2026 (neu gebaut, Kopf 44 %)
    "ezra": (1, 16, 30, "erwachsen"),
    "fenwick": (1, 15, 30, "erwachsen"),
    "ferris": (2, 11, 30, "erwachsen"),  # S3 12.12.2026, Mütze nicht mitgezählt
    "gideon": (1, 16, 30, "erwachsen"),
    "graham-hale": (0, 15, 30, "erwachsen"),
    "greta": (1, 14, 29, "erwachsen"),
    "guidry": (2, 14, 28, "erwachsen"),
    "gus": (1, 16, 31, "erwachsen"),
    "hank": (1, 15, 30, "erwachsen"),
    "haraldsen": (1, 15, 30, "alt"),
    "harlan": (2, 15, 29, "alt"),
    "hector": (1, 14, 30, "erwachsen"),
    "held-0": (2, 16, 30, "jugend"),
    "heldin-0": (1, 15, 30, "jugend"),
    "henri": (1, 15, 29, "erwachsen"),
    "henrik": (1, 11, 30, "erwachsen"),  # S3 12.12.2026, Kinn unter dem Bart aus der Mundlinie
    "hollis": (5, 16, 29, "erwachsen"),
    "holloway": (2, 16, 29, "erwachsen"),
    "imani": (1, 16, 30, "jugend"),
    "imogen": (0, 13, 30, "erwachsen"),  # 25.12.2026: eigene Figur nach dem Porträt
    "ines-harrow": (2, 13, 29, "erwachsen"),  # Varianten-Gegner 13.12.2026 (neu gebaut, Kopf 44 %)
    "ivy": (6, 16, 26, "kind"),
    "joggerin": (3, 15, 29, "erwachsen"),
    "jojo": (1, 14, 30, "jugend"),  # Bully-Clique 14.12.2026 (neu gebaut, Kopf 44 %)
    "jonah": (5, 16, 26, "kind"),
    "joss": (1, 14, 30, "erwachsen"),
    "juniper": (2, 15, 29, "erwachsen"),
    "juno": (2, 15, 27, "jugend"),
    "kade": (1, 14, 30, "jugend"),
    "kapitaen": (3, 17, 30, "erwachsen"),
    "kellner": (1, 15, 30, "erwachsen"),
    "kellner-london": (1, 14, 30, "erwachsen"),
    "kettering": (1, 15, 30, "erwachsen"),
    "kieseritzky": (1, 15, 30, "erwachsen"),  # 22.12.2026 (London 1851, neu gebaut)
    "kiki": (1, 16, 30, "erwachsen"),
    "kip": (1, 13, 30, "jugend"),  # Bully 22.12.2026 (neu gebaut, Kopf 44 %)
    "kira": (1, 14, 30, "jugend"),
    "kit": (1, 15, 30, "jugend"),
    "kowalczyk": (2, 15, 30, "erwachsen"),
    "lebendschach-schwarz-bauer-a": (5, 16, 30, "kind"),  # Lebendschach 14.12., ohne Krone
    "lebendschach-schwarz-bauer-b": (3, 16, 30, "kind"),  # Lebendschach 14.12., ohne Krone
    "lebendschach-schwarz-bauer-c": (5, 16, 30, "kind"),  # Lebendschach 14.12., ohne Krone
    "lebendschach-schwarz-dame": (7, 16, 30, "kind"),  # Lebendschach 14.12., ohne Krone
    "lebendschach-schwarz-laeufer": (7, 17, 30, "kind"),  # Lebendschach 14.12., ohne Krone
    "lebendschach-schwarz-springer": (8, 16, 30, "kind"),  # Lebendschach 14.12., ohne Krone
    "lebendschach-schwarz-turm": (7, 16, 30, "kind"),  # Lebendschach 14.12., ohne Krone
    "lebendschach-weiss-bauer-a": (5, 16, 30, "kind"),  # Lebendschach 14.12., ohne Krone
    "lebendschach-weiss-bauer-b": (4, 16, 30, "kind"),  # Lebendschach 14.12., ohne Krone
    "lebendschach-weiss-bauer-c": (5, 16, 30, "kind"),  # Lebendschach 14.12., ohne Krone
    "lebendschach-weiss-dame": (8, 16, 30, "kind"),  # Lebendschach 14.12., ohne Krone
    "lebendschach-weiss-koenig": (9, 17, 30, "kind"),  # Lebendschach 14.12., ohne Krone
    "lebendschach-weiss-laeufer": (8, 17, 30, "kind"),  # Lebendschach 14.12., ohne Krone
    "lebendschach-weiss-springer": (9, 17, 30, "kind"),  # Lebendschach 14.12., ohne Krone
    "lebendschach-weiss-turm": (7, 16, 30, "kind"),  # Lebendschach 14.12., ohne Krone
    "lily": (6, 16, 26, "kind"),
    "lin": (2, 16, 29, "erwachsen"),
    "lou": (5, 18, 26, "kind"),
    "lucia": (1, 16, 30, "erwachsen"),
    "mae": (4, 14, 26, "kind"),
    "mags": (1, 15, 30, "erwachsen"),
    "marcus": (1, 16, 30, "jugend"),
    "marisol": (2, 13, 30, "erwachsen"),  # Blindschach 14.12.2026
    "mika": (1, 14, 30, "jugend"),  # Bully-Clique 14.12.2026 (neu gebaut, Kopf 44 %)
    "mira": (5, 15, 26, "kind"),
    "mo": (2, 16, 29, "erwachsen"),
    "mutter": (1, 15, 30, "erwachsen"),
    "ngata": (1, 16, 30, "erwachsen"),
    "nia": (1, 15, 30, "kind"),
    "nita-vell": (1, 14, 30, "alt"),  # Varianten-Gegner 13.12.2026 (neu gebaut, Kopf 44 %)
    "notzeltjunge": (1, 14, 29, "kind"),  # 22.12.2026 (neu gebaut)
    "nova": (1, 16, 30, "jugend"),
    "nova-pullover": (1, 16, 30, "jugend"),  # 23.12.2026: Nova in anderer Kleidung, Kopf unverändert
    "odette": (2, 16, 29, "alt"),
    "odile": (1, 16, 30, "erwachsen"),
    "okafor": (1, 15, 29, "alt"),
    "okoro": (2, 17, 30, "alt"),
    "old-pete": (1, 17, 30, "alt"),
    "oma-miller": (2, 15, 29, "alt"),
    "oma-ruth": (2, 15, 29, "alt"),
    "otis": (1, 16, 30, "erwachsen"),
    "owen": (5, 15, 26, "kind"),
    "caleb": (5, 15, 26, "kind"),  # umgezeichnet aus owen (28.12.2026)
    "patel": (1, 15, 30, "erwachsen"),
    "pepe": (3, 17, 30, "alt"),
    "pip": (1, 14, 30, "kind"),  # Blindschach 14.12.2026
    "pops": (4, 16, 30, "erwachsen"),
    "postreiter": (4, 15, 30, "erwachsen"),
    "pratt": (1, 16, 30, "alt"),
    "priya": (4, 16, 30, "erwachsen"),
    "pruitt": (1, 14, 30, "alt"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "rae": (4, 16, 30, "jugend"),  # Bully 22.12.2026 (neu gebaut, Kopf 44 %)
    "rafe-vell": (1, 12, 30, "jugend"),  # Varianten-Gegner 13.12.2026 (neu gebaut, Kopf 44 %)
    "ray": (5, 17, 30, "alt"),
    "ray-castillo": (3, 17, 30, "erwachsen"),
    "remy": (1, 17, 30, "jugend"),
    "rosa": (2, 16, 30, "erwachsen"),
    "rosalind": (1, 15, 30, "alt"),  # 23.12.2026 (statist.rentnerin, umgefärbt)
    "rosie": (1, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "ruben": (3, 12, 30, "erwachsen"),  # 22.12.2026 (neu gebaut, Kinn ohne Bart geschätzt)
    "ruth-keene": (2, 16, 30, "erwachsen"),
    "sam": (1, 15, 30, "jugend"),
    "schaffner": (5, 16, 30, "erwachsen"),
    "schiffskoch": (0, 15, 30, "erwachsen"),  # Kopfneubau 13.12.2026 (Wahl des Autors: neu)
    "silas": (2, 15, 30, "alt"),
    "skater-jo": (1, 11, 30, "jugend"),
    "slick": (2, 15, 29, "erwachsen"),
    "sloane": (1, 14, 30, "jugend"),  # Bully-Clique 14.12.2026 (neu gebaut, Kopf 44 %)
    "sol": (1, 15, 29, "erwachsen"),
    "statist.anglerin": (4, 16, 29, "erwachsen"),
    "statist.anzug": (1, 14, 30, "erwachsen"),
    "statist.arbeiter": (4, 15, 30, "erwachsen"),
    "statist.bademeister": (3, 14, 30, "erwachsen"),
    "statist.baeckerin": (1, 13, 30, "erwachsen"),  # neuer Statist 14.12.2026 (Befund 2, Kopf 44 %)
    "statist.bauer": (4, 16, 30, "erwachsen"),
    "statist.buerokraft": (1, 13, 30, "erwachsen"),  # neuer Statist 14.12.2026 (Befund 2, Kopf 44 %)
    "statist.einkaeuferin": (1, 14, 31, "erwachsen"),  # neuer Statist 14.12.2026 (Befund 2, Kopf 44 %)
    "statist.fahrer": (3, 15, 31, "erwachsen"),
    "statist.fischer": (3, 14, 30, "erwachsen"),
    "statist.frau": (1, 16, 30, "erwachsen"),
    "statist.gaertnerin": (1, 14, 29, "erwachsen"),  # neuer Statist 14.12.2026 (Befund 2, Kopf 44 %)
    "statist.handwerker": (1, 14, 30, "erwachsen"),  # neuer Statist 14.12.2026 (Befund 2, Kopf 44 %)
    "statist.hist": (4, 16, 30, "erwachsen"),
    "statist.hofhelfer": (1, 16, 30, "erwachsen"),
    "statist.holzfaeller": (4, 16, 30, "erwachsen"),
    "statist.jugend": (1, 15, 30, "jugend"),
    "statist.junge": (5, 15, 26, "kind"),
    "statist.kind-fernrohr": (5, 16, 26, "kind"),
    "statist.kind-weste-schwarz-a": (5, 16, 26, "kind"),
    "statist.kind-weste-schwarz-b": (5, 15, 26, "kind"),
    "statist.kind-weste-weiss-a": (5, 16, 26, "kind"),
    "statist.kind-weste-weiss-b": (6, 16, 25, "kind"),
    "statist.kindA": (5, 16, 26, "kind"),
    "statist.kindB": (5, 15, 26, "kind"),
    "statist.konzern": (2, 15, 29, "erwachsen"),
    "statist.lehrer": (1, 13, 29, "erwachsen"),  # neuer Statist 14.12.2026 (Befund 2, Kopf 44 %)
    "statist.london-blumenmaedchen": (2, 16, 30, "jugend"),
    "statist.london-dame": (2, 14, 29, "erwachsen"),
    "statist.london-herr": (4, 15, 30, "erwachsen"),
    "statist.london-kutscher": (4, 18, 30, "erwachsen"),
    "statist.london-laternenanzuender": (4, 17, 29, "erwachsen"),
    "statist.maedchen": (5, 16, 26, "kind"),
    "statist.mann": (1, 16, 30, "erwachsen"),
    "statist.musik": (2, 16, 28, "erwachsen"),
    "statist.oma-strick": (1, 14, 30, "alt"),  # neuer Statist 14.12.2026 (Befund 2, Kopf 44 %)
    "statist.opa-windjacke": (1, 13, 30, "alt"),  # neuer Statist 14.12.2026 (Befund 2, Kopf 44 %)
    "statist.radler": (3, 13, 30, "erwachsen"),
    "statist.radlerin": (4, 15, 30, "erwachsen"),
    "statist.ranger": (5, 15, 30, "erwachsen"),
    "statist.rentner": (4, 17, 30, "alt"),
    "statist.rentnerin": (1, 15, 30, "alt"),
    "statist.service": (2, 15, 30, "erwachsen"),
    "statist.sportler": (1, 14, 30, "erwachsen"),  # neuer Statist 14.12.2026 (Befund 2, Kopf 44 %)
    "statist.studentin": (1, 15, 30, "erwachsen"),
    "statist.tourist": (1, 14, 30, "erwachsen"),  # neuer Statist 14.12.2026 (Befund 2, Kopf 44 %)
    "statist.wanderer": (6, 18, 30, "erwachsen"),
    "tamsin": (5, 15, 26, "kind"),
    "teague": (2, 14, 28, "alt"),
    "theo": (1, 15, 30, "jugend"),
    "theron": (2, 16, 30, "erwachsen"),
    "tilly": (1, 15, 29, "kind"),  # Varianten-Gegner 13.12.2026 (neu gebaut, Kopf 44 %)
    "tobias": (1, 17, 30, "erwachsen"),
    "tomas": (2, 14, 30, "jugend"),
    "trey": (1, 14, 29, "jugend"),  # Bully-Clique 14.12.2026 (neu gebaut, Kopf 44 %)
    "turnierleiterin": (1, 15, 29, "erwachsen"),
    "victor": (1, 15, 30, "jugend"),
    "victor-pullover": (1, 13, 30, "jugend"),
    "victoria": (1, 16, 31, "jugend"),
    "victoria-pullover": (1, 16, 31, "jugend"),
    "walt": (1, 13, 30, "erwachsen"),
    "wanderer": (6, 18, 30, "erwachsen"),
    "ward": (1, 15, 29, "alt"),
    "wendell": (3, 14, 30, "alt"),  # Blindschach 14.12.2026
    "wren": (3, 12, 30, "erwachsen"),  # S3 12.12.2026, Scheitel unter dem Kletterhelm
    "zane": (2, 14, 30, "jugend"),  # Bully 22.12.2026 (neu gebaut, Kopf 44 %)
    "zeitungsjunge": (5, 16, 26, "kind"),
    "zeitungsleser": (4, 16, 30, "erwachsen"),
    "zoe": (2, 15, 31, "jugend"),
}
