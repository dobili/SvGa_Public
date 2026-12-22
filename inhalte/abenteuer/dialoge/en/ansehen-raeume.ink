// Dinge zum Ansehen in den neuen Innenräumen (Spieltest, Prüfung B6 „Anfassbares ohne Wirkung“,
// docs/spiel/MENSCHLICHES_AUGE.md): Nach der Raumdurchsicht vom 7.12.2026 stehen dort Kasse,
// Globus, Laptop, Briefkasten und Truhe, die ein Mensch antippt. Beim ersten Ansehen ein Satz
// (manchmal mit Ambrose, geflüstert), danach ein zweiter. Keine Quests, keine Belohnungen. Muster
// wie ansehen-cedar-creek.ink; Variablen „angesehen…“, weil Ink-Besuchszähler einen neuen Dialog
// nicht überleben. Einstiege wie in orte.json: cafe_kasse, hochhaus_globus, polizei_laptop_empfang,
// polizei_laptop_schreibtisch, post_briefkasten, turnhalle_truhe, villa_globus, waerterhaus_truhe.

VAR angesehenCafeKasse = false
VAR angesehenHochhausGlobus = false
VAR angesehenPolizeiLaptopEmpfang = false
VAR angesehenPolizeiLaptopSchreibtisch = false
VAR angesehenPostBriefkasten = false
VAR angesehenTurnhalleTruhe = false
VAR angesehenVillaGlobus = false
VAR angesehenWaerterhausTruhe = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Capital Arena

=== cafe_kasse ===
{angesehenCafeKasse:
    Next to the till stands a tip jar. Someone has dropped a wooden pawn into it. #sprecher:erzaehler
- else:
    ~ angesehenCafeKasse = true
    An old cash register with a crank. A note beside it reads: “Chess players pay after the game.” #sprecher:erzaehler
}
-> END

=== hochhaus_globus ===
{angesehenHochhausGlobus:
    One little flag sits in the middle of the Atlantic. Perhaps a tournament on a ship. #sprecher:erzaehler
- else:
    ~ angesehenHochhausGlobus = true
    Tiny flags are pinned all over the globe, one beside the other. Every one a city that hosted a tournament. #sprecher:erzaehler
    {ambroseDa():
        So many journeys. And all of them for sixty-four squares. #sprecher:ambrose #stimmung:froh
    }
}
-> END

=== polizei_laptop_empfang ===
{angesehenPolizeiLaptopEmpfang:
    The screensaver keeps running. Nobody dares to switch it off. #sprecher:erzaehler
- else:
    ~ angesehenPolizeiLaptopEmpfang = true
    A screensaver is running on the laptop at the front desk. A little wooden horse hops across a board. #sprecher:erzaehler
}
-> END

=== polizei_laptop_schreibtisch ===
{angesehenPolizeiLaptopSchreibtisch:
    A list of results is tucked under the laptop. Almost every game ended in a draw. #sprecher:erzaehler
- else:
    ~ angesehenPolizeiLaptopSchreibtisch = true
    A closed laptop with a sticker on it. It says: “Police Chess Club, since 1962”. #sprecher:erzaehler
}
-> END

=== post_briefkasten ===
{angesehenPostBriefkasten:
    A postcard sticks halfway out of the slot. It has a single move written on it. #sprecher:erzaehler
- else:
    ~ angesehenPostBriefkasten = true
    A mailbox with a narrow slot. A note above it reads: “Correspondence chess, please post here.” #sprecher:erzaehler
    {ambroseDa():
        Correspondence chess. One move a week. #sprecher:ambrose #stimmung:laechelt
        I would have the time for it. #sprecher:ambrose #stimmung:laechelt
    }
}
-> END

// ---------------------------------------------------------------- Hochebene

=== turnhalle_truhe ===
{angesehenTurnhalleTruhe:
    At the very bottom of the chest lies a wooden chess piece. The king has lost the cross on his crown. #sprecher:erzaehler
- else:
    ~ angesehenTurnhalleTruhe = true
    An old wooden chest full of skipping ropes and cones. A single gym shoe lies on top. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Port Delacroix

=== villa_globus ===
{angesehenVillaGlobus:
    The Mississippi has been traced especially thick. All the way down to the Gulf. #sprecher:erzaehler
- else:
    ~ angesehenVillaGlobus = true
    A small globe on a brass stand. Someone has traced the rivers in ink. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Weg Ghost Town – Capital Arena

=== waerterhaus_truhe ===
{angesehenWaerterhausTruhe:
    The chest is locked. Through the keyhole it smells of tar and salt. #sprecher:erzaehler
- else:
    ~ angesehenWaerterhausTruhe = true
    A sea chest with brass corners. A lighthouse is carved into the lid. #sprecher:erzaehler
}
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
