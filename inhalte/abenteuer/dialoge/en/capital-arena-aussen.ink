// Ort: Capital Arena außen (Akt 4): Vorplatz mit Treppe und Fahnen, langer Sommerabend (Story-Bibel
// 27.4 und 28).
//
// Szenen der Bibel (Abschnitt 29): Ankunft vom Leuchtturm (Ende von Szene 102), 103 Die Capital
// Arena (beim ersten Betreten der Halle: Juno liest die Liga vor, Dr. Lin und Nova gehen zur
// Turnierleitung), 109 Abschied (nach dem Finale auf der Treppe, danach Feier und Heimkehr als Bilder).
// Einstiege wie in orte.json: ankunft_zu_fuss, mama, juno, weg_ghost, halle_betreten, treppe,
// testteam (Auflösung der Wegsperren, 32_Wegsperren.md).
//
// Die Liga zählt Ink aus den Nadeln der acht Clubs (R22: Gold 3, Silber 2, Bronze 1; Bronze-Liga ab
// 8, Silber ab 16, Gold ab 22 Punkten). Variablen: nadel<Ort> und ausgangCapitalArenaFinale setzt
// die Hülle (R42), novaHilfeZugesagt crossroads-raststaette.ink; die übrigen setzt diese Datei.

EXTERNAL gibFund(kennung)
EXTERNAL reise(karte, ausloeser)

// Nur beim ersten Mal erzählt, danach bleiben Juno und Mama ohne Zeile, die den Spieler anhält
// (Hauptchat, 22.12.2026).
VAR stunde = 12
VAR halleBleibenErzaehlt = false
VAR abeGetroffen = false
VAR ausgangGhostTownFernpartie = ""
VAR finaleBesprochen = false
VAR rivalin = false
VAR halbfinaleVorne = false
VAR rivale = "Victor"
VAR rv_er = "er"
VAR rv_Er = "Er"
VAR rv_ihn = "ihn"
VAR rv_Ihn = "Ihn"
VAR rv_ihm = "ihm"
VAR rv_Ihm = "Ihm"
VAR rv_sein = "sein"
VAR rv_Sein = "Sein"
VAR held = "Du"
VAR nadelMapleFalls = 0
VAR nadelCedarCreek = 0
VAR nadelRiverton = 0
VAR nadelIronwood = 0
VAR nadelSiliconBay = 0
VAR nadelPortDelacroix = 0
VAR nadelDesertSprings = 0
VAR nadelSummitCity = 0
VAR ankunftCapitalArenaGesehen = false
VAR arenaGesehen = false
VAR ausgangCapitalArenaFinale = ""
VAR abschiedGesehen = false
VAR weltschachtagErledigt = false
VAR novaHilfeZugesagt = false
VAR angesehenFahnen = false
VAR wandererSeitenZurueck = 0
VAR buchGeschenkt = false
VAR buchSigniert = false
VAR preisbuchErhalten = false
VAR wandererCapitalGetroffen = false
// Aus capital-arena-halle.ink und weg-ghost-capital.ink (nur gelesen).
VAR zugerratenTurm = false
VAR wandererGetroffen = false
// Wegsperren (32_Wegsperren.md): testteamStand setzen die Wege 2, 5 und 9 (3 = Seitenwechsel).
VAR testteamStand = 0
VAR testteamArenaGesehen = false

=== function ligapunkte() ===
~ return nadelMapleFalls + nadelCedarCreek + nadelRiverton + nadelIronwood + nadelSiliconBay + nadelPortDelacroix + nadelDesertSprings + nadelSummitCity

=== function finaleGespielt() ===
~ return ausgangCapitalArenaFinale != "" and ausgangCapitalArenaFinale != "abgebrochen"

// ---------------------------------------------------------------- Ankunft und Wege

=== ankunft_zu_fuss ===
{ankunftCapitalArenaGesehen:
    The path from the lake ends at the plaza outside the Capital Arena. #sprecher:erzaehler #schwenk:ca7Arena
    -> END
}
{not abeGetroffen:
    The man by the tower has a board. Let's stay a moment. #sprecher:ambrose #stimmung:laechelt
    -> END
}
~ ankunftCapitalArenaGesehen = true
// Szenenbild (29.11.2026): die Nacht im Hotel mit Blick auf die Arena, am Morgen wieder der Vorplatz.
That evening you drive into the capital and sleep in a hotel whose window looks out on the arena. #sprecher:erzaehler #pause:2 #uhr:abend #szenenbild:hotelArena
In the morning you're standing in front of it. #sprecher:erzaehler #uhr:morgen #szenenbild:aus
// Roman Kapitel 60: die Arena als weiße Muschel, die Busse aller Städte, alle auf der Treppe.
* [Look]
- The arena is round and white, with a roof like a seashell. Above the entrance hangs the banner with eight faces. #sprecher:erzaehler #musik:arena #schwenk:ca7Arena
Yours still has ketchup on the chin. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 15): Busse, Kleinbus, Lastwagen und Pick-up stehen auf der Karte, die Kamera blieb am Eingang; jetzt schwenkt sie zu jedem.
Buses are parked on the square. The gray one with the rust spots, and next to it a pickup with a toothpick hanging from the rearview mirror. #sprecher:erzaehler #schwenk:cr12WerksbusRost
A minibus with “RIVERTON” spelled out in tape. #sprecher:erzaehler #schwenk:ca12KleinbusRiverton
A turquoise truck with steam rising from it. #sprecher:erzaehler #schwenk:sbFoodtruck
{weltschachtagErledigt:There they are again. And all the others, too.|They all came.} #sprecher:mutter #stimmung:ueberrascht #schwenk:coachDelgadoTreppe
* [Look at the steps]
- Coach Delgado is counting heads. Mrs. Okafor, very upright, next to Mr. Boateng in his best hat. #sprecher:erzaehler #schwenk:coachDelgadoTreppe
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 17 bis 19): Slick ohne Kinder, Dot steht im Bild neben Slick, Lin trägt im Bild den Kittel; Mira und Tomás stehen neben Lou (Schwenk auf Lou zeigt alle fünf).
Slick, and next to him Dot in hair curlers. #sprecher:erzaehler #schwenk:slickTreppe
Big Joe, as wide as two, and Dr. Lin. #sprecher:erzaehler #schwenk:bigJoeTreppe
Miss Odile, Remy, Lou. Mira next to Tomás, on tiptoe. #sprecher:erzaehler #schwenk:louTreppe
Ward stands a little apart and studies everything as if it were a position. #sprecher:erzaehler #schwenk:wardTreppe
Eight clubs. Eight pins on your jacket, and each one has a face. #sprecher:erzaehler #pause #schwenk:held
This is going in the journal. I brought two. #sprecher:juno #stimmung:froh
One for the pins, one for the faces. #sprecher:juno #stimmung:froh
-> END

=== weg_ghost ===
The path leads back to the lighthouse and on to Ghost Town. #sprecher:erzaehler
{arenaGesehen and not abschiedGesehen and not halleBleibenErzaehlt:
    ~ halleBleibenErzaehlt = true
    Juno and Mom stay in the hall with the others. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Die Capital Arena (Szene 103)

=== halle_betreten ===
{arenaGesehen:
    You go through the glass door into the hall. #sprecher:erzaehler
    -> END
}
// Nachts vor dem Wechsel, draußen auf der Treppe (orte.json halleTuer, `wenn`): Danach ist es Morgen, der
// Held geht hinein, und die Halle steht nach der neuen Uhrzeit da (Verifizierer, 24.12.2026: Sie blieb
// leer, weil sie noch um drei Uhr aufgestellt war). Die Ankunft drinnen ist dann der Eingang der Halle.
{stunde >= 21 or stunde < 7:
    The doors are still locked. You sit down on the steps and wait until someone unlocks them from inside. #sprecher:erzaehler #uhr:morgen #licht:tag
    -> END
}
-> arena_ankunft

=== arena_ankunft ===
~ arenaGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 21): Keine Tribünen im Kreis und keine Wandbildschirme am Eingang; Kamera zur Bühne mit Tribünen, Scheinwerfern und Bildschirmen, dann zurück.
Inside the tournament hall it is cool and echoing. The stage up front, stands on both sides, spotlights, tables in long rows. #sprecher:erzaehler #musik:aus #schwenk:ca12BuehneTief
Above the stands, screens show games nobody is playing. #sprecher:erzaehler
Sixteen points for Silver, twenty-two for Gold. You have … {ligapunkte()}. #sprecher:juno #stimmung:neutral #schwenk:held
{
- ligapunkte() >= 22:
    Gold League. And I couldn't care less. #sprecher:juno #stimmung:froh
- ligapunkte() >= 16:
    You're playing in the Silver League. And I couldn't care less. #sprecher:juno #stimmung:froh
- else:
    Bronze League. You're in, and I couldn't care less about anything else. #sprecher:juno #stimmung:froh
}
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 22 und 23): Lin steht am Pressetisch (Szene), Nova sitzt an Tisch eins; Schwenk auf beide.
At the press table stands Dr. Lin with a folder. #sprecher:erzaehler #schwenk:lin
At table one sits a girl in a sweater that's too big for her. Nova turns around. She sees you from across the whole hall and nods – once. #sprecher:erzaehler #pause #schwenk:nova
The tournament director holds a list above her head. Anyone playing checks in with her; the first round starts soon. #sprecher:erzaehler #schwenk:turnierleiterin
~ gibFund("teilnehmerausweis")
* [Pin on your player badge]
- Today there's calm at the board. And today people play honestly. #sprecher:ambrose #stimmung:froh #schwenk:held
It's been a long time since I could say that about a tournament. #sprecher:ambrose #stimmung:froh
* [“Were you ever at one like this?”]
- Three hundred people in a hall in New York. I thought it was enormous. #sprecher:ambrose #stimmung:laechelt
This is three thousand. And not a single one is smoking. #sprecher:ambrose #stimmung:lacht
-> END

// ---------------------------------------------------------------- Mama und Juno

=== mama ===
{
- finaleGespielt():
    I'm so proud of you, {held}. {ausgangCapitalArenaFinale == "sieg":Not because of the title. }Because of everything. #sprecher:mutter #stimmung:froh
- arenaGesehen:
    I've got coffee for everyone. And sandwiches. #sprecher:mutter #stimmung:laechelt
    And a band-aid, in case you bump yourself on the board. #sprecher:mutter #stimmung:laechelt
- else:
    Go on in. I'll wait here with Juno for the others. #sprecher:mutter #stimmung:laechelt
}
-> END

=== juno ===
{
- finaleGespielt():
    I wrote everything in the journal. With glitter, a whole lot this time. #sprecher:juno #stimmung:froh
- else:
    {~I'm counting your points, out loud. So everyone hears.|Slick gave me an autograph. On my hand.|If you win, I'll jump up and down. If you don't, I'll jump up and down anyway.} #sprecher:juno #stimmung:froh
}
-> END

// Anwesenheit (28.11.2026): Die acht Clubs stehen auf der Treppe, bis {held} die Halle betritt
// (orte.json, capitalArena.<name>Treppe, wenn nicht arenaGesehen).
=== treppe_gaeste ===
{~They wave at you. Inside, it's about to start.|Someone pats you on the shoulder. In you go.|On the steps everyone shifts over a little so you can get through.} #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Abschied (Szene 109)

=== treppe ===
{
- not finaleGespielt():
    The wide steps in front of the arena. People say there'll be a celebration here tonight. #sprecher:erzaehler
    -> END
- not finaleBesprochen:
    Inside, someone calls your name. {rivale}. #sprecher:erzaehler
    -> END
- abschiedGesehen:
    It has grown quiet on the steps in front of the arena. Only the flags are still moving. #sprecher:erzaehler
    -> END
}
-> abschied

=== abschied ===
// Roman Kapitel 66: Ambrose sitzt zum fünften Mal auf einer Treppe. Alle drei Wahlen der Bibel
// kommen nacheinander. Danach Abspann und Reise auf den Dachboden (Epilog in
// maple-falls-dachboden.epilog). Klang: abschied.treppe, abschied, ambrose.nichtSpaeter.
// abschiedGesehen setzt erst abschied_ende: Die App sichert die Variablen bei jedem neuen Knoten,
// Abspann und Reise kommen aber erst am Ende des Gesprächs. Wer mitten im Abschied die App schloss,
// fand danach nur noch „Auf der Treppe … still geworden“, ohne Abspann und Epilog (schwacher
// Spieler im Spieler-Durchlauf, 19.11.2026). So beginnt der Abschied nach dem Neuladen von vorn.
The evening is long and golden. Down on the square the flags snap in the wind. #sprecher:erzaehler #musik:abschied.treppe #uhr:abend #licht:abend #schwenk:fahnen
You climb the steps, all the way to the top. #sprecher:erzaehler #schwenk:held #gehe:held>39,30
You hold the old board in your hands and set out the pieces from Juno's travel board on it. The final position of the correspondence game, just as it stood in the saloon. #sprecher:erzaehler
He stands beside you, hands behind his back. You can see the flags through him. #sprecher:erzaehler #geist:ambrose
* [“Did you see it?”]
- Every move. I stood by the wall and bit my tongue. #sprecher:ambrose #stimmung:laechelt
The grandmaster looked at me as if she knew. #sprecher:ambrose #stimmung:laechelt
You know what I wished for in Ghost Town. A game this beautiful, I didn't dare to wish for. #sprecher:ambrose #stimmung:laechelt
* [“Was it right?”]
- I don't know. I didn't calculate it. #sprecher:ambrose #stimmung:lacht
I didn't want to. #sprecher:ambrose #stimmung:lacht
Down below, {rivale} and Graham Hale set off side by side, the score sheet between them, each holding one corner. There is no pen in the father's hand. #sprecher:erzaehler #gehe:victorAbschied>36,40;grahamAbschied>36,41 #schwenk:39,40
-> abschied_rede

=== abschied_rede ===
I have to tell you something. Listen, I'll only say it once. #sprecher:ambrose #stimmung:nachdenklich #schwenk:held #gehe:victorAbschied>wegGhost>nebenbei;grahamAbschied>wegGhost>nebenbei
I wanted a flawless game. I didn't get one. #sprecher:ambrose #stimmung:nachdenklich
{
- ausgangGhostTownFernpartie == "sieg":
    You won the correspondence game for us, with a mistake in it. I cheered, with no dignity at all. #sprecher:ambrose #stimmung:froh
- ausgangGhostTownFernpartie == "remis":
    The correspondence game is a draw, with a mistake in it. #sprecher:ambrose #stimmung:nachdenklich
- else:
    The correspondence game had a mistake in it. #sprecher:ambrose #stimmung:nachdenklich
}
{halbfinaleVorne:In the semifinal you counted instead of hoping. It still wasn't flawless.|The semifinal was one long shiver.} #sprecher:ambrose #stimmung:nachdenklich
* [“I'm sorry.”]
- Hush. I'm not finished yet. #sprecher:ambrose #stimmung:froh #musik:abschied
I got something better. #sprecher:ambrose #stimmung:froh
* [Listen]
- A teacher who quit her job. A girl who gives back two titles. {ausgangCapitalArenaFinale == "sieg":{rivalin:A girl who runs off for joy because she lost.|A boy who runs off for joy because he lost.}|{rivalin:A girl who runs to her father with a sheet of paper.|A boy who runs to his father with a sheet of paper.}} #sprecher:ambrose #stimmung:laechelt
People who fight. Who make mistakes, and grow. #sprecher:ambrose #stimmung:laechelt #pause:2
That is what's beautiful about this game. Not the moves. #sprecher:ambrose #stimmung:laechelt
The moves were never the beautiful part. #sprecher:ambrose #stimmung:laechelt
You showed me that. A child who holds a king like a soup spoon. #sprecher:ambrose #stimmung:lacht
* [“Thank you.”]
- What for? #sprecher:ambrose #stimmung:ueberrascht
* {zugerratenTurm} [“For ‘What's hanging?’ and for the rook today.”]
* {not zugerratenTurm} [“For ‘What's hanging?’ and for today.”]
- That was the least of it. Everyone knows that. #sprecher:ambrose #stimmung:lacht
-> abschied_verbeugung

=== abschied_verbeugung ===
The sun is low. He is so transparent now that you're no longer sure you can see him. #sprecher:erzaehler
* [“I'm going to miss you.”]
- I should hope so. I was a footnote long enough. #sprecher:ambrose #stimmung:laechelt
I'd like to be missed by at least one person. #sprecher:ambrose #stimmung:laechelt
And I'll miss you, too. However one does such things where I'm going. #sprecher:ambrose #stimmung:nachdenklich
He steps back and makes a small, stiff bow. Like on the first day. #sprecher:erzaehler #gehe:ambrose>zurueck
Ambrose Whitlock, at your service. It has been an honor, {held}. #sprecher:ambrose #stimmung:laechelt
* [“Later?”]
- He looks at you. #sprecher:erzaehler #musik:aus #pause:2
Then he laughs, loudly, from deep down. The laugh from the dock and from the garage. #sprecher:erzaehler
No. Not later, not this one time. #sprecher:ambrose #stimmung:lacht #musik:ambrose.nichtSpaeter
-> abschied_ende

=== abschied_ende ===
~ abschiedGesehen = true
The light changes, the way it does when a cloud moves on. You are standing alone on the steps. #sprecher:erzaehler #pause:3 #figur:ambrose:aus
In your hands lies a board of old wood, the final position on it. Letters burned into the edge. #sprecher:erzaehler
The wood is warm from the sun. #sprecher:erzaehler
Someone comes to stand next to you. Juno, with her two journals. #sprecher:erzaehler #gehe:junoAbschied>held
The top one is open, at the page with the glitter border. #sprecher:erzaehler
She holds out the pen. You think for a long time. #sprecher:erzaehler
Then you write, in your own handwriting: He has arrived. #sprecher:erzaehler #pause:2
// Wunsch des Autors (1.1.2027, Punkt 22): Der Abspann kommt erst ganz am Ende (maple-falls-dachboden.
// epilog_lily). Hier folgen Feier, Heimfahrt und Ankunft als Bilder, dann geht es zu Hause weiter
// (orte.json, Eingang von mapleFalls.zimmer: maple-falls-dachboden.epilog). Dieselben Zeilen stehen in
// maple-falls-dachboden.rueckschau (eigene Ink-Datei, Test dialog/endebilder.test.ts).
Down on the square the string lights come on, and somebody calls your name. Then everybody does. #sprecher:erzaehler #musik:ironwood.feier #szenenbild:endeFeier
Big Joe is at the grill, Slick is talking, and there's a board on every table. #sprecher:erzaehler
Way in the back, {rivale} is playing blitz against Graham Hale. Neither of them is writing anything down. #sprecher:erzaehler
On the night bus Juno falls asleep on your shoulder. You hold the old board on your lap until it gets light outside. #sprecher:erzaehler #musik:mama.ruhig #szenenbild:endeHeimfahrt #uhr:nacht
In the morning a bedsheet hangs on your house on Birch Lane: “Welcome home!” Half the street is standing in the yard. #sprecher:erzaehler #musik:mapleFalls.klavier #szenenbild:endeZuhause #uhr:morgen+1
~ reise("mapleFalls.zimmer", "start")
-> END

// ---------------------------------------------------------------- Ansehen (Runde 6)

=== fahnen ===
{angesehenFahnen:
    The flags snap in the wind. On each one a king, black on white. #sprecher:erzaehler
    -> END
}
~ angesehenFahnen = true
Two flags in front of the grand staircase, each with a king and the year of the first state championship. The pole is freshly painted. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Der Wanderer (Buchseiten, 15, 1.2)
// Nach dem Finale lässt er sich sein Buch von {held} signieren, wenn alle dreizehn Seiten zurück sind
// (wandererSeitenZurueck setzt weg-ghost-capital.ink).

=== wanderer ===
{
- buchGeschenkt:
    {~I'm reading it again from the start. And when it's windy, I close the book.|When you're stuck: walk a little. Most things come to you on the way.|I'm walking home now. Without wind, I hope.} #sprecher:wanderer #stimmung:laechelt
- finaleGespielt() and wandererSeitenZurueck >= 13:
    -> wanderer_buch
- wandererSeitenZurueck >= 13:
    All thirteen pages are at the bookbinder's. Play your final, then we'll meet here. #sprecher:wanderer #stimmung:laechelt
- else:
    ~ wandererCapitalGetroffen = true
    {not wandererGetroffen: A man with a yellow backpack is standing at the edge of the square. The wind, he says, took thirteen pages out of his old chess book. #sprecher:erzaehler}
    The bookbinder is just around the corner. But without the missing pages I don't want to go in. #sprecher:wanderer #stimmung:nachdenklich
}
-> END

=== wanderer_buch ===
~ buchGeschenkt = true
~ buchSigniert = true
// Wunsch des Autors (28.12.2026): Es ist sein eigenes Exemplar des Buches, das {held} als Preis bekam; die
// dreizehn Seiten sind wieder eingebunden, und er lässt es signieren. Das Szenenbild sammlungWanderer (S3)
// zeigt das Buch; der Text nennt keinen Titel. Der Fund ist ein Bündel mit den abgezeichneten Stellungen.
The man with the yellow backpack is holding a freshly bound book{preisbuchErhalten:. It's the same one you got after the final}. #sprecher:erzaehler #szenenbild:sammlungWanderer
Look, they're all back in! The bookbinder made a new cover, too. #sprecher:wanderer #stimmung:froh
Thirteen pages, and you've held every one of them in your hands. Thank you! #sprecher:wanderer #stimmung:froh
Would you write your name in it for me? Without you it would never have been whole again. #sprecher:wanderer #stimmung:laechelt
* [Sign the book]
- You write your name on the first page. He blows on it until the ink is dry. #sprecher:erzaehler
And this is for you. The thirteen positions, copied by me. #sprecher:wanderer #stimmung:laechelt #szenenbild:aus
~ gibFund("buchVonGrundAuf")
{not abschiedGesehen:
    Positions that someone kept. I know that feeling. #sprecher:ambrose #stimmung:froh
}
-> END


// ---------------------------------------------------------------- Das Testteam vor der Arena

// Auflösung der Wegsperren S15 bis S17 (32_Wegsperren.md, Abschnitt 3): Die drei stehen nur hier,
// wenn sie am Diner die Seite gewechselt haben (orte.json, wenn: testteamStand >= 3).
// Szene 105 (Aussage von Dr. Lin) bleibt, wie sie ist.
=== testteam ===
{testteamArenaGesehen:
    {~We're sitting right at the top. You can see every board from there.|The lemonade here is better than any voucher.} #sprecher:benji #stimmung:lacht
    -> END
}
~ testteamArenaGesehen = true
At the fries cart are three people you know. No badges, no tablets. #sprecher:erzaehler
Dr. Lin has our logs. Twenty thousand games, all ours, none by ZERO. #sprecher:zoe #stimmung:laechelt
She says that carries weight. #sprecher:imani #stimmung:nachdenklich
-> END

// Spieltest Akt 4 (271): {rivale} und Graham warten nach dem Finale vor der Arena, bis sie beim
// Abschied unten über den Platz gehen (orte.json victorAbschied, grahamAbschied).
=== victor_abschied ===
Rematch? Anytime. #sprecher:victor #stimmung:froh
But not today. Today we celebrate. #sprecher:victor #stimmung:froh
-> END

=== graham_abschied ===
{rivalin:My daughter played for herself|My son played for himself}. And for the first time I simply watched. #sprecher:grahamHale #stimmung:laechelt
-> END
