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
Über das Meisterschaftsplakat ist ein Zettel geklebt, der Rand schon weiß vom Schnee: SCHNEETURNIER IN DER BERGSTATION. DREI BRETTER, EIN PREIS. #sprecher:erzaehler
Darunter ein Pfeil zur Seilbahn. #sprecher:erzaehler #schwenk:seilbahnTal
Gespielt wird oben, die Liste ist offen. #sprecher:erzaehler #schwenk:held
-> END

=== schnee_angebot ===
Schneeturnier! Drei Bretter, drei Gegner aus Summit City. Zwei Punkte, und die Karte Kühler Kopf gehört dir. #sprecher:turnierleiterin #stimmung:laechelt
+ [„Ich spiele mit.“]
    -> schnee_start
+ [„Später.“]
    Gut. Die Liste bleibt offen, solange Schnee liegt. #sprecher:turnierleiterin #stimmung:laechelt
    -> END

=== schnee_start ===
~ schneeturnierAuswertung = true
~ schneeturnierPunkte = -1
Brett eins. Die Uhr läuft. #sprecher:turnierleiterin #stimmung:neutral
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
Ins Protokoll: {schneeturnierPunkte} von 3. #sprecher:erzaehler
Gewonnen! Hier ist dein Preis: die Karte Kühler Kopf. Wer in der Kälte ruhig bleibt, bleibt es überall. #sprecher:turnierleiterin #stimmung:froh
~ gibKarte("kuehlerKopf")
Im nächsten Winter gibt es wieder ein Schneeturnier. Ich zähle auf dich. #sprecher:turnierleiterin #stimmung:laechelt
-> END

=== schnee_sieg_ohne_preis ===
{schneeturnierPunkte} von 3. Stark wie beim ersten Mal. #sprecher:turnierleiterin #stimmung:froh
Den Preis für diesen Winter hast du schon. Im nächsten Winter gibt es einen neuen. #sprecher:turnierleiterin #stimmung:laechelt
-> END

=== schnee_verloren ===
{schneeturnierPunkte} von 3. Für den Preis brauchst du zwei Punkte. #sprecher:turnierleiterin #stimmung:nachdenklich
+ [„Noch einmal.“]
    -> schnee_start
+ [„Später.“]
    Die Liste bleibt offen. Wärm dich auf. #sprecher:turnierleiterin #stimmung:laechelt
    -> END

=== schnee_abgebrochen ===
Das Turnier ist nicht zu Ende gespielt. Willst du neu anfangen? #sprecher:turnierleiterin #stimmung:neutral
+ [„Ja, von vorn.“]
    -> schnee_start
+ [„Später.“]
    Gut. Die Liste bleibt offen. #sprecher:turnierleiterin #stimmung:laechelt
    -> END

=== schnee_gewonnen_schon ===
Du hast das Schneeturnier dieses Winters schon gewonnen. Dein Name steht oben auf der Liste. #sprecher:turnierleiterin #stimmung:laechelt
+ [„Ich spiele trotzdem noch einmal.“]
    Gern. Diesmal ohne Preis, nur für die Ehre. #sprecher:turnierleiterin #stimmung:lacht
    -> schnee_start
+ [„Bis zum nächsten Winter.“]
    Bis dann. #sprecher:turnierleiterin #stimmung:laechelt
    -> END

=== schnee_vorbei ===
Das Schneeturnier ist vorbei. Im nächsten Winter wieder. #sprecher:turnierleiterin #stimmung:laechelt
-> END

// Die drei Gegner an ihren Brettern (orte.json summitCity.kitTurnier, solTurnier, haraldsenTurnier;
// Kartenfassung summit-city-bergstation-schneeturnier): Sie spielen erst, wenn die Turnierleiterin
// das Turnier eröffnet, und schicken zu ihr.
// Keine Figur zweimal (Spieltest Akt 4, 8.12.2026): Am Brett steht eine Figur nur, wenn an ihrem
// gewohnten Platz nichts mehr offen ist (Kit: Reihe und Endspielkompass, Haraldsen: Reihe und
// Turmregel, Sol: Sieg mit Karte, Drachenfest vorbei); dann blendet orte.json sie dort aus. Sonst
// bleibt sie an ihrem Platz, das Brett bleibt leer, und das Simultan läuft trotzdem.
=== schnee_brett_kit ===
{
- saisonJahr > schneeturnierJahr:
    Brett eins gehört mir. Lass dich bei der Turnierleiterin eintragen, dann spielen wir. #sprecher:kit #stimmung:laechelt
- else:
    Nächsten Winter hole ich mir die Revanche. #sprecher:kit #stimmung:lacht
}
-> END

=== schnee_brett_sol ===
{
- saisonJahr > schneeturnierJahr:
    Brett zwei. Ich warte, bis die Turnierleiterin das Turnier eröffnet. #sprecher:sol #stimmung:laechelt
- else:
    Gut gespielt. Im nächsten Winter wird es enger. #sprecher:sol #stimmung:laechelt
}
-> END

=== schnee_brett_haraldsen ===
{
- saisonJahr > schneeturnierJahr:
    Brett drei ist meins. Melde dich bei der Turnierleiterin, ich bin bereit. #sprecher:haraldsen #stimmung:neutral
- else:
    Respekt. Nächstes Jahr bin ich besser vorbereitet. #sprecher:haraldsen #stimmung:nachdenklich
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
Strandturnier! Drei Bretter, drei Gegner. Zwei Punkte, und die Karte Auszeit gehört dir. #sprecher:turnierleiterin #stimmung:laechelt
+ [„Ich spiele mit.“]
    -> strand_start
+ [„Später.“]
    Gut. Die Liste bleibt offen, solange Sommer ist. #sprecher:turnierleiterin #stimmung:laechelt
    -> END

=== strand_start ===
~ strandturnierAuswertung = true
~ strandturnierPunkte = -1
Brett eins. Die Uhr läuft. #sprecher:turnierleiterin #stimmung:neutral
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
Ins Protokoll: {strandturnierPunkte} von 3. #sprecher:erzaehler
Gewonnen! Hier ist dein Preis: die Karte Auszeit, für die Partie, in der es zählt. #sprecher:turnierleiterin #stimmung:froh
~ gibKarte("auszeit")
Im nächsten Sommer gibt es wieder ein Strandturnier. Ich zähle auf dich. #sprecher:turnierleiterin #stimmung:laechelt
-> END

=== strand_sieg_ohne_preis ===
{strandturnierPunkte} von 3. Stark wie beim ersten Mal. #sprecher:turnierleiterin #stimmung:froh
Den Preis für diesen Sommer hast du schon. Im nächsten Sommer gibt es einen neuen. #sprecher:turnierleiterin #stimmung:laechelt
-> END

=== strand_verloren ===
{strandturnierPunkte} von 3. Für den Preis brauchst du zwei Punkte. #sprecher:turnierleiterin #stimmung:nachdenklich
+ [„Noch einmal.“]
    -> strand_start
+ [„Später.“]
    Die Liste bleibt offen. Trink etwas Wasser. #sprecher:turnierleiterin #stimmung:laechelt
    -> END

=== strand_abgebrochen ===
Das Turnier ist nicht zu Ende gespielt. Willst du neu anfangen? #sprecher:turnierleiterin #stimmung:neutral
+ [„Ja, von vorn.“]
    -> strand_start
+ [„Später.“]
    Gut. Die Liste bleibt offen. #sprecher:turnierleiterin #stimmung:laechelt
    -> END

=== strand_gewonnen_schon ===
Du hast das Strandturnier dieses Sommers schon gewonnen. Dein Name steht oben auf der Liste. #sprecher:turnierleiterin #stimmung:laechelt
+ [„Ich spiele trotzdem noch einmal.“]
    Gern. Diesmal ohne Preis, nur für die Ehre. #sprecher:turnierleiterin #stimmung:lacht
    -> strand_start
+ [„Bis zum nächsten Sommer.“]
    Bis dann. #sprecher:turnierleiterin #stimmung:laechelt
    -> END

=== strand_vorbei ===
Das Strandturnier ist vorbei. Im nächsten Sommer wieder. #sprecher:turnierleiterin #stimmung:laechelt
-> END
