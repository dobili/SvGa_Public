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
// Einstiege wie in orte.json: rafe, nita; Joss über hochebene.joss ({not amplatz: -> joss_unterwegs}). Belohnung: keine Münzen (Wirtschaft),
// nur beim ersten Sieg eine eigene Zeile.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreFalkeUndBisonOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR held = "Du"
VAR rafeGetroffen = false
VAR nitaGetroffen = false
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
Ein Junge in Kapuzenpulli hängt im Campingstuhl am Steintisch, die Kopfhörer um den Hals. #sprecher:erzaehler
Du bist das also. Kira hat erzählt, dass du den Falken jetzt kennst. #sprecher:rafeVell #stimmung:neutral
Rafe. Ich bin der Cousin, der ein Jahr gebraucht hat. Das erzählt sie jedem. #sprecher:rafeVell #stimmung:lacht
-> rafe_angebot

=== rafe_angebot ===
{~Eine schnelle? Ich hab nur Zeit, bis meine Mutter anruft.|Ich setz den Bison diesmal später ein. Vielleicht.|Wer verliert, räumt die Figuren weg.} #sprecher:rafeVell #stimmung:laechelt
+ [Hinsetzen und spielen]
    {lehreFalkeUndBisonOffen: -> lehre_rafe}
    ~ beginnePartie("hochebene.falkeRafe")
    -> END
+ [„Später.“]
    -> END

=== rafe_danach ===
{lehrpartieGespielt: -> lehre_rafe_danach}
{ausgangHochebeneFalkeRafe:
- "sieg":
    {siegeHochebeneFalkeRafe == 1:
        Rafe zieht die Kapuze über den Kopf. #sprecher:erzaehler
        Sag es nicht Kira. #sprecher:rafeVell #stimmung:ueberrascht
    - else:
        Schon wieder. Ich räum weg, ich weiß. #sprecher:rafeVell #stimmung:neutral
    }
- "remis":
    Remis. Das zählt für mich als Sieg. #sprecher:rafeVell #stimmung:lacht
- else:
    Rafe grinst. #sprecher:erzaehler
    Siehst du? Ein Jahr, aber dann richtig. #sprecher:rafeVell #stimmung:lacht
}
+ [„Noch eine.“]
    ~ beginnePartie("hochebene.falkeRafe")
    -> END
+ [„Danke, Rafe.“]
    -> END

// ---------------------------------------------------------------- Joss am Abend

// Einstieg am Tisch: hochebene.joss_unterwegs (die Uhr stellt Joss hin, sein Dialog bleibt hochebene.joss).
=== joss_danach ===
{lehrpartieGespielt: -> lehre_joss_danach}
{ausgangHochebeneFalkeJoss:
- "sieg":
    {siegeHochebeneFalkeJoss == 1:
        Joss kratzt sich am Kinn und baut die Stellung noch einmal auf. #sprecher:erzaehler
        Das muss ich mir ansehen. Nicht jetzt. Heute Nacht. #sprecher:joss #stimmung:ueberrascht
    - else:
        Wieder du. Ich sollte weniger schrauben und mehr spielen. #sprecher:joss #stimmung:lacht
    }
- "remis":
    Remis. Beide Motoren laufen noch. #sprecher:joss #stimmung:laechelt
- else:
    Joss klopft dir auf die Schulter. #sprecher:erzaehler
    Du warst zu schnell. Das ist bei Motoren auch das Problem. #sprecher:joss #stimmung:laechelt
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
Eine ältere Frau in Fleecejacke sitzt kerzengerade am Kopfende. Die Lesebrille sitzt ganz vorn auf ihrer Nase. #sprecher:erzaehler
Nita Vell. Kira sagt, du hast ihren Bison gefangen. Oder es versucht. #sprecher:nitaVell #stimmung:neutral
Bei mir fängt man ihn nicht. Bei mir verliert man ihn höchstens. #sprecher:nitaVell #stimmung:laechelt
{not abschiedGesehen:
    Die Großmutter. Endlich jemand, vor dem ich Respekt haben darf. #sprecher:ambrose #stimmung:froh
}
-> nita_angebot

=== nita_angebot ===
{~Setz dich. Ich habe Zeit. Die anderen haben es immer eilig.|Meine Mutter hat die Falken geschnitzt. Gespielt hat sie besser, als sie geschnitzt hat.|Eine Partie. Und nicht so laut wie Rafe.} #sprecher:nitaVell #stimmung:neutral
+ [Hinsetzen und spielen]
    {lehreFalkeUndBisonOffen: -> lehre_nita}
    ~ beginnePartie("hochebene.falkeNita")
    -> END
+ [„Später.“]
    -> END

=== nita_danach ===
{lehrpartieGespielt: -> lehre_nita_danach}
{ausgangHochebeneFalkeNita:
- "sieg":
    {siegeHochebeneFalkeNita == 1:
        Nita nimmt die Brille ab und sieht dich lange an. Dann lacht sie, zum ersten Mal an diesem Abend. #sprecher:erzaehler
        Kira! Komm her. Das musst du dir ansehen. #sprecher:nitaVell #stimmung:lacht
    - else:
        Noch einmal du. Ich werde alt, oder du wirst gut. Ich tippe auf das Zweite. #sprecher:nitaVell #stimmung:laechelt
    }
- "remis":
    Remis. #sprecher:nitaVell #stimmung:laechelt
    Nita nickt knapp. #sprecher:erzaehler
    Das ist mehr, als Joss in diesem Jahr geschafft hat. #sprecher:nitaVell #stimmung:laechelt
- else:
    Nita stellt die Figuren zurück, eine nach der anderen. #sprecher:erzaehler
    Du denkst an deinen König. Denk an meinen. #sprecher:nitaVell #stimmung:neutral
}
+ [„Noch eine.“]
    ~ beginnePartie("hochebene.falkeNita")
    -> END
+ [„Danke, Nita.“]
    -> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_rafe ===
Ich weiß, wie sich das erste Mal anfühlt. Eine zum Lernen, ich halt mich zurück. Zählt nicht. #sprecher:rafeVell #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreFalkeUndBisonOffen = false
    ~ beginneLehrpartie("hochebene.falkeRafe")
    -> END
+ [„Gleich richtig.“]
    ~ lehreFalkeUndBisonOffen = false
    ~ beginnePartie("hochebene.falkeRafe")
    -> END

=== lehre_rafe_danach ===
{lehrpartieAusgang:
- "sieg": Ging schneller als bei mir damals. #sprecher:rafeVell #stimmung:froh
- "remis": Remis. Reicht zum Üben. #sprecher:rafeVell #stimmung:laechelt
- "abgebrochen":
    ~ lehreFalkeUndBisonOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:rafeVell #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Aufgegeben? Hab ich damals auch. Dreimal am Tag.|Echt, ich hab mich zurückgehalten. Pass auf die Sprünge auf.} #sprecher:rafeVell #stimmung:nachdenklich
}
Jetzt aber richtig? #sprecher:rafeVell #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("hochebene.falkeRafe")
    -> END
+ [„Nicht jetzt.“]
    -> END

=== lehre_joss_danach ===
{lehrpartieAusgang:
- "sieg": Läuft rund. Eingefahren. #sprecher:joss #stimmung:froh
- "remis": Remis. Kein Öl verloren, das ist gut. #sprecher:joss #stimmung:laechelt
- "abgebrochen":
    ~ lehreFalkeUndBisonOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:joss #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Motor aus. Kein Problem, der springt wieder an.|Abgewürgt. Passiert jedem beim Einfahren.} #sprecher:joss #stimmung:nachdenklich
}
Und jetzt eine richtige? #sprecher:joss #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("hochebene.falkeJoss")
    -> END
+ [„Nicht jetzt.“]
    -> END

=== lehre_nita ===
Wer lernt, den schont man. Einmal. Es zählt nicht. #sprecher:nitaVell #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreFalkeUndBisonOffen = false
    ~ beginneLehrpartie("hochebene.falkeNita")
    -> END
+ [„Gleich richtig.“]
    ~ lehreFalkeUndBisonOffen = false
    ~ beginnePartie("hochebene.falkeNita")
    -> END

=== lehre_nita_danach ===
{lehrpartieAusgang:
- "sieg": Ordentlich. Geschont habe ich dich trotzdem. #sprecher:nitaVell #stimmung:froh
- "remis": Remis. Für den Anfang. #sprecher:nitaVell #stimmung:laechelt
- "abgebrochen":
    ~ lehreFalkeUndBisonOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:nitaVell #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Zu früh aufgestanden. Beim nächsten Mal bleibst du sitzen.|Sogar geschont. Sieh dir an, wohin meine Figuren springen.} #sprecher:nitaVell #stimmung:nachdenklich
}
Bereit für eine, die zählt? #sprecher:nitaVell #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("hochebene.falkeNita")
    -> END
+ [„Nicht jetzt.“]
    -> END
