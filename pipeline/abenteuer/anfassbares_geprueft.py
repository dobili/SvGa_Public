"""Geprüfte Ausnahmen der Prüfung B6 (anfassbares.py): Stelle → Grund. Regel: MENSCHLICHES_AUGE B6."""

# Schlüssel: „Karte Möbel x,y“ wie im Bericht.
# Schlussrunde „Text gegen Bild“ (8.12.2026, docs/spiel/auftraege/schluss_bilder.md): Bretter und
# Uhren, die ein Text erzählt; gespielt wird über die Figur oder den Auslöser daneben.
_FEST = (
    "Drachenfest: zwanzig Bretter auf Bierbänken rund um den Brunnen (Text 096); gespielt wird an Sols "
    "Drachentisch (Figur solFest), die übrigen Bretter sind Kulisse des Fests"
)
_MIRA = "Miras drei Bretter neben ihr am Bordstein; sie spielt daran, angesprochen wird Mira (27.12.2026)"
_UHR = "Schachuhren auf den Steintischen (28.12.2026); gespielt wird über die Leute dort"
GEPRUEFT: dict[str, str] = {
    "pinewoodCamp.aussen ccSchachbrettKlein 26,28": (
        "Räuberschach der Kinder am Picknicktisch; angesprochen werden die beiden (28.12.2026)."
    ),
    "riverton.pavillon rv28Schachuhr 4,8": _UHR,
    "portDelacroix.turnhalle rv28Schachuhr 3,11": _UHR,
    "portDelacroix.turnhalle rv28Schachuhr 7,11": _UHR,
    "portDelacroix.turnhalle rv28Schachuhr 7,7": _UHR,
    "riverton.pavillon rv28Schachuhr 20,8": _UHR,
    "riverton.pavillon rv28Schachuhr 4,16": _UHR,
    "wegCedarRiverton.bahndamm ccSchachbrettKlein 39,4": (
        "Marian Shaws Brett neben ihr auf der Bank; angesprochen wird sie (28.12.2026)."
    ),
    "crossroads.aussen ccSchachbrettKlein 33,28": _MIRA,
    "crossroads.aussen ccSchachbrettKlein 33,29": _MIRA,
    "crossroads.aussen ccSchachbrettKlein 33,30": _MIRA,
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
    "summitCity.aussen ccSchachbrettKlein 31,26": _FEST,
    "summitCity.aussen ccSchachbrettKlein 32,26": _FEST,
    "summitCity.aussen ccSchachbrettKlein 42,26": _FEST,
    "summitCity.aussen ccSchachbrettKlein 43,26": _FEST,
    "summitCity.aussen ccSchachbrettKlein 44,26": _FEST,
    "summitCity.aussen ccSchachbrettKlein 23,31": _FEST,
    "summitCity.aussen ccSchachbrettKlein 24,31": _FEST,
    "summitCity.aussen ccSchachbrettKlein 25,31": _FEST,
    "summitCity.aussen ccSchachbrettKlein 42,33": _FEST,
    "summitCity.aussen ccSchachbrettKlein 43,33": _FEST,
    "summitCity.aussen ccSchachbrettKlein 44,33": _FEST,
    "summitCity.aussen ccSchachbrettKlein 38,35": _FEST,
    "summitCity.aussen ccSchachbrettKlein 39,35": _FEST,
    "summitCity.aussen ccSchachbrettKlein 40,35": _FEST,
    "summitCity.aussen ccSchachbrettKlein 27,39": _FEST,
    "summitCity.aussen ccSchachbrettKlein 28,39": _FEST,
    "summitCity.aussen ccSchachbrettKlein 29,39": _FEST,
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
    "mapleFalls.diner mf2SchachbrettFiguren 12,2": (
        "Brett am Schachabend (Nachspiel 044): gespielt wird das Simultan über Hector an der Theke"
    ),
    "mapleFalls.diner mf2SchachbrettFiguren 12,4": (
        "Brett am Schachabend (Nachspiel 044): gespielt wird das Simultan über Hector an der Theke"
    ),
    "mapleFalls.diner mf2SchachbrettFiguren 12,8": (
        "Brett am Schachabend (Nachspiel 044): gespielt wird das Simultan über Hector an der Theke"
    ),
    "mapleFalls.diner mf2SchachbrettFiguren 12,10": (
        "Brett am Schachabend (Nachspiel 044): gespielt wird das Simultan über Hector an der Theke"
    ),
    "mapleFalls.diner mf2SchachbrettFiguren 7,9": (
        "Brett am Schachabend (Nachspiel 044): gespielt wird das Simultan über Hector an der Theke"
    ),
    "cedarCreek.aussen ccSchachbrettKlein 44,5": (
        "Maries Brett auf der Kiste (herausforderer-1 bot_marie): gespielt wird über die Figur daneben"
    ),
    # Dinge auf einer Theke (seit 23.12.2026 mit ihrem echten Feld gerechnet): Der Auslöser liegt an der
    # Vorderkante der Theke, eine Reihe unter dem Suchfenster.
    "ironwood.kantine iw10Kasse 7,5": (
        "Der Ansehen-Auslöser dingKasse1 liegt an der Vorderkante der Ausgabe (8, 8), direkt vor der Kasse"
    ),
    "siliconBay.kellerclub mf2SchachbrettFiguren 7,7": (
        "Novas Brett: Gespielt wird über Nova, die davor sitzt; angesprochen wird sie (27.12.2026)."
    ),
    "siliconBay.eisenwaren rv5Kasse 5,4": (
        "Man spricht den alten Herrn an der Theke an: Auslöser eisenwaren davor (6, 7)"
    ),
    "summitCity.bergladen cc4Kasse 2,3": "Man spricht am Laden an: Auslöser theke direkt davor (2, 6)",
    # Dinge ohne freies Feld davor (ansehdinge.py, 12.12.2026): man spricht die Person daneben an.
    "desertSprings.antiquariat cc4Kasse 16,5": (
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
        "Der Schalter ist vier Reihen hoch; sein Ansehen-Auslöser dingSchalter1 liegt an der Vorderkante "
        "(3, 4) und damit außerhalb des Suchfensters"
    ),
    "mapleFalls.aussen mf4Briefkasten 25,22": (
        "Briefkasten am Laufweg der Briefträgerin und der Schülerin: das Feld davor ist ihr Weg, "
        "ein Auslöser dort würde sie versperren"
    ),
}
