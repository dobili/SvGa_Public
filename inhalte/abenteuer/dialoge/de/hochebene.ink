// Abzweig Hochebene an Weg 7 (Akt 4, Szene 82 der Story-Bibel, Landschaft L9, O5, Weltbeschreibung
// 5.9): Felstürme und eine gewöhnliche Schule mit Turnhalle, Bushaltestelle und Werkstatt.
//
// Die Vell-Familien sind erfunden: Familien, die seit über hundert Jahren auf der Hochebene leben
// und ein eigenes Spiel auf dem Schachbrett haben, „Falke und Bison“ (V5, Seirawan-Grundlage: Falke
// = Läufer + Springer, Bison = Turm + Springer). Leitplanken (O5, Antwort des Autors zu Q21-1):
// keine realen Gemeinschaften, Orte, Zeremonien oder Symbole; keine Federn, Kostüme, „weise Alte“
// oder Naturmystik; die Figuren sind Menschen von heute mit Berufen, Humor und eigener Meinung.
// Die Herkunft des Spiels ist Familiengeschichte, kein heiliges Wissen. Vor der Veröffentlichung
// liest jemand aus einer indigenen Gemeinschaft gegen (Sensibilitätslesung).
//
// Figuren: Kira Vell (13, Schülerin, am Steintisch bei den Felstürmen), Annek Vell (Lehrerin) und
// Joss Vell (Mechaniker) an der Schule. Quest hochebene.falkeUndBison: Kira erklärt das Spiel,
// {held} bringt Annek Schach bei, Kira schenkt den Falken aus Holz (Fund falkeAusHolz).
// Variante: „Falke und Bison“ (spiel/varianten/maerchenfiguren.ts, Fairy-Stockfish „seirawan“).
// Beim ersten Treffen zeigt Kira eine kurze Partie und muss zum Bus; danach spielt sie eine richtige
// Partie (Begegnung hochebene.falkeUndBison, Ergebnis in kira_danach).
// Einstiege wie in orte.json: zurueck, kira, annek, joss, steintisch, werkstatt, aushang.
// Variablen: alle setzt diese Datei; den Fund merkt sie sich selbst (falkeGeschenkt).

// Runde 11 (13.11.2026): Kapitel 47 nach dem Roman (roman/akt4_teil1.md): „Die kennst du nicht“,
// Kira gewinnt in vierzehn Zügen, Ambrose entzückt („Man lernt sie. Spiel noch eine.“), der Falke
// als verschnittenes Werkstück.

EXTERNAL gibFund(kennung)
EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreFalkeUndBisonOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR held = "Du"
VAR kiraGetroffen = false
VAR annekGetroffen = false
VAR annekSchachGelernt = false
VAR diplomtagAufgebaut = false
VAR jossGetroffen = false
// Ortstreue (regeln/ortstreue.ts): abends sitzt Joss am Steintisch (Tagesablauf), nicht in der Werkstatt.
VAR amplatz = true
VAR tageszeit = "tag"
VAR jossAbendGetroffen = false
// Setzt die Hülle nach der Partie gegen Kira (R42).
VAR ausgangHochebeneFalkeUndBison = ""
VAR falkeGeschenkt = false
VAR varianteFalkeUndBisonGelernt = false
// Kira nennt den Abend am Steintisch einmal (hochebene-steintisch.ink, Wunsch des Autors 13.12.2026).
VAR familieAbendErwaehnt = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Zähl-Merker der Sammelstücke (Chaos-Prüfung, 14.11.2026): gesetzt erst zusammen mit dem
// Zähler und dem Fund, damit Abbrechen oder Neuladen kein Stück verliert.
VAR seite03Gezaehlt = false
VAR finchTurmBGezaehlt = false

// ---------------------------------------------------------------- Kira am Steintisch

=== kira ===
{not amplatz: -> kira_unterwegs}
{
- not kiraGetroffen: -> kira_regel
- annekSchachGelernt and not falkeGeschenkt: -> kira_geschenk
- else: -> kira_alltag
}

=== kira_regel ===
~ kiraGetroffen = true
{not varianteFalkeUndBisonGelernt:
    ~ lehreFalkeUndBisonOffen = true
}
~ varianteFalkeUndBisonGelernt = true
Am Fuß der Felstürme steht ein flacher Steintisch. Ein Mädchen in Jeansjacke, einen Basketball unter dem Arm, stellt Figuren auf die eingeritzten Felder. #sprecher:erzaehler
Die kennst du nicht. Das hier ist fast Schach, nur besser. #sprecher:kira #stimmung:froh
Ich bin Kira. Der Bus fährt in einer halben Stunde, das reicht für eine Erklärung. #sprecher:kira #stimmung:laechelt
* [„Was sind das für Figuren?“]
- Sie hebt zwei Figuren hoch, die nicht in dein Schachspiel gehören: einen Vogel mit eckigen Flügeln und ein breites Tier mit gesenktem Kopf. #sprecher:erzaehler
Der Falke zieht wie ein Läufer oder springt wie ein Springer. Der Bison zieht wie ein Turm oder springt wie ein Springer. #sprecher:kira #stimmung:neutral
Man setzt sie ein, wenn eine Figur von der Grundreihe zum ersten Mal zieht. Dann landen sie auf dem Feld, das frei wird. #sprecher:kira #stimmung:neutral
Bei uns heißt das Spiel einfach Falke und Bison. Meine Urgroßmutter hat die zwei geschnitzt, in einem Winter, als die Straße zugeschneit war und alle das Schulschach auswendig kannten. #sprecher:kira #stimmung:laechelt
Den Falken, weil über den Felstürmen immer einer kreist. Den Bison, weil ihr Bruder so stur war. #sprecher:kira #stimmung:lacht
Sagt jedenfalls meine Oma. #sprecher:kira #stimmung:lacht
-> kira_vorfuehren

=== kira_vorfuehren ===
Kira zeigt es dir an einer kurzen Partie. Du ziehst vorsichtig, sie zieht schnell. #sprecher:erzaehler
Sie schlägt dich in vierzehn Zügen. Der Falke kommt aus einer Richtung, mit der du nicht rechnest, und dann aus einer anderen. #sprecher:erzaehler
Das passiert allen beim ersten Mal. Mein Cousin hat ein Jahr gebraucht. #sprecher:kira #stimmung:laechelt
{not abschiedGesehen:
    Ich würde dir gern erklären, wie man dagegen spielt. Aber ich weiß es nicht. #sprecher:ambrose #stimmung:froh
    Ich sehe diese Figuren zum ersten Mal. #sprecher:ambrose #stimmung:froh
    Ich habe gelernt, dass man Spiele nicht erklärt. Man lernt sie. #sprecher:ambrose #stimmung:froh
    Spiel noch eine. #sprecher:ambrose #stimmung:froh
}
// Plausibilität Nebenquests (11.12.2026): Kira bleibt laut Tagesablauf am Steintisch; sie geht nicht zum Bus, sie schnitzt.
Jetzt muss ich schnitzen, sonst wird der Falke nie fertig. Eine richtige Partie, wenn du wiederkommst. #sprecher:kira #stimmung:laechelt
Und frag meine Tante in der Schule, die will Schach lernen. Sagt sie seit zehn Jahren. #sprecher:kira #stimmung:ueberrascht
-> END

=== kira_geschenk ===
~ falkeGeschenkt = true
// Kira steht an ihrem Platz, wenn du sie ansprichst: nicht wegbeamen und herrennen (auftritt.py, beamt).
Kira entdeckt dich und strahlt übers ganze Gesicht. #sprecher:erzaehler
// Plausibilität Nebenquests (11.12.2026): Das Abendessen gab es erst, wenn eine Nacht vergangen ist (diplomtagAufgebaut, #uhr:morgen).
Tante Annek hat erzählt, dass du ihr Schach beigebracht hast. {diplomtagAufgebaut:Sie hat beim Abendessen nur noch von Springern geredet.|Sie hat mich eben angerufen und nur von Springern geredet.} #sprecher:kira #stimmung:lacht
Sie drückt dir einen Falken in die Hand, aus hellem Holz, kleiner als die auf dem Tisch. Die Flügel sind noch nicht ganz fertig. #sprecher:erzaehler
Werkstück. Den hab ich verschnitten. #sprecher:kira #stimmung:laechelt
Aber er zieht trotzdem. #sprecher:kira #stimmung:laechelt
~ gibFund("falkeAusHolz")
-> END

=== kira_alltag ===
{~Mein Cousin sagt, Schach ist Falke und Bison für Leute ohne Fantasie. Ich sag, es ist Falke und Bison mit weniger Figuren.|Ich will Basketball-Trainerin werden oder Ingenieurin. Oder beides.|{ausgangHochebeneFalkeUndBison == "":Wenn du willst, spielen wir eine richtige Partie. Du kennst die Regeln jetzt.|Wenn du willst, spielen wir noch eine. Mein Falke wartet schon.}} #sprecher:kira #stimmung:laechelt
+ [„Spielen wir eine richtige Partie.“]
    -> kira_angebot
+ [„Erklär mir die Regeln noch einmal.“]
    Falke: Läufer oder Springer. Bison: Turm oder Springer. #sprecher:kira #stimmung:laechelt
    Einsetzen, wenn eine Figur von der Grundreihe zum ersten Mal zieht. Fertig. #sprecher:kira #stimmung:laechelt
    -> END
+ [„Bis bald, Kira.“]
    -> END

// Angebot der Partie: Start der Nebenquest hochebene.falkeUndBisonPartie (25 Münzen bei Sieg
// oder Remis; Dokument 10, Abschnitt 3a: Münzen, Funde, ein Extra; der Fund ist Kiras Falke, das
// Extra die Partie am Varianten-Tisch in Crossroads).
=== kira_angebot ===
Mit Uhr? Heute ohne. Die Uhr ist für Leute, die es eilig haben. #sprecher:kira #stimmung:froh
Sie schiebt dir den Falken und den Bison hin. Deine kommen aufs Brett, wenn du sie einsetzt. #sprecher:erzaehler
{lehreFalkeUndBisonOffen: -> lehre_kira}
~ beginnePartie("hochebene.falkeUndBison")
-> END

// Nach der Partie gegen Kira (Begegnung hochebene.falkeUndBison, „danach“).
=== kira_danach ===
{lehrpartieGespielt: -> lehre_kira_danach}
{ausgangHochebeneFalkeUndBison:
- "sieg":
    // Lektorat 27.11.2026: Der Erzählsatz stand in Kiras Sprechzeile.
    Kira starrt aufs Brett und lacht dann laut. #sprecher:erzaehler
    Du hast meinen Bison gefangen. Das schafft sonst nur meine Oma. #sprecher:kira #stimmung:lacht
    {not abschiedGesehen:
        Man lernt sie, habe ich gesagt. Du hast sie gelernt. #sprecher:ambrose #stimmung:froh
    }
- "remis":
    Remis. #sprecher:kira #stimmung:laechelt
    Kira nickt. #sprecher:erzaehler
    Gegen mich ist das richtig gut. #sprecher:kira #stimmung:laechelt
- else:
    Kira räumt die Figuren zusammen. #sprecher:erzaehler
    Der Falke kam wieder von hinten, oder? Das macht er immer. #sprecher:kira #stimmung:laechelt
    Nächstes Mal setzt du ihn früher ein. Dann hast du ihn, wenn du ihn brauchst. #sprecher:kira #stimmung:neutral
}
{not familieAbendErwaehnt:
    ~ familieAbendErwaehnt = true
    Abends kommt die ganze Familie hierher an den Steintisch. Rafe, Onkel Joss, meine Oma. #sprecher:kira #stimmung:laechelt
    Wenn du so lange wartest, kannst du gegen alle spielen. Gegen Oma verlierst du aber. #sprecher:kira #stimmung:lacht
}
+ [„Noch eine.“]
    ~ beginnePartie("hochebene.falkeUndBison")
    -> END
+ [„Danke, Kira.“]
    -> END

// ---------------------------------------------------------------- Annek an der Schule

=== annek ===
{not amplatz: -> annek_unterwegs}
{
- not annekGetroffen: -> annek_erstes_treffen
- kiraGetroffen and not annekSchachGelernt: -> annek_schach
- else: -> annek_alltag
}

=== annek_erstes_treffen ===
~ annekGetroffen = true
// Befund des Autors 13.12.2026 (Foto 23): Annek steht vor der Schule, nicht am Basketballplatz. Die Steintische
// kommen erst mit dem Diplomtag (Fassung hochebene-schule-vor-diplom, 24.12.2026).
Vor der Schule steht eine Frau in Trainingsjacke und lässt einen Basketball auf dem Zeigefinger kreiseln. Er fällt nicht, und sie tut so, als wäre das normal. #sprecher:erzaehler
Annek Vell. Mathematik und Sport, im Juli Sommerkurs, und dienstags Busaufsicht – suchst du jemanden? #sprecher:annek #stimmung:laechelt
{kiraGetroffen:
    // Plausibilität Nebenquests (11.12.2026): Annek weiß von Kira, weil der Held es sagt.
    -> annek_kira_schickt
- else:
    Wenn du ein Brett im Rucksack hast, geh zu den Felstürmen. Meine Nichte sitzt da jeden Nachmittag und gewinnt gegen alle. #sprecher:annek #stimmung:laechelt
    -> END
}

=== annek_kira_schickt ===
* [„Kira schickt mich. Sie sagt, ihre Tante will Schach lernen.“]
- -> annek_schach

=== annek_schach ===
~ annekSchachGelernt = true
Kira hat dich also schon verlieren lassen. Gut. #sprecher:annek #stimmung:lacht
Dann bist du dran. #sprecher:annek #stimmung:lacht
// Befund des Autors (13.12.2026): Falke und Bison ist Seirawan-Schach mit der gewöhnlichen
// Grundstellung; Annek kennt Springer und Turm seit ihrer Kindheit. Neu ist für sie das Spiel ohne Tasche.
Ich spiele Falke und Bison, seit ich laufen kann. Aber Schach ohne Tasche? Jeder, der es mir erklären wollte, hat nach fünf Minuten von Eröffnungen geredet. #sprecher:annek #stimmung:nachdenklich
Ihr setzt euch vor die alte Halle, über deren Tür „Gym“ steht. Du stellst die Figuren auf. Falke und Bison lässt du weg. #sprecher:erzaehler
* [Erklären, was ohne die Tasche anders ist]
- Annek zieht den Springer heraus und greift sofort neben das Brett, wo sonst der Falke liegt. Da ist nichts. #sprecher:erzaehler
Der arme Springer. Ganz allein, kein Falke, der hinter ihm hereinkommt. #sprecher:annek #stimmung:lacht
Und der Turm muss die Arbeit machen, für die sonst der Bison da ist. Armes Tier. #sprecher:annek #stimmung:lacht
Du erklärst, warum jede Figur ohne Verstärkung aus der Tasche mehr wert ist und warum die Partie langsamer anfängt. #sprecher:erzaehler
Nach einer Viertelstunde spielt sie ihre erste Partie ohne Tasche. Sie verliert, lacht und baut sofort neu auf. #sprecher:erzaehler
Morgen ist Diplomtag. Komm wieder vorbei, dann erkennst du den Schulhof nicht wieder. #sprecher:annek #stimmung:froh
{not abschiedGesehen:
    Zwei Spiele auf demselben Brett. Ich dachte immer, es gäbe nur eins. #sprecher:ambrose #stimmung:friedlich
}
-> END

=== annek_alltag ===
// Vor der Schachstunde nur der Hinweis auf Kira: Die übrigen Sätze setzen voraus, dass Annek schon spielt.
{not annekSchachGelernt:
    Kira sitzt an den Felstürmen, bis der Bus kommt. Sie erklärt dir das Spiel, ob du willst oder nicht. #sprecher:annek #stimmung:laechelt
    -> END
}
{~Ich habe meiner Klasse heute das Springerproblem gegeben, jedes Feld genau einmal. Sie hassen mich.|Kira sagt, ich spiele Schach wie Basketball. Ich glaube, das ist ein Kompliment.|Wenn der Bus wieder streikt, rufe ich Joss. Der repariert alles außer schlechter Laune.} #sprecher:annek #stimmung:lacht
-> END

// ---------------------------------------------------------------- Joss in der Werkstatt

// Abends am Steintisch (Varianten-Gegner, 13.12.2026): Partie hochebene.falkeJoss, Rückmeldung in
// hochebene-steintisch.joss_danach.
=== joss_unterwegs ===
// Tagesablauf mit Leben (16.12.2026): mittags isst Joss an den Felstürmen, abends spielt er am Steintisch.
{tageszeit == "tag": -> joss_mittag}
{not jossAbendGetroffen:
    ~ jossAbendGetroffen = true
    Joss sitzt am Steintisch, die Hände frisch geschrubbt. Nur unter den Nägeln ist noch Öl. #sprecher:erzaehler
    {jossGetroffen: Feierabend. Der Bus fährt, die Heizung heizt, jetzt spiele ich. #sprecher:joss #stimmung:laechelt|Joss Vell. Tagsüber halte ich den Bus am Leben, abends spiele ich. #sprecher:joss #stimmung:laechelt}
    ~ jossGetroffen = true
}
{~Ich spiele wie ich schraube: langsam, und hinterher hält es.|Der Bison ist ein Traktor. Man muss ihn nur in den richtigen Gang bringen.|Eine Partie, dann muss ich noch nach dem Schulbus sehen.} #sprecher:joss #stimmung:laechelt
+ [Hinsetzen und spielen]
    {lehreFalkeUndBisonOffen: -> lehre_joss}
    ~ beginnePartie("hochebene.falkeJoss")
    -> END
+ [„Später.“]
    -> END


=== joss ===
{not amplatz: -> joss_unterwegs}
{jossGetroffen: -> joss_alltag}
~ jossGetroffen = true
Neben der Schule steht eine alte Werkstatt. Unter dem Schulbus davor klappert es. #sprecher:erzaehler
Moment! #sprecher:joss #stimmung:ueberrascht
Ein Mann rollt auf einem Brett hervor, Öl an der Stirn. #sprecher:erzaehler
Joss Vell. Ich halte den Bus am Leben, die Traktoren und die Heizung der Schule. #sprecher:joss #stimmung:laechelt
Alles, was älter ist als ich. #sprecher:joss #stimmung:laechelt
* [Zuhören]
- Letztes Jahr war einer von Perfect Move hier. Anzug, neue Schuhe. #sprecher:joss #stimmung:nachdenklich
Er wollte eine App aus Falke und Bison machen. Mit Bewertung nach jedem Zug. #sprecher:joss #stimmung:nachdenklich
Ich hab ihm gesagt: Bei uns sagt dir nach jedem Zug die Großtante, was du falsch gemacht hast. Das reicht. #sprecher:joss #stimmung:lacht
Er hat nicht gelacht. Seine Schuhe waren danach auch nicht mehr neu. #sprecher:joss #stimmung:lacht
Hier oben ist alles Staub. #sprecher:joss #stimmung:lacht
{not abschiedGesehen:
    Ein Mann, der weiß, was er nicht verkauft. Selten. #sprecher:ambrose #stimmung:laechelt
}
-> END

=== joss_alltag ===
{annekSchachGelernt:
    {~Schach hat zu viele Regeln für zu wenig Figuren. Aber Annek hat jetzt ein Brett im Lehrerzimmer, und ich verliere jeden Mittag.|Der Bus braucht einen neuen Anlasser. Der Anlasser braucht ein Wunder.|Kira hat den Falken im Werkunterricht gemacht, besser als meiner damals. Sag ihr das nicht.} #sprecher:joss #stimmung:lacht
- else:
    {~Schach hat zu viele Regeln für zu wenig Figuren. Bei Falke und Bison gibt es wenigstens Tiere.|Der Bus braucht einen neuen Anlasser. Der Anlasser braucht ein Wunder.} #sprecher:joss #stimmung:lacht
}
-> END

// ---------------------------------------------------------------- Gegenstände

=== steintisch ===
{kiraGetroffen:
    Auf dem Steintisch sind die Felder eingeritzt, halb verwittert. Daneben hat jemand mit Kreide „Kira 14, Cousin 3“ geschrieben. #sprecher:erzaehler
- else:
    Ein flacher Stein wie ein Tisch, mit eingeritzten Feldern. Acht mal acht. #sprecher:erzaehler
}
-> END

=== werkstatt ===
// Befund des Autors 13.12.2026 (Foto 21): Man steht draußen vor der Baracke ohne Fenster; nur, was
// man von außen sieht, hört und riecht.
{~Das Tor der Werkstatt ist zu. Durch die Bretterwand dringt leise ein Radio.|Vor dem Tor riecht es nach Öl und frischen Holzspänen.|Durch die Ritzen der Bretterwand fällt ein Streifen Licht. Drinnen klappert Werkzeug.} #sprecher:erzaehler
-> END

=== aushang ===
Am Schwarzen Brett der Schule hängen Zettel: „Basketball dienstags“, „Busfahrplan Sommer“ und „Falke-und-Bison-Turnier der Schule, Anmeldung bei Frau Vell“. #sprecher:erzaehler
{annekSchachGelernt:
    Darunter, ganz neu und mit Filzstift: „Schach-AG, freitags. Anfänger willkommen. Die Lehrerin auch.“ #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Rückweg

=== zurueck ===
Die Schotterstraße führt zurück nach Summit City. Hinter dir kreist ein Falke über den Felstürmen. #sprecher:erzaehler
-> END

// >>> Runde 6 (mittel-4)
VAR finchFiguren = 0
VAR buchseiten = 0
EXTERNAL beginneAufgaben(runde)
VAR diplomBegonnen = false
VAR diplomFertig = false
VAR diplomBestanden = false
VAR gefundenSeite03 = false
VAR gefundenFinchTurmB = false
VAR ambroseSprichtWieder = false

// ---------------------------------------------------------------- Ereignis: Das Bauerndiplom (Dokument 15, 2.9)
// Nach der Begegnung mit den Vells, sobald Annek Schach gelernt hat. Vorher hängt nur das Plakat
// „Diplomtag“ auf dem Schulhof. Die Aufgabenwahl je Kind (drei Aufgaben zur Wahl) kommt mit einer
// eigenen Partieform; bis dahin stellt Annek eine Aufgabenrunde (hochebene.diplom).
// Buchbezug der Aufgabenwahl: Kapitel 12 (Trainingsmethodik), nicht Kapitel 3 wie in Dokument 15; die
// Buchseite Kapitel 3 (Gambits) an der Fahnenstange ist ein eigener Fund.

=== ereignis_diplom ===
{
- not annekSchachGelernt:
    Auf dem Plakat steht „Diplomtag – bald!“. Aufgebaut ist noch nichts. #sprecher:erzaehler
    -> END
- not diplomtagAufgebaut:
    Auf dem Plakat steht jetzt „Diplomtag – morgen!“. #sprecher:erzaehler
    -> END
- diplomFertig:
    Kira hat ihr Diplom an die Tribüne geklebt. Mit Falke und Bison. #sprecher:erzaehler
    -> END
- diplomBestanden: -> diplom_ende
- diplomBegonnen: -> diplom_nochmal
}
-> diplom_start

=== diplom_start ===
~ diplomBegonnen = true
Heute ist Diplomtag. Und ich bin selbst noch Anfängerin. #sprecher:annek #stimmung:laechelt
Willst du die Prüfung abnehmen? #sprecher:annek #stimmung:laechelt
Drei Kinder, drei Aufgaben. Such jedem eine aus, die es schaffen kann, nicht die schwerste. #sprecher:annek #stimmung:nachdenklich
Die Diplome hab ich gemalt! Mit Falke und Bison. #sprecher:kira #stimmung:laechelt
-> diplom_runde

// Wiederkehr nach der Runde (Rückmeldung, Wunsch des Autors, 19.11.2026): Vorher startete die Runde
// ohne Wahl sofort neu, nach einem Fehlversuch also gleich noch einmal.
=== diplom_nochmal ===
Ein Kind ist an seiner Aufgabe hängen geblieben. Vielleicht war sie doch zu schwer. #sprecher:annek #stimmung:nachdenklich
Such noch einmal aus. Nicht die schwerste, weißt du noch? #sprecher:annek #stimmung:laechelt
+ [Noch einmal prüfen]
    -> diplom_runde
+ [„Später.“]
    Die Kinder warten. Sie spielen so lange Falke und Bison. #sprecher:kira #stimmung:lacht
    -> END

=== diplom_runde ===
~ beginneAufgaben("hochebene.diplom")
-> END

=== diplom_ende ===
{diplomFertig: -> END}
~ diplomFertig = true
Alle drei haben bestanden. Und ich habe auch etwas gelernt. #sprecher:annek #stimmung:laechelt
Eins hab ich extra gemalt. Für dich. #sprecher:kira #stimmung:laechelt
~ gibFund("diplomKira")
{ambroseSprichtWieder:
    {not abschiedGesehen:
        Drei Diplome, und die Lehrerin lernt mit. In meiner Schule hätte man das für Unordnung gehalten. #sprecher:ambrose #stimmung:lacht
    }
}
-> END

// ---------------------------------------------------------------- Funde und Ansehen

=== seite03 ===
{seite03Gezaehlt:
    Am Fuß der Fahnenstange ist nichts mehr. #sprecher:erzaehler
    -> END
}
Am Fuß der Fahnenstange flattert eine lose Seite im Wind, mit einem einzigen Schachdiagramm. #sprecher:erzaehler
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Mit Bleistift darunter: „Ein Bauer verschenkt, damit die Figuren schneller ins Spiel kommen.“ #sprecher:erzaehler #brett:fund.seite03
~ seite03Gezaehlt = true
~ buchseiten = buchseiten + 1
~ gibFund("seite03")
-> END

=== finch_turm_b ===
{finchTurmBGezaehlt:
    In der Kiste liegen nur Bälle und Seilchen. #sprecher:erzaehler
    -> END
}
Vor den Kisten ist ein Fink aus Kreide auf das Pflaster gemalt. Zwischen den Kisten liegt ein weißer Turm aus Buchsbaum. #sprecher:erzaehler
~ finchTurmBGezaehlt = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchTurmB")
-> END

=== pferd ===
Am Zaun steht ein braunes Pferd und frisst Heu. Es schaut dich an, als würde es gleich über den Zaun springen. #sprecher:erzaehler
Tut es aber nicht. #sprecher:erzaehler
-> END

=== schild_schule ===
Auf einem Aushang steht: „Schule 400 m“. Jemand hat einen kleinen Bison darunter gemalt. #sprecher:erzaehler
-> END

=== bus ===
Der gelbe Schulbus. Auf der Rückbank liegt ein vergessenes Taschenschach. #sprecher:erzaehler
-> END
// <<< Runde 6 (mittel-4)

// Ereignisfolge (Wunsch des Autors, 8.12.2026): Der Schulhof wird über Nacht umgebaut. Die Fassung
// gilt erst beim nächsten Betreten (orte.json `fassung_beim_betreten`); dieser Eingang erzählt es.
=== diplomtag_aufgebaut ===
Über Nacht haben sie den Schulhof umgebaut: eine Tribüne aus Brettern, Steintische mit Brettern. #sprecher:erzaehler #uhr:morgen #szenenbild:brueckeSchulhofNacht
Kira kommt über den Hof gerannt, einen Stapel gemalter Diplome in den Händen. #sprecher:erzaehler #szenenbild:aus #schwenk:30,28 #gehe:kiraSchule>30,28>rennt
~ diplomtagAufgebaut = true
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== annek_unterwegs ===
{
- tageszeit == "abend":
    {annekGetroffen:Annek|Eine Frau in Trainingsjacke} steht bei den Felstürmen und sieht dem Licht auf den Felsen zu. #sprecher:erzaehler
    Abends rechne ich nicht. Abends schaue ich. Morgen früh an der Schule. #sprecher:annek #stimmung:laechelt
- else:
    {annekGetroffen:Annek|Eine Frau in Trainingsjacke} steht in der Turnhalle und sammelt die Bälle vom Boden auf. #sprecher:erzaehler
    Das Brett läuft nicht weg. Erst die Bälle, dann die Brüche. #sprecher:annek #stimmung:laechelt
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== kira_unterwegs ===
{
- tageszeit == "tag":
    {kiraGetroffen:Kira|Ein Mädchen in Jeansjacke} steht auf dem Schulhof und isst einen Apfel bis auf den Stiel. #sprecher:erzaehler
    Mittag. Um eins bin ich wieder an den Felstürmen. #sprecher:kira #stimmung:froh
- else:
    {kiraGetroffen:Kira|Ein Mädchen in Jeansjacke} steht in der Turnhalle und wirft einen Ball gegen die Wand, immer auf dieselbe Stelle. #sprecher:erzaehler
    Achtundvierzig. Neunundvierzig. Morgen an den Felstürmen, da spielen wir. #sprecher:kira #stimmung:froh
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== joss_mittag ===
{jossGetroffen:Joss|Ein Mann mit Öl an der Stirn} steht bei den Felstürmen an einem roten Stein und isst ein Brot aus der Papiertüte. #sprecher:erzaehler
Mittag. Der Bus kann eine Stunde ohne mich. Danach wieder in der Werkstatt an der Schule. #sprecher:joss #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_kira ===
Erst eine zum Lernen? Dann bleibt mein Falke brav, und es zählt nicht. #sprecher:kira #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreFalkeUndBisonOffen = false
    ~ beginneLehrpartie("hochebene.falkeUndBison")
    -> END
+ [„Gleich richtig.“]
    ~ lehreFalkeUndBisonOffen = false
    ~ beginnePartie("hochebene.falkeUndBison")
    -> END

=== lehre_kira_danach ===
{lehrpartieAusgang:
- "sieg": Du hast beide gut eingesetzt. Sag es nicht meinem Cousin. #sprecher:kira #stimmung:froh
- "remis": Remis. Dafür hat mein Cousin Monate gebraucht. #sprecher:kira #stimmung:laechelt
- "abgebrochen":
    ~ lehreFalkeUndBisonOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:kira #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Schon genug? Der Falke ist noch gar nicht richtig geflogen.|Er war fast brav. Setz deinen Falken früher ein, dann hast du ihn, wenn du ihn brauchst.} #sprecher:kira #stimmung:nachdenklich
}
Bereit für eine, die zählt? #sprecher:kira #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("hochebene.falkeUndBison")
    -> END
+ [„Nicht jetzt.“]
    -> END

=== lehre_joss ===
Einen neuen Motor fährt man erst ein. Eine langsame Partie, die zählt nicht. #sprecher:joss #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreFalkeUndBisonOffen = false
    ~ beginneLehrpartie("hochebene.falkeJoss")
    -> END
+ [„Gleich richtig.“]
    ~ lehreFalkeUndBisonOffen = false
    ~ beginnePartie("hochebene.falkeJoss")
    -> END
