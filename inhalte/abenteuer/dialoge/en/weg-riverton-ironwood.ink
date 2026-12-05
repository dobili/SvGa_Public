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
// eine Sanduhr; Name und Bild der Karte sind noch nicht angeglichen (Gutachten L1, Rand).
// Variablen: wegRivertonIronwoodTafelBestanden setzt die Hülle (Langform, R42).

EXTERNAL beginneAufgaben(runde)
EXTERNAL beginnePartie(begegnung)
EXTERNAL gibFund(kennung)
EXTERNAL gibKarte(kennung)

VAR dimeGetroffen = false
VAR wegRivertonIronwoodTafelBestanden = false
VAR daleGetroffen = false
VAR zahnradGefunden = false
VAR nietenkopfGefunden = false
VAR zeitnotTrickErhalten = false
// Kapitel 24 (Roman): Noors Wandbild wächst mit der Nadel von Ironwood (Hülle setzt nadelIronwood);
// {held} spricht Ambrose erst nach dem Archiv aus, Kapitel 24 liegt danach.
VAR nadelIronwood = 0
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
VAR ablauf = "szene"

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
A young woman stands on a ladder against a long wall. Her bucket says “Noor”. #sprecher:erzaehler #geraeusch:spruehdose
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
    Under the timetable, in chalk: “Solved. The bus still isn't coming.” #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegRivertonIronwoodTafelVersucht: Your marks from the last attempt are still on the board. It isn't fully solved. #sprecher:erzaehler}
At a bus stop with no bus hangs a tin puzzle board: “What's pinned down can't get away.” #sprecher:erzaehler
{not abschiedGesehen:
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
    Crows sit on the fence of the empty factory. They watch you go as if they were in charge here. #sprecher:erzaehler
    -> END
}
~ zahnradGefunden = true
A factory of red brick, and nobody inside. Windows without glass. #sprecher:erzaehler
A tree is growing out of the chimney. #sprecher:erzaehler
By the fence lies a gear wheel as big as a hand. #sprecher:erzaehler
~ gibFund("zahnrad")
{not abschiedGesehen:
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
{abschiedGesehen:
    J. H. #sprecher:erzaehler #bild:aus
    By now you know whose bridge this is. #sprecher:erzaehler
    ->->
}
Ambrose looks at the letters. His face is empty. #sprecher:erzaehler #bild:aus
Like a room someone has just walked out of. #sprecher:erzaehler
* [“Ambrose?”]
- A bridge builder. There are many. #sprecher:ambrose #stimmung:still
* [“You said he was a bridge builder. From the north.”]
- There are many bridges. #sprecher:ambrose #stimmung:still
The wind whistles through the triangles. #sprecher:erzaehler #pause
Ambrose stays at the railing a moment longer. One hand stretched out, just above the iron, not touching it. #sprecher:erzaehler
->->

// ---------------------------------------------------------------- Der Zeitnot-Trick

=== zeitnot_trick ===
{zeitnotTrickErhalten:
    The wind sings in the girders. At the end of the valley a chimney is smoking. #sprecher:erzaehler
    -> END
}
~ zeitnotTrickErhalten = true
A bridge of black iron spans the valley, very old and very beautiful, in a stern way. Nothing but triangles, each exactly as big as the next. #sprecher:erzaehler #musik:aus #geraeusch:wind_traeger
And thousands of rivets, round heads in straight rows. #sprecher:erzaehler
// Nach dem Abschied (abschiedGesehen) gibt es Ambroses Kaffeehaus-Trick und seine Karte nicht mehr
// (die Karte „Großes Maul“ schenkt auch Buck in Desert Springs); es bleibt der Fund an den Nieten.
{abschiedGesehen:
    {nietenkopfGefunden == false:
        -> jh ->
    }
    -> END
}
// Lektorat 27.11.2026: Nach den Nieten kennt Juno den Erbauer schon als „J. H.“.
{nietenkopfGefunden:This J. H. Who builds something like this?|Who builds something like this?} #sprecher:juno #stimmung:ueberrascht
* [“Someone who leaves nothing to chance.”]
- You don't know why you said that. Ambrose is very quiet. #sprecher:erzaehler #pause
Then he talks about something else entirely, a little too fast. #sprecher:erzaehler
In the coffeehouse there was a trick. You'd act as if your opponent's candle were already burning down. #sprecher:ambrose #stimmung:laechelt
You'd look at it. You'd sigh. #sprecher:ambrose #stimmung:laechelt
He'd believe it, and he'd hurry. #sprecher:ambrose #stimmung:laechelt
* [“Isn't that cheating?”]
- It's theater. Your opponent sees the same candle you do. #sprecher:ambrose #stimmung:laechelt
// Ambrose kann nichts anfassen (Karten als Sammelbilder, 3.12.2026): Er zeigt auf die Karte.
He points to a card wedged between two girders. An hourglass on it, almost empty. #sprecher:erzaehler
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
A milestone of red sandstone, half sunk in the grass: “Mile 0”. From here on, the canal counts. #sprecher:erzaehler
-> END

=== rast_kanal ===
A bench by the reeds. Dragonflies hover above the water as if they had all the time in the world. #sprecher:erzaehler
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
A little house with a boarded-up door. The sign reads “Bridge keeper. Please knock.” Nobody knocks here anymore. #sprecher:erzaehler
-> END

=== aussicht_tal ===
Far below, the canal lies like a pencil line. At the end of the valley, chimneys stand in the haze. #sprecher:erzaehler
Smoke rises from one of them. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ereignis „Die Brückenbauern“

=== kreide1 ===
// Schon gelöst: über kreidespringer_geloest, damit die Quest „Brückenbauern“ ihren ersten Schritt
// auch bekommt, wenn das Rätsel vor ihrem Beginn gelöst wurde (Chaos-Prüfung, 14.11.2026).
{gefundenKreide1:
    -> kreidespringer_geloest
}
A knight is drawn in chalk at the foot of the bridge. Beneath it, smaller: #sprecher:erzaehler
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
    The chalk knight at the foot of the bridge. You already know the password: Rd8. #sprecher:erzaehler
    -> END
}
Rd8. The king is stuck behind his own pawns: back-rank mate. #sprecher:erzaehler
The password is “Rd8”. #sprecher:erzaehler
~ gibFund("kreide1")
~ kreideTreffpunkte = kreideTreffpunkte + 1
-> END

=== brueckenbauern ===
{not amplatz: -> brueckenbauern_unterwegs}
{gefundenKreide1 == false:
    Under the bridge stand three folding tables. A man in a flat cap is talking without pausing for breath. #sprecher:erzaehler
    Ten cents a game, three minutes, two seconds added, and I pick the opening. But first the password. #sprecher:dime #stimmung:laechelt
    The password's on the pillar, if you look properly. Most people don't look properly. #sprecher:dime #stimmung:laechelt
    -> END
}
{ausgangWegRivertonIronwoodDime != "":
    -> nach_der_partie
}
// Lektorat 19.11.2026: Nach „Nicht jetzt“ stellt er sich nicht noch einmal vor.
{dimeGetroffen:
    There you are again. The clock's still set. #sprecher:dime #stimmung:laechelt
    -> spielen
}
~ dimeGetroffen = true
“Rd8”? Correct. #sprecher:dime #stimmung:lacht
Sit down. I'm Dime, like the coin, and I never lose. #sprecher:dime #stimmung:lacht
Almost never. #sprecher:dime #stimmung:lacht
{gefundenSpurPM1:
    Above the canal the drone whirs and turns toward the table. #sprecher:erzaehler
- else:
    Something is whirring above the canal. A small drone hovers in the air and turns toward the table. #sprecher:erzaehler
}
That thing? Two weeks now. #sprecher:dime #stimmung:nachdenklich
Films every game. Nobody asks what for. #sprecher:dime #stimmung:nachdenklich
-> spielen

= spielen
+ [Play]
    Dime sets the clock. Before you've made your first move, he's already said three sentences. #sprecher:erzaehler
    ~ beginnePartie("wegRivertonIronwood.dime")
    -> END
+ [Not now]
    I'm here. So's the bridge. #sprecher:dime #stimmung:laechelt
    -> END

= nach_der_partie
{ausgangWegRivertonIronwoodDime:
- "sieg":
    Ten cents? Nah, let's call it twenty. #sprecher:dime #stimmung:lacht
    I always exaggerate, that's my style. #sprecher:dime #stimmung:lacht
- "remis":
    Five cents each. I'll put it on your tab. #sprecher:dime #stimmung:laechelt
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
It turns slowly toward the folding tables, as if it were watching. #sprecher:erzaehler
~ gibFund("spurPM1")
~ spurenPM = spurenPM + 1
-> END

=== seite07 ===
{gefundenSeite07:
    Only gravel lies on the bank now. #sprecher:erzaehler
    -> END
}
Wedged between the stones on the canal bank is a sheet of paper, dry and clean. #sprecher:erzaehler
A loose page full of chess diagrams. #sprecher:erzaehler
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
{ablauf == "nacht": Mr. Dale sits under the streetlamp at the bus stop, chewing a blade of grass, as if waiting for a bus that no longer comes.|Mr. Dale sits on a bench under a poplar by the canal, chewing a blade of grass.} #sprecher:erzaehler
The patch grows even when I'm not looking. So they say. #sprecher:dale #stimmung:nachdenklich
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt dime zu manchen Stunden
// woanders hin (Bank an der Haltestelle am Kanal);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== brueckenbauern_unterwegs ===
Dime sits on the bench at the canal bus stop, flat cap in hand, talking to a pigeon. #sprecher:erzaehler
The tables under the bridge are closed for the day. I'm not; I'm still talking. #sprecher:dime #stimmung:lacht
-> END
