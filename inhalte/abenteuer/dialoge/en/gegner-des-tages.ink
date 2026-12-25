// Gegner des Tages (Auftrag G, vom Autor freigegeben, 5.12.2026): Nach dem Abspann fordert jeden
// Kalendertag ein anderer bekannter Gegner {held} zu einer ganzen Partie heraus, stärker als in der
// Geschichte. Der erste Sieg des Tages bringt einen Preis.
//
// Kein Ort und keine Figur verweist auf diese Datei: Die App öffnet den Knoten `herausforderung`,
// wenn {held} den heutigen Gegner anspricht (app/src/abenteuer/regeln/tagesgegner.ts,
// oberwelt/useAusloeser.ts), und nach der Partie noch einmal für die Rückmeldung
// (oberwelt/nachergebnis.ts). Die Zeilen nennen keine Uhrzeit, keinen Ort und keine Möbel, weil der
// Gegner nach seinem Tagesablauf überall in seinem Ort stehen kann (Ortstreue).
// Variablen der Hülle: tagesgegner (Figurname), tagesgegnerHeute (Kalendertag), ausgangTagesgegner,
// tagesgegnerMuenzen und tagesgegnerKarte (Preis); tagesgegnerVertagt setzt diese Datei.

EXTERNAL beginneTagespartie()

VAR held = "Du"
VAR tagesgegner = ""
VAR tagesgegnerHeute = ""
VAR tagesgegnerVertagt = ""
VAR ausgangTagesgegner = ""
VAR tagesgegnerMuenzen = 0
VAR tagesgegnerKarte = ""

// Name der Preiskarte (karten.json, texte/de.json); Liste wie TAGESPREIS_KARTEN in tagesgegner.ts.
=== function kartenname(karte) ===
{
- karte == "zweiteChance":
    ~ return "Second Chance"
- karte == "schutzengel":
    ~ return "Guardian Angel"
- karte == "kuehlerKopf":
    ~ return "Cool Head"
- karte == "grossesMaul":
    ~ return "Big Mouth"
- karte == "waage":
    ~ return "Scales"
- karte == "remisangebot":
    ~ return "Draw Offer"
- karte == "auszeit":
    ~ return "Time-Out"
- karte == "langeAuszeit":
    ~ return "Long Time-Out"
- else:
    ~ return karte
}

// ---------------------------------------------------------------- Herausforderung

=== herausforderung ===
{ausgangTagesgegner != "": -> danach}
-> sagt("gruss") ->
A full game from the starting position, cards allowed. The first win of the day earns a prize. #sprecher:erzaehler
-> angebot

=== angebot ===
+ [“Gladly.”]
    ~ beginneTagespartie()
    -> END
+ [“Something else first.”]
    ~ tagesgegnerVertagt = tagesgegnerHeute
    -> sagt("spaeter") ->
    -> END

// ---------------------------------------------------------------- Nach der Partie

=== danach ===
~ temp ausgang = ausgangTagesgegner
~ ausgangTagesgegner = ""
{
- ausgang == "sieg": -> gewonnen
- ausgang == "remis": -> remis
- else: -> verloren
}

=== remis ===
-> sagt("remis") ->
-> nochmal

=== verloren ===
-> sagt("niederlage") ->
-> nochmal

=== gewonnen ===
-> sagt("sieg") ->
{
- tagesgegnerMuenzen > 0:
    Your prize: {tagesgegnerMuenzen} coins. #sprecher:erzaehler
- tagesgegnerKarte != "":
    Your prize: the card “{kartenname(tagesgegnerKarte)}.” #sprecher:erzaehler
- else:
    There's only a prize for the first win of the day. #sprecher:erzaehler
}
Tomorrow someone else will challenge you. The journal will tell you who. #sprecher:erzaehler
-> END

=== nochmal ===
+ [“Once more.”]
    ~ beginneTagespartie()
    -> END
+ [“Another time.”]
    -> END

// ---------------------------------------------------------------- Sätze der Gegner

// Ein Satz des heutigen Gegners: gruss (fordert heraus), spaeter („Erst etwas anderes“), sieg
// ({held} hat gewonnen), remis, niederlage ({held} hat verloren oder abgebrochen).
=== sagt(art) ===
{
- tagesgegner == "coachDelgado": -> coach_delgado(art) ->
- tagesgegner == "buck": -> buck(art) ->
- tagesgegner == "okafor": -> okafor(art) ->
- tagesgegner == "batiste": -> batiste(art) ->
- tagesgegner == "harlan": -> harlan(art) ->
- tagesgegner == "ward": -> ward(art) ->
- tagesgegner == "skaterJo": -> skater_jo(art) ->
- tagesgegner == "lin": -> lin(art) ->
- tagesgegner == "gus": -> gus(art) ->
- tagesgegner == "odile": -> odile(art) ->
- tagesgegner == "rosa": -> rosa(art) ->
- tagesgegner == "slick": -> slick(art) ->
- tagesgegner == "dash": -> dash(art) ->
- tagesgegner == "mira": -> mira(art) ->
- tagesgegner == "hollis": -> hollis(art) ->
- else: Today it's your turn. A game? #sprecher:erzaehler
}
->->

=== coach_delgado(art) ===
{
- art == "gruss": Today your name is on my list, {held}. I've been practicing. #sprecher:coachDelgado #stimmung:laechelt
- art == "spaeter": Good. Talk to me again afterward. #sprecher:coachDelgado #stimmung:laechelt
- art == "sieg": Cleanly counted. I'm writing that on the board. #sprecher:coachDelgado #stimmung:froh
- art == "remis": A draw. Then we'll just count again. #sprecher:coachDelgado #stimmung:laechelt
- else: Count first, then move. That holds after the final too. #sprecher:coachDelgado #stimmung:lacht
}
->->

=== buck(art) ===
{
- art == "gruss": So, you game? Today I'm going full throttle. #sprecher:buck #stimmung:lacht
- art == "spaeter": No stress. I'm not going anywhere. #sprecher:buck #stimmung:laechelt
- art == "sieg": Left in the dust. That rarely happens to me. #sprecher:buck #stimmung:ueberrascht
- art == "remis": Dead heat. Not bad either. #sprecher:buck #stimmung:laechelt
- else: Braked too early. Another round? #sprecher:buck #stimmung:lacht
}
->->

=== okafor(art) ===
{
- art == "gruss": I've set aside time today for a game with you. No hurry at all. #sprecher:okafor #stimmung:laechelt
- art == "spaeter": Of course. I'm happy to wait. #sprecher:okafor #stimmung:laechelt
- art == "sieg": Well played. I'd have liked to read that in a book. #sprecher:okafor #stimmung:froh
- art == "remis": A draw. Like a book without a last page. #sprecher:okafor #stimmung:nachdenklich
- else: Read the position again. Line by line. #sprecher:okafor #stimmung:laechelt
}
->->

=== batiste(art) ===
{
- art == "gruss": I've got time today. We'll play a real game, you and me. #sprecher:batiste #stimmung:laechelt
- art == "spaeter": Go on. I'll look on in the meantime. #sprecher:batiste #stimmung:laechelt
- art == "sieg": There you go. You can tell you've been around. #sprecher:batiste #stimmung:froh
- art == "remis": Nobody sank. That's how I like it. #sprecher:batiste #stimmung:laechelt
- else: Rowed too fast. Breathe first, then move. #sprecher:batiste #stimmung:nachdenklich
}
->->

=== harlan(art) ===
{
- art == "gruss": Today my clock is running for you. One game, very precise. #sprecher:harlan #stimmung:laechelt
- art == "spaeter": Good. Time doesn't run away, it just runs. #sprecher:harlan #stimmung:laechelt
- art == "sieg": Precise. Not one gear too many. #sprecher:harlan #stimmung:froh
- art == "remis": A tie. Both clocks keep good time. #sprecher:harlan #stimmung:laechelt
- else: One move too early. You can hear it in the ticking. #sprecher:harlan #stimmung:nachdenklich
}
->->

=== ward(art) ===
{
- art == "gruss": Today it's your turn. I'll play as if it were a tournament. #sprecher:ward #stimmung:nachdenklich
- art == "spaeter": Good. The board will wait. #sprecher:ward #stimmung:nachdenklich
- art == "sieg": Steinitz would have nodded. I'm nodding too. #sprecher:ward #stimmung:laechelt
- art == "remis": A draw. An honest endgame, nothing to regret. #sprecher:ward #stimmung:laechelt
- else: You wanted to win in the middlegame. The ending waited. #sprecher:ward #stimmung:nachdenklich
}
->->

=== skater_jo(art) ===
{
- art == "gruss": Today it's my turn! Loser buys the lemonade. #sprecher:skaterJo #stimmung:lacht
- art == "spaeter": Sure. I'll skate another lap. #sprecher:skaterJo #stimmung:laechelt
- art == "sieg": Okay, okay. Lemonade's on me. #sprecher:skaterJo #stimmung:lacht
- art == "remis": A draw. We'll split the lemonade. #sprecher:skaterJo #stimmung:froh
- else: I'll take lemon. And then another one? #sprecher:skaterJo #stimmung:lacht
}
->->

=== lin(art) ===
{
- art == "gruss": No screen, just a board. Will you play me today? #sprecher:lin #stimmung:laechelt
- art == "spaeter": Of course. I'm not in a hurry. #sprecher:lin #stimmung:laechelt
- art == "sieg": I'm noting that down. In pencil, but I won't erase it. #sprecher:lin #stimmung:froh
- art == "remis": A draw. I won't recalculate that one. #sprecher:lin #stimmung:laechelt
- else: No computer would have helped you. Only calm. #sprecher:lin #stimmung:nachdenklich
}
->->

=== gus(art) ===
{
- art == "gruss": Break time. Time for a game. Today I'm playing for real. #sprecher:gus #stimmung:laechelt
- art == "spaeter": I can stretch my break. #sprecher:gus #stimmung:laechelt
- art == "sieg": That was my longest break. And the most expensive. #sprecher:gus #stimmung:lacht
- art == "remis": A draw. Then I'll take another break. #sprecher:gus #stimmung:laechelt
- else: Break's over, game's won. Another one? #sprecher:gus #stimmung:lacht
}
->->

=== odile(art) ===
{
- art == "gruss": Today I'm challenging you. One plan, nice and calm. #sprecher:odile #stimmung:laechelt
- art == "spaeter": Good. A plan isn't a sprint. #sprecher:odile #stimmung:laechelt
- art == "sieg": The rhythm was right. From start to finish. #sprecher:odile #stimmung:froh
- art == "remis": A draw. Two voices, equally loud. #sprecher:odile #stimmung:laechelt
- else: You rushed. Listen to the pawns. #sprecher:odile #stimmung:nachdenklich
}
->->

=== rosa(art) ===
{
- art == "gruss": Easy, easy. Today we play a whole game, you and me. #sprecher:rosa #stimmung:laechelt
- art == "spaeter": Go on. I'm patient. #sprecher:rosa #stimmung:laechelt
- art == "sieg": You had me on the hook. Well done. #sprecher:rosa #stimmung:lacht
- art == "remis": Nobody caught anything. That's nice too. #sprecher:rosa #stimmung:laechelt
- else: Don't wriggle. The king's not going anywhere. #sprecher:rosa #stimmung:laechelt
}
->->

=== slick(art) ===
{
- art == "gruss": No blitz today. A long game, just the two of us. #sprecher:slick #stimmung:laechelt
- art == "spaeter": Well. Later, then. #sprecher:slick #stimmung:laechelt
- art == "sieg": Well. You, then. #sprecher:slick #stimmung:lacht
- art == "remis": A draw. We'll figure it out yet. #sprecher:slick #stimmung:laechelt
- else: Too slow? No. Too fast. #sprecher:slick #stimmung:lacht
}
->->

=== dash(art) ===
{
- art == "gruss": It's my turn today. I'll talk while we play, you know that. #sprecher:dash #stimmung:lacht
- art == "spaeter": Okay. I'll talk to myself in the meantime. #sprecher:dash #stimmung:lacht
- art == "sieg": Okay. This time the burrito's on me. #sprecher:dash #stimmung:ueberrascht
- art == "remis": A draw. Half a burrito each. #sprecher:dash #stimmung:lacht
- else: Still thinking or already losing? Another one! #sprecher:dash #stimmung:lacht
}
->->

=== mira(art) ===
{
- art == "gruss": You. Me. Now. #sprecher:mira #stimmung:neutral
- art == "spaeter": Later, then. But not too late. #sprecher:mira #stimmung:neutral
- art == "sieg": Hm. Fine. Next time I win. #sprecher:mira #stimmung:bitter
- art == "remis": Draws don't count. Okay. A little. #sprecher:mira #stimmung:neutral
- else: Too slow. Again? #sprecher:mira #stimmung:laechelt
}
->->

=== hollis(art) ===
{
- art == "gruss": The forest has time. So do I, today. A game? #sprecher:hollis #stimmung:laechelt
- art == "spaeter": No reason to hurry. #sprecher:hollis #stimmung:laechelt
- art == "sieg": Well played. Calm, like a growing tree. #sprecher:hollis #stimmung:froh
- art == "remis": Neither of us won today. That's fine too. #sprecher:hollis #stimmung:laechelt
- else: The trees are waiting too. Another one? #sprecher:hollis #stimmung:laechelt
}
->->
