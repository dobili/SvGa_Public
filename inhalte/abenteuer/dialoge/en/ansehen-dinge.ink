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
{werFehlt != "":{werFehlt} isn't here right now|The person who can help you here is away right now}{wiederUm != "":, not until {wiederUm}:00}. On the sky picture at the top, “Wait …” skips ahead. #sprecher:erzaehler
-> END

=== schachuhr ===
{~A chess clock. Both sides show five minutes.|You press the button. The other clock starts ticking, so you press it again.|A chess clock. The buttons are worn shiny; people play fast here.} #sprecher:erzaehler
-> END

// Probelauf Akt 3 (23.12.2026): Dasselbe Brett stand einmal in der Grundstellung und einmal mitten in
// der Partie. Jedes Bild hat jetzt seinen Knoten (ansehdinge.py, BRETTKNOTEN), die Sätze passen zusammen.
=== schachbrett_grundstellung ===
{~The pieces are in the starting position. A board waiting for a game.|All the pieces stand on their starting squares. The white queen has a small scratch.} #sprecher:erzaehler
-> END

=== schachbrett_partie ===
{~A game in progress stands on the board. It's Black to move.|A game in progress. Whoever is playing will surely be back soon.} #sprecher:erzaehler
-> END

=== schachbrett_leer ===
{~An empty board. Someone has taken the pieces.|A board without pieces. One square is a little paler than the others.} #sprecher:erzaehler
-> END

=== kasse ===
{~A cash register. The drawer is shut, the keys are worn.|A sticker on the register says: “Cash only.”|The register still shows the last amount.} #sprecher:erzaehler
-> END

=== radio ===
{~An old radio. Music plays quietly, somewhere between two stations.|You turn the dial. Static, then a sports report.|An old radio, turned down low. A little dust lies on the case.} #sprecher:erzaehler
-> END

=== jukebox ===
{~The jukebox glows. At the top of the list is an old song.|You pick a song, but you don't have the right coin right now.|Behind the glass, a record is waiting to be played.} #sprecher:erzaehler
-> END

=== truhe ===
{~A heavy chest. The lid is shut, and it stays shut.|The chest is locked. The lock is older than you are.|You put your hand on the lid. Old wood, very smooth.} #sprecher:erzaehler
-> END

=== briefkasten ===
{~A mailbox. The flap squeaks.|There's nothing in the mailbox for you.|A name is painted on the mailbox, half peeled off.} #sprecher:erzaehler
-> END

=== klavier ===
{~You press a key. A low note, a little out of tune.|Sheet music with pencil notes lies on the stand.|A piano. The keys in the middle are lighter than the others.} #sprecher:erzaehler
-> END

// Port Delacroix, Musikhaus als Ruine, und Museum Ironwood (S3, 23.12.2026): Die Sätze folgen dem Bild.
=== klavier_plane ===
{~There's a piano under the tarp. The rope is tied tight, and only the pedals peek out.|You knock on the tarp. Underneath, a string hums softly.} #sprecher:erzaehler
-> END

=== fahrkartenschalter ===
{~An old ticket counter. No one sits behind the glass anymore. Tickets used to pass through the gap in the counter.|The sign above the glass says “Ticket.” You rattle the little door beside it. It's locked.} #sprecher:erzaehler
-> END

=== automat ===
{~A vending machine. The buttons light up, but you don't need anything right now.|Cans and bottles stand in rows behind the glass.|The machine hums quietly to itself.} #sprecher:erzaehler
-> END

=== laptop ===
{~A laptop. The screen shows a login.|The laptop wants a password. You don't know it.} #sprecher:erzaehler
-> END

=== fernglas ===
{~You look through it. Everything is very close and a little blurry.|There's a fingerprint on the lens. You wipe it off.|Through the lens your gaze travels far out, bit by bit.} #sprecher:erzaehler
-> END

=== globus ===
{~You spin the globe. It stops somewhere in the ocean.|Some countries on the globe have names that don't exist anymore.} #sprecher:erzaehler
-> END

=== glocke ===
A bell. You'd rather not ring it. #sprecher:erzaehler
-> END

=== tresor ===
A safe. The numbers on the dial are worn. It stays shut. #sprecher:erzaehler
-> END

=== wasser ===
{~You press the handle. Cold water.|A few drops, then a thin stream. The water is fresh.} #sprecher:erzaehler
-> END

=== schalter ===
{~A switch. You'd rather leave it as it is.|Next to the switch, handwritten: “Do not touch.”} #sprecher:erzaehler
-> END

// Reisezeichen (Befund des Autors 25.12.2026, Hauptchat): An jeder Haltestelle und jedem Fahrplan geht es
// weiter. Mit der Monatskarte öffnet zeigeReisen das Reisefenster (Knopf „Reisen“), sonst sagt der Satz,
// was man braucht und wo es das gibt. hatMonatskarte setzt die App aus den Gegenständen.
=== haltestelle ===
{hatMonatskarte:
    A bus stop. Your monthly pass is good for every town you've already been to. #sprecher:erzaehler
    ~ zeigeReisen()
- else:
    A bus stop. With a monthly pass, you can go from here to any town you've already been to. You can buy one at the newsstand in Riverton station. #sprecher:erzaehler
}
-> END

=== abfahrten ===
{hatMonatskarte:
    You read the departures. Your monthly pass is good for every town you've already been to. #sprecher:erzaehler
    ~ zeigeReisen()
- else:
    You read the departures. With a monthly pass, you can go from here to any town you've already been to. You can buy one at the newsstand in Riverton station. #sprecher:erzaehler
}
-> END

=== hafenplan ===
{hatMonatskarte:
    You read the timetable at the harbor. Your monthly pass is good for every town you've already been to. #sprecher:erzaehler
    ~ zeigeReisen()
- else:
    You read the timetable at the harbor. With a monthly pass, you can go from here to any town you've already been to. You can buy one at the newsstand in Riverton station. #sprecher:erzaehler
}
-> END

=== reiseschalter ===
{hatMonatskarte:
    The ticket window. With your monthly pass, you don't need a ticket. #sprecher:erzaehler
    ~ zeigeReisen()
- else:
    A note is taped to the glass of the ticket window: “Monthly passes for all towns at the newsstand in Riverton station.” #sprecher:erzaehler
}
-> END

// In der Bahnhofshalle von Riverton steht der Zeitungsstand im selben Raum (Durchsicht Akt 2, 26.12.2026).
=== abfahrten_riverton ===
{hatMonatskarte:
    You read the departures. Your monthly pass is good for every town you've already been to. #sprecher:erzaehler
    ~ zeigeReisen()
- else:
    You read the departures. With a monthly pass, you can go from here to any town you've already been to. You can buy one at the newsstand right here in the hall. #sprecher:erzaehler
}
-> END

=== reiseschalter_riverton ===
{hatMonatskarte:
    The ticket window. With your monthly pass, you don't need a ticket. #sprecher:erzaehler
    ~ zeigeReisen()
- else:
    A note is taped to the glass of the ticket window: “Monthly passes for all towns at the newsstand here in the hall.” #sprecher:erzaehler
}
-> END

// Ghost Town ist seit 1873 verlassen: eigene Sätze für die alte Kasse und Arjuns Funkgerät (28.12.2026).
=== kasse_alt ===
{~An old cash register. The drawer is stuck, and there's only dust inside.|The keys of the register are so stiff that you need both thumbs.} #sprecher:erzaehler
-> END

=== radio_alt ===
{~An old radio set. It hisses, then it beeps short, long, short.|The radio set hums softly. A little lamp glows.} #sprecher:erzaehler
-> END
