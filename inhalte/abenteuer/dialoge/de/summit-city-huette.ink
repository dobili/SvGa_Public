// Ort: Hütte der Großmeisterin in Summit City (Akt 4, Club 8 „Endspielrunde in der Berghütte“):
// Kaminfeuer, leere Wände, nur ein Thermometer (Roman Kapitel 48). Figuren: Ward (Clubchefin), Kit und
// Haraldsen (Story-Bibel 27.2, Weltbeschreibung 5.10).
//
// Szenen der Bibel (Abschnitt 29): 84 Lektion Opposition (Buch Kapitel 8, Opposition und
// Schlüsselfelder), 85 Wards Erinnerung Hastings 1895 (Runde summitCity.erinnerungHastings,
// Quest gleichen Namens, Fragment 8), 86 Aufgabenreihen (Runden summitCity.reiheKit und
// summitCity.reiheHaraldsen), 87 Victor verliert (Buch Kapitel 12, Abschnitt 12.6, Kopf und
// Konzentration), 91 Clubkampf (Begegnung summitCity.clubkampf, Karten erlaubt). Nebenquest
// summitCity.studie (Balance, 15.11.2026, Regelwerk R8): Haraldsens Studie hält Ward eine Nacht wach.
// Einstiege wie in orte.json: ward, kit, haraldsen, pokal, kaminfeuer.
//
// Reihenfolge der Hauptquest summitCity.endspiel: Lektion, Kit, Haraldsen, Victors Niederlage,
// Bergstation (summit-city-bergstation.ink), Clubkampf. Variablen: reiheKitBestanden,
// reiheHaraldsenBestanden, erinnerungHastingsBestanden, ausgangSummitCityClubkampf und
// nadelSummitCity setzt die Hülle (R42); victorSeiteGegeben setzt summit-city-bergstation.ink;
// die übrigen setzt diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibKarte(kennung)
EXTERNAL setzeZustand(gegner, faktor, grund)

// Partie gegen Kit nach der Reihe (Wunsch des Autors 14.12.2026), Rückmeldung in clubpartien.ink.
// Partie gegen Haraldsen nach der Reihe (Wunsch des Autors 14.12.2026), Rückmeldung in clubpartien.ink.
VAR zuegeDesertSpringsClubkampf = 0
VAR ausgangIronwoodClubkampf = ""
VAR serieSummitCityClubkampf = 0
VAR ausgangSummitCityHaraldsenPartie = ""
VAR siegeSummitCityHaraldsenPartie = 0
VAR ausgangSummitCityKitPartie = ""
VAR siegeSummitCityKitPartie = 0
VAR ausgangWegDesertSummitKoenigsrennen = ""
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
VAR wardBleibGesehen = false
// Drachenfest (summit-city-aussen.ink): Sol sitzt als solFest am Drachentisch, bis du dort warst
// und wieder mit Ward sprichst (Kartenwechsel, niemand verschwindet vor deinen Augen).
VAR drachenschuppeGefunden = false
VAR drachenfestVorbei = false
VAR wardLaurieGesagt = false
VAR clubkampfHeimwegGesehen = false
VAR fernpartieEndspielGesagt = false
VAR wardLektionGesehen = false
VAR reiheKitBestanden = false
VAR reiheHaraldsenBestanden = false
VAR erinnerungHastingsBestanden = false
VAR erinnerungHastingsBesprochen = false
VAR victorKriseGesehen = false
VAR brueckeWardGesehen = false
VAR victorSeiteGegeben = false
VAR ausgangSummitCityClubkampf = ""
VAR endeSummitCityClubkampf = ""
VAR zuegeSummitCityClubkampf = 0
// Unter so vielen Zügen ist eine Partie gegen Ward kurz (wie KURZE_PARTIE im Dachboden).
CONST KURZE_WARDPARTIE = 20
VAR nadelSummitCity = 0
VAR clubkampfSummitCityNadel = 0
VAR kitGetroffen = false
VAR haraldsenGetroffen = false
VAR studieAngeboten = false
VAR studieDabei = false
VAR wardStudieGesehen = false
VAR wardMuede = false
// Eingang der Hütte (19.11.2026): die Hütte beim ersten Betreten, nicht erst im Gespräch mit Ward.
VAR huetteBetreten = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Lernkarten aus den Lektionen (kit_karte, haraldsen_karte, ward_nach_erinnerung); die hatKarte…
// setzt die Hülle aus dem Besitz, wer eine Karte schon hat, bekommt keine zweite.
VAR lernkarteEndspielkompass = false
VAR lernkarteTurmregel = false
VAR lernkartePhasenblick = false
VAR hatKarteEndspielkompass = false
VAR hatKarteEndspielfibel = false
VAR hatKartePhasenblick = false
// Läuft eine Revanche um eine bessere Nadel? Dann reagiert ward_nach_revanche auf den Ausgang.
VAR revancheSummitCity = false
// Karte unter dem Helden (die App setzt sie, regeln/dialogvariablen.ts): Ward sitzt abends und
// nachts auf der Parkbank in Summit City (Tagesablauf), tagsüber im Sessel in der Hütte.
VAR hierKarte = ""
// Die Figur hat den Helden angesprochen, nicht umgekehrt (App: regeln/ansprechen.ts, 25.11.2026).
VAR angesprochen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"
// Von der App gesetzt; die Morgenblöcke der Tagesabläufe beginnen um 5, „tageszeit“ heißt bis 6 noch „nacht“.
VAR stunde = 12

// ---------------------------------------------------------------- Eingang

// Beim ersten Betreten (orte.json, Feld „eingang“), nicht erst beim Gespräch mit Ward.
=== eingang ===
~ huetteBetreten = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 1): Wände hell und nicht kahl (Regale, Thermometer, Fenster).
Die Hütte ist aus hellem Holz, im Kamin knistert Feuer. #sprecher:erzaehler #schwenk:sc7Kamin
Im Sessel am Feuer sitzt eine Frau und liest. Sie sieht nicht auf. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ward

=== ward ===
{not amplatz: -> ward_unterwegs}
{drachenschuppeGefunden and not drachenfestVorbei:
    ~ drachenfestVorbei = true
}
{
- not wardLektionGesehen: -> ward_lektion
- nadelSummitCity > clubkampfSummitCityNadel: -> ward_nach_sieg
- revancheSummitCity: -> ward_nach_revanche
- erinnerungHastingsBestanden and not erinnerungHastingsBesprochen: -> ward_nach_erinnerung
- not (reiheKitBestanden and reiheHaraldsenBestanden and siegeSummitCityKitPartie > 0 and siegeSummitCityHaraldsenPartie > 0): -> ward_reihe_offen
- not fernpartieEndspielGesagt: -> abend_fernpartie
- not wardBleibGesehen: -> ward_bleib
- not brueckeWardGesehen: -> ward_woche
- not victorKriseGesehen: -> victor_krise
- not victorSeiteGegeben: -> ward_victor_fort
- studieDabei and nadelSummitCity == 0: -> ward_studie
- nadelSummitCity == 0 and ausgangSummitCityClubkampf == "niederlage": -> ward_nach_niederlage
- nadelSummitCity == 0: -> ward_clubkampf
- else: -> ward_alltag
}

=== ward_lektion ===
~ wardLektionGesehen = true
{
- hierKarte == "summitCity.huette":
    Eleanor Ward sitzt im Sessel am Feuer und liest den Absatz zu Ende. Dann legt sie ein Lesezeichen ein. #sprecher:erzaehler
- else:
    Eleanor Ward sitzt auf der Parkbank, ein Taschenschach auf den Knien. Sie spielt die Stellung zu Ende, dann sieht sie auf. #sprecher:erzaehler
}
Sie betrachtet dich, wie man eine Stellung betrachtet. #sprecher:erzaehler
Sieben. #sprecher:ward #stimmung:neutral
* [„Ja.“]
// Rückblick (2.1.2027): Die Nadel gibt es auch für ein Remis; dann hat ihn niemand geschlagen.
- {ausgangIronwoodClubkampf == "remis":Wie hast du gegen Big Joe gehalten?|Wie hast du Big Joe geschlagen?} #sprecher:ward #stimmung:nachdenklich
* {ausgangIronwoodClubkampf != "remis"} [„Grundreihe. Ein Springeropfer, damit der Turm hinunterkommt.“]
* {ausgangIronwoodClubkampf == "remis"} [„Ich habe die Grundreihe bewacht. Jeden Zug.“]
- Und die kleine Castillo? #sprecher:ward #stimmung:nachdenklich
* {zuegeDesertSpringsClubkampf > 0 and zuegeDesertSpringsClubkampf < 30} [„Ein Läufer, der nicht ging. Danach war es schnell vorbei.“]
    Schnell. Dann hast du noch nicht gesehen, was danach kommt. #sprecher:ward #stimmung:nachdenklich
* {not (zuegeDesertSpringsClubkampf > 0 and zuegeDesertSpringsClubkampf < 30)} [„Ein Läufer, der nicht ging. Dann vierzig Züge Endspiel.“]
    Vierzig Züge. Dann hast du schon einmal gesehen, wie es aussieht. #sprecher:ward #stimmung:nachdenklich
- Komm ans Brett. #sprecher:ward #stimmung:nachdenklich
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 2): das Brett auf dem Tisch ist voll aufgebaut; Ward räumt es erst ab.
Sie räumt das Brett ab, bis drei Figuren übrig sind. Ein weißer König, ein weißer Bauer, ein schwarzer König, sonst nichts. #sprecher:erzaehler #musik:aus #geraeusch:aus
* [„Das ist alles?“]
- Das ist alles, was übrig bleibt, wenn man lange genug spielt. #sprecher:ward #stimmung:nachdenklich
Die Könige stehen sich gegenüber, ein Feld dazwischen. Wer am Zug ist, hat das Nachsehen – warum? #sprecher:ward #stimmung:nachdenklich
* [„Weil er weichen muss. Dann kommt der andere vorbei.“]
* [„Ich weiß es nicht.“]
    Ehrlich ist gut. Schau, wer hier zuerst zur Seite muss. #sprecher:ward #stimmung:neutral
- Opposition. Wer zuerst ziehen muss, gibt nach. #sprecher:ward #stimmung:nachdenklich #brett:opposition
Wie im Leben, manchmal. #sprecher:ward #stimmung:nachdenklich
Ein Endspiel ist eine Wahrheit. In der Eröffnung kann man schwindeln, im Mittelspiel blenden, hier nicht. #sprecher:ward #stimmung:nachdenklich
Sie spielt, wie ich mit fünfzig gespielt hätte. Wenn ich fünfzig geworden wäre. #sprecher:ambrose #stimmung:still
Erst Kit, dann Haraldsen. Bauern, dann Türme. #sprecher:ward #stimmung:neutral #musik:karte
Dann sehen wir weiter. #sprecher:ward #stimmung:neutral
-> END

=== ward_reihe_offen ===
{reiheKitBestanden and not fernpartieEndspielGesagt: -> abend_fernpartie}
{
- not reiheKitBestanden:
    Kit zuerst. Bauernendspiele. #sprecher:ward #stimmung:nachdenklich
    Wer die nicht kann, braucht keine Türme. #sprecher:ward #stimmung:nachdenklich
- siegeSummitCityKitPartie == 0:
    Kit will noch eine ganze Partie gegen dich. Sie sitzt hier in der Hütte. #sprecher:ward #stimmung:nachdenklich
- not reiheHaraldsenBestanden:
    Jetzt Haraldsen. Er erklärt Türme, als wären es Seilbahnen – hör trotzdem zu. #sprecher:ward #stimmung:neutral
- else:
    Haraldsen will noch eine Partie mit dir, hier in der Hütte. Erst dann spiele ich. #sprecher:ward #stimmung:neutral
}
+ {wardBleibGesehen and not erinnerungHastingsBestanden} [„Das Heft im Packpapier.“]
    -> ward_heft
+ [„Bis morgen.“]
    -> END

// Kapitel 48, dritter Abend auf dem Weg hinunter: Die Fernpartie ist auch ein Endspiel.
=== abend_fernpartie ===
~ fernpartieEndspielGesagt = true
Genug für heute. Morgen wieder, gleich nach dem Frühstück. #sprecher:ward #stimmung:neutral
Am Abend gehen unten in der Stadt die Lichter an. #sprecher:erzaehler #uhr:abend
* [„Die Fernpartie. Das ist auch ein Endspiel.“]
- Ein Turm gegen zwei Springer. Und Bauern. #sprecher:ambrose #stimmung:nachdenklich
Ich habe hundertsechzig Jahre lang darauf gestarrt. #sprecher:ambrose #stimmung:nachdenklich
* [„Kannst du es gewinnen?“]
- Er antwortet nicht gleich. #sprecher:erzaehler #pause:2
Ich weiß es nicht. Ich konnte Angriffe. #sprecher:ambrose #stimmung:bitter
Ich konnte Opfer. Das hier konnte ich nie. #sprecher:ambrose #stimmung:bitter
Deshalb lernst du es. Nicht ich. #sprecher:ambrose #stimmung:still
-> END

=== ward_victor_fort ===
// Lektorat 27.11.2026: feste Pronomen für {rivale} (Story-Bibel 5.2a).
{rv_Er} ist noch nicht zurück. Du weißt, wohin {rv_er} gelaufen ist. #sprecher:ward #stimmung:neutral
Ohne {rv_ihn} spielen wir nicht. Ich will, dass {rv_er} zusieht. #sprecher:ward #stimmung:nachdenklich
-> END

=== ward_clubkampf ===
{not wardLaurieGesagt: -> ward_laurie}
Du musst nicht gewinnen. Ein Remis genügt für die Nadel. #sprecher:ward #stimmung:nachdenklich
Ich vereinfache. Ich tausche, was sich tauschen lässt. #sprecher:ward #stimmung:nachdenklich
Die meisten wollen im Mittelspiel gewinnen, weil sie das Ende fürchten. #sprecher:ward #stimmung:nachdenklich
{wardMuede:
    Ich habe seit Haraldsens Studie kaum geschlafen. Das ist kein Grund, schlechter zu spielen. #sprecher:ward #stimmung:neutral
    Aber vielleicht wird es einer. #sprecher:ward #stimmung:neutral
}
Was willst du? #sprecher:ward #stimmung:nachdenklich
+ [„Das Ende.“]
    Sie nickt. Mehr nicht. #sprecher:erzaehler
    ~ wardMuede = false
    ~ beginnePartie("summitCity.clubkampf")
    -> END
+ [„Noch nicht.“]
    Das Feuer brennt noch eine Weile. #sprecher:ward #stimmung:neutral
    -> END

// Kapitel 52, vor der Partie: Mama kommt zum ersten Mal den Pfad herauf, am Morgen nach Victors
// Seite (orte.json summitCity.mutterHuette); als Begleiterin geht sie nie mit in die Hütte.
=== ward_laurie ===
// Probelauf Akt 4 (23.12.2026): Mama setzte sich außerhalb des Bildes; #schwenk:8,6 zeigt beide Sessel und das Brett.
~ wardLaurieGesagt = true
// Spieltest S5 (9.12.2026): Mama kam am Vorabend schon mit herein. Jetzt kommt sie am Morgen den
// Pfad herauf und durch die Tür (orte.json summitCity.mutterHuette, auftritt.wartet).
Heute nicht. Schlaf dich aus. Um eine Nadel spielt man nicht müde. #sprecher:ward #stimmung:neutral
Am nächsten Morgen kommt Mama den Pfad herauf. Zum ersten Mal ist sie hier oben. #sprecher:erzaehler #uhr:morgen+1 #szenenbild:brueckeHuetteMorgen #stelle:victorHuette>9,4
{rivale} wärmt sich am Kamin, Mr. Haraldsens Schal um den Hals, der {rv_ihm} viel zu lang ist. #sprecher:erzaehler #szenenbild:aus #gehe:mutterHuette>held
Mama und Ward sehen einander an, quer durch die Hütte. #sprecher:erzaehler
Laurie. #sprecher:ward #stimmung:nachdenklich
Mrs. Ward. #sprecher:mutter #stimmung:nachdenklich
Du warst die Beste in dem Jahr. Ich hätte es dir sagen sollen. #sprecher:ward #stimmung:nachdenklich #pause:2 #gehe:mutterHuette>6,7
Mama sagt nichts. Sie setzt sich in den zweiten Ohrensessel und steckt die Hände in die Ärmel, und ihre Augen glänzen. #sprecher:erzaehler #stelle:mutterHuette>6,6>sitzt:rechts #schwenk:8,6
* [Zum Brett gehen]
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 19): Ward sitzt im Sessel, der Kamin ist weit weg: die Nadel liegt auf dem Tisch.
- Die Nadel liegt neben dem Brett. Ein kleiner Berggipfel aus Metall, schlicht, ohne alles. #sprecher:erzaehler
-> ward_clubkampf

// Geführter Moment beim Damentausch (begegnungen.json, summitCity.clubkampf).
=== clubkampf_heimweg ===
{clubkampfHeimwegGesehen: -> END}
~ clubkampfHeimwegGesehen = true
Sie führt dich dorthin, wo sie zu Hause ist. Und du gehst mit. #sprecher:ambrose #stimmung:laechelt
* [„Ja.“]
- Weißt du, was du tust? #sprecher:ambrose #stimmung:nachdenklich
* [„Ich hab es geprüft, so gut ich kann.“]
- Er lacht leise. #sprecher:erzaehler
Dann sage ich nichts mehr. #sprecher:ambrose #stimmung:lacht
-> END

=== ward_nach_niederlage ===
// Trost je Versuch (24.12.2026): serieSummitCityClubkampf zählt die Niederlagen in Folge (regeln/niederlagenserie.ts);
// ab der dritten schlägt Ambrose eine Karte vor (Regel R34, Punkt 5).
{
- serieSummitCityClubkampf >= 3:
    Verloren. Und du sitzt noch da. #sprecher:ward #stimmung:nachdenklich
    Gut. Das ist der Teil, den ich niemandem beibringen kann. #sprecher:ward #stimmung:nachdenklich
- zuegeSummitCityClubkampf < 15:
    Verloren, und das Endspiel haben wir kaum gesehen. #sprecher:ward #stimmung:nachdenklich
    Hast du gesehen, wo es gekippt ist? #sprecher:ward #stimmung:nachdenklich
- serieSummitCityClubkampf == 2:
    Wieder verloren. An derselben Stelle? #sprecher:ward #stimmung:nachdenklich
    Eine neue wäre schon etwas. #sprecher:ward #stimmung:nachdenklich
- else:
    Verloren. Und? #sprecher:ward #stimmung:nachdenklich
    Hast du gesehen, wo? #sprecher:ward #stimmung:nachdenklich
}
Noch einmal, wenn du es weißt. Nicht vorher. #sprecher:ward #stimmung:nachdenklich
{wardMuede: Aber warte nicht zu lange. Haraldsens Studie hat mich die Nacht gekostet, das hält nicht ewig. #sprecher:ward #stimmung:neutral}
// Ambrose nach dem verlorenen Clubkampf (schwacher Spieler im Durchlauf, 19.11.2026: vorher
// sprach nur der Clubchef). Nach dem Abschied schweigt er.
{not abschiedGesehen:
    {
    - serieSummitCityClubkampf >= 3:
        {hatKarteEndspielkompass:Nimm den Endspielkompass mit. Auf einem Berg schämt sich niemand für einen Kompass.|König nach vorn, Freibauer zählen, Opposition. Sag dir das vor, wenn die Damen weg sind.} #sprecher:ambrose #stimmung:nachdenklich
    - zuegeSummitCityClubkampf < 15:
        Sie wollte mit dir ins Endspiel. Beim nächsten Mal kommst du mit. #sprecher:ambrose #stimmung:nachdenklich
    - serieSummitCityClubkampf == 2:
        Zwei Partien, zwei Stellen. Leg sie nebeneinander. #sprecher:ambrose #stimmung:nachdenklich
        Wenn es dieselbe ist, weißt du, was du üben musst. #sprecher:ambrose #stimmung:nachdenklich
    - else:
        Sie hat recht. Such die Stelle. #sprecher:ambrose #stimmung:nachdenklich
        Der Fehler liegt meistens früher, als man denkt. #sprecher:ambrose #stimmung:nachdenklich
    }
}
+ [„Ich weiß es.“]
    ~ wardMuede = false
    ~ beginnePartie("summitCity.clubkampf")
    -> END
+ [„Nicht jetzt.“]
    -> END

=== ward_nach_sieg ===
~ revancheSummitCity = false
// Revanche um eine bessere Nadel: nur Wards Satz, nicht noch einmal die ganze Nadelszene mit Juno.
{clubkampfSummitCityNadel > 0:
    Eine bessere Nadel. Bis zum letzten Bauern, wie versprochen. #sprecher:ward #stimmung:neutral
    ~ clubkampfSummitCityNadel = nadelSummitCity
    -> END
}
// Der Merker kommt erst ganz am Ende (ward_nadel_ende): {rivale} klatscht noch und bleibt so lange stehen.
{ausgangSummitCityClubkampf == "remis":
    {zuegeSummitCityClubkampf > 0 and zuegeSummitCityClubkampf < KURZE_WARDPARTIE:Remis. Früher, als mir lieb ist.|Remis. Bis zum letzten Bauern.} #sprecher:ward #stimmung:neutral
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 19): Ward bleibt im Sessel.
    Sie nimmt den kleinen Gipfel vom Tisch. Ein Remis genügt. #sprecher:erzaehler
    -> ward_nadel
}
{endeSummitCityClubkampf == "matt":Sie spielt es zu Ende, jeden Zug, bis ihr König kein Feld mehr hat.|Sie spielt es zu Ende, jeden Zug, bis zum letzten Bauern.} Dann lehnt sie sich zurück und sieht dich lange an. #sprecher:erzaehler
Du hast mich besiegt. Gut. #sprecher:ward #stimmung:neutral #pause
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 19): Ward bleibt im Sessel.
Sie nimmt den kleinen Gipfel vom Tisch. Sie gibt ihn dir nicht. #sprecher:erzaehler
Jetzt zeig mir, wie. #sprecher:ward #stimmung:nachdenklich
* [„Was?“]
- Wo habe ich verloren? Nicht der Zug. #sprecher:ward #stimmung:nachdenklich
Der Gedanke. #sprecher:ward #stimmung:nachdenklich
* [Den König aus der Ecke zeigen]
// Lektorat 1.12.2026: Earls Königsrennen am Diner ist eine Nebenbegegnung; ohne sie kein Fernfahrer.
- Du zeigst ihr, dass du ein Jahr gelernt hast, ihn zu verstecken.{ausgangWegDesertSummitKoenigsrennen != "": Dass ein Fernfahrer dir gezeigt hat, wie er läuft.|{endeSummitCityClubkampf == "matt": Und dass er stehen bleiben darf, wenn ihrer zuerst fällt.| Und dass er im Endspiel laufen muss.}} #sprecher:erzaehler
Dass du gezählt hast, so gut du konntest, und dann gegangen bist. #sprecher:erzaehler
Du hast gehofft. #sprecher:ward #stimmung:ueberrascht
* [„Ja.“]
- {endeSummitCityClubkampf == "matt":Gegen mich. Ich habe vierzig Jahre geglaubt, gegen mich gebe es nichts zu hoffen.{zuegeSummitCityClubkampf > 0 and zuegeSummitCityClubkampf < 40: Du hast es nicht einmal bis ins Endspiel kommen lassen.}|In einem Endspiel. Ich habe vierzig Jahre geglaubt, im Endspiel gebe es nichts zu hoffen.} #sprecher:ward #stimmung:nachdenklich
Nur zu wissen. #sprecher:ward #stimmung:nachdenklich
{erinnerungHastingsBesprochen:Sie lächelt, zum zweiten Mal, seit du hier oben bist.|Dann lächelt sie. Es macht sie zwanzig Jahre jünger.} #sprecher:erzaehler
Da siehst du, wie alt man werden kann, ohne fertig zu sein. #sprecher:ward #stimmung:laechelt
-> ward_nadel

=== ward_nadel ===
Sie steckt dir die Nadel an. Die achte. #sprecher:erzaehler #klang:fanfare
// Probelauf Akt 4 (23.12.2026): Beim Klatschen war niemand im Bild. Die Kamera zeigt {rivale} und Mama; Kit und Haraldsen
// sind je nach Uhrzeit nicht in der Hütte und werden nicht genannt.
{rivale} klatscht, allein, dreimal, ungeschickt. Dann Mama, aus ihrem Sessel, und sie hört lange nicht auf. #sprecher:erzaehler #schwenk:8,6
Juno hüpft neben dir auf und ab, das Tagebuch schon offen. #sprecher:erzaehler #schwenk:held
Acht! Acht! #sprecher:juno #stimmung:froh
Ich hab eine Seite frei gelassen! #sprecher:juno #stimmung:froh
// Hauptweg (11.12.2026): Juno plant die Reise zur Meisterschaft im Tagebuch, die Strecke hat Mama ihr gesagt.
Die nächste ist für die Meisterschaft! Mama sagt, von hier geht es hinunter zum Geysirbecken und dann nach Crossroads. #sprecher:juno #stimmung:froh
// Nach dem Abschied (abschiedGesehen) antwortet Ambrose nicht mehr; die Szene endet bei Juno.
{abschiedGesehen: -> ward_nadel_ende}
* [„Es war keine schöne Partie.“]
// Spieltest Akt 4 (Bündel B, 8.12.2026): Nach einem Sieg in zehn Zügen (Ward stellte die Dame
// ein) lobte Ambrose eine makellose Partie. Kurze Partien bekommen jetzt eigene Sätze.
- {zuegeSummitCityClubkampf > 0 and zuegeSummitCityClubkampf < KURZE_WARDPARTIE: -> ward_kurze_partie}
Sie war makellos. #sprecher:ambrose #stimmung:laechelt
Fast. Ein, zwei Züge waren ungenau. #sprecher:ambrose #stimmung:froh
Aber sie war schön. Ich wusste nicht, dass etwas so Stilles schön sein kann. #sprecher:ambrose #stimmung:froh
Ich lerne noch. Stell dir das vor. #sprecher:ambrose #stimmung:lacht
-> ward_nadel_ende

=== ward_kurze_partie ===
// Beim kurzen Remis hat sich niemand verrechnet (Durchsicht der Remis-Äste, 26.12.2026).
{ausgangSummitCityClubkampf == "remis":
    Kurz war sie. Und Ward hat dich trotzdem nicht geschlagen. #sprecher:ambrose #stimmung:laechelt
    -> ward_nadel_ende
}
Kurz war sie. Sie hat sich einmal verrechnet, und du hast es gesehen. #sprecher:ambrose #stimmung:laechelt
Das ist nicht wenig. Gegen sie sieht man so etwas einmal im Jahr. #sprecher:ambrose #stimmung:froh
-> ward_nadel_ende

=== ward_nadel_ende ===
~ clubkampfSummitCityNadel = nadelSummitCity
-> END

=== ward_alltag ===
// Tee gibt es nur in der Hütte; auf der Parkbank (abends, Tagesablauf) eine Zeile zum Platz.
{~Ein Endspiel ist eine Wahrheit. Man kann sie nicht wegreden.|{hierKarte == "summitCity.huette":Der Tee zieht noch. Die Kanne hat einen Sprung und hält trotzdem seit vierzig Jahren.|Abends sitze ich hier und sehe der Seilbahn zu. Sie fährt immer bis ganz oben.}|Ich habe einmal sieben Stunden um einen halben Punkt gespielt. Es hat sich gelohnt.} #sprecher:ward #stimmung:laechelt
+ {wardBleibGesehen and not erinnerungHastingsBestanden} [„Das Heft im Packpapier.“]
    -> ward_heft
+ {nadelSummitCity > 0 and nadelSummitCity < 3} [„Revanche um eine bessere Nadel?“]
    ~ revancheSummitCity = true
    Gern. Wieder bis zum letzten Bauern. #sprecher:ward #stimmung:laechelt
    ~ beginnePartie("summitCity.clubkampf")
    -> END
+ [„Bis morgen.“]
    -> END

// ---------------------------------------------------------------- Erinnerung Hastings 1895 (Szene 85)

// Gutachten M2.1, Roman Kapitel 49: der vierte Abend als Pflicht, nach beiden Reihen und vor Victors
// Partie; Ward bittet zu bleiben, der Held fragt nicht. (Der frühere Einstieg ward_erinnerung, nur
// noch eine Weiterleitung hierher ohne Verweis, ist am 16.11.2026 entfallen.)
=== ward_bleib ===
~ wardBleibGesehen = true
Bleib. Unten fängt heute das Drachenfest an. Es geht die ganze Woche. #sprecher:ward #stimmung:neutral #uhr:abend
Die halbe Stadt spielt mit einer Figur, die es nicht gibt. #sprecher:ward #stimmung:neutral
Big Joe hat mich angerufen. Da komme ein Kind, das zählt, bevor es schlägt, und trotzdem opfert. #sprecher:ward #stimmung:neutral
Das Kind sei von Laurie. #sprecher:ward #stimmung:neutral
Ich habe sie in neunzehn Zügen geschlagen. Sie war die Beste, die ich in dem Jahr gesehen hatte. #sprecher:ward #stimmung:nachdenklich
Ich habe es ihr nicht gesagt. #sprecher:ward #stimmung:nachdenklich
* [„Sie ist unten. In der Stadt.“]
// Plausibilität (11.12.2026): Ward hat Mama gesehen, als sie die Post holte; vorher kam das ohne Anlass.
- Ich weiß. Ich war heute Mittag unten, die Post holen. Sie stand am Drachenbrunnen und steckte die Hände in die Ärmel, wie früher. #sprecher:ward #stimmung:neutral
Ich werde es ihr sagen, bevor ihr fahrt. #sprecher:ward #stimmung:neutral
Es ist sechsundzwanzig Jahre zu spät. Aber man macht manche Züge trotzdem noch. #sprecher:ward #stimmung:nachdenklich
-> ward_heft

=== ward_heft ===
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 4): Ward bleibt im Sessel, die Regale stehen weit weg.
Sie zieht ein dünnes Heft hervor, mit einem Umschlag aus Packpapier. #sprecher:erzaehler #musik:hastings
Hastings, 1895. Ein alter Mann namens Steinitz. Er war Weltmeister gewesen, und alle sagten, er sei fertig. #sprecher:ward #stimmung:neutral
Rate. Du hast Weiß. #sprecher:ward #stimmung:neutral
+ [Die Partie spielen]
    ~ beginneAufgaben("summitCity.erinnerungHastings")
    -> END
+ [„Ein andermal.“]
    Das Heft wartet seit fünfzig Jahren. Es wartet auch noch eine Woche. #sprecher:ward #stimmung:neutral
    -> END

=== ward_nach_erinnerung ===
~ erinnerungHastingsBesprochen = true
Ein Turm, der hängt und hängt und nicht geschlagen werden darf, weil dahinter jedes Mal etwas Schlimmeres wartet. #sprecher:erzaehler
* [„Das ist kein Endspiel.“]
- Nein. Das ist ein Angriff, wie ihn sich ein Endspieler ausdenkt. #sprecher:ward #stimmung:neutral
Er war neunundfünfzig. #sprecher:ward #stimmung:neutral
{not lernkartePhasenblick:
    ~ lernkartePhasenblick = true
    Er wusste in jedem Zug, in welchem Teil der Partie er war, und was der von ihm wollte. Die meisten wissen es erst hinterher. #sprecher:ward #stimmung:nachdenklich
    {not hatKartePhasenblick:
        Sie zieht eine Karte aus dem Heft, als hätte sie dort als Lesezeichen gesteckt: drei Felder, hell, grau, dunkel. #sprecher:erzaehler
        ~ gibKarte("phasenblick")
    }
}
{ausgangSummitCityClubkampf == "":Zum ersten Mal lächelt sie.|Sie lächelt.} Es macht sie zwanzig Jahre jünger. #sprecher:erzaehler
// Nach dem Abschied (abschiedGesehen) spricht Ambrose nicht mehr: gleich zum Zettel, den {held} dann
// selbst erkennt.
{abschiedGesehen: -> zettel}
Achtzehnhundertfünfundneunzig. Neunundzwanzig Jahre nach mir. #sprecher:ambrose #stimmung:nachdenklich
Ich dachte, danach hätten sie nur noch gerechnet. Brückenbauer, überall. #sprecher:ambrose #stimmung:ueberrascht
Und sie spielen noch schöner. Schöner als wir. #sprecher:ambrose #stimmung:ueberrascht
* [„Macht dich das traurig?“]
- Es tröstet mich. Ich habe geglaubt, ich hätte etwas verpasst. #sprecher:ambrose #stimmung:froh
Dabei habe ich nur den Anfang gesehen. #sprecher:ambrose #stimmung:froh
Die meisten Leute reden mit sich selbst, wenn sie Schach lernen. Du hörst dabei zu. #sprecher:ward #stimmung:nachdenklich
Das ist ungewöhnlich. Ich frage nicht. #sprecher:ward #stimmung:nachdenklich
-> zettel

= zettel
Zwischen den Seiten steckt ein Zettel in fremder Schrift. Züge aus einer alten Fernpartie, vier Paare. #sprecher:erzaehler
// Plausibilität (11.12.2026): Herkunft des Hefts; im Antiquariat in Desert Springs lag auch der Nachlass der Hales.
Ward hat das Heft vor Jahren im Antiquariat in Desert Springs gekauft. Der Zettel lag schon darin, wer ihn hineingelegt hat, weiß sie nicht. #sprecher:erzaehler
{
- abschiedGesehen:
    Du kennst die Züge. Es ist Ambroses Partie gegen Hale. #sprecher:erzaehler #pause
// Lektorat 19.11.2026: Wer das Heft erst später spielt („Ein andermal.“), kennt b5 schon, und das
// Drachenfest ist vorbei.
- victorSeiteGegeben:
    Mein Angriff, kurz vor b5. Das ist meine Partie gegen Hale. #sprecher:ambrose #stimmung:nachdenklich #pause
- else:
    Das ist meine Partie gegen Hale. #sprecher:ambrose #stimmung:ueberrascht #pause
}
* [Hinaussehen]
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 5): Hinaussehen: der Held geht ans neue Fenster in der Nordwand.
- {victorKriseGesehen or drachenfestVorbei:Unten auf dem Platz hängen noch die Wimpel vom Fest.|Unten im Tal steigt ein Feuerwerk auf, grün, in der Form von etwas mit Flügeln.} #sprecher:erzaehler #gehe:held>4,2
{not abschiedGesehen and not victorKriseGesehen:
    Ein Drache auf dem Brett. Dame und Springer in einer Figur. #sprecher:ambrose #stimmung:lacht
    Zu meiner Zeit hätte man mich dafür aus dem Kaffeehaus geworfen. Herrlich. #sprecher:ambrose #stimmung:lacht
}
-> END

// ---------------------------------------------------------------- Victor verliert (Szene 87)

// Spieltest Akt 4 (Bündel B, 8.12.2026): Mit der Seite aus Hales Buch kommt {rivale} mit zur Hütte
// und bleibt am Kamin (ward_laurie, ward_nadel; orte.json summitCity.victorHuette); vorher kommt
// {rv_er} nur zur eigenen Partie herein (victor_krise).
=== victor_huette ===
{not victorKriseGesehen: -> victor_krise}
{
- nadelSummitCity > 0:
    Acht Nadeln. Ich hab mitgezählt. #sprecher:victor #stimmung:froh
- else:
    Ich schau nur zu. Ward sagt, wer zusieht, ist leise. #sprecher:victor #stimmung:laechelt
}
-> END

// Zeitbrücke B7 (Plan zeitbruecken_09-12.md, 9.12.2026): Die Woche in der Hütte vergeht erzählt, bevor
// {rivale} am fünften Tag kommt. Danach freies Spiel; nach 60 s kommt {rv_er} mit dem Mann im grauen
// Anzug (zeitbruecken.json, Mechanik S4), sonst führt das nächste Gespräch mit Ward zu victor_krise.
=== ward_woche ===
~ brueckeWardGesehen = true
Bevor du weiterspielst: eine Woche hier oben. Holz, Endspiele, Luft. #sprecher:ward #stimmung:neutral
Am nächsten Morgen liegt Schnee vor der Hütte, mitten im Juli. Ward hackt Holz, und du stapelst die Scheite. Sie zählt nicht mit und weiß trotzdem, wie viele es sind. #sprecher:erzaehler #szenenbild:brueckeWardHolz #uhr:morgen+1
Abends am Kamin: König und Bauer gegen König, immer wieder, bis du die Felder siehst, bevor du sie zählst. #sprecher:erzaehler #szenenbild:brueckeWardKamin #uhr:abend
Ein paar Tage später steigt ihr auf Schneeschuhen Richtung Bergstation. Hoch oben am Fels hängt die Seilbahn, winzig klein. #sprecher:erzaehler #szenenbild:brueckeWardSchneeschuh #uhr:11+3
Am Abend stellt Ward die Schneeschuhe in der Hütte an den Kamin. Morgen kommt jemand, sagt sie. Mehr nicht. #sprecher:erzaehler #szenenbild:aus #uhr:abend
-> END

=== victor_krise ===
// Kapitel 50: Victor spielt mit dem Gerät in der Tasche; das Summen ersetzt sein Thema (Musik geraet).
// Anwesenheit (28.11.2026): {rivale} kommt zur Partie herein (summitCity.victorHuette) und rennt am
// Ende hinaus.
In der Hütte wird es still, und du schläfst tief. Am nächsten Tag ist {rivale} an der Reihe. #sprecher:erzaehler #musik:geraet #uhr:tag+1 #szenenbild:brueckeHuetteMorgen
Draußen wartet der Mann im grauen Anzug. In die Hütte lässt Ward ihn nicht. #sprecher:erzaehler #szenenbild:aus #gehe:victorHuette>6,7
Hier drin sind Spieler und ein Feuer. Sie sind keines von beiden. #sprecher:ward #stimmung:bitter
// Victoria hat noch kein Stuhlbild (N3423 Nachtrag): Die Rivalin steht, Victor sitzt.
{rivalin:
    {rivale} stellt sich Ward gegenüber an den Sessel und legt nichts auf den Tisch. Du stehst daneben am Brett. #sprecher:erzaehler #gehe:held>8,7
- else:
    {rivale} setzt sich Ward gegenüber in den Ohrensessel und legt nichts auf den Tisch. Du stehst daneben am Brett. #sprecher:erzaehler #stelle:victorHuette>6,6>sitzt:rechts #gehe:held>8,7
}
{rv_Sein}e rechte Hand hat {rv_er} in der Jackentasche. #sprecher:erzaehler
Nach dreißig Zügen hat {rv_er} einen Bauern mehr und ein Turmendspiel, das du kennst. Haraldsen hat es dir gezeigt, die Brücke. #sprecher:erzaehler #szenenbild:hutteVictorPartie
* [Zusehen]
- {rv_Er} zieht nicht. {rv_Er} hält die Schulter schief, als horche {rv_er} auf etwas. #sprecher:erzaehler #klang:geraet_summen
Es summt. Kurz, dann zwei lange. #sprecher:erzaehler
{rivale} zieht den Turm. Nicht auf die vierte Reihe. #sprecher:erzaehler
Ward zieht ihren König ein Feld. Die Brücke ist nicht mehr zu bauen. #sprecher:erzaehler
Zug um Zug rinnt es {rv_ihm} durch die Finger. Ward stellt sich nur immer dorthin, wo {rv_er} vorbeiwill – Opposition. #sprecher:erzaehler
Nach siebzig Zügen hat {rv_er} verloren. Ein gewonnenes Endspiel, mit einem Bauern mehr. #sprecher:erzaehler
{rv_Sein} Telefon klingelt. Auf dem Bildschirm steht „Vater“. #sprecher:erzaehler #klang:telefon
{rv_Er} sieht darauf, drei Sekunden, vier. {rv_Er} drückt es weg. #sprecher:erzaehler
* [{rivale} ansehen]
- {rv_Er} wirft etwas Graues, Flaches auf den Tisch. Es schlittert über das Brett und stößt die Könige um. #sprecher:erzaehler #klang:figuren_kippen #musik:aus
Es hat gesagt, plus zwei Komma eins. Die ganze Zeit. #sprecher:victor #stimmung:muede
Ich hab doch gemacht, was es gesagt hat. #sprecher:victor #stimmung:muede
{rivalin:{rv_Er} tritt vom Sessel zurück. Er bleibt stehen.|{rv_Er} steht auf. Der Sessel bleibt stehen.} #sprecher:erzaehler #szenenbild:aus #gehe:victorHuette>6,7
{rv_Er} ist zu gut erzogen, um einen Sessel umzuwerfen. #sprecher:erzaehler #gehe:victorHuette>huetteAusgang>rennt
Draußen ruft der Mann im grauen Anzug, dann rennende Schritte auf dem Pfad. Aufwärts, nicht hinunter. #sprecher:erzaehler #pause:2
Ward hebt den schwarzen König auf und stellt ihn zurück. #sprecher:erzaehler #pause
{rv_Er} spielt, als wäre {rv_er} nicht da. #sprecher:ward #stimmung:nachdenklich
* [„{rv_Er} hat die Brücke gesehen. {rv_Er} wusste es.“]
- Natürlich wusste {rv_er} es. {rv_Er} ist {rivalin:die Begabteste, die|der Begabteste, den} ich in dreißig Jahren hier oben hatte. #sprecher:ward #stimmung:nachdenklich
{rv_Er} hat sich selbst nicht geglaubt. Jemand hat {rv_ihm} sehr gründlich beigebracht, sich nicht zu glauben. #sprecher:ward #stimmung:bitter
// Hauptweg (11.12.2026): Ward kennt den Berg seit dreißig Jahren; der Pfad aufwärts endet an der Bergstation.
Der Pfad aufwärts führt nur zur Bergstation der Seilbahn. Worauf wartest du? Ich bin vierundsechzig. #sprecher:ward #stimmung:nachdenklich
Ich renne keinem mehr nach. #sprecher:ward #stimmung:nachdenklich
// Erst am Ende (fruehabgang.py, 12.12.2026): Die Variable beendet das wenn einer wartenden Figur, die vorher hereinkommt.
~ victorKriseGesehen = true
-> END

// ---------------------------------------------------------------- Kit

=== kit ===
{not amplatz: -> kit_unterwegs}
{
- not wardLektionGesehen:
    Ich bin Kit. Erst zu Ward, sie mag es nicht, wenn man an ihr vorbeiläuft. #sprecher:kit #stimmung:nachdenklich
    -> END
- not reiheKitBestanden: -> kit_reihe
- not lernkarteEndspielkompass: -> kit_karte
- siegeSummitCityKitPartie == 0: -> kit_partie
- else: -> kit_alltag
}

// Lernkarten aus den Lektionen (RO11, 15.11.2026): Kit gibt nach ihrer Reihe (Quadrat, Opposition)
// den Endspielkompass, Haraldsen nach seiner (Turmendspiele) die Turmregel, Ward nach Hastings 1895
// den Phasenblick.
=== kit_karte ===
~ lernkarteEndspielkompass = true
Schneller als ich. Fast. #sprecher:kit #stimmung:lacht
{hatKarteEndspielkompass:
    Die Karte wollte ich dir geben. Du hast sie schon – typisch. #sprecher:kit #stimmung:laechelt
- else:
    Sie gibt dir eine Karte aus der Jackentasche, die Ecken vom Wetter rund: ein König mit einer Kompassnadel. #sprecher:erzaehler
    König raus, Freibauer zählen, Opposition. Wie beim Aufstieg: erst schauen, dann gehen. #sprecher:kit #stimmung:laechelt
    ~ gibKarte("endspielkompass")
}
-> END

=== kit_reihe ===
{not kitGetroffen:
    ~ kitGetroffen = true
    {angesprochen:Vom Clubtisch kommt ein Mädchen in Wanderschuhen auf dich zu, die Finger noch beim Zählen der Felder.|Am Clubtisch sitzt ein Mädchen in Wanderschuhen und zählt Felder mit dem Finger.} #sprecher:erzaehler
    Kit. Ward sagt, ich soll dir die Bauern zeigen. #sprecher:kit #stimmung:laechelt
    Sie sagt nie bitte. #sprecher:kit #stimmung:laechelt
}
Der Bauer läuft, der König rennt. Wer ist schneller? #sprecher:kit #stimmung:laechelt
Zähl. Wenn der König in das Quadrat kommt, hat er ihn. #sprecher:kit #stimmung:laechelt #brett:quadrat
Quadrat, Opposition, ein Tempo in Reserve. Meine Aufgaben sind klein, aber gemein. #sprecher:kit #stimmung:laechelt
+ [„Zeig her.“]
    ~ beginneAufgaben("summitCity.reiheKit")
    -> END
+ [„Nicht jetzt.“]
    Der Bauer wartet geduldig. Ich nicht. #sprecher:kit #stimmung:lacht
    -> END

=== kit_alltag ===
{~Im Winter zählen wir Felder, im Sommer Höhenmeter. Ist dasselbe.|Ward sagt, ich soll weniger rennen. Am Brett und am Berg.|Hast du die Murmeltiere an der Bergstation gesehen? Die pfeifen, wenn du pfeifst.} #sprecher:kit #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Haraldsen

=== haraldsen ===
{not amplatz: -> haraldsen_unterwegs}
{
- not wardLektionGesehen:
    Haraldsen, ich fahre die Seilbahn. Erst zu Ward, junger Mensch, dann zu mir. #sprecher:haraldsen #stimmung:laechelt
    -> END
- not reiheKitBestanden:
    Haraldsen, ich fahre die Seilbahn. Erst Kit, Bauern vor Türmen. #sprecher:haraldsen #stimmung:laechelt
    Das ist die Reihenfolge, auch am Berg. #sprecher:haraldsen #stimmung:laechelt
    -> END
- not reiheHaraldsenBestanden: -> haraldsen_reihe
- not lernkarteTurmregel: -> haraldsen_karte
- siegeSummitCityHaraldsenPartie == 0: -> haraldsen_partie
- not studieDabei and not wardStudieGesehen and nadelSummitCity == 0: -> haraldsen_studie
- else: -> haraldsen_alltag
}

=== haraldsen_karte ===
~ lernkarteTurmregel = true
Die Brücke hast du gebaut. Und bist hinübergekommen. #sprecher:haraldsen #stimmung:laechelt
{hatKarteEndspielfibel:
    Eine Karte hätte ich noch. Aber die trägst du schon bei dir. #sprecher:haraldsen #stimmung:laechelt
    Gut so. #sprecher:haraldsen #stimmung:laechelt
- else:
    Er stellt die polierte Turmfigur weg und reicht dir eine Karte: ein Turm hinter einem Bauern, darüber ein Seil. #sprecher:erzaehler
    Hinter den Freibauern, auf die offene Linie. Dann schiebt er, und er hält. #sprecher:haraldsen #stimmung:laechelt
    ~ gibKarte("endspielfibel")
}
{nadelSummitCity == 0: -> haraldsen_studie}
-> END

// Nebenquest summitCity.studie (Regelwerk R8, Ablenkung wie Sternennacht und Feier): Eine Studie, die
// Ward nicht kennt, hält sie eine Nacht wach. Haraldsen bietet sie an; der Held entscheidet.
=== haraldsen_studie ===
{studieAngeboten:
    Die Studie steckt noch in meiner Hosentasche. Sie wird nicht jünger, ich auch nicht. #sprecher:haraldsen #stimmung:laechelt
- else:
    ~ studieAngeboten = true
    Haraldsen klopft auf die Tasche seiner Hose. Es knistert. #sprecher:erzaehler
    Da drin steckt eine Studie. Ein Turmendspiel, Weiß zieht und hält. #sprecher:haraldsen #stimmung:nachdenklich
    Seit dreißig Jahren trage ich sie mit mir herum. #sprecher:haraldsen #stimmung:nachdenklich
    Eleanor kennt sie nicht. Wenn sie die am Abend sieht, schläft sie die ganze Nacht nicht. #sprecher:haraldsen #stimmung:lacht
    Ich habe es nie übers Herz gebracht. Du vielleicht. #sprecher:haraldsen #stimmung:laechelt
}
+ [„Ich bring sie ihr.“]
    -> haraldsen_studie_mit
+ [„Lieber nicht.“]
    Recht so. Man weckt keine Großmeisterin, auch nicht mit Papier. #sprecher:haraldsen #stimmung:laechelt
    -> END

=== haraldsen_studie_mit ===
~ studieDabei = true
Er gibt dir einen Zettel, so oft gefaltet, dass die Falten weich sind wie Stoff. #sprecher:erzaehler
Gib ihn ihr nach dem Abendessen. Und sag nicht, von wem. #sprecher:haraldsen #stimmung:lacht
Sie weiß es sowieso. #sprecher:haraldsen #stimmung:lacht
{not abschiedGesehen:
    Du willst sie mit einem Endspiel wach halten? Das ist die freundlichste Gemeinheit, die ich kenne. #sprecher:ambrose #stimmung:lacht
}
-> END

=== ward_studie ===
~ wardStudieGesehen = true
~ studieDabei = false
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 13): die Teekanne steht auf der Kommode, Ward am Brett.
Nach dem Abendessen legst du Ward den Zettel neben das Brett. #sprecher:erzaehler #uhr:abend
Sie faltet ihn auseinander und liest. Ihr Gesicht wird ganz glatt. #sprecher:erzaehler
Haraldsen. Seit ich hier oben wohne, trägt er das mit sich herum. #sprecher:ward #stimmung:laechelt
Und jetzt schickt er ein Kind. #sprecher:ward #stimmung:laechelt
Das hält nicht. Das kann gar nicht halten. #sprecher:ward #stimmung:nachdenklich
* [„Gute Nacht.“]
- Sie hört dich nicht mehr. Sie stellt die Figuren auf, ohne hinzusehen. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 14): das Feuer brennt im Bild weiter; kalter Tee ohne Tassen im Bild.
// Befund 9 des Autors (10.12.2026): Die Nacht vergeht sichtbar (Szenenbild), bevor der Morgen kommt.
Die Nacht über knackt das Feuer im Kamin. Ward schiebt die Figuren hin und zurück, du schläfst darüber ein. #sprecher:erzaehler #szenenbild:brueckeWardKamin #licht:nacht #uhr:nacht
Am Morgen sitzt sie noch genauso da. Das Feuer hat sie die ganze Nacht nicht ausgehen lassen. #sprecher:erzaehler #uhr:morgen #szenenbild:aus
Ihren Tee hat sie nicht angerührt, er ist längst kalt. #sprecher:erzaehler
Es hält. Mit einem stillen Königszug – dieser alte Seilbahnschaffner. #sprecher:ward #stimmung:lacht
~ setzeZustand("summitCity.ward", 1.4, "zustand.studieNacht")
~ wardMuede = true
-> END

=== haraldsen_reihe ===
{not haraldsenGetroffen:
    ~ haraldsenGetroffen = true
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 3): Haraldsen sitzt am Clubtisch.
    {angesprochen:Ein alter Mann mit weißem Bart, in dickem Norwegerpullover und Wollmütze, kommt vom Brett herüber, eine halb polierte Turmfigur in der Hand.|Ein alter Mann mit weißem Bart, in dickem Norwegerpullover und Wollmütze, sitzt am Brett und poliert eine Turmfigur.} #sprecher:erzaehler
    Haraldsen. Ich fahre die Seilbahn, seit sie gebaut wurde. #sprecher:haraldsen #stimmung:laechelt
    Und ich spiele Turmendspiele, seit ich denken kann. #sprecher:haraldsen #stimmung:laechelt
}
Ein Turm hinter dem Freibauern. Wie ein Seil hinter der Gondel. #sprecher:haraldsen #stimmung:laechelt #brett:turmhinterfreibauer
Er schiebt, und er hält, beides zugleich. #sprecher:haraldsen #stimmung:laechelt
Und eine Stellung, die nenne ich die Brücke. Die baust du, dann kommst du hinüber. #sprecher:haraldsen #stimmung:laechelt
Philidor, Lucena. Klingen wie Gipfel – sind auch welche. #sprecher:haraldsen #stimmung:laechelt
+ [„Ich bin bereit.“]
    ~ beginneAufgaben("summitCity.reiheHaraldsen")
    -> END
+ [„Nicht jetzt.“]
    Die nächste Gondel kommt in zehn Minuten. Ich auch. #sprecher:haraldsen #stimmung:laechelt
    -> END

=== haraldsen_alltag ===
{~Turmendspiele sind immer remis, sagt man. Man sagt viel.|Im Bergladen habe ich Seilbahnkarten. Und Karten für das Brett.|Die Gondel ist einmal stehen geblieben, eine Nacht lang. Wir haben Blindschach gespielt.} #sprecher:haraldsen #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Gegenstände

=== pokal ===
An der Wand hängt ein Thermometer. Sonst nichts, keine Pokale. #sprecher:erzaehler
-> END

=== kaminfeuer ===
{~Das Feuer knackt. Daneben stapelt sich Holz bis unter die Decke.|Auf dem Kaminsims liegt ein Stapel Partieformulare, mit einem Stein beschwert.|Selbst im Sommer brennt hier ein Feuer. Es ist das Einzige, das Ward schmückt.} #sprecher:erzaehler
-> END

=== foto ===
Ein leerer Haken an der Wand. Was hier einmal hing, hat Ward abgenommen. #sprecher:erzaehler
-> END

=== teekanne ===
Auf dem runden Tisch steht ein Brett, auf dem eine Partie wartet. Die Teekanne auf der Kommode ist noch warm. #sprecher:erzaehler
-> END
// <<< Runde 6 (mittel-4)

// Gutachten M2.8: Moment bei Opposition im Clubkampf (Merkmal opposition, begegnungen.json).
=== clubkampf_ah ===
Zwei Könige, ein Feld dazwischen. Sie ist am Zug. #sprecher:erzaehler #musik:aus #pause:2
Ah. #sprecher:ward #stimmung:ueberrascht
-> END

// Revanche um eine bessere Nadel, die keine bessere Nadel brachte (Spieler-Durchlauf mit schwachem
// Spieler, 19.11.2026): Vorher folgte nur ein Alltagssatz, jetzt geht ward auf den Ausgang ein.
// Abgebrochen: keine Reaktion, weiter wie sonst.
=== ward_nach_revanche ===
~ revancheSummitCity = false
{
- ausgangSummitCityClubkampf == "sieg":
    Gewonnen, aber nicht besser als beim letzten Mal. Die Nadel bleibt. #sprecher:ward #stimmung:laechelt
- ausgangSummitCityClubkampf == "remis":
    Remis. Mehr gab die Stellung nicht her, die Nadel bleibt. #sprecher:ward #stimmung:neutral
- ausgangSummitCityClubkampf == "niederlage":
    Diesmal ich. Hast du gesehen, wo? #sprecher:ward #stimmung:laechelt
- else:
    -> ward
}
+ {nadelSummitCity < 3} [„Noch einmal.“]
    ~ revancheSummitCity = true
    ~ beginnePartie("summitCity.clubkampf")
    -> END
+ [„Nicht jetzt.“]
    -> END

// Rückmeldung nach der Erinnerung Hastings 1895 (runden.json „danach“): Bestanden führt zu Ward wie
// bisher; nicht bestanden sagt sie etwas dazu (vorher kam nur ihr Alltag, rueckmeldung.cjs).
=== hastings_danach ===
{erinnerungHastingsBestanden: -> ward}
Steinitz hätte auch nicht jeden Zug gefunden. Nicht beim ersten Mal. #sprecher:ward #stimmung:laechelt
+ [„Noch einmal.“]
    ~ beginneAufgaben("summitCity.erinnerungHastings")
    -> END
+ [„Nicht jetzt.“]
    Das Heft wartet. Es kann das gut. #sprecher:ward #stimmung:laechelt
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt ward zu manchen Stunden
// woanders hin (Parkbank in der Stadt, nicht im Sessel am Feuer);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== ward_unterwegs ===
// Spieltest Akt 4 (097): drachenfestVorbei nur in der Hütte setzen; auf der Parkbank verschwand
// solFest vor den Augen des Spielers, während Sol schon am Gipfelfelsen stand.
{not wardLektionGesehen and tageszeit == "abend": -> ward_lektion}
{
- tageszeit == "morgen":
    Eleanor Ward steht im Bergladen am Tisch und liest die Wetterkarte, eine Tasse Tee in der Hand. #sprecher:erzaehler
    Erst das Wetter, dann das Brett. Um neun in der Hütte. #sprecher:ward #stimmung:nachdenklich
- tageszeit == "tag":
    Eleanor Ward steht draußen auf dem Platz, die Hände in den Manteltaschen, und sieht den Kindern beim Spielen zu. #sprecher:erzaehler
    Mittag. Um eins sitze ich wieder in der Hütte. #sprecher:ward #stimmung:nachdenklich
- else:
    Eleanor Ward sitzt auf der Parkbank, ein Taschenschach auf den Knien, und spielt eine Stellung zu Ende. #sprecher:erzaehler
    Die Hütte ist zum Lernen. Die Bank ist zum Nachdenken. Morgen wieder. #sprecher:ward #stimmung:nachdenklich
}
-> END

// Spieltest Akt 4 (097): drachenfestVorbei nur in der Hütte setzen; auf der Parkbank verschwand
// solFest vor den Augen des Spielers, während Sol schon am Gipfelfelsen stand.
{not wardLektionGesehen: -> ward_lektion}
Eleanor Ward sitzt auf der Parkbank, ein Taschenschach auf den Knien, und spielt eine Stellung zu Ende. #sprecher:erzaehler
Die Hütte ist zum Lernen. Die Bank ist zum Nachdenken. Morgen wieder. #sprecher:ward #stimmung:nachdenklich
-> END

// Mama in der Hütte nach dem Gespräch mit Ward (orte.json summitCity.mutterHuette, Spieltest S5).
=== mutter_huette ===
{~Geh nur. Ich sitze hier gut.|Sie hat sich kein bisschen verändert. Ich schon.|Der Tee ist stark genug, um damit Türme zu tauschen.} #sprecher:mutter #stimmung:laechelt
-> END

// Pflichtpartie nach der Reihe (Wunsch des Autors 14.12.2026): Kit muss geschlagen werden, bevor
// der Clubchef spielt (quests.json, Ausgang nur Sieg). Rückmeldung in clubpartien.kit_partie_danach.
=== kit_partie ===
{ausgangSummitCityKitPartie == "": Quadrat und Opposition sitzen. Jetzt eine ganze Partie, bis zum letzten Bauern.|Noch eine? Das Feuer brennt noch.} #sprecher:kit #stimmung:laechelt
+ [Hinsetzen und spielen]
    ~ beginnePartie("summitCity.kitPartie")
    -> END
+ [„Später.“]
    -> END

// Pflichtpartie nach der Reihe (Wunsch des Autors 14.12.2026): Haraldsen muss geschlagen werden, bevor
// der Clubchef spielt (quests.json, Ausgang nur Sieg). Rückmeldung in clubpartien.haraldsen_partie_danach.
=== haraldsen_partie ===
{ausgangSummitCityHaraldsenPartie == "": Turmendspiele kannst du jetzt. Spiel eine ganze Partie mit mir, junger Mensch, ich hab heute frei.|Noch eine? Die Seilbahn fährt ohne mich.} #sprecher:haraldsen #stimmung:laechelt
+ [Hinsetzen und spielen]
    ~ beginnePartie("summitCity.haraldsenPartie")
    -> END
+ [„Später.“]
    -> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== kit_unterwegs ===
{
- tageszeit == "morgen":
    {kitGetroffen:Kit|Ein Mädchen mit Pudelmütze} steht am Marktstand und wartet auf einen heißen Kakao. #sprecher:erzaehler
    Ohne Kakao kein Endspiel. Um neun bin ich in der Hütte. #sprecher:kit #stimmung:laechelt
- tageszeit == "tag":
    {kitGetroffen:Kit|Ein Mädchen mit Pudelmütze} steht im Bergladen bei den Rucksäcken und probiert einen auf. #sprecher:erzaehler
    Mittag. Ich kaufe nichts, ich träume nur. Um eins in der Hütte. #sprecher:kit #stimmung:laechelt
- else:
    {kitGetroffen:Kit|Ein Mädchen mit Pudelmütze} sitzt auf einer Parkbank und zählt mit dem Finger Felder auf ihrem Knie ab. #sprecher:erzaehler
    Ich zähle Felder sogar im Schlaf. Morgen um neun in der Hütte. #sprecher:kit #stimmung:nachdenklich
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== haraldsen_unterwegs ===
{
- tageszeit == "morgen" or (tageszeit == "nacht" and stunde < 8):
    {haraldsenGetroffen:Haraldsen|Ein alter Mann mit weißem Bart} steht im Bergladen und lässt sich die Thermoskanne füllen. #sprecher:erzaehler
    Kaffee für die Gondel. Um neun läuft die Seilbahn. #sprecher:haraldsen #stimmung:laechelt
- else:
    {haraldsenGetroffen:Haraldsen|Ein alter Mann mit weißem Bart} steht unten an der Talstation und hört auf das Summen des Seils. #sprecher:erzaehler
    Erst die Gondel, dann das Brett. Ab vier bin ich in der Hütte. #sprecher:haraldsen #stimmung:laechelt
}
-> END
