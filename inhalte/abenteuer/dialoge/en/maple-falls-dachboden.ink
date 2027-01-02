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
    The white king lies on the floorboards where it rolled. You go back and pick it up. #sprecher:erzaehler #musik:aus
    -> ambrose
}
{brettBeruehrt:Dust, boxes, a standing mirror with a crack. The blanket lies bunched up beside the table.|Dust, boxes, a standing mirror with a crack. Under a blanket lies something flat and heavy.} #sprecher:erzaehler #musik:aus
// Roman, Kapitel 2: Die Decke ist das Einzige ohne Staub (Mrs. Whitlock hat das Brett gepflegt).
{ not brettBeruehrt:
    There's dust on everything up here. Except on this blanket. #sprecher:erzaehler
}
{ brettBeruehrt:
    The old board. The pieces are still standing just as you left them. #sprecher:erzaehler
    -> ambrose
}
// Lektorat 19.11.2026: Nach „Lieber nicht“ zurück zur Wahl, ohne die Einleitung noch einmal.
- (wahl)
* [Pull the blanket off] -> brett_beruehren
* [Better not touch it]
    You leave the blanket where it is. But something about the shape underneath won't let you go. #sprecher:erzaehler
    -> wahl

=== brett_beruehren ===
~ brettBeruehrt = true
A chessboard. Old wood, dark at the corners. #sprecher:erzaehler #moebel:mf43AltesBrett,mf43DeckeBeiseite
Burned into the edge, very small: A. W. 1857. #sprecher:erzaehler
The pieces stand in the middle of a game. A rook far forward, two knights close together, a handful of pawns. #sprecher:erzaehler
You lift the white king. It's heavier than you thought. #sprecher:erzaehler #pause #klang:koenig_heben
The light in the window changes. The dust begins to turn slowly. #sprecher:erzaehler #klang:glocke_hell
The floorboards creak. Once, twice. #sprecher:erzaehler #pause:2
Who dares to touch my board? #sprecher:ambrose #stimmung:streng #erscheint #geist #musik:ambrose
* [“Who … who's there?”]
    A master. Once. #sprecher:ambrose #stimmung:bitter
    Now, apparently, a lodger in a box. #sprecher:ambrose #stimmung:bitter
    -> ambrose_erwacht
* [Drop the king and run]
    The king rolls across the floorboards. Behind you, a sigh, like someone who has been silent for a long time. #sprecher:erzaehler
    Run, then. The board will wait. #sprecher:ambrose #stimmung:bitter
    It has had practice. #sprecher:ambrose #stimmung:bitter
    // Lektorat 19.11.2026: Weggerannt ist weggerannt; den König hebt {held} beim nächsten Mal auf.
    -> END

=== ambrose_erwacht ===
~ ambroseErwachtGesehen = true
Someone is standing over the board, half transparent like a reflection in a dark windowpane. A slender man in a long coat. #sprecher:erzaehler
A child. By all the saints. #sprecher:ambrose #stimmung:streng
A child is holding my king. #sprecher:ambrose #stimmung:streng #pause
How long have I been lying here? #sprecher:ambrose #stimmung:still
* [“I don't know. We moved in today.”]
- Today. #sprecher:ambrose #stimmung:ueberrascht #pause
Ambrose Whitlock, at your service. Chess master from New Orleans. #sprecher:ambrose #stimmung:stolz
Forgive my tone, I haven't spoken to anyone in a long time. #sprecher:ambrose #stimmung:stolz
Whitlock. Like on the crate. #sprecher:erzaehler
* [“I'm {held}.”]
// Plausibilität Akt 1 (11.12.2026): Ambrose sah die Kartons unten nicht; er hat den Namen gehört.
- So I gathered. Your mother has been calling it up the stairs all day. #sprecher:ambrose #stimmung:laechelt
One hears everything up here. Even half asleep. #sprecher:ambrose #stimmung:laechelt
You're holding the king like a soup spoon. #sprecher:ambrose #stimmung:laechelt
// Neues Spiel+ (Erweiterung L, 6.12.2026): Ambrose bemerkt den neuen Durchlauf einmal mit einem
// Satz; `durchlauf` setzt regeln/durchlauf.ts beim Anlegen des Durchlaufs.
{durchlauf > 1:
    Strange. I feel as if we have had this conversation before, you and I. #sprecher:ambrose #stimmung:nachdenklich
}
// Im Neuen Spiel+ gilt die Stärke schon (regeln/selbsteinschaetzung.ts): keine Fragen.
{durchlauf > 1: -> wiedersehen}
-> ambrose_fragt
= wiedersehen
* [“Maybe we have.”]
    -> erste_lektion
// Neues Spiel+ (16.12.2026): Die Fragen fallen weg, die Regeln gibt es trotzdem.
* [“Explain the rules to me first.”]
    He makes a motion with two fingers. Next to the old board lies a second one, made of the same light as he is. #sprecher:erzaehler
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
Before we play, I want to know whom I am dealing with. #sprecher:ambrose #stimmung:streng
Do you know the rules? Do you know how the pieces move? #sprecher:ambrose #stimmung:streng
* [“Yes.”]
    Good. Then let us see what you know. #sprecher:ambrose #stimmung:streng
    He makes a motion with two fingers. Next to the old board lies a second one, made of the same light as he is. #sprecher:erzaehler
    -> fragen_kenner
* [“A little.”]
    ~ regelnKenntnis = 1
    A little is a beginning. I had no more than that when I was your age. #sprecher:ambrose #stimmung:laechelt
* [“No.”]
    ~ regelnKenntnis = 0
    ~ ambroseVertrauen = ambroseVertrauen + 1
    Honest. I prefer that to a guess. Then I shall show you. #sprecher:ambrose #stimmung:laechelt
- He makes a motion with two fingers. Next to the old board lies a second one, made of the same light as he is. #sprecher:erzaehler
~ regelnZurueck = "fragen"
Ask me whatever you want to know. I'll explain it on this board. #sprecher:ambrose #stimmung:laechelt
-> regeln_menue

// Wer sagt, er kenne die Regeln: drei Wissensfragen mit falschen Antworten (Wunsch des Autors, 26.12.2026:
// „Wenn man nur das Richtige und ‚weiß nicht‘ anbietet, könnten manche auch einfach lügen“), dann die
// Gegner und die Probe. Die Prüffrage nach dem Bauern belegt das „Ja“: Wer sie verfehlt, bekommt das Menü
// der Regeln wie bei „Ein bisschen“ (Startstärke 500). Falsch zählt überall wie „Weiß ich nicht“ (0 Punkte).
=== fragen_kenner ===
Tell me: a pawn moves straight ahead. And how does it capture? #sprecher:ambrose #stimmung:streng
* [“Straight ahead, too.”]
    Many people think so. At nine I thought so too. Look here. #sprecher:ambrose #stimmung:laechelt
* [“Diagonally forward.”]
    Diagonally forward. Anyone who knows that has lost a pawn before. #sprecher:ambrose #stimmung:laechelt
    -> frage_rochade
* [“In any direction, one square.”]
    Many people think so. At nine I thought so too. Look here. #sprecher:ambrose #stimmung:laechelt
* [“I don't know.”]
    ~ ambroseVertrauen = ambroseVertrauen + 1
    Honest. I prefer that to a guess. Look here. #sprecher:ambrose #stimmung:laechelt
// Vor der Erklärung gesetzt: Bricht {held} hier ab, gilt schon die Einsteigerstufe.
- ~ regelnKenntnis = 1
-> regel_bauer_schlagen ->
~ regelnZurueck = "fragen"
Go ahead, ask me more. I'll explain it on this board. #sprecher:ambrose #stimmung:laechelt
-> regeln_menue

// Die Rochade gibt keine Punkte; eine falsche Antwort bringt nur die Erklärung.
=== frage_rochade ===
And what is castling? #sprecher:ambrose #stimmung:streng
* [“King and queen trade places.”]
    The queen stays where she is. She dislikes being moved about. Look here. #sprecher:ambrose #stimmung:laechelt
* [“The king escapes from check.”]
    That would be nice. But in check is exactly when he may not castle. Look here. #sprecher:ambrose #stimmung:laechelt
* [“King and rook move together.”]
    Once per game, and only while both are still at home. Good. #sprecher:ambrose #stimmung:laechelt
    -> frage_en_passant
* [“I don't know.”]
    Honest. I prefer that to a guess. Look here. #sprecher:ambrose #stimmung:laechelt
- -> regel_rochade ->
-> frage_en_passant

// En passant: 1 Punkt, nur für die richtige Antwort.
=== frage_en_passant ===
Now something rare. What does “en passant” mean? #sprecher:ambrose #stimmung:streng
* [“A pawn captures one that just moved two squares.”]
    ~ selbsteinschaetzung = selbsteinschaetzung + 1
    In passing. That is exactly how it was explained to me, a very long time ago. #sprecher:ambrose #stimmung:ueberrascht
    -> frage_gegner
* [“A pawn becomes a queen at the far end.”]
    That exists too, under another name: promotion. Listen. #sprecher:ambrose #stimmung:laechelt
* [“Giving check in passing.”]
    It sounds good, but it is something else. Listen. #sprecher:ambrose #stimmung:laechelt
* [“I don't know.”]
    ~ ambroseVertrauen = ambroseVertrauen + 1
    Honest. I prefer that to a guess. Listen. #sprecher:ambrose #stimmung:laechelt
- -> regel_en_passant ->
-> frage_gegner

=== frage_gegner ===
Now: whom do you play against? Without an opponent, you only learn half of it. #sprecher:ambrose #stimmung:streng
* [“Hardly anyone.”]
    Then I shall be the first. Good enough. #sprecher:ambrose #stimmung:laechelt
* [“Friends, family or the computer.”]
    ~ selbsteinschaetzung = selbsteinschaetzung + 1
    Against a calculating machine? In my day, a man sat hidden inside such a machine. #sprecher:ambrose #stimmung:nachdenklich
* [“Online against people, with a rating.”]
    ~ probeMitWertung = true
    ~ selbsteinschaetzung = selbsteinschaetzung + 2
    Against strangers you never see, and someone counts the points. I won't ask further. Not yet. #sprecher:ambrose #stimmung:nachdenklich
* [“At a club, with a rating or tournaments.”]
    ~ probeMitWertung = true
    ~ selbsteinschaetzung = selbsteinschaetzung + 3
    Tournaments. Then you have already lost in front of an audience. Good. That teaches more than any win. #sprecher:ambrose #stimmung:laechelt
- And finally. You don't say this answer, you show it. #sprecher:ambrose #stimmung:nachdenklich
On the board of light, the pieces arrange themselves into a new position. #sprecher:erzaehler
* [Take a look]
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
What else? #sprecher:ambrose #stimmung:laechelt
-> menue

= menue
+ [“How do the pieces move?”]
    -> figuren_menue ->
    -> nochmal
+ [“What is the goal?”]
    -> regel_ziel ->
    -> nochmal
+ [“What is castling?”]
    -> regel_rochade ->
    -> nochmal
+ [“What is en passant?”]
    -> regel_en_passant ->
    -> nochmal
+ [“That's enough, let's go on.”]
    -> regeln_ende

=== figuren_menue ===
- (figuren)
Which piece? #sprecher:ambrose #stimmung:laechelt
+ [All of them, one by one]
    -> regel_koenig ->
    -> regel_dame ->
    -> regel_turm ->
    -> regel_laeufer ->
    -> regel_springer ->
    -> regel_bauer ->
    ->->
+ [The king]
    -> regel_koenig ->
    -> figuren
+ [The queen]
    -> regel_dame ->
    -> figuren
+ [The rook]
    -> regel_turm ->
    -> figuren
+ [The bishop]
    -> regel_laeufer ->
    -> figuren
+ [The knight]
    -> regel_springer ->
    -> figuren
+ [The pawn]
    -> regel_bauer ->
    -> figuren
+ [Enough about the pieces.]
    ->->

=== regel_koenig ===
The king. The most important piece on the board, and the slowest. #sprecher:ambrose #stimmung:nachdenklich #brett:regelKoenig
He moves one square, in any direction. The dots show where he may go. #sprecher:ambrose #stimmung:laechelt #brett:regelKoenig
There. One step. Nobody asks more of a king. #sprecher:ambrose #stimmung:laechelt #brett:regelKoenig.1
->->

=== regel_dame ===
The queen. The strongest piece of all. #sprecher:ambrose #stimmung:stolz #brett:regelDame
She moves straight and diagonally, as far as she likes, as long as nothing is in her way. #sprecher:ambrose #stimmung:laechelt #brett:regelDame
Right across the board, and the king is already in check. #sprecher:ambrose #stimmung:laechelt #brett:regelDame.1
->->

=== regel_turm ===
The rook moves straight: forward, back, left, right, as far as the way is clear. #sprecher:ambrose #stimmung:laechelt #brett:regelTurm
It cannot move diagonally. But on an open file it is a force. #sprecher:ambrose #stimmung:laechelt #brett:regelTurm.1
->->

=== regel_laeufer ===
The bishop moves only diagonally, as far as it likes. #sprecher:ambrose #stimmung:laechelt #brett:regelLaeufer
This one walks only on dark squares, all its life. Its brother takes the light ones. #sprecher:ambrose #stimmung:laechelt #brett:regelLaeufer.1
->->

=== regel_springer ===
The knight is the strangest. Two squares straight and one to the side, like an L. #sprecher:ambrose #stimmung:laechelt #brett:regelSpringer
And it jumps. Whoever stands in its way, it doesn't care, it simply hops over them. #sprecher:ambrose #stimmung:lacht #brett:regelSpringer.1
->->

=== regel_bauer ===
The pawn moves only forward, one square. On its very first move it may also take two. #sprecher:ambrose #stimmung:laechelt #brett:regelBauer
There. Two squares at once, but only once in its life. #sprecher:ambrose #stimmung:laechelt #brett:regelBauer.1
-> regel_bauer_schlagen ->
And if it reaches the far end, it becomes another piece, almost always a queen. #sprecher:ambrose #stimmung:laechelt #brett:regelUmwandlung
A pawn that makes it through becomes a queen. That is what I like about this game. #sprecher:ambrose #stimmung:stolz #brett:regelUmwandlung.1
->->

// Auch allein: Erklärung nach der Prüffrage (fragen_kenner).
=== regel_bauer_schlagen ===
It captures differently from how it moves: diagonally forward, one square. #sprecher:ambrose #stimmung:nachdenklich #brett:regelBauerSchlagen
You see? The black pawn stood diagonally in front of it. Now it's gone. #sprecher:ambrose #stimmung:laechelt #brett:regelBauerSchlagen.1
->->

=== regel_ziel ===
The goal is the opponent's king. If you attack it, that is called check. #sprecher:ambrose #stimmung:streng #brett:regelSchach
Then it must save itself: move away, put something in between, or capture the attacker. Here it has three squares to flee to. #sprecher:ambrose #stimmung:nachdenklich #brett:regelSchach.1
If it can no longer save itself, it is checkmate. Then the game is won. #sprecher:ambrose #stimmung:streng #brett:regelMatt
The queen gives check, and every square it could flee to is guarded. Mate. #sprecher:ambrose #stimmung:stolz #brett:regelMatt.1
But careful. If the king is not in check and still cannot make a single move, it is stalemate. #sprecher:ambrose #stimmung:nachdenklich #brett:regelPatt
Black is to move and can go nowhere. No check, no move: that is a draw. Annoying when you were ahead. #sprecher:ambrose #stimmung:bitter #brett:regelPatt.1
->->

=== regel_rochade ===
Castling. Once in the game, king and rook may move together. #sprecher:ambrose #stimmung:laechelt #brett:regelRochade
The king steps two squares to the side, and the rook comes to stand right beside him on the other side. #sprecher:ambrose #stimmung:laechelt #brett:regelRochade.1
That only works if neither has moved yet and nothing stands in between. #sprecher:ambrose #stimmung:nachdenklich #brett:regelRochade.1
And the king may not be in check, nor step onto an attacked square on his way. On the other side, it is called queenside castling. #sprecher:ambrose #stimmung:nachdenklich #brett:regelRochade.1
->->

=== regel_en_passant ===
En passant means in passing. A rare move, many people don't know it. #sprecher:ambrose #stimmung:nachdenklich #brett:regelEnPassant
The black pawn moves two squares and lands right beside the white one. #sprecher:ambrose #stimmung:nachdenklich #brett:regelEnPassant.1
Now the white pawn may capture it as if it had moved only one square. But only right away, on the very next move. #sprecher:ambrose #stimmung:laechelt #brett:regelEnPassant.2
->->

=== regeln_ende ===
{
- regelnZurueck == "fragen":
    ~ regelnZurueck = ""
    The rest you learn at the board, like all of us. #sprecher:ambrose #stimmung:laechelt
    -> probe_angebot
- regelnZurueck == "wiedersehen":
    ~ regelnZurueck = ""
    -> erste_lektion
- else:
    Come back when you've forgotten something. I forget nothing, I only have time. #sprecher:ambrose #stimmung:laechelt
    -> END
}

// Die Matt-Probe für Regel-Neulinge nur als Angebot (Wunsch des Autors, 16.12.2026).
=== probe_angebot ===
Do you want to try it yourself? A mate in a single move. #sprecher:ambrose #stimmung:laechelt
* [“Yes, show me.”]
    On the board of light, the pieces arrange themselves into a new position. #sprecher:erzaehler
    -> probe_matt
* [“I'd rather just play.”]
    -> probe_schluss

// Die Runden der Probe beginnen, sobald der Dialog zu ist. `probeOffen` merkt, dass eine Runde
// läuft: Bricht {held} sie ab (keine Ergebniskarte, kein `danach`), bietet das Brett sie wieder
// an (Knoten ambrose, probe_fortsetzen), statt ohne Einschätzung zur ersten Partie zu springen.
=== probe_matt ===
~ probeOffen = true
It's White's move, and White can mate in a single move. Show me. #sprecher:ambrose #stimmung:laechelt
~ beginneAufgaben("mapleFalls.ambroseMatt")
-> END

=== probe_grundreihe ===
~ probeOffen = true
White again. This time you need two moves to mate. #sprecher:ambrose #stimmung:laechelt
~ beginneAufgaben("mapleFalls.ambroseGrundreihe")
-> END

=== probe_fortsetzen ===
The board of light still lies next to the old one. The pieces are waiting. #sprecher:erzaehler
Where were we? Right, you wanted to show me something. #sprecher:ambrose #stimmung:laechelt
* [Take a look]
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
    The rook to the last rank, and the king cannot get away. His own pawns block his path. #sprecher:ambrose #stimmung:stolz #stelle:held>6,5>sitzt:rechts #stelle:ambrose>9,5>sitzt:links
    That kind of mate is called a back-rank mate. One more puzzle, a harder one. #sprecher:ambrose #stimmung:laechelt
    * [“Show me.”]
        -> probe_grundreihe
- else:
    The rook goes all the way to the last rank, and the king is stuck behind his own pawns. That kind of mate is called a back-rank mate. #sprecher:ambrose #stimmung:laechelt #stelle:held>6,5>sitzt:rechts #stelle:ambrose>9,5>sitzt:links
    Now you know it. That is something already. #sprecher:ambrose #stimmung:laechelt
    -> probe_schluss
}

=== probe_grundreihe_danach ===
~ probeOffen = false
{mapleFallsAmbroseGrundreiheBestanden:
    ~ selbsteinschaetzung = selbsteinschaetzung + 2
    First the rook sacrifices itself so the king has to take it. Then the queen comes to the last rank. Clean. #sprecher:ambrose #stimmung:ueberrascht #stelle:held>6,5>sitzt:rechts #stelle:ambrose>9,5>sitzt:links
- else:
    The rook takes the rook, the king has to take back, and then the queen comes to the last rank. A back-rank mate again. #sprecher:ambrose #stimmung:laechelt #stelle:held>6,5>sitzt:rechts #stelle:ambrose>9,5>sitzt:links
    That one was hard. Many grown-ups don't see it. #sprecher:ambrose #stimmung:laechelt
}
{probeMitWertung and mapleFallsAmbroseMattBestanden and mapleFallsAmbroseGrundreiheBestanden: -> probe_schwer_angebot}
-> probe_schluss

// Wer mit Wertung spielt und beide Aufgaben löst, bekommt eine dritte, schwere und die Frage nach der
// Wertung (Startwertung starker Spieler, 25.12.2026). Einsteiger und Kinder merken davon nichts.
=== probe_schwer_angebot ===
Two out of two. Now I will ask further after all. I have one more, and it is truly hard. #sprecher:ambrose #stimmung:nachdenklich
* [“Show me.”]
    -> probe_schwer

=== probe_schwer ===
~ probeOffen = true
It's White's move, and White mates in three. Take your time. #sprecher:ambrose #stimmung:laechelt
~ beginneAufgaben("mapleFalls.ambroseSchwer")
-> END

// Lösung: 1. Dxf8+ Kxf8 2. Sd7+ Kg8 3. Te8#.
=== probe_schwer_danach ===
~ probeOffen = false
{mapleFallsAmbroseSchwerBestanden:
    The queen gives herself up on f8, and the king has to take her. The knight gives check on d7, and the rook mates on e8. The back rank again. #sprecher:ambrose #stimmung:ueberrascht #stelle:held>6,5>sitzt:rechts #stelle:ambrose>9,5>sitzt:links
    As a young man, I needed a whole evening for that one. #sprecher:ambrose #stimmung:laechelt
- else:
    The queen sacrifices herself on f8, and the king has to take her. The knight gives check on d7, and the rook mates on e8. The back rank again. #sprecher:ambrose #stimmung:laechelt #stelle:held>6,5>sitzt:rechts #stelle:ambrose>9,5>sitzt:links
    Don't let it bother you. Club players take a long time over that one, too. #sprecher:ambrose #stimmung:laechelt
}
So someone counts your points. Roughly how high is your rating? #sprecher:ambrose #stimmung:nachdenklich
* [“Under 1400.”]
    // Es gelten die Punkte, höchstens 1400 (Fund N82, 25.12.2026): Beide Aufgaben davor löst auch ein 900er.
    {selbsteinschaetzung >= 8:
        ~ probeWertung = 9
    }
    An honest number. I can work with that. #sprecher:ambrose #stimmung:laechelt
* [“1400 to 1700.”]
    ~ probeWertung = 10
    Then you have seen many boards already. #sprecher:ambrose #stimmung:laechelt
* [“1700 to 2000.”]
    ~ probeWertung = 11
    {mapleFallsAmbroseSchwerBestanden:
        ~ probeWertung = 12
    }
    Then I had better dress warmly. And I am cold already. #sprecher:ambrose #stimmung:laechelt
* [“Over 2000.”]
    ~ probeWertung = 11
    {mapleFallsAmbroseSchwerBestanden:
        ~ probeWertung = 13
    }
    Then set up the pieces well. I want to see what you do with them. #sprecher:ambrose #stimmung:laechelt
* [“I don't know.”]
    Good. Numbers never interested me either. The board will tell us. #sprecher:ambrose #stimmung:laechelt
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
    Then we start at the very beginning. The beginning is not a bad place, I started there too. #sprecher:ambrose #stimmung:laechelt
- selbsteinschaetzung <= 2:
    Good. Then we start at the beginning. The beginning is not a bad place. #sprecher:ambrose #stimmung:laechelt
- selbsteinschaetzung <= 5:
    You know a good deal already. Let us see how much of it holds at the board. #sprecher:ambrose #stimmung:nachdenklich
- else:
    You hold the king like a spoon, but you see mate where others only see wood. Then don't spare me. #sprecher:ambrose #stimmung:streng
}
-> erste_lektion

=== erste_lektion ===
// Gekürzt nach dem Spieltest „einstieg“ (R3, 15.11.2026): Das Nicken ist jetzt eine Wahl.
And now put my king back. Gently. #sprecher:ambrose #stimmung:still
And tell me: do people still play? Out there? #sprecher:ambrose #stimmung:still #pause
* [Nod]
- He closes his eyes. #sprecher:erzaehler
Good. Then not everything is lost. #sprecher:ambrose #stimmung:still
// Karten als Sammelbilder (Wunsch des Autors, 3.12.2026): Ambrose kann nichts anfassen; er
// erreicht {held} über ein Bild, das beide vor Augen haben. Die Karte lag bei seinen Sachen.
He nods toward the crates. On top lies a yellowed little card: a hand pointing at a knight. #sprecher:erzaehler
A trading card. We had those in my day too, at every merchant's by the harbor. #sprecher:ambrose #stimmung:laechelt
I can't touch anything anymore. But a picture we both look at is a door. #sprecher:ambrose #stimmung:nachdenklich #pause
* [Take the little card]
- If you get stuck, look at it. Then I'll show you the piece that wants to work: a pointer. #sprecher:ambrose #stimmung:laechelt #klang:karte
// Karte und Szene vergibt die Quest „Das Brett auf dem Dachboden“ (quests.json), sobald dieser
// Knoten erreicht ist; gibKarte/setzeSzene bleiben für Belohnungen ohne Quest. Der Fingerzeig
// kommt vor der Partie (Entscheidung 13.11.2026); der Roman erzählt ihn danach.
// Nach der Probe liegt das Brett aus Licht schon da (ambrose_fragt); im Neuen Spiel+ erst hier.
{selbsteinschaetzung >= 0:He makes a motion with two fingers. On the board of light, the pieces arrange themselves in the starting position.|He makes a motion with two fingers. On the other half of the table lies a second board, made of the same light as he is.} #sprecher:erzaehler
Nobody touches the old position. We'll play beside it, you against me. #sprecher:ambrose #stimmung:laechelt
I'd like to see how you think. #sprecher:ambrose #stimmung:laechelt
* [“Now?”]
    I've waited long enough. Longer than you can imagine. #sprecher:ambrose #stimmung:bitter
    -> partie_beginnt
* [“Okay. But don't be strict.”]
    I'm dead. Being strict is the least I can still do. #sprecher:ambrose #stimmung:lacht
    -> partie_beginnt

=== partie_beginnt ===
~ beginnePartie("mapleFalls.ersteLektion")
-> END

=== ambrose_wartet ===
Well? The pieces are set up, and I have time – too much of it. #sprecher:ambrose #stimmung:laechelt
* [“Let's play.”]
    -> partie_beginnt
// „Später“ am ersten Tag: eine der drei Stellen des Leitmotivs in Akt 1 (Archiv, Steg).
* [“Later.”]
    // Runde 11: Das Archiv erinnert sich daran (Leitmotiv „Später“, Dokument 19, Abschnitt 8).
    ~ ersterTagSpaeter = true
    Later. #sprecher:ambrose #stimmung:bitter #pause
    I know that word. I have waited a very long time for it to end. #sprecher:ambrose #stimmung:bitter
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
    The room is quiet. Outside, the waterfall rushes. #sprecher:erzaehler
    + [Think back to the night after the final]
        -> rueckschau
    + [Move on]
        -> END
- not ambroseErwachtGesehen: -> ambrose_erwacht
// Zwischen Tiefpunkt und Versöhnung schweigt er auch hier (22.12.2026, ambrose-stille.cjs).
- not ambroseDa():
    It is quiet on the desk. You ask for Ambrose under your breath. He doesn't answer. #sprecher:erzaehler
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
- "sieg": On the board of light, his king tilts and slowly lies down on its side. #sprecher:erzaehler #geist:ambrose #stelle:held>6,5>sitzt:rechts #stelle:ambrose>9,5>sitzt:links
Beaten. In my first game in an eternity. #sprecher:ambrose #stimmung:ueberrascht #pause
He laughs. It sounds as if he had forgotten that he could. #sprecher:erzaehler
You won, child. Enjoy that for a moment. #sprecher:ambrose #stimmung:stolz
Luck is the beginning of every talent. The rest is work. #sprecher:ambrose #stimmung:laechelt
- "remis": A draw. Neither you nor I. #sprecher:ambrose #stimmung:laechelt #stelle:held>6,5>sitzt:rechts #stelle:ambrose>9,5>sitzt:links
For a first evening, that's not bad at all. #sprecher:ambrose #stimmung:laechelt
- else: Lost. Good. #sprecher:ambrose #stimmung:laechelt #stelle:held>6,5>sitzt:rechts #stelle:ambrose>9,5>sitzt:links
Now you know what you want to learn. #sprecher:ambrose #stimmung:laechelt
}
// Nach Länge der Partie (Spieltest „einstieg“, R2): zuegeMapleFallsErsteLektion setzt die Hülle
// (Züge des Helden, regeln/dialogvariablen.ts); 0 heißt unbekannt und gilt als lange Partie.
// Eine kurze Partie hatte den Moment „Was hängt?“ (Zug 6) noch nicht, deshalb fragt Ambrose hier.
~ temp kurz = zuegeMapleFallsErsteLektion > 0 and zuegeMapleFallsErsteLektion < KURZE_PARTIE
{ kurz:
    That was quick. Even so, it's already getting dark outside, and crickets chirp through the window. #sprecher:erzaehler #geraeusch:grillen #uhr:abend
    {ausgangMapleFallsErsteLektion == "sieg":I haven't lost that fast in a long time. I forgot to ask: What's hanging?|That's how fast it can go. One question, and it would have gone differently: What's hanging?} #sprecher:ambrose #stimmung:nachdenklich
- else:
    It's getting dark outside, and crickets chirp through the window. You've played a long time. #sprecher:erzaehler #geraeusch:grillen #uhr:abend
    // Ohne #licht:abend (25.12.2026): Es überschrieb das Abendlicht der Uhr, und der Raum wurde heller.
    // Befund des Autors 29.11.2026: „zweimal gefragt“ stimmte nicht, gefragt hat Ambrose.
    You looked before you moved. Most of the people I played never did that in their whole lives. #sprecher:ambrose #stimmung:laechelt
}
The Pointer is yours to keep. I show you the piece; you find the move yourself. #sprecher:ambrose #stimmung:laechelt
* {not kurz} [“What's hanging? You asked me that.”]
    An old habit. I ask it before every move. #sprecher:ambrose #stimmung:nachdenklich
* {kurz} [“What does that mean: What's hanging?”]
    The most important question at the board. I ask it before every move. #sprecher:ambrose #stimmung:nachdenklich
* [“Can't you just show me every move?”]
    Then I'd be playing and not you. Better to remember one question: What's hanging? #sprecher:ambrose #stimmung:streng
- A piece is hanging if it can be captured and nobody takes back. Go through them. #sprecher:ambrose #stimmung:nachdenklich
Yours first. Then mine. #sprecher:ambrose #stimmung:nachdenklich
I learned it from a lost rook, in front of a full coffeehouse. You'll learn it cheaper. #sprecher:ambrose #stimmung:laechelt
* [“What's hanging. Got it.”]
    ~ ambroseVertrauen = ambroseVertrauen + 1
    Many say that. We shall see. #sprecher:ambrose #stimmung:laechelt
* [“That sounds boring.”]
    A lost rook is boring. Asking takes one breath. #sprecher:ambrose #stimmung:streng
// Roman, Kapitel 3 (neu): dieselbe Schrift auf Karte und Kisten; Mrs. Whitlock hat das Brett
// sechzig Jahre abgestaubt und Ambrose nie gehört. Gibt ihm von Anfang an Schuld und Dank.
- You turn the card over. On the back, in steep handwriting: “Pointer.” #sprecher:erzaehler
The same handwriting as on the crates. #sprecher:erzaehler #pause
* [“Who lived here? Before us?”]
* [“Who wrote that?”]
- Ambrose looks toward the window. Outside, the maple has turned black against the sky. #sprecher:erzaehler #pause:3
Someone who dusted this board for sixty years. And never made a move on it. #sprecher:ambrose #stimmung:still #pause
I could never thank her. She couldn't hear me. #sprecher:ambrose #stimmung:still
He says it lightly. But he doesn't look at you as he says it. #sprecher:erzaehler
Take the board with you, child. Wherever it is, I am. #sprecher:ambrose #stimmung:nachdenklich
I can't go any further. #sprecher:ambrose #stimmung:nachdenklich #pause
I have tried. #sprecher:ambrose #stimmung:still
From the living room downstairs Mom calls: “{held}? The pizza's warm! And bring whatever's keeping you up there so long.” #sprecher:erzaehler
-> END

=== ambrose_rat ===
{
// Akt 1 (25.12.2026): Vor dem ersten Abend kennt niemand das Schachteam; Mama ruft zur Pizza.
- not clubBeigetreten and not ersterAbendGesehen: Your mother called. Go on down, and don't forget the board. #sprecher:ambrose #stimmung:laechelt
- not clubBeigetreten: School, child. The chess team is waiting, and I'm not getting any younger. #sprecher:ambrose #stimmung:laechelt
- not (reiheSamBestanden and reiheJunoBestanden): First the positions your teammates set for you. Whoever shies away from a puzzle shies away from an opponent too. #sprecher:ambrose #stimmung:nachdenklich
- nadelMapleFalls == 0 and siegeMapleFallsSamPartie + remisMapleFallsSamPartie == 0: First the boy with his feet on the chair, then the coach. One must have some order. #sprecher:ambrose #stimmung:laechelt
- nadelMapleFalls == 0: The coach is waiting. #sprecher:ambrose #stimmung:laechelt
- not kenntHale: A pin on your collar. In my day there was wine for that; for you there's lemonade. #sprecher:ambrose #stimmung:lacht
- endeAkt1Gesehen and not ankunftRivertonGesehen: Riverton, child. The forest trail begins at the dock, and your friend already has her backpack on. #sprecher:ambrose #stimmung:laechelt
- endeAkt1Gesehen: The road goes on, but not today. Get some rest. #sprecher:ambrose #stimmung:laechelt
- ankunftCedarCreekGesehen: Cedar Creek. A clock you can hear through the ceiling, and a woman who reads footnotes. Your team is waiting there, child. #sprecher:ambrose #stimmung:nachdenklich
- else: Cedar Creek? I've never heard the name. #sprecher:ambrose #stimmung:lacht
Though I was, admittedly, indisposed for a while. #sprecher:ambrose #stimmung:lacht
}
+ [“Tell me about the old days.”]
    {~New Orleans had coffeehouses where people played until midnight. By candlelight.|I once played the captain of a steamboat. He wagered his ship; I declined.|Young Morphy was the best of us all. I never beat him, never.} #sprecher:ambrose #stimmung:laechelt
    -> END
// Regeln jederzeit (Wunsch des Autors, 16.12.2026): dasselbe Menü wie im ersten Gespräch.
+ [“Explain the rules to me again.”]
    He makes a motion with two fingers, and beside him lies a board of light. #sprecher:erzaehler
    ~ regelnZurueck = ""
    -> regeln_menue
+ [“See you tomorrow.”]
    Go on. #sprecher:ambrose #stimmung:laechelt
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
Night. The house is quiet, all but you. #sprecher:erzaehler #musik:aus #licht:nacht #geraeusch:kuehlschrank #stelle:held>13,8>liegt #uhr:nacht
The shadows fall in all the wrong places. #sprecher:erzaehler
The board from the attic sits on the desk in your room. #sprecher:erzaehler #klang:knarren
Downstairs the fridge hums. From far off comes the rush of the waterfall. #sprecher:erzaehler
* [“Are you awake?”]
    I don't sleep. It's one of the inconveniences. #sprecher:ambrose #stimmung:laechelt
* [“Can't you sleep either?”]
    I don't sleep at all. It's one of the inconveniences. #sprecher:ambrose #stimmung:laechelt
- He's standing at the window, barely visible, a paler patch against the glass. #sprecher:erzaehler
You throw back the covers and pad over to him barefoot. #sprecher:erzaehler #gehe:held>ambrose
What is that light over there? It burns without a flame. #sprecher:ambrose #stimmung:ueberrascht
* [“A streetlight.”]
- And the humming? #sprecher:ambrose #stimmung:ueberrascht
* [“The fridge.”]
- Ah. #sprecher:ambrose #stimmung:nachdenklich #pause
He has no idea what a fridge is. And he's too proud to ask. #sprecher:erzaehler
* [Laugh quietly]
    // Plausibilität Akt 1 (11.12.2026): Nachmittags fragte er noch, wie lange er gelegen habe.
    Laugh away. There's newspaper stuffed in your boxes, with a date on it. I did the arithmetic. #sprecher:ambrose #stimmung:lacht
    I've been dead for a hundred and sixty years. #sprecher:ambrose #stimmung:lacht
    I may have missed a thing or two. #sprecher:ambrose #stimmung:lacht
* [“A box that keeps the food cold.”]
    An icehouse in the kitchen. Good heavens – you're spoiled. #sprecher:ambrose #stimmung:lacht
- On the desk lies the old position. Nobody has touched it. #sprecher:erzaehler #klang:auto_nacht
* [“Who played this game?”]
* (warum) [“Why isn't anyone allowed to touch the pieces?”]
- For a long time there's no answer. The waterfall rushes. #sprecher:erzaehler #pause:3
{warum:It isn't finished. I'm playing it against someone who still owes me a move.|I did. And someone who still owes me a move.} #sprecher:ambrose #stimmung:still
* [“And whose move is it?”]
- His. #sprecher:ambrose #stimmung:still #pause:3
At some point you're lying in bed again. #sprecher:erzaehler #stelle:held>13,8>liegt
Just before your eyes close, you think: Mom was right. White is better. #sprecher:erzaehler
You just don't know how you know that. #sprecher:erzaehler #musik:ambrose #geraeusch:aus
// Erstspieler-Durchgang 20.11.2026: Der Morgen war nicht erzählt; draußen hieß es plötzlich „Guten
// Morgen“, und keine Quest nannte das nächste Ziel. Jetzt der Morgen und der Weg zur Schule.
// Anwesenheit (Befund des Autors, 25.11.2026): Mama sprach hier im Zimmer, stand aber nicht dort.
// Ihr Morgen spielt jetzt unten im Wohnzimmer, wo sie steht (maple-falls-wohnzimmer.morgen_mama,
// Eingang der Karte); hier hört {held} nur die Schlüssel.
In the morning, keys rattle downstairs. #sprecher:erzaehler #licht:tag #uhr:morgen
-> END

// ---------------------------------------------------------------- Abende auf dem Dachboden

// Roman, Kapitel 6 (neu): Die Lernwochen als Abende mit Ambrose, je etwa eine Minute, nach jeder
// bestandenen Aufgabenreihe. Stimmung: Lernen als Spiel, Tage, die ineinanderlaufen. Ambrose ist
// ein ungeduldiger Lehrer; er seufzt und geht am Fenster auf und ab. Klang: Lernthema als Schleife,
// Grillen durch das Fenster; beim Merksatz das Aha-Motiv (Klangplan).

=== abend_nach_sam ===
~ abendSamGesehen = true
Evening. Crickets chirp through the open window. #sprecher:erzaehler #licht:abend #musik:mapleFalls.lernen #uhr:abend
You go through Sam's positions one more time. #sprecher:erzaehler
Ambrose paces up and down by the window. With someone you can see right through, that's very distracting. #sprecher:erzaehler #gehe:ambrose>9,3
You count correctly. But you count like a bookkeeper. #sprecher:ambrose #stimmung:streng #gehe:ambrose>11,3
It's not just about how many. It's about who captures first and what they're putting on the line. #sprecher:ambrose #stimmung:nachdenklich
You don't start a trade with the queen. You send the pawn in first. #sprecher:ambrose #stimmung:nachdenklich
* [“Why?”]
    Because the pawn has nothing to lose. It's the same with people. #sprecher:ambrose #stimmung:laechelt
* [“A bookkeeper wins too.”]
    Certainly. But afterward he tells no one about it. #sprecher:ambrose #stimmung:lacht
    The pawn first. It has the least to lose. #sprecher:ambrose #stimmung:nachdenklich
- -> END

=== abend_nach_juno ===
~ abendJunoGesehen = true
Evening. Juno's puzzles lie in front of you, in pink ink. #sprecher:erzaehler #licht:abend #musik:mapleFalls.lernen #uhr:abend
Next to the good moves there's a star sticker. #sprecher:erzaehler
There aren't many stars. It doesn't bother her. #sprecher:erzaehler
She writes everything down. That's worth more than she thinks. #sprecher:ambrose #stimmung:laechelt
Whoever writes things down can leaf back. #sprecher:ambrose #stimmung:laechelt
* [“And you? Did you write your games down?”]
    Every one. On scraps of paper that smelled of coffee and candle wax. #sprecher:ambrose #stimmung:still
    I lost them all. #sprecher:ambrose #stimmung:still
    Except one. It's right here on the desk. #sprecher:ambrose #stimmung:still
* [“She can't read her own handwriting.”]
    Then you'll be her spectacles. That's a job too. #sprecher:ambrose #stimmung:lacht
- -> END

=== abend_nach_dame ===
~ abendDameGesehen = true
Evening. You think of Sam, his head on the table, and of his trapped queen. #sprecher:erzaehler #licht:abend #musik:mapleFalls.lernen #uhr:abend
You explained it to him, not I. How did you put it? #sprecher:ambrose #stimmung:laechelt
* [“The queen walks alone across an empty square.”]
    And everyone can point at her. While the others calmly set up their people. #sprecher:ambrose #stimmung:laechelt
* [“I told him how it went for me.”]
    A few days ago you didn't know it yourself. That's why he listened to you. #sprecher:ambrose #stimmung:laechelt
- He's silent for a moment. Then he sounds almost embarrassed. #sprecher:erzaehler
That was good. Better than I would have explained it. #sprecher:ambrose #stimmung:lacht
I'd have told him about Morphy, and he'd have fallen asleep. #sprecher:ambrose #stimmung:lacht
-> END

// ---------------------------------------------------------------- Fensterbank (T15)

// Roman, Kapitel 23 („Neu gegenüber“): Auf der Fensterbank im Zimmer des Helden stehen die Funde,
// der Springer aus Riverton zuerst. zeigeFensterbank öffnet die Ansicht aller Funde. Auslöser
// fensterbank im Zimmer (9,3)/(10,3); die vier Funde stehen dort im Bild, jeder nur, wenn gefunden
// (Szene maple-falls-zimmer-brett, Bedingungen wie hier; S3, 9.12.2026).
=== fensterbank ===
// Lektorat 19.11.2026: Am Einzugstag ist noch nichts gefunden.
{not (gefundenPavillonspringer or gefundenZahnrad or gefundenMuschelMitLoch or gefundenLeuchtturmlinse): The windowsill is still empty. There's room here for everything you'll find.|You look at everything you've found along the way. The room tells the story of the journey.} #sprecher:erzaehler
{gefundenPavillonspringer: In front stands the knight from the pavilion, its mane chipped. #sprecher:erzaehler}
{gefundenZahnrad: Next to it the little gear, dark with old oil. #sprecher:erzaehler}
{gefundenMuschelMitLoch: The shell with the hole. If you look through it, the whole street looks round. #sprecher:erzaehler}
{gefundenLeuchtturmlinse: On the far right, the lens from the lighthouse. It throws a small rainbow onto the wall. #sprecher:erzaehler}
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
On the shelf in Room Twelve, {ausgangCapitalArenaFinale == "sieg":your trophy|your medal} is waiting under a blue cloth. Every Friday there's practice, and every week somebody new turns up. #sprecher:erzaehler #musik:mapleFalls.klavier #szenenbild:endeClubraum #uhr:17+7
In autumn the maples on Birch Lane turn red again. At the edges first. #sprecher:erzaehler #musik:mapleFalls.herbst #szenenbild:epilogHerbst #uhr:15+1
You can still hear the waterfall. #sprecher:erzaehler
On her porch, Mrs. Calloway loses to an eight-year-old every afternoon. In Room Twelve, Carla teaches the new kids to count. #sprecher:erzaehler #szenenbild:epilogVeranda
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 66): Im Szenenbild sind vier Kinder zu sehen, nicht acht.
In a basement in Silicon Bay, a woman teaches eight children beside a space heater. #sprecher:erzaehler #szenenbild:epilogKellerLehrerin
One of them used to hold two titles and now comes every day. #sprecher:erzaehler
* [Go up to the attic]
-
// Anwesenheit (25.11.2026): Der Epilog begann auch am Brett im Zimmer und erzählte dort schon den
// Dachboden und Lily. Jetzt geht {held} hinauf; dort spielt der Eingang des Dachbodens den Rest
// (epilog_oben, orte.json), wo Lily an der Treppe steht.
~ epilogHinauf = true
~ reise("mapleFalls.dachboden", "treppe")
-> END

=== epilog_oben ===
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 64): {held} blieb an der Treppenluke stehen, während er das Brett aufstellt und später abräumt; jetzt geht er an den Tisch.
You carry the board upstairs and set it on the low table under the round window. No blanket over it. #sprecher:erzaehler #gehe:held>8,7
{not (mentorzugFreiGespielt or ambroseImHalbfinaleGerufen): -> epilog_zettel}
-> epilog_lily

=== epilog_zettel ===
One piece is standing differently than it was last night. Next to it lies a note in old, slanted handwriting. #sprecher:erzaehler #pause:2
“You didn't need me. That is the loveliest gift. – A.” #sprecher:erzaehler
“W.” #sprecher:erzaehler #pause:3
* [Pocket the note]
- -> epilog_lily

// Anwesenheit (25.11.2026): Lily sprach hier, stand aber nicht im Bild. Jetzt kommt sie die Treppe
// des Dachbodens herauf (mapleFalls.lilyDachboden, wartet unsichtbar an der Treppe bis zur ersten Zeile)
// und geht an den Stuhl am Tisch gegenüber von {held} (10,6). Der Schaukelstuhl steht in einer Nische
// zwischen Truhe und Karton, die keine Figur betreten kann (gehweg.karten.test.ts, 7.12.2026).
=== epilog_lily ===
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 63): Lily stand schon beim Hinauftragen auf dem Dachboden; jetzt wartet sie unsichtbar an der Treppe (orte.json auftritt.wartet) und kommt erst hier herauf.
One afternoon in October, someone is standing on the stairs. You hear the ninth step. #sprecher:erzaehler #klang:stufe #gehe:lilyDachboden>4,8
{ausgangCapitalArenaFinale == "sieg":Mom says you won.|Mom says you were at the championship.} My cousin says girls can't really play. Only the knight. #sprecher:lily #stimmung:laechelt
* [“Your cousin talks a lot.”]
- Will you teach me? For real? #sprecher:lily #stimmung:laechelt
You clear away the final position, piece by piece, carefully, and lay them in the violin case. Then you set up all thirty-two. #sprecher:erzaehler
The white king is heavy, weighted with lead underneath, and the cross on its crown is a little crooked. #sprecher:erzaehler
* [“Sit down. You have White.”]
- Lily walks around the table to the chair across from you. #sprecher:erzaehler #gehe:lilyDachboden>10,6
She sits right on the edge of it and looks at thirty-two things. Only the knights mean anything to her. #sprecher:erzaehler #stelle:lilyDachboden>9,6>sitzt:links
And now? #sprecher:lily #stimmung:nachdenklich
Light falls through the round window. The dust hangs in the air like something that has decided not to fall. #sprecher:erzaehler
* [“Don't look at everything. Ask a question.”]
- Which one? #sprecher:lily #stimmung:nachdenklich
* [Smile]
// Spieler-Durchlauf 19.11.2026: „#sprecher:held“ zeigte im Dialog den Schlüssel „figur.held.name“
// statt eines Namens ({held} hat weder Namenseintrag noch Porträt). Der Satz bleibt der letzte des
// Spiels, als gesprochene Zeile ohne Namensfeld.
- “What's hanging?” #sprecher:erzaehler #musik:schlussklang #szenenbild:epilogLily #pause:4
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
Down on the square the string lights come on, and somebody calls your name. Then everybody does. #sprecher:erzaehler #musik:ironwood.feier #szenenbild:endeFeier
Big Joe is at the grill, Slick is talking, and there's a board on every table. #sprecher:erzaehler
Way in the back, {rivale} is playing blitz against Graham Hale. Neither of them is writing anything down. #sprecher:erzaehler
On the night bus Juno falls asleep on your shoulder. You hold the old board on your lap until it gets light outside. #sprecher:erzaehler #musik:mama.ruhig #szenenbild:endeHeimfahrt
In the morning a bedsheet hangs on your house on Birch Lane: “Welcome home!” Half the street is standing in the yard. #sprecher:erzaehler #musik:mapleFalls.klavier #szenenbild:endeZuhause
On the shelf in Room Twelve, {ausgangCapitalArenaFinale == "sieg":your trophy|your medal} is waiting under a blue cloth. Every Friday there's practice, and every week somebody new turns up. #sprecher:erzaehler #musik:mapleFalls.klavier #szenenbild:endeClubraum
“What's hanging?” #sprecher:erzaehler #musik:schlussklang #szenenbild:epilogLily #pause:4
~ zeigeAbspann()
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
