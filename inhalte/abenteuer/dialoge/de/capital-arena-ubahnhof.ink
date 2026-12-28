// Capital, der stillgelegte U-Bahnhof unter der Innenstadt (neuer Innenraum, Runde 6): die Nacht der
// Kreidespringer, Treffpunkt K5 und Ende des Sammelstrangs (Dokument 15, 1.4 und 2.14).
//
// Mo leitet das offene Blitzturnier, drei Runden zu je drei Minuten und zwei Sekunden Zuschlag:
// Dime (Runde 1), Mama Bear (Runde 2) und in Runde 3 ein Junge mit Kapuze, Victor. Mitspielen
// reicht, gewinnen muss niemand. Einstiege wie in orte.json: mo, ereignis_kreidenacht, ausgang.
// Die Ausgänge der drei Begegnungen setzt die Hülle (R42), die übrigen Variablen diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL gibFund(kennung)
EXTERNAL gibKarte(kennung)

// Plausibilität Nebenquests (11.12.2026): Die „Nacht der Kreidespringer“ läuft nur abends und nachts; die App setzt tageszeit.
VAR tageszeit = "tag"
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
VAR moGetroffen = false
// Tagesablauf mit Leben (16.12.2026): Die App setzt beim Ansprechen amplatz und tageszeit (regeln/ortstreue.ts).
VAR amplatz = true
VAR ausgangCapitalArenaKreidenacht1 = ""
VAR ausgangCapitalArenaKreidenacht2 = ""
VAR ausgangCapitalArenaKreidenacht3 = ""
VAR kreidenachtErledigt = false
// Aus capital-arena-halle.ink, hier nur gelesen.
VAR finaleBesprochen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Wegsperren (32_Wegsperren.md): testteamStand setzen die Wege 2, 5 und 9; hier nur gelesen.
VAR testteamStand = 0

=== mo ===
{not amplatz: -> mo_unterwegs}
{
- kreidenachtErledigt: -> mo_danach
- tageszeit == "morgen" or tageszeit == "tag": -> mo_tags
- not moGetroffen: -> mo_erstes
- ausgangCapitalArenaKreidenacht1 == "" or ausgangCapitalArenaKreidenacht1 == "abgebrochen": -> mo_runde1
- ausgangCapitalArenaKreidenacht2 == "" or ausgangCapitalArenaKreidenacht2 == "abgebrochen": -> mo_runde2
- finaleBesprochen and not abschiedGesehen: -> mo_spaeter
- ausgangCapitalArenaKreidenacht3 == "" or ausgangCapitalArenaKreidenacht3 == "abgebrochen": -> mo_runde3
- else: -> mo_victor
}

// Zwischen Finale und Abschied sitzt {rivale} oben auf den Stufen (capitalArena.victorAbschied) und kann
// nicht zugleich hier unten die dritte Runde spielen (S2, 23.12.2026).
=== mo_spaeter ===
Oben vor der Arena wartet jemand auf dich. Geh. Die Klapptische laufen nicht weg. #sprecher:mo #stimmung:nachdenklich
-> END

=== mo_tags ===
// Gesamtsimulation (12.12.2026): Ohne Ausweg blieb die Kreidenacht tagsüber zu; jetzt kann {held} warten.
Die Nacht der Kreidespringer fängt erst am Abend an. Komm wieder, wenn es dunkel ist. #sprecher:mo #stimmung:laechelt
+ [„Ich warte hier, bis es dunkel ist.“]
    Du setzt dich auf die Bank am Bahnsteig. Ab und zu rauscht hinter der Wand ein Zug vorbei. Oben wird es still. Dann füllt sich der Bahnsteig, und jemand stellt die Uhren. #sprecher:erzaehler #uhr:abend #licht:abend
    ~ tageszeit = "abend"
    -> mo
+ [„Dann bis heute Abend.“]
    -> END

=== mo_erstes ===
~ moGetroffen = true
Eine Frau mit Kreide an den Fingern steht mitten auf dem Bahnsteig und klatscht in die Hände. #sprecher:erzaehler
Mo. Willkommen in der Nacht der Kreidespringer. #sprecher:mo #stimmung:laechelt
Drei Runden Blitz, drei Minuten, zwei Sekunden Zuschlag. Gewinnen ist schön, mitspielen ist Pflicht. #sprecher:mo #stimmung:laechelt
Alle sind hier: die von der Brücke, von der Raststätte, aus dem Diner, aus den Wäldern. #sprecher:mo #stimmung:laechelt
{testteamStand >= 3:
    Draußen vor der Arena spielen drei, die nach dir gefragt haben, Zoe, Imani und Benji. Benji hat dreimal verloren und dreimal gelacht. #sprecher:mo #stimmung:lacht
}
-> mo_runde1

=== mo_runde1 ===
Runde eins. Dime wartet schon, mit einem Endspiel, und Dime wartet nicht gern. #sprecher:mo #stimmung:laechelt
+ [Runde eins spielen]
    ~ beginnePartie("capitalArena.kreidenacht1")
    -> END
+ [„Gleich.“]
    -> END

=== mo_runde2 ===
// Rückmeldung zu Runde eins (Lektorat mittel-1, 19.11.2026: vorher gleich das nächste Angebot).
{ausgangCapitalArenaKreidenacht1:
- "sieg":
    Gegen Dime gewonnen! Das passiert hier unten nicht oft. #sprecher:mo #stimmung:froh
- "remis":
    Remis gegen Dime. Hier unten zählt ein halber Punkt wie ein ganzer Handschlag. #sprecher:mo #stimmung:laechelt
- "niederlage":
    Dime hat die Runde. Macht nichts. #sprecher:mo #stimmung:laechelt
    Mitspielen ist Pflicht, gewinnen nicht. #sprecher:mo #stimmung:laechelt
}
Runde zwei. Mama Bear hat ihre eigene Uhr mitgebracht. #sprecher:mo #stimmung:lacht
Ich würde nicht fragen, warum. #sprecher:mo #stimmung:lacht
+ [Runde zwei spielen]
    ~ beginnePartie("capitalArena.kreidenacht2")
    -> END
+ [„Gleich.“]
    -> END

=== mo_runde3 ===
// Rückmeldung zu Runde zwei (Lektorat mittel-1, 19.11.2026).
{ausgangCapitalArenaKreidenacht2:
- "sieg":
    Mama Bear gratuliert dir. Mit ihrer eigenen Uhr in der Hand, das macht sie sonst nie. #sprecher:mo #stimmung:froh
- "remis":
    Remis gegen Mama Bear. Ihre Uhr hat es dir nicht übel genommen. #sprecher:mo #stimmung:laechelt
- "niederlage":
    Mama Bear nimmt den Punkt mit. Sie sagt, das liegt an der Uhr. #sprecher:mo #stimmung:lacht
}
Runde drei. Hier am Tisch sitzt jemand mit Kapuze. #sprecher:mo #stimmung:nachdenklich
// Plausibilität Nebenquests (11.12.2026): {rivale} steht tagsüber in der Halle; nachts kommt {rv_er} herunter (der Kapuzenspieler ist {rv_er}, mo_victor).
Kam eben die Treppe von der Arena herunter. Hat kein Wort gesagt, aber die Uhr läuft schon. #sprecher:mo #stimmung:nachdenklich
+ [Runde drei spielen]
    ~ beginnePartie("capitalArena.kreidenacht3")
    -> END
+ [„Gleich.“]
    -> END

=== mo_victor ===
// Prüfrunde 24.12.2026: {rivale} sitzt nach Runde drei sichtbar am Tisch (orte.json victorKreide) und
// geht am Ende die Treppe hinauf; der Merker steht deshalb erst am Schluss.
Nach dem letzten Zug zieht dein Gegenüber die Kapuze vom Kopf. Es ist {rivale}. #sprecher:erzaehler
{ausgangCapitalArenaKreidenacht3:
- "sieg": {rv_Er} hat verloren und lächelt dabei. #sprecher:erzaehler
- "remis": {rv_Er} hält dir die Hand hin, bevor die Uhr ganz steht. #sprecher:erzaehler
- "niederlage": {rv_Er} hat gewonnen und sieht aus, als hätte {rv_er} etwas geschenkt bekommen. #sprecher:erzaehler
}
Sag es keinem. Hier unten weiß niemand, wer mein Vater ist. #sprecher:victor #stimmung:nachdenklich
Hier spiele ich nur. #sprecher:victor #stimmung:nachdenklich
Zum ersten Mal ohne Kamera. Es war das beste Blitz meines Lebens. #sprecher:victor #stimmung:laechelt
Hier, ein Stück Kreide. Für die nächste Wand. #sprecher:mo #stimmung:laechelt
Und für die Uhr. #sprecher:mo #stimmung:laechelt
~ gibKarte("sanduhr")
~ gibFund("fotoKreidenacht")
Mo hält ein Sofortbild hoch: {rivale} und du am Klapptisch, beide mit Kreide an den Fingern. Sie drückt es dir in die Hand. #sprecher:erzaehler #gehe:mo>held
{rv_Er} nickt dir zu und geht die Treppe hinauf. #sprecher:erzaehler #gehe:victorKreide>ubahnAusgang>nebenbei
{not abschiedGesehen:
    Niemand fragt hier nach einem Namen. Zwei Menschen und ein Brett. #sprecher:ambrose #stimmung:friedlich
    So war es im Kaffeehaus auch. #sprecher:ambrose #stimmung:friedlich
}
~ kreidenachtErledigt = true
-> END

=== mo_danach ===
{abschiedGesehen:
    {~Nächstes Jahr wieder. Andere Station, gleiche Kreide.|{rivale} sagt, {rv_er} kommt wieder. Wegen der Limonade.|Wer eine Mauer findet, malt einen Springer. So finden wir uns.} #sprecher:mo #stimmung:laechelt
- else:
    {~Nächstes Jahr wieder. Andere Station, gleiche Kreide.|Wer eine Mauer findet, malt einen Springer. So finden wir uns.} #sprecher:mo #stimmung:laechelt
}
-> END

=== ereignis_kreidenacht ===
{moGetroffen:An den drei Tischen ticken die Uhren.|Drei Klapptische, drei Bretter, drei Uhren. Um die Tische stehen Leute mit Kapuzen und Kreide an den Ärmeln.} #sprecher:erzaehler #schwenk:18,12
-> mo

=== ausgang ===
Die Treppe führt hinauf zum Rollgitter und in die Innenstadt. #sprecher:erzaehler
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== mo_unterwegs ===
{moGetroffen:Mo|Eine Frau mit Kreide an den Fingern} steht am Kaffeekiosk in der Innenstadt und trinkt einen Espresso nach dem anderen. #sprecher:erzaehler
Tagsüber bin ich wach, aber nicht da. Ab zwei im U-Bahnhof. #sprecher:mo #stimmung:laechelt
-> END
