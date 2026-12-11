"""Geprüfte Stellen der Prüfung hauptweg.py: Schlüssel „quest:schritt:art“ → Grund.

Warum eine eigene Datei: Die Gründe sind Text, die Prüfung bleibt so unter 400 Zeilen. Hier stehen
nur Stellen, an denen die Wegweisung aus einem angesehenen oder gefundenen Gegenstand, einer
Zeitbrücke oder dem Eingang einer Karte kommt (das Werkzeug liest nur den Dialog des Schritts) oder an
denen der Grundsatz des Autors (11.12.2026) bewusst anders gelöst ist; jeder Eintrag nennt die Stelle,
die den Weg zeigt.
"""

GEPRUEFT: dict[str, str] = {
    "mapleFalls.ersterAbend:2:ohne_wegweisung": (
        "Nach der ersten Nacht (Zimmer) geht {held} am Morgen hinunter; beim Betreten des Wohnzimmers "
        "spielt der Eingang maple-falls-wohnzimmer.morgen_mama: „Die Schule ist die Straße runter. Frag im "
        "Clubraum nach Coach Delgado und dem Schachteam.“"
    ),
    "ironwood.mamasFinale:0:ohne_wegweisung": (
        "Big Joe nennt die Adresse (ironwood-kantine.big_joe_erkennt): „Deine Oma wohnt noch in der Elm "
        "Street. Nummer zehn, das braune Haus mit den Blumenkästen.“ Das Haus ist der Eingang zu Mamas "
        "altem Zimmer."
    ),
    "ironwood.turnier:2:ohne_wegweisung": (
        "Die Partie ist der Clubkampf der Quest ironwood.clubkampf, die mit derselben Ankunft an der "
        "Hauptstraße beginnt; deren Weg (Big Joe in der Kantine, die Reihen von Hank und Priya) prüft "
        "hauptweg dort Schritt für Schritt."
    ),
    "ironwood.clubkampf:4:ohne_wegweisung": (
        "Nach dem Clubkampf folgen die Studientage und die Zeitbrücke joeRuftAn (ironwood-aussen."
        "joe_ruft_an): Mama holt {held} ab und fährt zum Werk (reise ironwood.aussen); dort spielt der Kauf "
        "vor dem Werkstor, Graham Hale wartet am Platz."
    ),
    "siliconBay.akademie:1:ohne_wegweisung": (
        "Schritt 1 ist das Erreichen der Glasbrücke (Ort, kein Dialog). Ihr Eingang weg-ironwood-silicon."
        "glasbruecke zeigt das Ziel: „Am anderen Ende stehen die Glastürme von Silicon Bay. Juno zeigt "
        "hinüber. ‚Die Akademie aus der Einladung.‘“ Die Brücke hat nur diesen einen Ausgang in die Stadt."
    ),
    "ghostTown.fernpartie:1:ohne_wegweisung": (
        "Nach dem Grab geht {rivale} in den Saloon (ghost-town-aussen.grab_erstes); dort verbringt man die "
        "Nacht, und der Fund hinter dem Tresen (ghost-town-saloon.fund_abzeichen) zeigt den Weg: „Gegenüber, "
        "auf der anderen Seite der Straße, liegt der Laden. Hinten darin führt eine Treppe hinauf zu dem "
        "Zimmer.“ Die Treppe führt in die Erinnerung mit der Kerze."
    ),
    "ghostTown.fernpartie:2:ohne_wegweisung": (
        "Die Erinnerung endet mit der Kerze; beim Wechsel zurück in den Laden spielt erinnerung-siedlung."
        "rueckkehr (orte.json, nachher) und nennt den Ort der Partie: „Morgen spielt ihr sie zu Ende, drüben "
        "im Saloon.“"
    ),
}
