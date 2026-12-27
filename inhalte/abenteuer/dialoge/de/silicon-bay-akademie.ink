// Ort: Konzern-Akademie in Silicon Bay, Glasbüro mit Bildschirmbrettern (Akt 3). Figuren: Dr. Lin,
// Nova, Theo.
//
// Szenen der Story-Bibel (Abschnitt 20): 55 Die Akademie (akt3.akademie), 58 Aufgabenreihe
// (Runden siliconBay.reiheTheo, siliconBay.reiheNova), 59 Warum man im Club schweigt (S2), 60
// Clubkampf (Begegnung siliconBay.clubkampf), dazu Theos Geschenk (Tablet mit ZERO) und der Weg in
// den Serverraum nach den Spielberichten (Szene 56, Variable serverraumOffen für orte.json).
// Einstiege wie in orte.json: lin, nova, theo, serverraum_zu. Die Hauptquest siliconBay.akademie
// wartet auf den Knoten „lin“; deshalb steht dort vor dem Verzweigen eine Zeile.
//
// Runde 11 (13.11.2026): Dr. Lin, Theo und Nova nach dem Roman (roman/akt3_teil1.md, Kapitel 32):
// Lins drei Fragen, Theos Kurve („menschlich“), ZERO spielt in zwölf Sekunden, Ambrose gebannt.
// Klang nach 21_Klangplan.md (zero, ambrose.gebannt). „Später“ nur in Akt 1, hier „Nicht jetzt.“.
// Kapitel 33: Ambrose verbietet das „Hm“ im Club, nach dem Sieg sagt Dr. Lin einmal „Sie“ und
// schaltet den Tisch aus (abschaltton, dann Stille S48); im Clubkampf ein Moment bei Zug 15.
//
// Variablen: reiheTheoBestanden, reiheNovaBestanden, siliconBayAuswertungBestanden,
// ausgangSiliconBayClubkampf und nadelSiliconBay setzt die Hülle (R42); ohrempfaengerGefunden setzt
// silicon-bay-serverraum.ink, zeroTabletGeschenkt merkt Theos Geschenk. clubkampfSiliconBayBesprochen und clubkampfSiliconBayNadel wie in Riverton.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
EXTERNAL gibKarte(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreAtomschachOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
// Partie gegen Theo nach der Reihe (Wunsch des Autors 14.12.2026), Rückmeldung in clubpartien.ink.
// Partie gegen Nova nach der Reihe (Wunsch des Autors 14.12.2026), Rückmeldung in clubpartien.ink.
VAR serieSiliconBayClubkampf = 0
VAR zuegeSiliconBayClubkampf = 0
VAR versoehnungGesehen = false
VAR ambroseSprichtWieder = false
VAR tiefpunktGesehen = false
VAR ausgangSiliconBayNovaPartie = ""
VAR siegeSiliconBayNovaPartie = 0
VAR ausgangSiliconBayTheoPartie = ""
VAR siegeSiliconBayTheoPartie = 0
VAR rivalin = false
VAR novaGesehen = false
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
VAR linGetroffen = false
VAR theoGetroffen = false
VAR varianteAtomschachGelernt = false
// Aus cedar-creek-bibliothek.ink (27.12.2026): Dex hat es {held} schon beigebracht.
VAR atomVonDex = false
VAR theoAtomErzaehlt = false
VAR ausgangSiliconBayAtomschach = ""
VAR endeSiliconBayAtomschach = ""
VAR novaGetroffen = false
VAR schweigenErklaert = false
VAR serverraumOffen = false
VAR reiheTheoBestanden = false
VAR reiheNovaBestanden = false
VAR siliconBayAuswertungBestanden = false
// Setzt silicon-bay-lobby.ink, wenn {rivale} sagt, dass Theo den Weg zu den Rohdaten kennt.
VAR victorFalschGesagt = false
VAR ohrempfaengerGefunden = false
VAR zeroTabletGeschenkt = false
VAR ausgangSiliconBayClubkampf = ""
VAR nadelSiliconBay = 0
VAR clubkampfSiliconBayBesprochen = false
VAR clubkampfSiliconBayNadel = 0
VAR dashKarteGegeben = false
// Lernkarten aus den Lektionen (RO11, 15.11.2026): Theo gibt nach seiner Reihe
// (Eröffnungsgrundsätze) den Zielkompass, Nova nach ihrer (Fallen) „Was droht?“. Die hatKarte…
// setzt die Hülle aus dem Besitz; wer eine Karte schon hat, bekommt keine zweite.
VAR lernkarteZielkompass = false
VAR lernkarteWasDroht = false
VAR hatKarteZielkompass = false
VAR hatKarteWasDroht = false
// Aus silicon-bay-aussen.ink (hotel_nacht), hier nur gelesen: der Hinweis aufs Hotel nach dem
// Clubkampf (der Spieler weiß aus dem Dialog, wohin; Wunsch des Autors, 19.11.2026).
VAR tabletNachtGesehen = false
// Läuft eine Revanche um eine bessere Nadel? Dann reagiert lin_nach_revanche auf den Ausgang.
VAR revancheSiliconBay = false
// Aus capital-arena-aussen.ink: Nach dem Abschied spricht Ambrose nicht mehr. Hier nur gelesen.
VAR abschiedGesehen = false
VAR epilogGesehen = false
// Die Figur hat den Helden angesprochen, nicht umgekehrt (App: regeln/ansprechen.ts, 25.11.2026).
VAR angesprochen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR tageszeit = "tag"
VAR amplatz = true
VAR reiheTheoFehlerfrei = false

// Nach dem Epilog ist Dr. Lin im Kellerclub, bis er geschafft ist (tagesablaeufe.json, fest_auf). Wer sie
// für eine Revanche hier sucht, erfährt beim Betreten einmal, wo sie ist (orte.json `eingang`).
VAR linZettelGesehen = false

=== lin_zettel ===
~ linZettelGesehen = true
Durch die Glaswand leuchten die Bildschirme, aber Dr. Lins Schreibtisch ist leer. #sprecher:erzaehler #schwenk:19,13
Auf dem Tisch liegt ein Zettel in ihrer Schrift: „Ich unterrichte unten am Hafen, im Laden mit dem Schild ‚Bald geöffnet‘. Revanchen später wieder hier. E. L.“ #sprecher:erzaehler #schwenk:held
-> END

// ---------------------------------------------------------------- Dr. Lin

=== lin ===
{not amplatz: -> lin_unterwegs}
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 12): beim Ansprechen von Dr. Lin steht der Held längst im Foyer, keine Tür im Bild.
{linGetroffen:{~Auf den Bildschirmbrettern laufen stumme Partien.|Dr. Lin räumt ein einziges Holzbrett auf ihrem Schreibtisch gerade.|Irgendwo summt ein Lüfter, sonst ist es still.}|In der Akademie ist es hell und kühl, irgendwo summt ein Lüfter.} #sprecher:erzaehler
{
- not linGetroffen: -> lin_erstes_treffen
- nadelSiliconBay > clubkampfSiliconBayNadel: -> lin_nach_sieg
- revancheSiliconBay: -> lin_nach_revanche
- clubkampfSiliconBayBesprochen: -> lin_alltag
- not (reiheTheoBestanden and reiheNovaBestanden and siegeSiliconBayTheoPartie > 0 and siegeSiliconBayNovaPartie > 0): -> lin_reihe_offen
- not schweigenErklaert: -> lin_schweigen
- nadelSiliconBay == 0 and ausgangSiliconBayClubkampf == "niederlage": -> lin_nach_niederlage
- else: -> lin_clubkampf
}

=== lin_erstes_treffen ===
~ linGetroffen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 13): der Saal hinter der Glaswand hat vier Tische mit je zwei Bildschirmen; Schwenk auf den Bildschirm an der Nordwand, damit der Saal im Bild ist.
Hinter der Glaswand ein heller Saal. Weiße Tische in zwei Reihen, auf jedem leuchten Bildschirme mit Schachbrettern. #sprecher:erzaehler #schwenk:sb5BildschirmC
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 13): nach dem Blick in den Saal zurück zum Helden.
Es riecht nach nichts. #sprecher:erzaehler #schwenk:held
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 14): Dr. Lin steht jetzt an ihrem Schreibtisch (Szene und Tagesablauf) und wendet sich dem Helden zu, statt auf ihn zuzukommen.
Die Frau am Schreibtisch dreht sich zu dir um. Sie sieht dir als Erste in dieser Stadt in die Augen. Auf ihrem Kittel: „Dr. E. Lin“. #sprecher:erzaehler #gehe:lin>held
Du bist das Kind mit den vier Nadeln. {rivale} hat von dir erzählt. #sprecher:lin #stimmung:froh
{rv_Er} erzählt sonst von niemandem. #sprecher:lin #stimmung:froh
* [„Vier. Fünf bald.“]
- Ich bringe hier Kindern Schach bei. Vierzig im Jahr. #sprecher:lin #stimmung:laechelt
Früher acht, in einem Keller mit Heizlüfter. #sprecher:lin #stimmung:laechelt
Die Bildschirme zeigen jedem sofort den Fehler. Kein Kind muss warten, bis ich Zeit habe. #sprecher:lin #stimmung:laechelt
Sie zögert. #sprecher:erzaehler #pause
Glaube ich. #sprecher:lin #stimmung:nachdenklich
Drei Ziele in der Eröffnung? Welches vergisst man am leichtesten? #sprecher:lin #stimmung:laechelt
* [„Zentrum, Entwicklung, König. Das dritte.“]
- Warum? #sprecher:lin #stimmung:nachdenklich
* [„Weil man gerade angreift.“]
- Sie lächelt. #sprecher:erzaehler
Wer hat dir das beigebracht? #sprecher:lin #stimmung:froh
* [„Eine Mathelehrerin, eine Bibliothekarin, ein Kurier, ein Kranführer. Und Mama.“]
- Und ich. #sprecher:ambrose #stimmung:traurig
Bevor du gegen mich spielst, fragen dich Theo und Nova ab. So ist es hier üblich. #sprecher:lin #stimmung:laechelt
-> END

=== lin_reihe_offen ===
{
- not reiheTheoBestanden:
    Theo zuerst. Er misst alles. #sprecher:lin #stimmung:laechelt
    Lass dich nicht verunsichern. #sprecher:lin #stimmung:laechelt
- siegeSiliconBayTheoPartie == 0:
    Theo will noch eine Partie gegen dich, bevor ich spiele. Er sitzt an seinem Bildschirm. #sprecher:lin #stimmung:laechelt
- not reiheNovaBestanden:
    Theo ist zufrieden. Jetzt Nova. #sprecher:lin #stimmung:laechelt
    Sie kennt jede Falle. #sprecher:lin #stimmung:laechelt
- else:
    Nova wartet noch auf eure Partie. Sie sitzt drüben am Ringlicht. #sprecher:lin #stimmung:laechelt
}
-> END

=== lin_schweigen ===
~ schweigenErklaert = true
Du hast die Reihe bestanden. Morgen Abend spielen wir. #sprecher:lin #stimmung:laechelt
// Spieltest Akt 3 (8.12.2026, Bündel A): „Heute Abend“ und gleich danach die Partie um 9 Uhr.
// Stundenbrücke (Plan zeitbruecken_09-12.md a2, lang, 9.12.2026): Die Stunden vergehen als Bildfolge.
// Befund 9 des Autors (10.12.2026): Auch der Zweig mit Dashs Karte springt sonst ohne Bild in den Abend.
// Rückfrage Hauptchat (23.12.2026): Mittags bestanden hieß „Heute Abend“, und danach begann der Vormittag
// am Food-Truck. Jetzt spielt Dr. Lin immer am nächsten Abend: Nacht im Hotel, Food-Truck um sieben.
-> lin_nacht ->
Früh am Morgen winkt dich Rosie zu ihrem Food-Truck, die Sonne steht noch tief über dem Wasser. Die Markise klemmt, und um zwölf kommt der Ansturm. Du trägst Kisten, bis sie offen ist. #sprecher:erzaehler #szenenbild:brueckeFoodtruckAufbau #uhr:7
Mittags steht der halbe Campus in der Schlange, Laptops unter dem Arm. Rosie reicht Tüten heraus, du kassierst. #sprecher:erzaehler #szenenbild:brueckeFoodtruckAndrang #uhr:13
{dashKarteGegeben: -> lin_schweigen_hm}
Am Abend ist die Akademie fast leer. Dr. Lin wartet an ihrem Schreibtisch. #sprecher:erzaehler #uhr:abend #szenenbild:aus
-> lin_clubkampf
=== lin_nacht ===
Für heute reicht es. Du schläfst im Hotel der Akademie, im zwölften Stock. #sprecher:erzaehler #licht:nacht #uhr:nacht #szenenbild:hotelzimmerAbend
->->

=== lin_schweigen_hm ===
Am Abend ist die Akademie fast leer. In der dunklen Fensterscheibe probierst du etwas aus. Ein Gesicht, ein „Hm“. #sprecher:erzaehler #uhr:abend #szenenbild:aus
Nein. #sprecher:ambrose #stimmung:streng
* [„Bei Dash hat es …“]
// Lektorat 19.11.2026: Die Zeit-Hinweise laufen auch im Clubkampf; Ambrose flüstert nur über die Uhr.
- Im Park redet man. Am Brett eines Clubs schweigt man. #sprecher:ambrose #stimmung:streng
Im Park spielt man um eine Limonade. Im Club um die Ehre des anderen. #sprecher:ambrose #stimmung:nachdenklich
Wer ihn dort stört, nimmt ihm nicht die Zeit. Er nimmt ihm die Partie weg. #sprecher:ambrose #stimmung:nachdenklich
Und die gehört euch beiden. #sprecher:ambrose #stimmung:nachdenklich
Du lässt es. #sprecher:erzaehler
-> lin_clubkampf

=== lin_clubkampf ===
Bereit? In der Eröffnung spiele ich, was die Theorie sagt. #sprecher:lin #stimmung:laechelt
Mal sehen, was du dagegen hast. #sprecher:lin #stimmung:laechelt
+ [„Ich bin bereit.“]
    ~ beginnePartie("siliconBay.clubkampf")
    -> END
* [„Noch nicht.“]
    Nimm dir Zeit. Gute Eröffnungen brauchen Ruhe. #sprecher:lin #stimmung:laechelt
    -> END

=== lin_nach_niederlage ===
// Trost je Versuch (24.12.2026): serieSiliconBayClubkampf zählt die Niederlagen in Folge (regeln/niederlagenserie.ts);
// ab der dritten schlägt Ambrose eine Karte vor (Regel R34, Punkt 5).
{
- serieSiliconBayClubkampf >= 3:
    Du kommst immer wieder. Das kann ich keinem Programm beibringen. #sprecher:lin #stimmung:laechelt
- zuegeSiliconBayClubkampf < 15:
    Eine kurze Partie. Aus denen habe ich früher am meisten gelernt. #sprecher:lin #stimmung:laechelt
- serieSiliconBayClubkampf == 2:
    Noch eine für mein Heft. Ich schreibe auch die auf, die ich gewinne. #sprecher:lin #stimmung:laechelt
- else:
    Gut gespielt. Aber ich kannte die Stellung bis weit ins Mittelspiel aus der Theorie, und du nicht. #sprecher:lin #stimmung:laechelt
}
// Nach dem Abschied schweigt Ambrose (Entscheidung Q21-5); vorher fehlte die Bedingung.
{ambroseDa():
    {
    - serieSiliconBayClubkampf >= 3:
        {hatKarteZielkompass:Nimm den Zielkompass mit. Wenn das Buch aufhört, sagt er dir, ob du angekommen bist.|Zentrum, Entwicklung, König. Prüf die drei, wenn das Buch aufhört.} #sprecher:ambrose #stimmung:laechelt
    - zuegeSiliconBayClubkampf < 15:
        Sie hat nur nachgeschlagen, {held}. Zieh etwas, das nicht auf der Seite steht. #sprecher:ambrose #stimmung:laechelt
    - serieSiliconBayClubkampf == 2:
        Wieder dieselbe ruhige Seite. Mach ein Eselsohr hinein, {held}. #sprecher:ambrose #stimmung:laechelt
    - else:
        Sie spielt wie eine sehr gute Seite in einem sehr guten Buch. Lass sie das Buch zuklappen, {held}. #sprecher:ambrose #stimmung:laechelt
    }
}
+ [„Noch einmal.“]
    ~ beginnePartie("siliconBay.clubkampf")
    -> END
* [„Nicht jetzt.“]
    -> END

=== lin_nach_sieg ===
~ revancheSiliconBay = false
~ clubkampfSiliconBayNadel = nadelSiliconBay
{clubkampfSiliconBayBesprochen:
    Eine bessere Nadel. Ich schreibe es in mein Heft, mit Tinte. #sprecher:lin #stimmung:froh #klang:fanfare.gedaempft
    -> END
}
~ clubkampfSiliconBayBesprochen = true
{ausgangSiliconBayClubkampf == "remis":
    Remis. Ehrlich erkämpft. #sprecher:lin #stimmung:laechelt #klang:fanfare.gedaempft
    Die Nadel gehört dir. #sprecher:lin #stimmung:laechelt
    -> lin_tisch_aus
}
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 19): Dr. Lin steht und kommt zum Anstecken neben den Helden.
Dr. Lin steht lange still. Dann nimmt sie die Nadel aus der Kitteltasche: klares Glas in einem {nadelSiliconBay >= 3:goldenen|{nadelSiliconBay == 2:silbernen|bronzenen}} Rand, darin ein einzelner Bauer. Sie steckt sie dir an. #sprecher:erzaehler #klang:fanfare.gedaempft #gehe:lin>held
Ich habe Sie nichts gelehrt. Sie mich. #sprecher:lin #stimmung:laechelt
Sie sagt „Sie“. Zu dir. #sprecher:erzaehler
Einmal. #sprecher:erzaehler
-> lin_tisch_aus

// Kapitel 33: Die Tische zeigen den Fehler, nicht die Angst. Danach wirkliche Stille (S48).
=== lin_tisch_aus ===
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 20): Lins Schreibtisch hat ein Holzbrett, die Bildschirmtische stehen im Saal.
Weißt du, was die Bildschirme nicht zeigen? Wo der Fehler war, ja. #sprecher:lin #stimmung:nachdenklich
Nicht, warum man Angst hatte. #sprecher:lin #stimmung:nachdenklich
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 20): an Lins Schreibtisch gibt es keinen Bildschirmtisch; sie schaltet den Saal ab, das hört man.
Sie greift unter den Schreibtisch und drückt einen Schalter. Das Summen im ganzen Haus hört auf. #sprecher:erzaehler #klang:abschaltton #musik:aus #geraeusch:aus #pause:4
Ich habe die Spielberichte meiner Klasse nie so genau angesehen. #sprecher:lin #stimmung:ernst
* [Schweigen]
- {ohrempfaengerGefunden:Du hast es versprochen. Aber sie hat deinen Blick gesehen. Und sie ist eine Lehrerin.|Sie sieht dich an, als warte sie auf etwas. Du weißt nicht, worauf.} #sprecher:erzaehler
{not tabletNachtGesehen: Draußen ist es dunkel geworden. Im Hotel der Akademie wartet dein Zimmer im zwölften Stock. #sprecher:erzaehler #uhr:abend}
-> END

=== lin_alltag ===
{~{epilogGesehen:Meine Klasse spielt jetzt im Keller am Hafen. Hier bin ich nur noch für Revanchen.|{abschiedGesehen:Ich habe die Spielberichte meiner Klasse noch einmal angesehen. Diesmal habe ich danach geschlafen.|Ich habe die Spielberichte meiner Klasse noch einmal angesehen. Ich schlafe schlecht.}}|Komm wieder, wenn du eine neue Eröffnung probieren willst.|{abschiedGesehen:Ein Holzbrett reicht. Ich habe lange gebraucht, um das zu merken.|Die Bildschirme helfen. Glaube ich.}} #sprecher:lin #stimmung:nachdenklich
+ {nadelSiliconBay < 3} [„Revanche um eine bessere Nadel?“]
    ~ revancheSiliconBay = true
    Gern. Diesmal ohne Theorie. #sprecher:lin #stimmung:laechelt
    ~ beginnePartie("siliconBay.clubkampf")
    -> END
+ [„Bis bald.“]
    -> END

// ---------------------------------------------------------------- Theo

=== theo ===
{not amplatz: -> theo_unterwegs}
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 15 und 16): an Theos Platz steht ein Bildschirm; Theo sitzt mit dem Rücken zum Helden.
{theoGetroffen:{~Theo tippt auf einer Tabelle mit Zahlen.|Auf Theos Bildschirm wandern Kurven nach oben.|Theo murmelt Prozente vor sich hin.}|Ein Junge in deinem Alter sitzt vor einem Bildschirm.} #sprecher:erzaehler
{
- not theoGetroffen: -> theo_erstes_treffen
- victorFalschGesagt and not serverraumOffen: -> theo_serverraum
- not linGetroffen: -> theo_erst_lin
- not reiheTheoBestanden: -> theo_reihe
- not lernkarteZielkompass: -> theo_karte
- siegeSiliconBayTheoPartie == 0: -> theo_partie
- else: -> theo_alltag
}

=== theo_karte ===
~ lernkarteZielkompass = true
// Rückmeldung nach der Runde (Durchlauf S1, 11.12.2026): Bestanden gilt schon ab 75 %; volles Lob nur mit …Fehlerfrei (App, regeln/dialogvariablen.ts).
Zentrum, Entwicklung, König. {reiheTheoFehlerfrei:Alle drei, jedes Mal.|Du denkst an alle drei.} #sprecher:theo #stimmung:nachdenklich #brett:zentrum
Das hat nicht jeder. #sprecher:theo #stimmung:nachdenklich
{hatKarteZielkompass:
    Er hält dir eine Karte hin und sieht dann, dass du sie schon hast. Er nickt, als hätte er das erwartet. #sprecher:erzaehler
- else:
    Er druckt eine Karte aus, noch warm: ein Kompass mit drei Strichen. #sprecher:erzaehler
    Damit du nach der Eröffnung nachmisst. Ich messe auch immer nach. #sprecher:theo #stimmung:laechelt
    ~ gibKarte("zielkompass")
}
-> END

=== theo_erstes_treffen ===
~ theoGetroffen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 15 und 16): ein Bildschirm; Theo sitzt und dreht sich nicht um (Sitzende wenden sich nicht zu).
Über den Bildschirm laufen Zahlen. Er spricht, ohne sich umzudrehen. #sprecher:erzaehler
Spiel eine. Gegen Stufe sechs. #sprecher:theo #stimmung:nachdenklich
Ich will deine Kurve sehen. #sprecher:theo #stimmung:nachdenklich
Er heißt Theo. Er meint es nicht unhöflich. #sprecher:erzaehler
// Spieltest Akt 3 (8.12.2026, Bündel D): Ohne diese Zeile nannte Theo ein Ergebnis ohne Partie.
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 15): Theo hat einen Bildschirm.
Du spielst eine schnelle Partie auf seinem Bildschirm. Bei jedem deiner Züge zuckt am Rand eine Linie. #sprecher:erzaehler
Einundsiebzig Prozent. Genauigkeit. #sprecher:theo #stimmung:nachdenklich
Das ist … menschlich. #sprecher:theo #stimmung:nachdenklich
* [„Ist das gut?“]
- Der Durchschnitt eines sehr guten Vereinsspielers. {rivale} hat neunundachtzig. #sprecher:theo #stimmung:nachdenklich
Nova im Turnier achtundneunzig. #sprecher:theo #stimmung:nachdenklich
Er runzelt die Stirn über der letzten Zahl. Nur kurz. #sprecher:erzaehler
Du machst im Mittelspiel alle elf Züge einen Fehler. Den kann man wegtrainieren – hier. #sprecher:theo #stimmung:nachdenklich
-> theo_tablet

// Kapitel 32: Theos Geschenk. ZERO spielt gegen sich selbst, Ambrose kann nicht wegsehen.
=== theo_tablet ===
~ zeroTabletGeschenkt = true
~ gibFund("zeroTablet")
Er hält dir ein Tablet hin. Weiß, dünn, mit dem Zeichen des Konzerns. #sprecher:erzaehler
// Plausibilität (11.12.2026): Grund für das Geschenk; jeder Gast bekommt eins, der Konzern will die Daten (Spur „Nutzerdaten“).
Geschenkt. Jeder Gast der Akademie kriegt eins, die wollen deine Kurve auch sehen. Da ist ZERO drauf, die volle Fassung. #sprecher:theo #stimmung:laechelt
Damit trainierst du in einer Woche mehr als in einem Jahr. #sprecher:theo #stimmung:laechelt
* [„Was ist ZERO?“]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 16): Theo sitzt mit dem Rücken zum Helden und sieht ihn nicht an.
- Theo hört kurz auf zu tippen, als hättest du gefragt, was Wasser ist. #sprecher:erzaehler
Die Maschine. Die, die nie verliert. #sprecher:theo #stimmung:nachdenklich
Weiß und Schwarz bauen sich auf, und es spielt gegen sich selbst. Die Züge fallen wie Regen. #sprecher:erzaehler #musik:zero
Zwölf Sekunden, vielleicht dreizehn, und der schwarze König liegt um. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 17): der Geist hat kein Bild zum Beugen; er steht hinter dem Helden.
Ambrose steht dicht hinter dir und starrt auf das Tablet. So hast du ihn noch nie stehen sehen. #sprecher:erzaehler #geist:ambrose
Noch einmal. #sprecher:ambrose #stimmung:gebannt #musik:ambrose.gebannt
* [Noch einmal tippen]
- Eine andere Partie. Ein Opfer in der Mitte, ein Turm, der stehen bleibt, und alles fällt ineinander wie ein Uhrwerk. #sprecher:erzaehler
Kein einziger Fehler. Nicht einer. #sprecher:ambrose #stimmung:gebannt
Hast du das gesehen? #sprecher:ambrose #stimmung:gebannt
Der Turm. Es hat ihn hängen lassen, sieben Züge lang, und es wusste Bescheid. #sprecher:ambrose #stimmung:gebannt
Es wusste es einfach. #sprecher:ambrose #stimmung:gebannt
* [„Ambrose.“]
- Noch einmal. #sprecher:ambrose #stimmung:gebannt #pause:2
Neben dir ist es still geworden. #sprecher:erzaehler
-> END

=== theo_erst_lin ===
Die Abfrage machen wir offiziell. Melde dich erst bei Dr. Lin, dann messe ich. #sprecher:theo #stimmung:neutral
-> END

=== theo_reihe ===
Eröffnungsgrundsätze. Ich will sehen, ob du sie kennst oder nur benutzt. #sprecher:theo #stimmung:nachdenklich
+ [Die Aufgaben lösen]
    ~ beginneAufgaben("siliconBay.reiheTheo")
    -> END
* [„Nicht jetzt.“]
    Ich speichere den Termin. #sprecher:theo #stimmung:neutral
    -> END

=== theo_serverraum ===
~ serverraumOffen = true
// Plausibilität Nebenquests (11.12.2026): Theo weiß nur von den Berichten, wenn der Held sagt, dass {rivale} ihn schickt (victorFalschGesagt, silicon-bay-lobby).
* [„{rivale} schickt mich. Wo liegen die Rohdaten?“]
- Theo sieht sich kurz um. Dann senkt er die Stimme. #sprecher:erzaehler
Die Rohdaten liegen unten im Serverraum. Da schließt keiner ab, hier wird ja alles gefilmt. #sprecher:theo #stimmung:nachdenklich
-> END

=== theo_alltag ===
// Frühe Varianten (Wunsch des Autors, 12.12.2026): Theo hat Atomschach von einer Klassenfahrt zum Geysir
// mitgebracht (Bell, Weg Summit–Crossroads, Akt 4); dort bleibt alles wie bisher.
{not varianteAtomschachGelernt: -> theo_atomschach}
{atomVonDex and not theoAtomErzaehlt: -> theo_atom_kennt}
{~Du hast deine Genauigkeit um zwei Prozent gesteigert. Nicht schlecht für einen Menschen.|Ich glaube Zahlen, aber ich glaube auch dir. Komisch, oder?|ZERO hat heute wieder gegen sich selbst gewonnen. Ist das ein Sieg?} #sprecher:theo #stimmung:laechelt
-> theo_atomschach_angebot

=== theo_atom_kennt ===
~ theoAtomErzaehlt = true
Theo dreht sich auf seinem Stuhl zu dir um. Auf dem Bildschirm explodiert ein Schachbrett in kleinen Quadraten. #sprecher:erzaehler #schwenk:theo
Das ist Atomschach. Kennst du bestimmt nicht. #sprecher:theo #stimmung:froh
* [„Doch. Von Dex in Cedar Creek.“]
- Dann weißt du ja, dass man vorher zählt. Ich hab jede Explosion in einer Tabelle nachgerechnet. Gegen Bell oben am Geysir verliere ich trotzdem. #sprecher:theo #stimmung:ueberrascht
-> theo_atomschach_angebot

=== theo_atomschach ===
~ theoAtomErzaehlt = true
{not varianteAtomschachGelernt:
    ~ lehreAtomschachOffen = true
}
~ varianteAtomschachGelernt = true
Theo dreht sich auf seinem Stuhl zu dir um. Auf dem Bildschirm explodiert ein Schachbrett in kleinen Quadraten. #sprecher:erzaehler #schwenk:theo
Das ist Atomschach. Hab ich auf der Klassenfahrt gelernt, oben am Geysir, von einer Rangerin namens Bell. #sprecher:theo #stimmung:froh
Wer schlägt, löst eine Explosion aus: Die schlagende Figur und alle Figuren rund um das Feld fliegen vom Brett, eigene auch, nur Bauern nicht. #sprecher:theo #stimmung:laechelt
Ich hab jede Explosion in einer Tabelle nachgerechnet. Trotzdem verliere ich gegen Bell. #sprecher:theo #stimmung:nachdenklich
{ambroseDa():
    Eine Partie, in der Schlagen gefährlich ist. Wie ein Pulverfass mit Regeln. #sprecher:ambrose #stimmung:lacht
}
-> theo_atomschach_angebot

=== theo_atomschach_angebot ===
+ [„Eine Partie Atomschach.“]
    Er schiebt die Tastatur weg und holt ein Brett unter dem Tisch hervor. #sprecher:erzaehler
    {lehreAtomschachOffen: -> lehre_theo}
    ~ beginnePartie("siliconBay.atomschach")
    -> END
+ [„Bis später.“]
    -> END

=== theo_atomschach_danach ===
{lehrpartieGespielt: -> lehre_theo_danach}
{ausgangSiliconBayAtomschach:
- "sieg":
    Du hast vorher gezählt. Meine Tabelle sagt, das war der einzige Weg. #sprecher:theo #stimmung:froh
- "remis":
    Remis. Beide Könige noch da, das passiert im Atomschach fast nie. #sprecher:theo #stimmung:laechelt
- else:
    {endeSiliconBayAtomschach == "variante":Ein Schlag zu früh, und alles fliegt. Das steht jetzt auch in meiner Tabelle.|Diesmal ich, und dein König ist nicht einmal geflogen. Das steht jetzt auch in meiner Tabelle.} #sprecher:theo #stimmung:laechelt
}
-> theo_atomschach_angebot

// ---------------------------------------------------------------- Nova

=== nova ===
{
- not novaGetroffen: -> nova_erstes_treffen
- not reiheTheoBestanden: -> nova_erst_theo
- not reiheNovaBestanden: -> nova_reihe
- not lernkarteWasDroht: -> nova_karte
- siegeSiliconBayNovaPartie == 0: -> nova_partie
- ohrempfaengerGefunden: -> nova_danach
- else: -> nova_alltag
}

=== nova_erstes_treffen ===
~ novaGetroffen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 18): wer Nova anspricht, steht neben ihr in der Stuhlreihe, nicht hinter ihr.
{angesprochen:Vom Ringlicht her kommt Nova Sinclair auf dich zu. Hinter ihr eine Kamera auf dem Stativ, das rote Licht ist aus.|Ein paar Schritte vom Ringlicht entfernt sitzt Nova Sinclair, über ihren Bildschirm gebeugt. An der Wand das Ringlicht und eine Kamera auf dem Stativ, das rote Licht ist aus.} #sprecher:erzaehler
{angesprochen:Sie bleibt vor dir stehen und lächelt.|Als sie merkt, dass du sie ansiehst, lächelt sie.} {novaGesehen:Das Lächeln vom Podium in Riverton.|Ein Lächeln für die Kamera.} #sprecher:erzaehler
Es geht an und wieder aus. #sprecher:erzaehler #pause
-> END

=== nova_erst_theo ===
Erst Theo. Er braucht seine Zahlen, sonst wird er nervös. #sprecher:nova #stimmung:laechelt
-> END

=== nova_reihe ===
Fallen. Ich kenne jede. #sprecher:nova #stimmung:laechelt
Die Frage ist, ob du sie siehst, bevor du reinfällst. #sprecher:nova #stimmung:laechelt
+ [Die Aufgaben lösen]
    ~ beginneAufgaben("siliconBay.reiheNova")
    -> END
* [„Nicht jetzt.“]
    -> END

=== nova_karte ===
~ lernkarteWasDroht = true
Du hast fast jede gesehen, bevor du reingefallen bist. Die meisten fragen erst hinterher, was ich vorhatte. #sprecher:nova #stimmung:laechelt
{hatKarteWasDroht:
    Die Karte hast du ja schon. Gut. #sprecher:nova #stimmung:laechelt
    Dann frag weiter vorher. #sprecher:nova #stimmung:laechelt
- else:
    Sie zieht eine Karte aus der Kameratasche, ein roter Pfeil darauf. #sprecher:erzaehler
    Frag vor jedem Zug, was der andere will. Ich mach das auch. #sprecher:nova #stimmung:nachdenklich
    Nicht nur am Brett. #sprecher:nova #stimmung:nachdenklich
    ~ gibKarte("wasDroht")
}
-> END

=== nova_danach ===
Nova sieht dich an und dann schnell weg. #sprecher:erzaehler
Noch nicht. Bitte. #sprecher:nova #stimmung:ernst
-> END

=== nova_alltag ===
{~Kein Foto? Gut, ich mag Fotos eigentlich nicht.|Du spielst, als würde es dir Spaß machen. Wie machst du das?|Ich muss gleich zu einem Termin. Ich hab immer einen Termin.} #sprecher:nova #stimmung:nachdenklich
-> END

// ---------------------------------------------------------------- Serverraum-Tür

=== serverraum_zu ===
{serverraumOffen:
    Die Tür zum Serverraum steht einen Spalt offen. Kalte Luft weht heraus. #sprecher:erzaehler
- else:
    Auf der Tür steht „Serverraum – nur Personal“. Sie ist nicht abgeschlossen. #sprecher:erzaehler
    Du hast dort unten nichts zu suchen. Noch nicht. #sprecher:erzaehler
}
-> END

// Revanche um eine bessere Nadel, die keine bessere Nadel brachte (Spieler-Durchlauf mit schwachem
// Spieler, 19.11.2026): Vorher folgte nur ein Alltagssatz, jetzt geht lin auf den Ausgang ein.
// Abgebrochen: keine Reaktion, weiter wie sonst.
=== lin_nach_revanche ===
~ revancheSiliconBay = false
{
- ausgangSiliconBayClubkampf == "sieg":
    Ein Sieg, aber keine bessere Nadel. Ich schreibe ihn trotzdem auf. #sprecher:lin #stimmung:laechelt
    Mit Bleistift. #sprecher:lin #stimmung:laechelt
- ausgangSiliconBayClubkampf == "remis":
    Remis. Ein sauberes Ergebnis, aber keine neue Nadel. #sprecher:lin #stimmung:neutral
- ausgangSiliconBayClubkampf == "niederlage":
    Diesmal ich. Komm wieder, wenn du eine neue Eröffnung probieren willst. #sprecher:lin #stimmung:laechelt
// Lektorat 20.11.2026: Nach einer abgebrochenen Revanche nicht noch eine Einleitungszeile.
- else:
    -> lin_alltag
}
+ {nadelSiliconBay < 3} [„Noch einmal.“]
    ~ revancheSiliconBay = true
    ~ beginnePartie("siliconBay.clubkampf")
    -> END
+ [„Nicht jetzt.“]
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt lin zu manchen Stunden
// woanders hin (Bank am Hafen);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== lin_unterwegs ===
// Tagesablauf mit Leben (16.12.2026): morgens am Kaffeekiosk in der Altstadt, mittags draußen auf
// dem Campus, abends auf der Bank am Hafen.
{
- tageszeit == "morgen":
    Dr. Lin steht mit einem Kaffeebecher am Kiosk in der Altstadt und liest auf dem Telefon. #sprecher:erzaehler
    Erst Kaffee, dann Algorithmen. Die Akademie öffnet um neun. #sprecher:lin #stimmung:laechelt
- tageszeit == "tag":
    Dr. Lin steht draußen auf dem Campus und isst ein Sandwich im Stehen. #sprecher:erzaehler
    Zehn Minuten ohne Bildschirm. Dann bin ich wieder in der Akademie. #sprecher:lin #stimmung:laechelt
- else:
    Dr. Lin sitzt auf einer Bank am Hafen, die Schuhe neben sich, und sieht den Booten zu. #sprecher:erzaehler
    Auch Bildschirme brauchen Pausen. Meinen habe ich in der Akademie gelassen. #sprecher:lin #stimmung:laechelt
}
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt theo zu manchen Stunden
// woanders hin (Bank an den Pollern am Hafen);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== theo_unterwegs ===
{
- tageszeit == "morgen":
    Theo steht draußen auf dem Campus und zählt die Lieferroboter. Zweimal. #sprecher:erzaehler
    Zwölf. Beide Male. Dann kann der Tag anfangen. #sprecher:theo #stimmung:nachdenklich
- tageszeit == "tag":
    Theo steht vor der Bäckerei in der Altstadt, eine Brezel in der Hand, und zählt die Salzkörner. #sprecher:erzaehler
    Zu viele zum Zählen. Ich esse sie trotzdem. #sprecher:theo #stimmung:nachdenklich
- else:
    Theo sitzt auf einer Bank am Hafen und zählt die Poller. Zweimal. #sprecher:erzaehler
    Sieben. Beide Male. Das beruhigt mich. #sprecher:theo #stimmung:nachdenklich
}
-> END

// Pflichtpartie nach der Reihe (Wunsch des Autors 14.12.2026): Theo muss geschlagen werden, bevor
// der Clubchef spielt (quests.json, Ausgang nur Sieg). Rückmeldung in clubpartien.theo_partie_danach.
=== theo_partie ===
{ausgangSiliconBayTheoPartie == "": Die Abfrage hast du bestanden. Jetzt will ich sehen, ob du es auch am Brett kannst. Eine ganze Partie.|Noch eine? Meine Kurve sagt, diesmal gewinne ich.} #sprecher:theo #stimmung:laechelt
+ [Hinsetzen und spielen]
    ~ beginnePartie("siliconBay.theoPartie")
    -> END
+ [„Später.“]
    -> END

// Pflichtpartie nach der Reihe (Wunsch des Autors 14.12.2026): Nova muss geschlagen werden, bevor
// der Clubchef spielt (quests.json, Ausgang nur Sieg). Rückmeldung in clubpartien.nova_partie_danach.
=== nova_partie ===
{ausgangSiliconBayNovaPartie == "": Fallen sehen ist eine Sache. Jetzt spiel gegen jemanden, der sie stellt.|Noch eine? Diesmal stelle ich sie besser.} #sprecher:nova #stimmung:laechelt
+ [Hinsetzen und spielen]
    ~ beginnePartie("siliconBay.novaPartie")
    -> END
+ [„Später.“]
    -> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)

// ---------------------------------------------------------------- Lehrpartie

=== lehre_theo ===
Statistisch verliert jeder die erste Partie. Also spiele ich bei der ersten schwach. Sie kommt nicht in die Tabelle. #sprecher:theo #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreAtomschachOffen = false
    ~ beginneLehrpartie("siliconBay.atomschach")
    -> END
+ [„Gleich richtig.“]
    ~ lehreAtomschachOffen = false
    ~ beginnePartie("siliconBay.atomschach")
    -> END

=== lehre_theo_danach ===
{lehrpartieAusgang:
- "sieg": Du hast gezählt. Die Tabelle würde sich freuen, wenn ich sie eintragen dürfte. #sprecher:theo #stimmung:froh
- "remis": Remis bei halber Leistung. Interessant. #sprecher:theo #stimmung:laechelt
- "abgebrochen":
    ~ lehreAtomschachOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:theo #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Aufgegeben. Dazu habe ich noch keine Spalte in der Tabelle.|Das war nicht geplant. Zähl vor dem Schlagen, was alles mitfliegt.} #sprecher:theo #stimmung:nachdenklich
}
Jetzt aber richtig? #sprecher:theo #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("siliconBay.atomschach")
    -> END
+ [„Nicht jetzt.“]
    -> END
