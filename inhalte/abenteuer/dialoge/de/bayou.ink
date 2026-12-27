// Nebenschauplatz Bayou (Akt 4, Rückkehr in den Süden, Story-Bibel Abschnitt 28; Landschaft L5
// Nebelschach). Karte „Bootssteg im Bayou“, erreichbar von Port Delacroix nach der Eröffnung des
// Musikhauses.
//
// Luftbootführer Theron erklärt Nebelschach und spielt es mit dir (Begegnung bayou.nebelschach,
// Variante „nebel“, eigene Bot-Logik in app/src/abenteuer/varianten; Quest bayou.nebelschach, Fund
// nebelhorn; Auftrag des Hauptchats 26.11.2026, vorher nur erzählt). Einstiege wie in orte.json: theron,
// zurueck_delacroix, nebel; seit Runde 6 auch pepe, ereignis_hausboot, luftboot,
// sperre_hochwasser, seite05 und finch_bauer_c (Dokument 15, 2.6: die Kiste im Hausboot).
// ausgangBayouHausboot und ausgangBayouNebelschach setzt die Hülle (R42), alle anderen Variablen
// diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL gibFund(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreNebelschachOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
// Plausibilität Nebenquests (11.12.2026): Nebel nur morgens (Theron: „Morgens, wenn der Nebel liegt“); die App setzt tageszeit.
VAR tageszeit = "tag"
// Tagesablauf mit Leben (16.12.2026): Die App setzt beim Ansprechen amplatz und tageszeit (regeln/ortstreue.ts).
VAR amplatz = true
VAR hatGummistiefel = false
VAR theronGetroffen = false
VAR varianteNebelschachGelernt = false
VAR ausgangBayouNebelschach = ""
VAR nebelhornGeschenkt = false
VAR bayouNebelGesehen = false
VAR pepeGetroffen = false
VAR hausbootFormularGesehen = false
VAR ausgangBayouHausboot = ""
VAR hausbootErledigt = false
VAR angesehenLuftboot = false
VAR hochwasserGesehen = false
VAR seite05Gefunden = false
VAR finchBauerCGefunden = false
VAR buchseiten = 0
VAR finchFiguren = 0
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false

=== theron ===
{not amplatz: -> theron_unterwegs}
{theronGetroffen: -> theron_alltag}
~ theronGetroffen = true
Am Bootssteg liegt ein flaches Luftboot mit einem riesigen Propeller. Ein Mann mit einer Fliegerbrille auf der Stirn winkt. #sprecher:erzaehler
Theron. Ich fahre Leute durch den Bayou. #sprecher:theron #stimmung:laechelt
Morgens, wenn der Nebel liegt, spielen wir Nebelschach. #sprecher:theron #stimmung:laechelt
-> theron_regel ->
{not abschiedGesehen:
    Wie im Leben: Man sieht nie das ganze Brett. Aber man zieht trotzdem. #sprecher:ambrose #stimmung:friedlich
    Merk dir, wo seine Figuren zuletzt standen. Im Nebel spielt das Gedächtnis mit. #sprecher:ambrose #stimmung:nachdenklich
}
-> theron_angebot

// Die Regel allein (als Tunnel), auch zum Nachfragen.
=== theron_regel ===
{not varianteNebelschachGelernt:
    ~ lehreNebelschachOffen = true
}
~ varianteNebelschachGelernt = true
Du siehst nur die Felder, die deine Figuren erreichen. Den Rest verschluckt der Nebel. #sprecher:theron #stimmung:neutral
Schach gibt es nicht, weil du den Angreifer oft gar nicht siehst. Wer den König schlägt, gewinnt. #sprecher:theron #stimmung:laechelt
->->

=== theron_angebot ===
{tageszeit == "morgen":Der Nebel liegt noch. Eine Partie, bevor er sich hebt?|Der Nebel ist weg. Macht nichts: Ich sag dir nur, was deine Figuren sehen. Eine Partie?} #sprecher:theron #stimmung:laechelt
+ [„Spielen wir im Nebel.“]
    {lehreNebelschachOffen: -> lehre_theron}
    ~ beginnePartie("bayou.nebelschach")
    -> END
+ [„Erklär es mir noch einmal.“]
    -> theron_regel ->
    -> theron_angebot
+ [„Nicht jetzt.“]
    Der Nebel kommt jeden Morgen wieder. Ich auch. #sprecher:theron #stimmung:laechelt
    -> END

=== theron_alltag ===
{~Im Nebel siehst du nur, wohin deine Figuren ziehen können. Der Rest ist Geduld.|Der Alligator dort heißt Bernard. Er spielt nicht mit.|Wer im Nebel hetzt, fährt auf eine Sandbank.} #sprecher:theron #stimmung:laechelt
-> theron_angebot

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== nebel_danach ===
{lehrpartieGespielt: -> lehre_theron_danach}
{ausgangBayouNebelschach:
- "sieg":
    Der Nebel hebt sich, und dein Zug steht da, wo ich ihn nicht gesehen habe. Gut gespielt. #sprecher:theron #stimmung:froh
    -> nebelhorn
- "remis":
    Remis. Im Nebel ist das fast ein Sieg für beide. #sprecher:theron #stimmung:laechelt
    -> nebelhorn
- else:
    Mein König stand die ganze Zeit hinter dem Schilf. Du hast ihn nie gesehen. #sprecher:theron #stimmung:lacht
    -> nochmal
}

= nebelhorn
{nebelhornGeschenkt: -> nochmal}
~ nebelhornGeschenkt = true
// Plausibilität (11.12.2026): Theron hat ein neues Horn; das alte gibt er nach der Nebelpartie her.
Er reicht dir ein verbeultes Horn vom Luftboot. #sprecher:erzaehler
Das alte. Am Boot hängt seit dem Sommer ein neues, das hier klingt schief. Wer im Nebel so spielt wie du, soll eins haben. #sprecher:theron #stimmung:laechelt
Im Nebel ruft man, statt zu sehen. Dann antworten die anderen, und du weißt, wo sie sind. #sprecher:theron #stimmung:laechelt
~ gibFund("nebelhorn")
-> nochmal

= nochmal
Noch eine Partie? {tageszeit == "morgen":Der Nebel bleibt noch eine Weile.|Den Nebel denken wir uns wieder dazu.} #sprecher:theron #stimmung:laechelt
+ [„Noch einmal.“]
    ~ beginnePartie("bayou.nebelschach")
    -> END
+ [„Nicht jetzt.“]
    -> END

=== nebel ===
{bayouNebelGesehen:
    Der Nebel hat sich gehoben. Zwischen den Zypressen glitzert das Wasser. #sprecher:erzaehler
    -> END
}
~ bayouNebelGesehen = true
{tageszeit == "morgen":Über dem Wasser liegt dichter Nebel. Irgendwo platscht etwas, irgendwo ruft ein Vogel.|Zwischen den Zypressen hängen noch Fetzen vom Morgennebel. Irgendwo platscht etwas, irgendwo ruft ein Vogel.} #sprecher:erzaehler
{tageszeit == "morgen":Du kannst kaum drei Bootslängen weit sehen. So ungefähr fühlt sich Nebelschach an.|Morgens, sagt man hier, sieht man kaum drei Bootslängen weit. So ungefähr fühlt sich Nebelschach an.} #sprecher:erzaehler
-> END

=== zurueck_delacroix ===
Das Luftboot bringt dich zurück zum Kai von Port Delacroix. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Die Kiste im Hausboot (Runde 6)
// Dokument 15, 2.6. Pépé Thibodeaux will alte Partieformulare aus dem Café des Exilés verbrennen.
// Auf einem steht Ambroses Handschrift; {held} spielt die Stellung nach dem 20. Zug weiter, mit
// Ambroses Seite (Begegnung bayou.hausboot).

=== pepe ===
{not amplatz: -> pepe_unterwegs}
{
- hausbootErledigt: -> pepe_danach
- ausgangBayouHausboot != "" and ausgangBayouHausboot != "abgebrochen": -> pepe_nach_partie
- hausbootFormularGesehen: -> pepe_angebot
- not pepeGetroffen: -> pepe_erstes
- else: -> pepe_kiste
}

=== pepe_erstes ===
~ pepeGetroffen = true
Am Hausboot steht ein alter Mann neben einer verbeulten Blechkiste. Er hält ein Streichholz in der Hand. #sprecher:erzaehler
Thibodeaux. Pépé sagen alle. #sprecher:pepe #stimmung:bitter
Die Kiste kommt ins Feuer, heute Abend. Keiner liest das mehr. #sprecher:pepe #stimmung:bitter
-> pepe_kiste

=== pepe_kiste ===
Partieformulare aus dem Café des Exilés, 1852. Mein Urgroßvater hat da Kaffee ausgeschenkt. Schau ruhig rein, bevor sie brennen. #sprecher:pepe #stimmung:laechelt
+ [In den Formularen blättern]
    -> pepe_formular
+ [„Bitte nicht verbrennen.“]
    Dann sag mir, wofür sie gut sind. Blätter erst mal. #sprecher:pepe #stimmung:neutral
    -> END

=== pepe_formular ===
~ hausbootFormularGesehen = true
Vergilbte Blätter, sauber in Spalten geschrieben. Auf einem bleibt dein Blick hängen: dieselbe schräge Schrift wie in den Notizen im Brett. #sprecher:erzaehler
{abschiedGesehen:
    Es ist Ambroses Schrift. Eine Partie gegen einen Hafenarbeiter. #sprecher:erzaehler
    Von ihr hat er nie erzählt. #sprecher:erzaehler
- else:
    Warte. Zeig mir das Blatt. #sprecher:ambrose #stimmung:fern
    Das ist meine Schrift. Ich habe gegen einen Hafenarbeiter verloren, damals. #sprecher:ambrose #stimmung:fern
    Ich habe es niemandem erzählt. #sprecher:ambrose #stimmung:fern
}
Nach dem 20. Zug hört das Formular auf. Den Rest hat keiner aufgeschrieben, Weiß ist am Zug. #sprecher:erzaehler
-> pepe_angebot

=== pepe_angebot ===
+ [Die Stellung mit Ambroses Seite weiterspielen]
    Na los. Ich will sehen, ob der alte Kram noch was taugt. #sprecher:pepe #stimmung:laechelt
    ~ beginnePartie("bayou.hausboot")
    -> END
+ [„Nicht jetzt.“]
    Die Kiste wartet. Das Streichholz auch. #sprecher:pepe #stimmung:laechelt
    -> END

=== pepe_nach_partie ===
~ hausbootErledigt = true
// Nach dem Abschied (abschiedGesehen) spricht Ambrose nicht mehr; dann erzählt die Szene.
{
- abschiedGesehen and ausgangBayouHausboot == "sieg": Weiß gewinnt. Du hättest es ihm gern gezeigt. #sprecher:erzaehler
- abschiedGesehen and ausgangBayouHausboot == "remis": Remis. Das hätte er damals wohl unterschrieben. #sprecher:erzaehler
- abschiedGesehen: Verloren. Schön war es trotzdem, seine Partie zu Ende zu spielen. #sprecher:erzaehler
- ausgangBayouHausboot == "sieg": Diesmal nicht. Diesmal nicht! #sprecher:ambrose #stimmung:froh
- ausgangBayouHausboot == "remis": Remis. Das hätte ich damals unterschrieben. #sprecher:ambrose #stimmung:laechelt
- else: Wieder verloren. Und weißt du was? #sprecher:ambrose #stimmung:laechelt
Es ist trotzdem schön, sie noch einmal gespielt zu haben. #sprecher:ambrose #stimmung:laechelt
}
Pépé steckt das Streichholz zurück in die Schachtel. #sprecher:erzaehler
Gut. Dann brennt heute nichts. #sprecher:pepe #stimmung:laechelt
Die Blätter bringe ich ins Musikhaus, da gehören sie hin. Das eine behältst du. #sprecher:pepe #stimmung:laechelt
~ gibFund("formularCafeDesExiles")
-> END

=== pepe_danach ===
{~Die Blätter sind jetzt im Musikhaus, im Trockenen. Henri liest jeden Abend eins.|Mein Urgroßvater hätte dir einen Kaffee ausgegeben. Ich hab nur Wasser, aber viel davon.|Hörst du die Frösche? Die spielen auch, nur ohne Brett.} #sprecher:pepe #stimmung:laechelt
-> END

=== ereignis_hausboot ===
{hausbootErledigt:
    Das Hausboot schaukelt leise. Die Blechkiste ist leer. #sprecher:erzaehler
    -> END
}
Am Ende des Stegs liegt ein Hausboot. Eine Laterne brennt{tageszeit == "morgen" or tageszeit == "tag":, obwohl es Tag ist}. #sprecher:erzaehler
-> pepe

// ---------------------------------------------------------------- Ansehen und Sperre S8

=== luftboot ===
{angesehenLuftboot:
    Therons Luftboot schaukelt am Steg. Der Propeller steht still. #sprecher:erzaehler
    -> END
}
~ angesehenLuftboot = true
Ein flaches Boot mit einem Propeller so groß wie ein Scheunentor. Auf der Bank liegt ein Schachbrett mit einem Stein darauf, gegen den Wind. #sprecher:erzaehler
-> END

=== sperre_hochwasser ===
// Nur beim ersten Mal ein Satz; danach geht der Held ohne Unterbrechung durch.
{hochwasserGesehen: -> END}
~ hochwasserGesehen = true
// Lektorat 1.12.2026: Den Bayou erreicht man im Sommer auch ohne Gummistiefel.
Das Wasser steht knöcheltief über den Planken. {hatGummistiefel:Mit Gummistiefeln geht es, langsam.|Es ist warm. Du ziehst die Schuhe aus und gehst barfuß, langsam.} #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Sammelstränge (Dokument 15, Abschnitt 1)

=== seite05 ===
{seite05Gefunden:
    Am Ufer liegt nur noch Moos. #sprecher:erzaehler
    -> END
}
Am Ufer klebt ein Blatt an einer Wurzel. Eine lose Seite mit einem einzigen Schachdiagramm. #sprecher:erzaehler
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Mit Bleistift darunter: „Zwei Bauern hintereinander auf der c-Linie?“ #sprecher:erzaehler #brett:fund.seite05
~ seite05Gefunden = true
~ buchseiten = buchseiten + 1
~ gibFund("seite05")
-> END

=== finch_bauer_c ===
{finchBauerCGefunden:
    Die Reuse ist leer bis auf Schlamm. #sprecher:erzaehler
    -> END
}
An der Reuse am Steg hängt ein kleiner Fink aus Blech. Zwischen den Maschen steckt ein weißer Bauer aus Buchsbaum. #sprecher:erzaehler
~ finchBauerCGefunden = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchBauerC")
{abschiedGesehen:
    Unter dem Bauern ist ein Feld eingebrannt. #sprecher:erzaehler
- else:
    Unter dem Bauern ist ein Feld eingebrannt. Wer versteckt Schachfiguren in Fischreusen? #sprecher:ambrose #stimmung:ueberrascht
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== theron_unterwegs ===
{
- tageszeit == "tag":
    {theronGetroffen:Theron|Ein Mann mit einer Fliegerbrille auf der Stirn} steht in der Krebshütte am Tisch und schält Flusskrebse. #sprecher:erzaehler
    Mittag. Krebse schälen ist wie Nebelschach: Man fühlt mehr, als man sieht. #sprecher:theron #stimmung:laechelt
- else:
    {theronGetroffen:Theron|Ein Mann mit einer Fliegerbrille auf der Stirn} steht am anderen Ende des Stegs und sieht dem Abendnebel zu. #sprecher:erzaehler
    Der Propeller schläft. Morgen früh im Nebel wieder. #sprecher:theron #stimmung:laechelt
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== pepe_unterwegs ===
{
- tageszeit == "morgen":
    {pepeGetroffen:Pépé|Ein alter Mann} steht beim Ruderboot und kippt Regenwasser aus einer Dose. #sprecher:erzaehler
    Das Boot leckt seit vierzig Jahren. Ich auch. Nachher am Hausboot. #sprecher:pepe #stimmung:bitter
- else:
    {pepeGetroffen:Pépé|Ein alter Mann} steht in der Krebshütte und isst Maisbrot aus der Hand. #sprecher:erzaehler
    Mittag. Danach wieder am Hausboot. #sprecher:pepe #stimmung:bitter
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_theron ===
Die erste Partie ist eine Probefahrt. Ich steuere mit halbem Auge, und sie zählt nicht. #sprecher:theron #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreNebelschachOffen = false
    ~ beginneLehrpartie("bayou.nebelschach")
    -> END
+ [„Gleich richtig.“]
    ~ lehreNebelschachOffen = false
    ~ beginnePartie("bayou.nebelschach")
    -> END

=== lehre_theron_danach ===
{lehrpartieAusgang:
- "sieg": Gut durchgekommen. Jetzt weißt du, wie es sich im Nebel fährt. #sprecher:theron #stimmung:froh
- "remis": Remis. Keiner ist auf Grund gelaufen. #sprecher:theron #stimmung:laechelt
- "abgebrochen":
    ~ lehreNebelschachOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:theron #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Umgekehrt? Kein Problem. Der Bayou läuft nicht weg.|Da war doch einer im Schilf. Schau, von wo dein König zu treffen ist.} #sprecher:theron #stimmung:nachdenklich
}
Und jetzt eine richtige? #sprecher:theron #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("bayou.nebelschach")
    -> END
+ [„Nicht jetzt.“]
    -> END
