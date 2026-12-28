// Ort: Port Delacroix außen (Akt 3): Kai mit Booten, Ruine des Musikhauses, Zelte, Turnhalle,
// Rue des Facteurs (Story-Bibel 19.4). Ambroses Geburtsort.
//
// Szenen der Bibel: Ankunft über den Deich (Ende von Szene 62), 64 Bretter sammeln (Quest
// portDelacroix.wiederaufbau, Besuch 1: vier Häuser), 65 Batiste am Kai (Begegnung
// portDelacroix.batiste, immun gegen Sprüche; beim ersten Sieg Zweite Chance und Bauernkompass statt
// Pokerface, das keine eigene Wirkung hat), Gebäckstand von Mrs. Arceneaux (Laden
// portDelacroix.gebaeckstand), Weiterreise mit dem Wüstenzug (wenn nadelPortDelacroix oder
// clubkampfPortDelacroixGewertet).
// Seit Akt 4 führt am Kai ein Luftboot in den Bayou (bayou, wenn musikhausOffen, bayou.ink).
// Einstiege wie in orte.json: ankunft_zu_fuss, deich, bayou, batiste, arceneaux, brett_haus1 bis
// brett_haus4, gebaeckstand, wuestenzug.
//
// Roman Kapitel 41, Anfang: abschied_mama am Übergang zum Wüstenzug (Mama bleibt, Geigenkasten).
// Kapitel 37 nach dem Roman: Bretter erbitten (niemand schlägt die Tür zu), Batiste am Boot,
// Slicks Postkarte am Abend; Ambrose fehlt, in seinem Kopf ist es still „wie wenn ein Zahn fehlt“.
// Runde 11 (13.11.2026): Ankunft nach dem Roman (roman/akt3_teil2.md, Kapitel 35): die braune
// Wasserlinie an allen Häusern, die Ruine des Musikhauses, die Trompete zwischen Trauer und Tanz.
//
// Ambrose schweigt nach dem Vorwurf (Szene 63) bis zur Familie (Szene 68,
// ambroseSprichtWieder); seine Zeilen hängen daran. Variablen: ausgangPortDelacroixBatiste und
// nadelPortDelacroix setzt die Hülle (R42), die übrigen setzt Ink.

EXTERNAL beginnePartie(begegnung)
EXTERNAL oeffneLaden(laden)
EXTERNAL gibKarte(kennung)
EXTERNAL reise(karte, ausloeser)

VAR hatKarteBauernkompass = false
VAR celesteNachPartieGesehen = false
VAR held = "Du"
VAR ankunftPortDelacroixGesehen = false
// Das Ende des Brettersammelns spielt beim Betreten der Turnhalle (orte.json, Eingang).
VAR bretterTurnhalleGesehen = false
VAR ambroseSprichtWieder = false
VAR brettersammelnBegonnen = false
VAR bretterGesammelt = 0
VAR brettHaus1Gesehen = false
VAR brettHaus2Gesehen = false
VAR brettHaus3Gesehen = false
VAR brettHaus4Gesehen = false
VAR batisteGetroffen = false
VAR batisteKarteGegeben = false
VAR ausgangPortDelacroixBatiste = ""
VAR arceneauxGetroffen = false
VAR nadelPortDelacroix = 0
VAR musikhausOffen = false
// Aus port-delacroix-turnhalle.ink und desert-springs: Saal fertig, Schild noch nicht aufgehängt. Hier nur gelesen.
VAR simultanGedankt = false
VAR nadelDesertSprings = 0
VAR bayouOffen = false
VAR hatGummistiefel = false
VAR nadelSummitCity = 0
VAR angesehenBauzaun = false
VAR abschiedPortDelacroixGesehen = false
VAR abschiedGesehen = false
VAR tiefpunktGesehen = false
// Aus port-delacroix-turnhalle.ink: Clubkampf gewertet (Sieg, Remis oder Notausgang nach drei
// Niederlagen). Der Wüstenzug fährt auch ohne Nadel. Hier nur gelesen.
VAR clubkampfPortDelacroixGewertet = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"
VAR stunde = 12
VAR mamaVorausDelacroix = false

// ---------------------------------------------------------------- Ankunft und Wege

=== ankunft_zu_fuss ===
{ankunftPortDelacroixGesehen:
    // Spieltest 9.12.2026 (streng-0175-akt3, Nr. 29): Flutstrich an den Fassaden (S3); pd9StrichQ16 ist die Fahrbahnmarkierung, deshalb Schwenk aufs rosa Haus.
    Der Deichweg endet am Kai von Port Delacroix. An allen Häusern läuft der blasse braune Rand entlang. #sprecher:erzaehler #schwenk:pd01KreolhausRosa
    -> END
}
~ ankunftPortDelacroixGesehen = true
{mamaVorausDelacroix: Am Ende des Deichs wartet Mama, Gummistiefel an den Füßen. #sprecher:erzaehler}
Diese Luft. Salz und Holz. #sprecher:ambrose #stimmung:fern
Und Teer. Und etwas Süßes, das fault: die Magnolien. #sprecher:ambrose #stimmung:fern
Ich kenne diese Luft. #sprecher:ambrose #stimmung:fern
* [„Du bist hier geboren.“]
- Ich bin hier weggegangen. Das ist nicht dasselbe. #sprecher:ambrose #stimmung:bitter
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 28): keine Palme im Ausschnitt, Planen nur auf der Ruine.
Schmale Häuser mit Balkonen aus geschmiedetem Eisen, Fensterläden in Grün und Blau. #sprecher:erzaehler #schwenk:pd01KreolhausRosa
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 29): Der Flutstrich ist jetzt an allen Häusern gezeichnet (S3, …Flut-Bilder). Der Schwenk bleibt am Haus (pd9StrichQ16 ist die Fahrbahnmarkierung).
// Befund des Autors 10.12.2026 (S3 577da793f): Die Flutlinie ist blass und leicht unregelmäßig gezeichnet, der Text folgt dem Bild.
An den Hauswänden läuft in Hüfthöhe ein blasser brauner Rand entlang, von Haus zu Haus, mal etwas höher, mal etwas tiefer. #sprecher:erzaehler
* [„Was ist das?“]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 30): Mama spricht, die Kamera kommt zu ihr zurück.
- Da stand das Wasser. #sprecher:mutter #stimmung:nachdenklich #pause #schwenk:held
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 31): die Ruine hat ein eingebrochenes Dach mit Planen und vernagelte Fenster.
Weiter vorn am Kai steht ein Haus mit eingebrochenem Dach, Planen darüber, die Fenster vernagelt. #sprecher:erzaehler #schwenk:pd18MusikhausRuine
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 32): Die Ruine (pd18MusikhausRuine, S3) hat kein Schild mehr, nur zwei Schrauben; das Schild lehnt drinnen (port-delacroix-musikhaus.ink).
Über dem Eingang stecken nur noch zwei krumme Schrauben. Das Schild ist abgefallen; drinnen liegt es zwischen den Brettern. #sprecher:erzaehler
Das Musikhaus. Mein Vater hat die Orgel darin gestimmt. #sprecher:ambrose #stimmung:fern
Ich habe unter der Empore gesessen und gewartet, bis er fertig war. #sprecher:ambrose #stimmung:fern
* [Warten]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 33): Ambrose ist Geist neben dem Helden und kann nicht gehen; Kamera zurück zu ihm.
- Er steht ganz still und sieht hinüber. Lange. #sprecher:erzaehler #schwenk:held #geist:ambrose
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 34): das Zelt (pd6Zelt) steht vor der Turnhalle, nicht neben der Ruine.
Aus einem Zelt vor der Turnhalle kommt eine Trompete, erst langsam, dann plötzlich schnell, als könne sie sich nicht entscheiden. #sprecher:erzaehler #musik:karte #schwenk:pd6Zelt
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 30 und 35): Mama spricht im Bild und geht danach geführt zum Zelt (begleiterweg.ts).
Ich geh zum Notzelt, da brauchen sie Hände. Das Turnier ist in der Turnhalle. #sprecher:mutter #stimmung:ernst #schwenk:held
Wir sehen uns heute Abend. #sprecher:mutter #stimmung:ernst
// Seit 0.3.178 gehen Begleiter geführt (begleiterweg.ts): Mama geht sichtbar hinüber zum Zelt.
Sie geht los, hinüber zum Zelt. #sprecher:erzaehler #gehe:mutter>pd6Zelt #schwenk:pd6Zelt
-> END

=== deich ===
Zurück auf den Deichweg zur Fähre. #sprecher:erzaehler
-> END

=== wuestenzug ===
{(nadelPortDelacroix > 0 or clubkampfPortDelacroixGewertet) and not abschiedPortDelacroixGesehen: -> abschied_mama}
{nadelPortDelacroix > 0 or clubkampfPortDelacroixGewertet:
    Am Fahrplan: Wüstenzug nach Westen, Halt am Canyon. Der Zug wartet schon. Hinter den Bergen liegt Desert Springs. #sprecher:erzaehler
    // Dieselbe Strecke dauert beim Abschied von Mama einen Vormittag (Lektorat 24.12.2026).
    {tageszeit == "morgen":
        Er rattert stundenlang durch flaches, rotes Land, bis er mittags am Canyon hält. #sprecher:erzaehler #uhr:tag #szenenbild:zugWueste
    - else:
        Um diese Zeit fährt nur der Bummelzug. Er hält überall und braucht die ganze Nacht. #sprecher:erzaehler #uhr:nacht
        Dann rattert er durch flaches, rotes Land, bis er am Canyon hält. #sprecher:erzaehler #uhr:tag+1 #szenenbild:zugWueste
    }
- else:
    Am Fahrplan steht der Wüstenzug nach Westen, Halt am Canyon. Erst willst du hier noch etwas zu Ende bringen. #sprecher:erzaehler
}
-> END

// Ansehen am Fahrplan (Befund des Autors, 25.12.2026, IMG_3079): Nach dem Abschied fand man den Zug nicht
// wieder; wie auf den anderen Strecken fährt man vom Fahrplan aus. Fahrt wie im Übergang wuestenzug.
=== fahrplan_wueste ===
{nadelPortDelacroix == 0 and not clubkampfPortDelacroixGewertet:
    Am Fahrplan steht der Wüstenzug nach Westen, Halt am Canyon. Erst willst du hier noch etwas zu Ende bringen. #sprecher:erzaehler
    -> END
}
{not abschiedPortDelacroixGesehen: -> abschied_mama}
Am Fahrplan: Wüstenzug nach Westen, Halt am Canyon. Der Zug wartet schon. Hinter den Bergen liegt Desert Springs. #sprecher:erzaehler
+ [In den Wüstenzug steigen]
    Du steigst ein. #sprecher:erzaehler #fahrzeug:wuestenzugFahrt>abfahrt:held
    {tageszeit == "morgen":
        Er rattert stundenlang durch flaches, rotes Land, bis er mittags am Canyon hält. #sprecher:erzaehler #uhr:tag #szenenbild:zugWueste
    - else:
        Um diese Zeit fährt nur der Bummelzug. Er hält überall und braucht die ganze Nacht. #sprecher:erzaehler #uhr:nacht
        Dann rattert er durch flaches, rotes Land, bis er am Canyon hält. #sprecher:erzaehler #uhr:tag+1 #szenenbild:zugWueste
    }
    ~ reise("wegDelacroixDesert.canyonpfad", "zurueckDelacroix")
    -> END
+ [Noch bleiben]
    -> END

// Roman Kapitel 41, Anfang: Mama bleibt im Notzelt; der Held fährt allein mit dem Geigenkasten.
=== abschied_mama ===
~ abschiedPortDelacroixGesehen = true
// Spieltest Akt 3 (234, Bündel A und D): Abschied am Morgen, die Fahrt dauert bis Mittag, und
// der Zug fährt wirklich: am Ende reise() zum Canyonpfad, auch wenn man Mama am Bahnhof anspricht
// statt den Übergang zu nehmen (sonst blieb der Held nach dem Abschied in Port Delacroix).
Am Morgen rollt der Wüstenzug nach Westen in den Bahnhof ein. Mama bleibt hier; das Notzelt braucht sie noch ein paar Tage. #sprecher:erzaehler #gehe:mamaBahnhof>held #uhr:morgen #fahrzeug:wuestenzugFahrt>ankunft
Fahr, {held}. In sechs Monaten bist du weitergekommen als ich in fünfundzwanzig Jahren. #sprecher:mutter #stimmung:laechelt
Hinter dem Canyon liegt Desert Springs. Miss Odile sagt, da spielt ein Mädchen, das schneller opfert, als andere denken. #sprecher:mutter #stimmung:laechelt
Ich hole dich ein. #sprecher:mutter #stimmung:laechelt
* [Mama umarmen]
- Sie riecht nach Desinfektionsmittel und Meer. #sprecher:erzaehler
// Szenenbild (29.11.2026): Die Fahrt im Wüstenzug, bis der Übergang zum Canyonpfad wechselt.
// Lektorat 1.12.2026: Wer Célestes Partie (Ambrose spricht wieder) noch nicht hatte, fährt mit
// geschlossenem Deckel; sonst sprach Ambrose im Zug, bevor er bei Henri sein Schweigen bricht.
Du steigst ein. #sprecher:erzaehler #fahrzeug:wuestenzugFahrt>abfahrt:held
{celesteNachPartieGesehen:
    Im Zug liegt der Geigenkasten neben dir auf dem Sitz. Der Deckel ist offen. #sprecher:erzaehler #szenenbild:wuestenzug
    Ambrose und du redet wenig. Es ist das Schweigen von zwei, die sich gestritten haben und wieder anfangen wollen. #sprecher:erzaehler
- else:
    Der Zug fährt nach Westen. Drinnen liegt der Geigenkasten neben dir auf dem Sitz, der Deckel ist zu. #sprecher:erzaehler #szenenbild:zugWueste
    Aus dem Kasten kommt kein Laut. Draußen wird das Land flach und dann rot. #sprecher:erzaehler
}
Gegen Mittag hält der Zug an einem einsamen Bahnsteig am Canyon. Du steigst aus. #sprecher:erzaehler #uhr:tag
~ reise("wegDelacroixDesert.canyonpfad", "zurueckDelacroix")
-> END

// ---------------------------------------------------------------- Bretter sammeln (Besuch 1)

=== brett_haus1 ===
{
- not brettersammelnBegonnen: -> haus_ohne_auftrag
- brettHaus1Gesehen: -> haus_schon_besucht
}
~ brettHaus1Gesehen = true
// Befund 17 des Autors (10.12.2026): Der Mann war nicht zu sehen; er öffnet erst auf das Klopfen.
Du klopfst. Drinnen schlurfen Schritte, dann geht die Tür einen Spalt auf. #sprecher:erzaehler #klang:knarren
Ein alter Mann schaut heraus, nickt und reicht dir ein Brett durch den Spalt. Die eine Hälfte ist heller als die andere. #sprecher:erzaehler
„Die dunkle Seite stand im Wasser. Spielt sich noch.“ #sprecher:erzaehler
-> brett_gezaehlt

=== brett_haus2 ===
{
- not brettersammelnBegonnen: -> haus_ohne_auftrag
- brettHaus2Gesehen: -> haus_schon_besucht
}
~ brettHaus2Gesehen = true
Eine Frau mit einem Säugling auf dem Arm bringt Figuren in einem Marmeladenglas. Zwei Bauern fehlen. #sprecher:erzaehler
Sie hat Muscheln dazugelegt. #sprecher:erzaehler
-> brett_gezaehlt

=== brett_haus3 ===
{
- not brettersammelnBegonnen: -> haus_ohne_auftrag
- brettHaus3Gesehen: -> haus_schon_besucht
}
~ brettHaus3Gesehen = true
In der Rue des Facteurs hängt ein Brett an der Wand eines Wohnzimmers wie ein Bild. Ein Junge steigt auf einen Stuhl und hängt es ab. #sprecher:erzaehler
„Das hat mein Großvater geschnitzt. Nimm es.“ #sprecher:erzaehler
„An der Wand spielt keiner.“ #sprecher:erzaehler
-> brett_gezaehlt

=== brett_haus4 ===
{
- not brettersammelnBegonnen: -> haus_ohne_auftrag
- brettHaus4Gesehen: -> haus_schon_besucht
}
~ brettHaus4Gesehen = true
Im Fenster eines Hauses mit neuer Tür steht ein Marmorbrett. Die Besitzerin trägt es dir selbst hinaus. #sprecher:erzaehler
Aus einer Küche in der Nachbarschaft duftet es nach Teig mit Zucker. #sprecher:erzaehler
-> brett_gezaehlt

=== brett_gezaehlt ===
~ bretterGesammelt = bretterGesammelt + 1
{bretterGesammelt >= 4: -> bretter_vollstaendig}
{bretterGesammelt} von 4 Häusern. Aus jedem zweiten Haus kommt Hämmern. #sprecher:erzaehler
{bretterGesammelt == 1: -> brett_erstes}
-> END

// Gutachten L3.10: der Rahmen beim ersten Brett, gleich an welchem Haus.
=== brett_erstes ===
An fremde Türen klopfen, in einer Stadt, in der es {abschiedPortDelacroixGesehen:einmal|gestern} hieß, du schummelst. Niemand schlägt die Tür zu. #sprecher:erzaehler
{ambroseSprichtWieder:
    // Erst später im Spiel gesammelt (Prüfrunde 24.12.2026): Ambrose spricht längst wieder.
    {not abschiedGesehen: Sieh dir die Kanten an. An jedem hat jemand gelernt. #sprecher:ambrose #stimmung:laechelt}
    -> END
}
Es redet niemand neben dir. Es sagt niemand „Zug vierzehn“. #sprecher:erzaehler
Es ist still in deinem Kopf, zum ersten Mal seit dem Sommer. Es ist gut. #sprecher:erzaehler #pause
Und es ist, wie wenn ein Zahn fehlt. #sprecher:erzaehler
-> END

=== bretter_vollstaendig ===
// Anwesenheit (28.11.2026): Odile und Remy sind in der Turnhalle; das Ende spielt deshalb dort
// (Eingang der Turnhalle, bretter_turnhalle), nicht vor dem letzten Haus.
Vier Bretter auf dem Karren. Du schiebst ihn zur Turnhalle. #sprecher:erzaehler
~ reise("portDelacroix.turnhalle", "turnhalleAusgang")
-> END

=== bretter_nacht ===
Für heute ist es zu spät. {abschiedPortDelacroixGesehen:Miss Odile findet dir ein Bett für die Nacht.|Die Nacht schläfst du im Notzelt neben Mama.} #sprecher:erzaehler #licht:nacht #uhr:nacht
->->

=== bretter_turnhalle ===
~ bretterTurnhalleGesehen = true
// Das Bild zeigt die Halle bei Tag; abends und nachts zeigt die Kamera Miss Odile.
{tageszeit == "abend" or tageszeit == "nacht":
    In der Turnhalle sortiert Miss Odile, was du gebracht hast. Was nicht zusammenpasst, legt sie auch zusammen. #sprecher:erzaehler #musik:odile #schwenk:odile
- else:
    In der Turnhalle sortiert Miss Odile, was du gebracht hast. Was nicht zusammenpasst, legt sie auch zusammen. #sprecher:erzaehler #musik:odile #szenenbild:bretterTurnhalle
}
Sie singt dabei leise, etwas auf Französisch, das klingt, als wäre es sehr alt. #sprecher:erzaehler
Remy stimmt am anderen Ende seine Trompete. Er sieht auf den Karren. #sprecher:erzaehler #schwenk:remy
Dann sieht er weg. #sprecher:erzaehler
* {not abschiedPortDelacroixGesehen} [Zum Zelt gehen]
* {abschiedPortDelacroixGesehen} [Hinausgehen]
- Remy packt die Trompete ein. Lou und er gehen hinaus, zum Hafen. #sprecher:erzaehler #gehe:remy>turnhalleAusgang>nebenbei;lou>turnhalleAusgang>nebenbei #szenenbild:aus
// Stundenbrücke (Plan zeitbruecken_09-12.md a2, lang, 9.12.2026): Die Stunden vergehen als Bildfolge.
// Uhrfolge (10.12.2026): Beginnt die Stundenbrücke erst am Abend, vergeht zuerst die Nacht.
{tageszeit == "abend" or tageszeit == "nacht": -> bretter_nacht ->}
Am Kai probt Remy mit der Blaskapelle. Du hörst vom Poller aus zu. #sprecher:erzaehler #szenenbild:brueckeProbeKai #uhr:13
Später spielt Remy allein weiter, die Trompete gegen das Wasser. #sprecher:erzaehler #szenenbild:brueckeKaiAbend #uhr:17
{abschiedPortDelacroixGesehen:
    // Mama und das Feldbett im Notzelt gibt es nach der Abreise nicht mehr.
    Am Abend wird es ruhiger in der Turnhalle. Miss Odile zählt die Bretter noch einmal. Es sind vier mehr. #sprecher:erzaehler #schwenk:odile #uhr:abend #szenenbild:aus
    // Ort nach dem Zeitsprung (25.12.2026): Der Abend spielt in der Turnhalle, also bleibt {held} dort.
    -> END
}
Am Abend liegt an deinem Platz im Zelt eine Postkarte, von Juno nachgeschickt. Vorn eine Brücke im Regen. #sprecher:erzaehler #musik:riverton.postkarte #schwenk:held #uhr:abend #szenenbild:aus
„Maple Falls! Wir spielen jetzt unter der alten Steinbrücke.“ #sprecher:erzaehler
„Dach haben wir, Wände nicht. Tamsin sagt, das zählt als Pavillon.“ #sprecher:erzaehler
„Elf Kinder letzten Samstag. Der Stein liegt in der Mitte.“ #sprecher:erzaehler
„Bring den Springer mal vorbei, er fehlt uns. – S.“ #sprecher:erzaehler
Du liest sie dreimal. #sprecher:erzaehler
{ausgangPortDelacroixBatiste == "sieg": Dann baust du auf Junos Reisebrett die Stellung von Batiste auf und spielst sie allein durch, bis du verstehst, was du getan hast. #sprecher:erzaehler}
// Spieltest Akt 3 (231, Bündel D): „Zum Zelt gehen“ führt hinaus vor die Turnhalle.
~ reise("portDelacroix.aussen", "turnhalleTuer")
-> END

=== haus_ohne_auftrag ===
Ein Haus mit neu gestrichener Tür. Drinnen räumt jemand Kisten. #sprecher:erzaehler
-> END

=== haus_schon_besucht ===
// Spieltest Akt 3 (Bündel B): nachts winkt niemand mehr.
{tageszeit == "nacht":Hier warst du schon. Hinter den Fenstern ist es dunkel.|Hier warst du schon. Jemand winkt dir aus dem Fenster zu.} #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Mr. Batiste am Kai

=== batiste ===
{not amplatz: -> batiste_unterwegs}
{
- not batisteGetroffen: -> batiste_erstes_treffen
- ausgangPortDelacroixBatiste == "" or ausgangPortDelacroixBatiste == "abgebrochen": -> batiste_angebot
- ausgangPortDelacroixBatiste == "remis": -> batiste_nach_remis
- ausgangPortDelacroixBatiste == "niederlage": -> batiste_nach_niederlage
- else: -> batiste_nach_sieg
}

=== batiste_erstes_treffen ===
~ batisteGetroffen = true
Am Kai liegt ein Boot kieloben auf zwei Böcken. Ein Mann streicht Pech in die Fugen. #sprecher:erzaehler
Auf einem Eimer steht ein Brett. #sprecher:erzaehler
{tiefpunktGesehen:Du bist das Kind mit dem Rucksack.|Neu hier, mit Rucksack. Das sieht man.} #sprecher:batiste #stimmung:nachdenklich
* [„Ja.“]
- {tiefpunktGesehen: -> batiste_remy}
Wer weit gefahren ist, braucht eine Pause. Ich hab eine, gleich hier. #sprecher:batiste #stimmung:laechelt
-> batiste_setz_dich
=== batiste_remy ===
Hm. Remy ist ein guter Junge. #sprecher:batiste #stimmung:nachdenklich
Er hat im Sturm seine Trompete über den Kopf gehalten, vier Stunden lang. #sprecher:batiste #stimmung:nachdenklich
Wer so was gemacht hat, wird empfindlich, wenn einer mit Glas an der Jacke kommt. #sprecher:batiste #stimmung:nachdenklich
-> batiste_setz_dich
=== batiste_setz_dich ===
Setz dich. Ohne Uhr. #sprecher:batiste #stimmung:laechelt
Uhren sind was für Leute, die irgendwohin müssen. #sprecher:batiste #stimmung:laechelt
-> batiste_angebot

=== batiste_angebot ===
Eine Stellung, in der nichts hängt und alles davon abhängt, welchen Bauern man wohin stellt. Er redet beim Spielen, über das Wasser. #sprecher:erzaehler
+ [„Gut.“]
    ~ beginnePartie("portDelacroix.batiste")
    -> END
+ [„Nicht jetzt.“]
    Ich bin hier. Das Boot auch. #sprecher:batiste #stimmung:laechelt
    -> END

=== batiste_nach_sieg ===
{not batisteKarteGegeben:
    ~ batisteKarteGegeben = true
    {tiefpunktGesehen:Du gewinnst nicht schön. Aber allein.|Du gewinnst nicht schön. Aber du gewinnst.} #sprecher:erzaehler
    {tiefpunktGesehen:Na also. Jetzt hat es auch keiner gehört.|Na also. Ganz ohne Uhr.} #sprecher:batiste #stimmung:laechelt
    Mach ein Gesicht wie das Wasser. Dann weiß keiner, was darunter ist. #sprecher:batiste #stimmung:laechelt
    Auch du nicht, eine Weile. #sprecher:batiste #stimmung:laechelt
    // „Kühler Kopf“ hat schon Mr. Quinn geschenkt; Batiste gibt den Bauernkompass (Bauer um Bauer,
    // ohne Uhr; Dokument 11 schlug ihn für Port Delacroix vor).
    {hatKarteBauernkompass:
        Er schiebt dir eine Karte über das Brett, für einen zweiten Versuch. Den Kompass hast du schon, sieht er, und nickt. #sprecher:erzaehler
        ~ gibKarte("zweiteChance")
    - else:
        Er schiebt dir zwei Karten über das Brett. Eine für einen zweiten Versuch, eine mit einem Bauern und einer Kompassnadel. #sprecher:erzaehler
        Welchen Bauern man wohin stellt. Das ist das Ganze. #sprecher:batiste #stimmung:nachdenklich
        ~ gibKarte("zweiteChance")
        ~ gibKarte("bauernkompass")
    }
- else:
    Gut gespielt. Keine Worte, nur Züge. #sprecher:batiste #stimmung:laechelt
    So mag ich das. #sprecher:batiste #stimmung:laechelt
}
+ [„Noch eine Partie.“]
    ~ beginnePartie("portDelacroix.batiste")
    -> END
+ [„Danke, Mr. Batiste.“]
    -> END

=== batiste_nach_niederlage ===
Junge Leute reden. Das Wasser hört nicht zu. #sprecher:batiste #stimmung:laechelt
Noch einmal? #sprecher:batiste #stimmung:laechelt
+ [„Noch einmal.“]
    ~ beginnePartie("portDelacroix.batiste")
    -> END
+ [„Nicht jetzt.“]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in batiste_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== batiste_nach_remis ===
Gleich. Das Wasser steht still – noch einmal? #sprecher:batiste #stimmung:laechelt
+ [„Noch einmal.“]
    ~ beginnePartie("portDelacroix.batiste")
    -> END
+ [„Nicht jetzt.“]
    -> END

// ---------------------------------------------------------------- Mrs. Arceneaux am Gebäckstand

=== arceneaux ===
{not amplatz: -> arceneaux_unterwegs}
{arceneauxGetroffen:
    {~Beignets, frisch aus dem Fett! Für Helfer die Hälfte.|Remy ist mein Enkel. Er ist hitzig, aber ein guter Junge.|{musikhausOffen:Das Musikhaus ist wieder da. Zur Eröffnung hab ich die Kuchen bei mir selbst bestellt.|Das Musikhaus kommt wieder. Die Kuchen für die Eröffnung hab ich schon bei mir selbst bestellt.}} #sprecher:arceneaux #stimmung:laechelt
    -> arceneaux_laden
}
~ arceneauxGetroffen = true
Vor der Turnhalle steht ein Gebäckstand, Puderzucker überall. Eine alte Dame wischt sich die Hände an der Schürze ab. #sprecher:erzaehler
Arceneaux. Wer hilft, bekommt Gebäck. #sprecher:arceneaux #stimmung:lacht
Wer nicht hilft, bekommt auch Gebäck, aber mit schlechtem Gewissen. #sprecher:arceneaux #stimmung:lacht
Karten hab ich auch. Der Erlös geht ins Musikhaus. #sprecher:arceneaux #stimmung:laechelt
-> arceneaux_laden

=== arceneaux_laden ===
~ oeffneLaden("portDelacroix.gebaeckstand")
-> END

// Tagesablauf mit Leben (16.12.2026): Der Stand ist von 8 bis 19 Uhr besetzt (tagesablaeufe.json).
=== gebaeckstand ===
{stunde < 8 or stunde >= 19: -> gebaeckstand_zu}
-> arceneaux

// ---------------------------------------------------------------- Luftboot in den Bayou (Akt 4)

=== bayou ===
// Sperre S8 (13_Wegenetz): offen nach dem Musikhaus, im Winter nur mit Gummistiefeln; im Sommer
// (Akt 4, erkennbar an der Nadel von Summit City) ohne Stiefel. Der Übergang prüft bayouOffen.
~ bayouOffen = musikhausOffen and (hatGummistiefel or nadelSummitCity > 0)
{
- not musikhausOffen:
    Am Weg in den Bayou steckt ein Zettel an einem Baum: „Bayoufahrten und Nebelschach im Morgennebel, wenn das Musikhaus wieder offen ist.“ Darunter ein gemalter Propeller. #sprecher:erzaehler
- not bayouOffen:
    Der Marschpfad steht unter Wasser. Ohne Gummistiefel kommst du hier nicht weiter. #sprecher:erzaehler
- else:
    // Lektorat 1.12.2026: Im Sommer (Akt 4) geht es auch ohne Henriks Gummistiefel (Nebenquest Lockport).
    Der Marschpfad führt hinaus in den Bayou. Das Wasser gluckst um {hatGummistiefel:die Stiefel|die Schuhe}. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Ansehen (Runde 6)

=== bauzaun ===
{
- musikhausOffen:
    Der Bauzaun ist weg. Über der Tür hängt ein Schild wie drinnen, frisch gemalt, und die Tür steht offen. #sprecher:erzaehler #schwenk:44,35
- simultanGedankt and nadelDesertSprings > 0:
    // Befund des Autors (27.12.2026): Sobald der Saal fertig ist, steht auch außen das hergerichtete Haus ohne Bauzaun
    // (Fassung port-delacroix-aussen-musikhaus-neu.json); das Schild fehlt noch, bis der Held es aufhängt.
    Der Bauzaun ist weg. Das Dach ist neu gedeckt, die Fenster sind heil. Nur das Schild fehlt noch. #sprecher:erzaehler #schwenk:44,35
- angesehenBauzaun:
    {tageszeit == "nacht":Hinter dem Bauzaun ist es still. Morgen wird weitergehämmert.|Hinter dem Bauzaun hämmert jemand. Das Musikhaus wird wieder.} #sprecher:erzaehler
- else:
    ~ angesehenBauzaun = true
    Ein Bauzaun mit blauer Plane vor dem Musikhaus. Ein Schild: „Betreten verboten. Musik erlaubt.“ #sprecher:erzaehler
}
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt batiste zu manchen Stunden
// woanders hin (Bank am Rand der Turnhalle);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== batiste_unterwegs ===
{
- tageszeit == "morgen":
    Mr. Batiste steht am Steg und sieht aufs Wasser. An seinen Händen klebt noch Pech. #sprecher:erzaehler
    Erst das Wasser ansehen, dann das Boot. Das Wasser sagt dir, was das Boot braucht. #sprecher:batiste #stimmung:laechelt
- tageszeit == "tag":
    Mr. Batiste steht im Kaffeeladen und isst ein Sandwich im Stehen. #sprecher:erzaehler
    Mittag. Das Boot läuft mir nicht weg, es liegt kieloben. #sprecher:batiste #stimmung:laechelt
- tageszeit == "abend":
    Mr. Batiste sitzt auf der Bank am Rand der Turnhalle und sieht den Kindern zu, die um die Bretter rennen. An seinen Händen klebt noch Pech. #sprecher:erzaehler
    Das Boot muss über Nacht trocknen. So lange schaue ich zu. #sprecher:batiste #stimmung:laechelt
- else:
    Mr. Batiste sitzt auf der Bank am Rand der Turnhalle. Die Kinder schlafen schon, er spricht leise. #sprecher:erzaehler
    Zu Hause ist es mir zu still. Hier atmet wenigstens jemand. #sprecher:batiste #stimmung:laechelt
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== arceneaux_unterwegs ===
{
- tageszeit == "morgen":
    {arceneauxGetroffen:Mrs. Arceneaux|Eine alte Dame mit Mehl auf der Schürze} steht im Kaffeeladen, ein Blech Beignets in den Händen. #sprecher:erzaehler
    Um acht steht mein Stand vor der Turnhalle. Vorher backe ich für die anderen. #sprecher:arceneaux #stimmung:lacht
- else:
    {arceneauxGetroffen:Mrs. Arceneaux|Eine alte Dame mit Mehl auf der Schürze} steht in der Turnhalle und verteilt die letzten Beignets aus einer Papiertüte an die Kinder. #sprecher:erzaehler
    Der Stand ist zu für heute. Morgen um acht wieder, vor der Halle. #sprecher:arceneaux #stimmung:lacht
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== gebaeckstand_zu ===
{
- stunde < 8:
    Der Gebäckstand ist mit einem Tuch zugedeckt. Es riecht schon nach Fett und Puderzucker. #sprecher:erzaehler
- else:
    Der Gebäckstand ist mit einem Tuch zugedeckt. Es riecht noch nach Puderzucker. #sprecher:erzaehler
}
-> END
