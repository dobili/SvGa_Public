// Pflichtpartien gegen die Rätselsteller (englische Fassung von de/clubpartien.ink).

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
VAR held = "You"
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
    Theo stares at his screen. The line went up, not down. #sprecher:erzaehler
    I didn't predict that. Now Nova, over by the ring light. #sprecher:theo #stimmung:ueberrascht
    -> END
- "remis":
    A draw. Statistically correct, but I want a winner. #sprecher:theo #stimmung:nachdenklich
- else:
    Theo types something in. #sprecher:erzaehler
    {zuegeSiliconBayTheoPartie > 0 and zuegeSiliconBayTheoPartie < KURZE_PARTIE:Not enough moves. I can't measure anything with that.|Sixty-eight percent. You rushed the middlegame.} #sprecher:theo #stimmung:nachdenklich
}
+ [“One more.”]
    ~ beginnePartie("siliconBay.theoPartie")
    -> END
+ [“Later.”]
    -> END

// ---------------------------------------------------------------- Nova

=== nova_partie_danach ===
{ausgangSiliconBayNovaPartie:
- "sieg":
    Nova laughs, for real this time, not for the camera. #sprecher:erzaehler
    You didn't fall for a single one. Then it's Dr. Lin's turn, she's at her desk. #sprecher:nova #stimmung:froh
    -> END
- "remis":
    A draw. We saw through each other. #sprecher:nova #stimmung:laechelt
    {siegeSiliconBayNovaPartie == 0: For Dr. Lin you have to beat me, though. #sprecher:nova #stimmung:laechelt}
- else:
    {zuegeSiliconBayNovaPartie > 0 and zuegeSiliconBayNovaPartie < KURZE_PARTIE:Over already? I still had two traps left.|You missed the third trap. Almost nobody sees that one.} #sprecher:nova #stimmung:laechelt
}
+ [“One more.”]
    ~ beginnePartie("siliconBay.novaPartie")
    -> END
+ [“Later.”]
    -> END

// ---------------------------------------------------------------- Remy

=== remy_partie_danach ===
{ausgangPortDelacroixRemyPartie:
- "sieg":
    Remy folds the board and holds out his hand. #sprecher:erzaehler
    My attack broke on your pawns. Now Lou, she's usually here in the gym. #sprecher:remy #stimmung:laechelt
    -> END
- "remis":
    A draw. Nobody got through. #sprecher:remy #stimmung:neutral
    {siegePortDelacroixRemyPartie == 0: For the pin you have to beat me, though. #sprecher:remy #stimmung:laechelt}
- else:
    {zuegePortDelacroixRemyPartie > 0 and zuegePortDelacroixRemyPartie < KURZE_PARTIE:That fast? I hadn't even taken a breath.|My attack got through. This time.} #sprecher:remy #stimmung:laechelt
}
+ [“One more.”]
    ~ beginnePartie("portDelacroix.remyPartie")
    -> END
+ [“Later.”]
    -> END

// ---------------------------------------------------------------- Lou

=== lou_partie_danach ===
{ausgangPortDelacroixLouPartie:
- "sieg":
    Lou nods slowly and slides her good bishop across to you. #sprecher:erzaehler
    Yours was better than mine. Then Miss Odile will play you for the pin, here in the gym. #sprecher:lou #stimmung:laechelt
    -> END
- "remis":
    A draw. Two good bishops, neither gives way. #sprecher:lou #stimmung:laechelt
    {siegePortDelacroixLouPartie == 0: You'll play for the pin once you beat me. #sprecher:lou #stimmung:laechelt}
- else:
    {zuegePortDelacroixLouPartie > 0 and zuegePortDelacroixLouPartie < KURZE_PARTIE:Done already? My plan was just getting started.|Mine this time. Take a look at where your bishop was. And whether your pawns were in its way.} #sprecher:lou #stimmung:nachdenklich
}
+ [“One more.”]
    ~ beginnePartie("portDelacroix.louPartie")
    -> END
+ [“Later.”]
    -> END

// ---------------------------------------------------------------- Tomás

=== tomas_partie_danach ===
{ausgangDesertSpringsTomasPartie:
- "sieg":
    Tomás leans back and whistles softly. #sprecher:erzaehler
    I didn't see that coming. Now Dot, she's at the back of the garage. #sprecher:tomas #stimmung:ueberrascht
    -> END
- "remis":
    A draw. My defense holds, so does your attack. #sprecher:tomas #stimmung:laechelt
    {siegeDesertSpringsTomasPartie == 0: Mira wants you to win, though. #sprecher:tomas #stimmung:laechelt}
- else:
    {zuegeDesertSpringsTomasPartie > 0 and zuegeDesertSpringsTomasPartie < KURZE_PARTIE:That was just the starter. The engine wasn't even running yet.|If you sacrifice, you have to calculate it through. Mira always tells me that too.} #sprecher:tomas #stimmung:laechelt
}
+ [“One more.”]
    ~ beginnePartie("desertSprings.tomasPartie")
    -> END
+ [“Later.”]
    -> END

// ---------------------------------------------------------------- Dot

=== dot_partie_danach ===
{ausgangDesertSpringsDotPartie:
- "sieg":
    Dot puts her teacup down and studies the position for a long time. #sprecher:erzaehler
    Okoro would have shaken your hand. Then it's Mira's turn, here in the garage. #sprecher:dot #stimmung:laechelt
    {margaretErzaehlt and ausgangDesertSpringsDotFernpartie == "": And Margaret's last game is still on my pegboard, dear. Ask me about it if you like. #sprecher:dot #stimmung:nachdenklich}
    -> END
- "remis":
    A draw. That's a lot, against me. #sprecher:dot #stimmung:laechelt
    {siegeDesertSpringsDotPartie == 0: Mira still wants to see a win. #sprecher:dot #stimmung:laechelt}
- else:
    Thorough beats fast. Usually. #sprecher:dot #stimmung:laechelt
}
+ [“One more.”]
    ~ beginnePartie("desertSprings.dotPartie")
    -> END
+ [“Later.”]
    -> END

// ---------------------------------------------------------------- Kit

=== kit_partie_danach ===
{ausgangSummitCityKitPartie:
- "sieg":
    Kit pushes her last pawn back into the box and grins. #sprecher:erzaehler
    You'd won before I noticed. Now Haraldsen, here in the hut. #sprecher:kit #stimmung:froh
    -> END
- "remis":
    A draw. Neither gets past. #sprecher:kit #stimmung:nachdenklich
    {siegeSummitCityKitPartie == 0: Ward wants you to win, though. #sprecher:kit #stimmung:laechelt}
- else:
    {zuegeSummitCityKitPartie > 0 and zuegeSummitCityKitPartie < KURZE_PARTIE:Mine this time. We didn't even make it to the endgame.|Mine this time. And in the endgame: count the squares before you run.} #sprecher:kit #stimmung:laechelt
}
+ [“One more.”]
    ~ beginnePartie("summitCity.kitPartie")
    -> END
+ [“Later.”]
    -> END

// ---------------------------------------------------------------- Haraldsen

=== haraldsen_partie_danach ===
{ausgangSummitCityHaraldsenPartie:
- "sieg":
    Haraldsen laughs out loud and knocks on the table. #sprecher:erzaehler
    Well played. And remember: the rook belongs behind the passed pawn. Ward is waiting by the fire. #sprecher:haraldsen #stimmung:lacht
    -> END
- "remis":
    A draw. Rook endgames are always drawn, they say up here. Almost always. #sprecher:haraldsen #stimmung:laechelt
    {siegeSummitCityHaraldsenPartie == 0: For Ward you still have to beat me. #sprecher:haraldsen #stimmung:laechelt}
- else:
    {zuegeSummitCityHaraldsenPartie > 0 and zuegeSummitCityHaraldsenPartie < KURZE_PARTIE:Mine this time. My rooks haven't even warmed up. Again?|Mine this time. The rook belongs behind the passed pawn, not in front of it. Again?} #sprecher:haraldsen #stimmung:laechelt
}
+ [“One more.”]
    ~ beginnePartie("summitCity.haraldsenPartie")
    -> END
+ [“Later.”]
    -> END
