// Ort: Antiquariat im alten Bahnhof von Desert Springs (Akt 3). Figur: Mr. Okoro (Story-Bibel
// 18.4 und 19.6).
//
// Szene der Bibel (Abschnitt 20): 76 Der Brief (Quest desertSprings.brief, E4): das Siegel mit
// derselben Stellung wie auf dem Umschlag aus Ironwood (Runde desertSprings.siegel), Hales Brief
// von 1866, Partiefragment 7. Einstieg wie in orte.json: okoro.
//
// Hales Brief ist ein Fund (gibFund); Mr. Okoro hat den Laden desertSprings.antiquariat. Variablen: siegelBestanden und gefundenUmschlag setzt die Hülle (R42);
// dotOkoroErzaehlt setzt desert-springs-garage.ink; briefGelesen setzt diese Datei.

EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
EXTERNAL oeffneLaden(laden)
EXTERNAL beginnePartie(begegnung)

// Plausibilität Nebenquests (11.12.2026): Die Revanche hängt am Ausgang des Finales (setzt die Hülle, R42).
VAR ausgangCapitalArenaFinale = ""
VAR okoroGetroffen = false
// Tagesablauf mit Leben (16.12.2026): Die App setzt beim Ansprechen amplatz und tageszeit (regeln/ortstreue.ts).
VAR amplatz = true
VAR tageszeit = "tag"
VAR dotOkoroErzaehlt = false
VAR siegelBestanden = false
VAR gefundenUmschlag = false
VAR umschlagGeoeffnet = false
VAR briefGelesen = false
VAR abschiedGesehen = false
VAR leihgabeErzaehlt = false
VAR angesprochen = false
VAR held = "Du"
// Gutachten M1.10: Wer „Nicht jetzt“ wählt, hört die Kellerszene nicht noch einmal.
VAR kisteGesehen = false
// Die Kisten stehen von da an im Bild auf dem Tresen (Text gegen Bild, 28.12.2026).
VAR kisteOben = false
VAR kisteSiebenOben = false
// Nach dem Abspann, Abenteuer 3 „Kiste sieben“ (Abschnitt am Ende der Datei).
VAR epilogGesehen = false
VAR kisteBegonnen = false
VAR kisteSiebenFertig = false
VAR ausgangDesertSpringsRevanche = ""
VAR desertSpringsKisteSiebenBestanden = false
VAR rivalin = false
VAR notizbuchseiteFotografiert = false
VAR rivale = "Victor"
VAR rv_er = "er"
VAR rv_Er = "Er"
VAR rv_ihn = "ihn"
VAR rv_Ihn = "Ihn"
VAR rv_ihm = "ihm"
VAR rv_Ihm = "Ihm"
VAR rv_sein = "sein"
VAR rv_Sein = "Sein"

=== okoro ===
{not amplatz: -> okoro_unterwegs}
{
- epilogGesehen and not kisteSiebenFertig: -> okoro_kiste_sieben
- briefGelesen: -> okoro_alltag
- siegelBestanden: -> okoro_brief
- dotOkoroErzaehlt: -> okoro_kiste
- okoroGetroffen: -> okoro_alltag
- else: -> okoro_erstes_treffen
}

=== okoro_erstes_treffen ===
~ okoroGetroffen = true
Bücher bis unter die Decke, in Stapeln auf dem Boden, zwischen denen schmale Wege führen. Hier wird nichts nass. #sprecher:erzaehler #geraeusch:antiquariat
Hier hält sich alles. #sprecher:erzaehler
Hinter einem Schreibtisch, der einmal ein Fahrkartenschalter war, klebt ein Mann einen Buchrücken. #sprecher:erzaehler
Okoro. Bücher, Karten, alte Fahrpläne. #sprecher:okoro #stimmung:laechelt
Was hier liegt, hat schon einmal jemandem gehört. #sprecher:okoro #stimmung:laechelt
-> okoro_laden

=== okoro_kiste ===
{kisteGesehen:
    Das Blatt mit dem Siegel liegt noch auf dem Schalter. #sprecher:erzaehler
    -> kiste_wahl
}
// Kapitel 44 (Roman): sieben Kisten im Keller, Ambroses eigene Briefe nach Jahren gebündelt,
// das Siegel mit einer Fesselung wie in Ironwood.
~ okoroGetroffen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 24): Der Held stand hinter dem Schalter neben Mr. Okoro; er geht davor.
Dot hat dich geschickt? Der Kram von dem Brückenbauer liegt im Keller. #sprecher:okoro #stimmung:nachdenklich #geraeusch:antiquariat
Mein Vorgänger hat ihn mit dem Gebäude von der Bahn übernommen. #sprecher:okoro #stimmung:nachdenklich
Pläne, Rechnungen, ein Sextant. Ich wollte es immer durchsehen. #sprecher:okoro #stimmung:laechelt
Dann kam immer ein Buch dazwischen. #sprecher:okoro #stimmung:laechelt
{gefundenUmschlag:
    Du legst den Umschlag aus Ironwood auf den Schalter. Mr. Okoro sieht ihn lange an. #sprecher:erzaehler
}
Warte. Ich hole dir die Kiste herauf. #sprecher:okoro #stimmung:neutral
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 25, 26): Keine Kellertreppe; seit der Theke mit Klappe (S3) bleibt Okoro dahinter, die Luke liegt hinter dem Schalter.
Er geht zur Bodenluke in der linken Ecke, klappt sie auf und holt eine staubige Kiste herauf. #sprecher:erzaehler
~ kisteOben = true
Er stellt sie auf den Schalter. In der Kiste Briefe, gebündelt mit Schnur, jedes Bündel ein Jahr: 1863, 1864, 1865 … #sprecher:erzaehler #bild:briefbuendel #moebel:ds28Kellerkiste
Die Schrift darauf ist schräg und ungeduldig. Meine. #sprecher:ambrose #stimmung:still #bild:aus
Er hat sie aufgehoben. Jeden. #sprecher:ambrose #stimmung:still
Unter dem Bündel 1866 liegt ein einzelnes Blatt, zweimal gefaltet, mit Wachs verschlossen. Ins Wachs ist eine Stellung gedrückt. #sprecher:erzaehler #moebel:ds28BlattSiegel
// Lektorat 1.12.2026: Postsack und leerer Umschlag kennt nur, wer das Siegel in Ironwood gelöst hat
// (Nebenquest ironwood.postsack).
{umschlagGeoeffnet:Wieder eine Fesselung. Eine andere, schwerer.|Eine Fesselung, und keine leichte.} #sprecher:erzaehler
Wer mit der Post spielte, drückte dem anderen eine Stellung aufs Siegel. Wer sie nicht löste, hatte den Brief nicht verdient. #sprecher:ambrose #stimmung:nachdenklich
{umschlagGeoeffnet:Er hat ihn versiegelt und nicht in den Umschlag gelegt. Der Umschlag ging leer hinaus.|Er hat ihn versiegelt. Und dann ist er hier liegen geblieben, statt zu mir zu reisen.} #sprecher:ambrose #stimmung:ueberrascht
Hale. Der Mann, der jede Niete signiert. #sprecher:ambrose #stimmung:ueberrascht
* [„Ein Fehler.“]
- Sein einziger, soweit ich weiß. #sprecher:ambrose #stimmung:lachtOhneSpott
~ kisteGesehen = true
-> kiste_wahl

= kiste_wahl
+ [Die Stellung lösen]
    ~ beginneAufgaben("desertSprings.siegel")
    -> END
+ [„Nicht jetzt.“]
    Die Briefe warten schon lange. Ein paar Tage mehr schaden nicht. #sprecher:okoro #stimmung:laechelt
    -> END

=== okoro_brief ===
// Klangplan S57: Der Brief wird ohne Musik gelesen (nur die Glühbirne); nach „Ich warte.“
// mindestens fünf Sekunden Stille; dann ambrose.hale (Kanon, am Schluss einstimmig).
~ briefGelesen = true
Du brichst das Wachs. #sprecher:erzaehler #klang:siegel #musik:aus #geist:ambrose #gehe:ambrose>14,5
Zwölf Zeilen. Senkrecht, gerade, jede gleich lang. #sprecher:erzaehler #bild:hales_brief
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 27): Ambrose verschwand für das ganze Vorlesen.
Du liest laut, bei einer Glühbirne, für jemanden, der sehr lange gewartet hat. #sprecher:erzaehler #geist:ambrose
„Whitlock, mein neununddreißigster Zug ist seit Dienstag unterwegs zu Ihnen. Sie werden zurückschlagen müssen.“ #sprecher:erzaehler
„Danach stehen wir in einem Endspiel, und ich weiß nicht, wie es ausgeht. Ich weiß es zum ersten Mal nicht, und es gefällt mir.“ #sprecher:erzaehler
„Ich habe Ihnen 1859 ein Wort geschrieben, für das ich mich seither schäme. Ich hielt Ihr Spiel für Leichtsinn.“ #sprecher:erzaehler
„Ich habe sieben Jahre und diese Partie gebraucht, um zu begreifen, dass es Mut war. Und dass ich davon zu wenig habe.“ #sprecher:erzaehler
„Ein Endspiel spielt man nicht mit der Post. Kommen Sie nach Norden.“ #sprecher:erzaehler
„Wir spielen die letzten Züge an einem Brett, von Angesicht zu Angesicht. Ich lasse ein Zimmer richten.“ #sprecher:erzaehler
„Ich warte.“ #sprecher:erzaehler
„J. Hale“ #sprecher:erzaehler #pause:5
Ambrose hat die Hand vor den Mund gelegt. Seine Schultern beben, und du hörst nichts, das ist schlimmer. #sprecher:erzaehler #bild:aus #pause:3 #geist:ambrose #szenenbild:okoroBrief
Er hat gewartet. #sprecher:ambrose #stimmung:riss #musik:ambrose.hale
Er hat wirklich gewartet. Er hat ein Zimmer richten lassen. #sprecher:ambrose #stimmung:ueberrascht
Mut. Er schreibt, es war Mut. #sprecher:ambrose #stimmung:ueberrascht
Der Mann, der es „bemerkenswert unnötig“ genannt hat. #sprecher:ambrose #stimmung:ueberrascht
* [„Er hat sich geschämt.“]
- Sieben Jahre lang. Und ich habe ihn sieben Jahre lang gehasst, für ein einziges Wort. #sprecher:ambrose #stimmung:bitter #szenenbild:aus #geist:ambrose
Wir waren zwei Dickköpfe, {held}. Zwei Dickköpfe, und zwischen uns ein Land und {umschlagGeoeffnet:ein Postmeister mit Fieber|ein Brief, der nie abging}. #sprecher:ambrose #stimmung:lachtOhneSpott
Er hat auf mich gewartet und ich auf ihn. Und jeder hat gedacht, der andere schweigt. #sprecher:ambrose #stimmung:nachdenklich
* [„Wie Big Joe und Mama.“]
- Wie die halbe Welt, fürchte ich. #sprecher:ambrose #stimmung:laechelt
Auf der Rückseite stehen vier Züge, sauber untereinander. #sprecher:erzaehler
Neunundzwanzig bis zweiunddreißig. Zur Kontrolle. #sprecher:ambrose #stimmung:nachdenklich
Damit wir dieselbe Stellung aufbauen, wenn ich ankomme. #sprecher:ambrose #stimmung:nachdenklich
Zwei Umschläge am selben Dienstag. Der mit dem Zug kam an. #sprecher:ambrose #stimmung:bitter
{umschlagGeoeffnet:Der mit der Einladung blieb leer in einem Postsack liegen.|Die Einladung ist nie abgegangen.} #sprecher:ambrose #stimmung:bitter
Den Brief hat er auf seinem Tisch gefunden, als es zu spät war, und nie geöffnet. #sprecher:ambrose #stimmung:still
// Die fehlende Seite kennt nur, wer die Vitrine in Silicon Bay gesehen hat (24.12.2026).
{notizbuchseiteFotografiert:
    Seine Antwort auf meinen letzten Zug hat er nie abgeschickt. An wen auch. #sprecher:ambrose #stimmung:still
    Sie steht auf der Seite, die fehlt. #sprecher:ambrose #stimmung:still
- else:
    Und auf meinen letzten Zug kam keine Antwort mehr. #sprecher:ambrose #stimmung:still
}
{gefundenUmschlag:
    Du faltest den Brief und legst ihn in den Umschlag aus Ironwood. Er passt genau. #sprecher:erzaehler
}
~ gibFund("halesBrief")
Mr. Okoro sieht dein Gesicht und fragt nichts. #sprecher:erzaehler
Manche Bücher stehen fünfzig Jahre im Regal, bis jemand sie braucht. Das ist kein Unglück. #sprecher:okoro #stimmung:laechelt
Das ist ein Antiquariat. #sprecher:okoro #stimmung:laechelt
-> END

=== okoro_alltag ===
{abschiedGesehen and briefGelesen and not leihgabeErzaehlt: -> okoro_leihgabe}
{~Eine Fahrkarte von 1923, ein Kochbuch ohne Umschlag. Alles hat seinen Preis, nur nicht die Geschichten.|{briefGelesen:Der Sextant aus dem Keller ist verkauft. An eine Frau, die noch nie das Meer gesehen hat.|Unten im Keller stehen Kisten von der Bahn. Pläne, Rechnungen, ein Sextant.}|Lies langsam. Bücher laufen nicht weg.} #sprecher:okoro #stimmung:laechelt
-> okoro_laden

// Leihgabe (Befund X3 „Wechsel ohne Text“, 12.12.2026): Nach dem Finale steht Hales Brief in einer Vitrine
// (Kartenfassung desert-springs-antiquariat-leihgabe); Okoro erzählt es einmal.
=== okoro_leihgabe ===
~ leihgabeErzaehlt = true
{angesprochen:Okoro nickt zur neuen Vitrine unter der Bahnhofsuhr hinüber.|Unter der Bahnhofsuhr steht eine neue Vitrine.} Darin liegt Hales Brief von 1866, aufgeschlagen unter Glas. #sprecher:erzaehler #schwenk:11,3
Den Brief habe ich ausgestellt, als Leihgabe. Die Leute sollen ihn lesen können, nicht nur ich. #sprecher:okoro #stimmung:laechelt #schwenk:held
-> okoro_laden

=== okoro_laden ===
~ oeffneLaden("desertSprings.antiquariat")
// Spielverlauf X8 (1.1.2027): Der Laden öffnet nach dem Gespräch; vorher sagt Okoro noch, dass man stöbern darf.
{~Sieh dich ruhig um.|Blättern darfst du. Zurückstellen auch.|Such dir etwas aus, ich klebe hier weiter.} #sprecher:okoro #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Nach dem Abspann: Kiste sieben

// Abenteuer 3 (docs/spiel/34_Nach_dem_Abspann.md): Der Anrufer aus Silicon Bay, bei dem Mr. Okoro
// immer auflegt, war {rivale}. {rivale} will nichts kaufen, nur sehen, was der alte Hale
// hinterlassen hat. Mr. Okoro lässt niemanden in den Keller, der wie ein Vertrag redet, und will
// die beiden erst spielen sehen. Quest desertSprings.kisteSieben: Revanche (desertSprings.revanche,
// jeder Ausgang führt weiter), Studie im Keller (Runde desertSprings.kisteSieben, Endspiele),
// Hales Heft für {rivale}, der Rechenschieber für {held}. Ambrose schweigt (Leitplanke 1).
// Abweichung vom Konzept: {rivale} wartet im Antiquariat (Figur desertSprings.victor, orte.json),
// nicht vor der Tür; die Studie ist eine Aufgabenrunde statt Zugerraten aus einer Abbildung.
// Variablen: ausgangDesertSpringsRevanche und desertSpringsKisteSiebenBestanden setzt die Hülle;
// epilogGesehen maple-falls-dachboden.ink; kisteBegonnen und kisteSiebenFertig diese Datei.
=== victor ===
{
- not kisteBegonnen: -> kiste_beginn
- ausgangDesertSpringsRevanche == "" or ausgangDesertSpringsRevanche == "abgebrochen": -> kiste_revanche_angebot
- not desertSpringsKisteSiebenBestanden: -> kiste_keller_angebot
- else: -> kiste_ende
}

=== kiste_beginn ===
~ kisteBegonnen = true
{rivale} steht vor dem Tresen, den Rucksack noch auf dem Rücken, und sieht sich nach dir um. #sprecher:erzaehler
Du bist gekommen. Gut. Allein redet er nicht mit mir. #sprecher:victor #stimmung:froh
Mr. Okoro sieht von seinem Buchrücken auf, erst zu {rivale}, dann zu dir. #sprecher:erzaehler #schwenk:okoro
Silicon Bay. Die Stimme am Telefon. Ich dachte, es ist die Firma. #sprecher:okoro #stimmung:nachdenklich
Die rufen jedes Jahr an und wollen den Keller kaufen. Mit allem drin. #sprecher:okoro #stimmung:nachdenklich
Ich will nichts kaufen. Ich will nur sehen, was der alte Hale hinterlassen hat. #sprecher:victor #stimmung:ernst
Das sagen sie alle. Und dann reden sie wie ein Vertrag. #sprecher:okoro #stimmung:nachdenklich
Mr. Okoro legt den Leimpinsel weg und zeigt auf den Lesetisch. #sprecher:erzaehler
Spielt eine Partie. Ihr zwei. Dann sehe ich, wer ihr seid. #sprecher:okoro #stimmung:laechelt
-> kiste_revanche_angebot

=== kiste_revanche_angebot ===
{ausgangCapitalArenaFinale == "sieg":Revanche. Seit dem Finale schuldest du mir eine.|Noch eine. Seit dem Finale will ich wissen, ob es Glück war.} #sprecher:victor #stimmung:laechelt
* [„Stell auf.“]
    ~ beginnePartie("desertSprings.revanche")
    {rivale} setzt sich dir gegenüber, so gerade wie die Schrift auf der Karte. #sprecher:erzaehler
    -> END
* [„Gleich.“]
    Ich warte. Darin bin ich inzwischen geübt. #sprecher:victor #stimmung:laechelt
    -> END

// Rückmeldung nach der Revanche (begegnungen.json `danach`, rueckmeldung.cjs): jeder Ausgang führt
// weiter; Mr. Okoro hat zugesehen.
=== kiste_nach_revanche ===
{
- ausgangDesertSpringsRevanche == "sieg":
    {ausgangCapitalArenaFinale == "sieg":Schon wieder.|Diesmal du.} Du spielst, als wüsstest du vorher, wo ich hinwill. #sprecher:victor #stimmung:lacht
- ausgangDesertSpringsRevanche == "remis":
    Remis. Das trag ich mir ein. Gegen dich ist das ein Ergebnis. #sprecher:victor #stimmung:laechelt
- else:
    {ausgangCapitalArenaFinale == "sieg":Revanche geglückt.|Es war kein Glück.} Aber du hast es mir schwer gemacht. #sprecher:victor #stimmung:laechelt
}
Mr. Okoro hat die ganze Zeit hinter seinem Tresen zugesehen. Jetzt nimmt er die Brille ab. #sprecher:erzaehler
Ihr spielt wie Leute, nicht wie Firmen. #sprecher:okoro #stimmung:laechelt
Wartet. Ich hole Kiste sieben herauf. #sprecher:okoro #stimmung:laechelt
-> kiste_keller

=== kiste_keller_angebot ===
Kiste sieben. Das Heft liegt noch da. #sprecher:victor #stimmung:ernst
-> kiste_keller_wahl

=== kiste_keller ===
~ kisteSiebenOben = true
Mr. Okoro stellt die siebte Kiste auf den Tresen. Sie ist die schwerste von allen. #sprecher:erzaehler #schwenk:okoro #moebel:ds28Kellerkiste
Obenauf liegt ein Heft mit Leineneinband: Brückenrechnungen, Lastfälle, Nieten. Dazwischen Endspielstudien, sauber wie mit dem Lineal gezogen. #sprecher:erzaehler
Auf einer Seite steht eine Studie ohne Lösung. Nur ein Satz darunter: „Wer am Zug ist, gewinnt. Für den, der nach mir kommt.“ #sprecher:erzaehler
{rivale} schiebt dir das Heft hin. #sprecher:erzaehler
Zusammen? #sprecher:victor #stimmung:laechelt
-> kiste_keller_wahl

=== kiste_keller_wahl ===
+ [Die Studie lösen]
    ~ beginneAufgaben("desertSprings.kisteSieben")
    -> END
+ [„Später.“]
    Das Heft hat lange gewartet. Ein bisschen länger schafft es. #sprecher:victor #stimmung:laechelt
    -> END

// Rückmeldung nach der Studie (runden.json `danach`): nicht gelöst ein Satz und eine Wahl,
// gelöst das Ende.
=== kiste_keller_danach ===
{desertSpringsKisteSiebenBestanden: -> kiste_ende}
{rivale} tippt auf das Brett. #sprecher:erzaehler
Da fehlt noch was. Der alte Hale hätte das gesehen. #sprecher:victor #stimmung:nachdenklich
Noch mal. Mit Lineal, wie er. #sprecher:victor #stimmung:ernst
+ [„Noch einmal.“]
    ~ beginneAufgaben("desertSprings.kisteSieben")
    -> END
+ [„Später.“]
    Ich bleib so lange am Lesetisch. Hier ist es kühl, und keiner ruft an. #sprecher:victor #stimmung:laechelt
    -> END

=== kiste_ende ===
{kisteSiebenFertig: -> END}
~ kisteSiebenFertig = true
Gelöst. Der König geht vor, nicht der Bauer. Daneben hat der alte Hale an den Rand geschrieben: Opposition. #sprecher:erzaehler #brett:opposition
{rivale} blättert bis zur letzten Seite und liest sie. Dann sagt {rv_er} lange nichts. #sprecher:erzaehler #pause:3
Mr. Okoro hat das Heft die ganze Zeit nicht aus den Augen gelassen. #sprecher:erzaehler #schwenk:okoro
Nimm es mit. Ein Nachlass gehört dem, der weiterspielt. #sprecher:okoro #stimmung:laechelt
{rivale} drückt das Heft an sich. „Danke.“ Mehr kommt nicht, aber es reicht. #sprecher:erzaehler
// Plausibilität (11.12.2026): Der Nachlass gehört {rivale}; {rv_er} gibt den Rechenschieber selbst weiter, mit Grund.
Unter dem Heft liegt noch etwas. {rivale} nimmt es heraus und hält es dir hin. #sprecher:erzaehler
Ein Rechenschieber aus Holz, mit einer Kerbe am Rand, wo ein Daumen ihn hundert Jahre lang gehalten hat. #sprecher:erzaehler
Nimm du ihn. Du hast die Studie gelöst, ich hab nur zugesehen. #sprecher:victor #stimmung:laechelt
~ gibFund("rechenschieber")
Ich nehme den Bus zurück nach Silicon Bay. Ich schreib dir wieder eine Karte. #sprecher:victor #stimmung:laechelt
{rivale} geht mit dem Heft hinaus. #sprecher:erzaehler #gehe:victor>antiquariatAusgang>nebenbei
-> END

=== okoro_kiste_sieben ===
// Solange die Kiste offen ist: Mr. Okoro verweist auf {rivale} (Figur im Laden).
{
- not kisteBegonnen: Da wartet jemand aus Silicon Bay auf dich. Redet wie ein Vertrag. Oder auch nicht, mal sehen. #sprecher:okoro #stimmung:nachdenklich
- else: Erst spielen, dann Keller. Sprich mit {rivale}. #sprecher:okoro #stimmung:laechelt
}
-> okoro_laden

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== okoro_unterwegs ===
{
- tageszeit == "morgen":
    {okoroGetroffen:Mr. Okoro|Ein Mann mit Brille und Fliege} steht vor dem Gemischtwarenladen und zählt Wechselgeld in der Hand. #sprecher:erzaehler
    Um neun schließe ich das Antiquariat auf. Bücher sind Frühaufsteher, ich nicht. #sprecher:okoro #stimmung:laechelt
- tageszeit == "tag":
    {okoroGetroffen:Mr. Okoro|Ein Mann mit Brille und Fliege} steht am alten Bahnhof und sieht die Gleise entlang. #sprecher:erzaehler
    Mittag. Um eins bin ich wieder im Antiquariat. #sprecher:okoro #stimmung:laechelt
- else:
    {okoroGetroffen:Mr. Okoro|Ein Mann mit Brille und Fliege} steht vor dem Diner und liest im letzten Licht in einem Buch. #sprecher:erzaehler
    Abends lese ich, was ich tagsüber verkaufe. Morgen um neun im Antiquariat. #sprecher:okoro #stimmung:laechelt
}
-> END
