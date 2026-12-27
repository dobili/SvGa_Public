// Ort: Altes Musikhaus am Kai, Port Delacroix (Akt 3): erst Ruine, nach dem Wiederaufbau der neue
// Clubraum (Story-Bibel 19.4). Gegenstand: das Schild.
//
// Szene der Bibel (Abschnitt 20): 70 Das Schild (Quest portDelacroix.wiederaufbau, Besuch 3 von 3,
// frühestens nach Desert Springs). Einstiege wie in orte.json: schild, zettel_tuer, blaeser (Akt 4, L1 Schach960:
// die Bläserin Mabel spielt drei Sets mit steigender Stärke, Begegnungen
// portDelacroix.schach960Set1 bis Set3, Nebenquest portDelacroix.schach960, Fund setliste960).
// Ein Set dauert ein Stück der Band: Set 1 und 2 mit Uhr 10 + 5, die Jam-Session 5 + 3 (Balance,
// 15.11.2026: ohne Uhr waren es drei Mal 25 Minuten Schach am Stück).
// Beim Aufhängen gibt es den Fund „Erstes Brett im neuen Musikhaus“ (gibFund). Variablen: nadelDesertSprings setzt die Hülle (R42), simultanGedankt die Turnhalle,
// musikhausOffen setzt diese Datei.

EXTERNAL gibFund(kennung)
EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreSchach960Offen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR wetter = ""
VAR tageszeit = "tag"
VAR set1GelobtGesehen = false
VAR ambroseSprichtWieder = false
VAR simultanGedankt = false
VAR nadelDesertSprings = 0
VAR musikhausOffen = false
VAR held = "Du"
VAR blaeserGetroffen = false
VAR setlisteGeschenkt = false
VAR varianteSchach960Gelernt = false
VAR ausgangPortDelacroixSchach960Set1 = ""
VAR ausgangPortDelacroixSchach960Set2 = ""
VAR ausgangPortDelacroixSchach960Set3 = ""
VAR angesehenLochImDach = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true

=== schild ===
{
- musikhausOffen: -> schild_offen
- simultanGedankt and nadelDesertSprings > 0: -> schild_aufhaengen
- simultanGedankt: -> schild_baustelle
- else: -> schild_ruine
}

=== schild_ruine ===
It drips through the hole in the roof. The sign from the entrance lies among the planks on the floor, its letters half peeled away. #sprecher:erzaehler
“Maison de Musique. Club d'Échecs, depuis 1889.” Next to it, water still stands from the storm. #sprecher:erzaehler
-> END

=== schild_baustelle ===
Workers are putting on a new roof. The sign still leans against the wall, waiting. #sprecher:erzaehler
-> END

// Befund 14 des Autors (10.12.2026): Der Zettel lag mitten im Raum; er hängt jetzt außen am Bauzaun
// neben dem Eingang (Auslöser zettelMusikhaus auf portDelacroix.aussen, Umweg in Quest wiederaufbau).
=== zettel_tuer ===
On the construction fence next to the entrance, a note in Miss Odile's handwriting is taped up. #sprecher:erzaehler
// Befund des Autors (25.12.2026, IMG_3078): Der Aushang hängt öffentlich und spricht niemanden persönlich
// an; die Wüste denkt sich der Held dazu (Odile hat sie beim Simultan genannt, simultanGedankt).
“Music hall closed while the roof is being done. We'll open again once it's tight, in a few weeks. O.” #sprecher:erzaehler
{ambroseSprichtWieder and not abschiedGesehen:
    We'll be back from the desert by then. #sprecher:ambrose #stimmung:laechelt
- else:
    You'll be back from the desert by then. #sprecher:erzaehler
}
Up on the roof, the workers are hammering. #sprecher:erzaehler
-> END

=== schild_aufhaengen ===
The roof is new. Tables stand in the hall, on each one a board from somewhere in town. #sprecher:erzaehler
In the corner, Henri's piano gleams. Instruments hang on the wall again, guitars and a violin, and the crates are unpacked. #sprecher:erzaehler
The sign leans against the north wall, a stepladder beside it. Miss Odile, Remy, Lou and Henri gather around you. #sprecher:erzaehler #gehe:odile>held;remy>held;lou>held;henri>held
Remy holds the ladder. You climb up and hang the sign on the wall: “Maison de Musique. Club d'Échecs, depuis 1889.” #sprecher:erzaehler #pause
Remy plays three notes on the trumpet. Everyone claps. #sprecher:erzaehler
Since 1889. And once again. #sprecher:odile #stimmung:froh
// Plausibilität Nebenquests (11.12.2026): Das erste Brett hat einen Geber und einen Grund (der Held hat die Bretter gesammelt).
Miss Odile takes the board from the first table and gives it to you. #sprecher:erzaehler
You gathered the boards. The first one is yours. #sprecher:odile #stimmung:laechelt
~ gibFund("erstesBrettMusikhaus")
{not abschiedGesehen:
    My father tuned pianos for this house. Now someone plays here again. #sprecher:ambrose #stimmung:froh
}
// Befund des Autors (27.12.2026): Das Schild blieb am Boden liegen. Die Variable steht jetzt am Ende, damit sich
// die Karte gleich nach dem Gespräch neu aufstellt und das Schild an der Wand hängt.
~ musikhausOffen = true
-> END

=== schild_offen ===
{~The sign hangs on the north wall. Pieces clatter in the hall, and Remy plays the trumpet softly along.|Lou is filling the shelf by the wall. Remy practices between the tables.|Miss Odile sings while she tidies up. In time with the pieces.} #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Die Bläserin (Akt 4, L1)

=== blaeser ===
{not amplatz: -> blaeser_unterwegs}
{
- not musikhausOffen:
    // Plausibilität Nebenquests (11.12.2026): Mabel steht draußen auf der Straße (Szene port-delacroix-aussen), nicht in der Ruine.
    {simultanGedankt and nadelDesertSprings > 0:
        // Befund des Autors (27.12.2026): Sobald der Saal fertig ist, steht auch außen das hergerichtete Haus ohne Bauzaun
        // (Fassung port-delacroix-aussen-musikhaus-neu.json); das Schild fehlt noch, bis der Held es aufhängt.
        In front of the freshly painted music hall a brass player practices, her music stand battered. Inside, the sign still has to go up; chess comes back once the music hall is open again. #sprecher:erzaehler
    - else:
        A brass player practices in front of the construction fence, her music stand battered. Inside they are still building; chess comes back once the music hall is open again. #sprecher:erzaehler
    }
    Then we play Chess960. The pieces stand differently every time, like a new piece of music. Come back when we open. #sprecher:blaeser #stimmung:froh #brett:schach960
    -> END
- not blaeserGetroffen: -> blaeser_regel
- not (ausgangPortDelacroixSchach960Set1 == "sieg" or ausgangPortDelacroixSchach960Set1 == "remis"): -> blaeser_set1
- not (ausgangPortDelacroixSchach960Set2 == "sieg" or ausgangPortDelacroixSchach960Set2 == "remis"): -> blaeser_set2
- not (ausgangPortDelacroixSchach960Set3 == "sieg" or ausgangPortDelacroixSchach960Set3 == "remis"): -> blaeser_set3
- not setlisteGeschenkt: -> blaeser_setliste
- else: -> blaeser_alltag
}

=== blaeser_regel ===
~ blaeserGetroffen = true
{not varianteSchach960Gelernt:
    ~ lehreSchach960Offen = true
}
~ varianteSchach960Gelernt = true
A brass player is polishing her trombone and grins at you. #sprecher:erzaehler
Mabel. Trombone, second row, and chess on Tuesdays. #sprecher:blaeser #stimmung:froh
With us, the pieces start somewhere different every time. #sprecher:blaeser #stimmung:froh
We never play the same tune twice. Why would we play the same opening twice? #sprecher:blaeser #stimmung:laechelt
We call it Chess960. The back rank is shuffled, the bishops stand on opposite colors, the king somewhere between the rooks. #sprecher:blaeser #stimmung:laechelt #brett:schach960
* [“And castling?”]
- You castle just like always: king and rook land on the same squares as in normal chess. #sprecher:blaeser #stimmung:neutral
To castle, you touch the king first and then your own rook. #sprecher:blaeser #stimmung:neutral
{not abschiedGesehen:
    Nothing you learned by heart will help you here, {held}. Look at what's actually there. #sprecher:ambrose #stimmung:nachdenklich
    As a boy I would have called this nonsense. My father built pianos, and with me every piece had to stand in its place. #sprecher:ambrose #stimmung:lacht
    So now I learn it. Nearly two hundred years too late, but in the right city. #sprecher:ambrose #stimmung:friedlich
}
-> blaeser_set1

=== blaeser_set1 ===
First set. I roll the back rank, you find yourself a plan – easy does it, just to warm up. #sprecher:blaeser #stimmung:laechelt
A set lasts one tune. Ten minutes on the clock each, plus five seconds per move. #sprecher:blaeser #stimmung:lacht
Then the band plays the next one. #sprecher:blaeser #stimmung:lacht
+ [“Let's play.”]
    {lehreSchach960Offen: -> lehre_mabel}
    ~ beginnePartie("portDelacroix.schach960Set1")
    -> END
+ [“Not now.”]
    Inside, the band plays till midnight. I practice out here till it's my turn. #sprecher:blaeser #stimmung:lacht
    -> END

=== blaeser_set2 ===
// Lektorat 20.11.2026: Das Lob nur einmal, nicht nach jedem „Nicht jetzt.“ wieder.
{ausgangPortDelacroixSchach960Set1 == "sieg" and not set1GelobtGesehen:
    ~ set1GelobtGesehen = true
    Not bad! You didn't look for what you know. #sprecher:blaeser #stimmung:laechelt
    You played what was on the board. #sprecher:blaeser #stimmung:laechelt
}
Second set. Now I'm playing for real, not just to warm up. #sprecher:blaeser #stimmung:laechelt
+ [“Gladly.”]
    ~ beginnePartie("portDelacroix.schach960Set2")
    -> END
+ [“Not now.”]
    -> END

=== blaeser_set3 ===
Last set, the jam session. The whole band's playing inside, and I'll play as well as I can. #sprecher:blaeser #stimmung:laechelt
And faster. Five minutes, three seconds per move. #sprecher:blaeser #stimmung:lacht
A jam session waits for nobody. #sprecher:blaeser #stimmung:lacht
{not abschiedGesehen:
    She'll get faster and bolder. Don't get carried away. #sprecher:ambrose #stimmung:nachdenklich
}
+ [“I'm ready.”]
    ~ beginnePartie("portDelacroix.schach960Set3")
    -> END
+ [“Not now.”]
    Jam sessions always start late anyway. #sprecher:blaeser #stimmung:lacht
    -> END

=== blaeser_setliste ===
~ setlisteGeschenkt = true
The band plays a fanfare. Mabel raises her trombone like a trophy. #sprecher:erzaehler
Three sets, and you never once asked about the opening. Here, our set list. #sprecher:blaeser #stimmung:froh
She hands you a crumpled sheet: next to every song a number between 0 and 959, the starting position of the night. #sprecher:erzaehler
~ gibFund("setliste960")
{not abschiedGesehen:
    In my city, with shuffled pieces and a trombone. I never would have thought I'd like it. #sprecher:ambrose #stimmung:froh
}
-> blaeser_alltag

=== blaeser_alltag ===
{~Today the king is on b1, yesterday on g1. Who knows where it'll be tomorrow.|Learning by heart is like reading sheet music. Nice, but it's not music yet.|Remy wants to announce Chess960 on the trumpet. I said no.} #sprecher:blaeser #stimmung:laechelt
+ [“One more set?”]
    Always. #sprecher:blaeser #stimmung:laechelt
    ~ beginnePartie("portDelacroix.schach960Set3")
    -> END
+ [“See you soon, Mabel.”]
    -> END

// ---------------------------------------------------------------- Ansehen (Runde 6)

=== loch_im_dach ===
{musikhausOffen:
    The roof is patched. Where the hole was there's now a window, and the sun falls on the piano. #sprecher:erzaehler
    -> END
}
{angesehenLochImDach:
    {tageszeit == "nacht" or tageszeit == "abend" or wetter == "regen":Through the hole in the roof you see dark sky above the wet floorboards.|Light falls through the hole in the roof onto the wet floorboards.} #sprecher:erzaehler
    -> END
}
~ angesehenLochImDach = true
Above you, a hole in the roof as big as a table. {tageszeit == "nacht" or tageszeit == "abend" or wetter == "regen":Through the hole you see dark sky. It drips into a puddle on the floorboards.|A strip of light falls on the floorboards, right into a puddle.} #sprecher:erzaehler
{ambroseSprichtWieder and not abschiedGesehen: Once someone played the trumpet here until the windows shook. Now only the water trembles. #sprecher:ambrose #stimmung:fern}
-> END

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== set1_danach ===
{lehrpartieGespielt: -> lehre_mabel_danach}
{ausgangPortDelacroixSchach960Set1:
- "sieg": -> blaeser
- "remis":
    A draw. Inside, the band just plays on. #sprecher:blaeser #stimmung:laechelt
    -> blaeser
- else:
    That set goes to me. The band plays on anyway. #sprecher:blaeser #stimmung:lacht
    Again? I'll roll you a new back rank. #sprecher:blaeser #stimmung:laechelt
    -> set1_nochmal
}
-> END

// Die Frage braucht eine Antwort (vorher endete das Gespräch ohne Wahl; Lektorat mittel-1).
=== set1_nochmal ===
+ [“Once more.”]
    ~ beginnePartie("portDelacroix.schach960Set1")
    -> END
+ [“Not now.”]
    Inside, the band plays till midnight. I practice out here till it's my turn. #sprecher:blaeser #stimmung:lacht
    -> END

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== set2_danach ===
{ausgangPortDelacroixSchach960Set2:
- "sieg":
    Second set to you! The band plays a fanfare, just for you. #sprecher:blaeser #stimmung:froh
    -> blaeser
- "remis":
    A draw. Inside, the band just plays on. #sprecher:blaeser #stimmung:laechelt
    -> blaeser
- else:
    That set goes to me. The band plays on anyway. #sprecher:blaeser #stimmung:lacht
    Again? I'll roll you a new back rank. #sprecher:blaeser #stimmung:laechelt
    -> set2_nochmal
}
-> END

// Die Frage braucht eine Antwort (vorher endete das Gespräch ohne Wahl; Lektorat mittel-1).
=== set2_nochmal ===
+ [“Once more.”]
    ~ beginnePartie("portDelacroix.schach960Set2")
    -> END
+ [“Not now.”]
    Inside, the band plays till midnight. I practice out here till it's my turn. #sprecher:blaeser #stimmung:lacht
    -> END

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== set3_danach ===
{ausgangPortDelacroixSchach960Set3:
- "sieg": -> blaeser
- "remis":
    A draw. Inside, the band just plays on. #sprecher:blaeser #stimmung:laechelt
    -> blaeser
- else:
    That set goes to me. The band plays on anyway. #sprecher:blaeser #stimmung:lacht
    Again? I'll roll you a new back rank. #sprecher:blaeser #stimmung:laechelt
    -> set3_nochmal
}
-> END

// Die Frage braucht eine Antwort (vorher endete das Gespräch ohne Wahl; Lektorat mittel-1).
=== set3_nochmal ===
+ [“Once more.”]
    ~ beginnePartie("portDelacroix.schach960Set3")
    -> END
+ [“Not now.”]
    Inside, the band plays till midnight. I practice out here till it's my turn. #sprecher:blaeser #stimmung:lacht
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt blaeser zu manchen Stunden
// woanders hin (Bank in der Turnhalle);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== blaeser_unterwegs ===
{
- tageszeit == "morgen":
    The trombonist is standing under a lamp, warming up very quietly, breath without a note. #sprecher:erzaehler
    Mornings, only air. The notes come later. #sprecher:blaeser #stimmung:lacht
- tageszeit == "tag":
    The trombonist is standing in the coffee shop, the trombone in its case beside her, eating a croissant. #sprecher:erzaehler
    Lunch. Nobody plays trombone with their mouth full. #sprecher:blaeser #stimmung:lacht
- tageszeit == "abend":
    The trombonist is sitting on the bench in the gym, her trombone across her knees, watching the children chase each other round the boards. #sprecher:erzaehler
    Miss Odile says I'm not allowed to practice in here. So I listen. That's music too. #sprecher:blaeser #stimmung:lacht
- else:
    The trombonist is sitting on the bench in the gym, her trombone across her knees. The gym is dark and quiet. #sprecher:erzaehler
    At night I practice in my head. Nobody tells me off there. #sprecher:blaeser #stimmung:lacht
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_mabel ===
Before the first set, there's a sound check. I'll play off-key, and it doesn't count. #sprecher:blaeser #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreSchach960Offen = false
    ~ beginneLehrpartie("portDelacroix.schach960Set1")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreSchach960Offen = false
    ~ beginnePartie("portDelacroix.schach960Set1")
    -> END

=== lehre_mabel_danach ===
{lehrpartieAusgang:
- "sieg": You're in tune! Sound check passed. #sprecher:blaeser #stimmung:froh
- "remis": A draw in the sound check. We're starting to sound alike. #sprecher:blaeser #stimmung:laechelt
- "abgebrochen":
    ~ lehreSchach960Offen = true
    No problem. The practice game isn't going anywhere. #sprecher:blaeser #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Sound check cut short. Happens to every band.|I played off-key and still hit it. First, find a spot where your king is safe.} #sprecher:blaeser #stimmung:nachdenklich
}
Ready for one that counts? #sprecher:blaeser #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("portDelacroix.schach960Set1")
    -> END
+ [“Not now.”]
    -> END
