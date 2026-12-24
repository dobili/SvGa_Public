// Ort: Fahrradschuppen hinter der Werkstatt von Mrs. Albescu in Riverton (Akt 2).
// Gegenstand: Fahrrad. Szene 33 der Story-Bibel: Quest riverton.schuppen wartet auf den Knoten
// „fahrrad“ und gibt den Gegenstand fahrrad (W3). Die Tür öffnet sich erst mit schuppenOffen
// (riverton-aussen.albescu_schluessel). Runde 11: nach dem Roman, Kapitel 20.

VAR held = "Du"
VAR fahrradErhalten = false
// Wetter draußen (oberwelt/kartenjahreszeit.ts): „schnee“ nach dem Kauf des Werks, sonst „regen“.
VAR wetter = ""
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

=== fahrrad ===
// Kapitel 20: „Es soll fahren. Nicht stehen.“ Musik riverton.gitarre, Klingel als Geräusch des
// Fahrrads (fahrradklingel, 21_Klangplan.md).
{fahrradErhalten:
    Where the bike stood there is now a clean patch in the dust. #sprecher:erzaehler
    -> END
}
~ fahrradErhalten = true
Inside it smells of rubber and dust. Under a tarp stands a bicycle, red, with a butterfly on the bell. #sprecher:erzaehler #musik:riverton.gitarre
Mine. He built it for me when we got married. #sprecher:albescu #stimmung:nachdenklich
Thirty years I rode it to the workshop every single day. #sprecher:albescu #stimmung:nachdenklich
She lays her hand on the handlebars. Dust clings to her fingers. #sprecher:erzaehler
My knees won't do it anymore. #sprecher:albescu #stimmung:bitter
Take it. #sprecher:albescu #stimmung:laechelt
* [“I can't accept this …”]
    It's meant to roll. Not to stand still. #sprecher:albescu #stimmung:laechelt
    A bike that stands still is just a frame. #sprecher:albescu #stimmung:laechelt
* [Touch the handlebars]
    You see. It's meant to roll, not to stand still. #sprecher:albescu #stimmung:froh
- Ride it far. And if the chain jumps, you come here and I'll show you how to fix it. #sprecher:albescu #stimmung:laechelt
I don't need knees for that. #sprecher:albescu #stimmung:lacht
You press the bell. It still works. #sprecher:erzaehler #klang:fahrradklingel
{ambroseDa():
    A carriage with a bell and a butterfly. In my day that would have needed a coachman. #sprecher:ambrose #stimmung:lacht
    And a second horse for the coachman. #sprecher:ambrose #stimmung:lacht
}
Juno writes in the journal: “Bicycle. Red. With a butterfly.” #sprecher:erzaehler
Below, smaller: “Mrs. A. cried, but the good kind.” #sprecher:erzaehler
Then you wheel the bike out {wetter == "schnee":into the snow|into the rain}. #sprecher:erzaehler
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
