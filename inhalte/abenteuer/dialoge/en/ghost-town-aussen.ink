// Ort: Ghost Town außen (Akt 4): verlassene Goldgräberstadt, Hauptstraße, Friedhof mit dem Grab
// ohne Namen, Mr. Pruitt mit dem Metalldetektor (Story-Bibel 27.3 und 28).
//
// Szenen der Bibel (Abschnitt 29): Ankunft über die Staubstraße (Ende von Szene 97), 98 Ghost Town
// (Hauptquest ghostTown.fernpartie, das Grab), 101 Die Nacht in Ghost Town (nach der Fernpartie).
// Einstiege wie in orte.json: ankunft_zu_fuss, pruitt, weg_pinewood, grab, nacht, weg_capital. Wer
// nach der Fernpartie gleich zum Bus geht, erlebt vorher die Nacht (Quest ghostTown.fernpartie).
//
// Variablen: fernpartieGespielt setzt ghost-town-saloon.ink; die übrigen setzt diese Datei.

// Aus pinewood-camp-aussen.ink und capital-arena-aussen.ink, hier nur gelesen: Der Weg zum See öffnet
// sich erst nach dem Lagerfeuer (Entscheidung N3030, weg_capital).
VAR lagerfeuerGesehen = false
VAR arenaGesehen = false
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
VAR ankunftGhostTownGesehen = false
VAR pruittGetroffen = false
VAR grabGesehen = false
// Eilbefund 15.12.2026: der Bus am Grab war da ({rivale} ist ausgestiegen).
VAR grabBusGekommen = false
// Tagesablauf mit Leben (16.12.2026): Die App setzt beim Ansprechen amplatz und tageszeit (regeln/ortstreue.ts).
VAR amplatz = true
VAR tageszeit = "tag"
VAR fernpartieGespielt = false
VAR ambroseSagtEsGesehen = false
VAR held = "Du"
VAR esIstStillGesagt = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen: Wer über die Alte
// Minenstraße kam, erlebt die Ankunft zu Fuß vielleicht erst danach.
VAR abschiedGesehen = false
VAR seeErreichtGesehen = false
// Nach dem Abspann, Abenteuer 2 „Ein Name für den Stein“ (docs/spiel/34_Nach_dem_Abspann.md):
// epilogGesehen setzt maple-falls-dachboden.ink, briefPruittGelesen maple-falls-wohnzimmer.ink
// (Poststapel), gefundenUmschlag die Hülle (Fund aus Ironwood), gaestebuchGesehen
// herausforderer-9.ink (Nora im Hotel); steinAuftragGesehen, steinSchildGesehen und steinZeile
// setzt diese Datei.
VAR epilogGesehen = false
VAR briefPruittGelesen = false
VAR gefundenUmschlag = false
// Plausibilität Nebenquests (11.12.2026): Pruitt malt Whitlocks Namen nur, wenn er den Umschlag gesehen hat (stein_auftrag).
VAR umschlagGezeigt = false
VAR steinAuftragGesehen = false
VAR gaestebuchGesehen = false
VAR steinSchildGesehen = false
VAR steinZeile = ""

// ---------------------------------------------------------------- Ankunft und Wege

=== ankunft_zu_fuss ===
{ankunftGhostTownGesehen:
    The dusty road ends at Ghost Town's Main Street. #sprecher:erzaehler
    -> END
}
// Kapitel 56 (Roman): Die Farben gehen fort (T22); Ghost Town ohne Musik (S71). Ambrose erkennt
// den Laden und das Zimmer darüber.
~ ankunftGhostTownGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 38 (006-023)): Ankunft war um 22 Uhr bei Nacht, der Text und das Zwischenbild am Grab erzählen den Tag; die Uhr springt auf den Tag.
You sleep one night under the open sky and set off early. #sprecher:erzaehler
With every mile everything grows paler. The red of the earth, the green of the bushes, the blue of the sky. #sprecher:erzaehler #musik:aus #geraeusch:ghosttown #uhr:tag
// Zeitereignisse (20.12.2026, zeitereignis-lauf.cjs): Wer Ghost Town erst nach dem Abschied erreicht, kommt
// allein (Juno begleitet nur bis abschiedGesehen, orte.json ghostTown.begleiter); dann spricht sie nicht.
{not abschiedGesehen:Look. It looks like an old photo. #sprecher:juno #stimmung:ueberrascht}
The town arrives without a sign. Houses of planks the weather has turned silver. #sprecher:erzaehler #schwenk:gt7FassadeSchmiede
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 40 (006-023)): Der Balkon im Bild ist gerade (Bildwunsch abgesacktes Balkonende notiert).
A saloon with a balcony sagging down on one side. #sprecher:erzaehler #schwenk:gt7SaloonFassade
Nobody is here. Not for a hundred years. #sprecher:erzaehler
The wind pushes a tumbleweed across the street. #sprecher:erzaehler
{abschiedGesehen: -> END}
Here. #sprecher:ambrose #stimmung:fern #schwenk:held #geist:ambrose
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 41 (006-023)): Ambrose war in dieser Zeile nicht im Bild.
He stands in the middle of the street and slowly turns in a circle. #sprecher:erzaehler
The store. That was the store. #sprecher:ambrose #stimmung:nachdenklich
Above it there was a room. It had wallpaper with roses. #sprecher:ambrose #stimmung:nachdenklich
I counted the roses when I couldn't sleep. #sprecher:ambrose #stimmung:still
-> END

=== weg_pinewood ===
The dusty road leads back to the canyon and on to the camp. #sprecher:erzaehler
-> END

=== weg_capital ===
{
// Author's decision on N3030 (8.12.2026): the final waits until the summer camp is done.
// Through the gold mine you can reach Ghost Town without the camp (clock run S4, 18.12.2026); like the
// camp exit, the road to the lake only opens after the campfire (orte.json, transition wegCapital).
- fernpartieGespielt and not lagerfeuerGesehen and not arenaGesehen:
    The road runs east toward the lake. #sprecher:erzaehler
    Camp first! Mae wrote that they're saving the campfire for us. #sprecher:juno #stimmung:froh
    Pinewood is beyond the dirt road, twenty miles west. The championship doesn't start for a few days. #sprecher:mutter #stimmung:laechelt
- fernpartieGespielt and not ambroseSagtEsGesehen:
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 9): {held} stand am Ortsausgang, nicht auf den Stufen; er geht ans Ende des Gehsteigs, wo Ambrose wartet.
    The bus doesn't leave until the morning after next. You walk once more to the end of the boardwalk. #sprecher:erzaehler #gehe:held>46,20
    -> nacht_ambrose
- fernpartieGespielt:
    The night is short and cool. You hardly sleep, and you don't mind. #sprecher:erzaehler
    The next morning a bus stops at the edge of town: “Great Lakes, Capital Arena.” {rivale} gets on. You take the path along the lake. #sprecher:erzaehler #szenenbild:busSee #uhr:morgen+1
    {not seeErreichtGesehen:
        ~ seeErreichtGesehen = true
        Beyond the hills the colors come back. Then a lake lies before you, so big you can't see the far shore. #sprecher:erzaehler
    }
- else:
    The road runs east toward the lake. First you want to finish something here. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Mr. Pruitt

=== pruitt ===
{not amplatz: -> pruitt_unterwegs}
{epilogGesehen and not steinSchildGesehen: -> stein_pruitt}
{steinSchildGesehen: -> stein_pruitt_alltag}
{pruittGetroffen:
    {~Horseshoe nail. The forty-third this week.|I'm the population. Those three over there are only here for the summer.|Most folks ask about the gold.} #sprecher:pruitt #stimmung:laechelt
    -> END
}
~ pruittGetroffen = true
Something beeps. Next to the covered wagon an old man in a wide-brimmed hat is sweeping a device on a pole over the ground. #sprecher:erzaehler #klang:metalldetektor
Horseshoe nail. The forty-third this week. #sprecher:pruitt #stimmung:laechelt
Visitors! Haven't had any since April. #sprecher:pruitt #stimmung:froh
Pruitt. I'm the population. #sprecher:pruitt #stimmung:froh
Eighteen sixty-three they found gold, four thousand people in two years. An opera house that was never finished. #sprecher:pruitt #stimmung:nachdenklich
Eighteen seventy-three the last one left. A blacksmith. #sprecher:pruitt #stimmung:nachdenklich
He left the door open, because there was nothing left to steal. #sprecher:pruitt #stimmung:nachdenklich
* [“And the cemetery?”]
- He looks at you. Very pale eyes under the hat. #sprecher:erzaehler
Most folks ask about the gold. #sprecher:pruitt #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Das Grab (Szene 98)

=== grab ===
{grabGesehen and gaestebuchGesehen and not steinSchildGesehen: -> stein_schild}
{steinSchildGesehen:
    {umschlagGezeigt:A wooden sign hangs on the stone: “A. Whitlock, New Orleans. {steinZeile == "Spieler.":Player.|{steinZeile == "Guter Zug.":Good move.|He arrived.}}”|A wooden sign hangs on the stone: “A. W., New Orleans. {steinZeile == "Spieler.":Player.|{steinZeile == "Guter Zug.":Good move.|He arrived.}}”} A yellow flower lies on e4. #sprecher:erzaehler
    -> END
}
{grabGesehen:
    The stone without a name. A yellow flower lies on e4. #sprecher:erzaehler
    -> END
}
// Author's urgent finding (15.12.2026, 0.3.220): once the bus has come, the short closing sets
// grabGesehen instead of starting the whole sequence again.
{grabBusGekommen: -> grab_abschluss}
-> grab_erstes

=== grab_erstes ===
// Kapitel 56 (Roman): der Stein ohne Namen mit dem eingeritzten Brett; „Hier bin ich angekommen“
// mit ambrose.angekommen; Junos gelbe Blume auf e4, das einzige Farbige im Bild.
{not pruittGetroffen:
    ~ pruittGetroffen = true
    An old man with a wide-brimmed hat and a metal detector hurries over between the crosses, as fast as his knees allow. #sprecher:erzaehler #klang:metalldetektor #gehe:pruittAussen>51,32>rennt
    Pruitt. I'm the population. #sprecher:pruitt #stimmung:laechelt
- else:
    // Gehdauer (gehdauer.py, 3.12.2026): Wer Pruitt schon kennt, wartete sonst 12 s, bis er gehend
    // die 37 Felder vom Saloon zum Grab geschafft hatte; jetzt eilt er auch hier.
    Mr. Pruitt hurries over between the crosses with his metal detector, as fast as his knees allow. #sprecher:erzaehler #klang:metalldetektor #gehe:pruittAussen>51,32>rennt
}
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 43 (006-023)): Der Stein liegt im Bild im Friedhof am hinteren Zaun, der Zaun läuft weiter.
Right at the back by the fence, with the desert beyond it, lies a low stone without a name. Carved into it: eight by eight squares. #sprecher:erzaehler #bild:stein_brett #gehe:held>50,35;juno>49,36;mutter>51,36
Mr. Pruitt takes off his hat. #sprecher:erzaehler #bild:aus
There's a line about it in the parish register. I know it by heart. #sprecher:pruitt #stimmung:nachdenklich
“A traveler from the South, February 1866. Fever. Carried a chessboard with him and asked that it be sent to his sister.” #sprecher:pruitt #stimmung:nachdenklich
“Name illegible.” #sprecher:pruitt #stimmung:nachdenklich
The blacksmith made the stone. The stranger taught him the game in three days, between two bouts of fever. #sprecher:pruitt #stimmung:nachdenklich
Ambrose stands in front of the stone for a long time. #sprecher:erzaehler #pause:3 #geist:ambrose
This is where I arrived. #sprecher:ambrose #stimmung:friedlich #musik:ambrose.angekommen
Just not where I meant to. #sprecher:ambrose #stimmung:friedlich
He bends down to the stone and lays his hand on it. It doesn't pass through. #sprecher:erzaehler
A blacksmith. His name was Gideon. #sprecher:ambrose #stimmung:lachtOhneSpott
He counted every knight move out loud. One, two, and one. #sprecher:ambrose #stimmung:lachtOhneSpott
I had forgotten him completely. #sprecher:ambrose #stimmung:lachtOhneSpott
Is he here? Is that his? #sprecher:juno #stimmung:ueberrascht
* [Nod]
- Juno picks a small yellow flower, the only one for miles, and lays it on the stone. On e4. #sprecher:erzaehler #bild:blume_e4 #gehe:juno>49,35
Good move. #sprecher:ambrose #stimmung:laechelt
You tell her. She blushes. #sprecher:erzaehler #bild:aus
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 46 (006-023)): Am Ortsausgang steht im Bild ein Haltestellenschild; {rivale} trägt im Bild eine Jacke, keinen Pullover.
// Plausibilität (11.12.2026): {rivale} wusste von Juno, wohin ihr fahrt (Bitte an der Bergstation).
Since Crossroads, Juno has written to {rivale} every evening about where you're going. Last night's message said: Ghost Town. #sprecher:erzaehler
~ grabBusGekommen = true
A long-distance bus pulls up at the bus stop at the end of Main Street, where hardly anything ever stops. #sprecher:erzaehler #klang:bus #schwenk:gt7Haltestelle #fahrzeug:ueberlandbus>ankunft>aus:victorBus>zu:50,24
{rivalin:A girl|A boy} gets off with a backpack and a small old book. {rivale}. #sprecher:erzaehler #gehe:victorBus>50,23 #schwenk:victorBus
// Anwesenheit (28.11.2026): {rivale} geht sichtbar in den Saloon und steht danach dort (ghostTown.victor).
// Nebenbei (29.11.2026): Das Gespräch endet, während er geht (vorher „Weiter“ 8 s gesperrt).
{rivale} raises a hand, a little stiffly, like someone still practicing how to wave, and heads into the saloon. #sprecher:erzaehler #gehe:victorBus>saloonTuer>nebenbei
~ grabGesehen = true
-> END

=== grab_abschluss ===
// Closing of the grave sequence (urgent finding 15.12.2026): dialogue of the waiting figure
// ghostTown.victorBus and target of the stone once the bus has come. Never restarts the sequence.
~ grabBusGekommen = true
{rivale} is waiting at the bus stop, with a backpack and a small old book, and raises a hand, a little stiffly, like someone still practicing how to wave. #sprecher:erzaehler #gehe:victorBus>50,23 #schwenk:victorBus
I'll be in the saloon. #sprecher:victor #stimmung:nachdenklich
{rivale} heads into the saloon. #sprecher:erzaehler #gehe:victorBus>saloonTuer>nebenbei #schwenk:held
~ grabGesehen = true
-> END

// ---------------------------------------------------------------- Die Nacht (Szene 101)

=== nacht ===
{
- not fernpartieGespielt:
    {tageszeit == "nacht":The stars stand close together over Ghost Town.|{tageszeit == "abend":The sky over Ghost Town is growing darker. The stars will be out soon.|The sun stands over Ghost Town. The stars won't come out until tonight.}} #sprecher:erzaehler
    -> END
- ambroseSagtEsGesehen:
    {tageszeit == "nacht" or tageszeit == "abend":There|At night there} are more stars over Ghost Town than houses. #sprecher:erzaehler
    -> END
}
-> nacht_ambrose

=== nacht_ambrose ===
// Kapitel 59 (Roman): Ambrose sagt es. Nachtstück zum dritten und letzten Mal mit Ambroses
// Thema als Gegenstimme; bei „Bleib“ ein gehaltener Ton (S74). Er sitzt zum vierten Mal.
~ ambroseSagtEsGesehen = true
// Anwesenheit (28.11.2026): Der Abend spielt draußen; Juno ist als Begleiterin beim Helden, {rivale}
// und Mr. Pruitt sind im Saloon.
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 9 und 11): Juno steht im Bild neben {held}, nicht auf den Stufen (Begleiter lassen sich per #gehe nicht schicken; Logikfall notiert).
You sleep on the benches in the saloon. The next morning you walk to the cemetery. Juno draws the wooden crosses, one after the other. #sprecher:erzaehler #szenenbild:brueckeGhostFriedhof #uhr:9+1
In the old smithy Mr. Pruitt holds a glowing horseshoe, and you strike it with the hammer. #sprecher:erzaehler #szenenbild:brueckeGhostSchmiede #uhr:12
In the afternoon the heat shimmers over the boardwalk. Juno glues slips of paper into the journal. #sprecher:erzaehler #szenenbild:brueckeGhostGehsteig #uhr:15
It smells of beans from the saloon; Mr. Pruitt is cooking. Next to you, Juno is gluing a whole game into the journal; inside, {rivale} said you're not allowed to do that. #sprecher:erzaehler #licht:nacht #geraeusch:saloon #uhr:nacht #szenenbild:aus
Glitter is for everything you don't want to forget. That's the rule. #sprecher:juno #stimmung:froh
I made it. #sprecher:juno #stimmung:froh
{not arenaGesehen: Tomorrow we go to the lake. And beyond the lake the Capital Arena is waiting, I'm writing that down, too. #sprecher:juno #stimmung:froh}
Outside, moonlight lies on the boards. The town doesn't seem empty to you anymore. #sprecher:erzaehler #geraeusch:ghosttown #musik:nachtstueck #gehe:juno>saloonTuer>nebenbei;mutter>saloonTuer>nebenbei
It seems like something that is finished. #sprecher:erzaehler
Ambrose is waiting at the end of the boardwalk, where the planks stop. #sprecher:erzaehler #geist:ambrose
Sit down. #sprecher:ambrose #stimmung:nachdenklich
You sit down on the edge. The dust is still warm from the day. #sprecher:erzaehler #stelle:held>47,20>sitzt:unten
I have to tell you something. I think you already know. #sprecher:ambrose #stimmung:still
{esIstStillGesagt:
    In the forest I told you it had grown quiet. Since the game in the saloon it's more than that. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Since the mountain station I no longer see the position in the dark. Since the game in the saloon it's more than that. #sprecher:ambrose #stimmung:nachdenklich
}
I'm lighter. The board doesn't hold me so tightly anymore. #sprecher:ambrose #stimmung:nachdenklich
He studies his hand. It's more transparent than usual. #sprecher:erzaehler
I think I could walk a few steps farther from the board than before. I haven't tried. #sprecher:ambrose #stimmung:nachdenklich
* [“Why not?”]
- Because I don't know whether I would come back. And there's one more thing I want to see. #sprecher:ambrose #stimmung:nachdenklich
He comes to stand beside you, his feet in the dust. Three times before, he walked away again. This time he stays. #sprecher:erzaehler #gehe:ambrose>46,20
You've been counting. #sprecher:erzaehler
One more game. Yours. #sprecher:ambrose #stimmung:friedlich
Against Hale's heir. In the great hall, in front of everyone. #sprecher:ambrose #stimmung:friedlich
Then it is good. #sprecher:ambrose #stimmung:friedlich
* [“And then you'll go.”]
- Yes. #sprecher:ambrose #stimmung:nachdenklich #pause
* (bleib) [“Stay.”]
    You say it like someone who is five. He doesn't laugh. #sprecher:erzaehler #musik:aus #pause:4
* [“I know.”]
    Of course you know. Maybe since the rock arch. #sprecher:ambrose #stimmung:laechelt #musik:aus #pause:4
    // Lektorat 20.11.2026: Die Wahl „Ich weiß.“ gilt; vorher sagte {held} hier trotzdem „Bleib“.
    You both look at the empty street. Neither of you says the other word. #sprecher:erzaehler
- I could stay, in your room on the windowsill, in a violin case. #sprecher:ambrose #stimmung:laechelt #musik:nachtstueck
I could comment on your games until you don't want to hear me anymore. #sprecher:ambrose #stimmung:laechelt
A ghost who stays becomes a piece of furniture, {held}. Something people walk around. #sprecher:ambrose #stimmung:nachdenklich
I was a board long enough. #sprecher:ambrose #stimmung:nachdenklich
In Maple Falls an old woman sits on a porch with two chairs. I don't want to be the reason you set out an empty chair. #sprecher:ambrose #stimmung:nachdenklich
* [“Mrs. Calloway is learning chess now. From Owen.”]
- Owen, the boy from across the street, wrote to you: they've put a table between the chairs. #sprecher:erzaehler
Then it's even better than I thought. #sprecher:ambrose #stimmung:lachtOhneSpott
{bleib:I'm glad you said it. In my whole life nobody ever asked me to stay.|You didn't ask me to stay. That is the kindest thing you could have done.} #sprecher:ambrose #stimmung:laechelt
{bleib:I was very good at leaving. It's a strange gift, to be asked at the end.|I was very good at leaving. You make it easy for me.} #sprecher:ambrose #stimmung:friedlich
Above you a star falls, long and bright, all the way down behind the cemetery. #sprecher:erzaehler #teilchen:sternschnuppen #klang:sternschnuppe
I made a wish too. I'm dead, nothing can go wrong for me anymore. #sprecher:ambrose #stimmung:lacht
That in the final at the Capital Arena you make a mistake, a small one, and notice it. #sprecher:ambrose #stimmung:laechelt
And that afterward you play the best move of your life. #sprecher:ambrose #stimmung:laechelt
* [“That's a mean wish.”]
- It's the loveliest one I have. #sprecher:ambrose #stimmung:friedlich #musik:ambrose.held.gespraech #stelle:juno>37,20 #stelle:mutter>36,20
Footsteps come closer from the saloon. Juno and Mom are back. #sprecher:erzaehler #gehe:juno>46,21;mutter>45,21
We saved you some beans. #sprecher:juno #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Ansehen (Runde 6)

=== ortsschild ===
At the edge of town stand two posts. The sign between them is gone. #sprecher:erzaehler
-> END

=== steckbrief ===
On the board outside the sheriff's office hangs a wanted poster, bleached almost white by the sun: “Wanted: Card Sharp. 50 Dollars.” The face can no longer be made out. #sprecher:erzaehler
-> END

=== amboss ===
A rusty anvil in the sand. A horseshoe still lies on it, as if the blacksmith had only just stepped out. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Nach dem Abspann: Ein Name für den Stein

// Abenteuer 2 (docs/spiel/34_Nach_dem_Abspann.md): Mr. Pruitt will ein Schild an den Stein ohne
// Namen nageln, schreibt aber nichts, was er nicht belegen kann. Quest ghostTown.steinName: Auftrag
// bei Mr. Pruitt im Saloon (stein_auftrag), Gästebuch bei Nora im Hotel (herausforderer-9.ink,
// Gedächtnisstellung ghostTown.gaestebuch), Schild am Stein (stein_schild). Ambrose schweigt
// (Leitplanke 1); er ist nur im Stein und im Gästebuch da. Keine Münzen, keine Musik am Stein.
// Ortsabweichung vom Konzept: Den Auftrag gibt Mr. Pruitt im Saloon, wo er nach dem Akt steht
// (Tagesablauf); am Stein steht er erst, wenn er das Schild bringt (orte.json, pruittAussen).
=== stein_pruitt ===
{
- not steinAuftragGesehen: -> stein_auftrag
- gaestebuchGesehen: -> stein_zum_grab
- else: -> stein_wartet
}

=== stein_auftrag ===
~ steinAuftragGesehen = true
~ pruittGetroffen = true
{briefPruittGelesen:
    You got my letter. I licked the stamp myself. #sprecher:pruitt #stimmung:froh
- else:
    Visitors! Twice in one year. That's a record for Ghost Town. #sprecher:pruitt #stimmung:froh
}
I want to give the stone without a name a sign. A grave without a name is like a house without a door. #sprecher:pruitt #stimmung:nachdenklich
But the parish register says “Name illegible.” And I don't write anything I can't prove. #sprecher:pruitt #stimmung:nachdenklich
* {gefundenUmschlag} [Show the empty envelope from Ironwood]
    ~ umschlagGezeigt = true
    You lay the envelope in front of him: “To Mr. A. Whitlock, Esq., New Orleans.” #sprecher:erzaehler
    Mr. Pruitt holds it up to the light for a long time. #sprecher:erzaehler
    New Orleans. A traveler from the South, the parish register says. That fits. #sprecher:pruitt #stimmung:nachdenklich
    But an empty envelope isn't a man in a grave yet. I need one more piece of proof. #sprecher:pruitt #stimmung:nachdenklich
* [“What would you need as proof?”]
    Something written back then. With a name, a place and a date. #sprecher:pruitt #stimmung:nachdenklich
- Nora is clearing out the old hotel, room by room. She hollered that she'd found an old book. #sprecher:pruitt #stimmung:nachdenklich
Go see Nora at the hotel and ask about the book. My knees don't care for stairs. #sprecher:pruitt #stimmung:laechelt
-> END

=== stein_wartet ===
{~Nora's at the hotel. Ask her about the old book.|A name, a place, a date. Then I'll write. Nora at the hotel has the book.} #sprecher:pruitt #stimmung:laechelt
-> END

=== stein_zum_grab ===
The guest book? Then I'll fetch my hammer and a board. We'll meet at the stone, right at the back of the cemetery. #sprecher:pruitt #stimmung:froh
-> END

=== stein_schild ===
~ steinSchildGesehen = true
Mr. Pruitt hurries over between the crosses, as fast as his knees allow, hammer and board under his arm. #sprecher:erzaehler #musik:aus #gehe:pruittAussen>held>rennt
{umschlagGezeigt:On the board, in fresh paint: “A. Whitlock, New Orleans.”|On the board, in fresh paint: “A. W., New Orleans.”} #sprecher:erzaehler
{umschlagGezeigt:
    The guest book says A. W. from New Orleans, with a board. Your envelope says Whitlock. That's enough for me. #sprecher:pruitt #stimmung:nachdenklich
- else:
    The guest book says A. W. from New Orleans, with a board. That's all I know, so that's all I'll write. #sprecher:pruitt #stimmung:nachdenklich
}
Around here, one more line goes under the name. You should say it. #sprecher:pruitt #stimmung:nachdenklich
* [“He arrived.”]
    ~ steinZeile = "Er kam an."
* [“Player.”]
    ~ steinZeile = "Spieler."
* [“Good move.”]
    ~ steinZeile = "Guter Zug."
- Mr. Pruitt slowly writes the line under the name: “{steinZeile == "Spieler.":Player.|{steinZeile == "Guter Zug.":Good move.|He arrived.}}” #sprecher:erzaehler
Three blows of the hammer. Then it is very quiet. Only the wind moves across the cemetery. #sprecher:erzaehler #pause:3
He puts his hat back on. #sprecher:erzaehler
Now I've got a neighbor with a name. #sprecher:pruitt #stimmung:laechelt
-> END

=== stein_pruitt_alltag ===
{~Yesterday two folks from Riverton came by. I showed them the stone.|I've put the detector in the corner. I'd rather give tours now.|I'm the population. And my neighbor has a name now.} #sprecher:pruitt #stimmung:laechelt
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== pruitt_unterwegs ===
{
- tageszeit == "morgen":
    {pruittGetroffen:Pruitt|A man in a leather vest} is standing at the scales in the store, weighing out a handful of horseshoe nails. #sprecher:erzaehler
    Nails by weight, like the old days. From nine I'm over in the saloon. #sprecher:pruitt #stimmung:neutral
- else:
    {pruittGetroffen:Pruitt|A man in a leather vest} is standing in the post office in front of the pigeonholes, looking into an empty one. #sprecher:erzaehler
    No mail. Same as every day. At one I'm back in the saloon. #sprecher:pruitt #stimmung:neutral
}
-> END
