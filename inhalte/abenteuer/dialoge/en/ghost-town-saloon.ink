// Ort: Saloon in Ghost Town (Akt 4): Schwingtür, staubiger Tisch mit dem Brett, das versteckte
// Postreiterabzeichen hinter dem Tresen (Story-Bibel 28 und 30).
//
// Szenen der Bibel (Abschnitt 29): der Auslöser des Flashbacks „Die letzte Kerze“ (Szene 99: nach
// dem Abzeichen führt die Treppe im Laden in erinnerung-siedlung.ink, ghost-town-laden.ink) und
// 100 Die Fernpartie (Hauptquest ghostTown.fernpartie, Begegnung ghostTown.fernpartie aus der Duell-Stellung von Abschnitt 35,
// Karten gesperrt). Einstiege wie in orte.json: victor, brett, fund_abzeichen.
//
// Variablen: ausgangGhostTownFernpartie und hatLaterne setzt die Hülle (R42); briefGelesen setzt
// desert-springs-antiquariat.ink, hatHalesSeite die Hülle aus dem Besitz (Gegenstand halesSeite,
// Quest siliconBay.fehlendeSeite), victorSeiteGegeben summit-city-bergstation.ink (Szene 88), grabGesehen ghost-town-aussen.ink, kerzeGesehen erinnerung-siedlung.ink; die übrigen
// setzt diese Datei. Funde merkt sich Ink zusätzlich selbst.

EXTERNAL beginnePartie(begegnung)
EXTERNAL gibFund(kennung)

VAR endeGhostTownFernpartie = ""
VAR goldmineOffen = false
VAR rivalin = false
VAR rivale = "Victor"
VAR rv_er = "er"
VAR rv_Er = "Er"
VAR rv_ihn = "ihn"
VAR rv_Ihn = "Ihn"
VAR rv_ihm = "ihm"
VAR rv_Ihm = "Ihm"
VAR rv_sein = "sein"
VAR rv_Sein = "Sein"
VAR grabGesehen = false
VAR kerzeGesehen = false
VAR briefGelesen = false
VAR hatHalesSeite = false
VAR victorSeiteGegeben = false
VAR hatLaterne = false
VAR abzeichenGefunden = false
VAR ausgangGhostTownFernpartie = ""
VAR fernpartieGespielt = false
VAR victorSaloonGetroffen = false
VAR ausgangCapitalArenaFinale = ""
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Von der App beim Öffnen gesetzt (regeln/ortstreue.ts, oberwelt/useAusloeser.ts): Am Abend erzählt
// der Fund des Abzeichens den nächsten Tag (uhrfolge „sprung“, Prüfauftrag 18.12.2026).
VAR tageszeit = "tag"
// Die Fernpartie steht auf dem Brett (Victors b5 ist gezogen). Eine VAR, weil die App jeden Dialog
// neu beginnt und Besuchszähler von Knoten dann wieder auf null stehen.
VAR fernpartieAufgebaut = false
VAR held = "Du"

// ---------------------------------------------------------------- Victor und die Fernpartie

=== victor ===
{
// Victor steht erst nach dem Grab im Saloon (orte.json, wenn grabGesehen; sein Bus kommt am Grab).
- not kerzeGesehen: -> victor_wartet
- ausgangGhostTownFernpartie == "" or ausgangGhostTownFernpartie == "abgebrochen": -> victor_aufstellen
- not fernpartieGespielt: -> victor_nach_fernpartie
- else: -> victor_alltag
}

=== victor_wartet ===
~ victorSaloonGetroffen = true
{rivale} sets up pieces, takes them away again, sets them up anew. #sprecher:erzaehler
Something's still missing. Whitlock must have written his last move down somewhere. #sprecher:victor #stimmung:nachdenklich
// Plausibilität (11.12.2026): Ambrose weiß von Gideon, wo der Postreiter wartete (Erinnerung, letzter_brief).
Behind the bar. Gideon told me the mail rider was waiting down here in the saloon. #sprecher:ambrose #stimmung:fern
-> END

=== victor_aufstellen ===
// Kapitel 58 (Roman): Aufbau der Fernpartie unter dem Loch im Dach (Musik fernpartie: zu jedem
// Fragment vier Takte des Fundorts, immer leiser), dann Victors b5 (holz_zug, b5).
// Zweiter Besuch (nach „Gleich.“ oder abgebrochener Partie): die Stellung steht schon.
{fernpartieAufgebaut: -> fernpartie_bereit}
~ victorSaloonGetroffen = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 5): Kein Besen, kein Rücken: Der Tisch steht im Bild schon unter dem Lichtschein; Pruitt hat schon gefegt.
{tageszeit == "morgen" or tageszeit == "tag":Good, you're here. Now we have light.|Not today. Tomorrow, in daylight.} #sprecher:victor #stimmung:nachdenklich
{tageszeit == "tag":
    The saloon has been swept, right into the corners, as if company were coming. #sprecher:erzaehler
- else:
    In the morning Mr. Pruitt has swept the saloon, right into the corners, as if company were coming. #sprecher:erzaehler #uhr:morgen #szenenbild:brueckeGhostMorgen
}
The sun falls through the hole in the roof in a slanting column onto the game table. #sprecher:erzaehler #szenenbild:aus
I spent thirty years here looking for gold. I think the whole time I was waiting for something else. #sprecher:pruitt #stimmung:nachdenklich
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 6 und 7): Auf dem Tisch liegt schon das alte Saloonbrett; {held} und {rivale} gehen an den Tisch (vorher standen sie drei Felder daneben).
You push the saloon's old board aside and lay yours on the table. Old wood, dark corners. #sprecher:erzaehler #bild:tagebuch_zettel #gehe:held>6,8;victor>11,8 #schwenk:gt10TischDunkel
A. W. 1857. Next to it, Juno's journal with eight slips of paper glued in, from Maple Falls to Summit City. #sprecher:erzaehler
{briefGelesen:
    And Hale's letter with the broken seal, four moves on the back in upright handwriting. #sprecher:erzaehler
}
{
- hatHalesSeite:
    You lay the frayed page beside it, the one {rivale} gave you at the mountain station. #sprecher:erzaehler
- victorSeiteGegeben:
    {rivale} opens {rv_sein} book at the back. There lies the page, frayed along one edge. #sprecher:erzaehler
- else:
    {rivale} pulls a yellowed page out of {rv_sein} book. For the day someone plays on. #sprecher:erzaehler
}
// Victoria hat noch kein Stuhlbild (N3423 Nachtrag): Die Rivalin steht, Victor sitzt.
{rivalin:
    You sit down; {rivale} stays standing across the table from you. #sprecher:erzaehler #gehe:victor>10,9
- else:
    You sit down across from each other. #sprecher:erzaehler #stelle:victor>10,8>sitzt:links
}
Who sets up? #sprecher:victor #stimmung:nachdenklich #bild:aus #stelle:held>7,8>sitzt:rechts
+ [“Both of us.”]
- From the beginning, move by move, the way you read a story aloud. You move for White, {rivale} for Black. #sprecher:erzaehler #musik:fernpartie #szenenbild:saloonFernpartie
The pawn offered on move four. My gambit. #sprecher:ambrose #stimmung:froh
He accepted it. I was so relieved. #sprecher:ambrose #stimmung:froh
The knight on move twenty-six. I thought about this one for three weeks. #sprecher:ambrose #stimmung:lachtOhneSpott
Three weeks, over one knight move. Me! #sprecher:ambrose #stimmung:lachtOhneSpott
Then move thirty-five. A bishop takes the pawn in front of the king. #sprecher:erzaehler
Right after that, a knight. #sprecher:erzaehler
Two. He sacrifices two pieces in a row. #sprecher:victor #stimmung:ueberrascht
+ [“Is it sound?”]
- {rivale} calculates, head tilted, for a long time. #sprecher:erzaehler
Yes. Just barely. #sprecher:victor #stimmung:laechelt
But yes. He didn't just hope, did he? #sprecher:victor #stimmung:laechelt
Checked it three times. And then I hoped. #sprecher:ambrose #stimmung:laechelt
You know the last moves from a room with roses. The king takes the queen, one step into the open. #sprecher:erzaehler
It is the position you found one late-summer evening under a blanket. Black to move. #sprecher:erzaehler #musik:aus
For a hundred and sixty years. #sprecher:erzaehler #pause:3
{hatHalesSeite:{rivale} takes the page off the table. 40. … b5. {rv_Er} reaches for the pawn.|{rivale} lays the page beside the board. 40. … b5. {rv_Er} reaches for the pawn.} #sprecher:erzaehler
May I? #sprecher:victor #stimmung:nachdenklich
{rv_Er} isn't asking you. #sprecher:erzaehler
Tell {rv_ihm} it would be an honor. #sprecher:ambrose #stimmung:riss
{rivale} pushes the pawn forward. One square – wood on wood. #sprecher:erzaehler #klang:holz_zug #musik:b5 #pause:3
There. There. #sprecher:ambrose #stimmung:friedlich
There it is. #sprecher:ambrose #stimmung:friedlich
~ fernpartieAufgebaut = true
This game belongs to you two. No cards. #sprecher:ambrose #stimmung:laechelt
Not a word from me. The first moves play themselves. After that the game is yours. #sprecher:ambrose #stimmung:laechelt
+ [“I'll play for you.”]
- No. You play for yourself, with my pieces. #sprecher:ambrose #stimmung:nachdenklich
That's a difference, and it matters to me. #sprecher:ambrose #stimmung:nachdenklich
A rook against two knights. You stand better. #sprecher:erzaehler #musik:aus
But two knights are like two dogs that never take their eyes off a sheep. #sprecher:erzaehler
+ [Begin]
    ~ beginnePartie("ghostTown.fernpartie")
    -> END
+ [“In a moment.”]
    A hundred and sixty years. A few more minutes won't hurt. #sprecher:victor #stimmung:laechelt
    -> END

=== fernpartie_bereit ===
The position is still set up under the hole in the roof. {rivale}'s pawn stands on b5. #sprecher:erzaehler
This game belongs to you two. Not a word from me. #sprecher:ambrose #stimmung:laechelt
+ [Begin]
    ~ beginnePartie("ghostTown.fernpartie")
    -> END
+ [“In a moment.”]
    I'll wait. I hear my family is good at that. #sprecher:victor #stimmung:laechelt
    -> END

// ---------------------------------------------------------------- Partiemomente (Kapitel 58)
// begegnungen.json ghostTown.fernpartie: Ambrose hält sein Schweigen nicht ganz; später zählt
// {held} dreimal und weiß es nicht. Stellungsneutral.

=== fernpartie_wie_er ===
{rv_Sein} knights cover each other, one on c6, one on e5. A bridge made of two horses. Behind them, {rv_sein} pawns start running, one after another. #sprecher:erzaehler
Ambrose promised to keep quiet. Now he whispers after all, more to himself than to you. #sprecher:erzaehler
{rv_Er} plays like him. Exactly like him. #sprecher:ambrose #stimmung:still
Nothing superfluous. #sprecher:ambrose #stimmung:still
-> END

=== fernpartie_zaehlen ===
There might be a way. It's narrow. #sprecher:erzaehler
You count. Three times. #sprecher:erzaehler
You don't know. #sprecher:erzaehler #pause:2
-> END

=== victor_nach_fernpartie ===
// Kapitel 58, Schluss: jeder Ausgang führt weiter, Ambroses Schlusssatz bleibt derselbe
// (ambrose.schluss, zum ersten Mal mit Schlusston). Porträt „weint und lächelt“ nur hier.
~ fernpartieGespielt = true
// Spieltest 0.3.181: Nach der Partie war {rivale} nicht im Bild; beide sitzen noch am Tisch.
{rivalin:
    You are still sitting at the table; {rivale} stands across from you. #sprecher:erzaehler #stelle:held>7,8>sitzt:rechts #gehe:victor>10,9
- else:
    You are both still sitting across the table from each other. #sprecher:erzaehler #stelle:held>7,8>sitzt:rechts #stelle:victor>10,8>sitzt:links
}
// Gutachten M3.7: stellungsneutral; eine Niederlage erzählt das Spiel hier als Remis.
{ausgangGhostTownFernpartie == "sieg":
    {rivale} looks at the board for a long time. Then {rv_er} shakes your hand. #sprecher:erzaehler
- else:
    {endeGhostTownFernpartie == "matt":Checkmate. I looked twice before I believed it.|There's nothing more to play for. Draw?} #sprecher:victor #stimmung:laechelt
    -> verzaehlt ->
}
Ambrose stands beside the table and looks at the whole board. He is crying. #sprecher:erzaehler #stimmung:weintUndLaechelt #musik:aus #geist:ambrose
The tears run down his face, and he is smiling. #sprecher:erzaehler #stimmung:weintUndLaechelt #pause:3
A hundred and sixty years. And it's beautiful. #sprecher:ambrose #stimmung:weintUndLaechelt
It's finished. Someone played it to the end. #sprecher:ambrose #stimmung:nachdenklich
A child who counts and hopes, and a Hale. #sprecher:ambrose #stimmung:laechelt
I wanted a flawless game. My whole life, and just as long again after it. #sprecher:ambrose #stimmung:nachdenklich
Forty moves of mine. One of his, written to a dead man. #sprecher:ambrose #stimmung:laechelt
And yours, with everything you dared. #sprecher:ambrose #stimmung:laechelt
He wipes his eyes. #sprecher:erzaehler #pause:2
Not flawless. Beautiful. #sprecher:ambrose #stimmung:friedlich #musik:ambrose.schluss
{ausgangGhostTownFernpartie == "sieg": Won. I never needed it, and still it makes me as happy as a boy on the quay. #sprecher:ambrose #stimmung:froh}
The best game I've ever played. For a whole hour I thought about nothing else, only that. #sprecher:victor #stimmung:laechelt
{hatHalesSeite:
    With Juno's pencil {rivale} writes something beneath the page. You can't see what. #sprecher:erzaehler
    Then {rv_er} slides the page back to you. #sprecher:erzaehler
- else:
    With Juno's pencil {rivale} writes something beneath the page. You can't see what. #sprecher:erzaehler
    {rv_Er} puts it back in {rv_sein} book. #sprecher:erzaehler
}
For the day someone plays on again. #sprecher:victor #stimmung:nachdenklich
In the doorway Mr. Pruitt takes off his hat. #sprecher:erzaehler
Stay the night. When it's dark, there are more stars over Ghost Town than houses. #sprecher:pruitt #stimmung:laechelt
~ gibFund("schlussstellungFernpartie")
-> END

= verzaehlt
* [“I'm sorry.”]
* {endeGhostTownFernpartie == "matt"} [“I didn't see the checkmate.”]
* {endeGhostTownFernpartie != "matt"} [“It's a draw.”]
- {held}. #sprecher:ambrose #stimmung:nachdenklich
->->

=== victor_alltag ===
{~My father called. I didn't pick up; tomorrow maybe.|The Hales and the Whitlocks at one board. My grandfather would have liked to see that.|{ausgangCapitalArenaFinale != "" and ausgangCapitalArenaFinale != "abgebrochen":The final was the second most beautiful game. The most beautiful one was played here.|If we both make it through, we'll meet in the final. I'm looking forward to it.}} #sprecher:victor #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Brett und Abzeichen

=== brett ===
{fernpartieGespielt:
    The final position of the correspondence game is still on the board. Nobody clears it away. #sprecher:erzaehler
- else:
    An old board on a dusty table. One piece is missing, a knight. #sprecher:erzaehler
}
-> END

=== fund_abzeichen ===
// Kapitel 57 (Roman): In der Nacht im Saloon; im Zimmer über dem Laden hängt noch ein Fetzen
// Rosentapete. Danach führt die Treppe im Laden in die Erinnerung (ghost-town-laden.treppe,
// erinnerung-siedlung.kerze); das Abzeichen selbst ist nur ein Fund fürs Album.
{
- abzeichenGefunden:
    There's nothing left behind the bar. You carry the badge with you. #sprecher:erzaehler
    -> END
- not grabGesehen:
    Behind the bar it's dark and dusty. Only junk lies here. #sprecher:erzaehler
    -> END
}
~ abzeichenGefunden = true
Mr. Pruitt comes over from the swinging door. #sprecher:erzaehler #gehe:pruitt>held
There's only dust behind that counter. Come on, I'll show you something better: the old mine. #sprecher:pruitt #stimmung:laechelt
{tageszeit == "abend" or tageszeit == "nacht":The next afternoon|In the afternoon} you're standing in front of the mine. With his metal detector he points {goldmineOffen:between the old boards into the tunnel: there's still gold in there, but nobody goes farther than the chamber.|at the boarded-up entrance: there's still gold in there, but nobody goes in.} #sprecher:erzaehler #szenenbild:brueckeMineEingang #uhr:tag
You watch the sunset from an old mine cart, the headframe in front of you. #sprecher:erzaehler #szenenbild:brueckeMineAbend #uhr:abend #stelle:juno>2,10>sitzt:rechts #stelle:mutter>5,10>sitzt:links #stelle:pruitt>5,4
You spend the night in the saloon. Mr. Pruitt leaves a lantern burning. #sprecher:erzaehler #licht:nacht #geraeusch:saloon #uhr:nacht #szenenbild:aus
You can't sleep. #sprecher:erzaehler
{hatLaterne:
    // Plausibilität (11.12.2026): Pruitt sucht seit Jahren mit dem Detektor; das Abzeichen lag unter einer losen Diele.
    You shine your lantern behind the bar. A floorboard wobbles. Underneath, in the dust, lies a brass badge: a horse and the number 1866. #sprecher:erzaehler
- else:
    Behind the bar a floorboard wobbles. Underneath, in the dust, lies a brass badge: a horse and the number 1866. #sprecher:erzaehler
}
~ gibFund("postreiterabzeichen")
He carried my letter. #sprecher:ambrose #stimmung:fern #pause
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 49 (006-023)): Die Schwingtür ist vom Tresen aus nicht im Bild.
A few houses down, next to the smithy, is the store. At the back of it a staircase leads up to the room. #sprecher:erzaehler
Three hundred and twelve roses. On one wall. #sprecher:ambrose #stimmung:still #bild:aus
I never got past the other one. #sprecher:ambrose #stimmung:still
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 51 (006-023)): Im Saloon kein Fenster mit Mondlicht, aber die Laterne auf der Theke.
The lantern light shines right through him. #sprecher:erzaehler
At the rock arch I said: another time. This is another time. #sprecher:ambrose #stimmung:friedlich
-> END

// ---------------------------------------------------------------- Ansehen (Runde 6)

=== klavier ===
You press a key. Nothing. #sprecher:erzaehler
The next one sounds out of tune and far too loud in the empty saloon. #sprecher:erzaehler
{not abschiedGesehen:
    A piano goes out of tune in the heat. And in the silence. #sprecher:ambrose #stimmung:nachdenklich
}
-> END
