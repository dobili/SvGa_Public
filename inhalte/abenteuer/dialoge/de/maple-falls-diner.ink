// Ort: Diner an der Hauptstraße von Maple Falls (Akt 1). Figur: Hector Sandoval.
//
// Neu nach dem Roman zu Akt 1 (docs/spiel/roman/akt1_teil2.md, Kapitel 7) und dem Ortsblatt
// (docs/spiel/20_Ortsblaetter.md, kleine Geschichten): Hector löst das Rätsel auf seinen Tischsets
// nie. Vier Stufen nach Zuständen, die es gibt.
// A Ankunft: Stapel ungelöster Sets neben der Kasse.
// B nach der Nadel und dem Abend im Diner: Das Set, das {held} gelöst hat, hängt gerahmt an der Wand.
// C nach Akt 1: Er hat selbst eines gelöst und erzählt es jedem, dreimal.
// D nach Akt 2 (Nadel von Ironwood): Der Mann im Anzug war wieder da und hat nach der Pacht gefragt.
//    Bleibt offen (Leitsatz 5: ernst, nie düster).
// Tischsets (Auftrag F, 5.12.2026): Ab dem zweiten Gespräch legt Hector die Rätsel hin, an denen er
// hängt. In der Buch-App sind das die fälligen Wiederholungskarten des Taktiktrainers (Runde
// „mapleFalls.hectorSets“, runden.json `buchraetsel`); die App setzt `buchraetsel` beim Ansprechen
// (Zahl der fälligen, 0 nichts fällig, -1 ohne Buch: Chessfare allein, dann kein Angebot) und nach
// der Runde `buchraetselGeloest` (auf Anhieb gelöst). Münzen je gelöstes Rätsel zahlt die App.
// Einstieg „hector“. Die Figur steht noch auf keiner Karte; Figur, Stapel und Bilderrahmen
// kommen mit den Karten. dinerAbendGesehen setzt maple-falls-wohnzimmer.ink.
// E nach dem Abspann (Abenteuer 5 „Die Pacht“, Abschnitt am Ende der Datei): Schachabend für die
//    Pacht; danach hängt das zweite gerahmte Tischset, und der Kakao geht aufs Haus.

// Erstszene erlebt: Beim nächsten Ansprechen genügt ein kurzer Satz (wiederholszene.cjs, 22.12.2026).
VAR pachtAbendErzaehlt = false
VAR hectorCGesehen = false
VAR hectorBGesehen = false
VAR held = "Du"
VAR dinerAbendGesehen = false
VAR dinerAbendErlebt = false
VAR nadelMapleFalls = 0
VAR endeAkt1Gesehen = false
VAR nadelIronwood = 0
VAR hectorGetroffen = false
// Ortstreue: die App setzt amplatz und hierKarte beim Ansprechen (regeln/ortstreue.ts, dialogvariablen.ts).
VAR amplatz = true
VAR hierKarte = ""
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
VAR buchraetsel = -1
VAR buchraetselGeloest = 0
// Abenteuer 5 (docs/spiel/34_Nach_dem_Abspann.md): epilogGesehen setzt maple-falls-dachboden.ink,
// die Ergebnisse von Runde mapleFalls.pachtSets und Simultan mapleFalls.schachabend die Hülle
// (regeln/dialogvariablen.ts); pachtBegonnen und pachtFertig diese Datei.
VAR epilogGesehen = false
VAR pachtBegonnen = false
VAR pachtFertig = false
VAR mapleFallsPachtSetsBestanden = false
VAR mapleFallsSchachabendBestanden = false
VAR mapleFallsSchachabendVersucht = false
VAR schachabendPunkte = 0
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

EXTERNAL beginneAufgaben(runde)
EXTERNAL beginneSimultan(kennung)
EXTERNAL gibFund(kennung)

=== hector ===
{not amplatz: -> hector_unterwegs}
{
- epilogGesehen and not pachtFertig: -> pacht
- pachtFertig: -> hector_e
- nadelIronwood > 0: -> hector_d
- endeAkt1Gesehen: -> hector_c
- nadelMapleFalls > 0 and dinerAbendErlebt: -> hector_b
- else: -> hector_a
}

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Hector macht nachmittags eine kurze Pause,
// erst am Rand des Parks, dann vor der Tür des Diners. Dort erzählt der Dialog nicht von der
// Theke, sondern diese kurze Fassung (app/src/abenteuer/regeln/ortstreue.ts, Ortsvariablen).
=== hector_unterwegs ===
{hierKarte == "mapleFalls.park":Hector steht am Rand des Parks, die Schürze noch um, und blinzelt in die Sonne.|Hector steht vor der Tür des Diners, die Schürze noch um, und trinkt einen Kaffee im Stehen.} #sprecher:erzaehler
{hierKarte == "mapleFalls.park":Zehn Minuten ohne Fett in der Luft. Dann zurück an den Grill.|Fünf Minuten Luft. Drinnen warten gleich wieder die Pfannkuchen.} #sprecher:hector #stimmung:laechelt
-> END

=== hector_a ===
{hectorGetroffen:
    {dinerAbendErlebt:
        Neue Woche, neues Rätsel. Ich krieg's nicht raus. #sprecher:hector #stimmung:nachdenklich
        Aber seit deinem Pfeil weiß ich, dass es geht. #sprecher:hector #stimmung:nachdenklich
    - else:
        Rätsel der Woche. Ich krieg's nicht raus. #sprecher:hector #stimmung:nachdenklich
        Elfte Woche in Folge. #sprecher:hector #stimmung:nachdenklich
    }
    -> hector_sets
}
~ hectorGetroffen = true
Bestellung läuft! #sprecher:hector #stimmung:froh
{dinerAbendErlebt:Hector steht hinter der Theke.|Hinter der Theke steht ein Mann mit Schürze.} Neben der Kasse liegt ein Stapel Papiersets, auf jedem ein Schachrätsel. #sprecher:erzaehler
Die liegen da, weil ich keins löse. Ich kauf sie trotzdem jede Woche. #sprecher:hector #stimmung:laechelt
{dinerAbendErlebt:Seit deinem Pfeil neulich weiß ich: Es geht. Wenn ich selbst eins rauskriege, gibt's Pommes aufs Haus.|Irgendwann kommt einer rein und kann das. Dann gibt's Pommes aufs Haus.} #sprecher:hector #stimmung:laechelt
* [„Darf ich mal sehen?“]
    Nimm eins mit. Aber erst essen. #sprecher:hector #stimmung:laechelt
    Auf leeren Magen sieht man nichts. #sprecher:hector #stimmung:laechelt
* [„Warum kaufen Sie sie dann?“]
    Weil ich gern rate. Und weil das Papier billiger ist als Tischdecken. #sprecher:hector #stimmung:lacht
- -> END

=== hector_b ===
{hectorBGesehen:
    Hector rückt den Rahmen an der Wand gerade. #sprecher:erzaehler
    Heute hat schon wieder einer gefragt, wer das gemalt hat. #sprecher:hector #stimmung:froh
    -> hector_sets
}
~ hectorBGesehen = true
An der Wand hinter der Theke hängt ein Papierset in einem Rahmen. Mit einem Pfeil darauf – in deiner Schrift. #sprecher:erzaehler
Das erste, das hier einer gelöst hat. Am ersten Abend – ich zeig's jedem. #sprecher:hector #stimmung:froh
Die meisten nicken nur. Aber ich weiß, was es heißt. #sprecher:hector #stimmung:laechelt
* [„Was heißt es denn?“]
    Dass es geht. Jemand sitzt da und sieht es. #sprecher:hector #stimmung:laechelt
    Dann kann ich es auch. Irgendwann. #sprecher:hector #stimmung:laechelt
* [„Meine Mutter war schneller.“]
    Deine Mutter? Die hat nur Ketchup bestellt. #sprecher:hector #stimmung:lacht
    {ambroseDa():
        Ein Gentleman schweigt über Damen. Du hast es dennoch gesagt. #sprecher:ambrose #stimmung:lacht
    }
- -> hector_sets

=== hector_c ===
{hectorCGesehen:
    Matt in zwei. Ich hab's heute Morgen noch mal nachgerechnet. Stimmt immer noch! #sprecher:hector #stimmung:froh
    -> hector_sets
}
~ hectorCGesehen = true
Hast du's gehört? Ich hab eins gelöst. #sprecher:hector #stimmung:froh
Selbst! Matt in zwei! #sprecher:hector #stimmung:froh
Erst dachte ich, die Dame geb ich nie her. Dann hab ich sie hergegeben, dann der Turm. Und dann stand er da. #sprecher:hector #stimmung:laechelt
Matt. #sprecher:hector #stimmung:laechelt
* [„Glückwunsch, Hector.“]
* (dauer) [„Wie lange hat es gedauert?“]
    Drei Wochen. Und eine Nacht, und zwei Kaffee. #sprecher:hector #stimmung:lacht
- Ein Gast kommt herein. Hector dreht sich zu ihm um. #sprecher:erzaehler
Hast du's gehört? Ich hab eins gelöst. #sprecher:hector #stimmung:froh
Selbst! Matt in zwei! #sprecher:hector #stimmung:froh
Beim Bezahlen hörst du es ein drittes Mal. #sprecher:erzaehler
{ambroseDa():
    {dauer:Drei Wochen für ein Matt in zwei.|Ein Matt in zwei, selbst gefunden.} Ich hätte keinen Tag gebraucht. #sprecher:ambrose #stimmung:still
    Aber ich hätte mich nicht so gefreut. #sprecher:ambrose #stimmung:still
}
-> hector_sets

=== hector_d ===
Hector wischt die Theke. Er wischt sie schon lange, an derselben Stelle. #sprecher:erzaehler
{dinerAbendErlebt:Der Mann im Anzug war wieder da. Diesmal hat er nicht nach der Schule gefragt.|Neulich saß hier einer. Anzug, zwei Telefone, ein Lächeln, das nicht bis zu den Augen geht.} #sprecher:hector #stimmung:nachdenklich
Er wollte wissen, was ich an Pacht zahle. Und wie lange der Vertrag noch läuft. #sprecher:hector #stimmung:nachdenklich
* [„Was haben Sie gesagt?“]
    Die Wahrheit. Dass ich's nicht weiß. #sprecher:hector #stimmung:nachdenklich
    Den Vertrag hat mein Vater gemacht. #sprecher:hector #stimmung:nachdenklich
* [„Er kann Ihnen nichts tun.“]
    Vielleicht nicht. Aber er hat sich alles aufgeschrieben. #sprecher:hector #stimmung:bitter
- Er hängt das Geschirrtuch über die Schulter. {dinerAbendErlebt and nadelMapleFalls > 0:Das gerahmte Set an der Wand hängt ein bisschen schief.|Der Stapel Sets neben der Kasse liegt ein bisschen schief.} #sprecher:erzaehler
Bestellung läuft. #sprecher:hector #stimmung:nachdenklich
-> hector_sets

// ---------------------------------------------------------------- Tischsets (Buchrätsel)

// Ohne Buch (-1) kein Wort davon; nichts fällig (0): ein freundlicher Satz, keine Runde.
=== hector_sets ===
{buchraetsel < 0: -> END}
{buchraetsel == 0:
    Die Sets von dieser Woche hast du mir alle gelöst. Neue kommen bald. #sprecher:hector #stimmung:laechelt
    -> END
}
Hector legt dir ein Tischset hin. Ein paar Rätsel darauf sind mit Kuli eingekreist. #sprecher:erzaehler #schwenk:hector
An denen häng ich. Schaust du mal drauf? #sprecher:hector #stimmung:nachdenklich
* [Die Rätsel lösen]
    ~ beginneAufgaben("mapleFalls.hectorSets")
    -> END
* [Nicht jetzt.]
    Die laufen nicht weg. Ich leider auch nicht. #sprecher:hector #stimmung:lacht
    -> END

// Nach der Runde (runden.json, „danach“): Hector sieht nach, was auf Anhieb gelöst ist.
=== hector_sets_danach ===
{buchraetselGeloest > 0:
    Hector dreht das Set zu sich und nickt langsam. #sprecher:erzaehler #schwenk:hector
    Wie machst du das? Ich sitz da eine Woche dran. #sprecher:hector #stimmung:froh
    Hier, für die Mühe. #sprecher:hector #stimmung:lacht
- else:
    Hector dreht das Set zu sich und kratzt sich am Kopf. #sprecher:erzaehler #schwenk:hector
    Siehst du? Die sind gemein. Die bleiben liegen, bis du wiederkommst. #sprecher:hector #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Nach dem Abspann: die Pacht

// Abenteuer 5 (docs/spiel/34_Nach_dem_Abspann.md): Der Mann im Anzug kam wegen der Pacht. Der
// Eigentümer ist alt und will verkaufen, eine Burgerkette hat geboten. Maple Falls macht einen
// Schachabend. Quest mapleFalls.pacht: drei Tischsets fürs Plakat (Runde mapleFalls.pachtSets, Matt
// in zwei und Mattbilder, Kapitel 7), Simultan gegen fünf Bekannte (mapleFalls.schachabend,
// mindestens 3 von 5), Hector zählt die Dose. Danach hängt das zweite gerahmte Tischset statt des
// Pflanzenbilds (Möbel mit wenn pachtFertig in szenen/maple-falls-diner-tischset.json).
// Ohne Buch spielbar (Chessfare allein): Motivaufgaben und Abbildungen, keine Buchrätsel.
// Ambrose schweigt (Leitplanke 1).
=== pacht ===
{
- not pachtBegonnen: -> pacht_beginn
- not mapleFallsPachtSetsBestanden: -> pacht_sets_angebot
- mapleFallsSchachabendBestanden: -> pacht_ende
- mapleFallsSchachabendVersucht: -> pacht_abend_nochmal
- else: -> pacht_abend_angebot
}

=== pacht_beginn ===
~ pachtBegonnen = true
~ hectorGetroffen = true
Hector wischt die Theke. Neben der Kasse klebt ein Zettel, mit Kuli geschrieben. #sprecher:erzaehler
„Schachabend im Diner. Wer gegen {held} verliert, zahlt einen Dollar in die Dose. Wer gewinnt, zwei.“ #sprecher:erzaehler
Du hast's gelesen. Dann muss ich's nicht erklären. #sprecher:hector #stimmung:laechelt
* [„Ist es wegen der Pacht?“]
- Der Mann im Anzug kam wegen des Hauses. Der Eigentümer ist alt und will verkaufen. Eine Burgerkette hat geboten. #sprecher:hector #stimmung:nachdenklich
Niemand ist böse. Ich hab nur das Geld nicht. #sprecher:hector #stimmung:nachdenklich
Mrs. Calloway sagt: Wer gewinnt, ist froh genug, um zu zahlen. Und wer verliert, bleibt und bestellt noch was. #sprecher:hector #stimmung:lacht
Aufs Plakat kommen drei Tischsets, an denen ich seit Wochen hänge. Aber erst musst du sie lösen. Sonst steht da was Falsches. #sprecher:hector #stimmung:laechelt
-> pacht_sets_angebot

=== pacht_sets_angebot ===
Hector legt drei Tischsets auf die Theke. Auf jedem ist ein Matt mit Kuli eingekreist. #sprecher:erzaehler #schwenk:hector
+ [Die Tischsets lösen]
    ~ beginneAufgaben("mapleFalls.pachtSets")
    -> END
+ [„Später.“]
    Die laufen nicht weg. Die Pacht leider auch nicht. #sprecher:hector #stimmung:lacht
    -> END

// Rückmeldung nach der Runde (runden.json `danach`): nicht gelöst ein Satz und eine Wahl, gelöst
// hängen die Sets aus, und Hector nennt das nächste Ziel (wieder zu ihm an die Theke).
=== pacht_sets_danach ===
{mapleFallsPachtSetsBestanden: -> pacht_sets_geloest}
Hector dreht die Sets zu sich und kratzt sich am Kopf. #sprecher:erzaehler #schwenk:hector
Siehst du? Gemein. Genau die richtigen fürs Plakat. #sprecher:hector #stimmung:laechelt
+ [„Noch einmal.“]
    ~ beginneAufgaben("mapleFalls.pachtSets")
    -> END
+ [„Später.“]
    -> END

=== pacht_sets_geloest ===
Hector heftet die drei Sets an die Pinnwand und schreibt darüber: „Schachabend. Heute.“ #sprecher:erzaehler #schwenk:hector
// Nachspiel S5 (8.12.2026, Bündel C): Hector rief Mama und Juno an, die nie kamen; Calloway und Sam
// saßen schon vorher im Diner.
Mrs. Calloway und Sam sitzen ja schon hier. Den Rest erledigt das Plakat, das liest in Maple Falls jeder. #sprecher:hector #stimmung:froh
Komm wieder zu mir an die Theke, wenn du so weit bist. #sprecher:hector #stimmung:froh
-> END

=== pacht_abend_angebot ===
// Wer „Gleich.“ sagt und wiederkommt, erlebt den Nachmittag nicht noch einmal (Lektorat 24.12.2026).
{pachtAbendErzaehlt:
    Die Bretter stehen, die Leute warten. Fangen wir an? #sprecher:hector #stimmung:froh
    -> wahl
}
~ pachtAbendErzaehlt = true
// Zeitbrücke (docs/spiel/auftraege/zeitbruecken_09-12.md, 9.12.2026): Die Stunden vergehen als Bildfolge.
Hector hat Plakate gemacht, ein großes Schachbrett und eine Kaffeetasse darauf. Den Nachmittag bringst du sie durch ganz Maple Falls und klebst sie an die Laternen. #sprecher:erzaehler #szenenbild:brueckePlakateMaple
Als du zurückkommst, stellt Hector schon Bretter auf die Tische. #sprecher:erzaehler #szenenbild:brueckeDinerAufbau
Am Abend ist das Diner voll. An fünf Tischen stehen Bretter, neben der Kasse eine leere Kaffeedose mit Schlitz im Deckel. #sprecher:erzaehler #szenenbild:aus #uhr:abend
Fünf Bretter, fünf Gegner. Du gehst von Tisch zu Tisch, und an jedem steht schon eine Stellung, in der du besser stehst. #sprecher:hector #stimmung:froh
Drei Siege, und die Leute bleiben bis zum Schluss. Wer bleibt, bestellt. Hab ich ausgerechnet. Ungefähr. #sprecher:hector #stimmung:lacht
- (wahl)
+ [Den Schachabend beginnen]
    ~ beginneSimultan("mapleFalls.schachabend")
    -> END
+ [„Gleich.“]
    Die Leute bestellen solange. Das hilft auch. #sprecher:hector #stimmung:lacht
    -> END

// Rückmeldung nach dem Simultan (die App öffnet den Dialog wieder, der Verteiler pacht kommt
// hierher): Punkte unter drei, ein Satz je Ergebnis und eine Wahl.
=== pacht_abend_nochmal ===
{schachabendPunkte >= 2: Knapp. Die Dose klingelt, aber die ersten sind schon gegangen.|Die Leute haben nett gezahlt und sind früh gegangen. Das reicht nicht.} #sprecher:hector #stimmung:nachdenklich
Noch eine Runde? Die Bretter stehen noch, und der Kaffee ist frisch. #sprecher:hector #stimmung:laechelt
+ [Noch eine Runde]
    ~ beginneSimultan("mapleFalls.schachabend")
    -> END
+ [„Später.“]
    Ich lass die Bretter stehen. #sprecher:hector #stimmung:laechelt
    -> END

=== pacht_ende ===
{pachtFertig: -> END}
~ pachtFertig = true
Nach dem letzten Brett klatscht das ganze Diner. Hector schüttet die Dose auf die Theke und zählt, zweimal. #sprecher:erzaehler #schwenk:hector
{schachabendPunkte >= 5:Alle fünf geschlagen, und keiner ist gegangen. Die meisten haben noch was bestellt.|{schachabendPunkte >= 4:Kaum einer kam gegen dich an, und keiner ist gegangen. Die meisten haben noch was bestellt.|Es hat gereicht. Genau wie ausgerechnet.}} #sprecher:hector #stimmung:froh
Mit dem, was heute bestellt wurde, zahl ich die Pacht für ein Jahr im Voraus. Knapp. Aber es reicht. #sprecher:hector #stimmung:froh
Und der Eigentümer hat angerufen. Er hat von dem Abend gehört. Er verkauft nicht, solange hier jemand Schach spielt. #sprecher:hector #stimmung:laechelt
Hector nimmt das Bild mit der Pflanze von der Wand und hängt einen zweiten Rahmen hin. Darin ein Tischset, auf dem ein Pfeil eingezeichnet ist. #sprecher:erzaehler
Das hier hab ich selbst gelöst. Erst die Dame, dann der Turm. Und dann stand er da. #sprecher:hector #stimmung:froh #brett:anastasia
Er drückt dir ein frisches Tischset in die Hand. Oben steht: „Maple Falls Schachabend, Nr. 1“. #sprecher:erzaehler
~ gibFund("tischsetNr1")
Und dein Kakao geht ab jetzt aufs Haus. Für immer. Oder bis zur nächsten Pacht. #sprecher:hector #stimmung:lacht
-> END

=== hector_e ===
{~Kakao? Geht aufs Haus, hab ich versprochen.|Nächsten Monat wieder Schachabend. Die Leute fragen schon.|Das zweite Set hängt gerade. Ich hab's mit der Wasserwaage gemacht.} #sprecher:hector #stimmung:froh
-> hector_sets

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
