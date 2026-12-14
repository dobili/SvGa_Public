/**
 * Dialogvariablen der Bullies (docs/spiel/auftraege/bullies_auftraege_10-12.md): Siege, Niederlagen
 * und der Abschluss der Blitz-Clique, aus dem Protokoll der Partien gerechnet.
 *
 * Rolle im Gesamtbild: regeln/dialogvariablen.ts (variablenAusBesitz) setzt sie beim Öffnen jedes
 * Dialogs neu. Warum gerechnet statt in Ink gezählt: Ink beginnt jeden Dialog neu und kann
 * Niederlagen über mehrere Gespräche nicht sicher zählen; das Protokoll weiß es immer.
 * Abhängigkeiten: keine (das Protokoll kommt als Liste herein).
 */

/**
 * Die Bullies: Kennung des Gegners → Name in den Variablen (bullyZaneBesiegt …). Seit 14.12.2026
 * (Wunsch des Autors) hat jeder Anführer zwei Mitläufer; die Clique gilt erst als besiegt, wenn
 * alle neun einmal verloren haben. Welche drei zusammengehören, rechnet Ink (besiegtZahl).
 */
export const BULLIES: Readonly<Record<string, string>> = {
  "riverton.bullyZane": "Zane",
  "riverton.bullyDante": "Dante",
  "riverton.bullyJojo": "Jojo",
  "siliconBay.bullyRae": "Rae",
  "siliconBay.bullyMika": "Mika",
  "siliconBay.bullyBrick": "Brick",
  "capitalArena.bullyKip": "Kip",
  "capitalArena.bullyTrey": "Trey",
  "capitalArena.bullySloane": "Sloane",
};

/** Ein Eintrag des Protokolls, soweit er hier zählt. */
interface Protokolleintrag {
  readonly gegner: string;
  readonly ergebnis: { readonly ausgang: string };
}

/**
 * Die Variablen der Bullies: `bullyZaneBesiegt` (mindestens ein Sieg), `bullyZaneNiederlagen`
 * (Zahl, für den Vorschlag 3 + 2 nach zwei Niederlagen), entsprechend Rae und Kip, und
 * `bullyCliqueBesiegt`, sobald alle neun besiegt sind.
 * Beispiel: zwei Niederlagen gegen Zane, ein Sieg gegen Rae → bullyZaneNiederlagen 2,
 * bullyRaeBesiegt true, ohne bullyCliqueBesiegt. Gesetzt wird nur, was eingetreten ist; sonst
 * gilt der Vorgabewert der VAR in Ink (false, 0), wie bei den übrigen Variablen aus dem Besitz.
 */
export function bullyvariablen(
  protokoll: readonly Protokolleintrag[],
): Record<string, number | boolean> {
  const variablen: Record<string, number | boolean> = {};
  let alle = true;
  for (const [kennung, name] of Object.entries(BULLIES)) {
    const eigene = protokoll.filter((e) => e.gegner === kennung);
    const besiegt = eigene.some((e) => e.ergebnis.ausgang === "sieg");
    const niederlagen = eigene.filter((e) => e.ergebnis.ausgang === "niederlage").length;
    if (besiegt) variablen[`bully${name}Besiegt`] = true;
    if (niederlagen > 0) variablen[`bully${name}Niederlagen`] = niederlagen;
    alle &&= besiegt;
  }
  if (alle) variablen.bullyCliqueBesiegt = true;
  return variablen;
}

/** Münzen statt „Kühler Kopf“, wenn der Held die Karte schon hat (Entscheidung 4 der Bullies). */
export const CLIQUE_MUENZEN = 100;

/**
 * Münzen für den Abschluss der Blitz-Clique: Schließt dieser Sieg die Clique ab und hat der Held
 * „Kühler Kopf“ schon, gibt es CLIQUE_MUENZEN; sonst 0. Die Karte selbst gibt Ink
 * (`gibKarte("kuehlerKopf")`, wenn `bullyCliqueBesiegt` und nicht `hatKarteKuehlerKopf`).
 * Beispiel: alle außer Kip besiegt, jetzt Sieg gegen Kip, Karte im Besitz → 100.
 */
export function cliqueMuenzen(
  protokoll: readonly Protokolleintrag[],
  gegner: string,
  ausgang: string,
  hatKuehlerKopf: boolean,
): number {
  if (!hatKuehlerKopf || ausgang !== "sieg" || !(gegner in BULLIES)) return 0;
  const vorher = bullyvariablen(protokoll).bullyCliqueBesiegt === true;
  const nachher = bullyvariablen([...protokoll, { gegner, ergebnis: { ausgang } }]);
  return !vorher && nachher.bullyCliqueBesiegt === true ? CLIQUE_MUENZEN : 0;
}
