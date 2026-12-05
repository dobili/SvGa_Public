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

VAR held = "Du"
VAR dinerAbendGesehen = false
VAR nadelMapleFalls = 0
VAR endeAkt1Gesehen = false
VAR nadelIronwood = 0
VAR hectorGetroffen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
VAR buchraetsel = -1
VAR buchraetselGeloest = 0

EXTERNAL beginneAufgaben(runde)

=== hector ===
{
- nadelIronwood > 0: -> hector_d
- endeAkt1Gesehen: -> hector_c
- nadelMapleFalls > 0 and dinerAbendGesehen: -> hector_b
- else: -> hector_a
}

=== hector_a ===
{hectorGetroffen:
    {dinerAbendGesehen:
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
{dinerAbendGesehen:Hector steht hinter der Theke.|Hinter der Theke steht ein Mann mit Schürze.} Neben der Kasse liegt ein Stapel Papiersets, auf jedem ein Schachrätsel. #sprecher:erzaehler
Die liegen da, weil ich keins löse. Ich kauf sie trotzdem jede Woche. #sprecher:hector #stimmung:laechelt
{dinerAbendGesehen:Seit deinem Pfeil neulich weiß ich: Es geht. Wenn ich selbst eins rauskriege, gibt's Pommes aufs Haus.|Irgendwann kommt einer rein und kann das. Dann gibt's Pommes aufs Haus.} #sprecher:hector #stimmung:laechelt
* [„Darf ich mal sehen?“]
    Nimm eins mit. Aber erst essen. #sprecher:hector #stimmung:laechelt
    Auf leeren Magen sieht man nichts. #sprecher:hector #stimmung:laechelt
* [„Warum kaufen Sie sie dann?“]
    Weil ich gern rate. Und weil das Papier billiger ist als Tischdecken. #sprecher:hector #stimmung:lacht
- -> END

=== hector_b ===
An der Wand hinter der Theke hängt ein Papierset in einem Rahmen. Mit einem Pfeil darauf – in deiner Schrift. #sprecher:erzaehler
Das erste, das hier einer gelöst hat. Am ersten Abend – ich zeig's jedem. #sprecher:hector #stimmung:froh
Die meisten nicken nur. Aber ich weiß, was es heißt. #sprecher:hector #stimmung:laechelt
* [„Was heißt es denn?“]
    Dass es geht. Jemand sitzt da und sieht es. #sprecher:hector #stimmung:laechelt
    Dann kann ich es auch. Irgendwann. #sprecher:hector #stimmung:laechelt
* [„Meine Mutter war schneller.“]
    Deine Mutter? Die hat nur Ketchup bestellt. #sprecher:hector #stimmung:lacht
    {not abschiedGesehen:
        Ein Gentleman schweigt über Damen. Du hast es dennoch gesagt. #sprecher:ambrose #stimmung:lacht
    }
- -> hector_sets

=== hector_c ===
Hast du's gehört? Ich hab eins gelöst. #sprecher:hector #stimmung:froh
Selbst! Matt in zwei! #sprecher:hector #stimmung:froh
Ich hab erst die Dame gezogen, dann gemerkt, das ist falsch, dann den Turm. Und dann stand er da. #sprecher:hector #stimmung:laechelt
Matt. #sprecher:hector #stimmung:laechelt
* [„Glückwunsch, Hector.“]
* (dauer) [„Wie lange hat es gedauert?“]
    Drei Wochen. Und eine Nacht, und zwei Kaffee. #sprecher:hector #stimmung:lacht
- Ein Gast kommt herein. Hector dreht sich zu ihm um. #sprecher:erzaehler
Hast du's gehört? Ich hab eins gelöst. #sprecher:hector #stimmung:froh
Selbst! Matt in zwei! #sprecher:hector #stimmung:froh
Beim Bezahlen hörst du es ein drittes Mal. #sprecher:erzaehler
{not abschiedGesehen:
    {dauer:Drei Wochen für ein Matt in zwei.|Ein Matt in zwei, selbst gefunden.} Ich hätte keinen Tag gebraucht. #sprecher:ambrose #stimmung:still
    Aber ich hätte mich nicht so gefreut. #sprecher:ambrose #stimmung:still
}
-> hector_sets

=== hector_d ===
Hector wischt die Theke. Er wischt sie schon lange, an derselben Stelle. #sprecher:erzaehler
{dinerAbendGesehen:Der Mann im Anzug war wieder da. Diesmal hat er nicht nach der Schule gefragt.|Neulich saß hier einer. Anzug, zwei Telefone, kein Lächeln.} #sprecher:hector #stimmung:nachdenklich
Er wollte wissen, was ich an Pacht zahle. Und wie lange der Vertrag noch läuft. #sprecher:hector #stimmung:nachdenklich
* [„Was haben Sie gesagt?“]
    Die Wahrheit. Dass ich's nicht weiß. #sprecher:hector #stimmung:nachdenklich
    Den Vertrag hat mein Vater gemacht. #sprecher:hector #stimmung:nachdenklich
* [„Er kann Ihnen nichts tun.“]
    Vielleicht nicht. Aber er hat sich alles aufgeschrieben. #sprecher:hector #stimmung:bitter
- Er hängt das Geschirrtuch über die Schulter. {dinerAbendGesehen and nadelMapleFalls > 0:Das gerahmte Set an der Wand hängt ein bisschen schief.|Der Stapel Sets neben der Kasse liegt ein bisschen schief.} #sprecher:erzaehler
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
