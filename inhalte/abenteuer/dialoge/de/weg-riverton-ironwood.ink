// Route 3 von Riverton nach Ironwood: Karten „Kanalweg“ und „Brücke“ (Akt 2, Szene 40 der
// Story-Bibel, Abschnitt 10.3).
//
// Stationen (W4): Bauer Mr. Dale mit einer Weisheit (Kapitel 5, nur das Kapitel), Rätseltafel an
// der Bushaltestelle ohne Bus (Runde wegRivertonIronwood.tafel, zwei Fesselungen), Funde Zahnrad
// und Nietenkopf „J. H.“ (übergreifend, Akt 3), der Zeitnot-Trick auf der Brücke (Z6).
// Einstiege wie in orte.json: dale, tafel, fund_zahnrad, fund_nietenkopf, zeitnot_trick. Die
// Ankunft erzählt der Übergang nach Ironwood (ironwood-aussen.ankunft_zu_fuss).
//
// Karte des Zeitnot-Tricks: Der Name in karten.json kommt mit Schritt 13; bis dahin gibt der
// Knoten zeitnot_trick: die Karte „Großes Maul“ (Schritt 13, docs/spiel/10, S1). Der Roman beschreibt
// eine Sanduhr; seit dem Spieltest Akt 2 (8.12.2026, Bündel G) beschreibt der Text das Bild der
// Karte „Großes Maul“ (Kind mit Sternenblase), die Sanduhr ist die Karte von Mr. Teague.
// Variablen: wegRivertonIronwoodTafelBestanden setzt die Hülle (Langform, R42).

EXTERNAL beginneAufgaben(runde)
EXTERNAL beginnePartie(begegnung)
EXTERNAL gibFund(kennung)
EXTERNAL gibKarte(kennung)
EXTERNAL schreibeTagebuch(name)

VAR dimeGetroffen = false
VAR wetter = ""
VAR wegRivertonIronwoodTafelBestanden = false
VAR daleGetroffen = false
VAR zahnradGefunden = false
VAR nietenkopfGefunden = false
VAR zeitnotTrickErhalten = false
// Kapitel 24 (Roman): Noors Wandbild wächst mit der Nadel von Ironwood (Hülle setzt nadelIronwood);
// {held} spricht Ambrose erst nach dem Archiv aus, Kapitel 24 liegt danach.
VAR nadelIronwood = 0
VAR nadelDesertSprings = 0
VAR noorGetroffen = false
VAR held = ""
// Runde 6: Ereignis „Brückenbauern“ (Dokument 15, 2.3) und Sammelstränge. gefunden<Fund> setzt die
// Hülle nach gibFund, ausgangWegRivertonIronwoodDime nach der Partie (R42).
VAR gefundenKonservendose = false
VAR gefundenKreide1 = false
VAR gefundenSpurPM1 = false
VAR gefundenSeite07 = false
VAR gefundenFinchLaeuferA = false
VAR ausgangWegRivertonIronwoodDime = ""
VAR siegeWegRivertonIronwoodDime = 0
VAR partienWegRivertonIronwoodDime = 0
// Spieltest Akt 2 (8.12.2026): Dimes Satz nach der Partie kam auch beim Ansprechen ohne neue Partie
// (nach „Nicht jetzt“). Das Ergebnis gilt nur einmal, gleich nach der Partie.
VAR dimeSpielt = false
// Zähler der Sammelstränge (Vereinbarung Runde 6): jeder Fundknoten zählt zu gibFund hoch.
VAR finchFiguren = 0
VAR buchseiten = 0
VAR spurenPM = 0
VAR kreideTreffpunkte = 0
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegRivertonIronwoodTafelVersucht = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"
VAR hierKarte = ""
VAR ablauf = "szene"
// Nach dem Abspann, Abenteuer 6 „Bitte klopfen“ (docs/spiel/34_Nach_dem_Abspann.md): epilogGesehen
// setzt maple-falls-dachboden.ink, die Ausgänge der Fensterpartie und der Partie gegen Eli die Hülle
// (regeln/dialogvariablen.ts), bitteKlopfenBegonnen und bitteKlopfenFertig diese Datei.
VAR epilogGesehen = false
VAR bitteKlopfenBegonnen = false
VAR bitteKlopfenFertig = false
VAR ausgangWegRivertonIronwoodFensterpartie = ""
VAR endeWegRivertonIronwoodFensterpartie = ""
VAR ausgangWegRivertonIronwoodEli = ""
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false
VAR endeWegRivertonIronwoodEli = ""

// ---------------------------------------------------------------- Mr. Dale

=== dale ===
{not amplatz: -> dale_unterwegs}
{daleGetroffen:
    {~Ein Bauer zieht nie zurück.|Überleg vorher. Sag ich den Kühen auch.} #sprecher:dale #stimmung:nachdenklich
    -> END
}
~ daleGetroffen = true
Ein Mann steht am Gemüsebeet und kaut einen Halm. #sprecher:erzaehler
Ein Bauer zieht nie zurück. #sprecher:dale #stimmung:nachdenklich
Also überleg vorher. #sprecher:dale #stimmung:nachdenklich
Keiner hat ihn gefragt. Er meint vermutlich auch sich selbst. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Noor Haddad (Kapitel 24)
// Wandbild in Stufen (Roman, „Neu gegenüber“): Umrisse in Akt 2, Farbe nach der Nadel von
// Ironwood. Die Stufen in Akt 3 (fertig mit Signatur, Künstlerin fort) kommen mit Akt 3.
// Noch ohne Figur auf der Karte (Kartenpunkt vor der Fabrikmauer, K2).

=== noor ===
{nadelIronwood > 0:
    -> noor_farbe
}
{noorGetroffen:
    Nicht stehen bleiben. Das ist noch nichts. #sprecher:noor #stimmung:nachdenklich
    -> END
}
~ noorGetroffen = true
An einer langen Mauer steht eine junge Frau auf einer Leiter. Auf ihrem Eimer steht „Noor“. #sprecher:erzaehler #geraeusch:spruehdose
Auf der Mauer wachsen schwarze Umrisse. Ein Turm, ein halber Springer. #sprecher:erzaehler
Nicht stehen bleiben. Das ist noch nichts. #sprecher:noor #stimmung:nachdenklich
* [„Was wird es?“]
- Weiß ich, wenn es fertig ist. #sprecher:noor #stimmung:laechelt
Sie schüttelt eine Dose. Es klackert. #sprecher:erzaehler
Mein Opa hat da drin gearbeitet. #sprecher:noor #stimmung:nachdenklich
Die haben in der Pause gespielt, auf einer Werkbank. Ich mal die Bank – vielleicht. #sprecher:noor #stimmung:nachdenklich
-> END

= noor_farbe
Die Umrisse haben Farbe bekommen. Unter dem Turm steht jetzt eine Werkbank, zwei Männer im Blaumann beugen sich darüber. #sprecher:erzaehler
Der Turm kriegt Ultramarin. Opa hätte gesagt: zu bunt. #sprecher:noor #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Rätseltafel

=== tafel ===
{wegRivertonIronwoodTafelBestanden:
    Auf der Tafel steht in Kreide: „Gelöst. Der Bus kommt trotzdem nicht.“ #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegRivertonIronwoodTafelVersucht:
    Auf der Tafel stehen noch deine Striche vom letzten Versuch. Ganz gelöst ist sie nicht. #sprecher:erzaehler
- else:
    An einer alten Haltestelle, an der kein Bus mehr hält, steht eine Rätseltafel aus Blech: „Was festgenagelt ist, kann nicht weg.“ #sprecher:erzaehler
}
{ambroseDa():
    Festgenagelt. Ein hartes Wort für eine Figur, die nur treu ist. #sprecher:ambrose #stimmung:laechelt
}
+ [Die Aufgaben lösen]
    ~ beginneAufgaben("wegRivertonIronwood.tafel")
    -> END
+ [Weitergehen]
    -> END

// ---------------------------------------------------------------- Funde

=== fund_zahnrad ===
{zahnradGefunden:
    Hinter dem Zaun steht die leere Fabrik. Niemand ist darin. #sprecher:erzaehler #schwenk:wr33Fabrikruine
    -> END
}
~ zahnradGefunden = true
Eine Fabrik aus rotem Stein, und niemand ist darin. Fenster ohne Glas. #sprecher:erzaehler #schwenk:wr33Fabrikruine
Aus dem Schornstein wächst ein Baum. #sprecher:erzaehler
Am Zaun liegt ein Zahnrad, so groß wie eine Hand. #sprecher:erzaehler #schwenk:held
~ gibFund("zahnrad")
{ambroseDa():
    Ein Rad, das kein anderes mehr dreht. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

=== fund_nietenkopf ===
{nietenkopfGefunden:
    Am Geländer sitzen die Nieten in langen Reihen. Auf jedem Kopf: J. H. #sprecher:erzaehler
    -> END
}
-> jh ->
-> END

// Kapitel 24, Ende: Juno findet die Buchstaben, Ambrose erkennt sie und kann es nicht sagen. Als
// Tunnel, weil es nach dem Zeitnot-Trick oder am Geländer zuerst kommen kann.
=== jh ===
~ nietenkopfGefunden = true
Hier ist was eingeschlagen! In die Dinger, die runden. #sprecher:juno #stimmung:ueberrascht
Auf einem Nietenkopf am Fuß eines Pfostens stehen zwei Buchstaben. Klein, sauber, ins heiße Eisen gestempelt. #sprecher:erzaehler #bild:nietenkopf_jh
J. H. #sprecher:erzaehler #klang:hale
Auf dem nächsten auch. Und auf dem übernächsten. #sprecher:erzaehler
Der Erbauer. Der hat überall unterschrieben – Angeber! #sprecher:juno #stimmung:lacht
~ gibFund("nietenkopf")
// Nach dem Abschied (abschiedGesehen) steht Ambrose nicht mehr am Geländer; {held} kennt den Namen.
{not ambroseDa():
    J. H. #sprecher:erzaehler #bild:aus
    Du weißt inzwischen, wessen Brücke das ist. #sprecher:erzaehler
    ->->
}
Ambrose sieht auf die Buchstaben. Sein Gesicht ist leer. #sprecher:erzaehler #bild:aus #geist:ambrose
Wie ein Zimmer, aus dem gerade jemand hinausgegangen ist. #sprecher:erzaehler
* [„Ambrose?“]
- Ein Brückenbauer. Es gibt viele. #sprecher:ambrose #stimmung:still
* [„Du hast gesagt, er war Brückenbauer. Aus dem Norden.“]
- Es gibt viele Brücken. #sprecher:ambrose #stimmung:still
Der Wind pfeift durch die Dreiecke. #sprecher:erzaehler #pause
Ambrose steht noch einen Augenblick am Geländer. Eine Hand ausgestreckt, dicht über dem Eisen, ohne es zu berühren. #sprecher:erzaehler #geist:ambrose
->->

// ---------------------------------------------------------------- Der Zeitnot-Trick

=== zeitnot_trick ===
{zeitnotTrickErhalten:
    Der Wind singt in den Trägern. Weit hinten raucht ein Schornstein. #sprecher:erzaehler
    -> END
}
~ zeitnotTrickErhalten = true
Über den Kanal läuft eine Brücke aus rostrotem Eisen, sehr alt und sehr schön, auf eine strenge Art. Lauter Dreiecke, jedes genau so groß wie das nächste. #sprecher:erzaehler #musik:aus #geraeusch:wind_traeger
Und Tausende Nieten, runde Köpfe in geraden Reihen. #sprecher:erzaehler
// Nach dem Abschied (abschiedGesehen) gibt es Ambroses Kaffeehaus-Trick und seine Karte nicht mehr
// (die Karte „Großes Maul“ schenkt auch Buck in Desert Springs); es bleibt der Fund an den Nieten.
{not ambroseDa():
    {nietenkopfGefunden == false:
        -> jh ->
    }
    -> END
}
// Lektorat 27.11.2026: Nach den Nieten kennt Juno den Erbauer schon als „J. H.“.
{nietenkopfGefunden:Dieser J. H. Wer baut so etwas?|Wer baut so etwas?} #sprecher:juno #stimmung:ueberrascht
* [„Jemand, der nichts dem Zufall überlässt.“]
- Du weißt nicht, warum du das sagst. Ambrose ist sehr still. #sprecher:erzaehler #pause #geist:ambrose
Dann redet er von etwas ganz anderem, ein wenig zu schnell. #sprecher:erzaehler
Im Kaffeehaus gab es einen Trick. Man tat, als brenne die Kerze des Gegners schon herunter. #sprecher:ambrose #stimmung:laechelt
Man sah darauf. Man seufzte. #sprecher:ambrose #stimmung:laechelt
Er glaubte es, und er eilte. #sprecher:ambrose #stimmung:laechelt
* [„Ist das nicht Schummeln?“]
- Es ist Theater. Der Gegner sieht dieselbe Kerze wie du. #sprecher:ambrose #stimmung:laechelt
// Ambrose kann nichts anfassen (Karten als Sammelbilder, 3.12.2026): Er zeigt auf die Karte.
Er zeigt auf eine Karte, die zwischen zwei Trägern klemmt. Darauf ein Kind mit einer Sprechblase voller Sterne, und gegenüber zieht einer hastig. #sprecher:erzaehler #geist:ambrose
~ gibKarte("grossesMaul")
Sie ist nicht ganz sauber. Wenn du sie spielst, glänzt deine Nadel weniger. #sprecher:ambrose #stimmung:nachdenklich
Ich sage es dir, weil ich es früher niemandem gesagt habe. #sprecher:ambrose #stimmung:nachdenklich
* [„Und wenn der andere wirklich keine Zeit hat?“]
- Dann spielt man nicht mit ihm um die Wette. Man nimmt sich die eigene Zeit und zieht in Ruhe. #sprecher:ambrose #stimmung:nachdenklich
Das habe ich spät gelernt. Dann war ich tot. #sprecher:ambrose #stimmung:alt
{nietenkopfGefunden == false:
    -> jh ->
}
-> END

// ---------------------------------------------------------------- Kanalweg: Ansehen (Runde 6)

=== meilenstein ===
Ein Meilenstein aus rotem Sandstein, halb {wetter == "schnee":im Schnee|im Gras}: „Meile 0“. Von hier an zählt der Kanal. #sprecher:erzaehler #schwenk:wr12Meilenstein
-> END

=== rast_kanal ===
{wetter == "schnee":Eine Bank am Schilf. Das Schilf steht braun und still, am Ufer ist das Wasser gefroren.|Eine Bank am Schilf. Über dem Wasser stehen Libellen in der Luft, als hätten sie alle Zeit der Welt.} #sprecher:erzaehler
-> END

=== fund_konservendose ===
{gefundenKonservendose:
    Am Anleger schwappt nur noch Wasser gegen das Holz. #sprecher:erzaehler
    -> END
}
Am Rastanleger treibt eine Konservendose mit Deckel. Darin steckt ein trockener Zettel. #sprecher:erzaehler
„Wer das findet: komm nach Lockport. Ich hab schon 41 Flaschen.“ #sprecher:erzaehler
„Finn“ #sprecher:erzaehler
~ gibFund("konservendose")
-> END

// ---------------------------------------------------------------- Brücke: Ansehen (Runde 6)

=== waerterhaus ===
{not epilogGesehen:
    Ein Häuschen mit vernagelter Tür. Auf dem Schild steht „Brückenwärter. Bitte klopfen.“ Niemand klopft hier mehr. #sprecher:erzaehler
    -> END
}
{
- bitteKlopfenFertig: -> waerterhaus_alltag
- not bitteKlopfenBegonnen: -> waerterhaus_zettel
- ausgangWegRivertonIronwoodFensterpartie == "" or ausgangWegRivertonIronwoodFensterpartie == "abgebrochen": -> waerterhaus_fenster
- ausgangWegRivertonIronwoodEli == "" or ausgangWegRivertonIronwoodEli == "abgebrochen": -> waerterhaus_tuer
- else: -> waerterhaus_ende
}

// ---------------------------------------------------------------- Nach dem Abspann: Bitte klopfen

// Abenteuer 6 (docs/spiel/34_Nach_dem_Abspann.md): Nach dem Epilog sind die Bretter vom Wärterhaus
// ab. Eli aus dem Park von Riverton richtet es mit seinem Großvater her, dem Brückenwärter. Der hat
// dreißig Jahre lang mit den Schiffern eine Fernpartie gespielt, ein Zug je Durchfahrt, mit Kreide
// ans Fenster. Seit kaum noch Kähne fahren, steht sie. Quest wegRivertonIronwood.bitteKlopfen:
// klopfen (Start), Fensterpartie als Stellungsduell durch die Scheibe (Abbildung 5.22, hängende
// Bauern, 12 Züge), dann Elis erste Partie mit jemandem gegenüber (Rolle strasse, leicht).
// Abweichung vom Konzept: Schiffer statt Lokführer (unter der Brücke fährt der Kanal, keine Bahn);
// kein Innenraum, alles an Fenster und Tür. Eli steht nicht auf der Karte und spricht fast nicht:
// Er schreibt mit Kreide ans Glas (Erzählzeilen, wie Caleb in Abenteuer 1). Ambrose schweigt.
=== waerterhaus_zettel ===
Am Wärterhaus sind die Bretter ab. Die Tür ist frisch gestrichen, das Fenster daneben geputzt. #sprecher:erzaehler
Unter dem alten Schild klebt ein neuer Zettel: „Bitte klopfen. Wirklich.“ #sprecher:erzaehler
* [Klopfen]
    -> waerterhaus_klopfen
* [Weitergehen]
    Hinter dem Fenster bewegt sich der Vorhang ein kleines Stück und fällt wieder zurück. #sprecher:erzaehler
    -> END

=== waerterhaus_klopfen ===
~ bitteKlopfenBegonnen = true
Du klopfst. Drinnen scharrt ein Stuhl, dann ist es still. #sprecher:erzaehler
Hinter der Scheibe taucht ein Gesicht auf: Eli aus dem Park von Riverton, der Junge, der immer allein am leuchtenden Tisch saß. #sprecher:erzaehler
Er macht nicht auf. Er nimmt ein Stück Kreide und schreibt von innen an die Scheibe, Buchstabe für Buchstabe, damit du es lesen kannst: „Hallo.“ #sprecher:erzaehler #szenenbild:waerterhausFenster
Darunter steht etwas Älteres, halb verwischt: eine ganze Stellung in Kreide, Feld für Feld. #sprecher:erzaehler #brett:haengendebauern
Eli schreibt weiter: „Opa. Brückenwärter. 30 Jahre. Mit den Schiffern.“ #sprecher:erzaehler
Nach und nach verstehst du es. Jeder Kahn, der unter der Brücke durchfuhr, brachte einen Zug mit. Der Schiffer rief ihn hinauf, der Brückenwärter schrieb ihn ans Fenster und seinen eigenen darunter. #sprecher:erzaehler
Ein Zug je Durchfahrt, dreißig Jahre lang. Jetzt fahren kaum noch Kähne, und die Partie steht. #sprecher:erzaehler
Schwarz hat zwei Bauern nebeneinander in der Mitte, c5 und d5, ohne Nachbarn: hängende Bauern. Stark, solange sie stehen. Schwach, sobald einer ziehen muss. #sprecher:erzaehler #brett:haengendebauern
Eli zeigt auf dich, dann auf die weißen Figuren. Dann schreibt er: „Du bist der Kahn?“ #sprecher:erzaehler #szenenbild:aus
-> waerterhaus_fenster_wahl

=== waerterhaus_fenster ===
Hinter der Scheibe taucht Elis Gesicht auf. Die Stellung in Kreide steht noch da, die zwei Bauern in der Mitte. #sprecher:erzaehler #brett:haengendebauern
Er tippt mit der Kreide ans Glas: „Kahn?“ #sprecher:erzaehler
-> waerterhaus_fenster_wahl

=== waerterhaus_fenster_wahl ===
+ [Nicken und deinen Zug außen an die Scheibe schreiben]
    Du schreibst deinen Zug außen ans Glas, Eli seinen von innen darunter. Zwischen euch ist nur die Scheibe. #sprecher:erzaehler
    ~ beginnePartie("wegRivertonIronwood.fensterpartie")
    -> END
+ [„Ich komme wieder.“]
    Eli nickt. Das „Hallo“ wischt er nicht weg. #sprecher:erzaehler
    -> END

// Rückmeldung nach der Fensterpartie (begegnungen.json `danach`): Jeder Ausgang führt weiter; Eli
// macht danach die Tür auf und bietet die erste Partie mit jemandem gegenüber an.
=== fenster_danach ===
{ausgangWegRivertonIronwoodFensterpartie == "" or ausgangWegRivertonIronwoodFensterpartie == "abgebrochen": -> waerterhaus_fenster}
{
- ausgangWegRivertonIronwoodFensterpartie == "sieg":
    Nach zwölf Zügen steht Weiß besser. Eli starrt eine Weile auf die Scheibe. Dann schreibt er: „Das hat kein Schiffer je geschafft.“ #sprecher:erzaehler
- ausgangWegRivertonIronwoodFensterpartie == "remis":
    Nach zwölf Zügen steht keiner besser. Eli schreibt: „Remis. Wie immer.“ #sprecher:erzaehler
- else:
    {endeWegRivertonIronwoodFensterpartie != "aufgabe":Nach zwölf Zügen steht Schwarz besser. Eli schreibt: „Opa sagt, die Stellung hält.“|Du gibst auf. Eli schreibt: „Opa hätte weitergespielt.“} Darunter malt er einen Haken. #sprecher:erzaehler
}
-> waerterhaus_tuer

=== waerterhaus_tuer ===
Eli sieht lange auf das Glas. Dann verschwindet sein Gesicht. #sprecher:erzaehler
Die Tür geht auf, nur so weit, dass ein Klappbrett hindurchpasst. Eli legt es auf die Schwelle und setzt sich drinnen auf den Boden. Draußen ist Platz für dich auf der Stufe. #sprecher:erzaehler
Kein Glas mehr dazwischen. Er sieht dich nicht an, nur das Brett. #sprecher:erzaehler
+ [Dich auf die Stufe setzen und spielen]
    Eli stellt die Figuren auf. Seine Hände sind schneller als sein Mut. #sprecher:erzaehler
    ~ beginnePartie("wegRivertonIronwood.eli")
    -> END
+ [„Morgen.“]
    Eli nickt. Das Brett lässt er auf der Schwelle liegen, als wollte er nicht, dass du es vergisst. #sprecher:erzaehler
    -> END

// Rückmeldung nach der Partie gegen Eli (begegnungen.json `danach`, Quest Schritt 3): Jeder Ausgang
// schließt das Abenteuer; Eli sagt sein erstes Wort laut.
=== waerterhaus_ende ===
{ausgangWegRivertonIronwoodEli == "" or ausgangWegRivertonIronwoodEli == "abgebrochen": -> waerterhaus_tuer}
~ bitteKlopfenFertig = true
{
- ausgangWegRivertonIronwoodEli == "sieg":
    Elis König liegt. Er stellt ihn wieder auf, ganz langsam, und sieht dich zum ersten Mal an. #sprecher:erzaehler
- ausgangWegRivertonIronwoodEli == "remis":
    Remis. Eli zählt die Figuren nach, als könnte eine fehlen. Dann sieht er dich zum ersten Mal an. #sprecher:erzaehler
- else:
    {endeWegRivertonIronwoodEli == "matt" or endeWegRivertonIronwoodEli == "aufgabe":Dein König liegt. Eli starrt darauf, als hätte er etwas kaputtgemacht.|Deine Zeit ist um. Eli starrt auf die Uhr, als hätte er etwas kaputtgemacht.} Dann sieht er dich zum ersten Mal an. #sprecher:erzaehler
}
„Noch eine“, sagt er. Laut. Es ist das erste Wort, das du von ihm hörst. #sprecher:erzaehler
Er gibt dir ein Stück Kreide vom Fensterbrett, abgegriffen und kurz. An die Scheibe schreibt er: „Für die Schiffer. Falls einer kommt und ich nicht da bin.“ #sprecher:erzaehler
~ gibFund("kreideFenster")
Auf dem Zettel an der Tür streicht er „Wirklich“ durch. #sprecher:erzaehler
~ schreibeTagebuch("bitteKlopfen")
-> END

=== waerterhaus_alltag ===
{~Am Fenster des Wärterhauses steht eine neue Stellung in Kreide. Darunter, in Elis Schrift: „Kahn?“|Auf dem Zettel an der Tür steht nur noch „Bitte klopfen.“ Das „Wirklich“ ist durchgestrichen.|Neben der Tür lehnt ein Klappbrett. Auf der Scheibe stehen zwei Spalten Züge, eine in einer fremden Schrift: Ein Schiffer ist durchgekommen.} #sprecher:erzaehler
-> END

=== aussicht_tal ===
Unter dir zieht der Kanal breit und langsam vorbei. #sprecher:erzaehler
Im Süden, hinter dem Dunst, liegt Ironwood. Von dort kommt ab und zu ein tiefes Fauchen. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ereignis „Die Brückenbauern“

=== kreide1 ===
// Schon gelöst: über kreidespringer_geloest, damit die Quest „Brückenbauern“ ihren ersten Schritt
// auch bekommt, wenn das Rätsel vor ihrem Beginn gelöst wurde (Chaos-Prüfung, 14.11.2026).
{gefundenKreide1:
    -> kreidespringer_geloest
}
// Befund des Autors 15 (9.12.2026): Der Springer liegt auf der anderen Kanalseite, gegenüber der Brücke.
Auf dem Kai, gegenüber der Brücke, ist ein Springer aus Kreide aufs Pflaster gezeichnet. Darunter, kleiner: #sprecher:erzaehler
„Weiß: König g1, Turm d1. Schwarz: König g8, Bauern f7, g7 und h7.“ #sprecher:erzaehler
„Weiß am Zug. Ein Zug, und es ist vorbei.“ #sprecher:erzaehler
„Der Zug ist das Wort.“ #sprecher:erzaehler
-> raten

= raten
* [Td8]
    -> kreidespringer_geloest
* [Td7]
    Der Turm steht schön auf der siebten Reihe. Aber er gibt nicht einmal Schach. #sprecher:erzaehler
    -> raten
* [Kf2]
    Der König geht spazieren. Ein Matt ist das nicht. #sprecher:erzaehler
    -> raten
* [Erst nachdenken]
    -> END

=== kreidespringer_geloest ===
{gefundenKreide1:
    Der Springer aus Kreide gegenüber der Brücke. Das Wort kennst du schon: Td8. #sprecher:erzaehler
    -> END
}
Td8. Der König steckt hinter seinen eigenen Bauern fest: Matt auf der Grundreihe. #sprecher:erzaehler
Das Wort ist „Td8“. #sprecher:erzaehler
Ganz unten ein kleiner Pfeil, daneben: „Raststätte“. #sprecher:erzaehler
~ gibFund("kreide1")
~ kreideTreffpunkte = kreideTreffpunkte + 1
-> END

=== brueckenbauern ===
{not amplatz: -> brueckenbauern_unterwegs}
{tageszeit == "abend" or tageszeit == "nacht": -> brueckenbauern_feierabend}
{gefundenKreide1 == false:
    // Spieltest P6 Akt 2 (8.12.2026): Nach der Nadel in Ironwood sind die Klapptische weggeräumt
    // (Fassung ohne-tische, orte.json); Dime spielt dann im Stehen.
    {nadelIronwood >= 1 and nadelDesertSprings < 1:Am Kai bei der Brücke steht ein Mann mit Schiebermütze. Die Klapptische hat er für den Winter weggeräumt, das Reden nicht.|Am Kai bei der Brücke stehen drei Klapptische. Ein Mann mit Schiebermütze redet, ohne Luft zu holen.} #sprecher:erzaehler
    Zehn Cent die Partie, drei Minuten, zwei Sekunden dazu, und die Eröffnung such ich aus. Aber erst das Wort. #sprecher:dime #stimmung:laechelt
    // Plausibilität Akt 2 (11.12.2026): Der Kreidespringer (kreide1) ist auf dem Pflaster gegenüber, nicht am Pfeiler.
    Das Wort steht da drüben auf dem Pflaster, wenn man richtig hinschaut. Die meisten schauen nicht richtig. #sprecher:dime #stimmung:laechelt
    -> END
}
{dimeSpielt and ausgangWegRivertonIronwoodDime != "":
    -> nach_der_partie
}
// Lektorat 19.11.2026: Nach „Nicht jetzt“ stellt er sich nicht noch einmal vor.
{dimeGetroffen:
    Da bist du ja wieder. {nadelIronwood >= 1 and nadelDesertSprings < 1:Die Uhr hab ich in der Tasche.|Die Uhr steht noch.} #sprecher:dime #stimmung:laechelt
    -> spielen
}
~ dimeGetroffen = true
„Td8“? Richtig. #sprecher:dime #stimmung:lacht
{nadelIronwood >= 1 and nadelDesertSprings < 1:Komm her.|Setz dich.} #sprecher:dime #stimmung:lacht
Ich bin Dime, wie die Münze, und ich verliere nie. #sprecher:dime #stimmung:lacht
Fast nie. Na gut, manchmal. Ich übertreibe gern. #sprecher:dime #stimmung:lacht
{gefundenSpurPM1:
    Über dem Kanal surrt die Drohne und dreht sich zu euch. #sprecher:erzaehler
- else:
    Über dem Kanal surrt etwas. Eine kleine Drohne steht in der Luft und dreht sich zu euch. #sprecher:erzaehler
}
Die da? Seit zwei Wochen. #sprecher:dime #stimmung:nachdenklich
Filmt jede Partie. Fragt keiner, wozu. #sprecher:dime #stimmung:nachdenklich
-> spielen

= spielen
+ [Spielen]
    Dime stellt die Uhr. Bevor du den ersten Zug machst, hat er schon drei Sätze gesagt. #sprecher:erzaehler
    ~ dimeSpielt = true
    ~ beginnePartie("wegRivertonIronwood.dime")
    -> END
+ [Nicht jetzt]
    Ich bin hier. Die Brücke auch. #sprecher:dime #stimmung:laechelt
    -> END

= nach_der_partie
~ dimeSpielt = false
// Münzen (regeln/muenzen.ts): der erste Sieg am Tag zehn, jeder weitere am selben Tag zwei; die
// Quest zahlt nach der ersten Partie einmal zwanzig dazu (quests.json brueckenbauern). Dime nennt
// keine Zahl, die nicht stimmt (Spieltest Akt 2: „sagen wir zwanzig“ bei +30).
{
- ausgangWegRivertonIronwoodDime == "sieg" and siegeWegRivertonIronwoodDime >= 3:
    Du schon wieder. „Ich verliere nie“, hab ich gesagt? Streich das. Bei dir verliere ich dauernd. #sprecher:dime #stimmung:lacht
- ausgangWegRivertonIronwoodDime == "sieg" and siegeWegRivertonIronwoodDime == 2:
    Schon wieder? Gut, dass eine Revanche nichts kostet. Sonst wäre ich bald pleite. #sprecher:dime #stimmung:lacht
- ausgangWegRivertonIronwoodDime == "sieg" and partienWegRivertonIronwoodDime == 1:
    Zehn Cent für den Sieg, zwanzig fürs Mitspielen. Dreißig! Und da sagen alle, ich übertreibe. #sprecher:dime #stimmung:lacht
- ausgangWegRivertonIronwoodDime == "sieg":
    Zehn Cent für dich. Ich würde ja zwanzig sagen, aber ich übertreibe immer, das ist mein Stil. #sprecher:dime #stimmung:lacht
- ausgangWegRivertonIronwoodDime == "remis":
    Fünf Cent für jeden. Ich schreib's an. #sprecher:dime #stimmung:laechelt
- partienWegRivertonIronwoodDime >= siegeWegRivertonIronwoodDime + 2:
    Schon wieder meine Münze. Aber du kommst näher, das hör ich am Brett. #sprecher:dime #stimmung:laechelt
- else:
    Aber du hast gespielt, und das zählt hier. Wer spielt, kennt den nächsten Springer. #sprecher:dime #stimmung:laechelt
}
Noch eine? #sprecher:dime #stimmung:laechelt
-> spielen

=== spur_pm1 ===
{gefundenSpurPM1:
    Die Drohne steht wieder über dem Wasser. Sie hat Geduld. #sprecher:erzaehler
    -> END
}
Über dem Kanal steht eine Drohne. Auf der Unterseite leuchtet ein Logo: Perfect Move. #sprecher:erzaehler
Sie dreht sich langsam zu Dime, als würde sie zuschauen. #sprecher:erzaehler
{ambroseDa():
    Wer so etwas baut, sitzt in einer großen Stadt. Dort, wo die großen Turniere sind. #sprecher:ambrose #stimmung:nachdenklich
}
~ gibFund("spurPM1")
~ spurenPM = spurenPM + 1
-> END

=== seite07 ===
{gefundenSeite07:
    Am Ufer liegt nur noch Kies. #sprecher:erzaehler
    -> END
}
Zwischen den Steinen am Kanalufer klemmt ein Blatt, trocken und sauber. #sprecher:erzaehler
Eine lose Seite mit einem einzigen Schachdiagramm. #sprecher:erzaehler
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Mit Bleistift darunter: „Ein Springer, zwei Ziele.“ #sprecher:erzaehler #brett:fund.seite07
~ gibFund("seite07")
~ buchseiten = buchseiten + 1
-> END

=== finch_laeufer_a ===
{gefundenFinchLaeuferA:
    Am Brückenfuß hängt nur noch der kleine Fink aus Blech. #sprecher:erzaehler
    -> END
}
Am Brückenfuß hängt ein kleiner Fink aus Blech. Darunter, im Spalt zwischen zwei Steinen, steckt ein weißer Läufer aus Buchsbaum. #sprecher:erzaehler
~ gibFund("finchLaeuferA")
~ finchFiguren = finchFiguren + 1
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt dale zu manchen Stunden
// woanders hin (Bank bei einer Birke am Kanal, nachts unter der Laterne an der Haltestelle);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== dale_unterwegs ===
{hierKarte == "wegRivertonIronwood.scheune": Mr. Dale steht in der Scheune beim Heu und kaut einen Halm.|{ablauf == "nacht": Mr. Dale sitzt unter der Laterne an der Haltestelle und kaut einen Halm, als wartete er auf einen Bus, der nicht mehr kommt.|Mr. Dale sitzt auf einer Bank bei einer Birke am Kanal und kaut einen Halm.}} #sprecher:erzaehler
{wetter == "schnee":Unter dem Schnee schläft das Beet. Im Frühjahr wächst es wieder, auch wenn ich nicht hinsehe.|Das Beet wächst auch, wenn ich nicht hinsehe. Sagt man.} #sprecher:dale #stimmung:nachdenklich
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt dime zu manchen Stunden
// woanders hin (Bank an der Haltestelle am Kanal);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== brueckenbauern_unterwegs ===
Dime sitzt auf der Bank an der Haltestelle am Kanal, die Schiebermütze tief in der Stirn, und redet mit einer Taube. #sprecher:erzaehler
{nadelIronwood >= 1 and nadelDesertSprings < 1:Die Tische sind weggeräumt. Ich nicht, ich rede noch.|Die Tische an der Brücke haben Feierabend. Ich nicht, ich rede noch.} #sprecher:dime #stimmung:lacht
-> END

=== brueckenbauern_feierabend ===
// Strenge Nachprüfung Akt 2 (8.12.2026): Der Auslöser unter der Brücke läuft auch, wenn Dime nach
// seinem Tagesablauf am Kanalweg sitzt (ab 18 Uhr). Dann ist er hier nicht.
Am Kai ist niemand. Abends sitzt Dime am Kanalweg und redet mit den Tauben. #sprecher:erzaehler
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
