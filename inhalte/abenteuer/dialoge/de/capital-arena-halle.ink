// Ort: Turnierhalle der Capital Arena (Akt 4): Landesmeisterschaft (Story-Bibel 27.4, Szenen 104 bis
// 108). Figuren: Turnierleiterin, Dr. Lin, Graham Hale, die Gegner Bea, Marcus, Nova, Tobias, Kade
// und Victor.
//
// Turniermodus ohne neue Technik (Entscheidung 8.11.2026): Die Vorrunde sind vier Begegnungen
// (capitalArena.runde1 bis runde4); Ink zählt die Punkte aus den ausgang-Variablen (Sieg 1,
// Remis ½). Weiter ab 2 von 4 (Balance, 15.11.2026: vorher 2,5); wer weniger hat, spielt die nicht
// gewonnenen Runden noch einmal. Nach Runde 2 eine Pause ohne Brett (pause_nach_runde2, Befund Akt 4).
// Nachspielregel (Balance-Messung 27.11.2026): Ein Leser mit 1200 braucht sonst oft sechs bis zehn
// Partien für die Vorrunde. Nach der sechsten Niederlage genügen 1,5 Punkte; die Turnierleiterin
// sagt es einmal an (ergebnis_eintragen). Die Niederlagen zählt eine Variable (vorrundeNiederlagen),
// je Partie einmal: vorrundePartieLaeuft wird vor beginnePartie gesetzt und in der Rückmeldung
// gelesen. Ein Abbruch zählt nicht; die Turnierleiterin setzt die Marke vor der nächsten Runde
// zurück (vorrunde_naechste), und die abgebrochene Runde gilt als nicht gespielt (gespielt()).
// Danach 105 Die Aussage am Pressetisch, 106 Halbfinale gegen Kade (freier Mentor-Zug, Stärkewechsel
// über abgelenktAb), 107 Vor dem Finale, 108 Finale gegen Victor (keine Karten, R28). Keine Sprüche
// im ganzen Turnier (S2). Einstiege wie in orte.json: turnierleiterin, lin, graham_hale, bea,
// marcus, nova, tobias, kade, victor, turniertafel, pressetisch, fanshop.
//
// Variablen: ausgangCapitalArena<Begegnung> und mentorzugFreiGespielt setzt die Hülle (R42),
// arenaGesehen setzt capital-arena-aussen.ink, novaBitteGehoert und novaHilfeZugesagt
// crossroads-raststaette.ink (Szene 93); die übrigen setzt diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL gibFund(kennung)
EXTERNAL oeffneLaden(laden)

// Die Figur hat den Helden angesprochen, nicht umgekehrt (App: regeln/ansprechen.ts, 25.11.2026).
VAR zuegeCapitalArenaRunde2 = 0
VAR endeCapitalArenaRunde1 = ""
VAR stunde = 12
VAR angesprochen = false
VAR finaleTischGesehen = false
VAR novaHandGesehen = false
VAR rivalin = false
VAR rivale = "Victor"
VAR rv_er = "er"
VAR rv_Er = "Er"
VAR rv_ihn = "ihn"
VAR rv_Ihn = "Ihn"
VAR rv_ihm = "ihm"
VAR rv_Ihm = "Ihm"
VAR rv_sein = "sein"
VAR rv_Sein = "Sein"
VAR held = "Du"
VAR zugerratenTurm = false
VAR zugerratenVorne = false
VAR halbfinaleVorne = false
VAR arenaGesehen = false
VAR ausgangCapitalArenaRunde1 = ""
VAR ausgangCapitalArenaRunde2 = ""
VAR ausgangCapitalArenaRunde3 = ""
VAR ausgangCapitalArenaRunde4 = ""
VAR ausgangCapitalArenaHalbfinale = ""
VAR ausgangCapitalArenaFinale = ""
VAR endeCapitalArenaFinale = ""
VAR mentorzugFreiGespielt = false
VAR novaBitteGehoert = false
VAR novaHilfeZugesagt = false
VAR vorrundeGeschafft = false
VAR aussageGesehen = false
VAR bildschirmeAus = false
VAR publikumSteht = false
VAR vorDemFinaleGesehen = false
VAR finaleBesprochen = false
// Buch als Preis (Wunsch des Autors, 28.12.2026). buchGeschenkt ohne buchSigniert: Spielstand von vorher, der
// Wanderer hat das Buch damals selbst verschenkt; dann gibt es kein zweites.
VAR preisbuchErhalten = false
VAR buchGeschenkt = false
VAR buchSigniert = false
VAR angesehenBanner = false
VAR spurenPM = 0
VAR mappeGezeigt = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Aus cedar-creek-aussen.ink: nur wer Victor dort nach dem Spaß gefragt hat.
VAR victorCedarCreekGesehen = false
VAR halbfinaleVorherGesehen = false
VAR halbfinaleDanachGesehen = false
VAR ambroseImHalbfinaleGerufen = false
VAR novaNachPartieGesehen = false
VAR pauseNachRunde2Gesehen = false
VAR vorrundePartieLaeuft = false
VAR vorrundeNiederlagen = 0
VAR halbfinaleNiederlagen = 0
VAR nachspielregelGesagt = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"

// Nach so vielen Niederlagen in der Vorrunde gilt die Nachspielregel (Schwelle 1,5 statt 2).
CONST NACHSPIEL_NACH_NIEDERLAGEN = 6

// Liga bei der Siegerehrung (Spieltest 8.12.2026): Nadeln aus den Clubs, wie ligapunkte() in
// capital-arena-aussen.ink (16 Punkte Silber, 22 Gold).
VAR nadelMapleFalls = 0
VAR nadelCedarCreek = 0
VAR nadelRiverton = 0
VAR nadelIronwood = 0
VAR nadelSiliconBay = 0
VAR nadelPortDelacroix = 0
VAR nadelDesertSprings = 0
VAR nadelSummitCity = 0

=== function ligapunkte() ===
~ return nadelMapleFalls + nadelCedarCreek + nadelRiverton + nadelIronwood + nadelSiliconBay + nadelPortDelacroix + nadelDesertSprings + nadelSummitCity

=== function punkt(ausgang) ===
{
- ausgang == "sieg":
    ~ return 1
- ausgang == "remis":
    ~ return 0.5
- else:
    ~ return 0
}

=== function gespielt(ausgang) ===
~ return ausgang != "" and ausgang != "abgebrochen"

=== function vorrundenpunkte() ===
~ return punkt(ausgangCapitalArenaRunde1) + punkt(ausgangCapitalArenaRunde2) + punkt(ausgangCapitalArenaRunde3) + punkt(ausgangCapitalArenaRunde4)

// Weiter ins Halbfinale ab so vielen Punkten (Sieg 1, Remis ½); mit der Nachspielregel 1,5.
=== function vorrundenschwelle() ===
{vorrundeNiederlagen >= NACHSPIEL_NACH_NIEDERLAGEN:
    ~ return 1.5
}
~ return 2

// Die Schwelle als Text mit Komma („1,5“ statt „1.5“).
=== function schwellentext() ===
{vorrundeNiederlagen >= NACHSPIEL_NACH_NIEDERLAGEN:
    ~ return "1,5"
}
~ return "2"

=== function punktetext() ===
~ temp p = vorrundenpunkte()
~ temp ganz = FLOOR(p)
{p > ganz:
    ~ return "{ganz},5"
}
~ return "{ganz}"

=== function alleGespielt() ===
~ return gespielt(ausgangCapitalArenaRunde1) and gespielt(ausgangCapitalArenaRunde2) and gespielt(ausgangCapitalArenaRunde3) and gespielt(ausgangCapitalArenaRunde4)

// ---------------------------------------------------------------- Turnierleiterin (Vorrunde)

=== turnierleiterin ===
{not amplatz: -> turnierleiterin_unterwegs}
{
- not arenaGesehen:
    Bitte erst am Eingang anmelden. #sprecher:turnierleiterin #stimmung:neutral
    -> END
- not vorrundeGeschafft and alleGespielt() and vorrundenpunkte() >= vorrundenschwelle(): -> vorrunde_geschafft
- gespielt(ausgangCapitalArenaRunde2) and not pauseNachRunde2Gesehen: -> pause_nach_runde2
- gespielt(ausgangCapitalArenaRunde3) and not novaNachPartieGesehen: -> nova_nach_partie
- not vorrundeGeschafft: -> vorrunde_naechste
- not aussageGesehen:
    Als Nächstes kommt das Halbfinale. Vorher möchte Dr. Lin am Pressetisch etwas sagen. #sprecher:turnierleiterin #stimmung:neutral
    -> END
- ausgangCapitalArenaHalbfinale != "sieg": -> halbfinale_angebot
// Lektorat 19.11.2026: Nach dem Finale kündigt sie es nicht mehr an.
- finaleBesprochen and not preisbuchErhalten and (buchSigniert or not buchGeschenkt): -> preisbuch_nachgereicht
- gespielt(ausgangCapitalArenaFinale):
    Das Turnier ist gespielt. Die Tafel bleibt bis morgen hängen. #sprecher:turnierleiterin #stimmung:laechelt
    -> END
- else:
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 47): {rivale} sitzt auf der Bühne, nicht am Fanshop; er geht mit {held} hinüber (vor_dem_finale).
    {vorDemFinaleGesehen:Das Finale spielst du auf der Bühne. {rivale} {rivalin:steht|sitzt} schon im Lichtkreis.|Das Finale spielst du heute Abend auf der Bühne. {rivale} ist noch drüben am Fanshop.} #sprecher:turnierleiterin #stimmung:neutral
    -> END
}

=== vorrunde_naechste ===
// Wer hier steht, hat keine Vorrundenpartie am Laufen: Eine abgebrochene oder aufgegebene Partie
// (offene Partie aufgegeben, ohne Rückmeldung) ließ die Marke sonst bis zur nächsten stehen.
~ vorrundePartieLaeuft = false
{alleGespielt():
    Du hast {punktetext()} von 4 Punkten. Für das Halbfinale brauchst du {schwellentext()}. #sprecher:turnierleiterin #stimmung:neutral
    Du darfst eine Runde, die du nicht gewonnen hast, noch einmal spielen. #sprecher:turnierleiterin #stimmung:neutral
}
{
- not gespielt(ausgangCapitalArenaRunde1) or (alleGespielt() and ausgangCapitalArenaRunde1 != "sieg"):
    Runde eins gegen Bea Lindqvist, Tisch fünf. #sprecher:turnierleiterin #stimmung:neutral #musik:arena.vorrunde
    {not alleGespielt(): An vier weiteren Tischen wird auch gespielt. Bitte leise. #sprecher:turnierleiterin #stimmung:neutral}
    // Spieltest 0.3.181 (S5, Punkt 7): Bea, Marcus und Tobias haben noch kein Stuhlbild (PixelLab-Mappe);
    // bis dahin stehen sie vor ihrem Stuhl statt darauf (wie ohnesitzbild.json im Tagesablauf; daneben
    // wären sie 4 Felder vom Helden am Rand des Bildausschnitts, sichtbarkeit.py).
    Bea ist Maes große Schwester. Sie hat bei Mrs. Okafor gelernt. #sprecher:erzaehler #gehe:held>12,16;bea>15,17
    Sie wartet und will ein Remis von jedem, der ungeduldig wird. #sprecher:erzaehler #stelle:held>12,16>sitzt:rechts
    -> runde1_spielen
- not gespielt(ausgangCapitalArenaRunde2) or (alleGespielt() and ausgangCapitalArenaRunde2 != "sieg"):
    Runde zwei gegen Marcus Oyelaran, Tisch vier. #sprecher:turnierleiterin #stimmung:neutral #musik:arena.vorrunde
    {not alleGespielt(): Drei Tische spielen noch. Bitte leise hinübergehen. #sprecher:turnierleiterin #stimmung:neutral}
    Er sieht jede Gabel, bevor sie da ist. Er ist schnell und laut in seinen Zügen. #sprecher:erzaehler #gehe:held>10,16;marcus>7,17
    Du setzt dich ihm gegenüber. #sprecher:erzaehler #stelle:held>10,16>sitzt:links
    -> runde2_spielen
- not gespielt(ausgangCapitalArenaRunde3) or (alleGespielt() and ausgangCapitalArenaRunde3 != "sieg"):
    // Wunsch des Hauptchats (11.12.2026, Lauf S4 zum Spielende): Nach Runde 2 oder 4 sitzt der Held noch an seinem
    // Tisch; der Weg zu Tisch eins beginnt schon bei der Ansage, sonst sperrte „Weiter“ in runde3_vorher 8 s.
    Tisch eins. Sinclair gegen … #sprecher:turnierleiterin #stimmung:ernst #musik:aus #gehe:held>7,13>nebenbei;turnierleiterin>8,14>nebenbei
    -> runde3_vorher
- else:
    Runde vier gegen Tobias Wren, Tisch neun, mit fester Uhr: fünf Minuten für die ganze Partie, dazu drei Sekunden bei jedem Zug. #sprecher:turnierleiterin #stimmung:neutral
    {not alleGespielt(): Die anderen Tische spielen auch ihre letzte Runde. #sprecher:turnierleiterin #stimmung:neutral}
    Er spielt, als würde das Haus brennen. Du behandelst die Uhr wie eine Figur, die du nicht vergisst. #sprecher:erzaehler #gehe:held>17,19;tobias>20,20
    Aber sie ist nicht der König. Du musst sie nicht um jeden Preis retten. #sprecher:erzaehler #stelle:held>17,19>sitzt:rechts
    -> runde4_spielen
}

=== runde1_spielen ===
+ [„Ich bin bereit.“]
    ~ vorrundePartieLaeuft = true
    ~ beginnePartie("capitalArena.runde1")
    -> END
+ [„Noch einen Moment.“]
    Die Bretter warten. Du hast noch einen Moment. #sprecher:erzaehler
    -> END

=== runde2_spielen ===
+ [„Ich bin bereit.“]
    ~ vorrundePartieLaeuft = true
    ~ beginnePartie("capitalArena.runde2")
    -> END
+ [„Noch einen Moment.“]
    Die Bretter warten. Du hast noch einen Moment. #sprecher:erzaehler
    -> END

// Roman Kapitel 61: Nova ohne Gerät, beide Ohren frei, der Stöpsel offen neben der Uhr.
=== runde3_vorher ===
// Nachspiel der Runde 3: Nova hat ihre erste Partie ohne Gerät schon hinter sich.
{gespielt(ausgangCapitalArenaRunde3):
    Nova gibt dir noch einmal die Hand. Diesmal zittert sie kaum. #sprecher:erzaehler #gehe:held>7,13
    Noch mal. Jetzt weiß ich, wie ich anfange. #sprecher:nova #stimmung:laechelt #stelle:held>7,13>sitzt:rechts
    -> runde3_spielen
}
// Lektorat 20.11.2026: Nach „Noch einen Moment.“ zittert ihre Hand nicht noch einmal zum ersten Mal.
{novaHandGesehen:
    Nova sitzt noch an Tisch eins. Ihre Hände liegen flach neben der Uhr. #sprecher:erzaehler #gehe:held>7,13
    -> runde3_spielen
}
~ novaHandGesehen = true
Sie sitzt schon da und streicht sich mit beiden Händen die Haare hinter die Ohren. Beide Ohren sind frei, und das soll man bemerken. #sprecher:erzaehler #gehe:held>7,13;turnierleiterin>8,14
Neben der Uhr liegt etwas Kleines, Hautfarbenes, offen, wo jeder es sehen kann. Die Turnierleiterin hält ein Prüfgerät in der Hand. #sprecher:erzaehler #stelle:held>7,13>sitzt:rechts
Nova gibt dir die Hand. Ihre zittert so, dass du es bis in den Ellbogen spürst. #sprecher:erzaehler
Ich hab seit zwei Jahren keine Turnierpartie allein gespielt. Ich weiß nicht, wie ich anfange. #sprecher:nova #stimmung:nachdenklich
+ [„Mit einem Bauern in der Mitte. Das machen alle.“]
- Sie lacht, kurz, erschrocken. #sprecher:erzaehler
-> runde3_spielen

=== runde3_spielen ===
+ [„Ich bin bereit.“]
    ~ vorrundePartieLaeuft = true
    ~ beginnePartie("capitalArena.runde3")
    -> END
+ [„Noch einen Moment.“]
    Die Bretter warten. Du hast noch einen Moment. #sprecher:erzaehler
    -> END

=== runde4_spielen ===
+ [„Ich bin bereit.“]
    ~ vorrundePartieLaeuft = true
    ~ beginnePartie("capitalArena.runde4")
    -> END
+ [„Noch einen Moment.“]
    Die Bretter warten. Du hast noch einen Moment. #sprecher:erzaehler
    -> END

// Pause nach Runde 2 (Befund Akt 4, Abschnitt 3: zwischen je zwei Partien der Meisterschaft eine
// Szene; Roman Kapitel 61: „Zwei aus zwei“, Slick auf der Tribüne). Juno zählt, Victor bringt Wasser
// und meint Nova, ohne es zu sagen (er weiß es seit Silicon Bay, Szene 105), Ambrose ruft die
// Lektionen der Reise ab. Danach geht es gleich mit Runde 3 weiter.
=== pause_nach_runde2 ===
~ pauseNachRunde2Gesehen = true
~ temp halbzeit = punkt(ausgangCapitalArenaRunde1) + punkt(ausgangCapitalArenaRunde2)
Die Turnierleiterin ruft eine Pause aus. Sofort wird die Halle laut, wie eine Klasse, wenn die Lehrerin hinausgeht. #sprecher:erzaehler #uhr:mittag
// Lektorat 1.12.2026: Juno sitzt auf der Karte (19, 18) neben der Glastür am Boden, nicht auf der Tribüne.
Juno sitzt neben der Glastür auf dem Boden, auf jedem Knie ein Tagebuch. #sprecher:erzaehler #schwenk:juno #gehe:held>juno
{
- halbzeit >= 2:
    Zwei aus zwei. Ich schreib es in beide. #sprecher:juno #stimmung:froh
    Falls eins verloren geht. #sprecher:juno #stimmung:froh
- halbzeit > 1:
    Anderthalb. Dir fehlt ein halber Punkt. #sprecher:juno #stimmung:laechelt
    Ein halber! Ich hab nachgerechnet – zweimal. #sprecher:juno #stimmung:laechelt
- halbzeit >= 1:
    Halbzeit. Einer fehlt dir noch. #sprecher:juno #stimmung:nachdenklich
    Das ist alles noch drin. Ich hab nachgerechnet – zweimal. #sprecher:juno #stimmung:nachdenklich
- halbzeit > 0:
    Ein halber Punkt. Anderthalb fehlen noch. #sprecher:juno #stimmung:nachdenklich
    Zwei Runden hast du dafür. #sprecher:juno #stimmung:nachdenklich
- else:
    Noch zwei Runden. Zwei Punkte brauchst du. #sprecher:juno #stimmung:nachdenklich
    Das geht genau auf. Ich schreib es trotzdem nur mit Bleistift. #sprecher:juno #stimmung:nachdenklich
}
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 26 und 27): Slick und Tamsin stehen an der Absperrung, nebeneinander; {rivale} kommt von Tisch sechs.
Vorn an der Absperrung winkt Slick mit beiden Armen. Tamsin hält ihm den Mund zu. #sprecher:erzaehler #schwenk:slickHalle
{rivale} kommt herüber. {rv_Sein}e Runde ist längst vorbei. #sprecher:erzaehler #gehe:victorTisch>held
{rv_Er} hält dir eine Wasserflasche hin. #sprecher:erzaehler
Trink. Mein Vater sagt, Wasser zwischen zwei Runden bringt zwölf Elo. #sprecher:victor #stimmung:laechelt
Er hat es nachgemessen. Leider stimmt es. #sprecher:victor #stimmung:lacht
* [Trinken]
// S3 (9.12.2026): Die Tischkarte steht 10 Felder entfernt (9,9); erst bei {rivale}, dann Schwenk dorthin.
- {rivale} sieht zu Tisch eins. #sprecher:erzaehler
Dort steht schon ein Schild: Sinclair. #sprecher:erzaehler #schwenk:9,12
Spiel gut gegen sie. Richtig gut. #sprecher:victor #stimmung:nachdenklich #schwenk:held
Sie hat es verdient, dass heute jemand gut gegen sie spielt. #sprecher:victor #stimmung:nachdenklich
{rv_Er} geht, bevor du fragen kannst, was {rv_er} meint. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 29): Ambrose erscheint neben {held}, keine Bande, keine Schiedsrichter an den Tischen.
Ambrose steht neben dir und sieht zu den Tischen, wo die Uhren gestellt werden. #sprecher:erzaehler #geist:ambrose #gehe:victorTisch>17,16>nebenbei
{halbzeit >= 2:
    Geduld gegen Bea, ein stiller Zug gegen Marcus. Du hast nichts Neues gespielt, {held}. #sprecher:ambrose #stimmung:laechelt
    Du hast dich erinnert. #sprecher:ambrose #stimmung:laechelt
- else:
    Geduld gegen Bea, ein stiller Zug gegen Marcus. Das sind keine Ergebnisse, {held}. #sprecher:ambrose #stimmung:laechelt
    Das sind Gewohnheiten. Die hast du noch. #sprecher:ambrose #stimmung:laechelt
}
Das ist im Turnier am schwersten. Sich erinnern, wenn alle laut sind. #sprecher:ambrose #stimmung:nachdenklich
-> vorrunde_naechste

=== vorrunde_geschafft ===
~ vorrundeGeschafft = true
// Ortstreue der Tätigkeit (13.12.2026): Die Turnierleiterin steht 8 Felder von der Tafel; sie zeigt hin.
{angesprochen:Die Turnierleiterin kommt zu dir und zeigt zur großen Tafel. Dein Name steht dort, unter den letzten vier.|Die Turnierleiterin zeigt zur großen Tafel. Dein Name steht dort, unter den letzten vier.} #sprecher:erzaehler #schwenk:ca27TurniertafelGross
{punktetext()} von 4 Punkten. Du stehst im Halbfinale. Gratuliere. #sprecher:turnierleiterin #stimmung:laechelt #schwenk:held
Deine Beine sind aus Watte. #sprecher:erzaehler
// Verifizierer Teil 137 (24.12.2026): Die sechs Mitspieler blendeten nach dem Gespräch auf ihren Stühlen aus;
// jetzt stehen sie auf und gehen zur Tür, bevor ihre Bedingung umschlägt.
An den anderen Tischen bleiben die Uhren stehen. Die Spieler geben sich die Hand und gehen hinaus. #sprecher:erzaehler #gehe:spielerA>halleAusgang;spielerB>halleAusgang;spielerC>halleAusgang;spielerD>halleAusgang;spielerE>halleAusgang;spielerF>halleAusgang
Halbfinale. Gegen einen, der Kade Sterling heißt. #sprecher:juno #stimmung:nachdenklich #gehe:juno>held
// Plausibilität (11.12.2026): Juno nennt, woran sie Kade als Perfect-Move-Spieler erkennt (weiße Jacke mit Zeichen).
Weiße Jacke, das Zeichen auf dem Ärmel. Der ist von denen. Er hat alle vier gewonnen, keine länger als eine Stunde. #sprecher:juno #stimmung:nachdenklich
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 33): Kade war nicht im Bild.
// Befund des Autors, 1.1.2027: Juno blieb neben {held} und setzte sich dort in den Schachtisch; jetzt geht sie
// an ihren Platz neben der Glastür zurück.
An Tisch acht räumt ein Junge in Weiß seine Figuren ein. Er hält den Kopf ganz gerade. #sprecher:erzaehler #schwenk:kade #gehe:juno>19,21>nebenbei
-> END

// ---------------------------------------------------------------- Die Aussage (Szene 105)

=== pressetisch ===
{
// Nachts sind Dr. Lin und die Reporter weg; Novas Aussage wartet auf sie (`braucht` in orte.json, S2, 23.12.2026).
- stunde >= 23 or stunde < 7:
    Auf dem Pressetisch liegen Notizblöcke und Stifte. Um diese Zeit schreibt hier keiner. #sprecher:erzaehler
    -> END
- aussageGesehen:
    Am Pressetisch schreiben Reporter. Einer fotografiert die Turniertafel. #sprecher:erzaehler
    -> END
- not vorrundeGeschafft:
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 22): Dr. Lin steht am Pressetisch (Szene: Feld 1,13), es gibt keinen Stuhl.
    Am Pressetisch steht Dr. Lin mit einer Mappe. Sie wartet auf das Ende der Vorrunde. #sprecher:erzaehler
    -> END
}
-> aussage

=== aussage ===
// Roman Kapitel 62: Nova spricht allein, Dr. Lin legt die Mappe hin, die Bildschirme gehen aus
// (abschaltton, das Konzernmotiv kehrt nicht wieder), Victor stellt sich neben Nova, acht Clubs stehen.
// Ein `#gehe` ohne eigenes `#schwenk` holt die Kamera zum Helden; damit Nova, Dr. Lin und die
// Turnierleiterin im Bild bleiben, schwenkt die Zeile mit Lins Weg zu Nova (3.12.2026).
~ aussageGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 34): Die Turnierleiterin hat keinen eigenen Tisch.
Die Scheinwerfer gehen an. Die Turnierleiterin klopft mit dem Stift auf ihr Klemmbrett. #sprecher:erzaehler #musik:aus #klang:scheinwerfer #schwenk:turnierleiterin #uhr:mittag
Es wird nicht sofort still. Dann wird es still. #sprecher:erzaehler
Die Turnierleitung hat eine Erklärung entgegengenommen. Die Betroffene möchte selbst sprechen. #sprecher:turnierleiterin #stimmung:nachdenklich
Nova geht nach vorn. Allein. #sprecher:erzaehler #gehe:nova>12,10;held>13,11>nebenbei
Dr. Lin bleibt zwei Schritte hinter ihr. Novas Knie zittern, und sie drückt sie durch. #sprecher:erzaehler #gehe:lin>nova #schwenk:nova
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 36): Keine Zuschauerreihe um {held}.
{novaHilfeZugesagt: Du stehst ganz vorn, wie versprochen. Sie sucht dich und findet dich. #sprecher:erzaehler}
Ich bin sechzehn. Seit zwei Jahren habe ich in jedem Turnier ein Gerät im Ohr getragen, das mir Züge angesagt hat. #sprecher:nova #stimmung:ernst
* [Zuhören]
- In der Halle hält jemand die Luft an. Dann viele. #sprecher:erzaehler #pause:2
Es stand in meinem Vertrag. Nicht so. #sprecher:nova #stimmung:nachdenklich
Aber es stand drin. Ich hätte Nein sagen können. #sprecher:nova #stimmung:nachdenklich
Ich war vierzehn. Ich wollte gewinnen, dann wollte ich nicht mehr, und dann habe ich mich nicht mehr getraut. #sprecher:nova #stimmung:bitter
Ich gebe die Titel zurück. Heute habe ich eine Partie ohne gespielt. #sprecher:nova #stimmung:nachdenklich
Es ist das einzige Ergebnis der letzten zwei Jahre, das mir gehört. #sprecher:nova #stimmung:laechelt #pause:2
* [Zusehen]
- Sie tritt zurück. #sprecher:erzaehler
-> aussage_lin

=== aussage_lin ===
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 37): Vor der Bühne steht kein Tisch.
Dr. Lin hält die Mappe hoch und dazu eine Schachtel aus weißem Karton, mit Mulden aus Schaumstoff. #sprecher:erzaehler
Vierundsiebzig Prozent im Training. Achtundneunzig im Turnier. #sprecher:lin #stimmung:nachdenklich
Bei vier Spielern, über zwei Jahre. #sprecher:lin #stimmung:nachdenklich
Ich habe ihre Spielberichte unterschrieben. Ich habe sie nie so genau angesehen, wie ich es von jedem Schüler verlangt hätte. #sprecher:lin #stimmung:bitter
Das ist mein Fehler, und er ist nicht klein. Die Kinder haben getan, was Erwachsene von ihnen verlangt haben. #sprecher:lin #stimmung:bitter
* [Dr. Lin ansehen]
- Das Halbfinale wird unter Funkaufsicht gespielt. Perfect Move ist von der weiteren Leitung entbunden. #sprecher:turnierleiterin #stimmung:nachdenklich
Ich nenne einen Namen, weil er auf den Verträgen steht: Mr. Dorrance, Vertrieb. Er ist nicht mehr im Haus. #sprecher:turnierleiterin #stimmung:nachdenklich
* [Zu den Wänden sehen]
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 38): Die Bildschirme hängen nur an der Nordwand über den Tribünen; Kamera dorthin. Fassung „aus“ (ca12WandbildschirmAus) mit bildschirmeAus.
- ~ bildschirmeAus = true
// Browserprobe (23.12.2026): Möbel mit Bedingung schalten erst nach dem Gespräch um; das Bild zeigt es sofort.
Über den Tribünen gehen die Bildschirme aus. Einer nach dem anderen. #sprecher:erzaehler #klang:abschaltton #pause:2 #szenenbild:arenaBildschirmeAus
-> aussage_victor

=== aussage_victor ===
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 39): Graham steht allein am Fanshop, ein Telefon am Ohr, keine Sponsoren.
Graham Hale steht beim Fanshop, das Telefon am Ohr, und hat es vergessen. Sein Gesicht ist grau. #sprecher:erzaehler #schwenk:grahamHale #szenenbild:aus
Das wusste ich nicht. Ich habe die Engine gebaut. #sprecher:grahamHale #stimmung:ueberrascht
Für das Training. Ich habe nie … #sprecher:grahamHale #stimmung:ueberrascht
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 40): {rivale} geht nur von der Bühne herunter zu Nova, nicht quer durch die Halle.
An Tisch sechs steht {rivale} auf, in der weißen Jacke. {rv_Er} geht hinüber und stellt sich neben Nova. #sprecher:erzaehler #musik:victor.warm #gehe:victorTisch>nova #schwenk:nova
Nicht vor sie. Neben sie. #sprecher:erzaehler
Ich hab es gesehen. In Silicon Bay, im Januar. #sprecher:victor #stimmung:bitter
Und ich hab es keinem gesagt, der etwas hätte tun können. #sprecher:victor #stimmung:bitter
In Summit City hatte ich selbst eines in der Tasche. Ich hab es getragen. #sprecher:victor #stimmung:bitter
* [{rivale} ansehen]
- {victorCedarCreekGesehen:Jemand hat mich gefragt, ob mir das Spaß macht. Vor einem Jahr, an einer Bushaltestelle. Ich hab ein Jahr für die Antwort gebraucht.|Ich hab mich jahrelang nicht gefragt, ob mir das Spaß macht. Dieses Jahr hab ich damit angefangen.} #sprecher:victor #stimmung:nachdenklich
Niemand klatscht. Aber hinten an der Wand richtet sich Ward auf, ganz gerade. #sprecher:erzaehler #schwenk:wardHalle
Dann Big Joe, vorn an der Tribüne, mit Händen wie Schaufeln. #sprecher:erzaehler #schwenk:bigJoeHalle
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 42): Seit dem Bild ca27TribuenePublikumSteht (S3) steht das Publikum auf der Tribüne.
// Das Publikum steht auf (ca27TribuenePublikumSteht, wenn publikumSteht), 9.12.2026; seit 18.12.2026 ca28TribueneJubel im Figurenmaß (B13).
~ publikumSteht = true
// Browserprobe (23.12.2026): Möbel mit Bedingung schalten erst nach dem Gespräch um; das Bild zeigt es sofort.
Auf den Tribünen stehen acht Clubs. Nova sucht, und sie findet ihre Eltern – sie stehen auch. #sprecher:erzaehler #pause:2 #szenenbild:arenaAchtClubsStehenPullover
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 22 (Lin)): Lin geht zurück an den Pressetisch (Feld 1,13).
Die Turnierleiterin räuspert sich. #sprecher:erzaehler #gehe:held>turnierleiterin;lin>1,16>nebenbei;victorTisch>17,16>nebenbei;nova>10,13>nebenbei #szenenbild:aus
Das Halbfinale beginnt am Nachmittag. Kade Sterling, Tisch acht. #sprecher:turnierleiterin #stimmung:neutral
// Spieltest Akt 4 (242): Lin, {rivale} und Nova standen danach vor der Turnierleiterin und
// fingen das Ansprechen ab; der Fortgang klemmte. Sie gehen zurück, das Halbfinale schließt an.
-> halbfinale_angebot

// ---------------------------------------------------------------- Halbfinale (Szene 106)

=== halbfinale_angebot ===
{
- ausgangCapitalArenaHalbfinale == "remis":
    Remis. Im Halbfinale braucht es einen Sieger. #sprecher:turnierleiterin #stimmung:neutral
    Ihr spielt noch einmal. #sprecher:turnierleiterin #stimmung:neutral
- ausgangCapitalArenaHalbfinale == "niederlage":
    Verloren. Aber das Turnier erlaubt eine Wiederholungspartie. #sprecher:turnierleiterin #stimmung:nachdenklich
    // Nach der vierten Niederlage spielt Kade schwächer (R9a, regeln/pflichtnachlass.ts); ohne Gerät passt das zur Geschichte.
    // Nur 7 bis 18 Uhr: Danach sitzt er nach seinem Tagesablauf nicht mehr an Tisch acht.
    { halbfinaleNiederlagen >= 4 and stunde >= 7 and stunde < 18:
        Kade setzt sich und sieht lange auf das Brett, als müsste er es erst wieder lernen. #sprecher:erzaehler #schwenk:kade
    }
    Noch einmal gegen Kade? #sprecher:turnierleiterin #stimmung:nachdenklich #schwenk:held
- not halbfinaleVorherGesehen:
    -> halbfinale_vorher
}
-> halbfinale_wahl

// Roman Kapitel 63, vor der Partie: Kade ist nicht da; die vierte Karte mit goldenem Rand.
=== halbfinale_vorher ===
~ halbfinaleVorherGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 44): Kade spielt überall am selben Tisch. Nummern nach
// der Karte, reihenweise gezählt: Nova 1, Marcus 4, Bea 5, Kade 8, Tobias 9 (28.12.2026).
Am Nachmittag ruft die Turnierleiterin das Halbfinale aus: Tisch acht. #sprecher:erzaehler #uhr:tag #gehe:held>15,19
Kade Sterling gibt dir die Hand, ohne dich anzusehen. Er ist nicht unfreundlich. #sprecher:erzaehler
Er ist nicht da. #sprecher:erzaehler #stelle:held>15,19>sitzt:links
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 45): Kein Funkprüfer auf der Karte; die Turnierleiterin hat das Prüfgerät (runde3_vorher) und kommt an den Tisch.
Am Rand schwenkt die Turnierleiterin ihr Prüfgerät, sieht auf die Anzeige und schüttelt den Kopf. #sprecher:erzaehler #gehe:turnierleiterin>16,20
Sie sucht an den Ohren. Seit das Mädchen ausgesagt hat, wissen die anderen, dass dort gesucht wird. #sprecher:ambrose #stimmung:nachdenklich
// Browserdurchgang (24.12.2026): nicht mehr „eine vierte“, das Deck fasst bis zu fünf Karten.
Neben deinen Karten liegt noch eine, die du nicht hingelegt hast. „Mentor-Zug“, mit einem goldenen Rand. #sprecher:erzaehler
Ein einziges Mal. Heute. #sprecher:ambrose #stimmung:laechelt
Wenn du mich rufst, komme ich. Wenn nicht, schaue ich zu. #sprecher:ambrose #stimmung:laechelt
Beides ist mir recht. #sprecher:ambrose #stimmung:laechelt
* [„Was passiert, wenn ich sie spiele?“]
- Dann spielen wir einen Zug zusammen. Nicht ich für dich. #sprecher:ambrose #stimmung:laechelt
Wir. #sprecher:ambrose #stimmung:laechelt
* [„Und wenn nicht?“]
- Er lächelt. #sprecher:erzaehler
Dann erfahre ich, dass du mich nicht gebraucht hast. Das wäre auch ein schöner Tag. #sprecher:ambrose #stimmung:froh
-> halbfinale_wahl

=== halbfinale_wahl ===
+ [„Ich bin bereit.“]
    ~ beginnePartie("capitalArena.halbfinale")
    -> END
+ [„Noch einen Moment.“]
    -> END

// Geführter Moment im Halbfinale (begegnungen.json): der Zug. Ambrose rufen oder allein. Die Karte
// mit goldenem Rand und das Zugerraten regelt die Partieansicht (Story-Bibel 34.3). Das Zugerraten
// sucht den besten Engine-Zug der echten Partie; nur wenn es ein Turmzug ist (zugerratenTurm, setzt
// die Hülle), erzählen die Zeilen den Turm wie im Roman, sonst ohne Figur.
=== halbfinale_turm ===
// Spieltest Akt 4 (268): Steht der Held klar vorn (zugerratenVorne, die Hülle zählt das Material),
// erzählt der Text keine Not. Ambrose greift das beim Abschied auf (halbfinaleVorne).
~ halbfinaleVorne = zugerratenVorne
{zugerratenTurm:
    {zugerratenVorne:Du stehst schon gut. Aber du siehst noch etwas.|Du siehst etwas. Keinen Rettungszug, einen Angriff.} #sprecher:erzaehler #musik:aus
    Einen Turm, und ein Feld mitten in seiner Stellung. Dahinter steht sein König. #sprecher:erzaehler
- else:
    {zugerratenVorne:Du stehst schon gut. Aber du siehst noch etwas.|Du siehst etwas. Keinen Rettungszug, einen Angriff.} #sprecher:erzaehler #musik:aus
    Da ist ein Zug. Er sieht falsch aus, und dahinter ist sein König. #sprecher:erzaehler
}
Du zählst Angreifer und Verteidiger. Dann suchst du den stillen Zug für ihn. #sprecher:erzaehler
{halbfinaleVorne:Gibt es einen? Du findest keinen. Ganz sicher bist du nicht.|Gibt es einen? Es ist zu tief.} #sprecher:erzaehler
// Lektorat 19.11.2026: „Ein einziges Mal. Heute.“ In der Wiederholungspartie ruft man ihn nicht noch einmal.
{ambroseImHalbfinaleGerufen:
    Ambrose steht hinter dir. Einmal hast du ihn gerufen. #sprecher:erzaehler #geist:ambrose
    Diesmal zählst du allein. #sprecher:erzaehler
}
+ {not ambroseImHalbfinaleGerufen} [„Ambrose.“]
    ~ ambroseImHalbfinaleGerufen = true
    -> halbfinale_zusammen
+ [Allein prüfen]
    Du prüfst, so gut du kannst. Dann hoffst du. #sprecher:erzaehler #musik:held.allein
    Und siehst ihm ins Gesicht. #sprecher:erzaehler
    -> END

=== halbfinale_zusammen ===
Er ist sofort da, so nah, dass du die Kälte spürst. #sprecher:erzaehler #musik:ambrose.suchend
{zugerratenTurm:
    Ich sehe es. Der Turm, {held}, der Turm. #sprecher:ambrose #stimmung:ueberrascht
- else:
    Ich sehe es. Dieser Zug, {held} – dieser Zug. #sprecher:ambrose #stimmung:ueberrascht
}
+ [„Stimmt es?“]
- Er rechnet und kommt an dieselbe Stelle wie du, an den stillen Zug für ihn. {halbfinaleVorne:Dahinter wird es unübersichtlich.|Dahinter ist es dunkel.} #sprecher:erzaehler
Ich weiß es nicht. Bis dorthin stimmt es. #sprecher:ambrose #stimmung:nachdenklich
{halbfinaleVorne:Danach musst du nur nichts mehr verschenken. Die Maschine weiß, ob es reicht.|Danach ist es dunkel. Die Maschine weiß es.} #sprecher:ambrose #stimmung:nachdenklich
Ich nicht. Du nicht. #sprecher:ambrose #stimmung:nachdenklich
+ [„Was machen wir?“]
- Was hast du in der Wüste gelernt? #sprecher:ambrose #stimmung:nachdenklich
+ [„Prüfen, so gut man kann. Dann hoffen.“]
- Die Maschine hat kein Gesicht. Noch nicht. #sprecher:ambrose #stimmung:nachdenklich
// Browserdurchgang (24.12.2026): Den Mann mit dem Prüfgerät gibt es seit dem 9.12. nicht mehr; gemeint ist Kade.
Der Junge da schon. Sieh ihm ins Gesicht. #sprecher:ambrose #stimmung:nachdenklich
+ [„Zusammen.“]
- Zusammen. #sprecher:ambrose #stimmung:laechelt #musik:zusammen
Du fühlst seine Hand auf deiner, kalt und leicht wie Atem. #sprecher:erzaehler
Ein Raunen geht durch die Halle. Slick, vorn an der Tribüne: „Was macht {held} da?“ Und Ward, ganz ruhig: „Hoffen.“ #sprecher:erzaehler #pause:2
-> END

// Roman Kapitel 63, nach dem Sieg: Kade und „Das ist meine unsterbliche Partie. Mit dir.“
=== halbfinale_danach ===
~ halbfinaleDanachGesehen = true
Kade sitzt da und sieht auf seinen König. Das Gerät hat er zwei Jahre bei sich getragen, erst in der Tasche, zuletzt im Schuh. #sprecher:erzaehler
Du gehst um den Tisch und hältst ihm die Hand hin. Er nimmt sie. #sprecher:erzaehler #gehe:held>kade
Ich hab den Zug nicht gesehen. Ich hab seit dem Frühjahr kein Brett mehr angeguckt. #sprecher:kade #stimmung:bitter
Ich war mal richtig gut. In der achten Klasse. #sprecher:kade #stimmung:bitter
* [„Dann bist du es noch. Frag Nova.“]
- Kade sieht zu Nova hinüber. #sprecher:erzaehler #schwenk:nova
Vielleicht frag ich sie. Nachher. #sprecher:kade #stimmung:nachdenklich #schwenk:held
{ambroseImHalbfinaleGerufen or mentorzugFreiGespielt: -> halbfinale_mit_dir}
Ambrose steht neben dem Brett. #sprecher:erzaehler #geist:ambrose
Du hast mich nicht gerufen. #sprecher:ambrose #stimmung:froh
Ich habe nur zugesehen. Es war ein schöner Tag. #sprecher:ambrose #stimmung:froh
-> halbfinale_zum_gang

=== halbfinale_mit_dir ===
{zugerratenTurm:Ambrose sieht auf deinen Turm, mitten in Kades Stellung.|Ambrose sieht auf das Brett, auf den Zug, den ihr zusammen gemacht habt.} #sprecher:erzaehler #musik:mit.dir
{zugerratenTurm:Achtzehnhundertachtundfünfzig. Ein Turm, mitten in seine Stellung.|Achtzehnhundertachtundfünfzig. Ein Zug, der falsch aussah, mitten in seine Stellung.} #sprecher:ambrose #stimmung:nachdenklich
Er hebt die Hand, die auf deiner gelegen hat. Sie ist fast durchsichtig. #sprecher:erzaehler
Das ist meine unsterbliche Partie. Mit dir. #sprecher:ambrose #stimmung:froh #pause:2
* [„Sie war nicht makellos.“]
- Sie war das Schönste, was ich je gespielt habe. Und ich habe nur einen Zug gemacht. #sprecher:ambrose #stimmung:lacht
Und den nicht einmal allein. #sprecher:ambrose #stimmung:lacht
-> halbfinale_zum_gang

// Wohin danach (Wunsch des Autors, 19.11.2026): Victor wartet im Gang hinter der Halle
// (vor_dem_finale); wer schon dort ist, hört den Satz nicht.
=== halbfinale_zum_gang ===
{not vorDemFinaleGesehen: Die Turnierleiterin kündigt das Finale für den Abend an. {rivale} steht drüben am Fanshop, bei Graham Hale. #sprecher:erzaehler}
-> END

// ---------------------------------------------------------------- Victor: vor dem Finale und Finale

=== victor ===
{
- ausgangCapitalArenaHalbfinale != "sieg":
    {~Ich hab mein Gerät zu Hause gelassen. Für immer.|Wir sehen uns im Finale. Hoffentlich.|Mein Vater steht drüben am Fanshop. Er winkt nicht.} #sprecher:victor #stimmung:laechelt
    -> END
- not vorDemFinaleGesehen: -> vor_dem_finale
- ausgangCapitalArenaFinale == "" or ausgangCapitalArenaFinale == "abgebrochen": -> finale_angebot
- not finaleBesprochen: -> nach_dem_finale
- abschiedGesehen:
    Es ist leiser geworden hier drin. So gefällt es mir besser. #sprecher:victor #stimmung:laechelt
    Mein Vater hat gefragt, wie es war. Nicht, wie es ausging. #sprecher:victor #stimmung:laechelt
    -> END
- else:
    Revanche? Jederzeit. #sprecher:victor #stimmung:froh
    Aber nicht heute. Heute feiern wir. #sprecher:victor #stimmung:froh
    -> END
}

// Befund des Autors (1.1.2027): {rivale} saß schon während der Runden auf der Bühne. Jetzt spielt {rivale} an Tisch
// sechs (victorTisch), steht nach dem Halbfinale beim Vater am Fanshop (victorFanshop) und kommt erst zum
// Finale auf die Bühne (victor).
=== vor_dem_finale ===
// Victor geht nebenbei zu Graham (Durchlauf 29.11.2026: „Weiter“ war 8 s gesperrt); er spricht erst vier Zeilen später.
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 47 und 48): {rivale} stand bei „Ein paar Schritte weiter“ noch
// nicht bei Graham. Jetzt geht {rivale} zugleich mit {held} hinüber (beide zusammen etwa 6 s).
// Roman Kapitel 64: der Gang hinter der Halle, drei Gespräche nacheinander (Hales, Mama, Ambrose).
{not halbfinaleDanachGesehen: -> halbfinale_danach}
~ vorDemFinaleGesehen = true
Hinten in der Halle, beim Fanshop, ist es still. Das Neonlicht summt. #sprecher:erzaehler #musik:aus #geraeusch:gang #gehe:held>23,16
Du lehnst dich an den Tresen und wartest, dass deine Hände aufhören zu zittern. #sprecher:erzaehler
Ein paar Schritte weiter stehen Graham Hale und {rivale}. Man hört jedes Wort. #sprecher:erzaehler #schwenk:grahamHale
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 49): Grahams Bild hält die Hand am Ohr (Telefon); der Satz verneinte genau das (Bildwunsch Graham ohne Telefon).
Graham sieht nur {rivale} an. #sprecher:erzaehler
Acht Jahre habe ich jede Partie nachgerechnet. Ich bin kein Spieler. #sprecher:grahamHale #stimmung:nachdenklich
Ich bin Ingenieur. Ich kann messen. #sprecher:grahamHale #stimmung:nachdenklich
* [Weghören wollen]
- Du hast mit sieben gegen mich gewonnen. Am nächsten Morgen habe ich gedacht, ich halte dich auf. #sprecher:grahamHale #stimmung:bitter
Ich wollte nur noch eine. Mit dir. #sprecher:victor #stimmung:bitter
Ich hab acht Jahre lang jeden Abend gedacht, heute fragt er. #sprecher:victor #stimmung:bitter
* [Nicht hinsehen]
- Es ist lange still. #sprecher:erzaehler #pause:2
Ich habe gerechnet und vergessen, wofür. Entschuldige, {rivale}. #sprecher:grahamHale #stimmung:nachdenklich #musik:hale.victor
Du hörst, wie zwei Menschen einander festhalten, ungeschickt, wie Leute, die es lange nicht getan haben. #sprecher:erzaehler
Ich spiel heute für mich. Und gegen dich. #sprecher:victor #stimmung:laechelt
Du darfst zugucken. Aber du darfst nichts aufschreiben. #sprecher:victor #stimmung:laechelt
Ich weiß nicht, ob ich das kann. #sprecher:grahamHale #stimmung:nachdenklich
Probier's. Es ist luftig. #sprecher:victor #stimmung:laechelt
-> vor_dem_finale_mama

=== vor_dem_finale_mama ===
Mama kommt herüber und lehnt sich neben dich an den Tresen. #sprecher:erzaehler #musik:mama.ruhig #gehe:mama>held #schwenk:held
Ich hatte auch mal so ein Finale. Sechsundzwanzig Jahre dachte ich, das Wichtigste daran war das Verlieren. #sprecher:mutter #stimmung:nachdenklich
Ich hab das Formular wieder angeguckt. Nicht Zug dreiunddreißig. #sprecher:mutter #stimmung:laechelt
Die anderen zweiunddreißig. Die waren richtig gut. #sprecher:mutter #stimmung:laechelt
* [Mama ansehen]
- Spiel deine Partie. Ich hab meine verloren, und es war trotzdem schön, dass ich sie gespielt hab. #sprecher:mutter #stimmung:laechelt
Und guck auf die Grundreihe. #sprecher:mutter #stimmung:laechelt
-> vor_dem_finale_ambrose

=== vor_dem_finale_ambrose ===
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 52): Über dem Fanshop hängt kein Bildschirm; die Bildschirme hängen an der Nordwand.
Ambrose sieht hinauf zu den dunklen Bildschirmen an der Wand, als versuche er ein letztes Mal, etwas zu verstehen. #sprecher:erzaehler #musik:ambrose.scherzo #geist:ambrose
* [„Da liefen Partien, die niemand gespielt hat.“]
- Das habe ich begriffen. Ich frage mich nur, wer darin saß. #sprecher:ambrose #stimmung:lacht
Ich sage heute nichts. Kein Wort, nicht vorher, nicht währenddessen. #sprecher:ambrose #stimmung:laechelt
Keine Karten. Das Brett gehört euch. #sprecher:ambrose #stimmung:laechelt
Ich stehe hinten, bei der Großmeisterin. Sie dreht jedes Mal den Kopf, wenn ich neben ihr stehe. #sprecher:ambrose #stimmung:froh
Ich will sehen, was du tust, wenn niemand neben dir steht. Nicht zu wissen, was du ziehst. #sprecher:ambrose #stimmung:laechelt
Das Beste seit hundertsechzig Jahren. #sprecher:ambrose #stimmung:laechelt
Deine Hände zittern nicht mehr. #sprecher:erzaehler #pause:2
* [Aufstehen]
- -> finale_angebot

=== finale_angebot ===
// Roman Kapitel 65: ein Tisch im Lichtkreis; keine Karten, keine Hilfen, Ambrose nicht im Bild.
// Lektorat 20.11.2026: Nach „Gleich.“ dreht Victor die Taschen nicht ein zweites Mal um.
{
- finaleTischGesehen:
    {rivale} {rivalin:steht|sitzt} im Lichtkreis und wartet. Die Taschen hängen noch nach außen. #sprecher:erzaehler #musik:aus #gehe:held>13,7;victor>16,7
- else:
    ~ finaleTischGesehen = true
    // Stundenbrücke (Plan zeitbruecken_09-12.md a2, lang, 9.12.2026): Die Stunden vergehen als Bildfolge.
    Das Finale ist erst heute Abend. Komm, bis dahin zeig ich dir die Stadt. #sprecher:nova #stimmung:laechelt #gehe:nova>held
    Bis zum Abend zeigt dir Nova die Stadt. In der Lobby des Spielerhotels hängen Kronleuchter und alte Schachbilder. #sprecher:erzaehler #szenenbild:brueckeNovaHotelPullover
    Am Fluss lehnt ihr am Geländer, vor euch eine alte Steinbrücke in der tiefen Sonne. Nova erzählt, wie ihr Vater das Gerät zum ersten Mal mitgebracht hat. #sprecher:erzaehler #szenenbild:brueckeNovaFlussPullover
    Am Abend ruft ein Gong in die Halle. #sprecher:erzaehler #musik:aus #klang:gong #uhr:abend #gehe:held>13,7 #szenenbild:aus
    Auf der Bühne steht ein einziger Tisch mit einem Brett aus Holz, unter einem Scheinwerfer. #sprecher:erzaehler
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 54): Die Turnierleiterin stand unten vor der Bühne; sie kommt jetzt mit {rivale} herauf.
    {rivale} kommt in der weißen Jacke. {rv_Er} dreht vor der Schiedsrichterin die Taschen nach außen, obwohl niemand es verlangt. #sprecher:erzaehler #gehe:victorFanshop>16,7;turnierleiterin>held
}
// Victoria hat noch kein Stuhlbild (N3423 Nachtrag): Die Rivalin steht, Victor sitzt.
{rivalin:
    Keine Karten. Keine Hilfen. #sprecher:turnierleiterin #stimmung:ernst #gehe:turnierleiterin>held #stelle:held>13,7>sitzt:rechts
- else:
    Keine Karten. Keine Hilfen. #sprecher:turnierleiterin #stimmung:ernst #gehe:turnierleiterin>held #stelle:victor>16,7>sitzt:links #stelle:victorFanshop>16,7>sitzt:links #stelle:held>13,7>sitzt:rechts
}
+ [„Ich bin bereit.“]
    {rv_Sein}e Hand ist trocken und warm. #sprecher:erzaehler #gehe:held>16,8
    ~ beginnePartie("capitalArena.finale")
    -> END
+ [„Gleich.“]
    -> END

=== nach_dem_finale ===
// finaleBesprochen setzt erst finale_lauf am Ende: Wer mitten im Gespräch neu lud, fand {rivale} nicht mehr
// und verlor die Siegerehrung (24.12.2026, wie abschiedGesehen beim Abschied).
{
- ausgangCapitalArenaFinale == "sieg":
    {endeCapitalArenaFinale == "matt":Matt. {rivale} sieht lange auf {rv_sein}en König, der kein Feld mehr hat. Die Halle ist still.|{endeCapitalArenaFinale == "zeit":Die Uhr von {rivale} steht auf null.|{rivale} legt {rv_sein}en König mit einem Finger um.} Die Halle ist still.} #sprecher:erzaehler
    Sie weiß noch nicht, was sie gesehen hat. #sprecher:erzaehler
    Dann fängt {rv_er} an zu lachen, das helle Lachen von der Bergstation. {rv_Er} nimmt deine Hand mit beiden Händen. #sprecher:erzaehler
    Hast du es gesehen? Bis zum Ende? #sprecher:victor #stimmung:lacht
- ausgangCapitalArenaFinale == "remis":
    Remis. {rivale} sieht auf das Brett und fängt an zu lachen. #sprecher:erzaehler
    {rv_Er} nimmt deine Hand mit beiden Händen. #sprecher:erzaehler
    Hast du gesehen, wie wir gespielt haben? #sprecher:victor #stimmung:lacht
- else:
    {endeCapitalArenaFinale == "matt":Matt. Dein König hat kein Feld mehr.|{endeCapitalArenaFinale == "zeit":Deine Uhr steht auf null.|Du legst deinen König um.}} {rivale} sieht auf das Brett und fängt an zu lachen. #sprecher:erzaehler
    {rv_Er} nimmt deine Hand mit beiden Händen. #sprecher:erzaehler
    Du hast mich gezwungen, gut zu spielen, {held}. Danke. #sprecher:victor #stimmung:lacht
}
* {ausgangCapitalArenaFinale == "sieg"} [„Nein. Nur bis zum sechsten Zug. Ich hab gehofft.“]
* {ausgangCapitalArenaFinale != "sieg"} [„Jeden Zug.“]
- -> finale_lauf

// Victors Lauf zum Vater, bei jedem Ausgang (Story-Bibel, Szene 108); Musik victor.lauf.
=== finale_lauf ===
{rv_Er} reißt das Formular vom Tisch und rennt. Von der Bühne, durch den Mittelgang, das Blatt hoch über dem Kopf wie eine Fahne. #sprecher:erzaehler #musik:victor.lauf #gehe:victor>halleAusgang>rennt
Vater! Guck dir an, wie wir gespielt haben! #sprecher:victor #stimmung:lacht
Das ist die schönste Partie, die ich je … #sprecher:victor #stimmung:lacht
Der Rest geht unter. Ein Pfiff auf zwei Fingern, eine Trompete, Big Joe brüllt etwas mit „Kumpel“, Mira schreit: „Noch mal! Jetzt!“ #sprecher:erzaehler
Juno rennt in dich hinein. Sie hat beide Tagebücher verloren und merkt es nicht. #sprecher:erzaehler #gehe:juno>held>rennt
Wie soll ich das denn aufschreiben? #sprecher:juno #stimmung:froh
* [Über ihre Schulter sehen]
- Ganz hinten an der Wand steht Ward und hat den Kopf zur Seite gedreht, als stünde jemand neben ihr. #sprecher:erzaehler #schwenk:wardHalle
Neben ihr ist ein hellerer Fleck vor der Wand, schmal, hochgeschlossen. Er sieht {rivale} nach. #sprecher:erzaehler
Du kannst ihn nicht hören. Aber du weißt, dass er lächelt. #sprecher:erzaehler #pause:2
{ausgangCapitalArenaFinale == "sieg":Bei der Siegerehrung drückt dir die Turnierleiterin einen Pokal in die Hände, der zu groß ist.|Bei der Siegerehrung stehst du neben {rivale}, mit einer Medaille, die schwerer ist, als sie aussieht.} Die Tribünen stehen. #sprecher:erzaehler #schwenk:held #gehe:turnierleiterin>14,8 #szenenbild:siegerehrung
{ausgangCapitalArenaFinale == "sieg":Die Landesmeisterschaft geht nach Maple Falls. Ehrlich gespielt, von der ersten Runde bis zum Finale.|{ausgangCapitalArenaFinale == "remis":Remis im Finale, also teilt ihr euch den Titel. Ehrlich gespielt, von der ersten Runde bis zum Finale.|Zweiter Platz der Landesmeisterschaft. Ehrlich gespielt, von der ersten Runde bis zum Finale.}} #sprecher:turnierleiterin #stimmung:laechelt
Gespielt in der {ligapunkte() >= 22:Gold-Liga|{ligapunkte() >= 16:Silber-Liga|Bronze-Liga}}, mit {ligapunkte()} Punkten aus den Clubs. #sprecher:turnierleiterin #stimmung:laechelt
-> preisbuch ->
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 55): Um die Bühne stehen keine Leute.
Mama kommt herüber und hält dich fest, lange. #sprecher:erzaehler #gehe:mama>held #szenenbild:aus
Ich hab jeden Zug gesehen. Die Grundreihe auch. #sprecher:mutter #stimmung:froh
// Wohin danach (Wunsch des Autors, 19.11.2026): der Abschied auf der Treppe vor der Arena.
Langsam wird die Halle leer. Draußen wartet die breite Treppe vor der Arena. #sprecher:erzaehler
~ finaleBesprochen = true
-> END

// Wunsch des Autors (28.12.2026): Jeder, der das Spiel durchspielt, bekommt das Buch zu sehen, auf jedem
// Ausgang des Finales. Einzige bewusste Referenz aufs Buch; der Text nennt keinen Titel. Das Szenenbild
// buchpreis (S3) zeigt die Turnierleiterin mit dem Buch auf der Bühne.
=== preisbuch ===
~ preisbuchErhalten = true
{not finaleBesprochen:Und noch etwas. }Dieses Buch bekommt, wer im Finale gespielt hat. #sprecher:turnierleiterin #stimmung:laechelt #gehe:turnierleiterin>held
Sie hält dir ein Buch hin. Auf dem Deckel leuchtet ein Springer, und das Papier riecht neu. #sprecher:erzaehler #szenenbild:buchpreis
Es fängt ganz vorn an, beim ersten Zug. Das lesen auch Meister noch. #sprecher:turnierleiterin #stimmung:laechelt
->->

=== preisbuch_nachgereicht ===
// Spielstände, in denen die Siegerehrung schon vor dem 28.12.2026 war.
Gut, dass du noch einmal kommst. Dein Preis liegt noch hier. #sprecher:turnierleiterin #stimmung:laechelt
-> preisbuch ->
-> END

// ---------------------------------------------------------------- Die Gegner der Vorrunde

=== bea ===
{gespielt(ausgangCapitalArenaRunde1):
    {ausgangCapitalArenaRunde1 == "niederlage" and endeCapitalArenaRunde1 == "aufgabe":
        Aufgegeben? Meine kleine Schwester Mae hat gesagt, das machst du nie. #sprecher:bea #stimmung:laechelt
        Einmal zählt nicht. #sprecher:bea #stimmung:laechelt
        -> END
    }
    Gut gespielt. Meine kleine Schwester Mae hat gesagt, du gibst nie auf. #sprecher:bea #stimmung:laechelt
    Stimmt. #sprecher:bea #stimmung:laechelt
- else:
    Bea Lindqvist. Ich spiele auf Remis, bis du einen Fehler machst. #sprecher:bea #stimmung:laechelt
    Meistens machst du einen. #sprecher:bea #stimmung:laechelt
}
-> END

=== marcus ===
{gespielt(ausgangCapitalArenaRunde2):
    {ausgangCapitalArenaRunde2 == "niederlage":
        {zuegeCapitalArenaRunde2 > 0 and zuegeCapitalArenaRunde2 < 15:So schnell? Ich hatte noch nicht mal eine Gabel.|Eine Gabel, drei Züge vorher angekündigt. Nicht laut, aber angekündigt.} #sprecher:marcus #stimmung:laechelt
    - else:
        Dieser stille Zug. Den hab ich nicht kommen sehen. #sprecher:marcus #stimmung:ueberrascht
        Den sieht keiner kommen. #sprecher:marcus #stimmung:ueberrascht
    }
- else:
    Marcus. Ich sehe jede Gabel. #sprecher:marcus #stimmung:laechelt
    Jede! Na gut, fast jede. #sprecher:marcus #stimmung:lacht
}
-> END

=== nova ===
{
- gespielt(ausgangCapitalArenaRunde3) and not novaNachPartieGesehen:
    -> nova_nach_partie
- aussageGesehen and novaHilfeZugesagt:
    Du hast in der ersten Reihe gestanden. Das vergesse ich nicht. #sprecher:nova #stimmung:froh
    Jetzt bin ich frei. #sprecher:nova #stimmung:froh
- aussageGesehen:
    Ich hab es gesagt. Alles. #sprecher:nova #stimmung:laechelt
    Jetzt bin ich frei. Und ein bisschen müde. #sprecher:nova #stimmung:laechelt
- gespielt(ausgangCapitalArenaRunde3):
    Ich hab es keine Sekunde gewusst. Die ganze Partie nicht. #sprecher:nova #stimmung:froh
- else:
    Meine Hände zittern. Ohne Gerät ist alles so … laut. #sprecher:nova #stimmung:nachdenklich
    Spielst du trotzdem gegen mich? #sprecher:nova #stimmung:nachdenklich
}
-> END

// Roman Kapitel 61, nach der Partie: „Der war meiner.“
=== nova_nach_partie ===
{novaNachPartieGesehen:
    Ich hab es keine Sekunde gewusst. Die ganze Partie nicht. #sprecher:nova #stimmung:froh
    -> END
}
~ novaNachPartieGesehen = true
Nova sieht auf die Stellung, dann auf die Uhr, dann auf den kleinen Gegenstand, der die ganze Partie über kein einziges Mal gesummt hat. #sprecher:erzaehler #musik:nova
{
- ausgangCapitalArenaRunde3 == "remis": Ich hab nicht gewonnen. Ich hab nicht verloren. #sprecher:nova #stimmung:nachdenklich #musik:nova.vollstaendig
- ausgangCapitalArenaRunde3 == "sieg": Ich hab verloren. Und ich weiß genau, wo. #sprecher:nova #stimmung:nachdenklich
- else: Ich hab gewonnen. Ohne. #sprecher:nova #stimmung:laechelt
}
Zum ersten Mal wusste ich nicht, ob ich gewinne. Ich hab es keine Sekunde gewusst. #sprecher:nova #stimmung:laechelt
Sie strahlt, mit dem ganzen Gesicht. #sprecher:erzaehler
Das fühlt sich gut an. Das fühlt sich so gut an. #sprecher:nova #stimmung:froh
* [„Dein Springer. Der war deiner.“]
- Ja. Der war meiner. #sprecher:nova #stimmung:froh
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 31): Auf der Tribüne steht niemand auf (Bild sitzend, Bildwunsch Novas Eltern stehend).
Von der Tribüne sehen Novas Eltern herüber. Die Mutter hat die Hand vor dem Mund. #sprecher:erzaehler
-> END

=== tobias ===
{gespielt(ausgangCapitalArenaRunde4):
    {ausgangCapitalArenaRunde4 == "niederlage":
        Fünf Minuten. Siehst du, eine Ewigkeit. #sprecher:tobias #stimmung:lacht
        Nur nicht für dich. #sprecher:tobias #stimmung:lacht
    - else:
        Du hast mich auf meiner eigenen Uhr erwischt. Respekt. #sprecher:tobias #stimmung:laechelt
    }
- else:
    Tobias. Fünf Minuten sind eine Ewigkeit. #sprecher:tobias #stimmung:laechelt
    Für mich. Für dich gleich nicht mehr. #sprecher:tobias #stimmung:lacht
}
-> END

=== kade ===
{not amplatz: -> kade_unterwegs}
{
- ausgangCapitalArenaHalbfinale == "sieg" and not halbfinaleDanachGesehen: -> halbfinale_danach
- ausgangCapitalArenaHalbfinale == "sieg":
    Kade brütet über einer Stellung. Niemand flüstert ihm etwas ins Ohr. #sprecher:erzaehler
    Er sieht hin. #sprecher:erzaehler
- vorrundeGeschafft:
    Kade Sterling sieht auf einen Punkt über deiner Schulter. Er ist nicht unfreundlich. #sprecher:erzaehler
    Er ist nicht da. #sprecher:erzaehler
- else:
    Ein Junge in Weiß sitzt allein am Brett, beide Hände auf dem Tisch. Er hält den Kopf ganz gerade. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Dr. Lin, Graham Hale, Tafel, Laden

=== lin ===
// Ende des Sammelstrangs „Spuren von Perfect Move“ (Dokument 15, 1.3): mit allen sechs Spuren
// zusätzliche Sätze und ein Album-Foto, ohne die Haupthandlung zu ändern.
{aussageGesehen and spurenPM >= 6 and not mappeGezeigt: -> lin_mappe}
{aussageGesehen:
    Ich habe gekündigt, bevor wir hergefahren sind. Der Club ist in einem Keller. #sprecher:lin #stimmung:nachdenklich
    Ein Heizlüfter, kein einziger Bildschirm. #sprecher:lin #stimmung:nachdenklich
- else:
    Wir haben eine Mappe dabei. Nach der Vorrunde, dann reden wir. #sprecher:lin #stimmung:neutral
}
-> END

=== lin_mappe ===
~ mappeGezeigt = true
Du legst Dr. Lin deine eigene Mappe hin: die Drohne, der Funkmast, der Messwagen, die Server, der Geysirantrag, der Greifarm. #sprecher:erzaehler
Das hier kenne ich. Woher hast du das? #sprecher:lin #stimmung:ueberrascht
Sie blättert lange. #sprecher:erzaehler
Damit wiegt unsere Aussage doppelt so schwer. Ich reiche das heute noch nach – danke. #sprecher:lin #stimmung:nachdenklich
~ gibFund("fotoMappe")
{not abschiedGesehen:
    Sechs Spuren. Du hast hingesehen, wo andere vorbeigegangen sind. #sprecher:ambrose #stimmung:laechelt
}
-> END

=== graham_hale ===
{
- finaleBesprochen:
    {rivalin:Meine Tochter|Mein Sohn} hat für sich gespielt. Und ich habe zum ersten Mal einfach nur zugesehen. #sprecher:grahamHale #stimmung:laechelt
- vorDemFinaleGesehen:
    {rivalin:Meine Tochter|Mein Sohn} spielt im Finale. Für sich. #sprecher:grahamHale #stimmung:nachdenklich
    Das hätte ich {rv_ihm} früher erlauben sollen. #sprecher:grahamHale #stimmung:nachdenklich
- ausgangCapitalArenaHalbfinale == "sieg": -> vor_dem_finale
- aussageGesehen:
    Ich habe nichts gewusst. Das ist keine Ausrede – es ist schlimmer. #sprecher:grahamHale #stimmung:bitter
- else:
    Graham Hale. Wir haben uns in Maple Falls gesehen, im Clubraum. #sprecher:grahamHale #stimmung:laechelt
    Ich sponsere dieses Turnier. #sprecher:grahamHale #stimmung:laechelt
    Viel Glück. Nein, ehrlich: viel Glück. #sprecher:grahamHale #stimmung:laechelt
}
-> END

=== turniertafel ===
{
- abschiedGesehen:
    Die Turniertafel ist abgewischt. Nur ganz unten steht noch, mit Kreide: „Ehrlich gespielt.“ #sprecher:erzaehler
- vorrundeGeschafft:
    An der Tafel steht dein Name im {ausgangCapitalArenaHalbfinale == "sieg":Finale|Halbfinale}. Darunter, mit Kreide: „Ehrlich gespielt.“ #sprecher:erzaehler
- else:
    An der Turniertafel steht dein Stand: {punktetext()} von 4 Punkten. Weiter geht es ab {schwellentext()}. #sprecher:erzaehler
}
-> END

=== fanshop ===
Am Fanshop gibt es Schals und Anstecker der Meisterschaft. #sprecher:erzaehler
~ oeffneLaden("capitalArena.fanshop")
-> END

// ---------------------------------------------------------------- Ansehen (Runde 6)

=== banner ===
{angesehenBanner:
    „STATE CHAMPIONSHIP“, die Landesmeisterschaft. Darunter hat jemand mit Bleistift einen kleinen Springer gemalt. #sprecher:erzaehler
    -> END
}
~ angesehenBanner = true
Über der Bühne hängt ein langes Banner: „STATE CHAMPIONSHIP“, die Landesmeisterschaft. An einer Ecke hat sich die Naht gelöst und flattert. #sprecher:erzaehler #schwenk:ca12BuehneTief
-> END

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== runde1_danach ===
-> ergebnis_eintragen("Runde eins", ausgangCapitalArenaRunde1)

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== runde2_danach ===
-> ergebnis_eintragen("Runde zwei", ausgangCapitalArenaRunde2)

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== runde3_danach ===
-> ergebnis_eintragen("Runde drei", ausgangCapitalArenaRunde3)

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== runde4_danach ===
-> ergebnis_eintragen("Runde vier", ausgangCapitalArenaRunde4)

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026): nach dem
// Sieg gleich die Szene mit Kade (halbfinale_danach), sonst ein Satz und weiter wie bisher.
=== halbfinale_rueckmeldung ===
{ausgangCapitalArenaHalbfinale == "sieg" and not halbfinaleDanachGesehen: -> halbfinale_danach}
{ausgangCapitalArenaHalbfinale:
- "sieg": Halbfinale gewonnen. Das Finale spielst du auf der Bühne. #sprecher:turnierleiterin #stimmung:laechelt
{rivale} ist drüben am Fanshop. #sprecher:turnierleiterin #stimmung:laechelt
- "remis": Halbfinale remis. Für das Finale reicht das nicht. #sprecher:turnierleiterin #stimmung:neutral
- else:
    ~ halbfinaleNiederlagen = halbfinaleNiederlagen + 1
    Das Halbfinale ist verloren. #sprecher:turnierleiterin #stimmung:neutral
}
-> turnierleiterin

// Gemeinsame Ansage der Turnierrunden (runde1_danach bis runde4_danach): das Ergebnis eintragen,
// dann weiter wie beim Ansprechen der Turnierleiterin.
=== ergebnis_eintragen(runde, ausgang) ===
{vorrundePartieLaeuft:
    ~ vorrundePartieLaeuft = false
    {ausgang == "niederlage":
        ~ vorrundeNiederlagen = vorrundeNiederlagen + 1
    }
}
{ausgang:
- "sieg": {runde}: Sieg für dich. {~Ich trage es ein.|Ein ganzer Punkt.|Sauber gespielt, ich notiere es.} #sprecher:turnierleiterin #stimmung:neutral
- "remis": {runde}: Remis. Ein halber Punkt für jeden. #sprecher:turnierleiterin #stimmung:neutral
- else: {runde}: verloren. {alleGespielt():Ich trage es ein.|Die Vorrunde ist noch nicht vorbei, jeder Punkt zählt.} #sprecher:turnierleiterin #stimmung:neutral
}
{vorrundeNiederlagen >= NACHSPIEL_NACH_NIEDERLAGEN and not nachspielregelGesagt: -> nachspielregel}
-> turnierleiterin

// Einmal, nach der sechsten Niederlage: Die Schwelle sinkt auf 1,5, mit Grund aus der Turnierordnung.
=== nachspielregel ===
~ nachspielregelGesagt = true
Die Turnierleiterin blättert in einem dünnen Heft mit der Turnierordnung. #sprecher:erzaehler #schwenk:turnierleiterin
Sechs Partien verloren, und du sitzt immer noch am Brett. Dafür gibt es die Nachspielregel. #sprecher:turnierleiterin #stimmung:neutral
Ab jetzt reichen dir anderthalb Punkte für das Halbfinale. #sprecher:turnierleiterin #stimmung:laechelt
-> turnierleiterin

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt kade zu manchen Stunden
// woanders hin (Bank in der Innenstadt, nachts U-Bahnhof);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== kade_unterwegs ===
{ablauf == "nacht": Im U-Bahnhof sitzt Kade Sterling auf einem Bierkasten an einem Klapptisch und sieht auf ein Brett, auf dem niemand zieht.|Kade Sterling sitzt auf einer Bank in der Innenstadt und sieht auf seine Schuhe.} #sprecher:erzaehler
Ich spiele heute nicht mehr. #sprecher:kade #stimmung:bitter
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt turnierleiterin zu manchen Stunden
// woanders hin (Bank in der Innenstadt, nachts U-Bahnhof);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== turnierleiterin_unterwegs ===
{ablauf == "nacht": Die Turnierleiterin sitzt im U-Bahnhof auf einer Bank, das Heft mit der Turnierordnung auf dem Schoß, und wartet auf die letzte Bahn.|Die Turnierleiterin sitzt auf einer Bank in der Innenstadt, das Heft mit der Turnierordnung auf dem Schoß.} #sprecher:erzaehler
Anmelden kann man sich morgen wieder. Heute habe ich frei. #sprecher:turnierleiterin #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Gäste an der Tribüne
// Spieltest Akt 4 (8.12.2026): Der Text erzählt Slick, Tamsin, Big Joe, Mira und Ward in der Halle
// (Pause nach Runde zwei, Halbfinale, Finale), die Karte zeigte sie nicht. Seit 0.3.154 kommen die
// Gäste von der Treppe (capitalArena.*Treppe, auftritt von halleTuer) in die Halle und stehen an den
// Tribünen und hinten an der Wand (capitalArena.*Halle, wenn arenaGesehen).
=== tribuene_gaeste ===
{~Ein Finger an den Lippen: Hier wird nur zugeschaut.|Ein Daumen hoch, dann zeigt jemand auf dein Brett: Weiter!|Hinter der Kordel rückt man zusammen, damit du durchkommst.} #sprecher:erzaehler
-> END

// Mitspieler der Vorrunde (Auftrag 23.12.2026): Drei Paare an den freien Tischen, bis die Vorrunde
// geschafft ist (orte.json); die Turnierleiterin nennt dieselbe Zahl.
=== mitspieler ===
{~Hier läuft eine Partie. Keiner sieht auf.|Einer schreibt seinen Zug auf, der andere rechnet schon.|Du gehst leise weiter. Hier wird gespielt.} #sprecher:erzaehler
-> END
