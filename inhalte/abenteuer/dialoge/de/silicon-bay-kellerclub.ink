// Ort: Dr. Lins Kellerclub unter Ames leerem Kurzwarenladen am Hafen von Silicon Bay (nur nach dem
// Epilog). Figuren: Dr. Lin (linKeller), Nova (novaKeller), Theo (theoKeller), dazu fünf Kinder als
// Statisten (szenen/silicon-bay-kellerclub.json).
// Nach dem Abspann, Abenteuer 7 „Unter dem Heizlüfter“ (docs/spiel/34_Nach_dem_Abspann.md): Der
// Keller aus dem Epilog (Story-Bibel Szene 110), jetzt besuchbar. Postkarte von Theo im Poststapel
// (maple-falls-wohnzimmer.ink, Quest siliconBay.postTheo). Quest siliconBay.kellerclub: die Fallen
// der Kinder (Runde siliconBay.kellerFallen, Thema Falle), dann die Partie gegen Nova ohne Karten und
// ohne Uhr (Begegnung siliconBay.kellerNova), dann das Nachgespräch mit Dr. Lin: Novas erstes freies
// Turnier als Plakat an der Wand (Möbel mit wenn kellerclubFertig), Fund turnierplakatNova.
// Abweichungen vom Konzept: eine Innenkarte statt zwei (die Tür des Ladens führt gleich die Treppe
// hinunter); eine Aufgabenrunde mit drei Fallen statt eines Simultans gegen fünf Kinder (ein Simultan
// zeigt für jedes Brett ein Porträt, die Kinder haben keins); ein Fund statt des Bretthintergrunds,
// Novas Partie läuft auf dem Clubbrett „turniervinyl“ statt dem Glasbrett von Silicon Bay.
// Der Heizlüfter steht an der Ostwand (sbHeizluefter, Gemini 6.12.2026). Ambrose schweigt (Leitplanke 1).
// Einstiege wie in orte.json: tuer (Übergang am Hafen), lin, nova, theo.
// Variablen: siliconBayKellerFallenBestanden und ausgangSiliconBayKellerNova setzt die Hülle
// (regeln/dialogvariablen.ts), epilogGesehen maple-falls-dachboden.ink, alle übrigen diese Datei.

EXTERNAL beginneAufgaben(runde)
EXTERNAL beginnePartie(begegnung)
EXTERNAL gibFund(kennung)
EXTERNAL schreibeTagebuch(name)

VAR held = "Du"
VAR epilogGesehen = false
VAR stunde = 12
VAR kellerclubBetreten = false
VAR kellerclubBegonnen = false
VAR kellerclubFertig = false
VAR siliconBayKellerFallenBestanden = false
VAR ausgangSiliconBayKellerNova = ""
VAR kellerFallenFehlerfrei = false

// ---------------------------------------------------------------- Tür am Hafen

// Übergang kellerclubTuer (orte.json, wenn epilogGesehen): Vor dem Epilog bleibt der Laden zu, der
// Held bleibt auf der Straße. Danach beim ersten Mal ein Satz zur Treppe, dann der Wechsel.
=== tuer ===
{not epilogGesehen:
    Die Tür des leeren Ladens ist abgeschlossen. Neben dem Schaufenster steht eine Tafel: „Bald“. #sprecher:erzaehler
    -> END
}
{kellerclubBetreten: -> END}
~ kellerclubBetreten = true
Die Ladentür ist offen. Der Laden ist so leer wie immer, aber hinter dem Tresen führt eine Treppe nach unten. #sprecher:erzaehler
{stunde >= 21 or stunde < 7:Von unten kommt warme Luft und ein leises Brummen.|Von unten kommt warme Luft und das Klacken von Figuren.} #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Dr. Lin

=== lin ===
{
- kellerclubFertig: -> lin_alltag
- not kellerclubBegonnen: -> lin_beginn
- not siliconBayKellerFallenBestanden: -> lin_fallen_wieder
- ausgangSiliconBayKellerNova == "" or ausgangSiliconBayKellerNova == "abgebrochen": -> lin_nova
- else: -> lin_ende
}

=== lin_beginn ===
// Prüfrunde 24.12.2026: Theo und Nova sind von 7 bis 21 Uhr da, die übrigen Kinder ab 8 Uhr; nachts beginnt
// hier noch nichts.
{stunde >= 21 or stunde < 7: -> lin_nachts}
~ kellerclubBegonnen = true
Ein niedriger Keller mit gekalkten Wänden. In der Ecke brummt ein Heizlüfter und riecht nach warmem Staub. #sprecher:erzaehler
{stunde == 7:An den runden Tischen sitzen erst Theo und Nova vor ihren Brettern.|An vier runden Tischen sitzen Kinder vor ihren Brettern.} Keine Uhr, kein Bildschirm, nur das Klacken der Figuren. #sprecher:erzaehler
Du bist gekommen. Theo hat behauptet, du kommst. Er hat es ausgerechnet. #sprecher:lin #stimmung:laechelt
{stunde == 7:Eigentlich sind es acht. Die anderen kommen nach dem Frühstück.|Eigentlich sind es acht. Einer hat heute Schnupfen.} #sprecher:lin #stimmung:laechelt
Hier gibt es nur eine Regel für Gäste: Erst wirst du hereingelegt. Die Kinder lieben Fallen. #sprecher:lin #stimmung:laechelt
Theo hat drei vorbereitet. Er sitzt vorn links. #sprecher:lin #stimmung:neutral
-> END

=== lin_nachts ===
Ein niedriger Keller mit gekalkten Wänden. An den runden Tischen stehen die Stühle leer, in der Ecke brummt ein Heizlüfter. #sprecher:erzaehler
Du bist gekommen. Theo hat behauptet, du kommst. Die Uhrzeit hat er nicht ausgerechnet. #sprecher:lin #stimmung:laechelt
Die Kinder schlafen längst. Komm am Tag wieder, dann sind alle Tische besetzt. #sprecher:lin #stimmung:laechelt
-> END

=== lin_fallen_wieder ===
Erst die Fallen. Theo hat sie schon wieder aufgebaut, vorn links am ersten Tisch. #sprecher:lin #stimmung:laechelt
-> END

=== lin_nova ===
Nova sitzt vorn rechts. Der Stuhl ihr gegenüber ist frei. #sprecher:lin #stimmung:nachdenklich
Sie wartet auf dich, nicht auf mich. #sprecher:lin #stimmung:laechelt
-> END

// Nachgespräch (Quest Schritt 3): Novas erstes freies Turnier, Fund und Tagebuch. Das Plakat an der
// Wand ist ein Möbel mit wenn kellerclubFertig (szenen/silicon-bay-kellerclub.json).
=== lin_ende ===
Dr. Lin hat die ganze Partie über an der Tafel gestanden und nicht herübergesehen. Fast nicht. #sprecher:erzaehler
{
- ausgangSiliconBayKellerNova == "sieg":
    Du hast gewonnen? Gut. Dann weiß sie jetzt, wie sich das anfühlt, ohne dass es etwas bedeutet. #sprecher:lin #stimmung:laechelt
- ausgangSiliconBayKellerNova == "remis":
    Remis. Sie hat bis zum letzten Zug nicht gewusst, wie es ausgeht. Das ist mehr wert als ein Sieg. #sprecher:lin #stimmung:laechelt
- else:
    Sie hat gewonnen und sich nicht einmal nach einer Kamera umgesehen. Das habe ich noch nie erlebt. #sprecher:lin #stimmung:laechelt
}
Heute früh hat sie sich angemeldet. Ein kleines Turnier in der Stadtbibliothek, Samstag, ohne Übertragung. #sprecher:lin #stimmung:nachdenklich
Ihr erstes, bei dem keiner vorher weiß, wer gewinnt. Sie auch nicht. #sprecher:lin #stimmung:nachdenklich
Theo hat das Plakat gemalt, mit Lineal. Eins hängt hier an der Wand, das zweite ist für dich. #sprecher:lin #stimmung:laechelt
~ gibFund("turnierplakatNova")
Komm wieder, wann du willst. Abends bin ich hier. Oben in der Akademie findest du mich tagsüber nur noch für Revanchen. #sprecher:lin #stimmung:laechelt
~ schreibeTagebuch("kellerclub")
// Erst am Ende: Danach steht Dr. Lin tagsüber wieder in der Akademie (tagesablaeufe.json).
~ kellerclubFertig = true
-> END

=== lin_alltag ===
{~Theo will einen zweiten Heizlüfter. Er hat ausgerechnet, dass wir dann zehn Kinder werden.|Ich habe früher Karten geschrieben, die jedem sagen, was er falsch macht. Hier sage ich gar nichts. Sie finden es selbst.|Novas Turnier ist am Samstag. Ich gehe nicht hin. Sie soll nicht nach mir suchen.} #sprecher:lin #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Theo und die Fallen

=== theo ===
{
- kellerclubFertig: -> theo_alltag
- not kellerclubBegonnen:
    Du bist wirklich da. Dr. Lin steht vorn an der Tafel. Sag ihr Hallo, dann geht es los. #sprecher:theo #stimmung:froh
    -> END
- not siliconBayKellerFallenBestanden: -> fallen_angebot
- else:
    Nova wartet. Sie hat heute schon dreimal auf den freien Stuhl gesehen. Ich habe mitgezählt. #sprecher:theo #stimmung:laechelt
    -> END
}

=== fallen_angebot ===
Drei Fallen. Jede hat jemand von uns erfunden, oder fast. #sprecher:theo #stimmung:laechelt
Ich habe gemessen: Zwei von drei Gästen gehen rein. #sprecher:theo #stimmung:nachdenklich
+ [Die Fallen ansehen]
    ~ beginneAufgaben("siliconBay.kellerFallen")
    -> END
+ [„Später.“]
    Theo notiert etwas in seiner Tabelle. Vermutlich „später“. #sprecher:erzaehler
    -> END

// Rückmeldung nach der Runde (runden.json `danach`): nicht gelöst ein Satz und eine Wahl, gelöst
// schickt Theo {held} zu Nova (nächstes Ziel).
=== fallen_danach ===
{siliconBayKellerFallenBestanden: -> fallen_geschafft}
Reingegangen. Wie gemessen. #sprecher:theo #stimmung:froh
Am Nebentisch kichert jemand. Theo baut die Stellung schon wieder auf. #sprecher:erzaehler
+ [„Noch einmal.“]
    ~ beginneAufgaben("siliconBay.kellerFallen")
    -> END
+ [„Später.“]
    Die Fallen laufen nicht weg. Die sind ja Fallen. #sprecher:theo #stimmung:laechelt
    -> END

=== fallen_geschafft ===
Theo starrt auf seine Tabelle. #sprecher:erzaehler
// Rückmeldung nach der Runde (Durchlauf S1, 11.12.2026): Bestanden gilt schon ab 75 %; volles Lob nur mit …Fehlerfrei (App, regeln/dialogvariablen.ts).
{kellerFallenFehlerfrei:Nicht reingegangen.|Kaum reingegangen.} Das muss ich neu messen. #sprecher:theo #stimmung:ueberrascht
An den anderen Tischen klopfen die Kinder mit den Knöcheln auf die Tischplatten. Hier ist das Applaus. #sprecher:erzaehler
Jetzt darfst du bleiben. Nova wartet schon, vorn rechts. #sprecher:theo #stimmung:laechelt
-> END

=== theo_alltag ===
{~Wir sind jetzt acht, wenn keiner Schnupfen hat. Ich führe Buch.|Mit Tablet hätte ich die Fallen in einer Sekunde gesehen. Ohne dauert es länger. Es ist besser so, glaube ich.|Novas Turnier: Ich habe alle Gegnerinnen und Gegner nachgeschlagen. Sie will die Liste nicht. Sie will es nicht wissen.} #sprecher:theo #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Nova

=== nova ===
{
- kellerclubFertig: -> nova_alltag
- not siliconBayKellerFallenBestanden: -> nova_frueh
- ausgangSiliconBayKellerNova == "" or ausgangSiliconBayKellerNova == "abgebrochen": -> nova_angebot
- else: -> nova_wartet
}

=== nova_frueh ===
{kellerclubBegonnen:
    Erst die Fallen. Das ist hier Gesetz, auch für mich am ersten Tag. #sprecher:nova #stimmung:laechelt
- else:
    Hallo. Dr. Lin ist vorn an der Tafel. Hier unten fängt man bei ihr an. #sprecher:nova #stimmung:laechelt
}
-> END

=== nova_angebot ===
Vor Nova steht ein aufgebautes Brett. Keine Uhr daneben, keine Karte, niemand sieht herüber. #sprecher:erzaehler
Ich hatte früher zwei Titel. Jetzt komme ich jeden Tag hierher. #sprecher:nova #stimmung:nachdenklich
Spielst du eine mit mir? Ohne alles. Keine Karten, keine Uhr, keiner schaut zu. #sprecher:nova #stimmung:nachdenklich
Ich will einmal nicht vorher wissen, wie es ausgeht. #sprecher:nova #stimmung:nachdenklich
+ [Dich setzen und spielen]
    ~ beginnePartie("siliconBay.kellerNova")
    -> END
+ [„Gleich.“]
    Nova nickt und stellt einen Bauern gerade, der schon gerade stand. #sprecher:erzaehler
    -> END

// Rückmeldung nach der Partie (begegnungen.json `danach`): Jeder Ausgang führt weiter zu Dr. Lin.
=== nova_danach ===
{ausgangSiliconBayKellerNova == "" or ausgangSiliconBayKellerNova == "abgebrochen": -> nova_angebot}
{
- ausgangSiliconBayKellerNova == "sieg":
    Nova legt ihren König hin und lacht, leise, als hätte sie es verlernt. #sprecher:erzaehler
    Ich habe verloren und weiß nicht einmal, wo. Herrlich. #sprecher:nova #stimmung:lacht
- ausgangSiliconBayKellerNova == "remis":
    Remis. Nova lehnt sich zurück und sieht auf das Brett, als stünde dort noch etwas. #sprecher:erzaehler
    Ich wusste es bis zum letzten Zug nicht. Bis zum letzten. #sprecher:nova #stimmung:laechelt
- else:
    Nova gewinnt, und sie sieht dabei aus, als wäre sie selbst überrascht. #sprecher:erzaehler
    Ich wusste es nicht. Erst ganz am Ende. Das war früher anders. #sprecher:nova #stimmung:laechelt
}
Sag es Dr. Lin. Sie wird so tun, als hätte sie nicht hingesehen. #sprecher:nova #stimmung:laechelt
-> END

=== nova_wartet ===
Geh zu Dr. Lin. Ich bleibe noch ein bisschen sitzen. #sprecher:nova #stimmung:laechelt
-> END

=== nova_alltag ===
{~Samstag ist das Turnier. Ich habe keine Ahnung, wie es ausgeht. Das ist das Beste daran.|Die Kinder stellen mir jeden Tag eine Falle. Manchmal gehe ich absichtlich rein. Nicht oft.|Noch eine? Ohne alles. Irgendwann, nicht heute. Heute bin ich dran mit den Fallen.} #sprecher:nova #stimmung:laechelt
-> END
