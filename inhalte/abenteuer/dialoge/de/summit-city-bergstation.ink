// Ort: Bergstation der Seilbahn über Summit City (Akt 4), Plattform mit Geländer über den Wolken
// (Story-Bibel Abschnitt 29, Weltbeschreibung 5.10).
//
// Szene 88 „An der Bergstation“: Victor nach seiner Niederlage gegen Ward; Wahl „Dann spielen wir“
// oder „Erzähl“, freie Partie (Begegnung summitCity.victorFrei, ohne Uhr, jeder Ausgang führt
// weiter), danach gibt Victor Hales Seite weiter (übergreifende Quest „Die fehlende Seite“, Akt 3
// Szene 57). Versteckter Fund Murmeltierpfeife.
// Einstiege wie in orte.json: victor, fund_pfeife.
//
// Variablen: ausgangSummitCityVictorFrei setzt die Hülle (R42), „abgebrochen“ zählt wie nicht
// gespielt; victorKriseGesehen setzt summit-city-huette.ink; die übrigen setzt diese Datei.
// Die Pfeife kommt über gibFund; Ink merkt sie sich selbst (pfeifeGefunden).

// Runde 11 (13.11.2026): Kapitel 51 nach dem Roman (roman/akt4_teil1.md): Victor im Hemd am
// Geländer über den Wolken, „Ich will einmal verlieren dürfen“, die Partie auf Junos Reisebrett
// (die Stellung der Fernpartie wird abgebaut und gemerkt), sein erstes Lachen, die Seite mit
// „40. … b5“ und Hales vier Zeilen, „Was sagt er?“ (Gutachten M2.2, M2.6: Buch, Vater weiß es nicht,
// „Wer?“, Ambrose nickt). Klang: bergstation, victor.warm,
// ambrose.hale.grundton.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
// Reisefenster der Monatskarte (ansehen-dinge.ink, Reisezeichen); hatMonatskarte setzt die App.
EXTERNAL zeigeReisen()
VAR hatMonatskarte = false

VAR tageszeit = "tag"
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
VAR nadelSummitCity = 0
VAR wardLaurieGesagt = false
VAR held = "Du"
VAR victorGelacht = false
VAR victorKriseGesehen = false
VAR victorBergstationGesprochen = false
VAR victorSeiteGegeben = false
VAR brueckeBergGebeten = false
VAR brueckeBergGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Das Reisebrett ist abgebaut und Victor überredet. Eine VAR, weil die App jeden Dialog neu
// beginnt und Besuchszähler von Knoten dann wieder auf null stehen.
VAR victorReisebrettBereit = false
VAR ausgangSummitCityVictorFrei = ""
VAR pfeifeGefunden = false
// Aus silicon-bay-lobby.ink, ironwood-aussen.ink und der Hülle (nur gelesen).
VAR notizbuchseiteFotografiert = false
VAR einladungGesehen = false
VAR ausgangCapitalArenaFinale = ""
// Spielberichte aus Silicon Bay (Quest siliconBay.spielberichte), die Victor dort mitgab.
VAR speicherstiftErhalten = false
VAR siliconBayAuswertungBestanden = false

// ---------------------------------------------------------------- Victor

=== victor ===
{
- not victorKriseGesehen: -> victor_vorher
// Quests verfehlen (20.11.2026): Wer die Auswertung in Silicon Bay aufgeschoben hat, kann sie hier
// nachholen; nach dem Ende von Akt 3 steht Victor nicht mehr in der Lobby.
- speicherstiftErhalten and not siliconBayAuswertungBestanden: -> victor_berichte_spaeter
}
-> victor_weiter

=== victor_berichte_spaeter ===
Du hast meine Spielberichte noch. Schau sie dir an, bevor alles andere kommt. #sprecher:victor #stimmung:nachdenklich
+ [Die Partien auswerten]
    ~ beginneAufgaben("siliconBay.auswertung")
    -> END
+ [„Nicht jetzt.“]
    -> victor_weiter

=== victor_weiter ===
{
- victorSeiteGegeben: -> victor_alltag
- ausgangSummitCityVictorFrei == "sieg" or ausgangSummitCityVictorFrei == "remis" or ausgangSummitCityVictorFrei == "niederlage": -> victor_vor_seite
- victorBergstationGesprochen: -> victor_angebot
- else: -> victor_bergstation
}

=== victor_vorher ===
{rivale} steht draußen am Geländer der Plattform und hört etwas über einen Ohrstöpsel. Als {rv_er} dich sieht, nimmt {rv_er} ihn heraus. #sprecher:erzaehler
Nicht jetzt. Ich hab Vorbereitung. #sprecher:victor #stimmung:bitter
Mein Trainer sagt, ich darf mit niemandem spielen, der nicht im Plan steht. #sprecher:victor #stimmung:bitter
-> END

=== victor_bergstation ===
~ victorBergstationGesprochen = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 8): Die Karte zeigt nur Wolken; das Szenenbild wolkenmeer zeigt die Gipfel, deshalb steht der Satz wieder.
Unter der Plattform liegen die Wolken im Tal wie Milch in einer Schüssel. Die Gipfel ragen daraus hervor wie Inseln. #sprecher:erzaehler #musik:aus #szenenbild:wolkenmeer
{rivale} lehnt am Geländer, die weiße Jacke offen, als wäre {rv_ihm} nicht kalt. #sprecher:erzaehler #szenenbild:aus
* [Dich zwei Meter weiter ans Geländer stellen]
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 9): der Held stellt sich wirklich ein Stück weiter ans Geländer.
- Du sagst nichts. Von Mrs. Okafor hast du gelernt, wie man das macht. #sprecher:erzaehler #gehe:held>9,5
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 10): Seilrad und Gondel sind von der Plattform aus nicht zu sehen.
Hinter dir in der Halle summt das Seil, eine Gondel fährt hinunter. #sprecher:erzaehler
Ich war fünf, da hat er mir das erste Brett hingestellt. Das Einzige, bei dem man immer weiß, wer besser ist. #sprecher:victor #stimmung:nachdenklich
Mit sieben hab ich ihn geschlagen. Er hat sich so gefreut. #sprecher:victor #stimmung:bitter
Danach hat er aufgehört, mit mir zu spielen. #sprecher:victor #stimmung:bitter
Seit acht Jahren rechnet er nur noch nach. Jede Partie. #sprecher:victor #stimmung:bitter
Er schickt mir die Kurve. #sprecher:victor #stimmung:bitter
* [„Einundsiebzig Prozent. Meine. Menschlich, hat Theo gesagt.“]
- {rv_Er} gibt ein Geräusch von sich, das fast ein Lachen ist. #sprecher:erzaehler
Ich hab die Brücke gesehen und gedacht: Das ist zu einfach, das hätte es doch gesagt. #sprecher:victor #stimmung:nachdenklich
Ich weiß nicht mehr, welche Züge meine sind. #sprecher:victor #stimmung:bitter
Ich will einmal verlieren dürfen. Einfach so. #sprecher:victor #stimmung:bitter
Ohne dass jemand nachrechnet. Ohne Kurve. #sprecher:victor #stimmung:bitter
+ [Junos Reisebrett aus der Jacke holen]
    -> victor_spielen
+ [„Gleich.“]
    -> victor_angebot

=== victor_angebot ===
Ich bleib hier. Hier oben ruft keiner an, kein Netz. #sprecher:victor #stimmung:nachdenklich
+ [Junos Reisebrett aus der Jacke holen]
    -> victor_spielen
+ [„Gleich.“]
    -> END

=== victor_spielen ===
// Zweiter Besuch (abgebrochene Partie): das Brett ist schon abgebaut, Victor schon überredet.
{victorReisebrettBereit: -> victor_spielen_wieder}
Auf dem Reisebrett steht die Stellung, die niemand anrührt. #sprecher:erzaehler #musik:bergstation
Du nimmst die Figuren herunter, eine nach der anderen, und merkst dir, wo sie hingehören. #sprecher:erzaehler
+ [„Ohne Uhr. Ohne Gerät. Es zählt für nichts.“]
- Das ist ein Kinderbrett. #sprecher:victor #stimmung:nachdenklich
+ [„Juno verliert darauf seit Jahren, und es geht ihr gut.“]
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 9): {rivale} kommt sichtbar herüber.
- {rv_Er} sieht dich an. Dann kommt {rv_er} herüber. #sprecher:erzaehler #gehe:victor>held
~ victorReisebrettBereit = true
~ beginnePartie("summitCity.victorFrei")
-> END

=== victor_spielen_wieder ===
Das Reisebrett liegt noch zwischen euch, die Figuren in der Grundstellung. {rivale} rückt wieder heran. #sprecher:erzaehler
~ beginnePartie("summitCity.victorFrei")
-> END

// Stundenbrücke (Plan zeitbruecken_09-12.md a2, mittel, 9.12.2026): Nach der Partie bis zum Sonnenuntergang
// wartet {held} an der Aussicht ({rivale} bittet darum).
=== victor_vor_seite ===
{brueckeBergGesehen: -> victor_seite}
// Befund des Autors 13.12.2026 (Foto 22): Ansprechen startet das Warten; „noch nicht“ gibt es
// nicht mehr, weil das Warten zu jeder Zeit geht (die Uhr läuft bis zum Abend, nie über ihn hinaus).
{brueckeBergGebeten: -> victor_warten_wahl}
~ brueckeBergGebeten = true
Bleib bis Sonnenuntergang. Ich will dir etwas zeigen. #sprecher:victor #stimmung:nachdenklich
-> victor_warten_wahl

=== victor_warten_wahl ===
{
- tageszeit == "abend" or tageszeit == "nacht":
    {rivale} sieht über die Wolken. #sprecher:erzaehler #gehe:victor>held
    Jetzt ist es so weit. #sprecher:victor #stimmung:nachdenklich
    -> victor_seite
}
Die Aussicht ist da drüben. Sie ist besser als jede Eröffnung. #sprecher:victor #stimmung:laechelt
+ [Mit {rivale} am Geländer warten]
    -> aussicht_warten
+ [„Später.“]
    -> END

=== aussicht_warten ===
~ brueckeBergGesehen = true
// Uhr nur noch zum Abend (#uhr:abend bleibt abends und nachts stehen, 13.12.2026): #uhr:15 und
// #uhr:17 sprangen auf den nächsten Tag, wenn man später wartete.
Du lehnst am Geländer und siehst zu, wie die Gondeln ins Weiß tauchen und wieder auftauchen. Unten am Fels pfeift ein Murmeltier. #sprecher:erzaehler #gehe:held>9,5
Die Wolken wandern. Du zählst Gondeln, dann Gipfel, dann gar nichts mehr. #sprecher:erzaehler
Hinter dir sagt {rivale}: „Jetzt.“ #sprecher:erzaehler #uhr:abend #gehe:victor>held
-> victor_seite

=== victor_seite ===
~ victorSeiteGegeben = true
{victorGelacht:{rv_Er} hat gelacht, mitten in der Partie. Zum ersten Mal.|Wer gewonnen hat, ist nicht wichtig. {rivale} sieht leichter aus als vorher.} #sprecher:erzaehler #musik:victor.warm
Ein Hale, der lächelt. Ich habe zu lange gewartet, um das zu sehen. #sprecher:ambrose #stimmung:still
* [{rv_Ihm} zusehen]
- {tageszeit == "nacht":Über den Wolken stehen die ersten Sterne, das Weiß darunter leuchtet blau.|Die Sonne kommt unter die Wolken, alles wird rot.} #sprecher:erzaehler #uhr:abend #licht:abendrot
{rivale} greift in die Innentasche der Jacke. Ein Buch, klein und alt, in Leinen gebunden. #sprecher:erzaehler
Das hat meinem Großvater gehört. Er hat es mir gegeben, als ich sieben war. #sprecher:victor #stimmung:nachdenklich
Mein Vater weiß nicht, dass ich es habe. #sprecher:victor #stimmung:nachdenklich
Er hat gesagt, da ist etwas drin, das soll ich aufheben. Es sei wertlos. #sprecher:victor #stimmung:nachdenklich
Aber man hebe es auf. #sprecher:victor #stimmung:nachdenklich
* [Hinsehen]
- Zwischen den letzten Seiten liegt ein Blatt, herausgerissen, sauber, dicht am Falz. Die Schrift ist klein und senkrecht. #sprecher:erzaehler #musik:aus #pause:2
{
- notizbuchseiteFotografiert and einladungGesehen:
    In Silicon Bay hast du auf das Notizbuch gestarrt. In Ironwood auf ein Geländer. #sprecher:victor #stimmung:nachdenklich
- notizbuchseiteFotografiert:
    In Silicon Bay hast du auf das Notizbuch gestarrt, als würdest du es kennen. #sprecher:victor #stimmung:nachdenklich
- einladungGesehen:
    In Ironwood hast du auf ein Geländer gestarrt, als stünde da etwas. #sprecher:victor #stimmung:nachdenklich
- else:
    Du siehst manchmal auf Dinge, die keiner sonst sieht. #sprecher:victor #stimmung:nachdenklich
}
Und du redest mit einem Brett. #sprecher:victor #stimmung:nachdenklich
Ich hab meinen Vater gefragt, wer der Mann aus dem Süden war. Er hat es nicht gewusst. #sprecher:victor #stimmung:nachdenklich
Ich glaub, du weißt es. #sprecher:victor #stimmung:nachdenklich
-> victor_blatt

// Kapitel 51: Hales Antwort von 1867; Ambrose liest sie. Danach „Was sagt er?“.
=== victor_blatt ===
Mein Großvater hat gesagt, das hat schon sein Großvater gesagt. Für den Tag, an dem jemand weiterspielt. #sprecher:victor #stimmung:nachdenklich
„März 1867. 40. … b5.“ Und darunter, in derselben Schrift, vier Zeilen. #sprecher:erzaehler
„Whitlocks vierzigster Zug kam mit der Nachricht seines Todes. Ich habe meinen notiert, wie es sich gehört.“ #sprecher:erzaehler
„Ich werde ihn niemandem schicken können. Für den Tag, an dem jemand weiterspielt.“ #sprecher:erzaehler
* [Ambrose ansehen]
- Er hat geantwortet. #sprecher:ambrose #stimmung:still #pause:2 #musik:ambrose.hale.grundton
Einem Toten. Wie es sich gehört. b5. #sprecher:ambrose #stimmung:laechelt
Natürlich b5. Der gewissenhafte, unerträgliche … #sprecher:ambrose #stimmung:laechelt
Ein Hale. Ur-ur-ur … #sprecher:ambrose #stimmung:lacht
Herrje. Ein Hale eben. #sprecher:ambrose #stimmung:lacht
Was sagt er? #sprecher:victor #stimmung:ueberrascht #pause:2
* [„Wer?“]
- Der, mit dem du redest. Ich hab dir geschrieben, dass ich dir glaube. #sprecher:victor #stimmung:nachdenklich
Wegen des Bretts. #sprecher:victor #stimmung:nachdenklich
Du siehst zu Ambrose. Er nickt. #sprecher:erzaehler #pause #geist:ambrose
* [„Er sagt, dein Vorfahr war gewissenhaft und unerträglich.“]
- „Und dass er ein Leben und länger auf diesen Zug gewartet hat.“ #sprecher:erzaehler
Wie ist er? Der Zug. #sprecher:victor #stimmung:laechelt
Ist er gut? #sprecher:victor #stimmung:laechelt
Sag {rv_ihm}, er ist genau der, den ich an seiner Stelle auch gespielt hätte. #sprecher:ambrose #stimmung:froh
Und dass das die größte Unverschämtheit ist, die mir je begegnet ist. #sprecher:ambrose #stimmung:lacht
{rivale} löst das Blatt heraus und gibt es dir. Dann steckt {rv_er} das Buch ein. #sprecher:erzaehler
// Plausibilität (11.12.2026): {rivale} kommt später nach Ghost Town; hier bittet {rv_er} darum, Bescheid zu bekommen.
Wenn ihr herausfindet, wo er gestorben ist, schreibt mir. Ich will dabei sein. #sprecher:victor #stimmung:nachdenklich
Gehen wir runter zur Hütte? Ward wartet mit deiner Partie, und ich will zusehen. #sprecher:victor #stimmung:laechelt
-> END

=== victor_alltag ===
// Lektorat 19.11.2026: Nach dem Weg zur Hütte sitzt Victor dort am Kamin (ward_laurie); hier oben
// ist er nur kurz, bis zum Clubkampf.
{
- wardLaurieGesagt and nadelSummitCity == 0:
    Ich bin nur kurz rauf, wegen der Aussicht. Unten wartet Ward mit deiner Partie. #sprecher:victor #stimmung:laechelt
- ausgangCapitalArenaFinale != "" and ausgangCapitalArenaFinale != "abgebrochen":
    {~Hier oben ist kein Netz. Ich komme immer noch her.|Mein Vater fährt jetzt manchmal mit hoch und sagt nichts. Das ist schön.} #sprecher:victor #stimmung:laechelt
- else:
    {~Hier oben ist kein Netz. Ich komme jetzt öfter her.|Mein Vater hat dreimal angerufen. Ich ruf morgen zurück, vielleicht.|Wenn wir beide durchkommen, spielen wir in der Arena gegeneinander. Ich freu mich drauf.} #sprecher:victor #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Fund

=== fund_pfeife ===
{pfeifeGefunden:
    Unter der Wartebank liegt nur noch eine leere Bonbontüte. #sprecher:erzaehler
    -> END
}
~ pfeifeGefunden = true
Unter einer der Wartebänke liegt eine kleine Holzpfeife. Du pfeifst hinein. #sprecher:erzaehler
Draußen am Hang pfeift etwas zurück. #sprecher:erzaehler
{not abschiedGesehen:
    Pfeif, und sie pfeifen zurück. Murmeltiere sind höflicher als die meisten Menschen. #sprecher:ambrose #stimmung:lacht
}
~ gibFund("murmeltierpfeife")
-> END

// >>> Runde 6 (mittel-4)
=== fahrplan ===
Der Fahrplan der Seilbahn: jede halbe Stunde eine Gondel, bei Sturm keine. Darunter ein Zettel: „Schachbretter bitte nicht in der Gondel liegen lassen.“ #sprecher:erzaehler
{hatMonatskarte:
    Deine Monatskarte gilt in jeder Stadt, in der du schon warst. #sprecher:erzaehler
    ~ zeigeReisen()
}
-> END
// <<< Runde 6 (mittel-4)

// Aussicht vom Geländer der Plattform (Umbau 15.11.2026: Plattform mit Wolkenmeer, Wunsch des Autors).
=== aussicht ===
// Szenenbild Wolkenmeer (Spieltest P6 Akt 4, 8.12.2026): Abendlicht, nachts ohne Bild.
{brueckeBergGebeten and not brueckeBergGesehen: -> aussicht_warten}
{tageszeit != "nacht":
    Hinter dem Geländer fällt der Fels senkrecht ab. Darunter wogt das Wolkenmeer bis an den Horizont, weiß und lautlos; ein paar Gipfel stehen darin wie Figuren auf einem leeren Brett. #sprecher:erzaehler #szenenbild:wolkenmeer
    Am Seil gleitet eine Gondel hinunter und taucht ins Weiß, als ginge sie unter. #sprecher:erzaehler
- else:
    Hinter dem Geländer fällt der Fels senkrecht ab. Darunter wogt das Wolkenmeer bis an den Horizont, weiß und lautlos; ein paar Gipfel stehen darin wie Figuren auf einem leeren Brett. #sprecher:erzaehler
    Am Seil gleitet eine Gondel hinunter und taucht ins Weiß, als ginge sie unter. #sprecher:erzaehler
}
-> END

// Gutachten M2.9: geführter Moment in der freien Partie (begegnungen.json, summitCity.victorFrei, ab dem
// fünften Zug). Wie victor_gabel nur als Partiemoment erreichbar (anbindung/Momentzeile.tsx); die
// Gesamtsimulation spielt keine Züge und führt beide deshalb unter „Nie erreichte Knoten“.
=== victor_luftig ===
Den hab ich einfach so gezogen, ohne Plan. Warum hab ich das gemacht? #sprecher:victor #stimmung:ueberrascht
+ [„Weiß ich nicht. Wie fühlt es sich an?“]
- {rv_Er} denkt nach, ernsthaft, mit schiefem Kopf. #sprecher:erzaehler
Komisch. Luftig. #sprecher:victor #stimmung:laechelt
-> END

// Gutachten M2.9: Victors erstes Lachen bei einer Gabel in der freien Partie (Merkmal gabel).
=== victor_gabel ===
{victorGelacht: -> END}
~ victorGelacht = true
{rivale} starrt auf das Brett. Und dann lacht {rv_er}. #sprecher:erzaehler #musik:aus
Eine Gabel. Eine ganz gewöhnliche Gabel! #sprecher:victor #stimmung:lacht
Ich hab die nicht gesehen! #sprecher:victor #stimmung:lacht
Das ist so dumm. Das ist so schön dumm. #sprecher:victor #stimmung:lacht
-> END
