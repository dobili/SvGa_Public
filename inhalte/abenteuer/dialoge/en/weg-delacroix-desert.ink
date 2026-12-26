// Weg 6 von Port Delacroix nach Desert Springs: Karten „Canyonpfad“ und „Felsbogen“ (Akt 3,
// Szenen 71 bis 73 der Story-Bibel, Abschnitt 19.5).
//
// Stationen (W4): Wanderin Mrs. Holloway mit einer Weisheit (Kapitel 1, Abschnitt 1.6),
// Rätseltafel am Wanderschild (Runde wegDelacroixDesert.tafel, drei Königsangriffe), Mira auf
// ihrem Stein (Szene 72, Hauptquest desertSprings.versoehnung), die Versöhnung am Felsbogen
// (Szene 73, R29 endet: die Quest gibt erst hier den Mentor-Zug aus Port Delacroix), Funde Eidechsenhaut und Nieten J. H. an der Canyonbrücke.
// Einstiege wie in orte.json: holloway, zurueck_delacroix, tafel, fund_eidechsenhaut, mira_stein,
// versoehnung, fund_nieten. Die Ankunft erzählt desert-springs-aussen.ankunft_zu_fuss.
//
// Ambrose spricht nur, wenn er nach den Nachfahren wieder redet (ambroseSprichtWieder); die
// Versöhnung setzt die Variable in jedem Fall. Die Funde gibt gibFund; Ink merkt sie sich
// zusätzlich selbst. Variablen: wegDelacroixDesertTafelBestanden setzt die Hülle (R42),
// versoehnungGesehen und miraSteinGesehen setzt diese Datei.

EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
EXTERNAL beginneGedaechtnis(kennung)

// Mama und Juno fahren mit (Fernbus ab Crossroads, crossroads-aussen.ink; Entscheidung vom 22.12.2026).
VAR reisenZuDritt = false
VAR tageszeit = "tag"
VAR held = "Du"
VAR ambroseSprichtWieder = false
VAR wegDelacroixDesertTafelBestanden = false
VAR hollowayGetroffen = false
VAR miraSteinGesehen = false
VAR versoehnungGesehen = false
VAR brueckeHollowayGesehen = false
VAR umschlagGeoeffnet = false
VAR eidechsenhautGefunden = false
VAR nietenCanyonGefunden = false
VAR gefundenNietenkopf = false
VAR nietenAmbroseGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Zähl-Merker der Sammelstücke (Chaos-Prüfung, 14.11.2026): gesetzt erst zusammen mit dem
// Zähler und dem Fund, damit Abbrechen oder Neuladen kein Stück verliert.
VAR seite06Gezaehlt = false
VAR finchLaeuferBGezaehlt = false

// ---------------------------------------------------------------- Mrs. Holloway

=== holloway_hilfe ===
~ brueckeHollowayGesehen = true
~ hollowayGetroffen = true
Mrs. Holloway presses a can of paint into your hand. White marks on the rocks, every fifty steps, so nobody gets lost. #sprecher:erzaehler #uhr:13
If you can find your way back, you can attack again. #sprecher:holloway #stimmung:laechelt
You mark the path to the bend and back. She tells you about a tournament on a bus that she once won. #sprecher:erzaehler #uhr:16
The shadows are getting long. Off to the arch now. When the sun comes in low, it's at its most beautiful. #sprecher:holloway #stimmung:laechelt #uhr:18
-> END

=== holloway ===
{not amplatz: -> holloway_unterwegs}
{miraSteinGesehen and not versoehnungGesehen and not brueckeHollowayGesehen: -> holloway_hilfe}
// Kapitel 41 (Roman): Mrs. Holloway füllt am Wanderschild ihre Flasche. Der stille Canyon und
// Ambroses erste Sätze stehen am Anfang von mira_stein (Pflichtschritt, Gutachten M1.7).
{hollowayGetroffen:
    {~More water than trail.|An attacker needs more pieces near the king. And more water.} #sprecher:holloway #stimmung:laechelt
    -> END
}
~ hollowayGetroffen = true
A woman in a sun-visor cap and purple jacket is filling her bottle at the trail sign, from a pipe that gives a thin trickle. #sprecher:erzaehler
Whoever attacks needs more pieces near the king than the defender has. Otherwise it's not an attack, it's a field trip. #sprecher:holloway #stimmung:laechelt
Same goes for hiking. More water than trail. #sprecher:holloway #stimmung:lacht
-> END

= holloway_gefaellt
* [“Do you like it?”]
- I don't know yet. I'm no longer used to not knowing something right away. #sprecher:ambrose #stimmung:nachdenklich
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 1, 5): Ambrose ist im Canyon noch unsichtbar, und der einzige Vogel ist ein Geier im Sand.
His voice sounds as if he were looking up at the bird. #sprecher:erzaehler
It's pleasant. #sprecher:ambrose #stimmung:still
->->

// ---------------------------------------------------------------- Rätseltafel und Rückweg

=== tafel ===
{wegDelacroixDesertTafelBestanden:
    Someone has drawn a little cactus in chalk on the trail sign. Below it: “Solved.” #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegDelacroixDesertTafelVersucht: Your marks from the last attempt are still on the board. It isn't fully solved. #sprecher:erzaehler}
On the trail sign “Desert Springs, 4 miles” hangs a puzzle board, {tageszeit == "nacht":the metal cool in the night wind|the metal hot from the sun}: “The king stands in the open. Attack!” #sprecher:erzaehler
+ [Solve the puzzles]
    ~ beginneAufgaben("wegDelacroixDesert.tafel")
    -> END
+ [Move on]
    -> END

=== zurueck_delacroix ===
// Spieltest Akt 3 (309, Bündel D): Bei der Ankunft klang das wie eine Aufforderung zur Rückfahrt.
On the timetable: desert train to Port Delacroix. The next train takes you back to the coast. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Mira auf dem Stein

=== mira_stein ===
// Kapitel 41 (Roman): Mira spielt gegen sich selbst und opfert die Dame. Ambrose merkt, wie er
// klingt (wie vor dem Tablet), und entschuldigt sich. Musik: Miras Motiv; Echo auf den Stimmen.
{miraSteinGesehen:
    The flat stone is empty. In the dust you can still see the imprint of a board. #sprecher:erzaehler
    -> END
}
~ miraSteinGesehen = true
// Gutachten M1.7: Ambrose spricht hier wieder (Bibel, Szene 71), ohne Bedingung.
~ ambroseSprichtWieder = true
The walls are red and striped, layer upon layer, as if someone had sliced time open. #sprecher:erzaehler #musik:aus #geraeusch:canyon
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 5): Kein kreisender Vogel auf der Karte, aber ein Geier am Boden.
A lizard doesn't move. High above, a bird circles without moving its wings. #sprecher:erzaehler #teilchen:vogel
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 1): Vor der Versöhnung zeigt die App Ambrose nicht (Tiefpunkt); der Text sagt jetzt, dass man ihn kaum sieht.
Ambrose is still so pale you can hardly see him. But he's there. #sprecher:erzaehler #geist:ambrose
I was never in a desert. #sprecher:ambrose #stimmung:nachdenklich #musik:ambrose.gitarre
It's as quiet as a club. As a good one. #sprecher:ambrose #stimmung:laechelt
One where you can hear someone thinking. #sprecher:ambrose #stimmung:laechelt
-> holloway.holloway_gefaellt ->
At the edge of the dry creek bed lies a stone, flat as a table. Behind it a dark-haired girl sits cross-legged, scrapes on both knees. #sprecher:erzaehler #musik:aus #stelle:miraStein>63,15>sitzt:unten
She's playing against nobody. She moves for White, turns the board around, moves for Black. #sprecher:erzaehler
Serious as a surgeon. #sprecher:erzaehler
She holds the white queen in the air for one breath. Then she sets it down right among the black pieces. #sprecher:erzaehler #bild:mira_damenopfer
Oh. #sprecher:ambrose #stimmung:ueberrascht
She turns the board and takes the queen. Turns it back. #sprecher:erzaehler #bild:aus
A knight, a bishop, and the black king is tipped over. #sprecher:erzaehler
-> mira_ambrose ->
-> mira_spricht

= mira_ambrose
She plays like I did at twenty. Only better, much better. #sprecher:ambrose #stimmung:froh
She doesn't hesitate. But she calculates. #sprecher:ambrose #stimmung:ueberrascht
She calculates, and she doesn't hesitate, and … #sprecher:ambrose #stimmung:ueberrascht
He stops. He has noticed how he sounds. #sprecher:erzaehler
Like in front of a tablet on a white night. #sprecher:erzaehler #pause
Forgive me. #sprecher:ambrose #stimmung:ertappt
* [“It's all right.”]
- No. It is not all right. #sprecher:ambrose #stimmung:nachdenklich
But it's different. Do you see the difference? #sprecher:ambrose #stimmung:nachdenklich
I only see it now. She has scraped her knees. #sprecher:ambrose #stimmung:still
->->

= mira_spricht
She looks you over, from your shoes to your pins. #sprecher:erzaehler #musik:mira
Who are you? #sprecher:mira #stimmung:nachdenklich
* [“{held}.”]
- Are you good? #sprecher:mira #stimmung:nachdenklich
* [“I'm getting better.”]
- She thinks about it. It seems to be enough of an answer for her. #sprecher:erzaehler
In the canyon, the echo answers. At the board, it doesn't. #sprecher:mira #stimmung:nachdenklich
That's why I like the board. #sprecher:mira #stimmung:nachdenklich
I'm Mira. Come to the garage by the motel tomorrow. #sprecher:mira #stimmung:laechelt
If you're good, we'll play. If not, we'll play anyway, but shorter. #sprecher:mira #stimmung:laechelt
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 6): Mira saß nie auf dem Stein.
She tucks the board under her arm and runs off barefoot across the hot sand. #sprecher:erzaehler #gehe:miraStein>weiterFelsbogen>nebenbei
-> END

// ---------------------------------------------------------------- Die Versöhnung

=== versoehnung ===
{
- versoehnungGesehen:
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 12): Die Brücke liegt 41 Felder westlich vom Bogen, nicht darunter.
    The wind whistles through the rock arch. Farther down the canyon stands the old railroad bridge. #sprecher:erzaehler
    -> END
- not miraSteinGesehen:
    The rock arch casts a short shadow. It's still early in the day. #sprecher:erzaehler
    Farther back in the canyon, chess pieces clatter. #sprecher:erzaehler
    -> END
- not brueckeHollowayGesehen:
    The rock arch casts a short shadow. It only glows in the evening, Mrs. Holloway said. #sprecher:erzaehler
    Until then she needs help, back on the canyon path. #sprecher:erzaehler
    -> END
}
-> versoehnung_abend

=== versoehnung_abend ===
// Kapitel 42 (Roman), das Herz von Akt 3. Klangplan S56: Wind, dann Stille; die Bitte ganz ohne
// Musik; bei „Das ist schöner“ ambrose.held; „Erzähl mir von 1866“ nur ein tiefer Streicherton;
// „Ich bin nicht angekommen“ Stille. Ambroses Erzählung von 1866 im Sepia-Rahmen (#erinnerung).
~ versoehnungGesehen = true
~ ambroseSprichtWieder = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 7): Der Bogen lag über dem Ausschnitt; Schwenk hin und zurück.
Where the canyon opens up stands an arch of rock. A gate without a wall, as tall as a house. #sprecher:erzaehler #licht:abendrot #musik:aus #uhr:abend #schwenk:dd6Felsbogen
The light comes in low and colors everything: the rock, the sand, your hands. Copper, then gold. #sprecher:erzaehler
If not here, then nowhere. You set the violin case on a stone and take out the board. #sprecher:erzaehler #schwenk:held
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 9): Ambrose kann nicht sitzen (kein Sitzen per #stelle); er steht am flachen Stein, jetzt auch sichtbar.
* [“Come here.”]
- He looks at you. Then he steps up to the flat stone across from you and rests his hands on it. #sprecher:erzaehler #geist:ambrose
The wind blows through the arch. #sprecher:erzaehler #pause:4
I watched a machine. Eighteen hundred games in one night. #sprecher:ambrose #stimmung:still
I watched because it never doubts. Because it has certainty before you even lift your hand. #sprecher:ambrose #stimmung:nachdenklich
You say nothing. #sprecher:erzaehler #pause
Then a boy with a trumpet said you were cheating. He was right, and it was my fault. #sprecher:ambrose #stimmung:bitter
I gave you a move I didn't understand. I only recognized it, like a parrot. #sprecher:ambrose #stimmung:ertappt
Six days in the case I listened to you think. And I didn't know what you would play. #sprecher:ambrose #stimmung:nachdenklich
He raises his head. #sprecher:erzaehler
I didn't know, {held}. For the first time. #sprecher:ambrose #stimmung:laechelt
I bit off the fingernails I don't have. #sprecher:ambrose #stimmung:laechelt
The light grows redder. #sprecher:erzaehler #pause
You asked: And me? I owe you the answer. #sprecher:ambrose #stimmung:nachdenklich
The machine never doubts. That is true, and it is beautiful, and I take none of it back. #sprecher:ambrose #stimmung:nachdenklich
But I forgot something. You doubt. #sprecher:ambrose #stimmung:riss
You count three times. You're afraid it won't work. #sprecher:ambrose #stimmung:riss
And then you play it anyway. #sprecher:ambrose #stimmung:riss
His voice breaks. #sprecher:erzaehler #pause:2
That is more beautiful. #sprecher:ambrose #stimmung:laechelt #musik:ambrose.held
A sacrifice by someone who knows it works is a calculation. #sprecher:ambrose #stimmung:nachdenklich
A sacrifice by someone who hopes it works, and has checked it as well as they can, with their heart pounding … #sprecher:ambrose #stimmung:laechelt #pause
That is what the loser runs to the telegraph office for. #sprecher:ambrose #stimmung:laechelt
* [“You were an idiot.”]
- Yes. #sprecher:ambrose #stimmung:nachdenklich
* [“I missed you.”]
- I missed you too. And the whole time I was three steps away from you. #sprecher:ambrose #stimmung:lachtOhneSpott
That's the most foolish part of it. #sprecher:ambrose #stimmung:lachtOhneSpott
The sun touches the edge of the world. #sprecher:erzaehler #licht:nacht #uhr:20
// Lektorat 27.11.2026: Das Jahr 1866 kennt {held} nur aus dem Postsack in Ironwood (Nebenquest).
* [{umschlagGeoeffnet:“Tell me about 1866.”|“Tell me about your journey north.”}]
- He nods, as if he had been waiting for it. #sprecher:erzaehler #musik:tiefer_streicher
-> erzaehlung_1866

= erzaehlung_1866
He had said yes. To the rematch. #sprecher:ambrose #stimmung:nachdenklich #erinnerung
By letter, because he was building bridges in the North and I was sitting in the South. #sprecher:ambrose #stimmung:nachdenklich
One move, one letter. Week after week. #sprecher:ambrose #stimmung:laechelt
It was the best game of my life. #sprecher:ambrose #stimmung:laechelt
I played like him, conscientiously. And he played a little like me. #sprecher:ambrose #stimmung:alt
He risked things he would never have risked in our match back then. #sprecher:ambrose #stimmung:alt
* [“And then?”]
- Then it became an endgame. And winter. #sprecher:ambrose #stimmung:nachdenklich
His thirty-ninth move didn't come. Four weeks. #sprecher:ambrose #stimmung:nachdenklich
Six. Eight. #sprecher:ambrose #stimmung:nachdenklich
I thought he was making me wait because he could. I couldn't wait any longer. #sprecher:ambrose #stimmung:bitter
I tied the pieces down in their position and climbed into a stagecoach. Heading north. #sprecher:ambrose #stimmung:bitter
I wanted to look him in the face. #sprecher:ambrose #stimmung:bitter
Eleven days. In a mining settlement I came down with fever. #sprecher:ambrose #stimmung:bitter
The board stood on the chair beside the bed. #sprecher:ambrose #stimmung:bitter
His move still reached me there. I replied. #sprecher:ambrose #stimmung:nachdenklich
How, I'll tell you another time. #sprecher:ambrose #stimmung:nachdenklich
I never arrived. That's why I'm still waiting. #sprecher:ambrose #stimmung:traurig #musik:aus #erinnerung:aus #pause:3
{umschlagGeoeffnet:
    You think of an empty envelope in a mailbag. Of upright handwriting. #sprecher:erzaehler
    They passed each other on the road. #sprecher:erzaehler
}
-> versoehnung_lektion

=== versoehnung_lektion ===
// Lektion: das Thema hell, fast heiter (ambrose.heiter). Ambrose ist ab hier wieder voll sichtbar.
Come. #sprecher:ambrose #stimmung:laechelt #musik:ambrose.heiter
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 10): Ambrose stand schon; er tritt vom Stein zurück.
He steps back from the stone. He is no longer pale. #sprecher:erzaehler
I taught you to count because you needed it. What I can really do, I never showed you. #sprecher:ambrose #stimmung:nachdenklich
I was afraid you would do it as badly as I did. Now you can count. #sprecher:ambrose #stimmung:nachdenklich
Now I'll show you. #sprecher:ambrose #stimmung:nachdenklich
A sacrifice is not a gift and not a magic trick. It is a trade. #sprecher:ambrose #stimmung:nachdenklich
Material for time, space, or a king out in the open. #sprecher:ambrose #stimmung:nachdenklich
First question: how many attackers around the king, how many defenders? You need more. #sprecher:ambrose #stimmung:nachdenklich #brett:angreiferzaehlen
Second question: does the opponent have a move that holds everything? That's what you look for. #sprecher:ambrose #stimmung:nachdenklich
Look for it on your opponent's behalf, as thoroughly as if you were sitting on the other side. #sprecher:ambrose #stimmung:nachdenklich
* [“And if I can't find it?”]
- Then you hope. And play it. #sprecher:ambrose #stimmung:lachtOhneSpott
And look your opponent in the face. #sprecher:ambrose #stimmung:lachtOhneSpott
That's the part no machine can do. It never has to hope, poor machine. #sprecher:ambrose #stimmung:laechelt
You practice until the light is gone. #sprecher:erzaehler
Tomorrow to the garage by the motel, Mira said. If you're good, you'll play. #sprecher:erzaehler
In the violin case lies a card you haven't touched since Port Delacroix. #sprecher:erzaehler
{nietenCanyonGefunden:
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 11, 12): Der Held steigt nicht ab, und die Brücke liegt nicht unter dem Bogen.
    As you set off, in the last gray light, you both see the bridge farther down. #sprecher:erzaehler #schwenk:dd6Bruecke1879
    J. H. on every rivet, and on the pier the plate: 1879. #sprecher:erzaehler
    -> fund_nieten.nieten_ambrose
}
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 11): Der Held steigt nicht ab.
As you set off, in the last gray light, you see something you hadn't noticed before. #sprecher:erzaehler
-> fund_nieten

// ---------------------------------------------------------------- Funde

=== fund_eidechsenhaut ===
{eidechsenhautGefunden:
    {tageszeit == "nacht":A lizard sleeps between the stones.|A lizard is sunning itself between the stones.} It has a new skin. #sprecher:erzaehler
    -> END
}
~ eidechsenhautGefunden = true
Between two stones lies a lizard skin, thin as paper and completely whole. #sprecher:erzaehler
~ gibFund("eidechsenhaut")
{ambroseSprichtWieder:
    {not abschiedGesehen:
        She simply leaves her dress lying about. Good gracious. #sprecher:ambrose #stimmung:ueberrascht
    }
}
-> END

=== fund_nieten ===
// Kapitel 42, Schluss: die Brücke von 1879 unterhalb des Felsbogens, Hales Motiv auf dem Horn. Läuft am
// Ende der Lektion von selbst (Gutachten M1.8); wer sie früher antippt, bekommt nur das Bild.
{nietenCanyonGefunden and not versoehnungGesehen:
    The bridge's rivets gleam, row upon row. On the pier, the plate: 1879. #sprecher:erzaehler
    -> END
}
{nietenCanyonGefunden and nietenAmbroseGesehen:
    The bridge's rivets gleam, row upon row. On the pier, the plate: 1879. #sprecher:erzaehler
    -> END
}
// Nach dem Abschied (abschiedGesehen) entfällt Ambroses Satz an der Brücke.
{nietenCanyonGefunden and abschiedGesehen:
    The bridge's rivets gleam, row upon row. On the pier, the plate: 1879. #sprecher:erzaehler
    -> END
}
{nietenCanyonGefunden: -> nieten_ambrose}
~ nietenCanyonGefunden = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 12): Die Brücke liegt nicht unter dem Bogen und überspannt einen Einschnitt, keine Schlucht.
A bridge crosses a cut in the rock. Black iron, nothing but triangles. #sprecher:erzaehler #schwenk:dd6Bruecke1879
On every rivet, small and neat: J. H. #sprecher:erzaehler #bild:platte_1879
On the pier, cast into a plate: 1879. #sprecher:erzaehler
~ gibFund("nietenCanyonbruecke")
{abschiedGesehen:
    The rivets gleam, row upon row. #sprecher:erzaehler #bild:aus
    -> END
}
{versoehnungGesehen:
    -> nieten_ambrose
}
Ambrose says nothing. But you can feel him looking. #sprecher:erzaehler #bild:aus #schwenk:held
-> END

= nieten_ambrose
~ nietenAmbroseGesehen = true
* [“Thirteen years later.”]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 13): Nach dem Schwenk zur Brücke kam die Kamera nicht zurück; Ambrose sprach außer Bild.
- He lived. For a long time. #sprecher:ambrose #stimmung:laechelt #musik:hale.horn #bild:aus #schwenk:held
He kept on building, all the way out here, to the end of everything. #sprecher:ambrose #stimmung:laechelt
He looks across at the bridge, as if his hand already lay on the iron. #sprecher:erzaehler
Good. #sprecher:ambrose #stimmung:still
-> END

// >>> Runde 6 (mittel-4)
VAR finchFiguren = 0
VAR buchseiten = 0
VAR hatLaterne = false
VAR sternwarteOffen = false
VAR seilschaftBegonnen = false
VAR seilschaftFertig = false
VAR wegDelacroixDesertSeilschaftBestanden = false
VAR gefundenSeite06 = false
VAR gefundenFinchLaeuferB = false
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegDelacroixDesertTafelVersucht = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true

// ---------------------------------------------------------------- Ereignis: Die Seilschaft (Dokument 15, 2.7)
// Erst nach der Versöhnung (Akt 3, bei der Rückkehr). Vorher liegen nur Seile, Rucksäcke und ein Kreidebeutel
// am Wandfuß. Gedächtnisstellung wegDelacroixDesert.seilschaft (partieformen.json): Ferris zeigt oben die Stellung
// fünf Sekunden, {held} baut sie aus dem Gedächtnis auf; bestanden setzt wegDelacroixDesertSeilschaftBestanden.

=== ereignis_seilschaft ===
{not versoehnungGesehen:
    At the foot of the wall lie two backpacks, a chalk bag and a rope leading upward. Nobody is in sight. #sprecher:erzaehler
    -> END
}
{seilschaftFertig:
    Wren waves from below, Tess from far above. The rope is taut. #sprecher:erzaehler
    -> END
}
{wegDelacroixDesertSeilschaftBestanden: -> seilschaft_ende}
{seilschaftBegonnen: -> seilschaft_nochmal}
-> seilschaft_start

=== seilschaft_start ===
~ seilschaftBegonnen = true
Two climbers hang on the wall by the rock arch, one low down, one high above. The wind whistles between them. #sprecher:erzaehler
We're playing a game, one move per rope length. But I can't hear Tess anymore! #sprecher:wren #stimmung:ueberrascht #schwenk:wren
I'll show you the position up top. Memorize it and shout it down to Wren! #sprecher:ferris #stimmung:froh #schwenk:ferris
-> seilschaft_runde

// Wiederkehr nach der Gedächtnisstellung (Rückmeldung, Wunsch des Autors, 19.11.2026): Vorher
// begann sie ohne Wahl sofort neu, nach einem Fehlversuch also gleich noch einmal.
=== seilschaft_nochmal ===
Wren grabs at thin air. The position didn't quite make it down. #sprecher:erzaehler
Again? Look closely up top, then shout it down to her. #sprecher:ferris #stimmung:nachdenklich #schwenk:ferris
+ [Look again]
    -> seilschaft_runde
+ [“Later.”]
    We'll be hanging here a while yet. The rope holds. #sprecher:ferris #stimmung:laechelt
    -> END

=== seilschaft_runde ===
Look closely. Down below, Wren can't see the board. #sprecher:ferris #stimmung:nachdenklich
~ beginneGedaechtnis("wegDelacroixDesert.seilschaft")
-> END

=== seilschaft_ende ===
{seilschaftFertig: -> END}
~ seilschaftFertig = true
The echo carries the position through the canyon, square by square. Below, Wren nods; above, Tess cheers. #sprecher:erzaehler
You kept the position in your head. Here, the carabiner is yours. #sprecher:wren #stimmung:laechelt #schwenk:wren
It holds more than it weighs. #sprecher:wren #stimmung:laechelt
~ gibFund("karabiner")
{ambroseSprichtWieder:
    {not abschiedGesehen:
        Playing blind means carrying the board without seeing it. #sprecher:ambrose #stimmung:nachdenklich
    }
}
-> END

// ---------------------------------------------------------------- Funde am Felsbogen

=== seite06 ===
{seite06Gezaehlt:
    There's only sand under the arch now. #sprecher:erzaehler
    -> END
}
Under the rock arch, a loose page with a single chess diagram is wedged between two stones. #sprecher:erzaehler
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Underneath, in pencil: “The chains are locked. Who gets there first?” #sprecher:erzaehler #brett:fund.seite06
~ seite06Gezaehlt = true
~ buchseiten = buchseiten + 1
~ gibFund("seite06")
-> END

=== finch_laeufer_b ===
{finchLaeuferBGezaehlt:
    Only the chalk finch mark is left in the crevice. #sprecher:erzaehler
    -> END
}
Next to a small chalk finch, something is tucked into the crevice: a white bishop carved from boxwood. #sprecher:erzaehler
A square is burned into its base. #sprecher:erzaehler
~ finchLaeuferBGezaehlt = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchLaeuferB")
-> END

// ---------------------------------------------------------------- Sperre S9: Abzweig zur Sternwarte
// Öffnet mit Laterne und Versöhnung (13_Wegenetz, S9). Der Dialog setzt sternwarteOffen, die Hülle
// prüft danach `wenn` am Übergang.

=== sternwarte_abzweig ===
{
- hatLaterne and versoehnungGesehen:
    ~ sternwarteOffen = true
    The lantern reveals the narrow path through the scree. Up on the rocky outcrop a white dome shimmers. #sprecher:erzaehler
- not versoehnungGesehen:
    Scree lies across the path leading up. With the quarrel on your mind, you don't want to climb here. #sprecher:erzaehler
- else:
    The path to the outcrop climbs steeply through the scree, and it will be night up there. Without a light for the way back it's too dangerous. #sprecher:erzaehler
}
-> END
// <<< Runde 6 (mittel-4)

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt holloway zu manchen Stunden
// woanders hin (Bank zwischen den Kakteen am Canyonpfad);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== holloway_unterwegs ===
{
- tageszeit == "morgen":
    Mrs. Holloway is standing by the stove in the waiting room, warming her hands, her bottle already filled. #sprecher:erzaehler
    Mornings the canyon is cold. Warm up first, then walk. #sprecher:holloway #stimmung:laechelt
- tageszeit == "tag":
    Mrs. Holloway is standing at the signpost by the rock arch, eating an apple. #sprecher:erzaehler
    Lunch at the signpost. It points three ways, I take one. #sprecher:holloway #stimmung:lacht
- else:
    Mrs. Holloway is sitting on a bench among the cacti, her sun visor low over her eyes, reading her map. #sprecher:erzaehler
    Fetching water is for mornings. Now's for reading the map. #sprecher:holloway #stimmung:lacht
}
-> END
