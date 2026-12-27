// Weg 8 von Summit City nach Crossroads: Karten „Geysirbecken“ und „Prärie“ (Akt 4, Szene 92 der
// Story-Bibel, Abschnitt 29; Landschaften L4 Atomschach und L6 Entenschach, Weltbeschreibung 5.11).
//
// Stationen (W4): Rangerin Bell am Geysir (Atomschach; Buchbezug Kapitel 1, Zählen von
// Angreifern und Verteidigern), Sturmjäger Ray Castillo, Tomás' Onkel, im Sturmkeller
// (Entenschach), Rätseltafel „vorher zählen“ (Runde wegSummitCrossroads.tafel, Quest
// wegSummitCrossroads.tafelGeysir), Fund Bisonhaar, Bisons auf dem Steg.
// Einstiege wie in orte.json: bell, ray, zurueck_summit, tafel, fund_bisonhaar, bisons,
// sturmkeller. Die Ankunft in Crossroads erzählt crossroads-aussen.ankunft_zu_fuss.
//
// Varianten: Atomschach ist spielbar (wegSummitCrossroads.atomschach, seit 26.11.2026). Entenschach
// spielt Ray im Sturmkeller (Begegnung wegSummitCrossroads.entenschach, Variante „ente“, Quest
// wegSummitCrossroads.entenschach, Fund holzente; Auftrag des Hauptchats 26.11.2026).
// Variablen: wegSummitCrossroadsTafelBestanden setzt die Hülle (R42); die übrigen setzt diese
// Datei. Das Bisonhaar kommt über gibFund; Ink merkt es sich selbst (bisonhaarGefunden).

EXTERNAL beginneAufgaben(runde)
EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL gibFund(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreAtomschachOffen = false
VAR lehreEntenschachOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
// Plausibilität Nebenquests (11.12.2026): Ray sitzt abends und nachts am Geysir (Tagesablauf); der Sturm kommt einmal.
VAR arenaGesehen = false
VAR sturmErlebt = false
VAR tageszeit = "tag"
VAR held = "Du"
VAR buchseiten = 0
VAR finchFiguren = 0
VAR spurenPM = 0
VAR wegSummitCrossroadsTafelBestanden = false
VAR bellGetroffen = false
VAR rayCastilloGetroffen = false
VAR varianteAtomschachGelernt = false
// Aus cedar-creek-bibliothek.ink (27.12.2026): Dex hat es {held} schon in Akt 1 beigebracht.
VAR atomVonDex = false
VAR geysirSinterGegeben = false
VAR ausgangWegSummitCrossroadsAtomschach = ""
VAR endeWegSummitCrossroadsAtomschach = ""
VAR varianteEntenschachGelernt = false
VAR ausgangWegSummitCrossroadsEntenschach = ""
VAR holzenteGeschenkt = false
VAR bisonhaarGefunden = false
VAR bisonsGewartet = false
VAR wegSummitCrossroadsGeysirblitzBestanden = false
VAR geysirblitzGesehen = false
VAR geysirblitzBelohnt = false
VAR spurPM5Gefunden = false
VAR finchBauerDGefunden = false
VAR seite09Gefunden = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Bell stellt sich beim ersten Auftritt vor, wo immer der ist (Lektorat Akt 4, Frage 4).
VAR bellVorgestellt = false
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegSummitCrossroadsTafelVersucht = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true

// ---------------------------------------------------------------- Rangerin Bell und das Atomschach

=== bell ===
{not amplatz: -> bell_unterwegs}
{bellGetroffen: -> bell_alltag}
~ bellGetroffen = true
Zwischen den dampfenden Becken steht {bellVorgestellt:Bell|eine Rangerin} mit breitem Hut und sieht auf die Uhr. #sprecher:erzaehler
{not bellVorgestellt:Bell. Rangerin. }In sechs Minuten bricht der große Geysir aus. Bis dahin: Willst du was Verrücktes sehen? #sprecher:bell #stimmung:froh
~ bellVorgestellt = true
-> bell_regel_erstmals

// Die Regel allein (als Tunnel): Beim Nachfragen kommt nur sie, ohne Ambrose und Vorführung
// (Lesefassung 18.11.2026: Sonst lief bei jeder Nachfrage der ganze Auftakt noch einmal).
=== bell_regel ===
{not varianteAtomschachGelernt:
    ~ lehreAtomschachOffen = true
}
~ varianteAtomschachGelernt = true
Atomschach. Wer schlägt, löst eine Explosion aus: Die schlagende Figur und alle Figuren rund um das Feld fliegen vom Brett, eigene auch, nur Bauern nicht. #sprecher:bell #stimmung:laechelt
Also zählst du vorher. Wer greift an, wer verteidigt, was fliegt mit in die Luft. #sprecher:bell #stimmung:nachdenklich
->->

// Frühe Varianten (12.12.2026): Wer Atomschach schon bei Theo gelernt hat, hört die Regel nicht noch einmal.
=== bell_regel_erstmals ===
{varianteAtomschachGelernt: -> bell_kennt}
-> bell_regel ->
{not abschiedGesehen:
    Wer schlägt, ohne zu zählen, fliegt in die Luft. Eine Lehre, die ich gern früher gehabt hätte, etwa achtzehnhundertachtundfünfzig. #sprecher:ambrose #stimmung:lachtOhneSpott
    Angreifer und Verteidiger zählen, {held}. Hier zählt man nur ein paar Felder weiter. #sprecher:ambrose #stimmung:laechelt
}
-> bell_angebot

=== bell_kennt ===
{atomVonDex:
    Atomschach kennst du schon? Von Dex aus Cedar Creek? Seine Oma stand hier mit einem Notizbuch und hat jede Explosion mitgeschrieben. #sprecher:bell #stimmung:lacht
    -> bell_angebot
}
Atomschach kennst du schon? Dann hast du Theo getroffen, den Jungen aus Silicon Bay mit der Tabelle. Seine Klasse war im Frühjahr hier. #sprecher:bell #stimmung:lacht
-> bell_angebot

=== bell_angebot ===
// Atomschach wirklich spielen (Auftrag des Hauptchats, 26.11.2026; vorher nur eine Vertröstung).
Bell zieht mit der Stiefelspitze ein Brett in den Sinter. Ein Läufer schlägt auf e5, und sie wischt mit dem Fuß die halbe Mitte weg. #sprecher:erzaehler
So sieht das aus. Das Brett aus der Station hab ich dabei. Eine Partie, bevor Old Patience kommt? #sprecher:bell #stimmung:froh
+ [„Spielen wir.“]
    {lehreAtomschachOffen: -> lehre_bell}
    ~ beginnePartie("wegSummitCrossroads.atomschach")
    -> END
+ [„Ein andermal.“]
    Der Geysir wartet nicht, ich schon. #sprecher:bell #stimmung:laechelt
    -> END

=== bell_atomschach_danach ===
{lehrpartieGespielt: -> lehre_bell_danach}
{ausgangWegSummitCrossroadsAtomschach:
- "sieg":
    Bumm! Und weg ist mein König. Du hast vorher gezählt, das hab ich gesehen. #sprecher:bell #stimmung:lacht
    {not geysirSinterGegeben:
        ~ geysirSinterGegeben = true
        Sie drückt dir ein Stück weißen Sinter in die Hand. #sprecher:erzaehler
        Der ist vom Rand des Beckens. Noch warm. Für dich. #sprecher:bell #stimmung:froh
        ~ gibFund("geysirSinter")
    }
    -> bell_nochmal
- "remis":
    Unentschieden. Old Patience auch: Heute bricht sie zweimal halb aus. #sprecher:bell #stimmung:laechelt
    -> bell_nochmal
- else:
    {endeWegSummitCrossroadsAtomschach == "variante":Dein König stand neben dem falschen Feld. Ein Schlag, und alles fliegt.|Diesmal ich, und kein König ist geflogen.} #sprecher:bell #stimmung:lacht
    -> bell_nochmal
}
-> END

=== bell_nochmal ===
Noch eine? #sprecher:bell #stimmung:froh
+ [„Noch eine.“]
    ~ beginnePartie("wegSummitCrossroads.atomschach")
    -> END
+ [„Später.“]
    Ich bin bis zum Abend hier. #sprecher:bell #stimmung:laechelt
    -> END

=== bell_alltag ===
{~Der Geysir hält sich an die Uhr. Ich stelle meine danach.|Bleib auf den Stegen. Der Boden hier ist dünn wie ein Versprechen.|Die Bisons gehören hierher. Wir sind nur zu Besuch.} #sprecher:bell #stimmung:laechelt
+ [„Eine Partie Atomschach?“]
    {lehreAtomschachOffen: -> lehre_bell}
    ~ beginnePartie("wegSummitCrossroads.atomschach")
    -> END
+ [„Erklär mir das Atomschach noch einmal.“]
    -> bell_regel ->
    -> END
+ [„Bis bald, Bell.“]
    -> END

// ---------------------------------------------------------------- Ray Castillo und das Entenschach

=== ray ===
{not amplatz: -> ray_unterwegs}
{rayCastilloGetroffen: -> ray_alltag}
~ rayCastilloGetroffen = true
Am Rand der Weizenfelder steht ein verbeulter Wagen voller Antennen. Ein Mann sieht durch ein Fernglas zum Horizont. #sprecher:erzaehler
Ray Castillo. Sturmjäger. #sprecher:rayCastillo #stimmung:laechelt
Da hinten braut sich was zusammen. #sprecher:rayCastillo #stimmung:laechelt
Castillo? So heißen auch Mira und Tomás in Desert Springs. #sprecher:erzaehler
Du fragst ihn danach. #sprecher:erzaehler
Du kennst meine Nichte und meinen Neffen? Dann bist du der Grund, warum Mira am Telefon nur noch von Opfern redet. #sprecher:rayCastillo #stimmung:lacht
Wenn der Sturm kommt, gehen wir in den Keller. Und im Keller spielen wir Entenschach. #sprecher:rayCastillo #stimmung:lacht
-> ray_regel_erstmals

// Die Regel allein (als Tunnel): Beim Nachfragen kommt nur sie, ohne Ambrose und Vorführung
// (Lesefassung 18.11.2026: Sonst lief bei jeder Nachfrage der ganze Auftakt noch einmal).
=== ray_regel ===
{not varianteEntenschachGelernt:
    ~ lehreEntenschachOffen = true
}
~ varianteEntenschachGelernt = true
Nach jedem Zug setzt du eine Ente auf ein leeres Feld. Die Ente gehört keinem. #sprecher:rayCastillo #stimmung:laechelt
Keiner darf durch sie hindurch, keiner darf sie schlagen. #sprecher:rayCastillo #stimmung:laechelt
Wir nennen sie den Twister. Sie steht immer genau da, wo du hinwolltest. #sprecher:rayCastillo #stimmung:lacht
->->

=== ray_regel_erstmals ===
-> ray_regel ->
{not abschiedGesehen:
    Eine Figur, die nur im Weg steht. Ich kannte Menschen dieser Art. #sprecher:ambrose #stimmung:laechelt
    Stell die Ente dorthin, wo er hinwollte. Dann hat er zwei Gegner, dich und den Sturm. #sprecher:ambrose #stimmung:laechelt
}
-> ray_angebot

=== ray_angebot ===
{sturmErlebt:Der Wind lässt noch nicht nach. Noch eine unten im Keller?|Der Himmel wird grün. Ab in den Keller!} #sprecher:rayCastillo #stimmung:lacht
~ sturmErlebt = true
+ [„Spielen wir mit dem Twister.“]
    Unten ein Tisch, ein Brett und eine Holzente. Über euch heult der Wind. #sprecher:erzaehler
    {lehreEntenschachOffen: -> lehre_ray}
    ~ beginnePartie("wegSummitCrossroads.entenschach")
    -> END
+ [„Nicht jetzt.“]
    Der nächste Sturm kommt bestimmt. Dann sitzen wir wieder unten. #sprecher:rayCastillo #stimmung:laechelt
    -> END

=== ray_alltag ===
{~Siehst du die Wolke da? Die ist harmlos, die daneben nicht.|Grüß Mira von mir. Und sag Tomás, er soll mein Auto reparieren.|Ein Sturm ist wie ein Angriff. Man sieht ihn kommen, wenn man hinschaut.} #sprecher:rayCastillo #stimmung:laechelt
+ [„Eine Partie im Keller?“]
    -> ray_angebot
+ [„Erklär mir das Entenschach noch einmal.“]
    -> ray_regel ->
    -> ray_angebot
+ [„Bis bald, Ray.“]
    -> END

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== ray_danach ===
{lehrpartieGespielt: -> lehre_ray_danach}
{ausgangWegSummitCrossroadsEntenschach:
- "sieg":
    Du hast den Twister besser gesetzt als ich. Das schafft nicht jeder. #sprecher:rayCastillo #stimmung:froh
    -> holzente
- "remis":
    Remis. Der Sturm hat sich nicht entschieden, wir auch nicht. #sprecher:rayCastillo #stimmung:laechelt
    -> holzente
- else:
    Die Ente stand genau da, wo du hinwolltest. Hab ich doch gesagt. #sprecher:rayCastillo #stimmung:lacht
    -> nochmal
}

= holzente
{holzenteGeschenkt: -> nochmal}
~ holzenteGeschenkt = true
Ray drückt dir die Holzente in die Hand. #sprecher:erzaehler
Sie hat drei Tornados überstanden. Nimm sie mit. Ich schnitze mir eine neue. #sprecher:rayCastillo #stimmung:laechelt
~ gibFund("holzente")
-> nochmal

= nochmal
Noch eine? Der Wind legt sich so schnell nicht. #sprecher:rayCastillo #stimmung:laechelt
+ [„Noch einmal.“]
    ~ beginnePartie("wegSummitCrossroads.entenschach")
    -> END
+ [„Nicht jetzt.“]
    -> END

// ---------------------------------------------------------------- Rätseltafel

=== tafel ===
{wegSummitCrossroadsTafelBestanden:
    Auf der Tafel am Steg steht: „Gelöst. Erst zählen, dann schlagen.“ #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegSummitCrossroadsTafelVersucht: Auf der Tafel stehen noch deine Striche vom letzten Versuch. Ganz gelöst ist sie nicht. #sprecher:erzaehler}
Am Holzsteg hängt eine Tafel der Ranger: „Vorher zählen. Drei Stellungen, bevor der Geysir kommt.“ #sprecher:erzaehler
{not abschiedGesehen:
    Die Ranger fragen, was ich dich auf dem Dachboden gefragt habe. Du brauchst mich dafür nicht mehr. #sprecher:ambrose #stimmung:nachdenklich
}
+ [Die Aufgaben lösen]
    ~ beginneAufgaben("wegSummitCrossroads.tafel")
    -> END
+ [Weitergehen]
    -> END

// ---------------------------------------------------------------- Bisons und Fund

=== bisons ===
{bisonsGewartet:
    Die Bisons grasen jetzt neben dem Steg. Einer hebt den Kopf und kaut weiter. #sprecher:erzaehler
    -> END
}
Mitten auf dem Steg stehen drei Bisons. Sie sehen dich an. #sprecher:erzaehler
Sie gehen nicht weg. #sprecher:erzaehler
+ [Warten]
    ~ bisonsGewartet = true
    Du wartest. Niemand hupt. #sprecher:erzaehler #geraeusch:praerie
    {not arenaGesehen and not abschiedGesehen:Juno malt einen Bison ins Tagebuch, mit Glitzer. #sprecher:erzaehler}
    Nach vierzig Minuten trotten die Bisons zur Seite. #sprecher:erzaehler
    {not abschiedGesehen:
        Geduld. Die schwerste Figur auf jedem Brett. #sprecher:ambrose #stimmung:nachdenklich
    }
    -> END
+ [Vorsichtig vorbeigehen]
    Der größte Bison schnaubt. Du überlegst es dir anders. #sprecher:erzaehler
    -> END

=== fund_bisonhaar ===
{bisonhaarGefunden:
    Am Zaun hängt nur noch Dampf. #sprecher:erzaehler
    -> END
}
~ bisonhaarGefunden = true
Am Zaun hängt ein dickes Büschel braunes Fell. #sprecher:erzaehler
{not abschiedGesehen:
    Ein Tier, das niemandem ausweicht. Das nenne ich Haltung. #sprecher:ambrose #stimmung:laechelt
}
~ gibFund("bisonhaar")
-> END

// ---------------------------------------------------------------- Sturmkeller und Wege

=== sturmkeller ===
{varianteEntenschachGelernt:
    {tageszeit == "abend" or tageszeit == "nacht":
        Die Klappe zum Sturmkeller steht offen. Unten ist es dunkel, der Keller ist leer. Abends spielt man drüben am Geysir. #sprecher:erzaehler
        -> END
    }
    Die Klappe zum Sturmkeller steht offen. Unten ein Tisch, ein Brett und eine Holzente. #sprecher:erzaehler
    + [Hinuntersteigen und mit Ray spielen]
        -> ray_angebot
    + [Weitergehen]
        -> END
- else:
    Eine Kellerklappe mitten in der Prärie. Darauf mit Farbe: „Bei Sturm hier rein. Ray.“ #sprecher:erzaehler
    -> END
}

=== zurueck_summit ===
Der Steg führt zurück, bergauf nach Summit City. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ereignis: Der Geysirblitz
// Runde 6 (Dokument 15, 2.10): Bell und die Schulklasse aus Summit City lösen Aufgaben, bis Old
// Patience ausbricht. Bis die Uhr als Geysir gebaut ist, eine Aufgabenrunde mit sechs Endspielen
// (Kapitel 9). Quest wegSummitCrossroads.geysirblitz; Lohn Fund rangerabzeichen.

=== ereignis_geysirblitz ===
{geysirblitzBelohnt: -> geysirblitz_danach}
{wegSummitCrossroadsGeysirblitzBestanden: -> geysirblitz_ende}
{geysirblitzGesehen: -> geysirblitz_angebot}
{tageszeit == "abend" or tageszeit == "nacht":
    Die Bänke auf der Plattform sind leer. Die Sommerklasse kommt morgen früh wieder. #sprecher:erzaehler
    -> END
}
~ geysirblitzGesehen = true
// Plausibilität Nebenquests (11.12.2026): Auf den Bänken sitzt niemand; die Klasse ist bei Lehrerin und Bus (Statisten weiter oben).
Auf der Plattform am großen Geysir liegen Bretter auf den leeren Bänken; die Sommerklasse aus der Schule sammelt sich gerade bei ihrer Lehrerin. Eine Rangerin steht mit der Uhr davor. #sprecher:erzaehler
{not bellVorgestellt:
    ~ bellVorgestellt = true
    Ich bin Bell, die Rangerin hier. Du kommst genau richtig. #sprecher:bell #stimmung:froh
}
Der Geysirblitz! Old Patience bricht alle neun Minuten aus. #sprecher:bell #stimmung:froh
Bis dahin löst ihr so viele Aufgaben, wie ihr schafft. #sprecher:bell #stimmung:froh
-> geysirblitz_angebot

=== geysirblitz_angebot ===
Sechs Endspiele. Wer fertig ist, bevor das Wasser kommt, bekommt mein Abzeichen – machst du mit? #sprecher:bell #stimmung:laechelt
{not abschiedGesehen:
    Im Endspiel zählt jedes Tempo, {held}, und hier zählt die Natur mit. #sprecher:ambrose #stimmung:nachdenklich
}
+ [„Ich bin dabei.“]
    ~ beginneAufgaben("wegSummitCrossroads.geysirblitz")
    -> END
+ [„Nicht jetzt.“]
    Old Patience wartet auf niemanden. Aber sie kommt wieder. #sprecher:bell #stimmung:laechelt
    -> END

=== geysirblitz_ende ===
~ geysirblitzBelohnt = true
Hinter dir zischt es, dann steigt eine weiße Säule in den Himmel. Bell jubelt wie ein Kind. #sprecher:erzaehler
Fertig vor dem Wasser. Das schaffen nicht viele. #sprecher:bell #stimmung:froh
Bell steckt dir ein Abzeichen aus Messing an die Jacke. #sprecher:erzaehler
~ gibFund("rangerabzeichen")
-> END

=== geysirblitz_danach ===
{~Die Klasse hat gefragt, ob du nächstes Jahr wiederkommst.|Old Patience ist pünktlich. Pünktlicher als jeder Bus.|Am Infobrett hängt ein Antrag. Lies ihn, wenn du dich ärgern willst.} #sprecher:bell #stimmung:laechelt
-> END

=== geysir_ausbruch ===
{~Der Boden zittert, dann schießt Old Patience eine weiße Säule in den Himmel. Tropfen regnen auf die Stege.|Old Patience ist still. Nur ein dünner Faden Dampf steigt auf.|Das Becken um den Geysir brodelt. Gleich ist es so weit.} #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Sammelstellen im Geysirbecken

=== spur_pm5 ===
{spurPM5Gefunden:
    Am Infobrett hängt der Antrag noch. Jemand hat einen Bison daneben gemalt. #sprecher:erzaehler
    -> END
}
Am Infobrett des Rangerhäuschens hängt ein Antrag mit dem Logo von Perfect Move: „Kühlung für Rechenzentrum Summit. Entnahme von Geysirwasser.“ Quer darüber steht in roter Schrift: „Abgelehnt.“ #sprecher:erzaehler
{not bellVorgestellt:
    ~ bellVorgestellt = true
    Neben dir bleibt eine Rangerin mit breitem Hut stehen. Auf ihrem Namensschild steht „Bell“. #sprecher:erzaehler
}
Über meine Leiche. Und über die der Bisons. #sprecher:bell #stimmung:bitter
{not abschiedGesehen:
    Wer Rechenmaschinen mit Geysiren kühlen will, braucht sehr viele davon. #sprecher:ambrose #stimmung:laechelt
}
~ spurPM5Gefunden = true
~ spurenPM = spurenPM + 1
~ gibFund("spurPM5")
-> END

=== finch_bauer_d ===
{finchBauerDGefunden:
    Unter dem Steg ist nur noch warmer Sinter. #sprecher:erzaehler
    -> END
}
Am Pfosten des Stegs ist ein Fink aus Kreide gemalt. Darunter, im Schatten der Bohlen, liegt ein weißer Bauer aus Buchsbaum. #sprecher:erzaehler
Unter seinem Fuß ist ein Feld eingebrannt. #sprecher:erzaehler
~ finchBauerDGefunden = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchBauerD")
-> END

// ---------------------------------------------------------------- Prärie: Sturmkeller und Windrad

=== seite09 ===
{seite09Gefunden:
    Hier lag die Seite. Der Wind hat nichts mehr dagelassen. #sprecher:erzaehler
    -> END
}
An der Klappe des Sturmkellers hat sich ein loses Blatt verfangen. Darauf eine gezeichnete Stellung. #sprecher:erzaehler
{not abschiedGesehen:
    Der Sturm trägt alles irgendwohin. Sogar Stellungen. #sprecher:ambrose #stimmung:nachdenklich
}
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Mit Bleistift darunter: „Turmendspiele sind immer remis.“ Jemand anderes hat „fast“ dazugeschrieben. #sprecher:erzaehler #brett:fund.seite09
~ seite09Gefunden = true
~ buchseiten = buchseiten + 1
~ gibFund("seite09")
-> END

=== windrad ===
{~Das Windrad quietscht bei jeder Drehung, wie eine alte Tür.|Das Windrad steht still. Ray sagt, dann kommt der Sturm.|Unter dem Windrad liegt ein Eimer voll Wasser, frisch gepumpt.} #sprecher:erzaehler
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== geysirblitz_rueckmeldung ===
{wegSummitCrossroadsGeysirblitzBestanden: -> ereignis_geysirblitz}
Das Wasser war schneller. Kein Abzeichen diesmal. #sprecher:bell #stimmung:laechelt
Der nächste Ausbruch kommt bestimmt. Dann versuchen wir es noch einmal. #sprecher:bell #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt ray zu manchen Stunden
// woanders hin (Bank an der Infotafel am Geysirbecken);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== ray_unterwegs ===
{
- tageszeit == "tag":
    Ray Castillo steht bei der Vogelscheuche am Maisfeld und isst ein Brot, den Blick am Himmel. #sprecher:erzaehler
    Mittag. Der Sturm wartet nicht, aber er lässt sich Zeit. #sprecher:rayCastillo #stimmung:laechelt
- else:
    Ray Castillo sitzt auf einer Bank an der Infotafel, das Fernglas um den Hals, und sieht dem Dampf über dem Becken zu. #sprecher:erzaehler
    Der Horizont läuft nicht weg. Ich schau später wieder. #sprecher:rayCastillo #stimmung:laechelt
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== bell_unterwegs ===
{
- tageszeit == "tag":
    {bellVorgestellt:Bell|Eine Rangerin mit breitem Hut} steht am Rand der Prärie im Gras und isst ein Brot, die Uhr in der anderen Hand. #sprecher:erzaehler
    Mittag. Hier draußen ist es still, kein Geysir zischt. Um eins wieder bei den Becken. #sprecher:bell #stimmung:froh
- else:
    {bellVorgestellt:Bell|Eine Rangerin mit breitem Hut} steht am Rangerhäuschen und trägt etwas in ein Heft ein. #sprecher:erzaehler
    Ausbrüche aufschreiben, jeden Tag. Tagsüber bin ich bei den großen Becken. #sprecher:bell #stimmung:froh
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_bell ===
Die erste Tour ist immer eine Führung. Ich passe auf, dass du dich nicht verbrühst, und sie zählt nicht. #sprecher:bell #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreAtomschachOffen = false
    ~ beginneLehrpartie("wegSummitCrossroads.atomschach")
    -> END
+ [„Gleich richtig.“]
    ~ lehreAtomschachOffen = false
    ~ beginnePartie("wegSummitCrossroads.atomschach")
    -> END

=== lehre_bell_danach ===
{lehrpartieAusgang:
- "sieg": Führung beendet, alle Besucher heil. #sprecher:bell #stimmung:froh
- "remis": Remis. Der Geysir ist enttäuscht, ich nicht. #sprecher:bell #stimmung:laechelt
- "abgebrochen":
    ~ lehreAtomschachOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:bell #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Führung abgebrochen. Das ist erlaubt, der Geysir bricht nachher wieder aus.|Vom Steg gerutscht. Zähl vorher, was mitfliegt.} #sprecher:bell #stimmung:nachdenklich
}
Und jetzt eine richtige? #sprecher:bell #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("wegSummitCrossroads.atomschach")
    -> END
+ [„Nicht jetzt.“]
    -> END

=== lehre_ray ===
Beim ersten Mal ist es nur ein Lüftchen. Ich spiele, wie der Wind weht, und es zählt nicht. #sprecher:rayCastillo #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreEntenschachOffen = false
    ~ beginneLehrpartie("wegSummitCrossroads.entenschach")
    -> END
+ [„Gleich richtig.“]
    ~ lehreEntenschachOffen = false
    ~ beginnePartie("wegSummitCrossroads.entenschach")
    -> END

=== lehre_ray_danach ===
{lehrpartieAusgang:
- "sieg": Durchgekommen! Du hast die Ente gut geparkt. #sprecher:rayCastillo #stimmung:froh
- "remis": Remis. Die Ente ist zufrieden. #sprecher:rayCastillo #stimmung:laechelt
- "abgebrochen":
    ~ lehreEntenschachOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:rayCastillo #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Schon zurück in den Keller? Bei dem Lüftchen? Na gut.|Das Lüftchen hat dich umgeweht. Stell die Ente dorthin, wo ich hinwill.} #sprecher:rayCastillo #stimmung:nachdenklich
}
Bereit für eine, die zählt? #sprecher:rayCastillo #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("wegSummitCrossroads.entenschach")
    -> END
+ [„Nicht jetzt.“]
    -> END
