// Ort: Crossroads außen (Akt 4): Kreuzung von vier Straßen mit Tankstelle, Parkplatz, Werksbus
// aus Ironwood, Rosies Food-Truck und Wegweiser in alle Städte (Story-Bibel 27.3, Weltbeschreibung
// 5.11).
//
// Szene 93 „Crossroads“ (erster Teil): Wiedersehen mit Figuren aus früheren Städten: Slick auf dem
// Weg zur Meisterschaft, Mira mit Tomás, Big Joe als Fahrer des Werksbusses, Rosie mit dem
// Food-Truck (Laden siliconBay.foodtruck). Die Raststätte mit Darlene, Nova und dem
// Varianten-Tisch erzählt crossroads-raststaette.ink.
// Einstiege wie in orte.json: ankunft_zu_fuss, slick, mira, big_joe, rosie, weg_summit, wegweiser,
// weg_pinewood.
//
// Variablen: alle setzt diese Datei; novaBitteGehoert setzt crossroads-raststaette.ink.

EXTERNAL oeffneLaden(kennung)
EXTERNAL reise(karte, ausloeser)

// Nur gelesen: wer gerade mit {held} geht (orte.json `begleiter`).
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
VAR held = "Du"
VAR ankunftCrossroadsGesehen = false
VAR novaBitteGehoert = false
VAR slickCrossroadsGetroffen = false
VAR miraCrossroadsGetroffen = false
VAR atmeGesagt = false
VAR bigJoeCrossroadsGetroffen = false
VAR rosieCrossroadsGetroffen = false
VAR gatterschluessel = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Kapitel 53 (Roman): Delgado und der Bildschirm; noch ohne Figur in Crossroads.
VAR coachCrossroadsGetroffen = false
// Mama und Juno sind mit {held} unterwegs (Fernbus ab Crossroads, Entscheidung des Autors 22.12.2026):
// Sie gehen dann auch in den alten Orten mit (orte.json `begleiter`); in Maple Falls endet es.
VAR reisenZuDritt = false
// Mama ist mit nach Hause gefahren und kommt mit dem Fernbus nach (desert-springs-aussen.ankunft_zu_fuss).
VAR mamaHeimgefahren = false
VAR junoInDelacroixGewesen = false

// ---------------------------------------------------------------- Ankunft (Szene 93)

=== ankunft_zu_fuss ===
{ankunftCrossroadsGesehen:
    Die Prärie endet an einer Kreuzung. Vier Straßen, eine Raststätte, ein Wegweiser. #sprecher:erzaehler #schwenk:cr7WegweiserStaedte
    -> END
}
-> ankunft_crossroads

=== ankunft_crossroads ===
// Kapitel 53 (Roman): vier Straßen, die sich in der Mitte von nichts treffen. Musik: die
// Ortsthemen nacheinander über einem fröhlichen Rhythmus (crossroads), Stimmengewirr.
~ ankunftCrossroadsGesehen = true
Vier Straßen kommen aus vier Richtungen und treffen sich in der Mitte von nichts. #sprecher:erzaehler #musik:crossroads #geraeusch:crossroads_stimmen #licht:abend #uhr:abend #schwenk:cr7WegweiserStaedte
An der Ecke eine Raststätte, ein silberner Speisewagen, lang und niedrig: „Darlene's. Alle Wege. Alle Spiele.“ #sprecher:erzaehler #bild:schild_darlene_speisewagen #schwenk:wds6Speisewagen
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 24): im Bild der Werksbus, aber kein voller Parkplatz.
Auf dem Parkplatz steht ein grauer Werksbus mit Rostflecken: „Stahlwerk Ironwood. Schicht B.“ #sprecher:erzaehler #bild:aus #schwenk:cr12WerksbusRost
Alle Wege führen zur Capital Arena. Und alle machen hier Pause. #sprecher:mutter #stimmung:laechelt #schwenk:held
// Nachtauftrag 19.11.2026 (Spieler-Durchlauf): Kein Dialog nannte das Camp; Darlene schickt später
// über die Minenstraße direkt nach Ghost Town. Juno nennt Pinewood Camp und den Weg dorthin.
Mae hat geschrieben: Sie und Dex sind im Pinewood Camp, den Fernwanderweg hoch in den Wald. Da müssen wir vorbei! #sprecher:juno #stimmung:froh
-> END

// ---------------------------------------------------------------- Slick

=== slick ===
{slickCrossroadsGetroffen:
    {~Wände sind was für Leute, die Angst vor Wetter haben.|Meine Pokale sind schief. Aber es sind welche.|Tamsin hat nur einmal verloren. Deshalb ja.} #sprecher:slick #stimmung:lacht
    -> END
}
// Kapitel 53 (Roman): Slick redet langsamer und lässt Platz zwischen den Sätzen.
~ slickCrossroadsGetroffen = true
Auf den Stufen vor dem Speisewagen sitzt jemand und redet auf drei Kinder mit einem Klappbrett ein. Dünner geworden, brauner. #sprecher:erzaehler
… und ich sag, Wände sind was für Leute, die Angst vor Wetter haben … #sprecher:slick #stimmung:lacht
Er sieht dich und winkt mit beiden Armen, ohne aufzustehen. #sprecher:erzaehler
Maple Falls! #sprecher:slick #stimmung:froh
Hast du den Springer? #sprecher:tamsin #stimmung:neutral
* [Den Springer aus Stein hervorholen]
- Slick dreht ihn in den Fingern. Die Mähne ist an einer Stelle abgestoßen. #sprecher:erzaehler
Du hast mir ein Foto geschickt. Von einem Pokal aus einer Dose. #sprecher:slick #stimmung:laechelt
In einer Garage in der Wüste. #sprecher:slick #stimmung:laechelt
Ich hab es an die Brücke gehängt. Unter den Bogen, wo der Stein liegt. #sprecher:slick #stimmung:laechelt
Ich hab im März wieder angefangen. Mit den Dosen. #sprecher:slick #stimmung:laechelt
Meine sind schief. Tamsin hat einen gekriegt – Bester Verlierer. #sprecher:slick #stimmung:laechelt
Ich hab nur einmal verloren! #sprecher:tamsin #stimmung:bitter
Deshalb ja. Den Springer nehm ich wieder mit, wenn's recht ist. #sprecher:slick #stimmung:lacht
Der gehört auf den Stein. #sprecher:slick #stimmung:lacht
Du nickst. Der Springer gehört auf den Stein. #sprecher:erzaehler
-> END

// Anwesenheit (28.11.2026): Tamsin steht bei Slick am Speisewagen (crossroads.tamsin), bis ihr euch
// begrüßt habt; danach geht sie voraus ins Camp.
=== tamsin ===
{slickCrossroadsGetroffen:Ich hab nur einmal verloren!|Slick, guck mal, wer da ist!} #sprecher:tamsin #stimmung:froh
-> END

// ---------------------------------------------------------------- Mira und Tomás

=== mira ===
{miraCrossroadsGetroffen:
    {~Noch mal. Jetzt.|{atmeGesagt:Atmen ist langweilig. Aber es hilft.|Im Canyon ist es still. Hier redet jeder.}|Die Frau vom Pfarrer spielt an zwei Brettern gegen mich. Gleichzeitig.} #sprecher:mira #stimmung:neutral
    -> END
}
~ miraCrossroadsGetroffen = true
Mira sitzt im Schneidersitz auf der Bordsteinkante, drei Bretter vor sich, und spielt gegen sich selbst. An jedem Brett eine andere Eröffnung. #sprecher:erzaehler #musik:mira
Du. Noch mal. #sprecher:mira #stimmung:ernst
Jetzt. #sprecher:mira #stimmung:ernst
* [„Nach dem Essen.“]
- {atmeGesagt:Ich hab geübt. Atmen. Es ist langweilig. Aber es hilft.|Ich hab geübt. Jeden Tag im Canyon. Ich bin schneller geworden.} #sprecher:mira #stimmung:laechelt
Sie zieht an allen drei Brettern hintereinander, ohne hinzusehen. #sprecher:erzaehler #musik:crossroads
-> END

// ---------------------------------------------------------------- Big Joe

=== big_joe ===
{bigJoeCrossroadsGetroffen:
    {~Geliehen ist ein großes Wort, Kumpel.|Zwölf Mann, ein Heizstrahler. Mehr braucht ein Club nicht.|Der Pokal steht jetzt auf der Werkbank. Laurie hat gesagt, er soll stehen, wo man ihn sieht.} #sprecher:bigJoe #stimmung:lacht
    -> END
}
// Kapitel 53 (Roman): Big Joe hebt {held} hoch; der Club spielt jetzt in seiner Garage.
~ bigJoeCrossroadsGetroffen = true
// Prüfrunde 24.12.2026: Nach dem Finale ist die Fahrt zur Meisterschaft vorbei.
{abschiedGesehen: -> big_joe_danach}
Kumpel! #sprecher:bigJoe #stimmung:froh
Big Joe braucht eine Weile, bis er ausgestiegen ist. Dann hebt er dich hoch. #sprecher:erzaehler
Einfach so, mit dem Rucksack. #sprecher:erzaehler
Acht! Hab ich gehört! #sprecher:bigJoe #stimmung:lacht
Die Ward! Die hat mich neunzehnachtundachtzig in sechzig Zügen zerlegt. #sprecher:bigJoe #stimmung:lacht
Wir fahren zur Meisterschaft. Die ganze Schicht. #sprecher:bigJoe #stimmung:lacht
Den Bus hab ich geliehen. Geliehen ist ein großes Wort. #sprecher:bigJoe #stimmung:lacht
* [„Wo spielt ihr jetzt?“]
- Sein Gesicht wird einen Moment lang ernst. #sprecher:erzaehler
In meiner Garage. Zwölf Mann, ein Heizstrahler. #sprecher:bigJoe #stimmung:nachdenklich
Die Tische in der Kantine leuchten, hab ich gehört. Es geht keiner hin. #sprecher:bigJoe #stimmung:nachdenklich
Das Stahlbrett steht auf der Werkbank. Und daneben der Pokal von zweitausendeins. #sprecher:bigJoe #stimmung:laechelt
Deine Mutter hat gesagt, er soll stehen, wo man ihn sieht. #sprecher:bigJoe #stimmung:laechelt
Im Bus schlafen Hank und Priya noch, die Köpfe an der Scheibe. Hank schnarcht, was bei ihm eine Rede ist. #sprecher:erzaehler
-> END

=== big_joe_danach ===
Kumpel! #sprecher:bigJoe #stimmung:froh
Er hebt dich hoch. Einfach so, mit dem Rucksack. #sprecher:erzaehler
Die ganze Schicht saß auf der Tribüne. Hank hat geklatscht. Zweimal! #sprecher:bigJoe #stimmung:lacht
Wir spielen jetzt in meiner Garage. Zwölf Mann, ein Heizstrahler. #sprecher:bigJoe #stimmung:laechelt
Das Stahlbrett steht auf der Werkbank, und daneben der Pokal von zweitausendeins. #sprecher:bigJoe #stimmung:laechelt
Deine Mutter hat gesagt, er soll stehen, wo man ihn sieht. #sprecher:bigJoe #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Rosie

=== rosie ===
{not rosieCrossroadsGetroffen:
    ~ rosieCrossroadsGetroffen = true
    Neben dem Speisewagen dampft ein türkisfarbener Lastwagen mit Beulen. Rosie winkt mit einem Pfannenwender. #sprecher:erzaehler
    Aus dem Führerhaus hört man Dash und Buck streiten. Keiner hört dem anderen zu, und beide klingen glücklich. #sprecher:erzaehler
    Wo Schachspieler sind, ist Hunger. Das hab ich in Silicon Bay gelernt. #sprecher:rosie #stimmung:froh
- else:
    {~Heute im Angebot: alles. Wie immer.|Die Sauce ist neu. Scharf wie ein Doppelangriff.} #sprecher:rosie #stimmung:lacht
}
~ oeffneLaden("siliconBay.foodtruck")
-> END

// ---------------------------------------------------------------- Coach Delgado (Kapitel 53)
// Figur crossroads.coach auf dem Parkplatz (Gutachten M3.1).

=== coach ===
{coachCrossroadsGetroffen:
    {~Aufstellung! Wer zuletzt am Büfett ist, spielt gegen Mira!|Mr. Pratt verkauft den Kuchen. Er ist erschreckend gut darin.} #sprecher:coachDelgado #stimmung:lacht
    -> END
}
~ coachCrossroadsGetroffen = true
Vor dem Speisewagen pfeift jemand. Auf zwei Fingern. #sprecher:erzaehler #klang:pfiff
Du kennst den Pfiff. #sprecher:erzaehler
Coach Delgado zählt neben einem Schulbus Köpfe. Sam, zwei Jüngere. #sprecher:erzaehler
Und eine Siebzehnjährige mit Fahrrad auf dem Dachträger, die so tut, als gehöre sie nicht dazu. #sprecher:erzaehler
Carla spielt Brett drei. Sie hat gesagt, nur dieses eine Mal. #sprecher:juno #stimmung:froh
Sie hat es dreimal gesagt. #sprecher:juno #stimmung:froh
Viertes Brett! Du stehst auf einem Plakat! #sprecher:coachDelgado #stimmung:lacht
Mit Ketchup! #sprecher:coachDelgado #stimmung:lacht
* [„Was ist mit dem Bildschirm im Clubraum?“]
- Sie wird nicht verlegen. Sie sieht dich gerade an. #sprecher:erzaehler
Ich hab unterschrieben. Im September, in der Woche, nachdem {rivalin:das Mädchen|der Junge} mit dem Tablet bei uns war. #sprecher:coachDelgado #stimmung:nachdenklich
Wir hatten kein Geld für die Liga. Die haben die Busse bezahlt, die Bretter und das Startgeld für sieben Kinder. #sprecher:coachDelgado #stimmung:nachdenklich
Im Frühjahr wollten sie dafür den Raum. Dienstags und donnerstags, für ihr Programm, ohne mich. #sprecher:coachDelgado #stimmung:bitter
Da hab ich gekündigt. Den Vertrag, nicht die Schule. #sprecher:coachDelgado #stimmung:laechelt
Der Bildschirm steht im Flur und zeigt den Vertretungsplan. Das Beste, was er je gezeigt hat. #sprecher:coachDelgado #stimmung:lachtOhneSpott
Für den Bus backen wir Kuchen. Mr. Pratt verkauft ihn. #sprecher:coachDelgado #stimmung:lacht
Er ist erschreckend gut darin. #sprecher:coachDelgado #stimmung:lacht
-> END

// ---------------------------------------------------------------- Wegweiser und Wege

=== wegweiser ===
Ein Wegweiser mit Schildern in alle Richtungen: Maple Falls, Cedar Creek, Riverton, Ironwood, Silicon Bay, Port Delacroix, Desert Springs, Summit City. #sprecher:erzaehler
Ganz oben, neu angeschraubt: „Capital Arena – Landesmeisterschaft“. #sprecher:erzaehler
{novaBitteGehoert:
    {not abschiedGesehen:
        Acht Städte. Und in jeder habe ich etwas gelernt, oder verlernt. #sprecher:ambrose #stimmung:friedlich
    }
}
-> END

=== weg_summit ===
Die Straße führt durch die Prärie zurück, Richtung Geysire und Berge. #sprecher:erzaehler
-> END

=== weg_pinewood ===
Ein Wanderweg führt nach Westen in den Wald. Ein Schild: „Fernwanderweg – Pinewood Camp“. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Viehgatter (Sperre S13, Q4)
// Runde 6 (13_Wegenetz, Abschnitt 5): Das Gatter vor der Alten Minenstraße öffnet Darlenes
// Schlüssel (gatterschluessel, crossroads-raststaette.darlene_lieferung). Q4-FEHLT: Die Karte der
// Minenstraße ist noch nicht gebaut; bis dahin reist {held} nach Ghost Town außen.

=== viehgatter ===
{gatterschluessel: -> viehgatter_offen}
Ein Viehgatter sperrt die Alte Minenstraße. Dahinter stehen Rinder mitten auf dem Asphalt. #sprecher:erzaehler
Am Gatter hängt ein Schild: „Privatweg. Schlüssel bei Darlene.“ #sprecher:erzaehler
{not abschiedGesehen:
    Ein Hindernis, das man nicht schlagen kann. Nur fragen, wer den Schlüssel hat. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

=== viehgatter_offen ===
Darlenes Schlüssel passt. Hinter dem Gatter führt die Alte Minenstraße über die Hügel nach Ghost Town. #sprecher:erzaehler
Die Rinder machen widerwillig Platz. #sprecher:erzaehler
+ [Die Minenstraße nach Ghost Town nehmen]
    Am Gatter schlagt ihr für die Nacht das Lager auf. #sprecher:erzaehler #uhr:nacht #szenenbild:brueckeLagerGatter
    Am Morgen geht es los. #sprecher:erzaehler #uhr:morgen+1 #szenenbild:aus
    Die Minenstraße zieht sich den ganzen Tag über die Hügel. Als ihr in Ghost Town ankommt, ist es Abend. #sprecher:erzaehler #uhr:abend
    ~ reise("ghostTown.aussen", "wegPinewood")
    -> END
+ [Hierbleiben]
    -> END

// ---------------------------------------------------------------- Fernbus (Q3)
// Runde 6 (13_Wegenetz, Abschnitt 5): Der Fernbus an der Haltestelle am Highway West bringt {held}
// schnell zurück in die alten Städte (Revanchen, Bayou, Schach960). Er fährt nur hin; zurück geht
// es mit den Bussen und Zügen der Städte oder zu Fuß. Ziel ist je Stadt ihre Haltestelle oder ihr
// Bahnhof; Silicon Bay hält an der Raststätte an der Küste, Summit City am Südrand.

=== fernbus ===
// Szenenbild (Wunsch des Autors, 30.11.2026): Jede Fahrt bekommt einen Satz zu ihrem Ziel und das
// Bild des Fernbusses im Sommer (Akt 4), statt dass die Karte ohne Übergang wechselt.
An der Haltestelle hängt ein Fahrplan mit allen Städten. Der Fernbus biegt gerade vom Highway auf die Haltebucht. #sprecher:erzaehler #fahrzeug:fernbusFahrt>ankunft>abbrechbar
// Wunsch des Autors (11.12.2026): Kein Fahrzeug fährt auf Zuruf; der Fernbus fährt seine Runde nach Fahrplan.
Die Fahrerin lehnt sich aus dem Fenster: „Ich fahre die große Runde, einmal durch alle Städte auf dem Fahrplan. Steig aus, wo du willst.“ #sprecher:erzaehler
+ [Maple Falls]
    ~ reisenZuDritt = false
    ~ mamaHeimgefahren = not arenaGesehen and not abschiedGesehen
    {arenaGesehen or abschiedGesehen:Du steigst ein.|Ihr steigt ein.} #sprecher:erzaehler #fahrzeug:fernbusFahrt>abfahrt:held,mutter,juno
    Der Fernbus fährt los. Stunden später rauscht hinter den Ahornbäumen der Wasserfall von Maple Falls. #sprecher:erzaehler #szenenbild:fernbusSommer
    {not arenaGesehen and not abschiedGesehen:In Maple Falls rennt Juno los, hinüber zum Haus mit dem roten Dach. Mama geht schon mal aufschließen.} #sprecher:erzaehler
    ~ reise("mapleFalls.park", "bushaltestelle")
    -> END
+ [Cedar Creek]
    ~ reisenZuDritt = not arenaGesehen and not abschiedGesehen
    {arenaGesehen or abschiedGesehen:Du steigst ein.|Ihr steigt ein.} #sprecher:erzaehler #fahrzeug:fernbusFahrt>abfahrt:held,mutter,juno
    Der Fernbus fährt los, über Landstraßen, bis die Zedern von Cedar Creek am Fenster vorbeiziehen. #sprecher:erzaehler #szenenbild:fernbusSommer
    ~ reise("cedarCreek.aussen", "bushaltestelle")
    -> END
+ [Riverton]
    ~ reisenZuDritt = not arenaGesehen and not abschiedGesehen
    {arenaGesehen or abschiedGesehen:Du steigst ein.|Ihr steigt ein.} #sprecher:erzaehler #fahrzeug:fernbusFahrt>abfahrt:held,mutter,juno
    Der Fernbus fährt los und hält erst am Bahnhof von Riverton, gleich beim Fluss. #sprecher:erzaehler #szenenbild:fernbusSommer
    ~ reise("riverton.aussen", "bahnhof")
    -> END
+ [Ironwood]
    ~ reisenZuDritt = not arenaGesehen and not abschiedGesehen
    {arenaGesehen or abschiedGesehen:Du steigst ein.|Ihr steigt ein.} #sprecher:erzaehler #fahrzeug:fernbusFahrt>abfahrt:held,mutter,juno
    Der Fernbus fährt los. Irgendwann tauchen die Schlote von Ironwood über den Feldern auf. #sprecher:erzaehler #szenenbild:fernbusSommer
    ~ reise("ironwood.aussen", "bushaltestelle")
    -> END
+ [Silicon Bay, Raststätte an der Küste]
    ~ reisenZuDritt = not arenaGesehen and not abschiedGesehen
    {arenaGesehen or abschiedGesehen:Du steigst ein.|Ihr steigt ein.} #sprecher:erzaehler #fahrzeug:fernbusFahrt>abfahrt:held,mutter,juno
    Der Fernbus fährt los, die Schnellstraße entlang, bis zu einer Raststätte an der Küste. #sprecher:erzaehler #szenenbild:fernbusSommer
    ~ reise("wegIronwoodSilicon.raststaette", "zurueckIronwood")
    -> END
+ [Port Delacroix]
    ~ reisenZuDritt = not arenaGesehen and not abschiedGesehen
    {arenaGesehen or abschiedGesehen:Du steigst ein.|Ihr steigt ein.} #sprecher:erzaehler #fahrzeug:fernbusFahrt>abfahrt:held,mutter,juno
    Der Fernbus fährt los, bis hinter dem Deich die Boote von Port Delacroix auftauchen. #sprecher:erzaehler #szenenbild:fernbusSommer
    {reisenZuDritt and not junoInDelacroixGewesen:
        ~ junoInDelacroixGewesen = true
        Juno drückt die Nase an die Scheibe. #sprecher:erzaehler
        Da hast du ohne mich gespielt? Du musst mir alles zeigen. Zuerst die Turnhalle. #sprecher:juno #stimmung:froh
    }
    ~ reise("portDelacroix.aussen", "wuestenzug")
    -> END
+ [Desert Springs]
    ~ reisenZuDritt = false
    {arenaGesehen or abschiedGesehen:Du steigst ein.|Ihr steigt ein.} #sprecher:erzaehler #fahrzeug:fernbusFahrt>abfahrt:held,mutter,juno
    Der Fernbus fährt los, hinein in die Wüste, bis zum alten Bahnhof von Desert Springs. #sprecher:erzaehler #szenenbild:fernbusSommer
    ~ reise("desertSprings.aussen", "bahnhof")
    -> END
+ [Summit City]
    ~ reisenZuDritt = false
    {arenaGesehen or abschiedGesehen:Du steigst ein.|Ihr steigt ein.} #sprecher:erzaehler #fahrzeug:fernbusFahrt>abfahrt:held,mutter,juno
    Der Fernbus fährt los. Die Straße steigt, bis die Berge um Summit City nah sind. #sprecher:erzaehler #szenenbild:fernbusSommer
    ~ reise("summitCity.aussen", "wegCrossroads")
    -> END
+ [Hierbleiben]
    „Ich fahre in zehn Minuten. Oder in zwanzig.“ #sprecher:erzaehler
    „Kommt drauf an, wann der Kaffee alle ist.“ #sprecher:erzaehler
    -> END

