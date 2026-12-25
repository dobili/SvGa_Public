// Blindfold evening at Greta's hut (Act 4, trail Crossroads–Pinewood; author's wish 14.12.2026):
// blindfold chess gets several opponents of different strength, not only Ambrose, and stays
// playable after his farewell. Every second evening (dialogue variable spieleabendTag, even game
// days, app) Greta's friends sit at the fire in front of the hut; otherwise Greta offers to wait
// for the next games evening (weg-crossroads-pinewood.ink, greta_angebot).
// Strength around the player's (gegner.json, staerke "aktuell" with offset), lowered because
// blindfold is harder: Pip −400, Wendell −200, Marisol −50, Elias +50, Greta +150.
// Encounters wegCrossroadsPinewood.blindPip … blindGreta (variante blind; the app offers "fully
// blind" or "draught pieces" before each game). No coins, only a line of its own for the first win.

EXTERNAL beginnePartie(begegnung)

VAR held = "Du"
VAR blindabendGesehen = false
VAR pipKennengelernt = false
// Tagesablauf mit Leben (16.12.2026): Die App setzt beim Ansprechen amplatz und tageszeit (regeln/ortstreue.ts).
VAR amplatz = true
VAR ausgangWegCrossroadsPinewoodBlindPip = ""
VAR siegeWegCrossroadsPinewoodBlindPip = 0
VAR ausgangWegCrossroadsPinewoodBlindWendell = ""
VAR endeWegCrossroadsPinewoodBlindWendell = ""
VAR siegeWegCrossroadsPinewoodBlindWendell = 0
VAR ausgangWegCrossroadsPinewoodBlindMarisol = ""
VAR siegeWegCrossroadsPinewoodBlindMarisol = 0
VAR ausgangWegCrossroadsPinewoodBlindElias = ""
VAR siegeWegCrossroadsPinewoodBlindElias = 0
VAR ausgangWegCrossroadsPinewoodBlindGreta = ""
VAR siegeWegCrossroadsPinewoodBlindGreta = 0

// ---------------------------------------------------------------- Pip

=== pip ===
{not amplatz: -> pip_unterwegs}
{not blindabendGesehen:
    ~ blindabendGesehen = true
    At the fire in front of the hut Greta's friends sit without a board, calling out moves. Games evening, every second evening. #sprecher:erzaehler
}
A girl in a ranger cap covers her eyes and quietly counts moves. #sprecher:erzaehler
// Namenzeit (Gesamtsimulation, 22.12.2026): Pip stellt sich nur beim ersten Gespräch vor.
{pipKennengelernt:
    {~Will you play me? I'll only ask twice where my rook is.|Dad says blindfold is like tracking. Just without tracks.} #sprecher:pip #stimmung:froh
- else:
    ~ pipKennengelernt = true
    I'm Pip. I almost always know where my rook is. #sprecher:pip #stimmung:froh
}
+ [Play Pip blindfold]
    ~ beginnePartie("wegCrossroadsPinewood.blindPip")
    -> END
+ [“Later.”]
    -> END

=== pip_danach ===
{ausgangWegCrossroadsPinewoodBlindPip:
- "sieg":
    {siegeWegCrossroadsPinewoodBlindPip == 1:
        Pip takes her hands off her eyes. #sprecher:erzaehler
        I knew where my rook was. The whole time. #sprecher:pip #stimmung:ueberrascht
    - else:
        Again. Next time I'll write the rook on my hand. #sprecher:pip #stimmung:lacht
    }
- "remis":
    A draw! I'm telling Dad. #sprecher:pip #stimmung:froh
- "niederlage":
    I won! And I only asked once where my rook was. #sprecher:pip #stimmung:froh
- else:
    Stopped? Okay. I don't remember where everything was anyway. #sprecher:pip #stimmung:lacht
}
+ [“One more.”]
    ~ beginnePartie("wegCrossroadsPinewood.blindPip")
    -> END
+ [“Later.”]
    -> END

// ---------------------------------------------------------------- Wendell

=== wendell ===
{not blindabendGesehen:
    ~ blindabendGesehen = true
    At the fire in front of the hut Greta's friends sit without a board, calling out moves. Games evening, every second evening. #sprecher:erzaehler
}
An old man sits on the bench by the fire, a mail carrier's cap in his lap. #sprecher:erzaehler
{~Wendell. Forty years of correspondence chess, by mail. One game took six years. Tonight it'll go faster.|I say every move twice. Knight f3. Knight f3. A habit from dictating.|Sit down. I've got time, I always have time.} #sprecher:wendell #stimmung:laechelt
+ [Play Wendell blindfold]
    ~ beginnePartie("wegCrossroadsPinewood.blindWendell")
    -> END
+ [“Later.”]
    -> END

=== wendell_danach ===
{ausgangWegCrossroadsPinewoodBlindWendell:
- "sieg":
    {siegeWegCrossroadsPinewoodBlindWendell == 1:
        {endeWegCrossroadsPinewoodBlindWendell == "matt":Mate. Mate.|You won. You won.} #sprecher:wendell #stimmung:lacht
        Wendell laughs quietly. #sprecher:erzaehler
        In the old days I'd only have noticed after three letters. #sprecher:wendell #stimmung:lacht
    - else:
        You're faster than the mail. That's no great feat, but still. #sprecher:wendell #stimmung:laechelt
    }
- "remis":
    A draw. A draw. We used to write that on a postcard and both sign it. #sprecher:wendell #stimmung:laechelt
- "niederlage":
    You forgot your bishop. Write it down twice in your head. #sprecher:wendell #stimmung:nachdenklich
- else:
    Abandoned. Like a game whose opponent moved away. #sprecher:wendell #stimmung:nachdenklich
}
+ [“One more.”]
    ~ beginnePartie("wegCrossroadsPinewood.blindWendell")
    -> END
+ [“Later.”]
    -> END

// ---------------------------------------------------------------- Marisol

=== marisol ===
{not blindabendGesehen:
    ~ blindabendGesehen = true
    At the fire in front of the hut Greta's friends sit without a board, calling out moves. Games evening, every second evening. #sprecher:erzaehler
}
A woman in dusty hiking boots walks around the fire, lap after lap. #sprecher:erzaehler
{~Marisol. Three weeks on the trail. If I sit down I fall asleep, so I play while walking.|I don't take breaks, not even between moves. Ready?|By day I count steps, in the evening moves.} #sprecher:marisol #stimmung:froh
+ [Play Marisol blindfold]
    ~ beginnePartie("wegCrossroadsPinewood.blindMarisol")
    -> END
+ [“Later.”]
    -> END

=== marisol_danach ===
{ausgangWegCrossroadsPinewoodBlindMarisol:
- "sieg":
    {siegeWegCrossroadsPinewoodBlindMarisol == 1:
        Marisol stops walking for the first time. #sprecher:erzaehler
        Okay. That was good. #sprecher:marisol #stimmung:ueberrascht
    - else:
        I'll walk another lap and think about it. #sprecher:marisol #stimmung:lacht
    }
- "remis":
    A draw. We both got equally far. #sprecher:marisol #stimmung:laechelt
- "niederlage":
    You attacked too early. On the trail that's called going uphill too fast. #sprecher:marisol #stimmung:laechelt
- else:
    A break? Not me. Come back when you're rested. #sprecher:marisol #stimmung:laechelt
}
+ [“One more.”]
    ~ beginnePartie("wegCrossroadsPinewood.blindMarisol")
    -> END
+ [“Later.”]
    -> END

// ---------------------------------------------------------------- Elias

=== elias ===
{not blindabendGesehen:
    ~ blindabendGesehen = true
    At the fire in front of the hut Greta's friends sit without a board, calling out moves. Games evening, every second evening. #sprecher:erzaehler
}
A man in a green uniform jacket stands by the fire, hands in his pockets. #sprecher:erzaehler
{~Elias. All week I sit alone up on the fire lookout. I play against myself up there. Over.|I keep my moves short. Bishop c4. Over.|I usually beat myself. That makes me suspicious. Over.} #sprecher:elias #stimmung:nachdenklich
+ [Play Elias blindfold]
    ~ beginnePartie("wegCrossroadsPinewood.blindElias")
    -> END
+ [“Later.”]
    -> END

=== elias_danach ===
{ausgangWegCrossroadsPinewoodBlindElias:
- "sieg":
    {siegeWegCrossroadsPinewoodBlindElias == 1:
        Elias takes his hands out of his pockets. #sprecher:erzaehler
        Copy that. Well played. Over. #sprecher:elias #stimmung:ueberrascht
    - else:
        Lost again. I'll report it. Over. #sprecher:elias #stimmung:laechelt
    }
- "remis":
    A draw. Nothing to report. Over. #sprecher:elias #stimmung:laechelt
- "niederlage":
    Your knight wasn't where you thought it was. Over. #sprecher:elias #stimmung:nachdenklich
- else:
    Connection lost. Over. #sprecher:elias #stimmung:nachdenklich
}
+ [“One more.”]
    ~ beginnePartie("wegCrossroadsPinewood.blindElias")
    -> END
+ [“Later.”]
    -> END

// ---------------------------------------------------------------- Greta (offer in weg-crossroads-pinewood.ink)

=== greta_danach ===
{ausgangWegCrossroadsPinewoodBlindGreta:
- "sieg":
    {siegeWegCrossroadsPinewoodBlindGreta == 1:
        Greta opens her eyes. #sprecher:erzaehler
        Nobody's done that here in a long time. The others have to pay for the coffee. #sprecher:greta #stimmung:froh
    - else:
        Again. I'm writing this game in the hut book. #sprecher:greta #stimmung:lacht
    }
- "remis":
    A draw against me, blindfold. That goes in the hut book tomorrow. #sprecher:greta #stimmung:laechelt
- "niederlage":
    You saw well for a long time. Then it got dark. That comes with time. #sprecher:greta #stimmung:laechelt
- else:
    Stopped. The coffee is good anyway. #sprecher:greta #stimmung:laechelt
}
+ [“One more.”]
    ~ beginnePartie("wegCrossroadsPinewood.blindGreta")
    -> END
+ [“Later.”]
    -> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== pip_unterwegs ===
Pip is standing under a giant tree, head tipped back to see the top. #sprecher:erzaehler
It's older than all the chess books put together. I'll be back at the huts later. #sprecher:pip #stimmung:froh
-> END
