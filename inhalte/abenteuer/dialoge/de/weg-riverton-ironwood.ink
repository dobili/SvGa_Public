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
// eine Sanduhr; Name und Bild der Karte sind noch nicht angeglichen (Gutachten L1, Rand).
// Variablen: wegRivertonIronwoodTafelBestanden setzt die Hülle (Langform, R42).

EXTERNAL beginneAufgaben(runde)
EXTERNAL beginnePartie(begegnung)
EXTERNAL gibFund(kennung)
EXTERNAL gibKarte(kennung)

VAR dimeGetroffen = false
VAR wegRivertonIronwoodTafelBestanden = false
VAR daleGetroffen = false
VAR zahnradGefunden = false
VAR nietenkopfGefunden = false
VAR zeitnotTrickErhalten = false
// Kapitel 24 (Roman): Noors Wandbild wächst mit der Nadel von Ironwood (Hülle setzt nadelIronwood);
// {held} spricht Ambrose erst nach dem Archiv aus, Kapitel 24 liegt danach.
VAR nadelIronwood = 0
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
VAR ablauf = "szene"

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
Die Umrisse haben Farbe bekommen. Unter dem Turm steht jetzt eine Werkbank, zwei Männer in Blaumann beugen sich darüber. #sprecher:erzaehler
Der Turm kriegt Ultramarin. Opa hätte gesagt: zu bunt. #sprecher:noor #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Rätseltafel

=== tafel ===
{wegRivertonIronwoodTafelBestanden:
    Unter dem Fahrplan steht in Kreide: „Gelöst. Der Bus kommt trotzdem nicht.“ #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegRivertonIronwoodTafelVersucht: Auf der Tafel stehen noch deine Striche vom letzten Versuch. Ganz gelöst ist sie nicht. #sprecher:erzaehler}
An einer Bushaltestelle ohne Bus hängt eine Rätseltafel aus Blech: „Was festgenagelt ist, kann nicht weg.“ #sprecher:erzaehler
{not abschiedGesehen:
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
    Am Zaun der leeren Fabrik sitzen Krähen. Sie sehen dir nach, als hätten sie hier das Sagen. #sprecher:erzaehler
    -> END
}
~ zahnradGefunden = true
Eine Fabrik aus rotem Stein, und niemand ist darin. Fenster ohne Glas. #sprecher:erzaehler
Aus dem Schornstein wächst ein Baum. #sprecher:erzaehler
Am Zaun liegt ein Zahnrad, so groß wie eine Hand. #sprecher:erzaehler
~ gibFund("zahnrad")
{not abschiedGesehen:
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
{abschiedGesehen:
    J. H. #sprecher:erzaehler #bild:aus
    Du weißt inzwischen, wessen Brücke das ist. #sprecher:erzaehler
    ->->
}
Ambrose sieht auf die Buchstaben. Sein Gesicht ist leer. #sprecher:erzaehler #bild:aus
Wie ein Zimmer, aus dem gerade jemand hinausgegangen ist. #sprecher:erzaehler
* [„Ambrose?“]
- Ein Brückenbauer. Es gibt viele. #sprecher:ambrose #stimmung:still
* [„Du hast gesagt, er war Brückenbauer. Aus dem Norden.“]
- Es gibt viele Brücken. #sprecher:ambrose #stimmung:still
Der Wind pfeift durch die Dreiecke. #sprecher:erzaehler #pause
Ambrose steht noch einen Augenblick am Geländer. Eine Hand ausgestreckt, dicht über dem Eisen, ohne es zu berühren. #sprecher:erzaehler
->->

// ---------------------------------------------------------------- Der Zeitnot-Trick

=== zeitnot_trick ===
{zeitnotTrickErhalten:
    Der Wind singt in den Trägern. Am Ende des Tals raucht ein Schornstein. #sprecher:erzaehler
    -> END
}
~ zeitnotTrickErhalten = true
Über das Tal läuft eine Brücke aus schwarzem Eisen, sehr alt und sehr schön, auf eine strenge Art. Lauter Dreiecke, jedes genau so groß wie das nächste. #sprecher:erzaehler #musik:aus #geraeusch:wind_traeger
Und Tausende Nieten, runde Köpfe in geraden Reihen. #sprecher:erzaehler
// Nach dem Abschied (abschiedGesehen) gibt es Ambroses Kaffeehaus-Trick und seine Karte nicht mehr
// (die Karte „Großes Maul“ schenkt auch Buck in Desert Springs); es bleibt der Fund an den Nieten.
{abschiedGesehen:
    {nietenkopfGefunden == false:
        -> jh ->
    }
    -> END
}
// Lektorat 27.11.2026: Nach den Nieten kennt Juno den Erbauer schon als „J. H.“.
{nietenkopfGefunden:Dieser J. H. Wer baut so etwas?|Wer baut so etwas?} #sprecher:juno #stimmung:ueberrascht
* [„Jemand, der nichts dem Zufall überlässt.“]
- Du weißt nicht, warum du das sagst. Ambrose ist sehr still. #sprecher:erzaehler #pause
Dann redet er von etwas ganz anderem, ein wenig zu schnell. #sprecher:erzaehler
Im Kaffeehaus gab es einen Trick. Man tat, als brenne die Kerze des Gegners schon herunter. #sprecher:ambrose #stimmung:laechelt
Man sah darauf. Man seufzte. #sprecher:ambrose #stimmung:laechelt
Er glaubte es, und er eilte. #sprecher:ambrose #stimmung:laechelt
* [„Ist das nicht Schummeln?“]
- Es ist Theater. Der Gegner sieht dieselbe Kerze wie du. #sprecher:ambrose #stimmung:laechelt
// Ambrose kann nichts anfassen (Karten als Sammelbilder, 3.12.2026): Er zeigt auf die Karte.
Er zeigt auf eine Karte, die zwischen zwei Trägern klemmt. Eine Sanduhr darauf, fast leer. #sprecher:erzaehler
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
Ein Meilenstein aus rotem Sandstein, halb im Gras: „Meile 0“. Von hier an zählt der Kanal. #sprecher:erzaehler
-> END

=== rast_kanal ===
Eine Bank am Schilf. Über dem Wasser stehen Libellen in der Luft, als hätten sie alle Zeit der Welt. #sprecher:erzaehler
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
Ein Häuschen mit vernagelter Tür. Auf dem Schild steht „Brückenwärter. Bitte klopfen.“ Niemand klopft hier mehr. #sprecher:erzaehler
-> END

=== aussicht_tal ===
Tief unten liegt der Kanal wie ein Strich. Am Ende des Tals stehen Schornsteine im Dunst. #sprecher:erzaehler
Aus einem kommt Rauch. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ereignis „Die Brückenbauern“

=== kreide1 ===
// Schon gelöst: über kreidespringer_geloest, damit die Quest „Brückenbauern“ ihren ersten Schritt
// auch bekommt, wenn das Rätsel vor ihrem Beginn gelöst wurde (Chaos-Prüfung, 14.11.2026).
{gefundenKreide1:
    -> kreidespringer_geloest
}
Am Brückenfuß ist ein Springer aus Kreide gezeichnet. Darunter, kleiner: #sprecher:erzaehler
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
    Der Springer aus Kreide am Brückenfuß. Das Wort kennst du schon: Td8. #sprecher:erzaehler
    -> END
}
Td8. Der König steckt hinter seinen eigenen Bauern fest: Matt auf der Grundreihe. #sprecher:erzaehler
Das Wort ist „Td8“. #sprecher:erzaehler
~ gibFund("kreide1")
~ kreideTreffpunkte = kreideTreffpunkte + 1
-> END

=== brueckenbauern ===
{not amplatz: -> brueckenbauern_unterwegs}
{gefundenKreide1 == false:
    Unter der Brücke stehen drei Klapptische. Ein Mann mit Schiebermütze redet, ohne Luft zu holen. #sprecher:erzaehler
    Zehn Cent die Partie, drei Minuten, zwei Sekunden dazu, und die Eröffnung such ich aus. Aber erst das Wort. #sprecher:dime #stimmung:laechelt
    Das Wort steht am Pfeiler, wenn man richtig hinschaut. Die meisten schauen nicht richtig. #sprecher:dime #stimmung:laechelt
    -> END
}
{ausgangWegRivertonIronwoodDime != "":
    -> nach_der_partie
}
// Lektorat 19.11.2026: Nach „Nicht jetzt“ stellt er sich nicht noch einmal vor.
{dimeGetroffen:
    Da bist du ja wieder. Die Uhr steht noch. #sprecher:dime #stimmung:laechelt
    -> spielen
}
~ dimeGetroffen = true
„Td8“? Richtig. #sprecher:dime #stimmung:lacht
Setz dich. Ich bin Dime, wie die Münze, und ich verliere nie. #sprecher:dime #stimmung:lacht
Fast nie. #sprecher:dime #stimmung:lacht
{gefundenSpurPM1:
    Über dem Kanal surrt die Drohne und dreht sich zum Tisch. #sprecher:erzaehler
- else:
    Über dem Kanal surrt etwas. Eine kleine Drohne steht in der Luft und dreht sich zum Tisch. #sprecher:erzaehler
}
Die da? Seit zwei Wochen. #sprecher:dime #stimmung:nachdenklich
Filmt jede Partie. Fragt keiner, wozu. #sprecher:dime #stimmung:nachdenklich
-> spielen

= spielen
+ [Spielen]
    Dime stellt die Uhr. Bevor du den ersten Zug machst, hat er schon drei Sätze gesagt. #sprecher:erzaehler
    ~ beginnePartie("wegRivertonIronwood.dime")
    -> END
+ [Nicht jetzt]
    Ich bin hier. Die Brücke auch. #sprecher:dime #stimmung:laechelt
    -> END

= nach_der_partie
{ausgangWegRivertonIronwoodDime:
- "sieg":
    Zehn Cent? Ach was, sagen wir zwanzig. #sprecher:dime #stimmung:lacht
    Ich übertreibe immer, das ist mein Stil. #sprecher:dime #stimmung:lacht
- "remis":
    Fünf Cent für jeden. Ich schreib's an. #sprecher:dime #stimmung:laechelt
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
Sie dreht sich langsam zu den Klapptischen, als würde sie zuschauen. #sprecher:erzaehler
~ gibFund("spurPM1")
~ spurenPM = spurenPM + 1
-> END

=== seite07 ===
{gefundenSeite07:
    Am Ufer liegt nur noch Kies. #sprecher:erzaehler
    -> END
}
Zwischen den Steinen am Kanalufer klemmt ein Blatt, trocken und sauber. #sprecher:erzaehler
Eine lose Seite voller Schachdiagramme. #sprecher:erzaehler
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
// woanders hin (Bank unter einer Pappel am Kanal, nachts unter der Laterne an der Haltestelle);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== dale_unterwegs ===
{ablauf == "nacht": Mr. Dale sitzt unter der Laterne an der Haltestelle und kaut einen Halm, als wartete er auf einen Bus, der nicht mehr kommt.|Mr. Dale sitzt auf einer Bank unter einer Pappel am Kanal und kaut einen Halm.} #sprecher:erzaehler
Das Beet wächst auch, wenn ich nicht hinsehe. Sagt man. #sprecher:dale #stimmung:nachdenklich
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt dime zu manchen Stunden
// woanders hin (Bank an der Haltestelle am Kanal);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== brueckenbauern_unterwegs ===
Dime sitzt auf der Bank an der Haltestelle am Kanal, die Schiebermütze in der Hand, und redet mit einer Taube. #sprecher:erzaehler
Die Tische unter der Brücke haben Feierabend. Ich nicht, ich rede noch. #sprecher:dime #stimmung:lacht
-> END
