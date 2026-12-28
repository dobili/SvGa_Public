// Erinnerung: Die letzte Kerze, 1866 (Akt 4, Szene 99 der Story-Bibel; Roman Kapitel 57; Ort
// erinnerungSiedlung, Sepia, Ambrose als Held). Das Zimmer über dem Laden mit der Rosentapete,
// Gideon der Schmied, eine Kerze, das Brett.
//
// Ambrose schreibt die letzten vier Züge der Fernpartie (37. Txd7 bis 40. Kxg3, Bibel Abschnitt 35)
// in den Brief. Weil die Fernpartie nicht in der Klassikersammlung steht, rät der Held die Züge als
// Wahl im Dialog; jeder falsche Tipp wird freundlich berichtigt. Keine Einzelheiten zum Sterben: die
// Kerze geht aus, Szenenwechsel (Stilregel 5.3).
// Einstiege wie in orte.json: postreiter, kerze, rueckkehr.
//
// Variablen: kerzeGesehen (für ghost-town-saloon.ink) und die Zählung setzt diese Datei.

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
VAR kerzeGesehen = false
VAR kerzeRichtig = 0

// Gideon (Figur erinnerungSiedlung.gideon) wartet unsichtbar an der Tür (orte.json: auftritt.wartet),
// tritt mit „In der Tür steht …“ in die Tür in der Südwand (6, 8) und geht mit den Stiefeln auf der
// Treppe wieder hinaus (wenn „nicht kerzeGesehen“; Szenenbeschreibung, Durchsicht 6.12.2026). Der Postreiter
// wartet unten und ist nicht zu sehen.
=== gideon ===
{kerzeGesehen:
    Gideon steht am Tisch und sieht auf das Brett. Er rührt die Figuren nicht an. #sprecher:erzaehler
    -> END
}
-> kerze

// Kapitel 57 (Roman): Erinnerung bei Kerzenlicht (Klangplan S72: nur Kerze, Atem, Feder;
// Ambroses Thema fehlt bis zum Königszug, dann ambrose.1866). {held} rät die vier Züge mit;
// jeder falsche Tipp wird freundlich berichtigt.
=== kerze ===
{kerzeGesehen:
    Die Kerze ist heruntergebrannt. Auf dem Tisch liegt kein Brief mehr. #sprecher:erzaehler
    -> END
}
~ kerzeRichtig = 0
Das Mondlicht wird gelb. Es ist eine Kerze, weit heruntergebrannt. #sprecher:erzaehler #erinnerung #musik:kerzenton #geraeusch:feder #stelle:held>2,3>liegt
Die Rosen an der Wand tanzen im Flackern. #sprecher:erzaehler
Meine Hände liegen auf einer Decke. Sie sind sehr dünn. #sprecher:ambrose #stimmung:jung
Es tut nichts weh. Das Fieber ist gerade fort, wie die Flut fortgeht. #sprecher:ambrose #stimmung:jung
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 1): Das Brett steht im Bild auf dem Tischchen hinter dem Stuhl, nicht auf dem Stuhl.
Neben dem Bett ein Stuhl, dahinter ein Tischchen mit dem Brett. Jemand hat die Fäden gelöst. #sprecher:erzaehler
Die Figuren stehen frei. #sprecher:erzaehler
Neben dem Brett ein aufgerissener Brief. Eine Zeile, senkrecht wie ein Zaun: „39. … Dame schlägt g3, Schach.“ #sprecher:erzaehler #bild:zettel_39
Er hat also gezogen. Sein Zug ist mir nachgereist, elf Tage durch den Schnee, bis in ein Zimmer mit Rosen. #sprecher:ambrose #stimmung:jung #bild:aus
Mister? #sprecher:gideon #stimmung:ueberrascht
In der Tür steht ein großer Mann mit Lederschurz und Armen wie Balken. Er trägt eine Schüssel, als wäre sie aus Glas. #sprecher:erzaehler #gehe:gideon>6,8
Gideon. Stell es hin. #sprecher:ambrose #stimmung:jung
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 2): Gideon blieb die ganze Erinnerung in der Tür; jetzt kommt er ans Bett (Stuhl und Tischchen daneben).
Komm her. Sieh. #sprecher:ambrose #stimmung:jung #gehe:gideon>3,5
Ich zeige dir, wie die Partie hierhergekommen ist. Nur die letzten Züge – rate mit. #sprecher:ambrose #stimmung:jung
-> zug37

=== zug37 ===
Der 37. Zug. Sein Turm steht auf d7. #sprecher:ambrose #stimmung:jung
Was habe ich gespielt? #sprecher:ambrose #stimmung:jung
* [37. Txd7]
    ~ kerzeRichtig = kerzeRichtig + 1
    Ja. Der Turm geht auf die siebte Reihe und holt alles dort ab. #sprecher:ambrose #stimmung:jung
* [37. Dc4+]
    Dann schlägt der Springer von a5 meine Dame. Ich nahm: 37. Txd7. #sprecher:ambrose #stimmung:jung
* [37. Dxa5]
    Der Springer ist gedeckt. Ich nahm: 37. Txd7. #sprecher:ambrose #stimmung:jung
- Seine Dame fährt in meine Stellung und nimmt einen Bauern. 37… Dxf2. #sprecher:ambrose #stimmung:jung
Grob, gierig, ganz unähnlich dem Mann, der sie führt. #sprecher:erzaehler
-> zug38

=== zug38 ===
Der 38. Zug. Meine Dame muss zurück zum König. #sprecher:ambrose #stimmung:jung
* [38. Da3]
    ~ kerzeRichtig = kerzeRichtig + 1
    Ja. Ein stilles Feld. #sprecher:ambrose #stimmung:jung
    Über a3 kommt sie nach g3. #sprecher:ambrose #stimmung:jung
* [38. Td8+]
    Dann schlägt der Springer von c6 den Turm. Ich zog: 38. Da3. #sprecher:ambrose #stimmung:jung
* [38. Dxc6]
    Zu gierig, der Springer von a5 schlägt zurück. Ich zog: 38. Da3. #sprecher:ambrose #stimmung:jung
- Sein Springer kommt herüber. 38… Sc4. #sprecher:erzaehler
Und jetzt? #sprecher:gideon #stimmung:nachdenklich
-> zug39

=== zug39 ===
Der 39. Zug. Jetzt gebe ich Schach, mit der Dame. #sprecher:ambrose #stimmung:jung
* [39. Dg3+]
    ~ kerzeRichtig = kerzeRichtig + 1
    Ja. Mit Schach. #sprecher:ambrose #stimmung:jung
* [39. Dxa7]
    Ein Bauer, aber der Springer von c6 schlägt die Dame. Ich zog: 39. Dg3+. #sprecher:ambrose #stimmung:jung
* [39. Td8+]
    Dann schlägt der Springer von c6 den Turm. Ich zog: 39. Dg3+. #sprecher:ambrose #stimmung:jung
- Dann nimmt er sie doch. #sprecher:gideon #stimmung:nachdenklich
Ja. Dann nimmt er sie. #sprecher:ambrose #stimmung:jung
Er tauscht immer, wenn er kann. Ich habe es trotzdem gespielt, weil es richtig war. #sprecher:ambrose #stimmung:jung
Zum ersten Mal in meinem Leben wollte ich nicht gewinnen, bevor es so weit war. #sprecher:ambrose #stimmung:jung
Auf dem Brett steht Hales Dame neben dem weißen König. 39… Dxg3+. #sprecher:erzaehler
-> zug40

=== zug40 ===
Und dann? #sprecher:gideon #stimmung:nachdenklich
Der 40. Zug. Mein letzter. #sprecher:ambrose #stimmung:jung #pause
* [40. Kxg3]
    ~ kerzeRichtig = kerzeRichtig + 1
    Der König schlägt zurück. #sprecher:ambrose #stimmung:jung
* [40. Kh1]
    Der König in die Ecke? Nein, er schlägt zurück: 40. Kxg3. #sprecher:ambrose #stimmung:jung
* [40. Kg1]
    Dann bleibt die Dame stehen. Der König schlägt zurück: 40. Kxg3. #sprecher:ambrose #stimmung:jung
- Der König? Der schlägt doch nicht. #sprecher:gideon #stimmung:ueberrascht
Der versteckt sich. #sprecher:gideon #stimmung:ueberrascht
Das habe ich auch immer gedacht. #sprecher:ambrose #stimmung:jung
Er ist schwer, unten mit Blei ausgegossen, das Kreuz auf der Krone ein bisschen schief. Ein Schritt nach vorn, aus der Ecke heraus, ins Freie. #sprecher:erzaehler #musik:ambrose.1866
Ein kleiner Zug. Der einzige, den es gab. #sprecher:ambrose #stimmung:jung
Jedes Kind hätte ihn gefunden. #sprecher:ambrose #stimmung:jung
-> letzter_brief

=== letzter_brief ===
Gideon hält das Blatt. Die Feder kratzt. #sprecher:erzaehler
Zweimal muss ich absetzen. #sprecher:ambrose #stimmung:jung
„40. König schlägt g3.“ #sprecher:erzaehler #pause
Darunter wollte ich schreiben, dass ich ihm verziehen habe. Irgendwann um den zwanzigsten Zug, ohne es zu merken. #sprecher:ambrose #stimmung:jung
Die Hand tut es nicht mehr. #sprecher:ambrose #stimmung:jung
Gib den Brief dem Postreiter, drüben im Saloon. Er soll ihn nach Norden bringen, dort wartet jemand. #sprecher:ambrose #stimmung:jung
Wer? #sprecher:gideon #stimmung:ueberrascht
Ein unerträglicher Mann. Der beste Gegner, den ich hatte. #sprecher:ambrose #stimmung:jung
Und das Brett, Mister? Wem soll ich es geben? #sprecher:gideon #stimmung:traurig
Meiner Schwester. Claire. #sprecher:ambrose #stimmung:jung
Die Adresse steht innen im Deckel. Und die Stellung rührt niemand an. #sprecher:ambrose #stimmung:jung
Er ist dran. #sprecher:ambrose #stimmung:jung
~ kerzeGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 3): Im Bild nur eine Tür, keine Treppe: die Treppe liegt hinter der Tür.
Hinter der Tür Stiefel auf der Treppe, schwer, Stufe um Stufe. Unten vor dem Haus ein Pferd. #sprecher:erzaehler #klang:stiefel_pferd #geraeusch:aus #gehe:gideon>rueckkehr
Hufe, die sich entfernen. #sprecher:erzaehler
Es ist still. Sehr schön still. #sprecher:erzaehler #musik:aus
Die Flamme wird klein. Sie wird blau. #sprecher:erzaehler
Sie geht aus. #sprecher:erzaehler #pause:2
-> END

=== rueckkehr ===
// Rückkehr ohne Musik ins leere Zimmer über dem Laden (Kapitel 57, Schluss).
{not kerzeGesehen:
    Die Kerze brennt noch. Du gehst zurück in die Nacht von Ghost Town. #sprecher:erzaehler #erinnerung:aus
    -> END
}
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 4 und Fall 8): Auf der Erinnerungskarte gibt es keine
// Begleiter. Der Übergang spielt diesen Dialog deshalb nach dem Wechsel im Laden (orte.json
// rueckkehr, nachher); dort erscheint Ambrose und geht ans vernagelte Fenster (6,1).
Mondlicht. Die Farben kehren zurück, und deine Hände sind deine – sie sind nass. #sprecher:erzaehler #erinnerung:aus #geist:ambrose
Ambrose geht ans Fenster und sieht durch die Ritzen zwischen den Brettern die Straße hinunter, nach Norden. #sprecher:erzaehler #gehe:ambrose>6,3 #szenenbild:zimmerObenMondAmbrose
* [„Er ist angekommen. Hale hat es aufgeschrieben.“]
- Ja. Gideon hat alles getan, worum ich ihn gebeten habe. #sprecher:ambrose #stimmung:still #szenenbild:aus
Er hat das Brett nach Maple Falls geschickt. Er hat einen Stein behauen. #sprecher:ambrose #stimmung:laechelt
Er hat einem Fremden drei Tage die Stirn gekühlt. #sprecher:ambrose #stimmung:laechelt
Hundertsechzig Jahre habe ich an Hale gedacht. Jeden Tag. #sprecher:ambrose #stimmung:nachdenklich
Und nicht ein einziges Mal an den Schmied. #sprecher:ambrose #stimmung:nachdenklich
Ich habe nicht auf den Falschen gewartet. Nur immer auf den einen, das ist ungerecht. #sprecher:ambrose #stimmung:friedlich
Morgen spielt ihr sie zu Ende, drüben im Saloon. Du und {rivalin:die junge Hale|der junge Hale}. #sprecher:ambrose #stimmung:friedlich
Ich sehe zu. Das ist schöner, als ich dachte. #sprecher:ambrose #stimmung:friedlich
-> END
