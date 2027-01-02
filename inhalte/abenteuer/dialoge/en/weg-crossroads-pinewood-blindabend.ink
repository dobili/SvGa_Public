// Blindfold evening at Greta's hut (Act 4, trail Crossroads–Pinewood; author's wish 14.12.2026):
// blindfold chess gets several opponents of different strength, not only Ambrose, and stays
// playable after his farewell. Every second evening (dialogue variable spieleabendTag, even game
// days, app) Greta's friends sit at the fire in front of the hut; otherwise Greta offers to wait
// for the next game night (weg-crossroads-pinewood.ink, greta_angebot).
// Strength around the player's (gegner.json, staerke "aktuell" with offset), lowered because
// blindfold is harder: Pip −400, Wendell −200, Marisol −50, Everett +50, Greta +150.
// Encounters wegCrossroadsPinewood.blindPip … blindGreta (variante blind; the app offers "fully
// blind" or "draught pieces" before each game). No coins, only a line of its own for the first win.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreBlindschachOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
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
    At the fire in front of the hut Greta's friends sit without a board, calling out moves. Game night, every other evening. #sprecher:erzaehler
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
    {lehreBlindschachOffen: -> lehre_pip}
    ~ beginnePartie("wegCrossroadsPinewood.blindPip")
    -> END
+ [“Later.”]
    -> END

=== pip_danach ===
{lehrpartieGespielt: -> lehre_pip_danach}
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
    At the fire in front of the hut Greta's friends sit without a board, calling out moves. Game night, every other evening. #sprecher:erzaehler
}
An old man sits on the bench by the fire, a mail carrier's cap in his lap. #sprecher:erzaehler
{~Wendell. Forty years of correspondence chess, by mail. One game took six years. Tonight it'll go faster.|I say every move twice. Knight f3. Knight f3. A habit from dictating.|Sit down. I've got time, I always have time.} #sprecher:wendell #stimmung:laechelt
+ [Play Wendell blindfold]
    {lehreBlindschachOffen: -> lehre_wendell}
    ~ beginnePartie("wegCrossroadsPinewood.blindWendell")
    -> END
+ [“Later.”]
    -> END

=== wendell_danach ===
{lehrpartieGespielt: -> lehre_wendell_danach}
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
    At the fire in front of the hut Greta's friends sit without a board, calling out moves. Game night, every other evening. #sprecher:erzaehler
}
A woman in dusty hiking boots walks around the fire, lap after lap. #sprecher:erzaehler
{~Marisol. Three weeks on the trail. If I sit down I fall asleep, so I play while walking.|I don't take breaks, not even between moves. Ready?|By day I count steps, in the evening moves.} #sprecher:marisol #stimmung:froh
+ [Play Marisol blindfold]
    {lehreBlindschachOffen: -> lehre_marisol}
    ~ beginnePartie("wegCrossroadsPinewood.blindMarisol")
    -> END
+ [“Later.”]
    -> END

=== marisol_danach ===
{lehrpartieGespielt: -> lehre_marisol_danach}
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

// ---------------------------------------------------------------- Everett (Kennung elias)

=== elias ===
{not blindabendGesehen:
    ~ blindabendGesehen = true
    At the fire in front of the hut Greta's friends sit without a board, calling out moves. Game night, every other evening. #sprecher:erzaehler
}
A man in a green uniform jacket stands by the fire, hands in his pockets. #sprecher:erzaehler
{~Everett. All week I sit alone up on the fire lookout. I play against myself up there. Over.|I keep my moves short. Bishop c4. Over.|I usually beat myself. That makes me suspicious. Over.} #sprecher:elias #stimmung:nachdenklich
+ [Play Everett blindfold]
    {lehreBlindschachOffen: -> lehre_elias}
    ~ beginnePartie("wegCrossroadsPinewood.blindElias")
    -> END
+ [“Later.”]
    -> END

=== elias_danach ===
{lehrpartieGespielt: -> lehre_elias_danach}
{ausgangWegCrossroadsPinewoodBlindElias:
- "sieg":
    {siegeWegCrossroadsPinewoodBlindElias == 1:
        Everett takes his hands out of his pockets. #sprecher:erzaehler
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
{lehrpartieGespielt: -> lehre_gretablind_danach}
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

// ---------------------------------------------------------------- Lehrpartie

=== lehre_pip ===
One for practice first? I won't think too hard, and it doesn't count. #sprecher:pip #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreBlindschachOffen = false
    ~ beginneLehrpartie("wegCrossroadsPinewood.blindPip")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreBlindschachOffen = false
    ~ beginnePartie("wegCrossroadsPinewood.blindPip")
    -> END

=== lehre_pip_danach ===
{lehrpartieAusgang:
- "sieg": You kept it all in your head! Almost all of it, right? #sprecher:pip #stimmung:froh
- "remis": A draw in practice. My rook's still standing! #sprecher:pip #stimmung:laechelt
- "abgebrochen":
    ~ lehreBlindschachOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:pip #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Did you forget where everything is? That always happens to me too.|Oh, I won. I wasn't even thinking hard.} #sprecher:pip #stimmung:nachdenklich
}
Ready for one that counts? #sprecher:pip #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("wegCrossroadsPinewood.blindPip")
    -> END
+ [“Not now.”]
    -> END

=== lehre_wendell ===
A practice letter first. A practice letter. I'll write simple moves, and it doesn't count. #sprecher:wendell #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreBlindschachOffen = false
    ~ beginneLehrpartie("wegCrossroadsPinewood.blindWendell")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreBlindschachOffen = false
    ~ beginnePartie("wegCrossroadsPinewood.blindWendell")
    -> END

=== lehre_wendell_danach ===
{lehrpartieAusgang:
- "sieg": Delivered. Delivered. Not one move got lost. #sprecher:wendell #stimmung:froh
- "remis": A draw in the practice letter. It was worth the postage. #sprecher:wendell #stimmung:laechelt
- "abgebrochen":
    ~ lehreBlindschachOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:wendell #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Return to sender. Return to sender. That's all right.|A slip of the pen. It happens to everyone with their first letter.} #sprecher:wendell #stimmung:nachdenklich
}
Now for real? #sprecher:wendell #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("wegCrossroadsPinewood.blindWendell")
    -> END
+ [“Not now.”]
    -> END

=== lehre_marisol ===
An easy stretch to warm up. I'll walk slowly, and it doesn't count. #sprecher:marisol #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreBlindschachOffen = false
    ~ beginneLehrpartie("wegCrossroadsPinewood.blindMarisol")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreBlindschachOffen = false
    ~ beginnePartie("wegCrossroadsPinewood.blindMarisol")
    -> END

=== lehre_marisol_danach ===
{lehrpartieAusgang:
- "sieg": You arrived without a map. Impressive. #sprecher:marisol #stimmung:froh
- "remis": A draw. Same pace, I like that. #sprecher:marisol #stimmung:laechelt
- "abgebrochen":
    ~ lehreBlindschachOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:marisol #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":A break? Smart hikers take them. I don't, but smart ones do.|You got lost. Stop after every move and look around. That helps.} #sprecher:marisol #stimmung:nachdenklich
}
And now a real one? #sprecher:marisol #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("wegCrossroadsPinewood.blindMarisol")
    -> END
+ [“Not now.”]
    -> END

=== lehre_elias ===
A drill first. Not the real thing, doesn't count. Over. #sprecher:elias #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreBlindschachOffen = false
    ~ beginneLehrpartie("wegCrossroadsPinewood.blindElias")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreBlindschachOffen = false
    ~ beginnePartie("wegCrossroadsPinewood.blindElias")
    -> END

=== lehre_elias_danach ===
{lehrpartieAusgang:
- "sieg": Drill complete. All reported, all correct. Over. #sprecher:elias #stimmung:froh
- "remis": Drill complete, a draw. Over. #sprecher:elias #stimmung:laechelt
- "abgebrochen":
    ~ lehreBlindschachOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:elias #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Drill called off. Understood. Over.|Drill complete. Visibility was poor. It happens. Over.} #sprecher:elias #stimmung:nachdenklich
}
Ready for one that counts? #sprecher:elias #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("wegCrossroadsPinewood.blindElias")
    -> END
+ [“Not now.”]
    -> END

=== lehre_gretablind_danach ===
{lehrpartieAusgang:
- "sieg": See, it works. No wood needed. #sprecher:greta #stimmung:froh
- "remis": A draw, on the first day. That calls for coffee. #sprecher:greta #stimmung:laechelt
- "abgebrochen":
    ~ lehreBlindschachOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:greta #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Eyes open again? That's enough for the first day.|It gets dark quickly on the first day. By the third, it doesn't.} #sprecher:greta #stimmung:nachdenklich
}
And now a real one? #sprecher:greta #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("wegCrossroadsPinewood.blindGreta")
    -> END
+ [“Not now.”]
    -> END
