// Steintisch bei den Felstürmen am Abend (englische Fassung von de/hochebene-steintisch.ink;
// Aufbau, Variablen und Begegnungen wie dort beschrieben).

EXTERNAL beginnePartie(begegnung)

VAR held = "You"
VAR rafeGetroffen = false
VAR nitaGetroffen = false
VAR jossAbendGetroffen = false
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
A boy in a hoodie leans against the stone table, headphones around his neck. #sprecher:erzaehler
So it's you. Kira said you know the hawk now. #sprecher:rafe #stimmung:neutral
Rafe. I'm the cousin who needed a year. She tells everyone. #sprecher:rafe #stimmung:lacht
-> rafe_angebot

=== rafe_angebot ===
{~A quick one? I've only got until my mom calls.|I'll bring the bison in later this time. Maybe.|Loser packs up the pieces.} #sprecher:rafe #stimmung:laechelt
+ [Sit down and play]
    ~ beginnePartie("hochebene.falkeRafe")
    -> END
+ [“Later.”]
    -> END

=== rafe_danach ===
{ausgangHochebeneFalkeRafe:
- "sieg":
    {siegeHochebeneFalkeRafe == 1:
        Rafe pulls his hood over his head. Don't tell Kira. #sprecher:rafe #stimmung:ueberrascht
    - else:
        Again. I'll pack up, I know. #sprecher:rafe #stimmung:neutral
    }
- "remis":
    A draw. That counts as a win for me. #sprecher:rafe #stimmung:lacht
- else:
    Rafe grins. See? A year, but then properly. #sprecher:rafe #stimmung:lacht
}
+ [“One more.”]
    ~ beginnePartie("hochebene.falkeRafe")
    -> END
+ [“Thanks, Rafe.”]
    -> END

// ---------------------------------------------------------------- Joss am Abend

=== joss_abend ===
{jossAbendGetroffen: -> joss_angebot}
~ jossAbendGetroffen = true
Joss sits at the stone table, hands freshly scrubbed. Only under his nails is there still oil. #sprecher:erzaehler
Done for the day. The bus runs, the heating heats, now I play. #sprecher:joss #stimmung:laechelt
-> joss_angebot

=== joss_angebot ===
{~I play the way I fix things: slowly, and afterwards it holds.|The bison is a tractor. You just have to get it into the right gear.|One game, then I still have to check on the school bus.} #sprecher:joss #stimmung:laechelt
+ [Sit down and play]
    ~ beginnePartie("hochebene.falkeJoss")
    -> END
+ [“Later.”]
    -> END

=== joss_danach ===
{ausgangHochebeneFalkeJoss:
- "sieg":
    {siegeHochebeneFalkeJoss == 1:
        Joss scratches his chin and sets up the position again. I need to look at that. Not now. Tonight. #sprecher:joss #stimmung:ueberrascht
    - else:
        You again. I should fix less and play more. #sprecher:joss #stimmung:lacht
    }
- "remis":
    A draw. Both engines still running. #sprecher:joss #stimmung:laechelt
- else:
    Joss pats your shoulder. You were too fast. That's the trouble with engines too. #sprecher:joss #stimmung:laechelt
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
An older woman in a fleece jacket sits bolt upright at the head of the table. Her reading glasses hang on a chain. #sprecher:erzaehler
Nita Vell. Kira says you trapped her bison. Or tried to. #sprecher:nita #stimmung:neutral
Nobody traps mine. At most you lose it. #sprecher:nita #stimmung:laechelt
{not abschiedGesehen:
    The grandmother. Finally someone I'm allowed to be in awe of. #sprecher:ambrose #stimmung:froh
}
-> nita_angebot

=== nita_angebot ===
{~Sit down. I have time. The others are always in a hurry.|My mother carved the hawks. She played better than she carved.|One game. And not as loud as Rafe.} #sprecher:nita #stimmung:neutral
+ [Sit down and play]
    ~ beginnePartie("hochebene.falkeNita")
    -> END
+ [“Later.”]
    -> END

=== nita_danach ===
{ausgangHochebeneFalkeNita:
- "sieg":
    {siegeHochebeneFalkeNita == 1:
        Nita takes off her glasses and looks at you for a long time. Then she laughs, for the first time this evening. #sprecher:erzaehler
        Kira! Come here. You have to see this. #sprecher:nita #stimmung:lacht
    - else:
        You again. Either I'm getting old or you're getting good. I'd bet on the second. #sprecher:nita #stimmung:laechelt
    }
- "remis":
    A draw. Nita gives a short nod. That's more than Joss managed this year. #sprecher:nita #stimmung:laechelt
- else:
    Nita puts the pieces back, one by one. You're thinking about your king. Think about mine. #sprecher:nita #stimmung:neutral
}
+ [“One more.”]
    ~ beginnePartie("hochebene.falkeNita")
    -> END
+ [“Thanks, Nita.”]
    -> END
