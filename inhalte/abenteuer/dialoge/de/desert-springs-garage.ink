// Ort: Garage am Motel von Desert Springs (Akt 3), Club von Mira Castillo. Figuren: Mira
// (Clubchefin), Tomás, Dot (Story-Bibel 18.4 und 19.6).
//
// Szenen der Bibel (Abschnitt 20): 75 Aufgabenreihen (Runden desertSprings.reiheTomas,
// desertSprings.reiheDot), 78 Clubkampf (Begegnung desertSprings.clubkampf, Karten erlaubt, der
// Mentor-Zug ist nach der Versöhnung wieder frei), Dots Hinweis auf das Antiquariat (Szene 76).
// Szene 77 Erinnerung 1858 (Begegnung desertSprings.erinnerung1858, Quest gleichen Namens): die
// erfundene siebte Matchpartie gegen Hale als Stellungsduell nach Hales stillem Läuferzug
// (Entscheidung 13.11.2026; Stellung mit der Engine gebaut: Weiß hat genau einen Turm weniger, der
// zweite steht abseits auf a1; Hales Läufer ist eben nach f8 zurück, Schwarz hat die Türme fern auf
// a8 und b8. Stockfish Tiefe 22: Weiß etwa +2,2, nur 26. Lxh7+ hält).
// Einstiege wie in orte.json: mira, tomas, dot.
//
// Der Club beginnt erst nach der Versöhnung (Hauptquest desertSprings.versoehnung, streng der
// Reihe nach). Variablen: reiheTomasBestanden, reiheDotBestanden, ausgangDesertSpringsClubkampf
// und nadelDesertSprings setzt die Hülle (R42); miraSteinGesehen und versoehnungGesehen setzt
// weg-delacroix-desert.ink; die übrigen setzt diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
EXTERNAL gibKarte(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreKoenigsrennenOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
// Die Figur hat den Helden angesprochen, nicht umgekehrt (App: regeln/ansprechen.ts, 25.11.2026).
// Partie gegen Tomás nach der Reihe (Wunsch des Autors 14.12.2026), Rückmeldung in clubpartien.ink.
// Partie gegen Dot nach der Reihe (Wunsch des Autors 14.12.2026), Rückmeldung in clubpartien.ink.
// Art des Endes (regeln/dialogvariablen.ts), hier nur gelesen.
VAR endeDesertSpringsDotFernpartie = ""
VAR serieDesertSpringsClubkampf = 0
VAR zuegeDesertSpringsClubkampf = 0
VAR ausgangDesertSpringsDotPartie = ""
VAR siegeDesertSpringsDotPartie = 0
VAR ausgangDesertSpringsTomasPartie = ""
VAR siegeDesertSpringsTomasPartie = 0
VAR angesprochen = false
VAR miraClubkampfEingeleitet = false
VAR sturmMomentGesehen = false
VAR held = "Du"
VAR miraSteinGesehen = false
VAR versoehnungGesehen = false
VAR reiheTomasBestanden = false
VAR reiheDotBestanden = false
VAR ausgangDesertSpringsClubkampf = ""
VAR nadelDesertSprings = 0
VAR clubkampfDesertSpringsNadel = 0
VAR tomasGetroffen = false
VAR dotGetroffen = false
VAR varianteKoenigsrennenGelernt = false
VAR dotKoenigsrennenErzaehlt = false
VAR ausgangDesertSpringsKoenigsrennen = ""
VAR endeDesertSpringsKoenigsrennen = ""
VAR dotOkoroErzaehlt = false
// Kapitel 45: Stellungsduell ab Hales Läuferzug (Begegnung desertSprings.erinnerung1858, Gegner
// desertSprings.hale1858); den Ausgang setzt die Hülle (R42).
VAR ausgangDesertSpringsErinnerung1858 = ""
// Gutachten M1.1: Reihenfolge wie im Roman (Brief, Kapitel 44; Erinnerung, Kapitel 45; Clubkampf,
// Kapitel 46). briefGelesen setzt desert-springs-antiquariat.ink.
VAR briefGelesen = false
VAR erinnerung1858Besprochen = false
// Merker statt Besuchszähler: Die App beginnt jeden Dialog als neue Geschichte, Zähler stehen
// dann wieder auf 0 (python -m pipeline.abenteuer.inkbesuche, 17.11.2026).
VAR erinnerung1858Gesehen = false
// Kapitel 43 (Roman): Dot und Margaret, Tomás und der Dosenpokal, Miras „Weil ich kann“.
VAR miraGarageGesehen = false
// Kapitel 46 (Roman): „Atme“ als Wahl mitten im Clubkampf (Partiemoment clubkampf_atme).
VAR atmeGesagt = false
// Nur für die laufende Partie (Balance 27.11.2026): Daran hängt Miras Stärkewechsel (begegnungen.json,
// staerkeNach). atmeGesagt bleibt als Erinnerung (crossroads-aussen.ink); hinge der Wechsel daran,
// spielte Mira nach einem „Atme“ in jedem weiteren Versuch von Anfang an eine Stufe stärker.
VAR atmeInDieserPartie = false
VAR atmeMomentGesehen = false
VAR warumAtmeGefragt = false
VAR margaretErzaehlt = false
// Nebenaufgabe „Dots Partie“ (Tabelle „Neu gegenüber“, Akt 3 Teil 3): {held} spielt Margarets
// Seite ab dem 31. Zug (Begegnung desertSprings.dotFernpartie); den Ausgang setzt die Hülle.
VAR ausgangDesertSpringsDotFernpartie = ""
VAR dotFernpartieBesprochen = false
// Lernkarte Taktikspürnase (tomas_karte); hatKarteTaktikspuernase setzt die Hülle aus dem Besitz.
VAR lernkarteTaktikspuernase = false
VAR hatKarteTaktikspuernase = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Aus desert-springs-aussen.ink (abend_motel), hier nur gelesen: der Hinweis aufs Motel nach dem
// Clubkampf (Wunsch des Autors, 19.11.2026).
VAR abendMotelGesehen = false
// Läuft eine Revanche um eine bessere Nadel? Dann reagiert mira_nach_revanche auf den Ausgang.
VAR revancheDesertSprings = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"
VAR reiheDotFehlerfrei = false

// ---------------------------------------------------------------- Vor der Versöhnung

// Vor der Versöhnung steht Mira nicht in der Garage (orte.json: Figur desertSprings.mira mit
// „wenn“: versoehnungGesehen; Befund des Autors 28.11.2026: Tomás sagte „Mira ist im Canyon“,
// während Mira neben ihm stand). Erst seit dem Abend am Felsbogen ist sie hier.
=== garage_wartet ===
{
- not miraSteinGesehen:
    Mira ist im Canyon, auf ihrem Stein. Ohne sie fängt hier nichts an. #sprecher:tomas #stimmung:neutral #gehe:tomas>held
- else:
    Warst du schon am Felsbogen, wenn die Sonne untergeht? Das sieht hier jeder einmal, dann reden wir. #sprecher:tomas #stimmung:laechelt #gehe:tomas>held
}
-> END

// ---------------------------------------------------------------- Mira

=== mira ===
{not amplatz: -> mira_unterwegs}
{
- not versoehnungGesehen: -> garage_wartet
- nadelDesertSprings > clubkampfDesertSpringsNadel: -> mira_nach_sieg
- revancheDesertSprings: -> mira_nach_revanche
- ausgangDesertSpringsErinnerung1858 != "" and ausgangDesertSpringsErinnerung1858 != "abgebrochen" and not erinnerung1858Besprochen: -> mira_nach_erinnerung
- not (reiheTomasBestanden and reiheDotBestanden and siegeDesertSpringsTomasPartie > 0 and siegeDesertSpringsDotPartie > 0): -> mira_reihe_offen
- nadelDesertSprings == 0 and not briefGelesen: -> mira_wartet_brief
- nadelDesertSprings == 0 and not erinnerung1858Besprochen: -> mira_erinnerung
- nadelDesertSprings == 0 and ausgangDesertSpringsClubkampf == "niederlage": -> mira_nach_niederlage
- nadelDesertSprings == 0: -> mira_clubkampf
- else: -> mira_alltag
}

=== mira_reihe_offen ===
{not miraGarageGesehen: -> mira_weil_ich_kann ->}
{
- not reiheTomasBestanden:
    Erst Tomás, dann Dot, dann ich. Tomás ist langsam. #sprecher:mira #stimmung:neutral
    Aber er hat recht. #sprecher:mira #stimmung:neutral
- siegeDesertSpringsTomasPartie == 0:
    Tomás will dich erst am Brett sehen, in einer ganzen Partie. Frag ihn, er ist hier in der Garage. #sprecher:mira #stimmung:neutral
- not reiheDotBestanden:
    Jetzt Dot. Sie spielt seit fünfzig Jahren per Post – sie hat Zeit. #sprecher:mira #stimmung:laechelt
- else:
    Dot will noch eine Partie mit dir, hinten in der Garage. Dann ich. #sprecher:mira #stimmung:neutral
}
-> END

=== mira_weil_ich_kann ===
~ miraGarageGesehen = true
// Spieltest Akt 3 (Bündel A): Mira kommt erst bei Dunkelheit (Tomás), die Uhr springt auf den Abend.
// Stundenbrücke (Plan zeitbruecken_09-12.md a2, lang, 9.12.2026): Die Stunden vergehen als Bildfolge.
Gespielt wird bei uns abends. Fass erst mal mit an, das Rad krieg ich allein nicht hoch. #sprecher:tomas #stimmung:laechelt #schwenk:tomas
Der Reifen ist platt. Zu zweit hebt ihr das Rad von der Achse. #sprecher:erzaehler #szenenbild:brueckeGarageReifen #uhr:11
Danach der Ölwechsel. Tomás liegt auf dem Rollbrett unter dem Pick-up, nur seine Beine schauen heraus, und du reichst die Schlüssel an. #sprecher:erzaehler #szenenbild:brueckeGarageOel #uhr:16
Als es dunkel wird, kommt Mira. Staubig bis zu den Ohren. #sprecher:erzaehler #musik:mira #uhr:abend #szenenbild:aus
Sie stützt sich auf einen Tisch und sieht dich an. #sprecher:erzaehler
Ich opfere den Läufer. #sprecher:mira #stimmung:ernst
* [„Wir haben noch nicht angefangen.“]
- Ich sag's dir nur. Weil ich kann. #sprecher:mira #stimmung:laechelt
->->

=== mira_wartet_brief ===
// Plausibilität Nebenquests (11.12.2026): Mira kann vom Brief nichts wissen und steht in der Garage; der Grund ist Dots Bitte.
Erst Okoro, dann spielen wir. #sprecher:mira #stimmung:neutral
Dot sagt, du sollst erst zu Mr. Okoro. #sprecher:mira #stimmung:neutral
-> END

=== mira_clubkampf ===
// Kapitel 46 (Roman): ganz Desert Springs in der Garage; Nadel als Kupferkaktus mit Blüte.
// Lektorat 20.11.2026: Nach „Noch nicht“ läuft die Einleitung nicht noch einmal.
{miraClubkampfEingeleitet:
    Draußen reden sie noch. Mira sitzt schon und wippt mit den Füßen. #sprecher:erzaehler
    -> wahl
}
~ miraClubkampfEingeleitet = true
Durch das offene Tor hört man halb Desert Springs auf der Straße reden. Buck, Dot und Mr. Okoro wollen nachher wissen, wie es ausgegangen ist. #sprecher:erzaehler
Die Nadel liegt auf dem Tisch. Ein kleiner Kaktus aus Kupfer, mit einer einzigen Blüte. #sprecher:erzaehler #bild:nadel_kaktus
Karten? #sprecher:tomas #stimmung:ueberrascht #bild:aus #gehe:tomas>held
Nur, wenn du willst. Dann kommentiere ich. #sprecher:ambrose #stimmung:nachdenklich
Aber du entscheidest. #sprecher:ambrose #stimmung:nachdenklich
Ich habe gelernt, was geschieht, wenn es andersherum läuft. #sprecher:ambrose #stimmung:still
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 33): Mira hockt am Reifenstapel, sechs Felder vom Clubtisch; auf dem Stapel liegt ein Brett.
Mira zieht das Brett vom Reifenstapel auf die Knie und stellt schon auf. #sprecher:erzaehler
- (wahl)
Ich opfere früh. Meistens kannst du es nicht verhindern. #sprecher:mira #stimmung:laechelt
+ [„Ich will sehen, ob es stimmt.“]
    Sie grinst. Zum ersten Mal sieht sie aus wie zehn. #sprecher:erzaehler #musik:desertSprings.clubkampf
    ~ atmeInDieserPartie = false
    ~ beginnePartie("desertSprings.clubkampf")
    -> END
+ [„Noch nicht.“]
    Okay. Ich warte. #sprecher:mira #stimmung:neutral
    -> END

// ---------------------------------------------------------------- Partiemomente (Kapitel 46)
// Feste Momente im Clubkampf (begegnungen.json, momente). Stellungsneutral: Die Sätze stimmen
// in jeder Partie gegen Mira.

=== clubkampf_sturm ===
// Lektorat 19.11.2026: Der Moment kommt einmal, nicht in jeder Revanche wieder.
{sturmMomentGesehen: -> END}
~ sturmMomentGesehen = true
Es ist wie ein Sturm. Aber du warst schon in einem, in einem Pavillon im Regen. #sprecher:erzaehler
Im Sturm zählt man. #sprecher:erzaehler
Prüf es für sie. So gründlich, als wärst du sie. #sprecher:ambrose #stimmung:nachdenklich
Angreifer, Verteidiger. #sprecher:ambrose #stimmung:nachdenklich
Sie opfert, weil es schön ist. Nicht immer, weil es geht. #sprecher:ambrose #stimmung:alt
Ich erkenne es. #sprecher:ambrose #stimmung:alt
-> END

=== clubkampf_atme ===
// Kapitel 46 (Roman): {held} spricht den Satz selbst (Gutachten M1.4). Der Moment hängt am Schach
// gegen {held} ab Zug 14 (begegnungen.json): Mira greift dann nach einem schnellen Schach.
{atmeMomentGesehen: -> END}
~ atmeMomentGesehen = true
Miras Summen hört auf. Ihre Hand geht vor, schnell, zu einem Schach. #sprecher:erzaehler #musik:aus
Die Hand von jemandem, unter dem der Boden weggebrochen ist. #sprecher:erzaehler
* [„Mira. Atme.“]
    ~ atmeGesagt = true
    ~ atmeInDieserPartie = true
    Sie starrt dich an. #sprecher:erzaehler #musik:atme
    * * [„Weißt du noch, was du über das Opfer gesagt hast?“]
    - - „Er hat richtig geopfert und dann Angst gekriegt. Du hast es selbst gesagt.“ #sprecher:erzaehler
    „Hör auf zu rennen. Guck hin und zähl, dann weißt du, wie es wirklich steht.“ #sprecher:erzaehler
    In der Garage ist es still. Tomás hat den Schraubenschlüssel sinken lassen. #sprecher:erzaehler
    Mira zieht die Hand zurück und setzt sich auf ihre Finger. Sie sieht hin, lange, die Zunge zwischen den Zähnen. #sprecher:erzaehler #musik:mira.held
* [Schweigen]
    Du sagst nichts. Ihre Hand zieht. #sprecher:erzaehler #musik:desertSprings.clubkampf
- -> END

=== mira_nach_niederlage ===
// Trost je Versuch (24.12.2026): serieDesertSpringsClubkampf zählt die Niederlagen in Folge (regeln/niederlagenserie.ts);
// ab der dritten schlägt Ambrose eine Karte vor (Regel R34, Punkt 5).
{
- serieDesertSpringsClubkampf >= 3:
    Du hörst ja nicht auf. Ich auch nicht. #sprecher:mira #stimmung:laechelt
- zuegeDesertSpringsClubkampf < 15:
    Schon vorbei? Noch mal. #sprecher:mira #stimmung:laechelt
- serieDesertSpringsClubkampf == 2:
    Wieder ich. Noch mal. #sprecher:mira #stimmung:laechelt
- else:
    Ich hab gewonnen. Noch mal. #sprecher:mira #stimmung:laechelt
}
Jetzt. #sprecher:mira #stimmung:laechelt
// Ambrose nach dem verlorenen Clubkampf (schwacher Spieler im Durchlauf, 19.11.2026: vorher
// sprach nur der Clubchef). Nach dem Abschied schweigt er.
{not abschiedGesehen:
    {
    - serieDesertSpringsClubkampf >= 3:
        {hatKarteTaktikspuernase:Nimm die Taktikspürnase mit. Sie zeigt dir jedes Schach, jeden Schlag und jede Drohung.|Jedes Schach, jeder Schlag, jede Drohung. Prüf sie, bevor du etwas anderes ansiehst.} #sprecher:ambrose #stimmung:nachdenklich
        Auch ihre. Vor allem ihre. #sprecher:ambrose #stimmung:nachdenklich
    - zuegeDesertSpringsClubkampf < 15:
        Das war kein Feuerwerk, das war ein Streichholz. Sieh erst nach, was sie opfert. #sprecher:ambrose #stimmung:nachdenklich
    - serieDesertSpringsClubkampf == 2:
        Sie schlägt zu, bevor sie rechnet. Also rechne du. #sprecher:ambrose #stimmung:nachdenklich
    - else:
        Sie opfert früh, und du nimmst zu spät. Nimm, was sie gibt, und gib es nicht zurück. #sprecher:ambrose #stimmung:nachdenklich
    }
}
+ [„Noch mal.“]
    ~ atmeInDieserPartie = false
    ~ beginnePartie("desertSprings.clubkampf")
    -> END
+ [„Nicht jetzt.“]
    -> END

=== mira_nach_sieg ===
~ revancheDesertSprings = false
// Kapitel 46: Fanfare, dann Miras „Noch mal. Jetzt.“ ohne Musik (S61).
// Lektorat 19.11.2026: Eine Revanche, die eine bessere Nadel bringt, spielt nicht die ganze Szene
// des ersten Siegs noch einmal (Glocken, Kantine, „Noch mal. Jetzt.“).
{clubkampfDesertSpringsNadel > 0:
    ~ clubkampfDesertSpringsNadel = nadelDesertSprings
    Mira wirft dir die bessere Nadel zu. #sprecher:erzaehler #klang:fanfare
    Schon wieder. Morgen opfere ich früher. #sprecher:mira #stimmung:bitter
    -> END
}
~ clubkampfDesertSpringsNadel = nadelDesertSprings
{ausgangDesertSpringsClubkampf == "remis":
    Remis. Langweilig, aber gut gespielt. #sprecher:mira #stimmung:laechelt
- else:
    Am Ende gibt sie dir die Hand. Ihre ist klebrig. #sprecher:erzaehler #klang:fanfare
    Du hast mich geschlagen. #sprecher:mira #stimmung:ueberrascht
}
Noch mal. Jetzt. #sprecher:mira #stimmung:nachdenklich #musik:aus #pause:3
Morgen. #sprecher:tomas #stimmung:nachdenklich #gehe:tomas>held
Jetzt! #sprecher:mira #stimmung:bitter
Mira. #sprecher:tomas #stimmung:nachdenklich
Sie verschränkt die Arme. Dann drückt sie dir widerwillig den Kupferkaktus in die Hand. #sprecher:erzaehler
{atmeGesagt and not warumAtmeGefragt: -> warum_atme ->}
{not abendMotelGesehen: Draußen ist es längst dunkel. Im Motel „Zur Quelle“ wartet dein Zimmer. #sprecher:erzaehler #uhr:nacht}
-> END

= warum_atme
~ warumAtmeGefragt = true
Du hast gesagt: Atme. Warum? #sprecher:mira #stimmung:nachdenklich
Ich hätte verloren. Schneller. #sprecher:mira #stimmung:nachdenklich
* [„Weil mir jemand erzählt hat, was sonst passiert.“]
- Sie versteht es nicht. Sie wird es verstehen. #sprecher:erzaehler
In zehn Jahren, oder in hundertsechzig. #sprecher:erzaehler
Ambrose sagt nichts. Aber er sieht dich an, wie er dich noch nie angesehen hat. #sprecher:erzaehler
->->

=== mira_alltag ===
{~Im Canyon antwortet das Echo, am Brett nicht. Deshalb mag ich das Brett.|Opfer sind schöner als Recht haben.|Warum hat das Huhn die Straße überquert? Um den König zu schützen.} #sprecher:mira #stimmung:laechelt
+ {nadelDesertSprings > 0 and nadelDesertSprings < 3} [„Revanche um eine bessere Nadel?“]
    ~ revancheDesertSprings = true
    Jetzt. #sprecher:mira #stimmung:ernst
    ~ atmeInDieserPartie = false
    ~ beginnePartie("desertSprings.clubkampf")
    -> END
+ [„Bis später, Mira.“]
    -> END

// ---------------------------------------------------------------- Erinnerung 1858 (Szene 77)

=== mira_erinnerung ===
// Kapitel 45 (Roman): die siebte Partie von 1858 auf dem Klapptisch. Musik: die Erinnerung von
// Cedar Creek gedämpft; bei den drei fahrigen Zügen stolpert sie (ambrose.stolpert), S58.
{erinnerung1858Gesehen:
    Die Stellung von 1858 liegt noch auf dem Clubtisch, zwischen Zündkerze und Keksdose. #sprecher:erzaehler
    -> mira_erinnerung_wahl
}
Abend in der Garage. Grillen, ein Radio aus dem Motel. #sprecher:erzaehler #geraeusch:garage #uhr:abend
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 29): Mira hockt vor dem Reifenstapel, nicht darauf.
Mira hockt vor einem Reifenstapel, isst Kekse und tut, als höre sie nicht zu. #sprecher:erzaehler
Die Partie von 1858 habe ich niemandem gezeigt. Man hat nur das Ergebnis gedruckt. #sprecher:ambrose #stimmung:alt
* [„Er hat geschrieben, es war Mut.“]
- Er war höflich. #sprecher:ambrose #stimmung:nachdenklich
* [„Er war nie höflich. Er war unerträglich.“]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 30): Der Held stand am Reifenstapel, vier Felder vom Clubtisch; er geht an den Tisch.
- Das sitzt. Auf dem Clubtisch, zwischen einer Zündkerze und einer Keksdose, liegt die Stellung. #sprecher:erzaehler #gehe:held>8,5 #musik:ambrose.stolpert #erinnerung #bild:stellung1858_vorher
Weiß steht gut. Der Bauer, den man nehmen und nach Hause gehen konnte. #sprecher:erzaehler
Und daneben die offene Linie. #sprecher:erzaehler
Da. Dorthin der Turm. #sprecher:ambrose #stimmung:nachdenklich
Jetzt du, für Schwarz. Such, was er gesucht hat. #sprecher:ambrose #stimmung:nachdenklich
Du weißt, dass es ihn gibt: den stillen Zug. Den Läufer, ein Feld zurück – er deckt alles. #sprecher:erzaehler #bild:stellung1858
Bemerkenswert unnötig. #sprecher:ambrose #stimmung:still
Er zeigt dir, was er danach spielte. Ein Schach, das nichts bringt. #sprecher:erzaehler #klang:figuren_kippen
Ein Rückzug. Ein zweites Schach. #sprecher:erzaehler
Ich wusste, dass ich mich verrechnet hatte. Dass alle es gesehen hatten. #sprecher:ambrose #stimmung:bitter #bild:aus #erinnerung:aus
Ich wollte nur noch, dass es vorbei ist. #sprecher:ambrose #stimmung:bitter #pause:2
Du siehst auf die Stellung nach dem Läuferzug. Bevor er fahrig wurde – du zählst. #sprecher:erzaehler
-> mira_erinnerung_wahl
=== mira_erinnerung_wahl ===
~ erinnerung1858Gesehen = true
+ [Die Stellung von 1858 spielen]
    Du spielst Weiß. Gegen Hale, wie er damals saß. #sprecher:erzaehler
    ~ beginnePartie("desertSprings.erinnerung1858")
    -> END
+ [„Ein andermal.“]
    Ich habe lange genug gewartet. Ein Abend mehr schadet nicht. #sprecher:ambrose #stimmung:laechelt
    -> END

=== mira_nach_erinnerung ===
// Kapitel 45, Schluss: Miras Motiv bricht herein; Ambroses Lachen ohne Musik, lang (S59);
// dann sein Thema rein (ambrose.rein), zum ersten Mal ohne den fremden Ton.
~ erinnerung1858Besprochen = true
{ausgangDesertSpringsErinnerung1858 == "niederlage":
    Du zählst noch einmal nach. Springer, Läufer, die Dame, ein Bauer. #sprecher:erzaehler
    Gegen einen Läufer und einen fernen Turm. #sprecher:erzaehler
- else:
    Du hast mehr Angreifer am König. Springer, Läufer, die Dame, ein Bauer. #sprecher:erzaehler
    Gegen einen Läufer und einen fernen Turm. #sprecher:erzaehler
}
Das Opfer war richtig! #sprecher:mira #stimmung:ueberrascht #musik:mira
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 31): Mira hockt unverändert am selben Platz.
Mira hat aufgehört zu kauen, den Mund voll Keks. Das Brett aus Licht sieht sie nicht, aber du hast die Stellung daneben mitgebaut. #sprecher:erzaehler
Der Turm ist richtig da! Der Läufer geht zurück, na und? #sprecher:mira #stimmung:laechelt
Dann kommt die Dame rüber, und der Bauer läuft, und er kann nicht mehr alles decken. #sprecher:mira #stimmung:laechelt
Das gewinnt. Nicht gleich, aber das gewinnt. #sprecher:mira #stimmung:laechelt
Wer hat das gespielt? #sprecher:mira #stimmung:ueberrascht
* [„Ein Bekannter.“]
- Der hat aber danach gezögert. Das hier ist Quatsch. #sprecher:mira #stimmung:nachdenklich
Das ist Angst. #sprecher:mira #stimmung:nachdenklich
Er hat richtig geopfert und dann Angst gekriegt. Sag ihm das. #sprecher:mira #stimmung:nachdenklich
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 32): Ambrose steht mitten im Raum, kein Kanister in der Nähe; Sitzen per #stelle gibt es nicht.
Ambrose steht ganz still, mitten in der Garage. #sprecher:erzaehler #musik:aus #geist:ambrose
Es hat gestimmt. Es hat die ganze Zeit gestimmt. #sprecher:ambrose #stimmung:still
Ich hätte das Match gewonnen. Wenn ich nach seinem Läuferzug einmal durchgeatmet und gezählt hätte. #sprecher:ambrose #stimmung:bitter
Ich habe geglaubt, mein Fehler sei der Mut gewesen. Mein Fehler kam danach. #sprecher:ambrose #stimmung:nachdenklich
Als ich aufhörte, daran zu glauben. #sprecher:ambrose #stimmung:nachdenklich
Er beginnt zu lachen. Das Lachen vom Steg, nur lauter. #sprecher:erzaehler #stimmung:lachtOhneSpott
Er lacht, bis er sich die Seiten hält, die er nicht hat. #sprecher:erzaehler #stimmung:lachtOhneSpott #pause:6
Hundertsechzig Jahre, und ein Kind mit Keksen sagt es mir. Im Vorbeigehen – in einer Garage. #sprecher:ambrose #stimmung:lachtOhneSpott
* [„Sie hat dich nicht mal gesehen.“]
- Das macht es schlimmer! #sprecher:ambrose #stimmung:lacht
Mira sieht herüber, ob ihr verrückt geworden seid, und entscheidet, dass es sie nichts angeht. #sprecher:erzaehler #musik:ambrose.rein
Als es still ist, sagt er noch etwas. #sprecher:erzaehler
Hale hat es gewusst. Deshalb hat er „unnötig“ gesagt, nicht „falsch“. #sprecher:ambrose #stimmung:nachdenklich
Er war immer genau mit Worten. #sprecher:ambrose #stimmung:nachdenklich
Er wusste, dass er eine verlorene Partie gewonnen hatte, weil der andere die Nerven verlor. Das hätte mich auch nicht schlafen lassen. #sprecher:ambrose #stimmung:still
-> END

// ---------------------------------------------------------------- Tomás

=== tomas ===
{not amplatz: -> tomas_unterwegs}
{
- not versoehnungGesehen: -> garage_wartet
- not reiheTomasBestanden: -> tomas_reihe
- not lernkarteTaktikspuernase: -> tomas_karte
- siegeDesertSpringsTomasPartie == 0: -> tomas_partie
- else: -> tomas_alltag
}

// Lernkarte aus der Lektion (RO11, 15.11.2026): Nach seiner Reihe (Matt nach dem Opfer) gibt Tomás
// die Taktikspürnase.
=== tomas_karte ===
~ lernkarteTaktikspuernase = true
Gut. Jetzt weißt du, wie es aussieht, wenn sie opfert. #sprecher:tomas #stimmung:laechelt
{hatKarteTaktikspuernase:
    Und die Karte hast du auch schon. Dann bin ich ja überflüssig. #sprecher:tomas #stimmung:lacht
- else:
    Er wischt sich die Hände an einem Lappen ab und zieht eine Karte hinter dem Ölkanister hervor. #sprecher:erzaehler
    Erst jedes Schach, jeder Schlag, jede Drohung. Wie beim Motor: erst die Zündkerzen, dann der Rest. #sprecher:tomas #stimmung:laechelt
    ~ gibKarte("taktikspuernase")
}
-> END

=== tomas_reihe ===
{not tomasGetroffen: -> tomas_erstes_treffen ->}
Sie opfert. Immer. #sprecher:tomas #stimmung:nachdenklich
Wenn du nicht weißt, wie ein Matt nach einem Opfer aussieht, bist du in zwölf Zügen fertig. #sprecher:tomas #stimmung:nachdenklich
+ [„Zeig her.“]
    ~ beginneAufgaben("desertSprings.reiheTomas")
    -> END
+ [„Nicht jetzt.“]
    Kein Problem. Das Auto wartet auch. #sprecher:tomas #stimmung:laechelt
    -> END

=== tomas_erstes_treffen ===
~ tomasGetroffen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 18, 19): Das Auto ist nicht aufgebockt, Tomás steht neben dem Auto, die Fässer stehen nicht um den Tisch.
Ein altes Auto, eine Werkbank, Ölfässer und ein runder Clubtisch mit vier Stühlen. Hinter dem Clubtisch wischt sich jemand die Hände an einem Lappen ab. #sprecher:erzaehler #geraeusch:garage #schwenk:iw5AutoA
Mira redet erst, wenn es dunkel wird. Vorher nur mit dem Brett. #sprecher:tomas #stimmung:neutral #schwenk:held
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 18): Tomás liegt nicht unter dem Auto.
Er steckt den Lappen in die Tasche. #sprecher:erzaehler
Ich bin Tomás. Der Bruder, der Club und die Aufsicht. #sprecher:tomas #stimmung:laechelt
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 20): Der Pokal steht auf dem Werkzeugschrank an der Wand.
Auf dem Werkzeugschrank an der Wand glänzt ein Pokal. Aus einer Limonadendose, aufgeschnitten, gebogen, mit Draht. #sprecher:erzaehler #bild:dosenpokal
Den hat sie selbst gemacht. Mit sechs. #sprecher:tomas #stimmung:laechelt
In der Zeitung war ein Typ aus Riverton mit einem ganzen Regal davon. #sprecher:tomas #stimmung:laechelt
Sie hat gesagt: Wenn der das darf, darf sie das auch. #sprecher:tomas #stimmung:lacht
Du denkst an einen Wohnwagen unter einer Brücke. „Ich hab seit März keinen neuen.“ Du machst ein Foto. #sprecher:erzaehler #bild:aus
Du weißt, wem du es schickst. #sprecher:erzaehler
->->

=== tomas_alltag ===
{~Mira hat heute schon drei Damen geopfert. Zwei waren richtig.|Ein Motor und ein Angriff brauchen dasselbe: alle Teile an der richtigen Stelle.|Wenn du Mira schlägst, ist sie einen Tag lang still. Dann redet sie doppelt.} #sprecher:tomas #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Dot

=== dot ===
{not amplatz: -> dot_unterwegs}
{
- not versoehnungGesehen: -> dot_vorher
- not reiheTomasBestanden: -> dot_warten
- not reiheDotBestanden: -> dot_reihe
- not dotOkoroErzaehlt: -> dot_okoro
- siegeDesertSpringsDotPartie == 0: -> dot_partie
- ausgangDesertSpringsDotFernpartie != "" and ausgangDesertSpringsDotFernpartie != "abgebrochen" and not dotFernpartieBesprochen: -> dot_nach_fernpartie
- margaretErzaehlt and (ausgangDesertSpringsDotFernpartie == "" or ausgangDesertSpringsDotFernpartie == "abgebrochen"): -> dot_fernpartie
- else: -> dot_alltag
}

=== dot_vorher ===
{angesprochen:Eine alte Dame mit Lockenwicklern legt einen halb geschriebenen Brief weg und kommt zu dir.|Eine alte Dame mit Lockenwicklern schreibt an einem Brief und sieht kurz auf.} #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 21): Dot steht jetzt den ganzen Tag an ihrer Theke in der Garage (Tagesablauf).
Schach gibt's hier in der Garage, Liebes. Aber erst, wenn Mira aus dem Canyon zurück ist. #sprecher:dot #stimmung:laechelt
-> END
=== dot_warten ===
{not dotGetroffen: -> dot_margaret ->}
Erst Tomás, Liebes. Ich bin danach dran. #sprecher:dot #stimmung:laechelt
-> END

// Kapitel 43 (Roman): Dots Weltkarte und Margaret aus Maple Falls. Das Thema von Maple Falls
// klingt drei Takte wie aus der Ferne (Klangplan).
=== dot_margaret ===
~ dotGetroffen = true
~ margaretErzaehlt = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 22): Die Weltkarte hängt in der Garage über Dots Theke.
Dot ist siebzig und trägt Lockenwickler, zu jeder Tageszeit. Hinter ihrer Theke hängt eine Weltkarte voller Nadeln. #sprecher:erzaehler #geraeusch:motel
Von jeder Nadel läuft ein Faden zu einer Postkarte. #sprecher:erzaehler #bild:weltkarte_nadeln
Fernschach. Fünfzig Jahre. #sprecher:dot #stimmung:laechelt
Einer in Reykjavík braucht vier Monate für einen Zug, der fährt zur See. #sprecher:dot #stimmung:laechelt
Eine in Kapstadt schummelt, glaube ich. Aber charmant. #sprecher:dot #stimmung:lacht
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 22): Die Karte hängt hoch an der Wand, Dot steht drei Felder davor.
Sie zeigt auf eine Nadel im Nordosten. Daran hängt kein Faden mehr. #sprecher:erzaehler #bild:aus
Hier hatte ich eine, vierzig Jahre lang. Margaret. #sprecher:dot #stimmung:nachdenklich #musik:mapleFalls
Aus einem Kaff mit einem Wasserfall. Ich hab sie nie gesehen. #sprecher:dot #stimmung:nachdenklich
Im letzten Brief schrieb sie, sie räumt jetzt auf. Dann kam nichts mehr. #sprecher:dot #stimmung:bitter
Wir waren im einunddreißigsten Zug. #sprecher:dot #stimmung:bitter
Ich stand besser. Ich sag das nicht gern, wenn jemand nicht mehr widersprechen kann. #sprecher:dot #stimmung:nachdenklich
* [„Sie hat ein Brett abgestaubt. Sechzig Jahre lang.“]
- Dot sieht dich an. #sprecher:erzaehler
Du kommst aus dem Kaff. #sprecher:dot #stimmung:ueberrascht
* [„Ich wohne in ihrem Haus.“]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 23): Die Postkarten kommen auf ihre Theke.
- Sie nimmt die Lesebrille ab und setzt sie wieder auf. Dann legt sie einen Stapel Postkarten auf die Theke. #sprecher:erzaehler #bild:postkarten_wasserfall
Oben ein Wasserfall. #sprecher:erzaehler
Dann weißt du vielleicht, was sie gezogen hätte. #sprecher:dot #stimmung:nachdenklich #bild:aus
~ gibFund("postkartenMargaret")
{abschiedGesehen:
    Vierzig Jahre, Zug um Zug, mit der Post. #sprecher:erzaehler #musik:desertSprings
- else:
    An meinem Tisch. Vierzig Jahre, mit dieser Frau. #sprecher:ambrose #stimmung:riss #musik:desertSprings
}
->->

=== dot_reihe ===
{not dotGetroffen: -> dot_margaret ->}
Bei mir geht ein Zug pro Woche zur Post. Aber jeder sitzt. #sprecher:dot #stimmung:laechelt
Meine Aufgaben greifen den König an. Langsam, Liebes, wie ein Brief. #sprecher:dot #stimmung:laechelt
+ [„Ich bin bereit.“]
    ~ beginneAufgaben("desertSprings.reiheDot")
    -> END
+ [„Nicht jetzt.“]
    Die Post kommt auch nicht schneller. #sprecher:dot #stimmung:laechelt
    -> END

=== dot_okoro ===
~ dotOkoroErzaehlt = true
Du magst alte Sachen, oder? Dein Brett sieht aus, als hätte es Geschichten. #sprecher:dot #stimmung:laechelt
Mr. Okoro im Antiquariat hat den Kram von einem alten Brückenbauer im Keller. #sprecher:dot #stimmung:nachdenklich
// Plausibilität Nebenquests (11.12.2026): Dot weiß nur, was Okoro erzählt hat; die Briefe sind erst bei ihm eine Überraschung.
Kisten von der Bahn, sagt er, nie aufgemacht. Frag ihn. #sprecher:dot #stimmung:laechelt
{not abschiedGesehen:
    Ein Brückenbauer. Hier, in der Wüste. #sprecher:ambrose #stimmung:ueberrascht #pause
}
-> END

// Nebenaufgabe: Margarets Partie zu Ende spielen (Dot steht besser, Turm auf der siebten Reihe).
=== dot_fernpartie ===
Dot zieht ein kleines Steckbrett aus der Schürzentasche. Die Stellung nach dem einunddreißigsten Zug, seit Jahren unverändert. #sprecher:erzaehler
Margaret hatte Schwarz. Mein Turm steht auf der siebten Reihe, mitten in ihrem Lager. #sprecher:dot #stimmung:nachdenklich
Spielst du für sie weiter, Liebes? #sprecher:dot #stimmung:nachdenklich
+ [„Ich spiele für Margaret.“]
    {not abschiedGesehen:
        Sie hat nie schnell gezogen. Lass dir Zeit. #sprecher:ambrose #stimmung:nachdenklich
    }
    ~ beginnePartie("desertSprings.dotFernpartie")
    -> END
+ {dotKoenigsrennenErzaehlt} [„Lieber ein Königsrennen.“]
    {lehreKoenigsrennenOffen: -> lehre_dot}
    ~ beginnePartie("desertSprings.koenigsrennen")
    -> END
+ [„Nicht jetzt.“]
    Die Stellung wartet seit Jahren. Auf einen Tag mehr kommt es nicht an. #sprecher:dot #stimmung:nachdenklich
    -> END

=== dot_nach_fernpartie ===
~ dotFernpartieBesprochen = true
{ausgangDesertSpringsDotFernpartie:
- "sieg":
    Dot nimmt die Lesebrille ab. #sprecher:erzaehler
    Du hast mich geschlagen. Mit ihren Figuren. #sprecher:dot #stimmung:froh
    Sie hätte sich gefreut, glaube ich. Dass ihre Figuren am Ende doch noch gewinnen. #sprecher:dot #stimmung:laechelt
- "remis":
    Remis. Das ist gerecht. #sprecher:dot #stimmung:laechelt
    Wir hätten uns nie geeinigt, wer besser war. #sprecher:dot #stimmung:laechelt
- else:
    Ich hab gewonnen, und ich sag das nicht gern. {endeDesertSpringsDotFernpartie == "aufgabe":Sie hat ihren König auch immer selbst hingelegt, mit einem Gruß auf der Karte.|Sie hätte bis zum Schluss gekämpft, so wie du.} #sprecher:dot #stimmung:nachdenklich
}
Sie zieht einen Faden von der Nadel im Nordosten zu einer leeren Postkarte und knotet ihn fest. #sprecher:erzaehler
Jetzt ist die Partie fertig. #sprecher:dot #stimmung:nachdenklich
{not abschiedGesehen:
    An meinem Tisch hat Margaret das Brett abgestaubt. Jeden Tag. #sprecher:ambrose #stimmung:still
    Jetzt weiß ich, wofür. #sprecher:ambrose #stimmung:still
}
-> END

=== dot_alltag ===
// Frühe Varianten (Wunsch des Autors, 12.12.2026): Dot hat Königsrennen von Earl mitgebracht, dem
// Fernfahrer am Diner an der Straße nach Summit City (Akt 4); dort bleibt alles wie bisher.
{not dotKoenigsrennenErzaehlt: -> dot_koenigsrennen}
{~Heute kam ein Brief aus Reykjavík. Mein Gegner hat endlich gezogen, nach vier Monaten.|Briefe sind wie Züge, Liebes. Man schickt sie los und wartet.|Willst du ein Zimmer? Für Schachspieler die Hälfte.} #sprecher:dot #stimmung:laechelt
-> dot_koenigsrennen_angebot

=== dot_koenigsrennen ===
// Königsrennen gibt es auch in Akt 1 (Jo im Park von Maple Falls, S1): Wer es kennt, hört die Regel nicht noch einmal.
~ dotKoenigsrennenErzaehlt = true
Dot legt den Brief weg und stellt zwei Könige auf ein kleines Brett auf der Theke. #sprecher:erzaehler #schwenk:dot
{varianteKoenigsrennenGelernt:
    Königsrennen kennst du schon, sehe ich an deinem Gesicht. Ich hab es von Earl, dem Fernfahrer im Diner an der Straße nach Summit City. #sprecher:dot #stimmung:lacht
- else:
    Kennst du Königsrennen, Liebes? Das spielen die Fernfahrer im Diner an der Straße nach Summit City. Earl hat es mir beigebracht, als ich einmal auf meinen Reifen gewartet habe. #sprecher:dot #stimmung:laechelt
    Beide Könige laufen bis zur letzten Reihe, und Schach geben ist verboten. Wer zuerst ankommt, gewinnt. #sprecher:dot #stimmung:laechelt
}
{not varianteKoenigsrennenGelernt:
    ~ lehreKoenigsrennenOffen = true
}
~ varianteKoenigsrennenGelernt = true
Bei Earl zahlt der Verlierer den Kaffee. Bei mir nur die Ehre. #sprecher:dot #stimmung:lacht
{not abschiedGesehen:
    Ein Wettlauf der Könige. Zu meiner Zeit hätte man das für Unfug gehalten. Es gefällt mir. #sprecher:ambrose #stimmung:laechelt
}
-> dot_koenigsrennen_angebot

=== dot_koenigsrennen_angebot ===
+ [„Ein Königsrennen.“]
    Dot schiebt die Lockenwickler zurecht und dreht das Brett zu dir. #sprecher:erzaehler #schwenk:dot
    {lehreKoenigsrennenOffen: -> lehre_dot}
    ~ beginnePartie("desertSprings.koenigsrennen")
    -> END
+ [„Bis später.“]
    -> END

=== dot_koenigsrennen_danach ===
{lehrpartieGespielt: -> lehre_dot_danach}
{ausgangDesertSpringsKoenigsrennen:
- "sieg":
    Erster oben. Earl würde dir dafür einen Kaffee ausgeben, Liebes. #sprecher:dot #stimmung:froh
- "remis":
    {endeDesertSpringsKoenigsrennen == "varianteRemis":Beide zugleich oben.|Unentschieden, Liebes.} Das schreibe ich Earl auf eine Postkarte. #sprecher:dot #stimmung:lacht
- else:
    {endeDesertSpringsKoenigsrennen != "aufgabe":Mein König war schneller. Im Rennen zählt jeder Schritt, Liebes.|Mitten im Rennen stehen geblieben, Liebes? Das macht Earl auch manchmal.} #sprecher:dot #stimmung:laechelt
}
-> dot_koenigsrennen_angebot

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden ein Satz von Dot, dann weiter wie bisher.
=== dot_reihe_danach ===
{not reiheDotBestanden: -> dot}
// Rückmeldung nach der Runde (Durchlauf S1, 11.12.2026): Bestanden gilt schon ab 75 %; volles Lob nur mit …Fehlerfrei (App, regeln/dialogvariablen.ts).
{reiheDotFehlerfrei:Jeder Zug saß. Wie ein Brief, der ankommt, Liebes.|Die meisten Züge saßen. Wie Briefe, die ankommen, Liebes.} #sprecher:dot #stimmung:laechelt
Mira wartet auf ihren Clubkampf. Aber vorher noch etwas anderes. #sprecher:dot #stimmung:nachdenklich
-> dot

// Revanche um eine bessere Nadel, die keine bessere Nadel brachte (Spieler-Durchlauf mit schwachem
// Spieler, 19.11.2026): Vorher folgte nur ein Alltagssatz, jetzt geht mira auf den Ausgang ein.
// Abgebrochen: keine Reaktion, weiter wie sonst.
=== mira_nach_revanche ===
~ revancheDesertSprings = false
{
- ausgangDesertSpringsClubkampf == "sieg":
    Gewonnen. Aber keine bessere Nadel – ha! #sprecher:mira #stimmung:laechelt
- ausgangDesertSpringsClubkampf == "remis":
    Remis. Langweilig – deine Nadel bleibt. #sprecher:mira #stimmung:neutral
- ausgangDesertSpringsClubkampf == "niederlage":
    Ich hab gewonnen! Deine Nadel darfst du behalten. #sprecher:mira #stimmung:laechelt
- else:
    -> mira
}
+ {nadelDesertSprings < 3} [„Noch einmal.“]
    ~ revancheDesertSprings = true
    ~ atmeInDieserPartie = false
    ~ beginnePartie("desertSprings.clubkampf")
    -> END
+ [„Nicht jetzt.“]
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt mira zu manchen Stunden
// woanders hin (Bank vor der Garage);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== mira_unterwegs ===
{
- tageszeit == "tag":
    Mira steht vor dem Diner und isst Pommes aus einer Papiertüte, eine nach der anderen, ohne hinzusehen. #sprecher:erzaehler
    Mittag. Ich denke beim Essen. #sprecher:mira #stimmung:neutral
- else:
    Mira sitzt auf der Bank am Bahnsteig, die Knie hochgezogen, und dreht einen Stein in der Hand. #sprecher:erzaehler
    Nicht jetzt. Ich denke. #sprecher:mira #stimmung:neutral
}
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt tomas zu manchen Stunden
// woanders hin (Bank vor der Garage);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== tomas_unterwegs ===
{
- tageszeit == "morgen":
    Tomás steht in der Tankstelle am Kaffeeautomaten und wartet, bis der Becher voll ist. #sprecher:erzaehler
    Ohne Kaffee springt hier gar nichts an. Ab sieben bin ich in der Garage. #sprecher:tomas #stimmung:laechelt
- tageszeit == "tag":
    Tomás steht vor dem Diner und isst einen Burger aus der Hand, Öl an den Fingern. #sprecher:erzaehler
    Mittag. Um eins geht die Garage wieder auf. #sprecher:tomas #stimmung:laechelt
- else:
    Tomás sitzt auf der Bank am Bahnsteig und wischt sich Öl von den Händen, mit einem Lappen, der öliger ist als die Hände. #sprecher:erzaehler
    Feierabend. Die Motoren kühlen ab, ich auch. #sprecher:tomas #stimmung:laechelt
}
-> END

// Pflichtpartie nach der Reihe (Wunsch des Autors 14.12.2026): Tomás muss geschlagen werden, bevor
// der Clubchef spielt (quests.json, Ausgang nur Sieg). Rückmeldung in clubpartien.tomas_partie_danach.
=== tomas_partie ===
{ausgangDesertSpringsTomasPartie == "": Matt nach dem Opfer, das kannst du jetzt. Mal sehen, ob du es in einer echten Partie findest.|Noch eine? Ich verteidige mich wieder bis zum Schluss.} #sprecher:tomas #stimmung:laechelt
+ [Hinsetzen und spielen]
    ~ beginnePartie("desertSprings.tomasPartie")
    -> END
+ [„Später.“]
    -> END

// Pflichtpartie nach der Reihe (Wunsch des Autors 14.12.2026): Dot muss geschlagen werden, bevor
// der Clubchef spielt (quests.json, Ausgang nur Sieg). Rückmeldung in clubpartien.dot_partie_danach.
=== dot_partie ===
{ausgangDesertSpringsDotPartie == "": Doppelschach und Abzug, schön. Jetzt spielen wir richtig. Ich bin langsam, aber gründlich.|Noch eine? Setz dich, ich hab Tee.} #sprecher:dot #stimmung:laechelt
+ [Hinsetzen und spielen]
    ~ beginnePartie("desertSprings.dotPartie")
    -> END
+ [„Später.“]
    -> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== dot_unterwegs ===
{
- tageszeit == "morgen":
    {dotGetroffen:Dot|Eine alte Dame mit Lockenwicklern} steht an der Haltestelle, einen Stapel Briefe in der Hand, und sieht die Straße hinunter. #sprecher:erzaehler
    Der Bus nimmt die Post mit, Liebes. Ab acht bin ich in der Garage. #sprecher:dot #stimmung:laechelt
- tageszeit == "tag":
    {dotGetroffen:Dot|Eine alte Dame mit Lockenwicklern} steht in der Tankstelle am Zeitungsregal und liest die Schachecke, ohne die Zeitung zu kaufen. #sprecher:erzaehler
    Mittag. Gleich bin ich wieder in der Garage, Liebes. #sprecher:dot #stimmung:laechelt
- else:
    {dotGetroffen:Dot|Eine alte Dame mit Lockenwicklern} steht beim Motel und sieht in den Abendhimmel. #sprecher:erzaehler
    Abends schreibe ich keine Züge, Liebes. Abends denke ich sie. Morgen früh in der Garage. #sprecher:dot #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_dot ===
Beim ersten Mal lasse ich meinen König bummeln, Liebes. Es zählt nicht, es ist zum Lernen. #sprecher:dot #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreKoenigsrennenOffen = false
    ~ beginneLehrpartie("desertSprings.koenigsrennen")
    -> END
+ [„Gleich richtig.“]
    ~ lehreKoenigsrennenOffen = false
    ~ beginnePartie("desertSprings.koenigsrennen")
    -> END

=== lehre_dot_danach ===
{lehrpartieAusgang:
- "sieg": Oben bist du. Jetzt kennst du den Weg, Liebes. #sprecher:dot #stimmung:froh
- "remis": Unentschieden. Und ich habe gebummelt, ehrlich. #sprecher:dot #stimmung:laechelt
- "abgebrochen":
    ~ lehreKoenigsrennenOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:dot #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Schon müde, Liebes? Mein König war gerade erst losgelaufen.|Ach je. Dabei habe ich so gebummelt.} #sprecher:dot #stimmung:nachdenklich
}
Bereit für eine, die zählt? #sprecher:dot #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("desertSprings.koenigsrennen")
    -> END
+ [„Nicht jetzt.“]
    -> END
