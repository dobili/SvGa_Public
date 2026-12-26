// Ort: Clubraum der Maple Falls High (Akt 1). Figuren: Coach Delgado, Sam, Juno, Victor Hale,
// Graham Hale.
//
// Szenen der Story-Bibel (docs/spiel/05_Story_Bibel.md, Abschnitt 4): 5 Erster Schultag, zweiter
// Teil (akt1.ersterSchultag), 6 Aufgabenreihe (Runden mapleFalls.reiheSam, mapleFalls.reiheJuno),
// 9 Sams Dame (mapleFalls.samsDame), 11 Clubkampf (akt1.clubnadelMapleFalls), 12 Victor
// (akt1.victorTrifft, akt1.victorNiederlage oder akt1.victorUeberrascht, Regelwerk R33).
// Einstiege: „coach“, „sam“, „juno“, „victor“. In orte.json gibt es für Juno im Clubraum und für
// Victor keine eigene Figur; der Coach führt deshalb zu beiden (Befund mittel-1, Gesamtsimulation). Nach einer Partie oder Aufgabenrunde spricht der
// Held die Figur wieder an; ihr Einstieg verzweigt dann über die Variablen, die die Hülle setzt
// (regeln/dialogvariablen.ts): ausgangMapleFalls… (sieg, remis, niederlage, abgebrochen),
// …Bestanden, nadelMapleFalls. „abgebrochen“ zählt wie nicht gespielt (Regelwerk R35).

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL setzeSzene(kennung)
EXTERNAL schreibeTagebuch(name)
EXTERNAL gibKarte(kennung)

VAR zuegeMapleFallsSamPartie = 0
VAR zuegeMapleFallsVictor = 0
VAR serieMapleFallsClubkampf = 0
VAR hatKarteGefahrenradar = false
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
VAR angesehenBrettOhneDame = false
VAR ausgangMapleFallsErsteLektion = ""
VAR held = "Du"
VAR ambroseVertrauen = 0
VAR clubBeigetreten = false
VAR schulVormittagGesehen = false
VAR raumZwoelfGesehen = false
VAR samGetroffen = false
VAR samKlagt = false
VAR samVersoehnt = false
VAR reiheSamBestanden = false
VAR reiheSamFehlerfrei = false
VAR reiheJunoBestanden = false
VAR reiheJunoFehlerfrei = false
VAR todsuendenBestanden = false
VAR ausgangMapleFallsSamRevanche = ""
// Pflichtpartie gegen Sam vor dem Clubkampf (Auftrag des Autors, 14.12.2026): nach beiden
// Aufgabenreihen, gewonnen oder remis (Begegnung mapleFalls.samPartie, Questschritt viertesBrett).
VAR ausgangMapleFallsSamPartie = ""
VAR siegeMapleFallsSamPartie = 0
VAR remisMapleFallsSamPartie = 0
VAR pauseVorClubkampfGesehen = false
VAR ausgangMapleFallsClubkampf = ""
VAR nadelMapleFalls = 0
VAR clubkampfBesprochen = 0
VAR victorGesehen = false
VAR ausgangMapleFallsVictor = ""
VAR victorUeberrascht = 0
VAR kenntHale = false
// Neu nach dem Roman zu Akt 1 (Kapitel 8): heimwegNadelGesehen setzt diese Datei.
VAR heimwegNadelGesehen = false
// Lernkarte aus der Lektion (RO11, 15.11.2026): Sam gibt „Abzählen“, sobald der Held ihm das Zählen
// gezeigt hat (Runde mapleFalls.todsuenden). hatKarteAbzaehlen setzt die Hülle aus dem Besitz; wer
// die Karte schon hat, bekommt keine zweite.
VAR lernkarteAbzaehlen = false
VAR hatKarteAbzaehlen = false
// Dialogprüfung 17.11.2026: endeAkt1Gesehen setzt cedar-creek-aussen.ink; hier nur gelesen, damit
// Coach und Sam nach Akt 1 nicht mehr vom kommenden Samstag in Cedar Creek reden.
VAR endeAkt1Gesehen = false
VAR zuegeMapleFallsClubkampf = 0
VAR nadelRiverton = 0
VAR nadelIronwood = 0
VAR einladungGesehen = false
// Läuft eine Revanche um eine bessere Nadel? Dann reagiert coach_nach_revanche auf den Ausgang.
VAR revancheMapleFalls = false
// Aus capital-arena-aussen.ink: Nach dem Abschied spricht Ambrose nicht mehr. Hier nur gelesen.
VAR abschiedGesehen = false
VAR nadelSiliconBay = 0
// Partiebesprechung (Wunsch des Autors, 25.11.2026; docs/spiel/auftraege/partiebesprechung_25-11.md):
// Nach dem ersten Clubkampf kündigt Ambrose an, dass man jede Partie im Tagebuch mit ihm
// durchgehen kann. Die Hülle zeigt „Besprechen“ erst danach (regeln/besprechung.ts).
VAR besprechungAngekuendigt = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Coach Delgado

=== coach ===
{not amplatz: -> coach_unterwegs}
{
- not clubBeigetreten: -> coach_erstes_treffen
- not (reiheSamBestanden and reiheJunoBestanden): -> coach_reihe_offen
- nadelMapleFalls == 0 and not samPartieGeschafft(): -> coach_sam_partie_offen
- nadelMapleFalls > clubkampfBesprochen: -> coach_nach_sieg
- revancheMapleFalls: -> coach_nach_revanche
- nadelMapleFalls > 0 and not kenntHale: -> victor
- nadelMapleFalls == 0 and ausgangMapleFallsClubkampf == "niederlage": -> coach_nach_niederlage
- nadelMapleFalls == 0: -> coach_clubkampf
- else: -> coach_alltag
}

// Eingang des Clubraums (orte.json) beim ersten Betreten nach dem Schulvormittag: Der Held sieht den Raum
// zum ersten Mal, Juno kommt zu ihm, danach der Coach (Befund des Autors, 23.12.2026).
=== raum_zwoelf ===
Room 12, ground floor, a view of the flagpole. The desks are pushed together into four islands. #sprecher:erzaehler #gehe:held>15,11>nebenbei;junoClub>held>nebenbei
Trophies from 1994, a poster: COUNT FIRST. #sprecher:erzaehler #schwenk:plakatZaehlen
~ raumZwoelfGesehen = true
// Verifizierer, Teil 115: An der Tür standen alle drei hochkant unter dem Dialogfeld; der Held geht in den Gang.
// Verifizierer, Teil 108: Der Coach stand 9 Felder weg und wartete; er kommt jetzt selbst und spricht an.
-> coach_erstes_treffen

=== coach_erstes_treffen ===
// Szene 5, zweiter Teil, nach dem Roman, Kapitel 5, und der Dialogprüfung (VM30 bis VM33).
~ clubBeigetreten = true
// Der Schulvormittag (Stundenbrücke H1) läuft seit dem 23.12.2026 vor dem Betreten (maple-falls-aussen.
// schulvormittag), die Beschreibung des Raums beim Betreten (raum_zwoelf). Nur alte Spielstände, die
// schon vorher im Clubraum standen, bekommen beides hier.
{not schulVormittagGesehen:
    ~ schulVormittagGesehen = true
    In math Juno slides you a note: a chessboard drawn in squares, underneath “Room 12! After the last period!!” #sprecher:erzaehler #szenenbild:brueckeSchulVormittag
    At recess she shows you the way. Twice, in case you forget. #sprecher:erzaehler
    After the last period: Room 12, ground floor, a view of the flagpole. The desks are pushed together into four islands. #sprecher:erzaehler #klang:schulglocke #uhr:14 #szenenbild:aus
}
Line up! Juno, who have you brought me? #sprecher:coachDelgado #stimmung:laechelt #klang:klatschen #gehe:coachDelgado>held
A fourth board, Coach. #sprecher:juno #stimmung:froh #gehe:junoClub>held>nebenbei
Well, we'll see about that. Delgado. #sprecher:coachDelgado #stimmung:laechelt
Math for sixth and eighth grade, chess always. #sprecher:coachDelgado #stimmung:laechelt
Welcome to the team that isn't one yet. We're working on it. #sprecher:coachDelgado #stimmung:froh
County league is played four to a team. Whoever wins the club pin plays. #sprecher:coachDelgado #stimmung:laechelt
You win the pin against me. #sprecher:coachDelgado #stimmung:laechelt
* [“Against you?”]
    Against me. But first you show me that you can count. #sprecher:coachDelgado #stimmung:laechelt
    Sam and Juno have puzzles for you. #sprecher:coachDelgado #stimmung:laechelt
* [“What do I have to do?”]
    First the puzzles from Sam and Juno. Then a game against Sam, then one against me. #sprecher:coachDelgado #stimmung:neutral
- That's the law here, and I'm the police. #sprecher:coachDelgado #stimmung:froh #klang:pfiff
In the middle of the room a boy sits at a board, his feet up on the chair opposite. He's been listening the whole time without looking over. That's Sam. #sprecher:erzaehler #schwenk:sam
// Lektorat 19.11.2026: Wer das Brett schon angesehen hat (ansehen-maple-falls), liest es nicht zweimal.
{angesehenBrettOhneDame:The eraser is still standing on d8. #sprecher:erzaehler}
{not angesehenBrettOhneDame:One of the boards is missing its black queen. An eraser stands in her place. #sprecher:erzaehler}
{not angesehenBrettOhneDame:
    An eraser for a queen. I've seen worse, but not often. #sprecher:ambrose #stimmung:lacht
}
~ setzeSzene("akt1.ersterSchultag")
-> END

=== coach_reihe_offen ===
{
- not reiheSamBestanden: Start with Sam, then Juno. #sprecher:coachDelgado #stimmung:neutral
- else: You've done Sam's. Now just Juno's. #sprecher:coachDelgado #stimmung:laechelt
She wrote the puzzles down herself. #sprecher:coachDelgado #stimmung:laechelt
}
{reiheSamBestanden:
    Juno waves to you from the next table, a notebook in her hand. #sprecher:erzaehler #gehe:held>junoClub
    -> juno
}
-> END

=== coach_clubkampf ===
{gespieltSamRevanche() and ausgangMapleFallsClubkampf == "" and not pauseVorClubkampfGesehen: -> pause_vor_clubkampf}
// Szene 11 nach dem Roman, Kapitel 8, und der Dialogprüfung (VM57 bis VM60). Stimmung:
// Herzklopfen, das erste echte. Klang: Clubkampf-Thema mit Schlagwerk; die Pfeife liegt auf dem Pult.
Today one desk is cleared for the match. The room goes quiet. #sprecher:erzaehler #musik:mapleFalls.clubkampf
The whistle lies on the teacher's desk. #sprecher:erzaehler
The puzzles are done, and you held your own at Sam's board. Then it's time: you against me, for the club pin. #sprecher:coachDelgado #stimmung:nachdenklich
One game. I play the way I play; I won't give you anything. #sprecher:coachDelgado #stimmung:nachdenklich
If you lose, you come back, as often as you like. #sprecher:coachDelgado #stimmung:nachdenklich
She lays a pin on the table. A small metal maple leaf with a checkerboard pattern in it. #sprecher:erzaehler
* [“I'm ready.”]
    Your hands are cold. #sprecher:erzaehler
    You won't need the cards. #sprecher:ambrose #stimmung:laechelt
    * * [“How do you know?”]
        I don't. I'm saying it so you'll stop shaking. #sprecher:ambrose #stimmung:laechelt
        -> coach_partie
* [“Not yet.”]
    No problem. The board isn't going anywhere. #sprecher:coachDelgado #stimmung:laechelt
    -> END

// Kurze Pause nach Sams Revanche (Balance, 15.11.2026): Wer die Revanche direkt vor dem Clubkampf
// spielt, hätte sonst etwa 50 Minuten Schach am Stück (RO5).
=== pause_vor_clubkampf ===
~ pauseVorClubkampfGesehen = true
Coach Delgado looks from Sam's board to you and back again. #sprecher:erzaehler
Two games in a row? Not in my club. #sprecher:coachDelgado #stimmung:laechelt #klang:pfiff
Five-minute break, window open, drink some water. #sprecher:coachDelgado #stimmung:laechelt
My first county championship. Three games in one afternoon. #sprecher:coachDelgado #stimmung:nachdenklich
I lost the third one on move eleven. #sprecher:coachDelgado #stimmung:nachdenklich
Not because the boy was better. Because I was hungry. #sprecher:coachDelgado #stimmung:lacht
That's not on any trophy. #sprecher:coachDelgado #stimmung:lacht
Juno presses half an apple into your hand and bites into the other half. #sprecher:erzaehler #gehe:junoClub>held
This half is for your head. The other's for your nerves. #sprecher:juno #stimmung:lacht
It's not in any book. Only in mine. #sprecher:juno #stimmung:lacht
Outside, the rope slaps against the flagpole. You count along until you forget to count. #sprecher:erzaehler
Pausing when you want to play on right away. I could never do that. #sprecher:ambrose #stimmung:lacht
Do it better than I did. #sprecher:ambrose #stimmung:lacht
-> coach_clubkampf

// Partie gegen Sam bestanden: einmal gewonnen oder remis (zählt wie bei den Clubpartien).
=== function samPartieGeschafft() ===
~ return siegeMapleFallsSamPartie + remisMapleFallsSamPartie > 0

=== function gespieltSamPartie() ===
~ return ausgangMapleFallsSamPartie != "" and ausgangMapleFallsSamPartie != "abgebrochen"

=== function gespieltSamRevanche() ===
~ return ausgangMapleFallsSamRevanche != "" and ausgangMapleFallsSamRevanche != "abgebrochen"

=== coach_partie ===
~ beginnePartie("mapleFalls.clubkampf")
-> END

=== coach_nach_sieg ===
~ revancheMapleFalls = false
~ clubkampfBesprochen = nadelMapleFalls
{ausgangMapleFallsClubkampf == "remis":
    A draw! That was close. #sprecher:coachDelgado #stimmung:ueberrascht
    You've got the bronze pin. We'll play for a better one whenever you like. #sprecher:coachDelgado #stimmung:laechelt
- else:
    She tips over her king. Gently, with one finger. #sprecher:erzaehler #pause #musik:aus
    Final whistle! Good game! #sprecher:coachDelgado #stimmung:froh #klang:pfiff_finger
    You counted when I didn't. #sprecher:coachDelgado #stimmung:froh
}
She pins it on you herself, a little crooked. #sprecher:erzaehler #klang:fanfare
{heimwegNadelGesehen:One step better than the old one. That's how it's done.|Fourth board. Saturday we play in Cedar Creek.} #sprecher:coachDelgado #stimmung:laechelt #musik:karte
{not heimwegNadelGesehen:
    Juno hugs you so hard the journal falls to the floor. #sprecher:erzaehler #gehe:junoClub>held
    {samVersoehnt:Told you so.|Not bad. For a fourth board.} #sprecher:sam #stimmung:froh #gehe:sam>held
}
// Den Mentor-Zug gibt es erst nach dem Clubkampf von Cedar Creek (Roman und Story-Bibel,
// Entscheidung des Hauptchats 13.11.2026; quests.json, cedarCreek.clubkampf).
{not heimwegNadelGesehen:
    -> pratt_und_heimweg ->
}
~ setzeSzene("akt1.clubnadelMapleFalls")
// Auftritt (Befund des Autors, 26.11.2026): Hale und {rivale} kommen gleich nach der Nadel, statt
// schon im Raum zu stehen und erst zu erscheinen, wenn man den Coach noch einmal anspricht.
{not victorGesehen and not kenntHale:
    -> victor_trifft
}
-> END

=== coach_nach_niederlage ===
// Trost je Versuch (24.12.2026): serieMapleFallsClubkampf zählt die Niederlagen in Folge (regeln/niederlagenserie.ts);
// ab der dritten schlägt Ambrose eine Karte vor (Regel R34, Punkt 5).
// Spieltest Akt 1 (8.12.2026 abends, Bündel M): Nach einer kurzen Niederlage (Aufgabe nach wenigen
// Zügen, schnelles Matt) passte „gut gekämpft“ / „lange gehalten“ nicht; die Länge entscheidet.
{
- serieMapleFallsClubkampf >= 3:
    You're sitting here again. I can't teach anybody that, you bring it with you. #sprecher:coachDelgado #stimmung:laechelt
- zuegeMapleFallsClubkampf < 15:
    {serieMapleFallsClubkampf >= 2:That was quick. Too quick, for you and for me.|That was quick. Never mind, almost everybody here rushes the first time.} #sprecher:coachDelgado #stimmung:laechelt
- serieMapleFallsClubkampf == 2:
    Not this time either. But you're back, and that counts for more with me. #sprecher:coachDelgado #stimmung:laechelt
- else:
    Today wasn't your day. But you fought well in the opening. #sprecher:coachDelgado #stimmung:laechelt
}
Again? I've got time, and cookies. #sprecher:coachDelgado #stimmung:laechelt
// Ambrose nach dem verlorenen Clubkampf (schwacher Spieler im Durchlauf, 19.11.2026: vorher
// sprach nur der Clubchef). Nach dem Abschied schweigt er.
{ambroseDa():
    {
    - serieMapleFallsClubkampf >= 3:
        {hatKarteGefahrenradar:Take the Danger Radar to the board. It shows you what's hanging. You find the move yourself.|Ask yourself before every move: what's hanging on my side? Nothing else, for one whole game.} #sprecher:ambrose #stimmung:nachdenklich
    - zuegeMapleFallsClubkampf < 15:
        {serieMapleFallsClubkampf >= 2:You didn't count. Not once.|My first game was even shorter. I just don't talk about it.} #sprecher:ambrose #stimmung:nachdenklich
        Count first, then try again. #sprecher:ambrose #stimmung:nachdenklich
    - serieMapleFallsClubkampf == 2:
        Two losses. I used to have whole winters of them. #sprecher:ambrose #stimmung:nachdenklich
        Pick one single mistake, and just don't make that one again. #sprecher:ambrose #stimmung:nachdenklich
    - else:
        The coach is right about the opening. After that you stopped counting. #sprecher:ambrose #stimmung:nachdenklich
        Count first, then try again. #sprecher:ambrose #stimmung:nachdenklich
    }
    -> besprechung_ankuendigen ->
}
* [“Again.”]
    -> coach_partie
* [“Not now.”]
    No problem. The board will wait. #sprecher:coachDelgado #stimmung:laechelt
    -> END

// Lektorat Akt 2 (17.11.2026): der Satz zum Stand der Reise, damit der Coach mit vier Nadeln
// nicht mehr von Cedar Creek redet.
=== function coachStand() ===
{
- abschiedGesehen:
    ~ return "I wrote down every move at the Arena. The notebook stays here at the club."
- nadelSiliconBay > 0:
    ~ return "Your games are all in my folder. The next one goes on top."
- einladungGesehen:
    ~ return "Silicon Bay. Send me every game you play there. The games, not the numbers."
- nadelIronwood > 0:
    ~ return "Four pins. I dusted off the trophy case. Just in case."
- nadelRiverton > 0:
    ~ return "Riverton done! I've already signed us up for Ironwood. Four boards."
- endeAkt1Gesehen:
    ~ return "Cedar Creek is behind you. To Riverton it's through the cedar woods; the trail starts at the dock in Cedar Creek."
- else:
    ~ return "Saturday, Cedar Creek. Be on time, or I blow the whistle."
}

=== coach_alltag ===
{nadelMapleFalls < 3:
    {~Another go at the pin? Gold is only for a game with no help at all; just say the word.|{coachStand()}} #sprecher:coachDelgado #stimmung:laechelt
- else:
    {~Gold pin, with no help at all! I tell everyone who'll listen.|{coachStand()}} #sprecher:coachDelgado #stimmung:froh
}
+ {nadelMapleFalls > 0 and nadelMapleFalls < 3} [“Another game for the pin.”]
    ~ revancheMapleFalls = true
    -> coach_partie
+ [“See you tomorrow, Coach.”]
    -> END

// ---------------------------------------------------------------- Nach der Nadel (Roman, Kapitel 8)

// Neu gegenüber der Story-Bibel: Mr. Pratt an der Tür (die Stadt nimmt den Sieg wahr) und das
// Heimweg-Gespräch, der erste Schritt in Ambroses Bogen (schön gegen richtig). Nur nach der
// ersten Nadel, etwa eine Minute. Klang: nach der Siegfanfare Stille, dann Abendgeräusche; die
// Laternen gehen an.
// Mr. Pratt an der Tür des Clubraums, wenn man ihn vor dem Coach anspricht (mapleFalls.prattClub).
=== pratt_club ===
The janitor wipes the frame of the trophy case and nods at you. The coach first, his look says. #sprecher:erzaehler
-> END

=== pratt_und_heimweg ===
~ heimwegNadelGesehen = true
// Anwesenheit (25.11.2026): Mr. Pratt steht nach der ersten Nadel an der Tür des Clubraums
// (mapleFalls.prattClub, bis zu diesem Gespräch) und geht danach hinaus.
The janitor stands in the doorway, a rag in his hand, looking at the trophies from 1994. #sprecher:erzaehler #schwenk:12,13
They counted too. Before they captured. #sprecher:pratt #stimmung:nachdenklich
Then he leaves again. #sprecher:erzaehler #gehe:prattClub>schule #schwenk:held
For a long time Ambrose says nothing. Outside the window the streetlights come on, one after another. #sprecher:erzaehler #pause #licht:abend #musik:aus #uhr:abend
It wasn't a beautiful game. #sprecher:ambrose #stimmung:nachdenklich
* [“But I didn't lose it.”]
    No. You counted until there was nothing left. #sprecher:ambrose #stimmung:nachdenklich
    Bookkeeping, move by move. #sprecher:ambrose #stimmung:nachdenklich
* [“What's a beautiful game?”]
    One people still talk about in a hundred years. This one they'll talk about tomorrow. #sprecher:ambrose #stimmung:nachdenklich
- In my day nobody would have written a game like that down. #sprecher:ambrose #stimmung:streng
* [“Are you disappointed?”]
- The lamplight falls through the window onto the board. You can almost see through him. #sprecher:erzaehler #pause
No. #sprecher:ambrose #stimmung:still #pause:3
No. That's the strange thing. #sprecher:ambrose #stimmung:still #musik:karte
->->

// Partiebesprechung (25.11.2026): einmal nach dem ersten Clubkampf. Nach einer Niederlage beim Coach;
// nach dem Sieg seit dem 25.12.2026 nicht mehr mitten in „Bist du enttäuscht?“, sondern wenn {held}
// das Tagebuch aufschlägt (victor_ambrose) oder die Partie gegen {rivale} verschiebt, also immer vor
// der nächsten freien Partie. Danach steht im Tagebuch bei jeder Partie „Besprechen“.
=== besprechung_ankuendigen ===
{besprechungAngekuendigt: ->->}
~ besprechungAngekuendigt = true
{heimwegNadelGesehen:Turn back a few pages in your journal, child. Your games are in there too.|One more thing. This game is in your journal too.} #sprecher:ambrose #stimmung:nachdenklich
Next to your games it now says “Review.” Then we go through them together, move by move, you and I. #sprecher:ambrose #stimmung:laechelt
I'll tell you where it was good and where it wasn't. Nothing more, for now. #sprecher:ambrose #stimmung:nachdenklich
->->

// ---------------------------------------------------------------- Sam

=== sam ===
{not amplatz: -> sam_unterwegs}
{
- not clubBeigetreten: -> sam_vor_dem_coach
- not samGetroffen: -> sam_erstes_treffen
- not reiheSamBestanden: -> sam_reihe
- reiheJunoBestanden and nadelMapleFalls == 0 and not samPartieGeschafft(): -> sam_partie
// Sams Klage startet die Nebenquest „Sams Dame“, die die erste Lektion mit Ambrose voraussetzt; wer
// vorher kommt, hört nur den Alltag, sonst wäre die Quest verpasst (Gesamtsimulation, 15.11.2026).
- not samKlagt and (ausgangMapleFallsErsteLektion == "" or ausgangMapleFallsErsteLektion == "abgebrochen"): -> sam_alltag
- not samKlagt: -> sam_klagt
- not todsuendenBestanden: -> sam_klagt_wieder
- todsuendenBestanden and (ausgangMapleFallsSamRevanche == "" or ausgangMapleFallsSamRevanche == "abgebrochen"): -> sam_revanche_angebot
- ausgangMapleFallsSamRevanche == "sieg" and not samVersoehnt: -> sam_nach_revanche
- ausgangMapleFallsSamRevanche != "" and ausgangMapleFallsSamRevanche != "sieg": -> sam_revanche_angebot
- else: -> sam_alltag
}

// Sams Aufgaben erst nach dem ersten Treffen mit dem Coach: Die Quest „Das vierte Brett“ beginnt dort
// und wartet zuerst auf Sams Reihe; vorher bestanden, hing sie für immer (Chaos-Prüfung, 14.11.2026).
=== sam_vor_dem_coach ===
In the middle of the room a boy sits at a board, his feet up on the chair opposite, not looking up. #sprecher:erzaehler #schwenk:sam
Coach first. No lineup, no puzzles. #sprecher:sam #stimmung:laechelt
-> END

=== sam_erstes_treffen ===
~ samGetroffen = true
Fourth board? We've got a first board. #sprecher:sam #stimmung:laechelt
Me. That's enough. #sprecher:sam #stimmung:laechelt
I bring the queen out on move two. Works every time. #sprecher:sam #stimmung:laechelt
Almost every time. #sprecher:coachDelgado #stimmung:laechelt #schwenk:coachDelgado
Almost every time. #sprecher:sam #stimmung:nachdenklich #schwenk:held
Then he grins, because he can't help it. #sprecher:erzaehler
* [“Show me your puzzles.”]
    -> sam_reihe
* [“In a minute.”]
    Sure. If you dare. #sprecher:sam #stimmung:laechelt
    -> END

=== sam_reihe ===
Here. That piece is just standing there like a present. #sprecher:sam #stimmung:laechelt
Go on, take it. #sprecher:sam #stimmung:laechelt
* [“Count first.”]
    Boring. But fine. #sprecher:sam #stimmung:laechelt
    ~ beginneAufgaben("mapleFalls.reiheSam")
    -> END
* [“In a minute.”]
    -> END

=== sam_klagt ===
// Szene 9 nach dem Roman, Kapitel 6, und der Dialogprüfung (VM48 bis VM51).
~ samKlagt = true
Sam has his head down on the table. #sprecher:erzaehler
The boss lady got trapped. Again. #sprecher:sam #stimmung:bitter
That doesn't count, that was bad luck! #sprecher:sam #stimmung:bitter
How many times was it bad luck? I've got eleven. #sprecher:juno #stimmung:laechelt #gehe:junoClub>held
You write that down? #sprecher:sam #stimmung:ueberrascht
I write everything down. #sprecher:juno #stimmung:froh
* [“Want me to show you why?”]
    You? Me? … #sprecher:sam #stimmung:ueberrascht
    Okay. Okay. #sprecher:sam #stimmung:ueberrascht
    Show me that counting thing again. #sprecher:sam #stimmung:ueberrascht
    ~ beginneAufgaben("mapleFalls.todsuenden")
    -> END
* [“There's no such thing as bad luck in chess.”]
    Pfft. You sound like the coach. #sprecher:sam #stimmung:bitter
    Fine. Show me what you mean. #sprecher:sam #stimmung:nachdenklich
    ~ beginneAufgaben("mapleFalls.todsuenden")
    -> END

=== sam_klagt_wieder ===
So? Are you going to show me why the boss lady always gets trapped? #sprecher:sam #stimmung:nachdenklich
* [“Yes, let's go.”]
    ~ beginneAufgaben("mapleFalls.todsuenden")
    -> END
* [“In a minute.”]
    -> END

=== sam_revanche_angebot ===
{not lernkarteAbzaehlen:
    ~ lernkarteAbzaehlen = true
    Sam slides a card across the table to you. On it, two hands counting pieces. #sprecher:erzaehler
    {hatKarteAbzaehlen:
        Oh, you've already got that one. Then keep counting – I'll try too. #sprecher:sam #stimmung:laechelt
    - else:
        The coach gave it to me once. I never used it. #sprecher:sam #stimmung:laechelt
        You count anyway. #sprecher:sam #stimmung:laechelt
        ~ gibKarte("abzaehlen")
    }
}
{ausgangMapleFallsSamRevanche == "" or ausgangMapleFallsSamRevanche == "abgebrochen":
    // Lektorat Akt 1, 17.11.2026: keine „Revanche“ ohne frühere Partie. Seit 14.12.2026 spielt {held}
    // vor dem Clubkampf gegen Sam (mapleFalls.samPartie); wer die schon hatte, hört „Revanche“.
    Okay. The queen stays home for now. #sprecher:sam #stimmung:laechelt
    {gespieltSamPartie():A rematch? Now?|A game? Now?} #sprecher:sam #stimmung:laechelt
- else:
    {ausgangMapleFallsSamRevanche == "niederlage":
        Again? Sure! #sprecher:sam #stimmung:laechelt
        But this time watch your pieces better. #sprecher:sam #stimmung:laechelt
    - else:
        Again! This time I'll do everything right, almost everything. #sprecher:sam #stimmung:laechelt
    }
}
* {not gespieltSamRevanche() and not gespieltSamPartie()} [“One game.”]
    ~ beginnePartie("mapleFalls.samRevanche")
    -> END
* {gespieltSamRevanche() or gespieltSamPartie()} [“Rematch.”]
    ~ beginnePartie("mapleFalls.samRevanche")
    -> END
* [“In a minute.”]
    -> END

=== sam_nach_revanche ===
// Der Tipp zur Trainerin ist Sams Lohn nach der Revanche (Roman, Kapitel 6; Dialogprüfung VM49).
~ samVersoehnt = true
Okay. The boss lady stayed home like a good girl. #sprecher:sam #stimmung:laechelt
I still lost. #sprecher:sam #stimmung:laechelt
You're good, {held}. Not as good as me. #sprecher:sam #stimmung:froh
Not yet. #sprecher:sam #stimmung:froh
He keeps talking without you asking. #sprecher:erzaehler
The coach only looks at her own attack. Always. #sprecher:sam #stimmung:nachdenklich
// Lektorat der Lesefassung, 17.11.2026: Wer die Nadel schon hat, bekommt den Tipp nicht mehr als Aussicht.
I never managed to use that. {nadelMapleFalls > 0:You did, by the look of it.|But maybe you can.} #sprecher:sam #stimmung:laechelt
Juno writes it in the journal. With glitter. #sprecher:erzaehler #gehe:junoClub>held
-> END

=== sam_alltag ===
// Dialogprüfung 17.11.2026: Der Satz über den Coach erst mit der Nadel, „Zug sechs“ erst nach Sams
// Dame, Cedar Creek nach Akt 1 als Rückblick.
{
- nadelMapleFalls == 0 and samVersoehnt:
    {~Queen out on move six. I'm working on it.|The coach says I move too fast. I say: everyone else moves too slow!} #sprecher:sam #stimmung:laechelt
- nadelMapleFalls == 0:
    {~The coach says I move too fast. I say: everyone else moves too slow!|Those trophies are from 1994. Time for a new one!} #sprecher:sam #stimmung:laechelt
- samVersoehnt:
    {~Queen out on move six. I'm working on it.|You cracked the coach, respect. Took me three years.|{endeAkt1Gesehen:In Cedar Creek they play in a library. I whispered the whole time. Me!|Cedar Creek has a library for a club. What do they play there, quietly?}} #sprecher:sam #stimmung:laechelt
- else:
    {~You cracked the coach, respect. Took me three years.|{endeAkt1Gesehen:In Cedar Creek they play in a library. I whispered the whole time. Me!|Cedar Creek has a library for a club. What do they play there, quietly?}} #sprecher:sam #stimmung:laechelt
}
-> END

// Pflichtpartie gegen Sam (Auftrag des Autors, 14.12.2026): nach beiden Aufgabenreihen, vor dem
// Clubkampf. Sam ist erstes Brett und lässt niemanden an den Coach, der nicht gegen ihn gespielt hat.
=== coach_sam_partie_offen ===
The puzzles are done. But Sam wants to see you at the board first, a real game. #sprecher:coachDelgado #stimmung:laechelt
First board tests fourth board. It's always been that way. #sprecher:coachDelgado #stimmung:laechelt
Sam is already at his board by the window, setting up the pieces. #sprecher:erzaehler #gehe:held>sam
-> sam

=== sam_partie ===
{ausgangMapleFallsSamPartie == "niederlage": -> sam_partie_wieder}
Sam takes his feet off the chair across from him and pushes it toward you with his shoe. #sprecher:erzaehler #schwenk:sam
Puzzles are puzzles. Nobody sits across from you. #sprecher:sam #stimmung:laechelt
Whoever wants the coach plays me first. First board. #sprecher:sam #stimmung:laechelt
* [“Sit down.”]
    I'm already sitting. You sit down. #sprecher:sam #stimmung:lacht
    ~ beginnePartie("mapleFalls.samPartie")
    -> END
* [“In a minute.”]
    Sure. The board isn't going anywhere. Neither am I. #sprecher:sam #stimmung:laechelt
    -> END

=== sam_partie_wieder ===
Another one? Sure. I'm warmed up. #sprecher:sam #stimmung:laechelt
* [“One more.”]
    ~ beginnePartie("mapleFalls.samPartie")
    -> END
* [“Not now.”]
    -> END

// Rückmeldung nach der Partie (begegnungen.json `danach`).
=== sam_partie_danach ===
{ausgangMapleFallsSamPartie:
- "sieg":
    Okay. Okay. That counts. #sprecher:sam #stimmung:ueberrascht
    Juno draws a star in her notebook, a big one. #sprecher:erzaehler #gehe:junoClub>held
    Go to the coach before I change my mind. She's waiting. #sprecher:sam #stimmung:laechelt
    -> END
- "remis":
    A draw. Against me. #sprecher:sam #stimmung:nachdenklich
    That counts. Just don't tell anyone. The coach is waiting, go on. #sprecher:sam #stimmung:laechelt
    -> END
- "niederlage":
    Sam leans back and folds his arms behind his head. #sprecher:erzaehler #schwenk:sam
    See? Works. Almost always. #sprecher:sam #stimmung:lacht
    {zuegeMapleFallsSamPartie > 0 and zuegeMapleFallsSamPartie < 15:That was quick. You hadn't even started counting.|You started well. Then you stopped counting.} #sprecher:sam #stimmung:laechelt
    I'm beatable today. Honestly. #sprecher:sam #stimmung:laechelt
    * [“One more.”]
        ~ beginnePartie("mapleFalls.samPartie")
        -> END
    * [“Not now.”]
        -> END
- else:
    -> sam
}

// ---------------------------------------------------------------- Juno im Club

=== juno ===
{
- not clubBeigetreten: -> juno_vor_dem_coach
- not reiheSamBestanden: -> juno_erst_sam
- not reiheJunoBestanden: -> juno_reihe
- else: -> juno_club_alltag
}

// Seit dem 23.12.2026 steht Juno schon beim ersten Betreten im Raum (raum_zwoelf).
=== juno_vor_dem_coach ===
That's Coach Delgado up front. Go on, say hi. #sprecher:juno #stimmung:froh
-> END

=== juno_erst_sam ===
Sam first, then me. The coach wants it that way. #sprecher:juno #stimmung:laechelt
And otherwise Sam gets grumpy. #sprecher:juno #stimmung:laechelt
-> END

=== juno_reihe ===
I've got puzzles for you! I wrote them down, but I can't read my handwriting. #sprecher:juno #stimmung:lacht
Can you? They're moves in notation. #sprecher:juno #stimmung:froh
And a mate in one, I found that one myself. #sprecher:juno #stimmung:laechelt
* [“Hand them over.”]
    ~ beginneAufgaben("mapleFalls.reiheJuno")
    -> END
* [“In a minute.”]
    I'm not going anywhere. I've got cookies. #sprecher:juno #stimmung:lacht
    -> END

=== juno_club_alltag ===
{~The club journal is growing! Soon I'll need a second one.|Sam is almost nice today. I underlined the date.|I won a piece against the coach and then lost seven. But I won one!|For every good move I stick on a star. There aren't many stars.} #sprecher:juno #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Victor

=== victor ===
{
- not victorGesehen: -> victor_trifft
- ausgangMapleFallsVictor == "" or ausgangMapleFallsVictor == "abgebrochen": -> victor_wartet
- not kenntHale: -> victor_nachher
- else: -> victor_weg
}

=== victor_trifft ===
// Szene 12 nach dem Roman, Kapitel 9, und der Dialogprüfung (VM61, VM62). Stimmung: kalt, kurz,
// ein Stich. Graham Hale ist freundlich und müde, nicht böse; Victor kühl, genau ein Riss.
// Klang: Beim Wagen setzt die Musik aus; Victors Thema kalt; in der Partie ein Metronom; bei
// „Hale“ ein tiefer Ton, Ambroses Thema bricht ab.
~ victorGesehen = true
// Anwesenheit (Befund des Autors, 25.11.2026): Hale und {rivale} kamen nur im Text, im Bild stand
// niemand. Auftritt (Befund des Autors, 26.11.2026): Sie standen dann schon nach der Partie im Raum.
// Jetzt warten sie unsichtbar in der Tür (orte.json, auftritt.wartet „nicht victorGesehen“), kommen
// mit dem #gehe der Erzählzeile herein (Hale zum Coach, {rivale} ans Fenster) und gehen am Ende
// durch die Tür hinaus (#gehe:…>schule, oberwelt/auftrittsbild.ts).
A black car pulls up in front of the school. A man gets out, a phone at his ear, a second one in his hand. #sprecher:erzaehler #pause #musik:aus #klang:wagen
Then he's standing in the doorway and comes in, {rivalin:a girl|a boy} behind him. #sprecher:erzaehler #gehe:haleClub>18,5;victorClub>9,3
Coach Delgado has zipped her track jacket all the way up. #sprecher:erzaehler #schwenk:coachDelgado
The man shakes everyone's hand, yours too. He has a friendly, tired face. #sprecher:erzaehler #gehe:haleClub>held
// Plausibilität Akt 1 (11.12.2026): Kim nennt ihn im Diner „Graham Hale“; hier hört {held} den Namen.
Graham Hale. Pleased to meet you. #sprecher:grahamHale #stimmung:laechelt
A program that never gets sick and never loses patience. Perfect Move. #sprecher:grahamHale #stimmung:laechelt
Chess for the future. #sprecher:grahamHale #stimmung:laechelt
What does it cost? #sprecher:coachDelgado #stimmung:nachdenklich
For pilot schools, nothing at first. #sprecher:grahamHale #stimmung:laechelt
By the window stands {rivalin:the girl|the boy} with arms folded, not sitting down. #sprecher:erzaehler #schwenk:9,3
The kid comes over and looks at your pin. #sprecher:erzaehler #gehe:victorClub>13,6 #schwenk:held
{rivale} Hale. Show me what a pin is worth around here. #sprecher:victor #stimmung:kalt #musik:victor
In your bag, Ambrose breaks off in the middle of a sentence. #sprecher:erzaehler #klang:hale #pause:3 #schwenk:held
-> victor_wartet

=== victor_wartet ===
I don't play beginners from the start. My trainer gives me positions. #sprecher:victor #stimmung:bitter #gehe:victorClub>held
Ruy Lopez, move twelve. You have Black, a knight down and two pawns up. #sprecher:victor #stimmung:kalt
I'm telling you beforehand so you don't complain afterward. #sprecher:victor #stimmung:bitter
A knight … against two pawns. Nobody has to win that. Play, child. #sprecher:ambrose #stimmung:still
Don't ask me anything now. #sprecher:ambrose #stimmung:still
* [“I'll play.”]
    -> victor_partie
* [“That's not fair.”]
    It's exact. Fair is something else. #sprecher:victor #stimmung:kalt
    -> victor_partie
* [“Not now.”]
    Of course. #sprecher:victor #stimmung:bitter
    // Wer hier verschiebt, spielt vielleicht erst andere Partien: Dann kündigt Ambrose es jetzt an.
    -> besprechung_ankuendigen ->
    -> END

=== victor_partie ===
// Regelwerk R33: Weiß Victor, Schwarz der Leser in einer Trainingsstellung um Zug 12 mit einem
// Springer weniger, Karten gesperrt; die Begegnung steht in begegnungen.json.
~ beginnePartie("mapleFalls.victor")
{rivale} is faster than you: the position is already set when you look. #sprecher:erzaehler
-> END

=== victor_nachher ===
// kenntHale erst in victor_ambrose: Wer hier abbricht, sieht das Nachgespräch noch einmal; sonst
// hing die Quest „Besser werden“ vor victor_ambrose (Chaos-Prüfung, 14.11.2026).
{ausgangMapleFallsVictor == "niederlage":
    -> victor_niederlage
- else:
    -> victor_ueberrascht
}

=== victor_niederlage ===
~ setzeSzene("akt1.victorNiederlage")
At some point {rivale} leans back the width of a finger. #sprecher:erzaehler #gehe:victorClub>held;haleClub>held
That'll do. #sprecher:victor #stimmung:bitter
{zuegeMapleFallsVictor > 0 and zuegeMapleFallsVictor < 13:That was lost before you noticed.|You lost on move twelve. You just didn't notice the rest.} #sprecher:victor #stimmung:kalt
{rivale} puts the pieces away, each in its slot. No handshake. #sprecher:erzaehler
Well played, {rivale}. Faster next time, okay? #sprecher:grahamHale #stimmung:nachdenklich
We have another appointment this evening. #sprecher:grahamHale #stimmung:nachdenklich
Something crosses {rivale}'s face. Very briefly. #sprecher:erzaehler #pause
Yes. #sprecher:victor #stimmung:riss
Then they're gone. #sprecher:erzaehler #gehe:victorClub>schule;haleClub>schule
{rivalin:That girl|That boy} wasn't nice. #sprecher:juno #stimmung:nachdenklich #pause #gehe:junoClub>held
Nobody disagrees. #sprecher:erzaehler
But good, though. Really good. #sprecher:juno #stimmung:nachdenklich
-> victor_ambrose

=== victor_ueberrascht ===
~ victorUeberrascht = 1
~ setzeSzene("akt1.victorUeberrascht")
{rivale} looks at the board. For three seconds, not a single movement. #sprecher:erzaehler #pause:3 #gehe:victorClub>held;haleClub>held
Luck. That happens once. #sprecher:victor #stimmung:kalt
{rivale}? We're leaving. #sprecher:grahamHale #stimmung:nachdenklich
{rivale} leaves without turning around. Juno holds up her hand for a high five. #sprecher:erzaehler #gehe:victorClub>schule;haleClub>schule;junoClub>held
-> victor_ambrose

=== victor_ambrose ===
// ereignisfolge (8.12.2026): Die Fassung „bildschirm“ gilt erst beim nächsten Betreten (orte.json
// fassung_beim_betreten); in dieser Szene liegt nur Hales Prospekt auf dem Pult.
~ kenntHale = true
// Roman, Kapitel 9 (neu): Der Bildschirm bleibt im Clubraum stehen; Coach Delgado ist verlockt,
// nicht böse (docs/spiel/19, Abschnitt 3). Ihre Entscheidung fällt in Akt 2. Klang: Konzernmotiv
// (ein kalter Ton), dann Stille. Danach still wie auf dem Dachboden im Roman: nur Wind.
Hale's brochure lies on the desk. A screen on it, and the line: “Arrives next week. Free of charge.” #sprecher:erzaehler #klang:konzern #schwenk:coachDelgado
Coach Delgado turns it face down. She stands in front of it for a while. #sprecher:erzaehler #pause
Costs nothing at first. #sprecher:coachDelgado #stimmung:ernst
She says it to nobody. #sprecher:erzaehler
While the others pack up, you take the board out of your bag and lay it on a desk. #sprecher:erzaehler #schwenk:held #gehe:junoClub>22,8;sam>21,5
{ausgangMapleFallsVictor == "niederlage":
    Ambrose shows you two moments. Precisely, and without a word too many. #sprecher:erzaehler
- else:
    You held a difficult position, a knight down. In my day that got you into the newspaper. #sprecher:ambrose #stimmung:stolz
}
* [You were startled. Earlier. #gedanke]
    Was I. #sprecher:ambrose #stimmung:bitter
    * * [Hale. #gedanke]
        He has his back to you. The old position lies between you. #sprecher:erzaehler
        Black to move. It has been, all these years. #sprecher:erzaehler #pause
        A name. There are many Hales. #sprecher:ambrose #stimmung:traurig
        You know he's lying. He lies no better than Mom does. #sprecher:erzaehler
* [Don't ask anything]
    You don't ask. #sprecher:erzaehler
// Roman, Kapitel 9 (neu): {held} schreibt das Ziel selbst ins Tagebuch, als Handlung statt als
// Menüeintrag. schreibeTagebuch zeigt die Seite mit Schreibanimation (Text
// tagebuch.eintrag.besserWerden, „Ich will besser werden.“).
// Plausibilität Akt 1 (11.12.2026): Den Plan „Freitag zu Fuß, Nacht in der Bibliothek“ nannte bisher
// erst {held} zu Hause (maple-falls-wohnzimmer.aufbruch). Juno schlägt ihn hier vor, auf dem Hauptweg.
- Saturday we play in Cedar Creek. We have Friday off. The advance party always sets out then, on foot, and sleeps in the library. #sprecher:juno #stimmung:froh #schwenk:junoClub
Are you coming? I know the way. #sprecher:juno #stimmung:laechelt
Juno left the club journal out for you, open at your page. You turn to a new one. #sprecher:erzaehler #musik:aus
In your own handwriting, without glitter. #sprecher:erzaehler #klang:tagebuch #schwenk:held
~ schreibeTagebuch("besserWerden")
-> besprechung_ankuendigen ->
// Grundsatz des Autors (11.12.2026, hauptweg.py): Der nächste Schritt (Mama, Aufbruch) steht im Text.
Your phone buzzes. Mom: “Coach Delgado called. Come home, I'm in the living room.” #sprecher:erzaehler #klang:handy
-> END

=== victor_weg ===
{rivale} and Graham Hale have left. Hale's brochure is still lying on the desk. #sprecher:erzaehler
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden ein Satz von Juno, sonst wie bisher.
=== juno_reihe_danach ===
{not reiheJunoBestanden: -> juno}
{reiheJunoFehlerfrei:All correct! Even my mate in one.|Done! You can read my handwriting. Not even I can do that.} #sprecher:juno #stimmung:froh
That gets a star with glitter. #sprecher:juno #stimmung:froh
{samPartieGeschafft():Now there's just the coach. You only get the club pin against her.|Now Sam wants a real game against you, at his board by the window. Then the coach.} #sprecher:juno #stimmung:laechelt
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden ein Satz von Sam, sonst wie bisher.
=== sam_reihe_danach ===
{not reiheSamBestanden: -> sam}
{reiheSamFehlerfrei:You counted every single time. And never once grabbed the wrong thing.|You counted before you took. Nobody else here does that.} #sprecher:sam #stimmung:ueberrascht
Fine. Juno's got puzzles too, with glitter, probably. #sprecher:sam #stimmung:laechelt
-> END

// Revanche um eine bessere Nadel, die keine bessere Nadel brachte (Spieler-Durchlauf mit schwachem
// Spieler, 19.11.2026): Vorher folgte nur ein Alltagssatz, jetzt geht coach auf den Ausgang ein.
// Abgebrochen: keine Reaktion, weiter wie sonst.
=== coach_nach_revanche ===
~ revancheMapleFalls = false
{
- ausgangMapleFallsClubkampf == "sieg":
    You won! Not enough for a better pin this time. #sprecher:coachDelgado #stimmung:laechelt
    But I saw it anyway. #sprecher:coachDelgado #stimmung:laechelt
- ausgangMapleFallsClubkampf == "remis":
    A draw. Your pin stays as it is. #sprecher:coachDelgado #stimmung:neutral
    Cookies anyway. #sprecher:coachDelgado #stimmung:neutral
- ausgangMapleFallsClubkampf == "niederlage":
    Not this time. You keep your pin, of course. #sprecher:coachDelgado #stimmung:laechelt
    Nobody takes that away from you. #sprecher:coachDelgado #stimmung:laechelt
- else:
    -> coach
}
+ {nadelMapleFalls < 3} [“Once more.”]
    ~ revancheMapleFalls = true
    ~ beginnePartie("mapleFalls.clubkampf")
    -> END
+ [“Not now.”]
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt coachDelgado zu manchen Stunden
// woanders hin (Bank an der Halfpipe im Park, nachts Diner);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== coach_unterwegs ===
{ablauf == "nacht": Coach Delgado sits in a booth at the diner, a notebook of games in front of her and a coffee that went cold long ago.|Coach Delgado sits in the park on the bench by the half-pipe, a notebook of games on her knee.} #sprecher:erzaehler
{ablauf == "nacht":The coffee here is bad, but Hector refills it without asking. That's why I come.|Coaches get time off too. Mostly they still think about openings.} #sprecher:coachDelgado #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt sam zu manchen Stunden
// woanders hin (Bank im Park, nachts an der Theke im Diner);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== sam_unterwegs ===
{ablauf == "nacht": Sam sits on a stool at the diner counter, feet on the rail, twirling a straw between his fingers.|Sam sits in the park on a bench, not looking up.} #sprecher:erzaehler
No board, no coach. Just a break. #sprecher:sam #stimmung:laechelt
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
