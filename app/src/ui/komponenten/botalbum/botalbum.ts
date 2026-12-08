/**
 * Rechnung des Sammelalbums der Bots (Wunsch des Autors, 6.12.2026): wer besiegt ist, die zuletzt
 * besiegten für die Profilkarte und die Bilanz je Zeitklasse aus den gespeicherten Partien.
 *
 * Rolle im Gesamtbild: Profilkarte (BotalbumProfilkarte.tsx), Album (Botalbum.tsx) und Einzelblatt
 * (Botblatt.tsx) rechnen hier, ohne Oberfläche. Besiegt heißt wie bei den Siegmarken am Porträt:
 * in irgendeiner Zeitklasse gewertet besiegt (speicher/besiegt.ts). Die Bilanz zählt nur, was noch
 * in der Partienliste steht (höchstens 50 Partien); das Datum des ersten Siegs bleibt dagegen
 * dauerhaft (speicher/ersterSieg.ts).
 * Abhängigkeiten: engine/gegner.ts, speicher/besiegt.ts, speicher/partien.ts, spiel/elomodell.ts.
 */
import { GEGNER, type Gegner } from "../../../engine/gegner";
import { datumText, t } from "../../../i18n/sprache";
import { WERTUNGSTEMPI, type Wertungstempo } from "../../../spiel/elomodell";
import { tempoDerPartie } from "../../../spiel/genutztezeit";
import type { Partie } from "../../../spiel/partie";
import { irgendwoBesiegt, type Besiegte } from "../../../speicher/besiegt";
import type { ErsteSiege } from "../../../speicher/ersterSieg";
import type { Spielstand } from "../../../speicher/partien";

/** Kennung des Albums: navigiere({ bildschirm: "zusatz", kennung: BOTALBUM }). */
export const BOTALBUM = "botalbum";

/** So viele zuletzt besiegte Porträts zeigt die Profilkarte. */
export const ZULETZT_ANZAHL = 5;

/** Siege, Remis und Niederlagen des Lesers gegen einen Bot. */
export interface Bilanz {
  readonly siege: number;
  readonly remis: number;
  readonly niederlagen: number;
}

/** Noch keine Partie. */
export const LEERE_BILANZ: Bilanz = { siege: 0, remis: 0, niederlagen: 0 };

/** Bilanz je Zeitklasse. */
export type BilanzJeTempo = Readonly<Record<Wertungstempo, Bilanz>>;

/** Zahl der Partien einer Bilanz. Beispiel: 2 S, 1 R, 0 N → 3. */
export function partienDer(b: Bilanz): number {
  return b.siege + b.remis + b.niederlagen;
}

/** Ergebnis einer beendeten gewerteten Partie gegen diesen Bot aus Sicht des Lesers, sonst null. */
function ergebnisGegen(partie: Partie, bot: string): keyof Bilanz | null {
  const e = partie.einstellung;
  if (!e.gewertet || e.gegner !== "engine" || e.bot !== bot || !partie.ende) return null;
  if (!("sieger" in partie.ende)) return "remis";
  return partie.ende.sieger === e.eigeneFarbe ? "siege" : "niederlagen";
}

/**
 * Bilanz gegen einen Bot je Zeitklasse aus den gespeicherten gewerteten Partien.
 * Warum nur gewertete: Übungspartien mit Rücknahmen sollen die Sammlung nicht schönen, und die
 * Siege im Album zählen ebenso nur gewertet.
 * Beispiel: gegen „lotta“ ein Sieg mit 3 + 2 und ein Remis ohne Uhr → blitz 1/0/0, rapid 0/1/0.
 */
export function bilanzJeTempo(partien: readonly Partie[], bot: string): BilanzJeTempo {
  const leer = { siege: 0, remis: 0, niederlagen: 0 };
  const je: Record<Wertungstempo, Bilanz> = { blitz: leer, rapid: leer, classical: leer };
  for (const partie of partien) {
    const ergebnis = ergebnisGegen(partie, bot);
    if (!ergebnis) continue;
    const tempo = tempoDerPartie(partie);
    je[tempo] = { ...je[tempo], [ergebnis]: je[tempo][ergebnis] + 1 };
  }
  return je;
}

/** Alle Zeitklassen zusammen. Beispiel: blitz 1/0/0, rapid 0/1/0 → 1/1/0. */
export function gesamtbilanz(je: BilanzJeTempo): Bilanz {
  return WERTUNGSTEMPI.reduce(
    (summe, tempo) => ({
      siege: summe.siege + je[tempo].siege,
      remis: summe.remis + je[tempo].remis,
      niederlagen: summe.niederlagen + je[tempo].niederlagen,
    }),
    LEERE_BILANZ,
  );
}

/** Die gespeicherten Partien des Spielstands (beendete). */
export function gespeichertePartien(spiel: Spielstand): Partie[] {
  return spiel.partien.map((e) => e.partie);
}

/** Wie viele der vorgefertigten Bots schon besiegt sind. Beispiel: Lotta und Mia → 2 (von 84). */
export function besiegteAnzahl(besiegt: Besiegte, bots: readonly Gegner[] = GEGNER): number {
  return bots.filter((g) => irgendwoBesiegt(besiegt, g.kennung)).length;
}

/**
 * Die zuletzt besiegten Bots für die Profilkarte, neuester erster Sieg zuerst; besiegte ohne
 * gemerktes Datum (Siegpartie schon gelöscht) danach in der Reihenfolge der Siegliste.
 * Beispiel: Lotta am 1.11., Mia am 3.11. → [Mia, Lotta].
 */
export function zuletztBesiegt(
  besiegt: Besiegte,
  ersterSieg: ErsteSiege,
  anzahl: number = ZULETZT_ANZAHL,
  bots: readonly Gegner[] = GEGNER,
): Gegner[] {
  const reihenfolge = [...new Set(WERTUNGSTEMPI.flatMap((tempo) => besiegt[tempo]))].reverse();
  const rang = (g: Gegner) => reihenfolge.indexOf(g.kennung);
  const zeit = (g: Gegner) => {
    const iso = ersterSieg[g.kennung];
    return iso === undefined ? Number.NEGATIVE_INFINITY : Date.parse(iso);
  };
  return bots
    .filter((g) => irgendwoBesiegt(besiegt, g.kennung))
    .sort((a, b) => zeit(b) - zeit(a) || rang(a) - rang(b))
    .slice(0, anzahl);
}

/**
 * Die Zeile zum ersten Sieg: „Erster Sieg: 19.10.2026“, oder nur „besiegt“, wenn das Datum fehlt
 * (Siegpartie vor dem Album gelöscht oder aus der Liste gefallen).
 */
export function ersterSiegText(ersterSieg: ErsteSiege, bot: string): string {
  const iso = ersterSieg[bot];
  return iso === undefined
    ? t("botalbum.besiegt")
    : t("botalbum.ersterSieg", { datum: datumText(new Date(iso)) });
}
