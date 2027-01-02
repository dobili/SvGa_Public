// Ort: Desert Springs außen (Akt 3): Hauptstraße mit Motel, Diner, Tankstelle und altem Bahnhof
// (Story-Bibel 19.6).
//
// Szenen der Bibel (Abschnitt 20): Ankunft vom Canyon, 74 Buck an der Tankstelle (Begegnung
// desertSprings.buck, Blitz, Sprüche erlaubt, beim ersten Sieg die Karte Großes Maul), 79 Abend am
// Motel (Anruf von Juno, Nachricht von Victor), 80 Rückweg und Ausblick (Ende von Akt 3, Reise
// nach Port Delacroix oder Maple Falls).
// Einstiege wie in orte.json: ankunft_zu_fuss, buck, canyon, motel, bahnhof, highway (Akt 4:
// Aufbruch über Weg 7 nach Summit City, Szene 81 der Bibel).
//
// Variablen: ausgangDesertSpringsBuck und nadelDesertSprings setzt die Hülle (R42);
// versoehnungGesehen setzt weg-delacroix-desert.ink; die übrigen setzt diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL gibKarte(kennung)
EXTERNAL reise(karte, ausloeser)

// Nur gelesen: wer gerade mit {held} geht (orte.json `begleiter`).
VAR endeAkt1Gesehen = false
VAR junoHeimGesehen = false
VAR ankunftSummitGesehen = false
VAR arenaGesehen = false
// Nur beim ersten Mal erzählt, danach kommen oder bleiben sie ohne Zeile, die den Spieler anhält
// (Hauptchat, 22.12.2026).
VAR wuesteBleibenErzaehlt = false
VAR wuesteWiedersehenErzaehlt = false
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
VAR ankunftDesertSpringsGesehen = false
VAR versoehnungGesehen = false
VAR buckGetroffen = false
VAR buckKarteGegeben = false
VAR ausgangDesertSpringsBuck = ""
VAR siegeDesertSpringsBuck = 0
VAR partienDesertSpringsBuck = 0
// Spieltest Akt 3 (8.12.2026, Bündel I): Bucks Satz nach der Partie kam auch beim bloßen Ansprechen;
// das Ergebnis gilt nur gleich nach der Partie. Siege und Partien zählt die Hülle (dialogvariablen.ts).
VAR buckSpielt = false
VAR nadelDesertSprings = 0
VAR abendMotelGesehen = false
VAR endeAkt3Gesehen = false
VAR highwayAufbruchGesehen = false
VAR brueckeCanyonGesehen = false
VAR brueckeFruehlingGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Aus desert-springs-garage.ink, hier nur gelesen: Ohne die Partie von 1858 hat Ambrose nicht gelacht.
VAR erinnerung1858Besprochen = false
// Spruchkarten (Wunsch des Autors, 3.12.2026): Ambrose sagt bei der ersten Spruchkarte einmal, dass
// er damit nichts zu tun hat; gesetzt hier, in weg-cedar-riverton.ink, silicon-bay-aussen.ink,
// desert-springs-aussen.ink und summit-city-aussen.ink, wo die erste kommt.
VAR spruchkarteErklaert = false
VAR tageszeit = "tag"
VAR amplatz = true
VAR reisenZuDritt = false
// Mama ist mit nach Hause gefahren und kommt mit dem Fernbus nach (desert-springs-aussen.ankunft_zu_fuss).
VAR mamaHeimgefahren = false

// ---------------------------------------------------------------- Ankunft und Wege

=== ankunft_zu_fuss ===
{ankunftDesertSpringsGesehen:
    Der Pfad aus dem Canyon endet an der Hauptstraße von Desert Springs. #sprecher:erzaehler
    // Rückkehr nach der Heimfahrt (23.12.2026): Mama stand wieder hier, ohne dass jemand sagte, wie sie herkam.
    {
    - mamaHier() and not reisenZuDritt and mamaHeimgefahren:
        ~ mamaHeimgefahren = false
        ~ wuesteWiedersehenErzaehlt = true
        Mama ist schon da{junoHier(): und Juno auch}. „Der Fernbus war schneller als du.“ #sprecher:erzaehler
    - mamaHier() and not reisenZuDritt and not wuesteWiedersehenErzaehlt:
        ~ wuesteWiedersehenErzaehlt = true
        {junoHier():Juno und Mama kommen|Mama kommt} dir schon entgegen. #sprecher:erzaehler
    }
    -> END
}
// Kapitel 43 (Roman): Desert Springs ist eine Straße. Musik sparsam, Windspiel.
~ ankunftDesertSpringsGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 16): Der Schwenk zeigte nur die Tankstelle; das Diner (ohne fehlende Buchstaben) bekommt einen eigenen Schwenk.
Desert Springs ist eine Straße. Eine Tankstelle. #sprecher:erzaehler #musik:desertSprings #geraeusch:wueste #schwenk:ds6TankstelleGross
Ein Diner mit rot-weißer Markise, darüber in roten Buchstaben: DINER. #sprecher:erzaehler #schwenk:mf4Diner
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 15): Das Motel hat vier bunte Türen; das Becken liegt nicht im Ausschnitt der Motelzeile.
Ein Motel mit bunten Türen, jede in einer anderen Farbe. #sprecher:erzaehler #schwenk:wds6Motelzeile
Im Schwimmbecken ohne Wasser hat jemand Kakteen gepflanzt. #sprecher:erzaehler #schwenk:wdsPoolKakteen
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 14): Das Zwischenbild ortsschild_211_abend zeigt das beschriftete Schild im Abendlicht.
Am Ortseingang ein Schild: „Desert Springs. Einwohner: 211. Schachspieler: 211.“ #sprecher:erzaehler #bild:ortsschild_211_abend #schwenk:ds13Ortsschild
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 17): Ambrose war in der ganzen Ankunft nicht im Bild.
Ambrose schweigt. Das Schild sagt alles. #sprecher:erzaehler #schwenk:held #geist:ambrose
// Spieltest Akt 3 (280–293, Bündel A): Nach der Versöhnung am Felsbogen kommst du nachts an;
// Mira hat „morgen“ gesagt, also erst schlafen, dann ist der nächste Tag.
{versoehnungGesehen:
    Im Motel ist noch ein Zimmer frei. Du schläfst, bis die Sonne durch den Vorhang scheint. #sprecher:erzaehler #uhr:morgen #schwenk:motel #szenenbild:brueckeMotelMorgen
}
-> END

// Wer in Desert Springs mitgeht (orte.json `begleiter`), bleibt vor Canyon und Morgenzug hier und sagt es
// (Autor, 22.12.2026; vorher fehlten beide ohne ein Wort).
=== function mamaHier() ===
~ return endeAkt3Gesehen and not arenaGesehen and not abschiedGesehen

=== function junoHier() ===
~ return endeAkt1Gesehen and not arenaGesehen and not abschiedGesehen and (not junoHeimGesehen or highwayAufbruchGesehen or ankunftSummitGesehen)

=== canyon ===
Der Pfad führt zurück in den Canyon, zum Felsbogen. #sprecher:erzaehler
{mamaHier() and not reisenZuDritt and not wuesteBleibenErzaehlt:
    ~ wuesteBleibenErzaehlt = true
    {junoHier():Juno und Mama bleiben|Mama bleibt} in Desert Springs und {junoHier():winken|winkt} dir nach. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Buck an der Tankstelle

=== buck ===
{not amplatz: -> buck_unterwegs}
{
- not buckGetroffen: -> buck_erstes_treffen
- not buckSpielt or ausgangDesertSpringsBuck == "" or ausgangDesertSpringsBuck == "abgebrochen": -> buck_angebot
- ausgangDesertSpringsBuck == "remis": -> buck_nach_remis
- ausgangDesertSpringsBuck == "niederlage": -> buck_nach_niederlage
- else: -> buck_nach_sieg
}

=== buck_erstes_treffen ===
~ buckGetroffen = true
An der Tankstelle steht ein Brett auf der Motorhaube eines Pick-ups. Daneben lehnt ein Mann mit Zahnstocher. #sprecher:erzaehler #klang:zapfsaeule
Das Schild am Ortseingang? Stimmt nicht ganz, das mit den 211. Der Pfarrer weigert sich. #sprecher:buck #stimmung:lacht
Aber seine Frau spielt für zwei. #sprecher:buck #stimmung:lacht
Er spuckt den Zahnstocher aus. #sprecher:erzaehler
Buck. Hier draußen fährt keiner langsam. #sprecher:buck #stimmung:laechelt
Auch nicht am Brett. #sprecher:buck #stimmung:laechelt
-> buck_angebot

=== buck_angebot ===
Drei Minuten, zwei Sekunden je Zug. Eine Stellung, du hast Weiß. #sprecher:buck #stimmung:laechelt
Na, traust du dich? #sprecher:buck #stimmung:laechelt
+ [„Klar.“]
    {versoehnungGesehen and not abschiedGesehen:
        Er redet so schnell, wie er zieht. Ein Plappermaul hat selten Zeit zum Nachsehen. #sprecher:ambrose #stimmung:laechelt
    }
    ~ buckSpielt = true
    ~ beginnePartie("desertSprings.buck")
    -> END
+ [„Nicht jetzt.“]
    Die Tankstelle hat immer offen. Ich auch. #sprecher:buck #stimmung:lacht
    -> END

=== buck_nach_sieg ===
~ buckSpielt = false
{not buckKarteGegeben:
    ~ buckKarteGegeben = true
    // Auf den Sieg statt auf einen erfundenen Moment der Partie (Lektorat mittel-1, 19.11.2026).
    Buck starrt auf das Brett, dann haut er auf die Motorhaube, dass es scheppert. #sprecher:erzaehler
    Gewonnen! An meiner eigenen Zapfsäule! #sprecher:buck #stimmung:lacht
    Hier, die Karte hab ich mal einem Lkw-Fahrer abgewonnen. Sie heißt Großes Maul, und die hast du dir verdient. #sprecher:buck #stimmung:lacht
    {versoehnungGesehen and not abschiedGesehen: Das war beinahe fein. #sprecher:ambrose #stimmung:laechelt}
    ~ gibKarte("grossesMaul")
    // Spruchkarten (Wunsch des Autors, 3.12.2026): Sammelbilder derselben Serie, auf denen der Spruch
    // steht; {held} sagt ihn selbst, Ambrose braucht es dafür nicht. Einmal je Spielstand (spruchkarteErklaert).
    {not spruchkarteErklaert and versoehnungGesehen and not abschiedGesehen:
        ~ spruchkarteErklaert = true
        Eine Spruchkarte aus derselben Serie wie dein Fingerzeig. Den Spruch sagst du selbst, das ist deine Sache, nicht meine. #sprecher:ambrose #stimmung:laechelt
    }
}
{
- siegeDesertSpringsBuck >= 3:
    Du schon wieder. Ich mal das Schild um: Hier fährt einer schneller als Buck. Noch eine? #sprecher:buck #stimmung:lacht
- siegeDesertSpringsBuck == 2:
    Zweimal! Langsam wird's peinlich für die Tankstelle – noch eine Runde? #sprecher:buck #stimmung:lacht
- else:
    Schnell und gut. Das gibt's hier draußen selten – noch eine Runde? #sprecher:buck #stimmung:laechelt
}
+ [„Noch eine.“]
    ~ buckSpielt = true
    ~ beginnePartie("desertSprings.buck")
    -> END
+ [„Ich muss weiter.“]
    Gute Fahrt! Auch zu Fuß, hier draußen zählt alles als Fahrt. #sprecher:buck #stimmung:laechelt
    -> END

=== buck_nach_niederlage ===
~ buckSpielt = false
{
- partienDesertSpringsBuck >= siegeDesertSpringsBuck + 2:
    Wieder zu langsam! Aber du holst auf, ich hör's am Motor. Noch mal? #sprecher:buck #stimmung:lacht
- else:
    Zu langsam an der Zapfsäule! Noch mal? #sprecher:buck #stimmung:lacht
}
+ [„Revanche.“]
    ~ buckSpielt = true
    ~ beginnePartie("desertSprings.buck")
    -> END
+ [„Nicht jetzt.“]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in buck_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== buck_nach_remis ===
~ buckSpielt = false
Unentschieden! Volltanken reicht nicht, du musst auch losfahren – noch mal? #sprecher:buck #stimmung:laechelt
+ [„Revanche.“]
    ~ buckSpielt = true
    ~ beginnePartie("desertSprings.buck")
    -> END
+ [„Nicht jetzt.“]
    -> END

// ---------------------------------------------------------------- Abend am Motel

=== motel ===
{
- nadelDesertSprings > 0 and not abendMotelGesehen: -> abend_motel
- else:
    {~Am Motel „Zur Quelle“ summt die Leuchtschrift. Der gelbe Pfeil flackert.|Vor dem Motel steht ein Liegestuhl. Auf dem Tisch daneben ein Fernschachbrief mit Briefmarken aus aller Welt.} #sprecher:erzaehler
    -> END
}

=== abend_motel ===
// Kapitel 46 (Roman): Nacht am Beckenrand, Sternschnuppen (#teilchen), eigenes Stück motel.nacht;
// Victors Nachricht mit victor.maschine.
~ abendMotelGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 34): Der Held stand mitten im Becken und kann nicht sitzen; jetzt steht er am Rand.
In der Nacht sitzt du am Rand des Schwimmbeckens, unter dir die Kakteen. Die Sterne gehen bis auf den Boden hinunter. #sprecher:erzaehler #licht:nacht #teilchen:sternschnuppen #musik:motel.nacht #uhr:nacht #stelle:held>9,32 #szenenbild:motelPoolNacht
Das Telefon summt. Juno. #sprecher:erzaehler #klang:handy
Sieben! Ich hab's nachgezählt. #sprecher:juno #stimmung:froh
Blatt, Buch, Achteck, Zahnrad, Glas, Lyra, Kaktus. Der Kaktus kriegt Glitzer. #sprecher:juno #stimmung:froh
Wie geht es ihm? #sprecher:juno #stimmung:nachdenklich
Er steht am Beckenrand und sieht hinauf. #sprecher:erzaehler #geist:ambrose
* {erinnerung1858Besprochen} [„Er hat gelacht. Eine Viertelstunde lang.“]
    Worüber? #sprecher:juno #stimmung:ueberrascht
    ** [„Über sich.“]
* {not erinnerung1858Besprochen} [„Besser. Er streitet wieder mit mir.“]
- Oh. Oh, das ist gut. #sprecher:juno #stimmung:laechelt
Das schreib ich auf. #sprecher:juno #stimmung:laechelt
Als sie aufgelegt hat, ist da noch eine Nachricht. Ohne Gruß, von {rivale}. #sprecher:erzaehler
„Port Delacroix hat sich herumgesprochen. Wer schummelt, schleppt kein altes Brett mit.“ #sprecher:erzaehler
„Ich glaube dir. Wegen des Bretts.“ #sprecher:erzaehler
Eine Minute später: „Landesmeisterschaft im Sommer. Nova spielt auch.“ #sprecher:erzaehler
„Mein Vater hat mir einen Trainer besorgt. Er ist kein Mensch.“ #sprecher:erzaehler
Der letzte Satz gefällt dir nicht. #sprecher:erzaehler #pause
// Befund des Autors (11.12.2026): Danach war nicht klar, wohin es geht; Mamas Nachricht nennt den Bahnhof.
Die letzte Nachricht ist von Mama: „Ich komme mit dem Zug aus Port Delacroix. Hol mich am Bahnhof ab.“ #sprecher:erzaehler #schwenk:bahnhof
Die leuchtende Tafel von Theo, dem Jungen mit den Zahlen. Sie liegt in deinem Rucksack. #sprecher:ambrose #stimmung:nachdenklich #musik:motel.nacht #schwenk:held
Gib sie ihm zurück, wenn du ihn siehst. #sprecher:ambrose #stimmung:nachdenklich
Ich brauche sie nicht mehr. #sprecher:ambrose #stimmung:still
* [„Sicher?“]
- Nein. Aber ich hoffe es. #sprecher:ambrose #stimmung:lachtOhneSpott
Und ich habe es geprüft, so gut ich kann. #sprecher:ambrose #stimmung:lachtOhneSpott
-> END

// ---------------------------------------------------------------- Bahnhof und Ende von Akt 3

=== bahnhof ===
{
- abendMotelGesehen and not brueckeCanyonGesehen: -> canyon_tage
- abendMotelGesehen and not endeAkt3Gesehen: -> bahnhof_ende
- endeAkt3Gesehen: -> bahnhof_fahrten
- else:
    Am Fahrplan auf dem Bahnsteig steht ein einziger Zug am Tag: der Morgenzug nach Port Delacroix. In der Halle ist ein Antiquariat. #sprecher:erzaehler #schwenk:ds6BahnhofAlt
    -> END
}

// Zeitbrücke B5 (Plan zeitbruecken_09-12.md, 9.12.2026): Die zwei Tage bis zu Mamas Zug vergehen
// erzählt, mit Mira im Canyon. Danach freies Spiel; nach 60 s pfeift der Morgenzug (zeitbruecken.json,
// Mechanik S4), sonst führt der Bahnhof weiter zu bahnhof_ende.
=== canyon_tage ===
~ brueckeCanyonGesehen = true
Am Fahrplan hängt ein Zettel: Der Zug aus Port Delacroix kommt erst übermorgen. #sprecher:erzaehler #schwenk:bahnhof
Mira holt dich mit einem Seil über der Schulter ab. Am Felsbogen klettert sie vorn, du hinterher, und sie sagt dir jeden Griff an. #sprecher:erzaehler #szenenbild:brueckeCanyonKlettern #uhr:10+1
In der Nacht brennt unter dem Bogen ein kleines Feuer. Über euch die Milchstraße; Mira zählt Sternschnuppen, du zählst mit. #sprecher:erzaehler #szenenbild:brueckeCanyonSterne #uhr:nacht
Am zweiten Morgen stehst du wieder am Bahnhof. Bald kommt der Morgenzug. #sprecher:erzaehler #szenenbild:aus #uhr:morgen+1 #schwenk:bahnhof
-> END

=== bahnhof_ende ===
// Kapitel 46, Schluss: Mama holt {held} ab; Mamas Thema, Schluss auf dem Endspielmotiv.
// Spieltest Akt 3 (Bündel A): Mama kommt nach der Nacht am Becken mit dem Morgenzug.
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 35): Bild noch nachtdunkel, kein Zug am Bahnsteig.
// Befund Probelauf Akt 3 (23.12.2026): Das Ereignis beginnt, wo {held} gerade steht (Zeitbrücke); der Zug
// hielt außer Sicht, und Mama lief durch die Stadt. Jetzt steht {held} beim Einfahren am Bahnsteig.
Der Morgenzug pfeift. Du läufst zum Bahnsteig. #sprecher:erzaehler #musik:mama.schnee #uhr:morgen #licht:tag #szenenbild:zugWueste
Mama kommt aus Port Delacroix. Sonnenbrand auf der Nase, das blaue Heft unter dem Arm. #sprecher:erzaehler #szenenbild:aus #stelle:held>30,9 #fahrzeug:morgenzug>ankunft>aus:mamaZug
Es ist dicker geworden. #sprecher:erzaehler #gehe:mamaZug>held
Port Delacroix lässt grüßen. Am Musikhaus decken sie das Dach, und Miss Odile sagt, das Schild hängst du auf. #sprecher:mutter #stimmung:froh
Und danach: Summit City. Großmeisterin Ward. #sprecher:mutter #stimmung:laechelt
Ich hab schon Urlaub eingereicht. #sprecher:mutter #stimmung:laechelt
* [„Wer ist das?“]
- Die Beste im Staat. Sie hat mich mal in neunzehn Zügen geschlagen, als ich sechzehn war. #sprecher:mutter #stimmung:lacht
Sie spielt Endspiele, als hätte sie alle Zeit der Welt. Kalt wie ein Berg. #sprecher:mutter #stimmung:nachdenklich
// Befund des Autors (Spieltest 0.3.195, 11.12.2026): Nach dem Akt war nicht klar, wohin es geht.
Aber erst geht es nach Hause. Der Fernbus fährt am Ende der Hauptstraße, wo der Highway beginnt. #sprecher:mutter #stimmung:laechelt
Ich hab vom Zug aus im Motel angerufen, wegen eines Zimmers. Dot leiht uns im Sommer ihr Auto. #sprecher:mutter #stimmung:laechelt
Dann fahren wir den Highway hinauf nach Summit City. #sprecher:mutter #stimmung:laechelt
Auf halber Strecke sollen wir am Diner an der Wüstenstraße halten, wegen des Kirschkuchens. #sprecher:mutter #stimmung:laechelt
Ein Endspiel. Auf Junos Reisebrett steht eine Stellung, die seit Generationen auf einen einzigen Zug wartet. #sprecher:erzaehler #musik:endspiel
Schwarz am Zug. #sprecher:erzaehler #pause:3
// Erst am Ende (fruehabgang.py, 12.12.2026): Die Variable beendet das wenn einer wartenden Figur, die vorher hereinkommt.
~ endeAkt3Gesehen = true
-> END

=== bahnhof_fahrten ===
// Szenenbild (30.11.2026): der Zug aus dem Wüstenbahnhof, für beide Ziele; das Bild „wuestenzug“
// zeigt den Geigenkasten der Fahrt aus Port Delacroix und passt hier nicht.
// Spieltest Akt 3 (Bündel A und C): Fahrten dauern (Uhr), und Mama bleibt im Motel, solange ihr
// noch nicht auf dem Highway aufgebrochen seid (sie ist Begleiterin nur in der Wüste und danach).
Am Fahrplan: Zug nach Port Delacroix und Cedar Creek. Er fährt gleich. Wohin? #sprecher:erzaehler #fahrzeug:morgenzug>ankunft>abbrechbar
// Befund des Autors (11.12.2026): Der Bahnhof bot nur Zugfahrten, der Weg geht aber über den Highway.
{endeAkt3Gesehen and not highwayAufbruchGesehen:
    {brueckeFruehlingGesehen:Mama schüttelt lächelnd den Kopf. „Dot wartet am Ende der Hauptstraße. Zum Highway, nicht zum Zug.“|Mama schüttelt den Kopf. „Nach Hause nehmen wir den Fernbus, am Ende der Hauptstraße. Der Zug hier fährt nur nach Port Delacroix und Cedar Creek.“} #sprecher:erzaehler
}
+ [„Nach Port Delacroix.“]
    // Hauptchat 11.12.2026: Mama ist erst ab endeAkt3 in Desert Springs (Begleiterin hier, nicht in Port Delacroix
    // oder Maple Falls). Vor dem Frühling wartet sie auf den gemeinsamen Fernbus, danach mit Dot auf die Highwayfahrt.
    {endeAkt3Gesehen and not highwayAufbruchGesehen:
        {brueckeFruehlingGesehen:Mama bleibt bei Dot. „Grüß Miss Odile. Wir warten hier auf dich, dann geht es den Highway hinauf.“|Mama bleibt hier, das Zimmer ist bis zum Fernbus bezahlt. „Grüß Miss Odile von mir. Und komm zurück, wir fahren zusammen nach Hause.“} #sprecher:erzaehler
    }
    {highwayAufbruchGesehen and mamaHier():
        Juno und Mama bleiben hier. #sprecher:erzaehler
        Fahr ruhig. Wir warten hier auf dich. #sprecher:mutter #stimmung:laechelt
    }
    Du steigst ein. #sprecher:erzaehler #fahrzeug:morgenzug>abfahrt:held
    Der Zug rollt aus dem kleinen Bahnhof, hinaus in die Wüste. Die Tafelberge bleiben lange am Fenster. #sprecher:erzaehler #szenenbild:zugWueste
    // Lauf S4 nach dem Abspann (11.12.2026): Wer abends oder nachts abfährt, kommt nicht „am Abend“ an.
    {
    - tageszeit == "abend" or tageszeit == "nacht":
        Die Nacht über rattert der Zug durch die Wüste. Am Morgen fährt er in Port Delacroix ein. #sprecher:erzaehler #uhr:morgen
    - else:
        Am Abend fährt der Zug in Port Delacroix ein. #sprecher:erzaehler #uhr:abend
    }
    ~ reisenZuDritt = false
    ~ reise("portDelacroix.aussen", "wuestenzug")
    -> END
+ [„Nach Hause, nach Maple Falls.“]
    // Entscheidung des Autors (22.12.2026): Wer in Desert Springs mitgeht, fährt mit nach Hause und geht dort
    // an seinen Platz; vorher blieb Mama laut Text hier und stand bei der Ankunft im Wohnzimmer.
    {endeAkt3Gesehen and not highwayAufbruchGesehen:
        {brueckeFruehlingGesehen:Mama sieht noch einmal zum Highway hinüber. „Na gut. Erst nach Hause. Dot kann ein paar Tage warten.“|Mama überlegt kurz. „Na gut, dann eben der Zug. Das Zimmer sage ich ab.“} #sprecher:erzaehler
    }
    {
    - mamaHier() and junoHier():
        Ihr steigt ein. #sprecher:erzaehler #fahrzeug:morgenzug>abfahrt:held,mutter,juno
    - mamaHier():
        Ihr steigt ein. #sprecher:erzaehler #fahrzeug:morgenzug>abfahrt:held,mutter
    - else:
        Du steigst ein. #sprecher:erzaehler #fahrzeug:morgenzug>abfahrt:held
    }
    Der Zug rollt aus dem kleinen Bahnhof. Die Wüste wird hinter dir kleiner, bis wieder Wälder kommen. #sprecher:erzaehler #szenenbild:zugWueste
    Erst am nächsten Morgen hält er in Cedar Creek, am Ende der Strecke. #sprecher:erzaehler #uhr:morgen
    Von dort fährt der Bus nach Maple Falls. #sprecher:erzaehler #szenenbild:busfahrtZedern
    {mamaHier():
        ~ mamaHeimgefahren = true
        In Maple Falls geht Mama schon mal aufschließen.{highwayAufbruchGesehen: Juno rennt hinüber zum Haus mit dem roten Dach.} #sprecher:erzaehler
    }
    ~ reise("mapleFalls.park", "bushaltestelle")
    -> END
+ [„Noch nicht.“]
    -> END

// ---------------------------------------------------------------- Highway nach Summit City (Akt 4)

// Zeitbrücke B6 (Plan zeitbruecken_09-12.md, 9.12.2026): Der Frühling zu Hause als Bildfolge über drei
// Monate. Danach freies Spiel in Desert Springs; nach 60 s hupt Dots Auto (zeitbruecken.json, S4),
// sonst führt der Highway weiter zum Aufbruch.
=== fruehling ===
~ brueckeFruehlingGesehen = true
Erst geht es nach Hause. Mama muss in die Klinik, du in die Schule. Der Fernbus bringt euch nach Maple Falls. #sprecher:erzaehler #szenenbild:fernbusWinter
Im März malt ihr ein Brett aus Kreide auf den Parkweg, Lily und du. Die Laternen gehen an, und ihr malt Springer, bis sie im Dunkeln verschwinden. #sprecher:erzaehler #szenenbild:brueckeKreidenacht #uhr:abend+30
Zu Ostern versteckt Big Joe Eier in Oma Ruths Garten, eins in einem leeren Schachkasten. Oma Ruth lacht, bis sie sich setzen muss. #sprecher:erzaehler #szenenbild:brueckeOsternJoe #uhr:11+30
Am letzten Schultag hält Juno ihre Busfahrkarte hoch: Sommerferien, Desert Springs. Du hältst dein Zeugnis daneben. #sprecher:erzaehler #szenenbild:brueckeZeugnis #uhr:17+29
Im Juni bringt dich der Fernbus zurück nach Desert Springs. Mama ist schon da. #sprecher:erzaehler #szenenbild:aus #uhr:abend+1
Dot tankt noch das Auto voll und bringt es her. Sie hupt, wenn sie da ist. #sprecher:mutter #stimmung:laechelt
-> END

=== highway ===
{not endeAkt3Gesehen:
    Am Ende der Hauptstraße beginnt der Highway nach Norden. Zu Fuß ist die Wüste zu weit. #sprecher:erzaehler
    -> END
}
{highwayAufbruchGesehen:
    Der Highway führt nach Norden, durch die Wüste, Richtung Berge. #sprecher:erzaehler
    -> END
}
// Spieltest Akt 3 (Bündel A): Bis zum Sommer vergehen Monate; die Uhr springt mit.
{not brueckeFruehlingGesehen: -> fruehling}
-> highway_aufbruch ->
-> END

// Zeitbrücke B6, Ereignis (zeitbruecken.json fruehlingHupe, 11.12.2026): Nach dem Frühling hupt Dots
// Auto nach etwa einer Minute freiem Spiel, wo {held} gerade ist; danach geht die Fahrt los.
=== highway_hupe ===
{highwayAufbruchGesehen: -> END}
-> highway_aufbruch ->
~ reise("wegDesertSummit.diner", "zurueckDesert")
-> END

// Aufbruch im Sommer (über den Highway-Auslöser oder Dots Hupe): Quest versoehnung, Schritt 8.
=== highway_aufbruch ===
Vom Ende der Hauptstraße hupt es zweimal. Es ist Sommer, und du bist fünfzehn. #sprecher:erzaehler #uhr:9 #fahrzeug:highwayFahrt>ankunft
// Dots Auto (S3, 11.12.2026: dsDotsAuto, kleiner Wagen in verblichenem Türkis) wie im Bild beschrieben.
Dots Auto steht am Highway: ein kleiner türkisfarbener Wagen, die Farbe von der Wüstensonne ausgeblichen, die Stoßstange blank geputzt. #sprecher:erzaehler #schwenk:dsDotsAuto
// Entscheidung des Autors (8.12.2026): Mama und Juno fahren mit nach Summit City. Juno kommt in
// den Sommerferien mit dem Bus nach Desert Springs und folgt ab hier (orte.json `begleiter`:
// highwayAufbruchGesehen).
Juno ist am Morgen mit dem Bus aus Maple Falls gekommen. Sommerferien. Sie sitzt schon hinten in Dots Auto, das Tagebuch auf den Knien. #sprecher:erzaehler
Sie hat dir eine Seite darin geschenkt, leer, mit einem Rahmen aus Glitzer: Für das, was noch kommt. #sprecher:erzaehler
Am Ende der Hauptstraße beginnt der Highway. Mama klimpert mit dem Autoschlüssel. #sprecher:erzaehler
Dot hat uns ihr Auto gebracht und bleibt hier. Drei Wochen Urlaub, wir drei, und wir sehen mehr als vom Zug aus. #sprecher:mutter #stimmung:laechelt #schwenk:held
Eine Kutsche ohne Pferde. Zu meiner Zeit nahm man die Postkutsche, und die nahm einen nicht immer mit. #sprecher:ambrose #stimmung:lacht
Mama setzt sich ans Steuer, du neben sie. Juno rutscht hinten in die Mitte. #sprecher:erzaehler #fahrzeug:highwayFahrt>abfahrt:held,mutter,juno
* [Weiterfahren]
// Szenenbild (29.11.2026): die Fahrt auf dem Highway bis zum Diner; danach wechselt der Übergang die Karte.
- Ambrose ist leichter seit dem Canyon. Er lobt einen Bauern, der einfach ein Feld vorrückt. #sprecher:erzaehler #szenenbild:wuestenhighway
// Ereignisfolge (8.12.2026): erst unter dem Szenenbild, damit die Meisterschaftsfassung (Autos, Banner)
// und Juno nicht vor den Augen des Helden erscheinen.
~ highwayAufbruchGesehen = true
Hässlich. Und vollkommen richtig. #sprecher:ambrose #stimmung:lacht
Ich beginne, an hässlichen Zügen Gefallen zu finden. Sag es niemandem. #sprecher:ambrose #stimmung:lacht
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 37, 38): Das Szenenbild wuestenhighwayDiner zeigt den silbernen Diner am Highway (das Neonschild ist darauf nicht zu lesen).
Die Straße flimmert. Nach einer Stunde taucht ein Diner auf, ein silberner Wagen am Straßenrand. Dort gibt es Kirschkuchen, sagt Mama. #sprecher:erzaehler #uhr:10 #szenenbild:wuestenhighwayDiner
Dots Auto lassen wir hinter dem Diner stehen, da holt sie es wieder ab. Den Berg hinauf gehen wir zu Fuß. #sprecher:mutter #stimmung:laechelt
->->

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== buck_unterwegs ===
{
- tageszeit == "morgen":
    {buckGetroffen:Buck|Ein Mann mit Zahnstocher} steht an der Tankstelle bei den Zapfsäulen und sieht den Zahlen zu. #sprecher:erzaehler
    Erst Sprit, dann Schach. Ab neun spiele ich. #sprecher:buck #stimmung:laechelt
- tageszeit == "tag":
    {buckGetroffen:Buck|Ein Mann mit Zahnstocher} steht im Laden der Tankstelle vor dem Kühlschrank und hält sich eine kalte Flasche in den Nacken. #sprecher:erzaehler
    Mittagshitze. Um eins spiele ich wieder draußen. #sprecher:buck #stimmung:lacht
- else:
    {buckGetroffen:Buck|Ein Mann mit Zahnstocher} steht vor dem Diner und kaut auf seinem Zahnstocher. #sprecher:erzaehler
    Feierabend. Das Brett bleibt auf der Haube, hier klaut keiner. Morgen um neun wieder. #sprecher:buck #stimmung:laechelt
}
-> END
