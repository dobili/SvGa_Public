// Weg 5 von Silicon Bay nach Port Delacroix: Karten „Fähre“ und „Deich“ (Akt 3, Szene 62 der
// Story-Bibel, Abschnitt 19.3).
//
// Stationen (W4): Rätseltafel im Salon (Runde wegSiliconDelacroix.tafel), Schiffskoch Mr. Ruiz als
// Straßengegner mit Uhr (Begegnung wegSiliconDelacroix.schiffskoch, Schnellschach 10 + 5, Sprüche
// erlaubt), Mr. Guidry am Deich mit einer Weisheit (Kapitel 5), Funde Flaschenpost und Muschel.
// Mama fährt mit (Helferin im Notzelt). Ambrose wird unruhig, je näher die Küste kommt.
// Einstiege wie in orte.json: schiffskoch, guidry, tafel, fund_flaschenpost,
// fund_muschel; seit Runde 6 auch kapitaen, ereignis_kapitaen, ladung, delfin, pumpenhaus, seite02,
// finch_turm_a und spur_pm3 (Dokument 15, 2.5: das Kapitänsproblem).
//
// Funde gibt gibFund; Ink merkt sie sich zusätzlich selbst.
// Runde 11 (13.11.2026): nach dem Roman (roman/akt3_teil2.md, Kapitel 35): Ambrose am Bug sagt nur
// noch die Zugnummer („Den, den sie gespielt hätte“), der Delfin, den er nicht sieht (Knoten
// delfin), am Deich die Kette und „Ich bin hier weggegangen“. Ambrose kommentiert die Funde nicht
// mehr (die Muschel nur vor dem Vorwurf, als Vorbereitung auf Claire). Klang: ambrose.verzerrt,
// delfin; „Nicht jetzt.“ statt „Später.“.
//
// Variablen: ausgangWegSiliconDelacroixSchiffskoch und wegSiliconDelacroixTafelBestanden setzt die
// Hülle (R42); „abgebrochen“ zählt wie nicht gespielt (R35).

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
EXTERNAL reise(karte, ausloeser)

VAR ankunftPortDelacroixGesehen = false
// Eingang der Fähre (Spieltest Akt 3, Bündel C): Mama begrüßt dich einmal an Bord.
VAR anBordGesehen = false
VAR bugGesehen = false
VAR kuesteInSicht = false
VAR tiefpunktGesehen = false
VAR ausgangWegSiliconDelacroixSchiffskoch = ""
VAR wegSiliconDelacroixTafelBestanden = false
VAR ruizGetroffen = false
VAR guidryGetroffen = false
VAR flaschenpostGefunden = false
VAR muschelGefunden = false
VAR kapitaenGetroffen = false
VAR kapitaensproblemBestanden = false
VAR kapitaensproblemGeloest = false
VAR angesehenLadung = false
VAR angesehenDelfin = false
VAR angesehenPumpenhaus = false
VAR seite02Gefunden = false
VAR finchTurmAGefunden = false
VAR spurPM3Gefunden = false
// Zähler der Sammelstränge (Dokument 15, Abschnitt 1), gemeinsam über alle Orte
VAR buchseiten = 0
VAR finchFiguren = 0
VAR spurenPM = 0
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegSiliconDelacroixTafelVersucht = false

// ---------------------------------------------------------------- Mr. Ruiz, der Schiffskoch

VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"
// Mama ist am Deich an Land gegangen, {held} fuhr zurück (Entscheidung des Autors, 22.12.2026).
VAR mamaVorausDelacroix = false
// Spieltest Akt 3 (Bündel C): Mama ist vor dir an Bord gegangen; ohne diesen Eingang stand sie
// plötzlich neben dir, ohne dass jemand sie erwähnt. Eingang der Karte, wenn noch nicht gesehen.
=== an_bord ===
~ anBordGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 25): Mama ist Begleiterin und steht schon neben dem Helden.
Die Fähre legt ab. Mama steht neben dir an der Reling. #sprecher:erzaehler
Zwei Tage auf dem Wasser. Ich hab seit Jahren keinen Urlaub gehabt, und jetzt fahr ich zur Arbeit. #sprecher:mutter #stimmung:laechelt
-> END

=== schiffskoch ===
{not amplatz: -> schiffskoch_unterwegs}
{
- not ruizGetroffen: -> ruiz_erstes_treffen
- ausgangWegSiliconDelacroixSchiffskoch == "" or ausgangWegSiliconDelacroixSchiffskoch == "abgebrochen": -> ruiz_angebot
- ausgangWegSiliconDelacroixSchiffskoch == "niederlage": -> ruiz_nach_niederlage
// „Remis halten“ (Regelwerk R13a): Ein Remis nach den Regeln (Patt, Wiederholung) ist das Ziel.
- ausgangWegSiliconDelacroixSchiffskoch == "remis": -> ruiz_nach_sieg
- else: -> ruiz_nach_sieg
}

=== ruiz_erstes_treffen ===
~ ruizGetroffen = true
In der Kombüse rührt ein Mann mit Kochmütze in einem Topf. Auf der Arbeitsplatte steht ein Brett zwischen Zwiebeln. #sprecher:erzaehler
Ruiz, Schiffskoch. Zwei Tage bis Port Delacroix, und keiner an Bord spielt mit mir. #sprecher:schiffskoch #stimmung:laechelt
// Lektorat 20.11.2026: Nach der Ankunft bleibt Mama im Notzelt; auf späteren Fahrten ist sie nicht an Bord.
// Spieltest Akt 3 (Fund 158): Mama setzt sich dazu und bleibt sichtbar, statt zum Kaffee zu gehen.
{mamaAnBord(): Mama lehnt sich neben dich an die Arbeitsplatte. #sprecher:erzaehler}
{mamaAnBord(): Spiel ruhig. Ich schau zu. #sprecher:mutter #stimmung:laechelt}
-> ruiz_angebot

=== ruiz_angebot ===
Zehn Minuten für jeden und fünf Sekunden dazu nach jedem Zug, solange die Suppe zieht. Ein Endspiel, du hast Schwarz und hältst es. #sprecher:schiffskoch #stimmung:laechelt
+ [„Abgemacht.“]
    ~ beginnePartie("wegSiliconDelacroix.schiffskoch")
    -> END
+ [„Nach dem Essen.“]
    Gute Antwort. Die Suppe ist wichtiger. #sprecher:schiffskoch #stimmung:laechelt
    -> END

=== ruiz_nach_sieg ===
Du spielst, wie ich koche: nicht zu schnell, nicht zu langsam. Noch eine? #sprecher:schiffskoch #stimmung:laechelt
+ [„Noch eine.“]
    ~ beginnePartie("wegSiliconDelacroix.schiffskoch")
    -> END
+ [„Nicht jetzt.“]
    -> END

=== ruiz_nach_niederlage ===
Angebrannt. Passiert. #sprecher:schiffskoch #stimmung:lacht
Noch einmal, solange das Meer ruhig ist? #sprecher:schiffskoch #stimmung:lacht
+ [„Revanche.“]
    ~ beginnePartie("wegSiliconDelacroix.schiffskoch")
    -> END
+ [„Nicht jetzt.“]
    -> END

// ---------------------------------------------------------------- Mr. Guidry am Deich

=== guidry ===
{not amplatz: -> guidry_unterwegs}
{guidryGetroffen:
    {~Jeder Sandsack zählt. Jeder Bauer auch.|Die Stadt steht wieder auf, langsam. Aber sie steht.} #sprecher:guidry #stimmung:nachdenklich
    -> END
}
~ guidryGetroffen = true
Am Deich stapeln Männer und Frauen in Gummistiefeln Sandsäcke. Einer richtet sich auf, die Hand im Kreuz. #sprecher:erzaehler
Jeder Sandsack hält den nächsten. Wie Bauern, die sich gegenseitig decken. #sprecher:guidry #stimmung:nachdenklich
Hinterher ist man immer klüger. #sprecher:guidry #stimmung:nachdenklich
-> END

// ---------------------------------------------------------------- Rätseltafel und Rückweg

=== tafel ===
{wegSiliconDelacroixTafelBestanden:
    Auf der Tafel im Salon hat jemand mit Kreide eine Möwe gemalt. Darunter: „Gelöst“. #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegSiliconDelacroixTafelVersucht: Auf der Tafel stehen noch deine Striche vom letzten Versuch. Ganz gelöst ist sie nicht. #sprecher:erzaehler}
Im Salon der Fähre hängt eine Tafel mit drei Diagrammen: „Wer die Bauern versteht, versteht das Spiel.“ #sprecher:erzaehler
+ [Die Aufgaben lösen]
    ~ beginneAufgaben("wegSiliconDelacroix.tafel")
    -> END
+ [Weiter an Deck]
    -> END

// ---------------------------------------------------------------- Funde

=== fund_flaschenpost ===
{flaschenpostGefunden:
    An der Reling glitzert nur noch Gischt. #sprecher:erzaehler
    -> END
}
~ flaschenpostGefunden = true
Zwischen zwei Rettungsringen klemmt eine Flasche mit einem gerollten Zettel darin. Darauf ein Schachdiagramm und „Wer findet den Zug?“. #sprecher:erzaehler
~ gibFund("flaschenpost")
-> END

=== fund_muschel ===
{muschelGefunden:
    Am Deich liegen nur noch Kiesel. #sprecher:erzaehler
    -> END
}
~ muschelGefunden = true
Am Fuß des Deichs liegt eine Muschel mit einem kleinen, runden Loch, wie für eine Kette gemacht. #sprecher:erzaehler
~ gibFund("muschelMitLoch")
{not tiefpunktGesehen: Meine Schwester sammelte solche. Sie fädelte sie auf und trug sie sonntags. #sprecher:ambrose #stimmung:fern}
-> END

// ---------------------------------------------------------------- Das Kapitänsproblem (Runde 6)
// Dokument 15, 2.5. Kapitän Amadou Fall hat das Brett von seinem Vorgänger geerbt. Die Runde
// wegSiliconDelacroix.kapitaensproblem setzt kapitaensproblemBestanden (Hülle, R42).

=== kapitaen ===
{
- kapitaensproblemGeloest: -> kapitaen_danach
- kapitaensproblemBestanden: -> kapitaen_horn
- not kapitaenGetroffen: -> kapitaen_erstes
- else: -> kapitaen_angebot
}

=== kapitaen_erstes ===
~ kapitaenGetroffen = true
Am Steuer steht ein Mann mit weißem Bart und weißer Mütze. Er nickt zur Wand der Kajüte. #sprecher:erzaehler
Fall, Amadou Fall. Du willst das Brett sehen. #sprecher:kapitaen #stimmung:laechelt
Alle wollen das Brett sehen. #sprecher:kapitaen #stimmung:laechelt
Mein Vorgänger hat es mir vererbt, mit drei Wörtern: Am Zug gewinnt. Seit dreißig Jahren hat es keiner gelöst. #sprecher:kapitaen #stimmung:nachdenklich
Drei Fahrgäste haben ihre Lösung auf Zettel geschrieben und an den Rahmen gesteckt. Alle drei falsch. #sprecher:kapitaen #stimmung:lacht
Wer es löst, darf einmal das Horn blasen. #sprecher:kapitaen #stimmung:lacht
-> kapitaen_angebot

=== kapitaen_angebot ===
+ [Die Zettel prüfen und das Brett lösen]
    ~ beginneAufgaben("wegSiliconDelacroix.kapitaensproblem")
    -> END
+ [„Wann legen wir an?“]
    -> kapitaen_anlegen
+ [„Zurück nach Silicon Bay, bitte.“]
    -> zurueck_fahrt
+ [„Nicht jetzt.“]
    Das Brett läuft nicht weg. Es hängt fest. #sprecher:kapitaen #stimmung:lacht
    -> END

=== kapitaen_horn ===
Dreißig Jahre. #sprecher:kapitaen #stimmung:nachdenklich
Er zeigt auf die Kordel über dem Steuer. #sprecher:erzaehler
Zieh. Kräftig. #sprecher:kapitaen #stimmung:laechelt
Ein tiefer Ton rollt über das Wasser. Auf einem Fischerboot in der Ferne winkt jemand zurück. #sprecher:erzaehler
~ gibFund("kapitaensmuetze")
Er zieht eine blaue Mütze aus der Manteltasche und setzt sie dir auf. #sprecher:erzaehler
Die gehört jetzt dir. Meine bleibt, wo sie ist. #sprecher:kapitaen #stimmung:laechelt
// Teil 85 (23.12.2026): Der Rahmen hängt vier Reihen über dem Steuer; der Kapitän geht hin. Zuletzt, weil
// die Zettel mit kapitaensproblemGeloest erst nach dem Gespräch verschwinden (Hauptchat).
Dann geht er zur Kajüte, nimmt die drei Zettel vom Rahmen und steckt sie in die Brusttasche. #sprecher:erzaehler #gehe:kapitaen>12,67 #schwenk:kapitaen
~ kapitaensproblemGeloest = true
-> END

=== kapitaen_danach ===
{~Das Horn hört man bis Port Delacroix. Jetzt wissen alle, dass jemand das Brett gelöst hat.|Mein Vorgänger hätte gelacht. Er hat immer gesagt, die Lösung sitzt irgendwann an Bord.|Neue Zettel gibt es nicht. Ich hänge nur noch das Brett auf und deinen Namen daneben.} #sprecher:kapitaen #stimmung:laechelt
+ [„Wann legen wir an?“]
    -> kapitaen_anlegen
+ [„Zurück nach Silicon Bay, bitte.“]
    -> zurueck_fahrt
+ [„Bis später.“]
    -> END

// Befund 14 des Autors (10.12.2026): Auf dem Schiff ist kein Bodenfleck mehr der Übergang. An Land geht
// es über den Kapitän oder „Ansehen“ an der Reling am Bug, zurück über ihn oder die Reling am Heck.
=== kapitaen_anlegen ===
Wenn du so weit bist. Ich fahre ein, sobald die Küste da ist. #sprecher:kapitaen #stimmung:laechelt
{not bugGesehen: -> bug_fahrt ->}
-> anlegen

=== reling_bug ===
{not bugGesehen: -> bug_fahrt ->}
Vorn liegt die Küste, flach und grün. Der Deich kommt näher. #sprecher:erzaehler #szenenbild:aus
+ [An Land gehen]
    -> anlegen
+ [Noch an Bord bleiben]
    -> END

=== anlegen ===
Die Gulf Star legt am Deich an. Die Rampe schlägt auf den Beton. #sprecher:erzaehler #szenenbild:aus
~ reise("wegSiliconDelacroix.deich", "zurueckFaehre")
-> END

=== reling_heck ===
{kuesteInSicht:
    Hinter dem Heck nur Wasser bis zum Horizont. Silicon Bay liegt zwei Tage zurück. #sprecher:erzaehler
- else:
    Hinter dem Heck liegt Silicon Bay, die Glastürme schon klein im Dunst. #sprecher:erzaehler
}
Zurück fährt die Gulf Star erst, wenn die Container mit der Hochwasserhilfe in Port Delacroix an Land sind. Das steht am Fahrplan an der Kajüte. #sprecher:erzaehler
+ [An Bord bleiben und mit zurückfahren]
    -> rueckfahrt
+ [Weiter an Deck]
    -> END

// Wunsch des Autors (11.12.2026): Ein Kapitän dreht nicht um, nur weil jemand an Bord zurück will.
// Die Gulf Star bringt erst die Hochwasserhilfe (Container auf dem Achterdeck) nach Port Delacroix;
// wer an Bord bleibt, fährt mit der nächsten Fahrt zurück (Zeitsprung, dann reise).
=== zurueck_fahrt ===
Umdrehen? Ich habe Hochwasserhilfe an Bord. Die Container auf dem Achterdeck warten in Port Delacroix auf jeden Sandsack. #sprecher:kapitaen #stimmung:nachdenklich
Erst legen wir am Deich an. Wer an Bord bleibt, fährt mit mir zurück, sobald entladen ist. #sprecher:kapitaen #stimmung:laechelt
+ [An Bord bleiben und mit zurückfahren]
    -> rueckfahrt
+ [„Dann bis Port Delacroix.“]
    -> END

=== rueckfahrt ===
{not bugGesehen: -> bug_fahrt ->}
{
- kuesteInSicht:
    Am Deich werden die Container entladen. Helfer in Gummistiefeln tragen Sandsäcke den Damm hinauf; du bleibst an Bord. #sprecher:erzaehler #uhr:abend #szenenbild:aus
    {mamaAnBord():
        ~ mamaVorausDelacroix = true
        Mama nimmt ihre Tasche und geht mit an Land. „Drüben am Deich brauchen sie mich. Komm nach, wenn du so weit bist.“ #sprecher:erzaehler
    }
}
In der Nacht legt die Gulf Star wieder ab. #sprecher:erzaehler #uhr:nacht #licht:nacht #figur:mutter:aus
Zwei Tage lang nur Wasser und flache Küste. #sprecher:erzaehler #uhr:morgen+2 #szenenbild:brueckeFaehreMorgen
Dann tauchen die Glastürme von Silicon Bay aus dem Dunst auf. #sprecher:erzaehler #szenenbild:aus
~ reise("siliconBay.hafen", "faehre")
-> END

=== ereignis_kapitaen ===
{kapitaensproblemGeloest:
    An der Wand der Kajüte hängt das Brett. Unter dem Rahmen steht mit Kreide: „Gelöst.“ #sprecher:erzaehler
    -> END
}
An der Wand der Kajüte hängt ein gerahmtes Brett. Drei Zettel stecken im Rahmen, jeder mit einem anderen ersten Zug. #sprecher:erzaehler
-> kapitaen

// ---------------------------------------------------------------- Ansehen auf Fähre und Deich

=== ladung ===
{angesehenLadung:
    Die Container stehen gut verzurrt. Hochwasserhilfe für Port Delacroix. #sprecher:erzaehler
    -> END
}
~ angesehenLadung = true
Auf dem Achterdeck stehen Container mit der Aufschrift „Hochwasserhilfe“. Einer ist offen: Sandsäcke, Decken, Konserven. #sprecher:erzaehler
-> END

=== delfin ===
{angesehenDelfin:
    Das Wasser ist ruhig. #sprecher:erzaehler
    {not abschiedGesehen and not ambroseSchweigt():
        Am Bug steht Ambrose und sieht nach vorn. #sprecher:erzaehler #geist:ambrose
    }
    -> END
}
~ angesehenDelfin = true
Neben dem Schiff springt ein Delfin, grau und glänzend, und ist wieder weg. #sprecher:erzaehler #klang:delfin
{mamaAnBord(): Mama schreit auf wie ein Kind. #sprecher:erzaehler}
{bugGesehen and (not abschiedGesehen and not ambroseSchweigt()):
    Du drehst dich nach Ambrose um. Er hat es nicht gesehen. #sprecher:erzaehler #geist:ambrose
    Er sieht nach vorn, auf die Küste. #sprecher:erzaehler
}
-> END

// Gutachten L3.5: Ambrose am Bug als Pflichtereignis beim Übergang auf den Deich (orte.json,
// weiterDeich); einmal.
=== bug ===
-> reling_bug

=== bug_fahrt ===
~ bugGesehen = true
Mama steht viel an der Reling. Ihr beide spielt auf Junos Reisebrett, das bei jedem Wellenschlag verrutscht – sie gewinnt öfter. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 26): der Held steht am Bugauslöser, Ambrose erscheint als Geist neben ihm.
Ambrose steht neben dir am Bug. Früher bedachte er deine Fehler mit einem Seufzen. #sprecher:erzaehler #musik:ambrose.verzerrt #geist:ambrose
Jetzt sagt er die Zugnummer. #sprecher:erzaehler
Zug vierzehn. #sprecher:ambrose #stimmung:nachdenklich
* [„Was war da?“]
- Der Läufer. Es gab einen besseren. #sprecher:ambrose #stimmung:nachdenklich
* [„Welchen?“]
- Den, den die Maschine gespielt hätte. #sprecher:ambrose #stimmung:fern
Er spricht von ZERO, als säße es mit am Brett. #sprecher:erzaehler #pause
// Spieltest Akt 3 (Bündel A): Die Fahrt dauert zwei Tage (Ruiz); die Uhr springt auf den dritten Morgen.
// Die Küste erscheint am Südrand der Karte (wf18KuesteFaehre, wenn kuesteInSicht), 9.12.2026.
~ kuesteInSicht = true
Am dritten Morgen kommt vorn die Küste als brauner Strich aus dem Dunst. #sprecher:erzaehler #uhr:morgen+2 #szenenbild:brueckeFaehreMorgen
->->

=== pumpenhaus ===
{angesehenPumpenhaus:
    Die Pumpe brummt. Das Wasser fließt dahin, wo es hingehört. #sprecher:erzaehler
    -> END
}
~ angesehenPumpenhaus = true
Im Pumpenhaus brummt eine alte Pumpe. An der Tür hängt ein Zettel: „Läuft. Bitte nicht treten.“ #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Sammelstränge (Dokument 15, Abschnitt 1)

=== seite02 ===
{seite02Gefunden:
    An der Reling flattert nichts mehr. #sprecher:erzaehler
    -> END
}
An der Reling hat sich ein Blatt Papier verfangen, nass von der Gischt. Darauf eine gezeichnete Stellung. #sprecher:erzaehler
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Mit Bleistift darunter: „Der Läufer auf b5 fragt, der Bauer auf a6 fragt zurück.“ #sprecher:erzaehler #brett:fund.seite02
~ seite02Gefunden = true
~ buchseiten = buchseiten + 1
~ gibFund("seite02")
-> END

=== finch_turm_a ===
{finchTurmAGefunden:
    Im Kasten liegen nur noch die Rettungsringe. #sprecher:erzaehler
    -> END
}
Am Kasten der Rettungsringe klebt ein kleiner Fink aus Blech. Hinter dem Deckel liegt ein weißer Turm aus Buchsbaum. #sprecher:erzaehler
Unter dem Turm ist ein Feld eingebrannt. #sprecher:erzaehler
~ finchTurmAGefunden = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchTurmA")
-> END

=== spur_pm3 ===
{spurPM3Gefunden:
    Der Messwagen steht verschlossen in der Marsch. #sprecher:erzaehler
    -> END
}
// Plausibilität (11.12.2026): Die Mappe lag ohne Grund im Gras; die Tür des Messwagens klemmt, der Wind hat sie herausgeweht.
Die Hecktür des weißen Messwagens klemmt halb offen und klappert im Wind. Davor im Gras liegt eine Mappe, herausgeweht. Auf dem Deckel: „Hochwasserhilfe: 40 Bildschirmtische, Nutzerdaten Port Delacroix“. #sprecher:erzaehler
~ spurPM3Gefunden = true
~ spurenPM = spurenPM + 1
~ gibFund("spurPM3")
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== kapitaen_rueckmeldung ===
{kapitaensproblemBestanden: -> ereignis_kapitaen}
Der Zettel stimmt nicht ganz. Das Horn bleibt stumm. #sprecher:kapitaen #stimmung:nachdenklich
Schau dir die drei Zettel noch einmal an. Das Brett hängt fest, es wartet. #sprecher:kapitaen #stimmung:lacht
-> END

// Lektorat 19.11.2026: Zwischen Tiefpunkt (Port Delacroix) und Céleste schweigt Ambrose auch hier;
// wer in dieser Zeit zurückkommt, hörte ihn sonst (wie regeln/abwesenheit.ts, ambroseSprichtJetzt).
=== function ambroseSchweigt() ===
~ return tiefpunktGesehen and not ambroseSprichtWieder and not versoehnungGesehen

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt guidry zu manchen Stunden
// woanders hin (Sitzreihe an Deck der Fähre);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== guidry_unterwegs ===
{
- tageszeit == "morgen" or tageszeit == "tag":
    Mr. Guidry steht in der Deichhütte am Tisch und trinkt Kaffee aus einer Blechtasse. #sprecher:erzaehler
    Erst Kaffee, dann Säcke. Die Säcke warten, der Kaffee nicht. #sprecher:guidry #stimmung:nachdenklich
- else:
    Mr. Guidry sitzt auf einer Sitzreihe an Deck, die Gummistiefel neben sich, und reibt sich das Kreuz. #sprecher:erzaehler
    Die Säcke liegen. Jetzt liege ich auch ein bisschen. #sprecher:guidry #stimmung:nachdenklich
}
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt schiffskoch zu manchen Stunden
// woanders hin (Sitzreihe vor dem Salon der Fähre);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== schiffskoch_unterwegs ===
{
- tageszeit == "tag":
    Mr. Ruiz steht am Steg am Deich, die Schürze noch umgebunden, und sieht aufs Wasser. #sprecher:erzaehler
    Pause. Zwanzig Minuten ohne Zwiebeln. #sprecher:schiffskoch #stimmung:laechelt
- else:
    Mr. Ruiz sitzt draußen auf einer Sitzreihe vor dem Salon, die Kochmütze neben sich, und isst seine eigene Suppe. #sprecher:erzaehler
    Die Kombüse ist zu. Die Suppe zieht über Nacht. #sprecher:schiffskoch #stimmung:laechelt
}
-> END

// Fährt Mama auf der Gulf Star mit (orte.json wegSiliconDelacroix.begleiter)?
=== function mamaAnBord() ===
~ return not ankunftPortDelacroixGesehen and not mamaVorausDelacroix
