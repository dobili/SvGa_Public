// Steintisch bei den Felstürmen am Abend (englische Fassung von de/hochebene-steintisch.ink;
// Aufbau, Variablen und Begegnungen wie dort beschrieben).

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreFalkeUndBisonOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR held = "You"
VAR rafeGetroffen = false
VAR nitaGetroffen = false
// Setzt die Hülle nach den Partien (R42).
VAR ausgangHochebeneFalkeRafe = ""
VAR siegeHochebeneFalkeRafe = 0
VAR ausgangHochebeneFalkeJoss = ""
VAR siegeHochebeneFalkeJoss = 0
VAR ausgangHochebeneFalkeNita = ""
VAR siegeHochebeneFalkeNita = 0
VAR abschiedGesehen = false

// ---------------------------------------------------------------- Rafe

=== rafe ===
{rafeGetroffen: -> rafe_angebot}
~ rafeGetroffen = true
A boy in a hoodie slouches in a camping chair by the stone table, headphones around his neck. #sprecher:erzaehler
So it's you. Kira said you know the falcon now. #sprecher:rafeVell #stimmung:neutral
Rafe. I'm the cousin who needed a year. She tells everyone. #sprecher:rafeVell #stimmung:lacht
-> rafe_angebot

=== rafe_angebot ===
{~A quick one? I've only got until my mom calls.|I'll bring the bison in later this time. Maybe.|Loser packs up the pieces.} #sprecher:rafeVell #stimmung:laechelt
+ [Sit down and play]
    {lehreFalkeUndBisonOffen: -> lehre_rafe}
    ~ beginnePartie("hochebene.falkeRafe")
    -> END
+ [“Later.”]
    -> END

=== rafe_danach ===
{lehrpartieGespielt: -> lehre_rafe_danach}
{ausgangHochebeneFalkeRafe:
- "sieg":
    {siegeHochebeneFalkeRafe == 1:
        Rafe pulls his hood over his head. #sprecher:erzaehler
        Don't tell Kira. #sprecher:rafeVell #stimmung:ueberrascht
    - else:
        Again. I'll pack up, I know. #sprecher:rafeVell #stimmung:neutral
    }
- "remis":
    A draw. That counts as a win for me. #sprecher:rafeVell #stimmung:lacht
- else:
    Rafe grins. #sprecher:erzaehler
    See? A year, but then properly. #sprecher:rafeVell #stimmung:lacht
}
+ [“One more.”]
    ~ beginnePartie("hochebene.falkeRafe")
    -> END
+ [“Thanks, Rafe.”]
    -> END

// ---------------------------------------------------------------- Joss am Abend

// Einstieg am Tisch: hochebene.joss_unterwegs (die Uhr stellt Joss hin, sein Dialog bleibt hochebene.joss).
=== joss_danach ===
{lehrpartieGespielt: -> lehre_joss_danach}
{ausgangHochebeneFalkeJoss:
- "sieg":
    {siegeHochebeneFalkeJoss == 1:
        Joss scratches his chin and sets up the position again. #sprecher:erzaehler
        I need to look at that. Not now. Tonight. #sprecher:joss #stimmung:ueberrascht
    - else:
        You again. I should fix less and play more. #sprecher:joss #stimmung:lacht
    }
- "remis":
    A draw. Both engines still running. #sprecher:joss #stimmung:laechelt
- else:
    Joss pats your shoulder. #sprecher:erzaehler
    You were too fast. That's the trouble with engines too. #sprecher:joss #stimmung:laechelt
}
+ [“One more.”]
    ~ beginnePartie("hochebene.falkeJoss")
    -> END
+ [“Thanks, Joss.”]
    -> END

// ---------------------------------------------------------------- Nita

=== nita ===
{nitaGetroffen: -> nita_angebot}
~ nitaGetroffen = true
An older woman in a fleece jacket sits bolt upright at the head of the table. Her reading glasses sit right at the tip of her nose. #sprecher:erzaehler
Nita Vell. Kira says you trapped her bison. Or tried to. #sprecher:nitaVell #stimmung:neutral
Nobody traps mine. At most you lose it. #sprecher:nitaVell #stimmung:laechelt
{not abschiedGesehen:
    The grandmother. Finally someone I'm allowed to be in awe of. #sprecher:ambrose #stimmung:froh
}
-> nita_angebot

=== nita_angebot ===
{~Sit down. I have time. The others are always in a hurry.|My mother carved the falcons. She played better than she carved.|One game. And not as loud as Rafe.} #sprecher:nitaVell #stimmung:neutral
+ [Sit down and play]
    {lehreFalkeUndBisonOffen: -> lehre_nita}
    ~ beginnePartie("hochebene.falkeNita")
    -> END
+ [“Later.”]
    -> END

=== nita_danach ===
{lehrpartieGespielt: -> lehre_nita_danach}
{ausgangHochebeneFalkeNita:
- "sieg":
    {siegeHochebeneFalkeNita == 1:
        Nita takes off her glasses and looks at you for a long time. Then she laughs, for the first time this evening. #sprecher:erzaehler
        Kira! Come here. You have to see this. #sprecher:nitaVell #stimmung:lacht
    - else:
        You again. Either I'm getting old or you're getting good. I'd bet on the second. #sprecher:nitaVell #stimmung:laechelt
    }
- "remis":
    A draw. #sprecher:nitaVell #stimmung:laechelt
    Nita gives a short nod. #sprecher:erzaehler
    That's more than Joss managed this year. #sprecher:nitaVell #stimmung:laechelt
- else:
    Nita puts the pieces back, one by one. #sprecher:erzaehler
    You're thinking about your king. Think about mine. #sprecher:nitaVell #stimmung:neutral
}
+ [“One more.”]
    ~ beginnePartie("hochebene.falkeNita")
    -> END
+ [“Thanks, Nita.”]
    -> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_rafe ===
I know what the first time feels like. Let's play one just to learn. I'll hold back, and it doesn't count. #sprecher:rafeVell #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreFalkeUndBisonOffen = false
    ~ beginneLehrpartie("hochebene.falkeRafe")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreFalkeUndBisonOffen = false
    ~ beginnePartie("hochebene.falkeRafe")
    -> END

=== lehre_rafe_danach ===
{lehrpartieAusgang:
- "sieg": That went faster than it did for me. #sprecher:rafeVell #stimmung:froh
- "remis": A draw. Good enough for practice. #sprecher:rafeVell #stimmung:laechelt
- "abgebrochen":
    ~ lehreFalkeUndBisonOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:rafeVell #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Gave up? I used to do that too. Three times a day.|Honest, I was holding back. Watch out for the jumps.} #sprecher:rafeVell #stimmung:nachdenklich
}
Now for real? #sprecher:rafeVell #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("hochebene.falkeRafe")
    -> END
+ [“Not now.”]
    -> END

=== lehre_joss_danach ===
{lehrpartieAusgang:
- "sieg": Running smoothly. All broken in. #sprecher:joss #stimmung:froh
- "remis": A draw. We didn't lose any oil, so that's good. #sprecher:joss #stimmung:laechelt
- "abgebrochen":
    ~ lehreFalkeUndBisonOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:joss #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Engine off. No problem, it'll start again.|Stalled. Happens to everyone while breaking in.} #sprecher:joss #stimmung:nachdenklich
}
And now a real one? #sprecher:joss #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("hochebene.falkeJoss")
    -> END
+ [“Not now.”]
    -> END

=== lehre_nita ===
You go easy on someone who's learning. Once. It doesn't count. #sprecher:nitaVell #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreFalkeUndBisonOffen = false
    ~ beginneLehrpartie("hochebene.falkeNita")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreFalkeUndBisonOffen = false
    ~ beginnePartie("hochebene.falkeNita")
    -> END

=== lehre_nita_danach ===
{lehrpartieAusgang:
- "sieg": Decent. I did go easy on you, though. #sprecher:nitaVell #stimmung:froh
- "remis": A draw. Not bad for a start. #sprecher:nitaVell #stimmung:laechelt
- "abgebrochen":
    ~ lehreFalkeUndBisonOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:nitaVell #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":You got up too soon. Next time, stay in your seat.|And I even went easy on you. Look at where my pieces jump.} #sprecher:nitaVell #stimmung:nachdenklich
}
Ready for one that counts? #sprecher:nitaVell #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("hochebene.falkeNita")
    -> END
+ [“Not now.”]
    -> END
