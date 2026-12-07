/**
 * Kampfmusik in Partien (Wunsch des Autors, 7.12.2026: „eine Art Kampfmusik wie bei Pokémon“;
 * Klangplan A0, Bauregel 5: ein Kampfthema je Akt, Clubkämpfe sind Steigerungen davon).
 *
 * Rolle im Gesamtbild: Bis zum 7.12.2026 lief das Kampfthema nur unter den Dialogzeilen vor vier
 * Clubkämpfen; in der Partie selbst spielte die Musik der Karte weiter (auf vielen Karten das
 * ruhige Ortsthema). Jetzt wählt diese Regel zu jeder Partie ein Kampfthema; die Tonregie spielt es
 * als Musik der Szene (`Tonregie.partieBeginnt`), bis die Welt nach der Partie die Karte wieder
 * betritt. Momente der Partie (begegnungen.json `momente[].musik`, etwa „aus“ für eine Stille)
 * gehen weiter vor, weil sie danach als Dialogzeile kommen.
 * Abhängigkeiten: keine (reine Regel); die Stücke stehen in pipeline/abenteuer/ton/stuecke/.
 */

/** Kampfthema je Akt (Klangplan A0: Akt 1 Maple Falls in Moll, 2 Riverton, 3 Silicon Bay, 4 Summit City). */
export const KAMPFTHEMA_JE_AKT: readonly string[] = [
  "mapleFalls.clubkampf",
  "riverton.clubkampf",
  "siliconBay.clubkampf",
  "summitCity.clubkampf",
];

/** Clubkämpfe mit eigener Steigerung des Kampfthemas: Begegnung „<ort>.clubkampf“. */
export const EIGENE_CLUBKAEMPFE: ReadonlySet<string> = new Set([
  "mapleFalls.clubkampf",
  "cedarCreek.clubkampf",
  "riverton.clubkampf",
  "ironwood.clubkampf",
  "siliconBay.clubkampf",
  "desertSprings.clubkampf",
  "summitCity.clubkampf",
]);

/** Übungspartien mit dem Reisebrett (Ambrose lehrt): keine Kampfmusik, die Karte spielt weiter. */
const UEBUNG = "reisebrett.";

/** Was die Regel von einer Begegnung braucht. */
export interface Kampfbegegnung {
  /** Kennung der Begegnung, zum Beispiel „herausforderer.lockport3“ oder „ironwood.clubkampf“. */
  readonly kennung: string;
  /** Hat die Begegnung eigene Musik in ihren Momenten (Finale, Halbfinale)? */
  readonly eigeneMusik: boolean;
}

/**
 * Das Kampfthema einer Partie.
 *
 * Warum: Eine Partie ist ein Kampf; eine eigene, treibende Musik macht den Wechsel von der Karte
 * ans Brett hörbar und hebt die Spannung, wie in den Rollenspielen, an die der Autor denkt.
 * Eingaben: Begegnung, Akt der Handlung (1 bis 4, danach Nachspiel).
 * Ausgabe: Kennung des Stücks oder null (die Musik der Karte läuft weiter).
 * Beispiel: Jo in Maple Falls in Akt 1 → „mapleFalls.clubkampf“; der Clubkampf in Ironwood →
 * „ironwood.clubkampf“; ein Herausforderer in Port Delacroix in Akt 3 → „siliconBay.clubkampf“.
 * Sonderfälle: Reisebrett → null; Begegnung mit eigener Musik in den Momenten → null (geplant,
 * etwa das Finale); Akt außerhalb 1 bis 4 → das Thema des letzten Akts.
 */
export function kampfthemaFuer(b: Kampfbegegnung, akt: number): string | null {
  if (b.kennung.startsWith(UEBUNG)) return null;
  if (EIGENE_CLUBKAEMPFE.has(b.kennung)) return b.kennung;
  if (b.eigeneMusik) return null;
  const index = Math.min(Math.max(Math.trunc(akt), 1), KAMPFTHEMA_JE_AKT.length) - 1;
  return KAMPFTHEMA_JE_AKT[index] ?? null;
}
