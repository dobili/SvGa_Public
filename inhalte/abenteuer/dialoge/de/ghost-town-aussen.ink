// Ort: Ghost Town außen (Akt 4): verlassene Goldgräberstadt, Hauptstraße, Friedhof mit dem Grab
// ohne Namen, Mr. Pruitt mit dem Metalldetektor (Story-Bibel 27.3 und 28).
//
// Szenen der Bibel (Abschnitt 29): Ankunft über die Staubstraße (Ende von Szene 97), 98 Ghost Town
// (Hauptquest ghostTown.fernpartie, das Grab), 101 Die Nacht in Ghost Town (nach der Fernpartie).
// Einstiege wie in orte.json: ankunft_zu_fuss, pruitt, weg_pinewood, grab, nacht, weg_capital. Wer
// nach der Fernpartie gleich zum Bus geht, erlebt vorher die Nacht (Quest ghostTown.fernpartie).
//
// Variablen: fernpartieGespielt setzt ghost-town-saloon.ink; die übrigen setzt diese Datei.

// Aus pinewood-camp-aussen.ink und capital-arena-aussen.ink, hier nur gelesen: Der Weg zum See öffnet
// sich erst nach dem Lagerfeuer (Entscheidung N3030, weg_capital).
VAR lagerfeuerGesehen = false
VAR arenaGesehen = false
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
VAR ankunftGhostTownGesehen = false
VAR pruittGetroffen = false
VAR grabGesehen = false
// Eilbefund 15.12.2026: der Bus am Grab war da ({rivale} ist ausgestiegen).
VAR grabBusGekommen = false
// Tagesablauf mit Leben (16.12.2026): Die App setzt beim Ansprechen amplatz und tageszeit (regeln/ortstreue.ts).
VAR amplatz = true
VAR tageszeit = "tag"
VAR fernpartieGespielt = false
VAR ambroseSagtEsGesehen = false
VAR held = "Du"
VAR esIstStillGesagt = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen: Wer über die Alte
// Minenstraße kam, erlebt die Ankunft zu Fuß vielleicht erst danach.
VAR abschiedGesehen = false
VAR seeErreichtGesehen = false
// Nach dem Abspann, Abenteuer 2 „Ein Name für den Stein“ (docs/spiel/34_Nach_dem_Abspann.md):
// epilogGesehen setzt maple-falls-dachboden.ink, briefPruittGelesen maple-falls-wohnzimmer.ink
// (Poststapel), gefundenUmschlag die Hülle (Fund aus Ironwood), gaestebuchGesehen
// herausforderer-9.ink (Nora im Hotel); steinAuftragGesehen, steinSchildGesehen und steinZeile
// setzt diese Datei.
VAR epilogGesehen = false
VAR briefPruittGelesen = false
VAR gefundenUmschlag = false
// Plausibilität Nebenquests (11.12.2026): Pruitt malt Whitlocks Namen nur, wenn er den Umschlag gesehen hat (stein_auftrag).
VAR umschlagGezeigt = false
VAR steinAuftragGesehen = false
VAR gaestebuchGesehen = false
VAR steinSchildGesehen = false
VAR steinZeile = ""

// ---------------------------------------------------------------- Ankunft und Wege

=== ankunft_zu_fuss ===
{ankunftGhostTownGesehen:
    Die Staubstraße endet an der Hauptstraße von Ghost Town. #sprecher:erzaehler
    -> END
}
// Kapitel 56 (Roman): Die Farben gehen fort (T22); Ghost Town ohne Musik (S71). Ambrose erkennt
// den Laden und das Zimmer darüber.
~ ankunftGhostTownGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 38 (006-023)): Ankunft war um 22 Uhr bei Nacht, der Text und das Zwischenbild am Grab erzählen den Tag; die Uhr springt auf den Tag.
// Zeitbrücken (9.12.2026, uhrfolge „sprung“): Die Nacht wird erzählt.
// Zeitereignisse (20.12.2026, zeitereignis-lauf.cjs): Wer Ghost Town erst nach dem Abschied erreicht, kommt
// allein (Juno begleitet nur bis abschiedGesehen, orte.json ghostTown.begleiter); dann spricht sie nicht.
{abschiedGesehen:Du schläfst eine Nacht unter freiem Himmel und brichst früh auf.|Ihr schlaft eine Nacht unter freiem Himmel und brecht früh auf.} #sprecher:erzaehler
Mit jeder Meile wird alles blasser. Das Rot der Erde, das Grün der Büsche, das Blau am Himmel. #sprecher:erzaehler #musik:aus #geraeusch:ghosttown #uhr:tag
{not abschiedGesehen:Guck mal. Es sieht aus wie ein altes Foto. #sprecher:juno #stimmung:ueberrascht}
Die Stadt kommt ohne Schild. Häuser aus Brettern, die das Wetter silbern gemacht hat. #sprecher:erzaehler #schwenk:gt7FassadeSchmiede
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 40 (006-023)): Das Bild saloon_fassade_abgesackt (S3) zeigt den abgesackten Balkon.
Ein Saloon mit einem Balkon, der an einer Seite herunterhängt. #sprecher:erzaehler #schwenk:gt7SaloonFassade
Es ist niemand da. Seit hundert Jahren. #sprecher:erzaehler
Der Wind schiebt einen Busch über die Straße. #sprecher:erzaehler
{abschiedGesehen: -> END}
Hier. #sprecher:ambrose #stimmung:fern #schwenk:held #geist:ambrose
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 41 (006-023)): Ambrose war in dieser Zeile nicht im Bild.
Er steht mitten auf der Straße und dreht sich langsam um sich selbst. #sprecher:erzaehler
Der Laden. Das war der Laden. #sprecher:ambrose #stimmung:nachdenklich
Darüber war ein Zimmer. Es hatte eine Tapete mit Rosen. #sprecher:ambrose #stimmung:nachdenklich
Ich habe die Rosen gezählt, als ich nicht schlafen konnte. #sprecher:ambrose #stimmung:still
-> END

=== weg_pinewood ===
Die Staubstraße führt zurück zum Canyon und weiter zum Camp. #sprecher:erzaehler
-> END

=== weg_capital ===
{
// Entscheidung des Autors zu N3030 (8.12.2026): Das Finale wartet, bis das Sommercamp erledigt ist.
// Über die Goldmine kommt man auch ohne Camp nach Ghost Town (Uhrlauf S4, 18.12.2026); der Weg zum
// See öffnet sich wie der Camp-Ausgang erst nach dem Lagerfeuer (orte.json, Übergang wegCapital).
- fernpartieGespielt and not lagerfeuerGesehen and not arenaGesehen:
    Die Straße führt nach Osten zum See. #sprecher:erzaehler
    Erst noch ins Camp! Mae hat geschrieben, sie warten mit dem Lagerfeuer auf uns. #sprecher:juno #stimmung:froh
    Pinewood liegt hinter der Staubstraße, zwanzig Meilen nach Westen. Die Meisterschaft fängt erst in ein paar Tagen an. #sprecher:mutter #stimmung:laechelt
- fernpartieGespielt and not ambroseSagtEsGesehen:
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 9): {held} stand am Ortsausgang, nicht auf den Stufen; er geht ans Ende des Gehsteigs, wo Ambrose wartet.
    Der Bus fährt erst übermorgen früh. Du gehst noch einmal bis ans Ende des Gehsteigs. #sprecher:erzaehler #gehe:held>46,20
    -> nacht_ambrose
- fernpartieGespielt:
    Die Nacht ist kurz und kühl. Du schläfst kaum, und es macht dir nichts. #sprecher:erzaehler
    // Spieltest 0.3.181 (S5 Akt 4, Nr. 12): {rivale} fehlte am See, Held, Juno und Mama kamen auf Rädern an; der Bus fährt voraus.
    // Probelauf Akt 4 (23.12.2026): „mit den Rädern“ hatte keine Herkunft; sie nehmen den Weg am See.
    Am nächsten Morgen hält ein Bus am Ortsrand: „Große Seen, Capital Arena“. {rivale} steigt ein. Ihr nehmt den Weg am See entlang. #sprecher:erzaehler #szenenbild:busSee #uhr:morgen+1
    {not seeErreichtGesehen:
        ~ seeErreichtGesehen = true
        Hinter den Hügeln kommen die Farben zurück. Dann liegt ein See vor euch, so groß, dass man das andere Ufer nicht sieht. #sprecher:erzaehler
    }
- else:
    Die Straße führt nach Osten zum See. Erst willst du hier etwas zu Ende bringen. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Mr. Pruitt

=== pruitt ===
{not amplatz: -> pruitt_unterwegs}
{epilogGesehen and not steinSchildGesehen: -> stein_pruitt}
{steinSchildGesehen: -> stein_pruitt_alltag}
{pruittGetroffen:
    {~Hufnagel. Der dreiundvierzigste diese Woche.|Ich bin die Einwohnerzahl. Die drei da drüben sind nur über den Sommer hier.|Die meisten fragen nach dem Gold.} #sprecher:pruitt #stimmung:laechelt
    -> END
}
~ pruittGetroffen = true
Etwas piept. Neben dem Planwagen schwenkt ein alter Mann mit breitem Hut ein Gerät an einer Stange über den Boden. #sprecher:erzaehler #klang:metalldetektor
Hufnagel. Der dreiundvierzigste diese Woche. #sprecher:pruitt #stimmung:laechelt
Besuch! Ich hab seit April keinen gehabt. #sprecher:pruitt #stimmung:froh
Pruitt. Ich bin die Einwohnerzahl. #sprecher:pruitt #stimmung:froh
Achtzehnhundertdreiundsechzig Gold gefunden, viertausend Menschen in zwei Jahren. Ein Opernhaus, das nie fertig wurde. #sprecher:pruitt #stimmung:nachdenklich
Achtzehnhundertdreiundsiebzig ging der Letzte. Ein Schmied. #sprecher:pruitt #stimmung:nachdenklich
Er ließ die Tür offen, weil es nichts mehr zu stehlen gab. #sprecher:pruitt #stimmung:nachdenklich
* [„Und der Friedhof?“]
- Er sieht dich an. Sehr helle Augen unter dem Hut. #sprecher:erzaehler
Die meisten fragen nach dem Gold. #sprecher:pruitt #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Das Grab (Szene 98)

=== grab ===
{grabGesehen and gaestebuchGesehen and not steinSchildGesehen: -> stein_schild}
{steinSchildGesehen:
    {umschlagGezeigt:Am Stein hängt ein Holzschild: „A. Whitlock, New Orleans. {steinZeile}“|Am Stein hängt ein Holzschild: „A. W., New Orleans. {steinZeile}“} Auf e4 liegt eine gelbe Blume. #sprecher:erzaehler
    -> END
}
{grabGesehen:
    Der Stein ohne Namen. Auf e4 liegt eine gelbe Blume. #sprecher:erzaehler
    -> END
}
// Eilbefund des Autors (15.12.2026, 0.3.220): Endete das Gespräch, nachdem der Bus da war (etwa mit
// „Abbrechen“ beim Warten), stand {rivale} am Zaun, und jedes Ansprechen begann die Sequenz von vorn.
// Sobald der Bus gerufen ist (grabBusGekommen vor der Buszeile), führt jedes weitere Ansprechen in den
// kurzen Abschluss, der {rivale} an den Zaun holt und grabGesehen setzt.
{grabBusGekommen: -> grab_abschluss}
-> grab_erstes

=== grab_erstes ===
// Kapitel 56 (Roman): der Stein ohne Namen mit dem eingeritzten Brett; „Hier bin ich angekommen“
// mit ambrose.angekommen; Junos gelbe Blume auf e4, das einzige Farbige im Bild.
{not pruittGetroffen:
    ~ pruittGetroffen = true
    Ein alter Mann mit breitem Hut und einem Metalldetektor eilt zwischen den Kreuzen heran, so schnell es seine Knie erlauben. #sprecher:erzaehler #klang:metalldetektor #gehe:pruittAussen>51,32>rennt
    Pruitt. Ich bin die Einwohnerzahl. #sprecher:pruitt #stimmung:laechelt
- else:
    // Gehdauer (gehdauer.py, 3.12.2026): Wer Pruitt schon kennt, wartete sonst 12 s, bis er gehend
    // die 37 Felder vom Saloon zum Grab geschafft hatte; jetzt eilt er auch hier.
    Mr. Pruitt eilt mit seinem Metalldetektor zwischen den Kreuzen heran, so schnell es seine Knie erlauben. #sprecher:erzaehler #klang:metalldetektor #gehe:pruittAussen>51,32>rennt
}
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 43 (006-023)): Der Stein liegt im Bild im Friedhof am hinteren Zaun, der Zaun läuft weiter.
Ganz hinten am Zaun, dahinter fängt die Wüste an, liegt ein niedriger Stein ohne Namen. Eingeritzt: acht mal acht Vierecke. #sprecher:erzaehler #bild:stein_brett #gehe:held>50,35;juno>49,36;mutter>51,36
Mr. Pruitt nimmt den Hut ab. #sprecher:erzaehler #bild:aus
Im Kirchenbuch steht eine Zeile dazu. Ich kann sie auswendig. #sprecher:pruitt #stimmung:nachdenklich
„Ein Reisender aus dem Süden, Februar 1866. Fieber. Führte ein Schachbrett mit sich und bat, es seiner Schwester zu senden.“ #sprecher:pruitt #stimmung:nachdenklich
„Name unleserlich.“ #sprecher:pruitt #stimmung:nachdenklich
Der Schmied hat den Stein gemacht. Der Fremde hat ihm in drei Tagen das Spiel beigebracht, zwischen zwei Fieberanfällen. #sprecher:pruitt #stimmung:nachdenklich
Ambrose steht lange vor dem Stein. #sprecher:erzaehler #pause:3 #geist:ambrose
Hier bin ich angekommen. #sprecher:ambrose #stimmung:friedlich #musik:ambrose.angekommen
Nur nicht dort, wo ich wollte. #sprecher:ambrose #stimmung:friedlich
Er beugt sich zum Stein hinunter und legt die Hand darauf. Sie geht nicht hindurch. #sprecher:erzaehler
Ein Schmied. Er hieß Gideon. #sprecher:ambrose #stimmung:lachtOhneSpott
Er hat jeden Springerzug laut mitgezählt. Eins, zwei, und eins. #sprecher:ambrose #stimmung:lachtOhneSpott
Ich hatte ihn ganz vergessen. #sprecher:ambrose #stimmung:lachtOhneSpott
Ist er hier? Ist das seiner? #sprecher:juno #stimmung:ueberrascht
* [Nicken]
- Juno pflückt eine kleine gelbe Blume, die einzige weit und breit, und legt sie auf den Stein. Auf e4. #sprecher:erzaehler #bild:blume_e4 #gehe:juno>49,35
Guter Zug. #sprecher:ambrose #stimmung:laechelt
Du sagst es ihr. Sie wird rot. #sprecher:erzaehler #bild:aus
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 46 (006-023)): Am Ortsausgang steht im Bild ein Haltestellenschild; {rivale} trägt im Bild eine Jacke, keinen Pullover.
// Plausibilität (11.12.2026): {rivale} wusste von Juno, wohin ihr fahrt (Bitte an der Bergstation).
Juno hat {rivale} seit Crossroads jeden Abend geschrieben, wohin ihr fahrt. Gestern Abend stand in der Nachricht: Ghost Town. #sprecher:erzaehler
~ grabBusGekommen = true
Ein Überlandbus hält an der Haltestelle am Ende der Hauptstraße, an der sonst nie einer hält. #sprecher:erzaehler #klang:bus #schwenk:gt7Haltestelle #fahrzeug:ueberlandbus>ankunft>aus:victorBus>zu:50,24
{rivalin:Ein Mädchen|Ein Junge} steigt aus, mit Rucksack und einem kleinen alten Buch. {rivale}. #sprecher:erzaehler #gehe:victorBus>50,23 #schwenk:victorBus
// Anwesenheit (28.11.2026): {rivale} geht sichtbar in den Saloon und steht danach dort (ghostTown.victor).
// Nebenbei (29.11.2026): Das Gespräch endet, während er geht (vorher „Weiter“ 8 s gesperrt).
{rv_Er} hebt die Hand, ein wenig steif, wie jemand, der das Winken noch übt. {rv_Er} geht in den Saloon. #sprecher:erzaehler #gehe:victorBus>saloonTuer>nebenbei
// Erst am Ende (fruehabgang.py, 12.12.2026): Die Variable beendet das wenn einer wartenden Figur, die vorher hereinkommt.
~ grabGesehen = true
-> END

=== grab_abschluss ===
// Abschluss der Grabsequenz (Eilbefund 15.12.2026): Dialog der wartenden Figur ghostTown.victorBus und
// Ziel des Steins, sobald der Bus da war. Startet die Sequenz nie neu; setzt grabGesehen am Ende.
~ grabBusGekommen = true
An der Haltestelle wartet {rivale}, mit Rucksack und einem kleinen alten Buch. {rv_Er} hebt die Hand, ein wenig steif, wie jemand, der das Winken noch übt. #sprecher:erzaehler #gehe:victorBus>50,23 #schwenk:victorBus
Ich bin im Saloon. #sprecher:victor #stimmung:nachdenklich
{rv_Er} geht in den Saloon. #sprecher:erzaehler #gehe:victorBus>saloonTuer>nebenbei #schwenk:held
~ grabGesehen = true
-> END

// ---------------------------------------------------------------- Die Nacht (Szene 101)

=== nacht ===
{
- not fernpartieGespielt:
    // Browserdurchgang (24.12.2026): Nach der Erinnerung ist es Nacht, der Satz sprach trotzdem von der Sonne.
    {tageszeit == "nacht":Über Ghost Town stehen die Sterne, dicht an dicht.|{tageszeit == "abend":Über Ghost Town wird der Himmel dunkler. Die Sterne kommen bald.|Über Ghost Town steht die Sonne. Die Sterne kommen erst heute Nacht.}} #sprecher:erzaehler
    -> END
- ambroseSagtEsGesehen:
    {tageszeit == "nacht" or tageszeit == "abend":Über Ghost Town stehen|Nachts stehen über Ghost Town} mehr Sterne als Häuser. #sprecher:erzaehler
    -> END
}
-> nacht_ambrose

=== nacht_ambrose ===
// Kapitel 59 (Roman): Ambrose sagt es. Nachtstück zum dritten und letzten Mal mit Ambroses
// Thema als Gegenstimme; bei „Bleib“ ein gehaltener Ton (S74). Er sitzt zum vierten Mal.
~ ambroseSagtEsGesehen = true
// Anwesenheit (28.11.2026): Der Abend spielt draußen; Juno ist als Begleiterin beim Helden, {rivale}
// und Mr. Pruitt sind im Saloon.
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 9 und 11): Juno steht im Bild neben {held}, nicht auf den Stufen (seit 0.3.178 gehen Begleiter mit #gehe, siehe die Zeile „Draußen liegt Mondlicht“).
// Stundenbrücke (Plan zeitbruecken_09-12.md a2, lang, 9.12.2026): Die Stunden vergehen als Bildfolge.
Ihr schlaft auf den Bänken im Saloon. Am nächsten Morgen geht ihr zum Friedhof. Juno zeichnet die Holzkreuze ab, eins nach dem anderen. #sprecher:erzaehler #szenenbild:brueckeGhostFriedhof #uhr:9+1
In der alten Schmiede hält Mr. Pruitt ein glühendes Hufeisen, und du schlägst mit dem Hammer zu. #sprecher:erzaehler #szenenbild:brueckeGhostSchmiede #uhr:12
Am Nachmittag flimmert die Hitze über dem Gehsteig. Juno klebt Zettel ins Tagebuch. #sprecher:erzaehler #szenenbild:brueckeGhostGehsteig #uhr:15
Aus dem Saloon riecht es nach Bohnen, Mr. Pruitt kocht. Juno klebt neben dir eine ganze Partie ins Tagebuch; {rivale} hat drinnen gesagt, das darf man nicht. #sprecher:erzaehler #licht:nacht #geraeusch:saloon #uhr:nacht #szenenbild:aus
Glitzer ist für alles, was man nicht vergessen will. Das ist die Regel. #sprecher:juno #stimmung:froh
Ich hab sie gemacht. #sprecher:juno #stimmung:froh
{not arenaGesehen: Morgen geht es zum See. Und hinter dem See wartet die Capital Arena, das schreib ich noch dazu. #sprecher:juno #stimmung:froh}
Draußen liegt Mondlicht auf den Brettern. Die Stadt kommt dir nicht mehr leer vor. #sprecher:erzaehler #geraeusch:ghosttown #musik:nachtstueck #gehe:juno>saloonTuer>nebenbei;mutter>saloonTuer>nebenbei
Sie kommt dir vor wie etwas, das fertig ist. #sprecher:erzaehler
Ambrose wartet am Ende des Gehsteigs, wo die Bretter aufhören. #sprecher:erzaehler #geist:ambrose
Setz dich. #sprecher:ambrose #stimmung:nachdenklich
Du setzt dich auf die Kante. Der Staub ist noch warm vom Tag. #sprecher:erzaehler #stelle:held>47,20>sitzt:unten
Ich muss dir etwas sagen. Ich glaube, du weißt es schon. #sprecher:ambrose #stimmung:still
{esIstStillGesagt:
    Im Wald habe ich dir erzählt, dass es still geworden ist. Seit der Partie im Saloon ist es mehr als das. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Seit der Bergstation sehe ich die Stellung nicht mehr im Dunkeln. Seit der Partie im Saloon ist es mehr als das. #sprecher:ambrose #stimmung:nachdenklich
}
Ich bin leichter. Das Brett hält mich nicht mehr so fest. #sprecher:ambrose #stimmung:nachdenklich
Er betrachtet seine Hand. Sie ist durchsichtiger als sonst. #sprecher:erzaehler
Ich könnte, glaube ich, ein paar Schritte weiter vom Brett weggehen als bisher. Ich habe es nicht versucht. #sprecher:ambrose #stimmung:nachdenklich
* [„Warum nicht?“]
- Weil ich nicht weiß, ob ich dann zurückkäme. Und es gibt noch etwas, das ich sehen will. #sprecher:ambrose #stimmung:nachdenklich
Er stellt sich neben dich, die Füße im Staub. Dreimal ist er sonst wieder gegangen. Diesmal bleibt er. #sprecher:erzaehler #gehe:ambrose>46,20
Du hast mitgezählt. #sprecher:erzaehler
Noch eine Partie. Deine. #sprecher:ambrose #stimmung:friedlich
Gegen {rv_ihn}. In der großen Halle, vor allen Leuten. #sprecher:ambrose #stimmung:friedlich
Dann ist es gut. #sprecher:ambrose #stimmung:friedlich
* [„Und dann gehst du.“]
- Ja. #sprecher:ambrose #stimmung:nachdenklich #pause
* (bleib) [„Bleib.“]
    Du sagst es wie jemand, der fünf ist. Er lacht nicht. #sprecher:erzaehler #musik:aus #pause:4
* [„Ich weiß.“]
    Natürlich weißt du es. Vielleicht seit dem Felsbogen. #sprecher:ambrose #stimmung:laechelt #musik:aus #pause:4
    // Lektorat 20.11.2026: Die Wahl „Ich weiß.“ gilt; vorher sagte {held} hier trotzdem „Bleib“.
    Ihr seht beide auf die leere Straße. Keiner sagt das andere Wort. #sprecher:erzaehler
- Ich könnte bleiben, in deinem Zimmer auf der Fensterbank, in einem Geigenkasten. #sprecher:ambrose #stimmung:laechelt #musik:nachtstueck
Ich könnte deine Partien kommentieren, bis du mich nicht mehr hören willst. #sprecher:ambrose #stimmung:laechelt
Ein Geist, der bleibt, wird ein Möbelstück, {held}. Etwas, um das man herumgeht. #sprecher:ambrose #stimmung:nachdenklich
Ich war lange genug ein Brett. #sprecher:ambrose #stimmung:nachdenklich
In Maple Falls sitzt eine alte Frau auf einer Veranda mit zwei Stühlen. Ich möchte nicht der sein, wegen dem du einen leeren Stuhl hinstellst. #sprecher:ambrose #stimmung:nachdenklich
* [„Mrs. Calloway lernt jetzt Schach. Von Owen.“]
// Browserdurchgang (24.12.2026): Wer Mrs. Calloway nach Akt 1 nicht mehr besucht, kennt Owen nicht.
- Owen, der Junge von gegenüber, hat dir geschrieben: Sie haben einen Tisch zwischen die Stühle gestellt. #sprecher:erzaehler
Dann ist es noch besser, als ich dachte. #sprecher:ambrose #stimmung:lachtOhneSpott
{bleib:Ich bin froh, dass du es gesagt hast. Es hat mich in meinem ganzen Leben niemand gebeten zu bleiben.|Du hast mich nicht gebeten zu bleiben. Das ist das Freundlichste, was du tun konntest.} #sprecher:ambrose #stimmung:laechelt
{bleib:Ich war sehr gut im Gehen. Es ist ein seltsames Geschenk, am Ende gefragt zu werden.|Ich war sehr gut im Gehen. Du machst es mir leicht.} #sprecher:ambrose #stimmung:friedlich
Über euch fällt ein Stern, lang und hell, bis hinter den Friedhof. #sprecher:erzaehler #teilchen:sternschnuppen #klang:sternschnuppe
Ich habe mir auch etwas gewünscht. Ich bin tot, mir kann nichts mehr misslingen. #sprecher:ambrose #stimmung:lacht
Dass du im Finale in der Capital Arena einen Fehler machst, einen kleinen, den du merkst. #sprecher:ambrose #stimmung:laechelt
Und dass du danach den besten Zug deines Lebens spielst. #sprecher:ambrose #stimmung:laechelt
* [„Das ist ein gemeiner Wunsch.“]
- Es ist der schönste, den ich habe. #sprecher:ambrose #stimmung:friedlich #musik:ambrose.held.gespraech #stelle:juno>37,20 #stelle:mutter>36,20
// Befund des Autors (28.12.2026): Juno und Mama gingen vorher in den Saloon und standen danach plötzlich wieder da.
// Das #stelle versetzt sie noch unsichtbar an den Bildrand: Von der Tür (22,20) wären es 25 Felder.
Vom Saloon her nähern sich Schritte. Juno und Mama kommen zurück. #sprecher:erzaehler #gehe:juno>46,21;mutter>45,21
Wir haben dir Bohnen aufgehoben. #sprecher:juno #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Ansehen (Runde 6)

=== ortsschild ===
Am Ortseingang stehen zwei Pfosten. Das Schild dazwischen fehlt. #sprecher:erzaehler
-> END

=== steckbrief ===
Am Brett vor dem Sheriffbüro klebt ein Steckbrief, von der Sonne fast weiß: „Gesucht: Kartenzinker. 50 Dollar.“ Das Gesicht ist nicht mehr zu erkennen. #sprecher:erzaehler
-> END

=== amboss ===
Ein rostiger Amboss im Sand. Ein Hufeisen liegt noch darauf, als wäre der Schmied nur kurz weg. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Nach dem Abspann: Ein Name für den Stein

// Abenteuer 2 (docs/spiel/34_Nach_dem_Abspann.md): Mr. Pruitt will ein Schild an den Stein ohne
// Namen nageln, schreibt aber nichts, was er nicht belegen kann. Quest ghostTown.steinName: Auftrag
// bei Mr. Pruitt im Saloon (stein_auftrag), Gästebuch bei Nora im Hotel (herausforderer-9.ink,
// Gedächtnisstellung ghostTown.gaestebuch), Schild am Stein (stein_schild). Ambrose schweigt
// (Leitplanke 1); er ist nur im Stein und im Gästebuch da. Keine Münzen, keine Musik am Stein.
// Ortsabweichung vom Konzept: Den Auftrag gibt Mr. Pruitt im Saloon, wo er nach dem Akt steht
// (Tagesablauf); am Stein steht er erst, wenn er das Schild bringt (orte.json, pruittAussen).
=== stein_pruitt ===
{
- not steinAuftragGesehen: -> stein_auftrag
- gaestebuchGesehen: -> stein_zum_grab
- else: -> stein_wartet
}

=== stein_auftrag ===
~ steinAuftragGesehen = true
~ pruittGetroffen = true
{briefPruittGelesen:
    Du hast meinen Brief gekriegt. Ich hab die Marke selbst angeleckt. #sprecher:pruitt #stimmung:froh
- else:
    Besuch! Zweimal in einem Jahr. Das ist ein Rekord für Ghost Town. #sprecher:pruitt #stimmung:froh
}
Ich will dem Stein ohne Namen ein Schild geben. Ein Grab ohne Namen ist wie ein Haus ohne Tür. #sprecher:pruitt #stimmung:nachdenklich
Aber im Kirchenbuch steht „Name unleserlich“. Und ich schreib nichts, was ich nicht belegen kann. #sprecher:pruitt #stimmung:nachdenklich
* {gefundenUmschlag} [Den leeren Umschlag aus Ironwood zeigen]
    ~ umschlagGezeigt = true
    Du legst den Umschlag vor ihn hin: „An Mr. A. Whitlock, Esq., New Orleans.“ #sprecher:erzaehler
    Mr. Pruitt hält ihn lange ins Licht. #sprecher:erzaehler
    New Orleans. Ein Reisender aus dem Süden, sagt das Kirchenbuch. Das passt. #sprecher:pruitt #stimmung:nachdenklich
    Aber ein leerer Umschlag ist noch kein Mann im Grab. Ich brauch noch einen Beleg. #sprecher:pruitt #stimmung:nachdenklich
* [„Was bräuchtest du als Beleg?“]
    Etwas Geschriebenes von damals. Mit Namen, Ort und Zeit. #sprecher:pruitt #stimmung:nachdenklich
- Nora räumt das alte Hotel aus, Zimmer für Zimmer. Sie hat gerufen, sie hätte ein altes Buch gefunden. #sprecher:pruitt #stimmung:nachdenklich
Geh zu Nora ins Hotel und frag nach dem Buch. Meine Knie mögen keine Treppen. #sprecher:pruitt #stimmung:laechelt
-> END

=== stein_wartet ===
{~Nora ist im Hotel. Frag sie nach dem alten Buch.|Ein Name, ein Ort, eine Zeit. Dann schreib ich. Nora im Hotel hat das Buch.} #sprecher:pruitt #stimmung:laechelt
-> END

=== stein_zum_grab ===
Das Gästebuch? Dann hol ich Hammer und Brett. Wir treffen uns am Stein, ganz hinten auf dem Friedhof. #sprecher:pruitt #stimmung:froh
-> END

=== stein_schild ===
~ steinSchildGesehen = true
Mr. Pruitt eilt zwischen den Kreuzen heran, so schnell es seine Knie erlauben, Hammer und Brett unter dem Arm. #sprecher:erzaehler #musik:aus #gehe:pruittAussen>held>rennt
{umschlagGezeigt:Auf dem Brett steht in frischer Farbe: „A. Whitlock, New Orleans.“|Auf dem Brett steht in frischer Farbe: „A. W., New Orleans.“} #sprecher:erzaehler
{umschlagGezeigt:
    Das Gästebuch sagt A. W. aus New Orleans, mit Brett. Dein Umschlag sagt Whitlock. Das reicht mir. #sprecher:pruitt #stimmung:nachdenklich
- else:
    Das Gästebuch sagt A. W. aus New Orleans, mit Brett. Mehr weiß ich nicht, also schreib ich nicht mehr. #sprecher:pruitt #stimmung:nachdenklich
}
Unter den Namen kommt bei uns noch eine Zeile. Die sollst du sagen. #sprecher:pruitt #stimmung:nachdenklich
* [„Er kam an.“]
    ~ steinZeile = "Er kam an."
* [„Spieler.“]
    ~ steinZeile = "Spieler."
* [„Guter Zug.“]
    ~ steinZeile = "Guter Zug."
- Mr. Pruitt schreibt die Zeile langsam unter den Namen: „{steinZeile}“ #sprecher:erzaehler
Drei Schläge mit dem Hammer. Dann ist es sehr still. Nur der Wind geht über den Friedhof. #sprecher:erzaehler #pause:3
Er setzt den Hut wieder auf. #sprecher:erzaehler
Jetzt hab ich einen Nachbarn mit Namen. #sprecher:pruitt #stimmung:laechelt
-> END

=== stein_pruitt_alltag ===
{~Gestern waren zwei aus Riverton da. Ich hab ihnen den Stein gezeigt.|Den Detektor hab ich in die Ecke gestellt. Ich führ jetzt lieber Besucher.|Ich bin die Einwohnerzahl. Und mein Nachbar hat jetzt einen Namen.} #sprecher:pruitt #stimmung:laechelt
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== pruitt_unterwegs ===
{
- tageszeit == "morgen":
    {pruittGetroffen:Pruitt|Ein Mann mit Lederweste} steht im Laden an der Waage und wiegt eine Handvoll Hufnägel ab. #sprecher:erzaehler
    Nägel nach Gewicht, wie früher. Ab neun bin ich drüben im Saloon. #sprecher:pruitt #stimmung:neutral
- else:
    {pruittGetroffen:Pruitt|Ein Mann mit Lederweste} steht in der Post vor den Fächern und sieht in ein leeres hinein. #sprecher:erzaehler
    Keine Post. Wie jeden Tag. Um eins bin ich wieder im Saloon. #sprecher:pruitt #stimmung:neutral
}
-> END
