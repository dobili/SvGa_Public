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
}
