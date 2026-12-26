// Ort: Saloon in Ghost Town (Akt 4): Schwingtür, staubiger Tisch mit dem Brett, das versteckte
// Postreiterabzeichen hinter dem Tresen (Story-Bibel 28 und 30).
//
// Szenen der Bibel (Abschnitt 29): der Auslöser des Flashbacks „Die letzte Kerze“ (Szene 99: nach
// dem Abzeichen führt die Treppe im Laden in erinnerung-siedlung.ink, ghost-town-laden.ink) und
// 100 Die Fernpartie (Hauptquest ghostTown.fernpartie, Begegnung ghostTown.fernpartie aus der Duell-Stellung von Abschnitt 35,
// Karten gesperrt). Einstiege wie in orte.json: victor, brett, fund_abzeichen.
//
// Variablen: ausgangGhostTownFernpartie und hatLaterne setzt die Hülle (R42); briefGelesen setzt
// desert-springs-antiquariat.ink, hatHalesSeite die Hülle aus dem Besitz (Gegenstand halesSeite,
// Quest siliconBay.fehlendeSeite), victorSeiteGegeben summit-city-bergstation.ink (Szene 88), grabGesehen ghost-town-aussen.ink, kerzeGesehen erinnerung-siedlung.ink; die übrigen
// setzt diese Datei. Funde merkt sich Ink zusätzlich selbst.

EXTERNAL beginnePartie(begegnung)
EXTERNAL gibFund(kennung)

VAR endeGhostTownFernpartie = ""
VAR goldmineOffen = false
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
VAR grabGesehen = false
VAR kerzeGesehen = false
VAR briefGelesen = false
VAR hatHalesSeite = false
VAR victorSeiteGegeben = false
VAR hatLaterne = false
VAR abzeichenGefunden = false
VAR ausgangGhostTownFernpartie = ""
VAR fernpartieGespielt = false
VAR victorSaloonGetroffen = false
VAR ausgangCapitalArenaFinale = ""
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Von der App beim Öffnen gesetzt (regeln/ortstreue.ts, oberwelt/useAusloeser.ts): Am Abend erzählt
// der Fund des Abzeichens den nächsten Tag (uhrfolge „sprung“, Prüfauftrag 18.12.2026).
VAR tageszeit = "tag"
// Die Fernpartie steht auf dem Brett (Victors b5 ist gezogen). Eine VAR, weil die App jeden Dialog
// neu beginnt und Besuchszähler von Knoten dann wieder auf null stehen.
VAR fernpartieAufgebaut = false
VAR held = "Du"

// ---------------------------------------------------------------- Victor und die Fernpartie

=== victor ===
{
// Victor steht erst nach dem Grab im Saloon (orte.json, wenn grabGesehen; sein Bus kommt am Grab).
- not kerzeGesehen: -> victor_wartet
- ausgangGhostTownFernpartie == "" or ausgangGhostTownFernpartie == "abgebrochen": -> victor_aufstellen
- not fernpartieGespielt: -> victor_nach_fernpartie
- else: -> victor_alltag
}

=== victor_wartet ===
~ victorSaloonGetroffen = true
{rivale} stellt Figuren auf, nimmt sie wieder weg, stellt sie neu auf. #sprecher:erzaehler
Mir fehlt noch etwas. Whitlock muss doch seinen letzten Zug irgendwo aufgeschrieben haben. #sprecher:victor #stimmung:nachdenklich
// Plausibilität (11.12.2026): Ambrose weiß von Gideon, wo der Postreiter wartete (Erinnerung, letzter_brief).
Hinter dem Tresen. Gideon hat mir gesagt, der Postreiter wartet hier unten im Saloon. #sprecher:ambrose #stimmung:fern
-> END

=== victor_aufstellen ===
// Kapitel 58 (Roman): Aufbau der Fernpartie unter dem Loch im Dach (Musik fernpartie: zu jedem
// Fragment vier Takte des Fundorts, immer leiser), dann Victors b5 (holz_zug, b5).
// Zweiter Besuch (nach „Gleich.“ oder abgebrochener Partie): die Stellung steht schon.
{fernpartieAufgebaut: -> fernpartie_bereit}
~ victorSaloonGetroffen = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 5): Kein Besen, kein Rücken: Der Tisch steht im Bild schon unter dem Lichtschein; Pruitt hat schon gefegt.
// Browserdurchgang (24.12.2026): {rivale} steht in der Nacht nach der Erinnerung hier (orte.json, nachtszene). Wer
// erst am Morgen kommt, hört keinen Satz über „heute“.
{tageszeit == "morgen" or tageszeit == "tag":Gut, dass du da bist. Jetzt haben wir Licht.|Nicht mehr heute. Morgen, bei Licht.} #sprecher:victor #stimmung:nachdenklich
// Verifizierer (Teil 154): Wer mittags kommt, spielt gleich; sonst sprang die Uhr auf den nächsten Morgen.
{tageszeit == "tag":
    Der Saloon ist gefegt, bis in die Ecken, als käme Besuch. #sprecher:erzaehler
- else:
    Am Morgen hat Mr. Pruitt den Saloon gefegt, bis in die Ecken, als käme Besuch. #sprecher:erzaehler #uhr:morgen #szenenbild:brueckeGhostMorgen
}
Auf den Spieltisch fällt die Sonne in einer schrägen Säule durch das Loch im Dach. #sprecher:erzaehler #szenenbild:aus
Ich hab hier dreißig Jahre nach Gold gesucht. Ich glaub, ich hab die ganze Zeit auf was anderes gewartet. #sprecher:pruitt #stimmung:nachdenklich
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 6 und 7): Auf dem Tisch liegt schon das alte Saloonbrett; {held} und {rivale} gehen an den Tisch (vorher standen sie drei Felder daneben).
Du schiebst das alte Brett des Saloons beiseite und legst deins auf den Tisch. Altes Holz, dunkle Ecken. #sprecher:erzaehler #bild:tagebuch_zettel #gehe:held>6,8;victor>11,8 #schwenk:gt10TischDunkel
A. W. 1857. Daneben Junos Tagebuch mit acht eingeklebten Zetteln, von Maple Falls bis Summit City. #sprecher:erzaehler
{briefGelesen:
    Und Hales Brief mit dem gebrochenen Siegel, auf der Rückseite vier Züge in senkrechter Schrift. #sprecher:erzaehler
}
{
- hatHalesSeite:
    Du legst die ausgefranste Seite daneben, die {rivale} dir an der Bergstation gegeben hat. #sprecher:erzaehler
- victorSeiteGegeben:
    {rivale} schlägt {rv_sein} Buch hinten auf. Die Seite liegt da, ausgefranst an einem Rand. #sprecher:erzaehler
- else:
    {rivale} zieht eine vergilbte Seite aus {rv_sein}em Buch. Für den Tag, an dem jemand weiterspielt. #sprecher:erzaehler
}
// Victoria hat noch kein Stuhlbild (N3423 Nachtrag): Die Rivalin steht, Victor sitzt.
{rivalin:
    Du setzt dich, {rivale} bleibt dir gegenüber am Tisch stehen. #sprecher:erzaehler #gehe:victor>10,9
- else:
    Ihr setzt euch einander gegenüber. #sprecher:erzaehler #stelle:victor>10,8>sitzt:links
}
Wer baut auf? #sprecher:victor #stimmung:nachdenklich #bild:aus #stelle:held>7,8>sitzt:rechts
+ [„Wir beide.“]
- Von vorn, Zug um Zug, wie man eine Geschichte vorliest. Du ziehst für Weiß, {rivale} für Schwarz. #sprecher:erzaehler #musik:fernpartie #szenenbild:saloonFernpartie
Der Bauer, der sich im vierten Zug anbietet. Mein Gambit. #sprecher:ambrose #stimmung:froh
Er hat es angenommen. Ich war so erleichtert. #sprecher:ambrose #stimmung:froh
Der Springer im sechsundzwanzigsten. Hier habe ich drei Wochen nachgedacht. #sprecher:ambrose #stimmung:lachtOhneSpott
Über einen Springerzug, drei Wochen. Ich! #sprecher:ambrose #stimmung:lachtOhneSpott
Dann der fünfunddreißigste. Ein Läufer schlägt den Bauern vor dem König. #sprecher:erzaehler
Gleich darauf ein Springer. #sprecher:erzaehler
Zwei. Er opfert zwei Figuren hintereinander. #sprecher:victor #stimmung:ueberrascht
+ [„Stimmt es?“]
- {rv_Er} rechnet, mit schiefem Kopf, lange. #sprecher:erzaehler
Ja. Knapp. #sprecher:victor #stimmung:laechelt
Aber ja. Der hat nicht einfach gehofft, oder? #sprecher:victor #stimmung:laechelt
Dreimal nachgerechnet. Und dann habe ich gehofft. #sprecher:ambrose #stimmung:laechelt
Die letzten Züge kennst du aus einem Zimmer mit Rosen. Der König schlägt die Dame, einen Schritt ins Freie. #sprecher:erzaehler
Es ist die Stellung, die du an einem Abend im Spätsommer unter einer Decke gefunden hast. Schwarz am Zug. #sprecher:erzaehler #musik:aus
Seit hundertsechzig Jahren. #sprecher:erzaehler #pause:3
{hatHalesSeite:{rivale} nimmt die Seite vom Tisch. 40. … b5. {rv_Er} fasst den Bauern an.|{rivale} legt die Seite neben das Brett. 40. … b5. {rv_Er} fasst den Bauern an.} #sprecher:erzaehler
Darf ich? #sprecher:victor #stimmung:nachdenklich
{rv_Er} fragt nicht dich. #sprecher:erzaehler
Sag {rv_ihm}, es wäre mir eine Ehre. #sprecher:ambrose #stimmung:riss
{rivale} schiebt den Bauern vor. Ein Feld – Holz auf Holz. #sprecher:erzaehler #klang:holz_zug #musik:b5 #pause:3
So. So. #sprecher:ambrose #stimmung:friedlich
Da ist er. #sprecher:ambrose #stimmung:friedlich
~ fernpartieAufgebaut = true
Diese Partie gehört euch. Keine Karten. #sprecher:ambrose #stimmung:laechelt
Kein Wort von mir. Die ersten Züge liegen auf der Hand. Danach gehört sie dir. #sprecher:ambrose #stimmung:laechelt
+ [„Ich spiele für dich.“]
- Nein. Du spielst für dich, mit meinen Figuren. #sprecher:ambrose #stimmung:nachdenklich
Das ist ein Unterschied, und er ist mir wichtig. #sprecher:ambrose #stimmung:nachdenklich
Ein Turm gegen zwei Springer. Du stehst besser. #sprecher:erzaehler #musik:aus
Aber zwei Springer sind wie zwei Hunde, die ein Schaf nicht aus den Augen lassen. #sprecher:erzaehler
+ [Anfangen]
    ~ beginnePartie("ghostTown.fernpartie")
    -> END
+ [„Gleich.“]
    Hundertsechzig Jahre. Ein paar Minuten mehr schaden nicht. #sprecher:victor #stimmung:laechelt
    -> END

=== fernpartie_bereit ===
Die Stellung steht noch unter dem Loch im Dach. {rivale}s Bauer steht auf b5. #sprecher:erzaehler
Diese Partie gehört euch. Kein Wort von mir. #sprecher:ambrose #stimmung:laechelt
+ [Anfangen]
    ~ beginnePartie("ghostTown.fernpartie")
    -> END
+ [„Gleich.“]
    Ich warte. Darin ist meine Familie gut, hab ich gehört. #sprecher:victor #stimmung:laechelt
    -> END

// ---------------------------------------------------------------- Partiemomente (Kapitel 58)
// begegnungen.json ghostTown.fernpartie: Ambrose hält sein Schweigen nicht ganz; später zählt
// {held} dreimal und weiß es nicht. Stellungsneutral.

=== fernpartie_wie_er ===
{rv_Sein}e Springer decken einander, einer auf c6, einer auf e5. Eine Brücke aus zwei Pferden. Dahinter laufen {rv_sein}e Bauern los, einer nach dem anderen. #sprecher:erzaehler
Ambrose hat versprochen zu schweigen. Jetzt flüstert er doch, mehr zu sich als zu dir. #sprecher:erzaehler
{rv_Er} spielt wie er. Genau wie er. #sprecher:ambrose #stimmung:still
Nichts Überflüssiges. #sprecher:ambrose #stimmung:still
-> END

=== fernpartie_zaehlen ===
Es gibt vielleicht einen Weg. Er ist schmal. #sprecher:erzaehler
Du zählst. Dreimal. #sprecher:erzaehler
Du weißt es nicht. #sprecher:erzaehler #pause:2
-> END

=== victor_nach_fernpartie ===
// Kapitel 58, Schluss: jeder Ausgang führt weiter, Ambroses Schlusssatz bleibt derselbe
// (ambrose.schluss, zum ersten Mal mit Schlusston). Porträt „weint und lächelt“ nur hier.
~ fernpartieGespielt = true
// Spieltest 0.3.181: Nach der Partie war {rivale} nicht im Bild; beide sitzen noch am Tisch.
{rivalin:
    Du sitzt noch am Tisch, {rivale} steht dir gegenüber. #sprecher:erzaehler #stelle:held>7,8>sitzt:rechts #gehe:victor>10,9
- else:
    Ihr sitzt noch einander gegenüber am Tisch. #sprecher:erzaehler #stelle:held>7,8>sitzt:rechts #stelle:victor>10,8>sitzt:links
}
// Gutachten M3.7: stellungsneutral; eine Niederlage erzählt das Spiel hier als Remis.
{ausgangGhostTownFernpartie == "sieg":
    {rivale} sieht lange auf das Brett. Dann gibt {rv_er} dir die Hand. #sprecher:erzaehler
- else:
    {endeGhostTownFernpartie == "matt":Matt. Ich hab zweimal hingesehen, bevor ich es geglaubt habe.|Mehr ist hier nicht zu holen. Remis?} #sprecher:victor #stimmung:laechelt
    -> verzaehlt ->
}
Ambrose steht neben dem Tisch und sieht auf das ganze Brett. Er weint. #sprecher:erzaehler #stimmung:weintUndLaechelt #musik:aus #geist:ambrose
Es läuft ihm über das Gesicht, und er lächelt dabei. #sprecher:erzaehler #stimmung:weintUndLaechelt #pause:3
Hundertsechzig Jahre. Und sie ist schön. #sprecher:ambrose #stimmung:weintUndLaechelt
Sie ist zu Ende. Jemand hat sie zu Ende gespielt. #sprecher:ambrose #stimmung:nachdenklich
Ein Kind, das zählt und hofft, und {rivalin:eine|ein} Hale. #sprecher:ambrose #stimmung:laechelt
Ich wollte eine Partie ohne Makel. Mein ganzes Leben, und danach noch einmal so lang. #sprecher:ambrose #stimmung:nachdenklich
Vierzig Züge von mir. Einer von ihm, den er einem Toten geschrieben hat. #sprecher:ambrose #stimmung:laechelt
Und eure, mit allem, was ihr gewagt habt. #sprecher:ambrose #stimmung:laechelt
Er wischt sich über die Augen. #sprecher:erzaehler #pause:2
Nicht makellos. Schön. #sprecher:ambrose #stimmung:friedlich #musik:ambrose.schluss
{ausgangGhostTownFernpartie == "sieg": Gewonnen. Ich habe es nie gebraucht, und es freut mich trotzdem wie einen Jungen am Kai. #sprecher:ambrose #stimmung:froh}
Die beste Partie, die ich je gespielt habe. Ich hab eine Stunde lang an nichts gedacht, nur daran. #sprecher:victor #stimmung:laechelt
{hatHalesSeite:
    {rv_Er} schreibt mit Junos Bleistift etwas unter die Seite. Du siehst nicht, was. #sprecher:erzaehler
    Dann schiebt {rv_er} dir die Seite wieder hin. #sprecher:erzaehler
- else:
    {rv_Er} schreibt mit Junos Bleistift etwas unter die Seite. Du siehst nicht, was. #sprecher:erzaehler
    {rv_Er} legt sie zurück in {rv_sein} Buch. #sprecher:erzaehler
}
Für den Tag, an dem wieder jemand weiterspielt. #sprecher:victor #stimmung:nachdenklich
In der Tür nimmt Mr. Pruitt den Hut ab. #sprecher:erzaehler
Bleibt über Nacht. Wenn es dunkel ist, stehen über Ghost Town mehr Sterne als Häuser. #sprecher:pruitt #stimmung:laechelt
~ gibFund("schlussstellungFernpartie")
-> END

= verzaehlt
* [„Es tut mir leid.“]
* {endeGhostTownFernpartie == "matt"} [„Ich hab das Matt nicht gesehen.“]
* {endeGhostTownFernpartie != "matt"} [„Sie ist remis.“]
- {held}. #sprecher:ambrose #stimmung:nachdenklich
->->

=== victor_alltag ===
{~Mein Vater hat angerufen. Ich bin nicht rangegangen, morgen vielleicht.|Die Hales und die Whitlocks an einem Brett. Mein Großvater hätte das gern gesehen.|{ausgangCapitalArenaFinale != "" and ausgangCapitalArenaFinale != "abgebrochen":Das Finale war die zweitschönste Partie. Die schönste stand hier.|Wenn wir beide durchkommen, sehen wir uns im Finale. Ich freu mich drauf.}} #sprecher:victor #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Brett und Abzeichen

=== brett ===
{fernpartieGespielt:
    Auf dem Brett steht noch die Schlussstellung der Fernpartie. Niemand räumt sie weg. #sprecher:erzaehler
- else:
    Ein altes Brett auf einem staubigen Tisch. Eine Figur fehlt, ein Springer. #sprecher:erzaehler
}
-> END

=== fund_abzeichen ===
// Kapitel 57 (Roman): In der Nacht im Saloon; im Zimmer über dem Laden hängt noch ein Fetzen
// Rosentapete. Danach führt die Treppe im Laden in die Erinnerung (ghost-town-laden.treppe,
// erinnerung-siedlung.kerze); das Abzeichen selbst ist nur ein Fund fürs Album.
{
- abzeichenGefunden:
    Hinter dem Tresen ist nichts mehr. Das Abzeichen trägst du bei dir. #sprecher:erzaehler
    -> END
- not grabGesehen:
    Hinter dem Tresen ist es dunkel und staubig. Hier liegt nur Gerümpel. #sprecher:erzaehler
    -> END
}
~ abzeichenGefunden = true
// Stundenbrücke (Plan zeitbruecken_09-12.md a2, lang, 9.12.2026): Die Stunden vergehen als Bildfolge.
Mr. Pruitt kommt von der Schwingtür herüber. #sprecher:erzaehler #gehe:pruitt>held
Hinter dem Tresen ist nur Staub. Kommt mit, ich zeig euch was Besseres: die alte Mine. #sprecher:pruitt #stimmung:laechelt
{tageszeit == "abend" or tageszeit == "nacht":Am nächsten Nachmittag|Am Nachmittag} steht ihr vor der Mine. Mit dem Metalldetektor {goldmineOffen:deutet er zwischen den alten Brettern hindurch in den Stollen: Da drin liegt noch Gold, aber weiter als bis zur Kammer geht keiner.|deutet er auf den vernagelten Eingang: Da drin liegt noch Gold, aber hinein geht keiner.} #sprecher:erzaehler #szenenbild:brueckeMineEingang #uhr:14
Den Sonnenuntergang seht ihr von einer alten Lore aus, vor euch das Fördergerüst. #sprecher:erzaehler #szenenbild:brueckeMineAbend #uhr:abend #stelle:juno>2,10>sitzt:rechts #stelle:mutter>5,10>sitzt:links #stelle:pruitt>5,4
Die Nacht verbringt ihr im Saloon. Mr. Pruitt lässt eine Laterne brennen. #sprecher:erzaehler #licht:nacht #geraeusch:saloon #uhr:nacht #szenenbild:aus
Du kannst nicht schlafen. #sprecher:erzaehler
{hatLaterne:
    // Plausibilität (11.12.2026): Pruitt sucht seit Jahren mit dem Detektor; das Abzeichen lag unter einer losen Diele.
    Du leuchtest mit deiner Laterne hinter den Tresen. Eine Diele wackelt. Darunter, im Staub, liegt ein Abzeichen aus Messing: ein Pferd und die Zahl 1866. #sprecher:erzaehler
- else:
    Hinter dem Tresen wackelt eine Diele. Darunter, im Staub, liegt ein Abzeichen aus Messing: ein Pferd und die Zahl 1866. #sprecher:erzaehler
}
~ gibFund("postreiterabzeichen")
Er hat meinen Brief getragen. #sprecher:ambrose #stimmung:fern #pause
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 49 (006-023)): Die Schwingtür ist vom Tresen aus nicht im Bild.
Gegenüber, auf der anderen Seite der Straße, liegt der Laden. Hinten darin führt eine Treppe hinauf zu dem Zimmer. #sprecher:erzaehler
Dreihundertzwölf Rosen. Auf einer Wand. #sprecher:ambrose #stimmung:still #bild:aus
Ich bin nie über die andere hinausgekommen. #sprecher:ambrose #stimmung:still
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 51 (006-023)): Im Saloon kein Fenster mit Mondlicht, aber die Laterne auf der Theke.
Das Laternenlicht scheint durch ihn hindurch. #sprecher:erzaehler
Am Felsbogen habe ich gesagt: ein andermal. Es ist ein andermal. #sprecher:ambrose #stimmung:friedlich
-> END

// ---------------------------------------------------------------- Ansehen (Runde 6)

=== klavier ===
Du drückst eine Taste. Nichts. #sprecher:erzaehler
Die nächste klingt schief und viel zu laut im leeren Saloon. #sprecher:erzaehler
{not abschiedGesehen:
    Ein Klavier verstimmt sich in der Hitze. Und in der Stille. #sprecher:ambrose #stimmung:nachdenklich
}
-> END
