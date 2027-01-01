// Ort: Ironwood außen (Akt 2): Werkstor, Brücke, Elm Street, Kantine, Güterbahnhof,
// Eisenwarenfenster, alter Bahnhof, Bushaltestelle an der Schnellstraße (Story-Bibel 10.4,
// Weltbeschreibung 5.5).
//
// Szenen der Bibel: 38 Nicht Ironwood (hier als Anruf von Mama bei der Ankunft, akt2.verbot),
// 39 Weg zu Oma Ruth (Haustür, wenn elmStreetBekannt), 42 Ednas Fenster (Laden ironwood.eisenwaren,
// hatFahrrad und hatLaterne leitet die Hülle aus dem Besitz ab), 45 Gus am Güterbahnhof (Begegnung ironwood.gus),
// 49 Der Kauf (akt2.ironwoodVerkauft, Quest ironwood.clubkampf), 50 Einladung nach Silicon Bay
// (akt2.einladung, Ende der Staffel).
// Einstiege wie in orte.json: Figuren gus, edna, victor, graham_hale; Übergänge ankunft_zu_fuss,
// kanalweg, haustuer_ruth; Dialoge bus_riverton, bus_silicon_bay; Gegenstände eisenwarenfenster,
// kreidebrett.
//
// Variablen: ausgangIronwoodGus und nadelIronwood setzt die Hülle (R42); elmStreetBekannt setzt
// ironwood-kantine.ink (Big Joe nennt die Straße), mamaSpielt setzt die Kantine nach Mamas
// Partie. kaufGesehen und einladungGesehen setzt diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL setzeSzene(kennung)
EXTERNAL reise(karte, ausloeser)
EXTERNAL zahle(muenzen)
EXTERNAL oeffneLaden(laden)

// Nur gelesen (junoDabei): wann Juno mitgeht.
// Nur gelesen: wer gerade mit {held} geht (orte.json `begleiter`).
VAR arenaGesehen = false
VAR endeAkt1Gesehen = false
VAR junoHeimGesehen = false
VAR highwayAufbruchGesehen = false
VAR ankunftSummitGesehen = false
VAR rivalin = false
VAR nietenkopfGefunden = false
VAR rivale = "Victor"
VAR rv_er = "er"
VAR rv_Er = "Er"
VAR rv_ihn = "ihn"
VAR rv_Ihn = "Ihn"
VAR rv_ihm = "ihm"
VAR rv_Ihm = "Ihm"
VAR rv_sein = "sein"
VAR rv_Sein = "Sein"
VAR abfahrtSiliconGesehen = false
VAR ankunftIronwoodGesehen = false
VAR elmStreetBekannt = false
VAR mamaSpielt = false
VAR mamaInKantine = false
VAR gusGetroffen = false
VAR ausgangIronwoodGus = ""
VAR ednaGetroffen = false
VAR hatFahrrad = false
VAR hatLaterne = false
// Lastkahn (L3): lastkahnFrei setzt Lockport, wenn Ruben Big Joes Brief liest.
VAR lastkahnFrei = false
VAR muenzen = 0
VAR nadelIronwood = 0
VAR kaufGesehen = false
VAR einladungGesehen = false
VAR dezemberGesehen = false
VAR kreidebrettGesehen = false
// Roman, Kapitel 23: Das Verbot kommt zu Hause (maple-falls-wohnzimmer.nicht_ironwood) oder hier.
VAR verbotGesehen = false
VAR held = "Du"
// Gutachten L1.2: „Und er hat mir geschrieben“ nur mit dem Umschlag aus dem Museum.
VAR umschlagGeoeffnet = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
VAR studientageGesehen = false
VAR joeAngerufen = false
VAR weihnachtenGesehen = false
VAR einladungVerabredet = false
VAR gusAbendGesehen = false
// Probedurchlauf 11.12.2026: Gus sagte beim nächsten Ansprechen wieder „Pause vorbei, Partie verloren“,
// ohne neue Partie. Der Satz zum Ergebnis kommt nur einmal je Partie: gusErgebnisZuPartie merkt sich
// die Zahl der Partien (partienIronwoodGus setzt die App nach jeder zu Ende gespielten Partie). Kein
// Schalter, den die Wahl zurücksetzt: Der Zustand bleibt gleich, wenn keine Partie folgt (Simulation).
VAR partienIronwoodGus = 0
VAR gusErgebnisZuPartie = -1
// tageszeit setzt die App beim Ansprechen (regeln/ortstreue.ts).
VAR tageszeit = "tag"
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Ankunft und Verbot

=== ankunft_zu_fuss ===
{ankunftIronwoodGesehen:
    Der Abhang von der Brücke führt hinunter nach Ironwood. #sprecher:erzaehler
    -> END
}
~ ankunftIronwoodGesehen = true
// Roman, Kapitel 23 und 25: Wer vorher zu Hause war, kennt das Verbot schon
// (maple-falls-wohnzimmer.nicht_ironwood); sonst kommt es hier als Anruf, trocken und ohne Pause.
// Ironwood ist grau, wie Dinge grau sind, die gearbeitet haben. Klang: tiefes Thema mit Blech und
// einem langsamen Schlag, dazu das Fauchen des Hochofens in Abständen; Lichtwechsel orange.
Ironwood ist grau. Nicht hässlich. #sprecher:erzaehler #musik:ironwood
Grau, wie Dinge grau sind, die gearbeitet haben. #sprecher:erzaehler
Reihenhäuser, eins neben dem anderen, braun und schmal. #sprecher:erzaehler #schwenk:iw5Reihenhaus
Über den Hallen leuchtet der Himmel orange auf. Einen Atemzug später kommt das Geräusch, ein tiefes Fauchen. #sprecher:erzaehler #klang:hochofen #licht:ironwood
{verbotGesehen:
    Auf den Gehwegen malen Kinder Schachbretter mit Kreide. Richtige, acht mal acht. #sprecher:erzaehler #schwenk:iw25Kreidebrett
    Die können hier zählen. #sprecher:juno #stimmung:laechelt #schwenk:juno
    Ich zähl die Kreidebretter. Ironwood ist ein Brett. #sprecher:juno #stimmung:laechelt
    -> END
}
~ verbotGesehen = true
~ setzeSzene("akt2.verbot")
Coach Delgado hat uns für ein Freundschaftsturnier hier angemeldet! Ich hab es deiner Mama gesagt. #sprecher:juno #stimmung:laechelt
Dein Handy klingelt. Mama. #sprecher:erzaehler #schwenk:held
Nein. #sprecher:mutter #stimmung:verschlossen
Nicht Ironwood. #sprecher:mutter #stimmung:verschlossen
* [„Warum?“]
* [Nichts sagen]
- Frag nicht. Bitte. #sprecher:mutter #stimmung:verschlossen
Nicht heute. #sprecher:mutter #stimmung:verschlossen
Sie hat schon aufgelegt. #sprecher:erzaehler
Deine Mutter hat Angst. Vor einer Stadt, das ist selten. #sprecher:ambrose #stimmung:nachdenklich
Wir gucken nur. Gucken ist kein Turnier. #sprecher:juno #stimmung:laechelt
Das ist eine Unterscheidung, die Advokaten machen. #sprecher:ambrose #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Übergänge und Busse

=== kanalweg ===
Zurück zur Eisenbrücke und dem Kanalweg nach Riverton. #sprecher:erzaehler
-> END

// Sperre S4 (Runde 6, 13_Wegenetz §3): Zum Alten Steinbruch geht es nur mit Laterne; die Hülle
// prüft „wenn: hatLaterne“ am Übergang, dieser Knoten nennt den Grund in der Welt.
=== steinbruch_sperre ===
{hatLaterne:
    Der Weg zum Alten Steinbruch führt durch einen dunklen Hohlweg. Du hältst die Laterne hoch und gehst los. #sprecher:erzaehler
- else:
    Hinter dem Werk führt ein Hohlweg zum Alten Steinbruch, so dunkel, dass du die eigenen Füße nicht siehst. #sprecher:erzaehler
    Ohne Licht kommst du da nicht hinunter. Bei Edna gibt es Laternen. #sprecher:erzaehler
}
-> END

=== haustuer_ruth ===
{elmStreetBekannt:
    Elm Street, Nummer zehn. Das braune Haus mit den Blumenkästen. #sprecher:erzaehler #musik:aus #geraeusch:schritte_pflaster
    Du klopfst. Drinnen schlurfen Hausschuhe. #sprecher:erzaehler
- else:
    Reihenhäuser, eins am anderen. Vor einem braunen Haus stehen Blumenkästen. #sprecher:erzaehler
}
-> END

// Geht Juno gerade mit {held} (orte.json ironwood.begleiter)? Dann steigt sie mit ein, statt an der
// Haltestelle zu bleiben und in Riverton wieder dazustehen (begleitluecke-lauf.cjs, 22.12.2026).
=== function junoDabei() ===
~ return endeAkt1Gesehen and not arenaGesehen and not abschiedGesehen and (not junoHeimGesehen or highwayAufbruchGesehen or ankunftSummitGesehen)

// Zwei Halte nebeneinander (Probelauf Akt 2, 23.12.2026): Nach der Einladung zeigt der Pfeil auf den Bus nach
// Silicon Bay, von der Brücke kommend steht man aber zuerst hier. Beide Stellen führen deshalb weiter.
=== bus_riverton ===
// Wie beim Bus in Cedar Creek (Befund des Autors, 1.1.2027): Solange im Ort jemand auf {held} wartet, fährt
// der Bus ohne {held}; zu Fuß über den Kanalweg kommt man weiter weg.
{
- mamaInKantine and not mamaSpielt:
    Am Fahrplan steht der Bus nach Riverton. #sprecher:erzaehler
    Nicht jetzt. Deine Mama wartet am Stahlbrett auf dich. #sprecher:juno #stimmung:laechelt
    -> END
- einladungVerabredet and not einladungGesehen:
    Am Fahrplan steht der Bus nach Riverton. #sprecher:erzaehler
    Nicht jetzt. {tageszeit == "abend" or tageszeit == "nacht":{rivale} wartet|Heute Abend wartet {rivale}} an der alten Stahlbrücke. #sprecher:juno #stimmung:nachdenklich
    -> END
}
{not einladungGesehen or abfahrtSiliconGesehen: -> bus_riverton_fahrt}
Auf dem Schild stehen zwei Linien: Silicon Bay und Riverton. #sprecher:erzaehler
* [Silicon Bay]
    -> bus_silicon_bay
* [Riverton]
    -> bus_riverton_fahrt
* [Hierbleiben]
    -> END

=== bus_riverton_fahrt ===
Der Bus nach Riverton kommt gerade die Schnellstraße herauf zur Haltestelle. Er braucht zwanzig Minuten. #sprecher:erzaehler #fahrzeug:riverton>ankunft>abbrechbar
Zu Fuß, am Kanal entlang, dauert es länger. #sprecher:erzaehler
* [Einsteigen]
    {
    - junoDabei():
        Ihr steigt ein. #sprecher:erzaehler #fahrzeug:riverton>abfahrt:held,juno,mutter
    - else:
        Du steigst ein. #sprecher:erzaehler #fahrzeug:riverton>abfahrt:held
    }
    Der Bus rumpelt über die Brücke. Unten glitzert der Kanal. #sprecher:erzaehler #szenenbild:busKanalbruecke
    ~ reise("riverton.aussen", "bahnhof")
    -> END
* [Hierbleiben]
    -> END

=== bus_silicon_bay ===
{
- not einladungGesehen:
    An der Schnellstraße hält ein Fernbus: „Silicon Bay“. Was solltest du dort wollen? #sprecher:erzaehler
    -> END
// Zeitbrücke B2 (9.12.2026): Das Turnier ist im Januar; vorher kommt Weihnachten (weihnachten_anruf).
- not weihnachtenGesehen: -> weihnachten_bushalt
- abfahrtSiliconGesehen:
    Der Fernbus nach Silicon Bay kommt gerade die Schnellstraße herauf. Er fährt bis zur Raststätte vor der Stadt. #sprecher:erzaehler #fahrzeug:fernbus>ankunft
    -> bus_silicon_bay_wieder
}
-> bus_silicon_bay_abfahrt

// Szene 51 „Abfahrt im Schnee“ und 51a „Das Reisebrett“ (Akt 3).
=== bus_silicon_bay_abfahrt ===
// Roman, Kapitel 30 (Außenstelle), erster Teil: Juno weiß seit Dezember von Ambrose; Mama an der
// Haltestelle; das Reisebrett (Gegenstand gibt die Quest siliconBay, Szene akt3.abfahrt). Der Weg
// danach (Schnellstraße, Raststätte, Glasbrücke) steht in weg-ironwood-silicon.ink.
// Klang: Mamas Thema warm mit Schnee (mama.schnee).
~ abfahrtSiliconGesehen = true
{not dezemberGesehen: -> dezember_treppe ->}
Du stehst an der Haltestelle an der Schnellstraße. Der Schnee liegt fest. #sprecher:erzaehler #musik:mama.schnee #szenenbild:aus #geraeusch:schnee_schritte
// Prüfrunde 24.12.2026: Der Bus kommt erst zum Einsteigen; vorher verdeckte er den ganzen Abschied.
Den Bus nach Silicon Bay hört man schon auf der Schnellstraße. #sprecher:erzaehler #gehe:mamaBus>held
Ich hab Nachtschicht. Die ganze Woche. #sprecher:mutter #stimmung:nachdenklich
Sonst käme ich mit. Juno, du passt auf. #sprecher:mutter #stimmung:nachdenklich
Ich passe immer auf. #sprecher:juno #stimmung:laechelt
Du verlierst deine Mütze, wenn du sie aufhast. #sprecher:mutter #stimmung:lacht
Aber ich merke es. #sprecher:juno #stimmung:laechelt
Mama zieht dich an sich, kurz und fest. Seit ihrer Partie am Stahlbrett tut sie das öfter. #sprecher:erzaehler
Guck dir alles an. Und glaub nicht alles, was glänzt. #sprecher:mutter #stimmung:nachdenklich
Ich hab mal ein Turnier in so einem Glaskasten gespielt. Man friert darin, und man weiß nicht, warum. #sprecher:mutter #stimmung:denktNach
Juno drückt dir eine kleine Holzkiste mit Stickern in die Hand. Auf dem Deckel in rosa Buchstaben: „Clubtagebuch, Außenstelle.“ #sprecher:erzaehler #bild:reisebrett
Darin ein Brett zum Aufklappen, mit Magnetfiguren. #sprecher:erzaehler #bild:aus
Ich kann nur bis Mittwoch mit. Dann ist Schule. #sprecher:juno #stimmung:nachdenklich
Damit du nicht vergisst, wie man verliert. Spiel mit Ambrose. #sprecher:juno #stimmung:froh
Oder mit mir, wenn ich anrufe. #sprecher:juno #stimmung:froh
Ein Brett für die Tasche. Meines ist schwerer, und gesprächiger. #sprecher:ambrose #stimmung:laechelt
Eine Stadt aus Glas. Wie man wohl darin Schach spielt? #sprecher:ambrose #stimmung:froh
Der Bus ist da. Mama macht euch Platz. #sprecher:erzaehler #fahrzeug:fernbus>ankunft #gehe:mamaBus>18,28
-> bus_silicon_bay_einsteigen

// Spätere Fahrten (22.12.2026): Schnee und Mamas Winken gehören zur ersten Abfahrt im Januar.
=== bus_silicon_bay_wieder ===
* [Einsteigen]
    {
    - junoDabei():
        Ihr steigt ein. #sprecher:erzaehler #fahrzeug:fernbus>abfahrt:held,juno,mutter
    - else:
        Du steigst ein. #sprecher:erzaehler #fahrzeug:fernbus>abfahrt:held
    }
    An der Küste gibt es nur noch Sand und Palmen. Der Bus hält an einer Raststätte vor der Stadt aus Glas. #sprecher:erzaehler #szenenbild:fernbusKueste
    ~ reise("wegIronwoodSilicon.raststaette", "start")
    -> END
* [Noch nicht]
    -> END

=== bus_silicon_bay_einsteigen ===
* [Einsteigen]
    Du steigst mit Juno ein, Mama winkt. #sprecher:erzaehler #fahrzeug:fernbus>abfahrt:held,juno #schwenk:mamaBus
    Der Bus fährt los, die Schnellstraße entlang nach Süden. Der Schnee bleibt hinter euch zurück. #sprecher:erzaehler #szenenbild:fernbusWinter
    An der Küste gibt es nur noch Sand und Palmen. Der Bus hält an einer Raststätte vor der Stadt aus Glas. #sprecher:erzaehler #szenenbild:fernbusKueste
    // Eindeutigkeit (11.12.2026): Die Raststätte ist 140 Felder lang; der Fahrer nennt die Richtung zur Glasbrücke.
    „Endstation“, ruft der Fahrer. „In die Stadt geht es zu Fuß, die Straße nach Westen entlang bis zur Glasbrücke.“ #sprecher:erzaehler
    ~ reise("wegIronwoodSilicon.raststaette", "start")
    -> END
* [Noch nicht]
    {ambroseDa():
        Silicon Bay. Wir fahren, wenn du bereit bist, nicht früher. #sprecher:ambrose #stimmung:laechelt
    }
    -> END

// ---------------------------------------------------------------- Gus

=== gus ===
{not amplatz: -> gus_unterwegs}
{einladungVerabredet and not gusAbendGesehen and not einladungGesehen: -> gus_abend}
{
- not gusGetroffen: -> gus_erstes_treffen
- ausgangIronwoodGus == "" or ausgangIronwoodGus == "abgebrochen": -> gus_angebot
- ausgangIronwoodGus == "remis": -> gus_nach_remis
- ausgangIronwoodGus == "niederlage": -> gus_nach_niederlage
- else: -> gus_nach_sieg
}

=== gus_erstes_treffen ===
~ gusGetroffen = true
Am Güterbahnhof sitzt ein Rangierer auf einer umgedrehten Kabeltrommel, vor sich ein Brett und eine Uhr. #sprecher:erzaehler
Gus. Fünfzehn Minuten Pause. #sprecher:gus #stimmung:laechelt
Zehn für dich, fünf für mein Sandwich. #sprecher:gus #stimmung:laechelt
-> gus_angebot

=== gus_angebot ===
Zehn Minuten, dazu fünf Sekunden je Zug. Eine Stellung mit Vorteil für Weiß. Sieben Züge. #sprecher:gus #stimmung:neutral
Fertig? #sprecher:gus #stimmung:laechelt
+ [„Fertig.“]
    {ambroseDa():
        Er spielt wie ein Fahrplan mit Verspätung: zuverlässig, aber nicht immer pünktlich. #sprecher:ambrose #stimmung:lacht
    }
    ~ beginnePartie("ironwood.gus")
    -> END
+ [„Nach Ihrem Sandwich.“]
    Kluger Mensch. #sprecher:gus #stimmung:laechelt
    -> END

=== gus_nach_sieg ===
{gusErgebnisZuPartie != partienIronwoodGus:
    Pause vorbei, Partie verloren. Guter Tag für dich. #sprecher:gus #stimmung:laechelt
}
~ gusErgebnisZuPartie = partienIronwoodGus
Noch eine? Ich nehm mir fünf Minuten von morgen. #sprecher:gus #stimmung:laechelt
+ [„Noch eine, jetzt.“]
    ~ beginnePartie("ironwood.gus")
    -> END
+ [„Guten Appetit.“]
    -> END

=== gus_nach_niederlage ===
{gusErgebnisZuPartie != partienIronwoodGus:
    Pause vorbei, Partie gewonnen. Für mich. #sprecher:gus #stimmung:laechelt
}
~ gusErgebnisZuPartie = partienIronwoodGus
Revanche? Die Pause kann ich strecken. #sprecher:gus #stimmung:laechelt
+ [„Revanche.“]
    ~ beginnePartie("ironwood.gus")
    -> END
+ [„Morgen.“]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in gus_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== gus_nach_remis ===
{gusErgebnisZuPartie != partienIronwoodGus:
    Remis. Für einen Sieg hat die Pause keinem von uns gereicht. #sprecher:gus #stimmung:laechelt
}
~ gusErgebnisZuPartie = partienIronwoodGus
+ [„Revanche.“]
    ~ beginnePartie("ironwood.gus")
    -> END
+ [„Morgen.“]
    -> END

// ---------------------------------------------------------------- Edna

=== edna ===
{not amplatz: -> edna_unterwegs}
{ednaGetroffen:
    {~Kauf das Gute. Das Billige kaufst du zweimal.|Laternen, Schrauben, Fahrradteile. Das hält.|Joe kauft seit dreißig Jahren seine Schrauben bei mir. Für das Stahlbrett, sagt er.} #sprecher:edna #stimmung:laechelt
    -> edna_laden
}
~ ednaGetroffen = true
Vor einem Schaufenster voller Schrauben, Laternen und Fahrradketten steht eine alte Dame mit Lesebrille. #sprecher:erzaehler
Edna. Eisenwaren. #sprecher:edna #stimmung:stolz
Was du hier kaufst, hält. #sprecher:edna #stimmung:stolz
{
- hatFahrrad and hatLaterne:
    Rad und Laterne hast du schon, sehe ich. Gute Wahl. #sprecher:edna #stimmung:laechelt
    Schrauben brauchst du immer. #sprecher:edna #stimmung:laechelt
- hatFahrrad:
    Ein Rad hast du schon. Aber eine Laterne für dunkle Ecken? #sprecher:edna #stimmung:neutral
    Die Umkleide im Werk ist finster. #sprecher:edna #stimmung:neutral
- else:
    Im Laden steht ein Rad für alle, die keins haben. Und Laternen für dunkle Ecken. #sprecher:edna #stimmung:neutral
}
// Plausibilität Akt 2 (11.12.2026): Anlass für den Holzturm im Spind (ironwood-umkleide.schliessfach).
Einer von der Frühschicht hat was aus Holz in seinem Spind in der Umkleide liegen lassen. Wollte mit einer Laterne wiederkommen. Kam nie. #sprecher:edna #stimmung:nachdenklich
-> edna_laden

=== edna_laden ===
~ oeffneLaden("ironwood.eisenwaren")
-> END

// ---------------------------------------------------------------- Victor und Graham Hale

=== victor ===
{
// Zeitbrücke B1 (docs/spiel/auftraege/zeitbruecken_09-12.md, 9.12.2026): Zwischen Nadel und Kauf
// liegen neun Tage. Erst die Studientage in Cedar Creek, dann Joes Anruf (joe_ruft_an), dann der
// Kauf als Eingang der Karte (orte.json, joeAngerufen).
- nadelIronwood > 0 and not studientageGesehen: -> studientage_einladung
- not kaufGesehen:
    {rivale} steht am Werkstor und sieht auf das Tablet. {rv_Er} sieht nicht auf. #sprecher:erzaehler
    -> END
- not einladungVerabredet: -> einladung_verabreden
- else:
    // Steht erst nach der Nadel am Werkstor (orte.json, wenn; Gutachten L1.3).
    -> END
}

=== victor_bruecke ===
// Probelauf Akt 2 (23.12.2026): {rivale} stand nach dem Kauf noch am Werkstor; wer dort am Abend
// weitersprach, lief mitten im Gespräch 20 Sekunden bis zur Brücke. Jetzt wartet {rivale} ab der
// Verabredung an der Brücke (ironwood.victorBruecke), und der Held kommt selbst dorthin.
{gusAbendGesehen or tageszeit == "abend" or tageszeit == "nacht": -> einladung}
Heute Abend, habe ich gesagt. #sprecher:victor #stimmung:nachdenklich
-> END

=== graham_hale ===
{not amplatz: -> graham_hale_unterwegs}
{
// Zeitbrücke B1 (9.12.2026): wie bei {rivale} erst die Studientage, der Kauf kommt nach Joes Anruf.
- nadelIronwood > 0 and not studientageGesehen: -> studientage_einladung
- not kaufGesehen:
    Graham Hale telefoniert am Rand des Marktplatzes, den Rücken zu den Leuten. #sprecher:erzaehler
    -> END
- abschiedGesehen:
    Graham Hale telefoniert am Rand des Marktplatzes. #sprecher:erzaehler
    „Nein, heute Abend nicht. Heute Abend spiele ich Schach.“ #sprecher:erzaehler
    -> END
- kaufGesehen:
    Graham Hale telefoniert am Rand des Marktplatzes. #sprecher:erzaehler
    „Ja, unterschrieben. Ja, ab Montag.“ #sprecher:erzaehler
    -> END
- else:
    // Steht erst nach der Nadel am Werkstor (orte.json, wenn; Gutachten L1.3).
    -> END
}

=== kauf ===
// Kapitel 29 (Roman): kein Thema, nur Wind und fernes Werk; unter Graham Hales Rede der glatte
// Konzernton. Big Joe kommt heraus: Stille, nur das Klirren der Pokale.
// Anwesenheit (28.11.2026): Die Szene spielt vor der Kantine hinter dem Werkstor, damit Big Joe,
// Hank, Priya und Mama sichtbar aus der Tür kommen (ironwood.bigJoeKauf usw., auftritt.wartet).
// Zeitbrücke B1: Die neun Tage sind schon vergangen (Studientage, Joes Anruf); Mama hat {held}
// hergefahren. Ohne mamaSpielt bleibt sie im Wagen (ironwood.mamaKauf erscheint nicht).
Mama hat dich hergefahren. {mamaSpielt:Sie ist gleich hineingegangen, zu Big Joe.|Sie parkt noch den Wagen.} #sprecher:erzaehler #musik:aus #stelle:held>65,22
Hinter dem Tor stehen Leute beisammen, wie bei einem Schichtwechsel. #sprecher:erzaehler #stelle:victor>66,23
Niemand redet laut. #sprecher:erzaehler #stelle:grahamHale>66,21
Am Werkstor hängt ein neues Schild, weiß und glänzend: „Perfect Move Trainingszentrum Ironwood. Eröffnung im Januar.“ #sprecher:erzaehler #musik:aus #bild:{imDunkeln():schild_werkstor_abend|schild_werkstor}
Darunter, kleiner: „In den Räumen der ehemaligen Werkskantine.“ #sprecher:erzaehler #bild:{imDunkeln():schild_werkstor_abend|schild_werkstor}
Der Club bleibt selbstverständlich. An den neuen Tischen, zu denselben Zeiten, kostenlos. #sprecher:grahamHale #stimmung:laechelt #klang:konzern #bild:aus
Mit einem Trainer, der nie müde wird. #sprecher:grahamHale #stimmung:laechelt
Er glaubt es. Das ist das Schlimme. #sprecher:erzaehler
Er hält es wirklich für ein Geschenk. #sprecher:erzaehler
Big Joe kommt heraus. Er trägt einen Karton vor dem Bauch, oben schauen die Pokale heraus und klirren bei jedem Schritt. #sprecher:erzaehler #geraeusch:pokale #gehe:bigJoeKauf>65,21
Er sieht Graham Hale nicht an. Hinter ihm tragen Hank und Priya das Stahlbrett, zu zweit. #sprecher:erzaehler #gehe:hankKauf>64,20;priyaKauf>66,20
Neben {rv_sein}em Vater steht {rivale}, in Weiß, die Hände in den Jackentaschen. {rv_Er} sieht Big Joe nach, den großen Händen, die den Karton halten, als wäre er aus Glas. #sprecher:erzaehler
Vater. Vielleicht … #sprecher:victor #stimmung:nachdenklich #pause
Graham Hale dreht sich zu {rv_ihm} um. Freundlich – fragend. #sprecher:erzaehler
Nichts. #sprecher:victor #stimmung:bitter
{mamaSpielt:
    Mama geht über den Platz und nimmt Big Joe den Karton ab. Zusammen heben sie ihn in den Lieferwagen. #sprecher:erzaehler #gehe:mamaKauf>bigJoeKauf
}
Es beginnt zu schneien. Die ersten Flocken des Jahres bleiben auf dem Schild liegen und auf dem Dach des schwarzen Wagens. #sprecher:erzaehler #musik:mama.schnee #teilchen:schnee
// Erst am Ende (fruehabgang.py, 12.12.2026): Die Variable beendet das wenn einer wartenden Figur, die vorher hereinkommt.
~ kaufGesehen = true
-> END

// ---------------------------------------------------------------- Zeitbrücke B1: Studientage
// Auftrag Zeitbrücken (9.12.2026): Nach der Nadel lädt Mrs. Okafor zu Studientagen in die
// Bibliothek von Cedar Creek ein. Die neun Tage vergehen als Bildfolge; danach ist {held} zu Hause,
// und nach etwa einer Minute freiem Spiel ruft Mama an (zeitbruecken.json joeRuftAn, sonst beim
// nächsten Gespräch mit Mama: maple-falls-wohnzimmer.joe_ruft_an_zuhause).
=== studientage_einladung ===
Bevor jemand etwas sagt, summt Junos Telefon. #sprecher:erzaehler
Mrs. Okafor! Studientage in der Bibliothek, die ganzen Herbstferien. Ivy und Jonah kommen auch. #sprecher:juno #stimmung:froh
Wer will, darf im Lesesaal schlafen. Zwischen den Endspielbüchern. #sprecher:juno #stimmung:froh
* [„Wir fahren hin.“]
    -> studientage
* [„Später.“]
    Die Bibliothek läuft nicht weg. Mrs. Okafor auch nicht. #sprecher:juno #stimmung:laechelt
    -> END

= studientage
~ studientageGesehen = true
Am Abend nehmt ihr den Bus nach Cedar Creek. #sprecher:erzaehler #szenenbild:brueckeStudientageBus #uhr:abend #licht:abend
Drei Tage lang liest du Endspiele, bis du sie im Schlaf aufstellen kannst. Mrs. Okafor reicht von der Leiter immer noch ein Buch herunter. #sprecher:erzaehler #szenenbild:brueckeStudientageLesesaal #uhr:tag+1 #licht:tag
Auf der Bibliothekstreppe spielt ihr Blitz gegen Ivy und Jonah. Ivy gewinnt zweimal, Jonah sagt, sie hat geschummelt. #sprecher:erzaehler #szenenbild:brueckeStudientageZwillinge #uhr:abend+3 #licht:abend
Nach neun Tagen fahrt ihr nach Hause. Juno schläft an deiner Schulter, das Tagebuch auf dem Schoß. #sprecher:erzaehler #szenenbild:brueckeStudientageBus #uhr:17+5 #licht:tag
~ reise("mapleFalls.aussen", "start")
-> END

// Joes Anruf (Zeitbrücke B1, Ereignis): kommt nach etwa einer Minute freiem Spiel, wo {held}
// gerade ist (zeitbruecken.json). Danach fährt Mama {held} nach Ironwood, der Kauf ist der Eingang.
=== joe_ruft_an ===
~ joeAngerufen = true
Dein Telefon summt. Mama. #sprecher:erzaehler
Joe hat angerufen. Sie verkaufen das Werk. #sprecher:mutter #stimmung:verschlossen
Ich fahr hin. Jetzt. Wenn du mitwillst, ich hol dich ab. #sprecher:mutter #stimmung:verschlossen
* [„Ich komm mit.“]
- Juno quetscht sich auf die Rückbank, neben Mamas Tasche. Die ganze Fahrt sagt Mama nichts. Nur an der Eisenbrücke atmet sie einmal tief. #sprecher:erzaehler #szenenbild:autofahrtIronwood
~ reise("ironwood.aussen", "pfoertnerTuer")
-> END


// ---------------------------------------------------------------- Zeitbrücke B2: Weihnachten
// Auftrag Zeitbrücken (9.12.2026): Zwischen Victors Einladung und der Abfahrt im Januar liegen
// Wochen. Nach etwa einer Minute freiem Spiel ruft Mama an (zeitbruecken.json weihnachtenAnruf,
// sonst beim nächsten Gespräch mit Mama: maple-falls-wohnzimmer.weihnachten_zuhause); die Feiertage
// in Ironwood sind eine Bildfolge, danach steht {held} an der Haltestelle (Mama, ironwood.mamaBus).
=== weihnachten_anruf ===
Dein Telefon summt. Mama. #sprecher:erzaehler
Oma Ruth fragt, ob wir Weihnachten kommen. Joe auch. Er sagt, das Stahlbrett steht schon in der Garage. #sprecher:mutter #stimmung:laechelt
* [„Wir kommen.“]
- -> weihnachten_folge

=== dezember_treppe ===
// Probelauf Akt 2 (23.12.2026): Die Szene stand erst an der Haltestelle im Januar („Im Dezember …“
// nach Neujahr). Jetzt kommt sie vor Heiligabend, in der Reihenfolge der Tage; wer Weihnachten in
// einer früheren Fassung schon erlebt hat, hört sie an der Haltestelle (dezemberGesehen).
~ dezemberGesehen = true
Im Dezember, auf der Treppe vor der Schule, fragt Juno zum dritten Mal, was auf der Brücke noch war. #sprecher:erzaehler #musik:mama.schnee #szenenbild:brueckeDezemberTreppe
Und warum du danach so lange auf ein Geländer gestarrt hast. #sprecher:erzaehler
* [„In dem Brett wohnt jemand.“]
- Sie lacht nicht. Sie blättert im Tagebuch weit zurück, bis in den September, und dreht es zu dir um. #sprecher:erzaehler
In rosa Tinte, zwischen einer verlorenen Partie und einem Sticker: „{held} redet mit dem Brett. Nicht fragen. Noch nicht.“ #sprecher:erzaehler #bild:tagebuch_september
Ich hab gewartet. Wie heißt er? #sprecher:juno #stimmung:froh #bild:aus
Ist er nett? Kann er mich sehen? #sprecher:juno #stimmung:froh
Findet er meine Züge schlimm? #sprecher:juno #stimmung:froh
Sag ihr, dass ihr Turm in Cedar Creek einen ehrenvollen Tod gestorben ist. #sprecher:ambrose #stimmung:lachtOhneSpott
Sie strahlt eine Woche lang. #sprecher:erzaehler
->->

=== weihnachten_folge ===
~ weihnachtenGesehen = true
Bis Weihnachten sind es noch ein paar Wochen. Die Tage werden kurz, und jeden Morgen ist es ein bisschen kälter. #sprecher:erzaehler
-> dezember_treppe ->
Am Heiligabend zeigt Oma Ruth Mama, wie man Zimtsterne aussticht. Mama kann es noch. Juno hat Mehl auf der Nase. #sprecher:erzaehler #szenenbild:brueckeWeihnachtenKueche #uhr:abend+25 #licht:abend
Am zweiten Feiertag spielen Mama und Joe in der Garage am Stahlbrett, bis nach Mitternacht. Die halbe Straße sieht zu. #sprecher:erzaehler #szenenbild:brueckeWeihnachtenStahlbrett #uhr:nacht+2 #licht:nacht
An Silvester steigt das Feuerwerk über den Schloten auf. Juno schreibt mit der Wunderkerze ein J in die Luft. #sprecher:erzaehler #szenenbild:brueckeSilvesterWerk #uhr:nacht+5
// Ort nach dem Zeitsprung (Autor, 25.12.2026): Man landet, wo die Erzählung endet, also zu Hause.
Nach Neujahr fahrt ihr wieder nach Hause. #sprecher:erzaehler #uhr:morgen+3 #licht:tag
~ reise("mapleFalls.wohnzimmer", "start")
-> END


// Zeitbrücke B2, dritter Weg (9.12.2026): Mama wartet nach Victors Einladung an der Haltestelle
// (ironwood.mamaBus); wer sie dort vor der Minute freiem Spiel anspricht, bekommt die Frage hier.
=== weihnachten_bushalt ===
// Mama wartet an der Haltestelle (ironwood.mamaBus, 18,28) und kommt zum Helden (Befund S1, 11.12.2026).
Das Turnier ist erst im Januar. Komm, wir fahren heim. #sprecher:mutter #stimmung:laechelt #gehe:mamaBus>held
Oma Ruth fragt übrigens, ob wir Weihnachten kommen. Joe auch. Er sagt, das Stahlbrett steht schon in der Garage. #sprecher:mutter #stimmung:laechelt
* [„Wir kommen.“]
- -> weihnachten_folge


// Big Joe, Hank, Priya und Mama tragen beim Verkauf die Kisten hinaus (orte.json, ironwood.bigJoeKauf
// usw.). Sie stehen nur während dieses Gesprächs auf dem Platz; der Knoten ist ihr Pflichtdialog.
=== kauf_danach ===
Sie tragen die Kisten zum Lieferwagen. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Stundenbrücke H10
// Zeitbrücken (9.12.2026): Zwischen dem Kauf (nachmittags) und Victors Einladung an der Stahlbrücke
// (abends) liegen Stunden. {rivale} verabredet sich für den Abend; Juno schlägt Gus am Güterbahnhof
// vor; dort vergeht der Nachmittag (gus_abend, #uhr:abend), danach führt {rivale} zur Brücke.
=== einladung_verabreden ===
{rivale} steht am Werkstor, die Hände in den Jackentaschen. #sprecher:erzaehler
{tageszeit == "abend" or tageszeit == "nacht":Nicht hier.|Heute Abend.} An der alten Stahlbrücke über den Kanal, am Ortsrand. Komm allein. #sprecher:victor #stimmung:nachdenklich
// Plausibilität Akt 2 (11.12.2026): Wer schon gegen Gus gespielt hat, hört nicht „wann du endlich spielst“.
{
- tageszeit == "abend" or tageszeit == "nacht":
    ~ gusAbendGesehen = true
    Die Stahlbrücke ist drüben hinter der Bushaltestelle. Ich komme mit, bis zum Brückenkopf. #sprecher:juno #stimmung:nachdenklich
- partienIronwoodGus > 0:
    Bis dahin sind es Stunden. Gus am Güterbahnhof will bestimmt noch eine Partie, Revanche hin oder her. #sprecher:juno #stimmung:laechelt
- else:
    {gusGetroffen:Bis dahin sind es Stunden. Gus am Güterbahnhof fragt dauernd, wann du endlich gegen ihn spielst.|Bis dahin sind es Stunden. Am Güterbahnhof sitzt einer auf einer Kabeltrommel und spielt gegen sich selbst. Da könnten wir hin.} #sprecher:juno #stimmung:laechelt
}
~ einladungVerabredet = true
-> END

=== gus_abend ===
~ gusAbendGesehen = true
{not gusGetroffen:
    ~ gusGetroffen = true
    Am Güterbahnhof sitzt ein Rangierer auf einer umgedrehten Kabeltrommel, vor sich ein Brett und eine Uhr. Gus. #sprecher:erzaehler
}
Setz dich. Bis die Abendschicht kommt, hab ich Zeit. #sprecher:gus #stimmung:laechelt
* [Spielen]
- Ihr spielt Partie um Partie. Zwischendurch rangiert Gus einen Waggon und kommt zurück, als wäre nichts. Juno zählt die Güterwagen und verliert bei siebenundvierzig den Faden. #sprecher:erzaehler
Als die Lampen am Gleis angehen, schiebt Gus die Figuren zusammen. #sprecher:erzaehler #uhr:abend
// Plausibilität Akt 2 (11.12.2026): Gus weiß vom Treffen nur, was er gesehen hat.
Geh. Vorhin ist jemand ganz in Weiß hier vorbei, Richtung Stahlbrücke, und hat dauernd auf die Uhr gesehen. Ich glaube, das gilt dir. #sprecher:gus #stimmung:nachdenklich
-> END


=== einladung ===
// Kapitel 29, Ende von Akt 2: Victors Thema zum ersten Mal unsicher; bei „J. H.“ Ambroses und
// Victors Thema gleichzeitig. Ambrose legt diesmal die Hand auf die Niete (Kapitel 24 nur darüber).
~ einladungGesehen = true
// Akt-2-Lauf S4 (11.12.2026): Juno folgte als Begleiterin und stand zwischen Held und {rivale}. Sie bleibt
// jetzt am Brückenkopf zurück (passt zu „Juno hat ein paar Schritte weiter gewartet“), {rivale} steht direkt daneben.
An der alten Stahlbrücke über den Kanal, am Ortsrand. Juno bleibt am Brückenkopf zurück. {rivale} kommt allein, ohne Tablet. #sprecher:erzaehler #musik:victor.unsicher #uhr:abend #gehe:held>5,29;victorBruecke>6,29;juno>10,28
{rv_Er} weiß nicht, wohin mit den Händen. #sprecher:erzaehler
{held}. #sprecher:victor #stimmung:nachdenklich
Du hast vier. #sprecher:victor #stimmung:nachdenklich
* [„Ja.“]
- Gegen Big Joe habe ich einmal gespielt. Bei einem Schaukampf. #sprecher:victor #stimmung:nachdenklich
Er hat mir danach einen Kakao ausgegeben. Ich wusste nicht, was ich damit machen soll. #sprecher:victor #stimmung:nachdenklich
Ich trinke keinen Kakao. #sprecher:victor #stimmung:nachdenklich
{rv_Er} hält dir eine Karte hin, weiß, mit silberner Schrift: „Jugendturnier der Perfect Move Akademie. Silicon Bay.“ #sprecher:erzaehler #bild:einladung_silber
Komm. Dann siehst du, wogegen du spielst. #sprecher:victor #stimmung:nachdenklich
{rv_Er} geht nicht. {rv_Er} sieht auf das Geländer zwischen euch. #sprecher:erzaehler #bild:aus
Mehr als drei Sekunden. #sprecher:erzaehler #pause:3
Und vielleicht sagst du mir dann, ob ich auf der richtigen Seite stehe. #sprecher:victor #stimmung:muede
{rv_Er} geht zur Schnellstraße, ohne sich umzusehen, und ist bald nicht mehr zu sehen. #sprecher:erzaehler #figur:victorBruecke:aus
{rivalin:Eine Hale, die|Ein Hale, der} fragt. Das ist neu. #sprecher:ambrose #stimmung:ueberrascht
Auf dem ersten Pfosten des Geländers, klein und sauber: J. H. #sprecher:erzaehler
Ambrose legt die Hand darauf. {nietenkopfGefunden:Diesmal lässt er sie dort.|Er lässt sie lange dort.} #sprecher:erzaehler #musik:ambrose.victor
Er hat überall unterschrieben. Auf jeder Niete. #sprecher:ambrose #stimmung:riss
Was für ein unerträglicher, gewissenhafter Mensch. #sprecher:ambrose #stimmung:riss
{umschlagGeoeffnet:
    Seine Stimme bricht. #sprecher:erzaehler #pause:2
    Und er hat mir geschrieben. #sprecher:ambrose #stimmung:riss
}
// Spieltest Akt 2 (8.12.2026, Bündel G): Juno folgt als Begleiterin und steht schon da.
Juno hat ein paar Schritte weiter gewartet, das Tagebuch unter der Jacke. #sprecher:erzaehler #gehe:juno>held
Was hat {rv_er} gewollt? #sprecher:juno #stimmung:nachdenklich
* [Ihr die Karte zeigen]
- Sie liest. Sie dreht die Karte um und liest die Rückseite laut vor. #sprecher:erzaehler
// Hauptweg (11.12.2026): Die Einladung nennt die Anreise wie jede Turniereinladung; Juno kennt den Fernbus von der Haltestelle.
„Anreise: Fernbus bis zur Raststätte an der Schnellstraße, von dort zu Fuß über die Glasbrücke.“ Der Fernbus hält hier an der Schnellstraße. Das Schild steht an der Haltestelle. #sprecher:juno #stimmung:froh
Sie schlägt das Tagebuch auf und schreibt quer über die Seite: „Silicon Bay“. #sprecher:erzaehler
Nach kurzem Überlegen ein Fragezeichen dahinter. Mit Glitzer. #sprecher:erzaehler #bild:tagebuch_silicon_bay
-> END

// ---------------------------------------------------------------- Gegenstände

=== eisenwarenfenster ===
Durchs Fenster des Eisenwarenladens siehst du Schrauben in Gläsern, drei Laternen, eine Fahrradkette und ein handgeschriebenes Schild „Das hält“. #sprecher:erzaehler
-> END

=== kreidebrett ===
{kreidebrettGesehen:
    Das Kreidebrett ist halb verwischt. Jemand hat einen neuen Turm danebengemalt. #sprecher:erzaehler
    -> END
}
~ kreidebrettGesehen = true
Eins der Kreidebretter ist frisch gemalt, die Figuren sind Kieselsteine. #sprecher:erzaehler
Die h-Linie ist breiter als die a-Linie. Aber es sind acht. #sprecher:juno #stimmung:laechelt
{ambroseDa():
    Ein Brett aus Kreide, Figuren aus Steinen. Wir hatten nicht mehr, und wir hatten genug. #sprecher:ambrose #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Anleger am Kanal (Runde 6)

=== anleger ===
{lastkahnFrei:
    Am Anleger liegt die Ashford Belle, der Kahn aus Lockport. Kapitän Ruben sitzt am Kai neben dem Kahn und hebt die Hand. #sprecher:erzaehler
    Die Fahrt kostet 5 Münzen. #sprecher:ruben #stimmung:laechelt
    * {muenzen >= 5} [Mit der Ashford Belle nach Lockport (5 Münzen)]
        ~ zahle(5)
        // Szenenbild (Wunsch des Autors 30.11.2026): Die Fahrt bekommt einen Satz und ein Bild statt des stummen Sprungs.
        Die Belle legt ab. Pappeln ziehen vorbei, bis die Schleuse von Lockport kommt. #sprecher:erzaehler #szenenbild:kahnPappeln
        ~ reise("lockport.aussen", "kai")
        -> END
    * {muenzen < 5} [Mitfahren (5 Münzen)]
        Du hast nicht genug Münzen. Ruben brummt. #sprecher:erzaehler
        Komm wieder, wenn die Kasse stimmt. #sprecher:ruben #stimmung:laechelt
        -> END
    * [Hierbleiben]
        -> END
- else:
    Ein leerer Anleger am schwarzen Kanal. Hier hat lange kein Kahn mehr festgemacht. #sprecher:erzaehler
    -> END
}

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt grahamHale zu manchen Stunden
// woanders hin (Bank am Bahnsteig, nachts Kantine);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== graham_hale_unterwegs ===
{abschiedGesehen:
    {ablauf == "nacht": In der Kantine steht Graham Hale an einem Tisch, das Telefon am Ohr. Er hört mehr zu, als er redet.|Graham Hale sitzt auf einer Bank am Bahnsteig und telefoniert. Er hört mehr zu, als er redet.} #sprecher:erzaehler
    Ich habe weniger Termine als früher. Daran muss ich mich erst gewöhnen. #sprecher:grahamHale #stimmung:laechelt
    -> END
}
{ablauf == "nacht": In der Kantine steht Graham Hale an einem Tisch, das Telefon am Ohr, und sieht auf die Uhr über der Ausgabe.|Graham Hale sitzt auf einer Bank am Bahnsteig und telefoniert. Er hat die Krawatte gelockert, sonst nichts.} #sprecher:erzaehler
Ich habe keine Zeit. Ich habe nur Termine. #sprecher:grahamHale #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt gus zu manchen Stunden
// woanders hin (lange Bank am Zaun, nachts Kantine);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== gus_unterwegs ===
{ablauf == "nacht": In der Kantine steht Gus an einem Tisch, eine Tasse in der Hand, und zählt die Züge, die draußen vorbeifahren.|Gus sitzt auf einer langen Bank am Zaun, die Schachuhr auf dem Knie, und lässt sie nicht laufen.} #sprecher:erzaehler
Pause. Die Uhr auch. #sprecher:gus #stimmung:laechelt
-> END

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Abends steht Edna im Museum vor den alten
// Fotos. Dort erzählt ihr Dialog nicht vom Verkaufsfenster.
=== edna_unterwegs ===
Die alte Dame vom Eisenwarenfenster steht im Museum vor den alten Fotos, die Lesebrille auf der Nase. #sprecher:erzaehler
Feierabend. Morgen früh zähle ich wieder Schrauben, heute schaue ich mir die Leute an, die sie früher gebraucht haben. #sprecher:edna #stimmung:laechelt
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)

=== function imDunkeln() ===
// Abend oder Nacht nach der Uhr (tageszeit setzt die App, regeln/ortstreue.ts): Abendfassung eines Bildes.
~ return tageszeit == "abend" or tageszeit == "nacht"
