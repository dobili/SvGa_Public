// Ort: Ortskern von Cedar Creek mit Bushaltestelle und Steg (Akt 1). Figuren: Rosa, Victor.
// Gegenstände: Plakat, Steg. Dialog-Auslöser: busZurueck.
//
// Szenen der Story-Bibel (docs/spiel/05_Story_Bibel.md, Abschnitt 4): 14 Ankunft
// (akt1.ankunftCedarCreek), 21 Victor in Cedar Creek, 22 Sternennacht (Quest
// cedarCreek.sternennacht, Okafor abgelenkt), 23 Rosa am Steg (Begegnung cedarCreek.rosaDuell),
// 25 Ende von Akt 1 (akt1.ende), dazu die Rückfahrt nach Maple Falls.
// Einstiege wie in orte.json: „rosa“, „victor“, „plakat“, „steg“, „bus_zurueck“, „basar“.
// Die Ankunft (Coach, Juno, Sam) läuft beim ersten Gespräch mit irgendetwas hier draußen, weil
// beim Aussteigen kein Dialog von selbst startet (Vorschlag im Bericht mittel-1).
//
// Gutachten Teil K (13.11.2026): K1.2, K1.3, K1.9, K1.10, K1.13, K1.14, K1.16 bis K1.20 umgesetzt.
//
// Variablen: ausgangCedarCreekRosaDuell und nadelCedarCreek setzt die Hülle (regeln/dialogvariablen.ts);
// maeEingeladen setzt cedar-creek-bibliothek.ink; die übrigen setzt diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL setzeZustand(gegner, faktor, grund)
EXTERNAL reise(karte, ausloeser)
EXTERNAL gibFund(kennung)
EXTERNAL oeffneLaden(laden)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreRaeuberschachOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
// Wer mit {held} geht (regeln/gefolge.ts); die Heimfahrt im Bus beendet Junos Begleitung.
// Nur gelesen: wer gerade mit {held} geht (orte.json `begleiter`).
// Erstszene erlebt: Beim nächsten Ansprechen genügt ein kurzer Satz (wiederholszene.cjs, 22.12.2026).
VAR ketteringAGesehen = false
VAR ketteringBGesehen = false
VAR zwillingeStreitOffen = false
VAR zwillingeAGesehen = false
VAR zwillingeBGesehen = false
// Räuberschach mit den Zwillingen (Wunsch des Autors, 27.12.2026: Varianten schon in Akt 1).
// raeuberVonZwillingen lesen Ironwood (Priya) und Crossroads: Dort kennt {held} es dann schon.
VAR varianteRaeuberschachGelernt = false
VAR raeuberVonZwillingen = false
VAR nadelMapleFalls = 0
VAR ausgangCedarCreekRaeuberschach = ""
VAR endeCedarCreekRaeuberschach = ""
VAR arenaGesehen = false
VAR begleiter = ""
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
VAR ausgangCedarCreekClubkampf = ""
VAR held = "Du"
VAR clubkampfZaehlGesagt = false
VAR erzaehlung1858Gesehen = false
VAR ambroseVertrauen = 0
VAR ankunftCedarCreekGesehen = false
VAR maeEingeladen = false
VAR siegeCedarCreekDexPartie = 0
VAR remisCedarCreekDexPartie = 0
VAR sternennachtGesehen = false
VAR rosaGetroffen = false
VAR ausgangCedarCreekRosaDuell = ""
VAR victorCedarCreekGesehen = false
VAR nadelCedarCreek = 0
VAR endeAkt1Gesehen = false
// Nur gelesen (junoDabei): wann Juno wieder mitgeht.
VAR junoHeimGesehen = false
VAR highwayAufbruchGesehen = false
VAR ankunftSummitGesehen = false
// Das Gespräch begann von selbst: eine Figur sprach an (regeln/ansprechen.ts) oder ein Auslöser im
// Vorbeigehen (regeln/ortsvorbei.ts, der Steg am Abend, 30.11.2026).
VAR angesprochen = false
VAR aufbruchRivertonGesehen = false
VAR gefundenSchluessel = false
VAR okaforGetroffen = false
VAR nachtImLesesaal = false
VAR schildCedarGesehen = false
VAR teamAngekommen = false
VAR nadelRiverton = 0
VAR nadelIronwood = 0
VAR ambroseNenntNamen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Bücherbasar (Q27-5, 28.11.2026): erster Besuch erzählt, danach nur der Laden.
VAR basarGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"
// Uhr des Spiels (0 bis 23): Nachts ruht die Geschichte (regeln/nachtsheim.ts, 23.12.2026).
VAR stunde = 12
VAR hierKarte = ""
// Nach dem Abspann, Abenteuer 4 „Die übrigen Säcke“: saeckeBriefe setzt ironwood-museum.ink,
// briefKetteringZugestellt diese Datei (kettering_brief).
VAR saeckeBriefe = false
VAR briefKetteringZugestellt = false
// Aus maple-falls-park.ink (Abschrift des Briefs von A. W.); hier nur gelesen (ende_akt1, Wahl „Die Fernpartie“).
VAR abernathyBrief = false
VAR reisenZuDritt = false
// Mama ist mit nach Hause gefahren und kommt mit dem Fernbus nach (desert-springs-aussen.ankunft_zu_fuss).
VAR mamaHeimgefahren = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Ankunft

=== ankunft ===
// Runde 11 (VC26 bis VC30, Roman Kapitel 10 und 11): ein Knoten für beide Wege. {held} und Juno
// kommen am Freitag still an; Coach und Bus kommen erst am Samstagmorgen (team_kommt). Ambrose
// spricht in dieser Szene nur am Plakat. Klang: Stille S12 (Turmuhr), dann die Musik der Karte.
// Spieltest Akt 1 (7.12.2026, Bündel 3): Die Uhr schlug „viermal“, auch um 19 Uhr. Der Text nennt
// keine Zahl mehr; `#klang:turmuhr` schlägt so oft, wie die Spieluhr zeigt (ton/glockenschlag.ts).
~ ankunftCedarCreekGesehen = true
{not schildCedarGesehen: Zwischen den Bäumen schlägt eine Uhr, langsam, Schlag um Schlag. #sprecher:erzaehler #klang:turmuhr #musik:aus #pause:3}
Cedar Creek ist kleiner als Maple Falls und sieht älter aus. In der Mitte, wo woanders eine Kirche steht, steht die Bibliothek. #sprecher:erzaehler #musik:karte #schwenk:mf2Bibliothek
// Befund des Autors (23.12.2026): Der Held stand bei der Ankunft weit weg und außerhalb des Bildes und rief
// den Zwillingen zu. Ihr Streit wartet jetzt gegenüber der Bibliothek, bis man in ihre Nähe kommt
// (zwillinge_streit, orte.json Auslöser zwillingeStreit mit `vorbei`, nur am Tag).
~ zwillingeStreitOffen = true
{stunde >= 21 or stunde < 7: -> ankunft_nacht}
Hier flüstert sogar die Straße. #sprecher:juno #stimmung:laechelt #schwenk:held
Mrs. Okafor erwartet uns. Der Coach kommt erst morgen mit dem Bus. #sprecher:juno #stimmung:neutral
-> END

=== ankunft_nacht ===
Die Straße ist leer. Kaum ein Fenster hat noch Licht. #sprecher:erzaehler
Hier flüstert sogar die Straße. #sprecher:juno #stimmung:laechelt #schwenk:held
Mrs. Okafor erwartet uns, aber nicht um diese Zeit. Wir warten, bis es hell ist. Der Coach kommt erst danach mit dem Bus. #sprecher:juno #stimmung:neutral
-> END

// ---------------------------------------------------------------- Plakat

=== plakat ===
{not ankunftCedarCreekGesehen: -> ankunft}
{nachtImLesesaal and not teamAngekommen and not endeAkt1Gesehen: -> team_kommt}
Ein großes, glänzendes Plakat: „Perfect Move – Schach für die Zukunft. Bald auch in deiner Stadt.“ #sprecher:erzaehler
Darauf ein Kind, das in einen Bildschirm lächelt. Es ist das einzige Glänzende weit und breit. #sprecher:erzaehler
{not ambroseDa(): -> END}
Ein Plakat, das droht. Und es lächelt dabei. #sprecher:ambrose #stimmung:streng
* [„Das ist die Firma von {rivale}s Vater.“]
    So. Dann hat die Drohung einen Namen. #sprecher:ambrose #stimmung:nachdenklich
* [„Vielleicht ist das gar nicht so schlecht.“]
    Vielleicht. #sprecher:ambrose #stimmung:nachdenklich #pause
- -> END

// ---------------------------------------------------------------- Bücherbasar

// Bücherbasar der Bibliothek (Q27-5, Empfehlung umgesetzt 28.11.2026): ein Tisch neben der
// Haltestelle mit drei Gegenständen (laeden.json, cedarCreek.basar), bezahlt wird in eine
// Blechdose. Warum: Wer sparsam spielt, hatte nach Maple Falls alles gekauft und in Cedar Creek
// keinen Laden; Münzen waren in Akt 1 kaum etwas wert. Die Gegenstände greifen später Mr. Dunmore
// (Glücksbauer), Mrs. Okafor (Schachbuch) und Mr. Harlan in Riverton (Schachuhr) auf.
=== basar ===
{not ankunftCedarCreekGesehen: -> ankunft}
{basarGesehen:
    Der Bücherbasar der Bibliothek. Die Blechdose klappert leise. #sprecher:erzaehler
    -> basar_laden
}
~ basarGesehen = true
Auf einem Tisch neben der Haltestelle stehen Kartons mit Büchern und Krimskrams. Ein Pappschild: „Basar der Bibliothek. Preise auf den Zetteln. Geld in die Dose.“ #sprecher:erzaehler
Daneben eine Blechdose mit Schlitz. Niemand passt auf. #sprecher:erzaehler
Zwischen den Büchern liegen eine alte Schachuhr, ein abgegriffenes Schachbuch und ein kleiner Bauer aus Holz an einem Lederband. #sprecher:erzaehler
{ambroseDa(): Eine Kasse ohne Kassierer. In meiner Zeit hätte ich das für eine Falle gehalten. #sprecher:ambrose #stimmung:laechelt}
-> basar_laden

= basar_laden
~ oeffneLaden("cedarCreek.basar")
-> END

// ---------------------------------------------------------------- Steg

=== steg ===
{
- not ankunftCedarCreekGesehen: -> ankunft
- nadelCedarCreek > 0 and not endeAkt1Gesehen and not erzaehlung1858Gesehen: -> steg_vor_archiv
- nadelCedarCreek > 0 and not endeAkt1Gesehen and angesprochen: -> steg_abend
- nadelCedarCreek > 0 and not endeAkt1Gesehen: -> ende_akt1
- maeEingeladen and not sternennachtGesehen and not nachtImLesesaal and nadelCedarCreek == 0: -> sterne_angebot
- not gefundenSchluessel: -> fund_schluessel
- else: -> steg_alltag
}

// Gutachten K1.3: Der Abend am Steg setzt die Geschichte von 1858 voraus (Treppe, siebenundzwanzig).
// Befund des Autors 30.11.2026: Der Steg beginnt im Vorbeigehen (orte.json, `vorbei` am Auslöser
// „steg“); der Hinweis muss dann allein verständlich sein: wohin und warum erst dorthin. Er kommt
// wieder, wenn {held} den Steg verlässt und wiederkommt, nicht im Stehen (regeln/vorbeilauf.ts).
=== steg_vor_archiv ===
Ambrose bleibt stehen und sieht hinüber zum Steg. Er sagt nichts. #sprecher:erzaehler #schwenk:47,14 #geist:ambrose #pause:2
Unten im Archiv der Bibliothek steht noch der Karton mit den Jahren 1850 bis 1859. Erst der, denkst du. Dann der Steg. #sprecher:erzaehler #schwenk:held
-> END

// Befund des Autors 30.11.2026: Im Vorbeigehen beginnt der Abend am Steg von selbst; wer nur zu Rosa
// will, darf vorbeigehen (sonst endete Akt 1 mit dem Bus, ehe das Duell gespielt war). Die Antwort
// ist ein Gedanke: Ambrose hört ihn, Juno nicht. Wer den Steg selbst ansieht (Aktionsknopf), will
// hin: ohne Frage gleich ende_akt1.
=== steg_abend ===
Ambrose bleibt stehen und sieht hinüber zum Steg, als warte dort etwas. #sprecher:erzaehler #schwenk:47,14 #geist:ambrose
* [Mit ihm auf den Steg gehen]
    -> ende_akt1
* [Gleich. Erst noch etwas anderes. #gedanke]
    Er nickt, ohne sich umzudrehen. #sprecher:erzaehler #schwenk:held #geist:ambrose
    -> END

=== sterne_angebot ===
// Anwesenheit (25.11.2026): Mae, Dex und Mrs. Okafor stehen jetzt am Steg (cedarCreek.maeSteg,
// dexSteg, okaforSteg), solange die Sternennacht aussteht; Maes Teleskop steht schon dort.
// Spieltest 8.12.2026 abends (streng-akt1-051-100, Nr. 25, 26): Die drei stehen am Fernrohr beim roten
// Schuppen, oberhalb des Stegs, die Decke (rv8Plane) liegt darunter; Juno geht mit {held}. Niemand hat ein
// Bild für das Sitzen am Boden, also erzählt der Text kein Hinsetzen.
Es wird dunkel. Oberhalb des Stegs, beim großen Fernrohr, haben Mae und Dex eine Decke ausgebreitet. #sprecher:erzaehler #uhr:abend #schwenk:46,15
Mrs. Okafor hat eine Thermoskanne dabei. #sprecher:erzaehler
Da bist du ja! Gleich geht es los! #sprecher:mae #stimmung:froh
* [Zu ihnen gehen]
    -> sterne
// Nicht zu verpassen (19.11.2026): Die Nacht im Lesesaal beginnt erst nach den Sternen (sterne_ende).
// Wer müde ist, wird von Mae überredet; vorher ging die Szene hier verloren, in der Simulation in
// neun von zwölf Läufen.
* [„Ich bin zu müde. Ein andermal.“]
    Nur ein paar Minuten! Die erste kommt bestimmt gleich. #sprecher:mae #stimmung:froh
    Juno nimmt dich am Ärmel und zieht dich mit zum Fernrohr. #sprecher:erzaehler
    -> sterne

=== sterne ===
// Runde 11 (VC77 bis VC81, Roman Kapitel 14): weit, warm, zärtlich. Keine Erklärung der
// Spielwirkung; die Müdigkeit zeigt sich erst am Morgen am Brett. Ambroses Erinnerung nur, wenn
// die Hand auf dem Brett liegt (sterne_ambrose). Klang: Stille S20 bis zur ersten Sternschnuppe,
// dann das Nachtstück.
// sternennachtGesehen erst am Ende (sterne_ende): Wer mitten in der Nacht abbricht, bekommt die
// Sternennacht am Steg wieder angeboten, sonst bliebe die Quest offen (19.11.2026).
// Stundenbrücke H2 (Zeitbrücken, 9.12.2026): Von der Dämmerung bis zur Nacht vergehen Stunden. Mae
// bittet {held}, ihr beim Einstellen des Fernrohrs zu helfen, hier am Steg.
Hilfst du mir beim Einstellen? Erst den Mond, dann warten wir, bis es richtig dunkel ist. #sprecher:mae #stimmung:froh
Ihr sucht den Mond, dann den Abendstern, dann Saturn, der in diesem Fernrohr aussieht wie ein Knopf mit Hut. Mrs. Okafor schenkt zweimal Kakao aus der Thermoskanne nach. #sprecher:erzaehler
Mae hat das Fernrohr ausgerichtet, das größer ist als sie selbst. #sprecher:erzaehler #musik:aus #geraeusch:grillen #licht:nacht #teilchen:sternschnuppen #uhr:nacht #gehe:held>45,16 #schwenk:held
Dex hat eine rote Lampe gebastelt, „damit die Augen sich nicht erschrecken“. Alle paar Minuten geht sie aus. #sprecher:erzaehler
Die da ist Kassiopeia. Sieht aus wie ein W. #sprecher:mae #stimmung:laechelt
Und das ist der Große Wagen, und das … #sprecher:mae #stimmung:laechelt
Mae. Du musst nicht alles benennen. #sprecher:dex #stimmung:laechelt
Doch. Sonst weiß man nicht, was man sieht. #sprecher:mae #stimmung:laechelt
* {ambroseDa()} [Die Hand auf das Brett legen]
    Das Brett steckt in deinem Rucksack, in sein Handtuch gewickelt. Du legst die Hand darauf. #sprecher:erzaehler
    -> sterne_ambrose ->
* [Nach oben sehen]
    Über den Zedern kommen mehr Sterne heraus, als du je gesehen hast. #sprecher:erzaehler
- Da! #sprecher:mae #stimmung:froh
Das war ein Flugzeug. #sprecher:dex #stimmung:laechelt
Dann ein Strich über den Himmel, hell und schon vorbei. #sprecher:erzaehler #bild:sternenhimmel #klang:sternschnuppe #pause
Hast du dir was gewünscht? #sprecher:juno #stimmung:laechelt #musik:nachtstueck
* [Nicken]
* [Nach oben sehen]
- Man darf es nicht sagen. #sprecher:mae #stimmung:laechelt
Du hast dir etwas gewünscht. Es hat mit dem Brett zu tun, und mit jemandem, der einen Zug schuldig ist. #sprecher:erzaehler #pause
Mrs. Okafor zieht die Strickjacke enger um die Schultern. #sprecher:erzaehler
Als ich so alt war wie ihr, hat mein Onkel mir Schach beigebracht. Auf einem Dach in Lagos. #sprecher:okafor #stimmung:laechelt
Er sagte: Geduld, Grace. Die Nacht ist lang, und der Gegner wird müde vor dir. #sprecher:okafor #stimmung:laechelt #pause
Ich habe sechzig Jahre geglaubt, das sei ein Rat fürs Schach. #sprecher:okafor #stimmung:nachdenklich
* [Weiter nach oben sehen]
* [Die Augen schließen]
- -> sterne_ende

// Eigener Knoten, damit die Quest „Sternennacht am Steg“ erst hier endet (sie beginnt bei Maes
// Einladung): Wer mitten in der Nacht abbricht, bekommt sie am Steg wieder angeboten. Ablehnen geht
// nicht mehr (sterne_angebot, okafor_bis_morgen; 19.11.2026), deshalb bleibt sie nie offen.
=== sterne_ende ===
~ sternennachtGesehen = true
Mrs. Okafor hatte gesagt, eine halbe Stunde. Sie bleibt bis nach Mitternacht. #sprecher:erzaehler #uhr:1
Ihr zählt elf Sternschnuppen. #sprecher:erzaehler
Dex' Lampe geht endgültig aus. Niemand vermisst sie. #sprecher:erzaehler
~ setzeZustand("cedarCreek.okafor", 1.3, "zustand.schlechtGeschlafen")
// Die Nacht verbringen {held} und Juno im Lesesaal (Roman, Kapitel 10 und 14).
~ nachtImLesesaal = true
// Befund des Autors 30.11.2026 („teleportiert“): Der Weg zur Bibliothek ist zu sehen. {held} geht
// in zwei Zeilen bis vor die Tür (je unter 8 Sekunden; Juno folgt, regeln/gefolge.ts), Mrs. Okafor
// geht voraus und hinein (`>nebenbei`, ihr Weg ist länger als eine Zeile). Erst dann der Wechsel.
Irgendwann rollt ihr die Decke ein. Mae setzt die Kappe auf das Fernrohr. #sprecher:erzaehler
Mrs. Okafor geht mit der Thermoskanne voraus und schließt die Bibliothek auf. #sprecher:erzaehler #gehe:okaforSteg>bibliothekTuer>nebenbei #gehe:held>34,20
Du gehst mit Juno hinterher, über die stille Straße zur Bibliothek. Drinnen warten zwei Schlafsäcke vor dem Schachtisch. #sprecher:erzaehler #gehe:held>23,17
// Auftritt (26.11.2026): Der Text bringt {held} in den Lesesaal, also geht die Szene dorthin. Sonst
// stand {held} um Mitternacht noch am Steg, und der Coach und Sam (nachtImLesesaal) kamen dort an,
// Stunden vor ihrem Bus am Morgen (team_kommt).
~ reise("cedarCreek.bibliothek", "bibliothekAusgang")
-> END

=== ende_akt1 ===
// Runde 11 (VC95 bis VC104, Roman Kapitel 16): leise, entschlossen; am Schluss ein Schatten, den
// niemand ausdeutet. Erst der Fehler („Lass mich“ kam als Partiemoment im Clubkampf), dann der
// Wunsch als Folge. Hier fällt das dritte „Später“. Klang nach 21_Klangplan.md (S25, S26).
// Porträtfassung „lacht ohne Spott“ gibt es noch nicht.
~ endeAkt1Gesehen = true
// Befund des Autors 30.11.2026: Es war Tag, der Schritt hieß „Am Abend“. Jetzt wartet {held} hier
// bis zum Abend (Juno hat es nach dem Clubkampf vorgeschlagen), und die Uhr springt mit dieser Zeile.
// Zeitbrücke (docs/spiel/auftraege/zeitbruecken_09-12.md, 9.12.2026): Die Stunden vergehen als Bildfolge.
Juno zieht die Schuhe aus und hockt sich barfuß in den Bach. Sie zählt Steine, die wie Bauern aussehen, und hört bei einundzwanzig auf. #sprecher:erzaehler #szenenbild:brueckeBachSteine
Ihr bleibt am Bach, bis der Nachmittag vergeht. Die Schuhe liegen im Gras, Juno zählt die Wolken. #sprecher:erzaehler #szenenbild:brueckeBachAbend #uhr:abend #licht:abend
// Spieltest 8.12.2026 abends (streng-akt1-051-100, Nr. 31): kein rotes Wasser, niemand
// sitzt; der Text folgt dem Bild ({held} steht, Ambrose als Begleiter daneben; Geländer seit dem Bilder-Helfer).
Die Sonne steht tief über dem Bach. Das Wasser glitzert. #sprecher:erzaehler #musik:cedarCreek.steg #szenenbild:aus
Du gehst bis ans Ende der Bretter, das Brett ohne Handtuch unter dem Arm. Ambrose bleibt neben dir stehen. #sprecher:erzaehler #gehe:held>52,15
-> fehler_am_steg ->
* [„Was willst du eigentlich?“]
* [„Du findest das Zählen langweilig. Was willst du?“]
- Was ich will. #sprecher:ambrose #stimmung:nachdenklich
Ein Fisch springt. Die Ringe laufen auseinander. #sprecher:erzaehler #pause:2
Eine Partie ohne Makel. #sprecher:ambrose #stimmung:nachdenklich #musik:ambrose
Er sagt es einfach so. Nicht stolz. Wie man etwas zugibt. #sprecher:erzaehler
Eine. Von Anfang bis Ende richtig und von Anfang bis Ende schön. #sprecher:ambrose #stimmung:nachdenklich
Ich habe mein ganzes Leben geglaubt, man müsse wählen. Hale hat richtig gespielt und ich schön. #sprecher:ambrose #stimmung:nachdenklich
* [Zuhören]
- Er hat gewonnen. Und ich habe mir gesagt, dass es das wert war. #sprecher:ambrose #stimmung:bitter #pause
Ich hatte sie fast. Die eine Partie – auf diesem Brett. #sprecher:ambrose #stimmung:nachdenklich
// Plausibilität Akt 1 (11.12.2026): Von der Fernpartie weiß {held} nur durch Abernathys Abschrift.
* {abernathyBrief} [„Die Fernpartie.“]
* {not abernathyBrief} [„Welche Partie?“]
* [Auf das Brett sehen]
- Gegen ihn. Per Brief. Jeder Zug tagelang unterwegs, manchmal Wochen. #sprecher:ambrose #stimmung:nachdenklich
Ich habe nie so langsam gespielt. So ehrlich. #sprecher:ambrose #stimmung:laechelt
Es fehlte nur noch seine Antwort. Ein Zug. #sprecher:ambrose #stimmung:nachdenklich #pause:2
* [„Und er hat nicht geantwortet.“]
* [Warten]
- Jemand sagte: Später. #sprecher:ambrose #stimmung:traurig #musik:aus #pause:3
Das Wort liegt zwischen euch auf dem Steg. #sprecher:erzaehler
* [„Dann spielen wir sie eben jetzt.“]
    ~ ambroseVertrauen = ambroseVertrauen + 1
    Ambrose starrt dich an. #sprecher:erzaehler
    Du weißt nicht, was du da sagst. #sprecher:ambrose #stimmung:ueberrascht
    ** [„Nein. Aber ich sag es trotzdem.“]
    ** [„Ich werde besser. Du bringst es mir bei.“]
    -- -> ende_akt1_lachen
* [„Ich bin nicht gut genug. Noch nicht.“]
    Nein. Noch nicht. #sprecher:ambrose #stimmung:nachdenklich #pause:2
    ** [„Aber ich werde besser. Und dann spielen wir sie.“]
        ~ ambroseVertrauen = ambroseVertrauen + 1
        Du weißt nicht, was du da sagst. #sprecher:ambrose #stimmung:ueberrascht
        -> ende_akt1_lachen

// Gutachten K1.2: Das Lachen ohne Spott fällt in jedem Zweig.
=== ende_akt1_lachen ===
Ambrose lacht. Zum ersten Mal ohne Spott. #sprecher:erzaehler #musik:aus
Es klingt wie jemand, der sehr lange die Luft angehalten hat. #sprecher:erzaehler #pause:4
Ein Kind. Bei allen Heiligen. #sprecher:ambrose #stimmung:lacht
Ein Kind mit einem Radiergummi als Dame. #sprecher:ambrose #stimmung:lacht #figur:kettering:aus
-> ende_akt1_bus

=== ende_akt1_bus ===
// Gehdauer (gehdauer.py, 3.12.2026): Der Weg zum Bus ist lang; die nächste Zeile legt das Szenenbild
// der Fahrt darüber, also wartet der Dialog nicht auf den Weg (`>nebenbei`).
// Befund des Autors (22.12.2026): Juno will mit {held} nach Riverton, stand aber nach der Fahrt wieder am
// Schachclub, und {held} ging allein bis Cedar Creek. Jetzt geht sie ab der Haltestelle durchgehend mit;
// `begleiter` endet erst mit der Ankunft in Riverton (riverton-aussen.ink, dort gilt orte.json).
~ begleiter = "juno"
// Mr. Kettering sitzt am Steuer: Eine Zeile vorher, noch außer Bild, ist er an der Haltestelle ausgeblendet.
Hinter euch hupt der Bus. Mr. Kettering fährt, wie er seit einunddreißig Jahren fährt. #sprecher:erzaehler #klang:bus_hupe #schwenk:37,27 #fahrzeug:bus>ankunft
// Szenenbild (Befund des Autors 29.11.2026): Die Fahrt steht als Bild über der Karte, statt dass alle an
// der Haltestelle warten, bis der Dialog mit der Reise endet (dialog/szenenbild.ts).
Ihr steigt ein. Der Coach und Sam sitzen schon drin. Mr. Kettering schließt die Tür hinter euch. #sprecher:erzaehler #schwenk:37,27 #fahrzeug:bus>abfahrt:held,juno
Die Witwe. – Der Hühnerstall. – Achtung, der lange Otis. #sprecher:kettering #stimmung:laechelt #musik:busfahrt #geraeusch:bus_innen #szenenbild:busfahrt
Sam schläft nach der dritten Kurve ein, den Kopf auf dem Schachkoffer. #sprecher:erzaehler
Vorn rechnet der Coach etwas auf einem Spielbericht. Keine Schachaufgabe: Zahlen mit Dollarzeichen. #sprecher:erzaehler
* [Juno fragen, was der Coach rechnet]
    Weiß ich nicht. Sie hat das Blatt umgedreht, als ich geguckt hab. #sprecher:juno #stimmung:nachdenklich
* [Aus dem Fenster sehen]
    Draußen ziehen die Zedern vorbei, eine nach der anderen. #sprecher:erzaehler
- Zwei Clubnadeln. Ein Ahornblatt, ein Buch. {sternennachtGesehen:Sternschnuppen: elf.} #sprecher:juno #stimmung:laechelt
Ihr Handy summt. Ihr Gesicht verändert sich. #sprecher:erzaehler #klang:handy
Meine Cousine. Aus Riverton. Die haben da einen Club im Park, schon immer. Der wird neu aufgestellt. #sprecher:juno #stimmung:laechelt
Ein Foto: eine Reihe Tische mit Bildschirmen, an denen niemand sitzt. #sprecher:erzaehler #bild:fotoRiverton #musik:aus #klang:konzern
Darunter: „Mit Perfect Move. Ist das nicht toll?“ #sprecher:erzaehler #pause:2
// Grundsatz des Autors (11.12.2026, hauptweg.py): Akt 2 beginnt am Steg (Übergang zedernwald); das sagt Juno hier.
Riverton liegt hinter dem Zedernwald. Da gehen wir hin. #sprecher:juno #stimmung:nachdenklich
Im Rucksack liegt das Brett. Schwarz ist am Zug. #sprecher:erzaehler
Später, denkst du. Aber nicht mehr lange. #sprecher:erzaehler
// Zeitereignisse (Befund des Autors 20.12.2026): Die Wochen bis Oktober vergehen hier, nach der
// Heimfahrt. Vorher erzählte sie der Waldweg (zedernwald), wenn {held} schon allein nach Cedar Creek
// gegangen war: „Ihr seid mit dem Bus gefahren“, und die Wochen vergingen am Waldrand.
// Akt 1 als Aushängeschild (25.12.2026): Der Akt endete auf einer Wegbeschreibung. Jetzt endet er mit
// Junos Frage und dem Aufbruch; ihr Bild (Schultor) steht dabei zuletzt.
Seit dem Clubkampf sind Wochen vergangen. Auf Mrs. Calloways Veranda stehen jetzt Kürbisse. Sie verliert jeden Nachmittag gegen einen Achtjährigen und freut sich darüber. #sprecher:erzaehler #szenenbild:brueckeHerbstVeranda
Im Clubraum hat der Regen ans Fenster getrommelt, Woche um Woche. Coach Delgado hat Sam und Juno über die Schulter gesehen, Partie um Partie. #sprecher:erzaehler #szenenbild:brueckeHerbstClubtraining
Juno hat dir jeden Morgen schon vor der Schule zugewinkt. Von Riverton hat sie seitdem nicht aufgehört zu reden. #sprecher:erzaehler #szenenbild:brueckeHerbstSchule
Es ist Oktober geworden. Juno kommt mit gepacktem Rucksack auf dich zu. #sprecher:erzaehler #uhr:morgen #licht:tag
Der Waldweg nach Riverton fängt am Steg in Cedar Creek an. #sprecher:juno #stimmung:nachdenklich
Ich will das sehen, bevor alles umgebaut ist. #sprecher:juno #stimmung:nachdenklich
Kommst du mit? #sprecher:juno #stimmung:nachdenklich
* [„Ich hab das Brett dabei.“]
* [„Was glaubst du, was da los ist?“]
    Keine Ahnung. Deswegen ja. #sprecher:juno #stimmung:nachdenklich
- Dann los, Kind. Ich lag lange genug in einer Kiste. #sprecher:ambrose #stimmung:laechelt
// Lektorat 19.11.2026: Die Heimfahrt ist erzählt; danach steht {held} in Maple Falls, nicht am Steg.
~ reise("mapleFalls.park", "bushaltestelle")
-> END

=== fehler_am_steg ===
// Lektorat 19.11.2026: Ohne den Moment „Lass mich“ (Partie früher gewonnen) spricht Ambrose nur von
// dem, was er gesehen hat; nach einem Remis hat {held} niemanden geschlagen.
{clubkampfZaehlGesagt:Ich hätte dich die Partie gekostet.|Ich habe heute ein Loch in ihrer Königsstellung gesehen. Ich habe geschwiegen.} #sprecher:ambrose #stimmung:bitter
// Lektorat 27.11.2026: „Hast du aber nicht.“ widersprach der Fassung „Ich habe geschwiegen.“
* [{clubkampfZaehlGesagt:„Hast du aber nicht.“|„Gut, dass du geschwiegen hast.“}]
* [„Ich hab gezählt. Wie du es mir beigebracht hast.“]
- {clubkampfZaehlGesagt:Weil du gefragt hast. Ich hätte nicht gefragt. Ich habe nie gefragt.|Weil du gezählt hast. Ich hätte nicht gezählt. Ich habe nie gezählt.} #sprecher:ambrose #stimmung:nachdenklich
{clubkampfZaehlGesagt:Ein Loch in einer Königsstellung, und ich bin wieder siebenundzwanzig und will, dass die Treppe klatscht.|Früher hätte ich den Turm hineingeworfen, damit die Treppe klatscht.} #sprecher:ambrose #stimmung:bitter
Du spielst nicht schön, {ambroseNenntNamen:{held}|Lehrling}. Ich sage das ohne Bosheit. #sprecher:ambrose #stimmung:nachdenklich
Du spielst wie jemand, der ein Haus abschließt, bevor er geht. Erst die Fenster, dann die Tür. #sprecher:ambrose #stimmung:laechelt
Zu meiner Zeit hätte ich so jemanden nicht einmal gegrüßt. #sprecher:ambrose #stimmung:laechelt
{ausgangCedarCreekClubkampf == "remis":Und du hast heute ein Remis gegen eine Frau gehalten, gegen die ich nicht sicher wäre.|Und du hast heute eine Frau geschlagen, gegen die ich nicht sicher wäre.} #sprecher:ambrose #stimmung:stolz
->->

// Runde 11 (Roman, Kapitel 14): Ambrose in der Sternennacht, nur mit dem Brett. Bereitet Port
// Delacroix vor (Geburtsort, Vater Klavierbauer; akt1_befunde.md, Abschnitt 7), ohne es zu nennen.
// Tunnel aus „sterne“.
=== sterne_ambrose ===
Sie stehen noch wie früher. Alles andere hat sich verändert: Lichter ohne Flamme, Wagen ohne Pferde. #sprecher:ambrose #stimmung:still
Wo ich geboren bin, saß ich nachts am Kai. Mein Vater baute Klaviere und lieferte sie flussauf aus. #sprecher:ambrose #stimmung:nachdenklich
Er kam spät. #sprecher:ambrose #stimmung:nachdenklich
Ich sah hinauf und dachte, ich würde einmal so bekannt wie einer von denen. Einer mit Namen. #sprecher:ambrose #stimmung:nachdenklich
{okaforGetroffen:Eine Fußnote. Sechs Wörter.|Kein Stern trägt meinen Namen. Nicht einmal eine Zeitung.} #sprecher:ambrose #stimmung:still #pause:2
// Befund des Autors 30.11.2026: „Antworten kannst du ihm nicht“ widersprach den Gedankenantworten
// (Blickpunkte, ambrose-blick.ink). Laut nicht, vor den anderen; in Gedanken schon (`#gedanke`).
Laut antworten kannst du ihm nicht, nicht vor den anderen. In Gedanken schon. #sprecher:erzaehler
* [Ich kenne deinen Namen. Das ist schon einer. #gedanke]
    Er sieht lange hinauf. #sprecher:erzaehler
    Ein Kind unter diesem Himmel kennt ihn. Vielleicht genügt das. #sprecher:ambrose #stimmung:still
* [Die Hand auf dem Brett lassen]
* [Nach oben sehen]
- ->->

=== fund_schluessel ===
// Übergreifender Fund E4.2 (Bibel, Szene 23): Auflösung in Riverton bei Mrs. Albescu (Szene 33).
// gefundenSchluessel setzt die Hülle bei gibFund (regeln/dialogvariablen.ts). Runde 11 (VC84,
// VC85, Roman Kapitel 14): Rosa sagt es einfach, Ambrose schweigt.
{nachtImLesesaal and tageszeit == "morgen": Am Morgen liegt Nebel auf dem Bach. Irgendwo surrt eine Angelschnur. #sprecher:erzaehler #klang:angelschnur}
// Plausibilität Akt 1 (11.12.2026): erst der Anlass (etwas blitzt), dann das Bücken; Rosa sagt, warum er niemandem fehlt.
Im Schilf neben dem Steg blitzt etwas, wo das Wasser die Halme bewegt. Du bückst dich: ein großer Schlüssel mit einem runden Griff, rostig bis auf eine blanke Stelle. #sprecher:erzaehler
// Ohne Rosa (nachts, im Waschsalon) hebt {held} den Schlüssel allein auf (S2, 23.12.2026).
{rosaAmBach():
    // Spieltest 8.12.2026 abends (streng-akt1-101-143, Nr. 5): Rosa steht auf dem Steg, ohne Angel im Bild.
    {not rosaGetroffen: Am Ende des Stegs steht eine Frau mit Strohhut, die Angel im Halter neben sich, und sieht aufs Wasser. Sie dreht sich nicht um. #sprecher:erzaehler}
    Den hat ein Angler verloren. Vor zwei Jahren schon. Er ist nie wiedergekommen. #sprecher:rosa #stimmung:nachdenklich #schwenk:rosa
    Nimm ihn mit. Vielleicht findest du das Schloss. #sprecher:rosa #stimmung:laechelt
}
~ gibFund("schluessel")
-> END

=== steg_alltag ===
{
- nadelCedarCreek > 0:
    Der Steg liegt still. Von der Haltestelle fahren die Busse zurück nach Maple Falls. #sprecher:erzaehler
- (siegeCedarCreekDexPartie > 0 or remisCedarCreekDexPartie > 0) and not maeEingeladen and not nachtImLesesaal:
    // Pfeillücke (24.12.2026): Die Nacht am Steg beginnt erst nach Maes Einladung in der Bibliothek.
    Der Bach glitzert unter dem Steg. #sprecher:erzaehler
    Das Mädchen mit den Mattbildern sucht dich, Lehrling. Drüben, bei den Büchern. #sprecher:ambrose #stimmung:laechelt
- else:
    Der Bach glitzert unter dem Steg. {sternennachtGesehen:Hier habt ihr elf Sternschnuppen gezählt.|Hier sieht man abends bestimmt gut die Sterne.} #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Rosa

=== rosa ===
{not amplatz: -> rosa_unterwegs}
{
- not ankunftCedarCreekGesehen: -> ankunft
- not rosaGetroffen: -> rosa_erstes_treffen
- ausgangCedarCreekRosaDuell == "" or ausgangCedarCreekRosaDuell == "abgebrochen": -> rosa_angebot
- ausgangCedarCreekRosaDuell == "remis": -> rosa_nach_remis
- ausgangCedarCreekRosaDuell == "niederlage": -> rosa_nach_niederlage
- else: -> rosa_nach_sieg
}

=== rosa_erstes_treffen ===
~ rosaGetroffen = true
{gefundenSchluessel:Die Frau mit dem Strohhut dreht sich jetzt doch um. Aus ihrer Westentasche zieht sie ein kleines Brett mit Magnetfiguren.|Am Ende des Stegs steht eine Frau mit Strohhut. Aus ihrer Westentasche zieht sie ein kleines Brett mit Magnetfiguren.} #sprecher:erzaehler
Ruhig, ruhig. Der Fisch merkt, wenn du zappelst. #sprecher:rosa #stimmung:laechelt
Der Gegner auch. Ich bin Rosa. #sprecher:rosa #stimmung:laechelt
-> rosa_angebot

=== rosa_angebot ===
Ich stell dir was hin. Du hast Weiß und darfst angreifen. #sprecher:rosa #stimmung:laechelt
Zehn Züge. Nicht zappeln. #sprecher:rosa #stimmung:laechelt
* [„Abgemacht.“]
    -> rosa_duell
* [„Nicht jetzt.“]
    Die Fische warten. Ich auch. #sprecher:rosa #stimmung:laechelt
    -> END

=== rosa_duell ===
~ beginnePartie("cedarCreek.rosaDuell")
// textgegenstand (9.12.2026, handlung_ort): kein Tisch auf der Karte; die Partie zeigt das Brett.
Rosa klappt das Magnetbrett auf und hält es dir hin. Die Figuren klicken auf ihre Felder. #sprecher:erzaehler
-> END

=== rosa_nach_sieg ===
Nicht gezappelt. Gut. #sprecher:rosa #stimmung:laechelt
Noch eine Runde, während die Fische schlafen? #sprecher:rosa #stimmung:laechelt
{ambroseDa():
    Ruhige Hände, ruhiger Kopf. Das hatte ich in deinem Alter nicht. #sprecher:ambrose #stimmung:laechelt
}
+ [„Noch eine.“]
    -> rosa_duell
+ [„Nicht jetzt.“]
    -> END

=== rosa_nach_niederlage ===
Gezappelt. Der Vorteil ist weggeschwommen – noch mal? #sprecher:rosa #stimmung:laechelt
Ruhig, ruhig. Der König läuft nicht weg. #sprecher:rosa #stimmung:laechelt
+ [„Revanche.“]
    -> rosa_duell
+ [„Nicht jetzt.“]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in rosa_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== rosa_nach_remis ===
Gehalten, aber nicht ausgebaut. Remis – noch mal? #sprecher:rosa #stimmung:laechelt
+ [„Revanche.“]
    -> rosa_duell
+ [„Nicht jetzt.“]
    -> END

// ---------------------------------------------------------------- Victor

=== victor ===
{
- not ankunftCedarCreekGesehen: -> ankunft
- not victorCedarCreekGesehen: -> victor_tablet
- else: -> victor_alltag
}

=== victor_tablet ===
// Runde 11 (VC74 bis VC76, Roman Kapitel 13): erst sieht man ihn verlieren, dann kommt die Frage;
// der Riss ist eine gemessene Stille von drei Sekunden (#pause:3). Victor durchgehend kalt; die
// Porträtfassung „Riss“ für genau eine Zeile gibt es noch nicht (bis dahin muede). Klang: Stillen
// S18 und S19 (21_Klangplan.md), Victors Thema beim Gehen.
An der Haltestelle steht jemand. Gerade, die Füße nebeneinander, das Tablet in beiden Händen. #sprecher:erzaehler #musik:aus #schwenk:victor
Das Plakat hängt über {rv_ihm}. #sprecher:erzaehler
{rv_Er} zieht. Das Programm antwortet sofort. #sprecher:erzaehler #klang:tablet
Ein leises Klicken, wie ein Fingernagel auf Glas. #sprecher:erzaehler
* [„Spielst du gegen das Ding?“]
    Ich trainiere. Mein Vater ist im Rathaus. #sprecher:victor #stimmung:kalt
    Der Bezirk hat drei Bibliotheken. Er will alle drei. #sprecher:victor #stimmung:kalt
    Für Bildschirme. Es ist effizienter. #sprecher:victor #stimmung:kalt
* [Leise weitergehen]
    {rv_Er} sieht nicht auf. Klick. #sprecher:erzaehler #klang:tablet
    -> END
- Auf dem Bildschirm geht es sehr schnell und sehr genau. {rv_Er} verliert. #sprecher:erzaehler
Langsam, Zug um Zug, gegen etwas, das nie zögert. #sprecher:erzaehler
* [„Gewinnst du manchmal?“]
    Remis. Einmal im Monat. #sprecher:victor #stimmung:kalt
    Mein Vater sagt, ein Remis gegen Schwächere ist eine Niederlage. Gegen das hier ist es ein Erfolg. #sprecher:victor #stimmung:bitter
* [Gehen]
    -> END
- {rv_Er} tippt auf „Neue Partie“. #sprecher:erzaehler
* [„Macht dir das eigentlich Spaß?“]
    ~ victorCedarCreekGesehen = true
    {rv_Sein}e Hand bleibt über dem Bildschirm stehen. #sprecher:erzaehler #geraeusch:aus #pause:3
    Das ist keine Frage, die man beim Training stellt. #sprecher:victor #stimmung:muede
    {rv_Er} zieht. Das Programm antwortet. #sprecher:erzaehler #klang:tablet
    Aber {rv_er} hat drei Sekunden gebraucht. Du hast mitgezählt. #sprecher:erzaehler
    -> victor_weg
* [Gehen]
    -> END

=== victor_weg ===
Erst als {rv_er} wieder auf das Tablet sieht, hörst du Ambrose wieder. #sprecher:erzaehler #musik:victor
{rv_Er} hält den Kopf wie er. Ein wenig schief – wenn er rechnet. #sprecher:ambrose #stimmung:nachdenklich
* [„Wie wer?“]
    Keine Antwort. #sprecher:erzaehler #pause:2
* [Nichts sagen]
- -> END

=== victor_alltag ===
{rivale} spielt weiter auf {rv_sein}em Tablet. {rv_Er} sieht nicht auf. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Rückfahrt

// Geht Juno gerade mit {held}? Bis Riverton über `begleiter`, danach wie in orte.json (cedarCreek.begleiter).
// Wer mitgeht, steigt sichtbar mit ein (Befund des Autors, 22.12.2026).
=== function junoDabei() ===
~ return begleiter == "juno" or (endeAkt1Gesehen and not arenaGesehen and not abschiedGesehen and (not junoHeimGesehen or highwayAufbruchGesehen or ankunftSummitGesehen))

// Bahnsteig (Hauptchat, 22.12.2026): Von Riverton fährt der Zug hierher, jetzt auch zurück, sobald
// man einmal dort war (orte.json zugRiverton); der erste Weg bleibt zu Fuß. Der Text behauptet keinen Zug im Bild.
=== zug_riverton ===
Am Fahrplan: Cedar Creek bis Riverton. Der nächste Zug kommt gleich. #sprecher:erzaehler
* [Nach Riverton fahren]
    {junoDabei():Ihr steigt|Du steigst} ein, und der Zug ruckelt los. Unterwegs fängt es an zu regnen. Draußen ziehen Zedern, der Bahndamm und Felder vorbei. #sprecher:erzaehler #szenenbild:zugRegen
    ~ reise("riverton.aussen", "bahnhof")
    -> END
* [Noch bleiben]
    -> END

=== bus_zurueck ===
{
- not ankunftCedarCreekGesehen: -> ankunft
- nachtImLesesaal and not teamAngekommen and not endeAkt1Gesehen: -> team_kommt
- endeAkt1Gesehen:
    // Spieltest 8.12.2026 abends (Nr. 3, 32): „golden vom Abendlicht“ zeigte das Bild nicht.
// Feste Busse (19.12.2026): Nach Akt 1 steht kein Bus mehr in der Busbucht; er kommt, wenn du fährst.
Auf dem Fahrplan steht Maple Falls. Der Bus kommt, sobald jemand mitwill. #sprecher:erzaehler
- nadelCedarCreek > 0:
    // Plausibilität Akt 1 (11.12.2026): Warum der Bus vor sieben nach Maple Falls fährt.
    Um sieben fährt der Bus das Team zurück. Vorher muss Mr. Kettering ohnehin nach Maple Falls zum Tanken; wer will, fährt mit. #sprecher:erzaehler
- else:
    // Lektorat der Lesefassung, 17.11.2026: nicht mehr „fährt jede Stunde“; in Maple Falls hängt der
    // Zettel „Mr. Kettering fährt nach Cedar Creek nur samstags“, deshalb gehen die beiden zu Fuß.
    Die Haltestelle von Cedar Creek. {teamAngekommen:Das Auswärtsspiel läuft noch.|Morgen ist der Clubkampf.} #sprecher:erzaehler
    // Lektorat Akt 1, 17.11.2026: Am Freitag steht Mr. Kettering schon hier, obwohl er „nur samstags“
    // nach Cedar Creek fährt. Er wohnt im Ort; die Fahrt hinüber am Freitag ist seine Leerfahrt.
    {teamAngekommen: Mr. Kettering muss ohnehin nach Maple Falls zum Tanken. Um sieben holt er das Team wieder ab. #sprecher:erzaehler}
    {not teamAngekommen: Mr. Kettering wohnt hier. Heute fährt er den Bus leer nach Maple Falls, morgen früh bringt er das Team. #sprecher:erzaehler}
}
// Lektorat 19.11.2026: Nach dem Gespräch mit Kettering zurück zu den Wahlen, ohne die Einleitung.
// Lektorat 20.11.2026 (Story-Bibel, Ablauf Akt 1: „Der Bus … bleibt für die Rückfahrt“): Die
// Vorhut schläft erst im Lesesaal; vorher fährt der Bus ohne {held}.
{not nachtImLesesaal and not endeAkt1Gesehen: Du fährst noch nicht mit. Ihr seid die Vorhut. #sprecher:erzaehler}
- (wahl)
+ {nachtImLesesaal or endeAkt1Gesehen} [Nach Maple Falls fahren]
    // Bus in Cedar Creek (19.12.2026): Nach der Ankunft des Teams steht der Bus schon in der Busbucht
    // (Route „bus“ mit `steht` in der Samstagsfassung); dann fährt er nicht noch einmal an.
    {
    - teamAngekommen and not endeAkt1Gesehen:
        Der Bus steht noch in der Busbucht. Mr. Kettering öffnet dir die Tür. #sprecher:erzaehler #schwenk:37,27
    - else:
        Der Bus fährt an die Haltestelle. #sprecher:erzaehler #schwenk:37,27 #fahrzeug:bus>ankunft
    }
    {
    - junoDabei():
        Ihr steigt ein. #sprecher:erzaehler #schwenk:37,27 #fahrzeug:bus>abfahrt:held,juno,mutter,kettering
    - else:
        Du steigst ein. #sprecher:erzaehler #schwenk:37,27 #fahrzeug:bus>abfahrt:held,kettering
    }
    Der Bus rollt die Landstraße entlang. Hinter dir werden die Zedern kleiner. #sprecher:erzaehler #szenenbild:busfahrtZedern
    {reisenZuDritt:
        ~ reisenZuDritt = false
        ~ mamaHeimgefahren = true
        In Maple Falls geht Mama schon mal aufschließen, und Juno rennt hinüber zum Haus mit dem roten Dach. #sprecher:erzaehler
    }
    ~ reise("mapleFalls.park", "bushaltestelle")
    -> END
+ [Mit dem Busfahrer reden]
    -> kettering
+ [Noch bleiben]
    -> END

// ---------------------------------------------------------------- Ankunft zu Fuß (W5)
// Ankunft über den Flussweg: dieselbe Szene wie „ankunft“ (Runde 11, VC30).

// Anwesenheit (25.11.2026): Die Ankunft lief am Ende des Flusswegs, also auf dessen Karte, und
// erzählte schon die Zwillinge auf der Bibliothekstreppe. Jetzt spielt sie beim Betreten von Cedar
// Creek (Eingang der Karte cedarCreek.aussen, orte.json), wo die Zwillinge stehen.
=== ankunft_zu_fuss ===
Der Flussweg endet. Vor dir liegt die Hauptstraße von Cedar Creek. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Zedernpfad nach Maple Falls
// Übergang „zedernpfad“ (orte.json, wenn: nadelCedarCreek): Der Pfad ist bis zur zweiten Nadel
// gesperrt, wie auf der Seite des Parks (maple-falls-park.stamm_s2, Kartengutachten Akt 1).

=== zedernpfad_zu ===
{nadelCedarCreek >= 1:
    -> END
- else:
    Der Pfad führt zwischen die Zedern, Richtung Maple Falls. Nach ein paar Schritten liegt ein umgestürzter Stamm quer über dem Weg. #sprecher:erzaehler
    Von dieser Seite kommst du nicht hinüber. Mit dem Bus geht es schneller. #sprecher:erzaehler
    -> END
}

// ---------------------------------------------------------------- Aufbruch nach Riverton (Akt 2)
// Übergang „zedernwald“ am Steg (orte.json, wenn: endeAkt1Gesehen): läuft vor dem Wechsel auf
// die Route wegCedarRiverton. Erstes Mal: Szene 26 der Bibel (akt2.aufbruch); die Quest
// riverton.parkclub beginnt danach mit dem Betreten des Zedernwalds.

=== zedernwald ===
{
- not endeAkt1Gesehen:
    Ein schmaler Waldweg führt zwischen die Zedern, weit weg von hier. Heute hast du in Cedar Creek zu tun. #sprecher:erzaehler
    -> END
- aufbruchRivertonGesehen:
    Der Waldweg nach Riverton.{junoDabei(): Juno läuft schon ein Stück voraus.} #sprecher:erzaehler
    -> END
}
// Runde 11 (Roman, Kapitel 17, Szene 26): Oktober; Juno zeigt jeden Tag dasselbe Foto (die Reihe
// Bildschirmtische, wie im Bus am Ende von Akt 1); Coach Delgado hat eine Sitzung im Schulamt und
// sieht dabei zum Bildschirm; Mama fragt weniger. Den Baumwitz sagt Ambrose nur hier (nicht mehr bei
// der Ankunft in Akt 1). Musik: das Klavier von Cedar Creek mit gehendem Bass (Klangplan Akt 2).
~ aufbruchRivertonGesehen = true
// Zeitereignisse (20.12.2026): Die Wochen bis Oktober erzählt jetzt das Ende von Akt 1 (ende_akt1_bus);
// hier steht {held} schon in Cedar Creek, Juno ist Begleiterin (orte.json cedarCreek.begleiter).
Juno hält dir ihr Handy hin. Dasselbe Foto wie im Bus: eine Wiese, eine Reihe Tische mit Bildschirmen. #sprecher:erzaehler
Sie zeigt es dir jeden Tag. Als könnte es sich ändern, wenn man es oft genug ansieht. #sprecher:erzaehler
Wir müssen hin. Bevor es weg ist. #sprecher:juno #stimmung:ueberrascht #schwenk:juno
* [„Was weg ist?“]
    Weiß ich nicht. Das, was vorher da war. #sprecher:juno #stimmung:nachdenklich
* [Nicken]
- Coach Delgado kann nicht mit. Sitzung im Schulamt. #sprecher:erzaehler #schwenk:held
// Spieltest 8.12.2026 abends (Bündel E, 141): {held} war nicht dabei, also erzählt es Juno.
Juno sagt, der Coach habe dabei zum Bildschirm auf ihrem Pult gesehen. #sprecher:erzaehler
Auf dem Handy eine Nachricht von Mama: „Riverton. Mit dem Zug zurück, vor dem Dunkelwerden.“ #sprecher:erzaehler
Sie hat nicht gefragt, warum. Sie fragt in letzter Zeit weniger. #sprecher:erzaehler
* [„Dann los. Zu Fuß durch den Wald.“]
    Zu Fuß! Zurück nehmen wir den Zug. #sprecher:juno #stimmung:froh
    Abenteuer mit Rückfahrkarte. #sprecher:juno #stimmung:froh
* [„Und wenn wir zu spät sind?“]
    Dann sehen wir wenigstens, was da jetzt steht. Und ich schreib es auf. #sprecher:juno #stimmung:laechelt
- Bäume, die älter sind als ich. Endlich jemand in meinem Alter. #sprecher:ambrose #stimmung:lacht
-> END

// ================================================================ Runde 11: Roman, Kapitel 10
// Geänderter Ablauf (docs/spiel/roman/akt1_teil3.md, „Neu gegenüber der Story-Bibel“): {held}
// und Juno kommen am Freitag zu Fuß an, schlafen im Lesesaal, das Team kommt am Samstag mit dem
// Bus. Der Bus bleibt für die Rückfahrt und zum Hin- und Herfahren. Die Turmuhr schlägt bei der
// Ankunft (Klang turmuhr, neu; Dokument 21 ordnet ihn zu); die Ankunft selbst steht im Knoten
// „ankunft“ oben. Stimmung: still, dann forschend.

// Anwesenheit (25.11.2026): Coach und Sam stehen an der Haltestelle, solange das Team noch nicht
// angekommen ist (cedarCreek.coachCedar, samCedar); teamAngekommen erst am Ende, sonst verschwänden
// sie mitten im Gespräch, und am Schluss gehen sie zur Bibliothek.
=== team_kommt ===
// Spieltest Akt 1 (7.12.2026, Bündel 4): Der Clubkampf wartet jetzt auf das Team
// (cedar-creek-bibliothek.okafor_wartet_team), und nach dem Ende von Akt 1 kommt der Bus nicht mehr
// (Bedingungen an plakat, bus_zurueck, kettering und an coachCedar, samCedar in orte.json). Vorher
// kam der Coach „Stunden zu spät“, nachdem {held} schon nach Hause gefahren war. Die Uhr steht nach
// der Nacht im Lesesaal (cedar-creek-bibliothek.lesesaal_morgen) schon am Morgen; `#uhr:morgen` hier
// nur für Stände, die vor dieser Szene gespeichert wurden.
// Befund des Autors zu 0.4.2 (19.12.2026): Coach, Sam und Mr. Kettering standen schon an der Haltestelle,
// bevor der Bus kam. Jetzt warten sie unsichtbar (orte.json auftritt.wartet) und steigen aus dem Bus aus;
// Mr. Kettering geht danach an seinen Platz an der Haltestelle.
Von der Straße her hörst du den Bus aus Maple Falls, er rollt gerade an die Haltestelle. #sprecher:erzaehler #schwenk:37,27 #klang:bus #uhr:morgen #fahrzeug:bus>ankunft>aus:kettering,coachCedar,samCedar
Dann ein Pfiff auf zwei Fingern. #sprecher:erzaehler #klang:pfiff_finger #gehe:coachCedar>held;samCedar>held;kettering>40,28>nebenbei
Morgen, Vorhut! Steht die Bibliothek noch? #sprecher:coachDelgado #stimmung:laechelt
Ich hab im Bus geschlafen. Mit dem Kopf auf dem Schachkoffer, der ist hart. #sprecher:sam #stimmung:laechelt
* {sternennachtGesehen} [„Wir haben elf Sternschnuppen gesehen.“]
    Elf? Und ich hab geschlafen – typisch. #sprecher:sam #stimmung:ueberrascht
* [„Wir haben in Schlafsäcken geschlafen. Zwischen den Regalen.“]
    Zwischen Büchern? Da wär ich nie eingeschlafen. #sprecher:sam #stimmung:lacht
    Doch. Wär ich. #sprecher:sam #stimmung:lacht
- Clubkampf am Vormittag. Bis dahin: Kopf frei, Figuren sortiert. #sprecher:coachDelgado #stimmung:froh #klang:pfiff
Der Bus wartet bis heute Abend. Mr. Kettering fährt uns zurück. #sprecher:coachDelgado #stimmung:neutral
~ teamAngekommen = true
// Gehdauer (gehdauer.py, 3.12.2026): Der Weg zur Bibliothekstür ist bis zu 32 Felder lang; als letzte
// Zeile wartet der Dialog nicht darauf, der Held kann gleich weitergehen.
Der Coach und Sam gehen voraus zur Bibliothek. #sprecher:erzaehler #gehe:coachCedar>bibliothekTuer>nebenbei;samCedar>bibliothekTuer>nebenbei
-> END

// ---------------------------------------------------------------- Mr. Kettering, der Busfahrer
// Kleine Geschichte (Dokument 20, Cedar Creek). Stufen wie auf dem Weg: A bis zur Nadel von Cedar
// Creek, B danach bis zur Nadel von Riverton, C in Akt 2, D nach Akt 2 (nadelIronwood). Spricht
// mit eigener Kennung „kettering“ (noch ohne Porträt). Einstieg: Wahl in bus_zurueck.

=== kettering ===
{not amplatz: -> kettering_unterwegs}
// Lektorat der Lesefassung, 17.11.2026: Am Samstagmorgen kommt zuerst der Bus mit dem Team. Sonst las
// Mr. Kettering an der Haltestelle Zeitung, und gleich darauf klapperte sein Bus erst heran.
{nachtImLesesaal and not teamAngekommen and not endeAkt1Gesehen: -> team_kommt}
{saeckeBriefe and not briefKetteringZugestellt: -> kettering_brief}
{
- nadelIronwood > 0: -> kettering_d
- nadelRiverton > 0: -> kettering_c
- nadelCedarCreek > 0: -> kettering_b
- else: -> kettering_a
}

// Abenteuer 4 (docs/spiel/34_Nach_dem_Abspann.md): Der Brief aus Mr. Teagues Postsack ging an
// Amos Kettering, den Landvermesser, der die Strecke abgesteckt hat. Er wusste schon: „Fährt doch.“

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Mr. Kettering macht mittags Pause auf der
// Stammbank am Platz und liest nachmittags eine Viertelstunde Zeitung in der Bibliothek. Seine
// Story-Momente (Team kommt, Brief) halten ihn mit fest_wenn an der Haltestelle.
=== kettering_unterwegs ===
{hierKarte == "cedarCreek.bibliothek":Mr. Kettering steht im Lesesaal und liest die Zeitung von hinten nach vorn.|Mr. Kettering steht neben der Baumstammbank auf der Wiese und isst ein Brot aus Butterbrotpapier.} #sprecher:erzaehler
{hierKarte == "cedarCreek.bibliothek":Zehn Minuten Zeitung. Die Strecke kenne ich auswendig, die Nachrichten nicht.|Mittagspause. Auch ein Busfahrer muss mal essen.} #sprecher:kettering #stimmung:laechelt
-> END

=== kettering_brief ===
~ briefKetteringZugestellt = true
Du hältst Mr. Kettering den Brief hin. Er liest die Adresse zweimal. #sprecher:erzaehler #gehe:held>kettering
„An Mr. Amos Kettering, Landvermesser, Cedar Creek.“ Das ist mein Urgroßvater. Der hat die Strecke abgesteckt, Pflock für Pflock. #sprecher:kettering #stimmung:ueberrascht
Da hatten die Kurven noch keine Namen. #sprecher:kettering #stimmung:laechelt
Er liest, und beim letzten Satz lacht er, laut und lange. #sprecher:erzaehler
„Die Herren von der Bahn sagen, auf dieser Strecke fährt nie ein Wagen. Ich sage: Fährt doch.“ #sprecher:kettering #stimmung:lacht
Hundertsechzig Jahre, und er hatte recht. Der kommt neben den Fahrplan. #sprecher:kettering #stimmung:froh
Sag dem Mann im Museum, die Linie fährt noch. #sprecher:kettering #stimmung:laechelt
-> bus_zurueck.wahl

=== kettering_a ===
{ketteringAGesehen:
    Na, viertes Brett? Ich stehe hier, falls du was brauchst. #sprecher:kettering #stimmung:laechelt #gehe:held>kettering
- else:
    ~ ketteringAGesehen = true
    Der Busfahrer streicht sich über den grauen Schnurrbart. #sprecher:erzaehler #gehe:held>kettering
    Einunddreißig Jahre fahr ich diese Strecke. Jede Kurve hat einen Namen. #sprecher:kettering #stimmung:laechelt
    Die meisten hab ich vergeben. #sprecher:kettering #stimmung:laechelt
}
+ [„Welche Kurve ist die schönste?“]
    Die Witwe. Nach der sieht man den Wasserfall. #sprecher:kettering #stimmung:laechelt
+ [„Wird es nicht langweilig?“]
    Die Kurven sind dieselben. Die Leute nicht. #sprecher:kettering #stimmung:laechelt
- -> bus_zurueck.wahl

=== kettering_b ===
{ketteringBGesehen:
    Geprüft wird immer noch. Gefahren auch. #sprecher:kettering #stimmung:laechelt #gehe:held>kettering
    -> bus_zurueck.wahl
}
~ ketteringBGesehen = true
Die Linie wird geprüft, haben sie gesagt. Was es da zu prüfen gibt, weiß ich nicht. #sprecher:kettering #stimmung:nachdenklich #gehe:held>kettering
Er sieht die Straße hinunter. #sprecher:erzaehler
Ich fahr sie jedenfalls, solange sie mich lassen. #sprecher:kettering #stimmung:nachdenklich
-> bus_zurueck.wahl

=== kettering_c ===
An der Haltestelle hängt ein neuer Fahrplan. Die Spalten sind kürzer als früher. #sprecher:erzaehler #gehe:held>kettering
Mr. Kettering sieht hinüber und sagt nichts. Er nickt dir zu und steckt die Hände in die Taschen. #sprecher:erzaehler
-> bus_zurueck.wahl

=== kettering_d ===
Der neue Fahrplan ist überklebt. Darauf steht mit Kugelschreiber: „Fährt doch.“ #sprecher:erzaehler #gehe:held>kettering
Einunddreißig Jahre. Und ein paar Monate, wer zählt mit? #sprecher:kettering #stimmung:laechelt
{ambroseDa():
    Ein Mann, der seine Strecke nicht hergibt. Er hätte auch Postkutschen gefahren. #sprecher:ambrose #stimmung:laechelt
}
-> bus_zurueck.wahl

// ================================================================ Runde 11: Roman, Kapitel 11
// Kleine Geschichte der Zwillinge Ivy und Jonah Pell (Dokument 20, Cedar Creek), draußen auf der
// Bibliothek, auf dem Gehweg gegenüber (Spieltest 8.12.2026 abends: nicht auf der Treppe): A bis zur
// Nadel von Cedar Creek, B danach bis zur Nadel von Riverton. Ab Stufe C sitzen sie drinnen
// (cedar-creek-bibliothek.zwillinge). Kennungen ivy und jonah.

=== zwillinge ===
{not amplatz: -> zwillinge_unterwegs}
{zwillingeStreitOffen and nadelCedarCreek == 0: -> zwillinge_streit}
{
- nadelRiverton > 0:
    Die Zwillinge flüstern miteinander und winken dich weiter. Heute ist ein Geheimnis dran, kein Schach. #sprecher:erzaehler
    -> END
- nadelCedarCreek > 0: -> zwillinge_b
- else: -> zwillinge_a
}

// Erste Begegnung, im Vorbeigehen gegenüber der Bibliothek (bis zum 23.12.2026 Teil der Ankunft).
=== zwillinge_streit ===
~ zwillingeStreitOffen = false
Gegenüber der Bibliothek, auf dem Gehweg, stehen zwei Kinder mit demselben Gesicht, Figuren in den Händen und kein Brett dabei. #sprecher:erzaehler
Ich hab gewonnen! #sprecher:ivy #stimmung:laechelt
Du hast den Turm bewegt, als ich nicht geguckt hab! #sprecher:jonah #stimmung:bitter
Du guckst nie! #sprecher:ivy #stimmung:lacht
* [„Wer hat denn gewonnen?“]
    Beide zeigen auf sich. Dann aufeinander. #sprecher:erzaehler
* [Leise vorbeigehen]
    Sie verstummen und sehen euch nach. #sprecher:erzaehler
- -> END

=== zwillinge_a ===
{zwillingeAGesehen:
    Die Zwillinge halten sich wieder die Türme hin. Keiner hat gezogen. #sprecher:erzaehler
    Er guckt immer noch. #sprecher:ivy #stimmung:lacht
    -> zwillinge_klappbrett
}
~ zwillingeAGesehen = true
// Gutachten K1 (Nachtrag): Der Streit steht schon in zwillinge_streit; hier eine neue Runde.
Die Zwillinge stehen noch auf dem Gehweg. Jetzt hat jeder einen Turm in der Faust. #sprecher:erzaehler
Diesmal guck ich die ganze Zeit. #sprecher:jonah #stimmung:nachdenklich
Dann ziehst du ja nie! #sprecher:ivy #stimmung:lacht
* [„Wer hat denn gewonnen?“]
    Beide zeigen auf sich. Dann aufeinander. #sprecher:erzaehler
    Dann wieder auf sich. #sprecher:erzaehler
* [Leise vorbeigehen]
    Als du vorbeigehst, verstummen sie und sehen dir nach. #sprecher:erzaehler
    Zwei Türme und kein Brett. Daraus wird nie ein Ende. #sprecher:ambrose #stimmung:lacht
    -> END
- Zwei Türme und kein Brett. Daraus wird nie ein Ende. #sprecher:ambrose #stimmung:lacht
-> zwillinge_klappbrett

=== zwillinge_b ===
{zwillingeBGesehen:
    Ivy malt einen Strich auf den Zettel. Jonah malt daneben auch einen. #sprecher:erzaehler
    Dreizehn zu dreizehn, sagt Miss Ashby. Die kann zählen. #sprecher:ivy #stimmung:lacht
    -> zwillinge_klappbrett
}
~ zwillingeBGesehen = true
Die Zwillinge stehen wieder auf dem Gehweg. Ivy hat jetzt einen Zettel mit Strichen dabei. #sprecher:erzaehler
Miss Ashby aus der Bibliothek führt die Liste. Sie ist die Schiedsrichterin, die Liste hängt am Tresen. #sprecher:ivy #stimmung:laechelt
Dreizehn zu zwölf. Für mich. #sprecher:jonah #stimmung:laechelt
Für mich! #sprecher:ivy #stimmung:bitter
-> zwillinge_klappbrett

// ---------------------------------------------------------------- Räuberschach mit den Zwillingen
// Wunsch des Autors (27.12.2026): Die Varianten begegnen einem schon in Akt 1, freiwillig. Die beiden
// kennen es wie Priya aus dem Ferienlager Pinewood; zu ihrem Streit passt das Spiel, in dem gewinnt,
// wer alles verliert. Nur an ihrem Platz auf dem Gehweg. Begegnung cedarCreek.raeuberschach.

=== zwillinge_klappbrett ===
// Erst nach der ersten Clubnadel: Wer gewöhnliche Partien kennt, versteht, was hier andersherum ist.
{nadelMapleFalls < 1: -> END}
{raeuberVonZwillingen: -> zwillinge_raeuber_wieder}
Jonah holt ein kleines Klappbrett hervor. #sprecher:erzaehler #schwenk:jonah
Es gibt ein Spiel, da streiten wir nie. Da gewinnt, wer alles verliert. #sprecher:jonah #stimmung:laechelt
+ [„Wie geht das?“]
    -> zwillinge_raeuber_erstmals
+ [„Nicht jetzt.“]
    -> END

=== zwillinge_raeuber_wieder ===
Räuberschach? Ich verlier bestimmt wieder zuerst. Also gewinn ich. #sprecher:ivy #stimmung:lacht
+ [„Eine Runde.“]
    -> zwillinge_raeuber
+ [„Erklärt's mir noch einmal.“]
    -> zwillinge_raeuber_regel ->
    -> END
+ [„Nicht jetzt.“]
    -> END

=== zwillinge_raeuber_regel ===
Räuberschach. Hier gilt das Gegenteil von sonst: Wer zuerst keine Figur mehr hat, gewinnt. Und wenn du schlagen kannst, musst du. #sprecher:ivy #stimmung:froh #brett:raeuberschach
Der Läufer hier muss den Bauern nehmen, ob er will oder nicht. #sprecher:jonah #stimmung:laechelt #brett:raeuberschach
Schach gibt es nicht. Den König darfst du auch verschenken. #sprecher:ivy #stimmung:lacht
->->

=== zwillinge_raeuber_erstmals ===
{not varianteRaeuberschachGelernt:
    ~ lehreRaeuberschachOffen = true
}
~ varianteRaeuberschachGelernt = true
~ raeuberVonZwillingen = true
-> zwillinge_raeuber_regel ->
Das haben wir aus dem Ferienlager in Pinewood. #sprecher:jonah #stimmung:laechelt
{ambroseDa():
    Alles verschenken, um zu gewinnen. Zu meiner Zeit hieß das Leichtsinn. #sprecher:ambrose #stimmung:lacht
}
Spiel gegen mich! Jonah guckt, ob ich schummle. #sprecher:ivy #stimmung:froh
+ [„Eine Runde.“]
    -> zwillinge_raeuber
+ [„Nicht jetzt.“]
    Dann üben wir so lange verlieren. #sprecher:ivy #stimmung:lacht
    -> END

=== zwillinge_raeuber ===
{lehreRaeuberschachOffen: -> lehre_zwillinge}
~ beginnePartie("cedarCreek.raeuberschach")
Jonah klappt das Brett auf. Ivy zählt die Figuren, zur Sicherheit zweimal. #sprecher:erzaehler #schwenk:jonah
-> END

=== zwillinge_raeuber_danach ===
{lehrpartieGespielt: -> lehre_zwillinge_danach}
{ausgangCedarCreekRaeuberschach:
- "sieg":
    Du hast alles verloren. Also gewonnen! #sprecher:ivy #stimmung:ueberrascht
    Kein Strich für Ivy. #sprecher:jonah #stimmung:lacht
- "remis":
    Unentschieden. Keiner hat richtig verloren. #sprecher:jonah #stimmung:nachdenklich
- "abgebrochen":
    Wir spielen weiter, wenn du Zeit hast. #sprecher:ivy #stimmung:laechelt
- else:
    {endeCedarCreekRaeuberschach != "aufgabe":Alles weg! Ich hab gewonnen, und Jonah hat die ganze Zeit geguckt.|Aufgeben? Das ist nicht dasselbe wie verlieren!} #sprecher:ivy #stimmung:lacht
}
Noch eine? #sprecher:ivy #stimmung:laechelt
+ [„Noch eine.“]
    -> zwillinge_raeuber
+ [„Erklärt's mir noch einmal.“]
    -> zwillinge_raeuber_regel ->
    -> END
+ [„Nicht jetzt.“]
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt zwillinge zu manchen Stunden
// woanders hin (Ivy auf der Bank am Bach, Jonah daneben, nicht vor der Bibliothek);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== zwillinge_unterwegs ===
// Spieltest 8.12.2026 abends (streng-akt1-101-143, Nr. 12): Die Bank hat einen Platz; Jonah steht daneben.
{hierKarte == "cedarCreek.waschsalon":Die Zwillinge sitzen im Waschsalon auf der Wartebank und lesen zusammen ein Comicheft. Jeder hält eine Seite fest.|Die Zwillinge sind an der Bank am Bach. Ivy lässt die Beine baumeln, Jonah zählt Boote.} #sprecher:erzaehler
{hierKarte == "cedarCreek.waschsalon":Wir lesen um die Wette. Wer zuerst umblättern will, hat verloren.|Heute gewinnt keiner. Wir haben ausgemacht: unentschieden bis morgen.} #sprecher:ivy #stimmung:lacht
{hierKarte == "cedarCreek.waschsalon":Ich will umblättern.|Bis morgen früh.} #sprecher:jonah #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt rosa zu manchen Stunden
// woanders hin (Bank am Bach);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== rosa_unterwegs ===
{hierKarte == "cedarCreek.waschsalon":Rosa sitzt im Waschsalon auf der Wartebank und sieht der Trommel beim Drehen zu.|Rosa sitzt auf der Bank am Bach und sieht aufs dunkle Wasser.} #sprecher:erzaehler
Die Fische haben jetzt Pause. Ich auch. #sprecher:rosa #stimmung:laechelt
-> END

// Rosa sagt beim Schlüssel, wem er gehörte; nachts und im Waschsalon ist sie nicht am Bach (Tagesablauf).
=== function rosaAmBach() ===
~ return (stunde >= 5 and stunde < 10) or (stunde >= 12 and stunde < 23)

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)

// ---------------------------------------------------------------- Lehrpartie

=== lehre_zwillinge ===
Beim ersten Mal verlier ich extra langsam. Damit du siehst, wie es geht. Das kommt nicht auf die Liste. #sprecher:ivy #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreRaeuberschachOffen = false
    ~ beginneLehrpartie("cedarCreek.raeuberschach")
    -> END
+ [„Gleich richtig.“]
    ~ lehreRaeuberschachOffen = false
    ~ beginnePartie("cedarCreek.raeuberschach")
    -> END

=== lehre_zwillinge_danach ===
{lehrpartieAusgang:
- "sieg": Gewonnen! Genau so geht das. #sprecher:ivy #stimmung:froh
- "remis": Unentschieden. Das üben wir noch. #sprecher:ivy #stimmung:laechelt
- "abgebrochen":
    ~ lehreRaeuberschachOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:ivy #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Schon aufhören? Ich hatte noch gar nicht richtig verloren.|Oh. Ich wollte langsam verlieren. Jetzt hab ich gewonnen, aus Versehen.} #sprecher:ivy #stimmung:nachdenklich
}
Bereit für eine, die zählt? #sprecher:ivy #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("cedarCreek.raeuberschach")
    -> END
+ [„Nicht jetzt.“]
    -> END
