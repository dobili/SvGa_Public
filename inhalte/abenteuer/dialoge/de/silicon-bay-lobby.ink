VAR ausgangSiliconBayDash = ""
// Ort: Lobby des Konzerns in Silicon Bay (Akt 3). Figuren: Victor, der Empfangsroboter.
//
// Szenen der Story-Bibel (Abschnitt 20): 56 Die Spielberichte (Quest siliconBay.spielberichte,
// Runde siliconBay.auswertung, Buchbezug Kapitel 12, Abschnitt 12.2; Victor sagt zum ersten Mal
// „Das ist falsch“), 57 Die Vitrine der Hales (Gegenstand notizbuchseite über die Quest siliconBay.vitrine, übergreifende Quest „Die
// fehlende Seite“ für Akt 4).
// Einstiege wie in orte.json: victor, empfangsroboter, vitrine. Die Quest siliconBay.spielberichte
// beginnt im Knoten „victor_berichte“.
//
// Variablen: siliconBayAuswertungBestanden und nadelSiliconBay setzt die Hülle (R42),
// notizbuchseiteFotografiert der eigene Merker; den Gegenstand gibt die Quest beim Knoten
// „vitrine_foto“.

// Runde 11 (13.11.2026): Vitrine nach dem Roman (roman/akt3_teil1.md, Kapitel 32): Victor sagt den
// Text der Führung auf, Ambrose erkennt seine Züge, Juno macht das Foto. Klang nach 21_Klangplan.md
// (Stille S46, dann ambrose.victor.einstimmig).

EXTERNAL beginneAufgaben(runde)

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
VAR speicherstiftErhalten = false
VAR held = "Du"
VAR victorLobbyGetroffen = false
VAR reiheTheoBestanden = false
VAR siliconBayAuswertungBestanden = false
VAR victorFalschGesagt = false
VAR notizbuchseiteFotografiert = false
VAR victorSeiteGegeben = false
VAR roboterGetroffen = false
VAR tabletNachtGesehen = false
VAR linGetroffen = false
// Aus der Hülle (R42), hier nur gelesen: Am Tag nach dem Clubkampf spricht Victor die Nadel an.
VAR nadelSiliconBay = 0
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Aus den Wegen (gibFund seite00 bis seite12), hier nur gelesen; lehrbuchAmbroseGesagt: Ambrose sagt
// seinen Satz an der Lehrbuch-Vitrine nur einmal.
VAR buchseiten = 0
VAR lehrbuchAmbroseGesagt = false

// ---------------------------------------------------------------- Victor

VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false
=== victor ===
{
- not victorLobbyGetroffen: -> victor_erstes_treffen
- not reiheTheoBestanden: -> victor_warten
- not siliconBayAuswertungBestanden: -> victor_berichte
- not victorFalschGesagt: -> victor_falsch
- else: -> victor_alltag
}

=== victor_erstes_treffen ===
~ victorLobbyGetroffen = true
// Spieltest Akt 3 (8.12.2026): Die Figur steht draußen am Brunnen (Szene silicon-bay-aussen), nicht in der Lobby.
{rivale} wartet draußen am Brunnen, das Telefon in der Hand. Darauf läuft ohne Ton eine Rede {rv_sein}es Vaters. #sprecher:erzaehler
Mein Vater hält heute drei Reden. Ich muss bei allen klatschen. #sprecher:victor #stimmung:muede
{nadelSiliconBay > 0:Du hast die Nadel von Dr. Lin. Gut.|{linGetroffen:Du warst schon bei Dr. Lin? Gut.|Geh erst zu Dr. Lin.}} Sie ist die Einzige hier, die noch ein Holzbrett hat. #sprecher:victor #stimmung:nachdenklich
-> END

=== victor_warten ===
Warst du schon bei Theo? Er misst alle – mich auch. #sprecher:victor #stimmung:nachdenklich
-> END

=== victor_berichte ===
// Lektorat 20.11.2026: Nach „Noch nicht“ läuft die Einleitung nicht noch einmal.
{speicherstiftErhalten:
    {rivale} sieht auf den Speicherstift in deiner Hand. #sprecher:erzaehler
    Hast du sie dir angesehen? #sprecher:victor #stimmung:nachdenklich
    -> wahl
}
~ speicherstiftErhalten = true
{rivale} steht vor dir, als hätte {rv_er} schon eine Weile gewartet. Dann hält {rv_er} dir einen Speicherstift hin. #sprecher:erzaehler
Die Spielberichte der Akademie. Alle Partien vom letzten Jahr, Training und Turnier. #sprecher:victor #stimmung:nachdenklich
Schau sie dir an. #sprecher:victor #stimmung:nachdenklich
* [„Warum?“]
- Weil ich sie mir angeschaut habe. Und ich will, dass jemand anders auch. #sprecher:victor #stimmung:nachdenklich
{rv_Er} sieht an dir vorbei. Dafür hat {rv_er}, schätzt du, den ganzen Tag gebraucht. #sprecher:erzaehler
- (wahl)
+ [Die Partien auswerten]
    ~ beginneAufgaben("siliconBay.auswertung")
    -> END
* [„Nicht jetzt.“]
    Gut. Aber nicht zu spät. #sprecher:victor #stimmung:nachdenklich
    -> END

=== victor_falsch ===
// Kapitel 33: die Auswertung mit Juno; Ambrose sieht auf das dunkle Tablet. Victors „Das ist
// falsch“ aus der Story-Bibel (Abschnitt 18.1) steht am Schluss.
~ victorFalschGesagt = true
// Stundenbrücke (Plan zeitbruecken_09-12.md a2, lang, 9.12.2026): Die Stunden vergehen als Bildfolge.
// Erst ein Satz, dann das Bild (S2, 23.12.2026): Wer jemanden anspricht, soll nicht ohne Antwort einen Tag verlieren.
Novas Partien lassen mir keine Ruhe. Sieh sie dir noch mal an. Übermorgen früh am Brunnen, ja? #sprecher:victor #stimmung:nachdenklich
Am Morgen holt dich Dash ab: Die Glasbrücke bei Nebel muss man gesehen haben. Unter euch nur Weiß, die Pfeiler ragen heraus. #sprecher:erzaehler #szenenbild:brueckeGlasbrueckeNebel #uhr:10
Am späten Nachmittag lichtet sich der Nebel. Dash zeigt auf die Akademie und erzählt, wer dort wie lange trainiert. #sprecher:erzaehler #szenenbild:brueckeGlasbrueckeAbend #uhr:17
{tabletNachtGesehen:Am Abend, im Hotelzimmer. Du sitzt bis Mitternacht auf dem Teppich, Juno am Telefon.|Am Abend, im Hotelzimmer. Juno und du sitzt bis Mitternacht auf dem Teppich.} #sprecher:erzaehler #uhr:abend #szenenbild:hotelzimmerAbend
Im Training spielt Nova vierundsiebzig Prozent, jede Woche, das ganze Jahr. Im Turnier achtundneunzig. #sprecher:erzaehler #musik:spannung
Vielleicht ist sie im Turnier besser. Manche sind das. #sprecher:juno #stimmung:nachdenklich
* [„Nicht so.“]
- Zug einunddreißig, ein Finale im Herbst: ein König ein Feld zur Seite, mitten im Angriff, ohne Grund. #sprecher:erzaehler
Der einzige Zug, der gewinnt. Das zeigt sich erst vierzehn Züge später. #sprecher:erzaehler
* [„Der ist zu gut.“]
- Kann ein Zug zu gut sein? #sprecher:juno #stimmung:ueberrascht
// Schweigt Ambrose (nach dem Tiefpunkt), fragt Juno (Lektorat 24.12.2026).
* {not ambroseSchweigt()} [„Okafor hätte ihn nicht gefunden. Big Joe nicht. Du?“]
* {ambroseSchweigt()} [„Okafor hätte ihn nicht gefunden. Big Joe nicht.“]
- {ambroseSchweigt():
    Und du? #sprecher:juno #stimmung:nachdenklich
    Du schüttelst den Kopf. #sprecher:erzaehler
- else:
    Ambrose sieht nicht auf die Stellung. Er sieht auf das Tablet auf dem Nachttisch, dunkel. #sprecher:erzaehler
    Er antwortet nicht gleich. #sprecher:erzaehler #pause
    Nein. Ich nicht. #sprecher:ambrose #stimmung:fern
}
* [Schlafen gehen]
- Am nächsten Morgen wartet {rivale} draußen am Brunnen. {rv_Er} hat dieselben Stellen gefunden. #sprecher:erzaehler #uhr:morgen #szenenbild:aus
Zum ersten Mal sagt {rv_er} es laut. #sprecher:erzaehler
Das ist falsch. #sprecher:victor #stimmung:ernst
Sag meinem Vater nichts. Noch nicht – ich muss nachdenken. #sprecher:victor #stimmung:muede
Die Rohdaten liegen im Serverraum. Theo kennt den Weg, frag ihn. #sprecher:victor #stimmung:nachdenklich
-> END

=== victor_alltag ===
{~Mein Vater hat gefragt, ob du gut bist, und ich hab „ja“ gesagt. Er hat nichts mehr gefragt.|{ausgangSiliconBayDash != "":Ich hab dir bei Dash zugesehen|Ich hab dir zugesehen}: Du lachst beim Spielen. Das hab ich nie gemessen.|Pass auf Nova auf. Sie hat keine Wahl, glaube ich.} #sprecher:victor #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Empfangsroboter

=== empfangsroboter ===
{roboterGetroffen:
    Willkommen zurück, Besucher. Ihre Genauigkeit wurde gespeichert. #sprecher:empfangsroboter #stimmung:laechelt
    -> END
}
~ roboterGetroffen = true
Ein Roboter mit freundlichem Bildschirmgesicht rollt heran. #sprecher:erzaehler
Willkommen bei Perfect Move. Wir machen Menschen besser. #sprecher:empfangsroboter #stimmung:laechelt
Bitte lächeln Sie für die Kamera. #sprecher:empfangsroboter #stimmung:laechelt
{(not abschiedGesehen and not ambroseSchweigt()):
    Er lächelt mit Absicht. Das ist unheimlicher als ein Geist. #sprecher:ambrose #stimmung:laechelt
    Glaube mir, ich weiß das. #sprecher:ambrose #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Vitrine der Hales (Szene 57)

=== vitrine ===
// Quests verfehlen (mittel-2, 20.11.2026, Befund c): Die Quest „Die fehlende Seite“ begann beim
// Berühren der Vitrine, ihr zweiter Schritt wartet auf Victors Seite an der Bergstation. Wer die
// Vitrine erst danach sah, blieb hängen. Jetzt beginnt sie in vitrine_erstmals (quests.json), und wer
// erst nach der Bergstation kommt, erkennt die Schrift und braucht die Quest nicht mehr.
{
- notizbuchseiteFotografiert and victorSeiteGegeben:
    Die Vitrine „Hale – Ingenieure seit 1850“. Die Seite, die hier fehlt, kennst du jetzt. #sprecher:erzaehler
    -> END
- notizbuchseiteFotografiert:
    Die Vitrine „Hale – Ingenieure seit 1850“. Das Notizbuch liegt aufgeschlagen, die Seite fehlt noch immer. #sprecher:erzaehler
    -> END
- victorSeiteGegeben: -> vitrine_spaet
}
-> vitrine_erstmals

=== vitrine_spaet ===
Die Vitrine „Hale – Ingenieure seit 1850“. Auf einem Pult liegt ein Notizbuch, Schachzüge in zwei Spalten. #sprecher:erzaehler
Die rechte Seite ist herausgerissen. Du kennst die Schrift: Die Seite lag an der Bergstation in {rivale}s Buch. #sprecher:erzaehler
{(not abschiedGesehen and not ambroseSchweigt()):
    Meine Züge links, seine Antwort fehlt. Wir wissen beide, wo sie ist. #sprecher:ambrose #stimmung:still
}
~ notizbuchseiteFotografiert = true
-> END

=== vitrine_erstmals ===
{rivale} kommt dazu und stellt sich neben dich vor das Glas. #sprecher:erzaehler #gehe:victorVitrine>held
Hale. Ingenieure seit 1850. Von der Brücke zum Algorithmus. #sprecher:victor #stimmung:stolz
{rivale} sagt es auf, weil es zur Führung gehört. Hinter dem Glas liegt ein Rechenschieber aus Elfenbein. #sprecher:erzaehler
Daneben eine Zeichnung, braun vom Alter, lauter Dreiecke. Du erkennst sie, bevor du die Unterschrift liest. #sprecher:erzaehler
Auf einem Pult ein Notizbuch. Schachzüge in zwei Spalten, jeder Buchstabe wie mit dem Lineal gezogen. #sprecher:erzaehler
Die linke Seite ist voll. Die rechte ist herausgerissen, sauber, dicht am Falz. #sprecher:erzaehler #musik:aus #geraeusch:aus
// Nach dem Abschied (abschiedGesehen) spricht Ambrose nicht mehr: gleich weiter mit Victor.
{abschiedGesehen or ambroseSchweigt(): -> seite_fehlt}
* [Warten]
- Ambrose macht keinen Laut. Diesmal weißt du, dass du warten musst. #sprecher:erzaehler #pause:3
Das sind meine Züge. Die linke Spalte, jeder einzelne. #sprecher:ambrose #stimmung:still #musik:ambrose.victor.einstimmig
Ich habe sie in Briefe geschrieben und gewartet. Und er hat sie eingetragen. #sprecher:ambrose #stimmung:still
Mit einem Lineal, vermutlich. #sprecher:ambrose #stimmung:still
Und die Seite, die fehlt. Das war seine Antwort. #sprecher:ambrose #stimmung:traurig
-> seite_fehlt

= seite_fehlt
Mein Vater sagt, die Seite war schon immer weg. #sprecher:victor #stimmung:nachdenklich
{(not abschiedGesehen and not ambroseSchweigt()):{rivale} hat Ambrose nicht gehört. }{rv_Er} sagt es, weil {rv_er} sieht, wohin du schaust. #sprecher:erzaehler
* [„Wer hat das geschrieben?“]
    -> vitrine_victor

// Victor zählt die Generationen ab; Juno macht das Foto (Kapitel 32).
=== vitrine_victor ===
{rv_Er} hält den Kopf ein wenig schief. #sprecher:erzaehler
Mein … der Urgroßvater vom Großvater meines Vaters. Er hat Brücken gebaut. #sprecher:victor #stimmung:nachdenklich
Er soll Schach gespielt haben. Per Post, mit irgendwem aus dem Süden. #sprecher:victor #stimmung:nachdenklich
Mein Vater sagt, es war die einzige Zeitverschwendung, die er sich erlaubt hat. #sprecher:victor #stimmung:bitter
-> vitrine_foto

=== vitrine_foto ===
~ notizbuchseiteFotografiert = true
{tabletNachtGesehen:Du machst ein Foto für Juno.|Juno macht ein Foto.} Der Blitz spiegelt sich in der Scheibe. Auf dem Foto sind alle Züge der linken Seite zu lesen. #sprecher:erzaehler
{(not abschiedGesehen and not ambroseSchweigt()):
    Ambrose steht vor dem Glas, die Hand erhoben, und rührt es nicht an. #sprecher:erzaehler #geist:ambrose
    Er hat sie aufgehoben. Meine Züge – in einem Buch. #sprecher:ambrose #stimmung:lacht
}
-> END

// Lektorat 19.11.2026: Zwischen Tiefpunkt (Port Delacroix) und Céleste schweigt Ambrose auch hier;
// wer in dieser Zeit zurückkommt, hörte ihn sonst (wie regeln/abwesenheit.ts, ambroseSprichtJetzt).
// Buchseiten (19.12.2026, Auftrag des Autors): eine zweite Vitrine mit einem alten Lehrbuch, dem
// Seiten fehlen; eine leise Verbindung zu den losen Seiten des Wanderers, ohne Titel und ohne
// Werbung. Das Szenenbild altesLehrbuch zeichnet S3 (bis dahin ein Platzhalter im Paket).
=== vitrine_lehrbuch ===
In der schmalen Glasvitrine neben dem Empfang steht ein altes Buch aus Leder aufrecht auf dem Sockel, an den Ecken abgewetzt. #sprecher:erzaehler #szenenbild:altesLehrbuch
Vom Titel sind nur ein paar matte Goldreste übrig. Wo früher ein Springer eingeprägt war, ist das Leder etwas heller. #sprecher:erzaehler
Auf dem Kärtchen davor steht: „Ein altes Buch über Schach, Besitzer unbekannt. Es fehlen einige Seiten.“ #sprecher:erzaehler
{buchseiten > 0 and not lehrbuchAmbroseGesagt and not abschiedGesehen and not ambroseSchweigt():
    ~ lehrbuchAmbroseGesagt = true
    Draußen auf den Wegen liegen lose Seiten, und hier liegt ein Buch, dem welche fehlen. #sprecher:ambrose #stimmung:nachdenklich
    Nicht alles, was man findet, gehört zu dem, was jemand vermisst. Aber manches. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

=== function ambroseSchweigt() ===
~ return tiefpunktGesehen and not ambroseSprichtWieder and not versoehnungGesehen
