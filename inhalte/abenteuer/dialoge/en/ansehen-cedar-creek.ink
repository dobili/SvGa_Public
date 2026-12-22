// Dinge zum Ansehen in den Innenräumen von Cedar Creek (Akt 1): Bibliothek, Archiv, Waschsalon.
//
// Je Raum drei Gegenstände (im Archiv zwei, dazu Karton und Programmheft der Geschichte) ohne
// Spielwirkung (docs/spiel/09_Weltbeschreibung.md, Abschnitt 3 Punkt 2 und 5.3): beim ersten
// Ansehen ein Satz (manchmal mit Ambrose), danach ein zweiter. Keine Quests, keine Belohnungen.
// Einstiege wie in orte.json: zeitungsregal, globus, schild_fluestern, boxerfoto, wasserfleck,
// zettel_turm, comicheft, automat, kellertuer.
//
// Variablen „angesehen…“ je Gegenstand, weil Ink-Besuchszähler einen neuen Dialog nicht
// überleben (siehe ansehen-maple-falls.ink).

VAR angesehenZeitungsregal = false
VAR angesehenGlobus = false
VAR angesehenSchildFluestern = false
VAR angesehenBoxerfoto = false
VAR angesehenWasserfleck = false
VAR angesehenTreppenhaus = false
VAR angesehenZettelTurm = false
VAR angesehenComicheft = false
VAR angesehenAutomat = false
VAR angesehenKellertuer = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Bibliothek

=== zeitungsregal ===
{angesehenZeitungsregal:
    The local paper has a chess problem: “White to move. Solution next week.” Someone has already solved it in pencil. #sprecher:erzaehler
- else:
    ~ angesehenZeitungsregal = true
    A shelf of newspapers from all over the world. The newest is from yesterday, the oldest from 1890. #sprecher:erzaehler
}
-> END

=== globus ===
{angesehenGlobus:
    Someone has drawn a tiny pencil cross next to Lagos on the globe. #sprecher:erzaehler
- else:
    ~ angesehenGlobus = true
    An old globe with yellowed oceans. Some of the countries on it don't exist anymore. #sprecher:erzaehler
    {ambroseDa():
        I'm looking for New Orleans. There. #sprecher:ambrose #stimmung:froh
        It's still there. #sprecher:ambrose #stimmung:froh
    }
}
-> END

=== schild_fluestern ===
{angesehenSchildFluestern:
    The “Please whisper” sign hangs crooked. Maybe someone laughed too loud. #sprecher:erzaehler
- else:
    ~ angesehenSchildFluestern = true
    A small sign hangs next to the window: “Please whisper”. #sprecher:erzaehler
    {ambroseDa():
        Whispering. That I can do. #sprecher:ambrose #stimmung:laechelt
        You're the only one who can hear me anyway. #sprecher:ambrose #stimmung:laechelt
    }
}
-> END

// ---------------------------------------------------------------- Archiv

// Tür zum Treppenhaus im Vorraum (Karte aus Runde 11, Auslöser treppenhaus in orte.json).
=== treppenhaus ===
{angesehenTreppenhaus:
    The door to the stairwell stays shut. Upstairs a floorboard creaks. #sprecher:erzaehler
- else:
    ~ angesehenTreppenhaus = true
    A door with a brass plate: “Stairwell. Stacks and reading room on the second floor, staff only.” #sprecher:erzaehler
    Locked. From upstairs comes the smell of even more books. #sprecher:erzaehler
}
-> END

// Verschlossene Kellertür im Archiv (R065, 17.11.2026): Hinweis, dass der Keller weitergeht.
=== kellertuer ===
{angesehenKellertuer:
    The basement door stays shut. Behind it, something drips quietly. #sprecher:erzaehler
- else:
    ~ angesehenKellertuer = true
    A heavy door with a rusty bolt. A note says: “Heating and storage. Key with the janitor.” #sprecher:erzaehler
    Locked. #sprecher:erzaehler
}
-> END

=== boxerfoto ===
{angesehenBoxerfoto:
    On the back it says: “Lost the fight. Then won every chess game in town.” #sprecher:erzaehler
- else:
    ~ angesehenBoxerfoto = true
    A yellowed photo: a boxer with raised fists, and below it “Cedar Creek, 1923”. #sprecher:erzaehler
    {ambroseDa():
        A man with two talents. The second was the better one. #sprecher:ambrose #stimmung:laechelt
    }
}
-> END

=== wasserfleck ===
{angesehenWasserfleck:
    From its square, the knight on the wall attacks three boxes at once. #sprecher:erzaehler
- else:
    ~ angesehenWasserfleck = true
    A water stain on the wall, exactly in the shape of a knight. #sprecher:erzaehler
    {ambroseDa():
        A knight. The water really made an effort. #sprecher:ambrose #stimmung:laechelt
    }
}
-> END

// ---------------------------------------------------------------- Waschsalon

=== zettel_turm ===
{angesehenZettelTurm:
    Under the note, someone has written: “Checked the dryer yet?” #sprecher:erzaehler
- else:
    ~ angesehenZettelTurm = true
    A note on the bulletin board: “Lost: one white rook. Reward: one free wash.” #sprecher:erzaehler
}
-> END

=== comicheft ===
{angesehenComicheft:
    On the last page the hero wins with a single pawn. Someone has written “Unrealistic!” in the margin. #sprecher:erzaehler
- else:
    ~ angesehenComicheft = true
    A dog-eared comic book: a caped hero fights a robot, at the chessboard, of course. #sprecher:erzaehler
}
-> END

=== automat ===
{angesehenAutomat:
    A gumball has been stuck in the machine for weeks. Mr. Boateng calls it “the monument”. #sprecher:erzaehler
- else:
    ~ angesehenAutomat = true
    A machine for detergent and gum. One gumball costs one coin. #sprecher:erzaehler
    {ambroseDa():
        One coin, one ball. No thanks, no word. Strange. #sprecher:ambrose #stimmung:nachdenklich
    }
}
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
