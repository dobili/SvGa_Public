// Ort: Stadtpark von Maple Falls, Stadtrand mit Weg nach Cedar Creek (Akt 1).
// Figuren: Mr. Abernathy, Jo. Auslöser: parkbank (orte.json), bushaltestelle (neu, Bericht).
//
// Szenen der Story-Bibel (docs/spiel/05_Story_Bibel.md, Abschnitt 4): 7 Das vergessene Brett im
// Park (Rätsel-Quest mapleFalls.verlorenesBrett, Partiefragment 0), 10 Jo auf der Halfpipe
// (Straßengegnerin, Stellungsduell), 13 Aufbruch, zweiter Teil (Bus nach Cedar Creek).
// Einstiege: „bibliothekar“, „parkbank“, „skater_jo“, „bushaltestelle“.
// parkbankRaetselBestanden und ausgangMapleFallsSkaterJo setzt die Hülle
// (regeln/dialogvariablen.ts); „abgebrochen“ zählt wie nicht gespielt (Regelwerk R35).
// Die Bushaltestelle fährt mit reise() nach Cedar Creek und zurück kommt man über
// cedar-creek-aussen.bus_zurueck an diesem Auslöser an.

EXTERNAL beginneAufgaben(runde)
EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL reise(karte, ausloeser)
EXTERNAL oeffneLaden(laden)
EXTERNAL gibFund(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreKoenigsrennenOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
// Nur gelesen: wer gerade mit {held} geht (orte.json `begleiter`).
VAR endeAkt1Gesehen = false
// Aus cedar-creek-bibliothek.ink: die Nacht vor dem Auswärtsspiel, danach ist Samstag.
VAR nachtImLesesaal = false
VAR junoHeimGesehen = false
VAR highwayAufbruchGesehen = false
VAR ankunftSummitGesehen = false
VAR arenaGesehen = false
// Nur beim ersten Mal erzählt, danach kommt oder geht sie ohne Zeile, die den Spieler anhält
// (Hauptchat, 22.12.2026).
VAR junoEinholenErzaehlt = false
VAR ambroseNenntNamen = false
VAR held = "Du"
VAR abernathyGetroffen = false
VAR parkbankBrettGefunden = false
VAR parkbankRaetselBestanden = false
VAR abernathyBrief = false
VAR joGetroffen = false
VAR ausgangMapleFallsSkaterJo = ""
VAR siegeMapleFallsSkaterJo = 0
// Wie viele Siege gegen Jo schon besprochen sind (jo_nach_sieg): „Du hast gewonnen“ nur nach einer neuen Partie.
VAR joSiegeBesprochen = 0
// Königsrennen mit Jo (Varianten in Akt 1, 12.12.2026); die Hülle setzt den Ausgang.
VAR varianteKoenigsrennenGelernt = false
VAR ausgangMapleFallsKoenigsrennen = ""
VAR endeMapleFallsKoenigsrennen = ""
VAR aufbruchGesehen = false
VAR ankunftCedarCreekGesehen = false
// Wer mit {held} geht (regeln/gefolge.ts): Juno ab dem Ortsschild bis nach Riverton.
VAR begleiter = ""
// Nur gelesen (junoDabei).
VAR ankunftRivertonGesehen = false
VAR landstrasseMitJuno = false
VAR patelGetroffen = false
VAR hatLimo = false
VAR limoGefragt = false
VAR limoGebracht = false
VAR nadelMapleFalls = 0
VAR nadelCedarCreek = 0
VAR stegNeuGesehen = false
VAR initialenGefunden = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Aus maple-falls-dachboden.ink, port-delacroix-turnhalle.ink und weg-delacroix-desert.ink: Wann
// Ambrose da ist (wie regeln/abwesenheit.ts). Hier nur gelesen, für seinen Satz am Kiosk.
VAR ersteLektionBesprochen = false
VAR tiefpunktGesehen = false
VAR versoehnungGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
VAR tageszeit = "tag"
VAR hierKarte = ""
VAR ambroseSprichtWieder = false

// ---------------------------------------------------------------- Mr. Abernathy

=== bibliothekar ===
{not amplatz: -> bibliothekar_unterwegs}
{
- not abernathyGetroffen: -> bibliothekar_sucht
- parkbankRaetselBestanden and not abernathyBrief: -> bibliothekar_brief
- abernathyBrief: -> bibliothekar_alltag
- else: -> bibliothekar_wartet
}

=== bibliothekar_sucht ===
// Szene 7 nach dem Roman, Kapitel 6, und der Dialogprüfung (VM37 bis VM42). Mr. Abernathy duzt
// {held} (Entscheidung mittel-1: ein Schulkind; das „Sie“ klang fremd). Park: Rollen auf Beton,
// Enten, der Wasserfall lauter als in der Stadt.
~ abernathyGetroffen = true
Von hier sieht man den Wasserfall zum ersten Mal richtig, ein weißes Band in der grauen Felswand. #sprecher:erzaehler #schwenk:mf12WasserfallBand
Auf der Nachbarbank klopft ein sehr alter Mann seine Taschen ab. Neben ihm eine Thermoskanne. #sprecher:erzaehler #schwenk:abernathy
Ich hatte doch … nein, das ist meine Brille. Das Brett, das Brett! #sprecher:abernathy #stimmung:ueberrascht
Abernathy, sehr erfreut. Früher Bibliothekar, heute Sucher von Dingen. #sprecher:abernathy #stimmung:laechelt
Mein Reisebrett. Ich habe es auf einer Bank vergessen, aber auf welcher? #sprecher:abernathy #stimmung:nachdenklich
Heute früh war ich unten am Teich und habe die Enten gezählt. Danach weiß ich nichts mehr. #sprecher:abernathy #stimmung:nachdenklich
* [„Ich suche es für Sie.“]
    Wie freundlich. Es steht eine Stellung darauf – bitte nichts verschieben. #sprecher:abernathy #stimmung:laechelt
* [„Wie sieht es aus?“]
    Klein, grün, mit Magnetfiguren. Daneben liegt ein Zettel mit Aufgaben, die ich nicht lösen kann. #sprecher:abernathy #stimmung:laechelt
    Und es steht eine Stellung darauf. Bitte nichts verschieben. #sprecher:abernathy #stimmung:laechelt
- {ambroseDa(): Ein Mann, der Stellungen aufhebt. Das gefällt mir. #sprecher:ambrose #stimmung:laechelt}
-> END

=== bibliothekar_wartet ===
{parkbankBrettGefunden:
    Ah, du hast es gesehen? Und den Zettel? #sprecher:abernathy #stimmung:ueberrascht
    Wer am Zug ist, setzt in einem Zug matt, so heißt es. Dreimal. #sprecher:abernathy #stimmung:ueberrascht
- else:
    Eine Bank, ein grünes Brett. Und Enten, glaube ich. Weiter weiß ich leider auch nicht. #sprecher:abernathy #stimmung:nachdenklich
}
-> END

=== bibliothekar_brief ===
~ abernathyBrief = true
Mein Brett! Und du hast die Aufgaben gelöst? #sprecher:abernathy #stimmung:froh
Wunderbar. #sprecher:abernathy #stimmung:froh
Er bedankt sich dreimal, jedes Mal für etwas anderes. #sprecher:erzaehler
Die Stellung auf dem Brett stammt aus einem Brief. Er lag offen auf Margarets Küchentisch, als wir ausgeräumt haben. #sprecher:abernathy #stimmung:nachdenklich
Nichts als Schachzüge, Zeile um Zeile. Unterschrift: A. W. #sprecher:abernathy #stimmung:nachdenklich
// Plausibilität Akt 1 (11.12.2026): warum er die Abschrift einem fremden Kind schenkt.
Du wohnst doch jetzt in Margarets Haus? Dann gehört das eher zu dir als zu mir. #sprecher:abernathy #stimmung:nachdenklich
So etwas wirft man doch nicht einfach weg. Ich habe es abgeschrieben – behalt die Abschrift. #sprecher:abernathy #stimmung:laechelt
// Nach dem Abschied (abschiedGesehen) erkennt {held} die Züge selbst; Ambrose spricht nicht mehr.
{not ambroseDa():
    A. W. #sprecher:erzaehler
    Du erkennst die Züge. So beginnt seine Partie gegen Hale. #sprecher:erzaehler
    -> END
}
// Ausnahmenprüfung (24.12.2026): „am Teich entlang“ stand im Text, der Held blieb vor der Bank stehen.
Du steckst den Zettel ein und gehst ein paar Schritte weiter. Ambrose ist lange still. #sprecher:erzaehler #pause #gehe:held>8,14
Er hat das abgeschrieben. Mit Bleistift – auf einen Zettel. #sprecher:ambrose #stimmung:still #pause
* [„Kennst du die Stellung?“]
    Ob ich sie kenne. Es ist meine. #sprecher:ambrose #stimmung:still
    Der Anfang. Vier Züge, und im vierten mein Gambit. #sprecher:ambrose #stimmung:still #pause
* [„Was für eine Partie?“]
    Eine alte. Frag mich ein andermal, {ambroseNenntNamen:{held}|Kind}. #sprecher:ambrose #stimmung:still
- Ich bin gerührt. Und beleidigt. #sprecher:ambrose #stimmung:lacht
Es fehlt ein Bauer. #sprecher:ambrose #stimmung:lacht
-> END

=== bibliothekar_alltag ===
{~Heute habe ich nur die Thermoskanne vergessen. Ein guter Tag.|Margaret spielte jeden Sonntag per Post. Die Schachbücher dazu hat sie alle bei mir geliehen.|Ein Bibliothekar hört nie auf zu sortieren. Jetzt sortiere ich Enten.} #sprecher:abernathy #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Die Parkbank

=== parkbank ===
{
- not abernathyGetroffen:
    Auf der Bank liegt ein kleines grünes Brett. Es gehört sicher jemandem. #sprecher:erzaehler
    -> END
- not parkbankBrettGefunden: -> parkbank_fund
- not parkbankRaetselBestanden: -> parkbank_raetsel
- not abernathyBrief:
    Die Bank ist leer. Das grüne Brett hast du eingesteckt, für Mr. Abernathy. #sprecher:erzaehler
    -> END
- else:
    Auf der Bank liegt nichts mehr. Mr. Abernathy hat sein Brett wieder. #sprecher:erzaehler
    -> END
}

=== parkbank_fund ===
~ parkbankBrettGefunden = true
Auf der Bank liegt ein kleines grünes Brett mit Magnetfiguren. Daneben ein Zettel mit drei kleinen Diagrammen. #sprecher:erzaehler
„Wer zieht, setzt in einem Zug matt.“ #sprecher:erzaehler
{ambroseDa():
    Ein Zug, {ambroseNenntNamen:{held}|Lehrling}. Sieh nach, wohin der König noch kann. #sprecher:ambrose #stimmung:nachdenklich
}
-> parkbank_raetsel

=== parkbank_raetsel ===
* [Die Aufgaben lösen]
    ~ beginneAufgaben("mapleFalls.parkbankRaetsel")
    -> END
* [Nicht jetzt]
    -> END

// ---------------------------------------------------------------- Jo

=== skater_jo ===
{not amplatz: -> skater_jo_unterwegs}
{
- not joGetroffen: -> jo_erstes_treffen
- limoGefragt and hatLimo and not limoGebracht: -> jo_limo_gebracht
- ausgangMapleFallsSkaterJo == "" or ausgangMapleFallsSkaterJo == "abgebrochen": -> jo_angebot
- not limoGefragt: -> jo_limo
- ausgangMapleFallsSkaterJo == "remis": -> jo_nach_remis
- ausgangMapleFallsSkaterJo == "niederlage": -> jo_nach_niederlage
- else: -> jo_nach_sieg
}

=== jo_erstes_treffen ===
// Szene 10 nach dem Roman, Kapitel 7, und der Dialogprüfung (VM52 bis VM56).
~ joGetroffen = true
Auf der Kante der Halfpipe liegt ein Brett, so zerkratzt, dass man die dunklen Felder nur noch erraten kann. Die Figuren stehen schon, mitten in einer Stellung. #sprecher:erzaehler
Jo. Ich spiele um Limo. #sprecher:skaterJo #stimmung:laechelt
Oder ich zeig dir Königsrennen. Hab ich von der Raststätte in Crossroads mitgebracht. #sprecher:skaterJo #stimmung:froh
-> jo_angebot

=== jo_angebot ===
Fünf Minuten. Eine Partie. #sprecher:skaterJo #stimmung:laechelt
// Nach dem ersten Sieg spielt Jo von vorn (jo_duell); der Satz folgt dem (Selbstprüfung N2725).
{siegeMapleFallsSkaterJo >= 1: Diesmal von vorn. Keine Hilfe mehr für dich. #sprecher:skaterJo #stimmung:laechelt|Ich spiel nicht von vorn, dauert zu lang. #sprecher:skaterJo #stimmung:laechelt}
{siegeMapleFallsSkaterJo >= 1: Wer verliert, holt Limo. #sprecher:skaterJo #stimmung:laechelt|Du stehst besser. Wer verliert, holt Limo. #sprecher:skaterJo #stimmung:laechelt}
* [„Abgemacht.“]
    -> jo_duell
// Wunsch des Autors (27.12.2026): Königsrennen gleich beim Kennenlernen, nicht erst nach dem Duell.
+ {not varianteKoenigsrennenGelernt} [„Zeig mir Königsrennen.“]
    -> jo_koenigsrennen_erstmals
+ {varianteKoenigsrennenGelernt} [„Ein Königsrennen?“]
    -> jo_rennen
* [„Ein andermal.“]
    Ich bin hier. Immer. #sprecher:skaterJo #stimmung:laechelt
    -> END

=== jo_duell ===
// Stellungsduell aus Abbildung 1.21 (Regelwerk C1, R13), Begegnung in begegnungen.json.
// Nach dem ersten Sieg spielt Jo von vorn (regeln/freiestart.ts, Wunsch des Autors 25.11.2026).
~ beginnePartie("mapleFalls.skaterJo")
{siegeMapleFallsSkaterJo >= 1:
    Jo wischt die Stellung vom Brett und stellt alle Figuren neu auf. Ihre Hände sind schneller als ihre Augen. #sprecher:erzaehler
- else:
    Jo dreht das Brett zu dir. Ihre Hände sind schneller als ihre Augen. #sprecher:erzaehler
}
-> END

=== jo_nach_sieg ===
// Jo ist pleite (deshalb holt der Held die Limo); Lektorat mittel-1, 19.11.2026.
// Spieltest Akt 1 (7.12.2026, Bündel 4): „Du hast gewonnen“ kam bei jedem späteren Ansprechen, auch
// ohne neue Partie. Jetzt nur nach einem neuen Sieg (siegeMapleFallsSkaterJo setzt die Hülle).
{siegeMapleFallsSkaterJo > joSiegeBesprochen:
    ~ joSiegeBesprochen = siegeMapleFallsSkaterJo
    Okay, okay. Du hast gewonnen. #sprecher:skaterJo #stimmung:laechelt
    Limo kann ich dir keine ausgeben, ich bin pleite. Aber ich sag's jedem im Park. #sprecher:skaterJo #stimmung:laechelt
- else:
    Da bist du ja wieder. Ich hab geübt. #sprecher:skaterJo #stimmung:laechelt
}
Noch eine? Aber diesmal von vorn, mit allen Figuren. #sprecher:skaterJo #stimmung:laechelt
+ [„Noch eine.“]
    -> jo_duell
+ {not varianteKoenigsrennenGelernt} [„Zeig mir Königsrennen.“]
    -> jo_koenigsrennen_erstmals
+ {varianteKoenigsrennenGelernt} [„Ein Königsrennen?“]
    -> jo_rennen
+ [„Gleich.“]
    -> END

=== jo_nach_niederlage ===
{limoGebracht:
    Gewonnen! Die Limo war gut, aber Gewinnen schmeckt besser. #sprecher:skaterJo #stimmung:lacht
- else:
    Limo, bitte. Mit Eis. #sprecher:skaterJo #stimmung:lacht
}
{ambroseDa():
    Du hast vergessen zu fragen, was hängt. #sprecher:ambrose #stimmung:nachdenklich
}
+ [„Revanche.“]
    -> jo_duell
+ {not varianteKoenigsrennenGelernt} [„Zeig mir Königsrennen.“]
    -> jo_koenigsrennen_erstmals
+ {varianteKoenigsrennenGelernt} [„Ein Königsrennen?“]
    -> jo_rennen
+ [„Gleich.“]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in jo_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== jo_nach_remis ===
Unentschieden! Das zählt nicht – noch eine? #sprecher:skaterJo #stimmung:laechelt
+ [„Revanche.“]
    -> jo_duell
+ {not varianteKoenigsrennenGelernt} [„Zeig mir Königsrennen.“]
    -> jo_koenigsrennen_erstmals
+ {varianteKoenigsrennenGelernt} [„Ein Königsrennen?“]
    -> jo_rennen
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Königsrennen mit Jo
// Varianten schon in Akt 1 (Wunsch des Autors 12.12.2026): Jo hat Königsrennen auf einer Reise an
// der Raststätte Crossroads gelernt (dort und bei Earl am Diner in Akt 4 gibt es es auch).
// Begegnung mapleFalls.koenigsrennen; ausgangMapleFallsKoenigsrennen setzt die Hülle.

=== jo_koenigsrennen_regel ===
{not varianteKoenigsrennenGelernt:
    ~ lehreKoenigsrennenOffen = true
}
~ varianteKoenigsrennenGelernt = true
Königsrennen. Alle Figuren stehen unten auf den ersten zwei Reihen, die Könige ganz außen. #sprecher:skaterJo #stimmung:froh #brett:koenigsrennen
Wer seinen König zuerst auf die letzte Reihe bringt, gewinnt. Ist Weiß zuerst da, darf Schwarz noch einen Zug, und kommt er auch an, ist es remis. Schach geben ist verboten. #sprecher:skaterJo #stimmung:laechelt
->->

=== jo_koenigsrennen_erstmals ===
-> jo_koenigsrennen_regel ->
Die Fernfahrer an der Raststätte spielen das um Kaffee. Ich spiel's um Limo. #sprecher:skaterJo #stimmung:lacht
{ambroseDa():
    Ein Rennen ohne Angriff. Merk dir, wie der König läuft. #sprecher:ambrose #stimmung:nachdenklich
}
Rennen wir? #sprecher:skaterJo #stimmung:laechelt
+ [„Rennen wir.“]
    -> jo_rennen
+ [„Ein andermal.“]
    Dann üb ich solange. #sprecher:skaterJo #stimmung:laechelt
    -> END

=== jo_rennen ===
{lehreKoenigsrennenOffen: -> lehre_jo}
~ beginnePartie("mapleFalls.koenigsrennen")
Jo stellt die Figuren in zwei Reihen auf, links die schwarzen, rechts die weißen. #sprecher:erzaehler
-> END

=== jo_koenigsrennen_danach ===
{lehrpartieGespielt: -> lehre_jo_danach}
{ausgangMapleFallsKoenigsrennen:
- "sieg":
    Erster oben! Okay, du bist schneller als mein Skateboard. #sprecher:skaterJo #stimmung:lacht
- "remis":
    {endeMapleFallsKoenigsrennen == "varianteRemis":Beide gleichzeitig oben. Unentschieden, wie bei den Fernfahrern.|Unentschieden. Oben ist keiner, aber verloren hat auch keiner.} #sprecher:skaterJo #stimmung:froh
- "abgebrochen":
    Das Rennen läuft nicht weg. #sprecher:skaterJo #stimmung:laechelt
- else:
    {endeMapleFallsKoenigsrennen != "aufgabe":Mein König war zuerst oben. Du hast unterwegs zu viel geschlagen.|Aufgegeben? Dein König war noch unterwegs.} #sprecher:skaterJo #stimmung:lacht
}
Noch ein Rennen? #sprecher:skaterJo #stimmung:laechelt
+ [„Noch eins.“]
    -> jo_rennen
+ [„Erklär's mir noch einmal.“]
    -> jo_koenigsrennen_regel ->
    -> END
+ {ausgangMapleFallsSkaterJo == ""} [„Jetzt um Limo.“]
    -> jo_duell
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Limo für Jo (Bibel, Szene 10a)
// Quest mapleFalls.limo: beginnt mit jo_limo (nach dem ersten Duell, gleich wie es ausging),
// erledigt mit jo_limo_gebracht (nur mit hatLimo; die Hülle leitet den Besitz ab, die Quest nimmt
// die Limo wieder weg). Die Limo kauft man im Kiosk von Mr. Patel (laeden.json, 5 Münzen).

=== jo_limo ===
~ limoGefragt = true
{ausgangMapleFallsSkaterJo == "niederlage":
    Wer verliert, holt Limo. So ist das hier. #sprecher:skaterJo #stimmung:laechelt
- else:
    Limo geht eigentlich auf mich. Aber ich bin pleite. #sprecher:skaterJo #stimmung:laechelt
    Holst du eine? Dann erzähl ich dir was. #sprecher:skaterJo #stimmung:laechelt
}
Zitrone. Mr. Patel weiß Bescheid, der Kiosk ist oben am Weg. #sprecher:skaterJo #stimmung:laechelt
+ [„Ich hol eine.“]
    Ich warte. #sprecher:skaterJo #stimmung:neutral
    -> END
+ [„Erst noch eine Partie.“]
    -> jo_duell

=== jo_limo_gebracht ===
~ limoGebracht = true
Du reichst Jo die kalte Zitronenlimo. Sie trinkt die halbe Flasche in einem Zug und lehnt sich an die Kante der Halfpipe. #sprecher:erzaehler
{ausgangMapleFallsSkaterJo == "niederlage":
    Ich greif immer an. Rückwärts zieh ich nicht gern – ist so. #sprecher:skaterJo #stimmung:laechelt #pause
    Auf dem Board auch nicht. #sprecher:skaterJo #stimmung:laechelt
- else:
    Danke. {siegeMapleFallsSkaterJo >= 1:Du hast mich ja schon geschlagen|Du hast ja schon remis gehalten}, also verrat ich nicht mehr viel. #sprecher:skaterJo #stimmung:laechelt
    Nur so viel: Rückwärts zieh ich nicht gern. Revanche, wenn die Limo leer ist. #sprecher:skaterJo #stimmung:laechelt
}
{ambroseDa():
    Eine Limonade für eine Schwäche. Ein guter Handel. #sprecher:ambrose #stimmung:lacht
}
Sie lacht, kurz und rau, und wirft dir die leere Flasche zu. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Bushaltestelle

// Geht Juno mit {held}? Ab der Landstraße über `begleiter`, nach Akt 1 bis Riverton auch über orte.json
// (mapleFalls.begleiter): In Spielständen bis 0.4.16 ist `begleiter` nach der Heimfahrt leer.
=== function junoSchonDa() ===
~ return begleiter == "juno" or (endeAkt1Gesehen and not ankunftRivertonGesehen)

=== bushaltestelle ===
// Beim ersten Mal geht es nur zu Fuß mit Juno (Roman, Kapitel 10; Entscheidung des Hauptchats
// 13.11.2026). Der Bus nach Cedar Creek ist erst nach der ersten Ankunft dort frei.
{
- not aufbruchGesehen:
    Auf dem Fahrplan steht der Bus nach Cedar Creek. Heute fährt er ohne dich. #sprecher:erzaehler
    -> END
- not ankunftCedarCreekGesehen:
    Am Fahrplan ein Zettel: „Mr. Kettering fährt nach Cedar Creek nur samstags.“ #sprecher:erzaehler
    {begleiter == "juno":Juno ist schon bei dir. Zu Fuß, am Fluss entlang.|Juno wartet an der Landstraße. Zu Fuß, am Fluss entlang.} #sprecher:erzaehler
    -> END
// Probelauf Akt 1 (22.12.2026): Am Freitag nach der ersten Ankunft zurückgelaufen, fuhr der Bus doch.
- not (nachtImLesesaal or endeAkt1Gesehen):
    Am Fahrplan ein Zettel: „Mr. Kettering fährt nach Cedar Creek nur samstags.“ #sprecher:erzaehler
    Heute ist Freitag. Zurück geht es wieder zu Fuß, am Fluss entlang. #sprecher:erzaehler
    -> END
- else:
    Der Bus nach Cedar Creek kommt gerade die Straße herunter und hält. Der Fahrer nickt dir zu. #sprecher:erzaehler #klang:bus #schwenk:bushaltestelle #fahrzeug:bus>ankunft
}
* [Einsteigen]
    {
    - junoSchonDa():
        Ihr steigt ein. #sprecher:erzaehler #fahrzeug:bus>abfahrt:held,juno
    - else:
        Du steigst ein. #sprecher:erzaehler #fahrzeug:bus>abfahrt:held
    }
    Der Bus fährt los, die Landstraße entlang nach Cedar Creek. #sprecher:erzaehler #szenenbild:busfahrt
    {not junoSchonDa() and junoDabei():
        An der Ecke winkt Juno mit dem Rucksack, und der Bus hält noch einmal. #sprecher:erzaehler
        ~ junoEinholenErzaehlt = true
    }
    ~ reise("cedarCreek.aussen", "bushaltestelle")
    -> END
* [Nicht jetzt]
    -> END

// ---------------------------------------------------------------- Kiosk (G2) und Ortsausgang (W5)
// Laden mapleFalls.kiosk mit Mr. Patel; oeffneLaden kommt mit Schritt 12 (laeden.json).
// Der Ortsausgang „landstrasse“ führt auf die Route nach Cedar Creek (weg-maple-cedar.ink).

=== kiosk ===
{patelGetroffen:
    {~Na, wieder da? Frische Karten sind da, und Limo, falls Jo wieder Durst hat.|Willkommen zurück. Für Münzen gibt es hier fast alles, nur keine Siege.} #sprecher:patel #stimmung:laechelt
- else:
    ~ patelGetroffen = true
    Ein kleiner Verkaufswagen mit bunter Markise. Hinter der Klappe sortiert ein Mann Zeitschriften, auf der Theke liegen Comics und stehen Flaschen mit Limo. #sprecher:erzaehler
    Willkommen bei Patel! Zeitungen, Limo und Schachkarten für unterwegs. #sprecher:patel #stimmung:froh
    // Karten als Sammelbilder (Wunsch des Autors, 3.12.2026): eine alte Serie, noch heute gedruckt.
    Die Schachbilder sind eine uralte Serie. Gedruckt wird sie immer noch, und gesammelt auch. #sprecher:patel #stimmung:laechelt
    Münzen gibt es hier fürs Gewinnen. Bei mir wirst du sie wieder los. #sprecher:patel #stimmung:lacht
    {ersteLektionBesprochen and ambroseDa():
        Man druckt sie also noch. Fürwahr, dann finde ich den Weg zu dir auch durch die neuen. #sprecher:ambrose #stimmung:laechelt #pause
    }
}
{limoGefragt and not limoGebracht and not hatLimo:
    Schickt dich Jo? Die mit dem zerkratzten Brett? #sprecher:patel #stimmung:laechelt
    Die trinkt nur Zitrone. #sprecher:patel #stimmung:laechelt
    Jo hat schon viele zum Limoholen geschickt. Aber die meisten kommen nicht wieder. #sprecher:patel #stimmung:laechelt
}
~ oeffneLaden("mapleFalls.kiosk")
-> END

// Geht Juno jenseits der Ortsgrenze mit (orte.json wegMapleCedar.begleiter)? In Maple Falls ist sie nach
// Riverton zu Hause; am Ortsschild kommt sie dazu und verabschiedet sich dort (Autor, 22.12.2026).
=== function junoDabei() ===
~ return junoSchonDa() or (endeAkt1Gesehen and not arenaGesehen and not abschiedGesehen and (not junoHeimGesehen or highwayAufbruchGesehen or ankunftSummitGesehen))

=== landstrasse ===
{
- not aufbruchGesehen:
    Hier beginnt die Landstraße nach Cedar Creek. Für heute bleibst du lieber in der Stadt. #sprecher:erzaehler
- ankunftCedarCreekGesehen:
    {not junoSchonDa() and junoDabei() and not junoEinholenErzaehlt:
        ~ junoEinholenErzaehlt = true
        {tageszeit == "nacht":
            Am Rand des Parks holt Juno dich ein, ganz außer Atem. Im Dunkeln lässt sie dich nicht allein gehen. #sprecher:erzaehler
        - else:
            Am Rand des Parks holt Juno dich ein, den Rucksack auf dem Rücken. #sprecher:erzaehler
        }
    }
    Die Landstraße nach Cedar Creek. {junoDabei():Ihr kennt|Du kennst} den Weg schon. #sprecher:erzaehler
// Begleiter auf Wegen (Wunsch des Autors, 25.11.2026): Juno steht am Ortsschild
// (mapleFalls.junoLandstrasse) und geht von hier an mit, eine Kachel hinter {held}, bis Cedar
// Creek. Vorher wartete sie nur im Text, und am Obststand legte sie einen Dollar in die Dose,
// ohne da zu sein.
- begleiter == "juno":
    // Spieltest Akt 1 (Schlussrunde 8.12.2026): Der Satz kam bei jedem Gang über die Landstraße,
    // auch beim Zurückkommen; jetzt einmal.
    {not landstrasseMitJuno: Juno geht neben dir her, den Rucksack auf dem Rücken. Zwei Stunden, am Fluss entlang. #sprecher:erzaehler}
    ~ landstrasseMitJuno = true
- else:
    Juno wartet schon, wo die Landstraße beginnt. Zwei Stunden, am Fluss entlang. #sprecher:erzaehler
    Da bist du ja! Ich hab Kekse dabei. #sprecher:juno #stimmung:froh
    ~ begleiter = "juno"
    ~ landstrasseMitJuno = true
}
-> END

// ---------------------------------------------------------------- Runde 6: Steg S5

// Morscher Steg zum Wasserfall (13_Wegenetz.md, S5). Nach der ersten Clubnadel hat Mr. Pratt ihn
// selbst erneuert; dann Aussicht auf den Wasserfall und die Initialen im Geländer (Album).
=== steg ===
{nadelMapleFalls < 1:
    Eine rot-weiße Absperrung vor dem Steg. „GESPERRT“, steht auf dem Schild der Stadt, und klein darunter: „Steg morsch, wird erneuert.“ #sprecher:erzaehler
    Darunter hat jemand mit Kuli geschrieben: „Die Stadt hat kein Geld.“ #sprecher:erzaehler
    -> END
}
{stegNeuGesehen:
    -> steg_aussicht
}
~ stegNeuGesehen = true
Die Absperrung ist weg. Die Bretter sind neu und riechen nach Harz, nur das Geländer ist noch das alte. #sprecher:erzaehler
Am Pfosten ein Zettel: „Für Pokale baue ich alles. Pratt.“ #sprecher:erzaehler
-> steg_aussicht

=== steg_aussicht ===
Vom Ende des Stegs sieht man den kleinen Wasserfall, weiß zwischen den grauen Felsen. #sprecher:erzaehler #schwenk:mf12WasserfallBand
{initialenGefunden:
    -> END
}
~ initialenGefunden = true
Ins Geländer hat jemand Buchstaben geritzt: „M. W. + E. C. 1952“. #sprecher:erzaehler
~ gibFund("initialen1952")
-> END

// ---------------------------------------------------------------- Runde 6: Stamm auf dem Zedernpfad (S2)

// Vor dem Übergang „zedernpfad“ (wenn: nadelCedarCreek).
=== stamm_s2 ===
{nadelCedarCreek >= 1:
    {not junoSchonDa() and junoDabei() and not junoEinholenErzaehlt:
        ~ junoEinholenErzaehlt = true
        {tageszeit == "nacht":
            Am Anfang des Pfads holt Juno dich ein, ganz außer Atem. Im Dunkeln lässt sie dich nicht allein gehen. #sprecher:erzaehler
        - else:
            Am Anfang des Pfads holt Juno dich ein, den Rucksack auf dem Rücken. #sprecher:erzaehler
        }
    }
    -> END
- else:
    Ein Stück hinter der Brücke, zwischen den ersten Bäumen, liegt eine umgestürzte Zeder quer über dem Pfad. Da kommst du nicht weiter. #sprecher:erzaehler
    Den Stamm muss jemand mit Seil und Flaschenzug wegziehen. Vielleicht braucht in Cedar Creek jemand Holz. #sprecher:erzaehler
    -> END
}

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): Rätsel gelöst oder nicht.
=== parkbank_danach ===
{parkbankRaetselBestanden:
    Drei Stellungen, dreimal matt in einem Zug. Du klappst das grüne Brett zu. #sprecher:erzaehler
    {ambroseDa():
        Gut gezählt. Der Herr mit der Thermoskanne sucht sein Brett – bring es ihm. #sprecher:ambrose #stimmung:laechelt
    - else:
        Mr. Abernathy wartet oben auf seiner Bank. Er sucht sein Brett bestimmt schon. #sprecher:erzaehler
    }
- else:
    Bei einer Stellung entwischt der König noch. Der Zettel bleibt auf der Bank liegen. #sprecher:erzaehler
    {ambroseDa():
        Einer entwischt dir noch. Zähl seine Felder, eins nach dem anderen. #sprecher:ambrose #stimmung:nachdenklich
    }
}
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt abernathy zu manchen Stunden
// woanders hin (Park (Bank) und nachts Diner);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== bibliothekar_unterwegs ===
{ablauf == "nacht": Im Diner sitzt Mr. Abernathy an einem runden Tisch und liest in einem Buch ohne Umschlag.|Mr. Abernathy sitzt auf einer Bank im Park und liest. Seine Thermoskanne hat er wieder vergessen.} #sprecher:erzaehler
Lesen ist auch eine Art zu suchen. Nur im Sitzen. #sprecher:abernathy #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt skaterJo zu manchen Stunden
// woanders hin (mittags und nachts Diner, abends eine Bank am Rand des Parks);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== skater_jo_unterwegs ===
{hierKarte == "mapleFalls.diner": Jo sitzt im Diner, das Board unter dem Stuhl, und isst Pommes, eine nach der anderen.|Jo sitzt auf der langen Bank im Park und dreht eine Rolle zwischen den Fingern.} #sprecher:erzaehler
{tageszeit == "tag":Mittagspause für die Rollen. Gleich geht es weiter.|Feierabend für die Rollen.} #sprecher:skaterJo #stimmung:laechelt
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)

// ---------------------------------------------------------------- Lehrpartie

=== lehre_jo ===
Beim ersten Mal fahr ich mit angezogener Bremse. Zählt nicht, ist zum Lernen. #sprecher:skaterJo #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreKoenigsrennenOffen = false
    ~ beginneLehrpartie("mapleFalls.koenigsrennen")
    -> END
+ [„Gleich richtig.“]
    ~ lehreKoenigsrennenOffen = false
    ~ beginnePartie("mapleFalls.koenigsrennen")
    -> END

=== lehre_jo_danach ===
{lehrpartieAusgang:
- "sieg": Oben! Siehst du, laufen musst du, nicht schlagen. #sprecher:skaterJo #stimmung:froh
- "remis": Unentschieden. Für eine Lehrfahrt ziemlich eng. #sprecher:skaterJo #stimmung:laechelt
- "abgebrochen":
    ~ lehreKoenigsrennenOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:skaterJo #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Schon abgestiegen? Der Weg nach oben bleibt da.|Ups. Und ich hab sogar gebremst. Lauf einfach los, dann klappt es.} #sprecher:skaterJo #stimmung:nachdenklich
}
Jetzt aber richtig? #sprecher:skaterJo #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("mapleFalls.koenigsrennen")
    -> END
+ [„Nicht jetzt.“]
    -> END
