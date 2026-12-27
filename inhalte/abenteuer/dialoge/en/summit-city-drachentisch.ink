// Drachentisch am Brunnen von Summit City (englische Fassung von de/summit-city-drachentisch.ink;
// Aufbau, Variablen und Begegnungen wie dort beschrieben).

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreDracheOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR held = "You"
VAR tillyGetroffen = false
// Aus weg-maple-cedar.ink: Wer den Drachen von Odette kennt, hörte von Tilly nur die Sage (27.12.2026).
VAR dracheVonOdette = false
VAR emmettGetroffen = false
VAR inesGetroffen = false
// Setzt die Hülle nach den Partien (R42).
VAR ausgangSummitCityDracheTilly = ""
VAR siegeSummitCityDracheTilly = 0
VAR ausgangSummitCityDracheEmmett = ""
VAR siegeSummitCityDracheEmmett = 0
VAR ausgangSummitCityDracheInes = ""
VAR siegeSummitCityDracheInes = 0
VAR ausgangSummitCityDracheSol = ""
VAR siegeSummitCityDracheSol = 0
VAR abschiedGesehen = false

// ---------------------------------------------------------------- Tilly

=== tilly ===
{tillyGetroffen: -> tilly_angebot}
~ tillyGetroffen = true
A girl in rubber boots kneels on the bench at the dragon table. She's the girl who {dracheVonOdette:told you the legend|explained the rule to you}. #sprecher:erzaehler
I'm Tilly. I {dracheVonOdette:told you about the dragon|explained the dragon to you}, so now you have to play me. #sprecher:tilly #stimmung:froh
-> tilly_angebot

=== tilly_angebot ===
{~I always bring the dragon in right away. Why wait?|My brother says I play too wild. My brother always loses.|If I win, I get to hold the scale.} #sprecher:tilly #stimmung:laechelt
+ [Sit down and play]
    {lehreDracheOffen: -> lehre_tilly}
    ~ beginnePartie("summitCity.dracheTilly")
    -> END
+ [“Later.”]
    -> END

=== tilly_danach ===
{lehrpartieGespielt: -> lehre_tilly_danach}
{ausgangSummitCityDracheTilly:
- "sieg":
    {siegeSummitCityDracheTilly == 1:
        Tilly folds her arms. #sprecher:erzaehler
        That was just practice. Now the real one. #sprecher:tilly #stimmung:ueberrascht
    - else:
        Tilly sighs loudly. #sprecher:erzaehler
        The dragon likes you better than me. #sprecher:tilly #stimmung:neutral
    }
- "remis":
    A draw! That brings luck for the whole year. For both of us. #sprecher:tilly #stimmung:froh
- else:
    Tilly hops off the bench. #sprecher:erzaehler
    I won! I'm telling everyone. #sprecher:tilly #stimmung:lacht
}
+ [“One more.”]
    ~ beginnePartie("summitCity.dracheTilly")
    -> END
+ [“Thanks, Tilly.”]
    -> END

// ---------------------------------------------------------------- Emmett

=== emmett ===
{emmettGetroffen: -> emmett_angebot}
~ emmettGetroffen = true
A broad old man in a flat cap sits at the dragon table, polishing the dragon piece on his sleeve. #sprecher:erzaehler
Emmett Bramwell. Forty years in the mine, and nobody down there ever saw a dragon. #sprecher:emmettBramwell #stimmung:lacht
But we tell the story anyway. It led the people out of the mountain when the lights went out. #sprecher:emmettBramwell #stimmung:nachdenklich
{not abschiedGesehen:
    A man who doesn't believe the legend and tells it anyway. I like him. #sprecher:ambrose #stimmung:laechelt
}
-> emmett_angebot

=== emmett_angebot ===
{~A game? I play slowly. Rush in a mine and you never find the way out.|I bring the dragon in late. Then I know where it has to go.|Sit down. The bench holds us both.} #sprecher:emmettBramwell #stimmung:laechelt
+ [Sit down and play]
    {lehreDracheOffen: -> lehre_emmett}
    ~ beginnePartie("summitCity.dracheEmmett")
    -> END
+ [“Later.”]
    -> END

=== emmett_danach ===
{lehrpartieGespielt: -> lehre_emmett_danach}
{ausgangSummitCityDracheEmmett:
- "sieg":
    {siegeSummitCityDracheEmmett == 1:
        Emmett takes off his cap and lays it on the board. #sprecher:erzaehler
        That's what we do here when someone played well. #sprecher:emmettBramwell #stimmung:froh
    - else:
        You again. I'm staying put anyway. The bench is comfortable. #sprecher:emmettBramwell #stimmung:lacht
    }
- "remis":
    A draw. Two miners who both made it out again. #sprecher:emmettBramwell #stimmung:laechelt
- else:
    Emmett strokes his mustache. #sprecher:erzaehler
    You brought the dragon in before you knew where to put it. #sprecher:emmettBramwell #stimmung:laechelt
}
+ [“One more.”]
    ~ beginnePartie("summitCity.dracheEmmett")
    -> END
+ [“Thanks, Emmett.”]
    -> END

// ---------------------------------------------------------------- Ines

=== ines ===
{inesGetroffen: -> ines_angebot}
~ inesGetroffen = true
A woman in a cable car uniform jacket sits down at the dragon table and pushes her conductor's cap back. #sprecher:erzaehler
Ines. All day I take people up and down. In the evening I want someone else to do the moving. #sprecher:inesHarrow #stimmung:laechelt
-> ines_angebot

=== ines_angebot ===
{~A game before the last gondola?|I play fast. The gondola doesn't wait either.|Sol said you're good. Sol rarely says that.} #sprecher:inesHarrow #stimmung:neutral
+ [Sit down and play]
    {lehreDracheOffen: -> lehre_ines}
    ~ beginnePartie("summitCity.dracheInes")
    -> END
+ [“Later.”]
    -> END

=== ines_danach ===
{lehrpartieGespielt: -> lehre_ines_danach}
{ausgangSummitCityDracheInes:
- "sieg":
    {siegeSummitCityDracheInes == 1:
        Ines stares at the board, then gives a short laugh. #sprecher:erzaehler
        Fine. I'm telling Sol, and she won't believe it. #sprecher:inesHarrow #stimmung:ueberrascht
    - else:
        Again. I should play more and ride the gondola less. #sprecher:inesHarrow #stimmung:lacht
    }
- "remis":
    A draw. The gondola is hanging right in the middle. #sprecher:inesHarrow #stimmung:laechelt
- else:
    Ines stands and buttons her jacket. #sprecher:erzaehler
    You were one move late. In a gondola that's a whole ride. #sprecher:inesHarrow #stimmung:laechelt
}
+ [“One more.”]
    ~ beginnePartie("summitCity.dracheInes")
    -> END
+ [“Thanks, Ines.”]
    -> END

// ---------------------------------------------------------------- Sol nach dem Fest

=== sol_danach ===
{lehrpartieGespielt: -> lehre_solfels_danach}
{ausgangSummitCityDracheSol:
- "sieg":
    {siegeSummitCityDracheSol == 1:
        Sol whistles through her teeth. #sprecher:erzaehler
        At the festival they'd have given you the lantern for that. #sprecher:sol #stimmung:lacht
    - else:
        Again. The dragon just flies better for you. #sprecher:sol #stimmung:laechelt
    }
- "remis":
    A draw with the dragon. That brings luck for the next climb. #sprecher:sol #stimmung:laechelt
- else:
    Sol pockets the dragon again. #sprecher:erzaehler
    Brought in too early. Like at the festival. #sprecher:sol #stimmung:laechelt
}
+ [“One more with the dragon.”]
    ~ beginnePartie("summitCity.dracheSol")
    -> END
+ [“Thanks, Sol.”]
    -> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_solfels_danach ===
{lehrpartieAusgang:
- "sieg": You reached the top. The dragon likes you. #sprecher:sol #stimmung:froh
- "remis": A draw on the easy trail. The steep one's still ahead. #sprecher:sol #stimmung:laechelt
- "abgebrochen":
    ~ lehreDracheOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:sol #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":You turned back. On a mountain, that's never wrong.|Even the easy trail has rocks. Don't bring the dragon out too early.} #sprecher:sol #stimmung:nachdenklich
}
And now a real one? #sprecher:sol #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("summitCity.dracheSol")
    -> END
+ [“Not now.”]
    -> END

=== lehre_tilly ===
You're new, so I'm not allowed to try to win right away. We'll just practice, and it doesn't count. #sprecher:tilly #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreDracheOffen = false
    ~ beginneLehrpartie("summitCity.dracheTilly")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreDracheOffen = false
    ~ beginnePartie("summitCity.dracheTilly")
    -> END

=== lehre_tilly_danach ===
{lehrpartieAusgang:
- "sieg": We practiced! And you won. I taught you that. #sprecher:tilly #stimmung:froh
- "remis": A draw in practice. Does that bring luck too? #sprecher:tilly #stimmung:laechelt
- "abgebrochen":
    ~ lehreDracheOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:tilly #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":You're stopping? But I was being extra nice!|I wasn't even trying to win! Honest!} #sprecher:tilly #stimmung:nachdenklich
}
Ready for one that counts? #sprecher:tilly #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("summitCity.dracheTilly")
    -> END
+ [“Not now.”]
    -> END

=== lehre_emmett ===
Nobody goes into the mine alone on their first day. I'll walk ahead slowly, and it doesn't count. #sprecher:emmettBramwell #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreDracheOffen = false
    ~ beginneLehrpartie("summitCity.dracheEmmett")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreDracheOffen = false
    ~ beginnePartie("summitCity.dracheEmmett")
    -> END

=== lehre_emmett_danach ===
{lehrpartieAusgang:
- "sieg": You found the way out. Well done. #sprecher:emmettBramwell #stimmung:froh
- "remis": A draw. Both of us back in daylight. #sprecher:emmettBramwell #stimmung:laechelt
- "abgebrochen":
    ~ lehreDracheOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:emmettBramwell #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Back to the daylight? That's fine too. The mine will still be there.|Wrong turn. Next time you'll know the tunnel.} #sprecher:emmettBramwell #stimmung:nachdenklich
}
Now for real? #sprecher:emmettBramwell #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("summitCity.dracheEmmett")
    -> END
+ [“Not now.”]
    -> END

=== lehre_ines ===
The first ride is free. I'll go slowly, and it doesn't count. #sprecher:inesHarrow #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreDracheOffen = false
    ~ beginneLehrpartie("summitCity.dracheInes")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreDracheOffen = false
    ~ beginnePartie("summitCity.dracheInes")
    -> END

=== lehre_ines_danach ===
{lehrpartieAusgang:
- "sieg": We're at the top. Please step out. Nice ride! #sprecher:inesHarrow #stimmung:froh
- "remis": A draw. Halfway up, nice view. #sprecher:inesHarrow #stimmung:laechelt
- "abgebrochen":
    ~ lehreDracheOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:inesHarrow #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Getting off early? You can only do that on the practice ride.|You stayed at the bottom, and I was going slowly. Keep your dragon ready.} #sprecher:inesHarrow #stimmung:nachdenklich
}
And now a real one? #sprecher:inesHarrow #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("summitCity.dracheInes")
    -> END
+ [“Not now.”]
    -> END
