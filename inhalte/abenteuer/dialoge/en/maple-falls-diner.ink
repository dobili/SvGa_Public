// Ort: Diner an der Hauptstraße von Maple Falls (Akt 1). Figur: Hector Sandoval.
//
// Neu nach dem Roman zu Akt 1 (docs/spiel/roman/akt1_teil2.md, Kapitel 7) und dem Ortsblatt
// (docs/spiel/20_Ortsblaetter.md, kleine Geschichten): Hector löst das Rätsel auf seinen Tischsets
// nie. Vier Stufen nach Zuständen, die es gibt.
// A Ankunft: Stapel ungelöster Sets neben der Kasse.
// B nach der Nadel und dem Abend im Diner: Das Set, das {held} gelöst hat, hängt gerahmt an der Wand.
// C nach Akt 1: Er hat selbst eines gelöst und erzählt es jedem, dreimal.
// D nach Akt 2 (Nadel von Ironwood): Der Mann im Anzug war wieder da und hat nach der Pacht gefragt.
//    Bleibt offen (Leitsatz 5: ernst, nie düster).
// Tischsets (Auftrag F, 5.12.2026): Ab dem zweiten Gespräch legt Hector die Rätsel hin, an denen er
// hängt. In der Buch-App sind das die fälligen Wiederholungskarten des Taktiktrainers (Runde
// „mapleFalls.hectorSets“, runden.json `buchraetsel`); die App setzt `buchraetsel` beim Ansprechen
// (Zahl der fälligen, 0 nichts fällig, -1 ohne Buch: Chessfare allein, dann kein Angebot) und nach
// der Runde `buchraetselGeloest` (auf Anhieb gelöst). Münzen je gelöstes Rätsel zahlt die App.
// Einstieg „hector“. Die Figur steht noch auf keiner Karte; Figur, Stapel und Bilderrahmen
// kommen mit den Karten. dinerAbendGesehen setzt maple-falls-wohnzimmer.ink.
// E nach dem Abspann (Abenteuer 5 „Die Pacht“, Abschnitt am Ende der Datei): Schachabend für die
//    Pacht; danach hängt das zweite gerahmte Tischset, und der Kakao geht aufs Haus.

// Erstszene erlebt: Beim nächsten Ansprechen genügt ein kurzer Satz (wiederholszene.cjs, 22.12.2026).
VAR pachtAbendErzaehlt = false
VAR hectorCGesehen = false
VAR hectorBGesehen = false
VAR held = "Du"
VAR dinerAbendGesehen = false
VAR dinerAbendErlebt = false
VAR nadelMapleFalls = 0
VAR endeAkt1Gesehen = false
VAR nadelIronwood = 0
VAR hectorGetroffen = false
// Ortstreue: die App setzt amplatz und hierKarte beim Ansprechen (regeln/ortstreue.ts, dialogvariablen.ts).
VAR amplatz = true
VAR hierKarte = ""
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
VAR buchraetsel = -1
VAR buchraetselGeloest = 0
// Abenteuer 5 (docs/spiel/34_Nach_dem_Abspann.md): epilogGesehen setzt maple-falls-dachboden.ink,
// die Ergebnisse von Runde mapleFalls.pachtSets und Simultan mapleFalls.schachabend die Hülle
// (regeln/dialogvariablen.ts); pachtBegonnen und pachtFertig diese Datei.
VAR epilogGesehen = false
VAR pachtBegonnen = false
VAR pachtFertig = false
VAR mapleFallsPachtSetsBestanden = false
VAR mapleFallsSchachabendBestanden = false
VAR mapleFallsSchachabendVersucht = false
VAR schachabendPunkte = 0
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

EXTERNAL beginneAufgaben(runde)
EXTERNAL beginneSimultan(kennung)
EXTERNAL gibFund(kennung)

=== hector ===
{not amplatz: -> hector_unterwegs}
{
- epilogGesehen and not pachtFertig: -> pacht
- pachtFertig: -> hector_e
- nadelIronwood > 0: -> hector_d
- endeAkt1Gesehen: -> hector_c
- nadelMapleFalls > 0 and dinerAbendErlebt: -> hector_b
- else: -> hector_a
}

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Hector macht nachmittags eine kurze Pause,
// erst am Rand des Parks, dann vor der Tür des Diners. Dort erzählt der Dialog nicht von der
// Theke, sondern diese kurze Fassung (app/src/abenteuer/regeln/ortstreue.ts, Ortsvariablen).
=== hector_unterwegs ===
{hierKarte == "mapleFalls.park":Hector stands at the edge of the park, apron still on, squinting into the sun.|Hector stands outside the diner door, apron still on, drinking a coffee on his feet.} #sprecher:erzaehler
{hierKarte == "mapleFalls.park":Ten minutes without grease in the air. Then back to the grill.|Five minutes of air. The pancakes are waiting inside.} #sprecher:hector #stimmung:laechelt
-> END

=== hector_a ===
{hectorGetroffen:
    {dinerAbendErlebt:
        New week, new puzzle. I can't figure it out. #sprecher:hector #stimmung:nachdenklich
        But ever since that arrow of yours, I've known it can be done. #sprecher:hector #stimmung:nachdenklich
    - else:
        Puzzle of the week. I can't figure it out. #sprecher:hector #stimmung:nachdenklich
        Eleventh week in a row. #sprecher:hector #stimmung:nachdenklich
    }
    -> hector_sets
}
~ hectorGetroffen = true
Order in! #sprecher:hector #stimmung:froh
{dinerAbendErlebt:Hector is standing behind the counter.|Behind the counter stands a man in an apron.} Next to the register lies a stack of paper placemats, each with a chess puzzle on it. #sprecher:erzaehler
Those are lying there because I never solve one. I buy them every week anyway. #sprecher:hector #stimmung:laechelt
{dinerAbendErlebt:Ever since that arrow of yours the other day, I've known it can be done. If I ever get one myself, fries are on the house.|Someday somebody's gonna walk in who can do it. Then fries are on the house.} #sprecher:hector #stimmung:laechelt
* [“Can I take a look?”]
    Take one with you. But eat first. #sprecher:hector #stimmung:laechelt
    On an empty stomach you can't see a thing. #sprecher:hector #stimmung:laechelt
* [“Then why do you buy them?”]
    Because I like guessing. And because paper's cheaper than tablecloths. #sprecher:hector #stimmung:lacht
- -> END

=== hector_b ===
{hectorBGesehen:
    Hector straightens the frame on the wall. #sprecher:erzaehler
    Somebody asked again today who drew that. #sprecher:hector #stimmung:froh
    -> hector_sets
}
~ hectorBGesehen = true
On the wall behind the counter hangs a paper placemat in a frame. With an arrow on it – in your handwriting. #sprecher:erzaehler
The first one anybody's ever solved in here. On the first evening – I show it to everybody. #sprecher:hector #stimmung:froh
Most people just nod. But I know what it means. #sprecher:hector #stimmung:laechelt
* [“So what does it mean?”]
    That it can be done. Somebody sits there and sees it. #sprecher:hector #stimmung:laechelt
    Then I can do it too. Someday. #sprecher:hector #stimmung:laechelt
* [“My mother was faster.”]
    Your mother? She just ordered ketchup. #sprecher:hector #stimmung:lacht
    {ambroseDa():
        A gentleman keeps quiet about ladies. You said it nonetheless. #sprecher:ambrose #stimmung:lacht
    }
- -> hector_sets

=== hector_c ===
{hectorCGesehen:
    Mate in two. I checked it again this morning. Still right! #sprecher:hector #stimmung:froh
    -> hector_sets
}
~ hectorCGesehen = true
Did you hear? I solved one. #sprecher:hector #stimmung:froh
Myself! Mate in two! #sprecher:hector #stimmung:froh
First I thought, I'm never giving up the queen. Then I gave her up, then the rook. And then there it was. #sprecher:hector #stimmung:laechelt
Mate. #sprecher:hector #stimmung:laechelt
* [“Congratulations, Hector.”]
* (dauer) [“How long did it take?”]
    Three weeks. And one night, and two coffees. #sprecher:hector #stimmung:lacht
- A customer comes in. Hector turns to him. #sprecher:erzaehler
Did you hear? I solved one. #sprecher:hector #stimmung:froh
Myself! Mate in two! #sprecher:hector #stimmung:froh
When you pay, you hear it a third time. #sprecher:erzaehler
{ambroseDa():
    {dauer:Three weeks for a mate in two.|A mate in two, found all by himself.} I would not have needed a day. #sprecher:ambrose #stimmung:still
    But I would not have been so glad. #sprecher:ambrose #stimmung:still
}
-> hector_sets

=== hector_d ===
Hector is wiping the counter. He's been wiping it for a long time, in the same spot. #sprecher:erzaehler
{dinerAbendErlebt:The man in the suit was back. This time he didn't ask about the school.|The other day a guy sat here. Suit, two phones, a smile that doesn't reach his eyes.} #sprecher:hector #stimmung:nachdenklich
He wanted to know what I pay for the lease. And how much longer the contract runs. #sprecher:hector #stimmung:nachdenklich
* [“What did you tell him?”]
    The truth. That I don't know. #sprecher:hector #stimmung:nachdenklich
    My father signed the contract. #sprecher:hector #stimmung:nachdenklich
* [“He can't do anything to you.”]
    Maybe not. But he wrote everything down. #sprecher:hector #stimmung:bitter
- He hangs the dish towel over his shoulder. {dinerAbendErlebt and nadelMapleFalls > 0:The framed placemat on the wall hangs a little crooked.|The stack of placemats next to the register is a little crooked.} #sprecher:erzaehler
Order in. #sprecher:hector #stimmung:nachdenklich
-> hector_sets

// ---------------------------------------------------------------- Tischsets (Buchrätsel)

// Ohne Buch (-1) kein Wort davon; nichts fällig (0): ein freundlicher Satz, keine Runde.
=== hector_sets ===
{buchraetsel < 0: -> END}
{buchraetsel == 0:
    You've solved all of this week's placemats for me. New ones are coming soon. #sprecher:hector #stimmung:laechelt
    -> END
}
Hector puts a placemat in front of you. A few puzzles on it are circled in ballpoint. #sprecher:erzaehler #schwenk:hector
These are the ones I'm stuck on. Will you take a look? #sprecher:hector #stimmung:nachdenklich
* [Solve the puzzles]
    ~ beginneAufgaben("mapleFalls.hectorSets")
    -> END
* [Not now.]
    They're not going anywhere. Neither am I, unfortunately. #sprecher:hector #stimmung:lacht
    -> END

// Nach der Runde (runden.json, „danach“): Hector sieht nach, was auf Anhieb gelöst ist.
=== hector_sets_danach ===
{buchraetselGeloest > 0:
    Hector turns the placemat toward himself and nods slowly. #sprecher:erzaehler #schwenk:hector
    How do you do that? I sit on these for a week. #sprecher:hector #stimmung:froh
    Here, for your trouble. #sprecher:hector #stimmung:lacht
- else:
    Hector turns the placemat toward himself and scratches his head. #sprecher:erzaehler #schwenk:hector
    See? They're nasty. They'll stay right here till you come back. #sprecher:hector #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Nach dem Abspann: die Pacht

// Abenteuer 5 (docs/spiel/34_Nach_dem_Abspann.md): Der Mann im Anzug kam wegen der Pacht. Der
// Eigentümer ist alt und will verkaufen, eine Burgerkette hat geboten. Maple Falls macht einen
// Schachabend. Quest mapleFalls.pacht: drei Tischsets fürs Plakat (Runde mapleFalls.pachtSets, Matt
// in zwei und Mattbilder, Kapitel 7), Simultan gegen fünf Bekannte (mapleFalls.schachabend,
// mindestens 3 von 5), Hector zählt die Dose. Danach hängt das zweite gerahmte Tischset statt des
// Pflanzenbilds (Möbel mit wenn pachtFertig in szenen/maple-falls-diner-tischset.json).
// Ohne Buch spielbar (Chessfare allein): Motivaufgaben und Abbildungen, keine Buchrätsel.
// Ambrose schweigt (Leitplanke 1).
=== pacht ===
{
- not pachtBegonnen: -> pacht_beginn
- not mapleFallsPachtSetsBestanden: -> pacht_sets_angebot
- mapleFallsSchachabendBestanden: -> pacht_ende
- mapleFallsSchachabendVersucht: -> pacht_abend_nochmal
- else: -> pacht_abend_angebot
}

=== pacht_beginn ===
~ pachtBegonnen = true
~ hectorGetroffen = true
Hector is wiping the counter. Next to the register a note is taped up, written in ballpoint. #sprecher:erzaehler
“Chess night at the diner. Lose to {held}, put a dollar in the can. Win, put in two.” #sprecher:erzaehler
You've read it. Then I don't have to explain. #sprecher:hector #stimmung:laechelt
* [“Is it about the lease?”]
- The man in the suit came about the building. The owner is old and wants to sell. A burger chain made an offer. #sprecher:hector #stimmung:nachdenklich
Nobody's the bad guy. I just don't have the money. #sprecher:hector #stimmung:nachdenklich
Mrs. Calloway says: whoever wins is happy enough to pay. And whoever loses stays and orders something else. #sprecher:hector #stimmung:lacht
The poster gets three placemats I've been stuck on for weeks. But first you have to solve them. Otherwise it'll say something wrong. #sprecher:hector #stimmung:laechelt
-> pacht_sets_angebot

=== pacht_sets_angebot ===
Hector lays three placemats on the counter. On each one a checkmate puzzle is circled in ballpoint. #sprecher:erzaehler #schwenk:hector
+ [Solve the placemats]
    ~ beginneAufgaben("mapleFalls.pachtSets")
    -> END
+ [“Later.”]
    They're not going anywhere. Neither is the lease, unfortunately. #sprecher:hector #stimmung:lacht
    -> END

// Rückmeldung nach der Runde (runden.json `danach`): nicht gelöst ein Satz und eine Wahl, gelöst
// hängen die Sets aus, und Hector nennt das nächste Ziel (wieder zu ihm an die Theke).
=== pacht_sets_danach ===
{mapleFallsPachtSetsBestanden: -> pacht_sets_geloest}
Hector turns the placemats toward himself and scratches his head. #sprecher:erzaehler #schwenk:hector
See? Nasty. Just right for the poster. #sprecher:hector #stimmung:laechelt
+ [“One more time.”]
    ~ beginneAufgaben("mapleFalls.pachtSets")
    -> END
+ [“Later.”]
    -> END

=== pacht_sets_geloest ===
Hector pins the three placemats to the bulletin board and writes above them: “Chess Night. Tonight.” #sprecher:erzaehler #schwenk:hector
// Nachspiel S5 (8.12.2026, Bündel C): Hector rief Mama und Juno an, die nie kamen; Calloway und Sam
// saßen schon vorher im Diner.
Mrs. Calloway is coming, and Sam too. The poster does the rest, everybody in Maple Falls reads it. #sprecher:hector #stimmung:froh
Come back to me at the counter when you're ready. #sprecher:hector #stimmung:froh
-> END

=== pacht_abend_angebot ===
{pachtAbendErzaehlt:
    The boards are set up, people are waiting. Shall we start? #sprecher:hector #stimmung:froh
    -> wahl
}
~ pachtAbendErzaehlt = true
Hector has made posters, a big chessboard and a coffee cup on them. You spend the afternoon taking them all over Maple Falls and sticking them on the lampposts. #sprecher:erzaehler #szenenbild:brueckePlakateMaple
When you get back, Hector is already setting boards out on the tables. #sprecher:erzaehler #szenenbild:brueckeDinerAufbau
In the evening it is chess night at the diner. There are boards on five tables, and next to the register an empty coffee can with a slot in the lid. #sprecher:erzaehler #szenenbild:aus #uhr:abend
Five boards, five opponents. You go from table to table, and at each one there's already a position where you're better. #sprecher:hector #stimmung:froh
Three wins, and people stay till the end. Whoever stays, orders. I did the math. Roughly. #sprecher:hector #stimmung:lacht
- (wahl)
+ [Start the chess night]
    ~ beginneSimultan("mapleFalls.schachabend")
    -> END
+ [“In a minute.”]
    People will order in the meantime. That helps too. #sprecher:hector #stimmung:lacht
    -> END

// Rückmeldung nach dem Simultan (die App öffnet den Dialog wieder, der Verteiler pacht kommt
// hierher): Punkte unter drei, ein Satz je Ergebnis und eine Wahl.
=== pacht_abend_nochmal ===
{schachabendPunkte >= 2: Close. The can's jingling, but the first ones have already left.|People paid nicely and left early. That's not enough.} #sprecher:hector #stimmung:nachdenklich
One more round? The boards are still set up, and the coffee's fresh. #sprecher:hector #stimmung:laechelt
+ [One more round]
    ~ beginneSimultan("mapleFalls.schachabend")
    -> END
+ [“Later.”]
    I'll leave the boards up. #sprecher:hector #stimmung:laechelt
    -> END

=== pacht_ende ===
{pachtFertig: -> END}
~ pachtFertig = true
After the last board the whole diner applauds. Hector empties the can onto the counter and counts, twice. #sprecher:erzaehler #schwenk:hector
{schachabendPunkte >= 5:You beat all five, and nobody left. Most of them ordered something else.|{schachabendPunkte >= 4:Hardly anybody stood a chance against you, and nobody left. Most of them ordered something else.|It was enough. Just like I figured.}} #sprecher:hector #stimmung:froh
With what people ordered tonight, I can pay the lease a year in advance. Barely. But it's enough. #sprecher:hector #stimmung:froh
And the owner called. He heard about tonight. He won't sell as long as somebody's playing chess in here. #sprecher:hector #stimmung:laechelt
Hector takes the picture of the plant off the wall and hangs up a second frame. Inside it, a placemat with an arrow drawn on it. #sprecher:erzaehler
This one I solved myself. First the queen, then the rook. And then there it was. #sprecher:hector #stimmung:froh #brett:anastasia
He presses a fresh placemat into your hand. At the top it says: “Maple Falls Chess Night, No. 1.” #sprecher:erzaehler
~ gibFund("tischsetNr1")
And from now on your cocoa is on the house. Forever. Or until the next lease. #sprecher:hector #stimmung:lacht
-> END

=== hector_e ===
{~Cocoa? It's on the house, I promised.|Chess night again next month. People are already asking.|The second placemat hangs straight. I used a level.} #sprecher:hector #stimmung:froh
-> hector_sets

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
