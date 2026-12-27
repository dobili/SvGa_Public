// Route 2 von Cedar Creek nach Riverton: Karten „Zedernwald“ und „Bahndamm“ (Akt 2, Szene 27 der
// Story-Bibel, Abschnitt 10.1).
//
// Stationen (W4): Wanderin Mrs. Fenwick mit einer Weisheit (Kapitel 1, Abschnitt 1.4),
// Rätseltafel am Wegweiser (Runde wegCedarRiverton.tafel, Quest wegCedarRiverton.tafelWegweiser),
// Zugschaffner Mr. Quinn als Straßengegner mit Uhr (Begegnung wegCedarRiverton.schaffner; Juno
// spielt zuerst und verliert; beim ersten Sieg die Karte kuehlerKopf), Funde Pfeilspitze, Springer aus Holz, Fahrkarte von 1958.
// Einstiege wie in orte.json: fenwick, schaffner, tafel, fund_pfeilspitze, fund_holzspringer,
// fund_fahrkarte. Den Aufbruch erzählt der Übergang am Steg (cedar-creek-aussen.zedernwald), die
// Ankunft der Übergang nach Riverton (riverton-aussen.ankunft_zu_fuss).
// Wegsperre S15 (32_Wegsperren.md): das Testteam von Perfect Move am Ostrand des Zedernwalds,
// Einstiege testteam_wald (drei Figuren) und testteam_wald_tor (Übergang weiterBahndamm).
//
// Runde 11 (13.11.2026): an den Roman angeglichen (roman/akt2_teil1.md, Kapitel 17): die Wanderin
// am Wegweiser („Bis er angreift“), der Güterzug und Ambroses „Elf Tage, und ich bin nicht
// angekommen“, Mr. Quinns Pause mit Uhr, die Herkunft der Karte „Kühler Kopf“ (ein alter Herr mit
// Thermoskanne) und der graue Himmel über Riverton. Am Bahndamm ist keine Musik (21_Klangplan.md, S28).
//
// Variablen: ausgangWegCedarRivertonSchaffner setzt die Hülle (regeln/dialogvariablen.ts),
// „abgebrochen“ zählt wie nicht gespielt (R35). Die Tafel fragt die Langform
// wegCedarRivertonTafelBestanden ab (eindeutig je Route). Funde merkt sich Ink selbst.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
EXTERNAL gibKarte(kennung)

VAR ankunftSummitGesehen = false
VAR highwayAufbruchGesehen = false
VAR junoHeimGesehen = false
VAR arenaGesehen = false
VAR buchseiten = 0
VAR finchFiguren = 0
VAR wegCedarRivertonTafelBestanden = false
VAR fenwickGetroffen = false
VAR quinnGetroffen = false
VAR quinnKarteGegeben = false
VAR ausgangWegCedarRivertonSchaffner = ""
VAR pfeilspitzeGefunden = false
VAR holzspringerGefunden = false
VAR fahrkarte1958Gefunden = false
VAR held = "Du"
VAR hatLaterne = false
VAR wegCedarRivertonZugpartieBestanden = false
VAR rosalindGetroffen = false
VAR zugpartieErledigt = false
VAR seite01Gefunden = false
VAR thermoskanneGefunden = false
VAR gueterzugGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Aus port-delacroix-turnhalle.ink und weg-delacroix-desert.ink: Im Tiefpunkt schweigt Ambrose. Nur gelesen.
VAR tiefpunktGesehen = false
VAR versoehnungGesehen = false
// Spruchkarten (Wunsch des Autors, 3.12.2026): Ambrose sagt bei der ersten Spruchkarte einmal, dass
// er damit nichts zu tun hat; gesetzt hier, in weg-cedar-riverton.ink, silicon-bay-aussen.ink,
// desert-springs-aussen.ink und summit-city-aussen.ink, wo die erste kommt.
VAR spruchkarteErklaert = false
// Wegsperre S15: endeAkt1Gesehen setzt cedar-creek-aussen.ink, ankunftRivertonGesehen
// riverton-aussen.ink, den Ausgang die Hülle (R42); die übrigen setzt diese Datei. testteamStand
// (1 bis 3, je Akt) lesen auch die Wege 5 und 9 und die Capital Arena.
VAR endeAkt1Gesehen = false
VAR ankunftRivertonGesehen = false
VAR ausgangWegCedarRivertonTestteam = ""
VAR testteamStand = 0
VAR testteamWaldGesehen = false
VAR testteamWaldDurch = false
VAR testteamWaldSpielt = false
VAR testteamWaldNiederlagen = 0
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegCedarRivertonTafelVersucht = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR hierKarte = ""
VAR ambroseSprichtWieder = false

// ---------------------------------------------------------------- Mrs. Fenwick

=== fenwick ===
{not amplatz: -> fenwick_unterwegs}
{fenwickGetroffen:
    {~Just follow the tracks. The forest has time, and so do you.|First count who's defending. Then attack.|Say hello to Riverton for me. And take an umbrella.} #sprecher:fenwick #stimmung:laechelt
    -> END
}
~ fenwickGetroffen = true
At a signpost stands a woman with a backpack and a walking stick, eating an apple. #sprecher:erzaehler
Riverton? Just follow the tracks. #sprecher:fenwick #stimmung:laechelt
And remember one thing if you want to play there. #sprecher:fenwick #stimmung:laechelt
She points the apple at you. #sprecher:erzaehler
Whoever attacks should first count who's defending. #sprecher:fenwick #stimmung:nachdenklich
{junoDabei():We know that. #sprecher:juno #stimmung:laechelt|You know that already. #sprecher:erzaehler}
Everybody knows that. Until they attack. #sprecher:fenwick #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Rätseltafel

=== tafel ===
{wegCedarRivertonTafelBestanden:
    On the wooden board, in chalk: “Solved! Safe travels.” #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegCedarRivertonTafelVersucht: Your marks from the last attempt are still on the board. It isn't fully solved. #sprecher:erzaehler}
Just before the signpost “Riverton, 3 miles” stands a wooden board. Three diagrams are carved into the planks: “One move, two attacks. Can you find them?” #sprecher:erzaehler
{ambroseDa():
    Double attacks. One move, two targets. #sprecher:ambrose #stimmung:nachdenklich
}
+ [Solve the puzzles]
    ~ beginneAufgaben("wegCedarRiverton.tafel")
    -> END
+ [Move on]
    -> END

// ---------------------------------------------------------------- Mr. Quinn, der Schaffner

=== schaffner ===
{not amplatz: -> schaffner_unterwegs}
{
- not quinnGetroffen: -> quinn_erstes_treffen
- ausgangWegCedarRivertonSchaffner == "" or ausgangWegCedarRivertonSchaffner == "abgebrochen": -> quinn_angebot
- ausgangWegCedarRivertonSchaffner == "remis": -> quinn_nach_remis
- ausgangWegCedarRivertonSchaffner == "niederlage": -> quinn_nach_niederlage
- else: -> quinn_nach_sieg
}

=== quinn_erstes_treffen ===
~ quinnGetroffen = true
{not gueterzugGesehen: -> gueterzug ->}
Beside the tracks stands a man in uniform. In front of him, on a crate, a board and a clock with two faces. #sprecher:erzaehler
Break time. Twenty minutes, then the eleven-oh-seven comes through – who's up? #sprecher:schaffner #stimmung:laechelt
{junoDabei():
    Me! #sprecher:juno #stimmung:froh
    Juno plays as if the house were on fire. She loses a bishop, a rook, and knocks over her own king laughing. #sprecher:erzaehler
    I won on the clock, just not on the board. My bishop's still offended, though. #sprecher:juno #stimmung:froh
}
-> quinn_angebot

// Kapitel 17: Der Güterzug, lange bevor man ihn sieht; Ambroses erste Andeutung von 1866.
// Der Zug fährt wirklich (Befund des Autors, 23.12.2026), sein Geräusch gehört zur Route (vorbeifahrt.ts).
=== gueterzug ===
~ gueterzugGesehen = true
First the rail sings. Then the ground trembles. #sprecher:erzaehler #fahrzeug:gueterzug>vorbei
Then a long freight train rattles past. You count the cars. #sprecher:erzaehler #fahrzeug:gueterzug>da
{not ambroseDa(): ->->}
So fast. #sprecher:ambrose #stimmung:ueberrascht #pause:2
He doesn't sound impressed. He sounds tired. #sprecher:erzaehler
It took me eleven days. From New Orleans to … well. #sprecher:ambrose #stimmung:traurig
Eleven days, and I never arrived. #sprecher:ambrose #stimmung:traurig
* [Wait to see if he goes on]
* [“Where to?”]
    He doesn't answer. The last car is long gone. #sprecher:erzaehler #fahrzeug:gueterzug>fort
- ->->

=== quinn_angebot ===
Now you. Three minutes, plus two seconds for every move. #sprecher:schaffner #stimmung:laechelt
+ [“Deal.”]
    {ambroseDa():
        Calm. The clock is a piece too. #sprecher:ambrose #stimmung:nachdenklich
        It belongs to the game. But it isn't the king. #sprecher:ambrose #stimmung:nachdenklich
    }
    ~ beginnePartie("wegCedarRiverton.schaffner")
    -> END
+ [“Not now.”]
    After the eleven-oh-seven, then. I sit here every break. #sprecher:schaffner #stimmung:laechelt
    -> END

=== quinn_nach_sieg ===
{not quinnKarteGegeben: -> quinn_karte}
Won right on schedule. I like to see that. #sprecher:schaffner #stimmung:laechelt
Another one before the break's over? #sprecher:schaffner #stimmung:laechelt
+ [“Another one.”]
    ~ beginnePartie("wegCedarRiverton.schaffner")
    -> END
+ [“We have to keep going.”]
    Have a good trip to Riverton. Going on foot is a trip too. #sprecher:schaffner #stimmung:laechelt
    -> END

// Kapitel 17: Die Karte hat eine Herkunft; danach der graue Himmel über den drei Brücken.
=== quinn_karte ===
~ quinnKarteGegeben = true
He shakes your hand. #sprecher:erzaehler
Quinn. Nineteen years on this line. #sprecher:schaffner #stimmung:laechelt
From his breast pocket he pulls a card: a head with a little cloud hanging over it. #sprecher:erzaehler
~ gibKarte("kuehlerKopf")
Somebody left this with me once. Old gentleman with a thermos. #sprecher:schaffner #stimmung:nachdenklich
I never understood what it was good for. #sprecher:schaffner #stimmung:nachdenklich
* [Turn the card over]
    The handwriting on the back is steep and old-fashioned. #sprecher:erzaehler
* [Pocket it]
    As you pocket it you see the back: the same steep, old-fashioned handwriting. #sprecher:erzaehler
-
// Spruchkarten (Wunsch des Autors, 3.12.2026): Sammelbilder derselben Serie, auf denen der Spruch
// steht; {held} sagt ihn selbst, Ambrose braucht es dafür nicht. Einmal je Spielstand (spruchkarteErklaert).
{not spruchkarteErklaert and ambroseDa():
    ~ spruchkarteErklaert = true
    A saying card from the same series as your Pointer. You say the saying yourself; that's your business, not mine. #sprecher:ambrose #stimmung:laechelt
}
In the distance three bridges stand over a wide river. The sky above them hangs gray and heavy. #sprecher:erzaehler #klang:donner_fern
Riverton. Take an umbrella. #sprecher:schaffner #stimmung:laechelt
You don't have one. #sprecher:erzaehler
-> END

=== quinn_nach_niederlage ===
Running late. Happens to the best of us – once more? #sprecher:schaffner #stimmung:laechelt
{ambroseDa():
    Don't let yourself be rushed. #sprecher:ambrose #stimmung:nachdenklich
}
+ [“Rematch.”]
    ~ beginnePartie("wegCedarRiverton.schaffner")
    -> END
+ [“Not now.”]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in quinn_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== quinn_nach_remis ===
On time, but not ahead. A draw – once more? #sprecher:schaffner #stimmung:laechelt
+ [“Rematch.”]
    ~ beginnePartie("wegCedarRiverton.schaffner")
    -> END
+ [“Not now.”]
    -> END

// ---------------------------------------------------------------- Funde

=== fund_pfeilspitze ===
{pfeilspitzeGefunden:
    Under the fern by the creek there's only earth now. #sprecher:erzaehler
    -> END
}
~ pfeilspitzeGefunden = true
Something glints under a fern by the creek: a stone arrowhead, as sharp as the day it was made. #sprecher:erzaehler
~ gibFund("pfeilspitze")
{ambroseDa():
    Whoever hunted here knew the forest better than any map. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

=== fund_holzspringer ===
{holzspringerGefunden:
    The crack in the stump is empty. Only a beetle lives in it now. #sprecher:erzaehler
    -> END
}
In a crack in the old stump lies a knight of pale wood, worn smooth by hands. #sprecher:erzaehler
~ gibFund("holzspringer")
A square is burned into the base, and next to it a tiny finch. #sprecher:erzaehler
~ holzspringerGefunden = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchSpringerA")
{ambroseDa():
    A knight, alone in the forest. I suppose it's still hopping. #sprecher:ambrose #stimmung:lacht
}
-> END

=== fund_fahrkarte ===
{fahrkarte1958Gefunden:
    Only stones lie in the gravel of the embankment. #sprecher:erzaehler
    -> END
}
~ fahrkarte1958Gefunden = true
A yellowed cardboard ticket is stuck in the gravel: “Riverton, one way, 1958.” #sprecher:erzaehler
~ gibFund("fahrkarte1958")
{ambroseDa():
    One way. Who traveled back then, and did they arrive? #sprecher:ambrose #stimmung:nachdenklich
}
-> END

// ---------------------------------------------------------------- Runde 6: Zugpartie am Stellwerk (15, 2.2)

// Marian Shaw spielt seit 23 Jahren eine Partie mit Lokführer Clyde (bis Q27-3 Earl; nicht Walt,
// den gibt es am Kürbishof, und nicht der Fernfahrer Earl Dubois aus Akt 4), ein Zug pro
// Vorbeifahrt. Heute hat sie sich die Hand verstaucht. {held} findet, warum ihr erster Einfall
// eine Figur einstellt (Kapitel 1, was hängt?), und hängt einen besseren Zug ans Signal.
=== ereignis_zugpartie ===
// Gehdauer (gehdauer.py, 3.12.2026): Marian sitzt jenseits des Gleises vor dem Stellwerk, das Gleis
// sperrt. `#gehe:held>rosalind` führte 55 Felder außen herum (gut 15 s „Weiter“ gesperrt); der Held
// tritt auf dem Bahnsteig ihr gegenüber (38,9), man spricht über das Gleis.
{zugpartieErledigt: -> zugpartie_danach}
{wegCedarRivertonZugpartieBestanden: -> zugpartie_geloest}
{rosalindGetroffen: -> zugpartie_angebot}
~ rosalindGetroffen = true
In front of the signal tower an older woman sits on the bench, her right hand in a bandage. #sprecher:erzaehler #gehe:held>38,9 #schwenk:38,7
Marian Shaw. For twenty-three years I've been playing with Clyde, the engineer on the freight train. #sprecher:rosalind #stimmung:nachdenklich
One move each time he passes. #sprecher:rosalind #stimmung:nachdenklich
-> zugpartie_angebot

=== zugpartie_angebot ===
He holds his move out the window on a board, and I hang my answer on the signal. Today I can't lift the board, and the train's coming any minute. #sprecher:rosalind #stimmung:nachdenklich #gehe:held>38,9 #schwenk:38,7
My first idea is the bishop forward. Will you take a look before we hang it up? #sprecher:rosalind #stimmung:nachdenklich
+ [Look at the position]
    ~ beginneAufgaben("wegCedarRiverton.zugpartie")
    -> END
+ [In a moment]
    There isn't much time. Can you hear the rails yet? #sprecher:rosalind #stimmung:nachdenklich
    -> END

=== zugpartie_geloest ===
~ zugpartieErledigt = true
Marian looks at the board. #sprecher:erzaehler #gehe:held>38,9 #schwenk:38,7
The bishop would have been hanging. And Clyde sees that kind of thing right away. #sprecher:rosalind #stimmung:nachdenklich
You hang the better move on the signal. #sprecher:erzaehler #fahrzeug:gueterzug>vorbei
The freight train rattles past; from the cab a hand waves a board. #sprecher:erzaehler #fahrzeug:gueterzug>da
Here, the old signal paddle from the signal tower. I haven't needed it since we got electricity. #sprecher:rosalind #stimmung:nachdenklich
~ gibFund("signalkelle")
{ambroseDa():
    They wait for each other. And it doesn't make them unhappy. #sprecher:ambrose #stimmung:laechelt
}
-> END

=== zugpartie_danach ===
A note in Marian's handwriting is tucked into the signal: “Clyde answered. He says that wasn't my move.” #sprecher:erzaehler
Underneath, smaller: “He knows me too well.” #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Runde 6: Buchseite und Durchlass S14

=== seite01 ===
{seite01Gefunden:
    Only stones lie in the gravel beside the platform. #sprecher:erzaehler
    -> END
}
A sheet of paper flutters between the gravel stones beside the platform. #sprecher:erzaehler
// Kein Buchverweis (Entscheidung vom 10.11.2026): ein loses Blatt mit einer Stellung.
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
A loose page with a hand-drawn position. Beneath it, in pencil: “The black king went for a walk too early.” #sprecher:erzaehler #brett:fund.seite01
~ seite01Gefunden = true
~ buchseiten = buchseiten + 1
~ gibFund("seite01")
-> END

// Durchlass unter dem Damm (13_Wegenetz.md, S14): stockdunkel, nur mit der Laterne aus Ironwood.
=== durchlass ===
{not hatLaterne:
    A brick culvert under the embankment, pitch dark beyond. Water is dripping. #sprecher:erzaehler
    Someone has written on the wall in chalk: “Something lives in there. G.” You're not going in there without a light. #sprecher:erzaehler
    -> END
}
{thermoskanneGefunden:
    In the lantern light the wet brickwork gleams. There's nothing else here now. #sprecher:erzaehler
    -> END
}
~ thermoskanneGefunden = true
The lantern shines into the culvert. A toad hops away; that must be what lives here. #sprecher:erzaehler
On a ledge in the wall stands a dented thermos with a name on it: “G. Tolliver.” #sprecher:erzaehler
~ gibFund("thermoskanneGwen")
-> END

// ---------------------------------------------------------------- Wegsperre S15: das Testteam

// 32_Wegsperren.md: Zoe, Benji und Imani sammeln für Perfect Move „Datenpunkte“ und lassen {held}
// erst nach einer Stellung zum Bahndamm. Sieg oder Remis öffnet für immer, die dritte Niederlage
// auch (Notausgang). Eine Niederlage kostet nichts. Die App beginnt jeden Dialog als neue
// Geschichte: Niederlagen zählt deshalb eine Variable, kein Besuchszähler.
// Regel: Kapitel 7, Die zwölf Grundmotive (Bauerngabel, Abb. 7.3: die Startstellung).

// Übergang weiterBahndamm (orte.json, `wenn` mit derselben Bedingung): offen ohne Text, sonst das
// Gespräch mit der Truppe.
=== testteam_wald_tor ===
{testteamWaldDurch or ankunftRivertonGesehen or not endeAkt1Gesehen: -> END}
-> testteam_wald

=== testteam_wald ===
{testteamWaldDurch: -> testteam_wald_danach}
{testteamWaldSpielt:
    ~ testteamWaldSpielt = false
    {ausgangWegCedarRivertonTestteam == "niederlage":
        ~ testteamWaldNiederlagen = testteamWaldNiederlagen + 1
    }
}
{
- ausgangWegCedarRivertonTestteam == "sieg" or ausgangWegCedarRivertonTestteam == "remis": -> testteam_wald_durch
- ausgangWegCedarRivertonTestteam == "niederlage": -> testteam_wald_niederlage
}
{not testteamWaldGesehen:
    ~ testteamWaldGesehen = true
    A folding table stands by the path. Around it, three people in white vests, each with a small silver logo. #sprecher:erzaehler
    Perfect Move test team. We're collecting data points. #sprecher:zoe #stimmung:laechelt
    Anyone who wants to get past plays a position. #sprecher:zoe #stimmung:laechelt
    The tablet only watches. I play myself – mostly. #sprecher:benji #stimmung:lacht
}
Ten moves against Benji. Whoever stands better afterward wins. #sprecher:zoe #stimmung:laechelt
+ [“One position.”]
    -> testteam_wald_partie
+ [“Later.”]
    The forest isn't going anywhere. Neither are we. #sprecher:zoe #stimmung:laechelt
    -> END

=== testteam_wald_partie ===
~ testteamWaldSpielt = true
~ beginnePartie("wegCedarRiverton.testteam")
-> END

=== testteam_wald_niederlage ===
One more data point. Thank you. #sprecher:zoe #stimmung:laechelt
{testteamWaldNiederlagen >= 3: -> testteam_wald_genug}
{ambroseDa():
    He captures without looking. Let him capture, and you look. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He captured without looking. So did you. #sprecher:erzaehler
}
{not wegCedarRivertonTafelBestanden:
    Before the signpost stands a board with three puzzles. After those you'll spot this kind of thing faster. #sprecher:erzaehler
}
+ [“Once more.”]
    -> testteam_wald_partie
+ [“Not now.”]
    -> END

// Notausgang: Niemand bleibt an der Hauptgeschichte hängen (13_Wegenetz.md, Grundsatz 1).
=== testteam_wald_genug ===
Imani closes the tablet. #sprecher:erzaehler #schwenk:testteamImani
Three data points from the same person. The program doesn't want more than that – go on through. #sprecher:imani #stimmung:nachdenklich
-> testteam_wald_offen

=== testteam_wald_durch ===
Benji steps aside. #sprecher:erzaehler
That was me. Not the tablet. #sprecher:benji #stimmung:lacht
Write that down too, Zoe. #sprecher:benji #stimmung:lacht
-> testteam_wald_offen

=== testteam_wald_offen ===
~ testteamWaldDurch = true
{testteamStand < 1:
    ~ testteamStand = 1
}
A progress bar runs across the tablet: “ZERO is learning. 4113 of 20000.” #sprecher:erzaehler
-> END

=== testteam_wald_danach ===
{~We're here until Friday. Then the app sends us somewhere else.|Twenty thousand games, then we get the voucher.} #sprecher:zoe #stimmung:laechelt
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== zugpartie_rueckmeldung ===
{wegCedarRivertonZugpartieBestanden: -> ereignis_zugpartie}
Marian looks at the board and slowly shakes her head. #sprecher:erzaehler
Better not hang that one up. Clyde would see it right away. #sprecher:rosalind #stimmung:nachdenklich
Have another look; the next freight train is coming soon. #sprecher:rosalind #stimmung:nachdenklich
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt fenwick zu manchen Stunden
// woanders hin (Baumstammbank im Zedernwald);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== fenwick_unterwegs ===
{hierKarte == "wegCedarRiverton.bahndamm":Mrs. Fenwick stands by the embankment, her backpack on, peeling an apple with a pocketknife.|Mrs. Fenwick sits on a log bench, her backpack beside her, peeling an apple with a pocketknife.} #sprecher:erzaehler
{hierKarte == "wegCedarRiverton.bahndamm":At noon I walk as far as the tracks and back. Once a day you want to see something move.|Hikers need to sit too. Otherwise you just arrive and see nothing.} #sprecher:fenwick #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt schaffner zu manchen Stunden
// woanders hin (Bank am Stellwerk);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== schaffner_unterwegs ===
{hierKarte == "wegCedarRiverton.zedernwald":Mr. Quinn sits on the log bench by the track|Mr. Quinn sits on the bench by the signal tower}, his cap beside him, the clock with the two faces silent on his knee. #sprecher:erzaehler
{hierKarte == "wegCedarRiverton.zedernwald":Lunch break.|Off duty.} The trains run anyway, just without my blessing. #sprecher:schaffner #stimmung:laechelt
-> END

// Juno geht hier mit (orte.json `begleiter`, wie junoDabei() in weg-maple-cedar.ink ohne den Anfang von Akt 1).
=== function junoDabei() ===
~ return not arenaGesehen and not abschiedGesehen and (not junoHeimGesehen or highwayAufbruchGesehen or ankunftSummitGesehen)

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
