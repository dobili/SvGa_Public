// Pflichtpartien gegen die Rätselsteller der Clubs ab Akt 3 (Wunsch des Autors 14.12.2026): Nach ihrer
// Aufgabenreihe muss {held} beide Rätselsteller in einer vollen Partie schlagen, bevor der Clubchef
// spielt (quests.json: Schritt nach der Reihe, Ausgang nur Sieg). Hier die Rückmeldungen nach der
// Partie (begegnungen.json `danach`); das Angebot steht im Dialog der Figur (X_partie in der
// Clubdatei). Nach dem Sieg nennt die Figur das nächste Ziel (Hauptweg ohne Pfeil, R43).

EXTERNAL beginnePartie(begegnung)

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
    Achtundsechzig Prozent. Du warst zu schnell im Mittelspiel. #sprecher:theo #stimmung:nachdenklich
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
- else:
    Die dritte Falle hast du nicht gesehen. Die sieht fast keiner. #sprecher:nova #stimmung:laechelt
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
- else:
    Mein Angriff kam durch. Diesmal. #sprecher:remy #stimmung:laechelt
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
    Der war besser als meiner. Dann spielt Miss Odile mit dir um die Nadel, hier in der Turnhalle. #sprecher:lou #stimmung:laechelt
    -> END
- "remis":
    Remis. Zwei gute Läufer, keiner gibt nach. #sprecher:lou #stimmung:laechelt
- else:
    Dein Läufer stand hinter den eigenen Bauern. Das kennst du doch. #sprecher:lou #stimmung:nachdenklich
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
    Das Opfer hab ich nicht kommen sehen. Jetzt Dot, sie sitzt hinten in der Garage. #sprecher:tomas #stimmung:ueberrascht
    -> END
- "remis":
    Remis. Meine Verteidigung hält, dein Angriff auch. #sprecher:tomas #stimmung:laechelt
- else:
    Du hast geopfert, aber nicht nachgerechnet. Mira sagt das auch immer zu mir. #sprecher:tomas #stimmung:laechelt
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
    Du hast das Endspiel gewonnen, bevor ich es gemerkt hab. Jetzt Haraldsen, hier in der Hütte. #sprecher:kit #stimmung:froh
    -> END
- "remis":
    Remis. Die Könige stehen sich gegenüber, keiner kommt vorbei. #sprecher:kit #stimmung:nachdenklich
- else:
    Mein Bauer war schneller. Zähl die Felder, bevor du läufst. #sprecher:kit #stimmung:laechelt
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
    Der Turm gehört hinter den Freibauern, und du hast ihn hingestellt. Ward wartet am Kamin. #sprecher:haraldsen #stimmung:lacht
    -> END
- "remis":
    Remis. Turmendspiele sind immer remis, sagt man hier. Fast immer. #sprecher:haraldsen #stimmung:laechelt
- else:
    Dein Turm stand vor dem Bauern statt dahinter. Noch mal? #sprecher:haraldsen #stimmung:laechelt
}
+ [„Noch eine.“]
    ~ beginnePartie("summitCity.haraldsenPartie")
    -> END
+ [„Später.“]
    -> END
