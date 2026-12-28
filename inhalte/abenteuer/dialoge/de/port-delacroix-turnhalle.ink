// Ort: Turnhalle von Port Delacroix (Akt 3), Ausweichquartier des Clubs nach dem Hurrikan. Figuren:
// Miss Odile (Clubchefin), Remy, Lou; Mama ist beim Vorwurf dabei (Story-Bibel 19.4).
//
// Szenen der Bibel (Abschnitt 20): 63 Der Vorwurf (Hauptquest portDelacroix.tiefpunkt, R28, R29),
// Aufgabenreihen bei Remy und Lou (Runden portDelacroix.reiheRemy, portDelacroix.reiheLou),
// 64 Auftrag zum Bretter sammeln (Start der Quest portDelacroix.wiederaufbau), 67 Clubkampf ohne
// Ambrose (Begegnung portDelacroix.clubkampf, keine Karten), 69 Benefiz-Simultan (Runde
// portDelacroix.simultan, Wiederaufbau Besuch 2) mit Remys Entschuldigung.
// Einstiege wie in orte.json: odile, remy, lou. Wer die Halle zum ersten Mal betritt und jemanden
// anspricht, erlebt zuerst den Vorwurf.
//
// Ambrose schweigt nach dem Vorwurf bis zur Familie (Szene 68) (ambroseSprichtWieder, gesetzt in
// port-delacroix-werkstatt.ink), außer einem Satz je Szene. Beim Benefiz (Szene 69) gibt Miss Odile die Karte
// Schutzengel.
// Runde 11 (13.11.2026): Der Vorwurf nach dem Roman (roman/akt3_teil2.md, Kapitel 36): Remys Mauer,
// „König nach h1“, der Stuhl fällt, „Er hat nicht ganz unrecht“, das Brett bleibt bei Miss Odile am
// Schiedsrichtertisch. Klang: remy.mauer, zero (aus Ambroses Mund), Stille S49 und S50,
// ambrose.ende. Danach fehlt Ambrose bis Kapitel 38.
// Kapitel 40 nach dem Roman: Benefiz mit Remys Entschuldigung („Du hattest nicht ganz unrecht“).
// Kapitel 39 nach dem Roman: Geigenkasten und Karten auf dem Schiedsrichtertisch, „Spiel deine
// Partie“ aus dem Kasten, im Spiel Raumklang und der erste eigene Plan (Partiemomente in
// begegnungen.json), nach dem Sieg steht die ganze Halle; Nadel als Lyra mit Grünspan.
// Variablen: reiheRemyBestanden, reiheLouBestanden, portDelacroixSimultanBestanden,
// ausgangPortDelacroixClubkampf und nadelPortDelacroix setzt die Hülle (R42); bretterGesammelt
// zählt port-delacroix-aussen.ink; die übrigen setzt diese Datei.
//
// Notausgang (Balance-Messung 27.11.2026): Miss Odile spielt ohne Karten weit über dem Leser; ein
// Leser mit 1200 gewinnt je Versuch kaum eine Partie. Nach der dritten Niederlage ohne Nadel wertet
// sie den Clubkampf als gespielt (odile_genug): keine Nadel, aber der Schritt der Hauptquest
// (Ereignis Knoten clubkampf_gewertet, den auch Sieg und Remis erreichen) und der Wüstenzug öffnen
// sich. Um die Nadel spielen geht danach weiter. Wie bei den Wegsperren (32_Wegsperren.md) zählt
// eine Variable die Niederlagen, kein Besuchszähler; ein Abbruch zählt nicht.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL beginneSimultan(kennung)
EXTERNAL gibKarte(kennung)
EXTERNAL reise(karte, ausloeser)

// Mama auf den Stufen nach dem Vorwurf (Eingang der Außenkarte, orte.json).
// Partie gegen Remy nach der Reihe (Wunsch des Autors 14.12.2026), Rückmeldung in clubpartien.ink.
// Partie gegen Lou nach der Reihe (Wunsch des Autors 14.12.2026), Rückmeldung in clubpartien.ink.
VAR seriePortDelacroixClubkampf = 0
VAR zuegePortDelacroixClubkampf = 0
VAR nadelDesertSprings = 0
VAR ausgangPortDelacroixLouPartie = ""
VAR siegePortDelacroixLouPartie = 0
VAR ausgangPortDelacroixRemyPartie = ""
VAR siegePortDelacroixRemyPartie = 0
VAR vorwurfStufenGesehen = false

// Nach so vielen Niederlagen ohne Nadel wertet Miss Odile den Clubkampf (Notausgang).
CONST NOTAUSGANG_NIEDERLAGEN = 3

// Die Figur hat den Helden angesprochen, nicht umgekehrt (App: regeln/ansprechen.ts, 25.11.2026).
VAR angesprochen = false
VAR odileClubkampfEingeleitet = false
VAR batisteGetroffen = false
VAR leimAuftrag = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
// Aus port-delacroix-werkstatt.ink: Henri hat das alte Foto gezeigt. Hier nur gelesen.
VAR fotoAmbroseGesehen = false
VAR brettersammelnBegonnen = false
VAR bretterGesammelt = 0
VAR reiheRemyBestanden = false
VAR reiheLouBestanden = false
VAR portDelacroixSimultanBestanden = false
VAR portDelacroixSimultanVersucht = false
// Plausibilität (11.12.2026): Der Junge spricht vom Simultan erst, wenn Miss Odile es angeboten hat.
VAR simultanAngeboten = false
VAR portDelacroixSimultanPunkte = 0
VAR simultanGedankt = false
// Läuft eine freiwillige Runde für den Korb (odile_korbrunde)? Setzt und löscht nur diese Datei.
VAR simultanKorbrunde = false
VAR ausgangPortDelacroixClubkampf = ""
VAR nadelPortDelacroix = 0
VAR clubkampfPortDelacroixNadel = 0
VAR odileHandGegeben = false
VAR louGetroffen = false
VAR angesehenSpendenkasse = false
VAR angesehenNotenheft = false
VAR angesehenPlakatTurnhalle = false
// Lernkarte Planfinder (lou_karte); hatKartePlanfinder setzt die Hülle aus dem Besitz.
VAR lernkartePlanfinder = false
VAR hatKartePlanfinder = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Aus port-delacroix-musikhaus.ink: Das Schild hängt, das Musikhaus ist eröffnet. Hier nur gelesen.
VAR musikhausOffen = false
// Läuft eine Revanche um eine bessere Nadel? Dann reagiert odile_nach_revanche auf den Ausgang.
VAR revanchePortDelacroix = false
// Notausgang: Läuft gerade ein Clubkampf (gesetzt vor beginnePartie, gelesen in odile), wie oft
// ohne Nadel verloren, und ist der Clubkampf gewertet (Sieg, Remis oder Notausgang)?
VAR odileClubkampfSpielt = false
VAR odileNiederlagen = 0
VAR clubkampfPortDelacroixGewertet = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR hierKarte = ""
VAR tageszeit = "tag"
VAR reiheLouFehlerfrei = false

// ---------------------------------------------------------------- Der Vorwurf

=== vorwurf ===
~ tiefpunktGesehen = true
Das Turnier ist in der Turnhalle der Schule. Unter dem Basketballkorb stehen Klapptische, auf jedem ein gerettetes Brett. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 36): der Held ist schon durch die Tür herein und steht beim Schiedsrichtertisch.
Als du hereingekommen bist, ist es einen Moment leiser geworden. Du bist fremd hier, mit fünf Nadeln, eine aus Glas. #sprecher:erzaehler
Die aus Glas, woher hast du die? #sprecher:remy #stimmung:bitter #gehe:remy>held
Aus Silicon Bay, oder? Die waren hier, nach dem Sturm. #sprecher:remy #stimmung:bitter
Mit einem Lastwagen. Wir dachten, die bringen Decken. #sprecher:remy #stimmung:bitter
Bildschirme haben sie gebracht, vierzig Stück. Damit die Kinder etwas zu tun haben. #sprecher:remy #stimmung:bitter
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 41): kein Trompetenkasten im Bild, Remy hält die Trompete.
Er hebt die Trompete ein Stück, als wolle er etwas beweisen. #sprecher:erzaehler
Hier hilft man mit den Händen. #sprecher:remy #stimmung:bitter
* [Zum ersten Brett gehen]
// Spieltest 9.12.2026 (Nr. 38): Zeitsprung über zwei Runden, dann sitzen Held und Remy am Brett (#stelle … >sitzt).
- Die erste Runde gewinnst du, die zweite endet remis. In der dritten sitzt du Remy gegenüber. #sprecher:erzaehler #stelle:held>7,8>sitzt:oben
Er baut eine Mauer aus Bauern. Nach fünfunddreißig Zügen stehst du sehr viel schlechter. #sprecher:erzaehler #musik:remy.mauer #stelle:remy>7,6>sitzt:unten
Du zählst. Es hilft nicht. #sprecher:erzaehler
Es hängt nichts, es gibt nur diese Mauer, und sie kommt näher. #sprecher:erzaehler
* [„Ambrose. Bitte.“]
- Eine Pause. Dann seine Stimme, flach, schnell, als läse er etwas ab. #sprecher:erzaehler #pause:2
König nach h1. #sprecher:ambrose #stimmung:nachdenklich #musik:zero
* [„Was?“]
- König. Eine Ecke weiter. #sprecher:ambrose #stimmung:nachdenklich
Jetzt. #sprecher:ambrose #stimmung:nachdenklich
Dein König scheint sicher zu stehen. Ihn zu bewegen ergibt für dich keinen Sinn. #sprecher:erzaehler
* [„Warum?“]
- Spiel es. #sprecher:ambrose #stimmung:nachdenklich
-> vorwurf_zug

=== vorwurf_zug ===
Seit dem Dachboden hast du keinen Zug gespielt, den du nicht verstehst. Du spielst ihn. #sprecher:erzaehler
Sechs Züge später steht dein König nicht mehr auf der Linie, auf die alles zielt. Dein Turm geht durch Remys Mauer. #sprecher:erzaehler
Er verliert in zwölf Zügen. Er begreift es in dreien. #sprecher:erzaehler
// Spieltest 9.12.2026 (Nr. 39): Remy springt auf (#gehe hebt das Sitzen auf); ein Geräusch für den Stuhl fehlt noch.
Remy springt auf und wird rot. Seine Stimme ist zu laut für die Halle. #sprecher:erzaehler #gehe:remy>8,6 #musik:aus #geraeusch:aus #pause:3
Die anderen Partien stehen still. #sprecher:erzaehler
Das ist unmöglich. Den Zug findet keiner. #sprecher:remy #stimmung:wuetend
König in die Ecke, ohne Grund. #sprecher:remy #stimmung:wuetend
Du hast dich runtergebeugt. Du hast in deinen Rucksack geflüstert. #sprecher:remy #stimmung:bitter
Was ist da drin? #sprecher:remy #stimmung:bitter
* [Den Rucksack aufmachen]
    -> vorwurf_brett

=== vorwurf_brett ===
// Spieltest Akt 3 (Bündel C): Mama ist im Notzelt (Anwesenheit 28.11.2026), nicht am Rand der Halle.
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 40): nur wenige Leute in der Halle.
Wer in der Halle ist, sieht dich an. Niemand sagt etwas. #sprecher:erzaehler
Du ziehst das Brett heraus. Altes Holz, dunkle Ecken. #sprecher:erzaehler
* [„Es ist nur ein Brett.“]
- Dann rede ich auch mit meinem. #sprecher:remy #stimmung:bitter
Du schummelst. Wie die mit ihren Bildschirmen, nur altmodischer. #sprecher:remy #stimmung:bitter
Du hast den Zug nicht verstanden. Du hast ihn gespielt, weil man ihn dir gesagt hat. #sprecher:erzaehler
Achtundneunzig Prozent. #sprecher:erzaehler
* [„Ambrose. Sag etwas.“]
- Er sieht nicht Remy an und nicht dich. Er sieht auf den König in der Ecke. #sprecher:erzaehler
Er hat nicht ganz unrecht. #sprecher:ambrose #stimmung:still #pause:4
Nur du hörst es. Es ist das Schlimmste, was er je zu dir gesagt hat. #sprecher:erzaehler
* [„Das war ihr Zug. Von dem Tablet.“]
- Er war richtig. #sprecher:ambrose #stimmung:nachdenklich
* [„Er war nicht meiner!“]
- Die Halle hört es. Sie versteht es nicht, aber sie hört es. #sprecher:erzaehler
Du nimmst das Brett in beide Hände. Es ist so schwer wie am ersten Tag. #sprecher:erzaehler
* [„Dann spiele ich ohne dich.“]
    -> vorwurf_ende

// Ambroses Thema endet hier und fehlt bis Kapitel 38 (Klangplan S51).
=== vorwurf_ende ===
Er antwortet nicht. Er nickt, ein einziges Mal, wie jemand, der ein Urteil annimmt. #sprecher:erzaehler #musik:ambrose.ende
Am Schiedsrichtertisch steht eine Frau mit weißem Haar. Du legst das Brett vor sie hin. #sprecher:erzaehler #gehe:held>odile
* [„Ich gebe die Partie auf. Die gegen ihn.“]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 42): Miss Odile sieht zum Helden.
- Die Frau sieht kurz auf das Brett, dann wieder zu dir. Sie wartet. #sprecher:erzaehler
* [„Schreiben Sie null. Das Brett bleibt, solange ich spiele.“]
- Sie sieht dich lange an. Sie hat sehr ruhige Hände. #sprecher:erzaehler
Das Wasser hat das Haus genommen, nicht die Musik. Setz dich, Kind. #sprecher:odile #stimmung:laechelt
Wir fangen neu an. #sprecher:odile #stimmung:laechelt
// Anwesenheit (28.11.2026): Mama ist im Notzelt, nicht in der Halle. Der Held geht hinaus; auf den
// Stufen vor der Turnhalle wartet sie (portDelacroix.mamaStufen, Eingang der Außenkarte).
Du gehst hinaus in den Regen. #sprecher:erzaehler
~ reise("portDelacroix.aussen", "turnhalleTuer")
-> END

=== vorwurf_stufen ===
~ vorwurfStufenGesehen = true
// Spieltest Akt 3 (Bündel A und C): Das Turnier dauert bis zum Abend („Wir sehen uns heute Abend“);
// Mama kommt aus dem Notzelt und weiß es von den anderen, denn sie war nicht in der Halle.
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 43): Mama kommt jetzt wirklich vom Zelt (mamaStufen startet neben pd6Zelt); kein Kittel im Bild.
// Stundenbrücke (Plan zeitbruecken_09-12.md a2, lang, 9.12.2026): Die Stunden vergehen als Bildfolge.
Die Frau mit dem weißen Haar gibt dir eine Liste: Im Notzelt fehlen Decken für die Älteren. Du verteilst sie, Feldbett für Feldbett. #sprecher:erzaehler #szenenbild:brueckeNotzeltDecken #uhr:11
Am Nachmittag misst Mama einem Kind Fieber, und du hältst die Wasserflasche. #sprecher:erzaehler #szenenbild:brueckeNotzeltMama #uhr:15
Es ist Abend geworden. Mama kommt vom Notzelt herüber und bleibt dicht neben dir stehen. Sie fragt nichts. #sprecher:erzaehler #gehe:mamaStufen>held #uhr:abend #szenenbild:aus
Sie riecht nach Desinfektionsmittel und Meer. #sprecher:erzaehler
Im Zelt haben sie es schon erzählt. Ich weiß, wie sich das anfühlt. Wenn eine ganze Halle dich ansieht. #sprecher:mutter #stimmung:nachdenklich
Fast. #sprecher:mutter #stimmung:laechelt #pause
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 34): das Zelt steht vor der Turnhalle, die Ruine ist 14 Felder entfernt.
Aus dem Zelt vor der Turnhalle kommt die Trompete. Sie spielt nur das Langsame. #sprecher:erzaehler #schwenk:pd6Zelt
// Eindeutigkeit (11.12.2026): Mama kennt Remy aus dem Notzelt und sagt, wo man ihn morgen findet (nächster Schritt: Reihe Remy).
Das ist Remy. Er hilft jeden Abend im Zelt. Tagsüber steht er in der Turnhalle an seinem Brett. Red morgen mit ihm. #sprecher:mutter #stimmung:nachdenklich #schwenk:held
-> END

// ---------------------------------------------------------------- Miss Odile

=== odile ===
~ temp neueNiederlage = false
{odileClubkampfSpielt:
    ~ odileClubkampfSpielt = false
    {ausgangPortDelacroixClubkampf == "niederlage" and nadelPortDelacroix == 0:
        ~ odileNiederlagen = odileNiederlagen + 1
        ~ neueNiederlage = true
    }
}
{hierKarte == "portDelacroix.musikhaus": -> odile_musikhaus}
{not amplatz: -> odile_unterwegs}
{
- not tiefpunktGesehen: -> vorwurf
- portDelacroixSimultanBestanden and not simultanGedankt: -> odile_nach_simultan
- simultanKorbrunde: -> odile_nach_korbrunde
- portDelacroixSimultanVersucht and not portDelacroixSimultanBestanden: -> odile_simultan_nochmal
- nadelPortDelacroix > clubkampfPortDelacroixNadel: -> odile_nach_partie
- revanchePortDelacroix: -> odile_nach_revanche
- ausgangPortDelacroixClubkampf == "niederlage" and not odileHandGegeben: -> odile_nach_partie
- odileNiederlagen >= NOTAUSGANG_NIEDERLAGEN and not clubkampfPortDelacroixGewertet: -> odile_genug
- neueNiederlage: -> odile_nach_niederlage
- not brettersammelnBegonnen: -> odile_bretter
- bretterGesammelt >= 4 and not leimAuftrag: -> odile_leim
- else: -> odile_alltag
}

=== odile_bretter ===
// Kapitel 37: Das Brett liegt im Geigenkasten; der Held sammelt Bretter mit dem Handkarren.
~ brettersammelnBegonnen = true
// Spieltest Akt 3 (Bündel A): Das Bretter-Sammeln beginnt am Tag nach dem Turnier.
// Zeitbrücken (9.12.2026): Die Nacht wird erzählt, bevor der Morgen kommt.
Die Frau mit dem weißen Haar heißt Miss Odile. Sie ist Musiklehrerin und leitet den Club seit dreißig Jahren. #sprecher:erzaehler
Für heute ist es genug. Im Notzelt ist ein Feldbett frei, neben deiner Mama. Morgen früh kommst du zu mir. #sprecher:odile #stimmung:nachdenklich
Die Nacht schläfst du im Notzelt auf einem Feldbett neben Mama. Draußen läuft das Wasser ab. #sprecher:erzaehler #licht:nacht #uhr:nacht #szenenbild:brueckeNotzeltNacht
Am nächsten Morgen ist die Halle leer bis auf die Klapptische. #sprecher:erzaehler #uhr:morgen #szenenbild:aus
Miss Odile legt dein Brett in einen leeren Geigenkasten und schließt den Deckel. #sprecher:erzaehler
Da liegt es trocken. Hol es, wenn du es brauchst, nicht vorher. #sprecher:odile #stimmung:nachdenklich
* [Nicken]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 44): kein Handkarren im Bild; er steht draußen.
- Für die Bretter leiht sie dir einen Handkarren; er steht draußen vor der Tür. #sprecher:erzaehler
Wir haben elf Bretter für vierzig Kinder. Vor dem Sturm hatte jede Familie hier eines, geh fragen. #sprecher:odile #stimmung:nachdenklich
{reiheRemyBestanden and reiheLouBestanden and siegePortDelacroixRemyPartie > 0 and siegePortDelacroixLouPartie > 0:Remy und Lou hast du hinter dir. Wenn du um die Nadel spielen willst: Ich bin hier.|Und wenn du um die Nadel spielen willst: erst Remy, dann Lou, dann ich.} #sprecher:odile #stimmung:laechelt
-> END

// Gutachten L3.4, Roman Kapitel 38: Miss Odile schickt den Helden mit dem Geigenkasten zum
// Klavierbauer in der Rue des Facteurs.
=== odile_leim ===
~ leimAuftrag = true
{fotoAmbroseGesehen:Henri in der Rue des Facteurs hat Leim, den guten, für die Bretter, die sich verzogen haben.|In der Rue des Facteurs wohnt ein Klavierbauer. Der hat Leim, den guten, für die Bretter, die sich verzogen haben.} #sprecher:odile #stimmung:laechelt
Den Geigenkasten gibt sie dir mit. #sprecher:erzaehler
* [„Er ist schwer.“]
- Das soll er sein. #sprecher:odile #stimmung:laechelt #pause
{
- not odileHandGegeben:
    // Bretter vor der Nadel (N76, 25.12.2026): Pfeil und Tagebuch zeigen dann auf Remy.
    {
    - not reiheRemyBestanden or siegePortDelacroixRemyPartie == 0: Der Leim hat Zeit. Erst spielst du um die Nadel: Remy zuerst, dann Lou, dann ich. #sprecher:odile #stimmung:laechelt
    - not reiheLouBestanden or siegePortDelacroixLouPartie == 0: Der Leim hat Zeit. Erst spielst du um die Nadel: Lou ist die Nächste, dann ich. #sprecher:odile #stimmung:laechelt
    - else: Der Leim hat Zeit. Erst spielst du um die Nadel, gegen mich. Sag, wenn du so weit bist. #sprecher:odile #stimmung:laechelt
    }
- ambroseSprichtWieder: Und danach hilfst du mir bei dem Dach vom Musikhaus. Frag mich ruhig gleich. #sprecher:odile #stimmung:laechelt
}
-> END

=== odile_alltag ===
// Sicherung für alte Spielstände: Wer schon eine Nadel hat, hat den Clubkampf gespielt.
{nadelPortDelacroix > 0 and not clubkampfPortDelacroixGewertet: -> clubkampf_gewertet ->}
{
- bretterGesammelt >= 4 and leimAuftrag and not ambroseSprichtWieder and not portDelacroixSimultanBestanden: -> odile_vor_simultan ->
- bretterGesammelt >= 4 and ambroseSprichtWieder and not portDelacroixSimultanBestanden: Da bist du ja. Ich habe über das Dach vom Musikhaus nachgedacht. #sprecher:odile #stimmung:laechelt
- else: {~Bauern sind die Melodie. Die Figuren spielen nur dazu.|Hör auf den Takt der Stellung. Nicht auf den Lärm in der Halle.} #sprecher:odile #stimmung:laechelt
}
+ {bretterGesammelt >= 4 and ambroseSprichtWieder and not portDelacroixSimultanBestanden} [„Was kann ich noch für das Musikhaus tun?“]
    -> odile_simultan
+ {simultanGedankt and nadelDesertSprings == 0 and tageszeit != "abend" and tageszeit != "nacht"} [„Noch eine Runde für den Korb?“]
    -> odile_korbrunde
+ {reiheRemyBestanden and reiheLouBestanden and siegePortDelacroixRemyPartie > 0 and siegePortDelacroixLouPartie > 0 and nadelPortDelacroix == 0} [„Ich möchte um die Nadel spielen.“]
    -> odile_clubkampf
+ {nadelPortDelacroix > 0 and nadelPortDelacroix < 3} [„Revanche um eine bessere Nadel?“]
    -> odile_clubkampf
+ [„Bis später, Miss Odile.“]
    -> END

// Befund des Autors (25.12.2026, IMG_3075): Nadel zuerst, dann die Bretter. Der Pfeil zeigte auf Miss
// Odile, sie sagte nur einen Alltagssatz. Jetzt sagt sie, was vor dem Simultan fehlt (Umwege in
// quests.json, portDelacroix.wiederaufbau, Schritt 2).
=== odile_vor_simultan ===
{
- not odileHandGegeben:
    Für das Dach vom Musikhaus plane ich ein Simultan: du an drei Brettern zugleich, gegen die Kinder. #sprecher:odile #stimmung:nachdenklich
    {
    - not reiheRemyBestanden or siegePortDelacroixRemyPartie == 0: Aber erst spielst du um die Nadel. Fang bei Remy an, dann Lou, dann ich. #sprecher:odile #stimmung:laechelt
    - not reiheLouBestanden or siegePortDelacroixLouPartie == 0: Aber erst spielst du um die Nadel. Lou ist die Nächste, dann ich. #sprecher:odile #stimmung:laechelt
    - else: Aber erst spielst du um die Nadel. Gegen mich. Sag, wenn du so weit bist. #sprecher:odile #stimmung:laechelt
    }
- not fotoAmbroseGesehen:
    Erst der Leim. An verzogene Bretter kann ich die Kinder nicht setzen. #sprecher:odile #stimmung:nachdenklich
    Geh zu Henri, dem Klavierbauer, in die Werkstatt in der Rue des Facteurs. Danach spielst du hier für das Dach: ein Simultan gegen die Kinder. #sprecher:odile #stimmung:laechelt
- else:
    Henri bringt mir den Leim selbst vorbei. Bis er trocken ist, haben wir Zeit. #sprecher:odile #stimmung:nachdenklich
    Geh so lange noch einmal in seine Werkstatt. Seine Tochter Céleste sagt, Schach ist etwas für alte Leute. Zeig ihr eine Partie. #sprecher:odile #stimmung:laechelt
    Danach brauche ich dich hier, für ein Simultan gegen die Kinder. #sprecher:odile #stimmung:laechelt
}
->->

=== odile_clubkampf ===
{nadelPortDelacroix > 0:
    Noch einmal? Gut. #sprecher:odile #stimmung:laechelt
    Ich spiele wieder langsam. #sprecher:odile #stimmung:laechelt
    -> odile_clubkampf_wahl
}
// Lektorat 20.11.2026: Nach „Noch nicht“ läuft die Einleitung nicht noch einmal.
{odileClubkampfEingeleitet:
    Miss Odile stellt die Figuren wieder auf. Der Geigenkasten steht geschlossen neben dem Schiedsrichtertisch. #sprecher:erzaehler
    -> odile_clubkampf_wahl
}
~ odileClubkampfEingeleitet = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 47): abends sind wenige Leute in der Halle, niemand kommt herein.
Es ist Abend. Ein paar Leute sind in die Turnhalle gekommen, um zu sehen, wer da in einen Rucksack flüstert. #sprecher:erzaehler #musik:aus #uhr:abend
Du stellst den Geigenkasten neben den Schiedsrichtertisch, geschlossen. Deine Karten liegen auf dem Tisch, mit dem Bild nach unten. #sprecher:erzaehler #gehe:odile>15,6
// Spieltest 9.12.2026 (Nr. 48): Miss Odile und der Held sitzen am Tisch bei der Spendenkasse (#stelle … >sitzt).
Miss Odile setzt sich dir gegenüber an den Tisch, in einem Kleid mit kleinen Notenschlüsseln. #sprecher:erzaehler #stelle:odile>14,6>sitzt:unten #schwenk:odile
Ein Plan ist kein Sprint. Ich will langsam spielen. #sprecher:odile #stimmung:laechelt #stelle:held>14,8>sitzt:oben
Du wirst denken, es passiert nichts. #sprecher:odile #stimmung:laechelt
Es passiert die ganze Zeit etwas. Hör auf die Bauern. #sprecher:odile #stimmung:laechelt
* [Die Hände auf den Tisch legen]
- Bevor ihr anfangt, hörst du ihn. Aus dem Kasten, drei Meter entfernt. #sprecher:erzaehler
Drei Wörter. #sprecher:erzaehler
Spiel deine Partie. #sprecher:ambrose #stimmung:still
Dann ist er fort, und du bist allein mit vierundsechzig Feldern. #sprecher:erzaehler
-> odile_clubkampf_wahl

=== odile_clubkampf_wahl ===
+ [„Ich bin bereit.“]
    // Erst hier gilt die Revanche als begonnen: Wer vorher „Noch nicht.“ sagt, bekommt danach
    // keine Reaktion auf eine alte Partie.
    ~ revanchePortDelacroix = nadelPortDelacroix > 0
    ~ odileClubkampfSpielt = true
    ~ beginnePartie("portDelacroix.clubkampf")
    -> END
+ [„Noch nicht.“]
    Gut. Eine Melodie übt man, bevor man sie spielt. #sprecher:odile #stimmung:laechelt
    -> END

=== odile_nach_partie ===
~ revanchePortDelacroix = false
~ clubkampfPortDelacroixNadel = nadelPortDelacroix
{nadelPortDelacroix > 0 and not clubkampfPortDelacroixGewertet: -> clubkampf_gewertet ->}
{
- ausgangPortDelacroixClubkampf == "sieg" and not odileHandGegeben:
    Ein Plan. Dein erster. #sprecher:erzaehler
    {zuegePortDelacroixClubkampf > 0 and zuegePortDelacroixClubkampf < 15:Er war hässlich und schnell zu Ende, und er gehört dir.|Er war hässlich und langsam, und er gehört dir.} #sprecher:erzaehler
    Miss Odile sieht es an. Sie nickt, im Takt von etwas, das nur sie hört. #sprecher:erzaehler #musik:held.vollstaendig
    Mein König. Immer mein armer König. #sprecher:odile #stimmung:lacht
    Mein Mann hat mir das vierzig Jahre lang gesagt. #sprecher:odile #stimmung:lacht
- ausgangPortDelacroixClubkampf == "sieg":
    Miss Odile legt ihren König um und lächelt. #sprecher:erzaehler
- ausgangPortDelacroixClubkampf == "remis":
    Remis. Zwei Stimmen, ein Akkord. #sprecher:odile #stimmung:laechelt
- else:
    Miss Odile hat gewonnen. Sie sieht nicht aus, als hätte sie gewonnen. #sprecher:erzaehler
}
{not odileHandGegeben: -> odile_hand}
{nadelPortDelacroix > 0:
    Eine bessere Nadel. Ganz ohne Karten. #sprecher:odile #stimmung:laechelt
- else:
    Noch einmal, wenn du willst. Ich bin hier, bis das Musikhaus wieder steht. #sprecher:odile #stimmung:laechelt
}
-> END

// Schritt 4 der Hauptquest portDelacroix.tiefpunkt wartet auf diesen Knoten (quests.json): Sieg
// oder Remis (Nadel) oder der Notausgang (odile_genug). Er setzt nur die Marke und kehrt zurück.
=== clubkampf_gewertet ===
~ clubkampfPortDelacroixGewertet = true
->->

// Niederlage ohne Nadel nach der ersten (die erste beantwortet odile_hand): ein Satz zum Ausgang
// und die nächste Partie, vor dem Notausgang.
=== odile_nach_niederlage ===
{
- odileNiederlagen == 2:
    Miss Odile stellt die Figuren zurück, langsam, eine nach der anderen. #sprecher:erzaehler #schwenk:odile
    Du hast schneller gespielt als beim ersten Mal. Das war nicht besser. #sprecher:odile #stimmung:nachdenklich
- zuegePortDelacroixClubkampf < 15:
    So kurz? Das war ein Auftakt, keine Partie. Hör auf die Bauern, nicht auf die Uhr. #sprecher:odile #stimmung:nachdenklich
- seriePortDelacroixClubkampf >= 3:
    Du kennst mein Lied jetzt. Sing es beim nächsten Mal langsamer, dann hörst du die falsche Note. #sprecher:odile #stimmung:nachdenklich
- else:
    Wieder meine Partie. Hör auf die Bauern, nicht auf die Uhr. #sprecher:odile #stimmung:nachdenklich
}
+ [„Noch einmal.“]
    ~ odileClubkampfSpielt = true
    ~ beginnePartie("portDelacroix.clubkampf")
    -> END
+ [„Nicht jetzt.“]
    Gut. Eine Melodie übt man, bevor man sie spielt. #sprecher:odile #stimmung:laechelt
    -> END

// Notausgang nach der dritten Niederlage ohne Nadel (Balance-Messung 27.11.2026): Der Clubkampf
// gilt als gespielt, eine Nadel gibt es nicht; um sie spielen bleibt offen (odile_alltag).
=== odile_genug ===
Miss Odile stellt die Figuren nicht wieder auf. Sie legt beide Hände flach neben das Brett. #sprecher:erzaehler #schwenk:odile
Dreimal hast du gegen mich gespielt. Dreimal deine eigene Partie, ohne ein Wort aus dem Kasten. #sprecher:odile #stimmung:nachdenklich
Dafür hat der Club diesen Kampf angesetzt. Nicht, um zu sehen, wer gewinnt. #sprecher:odile #stimmung:nachdenklich
Ich schreibe ihn als gespielt ins Buch. Eine Nadel gibt es dafür nicht, die holt man am Brett. #sprecher:odile #stimmung:neutral
-> clubkampf_gewertet ->
{ambroseSprichtWieder and not abschiedGesehen:
    Sie hat recht. Gegen sie zu verlieren lehrt dich etwas. Keine Schande. #sprecher:ambrose #stimmung:still
- else:
    Aus dem Geigenkasten kommt kein Wort. Aber du hast das Gefühl, dass er zugehört hat. #sprecher:erzaehler
}
// Hauptweg (11.12.2026): Miss Odile kennt die Strecke; der Wüstenzug fährt am Bahnhof ab, hält am Canyon, dort beginnt der Canyonpfad.
Der Zug nach Westen fährt auch ohne Nadel, morgens am Bahnhof. Er hält am Canyon, von dort führt der alte Canyonpfad nach Desert Springs. Und das Brett hier bleibt aufgebaut, bis du um sie spielen willst. #sprecher:odile #stimmung:laechelt
-> END

// Kapitel 39: Sie steht auf, und die ganze Halle steht mit ihr. Remy nickt einmal.
=== odile_hand ===
~ odileHandGegeben = true
// Spieltest 9.12.2026 (Nr. 49): Miss Odile steht vom Brett auf (Kapitel 39).
Sie steht auf. Sie ist nicht groß. #sprecher:erzaehler #gehe:odile>15,6
Aber als sie aufsteht, steht die ganze Halle mit ihr auf, und es wird still. #sprecher:erzaehler
Das war deine Partie. Jeder hier hat es gesehen. #sprecher:odile #stimmung:laechelt
Niemand klatscht. Aber Gesichter, die dich nach dem Turnier nicht angesehen haben, sehen dich an. #sprecher:erzaehler
Remy steht zwischen den Tischen, die Trompete unter dem Arm. Er sagt nichts. #sprecher:erzaehler #schwenk:remy
Er nickt. Einmal. #sprecher:erzaehler #pause
{nadelPortDelacroix > 0:
    Die Nadel ist eine kleine Lyra aus Messing, grün angelaufen, wo das Salzwasser war. Miss Odile steckt sie dir an, neben das Glas. #sprecher:erzaehler #gehe:odile>held #schwenk:held
}
// Hauptweg (11.12.2026): Miss Odile kennt die Strecke; der Wüstenzug fährt am Bahnhof ab, hält am Canyon, dort beginnt der Canyonpfad.
Morgen früh fährt am Bahnhof der Wüstenzug nach Westen. Er hält am Canyon, von dort führt der alte Canyonpfad nach Desert Springs. Dort spielt Mira Castillo, in einer Garage am Motel. #sprecher:odile #stimmung:laechelt #schwenk:odile
* [Zum Schiedsrichtertisch gehen]
- Du legst die Hand auf den Geigenkasten. Du öffnest ihn nicht. #sprecher:erzaehler #schwenk:held
Noch nicht. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Benefiz-Simultan (Besuch 2)

=== odile_simultan ===
~ simultanAngeboten = true
Die Bretter sind da, jetzt brauchen wir Geld für das Dach. #sprecher:odile #stimmung:nachdenklich
Spielst du ein Simultan gegen die Kinder der Stadt? Jedes Kind gibt einen Dollar in die Kasse. #sprecher:odile #stimmung:laechelt
+ [„Ich spiele.“]
    -> simultan_aufbau
+ [„Nicht jetzt.“]
    Die Kinder warten. Sie üben solange Springerzüge. #sprecher:odile #stimmung:laechelt
    -> END

// Befund 15 des Autors (10.12.2026, Foto 16): Erzählt wurde ein Simultan gegen drei Kinder, gespielt
// wurden Rätsel. Jetzt sitzen die Kinder an ihren Tischen, der Held geht von Brett zu Brett, und an
// jedem Brett steht eine Stellung, die er halten muss (partieformen.json, portDelacroix.simultan:
// drei Stellungsduelle, mindestens 2 Punkte). Nach dem letzten Brett öffnet die App Miss Odile wieder.
=== simultan_aufbau ===
Drei Tische, drei Kinder. Lou setzt sich an den Tisch links und stellt die Figuren auf, als hätte sie es eilig. #sprecher:erzaehler #stelle:lou>3,10>sitzt:unten #schwenk:3,10
Am zweiten Tisch steht ein Junge aus dem Notzelt. Er will nicht sitzen, im Stehen sieht er besser über das Brett. #sprecher:erzaehler #schwenk:notzeltjunge
Am dritten setzt sich Remy hin, die Arme verschränkt. #sprecher:erzaehler #stelle:remy>7,6>sitzt:unten #schwenk:7,6
Miss Odile hat auf jedem Brett eine Stellung aufgebaut, in der du etwas besser stehst. #sprecher:erzaehler #schwenk:held
Du musst es nur halten. #sprecher:odile #stimmung:laechelt
Neben jedem Brett steht eine Uhr für dich: fünfzehn Minuten bei Lou, acht beim Jungen, drei bei Remy. #sprecher:erzaehler
-> simultan_runde

=== simultan_runde ===
Du gehst zu Lou. Sie zieht schnell, die Bauern zuerst, wie immer. #sprecher:erzaehler #gehe:held>lou
Dann zum Jungen. Er wartet, bis du kommst, und setzt seinen Springer erst, wenn du hinsiehst. #sprecher:erzaehler #gehe:held>notzeltjunge
Dann zu Remy. Er sieht dich nicht an, er sieht nur das Brett. #sprecher:erzaehler #gehe:held>remy
Ein Zug an jedem Brett, dann der nächste Tisch. Während du an Brett eins stehst, laufen deine anderen Uhren weiter. #sprecher:erzaehler
+ [Das Simultan spielen]
    {simultanGedankt:
        ~ simultanKorbrunde = true
        ~ portDelacroixSimultanPunkte = -1
    }
    ~ beginneSimultan("portDelacroix.simultan")
    -> END
+ [„Gleich.“]
    Die Kinder bleiben sitzen. Lou baut die Figuren schon zum zweiten Mal auf. #sprecher:erzaehler #schwenk:3,10
    -> END

// Freiwillige Runde für den Korb (Idee des Autors, 25.12.2026): nur tagsüber und bis zur Nadel in der Wüste,
// danach steht Miss Odile im Musikhaus. Die Punkte −1 heißen „abgebrochen“: dann bleibt es beim Alltag.
=== odile_korbrunde ===
Lou rennt an den linken Tisch, der Junge steht schon am zweiten. #sprecher:erzaehler #stelle:lou>3,10>sitzt:unten #schwenk:3,10
Remy setzt sich an den dritten. #sprecher:erzaehler #stelle:remy>7,6>sitzt:unten #schwenk:7,6
Die Uhren stehen wieder auf Anfang: fünfzehn Minuten, acht, drei. #sprecher:erzaehler #schwenk:held
-> simultan_runde

=== odile_nach_korbrunde ===
~ simultanKorbrunde = false
{portDelacroixSimultanPunkte < 0: -> odile_alltag}
{
- portDelacroixSimultanPunkte >= 3: Drei Punkte aus drei Brettern. Hörst du den Korb? Der klingt nicht mehr hohl. #sprecher:odile #stimmung:laechelt
- portDelacroixSimultanPunkte >= 2: Wieder ein paar Dollar mehr. Das reicht für eine Handvoll Dachziegel. #sprecher:odile #stimmung:laechelt
- portDelacroixSimultanPunkte >= 1: Die Kinder waren stark heute. Für einen Dachziegel reicht es. #sprecher:odile #stimmung:laechelt
- else: Heute gehört der Applaus den Kindern. Ihre Dollar nehme ich trotzdem. #sprecher:odile #stimmung:laechelt
}
Danke. Die Kinder reden den ganzen Abend davon. #sprecher:odile #stimmung:laechelt
-> END

// Nach einem Simultan unter zwei Punkten (portDelacroixSimultanVersucht ohne Bestanden): nur noch alte
// Spielstände. Seit den drei Uhren (25.12.2026) zählt das Simultan nach dem ersten Durchgang immer.
=== odile_simultan_nochmal ===
{portDelacroixSimultanPunkte >= 1: Knapp. Im Korb liegen ein paar Dollar, aber für das Dach reicht es noch nicht.|Die Kinder haben gewonnen und freuen sich. Der Korb ist fast leer.} #sprecher:odile #stimmung:nachdenklich
Noch einmal? Die Kinder bleiben gern sitzen. #sprecher:odile #stimmung:laechelt
+ [Noch eine Runde]
    -> simultan_runde
+ [„Später.“]
    Die Bretter bleiben stehen. #sprecher:odile #stimmung:laechelt
    -> END

// Befund 15 (10.12.2026): Der Junge aus dem Notzelt spielt im Simultan am zweiten Brett.
=== notzeltjunge ===
{not simultanAngeboten:
    „Ich hab den ganzen Morgen Springerzüge geübt“, sagt der Junge. „Falls mal einer gegen mich spielt.“ #sprecher:erzaehler
    -> END
}
„Ich spiel am zweiten Brett“, sagt der Junge. „Ich hab den ganzen Morgen Springerzüge geübt.“ #sprecher:erzaehler
{portDelacroixSimultanVersucht: „Diesmal pass ich besser auf.“|„Du fängst links an, dann komm ich dran. Ich warte hier.“} #sprecher:erzaehler
-> END

=== odile_nach_simultan ===
// Kapitel 40: Remys Entschuldigung; der Held gibt ihm halb recht. Miss Odile gibt die Karte
// Schutzengel (Szene 69).
~ simultanGedankt = true
Nach dem letzten Zug legt jedes Kind einen Dollar in den Korb, Remy als Letzter. #sprecher:erzaehler
{
- portDelacroixSimultanPunkte >= 3: Drei Bretter, drei Punkte. Aus dem Notzelt kam noch viel dazu, der Korb ist voll. #sprecher:erzaehler
- portDelacroixSimultanPunkte >= 2: Aus dem Notzelt kam noch etwas dazu. Der Korb ist gut halb voll. #sprecher:erzaehler
- portDelacroixSimultanPunkte >= 1: Aus dem Notzelt kamen noch ein paar Münzen dazu. Der Boden vom Korb ist bedeckt. #sprecher:erzaehler
- else: Die Kinder haben gewonnen und jubeln. Im Korb liegen nur ihre drei Dollar. #sprecher:erzaehler
}
Remy bleibt am dritten Brett sitzen. #sprecher:erzaehler #stelle:remy>7,6>sitzt:unten #gehe:held>remy
{batisteGetroffen:Ich hab dich beobachtet, die ganzen Tage. Mit dem Karren, bei Batiste.|Ich hab dich beobachtet, die ganzen Tage. Mit dem Karren.} #sprecher:remy #stimmung:still
Du redest mit dem Brett. Ich weiß nicht, warum. #sprecher:remy #stimmung:nachdenklich
Aber du spielst allein. #sprecher:remy #stimmung:nachdenklich
Tut mir leid. Die mit dem Glas haben uns Bildschirme gebracht, als wir Decken gebraucht haben. #sprecher:remy #stimmung:nachdenklich
* [„Du hattest nicht ganz unrecht. Der Zug war nicht von mir.“]
- Remy sieht dich lange an. Dann nimmt er die Trompete aus dem Kasten und spielt das Schnelle. #sprecher:erzaehler #musik:odile.tanz
Die ganze Halle klatscht im Takt. Lou zieht einen Mann aus dem Notzelt zum Tanzen auf die Mitte. #sprecher:erzaehler #gehe:lou>9,9>nebenbei
Miss Odile drückt dir eine Karte in die Hand: ein kleiner Engel mit einem Schild. #sprecher:erzaehler #gehe:odile>held
Damit du nicht wieder etwas verlierst, was dir wichtig ist. #sprecher:odile #stimmung:laechelt
~ gibKarte("schutzengel")
Sie legt die Hand auf den Geigenkasten an deiner Seite. #sprecher:erzaehler
Behalt ihn. Er hat lange keine Geige getragen, jetzt hat er wieder eine Aufgabe. #sprecher:odile #stimmung:laechelt
{nadelDesertSprings > 0:Und jetzt hängen wir zusammen das Schild am Musikhaus auf.|Und wenn du aus der Wüste zurückkommst, hängen wir zusammen das Schild am Musikhaus auf.} #sprecher:odile #stimmung:laechelt
Du siehst ihn an. Der Deckel steht offen. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Remy

=== remy ===
{hierKarte == "portDelacroix.musikhaus": -> remy_versoehnt}
{not amplatz: -> remy_unterwegs}
{
- not tiefpunktGesehen: -> vorwurf
// Erst die Reihe, dann die Versöhnung: Wer das Simultan vor Remys Reihe spielt, darf die Reihe
// nicht verlieren (Sackgasse in der Gesamtsimulation, 10.11.2026).
- not brettersammelnBegonnen: -> remy_erst_odile
- not reiheRemyBestanden: -> remy_reihe
- siegePortDelacroixRemyPartie == 0: -> remy_partie
- simultanGedankt: -> remy_versoehnt
- else: -> remy_alltag
}

=== remy_reihe ===
Remy poliert seine Trompete und sieht dich nicht an. #sprecher:erzaehler
Du willst um die Nadel spielen? Dann zeig mir, dass du Bauern verstehst, ohne Flüstern. #sprecher:remy #stimmung:bitter
+ [„Gib mir deine Aufgaben.“]
    ~ beginneAufgaben("portDelacroix.reiheRemy")
    -> END
+ [„Nicht jetzt.“]
    Dann nicht. Ich übe solange Tonleitern. #sprecher:remy #stimmung:bitter
    -> END

=== remy_erst_odile ===
Remy zeigt mit dem Kinn zum Schiedsrichtertisch. #sprecher:erzaehler
Erst zu Miss Odile. Sie hat dein Brett. #sprecher:remy #stimmung:bitter
-> END
=== remy_alltag ===
{~Tonleitern, jeden Tag. Auch ohne Dach.|Meine Großmutter sagt, ich soll netter sein. Ich bin nett, zu Leuten, die ich kenne.|Perfect Move wollte uns Bildschirme schenken. Wir wollten ein Dach.} #sprecher:remy #stimmung:nachdenklich
-> END

=== remy_versoehnt ===
// Nach der Eröffnung (musikhausOffen) redet Remy nicht mehr von ihr (Ansprechprobe, 19.11.2026).
{musikhausOffen:
    {~Mein Stück von der Eröffnung wird nie ganz fertig. Ich spiele es jeden Dienstag ein bisschen anders.|Du hast das Schild gerade aufgehängt, ich habe nachgemessen. Gerade genug.|Im Musikhaus klingt die Trompete besser als in der Turnhalle. Das Holz singt mit.} #sprecher:remy #stimmung:laechelt
    -> END
}
{~Willst du hören, was ich zur Eröffnung des Musikhauses spiele? Es ist noch nicht fertig.|Du spielst wie jemand, der was verloren hat. Ich weiß, wie das ist: Der Sturm hat meine Trompete auch fast genommen.|Komm zur Eröffnung. Ich spiele, du hängst das Schild auf.} #sprecher:remy #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Lou

=== lou ===
{hierKarte == "portDelacroix.musikhaus": -> lou_alltag}
{not amplatz: -> lou_unterwegs}
{
- not tiefpunktGesehen: -> vorwurf
- not brettersammelnBegonnen or not reiheRemyBestanden: -> lou_warten
- not reiheLouBestanden: -> lou_reihe
- not lernkartePlanfinder: -> lou_karte
- siegePortDelacroixLouPartie == 0: -> lou_partie
- else: -> lou_alltag
}

// Lernkarte aus der Lektion (RO11, 15.11.2026): Nach ihrer Reihe (Pläne mit Läufern) gibt Lou den
// Planfinder.
=== lou_karte ===
~ lernkartePlanfinder = true
// Rückmeldung nach der Runde (Durchlauf S1, 11.12.2026): Bestanden gilt schon ab 75 %; volles Lob nur mit …Fehlerfrei (App, regeln/dialogvariablen.ts).
{reiheLouFehlerfrei:Du hast in jeder Stellung einen gefunden. Einen Plan, meine ich.|Du hast in meinen Stellungen welche gefunden. Pläne, meine ich.} #sprecher:lou #stimmung:laechelt
{hatKartePlanfinder:
    Die Karte hast du schon? Dann leg ich sie zu den Muscheln. #sprecher:lou #stimmung:laechelt
- else:
    Aus der Eierschachtel, zwischen zwei Muscheln, zieht sie eine Karte: ein Brett mit einem Pfeil zu einem Flügel. #sprecher:erzaehler
    Erst fragen, wo. Dann wie. #sprecher:lou #stimmung:laechelt
    Die ist für dich. Ich hab den Plan ja schon im Kopf. #sprecher:lou #stimmung:laechelt
    ~ gibKarte("planfinder")
}
-> END

=== lou_warten ===
{not louGetroffen:
    {angesprochen:Ein Mädchen kommt zu dir, eine Eierschachtel voller Muscheln in den Händen, eine Sorte pro Fach.|Ein Mädchen sortiert Muscheln in eine Eierschachtel, eine Sorte pro Fach.} #sprecher:erzaehler
}
~ louGetroffen = true
{brettersammelnBegonnen:Lou. Erst Remy, dann ich.|Lou. Erst Miss Odile, dann Remy, dann ich.} #sprecher:lou #stimmung:neutral
So ist die Reihenfolge. Remy hat sie erfunden. #sprecher:lou #stimmung:laechelt
-> END

=== lou_reihe ===
{not louGetroffen:
    ~ louGetroffen = true
    {angesprochen:Ein Mädchen kommt zu dir, eine Eierschachtel voller Muscheln in den Händen, eine Sorte pro Fach.|Ein Mädchen sortiert Muscheln in eine Eierschachtel, eine Sorte pro Fach.} #sprecher:erzaehler
    Lou. Ich sammle Muscheln und Pläne. #sprecher:lou #stimmung:laechelt
}
Ich hab einen Plan. Er ist noch nicht fertig, aber er ist gut. #sprecher:lou #stimmung:laechelt
Findest du in meinen Stellungen auch einen? Mit Läufern. #sprecher:lou #stimmung:laechelt
Läufer sind wichtig für Pläne. #sprecher:lou #stimmung:laechelt
+ [„Zeig her.“]
    ~ beginneAufgaben("portDelacroix.reiheLou")
    -> END
+ [„Nicht jetzt.“]
    Gut. Ein Plan braucht Zeit. #sprecher:lou #stimmung:laechelt
    -> END

=== lou_alltag ===
{musikhausOffen:
    {~Mein Muschelregal steht neben dem Klavier. Die Muscheln hören jetzt jeden Tag Musik.|Miss Odile sagt, ein Plan ist kein Sprint. Ich renne trotzdem gern, jetzt sogar durch einen ganzen Saal.|Im Musikhaus habe ich einen eigenen Tisch mit einem Brett aus der Stadt. Das hast du gebracht.} #sprecher:lou #stimmung:laechelt
    -> END
}
{~Diese Muschel hat elf Rillen, die hier zwölf. Das ist ein Plan, glaube ich.|Miss Odile sagt, ein Plan ist kein Sprint. Ich renne trotzdem gern.|Wenn das Musikhaus fertig ist, kriege ich ein Regal für meine Muscheln.} #sprecher:lou #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Ansehen (Runde 6)

=== spendenkasse ===
{musikhausOffen:
    Der Korb ist leer. Auf dem Zettel steht jetzt: „Danke.“ #sprecher:erzaehler
    -> END
}
{angesehenSpendenkasse:
    Im Korb liegt mehr als vorher. Jemand hat einen Zettel dazugelegt: „Für neue Bretter.“ #sprecher:erzaehler
    -> END
}
~ angesehenSpendenkasse = true
Ein Korb, daran ein Zettel: „Für das Musikhaus.“ Darin Münzen, ein Knopf und eine Busfahrkarte. #sprecher:erzaehler
-> END

=== notenheft ===
{angesehenNotenheft:
    Das Notenheft trocknet. Die Seiten wellen sich, die Töne bleiben. #sprecher:erzaehler
    -> END
}
~ angesehenNotenheft = true
Ein Notenheft, aufgequollen vom Hochwasser. Auf dem Umschlag steht in Bleistift: „Nicht wegwerfen. Spielt noch.“ #sprecher:erzaehler
{ambroseSprichtWieder and not abschiedGesehen: Musik und Schach. Beides wird nicht schlechter, wenn es nass wird. #sprecher:ambrose #stimmung:laechelt}
-> END

=== plakat_turnhalle ===
{angesehenPlakatTurnhalle:
    „Wir spielen weiter.“ Jemand hat ein Herz daneben gemalt. #sprecher:erzaehler
    -> END
}
~ angesehenPlakatTurnhalle = true
Ein handgemaltes Plakat an der Wand: „Wir spielen weiter. Jeden Abend, solange das Licht reicht.“ #sprecher:erzaehler
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden ein Satz von Remy, sonst wie bisher.
=== remy_reihe_danach ===
{not reiheRemyBestanden: -> remy}
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 45): Remy hält die Trompete danach weiter.
Remy klemmt die Trompete unter den Arm. #sprecher:erzaehler
Bauern verstehst du. Ohne Flüstern – gut. #sprecher:remy #stimmung:nachdenklich
Lou hat auch Aufgaben. Mit Plänen. #sprecher:remy #stimmung:neutral
Hör ihr zu, sie redet schnell. #sprecher:remy #stimmung:neutral
-> END

// Revanche um eine bessere Nadel, die keine bessere Nadel brachte (Spieler-Durchlauf mit schwachem
// Spieler, 19.11.2026): Vorher folgte nur ein Alltagssatz, jetzt geht odile auf den Ausgang ein.
// Abgebrochen: keine Reaktion, weiter wie sonst.
=== odile_nach_revanche ===
~ revanchePortDelacroix = false
{
- ausgangPortDelacroixClubkampf == "sieg":
    Gewonnen, aber die Nadel bleibt dieselbe. Der Takt stimmte trotzdem. #sprecher:odile #stimmung:laechelt
- ausgangPortDelacroixClubkampf == "remis":
    Remis. Zwei Stimmen, ein Akkord – deine Nadel bleibt. #sprecher:odile #stimmung:neutral
- ausgangPortDelacroixClubkampf == "niederlage":
    Diesmal hatte ich den Takt. Deine Nadel bleibt, wie sie ist. #sprecher:odile #stimmung:laechelt
- else:
    -> odile
}
+ {nadelPortDelacroix < 3} [„Noch einmal.“]
    ~ revanchePortDelacroix = true
    ~ odileClubkampfSpielt = true
    ~ beginnePartie("portDelacroix.clubkampf")
    -> END
+ [„Nicht jetzt.“]
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt lou zu manchen Stunden
// woanders hin (Bank an den Gleisen draußen);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== lou_unterwegs ===
{
- tageszeit == "tag":
    Lou steht im Kaffeeladen und sortiert Zuckertütchen nach Farben. #sprecher:erzaehler
    Weiß, braun, weiß. Das ist kein Plan. Das ist ein Muster. #sprecher:lou #stimmung:laechelt
- else:
    Lou sitzt draußen auf der Bank an den Gleisen und sortiert Muscheln nach der Zahl ihrer Rillen. #sprecher:erzaehler
    Elf, zwölf, elf. Das ist kein Plan. Das ist ein Muster. #sprecher:lou #stimmung:laechelt
}
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt remy zu manchen Stunden
// woanders hin (Bank an den Gleisen draußen);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== remy_unterwegs ===
{
- tageszeit == "morgen":
    Remy steht draußen beim Gebäckstand, die Trompete im Kasten zu seinen Füßen, und wartet. #sprecher:erzaehler
    Zu früh. Die Halle ist noch zu. #sprecher:remy #stimmung:bitter
- tageszeit == "tag":
    {simultanGedankt:Remy steht im Kaffeeladen, isst ein Sandwich und hebt kurz die Hand.|Remy steht im Kaffeeladen und isst ein Sandwich, ohne dich anzusehen.} #sprecher:erzaehler
    Mittag. Danach bin ich wieder in der Halle. #sprecher:remy #stimmung:bitter
- else:
    Remy sitzt draußen auf der Bank an den Gleisen, die Trompete im Kasten auf dem Schoß, und {simultanGedankt:rückt ein Stück|sieht nicht auf}. #sprecher:erzaehler
    {simultanGedankt:Feierabend. Setz dich, wenn du willst. #sprecher:remy #stimmung:laechelt|Feierabend. Auch für dich. #sprecher:remy #stimmung:bitter}
}
-> END

// Pflichtpartie nach der Reihe (Wunsch des Autors 14.12.2026): Remy muss geschlagen werden, bevor
// der Clubchef spielt (quests.json, Ausgang nur Sieg). Rückmeldung in clubpartien.remy_partie_danach.
=== remy_partie ===
{ausgangPortDelacroixRemyPartie == "": Die Reihe war das eine. Jetzt eine richtige Partie, ohne Hilfe vom Club.|Noch eine. Ich greife wieder an, das weißt du.} #sprecher:remy #stimmung:laechelt
+ [Hinsetzen und spielen]
    ~ beginnePartie("portDelacroix.remyPartie")
    -> END
+ [„Später.“]
    -> END

// Pflichtpartie nach der Reihe (Wunsch des Autors 14.12.2026): Lou muss geschlagen werden, bevor
// der Clubchef spielt (quests.json, Ausgang nur Sieg). Rückmeldung in clubpartien.lou_partie_danach.
=== lou_partie ===
{ausgangPortDelacroixLouPartie == "": Du kennst jetzt die Pläne mit den Läufern. Zeig mir, dass du sie auch spielst.|Noch eine? Ich hab Zeit, die Muscheln laufen nicht weg.} #sprecher:lou #stimmung:laechelt
+ [Hinsetzen und spielen]
    ~ beginnePartie("portDelacroix.louPartie")
    -> END
+ [„Später.“]
    -> END

// Nach der Eröffnung verbringen Odile, Remy und Lou den Abend im Musikhaus (tagesablaeufe.json, 28.12.2026):
// Vorher war der Saal leer, obwohl der Text dort Figuren und Trompete hörte.
=== odile_musikhaus ===
Miss Odile steht zwischen den Tischen und schließt kurz die Augen. #sprecher:erzaehler
{~Hör mal. Figuren und eine Trompete. So hat dieses Haus immer geklungen.|Abends gehört der Saal allen. Tagsüber findest du mich in der Turnhalle, da sind die Kinder.} #sprecher:odile #stimmung:laechelt
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== odile_unterwegs ===
{
- tageszeit == "morgen":
    Miss Odile steht im Kaffeeladen, einen Becher schwarzen Kaffee in der Hand, und setzt sich nicht. #sprecher:erzaehler
    Um neun schließe ich die Halle auf. Komm dann, vorher bin ich nur ein Mensch mit Kaffee. #sprecher:odile #stimmung:laechelt
- else:
    Miss Odile steht vor der Turnhalle beim Gebäckstand und isst ein Beignet aus der Papiertüte. #sprecher:erzaehler
    Zehn Minuten Mittag. Danach in der Halle, dann reden wir. #sprecher:odile #stimmung:laechelt
}
-> END

// Mitspieler am Turniertag (Auftrag 23.12.2026): Zwei Paare sitzen an den Klapptischen, bis Remys Vorwurf
// das Turnier beendet (orte.json, wenn: nicht tiefpunktGesehen).
=== mitspieler ===
{~Beide sehen auf das Brett. Keiner sieht auf.|Eine Hand schwebt über einem Bauern und zieht sich wieder zurück.|Hier läuft eine Partie. Du gehst leise weiter.} #sprecher:erzaehler
-> END
