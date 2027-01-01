// Ort: Slicks Wohnwagen am Fluss (Akt 2). Gegenstand: Dosentrophäen.
//
// Szene 37 der Story-Bibel, zweiter Teil (akt2.pavillonGeraeumt): Slick schenkt {held} den
// weißen Springer aus dem Pavillon (Fund pavillonspringer)
// und bringt ihm den ersten Spruch bei (Karte gruebelfalle, Schritt 13, docs/spiel/10, S1). Der Wohnwagen hat keinen eigenen
// Figurenauslöser; das Gespräch läuft deshalb über die Dosentrophäen: beim ersten Mal
// slick_abschied (auf diesen Knoten wartet Quest riverton.parkclub), danach die Trophäen.
// Die Tür öffnet sich erst, wenn clubkampfRivertonBesprochen wahr ist (orte.json, wenn).
// Runde 11 (13.11.2026): nach dem Roman (akt2_teil2.md, Kapitel 22): Dosenpokale von Mr. Odum,
// „Ich bin ein Großmaul“, der Springer, und am Fluss Ambroses Frage mit der Antwort des Helden
// („Ich weiß, mit wem ich lieber spiele“). Musik riverton.wohnwagen, am Schluss ambrose.zweifel.

EXTERNAL gibFund(kennung)
EXTERNAL gibKarte(kennung)
EXTERNAL reise(karte, ausloeser)

VAR held = "Du"
VAR slickAbschiedGesehen = false
VAR rivertonMontagGesehen = false
VAR wohnwagenSonntag = false
VAR dosenEingepackt = false

=== dosentrophaeen ===
{slickAbschiedGesehen:
    {dosenEingepackt:
        The box of cans is still here, with “Fragile” on it, twice. The stone slab with the hollow lies beside it, wrapped in a towel. #sprecher:erzaehler
        -> END
    }
    {~On the shelf above the bed: “Park Champion 2019,” “Park Champion 2020,” “Best Loser 2017.” All soda cans.|The stone slab with the hollow lies on the bed, wrapped in a towel.} #sprecher:erzaehler
    -> END
}
-> slick_abschied

// Befund des Autors (1.1.2027), Eingang nach Slicks Einladung (orte.json): Der Abend vergeht hier beim Spielen,
// erst dann kommt die Nachricht vom Umbau. Der Karton steht noch nicht da (slick_abschied).
=== sonntag ===
Inside it's cramped and warm. A board is already lying on the bed, the pieces still standing from the last game. #sprecher:erzaehler #musik:riverton.wohnwagen #gehe:held>5,5
Sit down. No clock in here. In here we play until somebody falls over. #sprecher:slick #stimmung:laechelt
You play on the bed, the board between you. Slick is talking again, about every move, yours too. #sprecher:erzaehler #szenenbild:brueckeWohnwagenSpiel
The rain gets quieter. It's getting dark outside, and nobody gets up. #sprecher:erzaehler #uhr:abend #licht:abend #szenenbild:brueckeWohnwagenAbend
Juno wins a game against him. She says so three times and writes it down twice. #sprecher:erzaehler
Slick's phone buzzes on top of the fridge. He reads, and the talking stops. #sprecher:erzaehler #musik:aus #klang:handy #pause:2 #szenenbild:aus
That's Pops. There's a truck at the pavilion. They're already rebuilding. #sprecher:slick #stimmung:bitter
Tomorrow, they said. Tomorrow! #sprecher:slick #stimmung:bitter
* [“We'll go together.”]
- The three of you walk up the path to the park. This time Slick does not run ahead. #sprecher:erzaehler
~ rivertonMontagGesehen = true
~ reise("riverton.pavillon", "start")
-> END

=== slick_abschied ===
~ slickAbschiedGesehen = true
{wohnwagenSonntag:The board is still on the bed, just the way you left it.|Inside it's cramped and warm.} Slick still has his courier bag over his shoulder. #sprecher:erzaehler #musik:riverton.wohnwagen
On a shelf above the bed stand trophies. #sprecher:erzaehler
They're made of soda cans, cut open, bent, held with wire. “Park Champion 2019.” “Best Loser 2017.” #sprecher:erzaehler
The old man built those. One every year. #sprecher:slick #stimmung:nachdenklich
Real trophies cost money, he said, and I've drunk plenty of cans. #sprecher:slick #stimmung:nachdenklich
He looks up at the cans. #sprecher:erzaehler
I haven't had a new one since March. #sprecher:slick #stimmung:bitter #pause:2
* [Say nothing]
* [Look at Juno]
- I've got a big mouth. I know. #sprecher:slick #stimmung:bitter
I figured if I was loud enough, the folks at city hall would hear there's still somebody here. #sprecher:slick #stimmung:bitter
He rubs his face. #sprecher:erzaehler
They didn't. #sprecher:slick #stimmung:bitter
He holds out a white stone knight to you. The mane is chipped in one spot. #sprecher:erzaehler #gehe:slickWohnwagen>held
From the last set. Take it with you. #sprecher:slick #stimmung:nachdenklich
Put it somewhere people play. #sprecher:slick #stimmung:nachdenklich
* [Take the knight]
- ~ gibFund("pavillonspringer")
// Gutachten K2.3: kein Spruch-Tutorial an der stillsten Stelle. Die Grübelfalle gibt nach dem Roman
// erst Rosie in Silicon Bay (Mr. Odums Karte, Kapitel 31).
It's cold and heavy. #sprecher:erzaehler #pause:2
{wohnwagenSonntag:Six tables with screens. Starting tomorrow, nobody's going to talk in there.|There's already a barrier in front of the pavilion. Inside they're stacking crates.} #sprecher:slick #stimmung:bitter
* [Go outside]
- Wait. Help me pack the cans. They're coming with me, wherever I go. #sprecher:slick #stimmung:nachdenklich
// Probelauf act 2 (23.12.2026): the box stands in the room, Slick and the hero on either side of it;
// the cans leave the shelf when the talk ends (furniture does not change mid-talk).
~ dosenEingepackt = true
You wrap every trophy in newspaper. For each one Slick tells you the game he won it for, every move of it. Juno writes it down until her pen runs dry. #sprecher:erzaehler #gehe:held>3,6;slickWohnwagen>6,6
By the time the last can is in the box, it's late. Slick tapes the box shut and writes “Fragile” on it, twice. #sprecher:erzaehler
-> slick_fluss

// Kapitel 22, Schluss: draußen am Fluss. Ambrose will zum ersten Mal wirklich eine Antwort.
=== slick_fluss ===
// Gutachten K2.4 und K2.5: drei Schläge mit Stille; Ambrose antwortet in keinem Zweig.
Outside the window the river runs past, black. Up in the park the lights are on, in twelve places now. #sprecher:erzaehler #musik:aus #geraeusch:fluss #uhr:abend
Slick is right. #sprecher:ambrose #stimmung:nachdenklich #pause:2
He's right, and it's a wrong, and I'd like to tell the city council something you don't say in front of children. #sprecher:ambrose #stimmung:bitter
And still the tables play better than he does. #sprecher:ambrose #stimmung:nachdenklich
* [“Yes.”]
* [Stay silent]
- Better than I do. #sprecher:ambrose #stimmung:fern #musik:ambrose.zweifel #pause:2
You've never heard him like this. #sprecher:erzaehler
What does that mean, {held}? If the beautiful and the right are the same thing, and a machine can do both? #sprecher:ambrose #stimmung:nachdenklich
And a man with soda-can trophies can't fully do either. What does that mean? #sprecher:ambrose #stimmung:nachdenklich
* [“I don't know. But I know who I'd rather play with.”]
    He doesn't answer. #sprecher:erzaehler #pause:2
    It's not the answer he was looking for. #sprecher:erzaehler
* [“I don't know.”]
    He doesn't nod. He looks back up at the park, where the lights are on. #sprecher:erzaehler
* [Turn the knight over in your hand]
    You look at the spot where the mane is missing. He waits. #sprecher:erzaehler
    Then he looks back toward the park. #sprecher:erzaehler
- -> turnier_nachricht

// Lektorat Akt 2 (17.11.2026): der Anlass für Ironwood. Juno liest die Nachricht des Coachs; den
// Zettel zeigt {held} zu Hause Mama (maple-falls-wohnzimmer.nicht_ironwood, Quest ironwood.turnier).
=== turnier_nachricht ===
Juno steps up beside you and looks at her phone. The light from the screen turns her face blue. #sprecher:erzaehler #pause #gehe:juno>held
Coach Delgado texted. Friendly tournament in Ironwood, at the Steelworkers' Club. #sprecher:juno #stimmung:ueberrascht
Four boards. Three exclamation marks. #sprecher:juno #stimmung:ueberrascht
The permission slip is at your place. Your mom has to sign it. #sprecher:juno #stimmung:laechelt
Four boards. Then they need you. #sprecher:ambrose #stimmung:nachdenklich
-> heimfahrt

=== heimfahrt ===
* [Take the evening train home]
    The train rattles through the dark. Juno falls asleep after two stops, her head against the window. #sprecher:erzaehler #szenenbild:nachtzug #uhr:abend
    Cedar Creek is the end of the line. The last bus takes you home. #sprecher:erzaehler
    ~ reise("mapleFalls.wohnzimmer", "haustuer")
    -> END
* [Stay in Riverton a while longer]
    -> END

