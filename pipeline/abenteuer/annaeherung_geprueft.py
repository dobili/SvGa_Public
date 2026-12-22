"""Geprüfte Ausnahmen und offene Funde zu annaeherung.py: (Bild, Art des Befunds) → Grund.

``GEPRUEFT``: so gewollt. ``OFFEN``: gemessen, aber noch nicht geändert, weil eine Sperre im Katalog auf
alle Karten wirkt und erst im Spiel nachgestellt sein muss (Bedingung des Autors 22.12.2026: nichts
darf schlechter werden). Die Liste wird nur kürzer.
"""

GEPRUEFT: dict[tuple[str, str], str] = {
    ("ci8Drehkreuz", "schwebt"): "der Held geht durch den Arm des Drehkreuzes (Durchgang, gewollt)",
    ("mf21Wartehaeuschen", "schwebt"): "er steht auf der flachen Bodenplatte vor dem Häuschen",
    ("ntMammutbaumZweige", "schwebt"): "er steht auf dem moosigen Wurzelboden vor dem Stamm",
    ("rv5BettKopfRechts", "luft"): "bewusst grob: eine feine Maske öffnet eine geschlossene Fläche (Katalog)",
    ("mf12HalfpipeHolz", "luft"): "die Rampe ist ein Körper, die Mulde zeigt ihre Innenseite",
    ("pw7Feuerstelle", "luft"): "Ecken bewusst gesperrt, sonst leere Nischen hinter den Figuren am Feuer",
    ("rv12Steintisch", "luft"): "Lücke zwischen zwei Hockern unter der Tischplatte",
    ("sb8Glaswand", "luft"): "die Scheibe steht auf der weißen Bodenschiene unter dem Bild",
    ("wds20WegweiserErde", "luft"): "beschnittener Pfosten mit Kachelsperre, 9 px daneben",
    ("gc10Linse", "luft"): "runde Linse, die Ecken neben ihr sind mit Absicht zu (Fundstück an der Wand)",
    ("wsgGelVorn12", "luft"): "Unterkante der Glasbrücke: Darunter ist Luft, keine Lauffläche",
    ("wsgGelVorn16", "luft"): "Unterkante der Glasbrücke: Darunter ist Luft, keine Lauffläche",
    ("wsrTafel", "luft"): "beschnittene Anschlagtafel mit Kachelsperre, 10 px davor",
}

OFFEN: dict[tuple[str, str], str] = {
    ("cc4Fahrplan", "schwebt"): "3 px über den Pfosten; Katalogsperre endet an der Tafel, viele Karten",
    ("mf9Absperrbock", "schwebt"): "3 px, Lücke zwischen den Beinen",
    ("st8LoreLaengs", "schwebt"): "3 px, Bild 24 px hoch, Sperre nur bis 16",
    ("cr10SattelzugVorn", "schwebt"): "4 px auf der Stoßstange, Sperre endet an der letzten ganzen Kachel",
    ("fz12SattelzugVorn", "schwebt"): "4 px auf der Stoßstange, Sperre endet an der letzten ganzen Kachel",
    ("n6Zuckerwattewagen", "schwebt"): "4 px auf dem Rad, Sperre endet an der letzten ganzen Kachel",
    (
        "mf12JukeboxAn",
        "schwebt",
    ): "6 px; tiefere Sperre stört im Diner die Zeichentiefe in der Lücke zur Theke (heldtiefe.karten)",
    ("sa8Gitarrenkoffer", "schwebt"): "12 px im Koffer, der Katalog nennt 16 statt 32 px Höhe",
    ("sc16GelaenderEcke", "schwebt"): "das seitliche Geländer ist in der Mitte nicht gesperrt",
    ("fz11TraktorRechts", "luft"): "leere Ecke über der Motorhaube gesperrt",
    ("pwZelt", "luft"): "leere Ecken neben der Zeltspitze gesperrt",
    ("pwZeltGruen", "luft"): "leere Ecken neben der Zeltspitze gesperrt",
    ("pwZeltBeige", "luft"): "leere Ecken neben der Zeltspitze gesperrt",
    ("ci8ZugGraffiti", "luft"): "12 px leerer Bildrand vor dem Zug gesperrt",
    ("gt7Klavier", "luft"): "8 px leerer Bildrand vor dem Klavier gesperrt",
    ("pd7Angel", "luft"): "ganze Kacheln um eine dünne Rute gesperrt",
    ("mf5ThekeRechts", "luft"): "Kachelsperre der Szene neben dem schmalen Thekenende",
    ("baumstumpf", "luft"): "8 px leerer Bildrand am Stumpf gesperrt",
}
