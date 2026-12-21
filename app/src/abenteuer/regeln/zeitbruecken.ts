/**
 * Zeitbrücken (Auftrag des Hauptchats und von S1, 9.12.2026, docs/spiel/auftraege/
 * zeitbruecken_09-12.md): Wo die Geschichte Tage braucht, erzählt eine Bildfolge die vergangene
 * Zeit; das eigentliche Ereignis (Big Joe ruft an, Mama am Bahnhof) kommt erst nach etwa einer
 * Minute freiem Spiel. So hat der Spieler Zeit, sich umzusehen, und das Ereignis wirkt nicht wie
 * ein Anhängsel der Bildfolge.
 *
 * Daten: inhalte/abenteuer/zeitbruecken.json,
 * `{ "eintraege": [{ "kennung": "joeRuftAn", "wenn": "studientageGesehen und nicht joeAngerufen",
 *    "dialog": "ironwood-aussen.joe_ruft_an", "sekunden": 60, "klang": "pfiff", "karte": "…" }] }`.
 * - `wenn`: Bedingung wie in orte.json (regeln/bedingung.ts), beliebige Variablen.
 * - `dialog`: Ink-Knoten „datei.knoten“; er setzt selbst die Variable, die `wenn` beendet.
 * - `sekunden`: so viel freie Spielzeit, solange `wenn` gilt.
 * - `klang` (optional): Klang aus dem Paket (spiel/klang), kurz vor dem Dialog.
 * - `karte` (optional, Wunsch von S2): nur auf dieser Karte zählen und auslösen.
 * - `orte` (optional, Befund des Autors 20.12.2026): nur auf Karten dieser Orte (Teil der Kennung vor
 *   dem Punkt). Mamas Anruf „Ich fahr hin, ich hol dich ab“ kam sonst, als {held} schon in Ironwood war.
 *
 * Frei heißt wie bei den Blickpunkten: Karte sichtbar, kein Fenster (Dialog, Partie, Menü, Laden,
 * Reise), keine Meldung, kein Warten, kein Eingangsdialog, keine offene Rückmeldung. Die Zählung
 * lebt nur im Speicher: Nach dem Neuladen beginnt sie neu (kein Speicherformat).
 *
 * Rolle im Gesamtbild: reine Regeln für oberwelt/useZeitbruecken.ts; die Daten prüft
 * pipeline/tests/test_abenteuer_zeitbruecken.py, die Gesamtsimulation spielt die Einträge beim
 * Betreten einer Karte (pipeline/abenteuer/gesamtsimulation-zeitbruecken.cjs).
 * Abhängigkeiten: regeln/bedingung.ts.
 */
import { erfuellt } from "./bedingung";

/** Die Daten im Paket. */
export const ZEITBRUECKEN_PFAD = "daten/zeitbruecken.json";
/** Ein Klang kommt so lange vor dem Dialog (ms): erst klingelt es, dann spricht jemand. */
export const KLANG_VORLAUF_MS = 1500;
/** Millisekunden je Sekunde. */
const MS_JE_SEKUNDE = 1000;

type Variablen = Readonly<Record<string, unknown>>;

/** Ein Eintrag aus zeitbruecken.json. */
export interface Zeitbruecke {
  readonly kennung: string;
  readonly wenn: string;
  readonly dialog: string;
  readonly sekunden: number;
  readonly klang?: string | null;
  readonly karte?: string;
  readonly orte?: readonly string[];
}

/** Gezählte freie Spielzeit je Kennung (ms). */
export type Brueckenuhren = Readonly<Record<string, number>>;

/** Ist der Wert ein vollständiger Eintrag? */
function istZeitbruecke(wert: unknown): wert is Zeitbruecke {
  const z = wert as Partial<Zeitbruecke> | null;
  if (!z || typeof z.kennung !== "string" || typeof z.wenn !== "string") return false;
  const klangOk = z.klang === undefined || z.klang === null || typeof z.klang === "string";
  return (
    typeof z.dialog === "string" &&
    z.dialog.includes(".") &&
    typeof z.sekunden === "number" &&
    z.sekunden > 0 &&
    klangOk &&
    (z.karte === undefined || typeof z.karte === "string") &&
    (z.orte === undefined || (Array.isArray(z.orte) && z.orte.every((o) => typeof o === "string")))
  );
}

/**
 * Liest die Einträge aus dem Inhalt von zeitbruecken.json; Unvollständiges fällt weg.
 * Beispiel: `{ eintraege: [{ kennung: "a", wenn: "x", dialog: "d.k", sekunden: 60 }, {}] }` →
 * ein Eintrag. Sonderfall: ohne `eintraege` (älteres Paket) eine leere Liste.
 */
export function liesZeitbruecken(roh: unknown): readonly Zeitbruecke[] {
  const liste = (roh as { eintraege?: unknown } | null)?.eintraege;
  return Array.isArray(liste) ? liste.filter(istZeitbruecke) : [];
}

/** Gilt die Brücke hier und jetzt (Bedingung erfüllt, richtige Karte, richtiger Ort)? */
export function brueckeGilt(b: Zeitbruecke, karte: string, variablen: Variablen): boolean {
  const ortOk = b.orte === undefined || b.orte.includes(karte.split(".")[0] ?? "");
  return (b.karte === undefined || b.karte === karte) && ortOk && erfuellt(b.wenn, variablen);
}

/**
 * Ein Takt der Uhren: Jede Brücke, die gilt, zählt `deltaMs` freier Spielzeit weiter; die übrigen
 * behalten ihren Stand (eine andere Karte unterbricht nur). Ohne freie Welt bleibt alles stehen.
 * Beispiel: joeRuftAn gilt, 250 ms frei → { joeRuftAn: 250 }; im Dialog → unverändert.
 */
export function brueckentakt(
  uhren: Brueckenuhren,
  bruecken: readonly Zeitbruecke[],
  lage: { readonly karte: string; readonly variablen: Variablen; readonly frei: boolean },
  deltaMs: number,
): Brueckenuhren {
  if (!lage.frei) return uhren;
  const neu: Record<string, number> = { ...uhren };
  for (const b of bruecken) {
    if (brueckeGilt(b, lage.karte, lage.variablen))
      neu[b.kennung] = (neu[b.kennung] ?? 0) + deltaMs;
  }
  return neu;
}

/**
 * Die Brücke, deren Zeit abgelaufen ist und die jetzt gilt, oder null (die erste in der Datei).
 * Beispiel: joeRuftAn mit 60 Sekunden, Uhr 60 000 → joeRuftAn.
 */
export function faelligeBruecke(
  uhren: Brueckenuhren,
  bruecken: readonly Zeitbruecke[],
  karte: string,
  variablen: Variablen,
): Zeitbruecke | null {
  const faellig = (b: Zeitbruecke) => (uhren[b.kennung] ?? 0) >= b.sekunden * MS_JE_SEKUNDE;
  return bruecken.find((b) => faellig(b) && brueckeGilt(b, karte, variablen)) ?? null;
}

/**
 * Die Uhr einer Brücke nach dem Auslösen auf null. Setzt der Dialog seine Variable nicht (Abbruch
 * mit „Zurück“), kommt die Brücke nach der nächsten vollen Spanne noch einmal.
 */
export function nachBruecke(uhren: Brueckenuhren, kennung: string): Brueckenuhren {
  return { ...uhren, [kennung]: 0 };
}
