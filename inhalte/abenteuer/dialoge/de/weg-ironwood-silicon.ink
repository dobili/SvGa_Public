// Weg 4 von Ironwood nach Silicon Bay: Karten „Raststätte“ und „Glasbrücke“ (Akt 3, Szene 52 der
// Story-Bibel, Abschnitt 19.1). Der Bus hält an der Raststätte, den Rest geht {held} zu Fuß.
//
// Stationen (W4): Fernfahrerin Mrs. Kowalczyk mit einer Weisheit (Kapitel 1, Abschnitt 1.2),
// Rätseltafel am Kaffeeautomaten (Runde wegIronwoodSilicon.tafel, Quest
// wegIronwoodSilicon.tafelRaststaette), die Joggerin als Straßengegnerin mit Uhr 3 + 2 (Begegnung
// wegIronwoodSilicon.joggerin; immun gegen „Großes Maul“), Funde Werbe-Anstecker und Ohrstöpsel.
// Einstiege wie in orte.json: kowalczyk, joggerin, zurueck_ironwood, tafel, fund_anstecker,
// fund_ohrstoepsel. Die Ankunft in Silicon Bay erzählt silicon-bay-aussen.ankunft_zu_fuss.
// Wegsperre S16 (32_Wegsperren.md): das Testteam am Brückenkopf der Raststätte, Einstieg
// testteam_bruecke (drei Figuren); der Übergang weiterGlasbruecke springt aus glasbruecke dorthin.
//
// Runde 11 (13.11.2026): an den Roman angeglichen (roman/akt3_teil1.md, Kapitel 30): Mrs. Kowalczyk
// („Erst laden, dann fahren“), die Glasbrücke als Gegenstück zur Eisenbrücke, der Ohrstöpsel in der
// Mitte der Brücke. Klang nach 21_Klangplan.md (Akt 3). Keine Hinweise auf ein Buch (Entscheidung
// vom 13.11.2026).
//
// Variablen: ausgangWegIronwoodSiliconJoggerin und wegIronwoodSiliconTafelBestanden setzt die
// Hülle (R42), „abgebrochen“ zählt wie nicht gespielt (R35). Die Funde (Anstecker, Ohrstöpsel)
// gibt gibFund; Ink merkt sie sich zusätzlich selbst. ohrstoepselGefunden
// liest auch silicon-bay-serverraum.ink.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)

VAR tabletNachtGesehen = false
VAR aussageGesehen = false
VAR held = "Du"
VAR glasbrueckeGesehen = false
VAR buchseiten = 0
VAR finchFiguren = 0
VAR kreideTreffpunkte = 0
VAR spurenPM = 0
VAR wegIronwoodSiliconTafelBestanden = false
VAR ausgangWegIronwoodSiliconJoggerin = ""
VAR kowalczykGetroffen = false
VAR joggerinGetroffen = false
VAR ansteckerGefunden = false
VAR ohrstoepselGefunden = false
VAR wegIronwoodSiliconStreamBestanden = false
VAR ausgangWegIronwoodSiliconStream = ""
VAR streamGesehen = false
VAR streamBelohnt = false
VAR kreide2Gefunden = false
VAR finchBauerBGefunden = false
VAR seite04Gefunden = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Wegsperre S16: einladungGesehen setzt ironwood-aussen.ink, ankunftSiliconBayGesehen
// silicon-bay-aussen.ink, den Ausgang die Hülle (R42), testteamStand auch Weg 2; die übrigen
// setzt diese Datei.
VAR einladungGesehen = false
VAR ankunftSiliconBayGesehen = false
VAR ausgangWegIronwoodSiliconTestteam = ""
VAR testteamStand = 0
VAR testteamBrueckeGesehen = false
VAR testteamBrueckeDurch = false
VAR testteamBrueckeSpielt = false
VAR testteamBrueckeNiederlagen = 0
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegIronwoodSiliconTafelVersucht = false

// ---------------------------------------------------------------- Mrs. Kowalczyk

VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"
// Von der App gesetzt; die Morgenblöcke der Tagesabläufe beginnen um 5, „tageszeit“ heißt bis 6 noch „nacht“.
VAR stunde = 12
VAR ablauf = "szene"
// Ambroses Zeile an der Schranke der Raststätte kommt nur einmal (Urteil 172).
VAR verbotsschildAmbrose = false
=== kowalczyk ===
{not amplatz: -> kowalczyk_unterwegs}
{kowalczykGetroffen:
    {~In Silicon Bay parkt keiner. Da fährt alles von allein.|Erst die Figuren raus. Dann die Dame.|Ich fahr gleich weiter. Neun Stunden bis in die Berge.} #sprecher:kowalczyk #stimmung:laechelt
    -> END
}
~ kowalczykGetroffen = true
Eine Fernfahrerin mit Armen wie Big Joe steht auf dem Parkplatz und nickt zum Anschlagkasten mit den Fallen hinüber. #sprecher:erzaehler #schwenk:wsrTafel
Erst die Figuren raus. Dann die Dame. #sprecher:kowalczyk #stimmung:neutral #schwenk:held
Ich fahr seit dreißig Jahren. Erst laden, dann fahren – ist dasselbe. #sprecher:kowalczyk #stimmung:laechelt
Sie heißt Kowalczyk. Du fragst nicht, ob sie mit jemandem verwandt ist. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Rätseltafel

=== tafel ===
{wegIronwoodSiliconTafelBestanden:
    Im Anschlagkasten steht in Filzstift: „Gelöst. Kaffee ist trotzdem kaputt.“ #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegIronwoodSiliconTafelVersucht: Auf der Tafel stehen noch deine Striche vom letzten Versuch. Ganz gelöst ist sie nicht. #sprecher:erzaehler}
Am Parkplatz steht ein Anschlagkasten. Zwischen den Zetteln hängen Schachaufgaben wie am Ortsausgang von Maple Falls: „Wer hier hängt, verliert.“ #sprecher:erzaehler
+ [Die Aufgaben lösen]
    ~ beginneAufgaben("wegIronwoodSilicon.tafel")
    -> END
* [Weitergehen]
    -> END

// ---------------------------------------------------------------- Die Joggerin

=== joggerin ===
{
- not joggerinGetroffen: -> joggerin_erstes_treffen
- ausgangWegIronwoodSiliconJoggerin == "" or ausgangWegIronwoodSiliconJoggerin == "abgebrochen": -> joggerin_angebot
- ausgangWegIronwoodSiliconJoggerin == "remis": -> joggerin_nach_remis
- ausgangWegIronwoodSiliconJoggerin == "niederlage": -> joggerin_nach_niederlage
- else: -> joggerin_nach_sieg
}

=== joggerin_erstes_treffen ===
~ joggerinGetroffen = true
Auf der Glasbrücke läuft eine Frau auf der Stelle. Ihre Uhr piept ohne Pause, ihr Blick fällt auf das Brett unter deinem Arm. #sprecher:erzaehler
Schach? Klar. #sprecher:joggerin #stimmung:laechelt
Drei Minuten, plus zwei Sekunden je Zug. Mein Puls bleibt oben. #sprecher:joggerin #stimmung:laechelt
// Lektorat 20.11.2026: Nach der Abreise (tabletNachtGesehen) ist Juno nicht mehr dabei.
{not tabletNachtGesehen: Sie ist schneller. Du bist schlauer, vielleicht. #sprecher:juno #stimmung:lacht}
-> joggerin_angebot

=== joggerin_angebot ===
Eine Stellung, sieben Züge, die Uhr läuft. Bereit? #sprecher:joggerin #stimmung:laechelt
{(not abschiedGesehen and not ambroseSchweigt()):
    Sie zieht im Laufschritt, {held}. Du darfst gehen. #sprecher:ambrose #stimmung:nachdenklich
}
+ [„Los.“]
    ~ beginnePartie("wegIronwoodSilicon.joggerin")
    -> END
* [„Nicht jetzt.“]
    Ich lauf noch zwei Runden. #sprecher:joggerin #stimmung:laechelt
    -> END

=== joggerin_nach_niederlage ===
Puls bei hundertsechzig, Partie gewonnen. Guter Tag. #sprecher:joggerin #stimmung:lacht
{(not abschiedGesehen and not ambroseSchweigt()):
    Sie hat schneller gezogen, nicht besser. Noch einmal, und diesmal in deinem Takt. #sprecher:ambrose #stimmung:nachdenklich
}
+ [„Noch einmal.“]
    ~ beginnePartie("wegIronwoodSilicon.joggerin")
    -> END
* [„Nicht jetzt.“]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in joggerin_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== joggerin_nach_remis ===
Remis. Gleicher Puls, gleiche Zeit – noch eine Runde? #sprecher:joggerin #stimmung:laechelt
+ [„Noch einmal.“]
    ~ beginnePartie("wegIronwoodSilicon.joggerin")
    -> END
* [„Nicht jetzt.“]
    -> END

=== joggerin_nach_sieg ===
{~Mein Puls sagt Pause. Dein Brett sagt Sieg.|Nächstes Mal lauf ich vorher weniger.|Meine Uhr sagt, ich soll mich ausruhen. Deine sagt, du hast gewonnen.} #sprecher:joggerin #stimmung:laechelt
+ [„Noch eine Runde?“]
    ~ beginnePartie("wegIronwoodSilicon.joggerin")
    -> END
+ [„Bis bald.“]
    -> END

// ---------------------------------------------------------------- Rückweg

=== zurueck_ironwood ===
An der Raststätte wartet der Bus zurück nach Ironwood. Der Fahrer winkt. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Funde

=== fund_anstecker ===
{ansteckerGefunden:
    Hier lag der Anstecker. Jetzt nur noch Kaffeeflecken. #sprecher:erzaehler
    -> END
}
~ ansteckerGefunden = true
~ gibFund("anstecker")
Auf dem Boden glänzt ein Anstecker: „ZERO – Spiel wie die Zukunft.“ #sprecher:erzaehler
{tabletNachtGesehen:
    Gratis. Natürlich, denkst du. #sprecher:erzaehler
- else:
    Gratis. Natürlich. #sprecher:juno #stimmung:laechelt
}
-> END

=== fund_ohrstoepsel ===
// Kapitel 30: Der Stöpsel liegt in der Mitte der Brücke; der Held steckt ihn ein, ohne zu wissen,
// warum. Ambrose sagt nichts dazu (er freut sich auf die Stadt).
{ohrstoepselGefunden:
    Auf dem Glas ist nichts mehr. Unter dir fließen die Lichter der Autobahn. #sprecher:erzaehler
    -> END
}
Unter einer Bank auf der Brücke liegt etwas auf dem Glas. Klein, hautfarben, wie ein Kieselstein, ein Ohrstöpsel. #sprecher:erzaehler
Er ist schwerer, als er sein sollte. An einer Seite ist ein winziges Loch, darin glänzt etwas Metallenes. #sprecher:erzaehler
{
- aussageGesehen:
    Seit Novas Aussage weißt du, was das ist. Dieser hier spricht mit niemandem mehr. #sprecher:erzaehler
- tabletNachtGesehen:
    Hat jemand verloren, denkst du. #sprecher:erzaehler
- else:
    Hat jemand verloren. #sprecher:juno #stimmung:nachdenklich
}
~ gibFund("ohrstoepsel")
~ ohrstoepselGefunden = true
~ spurenPM = spurenPM + 1
~ gibFund("spurPM2")
Du steckst ihn ein. Du hast dir angewöhnt, Dinge einzustecken. #sprecher:erzaehler
-> END

// Kapitel 30: die Glasbrücke als Gegenstück zur Eisenbrücke. Läuft beim Übergang vom Rastplatz
// auf die Brücke (orte.json, weiterGlasbruecke); ab dem zweiten Mal nur ein Satz.
=== glasbruecke ===
// Wegsperre S16: Solange die Truppe am Brückenkopf steht und nicht durchgelassen hat, führt der
// Übergang ins Gespräch mit ihr (orte.json, `wenn` am Übergang mit derselben Bedingung).
{einladungGesehen and not testteamBrueckeDurch and not ankunftSiliconBayGesehen: -> testteam_bruecke}
{glasbrueckeGesehen:
    // Spieltest 9.12.2026 (streng-0175-akt3, Nr. 1 und 2): Der Held steht über das Ankunftsfeld 72,11 der Szene (zurueckRaststaette) mitten auf dem Glasdeck, nicht mehr über #stelle (10.12.2026).
    Glas unter den Schuhen. Zwölf Meter tiefer die Autobahn, ein Fluss aus weißen und roten Lichtern. #sprecher:erzaehler
    -> END
}
~ glasbrueckeGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 1 und 2): Ankunftsfeld 72,11 auf dem Glasdeck steht in der Szene (vorher 92,19 im Baum).
Die Brücke ist aus Glas. Der Boden, das Geländer, alles. #sprecher:erzaehler
Zwölf Meter tiefer fließen die Lichter der Autobahn. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 3): Juno folgt als Begleiterin ein Feld neben dem Helden, sie hält sich nicht fest.
Juno geht dicht neben dir, auf Zehenspitzen. #sprecher:erzaehler
Woher weißt du, dass das trägt? #sprecher:juno #stimmung:ueberrascht
* [„Das trägt.“]
* [„Ich weiß es nicht.“]
- Du denkst an eine andere Brücke, aus rostrotem Eisen, mit Tausenden von Nieten, jede signiert. An der hast du nicht gezweifelt. #sprecher:erzaehler
// Hauptweg (S1, 11.12.2026): Am Ende der Brücke sieht man das Ziel; Juno kennt es aus der Einladung.
Am anderen Ende stehen die Glastürme von Silicon Bay. Juno zeigt hinüber. „Die Akademie aus der Einladung. Irgendwo da drin.“ #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ereignis: Live auf der Glasbrücke
// Runde 6 (Dokument 15, 2.4): Kiki Blitz streamt auf der Aussichtsplattform. Bis die Partie mit
// Kandidatenwahl gebaut ist (mittel-2), spielt {held} eine Aufgabenrunde zu Fallen (Kapitel 4).
// Quest wegIronwoodSilicon.stream; Lohn Fund fotoLive. Spur P2 kommt mit dem Ohrstöpsel.

=== kiki ===
{not amplatz: -> kiki_unterwegs}
-> ereignis_stream

=== ereignis_stream ===
{streamBelohnt: -> stream_danach}
{ausgangWegIronwoodSiliconStream == "sieg" or ausgangWegIronwoodSiliconStream == "remis" or ausgangWegIronwoodSiliconStream == "niederlage": -> stream_ende}
{wegIronwoodSiliconStreamBestanden: -> stream_partie}
{streamGesehen: -> stream_angebot}
~ streamGesehen = true
Auf der Aussichtsplattform steht ein Ringlicht, daneben ein Klapptisch mit Laptop. Eine junge Frau mit rosa Haaren und Kopfhörern spricht in eine Kamera. #sprecher:erzaehler
Achtzigtausend Leute schauen zu, und da kommt jemand über die Brücke! #sprecher:kiki #stimmung:froh
Kiki Blitz. Ich spiele live, und heute wählt der Chat meine Züge. #sprecher:kiki #stimmung:laechelt
Drei Vorschläge, einer davon ist Unsinn. #sprecher:kiki #stimmung:laechelt
-> stream_angebot

=== stream_angebot ===
Der Chat liebt Fallen. Erst ein paar zum Aufwärmen, dann spielen wir live – machst du mit? #sprecher:kiki #stimmung:laechelt
{(not abschiedGesehen and not ambroseSchweigt()):
    Fallen erkennt man, bevor man hineintritt, {held}. #sprecher:ambrose #stimmung:nachdenklich
}
+ [„Ich spiele mit.“]
    ~ beginneAufgaben("wegIronwoodSilicon.stream")
    -> END
+ [„Nicht jetzt.“]
    Der Stream läuft bis heute Abend. Komm wieder! #sprecher:kiki #stimmung:laechelt
    -> END

=== stream_partie ===
// Partie mit Kandidatenwahl (mittel-2): Nach 1.e4 e5 2.Lc4 Sc6 3.Dh5 wählt der Chat zwischen g6, De7
// und Sf6. Sf6 ist der Fehler: Dxf7 ist matt (Kapitel 4, Fallenkabinett).
Aufgewärmt? Jetzt live. #sprecher:kiki #stimmung:froh
Weiß hat die Dame schon draußen, und der Chat stimmt über meinen Zug ab. #sprecher:kiki #stimmung:froh
{(not abschiedGesehen and not ambroseSchweigt()):
    Einer der drei Vorschläge ist eine Falle, {held}. Nicht für dich, für sie. #sprecher:ambrose #stimmung:nachdenklich
}
+ [„Los geht's.“]
    ~ beginnePartie("wegIronwoodSilicon.stream")
    -> END
+ [„Gleich.“]
    Der Chat wartet nicht gern. Aber gut. #sprecher:kiki #stimmung:laechelt
    -> END

=== stream_ende ===
~ streamBelohnt = true
{
- ausgangWegIronwoodSiliconStream == "sieg":
    Der Chat hat mich reingelegt. Und du hast es gesehen! #sprecher:kiki #stimmung:lacht
- ausgangWegIronwoodSiliconStream == "remis":
    Remis! Jetzt streitet der Chat, wer besser stand. #sprecher:kiki #stimmung:lacht
- else:
    Gut gespielt! Der Chat war heute auf meiner Seite. #sprecher:kiki #stimmung:froh
}
// Nach Novas Aussage (Prüfrunde 24.12.2026): keine Tests mehr, kein Geld von Perfect Move.
{aussageGesehen:
    Der Chat jubelt, und das Bild auf dem Laptop läuft einfach weiter. #sprecher:erzaehler
    Früher ist es an der Stelle eingefroren. Seit Nova geredet hat, kein einziges Mal. #sprecher:kiki #stimmung:froh
    Den Sponsor hab ich auch gewechselt. Jetzt sind es Kekse. #sprecher:kiki #stimmung:lacht
- else:
    Der Chat jubelt. Dann friert das Bild auf dem Laptop ein. #sprecher:erzaehler
    Am Funkmast neben der Brücke blinkt eine rote Leuchte: „Testfeld Signal“. #sprecher:erzaehler
    Das ist jedes Mal so, wenn die da testen. Perfect Move sponsert mich. #sprecher:kiki #stimmung:still
    Ich frage lieber nicht, was sie testen. #sprecher:kiki #stimmung:still
    {(not abschiedGesehen and not ambroseSchweigt()):
        Ein Mast, der blinkt, wenn Bilder abreißen. Merk ihn dir. #sprecher:ambrose #stimmung:nachdenklich
    }
}
Hier, ein Foto vom Ringlicht, signiert. Der Chat mochte dich. #sprecher:kiki #stimmung:froh
~ gibFund("fotoLive")
-> END

=== stream_danach ===
{~Der Chat fragt nach dir. Ich sage, du bist auf Reisen.|{aussageGesehen:Das Signal hält. Ich trau mich kaum, es laut zu sagen.|Das Signal bricht immer noch ab. Ich hab mich fast daran gewöhnt.}|{abschiedGesehen:Dein Finale lief bei mir im Stream. Der Chat hat noch nie so lange nichts geschrieben.|Spielst du mal bei einem großen Turnier? Dann sitze ich vielleicht im Publikum.}} #sprecher:kiki #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Sammelstellen an der Raststätte

=== kreide2 ===
{kreide2Gefunden:
    Der Kreidespringer am Container ist ein wenig verwischt. Das Wort darunter auch. #sprecher:erzaehler
    -> END
}
An der Wand des Containers neben dem Rasthaus ist ein Springer aus Kreide gemalt. #sprecher:erzaehler
Darunter, ganz klein: „K2. Wer das Wort kennt, spielt mit.“ #sprecher:erzaehler
Ganz unten ein kleiner Pfeil, daneben: „Diner“. #sprecher:erzaehler
{(not abschiedGesehen and not ambroseSchweigt()):
    Ein Club ohne Haus. Die besten Clubs, die ich kannte, hatten nur einen Tisch und einen Ofen. #sprecher:ambrose #stimmung:laechelt
}
~ kreide2Gefunden = true
~ kreideTreffpunkte = kreideTreffpunkte + 1
~ gibFund("kreide2")
-> END

=== finch_bauer_b ===
{finchBauerBGefunden:
    Im Blumenkübel wachsen nur noch Blumen. #sprecher:erzaehler
    -> END
}
Am Rand des Blumenkübels klebt ein kleiner Fink aus Blech. #sprecher:erzaehler
Zwischen den Stielen steckt ein weißer Bauer aus Buchsbaum. Unter seinem Fuß ist ein Feld eingebrannt. #sprecher:erzaehler
~ finchBauerBGefunden = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchBauerB")
-> END

=== seite04 ===
{seite04Gefunden:
    Hier lag die Seite. Der Wind hat nichts mehr dagelassen. #sprecher:erzaehler
    -> END
}
Unter der Rätseltafel klemmt eine lose Seite, vom Wind hergeweht. Darauf eine gezeichnete Stellung. #sprecher:erzaehler
{(not abschiedGesehen and not ambroseSchweigt()):
    Jemand hat hier in der Pause gerechnet. Heb es auf. #sprecher:ambrose #stimmung:nachdenklich
}
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Mit Bleistift darunter: „Noch zwei Bauernzüge, und der Läufer auf b3 sitzt fest.“ #sprecher:erzaehler #brett:fund.seite04
~ seite04Gefunden = true
~ buchseiten = buchseiten + 1
~ gibFund("seite04")
-> END

// ---------------------------------------------------------------- Ansehen auf der Glasbrücke (Runde 6)

=== verbotsschild ===
Neben dem Mauthäuschen ist die Schranke unten. Ein Schild sagt es noch einmal: keine Fußgänger, keine Fahrräder. Dahinter beginnt die Schnellstraße. #sprecher:erzaehler
{(not verbotsschildAmbrose and not abschiedGesehen and not ambroseSchweigt()):
    Früher reichte es, einem Pferd auszuweichen. Komm, wir nehmen den Weg am Strand. #sprecher:ambrose #stimmung:laechelt
    ~ verbotsschildAmbrose = true
}
-> END

=== schild_smart_city ===
Hinter der Rampe steht ein Schild: „Ab hier: Smart City. Bitte Sensoren nicht verdecken.“ #sprecher:erzaehler
{(not abschiedGesehen and not ambroseSchweigt()):
    Welche Sensoren? Ich sehe nur Glas. #sprecher:ambrose #stimmung:nachdenklich
    Schönes Glas, das gebe ich zu. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

=== werbetafel_zero ===
Auf der Werbetafel am Stadtrand dreht sich ein gläserner König, dann erscheint die Schrift: „ZERO. Nie wieder Fehler.“ #sprecher:erzaehler
{(not abschiedGesehen and not ambroseSchweigt()):
    Ein König aus Glas, der sich dreht. Nie wieder Fehler. #sprecher:ambrose #stimmung:nachdenklich #pause
    Ich kannte keinen Spieler, der das versprechen konnte. Nicht einmal Morphy. #sprecher:ambrose #stimmung:nachdenklich
}
-> END


// ---------------------------------------------------------------- Wegsperre S16: das Testteam

// 32_Wegsperren.md: dieselbe Truppe wie im Zedernwald, jetzt spielt Imani eine Eröffnung, die
// {held} nicht kennt (Russische Verteidigung). Regeln wie bei S15: Sieg oder Remis öffnet, die
// dritte Niederlage auch; Niederlagen zählt eine Variable. Nach dem Durchlassen der Zweifel:
// Imanis eigene Zugfolge steht als „Variante 31“ unter ZEROs Namen.
// Regel: Kapitel 2, Die Russische Verteidigung (Petroff), Abb. 2.42: die Startstellung.
=== testteam_bruecke ===
{testteamBrueckeDurch: -> testteam_bruecke_danach}
{testteamBrueckeSpielt:
    ~ testteamBrueckeSpielt = false
    {ausgangWegIronwoodSiliconTestteam == "niederlage":
        ~ testteamBrueckeNiederlagen = testteamBrueckeNiederlagen + 1
    }
}
{
- ausgangWegIronwoodSiliconTestteam == "sieg" or ausgangWegIronwoodSiliconTestteam == "remis": -> testteam_bruecke_durch
- ausgangWegIronwoodSiliconTestteam == "niederlage": -> testteam_bruecke_niederlage
}
{not testteamBrueckeGesehen:
    ~ testteamBrueckeGesehen = true
    Am Weg steht ein Klapptisch. {testteamStand >= 1:Um ihn herum die drei aus dem Zedernwald, in denselben weißen Westen.|Um ihn herum drei in weißen Westen, auf jeder ein kleines silbernes Logo.} #sprecher:erzaehler
    Testfeld Glasbrücke. Zutritt nach einer Stellung. #sprecher:zoe #stimmung:laechelt
    Die ersten vier Züge kennst du. Ab dem fünften spiele ich meine eigene Variante. Das ist die Aufgabe. #sprecher:imani #stimmung:nachdenklich
}
Zwölf Züge gegen Imani. Wer danach besser steht, hat gewonnen. #sprecher:zoe #stimmung:laechelt
+ [„Eine Stellung.“]
    -> testteam_bruecke_partie
+ [„Später.“]
    Die Brücke ist aus Glas. Sie hält auch noch morgen. #sprecher:zoe #stimmung:laechelt
    -> END

=== testteam_bruecke_partie ===
~ testteamBrueckeSpielt = true
~ beginnePartie("wegIronwoodSilicon.testteam")
-> END

=== testteam_bruecke_niederlage ===
Datenpunkt 19870. Danke. #sprecher:zoe #stimmung:laechelt
{testteamBrueckeNiederlagen >= 3: -> testteam_bruecke_genug}
{(not abschiedGesehen and not ambroseSchweigt()):
    Fremd ist nur der Name. Die Figuren sind dieselben. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Fremd war nur der Name. Die Figuren waren dieselben. #sprecher:erzaehler
}
{not wegIronwoodSiliconTafelBestanden:
    Am Parkplatz steht ein Anschlagkasten mit Aufgaben. Wer sie löst, sieht schneller, was hängt. #sprecher:erzaehler
}
+ [„Noch einmal.“]
    -> testteam_bruecke_partie
+ [„Nicht jetzt.“]
    -> END

=== testteam_bruecke_genug ===
Zoe sieht auf ihr Tablet und zuckt mit den Schultern. #sprecher:erzaehler
Drei Datenpunkte von derselben Person. Mehr will das Programm nicht – geh durch. #sprecher:zoe #stimmung:nachdenklich
-> testteam_bruecke_offen

=== testteam_bruecke_durch ===
Ab dem fünften Zug war das meine Variante. Die habe ich mir ausgedacht, im Herbst. Sie hält nicht viel aus, aber sie ist von mir. #sprecher:imani #stimmung:nachdenklich
Sie dreht das Tablet um. Dort steht ihre Zugfolge unter „ZERO, Variante 31“. #sprecher:erzaehler
Ohne ihren Namen. #sprecher:erzaehler
-> testteam_bruecke_offen

=== testteam_bruecke_offen ===
~ testteamBrueckeDurch = true
{testteamStand < 2:
    ~ testteamStand = 2
}
Zwanzigtausend sind voll. Hier steht: Datensatz vollständig. #sprecher:zoe #stimmung:nachdenklich
Danke für Ihre Teilnahme. #sprecher:zoe #stimmung:nachdenklich
Mehr steht da nicht. Benji zieht den Reißverschluss seiner Jacke auf. #sprecher:erzaehler
-> END

=== testteam_bruecke_danach ===
{~Wir warten auf den Bus. Die App schickt uns nirgends mehr hin.|Variante 31. Ich habe nachgezählt. Es sind meine Züge.} #sprecher:imani #stimmung:nachdenklich
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== stream_rueckmeldung ===
{wegIronwoodSiliconStreamBestanden: -> ereignis_stream}
Und … der Chat schreibt „F“. Eine Falle hat dich erwischt. #sprecher:kiki #stimmung:lacht
Wärm dich noch mal auf, dann gehen wir live. Ich bin hier, bis der Akku leer ist. #sprecher:kiki #stimmung:laechelt
-> END

// Lektorat 19.11.2026: Zwischen Tiefpunkt (Port Delacroix) und Céleste schweigt Ambrose auch hier;
// wer in dieser Zeit zurückkommt, hörte ihn sonst (wie regeln/abwesenheit.ts, ambroseSprichtJetzt).
=== function ambroseSchweigt() ===
~ return tiefpunktGesehen and not ambroseSprichtWieder and not versoehnungGesehen

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt kiki zu manchen Stunden
// woanders hin (Bank an der Glasbrücke, nachts vor der Raststätte);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== kiki_unterwegs ===
{ablauf == "nacht": Kiki sitzt vor der Raststätte auf einer Bank, die Kopfhörer auf den Ohren, und scrollt durch die Kommentare.|Kiki sitzt auf einer Bank an der Glasbrücke, das Ringlicht zusammengeklappt neben sich, und trinkt eine Limo.} #sprecher:erzaehler
Stream ist aus. Der Chat schläft. Fast. #sprecher:kiki #stimmung:lacht
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== kowalczyk_unterwegs ===
{
- tageszeit == "morgen" or (tageszeit == "nacht" and stunde < 8):
    {kowalczykGetroffen:Kowalczyk|Eine Fernfahrerin mit Armen wie Big Joe} steht im Rasthaus am Kaffeeautomaten und wartet auf den zweiten Becher. #sprecher:erzaehler
    Der erste Becher ist für die Augen. Der zweite für den Kopf. #sprecher:kowalczyk #stimmung:laechelt
- tageszeit == "tag":
    {kowalczykGetroffen:Kowalczyk|Eine Fernfahrerin mit Armen wie Big Joe} steht im Rasthaus am Tisch und isst eine Bockwurst aus der Hand. #sprecher:erzaehler
    Mittag. Danach fahr ich weiter. Oder auch nicht. #sprecher:kowalczyk #stimmung:laechelt
- else:
    {kowalczykGetroffen:Kowalczyk|Eine Fernfahrerin mit Armen wie Big Joe} steht in der Waschhalle bei den Reifen und tritt prüfend gegen einen. #sprecher:erzaehler
    Abends prüf ich die Reifen. Neun Stunden bis in die Berge, da will ich keine Überraschung. #sprecher:kowalczyk #stimmung:neutral
}
-> END
