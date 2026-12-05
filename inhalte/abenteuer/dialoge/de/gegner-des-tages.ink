// Gegner des Tages (Auftrag G, vom Autor freigegeben, 5.12.2026): Nach dem Abspann fordert jeden
// Kalendertag ein anderer bekannter Gegner {held} zu einer ganzen Partie heraus, stärker als in der
// Geschichte. Der erste Sieg des Tages bringt einen Preis.
//
// Kein Ort und keine Figur verweist auf diese Datei: Die App öffnet den Knoten `herausforderung`,
// wenn {held} den heutigen Gegner anspricht (app/src/abenteuer/regeln/tagesgegner.ts,
// oberwelt/useAusloeser.ts), und nach der Partie noch einmal für die Rückmeldung
// (oberwelt/nachergebnis.ts). Die Zeilen nennen keine Uhrzeit, keinen Ort und keine Möbel, weil der
// Gegner nach seinem Tagesablauf überall in seinem Ort stehen kann (Ortstreue).
// Variablen der Hülle: tagesgegner (Figurname), tagesgegnerHeute (Kalendertag), ausgangTagesgegner,
// tagesgegnerMuenzen und tagesgegnerKarte (Preis); tagesgegnerVertagt setzt diese Datei.

EXTERNAL beginneTagespartie()

VAR held = "Du"
VAR tagesgegner = ""
VAR tagesgegnerHeute = ""
VAR tagesgegnerVertagt = ""
VAR ausgangTagesgegner = ""
VAR tagesgegnerMuenzen = 0
VAR tagesgegnerKarte = ""

// Name der Preiskarte (karten.json, texte/de.json); Liste wie TAGESPREIS_KARTEN in tagesgegner.ts.
=== function kartenname(karte) ===
{
- karte == "zweiteChance":
    ~ return "Zweite Chance"
- karte == "schutzengel":
    ~ return "Schutzengel"
- karte == "kuehlerKopf":
    ~ return "Kühler Kopf"
- karte == "grossesMaul":
    ~ return "Großes Maul"
- karte == "waage":
    ~ return "Waage"
- karte == "remisangebot":
    ~ return "Remisangebot"
- karte == "auszeit":
    ~ return "Auszeit"
- karte == "langeAuszeit":
    ~ return "Lange Auszeit"
- else:
    ~ return karte
}

// ---------------------------------------------------------------- Herausforderung

=== herausforderung ===
{ausgangTagesgegner != "": -> danach}
-> sagt("gruss") ->
Eine ganze Partie aus der Grundstellung, Karten erlaubt. Der erste Sieg des Tages bringt einen Preis. #sprecher:erzaehler
-> angebot

=== angebot ===
+ [„Gern.“]
    ~ beginneTagespartie()
    -> END
+ [„Erst etwas anderes.“]
    ~ tagesgegnerVertagt = tagesgegnerHeute
    -> sagt("spaeter") ->
    -> END

// ---------------------------------------------------------------- Nach der Partie

=== danach ===
~ temp ausgang = ausgangTagesgegner
~ ausgangTagesgegner = ""
{
- ausgang == "sieg": -> gewonnen
- ausgang == "remis": -> remis
- else: -> verloren
}

=== remis ===
-> sagt("remis") ->
-> nochmal

=== verloren ===
-> sagt("niederlage") ->
-> nochmal

=== gewonnen ===
-> sagt("sieg") ->
{
- tagesgegnerMuenzen > 0:
    Dein Preis: {tagesgegnerMuenzen} Münzen. #sprecher:erzaehler
- tagesgegnerKarte != "":
    Dein Preis: die Karte „{kartenname(tagesgegnerKarte)}“. #sprecher:erzaehler
- else:
    Einen Preis gibt es nur für den ersten Sieg des Tages. #sprecher:erzaehler
}
Morgen fordert dich jemand anderes heraus. Wer, steht im Tagebuch. #sprecher:erzaehler
-> END

=== nochmal ===
+ [„Noch einmal.“]
    ~ beginneTagespartie()
    -> END
+ [„Ein andermal.“]
    -> END

// ---------------------------------------------------------------- Sätze der Gegner

// Ein Satz des heutigen Gegners: gruss (fordert heraus), spaeter („Erst etwas anderes“), sieg
// ({held} hat gewonnen), remis, niederlage ({held} hat verloren oder abgebrochen).
=== sagt(art) ===
{
- tagesgegner == "coachDelgado": -> coach_delgado(art) ->
- tagesgegner == "buck": -> buck(art) ->
- tagesgegner == "okafor": -> okafor(art) ->
- tagesgegner == "batiste": -> batiste(art) ->
- tagesgegner == "harlan": -> harlan(art) ->
- tagesgegner == "ward": -> ward(art) ->
- tagesgegner == "skaterJo": -> skater_jo(art) ->
- tagesgegner == "lin": -> lin(art) ->
- tagesgegner == "gus": -> gus(art) ->
- tagesgegner == "odile": -> odile(art) ->
- tagesgegner == "rosa": -> rosa(art) ->
- tagesgegner == "slick": -> slick(art) ->
- tagesgegner == "dash": -> dash(art) ->
- tagesgegner == "mira": -> mira(art) ->
- tagesgegner == "hollis": -> hollis(art) ->
- else: Heute bist du dran. Eine Partie? #sprecher:erzaehler
}
->->

=== coach_delgado(art) ===
{
- art == "gruss": Heute steht dein Name auf meiner Liste, {held}. Ich habe geübt. #sprecher:coachDelgado #stimmung:laechelt
- art == "spaeter": Gut. Sprich mich danach wieder an. #sprecher:coachDelgado #stimmung:laechelt
- art == "sieg": Sauber gezählt. Das schreibe ich an die Tafel. #sprecher:coachDelgado #stimmung:froh
- art == "remis": Remis. Dann rechnen wir eben noch mal. #sprecher:coachDelgado #stimmung:laechelt
- else: Erst zählen, dann ziehen. Das gilt auch nach dem Finale. #sprecher:coachDelgado #stimmung:lacht
}
->->

=== buck(art) ===
{
- art == "gruss": Na, traust du dich? Heute fahr ich mit Vollgas. #sprecher:buck #stimmung:lacht
- art == "spaeter": Kein Stress. Ich lauf nicht weg. #sprecher:buck #stimmung:laechelt
- art == "sieg": Abgehängt. Das passiert mir selten. #sprecher:buck #stimmung:ueberrascht
- art == "remis": Gleichstand. Auch nicht schlecht. #sprecher:buck #stimmung:laechelt
- else: Zu früh gebremst. Noch eine Runde? #sprecher:buck #stimmung:lacht
}
->->

=== okafor(art) ===
{
- art == "gruss": Ich habe mir heute eine Partie mit dir vorgenommen. Ganz ohne Eile. #sprecher:okafor #stimmung:laechelt
- art == "spaeter": Natürlich. Ich warte gern. #sprecher:okafor #stimmung:laechelt
- art == "sieg": Gut gespielt. Das hätte ich gern in einem Buch gelesen. #sprecher:okafor #stimmung:froh
- art == "remis": Ein Remis. Wie ein Buch ohne letzte Seite. #sprecher:okafor #stimmung:nachdenklich
- else: Lies die Stellung noch einmal. Zeile für Zeile. #sprecher:okafor #stimmung:laechelt
}
->->

=== batiste(art) ===
{
- art == "gruss": Ich hab heute Zeit. Wir spielen eine richtige Partie, du und ich. #sprecher:batiste #stimmung:laechelt
- art == "spaeter": Geh nur. Ich schau so lange zu. #sprecher:batiste #stimmung:laechelt
- art == "sieg": Na also. Man merkt, dass du weit herumgekommen bist. #sprecher:batiste #stimmung:froh
- art == "remis": Keiner ist untergegangen. So mag ich das. #sprecher:batiste #stimmung:laechelt
- else: Zu schnell gerudert. Erst atmen, dann ziehen. #sprecher:batiste #stimmung:nachdenklich
}
->->

=== harlan(art) ===
{
- art == "gruss": Heute läuft meine Uhr für dich. Eine Partie, ganz genau. #sprecher:harlan #stimmung:laechelt
- art == "spaeter": Gut. Die Zeit läuft nicht weg, sie läuft nur. #sprecher:harlan #stimmung:laechelt
- art == "sieg": Präzise. Kein Zahnrad zu viel. #sprecher:harlan #stimmung:froh
- art == "remis": Gleichstand. Beide Uhren gehen richtig. #sprecher:harlan #stimmung:laechelt
- else: Ein Zug zu früh. Das hört man am Ticken. #sprecher:harlan #stimmung:nachdenklich
}
->->

=== ward(art) ===
{
- art == "gruss": Heute bist du dran. Ich spiele, als wäre es ein Turnier. #sprecher:ward #stimmung:nachdenklich
- art == "spaeter": Gut. Das Brett wartet. #sprecher:ward #stimmung:nachdenklich
- art == "sieg": Steinitz hätte genickt. Ich nicke auch. #sprecher:ward #stimmung:laechelt
- art == "remis": Remis. Ein ehrliches Endspiel, nichts zu bereuen. #sprecher:ward #stimmung:laechelt
- else: Du wolltest im Mittelspiel gewinnen. Das Ende hat gewartet. #sprecher:ward #stimmung:nachdenklich
}
->->

=== skater_jo(art) ===
{
- art == "gruss": Heute bin ich dran! Wer verliert, holt Limo. #sprecher:skaterJo #stimmung:lacht
- art == "spaeter": Klar. Ich dreh noch eine Runde. #sprecher:skaterJo #stimmung:laechelt
- art == "sieg": Okay, okay. Die Limo geht auf mich. #sprecher:skaterJo #stimmung:lacht
- art == "remis": Unentschieden. Wir teilen die Limo. #sprecher:skaterJo #stimmung:froh
- else: Ich nehm Zitrone. Und dann noch eine? #sprecher:skaterJo #stimmung:lacht
}
->->

=== lin(art) ===
{
- art == "gruss": Kein Bildschirm, nur ein Brett. Spielst du heute gegen mich? #sprecher:lin #stimmung:laechelt
- art == "spaeter": Natürlich. Ich bin nicht in Eile. #sprecher:lin #stimmung:laechelt
- art == "sieg": Das notiere ich. Mit Bleistift, aber ich radiere es nicht weg. #sprecher:lin #stimmung:froh
- art == "remis": Remis. Das rechne ich nicht nach. #sprecher:lin #stimmung:laechelt
- else: Kein Rechner hätte dir geholfen. Nur Ruhe. #sprecher:lin #stimmung:nachdenklich
}
->->

=== gus(art) ===
{
- art == "gruss": Pause. Zeit für eine Partie. Heute spiel ich richtig. #sprecher:gus #stimmung:laechelt
- art == "spaeter": Die Pause kann ich strecken. #sprecher:gus #stimmung:laechelt
- art == "sieg": Das war meine längste Pause. Und die teuerste. #sprecher:gus #stimmung:lacht
- art == "remis": Unentschieden. Dann eben noch eine Pause. #sprecher:gus #stimmung:laechelt
- else: Pause vorbei, Partie gewonnen. Noch eine? #sprecher:gus #stimmung:lacht
}
->->

=== odile(art) ===
{
- art == "gruss": Heute fordere ich dich heraus. Ein Plan, ganz in Ruhe. #sprecher:odile #stimmung:laechelt
- art == "spaeter": Gut. Ein Plan ist kein Sprint. #sprecher:odile #stimmung:laechelt
- art == "sieg": Der Takt stimmte. Von Anfang bis Ende. #sprecher:odile #stimmung:froh
- art == "remis": Remis. Zwei Stimmen, gleich laut. #sprecher:odile #stimmung:laechelt
- else: Du bist gerannt. Hör auf die Bauern. #sprecher:odile #stimmung:nachdenklich
}
->->

=== rosa(art) ===
{
- art == "gruss": Ruhig, ruhig. Heute spielen wir eine ganze Partie, du und ich. #sprecher:rosa #stimmung:laechelt
- art == "spaeter": Geh nur. Ich hab Geduld. #sprecher:rosa #stimmung:laechelt
- art == "sieg": Du hattest mich am Haken. Gut gemacht. #sprecher:rosa #stimmung:lacht
- art == "remis": Keiner hat was gefangen. Auch schön. #sprecher:rosa #stimmung:laechelt
- else: Nicht zappeln. Der König läuft nicht weg. #sprecher:rosa #stimmung:laechelt
}
->->

=== slick(art) ===
{
- art == "gruss": Heute kein Blitz. Eine lange Partie, nur wir zwei. #sprecher:slick #stimmung:laechelt
- art == "spaeter": Na ja. Dann eben später. #sprecher:slick #stimmung:laechelt
- art == "sieg": Na ja. Dann eben du. #sprecher:slick #stimmung:lacht
- art == "remis": Remis. Wir finden es noch raus. #sprecher:slick #stimmung:laechelt
- else: Zu langsam? Nein. Zu schnell. #sprecher:slick #stimmung:lacht
}
->->

=== dash(art) ===
{
- art == "gruss": Ich bin heute dran. Ich rede dabei, das weißt du ja. #sprecher:dash #stimmung:lacht
- art == "spaeter": Okay. Ich red so lange mit mir selbst. #sprecher:dash #stimmung:lacht
- art == "sieg": Okay. Diesmal zahl ich den Burrito. #sprecher:dash #stimmung:ueberrascht
- art == "remis": Unentschieden. Halber Burrito für jeden. #sprecher:dash #stimmung:lacht
- else: Denkst du noch oder verlierst du schon? Noch eine! #sprecher:dash #stimmung:lacht
}
->->

=== mira(art) ===
{
- art == "gruss": Du. Ich. Jetzt. #sprecher:mira #stimmung:neutral
- art == "spaeter": Dann eben später. Aber nicht zu spät. #sprecher:mira #stimmung:neutral
- art == "sieg": Hm. Gut. Nächstes Mal gewinne ich. #sprecher:mira #stimmung:bitter
- art == "remis": Remis zählt nicht. Doch. Ein bisschen. #sprecher:mira #stimmung:neutral
- else: Zu langsam. Noch mal? #sprecher:mira #stimmung:laechelt
}
->->

=== hollis(art) ===
{
- art == "gruss": Der Wald hat Zeit. Ich heute auch. Eine Partie? #sprecher:hollis #stimmung:laechelt
- art == "spaeter": Kein Grund zur Eile. #sprecher:hollis #stimmung:laechelt
- art == "sieg": Gut gespielt. Ruhig, wie ein Baum, der wächst. #sprecher:hollis #stimmung:froh
- art == "remis": Heute hat keiner von uns gewonnen. Auch gut. #sprecher:hollis #stimmung:laechelt
- else: Die Bäume warten auch. Noch eine? #sprecher:hollis #stimmung:laechelt
}
->->
