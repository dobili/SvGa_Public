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
EXTERNAL zeigeAbspann()
EXTERNAL beginnePartie(begegnung)
EXTERNAL zeigeFensterbank()
EXTERNAL schaetzeStaerke(punkte)
// Startstärke für Regel-Neulinge (S4, 16.12.2026): 0 kennt die Regeln nicht (400), 1 ein bisschen (500).
EXTERNAL schaetzeEinsteiger(stufe)
EXTERNAL beginneAufgaben(runde)

VAR ausgangCapitalArenaFinale = ""
VAR held = "Du"
VAR ambroseImHalbfinaleGerufen = false
VAR mentorzugFreiGespielt = false
VAR epilogGesehen = false
// Der Held geht im Epilog auf den Dachboden; dessen Eingang spielt epilog_oben (orte.json).
VAR epilogHinauf = false
// Herbst nach „Ein Jahr später“ (Hauptchat 8.12.2026): schaltet die Jahreszeit „herbst“ für Maple Falls
// (orte.json jahreszeit_zustaende, kartenjahreszeit.ts); bleibt gesetzt.
VAR epilogHerbst = false
VAR rivale = "Victor"
VAR rivalin = false
VAR rv_er = "er"
VAR rv_Er = "Er"
VAR rv_ihn = "ihn"
VAR rv_Ihn = "Ihn"
VAR rv_ihm = "ihm"
VAR rv_Ihm = "Ihm"
VAR rv_sein = "sein"
VAR rv_Sein = "Sein"
VAR abschiedGesehen = false
// Aus riverton-aussen.ink (ambrose_rat); hier nur gelesen.
VAR ankunftRivertonGesehen = false
// Durchlauf der Geschichte (1, ab „Neues Spiel+“ 2 und mehr; regeln/durchlauf.ts).
VAR durchlauf = 1
VAR ambroseVertrauen = 0
// Punkte der Selbsteinschätzung (0 bis 8, ambrose_fragt); -1, solange nicht gefragt.
VAR selbsteinschaetzung = -1
// Regelkenntnis aus ambrose_fragt (2 kennt sie, 1 ein bisschen, 0 nicht) und Rücksprung des Regelmenüs.
VAR regelnKenntnis = 2
VAR regelnZurueck = ""
// Eine Runde der Probe läuft (probe_matt, probe_grundreihe); die Hülle setzt nach der Runde
// mapleFallsAmbroseMattVersucht und …Bestanden (regeln/dialogvariablen.ts, Langform mit Ort).
VAR probeOffen = false
VAR mapleFallsAmbroseMattVersucht = false
VAR mapleFallsAmbroseMattBestanden = false
VAR mapleFallsAmbroseGrundreiheBestanden = false
// Dritte Aufgabe für Spieler mit Wertung (probe_schwer, Startwertung starker Spieler, 25.12.2026).
VAR mapleFallsAmbroseGrundreiheVersucht = false
VAR mapleFallsAmbroseSchwerBestanden = false
VAR probeMitWertung = false
// Antwort auf die Frage nach der Wertung (9 bis 13 für schaetzeStaerke); -1: keine, dann zählen die Punkte.
VAR probeWertung = -1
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
// Partien gegen Sam (begegnungen.json mapleFalls.samPartie): Vorher lässt er niemanden an den Coach.
VAR siegeMapleFallsSamPartie = 0
VAR remisMapleFallsSamPartie = 0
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
// Funde auf der Fensterbank (gibFund setzt gefunden<Kennung>, regeln/dialogvariablen.ts).
VAR gefundenPavillonspringer = false
VAR gefundenZahnrad = false
VAR gefundenMuschelMitLoch = false
VAR gefundenLeuchtturmlinse = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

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
{brettBeruehrt:Staub, Kisten, ein Standspiegel mit einem Sprung. Die Decke liegt zusammengeschoben neben dem Tisch.|Staub, Kisten, ein Standspiegel mit einem Sprung. Unter einer Decke liegt etwas Flaches, Schweres.} #sprecher:erzaehler #musik:aus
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
Ein Schachbrett. Altes Holz, dunkel an den Ecken. #sprecher:erzaehler #moebel:mf43AltesBrett,mf43DeckeBeiseite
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
// Plausibilität Akt 1 (11.12.2026): Ambrose sah die Kartons unten nicht; er hat den Namen gehört.
- Das habe ich mir gedacht. Deine Mutter ruft ihn schon den ganzen Tag die Treppe hinauf. #sprecher:ambrose #stimmung:laechelt
Hier oben hört man alles. Sogar im Halbschlaf. #sprecher:ambrose #stimmung:laechelt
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
// Neues Spiel+ (16.12.2026): Die Fragen fallen weg, die Regeln gibt es trotzdem.
* [„Erklär mir erst die Regeln.“]
    Er macht eine Bewegung mit zwei Fingern. Neben dem alten Brett liegt ein zweites, aus demselben Licht wie er. #sprecher:erzaehler
    ~ regelnZurueck = "wiedersehen"
    -> regeln_menue

// Selbsteinschätzung (Wunsch des Autors, 7.12.2026, kindgerecht seit 8.12.2026;
// regeln/selbsteinschaetzung.ts, R2a). Seit dem 16.12.2026 (Wunsch des Autors: „Wer die Regeln nicht
// kennt, soll trotzdem spielen können“) fragt Ambrose zuerst, ob {held} die Regeln kennt:
// - „Ja.“ (regelnKenntnis 2): Prüffrage nach dem Bauern (falsch: weiter wie „Ein bisschen“, fragen_kenner),
//   dann Rochade (ohne Punkte) und en passant (richtig 1 Punkt), dann die Gegner
//   (0 bis 3) und die Probe am Brett (2 je gelöster Aufgabe; Runden mapleFalls.ambroseMatt und
//   mapleFalls.ambroseGrundreihe, danach probe_matt_danach und probe_grundreihe_danach). Die Summe (0
//   bis 8) setzt in probe_schluss die Startstärke (schaetzeStaerke, Tabelle STAERKE_JE_PUNKTE).
// - „Ein bisschen.“ (1) oder „Nein.“ (0): das Menü der Regeln (regeln_menue), die Probe nur als
//   Angebot; probe_schluss setzt dann die Startstärke mit schaetzeEinsteiger (500 oder 400).
// Wer immer die erste Antwort nimmt (Simulation „eilig“), verfehlt die Prüffrage und startet mit 500.
=== ambrose_fragt ===
~ selbsteinschaetzung = 0
~ probeMitWertung = false
~ probeWertung = -1
~ regelnKenntnis = 2
Bevor wir spielen, will ich wissen, mit wem ich es zu tun habe. #sprecher:ambrose #stimmung:streng
Kennst du die Regeln? Weißt du, wie die Figuren ziehen? #sprecher:ambrose #stimmung:streng
* [„Ja.“]
    Gut. Dann sehen wir, was du weißt. #sprecher:ambrose #stimmung:streng
    Er macht eine Bewegung mit zwei Fingern. Neben dem alten Brett liegt ein zweites, aus demselben Licht wie er. #sprecher:erzaehler
    -> fragen_kenner
* [„Ein bisschen.“]
    ~ regelnKenntnis = 1
    Ein bisschen ist ein Anfang. Mehr hatte ich auch nicht, als ich so alt war wie du. #sprecher:ambrose #stimmung:laechelt
* [„Nein.“]
    ~ regelnKenntnis = 0
    ~ ambroseVertrauen = ambroseVertrauen + 1
    Ehrlich. Das ist mir lieber als geraten. Dann zeige ich es dir. #sprecher:ambrose #stimmung:laechelt
- Er macht eine Bewegung mit zwei Fingern. Neben dem alten Brett liegt ein zweites, aus demselben Licht wie er. #sprecher:erzaehler
~ regelnZurueck = "fragen"
Frag mich, was du wissen willst. Ich erkläre es dir an diesem Brett. #sprecher:ambrose #stimmung:laechelt
-> regeln_menue

// Wer sagt, er kenne die Regeln: drei Wissensfragen mit falschen Antworten (Wunsch des Autors, 26.12.2026:
// „Wenn man nur das Richtige und ‚weiß nicht‘ anbietet, könnten manche auch einfach lügen“), dann die
// Gegner und die Probe. Die Prüffrage nach dem Bauern belegt das „Ja“: Wer sie verfehlt, bekommt das Menü
// der Regeln wie bei „Ein bisschen“ (Startstärke 500). Falsch zählt überall wie „Weiß ich nicht“ (0 Punkte).
=== fragen_kenner ===
Dann sag mir: Der Bauer zieht geradeaus. Und wie schlägt er? #sprecher:ambrose #stimmung:streng
* [„Auch geradeaus.“]
    Das glauben viele. Mit neun habe ich es auch geglaubt. Sieh her. #sprecher:ambrose #stimmung:laechelt
* [„Schräg nach vorn.“]
    Schräg nach vorn. Wer das weiß, hat schon einmal einen Bauern verloren. #sprecher:ambrose #stimmung:laechelt
    -> frage_rochade
* [„In jede Richtung, ein Feld weit.“]
    Das glauben viele. Mit neun habe ich es auch geglaubt. Sieh her. #sprecher:ambrose #stimmung:laechelt
* [„Weiß ich nicht.“]
    ~ ambroseVertrauen = ambroseVertrauen + 1
    Ehrlich. Das ist mir lieber als geraten. Sieh her. #sprecher:ambrose #stimmung:laechelt
// Vor der Erklärung gesetzt: Bricht {held} hier ab, gilt schon die Einsteigerstufe.
- ~ regelnKenntnis = 1
-> regel_bauer_schlagen ->
~ regelnZurueck = "fragen"
Frag mich ruhig noch mehr. Ich erkläre es dir an diesem Brett. #sprecher:ambrose #stimmung:laechelt
-> regeln_menue

// Die Rochade gibt keine Punkte; eine falsche Antwort bringt nur die Erklärung.
=== frage_rochade ===
Und was ist die Rochade? #sprecher:ambrose #stimmung:streng
* [„König und Dame tauschen Plätze.“]
    Die Dame bleibt, wo sie ist. Sie lässt sich ungern umräumen. Sieh her. #sprecher:ambrose #stimmung:laechelt
* [„Der König flieht aus dem Schach.“]
    Schön wäre es. Aber gerade im Schach darf er nicht rochieren. Sieh her. #sprecher:ambrose #stimmung:laechelt
* [„König und Turm ziehen zugleich.“]
    Einmal in der Partie, und nur, wenn beide noch zu Hause stehen. Gut. #sprecher:ambrose #stimmung:laechelt
    -> frage_en_passant
* [„Weiß ich nicht.“]
    Ehrlich. Das ist mir lieber als geraten. Sieh her. #sprecher:ambrose #stimmung:laechelt
- -> regel_rochade ->
-> frage_en_passant

// En passant: 1 Punkt, nur für die richtige Antwort.
=== frage_en_passant ===
Jetzt etwas Seltenes. Was heißt „en passant“? #sprecher:ambrose #stimmung:streng
* [„Ein Bauer schlägt einen, der eben zwei Felder zog.“]
    ~ selbsteinschaetzung = selbsteinschaetzung + 1
    Im Vorbeigehen. Genau so hat man es mir erklärt, vor sehr langer Zeit. #sprecher:ambrose #stimmung:ueberrascht
    -> frage_gegner
* [„Ein Bauer wird ganz hinten zur Dame.“]
    Das gibt es auch, es heißt nur anders: Umwandlung. Hör zu. #sprecher:ambrose #stimmung:laechelt
* [„Ein Schach im Vorbeiziehen.“]
    Klingt gut, ist aber etwas anderes. Hör zu. #sprecher:ambrose #stimmung:laechelt
* [„Weiß ich nicht.“]
    ~ ambroseVertrauen = ambroseVertrauen + 1
    Ehrlich. Das ist mir lieber als geraten. Hör zu. #sprecher:ambrose #stimmung:laechelt
- -> regel_en_passant ->
-> frage_gegner

=== frage_gegner ===
Jetzt: Gegen wen spielst du? Wer nie einen Gegner hat, lernt nur die Hälfte. #sprecher:ambrose #stimmung:streng
* [„Kaum gegen andere.“]
    Dann bin ich eben der Erste. Auch gut. #sprecher:ambrose #stimmung:laechelt
* [„Gegen Freunde, Familie oder den Computer.“]
    ~ selbsteinschaetzung = selbsteinschaetzung + 1
    Gegen eine Rechenmaschine? Zu meiner Zeit saß in so einer Maschine ein Mensch versteckt. #sprecher:ambrose #stimmung:nachdenklich
* [„Online gegen Menschen, mit Wertung.“]
    ~ probeMitWertung = true
    ~ selbsteinschaetzung = selbsteinschaetzung + 2
    Gegen Fremde, die du nie siehst, und jemand zählt die Punkte. Ich frage nicht weiter. Noch nicht. #sprecher:ambrose #stimmung:nachdenklich
* [„Im Verein, mit DWZ oder Turnieren.“]
    ~ probeMitWertung = true
    ~ selbsteinschaetzung = selbsteinschaetzung + 3
    Turniere. Dann hast du schon vor Zuschauern verloren. Gut. Das lehrt mehr als jeder Sieg. #sprecher:ambrose #stimmung:laechelt
- Und zum Schluss. Die Antwort sagst du nicht, die zeigst du. #sprecher:ambrose #stimmung:nachdenklich
Auf dem Brett aus Licht stellen sich die Figuren zu einer neuen Stellung auf. #sprecher:erzaehler
* [Hinsehen]
- -> probe_matt

// ---------------------------------------------------------------- Die Regeln am Brett
// Menü der Regeln (Wunsch des Autors, 16.12.2026): {held} wählt, was Ambrose erklärt, bis „Das
// reicht“. Jede Erklärung zeigt ein Brettbeispiel (brettbeispiele.json, regel…); die Figur gleitet
// zwischen den Bildern von Feld zu Feld, Punkte zeigen ihre Zielfelder (S4, Brettbeispiel mit
// zuege und ziele). regelnZurueck sagt, wohin es danach geht: „fragen“ (erstes Gespräch, dann
// Probe als Angebot), „wiedersehen“ (Neues Spiel+, dann die erste Lektion), sonst Ende (Gespräch
// allein mit Ambrose, ambrose_rat).
=== regeln_menue ===
-> menue

// Zurück im Menü eine kurze Zeile (Prüfrunde 24.12.2026): Unter der langen Erklärung lag die letzte
// Antwort sonst unter dem Rand.
= nochmal
Was noch? #sprecher:ambrose #stimmung:laechelt
-> menue

= menue
+ [„Wie ziehen die Figuren?“]
    -> figuren_menue ->
    -> nochmal
+ [„Was ist das Ziel?“]
    -> regel_ziel ->
    -> nochmal
+ [„Was ist die Rochade?“]
    -> regel_rochade ->
    -> nochmal
+ [„Was ist en passant?“]
    -> regel_en_passant ->
    -> nochmal
+ [„Das reicht, lass uns weitermachen.“]
    -> regeln_ende

=== figuren_menue ===
- (figuren)
Welche Figur? #sprecher:ambrose #stimmung:laechelt
+ [Alle der Reihe nach]
    -> regel_koenig ->
    -> regel_dame ->
    -> regel_turm ->
    -> regel_laeufer ->
    -> regel_springer ->
    -> regel_bauer ->
    ->->
+ [Der König]
    -> regel_koenig ->
    -> figuren
+ [Die Dame]
    -> regel_dame ->
    -> figuren
+ [Der Turm]
    -> regel_turm ->
    -> figuren
+ [Der Läufer]
    -> regel_laeufer ->
    -> figuren
+ [Der Springer]
    -> regel_springer ->
    -> figuren
+ [Der Bauer]
    -> regel_bauer ->
    -> figuren
+ [Genug von den Figuren.]
    ->->

=== regel_koenig ===
Der König. Die wichtigste Figur auf dem Brett, und die langsamste. #sprecher:ambrose #stimmung:nachdenklich #brett:regelKoenig
Er zieht ein Feld weit, in jede Richtung. Die Punkte zeigen, wohin er darf. #sprecher:ambrose #stimmung:laechelt #brett:regelKoenig
So. Ein Schritt. Mehr verlangt niemand von einem König. #sprecher:ambrose #stimmung:laechelt #brett:regelKoenig.1
->->

=== regel_dame ===
Die Dame. Die stärkste Figur von allen. #sprecher:ambrose #stimmung:stolz #brett:regelDame
Sie zieht gerade und schräg, so weit sie will, solange ihr nichts im Weg steht. #sprecher:ambrose #stimmung:laechelt #brett:regelDame
Quer über das ganze Brett, und schon steht der König im Schach. Zu meiner Zeit nannte man sie die Königin. #sprecher:ambrose #stimmung:laechelt #brett:regelDame.1
->->

=== regel_turm ===
Der Turm zieht gerade: vor, zurück, nach links, nach rechts, so weit der Weg frei ist. #sprecher:ambrose #stimmung:laechelt #brett:regelTurm
Schräg kann er nicht. Dafür ist er auf einer freien Linie eine Wucht. #sprecher:ambrose #stimmung:laechelt #brett:regelTurm.1
->->

=== regel_laeufer ===
Der Läufer zieht nur schräg, so weit er will. #sprecher:ambrose #stimmung:laechelt #brett:regelLaeufer
Dieser hier läuft nur auf dunklen Feldern, sein Leben lang. Sein Bruder nimmt die hellen. #sprecher:ambrose #stimmung:laechelt #brett:regelLaeufer.1
->->

=== regel_springer ===
Der Springer ist der Seltsamste. Zwei Felder geradeaus und eins zur Seite, wie ein L. #sprecher:ambrose #stimmung:laechelt #brett:regelSpringer
Und er springt. Wer ihm im Weg steht, ist ihm gleich, er hüpft einfach darüber. #sprecher:ambrose #stimmung:lacht #brett:regelSpringer.1
->->

=== regel_bauer ===
Der Bauer zieht nur nach vorn, ein Feld. Beim allerersten Zug darf er auch zwei. #sprecher:ambrose #stimmung:laechelt #brett:regelBauer
So. Zwei Felder auf einmal, aber nur einmal im Leben. #sprecher:ambrose #stimmung:laechelt #brett:regelBauer.1
-> regel_bauer_schlagen ->
Und kommt er ganz hinten an, wird er zu einer anderen Figur, fast immer zur Dame. #sprecher:ambrose #stimmung:laechelt #brett:regelUmwandlung
Ein Bauer, der durchkommt, wird Königin. Das gefällt mir an diesem Spiel. #sprecher:ambrose #stimmung:stolz #brett:regelUmwandlung.1
->->

// Auch allein: Erklärung nach der Prüffrage (fragen_kenner).
=== regel_bauer_schlagen ===
Schlagen tut er anders, als er zieht: schräg nach vorn, ein Feld. #sprecher:ambrose #stimmung:nachdenklich #brett:regelBauerSchlagen
Siehst du? Der schwarze Bauer stand schräg vor ihm. Jetzt ist er weg. #sprecher:ambrose #stimmung:laechelt #brett:regelBauerSchlagen.1
->->

=== regel_ziel ===
Das Ziel ist der König des Gegners. Greifst du ihn an, heißt das Schach. #sprecher:ambrose #stimmung:streng #brett:regelSchach
Dann muss er sich retten: wegziehen, etwas dazwischen stellen oder den Angreifer schlagen. Hier hat er drei Felder zur Flucht. #sprecher:ambrose #stimmung:nachdenklich #brett:regelSchach.1
Kann er sich nicht mehr retten, ist es Schachmatt. Dann ist die Partie gewonnen. #sprecher:ambrose #stimmung:streng #brett:regelMatt
Die Dame gibt Schach, und jedes Feld, auf das er fliehen könnte, ist bewacht. Matt. #sprecher:ambrose #stimmung:stolz #brett:regelMatt.1
Aber Vorsicht. Steht der König nicht im Schach und kann trotzdem keinen Zug mehr machen, ist es Patt. #sprecher:ambrose #stimmung:nachdenklich #brett:regelPatt
Schwarz ist am Zug und kann nirgendwohin. Kein Schach, kein Zug: Das ist ein Unentschieden. Ärgerlich, wenn man vorne lag. #sprecher:ambrose #stimmung:bitter #brett:regelPatt.1
->->

=== regel_rochade ===
Die Rochade. Einmal in der Partie dürfen König und Turm zusammen ziehen. #sprecher:ambrose #stimmung:laechelt #brett:regelRochade
Der König geht zwei Felder zur Seite, und der Turm stellt sich auf der anderen Seite direkt neben ihn. #sprecher:ambrose #stimmung:laechelt #brett:regelRochade.1
Das geht nur, wenn beide noch nicht gezogen haben und nichts dazwischen steht. #sprecher:ambrose #stimmung:nachdenklich #brett:regelRochade.1
Und der König darf nicht im Schach stehen und auf seinem Weg kein angegriffenes Feld betreten. Zur anderen Seite heißt sie lange Rochade. #sprecher:ambrose #stimmung:nachdenklich #brett:regelRochade.1
->->

=== regel_en_passant ===
En passant heißt im Vorbeigehen. Ein seltener Zug, viele kennen ihn nicht. #sprecher:ambrose #stimmung:nachdenklich #brett:regelEnPassant
Der schwarze Bauer zieht zwei Felder und stellt sich neben den weißen. #sprecher:ambrose #stimmung:nachdenklich #brett:regelEnPassant.1
Jetzt darf der weiße Bauer ihn schlagen, als wäre er nur ein Feld gezogen. Aber nur sofort, im nächsten Zug. #sprecher:ambrose #stimmung:laechelt #brett:regelEnPassant.2
->->

=== regeln_ende ===
{
- regelnZurueck == "fragen":
    ~ regelnZurueck = ""
    Den Rest lernst du am Brett, wie wir alle. #sprecher:ambrose #stimmung:laechelt
    -> probe_angebot
- regelnZurueck == "wiedersehen":
    ~ regelnZurueck = ""
    -> erste_lektion
- else:
    Komm wieder, wenn du etwas vergessen hast. Ich vergesse nichts, ich habe nur Zeit. #sprecher:ambrose #stimmung:laechelt
    -> END
}

// Die Matt-Probe für Regel-Neulinge nur als Angebot (Wunsch des Autors, 16.12.2026).
=== probe_angebot ===
Willst du es selbst versuchen? Ein Matt in einem einzigen Zug. #sprecher:ambrose #stimmung:laechelt
* [„Ja, zeig her.“]
    Auf dem Brett aus Licht stellen sich die Figuren zu einer neuen Stellung auf. #sprecher:erzaehler
    -> probe_matt
* [„Lieber gleich spielen.“]
    -> probe_schluss

// Die Runden der Probe beginnen, sobald der Dialog zu ist. `probeOffen` merkt, dass eine Runde
// läuft: Bricht {held} sie ab (keine Ergebniskarte, kein `danach`), bietet das Brett sie wieder
// an (Knoten ambrose, probe_fortsetzen), statt ohne Einschätzung zur ersten Partie zu springen.
=== probe_matt ===
~ probeOffen = true
Weiß ist am Zug und setzt matt, mit einem einzigen Zug. Zeig es mir. #sprecher:ambrose #stimmung:laechelt
~ beginneAufgaben("mapleFalls.ambroseMatt")
-> END

=== probe_grundreihe ===
~ probeOffen = true
Wieder Weiß. Diesmal brauchst du zwei Züge bis zum Matt. #sprecher:ambrose #stimmung:laechelt
~ beginneAufgaben("mapleFalls.ambroseGrundreihe")
-> END

=== probe_fortsetzen ===
Das Brett aus Licht liegt noch neben dem alten. Die Figuren warten. #sprecher:erzaehler
Wo waren wir? Richtig, du wolltest mir etwas zeigen. #sprecher:ambrose #stimmung:laechelt
* [Hinsehen]
- {
- probeMitWertung and mapleFallsAmbroseGrundreiheVersucht: -> probe_schwer
- mapleFallsAmbroseMattVersucht: -> probe_grundreihe
- else: -> probe_matt
}

// Nach der ersten Aufgabe (runden.json „danach“): gelöst → 2 Punkte und die zweite Aufgabe;
// sonst erklärt Ambrose das Matt und die Probe ist vorbei.
=== probe_matt_danach ===
// Ambrose sitzt dem Helden nach jeder Aufgabe und nach der Partie am Brett gegenüber (25.12.2026,
// vorher stand er hinter ihm). Die Karte baut sich dort neu auf, deshalb steht die Marke jedes Mal.
// Der Held sitzt links: Sprach er das Brett von rechts an, stand er sonst auf Ambroses Stuhl (N61).
~ probeOffen = false
{mapleFallsAmbroseMattBestanden:
    ~ selbsteinschaetzung = selbsteinschaetzung + 2
    Der Turm auf die letzte Reihe, und der König kann nicht weg. Seine eigenen Bauern versperren ihm den Weg. #sprecher:ambrose #stimmung:stolz #stelle:held>6,5>sitzt:rechts #stelle:ambrose>9,5>sitzt:links
    So ein Matt heißt Grundreihenmatt. Noch eine Aufgabe, die ist schwerer. #sprecher:ambrose #stimmung:laechelt
    * [„Zeig her.“]
        -> probe_grundreihe
- else:
    Der Turm geht ganz nach hinten, und der König sitzt hinter seinen eigenen Bauern fest. So ein Matt heißt Grundreihenmatt. #sprecher:ambrose #stimmung:laechelt #stelle:held>6,5>sitzt:rechts #stelle:ambrose>9,5>sitzt:links
    Jetzt kennst du es. Das ist schon etwas. #sprecher:ambrose #stimmung:laechelt
    -> probe_schluss
}

=== probe_grundreihe_danach ===
~ probeOffen = false
{mapleFallsAmbroseGrundreiheBestanden:
    ~ selbsteinschaetzung = selbsteinschaetzung + 2
    Erst opfert der Turm sich, damit der König ihn schlagen muss. Dann kommt die Dame auf die letzte Reihe. Sauber. #sprecher:ambrose #stimmung:ueberrascht #stelle:held>6,5>sitzt:rechts #stelle:ambrose>9,5>sitzt:links
- else:
    Der Turm schlägt den Turm, der König muss zurückschlagen, und dann kommt die Dame auf die letzte Reihe. Wieder Grundreihenmatt. #sprecher:ambrose #stimmung:laechelt #stelle:held>6,5>sitzt:rechts #stelle:ambrose>9,5>sitzt:links
    Die war schwer. Viele Erwachsene sehen sie nicht. #sprecher:ambrose #stimmung:laechelt
}
{probeMitWertung and mapleFallsAmbroseMattBestanden and mapleFallsAmbroseGrundreiheBestanden: -> probe_schwer_angebot}
-> probe_schluss

// Wer mit Wertung spielt und beide Aufgaben löst, bekommt eine dritte, schwere und die Frage nach der
// Wertung (Startwertung starker Spieler, 25.12.2026). Einsteiger und Kinder merken davon nichts.
=== probe_schwer_angebot ===
Zwei von zwei. Jetzt frage ich doch weiter. Eine habe ich noch, und die ist wirklich schwer. #sprecher:ambrose #stimmung:nachdenklich
* [„Zeig her.“]
    -> probe_schwer

=== probe_schwer ===
~ probeOffen = true
Weiß ist am Zug und setzt in drei Zügen matt. Nimm dir Zeit. #sprecher:ambrose #stimmung:laechelt
~ beginneAufgaben("mapleFalls.ambroseSchwer")
-> END

// Lösung: 1. Dxf8+ Kxf8 2. Sd7+ Kg8 3. Te8#.
=== probe_schwer_danach ===
~ probeOffen = false
{mapleFallsAmbroseSchwerBestanden:
    Die Dame gibt sich auf f8 her, der König muss sie nehmen. Der Springer gibt auf d7 Schach, und der Turm setzt auf e8 matt. Wieder die Grundreihe. #sprecher:ambrose #stimmung:ueberrascht #stelle:held>6,5>sitzt:rechts #stelle:ambrose>9,5>sitzt:links
    Dafür habe ich als junger Mann einen ganzen Abend gebraucht. #sprecher:ambrose #stimmung:laechelt
- else:
    Die Dame opfert sich auf f8, der König muss sie nehmen. Der Springer gibt auf d7 Schach, und der Turm setzt auf e8 matt. Wieder die Grundreihe. #sprecher:ambrose #stimmung:laechelt #stelle:held>6,5>sitzt:rechts #stelle:ambrose>9,5>sitzt:links
    Mach dir nichts daraus. An der sitzen auch Vereinsspieler lange. #sprecher:ambrose #stimmung:laechelt
}
Jemand zählt also deine Punkte. Wie hoch ist deine Wertung ungefähr? #sprecher:ambrose #stimmung:nachdenklich
* [„Unter 1400.“]
    // Es gelten die Punkte, höchstens 1400 (Fund N82, 25.12.2026): Beide Aufgaben davor löst auch ein 900er.
    {selbsteinschaetzung >= 8:
        ~ probeWertung = 9
    }
    Eine ehrliche Zahl. Mit der kann ich arbeiten. #sprecher:ambrose #stimmung:laechelt
* [„1400 bis 1700.“]
    ~ probeWertung = 10
    Dann hast du schon viele Bretter gesehen. #sprecher:ambrose #stimmung:laechelt
* [„1700 bis 2000.“]
    ~ probeWertung = 11
    {mapleFallsAmbroseSchwerBestanden:
        ~ probeWertung = 12
    }
    Dann muss ich mich warm anziehen. Und mir ist jetzt schon kalt. #sprecher:ambrose #stimmung:laechelt
* [„Über 2000.“]
    ~ probeWertung = 11
    {mapleFallsAmbroseSchwerBestanden:
        ~ probeWertung = 13
    }
    Dann stell die Figuren gut hin. Ich will sehen, was du damit machst. #sprecher:ambrose #stimmung:laechelt
* [„Weiß ich nicht.“]
    Gut. Zahlen haben mich auch nie interessiert. Das Brett sagt es uns. #sprecher:ambrose #stimmung:laechelt
- -> probe_schluss

// Die Summe setzt die Startstärke (schaetzeStaerke vor beginnePartie); höchstens 4 Punkte ohne
// gelöste Aufgabe, ab 6 hat {held} mindestens eine Aufgabe gelöst.
=== probe_schluss ===
// Regel-Neulinge (regelnKenntnis 0 oder 1): Startstärke 400 oder 500 statt der Punkte (S4).
{
- regelnKenntnis < 2:
    ~ schaetzeEinsteiger(regelnKenntnis)
- probeWertung >= 0:
    ~ schaetzeStaerke(probeWertung)
- else:
    ~ schaetzeStaerke(selbsteinschaetzung)
}
{
- regelnKenntnis < 2:
    Dann fangen wir ganz vorne an. Vorne ist kein schlechter Ort, ich habe dort auch angefangen. #sprecher:ambrose #stimmung:laechelt
- selbsteinschaetzung <= 2:
    Gut. Dann fangen wir vorne an. Vorne ist kein schlechter Ort. #sprecher:ambrose #stimmung:laechelt
- selbsteinschaetzung <= 5:
    Du weißt schon einiges. Mal sehen, wie viel davon am Brett hält. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Du hältst den König wie einen Löffel, aber du siehst Matt, wo andere nur Holz sehen. Dann schone mich nicht. #sprecher:ambrose #stimmung:streng
}
-> erste_lektion

=== erste_lektion ===
// Gekürzt nach dem Spieltest „einstieg“ (R3, 15.11.2026): Das Nicken ist jetzt eine Wahl.
Und jetzt stell meinen König zurück. Sachte. #sprecher:ambrose #stimmung:still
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
// Nach der Probe liegt das Brett aus Licht schon da (ambrose_fragt); im Neuen Spiel+ erst hier.
{selbsteinschaetzung >= 0:Er macht eine Bewegung mit zwei Fingern. Auf dem Brett aus Licht stellen sich die Figuren in die Grundstellung.|Er macht eine Bewegung mit zwei Fingern. Auf der anderen Hälfte des Tisches liegt ein zweites Brett, aus demselben Licht wie er.} #sprecher:erzaehler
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
    + [An den Abend nach dem Finale denken]
        -> rueckschau
    + [Weitergehen]
        -> END
- not ambroseErwachtGesehen: -> ambrose_erwacht
// Zwischen Tiefpunkt und Versöhnung schweigt er auch hier (22.12.2026, ambrose-stille.cjs).
- not ambroseDa():
    Auf dem Schreibtisch ist es still. Du fragst leise nach Ambrose. Er antwortet nicht. #sprecher:erzaehler
    -> END
- probeOffen: -> probe_fortsetzen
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
// Akt 1 als Aushängeschild (25.12.2026): Der erste Sieg war in zwei kühlen Zeilen vorbei. Jetzt sieht
// der Spieler den König fallen, Ambrose freut sich, und erst danach kommt sein Lehrsatz.
- "sieg": Auf dem Brett aus Licht neigt sich sein König und legt sich langsam auf die Seite. #sprecher:erzaehler #geist:ambrose #stelle:held>6,5>sitzt:rechts #stelle:ambrose>9,5>sitzt:links
Geschlagen. In meiner ersten Partie seit einer Ewigkeit. #sprecher:ambrose #stimmung:ueberrascht #pause
Er lacht. Es klingt, als hätte er vergessen, dass er das kann. #sprecher:erzaehler
Du hast gewonnen, Kind. Genieß das einen Augenblick. #sprecher:ambrose #stimmung:stolz
Glück ist der Anfang jeder Begabung. Der Rest ist Arbeit. #sprecher:ambrose #stimmung:laechelt
- "remis": Remis. Weder du noch ich. #sprecher:ambrose #stimmung:laechelt #stelle:held>6,5>sitzt:rechts #stelle:ambrose>9,5>sitzt:links
Für den ersten Abend ist das gar nicht übel. #sprecher:ambrose #stimmung:laechelt
- else: Verloren. Gut. #sprecher:ambrose #stimmung:laechelt #stelle:held>6,5>sitzt:rechts #stelle:ambrose>9,5>sitzt:links
Jetzt weißt du, was du lernen willst. #sprecher:ambrose #stimmung:laechelt
}
// Nach Länge der Partie (Spieltest „einstieg“, R2): zuegeMapleFallsErsteLektion setzt die Hülle
// (Züge des Helden, regeln/dialogvariablen.ts); 0 heißt unbekannt und gilt als lange Partie.
// Eine kurze Partie hatte den Moment „Was hängt?“ (Zug 6) noch nicht, deshalb fragt Ambrose hier.
~ temp kurz = zuegeMapleFallsErsteLektion > 0 and zuegeMapleFallsErsteLektion < KURZE_PARTIE
{ kurz:
    Das ging schnell. Trotzdem dämmert es draußen schon, und durch das Fenster zirpen Grillen. #sprecher:erzaehler #geraeusch:grillen #uhr:abend
    {ausgangMapleFallsErsteLektion == "sieg":So schnell habe ich lange nicht verloren. Ich habe vergessen zu fragen: Was hängt?|So schnell kann es gehen. Eine Frage, und es wäre anders gekommen: Was hängt?} #sprecher:ambrose #stimmung:nachdenklich
- else:
    Draußen dämmert es, und durch das Fenster zirpen Grillen. Ihr habt lange gespielt. #sprecher:erzaehler #geraeusch:grillen #uhr:abend
    // Ohne #licht:abend (25.12.2026): Es überschrieb das Abendlicht der Uhr, und der Raum wurde heller.
    // Befund des Autors 29.11.2026: „zweimal gefragt“ stimmte nicht, gefragt hat Ambrose.
    Du hast hingesehen, bevor du gezogen hast. Die meisten, gegen die ich spielte, haben das ihr Leben lang nicht getan. #sprecher:ambrose #stimmung:laechelt
}
Der Fingerzeig bleibt dir. Die Figur zeige ich, den Zug findest du selbst. #sprecher:ambrose #stimmung:laechelt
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
Von unten aus dem Wohnzimmer ruft Mama: „{held}? Die Pizza ist warm! Und bring mit, was dich da oben so lange festhält.“ #sprecher:erzaehler
-> END

=== ambrose_rat ===
{
// Akt 1 (25.12.2026): Vor dem ersten Abend kennt niemand das Schachteam; Mama ruft zur Pizza.
- not clubBeigetreten and not ersterAbendGesehen: Deine Mutter hat gerufen. Geh hinunter, und vergiss das Brett nicht. #sprecher:ambrose #stimmung:laechelt
- not clubBeigetreten: Die Schule, Kind. Das Schachteam wartet, und ich werde nicht jünger. #sprecher:ambrose #stimmung:laechelt
- not (reiheSamBestanden and reiheJunoBestanden): Erst die Stellungen, die deine Mitspieler dir vorlegen. Wer das Rätsel scheut, scheut auch den Gegner. #sprecher:ambrose #stimmung:nachdenklich
- nadelMapleFalls == 0 and siegeMapleFallsSamPartie + remisMapleFallsSamPartie == 0: Erst der Junge mit den Füßen auf dem Stuhl, dann die Trainerin. So viel Ordnung muss sein. #sprecher:ambrose #stimmung:laechelt
- nadelMapleFalls == 0: Die Trainerin wartet. #sprecher:ambrose #stimmung:laechelt
- not kenntHale: Eine Nadel am Kragen. Früher gab es dafür Wein, für dich gibt es Limonade. #sprecher:ambrose #stimmung:lacht
- endeAkt1Gesehen and not ankunftRivertonGesehen: Riverton, Kind. Der Waldweg fängt am Steg an, und deine Freundin hat den Rucksack schon auf. #sprecher:ambrose #stimmung:laechelt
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
// Regeln jederzeit (Wunsch des Autors, 16.12.2026): dasselbe Menü wie im ersten Gespräch.
+ [„Erklär mir die Regeln noch mal.“]
    Er macht eine Bewegung mit zwei Fingern, und neben ihm liegt ein Brett aus Licht. #sprecher:erzaehler
    ~ regelnZurueck = ""
    -> regeln_menue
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
Das Brett vom Dachboden steht auf dem Schreibtisch in deinem Zimmer. #sprecher:erzaehler #klang:knarren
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
    // Plausibilität Akt 1 (11.12.2026): Nachmittags fragte er noch, wie lange er gelegen habe.
    Lach nur. In deinen Kartons steckt Zeitungspapier, mit Datum. Ich habe nachgerechnet. #sprecher:ambrose #stimmung:lacht
    Ich bin seit hundertsechzig Jahren tot. #sprecher:ambrose #stimmung:lacht
    Mir darf einiges entgangen sein. #sprecher:ambrose #stimmung:lacht
* [„Ein Kasten, der das Essen kalt hält.“]
    Ein Eiskeller in der Küche. Herrje – ihr seid verwöhnt. #sprecher:ambrose #stimmung:lacht
- Auf dem Schreibtisch liegt die alte Stellung. Niemand hat sie angerührt. #sprecher:erzaehler #klang:auto_nacht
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
Ambrose geht am Fenster auf und ab. Bei jemandem, durch den man hindurchsehen kann, lenkt das sehr ab. #sprecher:erzaehler #gehe:ambrose>9,3
Du zählst richtig. Aber du zählst wie ein Buchhalter. #sprecher:ambrose #stimmung:streng #gehe:ambrose>11,3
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
Abend. Junos Aufgaben liegen vor dir, in rosa Tinte. #sprecher:erzaehler #licht:abend #musik:mapleFalls.lernen #uhr:abend
Neben guten Zügen klebt ein Stern. #sprecher:erzaehler
Es gibt wenige Sterne. Es stört sie nicht. #sprecher:erzaehler
Sie schreibt alles auf. Das ist mehr wert, als sie glaubt. #sprecher:ambrose #stimmung:laechelt
Wer aufschreibt, kann zurückblättern. #sprecher:ambrose #stimmung:laechelt
* [„Und du? Hast du deine Partien aufgeschrieben?“]
    Jede. Auf Zettel, die nach Kaffee und Kerzenwachs rochen. #sprecher:ambrose #stimmung:still
    Ich habe sie alle verloren. #sprecher:ambrose #stimmung:still
    Bis auf eine. Die steht hier auf dem Schreibtisch. #sprecher:ambrose #stimmung:still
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
    Vor ein paar Tagen wusstest du es selbst nicht. Deshalb hat er dir zugehört. #sprecher:ambrose #stimmung:laechelt
- Er schweigt einen Moment. Dann klingt er beinahe verlegen. #sprecher:erzaehler
Das war gut. Besser, als ich es erklärt hätte. #sprecher:ambrose #stimmung:lacht
Ich hätte ihm von Morphy erzählt, und er wäre eingeschlafen. #sprecher:ambrose #stimmung:lacht
-> END

// ---------------------------------------------------------------- Fensterbank (T15)

// Roman, Kapitel 23 („Neu gegenüber“): Auf der Fensterbank im Zimmer des Helden stehen die Funde,
// der Springer aus Riverton zuerst. zeigeFensterbank öffnet die Ansicht aller Funde. Auslöser
// fensterbank im Zimmer (9,3)/(10,3); die vier Funde stehen dort im Bild, jeder nur, wenn gefunden
// (Szene maple-falls-zimmer-brett, Bedingungen wie hier; S3, 9.12.2026).
=== fensterbank ===
// Lektorat 19.11.2026: Am Einzugstag ist noch nichts gefunden.
{not (gefundenPavillonspringer or gefundenZahnrad or gefundenMuschelMitLoch or gefundenLeuchtturmlinse): Die Fensterbank ist noch leer. Hier ist Platz für alles, was du noch findest.|Du siehst dir an, was du unterwegs gefunden hast. Das Zimmer erzählt die Reise.} #sprecher:erzaehler
{gefundenPavillonspringer: Vorn steht der Springer aus dem Pavillon, die Mähne abgestoßen. #sprecher:erzaehler}
{gefundenZahnrad: Daneben das kleine Zahnrad, dunkel vom alten Öl. #sprecher:erzaehler}
{gefundenMuschelMitLoch: Die Muschel mit dem Loch. Wenn man hindurchsieht, wird die ganze Straße rund. #sprecher:erzaehler}
{gefundenLeuchtturmlinse: Ganz rechts die Linse aus dem Leuchtturm. Sie wirft einen kleinen Regenbogen an die Wand. #sprecher:erzaehler}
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
~ epilogHerbst = true
// Wunsch des Autors (1.1.2027, Punkt 22): Läuft beim Heimkommen von selbst (Eingang des Zimmers).
Im Regal von Raum zwölf wartet {ausgangCapitalArenaFinale == "sieg":dein Pokal|deine Medaille} unter einem blauen Tuch. Jeden Freitag ist Training, und jede Woche kommt jemand Neues dazu. #sprecher:erzaehler #musik:mapleFalls.klavier #szenenbild:endeClubraum #uhr:17+7
Im Herbst werden die Ahornbäume an der Birch Lane wieder rot. Erst an den Rändern. #sprecher:erzaehler #musik:mapleFalls.herbst #szenenbild:epilogHerbst #uhr:15+1
Du hörst den Wasserfall noch immer. #sprecher:erzaehler
Auf ihrer Veranda verliert Mrs. Calloway jeden Nachmittag gegen einen Achtjährigen. In Raum zwölf bringt Carla den Neuen das Zählen bei. #sprecher:erzaehler #szenenbild:epilogVeranda
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 66): Im Szenenbild sind vier Kinder zu sehen, nicht acht.
In einem Keller in Silicon Bay unterrichtet eine Frau acht Kinder bei einem Heizlüfter. #sprecher:erzaehler #szenenbild:epilogKellerLehrerin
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
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 64): {held} blieb an der Treppenluke stehen, während er das Brett aufstellt und später abräumt; jetzt geht er an den Tisch.
Du trägst das Brett hinauf und stellst es auf den niedrigen Tisch unter dem runden Fenster. Keine Decke darüber. #sprecher:erzaehler #gehe:held>8,7
{not (mentorzugFreiGespielt or ambroseImHalbfinaleGerufen): -> epilog_zettel}
-> epilog_lily

=== epilog_zettel ===
Eine Figur steht anders als am Abend. Daneben liegt ein Zettel in alter, schräger Schrift. #sprecher:erzaehler #pause:2
„Du hast mich nicht gebraucht. Das ist das schönste Geschenk. – A.“ #sprecher:erzaehler
„W.“ #sprecher:erzaehler #pause:3
* [Den Zettel einstecken]
- -> epilog_lily

// Anwesenheit (25.11.2026): Lily sprach hier, stand aber nicht im Bild. Jetzt kommt sie die Treppe
// des Dachbodens herauf (mapleFalls.lilyDachboden, wartet unsichtbar an der Treppe bis zur ersten Zeile)
// und geht an den Stuhl am Tisch gegenüber von {held} (10,6). Der Schaukelstuhl steht in einer Nische
// zwischen Truhe und Karton, die keine Figur betreten kann (gehweg.karten.test.ts, 7.12.2026).
=== epilog_lily ===
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 63): Lily stand schon beim Hinauftragen auf dem Dachboden; jetzt wartet sie unsichtbar an der Treppe (orte.json auftritt.wartet) und kommt erst hier herauf.
An einem Nachmittag im Oktober steht jemand auf der Treppe. Du hörst die neunte Stufe. #sprecher:erzaehler #klang:stufe #gehe:lilyDachboden>4,8
{ausgangCapitalArenaFinale == "sieg":Mama sagt, du hast gewonnen.|Mama sagt, du warst bei der Meisterschaft.} Mein Cousin sagt, Mädchen können nicht richtig spielen. Nur den Springer. #sprecher:lily #stimmung:laechelt
* [„Dein Cousin redet viel.“]
- Bringst du es mir bei? Richtig? #sprecher:lily #stimmung:laechelt
Du räumst die Schlussstellung ab, Figur für Figur, vorsichtig, und legst sie in den Geigenkasten. Dann stellst du alle zweiunddreißig auf. #sprecher:erzaehler
Der weiße König ist schwer, unten mit Blei ausgegossen, und das Kreuz auf seiner Krone ist ein bisschen schief. #sprecher:erzaehler
* [„Setz dich. Du hast Weiß.“]
// Spieltest 9.12.2026 (Nr. 65): Lily geht an den Stuhl am Tisch und setzt sich (#stelle … >sitzt, stellschicht.ts).
- Lily geht um den Tisch herum zum Stuhl dir gegenüber. #sprecher:erzaehler #gehe:lilyDachboden>10,6
Sie setzt sich ganz vorn auf die Kante und sieht auf zweiunddreißig Dinge. Nur die Springer sagen ihr etwas. #sprecher:erzaehler #stelle:lilyDachboden>9,6>sitzt:links
Und jetzt? #sprecher:lily #stimmung:nachdenklich
Durch das runde Fenster fällt das Licht. Der Staub hängt in der Luft wie etwas, das sich entschieden hat, nicht zu fallen. #sprecher:erzaehler
* [„Schau nicht auf alles. Stell eine Frage.“]
- Welche? #sprecher:lily #stimmung:nachdenklich
* [Lächeln]
// Spieler-Durchlauf 19.11.2026: „#sprecher:held“ zeigte im Dialog den Schlüssel „figur.held.name“
// statt eines Namens ({held} hat weder Namenseintrag noch Porträt). Der Satz bleibt der letzte des
// Spiels, als gesprochene Zeile ohne Namensfeld.
- „Was hängt?“ #sprecher:erzaehler #musik:schlussklang #szenenbild:epilogLily #pause:4
~ epilogGesehen = true
~ setzeSzene("akt5.postGame")
// Erst jetzt ist das Spiel geschafft: Glückwunsch und Abspann (oberwelt/Abspann.tsx), danach unten bei Mama
// mit der Post (zeitbruecken.json, postStapel).
~ zeigeAbspann()
~ reise("mapleFalls.wohnzimmer", "start")
-> END

// Wer das Ende noch einmal sehen will oder es vor dem 1.1.2027 ohne diese Bilder erlebt hat: am Brett auf dem
// Schreibtisch. Die ersten Zeilen sind dieselben wie in capital-arena-aussen.abschied_ende.
=== rueckschau ===
Unten auf dem Platz gehen die Lichterketten an, und jemand ruft deinen Namen. Dann rufen ihn alle. #sprecher:erzaehler #musik:ironwood.feier #szenenbild:endeFeier
Big Joe grillt, Slick redet, und auf jedem Tisch steht ein Brett. #sprecher:erzaehler
Ganz hinten spielt {rivale} Blitz gegen Graham Hale. Keiner von beiden schreibt mit. #sprecher:erzaehler
Im Nachtbus schläft Juno an deiner Schulter ein. Du hältst das alte Brett auf dem Schoß, bis es draußen hell wird. #sprecher:erzaehler #musik:mama.ruhig #szenenbild:endeHeimfahrt
Am Morgen hängt in der Birch Lane ein Bettlaken an eurem Haus: „Willkommen daheim!“ Die halbe Straße steht im Garten. #sprecher:erzaehler #musik:mapleFalls.klavier #szenenbild:endeZuhause
Im Regal von Raum zwölf wartet {ausgangCapitalArenaFinale == "sieg":dein Pokal|deine Medaille} unter einem blauen Tuch. Jeden Freitag ist Training, und jede Woche kommt jemand Neues dazu. #sprecher:erzaehler #musik:mapleFalls.klavier #szenenbild:endeClubraum
„Was hängt?“ #sprecher:erzaehler #musik:schlussklang #szenenbild:epilogLily #pause:4
~ zeigeAbspann()
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
