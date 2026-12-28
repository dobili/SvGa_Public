// Dinge zum Ansehen überall im Spiel (Auftrag des Autors 12.12.2026 abends, Prüfung anfassbares, B6):
// Kasse, Radio, Jukebox, Schachbrett, Schachuhr, Truhe, Briefkasten, Klavier, Automat, Laptop,
// Fernglas, Globus, Glocke, Tresor, Wasserhahn und Schalter sehen bedienbar aus. Je Art ein Knoten
// mit zufälligen Sätzen ohne Person, Tageszeit und Wetter, damit er an jedem Ort passt. Die Auslöser
// „ding…“ setzt pipeline/abenteuer/ansehdinge.py (orte.json, Art gegenstand).

// Wer fehlt und ab wann die Person wieder da ist, setzt die App (oberwelt/wiederda.ts); leer: unbekannt.
VAR werFehlt = ""
VAR wiederUm = ""
// Gegenstand „Monatskarte“ (App, regeln/dialogvariablen.ts) und das Reisefenster dazu.
VAR hatMonatskarte = false
EXTERNAL zeigeReisen()

// Dinge, deren Szene eine Person braucht, die gerade nicht da ist (`braucht` in orte.json, S2 23.12.2026).
=== niemand_da ===
{werFehlt != "":{werFehlt} ist gerade nicht hier|Wer dir hier weiterhelfen kann, ist gerade nicht da}{wiederUm != "":, erst wieder ab {wiederUm} Uhr}. Oben auf dem Himmelsbild kannst du mit „Warten …“ vorspulen. #sprecher:erzaehler
-> END

=== schachuhr ===
{~Eine Schachuhr. Beide Seiten zeigen fünf Minuten.|Du drückst den Knopf. Die andere Uhr tickt los, dann drückst du ihn noch einmal.|Eine Schachuhr. Die Knöpfe sind blank gedrückt, hier wird schnell gespielt.} #sprecher:erzaehler
-> END

// Probelauf Akt 3 (23.12.2026): Dasselbe Brett stand einmal in der Grundstellung und einmal mitten in
// der Partie. Jedes Bild hat jetzt seinen Knoten (ansehdinge.py, BRETTKNOTEN), die Sätze passen zusammen.
=== schachbrett_grundstellung ===
{~Die Figuren stehen in der Grundstellung. Ein Brett, das auf eine Partie wartet.|Alle Figuren stehen auf ihren Anfangsfeldern. Die weiße Dame hat einen kleinen Kratzer.} #sprecher:erzaehler
-> END

=== schachbrett_partie ===
{~Auf dem Brett steht eine angefangene Partie. Schwarz ist am Zug.|Eine angefangene Partie. Wer hier spielt, kommt bestimmt gleich wieder.} #sprecher:erzaehler
-> END

=== schachbrett_leer ===
{~Ein leeres Brett. Die Figuren hat jemand mitgenommen.|Ein Brett ohne Figuren. Ein Feld ist ein bisschen blasser als die anderen.} #sprecher:erzaehler
-> END

=== kasse ===
{~Eine Registrierkasse. Die Schublade ist zu, die Tasten sind abgegriffen.|Auf der Kasse klebt ein Aufkleber: „Nur bar“.|Die Kasse zeigt noch den letzten Betrag.} #sprecher:erzaehler
-> END

=== radio ===
{~Ein altes Radio. Leise läuft Musik, irgendwo zwischen zwei Sendern.|Du drehst am Knopf. Rauschen, dann ein Sportbericht.|Ein altes Radio, leise gestellt. Auf dem Gehäuse liegt ein bisschen Staub.} #sprecher:erzaehler
-> END

=== jukebox ===
{~Die Jukebox leuchtet. Ganz oben in der Liste steht ein Lied von früher.|Du suchst dir ein Lied aus, aber du hast gerade keine passende Münze.|Hinter dem Glas wartet eine Platte darauf, gespielt zu werden.} #sprecher:erzaehler
-> END

=== truhe ===
{~Eine schwere Truhe. Der Deckel ist zu, und er bleibt zu.|Die Truhe ist abgeschlossen. Das Schloss ist älter als du.|Du legst die Hand auf den Deckel. Altes Holz, ganz glatt.} #sprecher:erzaehler
-> END

=== briefkasten ===
{~Ein Briefkasten. Die Klappe quietscht.|Im Briefkasten liegt nichts für dich.|Auf dem Briefkasten steht ein Name, halb abgeblättert.} #sprecher:erzaehler
-> END

=== klavier ===
{~Du drückst eine Taste. Ein tiefer Ton, ein bisschen verstimmt.|Auf dem Notenpult liegen Noten mit Bleistiftnotizen.|Ein Klavier. Die Tasten in der Mitte sind heller als die anderen.} #sprecher:erzaehler
-> END

// Port Delacroix, Musikhaus als Ruine, und Museum Ironwood (S3, 23.12.2026): Die Sätze folgen dem Bild.
=== klavier_plane ===
{~Unter der Plane steht ein Klavier. Das Seil ist fest verknotet, nur die Pedale schauen heraus.|Du klopfst auf die Plane. Darunter summt leise eine Saite.} #sprecher:erzaehler
-> END

=== fahrkartenschalter ===
{~Ein alter Fahrkartenschalter. Hinter der Scheibe sitzt niemand mehr, durch die Lücke im Tresen gingen früher die Fahrkarten.|„Ticket“ steht über der Scheibe. Du rüttelst an der kleinen Tür daneben. Sie ist abgeschlossen.} #sprecher:erzaehler
-> END

=== automat ===
{~Ein Automat. Die Knöpfe leuchten, aber du brauchst gerade nichts.|Hinter der Scheibe stehen Dosen und Flaschen in Reihen.|Der Automat brummt leise vor sich hin.} #sprecher:erzaehler
-> END

=== laptop ===
{~Ein Laptop. Der Bildschirm zeigt eine Anmeldung.|Der Laptop will ein Passwort. Du kennst es nicht.} #sprecher:erzaehler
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

// Reisezeichen (Befund des Autors 25.12.2026, Hauptchat): An jeder Haltestelle und jedem Fahrplan geht es
// weiter. Mit der Monatskarte öffnet zeigeReisen das Reisefenster (Knopf „Reisen“), sonst sagt der Satz,
// was man braucht und wo es das gibt. hatMonatskarte setzt die App aus den Gegenständen.
=== haltestelle ===
{hatMonatskarte:
    Eine Haltestelle. Deine Monatskarte gilt in jeder Stadt, in der du schon warst. #sprecher:erzaehler
    ~ zeigeReisen()
- else:
    Eine Haltestelle. Mit einer Monatskarte fährst du von hier in jede Stadt, in der du schon warst. Es gibt sie am Zeitungsstand im Bahnhof von Riverton. #sprecher:erzaehler
}
-> END

=== abfahrten ===
{hatMonatskarte:
    Du liest die Abfahrten. Deine Monatskarte gilt in jeder Stadt, in der du schon warst. #sprecher:erzaehler
    ~ zeigeReisen()
- else:
    Du liest die Abfahrten. Mit einer Monatskarte fährst du von hier in jede Stadt, in der du schon warst. Es gibt sie am Zeitungsstand im Bahnhof von Riverton. #sprecher:erzaehler
}
-> END

=== hafenplan ===
{hatMonatskarte:
    Du liest den Fahrplan am Hafen. Deine Monatskarte gilt in jeder Stadt, in der du schon warst. #sprecher:erzaehler
    ~ zeigeReisen()
- else:
    Du liest den Fahrplan am Hafen. Mit einer Monatskarte fährst du von hier in jede Stadt, in der du schon warst. Es gibt sie am Zeitungsstand im Bahnhof von Riverton. #sprecher:erzaehler
}
-> END

=== reiseschalter ===
{hatMonatskarte:
    Der Fahrkartenschalter. Mit deiner Monatskarte brauchst du keine Fahrkarte. #sprecher:erzaehler
    ~ zeigeReisen()
- else:
    An der Scheibe vom Fahrkartenschalter klebt ein Zettel: „Monatskarten für alle Städte gibt es am Zeitungsstand im Bahnhof von Riverton.“ #sprecher:erzaehler
}
-> END

// In der Bahnhofshalle von Riverton steht der Zeitungsstand im selben Raum (Durchsicht Akt 2, 26.12.2026).
=== abfahrten_riverton ===
{hatMonatskarte:
    Du liest die Abfahrten. Deine Monatskarte gilt in jeder Stadt, in der du schon warst. #sprecher:erzaehler
    ~ zeigeReisen()
- else:
    Du liest die Abfahrten. Mit einer Monatskarte fährst du von hier in jede Stadt, in der du schon warst. Es gibt sie am Zeitungsstand, gleich hier in der Halle. #sprecher:erzaehler
}
-> END

=== reiseschalter_riverton ===
{hatMonatskarte:
    Der Fahrkartenschalter. Mit deiner Monatskarte brauchst du keine Fahrkarte. #sprecher:erzaehler
    ~ zeigeReisen()
- else:
    An der Scheibe vom Fahrkartenschalter klebt ein Zettel: „Monatskarten für alle Städte gibt es am Zeitungsstand hier in der Halle.“ #sprecher:erzaehler
}
-> END

// Ghost Town ist seit 1873 verlassen: eigene Sätze für die alte Kasse und Arjuns Funkgerät (28.12.2026).
=== kasse_alt ===
{~Eine alte Kasse. Die Schublade klemmt, darin liegt nur Staub.|Die Tasten der Kasse sind so schwer, dass du beide Daumen brauchst.} #sprecher:erzaehler
-> END

=== radio_alt ===
{~Ein altes Funkgerät. Es rauscht, dann piept es kurz, lang, kurz.|Das Funkgerät summt leise. Eine kleine Lampe glimmt.} #sprecher:erzaehler
-> END
