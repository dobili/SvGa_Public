// Ort: Raststätte von Darlene in Crossroads (Akt 4): Diner mit Tresen, Varianten-Tisch,
// Darlenes Laden, Wand mit Postkarten aller Städte (Story-Bibel 27.3, Weltbeschreibung 5.11).
//
// Szene 93 „Crossroads“ (zweiter Teil): Darlene und ihr Laden (crossroads.raststaette), der
// Varianten-Tisch mit allen Varianten, die {held} unterwegs gelernt hat, Nova allein in der Ecke
// mit ihrer Bitte („Ich sage aus. Hilfst du mir?“, beide Antworten führen weiter), Fund
// Postkarte aller Städte.
// Einstiege wie in orte.json: darlene, nova, varianten_tisch, fund_postkarte.
//
// Varianten: Gebaut sind Blindschach (Begegnung wegCrossroadsPinewood.blindschach, gelernt
// bei Greta an Weg 9) und Schach960 (Begegnung crossroads.schach960 gegen Ambrose, gelernt bei
// Mabel im Musikhaus von Port Delacroix), seit 26.11.2026 die Regelvarianten (crossroads.dreischach,
// .atomschach, .koenigDerHuegel, .koenigsrennen, .raeuberschach), dazu Nebel-, Enten-, Tandemschach,
// Falke und Bison (crossroads.falkeUndBison) und der Drache (crossroads.drache).
// Variablen: variante<Name>Gelernt setzen die Dialoge der Wege und von Summit City;
// novaBitteGehoert, novaHilfeZugesagt und die übrigen setzt diese Datei. novaBitteGehoert und
// novaHilfeZugesagt sind für die Dialoge der Capital Arena gedacht (Szene 103).

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL oeffneLaden(kennung)
EXTERNAL gibFund(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreAtomschachOffen = false
VAR lehreBlindschachOffen = false
VAR lehreDracheOffen = false
VAR lehreDreischachOffen = false
VAR lehreEntenschachOffen = false
VAR lehreFalkeUndBisonOffen = false
VAR lehreKoenigDerHuegelOffen = false
VAR lehreKoenigsrennenOffen = false
VAR lehreNebelschachOffen = false
VAR lehreRaeuberschachOffen = false
VAR lehreSchach960Offen = false
VAR lehreTandemOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR held = "Du"
// Setzt die Hülle nach der Blindpartie mit Wendell (14.12.2026).
VAR ausgangCrossroadsBlindWendell = ""
VAR darleneGetroffen = false
// Tagesablauf mit Leben (16.12.2026): Die App setzt beim Ansprechen amplatz und tageszeit (regeln/ortstreue.ts).
VAR amplatz = true
VAR tageszeit = "tag"
VAR novaBitteGehoert = false
VAR novaHilfeZugesagt = false
VAR postkarteGefunden = false
VAR lagerfeuerGesehen = false
VAR lieferungFuerDolores = false
VAR gatterschluessel = false
VAR varianteDreischachGelernt = false
VAR varianteKoenigDerHuegelGelernt = false
VAR varianteKoenigsrennenGelernt = false
VAR earlGetroffen = false
VAR ezraGetroffen = false
VAR dotKoenigsrennenErzaehlt = false
VAR bellGetroffen = false
VAR varianteDracheGelernt = false
// Wo {held} Drachen und Räuberschach gelernt hat, wenn schon in Akt 1 (27.12.2026); nur gelesen.
VAR dracheVonOdette = false
VAR drachenschuppeGefunden = false
VAR raeuberVonZwillingen = false
VAR atomVonDex = false
VAR varianteAtomschachGelernt = false
VAR varianteEntenschachGelernt = false
VAR varianteBlindschachGelernt = false
VAR varianteRaeuberschachGelernt = false
VAR varianteTandemGelernt = false
VAR varianteSchach960Gelernt = false
VAR varianteFalkeUndBisonGelernt = false
VAR varianteNebelschachGelernt = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Kapitel 53 (Roman): Theo bekommt das Tablet zurück (Figur crossroads.theo am Fenster, M3.1).
VAR theoTabletZurueck = false
// Aus weg-ironwood-silicon (Glasbrücke): der Ohrstöpsel ist ein Fund, kein Muss.
VAR ohrstoepselGefunden = false
// Gutachten M3.9: Der Abend im Kaffeehaus erst, wenn draußen alle gesprochen sind.
VAR arenaGesehen = false
VAR slickCrossroadsGetroffen = false
VAR miraCrossroadsGetroffen = false
VAR bigJoeCrossroadsGetroffen = false
VAR coachCrossroadsGetroffen = false
VAR kaffeehausGesehen = false
// Rückmeldung nach einer Partie am Varianten-Tisch (Wunsch des Autors, 19.11.2026): welche Partie
// der Tisch gestartet hat; die Ausgänge setzt die Hülle (regeln/dialogvariablen.ts).
VAR tischPartie = ""
VAR ausgangWegCrossroadsPinewoodBlindschach = ""
VAR partienWegCrossroadsPinewoodBlindschach = 0
// Zu Ende gespielte Blindpartien beim Start am Tisch: Ein Abbruch schreibt keinen Ausgang (N122).
VAR tischBlindVorher = 0
VAR ausgangCrossroadsSchach960 = ""
VAR ausgangCrossroadsDreischach = ""
VAR ausgangCrossroadsAtomschach = ""
VAR ausgangCrossroadsKoenigDerHuegel = ""
VAR ausgangCrossroadsKoenigsrennen = ""
VAR ausgangCrossroadsRaeuberschach = ""
VAR ausgangCrossroadsNebelschach = ""
VAR ausgangCrossroadsEntenschach = ""
VAR ausgangCrossroadsTandem = ""
VAR ausgangCrossroadsFalkeUndBison = ""
VAR ausgangCrossroadsDrache = ""
// Eingang der Raststätte (19.11.2026): beim ersten Betreten statt beim ersten Gespräch mit Darlene.
VAR raststaetteBetreten = false

// ---------------------------------------------------------------- Eingang

// Beim ersten Betreten (orte.json, Feld „eingang“), nicht erst beim Gespräch mit Darlene.
=== eingang ===
~ raststaetteBetreten = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 25): am Abend kaum Gäste im Bild.
Drinnen ist es warm und riecht nach Kaffee. An der Wand ein großes Brett aus Kork, darauf an Nägeln kleine Tafeln: Königsrennen, Atomschach, Falke und Bison, Der Drache. #sprecher:erzaehler #bild:korkwand
Hinter der Theke schenkt eine Frau Kaffee ein, ohne hinzusehen. #sprecher:erzaehler #bild:aus #schwenk:darlene
-> END

// ---------------------------------------------------------------- Darlene

=== darlene ===
{not amplatz: -> darlene_unterwegs}
{novaBitteGehoert and not lieferungFuerDolores: -> darlene_lieferung}
{not darleneGetroffen:
    ~ darleneGetroffen = true
    Die Frau hinter der Theke stellt die Kanne ab. Darlene, sechzig, Hände wie gegerbtes Leder. #sprecher:erzaehler #bild:aus
    Der Varianten-Tisch. Jeder, der hier durchkommt, bringt ein Spiel mit. #sprecher:darlene #stimmung:froh
    Ich heb sie auf. Du hast auch welche mitgebracht, hör ich. #sprecher:darlene #stimmung:froh
- else:
    {~Kaffee? Geht aufs Haus, wenn du was kaufst.|Ich hab alles, was die Läden davor hatten. Nur netter verpackt.|Der Tisch da hinten? Da spielt man alles, nur kein normales Schach.} #sprecher:darlene #stimmung:laechelt
}
{slickCrossroadsGetroffen and miraCrossroadsGetroffen and bigJoeCrossroadsGetroffen and coachCrossroadsGetroffen and novaBitteGehoert and not kaffeehausGesehen: -> kaffeehaus}
~ oeffneLaden("crossroads.raststaette")
-> END

=== darlene_lieferung ===
// Runde 6: Nach Novas Bitte schickt Darlene eine Lieferung zum Jahrmarkt und gibt den
// Gatterschlüssel mit (13_Wegenetz, S13). Quest crossroads.lieferung.
~ lieferungFuerDolores = true
~ gatterschluessel = true
{not darleneGetroffen:
    ~ darleneGetroffen = true
    Hinter der Theke steht Darlene. Sechzig, mit den Händen von einer, die vierzig Jahre Kaffee eingeschenkt hat. #sprecher:erzaehler
    Ich bin Darlene. Du hast mit Nova geredet, dann kann ich dir was anvertrauen. #sprecher:darlene #stimmung:laechelt
}
Darlene stellt eine Kiste auf den Tresen. Darin klirren Glühbirnen. #sprecher:erzaehler
Tust du mir einen Gefallen? Die Kiste ist für Dolores, drüben auf dem Jahrmarkt hinter dem Feld. #sprecher:darlene #stimmung:laechelt
Glühbirnen für ihre Lichterketten. #sprecher:darlene #stimmung:laechelt
Und nimm den hier. Der Schlüssel fürs Viehgatter an der Minenstraße. #sprecher:darlene #stimmung:laechelt
// Plausibilität (11.12.2026): Ghost Town fiel vorher ohne Quelle. Ambrose nannte am Felsbogen nur „eine Bergbausiedlung“;
// Juno fragt Darlene danach, Darlene kennt die Gegend und nennt den Namen.
Das Mädchen mit dem Tagebuch hat mich nach einer Bergbausiedlung gefragt, in der um 1866 ein Reisender gestorben ist. Das kann nur Ghost Town sein. Erst wollt ihr ins Pinewood Camp, danach ist die Minenstraße der kürzeste Weg. #sprecher:darlene #stimmung:laechelt
{not abschiedGesehen:
    Eine Kiste, ein Schlüssel und ein Auftrag. So fingen meine besten Reisen an. #sprecher:ambrose #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Nova (Szene 93)

=== nova ===
{novaBitteGehoert and slickCrossroadsGetroffen and miraCrossroadsGetroffen and bigJoeCrossroadsGetroffen and coachCrossroadsGetroffen and not kaffeehausGesehen: -> kaffeehaus}
{novaBitteGehoert:
    {~Dr. Lin sagt, wir legen alles vor. Die Berichte, den Empfänger, alles.|Ich hab Angst. Aber eine gute Angst, glaube ich.|Ich übe jetzt ohne Stimme im Ohr. Es ist erst mal sehr still.} #sprecher:nova #stimmung:nachdenklich
    -> END
}
-> nova_bitte

=== nova_bitte ===
// Kapitel 53 (Roman): Nova ohne weiße Jacke, Ärmel über den Händen; alles tritt zurück, nur ihre
// Stimme. Der Ohrstöpsel von der Glasbrücke wird zum Beweis.
~ novaBitteGehoert = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 27): runder Tisch mit nur einem Stuhl; Kakao als Becher auf dem Tisch.
In der Ecke, an einem kleinen runden Tisch, sitzt Nova allein. Pullover, zu groß, die Ärmel über den Händen. #sprecher:erzaehler #musik:aus
Ein Kakao, den sie nicht angerührt hat. #sprecher:erzaehler
Dr. Lin hat angerufen. Sie hat die Berichte gefunden. #sprecher:nova #stimmung:nachdenklich
Alle. Sie hat gekündigt. #sprecher:nova #stimmung:nachdenklich
Sie hat nicht gefragt, ob es stimmt. Sie hat gefragt, wie es mir geht. #sprecher:nova #stimmung:riss
Das hat mich seit zwei Jahren keiner gefragt. #sprecher:nova #stimmung:riss
Ich sage aus. Bei der Meisterschaft. #sprecher:nova #stimmung:nachdenklich
Sie kommt mit. Sie bringt die Berichte. #sprecher:nova #stimmung:nachdenklich
{ohrstoepselGefunden:
    Du hast noch den einen. Den von der Brücke. #sprecher:nova #stimmung:nachdenklich
    Du legst den Ohrstöpsel auf den Tisch. Ein halbes Jahr hast du ihn getragen, neben einem Springer. #sprecher:erzaehler
- else:
    Dr. Lin bringt die Schachtel mit den Empfängern mit. Fünf Mulden sind leer, eine war meine. #sprecher:nova #stimmung:nachdenklich
}
Hilfst du mir? #sprecher:nova #stimmung:nachdenklich
* [„Ja.“]
    ~ novaHilfeZugesagt = true
- Sie nickt und zieht den Kakao zu sich. #sprecher:erzaehler
Ich hab Angst. Nicht vor denen. #sprecher:nova #stimmung:bitter
Davor, was ich bin, wenn ich es nicht mehr im Ohr habe. Vielleicht bin ich schlecht. #sprecher:nova #stimmung:bitter
* [„Vierundsiebzig Prozent. Ich hab deine Trainingspartien gesehen.“]
- Du erklärst es ihr: Im Training, ohne Gerät, hat sie besser gespielt als du. Diese Züge waren ihre eigenen. #sprecher:erzaehler #pause
Sie starrt dich an. Dann geht etwas über ihr Gesicht. #sprecher:erzaehler #bild:nova_laechelt
Kein Lächeln für die Kamera. Es dauert länger, und es geht nicht wieder aus. #sprecher:erzaehler
// Hauptweg (11.12.2026): Mae wartet im Camp und schreibt, wie man hinfindet.
Dein Telefon summt. Mae: „Den Fernwanderweg hoch bis zur Schutzhütte, von da seht ihr das Camp. Wir warten!“ #sprecher:erzaehler #klang:handy
-> kaffeehaus_pruefen

=== kaffeehaus_pruefen ===
{slickCrossroadsGetroffen and miraCrossroadsGetroffen and bigJoeCrossroadsGetroffen and coachCrossroadsGetroffen and novaBitteGehoert and not kaffeehausGesehen: -> kaffeehaus}
-> END

// Kapitel 53, Schluss: erst, wenn {held} draußen alle gesprochen hat.
=== kaffeehaus ===
~ kaffeehausGesehen = true
Es wird ein langer Abend, an einem Tisch aus vier Tischen, zwischen Menschen aus acht Städten. Du kennst jeden. #sprecher:erzaehler #musik:crossroads #geraeusch:kaffeehaus
Du weißt, wie jeder von ihnen spielt. Was jeder übersieht. #sprecher:erzaehler
Was jeder kann, das du nie können wirst. #sprecher:erzaehler
{not lagerfeuerGesehen: Zwischendurch summt dein Telefon. Mae: „Das Holz fürs Feuer liegt schon. Wann kommt ihr ins Camp?“ #sprecher:erzaehler #klang:handy}
{not abschiedGesehen:
    Weißt du, was das ist? Ein Kaffeehaus. #sprecher:ambrose #stimmung:still
    Es sieht nicht so aus. Aber es ist eines. #sprecher:ambrose #stimmung:still
    So hat es geklungen. #sprecher:ambrose #stimmung:still
}
-> END

// ---------------------------------------------------------------- Theo (Kapitel 53)

=== theo ===
{theoTabletZurueck:
    {~Ich messe noch, ob es sich lohnt. Ich glaub, ich geh hin.|Angst kann man nicht messen. Hm.} #sprecher:theo #stimmung:nachdenklich
    -> END
}
~ theoTabletZurueck = true
Am Fenster steht Theo, gewachsen, einen Bildschirm unter dem Arm. Du legst das Tablet vor ihn hin. #sprecher:erzaehler
Du gibst es zurück? Hat es nicht geholfen? #sprecher:theo #stimmung:ueberrascht
* [„Es ist das Beste, was ich je gesehen habe.“]
- Aber? #sprecher:theo #stimmung:nachdenklich
* [„Es sagt nicht, warum man Angst hatte.“]
- Er tippt etwas ein. Dann hört er auf zu tippen. #sprecher:erzaehler #klang:tippen_hoert_auf
Das kann man nicht messen. #sprecher:theo #stimmung:nachdenklich
Dr. Lin hat gekündigt. Sie macht einen Club auf. #sprecher:theo #stimmung:nachdenklich
In einem Keller. Ich hab gesagt, ich messe erst, ob es sich lohnt. #sprecher:theo #stimmung:nachdenklich
Ich glaub, ich geh hin. #sprecher:theo #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Varianten-Tisch

=== varianten_tisch ===
// Nur die Blindpartie hat kein `danach` in begegnungen.json (Greta spielt sie auch); alle anderen kommen von
// selbst nach tisch_nach_partie. Verlassen und aufgegeben: Der Tisch beginnt von vorn (N120, 27.12.2026).
~ temp blindGespielt = partienWegCrossroadsPinewoodBlindschach > tischBlindVorher
{tischPartie == "blindschach" and (blindGespielt or lehrpartieGespielt): -> tisch_nach_partie}
~ tischPartie = ""
An einem langen Tisch liegen Bretter in allen Größen, Kisten mit seltsamen Figuren, eine Holzente, ein Drache aus Glas. #sprecher:erzaehler
Ein Schild: „Varianten-Tisch. Alles erlaubt, nur kein normales Schach.“ #sprecher:erzaehler
{not (varianteDreischachGelernt or varianteKoenigDerHuegelGelernt or varianteKoenigsrennenGelernt or varianteDracheGelernt or varianteAtomschachGelernt or varianteEntenschachGelernt or varianteBlindschachGelernt or varianteRaeuberschachGelernt or varianteTandemGelernt or varianteFalkeUndBisonGelernt or varianteSchach960Gelernt or varianteNebelschachGelernt):
    // Sichtbarkeit (28.11.2026): Darlene steht am Tresen, zwölf Felder vom Tisch; der Satz ist Erzählung.
    Du kennst noch keine der Varianten. Unterwegs spielen die Leute sie, an jedem Weg eine andere. #sprecher:erzaehler
    -> END
}
Was du schon kennst: #sprecher:erzaehler
{varianteDreischachGelernt:
    Drei-Schach, von Juniper am Canyon. Bei jedem Schach klopft jemand dreimal auf den Tisch. #sprecher:erzaehler
}
{varianteKoenigDerHuegelGelernt:
    König der Hügel, von Abe am Leuchtturm. Ein König steht schon mitten auf dem Brett, wie im Hafen. #sprecher:erzaehler
}
{varianteKoenigsrennenGelernt:
    Königsrennen, {earlGetroffen:von Earl am Diner|{dotKoenigsrennenErzaehlt:aus Dots Garage in Desert Springs|aus dem Park in Maple Falls}}. Beide Könige stehen unten am Brett und wollen nach ganz oben. #sprecher:erzaehler
}
{varianteDracheGelernt:
    Schach mit dem Drachen, {dracheVonOdette and not drachenschuppeGefunden:von Odettes Flohmarkt|vom Fest in Summit City}. Der Glasdrache wartet neben dem Brett auf seinen Einsatz. #sprecher:erzaehler
}
{varianteAtomschachGelernt:
    Atomschach, {bellGetroffen:von Bell am Geysir|{atomVonDex:von Dex in Cedar Creek|aus der Akademie in Silicon Bay}}. Auf einem Brett fehlt schon die halbe Mitte. #sprecher:erzaehler
}
{varianteEntenschachGelernt:
    Entenschach, von Ray in der Prärie. Die Holzente steht mitten auf e4 und rührt sich nicht. #sprecher:erzaehler
}
{varianteRaeuberschachGelernt:
    Räuberschach, {ezraGetroffen:vom Lagerfeuer im Camp|{raeuberVonZwillingen:von den Zwillingen in Cedar Creek|aus der Kantine in Ironwood}}. Auf einem Brett steht keine einzige weiße Figur mehr. Weiß hat gewonnen. #sprecher:erzaehler
}
{varianteTandemGelernt:
    Tandem, vom Lagerfeuer im Camp. Zwei Bretter liegen dicht nebeneinander, dazwischen ein Häufchen geschlagener Figuren. #sprecher:erzaehler
}
{varianteFalkeUndBisonGelernt:
    Falke und Bison, von Kira auf der Hochebene. Die zwei Figuren liegen obenauf in der Kiste. #sprecher:erzaehler
}
{varianteNebelschachGelernt:
    Nebelschach, von Theron im Bayou. Über einem Brett liegt ein grauer Schleier. Darunter könnte alles stehen. #sprecher:erzaehler
}
{varianteBlindschachGelernt:
    Blindschach, von Greta an der Hütte. Das Brett dafür ist leer, die Figuren stehen nur im Kopf. #sprecher:erzaehler
}
{varianteSchach960Gelernt:
    Schach960, von Mabel am Musikhaus. Neben dem Brett liegt ein Würfel, und die Grundreihe steht kreuz und quer. #sprecher:erzaehler
}
-> tisch_wahl

// Die Auswahl allein: auch gleich nach einer Partie, ohne den Auftakt noch einmal (27.12.2026).
=== tisch_wahl ===
// Der Tisch ist Kulisse: Die Sätze zeigen, was dort gespielt wird, ohne ein Versprechen an den
// Spieler („Kommt bald“). Spielbar gegen Ambrose: Blindschach, Schach960 und seit 26.11.2026 die
// Regelvarianten Drei-Schach, Atomschach, König der Hügel, Königsrennen und Räuberschach, dazu
// Nebel- und Entenschach gegen Ambrose und Tandem mit Ambrose als Partner gegen Slick (mittel-4),
// dazu Falke und Bison (von Kira) und Schach mit dem Drachen (vom Drachenfest) gegen Ambrose.
// Nach dem Abschied (abschiedGesehen) spielt Ambrose nicht mehr mit: Beide Partien entfallen.
// Schach960 bleibt bei Mabel im Musikhaus spielbar.
+ {varianteBlindschachGelernt and not abschiedGesehen} [Blindschach gegen Ambrose]
    Zwölf Jahre Briefe, {held}. Ich sehe das Brett mit geschlossenen Augen besser als mit offenen. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "blindschach"
    ~ tischBlindVorher = partienWegCrossroadsPinewoodBlindschach
    ~ lehrpartieGespielt = false
    {lehreBlindschachOffen: -> lehre_tisch("wegCrossroadsPinewood.blindschach", lehreBlindschachOffen)}
    ~ beginnePartie("wegCrossroadsPinewood.blindschach")
    -> END
+ {varianteSchach960Gelernt and not abschiedGesehen} [Schach960 gegen Ambrose]
    Gemischte Figuren. Mal sehen, ob ein alter Mann noch umlernen kann. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "schach960"
    {lehreSchach960Offen: -> lehre_tisch("crossroads.schach960", lehreSchach960Offen)}
    ~ beginnePartie("crossroads.schach960")
    -> END
+ {varianteDreischachGelernt and not abschiedGesehen} [Drei-Schach gegen Ambrose]
    Dreimal Schach, und ich bin raus. Früher hätte ich das für einen Vorteil gehalten. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "dreischach"
    {lehreDreischachOffen: -> lehre_tisch("crossroads.dreischach", lehreDreischachOffen)}
    ~ beginnePartie("crossroads.dreischach")
    -> END
+ {varianteAtomschachGelernt and not abschiedGesehen} [Atomschach gegen Ambrose]
    Wer schlägt, fliegt mit. Ich zähle vorher, versprochen. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "atomschach"
    {lehreAtomschachOffen: -> lehre_tisch("crossroads.atomschach", lehreAtomschachOffen)}
    ~ beginnePartie("crossroads.atomschach")
    -> END
+ {varianteKoenigDerHuegelGelernt and not abschiedGesehen} [König der Hügel gegen Ambrose]
    Der König in die Mitte. Meiner kennt den Weg. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "koenigDerHuegel"
    {lehreKoenigDerHuegelOffen: -> lehre_tisch("crossroads.koenigDerHuegel", lehreKoenigDerHuegelOffen)}
    ~ beginnePartie("crossroads.koenigDerHuegel")
    -> END
+ {varianteKoenigsrennenGelernt and not abschiedGesehen} [Königsrennen gegen Ambrose]
    Ein Rennen? Mit meinen Beinen? Nun gut, die Figuren laufen. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "koenigsrennen"
    {lehreKoenigsrennenOffen: -> lehre_tisch("crossroads.koenigsrennen", lehreKoenigsrennenOffen)}
    ~ beginnePartie("crossroads.koenigsrennen")
    -> END
+ {varianteRaeuberschachGelernt and not abschiedGesehen} [Räuberschach gegen Ambrose]
    Alles verschenken. Darin war ich nie gut, {held}. Zeig es mir. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "raeuberschach"
    {lehreRaeuberschachOffen: -> lehre_tisch("crossroads.raeuberschach", lehreRaeuberschachOffen)}
    ~ beginnePartie("crossroads.raeuberschach")
    -> END
+ {varianteNebelschachGelernt and not abschiedGesehen} [Nebelschach gegen Ambrose]
    Ich habe mein halbes Leben im Nebel gespielt, {held}. Das hier ist wenigstens ehrlich. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "nebelschach"
    {lehreNebelschachOffen: -> lehre_tisch("crossroads.nebelschach", lehreNebelschachOffen)}
    ~ beginnePartie("crossroads.nebelschach")
    -> END
+ {varianteEntenschachGelernt and not abschiedGesehen} [Entenschach gegen Ambrose]
    Eine Ente. Auf meinem Brett. Nun gut, ich habe schon Seltsameres verloren. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "entenschach"
    {lehreEntenschachOffen: -> lehre_tisch("crossroads.entenschach", lehreEntenschachOffen)}
    ~ beginnePartie("crossroads.entenschach")
    -> END
+ {varianteFalkeUndBisonGelernt and not abschiedGesehen} [Falke und Bison gegen Ambrose]
    Kiras Spiel. Der Falke springt, der Bison läuft wie ein Turm. Mal sehen, wer seine zuerst einsetzt. #sprecher:ambrose #stimmung:laechelt
    ~ tischPartie = "falkeUndBison"
    {lehreFalkeUndBisonOffen: -> lehre_tisch("crossroads.falkeUndBison", lehreFalkeUndBisonOffen)}
    ~ beginnePartie("crossroads.falkeUndBison")
    -> END
+ {varianteDracheGelernt and not abschiedGesehen} [Schach mit dem Drachen gegen Ambrose]
    Der Glasdrache. Hol ihn nicht zu früh, {drachenschuppeGefunden:sagt Sol|sagen die Leute}. Ich sage: Hol ihn überhaupt, sonst holt ihn der andere. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "drache"
    {lehreDracheOffen: -> lehre_tisch("crossroads.drache", lehreDracheOffen)}
    ~ beginnePartie("crossroads.drache")
    -> END
+ {varianteTandemGelernt and not abschiedGesehen} [Tandem mit Ambrose gegen Slick]
    Ich bin dein Partner. Gib mir einen Springer, und ich gebe dir die Welt. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "tandem"
    {lehreTandemOffen: -> lehre_tisch("crossroads.tandem", lehreTandemOffen)}
    ~ beginnePartie("crossroads.tandem")
    -> END
+ [Nur schauen]
    -> END

// Nach der Partie am Tisch: Ambrose zum Ausgang, dann ist der Tisch wieder Kulisse. Die Partien
// gibt es nur vor dem Abschied; der Erzähler steht für den Fall dahinter.
=== tisch_nach_partie ===
{lehrpartieGespielt: -> lehre_tisch_danach}
~ temp blind = tischPartie == "blindschach"
~ temp regelvariante = tischPartie != "blindschach" and tischPartie != "schach960"
~ temp ausgang = ausgangCrossroadsSchach960
{
- blind: ~ ausgang = ausgangWegCrossroadsPinewoodBlindschach
- tischPartie == "dreischach": ~ ausgang = ausgangCrossroadsDreischach
- tischPartie == "atomschach": ~ ausgang = ausgangCrossroadsAtomschach
- tischPartie == "koenigDerHuegel": ~ ausgang = ausgangCrossroadsKoenigDerHuegel
- tischPartie == "koenigsrennen": ~ ausgang = ausgangCrossroadsKoenigsrennen
- tischPartie == "raeuberschach": ~ ausgang = ausgangCrossroadsRaeuberschach
- tischPartie == "nebelschach": ~ ausgang = ausgangCrossroadsNebelschach
- tischPartie == "entenschach": ~ ausgang = ausgangCrossroadsEntenschach
- tischPartie == "tandem": ~ ausgang = ausgangCrossroadsTandem
- tischPartie == "falkeUndBison": ~ ausgang = ausgangCrossroadsFalkeUndBison
- tischPartie == "drache": ~ ausgang = ausgangCrossroadsDrache
}
~ temp tandem = tischPartie == "tandem"
~ tischPartie = ""
{abschiedGesehen:
    Die Bretter auf dem Tisch stehen wieder still. #sprecher:erzaehler
    -> END
}
// Im Tandem spielt Ambrose mit dem Helden gegen Slick: kein „du hast mich geschlagen“.
{tandem:
    {ausgang:
    - "sieg": Gewonnen, wir zwei! Du hast mir genau den Springer geschickt, den ich brauchte. #sprecher:ambrose #stimmung:froh
    - "remis": Unentschieden. Slick wird behaupten, er hätte gewonnen. Lass ihn. #sprecher:ambrose #stimmung:laechelt
    - else: Verloren, und das geht auf mich. Ich habe zu lange über meinem Brett gebrütet. #sprecher:ambrose #stimmung:nachdenklich
    }
    -> tisch_nochmal
}
{regelvariante:
    {ausgang:
    - "sieg": Nach fremden Regeln geschlagen. Ich lerne noch, und du bist schon weiter. #sprecher:ambrose #stimmung:froh
    - "remis": Remis. Neue Regeln, ein alter Mann und du. Das ist gerecht. #sprecher:ambrose #stimmung:laechelt
    - else: Neue Regeln, alte Gewohnheiten. Du hast gespielt, als wäre es gewöhnliches Schach. #sprecher:ambrose #stimmung:nachdenklich
    }
    -> tisch_nochmal
}
{ausgang:
- "sieg": {blind:Geschlagen, und keiner von uns hat das Brett gesehen. Du hast es im Kopf getragen.|Die Figuren standen fremd, und du hast trotzdem einen Plan gefunden.} #sprecher:ambrose #stimmung:froh
- "remis": {blind:Remis im Dunkeln. Das ist mehr, als die meisten im Hellen schaffen.|Remis. Ein alter Mann lernt um, und du lernst mit.} #sprecher:ambrose #stimmung:laechelt
- else: {blind:Im Kopf verrutscht eine Figur leicht. Sag dir die Stellung leise vor, nach jedem Zug.|Fremde Grundreihe, fremde Pläne. Sieh zuerst, wo dein König sicher wird.} #sprecher:ambrose #stimmung:nachdenklich
}
-> tisch_nochmal

=== tisch_nochmal ===
Noch eine? Der Tisch läuft nicht weg. #sprecher:ambrose #stimmung:laechelt
+ [„Noch eine.“]
    -> tisch_wahl
+ [„Für heute reicht es.“]
    -> END

// ---------------------------------------------------------------- Fund

=== fund_postkarte ===
{postkarteGefunden:
    An der Wand hängen Postkarten aus allen Städten, dicht an dicht. #sprecher:erzaehler
    -> END
}
~ postkarteGefunden = true
Neben den Regalen steht ein Drehständer mit Postkarten. Auf einer sind alle Städte zugleich: Maple Falls, die Bibliothek von Cedar Creek, der Pavillon, die Werkhallen, die Glasbrücke, das Musikhaus, der Canyon, die Seilbahn. #sprecher:erzaehler
{not arenaGesehen and not abschiedGesehen:
    Da ist jede Stadt drauf! Die kommt ins Tagebuch. #sprecher:juno #stimmung:froh
    Ganz hinten, auf die letzte Seite. #sprecher:juno #stimmung:froh
}
~ gibFund("postkarteStaedte")
-> END

// ---------------------------------------------------------------- Wendell am Variantentisch
// Wunsch des Autors (14.12.2026): Nach Ambroses Abschied spielt jemand aus Gretas Runde am
// Variantentisch Blindschach. Wendell Pike, der Briefträger im Ruhestand, steht dann von 9 bis 18 Uhr hier
// (Begegnung crossroads.blindWendell, Gegner wie am Spieleabend).

=== wendell_tisch ===
Am Variantentisch steht Wendell vom Spieleabend an der Hütte und wartet auf einen Gegner. #sprecher:erzaehler
{~Du hast hier früher immer allein gespielt, mit geschlossenen Augen. Jetzt hast du einen Gegner. Einen Gegner.|Blind? Blind. Ich sag jeden Zug zweimal, du weißt ja.|Setz dich. Der Kaffee hier ist schlechter als bei Greta, aber er ist heiß.} #sprecher:wendell #stimmung:laechelt
+ [Blind gegen Wendell spielen]
    {lehreBlindschachOffen: -> lehre_wendelltisch}
    ~ beginnePartie("crossroads.blindWendell")
    -> END
+ [„Später.“]
    -> END

=== wendell_tisch_danach ===
{lehrpartieGespielt: -> lehre_wendelltisch_danach}
{ausgangCrossroadsBlindWendell:
- "sieg": Gewonnen. Gewonnen. Das erzähle ich Greta am nächsten Spieleabend. #sprecher:wendell #stimmung:lacht
- "remis": Remis. Remis. Wir schreiben es auf eine Serviette und unterschreiben beide. #sprecher:wendell #stimmung:laechelt
- "niederlage": Der Läufer, wieder der Läufer. Sag ihn dir zweimal vor. #sprecher:wendell #stimmung:nachdenklich
- else: Abgebrochen. Ich bleibe sitzen, ich hab Zeit. #sprecher:wendell #stimmung:laechelt
}
+ [„Noch eine.“]
    ~ beginnePartie("crossroads.blindWendell")
    -> END
+ [„Später.“]
    -> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== darlene_unterwegs ===
{
- tageszeit == "morgen":
    {darleneGetroffen:Darlene|Eine Frau mit Händen wie gegerbtes Leder} steht im Motel am runden Tisch und trinkt einen Kaffee, den sie nicht selbst gekocht hat. #sprecher:erzaehler
    Der einzige Kaffee am Tag, den mir jemand bringt. Um sieben mach ich drüben auf. #sprecher:darlene #stimmung:laechelt
- tageszeit == "tag":
    {darleneGetroffen:Darlene|Eine Frau mit Händen wie gegerbtes Leder} steht draußen vor der Raststätte und streckt den Rücken. #sprecher:erzaehler
    Fünf Minuten Luft. Dann wieder hinter die Theke. #sprecher:darlene #stimmung:laechelt
- else:
    {darleneGetroffen:Darlene|Eine Frau mit Händen wie gegerbtes Leder} steht im Motel am runden Tisch und zählt die Tageskasse in Häufchen. #sprecher:erzaehler
    Feierabend. Der Laden ist zu, morgen um sieben wieder. #sprecher:darlene #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_wendelltisch ===
Erst ein Probebrief. Ein Probebrief. Ich schreibe einfache Züge, und er zählt nicht. #sprecher:wendell #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreBlindschachOffen = false
    ~ beginneLehrpartie("crossroads.blindWendell")
    -> END
+ [„Gleich richtig.“]
    ~ lehreBlindschachOffen = false
    ~ beginnePartie("crossroads.blindWendell")
    -> END

=== lehre_wendelltisch_danach ===
{lehrpartieAusgang:
- "sieg": Angekommen. Angekommen. Kein Zug ging verloren. #sprecher:wendell #stimmung:froh
- "remis": Remis im Probebrief. Das Porto war es wert. #sprecher:wendell #stimmung:laechelt
- "abgebrochen":
    ~ lehreBlindschachOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:wendell #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Zurück an den Absender. Zurück an den Absender. Das macht nichts.|Verschrieben. Das geht allen so, beim ersten Brief.} #sprecher:wendell #stimmung:nachdenklich
}
Jetzt aber richtig? #sprecher:wendell #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("crossroads.blindWendell")
    -> END
+ [„Nicht jetzt.“]
    -> END

=== lehre_tisch(kennung, ref offen) ===
Erst eine zum Lernen? Dann spiele ich wie an meinem ersten Tag, und sie zählt nicht. #sprecher:ambrose #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ offen = false
    ~ beginneLehrpartie(kennung)
    -> END
+ [„Gleich richtig.“]
    ~ offen = false
    ~ beginnePartie(kennung)
    -> END

=== lehre_tisch_danach ===
{lehrpartieAusgang:
- "sieg": Gewonnen. Siehst du, neue Regeln beißen nicht. #sprecher:ambrose #stimmung:froh
- "remis": Remis. Für den ersten Tag mit einer neuen Regel ist das viel. #sprecher:ambrose #stimmung:laechelt
- "abgebrochen":
    // Das Angebot kommt wieder, für genau die Variante, die abgebrochen wurde.
    {tischPartie:
    - "blindschach": ~ lehreBlindschachOffen = true
    - "schach960": ~ lehreSchach960Offen = true
    - "dreischach": ~ lehreDreischachOffen = true
    - "atomschach": ~ lehreAtomschachOffen = true
    - "koenigDerHuegel": ~ lehreKoenigDerHuegelOffen = true
    - "koenigsrennen": ~ lehreKoenigsrennenOffen = true
    - "raeuberschach": ~ lehreRaeuberschachOffen = true
    - "nebelschach": ~ lehreNebelschachOffen = true
    - "entenschach": ~ lehreEntenschachOffen = true
    - "falkeUndBison": ~ lehreFalkeUndBisonOffen = true
    - "drache": ~ lehreDracheOffen = true
    - "tandem": ~ lehreTandemOffen = true
    }
    ~ tischPartie = ""
    Kein Problem. Der Tisch läuft nicht weg. #sprecher:ambrose #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Schon genug? An meinem ersten Tag habe ich länger gebraucht, um das einzusehen.|Verloren. Beim Lernen darf man das, dafür ist die erste da.} #sprecher:ambrose #stimmung:nachdenklich
}
~ tischPartie = ""
Jetzt aber richtig? #sprecher:ambrose #stimmung:laechelt
+ [„Jetzt richtig.“]
    -> tisch_wahl
+ [„Nicht jetzt.“]
    -> END
