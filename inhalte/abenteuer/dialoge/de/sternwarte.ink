// Nebenort N5: Sternwarte am Canyon, Karten „Felsnase“ und „Kuppel“ (Akt 3 und 4, nachts).
// Figuren: Dr. Ngata (spielt nachts per Funk Schach), Lucía (zeichnet das Sternbild Springer).
// Ansehen: Teleskop, Sternkarte, Bank, Antennenmast. Fund: Finch-Figur Bauer G (Dokument 15, 3).
// Nebenquest sternwarte.koenigsangriff (klein): Mattbilder von Dr. Ngata (Runde sternwarte.sterne).
// Erreichbar über die Sperre S9 auf dem Canyonpfad (weg-delacroix-desert.sternwarte_abzweig).

// >>> Runde 6 (mittel-4)
VAR finchFiguren = 0
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
VAR held = "Du"
VAR ambroseSprichtWieder = false
VAR ngataGetroffen = false
VAR sterneBestanden = false
VAR luciaGetroffen = false
VAR gefundenFinchBauerG = false
VAR ambroseSternwarte = 0
// Zähl-Merker der Sammelstücke (Chaos-Prüfung, 14.11.2026): gesetzt erst zusammen mit dem
// Zähler und dem Fund, damit Abbrechen oder Neuladen kein Stück verliert.
VAR finchBauerGGezaehlt = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"

=== ngata ===
{not amplatz: -> ngata_unterwegs}
{
- sterneBestanden:
    Weiß hat gewonnen, sagt mein Funkpartner in Chile. Ich sage: der Himmel. #sprecher:ngata #stimmung:laechelt
    -> END
- ngataGetroffen:
    -> ngata_angebot
}
~ ngataGetroffen = true
Am Schreibtisch sitzt eine Frau mit Kopfhörern. Aus dem Funkgerät kommen Zahlen und Buchstaben. #sprecher:erzaehler
Dr. Ngata. Ich spiele jede Nacht per Funk, mit Leuten auf der anderen Seite der Erde. #sprecher:ngata #stimmung:laechelt
Ihre Sterne sind andere, die Züge sind dieselben. #sprecher:ngata #stimmung:laechelt
-> ngata_angebot

=== ngata_angebot ===
{sterneBestanden: -> END}
Ich habe ein paar Mattbilder gesammelt, für lange Nächte. Willst du sie lösen? #sprecher:ngata #stimmung:laechelt
+ [„Ja, zeig her.“]
    ~ beginneAufgaben("sternwarte.sterne")
    -> END
+ [„Nicht jetzt.“]
    Der Himmel läuft nicht weg. Die Stellungen auch nicht. #sprecher:ngata #stimmung:laechelt
    -> END

=== lucia ===
{not amplatz: -> lucia_unterwegs}
{luciaGetroffen:
    Siehst du ihn? Zwei Sterne nach oben, einer zur Seite, ein L. #sprecher:lucia #stimmung:laechelt
    -> END
}
~ luciaGetroffen = true
Ein Mädchen mit Bleistift hinter dem Ohr zeichnet Linien auf eine Sternkarte. #sprecher:erzaehler
Lucía. Ich habe ein Sternbild gefunden, das noch keiner kennt. #sprecher:lucia #stimmung:laechelt
Ich nenne es Springer. Es springt über den ganzen Himmel. #sprecher:lucia #stimmung:laechelt
-> END

=== teleskop ===
~ ambroseSternwarte = ambroseSternwarte + 1
Durch das große Teleskop schimmert der Mond. Man sieht Krater, scharf wie Felder auf einem Brett. #sprecher:erzaehler
{ambroseSprichtWieder and ambroseSternwarte == 1 and not abschiedGesehen:
    Vierundsechzig Felder, und trotzdem kommt man nie ans Ende. Wie da oben. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

=== sternkarte ===
An der Wand hängt eine Sternkarte. Jemand hat mit Bleistift Züge eingetragen: Sf3, Lc4, und ein Sternbild in L-Form. #sprecher:erzaehler
-> END

=== bank ===
Von der Bank sieht man tief hinunter in den Canyon. Der Pfad unten ist nur noch ein dunkler Faden. #sprecher:erzaehler
-> END

=== antennenmast ===
Ein alter Antennenmast, festgebunden mit Draht. Er summt leise im Wind. #sprecher:erzaehler
Von hier geht Dr. Ngatas Funk um die Welt. #sprecher:erzaehler
-> END

=== finch_bauer_g ===
{finchBauerGGezaehlt:
    Unter dem Finkenzeichen liegt nur noch Staub. #sprecher:erzaehler
    -> END
}
Auf dem Boden ist ein kleiner Fink aus Kreide gemalt. Darunter, hinter einer Kiste mit Fotoplatten, steht ein weißer Bauer aus Buchsbaum. #sprecher:erzaehler
~ finchBauerGGezaehlt = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchBauerG")
-> END
// <<< Runde 6 (mittel-4)

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt lucia zu manchen Stunden
// woanders hin (Bank auf der Felsnase);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== lucia_unterwegs ===
Lucía sitzt draußen auf der Felsnase auf einer Bank, die Sternkarte auf den Knien, den Bleistift hinter dem Ohr. #sprecher:erzaehler
{tageszeit == "nacht": Siehst du ihn? Zwei Sterne nach oben, einer zur Seite. Von hier draußen sieht man ihn am besten.|Wenn es dunkel ist, zeige ich dir den Springer am Himmel. Zwei nach oben, einer zur Seite.} #sprecher:lucia #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt ngata zu manchen Stunden
// woanders hin (Bank auf der Felsnase);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== ngata_unterwegs ===
{
- tageszeit == "tag":
    Dr. Ngata steht draußen an der Felsnase bei einem flachen Stein und isst ein Brot, das Funkgerät am Gürtel. #sprecher:erzaehler
    Mittag. Chile funkt erst, wenn es dunkel ist. Um eins bin ich wieder in der Kuppel. #sprecher:ngata #stimmung:laechelt
- else:
    Dr. Ngata sitzt draußen auf der Bank an der Felsnase, das Funkgerät leise gestellt auf dem Schoß. #sprecher:erzaehler
    Chile meldet sich später. Bis dahin gehört der Himmel uns. #sprecher:ngata #stimmung:laechelt
}
-> END
