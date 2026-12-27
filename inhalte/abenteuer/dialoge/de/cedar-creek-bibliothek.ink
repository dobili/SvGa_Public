// Ort: Stadtbibliothek von Cedar Creek mit dem Schachclub (Akt 1). Figuren: Mrs. Okafor, Dex, Mae.
//
// Szenen der Story-Bibel (docs/spiel/05_Story_Bibel.md, Abschnitt 4): 15 Der Bibliotheksclub
// (akt1.bibliotheksclub), 16 Aufgabenreihe (Runden cedarCreek.reiheDex, cedarCreek.reiheMae),
// 22 Einladung zur Sternennacht (Quest cedarCreek.sternennacht), 24 Clubkampf
// (Begegnung cedarCreek.clubkampf). Einstiege wie in orte.json: „okafor“, „dex“, „mae“.
// Die Quest-Auswertung meldet den Knoten, in dem die erste Zeile steht; Quests warten deshalb auf
// die Knoten mit Text (okafor_erstes_treffen, mae_einladung), nicht auf die Verteiler.
//
// Variablen: reiheDexBestanden, reiheMaeBestanden, ausgangCedarCreekClubkampf und nadelCedarCreek
// setzt die Hülle (regeln/dialogvariablen.ts); die übrigen setzt Ink selbst.
// sternennachtGesehen setzt cedar-creek-aussen.ink.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL beginneAufgaben(runde)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreAtomschachOffen = false
VAR lehreRaeuberschachOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
// Erstszene erlebt: Beim nächsten Ansprechen genügt ein kurzer Satz (wiederholszene.cjs, 22.12.2026).
VAR zuegeCedarCreekDexPartie = 0
VAR serieCedarCreekClubkampf = 0
VAR hatKarteFingerzeig = false
VAR zwillingeCGesehen = false
VAR held = "Du"
VAR zuegeCedarCreekClubkampf = 0
VAR okaforGetroffen = false
VAR archivGeordnet = false
// Gesetzt auch in cedar-creek-archiv.ordnen; mit ihr bietet der Karton das Ordnen nach der Nadel an.
VAR ordnenAngeboten = false
VAR erzaehlung1858Gesehen = false
VAR dexGetroffen = false
// Atomschach bei Dex (Wunsch des Autors, 27.12.2026: Varianten schon in Akt 1). atomVonDex lesen Silicon
// Bay (Theo), der Weg zum Geysir (Bell) und Crossroads: Dort kennt {held} es dann schon.
VAR varianteAtomschachGelernt = false
VAR atomVonDex = false
VAR raeuberVonZwillingen = false
VAR nadelMapleFalls = 0
VAR ausgangCedarCreekAtomschach = ""
VAR endeCedarCreekAtomschach = ""
VAR maeGetroffen = false
VAR maeEingeladen = false
VAR sternennachtGesehen = false
VAR reiheDexBestanden = false
// App setzt …Fehlerfrei neben …Bestanden (S4, 11.12.2026): Lob „alles richtig“ nur ohne Fehler und Hilfe.
VAR reiheDexFehlerfrei = false
VAR reiheMaeBestanden = false
VAR reiheMaeFehlerfrei = false
VAR ausgangCedarCreekClubkampf = ""
// Pflichtpartie gegen Dex vor dem Clubkampf (Auftrag des Autors, 14.12.2026): nach beiden
// Aufgabenreihen, gewonnen oder remis (Begegnung cedarCreek.dexPartie). Mae lädt erst danach zur
// Sternennacht ein, damit die Partie am Tag liegt (nachts im Lesesaal ist Dex nicht da).
VAR ausgangCedarCreekDexPartie = ""
VAR siegeCedarCreekDexPartie = 0
VAR remisCedarCreekDexPartie = 0
VAR nadelCedarCreek = 0
VAR clubkampfCedarCreekBesprochen = 0
VAR teamAngekommen = false
// Auswärtsspiel an drei Brettern (Auftrag 23.12.2026): der Coach hat die Bretter verteilt; Juno sitzt an
// ihrem Brett (orte.json cedarCreek.juno) und geht erst nach dem Ergebnis wieder mit (begleiter).
VAR bretterVerteilt = false
VAR begleiter = ""
VAR nadelRiverton = 0
VAR nadelIronwood = 0
// Alltag nach Akt 1 (Querschnitt 17.11.2026): tiefpunktGesehen setzt port-delacroix-turnhalle.ink.
VAR tiefpunktGesehen = false
VAR ambroseNenntNamen = false
VAR clubkampfBauerGesehen = false
VAR nachtImLesesaal = false
VAR clubkampfBauerAbgelehnt = false
VAR clubkampfZaehlGesagt = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Läuft eine Revanche um eine bessere Nadel? Dann reagiert okafor_nach_revanche auf den Ausgang.
VAR revancheCedarCreek = false
// Bücherbasar (Q27-5): den Besitz setzt die Hülle (hat + Gegenstand), den Merker diese Datei.
VAR hatSchachbuch = false
VAR schachbuchErkannt = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
// Die Nacht im Lesesaal ist vorbei (lesesaal_morgen): Danach steht der Lesesaal im Tageslicht
// (orte.json, licht_zustaende), und die Uhr steht am Morgen.
VAR lesesaalMorgen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Mrs. Okafor

=== okafor ===
{not amplatz: -> okafor_unterwegs}
{
- not okaforGetroffen: -> okafor_erstes_treffen
- hatSchachbuch and not schachbuchErkannt: -> okafor_schachbuch
- not (reiheDexBestanden and reiheMaeBestanden): -> okafor_reihe_offen
- nadelCedarCreek == 0 and not dexPartieGeschafft(): -> okafor_dex_partie_offen
- nadelCedarCreek > clubkampfCedarCreekBesprochen: -> okafor_nach_sieg
- revancheCedarCreek: -> okafor_nach_revanche
- nadelCedarCreek == 0 and ausgangCedarCreekClubkampf == "niederlage": -> okafor_nach_niederlage
- nadelCedarCreek == 0 and not nachtImLesesaal: -> okafor_bis_morgen
// Spieltest Akt 1 (7.12.2026, Bündel 4): Der Clubkampf lief um 22 Uhr ohne Coach, und das Team
// kam danach „Stunden zu spät“. Gespielt wird erst, wenn das Team da ist (cedar-creek-aussen.team_kommt).
- nadelCedarCreek == 0 and not teamAngekommen: -> okafor_wartet_team
- nadelCedarCreek == 0: -> okafor_clubkampf
// Quests verfehlen (20.11.2026): Wer vor der Nadel nie im Archiv war, bekam das Ordnen nie
// angeboten (cedarCreek.archivOrdnen). Einmal nach der Nadel bittet Mrs. Okafor darum.
- not archivGeordnet and not ordnenAngeboten: -> okafor_archiv_bitte
- else: -> okafor_alltag
}

// Das Schachbuch vom Bücherbasar (Q27-5): Mrs. Okafor kennt es. Einmal, dann weiter wie sonst.
=== okafor_schachbuch ===
~ schachbuchErkannt = true
Mrs. Okafor sieht das abgegriffene Schachbuch in deiner Tasche. #sprecher:erzaehler
Das vom Basar? Das stand dreißig Jahre im Keller, bei den Spenden. #sprecher:okafor #stimmung:laechelt
Am Rand stehen Bleistiftnotizen. Ich habe nie herausgefunden, von wem. Lies sie mit. #sprecher:okafor #stimmung:nachdenklich
-> okafor

=== okafor_archiv_bitte ===
~ ordnenAngeboten = true
Eine Bitte noch. Unten im Archiv stehen die nassen Kartons, und allein schaffe ich die nicht. #sprecher:okafor #stimmung:nachdenklich
-> END

=== okafor_erstes_treffen ===
// Runde 11 (VC33 bis VC39, Roman Kapitel 11): Mrs. Okafor auf der Leiter, ihre Kennfrage an Juno,
// das lange Ansehen, „Whitlock.“ mit Stille (Klang: alles setzt aus bis auf die Uhr), die sechs
// Wörter, „Aha.“ und kein Weiterfragen. Klang: Stille S13 bei „Whitlock“.
~ okaforGetroffen = true
Hohe Regale, grüne Leselampen, zwei Bretter, an denen niemand sitzt. Eine kleine Frau stellt auf Zehenspitzen ein Buch ganz oben ins Regal. #sprecher:erzaehler
Dann dreht sie sich um, ohne Eile. #sprecher:erzaehler
{teamAngekommen: Das Team aus Maple Falls. Grace Okafor. #sprecher:okafor #stimmung:laechelt|Ihr seid die Vorhut. Grace Okafor. Schlafsäcke habe ich für euch. #sprecher:okafor #stimmung:laechelt}
Juno Martínez. Du hast im Frühjahr gegen Mae deine Dame auf ein Feld gestellt, auf dem ein Springer stand. #sprecher:okafor #stimmung:nachdenklich
Ich dachte, der gehört mir. #sprecher:juno #stimmung:ueberrascht
Was glaubst du denn, warum er dort stand? #sprecher:okafor #stimmung:nachdenklich
* [Juno anstoßen]
* [Nichts sagen]
- Dann sieht sie dich an. Dann deinen Rucksack, aus dem eine Ecke des Bretts ragt. #sprecher:erzaehler
Sie sagt lange nichts. #sprecher:erzaehler #pause:2
Darf ich? #sprecher:okafor #stimmung:laechelt
* [Ihr das Brett geben]
* [Nicken]
- Sie hält es ins Licht der grünen Lampe und fährt mit dem Daumen über den Rand. #sprecher:erzaehler
A. W. #sprecher:okafor #stimmung:nachdenklich
Achtzehnhundertsiebenundfünfzig. #sprecher:okafor #stimmung:nachdenklich
Whitlock. #sprecher:okafor #stimmung:ueberrascht #musik:aus #pause:3
* [„Sie kennen den Namen?“]
* [Still bleiben]
- Er steht in einer Fußnote. In einem alten Schachkalender, unten im Archiv. #sprecher:okafor #stimmung:nachdenklich
Niemand schreibt über ihn. Eine Fußnote, sechs Wörter. #sprecher:okafor #stimmung:nachdenklich
Woher hast du das? #sprecher:okafor #stimmung:ueberrascht
* [„Vom Dachboden. Wir sind in das Haus gezogen.“]
* [„Es lag in einer Kiste.“]
- Aha. #sprecher:okafor #stimmung:nachdenklich #musik:karte
Sie gibt dir das Brett zurück, mit beiden Händen. Dann nimmt sie die Brille ab und putzt sie. #sprecher:erzaehler
Sie fragt nicht weiter. #sprecher:erzaehler
Manche Dinge erzählt man, wenn man so weit ist. #sprecher:okafor #stimmung:laechelt
Sechs Wörter. #sprecher:ambrose #stimmung:bitter #pause
Eine Fußnote. #sprecher:ambrose #stimmung:bitter
{teamAngekommen: Nach dem Spiel gehen wir hinunter und sehen nach. Oder gleich, wenn du mir tragen hilfst.|Nach dem Spiel morgen gehen wir hinunter und sehen nach. Oder heute schon, wenn du mir tragen hilfst.} #sprecher:okafor #stimmung:laechelt
* [„Ich helfe tragen.“]
    Wir hatten Wasser im Keller. Die Treppe hinten führt hinunter. #sprecher:okafor #stimmung:nachdenklich
    Ich komme gleich nach. Und danach sind Dex und Mae dran, die prüfen hier jeden Gast. #sprecher:okafor #stimmung:laechelt
* [„Erst will ich spielen.“]
    Erst Dex, dann Mae. Eins nach dem anderen, der Keller wartet. #sprecher:okafor #stimmung:laechelt
- -> END

=== okafor_reihe_offen ===
{
- not reiheDexBestanden: Fang bei Dex an. Dann Mae. #sprecher:okafor #stimmung:neutral
Eins nach dem anderen. #sprecher:okafor #stimmung:neutral
- else: Dex hast du geschafft. Jetzt Mae. #sprecher:okafor #stimmung:laechelt
Sie kennt mehr Mattbilder als ich. #sprecher:okafor #stimmung:laechelt
}
{not archivGeordnet:
    Und unten im Keller warten die nassen Kartons, wenn du magst. #sprecher:okafor #stimmung:laechelt
}
-> END

// Ablauf nach dem Roman (Kapitel 10 bis 15): Der Clubkampf ist am Samstag, nach der Nacht im
// Lesesaal. Geschlafen wird erst nach der Sternennacht (cedar-creek-aussen.sterne_ende): Sie ist
// nicht zu verpassen (19.11.2026); wer schlafen will, schickt Mrs. Okafor erst zum Steg.
=== okafor_bis_morgen ===
Die Aufgaben sind gelöst. Gespielt wird morgen. Dein Team kommt mit dem ersten Bus. #sprecher:okafor #stimmung:laechelt
{maeEingeladen and not sternennachtGesehen: Heute Abend schauen die Kinder am Steg nach den Sternen. Danach: die Schlafsäcke im Lesesaal. #sprecher:okafor #stimmung:laechelt}
// Wer schlafen ginge, bevor Mae eingeladen hat, bekäme die Sternennacht nie angeboten (die Quest
// beginnt in mae_einladung, und nach der Nacht lädt Mae nicht mehr ein). Deshalb schickt
// Mrs. Okafor erst zu Mae; schlafen geht man danach.
{not maeEingeladen: Mae sucht dich übrigens. Es geht um Sterne, glaube ich. #sprecher:okafor #stimmung:laechelt}
* {not maeEingeladen} [„Ich frag sie.“]
    Tu das. Sie platzt sonst. #sprecher:okafor #stimmung:laechelt
    -> END
* {maeEingeladen} [„Ich geh noch zum Steg.“]
    Geh nur. Am Wasser wird es abends kalt. #sprecher:okafor #stimmung:laechelt
    -> END
* {maeEingeladen} [„Ich geh schlafen.“]
    Erst die Sterne. Mae redet seit Tagen von nichts anderem, und ich habe Kakao gekocht. #sprecher:okafor #stimmung:laechelt
    Die Schlafsäcke laufen nicht weg. #sprecher:okafor #stimmung:laechelt
    -> END

// Ohne Team kein Clubkampf; der Hauptpfeil zeigt in dieser Zeit auf den Coach an der Haltestelle
// (quests.json, Umweg im Schritt der Partie).
=== okafor_wartet_team ===
Ohne dein Team fange ich nicht an. Der Bus aus Maple Falls hält draußen an der Haltestelle. #sprecher:okafor #stimmung:laechelt
-> END

// Die Nacht im Lesesaal (Eingang der Bibliothek in orte.json, sobald sterne_ende {held} hierher
// bringt). Spieltest Akt 1 (7.12.2026, Bündel 3): Vorher stand die Uhr nach der Sternennacht die
// ganze Zeit auf der Nacht; der Bus des Teams kam „um acht“, und der Clubkampf „am Vormittag“ lief
// um 22 Uhr. Jetzt erzählt der Eingang den Schlaf und stellt die Uhr auf den Morgen.
=== lesesaal_morgen ===
~ lesesaalMorgen = true
// Spieltest 8.12.2026 abends: Im Lesesaal liegen zwei Schlafsäcke (Fassung lesesaal), keine Matten;
// Szenenbild lesesaalNacht (S3, 8.12.2026): Juno schläft im grünen Schlafsack, der graue ist leer.
Vor dem Schachtisch liegen zwei Schlafsäcke, ein grüner und ein grauer. #sprecher:erzaehler #musik:aus #schwenk:11,11
Juno gähnt, bevor du die Schuhe aus hast. #sprecher:erzaehler #schwenk:held
Durch die hohen Fenster fällt Mondlicht. Juno schläft schon im grünen Schlafsack, eine Hand auf dem Kissen. #sprecher:erzaehler #szenenbild:lesesaalNacht
Über euch tickt die Uhr im Türmchen. Dann hörst du nichts mehr. #sprecher:erzaehler #pause:2
Am Morgen fällt Licht durch die hohen Fenster. Draußen hupt ein Bus. #sprecher:erzaehler #szenenbild:aus #uhr:morgen #licht:tag #klang:bus_hupe #musik:karte
Das Team! #sprecher:juno #stimmung:froh
-> END

=== bibliothek_eingang ===
// Zwei Szenen beim Betreten: der Morgen nach der Nacht im Lesesaal, danach die Aufstellung mit dem Team.
{teamAngekommen:
    // Aus der schmalen Nische hinaus, sonst steht der Held Juno auf dem Weg zu ihrem Brett im Weg.
    Drinnen ist es still. Du gehst mit Juno zwischen den Regalen hinein. #sprecher:erzaehler #gehe:held>6,6
    -> bretter_verteilen
}
-> lesesaal_morgen

=== bretter_verteilen ===
{bretterVerteilt: -> END}
An den Lesetischen stehen zwei Bretter. Sam sitzt schon, Dex ihm gegenüber. #sprecher:erzaehler #schwenk:samBibliothek
Cedar Creek bringt drei Bretter zusammen, also spielen wir an dreien. #sprecher:coachDelgado #stimmung:laechelt #schwenk:coachBibliothek
// Junos Stuhl ist nur über das Feld von Mrs. Okafor (13,7) zu erreichen: Sie tritt zur Seite und zurück.
Sam spielt am ersten Brett, Juno am zweiten. {held}, du nimmst das letzte. #sprecher:coachDelgado #stimmung:froh #gehe:okafor>13,6>nebenbei
Wieder Mae. Diesmal zähle ich ihre Springer. #sprecher:juno #stimmung:laechelt #schwenk:held
Mrs. Okafor macht Platz, und Juno läuft an ihr vorbei zu ihrem Stuhl. #sprecher:erzaehler #gehe:juno>16,7
Das letzte Brett ist meins. Vorn sollen die Jungen spielen. #sprecher:okafor #stimmung:laechelt #schwenk:okafor #gehe:okafor>13,7
~ bretterVerteilt = true
~ begleiter = ""
-> END

=== okafor_clubkampf ===
// Alte Stände und wer den Coach vorher nicht gehört hat (Partie gegen Dex erst nach dem Betreten).
{teamAngekommen and not bretterVerteilt: -> bretter_verteilen}
// Runde 11 (VC86 bis VC88, Roman Kapitel 15): still gespannt, die Uhr zählt mit. Keine Ansage der
// Falle vor der Partie. Mrs. Okafor nach der Sternennacht in der Fassung „müde“ (gibt es noch
// nicht). Die Partie spielt cedarCreek.clubkampf; die Momente darin stehen in begegnungen.json.
In der Bibliothek flüstert man auch beim Schach. Der lange Tisch ist geräumt bis auf ein Brett. #sprecher:erzaehler
// Spieltest 8.12.2026 abends (streng-akt1-051-100, Nr. 29, 30): keine Nadel auf dem Tisch; der Coach
// pfeift außer Bild (nur Ton), Miss Ashby steht auf keiner Karte.
Mrs. Okafor zeigt dir die Nadel und steckt sie wieder ein: ein kleines Buch aus Metall, aufgeschlagen, mit einem Springer. #sprecher:erzaehler
{teamAngekommen: An den Lesetischen wird schon gespielt. #sprecher:erzaehler}
{sternennachtGesehen:
    Ich bin gestern zu lange aufgeblieben. Das ist deine Schuld und die der Sterne. #sprecher:okafor #stimmung:laechelt
    Ich beschwere mich nicht. #sprecher:okafor #stimmung:laechelt
}
Setz dich. #sprecher:okafor #stimmung:laechelt
* [„Ich bin bereit.“]
    Die Uhr im Türmchen tickt. Man hört sie durch die Decke. #sprecher:erzaehler
    -> okafor_partie
* [„Noch nicht.“]
    Geduld ist auch ein Zug. #sprecher:okafor #stimmung:laechelt
    -> END

=== okafor_partie ===
~ beginnePartie("cedarCreek.clubkampf")
-> END

=== okafor_nach_sieg ===
~ revancheCedarCreek = false
// Runde 11 (VC91, VC92, Roman Kapitel 15): Ambrose schweigt nach der Partie („Er sagt nichts.
// Aber er ist da.“); die Karte Mentor-Zug vergibt die Quest ohne Kommentar; zum Steg schickt Juno.
// Klang: Stille S24 (Uhrschläge nach der Spieluhr, ton/glockenschlag.ts), dann die Fanfare.
// Lektorat 19.11.2026: Eine Revanche, die eine bessere Nadel bringt, spielt nicht die ganze Szene
// des ersten Siegs noch einmal (Glocken, Kantine, „Noch mal. Jetzt.“).
{clubkampfCedarCreekBesprochen > 0:
    ~ clubkampfCedarCreekBesprochen = nadelCedarCreek
    Sie reicht dir die bessere Nadel über das Brett. #sprecher:erzaehler #klang:fanfare
    Du bist wiedergekommen. Das gefällt mir mehr als der Sieg. #sprecher:okafor #stimmung:laechelt
    -> END
}
// clubkampfCedarCreekBesprochen erst am Ende von okafor_nadel: Wer mitten im Ergebnis neu lädt, hört es
// noch einmal (Verifizierer, 24.12.2026).
{ausgangCedarCreekClubkampf == "remis":
    Remis. Das war knapp. #sprecher:okafor #stimmung:laechelt
    Die Bronzenadel gehört dir. #sprecher:okafor #stimmung:laechelt
    -> okafor_nadel
}
Sie faltet die Hände und sieht dich über die Brille an. #sprecher:erzaehler
{clubkampfBauerGesehen and not clubkampfBauerAbgelehnt:Den Bauern wolltest du. Danach hast du hingesehen, und das zählt.|Das war keine Falle wert. Du hast sie alle gesehen.} #sprecher:okafor #stimmung:laechelt
* [„Nicht alle.“]
* [Nicken]
- Genug. #sprecher:okafor #stimmung:laechelt
-> okafor_nadel

=== okafor_nadel ===
Über euch schlägt die Uhr, Schlag um Schlag. #sprecher:erzaehler #klang:turmuhr #musik:aus #pause:3
// Lektorat der Lesefassung, 17.11.2026: Der Erzählsatz stand in Mrs. Okafors Sprechzeile.
Sie reicht dir die Nadel über das Brett. #sprecher:erzaehler #klang:fanfare
{sternennachtGesehen:Revanche, wenn ich ausgeschlafen bin.|Noch einmal, wenn du magst.} #sprecher:okafor #stimmung:laechelt
// Ergebnis des Auswärtsspiels: Sam gewinnt, Juno spielt remis; mit einem Remis des Helden 2:1, sonst 2½:½.
{bretterVerteilt:
    Die anderen sind fertig und kommen an dein Brett. #sprecher:erzaehler #gehe:coachBibliothek>9,6;samBibliothek>11,10;dex>8,6;juno>12,10;mae>10,10
    Gewonnen. Dex hat sich verrechnet. Einmal. #sprecher:sam #stimmung:laechelt
    Remis. Und meine Dame lebt noch! #sprecher:juno #stimmung:froh
    {ausgangCedarCreekClubkampf == "remis":Ein Sieg, zwei Remis. Zwei zu eins für Maple Falls.|Zwei Siege, ein Remis. Zweieinhalb zu einhalb für Maple Falls.} #sprecher:coachDelgado #stimmung:froh
}
{teamAngekommen:
    Coach Delgado pfeift. In der Bibliothek. #sprecher:erzaehler #klang:pfiff
    Irgendwo fällt ein Stempel herunter. #sprecher:erzaehler
}
// Befund des Autors 7.12.2026: Ohne angereistes Team spielt die Partie im Lesesaal, dort ist Mae nicht.
{teamAngekommen:
    Das am Schluss hat keinen Namen. Darf ich ihm einen geben? #sprecher:mae #stimmung:froh
}
* {teamAngekommen} [Nicken]
* {teamAngekommen} [Die Nadel ansehen]
* ->
- Ambrose sagt nichts. Aber er ist da. #sprecher:erzaehler #pause:2
// Lektorat 19.11.2026: Bronze ist 1; bei Silber und Gold fehlte Junos Hinweis auf den Steg.
// Befund des Autors 30.11.2026: Warum zum Steg, und warum erst am Abend? Der Bus fährt erst um
// sieben; bis dahin wartet ihr am Steg, wo es still ist.
Der Bus fährt erst um sieben. Bis dahin warten wir am Steg, da ist es still. #sprecher:juno #stimmung:laechelt #gehe:juno>13,9
Du guckst schon den ganzen Tag so, als müsstest du mit jemandem reden. #sprecher:juno #stimmung:laechelt
~ clubkampfCedarCreekBesprochen = nadelCedarCreek
~ begleiter = "juno"
-> END

=== okafor_nach_niederlage ===
// Trost je Versuch (24.12.2026): serieCedarCreekClubkampf zählt die Niederlagen in Folge (regeln/niederlagenserie.ts);
// ab der dritten schlägt Ambrose eine Karte vor (Regel R34, Punkt 5).
// Spieltest Akt 1 (8.12.2026 abends, Bündel M): Nach einer kurzen Niederlage (Aufgabe nach wenigen
// Zügen, schnelles Matt) passte „gut gekämpft“ / „lange gehalten“ nicht; die Länge entscheidet.
{
- serieCedarCreekClubkampf >= 3:
    Ich stelle die Figuren wieder auf. Es eilt nicht – noch einmal? #sprecher:okafor #stimmung:laechelt
- zuegeCedarCreekClubkampf < 15:
    Diesmal nicht. Das ging schnell. Noch einmal, und diesmal langsam? #sprecher:okafor #stimmung:laechelt
- serieCedarCreekClubkampf == 2:
    Wieder nicht. Manche Bücher muss man zweimal lesen – noch einmal? #sprecher:okafor #stimmung:laechelt
- else:
    Diesmal nicht. Aber du hast lange gehalten – noch einmal? #sprecher:okafor #stimmung:laechelt
}
// Ambrose nach dem verlorenen Clubkampf (schwacher Spieler im Durchlauf, 19.11.2026: vorher
// sprach nur der Clubchef). Nach dem Abschied schweigt er.
{bretterVerteilt and nadelCedarCreek == 0: An den anderen Brettern wird noch gespielt. #sprecher:erzaehler}
{ambroseDa():
    {
    - serieCedarCreekClubkampf >= 3:
        {hatKarteFingerzeig:Spiel den Fingerzeig, wenn du nicht weiterweißt. Er zeigt dir die Figur, die arbeiten will.|Frag dich, welche Figur am schlechtesten steht. Die ziehst du.} #sprecher:ambrose #stimmung:nachdenklich
        Geduld heißt nicht, dass man alles allein finden muss. #sprecher:ambrose #stimmung:nachdenklich
    - zuegeCedarCreekClubkampf < 15:
        Ein Buch liest man auch nicht nur bis zum Vorwort. Bleib länger sitzen als sie. #sprecher:ambrose #stimmung:nachdenklich
    - serieCedarCreekClubkampf == 2:
        Sie hat dich wieder warten lassen, und du bist wieder losgelaufen. #sprecher:ambrose #stimmung:nachdenklich
        Beim nächsten Mal wartet ihr beide. Dann sehen wir, wer zuerst unruhig wird. #sprecher:ambrose #stimmung:nachdenklich
    - else:
        Sie wartet, bis du ungeduldig wirst. Werde es nicht, dann wartet sie umsonst. #sprecher:ambrose #stimmung:nachdenklich
    }
}
* [„Noch einmal.“]
    -> okafor_partie
* [„Nicht jetzt.“]
    Das Brett wartet. Ich auch. #sprecher:okafor #stimmung:laechelt
    -> END

=== okafor_alltag ===
{
- not erzaehlung1858Gesehen:
    Der Karton mit den Jahren 1850 bis 1859 steht unten im Archiv. Schau ruhig hinein. #sprecher:okafor #stimmung:neutral
- abschiedGesehen:
    {~Deine Partien aus der Arena liegen jetzt vorn im Ordner.|Wer ehrlich spielt, kann jeden Zug erklären. Erklär mir einen, ich habe Zeit.|Hier steht immer noch kein Bildschirm. Und dein Stuhl steht noch da, wo er stand.} #sprecher:okafor #stimmung:laechelt
- tiefpunktGesehen:
    {~Ich habe gehört, was man in Port Delacroix über dich sagt. Deine Partien habe ich hier im Ordner, jede einzelne.|Wer ehrlich spielt, kann jeden Zug erklären. Erklär mir einen, ich habe Zeit.|Hier steht immer noch kein Bildschirm. Und dein Stuhl steht noch da, wo er stand.} #sprecher:okafor #stimmung:nachdenklich
- nadelIronwood > 0:
    {~Ein Herr mit zwei Telefonen war im Rathaus. Hier steht noch kein Bildschirm, denn ich habe Geduld und den Schlüssel.|Juno schickt mir Bilder aus ihrem Tagebuch. Vier Nadeln, ich habe es mir aufgeschrieben.|Riverton, Ironwood: Ich lese die Zeitungen. Ich lese auch, was nicht drinsteht.} #sprecher:okafor #stimmung:nachdenklich
- else:
    {~Manche Dinge erzählt man, wenn man so weit ist. Dein Brett erzählt viel.|Ein Matt ist ein Bild. Wer viele Bilder kennt, sieht sie im eigenen Spiel.|Komm wieder, wenn du magst. Wir haben Zeit.} #sprecher:okafor #stimmung:laechelt
}
+ {nadelCedarCreek > 0 and nadelCedarCreek < 3} [„Noch eine Partie um die Nadel.“]
    ~ revancheCedarCreek = true
    -> okafor_partie
+ [„Bis bald, Mrs. Okafor.“]
    -> END

// ---------------------------------------------------------------- Dex

=== dex ===
{
- not dexGetroffen: -> dex_erstes_treffen
- not reiheDexBestanden: -> dex_reihe
- reiheMaeBestanden and nadelCedarCreek == 0 and not dexPartieGeschafft(): -> dex_partie
- bretterVerteilt and teamAngekommen and nadelCedarCreek == 0: -> dex_am_brett
- else: -> dex_alltag
}

=== dex_erstes_treffen ===
~ dexGetroffen = true
// S3 (8.12.2026): Der Roboter steht jetzt im Bild neben Dex (Klappe offen, ein Auge fehlt).
Ein Junge mit einer Schutzbrille auf der Stirn, vor sich ein Brett. #sprecher:erzaehler
Neben ihm steht ein Roboter aus Blech. Die Klappe am Bauch ist offen, bunte Drähte hängen heraus, ein Auge fehlt, und der rechte Arm ist nur ein Bündel Drähte. #sprecher:erzaehler
Dex. Halt mal. #sprecher:dex #stimmung:neutral
Er drückt dir eine Zange in die Hand. #sprecher:erzaehler
Mein Roboter. Fast fertig. Es ist immer fast fertig. #sprecher:dex #stimmung:nachdenklich
// Plausibilität Akt 1 (11.12.2026): Dex sagt später „Oma sagt …“; hier hört {held}, wer das ist.
Oma lässt ihn hier stehen, solange er nicht qualmt. Mrs. Okafor. Meine Oma. #sprecher:dex #stimmung:neutral
Schach ist wie ein Schaltplan. Wenn der Turm hier steht, ist das wie ein Kurzschluss – alles ist tot. #sprecher:dex #stimmung:nachdenklich
-> dex_reihe

=== dex_reihe ===
Siehst du? Kurzschluss. #sprecher:dex #stimmung:laechelt
Matt in eins. Such. #sprecher:dex #stimmung:laechelt
* [„Her damit.“]
    ~ beginneAufgaben("cedarCreek.reiheDex")
    -> END
* [„Gleich.“]
    Ich löte so lange. #sprecher:dex #stimmung:neutral
    -> END

=== dex_alltag ===
{~Der Roboter kann jetzt einen Bauern schieben, genau einen. Dann fällt er um.|Matt in eins ist wie ein Schalter. An, aus, fertig.|Oma sagt, du hast Geduld. Das sagt sie fast nie.} #sprecher:dex #stimmung:laechelt
-> dex_atom_wahl

// ---------------------------------------------------------------- Atomschach mit Dex
// Wunsch des Autors (27.12.2026): eine Variante, in der es kracht, schon in Akt 1 und freiwillig. Dex sieht
// überall Kurzschlüsse; seine Oma hat die Regel vom Geysir mitgebracht (Bell, Akt 4). Erst nach der ersten
// Clubnadel und nach seinen Aufgaben. Begegnung cedarCreek.atomschach.

=== dex_atom_wahl ===
{nadelMapleFalls < 1: -> END}
{atomVonDex: -> dex_atom_wieder}
Willst du was sehen, das kracht? Leise natürlich. Wegen Oma. #sprecher:dex #stimmung:laechelt
+ [„Zeig mal.“]
    -> dex_atom_erstmals
+ [„Nicht jetzt.“]
    -> END

=== dex_atom_wieder ===
+ [„Eine Partie Atomschach?“]
    -> dex_atom_partie
+ [„Erklär mir Atomschach noch einmal.“]
    -> dex_atom_regel ->
    -> END
+ [„Bis später.“]
    -> END

=== dex_atom_regel ===
Atomschach. Jeder Schlag ist ein Kurzschluss: Wer schlägt, fliegt mit raus, und alles rundherum auch. Nur Bauern daneben bleiben stehen. #sprecher:dex #stimmung:laechelt #brett:atomschach
Nimmt der Springer hier, fliegt der König mit. Dann ist Schluss. #sprecher:dex #stimmung:lacht #brett:atomschach
Deine eigenen fliegen auch. Also erst zählen, dann schlagen. #sprecher:dex #stimmung:nachdenklich
->->

=== dex_atom_erstmals ===
{not varianteAtomschachGelernt:
    ~ lehreAtomschachOffen = true
}
~ varianteAtomschachGelernt = true
~ atomVonDex = true
-> dex_atom_regel ->
Oma hat das von einem Ausflug zum Geysir. Da oben spielt es eine Rangerin. #sprecher:dex #stimmung:neutral
{ambroseDa():
    Zu meiner Zeit flog auf dem Brett nichts in die Luft. Höchstens der Tee. #sprecher:ambrose #stimmung:lacht
}
Eine Partie? #sprecher:dex #stimmung:laechelt
+ [„Lass es krachen.“]
    -> dex_atom_partie
+ [„Nicht jetzt.“]
    Ich löte so lange. #sprecher:dex #stimmung:neutral
    -> END

=== dex_atom_partie ===
{lehreAtomschachOffen: -> lehre_dex}
~ beginnePartie("cedarCreek.atomschach")
Dex zieht die Schutzbrille über die Augen. Sicher ist sicher. #sprecher:erzaehler #schwenk:dex
-> END

=== dex_atom_danach ===
{lehrpartieGespielt: -> lehre_dex_danach}
{ausgangCedarCreekAtomschach:
- "sieg":
    {endeCedarCreekAtomschach == "variante":Bumm, und mein König ist weg. Sauberer Kurzschluss.|Gewonnen, und mein König ist nicht einmal geflogen. Das geht also auch.} #sprecher:dex #stimmung:ueberrascht
- "remis":
    Remis. Beide Sicherungen halten. #sprecher:dex #stimmung:nachdenklich
- "abgebrochen":
    Strom weg? Wir spielen weiter, wenn du Zeit hast. #sprecher:dex #stimmung:neutral
- else:
    {endeCedarCreekAtomschach == "variante":Dein König stand zu nah dran. Kurzschluss.|{endeCedarCreekAtomschach == "aufgabe":Stecker gezogen? Dein König stand noch.|Diesmal ich, und dein König ist nicht einmal geflogen.}} #sprecher:dex #stimmung:laechelt
}
Noch eine? #sprecher:dex #stimmung:laechelt
+ [„Noch eine.“]
    -> dex_atom_partie
+ [„Erklär's mir noch einmal.“]
    -> dex_atom_regel ->
    -> END
+ [„Nicht jetzt.“]
    -> END

// Partie gegen Dex bestanden: einmal gewonnen oder remis (zählt wie bei den Clubpartien).
=== function dexPartieGeschafft() ===
~ return siegeCedarCreekDexPartie + remisCedarCreekDexPartie > 0

=== okafor_dex_partie_offen ===
Die Aufgaben sind gelöst. Dex möchte noch eine Partie mit dir spielen, eine richtige. #sprecher:okafor #stimmung:laechelt
Er sagt es nicht, aber er wartet darauf. Er sitzt bei seinem Roboter. #sprecher:okafor #stimmung:laechelt
-> END

// Pflichtpartie gegen Dex (Auftrag des Autors, 14.12.2026), nach beiden Aufgabenreihen.
=== dex_partie ===
{ausgangCedarCreekDexPartie == "niederlage": -> dex_partie_wieder}
Dex legt die Zange weg und klappt den Roboter zu. #sprecher:erzaehler #schwenk:dex
Aufgaben sind Teilschaltungen. Eine Partie ist das ganze Gerät. #sprecher:dex #stimmung:nachdenklich
Spielst du gegen mich? Oma spielt erst, wenn ich Ja sage. #sprecher:dex #stimmung:neutral
* [„Stell auf.“]
    ~ beginnePartie("cedarCreek.dexPartie")
    -> END
* [„Gleich.“]
    Ich löte so lange. #sprecher:dex #stimmung:neutral
    -> END

=== dex_partie_wieder ===
Noch ein Versuch? Ich habe den Fehler gefunden. Bei dir, nicht bei mir. #sprecher:dex #stimmung:laechelt
* [„Noch einmal.“]
    ~ beginnePartie("cedarCreek.dexPartie")
    -> END
* [„Nicht jetzt.“]
    -> END

// Rückmeldung nach der Partie (begegnungen.json `danach`).
=== dex_partie_danach ===
{ausgangCedarCreekDexPartie:
- "sieg":
    Dex schiebt die Schutzbrille auf die Stirn und sieht lange aufs Brett. #sprecher:erzaehler #schwenk:dex
    Kurzschluss. Bei mir. Gut gefunden. #sprecher:dex #stimmung:ueberrascht
    Ich sag Oma, sie kann. Und Mae sucht dich, es geht um heute Nacht. #sprecher:dex #stimmung:laechelt
    -> END
- "remis":
    Remis. Kein Strom, kein Kurzschluss. #sprecher:dex #stimmung:nachdenklich
    Reicht. Ich sag Oma, sie kann. Und Mae sucht dich, es geht um heute Nacht. #sprecher:dex #stimmung:laechelt
    -> END
- "niederlage":
    Dex tippt auf das Feld, auf dem es passiert ist. #sprecher:erzaehler #schwenk:dex
    {zuegeCedarCreekDexPartie > 0 and zuegeCedarCreekDexPartie < 15:Kurzschluss, gleich nach dem Einschalten.|Da. Ab da war alles tot.} #sprecher:dex #stimmung:neutral
    Noch mal? Ich lasse den Roboter zu. #sprecher:dex #stimmung:laechelt
    * [„Noch einmal.“]
        ~ beginnePartie("cedarCreek.dexPartie")
        -> END
    * [„Nicht jetzt.“]
        -> END
- else:
    -> dex
}

// ---------------------------------------------------------------- Mae

// Erst die Partie gegen Dex, dann die Einladung zur Sternennacht (14.12.2026).
=== mae_erst_dex_partie ===
Dex will noch gegen dich spielen. Eine richtige Partie, an seinem Brett beim Roboter. #sprecher:mae #stimmung:laechelt
Danach erzähl ich dir was. Über heute Nacht. #sprecher:mae #stimmung:froh
-> END


=== mae ===
{
- not maeGetroffen: -> mae_erstes_treffen
- not reiheDexBestanden: -> mae_erst_dex
- not reiheMaeBestanden: -> mae_reihe
- nadelCedarCreek == 0 and not dexPartieGeschafft(): -> mae_erst_dex_partie
- not maeEingeladen and not nachtImLesesaal: -> mae_einladung
- bretterVerteilt and teamAngekommen and nadelCedarCreek == 0: -> mae_am_brett
- else: -> mae_alltag
}

=== mae_erstes_treffen ===
~ maeGetroffen = true
Ein Mädchen mit Teleskop-Anstecker und einem Heft voller Zeichnungen winkt dir zu. #sprecher:erzaehler
Ich bin Mae! Ich kenne alle Mattbilder – alle mit Namen. #sprecher:mae #stimmung:froh
Anastasia! Das ist ein Matt mit Namen. #sprecher:mae #stimmung:laechelt #brett:anastasia.1
Das klingt wie eine Prinzessin, ist aber gemein. #sprecher:mae #stimmung:lacht
{reiheDexBestanden: -> mae_reihe}
-> mae_erst_dex

=== mae_erst_dex ===
Erst Dex, dann ich. Meine sind schwerer – Matt in zwei! #sprecher:mae #stimmung:laechelt
-> END

=== mae_reihe ===
Das hier ist das Arabische. Und das … #sprecher:mae #stimmung:laechelt
Sie senkt die Stimme. #sprecher:erzaehler
Das ist das Erstickte. Da hat der König so viele Freunde um sich, dass er keine Luft kriegt. #sprecher:mae #stimmung:lacht
{ambroseDa():
    Mattbilder sind wie Gesichter. Wer eines kennt, erkennt es in jeder Menge. #sprecher:ambrose #stimmung:still
}
* [„Los geht's.“]
    ~ beginneAufgaben("cedarCreek.reiheMae")
    -> END
* [„Gleich.“]
    Ich warte. Ich zähle so lange Sterne, im Kopf. #sprecher:mae #stimmung:laechelt
    -> END

=== mae_einladung ===
~ maeEingeladen = true
Heute Nacht kommen Sternschnuppen! Ganz viele. #sprecher:mae #stimmung:froh
Wir schauen am Steg. #sprecher:mae #stimmung:froh
Dex kommt, Juno kommt, Mrs. Okafor passt auf. Kommst du auch? #sprecher:mae #stimmung:laechelt
* [„Klingt toll.“]
    Super! Wenn es dunkel wird, am Steg. #sprecher:mae #stimmung:laechelt
* [„Mal sehen.“]
    Okay. Der Himmel wartet nicht, aber er kommt jede Nacht wieder. #sprecher:mae #stimmung:laechelt
- -> END

=== mae_alltag ===
// Dialogprüfung, 17.11.2026: Wer die Sternennacht verschlafen hat, wird am Morgen nicht mehr
// zum Steg eingeladen; Mae erzählt stattdessen, wie sie es versprochen hat.
{
- sternennachtGesehen:
    {~Ich hab vierzehn Sternschnuppen gezählt! Dex sagt elf, aber Dex zählt falsch.|Mrs. Okafor hat heute dreimal gegähnt. Ich hab mitgezählt.} #sprecher:mae #stimmung:lacht
- nachtImLesesaal:
    {~Du hast vierzehn Sternschnuppen verpasst! Dex sagt elf, aber Dex zählt falsch.|Ein Erstickungsmatt mit dem Springer. Das ist mein Lieblingsbild.} #sprecher:mae #stimmung:laechelt
- else:
    {~Am Steg sieht man die Sterne am besten. Komm doch!|Ein Erstickungsmatt mit dem Springer. Das ist mein Lieblingsbild.} #sprecher:mae #stimmung:laechelt
}
-> END


// ================================================================ Runde 11: Roman, Kapitel 11
// Kleine Geschichte der Zwillinge Ivy und Jonah Pell (Dokument 20, Cedar Creek), drinnen ab
// Stufe C: C nach Akt 1 (nadelRiverton > 0), D nach Akt 2 (nadelIronwood > 0). Stufe A und B
// stehen in cedar-creek-aussen.ink (Treppe). Kennungen ivy und jonah.
// Auslöser für die Karte (fehlt noch): zwillinge (Figur in der Bibliothek ab Stufe C).

=== zwillinge ===
{
- nadelIronwood > 0: -> zwillinge_d
- nadelRiverton > 0: -> zwillinge_c
- else:
    Die Zwillinge flüstern um die Wette, wer leiser flüstern kann. Keiner gibt auf. #sprecher:erzaehler
    -> zwillinge_drinnen_wahl
}

// Räuberschach drinnen (27.12.2026): Wer es draußen von ihnen gelernt hat, darf hier weiterspielen.
=== zwillinge_drinnen_wahl ===
{not raeuberVonZwillingen: -> END}
Räuberschach? Verlieren geht auch leise. #sprecher:ivy #stimmung:laechelt
+ [„Eine Runde.“]
    {lehreRaeuberschachOffen: -> lehre_zwillinge}
    ~ beginnePartie("cedarCreek.raeuberschach")
    -> END
+ [„Nicht jetzt.“]
    -> END

=== zwillinge_c ===
{zwillingeCGesehen:
    Die Zwillinge spielen am langen Tisch und sehen nicht auf. Auf der Strichliste steht noch immer 14 zu 14. #sprecher:erzaehler
    -> zwillinge_drinnen_wahl
}
~ zwillingeCGesehen = true
Am Tresen hängt eine Strichliste in Miss Ashbys Schrift: Ivy 14, Jonah 14. #sprecher:erzaehler
Die Zwillinge spielen am langen Tisch. Leise. #sprecher:erzaehler
Keiner sagt, wer gewinnt. #sprecher:erzaehler
{ambroseDa():
    Vierzehn zu vierzehn. Die gerechteste Zahl, die es gibt, und die langweiligste. #sprecher:ambrose #stimmung:lacht
}
-> zwillinge_drinnen_wahl

=== zwillinge_d ===
Jonah sitzt im Club am Brett, gegen Dex. Ivy sitzt daneben und liest. #sprecher:erzaehler
Wir streiten nicht mehr. Es ist furchtbar. #sprecher:ivy #stimmung:bitter
-> zwillinge_drinnen_wahl

// ================================================================ Runde 11: Roman, Kapitel 15
// Zwei geführte Momente mitten im Clubkampf (Technik T11 von mittel-2; begegnungen.json,
// cedarCreek.clubkampf): clubkampf_bauer beim Köder (Merkmal koeder, ab Zug 12; stellungsneutraler Rückfall
// clubkampf_bauer_rueckfall ab Zug 18) und clubkampf_lass_mich beim möglichen Turmopfer mit weniger als vier Minuten (turmopfer,
// uhrUnter 240; Rückfall ab Zug 26). Jede Szene läuft nur einmal (Variablen unten), auch wenn
// Merkmal und Rückfall beide auslösen. Die Uhr steht, solange der Dialog offen ist; er führt keinen
// Zug aus. Die Karte Mentor-Zug vergibt die Quest erst nach dem Clubkampf.
// Klang (21_Klangplan.md S22, S23): beim Bauern setzt die Musik aus; „Lass mich“ mit
// ambrose.lassMich, Abriss bei „Ich weiß es nicht“, bei „Zähl“ das Aha.

=== clubkampf_bauer ===
{clubkampfBauerGesehen: -> END}
~ clubkampfBauerGesehen = true
Da steht ein Bauer, den du nehmen könntest. Er sieht aus wie geschenkt. #sprecher:erzaehler #musik:aus
Deine Hand ist schon unterwegs. #sprecher:erzaehler
Was glaubst du denn, warum er dort steht? #sprecher:okafor #stimmung:nachdenklich #pause:2
* [Die Hand zurückziehen]
    ~ clubkampfBauerAbgelehnt = true
    Du siehst noch einmal hin. Nicht auf den Bauern. #sprecher:erzaehler
    Auf deinen König. Was passiert mit ihm, wenn du den Bauern nimmst? #sprecher:erzaehler
    Matt. Du siehst es gerade noch rechtzeitig. #sprecher:erzaehler
    Geduld. Wo hast du die her? #sprecher:okafor #stimmung:froh #musik:karte
* [Den Bauern trotzdem nehmen wollen]
    Nun denn. #sprecher:okafor #stimmung:nachdenklich #musik:karte
- -> END

// Rückfall ab Zug 18 ohne Köder auf dem Brett (Befund B7, 18.12.2026): stellungsneutral, weil die
// Partie frei gespielt ist; erzählt nur Okafors Haltung, keine Lage. Setzt clubkampfBauerGesehen nicht.
=== clubkampf_bauer_rueckfall ===
{clubkampfBauerGesehen: -> END}
Mrs. Okafor lehnt sich zurück und sieht dich an, nicht das Brett. #sprecher:erzaehler #musik:aus
Bevor du etwas nimmst, frag dich, warum man es dir gibt. #sprecher:okafor #stimmung:nachdenklich #pause:2
Du zählst, bevor du ziehst. Einmal, zweimal. #sprecher:erzaehler #musik:karte
-> END

=== clubkampf_lass_mich ===
{clubkampfZaehlGesagt: -> END}
~ clubkampfZaehlGesagt = true
Lass mich. #sprecher:ambrose #stimmung:nachdenklich #musik:ambrose.lassMich
Nur dieses eine Mal. Ich sehe es. #sprecher:ambrose #stimmung:ueberrascht
Der Turm, {ambroseNenntNamen:{held}|Lehrling}, der Turm, mitten hinein. #sprecher:ambrose #stimmung:ueberrascht
Sie muss ihn nehmen, und dann … #sprecher:ambrose #stimmung:ueberrascht
Es wäre schön. Es wäre so schön. #sprecher:ambrose #stimmung:ueberrascht
{erzaehlung1858Gesehen: Ein Turm, einfach hingestellt. Du hast die Geschichte im Archiv gehört. #sprecher:erzaehler}
// Gutachten K1.4: Die Frage des Helden ist der Wendepunkt; sie fällt immer.
* [„Stimmt es?“]
- Stille. Die Uhr tickt. #sprecher:erzaehler #pause:2
Ich weiß es nicht. #sprecher:ambrose #stimmung:traurig #musik:aus #pause:3
Vergib mir. Zähl. #sprecher:ambrose #stimmung:bitter #klang:aha
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden ein Satz von Dex, sonst wie bisher.
=== dex_reihe_danach ===
{not reiheDexBestanden: -> dex}
{reiheDexFehlerfrei:Alle Kurzschlüsse gefunden. Der Roboter schafft das noch nicht.|Kurzschlüsse gefunden. Der Roboter schafft das noch nicht.} #sprecher:dex #stimmung:laechelt
Mae wartet mit ihren Mattbildern. Die mit den Namen. #sprecher:dex #stimmung:neutral
-> dex_atom_wahl

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden ein Satz von Mae, dann weiter wie bisher (Einladung zum Steg).
=== mae_reihe_danach ===
{not reiheMaeBestanden: -> mae}
{reiheMaeFehlerfrei:Du hast jedes Bild erkannt! Auch das Erstickte!|Jetzt kennst du sie beim Namen! Das Erstickte ist mein liebstes.} #sprecher:mae #stimmung:froh
-> mae

// Revanche um eine bessere Nadel, die keine bessere Nadel brachte (Spieler-Durchlauf mit schwachem
// Spieler, 19.11.2026): Vorher folgte nur ein Alltagssatz, jetzt geht okafor auf den Ausgang ein.
// Abgebrochen: keine Reaktion, weiter wie sonst.
=== okafor_nach_revanche ===
~ revancheCedarCreek = false
{
- ausgangCedarCreekClubkampf == "sieg":
    Gewonnen. Die Nadel bleibt dieselbe; die Partie kommt trotzdem in den Ordner. #sprecher:okafor #stimmung:laechelt
- ausgangCedarCreekClubkampf == "remis":
    Remis. Geduld ist auch ein Ergebnis – deine Nadel bleibt. #sprecher:okafor #stimmung:neutral
- ausgangCedarCreekClubkampf == "niederlage":
    Diesmal nicht. Deine Nadel bleibt dir. #sprecher:okafor #stimmung:laechelt
    Wir haben Zeit. #sprecher:okafor #stimmung:laechelt
- else:
    -> okafor
}
+ {nadelCedarCreek < 3} [„Noch einmal.“]
    ~ revancheCedarCreek = true
    ~ beginnePartie("cedarCreek.clubkampf")
    -> END
+ [„Nicht jetzt.“]
    -> END

// ---------------------------------------------------------------- Team beim Clubkampf
// Anwesenheit (25.11.2026): Coach und Sam stehen während des Clubkampfs im Lesesaal
// (cedarCreek.coachBibliothek, samBibliothek); vorher redeten sie nur im Text.

=== coach_clubkampf ===
{nadelCedarCreek > 0 and clubkampfCedarCreekBesprochen == 0: -> nadel_abholen}
{nadelCedarCreek > 0:
    {~Der Bus fährt um sieben. Bis dahin trinke ich Kaffee mit Mrs. Okafor.|Unser erstes Auswärtsspiel. Ich pfeife heute noch dreimal, nur dass du es weißt.} #sprecher:coachDelgado #stimmung:laechelt
    -> END
}
{not bretterVerteilt and dexPartieGeschafft(): -> bretter_verteilen}
{~Erst zählen, dann ziehen. Und flüstern, wir sind in einer Bibliothek.|Mrs. Okafor spielt seit sechzig Jahren. Lass dich nicht von der Strickjacke täuschen.} #sprecher:coachDelgado #stimmung:laechelt
-> END

// Neu geladen, bevor das Ergebnis zu Ende erzählt war: Mrs. Okafor erzählt es noch einmal.
=== nadel_abholen ===
Deine Nadel ist noch bei Mrs. Okafor. Hol sie dir ab. #sprecher:erzaehler
-> END

=== juno_clubkampf ===
{nadelCedarCreek > 0 and clubkampfCedarCreekBesprochen == 0: -> nadel_abholen}
// Nur wenn das Gespräch nach dem Sieg abgebrochen wurde: Sie geht dann hier wieder mit.
{nadelCedarCreek > 0:
    Der Bus fährt erst um sieben. Komm, wir warten am Steg. #sprecher:juno #stimmung:laechelt
    ~ begleiter = "juno"
    -> END
}
{~Psst. Ich zähle noch ihre Springer.|Mae weiß bestimmt schon, wie das Matt heißt.} #sprecher:juno #stimmung:laechelt
-> END

=== dex_am_brett ===
{~Sam zieht, ohne vorher zu rechnen. Ich suche noch den Fehler im Schaltplan.|Psst. Ich rechne.} #sprecher:dex #stimmung:nachdenklich
-> END

=== mae_am_brett ===
{~Juno zählt meine Springer! Auf die Läufer achtet sie nicht.|Das hier hat noch keinen Namen. Noch nicht!} #sprecher:mae #stimmung:froh
-> END

=== sam_clubkampf ===
{nadelCedarCreek > 0 and clubkampfCedarCreekBesprochen == 0: -> nadel_abholen}
{nadelCedarCreek > 0:
    {~Dex zeigt mir gleich seinen Roboter. Erst genieße ich noch ein bisschen, dass ich gewonnen habe.|Bis der Bus fährt, kann der Roboter vielleicht rochieren. Sagt Dex.} #sprecher:sam #stimmung:lacht
    -> END
}
{~Dex rechnet alles dreimal nach. Das dauert, ist aber kein Grund zum Gähnen.|Ich hab Mae gefragt, ob sie Angst hat. Sie hat gefragt, wovor.} #sprecher:sam #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt okafor zu manchen Stunden
// woanders hin (Stammbank draußen, nicht in der Bibliothek);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== okafor_unterwegs ===
{ablauf == "nacht": Mrs. Okafor sitzt noch draußen auf der Stammbank, das Buch zugeklappt, und sieht zu den dunklen Fenstern der Bibliothek hinauf.|Mrs. Okafor sitzt draußen auf einer Bank, ein Buch auf dem Schoß, und hebt nur kurz den Blick.} #sprecher:erzaehler
// Spieltest Akt 1 (7.12.2026, Bündel 4): „Die Bibliothek ist zu“ stimmte nicht, die Tür ist immer offen.
{ablauf == "nacht":Die Bücher schlafen schon. Ich nie ganz.|Drinnen findet mich jeder. Hier draußen nur, wer mich sucht.} #sprecher:okafor #stimmung:laechelt
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)

// ---------------------------------------------------------------- Lehrpartie

=== lehre_zwillinge ===
Beim ersten Mal verlier ich extra langsam. Damit du siehst, wie es geht. Das kommt nicht auf die Liste. #sprecher:ivy #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreRaeuberschachOffen = false
    ~ beginneLehrpartie("cedarCreek.raeuberschach")
    -> END
+ [„Gleich richtig.“]
    ~ lehreRaeuberschachOffen = false
    ~ beginnePartie("cedarCreek.raeuberschach")
    -> END

=== lehre_dex ===
Beim ersten Mal drehe ich den Strom runter. Ein Probelauf. Der zählt nicht. #sprecher:dex #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreAtomschachOffen = false
    ~ beginneLehrpartie("cedarCreek.atomschach")
    -> END
+ [„Gleich richtig.“]
    ~ lehreAtomschachOffen = false
    ~ beginnePartie("cedarCreek.atomschach")
    -> END

=== lehre_dex_danach ===
{lehrpartieAusgang:
- "sieg": Probelauf bestanden. #sprecher:dex #stimmung:froh
- "remis": Probelauf unentschieden. Auch ein Ergebnis. #sprecher:dex #stimmung:laechelt
- "abgebrochen":
    ~ lehreAtomschachOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:dex #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Probelauf abgebrochen. Macht nichts, dafür ist er da.|Und das bei wenig Strom. Zähl vorher, was mitfliegt.} #sprecher:dex #stimmung:nachdenklich
}
Jetzt aber richtig? #sprecher:dex #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("cedarCreek.atomschach")
    -> END
+ [„Nicht jetzt.“]
    -> END
