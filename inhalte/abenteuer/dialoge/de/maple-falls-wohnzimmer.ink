// Ort: Wohnzimmer im Haus an der Birch Lane (Akt 1, Maple Falls). Figur: Mama.
//
// Szenen der Story-Bibel (docs/spiel/05_Story_Bibel.md, Abschnitt 4):
// 1 Ankunft (akt1.ankunft), 4 Abend im neuen Haus (akt1.ersterAbend), 13 Aufbruch (akt1.aufbruch;
// nach dem Roman: zu Fuß am Freitag).
// Einstieg für die Figur ist der Knoten „mutter“ (orte.json, Figur mapleFalls.mutter); er verzweigt
// nach dem Spielstand. Wirkungen (Karten, Szenen) stehen in quests.json, nicht hier.
//
// Variablen: Die mit „Gesehen“ setzt diese Datei selbst. ausgangMapleFallsErsteLektion und
// nadelMapleFalls setzt die Hülle nach der Partie bzw. dem Clubkampf (regeln/dialogvariablen.ts); solange sie
// leer bzw. 0 sind, bleibt Mama beim Alltagsgespräch. Den Abend gibt es erst, wenn Ambrose die
// erste Partie besprochen hat (ersteLektionBesprochen aus maple-falls-dachboden.ink), weil die Quest
// mapleFalls.ersterAbend erst dort beginnt. Das Spiel beginnt heute auf dem Dachboden
// (regeln/spielstand.ts); wer das Brett schon berührt hat, bekommt eine kurze Begrüßung statt der
// Ankunft mit der Kiste.

EXTERNAL setzeSzene(kennung)
EXTERNAL reise(karte, ausloeser)

VAR fahrradErhalten = false
VAR held = "Du"
VAR brettBeruehrt = false
VAR ankunftGesehen = false
VAR ersterAbendGesehen = false
VAR ersteNachtGesehen = false
VAR aufbruchGesehen = false
// Mama weiß vom Fußweg am Freitag, {held} hat aber noch nicht geschlafen (aufbruch, 22.12.2026).
VAR aufbruchBesprochen = false
VAR kenntHale = false
VAR ausgangMapleFallsErsteLektion = ""
VAR ersteLektionBesprochen = false
VAR nadelMapleFalls = 0
// Neu nach dem Roman zu Akt 1 (Kapitel 7, Szene akt1.dinerAbend): joGetroffen setzt
// maple-falls-park.ink, dinerAbendGesehen diese Datei.
VAR joGetroffen = false
VAR dinerAbendGesehen = false
// Der Abend im Diner ist erlebt (Ende von diner_abend): Mama sitzt danach nicht mehr in der Nische,
// und der Eingang des Diners spielt die Szene nicht noch einmal (orte.json, mapleFalls.diner).
VAR dinerAbendErlebt = false
// Ortstreue (28.11.2026): die Tageszeit beim Ansprechen (regeln/ortstreue.ts). Spieltest Akt 1
// (7.12.2026, Bündel 3): Mamas Sätze mit Tageszeit („gleich Nachtschicht“, „vor dem Dunkelwerden“)
// kamen auch morgens und am Abend, an dem sie frei hatte.
VAR tageszeit = "tag"
// Uhr des Spiels (0 bis 23): Nachts ruht die Geschichte (regeln/nachtsheim.ts, 23.12.2026).
VAR stunde = 12
VAR hectorGetroffen = false
// Eingang des Wohnzimmers (19.11.2026, Wunsch des Autors): Das Knarren der Treppe gehört zum
// Herunterkommen, nicht ins Gespräch mit Mama. treppeAbendGesehen setzt treppe_abend.
VAR treppeAbendGesehen = false
// Der erste Morgen mit Mama an der Haustür (morgen_mama, Eingang des Wohnzimmers).
VAR morgenMamaGesehen = false
// Akt 2, Szene 38 (Roman, Kapitel 23): nadelRiverton setzt die Hülle, verbotGesehen setzt diese
// Datei oder, wer ohne Heimweg nach Ironwood geht, ironwood-aussen.ankunft_zu_fuss (Anruf).
VAR nadelRiverton = 0
VAR verbotGesehen = false
VAR ankunftIronwoodGesehen = false
// Kapitel 27 (Roman): Das Foto aus der Elm Street liegt auf dem Küchentisch. fotoGefunden setzt
// ironwood-mamas-zimmer.ink, mamaFotoGesehen diese Datei (Quest ironwood.mamasFinale, Schritt 3).
VAR fotoGefunden = false
VAR mamaFotoGesehen = false
VAR mamaInKantine = false
// Mamas Alltag je Akt (Querschnitt 17.11.2026): endeAkt1Gesehen setzt cedar-creek-aussen.ink,
// mamaSpielt ironwood-kantine.ink, einladungGesehen ironwood-aussen.ink, tiefpunktGesehen
// port-delacroix-turnhalle.ink, endeAkt3Gesehen desert-springs-aussen.ink.
VAR endeAkt1Gesehen = false
VAR mamaSpielt = false
VAR einladungGesehen = false
VAR tiefpunktGesehen = false
VAR endeAkt3Gesehen = false
VAR abschiedGesehen = false
// Nach dem Abspann (docs/spiel/34_Nach_dem_Abspann.md, Leitplanke 7): epilogGesehen setzt
// maple-falls-dachboden.ink; postGesehen und die Briefvariablen setzt diese Datei (post_nach_epilog).
// steinAuftragGesehen setzt ghost-town-aussen.ink, kisteBegonnen desert-springs-antiquariat.ink:
// Wer schon bei Mr. Pruitt oder {rivale} war, bekommt den Brief nicht noch einmal als Auftrag.
VAR epilogGesehen = false
VAR postGesehen = false
VAR briefPruittGelesen = false
VAR briefRivaleGelesen = false
VAR steinAuftragGesehen = false
VAR kisteBegonnen = false
// Abenteuer 4 und 5 (Postkarte von Mr. Teague, Zettel von Hector): saeckeBegonnen setzt
// ironwood-museum.ink, pachtBegonnen maple-falls-diner.ink; wer schon dort war, liest ohne Auftrag.
VAR briefTeagueGelesen = false
VAR briefHectorGelesen = false
VAR saeckeBegonnen = false
VAR pachtBegonnen = false
// Abenteuer 6 und 7 (Karte von Tamsin, Postkarte von Theo): bitteKlopfenBegonnen setzt
// weg-riverton-ironwood.ink, kellerclubBegonnen silicon-bay-kellerclub.ink; wer schon dort war,
// liest ohne Auftrag.
VAR briefTamsinGelesen = false
VAR briefTheoGelesen = false
VAR bitteKlopfenBegonnen = false
VAR kellerclubBegonnen = false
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
VAR studientageGesehen = false
VAR joeAngerufen = false
VAR angelnOffen = false
VAR angelnGesehen = false
VAR weihnachtenGesehen = false
VAR dezemberGesehen = false
VAR siliconFahrtBesprochen = false
VAR abfahrtSiliconGesehen = false
VAR dinerLilyOffen = false
VAR lilyKreideGesehen = false
VAR dinerLos = false
VAR lilyGetroffen = false

=== mutter ===
{
- not ankunftGesehen and not brettBeruehrt: -> ankunft
- not ankunftGesehen: -> ankunft_kurz
// Einleitung (19.11.2026): Nach der Ankunft und vor dem Brett erinnert Mama an die Kiste.
- not brettBeruehrt and not ersteLektionBesprochen:
    Die Kiste gehört nach oben, zu den anderen Sachen von Mrs. Whitlock. Die Treppe hier rauf, dann die steile zum Dachboden. #sprecher:mutter #stimmung:muede
    -> END
- ausgangMapleFallsErsteLektion != "" and ausgangMapleFallsErsteLektion != "abgebrochen" and not ersteLektionBesprochen:
    Bist du oben fertig? Die Pizza wird kalt, aber ein paar Minuten hat sie noch. #sprecher:mutter #stimmung:laechelt
    -> END
- ersteLektionBesprochen and not ersterAbendGesehen: -> erster_abend
- aufbruchBesprochen and not aufbruchGesehen: -> aufbruch_bereit
- kenntHale and nadelMapleFalls > 0 and not aufbruchGesehen: -> aufbruch
- studientageGesehen and not joeAngerufen: -> joe_ruft_an_zuhause
- einladungGesehen and not weihnachtenGesehen: -> weihnachten_zuhause
- siliconFahrtOffen(): -> vor_silicon_bay
- fotoGefunden and not mamaFotoGesehen: -> mama_foto
- mamaFotoGesehen and not mamaInKantine: -> mama_fahrt
- nadelRiverton > 0 and not verbotGesehen and not ankunftIronwoodGesehen: -> nicht_ironwood
// Probelauf Akt 1 (22.12.2026): Der Abend erzählt, dass Mama heimlich mitspielt. Hat sie schon offen
// gespielt (mamaSpielt), passt er nicht mehr und fällt weg.
- joGetroffen and not dinerAbendGesehen and not mamaSpielt: -> diner_einladung
- dinerLilyOffen and not dinerLos and not mamaSpielt and (lilyKreideGesehen or tageszeit == "abend" or tageszeit == "nacht"): -> diner_los
- dinerLilyOffen and not dinerLos and not mamaSpielt: -> diner_warten
- epilogGesehen and not postGesehen: -> post_nach_epilog
- else: -> mutter_alltag
}

// Eingangsdialog des Wohnzimmers (orte.json, Feld „eingang“): beim ersten Betreten die Ankunft, am
// Abend nach der ersten Lektion das Herunterkommen über die Treppe.
=== eingang ===
{
- not ankunftGesehen: -> ankunft
- ersteNachtGesehen and (stunde >= 23 or stunde < 5): -> END // Mama schläft; die Szene kommt am Morgen.
- siliconFahrtOffen(): -> vor_silicon_bay
- ersteNachtGesehen and not morgenMamaGesehen: -> morgen_mama
- else: -> treppe_abend
}

// Der erste Morgen (vorher am Ende von maple-falls-dachboden.erste_nacht, im Zimmer ohne Mama;
// Anwesenheit 25.11.2026, Wortlaut nach Wunsch des Autors vom 26.11. erhalten): Wer herunterkommt,
// trifft Mama an der Haustür.
=== morgen_mama ===
~ morgenMamaGesehen = true
Am Morgen geht Mama schon zur Tür, den Autoschlüssel in der Hand. #sprecher:erzaehler #licht:tag #uhr:morgen #gehe:mutter>5,10
Die Schule ist die Straße runter. Frag im Clubraum nach Coach Delgado und dem Schachteam, ja? #sprecher:mutter #stimmung:laechelt
-> END

// Wunsch des Autors (19.11.2026): Das Bild hält an, wenn {held} am Abend herunterkommt; das Knarren
// der neunten Stufe und wo Mama ist, stehen hier statt im Gespräch mit ihr (erster_abend).
=== treppe_abend ===
~ treppeAbendGesehen = true
Du kommst mit dem alten Brett die Treppe herunter. Auf der neunten Stufe knarrt es. #sprecher:erzaehler #klang:knarren
Die hat schon geknarrt, als das Haus neu war. #sprecher:ambrose #stimmung:laechelt
Unten in der Küche steht Mama zwischen den Kartons und sucht die Schrauben für einen Tisch. #sprecher:erzaehler #schwenk:mutter
-> END

=== ankunft ===
// Szene 1 nach dem Roman, Kapitel 1, und der Dialogprüfung (docs/spiel/22, VM1 bis VM6).
// Stimmung: fremd, müde, Sommerende. Keine Musik bis zur Pizza; Wasserfall fern.
~ ankunftGesehen = true
~ setzeSzene("akt1.ankunft")
// Erstspieler-Durchgang 20.11.2026: kürzer bis zum ersten Schritt; Sofa und Rauschen erzählt schon die Einleitung.
Am Abend ist der Umzugswagen weg. Kartons überall, das Licht fällt in langen staubigen Streifen. #sprecher:erzaehler #musik:aus #bild:einzug_wohnzimmer #uhr:abend #schwenk:mf4KartonStapel
Auf den meisten Kartons steht nur ein Name, deiner oder ihrer. #sprecher:erzaehler #bild:aus #schwenk:mutter
Alles, wo nur ein Name draufsteht, ins Wohnzimmer. #sprecher:mutter #stimmung:muede #schwenk:mutter
// Der Held geht zu ihr, bevor er antwortet (Zuruf aus der Ferne, 23.12.2026: Er stand noch an der Tür).
Hörst du das? Der Wasserfall. Daher der Name. #sprecher:mutter #stimmung:laechelt #gehe:held>mutter>nebenbei #schwenk:mutter
Man gewöhnt sich dran, sagt die Maklerin. Nach einer Woche hört man ihn nicht mehr. #sprecher:mutter #stimmung:nachdenklich
* [„Es ist ziemlich groß.“]
    Groß. Und alt. #sprecher:mutter #stimmung:nachdenklich
* [„Ich vermisse die alte Wohnung.“]
    Ich auch. #sprecher:mutter #stimmung:bitter #pause
- Mama fragt nicht, wie es dir geht. Dafür bist du ihr dankbar. #sprecher:erzaehler
Sie schiebt dir mit dem Fuß noch eine Kiste hin. Aus Holz, nicht aus Pappe. #sprecher:erzaehler #bild:kiste_whitlock #schwenk:held
Auf dem Deckel, in steiler, altmodischer Schrift: „Whitlock – nicht wegwerfen.“ #sprecher:erzaehler #bild:kiste_whitlock
Stand im Flur. Von der Vorbesitzerin. Sie hat hier gewohnt, seit … immer, glaube ich. #sprecher:mutter #stimmung:nachdenklich #bild:aus
Der Dachboden ist noch voll von ihren Sachen. Deshalb war das Haus so günstig, und alles da oben gehört jetzt uns. #sprecher:mutter #stimmung:nachdenklich
* [„Und was machen wir damit?“]
    Erst mal nichts. #sprecher:mutter #stimmung:nachdenklich
* [„Erst Pizza?“]
    Gleich. #sprecher:mutter #stimmung:nachdenklich
- Bring die hier hoch zu den anderen, ja? Ich kann heute keine Treppe mehr sehen. #sprecher:mutter #stimmung:muede
Die Treppe hier rauf, und oben gleich die steile weiter zum Dachboden. Ich mach so lange die Pizza warm. #sprecher:mutter #stimmung:laechelt
Etwas darin verrutscht, als du sie anhebst. Ein leises hölzernes Klacken, wie Kegel, die aneinanderstoßen. #sprecher:erzaehler #klang:holzklacken #musik:karte
-> END

=== ankunft_kurz ===
~ ankunftGesehen = true
~ setzeSzene("akt1.ankunft")
// Lektorat der Lesefassung, 17.11.2026: Wer nach der ersten Lektion herunterkommt (der übliche Weg,
// seit die Haustür bis dahin zu bleibt), beginnt gleich mit dem Abend. Sonst fragte Mama „Warst du
// schon auf dem Dachboden?“, und erst danach kam {held} mit dem Brett die Treppe herunter.
{not ersteLektionBesprochen:
    Da bist du ja. Warst du schon auf dem Dachboden? #sprecher:mutter #stimmung:muede
    Staubig, oder? #sprecher:mutter #stimmung:muede
    Hörst du das Rauschen? Der Wasserfall. #sprecher:mutter #stimmung:laechelt
    Nach einer Woche hört man ihn nicht mehr, sagt die Maklerin. #sprecher:mutter #stimmung:laechelt
}
-> mutter

=== erster_abend ===
// Szene 4 nach dem Roman, Kapitel 4, und der Dialogprüfung (VM20 bis VM26). Mamas Können zeigt
// sich ohne Worte; „Weiß steht besser“ (Entscheidung 13.11.2026, roman/akt1_befunde.md, 7).
// Klang: Bei Mamas Satz setzt die Musik zwei Sekunden aus. Porträt „ertappt“ fehlt noch als Tag.
// Das Herunterkommen über die knarrende Treppe steht seit dem 19.11.2026 in treppe_abend (Eingang).
Du stellst dich mit dem Brett neben sie. Mama reißt den Karton mit dem Tisch auf und sucht weiter. #sprecher:erzaehler
Ihr Blick fällt auf das Brett. Sie sieht nicht dich an, sondern die Stellung. #sprecher:erzaehler #pause:2
Weiß steht besser. #sprecher:mutter #stimmung:nachdenklich #pause:2 #musik:aus
Dann hört sie, was sie gesagt hat. Ihr Gesicht macht zu, wie eine Tür, die jemand leise schließt. #sprecher:erzaehler #musik:karte
Hab ich irgendwo gelesen. Dass Weiß oft … ach, keine Ahnung. #sprecher:mutter #stimmung:ertappt
Wo hast du das her? #sprecher:mutter #stimmung:ertappt
* [„Vom Dachboden.“]
    Schön. Ist alt, oder? #sprecher:mutter #stimmung:laechelt
    Pass auf, dass keine Figur wegkommt. #sprecher:mutter #stimmung:laechelt
* [„Spielst du Schach?“]
    Ich? Nein. #sprecher:mutter #stimmung:ueberrascht
    Sie lacht, ein bisschen zu kurz. #sprecher:erzaehler
    Ich kann nicht mal diesen Tisch. #sprecher:mutter #stimmung:ueberrascht
- Deine Mutter, wenn ich das sagen darf, lügt schlecht. #sprecher:ambrose #stimmung:laechelt
In der Schule gibt es übrigens ein Schachteam. Lag ein Zettel im Briefkasten, unterschrieben von einer Coach Delgado. #sprecher:mutter #stimmung:laechelt
Falls du Leute kennenlernen willst. #sprecher:mutter #stimmung:laechelt
* [„Vielleicht schau ich mal hin.“]
    Mach das. #sprecher:mutter #stimmung:froh
* [„Schach ist doch nur für Streber.“]
    Dann eben nicht. Halt mal das Tischbein. #sprecher:mutter #stimmung:nachdenklich
- Ein Schachteam. Wie vornehm diese Zeit ist. #sprecher:ambrose #stimmung:laechelt
Morgen gehen wir hin. #sprecher:ambrose #stimmung:laechelt
// Roman, Kapitel 4 (neu): Der Tisch wackelt, ein Pizzakarton kommt unter das Bein. Wärme ohne
// Worte; das Wohnzimmer bekommt dafür eine Zustandsfassung (Karten, eigener Auftrag). Danach der
// Hinweis auf die Nacht auf dem Dachboden (maple-falls-dachboden.erste_nacht).
Als der Tisch steht, wackelt er. Ihr schiebt einen gefalteten Pizzakarton unter ein Bein. #sprecher:erzaehler
Das ist jetzt eben so. #sprecher:mutter #stimmung:froh
* [„Das ist jetzt eben so.“]
    Für einen Moment ist es fast wie zu Hause. #sprecher:erzaehler
* [Nichts sagen, nur nicken]
    Mama lacht. Für einen Moment ist es fast wie zu Hause. #sprecher:erzaehler
// Querschnitt Textereignisse (B7, 14.12.2026): Der Tisch erscheint erst mit dem Zeitsprung in die Nacht
// (Fassung maple-falls-wohnzimmer-tisch nach ersterAbendGesehen), nicht schon in der ersten Zeile, bevor
// Mama das Paket aufreißt; bis dahin erzählt der Text den Aufbau.
-
~ ersterAbendGesehen = true
In der Nacht, als das Haus still ist, kannst du nicht schlafen. Das Brett wartet oben in deinem Zimmer. #sprecher:erzaehler #uhr:nacht
-> END

=== aufbruch ===
// Szene 13 nach dem Roman, Kapitel 10 (zu Fuß mit Juno, Nacht im Lesesaal; Entscheidung 13.11.2026)
// und der Dialogprüfung (Szene 13, ohne Nummer). Der Schulbus mit dem Team fährt am Samstag.
// Übergänge Akt 1 (Autor, 22.12.2026): Bis zum Freitagmorgen fehlte der Abend, Juno stand gleich danach
// am Park. {held} packt den Rucksack (oder erledigt vorher noch etwas), und die Nacht vergeht unter zwei
// Bildern. aufbruchGesehen kommt deshalb erst am Morgen (aufbruch_morgen); aufbruchBesprochen heißt:
// Mama weiß Bescheid.
~ aufbruchBesprochen = true
Coach Delgado hat angerufen. Ihr spielt Samstag in Cedar Creek? #sprecher:mutter #stimmung:laechelt
* [„Juno und ich gehen Freitag schon. Zu Fuß.“]
    Zu Fuß. #sprecher:mutter #stimmung:ueberrascht
* [„Ich spiele am vierten Brett!“]
    Am vierten Brett. Und Juno sagt, ihr geht schon Freitag – zu Fuß. #sprecher:mutter #stimmung:ueberrascht
// Lektorat Akt 1, 17.11.2026: der Grund für Freitag und zu Fuß, für jeden Spieler (Roman, Kapitel 10:
// „in einem Atemzug“; der Bus fährt nur samstags, Zettel an der Haltestelle im Park).
- Du sagst alles in einem Atemzug: Der Bus fährt erst Samstag früh, Juno kennt den Weg, und die Vorhut schläft immer in der Bibliothek. #sprecher:erzaehler
Sie sieht dich lange an. Der Tisch wackelt nicht mehr; der Pizzakarton liegt noch unter dem Bein. #sprecher:erzaehler
// Spieltest Akt 1 (7.12.2026, Bündel 3): „in vier Wochen“ passte nicht zur Spieluhr (wenige Tage seit dem Einzug).
Du hast in den paar Tagen hier mehr geredet als im ganzen letzten Jahr. #sprecher:mutter #stimmung:laechelt
* [„Zwei Stunden. Am Fluss entlang.“]
* [„Es gibt sogar Matten.“]
- Sie sieht auf das Brett. Sie will etwas sagen und sagt es nicht. #sprecher:erzaehler #pause:2
Mit Juno. Gut. #sprecher:mutter #stimmung:laechelt
Sie drückt dir eine Tüte in die Hand, belegte Brote, als hätte sie es die ganze Zeit gewusst. #sprecher:erzaehler
Brett nicht verlieren. #sprecher:mutter #stimmung:froh
* [„Woher weißt du, dass ich es mitnehme?“]
    Du trägst es seit Tagen herum. Wie ein Haustier. #sprecher:mutter #stimmung:lacht
* [„Versprochen.“]
- Geh nicht zu spät ins Bett. Morgen früh steht Juno am Park, wo die Landstraße beginnt. #sprecher:mutter #stimmung:laechelt
-> aufbruch_abend

// Wer noch etwas vorhatte: Mama fragt nur kurz, bis {held} schlafen geht.
=== aufbruch_bereit ===
Alles erledigt? Dann pack deine Sachen. #sprecher:mutter #stimmung:laechelt
-> aufbruch_abend

=== aufbruch_abend ===
* [Rucksack packen und schlafen gehen]
    -> aufbruch_morgen
* [„Ich hab vorher noch was vor.“]
    -> END

=== aufbruch_morgen ===
Du wickelst das Brett in sein Handtuch und schiebst es ganz unten in den Rucksack. Die Brote kommen obendrauf. #sprecher:erzaehler #szenenbild:brueckeRucksackAbend #uhr:nacht #licht:nacht
Unten klappert Mama noch mit dem Geschirr. Dann wird es auch dort dunkel. #sprecher:erzaehler
Am Freitag riecht die Küche nach Toast. Mama hat den Mantel schon an und hält dir einen Apfel hin. #sprecher:erzaehler #szenenbild:brueckeFreitagMorgen #uhr:morgen #licht:tag
~ aufbruchGesehen = true
Am Park, wo die Landstraße nach Cedar Creek beginnt, wartet Juno. #sprecher:erzaehler #szenenbild:aus
-> END

=== mama_foto ===
// Kapitel 27, erster Teil (Roman). Mamas Erzählung ohne Musik; bei „jede Nacht“ Mamas Thema,
// vier Töne, abgebrochen (Klangplan `mama`). Porträt „erzählt“, dann „denkt nach“.
~ mamaFotoGesehen = true
// Spieltest 0.3.181 (S5): Mama stand schon am Abend im Zimmer, als sie „am nächsten Nachmittag“
// kam. Jetzt sagt {held} noch nichts und geht nach oben; das Foto deckt den Zeitsprung (Großbild).
Du sagst noch nichts. Du legst das Foto auf den Küchentisch, dorthin, wo der Zettel gelegen hat, und gehst nach oben. #sprecher:erzaehler #musik:aus #geraeusch:kuehlschrank #bild:foto2001
Am nächsten Nachmittag kommt Mama von der Frühschicht. Mantel noch an, Tasche über der Schulter, ob du gegessen hast. #sprecher:erzaehler #uhr:15+1 #bild:foto2001
Dann sieht sie es. #sprecher:erzaehler #bild:aus
* [„Das hat mir Oma Ruth gegeben.“]
- Sie sucht mit einer Hand nach Halt. #sprecher:erzaehler
Den Stuhl neben sich sieht sie nicht. Sie bleibt stehen. #sprecher:erzaehler #pause:2
{held}. Du warst in Ironwood, bei Oma Ruth. #sprecher:mutter #stimmung:verschlossen
* [„Und bei Big Joe. Er lässt grüßen.“]
- Und es tut ihm leid. Das sagst du auch. #sprecher:erzaehler
Ihm tut es leid. Joe. #sprecher:mutter #stimmung:riss
Dieser sture, alberne … Ihm tut es leid. #sprecher:mutter #stimmung:riss
Sie nimmt das Foto. Das Mädchen mit den Händen in den Ärmeln. #sprecher:erzaehler #pause:2
Ich war siebzehn. Ich war gut, weißt du. #sprecher:mutter #stimmung:erzaehlt
Ich sage das nicht, um anzugeben. #sprecher:mutter #stimmung:erzaehlt
Im Finale stand ich auf Gewinn. Joe stand hinten an der Wand und hat sich nicht getraut zu atmen. #sprecher:mutter #stimmung:nachdenklich
Zug dreiunddreißig. Ich sehe nur meinen Angriff. #sprecher:mutter #stimmung:nachdenklich
Ich ziehe den Turm vor, hinter meine Dame, auf dieselbe Schräge. #sprecher:mutter #stimmung:nachdenklich #brett:mamaspiess
// Befund des Autors 9 (9.12.2026): Das Diagramm ist jetzt Mamas Partie (Zug 33, mamaspiess): Der Läufer
// steht seit Langem hinter seinem Springer; der Springer springt weg, und die Schräge ist offen.
Und ganz hinten, am anderen Ende des Brettes, steht sein Läufer, hinter seinem eigenen Springer. Seit zwanzig Zügen. #sprecher:mutter #stimmung:nachdenklich #brett:mamaspiess.1
Der Springer springt weg, und der Läufer sieht die Schräge entlang. Die Dame muss weg, und der Turm dahinter fällt. Ein Spieß. #sprecher:mutter #stimmung:bitter #brett:mamaspiess.2
Das Einfachste, was es gibt. #sprecher:mutter #stimmung:bitter
Ich hab den Läufer nicht gesehen. Fünfundzwanzig Jahre, und ich sehe ihn jede Nacht. #sprecher:mutter #stimmung:bitter #musik:mama #pause:2
„Wenn ich angreife, sehe ich nichts anderes. Aufpassen!!“ Sie hat es mit dreizehn ins blaue Heft geschrieben. #sprecher:erzaehler
Alle haben gesagt, das passiert. Das passiert jedem. #sprecher:mutter #stimmung:bitter
Joe hat es gesagt, meine Mutter, der Gegner sogar. Ein netter Junge. #sprecher:mutter #stimmung:nachdenklich
Er hat sich entschuldigt. #sprecher:mutter #stimmung:nachdenklich
Ich wollte nicht, dass es jedem passiert. Ich wollte, dass es mir nicht passiert. #sprecher:mutter #stimmung:bitter #musik:aus
Ich hab die Figuren in den Keller getragen. Schule, Ausbildung. #sprecher:mutter #stimmung:nachdenklich
Du. Es ging ja. #sprecher:mutter #stimmung:nachdenklich
* [„Du hast gesagt: Weiß steht besser.“]
- Sie sieht dich an. #sprecher:erzaehler
* [„Am ersten Abend. Drei Sekunden.“]
- Zwei. Es waren zwei. #sprecher:mutter #stimmung:lachtOhneSpott
Ich hab mich so erschrocken. #sprecher:mutter #stimmung:lachtOhneSpott
Du legst das blaue Heft neben das Foto, aufgeschlagen auf der letzten Seite. Mama sieht auf die leere Stelle. #sprecher:erzaehler #bild:blaues_heft
Sie geht zum Fenster und schiebt die Hände in die Ärmel ihrer Strickjacke. #sprecher:erzaehler #bild:aus #pause:2 #gehe:mutter>14,3
Gut. Eine Partie. #sprecher:mutter #stimmung:denktNach
In Ironwood. Ich will den Raum sehen. #sprecher:mutter #stimmung:laechelt
Und wenn ich gewinne, räumst du die Spülmaschine aus. #sprecher:mutter #stimmung:laechelt
-> mama_fahrt

=== mama_fahrt ===
// Die Fahrt selbst erzählt der Eingangsdialog der Kantine (ironwood-kantine.mama_ankunft,
// #szenenbild:autofahrtIronwood, 30.11.2026); hier steht nur die Woche davor (Zeitbrücke B4).
* [Am Samstag mit Mama nach Ironwood fahren]
    // Zeitbrücke B4 (docs/spiel/auftraege/zeitbruecken_09-12.md): Die Woche bis Samstag als
    // Bildfolge, ohne freies Spiel, denn die Wahl ist schon die Brücke. Die Kantine stellt danach
    // den Samstag (ironwood-kantine.mama_ankunft, #uhr:10+2).
    Jede Nacht diese Woche brennt in der Küche noch Licht. Mama sitzt im Bademantel am Tisch, das blaue Heft offen, daneben ein Taschenschach. #sprecher:erzaehler #szenenbild:brueckeMamaKuechentisch #uhr:nacht #licht:nacht
    Auf Station spielt sie in der Pause gegen sich selbst, den Kaffee neben sich auf der Bank. #sprecher:erzaehler #szenenbild:brueckeMamaStation #uhr:tag+3 #licht:tag
    ~ reise("ironwood.kantine", "kantineAusgang")
    -> END
* [„Nicht jetzt.“]
    Samstag. Ich hab frei. #sprecher:mutter #stimmung:laechelt
    -> END

// Zeitbrücke B1 (9.12.2026): Joes Anruf, wenn {held} vor der Minute freiem Spiel mit Mama spricht
// (sonst ironwood-aussen.joe_ruft_an über zeitbruecken.json). Danach der Kauf in Ironwood.
=== joe_ruft_an_zuhause ===
~ joeAngerufen = true
Mamas Telefon klingelt. Sie hört nur zu und nimmt den Mantel. #sprecher:erzaehler #musik:aus
Joe. Sie verkaufen das Werk. #sprecher:mutter #stimmung:verschlossen
Ich fahr hin. Jetzt. #sprecher:mutter #stimmung:verschlossen
* [„Ich komm mit.“]
- Juno quetscht sich auf die Rückbank, neben Mamas Tasche. Die ganze Fahrt sagt Mama nichts. Nur an der Eisenbrücke atmet sie einmal tief. #sprecher:erzaehler #szenenbild:autofahrtIronwood
~ reise("ironwood.aussen", "pfoertnerTuer")
-> END

// Zeitbrücke B2 (9.12.2026): Mama fragt zu Hause, wenn {held} vor der Minute freiem Spiel mit ihr
// spricht (sonst ironwood-aussen.weihnachten_anruf über zeitbruecken.json).
=== weihnachten_zuhause ===
Oma Ruth fragt, ob wir Weihnachten kommen. Joe auch. Er sagt, das Stahlbrett steht schon in der Garage. #sprecher:mutter #stimmung:laechelt
* [„Wir kommen.“]
- ~ weihnachtenGesehen = true
Bis Weihnachten sind es noch ein paar Wochen. Die Tage werden kurz, und jeden Morgen ist es ein bisschen kälter. #sprecher:erzaehler
-> dezember_treppe ->
Am Heiligabend zeigt Oma Ruth Mama, wie man Zimtsterne aussticht. Mama kann es noch. Juno hat Mehl auf der Nase. #sprecher:erzaehler #szenenbild:brueckeWeihnachtenKueche #uhr:abend+25 #licht:abend
Am zweiten Feiertag spielen Mama und Joe in der Garage am Stahlbrett, bis nach Mitternacht. Die halbe Straße sieht zu. #sprecher:erzaehler #szenenbild:brueckeWeihnachtenStahlbrett #uhr:nacht+2 #licht:nacht
An Silvester steigt das Feuerwerk über den Schloten auf. Juno schreibt mit der Wunderkerze ein J in die Luft. #sprecher:erzaehler #szenenbild:brueckeSilvesterWerk #uhr:nacht+5
// Ort nach dem Zeitsprung (Autor, 25.12.2026): Man landet, wo die Erzählung endet, also zu Hause.
Nach Neujahr fahrt ihr wieder nach Hause. #sprecher:erzaehler #uhr:morgen+3 #licht:tag
~ reise("mapleFalls.wohnzimmer", "start")
-> END

// Nach Weihnachten und Neujahr, vor der Abfahrt nach Silicon Bay: Steht das Gespräch zu Hause noch aus?
=== function siliconFahrtOffen() ===
~ return weihnachtenGesehen and not siliconFahrtBesprochen and not abfahrtSiliconGesehen

// Zu Hause nach den Feiertagen (Eingang des Wohnzimmers, Autor 25.12.2026): Mama nennt den Weg und
// geht dann aus dem Haus (orte.json, mapleFalls.mutter); sie wartet als ironwood.mamaBus.
=== vor_silicon_bay ===
Zu Hause packst du den Rucksack für Silicon Bay. Mama hat den Mantel schon an. #sprecher:erzaehler #gehe:mutter>held
Der Fernbus fährt in Ironwood ab, an der Haltestelle an der Schnellstraße. #sprecher:mutter #stimmung:nachdenklich
Ich muss Oma Ruth vorher noch ihre Keksdose zurückbringen. Wir treffen uns an der Haltestelle. #sprecher:mutter #stimmung:laechelt
Nimm den Bus am Park, über Cedar Creek und Riverton. Juno steigt unterwegs zu. #sprecher:mutter #stimmung:laechelt
~ siliconFahrtBesprochen = true
-> END

=== dezember_treppe ===
// Dieselbe Szene wie ironwood-aussen.dezember_treppe (eigene Ink-Datei, deshalb hier noch einmal).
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

=== diner_warten ===
Um sieben. Lily wartet draußen an ihrem Kreidebrett. #sprecher:mutter #stimmung:laechelt
-> END

=== mutter_alltag ===
// Je Akt eine Stufe (Querschnitt 17.11.2026), damit Mama nie hinter der Geschichte zurückbleibt:
// Akt 4 Stolz, Akt 3 Nähe am Telefon (nach dem Vorwurf: sie glaubt {held}), nach Ironwood das
// Taschenschach, Akt 2 Sorge und das Verbot, Akt 1 der Einzug.
{
// Lektorat 19.11.2026: Nach der Meisterschaft spricht Mama nicht mehr davor.
- abschiedGesehen:
    {~Dein Partieformular hängt am Kühlschrank. Neben meinem von damals.|Joe hat dein Foto aus der Arena in einen Rahmen aus Stahl gesteckt. Es hängt jetzt in seiner Garage, über dem Stahlbrett.|Ich bin stolz auf dich, weißt du das? Nicht wegen des Pokals.} #sprecher:mutter #stimmung:froh
- endeAkt3Gesehen:
    {~Ich hab auf Station erzählt, dass du gegen eine Großmeisterin spielst. Die halbe Nachtschicht weiß es jetzt.|Dein Partieformular hängt am Kühlschrank. Neben meinem von damals.|Grundreihe, und dann spiel, wie du willst. Ich bin stolz auf dich, weißt du das?} #sprecher:mutter #stimmung:froh
- tiefpunktGesehen:
    {~Was die in Port Delacroix gesagt haben, glaube ich keine Sekunde. Ich kenne deine Züge.|Ruf an, wenn du angekommen bist, egal wie spät. Ich hab das Telefon in der Kitteltasche.|Wer dir das noch mal vorwirft, kriegt es mit mir zu tun. Und mit Joe.} #sprecher:mutter #stimmung:nachdenklich
- einladungGesehen:
    {~Ruf an, wenn du angekommen bist, egal wie spät. Ich hab das Telefon in der Kitteltasche.|Juno hat versprochen, dass du isst. Ich glaube ihr nicht immer.|Nachtschicht. Aber wenn du anrufst, gehe ich ran, immer.} #sprecher:mutter #stimmung:laechelt
- mamaSpielt:
    {~Ich hab mir ein Taschenschach gekauft. Für die Nachtschicht.|Das blaue Heft liegt auf dem Küchentisch. Schreib rein, wenn du gespielt hast.|Fünfundzwanzig Jahre. Und die Figuren fühlen sich an wie gestern.} #sprecher:mutter #stimmung:laechelt
- endeAkt1Gesehen:
    {verbotGesehen:
        {~Ironwood nicht. Ich weiß, dass du fragen willst, bitte nicht.|Riverton ist in Ordnung. Ruf an, wenn der Zug Verspätung hat.|{tageszeit == "abend":Ich hab gleich Nachtschicht.|Ich hab diese Woche Nachtschicht.} Schließ ab, wenn du gehst.} #sprecher:mutter #stimmung:nachdenklich
    - else:
        {~Riverton, ja? {tageszeit == "tag" or tageszeit == "morgen":Mit dem Zug zurück, vor dem Dunkelwerden.|Nächstes Mal mit dem Zug zurück, vor dem Dunkelwerden.}|Du läufst jetzt durch Wälder bis nach Riverton. Ich sag dazu nichts, fast nichts.|{tageszeit == "abend":Ich hab gleich Nachtschicht.|Ich hab diese Woche Nachtschicht.} Im Kühlschrank ist noch Pizza.} #sprecher:mutter #stimmung:nachdenklich
    }
// Lektorat 20.11.2026: Am Einzugsabend fängt Mama noch nicht an, und Mrs. Calloway kennt man nicht.
- not ersteNachtGesehen:
    Geh schlafen, Spatz. Morgen sieht alles weniger nach Kartons aus. #sprecher:mutter #stimmung:muede
- else:
    {~{dinerAbendErlebt and not aufbruchGesehen:Im Kühlschrank sind noch Pommes vom Diner.|{tageszeit == "abend":Ich hab gleich Nachtschicht.|Ich hab diese Woche Nachtschicht.} Im Kühlschrank ist noch Pizza.}|{aufbruchGesehen:Dein Zimmer sieht fast bewohnt aus. Fast.|Hast du die Kartons in deinem Zimmer schon ausgepackt? Einen wenigstens?}|Wenn du rausgehst: Hauptsache, du bist vor zehn zu Hause.|Mrs. Calloway von gegenüber hat Kuchen gebracht. Er ist schon weg. Die Leute hier sind nett.} #sprecher:mutter #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Haustür am ersten Tag

// Übergang „haustuer“ nach draußen (orte.json, `wenn: ersteLektionBesprochen`): Der Dialog läuft vor
// dem Wechsel, die Hülle prüft die Bedingung danach. Bis Ambrose die erste Partie besprochen hat
// („Nimm das Brett mit, Kind“, maple-falls-dachboden.nach_erster_partie), bleibt {held} im Haus;
// sonst spräche Ambrose draußen (Lily, Mr. Abernathy, Mrs. Calloway, Jo), obwohl das Brett noch auf
// dem Dachboden liegt (Dialogprüfung 17.11.2026). Danach kommt hier keine Zeile, die Tür geht
// einfach auf. Ambrose spricht in diesem Knoten nie: Vorher ist er nicht erwacht oder nicht dabei.
=== haustuer ===
// Lektorat 19.11.2026: Die Tür bleibt bis nach der ersten Nacht zu; vorher stimmten draußen
// Tageszeit (Guten Morgen, Schule) und Reihenfolge (Mama erzählt vom Schachteam) nicht.
{ersteNachtGesehen: -> END}
{
- ersterAbendGesehen:
    Draußen ist es dunkel. Oben in deinem Zimmer wartet das Brett. #sprecher:erzaehler
    -> END
- ersteLektionBesprochen:
    Gleich gibt es Pizza. Die Stadt läuft nicht weg. #sprecher:erzaehler
    -> END
}
{brettBeruehrt:
    Du hast die Hand schon an der Klinke. Aber oben auf dem Dachboden steht das Brett, und es lässt dich nicht los. #sprecher:erzaehler
- else:
    Die Stadt läuft nicht weg. Heute ist Umzug. #sprecher:mutter #stimmung:muede #schwenk:mutter
    Sieh dich lieber erst auf dem Dachboden um, da oben steht noch alles voll. #sprecher:mutter #stimmung:muede
}
-> END

// ---------------------------------------------------------------- Abend im Diner

// Szene akt1.dinerAbend (Roman, Kapitel 7; neu gegenüber der Story-Bibel), etwa vier Minuten,
// freigeschaltet nach der ersten Begegnung mit Jo. Mama findet die Lösung vor {held}, nur als
// Erzählerzeile (ihr Geheimnis ein zweites Mal ohne Worte); Hector erzählt vom Mann im Anzug
// (Graham Hale als Vorzeichen). Stimmung: warm, am Ende ein Schatten. Klang: eigenes kleines
// Diner-Stück wie aus einer Musikbox, Bratgeräusche, Geschirr; bei Hectors Bericht fällt die
// Musik einen Takt aus.
// Die Szene spielt im Dialog; der Ort Diner bekommt für Hector eine Figur, wenn die Karten so weit
// sind (maple-falls-diner.ink, kleine Geschichte Hector).
=== diner_einladung ===
~ dinerAbendGesehen = true
{not kenntHale:
    ~ setzeSzene("akt1.dinerAbend")
}
Ich hab heute frei. Und unser Herd kann bisher nur Pizza. #sprecher:mutter #stimmung:laechelt
Diner? Ich lade dich ein. #sprecher:mutter #stimmung:froh
* [„Pommes?“]
    Pommes. Und vielleicht sogar ein Salat – vielleicht. #sprecher:mutter #stimmung:lacht
* [„Gern.“]
// Anwesenheit (Befund des Autors, 25.11.2026): Der Abend spielte im Wohnzimmer, Hector redete
// dort, und Mama fragte „Gibt es hier Ketchup?“. Jetzt geht ihr ins Diner; dort sitzt Mama in der
// Nische (mapleFalls.mutterDiner), Hector steht hinter der Theke, und der Eingang des Diners
// spielt den Abend (diner_abend).
// Spieltest Akt 1 (7.12.2026, Bündel 3): Der Abend im Diner lief um 8 Uhr morgens („Draußen ist es dunkel
// geworden“); jetzt stellt der Weg dorthin die Uhr auf den Abend.
- {tageszeit == "abend" or tageszeit == "nacht": -> diner_los}
// Stundenbrücke H12 (Zeitbrücken, 9.12.2026): Bis zum Abend sind es Stunden. Mama bittet {held},
// bis sieben zu Lily an ihr Kreidebrett vor dem Haus zu gehen (maple-falls-aussen.lily_kreide_neu).
Um sieben gehen wir. Bis dahin: {lilyGetroffen:Lily|Das kleine Mädchen mit der Kreide} hat vorhin nach dir gefragt. Sie sitzt draußen vor dem Haus an ihrem Kreidebrett. #sprecher:mutter #stimmung:laechelt
~ dinerLilyOffen = true
-> END

=== diner_los ===
~ dinerLos = true
Am Abend nimmt Mama die Jacke vom Haken. Ihr geht die Hauptstraße hinunter, bis die Leuchtschrift vom Diner über euch summt. #sprecher:erzaehler #szenenbild:dinerWeg #uhr:abend
~ reise("mapleFalls.diner", "dinerAusgang")
-> END

// Mama in der Nische, falls {held} den Abend abgebrochen hat und sie anspricht.
=== mutter_diner ===
Setz dich, Spatz. Die Pommes kommen gleich. #sprecher:mutter #stimmung:laechelt
-> diner_abend

=== diner_abend ===
Das Diner an der Hauptstraße ist klein und hell. Rote Bänke, rote Hocker, eine lange rote Theke. #sprecher:erzaehler #musik:diner #geraeusch:diner_kueche #klang:tuerglocke #schwenk:hector
Es riecht nach Zwiebeln und Kaffee. Aus der Musikbox kommt leise ein altes Lied. #sprecher:erzaehler #gehe:held>mutterDiner
Bestellung läuft! #sprecher:hector #stimmung:froh #stelle:held>14,3>sitzt:links #schwenk:hector
{hectorGetroffen:Hector ruft es in die Küche, obwohl außer ihm niemand in der Küche ist.|Er ruft es in die Küche, obwohl außer ihm niemand in der Küche ist. Auf seiner Schürze steht „Hector“.} #sprecher:erzaehler #schwenk:hector
Er legt euch Papiersets hin. Darauf ein Schachbrett: „Rätsel der Woche: Weiß zieht und setzt in einem Zug matt.“ #sprecher:erzaehler #gehe:hector>mutterDiner #schwenk:held
Nimm zwei. Ist schwer diese Woche. #sprecher:hector #stimmung:nachdenklich
Ich krieg's nicht raus. #sprecher:hector #stimmung:nachdenklich
* [Das Rätsel ansehen]
* [Erst Pommes bestellen]
    Pommes kommen. Das Rätsel läuft nicht weg. #sprecher:hector #stimmung:laechelt
- Neben der Kasse liegt ein Stapel Sets, mindestens zwanzig. Auf keinem ist etwas eingezeichnet. #sprecher:erzaehler
Du suchst. Was hängt? #sprecher:erzaehler
Wohin kann die Dame? #sprecher:erzaehler #pause
Mama sieht zu. Sie sagt nichts. #sprecher:erzaehler
Aber ihr Finger bewegt sich, einen Zentimeter über dem Papier, auf ein Feld. Eine halbe Sekunde vor deinem Stift. #sprecher:erzaehler #pause:3
Du tust, als hättest du es nicht gesehen. Dann zeichnest du den Pfeil ein. #sprecher:erzaehler
Hector hält das Set ins Licht wie einen Geldschein. #sprecher:erzaehler
Matt in eins! Am ersten Abend! #sprecher:hector #stimmung:froh
Das kommt an die Wand. #sprecher:hector #stimmung:froh
Deine Mutter war schneller. Ich sage es nur, damit du es weißt. #sprecher:ambrose #stimmung:laechelt
* [Den Kopf schütteln, ganz leicht]
    Schon gut. Ich schweige. #sprecher:ambrose #stimmung:lacht
    Gentlemen schweigen über Damen. #sprecher:ambrose #stimmung:lacht
* [„Pst.“]
    Mama sieht auf. „Was?“ Du zeigst auf die Musikbox. #sprecher:erzaehler
- Die Pommes kommen. Hector bleibt bei euch stehen, das Geschirrtuch über der Schulter. #sprecher:erzaehler
Gestern saß hier einer. Anzug, zwei Telefone, ein Lächeln, das nicht bis zu den Augen geht. #sprecher:hector #stimmung:nachdenklich
Hat Kaffee bestellt und nur auf Zahlen geguckt. Wollte wissen, wem das Schulgebäude gehört. #sprecher:hector #stimmung:nachdenklich
Hab gesagt: der Schule. #sprecher:hector #stimmung:lacht
Dann lacht er nicht mehr. Die Musikbox setzt für einen Takt aus. #sprecher:erzaehler #pause #musik:aus
Hat er nicht komisch gefunden. #sprecher:hector #stimmung:laechelt #musik:diner
// Spieltest Akt 1 (7.12.2026, Bündel 4): Wer Hale schon kennt (kenntHale), fragt nicht „Wer war das?“.
* {not kenntHale} [„Wer war das?“]
    Keine Ahnung. Hat nicht mal Trinkgeld gegeben. #sprecher:hector #stimmung:bitter
    Kaffee schwarz, ohne alles. #sprecher:hector #stimmung:bitter
* {kenntHale} [„Graham Hale. Der war schon in der Schule.“]
    Hale. Merk ich mir. Hat nicht mal Trinkgeld gegeben. #sprecher:hector #stimmung:bitter
* [Nichts sagen]
- Gibt es hier Ketchup? #sprecher:mutter #stimmung:laechelt
Draußen ist es dunkel geworden. Hinter dem Fenster die Hauptstraße, eine Reihe Laternen, dahinter schwarze Bäume. #sprecher:erzaehler
Es ist ein guter Abend. Du merkst es erst, als er fast vorbei ist. #sprecher:erzaehler
Du hast den ganzen Tag nicht an die alte Wohnung gedacht. #sprecher:erzaehler #musik:karte #geraeusch:aus
~ dinerAbendErlebt = true
Mama zahlt. Ihr geht zusammen nach Hause, die Hände in den Jackentaschen. #sprecher:erzaehler #szenenbild:heimwegNacht
~ reise("mapleFalls.wohnzimmer", "haustuer")
-> END

// ---------------------------------------------------------------- Akt 2: Nicht Ironwood

// Szene 38 nach dem Roman, Kapitel 23 („Frag nicht“). Stimmung: häuslich, dann eine geschlossene
// Tür. Das Verbot kommt trocken: bei „Nein“ keine Musik und keine Pause, der Dialog geht einfach
// weiter. Danach Tür, Wagen, das Thema von Maple Falls nur auf dem Klavier. Mamas Porträt
// „verschlossen“ (fällt auf die Grundfassung zurück, solange es das Bild nicht gibt).
=== nicht_ironwood ===
~ verbotGesehen = true
~ setzeSzene("akt2.verbot")
// Spieltest 2 (17.11.2026): Juno hat den Zettel in Riverton schon angekündigt (riverton-wohnwagen.turnier_nachricht), deshalb liegt er hier nur noch da.
Der Zettel von Coach Delgado liegt auf dem Küchentisch, wie Juno gesagt hat. #sprecher:erzaehler #musik:aus #geraeusch:kuehlschrank #uhr:abend
Schief kopiert: „Freundschaftsturnier beim Stahlwerker-Club Ironwood. Vier Bretter. Wir fahren!!!“ #sprecher:erzaehler #bild:zettel_ironwood
Unten ist eine Zeile frei für die Unterschrift. Du legst ihn neben Mamas Tasse. #sprecher:erzaehler #bild:aus
Mama liest ihn im Stehen, den Mantel schon an, die Schlüssel in der Hand. Ihre Augen halten an. #sprecher:erzaehler
Nein. #sprecher:mutter #stimmung:verschlossen
Nicht Ironwood. #sprecher:mutter #stimmung:verschlossen
* [„Aber der Coach hat …“]
    Der Coach kann fahren, wohin sie will. #sprecher:mutter #stimmung:verschlossen
* [„Warum?“]
- Sie legt den Zettel hin, mit der Schrift nach unten. #sprecher:erzaehler
Du fährst nach Riverton, du läufst durch Wälder, ich sage zu allem Ja. Dieses eine Mal sage ich Nein. #sprecher:mutter #stimmung:bitter
// Spieltest 0.3.181 (S5, Bericht Akt 2 Nr. 15): Mama stand noch in der Tür, als der Wagen schon fuhr;
// jetzt geht sie mit ihrem letzten Satz, die nächste Zeile wartet, bis sie hinaus ist.
Frag nicht. Bitte, nicht heute. #sprecher:mutter #stimmung:verschlossen #gehe:mutter>haustuer
Dann ist sie an der Tür, und die Tür ist zu. Der Wagen springt an und rollt die Straße hinunter – Nachtschicht. #sprecher:erzaehler #klang:wagen
Deine Mutter hat Angst. Vor einer Stadt, das ist selten. #sprecher:ambrose #stimmung:nachdenklich #musik:mapleFalls.klavier
Vor Menschen hat man Angst, vor Schulden, vor dem Zahnarzt. Aber vor einer Stadt. #sprecher:ambrose #stimmung:nachdenklich
// Lektorat 27.11.2026: Mama sagt „Nicht Ironwood.“, nicht „nicht zum Turnier“. Die Unterscheidung
// des Advokaten ist deshalb: Nein zur Stadt, nicht Nein zum Turnier.
* [„Sie hat Nein zu Ironwood gesagt. Nicht zum Turnier.“]
* [Den Zettel umdrehen]
    Du drehst ihn um. „Nein zu Ironwood“, murmelst du. #sprecher:erzaehler
    „Nicht Nein zum Turnier.“ #sprecher:erzaehler
- Nicht zum Turnier, sagst du. Das ist eine Unterscheidung, die Advokaten machen. #sprecher:ambrose #stimmung:laechelt
Er klingt nicht tadelnd. Er klingt neugierig. #sprecher:erzaehler
Zum ersten Mal seit Riverton interessiert ihn etwas mehr als die Tische. #sprecher:erzaehler
// Der Weg (Entscheidung des Autors, 22.12.2026): Wer gleich loslief, ging zehn Karten zu Fuß.
Bis Samstag ist noch Zeit. Juno weiß bestimmt, wie man nach Ironwood kommt. #sprecher:erzaehler
// Anwesenheit (Befund des Autors, 25.11.2026): Juno sprach hier im Wohnzimmer, stand aber draußen
// vor der Tür. Jetzt klingelt sie, {held} geht hinaus, und das Gespräch mit dem Rad führt sie vor
// dem Haus (maple-falls-aussen.juno_fahrrad).
// Lektorat 1.12.2026: Das rote Rad ist {held}s eigenes, wenn Mrs. Albescu es geschenkt hat (Nebenquest).
// Zeitbrücke B3 (9.12.2026): Bis Samstag vergehen Tage. Statt „Am Samstag klingelt es“ lädt Juno
// nach etwa einer Minute freiem Spiel (oder beim nächsten Ansprechen) zum Angeln mit Sam ein
// (maple-falls-aussen.angeln_einladung, zeitbruecken.json samAngeln); die Woche ist eine Bildfolge.
~ angelnOffen = true
-> END

// ---------------------------------------------------------------- Nach dem Abspann: ein Jahr Post

// Dokument 34 (Nach dem Abspann, Leitplanke 7; Konzept vom 5.12.2026): Nach dem Epilog liegt bei
// Mama ein Stapel Post. Je Brief eine Zeile, eine Variable und eine Quest (quests.json:
// ghostTown.postPruitt, desertSprings.postRivale, ironwood.postTeague, mapleFalls.postHector,
// wegRivertonIronwood.postTamsin, siliconBay.postTheo); Lily (Abenteuer 1) braucht keinen Brief,
// Mama nennt sie nur. Wer schon bei Mr. Pruitt, {rivale}, Mr. Teague, Hector, am Wärterhaus oder im
// Kellerclub war, liest den Brief ohne neuen Auftrag (steinAuftragGesehen, kisteBegonnen,
// saeckeBegonnen, pachtBegonnen, bitteKlopfenBegonnen, kellerclubBegonnen), sonst bliebe die
// Briefquest offen. Ambrose spricht hier nie (Q21-5), keine Jahreszeit (Leitplanke 6). Quest des
// Einstiegs: mapleFalls.post.
=== post_nach_epilog ===
~ postGesehen = true
Mama nimmt einen Stapel Post vom Tisch, mit einem Gummiband zusammengehalten, und hält ihn dir hin. Briefe, Karten, ein Prospekt vom Baumarkt in Riverton. #sprecher:erzaehler #szenenbild:mamaPost #stelle:held>17,8
Ein Jahr Post. Ich hab nichts aufgemacht. Ist alles für dich. #sprecher:mutter #stimmung:laechelt
Ich wusste nicht, was davon wichtig ist. Bei dir weiß man das ja nie. #sprecher:mutter #stimmung:lacht
* [Das Gummiband abziehen]
- -> post_brief_pruitt

=== post_brief_pruitt ===
{steinAuftragGesehen: -> post_brief_pruitt_bekannt}
~ briefPruittGelesen = true
Obenauf ein Umschlag mit Bleistiftschrift. Die Briefmarke klebt schief, als Absender steht nur: Ghost Town. #sprecher:erzaehler #szenenbild:aus
Von Mr. Pruitt? Dem mit den Bohnen? Juno hat ihm unsere Adresse dagelassen. #sprecher:mutter #stimmung:ueberrascht
Ein Bogen, eine Zeile: „Ich bin die Einwohnerzahl. Ich brauche einen Namen. Pruitt.“ #sprecher:erzaehler
// Plausibilität Nebenquests (11.12.2026): Die Post kommt nach dem Epilog; Mama war mit in Ghost Town und kennt Pruitt. Die Adresse hat Juno ihm dagelassen.
Für den Stein am Zaun, nehme ich an. Fahr hin, wenn du kannst. #sprecher:mutter #stimmung:laechelt
-> post_brief_rivale

=== post_brief_pruitt_bekannt ===
Obenauf ein Umschlag aus Ghost Town, in Bleistift. Mr. Pruitt hat dir also geschrieben, bevor du hingefahren bist. #sprecher:erzaehler #szenenbild:aus
-> post_brief_rivale

=== post_brief_rivale ===
{kisteBegonnen: -> post_brief_rivale_bekannt}
~ briefRivaleGelesen = true
Darunter eine Karte mit einem Foto von Silicon Bay bei Nacht. Die Schrift ist klein und sehr gerade. #sprecher:erzaehler
„Ich fahre nach Desert Springs. Der Mann im Antiquariat legt auf, wenn ich anrufe. Kommst du mit? {rivale}“ #sprecher:erzaehler
Von {rivale}? Auf Papier? #sprecher:mutter #stimmung:ueberrascht
Mama dreht die Karte um und wieder zurück. #sprecher:erzaehler
Fahr ruhig hin. Wer so gerade schreibt, meint es ernst. #sprecher:mutter #stimmung:laechelt
-> post_brief_teague

=== post_brief_rivale_bekannt ===
Darunter eine Karte von {rivale} aus Silicon Bay: Desert Springs, das Antiquariat. Da warst du schon. #sprecher:erzaehler
-> post_brief_teague

// Abenteuer 4 „Die übrigen Säcke“: Teagues Satz aus dem Ortsblatt (Ironwood, offene Stufe).
=== post_brief_teague ===
{saeckeBegonnen: -> post_brief_teague_bekannt}
~ briefTeagueGelesen = true
Eine Postkarte mit einem alten Bahnhof darauf. Die Schrift zittert ein wenig, aber jeder Buchstabe steht gerade. #sprecher:erzaehler
„Die übrigen Säcke bleiben zu. Ich bin zu alt für Rätsel. Kommst du wieder? – T.“ #sprecher:erzaehler
Wer ist T.? #sprecher:mutter #stimmung:ueberrascht
* [„Mr. Teague. Aus dem Museum in Ironwood.“]
    Dann fahr hin. Wer so fragt, wartet schon lange. #sprecher:mutter #stimmung:laechelt
- -> post_brief_hector

=== post_brief_teague_bekannt ===
Eine Postkarte aus Ironwood, mit einem alten Bahnhof darauf. Mr. Teague. Bei dem warst du schon. #sprecher:erzaehler
-> post_brief_hector

// Abenteuer 5 „Die Pacht“: Hectors Zettel statt des Gutscheins.
=== post_brief_hector ===
{pachtBegonnen: -> post_brief_hector_bekannt}
~ briefHectorGelesen = true
Ganz unten ein Tischset aus dem Diner, gefaltet. Auf der Rückseite steht mit Kuli: „Schachabend im Diner. Wir brauchen jeden. Dich besonders. – Hector“ #sprecher:erzaehler
Hector. Der hat Sorgen wegen der Pacht, das sagt hier jeder. #sprecher:mutter #stimmung:nachdenklich
Ich hab die ganze Woche Spätschicht. Erzähl mir hinterher, wer am meisten gezahlt hat. #sprecher:mutter #stimmung:lacht
-> post_brief_tamsin

=== post_brief_hector_bekannt ===
Ganz unten ein Tischset aus dem Diner, mit Kuli beschrieben. Hector hat dir den Schachabend also auch noch aufgeschrieben. #sprecher:erzaehler
-> post_brief_tamsin

// Abenteuer 6 „Bitte klopfen“: Eli traut sich nicht zu schreiben, also schreibt Tamsin für ihn.
=== post_brief_tamsin ===
{bitteKlopfenBegonnen: -> post_brief_tamsin_bekannt}
~ briefTamsinGelesen = true
Dazwischen eine Karte aus Riverton, mit Filzstift geschrieben, die Buchstaben groß wie Bauern. #sprecher:erzaehler
„Eli aus dem Park wohnt jetzt oft bei seinem Opa im Wärterhaus an der Brücke nach Ironwood. Er will dir schreiben, traut sich aber nicht. Also mach ich das. Klopf einfach! – Tamsin“ #sprecher:erzaehler
Ein Junge in einem Häuschen an einer Brücke. Klingt nach einem, der gern allein ist. #sprecher:mutter #stimmung:nachdenklich
Aber nicht so gern, wie er denkt. Sonst hätte niemand für ihn geschrieben. #sprecher:mutter #stimmung:laechelt
-> post_brief_theo

=== post_brief_tamsin_bekannt ===
Dazwischen eine Karte von Tamsin aus Riverton: Eli, das Wärterhaus, „Klopf einfach!“ Geklopft hast du schon. #sprecher:erzaehler
-> post_brief_theo

// Abenteuer 7 „Unter dem Heizlüfter“: Theos Postkarte aus Silicon Bay.
=== post_brief_theo ===
{kellerclubBegonnen: -> post_brief_theo_bekannt}
~ briefTheoGelesen = true
Eine Postkarte aus Silicon Bay. Vorn der alte Hafen, hinten eine Tabelle mit Kästchen, sauber ausgefüllt. #sprecher:erzaehler
„Acht Kinder, ein Heizlüfter, kein Bildschirm. Komm vorbei. Am Hafen, im Laden mit dem Schild ‚Bald geöffnet‘, die Treppe runter. – Theo“ #sprecher:erzaehler
Darunter, kleiner: „Ich hab gemessen. Es lohnt sich.“ #sprecher:erzaehler
Ein Keller voller Kinder und nur ein Heizlüfter. Zieh dir was Warmes an. #sprecher:mutter #stimmung:lacht
-> post_rest

=== post_brief_theo_bekannt ===
Eine Postkarte von Theo aus Silicon Bay, mit einer Tabelle hinten drauf. Im Kellerclub warst du schon. #sprecher:erzaehler
-> post_rest

=== post_rest ===
Der Rest ist Werbung. #sprecher:erzaehler
// Nachspiel S5 (8.12.2026, Bündel C): Nach dem Epilog war Lily eben auf dem Dachboden; dann
// klingelt sie nicht mehr „dringend“, sondern kommt wieder.
{epilogGesehen: -> post_rest_lily_war_da}
Ach, und Lily von gegenüber hat zweimal geklingelt. Sie wollte nicht sagen, warum. Nur, dass es eilt. #sprecher:mutter #stimmung:laechelt
* [„Ich geh gleich rüber.“]
    Sie malt bestimmt wieder vor dem Haus auf den Gehweg. #sprecher:mutter #stimmung:laechelt
* [Die Briefe einstecken]
    Du steckst die Briefe ein. Die Karte von {rivale} legst du obenauf. #sprecher:erzaehler
- -> END

=== post_rest_lily_war_da ===
Und Lily fragt, ob morgen wieder Schach ist. Sie hat schon ihren Stuhl ans Fenster gerückt. #sprecher:mutter #stimmung:laechelt
* [„Morgen wieder.“]
    Dann sag ich ihr Bescheid. #sprecher:mutter #stimmung:laechelt
* [Die Briefe einstecken]
    Du steckst die Briefe ein. Die Karte von {rivale} legst du obenauf. #sprecher:erzaehler
- Und jetzt raus mit dir. Da draußen warten sie schon. #sprecher:mutter #stimmung:lacht
-> END
