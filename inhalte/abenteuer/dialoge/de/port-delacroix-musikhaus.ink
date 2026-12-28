// Ort: Altes Musikhaus am Kai, Port Delacroix (Akt 3): erst Ruine, nach dem Wiederaufbau der neue
// Clubraum (Story-Bibel 19.4). Gegenstand: das Schild.
//
// Szene der Bibel (Abschnitt 20): 70 Das Schild (Quest portDelacroix.wiederaufbau, Besuch 3 von 3,
// frühestens nach Desert Springs). Einstiege wie in orte.json: schild, zettel_tuer, blaeser (Akt 4, L1 Schach960:
// die Bläserin Mabel spielt drei Sets mit steigender Stärke, Begegnungen
// portDelacroix.schach960Set1 bis Set3, Nebenquest portDelacroix.schach960, Fund setliste960).
// Ein Set dauert ein Stück der Band: Set 1 und 2 mit Uhr 10 + 5, die Jam-Session 5 + 3 (Balance,
// 15.11.2026: ohne Uhr waren es drei Mal 25 Minuten Schach am Stück).
// Beim Aufhängen gibt es den Fund „Erstes Brett im neuen Musikhaus“ (gibFund). Variablen: nadelDesertSprings setzt die Hülle (R42), simultanGedankt die Turnhalle,
// musikhausOffen setzt diese Datei.

EXTERNAL gibFund(kennung)
EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreSchach960Offen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR wetter = ""
VAR tageszeit = "tag"
VAR set1GelobtGesehen = false
VAR ambroseSprichtWieder = false
VAR simultanGedankt = false
VAR nadelDesertSprings = 0
VAR musikhausOffen = false
VAR held = "Du"
VAR blaeserGetroffen = false
VAR setlisteGeschenkt = false
VAR varianteSchach960Gelernt = false
VAR ausgangPortDelacroixSchach960Set1 = ""
VAR ausgangPortDelacroixSchach960Set2 = ""
VAR ausgangPortDelacroixSchach960Set3 = ""
VAR angesehenLochImDach = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true

=== schild ===
{
- musikhausOffen: -> schild_offen
- simultanGedankt and nadelDesertSprings > 0: -> schild_aufhaengen
- simultanGedankt: -> schild_baustelle
- else: -> schild_ruine
}

=== schild_ruine ===
Durch das Loch im Dach tropft es. Zwischen den Brettern am Boden liegt das Schild vom Eingang, die Buchstaben halb abgeblättert. #sprecher:erzaehler
„Maison de Musique. Club d'Échecs, depuis 1889.“ Daneben steht noch das Wasser vom Sturm. #sprecher:erzaehler
-> END

=== schild_baustelle ===
Handwerker decken das Dach. Das Schild lehnt noch an der Wand und wartet. #sprecher:erzaehler
-> END

// Befund 14 des Autors (10.12.2026): Der Zettel lag mitten im Raum; er hängt jetzt außen am Bauzaun
// neben dem Eingang (Auslöser zettelMusikhaus auf portDelacroix.aussen, Umweg in Quest wiederaufbau).
=== zettel_tuer ===
Am Bauzaun neben dem Eingang klebt ein Zettel in Miss Odiles Handschrift. #sprecher:erzaehler
// Befund des Autors (25.12.2026, IMG_3078): Der Aushang hängt öffentlich und spricht niemanden persönlich
// an; die Wüste denkt sich der Held dazu (Odile hat sie beim Simultan genannt, simultanGedankt).
„Musikhaus geschlossen, das Dach wird gedeckt. Wir öffnen wieder, sobald es dicht ist, in ein paar Wochen. O.“ #sprecher:erzaehler
{ambroseSprichtWieder and not abschiedGesehen:
    Bis dahin sind wir aus der Wüste zurück. #sprecher:ambrose #stimmung:laechelt
- else:
    Bis dahin bist du aus der Wüste zurück. #sprecher:erzaehler
}
Oben auf dem Dach hämmern die Handwerker. #sprecher:erzaehler
-> END

=== schild_aufhaengen ===
Das Dach ist neu. Im Saal stehen Tische, auf jedem eines der Bretter aus der Stadt. #sprecher:erzaehler
In der Ecke glänzt Henris Klavier. An der Wand hängen wieder Instrumente, Gitarren und eine Geige, die Kisten sind ausgepackt. #sprecher:erzaehler
// Befund des Autors (12.12.2026): Tür, Leiter und „Jemand“ waren auf der Karte nicht zu sehen. Schild und
// Trittleiter stehen jetzt an der Nordwand (port-delacroix-musikhaus-neu.json), die vier kommen aus dem Saal.
Das Schild lehnt an der Nordwand, daneben steht eine Trittleiter. Miss Odile, Remy, Lou und Henri stellen sich zu dir. #sprecher:erzaehler #gehe:odile>held;remy>held;lou>held;henri>held
Remy hält die Leiter. Du steigst hinauf und hängst das Schild an die Wand: „Maison de Musique. Club d'Échecs, depuis 1889.“ #sprecher:erzaehler #pause
Remy spielt drei Töne auf der Trompete. Alle klatschen. #sprecher:erzaehler
Seit 1889. Und wieder. #sprecher:odile #stimmung:froh
// Plausibilität Nebenquests (11.12.2026): Das erste Brett hat einen Geber und einen Grund (der Held hat die Bretter gesammelt).
Miss Odile nimmt das Brett vom ersten Tisch und gibt es dir. #sprecher:erzaehler
Du hast die Bretter gesammelt. Das erste gehört dir. #sprecher:odile #stimmung:laechelt
~ gibFund("erstesBrettMusikhaus")
{not abschiedGesehen:
    Mein Vater hat für dieses Haus Klaviere gestimmt. Jetzt spielt hier wieder jemand. #sprecher:ambrose #stimmung:froh
}
// Befund des Autors (27.12.2026): Das Schild blieb am Boden liegen. Die Variable steht jetzt am Ende, damit sich
// die Karte gleich nach dem Gespräch neu aufstellt und das Schild an der Wand hängt.
~ musikhausOffen = true
-> END

=== schild_offen ===
{~An der Nordwand hängt das Schild. Im Saal klappern Figuren, Remy spielt leise Trompete dazu.|Lou räumt das Regal an der Wand ein. Remy übt zwischen den Tischen.|Miss Odile singt beim Aufräumen. Im Takt der Figuren.} #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Die Bläserin (Akt 4, L1)

=== blaeser ===
{not amplatz: -> blaeser_unterwegs}
{
- not musikhausOffen:
    // Plausibilität Nebenquests (11.12.2026): Mabel steht draußen auf der Straße (Szene port-delacroix-aussen), nicht in der Ruine.
    {simultanGedankt and nadelDesertSprings > 0:
        // Befund des Autors (27.12.2026): Sobald der Saal fertig ist, steht auch außen das hergerichtete Haus ohne Bauzaun
        // (Fassung port-delacroix-aussen-musikhaus-neu.json); das Schild fehlt noch, bis der Held es aufhängt.
        Vor dem frisch gestrichenen Musikhaus übt eine Bläserin, ihr Notenpult ist verbeult. Drinnen fehlt noch das Schild; Schach gibt es erst, wenn das Musikhaus wieder offen ist. #sprecher:erzaehler
    - else:
        Vor dem Bauzaun übt eine Bläserin, ihr Notenpult ist verbeult. Drinnen wird noch gebaut; Schach gibt es erst, wenn das Musikhaus wieder offen ist. #sprecher:erzaehler
    }
    // Frühe Varianten (Wunsch des Autors, 12.12.2026): Die Variante hat schon vor der Eröffnung einen Namen.
    Wir spielen dann Schach960. Die Figuren stehen jedes Mal anders, wie ein neues Stück. Komm wieder, wenn wir aufmachen. #sprecher:blaeser #stimmung:froh #brett:schach960
    -> END
- not blaeserGetroffen: -> blaeser_regel
- not (ausgangPortDelacroixSchach960Set1 == "sieg" or ausgangPortDelacroixSchach960Set1 == "remis"): -> blaeser_set1
- not (ausgangPortDelacroixSchach960Set2 == "sieg" or ausgangPortDelacroixSchach960Set2 == "remis"): -> blaeser_set2
- not (ausgangPortDelacroixSchach960Set3 == "sieg" or ausgangPortDelacroixSchach960Set3 == "remis"): -> blaeser_set3
- not setlisteGeschenkt: -> blaeser_setliste
- else: -> blaeser_alltag
}

=== blaeser_regel ===
~ blaeserGetroffen = true
{not varianteSchach960Gelernt:
    ~ lehreSchach960Offen = true
}
~ varianteSchach960Gelernt = true
Eine Bläserin putzt ihre Posaune und lacht dich an. #sprecher:erzaehler
Mabel. Posaune, zweite Reihe, und dienstags Schach. #sprecher:blaeser #stimmung:froh
Bei uns stehen die Figuren jedes Mal anders. #sprecher:blaeser #stimmung:froh
Wir spielen nie zweimal dasselbe Stück. Warum sollten wir zweimal dieselbe Eröffnung spielen? #sprecher:blaeser #stimmung:laechelt
Wir nennen es Schach960. Die Grundreihe wird gemischt, die Läufer stehen auf verschiedenen Farben, der König irgendwo zwischen den Türmen. #sprecher:blaeser #stimmung:laechelt #brett:schach960
* [„Und die Rochade?“]
- Rochiert wird wie immer: König und Turm landen auf denselben Feldern wie im normalen Schach. #sprecher:blaeser #stimmung:neutral
Zum Rochieren fasst du erst den König an und dann deinen eigenen Turm. #sprecher:blaeser #stimmung:neutral
{not abschiedGesehen:
    Hier hilft dir nichts Auswendiggelerntes, {held}. Sieh hin, was dasteht. #sprecher:ambrose #stimmung:nachdenklich
    Als Kind hätte ich das Unsinn gefunden. Mein Vater baute Klaviere, und bei mir sollte jede Figur an ihrem Platz stehen. #sprecher:ambrose #stimmung:lacht
    Jetzt lerne ich es eben. Fast zweihundert Jahre zu spät, aber in der richtigen Stadt. #sprecher:ambrose #stimmung:friedlich
}
-> blaeser_set1

=== blaeser_set1 ===
Erstes Set. Ich würfle die Grundreihe aus, du suchst dir einen Plan – locker, zum Warmspielen. #sprecher:blaeser #stimmung:laechelt
Ein Set dauert ein Stück. Zehn Minuten auf der Uhr für jeden, fünf Sekunden dazu für jeden Zug. #sprecher:blaeser #stimmung:lacht
Dann spielt die Band das nächste. #sprecher:blaeser #stimmung:lacht
+ [„Spielen wir.“]
    {lehreSchach960Offen: -> lehre_mabel}
    ~ beginnePartie("portDelacroix.schach960Set1")
    -> END
+ [„Nicht jetzt.“]
    Drinnen spielt die Band bis Mitternacht. Ich übe hier draußen, bis ich dran bin. #sprecher:blaeser #stimmung:lacht
    -> END

=== blaeser_set2 ===
// Lektorat 20.11.2026: Das Lob nur einmal, nicht nach jedem „Nicht jetzt.“ wieder.
{ausgangPortDelacroixSchach960Set1 == "sieg" and not set1GelobtGesehen:
    ~ set1GelobtGesehen = true
    Nicht schlecht! Du hast nicht gesucht, was du kennst. #sprecher:blaeser #stimmung:laechelt
    Du hast gespielt, was da stand. #sprecher:blaeser #stimmung:laechelt
}
Zweites Set. Jetzt spiele ich mit, nicht nur zum Warmwerden. #sprecher:blaeser #stimmung:laechelt
+ [„Gern.“]
    ~ beginnePartie("portDelacroix.schach960Set2")
    -> END
+ [„Nicht jetzt.“]
    -> END

=== blaeser_set3 ===
Letztes Set, die Jam-Session. Drinnen spielt die ganze Band, und ich spiele, so gut ich kann. #sprecher:blaeser #stimmung:laechelt
Und schneller. Fünf Minuten, drei Sekunden je Zug. #sprecher:blaeser #stimmung:lacht
Eine Jam-Session wartet auf niemanden. #sprecher:blaeser #stimmung:lacht
{not abschiedGesehen:
    Sie wird schneller und mutiger. Lass dich nicht mitreißen. #sprecher:ambrose #stimmung:nachdenklich
}
+ [„Ich bin bereit.“]
    ~ beginnePartie("portDelacroix.schach960Set3")
    -> END
+ [„Nicht jetzt.“]
    Jam-Sessions fangen sowieso immer zu spät an. #sprecher:blaeser #stimmung:lacht
    -> END

=== blaeser_setliste ===
~ setlisteGeschenkt = true
Die Band spielt einen Tusch. Mabel hebt die Posaune wie einen Pokal. #sprecher:erzaehler
Drei Sets, und du hast nie nach der Eröffnung gefragt. Hier, unsere Setliste. #sprecher:blaeser #stimmung:froh
Sie gibt dir ein zerknittertes Blatt: neben jedem Lied eine Nummer zwischen 0 und 959, die Startstellung des Abends. #sprecher:erzaehler
~ gibFund("setliste960")
{not abschiedGesehen:
    In meiner Stadt, mit gemischten Figuren und einer Posaune. Ich hätte nie gedacht, dass mir das gefällt. #sprecher:ambrose #stimmung:froh
}
-> blaeser_alltag

=== blaeser_alltag ===
{~Heute steht der König auf b1, gestern auf g1. Wer weiß, wo er morgen steht.|Auswendig lernen ist wie Noten ablesen. Schön, aber noch keine Musik.|Remy will Schach960 mit der Trompete ansagen. Ich hab Nein gesagt.} #sprecher:blaeser #stimmung:laechelt
+ [„Noch ein Set?“]
    Immer. #sprecher:blaeser #stimmung:laechelt
    ~ beginnePartie("portDelacroix.schach960Set3")
    -> END
+ [„Bis bald, Mabel.“]
    -> END

// ---------------------------------------------------------------- Ansehen (Runde 6)

=== loch_im_dach ===
{musikhausOffen:
    Das Dach ist geflickt. Wo das Loch war, ist jetzt ein Fenster, und die Sonne fällt aufs Klavier. #sprecher:erzaehler
    -> END
}
{angesehenLochImDach:
    {tageszeit == "nacht" or tageszeit == "abend" or wetter == "regen":Durch das Loch im Dach sieht man dunklen Himmel über den nassen Dielen.|Durch das Loch im Dach fällt Licht auf die nassen Dielen.} #sprecher:erzaehler
    -> END
}
~ angesehenLochImDach = true
Über dir ein Loch im Dach, so groß wie ein Tisch. {tageszeit == "nacht" or tageszeit == "abend" or wetter == "regen":Durch das Loch sieht man dunklen Himmel. Es tropft in eine Pfütze auf den Dielen.|Ein Lichtstreifen fällt auf die Dielen, mitten in eine Pfütze.} #sprecher:erzaehler
{ambroseSprichtWieder and not abschiedGesehen: Früher hat hier jemand Trompete gespielt, bis die Fenster zitterten. Jetzt zittert nur das Wasser. #sprecher:ambrose #stimmung:fern}
-> END

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== set1_danach ===
{lehrpartieGespielt: -> lehre_mabel_danach}
{ausgangPortDelacroixSchach960Set1:
- "sieg": -> blaeser
- "remis":
    Remis. Drinnen spielt die Band einfach weiter. #sprecher:blaeser #stimmung:laechelt
    -> blaeser
- else:
    Das Set geht an mich. Die Band spielt trotzdem weiter. #sprecher:blaeser #stimmung:lacht
    Noch einmal? Ich würfle dir eine neue Grundreihe. #sprecher:blaeser #stimmung:laechelt
    -> set1_nochmal
}
-> END

// Die Frage braucht eine Antwort (vorher endete das Gespräch ohne Wahl; Lektorat mittel-1).
=== set1_nochmal ===
+ [„Noch einmal.“]
    ~ beginnePartie("portDelacroix.schach960Set1")
    -> END
+ [„Nicht jetzt.“]
    Drinnen spielt die Band bis Mitternacht. Ich übe hier draußen, bis ich dran bin. #sprecher:blaeser #stimmung:lacht
    -> END

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== set2_danach ===
{ausgangPortDelacroixSchach960Set2:
- "sieg":
    Zweites Set an dich! Die Band spielt einen Tusch, nur für dich. #sprecher:blaeser #stimmung:froh
    -> blaeser
- "remis":
    Remis. Drinnen spielt die Band einfach weiter. #sprecher:blaeser #stimmung:laechelt
    -> blaeser
- else:
    Das Set geht an mich. Die Band spielt trotzdem weiter. #sprecher:blaeser #stimmung:lacht
    Noch einmal? Ich würfle dir eine neue Grundreihe. #sprecher:blaeser #stimmung:laechelt
    -> set2_nochmal
}
-> END

// Die Frage braucht eine Antwort (vorher endete das Gespräch ohne Wahl; Lektorat mittel-1).
=== set2_nochmal ===
+ [„Noch einmal.“]
    ~ beginnePartie("portDelacroix.schach960Set2")
    -> END
+ [„Nicht jetzt.“]
    Drinnen spielt die Band bis Mitternacht. Ich übe hier draußen, bis ich dran bin. #sprecher:blaeser #stimmung:lacht
    -> END

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== set3_danach ===
{ausgangPortDelacroixSchach960Set3:
- "sieg": -> blaeser
- "remis":
    Remis. Drinnen spielt die Band einfach weiter. #sprecher:blaeser #stimmung:laechelt
    -> blaeser
- else:
    Das Set geht an mich. Die Band spielt trotzdem weiter. #sprecher:blaeser #stimmung:lacht
    Noch einmal? Ich würfle dir eine neue Grundreihe. #sprecher:blaeser #stimmung:laechelt
    -> set3_nochmal
}
-> END

// Die Frage braucht eine Antwort (vorher endete das Gespräch ohne Wahl; Lektorat mittel-1).
=== set3_nochmal ===
+ [„Noch einmal.“]
    ~ beginnePartie("portDelacroix.schach960Set3")
    -> END
+ [„Nicht jetzt.“]
    Drinnen spielt die Band bis Mitternacht. Ich übe hier draußen, bis ich dran bin. #sprecher:blaeser #stimmung:lacht
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt blaeser zu manchen Stunden
// woanders hin (Bank in der Turnhalle);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== blaeser_unterwegs ===
{
- tageszeit == "morgen":
    Die Bläserin steht unter einer Laterne und bläst sich warm, ganz leise, ohne Ton. #sprecher:erzaehler
    Morgens nur Luft. Die Töne kommen später. #sprecher:blaeser #stimmung:lacht
- tageszeit == "tag":
    Die Bläserin steht im Kaffeeladen, die Posaune im Kasten neben sich, und isst ein Croissant. #sprecher:erzaehler
    Mittag. Mit vollem Mund spielt keiner Posaune. #sprecher:blaeser #stimmung:lacht
- tageszeit == "abend":
    Die Bläserin sitzt in der Turnhalle auf der Bank, die Posaune quer über den Knien, und sieht den Kindern zu, die um die Bretter rennen. #sprecher:erzaehler
    Üben darf ich hier nicht, sagt Miss Odile. Also höre ich zu. Ist auch Musik. #sprecher:blaeser #stimmung:lacht
- else:
    Die Bläserin sitzt in der Turnhalle auf der Bank, die Posaune quer über den Knien. Die Halle ist dunkel und still. #sprecher:erzaehler
    Nachts übe ich im Kopf. Da schimpft keiner. #sprecher:blaeser #stimmung:lacht
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_mabel ===
Vor dem ersten Set gibt es einen Soundcheck. Ich spiele schief, und er zählt nicht. #sprecher:blaeser #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreSchach960Offen = false
    ~ beginneLehrpartie("portDelacroix.schach960Set1")
    -> END
+ [„Gleich richtig.“]
    ~ lehreSchach960Offen = false
    ~ beginnePartie("portDelacroix.schach960Set1")
    -> END

=== lehre_mabel_danach ===
{lehrpartieAusgang:
- "sieg": Der Ton sitzt! Soundcheck bestanden. #sprecher:blaeser #stimmung:froh
- "remis": Remis im Soundcheck. Wir klingen schon ähnlich. #sprecher:blaeser #stimmung:laechelt
- "abgebrochen":
    ~ lehreSchach960Offen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:blaeser #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Soundcheck abgebrochen. Das passiert jeder Band.|Schief gespielt und trotzdem getroffen. Schau zuerst, wo dein König sicher steht.} #sprecher:blaeser #stimmung:nachdenklich
}
Bereit für eine, die zählt? #sprecher:blaeser #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("portDelacroix.schach960Set1")
    -> END
+ [„Nicht jetzt.“]
    -> END
