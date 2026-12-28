// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreRaeuberschachOffen = false
VAR lehreTandemOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR fernpartieGespielt = false
// Ort: Pinewood Camp am See im Red-Giants-Nationalpark (Akt 4): Hütten, Lagerfeuerplatz, Kanus,
// Kiosk (Story-Bibel 27.3, Weltbeschreibung 5.12, O3).
//
// Szenen der Bibel (Abschnitt 29): 95 Das Sommercamp (Betreuer Ezra, Kinder aus allen Städten:
// Dex und Mae aus Cedar Creek, Tamsin aus Riverton, Lou aus Port Delacroix; am Lagerfeuer Tandem
// und Räuberschach, Mae zeigt Sterne, Fund Marshmallow-Stock), 96 Hollis im Wald (Begegnung
// pinewoodCamp.hollis, ohne Uhr, beim ersten Sieg Zweite Chance). Kiosk: Laden pinewoodCamp.kiosk.
// Einstiege wie in orte.json: ankunft_zu_fuss, ezra, hollis, dex, mae, lou, tamsin,
// weg_crossroads, lagerfeuer, kiosk, weg_ghost.
//
// Varianten: Räuberschach ist spielbar (pinewoodCamp.raeuberschach gegen Ezra, seit 26.11.2026).
// Tandem wird nach dem ersten Abend am Feuer gespielt: mit Sam gegen Dex und Mae (Begegnung
// pinewoodCamp.tandem, Variante „tandem“, Quest pinewoodCamp.tandem, Fund tandemliste; Auftrag des
// Hauptchats 26.11.2026). Der erste Abend selbst bleibt erzählt (Kapitel 55).
// Variablen: ausgangPinewoodCampHollis setzt die Hülle (R42); die übrigen setzt diese Datei.
// Der Marshmallow-Stock kommt über gibFund; Ink merkt ihn sich selbst (stockGefunden).

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibKarte(kennung)
EXTERNAL gibFund(kennung)
EXTERNAL oeffneLaden(kennung)

// Ortstreue (28.11.2026): Tageszeit beim Ansprechen (regeln/ortstreue.ts); Ezras Marshmallows
// „für heute Abend“ nicht mitten in der Nacht (uhrstellen_mehr.py, zufall, 7.12.2026).
VAR tageszeit = "tag"
// Von der App gesetzt; die Morgenblöcke der Tagesabläufe beginnen um 5, „tageszeit“ heißt bis 6 noch „nacht“.
VAR stunde = 12
// Tagesablauf mit Leben (16.12.2026): Die App setzt beim Ansprechen amplatz und tageszeit (regeln/ortstreue.ts).
VAR amplatz = true
VAR held = "Du"
VAR ankunftCampGesehen = false
VAR ezraGetroffen = false
VAR lagerfeuerGesehen = false
VAR brueckeKanuGebeten = false
VAR brueckeKanuGesehen = false
VAR stockGefunden = false
VAR varianteRaeuberschachGelernt = false
VAR varianteTandemGelernt = false
VAR ausgangPinewoodCampTandem = ""
VAR tandemlisteGeschenkt = false
VAR raeuberHolzfigurGegeben = false
VAR ausgangPinewoodCampRaeuberschach = ""
VAR endePinewoodCampRaeuberschach = ""
VAR hollisGetroffen = false
VAR hollisKarteGegeben = false
VAR ausgangPinewoodCampHollis = ""
VAR kioskGesehen = false
// Aus weg-crossroads-pinewood.ink: Wer beim Lebendschach im Wald kommandiert hat, kennt Ezra schon.
VAR lebendschachGesehen = false
// Plausibilität Nebenquests (11.12.2026): „Feldherr“ nur, wenn der Held auf der Lichtung kommandiert hat (setzt weg-crossroads-pinewood.ink).
VAR lebendschachBelohnt = false
// Aus cedar-creek-aussen.ink: die Sternennacht am Steg ist freiwillig.
VAR sternennachtGesehen = false
// Gutachten M3.4: „Es ist still“ (Kapitel 54, Schluss) fällt beim Eintritt ins Camp, nicht am Rangerhaus.
VAR esIstStillGesagt = false
// Aus Riverton (riverton-pavillon.ink): Die Nebenquest „Zuschauen“ bleibt nachholbar, auch wenn Slick
// und Ray den Pavillon verlassen haben (Befund der Chaos-Simulation, 14.11.2026).
VAR zuschauenAngeboten = false
VAR slickBeobachtenBestanden = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Aus capital-arena-aussen.ink: Wer die Halle schon betreten hat (ältere Spielstände), darf ohne
// Lagerfeuer weiter (N3030). Hier nur gelesen.
VAR arenaGesehen = false

// ---------------------------------------------------------------- Ankunft (Szene 95)

=== ankunft_zu_fuss ===
{ankunftCampGesehen:
    Zwischen den Riesenbäumen öffnet sich der Wald. Vor dir liegt der See mit den Hütten des Camps. #sprecher:erzaehler #schwenk:pw7Bootssteg3
    -> END
}
-> ankunft_camp

=== ankunft_camp ===
// Kapitel 55 (Roman): vierzig Kinder aus dem ganzen Staat, ein Drittel kennt {held}.
{not esIstStillGesagt: -> es_ist_still ->}
~ ankunftCampGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 31): Zelte stehen in einer Reihe; See, Steg und Boot im zweiten Satz mit eigenem Schwenk, keine Kanus kieloben.
// Zeitbrücken (9.12.2026, uhrfolge „sprung“): Die Nacht wird erzählt.
Ihr schlaft eine Nacht unter den Riesenbäumen. #sprecher:erzaehler #uhr:nacht #szenenbild:sternenhimmel
Das Camp liegt zwischen den Bäumen. Zelte in einer Reihe, Blockhütten, in der Mitte der Feuerplatz. #sprecher:erzaehler #musik:pinewood #geraeusch:camp #schwenk:pwZeltGruen #uhr:tag+1 #szenenbild:aus
Unten liegt der See, mit Stegen und einem Boot. #sprecher:erzaehler #schwenk:pw7Bootssteg3
Ein Schild aus einem halben Baumstamm: „Pinewood Camp. Schach, Schwimmen, Schlafen. In dieser Reihenfolge.“ #sprecher:erzaehler #bild:schild_camp #schwenk:pw27SchildCamp
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 32): im Bild sind nur wenige Kinder.
Kinder aus dem ganzen Staat sind hier. Ein paar davon kennst du. #sprecher:erzaehler #bild:aus
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 33): Die Marshmallow-Maschine steht jetzt auf der Karte (rq12MarshmallowMaschine, 30,17).
Dex zeigt auf seine Maschine, die Marshmallows von selbst dreht. Sie funktioniert fast. #sprecher:erzaehler #schwenk:rq12MarshmallowMaschine
Mae hat ihre Sternkarte dabei. Lou hat Muscheln im Haar und einen Plan. #sprecher:erzaehler #schwenk:mae
Die kennen sich alle seit einer Woche. Mae hat allen die Sterne erklärt. #sprecher:juno #stimmung:froh
Ich brauch ein zweites Tagebuch. #sprecher:juno #stimmung:froh
-> END

// Kapitel 54, Schluss (Roman): erstes Zeichen des Abschieds, ohne das Wort; am Waldrand vor dem Camp.
=== es_ist_still ===
~ esIstStillGesagt = true
Nebel hängt zwischen den Stämmen. Im weichen Boden sind Spuren, breit, mit fünf Zehen. #sprecher:erzaehler #bild:baerenspuren
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 30): Mama geht nicht (Begleiter gehen keine #gehe), sie bleibt dicht beim Helden.
Mama bleibt dicht neben dir. #sprecher:erzaehler
// Wer das Camp erst nach dem Abschied besucht, sieht nur die Spuren; Ambroses Satz entfällt.
{abschiedGesehen: ->->}
{held}, die Stellung auf dem kleinen Brett in deiner Tasche. Ich sehe sie nicht mehr im Dunkeln. #sprecher:ambrose #stimmung:nachdenklich #bild:aus
* [„Was heißt das?“]
- Ich weiß es nicht genau. Seit der Bergstation. #sprecher:ambrose #stimmung:nachdenklich
Seit dieser Zug gekommen ist. #sprecher:ambrose #stimmung:nachdenklich
Wenn ich die Augen schließe, ist da nichts mehr. Das erste Mal seit achtzehnhundertsechsundsechzig ist es still. #sprecher:ambrose #stimmung:friedlich
Du bleibst stehen. #sprecher:erzaehler #pause:2
Geh weiter. Es ist gut. #sprecher:ambrose #stimmung:friedlich
Es ist sehr gut. Ich wollte es dir nur sagen. #sprecher:ambrose #stimmung:friedlich
->->

// ---------------------------------------------------------------- Ezra

=== ezra ===
{not amplatz: -> ezra_unterwegs}
{ezraGetroffen: -> ezra_alltag}
~ ezraGetroffen = true
Vor dir steht ein junger Mann mit einer Gitarre auf dem Rücken und einer Pfeife um den Hals. #sprecher:erzaehler
{lebendschachBelohnt:Da bist du ja! Unser König aus dem Wald.|Ezra, ich bin hier der Betreuer. Du bist das Schachkind, von dem alle reden?} Heute Abend ist {lagerfeuerGesehen:wieder }Lagerfeuer. #sprecher:ezra #stimmung:froh
-> ezra_regeln(varianteRaeuberschachGelernt)

// `kennt`: {held} hat Räuberschach schon gelernt (Zwillinge in Cedar Creek, Priya); dann nur ein Satz.
=== ezra_regeln(kennt) ===
{not varianteRaeuberschachGelernt:
    ~ lehreRaeuberschachOffen = true
}
~ varianteRaeuberschachGelernt = true
{not varianteTandemGelernt:
    ~ lehreTandemOffen = true
}
~ varianteTandemGelernt = true
Ezra hat eine Gitarre, auf der zwei Saiten fehlen. #sprecher:erzaehler
Tandem! Zwei gegen zwei! #sprecher:ezra #stimmung:lacht
Was dein Partner schlägt, kriegst du in die Hand und darfst es einsetzen! Wer redet, wird gekitzelt! #sprecher:ezra #stimmung:lacht
{kennt:
    Und Räuberschach! Das kennst du schon, das sehe ich dir an. Wer hier war, nimmt es mit nach Hause. #sprecher:ezra #stimmung:lacht
- else:
    Und Räuberschach: Wer alles verliert, gewinnt. Schlagen ist Pflicht. #sprecher:ezra #stimmung:laechelt
    Wer als Erster keine Figur mehr hat, ist Sieger. #sprecher:ezra #stimmung:laechelt
}
-> ezra_angebot

// Räuberschach wirklich spielen (Auftrag des Hauptchats, 26.11.2026); Tandem folgt (mittel-4).
=== ezra_angebot ===
Ich hab ein Brett im Rucksack. Räuberschach, jetzt gleich? #sprecher:ezra #stimmung:froh
+ [„Her damit.“]
    {lehreRaeuberschachOffen: -> lehre_ezra}
    ~ beginnePartie("pinewoodCamp.raeuberschach")
    -> END
+ [„Heute Abend.“]
    Ich halt dir einen Platz am Feuer frei. #sprecher:ezra #stimmung:lacht
    -> END

=== ezra_raeuberschach_danach ===
{lehrpartieGespielt: -> lehre_ezra_danach}
{ausgangPinewoodCampRaeuberschach:
- "sieg":
    Alles weg und gewonnen! So muss das. #sprecher:ezra #stimmung:lacht
    {not raeuberHolzfigurGegeben:
        ~ raeuberHolzfigurGegeben = true
        Er drückt dir einen Holzbauern aus der Lagerfeuerkiste in die Hand. Eine Seite ist schwarz. #sprecher:erzaehler
        ~ gibFund("raeuberHolzfigur")
    }
    -> ezra_angebot
- "remis":
    Unentschieden im Räuberschach. Das gibt's selten. Das schreib ich mir auf. #sprecher:ezra #stimmung:laechelt
    -> ezra_angebot
- else:
    {endePinewoodCampRaeuberschach != "aufgabe":Du hast zu gut aufgepasst. Im Räuberschach ist das ein Fehler.|Aufgeben gilt nicht. Im Räuberschach verschenkt man Figuren, nicht die Partie.} #sprecher:ezra #stimmung:lacht
    -> ezra_angebot
}
-> END

=== ezra_alltag ===
{~Kanus nur mit Weste! Auch du, {held}!|Am Kiosk gibt's Limo und Marshmallows. {tageszeit == "nacht":Die Marshmallows sind schon alle.|Die Marshmallows sind für heute Abend.}|Lou hat gestern im Räuberschach die Dame schon im zweiten Zug verschenkt, absichtlich. Genial.} #sprecher:ezra #stimmung:laechelt
+ {lagerfeuerGesehen} [„Spielen wir Tandem?“]
    -> tandem_angebot
+ [„Eine Runde Räuberschach?“]
    {lehreRaeuberschachOffen: -> lehre_ezra}
    ~ beginnePartie("pinewoodCamp.raeuberschach")
    -> END
+ [„Erklär mir die Regeln vom Lagerfeuer noch einmal.“]
    -> ezra_regeln(false)
+ [„Bis nachher.“]
    -> END

// ---------------------------------------------------------------- Lagerfeuer

// Anwesenheit (28.11.2026): Sam ist mit im Camp und steht am Feuer (pinewoodCamp.sam).
=== sam ===
{lagerfeuerGesehen:
    {~Die Chefin ist zurück. Merk dir das.|Tandem? Ich nehm das Brett neben dir.|{abschiedGesehen:Zehn Kerben. Jetzt fehlt keine mehr.|Neun Kerben. Eine fehlt noch.}} #sprecher:sam #stimmung:froh
- else:
    Heute Abend ist Lagerfeuer. Bring Hunger mit. #sprecher:sam #stimmung:froh
}
-> END

=== lagerfeuer ===
{
- not ankunftCampGesehen:
    Ein Kreis aus Steinen, darin brennt ein Feuer. #sprecher:erzaehler
    -> END
- not lagerfeuerGesehen and not brueckeKanuGesehen: -> kanu_bitte
- not lagerfeuerGesehen: -> lagerfeuer_abend
- else: -> lagerfeuer_alltag
}

// Stundenbrücke (Plan zeitbruecken_09-12.md a2, mittel, 9.12.2026): Bis zum Lagerfeuer am Abend
// vergehen Stunden; Dex und Mae nehmen {held} im Kanu mit (Bitte am Feuerplatz, Fahrt an den Kanus).
=== kanu_bitte ===
~ brueckeKanuGebeten = true
Ein Kreis aus Steinen, darin brennt ein kleines Feuer. Bis heute Abend ist es noch lang. #sprecher:erzaehler
Dex lässt das Brett am Klapptisch stehen und kommt zu dir. #sprecher:erzaehler #gehe:dex>held
Bis zum Feuer dauert es noch. Komm mit aufs Wasser, wir haben ein Kanu frei. Bei den Kanus am Ufer. #sprecher:dex #stimmung:froh
-> END

=== kanu_fahrt ===
{not brueckeKanuGebeten:
    ~ brueckeKanuGebeten = true
    Dex kommt vom Feuerplatz herunter ans Ufer. #sprecher:erzaehler #gehe:dex>held
    Bis zum Feuer dauert es noch. Komm mit aufs Wasser, wir haben ein Kanu frei. #sprecher:dex #stimmung:froh #szenenbild:brueckeKanuUfer
}
~ brueckeKanuGesehen = true
Dex und Mae schieben das Kanu mit dem Kreidebrett ins Wasser. Du kletterst in die Mitte. #sprecher:erzaehler #uhr:14 #szenenbild:brueckeKanuAblegen
Unter dem Kanu ziehen Fische vorbei. Ihr zählt sie und kommt jedes Mal auf eine andere Zahl. #sprecher:erzaehler #szenenbild:brueckeKanuFische
Auf der Insel esst ihr Brote und spielt auf dem Kreidebrett im Kanu eine Partie, bis die Wellen die Figuren umwerfen. #sprecher:erzaehler #uhr:16 #szenenbild:brueckeKanuInsel
Als ihr zurückpaddelt, wird das Licht golden. Vom Ufer her riecht es nach Holzfeuer. #sprecher:erzaehler #uhr:abend #szenenbild:brueckeKanuRueckfahrt
-> END

=== lagerfeuer_abend ===
// Kapitel 55 (Roman): die letzte unbeschwerte Nacht. Lagerfeuer mit Ezras Gitarre, Tandem als
// Wahnsinn, Räuberschach (held.rueckwaerts), dann der Steg mit dem Nachtstück, zum zweiten Mal.
~ lagerfeuerGesehen = true
{not varianteTandemGelernt:
    {not varianteRaeuberschachGelernt:
        ~ lehreRaeuberschachOffen = true
    }
    ~ varianteRaeuberschachGelernt = true
    {not varianteTandemGelernt:
        ~ lehreTandemOffen = true
    }
    ~ varianteTandemGelernt = true
}
// Kapitel 55 wird erzählt (Lou gewinnt das Räuberschach). Selbst spielen geht bei Ezra
// (ezra_angebot, seit 26.11.2026). VARIANTE-FEHLT: Tandem (mittel-4).
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 35): das Feuer brennt schon am Tag; Tandem am neuen Klapptisch neben dem Feuer.
Am Abend lodert das Feuer hoch. Am Klapptisch daneben spielst du mit Sam gegen Dex und Mae, und Figuren fliegen über den Tisch. #sprecher:erzaehler #licht:nacht #musik:lagerfeuer #klang:tandem #uhr:abend #szenenbild:brueckeLagerfeuerTandem
{not ezraGetroffen:
    ~ ezraGetroffen = true
    // Lektorat 19.11.2026: Vom Lebendschach auf der Lichtung kennt man ihn schon.
    {lebendschachGesehen:
        Ezra, der Betreuer von der Lichtung, ruft über das Feuer: „Tandem: Was dein Partner schlägt, darfst du einsetzen. Wer redet, wird gekitzelt!“ #sprecher:erzaehler
    - else:
        Ein junger Mann mit Gitarre ruft über das Feuer: „Ich bin Ezra! Tandem: Was dein Partner schlägt, darfst du einsetzen.“ #sprecher:erzaehler
        „Wer redet, wird gekitzelt!“ #sprecher:erzaehler
    }
}
Springer! Ich brauch einen Springer! #sprecher:dex #stimmung:lacht
Sam stellt eine Dame mitten in die feindliche Stellung, aus der Hand. #sprecher:erzaehler #szenenbild:brueckeLagerfeuerDame
Die Chefin ist zurück! #sprecher:sam #stimmung:froh
Er wird gekitzelt. #sprecher:erzaehler #szenenbild:brueckeLagerfeuerGitarre
// Nach dem Abschied (abschiedGesehen) spricht Ambrose nicht mehr: Der Abend läuft ohne seine Sätze.
{abschiedGesehen: -> raeuberschach}
Das ist kein Schach. #sprecher:ambrose #stimmung:ueberrascht
* [„Nein.“]
- Es ist Wahnsinn. Figuren fallen vom Himmel. #sprecher:ambrose #stimmung:lachtOhneSpott
Ich hätte gern mitgespielt. Mit zwanzig. #sprecher:ambrose #stimmung:lacht
Ich wäre unerträglich gewesen. #sprecher:ambrose #stimmung:lacht
-> raeuberschach

= raeuberschach
Dann Räuberschach gegen Lou. Alles ist verkehrt herum. #sprecher:erzaehler #musik:held.rueckwaerts #szenenbild:brueckeLagerfeuerRaeuber
Du stellst deine Dame hin und flehst, dass jemand sie nimmt. #sprecher:erzaehler
Lou gewinnt. Sie hatte einen Plan. #sprecher:erzaehler
{not abschiedGesehen:
    Ein Spiel, bei dem man alles hergibt, und am Ende hat der gewonnen, dem nichts bleibt. #sprecher:ambrose #stimmung:still #pause:2
    Es ist nicht das dümmste Spiel, das ich gesehen habe. #sprecher:ambrose #stimmung:laechelt
}
-> steg_nacht

// Am Steg: derselbe Himmelsausschnitt wie in Cedar Creek (Kapitel 14), Nachtstück zum zweiten Mal.
= steg_nacht
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 37): niemand geht zum Steg (weit weg); der Sternenhimmel über dem Feuerplatz.
Die Kleinen dürfen heute länger aufbleiben. Ihr sitzt am Feuer, und Mae zeigt nach oben. #sprecher:erzaehler #musik:nachtstueck #teilchen:sternschnuppen #uhr:22 #szenenbild:brueckeLagerfeuerSterne
Kassiopeia. Sieht aus wie ein W. #sprecher:mae #stimmung:laechelt
Du musst nicht alles benennen. #sprecher:dex #stimmung:laechelt
Doch. #sprecher:mae #stimmung:laechelt
{sternennachtGesehen:Dieselbe Stelle am Himmel. Monate später, fünfhundert Meilen weiter. #sprecher:erzaehler}
{not stockGefunden:
    ~ stockGefunden = true
    Sam reicht dir einen Stock, vom Feuer geschwärzt, mit Kerben in der Rinde. #sprecher:erzaehler #gehe:sam>held #szenenbild:aus
    Für jeden Sieg eine. Tradition. #sprecher:sam #stimmung:laechelt
    Du hast acht. Und eine für die Sache mit der Chefin. #sprecher:sam #stimmung:laechelt
    Die erste. Im Clubraum. #sprecher:sam #stimmung:laechelt
    ~ gibFund("marshmallowStock")
    „Da hab ich nicht gewonnen. Da hab ich dir was gezeigt.“ #sprecher:erzaehler
    Ja. Eben. #sprecher:sam #stimmung:laechelt
}
{abschiedGesehen:
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 37): man ist nicht mehr am Steg.
    {sternennachtGesehen: Sie stehen noch wie früher. Das hat er einmal gesagt, an einem Steg in Cedar Creek. #sprecher:erzaehler}
    -> stern
}
{sternennachtGesehen:
    Sie stehen noch wie früher. Das habe ich schon einmal bemerkt. #sprecher:ambrose #stimmung:nachdenklich
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 37): man ist nicht mehr am Steg.
    An einem Steg in Cedar Creek. #sprecher:ambrose #stimmung:nachdenklich
    Ich war damals beleidigt, weil kein Stern meinen Namen trägt. Erinnerst du dich? #sprecher:ambrose #stimmung:laechelt
- else:
    Sie stehen noch wie früher. Als Junge wollte ich so bekannt werden wie einer von denen. #sprecher:ambrose #stimmung:nachdenklich
    Geworden bin ich eine Fußnote. Du weißt, wie lang. #sprecher:ambrose #stimmung:laechelt
}
* [„Sechs Wörter.“]
- Sechs Wörter. #sprecher:ambrose #stimmung:lachtOhneSpott
Vierzig Kinder. In hundert Jahren weiß niemand mehr, wie sie hießen. #sprecher:ambrose #stimmung:friedlich
Und es wird nicht das Geringste ausmachen. #sprecher:ambrose #stimmung:friedlich
Sie haben heute Abend gespielt. Das war es. #sprecher:ambrose #stimmung:friedlich
Das war immer alles. #sprecher:ambrose #stimmung:friedlich #pause:2
-> stern

= stern
Über euch fällt ein Stern. Mae schreit auf. #sprecher:erzaehler #klang:sternschnuppe #szenenbild:brueckeLagerfeuerSterne
Du wünschst dir etwas und weißt, dass es nicht in Erfüllung geht. Das ist in Ordnung. #sprecher:erzaehler
// Hauptweg (11.12.2026): Juno hat Mae den Plan geschrieben; Mae kennt die Staubstraße hinter dem Camp.
{fernpartieGespielt:Juno hat geschrieben, ihr wart schon in Ghost Town. Gut, dass ihr für das Feuer zurückgekommen seid.|Morgen wollt ihr nach Ghost Town, hat Juno geschrieben. Hinter dem Camp führt die Staubstraße hin, zwanzig Meilen.} #sprecher:mae #stimmung:nachdenklich
-> END

=== lagerfeuer_alltag ===
{~Das Feuer knistert. Am Rand liegt ein verkohlter Marshmallow.|Am Feuerplatz stehen noch zwei Bretter. Auf einem liegt ein Stapel geschlagener Figuren für das Tandem.|{tageszeit == "nacht":Über dem See steht der Polarstern. Er bleibt immer da.|Vom See her klopft ein Paddel gegen ein Kanu.}} #sprecher:erzaehler
-> tandem_angebot

=== tandem_angebot ===
// Prüfrunde 24.12.2026: Sie kommen erst um sieben (tagesablaeufe.json), die Nacht endet früher.
// Plausibilität Nebenquests (11.12.2026): Dex und Mae sind nachts zu Hause (Tagesablauf).
{tageszeit == "nacht" or stunde < 7:
    Am Feuer ist es still. Dex und Mae schlafen noch, das Tandem muss warten. #sprecher:erzaehler
    -> END
}
Sam winkt mit einem Springer. Dex und Mae sind schon eingeteilt, fehlt nur noch ihr. #sprecher:erzaehler #gehe:sam>held
Noch eine Runde Tandem? Ich nehm das Brett neben dir. #sprecher:sam #stimmung:froh
{not abschiedGesehen:
    Gib Sam, was er braucht. Tandem gewinnt man zu zweit. #sprecher:ambrose #stimmung:laechelt
}
+ [„Los, zwei gegen zwei!“]
    Ezra pfeift. Was du schlägst, wandert zu Sam; was er schlägt, kannst du einsetzen. #sprecher:erzaehler
    {lehreTandemOffen: -> lehre_tandem}
    ~ beginnePartie("pinewoodCamp.tandem")
    -> END
+ [„Später.“]
    Die Bretter bleiben stehen. Die Marshmallows nicht. #sprecher:sam #stimmung:lacht
    -> END

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== tandem_danach ===
{lehrpartieGespielt: -> lehre_tandem_danach}
{ausgangPinewoodCampTandem:
- "sieg":
    Sam springt auf und reißt die Arme hoch. Dex wird gekitzelt, weil er zu laut stöhnt. #sprecher:erzaehler
    -> tandemliste
- "remis":
    Patt auf einem Brett, Gelächter auf beiden. #sprecher:erzaehler
    -> tandemliste
- else:
    Dex und Mae klatschen sich ab. Sam zuckt die Schultern. #sprecher:erzaehler
    -> nochmal
}

= tandemliste
{tandemlisteGeschenkt: -> nochmal}
~ tandemlisteGeschenkt = true
Ezra reißt ein Blatt aus seinem Notizblock und drückt es dir in die Hand: Striche für Siege, Kringel fürs Kitzeln. #sprecher:erzaehler
Die Kringel gewinnen. Immer. #sprecher:ezra #stimmung:lacht
~ gibFund("tandemliste")
-> nochmal

= nochmal
Noch eine Runde? Ich brauch nur einen Springer, dann gehört das Brett uns. #sprecher:sam #stimmung:lacht
+ [„Noch eine!“]
    ~ beginnePartie("pinewoodCamp.tandem")
    -> END
+ [„Morgen.“]
    -> END

// ---------------------------------------------------------------- Hollis im Wald (Szene 96)

=== hollis ===
{not amplatz: -> hollis_unterwegs}
{
- not hollisGetroffen: -> hollis_erstes_treffen
- ausgangPinewoodCampHollis == "" or ausgangPinewoodCampHollis == "abgebrochen": -> hollis_angebot
- ausgangPinewoodCampHollis == "remis": -> hollis_nach_remis
- ausgangPinewoodCampHollis == "niederlage": -> hollis_nach_niederlage
- else: -> hollis_nach_sieg
}

=== hollis_erstes_treffen ===
~ hollisGetroffen = true
Zwischen den Tannen steht eine Rangerin mit breitem grünem Hut. Unter dem Arm trägt sie ein Brett. #sprecher:erzaehler
Irgendwo über euch arbeitet ein Specht. #sprecher:erzaehler
Hollis. Ich spiele nur draußen. #sprecher:hollis #stimmung:laechelt
Drinnen kann ich nicht denken. #sprecher:hollis #stimmung:laechelt
-> hollis_angebot

=== hollis_angebot ===
Eine Stellung, du hast Weiß. Keine Uhr. #sprecher:hollis #stimmung:laechelt
Der Wald hat Zeit, wir auch. #sprecher:hollis #stimmung:laechelt
+ [„Gern.“]
    ~ beginnePartie("pinewoodCamp.hollis")
    -> END
+ [„Nicht jetzt.“]
    Ich bin hier, meistens. Wenn kein Bär im Camp ist. #sprecher:hollis #stimmung:lacht
    -> END

=== hollis_nach_sieg ===
{not hollisKarteGegeben:
    ~ hollisKarteGegeben = true
    Gut gespielt. Ruhig, wie ein Baum, der wächst. #sprecher:hollis #stimmung:froh
    Eine Partie, die für nichts zählt, nur für den Wald. Du merkst, wie gut dir das tut. #sprecher:erzaehler
    Hier. Jeder verdient im Wald eine zweite Chance. #sprecher:hollis #stimmung:laechelt
    Auch auf dem Brett. #sprecher:hollis #stimmung:laechelt
    ~ gibKarte("zweiteChance")
}
Noch eine? Die Sonne steht noch über den Wipfeln. #sprecher:hollis #stimmung:laechelt
+ [„Noch eine.“]
    ~ beginnePartie("pinewoodCamp.hollis")
    -> END
+ [„Ich gehe zurück ins Camp.“]
    -> END

=== hollis_nach_niederlage ===
Der Wald gewinnt oft. Willst du es noch einmal versuchen? #sprecher:hollis #stimmung:laechelt
+ [„Revanche.“]
    ~ beginnePartie("pinewoodCamp.hollis")
    -> END
+ [„Nicht jetzt.“]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in hollis_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== hollis_nach_remis ===
Remis. Diesmal hat der Wald keinen von uns gewinnen lassen – noch einmal? #sprecher:hollis #stimmung:laechelt
+ [„Revanche.“]
    ~ beginnePartie("pinewoodCamp.hollis")
    -> END
+ [„Nicht jetzt.“]
    -> END

// ---------------------------------------------------------------- Die Kinder

=== dex ===
{~Ich hab Mae im Räuberschach dreimal geschlagen. Da ist Verlieren Gewinnen, also hat sie gewonnen, glaube ich.|Bea ist Maes große Schwester. {abschiedGesehen:Sie sagt, du gibst nie auf!|Die spielt bei der Meisterschaft, vielleicht gegen dich!}|Wusstest du, dass Kanus umkippen? Ich jetzt schon.} #sprecher:dex #stimmung:lacht
-> END

=== mae ===
{~{abschiedGesehen:Bea ist meine Schwester. Sie hat mir eure Partie aufgeschrieben, jeden Zug.|Bea ist meine Schwester und spielt bei der Meisterschaft immer auf Remis. Du brauchst Geduld.}|Heute Nacht sieht man die Milchstraße. In der Stadt sieht man die nie.|Sterne sind wie Figuren. Man muss wissen, wo sie stehen.} #sprecher:mae #stimmung:laechelt
-> END

=== tamsin ===
{zuschauenAngeboten and not slickBeobachtenBestanden: -> tamsin_zuschauen_nachholen}
{~In Riverton regnet es jetzt bestimmt, hier nie. Doch, gestern.|Slick hat gesagt, du bist jetzt berühmt. Bist du berühmt?|Ich hab Ezra im Tandem einen Turm gegeben. Er hat ihn sofort verloren.} #sprecher:tamsin #stimmung:lacht
-> END

=== tamsin_zuschauen_nachholen ===
Ich hab Slick und Ray mitgeschrieben. Die ganze Blitzpartie, Zug für Zug. #sprecher:tamsin #stimmung:froh
Willst du sie sehen? Achte darauf, was Slick nicht sieht. #sprecher:tamsin #stimmung:nachdenklich
+ [„Zeig her.“]
    ~ beginneAufgaben("riverton.slickBeobachten")
    -> END
+ [„Nicht jetzt.“]
    Der Zettel bleibt in meiner Tasche. #sprecher:tamsin #stimmung:laechelt
    -> END

=== lou ===
{~Das Musikhaus ist fast fertig, das Dach ist neu! Miss Odile spielt jeden Abend.|Hier ist es so still. Zu Hause hört man immer irgendwo Musik.|Räuberschach ist wie Jazz. Man gibt alles her und gewinnt trotzdem.} #sprecher:lou #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Kiosk und Wege

=== kiosk ===
{not kioskGesehen:
    ~ kioskGesehen = true
    Am Kiosk des Camps gibt es Brötchen, eine alte Waage und einen Zettel: „Limo 5, Marshmallows 5. Für Bären nichts.“ #sprecher:erzaehler
- else:
    Der Kiosk des Camps. An der Markise hängt ein Zettel: „Geld in die Dose, bitte.“ #sprecher:erzaehler
}
~ oeffneLaden("pinewoodCamp.kiosk")
-> END

=== weg_crossroads ===
Der Fernwanderweg führt zurück unter die Riesenbäume, Richtung Crossroads. #sprecher:erzaehler
-> END

// Entscheidung des Autors zu N3030 (8.12.2026): Das Finale wartet, bis das Sommercamp erledigt ist.
// Der Weg nach Ghost Town (und weiter zur Capital Arena) öffnet sich erst nach dem Lagerfeuer
// (orte.json, Übergang wegGhost: „lagerfeuerGesehen oder arenaGesehen“); vorher bleibt der Held.
=== weg_ghost ===
{not lagerfeuerGesehen and not arenaGesehen:
    Hinter dem Camp führt eine Staubstraße nach Osten. Ein verwittertes Schild: „Ghost Town, 20 Meilen“. #sprecher:erzaehler
    Jetzt willst du weg? Heute Abend ist Lagerfeuer! #sprecher:juno #stimmung:ueberrascht
    Die Meisterschaft fängt erst in ein paar Tagen an. Eine Nacht am Feuer ist drin. #sprecher:mutter #stimmung:laechelt
    Am Feuerplatz am See liegt schon das Holz bereit. #sprecher:erzaehler
    -> END
}
Hinter dem Camp führt eine Staubstraße nach Osten, zum Rand eines Canyons. Ein verwittertes Schild: „Ghost Town, 20 Meilen“. #sprecher:erzaehler
-> END

// >>> Runde 6 (mittel-4)
=== steg ===
Der Steg ragt in den See. Das Wasser ist so klar, dass man die Fische zählen könnte. #sprecher:erzaehler
-> END

=== kanus ===
// Pfeilziel (10.12.2026): Die Kanus nehmen {held} auch ohne Bitte am Feuerplatz mit; Dex lädt dann hier ein.
{ankunftCampGesehen and not brueckeKanuGesehen and not lagerfeuerGesehen: -> kanu_fahrt}
Zwei Kanus liegen am Ufer, das rote kieloben. In das grüne hat jemand mit Kreide ein Schachbrett gemalt, innen auf den Boden. #sprecher:erzaehler
-> END
// <<< Runde 6 (mittel-4)

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== ezra_unterwegs ===
{
- tageszeit == "morgen" or (tageszeit == "nacht" and stunde < 8):
    {ezraGetroffen:Ezra|Ein junger Mann mit Pfeife um den Hals} steht vor der Blockhütte mit dem Kamin und trinkt Kakao aus einem Blechbecher. #sprecher:erzaehler
    Erst Kakao, dann Pfeife. Um acht geht's los am Platz. #sprecher:ezra #stimmung:froh
- else:
    {ezraGetroffen:Ezra|Ein junger Mann mit Pfeife um den Hals} steht an den Bänken und packt Brote für die Kinder aus. #sprecher:erzaehler
    Mittag! Um eins geht's weiter, Kanu und Räuberschach. #sprecher:ezra #stimmung:froh
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== hollis_unterwegs ===
{
- tageszeit == "morgen" or (tageszeit == "nacht" and stunde < 8):
    {hollisGetroffen:Hollis|Eine Rangerin mit breitem Hut} steht vor der grünen Blockhütte und schnürt ihre Stiefel. #sprecher:erzaehler
    Ab acht bin ich drüben zwischen den Tannen. Das Brett bringe ich mit. #sprecher:hollis #stimmung:laechelt
- tageszeit == "tag":
    {hollisGetroffen:Hollis|Eine Rangerin mit breitem Hut} steht bei einem Campingstuhl und isst einen Apfel. #sprecher:erzaehler
    Mittag. Danach wieder draußen am Brett. Ich spiele nur draußen. #sprecher:hollis #stimmung:laechelt
- else:
    {hollisGetroffen:Hollis|Eine Rangerin mit breitem Hut} steht an der Feuerstelle und sieht in die Flammen. #sprecher:erzaehler
    Abends spiele ich nicht. Abends höre ich dem Wald zu. Morgen unter den Bäumen. #sprecher:hollis #stimmung:nachdenklich
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_ezra ===
Neue im Camp bekommen eine Proberunde! Ich verliere so schlecht ich kann, und sie zählt nicht. #sprecher:ezra #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreRaeuberschachOffen = false
    ~ beginneLehrpartie("pinewoodCamp.raeuberschach")
    -> END
+ [„Gleich richtig.“]
    ~ lehreRaeuberschachOffen = false
    ~ beginnePartie("pinewoodCamp.raeuberschach")
    -> END

=== lehre_ezra_danach ===
{lehrpartieAusgang:
- "sieg": Gewonnen! Du gehörst jetzt zum Camp. #sprecher:ezra #stimmung:froh
- "remis": Unentschieden in der Proberunde. Kitzeln entfällt. #sprecher:ezra #stimmung:laechelt
- "abgebrochen":
    ~ lehreRaeuberschachOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:ezra #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Aufgegeben? In der Proberunde ist das erlaubt. Nur heute.|Hoppla, gewinnen wollte ich gar nicht. Schau, was du schlagen musst, bevor du ziehst.} #sprecher:ezra #stimmung:nachdenklich
}
Jetzt aber richtig? #sprecher:ezra #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("pinewoodCamp.raeuberschach")
    -> END
+ [„Nicht jetzt.“]
    -> END

=== lehre_tandem ===
Erst eine Proberunde? Alle spielen gemütlich, und keiner schreibt mit. #sprecher:sam #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreTandemOffen = false
    ~ beginneLehrpartie("pinewoodCamp.tandem")
    -> END
+ [„Gleich richtig.“]
    ~ lehreTandemOffen = false
    ~ beginnePartie("pinewoodCamp.tandem")
    -> END

=== lehre_tandem_danach ===
{lehrpartieAusgang:
- "sieg": Gewonnen! Du hast mir genau das Richtige rübergeschoben. #sprecher:sam #stimmung:froh
- "remis": Unentschieden. Zum Warmwerden reicht das. #sprecher:sam #stimmung:laechelt
- "abgebrochen":
    ~ lehreTandemOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:sam #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Wir hören auf? Schade, ich war gerade warmgespielt.|Verloren, und das war nur zum Warmwerden. Gib mir Springer, die springen überall rein.} #sprecher:sam #stimmung:nachdenklich
}
Und jetzt eine richtige? #sprecher:sam #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("pinewoodCamp.tandem")
    -> END
+ [„Nicht jetzt.“]
    -> END
