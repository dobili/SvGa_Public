// Weg 7 von Desert Springs nach Summit City: Karten „Diner“ und „Bergstraße“ (Akt 4, Szene 81 der
// Story-Bibel, Abschnitt 29; Landschaft L8 Wüstenstraße, Weltbeschreibung 5.9).
//
// Stationen (W4): Fernfahrer Earl Dubois am Diner mit der Variante Königsrennen (Buchbezug
// Kapitel 8, der König muss im Endspiel laufen), Rätseltafel (Runde wegDesertSummit.tafel, Quest
// wegDesertSummit.tafelDiner), Fund Neonbuchstabe „K“. Die Hochebene (L9) erreicht man
// seit dem 15.11.2026 vom Westrand von Summit City aus (Weltpuzzle, Ring im Süden).
// Einstiege wie in orte.json: earl, zurueck_desert, tafel, fund_neon. Die
// Ankunft in Summit City erzählt summit-city-aussen.ankunft_zu_fuss.
//
// Varianten: Königsrennen ist spielbar (Begegnung wegDesertSummit.koenigsrennen, seit 26.11.2026);
// Earl erklärt die Regel und bietet ein Rennen an.
// Variablen: wegDesertSummitTafelBestanden setzt die Hülle (R42); die übrigen setzt diese Datei.
// Der Fund „neonK“ kommt über gibFund; Ink merkt ihn sich selbst (neonGefunden), weil die Hülle
// beim Dialogende alle Ink-Variablen zurückschreibt. Bringt {held} das K zu Earl zurück, setzt
// earl_k neonRepariert: orte.json lädt dann die Fassung der Karte mit leuchtendem K
// (weg-desert-summit-diner-neon.json, zustand_der_karte, Runde 6).

// Runde 11 (13.11.2026): Kapitel 47 nach dem Roman (roman/akt4_teil1.md): Sommer, der Held ist
// fünfzehn, Mama fährt; Ambrose ist leichter und findet Gefallen an hässlichen Zügen. Earls Regel
// mit dem Kaffee, Ambrose: „Merk dir, wie der König läuft.“

EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreFunkschachOffen = false
VAR lehreKoenigsrennenOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR held = "Du"
VAR wegDesertSummitTafelBestanden = false
VAR earlGetroffen = false
VAR varianteKoenigsrennenGelernt = false
VAR dotKoenigsrennenErzaehlt = false
VAR dinerRechnungGegeben = false
VAR ausgangWegDesertSummitKoenigsrennen = ""
VAR endeWegDesertSummitKoenigsrennen = ""
VAR neonGefunden = false
VAR neonRepariert = false
// Zähl-Merker der Sammelstücke (Chaos-Prüfung, 14.11.2026): gesetzt erst zusammen mit dem
// Zähler und dem Fund, damit Abbrechen oder Neuladen kein Stück verliert.
VAR kreide3Gezaehlt = false
VAR finchSpringerBGezaehlt = false
VAR seite08Gezaehlt = false
VAR spurPM4Gezaehlt = false

// ---------------------------------------------------------------- Earl und das Königsrennen

=== earl ===
{not amplatz: -> earl_unterwegs}
{earlGetroffen: -> earl_alltag}
-> diner_ankunft

// Gutachten M2.4: Auftakt von Kapitel 47 auf jedem Weg; hängt auch am Übergang weiterBergstrasse.
=== diner_ankunft ===
{earlGetroffen: -> END}
~ earlGetroffen = true
Aus dem Diner hört man Könige über Bretter rutschen. Draußen an der Wand lehnt ein Mann mit Kappe und Kaffeebecher und dreht sich nach dir um. #sprecher:erzaehler
{neonGefunden or funkschachBegonnen:Wir kennen uns ja schon, nur meinen Namen hab ich nie gesagt. Earl. Ich fahr seit dreißig Jahren diese Straße.|Na, auch auf dem Weg nach oben? Ich bin Earl, ich fahr seit dreißig Jahren diese Straße.} #sprecher:earl #stimmung:froh
-> earl_regel_erstmals

// Die Regel allein (als Tunnel): Beim Nachfragen kommt nur sie, ohne Ambrose und Vorführung
// (Lesefassung 18.11.2026: Sonst lief bei jeder Nachfrage der ganze Auftakt noch einmal).
=== earl_regel ===
{not varianteKoenigsrennenGelernt:
    ~ lehreKoenigsrennenOffen = true
}
~ varianteKoenigsrennenGelernt = true
Das hier ist Königsrennen. Beide Könige laufen bis zur letzten Reihe, und Schach geben ist verboten. #sprecher:earl #stimmung:laechelt
Wer zuerst ankommt, zahlt nicht. Und wer unterwegs nur schlagen will, zahlt meistens. #sprecher:earl #stimmung:laechelt
->->

// Frühe Varianten (12.12.2026): Wer Königsrennen schon bei Dot gelernt hat, hört die Regel nicht noch einmal.
=== earl_regel_erstmals ===
{varianteKoenigsrennenGelernt: -> earl_kennt}
-> earl_regel ->
{not abschiedGesehen:
    Ein Rennen ohne Angriff. Wie seltsam, und doch. #sprecher:ambrose #stimmung:nachdenklich
    Auch hier gewinnt, wer den Weg kennt. Merk dir, wie der König läuft. #sprecher:ambrose #stimmung:nachdenklich
    Ich habe das Gefühl, du wirst es brauchen. #sprecher:ambrose #stimmung:nachdenklich
}
-> earl_angebot

=== earl_kennt ===
{dotKoenigsrennenErzaehlt:Königsrennen kennst du schon? Dann warst du bei Dot in Desert Springs. Die hält hier bei jeder Fahrt und gewinnt meinen Kaffee.|Königsrennen kennst du schon? Das haben meine Kollegen bis nach Maple Falls getragen.} #sprecher:earl #stimmung:lacht
-> earl_angebot

=== earl_angebot ===
// Königsrennen wirklich spielen (Auftrag des Hauptchats, 26.11.2026; vorher nur eine Vertröstung).
Drinnen rennen zwei Fahrer los. Der eine schiebt seinen König stur nach vorn, der andere schlägt unterwegs einen Läufer und zahlt den Kaffee. #sprecher:erzaehler
Siehst du? Laufen, nicht schlagen. Der Fensterplatz ist gerade frei. Rennen wir? #sprecher:earl #stimmung:laechelt
+ [„Rennen wir.“]
    {lehreKoenigsrennenOffen: -> lehre_earl}
    ~ beginnePartie("wegDesertSummit.koenigsrennen")
    -> END
+ [„Ein andermal.“]
    Ich trink noch einen Kaffee. Der Platz bleibt frei. #sprecher:earl #stimmung:laechelt
    -> END

=== earl_koenigsrennen_danach ===
{lehrpartieGespielt: -> lehre_earl_danach}
{ausgangWegDesertSummitKoenigsrennen:
- "sieg":
    Erster an der Ziellinie. Dann zahl ich wohl. #sprecher:earl #stimmung:lacht
    {not dinerRechnungGegeben:
        ~ dinerRechnungGegeben = true
        Er schreibt quer über seine Rechnung „Der Sieger zahlt nicht“ und schiebt sie dir hin. #sprecher:erzaehler
        ~ gibFund("dinerRechnung")
    }
    -> earl_nochmal
- "remis":
    {endeWegDesertSummitKoenigsrennen == "varianteRemis":Beide Könige gleichzeitig oben.|Unentschieden, keiner kam durch.} Dann zahlt jeder seinen Kaffee selbst. #sprecher:earl #stimmung:laechelt
    -> earl_nochmal
- else:
    {endeWegDesertSummitKoenigsrennen != "aufgabe":Mein König war schneller. Du hast unterwegs zu viel geschlagen.|Rechts rangefahren? Auf der Strecke gibt man nicht auf.} #sprecher:earl #stimmung:lacht
    -> earl_nochmal
}
-> END

=== earl_nochmal ===
Noch ein Rennen? #sprecher:earl #stimmung:laechelt
+ [„Noch eins.“]
    ~ beginnePartie("wegDesertSummit.koenigsrennen")
    -> END
+ [„Später.“]
    Die Straße läuft nicht weg. Ich auch nicht. #sprecher:earl #stimmung:laechelt
    -> END

=== earl_alltag ===
{~Der Kaffee hier ist schwarz wie ein Läufer auf c8.|Ich hab mal ein Rennen in elf Zügen gewonnen. Seitdem zahl ich nie.|Bis Summit City geht's nur noch bergauf. Für Lastwagen und für Schachspieler.} #sprecher:earl #stimmung:laechelt
+ {neonGefunden and not neonRepariert} [„Ich hab dein K gefunden.“]
    -> earl_k
+ [„Ein Königsrennen?“]
    {lehreKoenigsrennenOffen: -> lehre_earl}
    ~ beginnePartie("wegDesertSummit.koenigsrennen")
    -> END
+ [„Erklär mir das Königsrennen noch einmal.“]
    -> earl_regel ->
    -> END
+ [„Bis bald, Earl.“]
    Gute Fahrt. Und lass den König nicht im Schach stehen. #sprecher:earl #stimmung:laechelt
    -> END

=== earl_k ===
~ neonRepariert = true
Earl dreht das gebogene Glasrohr in der Hand. Dann holt er eine Leiter aus dem Lastwagen. #sprecher:erzaehler
Ich hab gesagt, nimm's mit. Und du bringst es mir zurück. #sprecher:earl #stimmung:froh
Ein Klicken, ein Summen. Über der Tür leuchtet es wieder ganz: „KING'S DINER“, rosa und blau. #sprecher:erzaehler
{not abschiedGesehen:
    Seit neunundachtzig. Und niemand hat es vermisst. #sprecher:ambrose #stimmung:nachdenklich
    Ich kenne das Gefühl. #sprecher:ambrose #stimmung:nachdenklich
}
Der Fensterplatz gehört ab heute dir. #sprecher:earl #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Rätseltafel

=== tafel ===
{wegDesertSummitTafelBestanden:
    Auf der Tafel neben dem Diner steht mit Kreide: „Gelöst. Kaffee geht aufs Haus.“ #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegDesertSummitTafelVersucht: Auf der Tafel stehen noch deine Striche vom letzten Versuch. Ganz gelöst ist sie nicht. #sprecher:erzaehler}
Neben dem Diner steht eine Tafel: „Drei Endspiele. Wer alle löst, kriegt den Kaffee umsonst.“ #sprecher:erzaehler
{not abschiedGesehen:
    Nur Könige und Bauern. So wenig Holz, und kein Zug ist leicht. #sprecher:ambrose #stimmung:nachdenklich
}
+ [Die Aufgaben lösen]
    ~ beginneAufgaben("wegDesertSummit.tafel")
    -> END
+ [Weitergehen]
    -> END

// ---------------------------------------------------------------- Fund

=== fund_neon ===
{neonGefunden:
    Hinter dem Diner liegt nur noch roter Staub. #sprecher:erzaehler
    -> END
}
~ neonGefunden = true
Hinter dem Diner, im roten Staub, liegt ein gebogenes Glasrohr in Form eines „K“. #sprecher:erzaehler
// Earl lehnt vorn an der Wand des Diners (Szene); er kommt um die Ecke nach hinten (Sichtprüfung
// 28.11.2026: Vorher sah er „aus der Hintertür“, stand aber 21 Felder weit auf dem Fernfahrerplatz).
{earlGetroffen:Earl|Ein Mann mit Kappe} kommt mit seinem Kaffeebecher um die Ecke des Diners. #sprecher:erzaehler #gehe:earl>held
Das K von King's Diner. Ist seit neunundachtzig kaputt. #sprecher:earl #stimmung:laechelt
Nimm's mit, wir haben uns dran gewöhnt. #sprecher:earl #stimmung:laechelt
~ gibFund("neonK")
-> END

// ---------------------------------------------------------------- Wege

=== zurueck_desert ===
Die Straße führt zurück nach Desert Springs, durch flimmernde Hitze. #sprecher:erzaehler
-> END

// >>> Runde 6 (mittel-4)
VAR spurenPM = 0
VAR kreideTreffpunkte = 0
VAR finchFiguren = 0
VAR buchseiten = 0
EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
VAR ambroseSprichtWieder = false
VAR funkschachBegonnen = false
VAR funkschachFertig = false
VAR stunde = 12
VAR ausgangWegDesertSummitFunkschach = ""
VAR gefundenKreide3 = false
VAR hinterzimmerOffen = false
VAR gefundenFinchSpringerB = false
VAR gefundenSeite08 = false
VAR gefundenSpurPM4 = false
VAR magsGetroffen = false
VAR ausgangWegDesertSummitKreideblitz = ""
VAR ruthGetroffen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Wegsperre S17 (32_Wegsperren.md): endeAkt3Gesehen setzt desert-springs-aussen.ink,
// ankunftSummitGesehen summit-city-aussen.ink, den Ausgang die Hülle (R42), testteamStand auch die
// Wege 2 und 5; die übrigen setzt diese Datei.
VAR endeAkt3Gesehen = false
VAR ankunftSummitGesehen = false
VAR ausgangWegDesertSummitTestteam = ""
VAR testteamStand = 0
VAR testteamGitterGesehen = false
VAR testteamGitterDurch = false
VAR testteamGitterSpielt = false
VAR testteamGitterNiederlagen = 0
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegDesertSummitTafelVersucht = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"

// ---------------------------------------------------------------- Ereignis: Schach über Funk (Dokument 15, 2.8)
// Akt 4. Das CB-Funkgerät im Fenster des Diners. Partie nach Gehör gegen Mama Bear (Begegnung
// wegDesertSummit.funkschach, variante „gehoer“): Ihr Zug kommt erst als Ansage über Funk, dann auf das
// Brett. Danach erzählt sie von ihrer summenden Fracht (Spur P4 am Sattelzug auf der Bergstraße).

=== ereignis_funkschach ===
// Mama Bear ist erst nach der ersten Funkpartie im Diner (orte.json, funkschachFertig, 28.12.2026), vorher
// sprach sie aus der Haltebucht und stand zugleich im Hinterzimmer.
// Wiederholbar (Wunsch des Autors, 27.12.2026): Tagsüber funkt Mama Bear, ab 18
// Uhr selbst im Diner (tagesablaeufe.json); dann vertröstet sie auf morgen.
{funkschachFertig and stunde >= 8 and stunde < 18:
    Aus dem Funkgerät rauscht es. #sprecher:erzaehler
    {held} Junior, bist du da? Ich hab Pause und das Brett auf dem Schoß. #sprecher:mamaBear #stimmung:laechelt
    -> funkschach_nochmal
}
{funkschachFertig:
    Aus dem Funkgerät rauscht es. #sprecher:erzaehler
    {held} Junior, bist du da? Wir spielen morgen wieder. #sprecher:mamaBear #stimmung:laechelt
    -> END
}
{ausgangWegDesertSummitFunkschach != "" and ausgangWegDesertSummitFunkschach != "abgebrochen": -> funkschach_ende}
{funkschachBegonnen: -> funkschach_partie}
-> funkschach_start

=== funkschach_start ===
~ funkschachBegonnen = true
~ lehreFunkschachOffen = true
Im Fenster des Diners steht ein altes CB-Funkgerät. Aus dem Lautsprecher kommen Buchstaben und Zahlen: „Echo vier, Echo zwei.“ #sprecher:erzaehler
{not earlGetroffen:Ein Mann mit Kappe|Earl} kommt von der Ecke des Diners herüber und stellt seinen Kaffeebecher ab. #sprecher:erzaehler #gehe:earl>held
// Plausibilität Nebenquests (11.12.2026): Kein Wochentag im Spiel; das Turnier läuft zur Kaffeepause.
Das ist das Funkturnier der Fernfahrer, jeden Tag zur Kaffeepause, zwischen der Wüste und den Bergen. Heute fehlt einer – willst du einspringen? #sprecher:earl #stimmung:laechelt
-> funkschach_partie

=== funkschach_partie ===
Hier Mama Bear, {funkschachFertig:heute aus dem Hinterzimmer|Pause oben in der Haltebucht}. Ich sag dir meine Züge an, du hörst gut hin. #sprecher:mamaBear #stimmung:laechelt
{earlGetroffen:Earl|Der Mann mit der Kappe} hält ein Brett neben das Funkgerät. Was aus dem Lautsprecher kommt, setzt er für Mama Bear aufs Brett. #sprecher:erzaehler
{lehreFunkschachOffen: -> lehre_funk}
~ beginnePartie("wegDesertSummit.funkschach")
-> END

=== funkschach_nochmal ===
+ [„Noch eine Partie über Funk.“]
    ~ beginnePartie("wegDesertSummit.funkschach")
    -> END
+ [„Ende.“]
    -> END

// Nach der Partie (begegnungen.json `danach`).
=== funkschach_danach ===
{lehrpartieGespielt: -> lehre_funk_danach}
{ausgangWegDesertSummitFunkschach == "" or ausgangWegDesertSummitFunkschach == "abgebrochen":
    Funkloch? Ich bleib auf dem Kanal. #sprecher:mamaBear #stimmung:laechelt
    -> END
}
{not funkschachFertig: -> funkschach_ende}
{ausgangWegDesertSummitFunkschach:
- "sieg": Du hörst besser als mein Funkgerät. Punkt für dich, Junior. #sprecher:mamaBear #stimmung:lacht
- "remis": Remis. Da oben hupt gerade einer für uns beide. #sprecher:mamaBear #stimmung:laechelt
- else: Der Punkt fährt mit mir den Berg hoch, Junior. #sprecher:mamaBear #stimmung:lacht
}
Noch eine? #sprecher:mamaBear #stimmung:laechelt
-> funkschach_nochmal

=== funkschach_ende ===
{funkschachFertig: -> END}
~ funkschachFertig = true
Gut gespielt, {held} Junior. Ab heute ist das dein Funkname. #sprecher:mamaBear #stimmung:laechelt
Sag mal, du kommst doch rum. Ich fahre seit drei Wochen versiegelte Kisten von Perfect Move in die Berge. #sprecher:mamaBear #stimmung:nachdenklich
Sie summen. Kisten summen nicht. #sprecher:mamaBear #stimmung:nachdenklich
Mein Laster steht oben in der Haltebucht an der Bergstraße. Schau ihn dir an, wenn du vorbeikommst. #sprecher:mamaBear #stimmung:nachdenklich
-> END

// ---------------------------------------------------------------- Funde am Diner

=== kreide3 ===
{kreide3Gezaehlt:
    Der Springer aus Kreide ist noch da, auf dem Gehweg neben dem Diner. #sprecher:erzaehler
    -> END
}
// Diner mit Gastraum (S1, 12.12.2026): Die schmale Tür zum Schachzimmer liegt jetzt drinnen in der Seitenwand des Gastraums.
Auf dem Gehweg neben dem Diner ist ein Springer aus Kreide gemalt. #sprecher:erzaehler
Darunter, ganz klein: „Drinnen, an der schmalen Tür: dreimal klopfen.“ #sprecher:erzaehler
Ganz unten ein kleiner Pfeil, daneben: „Holzfäller“. #sprecher:erzaehler
~ kreide3Gezaehlt = true
~ kreideTreffpunkte = kreideTreffpunkte + 1
~ gibFund("kreide3")
{ambroseSprichtWieder:
    {not abschiedGesehen:
        Ein Zeichen an der Wand, dreimal klopfen, und schon ist es ein Club. Das gefällt mir. #sprecher:ambrose #stimmung:laechelt
        Früher haben wir in Kaffeehäusern gespielt. #sprecher:ambrose #stimmung:laechelt
    }
}
-> END

=== finch_springer_b ===
{finchSpringerBGezaehlt:
    Im Blumenkasten wachsen nur noch Blumen. #sprecher:erzaehler
    -> END
}
Im Blumenkasten am Motel steckt ein kleiner Fink aus Blech. Zwischen den Blumen liegt ein weißer Springer aus Buchsbaum. #sprecher:erzaehler
~ finchSpringerBGezaehlt = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchSpringerB")
-> END

=== seite08 ===
{seite08Gezaehlt:
    Auf dem Parkplatz liegt nur noch Staub. #sprecher:erzaehler
    -> END
}
Zwischen alten Reifen am Straßenrand klemmt eine lose Seite mit einem einzigen Schachdiagramm. #sprecher:erzaehler
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Mit Bleistift darunter: „Erst der König, dann der Bauer.“ #sprecher:erzaehler #brett:fund.seite08
~ seite08Gezaehlt = true
~ buchseiten = buchseiten + 1
~ gibFund("seite08")
-> END

=== hinterzimmer_tuer ===
{
- gefundenKreide3:
    ~ hinterzimmerOffen = true
    Du klopfst dreimal. Von drinnen ruft jemand: „Rein mit dir, aber leise.“ #sprecher:erzaehler
- else:
    Eine schmale Tür in der Seitenwand des Gastraums. Sie ist zu. #sprecher:erzaehler
    Auf der Klinke liegt etwas Kreidestaub. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Hinterzimmer (Treffpunkt K3)

=== mags ===
{not amplatz: -> mags_unterwegs}
{
- ausgangWegDesertSummitKreideblitz == "sieg":
    Du hast mich geschlagen. Komm wieder, dann revanchiere ich mich. #sprecher:mags #stimmung:laechelt
    -> END
- ausgangWegDesertSummitKreideblitz != "" and ausgangWegDesertSummitKreideblitz != "abgebrochen":
    Mitgespielt ist mitgespielt. Bei den Kreidespringern zählt das. #sprecher:mags #stimmung:laechelt
    -> END
- magsGetroffen:
    -> mags_angebot
}
~ magsGetroffen = true
Kein Bildschirm, keine Uhr an der Wand. Nur Bretter, Kreide und Kaffee. #sprecher:erzaehler
Mags. Ich fahre Kühlwagen und spiele Blitz aus der Mitte heraus. #sprecher:mags #stimmung:laechelt
Drei Minuten, zwei Sekunden dazu. Mitspielen musst du. #sprecher:mags #stimmung:laechelt
-> mags_angebot

=== mags_angebot ===
+ [„Eine Stellung, drei plus zwei.“]
    ~ beginnePartie("wegDesertSummit.kreideblitz")
    -> END
+ [Erst mal zuschauen.]
    Zuschauen ist erlaubt. Reden nicht. #sprecher:mags #stimmung:nachdenklich
    -> END

=== ruth_keene ===
{not amplatz: -> ruth_keene_unterwegs}
{ruthGetroffen:
    Mama Bear, Ende. Das sage ich auch hier drin. #sprecher:ruthKeene #stimmung:lacht
    -> END
}
~ ruthGetroffen = true
{funkschachFertig:Mama Bear, wir kennen uns vom Funk. Den Laster lass ich oben stehen, für Earls Kaffee lauf ich runter.|Mama Bear. So heiße ich am Funk, und so heiße ich hier.} #sprecher:ruthKeene #stimmung:laechelt
Meinen richtigen Namen kennt hier hinten keiner. Den brauche ich auch nicht. #sprecher:ruthKeene #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Ansehen

=== reklame ===
Eine große Reklametafel: „Are you … hungry?“, daneben ein riesiger Burger. Bis zum Diner sind es kaum zweihundert Schritte. #sprecher:erzaehler
-> END

=== motelschild ===
Das Neonschild des Starlight Motels summt. „VACANCY“, und das V flackert. #sprecher:erzaehler
-> END

=== aussicht ===
Von der Rastbank sieht man nach Norden die ersten Berge, blau im Dunst. Dort oben liegt Summit City. #sprecher:erzaehler
-> END

=== aussicht_berg ===
Hinter der Straße fällt der Hang steil ab. Weit unten liegt die Wüste, flach wie ein leeres Brett. #sprecher:erzaehler
-> END

=== wegweiser_hochebene ===
Ein Wegweiser: „Summit City ↑ 2 Meilen. Hochebene: in Summit City links.“ #sprecher:erzaehler
-> END

=== quelle ===
Aus dem Fels rinnt kaltes Wasser in einen Steintrog. Du trinkst ein paar Schlucke. #sprecher:erzaehler
-> END

=== spur_pm4 ===
{spurPM4Gezaehlt:
    Der Lastwagen steht noch in der Haltebucht. Die Kisten summen. #sprecher:erzaehler
    -> END
}
In der Haltebucht steht ein Lastwagen. Daneben stehen Kisten von Perfect Move, Ziel „Gebirge“. #sprecher:erzaehler
Wenn man das Ohr an eine Kiste hält, summt sie. Unter dem Scheibenwischer steckt ein Frachtbrief. #sprecher:erzaehler
~ spurPM4Gezaehlt = true
~ spurenPM = spurenPM + 1
~ gibFund("spurPM4")
-> END
// <<< Runde 6 (mittel-4)

// ---------------------------------------------------------------- Wegsperre S17: das Testteam

// 32_Wegsperren.md: Die drei haben die Seite gewechselt, ohne Westen, die Tablets liegen auf dem Tisch. An der Straße
// hinter der Tankstelle spielt Zoe ein Endspiel mit {held}. Anders als bei S15 und S16 öffnet nur
// der Sieg (18.11.2026): Ein Remis ist ein Fehlversuch wie die Niederlage, je Ausgang mit eigenem
// Satz. Der dritte Fehlversuch öffnet auch; testteamGitterNiederlagen zählt beide. Einstiege:
// testteam_gitter (drei Figuren), testteam_gitter_tor (Übergang weiterBergstrasse).
// Regel: Kapitel 8, Mehrbauer verwerten (Abb. 8.2: die Startstellung).
=== testteam_gitter_tor ===
{testteamGitterDurch or ankunftSummitGesehen or not endeAkt3Gesehen: -> END}
-> testteam_gitter

=== testteam_gitter ===
{testteamGitterDurch: -> testteam_gitter_danach}
{testteamGitterSpielt:
    ~ testteamGitterSpielt = false
    {ausgangWegDesertSummitTestteam == "niederlage" or ausgangWegDesertSummitTestteam == "remis":
        ~ testteamGitterNiederlagen = testteamGitterNiederlagen + 1
    }
}
{
- ausgangWegDesertSummitTestteam == "sieg": -> testteam_gitter_durch
- ausgangWegDesertSummitTestteam == "niederlage" or ausgangWegDesertSummitTestteam == "remis": -> testteam_gitter_fehlversuch
}
{not testteamGitterGesehen:
    ~ testteamGitterGesehen = true
    Hinter der Tankstelle stehen drei an der Straße und halten jeden an, der hinauf zur Meisterschaft will. {testteamStand >= 1:Du kennst sie.|Sie winken dich heran.} Die Tablets liegen auf einem Klapptisch, und keiner sieht hin. #sprecher:erzaehler
    Kein Testteam mehr. Wir prüfen jetzt selber: Wer rauf zur Meisterschaft will, spielt eine Stellung ohne Stöpsel. #sprecher:zoe #stimmung:laechelt
}
Ein Endspiel, fünfzehn Züge. Du hast einen Bauern mehr. #sprecher:zoe #stimmung:laechelt
Zeig, dass er reicht. #sprecher:zoe #stimmung:laechelt
+ [„Eine Stellung.“]
    -> testteam_gitter_partie
+ [„Später.“]
    Wir stehen morgen auch noch hier. #sprecher:zoe #stimmung:laechelt
    -> END

=== testteam_gitter_partie ===
~ testteamGitterSpielt = true
~ beginnePartie("wegDesertSummit.testteam")
-> END

=== testteam_gitter_fehlversuch ===
{ausgangWegDesertSummitTestteam == "remis":Gehalten ist nicht gewonnen. Mit einem Bauern mehr reicht mir das nicht.|Das zähle ich nicht mehr. Ich merke es mir nur.} #sprecher:zoe #stimmung:laechelt
{testteamGitterNiederlagen >= 3: -> testteam_gitter_genug}
{not abschiedGesehen:
    {ausgangWegDesertSummitTestteam == "remis":Ein Bauer mehr gewinnt nicht von allein. Du musst ihn führen.|Tausche, was dir schadet, und behalte, was dir nützt.} #sprecher:ambrose #stimmung:nachdenklich
- else:
    {ausgangWegDesertSummitTestteam == "remis":Der Bauer mehr hat nicht von allein gewonnen.|Du hast getauscht, was dir nützte, und behalten, was dir schadete.} #sprecher:erzaehler
}
{not wegDesertSummitTafelBestanden:
    Neben dem Diner steht eine Tafel mit drei Endspielen. Danach weißt du eher, was du tauschen darfst. #sprecher:erzaehler
}
+ [„Noch einmal.“]
    -> testteam_gitter_partie
+ [„Nicht jetzt.“]
    -> END

=== testteam_gitter_genug ===
Zoe stellt die Figuren zurück in die Schachtel. #sprecher:erzaehler #schwenk:testteamZoe
Dreimal ehrlich versucht. Das reicht uns. #sprecher:zoe #stimmung:laechelt
Geh weiter. #sprecher:zoe #stimmung:laechelt
-> testteam_gitter_offen

=== testteam_gitter_durch ===
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 39): Kein Brett, kein Tisch zwischen Zoe und dem Helden.
Zoe gibt dir die Hand. #sprecher:erzaehler #gehe:testteamZoe>held
Ehrlich gespielt. Das schreibe ich auf. #sprecher:zoe #stimmung:laechelt
Mit der Hand. #sprecher:zoe #stimmung:laechelt
-> testteam_gitter_offen

=== testteam_gitter_offen ===
~ testteamGitterDurch = true
~ testteamStand = 3
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 41): Der Auflieger oben ist grau-silbern.
Der Laster da oben. Da drin sind unsere Partien. #sprecher:benji #stimmung:nachdenklich
// Lesefassung 18.11.2026: Die Kündigung erfährt {held} erst von Nova an der Raststätte
// (crossroads-raststaette.ink); hier nur, wohin die Protokolle gehen.
In Silicon Bay gibt es eine, die zuhört. Dr. Lin. #sprecher:imani #stimmung:nachdenklich
Der bringen wir unsere Protokolle. #sprecher:imani #stimmung:nachdenklich
-> END

=== testteam_gitter_danach ===
{~Oben ist die Luft dünn. Zieh langsam.|Zwanzigtausend Partien. Jede davon haben wir selbst gespielt.} #sprecher:zoe #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt earl zu manchen Stunden
// woanders hin (Gartenbank vor dem Diner);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== earl_unterwegs ===
{
- tageszeit == "morgen":
    Earl steht im Gastraum an der Theke und setzt den ersten Kaffee auf. #sprecher:erzaehler
    Um acht geht die Tür auf. Vorher gehört der Kaffee mir. #sprecher:earl #stimmung:laechelt
- tageszeit == "tag":
    Earl steht im Gastraum bei den Hockern und isst im Stehen ein Sandwich. #sprecher:erzaehler
    Mittag. Die Könige können warten. #sprecher:earl #stimmung:laechelt
- else:
    Earl sitzt auf der Gartenbank an der Straße, die Kappe tief im Gesicht, den Kaffeebecher zwischen den Händen. #sprecher:erzaehler
    Pause. Die Könige da drinnen schieben sich auch ohne mich. #sprecher:earl #stimmung:laechelt
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== mags_unterwegs ===
{
- tageszeit == "morgen":
    {magsGetroffen:Mags|Eine Frau mit Kreide an den Fingern} steht an der Gartenbank an der Straße und dehnt die Finger. #sprecher:erzaehler
    Kreidespringer schlafen lang. Ab neun im Hinterzimmer. #sprecher:mags #stimmung:laechelt
- else:
    {magsGetroffen:Mags|Eine Frau mit Kreide an den Fingern} steht im Gastraum an der Theke und isst Pommes. #sprecher:erzaehler
    Mittag. Danach geht es hinten weiter. #sprecher:mags #stimmung:laechelt
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== ruth_keene_unterwegs ===
{
- tageszeit == "morgen" or tageszeit == "tag":
    {ruthGetroffen:Mama Bear|Eine Fernfahrerin mit Funkgerät am Gürtel} steht im Gastraum an der Theke und trinkt Earls Kaffee. #sprecher:erzaehler
    Mama Bear macht Pause. Danach wieder hinten am Brett. #sprecher:ruthKeene #stimmung:lacht
- else:
    {ruthGetroffen:Mama Bear|Eine Fernfahrerin mit Funkgerät am Gürtel} sitzt auf der Gartenbank an der Straße und hört dem Rauschen im Funkgerät zu. #sprecher:erzaehler
    Feierabend am Funk. Mama Bear, Ende. #sprecher:ruthKeene #stimmung:lacht
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_earl ===
Die erste Runde fahr ich im ersten Gang. Zählt nicht, kostet keinen Kaffee. #sprecher:earl #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreKoenigsrennenOffen = false
    ~ beginneLehrpartie("wegDesertSummit.koenigsrennen")
    -> END
+ [„Gleich richtig.“]
    ~ lehreKoenigsrennenOffen = false
    ~ beginnePartie("wegDesertSummit.koenigsrennen")
    -> END

=== lehre_earl_danach ===
{lehrpartieAusgang:
- "sieg": Angekommen. Jetzt kennst du die Strecke. #sprecher:earl #stimmung:froh
- "remis": Unentschieden, und ich war im ersten Gang. #sprecher:earl #stimmung:laechelt
- "abgebrochen":
    ~ lehreKoenigsrennenOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:earl #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Rechts rangefahren? Auch gut. Die Straße ist lang.|Hoppla. Bergab rollt er auch im ersten Gang.} #sprecher:earl #stimmung:nachdenklich
}
Jetzt aber richtig? #sprecher:earl #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("wegDesertSummit.koenigsrennen")
    -> END
+ [„Nicht jetzt.“]
    -> END

=== lehre_funk ===
Erst eine Funkprobe, Junior. Ich zieh gemütlich, und sie zählt nicht. #sprecher:mamaBear #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreFunkschachOffen = false
    ~ beginneLehrpartie("wegDesertSummit.funkschach")
    -> END
+ [„Gleich richtig.“]
    ~ lehreFunkschachOffen = false
    ~ beginnePartie("wegDesertSummit.funkschach")
    -> END

=== lehre_funk_danach ===
{lehrpartieAusgang:
- "sieg": Ich hör dich laut und deutlich. Funkprobe bestanden. #sprecher:mamaBear #stimmung:froh
- "remis": Remis in der Funkprobe. Der Empfang ist gut. #sprecher:mamaBear #stimmung:laechelt
- "abgebrochen":
    ~ lehreFunkschachOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:mamaBear #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Schon Funkstille? Ich bleib auf dem Kanal.|Da hat es wohl gerauscht. Sprich dir meine Züge einmal nach, dann sitzen sie.} #sprecher:mamaBear #stimmung:nachdenklich
}
Und jetzt eine richtige? #sprecher:mamaBear #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("wegDesertSummit.funkschach")
    -> END
+ [„Nicht jetzt.“]
    -> END
