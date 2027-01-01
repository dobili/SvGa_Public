// Ort: Pavillon im Park von Riverton, Slicks Parkclub (Akt 2). Figuren: Slick, Tamsin, Ray.
//
// Szenen der Story-Bibel (Abschnitt 11): 29 Die Bildschirmtische, Teil im Pavillon
// (akt2.bildschirmtische), 32 Aufgabenreihe (Runden riverton.reiheTamsin, riverton.reiheRay),
// 34 Zuschauen im Pavillon (Quest riverton.zuschauen, Runde riverton.slickBeobachten), 36
// Clubkampf (Begegnung riverton.clubkampf), 37 Sonntagabend, erster Teil (Pavillon geräumt).
// Einstiege wie in orte.json: slick, tamsin, ray; Gegenstände gedenktafel, limonadenglas.
// Die Quest riverton.parkclub wartet auf den Knoten „slick“; deshalb steht dort vor dem
// Verzweigen eine Zeile (gemeldet wird der Knoten, in dem die erste Zeile steht).
//
// Runde 11 (13.11.2026): an den Roman zu Akt 2 angeglichen (Kapitel 18, 19, 22), Klang nach
// 21_Klangplan.md (Akt 2).
//
// Variablen: reiheTamsinBestanden, reiheRayBestanden, slickBeobachtenBestanden,
// ausgangRivertonClubkampf und nadelRiverton setzt die Hülle (R42). clubkampfRivertonBesprochen
// (Wahrheitswert) öffnet den Wohnwagen (orte.json, wenn); clubkampfRivertonNadel (Zahl) merkt
// sich die zuletzt gewürdigte Nadel, damit eine bessere Nadel noch einmal gewürdigt wird.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL reise(karte, ausloeser)

// Die Figur hat den Helden angesprochen, nicht umgekehrt (App: regeln/ansprechen.ts, 25.11.2026).
VAR serieRivertonClubkampf = 0
VAR zuegeRivertonClubkampf = 0
VAR hatKarteFingerzeig = false
VAR angesprochen = false
VAR slickNiederlageGesehen = false
VAR odumMomentGesehen = false
VAR held = "Du"
VAR rivertonMontagGesehen = false
VAR wohnwagenSonntag = false
VAR rivertonMontagErlebt = false
VAR sonntagRivertonGesehen = false
VAR slickGetroffen = false
VAR tamsinGetroffen = false
VAR rayGetroffen = false
VAR zuschauenAngeboten = false
VAR slickAbschiedGesehen = false
VAR londonNachgespraechGesehen = false
VAR reiheTamsinBestanden = false
VAR reiheRayBestanden = false
// App setzt …Fehlerfrei neben …Bestanden (S4, 11.12.2026): Lob „alles richtig“ nur ohne Fehler und Hilfe.
VAR reiheRayFehlerfrei = false
VAR slickBeobachtenBestanden = false
VAR ausgangRivertonClubkampf = ""
// Pflichtpartie gegen Ray vor dem Clubkampf (Auftrag des Autors, 14.12.2026): nach beiden
// Aufgabenreihen, gewonnen oder remis (Begegnung riverton.rayPartie, Questschritt parkclub).
VAR ausgangRivertonRayPartie = ""
VAR siegeRivertonRayPartie = 0
VAR remisRivertonRayPartie = 0
VAR nadelRiverton = 0
VAR clubkampfRivertonBesprochen = false
VAR clubkampfRivertonNadel = 0
VAR odumGedenktafelGesehen = false
VAR limonadenglasGesehen = false
VAR tamsinZettelGegeben = false
VAR tamsinEliErzaehlt = false
VAR moldeGefuehlt = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Läuft eine Revanche um eine bessere Nadel? Dann reagiert slick_nach_revanche auf den Ausgang.
VAR revancheRiverton = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
// tageszeit setzt die App beim Ansprechen (regeln/ortstreue.ts).
VAR tageszeit = "tag"
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Slick

=== slick ===
{not amplatz: -> slick_unterwegs}
// Lektorat Akt 2 (17.11.2026): Nach dem Clubkampf passen Uhren, Formulare und ein Slick, der
// nebenbei gewinnt, nicht mehr (er hat eben verloren, am Montag sind die Steintische fort).
// Lektorat 19.11.2026: Vor dem ersten Treffen fällt sein Name nicht; direkt nach dem Clubkampf
// regnet es noch, keine Limonade im Moment des Siegs.
{
- not slickGetroffen or ausgangRivertonClubkampf == "niederlage":
    Unter dem Dach riecht es nach nassem Holz und Limonade. #sprecher:erzaehler
- nadelRiverton > clubkampfRivertonNadel and not clubkampfRivertonBesprochen:
    Der Regen trommelt noch immer aufs Pavillondach. #sprecher:erzaehler
- nadelRiverton > clubkampfRivertonNadel or clubkampfRivertonBesprochen:
    Vom Fluss weht ein kühler Wind durchs Geländer. #sprecher:erzaehler
- else:
    {~Regen trommelt aufs Pavillondach, irgendwo klopft eine Schachuhr.|Slick schiebt eine Figur, ohne hinzusehen, und gewinnt trotzdem.|Unter dem Dach riecht es nach nassem Holz und Limonade.|Vom Fluss weht ein kühler Wind durchs Geländer und blättert in den Partieformularen.} #sprecher:erzaehler
}
{
- not slickGetroffen: -> slick_erstes_treffen
- nadelRiverton > clubkampfRivertonNadel: -> slick_nach_sieg
- revancheRiverton: -> slick_nach_revanche
- clubkampfRivertonBesprochen and not rivertonMontagGesehen: -> slick_einladung
- clubkampfRivertonBesprochen: -> slick_alltag
- not (reiheTamsinBestanden and reiheRayBestanden): -> slick_reihe_offen
- nadelRiverton == 0 and not rayPartieGeschafft(): -> slick_ray_partie_offen
- nadelRiverton == 0 and ausgangRivertonClubkampf == "niederlage": -> slick_nach_niederlage
- else: -> slick_clubkampf
}

=== slick_erstes_treffen ===
// Kapitel 18: Slick redet schnell und verstummt bei Mr. Odum (Stille S29: die Trompete setzt aus).
~ slickGetroffen = true
Steintische mit eingelassenen Brettern, glatt gespielt von sehr vielen Händen. #sprecher:erzaehler
{angesprochen:Einer mit Kuriertasche kommt herüber und redet schon, bevor er da ist:|Mitten im Pavillon steht einer mit Kuriertasche und redet, ohne Luft zu holen.} #sprecher:erzaehler #schwenk:slick
Zwei Angriffe, ein Zug. Das nennt man Gabel, und ich esse damit. #sprecher:slick #stimmung:froh #brett:bauerngabel.1
Schade um deinen Turm. #sprecher:slick #stimmung:froh
{angesprochen:Er grinst euch an.|Dann sieht er euch richtig an.} #sprecher:erzaehler
Kundschaft! #sprecher:slick #stimmung:lacht
Slick. Eigentlich Marcus, aber so nennt mich keiner. #sprecher:slick #stimmung:laechelt
Nicht mal meine Mutter. #sprecher:slick #stimmung:laechelt
* [„Wir sind aus Maple Falls.“]
* [Auf die Nadeln zeigen]
- Maple Falls! Zwei Nadeln, schau an. #sprecher:slick #stimmung:laechelt
Die von der Delgado und die von der alten Okafor. #sprecher:slick #stimmung:laechelt
Die Okafor hat mich mal vierzig Züge lang warten lassen. Vierzig. #sprecher:slick #stimmung:lacht
Ich bin dabei gealtert. #sprecher:slick #stimmung:lacht
Das hier ist der Parkclub. Seit 1953. Mr. Odum hat ihn gehabt, vierzig Jahre. #sprecher:slick #stimmung:nachdenklich #musik:aus
Im Frühjahr hat er ihn mir gegeben, und dann ist er … #sprecher:slick #stimmung:nachdenklich #pause:2
Na ja. Dann eben ich. #sprecher:slick #stimmung:bitter
* [„Was passiert mit dem Pavillon?“]
* [Hinaus auf die Wiese sehen]
- Der Stadtrat hat die Wiese verpachtet. Den Pavillon auch. #sprecher:slick #stimmung:bitter #musik:karte
Trainingszentrum soll das werden. #sprecher:slick #stimmung:bitter
Sie haben uns den Pavillon gelassen. Bis Sonntag. #sprecher:slick #stimmung:bitter
Sonntag ist das letzte Spiel. Wer spielt es? #sprecher:tamsin #stimmung:nachdenklich #schwenk:tamsin
Na, wer wohl. Wenn schon Schluss, dann mit Gästen. #sprecher:slick #stimmung:laechelt #schwenk:held
Vorher fragen dich Tamsin und Ray ab. #sprecher:slick #stimmung:laechelt
Ambrose steht nicht neben dir. Er steht am Rand des Pavillons, wo das Dach aufhört, und sieht hinaus auf die Tische. #sprecher:erzaehler #geist:ambrose #gehe:ambrose>24,10
-> END

=== slick_reihe_offen ===
{not reiheTamsinBestanden:
    Erst Tamsin, dann Ray. Tamsin zählt die Sekunden, Ray die Haltestellen. #sprecher:slick #stimmung:laechelt
- else:
    Tamsin hast du geschafft. Jetzt Ray. #sprecher:slick #stimmung:laechelt
    Er ist langsam, aber er erwischt jeden. #sprecher:slick #stimmung:laechelt
}
-> END

=== slick_clubkampf ===
// Kapitel 22: Sonntag, Regen auf Blech, alle sind gekommen. Slick redet nicht. Die Zeit wählt
// {held} im Spiel; die Wahl hier ist die Antwort im Gespräch (lang ist die ehrliche Fassung).
// Momente in der Partie stehen in begegnungen.json (riverton.clubkampf). Musik riverton.clubkampf.
// Gutachten K2.9: erst die Frage, dann der Sonntag.
Sonntag ist das letzte Spiel. Bist du so weit? #sprecher:slick #stimmung:nachdenklich
* [„Ich bin so weit.“]
* [„Noch nicht.“]
    Bis Sonntag ist noch Zeit. Nicht viel. #sprecher:slick #stimmung:nachdenklich
    -> END
// Spieltest Akt 2 (8.12.2026, Bündel A): Der Sonntag stellt die Uhr einmal auf den nächsten Tag,
// nach einer abgebrochenen Partie läuft der Knoten wieder, ohne noch einen Tag zu springen.
- {sonntagRivertonGesehen:
    Der Regen trommelt so laut aufs Blechdach, dass man schreien muss. #sprecher:erzaehler #musik:riverton.clubkampf #gehe:popsPavillon>14,20>nebenbei;harlanPavillon>11,20>nebenbei;albescuPavillon>15,20>nebenbei
- else:
    ~ sonntagRivertonGesehen = true
    Am Sonntag regnet es richtig. Es trommelt so laut aufs Blechdach, dass man schreien muss. #sprecher:erzaehler #musik:riverton.clubkampf #gehe:popsPavillon>14,20>nebenbei;harlanPavillon>11,20>nebenbei;albescuPavillon>15,20>nebenbei #uhr:14+1 #szenenbild:brueckeSonntagRegen
}
Trotzdem sind alle gekommen. Pops, Mr. Harlan und Mrs. Albescu stehen am Geländer, die Mäntel nass, und sehen zu. #sprecher:erzaehler #schwenk:13,20 #szenenbild:aus
Slick wartet zwischen den Steintischen und dem großen Bodenbrett. Die Kuriertasche hängt ihm noch über der Schulter, aber er rührt sie nicht an. #sprecher:erzaehler #schwenk:slick
Er redet kaum. #sprecher:erzaehler
Blitz? Drei Minuten. #sprecher:slick #stimmung:laechelt
Wie es sich gehört. #sprecher:slick #stimmung:laechelt
Eile ist sein Pferd. Steig nicht mit auf. #sprecher:ambrose #stimmung:nachdenklich
* [„Fünfundvierzig Minuten.“]
    Am Geländer murmeln Pops und Mr. Harlan. Tamsin verdreht die Augen. #sprecher:erzaehler #schwenk:harlanPavillon
    Slick grinst, schief, mit einem Mundwinkel. #sprecher:erzaehler #schwenk:slick
    Die Okafor hat dich verdorben. #sprecher:slick #stimmung:lacht
    Gut. Dann eben lang. #sprecher:slick #stimmung:laechelt
    Soll ja was davon bleiben. #sprecher:slick #stimmung:laechelt
* [„Blitz. Drei Minuten.“]
    Mutig. Oder dumm. #sprecher:slick #stimmung:froh
    Wir finden es raus. #sprecher:slick #stimmung:froh
- Er beugt sich vor, und einen Moment ist er wieder der Slick vom ersten Tag. #sprecher:erzaehler
Das hier ist der letzte Tisch mit echten Figuren. Wenn du verlierst, verlierst du gegen Riverton. #sprecher:slick #stimmung:nachdenklich
~ beginnePartie("riverton.clubkampf")
-> END

// Gutachten K2.10: Mr. Odums Satz als geführter Moment, mit der stehenden Hand (Partiemoment
// schachGegeben in begegnungen.json).
=== clubkampf_odum ===
// Lektorat 19.11.2026: Der Moment kommt einmal, nicht in jeder Revanche wieder.
{odumMomentGesehen: -> END}
~ odumMomentGesehen = true
Slicks Hand bleibt in der Luft stehen, über dem Brett. #sprecher:erzaehler #pause:2
Mr. Odum hat das immer gesagt. Marcus, du rennst nach vorn, und hinter dir brennt das Haus. #sprecher:slick #stimmung:nachdenklich
Jedes Mal. Vierzehn Jahre lang. #sprecher:slick #stimmung:nachdenklich
-> END

=== slick_nach_niederlage ===
// Trost je Versuch (24.12.2026): serieRivertonClubkampf zählt die Niederlagen in Folge (regeln/niederlagenserie.ts);
// ab der dritten schlägt Ambrose eine Karte vor (Regel R34, Punkt 5).
// Lektorat 19.11.2026: Der Applaus gehört zum Sonntag, nicht zu jedem späteren Ansprechen.
{not slickNiederlageGesehen: Am Geländer klatschen sie. Es war ihr Mann. #sprecher:erzaehler}
~ slickNiederlageGesehen = true
{
- serieRivertonClubkampf >= 3:
    Du gibst nicht auf. Das gefällt mir, auch wenn ich gewinne. #sprecher:slick #stimmung:laechelt
- zuegeRivertonClubkampf < 15:
    So schnell gewinne ich sonst nur beim Blitz. #sprecher:slick #stimmung:laechelt
- serieRivertonClubkampf == 2:
    Schon wieder ich. Ich schreib es nicht auf, ich erzähl es nur jedem. #sprecher:slick #stimmung:laechelt
- else:
    Gut gekämpft. Aber Riverton bleibt bei mir. #sprecher:slick #stimmung:laechelt
}
Noch einmal, solange es den Pavillon gibt? #sprecher:slick #stimmung:laechelt
// Ambrose nach dem verlorenen Clubkampf (schwacher Spieler im Durchlauf, 19.11.2026: vorher
// sprach nur der Clubchef). Nach dem Abschied schweigt er.
{ambroseDa():
    {
    - serieRivertonClubkampf >= 3:
        {hatKarteFingerzeig:Gegen Eile hilft eine Karte. Spiel den Fingerzeig, und sieh dir die Figur an, bevor du ziehst.|Gegen Eile hilft eine Regel. Nimm die Hand erst vom Schoß, wenn du den Zug kennst.} #sprecher:ambrose #stimmung:nachdenklich
    - zuegeRivertonClubkampf < 15:
        Das war sein Takt. Beim nächsten Mal gibst du ihn vor. #sprecher:ambrose #stimmung:nachdenklich
    - serieRivertonClubkampf == 2:
        Hast du gehört, wie viel er redet? Wer so viel redet, will nicht, dass du nachdenkst. #sprecher:ambrose #stimmung:nachdenklich
        Lass ihn reden, und denk nach. #sprecher:ambrose #stimmung:nachdenklich
    - else:
        Er spielt schnell, damit du schnell spielst. Spiel langsam, dann ist er mit seiner Eile allein. #sprecher:ambrose #stimmung:nachdenklich
    }
}
+ [„Noch einmal.“]
    ~ beginnePartie("riverton.clubkampf")
    -> END
+ [„Nicht jetzt.“]
    -> END

=== slick_nach_sieg ===
~ revancheRiverton = false
// Kapitel 22: Slick nimmt den König in die Hand; Applaus wie Regen, dann die Fanfare; die Nadel
// als grünes Achteck mit Uhr; „Lang spielen. Ich.“
~ clubkampfRivertonNadel = nadelRiverton
{clubkampfRivertonBesprochen:
    Eine bessere Nadel, unter der Brücke erspielt. Die Treppe zählt genauso. #sprecher:slick #stimmung:froh
    -> END
}
~ clubkampfRivertonBesprochen = true
{ausgangRivertonClubkampf == "remis":
    Remis. Das ist fair. #sprecher:slick #stimmung:laechelt
    Wir wussten es beide. #sprecher:slick #stimmung:laechelt
- else:
    Slick legt seinen König nicht um. Er nimmt ihn in die Hand und sieht ihn an. #sprecher:erzaehler #musik:aus #pause:2
}
Das war das letzte Spiel in diesem Pavillon. Gut, dass es ein richtiges war. #sprecher:slick #stimmung:ernst
Applaus für Maple Falls! Na los! #sprecher:slick #stimmung:lacht #klang:applaus_regen
Der Eintritt war frei, also klatscht! #sprecher:slick #stimmung:lacht
Sie klatschen. Es klingt wie noch mehr Regen. #sprecher:erzaehler #klang:fanfare.riverton
Er steckt dir die Nadel an, ein kleines Achteck aus grünem Blech mit einer Uhr darauf, und hält dich einen Moment an der Schulter. #sprecher:erzaehler
Kaum geredet. Ich. #sprecher:slick #stimmung:laechelt
Wer hätte das gedacht. #sprecher:slick #stimmung:laechelt
-> slick_einladung

=== slick_alltag ===
// Kapitel 22: Montag im Pavillon (Stille S33: nur der Konzernton, wo vorher die Uhren klopften).
// Nach dem Abschied sitzt Slick draußen am Brunnen (tagesablaeufe.json, 24.12.2026): dort gilt slick_unterwegs.
// Den Montag gibt es einmal; danach sitzt Slick auf der Treppe (Lektorat mittel-1, 19.11.2026: nach
// einer verlorenen Revanche spielte er den Montag noch einmal).
{rivertonMontagGesehen:
    Slick nickt dir zu. Die Steinplatte mit der Mulde steckt schon in seiner Kuriertasche. #sprecher:erzaehler
    Mein Wohnwagen steht unten am Fluss. Die Tür ist offen, komm rein, wenn du magst. #sprecher:slick #stimmung:laechelt
    -> slick_alltag_wahl
}
-> slick_alltag_wahl

// Befund des Autors (1.1.2027): Nach dem Sieg kam gleich die Bildfolge, und der Pavillon war umgebaut. Jetzt lädt
// Slick erst in seinen Wohnwagen ein; dort vergeht der Abend (riverton-wohnwagen.sonntag), dann kommt die Nachricht
// vom Umbau, und alle gehen zusammen hinüber. Der „Montag“ in den Variablen heißt nur noch so (alte Spielstände).
=== slick_einladung ===
Slick klappt die Schachuhren zusammen, eine nach der anderen, und stapelt sie in einen Karton. #sprecher:erzaehler #schwenk:slick
Morgen bauen die hier um. So lange sitz ich nicht hier rum. Ich hab einen Wohnwagen unten am Fluss. #sprecher:slick #stimmung:ernst
Kommt mit. Heute wird noch gespielt. #sprecher:slick #stimmung:laechelt
+ [„Wir kommen mit.“]
    Ihr lauft durch den Regen zum Fluss hinunter. Slick läuft vorneweg, die Kuriertasche über dem Kopf. #sprecher:erzaehler #schwenk:slick
    ~ wohnwagenSonntag = true
    ~ reise("riverton.wohnwagen", "wohnwagenAusgang")
    -> END
+ [„Gleich.“]
    Lass mich nicht warten. Warten kann ich nicht. #sprecher:slick #stimmung:laechelt
    -> END

=== montag ===
// Eingang des Pavillons nach dem Schnitt (orte.json `eingang`, wenn rivertonMontagGesehen und
// nicht rivertonMontagErlebt): die Bildschirmtische, Slick mit der Steinplatte. Nach einer Revanche
// öffnet die App den Dialog wieder: dann gleich zu Slick.
{rivertonMontagErlebt: -> slick}
~ rivertonMontagErlebt = true
Im Pavillon stehen Bildschirmtische. Sechs Stück, links und rechts je drei, weiß. #sprecher:erzaehler #szenenbild:aus #musik:konzern.flaeche #gehe:held>14,13>nebenbei #schwenk:4,12
Am Rand stehen Kisten von Perfect Move. #sprecher:erzaehler #schwenk:4,18
Die Steintische sind weg. #sprecher:erzaehler #pause:2 #schwenk:held
Hinter den Kisten lehnt noch eine Steinplatte, die mit der Mulde. Slick zieht sie heraus und schiebt sie in die Kuriertasche. Ohne das Reden sieht er jünger aus. #sprecher:erzaehler #schwenk:slick
Die nehm ich mit. Das merkt hier keiner. #sprecher:slick #stimmung:laechelt
* [Warten]
- Er zieht den Riemen fest. #sprecher:erzaehler #schwenk:held
Dann spielen wir eben auf der Treppe unter der alten Steinbrücke. Da hat man ein Dach. #sprecher:slick #stimmung:laechelt
Kommt noch mal mit rüber zu mir. Ich muss was einpacken. #sprecher:slick #stimmung:laechelt
-> slick_alltag_wahl

=== slick_alltag_wahl ===
+ {nadelRiverton < 3} [„Revanche um eine bessere Nadel?“]
    ~ revancheRiverton = true
    Unter der Brücke? Immer. #sprecher:slick #stimmung:laechelt
    ~ beginnePartie("riverton.clubkampf")
    -> END
+ [„Bis bald, Slick.“]
    -> END

// ---------------------------------------------------------------- Tamsin

=== tamsin ===
{
- not tamsinGetroffen: -> tamsin_erstes_treffen
- not reiheTamsinBestanden: -> tamsin_reihe
- not zuschauenAngeboten: -> tamsin_zuschauen
- not slickBeobachtenBestanden: -> tamsin_zuschauen_wieder
- else: -> tamsin_alltag
}

=== tamsin_erstes_treffen ===
~ tamsinGetroffen = true
{angesprochen:Ein Mädchen steht vom Boden auf, nimmt seine Schachuhr mit und kommt zu dir, laut weiter rückwärts zählend. Hinter ihm zieht Slick.|Am Boden, eine Schachuhr neben sich, zählt ein Mädchen laut rückwärts, während Slick zieht.} #sprecher:erzaehler
Fünf, vier, drei, zwei – Gabel! Siehst du? #sprecher:tamsin #stimmung:froh #brett:damengabel
Nicht nachdenken. Gucken – ich bin Tamsin. #sprecher:tamsin #stimmung:laechelt
-> tamsin_reihe

=== tamsin_reihe ===
Meine Aufgaben sind Springer, die auf zwei Figuren gleichzeitig zeigen. Du findest sie, bevor ich bei null bin. #sprecher:tamsin #stimmung:laechelt
+ [„Bereit.“]
    ~ beginneAufgaben("riverton.reiheTamsin")
    -> END
+ [„Gleich.“]
    Ich zähle so lange bis tausend. Rückwärts. #sprecher:tamsin #stimmung:lacht
    -> END

=== tamsin_zuschauen ===
// Kapitel 19: Zuschauen bei Slick gegen Ray; Tamsins Zettel mit Slicks Eröffnungen.
~ zuschauenAngeboten = true
// Quests verfehlen (20.11.2026): Im geräumten Pavillon (nach slickAbschiedGesehen) steht Tamsin noch,
// bis das Zuschauen bestanden ist; Slick und Ray sind fort, sie hat die Partie mitgeschrieben.
{slickAbschiedGesehen:
    Ich hab Slick und Ray mitgeschrieben, bevor die Bildschirme kamen. Die ganze Blitzpartie. #sprecher:tamsin #stimmung:froh
- else:
    Willst du was sehen? Ich hab Slick und Ray beim Blitz mitgeschrieben, Zug für Zug. #sprecher:tamsin #stimmung:laechelt
}
Achte nicht auf die Züge. Achte darauf, was Slick nicht sieht. #sprecher:tamsin #stimmung:nachdenklich
+ [„Ich schau zu.“]
    ~ beginneAufgaben("riverton.slickBeobachten")
    -> END
+ [„Nicht jetzt.“]
    {
    - slickAbschiedGesehen:
        Okay. Der Zettel bleibt in meiner Tasche. #sprecher:tamsin #stimmung:laechelt
    - clubkampfRivertonBesprochen:
        Okay. Die beiden spielen jetzt überall, wo eine Stufe frei ist. #sprecher:tamsin #stimmung:nachdenklich
    - else:
        Okay. Aber verpass es nicht. #sprecher:tamsin #stimmung:nachdenklich
        Die beiden spielen nicht mehr lange hier. #sprecher:tamsin #stimmung:nachdenklich
    }
    -> END

=== tamsin_zuschauen_wieder ===
{slickAbschiedGesehen:Der Zettel mit Slick und Ray? Willst du ihn sehen?|Mein Zettel mit Slick und Ray? Willst du ihn sehen?} #sprecher:tamsin #stimmung:laechelt
+ [„Ja.“]
    ~ beginneAufgaben("riverton.slickBeobachten")
    -> END
+ [„Nicht jetzt.“]
    -> END

=== tamsin_alltag ===
{not tamsinZettelGegeben: -> tamsin_zettel}
{nadelRiverton == 0 and not tamsinEliErzaehlt: -> tamsin_eli}
{~Fünf Minuten reichen für jede Partie. Fast jede.|Er guckt nur nach vorn. Jedes Mal!|Die Bildschirmtische zählen nicht laut mit. Langweilig.} #sprecher:tamsin #stimmung:laechelt
-> END

=== tamsin_zettel ===
~ tamsinZettelGegeben = true
// Gutachten K2.15: Die Entdeckung gehört dem Helden; Tamsin sagt nur die zwei Sätze.
Er guckt nur nach vorn. #sprecher:tamsin #stimmung:nachdenklich #pause
Nie nach hinten. #sprecher:tamsin #stimmung:nachdenklich
Sie schreibt etwas auf einen Zettel und schiebt ihn dir zu: „Schottisch. Immer. Und Evans, wenn er gut drauf ist.“ #sprecher:erzaehler
Hast du nicht von mir. #sprecher:tamsin #stimmung:laechelt
-> END

=== tamsin_eli ===
// Kapitel 19, Schluss: Eli am Bildschirmtisch in der Dämmerung.
~ tamsinEliErzaehlt = true
{tageszeit == "morgen" or tageszeit == "tag":
    // Stundenbrücke H6 (Zeitbrücken, 9.12.2026): Bis zur Dämmerung sind es Stunden. Tamsin bittet
    // {held}, mit ihr die Partien des Tages aus Slicks Heft abzuschreiben, hier im Pavillon.
    Schreibst du mit mir die Partien von heute ab? Slick wirft das Heft sonst weg, wenn es voll ist. #sprecher:tamsin #stimmung:nachdenklich
    Ihr lehnt am Geländer und schreibt Zug um Zug ab. Tamsin zählt die Sekunden mit, die Slick für jeden Zug gebraucht hat, aus dem Gedächtnis. #sprecher:erzaehler #uhr:abend
}
{londonNachgespraechGesehen:Draußen ist es längst dunkel.|Draußen wird es dunkel.} Die sechs Tische leuchten weiter, weiß und geduldig. An einem sitzt ein Junge, allein. #sprecher:erzaehler #musik:konzern.flaeche #uhr:abend
Das ist Eli. Der war früher hier. #sprecher:tamsin #stimmung:nachdenklich
Der redet nicht gern. #sprecher:tamsin #stimmung:nachdenklich
Sie zuckt die Schultern, aber sie sieht nicht weg. #sprecher:erzaehler
Der Tisch redet auch nicht. Vielleicht deshalb. #sprecher:tamsin #stimmung:nachdenklich
-> END

// ---------------------------------------------------------------- Ray

=== ray ===
{
- not rayGetroffen: -> ray_erstes_treffen
- not reiheTamsinBestanden: -> ray_erst_tamsin
- not reiheRayBestanden: -> ray_reihe
- nadelRiverton == 0 and not rayPartieGeschafft(): -> ray_partie
- else: -> ray_alltag
}

=== ray_erstes_treffen ===
~ rayGetroffen = true
{angesprochen:Ein älterer Herr in seinem besten braunen Filzhut kommt zu dir.|Ein älterer Herr in seinem besten braunen Filzhut wartet im Pavillon, als hätte er einen Fahrplan.} #sprecher:erzaehler #schwenk:ray
Ray. Dreißig Jahre Bus gefahren, sechzig Jahre hier gespielt, beides mit Fahrplan. #sprecher:ray #stimmung:laechelt
{reiheTamsinBestanden: -> ray_reihe}
-> ray_erst_tamsin

=== ray_erst_tamsin ===
Erst Tamsin, dann ich. Ein Bus fährt seine Haltestellen auch der Reihe nach an. #sprecher:ray #stimmung:laechelt
-> END

=== ray_reihe ===
// Kapitel 19: die Mulde im Stein (Neu gegenüber der Story-Bibel); kehrt in Kapitel 22 wieder.
Zwei Haltestellen, ein Bus. Der Gegner kann nur an einer aussteigen. #sprecher:ray #stimmung:laechelt
Also fährst du zu der anderen. #sprecher:ray #stimmung:laechelt
{not moldeGefuehlt: -> ray_mulde}
-> ray_reihe_wahl

=== ray_mulde ===
~ moldeGefuehlt = true
Er geht zum Steintisch und legt seine große Hand auf den Stein. #sprecher:erzaehler #gehe:ray>18,9;held>20,10
Hier hab ich neunundsechzig gegen Odum verloren. Und zweiundsiebzig. #sprecher:ray #stimmung:laechelt
Und jedes Jahr danach. Der Stein ist hier dünner als da drüben – fühl mal. #sprecher:ray #stimmung:laechelt
* [Die Hand auf den Stein legen]
* [Nicken]
    Du nickst. Dann legst du die Hand doch hin. #sprecher:erzaehler
- Es stimmt. Eine flache Mulde, wo sechzig Jahre lang Hände gelegen haben. #sprecher:erzaehler #pause:2
Eine Gabel ist ein Zug, der zwei Briefe auf einmal zustellt. #sprecher:ambrose #stimmung:laechelt
Ambrose sagt es freundlich. Aber zwischen zwei Sätzen sieht er weg, hinaus über das Geländer. #sprecher:erzaehler
-> ray_reihe_wahl

=== ray_reihe_wahl ===
+ [„Zeigen Sie es mir.“]
    ~ beginneAufgaben("riverton.reiheRay")
    -> END
+ [„Gleich.“]
    Ich warte. Ich bin das Warten gewohnt. #sprecher:ray #stimmung:laechelt
    -> END

=== ray_alltag ===
// Lektorat Akt 2 (17.11.2026): „war unsere Endhaltestelle“ und der Weg nach Ironwood erst nach dem
// letzten Spiel; vorher steht der Pavillon noch, und von Ironwood war keine Rede.
{nadelRiverton > 0:
    {~Der Pavillon war unsere Endhaltestelle. Mal sehen, wo die nächste ist.|Slick zieht zu schnell. Der Alte hat ihm das vierzehn Jahre lang gesagt.|{slickAbschiedGesehen:Wenn du nach Ironwood fährst: Der Bus hält an der Schnellstraße. Aber der Kanalweg ist schöner.|Der Bus hält an der Schnellstraße. Aber der Kanalweg ist schöner, egal wohin.}} #sprecher:ray #stimmung:nachdenklich
- else:
    Slick zieht zu schnell. Der Alte hat ihm das vierzehn Jahre lang gesagt. #sprecher:ray #stimmung:nachdenklich
}
-> END

// ---------------------------------------------------------------- Gegenstände

// Partie gegen Ray bestanden: einmal gewonnen oder remis (zählt wie bei den Clubpartien).
=== function rayPartieGeschafft() ===
~ return siegeRivertonRayPartie + remisRivertonRayPartie > 0

=== slick_ray_partie_offen ===
Die Aufgaben hast du. Aber Ray will dich erst am Brett sehen. #sprecher:slick #stimmung:laechelt #schwenk:slick
Sechzig Jahre hier. Wer gegen mich spielt, spielt vorher gegen ihn. Ist so. #sprecher:slick #stimmung:laechelt
Ray rückt seinen Filzhut zurecht und nickt dir zu. #sprecher:erzaehler #schwenk:ray
-> END

// Pflichtpartie gegen Ray (Auftrag des Autors, 14.12.2026), nach beiden Aufgabenreihen.
=== ray_partie ===
{ausgangRivertonRayPartie == "niederlage": -> ray_partie_wieder}
Ray legt seinen Hut neben das Brett, mit der Krempe nach oben. #sprecher:erzaehler #schwenk:ray
Aufgaben sind Haltestellen. Eine Partie ist die ganze Linie. #sprecher:ray #stimmung:laechelt
Ich fahre langsam. Aber ich komme immer an. #sprecher:ray #stimmung:laechelt
* [„Einsteigen.“]
    Bitte. Fahrkarten brauchen wir keine. #sprecher:ray #stimmung:laechelt
    ~ beginnePartie("riverton.rayPartie")
    -> END
* [„Gleich.“]
    Der nächste Bus kommt bestimmt. #sprecher:ray #stimmung:laechelt
    -> END

=== ray_partie_wieder ===
Noch eine Runde auf der Linie? #sprecher:ray #stimmung:laechelt
* [„Noch einmal.“]
    ~ beginnePartie("riverton.rayPartie")
    -> END
* [„Später.“]
    -> END

// Rückmeldung nach der Partie (begegnungen.json `danach`).
=== ray_partie_danach ===
{ausgangRivertonRayPartie:
- "sieg":
    Ray setzt den Hut wieder auf und tippt an die Krempe. #sprecher:erzaehler #schwenk:ray
    Endstation. Für mich. Sauber gefahren. #sprecher:ray #stimmung:froh
    Jetzt Slick. Er steht da drüben und tut so, als hätte er nicht zugesehen. #sprecher:ray #stimmung:laechelt
    -> END
- "remis":
    Remis. Wir sind beide angekommen, nur nicht beim anderen. #sprecher:ray #stimmung:laechelt
    Das reicht für Slick. Er steht da drüben und tut so, als hätte er nicht zugesehen. #sprecher:ray #stimmung:laechelt
    -> END
- "niederlage":
    Ray klopft zweimal auf den Tisch, wie an eine Bustür. #sprecher:erzaehler #schwenk:ray
    Du bist zu früh ausgestiegen. Zwei Haltestellen zu früh. #sprecher:ray #stimmung:nachdenklich
    Ich fahre die Strecke gern noch einmal. #sprecher:ray #stimmung:laechelt
    * [„Noch einmal.“]
        ~ beginnePartie("riverton.rayPartie")
        -> END
    * [„Später.“]
        -> END
- else:
    -> ray
}

=== gedenktafel ===
{odumGedenktafelGesehen:
    Das Messing glänzt an den Rändern. Dort haben viele Hände darübergestrichen. #sprecher:erzaehler
    -> END
}
~ odumGedenktafelGesehen = true
Am Geländer zum Fluss steht eine kleine Tafel unter einem Holzdach, darauf eine Messingplatte: „Für Elias Odum, der hier Generationen von Kindern das Schachspiel zeigte.“ #sprecher:erzaehler
{ambroseDa():
    Ein Lehrer, der eine Tafel bekommt. Das ist mehr, als die meisten Meister bekommen. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

=== limonadenglas ===
{limonadenglasGesehen:
    Das Glas ist voll, die Limo warm. Wer verliert, trinkt sie trotzdem. #sprecher:erzaehler
    -> END
}
~ limonadenglasGesehen = true
Auf einem Tischchen am Geländer steht ein Glas Limonade, daran kleben drei Zettel: „Slick gegen Ray“, „Tamsin gegen Slick“, „Slick gegen alle“. #sprecher:erzaehler
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden ein Satz von Ray, sonst wie bisher.
=== ray_reihe_danach ===
{not reiheRayBestanden: -> ray}
{reiheRayFehlerfrei:Jede Aufgabe gelöst. Mr. Odum hätte dir einen Dosenpokal gebaut.|Gelöst. Mr. Odum hätte dir einen Dosenpokal gebaut.} #sprecher:ray #stimmung:laechelt
{rayPartieGeschafft():Slick spielt um die Nadel. Er wartet schon auf dich.|Bevor Slick dich ans Brett lässt, spielst du gegen mich. Eine ganze Partie, mit Fahrplan.} #sprecher:ray #stimmung:nachdenklich
{not rayPartieGeschafft() and nadelRiverton == 0: -> ray_partie}
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden ein Satz von Tamsin, dann weiter wie bisher.
=== tamsin_reihe_danach ===
{not reiheTamsinBestanden: -> tamsin}
Du warst schneller als ich. Ich war erst bei dreihundertzwölf. #sprecher:tamsin #stimmung:lacht
Ray hat auch noch Aufgaben für dich. #sprecher:tamsin #stimmung:laechelt
-> tamsin

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden Tamsins Zettel (oder ein Satz, wenn er schon gegeben ist), sonst wie bisher.
=== zuschauen_danach ===
{not slickBeobachtenBestanden: -> tamsin}
{not tamsinZettelGegeben: -> tamsin_zettel}
Hast du's gesehen? Er guckt nur nach vorn. #sprecher:tamsin #stimmung:nachdenklich
-> END

// Revanche um eine bessere Nadel, die keine bessere Nadel brachte (Spieler-Durchlauf mit schwachem
// Spieler, 19.11.2026): Vorher folgte nur ein Alltagssatz, jetzt geht slick auf den Ausgang ein.
// Abgebrochen: keine Reaktion, weiter wie sonst.
=== slick_nach_revanche ===
~ revancheRiverton = false
{
- ausgangRivertonClubkampf == "sieg":
    Sieg, aber keine bessere Nadel. Unter der Brücke zählt trotzdem jeder Sieg. #sprecher:slick #stimmung:laechelt
- ausgangRivertonClubkampf == "remis":
    Remis. Die Treppe hat zugesehen und nichts gesagt – deine Nadel bleibt. #sprecher:slick #stimmung:neutral
- ausgangRivertonClubkampf == "niederlage":
    Heute ich. Deine Nadel bleibt, wo sie ist. #sprecher:slick #stimmung:laechelt
    Komm wieder, wenn du willst. #sprecher:slick #stimmung:laechelt
- else:
    -> slick
}
+ {nadelRiverton < 3} [„Noch einmal.“]
    ~ revancheRiverton = true
    ~ beginnePartie("riverton.clubkampf")
    -> END
+ [„Nicht jetzt.“]
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt slick zu manchen Stunden
// woanders hin (Bank am Brunnen, nachts Bahnhofshalle);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== slick_unterwegs ===
{ablauf == "nacht": In der Bahnhofshalle sitzt Slick auf einer Bank, den Rucksack neben sich am Boden, und spielt im Kopf Blitz gegen sich selbst.|Slick sitzt auf einer Bank am Brunnen und dreht eine Limonadendose in der Hand.} #sprecher:erzaehler
// Spieltest P6 Akt 2 (8.12.2026): Nach dem Clubkampf sagt er, wo es weitergeht.
{rivertonMontagGesehen:Ohne Pavillon ist Pause. Blitz gibt's wieder auf der Treppe unter der Steinbrücke.|{~Blitz gibt's später. Jetzt ist Pause, sogar für mich.|Auch ich muss mal Luft holen. Selten, aber es kommt vor.}} #sprecher:slick #stimmung:lacht
-> END

// Zuschauer beim Clubkampf (Fund des Autors 8.12.2026): Pops, Harlan und Albescu stehen am Geländer,
// solange der Clubkampf aussteht (orte.json, riverton.popsPavillon und Geschwister).
=== zuschauer ===
{~„Psst. Gleich geht es los.“|„Wir sind nur zum Zusehen hier. Spiel du.“|„Wir drücken dir die Daumen.“} #sprecher:erzaehler
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
