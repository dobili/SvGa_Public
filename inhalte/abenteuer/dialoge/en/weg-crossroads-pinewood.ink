// Weg 9 von Crossroads nach Pinewood Camp: Karten „Schutzhütte“ und „Riesenbäume“ (Akt 4,
// Szene 94 der Story-Bibel, Abschnitt 29; Landschaft L2 Fernwanderweg, Weltbeschreibung 5.12, O3).
//
// Stationen (W4): Hüttenwirtin Greta mit Blindschach (Begegnung wegCrossroadsPinewood.blindschach,
// Gegner Ambrose; Buchbezug Kapitel 11, Varianten berechnen), Rätseltafel (Runde
// wegCrossroadsPinewood.tafel, Quest wegCrossroadsPinewood.tafelHuette), Rangerhaus mit
// Bärenspuren. Einstiege wie in orte.json: greta, zurueck_crossroads, tafel, rangerhaus. Die
// Ankunft im Camp erzählt pinewood-camp-aussen.ankunft_zu_fuss.
//
// Blindschach ist die erste gebaute Variante (Begegnungsfeld variante „blind“); sie zählt nie für
// Nadeln, Wertung oder die App. Ambrose ist der Gegner, weil er zwölf Jahre Fernpartien gespielt hat
// (Bibel Szene 94); Greta selbst hat kein Gegnerprofil.
// Variablen: wegCrossroadsPinewoodTafelBestanden und ausgangWegCrossroadsPinewoodBlindschach setzt
// die Hülle (R42); die übrigen setzt diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL beginneAufgaben(runde)
// Lebendschach auf der Lichtung (S4, inhalte/abenteuer/lebendschach.json, Eintrag „lichtung“).
EXTERNAL beginneLebendschach(kennung)
EXTERNAL gibFund(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreBlindschachOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR gretaLehre = false
VAR held = "Du"
VAR buchseiten = 0
VAR kreideTreffpunkte = 0
VAR wegCrossroadsPinewoodTafelBestanden = false
VAR ausgangWegCrossroadsPinewoodBlindschach = ""
VAR gretaGetroffen = false
VAR varianteBlindschachGelernt = false
VAR wegCrossroadsPinewoodLebendschachBestanden = false
VAR lebendschachGesehen = false
VAR lebendschachBelohnt = false
VAR kreide4Gefunden = false
VAR seite10Gefunden = false
VAR finchFiguren = 0
VAR finchDameGefunden = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Kapitel 54 (Roman): Ambrose sieht die Stellung der Fernpartie nicht mehr im Dunkeln.
VAR esIstStillGesagt = false
VAR baeumeGesehen = false
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegCrossroadsPinewoodTafelVersucht = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"
// Spieleabend bei Greta (14.12.2026): setzt die App beim Öffnen jedes Dialogs.
VAR spieleabendTag = false
VAR stunde = 12
VAR ablauf = "szene"

// ---------------------------------------------------------------- Greta und das Blindschach

=== greta ===
{not amplatz: -> greta_unterwegs}
{gretaLehre and lehrpartieGespielt: -> lehre_ambrose_danach}
{
- not gretaGetroffen: -> greta_erstes_treffen
- ausgangWegCrossroadsPinewoodBlindschach == "sieg" or ausgangWegCrossroadsPinewoodBlindschach == "remis" or ausgangWegCrossroadsPinewoodBlindschach == "niederlage": -> greta_nach_partie
- else: -> greta_angebot
}

=== greta_erstes_treffen ===
// Kapitel 54 (Roman): Blindschach auf der Bank; Ambrose sieht für {held}. Klang: nur Stimmen, die
// Züge sagen; Ambroses Thema ohne Begleitung.
~ gretaGetroffen = true
{not varianteBlindschachGelernt:
    ~ lehreBlindschachOffen = true
}
~ varianteBlindschachGelernt = true
A woman stands in front of a log cabin. Hikers are resting inside. They have no board, but they're playing. #sprecher:erzaehler #musik:aus
Knight f3. #sprecher:greta #stimmung:nachdenklich
d5. #sprecher:erzaehler
A man calls it out from inside the cabin. #sprecher:erzaehler
{abschiedGesehen:
    There's no board anywhere. #sprecher:erzaehler
- else:
    Where's the board? #sprecher:juno #stimmung:ueberrascht
}
When you walk for three weeks, you don't carry wood you don't need. The board is in here. #sprecher:greta #stimmung:laechelt
She taps her forehead. #sprecher:erzaehler
On the first day you see nothing. On the third, the center. #sprecher:greta #stimmung:laechelt
After a week, everything. Greta. #sprecher:greta #stimmung:laechelt
I make the coffee around here. #sprecher:greta #stimmung:laechelt
She lets you join in. After six moves you no longer know where your bishop is. #sprecher:erzaehler #musik:blindschach
// Nach dem Abschied (abschiedGesehen) sieht Ambrose nicht mehr für {held}: {held} findet den Läufer selbst.
{abschiedGesehen:
    You close your eyes and replay the moves in your head. c4. #sprecher:erzaehler
    -> ansage
}
c4. It's on c4. #sprecher:ambrose #stimmung:laechelt
You put it there on move three. #sprecher:ambrose #stimmung:laechelt
His eyes are closed, his hands behind his back. His face is calmer than you've ever seen it. #sprecher:erzaehler #musik:ambrose.still
For twelve years I played games by letter. I got up with the position and went to bed with it. #sprecher:ambrose #stimmung:friedlich
And afterward I had nothing else. One single position, in the dark. #sprecher:ambrose #stimmung:nachdenklich
* [“That sounds awful.”]
- It was awful. But it's also a home. #sprecher:ambrose #stimmung:nachdenklich
This seeing without eyes. #sprecher:ambrose #stimmung:nachdenklich
I didn't know you could practice it. On a hiking trail, for fun. #sprecher:ambrose #stimmung:laechelt
Tell the lady: bishop takes f7, check. #sprecher:ambrose #stimmung:laechelt
-> ansage

= ansage
* [“Bishop takes f7, check.”]
- Greta opens her eyes. #sprecher:erzaehler
But it isn't even there … #sprecher:greta #stimmung:ueberrascht
Her lips move. #sprecher:erzaehler
Yes, it is. It's there. #sprecher:greta #stimmung:laechelt
Since move three. You see well, for a first day. #sprecher:greta #stimmung:laechelt
{abschiedGesehen: -> greta_angebot}
* [“I've got a friend. He sees for me.”]
- Then hold on to him. You don't find those often. #sprecher:greta #stimmung:laechelt
-> greta_angebot

=== greta_angebot ===
// Blindfold chess at the hut: against Ambrose until his farewell, on game nights against Greta and
// her friends (weg-crossroads-pinewood-blindabend.ink, author's wish 14.12.2026). Game night is on
// even game days from 18 to 23 (dialogue variables spieleabendTag and stunde, app); otherwise Greta
// offers to wait, and the clock jumps to 19:00 of the next game night.
~ temp spieleabend = spieleabendTag and stunde >= 18 and stunde < 23
{
- spieleabend:
    Game night. The others are already at the fire. Pick one, or play me. #sprecher:greta #stimmung:laechelt
- abschiedGesehen:
    Greta pours coffee. #sprecher:erzaehler
    Every other evening we sit here at the fire and play blindfold. Join us. #sprecher:greta #stimmung:laechelt
- else:
    Your friend plays, doesn't he? Sit down on the bench, the two of you. You call the moves, I'll write them down. #sprecher:greta #stimmung:laechelt
}
+ {not abschiedGesehen} [Blindfold chess against Ambrose]
    The pieces vanish. Only the moves remain. #sprecher:erzaehler
    {lehreBlindschachOffen: -> lehre_ambrose}
    ~ beginnePartie("wegCrossroadsPinewood.blindschach")
    -> END
+ {spieleabend} [Play Greta blindfold]
    Greta puts down her pencil. Tonight someone else keeps score. #sprecher:erzaehler
    {lehreBlindschachOffen: -> lehre_gretablind}
    ~ beginnePartie("wegCrossroadsPinewood.blindGreta")
    -> END
+ {not spieleabend} [“I'll wait for game night.”]
    -> greta_warten
+ [“Not now.”]
    The cabin's been standing for a hundred years. It's not going anywhere. #sprecher:greta #stimmung:laechelt
    -> END

=== greta_warten ===
{
- spieleabendTag and stunde < 18:
    You help Greta stack wood until the sun disappears behind the trees. #sprecher:erzaehler #uhr:19 #szenenbild:brueckeGretaHolz
- spieleabendTag:
    You sleep in the hut, hike a stretch the next day and are back the evening after. #sprecher:erzaehler #uhr:19+2 #szenenbild:brueckeGretaHolz
- else:
    You sleep in the hut. The next day you help Greta stack wood until evening comes. #sprecher:erzaehler #uhr:19+1 #szenenbild:brueckeGretaHolz
}
Greta's friends are sitting at the fire. Game night. #sprecher:erzaehler #szenenbild:aus
-> END

=== greta_nach_partie ===
// Je nach Ausgang (Lektorat mittel-1, 19.11.2026: vorher Zufallssätze, auch nach einer Niederlage).
{ausgangWegCrossroadsPinewoodBlindschach:
- "sieg": You won, blind! The hikers over there can't stop talking about you. #sprecher:greta #stimmung:froh
- "remis": A draw, blind. Not many manage that around here. #sprecher:greta #stimmung:laechelt
- else:
    You lost, but you called your moves right to the end. That counts for more than the point. #sprecher:greta #stimmung:laechelt
    Soup? #sprecher:greta #stimmung:laechelt
}
{ausgangWegCrossroadsPinewoodBlindschach == "niederlage":
    {not abschiedGesehen:
        Lost against someone who hasn't seen a board in ages. No shame in that. #sprecher:ambrose #stimmung:lacht
    }
}
+ {not abschiedGesehen} [Another blindfold game]
    {lehreBlindschachOffen: -> lehre_ambrose}
    ~ beginnePartie("wegCrossroadsPinewood.blindschach")
    -> END
+ {abschiedGesehen or (spieleabendTag and stunde >= 18 and stunde < 23)} [“Will you play me blindfolded?”]
    -> greta_angebot
+ [“I'll hike on.”]
    Happy hiking. The bears are full this time of year – mostly. #sprecher:greta #stimmung:lacht
    -> END

// ---------------------------------------------------------------- Rätseltafel

=== tafel ===
{wegCrossroadsPinewoodTafelBestanden:
    On the wooden board, written in charcoal: “Solved. Keep it up, hiker.” #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegCrossroadsPinewoodTafelVersucht: Your marks from the last attempt are still on the slate. It isn't fully solved. #sprecher:erzaehler}
A wooden board stands by the path: “Three positions. Calculate first, then move. Like hiking.” #sprecher:erzaehler
{not abschiedGesehen:
    Two moves ahead. What does he answer, what do I play then? #sprecher:ambrose #stimmung:nachdenklich
    Calculate it to the end, {held}. #sprecher:ambrose #stimmung:nachdenklich
}
+ [Solve the puzzles]
    ~ beginneAufgaben("wegCrossroadsPinewood.tafel")
    -> END
+ [Move on]
    -> END

// ---------------------------------------------------------------- Rangerhaus und Weg

=== rangerhaus ===
{not baeumeGesehen:
    ~ baeumeGesehen = true
    The trees are so thick that ten people couldn't link arms around them. The bark is red, soft and deeply furrowed. #sprecher:erzaehler #geraeusch:wald_tief #musik:wald.orgelpunkt
    {not abschiedGesehen:
        These are older. Older than the ones in Cedar Creek, older than I am, than the land, than the game. #sprecher:ambrose #stimmung:ueberrascht
        I take back what I said back then. The cedars were children. #sprecher:ambrose #stimmung:lachtOhneSpott
    }
    -> END
}
{~A note hangs on the ranger station: “Bear tracks by the creek. Don't leave food out.”|In the fog between the giant trees the ranger station looks as tiny as a chess piece.|In front of the ranger station, a print in the mud as big as a frying pan.} #sprecher:erzaehler
-> END


=== zurueck_crossroads ===
The long-distance trail leads back out of the forest, to the crossroads on the prairie. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ereignis: Lebendschach
// Runde 6 (Dokument 15, 2.11): Ezra und die Pfadfinder aus Pinewood Camp üben auf dem Rasenbrett.
// Bis die Brettansicht mit der Lichtung gebaut ist (mittel-2), eine Aufgabenrunde. Quest
// wegCrossroadsPinewood.lebendschach; Lohn Fund fotoLebendschach.

=== ereignis_lebendschach ===
{lebendschachBelohnt: -> lebendschach_danach}
{wegCrossroadsPinewoodLebendschachBestanden: -> lebendschach_ende}
{lebendschachGesehen: -> lebendschach_angebot}
~ lebendschachGesehen = true
In the clearing a board of lawn and gravel has been laid out. Kids in white and black vests wait along the edges. #sprecher:erzaehler
Ezra, counselor at the camp. Our black king is in his tent with a fever. #sprecher:ezra #stimmung:laechelt
You've come just in time. Will you play him? You only have to walk where I tell you. #sprecher:ezra #stimmung:laechelt
-> lebendschach_angebot

=== lebendschach_angebot ===
We're replaying a real game, London 1912. I call out both sides, and the kids move when they hear their move. #sprecher:ezra #stimmung:laechelt
{not abschiedGesehen:
    Lasker against Thomas. I know it. Just walk, {held}. It'll be a stroll. #sprecher:ambrose #stimmung:laechelt
}
+ [“I'll play the king.”]
    -> lebendschach_beginn
+ [“Not now.”]
    We're practicing for the summer festival. You'll find us here. #sprecher:ezra #stimmung:laechelt
    -> END

// Living chess in the clearing (author's finding 14, 14.12.2026): Lasker vs Thomas, London 1912, from
// 11.Qxh7+. {held} is the black king and moves four times; the app runs the board (lebendschach.json).

=== lebendschach_beginn ===
The kids take their squares. Someone puts a cardboard crown on your head. #sprecher:erzaehler
White has just thought for a long time. I won't tell you what's coming. Black, get ready. #sprecher:ezra #stimmung:lacht
~ beginneLebendschach("lichtung")
-> END

=== lebendschach_schlag_dame ===
The white queen folds her arms. “I sacrificed myself! On purpose!” #sprecher:erzaehler
She stomps off the board, and the other white kids clap her off. #sprecher:erzaehler
-> END

=== lebendschach_schlag_laeufer ===
The black bishop sits down in the grass. “But I didn't even do anything!” #sprecher:erzaehler
That's exactly why, my friend. #sprecher:ezra #stimmung:lacht
-> END

=== lebendschach_falsch ===
{~Stop, stop! The king can't go there, you'd be in check. Back to your square. #sprecher:ezra #stimmung:laechelt|The kids laugh. Wrong square, Your Majesty. Listen to my call. #sprecher:ezra #stimmung:lacht}
-> END

=== lebendschach_matt ===
~ wegCrossroadsPinewoodLebendschachBestanden = true
White keeps moving, move after move, and every move is check. You walk wherever Ezra points. #sprecher:erzaehler
A pawn steps up in front of you on g3. Check. You dodge to f3, right among the white kids. #sprecher:erzaehler #szenenbild:lebendschachJagd
The bishop cuts off your path. You stand in White's corner, on g2. #sprecher:erzaehler #szenenbild:lebendschachLaeufer
The rook, then one tiny step of the white king. Mate. #sprecher:erzaehler #szenenbild:lebendschachMatt
{not abschiedGesehen:
    Eighteen moves, and the black king is mated on White's back rank. Lasker could even have mated by castling. #sprecher:ambrose #stimmung:lachtOhneSpott
}
-> lebendschach_ende

=== lebendschach_ende ===
~ lebendschachBelohnt = true
The white kids throw their arms up. The white queen comes back from the edge and shouts: “No mate without my sacrifice!” #sprecher:erzaehler
That was good. The kids want a photo with you. #sprecher:ezra #stimmung:froh
~ gibFund("fotoLebendschach")
-> END

=== lebendschach_danach ===
// Lektorat 19.11.2026: Ezra ist inzwischen im Camp; auf der Lichtung erzählen die Kinder.
{~A few kids are practicing in the clearing. One shouts: “When will you be our king again?”|The black king is well again and shouts: “Thanks for filling in for me!”|A cardboard sign hangs at the clearing: “Summer festival! Living chess for everyone.”} #sprecher:erzaehler
-> END

=== seite10 ===
{seite10Gefunden:
    This is where the page was. There's nothing between the roots anymore. #sprecher:erzaehler
    -> END
}
Between the roots of a giant sequoia sticks a loose page with a position drawn on it. #sprecher:erzaehler
{not abschiedGesehen:
    A sheet of paper on a tree older than any paper. #sprecher:ambrose #stimmung:nachdenklich
}
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Underneath, in pencil: “The king is much too far away. Or is he?” #sprecher:erzaehler #brett:fund.seite10
~ seite10Gefunden = true
~ buchseiten = buchseiten + 1
~ gibFund("seite10")
-> END

// ---------------------------------------------------------------- Mammutbaum: Finchs Dame

=== finch_dame ===
{finchDameGefunden:
    Only moss sits in the fork of the branch now. #sprecher:erzaehler
    -> END
}
In the fork of a giant sequoia's branch, just within reach, a little tin finch glints. Below it sits a white boxwood queen. #sprecher:erzaehler
A square is burned into her base. #sprecher:erzaehler
{not abschiedGesehen:
    The strongest piece, hidden in the oldest tree. Finch had a sense for that sort of thing. #sprecher:ambrose #stimmung:laechelt
}
~ finchDameGefunden = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchDame")
-> END

// ---------------------------------------------------------------- Holzfällerhütte: Kreidespringer K4

=== kreide4 ===
{kreide4Gefunden:
    The chalk knight on the stone slab is still there. Someone has gone over it again. #sprecher:erzaehler
    -> END
}
A chalk knight is drawn on the stone slab in front of the lumberjack's cabin. Underneath, small: “K4. If you know the word, you're in.” #sprecher:erzaehler
At the very bottom a small arrow, and next to it: “Capital.” #sprecher:erzaehler
{not abschiedGesehen:
    That knight again. It travels faster than we do. #sprecher:ambrose #stimmung:laechelt
}
~ kreide4Gefunden = true
~ kreideTreffpunkte = kreideTreffpunkte + 1
~ gibFund("kreide4")
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== lebendschach_rueckmeldung ===
{wegCrossroadsPinewoodLebendschachBestanden: -> ereignis_lebendschach}
The kids stand on the lawn at a loss; a pawn is protesting loudly. #sprecher:erzaehler
We didn't finish the game. The kids want to go again right away! #sprecher:ezra #stimmung:lacht
Let me know when you want to be king again. #sprecher:ezra #stimmung:lacht
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt greta zu manchen Stunden
// woanders hin (Bank an der Feuerstelle);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== greta_unterwegs ===
{
- tageszeit == "morgen":
    Greta is standing among the giant trees, her hand on bark as thick as a door. #sprecher:erzaehler
    Once here every morning. They're older than any opening. From eight I'm at the huts. #sprecher:greta #stimmung:laechelt
- else:
    {ablauf == "nacht": Greta is still sitting on the bench by the fire pit, poking at the embers. The hikers are already asleep.|Greta sits on the bench by the fire pit, the coffeepot beside her, poking at the embers.} #sprecher:erzaehler
    Sit down. At a fire you sit, nobody stands. #sprecher:greta #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_gretablind ===
On the first day, you don't see a thing. So let's start with a practice game. I'll make it easy, and it doesn't count. #sprecher:greta #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreBlindschachOffen = false
    ~ beginneLehrpartie("wegCrossroadsPinewood.blindGreta")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreBlindschachOffen = false
    ~ beginnePartie("wegCrossroadsPinewood.blindGreta")
    -> END

=== lehre_ambrose ===
A practice game first? Then I'll play like it's my first day, and it doesn't count. #sprecher:ambrose #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreBlindschachOffen = false
    ~ gretaLehre = true
    ~ beginneLehrpartie("wegCrossroadsPinewood.blindschach")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreBlindschachOffen = false
    ~ beginnePartie("wegCrossroadsPinewood.blindschach")
    -> END

=== lehre_ambrose_danach ===
~ gretaLehre = false
{lehrpartieAusgang:
- "sieg": You won. See, new rules don't bite. #sprecher:ambrose #stimmung:froh
- "remis": A draw. That's a lot for the first day with a new rule. #sprecher:ambrose #stimmung:laechelt
- "abgebrochen":
    ~ lehreBlindschachOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:ambrose #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Had enough already? On my first day it took me longer to see that.|You lost. That's allowed when you're learning. That's what the first one is for.} #sprecher:ambrose #stimmung:nachdenklich
}
Now for real? #sprecher:ambrose #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("wegCrossroadsPinewood.blindschach")
    -> END
+ [“Not now.”]
    -> END
