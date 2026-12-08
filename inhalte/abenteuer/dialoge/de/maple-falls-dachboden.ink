// Szene: Fund des Schachbretts auf dem Dachboden (Akt 1, Maple Falls, Hauptquest „Das Brett“).
//
// Aufbau einer Ink-Datei im Abenteuer (docs/spiel/04_Architektur.md, Abschnitt 9):
// - Jede Datei ist ein Ort oder eine Szene; die Knoten (=== name ===) heißen in den Quests
//   „datei.knoten“, hier etwa „maple-falls-dachboden.ambrose_erwacht“.
// - Tags am Zeilenende steuern die Anzeige: #sprecher:ambrose (Porträt und Name),
//   #stimmung:streng (Porträtvariante), #klang:knarren (Geräusch), #pause (kurze Pause).
// - Externe Funktionen (EXTERNAL) führt die React-Hülle aus; sie schreiben in den Spielstand.
//   Ihre Namen sind fest: gibKarte, setzeSzene, beginnePartie, beginneAufgaben, setzeZustand,
//   schalteSteckbrief, reise(karte, ausloeser). Das Spiel bindet sie beim Laden der Geschichte (inkjs BindExternalFunction).
// - Globale Variablen (VAR) liegen im Spielstand (Feld dialogvariablen) und überleben Szenen.
// - Der Name des Helden kommt aus dem Spielstand: {held}.
// - Keine Verweise auf das Buch (Kapitel, Abschnitte, Seiten): docs/spiel/ENTSCHEIDUNGEN.md, 10.11.2026.

EXTERNAL reise(karte, ausloeser)
EXTERNAL gibKarte(kennung)
EXTERNAL setzeSzene(kennung)
EXTERNAL beginnePartie(begegnung)
EXTERNAL zeigeFensterbank()
EXTERNAL schaetzeStaerke(punkte)

VAR ausgangCapitalArenaFinale = ""
VAR held = "Du"
VAR ambroseImHalbfinaleGerufen = false
VAR mentorzugFreiGespielt = false
VAR epilogGesehen = false
// Der Held geht im Epilog auf den Dachboden; dessen Eingang spielt epilog_oben (orte.json).
VAR epilogHinauf = false
VAR abschiedGesehen = false
// Durchlauf der Geschichte (1, ab „Neues Spiel+“ 2 und mehr; regeln/durchlauf.ts).
VAR durchlauf = 1
VAR ambroseVertrauen = 0
// Punkte der Selbsteinschätzung (0 bis 6, ambrose_fragt); -1, solange nicht gefragt.
VAR selbsteinschaetzung = -1
VAR brettBeruehrt = false
// Ergänzt mit dem Auftrag mittel-1 (Dialoge Maple Falls): ausgangMapleFallsErsteLektion,
// reiheSamBestanden, reiheJunoBestanden und nadelMapleFalls setzt die Hülle nach Partie,
// Aufgabenrunde und Clubkampf (regeln/dialogvariablen.ts); endeAkt1Gesehen setzt
// cedar-creek-aussen.ink; die übrigen setzt Ink in dieser Datei.
VAR ersteLektionBesprochen = false
VAR ambroseErwachtGesehen = false
VAR clubBeigetreten = false
VAR kenntHale = false
VAR ausgangMapleFallsErsteLektion = ""
VAR zuegeMapleFallsErsteLektion = 0
// Unter so vielen Zügen des Helden gilt die erste Partie als kurz (Nachgespräch, R2).
CONST KURZE_PARTIE = 12
VAR reiheSamBestanden = false
VAR reiheJunoBestanden = false
VAR nadelMapleFalls = 0
VAR endeAkt1Gesehen = false
// Aus cedar-creek-aussen.ink (Ankunft in Cedar Creek); hier nur gelesen (ambrose_rat).
VAR ankunftCedarCreekGesehen = false
// Ergänzt nach dem Roman zu Akt 1 (13.11.2026): ersterAbendGesehen setzt maple-falls-wohnzimmer.ink,
// ersteNachtGesehen diese Datei (Szene akt1.ersteNacht).
VAR ersterAbendGesehen = false
VAR ersteNachtGesehen = false
// Abende nach den Aufgabenreihen (Roman, Kapitel 6): todsuendenBestanden setzt die Hülle nach der
// Runde mapleFalls.todsuenden (Sams Dame); die „abend…Gesehen“ setzt diese Datei.
VAR todsuendenBestanden = false
VAR abendSamGesehen = false
VAR abendJunoGesehen = false
VAR abendDameGesehen = false
VAR ersterTagSpaeter = false

=== dachboden_brett ===
{abschiedGesehen and not epilogGesehen: -> epilog}
// Szene 2 nach dem Roman, Kapitel 2, und der Dialogprüfung (VM8 bis VM13). Stimmung: still,
// dann Staunen, nie gruselig. Klang: keine Musik, Holzknacken, Wind am Fenster.
// Dialogprüfung 17.11.2026: Wer weggerannt ist, hebt zuerst den König wieder auf (sonst „hält“ das
// Kind in ambrose_erwacht einen König, der auf den Dielen liegt); die Decke liegt nur vor dem Fund
// noch über dem Brett.
{brettBeruehrt and not ambroseErwachtGesehen:
    Der weiße König liegt auf den Dielen, wo er hingerollt ist. Du gehst zurück und hebst ihn auf. #sprecher:erzaehler #musik:aus
    -> ambrose
}
{brettBeruehrt:Staub, Kisten, ein Lampenschirm ohne Lampe. Die Decke liegt zusammengeschoben neben dem Tisch.|Staub, Kisten, ein Lampenschirm ohne Lampe. Unter einer Decke liegt etwas Flaches, Schweres.} #sprecher:erzaehler #musik:aus
// Roman, Kapitel 2: Die Decke ist das Einzige ohne Staub (Mrs. Whitlock hat das Brett gepflegt).
{ not brettBeruehrt:
    Auf allem hier oben liegt Staub. Nur auf dieser Decke nicht. #sprecher:erzaehler
}
{ brettBeruehrt:
    Das alte Brett. Die Figuren stehen noch so, wie du sie verlassen hast. #sprecher:erzaehler
    -> ambrose
}
// Lektorat 19.11.2026: Nach „Lieber nicht“ zurück zur Wahl, ohne die Einleitung noch einmal.
- (wahl)
* [Die Decke wegziehen] -> brett_beruehren
* [Lieber nicht anfassen]
    Du lässt die Decke liegen. Aber irgendetwas an der Form darunter lässt dich nicht los. #sprecher:erzaehler
    -> wahl

=== brett_beruehren ===
~ brettBeruehrt = true
Ein Schachbrett. Altes Holz, dunkel an den Ecken. #sprecher:erzaehler
Am Rand eingebrannt, ganz klein: A. W. 1857. #sprecher:erzaehler
Die Figuren stehen mitten in einer Partie. Ein Turm weit vorn, zwei Springer dicht beieinander, eine Handvoll Bauern. #sprecher:erzaehler
Du hebst den weißen König an. Er ist schwerer, als du dachtest. #sprecher:erzaehler #pause #klang:koenig_heben
Das Licht im Fenster wird anders. Der Staub beginnt, sich langsam zu drehen. #sprecher:erzaehler #klang:glocke_hell
Die Dielen knacken. Einmal, zweimal. #sprecher:erzaehler #pause:2
Wer wagt es, mein Brett zu berühren? #sprecher:ambrose #stimmung:streng #erscheint #geist #musik:ambrose
* [„Wer … wer ist da?“]
    Ein Meister. Einst. #sprecher:ambrose #stimmung:bitter
    Jetzt offenbar ein Mieter in einer Kiste. #sprecher:ambrose #stimmung:bitter
    -> ambrose_erwacht
* [Den König fallen lassen und wegrennen]
    Der König kullert über die Dielen. Hinter dir ein Seufzen, wie von jemandem, der lange geschwiegen hat. #sprecher:erzaehler
    Lauf nur. Das Brett wartet. #sprecher:ambrose #stimmung:bitter
    Darin ist es geübt. #sprecher:ambrose #stimmung:bitter
    // Lektorat 19.11.2026: Weggerannt ist weggerannt; den König hebt {held} beim nächsten Mal auf.
    -> END

=== ambrose_erwacht ===
~ ambroseErwachtGesehen = true
Über dem Brett steht jemand, halb durchsichtig wie ein Bild in einer dunklen Fensterscheibe. Ein schmaler Mann in einem langen Rock. #sprecher:erzaehler
Ein Kind. Bei allen Heiligen. #sprecher:ambrose #stimmung:streng
Ein Kind hält meinen König. #sprecher:ambrose #stimmung:streng #pause
Wie lange habe ich hier gelegen? #sprecher:ambrose #stimmung:still
* [„Ich weiß nicht. Wir sind heute eingezogen.“]
- Heute. #sprecher:ambrose #stimmung:ueberrascht #pause
Ambrose Whitlock, zu Diensten. Schachmeister aus New Orleans. #sprecher:ambrose #stimmung:stolz
Verzeih den Ton, ich habe lange mit niemandem gesprochen. #sprecher:ambrose #stimmung:stolz
Whitlock. Wie auf der Kiste. #sprecher:erzaehler
* [„Ich bin {held}.“]
- Das habe ich mir gedacht. Der Name steht dort unten auf jedem zweiten Karton. #sprecher:ambrose #stimmung:laechelt
Du hältst den König wie einen Suppenlöffel. #sprecher:ambrose #stimmung:laechelt
// Neues Spiel+ (Erweiterung L, 6.12.2026): Ambrose bemerkt den neuen Durchlauf einmal mit einem
// Satz; `durchlauf` setzt regeln/durchlauf.ts beim Anlegen des Durchlaufs.
{durchlauf > 1:
    Seltsam. Mir ist, als hätten wir dieses Gespräch schon einmal geführt, du und ich. #sprecher:ambrose #stimmung:nachdenklich
}
// Im Neuen Spiel+ gilt die Stärke schon (regeln/selbsteinschaetzung.ts): keine Fragen.
{durchlauf > 1: -> wiedersehen}
-> ambrose_fragt
= wiedersehen
* [„Vielleicht haben wir das.“]
    -> erste_lektion

// Selbsteinschätzung (Wunsch des Autors, 7.12.2026; regeln/selbsteinschaetzung.ts, R2): drei
// Fragen, je Antwort 0, 1 oder 2 Punkte (Anfänger zuerst). Die Summe setzt die Startstärke vor
// der ersten Partie: 0 bis 1 → 600, 2 → 800, 3 → 1000, 4 → 1200, 5 → 1400, 6 → 1600. Wer immer die
// erste Antwort nimmt (Simulation „eilig“), bleibt bei 600 wie bisher.
=== ambrose_fragt ===
~ selbsteinschaetzung = 0
Kennst du wenigstens die Regeln? Alle? Die Rochade, en passant, das ganze Zeremoniell? #sprecher:ambrose #stimmung:streng
* [„Wie die Figuren ziehen, ja.“]
    ~ ambroseVertrauen = ambroseVertrauen + 1
    Ehrlich. Das ist mehr, als die meisten mitbringen. #sprecher:ambrose #stimmung:laechelt
* [„Alle, auch en passant.“]
    ~ selbsteinschaetzung = selbsteinschaetzung + 1
* [„Alle. Und ich schreibe meine Partien auf.“]
    ~ selbsteinschaetzung = selbsteinschaetzung + 2
    Notation. Sieh an. #sprecher:ambrose #stimmung:ueberrascht
- Und gegen wen spielst du? Wer keinen Gegner hat, ist ein Degen ohne Arm. #sprecher:ambrose #stimmung:streng
* [„Fast nie gegen jemanden.“]
* [„Oft. Mit Freunden oder im Internet.“]
    ~ selbsteinschaetzung = selbsteinschaetzung + 1
    Im Internet. Ich frage nicht, was das ist. Noch nicht. #sprecher:ambrose #stimmung:nachdenklich
* [„Im Verein. Auch auf Turnieren.“]
    ~ selbsteinschaetzung = selbsteinschaetzung + 2
    Turniere. Dann hast du schon vor Zuschauern verloren. Gut. Das lehrt mehr als jeder Sieg. #sprecher:ambrose #stimmung:laechelt
- Letzte Frage. König und Turm gegen den nackten König: Kannst du das mattsetzen? #sprecher:ambrose #stimmung:nachdenklich
* [„Nein.“]
* [„Ich glaube schon.“]
    ~ selbsteinschaetzung = selbsteinschaetzung + 1
* [„Sicher. Das ist Handwerk.“]
    ~ selbsteinschaetzung = selbsteinschaetzung + 2
- ~ schaetzeStaerke(selbsteinschaetzung)
{
- selbsteinschaetzung <= 1:
    Gut. Dann fangen wir vorne an. Vorne ist kein schlechter Ort. #sprecher:ambrose #stimmung:laechelt
- selbsteinschaetzung <= 3:
    Ein Fundament. Wir werden sehen, ob es trägt. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Große Worte, über einem König gesprochen, den man wie einen Löffel hält. Dann zeig mir, ob sie stimmen. #sprecher:ambrose #stimmung:streng
}
-> erste_lektion

=== erste_lektion ===
// Gekürzt nach dem Spieltest „einstieg“ (R3, 15.11.2026): Das Nicken ist jetzt eine Wahl.
Stell ihn zurück. Sachte. #sprecher:ambrose #stimmung:still
Und sag mir: Spielt man noch? Dort draußen? #sprecher:ambrose #stimmung:still #pause
* [Nicken]
- Er schließt die Augen. #sprecher:erzaehler
Gut. Dann ist nicht alles verloren. #sprecher:ambrose #stimmung:still
// Karten als Sammelbilder (Wunsch des Autors, 3.12.2026): Ambrose kann nichts anfassen; er
// erreicht {held} über ein Bild, das beide vor Augen haben. Die Karte lag bei seinen Sachen.
Er nickt zu den Kisten. Obenauf liegt ein vergilbtes Kärtchen: eine Hand, die auf einen Springer zeigt. #sprecher:erzaehler
Ein Sammelbild. Solche gab es schon zu meiner Zeit, bei jedem Kaufmann am Hafen. #sprecher:ambrose #stimmung:laechelt
Anfassen kann ich nichts mehr. Aber ein Bild, das wir beide ansehen, ist eine Tür. #sprecher:ambrose #stimmung:nachdenklich #pause
* [Das Kärtchen nehmen]
- Stockst du, so sieh es an. Dann zeige ich dir die Figur, die arbeiten will: ein Fingerzeig. #sprecher:ambrose #stimmung:laechelt #klang:karte
// Karte und Szene vergibt die Quest „Das Brett auf dem Dachboden“ (quests.json), sobald dieser
// Knoten erreicht ist; gibKarte/setzeSzene bleiben für Belohnungen ohne Quest. Der Fingerzeig
// kommt vor der Partie (Entscheidung 13.11.2026); der Roman erzählt ihn danach.
Er macht eine Bewegung mit zwei Fingern. Auf der anderen Hälfte des Tisches liegt ein zweites Brett, aus demselben Licht wie er. #sprecher:erzaehler
Die alte Stellung rührt niemand an. Wir spielen daneben, du gegen mich. #sprecher:ambrose #stimmung:laechelt
Ich möchte sehen, wie du denkst. #sprecher:ambrose #stimmung:laechelt
* [„Jetzt?“]
    Ich habe lange genug gewartet. Länger, als du dir vorstellen kannst. #sprecher:ambrose #stimmung:bitter
    -> partie_beginnt
* [„Gut. Aber sei nicht streng.“]
    Ich bin tot. Streng ist das Mindeste, was ich noch kann. #sprecher:ambrose #stimmung:lacht
    -> partie_beginnt

=== partie_beginnt ===
~ beginnePartie("mapleFalls.ersteLektion")
-> END

=== ambrose_wartet ===
Nun? Die Figuren stehen, und ich habe Zeit – zu viel davon. #sprecher:ambrose #stimmung:laechelt
* [„Lass uns spielen.“]
    -> partie_beginnt
// „Später“ am ersten Tag: eine der drei Stellen des Leitmotivs in Akt 1 (Archiv, Steg).
* [„Später.“]
    // Runde 11: Das Archiv erinnert sich daran (Leitmotiv „Später“, Dokument 19, Abschnitt 8).
    ~ ersterTagSpaeter = true
    Später. #sprecher:ambrose #stimmung:bitter #pause
    Ich kenne das Wort. Ich habe sehr lange darauf gewartet, dass es endet. #sprecher:ambrose #stimmung:bitter
    -> END

// Ab hier ergänzt (Story-Bibel, Szene 3 Nachgespräch und Gespräche allein mit Ambrose).

=== ambrose ===
// Nach dem Abschied startet auch das Brett auf dem Schreibtisch den Epilog: Auf dem Dachboden steht
// seit dem ersten Abend kein Brett mehr (Zustandskarte ohne-brett), der Epilog war sonst nicht
// erreichbar (Chaos-Prüfung der Gesamtsimulation, 14.11.2026).
{
- abschiedGesehen and not epilogGesehen: -> epilog
- abschiedGesehen:
    // Nach dem Epilog spricht niemand mehr aus dem Brett (Entscheidung Q21-5).
    Es ist still im Zimmer. Draußen rauscht der Wasserfall. #sprecher:erzaehler
    -> END
- not ambroseErwachtGesehen: -> ambrose_erwacht
- ausgangMapleFallsErsteLektion == "" or ausgangMapleFallsErsteLektion == "abgebrochen": -> ambrose_wartet
- not ersteLektionBesprochen: -> nach_erster_partie
- ersterAbendGesehen and not ersteNachtGesehen: -> erste_nacht
- reiheSamBestanden and not abendSamGesehen: -> abend_nach_sam
- reiheJunoBestanden and not abendJunoGesehen: -> abend_nach_juno
- todsuendenBestanden and not abendDameGesehen: -> abend_nach_dame
- else: -> ambrose_rat
}

=== nach_erster_partie ===
// Szene 3 nach dem Roman, Kapitel 3, und der Dialogprüfung (VM15 bis VM19).
~ ersteLektionBesprochen = true
{ausgangMapleFallsErsteLektion:
- "sieg": Du hast gewonnen. Glück ist der Anfang jeder Begabung. #sprecher:ambrose #stimmung:stolz
Der Rest ist Arbeit. #sprecher:ambrose #stimmung:stolz
- "remis": Remis. Weder du noch ich. #sprecher:ambrose #stimmung:laechelt
Für den ersten Abend ist das gar nicht übel. #sprecher:ambrose #stimmung:laechelt
- else: Verloren. Gut. #sprecher:ambrose #stimmung:laechelt
Jetzt weißt du, was du lernen willst. #sprecher:ambrose #stimmung:laechelt
}
// Nach Länge der Partie (Spieltest „einstieg“, R2): zuegeMapleFallsErsteLektion setzt die Hülle
// (Züge des Helden, regeln/dialogvariablen.ts); 0 heißt unbekannt und gilt als lange Partie.
// Eine kurze Partie hatte den Moment „Was hängt?“ (Zug 6) noch nicht, deshalb fragt Ambrose hier.
~ temp kurz = zuegeMapleFallsErsteLektion > 0 and zuegeMapleFallsErsteLektion < KURZE_PARTIE
{ kurz:
    Das ging schnell. Trotzdem dämmert es draußen schon, und durch das Fenster zirpen Grillen. #sprecher:erzaehler #licht:abend #geraeusch:grillen #uhr:abend
    {ausgangMapleFallsErsteLektion == "sieg":So schnell war ich lange nicht matt. Ich habe vergessen zu fragen: Was hängt?|So schnell kann es gehen. Eine Frage, und es wäre anders gekommen: Was hängt?} #sprecher:ambrose #stimmung:nachdenklich
- else:
    Draußen dämmert es. Ihr habt lange gespielt. #sprecher:erzaehler #licht:abend #geraeusch:grillen #uhr:abend
    Durch das Fenster zirpen Grillen. #sprecher:erzaehler
    // Befund des Autors 29.11.2026: „zweimal gefragt“ stimmte nicht, gefragt hat Ambrose.
    Du hast hingesehen, bevor du gezogen hast. Die meisten, gegen die ich spielte, haben das ihr Leben lang nicht getan. #sprecher:ambrose #stimmung:laechelt
}
Der Fingerzeig bleibt dir. Die Figur zeige ich. #sprecher:ambrose #stimmung:laechelt
Den Zug findest du selbst. #sprecher:ambrose #stimmung:laechelt
* {not kurz} [„Was hängt? Das hast du mich gefragt.“]
    Eine alte Gewohnheit. Ich frage es vor jedem Zug. #sprecher:ambrose #stimmung:nachdenklich
* {kurz} [„Was heißt das: Was hängt?“]
    Die wichtigste Frage am Brett. Ich stelle sie vor jedem Zug. #sprecher:ambrose #stimmung:nachdenklich
* [„Kannst du mir nicht jeden Zug zeigen?“]
    Dann spielte ich und nicht du. Merk dir lieber eine Frage: Was hängt? #sprecher:ambrose #stimmung:streng
- Eine Figur hängt, wenn man sie schlagen kann und niemand zurückschlägt. Geh sie durch. #sprecher:ambrose #stimmung:nachdenklich
Deine zuerst. Dann meine. #sprecher:ambrose #stimmung:nachdenklich
Ich habe das an einem verlorenen Turm gelernt, vor einem vollen Kaffeehaus. Du lernst es billiger. #sprecher:ambrose #stimmung:laechelt
* [„Was hängt. Verstanden.“]
    ~ ambroseVertrauen = ambroseVertrauen + 1
    Das sagen viele. Wir werden sehen. #sprecher:ambrose #stimmung:laechelt
* [„Das klingt langweilig.“]
    Langweilig ist ein verlorener Turm. Fragen dauert einen Atemzug. #sprecher:ambrose #stimmung:streng
// Roman, Kapitel 3 (neu): dieselbe Schrift auf Karte und Kisten; Mrs. Whitlock hat das Brett
// sechzig Jahre abgestaubt und Ambrose nie gehört. Gibt ihm von Anfang an Schuld und Dank.
- Du drehst die Karte um. Auf der Rückseite steht in steiler Schrift: „Fingerzeig“. #sprecher:erzaehler
Dieselbe Schrift wie auf den Kisten. #sprecher:erzaehler #pause
* [„Wer hat hier gewohnt? Vor uns?“]
* [„Wer hat das geschrieben?“]
- Ambrose sieht zum Fenster. Draußen ist der Ahorn schwarz geworden vor dem Himmel. #sprecher:erzaehler #pause:3
Jemand, der dieses Brett sechzig Jahre lang abgestaubt hat. Und nie einen Zug darauf gemacht. #sprecher:ambrose #stimmung:still #pause
Ich habe ihr nie danken können. Sie hat mich nicht gehört. #sprecher:ambrose #stimmung:still
Er sagt es leichthin. Aber er sieht dich nicht an dabei. #sprecher:erzaehler
Nimm das Brett mit, Kind. Wo es ist, bin ich. #sprecher:ambrose #stimmung:nachdenklich
Weiter komme ich nicht. #sprecher:ambrose #stimmung:nachdenklich #pause
Ich habe es versucht. #sprecher:ambrose #stimmung:still
-> END

=== ambrose_rat ===
{
- not clubBeigetreten: Die Schule, Kind. Das Schachteam wartet, und ich werde nicht jünger. #sprecher:ambrose #stimmung:laechelt
- not (reiheSamBestanden and reiheJunoBestanden): Erst die Stellungen, die deine Mitspieler dir vorlegen. Wer das Rätsel scheut, scheut auch den Gegner. #sprecher:ambrose #stimmung:nachdenklich
- nadelMapleFalls == 0: Die Trainerin wartet. #sprecher:ambrose #stimmung:laechelt
- not kenntHale: Eine Nadel am Kragen. Früher gab es dafür Wein, für dich gibt es Limonade. #sprecher:ambrose #stimmung:lacht
- endeAkt1Gesehen: Der Weg führt weiter, aber nicht heute. Ruh dich aus. #sprecher:ambrose #stimmung:laechelt
// Spieltest Akt 1 (7.12.2026, Bündel 4): „Den Namen habe ich nie gehört“ kam auch, nachdem Ambrose
// mit {held} in Cedar Creek gewesen war.
- ankunftCedarCreekGesehen: Cedar Creek. Eine Uhr, die man durch die Decke hört, und eine Frau, die Fußnoten liest. Dein Team wartet dort, Kind. #sprecher:ambrose #stimmung:nachdenklich
- else: Cedar Creek? Den Namen habe ich nie gehört. #sprecher:ambrose #stimmung:lacht
Ich war allerdings eine Weile verhindert. #sprecher:ambrose #stimmung:lacht
}
+ [„Erzähl mir von früher.“]
    {~New Orleans hatte Kaffeehäuser, in denen man bis Mitternacht spielte. Bei Kerzenlicht.|Ich habe einmal gegen den Kapitän eines Dampfers gespielt. Er setzte sein Schiff, ich lehnte ab.|Der junge Morphy war der Beste von uns allen. Ich habe ihn nie geschlagen, nie.} #sprecher:ambrose #stimmung:laechelt
    -> END
+ [„Bis morgen.“]
    Geh nur. #sprecher:ambrose #stimmung:laechelt
    -> END

// ---------------------------------------------------------------- Die erste Nacht

// Szene akt1.ersteNacht (Roman, Kapitel 4; neu gegenüber der Story-Bibel), etwa drei Minuten.
// Stimmung: warm, Nähe, leiser Humor; dann die offene Partie als Frage des ganzen Spiels.
// Ort ist das Zimmer von {held} (mapleFalls.zimmer): Das Brett steht auf dem Schreibtisch unter dem
// Fenster (Roman, Kapitel 4). Die Laterne des Romans fehlt: Im Spiel holt sie niemand (Spieltest G7, 7.12.2026).
// Klang (docs/spiel/21_Klangplan.md): keine Musik, nur Kühlschrank, Wasserfall, ein Auto; ganz am
// Schluss vier Töne von Ambroses Thema (#musik:ambrose auf der letzten Zeile).
=== erste_nacht ===
~ ersteNachtGesehen = true
~ setzeSzene("akt1.ersteNacht")
// Geführte Wege (Wunsch des Autors, 20.11.2026): Die Nacht beginnt im Bett; erst nach den ersten
// Fragen steht {held} auf und geht zu Ambrose ans Fenster (#stelle, #gehe; oberwelt/gefuehrterweg.ts).
Nacht. Das Haus ist still, nur du nicht. #sprecher:erzaehler #musik:aus #licht:nacht #geraeusch:kuehlschrank #stelle:held>13,8>liegt #uhr:nacht
Die Schatten stehen an den falschen Stellen. #sprecher:erzaehler
Das Brett vom Dachboden steht auf dem Schreibtisch unter deinem Fenster. #sprecher:erzaehler #klang:knarren
Unten summt der Kühlschrank. Von weit her rauscht der Wasserfall. #sprecher:erzaehler
* [„Bist du wach?“]
    Ich schlafe nicht. Das ist eine der Unannehmlichkeiten. #sprecher:ambrose #stimmung:laechelt
* [„Kannst du auch nicht schlafen?“]
    Ich schlafe überhaupt nicht. Das ist eine der Unannehmlichkeiten. #sprecher:ambrose #stimmung:laechelt
- Er steht am Fenster, kaum zu sehen, ein hellerer Fleck vor der Scheibe. #sprecher:erzaehler
Du schlägst die Decke zurück und tappst barfuß zu ihm hinüber. #sprecher:erzaehler #gehe:held>ambrose
Was ist das für ein Licht dort drüben? Es brennt ohne Flamme. #sprecher:ambrose #stimmung:ueberrascht
* [„Eine Straßenlaterne.“]
- Und das Summen? #sprecher:ambrose #stimmung:ueberrascht
* [„Der Kühlschrank.“]
- Aha. #sprecher:ambrose #stimmung:nachdenklich #pause
Er hat keine Ahnung, was ein Kühlschrank ist. Und er ist zu stolz, um zu fragen. #sprecher:erzaehler
* [Leise lachen]
    Lach nur. Ich bin seit hundertsechzig Jahren tot. #sprecher:ambrose #stimmung:lacht
    Mir darf einiges entgangen sein. #sprecher:ambrose #stimmung:lacht
* [„Ein Kasten, der das Essen kalt hält.“]
    Ein Eiskeller in der Küche. Herrje – ihr seid verwöhnt. #sprecher:ambrose #stimmung:lacht
- Unter dem Fenster liegt die alte Stellung. Niemand hat sie angerührt. #sprecher:erzaehler #klang:auto_nacht
* [„Wer hat diese Partie gespielt?“]
* (warum) [„Warum darf niemand die Figuren anrühren?“]
- Lange kommt keine Antwort. Der Wasserfall rauscht. #sprecher:erzaehler #pause:3
{warum:Sie ist nicht zu Ende. Ich spiele sie gegen einen, der mir noch einen Zug schuldet.|Ich. Und einer, der mir noch einen Zug schuldet.} #sprecher:ambrose #stimmung:still
* [„Und wer ist am Zug?“]
- Er. #sprecher:ambrose #stimmung:still #pause:3
Irgendwann liegst du wieder im Bett. #sprecher:erzaehler #stelle:held>13,8>liegt
Kurz bevor dir die Augen zufallen, denkst du: Mama hatte recht. Weiß steht besser. #sprecher:erzaehler
Du weißt nur nicht, woher du das weißt. #sprecher:erzaehler #musik:ambrose #geraeusch:aus
// Erstspieler-Durchgang 20.11.2026: Der Morgen war nicht erzählt; draußen hieß es plötzlich „Guten
// Morgen“, und keine Quest nannte das nächste Ziel. Jetzt der Morgen und der Weg zur Schule.
// Anwesenheit (Befund des Autors, 25.11.2026): Mama sprach hier im Zimmer, stand aber nicht dort.
// Ihr Morgen spielt jetzt unten im Wohnzimmer, wo sie steht (maple-falls-wohnzimmer.morgen_mama,
// Eingang der Karte); hier hört {held} nur die Schlüssel.
Am Morgen klappern unten Schlüssel. #sprecher:erzaehler #licht:tag #uhr:morgen
-> END

// ---------------------------------------------------------------- Abende auf dem Dachboden

// Roman, Kapitel 6 (neu): Die Lernwochen als Abende mit Ambrose, je etwa eine Minute, nach jeder
// bestandenen Aufgabenreihe. Stimmung: Lernen als Spiel, Tage, die ineinanderlaufen. Ambrose ist
// ein ungeduldiger Lehrer; er seufzt und geht am Fenster auf und ab. Klang: Lernthema als Schleife,
// Grillen durch das Fenster; beim Merksatz das Aha-Motiv (Klangplan).

=== abend_nach_sam ===
~ abendSamGesehen = true
Abend. Durch das offene Fenster zirpen Grillen. #sprecher:erzaehler #licht:abend #musik:mapleFalls.lernen #uhr:abend
Ihr geht Sams Stellungen noch einmal durch. #sprecher:erzaehler
Ambrose geht am Fenster auf und ab. Bei jemandem, durch den man hindurchsehen kann, lenkt das sehr ab. #sprecher:erzaehler
Du zählst richtig. Aber du zählst wie ein Buchhalter. #sprecher:ambrose #stimmung:streng
Es geht nicht nur darum, wie viele. Es geht darum, wer zuerst schlägt und was er dabei aufs Spiel setzt. #sprecher:ambrose #stimmung:nachdenklich
Mit der Dame fängt man keinen Tausch an. Man schickt den Bauern vor. #sprecher:ambrose #stimmung:nachdenklich
* [„Warum?“]
    Weil der Bauer nichts zu verlieren hat. Das ist bei Menschen ebenso. #sprecher:ambrose #stimmung:laechelt
* [„Ein Buchhalter gewinnt auch.“]
    Gewiss. Aber er erzählt hinterher niemandem davon. #sprecher:ambrose #stimmung:lacht
    Der Bauer zuerst. Er hat am wenigsten zu verlieren. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== abend_nach_juno ===
~ abendJunoGesehen = true
Abend. Junos Aufgaben liegen ausgebreitet auf deinem Bett, in rosa Tinte. #sprecher:erzaehler #licht:abend #musik:mapleFalls.lernen #uhr:abend
Neben guten Zügen klebt ein Stern. #sprecher:erzaehler
Es gibt wenige Sterne. Es stört sie nicht. #sprecher:erzaehler
Sie schreibt alles auf. Das ist mehr wert, als sie glaubt. #sprecher:ambrose #stimmung:laechelt
Wer aufschreibt, kann zurückblättern. #sprecher:ambrose #stimmung:laechelt
* [„Und du? Hast du deine Partien aufgeschrieben?“]
    Jede. Auf Zettel, die nach Kaffee und Kerzenwachs rochen. #sprecher:ambrose #stimmung:still
    Ich habe sie alle verloren. #sprecher:ambrose #stimmung:still
    Bis auf eine. Die steht hier unter dem Fenster. #sprecher:ambrose #stimmung:still
* [„Sie kann ihre eigene Schrift nicht lesen.“]
    Dann bist du ihre Brille. Auch eine Aufgabe. #sprecher:ambrose #stimmung:lacht
- -> END

=== abend_nach_dame ===
~ abendDameGesehen = true
Abend. Du denkst an Sam, den Kopf auf dem Tisch, und an seine gefangene Dame. #sprecher:erzaehler #licht:abend #musik:mapleFalls.lernen #uhr:abend
Du hast es ihm erklärt, nicht ich. Wie hast du es gesagt? #sprecher:ambrose #stimmung:laechelt
* [„Die Dame läuft allein über einen leeren Platz.“]
    Und jeder kann auf sie zeigen. Während die anderen in Ruhe ihre Leute aufstellen. #sprecher:ambrose #stimmung:laechelt
* [„Ich hab erzählt, wie es mir ging.“]
    Vor zwei Wochen wusstest du es selbst nicht. Deshalb hat er dir zugehört. #sprecher:ambrose #stimmung:laechelt
- Er schweigt einen Moment. Dann klingt er beinahe verlegen. #sprecher:erzaehler
Das war gut. Besser, als ich es erklärt hätte. #sprecher:ambrose #stimmung:lacht
Ich hätte ihm von Morphy erzählt, und er wäre eingeschlafen. #sprecher:ambrose #stimmung:lacht
-> END

// ---------------------------------------------------------------- Fensterbank (T15)

// Roman, Kapitel 23 („Neu gegenüber“): Auf der Fensterbank im Zimmer des Helden stehen die Funde,
// der Springer aus Riverton zuerst. zeigeFensterbank öffnet die Ansicht aller Funde. Noch ohne
// Auslöser auf einer Karte: Ein Zimmer des Helden gibt es bisher nicht; der Hauptchat legt den
// Kartenpunkt fest (Einstieg maple-falls-dachboden.fensterbank).
=== fensterbank ===
// Lektorat 19.11.2026: Am Einzugstag ist noch nichts gefunden.
{ersteNachtGesehen:Auf der Fensterbank steht, was du unterwegs gefunden hast. Das Zimmer erzählt die Reise.|Die Fensterbank ist noch leer. Hier ist Platz für alles, was du noch findest.} #sprecher:erzaehler
~ zeigeFensterbank()
-> END

// ================================================================ Epilog (Szene 109, Roman Kapitel 66)
// Ein Jahr später, im Herbst. Nach Abschied und Abspann reist der Held auf den Dachboden; das Brett
// startet den Epilog (Quest mapleFalls.epilog). Der Zettel von Ambrose liegt nur dort, wenn der
// Mentor-Zug im Halbfinale nicht gespielt und Ambrose nicht gerufen wurde (Extra-Abspann, R29).
// Danach Post-Game (Szene 110). Klang: mapleFalls.herbst, schlussklang.
=== epilog ===
// epilogGesehen erst am Ende (epilog_lily): Wer den Epilog abbricht, kann ihn noch einmal beginnen.
// Szenenbilder (Wunsch des Autors 30.11.2026): Die Montage zeigt je Abschnitt ihren Ort (Birch Lane
// im Herbst, die Veranda, der Keller in Silicon Bay) statt des stehenden Zimmers; endet mit dem Dialog.
Im Herbst werden die Ahornbäume an der Birch Lane wieder rot. Erst an den Rändern. #sprecher:erzaehler #musik:mapleFalls.herbst #szenenbild:epilogHerbst
Du hörst den Wasserfall noch immer. #sprecher:erzaehler
Auf Mrs. Calloways Veranda verliert sie jeden Nachmittag gegen einen Achtjährigen. In Raum zwölf bringt Carla den Neuen das Zählen bei. #sprecher:erzaehler #szenenbild:epilogVeranda
In einem Keller in Silicon Bay unterrichtet eine Frau acht Kinder bei einem Heizlüfter. #sprecher:erzaehler #szenenbild:epilogKeller
Eines davon hatte früher zwei Titel und kommt jetzt jeden Tag. #sprecher:erzaehler
* [Auf den Dachboden gehen]
-
// Anwesenheit (25.11.2026): Der Epilog begann auch am Brett im Zimmer und erzählte dort schon den
// Dachboden und Lily. Jetzt geht {held} hinauf; dort spielt der Eingang des Dachbodens den Rest
// (epilog_oben, orte.json), wo Lily an der Treppe steht.
~ epilogHinauf = true
~ reise("mapleFalls.dachboden", "treppe")
-> END

=== epilog_oben ===
Du trägst das Brett hinauf und stellst es auf den niedrigen Tisch unter dem runden Fenster. Keine Decke darüber. #sprecher:erzaehler
{not (mentorzugFreiGespielt or ambroseImHalbfinaleGerufen): -> epilog_zettel}
-> epilog_lily

=== epilog_zettel ===
Eine Figur steht anders als am Abend. Daneben liegt ein Zettel in alter, schräger Schrift. #sprecher:erzaehler #pause:2
„Du hast mich nicht gebraucht. Das ist das schönste Geschenk. – A.“ #sprecher:erzaehler
„W.“ #sprecher:erzaehler #pause:3
* [Den Zettel einstecken]
- -> epilog_lily

// Anwesenheit (25.11.2026): Lily sprach hier, stand aber nicht im Bild. Jetzt steht sie oben an der
// Treppe des Dachbodens (mapleFalls.lilyDachboden), bis der Epilog gesehen ist, und geht zum
// Schaukelstuhl, wenn sie sich setzt. Gehweg (gehweg.karten.test.ts, 7.12.2026): Der Stuhl steht in
// einer Nische zwischen Truhe und Karton, die keine Figur betreten kann; sie geht bis 10,7 neben ihn.
=== epilog_lily ===
An einem Nachmittag im Oktober steht jemand auf der Treppe. Du hörst die neunte Stufe. #sprecher:erzaehler #klang:stufe
{ausgangCapitalArenaFinale == "sieg":Mama sagt, du hast gewonnen.|Mama sagt, du warst bei der Meisterschaft.} Mein Cousin sagt, Mädchen können nicht richtig spielen. Nur den Springer. #sprecher:lily #stimmung:laechelt
* [„Dein Cousin redet viel.“]
- Bringst du es mir bei? Richtig? #sprecher:lily #stimmung:laechelt
Du räumst die Schlussstellung ab, Figur für Figur, vorsichtig, und legst sie in den Geigenkasten. Dann stellst du alle zweiunddreißig auf. #sprecher:erzaehler
Der weiße König ist schwer, unten mit Blei ausgegossen, und das Kreuz auf seiner Krone ist ein bisschen schief. #sprecher:erzaehler
* [„Setz dich. Du hast Weiß.“]
- Lily klettert auf den Schaukelstuhl. Er knarrt. #sprecher:erzaehler #gehe:lilyDachboden>10,7
Sie sieht auf zweiunddreißig Dinge, von denen ihr keines etwas sagt. #sprecher:erzaehler #gehe:held>lilyDachboden
Und jetzt? #sprecher:lily #stimmung:nachdenklich
Durch das runde Fenster fällt das Licht. Der Staub hängt in der Luft wie etwas, das sich entschieden hat, nicht zu fallen. #sprecher:erzaehler
* [„Schau nicht auf alles. Stell eine Frage.“]
- Welche? #sprecher:lily #stimmung:nachdenklich
* [Lächeln]
// Spieler-Durchlauf 19.11.2026: „#sprecher:held“ zeigte im Dialog den Schlüssel „figur.held.name“
// statt eines Namens ({held} hat weder Namenseintrag noch Porträt). Der Satz bleibt der letzte des
// Spiels, als gesprochene Zeile ohne Namensfeld.
- „Was hängt?“ #sprecher:erzaehler #musik:schlussklang #pause:4
~ epilogGesehen = true
~ setzeSzene("akt5.postGame")
-> END
