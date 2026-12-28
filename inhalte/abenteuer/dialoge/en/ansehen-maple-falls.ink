// Dinge zum Ansehen in den Innenräumen von Maple Falls (Akt 1): Wohnzimmer, Dachboden, Clubraum.
//
// Je Raum drei Gegenstände ohne Spielwirkung (docs/spiel/09_Weltbeschreibung.md, Abschnitt 3
// Punkt 2 und 5.1): beim ersten Ansehen ein Satz (manchmal mit einem Satz von Ambrose), danach
// ein zweiter. Keine Quests, keine Belohnungen. Einstiege wie in orte.json (Auslöser in
// camelCase, Knoten in snake_case): karton_kueche, pizzakarton, hutschachtel,
// spiegel, zeitungen1961, pokalvitrine, brett_ohne_dame, plakat_zaehlen.
// Neu nach dem Roman zu Akt 1 (docs/spiel/roman/akt1_teil1.md, akt1_teil2.md), noch ohne Auslöser
// auf den Karten (Karten macht ein eigener Auftrag): kiste_whitlock (Dachboden, neben der Treppe),
// tisch_pizzakarton (Wohnzimmer, Zustand nach dem ersten Abend), kreidebrett (Birch Lane, vor
// Lilys Haus), bildschirm_pult (Clubraum, Zustand nach Victor).
//
// Variablen: Die Hülle legt für jeden Dialog eine neue Ink-Geschichte an; Besuchszähler von Ink
// überleben das nicht. Deshalb merkt sich je Gegenstand eine Variable „angesehen…“ (Spielstand,
// dialogvariablen), ob er schon einmal angesehen wurde.
// Nichts hier verrät Akt 2 (Bibel, Abschnitt 2.3: Mamas Vergangenheit bleibt verborgen).
// Dialogprüfung 17.11.2026: Im Haus spricht Ambrose erst, wenn er erwacht ist und die erste Partie
// besprochen hat (ersteLektionBesprochen, ab da trägt {held} das Brett bei sich). Wer Hutschachtel,
// Spiegel, Zeitungen oder Pizzakarton vorher ansieht, liest nur den ersten Satz; „angesehen…“ wird
// erst mit Ambroses Satz gesetzt, damit der nicht verloren geht.

VAR angesehenKartonKueche = false
VAR angesehenPizzakarton = false
VAR angesehenHutschachtel = false
VAR angesehenSpiegel = false
VAR angesehenZeitungen1961 = false
VAR angesehenPokalvitrine = false
VAR angesehenBrettOhneDame = false
VAR angesehenPlakatZaehlen = false
VAR angesehenKisteWhitlock = false
VAR ersteLektionBesprochen = false
VAR angesehenTischPizzakarton = false
VAR angesehenKreidebrett = false
VAR lilyGeholfen = false
// Aus maple-falls-aussen.ink: Seit Lily neu gemalt hat, sind es acht Felder je Reihe, nicht neun.
VAR lilyKreideGesehen = false
VAR angesehenBildschirmPult = false
VAR nadelCedarCreek = 0
VAR endeAkt3Gesehen = false
VAR ausgangCapitalArenaFinale = ""
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Wohnzimmer

=== karton_kueche ===
{angesehenKartonKueche:
    Plates rattle in the box. Among them lies a single white plastic pawn; nobody knows where it came from. #sprecher:erzaehler
- else:
    ~ angesehenKartonKueche = true
    A box labeled “Kitchen?” The question mark is underlined three times. #sprecher:erzaehler
}
-> END

=== pizzakarton ===
{angesehenPizzakarton:
    The pizza box is still lying there. By now it's practically part of the furniture. #sprecher:erzaehler
- else:
    {ersteLektionBesprochen:
        ~ angesehenPizzakarton = true
    }
    {ersteLektionBesprochen:An empty pizza box on the floor. One slice is missing, and nobody admits to it.|A pizza box on the floor, still closed. It already smells of cheese.} #sprecher:erzaehler
    {ersteLektionBesprochen and ambroseDa():
        In my day we ate off plates. And we put them away afterward. #sprecher:ambrose #stimmung:nachdenklich
    }
}
-> END

// Roman, Kapitel 4: Der Tisch steht nach dem ersten Abend, ein gefalteter Pizzakarton unter einem
// Bein. Gehört zur Zustandsfassung des Wohnzimmers mit Tisch.
=== tisch_pizzakarton ===
{angesehenTischPizzakarton:
    The table only wobbles now if you lean on it. That's just how it is. #sprecher:erzaehler
- else:
    ~ angesehenTischPizzakarton = true
    A folded pizza box is wedged under one table leg. The table barely wobbles anymore. #sprecher:erzaehler
    {ambroseDa():
        In my day we used a playing card. The seven of hearts, usually. #sprecher:ambrose #stimmung:lacht
    }
}
-> END

// Roman, Kapitel 6: Lilys Kreidebrett auf dem Gehweg vor dem Nachbarhaus, schief, neun Felder in
// einer Reihe. Bleibt als Spur liegen und verblasst über die Akte (Karten). Nach Lilys Lektion
// (lilyGeholfen) sind Springerzüge dazugemalt.
=== kreidebrett ===
{
- lilyGeholfen:
    Next to the chalk board someone has drawn an L, then another and another, all the way to the corner. White, black, white, black. #sprecher:erzaehler
    {not angesehenKreidebrett and ambroseDa() and not lilyKreideGesehen:
        ~ angesehenKreidebrett = true
        Nine squares in a row. She'll notice when she's ready. #sprecher:ambrose #stimmung:lacht
        The knight first. #sprecher:ambrose #stimmung:lacht
    }
- angesehenKreidebrett:
    The plastic horse is still lying on the chalk board. It's waiting. #sprecher:erzaehler
- else:
    ~ angesehenKreidebrett = true
    A chessboard drawn in chalk on the sidewalk, crooked, with nine squares in a row, one too many. A plastic horse stands on it. #sprecher:erzaehler #klang:kreide
}
-> END

// ---------------------------------------------------------------- Dachboden

=== hutschachtel ===
{angesehenHutschachtel:
    The feather on the hat bobs when you nudge the box. #sprecher:erzaehler
- else:
    {ersteLektionBesprochen:
        ~ angesehenHutschachtel = true
    }
    A round hatbox with a velvet ribbon. Inside lies a lady's hat with a small feather. #sprecher:erzaehler
    {ersteLektionBesprochen and ambroseDa():
        A Sunday hat. My sister wore one like it to church. #sprecher:ambrose #stimmung:nachdenklich
    }
}
-> END

=== spiegel ===
{angesehenSpiegel:
    In the mirror, only you and the boxes. {ambroseDa():This time Ambrose politely says nothing.} #sprecher:erzaehler
- else:
    {ersteLektionBesprochen:
        ~ angesehenSpiegel = true
    }
    An old mirror with a crack running across the glass. In it you see yourself and the boxes, and nobody else. #sprecher:erzaehler
    {ersteLektionBesprochen and ambroseDa():
        I checked. Ghosts have no reflection. #sprecher:ambrose #stimmung:lacht
        A pity, I was a handsome man. #sprecher:ambrose #stimmung:lacht
    }
}
-> END

=== zeitungen1961 ===
{angesehenZeitungen1961:
    Below the article, a photo: a young woman with a trophy, very serious and very proud. #sprecher:erzaehler
- else:
    {ersteLektionBesprochen:
        ~ angesehenZeitungen1961 = true
    }
    A stack of newspapers from 1961, yellow and brittle. On top: “Miss Whitlock Wins County Chess Championship.” #sprecher:erzaehler
    {ersteLektionBesprochen and ambroseDa():
        A Whitlock who wins. At last. #sprecher:ambrose #stimmung:stolz
    }
}
-> END

// Roman, Kapitel 1: Die Kiste aus dem Flur, die {held} am ersten Tag hinaufträgt. Die Schrift ist
// dieselbe wie auf allen Kisten und auf der Rückseite der Karten (Kapitel 3).
=== kiste_whitlock ===
// Das Foto von Mrs. Whitlock liegt in der Kiste, nicht mehr im Wohnzimmer: Laut Roman ist alles von
// ihr auf dem Dachboden (Entscheidung des Hauptchats 13.11.2026).
{angesehenKisteWhitlock:
    {ersteLektionBesprochen:
        The same steep handwriting as on the back of the Pointer card, letter for letter. #sprecher:erzaehler
    - else:
        The crate stands with the others. “Bed linen,” “Letters 1970–1989,” “Christmas.” #sprecher:erzaehler
        All in the same steep handwriting. #sprecher:erzaehler
    }
- else:
    ~ angesehenKisteWhitlock = true
    A crate made of wood, not cardboard. On the lid, in steep, old-fashioned handwriting: “Whitlock – do not throw away.” #sprecher:erzaehler
    On top lies a framed photo: a woman with a white bun, a chessboard in front of her. On the back: “Margaret, Sunday.” #sprecher:erzaehler #klang:holzklacken
    {ersteLektionBesprochen and ambroseDa():
        She holds the king correctly. You can see that even in a picture. #sprecher:ambrose #stimmung:still
    }
}
-> END

// ---------------------------------------------------------------- Clubraum

=== pokalvitrine ===
{ausgangCapitalArenaFinale == "sieg":
    The free spot in the trophy case is still waiting. The note in Coach Delgado's handwriting now says: “Trophy being engraved.” #sprecher:erzaehler
    -> END
}
{angesehenPokalvitrine:
    One spot in the trophy case is empty. Next to it, a note in Coach Delgado's handwriting: “Reserved.” #sprecher:erzaehler
- else:
    ~ angesehenPokalvitrine = true
    The trophy case holds two trophies, both from 1994, engraved “County Chess Champions, Maple Falls School.” #sprecher:erzaehler
}
-> END

=== brett_ohne_dame ===
{angesehenBrettOhneDame:
    The eraser is still standing on d8. Supposedly it has already won two games. #sprecher:erzaehler
- else:
    ~ angesehenBrettOhneDame = true
    One board is missing its black queen. An eraser stands in her place. #sprecher:erzaehler
    {ambroseDa():
        At least this queen won't come out too early. #sprecher:ambrose #stimmung:lacht
    }
}
-> END

=== plakat_zaehlen ===
{angesehenPlakatZaehlen:
    At the bottom of the poster, in small letters: Count first, then capture. #sprecher:erzaehler
- else:
    ~ angesehenPlakatZaehlen = true
    A hand-painted poster in big letters: COUNT FIRST. Below it, someone has drawn a whistle in marker. #sprecher:erzaehler
    {ambroseDa():
        I have no objection to this poster. For once. #sprecher:ambrose #stimmung:laechelt
    }
}
-> END

// Roman, Kapitel 9 (neu): Der Bildschirm von Perfect Move bleibt nach Victors Besuch im Clubraum
// stehen (Zustandsfassung des Clubraums, Karten). Der Konzern ist verlockend, nicht böse.
=== bildschirm_pult ===
{
- endeAkt3Gesehen:
    This is where the screen stood. Now there is room next to the desk again. #sprecher:erzaehler
- nadelCedarCreek > 0:
    Someone has switched the screen back on. The pieces move by themselves. #sprecher:erzaehler
    Nobody is watching. Almost nobody. #sprecher:erzaehler
- angesehenBildschirmPult:
    The screen is still off. Coach Delgado walks around it in a little curve every time. #sprecher:erzaehler
- else:
    ~ angesehenBildschirmPult = true
    A screen on a stand next to the teacher's desk, switched off. A sticker on the frame: “Perfect Move – Pilot School.” #sprecher:erzaehler
    {ambroseDa():
        A board that plays by itself. Against whom, exactly? #sprecher:ambrose #stimmung:still
    }
}
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
