// Ort: Crossroads außen (Akt 4): Kreuzung von vier Straßen mit Tankstelle, Parkplatz, Werksbus
// aus Ironwood, Rosies Food-Truck und Wegweiser in alle Städte (Story-Bibel 27.3, Weltbeschreibung
// 5.11).
//
// Szene 93 „Crossroads“ (erster Teil): Wiedersehen mit Figuren aus früheren Städten: Slick auf dem
// Weg zur Meisterschaft, Mira mit Tomás, Big Joe als Fahrer des Werksbusses, Rosie mit dem
// Food-Truck (Laden siliconBay.foodtruck). Die Raststätte mit Darlene, Nova und dem
// Varianten-Tisch erzählt crossroads-raststaette.ink.
// Einstiege wie in orte.json: ankunft_zu_fuss, slick, mira, big_joe, rosie, weg_summit, wegweiser,
// weg_pinewood.
//
// Variablen: alle setzt diese Datei; novaBitteGehoert setzt crossroads-raststaette.ink.

EXTERNAL oeffneLaden(kennung)
EXTERNAL reise(karte, ausloeser)

// Nur gelesen: wer gerade mit {held} geht (orte.json `begleiter`).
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
VAR held = "Du"
VAR ankunftCrossroadsGesehen = false
VAR novaBitteGehoert = false
VAR slickCrossroadsGetroffen = false
VAR miraCrossroadsGetroffen = false
VAR atmeGesagt = false
VAR bigJoeCrossroadsGetroffen = false
VAR rosieCrossroadsGetroffen = false
VAR gatterschluessel = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Kapitel 53 (Roman): Delgado und der Bildschirm; noch ohne Figur in Crossroads.
VAR coachCrossroadsGetroffen = false
// Mama und Juno sind mit {held} unterwegs (Fernbus ab Crossroads, Entscheidung des Autors 22.12.2026):
// Sie gehen dann auch in den alten Orten mit (orte.json `begleiter`); in Maple Falls endet es.
VAR reisenZuDritt = false
// Mama ist mit nach Hause gefahren und kommt mit dem Fernbus nach (desert-springs-aussen.ankunft_zu_fuss).
VAR mamaHeimgefahren = false
VAR junoInDelacroixGewesen = false

// ---------------------------------------------------------------- Ankunft (Szene 93)

=== ankunft_zu_fuss ===
{ankunftCrossroadsGesehen:
    The prairie ends at a crossroads. Four roads, a rest stop, a signpost. #sprecher:erzaehler #schwenk:cr7WegweiserStaedte
    -> END
}
-> ankunft_crossroads

=== ankunft_crossroads ===
// Kapitel 53 (Roman): vier Straßen, die sich in der Mitte von nichts treffen. Musik: die
// Ortsthemen nacheinander über einem fröhlichen Rhythmus (crossroads), Stimmengewirr.
~ ankunftCrossroadsGesehen = true
Four roads come from four directions and meet in the middle of nowhere. #sprecher:erzaehler #musik:crossroads #geraeusch:crossroads_stimmen #licht:abend #uhr:abend #schwenk:cr7WegweiserStaedte
On the corner, a rest stop: a silver diner car, long and low. “Darlene's. All Roads. All Games.” #sprecher:erzaehler #bild:schild_darlene_speisewagen #schwenk:wds6Speisewagen
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 24): im Bild der Werksbus, aber kein voller Parkplatz.
In the parking lot stands a gray company bus with rust spots: “Ironwood Steelworks. Shift B.” #sprecher:erzaehler #bild:aus #schwenk:cr12WerksbusRost
All roads lead to the Capital Arena. And they all stop here for a break. #sprecher:mutter #stimmung:laechelt #schwenk:held
// Nachtauftrag 19.11.2026 (Spieler-Durchlauf): Kein Dialog nannte das Camp; Darlene schickt später
// über die Minenstraße direkt nach Ghost Town. Juno nennt Pinewood Camp und den Weg dorthin.
Mae wrote: she and Dex are at Pinewood Camp, up the long-distance trail into the woods. We have to stop by! #sprecher:juno #stimmung:froh
-> END

// ---------------------------------------------------------------- Slick

=== slick ===
{slickCrossroadsGetroffen:
    {~Walls are for people who are scared of weather.|My trophies are crooked. But they're trophies.|Tamsin only lost once. That's the point.} #sprecher:slick #stimmung:lacht
    -> END
}
// Kapitel 53 (Roman): Slick redet langsamer und lässt Platz zwischen den Sätzen.
~ slickCrossroadsGetroffen = true
In front of the diner, someone is sitting on the asphalt, talking at a girl. Thinner now, more tanned. #sprecher:erzaehler
… and I say, walls are for people who are scared of weather … #sprecher:slick #stimmung:lacht
He sees you and waves with both arms without getting up. #sprecher:erzaehler
Maple Falls! #sprecher:slick #stimmung:froh
Have you got the knight? #sprecher:tamsin #stimmung:neutral
* [Bring out the stone knight]
- Slick turns it over in his fingers. The mane is chipped in one spot. #sprecher:erzaehler
You sent me a photo. Of a trophy made from a can. #sprecher:slick #stimmung:laechelt
In a garage in the desert. #sprecher:slick #stimmung:laechelt
I hung it on the bridge. Under the arch, where the stone is. #sprecher:slick #stimmung:laechelt
I started again in March. With the cans. #sprecher:slick #stimmung:laechelt
Mine are crooked. Tamsin got one – Best Loser. #sprecher:slick #stimmung:laechelt
I only lost once! #sprecher:tamsin #stimmung:bitter
That's the point. I'll take the knight back with me, if that's okay. #sprecher:slick #stimmung:lacht
It belongs on the stone. #sprecher:slick #stimmung:lacht
You nod. The knight belongs on the stone. #sprecher:erzaehler
-> END

// Anwesenheit (28.11.2026): Tamsin steht bei Slick am Speisewagen (crossroads.tamsin), bis ihr euch
// begrüßt habt; danach geht sie voraus ins Camp.
=== tamsin ===
{slickCrossroadsGetroffen:I only lost once!|Slick, look who's here!} #sprecher:tamsin #stimmung:froh
-> END

// ---------------------------------------------------------------- Mira und Tomás

=== mira ===
{miraCrossroadsGetroffen:
    {~Again. Now.|{atmeGesagt:Breathing is boring. But it helps.|In the canyon it's quiet. Here everybody talks.}|The pastor's wife is playing me on two boards. At the same time.} #sprecher:mira #stimmung:neutral
    -> END
}
~ miraCrossroadsGetroffen = true
Mira sits cross-legged next to the curb, three boards beside her, playing against herself. A different opening on every board. #sprecher:erzaehler #musik:mira
You. Again. #sprecher:mira #stimmung:ernst
Now. #sprecher:mira #stimmung:ernst
* [“After we eat.”]
- {atmeGesagt:I practiced. Breathing. It's boring. But it helps.|I practiced. Every day in the canyon. I got faster.} #sprecher:mira #stimmung:laechelt
She moves on all three boards in a row without looking. #sprecher:erzaehler #musik:crossroads
-> END

// ---------------------------------------------------------------- Big Joe

=== big_joe ===
{bigJoeCrossroadsGetroffen:
    {~Borrowed is a big word, pal.|Twelve guys, one space heater. A club doesn't need more.|The trophy's on the workbench now. Laurie said it should stand where people can see it.} #sprecher:bigJoe #stimmung:lacht
    -> END
}
// Kapitel 53 (Roman): Big Joe hebt {held} hoch; der Club spielt jetzt in seiner Garage.
~ bigJoeCrossroadsGetroffen = true
// Prüfrunde 24.12.2026: Nach dem Finale ist die Fahrt zur Meisterschaft vorbei.
{abschiedGesehen: -> big_joe_danach}
Pal! #sprecher:bigJoe #stimmung:froh
It takes Big Joe a while to get off the bus. Then he lifts you up. #sprecher:erzaehler
Just like that, backpack and all. #sprecher:erzaehler
Eight! I heard! #sprecher:bigJoe #stimmung:lacht
Ward! She took me apart in sixty moves back in nineteen eighty-eight. #sprecher:bigJoe #stimmung:lacht
We're going to the championship. The whole shift. #sprecher:bigJoe #stimmung:lacht
I borrowed the bus. Borrowed is a big word. #sprecher:bigJoe #stimmung:lacht
* [“Where do you play now?”]
- For a moment his face turns serious. #sprecher:erzaehler
In my garage. Twelve guys, one space heater. #sprecher:bigJoe #stimmung:nachdenklich
The tables in the cafeteria light up, I heard. Nobody goes. #sprecher:bigJoe #stimmung:nachdenklich
The steel board's on the workbench. And next to it, the trophy from two thousand one. #sprecher:bigJoe #stimmung:laechelt
Your mother said it should stand where people can see it. #sprecher:bigJoe #stimmung:laechelt
On the bus, Hank and Priya are still asleep, heads against the window. Hank snores, which for him is a speech. #sprecher:erzaehler
-> END

=== big_joe_danach ===
Pal! #sprecher:bigJoe #stimmung:froh
He lifts you up. Just like that, backpack and all. #sprecher:erzaehler
The whole shift was in the stands. Hank clapped. Twice! #sprecher:bigJoe #stimmung:lacht
We play in my garage now. Twelve guys, one space heater. #sprecher:bigJoe #stimmung:laechelt
The steel board's on the workbench, and next to it the trophy from two thousand one. #sprecher:bigJoe #stimmung:laechelt
Your mother said it should stand where people can see it. #sprecher:bigJoe #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Rosie

=== rosie ===
{not rosieCrossroadsGetroffen:
    ~ rosieCrossroadsGetroffen = true
    In the parking lot, a dented red-and-white food truck is steaming. Rosie waves a spatula. #sprecher:erzaehler
    From the cab you can hear Dash and Buck arguing. Neither listens to the other, and both sound happy. #sprecher:erzaehler
    Where there are chess players, there's hunger. I learned that in Silicon Bay. #sprecher:rosie #stimmung:froh
- else:
    {~Today's special: everything. As always.|The sauce is new. Sharp as a double attack.} #sprecher:rosie #stimmung:lacht
}
~ oeffneLaden("siliconBay.foodtruck")
-> END

// ---------------------------------------------------------------- Coach Delgado (Kapitel 53)
// Figur crossroads.coach auf dem Parkplatz (Gutachten M3.1).

=== coach ===
{coachCrossroadsGetroffen:
    {~Line up! Last one to the buffet plays Mira!|Mr. Pratt is selling the cake. He's frighteningly good at it.} #sprecher:coachDelgado #stimmung:lacht
    -> END
}
~ coachCrossroadsGetroffen = true
Someone whistles in the parking lot. Two fingers. #sprecher:erzaehler #klang:pfiff
You know that whistle. #sprecher:erzaehler
Coach Delgado is counting heads in front of a school bus. Sam, two younger kids, all behind the windows already. #sprecher:erzaehler
And a seventeen-year-old in the last row, pretending she's not with them. #sprecher:erzaehler
Carla's playing board three. She said just this once. #sprecher:juno #stimmung:froh
She said it three times. #sprecher:juno #stimmung:froh
Board four! You're on a poster! #sprecher:coachDelgado #stimmung:lacht
With ketchup! #sprecher:coachDelgado #stimmung:lacht
* [“What about the screen in the club room?”]
- She doesn't get embarrassed. She looks straight at you. #sprecher:erzaehler
I signed. In September, the week after {rivalin:the girl|the boy} with the tablet came to see us. #sprecher:coachDelgado #stimmung:nachdenklich
We had no money for the league. They paid for the buses, the boards and the entry fees for seven kids. #sprecher:coachDelgado #stimmung:nachdenklich
In the spring they wanted the room in return. Tuesdays and Thursdays, for their program, without me. #sprecher:coachDelgado #stimmung:bitter
So I quit. The contract, not the school. #sprecher:coachDelgado #stimmung:laechelt
The screen is in the hallway now, showing the substitute schedule. The best thing it's ever shown. #sprecher:coachDelgado #stimmung:lachtOhneSpott
We're baking cakes for the bus. Mr. Pratt sells them. #sprecher:coachDelgado #stimmung:lacht
He's frighteningly good at it. #sprecher:coachDelgado #stimmung:lacht
-> END

// ---------------------------------------------------------------- Wegweiser und Wege

=== wegweiser ===
A signpost with signs in every direction: Maple Falls, Cedar Creek, Riverton, Ironwood, Silicon Bay, Port Delacroix, Desert Springs, Summit City. #sprecher:erzaehler
At the very top, freshly screwed on: “Capital Arena – State Championship.” #sprecher:erzaehler
{novaBitteGehoert:
    {not abschiedGesehen:
        Eight towns. And in each one I learned something, or unlearned it. #sprecher:ambrose #stimmung:friedlich
    }
}
-> END

=== weg_summit ===
The road leads back across the prairie, toward the geysers and the mountains. #sprecher:erzaehler
-> END

=== weg_pinewood ===
A hiking trail leads west into the woods. A sign: “Long-Distance Trail – Pinewood Camp.” #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Viehgatter (Sperre S13, Q4)
// Runde 6 (13_Wegenetz, Abschnitt 5): Das Gatter vor der Alten Minenstraße öffnet Darlenes
// Schlüssel (gatterschluessel, crossroads-raststaette.darlene_lieferung). Q4-FEHLT: Die Karte der
// Minenstraße ist noch nicht gebaut; bis dahin reist {held} nach Ghost Town außen.

=== viehgatter ===
{gatterschluessel: -> viehgatter_offen}
A cattle gate blocks the Old Mine Road. Behind it, cattle stand in the middle of the asphalt. #sprecher:erzaehler
A sign hangs on the gate: “Private road. Key at Darlene's.” #sprecher:erzaehler
{not abschiedGesehen:
    An obstacle you can't capture. You can only ask who has the key. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

=== viehgatter_offen ===
Darlene's key fits. Beyond the gate, the Old Mine Road leads over the hills to Ghost Town. #sprecher:erzaehler
The cattle reluctantly make way. #sprecher:erzaehler
+ [Take the mine road to Ghost Town]
    You make camp at the gate for the night. #sprecher:erzaehler #uhr:nacht #szenenbild:brueckeLagerGatter
    In the morning you set off. #sprecher:erzaehler #uhr:morgen+1 #szenenbild:aus
    The mine road winds over the hills all day. By the time you reach Ghost Town, it is evening. #sprecher:erzaehler #uhr:abend
    ~ reise("ghostTown.aussen", "wegPinewood")
    -> END
+ [Stay here]
    -> END

// ---------------------------------------------------------------- Fernbus (Q3)
// Runde 6 (13_Wegenetz, Abschnitt 5): Der Fernbus an der Haltestelle am Highway West bringt {held}
// schnell zurück in die alten Städte (Revanchen, Bayou, Schach960). Er fährt nur hin; zurück geht
// es mit den Bussen und Zügen der Städte oder zu Fuß. Ziel ist je Stadt ihre Haltestelle oder ihr
// Bahnhof; Silicon Bay hält an der Raststätte an der Küste, Summit City am Südrand.

=== fernbus ===
// Szenenbild (Wunsch des Autors, 30.11.2026): Jede Fahrt bekommt einen Satz zu ihrem Ziel und das
// Bild des Fernbusses im Sommer (Akt 4), statt dass die Karte ohne Übergang wechselt.
At the bus stop hangs a timetable with every town. The long-distance bus is just turning off the highway into the bay. #sprecher:erzaehler #fahrzeug:fernbusFahrt>ankunft>abbrechbar
// Wunsch des Autors (11.12.2026): Kein Fahrzeug fährt auf Zuruf; der Fernbus fährt seine Runde nach Fahrplan.
The driver leans out of the window: “I drive the big loop, once through every town on the timetable. Get off wherever you like.” #sprecher:erzaehler
+ [Maple Falls]
    ~ reisenZuDritt = false
    ~ mamaHeimgefahren = not arenaGesehen and not abschiedGesehen
    {arenaGesehen or abschiedGesehen:You get on.|You all get on.} #sprecher:erzaehler #fahrzeug:fernbusFahrt>abfahrt:held,mutter,juno
    The bus pulls away. Hours later, beyond the maple trees, the waterfall of Maple Falls roars. #sprecher:erzaehler #szenenbild:fernbusSommer
    {not arenaGesehen and not abschiedGesehen:In Maple Falls Juno takes off, over to the house with the red roof. Mom goes ahead to unlock the door.} #sprecher:erzaehler
    ~ reise("mapleFalls.park", "bushaltestelle")
    -> END
+ [Cedar Creek]
    ~ reisenZuDritt = not arenaGesehen and not abschiedGesehen
    {arenaGesehen or abschiedGesehen:You get on.|You all get on.} #sprecher:erzaehler #fahrzeug:fernbusFahrt>abfahrt:held,mutter,juno
    The bus pulls away, along country roads, until the cedars of Cedar Creek slide past the window. #sprecher:erzaehler #szenenbild:fernbusSommer
    ~ reise("cedarCreek.aussen", "bushaltestelle")
    -> END
+ [Riverton]
    ~ reisenZuDritt = not arenaGesehen and not abschiedGesehen
    {arenaGesehen or abschiedGesehen:You get on.|You all get on.} #sprecher:erzaehler #fahrzeug:fernbusFahrt>abfahrt:held,mutter,juno
    The bus pulls away and doesn't stop until Riverton station, right by the river. #sprecher:erzaehler #szenenbild:fernbusSommer
    ~ reise("riverton.aussen", "bahnhof")
    -> END
+ [Ironwood]
    ~ reisenZuDritt = not arenaGesehen and not abschiedGesehen
    {arenaGesehen or abschiedGesehen:You get on.|You all get on.} #sprecher:erzaehler #fahrzeug:fernbusFahrt>abfahrt:held,mutter,juno
    The bus pulls away. Eventually the smokestacks of Ironwood rise above the fields. #sprecher:erzaehler #szenenbild:fernbusSommer
    ~ reise("ironwood.aussen", "bushaltestelle")
    -> END
+ [Silicon Bay, rest stop on the coast]
    ~ reisenZuDritt = not arenaGesehen and not abschiedGesehen
    {arenaGesehen or abschiedGesehen:You get on.|You all get on.} #sprecher:erzaehler #fahrzeug:fernbusFahrt>abfahrt:held,mutter,juno
    The bus pulls away, along the highway, to a rest stop on the coast. #sprecher:erzaehler #szenenbild:fernbusSommer
    ~ reise("wegIronwoodSilicon.raststaette", "zurueckIronwood")
    -> END
+ [Port Delacroix]
    ~ reisenZuDritt = not arenaGesehen and not abschiedGesehen
    {arenaGesehen or abschiedGesehen:You get on.|You all get on.} #sprecher:erzaehler #fahrzeug:fernbusFahrt>abfahrt:held,mutter,juno
    The bus pulls away, until the boats of Port Delacroix appear behind the levee. #sprecher:erzaehler #szenenbild:fernbusSommer
    {reisenZuDritt and not junoInDelacroixGewesen:
        ~ junoInDelacroixGewesen = true
        Juno presses her nose against the window. #sprecher:erzaehler
        You played here without me? You have to show me everything. The gym first. #sprecher:juno #stimmung:froh
    }
    ~ reise("portDelacroix.aussen", "wuestenzug")
    -> END
+ [Desert Springs]
    ~ reisenZuDritt = false
    {arenaGesehen or abschiedGesehen:You get on.|You all get on.} #sprecher:erzaehler #fahrzeug:fernbusFahrt>abfahrt:held,mutter,juno
    The bus pulls away, out into the desert, to the old station of Desert Springs. #sprecher:erzaehler #szenenbild:fernbusSommer
    ~ reise("desertSprings.aussen", "bahnhof")
    -> END
+ [Summit City]
    ~ reisenZuDritt = false
    {arenaGesehen or abschiedGesehen:You get on.|You all get on.} #sprecher:erzaehler #fahrzeug:fernbusFahrt>abfahrt:held,mutter,juno
    The bus pulls away. The road climbs until the mountains around Summit City are close. #sprecher:erzaehler #szenenbild:fernbusSommer
    ~ reise("summitCity.aussen", "wegCrossroads")
    -> END
+ [Stay here]
    “I'm leaving in ten minutes. Or twenty.” #sprecher:erzaehler
    “Depends on when the coffee runs out.” #sprecher:erzaehler
    -> END

