// Ort: Fahrradschuppen hinter der Werkstatt von Mrs. Albescu in Riverton (Akt 2).
// Gegenstand: Fahrrad. Szene 33 der Story-Bibel: Quest riverton.schuppen wartet auf den Knoten
// „fahrrad“ und gibt den Gegenstand fahrrad (W3). Die Tür öffnet sich erst mit schuppenOffen
// (riverton-aussen.albescu_schluessel). Runde 11: nach dem Roman, Kapitel 20.

VAR held = "Du"
VAR fahrradErhalten = false
// Wetter draußen (oberwelt/kartenjahreszeit.ts): „schnee“ nach dem Kauf des Werks, sonst „regen“.
VAR wetter = ""
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

=== fahrrad ===
// Kapitel 20: „Es soll fahren. Nicht stehen.“ Musik riverton.gitarre, Klingel als Geräusch des
// Fahrrads (fahrradklingel, 21_Klangplan.md).
{fahrradErhalten:
    Wo das Rad stand, ist jetzt ein sauberer Fleck im Staub. #sprecher:erzaehler
    -> END
}
~ fahrradErhalten = true
Drinnen riecht es nach Gummi und Staub. Unter einer Plane steht ein Fahrrad, rot, die Klingel mit einem Schmetterling. #sprecher:erzaehler #musik:riverton.gitarre
Meins. Er hat es mir zur Hochzeit gebaut. #sprecher:albescu #stimmung:nachdenklich
Dreißig Jahre bin ich damit jeden Tag zur Werkstatt gefahren. #sprecher:albescu #stimmung:nachdenklich
Sie legt die Hand auf den Lenker. Staub bleibt an ihren Fingern. #sprecher:erzaehler
Meine Knie machen das nicht mehr. #sprecher:albescu #stimmung:bitter
Nimm es. #sprecher:albescu #stimmung:laechelt
* [„Das kann ich nicht …“]
    Es soll fahren. Nicht stehen. #sprecher:albescu #stimmung:laechelt
    Ein Rad, das steht, ist ein Gestell. #sprecher:albescu #stimmung:laechelt
* [Den Lenker anfassen]
    Siehst du. Es soll fahren, nicht stehen. #sprecher:albescu #stimmung:froh
- Fahr damit weit. Und wenn die Kette springt, kommst du her, und ich zeige dir, wie man das macht. #sprecher:albescu #stimmung:laechelt
Dafür brauche ich keine Knie. #sprecher:albescu #stimmung:lacht
Du drückst auf die Klingel. Sie funktioniert noch. #sprecher:erzaehler #klang:fahrradklingel
{ambroseDa():
    Ein Gefährt mit Klingel und Schmetterling. Dafür brauchte man einst einen Kutscher. #sprecher:ambrose #stimmung:lacht
    Und ein zweites Pferd für den Kutscher. #sprecher:ambrose #stimmung:lacht
}
Juno schreibt ins Tagebuch: „Fahrrad. Rot. Mit Schmetterling.“ #sprecher:erzaehler
Darunter, kleiner: „Mrs. A. hat geweint, aber gut.“ #sprecher:erzaehler
Dann schiebst du das Rad hinaus {wetter == "schnee":in den Schnee|in den Regen}. #sprecher:erzaehler
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
