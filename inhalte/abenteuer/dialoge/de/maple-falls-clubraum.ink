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
// App setzt …Fehlerfrei neben …Bestanden (S4, 11.12.2026): Lob „alles richtig“ nur ohne Fehler und Hilfe.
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
Raum 12, Erdgeschoss, Blick auf den Fahnenmast. Die Tische sind zu vier Inseln zusammengeschoben. #sprecher:erzaehler #gehe:held>15,11>nebenbei;junoClub>held>nebenbei
Pokale von 1994, ein Plakat: ERST ZÄHLEN. #sprecher:erzaehler #schwenk:plakatZaehlen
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
    In Mathe schiebt dir Juno einen Zettel zu: ein Schachbrett aus Kästchen, darunter „Raum 12! Nach der letzten Stunde!!“. #sprecher:erzaehler #szenenbild:brueckeSchulVormittag
    In der großen Pause zeigt sie dir den Weg. Zweimal, falls du ihn vergisst. #sprecher:erzaehler
    Nach der letzten Stunde: Raum 12, Erdgeschoss, Blick auf den Fahnenmast. Die Tische sind zu vier Inseln zusammengeschoben. #sprecher:erzaehler #klang:schulglocke #uhr:14 #szenenbild:aus
}
Aufstellung! Juno, wen bringst du mir da? #sprecher:coachDelgado #stimmung:laechelt #klang:klatschen #gehe:coachDelgado>held
Ein viertes Brett, Coach. #sprecher:juno #stimmung:froh #gehe:junoClub>held>nebenbei
Na, das wollen wir sehen. Delgado. #sprecher:coachDelgado #stimmung:laechelt
Mathe in der Sechsten und Achten, Schach immer. #sprecher:coachDelgado #stimmung:laechelt
Willkommen im Team, das noch keins ist. Wir arbeiten dran. #sprecher:coachDelgado #stimmung:froh
Kreisliga spielt man zu viert. Wer die Clubnadel holt, spielt mit. #sprecher:coachDelgado #stimmung:laechelt
Die Nadel holt man gegen mich. #sprecher:coachDelgado #stimmung:laechelt
* [„Gegen Sie?“]
    Gegen mich. Aber vorher zeigst du mir, dass du zählen kannst. #sprecher:coachDelgado #stimmung:laechelt
    Sam und Juno haben Aufgaben für dich. #sprecher:coachDelgado #stimmung:laechelt
* [„Was muss ich tun?“]
    Erst die Aufgaben von Sam und Juno. Dann eine Partie gegen Sam, dann eine gegen mich. #sprecher:coachDelgado #stimmung:neutral
- Das ist hier Gesetz, und ich bin die Polizei. #sprecher:coachDelgado #stimmung:froh #klang:pfiff
Mitten im Raum sitzt ein Junge an einem Brett, die Füße auf dem Stuhl gegenüber. Er hat die ganze Zeit zugehört, ohne herzusehen. Das ist Sam. #sprecher:erzaehler #schwenk:sam
// Lektorat 19.11.2026: Wer das Brett schon angesehen hat (ansehen-maple-falls), liest es nicht zweimal.
{angesehenBrettOhneDame:Der Radiergummi steht noch auf d8. #sprecher:erzaehler}
{not angesehenBrettOhneDame:Auf einem der Bretter fehlt die schwarze Dame. An ihrer Stelle steht ein Radiergummi. #sprecher:erzaehler}
{not angesehenBrettOhneDame:
    Ein Radiergummi als Dame. Ich habe Schlimmeres gesehen, aber nicht oft. #sprecher:ambrose #stimmung:lacht
}
~ setzeSzene("akt1.ersterSchultag")
-> END

=== coach_reihe_offen ===
{
- not reiheSamBestanden: Fang mit Sam an, dann kommt Juno. #sprecher:coachDelgado #stimmung:neutral
- else: Sam hast du geschafft. Jetzt noch Juno. #sprecher:coachDelgado #stimmung:laechelt
Sie hat die Aufgaben selbst aufgeschrieben. #sprecher:coachDelgado #stimmung:laechelt
}
{reiheSamBestanden:
    Juno winkt dir vom Nebentisch zu, ein Heft in der Hand. #sprecher:erzaehler #gehe:held>junoClub
    -> juno
}
-> END

=== coach_clubkampf ===
{gespieltSamRevanche() and ausgangMapleFallsClubkampf == "" and not pauseVorClubkampfGesehen: -> pause_vor_clubkampf}
// Szene 11 nach dem Roman, Kapitel 8, und der Dialogprüfung (VM57 bis VM60). Stimmung:
// Herzklopfen, das erste echte. Klang: Clubkampf-Thema mit Schlagwerk; die Pfeife liegt auf dem Pult.
Heute ist ein Tisch für den Clubkampf freigeräumt. Im Raum wird es still. #sprecher:erzaehler #musik:mapleFalls.clubkampf
Die Pfeife liegt auf dem Pult. #sprecher:erzaehler
Die Aufgaben sind erledigt, und an Sams Brett hast du bestanden. Dann ist es so weit: du gegen mich, um die Clubnadel. #sprecher:coachDelgado #stimmung:nachdenklich
Eine Partie. Ich spiele, wie ich spiele, ich schenke dir nichts. #sprecher:coachDelgado #stimmung:nachdenklich
Wenn du verlierst, kommst du wieder, so oft du willst. #sprecher:coachDelgado #stimmung:nachdenklich
Sie legt eine Anstecknadel auf den Tisch. Ein kleines Ahornblatt aus Metall, mit einem Schachbrettmuster darin. #sprecher:erzaehler
* [„Ich bin bereit.“]
    Deine Hände sind kalt. #sprecher:erzaehler
    Du wirst die Karten nicht brauchen. #sprecher:ambrose #stimmung:laechelt
    * * [„Woher weißt du das?“]
        Ich weiß es nicht. Ich sage es, damit du aufhörst zu zittern. #sprecher:ambrose #stimmung:laechelt
        -> coach_partie
* [„Noch nicht.“]
    Kein Problem. Das Brett läuft nicht weg. #sprecher:coachDelgado #stimmung:laechelt
    -> END

// Kurze Pause nach Sams Revanche (Balance, 15.11.2026): Wer die Revanche direkt vor dem Clubkampf
// spielt, hätte sonst etwa 50 Minuten Schach am Stück (RO5).
=== pause_vor_clubkampf ===
~ pauseVorClubkampfGesehen = true
Coach Delgado sieht von Sams Brett zu dir und wieder zurück. #sprecher:erzaehler
Zwei Partien hintereinander? Nicht in meinem Club. #sprecher:coachDelgado #stimmung:laechelt #klang:pfiff
Fünf Minuten Pause, Fenster auf, Wasser trinken. #sprecher:coachDelgado #stimmung:laechelt
Meine erste Kreismeisterschaft. Drei Partien an einem Nachmittag. #sprecher:coachDelgado #stimmung:nachdenklich
Die dritte habe ich in Zug elf verloren. #sprecher:coachDelgado #stimmung:nachdenklich
Nicht, weil der Junge besser war. Weil ich Hunger hatte. #sprecher:coachDelgado #stimmung:lacht
Das steht auf keinem Pokal. #sprecher:coachDelgado #stimmung:lacht
Juno drückt dir einen halben Apfel in die Hand und beißt in die andere Hälfte. #sprecher:erzaehler #gehe:junoClub>held
Die Hälfte ist für den Kopf. Die andere für die Nerven. #sprecher:juno #stimmung:lacht
Steht in keinem Buch. Nur in meinem. #sprecher:juno #stimmung:lacht
Draußen schlägt die Schnur gegen den Fahnenmast. Du zählst mit, bis du vergisst zu zählen. #sprecher:erzaehler
Innehalten, wenn man gleich weiterspielen will. Das habe ich nie gekonnt. #sprecher:ambrose #stimmung:lacht
Mach es besser als ich. #sprecher:ambrose #stimmung:lacht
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
    Remis! Das war knapp. #sprecher:coachDelgado #stimmung:ueberrascht
    Die Bronzenadel hast du. Um eine bessere spielen wir, wann du willst. #sprecher:coachDelgado #stimmung:laechelt
- else:
    Sie legt ihren König um. Sanft, mit einem Finger. #sprecher:erzaehler #pause #musik:aus
    Abpfiff! Gute Partie! #sprecher:coachDelgado #stimmung:froh #klang:pfiff_finger
    Du hast gezählt, als ich nicht gezählt habe. #sprecher:coachDelgado #stimmung:froh
}
Sie steckt dir die Nadel an. Selbst, etwas schief. #sprecher:erzaehler #klang:fanfare
{heimwegNadelGesehen:Eine Stufe besser als die alte. So macht man das.|Viertes Brett. Samstag spielen wir in Cedar Creek.} #sprecher:coachDelgado #stimmung:laechelt #musik:karte
{not heimwegNadelGesehen:
    Juno umarmt dich so heftig, dass das Tagebuch auf den Boden fällt. #sprecher:erzaehler #gehe:junoClub>held
    {samVersoehnt:Ich hab's dir gesagt.|Nicht schlecht. Für ein viertes Brett.} #sprecher:sam #stimmung:froh #gehe:sam>held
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
    Du sitzt wieder hier. Das kann ich keinem beibringen, das bringt man mit. #sprecher:coachDelgado #stimmung:laechelt
- zuegeMapleFallsClubkampf < 15:
    {serieMapleFallsClubkampf >= 2:Das ging schnell. Zu schnell, für dich und für mich.|Das ging schnell. Macht nichts, beim ersten Mal ist hier fast jeder zu schnell.} #sprecher:coachDelgado #stimmung:laechelt
- serieMapleFallsClubkampf == 2:
    Wieder nichts. Aber du bist wieder da, das zählt bei mir mehr. #sprecher:coachDelgado #stimmung:laechelt
- else:
    Das war nichts für heute. Aber du hast in der Eröffnung gut gekämpft. #sprecher:coachDelgado #stimmung:laechelt
}
Noch einmal? Ich habe Zeit, und Kekse. #sprecher:coachDelgado #stimmung:laechelt
// Ambrose nach dem verlorenen Clubkampf (schwacher Spieler im Durchlauf, 19.11.2026: vorher
// sprach nur der Clubchef). Nach dem Abschied schweigt er.
{ambroseDa():
    {
    - serieMapleFallsClubkampf >= 3:
        {hatKarteGefahrenradar:Nimm das Gefahrenradar mit ans Brett. Es zeigt dir, was hängt. Den Zug findest du selbst.|Frag dich vor jedem Zug: Was hängt bei mir? Mehr nicht, eine ganze Partie lang.} #sprecher:ambrose #stimmung:nachdenklich
    - zuegeMapleFallsClubkampf < 15:
        {serieMapleFallsClubkampf >= 2:Du hast nicht gezählt. Kein einziges Mal.|Meine erste Partie war noch kürzer. Ich erzähle sie nur nicht.} #sprecher:ambrose #stimmung:nachdenklich
        Erst zählen, dann noch einmal. #sprecher:ambrose #stimmung:nachdenklich
    - serieMapleFallsClubkampf == 2:
        Zweimal verloren. Ich hatte früher ganze Winter davon. #sprecher:ambrose #stimmung:nachdenklich
        Such dir einen einzigen Fehler aus, und mach nur den nicht noch einmal. #sprecher:ambrose #stimmung:nachdenklich
    - else:
        Der Coach hat recht mit der Eröffnung. Danach hast du aufgehört zu zählen. #sprecher:ambrose #stimmung:nachdenklich
        Erst zählen, dann noch einmal. #sprecher:ambrose #stimmung:nachdenklich
    }
    -> besprechung_ankuendigen ->
}
* [„Noch einmal.“]
    -> coach_partie
* [„Nicht jetzt.“]
    Kein Problem. Das Brett wartet. #sprecher:coachDelgado #stimmung:laechelt
    -> END

// Lektorat Akt 2 (17.11.2026): der Satz zum Stand der Reise, damit der Coach mit vier Nadeln
// nicht mehr von Cedar Creek redet.
=== function coachStand() ===
{
- abschiedGesehen:
    ~ return "Ich habe in der Arena jeden Zug mitgeschrieben. Das Heft bleibt hier im Club."
- nadelSiliconBay > 0:
    ~ return "Deine Partien liegen alle in meiner Mappe. Die nächste lege ich obenauf."
- einladungGesehen:
    ~ return "Silicon Bay. Schick mir jede Partie, die du dort spielst. Die Partien, nicht die Zahlen."
- nadelIronwood > 0:
    ~ return "Vier Nadeln. Ich hab die Vitrine abgestaubt. Für alle Fälle."
- nadelRiverton > 0:
    ~ return "Riverton geschafft! Für Ironwood hab ich uns schon angemeldet. Vier Bretter."
- endeAkt1Gesehen:
    ~ return "Cedar Creek hast du hinter dir. Nach Riverton geht es durch den Zedernwald, der Weg fängt am Steg in Cedar Creek an."
- else:
    ~ return "Samstag Cedar Creek. Pünktlich sein, sonst pfeife ich."
}

=== coach_alltag ===
{nadelMapleFalls < 3:
    {~Noch einmal um die Nadel? Gold gibt es nur für eine Partie ganz ohne Hilfe, sag Bescheid.|{coachStand()}} #sprecher:coachDelgado #stimmung:laechelt
- else:
    {~Goldnadel, ganz ohne Hilfe! Ich erzähle es jedem, der zuhört.|{coachStand()}} #sprecher:coachDelgado #stimmung:froh
}
+ {nadelMapleFalls > 0 and nadelMapleFalls < 3} [„Noch eine Partie um die Nadel.“]
    ~ revancheMapleFalls = true
    -> coach_partie
+ [„Bis morgen, Coach.“]
    -> END

// ---------------------------------------------------------------- Nach der Nadel (Roman, Kapitel 8)

// Neu gegenüber der Story-Bibel: Mr. Pratt an der Tür (die Stadt nimmt den Sieg wahr) und das
// Heimweg-Gespräch, der erste Schritt in Ambroses Bogen (schön gegen richtig). Nur nach der
// ersten Nadel, etwa eine Minute. Klang: nach der Siegfanfare Stille, dann Abendgeräusche; die
// Laternen gehen an.
// Mr. Pratt an der Tür des Clubraums, wenn man ihn vor dem Coach anspricht (mapleFalls.prattClub).
=== pratt_club ===
Der Hausmeister wischt über den Rahmen der Vitrine und nickt dir zu. Erst der Coach, sagt sein Blick. #sprecher:erzaehler
-> END

=== pratt_und_heimweg ===
~ heimwegNadelGesehen = true
// Anwesenheit (25.11.2026): Mr. Pratt steht nach der ersten Nadel an der Tür des Clubraums
// (mapleFalls.prattClub, bis zu diesem Gespräch) und geht danach hinaus.
An der Tür steht der Hausmeister, einen Lappen in der Hand, und sieht auf die Pokale von 1994. #sprecher:erzaehler #schwenk:12,13
Die haben auch gezählt. Bevor sie geschlagen haben. #sprecher:pratt #stimmung:nachdenklich
Dann geht er wieder. #sprecher:erzaehler #gehe:prattClub>schule #schwenk:held
Ambrose sagt lange nichts. Draußen vor dem Fenster gehen die Laternen an, eine nach der anderen. #sprecher:erzaehler #pause #licht:abend #musik:aus #uhr:abend
Es war keine schöne Partie. #sprecher:ambrose #stimmung:nachdenklich
* [„Ich habe sie aber nicht verloren.“]
    Nein. Du hast gezählt, bis nichts mehr übrig war. #sprecher:ambrose #stimmung:nachdenklich
    Buchhaltung, Zug um Zug. #sprecher:ambrose #stimmung:nachdenklich
* [„Was ist eine schöne Partie?“]
    Eine, über die man noch in hundert Jahren spricht. Über diese spricht man morgen. #sprecher:ambrose #stimmung:nachdenklich
- Zu meiner Zeit hätte man so etwas nicht aufgeschrieben. #sprecher:ambrose #stimmung:streng
* [„Bist du enttäuscht?“]
- Das Laternenlicht fällt durch das Fenster auf das Brett. Man sieht fast durch ihn hindurch. #sprecher:erzaehler #pause
Nein. #sprecher:ambrose #stimmung:still #pause:3
Nein. Das ist das Merkwürdige. #sprecher:ambrose #stimmung:still #musik:karte
->->

// Partiebesprechung (25.11.2026): einmal nach dem ersten Clubkampf. Nach einer Niederlage beim Coach;
// nach dem Sieg seit dem 25.12.2026 nicht mehr mitten in „Bist du enttäuscht?“, sondern wenn {held}
// das Tagebuch aufschlägt (victor_ambrose) oder die Partie gegen {rivale} verschiebt, also immer vor
// der nächsten freien Partie. Danach steht im Tagebuch bei jeder Partie „Besprechen“.
=== besprechung_ankuendigen ===
{besprechungAngekuendigt: ->->}
~ besprechungAngekuendigt = true
{heimwegNadelGesehen:Blättere in deinem Tagebuch einmal zurück, Kind. Deine Partien stehen auch darin.|Eines noch. Auch diese Partie steht in deinem Tagebuch.} #sprecher:ambrose #stimmung:nachdenklich
Bei den Partien steht jetzt „Besprechen“. Dann gehen wir sie zusammen durch, Zug für Zug, du und ich. #sprecher:ambrose #stimmung:laechelt
Ich sage dir, wo es gut war und wo nicht. Mehr nicht, fürs Erste. #sprecher:ambrose #stimmung:nachdenklich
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
Mitten im Raum sitzt ein Junge an einem Brett, die Füße auf dem Stuhl gegenüber, und sieht nicht hoch. #sprecher:erzaehler #schwenk:sam
Erst zum Coach. Ohne Aufstellung keine Aufgaben. #sprecher:sam #stimmung:laechelt
-> END

=== sam_erstes_treffen ===
~ samGetroffen = true
Viertes Brett? Wir haben ein erstes Brett. #sprecher:sam #stimmung:laechelt
Mich. Reicht doch. #sprecher:sam #stimmung:laechelt
Ich spiel Dame raus in Zug zwei. Funktioniert immer. #sprecher:sam #stimmung:laechelt
Fast immer. #sprecher:coachDelgado #stimmung:laechelt #schwenk:coachDelgado
Fast immer. #sprecher:sam #stimmung:nachdenklich #schwenk:held
Dann grinst er, weil er nicht anders kann. #sprecher:erzaehler
* [„Zeig mir deine Aufgaben.“]
    -> sam_reihe
* [„Gleich.“]
    Klar. Wenn du dich traust. #sprecher:sam #stimmung:laechelt
    -> END

=== sam_reihe ===
Hier. Die Figur steht da wie geschenkt. #sprecher:sam #stimmung:laechelt
Na los, nimm sie. #sprecher:sam #stimmung:laechelt
* [„Erst zählen.“]
    Langweilig. Aber gut. #sprecher:sam #stimmung:laechelt
    ~ beginneAufgaben("mapleFalls.reiheSam")
    -> END
* [„Gleich.“]
    -> END

=== sam_klagt ===
// Szene 9 nach dem Roman, Kapitel 6, und der Dialogprüfung (VM48 bis VM51).
~ samKlagt = true
Sam liegt mit dem Kopf auf dem Tisch. #sprecher:erzaehler
Die Chefin wurde gefangen. Schon wieder. #sprecher:sam #stimmung:bitter
Das zählt nicht, das war Pech! #sprecher:sam #stimmung:bitter
Wie oft war es Pech? Ich hab elfmal. #sprecher:juno #stimmung:laechelt #gehe:junoClub>held
Du schreibst das auf? #sprecher:sam #stimmung:ueberrascht
Ich schreibe alles auf. #sprecher:juno #stimmung:froh
* [„Soll ich dir zeigen, warum?“]
    Du? Mir? … #sprecher:sam #stimmung:ueberrascht
    Okay. Okay. #sprecher:sam #stimmung:ueberrascht
    Zeig mir das noch mal mit dem Zählen. #sprecher:sam #stimmung:ueberrascht
    ~ beginneAufgaben("mapleFalls.todsuenden")
    -> END
* [„Pech gibt es nicht im Schach.“]
    Pff. Du klingst wie der Coach. #sprecher:sam #stimmung:bitter
    Na gut. Zeig mir, was du meinst. #sprecher:sam #stimmung:nachdenklich
    ~ beginneAufgaben("mapleFalls.todsuenden")
    -> END

=== sam_klagt_wieder ===
Und? Zeigst du mir jetzt, warum die Chefin immer gefangen wird? #sprecher:sam #stimmung:nachdenklich
* [„Ja, los.“]
    ~ beginneAufgaben("mapleFalls.todsuenden")
    -> END
* [„Gleich.“]
    -> END

=== sam_revanche_angebot ===
{not lernkarteAbzaehlen:
    ~ lernkarteAbzaehlen = true
    Sam schiebt dir eine Karte über den Tisch. Darauf zwei Hände, die Figuren abzählen. #sprecher:erzaehler
    {hatKarteAbzaehlen:
        Ach, die hast du schon. Dann zähl weiter – ich versuch's auch. #sprecher:sam #stimmung:laechelt
    - else:
        Hat mir der Coach mal gegeben. Ich hab sie nie benutzt. #sprecher:sam #stimmung:laechelt
        Du zählst ja sowieso. #sprecher:sam #stimmung:laechelt
        ~ gibKarte("abzaehlen")
    }
}
{ausgangMapleFallsSamRevanche == "" or ausgangMapleFallsSamRevanche == "abgebrochen":
    // Lektorat Akt 1, 17.11.2026: keine „Revanche“ ohne frühere Partie. Seit 14.12.2026 spielt {held}
    // vor dem Clubkampf gegen Sam (mapleFalls.samPartie); wer die schon hatte, hört „Revanche“.
    Okay. Die Dame bleibt erst mal zu Hause. #sprecher:sam #stimmung:laechelt
    {gespieltSamPartie():Revanche? Jetzt?|Eine Partie? Jetzt?} #sprecher:sam #stimmung:laechelt
- else:
    {ausgangMapleFallsSamRevanche == "niederlage":
        Noch mal? Klar! #sprecher:sam #stimmung:laechelt
        Aber diesmal passt du besser auf deine Figuren auf. #sprecher:sam #stimmung:laechelt
    - else:
        Noch mal! Diesmal mache ich alles richtig, fast alles. #sprecher:sam #stimmung:laechelt
    }
}
* {not gespieltSamRevanche() and not gespieltSamPartie()} [„Eine Partie.“]
    ~ beginnePartie("mapleFalls.samRevanche")
    -> END
* {gespieltSamRevanche() or gespieltSamPartie()} [„Revanche.“]
    ~ beginnePartie("mapleFalls.samRevanche")
    -> END
* [„Gleich.“]
    -> END

=== sam_nach_revanche ===
// Der Tipp zur Trainerin ist Sams Lohn nach der Revanche (Roman, Kapitel 6; Dialogprüfung VM49).
~ samVersoehnt = true
Okay. Die Chefin war brav zu Hause. #sprecher:sam #stimmung:laechelt
Verloren hab ich trotzdem. #sprecher:sam #stimmung:laechelt
Du bist gut, {held}. Nicht so gut wie ich. #sprecher:sam #stimmung:froh
Noch nicht. #sprecher:sam #stimmung:froh
Er erzählt weiter, ohne dass du fragst. #sprecher:erzaehler
Der Coach guckt nur auf ihren eigenen Angriff. Immer. #sprecher:sam #stimmung:nachdenklich
// Lektorat der Lesefassung, 17.11.2026: Wer die Nadel schon hat, bekommt den Tipp nicht mehr als Aussicht.
Hab ich nie ausnutzen können. {nadelMapleFalls > 0:Du schon, wie es aussieht.|Aber du vielleicht.} #sprecher:sam #stimmung:laechelt
Juno schreibt es ins Tagebuch. Mit Glitzer. #sprecher:erzaehler #gehe:junoClub>held
-> END

=== sam_alltag ===
// Dialogprüfung 17.11.2026: Der Satz über den Coach erst mit der Nadel, „Zug sechs“ erst nach Sams
// Dame, Cedar Creek nach Akt 1 als Rückblick.
{
- nadelMapleFalls == 0 and samVersoehnt:
    {~Dame raus, Zug sechs. Ich arbeite dran.|Der Coach sagt, ich ziehe zu schnell. Ich sag: Die anderen ziehen zu langsam!} #sprecher:sam #stimmung:laechelt
- nadelMapleFalls == 0:
    {~Der Coach sagt, ich ziehe zu schnell. Ich sag: Die anderen ziehen zu langsam!|Die Pokale da sind von 1994. Wird Zeit für einen neuen!} #sprecher:sam #stimmung:laechelt
- samVersoehnt:
    {~Dame raus, Zug sechs. Ich arbeite dran.|Den Coach geknackt, Respekt. Ich hab drei Jahre gebraucht.|{endeAkt1Gesehen:In Cedar Creek spielen sie in einer Bibliothek. Ich hab die ganze Zeit geflüstert. Ich!|Cedar Creek hat eine Bibliothek als Club. Was spielen die da, leise?}} #sprecher:sam #stimmung:laechelt
- else:
    {~Den Coach geknackt, Respekt. Ich hab drei Jahre gebraucht.|{endeAkt1Gesehen:In Cedar Creek spielen sie in einer Bibliothek. Ich hab die ganze Zeit geflüstert. Ich!|Cedar Creek hat eine Bibliothek als Club. Was spielen die da, leise?}} #sprecher:sam #stimmung:laechelt
}
-> END

// Pflichtpartie gegen Sam (Auftrag des Autors, 14.12.2026): nach beiden Aufgabenreihen, vor dem
// Clubkampf. Sam ist erstes Brett und lässt niemanden an den Coach, der nicht gegen ihn gespielt hat.
=== coach_sam_partie_offen ===
Die Aufgaben sitzen. Aber Sam will dich erst am Brett sehen, eine echte Partie. #sprecher:coachDelgado #stimmung:laechelt
Erstes Brett prüft viertes Brett. So war das schon immer. #sprecher:coachDelgado #stimmung:laechelt
Sam sitzt schon an seinem Brett beim Fenster und stellt die Figuren auf. #sprecher:erzaehler #gehe:held>sam
-> sam

=== sam_partie ===
{ausgangMapleFallsSamPartie == "niederlage": -> sam_partie_wieder}
Sam nimmt die Füße vom Stuhl gegenüber und schiebt ihn dir mit dem Schuh hin. #sprecher:erzaehler #schwenk:sam
Aufgaben sind Aufgaben. Da sitzt keiner gegenüber. #sprecher:sam #stimmung:laechelt
Wer zum Coach will, spielt erst gegen mich. Erstes Brett. #sprecher:sam #stimmung:laechelt
* [„Setz dich.“]
    Ich sitze schon. Du setzt dich. #sprecher:sam #stimmung:lacht
    ~ beginnePartie("mapleFalls.samPartie")
    -> END
* [„Gleich.“]
    Klar. Das Brett läuft nicht weg. Ich auch nicht. #sprecher:sam #stimmung:laechelt
    -> END

=== sam_partie_wieder ===
Noch eine? Gern. Ich bin warm. #sprecher:sam #stimmung:laechelt
* [„Noch einmal.“]
    ~ beginnePartie("mapleFalls.samPartie")
    -> END
* [„Nicht jetzt.“]
    -> END

// Rückmeldung nach der Partie (begegnungen.json `danach`).
=== sam_partie_danach ===
{ausgangMapleFallsSamPartie:
- "sieg":
    Okay. Okay. Das zählt. #sprecher:sam #stimmung:ueberrascht
    Juno malt einen Stern ins Heft, groß. #sprecher:erzaehler #gehe:junoClub>held
    Geh zum Coach, bevor ich's mir anders überlege. Sie wartet schon. #sprecher:sam #stimmung:laechelt
    -> END
- "remis":
    Remis. Gegen mich. #sprecher:sam #stimmung:nachdenklich
    Zählt. Sag's nur keinem. Der Coach wartet schon, geh hin. #sprecher:sam #stimmung:laechelt
    -> END
- "niederlage":
    Sam lehnt sich zurück und verschränkt die Arme hinter dem Kopf. #sprecher:erzaehler #schwenk:sam
    Siehst du? Funktioniert. Fast immer. #sprecher:sam #stimmung:lacht
    {zuegeMapleFallsSamPartie > 0 and zuegeMapleFallsSamPartie < 15:Das ging schnell. Da hast du noch gar nicht gezählt.|Du hast gut angefangen. Dann hast du aufgehört zu zählen.} #sprecher:sam #stimmung:laechelt
    Ich bin heute zu schlagen. Ehrlich. #sprecher:sam #stimmung:laechelt
    * [„Noch einmal.“]
        ~ beginnePartie("mapleFalls.samPartie")
        -> END
    * [„Nicht jetzt.“]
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
Der da vorn ist Coach Delgado. Na los, sag Hallo. #sprecher:juno #stimmung:froh
-> END

=== juno_erst_sam ===
Erst Sam, dann ich. Der Coach will das so. #sprecher:juno #stimmung:laechelt
Und Sam wird sonst grummelig. #sprecher:juno #stimmung:laechelt
-> END

=== juno_reihe ===
Ich hab Aufgaben für dich! Ich hab sie aufgeschrieben, aber ich kann meine Schrift nicht lesen. #sprecher:juno #stimmung:lacht
Kannst du? Es sind Züge in Notation. #sprecher:juno #stimmung:froh
Und ein Matt in eins, das hab ich selbst gefunden. #sprecher:juno #stimmung:laechelt
* [„Her damit.“]
    ~ beginneAufgaben("mapleFalls.reiheJuno")
    -> END
* [„Gleich.“]
    Ich laufe nicht weg. Ich hab Kekse. #sprecher:juno #stimmung:lacht
    -> END

=== juno_club_alltag ===
{~Das Clubtagebuch wächst! Bald brauche ich ein zweites.|Sam ist heute fast nett. Ich hab das Datum unterstrichen.|Ich hab gegen den Coach eine Figur gewonnen und dann sieben verloren. Aber eine gewonnen!|Für jeden guten Zug klebe ich einen Stern. Es gibt wenige Sterne.} #sprecher:juno #stimmung:laechelt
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
Ein schwarzer Wagen hält vor der Schule. Ein Mann steigt aus, ein Telefon am Ohr, ein zweites in der Hand. #sprecher:erzaehler #pause #musik:aus #klang:wagen
Dann steht er in der Tür und kommt herein, hinter ihm {rivalin:ein Mädchen|ein Junge}. #sprecher:erzaehler #gehe:haleClub>18,5;victorClub>9,3
Coach Delgado hat die Trainingsjacke bis oben zugezogen. #sprecher:erzaehler #schwenk:coachDelgado
Der Mann gibt jedem die Hand, auch dir. Er hat ein freundliches, müdes Gesicht. #sprecher:erzaehler #gehe:haleClub>held
// Plausibilität Akt 1 (11.12.2026): Kim nennt ihn im Diner „Graham Hale“; hier hört {held} den Namen.
Graham Hale. Freut mich. #sprecher:grahamHale #stimmung:laechelt
Ein Programm, das nie krank wird und nie die Geduld verliert. Perfect Move. #sprecher:grahamHale #stimmung:laechelt
Schach für die Zukunft. #sprecher:grahamHale #stimmung:laechelt
Was kostet das? #sprecher:coachDelgado #stimmung:nachdenklich
Für Pilotschulen zunächst nichts. #sprecher:grahamHale #stimmung:laechelt
Am Fenster steht {rivalin:das Mädchen|der Junge}, die Arme verschränkt. {rv_Er} hat sich nicht gesetzt. #sprecher:erzaehler #schwenk:9,3
{rv_Er} kommt herüber und sieht auf deine Nadel. #sprecher:erzaehler #gehe:victorClub>13,6 #schwenk:held
{rivale} Hale. Zeig mal, was eine Nadel hier wert ist. #sprecher:victor #stimmung:kalt #musik:victor
In deiner Tasche bricht Ambrose mitten im Satz ab. #sprecher:erzaehler #klang:hale #pause:3 #schwenk:held
-> victor_wartet

=== victor_wartet ===
Ich spiele nicht von vorn gegen Anfänger. Mein Trainer gibt mir Stellungen. #sprecher:victor #stimmung:bitter #gehe:victorClub>held
Spanisch, Zug zwölf. Du hast Schwarz, einen Springer weniger und zwei Bauern mehr. #sprecher:victor #stimmung:kalt
Das sage ich dir vorher, damit du dich nachher nicht beschwerst. #sprecher:victor #stimmung:bitter
Ein Springer … gegen zwei Bauern. Die muss man nicht gewinnen. Spiel, Kind. #sprecher:ambrose #stimmung:still
Frag mich jetzt nichts. #sprecher:ambrose #stimmung:still
* [„Ich spiele.“]
    -> victor_partie
* [„Das ist nicht fair.“]
    Es ist genau. Fair ist etwas anderes. #sprecher:victor #stimmung:kalt
    -> victor_partie
* [„Nicht jetzt.“]
    Natürlich. #sprecher:victor #stimmung:bitter
    // Wer hier verschiebt, spielt vielleicht erst andere Partien: Dann kündigt Ambrose es jetzt an.
    -> besprechung_ankuendigen ->
    -> END

=== victor_partie ===
// Regelwerk R33: Weiß Victor, Schwarz der Leser in einer Trainingsstellung um Zug 12 mit einem
// Springer weniger, Karten gesperrt; die Begegnung steht in begegnungen.json.
~ beginnePartie("mapleFalls.victor")
{rivale} ist schneller als du: Die Stellung steht schon, als du hinsiehst. #sprecher:erzaehler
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
Irgendwann lehnt {rv_er} sich einen Fingerbreit zurück. #sprecher:erzaehler #gehe:victorClub>held;haleClub>held
Das genügt. #sprecher:victor #stimmung:bitter
{zuegeMapleFallsVictor > 0 and zuegeMapleFallsVictor < 13:Das war verloren, bevor du es gemerkt hast.|Du hast in Zug zwölf verloren. Den Rest hast du nur nicht gemerkt.} #sprecher:victor #stimmung:kalt
{rv_Er} räumt die Figuren ein, jede in ihr Fach. {rv_Er} gibt dir nicht die Hand. #sprecher:erzaehler
Gut gespielt, {rivale}. Nächstes Mal schneller, ja? #sprecher:grahamHale #stimmung:nachdenklich
Wir haben heute Abend noch einen Termin. #sprecher:grahamHale #stimmung:nachdenklich
Etwas geht über {rivale}s Gesicht. Sehr kurz. #sprecher:erzaehler #pause
Ja. #sprecher:victor #stimmung:riss
Dann sind sie weg. #sprecher:erzaehler #gehe:victorClub>schule;haleClub>schule
{rivalin:Die|Der} war nicht nett. #sprecher:juno #stimmung:nachdenklich #pause #gehe:junoClub>held
Niemand widerspricht. #sprecher:erzaehler
Aber {rv_er} war gut. #sprecher:juno #stimmung:nachdenklich
-> victor_ambrose

=== victor_ueberrascht ===
~ victorUeberrascht = 1
~ setzeSzene("akt1.victorUeberrascht")
{rivale} sieht auf das Brett. Drei Sekunden lang rührt {rv_er} sich nicht. #sprecher:erzaehler #pause:3 #gehe:victorClub>held;haleClub>held
Glück. Das passiert einmal. #sprecher:victor #stimmung:kalt
{rivale}? Wir fahren. #sprecher:grahamHale #stimmung:nachdenklich
{rv_Er} geht, ohne sich umzudrehen. Juno hält dir die Hand zum Abklatschen hin. #sprecher:erzaehler #gehe:victorClub>schule;haleClub>schule;junoClub>held
-> victor_ambrose

=== victor_ambrose ===
// ereignisfolge (8.12.2026): Die Fassung „bildschirm“ gilt erst beim nächsten Betreten (orte.json
// fassung_beim_betreten); in dieser Szene liegt nur Hales Prospekt auf dem Pult.
~ kenntHale = true
// Roman, Kapitel 9 (neu): Der Bildschirm bleibt im Clubraum stehen; Coach Delgado ist verlockt,
// nicht böse (docs/spiel/19, Abschnitt 3). Ihre Entscheidung fällt in Akt 2. Klang: Konzernmotiv
// (ein kalter Ton), dann Stille. Danach still wie auf dem Dachboden im Roman: nur Wind.
Auf dem Pult liegt Hales Prospekt. Ein Bildschirm darauf, und der Satz: „Kommt nächste Woche. Kostenlos.“ #sprecher:erzaehler #klang:konzern #schwenk:coachDelgado
Coach Delgado dreht ihn um. Sie steht eine Weile davor. #sprecher:erzaehler #pause
Kostet zunächst nichts. #sprecher:coachDelgado #stimmung:ernst
Sie sagt es zu niemandem. #sprecher:erzaehler
Während die anderen einpacken, holst du das Brett aus der Tasche und legst es auf einen Tisch. #sprecher:erzaehler #schwenk:held #gehe:junoClub>22,8;sam>21,5
{ausgangMapleFallsVictor == "niederlage":
    Ambrose zeigt dir zwei Stellen. Genau und ohne ein Wort zu viel. #sprecher:erzaehler
- else:
    Du hast eine schwere Stellung gehalten, mit einem Springer weniger. Damit stand man früher in der Zeitung. #sprecher:ambrose #stimmung:stolz
}
* [Du bist erschrocken. Vorhin. #gedanke]
    Bin ich das. #sprecher:ambrose #stimmung:bitter
    * * [Hale. #gedanke]
        Er steht mit dem Rücken zu dir. Die alte Stellung liegt zwischen euch. #sprecher:erzaehler
        Schwarz ist am Zug, seit damals. #sprecher:erzaehler #pause
        Ein Name. Es gibt viele Hales. #sprecher:ambrose #stimmung:traurig
        Du weißt, dass er lügt. Er lügt nicht besser als Mama. #sprecher:erzaehler
* [Nichts fragen]
    Du fragst nicht. #sprecher:erzaehler
// Roman, Kapitel 9 (neu): {held} schreibt das Ziel selbst ins Tagebuch, als Handlung statt als
// Menüeintrag. schreibeTagebuch zeigt die Seite mit Schreibanimation (Text
// tagebuch.eintrag.besserWerden, „Ich will besser werden.“).
// Plausibilität Akt 1 (11.12.2026): Den Plan „Freitag zu Fuß, Nacht in der Bibliothek“ nannte bisher
// erst {held} zu Hause (maple-falls-wohnzimmer.aufbruch). Juno schlägt ihn hier vor, auf dem Hauptweg.
- Samstag spielen wir in Cedar Creek. Freitag haben wir frei. Die Vorhut geht dann immer schon los, zu Fuß, und schläft in der Bibliothek. #sprecher:juno #stimmung:froh #schwenk:junoClub
Kommst du mit? Ich kenn den Weg. #sprecher:juno #stimmung:laechelt
Juno hat das Clubtagebuch für dich liegen lassen, aufgeschlagen bei deiner Seite. Du schlägst eine neue auf. #sprecher:erzaehler #musik:aus
In deiner eigenen Schrift, ohne Glitzer. #sprecher:erzaehler #klang:tagebuch #schwenk:held
~ schreibeTagebuch("besserWerden")
-> besprechung_ankuendigen ->
// Grundsatz des Autors (11.12.2026, hauptweg.py): Der nächste Schritt (Mama, Aufbruch) steht im Text.
Dein Handy summt. Mama: „Coach Delgado hat angerufen. Komm heim, ich bin im Wohnzimmer.“ #sprecher:erzaehler #klang:handy
-> END

=== victor_weg ===
{rivale} und {rv_sein} Vater sind gegangen. Auf dem Pult liegt noch Hales Prospekt. #sprecher:erzaehler
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden ein Satz von Juno, sonst wie bisher.
=== juno_reihe_danach ===
{not reiheJunoBestanden: -> juno}
{reiheJunoFehlerfrei:Alles richtig! Sogar mein Matt in eins.|Geschafft! Du kannst meine Schrift lesen. Das kann nicht mal ich.} #sprecher:juno #stimmung:froh
Das bekommt einen Stern mit Glitzer. #sprecher:juno #stimmung:froh
{samPartieGeschafft():Jetzt fehlt nur noch der Coach. Die Clubnadel gibt es nur gegen sie.|Jetzt will Sam noch eine echte Partie gegen dich, an seinem Brett beim Fenster. Danach der Coach.} #sprecher:juno #stimmung:laechelt
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden ein Satz von Sam, sonst wie bisher.
=== sam_reihe_danach ===
{not reiheSamBestanden: -> sam}
{reiheSamFehlerfrei:Du hast jedes Mal gezählt. Und kein einziges Mal danebengegriffen.|Du hast gezählt, bevor du genommen hast. Das macht hier sonst keiner.} #sprecher:sam #stimmung:ueberrascht
Na gut. Juno hat auch noch Aufgaben, mit Glitzer, wahrscheinlich. #sprecher:sam #stimmung:laechelt
-> END

// Revanche um eine bessere Nadel, die keine bessere Nadel brachte (Spieler-Durchlauf mit schwachem
// Spieler, 19.11.2026): Vorher folgte nur ein Alltagssatz, jetzt geht coach auf den Ausgang ein.
// Abgebrochen: keine Reaktion, weiter wie sonst.
=== coach_nach_revanche ===
~ revancheMapleFalls = false
{
- ausgangMapleFallsClubkampf == "sieg":
    Gewonnen! Für eine bessere Nadel hat es diesmal nicht gereicht. #sprecher:coachDelgado #stimmung:laechelt
    Gesehen habe ich es trotzdem. #sprecher:coachDelgado #stimmung:laechelt
- ausgangMapleFallsClubkampf == "remis":
    Remis. Deine Nadel bleibt, wie sie ist. #sprecher:coachDelgado #stimmung:neutral
    Kekse gibt es trotzdem. #sprecher:coachDelgado #stimmung:neutral
- ausgangMapleFallsClubkampf == "niederlage":
    Diesmal nicht. Deine Nadel behältst du natürlich. #sprecher:coachDelgado #stimmung:laechelt
    Die nimmt dir keiner. #sprecher:coachDelgado #stimmung:laechelt
- else:
    -> coach
}
+ {nadelMapleFalls < 3} [„Noch einmal.“]
    ~ revancheMapleFalls = true
    ~ beginnePartie("mapleFalls.clubkampf")
    -> END
+ [„Nicht jetzt.“]
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt coachDelgado zu manchen Stunden
// woanders hin (Bank an der Halfpipe im Park, nachts Diner);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== coach_unterwegs ===
{ablauf == "nacht": Im Diner sitzt Coach Delgado in einer Nische, ein Heft mit Partien vor sich und einen Kaffee, der längst kalt ist.|Coach Delgado sitzt im Park auf der Bank an der Halfpipe, ein Heft mit Partien auf dem Knie.} #sprecher:erzaehler
{ablauf == "nacht":Der Kaffee hier ist schlecht, aber Hector schenkt nach, ohne zu fragen. Dafür komme ich.|Auch Trainer haben Feierabend. Meistens denken sie dann trotzdem an Eröffnungen.} #sprecher:coachDelgado #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt sam zu manchen Stunden
// woanders hin (Bank im Park, nachts an der Theke im Diner);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== sam_unterwegs ===
{ablauf == "nacht": Sam sitzt im Diner auf einem Hocker an der Theke, die Füße auf der Stange, und dreht einen Strohhalm zwischen den Fingern.|Sam sitzt im Park auf einer Bank und sieht nicht hoch.} #sprecher:erzaehler
Kein Brett, kein Coach. Nur Pause. #sprecher:sam #stimmung:laechelt
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
