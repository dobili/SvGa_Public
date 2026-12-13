// Steintisch bei den Felstürmen am Abend (Akt 4, Hochebene; Wunsch des Autors 13.12.2026):
// „Falke und Bison“ soll nach der ersten Partie gegen Kira nicht vorbei sein. Abends kommt die
// Familie Vell an den Steintisch, jeder wiederholbar und verschieden stark um die Stärke des
// Spielers (gegner.json, staerke „aktuell“ mit Versatz): Rafe −300, Kira −100 (hochebene.ink),
// Joss 0, Nita +100 (nach unten geschoben, weil Schachspieler die Märchenfiguren anfangs kaum
// kennen; Empfehlung des App-Hauptchats 13.12.2026).
//
// Leitplanken wie in hochebene.ink (O5, Q21-1): Menschen von heute mit Berufen, Humor und eigener
// Meinung; die Herkunft des Spiels ist Familiengeschichte, kein heiliges Wissen.
//
// Figuren: Rafe Vell (16, Kiras Cousin), Nita Vell (Kiras Oma), Joss Vell (Mechaniker, tagsüber in
// der Werkstatt, hochebene.joss). Kira nennt den Abend nach ihrer ersten Partie (kira_danach).
// Begegnungen: hochebene.falkeRafe, hochebene.falkeJoss, hochebene.falkeNita (Variante
// falkeUndBison); die Hülle setzt ausgang…, siege… und partien… (regeln/dialogvariablen.ts).
// Einstiege wie in orte.json: rafe, joss_abend, nita. Belohnung: keine Münzen (Wirtschaft),
// nur beim ersten Sieg eine eigene Zeile.

EXTERNAL beginnePartie(begegnung)

VAR held = "Du"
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
// Aus capital-arena-aussen.ink: Nach dem Abschied spricht Ambrose nicht mehr (Q21-5). Nur gelesen.
VAR abschiedGesehen = false

// ---------------------------------------------------------------- Rafe

=== rafe ===
{rafeGetroffen: -> rafe_angebot}
~ rafeGetroffen = true
Ein Junge in Kapuzenpulli lehnt am Steintisch, die Kopfhörer um den Hals. #sprecher:erzaehler
Du bist das also. Kira hat erzählt, dass du den Falken jetzt kennst. #sprecher:rafe #stimmung:neutral
Rafe. Ich bin der Cousin, der ein Jahr gebraucht hat. Das erzählt sie jedem. #sprecher:rafe #stimmung:lacht
-> rafe_angebot

=== rafe_angebot ===
{~Eine schnelle? Ich hab nur Zeit, bis meine Mutter anruft.|Ich setz den Bison diesmal später ein. Vielleicht.|Wer verliert, räumt die Figuren weg.} #sprecher:rafe #stimmung:laechelt
+ [Hinsetzen und spielen]
    ~ beginnePartie("hochebene.falkeRafe")
    -> END
+ [„Später.“]
    -> END

=== rafe_danach ===
{ausgangHochebeneFalkeRafe:
- "sieg":
    {siegeHochebeneFalkeRafe == 1:
        Rafe zieht die Kapuze über den Kopf. Sag es nicht Kira. #sprecher:rafe #stimmung:ueberrascht
    - else:
        Schon wieder. Ich räum weg, ich weiß. #sprecher:rafe #stimmung:neutral
    }
- "remis":
    Remis. Das zählt für mich als Sieg. #sprecher:rafe #stimmung:lacht
- else:
    Rafe grinst. Siehst du? Ein Jahr, aber dann richtig. #sprecher:rafe #stimmung:lacht
}
+ [„Noch eine.“]
    ~ beginnePartie("hochebene.falkeRafe")
    -> END
+ [„Danke, Rafe.“]
    -> END

// ---------------------------------------------------------------- Joss am Abend

=== joss_abend ===
{jossAbendGetroffen: -> joss_angebot}
~ jossAbendGetroffen = true
Joss sitzt am Steintisch, die Hände frisch geschrubbt. Nur unter den Nägeln ist noch Öl. #sprecher:erzaehler
Feierabend. Der Bus fährt, die Heizung heizt, jetzt spiele ich. #sprecher:joss #stimmung:laechelt
-> joss_angebot

=== joss_angebot ===
{~Ich spiele wie ich schraube: langsam, und hinterher hält es.|Der Bison ist ein Traktor. Man muss ihn nur in den richtigen Gang bringen.|Eine Partie, dann muss ich noch nach dem Schulbus sehen.} #sprecher:joss #stimmung:laechelt
+ [Hinsetzen und spielen]
    ~ beginnePartie("hochebene.falkeJoss")
    -> END
+ [„Später.“]
    -> END

=== joss_danach ===
{ausgangHochebeneFalkeJoss:
- "sieg":
    {siegeHochebeneFalkeJoss == 1:
        Joss kratzt sich am Kinn und baut die Stellung noch einmal auf. Das muss ich mir ansehen. Nicht jetzt. Heute Nacht. #sprecher:joss #stimmung:ueberrascht
    - else:
        Wieder du. Ich sollte weniger schrauben und mehr spielen. #sprecher:joss #stimmung:lacht
    }
- "remis":
    Remis. Beide Motoren laufen noch. #sprecher:joss #stimmung:laechelt
- else:
    Joss klopft dir auf die Schulter. Du warst zu schnell. Das ist bei Motoren auch das Problem. #sprecher:joss #stimmung:laechelt
}
+ [„Noch eine.“]
    ~ beginnePartie("hochebene.falkeJoss")
    -> END
+ [„Danke, Joss.“]
    -> END

// ---------------------------------------------------------------- Nita

=== nita ===
{nitaGetroffen: -> nita_angebot}
~ nitaGetroffen = true
Eine ältere Frau in Fleecejacke sitzt kerzengerade am Kopfende. Ihre Lesebrille hängt an einer Kette. #sprecher:erzaehler
Nita Vell. Kira sagt, du hast ihren Bison gefangen. Oder es versucht. #sprecher:nita #stimmung:neutral
Bei mir fängt man ihn nicht. Bei mir verliert man ihn höchstens. #sprecher:nita #stimmung:laechelt
{not abschiedGesehen:
    Die Großmutter. Endlich jemand, vor dem ich Respekt haben darf. #sprecher:ambrose #stimmung:froh
}
-> nita_angebot

=== nita_angebot ===
{~Setz dich. Ich habe Zeit. Die anderen haben es immer eilig.|Meine Mutter hat die Falken geschnitzt. Gespielt hat sie besser, als sie geschnitzt hat.|Eine Partie. Und nicht so laut wie Rafe.} #sprecher:nita #stimmung:neutral
+ [Hinsetzen und spielen]
    ~ beginnePartie("hochebene.falkeNita")
    -> END
+ [„Später.“]
    -> END

=== nita_danach ===
{ausgangHochebeneFalkeNita:
- "sieg":
    {siegeHochebeneFalkeNita == 1:
        Nita nimmt die Brille ab und sieht dich lange an. Dann lacht sie, zum ersten Mal an diesem Abend. #sprecher:erzaehler
        Kira! Komm her. Das musst du dir ansehen. #sprecher:nita #stimmung:lacht
    - else:
        Noch einmal du. Ich werde alt, oder du wirst gut. Ich tippe auf das Zweite. #sprecher:nita #stimmung:laechelt
    }
- "remis":
    Remis. Nita nickt knapp. Das ist mehr, als Joss in diesem Jahr geschafft hat. #sprecher:nita #stimmung:laechelt
- else:
    Nita stellt die Figuren zurück, eine nach der anderen. Du denkst an deinen König. Denk an meinen. #sprecher:nita #stimmung:neutral
}
+ [„Noch eine.“]
    ~ beginnePartie("hochebene.falkeNita")
    -> END
+ [„Danke, Nita.“]
    -> END
