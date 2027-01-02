// Ort: Heimatmuseum im alten Bahnhof von Ironwood (Akt 2). Figur: Mr. Teague. Gegenstände:
// Postsack (Quest ironwood.postsack, Runde ironwood.siegelStellung, Fund umschlag), Vitrine mit
// der Zeitung von 1858 (Quest ironwood.erinnerungBird, Runde ironwood.erinnerungBird), Fund
// „Funke aus Glas“.
// Szenen der Story-Bibel: 41 Der leere Umschlag (E4.3, Auflösung erst in Akt 3), 47 Erinnerung:
// Die Zeitung von 1858 (Zugerraten Bird gegen Morphy, mit Schwarz).
// Einstiege wie in orte.json: teague, postsack, vitrine, fund_glasfunke.
// Nach dem Abspann, Abenteuer 4 „Die übrigen Säcke“ (Abschnitt am Ende der Datei).
// Variablen: siegelStellungBestanden und erinnerungBirdBestanden setzt die Hülle (R42).

EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)

VAR teagueGetroffen = false
VAR siegelStellungBestanden = false
VAR umschlagGeoeffnet = false
VAR erinnerungBirdBestanden = false
VAR glasfunkeGefunden = false
// Kapitel 26 (Roman): das Gespräch über den Mut nach der Erinnerung, einmal.
VAR birdNachgesprochen = false
VAR held = "Du"
VAR hankGetroffen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
// Abenteuer 4 (docs/spiel/34_Nach_dem_Abspann.md): epilogGesehen setzt maple-falls-dachboden.ink,
// ironwoodSaeckeSiegelBestanden die Hülle nach der Runde ironwood.saeckeSiegel; saeckeBegonnen,
// saeckeBriefe und saeckeFertig diese Datei. Die Briefe stellen maple-falls-aussen.ink (Calloway),
// cedar-creek-aussen.ink (Kettering) und herausforderer-4.ink (Opa Heinz) zu.
VAR epilogGesehen = false
VAR saeckeBegonnen = false
VAR saeckeBriefe = false
VAR saeckeFertig = false
VAR ironwoodSaeckeSiegelBestanden = false
VAR briefCallowayZugestellt = false
VAR briefKetteringZugestellt = false
VAR briefHeinzZugestellt = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

=== teague ===
{not amplatz: -> teague_unterwegs}
{epilogGesehen and not saeckeFertig: -> saecke}
{saeckeFertig: -> saecke_danach}
{teagueGetroffen:
    {~Die Bahnhofsuhr stelle ich jeden Tag. Sie geht jeden Tag nach.|Joe spielt seit vierzig Jahren das Damengambit. Sag ihm nicht, dass ich das verraten habe.|Ein Siegel bricht man nicht. Man löst es.} #sprecher:teague #stimmung:laechelt
    -> END
}
~ teagueGetroffen = true
// Kapitel 26 (Roman): Mr. Teague führt durch den Schalterraum, als wäre es ein Schloss.
An der Tür hängt ein handgemaltes Schild: „Geöffnet, wenn Mr. Teague da ist.“ #sprecher:erzaehler #geraeusch:standuhr
Mr. Teague ist da. Achtzig, so dünn, dass die Weste um ihn herum steht. #sprecher:erzaehler
Fahrpläne von 1890. Die Lampe eines Streckenwärters. Und eine Bahnhofsuhr, die ich jeden Tag stelle. #sprecher:teague #stimmung:laechelt
Sie geht jeden Tag nach. #sprecher:teague #stimmung:laechelt
Und die Säcke dort in der Ecke {umschlagGeoeffnet:waren lange mein Kummer. Seit du einen geöffnet hast, schlafe ich besser.|sind mein Kummer.} #sprecher:teague #stimmung:nachdenklich
-> END

=== postsack ===
{
- saeckeFertig:
    Zwei Säcke sind entsiegelt und sauber wieder zugebunden. Der dritte trägt sein Siegel noch. #sprecher:erzaehler
    -> END
- umschlagGeoeffnet:
    Die Postsäcke liegen in der Ecke. Einen habt ihr geöffnet, Mr. Teague hat ihn sorgfältig wieder zugebunden. #sprecher:erzaehler
    -> END
- siegelStellungBestanden: -> postsack_offen
}
Säcke aus Segeltuch, steif vom Alter, übereinandergelegt, jeder mit einem Klumpen Wachs versiegelt. #sprecher:erzaehler
{not teagueGetroffen:
    Ein sehr alter Mann in einer Weste kommt herüber. Er hütet das Museum. #sprecher:erzaehler #gehe:teague>held
}
Post von achtzehnhundertsechsundsechzig. Die Strecke war drei Monate zu, und der Postmeister hatte das Fieber. #sprecher:teague #stimmung:nachdenklich #schwenk:12,8
Dann kam ein neuer Postmeister, dann eine neue Bahn, dann kam ich. Niemand hat sie je geöffnet. #sprecher:teague #stimmung:nachdenklich
+ [„Warum nicht?“]
- Weil man ein Siegel nicht bricht, mein Kind. Man löst es. #sprecher:teague #stimmung:laechelt
Ins Wachs sind kleine Figuren in einem Gitter gedrückt. #sprecher:erzaehler #bild:siegel_stellung
Der alte Postmeister war ein Schachnarr. Wer die Aufgabe löst, darf den Sack öffnen. #sprecher:teague #stimmung:laechelt
Ich bin zu alt für Rätsel. #sprecher:teague #stimmung:laechelt
{hankGetroffen:
    Eine Fesselung. Hank hat sie dir gezeigt: „Gefesselt. Nicht bewegen. Wie ich nach der Nachtschicht.“ #sprecher:erzaehler
- else:
    Eine Fesselung. Eine Figur, die nicht wegkann, weil hinter ihr etwas Wertvolleres steht. #sprecher:erzaehler
}
+ [Die Stellung lösen]
    ~ beginneAufgaben("ironwood.siegelStellung")
    -> END
+ [Nicht jetzt]
    -> END

=== postsack_offen ===
// Klangplan S37: Beim Absender fällt auch das Ticken weg; mindestens fünf Sekunden Stille,
// nicht füllen. Danach Ambroses Thema auf dem Cello (`ambrose.cello`).
~ umschlagGeoeffnet = true
Mr. Teague löst das Wachs mit dem Daumennagel, ganz vorsichtig. Es zerfällt zu Krümeln. #sprecher:erzaehler #klang:wachs #gehe:teague>held
Briefe, gebündelt mit Schnur. Rechnungen. #sprecher:erzaehler
Eine Postkarte mit einem Dampfschiff. #sprecher:erzaehler
Zuunterst ein Umschlag aus dickem, gelblichem Papier. Die Schrift ist klein und senkrecht, wie mit dem Lineal gezogen. #sprecher:erzaehler #bild:umschlag_hale
„An Mr. A. Whitlock, Esq., New Orleans, Louisiana.“ #sprecher:erzaehler
In der Ecke, noch kleiner: „J. Hale.“ #sprecher:erzaehler #geraeusch:aus #musik:aus
Die Klappe ist offen. Der Umschlag ist leer. #sprecher:erzaehler
Sonderbar. Der Brief muss herausgefallen sein. #sprecher:teague #stimmung:ueberrascht
Es gab damals eine Verordnung, bei Fieber … #sprecher:teague #stimmung:ueberrascht
// Nach dem Abschied (abschiedGesehen) spricht Ambrose nicht mehr: gleich weiter mit Mr. Teague.
{not ambroseDa(): -> umschlag_leer}
Ambrose steht so still, wie du ihn noch nie gesehen hast. #sprecher:erzaehler #pause:5
Er hat mir geschrieben. #sprecher:ambrose #stimmung:still #musik:ambrose.cello
Nachdem ich … Achtzehnhundertsechsundsechzig. #sprecher:ambrose #stimmung:nachdenklich
Im Winter. Da war ich schon unterwegs. #sprecher:ambrose #stimmung:nachdenklich #pause
Er hat geschrieben, und ich war schon unterwegs. #sprecher:ambrose #stimmung:bitter
* [„Was stand drin?“]
- Ich weiß es nicht. #sprecher:ambrose #stimmung:nachdenklich
Er streckt die Hand nach dem Umschlag aus. Sie geht hindurch. #sprecher:erzaehler #bild:aus
Ich weiß es nicht, {held}. Ich habe hundertsechzig Jahre lang geglaubt, er habe geschwiegen. #sprecher:ambrose #stimmung:traurig
-> umschlag_leer

= umschlag_leer
Mr. Teague sieht dich über die Brille an. #sprecher:erzaehler #bild:aus
Du kennst den Namen. #sprecher:teague #stimmung:ueberrascht
* [„Ein bisschen.“]
- Er nickt langsam. #sprecher:erzaehler
Nimm ihn mit. Ein leerer Umschlag gehört niemandem. #sprecher:teague #stimmung:nachdenklich
Vielleicht findest du, was hineingehört. #sprecher:teague #stimmung:nachdenklich
~ gibFund("umschlag")
-> END

=== vitrine ===
{erinnerungBirdBestanden and not birdNachgesprochen: -> vitrine_mut}
// Die Hülle öffnet vitrine_mut nach der Runde von selbst (runden.json, danach), auch ohne Bestehen.
{erinnerungBirdBestanden:
    In der Vitrine liegt die Zeitung von 1858. {ambroseDa():Ambrose sieht sie nicht mehr an.} #sprecher:erzaehler
    -> END
}
// Zwischen Tiefpunkt und Versöhnung schweigt Ambrose (22.12.2026): Seine Erinnerung wartet, bis er wieder spricht.
{not ambroseDa() and not abschiedGesehen: -> vitrine_still}
In der Vitrine liegt eine vergilbte Zeitung, aufgeschlagen bei einem kleinen gedruckten Schachbrett. #sprecher:erzaehler
{not ambroseDa(): -> allein}
Die habe ich gelesen. In der Nacht nach dem Match – vier zu drei. #sprecher:ambrose #stimmung:alt #szenenbild:vitrineBird
Ich wollte nie wieder eine Figur anrühren. Auf dem Tisch lag diese Zeitung, sechs Wochen alt, aus London. #sprecher:ambrose #stimmung:bitter
Der junge Morphy gegen einen Mann namens Bird. Ich habe sie nachgespielt. #sprecher:ambrose #stimmung:nachdenklich
Zwanzigmal. Bis es hell wurde. #sprecher:ambrose #stimmung:nachdenklich
+ [„Zeig sie mir.“]
    ~ beginneAufgaben("ironwood.erinnerungBird")
    -> END
+ [„Nicht jetzt.“]
    -> END

// Nach dem Abschied (abschiedGesehen) erzählt Ambrose nicht mehr; {held} spielt die Partie aus der
// Zeitung allein nach.
= allein
Unter dem Brett stehen die Züge: Morphy gegen Bird, London 1858. #sprecher:erzaehler
+ [Die Partie nachspielen]
    ~ beginneAufgaben("ironwood.erinnerungBird")
    -> END
+ [Weitergehen]
    -> END

=== vitrine_still ===
In der Vitrine liegt eine vergilbte Zeitung, aufgeschlagen bei einem kleinen gedruckten Schachbrett. Du wartest einen Moment. Aus dem Rucksack kommt kein Wort. #sprecher:erzaehler
-> END

// Kapitel 26, Schluss: was Ambrose in dieser Nacht gelernt hat.
// Kapitel 26, Schluss: was Ambrose in dieser Nacht gelernt hat (Gutachten L1.10).
=== vitrine_mut ===
// Nachgespielt ein zweites Mal (Rückmeldung, Wunsch des Autors, 19.11.2026): ein Satz statt Stille.
{birdNachgesprochen:
    Du siehst noch einmal durch das Glas der Vitrine. Den Turm mitten ins Nichts siehst du jetzt schneller. #sprecher:erzaehler
    -> END
}
~ birdNachgesprochen = true
Ein Turm, zum Schlagen hingestellt, mitten ins Nichts. Dann die Dame, quer über das ganze Brett, an den Rand. #sprecher:erzaehler
Es dauert drei Züge, bis du siehst, warum. #sprecher:erzaehler
{not ambroseDa(): -> END}
Er verlor nie den Mut. Das habe ich in dieser Nacht gelernt. #sprecher:ambrose #stimmung:nachdenklich
Nicht, wie man opfert. Wie man am nächsten Morgen aufsteht. #sprecher:ambrose #stimmung:nachdenklich
{umschlagGeoeffnet: Er sieht auf den Umschlag in deiner Hand. #sprecher:erzaehler}
Ich schon. Ich habe den Mut verloren – einen Abend lang. #sprecher:ambrose #stimmung:bitter
* [„Nur einen?“]
- Er antwortet nicht gleich. #sprecher:erzaehler #pause
Nein. Wenn ich ehrlich bin. #sprecher:ambrose #stimmung:still
Länger. #sprecher:ambrose #stimmung:still
-> END

=== fund_glasfunke ===
{glasfunkeGefunden:
    Auf dem Schaukasten liegt nichts mehr. Drinnen nur altes Glas. #sprecher:erzaehler
    -> END
}
// Plausibilität Akt 2 (11.12.2026): Ein Wärter verschenkt nichts aus der Sammlung; der Splitter
// liegt oben auf dem Schaukasten (Bild von S3, 23.12.2026).
Oben auf einem Schaukasten funkelt etwas: ein kleiner Glassplitter, geschliffen wie ein Edelstein. Ein Funke aus Glas. #sprecher:erzaehler
Mr. Teague nickt: „Nimm ihn. Der gehört nicht zur Sammlung, den hat wohl ein Besucher liegen lassen.“ #sprecher:erzaehler #schwenk:teague
~ gibFund("glasfunke")
// Erst hier (23.12.2026): Die Variable nimmt den Funken auf der Karte aus dem Schaukasten.
~ glasfunkeGefunden = true
{ambroseDa():
    Hübsch. Aber in meinem Kaffeehaus hätte er nicht gebrannt. #sprecher:ambrose #stimmung:laechelt #schwenk:held
}
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== siegel_rueckmeldung ===
{siegelStellungBestanden: -> postsack}
Das Wachs hält noch. #sprecher:erzaehler
Nimm dir Zeit, mein Kind. Das Siegel hat so lange gewartet, es wartet auch noch einen Versuch. #sprecher:teague #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt teague zu manchen Stunden
// woanders hin (Bank draußen, nachts an der Theke der Kantine);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== teague_unterwegs ===
{ablauf == "nacht": In der Kantine steht Mr. Teague am Ende der Tischreihe, einen Becher Tee in der Hand, und erzählt von früher.|Mr. Teague sitzt draußen auf einer Bank, den Museumsschlüssel an einer Schnur um den Hals.} #sprecher:erzaehler
Das Museum ist zu. Es hat ja nur geöffnet, wenn ich da bin. #sprecher:teague #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Nach dem Abspann: die übrigen Säcke

// Abenteuer 4 (docs/spiel/34_Nach_dem_Abspann.md): Mr. Teague will die Post von 1866 endlich
// zustellen, an die Familien von heute. Quest ironwood.uebrigeSaecke: das Siegel des zweiten Sacks
// lösen (Runde ironwood.saeckeSiegel, Spieß und Abzug, Kapitel 7), drei Briefe zustellen (Reihenfolge
// frei, Ziele als Umwege in quests.json), zurück zu Mr. Teague: Dankschreiben an der Wand (Möbel mit
// wenn saeckeFertig in szenen/ironwood-museum.json), Sanduhr und Siegelwachs. Der dritte Sack bleibt
// zu, für das nächste Kind. Ambrose schweigt (Leitplanke 1); die Sanduhr liegt nur als Ding im Sack.
=== saecke ===
{
- not saeckeBegonnen: -> saecke_beginn
- not ironwoodSaeckeSiegelBestanden: -> saecke_siegel_angebot
// Ohne die Briefe ginge die Quest nicht weiter (pfeilneben.cjs, 25.12.2026: abgebrochene Rückmeldung).
- not saeckeBriefe: -> saecke_offen
- briefCallowayZugestellt and briefKetteringZugestellt and briefHeinzZugestellt: -> saecke_ende
- else: -> saecke_unterwegs
}

=== saecke_beginn ===
~ saeckeBegonnen = true
~ teagueGetroffen = true
Mr. Teague zieht gerade seine Taschenuhr auf. Als er dich sieht, klappt er sie zu. #sprecher:erzaehler
Du bist wiedergekommen. Ich habe es keinem gesagt, aber ich habe gewartet. #sprecher:teague #stimmung:laechelt
Zwei Säcke sind noch versiegelt. Der Postmeister hat in jedes Wachs eine Stellung gedrückt. #sprecher:teague #stimmung:nachdenklich
Der erste hatte eine Fesselung. Dieser hier hat etwas Gemeineres. #sprecher:teague #stimmung:nachdenklich
Ins Wachs ist ein Turm gedrückt, der Schach gibt. Der König muss zur Seite, und dahinter steht der zweite Turm ohne Schutz. #sprecher:erzaehler #brett:turmspiess.1
Ein Spieß. Vorne das Wertvolle, hinten das, was man eigentlich will. #sprecher:teague #stimmung:laechelt
Ich will die Briefe zustellen. An die Familien von heute. Hundertsechzig Jahre Verspätung, das ist auch für die Post viel. #sprecher:teague #stimmung:laechelt
-> saecke_siegel_angebot

=== saecke_siegel_angebot ===
Löst du es? Ich halte das Licht. #sprecher:teague #stimmung:laechelt
+ [Das Siegel lösen]
    ~ beginneAufgaben("ironwood.saeckeSiegel")
    -> END
+ [„Später.“]
    Das Siegel hat lange gewartet. Ein paar Tage mehr schaden ihm nicht. #sprecher:teague #stimmung:laechelt
    -> END

// Rückmeldung nach der Runde (runden.json `danach`): nicht gelöst ein Satz und eine Wahl, gelöst
// öffnet Mr. Teague den Sack und nennt die drei Empfänger (nächste Ziele).
=== saecke_siegel_danach ===
{ironwoodSaeckeSiegelBestanden: -> saecke_offen}
Das Wachs hält noch. Mr. Teague dreht den Sack ein wenig zum Licht. #sprecher:erzaehler
+ [„Noch einmal.“]
    ~ beginneAufgaben("ironwood.saeckeSiegel")
    -> END
+ [„Später.“]
    Nimm dir Zeit, mein Kind. Ich habe sie auch. #sprecher:teague #stimmung:laechelt
    -> END

=== saecke_offen ===
~ saeckeBriefe = true
Mr. Teague löst das Wachs mit dem Daumennagel. Im Sack liegen Rechnungen, Frachtbriefe und drei Briefe mit Adressen, die man noch lesen kann. #sprecher:erzaehler #klang:wachs
Er hält sie einzeln ins Licht und liest vor. #sprecher:erzaehler
„An Miss Hattie Calloway, Maple Falls.“ Da wohnt heute noch eine Calloway, gegenüber dem alten Whitlock-Haus. #sprecher:teague #stimmung:nachdenklich
„An Mr. Amos Kettering, Landvermesser, Cedar Creek.“ In Cedar Creek fährt ein Kettering den Bus. #sprecher:teague #stimmung:nachdenklich
„An den Schiffer der Margarethe, Lockport.“ Frag in Lockport am Südkai nach einem alten Schiffer. Die wissen, wem welcher Kahn gehörte. #sprecher:teague #stimmung:nachdenklich
Er legt dir die drei Briefe in die Hand, als wären sie aus Glas. #sprecher:erzaehler
Ich bin zu alt für die Bahn. Aber nicht zu alt zum Warten. #sprecher:teague #stimmung:laechelt
-> END

=== saecke_unterwegs ===
Mr. Teague zählt an den Fingern ab, wer noch auf seinen Brief wartet. #sprecher:erzaehler
{not briefCallowayZugestellt: Miss Hattie Calloway, Maple Falls. Frag gegenüber dem alten Whitlock-Haus. #sprecher:teague #stimmung:nachdenklich}
{not briefKetteringZugestellt: Der Landvermesser Kettering, Cedar Creek. Der Busfahrer dort heißt auch so. #sprecher:teague #stimmung:nachdenklich}
{not briefHeinzZugestellt: Der Schiffer der Margarethe, Lockport. Frag am Südkai. #sprecher:teague #stimmung:nachdenklich}
Ich warte hier. Das kann ich gut. #sprecher:teague #stimmung:laechelt
-> END

=== saecke_ende ===
~ saeckeFertig = true
Mr. Teague hört zu, als du von den drei Briefen erzählst. Bei der Kiste, die fehlt, muss er lachen. #sprecher:erzaehler
Eine ganze Kiste Schachfiguren, unterwegs verloren gegangen. Der alte Postmeister hätte sich gefreut. #sprecher:teague #stimmung:lacht
Gestern kam das hier. Mrs. Calloway hat es aufgesetzt, die anderen beiden haben unterschrieben. #sprecher:teague #stimmung:laechelt
Er zeigt in den Nebenraum. Wo die alte Infotafel hing, soll der Rahmen hin: ein Brief von heute, drei Unterschriften, und unten „Danke für die Post.“ #sprecher:erzaehler
Im zweiten Sack lag noch etwas, ganz unten, unter den Frachtbriefen. Eine Spielkarte mit einer Sanduhr, fast leer. #sprecher:erzaehler
// Plausibilität (11.12.2026): Teague hat die Karten des Helden beim Sortieren gesehen.
Wer weiß, was die in der Post wollte. Du hast beim Sortieren solche Karten aus der Tasche gezogen, ich hab es gesehen. Die gehört zu dir. #sprecher:teague #stimmung:laechelt
Er schiebt dir dazu einen Krümel rotes Wachs über das Pult. #sprecher:erzaehler
~ gibFund("siegelwachs")
Den letzten Sack stellt er zurück in die Ecke, das Siegel unberührt. #sprecher:erzaehler
Den heben wir auf. Für das nächste Kind. #sprecher:teague #stimmung:laechelt
-> END

=== saecke_danach ===
{~Das Dankschreiben hängt gerade. Ich prüfe es jeden Morgen, gleich nach der Uhr.|Den dritten Sack mache ich nicht auf. Der wartet auf jemanden, der noch nicht weiß, dass er kommt.|Mrs. Calloway hat mir geschrieben. Sie verliert jetzt langsamer, sagt sie.} #sprecher:teague #stimmung:laechelt
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
