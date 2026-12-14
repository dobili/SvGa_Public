"""Geprüfte Ausnahmen der Prüfung B6 (anfassbares.py): Stelle → Grund. Regel: MENSCHLICHES_AUGE B6."""

# Schlüssel: „Karte Möbel x,y“ wie im Bericht.
# Schlussrunde „Text gegen Bild“ (8.12.2026, docs/spiel/auftraege/schluss_bilder.md): Bretter und
# Uhren, die ein Text erzählt; gespielt wird über die Figur oder den Auslöser daneben.
_FEST = (
    "Drachenfest: zwanzig Bretter auf Bierbänken rund um den Brunnen (Text 096); gespielt wird an Sols "
    "Drachentisch (Figur solFest), die übrigen Bretter sind Kulisse des Fests"
)
GEPRUEFT: dict[str, str] = {
    "jahrmarkt.festplatz n6Schachautomat 20,14": (
        "Der Schachautomat hat seinen eigenen Dialog-Auslöser schachautomat vor dem Tresen (20, 17), "
        "außerhalb des Suchfensters; der Getränkeautomaten-Auslöser dingAutomat1 passte nicht zum Bild "
        "(Befund des Autors 14.12.2026, Foto 05a) und ist entfernt."
    ),
    "riverton.bahnhofshalle rv14Fahrkartenschalter 2,1": (
        "Der Schalter ist fünf Reihen tief; sein Ansehen-Auslöser dingSchalter1 liegt an der Vorderkante "
        "(4, 5), außerhalb des Suchfensters (Kollisionsprüfung 13.12.2026: Schließfächer eine Reihe tiefer)."
    ),
    "summitCity.aussen ccSchachbrettKlein 30,26": _FEST,
    "summitCity.aussen ccSchachbrettKlein 42,26": _FEST,
    "summitCity.aussen ccSchachbrettKlein 23,31": _FEST,
    "summitCity.aussen ccSchachbrettKlein 42,33": _FEST,
    "summitCity.aussen ccSchachbrettKlein 38,35": _FEST,
    "summitCity.aussen ccSchachbrettKlein 27,39": _FEST,
    "summitCity.aussen ccSchachbrettKlein 11,10": (
        "Sols Brett auf dem Gipfel (Text 115): gespielt wird über Sol daneben"
    ),
    "summitCity.aussen sc12Schachuhr 10,10": (
        "Sols Uhr neben ihrem Brett auf dem Gipfel (Text 115): Sol daneben"
    ),
    "portDelacroix.aussen ccSchachbrettKlein 53,30": (
        "Brett auf Batistes Eimer (Text 195): gespielt wird über Batiste daneben"
    ),
    "wegGhostCapital.leuchtturm ccSchachbrettKlein 69,16": (
        "Abes Brett auf der Kiste (Text 243): gespielt wird über Abe daneben"
    ),
    "ghostTown.post gt12Postschalter 1,5": (
        "Postschalter mit Waage und Lampe: Ansprechpartner ist Arjun im Raum"
    ),
    "mapleFalls.dachboden mf2SchachbrettFiguren 7,5": (
        "Brett im Epilog auf dem Tisch unter dem runden Fenster: Auslöser brett direkt davor (7,6)"
    ),
    "mapleFalls.diner mf2SchachbrettFiguren 12,3": (
        "Brett am Schachabend (Nachspiel 044): gespielt wird das Simultan über Hector an der Theke"
    ),
    "mapleFalls.diner mf2SchachbrettFiguren 12,5": (
        "Brett am Schachabend (Nachspiel 044): gespielt wird das Simultan über Hector an der Theke"
    ),
    "mapleFalls.diner mf2SchachbrettFiguren 12,8": (
        "Brett am Schachabend (Nachspiel 044): gespielt wird das Simultan über Hector an der Theke"
    ),
    "mapleFalls.diner mf2SchachbrettFiguren 12,10": (
        "Brett am Schachabend (Nachspiel 044): gespielt wird das Simultan über Hector an der Theke"
    ),
    "mapleFalls.diner mf2SchachbrettFiguren 7,8": (
        "Brett am Schachabend (Nachspiel 044): gespielt wird das Simultan über Hector an der Theke"
    ),
    "cedarCreek.aussen ccSchachbrettKlein 44,5": (
        "Maries Brett auf der Kiste (herausforderer-1 bot_marie): gespielt wird über die Figur daneben"
    ),
    "wegCedarRiverton.bahndamm ccSchachbrettKlein 54,10": (
        "Quinns Brett auf der Kiste neben seinem Stuhl (weg-cedar-riverton quinn): gespielt wird über "
        "die Figur"
    ),
    # Dinge ohne freies Feld davor (ansehdinge.py, 12.12.2026): man spricht die Person daneben an.
    "desertSprings.antiquariat cc4Kasse 14,6": (
        "Kasse auf Okoros Tresen, er steht dahinter; angesprochen wird Okoro über den Tresen "
        "(ansehdinge.py fand kein freies Feld)"
    ),
    "mapleFalls.diner mf5Kassentheke 2,1": (
        "Kasse hinter der Theke, an der Hector bedient; angesprochen wird Hector (ansehdinge.py "
        "fand kein freies Feld)"
    ),
    "ironwood.kantine cc7AutomatFront 1,13": (
        "Automat in der Ecke der Kantine: nachts stellen die Tische der Nachtschicht den Weg zu "
        "(figurensperre um 23 bis 5 Uhr), deshalb ohne Auslöser"
    ),
    "ironwood.museum iw18SchalterWand 1,1": (
        "Lichtschalter in der Ecke hinter den Vitrinen, kein freies Feld davor; Kulisse"
    ),
    "mapleFalls.aussen mf4Briefkasten 25,22": (
        "Briefkasten am Laufweg der Briefträgerin und der Schülerin: das Feld davor ist ihr Weg, "
        "ein Auslöser dort würde sie versperren"
    ),
    "portDelacroix.musikhaus pd6KlavierPlane 1,3": (
        "Klavier unter der Plane an der Wand, davor stehen Regal und Tisch der Spieler; Kulisse des"
        " Musikhauses"
    ),
    "portDelacroix.musikhaus pd9KlavierBeige 17,9": (
        "Klavier an der Wand neben dem Eingang, das Feld davor ist der Weg der Statisten; Kulisse "
        "des Musikhauses"
    ),
}
