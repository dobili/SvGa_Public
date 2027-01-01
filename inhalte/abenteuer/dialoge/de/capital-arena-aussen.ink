// Ort: Capital Arena außen (Akt 4): Vorplatz mit Treppe und Fahnen, langer Sommerabend (Story-Bibel
// 27.4 und 28).
//
// Szenen der Bibel (Abschnitt 29): Ankunft vom Leuchtturm (Ende von Szene 102), 103 Die Capital
// Arena (beim ersten Betreten der Halle: Juno liest die Liga vor, Dr. Lin und Nova gehen zur
// Turnierleitung), 109 Abschied (nach dem Finale auf der Treppe, danach Feier und Heimkehr als Bilder).
// Einstiege wie in orte.json: ankunft_zu_fuss, mama, juno, weg_ghost, halle_betreten, treppe,
// testteam (Auflösung der Wegsperren, 32_Wegsperren.md).
//
// Die Liga zählt Ink aus den Nadeln der acht Clubs (R22: Gold 3, Silber 2, Bronze 1; Bronze-Liga ab
// 8, Silber ab 16, Gold ab 22 Punkten). Variablen: nadel<Ort> und ausgangCapitalArenaFinale setzt
// die Hülle (R42), novaHilfeZugesagt crossroads-raststaette.ink; die übrigen setzt diese Datei.

EXTERNAL gibFund(kennung)
EXTERNAL reise(karte, ausloeser)

// Nur beim ersten Mal erzählt, danach bleiben Juno und Mama ohne Zeile, die den Spieler anhält
// (Hauptchat, 22.12.2026).
VAR stunde = 12
VAR halleBleibenErzaehlt = false
VAR abeGetroffen = false
VAR ausgangGhostTownFernpartie = ""
VAR finaleBesprochen = false
VAR rivalin = false
VAR halbfinaleVorne = false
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
VAR nadelMapleFalls = 0
VAR nadelCedarCreek = 0
VAR nadelRiverton = 0
VAR nadelIronwood = 0
VAR nadelSiliconBay = 0
VAR nadelPortDelacroix = 0
VAR nadelDesertSprings = 0
VAR nadelSummitCity = 0
VAR ankunftCapitalArenaGesehen = false
VAR arenaGesehen = false
VAR ausgangCapitalArenaFinale = ""
VAR abschiedGesehen = false
VAR weltschachtagErledigt = false
VAR novaHilfeZugesagt = false
VAR angesehenFahnen = false
VAR wandererSeitenZurueck = 0
VAR buchGeschenkt = false
VAR buchSigniert = false
VAR preisbuchErhalten = false
VAR wandererCapitalGetroffen = false
// Aus capital-arena-halle.ink und weg-ghost-capital.ink (nur gelesen).
VAR zugerratenTurm = false
VAR wandererGetroffen = false
// Wegsperren (32_Wegsperren.md): testteamStand setzen die Wege 2, 5 und 9 (3 = Seitenwechsel).
VAR testteamStand = 0
VAR testteamArenaGesehen = false

=== function ligapunkte() ===
~ return nadelMapleFalls + nadelCedarCreek + nadelRiverton + nadelIronwood + nadelSiliconBay + nadelPortDelacroix + nadelDesertSprings + nadelSummitCity

=== function finaleGespielt() ===
~ return ausgangCapitalArenaFinale != "" and ausgangCapitalArenaFinale != "abgebrochen"

// ---------------------------------------------------------------- Ankunft und Wege

=== ankunft_zu_fuss ===
{ankunftCapitalArenaGesehen:
    Der Weg vom See endet am Vorplatz der Capital Arena. #sprecher:erzaehler #schwenk:ca7Arena
    -> END
}
{not abeGetroffen:
    Der Mann am Turm hat ein Brett. Lass uns einen Augenblick bleiben. #sprecher:ambrose #stimmung:laechelt
    -> END
}
~ ankunftCapitalArenaGesehen = true
// Szenenbild (29.11.2026): die Nacht im Hotel mit Blick auf die Arena, am Morgen wieder der Vorplatz.
Am Abend fahrt ihr in die Hauptstadt und schlaft in einem Hotel, von dessen Fenster aus man die Arena sieht. #sprecher:erzaehler #pause:2 #uhr:abend #szenenbild:hotelArena
Am Morgen steht ihr davor. #sprecher:erzaehler #uhr:morgen #szenenbild:aus
// Roman Kapitel 60: die Arena als weiße Muschel, die Busse aller Städte, alle auf der Treppe.
* [Hinsehen]
- Die Arena ist rund und weiß, mit einem Dach wie eine Muschel. Über dem Eingang hängt das Band mit acht Gesichtern. #sprecher:erzaehler #musik:arena #schwenk:ca7Arena
Deines hat noch immer Ketchup am Kinn. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 15): Busse, Kleinbus, Lastwagen und Pick-up stehen auf der Karte, die Kamera blieb am Eingang; jetzt schwenkt sie zu jedem.
Auf dem Platz stehen Busse. Der graue mit den Rostflecken, daneben ein Pick-up mit einem Zahnstocher am Rückspiegel. #sprecher:erzaehler #schwenk:cr12WerksbusRost
Ein Kleinbus mit „RIVERTON“ aus Klebeband. #sprecher:erzaehler #schwenk:ca12KleinbusRiverton
Ein türkisfarbener Lastwagen, aus dem es dampft. #sprecher:erzaehler #schwenk:sbFoodtruck
// Befund des Autors (28.12.2026): Nach dem Weltschachtag am See hat man einige von ihnen gerade erst getroffen.
{weltschachtagErledigt:Da sind sie wieder. Und all die anderen auch.|Sie sind alle gekommen.} #sprecher:mutter #stimmung:ueberrascht #schwenk:coachDelgadoTreppe
* [Zur Treppe sehen]
- Coach Delgado zählt Köpfe. Mrs. Okafor sehr aufrecht neben Mr. Boateng mit seinem besten Hut. #sprecher:erzaehler #schwenk:coachDelgadoTreppe
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 17 bis 19): Slick ohne Kinder, Dot steht im Bild neben Slick, Lin trägt im Bild den Kittel; Mira und Tomás stehen neben Lou (Schwenk auf Lou zeigt alle fünf).
Slick, und neben ihm Dot mit Lockenwicklern. #sprecher:erzaehler #schwenk:slickTreppe
Big Joe, so breit wie zwei, und Dr. Lin. #sprecher:erzaehler #schwenk:bigJoeTreppe
Miss Odile, Remy, Lou. Mira neben Tomás, auf Zehenspitzen. #sprecher:erzaehler #schwenk:louTreppe
Ward steht ein wenig abseits und betrachtet alles, als wäre es eine Stellung. #sprecher:erzaehler #schwenk:wardTreppe
Acht Clubs. Acht Nadeln an deiner Jacke, und zu jeder gehört ein Gesicht. #sprecher:erzaehler #pause #schwenk:held
Das kommt ins Tagebuch. Ich hab zwei dabei. #sprecher:juno #stimmung:froh
Eins für die Nadeln, eins für die Gesichter. #sprecher:juno #stimmung:froh
-> END

=== weg_ghost ===
Der Weg führt zurück zum Leuchtturm und weiter nach Ghost Town. #sprecher:erzaehler
{arenaGesehen and not abschiedGesehen and not halleBleibenErzaehlt:
    ~ halleBleibenErzaehlt = true
    Juno und Mama bleiben in der Halle, bei den anderen. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Die Capital Arena (Szene 103)

=== halle_betreten ===
{arenaGesehen:
    Du gehst durch die Glastür in die Halle. #sprecher:erzaehler
    -> END
}
// Nachts vor dem Wechsel, draußen auf der Treppe (orte.json halleTuer, `wenn`): Danach ist es Morgen, der
// Held geht hinein, und die Halle steht nach der neuen Uhrzeit da (Verifizierer, 24.12.2026: Sie blieb
// leer, weil sie noch um drei Uhr aufgestellt war). Die Ankunft drinnen ist dann der Eingang der Halle.
{stunde >= 21 or stunde < 7:
    Die Türen sind noch zu. Du setzt dich auf die Stufen und wartest, bis jemand von innen aufschließt. #sprecher:erzaehler #uhr:morgen #licht:tag
    -> END
}
-> arena_ankunft

=== arena_ankunft ===
~ arenaGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 21): Keine Tribünen im Kreis und keine Wandbildschirme am Eingang; Kamera zur Bühne mit Tribünen, Scheinwerfern und Bildschirmen, dann zurück.
Drinnen in der Turnierhalle ist es kühl und hallt. Vorn die Bühne, Tribünen an beiden Seiten, Scheinwerfer, Tische in langen Reihen. #sprecher:erzaehler #musik:aus #schwenk:ca12BuehneTief
Über den Tribünen laufen auf Bildschirmen Partien, die niemand spielt. #sprecher:erzaehler
Sechzehn Punkte für Silber, zweiundzwanzig für Gold. Du hast … {ligapunkte()}. #sprecher:juno #stimmung:neutral #schwenk:held
{
- ligapunkte() >= 22:
    Gold-Liga. Und es ist mir vollkommen egal. #sprecher:juno #stimmung:froh
- ligapunkte() >= 16:
    Du spielst in der Silber-Liga. Und es ist mir vollkommen egal. #sprecher:juno #stimmung:froh
- else:
    Bronze-Liga. Du bist dabei, und alles andere ist mir vollkommen egal. #sprecher:juno #stimmung:froh
}
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 22 und 23): Lin steht am Pressetisch (Szene), Nova sitzt an Tisch eins; Schwenk auf beide.
Am Pressetisch steht Dr. Lin mit einer Mappe. #sprecher:erzaehler #schwenk:lin
An Tisch eins sitzt ein Mädchen in einem zu großen Pullover. Nova dreht sich um. Sie sieht dich über die ganze Halle hinweg und nickt – einmal. #sprecher:erzaehler #pause #schwenk:nova
Die Turnierleiterin hebt eine Liste über den Kopf. Wer spielt, meldet sich bei ihr, die erste Runde beginnt gleich. #sprecher:erzaehler #schwenk:turnierleiterin
~ gibFund("teilnehmerausweis")
* [Den Teilnehmerausweis anstecken]
- Heute ist Ruhe am Brett. Und heute spielt man ehrlich. #sprecher:ambrose #stimmung:froh #schwenk:held
Es ist lange her, dass ich das von einem Turnier sagen konnte. #sprecher:ambrose #stimmung:froh
* [„Warst du je auf so einem?“]
- Dreihundert Leute in einem Saal in New York. Ich fand es gewaltig. #sprecher:ambrose #stimmung:laechelt
Das hier sind dreitausend. Und kein Einziger raucht. #sprecher:ambrose #stimmung:lacht
-> END

// ---------------------------------------------------------------- Mama und Juno

=== mama ===
{
- finaleGespielt():
    Ich bin so stolz auf dich, {held}. {ausgangCapitalArenaFinale == "sieg":Nicht wegen des Titels. }Wegen allem. #sprecher:mutter #stimmung:froh
- arenaGesehen:
    Ich hab Kaffee für alle. Und Brötchen. #sprecher:mutter #stimmung:laechelt
    Und ein Pflaster, falls du dich am Brett stößt. #sprecher:mutter #stimmung:laechelt
- else:
    Geh ruhig rein. Ich warte hier mit Juno auf die anderen. #sprecher:mutter #stimmung:laechelt
}
-> END

=== juno ===
{
- finaleGespielt():
    Ich hab alles ins Tagebuch geschrieben. Mit Glitzer, diesmal ganz viel. #sprecher:juno #stimmung:froh
- else:
    {~Ich zähle deine Punkte, und zwar laut. Damit es alle hören.|Slick hat mir ein Autogramm gegeben. Auf die Hand.|Wenn du gewinnst, hüpfe ich. Wenn nicht, hüpfe ich auch.} #sprecher:juno #stimmung:froh
}
-> END

// Anwesenheit (28.11.2026): Die acht Clubs stehen auf der Treppe, bis {held} die Halle betritt
// (orte.json, capitalArena.<name>Treppe, wenn nicht arenaGesehen).
=== treppe_gaeste ===
{~Sie winken dir zu. Drinnen geht es gleich los.|Jemand klopft dir auf die Schulter. Hinein mit dir.|Auf der Treppe rücken alle ein Stück, damit du durchkommst.} #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Abschied (Szene 109)

=== treppe ===
{
- not finaleGespielt():
    Die breite Treppe vor der Arena. Am Abend wird hier gefeiert, sagt man. #sprecher:erzaehler
    -> END
- not finaleBesprochen:
    Drinnen ruft jemand deinen Namen. {rivale}. #sprecher:erzaehler
    -> END
- abschiedGesehen:
    Auf der Treppe vor der Arena ist es still geworden. Nur die Fahnen bewegen sich noch. #sprecher:erzaehler
    -> END
}
-> abschied

=== abschied ===
// Roman Kapitel 66: Ambrose sitzt zum fünften Mal auf einer Treppe. Alle drei Wahlen der Bibel
// kommen nacheinander. Danach Abspann und Reise auf den Dachboden (Epilog in
// maple-falls-dachboden.epilog). Klang: abschied.treppe, abschied, ambrose.nichtSpaeter.
// abschiedGesehen setzt erst abschied_ende: Die App sichert die Variablen bei jedem neuen Knoten,
// Abspann und Reise kommen aber erst am Ende des Gesprächs. Wer mitten im Abschied die App schloss,
// fand danach nur noch „Auf der Treppe … still geworden“, ohne Abspann und Epilog (schwacher
// Spieler im Spieler-Durchlauf, 19.11.2026). So beginnt der Abschied nach dem Neuladen von vorn.
Der Abend ist lang und golden. Unten auf dem Platz knattern die Fahnen im Wind. #sprecher:erzaehler #musik:abschied.treppe #uhr:abend #licht:abend #schwenk:fahnen
Du gehst die Treppe hinauf, ganz nach oben. #sprecher:erzaehler #schwenk:held #gehe:held>39,30
Du hältst das alte Brett in den Händen und stellst die Figuren von Junos Reisebrett darauf. Die Schlussstellung der Fernpartie, so wie sie im Saloon stand. #sprecher:erzaehler
Er steht neben dir, die Hände auf dem Rücken. Durch ihn hindurch siehst du die Fahnen. #sprecher:erzaehler #geist:ambrose
* [„Hast du es gesehen?“]
- Jeden Zug. Ich habe an der Wand gestanden und mir auf die Zunge gebissen. #sprecher:ambrose #stimmung:laechelt
Die Großmeisterin hat mich angesehen, als wüsste sie es. #sprecher:ambrose #stimmung:laechelt
Du weißt, was ich mir in Ghost Town gewünscht habe. Eine so schöne Partie habe ich nicht zu wünschen gewagt. #sprecher:ambrose #stimmung:laechelt
* [„War es richtig?“]
- Ich weiß es nicht. Ich habe es nicht nachgerechnet. #sprecher:ambrose #stimmung:lacht
Ich wollte nicht. #sprecher:ambrose #stimmung:lacht
// Fall 7 der strengen Prüfung Akt 4 (9.12.2026): erst ein kurzes Stück im Bild, außer Sicht weiter zum Ausgang.
Unten machen sich {rivale} und {rv_sein} Vater auf den Weg, das Formular zwischen sich, jeder hält eine Ecke. Graham Hale hat keinen Stift in der Hand. #sprecher:erzaehler #gehe:victorAbschied>36,40;grahamAbschied>36,41 #schwenk:39,40
-> abschied_rede

=== abschied_rede ===
Ich muss dir etwas sagen. Hör zu, ich sage es nur einmal. #sprecher:ambrose #stimmung:nachdenklich #schwenk:held #gehe:victorAbschied>wegGhost>nebenbei;grahamAbschied>wegGhost>nebenbei
Ich wollte eine Partie ohne Makel. Ich habe sie nicht bekommen. #sprecher:ambrose #stimmung:nachdenklich
{
- ausgangGhostTownFernpartie == "sieg":
    Die Fernpartie hast du für uns gewonnen, mit einem Fehler darin. Ich habe gejubelt, ganz ohne Haltung. #sprecher:ambrose #stimmung:froh
- ausgangGhostTownFernpartie == "remis":
    Die Fernpartie ist remis, mit einem Fehler darin. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Die Fernpartie hatte einen Fehler darin. #sprecher:ambrose #stimmung:nachdenklich
}
{halbfinaleVorne:Im Halbfinale hast du gezählt, statt zu hoffen. Ohne Makel war es trotzdem nicht.|Das Halbfinale war lange ein einziges Zittern.} #sprecher:ambrose #stimmung:nachdenklich
* [„Tut mir leid.“]
- Sei still. Ich bin noch nicht fertig. #sprecher:ambrose #stimmung:froh #musik:abschied
Ich habe etwas Besseres bekommen. #sprecher:ambrose #stimmung:froh
* [Zuhören]
- Eine Lehrerin, die gekündigt hat. Ein Mädchen, das zwei Titel zurückgibt. {ausgangCapitalArenaFinale == "sieg":{rivalin:Ein Mädchen, das vor Freude rennt, weil es verloren hat.|Einen Jungen, der vor Freude rennt, weil er verloren hat.}|{rivalin:Ein Mädchen, das mit einem Blatt Papier zu seinem Vater rennt.|Einen Jungen, der mit einem Blatt Papier zu seinem Vater rennt.}} #sprecher:ambrose #stimmung:laechelt
Menschen, die kämpfen. Die Fehler machen, und wachsen. #sprecher:ambrose #stimmung:laechelt #pause:2
Das ist es, was schön ist an diesem Spiel. Nicht die Züge. #sprecher:ambrose #stimmung:laechelt
Die waren nie das Schöne. #sprecher:ambrose #stimmung:laechelt
Du hast mir das gezeigt. Ein Kind, das einen König hält wie einen Suppenlöffel. #sprecher:ambrose #stimmung:lacht
* [„Danke.“]
- Wofür? #sprecher:ambrose #stimmung:ueberrascht
* {zugerratenTurm} [„Für ‚Was hängt?‘ und für den Turm heute.“]
* {not zugerratenTurm} [„Für ‚Was hängt?‘ und für heute.“]
- Das war das Geringste. Das weiß jeder. #sprecher:ambrose #stimmung:lacht
-> abschied_verbeugung

=== abschied_verbeugung ===
Die Sonne steht tief. Er ist jetzt so durchsichtig, dass du nicht mehr sicher bist, ob du ihn siehst. #sprecher:erzaehler
* [„Ich werde dich vermissen.“]
- Das hoffe ich doch. Ich war lange genug eine Fußnote. #sprecher:ambrose #stimmung:laechelt
Ich möchte wenigstens einem Menschen fehlen. #sprecher:ambrose #stimmung:laechelt
Und ich dich. Wo immer man das tut, wohin ich gehe. #sprecher:ambrose #stimmung:nachdenklich
Er tritt einen Schritt zurück und macht eine kleine, steife Verbeugung. Wie am ersten Tag. #sprecher:erzaehler #gehe:ambrose>zurueck
Ambrose Whitlock, zu Diensten. Es war mir eine Ehre, {held}. #sprecher:ambrose #stimmung:laechelt
* [„Später?“]
- Er sieht dich an. #sprecher:erzaehler #musik:aus #pause:2
Dann lacht er, laut, von ganz unten. Das Lachen vom Steg und aus der Garage. #sprecher:erzaehler
Nein. Dieses eine Mal nicht später. #sprecher:ambrose #stimmung:lacht #musik:ambrose.nichtSpaeter
-> abschied_ende

=== abschied_ende ===
~ abschiedGesehen = true
Das Licht verändert sich, wie wenn eine Wolke weiterzieht. Du stehst allein auf der Treppe. #sprecher:erzaehler #pause:3 #figur:ambrose:aus
In deinen Händen liegt ein Brett aus altem Holz, darauf die Schlussstellung. Am Rand eingebrannte Buchstaben. #sprecher:erzaehler
Das Holz ist warm von der Sonne. #sprecher:erzaehler
Jemand stellt sich neben dich. Juno, mit ihren zwei Tagebüchern. #sprecher:erzaehler #gehe:junoAbschied>held
Das obere ist aufgeschlagen, bei der Seite mit dem Glitzerrahmen. #sprecher:erzaehler
Sie hält dir den Stift hin. Du überlegst lange. #sprecher:erzaehler
Dann schreibst du, in deiner eigenen Schrift: Er ist angekommen. #sprecher:erzaehler #pause:2
// Wunsch des Autors (1.1.2027, Punkt 22): Der Abspann kommt erst ganz am Ende (maple-falls-dachboden.
// epilog_lily). Hier folgen Feier, Heimfahrt und Ankunft als Bilder, dann geht es zu Hause weiter
// (orte.json, Eingang von mapleFalls.zimmer: maple-falls-dachboden.epilog). Dieselben Zeilen stehen in
// maple-falls-dachboden.rueckschau (eigene Ink-Datei, Test dialog/endebilder.test.ts).
Unten auf dem Platz gehen die Lichterketten an, und jemand ruft deinen Namen. Dann rufen ihn alle. #sprecher:erzaehler #musik:ironwood.feier #szenenbild:endeFeier
Big Joe grillt, Slick redet, und auf jedem Tisch steht ein Brett. #sprecher:erzaehler
Ganz hinten spielt {rivale} Blitz gegen Graham Hale. Keiner von beiden schreibt mit. #sprecher:erzaehler
Im Nachtbus schläft Juno an deiner Schulter ein. Du hältst das alte Brett auf dem Schoß, bis es draußen hell wird. #sprecher:erzaehler #musik:mama.ruhig #szenenbild:endeHeimfahrt #uhr:nacht
Am Morgen hängt in der Birch Lane ein Bettlaken an eurem Haus: „Willkommen daheim!“ Die halbe Straße steht im Garten. #sprecher:erzaehler #musik:mapleFalls.klavier #szenenbild:endeZuhause #uhr:morgen+1
~ reise("mapleFalls.zimmer", "start")
-> END

// ---------------------------------------------------------------- Ansehen (Runde 6)

=== fahnen ===
{angesehenFahnen:
    Die Fahnen knattern im Wind. Auf jeder ein König, schwarz auf weiß. #sprecher:erzaehler
    -> END
}
~ angesehenFahnen = true
Zwei Fahnen vor der Freitreppe, darauf ein König und die Jahreszahl der ersten Landesmeisterschaft. Der Mast ist frisch gestrichen. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Der Wanderer (Buchseiten, 15, 1.2)
// Nach dem Finale lässt er sich sein Buch von {held} signieren, wenn alle dreizehn Seiten zurück sind
// (wandererSeitenZurueck setzt weg-ghost-capital.ink).

=== wanderer ===
{
- buchGeschenkt:
    {~Ich lese wieder von vorn. Und bei Wind mache ich das Buch zu.|Wenn du nicht weiterweißt: Geh ein Stück. Unterwegs fällt einem das meiste ein.|Ich laufe jetzt nach Hause. Ohne Wind, hoffe ich.} #sprecher:wanderer #stimmung:laechelt
- finaleGespielt() and wandererSeitenZurueck >= 13:
    -> wanderer_buch
- wandererSeitenZurueck >= 13:
    Alle dreizehn Seiten sind beim Buchbinder. Spiel dein Finale, dann sehen wir uns hier. #sprecher:wanderer #stimmung:laechelt
- else:
    ~ wandererCapitalGetroffen = true
    {not wandererGetroffen: Ein Mann mit gelbem Rucksack steht am Rand des Platzes. Aus seinem alten Schachbuch, sagt er, hat der Wind ihm dreizehn Seiten genommen. #sprecher:erzaehler}
    Der Buchbinder ist gleich um die Ecke. Aber ohne die fehlenden Seiten will ich da nicht hinein. #sprecher:wanderer #stimmung:nachdenklich
}
-> END

=== wanderer_buch ===
~ buchGeschenkt = true
~ buchSigniert = true
// Wunsch des Autors (28.12.2026): Es ist sein eigenes Exemplar des Buches, das {held} als Preis bekam; die
// dreizehn Seiten sind wieder eingebunden, und er lässt es signieren. Das Szenenbild sammlungWanderer (S3)
// zeigt das Buch; der Text nennt keinen Titel. Der Fund ist ein Bündel mit den abgezeichneten Stellungen.
Der Mann mit dem gelben Rucksack hält ein frisch gebundenes Buch in den Händen{preisbuchErhalten:. Es ist das gleiche, das du nach dem Finale bekommen hast}. #sprecher:erzaehler #szenenbild:sammlungWanderer
Sieh nur, sie sind alle wieder drin! Einen neuen Deckel hat der Buchbinder auch gemacht. #sprecher:wanderer #stimmung:froh
Dreizehn Seiten, und jede hast du einmal in der Hand gehabt. Danke! #sprecher:wanderer #stimmung:froh
Schreibst du mir deinen Namen hinein? Ohne dich wäre es nie wieder ganz geworden. #sprecher:wanderer #stimmung:laechelt
* [Das Buch signieren]
- Du schreibst deinen Namen auf die erste Seite. Er pustet, bis die Tinte trocken ist. #sprecher:erzaehler
Und das hier ist für dich. Die dreizehn Stellungen, von mir abgezeichnet. #sprecher:wanderer #stimmung:laechelt #szenenbild:aus
~ gibFund("buchVonGrundAuf")
{not abschiedGesehen:
    Stellungen, die jemand aufgehoben hat. Das kenne ich. #sprecher:ambrose #stimmung:froh
}
-> END


// ---------------------------------------------------------------- Das Testteam vor der Arena

// Auflösung der Wegsperren S15 bis S17 (32_Wegsperren.md, Abschnitt 3): Die drei stehen nur hier,
// wenn sie am Diner die Seite gewechselt haben (orte.json, wenn: testteamStand >= 3).
// Szene 105 (Aussage von Dr. Lin) bleibt, wie sie ist.
=== testteam ===
{testteamArenaGesehen:
    {~Wir sitzen ganz oben. Von dort sieht man jedes Brett.|Die Limonade hier ist besser als jeder Gutschein.} #sprecher:benji #stimmung:lacht
    -> END
}
~ testteamArenaGesehen = true
Am Pommeswagen stehen drei, die du kennst. Ohne Abzeichen, ohne Tablets. #sprecher:erzaehler
Dr. Lin hat unsere Protokolle. Zwanzigtausend Partien, alle von uns, keine von ZERO. #sprecher:zoe #stimmung:laechelt
Sie sagt, das wiegt. #sprecher:imani #stimmung:nachdenklich
-> END

// Spieltest Akt 4 (271): {rivale} und Graham warten nach dem Finale vor der Arena, bis sie beim
// Abschied unten über den Platz gehen (orte.json victorAbschied, grahamAbschied).
=== victor_abschied ===
Revanche? Jederzeit. #sprecher:victor #stimmung:froh
Aber nicht heute. Heute feiern wir. #sprecher:victor #stimmung:froh
-> END

=== graham_abschied ===
{rivalin:Meine Tochter|Mein Sohn} hat für sich gespielt. Und ich habe zum ersten Mal einfach nur zugesehen. #sprecher:grahamHale #stimmung:laechelt
-> END
