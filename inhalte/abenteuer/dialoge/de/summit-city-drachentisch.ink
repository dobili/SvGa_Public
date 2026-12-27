// Drachentisch am Brunnen von Summit City (Akt 4; Wunsch des Autors 13.12.2026): Nach der ersten
// Festpartie gegen Sol (summit-city-aussen.ink, drachenfest_wahl) bleibt ein Brett mit dem Drachen
// am Brunnen stehen, die Festwoche über. Über den Tag kommen andere und bieten Partien an, jede
// wiederholbar und verschieden stark um die Stärke des Spielers (gegner.json, staerke „aktuell“
// mit Versatz, nach unten geschoben, Empfehlung des App-Hauptchats 13.12.2026): Tilly −300
// vormittags, Sol −50 (am Fest summit-city-aussen.sol_fest, danach auf dem Gipfelfelsen, sol_danach),
// Emmett 0 nachmittags, Ines +100
// abends (Tagesablauf in tagesablaeufe.json).
//
// Figuren: Tilly (9, das Mädchen, das vor dem Fest die Regel erklärt, drachenfest_regel), Emmett
// Bramwell (Bergmann im Ruhestand, kennt die Sage vom Drachen), Ines Harrow (Schaffnerin der
// Seilbahn, kommt nach der Schicht).
// Begegnungen: summitCity.dracheTilly, summitCity.dracheEmmett, summitCity.dracheInes (Variante
// drache); die Hülle setzt ausgang…, siege… und partien… (regeln/dialogvariablen.ts).
// Einstiege wie in orte.json: tilly, emmett, ines. Belohnung: keine Münzen (Wirtschaft), nur beim
// ersten Sieg eine eigene Zeile.

EXTERNAL beginnePartie(begegnung)

VAR held = "Du"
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
// Aus capital-arena-aussen.ink: Nach dem Abschied spricht Ambrose nicht mehr (Q21-5). Nur gelesen.
VAR abschiedGesehen = false

// ---------------------------------------------------------------- Tilly

=== tilly ===
{tillyGetroffen: -> tilly_angebot}
~ tillyGetroffen = true
Am Drachentisch kniet ein Mädchen in Gummistiefeln auf der Bank. Es ist das Mädchen, das dir {dracheVonOdette:die Sage erzählt|die Regel erklärt} hat. #sprecher:erzaehler
Ich bin Tilly. Ich hab dir {dracheVonOdette:vom Drachen erzählt|den Drachen erklärt}, also musst du jetzt gegen mich spielen. #sprecher:tilly #stimmung:froh
-> tilly_angebot

=== tilly_angebot ===
{~Ich hol den Drachen immer gleich. Wozu warten?|Mein Bruder sagt, ich spiele zu wild. Mein Bruder verliert immer.|Wenn ich gewinne, darf ich die Schuppe halten.} #sprecher:tilly #stimmung:laechelt
+ [Hinsetzen und spielen]
    ~ beginnePartie("summitCity.dracheTilly")
    -> END
+ [„Später.“]
    -> END

=== tilly_danach ===
{ausgangSummitCityDracheTilly:
- "sieg":
    {siegeSummitCityDracheTilly == 1:
        Tilly verschränkt die Arme. #sprecher:erzaehler
        Das war nur die Probe. Jetzt die richtige. #sprecher:tilly #stimmung:ueberrascht
    - else:
        Tilly seufzt laut. #sprecher:erzaehler
        Der Drache mag dich lieber als mich. #sprecher:tilly #stimmung:neutral
    }
- "remis":
    Remis! Das bringt Glück für das ganze Jahr. Für uns beide. #sprecher:tilly #stimmung:froh
- else:
    Tilly hüpft von der Bank. #sprecher:erzaehler
    Gewonnen! Ich sag es allen. #sprecher:tilly #stimmung:lacht
}
+ [„Noch eine.“]
    ~ beginnePartie("summitCity.dracheTilly")
    -> END
+ [„Danke, Tilly.“]
    -> END

// ---------------------------------------------------------------- Emmett

=== emmett ===
{emmettGetroffen: -> emmett_angebot}
~ emmettGetroffen = true
Ein breiter alter Mann mit Schiebermütze sitzt am Drachentisch und poliert die Drachenfigur am Ärmel. #sprecher:erzaehler
Emmett Bramwell. Vierzig Jahre im Stollen, und keiner da unten hat je einen Drachen gesehen. #sprecher:emmettBramwell #stimmung:lacht
Aber die Geschichte erzählen wir trotzdem. Er hat die Leute aus dem Berg geführt, als das Licht ausging. #sprecher:emmettBramwell #stimmung:nachdenklich
{not abschiedGesehen:
    Einer, der die Sage nicht glaubt und sie trotzdem erzählt. Das mag ich. #sprecher:ambrose #stimmung:laechelt
}
-> emmett_angebot

=== emmett_angebot ===
{~Eine Partie? Ich spiele langsam. Wer im Stollen eilt, findet den Ausgang nicht.|Den Drachen hole ich spät. Dann weiß ich, wo er hin muss.|Setz dich. Die Bank hält uns beide.} #sprecher:emmettBramwell #stimmung:laechelt
+ [Hinsetzen und spielen]
    ~ beginnePartie("summitCity.dracheEmmett")
    -> END
+ [„Später.“]
    -> END

=== emmett_danach ===
{ausgangSummitCityDracheEmmett:
- "sieg":
    {siegeSummitCityDracheEmmett == 1:
        Emmett nimmt die Mütze ab und legt sie aufs Brett. #sprecher:erzaehler
        So macht man das hier, wenn einer gut war. #sprecher:emmettBramwell #stimmung:froh
    - else:
        Wieder du. Ich bleibe trotzdem sitzen. Die Bank ist bequem. #sprecher:emmettBramwell #stimmung:lacht
    }
- "remis":
    Remis. Zwei Bergleute, die beide wieder rausgekommen sind. #sprecher:emmettBramwell #stimmung:laechelt
- else:
    Emmett streicht über den Schnurrbart. #sprecher:erzaehler
    Du hast den Drachen geholt, bevor du wusstest, wohin mit ihm. #sprecher:emmettBramwell #stimmung:laechelt
}
+ [„Noch eine.“]
    ~ beginnePartie("summitCity.dracheEmmett")
    -> END
+ [„Danke, Emmett.“]
    -> END

// ---------------------------------------------------------------- Ines

=== ines ===
{inesGetroffen: -> ines_angebot}
~ inesGetroffen = true
Eine Frau in der Uniformjacke der Seilbahn setzt sich an den Drachentisch und schiebt die Schaffnermütze in den Nacken. #sprecher:erzaehler
Ines. Ich fahre den ganzen Tag Leute rauf und runter. Abends will ich, dass sich jemand anders bewegt. #sprecher:inesHarrow #stimmung:laechelt
-> ines_angebot

=== ines_angebot ===
{~Eine Partie bis zur letzten Gondel?|Ich spiele schnell. Die Gondel wartet auch nicht.|Sol hat gesagt, du bist gut. Sol sagt das selten.} #sprecher:inesHarrow #stimmung:neutral
+ [Hinsetzen und spielen]
    ~ beginnePartie("summitCity.dracheInes")
    -> END
+ [„Später.“]
    -> END

=== ines_danach ===
{ausgangSummitCityDracheInes:
- "sieg":
    {siegeSummitCityDracheInes == 1:
        Ines starrt aufs Brett und lacht dann kurz. #sprecher:erzaehler
        Gut. Das erzähle ich Sol, und sie wird es nicht glauben. #sprecher:inesHarrow #stimmung:ueberrascht
    - else:
        Schon wieder. Ich sollte mehr spielen und weniger Gondel fahren. #sprecher:inesHarrow #stimmung:lacht
    }
- "remis":
    Remis. Wir sind gleichzeitig oben angekommen. #sprecher:inesHarrow #stimmung:laechelt
- else:
    Ines steht auf und knöpft die Jacke zu. #sprecher:erzaehler
    Du warst einen Zug zu spät. In der Gondel ist das eine ganze Fahrt. #sprecher:inesHarrow #stimmung:laechelt
}
+ [„Noch eine.“]
    ~ beginnePartie("summitCity.dracheInes")
    -> END
+ [„Danke, Ines.“]
    -> END

// ---------------------------------------------------------------- Sol nach dem Fest

// Nach dem Fest steht Sol wieder auf dem Gipfelfelsen und bietet die Drachenpartie dort an
// (summit-city-aussen.ink, Wahl mit drachenfestVorbei; Begegnung summitCity.dracheSol).
=== sol_danach ===
{ausgangSummitCityDracheSol:
- "sieg":
    {siegeSummitCityDracheSol == 1:
        Sol pfeift durch die Zähne. #sprecher:erzaehler
        Am Fest hätten sie dir jetzt die Laterne geschenkt. #sprecher:sol #stimmung:lacht
    - else:
        Schon wieder. Der Drache fliegt bei dir einfach besser. #sprecher:sol #stimmung:laechelt
    }
- "remis":
    Remis mit dem Drachen. Das bringt Glück für die nächste Tour. #sprecher:sol #stimmung:laechelt
- else:
    Sol steckt den Drachen wieder ein. #sprecher:erzaehler
    Zu früh geholt. Wie am Fest. #sprecher:sol #stimmung:laechelt
}
+ [„Noch eine mit dem Drachen.“]
    ~ beginnePartie("summitCity.dracheSol")
    -> END
+ [„Danke, Sol.“]
    -> END
