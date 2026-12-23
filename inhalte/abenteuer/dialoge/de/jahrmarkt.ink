// Ort: Sommerjahrmarkt hinter der Raststätte in Crossroads (Nebenort N6, Akt 4; 13_Wegenetz,
// Abschnitt 5; Ortsdokument docs/spiel/orte/jahrmarkt.md).
//
// Runde 6: der Schachtürke von Schaustellerin Dolores (drin sitzt ihr Sohn Ike und freut sich über
// jeden, der das Geheimnis errät), Riesenrad und Losbude zum Ansehen, Darlenes Lieferung
// (Quest crossroads.lieferung, Schritt dolores_lieferung).
// Einstiege wie in orte.json: schachautomat, riesenrad, losbude; Figur Dolores: dolores.
// Schachgeschichte nur aus Dokument 16, Abschnitt 4 (Kempelens Türke, 1770).

EXTERNAL gibFund(kennung)

// Plausibilität Nebenquests (11.12.2026): Dolores ist abends an den Zuschauerbänken (Tagesablauf, seit 14.12.2026 stehend daneben); dort nimmt sie die Kiste an.
VAR tageszeit = "tag"
VAR held = "Du"
VAR doloresGetroffen = false
VAR tuerkeGeheimnisGeloest = false
VAR lieferungFuerDolores = false
VAR lieferungAbgegeben = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true

// ---------------------------------------------------------------- Der Schachtürke

=== dolores ===
{not amplatz: -> dolores_unterwegs}
-> schachautomat

=== schachautomat ===
{tageszeit == "abend" or tageszeit == "nacht": -> schachautomat_abends}
{lieferungFuerDolores and not lieferungAbgegeben: -> dolores_lieferung}
{tuerkeGeheimnisGeloest: -> schachautomat_danach}
{not doloresGetroffen: -> dolores_erstes_treffen}
-> schachautomat_raten

=== dolores_erstes_treffen ===
~ doloresGetroffen = true
Hinter einem Holzkasten mit einem Brett darauf wartet eine Puppe mit Zylinder und rotem Mantel. Daneben steht eine Frau in einem Mantel voller Sterne. #sprecher:erzaehler
Dolores, Schaustellerin. Das hier ist der Schachtürke. #sprecher:dolores #stimmung:froh
Er hat noch nie verloren. #sprecher:dolores #stimmung:froh
Den ersten hat Wolfgang von Kempelen gebaut, 1770. Er hat gegen Napoleon gespielt und gegen Benjamin Franklin. #sprecher:dolores #stimmung:laechelt
-> schachautomat_raten

=== schachautomat_raten ===
Wer errät, wie er funktioniert, bekommt eine Münze. Also? #sprecher:dolores #stimmung:laechelt
+ [„Da drin sitzt jemand.“]
    -> schachautomat_geloest
+ [„Ein Uhrwerk mit sehr vielen Zahnrädern.“]
    Das sagen alle. Die Zahnräder sind echt, das stimmt. #sprecher:dolores #stimmung:lacht
    -> END
+ [„Magnete unter dem Brett.“]
    Nicht schlecht. Aber wer bewegt dann die Magnete? #sprecher:dolores #stimmung:laechelt
    -> END

=== schachautomat_geloest ===
~ tuerkeGeheimnisGeloest = true
Aus dem Kasten klopft es dreimal. Eine Klappe geht auf, und ein Junge mit Taschenlampe grinst heraus. #sprecher:erzaehler
Erwischt! Ich bin Ike. #sprecher:ike #stimmung:froh
Das hat diese Woche noch niemand erraten. Hier, deine Münze. #sprecher:ike #stimmung:froh
{not abschiedGesehen:
    In Kempelens Kiste saß auch ein Mensch. Ein guter Spieler, der sich klein machen konnte. #sprecher:ambrose #stimmung:laechelt
}
~ gibFund("geheimnisTuerke")
-> END

=== schachautomat_danach ===
{~Ike winkt aus der Klappe und macht sie schnell wieder zu.|Dolores legt den Finger auf die Lippen: Das Geschäft lebt vom Rätsel.|Der Türke hat heute dreimal gewonnen. Ike ist müde.} #sprecher:erzaehler
-> END

=== dolores_lieferung ===
~ lieferungAbgegeben = true
Darlenes Kiste! Endlich Glühbirnen. #sprecher:dolores #stimmung:froh
Meine letzte Ersatzbirne steckt seit gestern im Riesenrad. #sprecher:dolores #stimmung:froh
Sag Darlene, die Zuckerwatte geht aufs Haus. Und für dich ist auch was drin. #sprecher:dolores #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Ansehen

=== riesenrad ===
{~Das Riesenrad dreht sich langsam. Von ganz oben sieht man die Kreuzung und die Prärie bis zum Horizont.|Eine Gondel schaukelt im Wind. Darin sitzt ein Paar und teilt sich eine Zuckerwatte.|Am Abend leuchten die Speichen des Riesenrads in allen Farben.} #sprecher:erzaehler
-> END

=== losbude ===
{~An der Losbude ruft Buster: „Jedes Los gewinnt! Fast jedes!“|Im Regal der Losbude sitzen Plüschbisons neben einem Schachbrett mit Glitzerfiguren.|Buster zählt Lose ab und verliert jedes Mal beim Zählen den Faden.} #sprecher:erzaehler
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt dolores zu manchen Stunden
// woanders hin (abends an den Zuschauerbänken);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== schachautomat_abends ===
Die Puppe des Schachautomaten hält die Hände still über dem Brett. Gespielt wird erst wieder, wenn Dolores sie am Tag aufzieht. #sprecher:erzaehler
-> END

=== dolores_unterwegs ===
{lieferungFuerDolores and not lieferungAbgegeben: -> dolores_lieferung}
{
- tageszeit == "morgen":
    Dolores steht am Marktstand und sucht sich Äpfel aus, den Mantel voller Sterne über dem Arm. #sprecher:erzaehler
    Die Puppe schläft noch. Um neun darf man raten. #sprecher:dolores #stimmung:laechelt
- tageszeit == "tag":
    Dolores steht an einer Bierbank und isst eine Brezel, den Mantel voller Sterne über dem Arm. #sprecher:erzaehler
    Mittag. Die Puppe wartet, sie ist geduldig. #sprecher:dolores #stimmung:laechelt
- else:
    Dolores lehnt am Rand der Zuschauerbänke, den Mantel voller Sterne um die Schultern, und sieht den Lichterketten zu. #sprecher:erzaehler
    Die Puppe hat Feierabend. Morgen darf man wieder raten. #sprecher:dolores #stimmung:laechelt
}
-> END
