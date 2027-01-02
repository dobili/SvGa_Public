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
    ~ return "1.5"
}
~ return "2"

=== function punktetext() ===
~ temp p = vorrundenpunkte()
~ temp ganz = FLOOR(p)
{p > ganz:
    ~ return "{ganz}.5"
}
~ return "{ganz}"

=== function alleGespielt() ===
~ return gespielt(ausgangCapitalArenaRunde1) and gespielt(ausgangCapitalArenaRunde2) and gespielt(ausgangCapitalArenaRunde3) and gespielt(ausgangCapitalArenaRunde4)

// ---------------------------------------------------------------- Turnierleiterin (Vorrunde)

=== turnierleiterin ===
{not amplatz: -> turnierleiterin_unterwegs}
{
- not arenaGesehen:
    Please register at the entrance first. #sprecher:turnierleiterin #stimmung:neutral
    -> END
- not vorrundeGeschafft and alleGespielt() and vorrundenpunkte() >= vorrundenschwelle(): -> vorrunde_geschafft
- gespielt(ausgangCapitalArenaRunde2) and not pauseNachRunde2Gesehen: -> pause_nach_runde2
- gespielt(ausgangCapitalArenaRunde3) and not novaNachPartieGesehen: -> nova_nach_partie
- not vorrundeGeschafft: -> vorrunde_naechste
- not aussageGesehen:
    The semifinal comes next. Before that, Dr. Lin would like to say something at the press table. #sprecher:turnierleiterin #stimmung:neutral
    -> END
- ausgangCapitalArenaHalbfinale != "sieg": -> halbfinale_angebot
// Lektorat 19.11.2026: Nach dem Finale kündigt sie es nicht mehr an.
- finaleBesprochen and not preisbuchErhalten and (buchSigniert or not buchGeschenkt): -> preisbuch_nachgereicht
- gespielt(ausgangCapitalArenaFinale):
    The tournament has been played. The board stays up until tomorrow. #sprecher:turnierleiterin #stimmung:laechelt
    -> END
- else:
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 47): {rivale} sitzt auf der Bühne, nicht am Fanshop; er geht mit {held} hinüber (vor_dem_finale).
    {vorDemFinaleGesehen:You play the final on the stage. {rivale} is already {rivalin:standing|sitting} in the circle of light.|You play the final on the stage tonight. {rivale} is still over at the fan shop.} #sprecher:turnierleiterin #stimmung:neutral
    -> END
}

=== vorrunde_naechste ===
// Wer hier steht, hat keine Vorrundenpartie am Laufen: Eine abgebrochene oder aufgegebene Partie
// (offene Partie aufgegeben, ohne Rückmeldung) ließ die Marke sonst bis zur nächsten stehen.
~ vorrundePartieLaeuft = false
{alleGespielt():
    You have {punktetext()} out of 4 points. For the semifinal you need {schwellentext()}. #sprecher:turnierleiterin #stimmung:neutral
    You may replay one round you didn't win. #sprecher:turnierleiterin #stimmung:neutral
}
{
- not gespielt(ausgangCapitalArenaRunde1) or (alleGespielt() and ausgangCapitalArenaRunde1 != "sieg"):
    Round one against Bea Lindqvist, table five. #sprecher:turnierleiterin #stimmung:neutral #musik:arena.vorrunde
    {not alleGespielt(): They're playing at four more tables too. Quiet, please. #sprecher:turnierleiterin #stimmung:neutral}
    Bea is Mae's big sister. She learned from Mrs. Okafor. #sprecher:erzaehler #gehe:held>12,16;bea>15,17
    She waits, and wants a draw from anyone who gets impatient. #sprecher:erzaehler #stelle:held>12,16>sitzt:rechts
    -> runde1_spielen
- not gespielt(ausgangCapitalArenaRunde2) or (alleGespielt() and ausgangCapitalArenaRunde2 != "sieg"):
    Round two against Marcus Oyelaran, table four. #sprecher:turnierleiterin #stimmung:neutral #musik:arena.vorrunde
    {not alleGespielt(): Three tables are still playing. Please walk over quietly. #sprecher:turnierleiterin #stimmung:neutral}
    He sees every fork before it's there. He's fast and loud with his moves. #sprecher:erzaehler #gehe:held>10,16;marcus>7,17
    You sit down across from him. #sprecher:erzaehler #stelle:held>10,16>sitzt:links
    -> runde2_spielen
- not gespielt(ausgangCapitalArenaRunde3) or (alleGespielt() and ausgangCapitalArenaRunde3 != "sieg"):
    // Wunsch des Hauptchats (11.12.2026, Lauf S4 zum Spielende): Nach Runde 2 oder 4 sitzt der Held noch an seinem
    // Tisch; der Weg zu Tisch eins beginnt schon bei der Ansage, sonst sperrte „Weiter“ in runde3_vorher 8 s.
    Table one. Sinclair against … #sprecher:turnierleiterin #stimmung:ernst #musik:aus #gehe:held>7,13>nebenbei;turnierleiterin>8,14>nebenbei
    -> runde3_vorher
- else:
    Round four against Tobias Wren, table nine, with a fixed clock: five minutes for the whole game, plus three seconds for every move. #sprecher:turnierleiterin #stimmung:neutral
    {not alleGespielt(): The other tables are playing their last round too. #sprecher:turnierleiterin #stimmung:neutral}
    He plays as if the house were on fire. You treat the clock like a piece you mustn't forget. #sprecher:erzaehler #gehe:held>17,19;tobias>20,20
    But it isn't the king. You don't have to save it at any cost. #sprecher:erzaehler #stelle:held>17,19>sitzt:rechts
    -> runde4_spielen
}

=== runde1_spielen ===
+ [“I'm ready.”]
    ~ vorrundePartieLaeuft = true
    ~ beginnePartie("capitalArena.runde1")
    -> END
+ [“One more moment.”]
    The boards are waiting. You still have a moment. #sprecher:erzaehler
    -> END

=== runde2_spielen ===
+ [“I'm ready.”]
    ~ vorrundePartieLaeuft = true
    ~ beginnePartie("capitalArena.runde2")
    -> END
+ [“One more moment.”]
    The boards are waiting. You still have a moment. #sprecher:erzaehler
    -> END

// Roman Kapitel 61: Nova ohne Gerät, beide Ohren frei, der Stöpsel offen neben der Uhr.
=== runde3_vorher ===
// Nachspiel der Runde 3: Nova hat ihre erste Partie ohne Gerät schon hinter sich.
{gespielt(ausgangCapitalArenaRunde3):
    Nova shakes your hand once more. This time it hardly trembles. #sprecher:erzaehler #gehe:held>7,13
    Again. Now I know how to start. #sprecher:nova #stimmung:laechelt #stelle:held>7,13>sitzt:rechts
    -> runde3_spielen
}
// Lektorat 20.11.2026: Nach „Noch einen Moment.“ zittert ihre Hand nicht noch einmal zum ersten Mal.
{novaHandGesehen:
    Nova is still sitting at table one. Her hands lie flat beside the clock. #sprecher:erzaehler #gehe:held>7,13
    -> runde3_spielen
}
~ novaHandGesehen = true
She's already sitting there, tucking her hair behind her ears with both hands. There's nothing in either ear, and you're meant to notice. #sprecher:erzaehler #gehe:held>7,13;turnierleiterin>8,14
Next to the clock lies something small and skin-colored, out in the open where everyone can see it. The tournament director is holding a detector. #sprecher:erzaehler #stelle:held>7,13>sitzt:rechts
Nova shakes your hand. Hers is trembling so hard you feel it up to your elbow. #sprecher:erzaehler
I haven't played a tournament game on my own in two years. I don't know how to start. #sprecher:nova #stimmung:nachdenklich
+ [“With a pawn in the center. Everybody does that.”]
- She laughs, short and startled. #sprecher:erzaehler
-> runde3_spielen

=== runde3_spielen ===
+ [“I'm ready.”]
    ~ vorrundePartieLaeuft = true
    ~ beginnePartie("capitalArena.runde3")
    -> END
+ [“One more moment.”]
    The boards are waiting. You still have a moment. #sprecher:erzaehler
    -> END

=== runde4_spielen ===
+ [“I'm ready.”]
    ~ vorrundePartieLaeuft = true
    ~ beginnePartie("capitalArena.runde4")
    -> END
+ [“One more moment.”]
    The boards are waiting. You still have a moment. #sprecher:erzaehler
    -> END

// Pause nach Runde 2 (Befund Akt 4, Abschnitt 3: zwischen je zwei Partien der Meisterschaft eine
// Szene; Roman Kapitel 61: „Zwei aus zwei“, Slick auf der Tribüne). Juno zählt, Victor bringt Wasser
// und meint Nova, ohne es zu sagen (er weiß es seit Silicon Bay, Szene 105), Ambrose ruft die
// Lektionen der Reise ab. Danach geht es gleich mit Runde 3 weiter.
=== pause_nach_runde2 ===
~ pauseNachRunde2Gesehen = true
~ temp halbzeit = punkt(ausgangCapitalArenaRunde1) + punkt(ausgangCapitalArenaRunde2)
The tournament director calls a break. At once the hall gets loud, like a class when the teacher steps out. #sprecher:erzaehler #uhr:mittag
// Lektorat 1.12.2026: Juno sitzt auf der Karte (19, 18) neben der Glastür am Boden, nicht auf der Tribüne.
Juno is sitting on the floor by the glass door, a journal on each knee. #sprecher:erzaehler #schwenk:juno #gehe:held>juno
{
- halbzeit >= 2:
    Two out of two. I'm writing it in both. #sprecher:juno #stimmung:froh
    In case one gets lost. #sprecher:juno #stimmung:froh
- halbzeit > 1:
    One and a half. You're missing half a point. #sprecher:juno #stimmung:laechelt
    Half! I worked it out – twice. #sprecher:juno #stimmung:laechelt
- halbzeit >= 1:
    Halftime. You still need one more. #sprecher:juno #stimmung:nachdenklich
    It's all still possible. I worked it out – twice. #sprecher:juno #stimmung:nachdenklich
- halbzeit > 0:
    Half a point. You still need one and a half. #sprecher:juno #stimmung:nachdenklich
    You've got two rounds for it. #sprecher:juno #stimmung:nachdenklich
- else:
    Two rounds left. You need two points. #sprecher:juno #stimmung:nachdenklich
    That works out exactly. I'm still only writing it in pencil. #sprecher:juno #stimmung:nachdenklich
}
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 26 und 27): Slick und Tamsin stehen an der Absperrung, nebeneinander; {rivale} kommt von der Bühne, nicht von den Tischen.
Down at the rope Slick waves with both arms. Tamsin covers his mouth. #sprecher:erzaehler #schwenk:slickHalle
{rivale} comes over, done with that round long ago. #sprecher:erzaehler #gehe:victorTisch>held
{rivale} holds out a water bottle to you. #sprecher:erzaehler
Drink. My father says water between two rounds is worth twelve Elo. #sprecher:victor #stimmung:laechelt
He measured it. Unfortunately it's true. #sprecher:victor #stimmung:lacht
* [Drink]
// S3 (9.12.2026): Die Tischkarte steht 10 Felder entfernt (9,9); erst bei {rivale}, dann Schwenk dorthin.
- {rivale} looks over at table one. #sprecher:erzaehler
A sign is already standing there: Sinclair. #sprecher:erzaehler #schwenk:9,12
Play well against her. Really well. #sprecher:victor #stimmung:nachdenklich #schwenk:held
She deserves to have someone play well against her today. #sprecher:victor #stimmung:nachdenklich
{rivale} leaves before you can ask what that meant. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 29): Ambrose erscheint neben {held}, keine Bande, keine Schiedsrichter an den Tischen.
Ambrose stands beside you, looking over at the tables where the clocks are being set. #sprecher:erzaehler #geist:ambrose #gehe:victorTisch>17,16>nebenbei
{halbzeit >= 2:
    Patience against Bea, a quiet move against Marcus. You didn't play anything new, {held}. #sprecher:ambrose #stimmung:laechelt
    You remembered. #sprecher:ambrose #stimmung:laechelt
- else:
    Patience against Bea, a quiet move against Marcus. Those aren't results, {held}. #sprecher:ambrose #stimmung:laechelt
    Those are habits. You still have them. #sprecher:ambrose #stimmung:laechelt
}
That's the hardest thing in a tournament. Remembering, when everyone is loud. #sprecher:ambrose #stimmung:nachdenklich
-> vorrunde_naechste

=== vorrunde_geschafft ===
~ vorrundeGeschafft = true
// Ortstreue der Tätigkeit (13.12.2026): Die Turnierleiterin steht 8 Felder von der Tafel; sie zeigt hin.
{angesprochen:The tournament director comes over to you and points to the big board. Your name is up there, among the last four.|The tournament director points to the big board. Your name is up there, among the last four.} #sprecher:erzaehler #schwenk:ca27TurniertafelGross
{punktetext()} out of 4 points. You're in the semifinal. Congratulations. #sprecher:turnierleiterin #stimmung:laechelt #schwenk:held
Your legs feel like jelly. #sprecher:erzaehler
At the other tables the clocks stop. The players shake hands and walk out. #sprecher:erzaehler #gehe:spielerA>halleAusgang;spielerB>halleAusgang;spielerC>halleAusgang;spielerD>halleAusgang;spielerE>halleAusgang;spielerF>halleAusgang
Semifinal. Against someone called Kade Sterling. #sprecher:juno #stimmung:nachdenklich #gehe:juno>held
// Plausibilität (11.12.2026): Juno nennt, woran sie Kade als Perfect-Move-Spieler erkennt (weiße Jacke mit Zeichen).
White jacket, the logo on the sleeve. He's one of them. He won all four, none of them longer than an hour. #sprecher:juno #stimmung:nachdenklich
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 33): Kade war nicht im Bild.
At table eight a boy in white is putting away his pieces. He holds his head perfectly straight. #sprecher:erzaehler #schwenk:kade #gehe:juno>19,21>nebenbei
-> END

// ---------------------------------------------------------------- Die Aussage (Szene 105)

=== pressetisch ===
{
// Nachts sind Dr. Lin und die Reporter weg; Novas Aussage wartet auf sie (`braucht` in orte.json, S2, 23.12.2026).
- stunde >= 23 or stunde < 7:
    Notepads and pens lie on the press table. No one is writing here at this hour. #sprecher:erzaehler
    -> END
- aussageGesehen:
    Reporters are writing at the press table. One is photographing the tournament board. #sprecher:erzaehler
    -> END
- not vorrundeGeschafft:
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 22): Dr. Lin steht am Pressetisch (Szene: Feld 1,13), es gibt keinen Stuhl.
    Dr. Lin stands at the press table with a folder. She's waiting for the preliminary round to end. #sprecher:erzaehler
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
The spotlights come on. The tournament director taps her pen on her clipboard. #sprecher:erzaehler #musik:aus #klang:scheinwerfer #schwenk:turnierleiterin #uhr:mittag
It doesn't go quiet right away. Then it goes quiet. #sprecher:erzaehler
The tournament committee has received a statement. The person concerned would like to speak for herself. #sprecher:turnierleiterin #stimmung:nachdenklich
Nova walks to the front. Alone. #sprecher:erzaehler #gehe:nova>12,10;held>13,11>nebenbei
Dr. Lin stays two steps behind her. Nova's knees are shaking, and she locks them straight. #sprecher:erzaehler #gehe:lin>nova #schwenk:nova
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 36): Keine Zuschauerreihe um {held}.
{novaHilfeZugesagt: You're standing right at the front, as promised. She looks for you and finds you. #sprecher:erzaehler}
I'm sixteen. For two years, in every tournament, I wore a device in my ear that told me moves. #sprecher:nova #stimmung:ernst
* [Listen]
- Somewhere in the hall someone holds their breath. Then many do. #sprecher:erzaehler #pause:2
It was in my contract. Not like that. #sprecher:nova #stimmung:nachdenklich
But it was in there. I could have said no. #sprecher:nova #stimmung:nachdenklich
I was fourteen. I wanted to win, then I didn't want to anymore, and then I didn't dare anymore. #sprecher:nova #stimmung:bitter
I'm giving back the titles. Today I played a game without it. #sprecher:nova #stimmung:nachdenklich
It's the only result of the last two years that belongs to me. #sprecher:nova #stimmung:laechelt #pause:2
* [Watch]
- She steps back. #sprecher:erzaehler
-> aussage_lin

=== aussage_lin ===
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 37): Vor der Bühne steht kein Tisch.
Dr. Lin holds up the folder, and with it a white cardboard box with foam cutouts. #sprecher:erzaehler
Seventy-four percent in training. Ninety-eight in tournaments. #sprecher:lin #stimmung:nachdenklich
For four players, over two years. #sprecher:lin #stimmung:nachdenklich
I signed their game reports. I never looked at them as closely as I would have demanded of any student. #sprecher:lin #stimmung:bitter
That is my mistake, and it isn't a small one. The children did what adults asked of them. #sprecher:lin #stimmung:bitter
* [Look at Dr. Lin]
- The semifinal will be played under radio monitoring. Perfect Move is relieved of any further role in running the event. #sprecher:turnierleiterin #stimmung:nachdenklich
I'll name one name, because it's on the contracts: Mr. Dorrance, Sales. He no longer works for the company. #sprecher:turnierleiterin #stimmung:nachdenklich
* [Look at the walls]
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 38): Die Bildschirme hängen nur an der Nordwand über den Tribünen; Kamera dorthin. Fassung „aus“ (ca12WandbildschirmAus) mit bildschirmeAus.
- ~ bildschirmeAus = true
// Browserprobe (23.12.2026): Möbel mit Bedingung schalten erst nach dem Gespräch um; das Bild zeigt es sofort.
Above the stands the screens go dark. One after another. #sprecher:erzaehler #klang:abschaltton #pause:2 #szenenbild:arenaBildschirmeAus
-> aussage_victor

=== aussage_victor ===
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 39): Graham steht allein am Fanshop, ein Telefon am Ohr, keine Sponsoren.
Graham Hale stands by the fan shop, the phone at his ear, and has forgotten it. His face is gray. #sprecher:erzaehler #schwenk:grahamHale #szenenbild:aus
I didn't know that. I built the engine. #sprecher:grahamHale #stimmung:ueberrascht
For training. I never … #sprecher:grahamHale #stimmung:ueberrascht
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 40): {rivale} geht nur von der Bühne herunter zu Nova, nicht quer durch die Halle.
At table six {rivale} gets up, in the white jacket, walks over, and stands next to Nova. #sprecher:erzaehler #musik:victor.warm #gehe:victorTisch>nova #schwenk:nova
Not in front of her. Next to her. #sprecher:erzaehler
I saw it. In Silicon Bay, in January. #sprecher:victor #stimmung:bitter
And I didn't tell anyone who could have done something. #sprecher:victor #stimmung:bitter
In Summit City I had one in my own pocket. I wore it. #sprecher:victor #stimmung:bitter
* [Look at {rivale}]
- {victorCedarCreekGesehen:Someone asked me whether I enjoy this. A year ago, at a bus stop. It took me a year to answer.|For years I never asked myself whether I enjoy this. This year I started to.} #sprecher:victor #stimmung:nachdenklich
Nobody claps. But at the back, by the wall, Ward draws herself up, very straight. #sprecher:erzaehler #schwenk:wardHalle
Then Big Joe, down by the stands, with hands like shovels. #sprecher:erzaehler #schwenk:bigJoeHalle
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 42): Auf der Tribüne sitzen alle (Bild ohne Stehende, Bildwunsch); die Clubs stehen in der Halle.
// Das Publikum steht auf (ca27TribuenePublikumSteht, wenn publikumSteht), 9.12.2026; seit 18.12.2026 ca28TribueneJubel im Figurenmaß (B13).
~ publikumSteht = true
// Browserprobe (23.12.2026): Möbel mit Bedingung schalten erst nach dem Gespräch um; das Bild zeigt es sofort.
In the stands, eight clubs are on their feet. Nova searches, and she finds her parents – they're standing too. #sprecher:erzaehler #pause:2 #szenenbild:arenaAchtClubsStehenPullover
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 22 (Lin)): Lin geht zurück an den Pressetisch (Feld 1,13).
The tournament director clears her throat. #sprecher:erzaehler #gehe:held>turnierleiterin;lin>1,16>nebenbei;victorTisch>17,16>nebenbei;nova>10,13>nebenbei #szenenbild:aus
The semifinal starts this afternoon. Kade Sterling, table eight. #sprecher:turnierleiterin #stimmung:neutral
// Spieltest Akt 4 (242): Lin, {rivale} und Nova standen danach vor der Turnierleiterin und
// fingen das Ansprechen ab; der Fortgang klemmte. Sie gehen zurück, das Halbfinale schließt an.
-> halbfinale_angebot

// ---------------------------------------------------------------- Halbfinale (Szene 106)

=== halbfinale_angebot ===
{
- ausgangCapitalArenaHalbfinale == "remis":
    A draw. The semifinal needs a winner. #sprecher:turnierleiterin #stimmung:neutral
    You'll play again. #sprecher:turnierleiterin #stimmung:neutral
- ausgangCapitalArenaHalbfinale == "niederlage":
    Lost. But the tournament allows a replay. #sprecher:turnierleiterin #stimmung:nachdenklich
    { halbfinaleNiederlagen >= 4 and stunde >= 7 and stunde < 18:
        Kade sits down and looks at the board for a long time, as if he had to learn it all over again. #sprecher:erzaehler #schwenk:kade
    }
    Once more against Kade? #sprecher:turnierleiterin #stimmung:nachdenklich #schwenk:held
- not halbfinaleVorherGesehen:
    -> halbfinale_vorher
}
-> halbfinale_wahl

// Roman Kapitel 63, vor der Partie: Kade ist nicht da; die vierte Karte mit goldenem Rand.
=== halbfinale_vorher ===
~ halbfinaleVorherGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 44): Kade spielt an Tisch zwei (wie Zeile 306 und 375), nicht an Tisch fünf.
In the afternoon the tournament director calls the semifinal: table eight. #sprecher:erzaehler #uhr:tag #gehe:held>15,19
Kade Sterling shakes your hand without looking at you. He isn't unfriendly. #sprecher:erzaehler
He just isn't there. #sprecher:erzaehler #stelle:held>15,19>sitzt:links
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 45): Kein Funkprüfer auf der Karte; die Turnierleiterin hat das Prüfgerät (runde3_vorher) und kommt an den Tisch.
At the edge the tournament director sweeps her detector, looks at the display and shakes her head. #sprecher:erzaehler #gehe:turnierleiterin>16,20
She's checking their ears. Since the girl testified, the others know that's where people look. #sprecher:ambrose #stimmung:nachdenklich
Next to your cards lies one more that you didn't put there. “Mentor Move,” with a golden border. #sprecher:erzaehler
Just once. Today. #sprecher:ambrose #stimmung:laechelt
If you call me, I'll come. If not, I'll watch. #sprecher:ambrose #stimmung:laechelt
Either is fine with me. #sprecher:ambrose #stimmung:laechelt
* [“What happens if I play it?”]
- Then we play one move together. Not me for you. #sprecher:ambrose #stimmung:laechelt
Us. #sprecher:ambrose #stimmung:laechelt
* [“And if I don't?”]
- He smiles. #sprecher:erzaehler
Then I'll learn that you didn't need me. That would be a lovely day too. #sprecher:ambrose #stimmung:froh
-> halbfinale_wahl

=== halbfinale_wahl ===
+ [“I'm ready.”]
    ~ beginnePartie("capitalArena.halbfinale")
    -> END
+ [“One more moment.”]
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
    {zugerratenVorne:You are already doing well. But you see something more.|You see something. Not a rescue: an attack.} #sprecher:erzaehler #musik:aus
    A rook, and a square right in the middle of his position. Behind it stands his king. #sprecher:erzaehler
- else:
    {zugerratenVorne:You are already doing well. But you see something more.|You see something. Not a rescue: an attack.} #sprecher:erzaehler #musik:aus
    There's a move. It looks wrong, and behind it is his king. #sprecher:erzaehler
}
You count attackers and defenders. Then you look for the quiet move for him. #sprecher:erzaehler
{halbfinaleVorne:Is there one? You can't find one. You're not quite sure.|Is there one? It's too deep.} #sprecher:erzaehler
// Lektorat 19.11.2026: „Ein einziges Mal. Heute.“ In der Wiederholungspartie ruft man ihn nicht noch einmal.
{ambroseImHalbfinaleGerufen:
    Ambrose is standing behind you. You called him once. #sprecher:erzaehler #geist:ambrose
    This time you count alone. #sprecher:erzaehler
}
+ {not ambroseImHalbfinaleGerufen} [“Ambrose.”]
    ~ ambroseImHalbfinaleGerufen = true
    -> halbfinale_zusammen
+ [Check it alone]
    You check it as well as you can. Then you hope. #sprecher:erzaehler #musik:held.allein
    And look him in the face. #sprecher:erzaehler
    -> END

=== halbfinale_zusammen ===
He's there at once, so close you feel the cold. #sprecher:erzaehler #musik:ambrose.suchend
{zugerratenTurm:
    I see it. The rook, {held}, the rook. #sprecher:ambrose #stimmung:ueberrascht
- else:
    I see it. That move, {held} – that move. #sprecher:ambrose #stimmung:ueberrascht
}
+ [“Is it sound?”]
- He calculates and arrives at the same place you did, at the quiet move for him. {halbfinaleVorne:Beyond that it gets murky.|Beyond that it's dark.} #sprecher:erzaehler
I don't know. Up to there, it's sound. #sprecher:ambrose #stimmung:nachdenklich
{halbfinaleVorne:After that you just mustn't give anything away. The machine knows whether it's enough.|After that it's dark. The machine knows.} #sprecher:ambrose #stimmung:nachdenklich
I don't. You don't. #sprecher:ambrose #stimmung:nachdenklich
+ [“What do we do?”]
- What did you learn in the desert? #sprecher:ambrose #stimmung:nachdenklich
+ [“Check it as well as you can. Then hope.”]
- The machine has no face. Not yet. #sprecher:ambrose #stimmung:nachdenklich
That boy does. Look at his face. #sprecher:ambrose #stimmung:nachdenklich
+ [“Together.”]
- Together. #sprecher:ambrose #stimmung:laechelt #musik:zusammen
You feel his hand on yours, cold and light as breath. #sprecher:erzaehler
A murmur runs through the hall. Slick, down by the stands: “What's {held} doing?” And Ward, very calmly: “Hoping.” #sprecher:erzaehler #pause:2
-> END

// Roman Kapitel 63, nach dem Sieg: Kade und „Das ist meine unsterbliche Partie. Mit dir.“
=== halbfinale_danach ===
~ halbfinaleDanachGesehen = true
Kade sits there, looking at his king. He carried the device with him for two years, first in his pocket, lately in his shoe. #sprecher:erzaehler
You walk around the table and hold out your hand. He takes it. #sprecher:erzaehler #gehe:held>kade
I didn't see the move. I haven't really looked at a board since spring. #sprecher:kade #stimmung:bitter
I used to be really good. In eighth grade. #sprecher:kade #stimmung:bitter
* [“Then you still are. Ask Nova.”]
- Kade glances over at Nova. #sprecher:erzaehler #schwenk:nova
Maybe I'll ask her. Later. #sprecher:kade #stimmung:nachdenklich #schwenk:held
{ambroseImHalbfinaleGerufen or mentorzugFreiGespielt: -> halbfinale_mit_dir}
Ambrose stands beside the board. #sprecher:erzaehler #geist:ambrose
You didn't call me. #sprecher:ambrose #stimmung:froh
I only watched. It was a lovely day. #sprecher:ambrose #stimmung:froh
-> halbfinale_zum_gang

=== halbfinale_mit_dir ===
{zugerratenTurm:Ambrose looks at your rook, right in the middle of Kade's position.|Ambrose looks at the board, at the move you made together.} #sprecher:erzaehler #musik:mit.dir
{zugerratenTurm:Eighteen fifty-eight. A rook, right into the middle of his position.|Eighteen fifty-eight. A move that looked wrong, right into the middle of his position.} #sprecher:ambrose #stimmung:nachdenklich
He raises the hand that lay on yours. It's almost transparent. #sprecher:erzaehler
That is my immortal game. With you. #sprecher:ambrose #stimmung:froh #pause:2
* [“It wasn't flawless.”]
- It was the most beautiful thing I ever played. And I only made one move. #sprecher:ambrose #stimmung:lacht
And not even that one alone. #sprecher:ambrose #stimmung:lacht
-> halbfinale_zum_gang

// Wohin danach (Wunsch des Autors, 19.11.2026): Victor wartet im Gang hinter der Halle
// (vor_dem_finale); wer schon dort ist, hört den Satz nicht.
=== halbfinale_zum_gang ===
{not vorDemFinaleGesehen: The tournament director announces the final for tonight. {rivale} is standing over at the fan shop with Graham Hale. #sprecher:erzaehler}
-> END

// ---------------------------------------------------------------- Victor: vor dem Finale und Finale

=== victor ===
{
- ausgangCapitalArenaHalbfinale != "sieg":
    {~I left my device at home. For good.|See you in the final. Hopefully.|My father's standing over by the fan shop. He isn't waving.} #sprecher:victor #stimmung:laechelt
    -> END
- not vorDemFinaleGesehen: -> vor_dem_finale
- ausgangCapitalArenaFinale == "" or ausgangCapitalArenaFinale == "abgebrochen": -> finale_angebot
- not finaleBesprochen: -> nach_dem_finale
- abschiedGesehen:
    It's gotten quieter in here. I like it better this way. #sprecher:victor #stimmung:laechelt
    My father asked how it was. Not how it ended. #sprecher:victor #stimmung:laechelt
    -> END
- else:
    Rematch? Anytime. #sprecher:victor #stimmung:froh
    But not today. Today we celebrate. #sprecher:victor #stimmung:froh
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
At the back of the hall, by the fan shop, it is quiet. The neon light hums. #sprecher:erzaehler #musik:aus #geraeusch:gang #gehe:held>23,16
You lean against the counter and wait for your hands to stop shaking. #sprecher:erzaehler
A few steps away stand Graham Hale and {rivale}. You can hear every word. #sprecher:erzaehler #schwenk:grahamHale
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 49): Grahams Bild hält die Hand am Ohr (Telefon); der Satz verneinte genau das (Bildwunsch Graham ohne Telefon).
Graham looks only at {rivale}. #sprecher:erzaehler
For eight years I recalculated every game. I'm not a player. #sprecher:grahamHale #stimmung:nachdenklich
I'm an engineer. I can measure. #sprecher:grahamHale #stimmung:nachdenklich
* [Try not to listen]
- You beat me when you were seven. The next morning I thought I was holding you back. #sprecher:grahamHale #stimmung:bitter
I just wanted one more. With you. #sprecher:victor #stimmung:bitter
For eight years, every evening, I thought: today he'll ask. #sprecher:victor #stimmung:bitter
* [Don't look]
- It's quiet for a long time. #sprecher:erzaehler #pause:2
I calculated and forgot what for. I'm sorry, {rivale}. #sprecher:grahamHale #stimmung:nachdenklich #musik:hale.victor
You hear two people holding on to each other, clumsily, like people who haven't done it in a long time. #sprecher:erzaehler
Today I'm playing for myself. And against you. #sprecher:victor #stimmung:laechelt
You can watch. But you're not allowed to write anything down. #sprecher:victor #stimmung:laechelt
I don't know if I can do that. #sprecher:grahamHale #stimmung:nachdenklich
Try it. It feels lighter. #sprecher:victor #stimmung:laechelt
-> vor_dem_finale_mama

=== vor_dem_finale_mama ===
Mom comes over and leans against the counter next to you. #sprecher:erzaehler #musik:mama.ruhig #gehe:mama>held #schwenk:held
I had a final like this once too. For twenty-six years I thought the most important thing about it was losing. #sprecher:mutter #stimmung:nachdenklich
I looked at the score sheet again. Not move thirty-three. #sprecher:mutter #stimmung:laechelt
The other thirty-two. They were really good. #sprecher:mutter #stimmung:laechelt
* [Look at Mom]
- Play your game. I lost mine, and it was still lovely that I played it. #sprecher:mutter #stimmung:laechelt
And watch the back rank. #sprecher:mutter #stimmung:laechelt
-> vor_dem_finale_ambrose

=== vor_dem_finale_ambrose ===
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 52): Über dem Fanshop hängt kein Bildschirm; die Bildschirme hängen an der Nordwand.
Ambrose looks up at the dark screens on the wall, as if trying one last time to understand something. #sprecher:erzaehler #musik:ambrose.scherzo #geist:ambrose
* [“There were games on there that nobody played.”]
- That much I've grasped. I only wonder who was sitting inside. #sprecher:ambrose #stimmung:lacht
I'm saying nothing today. Not a word, not before, not during. #sprecher:ambrose #stimmung:laechelt
No cards. The board belongs to the two of you. #sprecher:ambrose #stimmung:laechelt
I'll stand at the back, with the grandmaster. She turns her head every time I stand next to her. #sprecher:ambrose #stimmung:froh
I want to see what you do when no one is standing beside you. Not knowing what you'll play. #sprecher:ambrose #stimmung:laechelt
The best thing in a hundred and sixty years. #sprecher:ambrose #stimmung:laechelt
Your hands aren't shaking anymore. #sprecher:erzaehler #pause:2
* [Stand up]
- -> finale_angebot

=== finale_angebot ===
// Roman Kapitel 65: ein Tisch im Lichtkreis; keine Karten, keine Hilfen, Ambrose nicht im Bild.
// Lektorat 20.11.2026: Nach „Gleich.“ dreht Victor die Taschen nicht ein zweites Mal um.
{
- finaleTischGesehen:
    {rivale} is {rivalin:standing|sitting} in the circle of light, waiting. The pockets are still turned out. #sprecher:erzaehler #musik:aus #gehe:held>13,7;victor>16,7
- else:
    ~ finaleTischGesehen = true
    The final isn't until tonight. Come on, I'll show you the city until then. #sprecher:nova #stimmung:laechelt #gehe:nova>held
    Until evening Nova shows you the city. In the lobby of the players' hotel hang chandeliers and old chess pictures. #sprecher:erzaehler #szenenbild:brueckeNovaHotelPullover
    By the river you lean on the railing, an old stone bridge before you in the low sun. Nova tells you how her father brought the device home for the first time. #sprecher:erzaehler #szenenbild:brueckeNovaFlussPullover
    In the evening a gong calls everyone into the hall. #sprecher:erzaehler #musik:aus #klang:gong #uhr:abend #gehe:held>13,7 #szenenbild:aus
    On the stage stands a single table with a wooden board, under a spotlight. #sprecher:erzaehler
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 54): Die Turnierleiterin stand unten vor der Bühne; sie kommt jetzt mit {rivale} herauf.
    {rivale} comes in, in the white jacket, and turns out both pockets in front of the arbiter, though nobody asked. #sprecher:erzaehler #gehe:victorFanshop>16,7;turnierleiterin>held
}
// Victoria hat noch kein Stuhlbild (N3423 Nachtrag): Die Rivalin steht, Victor sitzt.
{rivalin:
    No cards. No outside help. #sprecher:turnierleiterin #stimmung:ernst #gehe:turnierleiterin>held #stelle:held>13,7>sitzt:rechts
- else:
    No cards. No outside help. #sprecher:turnierleiterin #stimmung:ernst #gehe:turnierleiterin>held #stelle:victor>16,7>sitzt:links #stelle:victorFanshop>16,7>sitzt:links #stelle:held>13,7>sitzt:rechts
}
+ [“I'm ready.”]
    The hand you shake is dry and warm. #sprecher:erzaehler #gehe:held>16,8
    ~ beginnePartie("capitalArena.finale")
    -> END
+ [“In a moment.”]
    -> END

=== nach_dem_finale ===
// finaleBesprochen setzt erst finale_lauf am Ende: Wer mitten im Gespräch neu lud, fand {rivale} nicht mehr
// und verlor die Siegerehrung (24.12.2026, wie abschiedGesehen beim Abschied).
{
- ausgangCapitalArenaFinale == "sieg":
    {endeCapitalArenaFinale == "matt":Checkmate. {rivale} looks for a long time at the king that has no square left. The hall is silent.|{endeCapitalArenaFinale == "zeit":{rivale}'s clock reads zero.|{rivale} tips over the king with one finger.} The hall is silent.} #sprecher:erzaehler
    It doesn't know yet what it has seen. #sprecher:erzaehler
    Then {rivale} starts to laugh, the bright laugh from the mountain station, and takes your hand in both hands. #sprecher:erzaehler
    Did you see it? All the way to the end? #sprecher:victor #stimmung:lacht
- ausgangCapitalArenaFinale == "remis":
    A draw. {rivale} looks at the board and starts to laugh. #sprecher:erzaehler
    {rivale} takes your hand in both hands. #sprecher:erzaehler
    Did you see how we played? #sprecher:victor #stimmung:lacht
- else:
    {endeCapitalArenaFinale == "matt":Checkmate. Your king has no square left.|{endeCapitalArenaFinale == "zeit":Your clock reads zero.|You tip over your king.}} {rivale} looks at the board and starts to laugh. #sprecher:erzaehler
    {rivale} takes your hand in both hands. #sprecher:erzaehler
    You made me play well, {held}. Thank you. #sprecher:victor #stimmung:lacht
}
* {ausgangCapitalArenaFinale == "sieg"} [“No. Only up to move six. I hoped.”]
* {ausgangCapitalArenaFinale != "sieg"} [“Every move.”]
- -> finale_lauf

// Victors Lauf zum Vater, bei jedem Ausgang (Story-Bibel, Szene 108); Musik victor.lauf.
=== finale_lauf ===
{rivale} snatches the score sheet off the table and runs. Off the stage, down the center aisle, the sheet held high overhead like a flag. #sprecher:erzaehler #musik:victor.lauf #gehe:victor>halleAusgang>rennt
Father! Look at how we played! #sprecher:victor #stimmung:lacht
That's the most beautiful game I've ever … #sprecher:victor #stimmung:lacht
The rest is drowned out. A two-finger whistle, a trumpet, Big Joe bellowing something with “pal” in it, Mira shouting: “Again! Now!” #sprecher:erzaehler
Juno runs into you. She's lost both journals and doesn't notice. #sprecher:erzaehler #gehe:juno>held>rennt
How am I supposed to write this down? #sprecher:juno #stimmung:froh
* [Look over her shoulder]
- At the very back, by the wall, stands Ward, her head turned to the side as if someone were standing next to her. #sprecher:erzaehler #schwenk:wardHalle
Next to her is a paler patch against the wall, slender, buttoned up high. He is watching {rivale} go. #sprecher:erzaehler
You can't hear him. But you know he's smiling. #sprecher:erzaehler #pause:2
{ausgangCapitalArenaFinale == "sieg":At the award ceremony the tournament director presses a trophy into your hands that is too big.|At the award ceremony you stand next to {rivale}, with a medal heavier than it looks.} The stands are on their feet. #sprecher:erzaehler #schwenk:held #gehe:turnierleiterin>14,8 #szenenbild:siegerehrung
{ausgangCapitalArenaFinale == "sieg":The state championship goes to Maple Falls. Played honestly, from the first round to the final.|{ausgangCapitalArenaFinale == "remis":A draw in the final, so you share the title. Played honestly, from the first round to the final.|Second place in the state championship. Played honestly, from the first round to the final.}} #sprecher:turnierleiterin #stimmung:laechelt
Played in the {ligapunkte() >= 22:Gold League|{ligapunkte() >= 16:Silver League|Bronze League}}, with {ligapunkte()} points from the clubs. #sprecher:turnierleiterin #stimmung:laechelt
-> preisbuch ->
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 55): Um die Bühne stehen keine Leute.
Mom comes over and holds you tight, for a long time. #sprecher:erzaehler #gehe:mama>held #szenenbild:aus
I saw every move. The back rank too. #sprecher:mutter #stimmung:froh
// Wohin danach (Wunsch des Autors, 19.11.2026): der Abschied auf der Treppe vor der Arena.
The hall slowly empties. Outside, the wide steps in front of the arena are waiting. #sprecher:erzaehler
~ finaleBesprochen = true
-> END

// Wunsch des Autors (28.12.2026): Jeder, der das Spiel durchspielt, bekommt das Buch zu sehen, auf jedem
// Ausgang des Finales. Einzige bewusste Referenz aufs Buch; der Text nennt keinen Titel. Das Szenenbild
// buchpreis (S3) zeigt die Turnierleiterin mit dem Buch auf der Bühne.
=== preisbuch ===
~ preisbuchErhalten = true
{not finaleBesprochen:And one more thing. }This book goes to everyone who played in the final. #sprecher:turnierleiterin #stimmung:laechelt #gehe:turnierleiterin>held
She holds out a book to you. A knight glows on the cover, and the paper smells new. #sprecher:erzaehler #szenenbild:buchpreis
It starts at the very beginning, with the first move. Even champions still read that. #sprecher:turnierleiterin #stimmung:laechelt
->->

=== preisbuch_nachgereicht ===
// Spielstände, in denen die Siegerehrung schon vor dem 28.12.2026 war.
Good thing you came by again. Your prize is still here. #sprecher:turnierleiterin #stimmung:laechelt
-> preisbuch ->
-> END

// ---------------------------------------------------------------- Die Gegner der Vorrunde

=== bea ===
{gespielt(ausgangCapitalArenaRunde1):
    {ausgangCapitalArenaRunde1 == "niederlage" and endeCapitalArenaRunde1 == "aufgabe":
        You resigned? My little sister Mae said you never do that. #sprecher:bea #stimmung:laechelt
        Once doesn't count. #sprecher:bea #stimmung:laechelt
        -> END
    }
    Well played. My little sister Mae said you never give up. #sprecher:bea #stimmung:laechelt
    It's true. #sprecher:bea #stimmung:laechelt
- else:
    Bea Lindqvist. I play for a draw until you make a mistake. #sprecher:bea #stimmung:laechelt
    Mostly you make one. #sprecher:bea #stimmung:laechelt
}
-> END

=== marcus ===
{gespielt(ausgangCapitalArenaRunde2):
    {ausgangCapitalArenaRunde2 == "niederlage":
        {zuegeCapitalArenaRunde2 > 0 and zuegeCapitalArenaRunde2 < 15:That fast? I didn't even have a fork yet.|A fork, announced three moves ahead. Not loudly, but announced.} #sprecher:marcus #stimmung:laechelt
    - else:
        That quiet move. I didn't see that coming. #sprecher:marcus #stimmung:ueberrascht
        Nobody sees that coming. #sprecher:marcus #stimmung:ueberrascht
    }
- else:
    Marcus. I see every fork. #sprecher:marcus #stimmung:laechelt
    Every one! Okay, almost every one. #sprecher:marcus #stimmung:lacht
}
-> END

=== nova ===
{
- gespielt(ausgangCapitalArenaRunde3) and not novaNachPartieGesehen:
    -> nova_nach_partie
- aussageGesehen and novaHilfeZugesagt:
    You stood in the front row. I won't forget that. #sprecher:nova #stimmung:froh
    Now I'm free. #sprecher:nova #stimmung:froh
- aussageGesehen:
    I said it. All of it. #sprecher:nova #stimmung:laechelt
    Now I'm free. And a little tired. #sprecher:nova #stimmung:laechelt
- gespielt(ausgangCapitalArenaRunde3):
    I didn't know for a single second. Not the whole game. #sprecher:nova #stimmung:froh
- else:
    My hands are shaking. Without the device everything is so … loud. #sprecher:nova #stimmung:nachdenklich
    Will you still play me? #sprecher:nova #stimmung:nachdenklich
}
-> END

// Roman Kapitel 61, nach der Partie: „Der war meiner.“
=== nova_nach_partie ===
{novaNachPartieGesehen:
    I didn't know for a single second. Not the whole game. #sprecher:nova #stimmung:froh
    -> END
}
~ novaNachPartieGesehen = true
Nova looks at the position, then at the clock, then at the small object that didn't buzz once during the whole game. #sprecher:erzaehler #musik:nova
{
- ausgangCapitalArenaRunde3 == "remis": I didn't win. I didn't lose. #sprecher:nova #stimmung:nachdenklich #musik:nova.vollstaendig
- ausgangCapitalArenaRunde3 == "sieg": I lost. And I know exactly where. #sprecher:nova #stimmung:nachdenklich
- else: I won. Without it. #sprecher:nova #stimmung:laechelt
}
For the first time I didn't know whether I'd win. I didn't know for a single second. #sprecher:nova #stimmung:laechelt
She beams, with her whole face. #sprecher:erzaehler
That feels good. That feels so good. #sprecher:nova #stimmung:froh
* [“Your knight. That one was yours.”]
- Yes. That one was mine. #sprecher:nova #stimmung:froh
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 31): Auf der Tribüne steht niemand auf (Bild sitzend, Bildwunsch Novas Eltern stehend).
From the stands, Nova's parents are looking over. Her mother has her hand over her mouth. #sprecher:erzaehler
-> END

=== tobias ===
{gespielt(ausgangCapitalArenaRunde4):
    {ausgangCapitalArenaRunde4 == "niederlage":
        Five minutes. See, an eternity. #sprecher:tobias #stimmung:lacht
        Just not for you. #sprecher:tobias #stimmung:lacht
    - else:
        You caught me on my own clock. Respect. #sprecher:tobias #stimmung:laechelt
    }
- else:
    Tobias. Five minutes is an eternity. #sprecher:tobias #stimmung:laechelt
    For me. For you, not for long. #sprecher:tobias #stimmung:lacht
}
-> END

=== kade ===
{not amplatz: -> kade_unterwegs}
{
- ausgangCapitalArenaHalbfinale == "sieg" and not halbfinaleDanachGesehen: -> halbfinale_danach
- ausgangCapitalArenaHalbfinale == "sieg":
    Kade is brooding over a position. Nobody is whispering in his ear. #sprecher:erzaehler
    He's looking at it. #sprecher:erzaehler
- vorrundeGeschafft:
    Kade Sterling looks at a point over your shoulder. He isn't unfriendly. #sprecher:erzaehler
    He just isn't there. #sprecher:erzaehler
- else:
    A boy in white sits alone at the board, both hands on the table. He holds his head perfectly straight. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Dr. Lin, Graham Hale, Tafel, Laden

=== lin ===
// Ende des Sammelstrangs „Spuren von Perfect Move“ (Dokument 15, 1.3): mit allen sechs Spuren
// zusätzliche Sätze und ein Album-Foto, ohne die Haupthandlung zu ändern.
{aussageGesehen and spurenPM >= 6 and not mappeGezeigt: -> lin_mappe}
{aussageGesehen:
    I resigned before we came here. The club is in a basement. #sprecher:lin #stimmung:nachdenklich
    A space heater, not a single screen. #sprecher:lin #stimmung:nachdenklich
- else:
    We have a folder with us. After the preliminary round, we'll talk. #sprecher:lin #stimmung:neutral
}
-> END

=== lin_mappe ===
~ mappeGezeigt = true
You lay your own folder in front of Dr. Lin: the drone, the radio mast, the survey van, the servers, the geyser application, the robotic arm. #sprecher:erzaehler
I know this. Where did you get it? #sprecher:lin #stimmung:ueberrascht
She leafs through it for a long time. #sprecher:erzaehler
This makes our statement twice as weighty. I'll submit it today – thank you. #sprecher:lin #stimmung:nachdenklich
~ gibFund("fotoMappe")
{not abschiedGesehen:
    Six traces. You looked where others walked past. #sprecher:ambrose #stimmung:laechelt
}
-> END

=== graham_hale ===
{
- finaleBesprochen:
    {rivalin:My daughter played for herself|My son played for himself}. And for the first time I simply watched. #sprecher:grahamHale #stimmung:laechelt
- vorDemFinaleGesehen:
    {rivalin:My daughter is playing in the final. For herself|My son is playing in the final. For himself}. #sprecher:grahamHale #stimmung:nachdenklich
    I should have allowed that sooner. #sprecher:grahamHale #stimmung:nachdenklich
- ausgangCapitalArenaHalbfinale == "sieg": -> vor_dem_finale
- aussageGesehen:
    I knew nothing. That's no excuse – it's worse. #sprecher:grahamHale #stimmung:bitter
- else:
    Graham Hale. We met in Maple Falls, in the club room. #sprecher:grahamHale #stimmung:laechelt
    I'm sponsoring this tournament. #sprecher:grahamHale #stimmung:laechelt
    Good luck. No, honestly: good luck. #sprecher:grahamHale #stimmung:laechelt
}
-> END

=== turniertafel ===
{
- abschiedGesehen:
    The tournament board has been wiped clean. Only at the very bottom it still says, in chalk: “Played honestly.” #sprecher:erzaehler
- vorrundeGeschafft:
    On the board your name stands in the {ausgangCapitalArenaHalbfinale == "sieg":final|semifinal}. Underneath, in chalk: “Played honestly.” #sprecher:erzaehler
- else:
    On the tournament board stands your score: {punktetext()} out of 4 points. You go through at {schwellentext()}. #sprecher:erzaehler
}
-> END

=== fanshop ===
At the fan shop there are championship scarves and pins. #sprecher:erzaehler
~ oeffneLaden("capitalArena.fanshop")
-> END

// ---------------------------------------------------------------- Ansehen (Runde 6)

=== banner ===
{angesehenBanner:
    “STATE CHAMPIONSHIP.” Underneath, someone has drawn a little knight in pencil. #sprecher:erzaehler
    -> END
}
~ angesehenBanner = true
A long banner hangs above the stage: “STATE CHAMPIONSHIP.” At one corner the seam has come loose and flutters. #sprecher:erzaehler #schwenk:ca12BuehneTief
-> END

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== runde1_danach ===
-> ergebnis_eintragen("Round one", ausgangCapitalArenaRunde1)

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== runde2_danach ===
-> ergebnis_eintragen("Round two", ausgangCapitalArenaRunde2)

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== runde3_danach ===
-> ergebnis_eintragen("Round three", ausgangCapitalArenaRunde3)

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== runde4_danach ===
-> ergebnis_eintragen("Round four", ausgangCapitalArenaRunde4)

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026): nach dem
// Sieg gleich die Szene mit Kade (halbfinale_danach), sonst ein Satz und weiter wie bisher.
=== halbfinale_rueckmeldung ===
{ausgangCapitalArenaHalbfinale == "sieg" and not halbfinaleDanachGesehen: -> halbfinale_danach}
{ausgangCapitalArenaHalbfinale:
- "sieg": Semifinal won. You play the final on the stage. #sprecher:turnierleiterin #stimmung:laechelt
{rivale} is over at the fan shop. #sprecher:turnierleiterin #stimmung:laechelt
- "remis": Semifinal drawn. That isn't enough for the final. #sprecher:turnierleiterin #stimmung:neutral
- else:
    ~ halbfinaleNiederlagen = halbfinaleNiederlagen + 1
    The semifinal is lost. #sprecher:turnierleiterin #stimmung:neutral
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
- "sieg": {runde}: a win for you. {~I'm entering it.|A whole point.|Cleanly played, I'm noting it.} #sprecher:turnierleiterin #stimmung:neutral
- "remis": {runde}: a draw. Half a point each. #sprecher:turnierleiterin #stimmung:neutral
- else: {runde}: lost. {alleGespielt():I'm entering it.|The preliminary round isn't over yet, every point counts.} #sprecher:turnierleiterin #stimmung:neutral
}
{vorrundeNiederlagen >= NACHSPIEL_NACH_NIEDERLAGEN and not nachspielregelGesagt: -> nachspielregel}
-> turnierleiterin

// Einmal, nach der sechsten Niederlage: Die Schwelle sinkt auf 1,5, mit Grund aus der Turnierordnung.
=== nachspielregel ===
~ nachspielregelGesagt = true
The tournament director leafs through a thin booklet with the tournament rules. #sprecher:erzaehler #schwenk:turnierleiterin
Six games lost, and you're still sitting at the board. That's what the replay rule is for. #sprecher:turnierleiterin #stimmung:neutral
From now on, one and a half points are enough for you to reach the semifinal. #sprecher:turnierleiterin #stimmung:laechelt
-> turnierleiterin

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt kade zu manchen Stunden
// woanders hin (Bank in der Innenstadt, nachts U-Bahnhof);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== kade_unterwegs ===
{ablauf == "nacht": In the subway station Kade Sterling sits on a beer crate at a folding table, looking at a board where nobody is moving.|Kade Sterling sits on a bench downtown, looking at his shoes.} #sprecher:erzaehler
I'm not playing anymore today. #sprecher:kade #stimmung:bitter
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt turnierleiterin zu manchen Stunden
// woanders hin (Bank in der Innenstadt, nachts U-Bahnhof);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== turnierleiterin_unterwegs ===
{ablauf == "nacht": The tournament director sits on a bench in the subway station, the booklet with the tournament rules on her lap, waiting for the last train.|The tournament director sits on a bench downtown, the booklet with the tournament rules on her lap.} #sprecher:erzaehler
You can register again tomorrow. Today I'm off. #sprecher:turnierleiterin #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Guests by the stands
// Playtest act 4 (8.12.2026): the text puts Slick, Tamsin, Big Joe, Mira and Ward in the hall; the
// map did not show them. Since 0.3.154 the guests from the steps come into the hall and stand by the
// stands and at the back wall (capitalArena.*Halle, wenn arenaGesehen).
=== tribuene_gaeste ===
{~A finger to the lips: here we only watch.|A thumbs-up, then someone points at your board: Keep going!|Behind the rope everyone shuffles together so you can get past.} #sprecher:erzaehler
-> END

// Mitspieler der Vorrunde (Auftrag 23.12.2026): Drei Paare an den freien Tischen, bis die Vorrunde
// geschafft ist (orte.json); die Turnierleiterin nennt dieselbe Zahl.
=== mitspieler ===
{~A game is being played here. Nobody looks up.|One writes down a move, the other is already calculating.|You move on quietly. They're playing here.} #sprecher:erzaehler
-> END
