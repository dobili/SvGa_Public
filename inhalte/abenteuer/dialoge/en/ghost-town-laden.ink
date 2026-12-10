// Ort: Der Laden in Ghost Town (Akt 4): verstaubter Gemischtwarenladen gegenüber dem Saloon,
// Theke mit Kasse und Waage, leere Regale, hinten an der Ostwand die Treppe zum Zimmer darüber
// (Ortsdokument ghost-town.md, Abschnitte 1.0 und 1.3).
//
// Szene 99 der Story-Bibel (Abschnitt 29): Nach dem Fund des Postreiterabzeichens
// (ghost-town-saloon.fund_abzeichen) führt die Treppe in der Nacht in das Zimmer über dem Laden und
// von dort in die Erinnerung „Die letzte Kerze, 1866“ (erinnerung-siedlung.ink). Den Wechsel
// macht der Übergang `treppe` in orte.json (wenn: abzeichenGefunden und nicht kerzeGesehen).
// Einstiege wie in orte.json: treppe.
//
// Variablen: abzeichenGefunden setzt ghost-town-saloon.ink, kerzeGesehen erinnerung-siedlung.ink.

VAR abzeichenGefunden = false
VAR kerzeGesehen = false

// Treppe hinten im Laden. Vor dem Fund ist oben nur ein leeres Zimmer; nach dem Fund führt sie in
// die Erinnerung (Kapitel 57: Fetzen Rosentapete, Bettgestell aus Eisen); danach ist es wieder leer.
=== treppe ===
{
- kerzeGesehen:
    Upstairs the room is empty. The scrap of rose wallpaper hangs in the corner. #sprecher:erzaehler
    You leave it there. #sprecher:erzaehler
    -> END
- not abzeichenGefunden:
    The stairs creak, but they hold. Upstairs: an empty room, an iron bedstead, dust. #sprecher:erzaehler
    You go back down. #sprecher:erzaehler
    -> END
}
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 50 (006-023)): {held} stand am Fuß der Treppe; jetzt steigt er hinauf, bevor Tapete und Hand kommen.
You climb up. The steps hold. Upstairs, moonlight falls through a glassless window onto an iron bedstead. #sprecher:erzaehler #licht:nacht #uhr:nacht #gehe:held>11,3 #szenenbild:zimmerObenMond
In one corner hangs a scrap of wallpaper the size of your hand. Roses. #sprecher:erzaehler #bild:tapete_rosen
You lay your hand on it. #sprecher:erzaehler
This is where it was. #sprecher:ambrose #stimmung:still #bild:aus
-> END
