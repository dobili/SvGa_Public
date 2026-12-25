VAR wetter = ""
// Ort: Mamas altes Zimmer im Reihenhaus von Oma Ruth, Elm Street, Ironwood (Akt 2).
// Figur: Oma Ruth. Gegenstände: Medaille, Partieformular von 2001 (Auslöser partieformular2001).
//
// Szene 39 der Story-Bibel, zweiter Teil (akt2.fotoGefunden): Oma Ruth öffnet Mamas Zimmer; das
// Foto von 2001 ist der Gegenstand der Hauptquest ironwood.mamasFinale (Wirkung in quests.json)
// und zugleich ein Fund fürs Album (gibFund). {held} zeigt es Mama zu Hause in der Küche
// (maple-falls-wohnzimmer.mama_foto, Roman Kapitel 27); danach spielt Mama in der Kantine.
// Im selben Besuch gibt Oma Ruth Mamas Turnierheft (Szene 39a, oma_ruth_heft; Roman, Kapitel 25).
// Einstiege wie in orte.json: oma_ruth, medaille, partieformular.

EXTERNAL gibFund(kennung)
EXTERNAL reise(karte, ausloeser)

VAR held = "Du"
VAR fotoGefunden = false
VAR medailleGesehen = false
VAR partieformular2001Gesehen = false
VAR turnierheftBekommen = false
VAR mamaFotoGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Ortstreue: die App setzt amplatz beim Ansprechen (regeln/ortstreue.ts).
VAR amplatz = true
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

=== oma_ruth ===
{not amplatz: -> oma_ruth_unterwegs}
// Kapitel 25 (Roman): Oma Ruth kennt {held}, zuletzt gesehen mit sechs (Mama meidet Ironwood;
// Entscheidung 17.11.2026, Dialogprüfung Akt 2); die Umarmung auf der Schwelle, dann Mamas Thema
// (Klangplan S36, `mama`), das am leeren Blatt nach vier Tönen abbricht. Das Heft gibt sie im
// selben Besuch (oma_ruth_heft); wer früher schon hier war, bekommt es beim nächsten Mal.
{fotoGefunden and not turnierheftBekommen: -> oma_ruth_heft}
{fotoGefunden and not mamaFotoGesehen:
    Der Abendbus fährt gleich. Zeig ihr das Foto. #sprecher:omaRuth #stimmung:laechelt
    -> oma_ruth_heft.heimfahrt
}
{fotoGefunden:
    {~Deine Mutter war das stillste Kind der Straße. Außer, wenn sie gewonnen hat.|Ich hab ihr Zimmer so gelassen, falls sie mal wieder schlafen will.|Du bist schon wieder gewachsen. Das gehört verboten.} #sprecher:omaRuth #stimmung:laechelt
    -> END
}
~ fotoGefunden = true
Die Frau, die dir aufmacht, ist klein und hat Mamas Kinn. #sprecher:erzaehler #gehe:omaRuth>held
Sie sieht dich an und sagt nichts. #sprecher:erzaehler #pause:2
Dann zieht sie dich an sich. Sie riecht nach Mamas altem Waschmittel, dem von früher. #sprecher:erzaehler #musik:mama
Als du das letzte Mal hier warst, warst du sechs. Und jetzt sieh dich an. #sprecher:omaRuth #stimmung:laechelt
Das gehört verboten. #sprecher:omaRuth #stimmung:laechelt
Sie macht Kakao und stellt Juno Fragen, als wäre Juno die Hauptperson. Juno beantwortet sie alle. #sprecher:erzaehler #gehe:omaRuth>4,4
// Spieltest Akt 2 (8.12.2026, Bündel G): Das Zimmer liegt neben der Küche (Szene ironwood-mamas-zimmer);
// Oma Ruth und {held} gehen hinüber, statt in der Küche vom Zimmer zu erzählen.
// Spieltest 0.3.181 (S5, Bericht Akt 2 Nr. 10 und 24): Oma Ruth sprach außer Bild und holte das Foto
// am Kleiderschrank aus der „Schreibtischschublade“; jetzt geht sie mit ihrer Zeile an den Schreibtisch.
Komm. Ich zeig dir was. #sprecher:omaRuth #stimmung:laechelt
Sie wird mir böse sein. Soll sie. #sprecher:omaRuth #stimmung:laechelt #gehe:omaRuth>11,10>nebenbei #schwenk:omaRuth
Mamas altes Zimmer, gleich neben der Küche. Von damals weißt du nur noch den Kakao, nicht diese Tür. #sprecher:erzaehler #gehe:held>10,10 #schwenk:held
Ein schmales Bett mit lila Decke, ein Schreibtisch, ein Kleiderschrank. Alles noch da. #sprecher:erzaehler
// Bild und Satz (Hauptchat, 23.12.2026): Das Bild zeigt das Foto gerahmt an der Wand, nicht in der Schublade.
Oma Ruth zeigt auf ein gerahmtes Foto an der Wand, dann nimmt sie es ab und gibt es dir: ein Mädchen, die Hände in den Ärmeln, über einem Brett. #sprecher:erzaehler #bild:foto2001
„Jugendmeisterschaft des Bundesstaats 2001. Finale. Laura M., Stahlwerker-Club Ironwood.“ #sprecher:erzaehler
~ gibFund("foto2001")
Sie sieht so sicher aus. #sprecher:erzaehler #bild:aus #pause
// Lektorat Akt 2 (17.11.2026): Das Formular ist damit gesehen; beim Ansehen danach kommt nur
// noch der kurze Satz, nicht dieselbe Beschreibung ein zweites Mal.
~ partieformular2001Gesehen = true
An der Wand hängt unter Glas ein Partieformular. Um den dreiunddreißigsten Zug ist ein Kreis, so fest gedrückt, dass das Papier fast durch ist. #sprecher:erzaehler #bild:partieformular2001
Sie hat es eingerahmt und nie wieder angesehen. #sprecher:omaRuth #stimmung:nachdenklich #bild:aus
Deine Mutter war das stillste Kind der Straße. Außer, wenn sie gewonnen hat. #sprecher:omaRuth #stimmung:laechelt
Dann hat man sie bis zum Werkstor gehört. #sprecher:omaRuth #stimmung:laechelt
Joe sagt, er hat in dreißig Jahren keine zweite gehabt. Dann kam das Finale. #sprecher:omaRuth #stimmung:nachdenklich
Sie hat etwas übersehen, einen Läufer. #sprecher:omaRuth #stimmung:nachdenklich
Sie kam nach Hause und trug den Koffer mit den Figuren in den Keller. #sprecher:omaRuth #stimmung:traurig
* [„Und Big Joe?“]
- Joe hat drei Tage gewartet, dann hat er geklingelt. Ich hab gesagt, sie will niemanden sehen. #sprecher:omaRuth #stimmung:bitter
Er dachte, er lässt ihr Zeit. Sie dachte, er ist enttäuscht. #sprecher:omaRuth #stimmung:nachdenklich
So sind fünfundzwanzig Jahre vergangen. Zwei Dickköpfe. #sprecher:omaRuth #stimmung:nachdenklich
Nimm das Foto mit. Zeig es ihr. #sprecher:omaRuth #stimmung:nachdenklich
-> oma_ruth_heft

// Szene 39a: Mamas Turnierheft (Gegenstand notizbuch, Quest ironwood.turnierheft gibt ihn).
=== oma_ruth_heft ===
~ turnierheftBekommen = true
Sie zieht die Schublade des Schreibtischs auf. Ein Heft, dick, blau, die Ecken abgestoßen. #sprecher:erzaehler
Jede Seite eine Partie. Datum, Gegner, Ergebnis. #sprecher:erzaehler #bild:blaues_heft
Darunter drei Sätze: „Was ich gelernt habe.“ #sprecher:erzaehler
„Nicht mit der Dame zuerst.“ #sprecher:erzaehler
„Wenn ich angreife, sehe ich nichts anderes. Aufpassen!!“ #sprecher:erzaehler
„Geduld ist kein Warten. Geduld ist Hinsehen.“ #sprecher:erzaehler
Die Schrift wird erwachsener. Die letzte beschriebene Seite: „Finale. 12. Mai 2001.“ Darunter die Überschrift. #sprecher:erzaehler
Und darunter nichts. Danach nur leere Seiten. #sprecher:erzaehler #musik:aus #szenenbild:omaRuthHeft
Mehr als die Hälfte des Hefts. #sprecher:erzaehler #pause:2
Sie hat es mir dagelassen. Ich glaube, sie wollte, dass jemand weiterschreibt. #sprecher:omaRuth #stimmung:nachdenklich
// Plausibilität Akt 2 (11.12.2026): Das Heft wurde nie übergeben, das Tagebuch führt es danach.
Sie legt es dir in die Hände. #sprecher:erzaehler #szenenbild:aus
Nimm es mit. Vielleicht schreibst du weiter. Oder sie. #sprecher:omaRuth #stimmung:laechelt
Draußen leuchtet der Himmel über dem Werk orange auf. Das Fauchen kommt einen Atemzug später. #sprecher:erzaehler #licht:ironwood #klang:hochofen
{not ambroseDa(): -> heimfahrt}
Drei Sätze nach jeder Partie. Deine Mutter war eine ordentliche Spielerin, {held}. #sprecher:ambrose #stimmung:still
Ich war das nie. Ich habe meine Niederlagen nicht aufgeschrieben. #sprecher:ambrose #stimmung:nachdenklich
Ich habe sie auswendig gelernt. #sprecher:ambrose #stimmung:nachdenklich
* [„Was macht man damit?“]
- Mit einem halb leeren Heft? Man schreibt hinein. #sprecher:ambrose #stimmung:laechelt
Was sonst. #sprecher:ambrose #stimmung:laechelt
-> heimfahrt

// Kapitel 27 beginnt zu Hause: Das Foto gehört auf den Küchentisch (maple-falls-wohnzimmer.mama_foto).
// Szenenbild (30.11.2026): der Abendbus vor dem Glühen des Werks, dann die Küche zu Hause.
= heimfahrt
* [Mit dem Abendbus nach Hause fahren]
    // Zeitbrücke (9.12.2026): Bis zum Abendbus vergeht der Tag im Werksmuseum (Bildfolge).
    Bis der Bus fährt, nimmt euch der alte Museumsführer mit in die Halle. In einer neuen Vitrine steht eine Grubenlampe, das Kärtchen davor ist noch leer. #sprecher:erzaehler #szenenbild:brueckeMuseumVitrine
    Juno steht lange vor der Dampfmaschine und schreibt nichts ins Tagebuch. Das ist bei ihr selten. #sprecher:erzaehler #szenenbild:brueckeMuseumHalle
    Der Abendbus rumpelt über die Landstraße. Über dem Werk glüht der Himmel noch lange orange. #sprecher:erzaehler #szenenbild:abendbusIronwood #uhr:abend
    ~ reise("mapleFalls.wohnzimmer", "haustuer")
    -> END
* [Noch bleiben]
    -> END

=== medaille ===
// Lektorat 19.11.2026: Vor der Begrüßung führt Oma Ruth erst herein (oma_ruth); vorher wäre die
// Beschreibung danach doppelt und die Führung ins Zimmer falsch.
{not fotoGefunden:
    Oma Ruth wartet in der Küche. Erst einmal hallo sagen. #sprecher:erzaehler #schwenk:omaRuth
    -> END
}
{medailleGesehen:
    Die Silbermedaille dreht sich langsam am Band, wenn du vorbeigehst. #sprecher:erzaehler
    -> END
}
~ medailleGesehen = true
An der Wand hängt eine Medaille an einem blauen Band. Silber. #sprecher:erzaehler
{ambroseDa():
    Silber. Eine Niederlage, die man aufhängt, ist eine mutige. #sprecher:ambrose #stimmung:laechelt
}
-> END

=== partieformular ===
{not fotoGefunden:
    Oma Ruth wartet in der Küche. Erst einmal hallo sagen. #sprecher:erzaehler #schwenk:omaRuth
    -> END
}
{partieformular2001Gesehen:
    Unter dem Glas der Kreis um den dreiunddreißigsten Zug. #sprecher:erzaehler
    -> END
}
~ partieformular2001Gesehen = true
Unter Glas ein Partieformular. Züge in zwei Spalten, in einer Schrift, die du kennst, nur runder, jünger. #sprecher:erzaehler #bild:partieformular2001
Um den dreiunddreißigsten Zug ist ein Kreis. So fest gedrückt, dass das Papier fast durch ist. #sprecher:erzaehler
-> END

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Nachmittags sitzt Oma Ruth auf einer Bank am
// Platz in der Sonne. Ihr erster Besuch mit dem Foto hält sie mit fest_wenn zu Hause.
=== oma_ruth_unterwegs ===
Oma Ruth sitzt {wetter == "schnee":dick eingepackt auf einer Bank|auf einer Bank in der Sonne} und strickt an etwas Grauem. #sprecher:erzaehler
Jeden Nachmittag eine Stunde hier. Drinnen ist es eng, hier nicht. Komm nachher vorbei, dann gibt es Kakao. #sprecher:omaRuth #stimmung:laechelt
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
