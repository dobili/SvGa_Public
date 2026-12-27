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
Inside it's warm and smells of coffee. On the wall hangs a big corkboard with little signs on nails: Racing Kings, Atomic Chess, Falcon and Bison, The Dragon. #sprecher:erzaehler #bild:korkwand
Behind the counter a woman pours coffee without looking. #sprecher:erzaehler #bild:aus #schwenk:darlene
-> END

// ---------------------------------------------------------------- Darlene

=== darlene ===
{not amplatz: -> darlene_unterwegs}
{novaBitteGehoert and not lieferungFuerDolores: -> darlene_lieferung}
{not darleneGetroffen:
    ~ darleneGetroffen = true
    The woman behind the counter sets down the pot. Darlene, sixty, hands like tanned leather. #sprecher:erzaehler #bild:aus
    The variants table. Everyone who comes through here brings a game along. #sprecher:darlene #stimmung:froh
    I keep 'em. Heard you brought some too. #sprecher:darlene #stimmung:froh
- else:
    {~Coffee? On the house if you buy something.|I've got everything the shops before me had. Just wrapped nicer.|The table back there? You play everything there except normal chess.} #sprecher:darlene #stimmung:laechelt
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
    Behind the counter stands Darlene. Sixty, with the hands of someone who has poured coffee for forty years. #sprecher:erzaehler
    I'm Darlene. You've talked to Nova, so I can trust you with something. #sprecher:darlene #stimmung:laechelt
}
Darlene sets a crate on the counter. Light bulbs clink inside. #sprecher:erzaehler
Do me a favor? The crate's for Dolores, over at the fair beyond the field. #sprecher:darlene #stimmung:laechelt
Light bulbs for her string lights. #sprecher:darlene #stimmung:laechelt
And take this. The key to the cattle gate on the mine road. #sprecher:darlene #stimmung:laechelt
// Plausibilität (11.12.2026): Ghost Town fiel vorher ohne Quelle. Ambrose nannte am Felsbogen nur „eine Bergbausiedlung“;
// Juno fragt Darlene danach, Darlene kennt die Gegend und nennt den Namen.
The girl with the journal asked me about a mining camp where a traveler died around 1866. That can only be Ghost Town. You want Pinewood Camp first; after that the mine road is the shortest way. #sprecher:darlene #stimmung:laechelt
{not abschiedGesehen:
    A crate, a key and an errand. That's how my best journeys began. #sprecher:ambrose #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Nova (Szene 93)

=== nova ===
{novaBitteGehoert and slickCrossroadsGetroffen and miraCrossroadsGetroffen and bigJoeCrossroadsGetroffen and coachCrossroadsGetroffen and not kaffeehausGesehen: -> kaffeehaus}
{novaBitteGehoert:
    {~Dr. Lin says we'll lay everything out. The reports, the receiver, everything.|I'm scared. But a good kind of scared, I think.|I practice without a voice in my ear now. It's very quiet at first.} #sprecher:nova #stimmung:nachdenklich
    -> END
}
-> nova_bitte

=== nova_bitte ===
// Kapitel 53 (Roman): Nova ohne weiße Jacke, Ärmel über den Händen; alles tritt zurück, nur ihre
// Stimme. Der Ohrstöpsel von der Glasbrücke wird zum Beweis.
~ novaBitteGehoert = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 27): runder Tisch mit nur einem Stuhl; Kakao als Becher auf dem Tisch.
In the corner, at a small round table, Nova sits alone. Sweater, too big, sleeves over her hands. #sprecher:erzaehler #musik:aus
A hot chocolate she hasn't touched. #sprecher:erzaehler
Dr. Lin called. She found the reports. #sprecher:nova #stimmung:nachdenklich
All of them. She quit. #sprecher:nova #stimmung:nachdenklich
She didn't ask if it was true. She asked how I was doing. #sprecher:nova #stimmung:riss
Nobody's asked me that in two years. #sprecher:nova #stimmung:riss
I'm going to testify. At the championship. #sprecher:nova #stimmung:nachdenklich
She's coming with me. She's bringing the reports. #sprecher:nova #stimmung:nachdenklich
{ohrstoepselGefunden:
    You still have the one. The one from the bridge. #sprecher:nova #stimmung:nachdenklich
    You put the earpiece on the table. You've carried it for half a year, next to a knight. #sprecher:erzaehler
- else:
    Dr. Lin is bringing the box with the receivers. Five hollows are empty; one of them was mine. #sprecher:nova #stimmung:nachdenklich
}
Will you help me? #sprecher:nova #stimmung:nachdenklich
* [“Yes.”]
    ~ novaHilfeZugesagt = true
- She nods and pulls the hot chocolate toward her. #sprecher:erzaehler
I'm scared. Not of them. #sprecher:nova #stimmung:bitter
Of what I am when it's not in my ear anymore. Maybe I'm bad. #sprecher:nova #stimmung:bitter
* [“Seventy-four percent. I've seen your training games.”]
- You explain it to her: in training, without the device, she played better than you. Those moves were her own. #sprecher:erzaehler #pause
She stares at you. Then something crosses her face. #sprecher:erzaehler #bild:nova_laechelt
Not a smile for the camera. It takes longer, and it doesn't switch off again. #sprecher:erzaehler
// Hauptweg (11.12.2026): Mae wartet im Camp und schreibt, wie man hinfindet.
Your phone buzzes. Mae: “Up the long-distance trail to the shelter hut, from there you can see the camp. We're waiting!” #sprecher:erzaehler #klang:handy
-> kaffeehaus_pruefen

=== kaffeehaus_pruefen ===
{slickCrossroadsGetroffen and miraCrossroadsGetroffen and bigJoeCrossroadsGetroffen and coachCrossroadsGetroffen and novaBitteGehoert and not kaffeehausGesehen: -> kaffeehaus}
-> END

// Kapitel 53, Schluss: erst, wenn {held} draußen alle gesprochen hat.
=== kaffeehaus ===
~ kaffeehausGesehen = true
It turns into a long evening, at a table made of four tables, among people from eight towns. You know every one of them. #sprecher:erzaehler #musik:crossroads #geraeusch:kaffeehaus
You know how each of them plays. What each one overlooks. #sprecher:erzaehler
What each one can do that you never will. #sprecher:erzaehler
{not lagerfeuerGesehen: In between, your phone buzzes. Mae: “The firewood is ready. When are you coming to camp?” #sprecher:erzaehler #klang:handy}
{not abschiedGesehen:
    Do you know what this is? A coffeehouse. #sprecher:ambrose #stimmung:still
    It doesn't look like one. But it is. #sprecher:ambrose #stimmung:still
    That's how it sounded. #sprecher:ambrose #stimmung:still
}
-> END

// ---------------------------------------------------------------- Theo (Kapitel 53)

=== theo ===
{theoTabletZurueck:
    {~I'm still measuring whether it's worth it. I think I'll go.|You can't measure fear. Hm.} #sprecher:theo #stimmung:nachdenklich
    -> END
}
~ theoTabletZurueck = true
Theo is standing by the window, taller now, a screen under his arm. You set the tablet down in front of him. #sprecher:erzaehler
You're giving it back? Didn't it help? #sprecher:theo #stimmung:ueberrascht
* [“It's the best thing I've ever seen.”]
- But? #sprecher:theo #stimmung:nachdenklich
* [“It doesn't tell you why you were scared.”]
- He types something. Then he stops typing. #sprecher:erzaehler #klang:tippen_hoert_auf
You can't measure that. #sprecher:theo #stimmung:nachdenklich
Dr. Lin quit. She's opening a club. #sprecher:theo #stimmung:nachdenklich
In a basement. I said I'd first measure whether it's worth it. #sprecher:theo #stimmung:nachdenklich
I think I'll go. #sprecher:theo #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Varianten-Tisch

=== varianten_tisch ===
// Nur die Blindpartie hat kein `danach` in begegnungen.json (Greta spielt sie auch); alle anderen kommen von
// selbst nach tisch_nach_partie. Verlassen und aufgegeben: Der Tisch beginnt von vorn (N120, 27.12.2026).
~ temp blindGespielt = partienWegCrossroadsPinewoodBlindschach > tischBlindVorher
{tischPartie == "blindschach" and (blindGespielt or lehrpartieGespielt): -> tisch_nach_partie}
~ tischPartie = ""
On a long table lie boards of every size, boxes of strange pieces, a wooden duck, a glass dragon. #sprecher:erzaehler
A sign: “Variants table. Anything goes, except normal chess.” #sprecher:erzaehler
{not (varianteDreischachGelernt or varianteKoenigDerHuegelGelernt or varianteKoenigsrennenGelernt or varianteDracheGelernt or varianteAtomschachGelernt or varianteEntenschachGelernt or varianteBlindschachGelernt or varianteRaeuberschachGelernt or varianteTandemGelernt or varianteFalkeUndBisonGelernt or varianteSchach960Gelernt or varianteNebelschachGelernt):
    // Sichtbarkeit (28.11.2026): Darlene steht am Tresen, zwölf Felder vom Tisch; der Satz ist Erzählung.
    You don't know any of the variants yet. People play them along the roads, a different one on every road. #sprecher:erzaehler
    -> END
}
What you already know: #sprecher:erzaehler
{varianteDreischachGelernt:
    Three-Check, from Juniper at the canyon. With every check, someone knocks three times on the table. #sprecher:erzaehler
}
{varianteKoenigDerHuegelGelernt:
    King of the Hill, from Abe at the lighthouse. One king is already standing in the middle of the board, as if in harbor. #sprecher:erzaehler
}
{varianteKoenigsrennenGelernt:
    Racing Kings, {earlGetroffen:from Earl at the diner|{dotKoenigsrennenErzaehlt:from Dot's garage in Desert Springs|from the park in Maple Falls}}. Both kings stand at the bottom of the board, and they want to get all the way up. #sprecher:erzaehler
}
{varianteDracheGelernt:
    Chess with the Dragon, {dracheVonOdette and not drachenschuppeGefunden:from Odette's yard sale|from the festival in Summit City}. The glass dragon waits beside the board for its moment. #sprecher:erzaehler
}
{varianteAtomschachGelernt:
    Atomic Chess, {bellGetroffen:from Bell at the geyser|{atomVonDex:from Dex in Cedar Creek|from the academy in Silicon Bay}}. One board is already missing half its center. #sprecher:erzaehler
}
{varianteEntenschachGelernt:
    Duck Chess, from Ray on the prairie. The wooden duck sits right on e4 and won't budge. #sprecher:erzaehler
}
{varianteRaeuberschachGelernt:
    Losing Chess, {ezraGetroffen:from the campfire at the camp|{raeuberVonZwillingen:from the twins in Cedar Creek|from the cafeteria in Ironwood}}. On one board there isn't a single white piece left. White won. #sprecher:erzaehler
}
{varianteTandemGelernt:
    Bughouse, from the campfire at the camp. Two boards lie side by side, a small heap of captured pieces between them. #sprecher:erzaehler
}
{varianteFalkeUndBisonGelernt:
    Falcon and Bison, from Kira on the high plateau. The two pieces lie on top in the box. #sprecher:erzaehler
}
{varianteNebelschachGelernt:
    Fog Chess, from Theron in the bayou. A gray veil lies over one board. Anything could be under it. #sprecher:erzaehler
}
{varianteBlindschachGelernt:
    Blindfold chess, from Greta at the hut. Its board is empty; the pieces stand only in your head. #sprecher:erzaehler
}
{varianteSchach960Gelernt:
    Chess960, from Mabel at the music hall. A die lies beside the board, and the back rank is all jumbled. #sprecher:erzaehler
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
+ {varianteBlindschachGelernt and not abschiedGesehen} [Blindfold chess against Ambrose]
    Twelve years of letters, {held}. I see the board better with my eyes closed than open. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "blindschach"
    ~ tischBlindVorher = partienWegCrossroadsPinewoodBlindschach
    ~ lehrpartieGespielt = false
    {lehreBlindschachOffen: -> lehre_tisch("wegCrossroadsPinewood.blindschach", lehreBlindschachOffen)}
    ~ beginnePartie("wegCrossroadsPinewood.blindschach")
    -> END
+ {varianteSchach960Gelernt and not abschiedGesehen} [Chess960 against Ambrose]
    Shuffled pieces. Let's see whether an old man can still relearn. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "schach960"
    {lehreSchach960Offen: -> lehre_tisch("crossroads.schach960", lehreSchach960Offen)}
    ~ beginnePartie("crossroads.schach960")
    -> END
+ {varianteDreischachGelernt and not abschiedGesehen} [Three-Check against Ambrose]
    Three checks and I'm out. In my day I'd have counted that as an advantage. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "dreischach"
    {lehreDreischachOffen: -> lehre_tisch("crossroads.dreischach", lehreDreischachOffen)}
    ~ beginnePartie("crossroads.dreischach")
    -> END
+ {varianteAtomschachGelernt and not abschiedGesehen} [Atomic Chess against Ambrose]
    Whoever captures goes up with it. I'll count first, I promise. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "atomschach"
    {lehreAtomschachOffen: -> lehre_tisch("crossroads.atomschach", lehreAtomschachOffen)}
    ~ beginnePartie("crossroads.atomschach")
    -> END
+ {varianteKoenigDerHuegelGelernt and not abschiedGesehen} [King of the Hill against Ambrose]
    The king to the center. Mine knows the way. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "koenigDerHuegel"
    {lehreKoenigDerHuegelOffen: -> lehre_tisch("crossroads.koenigDerHuegel", lehreKoenigDerHuegelOffen)}
    ~ beginnePartie("crossroads.koenigDerHuegel")
    -> END
+ {varianteKoenigsrennenGelernt and not abschiedGesehen} [Racing Kings against Ambrose]
    A race? With my legs? Very well, the pieces do the running. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "koenigsrennen"
    {lehreKoenigsrennenOffen: -> lehre_tisch("crossroads.koenigsrennen", lehreKoenigsrennenOffen)}
    ~ beginnePartie("crossroads.koenigsrennen")
    -> END
+ {varianteRaeuberschachGelernt and not abschiedGesehen} [Losing Chess against Ambrose]
    Give everything away. I was never good at that, {held}. Show me. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "raeuberschach"
    {lehreRaeuberschachOffen: -> lehre_tisch("crossroads.raeuberschach", lehreRaeuberschachOffen)}
    ~ beginnePartie("crossroads.raeuberschach")
    -> END
+ {varianteNebelschachGelernt and not abschiedGesehen} [Fog Chess against Ambrose]
    I played half my life in a fog, {held}. This one at least is honest about it. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "nebelschach"
    {lehreNebelschachOffen: -> lehre_tisch("crossroads.nebelschach", lehreNebelschachOffen)}
    ~ beginnePartie("crossroads.nebelschach")
    -> END
+ {varianteEntenschachGelernt and not abschiedGesehen} [Duck Chess against Ambrose]
    A duck. On my board. Very well, I've lost to stranger things. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "entenschach"
    {lehreEntenschachOffen: -> lehre_tisch("crossroads.entenschach", lehreEntenschachOffen)}
    ~ beginnePartie("crossroads.entenschach")
    -> END
+ {varianteFalkeUndBisonGelernt and not abschiedGesehen} [Falcon and Bison against Ambrose]
    Kira's game. The falcon leaps, the bison moves like a rook. Let's see who brings theirs in first. #sprecher:ambrose #stimmung:laechelt
    ~ tischPartie = "falkeUndBison"
    {lehreFalkeUndBisonOffen: -> lehre_tisch("crossroads.falkeUndBison", lehreFalkeUndBisonOffen)}
    ~ beginnePartie("crossroads.falkeUndBison")
    -> END
+ {varianteDracheGelernt and not abschiedGesehen} [Chess with the Dragon against Ambrose]
    The glass dragon. Don't bring it out too early, {drachenschuppeGefunden:says Sol|people say}. I say: bring it out at all, or the other side will. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "drache"
    {lehreDracheOffen: -> lehre_tisch("crossroads.drache", lehreDracheOffen)}
    ~ beginnePartie("crossroads.drache")
    -> END
+ {varianteTandemGelernt and not abschiedGesehen} [Bughouse with Ambrose against Slick]
    I'm your partner. Give me a knight, and I'll give you the world. #sprecher:ambrose #stimmung:lacht
    ~ tischPartie = "tandem"
    {lehreTandemOffen: -> lehre_tisch("crossroads.tandem", lehreTandemOffen)}
    ~ beginnePartie("crossroads.tandem")
    -> END
+ [Just watch]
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
    The boards on the table stand still again. #sprecher:erzaehler
    -> END
}
// Im Tandem spielt Ambrose mit dem Helden gegen Slick: kein „du hast mich geschlagen“.
{tandem:
    {ausgang:
    - "sieg": We won, the two of us! You sent me exactly the knight I needed. #sprecher:ambrose #stimmung:froh
    - "remis": A draw. Slick will claim he won. Let him. #sprecher:ambrose #stimmung:laechelt
    - else: Lost, and that's on me. I brooded over my board too long. #sprecher:ambrose #stimmung:nachdenklich
    }
    -> tisch_nochmal
}
{regelvariante:
    {ausgang:
    - "sieg": Beaten by the variant's own rules. I'm still learning, and you're already further along. #sprecher:ambrose #stimmung:froh
    - "remis": A draw. New rules, old man, young opponent. That's fair. #sprecher:ambrose #stimmung:laechelt
    - else: New rules, old habits. You played as if it were ordinary chess. #sprecher:ambrose #stimmung:nachdenklich
    }
    -> tisch_nochmal
}
{ausgang:
- "sieg": {blind:Beaten, and neither of us saw the board. You carried it in your head.|The pieces stood in strange places, and you still found a plan.} #sprecher:ambrose #stimmung:froh
- "remis": {blind:A draw in the dark. That's more than most manage in the light.|A draw. An old man relearns, and you learn along with him.} #sprecher:ambrose #stimmung:laechelt
- else: {blind:In your head a piece slips easily. Quietly recite the position to yourself after every move.|Strange back rank, strange plans. First see where your king will be safe.} #sprecher:ambrose #stimmung:nachdenklich
}
-> tisch_nochmal

=== tisch_nochmal ===
Another one? The table isn't going anywhere. #sprecher:ambrose #stimmung:laechelt
+ [“Another one.”]
    -> tisch_wahl
+ [“That's enough for today.”]
    -> END

// ---------------------------------------------------------------- Fund

=== fund_postkarte ===
{postkarteGefunden:
    Postcards from every town hang on the wall, packed close together. #sprecher:erzaehler
    -> END
}
~ postkarteGefunden = true
Next to the shelves stands a spinning rack of postcards. One shows all the towns at once: Maple Falls, the Cedar Creek library, the pavilion, the factory halls, the glass bridge, the music hall, the canyon, the cable car. #sprecher:erzaehler
{not arenaGesehen and not abschiedGesehen:
    Every town is on it! This one's going in the journal. #sprecher:juno #stimmung:froh
    Right at the back, on the last page. #sprecher:juno #stimmung:froh
}
~ gibFund("postkarteStaedte")
-> END

// ---------------------------------------------------------------- Wendell at the variant table
// Author's wish (14.12.2026): after Ambrose's farewell someone from Greta's circle plays blindfold
// chess at the variant table. Wendell Pike sits here by day (encounter crossroads.blindWendell).

=== wendell_tisch ===
At the variant table stands Wendell from the game night at the hut, waiting for an opponent. #sprecher:erzaehler
{~You always used to play here alone, with your eyes closed. Now you have an opponent. An opponent.|Blindfold? Blindfold. I say every move twice, you know that.|Sit down. The coffee here is worse than Greta's, but it's hot.} #sprecher:wendell #stimmung:laechelt
+ [Play Wendell blindfold]
    {lehreBlindschachOffen: -> lehre_wendelltisch}
    ~ beginnePartie("crossroads.blindWendell")
    -> END
+ [“Later.”]
    -> END

=== wendell_tisch_danach ===
{lehrpartieGespielt: -> lehre_wendelltisch_danach}
{ausgangCrossroadsBlindWendell:
- "sieg": You won. You won. I'll tell Greta at the next game night. #sprecher:wendell #stimmung:lacht
- "remis": A draw. A draw. We'll write it on a napkin and both sign it. #sprecher:wendell #stimmung:laechelt
- "niederlage": The bishop, the bishop again. Say it to yourself twice. #sprecher:wendell #stimmung:nachdenklich
- else: Abandoned. I'll stay put, I've got time. #sprecher:wendell #stimmung:laechelt
}
+ [“One more.”]
    ~ beginnePartie("crossroads.blindWendell")
    -> END
+ [“Later.”]
    -> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== darlene_unterwegs ===
{
- tageszeit == "morgen":
    {darleneGetroffen:Darlene|A woman with hands like tanned leather} is standing at the round table in the motel, drinking a coffee she didn't make herself. #sprecher:erzaehler
    The one coffee a day somebody brings me. I open up over there at seven. #sprecher:darlene #stimmung:laechelt
- tageszeit == "tag":
    {darleneGetroffen:Darlene|A woman with hands like tanned leather} is standing outside the diner, stretching her back. #sprecher:erzaehler
    Five minutes of air. Then back behind the counter. #sprecher:darlene #stimmung:laechelt
- else:
    {darleneGetroffen:Darlene|A woman with hands like tanned leather} is standing at the round table in the motel, counting the day's takings into little piles. #sprecher:erzaehler
    Closing time. The shop's shut, back at seven tomorrow. #sprecher:darlene #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_wendelltisch ===
A practice letter first. A practice letter. I'll write simple moves, and it doesn't count. #sprecher:wendell #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreBlindschachOffen = false
    ~ beginneLehrpartie("crossroads.blindWendell")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreBlindschachOffen = false
    ~ beginnePartie("crossroads.blindWendell")
    -> END

=== lehre_wendelltisch_danach ===
{lehrpartieAusgang:
- "sieg": Delivered. Delivered. Not one move got lost. #sprecher:wendell #stimmung:froh
- "remis": A draw in the practice letter. It was worth the postage. #sprecher:wendell #stimmung:laechelt
- "abgebrochen":
    ~ lehreBlindschachOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:wendell #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Return to sender. Return to sender. That's all right.|A slip of the pen. It happens to everyone with their first letter.} #sprecher:wendell #stimmung:nachdenklich
}
Now for real? #sprecher:wendell #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("crossroads.blindWendell")
    -> END
+ [“Not now.”]
    -> END

=== lehre_tisch(kennung, ref offen) ===
A practice game first? Then I'll play like it's my first day, and it doesn't count. #sprecher:ambrose #stimmung:laechelt
+ [“A practice game.”]
    ~ offen = false
    ~ beginneLehrpartie(kennung)
    -> END
+ [“Straight to the real thing.”]
    ~ offen = false
    ~ beginnePartie(kennung)
    -> END

=== lehre_tisch_danach ===
{lehrpartieAusgang:
- "sieg": A win. See, new rules don't bite. #sprecher:ambrose #stimmung:froh
- "remis": A draw. That's a lot for the first day with a new rule. #sprecher:ambrose #stimmung:laechelt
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
    No problem. The table isn't going anywhere. #sprecher:ambrose #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Had enough already? On my first day it took me longer to see that.|A loss. That's allowed when you're learning. That's what the first one is for.} #sprecher:ambrose #stimmung:nachdenklich
}
~ tischPartie = ""
Now for real? #sprecher:ambrose #stimmung:laechelt
+ [“For real this time.”]
    -> tisch_wahl
+ [“Not now.”]
    -> END
