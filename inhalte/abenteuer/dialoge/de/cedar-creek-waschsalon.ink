// Ort: Waschsalon von Cedar Creek (Akt 1). Figur: Mr. Boateng. Gegenstand: Trockner.
//
// Szene der Story-Bibel (docs/spiel/05_Story_Bibel.md, Abschnitt 4): 17 Die Stellung auf dem
// Trockner (Rätsel-Quest cedarCreek.trockner, Grundreihenmatt in zwei, Kapitel 7, Abschnitt 7.4).
// Einstiege wie in orte.json: „boateng“, „trockner“. Die Quest beginnt mit dem ersten Gespräch
// (Knoten boateng_erstes_treffen); der Trockner bietet das Rätsel erst danach an, damit die Runde
// nicht vor dem Start der Quest gelöst wird.
// trocknerStellungBestanden setzt die Hülle (regeln/dialogvariablen.ts).

EXTERNAL beginneAufgaben(runde)
EXTERNAL schalteSteckbrief(gegner, zeile)

VAR boatengGetroffen = false
VAR boatengLagos = false
VAR trocknerStellungBestanden = false
VAR maeGetroffen = false
VAR formularGefunden = false
VAR formularEntziffert = false
VAR okaforGetroffen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
VAR hierKarte = ""
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

=== boateng ===
{not amplatz: -> boateng_unterwegs}
{
- not boatengGetroffen: -> boateng_erstes_treffen
- formularGefunden and not formularEntziffert: -> boateng_formular
- trocknerStellungBestanden and not boatengLagos: -> boateng_lagos
- trocknerStellungBestanden: -> boateng_alltag
- else: -> boateng_wartet
}

=== boateng_erstes_treffen ===
// Runde 11 (VC45, VC51, Roman Kapitel 11): Bild statt Vorstellung; das Brummen von Anfang an.
// Dauergeräusch und Radio kommen von der Karte (waschmaschine, 21_Klangplan.md B1).
~ boatengGetroffen = true
// Auftragslogik (1.12.2026): Vorher „Mrs. Okafor hat dich mit einem Sack Tischdecken herübergeschickt“,
// ohne dass sie je darum gebeten hätte und ohne Übergabe. Der Waschsalon liegt einfach gegenüber.
Maschinen brummen, warme Luft, es riecht nach Seife. Am Ladentisch neben dem Automaten steht ein alter Mann mit sehr großen, ruhigen Händen, neben sich einen Korb voll bunter Wäsche. #sprecher:erzaehler #klang:waschmaschine
Die Stellung da steht seit Montag. #sprecher:boateng #stimmung:nachdenklich
Die Maschine schleudert, du denkst. Beides braucht zwölf Minuten. #sprecher:boateng #stimmung:laechelt
Auf dem Trockner dort klebt jede Woche eine neue Stellung. Wer sie löst, wäscht einmal umsonst. #sprecher:boateng #stimmung:laechelt
* [„Ich versuche es.“]
    Nur zu. Matt in zwei. #sprecher:boateng #stimmung:laechelt
* [„Ich habe keine eigene Wäsche dabei.“]
    Dann hast du einen Gutschein für das nächste Mal. Das ist auch was. #sprecher:boateng #stimmung:laechelt
- -> END

=== boateng_wartet ===
Die Maschine ist gleich fertig. Du auch? #sprecher:boateng #stimmung:laechelt
-> END

=== trockner ===
{
- not boatengGetroffen:
    Auf einem Trockner klebt ein Brett mit Klebeband. Daneben ein Zettel: „Bitte beim Chef melden.“ #sprecher:erzaehler
    -> END
- trocknerStellungBestanden:
    Auf dem Trockner klebt schon eine neue Stellung. Für nächste Woche. #sprecher:erzaehler
    -> END
- else: -> trockner_raetsel
}

=== trockner_raetsel ===
// Gutachten K1.15: Ambrose schweigt im Waschsalon; der Held findet es selbst.
Die Figuren zittern leicht, weil die Maschine läuft. Matt in zwei. #sprecher:erzaehler #klang:trockner_figuren
* [Die Stellung lösen]
    ~ beginneAufgaben("cedarCreek.trocknerStellung")
    -> END
* [Nicht jetzt]
    -> END

=== boateng_lagos ===
// Runde 11 (VC47 bis VC50, Roman Kapitel 11): Die Lagos-Geschichte als Pointe, Ambrose schweigt.
// Danach steht die Geschichte als Steckbriefzeile von Mrs. Okafor im Clubtagebuch.
~ boatengLagos = true
Mr. Boateng nickt, zieht das Paketband ab und stellt eine neue Stellung auf. #sprecher:erzaehler
Die alte hat mir eine junge Frau gezeigt. Vor fünfzig Jahren. #sprecher:boateng #stimmung:nachdenklich
Sie kam aus Lagos und hat im ganzen Staat Turniere gespielt. #sprecher:boateng #stimmung:nachdenklich
Die Männer mochten das nicht. #sprecher:boateng #stimmung:bitter
Er lächelt auf das Brett hinunter. #sprecher:erzaehler
Sie hat gewartet. Immer. #sprecher:boateng #stimmung:froh
Bis einer zu früh angegriffen hat. #sprecher:boateng #stimmung:froh
* [„Was ist aus ihr geworden?“]
    Er streicht das Paketband glatt. #sprecher:erzaehler #pause:2
* [Nichts fragen]
    Er streicht das Paketband glatt und lässt sich Zeit. #sprecher:erzaehler #pause:2
- Sie stellt Bücher ins Regal. Nebenan. #sprecher:boateng #stimmung:laechelt
// Steckbrief von Mrs. Okafor, Zeile 3 (Freitext steckbrief.okafor.lagos, gegner.json).
~ schalteSteckbrief("cedarCreek.okafor", 3)
-> END

=== boateng_alltag ===
{~Die Maschine schleudert, du denkst. Beides braucht zwölf Minuten.|Dein Gutschein gilt. Komm mit Wäsche wieder.|Nächste Woche ein Erstickungsmatt. Verrat es niemandem.} #sprecher:boateng #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Das alte Partieformular (E4.1)
// Quest cedarCreek.partieformular: beginnt mit boateng_formular, erledigt mit
// boateng_formular_entziffert (Partiefragment 2). Voraussetzung ist der Fund formular1857 auf
// Route 1; formularGefunden setzt weg-maple-cedar.ink, weil die Hülle Funde nicht als
// Dialogvariable meldet.

=== boateng_formular ===
// Plausibilität Akt 1 (11.12.2026): Niemand hatte {held} zu Mr. Boateng geschickt. Jetzt fällt ihm das
// Formular am Ladentisch auf, und warum er die alte Schrift lesen kann, sagt er gleich.
Du stellst den Rucksack auf den Ladentisch. Obenauf liegt das vergilbte Partieformular aus der Blechdose. Mr. Boateng sieht es und setzt eine zweite Brille auf. #sprecher:erzaehler
Oh. Das ist alt. #sprecher:boateng #stimmung:ueberrascht
Sehr alt. Gib mir einen Moment und eine Waschladung Zeit. #sprecher:boateng #stimmung:nachdenklich
-> boateng_formular_entziffert

=== boateng_formular_entziffert ===
~ formularEntziffert = true
Das ist eine alte Schrift. Mein Großvater schrieb noch so, er war Lehrer in Accra. #sprecher:boateng #stimmung:nachdenklich
Die Züge sind englisch notiert, K für König, Kt für Springer. #sprecher:boateng #stimmung:nachdenklich
Er schreibt die Züge Zeile für Zeile in heutiger Notation auf einen Zettel und reicht ihn dir. #sprecher:erzaehler
// Gutachten K1.6: Welche Partie es ist, bleibt offen bis zum Steg.
{not ambroseDa():
    Es sind seine Züge. Von seiner eigenen Hand geschrieben. #sprecher:erzaehler #pause:2
- else:
    Das sind Züge von mir. Von meiner eigenen Hand geschrieben. #sprecher:ambrose #stimmung:traurig #pause:2
    Ich hatte vergessen, wie ich schrieb. #sprecher:ambrose #stimmung:nachdenklich
}
* [„Danke, Mr. Boateng.“]
    Gern. Bring mehr davon, wenn du welche findest. #sprecher:boateng #stimmung:laechelt
* [„Das hat Ihr Großvater Ihnen beigebracht?“]
    Jeden Sonntag, mit Tinte und Lineal. Er war streng, und ich bin ihm heute noch dankbar. #sprecher:boateng #stimmung:laechelt
- -> END

// Gutachten K1.15: nach der Trocknerrunde von selbst (runden.json „danach“). Mae hat dem Helden
// das Bild vorher gezeigt (Roman Kapitel 12); ohne Mae nur die Maschine.
=== trockner_danach ===
{trocknerStellungBestanden:
    // Abschluss der Quest (2.1.2027): Mr. Boatengs Lohn stand nirgends, und er ist nicht immer da.
    {maeGetroffen: So ein Bild steht in Maes Heft. #sprecher:erzaehler|Die Maschine schleudert. Die Figuren halten. #sprecher:erzaehler}
    Auf einem Zettel daneben steht klein: „Gelöst? Dann gehört dir eine Wäsche.“ #sprecher:erzaehler
- else:
    Die Maschine läuft weiter. Die Stellung auch. #sprecher:erzaehler
}
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt boateng zu manchen Stunden
// woanders hin (grüne Bank am Bahnsteig);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== boateng_unterwegs ===
// S3 (9.12.2026): Der Wäschekorb (cc4Waeschekorb) steht rechts neben der grünen Bank.
{hierKarte == "cedarCreek.bibliothek":Mr. Boateng sitzt im Lesesaal vor einer aufgeschlagenen Zeitung und hat die Augen zu.|{ablauf == "nacht": Mr. Boateng sitzt noch auf der grünen Bank am Bahnsteig. Die Fenster des Waschsalons sind dunkel.|Mr. Boateng sitzt auf der grünen Bank am Bahnsteig, den Wäschekorb neben sich, und sieht den Gleisen nach.}} #sprecher:erzaehler
{hierKarte == "cedarCreek.bibliothek":Mittagspause. Hier schleudert wenigstens nichts.|Die Maschinen haben Feierabend. Ich auch, ein bisschen.} #sprecher:boateng #stimmung:laechelt
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
