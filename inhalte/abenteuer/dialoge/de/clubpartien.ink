// Pflichtpartien gegen die Rätselsteller der Clubs ab Akt 3 (Wunsch des Autors 14.12.2026): Nach ihrer
// Aufgabenreihe muss {held} beide Rätselsteller in einer vollen Partie schlagen, bevor der Clubchef
// spielt (quests.json: Schritt nach der Reihe, Ausgang nur Sieg). Hier die Rückmeldungen nach der
// Partie (begegnungen.json `danach`); das Angebot steht im Dialog der Figur (X_partie in der
// Clubdatei). Nach dem Sieg nennt die Figur das nächste Ziel (Hauptweg ohne Pfeil, R43).

EXTERNAL beginnePartie(begegnung)

CONST KURZE_PARTIE = 15
VAR zuegeSummitCityHaraldsenPartie = 0
VAR zuegeSummitCityKitPartie = 0
VAR zuegeDesertSpringsTomasPartie = 0
VAR zuegePortDelacroixLouPartie = 0
VAR zuegePortDelacroixRemyPartie = 0
VAR zuegeSiliconBayNovaPartie = 0
VAR zuegeSiliconBayTheoPartie = 0
// Beim Remis sagt die Figur dazu, dass für den Clubchef nur ein Sieg zählt; nach einem früheren Sieg nicht mehr.
VAR siegeSiliconBayNovaPartie = 0
VAR siegePortDelacroixRemyPartie = 0
VAR siegePortDelacroixLouPartie = 0
VAR siegeDesertSpringsTomasPartie = 0
VAR siegeDesertSpringsDotPartie = 0
VAR siegeSummitCityKitPartie = 0
VAR siegeSummitCityHaraldsenPartie = 0
VAR held = "Du"
VAR ausgangSiliconBayTheoPartie = ""
VAR ausgangSiliconBayNovaPartie = ""
VAR ausgangPortDelacroixRemyPartie = ""
VAR ausgangPortDelacroixLouPartie = ""
VAR ausgangDesertSpringsTomasPartie = ""
VAR ausgangDesertSpringsDotPartie = ""
// Aus desert-springs-garage.ink, hier nur gelesen: Hinweis auf „Dots Partie“ (23.12.2026).
VAR margaretErzaehlt = false
VAR ausgangDesertSpringsDotFernpartie = ""
VAR ausgangSummitCityKitPartie = ""
VAR ausgangSummitCityHaraldsenPartie = ""

// ---------------------------------------------------------------- Theo

=== theo_partie_danach ===
{ausgangSiliconBayTheoPartie:
- "sieg":
    Theo starrt auf seinen Bildschirm. Die Linie ist nach oben gegangen, nicht nach unten. #sprecher:erzaehler
    Das hab ich nicht vorhergesagt. Jetzt Nova, drüben am Ringlicht. #sprecher:theo #stimmung:ueberrascht
    -> END
- "remis":
    Remis. Statistisch korrekt, aber ich will einen Sieger. #sprecher:theo #stimmung:nachdenklich
- else:
    Theo tippt etwas ein. #sprecher:erzaehler
    {zuegeSiliconBayTheoPartie > 0 and zuegeSiliconBayTheoPartie < KURZE_PARTIE:Zu wenig Züge. Damit kann ich nichts messen.|Achtundsechzig Prozent. Du warst zu schnell im Mittelspiel.} #sprecher:theo #stimmung:nachdenklich
}
+ [„Noch eine.“]
    ~ beginnePartie("siliconBay.theoPartie")
    -> END
+ [„Später.“]
    -> END

// ---------------------------------------------------------------- Nova

=== nova_partie_danach ===
{ausgangSiliconBayNovaPartie:
- "sieg":
    Nova lacht, echt diesmal, nicht für die Kamera. #sprecher:erzaehler
    Du bist in keine reingefallen. Dann ist Dr. Lin dran, sie steht an ihrem Schreibtisch. #sprecher:nova #stimmung:froh
    -> END
- "remis":
    Remis. Wir haben uns gegenseitig durchschaut. #sprecher:nova #stimmung:laechelt
    {siegeSiliconBayNovaPartie == 0: Für Dr. Lin musst du mich aber schlagen. #sprecher:nova #stimmung:laechelt}
- else:
    {zuegeSiliconBayNovaPartie > 0 and zuegeSiliconBayNovaPartie < KURZE_PARTIE:Schon vorbei? Ich hatte noch zwei Fallen übrig.|Die dritte Falle hast du nicht gesehen. Die sieht fast keiner.} #sprecher:nova #stimmung:laechelt
}
+ [„Noch eine.“]
    ~ beginnePartie("siliconBay.novaPartie")
    -> END
+ [„Später.“]
    -> END

// ---------------------------------------------------------------- Remy

=== remy_partie_danach ===
{ausgangPortDelacroixRemyPartie:
- "sieg":
    Remy klappt das Brett zu und hält dir die Hand hin. #sprecher:erzaehler
    Mein Angriff ist an deinen Bauern zerbrochen. Jetzt Lou, sie ist meist hier in der Turnhalle. #sprecher:remy #stimmung:laechelt
    -> END
- "remis":
    Remis. Keiner kam durch. #sprecher:remy #stimmung:neutral
    {siegePortDelacroixRemyPartie == 0: Für die Nadel musst du mich aber schlagen. #sprecher:remy #stimmung:laechelt}
- else:
    {zuegePortDelacroixRemyPartie > 0 and zuegePortDelacroixRemyPartie < KURZE_PARTIE:So schnell? Ich hab noch nicht mal Luft geholt.|Mein Angriff kam durch. Diesmal.} #sprecher:remy #stimmung:laechelt
}
+ [„Noch eine.“]
    ~ beginnePartie("portDelacroix.remyPartie")
    -> END
+ [„Später.“]
    -> END

// ---------------------------------------------------------------- Lou

=== lou_partie_danach ===
{ausgangPortDelacroixLouPartie:
- "sieg":
    Lou nickt langsam und schiebt dir ihren guten Läufer hin. #sprecher:erzaehler
    Deiner war besser als meiner. Dann spielt Miss Odile mit dir um die Nadel, hier in der Turnhalle. #sprecher:lou #stimmung:laechelt
    -> END
- "remis":
    Remis. Zwei gute Läufer, keiner gibt nach. #sprecher:lou #stimmung:laechelt
    {siegePortDelacroixLouPartie == 0: Um die Nadel spielst du erst, wenn du mich schlägst. #sprecher:lou #stimmung:laechelt}
- else:
    {zuegePortDelacroixLouPartie > 0 and zuegePortDelacroixLouPartie < KURZE_PARTIE:Schon fertig? Mein Plan fing gerade erst an.|Diesmal ich. Sieh dir an, wo dein Läufer stand. Und ob ihm deine Bauern im Weg waren.} #sprecher:lou #stimmung:nachdenklich
}
+ [„Noch eine.“]
    ~ beginnePartie("portDelacroix.louPartie")
    -> END
+ [„Später.“]
    -> END

// ---------------------------------------------------------------- Tomás

=== tomas_partie_danach ===
{ausgangDesertSpringsTomasPartie:
- "sieg":
    Tomás lehnt sich zurück und pfeift leise. #sprecher:erzaehler
    Das hab ich nicht kommen sehen. Jetzt Dot, sie sitzt hinten in der Garage. #sprecher:tomas #stimmung:ueberrascht
    -> END
- "remis":
    Remis. Meine Verteidigung hält, dein Angriff auch. #sprecher:tomas #stimmung:laechelt
    {siegeDesertSpringsTomasPartie == 0: Mira will aber, dass du gewinnst. #sprecher:tomas #stimmung:laechelt}
- else:
    {zuegeDesertSpringsTomasPartie > 0 and zuegeDesertSpringsTomasPartie < KURZE_PARTIE:Das war nur der Anlasser. Der Motor lief noch gar nicht.|Wer opfert, muss nachrechnen. Mira sagt das auch immer zu mir.} #sprecher:tomas #stimmung:laechelt
}
+ [„Noch eine.“]
    ~ beginnePartie("desertSprings.tomasPartie")
    -> END
+ [„Später.“]
    -> END

// ---------------------------------------------------------------- Dot

=== dot_partie_danach ===
{ausgangDesertSpringsDotPartie:
- "sieg":
    Dot stellt die Teetasse ab und betrachtet die Stellung lange. #sprecher:erzaehler
    Okoro hätte dir die Hand geschüttelt. Dann ist Mira dran, hier in der Garage. #sprecher:dot #stimmung:laechelt
    {margaretErzaehlt and ausgangDesertSpringsDotFernpartie == "": Und Margarets letzte Partie liegt noch auf meinem Steckbrett, Liebes. Frag mich danach, wenn du magst. #sprecher:dot #stimmung:nachdenklich}
    -> END
- "remis":
    Remis. Das ist bei mir schon viel. #sprecher:dot #stimmung:laechelt
    {siegeDesertSpringsDotPartie == 0: Mira will trotzdem einen Sieg sehen. #sprecher:dot #stimmung:laechelt}
- else:
    Gründlich schlägt schnell. Meistens. #sprecher:dot #stimmung:laechelt
}
+ [„Noch eine.“]
    ~ beginnePartie("desertSprings.dotPartie")
    -> END
+ [„Später.“]
    -> END

// ---------------------------------------------------------------- Kit

=== kit_partie_danach ===
{ausgangSummitCityKitPartie:
- "sieg":
    Kit schiebt ihren letzten Bauern zurück in die Schachtel und grinst. #sprecher:erzaehler
    Du hast gewonnen, bevor ich es gemerkt hab. Jetzt Haraldsen, hier in der Hütte. #sprecher:kit #stimmung:froh
    -> END
- "remis":
    Remis. Keiner kommt vorbei. #sprecher:kit #stimmung:nachdenklich
    {siegeSummitCityKitPartie == 0: Ward will aber, dass du gewinnst. #sprecher:kit #stimmung:laechelt}
- else:
    {zuegeSummitCityKitPartie > 0 and zuegeSummitCityKitPartie < KURZE_PARTIE:Diesmal ich. Bis zum Endspiel sind wir gar nicht gekommen.|Diesmal ich. Und im Endspiel: Zähl die Felder, bevor du läufst.} #sprecher:kit #stimmung:laechelt
}
+ [„Noch eine.“]
    ~ beginnePartie("summitCity.kitPartie")
    -> END
+ [„Später.“]
    -> END

// ---------------------------------------------------------------- Haraldsen

=== haraldsen_partie_danach ===
{ausgangSummitCityHaraldsenPartie:
- "sieg":
    Haraldsen lacht laut und klopft auf den Tisch. #sprecher:erzaehler
    Gut gespielt. Und merk dir: Der Turm gehört hinter den Freibauern. Ward wartet am Kamin. #sprecher:haraldsen #stimmung:lacht
    -> END
- "remis":
    Remis. Turmendspiele sind immer remis, sagt man hier. Fast immer. #sprecher:haraldsen #stimmung:laechelt
    {siegeSummitCityHaraldsenPartie == 0: Für Ward musst du mich trotzdem schlagen. #sprecher:haraldsen #stimmung:laechelt}
- else:
    {zuegeSummitCityHaraldsenPartie > 0 and zuegeSummitCityHaraldsenPartie < KURZE_PARTIE:Diesmal ich. Meine Türme sind noch gar nicht warm. Noch mal?|Diesmal ich. Der Turm gehört hinter den Freibauern, nicht davor. Noch mal?} #sprecher:haraldsen #stimmung:laechelt
}
+ [„Noch eine.“]
    ~ beginnePartie("summitCity.haraldsenPartie")
    -> END
+ [„Später.“]
    -> END
