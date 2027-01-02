// Route 1 von Maple Falls nach Cedar Creek: Karten „Landstraße“ und „Flussweg“ (Akt 1, W5 in
// docs/spiel/08_Wege_und_Entdeckungen.md).
//
// Stationen (W4): Rätseltafel am Ortsausgang (drei Mattaufgaben), Wanderer mit einer Weisheit aus
// Kapitel 1 bis 3, Straßengegnerin Nia (Jos Freundin, Blitz 3 + 2, Stellungsduell aus
// Abbildung 3.77), Fund „altes Partieformular“ (E4, wird später im Archiv von Cedar Creek
// entschlüsselt), Rastbank am Fluss, Ortsschild von Cedar Creek.
// Einstiege: „tafel“, „wanderer“, „gegnerin“, „fund_formular“, „fund_muenzen“, „rast“,
// „schild_cedar“.
//
// Runde 11 (13.11.2026): Teil B2 der Dialogprüfung (docs/spiel/22_Dialogpruefung.md, VC1 bis
// VC25) und der Roman zu Akt 1 (roman/akt1_teil3.md, Kapitel 10) eingearbeitet. Maßstab ist der
// Roman: Auf der Landstraße schweigt Ambrose; sein erster Satz fällt am Stein der Fährstelle
// (Knoten und Auslöser „faehrstein“; die Rastbank „rast“ zeigt nur hinüber). „Später“ fällt in
// Akt 1 nur dreimal (erster Tag, Archiv, Steg); hier heißen die Wahlen „Nicht jetzt.“.
//
// Kennungen (zweiteilig, wie die Schemas verlangen): Begegnung „wegMapleCedar.nia“ (Variable
// ausgangWegMapleCedarNia, R42), Runde „wegMapleCedar.tafel“ (runden.json, Variable in der
// Langform wegMapleCedarTafelBestanden, damit sie nicht mit anderen Tafeln kollidiert). Beide setzt die Hülle (regeln/dialogvariablen.ts); „abgebrochen“ zählt wie
// nicht gespielt (R35). gibFund kommt mit Schritt 11. Auslöser wie in orte.json: tafel,
// fundFormular, rast, fundMuenzen, schildCedar; Figuren wanderer und gegnerin.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreDracheOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
// Nur gelesen: wer gerade mit {held} geht (orte.json `begleiter`).
VAR stunde = 12
VAR begleiter = ""
VAR endeAkt1Gesehen = false
VAR ankunftRivertonGesehen = false
VAR junoHeimGesehen = false
VAR highwayAufbruchGesehen = false
VAR ankunftSummitGesehen = false
VAR arenaGesehen = false
// Nur beim ersten Mal erzählt, danach kommt oder geht sie ohne Zeile, die den Spieler anhält
// (Hauptchat, 22.12.2026).
VAR junoHeimgehenErzaehlt = false
VAR ambroseNenntNamen = false
VAR buchseiten = 0
VAR finchFiguren = 0
VAR held = "Du"
VAR wegMapleCedarTafelBestanden = false
VAR wandererBesuche = 0
VAR niaGetroffen = false
VAR niaAmRand = false
VAR ausgangWegMapleCedarNia = ""
// Ausgang des Duells mit Jo im Park (setzt die Hülle): Nia spricht nur dann von Jo, wenn {held}
// wirklich gegen sie gespielt hat (Dialogprüfung, 17.11.2026).
VAR ausgangMapleFallsSkaterJo = ""
VAR formularGefunden = false
VAR muenzenGefunden = false
VAR nadelMapleFalls = 0
VAR nadelCedarCreek = 0
VAR wegMapleCedarFinchFallenBestanden = false
VAR odetteGetroffen = false
VAR endeAkt3Gesehen = false
VAR odetteAmSee = false
// Der Drache vom Flohmarkt (Wunsch des Autors, 27.12.2026: Varianten schon in Akt 1). dracheVonOdette
// lesen Summit City und Crossroads: Dort kennt {held} die Regel dann schon.
VAR varianteDracheGelernt = false
VAR dracheVonOdette = false
VAR ausgangWegMapleCedarDrache = ""
VAR endeWegMapleCedarDrache = ""
VAR partienWegMapleCedarDrache = 0
VAR flohmarktKarteErhalten = false
VAR seite00Gefunden = false
VAR finchBauerAGefunden = false
VAR gatterOffenGesehen = false
VAR nadelRiverton = 0
VAR nadelIronwood = 0
VAR adaGetroffen = false
VAR faehrsteinGesehen = false
VAR tafelGesehen = false
VAR junoWegErzaehlt = false
VAR schildCedarGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
VAR hierKarte = ""
VAR reisenZuDritt = false
// Mama ist mit nach Hause gefahren und kommt mit dem Fernbus nach (desert-springs-aussen.ankunft_zu_fuss).
VAR mamaHeimgefahren = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Rätseltafel

=== tafel ===
{not amplatz: -> tafel_unterwegs}
{wegMapleCedarTafelBestanden:
    Die Magnetfiguren auf der Tafel stehen noch so, wie du sie gelöst hast. Niemand hat sie verschoben. #sprecher:erzaehler
    {junoErzaehltNoch(): -> juno_weg}
    -> END
}
// Erster Blick: aus der VAR, nicht aus dem Besuchszähler; die App beginnt jeden Dialog als neue
// Geschichte, „tafel == 1“ galt deshalb immer (python -m pipeline.abenteuer.inkbesuche, 17.11.2026).
{not tafelGesehen: Hinter dem Park hört die Stadt einfach auf. Ein Schild: „Maple Falls, 2 140 Einwohner.“ #sprecher:erzaehler}
Unter dem Ortsschild steht eine Blechtafel mit Magnetfiguren: „Rätsel am Ortsausgang. Wer es löst, darf gehen. Wer nicht, auch.“ #sprecher:erzaehler
{not tafelGesehen and junoDabei():
    Das macht Mr. Pratt. Jeden Monat ein neues – niemand weiß, warum. #sprecher:juno #stimmung:froh
}
~ tafelGesehen = true
* [Die Aufgaben lösen]
    ~ beginneAufgaben("wegMapleCedar.tafel")
    -> END
* [Weitergehen]
    {junoErzaehltNoch(): -> juno_weg}
    -> END

// Nach der Runde an der Tafel (runden.json, „danach“; startet, sobald die Ergebniskarte zu ist):
// Wer die Aufgaben löst, hört Junos Erzählung hier statt nach „Weitergehen“ (Lektorat Akt 1,
// 17.11.2026). Eine abgebrochene Runde hat keine Ergebniskarte; dann erzählt Juno beim nächsten
// Blick auf die Tafel.
=== tafel_danach ===
{wegMapleCedarTafelBestanden:
    Die letzte Magnetfigur klackt aufs Blech. Das Rätsel ist gelöst. #sprecher:erzaehler
- else:
    Die Magnetfiguren rutschen zurück an ihren Platz. Das Rätsel wartet. #sprecher:erzaehler
}
{junoErzaehltNoch(): -> juno_weg}
-> END

// Junos Erzählung steht noch aus: genau einmal, und nur auf dem ersten Weg nach Cedar Creek
// (danach stimmt „noch niemand hat gewonnen“ nicht mehr, und Juno geht nicht mehr mit).
=== function junoErzaehltNoch() ===
~ return not junoWegErzaehlt and nadelCedarCreek == 0

// Runde 11 (Dialogprüfung B2, „Fehlt im Spiel“; Roman Kapitel 10): Juno erzählt auf der
// Landstraße. Läuft genau einmal, beim ersten Verlassen der Tafel, gleich auf welchem Weg
// (Weitergehen, nach der Runde oder beim Blick auf die gelöste Tafel); merkt es in junoWegErzaehlt.
=== juno_weg ===
~ junoWegErzaehlt = true
Die Landstraße läuft in Kurven zwischen den Feldern und dem Fluss. Der Himmel ist sehr groß. #sprecher:erzaehler
Meine Schwester Carla war drei Jahre im Team. Dann kam das Auto. #sprecher:juno #stimmung:nachdenklich
Jetzt tut sie, als hätte es sie nie interessiert. #sprecher:juno #stimmung:nachdenklich
Gegen Mrs. Okafor hat noch niemand aus Maple Falls gewonnen. #sprecher:juno #stimmung:nachdenklich
* [„Niemand?“]
    Der Coach einmal. Vor drei Jahren. #sprecher:juno #stimmung:froh
    Sie redet heute noch davon. #sprecher:juno #stimmung:froh
* [Zum Himmel sehen]
    Du siehst immer wieder hinauf. In der Stadt hattest du nie so viel Himmel. #sprecher:erzaehler
- -> END

// ---------------------------------------------------------------- Wanderer

=== wanderer ===
~ wandererBesuche = wandererBesuche + 1
{
- wandererBesuche == 1: -> wanderer_erstes
- wandererBesuche == 2: -> wanderer_zweites
- else: -> wanderer_drittes
}

=== wanderer_erstes ===
Ein Mann mit Rucksack und Wanderstock steht am Wegrand und stützt sich auf den Stock. Aus der Tasche schaut ein Taschenschach. #sprecher:erzaehler
Nach Cedar Creek? Zwei Stunden. #sprecher:wanderer #stimmung:laechelt
Ich spiele unterwegs eine Partie im Kopf. #sprecher:wanderer #stimmung:laechelt
Bei der Brücke bin ich meistens matt. #sprecher:wanderer #stimmung:lacht
-> END

=== wanderer_zweites ===
Wieder unterwegs? #sprecher:wanderer #stimmung:laechelt
Heute hab ich am Gatter einen Bauern geschlagen. Am Fluss hat es mir leidgetan. #sprecher:wanderer #stimmung:nachdenklich
-> END

=== wanderer_drittes ===
{~Der Weg ist das halbe Spiel. Die andere Hälfte ist das Brett.|Ich gehe weiter. Viel Glück in Cedar Creek!} #sprecher:wanderer #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Nia

=== gegnerin ===
{not amplatz: -> gegnerin_unterwegs}
{
- not niaGetroffen: -> nia_erstes_treffen
- ausgangWegMapleCedarNia == "" or ausgangWegMapleCedarNia == "abgebrochen": -> nia_angebot
- ausgangWegMapleCedarNia == "remis": -> nia_nach_remis
- ausgangWegMapleCedarNia == "niederlage": -> nia_nach_niederlage
- else: -> nia_nach_sieg
}

=== nia_erstes_treffen ===
~ niaGetroffen = true
Ein Mädchen mit Skateboard unter dem Arm versperrt halb den Weg. Auf dem Board klebt ein Schachbrett. #sprecher:erzaehler
{ausgangMapleFallsSkaterJo == "" or ausgangMapleFallsSkaterJo == "abgebrochen":
    Aus deinem Rucksack guckt ein Brett. Dann spielst du. #sprecher:nia #stimmung:laechelt
    Ich bin Nia. Sonst spiele ich im Park von Maple Falls, mit Jo. #sprecher:nia #stimmung:laechelt
- else:
    Du bist das Kind, das Jo im Park geschlagen hat? Oder das sie geschlagen hat? #sprecher:nia #stimmung:laechelt
    Egal. Ich bin Nia. #sprecher:nia #stimmung:laechelt
}
-> nia_angebot

=== nia_angebot ===
Blitz. Drei Minuten. #sprecher:nia #stimmung:laechelt
Du kriegst Weiß und die bessere Stellung, ich bin nett. #sprecher:nia #stimmung:laechelt
Zehn Züge. Hältst du deinen Vorteil, darfst du vorbei. #sprecher:nia #stimmung:neutral
Sonst trägst du mein Board bis Cedar Creek. #sprecher:nia #stimmung:lacht
* [„Abgemacht.“]
    -> nia_duell
* [„Nicht jetzt.“]
    Ich bin schnell. Du nicht, bis gleich. #sprecher:nia #stimmung:laechelt
    -> nia_an_den_rand ->
    -> END

=== nia_duell ===
// Ambrose schweigt auf dem ersten Weg bis zum Fluss (Roman, Kapitel 10).
{faehrsteinGesehen and ambroseDa(): Sie hat die Figuren aufgestellt, bevor ich „Guten Tag“ sagen konnte. #sprecher:ambrose #stimmung:ueberrascht}
~ beginnePartie("wegMapleCedar.nia")
Nias Figuren stehen auf ihrem Board, so schnell, dass du kaum hinsiehst. #sprecher:erzaehler
-> END

=== nia_nach_sieg ===
Okay, okay. Du bist schneller, als du aussiehst – noch mal? #sprecher:nia #stimmung:ueberrascht
{faehrsteinGesehen and ambroseDa(): Schnell war sie. Du warst da. #sprecher:ambrose #stimmung:laechelt}
+ [„Noch eine.“]
    -> nia_duell
+ [„Ich muss weiter.“]
    Sag Jo, ich hab extra langsam gespielt. Stimmt nicht, aber sag es ihr. #sprecher:nia #stimmung:lacht
    -> nia_an_den_rand ->
    -> END

=== nia_nach_niederlage ===
Board tragen! War nur Spaß – noch eine Runde? #sprecher:nia #stimmung:lacht
{faehrsteinGesehen and ambroseDa(): Drei Minuten. So lange brauchte ein Gentleman, um den Hut abzulegen. #sprecher:ambrose #stimmung:laechelt}
+ [„Revanche.“]
    -> nia_duell
+ [„Nicht jetzt.“]
    -> nia_an_den_rand ->
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in nia_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== nia_nach_remis ===
Unentschieden! Keiner trägt das Board – noch eine Runde? #sprecher:nia #stimmung:laechelt
+ [„Revanche.“]
    -> nia_duell
+ [„Nicht jetzt.“]
    -> nia_an_den_rand ->
    -> END

// Figuren vom Fahrweg (Ergänzung des Autors, 21.12.2026): Nia versperrt laut Geschichte halb die
// Landstraße, die Autos warten vor ihr. Nach dem Gespräch rollt sie sichtbar an den Straßenrand; ab
// dann hält ihr Tagesablauf sie dort (tagesablaeufe.json fest_auf „nicht niaAmRand“ zu ihrer Zeit auf der Straße, 7 bis 18 Uhr; Rand 84,14).
=== nia_an_den_rand ===
{niaAmRand: ->->}
Nia stößt sich ab und rollt mit dem Board an den Straßenrand. #sprecher:erzaehler #gehe:gegnerin>84,14
Sonst halte ich hier noch alle Autos auf. #sprecher:nia #stimmung:lacht
~ niaAmRand = true
->->

// ---------------------------------------------------------------- Fund

=== fund_formular ===
{formularGefunden:
    Hier im Gras lag das alte Formular. Jetzt ist hier nur noch Gras. #sprecher:erzaehler
    -> END
}
~ formularGefunden = true
Im Gras unter einem Busch steckt ein vergilbtes Blatt in einer Blechdose. #sprecher:erzaehler
Ein Partieformular, eng beschrieben, die Tinte verblasst. #sprecher:erzaehler
// Anfang für „Eine alte Handschrift“ (2.1.2027): Bisher führte nichts vom Fund zu Mr. Boateng.
Lesen kannst du die alte Schrift nicht. Vielleicht kennt sich in Cedar Creek jemand damit aus. #sprecher:erzaehler
~ gibFund("formular1857")
// Gutachten K1.11: Vor dem Fluss schweigt Ambrose (Roman Kapitel 10); die Handschrift erkennt er
// erst beim Entziffern im Waschsalon.
{faehrsteinGesehen and ambroseDa():
    Heb es gut auf, {ambroseNenntNamen:{held}|Kind}. #sprecher:ambrose #stimmung:traurig
- else:
    Im Rucksack bleibt es still. #sprecher:erzaehler #pause:2
}
-> END

=== fund_muenzen ===
{muenzenGefunden:
    Die alte Kiste unter dem Baum ist leer. #sprecher:erzaehler
    -> END
}
~ muenzenGefunden = true
Unter dem großen Baum steht eine kleine Holzkiste. Darin klimpern Münzen. #sprecher:erzaehler
~ gibFund("muenzenFlussweg")
// Dialogprüfung, 17.11.2026: Die Kiste liegt vor der Fährstelle; bis dorthin schweigt Ambrose.
{faehrsteinGesehen and ambroseDa(): Münzen unter einem Baum. Jemand hat sich hier etwas gewünscht und es sich anders überlegt. #sprecher:ambrose #stimmung:nachdenklich|Im Rucksack bleibt es still. #sprecher:erzaehler #pause:2}
-> END

// ---------------------------------------------------------------- Rast und Schild

=== rast ===
// Rastbank am Flussweg (Auslöser „rast“, 86,13). Die Fährstelle mit Stein und Silas liegt dreißig
// Felder weiter westlich und hat ihren eigenen Auslöser „faehrstein“ (Knoten faehrstein); bis zum
// 28.11.2026 spielte auch die Bank den Fährstein-Dialog, Silas stand dabei weit außer Sicht
// (Sichtprüfung). Die Bank zeigt nur noch hinüber.
{faehrsteinGesehen:
    Eine Bank am Weg, mit Blick auf den Fluss. Weiter westlich sieht man den Steg der alten Fährstelle. #sprecher:erzaehler
- else:
    Eine Bank am Weg, mit Blick auf den Fluss. Weiter westlich, wo das Ufer flach wird, liegt ein großer Stein im Gras, daneben ein Steg. #sprecher:erzaehler
}
-> END

=== schild_cedar ===
// VC19, VC20: Gründungsjahr statt Witz; die Uhr spricht. Am Ende des Flusswegs stehen die Zedern.
// Spieltest Akt 1 (7.12.2026, Bündel 3): „Viermal“ auch um 19 Uhr; jetzt schlägt die Uhr nach der
// Spieluhr (`#klang:turmuhr`, ton/glockenschlag.ts), und der Text nennt keine Zahl.
~ schildCedarGesehen = true
Hier wird es still. Neben der Straße stehen die ersten Zedern. {junoDabei():Selbst Juno redet leiser.} #sprecher:erzaehler
Ein Schild aus Holz: „Cedar Creek. Gegr. 1851.“ #sprecher:erzaehler
Von weit vorn, hinter den Bäumen, schlägt eine Uhr, langsam, Schlag um Schlag. #sprecher:erzaehler #klang:turmuhr
-> END

// ---------------------------------------------------------------- Runde 6: Gatter S1 (Kürbishof)

// Läuft vor dem Übergang „kuerbishof“ (wenn: wegMapleCedarTafelBestanden). Walt Miller lässt nur
// herein, wer die Tafel am Ortsausgang gelöst hat (13_Wegenetz.md, S1).
=== gatter_s1 ===
{wegMapleCedarTafelBestanden:
    {gatterOffenGesehen:
        -> END
    }
    ~ gatterOffenGesehen = true
    // Plausibilität Akt 1 (11.12.2026): Walt wusste von der Tafel, ohne dass es ihm jemand sagte.
    // Jetzt hängt sein Zettel auch hier, und er fragt.
    Der Feldweg führt zum Hof hinauf. Oben zwischen den Kürbissen winkt ein Mann mit oranger Kappe. #sprecher:erzaehler
    „Wegen dem Zettel am Gatter?“, ruft er. „Die Tafel gelöst?“ Du nickst. „Dann komm rauf!“ #sprecher:erzaehler
    -> END
- else:
    Das Gatter ist zu. Am Pfosten ein Zettel: „Kühe ausgebüxt. Bin suchen. W. Miller.“ #sprecher:erzaehler
    Darunter, kleiner: „Wer die Tafel am Ortsausgang gelöst hat, darf helfen.“ #sprecher:erzaehler
    -> END
}

// ---------------------------------------------------------------- Runde 6: Flohmarkt (15, 2.1)

// Odette Finch, Problemkomponistin mit dem Wohnmobil „Gambit“. Erst nach der ersten Clubnadel
// (Samstag). Drei Finch-Fallen (Runde wegMapleCedar.finchFallen, Matt in eins), Lohn: die Karte
// der Finch-Jagd und ein Problemheft.
=== ereignis_flohmarkt ===
{nadelMapleFalls < 1:
    Das Wohnmobil „Gambit“ parkt in der Einfahrt, die Tür ist zu. #sprecher:erzaehler
    Hinter der Windschutzscheibe klemmt ein Zettel: „Flohmarkt am Wochenende.“ #sprecher:erzaehler
    -> END
}
// Nach Akt 1 bleibt Odette, bis die Karte vergeben ist. Wer sie nie getroffen hat, trifft sie ab Akt 4 am
// Seeufer (orte.json, beide Bedingungen schließen sich aus; S2, 23.12.2026).
{endeAkt1Gesehen and (flohmarktKarteErhalten or odetteAmSee or (endeAkt3Gesehen and not odetteGetroffen)):
    Auf den Tischen stehen noch Lampen und Kisten. {odetteGetroffen:Odette ist gerade nicht da.|Es ist niemand da.} #sprecher:erzaehler
    -> END
}
{flohmarktKarteErhalten: -> flohmarkt_spaeter}
{wegMapleCedarFinchFallenBestanden: -> flohmarkt_karte}
{odetteGetroffen: -> flohmarkt_angebot}
~ odetteGetroffen = true
Auf den Tischen liegen Lampen, Kisten und ein Fahrrad ohne Kette. Neben dem Wohnmobil sitzt eine alte Dame auf einem Campingstuhl und lacht. #sprecher:erzaehler #gehe:held>odette
Odette Finch. Problemhefte, fünfzig Cent das Stück. #sprecher:odette #stimmung:laechelt
Aber erst stelle ich dir eine Falle. #sprecher:odette #stimmung:laechelt
-> flohmarkt_angebot

=== flohmarkt_angebot ===
Matt in einem Zug. Sieht aus wie Patt, ist es aber nicht. #sprecher:odette #stimmung:laechelt #gehe:held>odette
Drei Stück hab ich, eine gemeiner als die andere. #sprecher:odette #stimmung:lacht
// Dialogprüfung, 17.11.2026: Auf dem ersten Weg schweigt Ambrose bis zur Fährstelle.
{faehrsteinGesehen and ambroseDa(): Solche Aufgaben standen früher in den Zeitungen. Schön und gemein. #sprecher:ambrose #stimmung:laechelt}
// Vor jeder Auswahl, solange der Drache neu ist: auch wer Odette aus einem alten Spielstand kennt, sieht ihn.
{not varianteDracheGelernt: Auf ihrem Knie sitzt eine kleine Schachfigur mit Flügeln. #sprecher:erzaehler}
* [Die Fallen lösen]
    ~ beginneAufgaben("wegMapleCedar.finchFallen")
    -> END
+ {not varianteDracheGelernt} [„Ist das ein Drache?“]
    -> drache_erstmals
+ {varianteDracheGelernt} [„Eine Partie mit dem Drachen?“]
    -> drache_partie
* [Nicht jetzt]
    Ich bin noch eine Weile hier. Die Fallen laufen nicht weg. #sprecher:odette #stimmung:laechelt
    -> END

=== flohmarkt_karte ===
~ flohmarktKarteErhalten = true
Odette klatscht in die Hände. #sprecher:erzaehler
Alle drei! Dann bist du genau richtig für meine letzte große Aufgabe. #sprecher:odette #stimmung:froh
Sie gibt dir einen Plan mit sechzehn leeren Kästchen. #sprecher:erzaehler
Sechzehn weiße Figuren aus Buchsbaum. Fünfzehn liegen versteckt an den Wegen, unter jeder ist ihr Feld eingebrannt. #sprecher:odette #stimmung:laechelt
Den König behalte ich, bis du alle hast. #sprecher:odette #stimmung:laechelt
~ gibFund("finchKarte")
Wo eine liegt, hab ich einen Finken hingemalt. Und das Heft nimmst du mit, drei Aufgaben für unterwegs. #sprecher:odette #stimmung:laechelt
~ gibFund("problemheft")
{faehrsteinGesehen and ambroseDa(): Fünfzehn Figuren. Das wird ein langer Spaziergang, {ambroseNenntNamen:{held}|Lehrling}. Ein schöner. #sprecher:ambrose #stimmung:lacht}
-> END

=== flohmarkt_spaeter ===
Hast du schon einen Finken gesehen? Die Figuren liegen nie ohne Zeichen. #sprecher:odette #stimmung:laechelt
Odette klebt einen Karton zu. #sprecher:erzaehler
{not varianteDracheGelernt: Auf dem Karton steht eine kleine Schachfigur mit Flügeln. #sprecher:erzaehler}
Wir sehen uns wieder. Ich fahre weiter, als du denkst. #sprecher:odette #stimmung:laechelt
+ {not varianteDracheGelernt} [„Ist das ein Drache?“]
    -> drache_erstmals
+ {varianteDracheGelernt} [„Eine Partie mit dem Drachen?“]
    -> drache_partie
+ [„Auf Wiedersehen.“]
    -> END

// ---------------------------------------------------------------- Der Drache vom Flohmarkt
// Wunsch des Autors (27.12.2026): Die Varianten begegnen einem schon in Akt 1, freiwillig. Odette hat
// den Drachen vom Drachenfest in Summit City (Akt 4) mitgebracht; dort heißt es dann „Das kenne ich!“
// (summit-city-aussen.drachenfest_regel). Begegnung wegMapleCedar.drache, die Variablen setzt die Hülle.
// Ambrose schweigt auf dem ersten Weg bis zum Stein der Fährstelle; solange staunt Juno.

=== drache_regel ===
Er zieht wie eine Dame und springt wie ein Springer. Alles in einer Figur. #sprecher:odette #stimmung:laechelt #brett:drache
Am Anfang steht er neben dem Brett. Zieht eine Figur aus deiner hintersten Reihe zum ersten Mal, darfst du ihn auf ihr altes Feld stellen. #sprecher:odette #stimmung:laechelt
Jeder hat einen. Matt ist matt, wie immer. #sprecher:odette #stimmung:laechelt
->->

=== drache_erstmals ===
Odette hält dir die Figur hin, grün und ein bisschen abgewetzt. #sprecher:erzaehler
Ein Drache, ja. Vom Drachenfest in Summit City, ganz oben in den Bergen. #sprecher:odette #stimmung:froh
{not varianteDracheGelernt:
    ~ lehreDracheOffen = true
}
~ varianteDracheGelernt = true
~ dracheVonOdette = true
-> drache_regel ->
{begleiter == "juno": Eine Dame, die springen kann? Das ist so unfair. Ich will auch einen. #sprecher:juno #stimmung:lacht}
{faehrsteinGesehen and ambroseDa(): Zu meiner Zeit gab es keine Drachen auf dem Brett. Ich hätte einen genommen. #sprecher:ambrose #stimmung:lacht}
Dort oben spielt man das einmal im Jahr. Bei mir jeden Tag. Eine Partie? #sprecher:odette #stimmung:lacht
+ [„Her mit dem Drachen.“]
    -> drache_partie
+ [„Nicht jetzt.“]
    Der Drache hat Zeit. Er ist aus Holz. #sprecher:odette #stimmung:laechelt
    -> END

=== drache_partie ===
{lehreDracheOffen: -> lehre_odette}
~ beginnePartie("wegMapleCedar.drache")
Odette stellt einen Drachen neben deine Figuren und einen neben ihre. #sprecher:erzaehler
-> END

=== drache_danach ===
{lehrpartieGespielt: -> lehre_odette_danach}
{ausgangWegMapleCedarDrache:
- "sieg":
    Gewonnen, und gegen einen Drachen. Das können nicht viele von sich sagen. #sprecher:odette #stimmung:lacht
- "remis":
    Remis. Zwei Drachen, und keiner ist satt geworden. #sprecher:odette #stimmung:laechelt
- "abgebrochen":
    Wir spielen weiter, wenn du Zeit hast. Drachen werden alt. #sprecher:odette #stimmung:laechelt
- else:
    {endeWegMapleCedarDrache != "aufgabe":Diesmal war mein Drache stärker. Halt deinen von den Bauern fern, die fangen ihn.|Aufgegeben? Der Drache hätte dir vielleicht noch geholfen.} #sprecher:odette #stimmung:laechelt
}
{partienWegMapleCedarDrache == 1 and ausgangWegMapleCedarDrache != "abgebrochen": Wenn du je nach Summit City kommst, sag ihnen, du kennst den Drachen schon. #sprecher:odette #stimmung:froh}
Noch eine? #sprecher:odette #stimmung:laechelt
+ [„Noch eine.“]
    -> drache_partie
+ [„Erklär's mir noch einmal.“]
    -> drache_regel ->
    -> END
+ [„Nicht jetzt.“]
    -> END

// ---------------------------------------------------------------- Runde 6: Sammelstellen

=== seite00 ===
{seite00Gefunden:
    Im Gras liegt nichts mehr. #sprecher:erzaehler
    -> END
}
Im Gras am Straßenrand steckt ein Blatt Papier, ein bisschen feucht. #sprecher:erzaehler
// Runde 11: Kein Buchverweis (Entscheidung vom 10.11.2026, Befund in 22_Dialogpruefung.md); ein
// loses Blatt mit einer Stellung. Die Sammlung „buchseiten“ bleibt als Zähler bestehen.
Eine lose Seite mit einer gezeichneten Stellung. Jemand hat mit Bleistift „Weiß zieht“ darunter geschrieben. #sprecher:erzaehler #brett:fund.seite00
// Plausibilität Nebenquests (11.12.2026): Der Sammler stempelt jede Seite mit einer festen Anschrift, bevor er sie verliert.
Am Rand ein kleiner Stempel: „Finder bitte zum Leuchtturm an den Großen Seen.“ #sprecher:erzaehler
~ seite00Gefunden = true
~ buchseiten = buchseiten + 1
~ gibFund("seite00")
{faehrsteinGesehen and ambroseDa(): Eine Stellung, die der Wind gebracht hat. Bewahr sie auf, man weiß nie. #sprecher:ambrose #stimmung:nachdenklich|Im Rucksack bleibt es still. #sprecher:erzaehler #pause:2}
-> END

=== finch_bauer_a ===
{finchBauerAGefunden:
    Unter der Bank ist nichts mehr, nur das Blechschild mit dem Finken am Pfosten. #sprecher:erzaehler
    -> END
}
Am Pfosten neben der Bank hängt ein Blechschild mit einem Finken. Unter der Bank klemmt etwas. #sprecher:erzaehler
Ein weißer Bauer aus Buchsbaum. Unter dem Fuß ist ein Feld eingebrannt. #sprecher:erzaehler
~ finchBauerAGefunden = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchBauerA")
-> END

// ---------------------------------------------------------------- Runde 6: Stamm auf dem Zedernpfad (S2)

// Vor dem Übergang „zedernZurueckPark“ (wenn: nadelCedarCreek). Mr. Dunmore räumt den Stamm nach
// der Clubnadel von Cedar Creek.
// Geht Juno auch in Maple Falls mit (bis Riverton, orte.json mapleFalls.begleiter)? Dann bleibt sie nicht
// am Ortsschild zurück.
=== function junoSchonDa() ===
~ return begleiter == "juno" or (endeAkt1Gesehen and not ankunftRivertonGesehen)

// Geht Juno jenseits der Ortsgrenze mit (orte.json wegMapleCedar.begleiter)? In Maple Falls ist sie nach
// Riverton zu Hause; am Ortsschild kommt sie dazu und verabschiedet sich dort (Autor, 22.12.2026).
=== function junoDabei() ===
~ return junoSchonDa() or (endeAkt1Gesehen and not arenaGesehen and not abschiedGesehen and (not junoHeimGesehen or highwayAufbruchGesehen or ankunftSummitGesehen))

// Übergang „zurueckPark“ (orte.json) von der Landstraße nach Maple Falls.
=== zurueck_park ===
{reisenZuDritt:
    ~ reisenZuDritt = false
    ~ mamaHeimgefahren = true
    Mama nimmt dir den Rucksack ab. „Ich setz schon mal Wasser auf.“ #sprecher:erzaehler
    {not junoSchonDa() and junoDabei() and junoHeimgehenErzaehlt: Juno rennt voraus, zum Haus mit dem roten Dach. #sprecher:erzaehler}
// Nach dem Highway geht Juno auch ohne Mama mit (Hauptchat, 23.12.2026): derselbe Satz, sonst verschwände sie still.
- else:
    {(highwayAufbruchGesehen or ankunftSummitGesehen) and not junoSchonDa() and junoDabei() and junoHeimgehenErzaehlt: Juno rennt voraus, zum Haus mit dem roten Dach. #sprecher:erzaehler}
}
{not junoSchonDa() and junoDabei() and not junoHeimgehenErzaehlt:
    Am Ortsschild bleibt Juno stehen. #sprecher:erzaehler
    -> juno_geht_heim
}
-> END

=== juno_geht_heim ===
~ junoHeimgehenErzaehlt = true
Ich geh nach Hause. Bis nachher! #sprecher:juno #stimmung:froh
-> END

=== stamm_s2 ===
{reisenZuDritt:
    ~ reisenZuDritt = false
    ~ mamaHeimgefahren = true
    Mama nimmt dir den Rucksack ab. „Ich setz schon mal Wasser auf.“ #sprecher:erzaehler
    {not junoSchonDa() and junoDabei() and junoHeimgehenErzaehlt: Juno rennt voraus, zum Haus mit dem roten Dach. #sprecher:erzaehler}
// Nach dem Highway geht Juno auch ohne Mama mit (Hauptchat, 23.12.2026): derselbe Satz, sonst verschwände sie still.
- else:
    {(highwayAufbruchGesehen or ankunftSummitGesehen) and not junoSchonDa() and junoDabei() and junoHeimgehenErzaehlt: Juno rennt voraus, zum Haus mit dem roten Dach. #sprecher:erzaehler}
}
{nadelCedarCreek >= 1:
    {not junoSchonDa() and junoDabei() and not junoHeimgehenErzaehlt:
        Am Ende des Pfads bleibt Juno stehen. #sprecher:erzaehler
        -> juno_geht_heim
    }
    -> END
- else:
    Eine Zeder liegt quer über dem Pfad, ein Sturm hat sie umgeworfen. Darüber kommst du nicht. #sprecher:erzaehler
    Hinter dem Stamm sieht man schon den Park von Maple Falls. #sprecher:erzaehler
    -> END
}

// ================================================================ Runde 11: Roman, Kapitel 10
// Neu gegenüber der Story-Bibel (docs/spiel/roman/akt1_teil3.md, Tabelle am Ende): Ada und die
// Krähen, die Ehrlichkeitskasse in drei Stufen, Silas am Stein der Fährstelle mit Ambroses erster
// eigener Erinnerung (nur beim ersten Besuch), Tessa in vier Stufen. Stimmung: frei, Sommerende,
// Atem holen (Dokument 19, Abschnitt 4; Ortsblatt „Weg“ in Dokument 20).
//
// Stufen der kleinen Geschichten (Dokument 20, Ortsblatt Weg). Die Spalte B des Ortsblatts („nach
// der Nadel von Maple Falls“) liegt vor dem ersten Weg; deshalb zählt hier der erste Weg als A:
//   A erster Weg (nadelCedarCreek == 0), B nach der Nadel von Cedar Creek (bis zur Nadel von
//   Riverton), C in Akt 2 (nadelRiverton > 0), D nach Akt 2 (nadelIronwood > 0).
//
// Auslöser für die Karten (fehlen noch, Karten baut ein anderer Helfer):
//   apfelstand  Landstraße, Kasse am Apfelstand (Gegenstand)   → weg-maple-cedar.apfelstand
//   ada         Landstraße, Figur „Ada“ (heute Statistin apfelverkaeuferin) → weg-maple-cedar.ada
//   Fährstelle  Flussweg, Stein mit eingeritztem Brett: Auslöser „faehrstein“ auf dem Stein (58,21)
//   tessa       Landstraße, Flussweg oder Zedernpfad je Stufe (heute Statistin joggerin) → weg-maple-cedar.tessa
// Ada und Silas sprechen mit eigener Kennung (Namen in texte/de.json); ein Porträt gibt es noch
// nicht, die App zeigt dann keines.

// ---------------------------------------------------------------- Ehrlichkeitskasse

=== apfelstand ===
{
- nadelIronwood > 0: -> apfelstand_d
- nadelRiverton > 0: -> apfelstand_c
- nadelCedarCreek > 0: -> apfelstand_b
- else: -> apfelstand_a
}

=== apfelstand_a ===
Ein Marktstand mit gestreiftem Dach: Äpfel und eine Blechdose mit Schlitz. Verkauft wird nicht, man zahlt selbst. #sprecher:erzaehler
Auf einem Zettel am Stand steht: „Äpfel 1 Dollar. Sirup 4. Bitte ehrlich.“ #sprecher:erzaehler
Juno legt einen Dollar in die Dose und nimmt zwei Äpfel. Einen gibt sie dir. #sprecher:erzaehler
// Spieltest 8.12.2026 abends (Akt 1, Szene 029): Der Stand sprang hier in Adas Dialog, auch wenn
// Ada nach ihrem Tagesablauf auf der Bank am Wegrand saß (außer Bild). Ada spricht man jetzt selbst an.
-> END

=== apfelstand_b ===
An der Blechdose klebt jetzt ein Zettel in großer Schrift. #sprecher:erzaehler
„Wer es war, kann es zurücklegen. Ich frag nicht.“ #sprecher:erzaehler
{ambroseDa():
    Eine Frau, die nicht fragt. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

=== apfelstand_c ===
Der Zettel hängt noch an der Dose. Darunter hat jemand einen Apfelkern geklebt. #sprecher:erzaehler
„Stimmt wieder“, steht in Adas Schrift daneben. „Mit Zinsen.“ #sprecher:erzaehler
{ambroseDa():
    Ein Apfelkern als Entschuldigung. Das gefällt mir. #sprecher:ambrose #stimmung:lacht
}
-> END

=== apfelstand_d ===
Die Kasse stimmt, der Zettel hängt noch. Daneben ein Zeitungsausschnitt in einer Klarsichthülle. #sprecher:erzaehler
Ein Foto von der Joggerin, die Arme oben, hinter ihr ein Zielband. Sie selbst ist heute nicht da. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ada und die Krähen

=== ada ===
{not amplatz: -> ada_unterwegs}
{adaGetroffen: -> ada_alltag}
~ adaGetroffen = true
Neben dem Stand steht eine Frau in Gummistiefeln, zwei Eimer zu ihren Füßen. #sprecher:erzaehler
Die Kasse stimmt fast immer. Fast. #sprecher:ada #stimmung:laechelt
Sie sieht auf das Feld. #sprecher:erzaehler
Drei Krähen, zwei Vogelscheuchen. Wer gewinnt? #sprecher:ada #stimmung:laechelt #klang:kraehen
* [„Die Krähen. Drei gegen zwei.“]
    Sie sieht dich an, zum ersten Mal richtig. #sprecher:erzaehler
    Die zählen in der Schule jetzt, was? #sprecher:ada #stimmung:lacht
* [„Die Vogelscheuchen. Die laufen nicht weg.“]
    Weglaufen tun sie nicht. Aber es sind drei gegen zwei. #sprecher:ada #stimmung:laechelt
- Sie nimmt den Deckel von der Dose, zählt mit den Lippen und seufzt. #sprecher:erzaehler #klang:kasse_muenzen
Diese Woche fehlen wieder sechs. Ich frag nicht, wer. #sprecher:ada #stimmung:nachdenklich
Ich schreib bloß einen Zettel. #sprecher:ada #stimmung:nachdenklich
Drüben am Feld hebt ein Mann zwei Finger zum Gruß, das ist alles. #sprecher:erzaehler
Otis. Redet mit den Kühen. #sprecher:ada #stimmung:laechelt
{junoDabei():Gatter zu, wenn ihr geht.|Gatter zu, wenn du gehst.} #sprecher:ada #stimmung:neutral
-> END

=== ada_alltag ===
{
- nadelRiverton > 0: Die Kasse stimmt. Ich lass den Zettel trotzdem hängen. #sprecher:ada #stimmung:laechelt
Man weiß ja nie. #sprecher:ada #stimmung:laechelt
- nadelCedarCreek > 0: Der Zettel hängt. Mal sehen, wer ihn liest. #sprecher:ada #stimmung:nachdenklich
- else: Drei Krähen, zwei Vogelscheuchen. Ich sag ja: Die Krähen gewinnen. #sprecher:ada #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Silas am Stein der Fährstelle

=== faehrstein ===
{faehrsteinGesehen: -> faehrstein_spaeter}
~ faehrsteinGesehen = true
{not ambroseDa(): -> faehrstein_ohne}
// Gutachten K1.12: Ambroses erster Satz seit dem Aufbruch, mit Porträt und Pause, vor dem Stein.
Hier ist es schöner. #sprecher:ambrose #stimmung:still
Seit dem Aufbruch hat er kaum ein Wort gesagt. #sprecher:erzaehler #pause:2
Wo das Ufer flach ist, liegt ein großer Stein im Gras. Darin sind Linien eingeritzt, acht mal acht. #sprecher:erzaehler
Am Ende des Stegs steht ein alter Mann und angelt. Der Eimer neben ihm ist leer. #sprecher:erzaehler
Mein Großvater hat hier Leute übergesetzt. Als es die Brücke noch nicht gab. #sprecher:silas #stimmung:nachdenklich
Die Fährleute haben auf dem Stein gespielt, während sie warteten. Mit Kieseln – helle und dunkle. #sprecher:silas #stimmung:laechelt
* [Die Hand auf den Stein legen]
    Der Stein ist warm von der Sonne. #sprecher:erzaehler
* [„Beißen die Fische heute?“]
    Er zieht die Angel heraus. Der Haken ist leer. #sprecher:erzaehler
    Die wissen, wann ich komme. #sprecher:silas #stimmung:laechelt
- Auf Straßen wie der dort oben bin ich tagelang gefahren. In einer Kutsche, die jede Furche mitnahm. #sprecher:ambrose #stimmung:nachdenklich
Am Fluss kann man wenigstens denken. #sprecher:ambrose #stimmung:nachdenklich
* [„Wohin bist du gefahren?“]
    Er antwortet nicht gleich. #sprecher:erzaehler #pause:2
    Nach Norden. Es ist lange her. #sprecher:ambrose #stimmung:bitter
* [Nichts sagen]
- Auf so etwas habe ich auch gespielt. An einem Kai, auf einem Fass, mit Knöpfen. #sprecher:ambrose #stimmung:laechelt
Ich war neun. #sprecher:ambrose #stimmung:laechelt
Ich verlor gegen einen Matrosen aus Marseille und weinte. Er schenkte mir eine Orange. #sprecher:ambrose #stimmung:laechelt
Daran habe ich seit … Ich wusste nicht, dass ich das noch weiß. #sprecher:ambrose #stimmung:lacht
{junoDabei(): Juno hat nichts gehört. Sie fotografiert den Stein für das Tagebuch. #sprecher:erzaehler}
-> END

// Erst nach dem Abschied am Stein: Silas erzählt, Ambrose schweigt.
=== faehrstein_ohne ===
Wo das Ufer flach ist, liegt ein großer Stein im Gras. Darin sind Linien eingeritzt, acht mal acht. #sprecher:erzaehler
Mein Großvater hat hier Leute übergesetzt. Als es die Brücke noch nicht gab. #sprecher:silas #stimmung:nachdenklich
Die Fährleute haben auf dem Stein gespielt, während sie warteten. Mit Kieseln – helle und dunkle. #sprecher:silas #stimmung:laechelt
-> END

=== faehrstein_spaeter ===
Der Stein mit dem eingeritzten Brett. Man fühlt die Linien eher, als man sie sieht. #sprecher:erzaehler
{nadelCedarCreek == 0 and stunde >= 6 and stunde < 22: Wieder nichts. Die Fische wissen, wann ich komme. #sprecher:silas #stimmung:laechelt}
-> END

// ---------------------------------------------------------------- Tessa, die Joggerin

=== tessa ===
{
- nadelIronwood > 0: -> tessa_d
- nadelRiverton > 0: -> tessa_c
- nadelCedarCreek > 0: -> tessa_b
- else: -> tessa_a
}

// Vorbeilauf (orte.json `auftritt.vorbei`, regeln/vorbeilauf.ts; Befund des Autors 28.11.2026):
// Tessa wartet unsichtbar außerhalb des Bildes, bis der Held in die Nähe ihres Platzes kommt.
// Dann beginnt dieses Gespräch von selbst, das erste `#gehe` holt sie herein, das letzte lässt sie
// zum Kartenrand weiterlaufen (`>nebenbei`: Der Held kann schon wieder gehen). Danach steht sie
// auf dieser Karte nicht mehr (Merker tessaLandstrasseGesehen, tessaFlussGesehen, tessaZedernGesehen).
=== tessa_a ===
Eine Frau kommt die Straße entlanggelaufen, rot im Gesicht. Neben dir bleibt sie stehen und keucht. #sprecher:erzaehler #gehe:tessa>held>rennt
Noch – drei Kilometer! Halbe – Strecke! #sprecher:joggerin #stimmung:laechelt
Und schon läuft sie weiter. #sprecher:erzaehler #gehe:tessa>zurueckPark>rennt>nebenbei
-> END

=== tessa_b ===
Die Joggerin kommt dir am Fluss entgegen, diesmal ohne Keuchen. #sprecher:erzaehler #gehe:tessaFluss>held>rennt
Bis zum Steg! Ganz! #sprecher:joggerin #stimmung:froh
Morgen weiter! #sprecher:joggerin #stimmung:froh
Sie läuft weiter und sieht sich nicht um. #sprecher:erzaehler #gehe:tessaFluss>zurueckLandstrasse>rennt>nebenbei
-> END

=== tessa_c ===
Unter den Zedern läuft dir jemand entgegen, gleichmäßig, ohne Hast. Die Joggerin. #sprecher:erzaehler #gehe:tessaZedern>held>rennt
Sie hebt nur die Hand und läuft weiter. Zum Reden braucht sie den Atem nicht mehr. #sprecher:erzaehler #gehe:tessaZedern>zedernZurueckPark>rennt>nebenbei
{ambroseDa():
    Die ganze Strecke. Wer hätte das gedacht? #sprecher:ambrose #stimmung:laechelt
    Sie vermutlich nicht. #sprecher:ambrose #stimmung:laechelt
}
-> END

=== tessa_d ===
Von der Joggerin ist heute nichts zu sehen. #sprecher:erzaehler
Am Apfelstand hängt ein Zeitungsausschnitt. Vielleicht weiß Ada mehr. #sprecher:erzaehler
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== flohmarkt_rueckmeldung ===
{wegMapleCedarFinchFallenBestanden: -> ereignis_flohmarkt}
Eine hat dich erwischt. Sieht eben aus wie Patt. #sprecher:odette #stimmung:lacht
Komm wieder, wenn du sie noch einmal sehen willst. Ich bin noch eine Weile hier. #sprecher:odette #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt ada zu manchen Stunden
// woanders hin (Bank am Wegrand der Landstraße);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== ada_unterwegs ===
{ablauf == "nacht": Ada sitzt noch auf der Bank am Wegrand und sieht in die Dunkelheit über der Wiese.|Ada sitzt auf der Bank am Wegrand, die Gummistiefel ausgezogen.} #sprecher:erzaehler
Die Eimer sind leer. Man weiß ja nie, was als Nächstes reinkommt. #sprecher:ada #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt gegnerin zu manchen Stunden
// woanders hin (Bank am Flussweg);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== gegnerin_unterwegs ===
{hierKarte == "wegMapleCedar.zedernpfad":Nia sitzt auf einer Baumstammbank zwischen den Zedern|Nia sitzt auf einer Bank am Flussweg}, das Skateboard quer über den Knien, und tippt mit dem Finger auf das aufgeklebte Brett. #sprecher:erzaehler
{hierKarte == "wegMapleCedar.zedernpfad":Blitz gibt's gleich wieder. Mittags bin ich langsam.|Blitz gibt's morgen wieder. Heute bin ich langsam.} #sprecher:nia #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt pratt zu manchen Stunden
// woanders hin (Bänke am Flussweg; auf der Landstraße steht er immer an seinem Platz bei der Tafel,
// darum gibt es keine Fassung für die Landstraße mehr, Verifizierer 21.12.2026);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== tafel_unterwegs ===
Mr. Pratt, der Hausmeister, sitzt auf einer Bank am Flussweg und sortiert kleine Magnetfiguren in eine Dose. #sprecher:erzaehler
Er nickt dir zu. Seine Rätseltafel findest du unter dem Ortsschild. #sprecher:erzaehler
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)

// ---------------------------------------------------------------- Lehrpartie

=== lehre_odette ===
Beim ersten Mal lasse ich meinen Drachen halb schlafen. Zum Lernen, das zählt noch nicht. #sprecher:odette #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreDracheOffen = false
    ~ beginneLehrpartie("wegMapleCedar.drache")
    -> END
+ [„Gleich richtig.“]
    ~ lehreDracheOffen = false
    ~ beginnePartie("wegMapleCedar.drache")
    -> END

=== lehre_odette_danach ===
{lehrpartieAusgang:
- "sieg": Siehst du? Jetzt weißt du, wo er überall hinkommt. #sprecher:odette #stimmung:froh
- "remis": Remis. Mein Drache hat fast nur geschnarcht. #sprecher:odette #stimmung:laechelt
- "abgebrochen":
    ~ lehreDracheOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:odette #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Schon genug? Mein Drache schläft noch.|Er ist im Schlaf gewandert. Das macht er manchmal.} #sprecher:odette #stimmung:nachdenklich
}
Und jetzt eine richtige? #sprecher:odette #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("wegMapleCedar.drache")
    -> END
+ [„Nicht jetzt.“]
    -> END
