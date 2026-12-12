// Dinge zum Ansehen überall im Spiel (Auftrag des Autors 12.12.2026 abends, Prüfung anfassbares, B6):
// Kasse, Radio, Jukebox, Schachbrett, Schachuhr, Truhe, Briefkasten, Klavier, Automat, Laptop,
// Fernglas, Globus, Glocke, Tresor, Wasserhahn und Schalter sehen bedienbar aus. Je Art ein Knoten
// mit zufälligen Sätzen ohne Person, Tageszeit und Wetter, damit er an jedem Ort passt. Die Auslöser
// „ding…“ setzt pipeline/abenteuer/ansehdinge.py (orte.json, Art gegenstand).

=== schachuhr ===
{~Eine Schachuhr. Beide Seiten zeigen fünf Minuten.|Du drückst den Knopf. Die andere Uhr tickt los, dann drückst du ihn noch einmal.|Die Fallblättchen hängen schon fast. Hier wird schnell gespielt.} #sprecher:erzaehler
-> END

=== schachbrett ===
{~Die Figuren stehen in der Grundstellung. Ein Brett, das auf eine Partie wartet.|Ein Brett mit Figuren. Die weiße Dame hat einen kleinen Kratzer.|Auf dem Brett steht eine angefangene Partie. Schwarz ist am Zug.} #sprecher:erzaehler
-> END

=== kasse ===
{~Eine Registrierkasse. Die Schublade ist zu, die Tasten sind abgegriffen.|Auf der Kasse klebt ein Aufkleber: „Nur bar“.|Die Kasse zeigt noch den letzten Betrag.} #sprecher:erzaehler
-> END

=== radio ===
{~Ein altes Radio. Leise läuft Musik, irgendwo zwischen zwei Sendern.|Du drehst am Knopf. Rauschen, dann ein Sportbericht.|Das Radio ist aus. Auf dem Gehäuse liegt ein bisschen Staub.} #sprecher:erzaehler
-> END

=== jukebox ===
{~Die Jukebox leuchtet. Ganz oben in der Liste steht ein Lied von früher.|Du suchst dir ein Lied aus, aber du hast gerade keine passende Münze.|Hinter dem Glas wartet eine Platte darauf, gespielt zu werden.} #sprecher:erzaehler
-> END

=== truhe ===
{~Eine schwere Truhe. Der Deckel ist zu, und er bleibt zu.|Die Truhe ist abgeschlossen. Das Schloss ist älter als du.|Du hebst den Deckel ein Stück an. Es riecht nach altem Holz.} #sprecher:erzaehler
-> END

=== briefkasten ===
{~Ein Briefkasten. Die Klappe quietscht.|Im Briefkasten liegt nichts für dich.|Auf dem Briefkasten steht ein Name, halb abgeblättert.} #sprecher:erzaehler
-> END

=== klavier ===
{~Du drückst eine Taste. Ein tiefer Ton, ein bisschen verstimmt.|Auf dem Notenpult liegen Noten mit Bleistiftnotizen.|Das Klavier ist zu. Du lässt den Deckel, wie er ist.} #sprecher:erzaehler
-> END

=== automat ===
{~Ein Automat. Die Knöpfe leuchten, aber du brauchst gerade nichts.|Hinter der Scheibe stehen Dosen und Flaschen in Reihen.|Der Automat brummt leise vor sich hin.} #sprecher:erzaehler
-> END

=== laptop ===
{~Ein Laptop. Der Bildschirm zeigt eine Anmeldung.|Auf dem Bildschirm ist ein Schachprogramm geöffnet, die Partie steht auf Pause.|Der Laptop ist zugeklappt.} #sprecher:erzaehler
-> END

=== fernglas ===
{~Du schaust hindurch. Alles ist ganz nah und ein bisschen unscharf.|Am Glas ist ein Fingerabdruck. Du wischst ihn weg.|Durch das Glas wandert dein Blick weit hinaus, Stück für Stück.} #sprecher:erzaehler
-> END

=== globus ===
{~Du drehst den Globus. Er bleibt irgendwo im Ozean stehen.|Auf dem Globus haben manche Länder Namen, die es so nicht mehr gibt.} #sprecher:erzaehler
-> END

=== glocke ===
Eine Glocke. Du läutest lieber nicht. #sprecher:erzaehler
-> END

=== tresor ===
Ein Tresor. Die Zahlen am Rad sind abgegriffen. Er bleibt zu. #sprecher:erzaehler
-> END

=== wasser ===
{~Du drückst auf den Griff. Kaltes Wasser.|Ein paar Tropfen, dann ein dünner Strahl. Das Wasser ist frisch.} #sprecher:erzaehler
-> END

=== schalter ===
{~Ein Schalter. Du lässt ihn lieber, wie er ist.|Neben dem Schalter steht, von Hand geschrieben: „Nicht berühren“.} #sprecher:erzaehler
-> END
