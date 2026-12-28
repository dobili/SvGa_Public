// Route 3 von Riverton nach Ironwood: Karten „Kanalweg“ und „Brücke“ (Akt 2, Szene 40 der
// Story-Bibel, Abschnitt 10.3).
//
// Stationen (W4): Bauer Mr. Dale mit einer Weisheit (Kapitel 5, nur das Kapitel), Rätseltafel an
// der Bushaltestelle ohne Bus (Runde wegRivertonIronwood.tafel, zwei Fesselungen), Funde Zahnrad
// und Nietenkopf „J. H.“ (übergreifend, Akt 3), der Zeitnot-Trick auf der Brücke (Z6).
// Einstiege wie in orte.json: dale, tafel, fund_zahnrad, fund_nietenkopf, zeitnot_trick. Die
// Ankunft erzählt der Übergang nach Ironwood (ironwood-aussen.ankunft_zu_fuss).
//
// Karte des Zeitnot-Tricks: Der Name in karten.json kommt mit Schritt 13; bis dahin gibt der
// Knoten zeitnot_trick: die Karte „Großes Maul“ (Schritt 13, docs/spiel/10, S1). Der Roman beschreibt
// eine Sanduhr; seit dem Spieltest Akt 2 (8.12.2026, Bündel G) beschreibt der Text das Bild der
// Karte „Großes Maul“ (Kind mit Sternenblase), die Sanduhr ist die Karte von Mr. Teague.
// Variablen: wegRivertonIronwoodTafelBestanden setzt die Hülle (Langform, R42).

EXTERNAL beginneAufgaben(runde)
EXTERNAL beginnePartie(begegnung)
EXTERNAL gibFund(kennung)
EXTERNAL gibKarte(kennung)
EXTERNAL schreibeTagebuch(name)

VAR dimeGetroffen = false
VAR wetter = ""
VAR wegRivertonIronwoodTafelBestanden = false
VAR daleGetroffen = false
VAR zahnradGefunden = false
VAR nietenkopfGefunden = false
VAR zeitnotTrickErhalten = false
// Kapitel 24 (Roman): Noors Wandbild wächst mit der Nadel von Ironwood (Hülle setzt nadelIronwood);
// {held} spricht Ambrose erst nach dem Archiv aus, Kapitel 24 liegt danach.
VAR nadelIronwood = 0
VAR nadelDesertSprings = 0
VAR noorGetroffen = false
VAR held = ""
// Runde 6: Ereignis „Brückenbauern“ (Dokument 15, 2.3) und Sammelstränge. gefunden<Fund> setzt die
// Hülle nach gibFund, ausgangWegRivertonIronwoodDime nach der Partie (R42).
VAR gefundenKonservendose = false
VAR gefundenKreide1 = false
VAR gefundenSpurPM1 = false
VAR gefundenSeite07 = false
VAR gefundenFinchLaeuferA = false
VAR ausgangWegRivertonIronwoodDime = ""
VAR siegeWegRivertonIronwoodDime = 0
VAR partienWegRivertonIronwoodDime = 0
// Spieltest Akt 2 (8.12.2026): Dimes Satz nach der Partie kam auch beim Ansprechen ohne neue Partie
// (nach „Nicht jetzt“). Das Ergebnis gilt nur einmal, gleich nach der Partie.
VAR dimeSpielt = false
// Zähler der Sammelstränge (Vereinbarung Runde 6): jeder Fundknoten zählt zu gibFund hoch.
VAR finchFiguren = 0
VAR buchseiten = 0
VAR spurenPM = 0
VAR kreideTreffpunkte = 0
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegRivertonIronwoodTafelVersucht = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"
VAR hierKarte = ""
VAR ablauf = "szene"
// Nach dem Abspann, Abenteuer 6 „Bitte klopfen“ (docs/spiel/34_Nach_dem_Abspann.md): epilogGesehen
// setzt maple-falls-dachboden.ink, die Ausgänge der Fensterpartie und der Partie gegen Eli die Hülle
// (regeln/dialogvariablen.ts), bitteKlopfenBegonnen und bitteKlopfenFertig diese Datei.
VAR epilogGesehen = false
VAR bitteKlopfenBegonnen = false
VAR bitteKlopfenFertig = false
VAR ausgangWegRivertonIronwoodFensterpartie = ""
VAR endeWegRivertonIronwoodFensterpartie = ""
VAR ausgangWegRivertonIronwoodEli = ""
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false
VAR endeWegRivertonIronwoodEli = ""

// ---------------------------------------------------------------- Mr. Dale

=== dale ===
{not amplatz: -> dale_unterwegs}
{daleGetroffen:
    {~A pawn never moves back.|Think first. I tell the cows the same thing.} #sprecher:dale #stimmung:nachdenklich
    -> END
}
~ daleGetroffen = true
A man stands by the vegetable patch, chewing on a blade of grass. #sprecher:erzaehler
A pawn never moves back. #sprecher:dale #stimmung:nachdenklich
So think first. #sprecher:dale #stimmung:nachdenklich
Nobody asked him. He's probably talking about himself too. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Noor Haddad (Kapitel 24)
// Wandbild in Stufen (Roman, „Neu gegenüber“): Umrisse in Akt 2, Farbe nach der Nadel von
// Ironwood. Die Stufen in Akt 3 (fertig mit Signatur, Künstlerin fort) kommen mit Akt 3.
// Noch ohne Figur auf der Karte (Kartenpunkt vor der Fabrikmauer, K2).

=== noor ===
{nadelIronwood > 0:
    -> noor_farbe
}
{noorGetroffen:
    Don't stand around. It's nothing yet. #sprecher:noor #stimmung:nachdenklich
    -> END
}
~ noorGetroffen = true
A young woman stands on a ladder against a long wall. Her bucket says “Noor.” #sprecher:erzaehler #geraeusch:spruehdose
Black outlines are growing on the wall. A rook, half a knight. #sprecher:erzaehler
Don't stand around. It's nothing yet. #sprecher:noor #stimmung:nachdenklich
* [“What's it going to be?”]
- I'll know when it's finished. #sprecher:noor #stimmung:laechelt
She shakes a can. It rattles. #sprecher:erzaehler
My grandpa worked in there. #sprecher:noor #stimmung:nachdenklich
They played on their breaks, on a workbench. I'm painting the bench – maybe. #sprecher:noor #stimmung:nachdenklich
-> END

= noor_farbe
The outlines have been filled with color. Under the rook there's now a workbench, with two men in overalls bending over it. #sprecher:erzaehler
The rook gets ultramarine. Grandpa would have said: too colorful. #sprecher:noor #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Rätseltafel

=== tafel ===
{wegRivertonIronwoodTafelBestanden:
    On the board, in chalk: “Solved. The bus still isn't coming.” #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegRivertonIronwoodTafelVersucht:
    Your marks from the last attempt are still on the board. It isn't fully solved. #sprecher:erzaehler
- else:
    A tin puzzle board stands at an old stop where the bus no longer comes: “What's pinned down can't get away.” #sprecher:erzaehler
}
{ambroseDa():
    Pinned down. A harsh word for a piece that's only being loyal. #sprecher:ambrose #stimmung:laechelt
}
+ [Solve the puzzles]
    ~ beginneAufgaben("wegRivertonIronwood.tafel")
    -> END
+ [Move on]
    -> END

// ---------------------------------------------------------------- Funde

=== fund_zahnrad ===
{zahnradGefunden:
    Behind the fence stands the empty factory. Nobody is inside. #sprecher:erzaehler #schwenk:wr33Fabrikruine
    -> END
}
~ zahnradGefunden = true
A factory of red brick, and nobody inside. Windows without glass. #sprecher:erzaehler #schwenk:wr33Fabrikruine
A tree is growing out of the chimney. #sprecher:erzaehler
By the fence lies a gear wheel as big as a hand. #sprecher:erzaehler #schwenk:held
~ gibFund("zahnrad")
{ambroseDa():
    A wheel that no longer turns any other. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

=== fund_nietenkopf ===
{nietenkopfGefunden:
    The rivets sit in long rows along the railing. On every head: J. H. #sprecher:erzaehler
    -> END
}
-> jh ->
-> END

// Kapitel 24, Ende: Juno findet die Buchstaben, Ambrose erkennt sie und kann es nicht sagen. Als
// Tunnel, weil es nach dem Zeitnot-Trick oder am Geländer zuerst kommen kann.
=== jh ===
~ nietenkopfGefunden = true
Something's stamped here! On these things, the round ones. #sprecher:juno #stimmung:ueberrascht
On a rivet head at the foot of a post there are two letters. Small, neat, stamped into the hot iron. #sprecher:erzaehler #bild:nietenkopf_jh
J. H. #sprecher:erzaehler #klang:hale
On the next one too. And on the one after that. #sprecher:erzaehler
The builder. He signed everything – show-off! #sprecher:juno #stimmung:lacht
~ gibFund("nietenkopf")
// Nach dem Abschied (abschiedGesehen) steht Ambrose nicht mehr am Geländer; {held} kennt den Namen.
{not ambroseDa():
    J. H. #sprecher:erzaehler #bild:aus
    By now you know whose bridge this is. #sprecher:erzaehler
    ->->
}
Ambrose looks at the letters. His face is empty. #sprecher:erzaehler #bild:aus #geist:ambrose
Like a room someone has just walked out of. #sprecher:erzaehler
* [“Ambrose?”]
- A bridge builder. There are many. #sprecher:ambrose #stimmung:still
* [“You said he was a bridge builder. From the north.”]
- There are many bridges. #sprecher:ambrose #stimmung:still
The wind whistles through the triangles. #sprecher:erzaehler #pause
Ambrose stays at the railing a moment longer. One hand stretched out, just above the iron, not touching it. #sprecher:erzaehler #geist:ambrose
->->

// ---------------------------------------------------------------- Der Zeitnot-Trick

=== zeitnot_trick ===
{zeitnotTrickErhalten:
    The wind sings in the girders. Far off, a chimney is smoking. #sprecher:erzaehler
    -> END
}
~ zeitnotTrickErhalten = true
A bridge of rust-red iron spans the canal, very old and very beautiful, in a stern way. Nothing but triangles, each exactly as big as the next. #sprecher:erzaehler #musik:aus #geraeusch:wind_traeger
And thousands of rivets, round heads in straight rows. #sprecher:erzaehler
// Nach dem Abschied (abschiedGesehen) gibt es Ambroses Kaffeehaus-Trick und seine Karte nicht mehr
// (die Karte „Großes Maul“ schenkt auch Buck in Desert Springs); es bleibt der Fund an den Nieten.
{not ambroseDa():
    {nietenkopfGefunden == false:
        -> jh ->
    }
    -> END
}
// Lektorat 27.11.2026: Nach den Nieten kennt Juno den Erbauer schon als „J. H.“.
{nietenkopfGefunden:This J. H. Who builds something like this?|Who builds something like this?} #sprecher:juno #stimmung:ueberrascht
* [“Someone who leaves nothing to chance.”]
- You don't know why you said that. Ambrose is very quiet. #sprecher:erzaehler #pause #geist:ambrose
Then he talks about something else entirely, a little too fast. #sprecher:erzaehler
In the coffeehouse there was a trick. You'd act as if your opponent's candle were already burning down. #sprecher:ambrose #stimmung:laechelt
You'd look at it. You'd sigh. #sprecher:ambrose #stimmung:laechelt
He'd believe it, and he'd hurry. #sprecher:ambrose #stimmung:laechelt
* [“Isn't that cheating?”]
- It's theater. Your opponent sees the same candle you do. #sprecher:ambrose #stimmung:laechelt
// Ambrose kann nichts anfassen (Karten als Sammelbilder, 3.12.2026): Er zeigt auf die Karte.
He points to a card wedged between two girders. On it a child with a speech bubble full of stars, and opposite, someone moving in a hurry. #sprecher:erzaehler #geist:ambrose
~ gibKarte("grossesMaul")
It's not entirely clean. If you play it, your pin shines a little less. #sprecher:ambrose #stimmung:nachdenklich
I'm telling you because I never told anyone back then. #sprecher:ambrose #stimmung:nachdenklich
* [“And what if the other player really is short on time?”]
- Then you don't race him. You take your own time and move calmly. #sprecher:ambrose #stimmung:nachdenklich
I learned that late. Then I was dead. #sprecher:ambrose #stimmung:alt
{nietenkopfGefunden == false:
    -> jh ->
}
-> END

// ---------------------------------------------------------------- Kanalweg: Ansehen (Runde 6)

=== meilenstein ===
A milestone of red sandstone, half sunk in the {wetter == "schnee":snow|grass}: “Mile 0.” From here on, the canal counts. #sprecher:erzaehler #schwenk:wr12Meilenstein
-> END

=== rast_kanal ===
{wetter == "schnee":A bench by the reeds. The reeds stand brown and still; at the bank the water has frozen.|A bench by the reeds. Dragonflies hover above the water as if they had all the time in the world.} #sprecher:erzaehler
-> END

=== fund_konservendose ===
{gefundenKonservendose:
    Only water laps against the wood at the landing now. #sprecher:erzaehler
    -> END
}
A can with a lid is floating at the rest-stop landing. Inside is a dry note. #sprecher:erzaehler
“Whoever finds this: come to Lockport. I've already got 41 bottles.” #sprecher:erzaehler
“Finn” #sprecher:erzaehler
~ gibFund("konservendose")
-> END

// ---------------------------------------------------------------- Brücke: Ansehen (Runde 6)

=== waerterhaus ===
{not epilogGesehen:
    A little house with a boarded-up door. The sign reads “Bridge keeper. Please knock.” Nobody knocks here anymore. #sprecher:erzaehler
    -> END
}
{
- bitteKlopfenFertig: -> waerterhaus_alltag
- not bitteKlopfenBegonnen: -> waerterhaus_zettel
- ausgangWegRivertonIronwoodFensterpartie == "" or ausgangWegRivertonIronwoodFensterpartie == "abgebrochen": -> waerterhaus_fenster
- ausgangWegRivertonIronwoodEli == "" or ausgangWegRivertonIronwoodEli == "abgebrochen": -> waerterhaus_tuer
- else: -> waerterhaus_ende
}

// ---------------------------------------------------------------- Nach dem Abspann: Bitte klopfen

// Abenteuer 6 (docs/spiel/34_Nach_dem_Abspann.md): Nach dem Epilog sind die Bretter vom Wärterhaus
// ab. Eli aus dem Park von Riverton richtet es mit seinem Großvater her, dem Brückenwärter. Der hat
// dreißig Jahre lang mit den Schiffern eine Fernpartie gespielt, ein Zug je Durchfahrt, mit Kreide
// ans Fenster. Seit kaum noch Kähne fahren, steht sie. Quest wegRivertonIronwood.bitteKlopfen:
// klopfen (Start), Fensterpartie als Stellungsduell durch die Scheibe (Abbildung 5.22, hängende
// Bauern, 12 Züge), dann Elis erste Partie mit jemandem gegenüber (Rolle strasse, leicht).
// Abweichung vom Konzept: Schiffer statt Lokführer (unter der Brücke fährt der Kanal, keine Bahn);
// kein Innenraum, alles an Fenster und Tür. Eli steht nicht auf der Karte und spricht fast nicht:
// Er schreibt mit Kreide ans Glas (Erzählzeilen, wie Caleb in Abenteuer 1). Ambrose schweigt.
=== waerterhaus_zettel ===
The boards are off the bridge keeper's house. The door has fresh paint, and the window next to it has been washed. #sprecher:erzaehler
Under the old sign there's a new note: “Please knock. Really.” #sprecher:erzaehler
* [Knock]
    -> waerterhaus_klopfen
* [Walk on]
    Behind the window, the curtain moves a little and falls back. #sprecher:erzaehler
    -> END

=== waerterhaus_klopfen ===
~ bitteKlopfenBegonnen = true
You knock. Inside, a chair scrapes, then it's quiet. #sprecher:erzaehler
A face appears behind the glass: Eli from the park in Riverton, the boy who always sat alone at the glowing table. #sprecher:erzaehler
He doesn't open the door. He picks up a piece of chalk and writes on the inside of the glass, letter by letter, so you can read it: “Hello.” #sprecher:erzaehler #szenenbild:waerterhausFenster
Below it is something older, half rubbed away: a whole position in chalk, square by square. #sprecher:erzaehler #brett:haengendebauern
Eli keeps writing: “Grandpa. Bridge keeper. 30 years. With the skippers.” #sprecher:erzaehler
Bit by bit you understand. Every barge that passed under the bridge brought a move with it. The skipper called it up, the bridge keeper wrote it on the window and his own reply underneath. #sprecher:erzaehler
One move per passage, for thirty years. Now hardly any barges come through, and the game has stopped. #sprecher:erzaehler
Black has two pawns side by side in the center, c5 and d5, with no neighbors: hanging pawns. Strong while they stand. Weak as soon as one of them has to move. #sprecher:erzaehler #brett:haengendebauern
Eli points at you, then at the white pieces. Then he writes: “You're the barge?” #sprecher:erzaehler #szenenbild:aus
-> waerterhaus_fenster_wahl

=== waerterhaus_fenster ===
Eli's face appears behind the glass. The chalk position is still there, the two pawns in the center. #sprecher:erzaehler #brett:haengendebauern
He taps the glass with his chalk: “Barge?” #sprecher:erzaehler
-> waerterhaus_fenster_wahl

=== waerterhaus_fenster_wahl ===
+ [Nod and write your move on the outside of the glass]
    You write your move on the outside of the glass, Eli writes his on the inside below it. Between you there's only the pane. #sprecher:erzaehler
    ~ beginnePartie("wegRivertonIronwood.fensterpartie")
    -> END
+ [“I'll come back.”]
    Eli nods. He doesn't wipe away the “Hello.” #sprecher:erzaehler
    -> END

// Rückmeldung nach der Fensterpartie (begegnungen.json `danach`): Jeder Ausgang führt weiter; Eli
// macht danach die Tür auf und bietet die erste Partie mit jemandem gegenüber an.
=== fenster_danach ===
{ausgangWegRivertonIronwoodFensterpartie == "" or ausgangWegRivertonIronwoodFensterpartie == "abgebrochen": -> waerterhaus_fenster}
{
- ausgangWegRivertonIronwoodFensterpartie == "sieg":
    After twelve moves, White is better. Eli stares at the glass for a while. Then he writes: “No skipper ever managed that.” #sprecher:erzaehler
- ausgangWegRivertonIronwoodFensterpartie == "remis":
    After twelve moves, neither side is better. Eli writes: “Draw. As always.” #sprecher:erzaehler
- else:
    {endeWegRivertonIronwoodFensterpartie != "aufgabe":After twelve moves, Black is better. Eli writes: “Grandpa says the position holds.”|You resign. Eli writes: “Grandpa would have played on.”} He draws a check mark after it. #sprecher:erzaehler
}
-> waerterhaus_tuer

=== waerterhaus_tuer ===
Eli looks at the glass for a long time. Then his face disappears. #sprecher:erzaehler
The door opens, just far enough for a folding board to fit through. Eli lays it on the threshold and sits down on the floor inside. Outside there's room for you on the step. #sprecher:erzaehler
No more glass between you. He doesn't look at you, only at the board. #sprecher:erzaehler
+ [Sit down on the step and play]
    Eli sets up the pieces. His hands are faster than his courage. #sprecher:erzaehler
    ~ beginnePartie("wegRivertonIronwood.eli")
    -> END
+ [“Tomorrow.”]
    Eli nods. He leaves the board on the threshold, as if he doesn't want you to forget it. #sprecher:erzaehler
    -> END

// Rückmeldung nach der Partie gegen Eli (begegnungen.json `danach`, Quest Schritt 3): Jeder Ausgang
// schließt das Abenteuer; Eli sagt sein erstes Wort laut.
=== waerterhaus_ende ===
{ausgangWegRivertonIronwoodEli == "" or ausgangWegRivertonIronwoodEli == "abgebrochen": -> waerterhaus_tuer}
~ bitteKlopfenFertig = true
{
- ausgangWegRivertonIronwoodEli == "sieg":
    Eli's king is down. He stands it back up, very slowly, and looks at you for the first time. #sprecher:erzaehler
- ausgangWegRivertonIronwoodEli == "remis":
    A draw. Eli counts the pieces, as if one might be missing. Then he looks at you for the first time. #sprecher:erzaehler
- else:
    {endeWegRivertonIronwoodEli == "matt" or endeWegRivertonIronwoodEli == "aufgabe":Your king is down. Eli stares at it as if he'd broken something.|Your time is up. Eli stares at the clock as if he'd broken something.} Then he looks at you for the first time. #sprecher:erzaehler
}
“Another one,” he says. Out loud. It's the first thing you've heard him say. #sprecher:erzaehler
He hands you a piece of chalk from the windowsill, worn and short. On the glass he writes: “For the skippers. In case one comes by and I'm not here.” #sprecher:erzaehler
~ gibFund("kreideFenster")
On the note on the door, he crosses out “Really.” #sprecher:erzaehler
~ schreibeTagebuch("bitteKlopfen")
-> END

=== waerterhaus_alltag ===
{~On the window of the bridge keeper's house there's a new position in chalk. Below it, in Eli's handwriting: “Barge?”|The note on the door now just says “Please knock.” “Really” is crossed out.|A folding board leans next to the door. On the glass are two columns of moves, one in a stranger's handwriting: a skipper has come through.} #sprecher:erzaehler
-> END

=== aussicht_tal ===
Below you the canal drifts past, wide and slow. #sprecher:erzaehler
To the south, beyond the haze, lies Ironwood. Now and then a deep roar comes from there. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ereignis „Die Brückenbauern“

=== kreide1 ===
// Schon gelöst: über kreidespringer_geloest, damit die Quest „Brückenbauern“ ihren ersten Schritt
// auch bekommt, wenn das Rätsel vor ihrem Beginn gelöst wurde (Chaos-Prüfung, 14.11.2026).
{gefundenKreide1:
    -> kreidespringer_geloest
}
On the quay, opposite the bridge, a knight is drawn in chalk on the pavement. Beneath it, smaller: #sprecher:erzaehler
“White: King g1, Rook d1. Black: King g8, pawns f7, g7 and h7.” #sprecher:erzaehler
“White to move. One move, and it's over.” #sprecher:erzaehler
“The move is the password.” #sprecher:erzaehler
-> raten

= raten
* [Rd8]
    -> kreidespringer_geloest
* [Rd7]
    The rook looks nice on the seventh rank. But it doesn't even give check. #sprecher:erzaehler
    -> raten
* [Kf2]
    The king goes for a stroll. That's no mate. #sprecher:erzaehler
    -> raten
* [Think first]
    -> END

=== kreidespringer_geloest ===
{gefundenKreide1:
    The chalk knight opposite the bridge. You already know the password: Rd8. #sprecher:erzaehler
    -> END
}
Rd8. The king is stuck behind his own pawns: back-rank mate. #sprecher:erzaehler
The password is “Rd8.” #sprecher:erzaehler
At the very bottom a small arrow, and next to it: “Rest stop.” #sprecher:erzaehler
~ gibFund("kreide1")
~ kreideTreffpunkte = kreideTreffpunkte + 1
-> END

=== brueckenbauern ===
{not amplatz: -> brueckenbauern_unterwegs}
{tageszeit == "abend" or tageszeit == "nacht": -> brueckenbauern_feierabend}
{gefundenKreide1 == false:
    // Spieltest P6 Akt 2 (8.12.2026): Nach der Nadel in Ironwood sind die Klapptische weggeräumt
    // (Fassung ohne-tische, orte.json); Dime spielt dann im Stehen.
    {nadelIronwood >= 1 and nadelDesertSprings < 1:On the quay by the bridge stands a man in a flat cap. He has packed the folding tables away for the winter, but not the talking.|On the quay by the bridge stand three folding tables. A man in a flat cap is talking without pausing for breath.} #sprecher:erzaehler
    Ten cents a game, three minutes, two seconds added, and I pick the opening. But first the password. #sprecher:dime #stimmung:laechelt
    // Plausibility act 2 (11.12.2026): the chalk knight (kreide1) is on the pavement opposite, not on the pillar.
    The password's over there on the pavement, if you look properly. Most people don't look properly. #sprecher:dime #stimmung:laechelt
    -> END
}
{dimeSpielt and ausgangWegRivertonIronwoodDime != "":
    -> nach_der_partie
}
// Lektorat 19.11.2026: Nach „Nicht jetzt“ stellt er sich nicht noch einmal vor.
{dimeGetroffen:
    There you are again. {nadelIronwood >= 1 and nadelDesertSprings < 1:I've got the clock in my pocket.|The clock's still set.} #sprecher:dime #stimmung:laechelt
    -> spielen
}
~ dimeGetroffen = true
“Rd8”? Correct. #sprecher:dime #stimmung:lacht
{nadelIronwood >= 1 and nadelDesertSprings < 1:Come here.|Sit down.} #sprecher:dime #stimmung:lacht
I'm Dime, like the coin, and I never lose. #sprecher:dime #stimmung:lacht
Almost never. All right, sometimes. I like to exaggerate. #sprecher:dime #stimmung:lacht
{gefundenSpurPM1:
    Above the canal the drone whirs and turns toward you. #sprecher:erzaehler
- else:
    Something is whirring above the canal. A small drone hovers in the air and turns toward you. #sprecher:erzaehler
}
That thing? Two weeks now. #sprecher:dime #stimmung:nachdenklich
Films every game. Nobody asks what for. #sprecher:dime #stimmung:nachdenklich
-> spielen

= spielen
+ [Play]
    Dime sets the clock. Before you've made your first move, he's already said three sentences. #sprecher:erzaehler
    ~ dimeSpielt = true
    ~ beginnePartie("wegRivertonIronwood.dime")
    -> END
+ [Not now]
    I'm here. So's the bridge. #sprecher:dime #stimmung:laechelt
    -> END

= nach_der_partie
~ dimeSpielt = false
// Münzen (regeln/muenzen.ts): der erste Sieg am Tag zehn, jeder weitere am selben Tag zwei; die
// Quest zahlt nach der ersten Partie einmal zwanzig dazu (quests.json brueckenbauern). Dime nennt
// keine Zahl, die nicht stimmt (Spieltest Akt 2: „sagen wir zwanzig“ bei +30).
{
- ausgangWegRivertonIronwoodDime == "sieg" and siegeWegRivertonIronwoodDime >= 3:
    You again. “I never lose,” did I say? Scratch that. With you I lose all the time. #sprecher:dime #stimmung:lacht
- ausgangWegRivertonIronwoodDime == "sieg" and siegeWegRivertonIronwoodDime == 2:
    Again? Good thing a rematch is free. Otherwise I'd soon be broke. #sprecher:dime #stimmung:lacht
- ausgangWegRivertonIronwoodDime == "sieg" and partienWegRivertonIronwoodDime == 1:
    Ten cents for the win, twenty for playing. Thirty! And everyone says I exaggerate. #sprecher:dime #stimmung:lacht
- ausgangWegRivertonIronwoodDime == "sieg":
    Ten cents for you. I'd say twenty, but I always exaggerate, that's my style. #sprecher:dime #stimmung:lacht
- ausgangWegRivertonIronwoodDime == "remis":
    Five cents each. I'll put it on your tab. #sprecher:dime #stimmung:laechelt
- partienWegRivertonIronwoodDime >= siegeWegRivertonIronwoodDime + 2:
    My coin again. But you're getting closer, I can hear it on the board. #sprecher:dime #stimmung:laechelt
- else:
    But you played, and that's what counts here. Whoever plays knows where the next knight is. #sprecher:dime #stimmung:laechelt
}
Another one? #sprecher:dime #stimmung:laechelt
-> spielen

=== spur_pm1 ===
{gefundenSpurPM1:
    The drone is hovering over the water again. It's patient. #sprecher:erzaehler
    -> END
}
A drone hovers above the canal. A logo glows on its underside: Perfect Move. #sprecher:erzaehler
It turns slowly toward Dime, as if it were watching. #sprecher:erzaehler
{ambroseDa():
    Whoever builds such a thing sits in a big city. Where the big tournaments are. #sprecher:ambrose #stimmung:nachdenklich
}
~ gibFund("spurPM1")
~ spurenPM = spurenPM + 1
-> END

=== seite07 ===
{gefundenSeite07:
    Only gravel lies on the bank now. #sprecher:erzaehler
    -> END
}
Wedged between the stones on the canal bank is a sheet of paper, dry and clean. #sprecher:erzaehler
A loose page with a single chess diagram. #sprecher:erzaehler
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Underneath, in pencil: “One knight, two targets.” #sprecher:erzaehler #brett:fund.seite07
~ gibFund("seite07")
~ buchseiten = buchseiten + 1
-> END

=== finch_laeufer_a ===
{gefundenFinchLaeuferA:
    Only the little tin finch hangs at the foot of the bridge now. #sprecher:erzaehler
    -> END
}
A little tin finch hangs at the foot of the bridge. Beneath it, in the gap between two stones, is a white boxwood bishop. #sprecher:erzaehler
~ gibFund("finchLaeuferA")
~ finchFiguren = finchFiguren + 1
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt dale zu manchen Stunden
// woanders hin (Bank unter einer Pappel am Kanal, nachts unter der Laterne an der Haltestelle);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== dale_unterwegs ===
{hierKarte == "wegRivertonIronwood.scheune": Mr. Dale stands in the barn by the hay, chewing a blade of grass.|{ablauf == "nacht": Mr. Dale sits under the streetlamp at the bus stop, chewing a blade of grass, as if waiting for a bus that no longer comes.|Mr. Dale sits on a bench by a birch at the canal, chewing a blade of grass.}} #sprecher:erzaehler
{wetter == "schnee":The patch is sleeping under the snow. In spring it grows again, even when I'm not looking.|The patch grows even when I'm not looking. So they say.} #sprecher:dale #stimmung:nachdenklich
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt dime zu manchen Stunden
// woanders hin (Bank an der Haltestelle am Kanal);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== brueckenbauern_unterwegs ===
Dime sits on the bench at the canal bus stop, flat cap pulled low, talking to a pigeon. #sprecher:erzaehler
{nadelIronwood >= 1 and nadelDesertSprings < 1:The tables are packed away. I'm not; I'm still talking.|The tables by the bridge are closed for the day. I'm not; I'm still talking.} #sprecher:dime #stimmung:lacht
-> END

=== brueckenbauern_feierabend ===
// Strenge Nachprüfung Akt 2 (8.12.2026): Der Auslöser unter der Brücke läuft auch, wenn Dime nach
// seinem Tagesablauf am Kanalweg sitzt (ab 18 Uhr). Dann ist er hier nicht.
Nobody is on the quay. In the evening Dime sits by the canal path, talking to the pigeons. #sprecher:erzaehler
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
