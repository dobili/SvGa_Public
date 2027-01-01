// Weg 11 von Ghost Town zur Capital Arena: Karten „Seeufer“ und „Leuchtturm“ (Akt 4, Szene 102 der
// Story-Bibel, Abschnitt 28 und 29; Landschaft L7 König der Hügel).
//
// Stationen (W4): Leuchtturmwärter Abe Lindgren mit „König der Hügel“ (Variante, noch ohne Technik:
// Abe erklärt sie nur), Rätseltafel am Seeufer (Runde wegGhostCapital.tafel, Königsaktivität im
// Endspiel), Fund Leuchtturmlinse. Einstiege wie in orte.json: abe, zurueck_ghost, tafel,
// fund_linse. Die Ankunft erzählt capital-arena-aussen.ankunft_zu_fuss.
// Seit Runde 6 (Dokument 15, 2.13, Weltschachtag; Endpunkte der Sammelstränge 1.1 und 1.2):
// ereignis_weltschachtag, odette, wanderer, plakat_weltschachtag, seite12, weiter_leuchtturm
// (Sperre S12: fernpartieGespielt und novaBitteGehoert).
//
// Variablen: wegGhostCapitalTafelBestanden setzt die Hülle (R42), die übrigen setzt diese Datei.
// Den Fund merkt sich Ink zusätzlich selbst.

EXTERNAL beginneAufgaben(runde)
EXTERNAL beginneSimultan(kennung)
EXTERNAL zeigeVorfuehrung(kennung)
EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL gibFund(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreKoenigDerHuegelOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR wegGhostCapitalTafelBestanden = false
VAR wegGhostCapitalSimultanBestanden = false
VAR ausgangWegGhostCapitalSimultan5 = ""
VAR ausgangWegGhostCapitalMeisterproblem = ""
VAR weltschachtagBegonnen = false
VAR weltschachtagErledigt = false
VAR abeFunkpartie = false
VAR odetteGetroffen = false
VAR odetteAmSee = false
VAR finchKoenigErhalten = false
VAR finchErledigt = false
VAR wandererGetroffen = false
VAR wandererSeitenZurueck = 0
VAR angesehenPlakatWeltschachtag = false
VAR seite12Gefunden = false
// Q22-1 (6.12.2026): Für jede zurückgegebene Seite sagt der Wanderer einen Satz, wo sie lag oder was
// ihm an dem Blatt gefällt (Dokument 15, Abschnitt 1.2), höchstens drei je Besuch; gefundenSeiteNN setzt
// die Hülle beim Fund (regeln/dialogvariablen.ts).
CONST WANDERER_KOMMENTARE = 3
VAR gefundenSeite00 = false
VAR gefundenSeite01 = false
VAR gefundenSeite02 = false
VAR gefundenSeite03 = false
VAR gefundenSeite04 = false
VAR gefundenSeite05 = false
VAR gefundenSeite06 = false
VAR gefundenSeite07 = false
VAR gefundenSeite08 = false
VAR gefundenSeite09 = false
VAR gefundenSeite10 = false
VAR gefundenSeite11 = false
VAR gefundenSeite12 = false
VAR wandererSeite00Gelesen = false
VAR wandererSeite01Gelesen = false
VAR wandererSeite02Gelesen = false
VAR wandererSeite03Gelesen = false
VAR wandererSeite04Gelesen = false
VAR wandererSeite05Gelesen = false
VAR wandererSeite06Gelesen = false
VAR wandererSeite07Gelesen = false
VAR wandererSeite08Gelesen = false
VAR wandererSeite09Gelesen = false
VAR wandererSeite10Gelesen = false
VAR wandererSeite11Gelesen = false
VAR wandererSeite12Gelesen = false
VAR fernpartieGespielt = false
VAR novaBitteGehoert = false
VAR capitalZugang = false
VAR buchseiten = 0
VAR finchFiguren = 0
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Funde der fünfzehn Figuren (setzt die Hülle bei gibFund, regeln/dialogvariablen.ts).
VAR gefundenFinchBauerA = false
VAR gefundenFinchSpringerA = false
VAR gefundenFinchLaeuferA = false
VAR gefundenFinchBauerF = false
VAR gefundenFinchBauerG = false
VAR gefundenFinchBauerB = false
VAR gefundenFinchBauerH = false
VAR gefundenFinchTurmA = false
VAR gefundenFinchBauerC = false
VAR gefundenFinchLaeuferB = false
VAR gefundenFinchSpringerB = false
VAR gefundenFinchTurmB = false
VAR gefundenFinchBauerD = false
VAR gefundenFinchDame = false
VAR gefundenFinchBauerE = false
VAR abeGetroffen = false
VAR varianteKoenigDerHuegelGelernt = false
VAR logbuchSeiteGegeben = false
VAR ausgangWegGhostCapitalKoenigDerHuegel = ""
VAR endeWegGhostCapitalKoenigDerHuegel = ""
// Abe stellt sich beim ersten Auftritt vor, wo immer der ist (Lektorat Akt 4, Frage 4).
VAR abeVorgestellt = false
VAR linseGefunden = false
VAR angesehenFaehrterminal = false
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegGhostCapitalTafelVersucht = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR hierKarte = ""
VAR tageszeit = "tag"

// ---------------------------------------------------------------- Abe am Leuchtturm

=== abe ===
{not amplatz: -> abe_unterwegs}
{abeGetroffen:
    {~Bei Sturm suchen die Kapitäne das Licht. Bei dir ist es die Mitte.|Der Turm ist hundert Jahre alt, die Stufen auch. Ich zähle sie jeden Tag.|{abschiedGesehen:Ich hab es im Radio gehört. Dein König war im Hafen.|Viel Glück in der Arena. Bring den König in den Hafen.}} #sprecher:abe #stimmung:laechelt
    -> abe_angebot
}
~ abeGetroffen = true
{not varianteKoenigDerHuegelGelernt:
    ~ lehreKoenigDerHuegelOffen = true
}
~ varianteKoenigDerHuegelGelernt = true
// Roman Kapitel 60: König der Hügel; Ambrose: „Wie wir alle.“ Es klingt nicht traurig.
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 12): Abe hält im Bild ein Fernrohr, das Netz hängt am Gestell, der Turm ist rot mit weißem Band.
Vor dem Leuchtturm, rot mit weißem Band, steht {abeVorgestellt:Abe|ein Mann} neben einem Netz zum Trocknen, ein Fernrohr in der Hand, und sieht aufs Wasser. #sprecher:erzaehler #musik:leuchtturm
{not abeVorgestellt:
    ~ abeVorgestellt = true
    Abe Lindgren. Ich pass auf den Turm auf, und der Turm passt auf die Schiffe auf. #sprecher:abe #stimmung:laechelt
}
König der Hügel. Kennst du das? #sprecher:abe #stimmung:laechelt
Wer seinen König zuerst in die Mitte bringt, auf eines von den vier Feldern, hat gewonnen. #sprecher:abe #stimmung:laechelt
Die Kapitäne haben das hier gespielt, wenn sie auf besseres Wetter gewartet haben. Der König muss in den Hafen. #sprecher:abe #stimmung:laechelt
{not abschiedGesehen:
    Der König muss zum Leuchtturm. Wie wir alle. #sprecher:ambrose #stimmung:froh
    Es klingt nicht traurig. Du tust, als hättest du es nicht gehört. #sprecher:erzaehler
}
-> abe_angebot

// König der Hügel wirklich spielen (Auftrag des Hauptchats, 26.11.2026; vorher nur erzählt).
=== abe_angebot ===
+ [Eine Partie spielen]
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 12): Das Brett liegt im Bild schon auf der Kiste.
    Abe klappt das Fernrohr zusammen und rückt das Brett auf der Kiste zurecht. #sprecher:erzaehler
    {lehreKoenigDerHuegelOffen: -> lehre_abe}
    ~ beginnePartie("wegGhostCapital.koenigDerHuegel")
    -> END
+ [„Ein andermal.“]
    Der Turm steht noch eine Weile. #sprecher:abe #stimmung:laechelt
    -> END

=== abe_koenigderhuegel_danach ===
{lehrpartieGespielt: -> lehre_abe_danach}
{ausgangWegGhostCapitalKoenigDerHuegel:
- "sieg":
    {endeWegGhostCapitalKoenigDerHuegel == "matt":Matt statt Hafen. Auch so kommt man bei dem Wetter heim. Respekt.|Im Hafen. Bei dem Wetter, Respekt.} #sprecher:abe #stimmung:froh
    {not logbuchSeiteGegeben:
        ~ logbuchSeiteGegeben = true
        Er reißt eine Seite aus seinem Logbuch und schreibt etwas darauf. {endeWegGhostCapitalKoenigDerHuegel == "matt":„Heute ging ein König im Sturm unter.“|„Heute kam der König in den Hafen.“} #sprecher:erzaehler
        ~ gibFund("logbuchSeite")
    }
    -> abe_angebot
- "remis":
    Keiner im Hafen. Dann wartet ihr beide auf besseres Wetter. #sprecher:abe #stimmung:laechelt
    -> abe_angebot
- else:
    {endeWegGhostCapitalKoenigDerHuegel == "variante":Mein König war zuerst in der Mitte. Deiner hat zu lange am Ufer gewartet.|Deiner hat den Hafen nicht gesehen. Das kommt vor, bei dem Wetter.} #sprecher:abe #stimmung:laechelt
    -> abe_angebot
}
-> END

// ---------------------------------------------------------------- Rätseltafel, Fund und Rückweg

=== tafel ===
{wegGhostCapitalTafelBestanden:
    Auf der Tafel am Uferweg hat jemand mit Kreide einen Leuchtturm gemalt. Darunter: „Gelöst“. #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegGhostCapitalTafelVersucht: Auf der Tafel stehen noch deine Striche vom letzten Versuch. Ganz gelöst ist sie nicht. #sprecher:erzaehler}
Am Uferweg steht eine Tafel mit drei Diagrammen: „Im Endspiel ist der König eine Figur. Bring ihn nach vorn!“ #sprecher:erzaehler
+ [Die Aufgaben lösen]
    ~ beginneAufgaben("wegGhostCapital.tafel")
    -> END
+ [Weitergehen]
    -> END

=== fund_linse ===
{linseGefunden:
    Wo die Linse stand, ist nur noch ein heller Fleck im Staub. #sprecher:erzaehler
    -> END
}
Im Wärterhaus steht eine alte Linse aus dickem Glas auf einem Ständer, fast so groß wie ein Kind. #sprecher:erzaehler
{not abeVorgestellt:
    ~ abeVorgestellt = true
    Ein Mann mit Netznadel steht in der Tür und kommt herein. #sprecher:erzaehler #gehe:abeWaerterhaus>held
    Abe Lindgren, ich pass hier auf den Turm auf. #sprecher:abe #stimmung:laechelt
}
// Plausibilität (11.12.2026): Abe hat einen Grund, die Linse herzugeben (die neue brennt, die alte soll nicht im Schuppen verstauben).
Die hat hundert Schiffe heimgebracht. Seit die neue brennt, steht sie hier nur im Staub. #sprecher:abe #stimmung:laechelt #gehe:abeWaerterhaus>held
Du bist unterwegs nach Hause, irgendwann. Nimm sie mit, dann leuchtet sie noch einem heim. #sprecher:abe #stimmung:laechelt
{not abeGetroffen:
    Draußen am Turm steht mein Brett. Komm vorbei, bevor du weiterziehst. #sprecher:abe #stimmung:laechelt
}
~ gibFund("leuchtturmlinse")
// Erst am Ende (fruehabgang.py, 12.12.2026): Die Variable beendet Abes wenn, er kommt vorher herein.
~ linseGefunden = true
-> END

=== zurueck_ghost ===
Der Weg führt zurück nach Westen, nach Ghost Town. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Sperre S12 am Seeufer (Runde 6)

=== weiter_leuchtturm ===
~ capitalZugang = fernpartieGespielt and novaBitteGehoert
{not capitalZugang:
    Der Wachmann schiebt einen Absperrbock vor den Uferweg. #sprecher:erzaehler
    „Heute nur für Gemeldete. Morgen vielleicht.“ #sprecher:erzaehler
    Du denkst an Ghost Town. Und an Nova. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Der Weltschachtag (Runde 6)
// Dokument 15, 2.13. Simultan gegen fünf Bekannte (partieformen.json, wegGhostCapital.simultan: fünf
// Stellungsduelle aus Kapitel 6, Abschnitt 6.8, „Den Vorteil verwerten“; drei Punkte bestehen),
// Abes Partie gegen das Publikum (erzählt).

=== ereignis_weltschachtag ===
{
- weltschachtagErledigt: -> weltschachtag_danach
- wegGhostCapitalSimultanBestanden: -> weltschachtag_abschluss
- ausgangWegGhostCapitalSimultan5 != "" and ausgangWegGhostCapitalSimultan5 != "abgebrochen": -> weltschachtag_nochmal
- weltschachtagBegonnen: -> weltschachtag_angebot
}
~ weltschachtagBegonnen = true
Am Ufer steht eine Bühne mit zwei Fahnen, schwarz und weiß. Davor eine lange Tafel mit fünf Brettern. Die fünf Gegner sitzen schon; die meisten von ihnen kennst du. #sprecher:erzaehler
// Plausibilität Nebenquests (11.12.2026): Grund, warum die Gegner aus fünf Städten am See sitzen.
{abschiedGesehen:Sie waren alle bei der Meisterschaft in der Capital Arena und bleiben noch ein paar Tage am See.|Sie sind alle unterwegs zur Meisterschaft in der Capital Arena.} Die Sonderfähre zum Weltschachtag hat sie hier abgesetzt. #sprecher:erzaehler
{not abeVorgestellt:
    ~ abeVorgestellt = true
    Abe Lindgren, Leuchtturmwärter. Heute bin ich auch Schiedsrichter. #sprecher:abe #stimmung:laechelt
}
Weltschachtag! Am 20. Juli 1924 wurde der Weltschachbund gegründet, und heute spielt das ganze Ufer. #sprecher:abe #stimmung:laechelt
Fünf Bretter, fünf Gegner, und du gehst von Brett zu Brett. Wie die großen Meister. #sprecher:abe #stimmung:laechelt
An jedem Brett steht schon eine Stellung, in der du besser stehst. Jetzt musst du es nur noch nach Hause bringen. #sprecher:abe #stimmung:laechelt
-> weltschachtag_angebot

// Die fünf Gegner an der langen Tafel (Befund des Autors, 28.12.2026: dort saßen Fremde). Jeder sitzt an
// dem Brett, an dem man gegen ihn spielt (simultan1 bis simultan5 von links nach rechts). Wer zuerst
// jemanden an der Tafel anspricht, wird zu Abe geschickt; danach beginnt das Simultan auch hier.
=== tafel_slick ===
{
- wegGhostCapitalSimultanBestanden: -> weltschachtag_abschluss
- ausgangWegGhostCapitalSimultan5 != "" and ausgangWegGhostCapitalSimultan5 != "abgebrochen": -> tafel_nochmal
}
Fünf Bretter auf einmal? Dann wirst du an meinem müde sein. #sprecher:slick #stimmung:laechelt
-> tafel_weiter

=== tafel_big_joe ===
{
- wegGhostCapitalSimultanBestanden: -> weltschachtag_abschluss
- ausgangWegGhostCapitalSimultan5 != "" and ausgangWegGhostCapitalSimultan5 != "abgebrochen": -> tafel_nochmal
}
Du läufst, ich sitze. So gefällt mir Schach. #sprecher:bigJoe #stimmung:laechelt
-> tafel_weiter

=== tafel_okafor ===
{
- wegGhostCapitalSimultanBestanden: -> weltschachtag_abschluss
- ausgangWegGhostCapitalSimultan5 != "" and ausgangWegGhostCapitalSimultan5 != "abgebrochen": -> tafel_nochmal
}
An meinem Brett hast du Schwarz. Lass dir Zeit, hier flüstert nur der See. #sprecher:okafor #stimmung:laechelt
-> tafel_weiter

=== tafel_celeste ===
{
- wegGhostCapitalSimultanBestanden: -> weltschachtag_abschluss
- ausgangWegGhostCapitalSimultan5 != "" and ausgangWegGhostCapitalSimultan5 != "abgebrochen": -> tafel_nochmal
}
Heute ohne Laptop. Nur das Brett und die Wellen. #sprecher:celeste #stimmung:laechelt
-> tafel_weiter

=== tafel_hollis ===
{
- wegGhostCapitalSimultanBestanden: -> weltschachtag_abschluss
- ausgangWegGhostCapitalSimultan5 != "" and ausgangWegGhostCapitalSimultan5 != "abgebrochen": -> tafel_nochmal
}
Ich spiele nur draußen. Hier passt alles. #sprecher:hollis #stimmung:laechelt
-> tafel_weiter

=== tafel_nochmal ===
Das reicht noch nicht, drei Punkte müssen es sein. Die Bretter sind schon wieder aufgestellt. #sprecher:erzaehler
-> tafel_weiter

=== tafel_weiter ===
{not weltschachtagBegonnen:
    Vorn an der Bühne steht der Schiedsrichter. Erst mit ihm geht es los. #sprecher:erzaehler
    -> END
}
+ [Das Simultan beginnen]
    ~ beginneSimultan("wegGhostCapital.simultan")
    -> END
+ [Noch nicht]
    -> END

=== weltschachtag_angebot ===
+ [Das Simultan beginnen]
    ~ beginneSimultan("wegGhostCapital.simultan")
    -> END
+ [„Gleich. Erst ein Eis.“]
    Das Eis schmilzt, die Bretter nicht. Wir warten. #sprecher:abe #stimmung:laechelt #schwenk:abeUfer
    -> END

=== weltschachtag_nochmal ===
Nicht ganz. Ein Vorteil ist wie ein Fisch an der Angel: Man muss ihn noch an Land ziehen – noch eine Runde? #sprecher:abe #stimmung:laechelt #schwenk:abeUfer
-> weltschachtag_angebot

=== weltschachtag_abschluss ===
Fünf Bretter, fünf Hände über dem Tisch. Alle klatschen, auch die, die verloren haben. #sprecher:erzaehler
Und jetzt die Partie gegen die Welt. Ich spiele gegen alle hier, jeder stimmt über den nächsten Zug ab. #sprecher:abe #stimmung:laechelt #schwenk:abeUfer
Du darfst einmal vorschlagen. #sprecher:abe #stimmung:laechelt
+ [Den Springer ins Zentrum vorschlagen]
    -> weltschachtag_funk
+ [Die Rochade vorschlagen]
    -> weltschachtag_funk

=== weltschachtag_funk ===
~ abeFunkpartie = true
Das Publikum hebt die Hände. Dein Zug gewinnt die Abstimmung. #sprecher:erzaehler
Abe kratzt sich am Kopf und lächelt. #sprecher:erzaehler
Gut gestimmt. Das geht ins Logbuch. #sprecher:abe #stimmung:laechelt #schwenk:abeUfer
Und ein Foto für dich, damit du den Tag nicht vergisst. #sprecher:abe #stimmung:laechelt
~ gibFund("fotoWeltschachtag")
{not abschiedGesehen:
    So viele Menschen an einem Brett. So war es früher am Kai, an den Fässern. #sprecher:ambrose #stimmung:friedlich
}
// Erst am Schluss: Dann gehen Abe und die fünf Gegner; wer vorher neu lädt, bekommt den Abschluss noch einmal.
~ weltschachtagErledigt = true
-> END

=== weltschachtag_danach ===
{~Die Bühne steht noch, und die Bretter bleiben bis zum Abend.|Am Eiswagen gibt es heute Sorte „Rochade“: Vanille mit Schokoladenkern.|Abe funkt die Partie gegen die Welt noch über das ganze Land.} #sprecher:erzaehler
-> END

=== plakat_weltschachtag ===
{angesehenPlakatWeltschachtag:
    „20. Juli. Weltschachtag am Seeufer.“ #sprecher:erzaehler
    -> END
}
~ angesehenPlakatWeltschachtag = true
Am Fuß des Leuchtturms steht ein Aufsteller: „20. Juli. Weltschachtag am Seeufer. Alle Bretter willkommen.“ #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Odette Finch (Ende der Finch-Jagd, 15, 1.1)
// Fünfzehn Figuren: zehn an den Wegen, je eine im Steinbruch, in der Sternwarte, auf der Pelikaninsel,
// auf der Hochebene und im Bayou; den König gibt Odette selbst. Odette zählt die Funde der Hülle
// (gefundenFinch…), nicht finchFiguren: Ein Fund steht sofort im Spielstand, so kann kein Neuladen
// mitten in einem Fund-Dialog die Zählung verstellen (Chaos-Prüfung, 14.11.2026). Ihr Hinweis nennt
// das Versteck der ersten fehlenden Figur, damit niemand die ganze Welt absuchen muss. Ab 15 Figuren stellt sie Schwarz auf: das Meisterproblem
// ist die Falle von Légal mit allen 16 weißen Figuren (Vorführung finchFalle, Lösung 5.Sxe5!), hier als
// Stellungsduell wegGhostCapital.meisterproblem, bis die Form „Weiß zieht und gewinnt“ fertig ist.

=== odette ===
{not amplatz: -> odette_unterwegs}
{
- finchErledigt: -> odette_danach
- ausgangWegGhostCapitalMeisterproblem == "sieg": -> odette_geloest
- finchKoenigErhalten: -> odette_nochmal
- finchGefunden() >= 15: -> odette_koenig
- not odetteGetroffen: -> odette_erstes
- else: -> odette_hinweis
}

=== odette_erstes ===
~ odetteGetroffen = true
~ odetteAmSee = true
Neben der Bank steht eine alte Dame und lacht, als sie dich sieht. #sprecher:erzaehler
Odette Finch. Mein Wohnmobil heißt Gambit, und ich warte hier auf jemanden, der meine Figuren findet. #sprecher:odette #stimmung:laechelt
-> odette_hinweis

=== odette_hinweis ===
{finchGefunden() == 0:
    Sechzehn weiße Figuren aus Buchsbaum, fünfzehn davon liegen an den Wegen. Wo ein kleiner Fink sitzt, lohnt sich ein Blick. #sprecher:odette #stimmung:laechelt
- else:
    {finchGefunden()} von 15 hast du. Ich verrate dir eine: Sie steckt {finchVersteck()}. #sprecher:odette #stimmung:laechelt
}
-> END

// Wie viele der fünfzehn Figuren gefunden sind (Funde der Hülle).
=== function finchGefunden() ===
~ return eins(gefundenFinchBauerA) + eins(gefundenFinchSpringerA) + eins(gefundenFinchLaeuferA) + eins(gefundenFinchBauerF) + eins(gefundenFinchBauerG) + eins(gefundenFinchBauerB) + eins(gefundenFinchBauerH) + eins(gefundenFinchTurmA) + eins(gefundenFinchBauerC) + eins(gefundenFinchLaeuferB) + eins(gefundenFinchSpringerB) + eins(gefundenFinchTurmB) + eins(gefundenFinchBauerD) + eins(gefundenFinchDame) + eins(gefundenFinchBauerE)

=== function eins(wahr) ===
{wahr:
    ~ return 1
}
~ return 0

// Das Versteck der ersten fehlenden Figur in der Reihenfolge der Reise.
=== function finchVersteck() ===
{
- not gefundenFinchBauerA:
    ~ return "an der Bank am Flussweg, gleich hinter Maple Falls"
- not gefundenFinchSpringerA:
    ~ return "in einem hohlen Baumstamm am Weg nach Riverton"
- not gefundenFinchLaeuferA:
    ~ return "am Fuß der Brücke auf dem Weg nach Ironwood"
- not gefundenFinchBauerF:
    ~ return "im Alten Steinbruch"
- not gefundenFinchBauerG:
    ~ return "in der Sternwarte am Canyon"
- not gefundenFinchBauerB:
    ~ return "in einem Blumenkübel an der Raststätte der Schnellstraße nach Silicon Bay"
- not gefundenFinchBauerH:
    ~ return "auf der Pelikaninsel"
- not gefundenFinchTurmA:
    ~ return "im Kasten mit den Rettungsringen am Fähranleger, an der Küste nach Port Delacroix"
- not gefundenFinchBauerC:
    ~ return "an einer Reuse am Steg im Bayou"
- not gefundenFinchLaeuferB:
    ~ return "in einem Felsspalt am Felsbogen im Canyon"
- not gefundenFinchSpringerB:
    ~ return "im Blumenkasten am Motel auf dem Weg hinauf in die Berge"
- not gefundenFinchTurmB:
    ~ return "in der Kiste mit den Sportgeräten an der Schule auf der Hochebene"
- not gefundenFinchBauerD:
    ~ return "unter einem Steg am Geysirbecken"
- not gefundenFinchDame:
    ~ return "in einer Astgabel bei den Riesenbäumen am Fernwanderweg"
- not gefundenFinchBauerE:
    ~ return "an der Aussicht am Canyonrand auf dem Weg zum Echo Canyon"
- else:
    ~ return "schon bei dir"
}

=== odette_koenig ===
~ finchKoenigErhalten = true
Alle fünfzehn! Du bist schneller als die letzten drei zusammen. #sprecher:odette #stimmung:ueberrascht
Hier ist der weiße König. Den hatte ich die ganze Zeit in der Tasche. #sprecher:odette #stimmung:laechelt
Jetzt stelle ich Schwarz auf. #sprecher:odette #stimmung:laechelt
~ gibFund("finchKoenig")
Weiß zieht und gewinnt. Finchs letzte Falle, und die älteste. #sprecher:odette #stimmung:nachdenklich
+ [Das Meisterproblem lösen]
    ~ beginnePartie("wegGhostCapital.meisterproblem")
    -> END
+ [„Ich komme wieder.“]
    Ich laufe nicht weg. Mein Wohnmobil auch nicht, es springt schlecht an. #sprecher:odette #stimmung:lacht
    -> END

=== odette_nochmal ===
Noch einmal? Weiß zieht und gewinnt. #sprecher:odette #stimmung:laechelt
Sieh dir den Springer an, und dann sieh dir deine Dame an. #sprecher:odette #stimmung:laechelt
+ [Das Meisterproblem noch einmal versuchen]
    ~ beginnePartie("wegGhostCapital.meisterproblem")
    -> END
+ [„Ein andermal.“]
    -> END

=== odette_geloest ===
~ finchErledigt = true
Gelöst! Dann gehört der Satz dir. #sprecher:odette #stimmung:laechelt
Finchs Buchsbaum, sechzehn Weiße, sechzehn Schwarze. #sprecher:odette #stimmung:laechelt
~ gibFund("finchsBuchsbaum")
Und jetzt zeige ich dir, woher die Falle kommt. Légal hat sie um 1750 in Paris gestellt. #sprecher:odette #stimmung:laechelt
~ zeigeVorfuehrung("finchFalle")
{not abschiedGesehen:
    Ein Problem will gelöst werden. Dieses hat lange gewartet. #sprecher:ambrose #stimmung:friedlich
}
-> END

=== odette_danach ===
{~Ich komponiere schon das nächste. Diesmal verstecke ich es auf dem Mond.|Gambit springt wieder an. Vielleicht fahre ich ans Meer.|Wer eine Falle baut, freut sich am meisten, wenn jemand herausfindet.} #sprecher:odette #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Der Wanderer (Buchseiten, 15, 1.2)
// Er sitzt am Weg neben der Tafel. Für jede Seite fünf Münzen (über den Fund); hier dankt er nur.
// Das gedruckte Buch schenkt er nach dem Finale in Capital (capital-arena-aussen.wanderer_buch).

=== wanderer ===
{
- buchseiten == 0 and not wandererGetroffen: -> wanderer_erstes
- buchseiten > wandererSeitenZurueck: -> wanderer_seiten
- else: -> wanderer_danach
}

=== wanderer_erstes ===
~ wandererGetroffen = true
Auf der Bank am Weg sitzt ein Mann mit gelbem Rucksack und zählt die Seiten in seinem Buch. #sprecher:erzaehler
Mein altes Schachbuch. Es fällt auseinander, und auf jedem Weg hat der Wind mir eine Seite genommen. Dreizehn fehlen. #sprecher:wanderer #stimmung:nachdenklich
-> END

=== wanderer_seiten ===
{not wandererGetroffen: Auf der Bank am Weg sitzt ein Mann mit gelbem Rucksack und zählt die Seiten in seinem Buch. Dann sieht er, was du in der Hand hast. #sprecher:erzaehler}
~ wandererGetroffen = true
~ wandererSeitenZurueck = buchseiten
Du hast meine Seiten! Warte, ich streiche sie glatt, jede einzelne. #sprecher:wanderer #stimmung:ueberrascht
~ temp kommentiert = 0
~ temp uebrig = 0
{gefundenSeite00 and not wandererSeite00Gelesen:
    ~ wandererSeite00Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        Die aus dem Gras an der Landstraße. Sie ist mir als erste davongeflogen, gleich hinter Maple Falls. #sprecher:wanderer #stimmung:laechelt
        Noch steht alles an seinem Platz. Von hier aus ist jede Partie möglich. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite00
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite01 and not wandererSeite01Gelesen:
    ~ wandererSeite01Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        Schotter in den Ecken. Die lag am Bahndamm, oder? Der Zug hat sie sicher ein Stück mitgenommen. #sprecher:wanderer #stimmung:laechelt
        Der König, der früh spazieren geht. Ich hab's auch einmal gemacht, nur einmal. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite01
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite02 and not wandererSeite02Gelesen:
    ~ wandererSeite02Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        // Plausibilität Nebenquests (11.12.2026): Er verliert die Seiten selbst unterwegs (wanderer_erstes); diese riss ihm der Wind auf der Fähre weg.
        Salz am Rand. Die hat mir der Wind auf der Fähre aus der Hand gerissen. Ich dachte, sie ist im Meer. #sprecher:wanderer #stimmung:laechelt
        Der Läufer drückt, und Schwarz fragt mit dem Bauern zurück. So reden zwei, die sich lange kennen. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite02
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite03 and not wandererSeite03Gelesen:
    ~ wandererSeite03Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        Die von der Hochebene. Da oben weht es so, dass man jede Stellung im Kopf behalten muss. #sprecher:wanderer #stimmung:laechelt
        Ein Bauer weg, dafür offene Wege. Mutige Leute haben so angefangen. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite03
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite04 and not wandererSeite04Gelesen:
    ~ wandererSeite04Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        Ein Kaffeerand. Natürlich, der Rastplatz. Wer dort wartet, rechnet gern. #sprecher:wanderer #stimmung:laechelt
        Ein Läufer, der sich zu wohl fühlt. Zwei Bauernzüge, und er kommt nie mehr heraus. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite04
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite05 and not wandererSeite05Gelesen:
    ~ wandererSeite05Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        Moos auf der Rückseite. Im Bayou trocknet nichts. Die lege ich heute Nacht unter die Matratze. #sprecher:wanderer #stimmung:laechelt
        Zwei Bauern hintereinander. Sie decken sich nicht und stehen sich im Weg. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite05
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite06 and not wandererSeite06Gelesen:
    ~ wandererSeite06Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        Roter Staub. Die hat unter dem Felsbogen gelegen, das sehe ich an der Farbe. #sprecher:wanderer #stimmung:laechelt
        Die Ketten sind verhakt. Jetzt rennt jeder auf seiner Seite, und wer zuerst ankommt, gewinnt. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite06
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite07 and not wandererSeite07Gelesen:
    ~ wandererSeite07Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        Die vom Kanal, und trocken geblieben. Das hätte ich ihr nicht zugetraut. #sprecher:wanderer #stimmung:laechelt
        Ein Springer, König und Dame zugleich. Mehr braucht man nicht für einen guten Tag. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite07
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite08 and not wandererSeite08Gelesen:
    ~ wandererSeite08Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        Ein Reifenabdruck quer über die Figuren. Sie stehen trotzdem alle noch auf ihren Feldern. #sprecher:wanderer #stimmung:laechelt
        Erst kommt der König, dann der Bauer. Wer das umdreht, behält oft nur den König. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite08
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite09 and not wandererSeite09Gelesen:
    ~ wandererSeite09Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        Die hat im Sturmkeller Schutz gesucht. Kluges Blatt. #sprecher:wanderer #stimmung:laechelt
        Turmendspiele sind fast immer remis, sagt man. Das Fast hat mich viele Partien gekostet. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite09
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite10 and not wandererSeite10Gelesen:
    ~ wandererSeite10Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        Zwischen den Mammutbäumen? Dort sieht jede Stellung klein aus. Hier wieder groß. #sprecher:wanderer #stimmung:laechelt
        Ein König, der zwei Dinge zugleich tut: den fremden Bauern jagen und dem eigenen helfen. Und am Ende reicht es. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite10
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite11 and not wandererSeite11Gelesen:
    ~ wandererSeite11Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        Ölflecken. Die hat in einer alten Werkstatt übernachtet. #sprecher:wanderer #stimmung:laechelt
        Die Partie aus der Opernloge. Weiß hat entwickelt, Schwarz hat Bauern gezählt. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite11
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite12 and not wandererSeite12Gelesen:
    ~ wandererSeite12Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        Noch feucht vom See. Fast hätte ich sie aufgegeben. #sprecher:wanderer #stimmung:laechelt
        Am Ende fragt man immer dasselbe: Was droht, was will ich? Danach zieht es sich leichter. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite12
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{uebrig > 0:
    Die übrigen lese ich später in Ruhe. #sprecher:wanderer #stimmung:laechelt
}
{buchseiten >= 13:
    Alle dreizehn. Jetzt lasse ich sie wieder einbinden. #sprecher:wanderer #stimmung:laechelt
    Komm mich auf dem Vorplatz der Capital Arena besuchen. #sprecher:wanderer #stimmung:laechelt
- else:
    {buchseiten} von 13. Der Rest liegt noch irgendwo zwischen hier und Maple Falls. #sprecher:wanderer #stimmung:laechelt
}
-> END

=== wanderer_danach ===
{~Jede Seite hat ihren eigenen Weg genommen. Ich hätte sie festbinden sollen.|Das Buch trage ich seit Jahren mit mir herum. Auf jeder Seite steht eine Stellung, die mir etwas bedeutet.|Der Wind hier ist freundlicher. Er nimmt nur Hüte.} #sprecher:wanderer #stimmung:laechelt
{wandererSeitenZurueck < 13: Dreizehn waren es, {wandererSeitenZurueck} davon habe ich wieder. {wandererSeitenZurueck == 12:Eine liegt noch|Die anderen liegen} an den Wegen zwischen den Städten, wo der Wind sie abgelegt hat. #sprecher:wanderer #stimmung:nachdenklich}
-> END

=== seite12 ===
{seite12Gefunden:
    Am Anleger schaukelt nur noch das Wasser. #sprecher:erzaehler
    -> END
}
Am Anleger klebt ein Blatt an einem Pfosten. Eine lose Seite mit einem einzigen Schachdiagramm. #sprecher:erzaehler
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Mit Bleistift darunter: „Was droht? Was will ich? Erst dann ziehen.“ #sprecher:erzaehler #brett:fund.seite12
~ seite12Gefunden = true
~ buchseiten = buchseiten + 1
~ gibFund("seite12")
-> END

// ---------------------------------------------------------------- Ansehen am Seeufer (Runde 6)

=== faehrterminal ===
{angesehenFaehrterminal:
    Am Fahrplan hängt ein Zettel: „Sonderfahrt am 20. Juli, Weltschachtag.“ #sprecher:erzaehler
    -> END
}
~ angesehenFaehrterminal = true
Ein kleines Fährterminal mit einem Fahrplan unter Glas. Die Fähre fährt zweimal am Tag über den See, sonntags dreimal. #sprecher:erzaehler
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt odette zu manchen Stunden
// woanders hin (Bank am Seeufer);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== odette_unterwegs ===
{
- tageszeit == "morgen":
    Odette Finch steht am Seeufer, die Hosenbeine hochgekrempelt, und wirft Brotkrumen für die Finken ins Gras. #sprecher:erzaehler
    Morgens kommen die Finken zuerst. Um neun bin ich am Leuchtturm. #sprecher:odette #stimmung:laechelt
- tageszeit == "tag":
    Odette Finch steht an einem flachen Felsen und isst ein Butterbrot. Die Krümel lässt sie für die Finken liegen. #sprecher:erzaehler
    Mittag. Die Finken und ich teilen. #sprecher:odette #stimmung:laechelt
- else:
    Odette Finch sitzt auf einer Bank am Seeufer, eine Decke über den Knien, und streut Brotkrumen ins Gras. Für morgen früh. #sprecher:erzaehler
    Setz dich ruhig. Der See ist groß genug für zwei. #sprecher:odette #stimmung:laechelt
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== abe_unterwegs ===
{hierKarte == "wegGhostCapital.waerterhaus":
    {abeGetroffen:Abe|Ein alter Mann in Wärterjacke} steht im Wärterhaus am Tisch und knöpft sich die Jacke zu. #sprecher:erzaehler
    Mats hatte die Nacht, ich habe den Tag. Um zehn bin ich am Turm. #sprecher:abe #stimmung:laechelt
    -> END
}
{abeGetroffen:Abe|Ein alter Mann in Wärterjacke} steht am Seeufer und sieht zum Leuchtturm hinüber, die Hände auf dem Rücken. #sprecher:erzaehler
Mittag. Um zwei bin ich wieder am Turm. #sprecher:abe #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_abe ===
Die erste Fahrt machen wir bei ruhiger See. Ich lasse dir Platz, und sie zählt nicht. #sprecher:abe #stimmung:laechelt
+ [„Eine Lehrpartie.“]
    ~ lehreKoenigDerHuegelOffen = false
    ~ beginneLehrpartie("wegGhostCapital.koenigDerHuegel")
    -> END
+ [„Gleich richtig.“]
    ~ lehreKoenigDerHuegelOffen = false
    ~ beginnePartie("wegGhostCapital.koenigDerHuegel")
    -> END

=== lehre_abe_danach ===
{lehrpartieAusgang:
- "sieg": Angekommen. Jetzt kennst du die Einfahrt. #sprecher:abe #stimmung:froh
- "remis": Remis bei ruhiger See. Das ist auch gut für die Nerven. #sprecher:abe #stimmung:laechelt
- "abgebrochen":
    ~ lehreKoenigDerHuegelOffen = true
    Kein Problem. Die Lehrpartie läuft nicht weg. #sprecher:abe #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Umgedreht? Ein kluger Kapitän weiß, wann er wartet.|Bei ruhiger See gekentert, das passiert. Halte die Mitte im Auge.} #sprecher:abe #stimmung:nachdenklich
}
Jetzt aber richtig? #sprecher:abe #stimmung:laechelt
+ [„Jetzt richtig.“]
    ~ beginnePartie("wegGhostCapital.koenigDerHuegel")
    -> END
+ [„Nicht jetzt.“]
    -> END
