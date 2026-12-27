// Weg 10 vom Pinewood Camp nach Ghost Town: Karten „Canyonrand“ und „Staubstraße“ (Akt 4, Szene 97
// der Story-Bibel, Abschnitt 28 und 29; Landschaft L3 Echo Canyon).
//
// Stationen (W4): Kletterin Juniper mit Drei-Schach (Variante, noch ohne Technik: Juniper erklärt
// sie nur), Rätseltafel am Canyonrand (Runde wegPinewoodGhost.tafel, drei Aufgaben mit Schach).
// Einstiege wie in orte.json: juniper, zurueck_camp, tafel. Die Ankunft erzählt
// ghost-town-aussen.ankunft_zu_fuss.
//
// Variablen: wegPinewoodGhostTafelBestanden setzt die Hülle (R42), die übrigen setzt diese Datei.

EXTERNAL beginneAufgaben(runde)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreDreischachOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR wegPinewoodGhostTafelBestanden = false
VAR juniperGetroffen = false
VAR varianteDreischachGelernt = false
VAR echoKarabinerGegeben = false
VAR ausgangWegPinewoodGhostDreischach = ""
VAR endeWegPinewoodGhostDreischach = ""
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Zähl-Merker der Sammelstücke (Chaos-Prüfung, 14.11.2026): gesetzt erst zusammen mit dem
// Zähler und dem Fund, damit Abbrechen oder Neuladen kein Stück verliert.
VAR spurPM6Gezaehlt = false
VAR seite11Gezaehlt = false
VAR finchBauerEGezaehlt = false

// ---------------------------------------------------------------- Juniper am Canyonrand

=== juniper ===
{not amplatz: -> juniper_unterwegs}
{juniperGetroffen:
    {~Drei Schachs, drei Echos. Dann ist die Partie vorbei.|Das Seil hält. Das Brett auch.|Hinter der Staubstraße liegt Ghost Town. Niemand wohnt da, fast niemand.} #sprecher:juniper #stimmung:laechelt
    -> juniper_angebot
}
~ juniperGetroffen = true
{not varianteDreischachGelernt:
    ~ lehreDreischachOffen = true
}
~ varianteDreischachGelernt = true
Am Canyonrand steht eine Frau mit Kletterhelm und winkt. Unten auf einem Felsvorsprung steht ein Brett. #sprecher:erzaehler
Juniper. Wir Kletterer spielen hier Drei-Schach. #sprecher:juniper #stimmung:laechelt
Wer dreimal Schach gibt, gewinnt. #sprecher:juniper #stimmung:laechelt
Bei jedem Schach rufen wir laut. Wenn das dritte Echo verklungen ist, ist Schluss. #sprecher:juniper #stimmung:laechelt
Sie rufen sich die Züge zu und warten auf das Echo, bevor die Nächste zieht. Ein seltsames, schönes Spiel. #sprecher:erzaehler #geraeusch:canyonrand
{not abschiedGesehen:
    Aber Ambrose ist still geworden. Er sieht nach Osten, wo die Staubstraße verschwindet. #sprecher:erzaehler
}
-> juniper_angebot

// Drei-Schach wirklich spielen (Auftrag des Hauptchats, 26.11.2026; vorher erklärte Juniper nur).
=== juniper_angebot ===
Eine Partie? Das Brett steht unten am Vorsprung, das Echo ist umsonst. #sprecher:juniper #stimmung:laechelt
+ [„Spielen wir.“]
    {lehreDreischachOffen: -> lehre_juniper}
    ~ beginnePartie("wegPinewoodGhost.dreischach")
    -> END
+ [„Ein andermal.“]
    Ich häng hier noch eine Weile. #sprecher:juniper #stimmung:lacht
    -> END

=== juniper_dreischach_danach ===
{lehrpartieGespielt: -> lehre_juniper_danach}
{ausgangWegPinewoodGhostDreischach:
- "sieg":
    Drei Echos für dich! Das hört man bis Ghost Town. #sprecher:juniper #stimmung:froh
    {not echoKarabinerGegeben:
        ~ echoKarabinerGegeben = true
        Hier, mein alter Karabiner. Drei Kerben, für jedes Echo eine. #sprecher:juniper #stimmung:froh
        ~ gibFund("echoKarabiner")
    }
    -> juniper_angebot
- "remis":
    Kein drittes Echo, für keinen. Der Canyon ist enttäuscht. #sprecher:juniper #stimmung:laechelt
    -> juniper_angebot
- else:
    {endeWegPinewoodGhostDreischach == "variante":Mein drittes Echo. Dein König stand zu offen, da hallt jedes Schach doppelt.|Schon still? Für ein drittes Echo hat es gar nicht mehr gereicht.} #sprecher:juniper #stimmung:lacht
    -> juniper_angebot
}
-> END

// ---------------------------------------------------------------- Rätseltafel und Rückweg

=== tafel ===
{wegPinewoodGhostTafelBestanden:
    Auf der Tafel am Canyonrand steht in Kreide: „Gelöst. Echo!“ #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegPinewoodGhostTafelVersucht: Auf der Tafel stehen noch deine Striche vom letzten Versuch. Ganz gelöst ist sie nicht. #sprecher:erzaehler}
An einem Pfosten am Canyonrand hängt eine Tafel mit drei Diagrammen: „Ein Schach mit Folgen. Findest du es?“ #sprecher:erzaehler
+ [Die Aufgaben lösen]
    ~ beginneAufgaben("wegPinewoodGhost.tafel")
    -> END
+ [Weitergehen]
    -> END

=== zurueck_camp ===
Der Pfad führt zurück in den Wald, zum Pinewood Camp. #sprecher:erzaehler
-> END

// >>> Runde 6 (mittel-4)
VAR spurenPM = 0
VAR finchFiguren = 0
VAR buchseiten = 0
EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL gibFund(kennung)
VAR held = "Du"
VAR ambroseSprichtWieder = false
VAR tankstelleGesehen = false
VAR ausgangWegPinewoodGhostZ1 = ""
VAR z1Fertig = false
VAR z1Gesehen = false
VAR gefundenSpurPM6 = false
VAR gefundenSeite11 = false
VAR gefundenFinchBauerE = false
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegPinewoodGhostTafelVersucht = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"

// ---------------------------------------------------------------- Ereignis: Das Gespenst der Tankstelle (Dokument 15, 2.12)
// Akt 4. Draußen die verlassene Tankstelle, drinnen der Greifarm Z-1 (Innenraum wegPinewoodGhost.tankstelle).
// Buch und Bruch (begegnungen.json, wegPinewoodGhost.z1): Z-1 spielt die Hauptvariante des Italieners
// (Giuoco Pianissimo, 20 Halbzüge) in voller Stärke; weicht {held} ab, zittert der Arm und spielt auf Stufe 2.

=== ereignis_tankstelle ===
{tankstelleGesehen:
    Die alte Tankstelle. Auf dem Dach glänzt ein Solarpaneel, viel zu neu für das Blech darunter. #sprecher:erzaehler
    -> END
}
~ tankstelleGesehen = true
Eine verlassene Tankstelle, die Zapfsäulen voller Staub. Auf dem Dach glänzt ein nagelneues Solarpaneel. #sprecher:erzaehler
Von drinnen kommt ein Geräusch: klack. Pause – klack. #sprecher:erzaehler
// Plausibilität Nebenquests (11.12.2026): Die Quelle steht an der Tür; die Kinder vom Camp haben es hingeschrieben.
An der Tür der Tankstelle steht in Kreide: „Hier spielt nachts ein Gespenst Schach. Nicht stören! Die Kinder vom Pinewood Camp.“ #sprecher:erzaehler
{ambroseSprichtWieder:
    {not abschiedGesehen:
        Gespenster spielen nicht in Tankstellen. Ich muss es wissen. #sprecher:ambrose #stimmung:lacht
    }
}
-> END

=== greifarm ===
{
- z1Fertig:
    Z-1 hat die Figuren wieder aufgestellt. Auf dem kleinen Bildschirm steht: „Nächste Partie?“ #sprecher:erzaehler
    -> END
- ausgangWegPinewoodGhostZ1 != "" and ausgangWegPinewoodGhostZ1 != "abgebrochen": -> greifarm_ende
- z1Gesehen: -> greifarm_angebot
}
-> greifarm_start

=== greifarm_start ===
~ z1Gesehen = true
Vor einem Tisch mit Brett steht ein Greifarm mit dem Logo von Perfect Move. Ein Kabel führt hinauf zum Solarpaneel. #sprecher:erzaehler
Auf seinem kleinen Bildschirm leuchtet: „Prototyp Z-1. Bereit. Weiß beginnt.“ #sprecher:erzaehler
Darunter springt eine Uhr an: fünf Minuten für jede Seite, drei Sekunden je Zug. Eine Maschine wartet nicht gern. #sprecher:erzaehler
-> greifarm_angebot

=== greifarm_angebot ===
+ [Sich an den Tisch setzen.]
    Der Arm zuckt, dann setzt er einen Bauern nach e4. Klack. #sprecher:erzaehler
    ~ beginnePartie("wegPinewoodGhost.z1")
    -> END
+ [Lieber nicht.]
    Der Arm senkt sich wieder. Auf dem Bildschirm steht: „Warte.“ #sprecher:erzaehler
    -> END

=== greifarm_ende ===
{z1Fertig: -> END}
~ z1Fertig = true
Der Arm zittert, sobald die Eröffnung vorbei ist. Dann fällt ein Ersatzbauer aus Metall aus seinem Magazin und rollt vor deine Füße. #sprecher:erzaehler
„Danke für die Partie.“ #sprecher:greifarm #stimmung:neutral
~ gibFund("bauerZ1")
{ambroseSprichtWieder:
    {not abschiedGesehen:
        Eine Nähmaschine mit Ehrgeiz. Lass ihn spielen, er hat sonst niemanden. #sprecher:ambrose #stimmung:laechelt
    }
}
-> END

// ---------------------------------------------------------------- Funde und Ansehen

=== spur_pm6 ===
{spurPM6Gezaehlt:
    An der Tür klebt noch der Rest eines Etiketts. #sprecher:erzaehler
    -> END
}
An der Tür klebt ein Typenschild: „Prototyp Z-1, Testlabor Perfect Move. Nicht entfernen.“ Es ist schon halb abgelöst. #sprecher:erzaehler
~ spurPM6Gezaehlt = true
~ spurenPM = spurenPM + 1
~ gibFund("spurPM6")
-> END

=== seite11 ===
{seite11Gezaehlt:
    Im Ölwechsel-Graben liegt nur noch Staub. #sprecher:erzaehler
    -> END
}
Im alten Ölwechsel-Graben liegt eine lose Seite, kaum ölig und mit einem einzigen Schachdiagramm. #sprecher:erzaehler
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Mit Bleistift darunter: „Weiß hat alles entwickelt. Schwarz hat Bauern gezählt.“ #sprecher:erzaehler #brett:fund.seite11
~ seite11Gezaehlt = true
~ buchseiten = buchseiten + 1
~ gibFund("seite11")
-> END

=== finch_bauer_e ===
{finchBauerEGezaehlt:
    An der Aussicht ist nur noch das Finkenzeichen aus Blech. #sprecher:erzaehler
    -> END
}
Neben der Bank an der Aussicht hängt ein kleiner Fink aus Blech. Darunter, zwischen zwei Steinen, liegt ein weißer Bauer aus Buchsbaum. #sprecher:erzaehler
~ finchBauerEGezaehlt = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchBauerE")
-> END

=== kletterwand ===
Eine Kletterwand mit zwei Routen ragt über die Kante. Die Griffe sind bunt, die Seile frisch. #sprecher:erzaehler
-> END

=== wagen ===
Ein Autowrack, rot vom Rost und vom Sand. Im Handschuhfach liegt eine Straßenkarte von 1962. #sprecher:erzaehler
-> END
// <<< Runde 6 (mittel-4)

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt juniper zu manchen Stunden
// woanders hin (Bank am Canyonrand);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== juniper_unterwegs ===
{
- tageszeit == "morgen":
    Juniper steht an der Staubstraße zwischen Geröll und Kakteen und rollt ihr Seil auf. #sprecher:erzaehler
    Morgens zum Canyon laufen. Um neun bin ich am Rand. #sprecher:juniper #stimmung:lacht
- tageszeit == "tag":
    Juniper steht in der Tankstelle bei einem Hocker und trinkt eine Limo in einem Zug. #sprecher:erzaehler
    Mittag. Das Seil wartet am Canyonrand. #sprecher:juniper #stimmung:lacht
- else:
    Juniper sitzt auf einer Bank am Canyonrand, das Seil aufgerollt neben sich, und sieht in die Schlucht hinunter. #sprecher:erzaehler
    Feierabend für das Seil. Das Echo arbeitet weiter. #sprecher:juniper #stimmung:lacht
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_juniper ===
Beim ersten Mal klettern wir am Seil. Ich halte dich, und es zählt nicht. #sprecher:juniper #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreDreischachOffen = false
    ~ beginneLehrpartie("wegPinewoodGhost.dreischach")
    -> END
+ [„Gleich richtig.“]
    ~ lehreDreischachOffen = false
    ~ beginnePartie("wegPinewoodGhost.dreischach")
    -> END

=== lehre_juniper_danach ===
{lehrpartieAusgang:
- "sieg": Oben! Und ich musste das Seil kaum halten. #sprecher:juniper #stimmung:froh
- "remis": Remis am Seil. Keiner ist abgestürzt. #sprecher:juniper #stimmung:laechelt
- "abgebrochen":
    ~ lehreDreischachOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:juniper #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Schon wieder unten? Gut so. Man muss nicht jedes Mal bis nach oben.|Abgerutscht, aber das Seil hält. Achte auf deinen König, jedes Schach zählt.} #sprecher:juniper #stimmung:nachdenklich
}
Bereit für eine, die zählt? #sprecher:juniper #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("wegPinewoodGhost.dreischach")
    -> END
+ [„Nicht jetzt.“]
    -> END
