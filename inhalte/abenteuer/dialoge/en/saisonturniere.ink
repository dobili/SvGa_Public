// Saisonturniere (Erweiterung, 6.12.2026): Nach dem Kalender des Geräts lädt die Turnierleiterin
// aus Capital City zweimal im Jahr zu einem kleinen Turnier ein, im Winter (1. Dezember bis Ende
// Februar) zum Schneeturnier in der Bergstation von Summit City, im Sommer (21. Juni bis
// 31. August) zum Strandturnier in Pinewood Camp. Drei Bretter als Simultan (partieformen.json
// summitCity.schneeturnier und pinewoodCamp.strandturnier, Stellungsduelle aus dem Vorrat gegen
// bekannte Gegner), zwei Punkte gewinnen. Der Sieg bringt einmal je Saison und Jahr eine Karte:
// im Winter Kühler Kopf, im Sommer Auszeit.
//
// Die Figur steht nur in der Saison und nach dem Abschied auf der Karte (orte.json `wenn: saison ==
// "winter" und abschiedGesehen`): Die Saison kommt vom Kalender des Geräts, die Geschichte hat ihr
// eigenes Datum (Spieltest Akt 4, 8.12.2026: Schneeturnier, zwei Tage später „20. Juli“).
// Die Zeilen nennen keine Tageszeit und keine Möbel (Ortstreue).
// Variablen der Hülle (regeln/dialogvariablen.ts, variablenAusBesitz): saison („winter“, „sommer“
// oder leer) und saisonJahr (Jahr der Saison; ein Winter zählt zum Jahr seines Dezembers). Nach dem
// Simultan setzt die Hülle schneeturnierPunkte und strandturnierPunkte (regeln/simultan.ts).
// Diese Datei setzt: schneeturnierJahr und strandturnierJahr (Jahr des letzten Preises, 0 ohne;
// ein späteres Jahr bringt den nächsten Preis, ein Rückschritt der Uhr keinen), dazu
// schneeturnierAuswertung und strandturnierAuswertung (ein Turnier wartet auf seine Rückmeldung;
// die Punkte stehen vor dem Start auf -1, so erkennt die Datei ein abgebrochenes Turnier).

EXTERNAL beginneSimultan(kennung)
EXTERNAL gibKarte(kennung)

VAR held = "Du"
VAR saison = ""
VAR saisonJahr = 0
VAR schneeturnierJahr = 0
VAR schneeturnierAuswertung = false
VAR schneeturnierPunkte = 0
VAR strandturnierJahr = 0
VAR strandturnierAuswertung = false
VAR strandturnierPunkte = 0

// Punkte zum Sieg (wie `mindestens` in partieformen.json).
CONST SIEGPUNKTE = 2

// ---------------------------------------------------------------- Schneeturnier (Winter)

=== schneeturnier ===
{
- schneeturnierAuswertung: -> schnee_danach
- saison != "winter": -> schnee_vorbei
- saisonJahr > schneeturnierJahr: -> schnee_angebot
- else: -> schnee_gewonnen_schon
}

// Plakat am Stadteingang (Auftrag 17.12.2026): Wer im Winter nach dem Abschied ankommt, sieht den
// Hinweis aufs Schneeturnier und die Kamera zeigt die Talstation der Seilbahn.
=== schnee_plakat ===
A note is pasted over the championship poster, its edge already white with snow: SNOW TOURNAMENT AT THE MOUNTAIN STATION. THREE BOARDS, ONE PRIZE. #sprecher:erzaehler
Below it, an arrow points to the cable car. #sprecher:erzaehler #schwenk:seilbahnTal
The games are up there, and sign-up is open. #sprecher:erzaehler #schwenk:held
-> END

=== schnee_angebot ===
Snow tournament! Three boards, three opponents from Summit City. Two points, and the Cool Head card is yours. #sprecher:turnierleiterin #stimmung:laechelt
+ [“I’m in.”]
    -> schnee_start
+ [“Later.”]
    Fine. The list stays open as long as there is snow. #sprecher:turnierleiterin #stimmung:laechelt
    -> END

=== schnee_start ===
~ schneeturnierAuswertung = true
~ schneeturnierPunkte = -1
Board one. The clock is running. #sprecher:turnierleiterin #stimmung:neutral
~ beginneSimultan("summitCity.schneeturnier")
-> END

// Rückmeldung nach dem Simultan (die App öffnet den Dialog wieder).
=== schnee_danach ===
~ schneeturnierAuswertung = false
{
- schneeturnierPunkte < 0: -> schnee_abgebrochen
- schneeturnierPunkte >= SIEGPUNKTE and saisonJahr > schneeturnierJahr: -> schnee_preis
- schneeturnierPunkte >= SIEGPUNKTE: -> schnee_sieg_ohne_preis
- else: -> schnee_verloren
}

=== schnee_preis ===
~ schneeturnierJahr = saisonJahr
For the record: {schneeturnierPunkte} out of 3. #sprecher:erzaehler
You won! Here is your prize: the Cool Head card. Whoever stays calm in the cold stays calm anywhere. #sprecher:turnierleiterin #stimmung:froh
~ gibKarte("kuehlerKopf")
Next winter there will be another snow tournament. I’m counting on you. #sprecher:turnierleiterin #stimmung:laechelt
-> END

=== schnee_sieg_ohne_preis ===
{schneeturnierPunkte} out of 3. As strong as the first time. #sprecher:turnierleiterin #stimmung:froh
You already have this winter’s prize. Next winter there will be a new one. #sprecher:turnierleiterin #stimmung:laechelt
-> END

=== schnee_verloren ===
{schneeturnierPunkte} out of 3. You need two points for the prize. #sprecher:turnierleiterin #stimmung:nachdenklich
+ [“One more time.”]
    -> schnee_start
+ [“Later.”]
    The list stays open. Warm up a bit. #sprecher:turnierleiterin #stimmung:laechelt
    -> END

=== schnee_abgebrochen ===
The tournament wasn’t finished. Do you want to start again? #sprecher:turnierleiterin #stimmung:neutral
+ [“Yes, from the start.”]
    -> schnee_start
+ [“Later.”]
    Fine. The list stays open. #sprecher:turnierleiterin #stimmung:laechelt
    -> END

=== schnee_gewonnen_schon ===
You already won this winter’s snow tournament. Your name is at the top of the list. #sprecher:turnierleiterin #stimmung:laechelt
+ [“I’ll play again anyway.”]
    Gladly. No prize this time, just for the honour. #sprecher:turnierleiterin #stimmung:lacht
    -> schnee_start
+ [“See you next winter.”]
    See you then. #sprecher:turnierleiterin #stimmung:laechelt
    -> END

=== schnee_vorbei ===
The snow tournament is over. Next winter again. #sprecher:turnierleiterin #stimmung:laechelt
-> END

// The three opponents at their boards (orte.json summitCity.kitTurnier, solTurnier, haraldsenTurnier;
// map version summit-city-bergstation-schneeturnier): they play once the tournament director opens
// the tournament, and send you to her.
// Keine Figur zweimal (Spieltest Akt 4, 8.12.2026): Am Brett steht eine Figur nur, wenn an ihrem
// gewohnten Platz nichts mehr offen ist (Kit: Reihe und Endspielkompass, Haraldsen: Reihe und
// Turmregel, Sol: Sieg mit Karte, Drachenfest vorbei); dann blendet orte.json sie dort aus. Sonst
// bleibt sie an ihrem Platz, das Brett bleibt leer, und das Simultan läuft trotzdem.
=== schnee_brett_kit ===
{
- saisonJahr > schneeturnierJahr:
    Board one is mine. Get the tournament director to sign you up, then we play. #sprecher:kit #stimmung:laechelt
- else:
    Next winter I'm taking my revenge. #sprecher:kit #stimmung:lacht
}
-> END

=== schnee_brett_sol ===
{
- saisonJahr > schneeturnierJahr:
    Board two. I'm waiting for the tournament director to open the tournament. #sprecher:sol #stimmung:laechelt
- else:
    Well played. Next winter it'll be closer. #sprecher:sol #stimmung:laechelt
}
-> END

=== schnee_brett_haraldsen ===
{
- saisonJahr > schneeturnierJahr:
    Board three is mine. Check in with the tournament director, I'm ready. #sprecher:haraldsen #stimmung:neutral
- else:
    Respect. Next year I'll be better prepared. #sprecher:haraldsen #stimmung:nachdenklich
}
-> END

// ---------------------------------------------------------------- Strandturnier (Sommer)

=== strandturnier ===
{
- strandturnierAuswertung: -> strand_danach
- saison != "sommer": -> strand_vorbei
- saisonJahr > strandturnierJahr: -> strand_angebot
- else: -> strand_gewonnen_schon
}

=== strand_angebot ===
Beach tournament! Three boards, three opponents. Two points, and the Time-Out card is yours. #sprecher:turnierleiterin #stimmung:laechelt
+ [“I’m in.”]
    -> strand_start
+ [“Later.”]
    Fine. The list stays open as long as it’s summer. #sprecher:turnierleiterin #stimmung:laechelt
    -> END

=== strand_start ===
~ strandturnierAuswertung = true
~ strandturnierPunkte = -1
Board one. The clock is running. #sprecher:turnierleiterin #stimmung:neutral
~ beginneSimultan("pinewoodCamp.strandturnier")
-> END

// Rückmeldung nach dem Simultan (die App öffnet den Dialog wieder).
=== strand_danach ===
~ strandturnierAuswertung = false
{
- strandturnierPunkte < 0: -> strand_abgebrochen
- strandturnierPunkte >= SIEGPUNKTE and saisonJahr > strandturnierJahr: -> strand_preis
- strandturnierPunkte >= SIEGPUNKTE: -> strand_sieg_ohne_preis
- else: -> strand_verloren
}

=== strand_preis ===
~ strandturnierJahr = saisonJahr
For the record: {strandturnierPunkte} out of 3. #sprecher:erzaehler
You won! Here is your prize: the Time-Out card, for the game where it counts. #sprecher:turnierleiterin #stimmung:froh
~ gibKarte("auszeit")
Next summer there will be another beach tournament. I’m counting on you. #sprecher:turnierleiterin #stimmung:laechelt
-> END

=== strand_sieg_ohne_preis ===
{strandturnierPunkte} out of 3. As strong as the first time. #sprecher:turnierleiterin #stimmung:froh
You already have this summer’s prize. Next summer there will be a new one. #sprecher:turnierleiterin #stimmung:laechelt
-> END

=== strand_verloren ===
{strandturnierPunkte} out of 3. You need two points for the prize. #sprecher:turnierleiterin #stimmung:nachdenklich
+ [“One more time.”]
    -> strand_start
+ [“Later.”]
    The list stays open. Have some water. #sprecher:turnierleiterin #stimmung:laechelt
    -> END

=== strand_abgebrochen ===
The tournament wasn’t finished. Do you want to start again? #sprecher:turnierleiterin #stimmung:neutral
+ [“Yes, from the start.”]
    -> strand_start
+ [“Later.”]
    Fine. The list stays open. #sprecher:turnierleiterin #stimmung:laechelt
    -> END

=== strand_gewonnen_schon ===
You already won this summer’s beach tournament. Your name is at the top of the list. #sprecher:turnierleiterin #stimmung:laechelt
+ [“I’ll play again anyway.”]
    Gladly. No prize this time, just for the honour. #sprecher:turnierleiterin #stimmung:lacht
    -> strand_start
+ [“See you next summer.”]
    See you then. #sprecher:turnierleiterin #stimmung:laechelt
    -> END

=== strand_vorbei ===
The beach tournament is over. Next summer again. #sprecher:turnierleiterin #stimmung:laechelt
-> END
