// Weg 9 von Crossroads nach Pinewood Camp: Karten „Schutzhütte“ und „Riesenbäume“ (Akt 4,
// Szene 94 der Story-Bibel, Abschnitt 29; Landschaft L2 Fernwanderweg, Weltbeschreibung 5.12, O3).
//
// Stationen (W4): Hüttenwirtin Greta mit Blindschach (Begegnung wegCrossroadsPinewood.blindschach,
// Gegner Ambrose; Buchbezug Kapitel 11, Varianten berechnen), Rätseltafel (Runde
// wegCrossroadsPinewood.tafel, Quest wegCrossroadsPinewood.tafelHuette), Rangerhaus mit
// Bärenspuren. Einstiege wie in orte.json: greta, zurueck_crossroads, tafel, rangerhaus. Die
// Ankunft im Camp erzählt pinewood-camp-aussen.ankunft_zu_fuss.
//
// Blindschach ist die erste gebaute Variante (Begegnungsfeld variante „blind“); sie zählt nie für
// Nadeln, Wertung oder die App. Ambrose ist der Gegner, weil er zwölf Jahre Fernpartien gespielt hat
// (Bibel Szene 94); Greta selbst hat kein Gegnerprofil.
// Variablen: wegCrossroadsPinewoodTafelBestanden und ausgangWegCrossroadsPinewoodBlindschach setzt
// die Hülle (R42); die übrigen setzt diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL beginneAufgaben(runde)
// Lebendschach auf der Lichtung (S4, inhalte/abenteuer/lebendschach.json, Eintrag „lichtung“).
EXTERNAL beginneLebendschach(kennung)
EXTERNAL gibFund(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreBlindschachOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR gretaLehre = false
VAR held = "Du"
VAR buchseiten = 0
VAR kreideTreffpunkte = 0
VAR wegCrossroadsPinewoodTafelBestanden = false
VAR ausgangWegCrossroadsPinewoodBlindschach = ""
VAR gretaGetroffen = false
VAR varianteBlindschachGelernt = false
VAR wegCrossroadsPinewoodLebendschachBestanden = false
VAR lebendschachGesehen = false
VAR lebendschachBelohnt = false
VAR kreide4Gefunden = false
VAR seite10Gefunden = false
VAR finchFiguren = 0
VAR finchDameGefunden = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Kapitel 54 (Roman): Ambrose sieht die Stellung der Fernpartie nicht mehr im Dunkeln.
VAR esIstStillGesagt = false
VAR baeumeGesehen = false
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegCrossroadsPinewoodTafelVersucht = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"
// Spieleabend bei Greta (14.12.2026): setzt die App beim Öffnen jedes Dialogs.
VAR spieleabendTag = false
VAR stunde = 12
VAR ablauf = "szene"

// ---------------------------------------------------------------- Greta und das Blindschach

=== greta ===
{not amplatz: -> greta_unterwegs}
{gretaLehre and lehrpartieGespielt: -> lehre_ambrose_danach}
{
- not gretaGetroffen: -> greta_erstes_treffen
- ausgangWegCrossroadsPinewoodBlindschach == "sieg" or ausgangWegCrossroadsPinewoodBlindschach == "remis" or ausgangWegCrossroadsPinewoodBlindschach == "niederlage": -> greta_nach_partie
- else: -> greta_angebot
}

=== greta_erstes_treffen ===
// Kapitel 54 (Roman): Blindschach auf der Bank; Ambrose sieht für {held}. Klang: nur Stimmen, die
// Züge sagen; Ambroses Thema ohne Begleitung.
~ gretaGetroffen = true
{not varianteBlindschachGelernt:
    ~ lehreBlindschachOffen = true
}
~ varianteBlindschachGelernt = true
Vor einer Hütte aus Stämmen steht eine Frau. Drinnen ruhen sich Wanderer aus. Sie haben kein Brett, aber sie spielen. #sprecher:erzaehler #musik:aus
Springer f3. #sprecher:greta #stimmung:nachdenklich
d5. #sprecher:erzaehler
Ein Mann ruft es aus der Hütte. #sprecher:erzaehler
{abschiedGesehen:
    Ein Brett ist nirgends zu sehen. #sprecher:erzaehler
- else:
    Wo ist das Brett? #sprecher:juno #stimmung:ueberrascht
}
Wer drei Wochen läuft, trägt kein Holz, das er nicht braucht. Das Brett ist da drin. #sprecher:greta #stimmung:laechelt
Sie tippt sich an die Stirn. #sprecher:erzaehler
Am ersten Tag sieht man nichts. Am dritten die Mitte. #sprecher:greta #stimmung:laechelt
Nach einer Woche alles. Greta. #sprecher:greta #stimmung:laechelt
Ich mach hier den Kaffee. #sprecher:greta #stimmung:laechelt
Sie lässt dich mitspielen. Nach sechs Zügen weißt du nicht mehr, wo dein Läufer steht. #sprecher:erzaehler #musik:blindschach
// Nach dem Abschied (abschiedGesehen) sieht Ambrose nicht mehr für {held}: {held} findet den Läufer selbst.
{abschiedGesehen:
    Du schließt die Augen und spielst die Züge im Kopf zurück. c4. #sprecher:erzaehler
    -> ansage
}
c4. Er steht auf c4. #sprecher:ambrose #stimmung:laechelt
Du hast ihn im dritten Zug dorthin gestellt. #sprecher:ambrose #stimmung:laechelt
Er hat die Augen geschlossen, die Hände auf dem Rücken. Sein Gesicht ist so ruhig, wie du es noch nie gesehen hast. #sprecher:erzaehler #musik:ambrose.still
Zwölf Jahre habe ich Partien in Briefen gespielt. Ich bin mit der Stellung aufgestanden und mit ihr zu Bett gegangen. #sprecher:ambrose #stimmung:friedlich
Und danach hatte ich nichts anderes mehr. Eine einzige Stellung, im Dunkeln. #sprecher:ambrose #stimmung:nachdenklich
* [„Das klingt furchtbar.“]
- Es war furchtbar. Aber es ist auch ein Zuhause. #sprecher:ambrose #stimmung:nachdenklich
Dieses Sehen ohne Augen. #sprecher:ambrose #stimmung:nachdenklich
Ich habe nicht gewusst, dass man es üben kann. Auf einem Wanderweg, zum Vergnügen. #sprecher:ambrose #stimmung:laechelt
Sag der Dame: Läufer schlägt f7, Schach. #sprecher:ambrose #stimmung:laechelt
-> ansage

= ansage
* [„Läufer schlägt f7, Schach.“]
- Greta macht die Augen auf. #sprecher:erzaehler
Der steht doch gar nicht … #sprecher:greta #stimmung:ueberrascht
Ihre Lippen bewegen sich. #sprecher:erzaehler
Doch. Der steht da. #sprecher:greta #stimmung:laechelt
Seit dem dritten Zug. Du siehst gut, für den ersten Tag. #sprecher:greta #stimmung:laechelt
{abschiedGesehen: -> greta_angebot}
* [„Ich hab einen Freund. Der sieht für mich.“]
- Dann halt ihn fest. Solche findet man nicht oft. #sprecher:greta #stimmung:laechelt
-> greta_angebot

=== greta_angebot ===
// Blindschach an der Hütte: gegen Ambrose bis zu seinem Abschied (Begegnung
// wegCrossroadsPinewood.blindschach), am Spieleabend gegen Greta und ihre Freunde
// (weg-crossroads-pinewood-blindabend.ink, Wunsch des Autors 14.12.2026). Spieleabend ist an geraden
// Spieltagen von 18 bis 23 Uhr (Dialogvariablen spieleabendTag und stunde, App); sonst bietet Greta an,
// bis dahin zu warten, und die Uhr springt auf 19 Uhr des nächsten Spieleabends.
~ temp spieleabend = spieleabendTag and stunde >= 18 and stunde < 23
{
- spieleabend:
    Spieleabend. Die anderen sitzen schon am Feuer. Such dir einen aus, oder spiel gegen mich. #sprecher:greta #stimmung:laechelt
- abschiedGesehen:
    Greta schenkt Kaffee ein. #sprecher:erzaehler
    Jeden zweiten Abend sitzen wir hier am Feuer und spielen blind. Komm dazu. #sprecher:greta #stimmung:laechelt
- else:
    Dein Freund spielt doch, oder? Setzt euch auf die Stufe. Ihr sagt die Züge, ich schreib mit. #sprecher:greta #stimmung:laechelt
}
+ {not abschiedGesehen} [Blindschach gegen Ambrose]
    Die Figuren verschwinden. Nur die Züge bleiben. #sprecher:erzaehler
    {lehreBlindschachOffen: -> lehre_ambrose}
    ~ beginnePartie("wegCrossroadsPinewood.blindschach")
    -> END
+ {spieleabend} [Blind gegen Greta spielen]
    Greta legt den Stift hin. Heute schreibt jemand anders mit. #sprecher:erzaehler
    {lehreBlindschachOffen: -> lehre_gretablind}
    ~ beginnePartie("wegCrossroadsPinewood.blindGreta")
    -> END
+ {not spieleabend} [„Ich warte bis zum Spieleabend.“]
    -> greta_warten
+ [„Nicht jetzt.“]
    Die Hütte steht seit hundert Jahren. Die läuft nicht weg. #sprecher:greta #stimmung:laechelt
    -> END

=== greta_warten ===
{
- spieleabendTag and stunde < 18:
    Du hilfst Greta beim Holzstapeln, bis die Sonne hinter den Bäumen verschwindet. #sprecher:erzaehler #uhr:19 #szenenbild:brueckeGretaHolz
- spieleabendTag:
    Du schläfst in der Hütte, wanderst am nächsten Tag ein Stück und bist am Abend darauf zurück. #sprecher:erzaehler #uhr:19+2 #szenenbild:brueckeGretaHolz
- else:
    Du schläfst in der Hütte. Den nächsten Tag hilfst du Greta beim Holzstapeln, bis es Abend wird. #sprecher:erzaehler #uhr:19+1 #szenenbild:brueckeGretaHolz
}
Am Feuer sitzen Gretas Freunde. Spieleabend. #sprecher:erzaehler #szenenbild:aus
-> END

=== greta_nach_partie ===
// Je nach Ausgang (Lektorat mittel-1, 19.11.2026: vorher Zufallssätze, auch nach einer Niederlage).
{ausgangWegCrossroadsPinewoodBlindschach:
- "sieg": Gewonnen, blind! Die Wanderer da reden nur noch von dir. #sprecher:greta #stimmung:froh
- "remis": Remis, blind. Das schaffen hier nicht viele. #sprecher:greta #stimmung:laechelt
- else:
    Verloren, aber du hast bis zum Ende angesagt. Das zählt mehr als der Punkt. #sprecher:greta #stimmung:laechelt
    Suppe? #sprecher:greta #stimmung:laechelt
}
{ausgangWegCrossroadsPinewoodBlindschach == "niederlage":
    {not abschiedGesehen:
        Verloren gegen einen, der seit Ewigkeiten kein Brett mehr sieht. Keine Schande. #sprecher:ambrose #stimmung:lacht
    }
}
+ {not abschiedGesehen} [Noch eine Partie blind]
    {lehreBlindschachOffen: -> lehre_ambrose}
    ~ beginnePartie("wegCrossroadsPinewood.blindschach")
    -> END
+ {abschiedGesehen or (spieleabendTag and stunde >= 18 and stunde < 23)} [„Spielst du blind gegen mich?“]
    -> greta_angebot
+ [„Ich wandere weiter.“]
    Gute Wanderung. Die Bären sind satt um diese Zeit – meistens. #sprecher:greta #stimmung:lacht
    -> END

// ---------------------------------------------------------------- Rätseltafel

=== tafel ===
{wegCrossroadsPinewoodTafelBestanden:
    Auf der Holztafel steht mit Kohle: „Gelöst. Weiter so, Wanderer.“ #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegCrossroadsPinewoodTafelVersucht: Auf der Tafel stehen noch deine Striche vom letzten Versuch. Ganz gelöst ist sie nicht. #sprecher:erzaehler}
Am Weg steht eine Holztafel: „Drei Stellungen. Erst rechnen, dann ziehen. Wie beim Wandern.“ #sprecher:erzaehler
{not abschiedGesehen:
    Zwei Züge im Voraus. Was antwortet er, was ziehe ich dann? #sprecher:ambrose #stimmung:nachdenklich
    Rechne es zu Ende, {held}. #sprecher:ambrose #stimmung:nachdenklich
}
+ [Die Aufgaben lösen]
    ~ beginneAufgaben("wegCrossroadsPinewood.tafel")
    -> END
+ [Weitergehen]
    -> END

// ---------------------------------------------------------------- Rangerhaus und Weg

=== rangerhaus ===
{not baeumeGesehen:
    ~ baeumeGesehen = true
    Die Bäume sind so dick, dass zehn Leute sie nicht umfassen. Die Rinde ist rot, weich und tief gefurcht. #sprecher:erzaehler #geraeusch:wald_tief #musik:wald.orgelpunkt
    {not abschiedGesehen:
        Diese sind älter. Älter als die in Cedar Creek, älter als ich, als das Land, als das Spiel. #sprecher:ambrose #stimmung:ueberrascht
        Ich nehme zurück, was ich damals gesagt habe. Die Zedern waren Kinder. #sprecher:ambrose #stimmung:lachtOhneSpott
    }
    -> END
}
{~Am Rangerhaus hängt ein Zettel: „Bärenspuren am Bach. Essen nicht offen lassen.“|Im Nebel zwischen den Riesenbäumen ist das Rangerhaus winzig wie eine Spielfigur.|Vor dem Rangerhaus ein Abdruck im Schlamm, so groß wie eine Pfanne.} #sprecher:erzaehler
-> END


=== zurueck_crossroads ===
Der Fernwanderweg führt zurück aus dem Wald, zur Kreuzung in der Prärie. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ereignis: Lebendschach
// Runde 6 (Dokument 15, 2.11): Ezra und die Pfadfinder aus Pinewood Camp üben auf dem Rasenbrett.
// Bis die Brettansicht mit der Lichtung gebaut ist (mittel-2), eine Aufgabenrunde. Quest
// wegCrossroadsPinewood.lebendschach; Lohn Fund fotoLebendschach.

=== ereignis_lebendschach ===
{lebendschachBelohnt: -> lebendschach_danach}
{wegCrossroadsPinewoodLebendschachBestanden: -> lebendschach_ende}
{lebendschachGesehen: -> lebendschach_angebot}
~ lebendschachGesehen = true
Auf der Lichtung ist ein Brett aus Rasen und Kies ausgelegt. Kinder in weißen und schwarzen Westen warten an den Rändern. #sprecher:erzaehler
Ezra, Betreuer im Camp. Unser schwarzer König liegt mit Fieber im Zelt. #sprecher:ezra #stimmung:laechelt
Du kommst wie gerufen. Spielst du ihn? Du musst nur gehen, wohin ich sage. #sprecher:ezra #stimmung:laechelt
-> lebendschach_angebot

=== lebendschach_angebot ===
Wir spielen eine echte Partie nach, London 1912. Ich sage beide Seiten an, und die Kinder ziehen, wenn sie ihren Zug hören. #sprecher:ezra #stimmung:laechelt
{not abschiedGesehen:
    Lasker gegen Thomas. Ich kenne sie. Lauf einfach, {held}. Es wird ein Spaziergang. #sprecher:ambrose #stimmung:laechelt
}
+ [„Ich spiele den König.“]
    -> lebendschach_beginn
+ [„Nicht jetzt.“]
    Wir üben bis zum Sommerfest. Du findest uns hier. #sprecher:ezra #stimmung:laechelt
    -> END

// Lebendschach auf der Lichtung (Befund 14 des Autors, 14.12.2026): Lasker gegen Thomas, London 1912,
// ab 11.Dxh7+. {held} ist der schwarze König und zieht viermal (Kxh7, Kh6, Kg5, Kf4); die Kinder
// ziehen selbst, Ezra sagt beide Seiten an (die App, lebendschach.json). Danach Szenenbilder bis
// 18.Kd2#. Stockfish: jede Stellung ab dem Start ist erzwungenes Matt.

=== lebendschach_beginn ===
Die Kinder stellen sich auf ihre Felder. Jemand setzt dir eine Krone aus Pappe auf. #sprecher:erzaehler
Weiß hat gerade lange überlegt. Ich sag dir nicht, was kommt. Schwarz, mach dich bereit. #sprecher:ezra #stimmung:lacht
~ beginneLebendschach("lichtung")
-> END

=== lebendschach_schlag_dame ===
Die weiße Dame verschränkt die Arme. „Ich hab mich geopfert! Freiwillig!“ #sprecher:erzaehler
Sie stapft vom Brett, und die anderen Weißen klatschen ihr hinterher. #sprecher:erzaehler
-> END

=== lebendschach_schlag_laeufer ===
Der schwarze Läufer setzt sich ins Gras. „Ich hab doch gar nichts gemacht!“ #sprecher:erzaehler
Genau deshalb, mein Lieber. #sprecher:ezra #stimmung:lacht
-> END

=== lebendschach_falsch ===
{~Halt, halt! Der König darf da nicht hin, da stündest du im Schach. Zurück auf dein Feld. #sprecher:ezra #stimmung:laechelt|Die Kinder lachen. Falsches Feld, Majestät. Hör auf meine Ansage. #sprecher:ezra #stimmung:lacht}
-> END

=== lebendschach_matt ===
~ wegCrossroadsPinewoodLebendschachBestanden = true
Weiß zieht weiter, Zug um Zug, und jeder Zug ist Schach. Du gehst, wohin Ezra zeigt. #sprecher:erzaehler
Ein Bauer tritt vor dir auf g3. Schach. Du weichst nach f3 aus, mitten zwischen die Weißen. #sprecher:erzaehler #szenenbild:lebendschachJagd
Der Läufer schneidet dir den Weg ab. Du stehst in der Ecke der Weißen, auf g2. #sprecher:erzaehler #szenenbild:lebendschachLaeufer
Der Turm, dann ein winziger Schritt des weißen Königs. Matt. #sprecher:erzaehler #szenenbild:lebendschachMatt
{not abschiedGesehen:
    Achtzehn Züge, und der schwarze König wird auf der weißen Grundreihe mattgesetzt. Lasker hätte sogar mit der Rochade mattsetzen können. #sprecher:ambrose #stimmung:lachtOhneSpott
}
-> lebendschach_ende

=== lebendschach_ende ===
~ lebendschachBelohnt = true
Die weißen Kinder reißen die Arme hoch. Die weiße Dame kommt vom Rand zurück und ruft: „Ohne mein Opfer kein Matt!“ #sprecher:erzaehler
Das war gut. Die Kinder wollen ein Foto mit dir. #sprecher:ezra #stimmung:froh
~ gibFund("fotoLebendschach")
-> END

=== lebendschach_danach ===
// Lektorat 19.11.2026: Ezra ist inzwischen im Camp; auf der Lichtung erzählen die Kinder.
{~Auf der Lichtung üben ein paar Kinder. Eins ruft: „Wann bist du wieder unser König?“|Der schwarze König ist wieder gesund und ruft: „Danke, dass du für mich eingesprungen bist!“|Ein Kind läuft durch die Reihen und ruft: „Sommerfest! Lebendschach für alle!“} #sprecher:erzaehler
-> END

=== seite10 ===
{seite10Gefunden:
    Hier lag die Seite. Zwischen den Wurzeln ist nichts mehr. #sprecher:erzaehler
    -> END
}
Zwischen den Wurzeln eines Mammutbaums steckt eine lose Seite mit einer gezeichneten Stellung. #sprecher:erzaehler
{not abschiedGesehen:
    Ein Blatt Papier an einem Baum, der älter ist als jedes Papier. #sprecher:ambrose #stimmung:nachdenklich
}
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Mit Bleistift darunter: „Der König ist viel zu weit weg. Oder doch nicht?“ #sprecher:erzaehler #brett:fund.seite10
~ seite10Gefunden = true
~ buchseiten = buchseiten + 1
~ gibFund("seite10")
-> END

// ---------------------------------------------------------------- Mammutbaum: Finchs Dame

=== finch_dame ===
{finchDameGefunden:
    In der Astgabel sitzt nur noch Moos. #sprecher:erzaehler
    -> END
}
In der Astgabel eines Mammutbaums, gerade in Reichweite, glänzt ein kleiner Fink aus Blech. Darunter steckt eine weiße Dame aus Buchsbaum. #sprecher:erzaehler
Unter ihrem Fuß ist ein Feld eingebrannt. #sprecher:erzaehler
{not abschiedGesehen:
    Die stärkste Figur, versteckt im ältesten Baum. Finch hatte Sinn für so etwas. #sprecher:ambrose #stimmung:laechelt
}
~ finchDameGefunden = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchDame")
-> END

// ---------------------------------------------------------------- Holzfällerhütte: Kreidespringer K4

=== kreide4 ===
{kreide4Gefunden:
    Der Kreidespringer auf der Steinplatte ist noch da. Jemand hat ihn nachgezogen. #sprecher:erzaehler
    -> END
}
Auf der Steinplatte vor der Holzfällerhütte ist ein Springer aus Kreide gemalt. Darunter, klein: „K4. Wer das Wort kennt, spielt mit.“ #sprecher:erzaehler
Ganz unten ein kleiner Pfeil, daneben: „Capital“. #sprecher:erzaehler
{not abschiedGesehen:
    Wieder dieser Springer. Er reist schneller als wir. #sprecher:ambrose #stimmung:laechelt
}
~ kreide4Gefunden = true
~ kreideTreffpunkte = kreideTreffpunkte + 1
~ gibFund("kreide4")
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== lebendschach_rueckmeldung ===
{wegCrossroadsPinewoodLebendschachBestanden: -> ereignis_lebendschach}
Die Kinder stehen ratlos auf dem Rasen, ein Bauer protestiert laut. #sprecher:erzaehler
Noch nicht zu Ende gespielt. Die Kinder wollen gleich noch mal! #sprecher:ezra #stimmung:lacht
Sag Bescheid, wenn du wieder König sein willst. #sprecher:ezra #stimmung:lacht
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt greta zu manchen Stunden
// woanders hin (Bank an der Feuerstelle);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== greta_unterwegs ===
{
- tageszeit == "morgen":
    Greta steht zwischen den Riesenbäumen und legt die Hand an eine Rinde, so dick wie eine Tür. #sprecher:erzaehler
    Jeden Morgen einmal hier. Die sind älter als jede Eröffnung. Ab acht bin ich bei den Hütten. #sprecher:greta #stimmung:laechelt
- else:
    {ablauf == "nacht": Greta sitzt noch auf der Bank an der Feuerstelle und stochert in der Glut. Die Wanderer schlafen schon.|Greta sitzt auf der Bank an der Feuerstelle, die Kaffeekanne neben sich, und stochert in der Glut.} #sprecher:erzaehler
    Setz dich. Ans Feuer setzt man sich, da wird nicht gestanden. #sprecher:greta #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_gretablind ===
Am ersten Tag sieht man nichts. Also erst eine zum Üben, ich mache es dir leicht. Sie zählt nicht. #sprecher:greta #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreBlindschachOffen = false
    ~ beginneLehrpartie("wegCrossroadsPinewood.blindGreta")
    -> END
+ [„Gleich richtig.“]
    ~ lehreBlindschachOffen = false
    ~ beginnePartie("wegCrossroadsPinewood.blindGreta")
    -> END

=== lehre_ambrose ===
Erst eine zum Lernen? Dann spiele ich wie an meinem ersten Tag, und sie zählt nicht. #sprecher:ambrose #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreBlindschachOffen = false
    ~ gretaLehre = true
    ~ beginneLehrpartie("wegCrossroadsPinewood.blindschach")
    -> END
+ [„Gleich richtig.“]
    ~ lehreBlindschachOffen = false
    ~ beginnePartie("wegCrossroadsPinewood.blindschach")
    -> END

=== lehre_ambrose_danach ===
~ gretaLehre = false
{lehrpartieAusgang:
- "sieg": Gewonnen. Siehst du, neue Regeln beißen nicht. #sprecher:ambrose #stimmung:froh
- "remis": Remis. Für den ersten Tag mit einer neuen Regel ist das viel. #sprecher:ambrose #stimmung:laechelt
- "abgebrochen":
    ~ lehreBlindschachOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:ambrose #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Schon genug? An meinem ersten Tag habe ich länger gebraucht, um das einzusehen.|Verloren. Beim Lernen darf man das, dafür ist die erste da.} #sprecher:ambrose #stimmung:nachdenklich
}
Jetzt aber richtig? #sprecher:ambrose #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("wegCrossroadsPinewood.blindschach")
    -> END
+ [„Nicht jetzt.“]
    -> END
