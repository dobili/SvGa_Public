// Route 2 von Cedar Creek nach Riverton: Karten „Zedernwald“ und „Bahndamm“ (Akt 2, Szene 27 der
// Story-Bibel, Abschnitt 10.1).
//
// Stationen (W4): Wanderin Mrs. Fenwick mit einer Weisheit (Kapitel 1, Abschnitt 1.4),
// Rätseltafel am Wegweiser (Runde wegCedarRiverton.tafel, Quest wegCedarRiverton.tafelWegweiser),
// Zugschaffner Mr. Quinn als Straßengegner mit Uhr (Begegnung wegCedarRiverton.schaffner; Juno
// spielt zuerst und verliert; beim ersten Sieg die Karte kuehlerKopf), Funde Pfeilspitze, Springer aus Holz, Fahrkarte von 1958.
// Einstiege wie in orte.json: fenwick, schaffner, tafel, fund_pfeilspitze, fund_holzspringer,
// fund_fahrkarte. Den Aufbruch erzählt der Übergang am Steg (cedar-creek-aussen.zedernwald), die
// Ankunft der Übergang nach Riverton (riverton-aussen.ankunft_zu_fuss).
// Wegsperre S15 (32_Wegsperren.md): das Testteam von Perfect Move am Ostrand des Zedernwalds,
// Einstiege testteam_wald (drei Figuren) und testteam_wald_tor (Übergang weiterBahndamm).
//
// Runde 11 (13.11.2026): an den Roman angeglichen (roman/akt2_teil1.md, Kapitel 17): die Wanderin
// am Wegweiser („Bis er angreift“), der Güterzug und Ambroses „Elf Tage, und ich bin nicht
// angekommen“, Mr. Quinns Pause mit Uhr, die Herkunft der Karte „Kühler Kopf“ (ein alter Herr mit
// Thermoskanne) und der graue Himmel über Riverton. Am Bahndamm ist keine Musik (21_Klangplan.md, S28).
//
// Variablen: ausgangWegCedarRivertonSchaffner setzt die Hülle (regeln/dialogvariablen.ts),
// „abgebrochen“ zählt wie nicht gespielt (R35). Die Tafel fragt die Langform
// wegCedarRivertonTafelBestanden ab (eindeutig je Route). Funde merkt sich Ink selbst.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
EXTERNAL gibKarte(kennung)

VAR ankunftSummitGesehen = false
VAR highwayAufbruchGesehen = false
VAR junoHeimGesehen = false
VAR arenaGesehen = false
VAR buchseiten = 0
VAR finchFiguren = 0
VAR wegCedarRivertonTafelBestanden = false
VAR fenwickGetroffen = false
VAR quinnGetroffen = false
VAR quinnKarteGegeben = false
VAR ausgangWegCedarRivertonSchaffner = ""
VAR pfeilspitzeGefunden = false
VAR holzspringerGefunden = false
VAR fahrkarte1958Gefunden = false
VAR held = "Du"
VAR hatLaterne = false
VAR wegCedarRivertonZugpartieBestanden = false
VAR rosalindGetroffen = false
VAR zugpartieErledigt = false
VAR seite01Gefunden = false
VAR thermoskanneGefunden = false
VAR gueterzugGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Aus port-delacroix-turnhalle.ink und weg-delacroix-desert.ink: Im Tiefpunkt schweigt Ambrose. Nur gelesen.
VAR tiefpunktGesehen = false
VAR versoehnungGesehen = false
// Spruchkarten (Wunsch des Autors, 3.12.2026): Ambrose sagt bei der ersten Spruchkarte einmal, dass
// er damit nichts zu tun hat; gesetzt hier, in weg-cedar-riverton.ink, silicon-bay-aussen.ink,
// desert-springs-aussen.ink und summit-city-aussen.ink, wo die erste kommt.
VAR spruchkarteErklaert = false
// Wegsperre S15: endeAkt1Gesehen setzt cedar-creek-aussen.ink, ankunftRivertonGesehen
// riverton-aussen.ink, den Ausgang die Hülle (R42); die übrigen setzt diese Datei. testteamStand
// (1 bis 3, je Akt) lesen auch die Wege 5 und 9 und die Capital Arena.
VAR endeAkt1Gesehen = false
VAR ankunftRivertonGesehen = false
VAR ausgangWegCedarRivertonTestteam = ""
VAR testteamStand = 0
VAR testteamWaldGesehen = false
VAR testteamWaldDurch = false
VAR testteamWaldSpielt = false
VAR testteamWaldNiederlagen = 0
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegCedarRivertonTafelVersucht = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR hierKarte = ""
VAR ambroseSprichtWieder = false

// ---------------------------------------------------------------- Mrs. Fenwick

=== fenwick ===
{not amplatz: -> fenwick_unterwegs}
{fenwickGetroffen:
    {~Immer den Gleisen nach. Der Wald hat Zeit, du auch.|Zähl zuerst, wer verteidigt. Dann greif an.|Grüßt Riverton von mir. Und nehmt einen Schirm mit.} #sprecher:fenwick #stimmung:laechelt
    -> END
}
~ fenwickGetroffen = true
An einem Wegweiser steht eine Frau mit Rucksack und Stock und isst einen Apfel. #sprecher:erzaehler
Riverton? Immer den Gleisen nach. #sprecher:fenwick #stimmung:laechelt
Und merkt euch eins, wenn ihr dort spielen wollt. #sprecher:fenwick #stimmung:laechelt
Sie zeigt mit dem Apfel auf euch. #sprecher:erzaehler
Wer angreift, soll zuerst zählen, wer verteidigt. #sprecher:fenwick #stimmung:nachdenklich
{junoDabei():Das wissen wir. #sprecher:juno #stimmung:laechelt|Das weißt du längst. #sprecher:erzaehler}
Das weiß jeder. Bis er angreift. #sprecher:fenwick #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Rätseltafel

=== tafel ===
{wegCedarRivertonTafelBestanden:
    Auf der Holztafel steht in Kreide: „Gelöst! Gute Reise.“ #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegCedarRivertonTafelVersucht: Auf der Tafel stehen noch deine Striche vom letzten Versuch. Ganz gelöst ist sie nicht. #sprecher:erzaehler}
Kurz vor dem Wegweiser „Riverton, 3 Meilen“ steht eine Holztafel. In die Bretter sind drei Diagramme geritzt: „Ein Zug, zwei Angriffe. Findest du sie?“ #sprecher:erzaehler
{ambroseDa():
    Doppelangriffe. Ein Zug, zwei Ziele. #sprecher:ambrose #stimmung:nachdenklich
}
+ [Die Aufgaben lösen]
    ~ beginneAufgaben("wegCedarRiverton.tafel")
    -> END
+ [Weitergehen]
    -> END

// ---------------------------------------------------------------- Mr. Quinn, der Schaffner

=== schaffner ===
{not amplatz: -> schaffner_unterwegs}
{
- not quinnGetroffen: -> quinn_erstes_treffen
- ausgangWegCedarRivertonSchaffner == "" or ausgangWegCedarRivertonSchaffner == "abgebrochen": -> quinn_angebot
- ausgangWegCedarRivertonSchaffner == "remis": -> quinn_nach_remis
- ausgangWegCedarRivertonSchaffner == "niederlage": -> quinn_nach_niederlage
- else: -> quinn_nach_sieg
}

=== quinn_erstes_treffen ===
~ quinnGetroffen = true
{not gueterzugGesehen: -> gueterzug ->}
Neben den Gleisen steht ein Mann in Uniform. Vor ihm auf einer Kiste ein Brett und eine Uhr mit zwei Zifferblättern. #sprecher:erzaehler
Pause. Zwanzig Minuten, dann kommt der Elfuhrsieben – wer will? #sprecher:schaffner #stimmung:laechelt
{junoDabei():
    Ich! #sprecher:juno #stimmung:froh
    Juno spielt, als würde das Haus brennen. Sie verliert einen Läufer, einen Turm, und wirft vor Lachen den König selbst um. #sprecher:erzaehler
    Ich hab die Zeit gewonnen. Mein Läufer ist trotzdem beleidigt. #sprecher:juno #stimmung:froh
}
-> quinn_angebot

// Kapitel 17: Der Güterzug, lange bevor man ihn sieht; Ambroses erste Andeutung von 1866.
// Der Zug fährt wirklich (Befund des Autors, 23.12.2026), sein Geräusch gehört zur Route (vorbeifahrt.ts).
=== gueterzug ===
~ gueterzugGesehen = true
Erst singt die Schiene. Dann zittert der Boden. #sprecher:erzaehler #fahrzeug:gueterzug>vorbei
Dann rattert ein langer Güterzug vorbei. Du zählst die Wagen. #sprecher:erzaehler #fahrzeug:gueterzug>da
{not ambroseDa(): ->->}
So schnell. #sprecher:ambrose #stimmung:ueberrascht #pause:2
Er klingt nicht beeindruckt. Er klingt müde. #sprecher:erzaehler
Ich habe elf Tage gebraucht. Von New Orleans bis … nun. #sprecher:ambrose #stimmung:traurig
Elf Tage, und ich bin nicht angekommen. #sprecher:ambrose #stimmung:traurig
* [Warten, ob er weiterspricht]
* [„Wohin?“]
    Er antwortet nicht. Der letzte Wagen ist längst vorbei. #sprecher:erzaehler #fahrzeug:gueterzug>fort
- ->->

=== quinn_angebot ===
Jetzt du. Drei Minuten, und zwei Sekunden für jeden Zug dazu. #sprecher:schaffner #stimmung:laechelt
+ [„Abgemacht.“]
    {ambroseDa():
        Ruhig. Die Uhr ist auch eine Figur. #sprecher:ambrose #stimmung:nachdenklich
        Sie gehört zum Spiel. Aber sie ist nicht der König. #sprecher:ambrose #stimmung:nachdenklich
    }
    ~ beginnePartie("wegCedarRiverton.schaffner")
    -> END
+ [„Nicht jetzt.“]
    Dann nach dem Elfuhrsieben. Ich sitz hier jede Pause. #sprecher:schaffner #stimmung:laechelt
    -> END

=== quinn_nach_sieg ===
{not quinnKarteGegeben: -> quinn_karte}
Pünktlich gewonnen. Das sehe ich gern. #sprecher:schaffner #stimmung:laechelt
Noch eine, bevor die Pause um ist? #sprecher:schaffner #stimmung:laechelt
+ [„Noch eine.“]
    ~ beginnePartie("wegCedarRiverton.schaffner")
    -> END
+ [„Wir müssen weiter.“]
    Gute Fahrt nach Riverton. Zu Fuß ist auch eine Fahrt. #sprecher:schaffner #stimmung:laechelt
    -> END

// Kapitel 17: Die Karte hat eine Herkunft; danach der graue Himmel über den drei Brücken.
=== quinn_karte ===
~ quinnKarteGegeben = true
Er gibt dir die Hand. #sprecher:erzaehler
Quinn. Seit neunzehn Jahren auf der Strecke. #sprecher:schaffner #stimmung:laechelt
Aus der Brusttasche zieht er eine Karte: ein Kopf, über dem eine kleine Wolke hängt. #sprecher:erzaehler
~ gibKarte("kuehlerKopf")
Die hat mir mal einer dagelassen. Alter Herr mit einer Thermoskanne. #sprecher:schaffner #stimmung:nachdenklich
Ich hab nie verstanden, wofür sie gut ist. #sprecher:schaffner #stimmung:nachdenklich
* [Die Karte umdrehen]
    Die Schrift auf der Rückseite ist steil und altmodisch. #sprecher:erzaehler
* [Einstecken]
    Beim Einstecken siehst du die Rückseite: dieselbe steile, altmodische Schrift. #sprecher:erzaehler
-
// Spruchkarten (Wunsch des Autors, 3.12.2026): Sammelbilder derselben Serie, auf denen der Spruch
// steht; {held} sagt ihn selbst, Ambrose braucht es dafür nicht. Einmal je Spielstand (spruchkarteErklaert).
{not spruchkarteErklaert and ambroseDa():
    ~ spruchkarteErklaert = true
    Eine Spruchkarte aus derselben Serie wie dein Fingerzeig. Den Spruch sagst du selbst, das ist deine Sache, nicht meine. #sprecher:ambrose #stimmung:laechelt
}
In der Ferne stehen drei Brücken über einem breiten Fluss. Der Himmel darüber hängt grau und schwer. #sprecher:erzaehler #klang:donner_fern
Riverton. Nehmt einen Schirm. #sprecher:schaffner #stimmung:laechelt
Ihr habt keinen. #sprecher:erzaehler
-> END

=== quinn_nach_niederlage ===
Verspätung. Das passiert den Besten – noch einmal? #sprecher:schaffner #stimmung:laechelt
{ambroseDa():
    Lass dich nicht hetzen. #sprecher:ambrose #stimmung:nachdenklich
}
+ [„Revanche.“]
    ~ beginnePartie("wegCedarRiverton.schaffner")
    -> END
+ [„Nicht jetzt.“]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in quinn_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== quinn_nach_remis ===
Pünktlich, aber nicht vorn. Remis – noch einmal? #sprecher:schaffner #stimmung:laechelt
+ [„Revanche.“]
    ~ beginnePartie("wegCedarRiverton.schaffner")
    -> END
+ [„Nicht jetzt.“]
    -> END

// ---------------------------------------------------------------- Funde

=== fund_pfeilspitze ===
{pfeilspitzeGefunden:
    Unter dem Farn am Bach ist jetzt nur noch Erde. #sprecher:erzaehler
    -> END
}
~ pfeilspitzeGefunden = true
Unter einem Farn am Bach glänzt etwas: eine Pfeilspitze aus Stein, scharf wie am ersten Tag. #sprecher:erzaehler
~ gibFund("pfeilspitze")
{ambroseDa():
    Wer hier jagte, kannte den Wald besser als jede Karte. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

=== fund_holzspringer ===
{holzspringerGefunden:
    Der Spalt im Baumstumpf ist leer. Nur ein Käfer wohnt noch darin. #sprecher:erzaehler
    -> END
}
In einem Spalt im alten Baumstumpf liegt ein Springer aus hellem Holz, glatt gegriffen. #sprecher:erzaehler
~ gibFund("holzspringer")
Unter dem Fuß ist ein Feld eingebrannt, daneben ein winziger Fink. #sprecher:erzaehler
~ holzspringerGefunden = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchSpringerA")
{ambroseDa():
    Ein Springer, allein im Wald. Er hüpft wohl noch. #sprecher:ambrose #stimmung:lacht
}
-> END

=== fund_fahrkarte ===
{fahrkarte1958Gefunden:
    Im Schotter am Bahndamm liegen nur Steine. #sprecher:erzaehler
    -> END
}
~ fahrkarte1958Gefunden = true
Im Schotter steckt eine vergilbte Pappkarte: „Riverton, einfache Fahrt, 1958“. #sprecher:erzaehler
~ gibFund("fahrkarte1958")
{ambroseDa():
    Einfache Fahrt. Wer fuhr damals, und kam er an? #sprecher:ambrose #stimmung:nachdenklich
}
-> END

// ---------------------------------------------------------------- Runde 6: Zugpartie am Stellwerk (15, 2.2)

// Marian Shaw spielt seit 23 Jahren eine Partie mit Lokführer Clyde (bis Q27-3 Earl; nicht Walt,
// den gibt es am Kürbishof, und nicht der Fernfahrer Earl Dubois aus Akt 4), ein Zug pro
// Vorbeifahrt. Heute hat sie sich die Hand verstaucht. {held} findet, warum ihr erster Einfall
// eine Figur einstellt (Kapitel 1, was hängt?), und hängt einen besseren Zug ans Signal.
=== ereignis_zugpartie ===
// Gehdauer (gehdauer.py, 3.12.2026): Marian sitzt jenseits des Gleises vor dem Stellwerk, das Gleis
// sperrt. `#gehe:held>rosalind` führte 55 Felder außen herum (gut 15 s „Weiter“ gesperrt); der Held
// tritt auf dem Bahnsteig ihr gegenüber (38,9), man spricht über das Gleis.
{zugpartieErledigt: -> zugpartie_danach}
{wegCedarRivertonZugpartieBestanden: -> zugpartie_geloest}
{rosalindGetroffen: -> zugpartie_angebot}
~ rosalindGetroffen = true
Vor dem Stellwerk sitzt eine ältere Frau auf der Bank, die rechte Hand im Verband. #sprecher:erzaehler #gehe:held>38,9 #schwenk:38,7
Marian Shaw. Seit dreiundzwanzig Jahren spiele ich mit Clyde, dem Lokführer vom Güterzug. #sprecher:rosalind #stimmung:nachdenklich
Ein Zug pro Vorbeifahrt. #sprecher:rosalind #stimmung:nachdenklich
-> zugpartie_angebot

=== zugpartie_angebot ===
Er hält seinen Zug auf einer Tafel aus dem Fenster, ich hänge meine Antwort ans Signal. Heute krieg ich die Tafel nicht hoch, und der Zug kommt gleich. #sprecher:rosalind #stimmung:nachdenklich #gehe:held>38,9 #schwenk:38,7
Mein erster Einfall ist der Läufer nach vorn. Schaust du drauf, bevor wir ihn aufhängen? #sprecher:rosalind #stimmung:nachdenklich
+ [Die Stellung ansehen]
    ~ beginneAufgaben("wegCedarRiverton.zugpartie")
    -> END
+ [Gleich]
    Viel Zeit ist nicht. Hörst du die Schienen schon? #sprecher:rosalind #stimmung:nachdenklich
    -> END

=== zugpartie_geloest ===
~ zugpartieErledigt = true
Marian sieht auf das Brett. #sprecher:erzaehler #gehe:held>38,9 #schwenk:38,7
Der Läufer hätte gehangen. Und Clyde sieht so etwas sofort. #sprecher:rosalind #stimmung:nachdenklich
Du hängst den besseren Zug ans Signal. #sprecher:erzaehler #fahrzeug:gueterzug>vorbei
Der Güterzug rattert vorbei, aus dem Führerhaus winkt eine Hand mit einer Tafel. #sprecher:erzaehler #fahrzeug:gueterzug>da
Hier, die alte Signalkelle aus dem Stellwerk. Die brauch ich nicht mehr, seit es Strom gibt. #sprecher:rosalind #stimmung:nachdenklich
~ gibFund("signalkelle")
{ambroseDa():
    Sie warten aufeinander. Und es macht sie nicht unglücklich. #sprecher:ambrose #stimmung:laechelt
}
-> END

=== zugpartie_danach ===
Am Signal klemmt ein Zettel in Marians Schrift: „Clyde hat geantwortet. Er sagt, das war nicht mein Zug.“ #sprecher:erzaehler
Darunter, kleiner: „Er kennt mich zu gut.“ #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Runde 6: Buchseite und Durchlass S14

=== seite01 ===
{seite01Gefunden:
    Im Schotter neben dem Bahnsteig liegen nur Steine. #sprecher:erzaehler
    -> END
}
Zwischen den Schottersteinen neben dem Bahnsteig flattert ein Blatt Papier. #sprecher:erzaehler
// Kein Buchverweis (Entscheidung vom 10.11.2026): ein loses Blatt mit einer Stellung.
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Eine lose Seite mit einer gezeichneten Stellung. Darunter steht mit Bleistift: „Der schwarze König ist zu früh spazieren gegangen.“ #sprecher:erzaehler #brett:fund.seite01
~ seite01Gefunden = true
~ buchseiten = buchseiten + 1
~ gibFund("seite01")
-> END

// Durchlass unter dem Damm (13_Wegenetz.md, S14): stockdunkel, nur mit der Laterne aus Ironwood.
=== durchlass ===
{not hatLaterne:
    Ein gemauerter Durchlass unter dem Damm, dahinter stockdunkel. Es tropft. #sprecher:erzaehler
    Auf die Mauer hat jemand mit Kreide geschrieben: „Da wohnt was. G.“ Ohne Licht gehst du da nicht hinein. #sprecher:erzaehler
    -> END
}
{thermoskanneGefunden:
    Im Licht der Laterne glänzt nasses Mauerwerk. Sonst ist hier nichts mehr. #sprecher:erzaehler
    -> END
}
~ thermoskanneGefunden = true
Die Laterne leuchtet in den Durchlass. Eine Kröte hüpft davon, das war wohl das, was hier wohnt. #sprecher:erzaehler
Auf einem Mauervorsprung steht eine verbeulte Thermoskanne mit Namen: „G. Tolliver“. #sprecher:erzaehler
~ gibFund("thermoskanneGwen")
-> END

// ---------------------------------------------------------------- Wegsperre S15: das Testteam

// 32_Wegsperren.md: Zoe, Benji und Imani sammeln für Perfect Move „Datenpunkte“ und lassen {held}
// erst nach einer Stellung zum Bahndamm. Sieg oder Remis öffnet für immer, die dritte Niederlage
// auch (Notausgang). Eine Niederlage kostet nichts. Die App beginnt jeden Dialog als neue
// Geschichte: Niederlagen zählt deshalb eine Variable, kein Besuchszähler.
// Regel: Kapitel 7, Die zwölf Grundmotive (Bauerngabel, Abb. 7.3: die Startstellung).

// Übergang weiterBahndamm (orte.json, `wenn` mit derselben Bedingung): offen ohne Text, sonst das
// Gespräch mit der Truppe.
=== testteam_wald_tor ===
{testteamWaldDurch or ankunftRivertonGesehen or not endeAkt1Gesehen: -> END}
-> testteam_wald

=== testteam_wald ===
{testteamWaldDurch: -> testteam_wald_danach}
{testteamWaldSpielt:
    ~ testteamWaldSpielt = false
    {ausgangWegCedarRivertonTestteam == "niederlage":
        ~ testteamWaldNiederlagen = testteamWaldNiederlagen + 1
    }
}
{
- ausgangWegCedarRivertonTestteam == "sieg" or ausgangWegCedarRivertonTestteam == "remis": -> testteam_wald_durch
- ausgangWegCedarRivertonTestteam == "niederlage": -> testteam_wald_niederlage
}
{not testteamWaldGesehen:
    ~ testteamWaldGesehen = true
    Am Weg steht ein Klapptisch. Um ihn herum drei in weißen Westen, auf jeder ein kleines silbernes Logo. #sprecher:erzaehler
    Testteam Perfect Move. Wir sammeln Datenpunkte. #sprecher:zoe #stimmung:laechelt
    Wer vorbei will, spielt eine Stellung. #sprecher:zoe #stimmung:laechelt
    Das Tablet schaut nur zu. Ich spiele selber – meistens. #sprecher:benji #stimmung:lacht
}
Zehn Züge gegen Benji. Wer danach besser steht, hat gewonnen. #sprecher:zoe #stimmung:laechelt
+ [„Eine Stellung.“]
    -> testteam_wald_partie
+ [„Später.“]
    Der Wald läuft nicht weg. Wir auch nicht. #sprecher:zoe #stimmung:laechelt
    -> END

=== testteam_wald_partie ===
~ testteamWaldSpielt = true
~ beginnePartie("wegCedarRiverton.testteam")
-> END

=== testteam_wald_niederlage ===
Noch ein Datenpunkt. Danke. #sprecher:zoe #stimmung:laechelt
{testteamWaldNiederlagen >= 3: -> testteam_wald_genug}
{ambroseDa():
    Er schlägt, ohne zu schauen. Lass ihn schlagen, und schau du. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er hat geschlagen, ohne zu schauen. Du auch. #sprecher:erzaehler
}
{not wegCedarRivertonTafelBestanden:
    Vor dem Wegweiser steht eine Tafel mit drei Aufgaben. Danach siehst du so etwas schneller. #sprecher:erzaehler
}
+ [„Noch einmal.“]
    -> testteam_wald_partie
+ [„Nicht jetzt.“]
    -> END

// Notausgang: Niemand bleibt an der Hauptgeschichte hängen (13_Wegenetz.md, Grundsatz 1).
=== testteam_wald_genug ===
Imani klappt das Tablet zu. #sprecher:erzaehler #schwenk:testteamImani
Drei Datenpunkte von derselben Person. Mehr will das Programm nicht – geh durch. #sprecher:imani #stimmung:nachdenklich
-> testteam_wald_offen

=== testteam_wald_durch ===
Benji tritt zur Seite. #sprecher:erzaehler
Das war ich. Nicht das Tablet. #sprecher:benji #stimmung:lacht
Schreib das dazu, Zoe. #sprecher:benji #stimmung:lacht
-> testteam_wald_offen

=== testteam_wald_offen ===
~ testteamWaldDurch = true
{testteamStand < 1:
    ~ testteamStand = 1
}
Auf dem Tablet läuft ein Balken: „ZERO lernt. 4113 von 20000.“ #sprecher:erzaehler
-> END

=== testteam_wald_danach ===
{~Wir stehen hier noch bis Freitag. Dann schickt uns die App woandershin.|Zwanzigtausend Partien, dann gibt es den Gutschein.} #sprecher:zoe #stimmung:laechelt
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== zugpartie_rueckmeldung ===
{wegCedarRivertonZugpartieBestanden: -> ereignis_zugpartie}
Marian sieht auf das Brett und schüttelt langsam den Kopf. #sprecher:erzaehler
So hängen wir das lieber nicht auf. Clyde würde das sofort sehen. #sprecher:rosalind #stimmung:nachdenklich
Schau noch einmal drauf, der nächste Güterzug kommt bald. #sprecher:rosalind #stimmung:nachdenklich
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt fenwick zu manchen Stunden
// woanders hin (Baumstammbank im Zedernwald);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== fenwick_unterwegs ===
{hierKarte == "wegCedarRiverton.bahndamm":Mrs. Fenwick steht am Bahndamm, den Rucksack auf dem Rücken, und schält einen Apfel mit dem Taschenmesser.|Mrs. Fenwick sitzt auf einer Baumstammbank, den Rucksack neben sich, und schält einen Apfel mit dem Taschenmesser.} #sprecher:erzaehler
{hierKarte == "wegCedarRiverton.bahndamm":Mittags gehe ich bis zu den Gleisen und zurück. Einmal am Tag will man etwas fahren sehen.|Wer wandert, muss auch sitzen. Sonst kommt man nur an und sieht nichts.} #sprecher:fenwick #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt schaffner zu manchen Stunden
// woanders hin (Bank am Stellwerk);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== schaffner_unterwegs ===
{hierKarte == "wegCedarRiverton.zedernwald":Mr. Quinn sitzt auf der Baumstammbank am Gleis|Mr. Quinn sitzt auf der Bank am Stellwerk}, die Mütze neben sich, die Uhr mit den zwei Zifferblättern still auf dem Knie. #sprecher:erzaehler
{hierKarte == "wegCedarRiverton.zedernwald":Mittagspause.|Dienstschluss.} Die Züge fahren trotzdem, nur ohne meinen Segen. #sprecher:schaffner #stimmung:laechelt
-> END

// Juno geht hier mit (orte.json `begleiter`, wie junoDabei() in weg-maple-cedar.ink ohne den Anfang von Akt 1).
=== function junoDabei() ===
~ return not arenaGesehen and not abschiedGesehen and (not junoHeimGesehen or highwayAufbruchGesehen or ankunftSummitGesehen)

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
