// Dinge zum Ansehen überall im Spiel (Auftrag des Autors 12.12.2026 abends, Prüfung anfassbares, B6):
// Kasse, Radio, Jukebox, Schachbrett, Schachuhr, Truhe, Briefkasten, Klavier, Automat, Laptop,
// Fernglas, Globus, Glocke, Tresor, Wasserhahn und Schalter sehen bedienbar aus. Je Art ein Knoten
// mit zufälligen Sätzen ohne Person, Tageszeit und Wetter, damit er an jedem Ort passt. Die Auslöser
// „ding…“ setzt pipeline/abenteuer/ansehdinge.py (orte.json, Art gegenstand).

=== schachuhr ===
{~A chess clock. Both sides show five minutes.|You press the button. The other clock starts ticking, so you press it again.|The flags are almost falling. People play fast here.} #sprecher:erzaehler
-> END

=== schachbrett ===
{~The pieces are in the starting position. A board waiting for a game.|A board with pieces. The white queen has a small scratch.|A game in progress stands on the board. It's Black to move.} #sprecher:erzaehler
-> END

=== kasse ===
{~A cash register. The drawer is shut, the keys are worn.|A sticker on the register says: “Cash only.”|The register still shows the last amount.} #sprecher:erzaehler
-> END

=== radio ===
{~An old radio. Music plays quietly, somewhere between two stations.|You turn the dial. Static, then a sports report.|The radio is off. A little dust lies on the case.} #sprecher:erzaehler
-> END

=== jukebox ===
{~The jukebox glows. At the top of the list is an old song.|You pick a song, but you don't have the right coin right now.|Behind the glass, a record is waiting to be played.} #sprecher:erzaehler
-> END

=== truhe ===
{~A heavy chest. The lid is shut, and it stays shut.|The chest is locked. The lock is older than you are.|You lift the lid a little. It smells of old wood.} #sprecher:erzaehler
-> END

=== briefkasten ===
{~A mailbox. The flap squeaks.|There's nothing in the mailbox for you.|A name is painted on the mailbox, half peeled off.} #sprecher:erzaehler
-> END

=== klavier ===
{~You press a key. A low note, a little out of tune.|Sheet music with pencil notes lies on the stand.|The piano is closed. You leave the lid as it is.} #sprecher:erzaehler
-> END

=== automat ===
{~A vending machine. The buttons light up, but you don't need anything right now.|Cans and bottles stand in rows behind the glass.|The machine hums quietly to itself.} #sprecher:erzaehler
-> END

=== laptop ===
{~A laptop. The screen shows a login.|A chess program is open on the screen, the game paused.|The laptop is closed.} #sprecher:erzaehler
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
