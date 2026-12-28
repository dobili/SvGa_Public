// Ort: Hauptstraße von Maple Falls (Akt 1). Figuren: Juno, Lily.
//
// Szenen der Story-Bibel (docs/spiel/05_Story_Bibel.md, Abschnitt 4): 5 Erster Schultag, erster
// Teil (Juno an der Bushaltestelle, akt1.ersterSchultag), 8 Lilys Springer (Hilfe-Quest
// mapleFalls.lilysSpringer). Einstiege: „juno“ und „lily“; beide verzweigen nach dem Spielstand.
// Einstieg „schultuer“ (Übergang „schule“ in orte.json): Wer Juno noch nicht kennt, trifft sie dort
// von selbst, bevor er die Schule betritt; im Clubraum gilt sie als bekannt („Juno, wen bringst du
// mir da?“, maple-falls-clubraum.coach_erstes_treffen).
// springerLilyBestanden setzt die Hülle nach der Aufgabenrunde mapleFalls.springerLily
// (regeln/dialogvariablen.ts). Belohnungen stehen in quests.json.
//
// Neu nach dem Roman zu Akt 1 (docs/spiel/roman/akt1_teil2.md, Kapitel 5) und dem Ortsblatt
// (docs/spiel/20_Ortsblaetter.md, kleine Geschichten): Mrs. Calloway, die Nachbarin. Stufe A ist ein
// Pflichtgespräch auf dem Weg zur Haltestelle; es läuft vor dem ersten Gespräch mit Juno: Sie ruft
// den Helden an, sobald er nach der ersten Nacht vor die Haustür tritt (Einstieg „eingang“, Feld
// „eingang“ der Karte in orte.json; Befund des Autors 28.11.2026, siehe calloway_ruft). Die Stufen
// B bis D (Einstieg „calloway“) brauchen eine Figur auf der Birch Lane und je Stufe ein sichtbares
// Ding (zweiter Stuhl, Kartenspiel, Tischchen mit Brett); das folgt mit den Karten.
// Ebenso Carla Martínez, Junos ältere Schwester (Einstieg „carla“, Stufen A bis D), die drei Jahre im
// Team war und aufgehört hat; Stufe C steht vor dem Fenster des Clubraums, Stufe D im Clubraum.

EXTERNAL beginneAufgaben(runde)
EXTERNAL reise(karte, ausloeser)
EXTERNAL beginnePartie(begegnung)
EXTERNAL gibFund(fund)
EXTERNAL schreibeTagebuch(name)

// Erstszene erlebt: Beim nächsten Ansprechen genügt ein kurzer Satz (wiederholszene.cjs, 22.12.2026).
VAR callowayCGesehen = false
VAR carlaAGesehen = false
VAR fahrradErhalten = false
// Nach dem Abspann, Abenteuer 1 „Was hängt?“ (lily_nachspiel): epilogGesehen setzt
// maple-falls-dachboden.ink, die übrigen die Hülle (Runde, Duell) und diese Datei.
VAR epilogGesehen = false
VAR wasHaengtBegonnen = false
VAR wasHaengtFertig = false
VAR samstagLilyGesehen = false
VAR mapleFallsLilyLektionBestanden = false
// Nach dem Abspann, Abenteuer 4 „Die übrigen Säcke“: saeckeBriefe setzt ironwood-museum.ink,
// briefCallowayZugestellt diese Datei (calloway_brief).
VAR saeckeBriefe = false
VAR briefCallowayZugestellt = false
VAR ausgangMapleFallsCaleb = ""
VAR ankunftIronwoodGesehen = false
VAR verbotGesehen = false
VAR junoFahrradGesehen = false
VAR ausgangMapleFallsClubkampf = ""
VAR junoAnDerSchultuer = false
VAR schulVormittagGesehen = false
VAR nadelRiverton = 0
VAR einladungGesehen = false
VAR ausgangMapleFallsErsteLektion = ""
VAR junoGetroffen = false
// Probelauf Akt 1 (22.12.2026): Carla und Mrs. Calloway fragten nach der ersten Nadel bei jedem Ansprechen
// dasselbe; ab dem zweiten Mal eine kurze andere Zeile.
VAR carlaBGesehen = false
VAR callowayBGesehen = false
VAR clubBeigetreten = false
VAR lilyGetroffen = false
VAR lilyGeholfen = false
VAR springerLilyBestanden = false
VAR nadelMapleFalls = 0
VAR held = "Du"
VAR callowayGetroffen = false
VAR callowayLernt = false
VAR endeAkt1Gesehen = false
VAR nadelIronwood = 0
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
VAR nadelSiliconBay = 0
// Einleitung (Wunsch des Autors, 19.11.2026): läuft beim ersten Betreten von selbst (orte.json,
// Feld „eingang“ der Karte mapleFalls.aussen), solange das Brett noch nicht berührt ist.
VAR einleitungGesehen = false
VAR brettBeruehrt = false
// Die Figur hat den Helden angesprochen, nicht umgekehrt (App: regeln/ansprechen.ts, 25.11.2026).
VAR angesprochen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
VAR tageszeit = "tag"
// Uhr des Spiels (0 bis 23): Nachts ruht die Geschichte (regeln/nachtsheim.ts, 23.12.2026).
VAR stunde = 12
VAR angelnOffen = false
VAR angelnGesehen = false
VAR dinerLilyOffen = false
VAR lilyKreideGesehen = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

=== juno ===
// Alte Spielstände (vor der Schultür, 17.11.2026): Wer schon im Club ist, kennt Juno von dort; das
// erste Treffen läuft dann nicht mehr nach, auch nicht nach dem Finale.
{clubBeigetreten:
    ~ junoGetroffen = true
}
// Wer Juno anspricht, redet mit Juno (Befund des Autors 28.11.2026): Mrs. Calloway kommt vorher
// über den Eingang der Karte (calloway_ruft); wer sie trotzdem nicht getroffen hat, findet sie
// später auf ihrer Veranda (Einstieg „calloway“, Stufe A).
{
- not junoGetroffen and ausgangMapleFallsErsteLektion != "" and ausgangMapleFallsErsteLektion != "abgebrochen": -> juno_trifft
- not junoGetroffen: -> juno_frueh
- not clubBeigetreten: -> juno_zum_club
- angelnOffen and not angelnGesehen: -> angeln_einladung
- verbotGesehen and not ankunftIronwoodGesehen: -> juno_fahrrad
- else: -> juno_alltag
}

=== juno_frueh ===
Ein Mädchen mit einem Heft voller Sticker winkt dir zu, aber sie muss los, zum Bus. #sprecher:erzaehler
Morgen! Ich erklär dir morgen alles! #sprecher:juno #stimmung:froh
-> END

=== juno_trifft ===
// Szene 5 nach dem Roman, Kapitel 5, und der Dialogprüfung (VM27 bis VM29). Stimmung: fremd,
// dann überrumpelt. Juno redet schnell; das Brett steckt im Rucksack.
~ junoGetroffen = true
// Er wendet sich ihr zu (25.12.2026): Nach „Du drehst dich um“ stand der Held das ganze Gespräch mit dem
// Rücken zu Juno; neben ihr geht er mit #gehe:held>juno nicht mehr, er sieht sie nur an.
{angesprochen:Ein Mädchen in gelber Jacke, den Zopf über der Schulter, kommt von der Bushaltestelle auf dich zu, unter dem Arm ein Heft, das ein Gummiband zusammenhält. Ihr ganzes Gesicht geht auf.|An der Bushaltestelle steht ein Mädchen in gelber Jacke, den Zopf über der Schulter, mit einem Heft, das ein Gummiband zusammenhält. Ihr ganzes Gesicht geht auf.} #sprecher:erzaehler #gehe:held>juno
Du bist das Kind aus dem Whitlock-Haus! #sprecher:juno #stimmung:froh #schwenk:juno
Juno Martínez. Zwei Häuser weiter, das mit dem roten Dach. #sprecher:juno #stimmung:laechelt
Alle reden über euch. #sprecher:juno #stimmung:laechelt
Mrs. Whitlock hatte siebzehn Katzen, sagt man. Es waren drei. #sprecher:juno #stimmung:lacht
Sie sieht die Ecke des Bretts aus deinem Rucksack ragen. #sprecher:erzaehler
* [„Ich hab es auf dem Dachboden gefunden.“]
    Ein echtes altes Schachbrett? Das ist ja wie im Film! #sprecher:juno #stimmung:ueberrascht
* [„Das ist nur ein altes Brett.“]
    Nur? Das ist ein Zeichen! #sprecher:juno #stimmung:laechelt
- Wir brauchen ein viertes Brett, und ich brauche jemanden zum Reden. Spielst du Schach? #sprecher:juno #stimmung:laechelt
Sag ja. #sprecher:juno #stimmung:laechelt
* [„Ein bisschen.“]
    Ein bisschen reicht! Ich spiele auch nur ein bisschen – ich verliere meistens. #sprecher:juno #stimmung:froh
* [„Ich kann kaum Schach.“]
    Ich auch nicht. Ich verliere meistens. #sprecher:juno #stimmung:laechelt
    Es stört mich nicht. #sprecher:juno #stimmung:laechelt
- Sie klopft auf das Heft. #sprecher:erzaehler
Das ist das Clubtagebuch. Da kommt alles rein. #sprecher:juno #stimmung:laechelt
Du kommst auch rein. Wie schreibt man dich? #sprecher:juno #stimmung:laechelt
Nach der Schule, Raum 12 im Erdgeschoss. Keine Ausrede. #sprecher:juno #stimmung:laechelt
{ambroseDa():
    Eine junge Dame mit Tagebuch und Glitzer. Sie wird dich überallhin schleppen. #sprecher:ambrose #stimmung:laechelt
}
// An der Schultür (schultuer) geht es gleich hinein: erst der Schulvormittag, dann der Clubraum.
{junoAnDerSchultuer: -> schulvormittag}
-> END

// Die Schultür (Übergang „schule“, wenn: junoGetroffen oder clubBeigetreten). Warum: Das Treffen an
// der Haltestelle war überspringbar; ein Prüfspieler kam ohne es in den Club und bis ins Finale, die
// Szene lief dann danach (Bericht ambrose_danach_17-11, Nebenbefunde). Die Haltestelle liegt gleich
// neben der Schule; Juno ruft, die Szene läuft von selbst, danach geht die Tür auf. Die App fragt
// `wenn` nach dem Dialog mit den neuen Variablen (oberwelt/useDialogende.ts).
=== schultuer ===
{clubBeigetreten or schulVormittagGesehen: -> END}
{junoGetroffen: -> schulvormittag}
// Wunsch des Autors (28.11.2026): Juno kommt herüber, die Kamera zeigt zuerst, wer ruft.
Du hast die Hand schon an der Schultür, da ruft jemand von der Bushaltestelle nebenan. #sprecher:erzaehler #schwenk:juno
Du drehst dich um. #sprecher:erzaehler #schwenk:held #gehe:juno>held
~ junoAnDerSchultuer = true
~ angesprochen = true
-> juno_trifft

// Befund des Autors (23.12.2026, 0.4.22): Der Schulvormittag lief erst, als der Held schon im Clubraum
// stand und der Coach ihn angesprochen hatte. Jetzt läuft er beim ersten Durchgehen der Tür nach dem
// Gespräch mit Juno, noch vor dem Clubraum; die Uhr steht auf 14, bevor die Karte sich aufstellt. Der
// Merker folgt erst am Ende: Wer mitten im Bild neu lädt, sieht es beim nächsten Durchgehen noch einmal.
=== schulvormittag ===
In Mathe schiebt dir Juno einen Zettel zu: ein Schachbrett aus Kästchen, darunter „Raum 12! Nach der letzten Stunde!!“. #sprecher:erzaehler #szenenbild:brueckeSchulVormittag
In der großen Pause zeigt sie dir den Weg. Zweimal, falls du ihn vergisst. #sprecher:erzaehler
Nach der letzten Stunde läutet die Schulglocke. #sprecher:erzaehler #klang:schulglocke #uhr:14
~ schulVormittagGesehen = true
-> END

// ---------------------------------------------------------------- Zeitbrücke B3: Angeln mit Sam
// Auftrag Zeitbrücken (9.12.2026): Nach Mamas Nein (maple-falls-wohnzimmer.nicht_ironwood) vergehen
// Tage bis Samstag. Juno bringt Sams Einladung (zeitbruecken.json samAngeln nach etwa einer Minute,
// sonst beim Ansprechen); Angeln und die Aufstellung an der Tafel sind eine Bildfolge. Danach steht
// Juno am Samstag mit dem Rad da (juno_fahrrad, der Spieler bricht auf).
// Probedurchlauf 11.12.2026: Der Zielpfeil zeigt nach Ironwood, die Brücke löst deshalb oft unterwegs
// aus (Zedernpfad). Früher ging es danach nach Hause zurück und der Weg begann von vorn; jetzt
// nennt der Samstag keinen Ort und geht gleich in juno_fahrrad über (Zug nach Riverton).
// Befund des Autors (20.12.2026 abends): Die Brücke lief auf der Landstraße, Juno sprach außer Bild.
// Seitdem zählt sie nur auf mapleFalls.aussen (zeitbruecken.json „karte“), wo Juno in dieser Zeit
// steht; sie kommt zum Helden (#gehe:juno>held). Prüfung: zeitereignis.py und zeitereignis-lauf.cjs.
=== angeln_einladung ===
// Vor das Haus (25.12.2026): Junos grünes Rad lehnt dort am Zaun; das Gespräch begann aber, wo {held}
// gerade war, und „neben einem grünen Fahrrad“ stimmte nicht. Das Szenenbild deckt den Wechsel.
Juno hält dir ihr Telefon hin. Eine Nachricht von Sam. #sprecher:erzaehler #gehe:juno>held
„Kommt ihr mit an den Fluss? Mein Opa hat zwei Angeln übrig. Ich brauch jemanden, der still sein kann.“ #sprecher:erzaehler
Still sein kann ich. Wenn ich will. #sprecher:juno #stimmung:lacht
* [„Wir kommen.“]
- ~ angelnGesehen = true
Im Morgennebel sitzt ihr mit Sam am Steg, eine Thermoskanne zwischen euch. Vier Stunden fängt keiner etwas. Sam sagt, genau so ist es richtig. #sprecher:erzaehler #szenenbild:brueckeAngelnSteg #uhr:morgen+1 #licht:morgen
Am Donnerstag schreibt Coach Delgado die Aufstellung für Ironwood an die Tafel. Hinter Brett drei steht dein Name, mit Fragezeichen. #sprecher:erzaehler #szenenbild:brueckeClubraumTafel #uhr:15+2 #licht:tag #stelle:juno>6,24
Am Samstag früh klingelt eine Fahrradklingel. Juno hat den Rucksack schon auf dem Rücken. #sprecher:erzaehler #szenenbild:aus #klang:fahrradklingel #uhr:9+2 #stelle:held>5,24
-> juno_fahrrad


// Aufbruch nach Ironwood (vorher im Wohnzimmer, Anwesenheit 25.11.2026): Juno wartet mit dem Rad
// vor der Haustür. Spieltest 2 (17.11.2026): Die Reise bringt {held} an den Anfang des Kanalwegs.
=== juno_fahrrad ===
// Züge fahren nur, wo Gleise liegen (Befund des Autors, 22.12.2026, zugstrecke.py): Die Strecke endet in
// Cedar Creek am Prellbock, das letzte Stück nach Maple Falls fährt der Bus.
// Szenenbild (30.11.2026): Junos grünes Rad im Zug nach Riverton; die Karte beginnt dort am Kanalweg.
{junoFahrradGesehen:
    Das Rad steht bereit. Der Zug wartet nicht. #sprecher:juno #stimmung:laechelt
- else:
    ~ junoFahrradGesehen = true
    // Lektorat 1.12.2026: ohne Albescus Geschenk (Nebenquest) ein geliehenes Rad, sonst {held}s eigenes.
    // Spieltest 9.12.2026: Juno fährt im Spiel ihr eigenes grünes Rad (Radbilder), {held} ein rotes;
    // „auf dem Gepäckträger“ klang nach Mitfahren und passte nicht zum Bild.
    Juno steht neben einem grünen Fahrrad, das sie sich beim Nachbarn geliehen hat, eine Hand an der Klingel{fahrradErhalten:. Dein rotes Rad steht noch hinter dem Haus}. #sprecher:erzaehler #klang:fahrradklingel
    Ich frag gar nicht. Ich komm einfach mit. #sprecher:juno #stimmung:froh
    {fahrradErhalten:Erst mit den Rädern nach Cedar Creek, da fängt die Bahn an.|Der Bus nimmt uns mit nach Cedar Creek, da fängt die Bahn an.} Bis Riverton mit dem Zug, Räder dürfen mit. Ab da immer am Kanal entlang, bis Ironwood. #sprecher:juno #stimmung:froh
}
* [Mit Juno nach Riverton fahren]
    // Das Szenenbild zeigt Junos grünes Rad an der Tür; mit dem eigenen Rad von {held} nennt der Text beide.
    {fahrradErhalten:
        In Cedar Creek steht der Zug schon am Prellbock. Drinnen lehnt Junos grünes Rad an der Tür, dein rotes steht im nächsten Wagen. Juno zählt die Stationen bis Riverton. #sprecher:erzaehler #szenenbild:zugFahrrad
    - else:
        In Cedar Creek steht der Zug schon am Prellbock. Drinnen lehnt Junos grünes Rad an der Tür. Juno zählt die Stationen bis Riverton. #sprecher:erzaehler #szenenbild:zugFahrrad
    }
    ~ reise("riverton.aussen", "bahnhof")
    -> END
* [Noch nicht]
    Ich warte. Das Rad auch. #sprecher:juno #stimmung:laechelt
    -> END

=== juno_zum_club ===
Raum 12, Erdgeschoss! Coach Delgado beißt nicht – meistens. #sprecher:juno #stimmung:lacht
-> END

// Lektorat Akt 2 (17.11.2026): Juno reist mit; zu Hause redet sie über den Stand der Reise.
=== function junoStand() ===
{
- abschiedGesehen:
    ~ return "Ich hab die Meisterschaft dreimal aufgeschrieben. Einmal mit Glitzer, einmal ohne, einmal nur die Züge."
- nadelSiliconBay > 0:
    ~ return "Jede Stadt hat im Tagebuch eigene Seiten. Frag nicht, wie viele Glitzerstifte das gekostet hat."
- einladungGesehen:
    ~ return "Silicon Bay! Ich hab im Tagebuch schon eine Seite freigemacht. Mit Glitzerrand."
- nadelIronwood > 0:
    ~ return "Vier Nadeln im Tagebuch. Und ein Foto von deiner Mama. Mit Glitzer, diesmal ja."
// Lektorat 20.11.2026: Junos „Ich warte. Das Rad auch.“ (juno_fahrrad) greift sie hier auf.
- verbotGesehen and not ankunftIronwoodGesehen:
    ~ return "Das Rad steht noch vor deiner Tür. Nach Cedar Creek, Zug bis Riverton, dann am Kanal entlang."
- nadelRiverton > 0:
    ~ return "Riverton hat im Tagebuch sieben Seiten. Eine davon ist nur Regen."
- endeAkt1Gesehen:
    ~ return "Cedar Creek hat im Tagebuch vier Seiten bekommen. Für Riverton ist die nächste frei. Die Nadel fehlt noch."
- else:
    ~ return "Samstag Cedar Creek! Ich packe Kekse ein. Für die Nerven."
}

=== juno_alltag ===
{nadelMapleFalls > 0:
    {~Die Clubnadel steht schon im Tagebuch. Mit Glitzer, wie versprochen.|{junoStand()}}  #sprecher:juno #stimmung:froh
- else:
    {~Ich hab meinen Turm verloren, schon wieder. Er war so jung.|Das Clubtagebuch hat jetzt eine Seite für dich. Noch leer, noch!|Sam gibt an, aber er meint es nicht so. Meistens.} #sprecher:juno #stimmung:lacht
}
-> END

=== lily ===
{not amplatz: -> lily_unterwegs}
{epilogGesehen and lilyGeholfen: -> lily_nachspiel}
{
- not lilyGetroffen: -> lily_fragt
- dinerLilyOffen and not lilyKreideGesehen: -> lily_kreide_neu
- springerLilyBestanden and not lilyGeholfen: -> lily_danke
- lilyGeholfen: -> lily_alltag
- else: -> lily_wartet
}

// Stundenbrücke H12 (9.12.2026): Mama hat {held} bis sieben zu Lily geschickt
// (maple-falls-wohnzimmer.diner_einladung); danach geht es ins Diner (diner_los).
=== lily_kreide_neu ===
~ lilyKreideGesehen = true
Lily hat ein neues Kreidebrett auf den Gehweg gemalt, größer als das alte, mit acht Feldern in jeder Reihe. #sprecher:erzaehler
Deine Mama hat gesagt, du hast Zeit bis sieben. Das reicht für drei Partien. #sprecher:lily #stimmung:froh
* [„Dann los.“]
- Ihr spielt mit dem Plastikpferd und Kieseln statt Bauern. Lily verliert die erste, gewinnt die zweite und will die dritte nicht, weil es gerade so schön unentschieden steht. #sprecher:erzaehler
Als die Laternen angehen, wischt sie sich die Kreide von den Händen. #sprecher:erzaehler #uhr:abend
Geh heim. Deine Mama hat bestimmt schon die Jacke an. #sprecher:lily #stimmung:laechelt
-> END


=== lily_fragt ===
// Szene 8 nach dem Roman, Kapitel 6, und der Dialogprüfung (VM43 bis VM47).
~ lilyGetroffen = true
Ein kleines Mädchen sitzt auf dem Bordstein. Auf dem Gehweg ein Schachbrett aus Kreide, schief, neun Felder in einer Reihe – darauf ein Plastikpferd. #sprecher:erzaehler
Kannst du Schach? Mein Cousin sagt, Mädchen können das Pferd nicht. #sprecher:lily #stimmung:nachdenklich
Der Pferd hüpft doch einfach irgendwohin, oder? #sprecher:lily #stimmung:nachdenklich
* [„Ich zeig es dir.“]
    -> lily_lektion
* [„Gleich, ich hab noch was vor.“]
    Okay. Aber nicht vergessen! #sprecher:lily #stimmung:laechelt
    -> END

=== lily_wartet ===
Zeigst du mir jetzt das Pferd? Den Springer, meine ich. #sprecher:lily #stimmung:laechelt
* [„Los geht's.“]
    -> lily_lektion
* [„Noch nicht.“]
    Ich warte hier. Ich warte gut. #sprecher:lily #stimmung:laechelt
    -> END

=== lily_lektion ===
// Nach dem Abschied (abschiedGesehen) fordert Ambrose nicht mehr auf: {held} setzt sich gleich zu Lily.
{not ambroseDa(): -> erklaeren}
Erklär es ihr. #sprecher:ambrose #stimmung:laechelt
* [„Du kannst das besser.“]
    Sie hört mich nicht. Und selbst wenn. #sprecher:ambrose #stimmung:nachdenklich
    Lehre es ihr. Dann weißt du, ob du es kannst. #sprecher:ambrose #stimmung:laechelt
* [Neben sie auf den Bordstein setzen]
    Gut so. Dann weißt du gleich, ob du es kannst. #sprecher:ambrose #stimmung:laechelt
-
-> erklaeren

= erklaeren
Du setzt den Springer auf ihr Brett und fährst mit dem Finger: zwei Felder geradeaus, eins zur Seite. Wie ein L. #sprecher:erzaehler
Dann lässt du ihn über einen Bauern hüpfen. Das darf nur er. #sprecher:erzaehler
* [„Und er springt immer auf die andere Farbe.“]
- Lily sieht dich an, als hättest du ihr ein Geheimnis verraten. #sprecher:erzaehler
Du malst mit ihrer Kreide zwei Kreuze auf den Gehweg und setzt den Springer so, dass er beide erreicht. #sprecher:erzaehler
* [„Jetzt greift er zwei auf einmal an. Das heißt Gabel.“]
- Zwei auf einmal? Dann kann ja nur einer weglaufen! #sprecher:lily #stimmung:froh
Noch mal! Zeig mir, wo er zwei erwischt! #sprecher:lily #stimmung:froh
~ beginneAufgaben("mapleFalls.springerLily")
-> END

=== lily_danke ===
~ lilyGeholfen = true
Ein L! Immer auf die andere Farbe! #sprecher:lily #stimmung:froh #klang:aha
Und zwei auf einmal, das ist die Gabel! #sprecher:lily #stimmung:froh #brett:springergabel
Sie lässt das Plastikpferd über den ganzen Gehweg hüpfen, bis zur Ecke. #sprecher:erzaehler
{ambroseDa():
    Ambrose sagt nichts. Aber er sieht ihr nach. #sprecher:erzaehler #pause:2
}
-> END

=== lily_alltag ===
{~Ich hab meinem Cousin eine Gabel mit dem Springer gezeigt! Er war sauer.|Der Springer ist mein Lieblingstier. Das ist er wirklich.} #sprecher:lily #stimmung:froh
-> END

// ---------------------------------------------------------------- Mrs. Calloway

// Stufe A (Ankunft), Pflicht vor Juno: Sie spricht von Margaret Whitlock in der Gegenwart.
// Stimmung: fremd, dann überrumpelt. Klang: Die Musik nimmt sich zurück, Vögel und Wasserfall.
// Befund des Autors (28.11.2026): Bisher lief Stufe A, wenn man Juno ansprach; es redete dann
// Mrs. Calloway statt Juno. Jetzt ruft sie den Helden von ihrer Veranda gegenüber an, sobald er nach
// der ersten Nacht vor die Haustür tritt (Eingang der Karte, orte.json). Sie bleibt sitzen, der
// Held bleibt stehen; die Kamera fährt zu ihr (#schwenk) und am Ende zurück. Danach weist sie auf
// die Haltestelle, wo Juno wartet (nächstes Ziel).
=== calloway_ruft ===
~ angesprochen = true
-> calloway_a ->
~ angesprochen = false
Drüben an der Bushaltestelle winkt dir jemand zu. #sprecher:erzaehler #schwenk:mfBushaltestelle
-> END

=== calloway ===
{saeckeBriefe and not briefCallowayZugestellt: -> calloway_brief}
{not amplatz: -> calloway_unterwegs}
{
- callowayLernt: -> calloway_lernt
- nadelIronwood > 0: -> calloway_d
- endeAkt1Gesehen: -> calloway_c
- nadelMapleFalls > 0: -> calloway_b
- callowayGetroffen: -> calloway_a_wieder
- else: -> calloway_a -> END
}

// Abenteuer 4 (docs/spiel/34_Nach_dem_Abspann.md): Der Brief aus Mr. Teagues Postsack ist an
// Hattie Calloway adressiert, die Urgroßtante. Er kommt an jedem Platz an, auf der Veranda sieht sie
// dabei auf ihre zwei Stühle (amplatz, Ortstreue).
=== calloway_brief ===
~ briefCallowayZugestellt = true
Du gibst Mrs. Calloway den Brief aus dem Postsack. Das Papier ist gelb, die Schrift schräg und sehr ordentlich. #sprecher:erzaehler
„An Miss Hattie Calloway, Maple Falls.“ Von achtzehnhundertsechsundsechzig? #sprecher:calloway #stimmung:ueberrascht
Hattie war die Schwester von meinem Urgroßvater. Auf dem einzigen Foto von ihr guckt sie, als hätte sie es eilig. #sprecher:calloway #stimmung:laechelt
Sie liest leise. Die Lippen bewegen sich mit. #sprecher:erzaehler #pause
„Jeden Abend spielen Mutter und ich Schach vor dem Haus. Zwei Stühle, ein Brett. Ich verliere, aber nicht mehr so schnell.“ #sprecher:calloway #stimmung:nachdenklich
{amplatz:Mrs. Calloway sieht auf ihre beiden Stühle.|Mrs. Calloway faltet den Brief langsam zusammen.} #sprecher:erzaehler
Zwei Stühle, ein Brett. Das hat hier also schon mal jemand gemacht. #sprecher:calloway #stimmung:laechelt
Sag Mr. Teague danke. Und sag ihm, ich verliere auch. Aber nicht mehr so schnell. #sprecher:calloway #stimmung:froh
-> END

=== calloway_a ===
~ callowayGetroffen = true
{angesprochen:Kaum stehst du vor der Tür, ruft jemand von gegenüber. Auf der Veranda sitzt eine alte Frau. Sie hat zwei Stühle.|Gegenüber sitzt eine alte Frau auf ihrer Veranda. Sie hat zwei Stühle.} #sprecher:erzaehler #musik:aus #schwenk:calloway
Auf dem zweiten sitzt niemand. #sprecher:erzaehler
{angesprochen:Kind! Ja, du. Du bist {held}. Ich bin Eunice Calloway.|Du bist {held}. Ich bin Eunice Calloway.} #sprecher:calloway #stimmung:laechelt
// Zuruf aus der Ferne (23.12.2026): Der Held antwortete ihr von der eigenen Haustür, 12 Felder weit; er geht hinüber,
// rechts an ihr vorbei, damit er nicht über sie hinwegläuft (Verifizierer, Teil 116).
Ich wohne hier seit vierundsechzig. #sprecher:calloway #stimmung:laechelt #gehe:held>5,28 #schwenk:calloway
Ich habe gesehen, wie ihr die Kisten getragen habt. Alle auf einmal. #sprecher:calloway #stimmung:nachdenklich #gehe:held>4,31>nebenbei
Das ist schlecht für den Rücken. #sprecher:calloway #stimmung:nachdenklich
* [{tageszeit == "morgen": „Guten Morgen, Mrs. Calloway.“|„Guten Tag, Mrs. Calloway.“}]
* [„Es waren nur ein paar Kisten.“]
    Einundzwanzig. Ich habe gezählt. #sprecher:calloway #stimmung:laechelt
- Margaret trägt nie mehr als eine. Sie sagt, man hat Zeit. #sprecher:calloway #stimmung:laechelt
Jeden Sonntag spielt sie Schach. Gegen Leute, die sie nie gesehen hat. #sprecher:calloway #stimmung:laechelt
Per Post. Ein Zug, eine Briefmarke. #sprecher:calloway #stimmung:laechelt
Sie sagt „spielt“. Nicht „spielte“. #sprecher:erzaehler #pause
Die Kisten auf dem Dachboden hat nie jemand aufgemacht. Nicht mal sie. #sprecher:calloway #stimmung:nachdenklich
Dann blinzelt sie, als käme sie von weit her zurück, und lächelt. #sprecher:erzaehler
Du kommst zu spät zur Schule, Kind. #sprecher:calloway #stimmung:froh
// Roman: Ambrose schweigt, bis sie außer Hörweite sind.
{ambroseDa():
    Ambrose schweigt, bis ihr außer Hörweite seid. #sprecher:erzaehler #pause:3 #schwenk:held
    Per Post. Sechzig Jahre lang. #sprecher:ambrose #stimmung:still
    An meinem Tisch. #sprecher:ambrose #stimmung:still #musik:karte
}
->->

=== calloway_a_wieder ===
{~Margaret sagt, man hat Zeit, und sie hat recht. Man hat immer mehr, als man denkt.|Zwei Kisten auf einmal, höchstens. Merk dir das.|Sonntags kommt die Post spät hier. Margaret wartet trotzdem am Fenster.} #sprecher:calloway #stimmung:laechelt
-> END

// Stufe B (nach der Clubnadel): Auf dem leeren Stuhl liegt ein Kartenspiel.
=== calloway_b ===
{callowayBGesehen:
    Mrs. Calloway hebt eine Karte ab, sieht sie an und steckt sie wieder in die Mitte. #sprecher:erzaehler
    Trag die Nadel ruhig, Kind. In der Schublade sieht sie keiner. #sprecher:calloway #stimmung:laechelt
    -> END
}
~ callowayBGesehen = true
Auf dem zweiten Stuhl liegt jetzt ein Kartenspiel. Mrs. Calloway mischt es, ohne hinzusehen. #sprecher:erzaehler
Man hat mir erzählt, du hast der Lehrerin eine Nadel abgenommen. #sprecher:calloway #stimmung:laechelt
* [„Es war knapp.“]
    Knapp ist gut. Knapp heißt, beide haben sich Mühe gegeben. #sprecher:calloway #stimmung:laechelt
* [„Ich habe gezählt.“]
    Das würde Margaret gefallen. Sie zählt sogar die Briefmarken. #sprecher:calloway #stimmung:laechelt
- Margaret würde dich mögen. Sie mag Leute, die verlieren können. #sprecher:calloway #stimmung:froh
Leute, die verlieren können. Dann hätte sie mich nicht gemocht. #sprecher:ambrose #stimmung:lacht
-> END

// Stufe C (nach Akt 1): Owen Fisk sitzt auf dem zweiten Stuhl und lernt Karten. Sie spricht von
// Margaret zum ersten Mal in der Vergangenheit.
=== calloway_c ===
{callowayCGesehen:
    Owen legt drei Karten ab und grinst. Mrs. Calloway sieht auf ihre eigenen und seufzt. #sprecher:erzaehler
    Er lernt zu schnell. Das sage ich ihm natürlich nicht. #sprecher:calloway #stimmung:froh
    -> END
}
~ callowayCGesehen = true
Auf dem zweiten Stuhl sitzt ein Junge mit Fahrradhelm und hält fünf Karten wie einen Fächer. Owen Fisk von gegenüber. #sprecher:erzaehler
Ich bringe ihm Rommé bei. Er bringt mir bei, wie man ein Telefon lauter stellt. #sprecher:calloway #stimmung:froh
Margaret hat nie Karten gespielt. Sie fand, Karten sind Glück, und Glück war ihr zu laut. #sprecher:calloway #stimmung:nachdenklich
Sie sagt „hat“. Nicht mehr „spielt“. #sprecher:erzaehler #pause
* [„Sie fehlt Ihnen.“]
    Jeden Sonntag. Aber jetzt ist wenigstens der Stuhl nicht mehr leer. #sprecher:calloway #stimmung:laechelt
* [„Owen, du hältst die Karten falsch herum.“]
    Owen dreht die Karten um. Mrs. Calloway lacht so laut, dass eine Taube auffliegt. #sprecher:erzaehler
- -> END

// Stufe D (nach Akt 2): ein kleiner Tisch zwischen den Stühlen, darauf ein Schachbrett. Sie lernt
// es von Owen. Endet warm.
=== calloway_lernt ===
// Danach wechselnde Sätze statt derselben Szene (Prüfrunde 24.12.2026).
{~Owen sagt, die Dame bleibt am Anfang zu Hause. Ich finde, sie hat lange genug drinnen gesessen.|Gestern hab ich einen Turm geopfert. Aus Versehen, aber der Junge hat gestaunt.|Ich verliere jeden Nachmittag. So gut hab ich mich lange nicht unterhalten.} #sprecher:calloway #stimmung:laechelt
-> END

=== calloway_d ===
~ callowayLernt = true
Zwischen den beiden Stühlen steht ein kleiner Tisch, darauf ein Schachbrett. Owen, der Junge von gegenüber, erklärt. #sprecher:erzaehler
Mrs. Calloway runzelt die Stirn. #sprecher:erzaehler #schwenk:calloway
Der Springer, sagt der Junge, springt immer auf die andere Farbe. Stimmt das? #sprecher:calloway #stimmung:nachdenklich #brett:springerfarbe
* [„Das stimmt. Immer.“]
    {lilyGeholfen:
        Dann hat er es von Lily. Und Lily hat es von dir. #sprecher:calloway #stimmung:froh
        So geht das hier. #sprecher:calloway #stimmung:froh
    - else:
        Dann hat er es von Lily von nebenan. Die weiß alles über Pferde. #sprecher:calloway #stimmung:froh
    }
* [„Wer hat ihm das beigebracht?“]
    {lilyGeholfen:Lily von nebenan. Und die sagt, sie hat es von dir.|Lily von nebenan. Die weiß alles über Pferde.} #sprecher:calloway #stimmung:froh
- Seit vierundsechzig wohne ich neben einem Schachbrett. Jetzt fange ich an. #sprecher:calloway #stimmung:laechelt
Margaret hätte gelacht. Sie hat oft gelacht. #sprecher:calloway #stimmung:laechelt
Das weiß kaum einer. #sprecher:calloway #stimmung:laechelt
{ambroseDa():
    Das wusste ich nicht. #sprecher:ambrose #stimmung:still
}
-> END

// ---------------------------------------------------------------- Carla Martínez

// Kleine Geschichte nach dem Ortsblatt: Carla tut, als hätte Schach sie nie interessiert, und kommt
// über die Akte zurück. Keine Aufgabe, keine Belohnung; jede Stufe ändert etwas Sichtbares.
=== carla ===
{not amplatz: -> carla_unterwegs}
{
- nadelIronwood > 0: -> carla_d
- endeAkt1Gesehen: -> carla_c
- nadelMapleFalls > 0: -> carla_b
- else: -> carla_a
}

// Stufe A (Ankunft): Sie repariert ein Fahrrad am Zaun und winkt ab, wenn es um Schach geht.
=== carla_a ===
{carlaAGesehen:
    Die Kette ist wieder abgesprungen. Carla sagt ein Wort, das Juno nicht hören soll. #sprecher:erzaehler
    Hast du nichts gehört? Gut. #sprecher:carla #stimmung:laechelt
    -> END
}
~ carlaAGesehen = true
Vor dem Haus mit dem roten Dach kniet ein Mädchen, {junoGetroffen:älter als Juno|ein paar Jahre älter als du}, und schraubt an einem Fahrrad. #sprecher:erzaehler #schwenk:carla
{junoGetroffen:
    Du bist Junos neues viertes Brett? Viel Glück. #sprecher:carla #stimmung:laechelt
    Sie redet, bis du umfällst. #sprecher:carla #stimmung:laechelt
- else:
    Du bist aus dem Whitlock-Haus, oder? Meine Schwester Juno sucht ein viertes Brett fürs Schachteam – sie findet dich. #sprecher:carla #stimmung:laechelt
}
* [„Spielst du auch Schach?“]
    Hab ich mal. Jetzt hab ich fast ein Auto. #sprecher:carla #stimmung:laechelt
* {junoGetroffen} [„Juno sagt, du warst gut.“]
    Juno sagt viel. #sprecher:carla #stimmung:nachdenklich
- Sie winkt ab und dreht weiter an der Kette. #sprecher:erzaehler
-> END

// Stufe B (nach der Clubnadel): Das Fahrrad ist fertig. Sie kennt die Eröffnung.
=== carla_b ===
{carlaBGesehen:
    Carla klingelt zweimal, nur zur Probe. #sprecher:erzaehler
    Sag Delgado nichts von dem Läufer. Den hast du dir selbst gedacht. #sprecher:carla #stimmung:laechelt
    -> END
}
~ carlaBGesehen = true
Das Fahrrad steht fertig am Zaun. Carla schiebt es gerade auf die Straße. #sprecher:erzaehler
Und? Wie war der Clubkampf? #sprecher:carla #stimmung:laechelt
* {ausgangMapleFallsClubkampf != "remis"} [„Gewonnen. Gegen den Coach.“]
    Echt? Gegen Delgado? #sprecher:carla #stimmung:ueberrascht
* [„Knapp.“]
    Gegen Delgado ist es immer knapp. #sprecher:carla #stimmung:laechelt
- Italienisch, oder? Läufer nach c4, und dann wartet sie nur auf ihren Angriff. #sprecher:carla #stimmung:nachdenklich
Sie merkt, was sie gesagt hat, und steigt auf das Rad. #sprecher:erzaehler
Sie kennt die Eröffnung. Und die Trainerin. #sprecher:ambrose #stimmung:nachdenklich
Man vergisst nicht, was man geliebt hat. #sprecher:ambrose #stimmung:nachdenklich
-> END

// Stufe C (nach Akt 1): Sie steht von außen am Fenster des Clubraums und schaut zu. Sie geht,
// wenn man sie anspricht.
=== carla_c ===
Vor dem Fenster des Clubraums steht Carla und sieht hinein. Drinnen spielen zwei Kinder aus der Sechsten. #sprecher:erzaehler #schwenk:carlaSchule
* [„Willst du nicht reinkommen?“]
    Nur geguckt. Ich muss los. #sprecher:carla #stimmung:nachdenklich
* [Neben sie stellen und mitschauen]
    Ihr schaut zusammen zu. Dann sagt sie: „Der Kleine stellt seinen Läufer ein.“ Und geht. #sprecher:erzaehler
- Am Fenster bleibt ein Abdruck ihrer Hand. #sprecher:erzaehler
-> END

// Stufe D (nach Akt 2): Sie sitzt im Clubraum am Brett mit der fehlenden Dame und bringt Jüngeren
// das Zählen bei. Gehört dann in den Clubraum.
=== carla_d ===
// Nachspiel S5 (8.12.2026, Bündel B): Um 22 Uhr baute sie noch für Kinder auf, „die gleich kommen“.
{tageszeit == "nacht": -> carla_d_spaet}
Carla sitzt vor dem Brett mit dem Radiergummi und tippt auf einen Bauern. #sprecher:erzaehler
Wer greift an? Wer verteidigt? #sprecher:carla #stimmung:laechelt
Erst zählen, dann schlagen. #sprecher:carla #stimmung:laechelt
Sie sieht dich und zuckt die Schultern. #sprecher:erzaehler
Delgado hat gefragt. Und ich hatte samstags eh nichts vor. #sprecher:carla #stimmung:laechelt
* [„Schön, dass du da bist.“]
    Sag Juno nichts. Sonst steht es morgen im Tagebuch, mit Glitzer. #sprecher:carla #stimmung:laechelt
* [„Der Radiergummi hat schon zwei Partien gewonnen.“]
    Drei. Heute Morgen noch eine. #sprecher:carla #stimmung:froh
- {ambroseDa(): Sie kommt zurück. So fängt es an. #sprecher:ambrose #stimmung:still}
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): nicht bestanden ein Satz von Lily; bestanden wie bisher (lily_danke).
=== lily_lektion_danach ===
{springerLilyBestanden: -> lily}
Lily schiebt das Plastikpferd über den Gehweg. Es hüpft mal zwei Felder, mal drei. #sprecher:erzaehler
Hüpft der jetzt gerade oder schief? Zeig's mir noch mal, ja? #sprecher:lily #stimmung:nachdenklich
// Vorher endete das Gespräch mit der Frage, ohne Wahl (rueckmeldung.cjs, 19.11.2026).
+ [„Noch einmal.“]
    ~ beginneAufgaben("mapleFalls.springerLily")
    -> END
+ [„Nicht jetzt.“]
    Okay. Ich üb so lange mit dem Pferd. #sprecher:lily #stimmung:laechelt
    -> END

// ---------------------------------------------------------------- Einleitung

// Eingang der Hauptstraße (orte.json, Feld „eingang“ von mapleFalls.aussen): beim ersten Betreten
// die Einleitung, nach der ersten Nacht vor der Haustür der Ruf von Mrs. Calloway.
=== eingang ===
{
- not einleitungGesehen and not brettBeruehrt: -> einleitung
- stunde >= 23 or stunde < 7: -> END // Mrs. Calloway schläft; die Szene kommt am Morgen.
- not callowayGetroffen and not junoGetroffen and not clubBeigetreten: -> calloway_ruft
- else: -> END
}

=== einleitung ===
// Spielbeginn nach dem Roman, Kapitel 1 (docs/spiel/roman/akt1_teil1.md) und der Story-Bibel 2.3:
// Ende August, Mama hat eine neue Stelle im Kreiskrankenhaus, das Haus an der Birch Lane. Wunsch
// des Autors (19.11.2026): nicht in die Geschichte geworfen werden, sondern mit Mama ankommen und
// wissen, warum man auf den Dachboden geht. Die Bilder liefert Gemini (Auftrag
// docs/spiel/auftraege/gemini_einleitung_19-11.html); bis dahin steht nur der Text.
// Danach gehen beide hinein: Die Reise ins Wohnzimmer verhindert, dass man vor dem Dachboden
// schon durch die ganze Stadt läuft (Schule, Juno, Weg nach Cedar Creek).
~ einleitungGesehen = true
Ende August. Drei Tage Packen, ein langer Tag im Auto. #sprecher:erzaehler #bild:einzug_fahrt #musik:aus
Hinter dem Ortsschild von Maple Falls rauscht irgendwo Wasser. #sprecher:erzaehler
Birch Lane. Ein altes Holzhaus mit Veranda, davor ein Ahorn, dessen Blätter an den Rändern schon rot sind. #sprecher:erzaehler #bild:einzug_haus #schwenk:haustuer
Am Bordstein steht der Umzugswagen mit offener Klappe. #sprecher:erzaehler #bild:einzug_haus #schwenk:mf43Umzugswagen
Mama stellt den Motor ab. Dann steht ihr zusammen vor dem Haus. #sprecher:erzaehler #bild:aus #schwenk:held
Das ist es. Unser Haus. #sprecher:mutter #stimmung:muede
Ich weiß, es ist nicht die alte Wohnung. Aber es hat einen Garten. #sprecher:mutter #stimmung:laechelt
Und einen Dachboden, so groß wie unsere ganze alte Küche. #sprecher:mutter #stimmung:laechelt
* [„Und eine Schule voller Leute, die ich nicht kenne.“]
    Die kennst du in einer Woche. Ich fange am Montag im Krankenhaus an, da kenne ich auch keinen. #sprecher:mutter #stimmung:nachdenklich
* [„Bleiben wir diesmal?“]
    Diesmal bleiben wir. Das Haus gehört jetzt uns. #sprecher:mutter #stimmung:laechelt
Die Bank sieht das noch etwas anders. #sprecher:mutter #stimmung:laechelt
- Die Möbelpacker tragen das Sofa hinein, schief, wie alles heute. #sprecher:erzaehler #bild:einzug_sofa
Nimm einen Karton, irgendeinen. Wir gehen zusammen rein. #sprecher:mutter #stimmung:muede
-> einleitung_hinein

=== einleitung_hinein ===
// Geführte Wege (Wunsch des Autors, 20.11.2026): Beide gehen sichtbar zur Haustür, statt ins Haus
// gebeamt zu werden; Mama zuerst, {held} folgt ihr (#gehe, oberwelt/gefuehrterweg.ts).
// Mama bleibt neben der Tür stehen (4,21), statt durch sie zu verschwinden: Sonst folgte {held}
// niemandem und stand allein davor (Verifizierer, 22.12.2026).
* [Einen Karton nehmen und mit Mama hineingehen]
    Mama geht voraus und hält die Haustür auf. #sprecher:erzaehler #gehe:mutterAussen>4,21
    Du nimmst den obersten Karton und folgst ihr. #sprecher:erzaehler #gehe:held>3,21
    ~ reise("mapleFalls.wohnzimmer", "haustuer")
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt calloway zu manchen Stunden
// woanders hin (mit Owen auf der Parkbank unter dem Ahorn, nachts allein im Diner);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== calloway_unterwegs ===
{ablauf == "nacht": Im Diner sitzt Mrs. Calloway auf einem Hocker und legt eine Patience auf die Theke, ohne hinzusehen.|Auf der Parkbank unter dem Ahorn sitzt Mrs. Calloway und legt Karten auf dem Knie aus.} #sprecher:erzaehler
Auf der Veranda sitzt man den ganzen Tag. Abends sitzt man woanders, sonst wird man ein Möbelstück. #sprecher:calloway #stimmung:laechelt
-> END

// Probelauf Akt 1 (22.12.2026): Owen sprach überall mit Mrs. Calloways Dialog. Von 12 bis 14 Uhr sitzt
// er allein im Park, der Text erzählte aber von ihr. Auf der Veranda bleibt es das Gespräch zu dritt.
=== owen ===
{not amplatz: -> owen_unterwegs}
-> calloway

=== owen_unterwegs ===
Owen, der Junge von gegenüber, sitzt auf einer Bank im Park, den Fahrradhelm auf dem Kopf, und fächert fünf Karten auf. #sprecher:erzaehler
Er sieht dich und dreht sie schnell richtig herum. #sprecher:erzaehler
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt carla zu manchen Stunden
// woanders hin (Parkbank an der Bushaltestelle, nachts Diner);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== carla_d_spaet ===
Carla sitzt allein im Clubraum und räumt die Figuren in die Schachtel, eine nach der anderen. Die Kinder aus der Sechsten sind längst zu Hause. #sprecher:erzaehler #schwenk:carla
Morgen um vier wieder. Erst zählen, dann schlagen. Das sag ich so oft, dass ich es im Schlaf kann. #sprecher:carla #stimmung:laechelt
-> END

=== carla_unterwegs ===
{ablauf == "nacht": Carla sitzt im Diner in einer Nische, einen Milchshake vor sich, und zeichnet Zahnräder auf eine Serviette.|Carla sitzt auf der Parkbank an der Bushaltestelle, das Fahrrad neben sich angelehnt, und dreht an einem Pedal.} #sprecher:erzaehler
Feierabend für das Rad. Für mich noch nicht ganz. #sprecher:carla #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt lily zu manchen Stunden
// woanders hin (Bank im Park);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== lily_unterwegs ===
Lily sitzt im Park auf einer Bank und malt mit Kreide ein L auf ihre Schuhspitze. #sprecher:erzaehler
Das Pferd ist zu Hause. Es muss schlafen. #sprecher:lily #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Nach dem Abspann: Was hängt?

// Abenteuer 1 (docs/spiel/34_Nach_dem_Abspann.md): Nach dem Epilog will Lily ihren Cousin Caleb
// schlagen und lernt bei {held}, was hängt. {held} sagt keine Züge vor, nur Fragen (Leitplanke 2,
// der Leitsatz des Epilogs). Quest mapleFalls.wasHaengt: Runde mapleFalls.lilyLektion (Thema
// „haengend“, Kapitel 1, Zählen von Angreifern und Verteidigern), Stellungsduell gegen Caleb
// (mapleFalls.caleb, Abbildung 1.41), dann Lily gegen Caleb, erzählt, mit dem hängenden Turm.
// Alles an Lilys Kreidebrett vor dem Nachbarhaus; das Brett im Park (Konzept) folgt mit der Karte.
// Caleb spricht nur in Erzählzeilen (Porträt nur in der Partie, keine Figur auf der Karte). Ambrose schweigt.
// Variablen: lilyLektionVersucht und mapleFallsLilyLektionBestanden setzt die Hülle nach der Runde,
// ausgangMapleFallsCaleb nach dem Duell (regeln/dialogvariablen.ts); die übrigen diese Datei.
=== lily_nachspiel ===
{
- wasHaengtFertig: -> lily_nachspiel_alltag
- not wasHaengtBegonnen: -> lily_was_haengt
- not mapleFallsLilyLektionBestanden: -> lily_lektion2_wieder
- ausgangMapleFallsCaleb == "" or ausgangMapleFallsCaleb == "abgebrochen": -> lily_samstag
- else: -> lily_samstag_ende
}

=== lily_was_haengt ===
~ wasHaengtBegonnen = true
Lily hockt vor ihrem Kreidebrett, die Kreide in der Hand. Acht mal acht Felder, erklärt sie, den Rest musst du dir denken. #sprecher:erzaehler
Da bist du ja! Ich hab zweimal bei euch geklingelt. #sprecher:lily #stimmung:froh
Caleb kommt am Samstag. Mein Cousin. Der sagt immer noch, Mädchen können nur das Pferd. #sprecher:lily #stimmung:nachdenklich
Ich kann jetzt alle Figuren. Aber mir wird trotzdem immer was weggenommen, und ich merk es erst hinterher. #sprecher:lily #stimmung:nachdenklich
Bringst du mir bei, was hängt? Richtig? #sprecher:lily #stimmung:laechelt
* [„Ich sag dir keine Züge vor. Ich frag nur.“]
    Nur fragen? Das ist ja wie Schule. #sprecher:lily #stimmung:nachdenklich
    Du merkst, dass Fragen schwerer ist als Spielen. Die Antwort liegt dir auf der Zunge, und du schluckst sie runter. #sprecher:erzaehler
* [„Was hängt, merkst du selbst. Ich zeig dir, wie.“]
    Selber merken. Okay. Wie? #sprecher:lily #stimmung:nachdenklich
- Du stellst ihr eine Stellung auf und zeigst auf den schwarzen Turm in der Mitte. Wer greift ihn an? Wer passt auf ihn auf? #sprecher:erzaehler #brett:haengenderturm
Zwei greifen an, der Springer und die Dame. Und aufpassen tut … keiner! #sprecher:lily #stimmung:ueberrascht #brett:haengenderturm
Dann hängt er! Den kann man einfach nehmen! #sprecher:lily #stimmung:froh
Noch mehr! Stell mir noch mehr hin! #sprecher:lily #stimmung:froh
~ beginneAufgaben("mapleFalls.lilyLektion")
-> END

=== lily_lektion2_wieder ===
Lily hat das Kreidebrett nachgezogen. Die Figuren stehen schon bereit. #sprecher:erzaehler
Noch mal üben? Samstag ist bald. #sprecher:lily #stimmung:nachdenklich
+ [„Los, stell auf.“]
    ~ beginneAufgaben("mapleFalls.lilyLektion")
    -> END
+ [„Gleich.“]
    Ich zähl so lange Angreifer. Und Aufpasser. #sprecher:lily #stimmung:laechelt #brett:haengenderturm
    -> END

// Rückmeldung nach der Runde (runden.json `danach`, rueckmeldung.cjs): nicht bestanden ein Satz von
// Lily und eine Wahl; bestanden kommt der Samstag.
=== lily_lektion2_danach ===
{mapleFallsLilyLektionBestanden: -> lily_lektion2_gut}
Lily kaut auf ihrer Kreide. Einmal hat sie zu früh genommen, einmal zu spät gesehen. #sprecher:erzaehler
Bei der einen hab ich nicht gezählt. Fragst du mich noch mal? #sprecher:lily #stimmung:nachdenklich
+ [„Noch einmal.“]
    ~ beginneAufgaben("mapleFalls.lilyLektion")
    -> END
+ [„Später.“]
    Okay. Ich üb so lange mit meinem Teddy. Der verliert immer. #sprecher:lily #stimmung:laechelt
    -> END

=== lily_lektion2_gut ===
Wer greift an, wer passt auf. Wer greift an, wer passt auf. #sprecher:lily #stimmung:froh #klang:aha
Lily sagt es vor sich hin wie einen Abzählreim. #sprecher:erzaehler
-> lily_samstag

=== lily_samstag ===
// Schlussrunde 8.12.2026: Der Samstag stellt die Uhr einmal auf den nächsten Tag (nach „Gleich“
// läuft der Knoten wieder, ohne noch einen Tag zu springen).
{samstagLilyGesehen:
    Caleb steht wieder neben Lilys Kreidebrett und kickt gegen den Bordstein. #sprecher:erzaehler
- else:
    ~ samstagLilyGesehen = true
    Am Samstag scheint die Sonne auf Lilys Kreidebrett. #sprecher:erzaehler #uhr:10+1 #szenenbild:brueckeKreideSamstag
    Daneben steht ein Junge mit Kappe und kickt gegen den Bordstein. Caleb. #sprecher:erzaehler #szenenbild:aus
}
Er sieht dich an. „Du bist doch die Person aus der Zeitung. Wenn du so gut bist, spiel erst mal gegen mich.“ #sprecher:erzaehler #szenenbild:aus
Caleb baut eine Stellung auf, die er aus einem Buch abgeschrieben hat. Du bist am Zug. Acht Züge. #sprecher:erzaehler
* [„Abgemacht.“]
    ~ beginnePartie("mapleFalls.caleb")
    -> END
* [„Gleich. Erst muss ich noch was erledigen.“]
    Lily zieht Caleb am Ärmel. „Dann spielen wir erst mal Fangen.“ #sprecher:erzaehler
    -> END

// Rückmeldung nach dem Duell (begegnungen.json `danach`): Jeder Ausgang führt weiter; danach Lily gegen
// Caleb, erzählt. {held} sieht zu und sagt nichts.
=== lily_samstag_ende ===
{
- ausgangMapleFallsCaleb == "sieg":
    Caleb starrt auf das Brett. „Das war Glück.“ Lily kichert hinter vorgehaltener Hand. #sprecher:erzaehler
- ausgangMapleFallsCaleb == "remis":
    Caleb zuckt mit den Schultern. „Unentschieden. Gegen mich schafft das nicht jeder.“ #sprecher:erzaehler
- else:
    Caleb grinst. „Siehst du. Und jetzt du, Lily.“ #sprecher:erzaehler
}
Lily rutscht am Kreidebrett nach vorn und darf anfangen. Du stellst dich daneben, die Hände in den Taschen. #sprecher:erzaehler
Du sagst nichts. Das ist das Schwerste an diesem Samstag. #sprecher:erzaehler
Im zwölften Zug zieht Caleb seinen Turm in die Mitte. Lily zählt mit dem Finger, ganz leise. #sprecher:erzaehler #brett:haengenderturm
Dann nimmt sie den Turm mit dem Springer und schaut kurz zu dir herüber. #sprecher:erzaehler
Caleb sagt eine Weile gar nichts. Dann: „Noch mal.“ #sprecher:erzaehler
Der hat gehangen! Ich hab's ganz allein gesehen! #sprecher:lily #stimmung:froh
Sie drückt dir ein Stück Kreide in die Hand. #sprecher:erzaehler
Für dein Brett. Damit du nicht vergisst, wer's dir beigebracht hat. #sprecher:lily #stimmung:laechelt
~ gibFund("kreideLily")
~ schreibeTagebuch("wasHaengt")
// Erst jetzt: Mit der Variable geht Caleb von der Karte (orte.json).
~ wasHaengtFertig = true
-> END

=== lily_nachspiel_alltag ===
{~Caleb will jeden Samstag Revanche. Ich lass ihn manchmal gewinnen. Nein, stimmt nicht.|Wer greift an, wer passt auf. Das sag ich jetzt immer.|Ich bring es jetzt meinem Teddy bei. Der ist noch beim Pferd.} #sprecher:lily #stimmung:froh
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
