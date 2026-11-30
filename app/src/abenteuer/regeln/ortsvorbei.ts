/**
 * Auslöser im Vorbeigehen (Befund des Autors, 30.11.2026): Ein Ding der Karte, dessen Gespräch die
 * Geschichte weitertreibt, beginnt von selbst, wenn der Held in seine Nähe kommt, ohne dass er ein
 * bestimmtes Feld treffen und „Ansehen“ tippen muss.
 *
 * Warum: Nach dem Clubkampf in Cedar Creek hieß der Schritt „zum Steg“; der Auslöser lag auf einem
 * einzigen Feld des Ufers, nichts markierte es, und man „sucht sich dumm und dämlich“. Der
 * Vorbeilauf der Figuren (vorbeilauf.ts) passt nicht: Er gilt einer Figur, die unsichtbar wartet,
 * und läuft einmal; hier steht ein Ding, und sein Gespräch kann kurz sein und wiederkommen
 * (der Hinweis aufs Archiv, steg_vor_archiv).
 *
 * Daten: orte.json, Auslöser, `vorbei`: `{ "radius": 4, "wenn": "nadelCedarCreek > 0 und nicht
 * endeAkt1Gesehen" }`. `radius`: Luftlinie in Feldern um das Feld des Auslösers; `wenn`:
 * Bedingung (bedingung.ts) über Dialogvariablen und Besitz.
 * Einmal je Annäherung: Wer im Radius bleibt, löst nicht noch einmal aus; erst wer ihn verlassen
 * hat und wiederkommt. So hängt ein kurzer Hinweis nicht in einer Schleife.
 * Rolle im Gesamtbild: reine Regeln für oberwelt/vorbeilauf.ts (im Takt von useAnsprechen.ts, mit
 * dessen Sperren: Ruhe nach dem Kartenwechsel, freie Welt, kein Eingangsdialog).
 * Abhängigkeiten: regeln/bedingung.ts.
 */
import { erfuellt } from "./bedingung";

/** Die Angabe `vorbei` eines Auslösers in orte.json. */
export interface Ausloeservorbei {
  /** Luftlinie in Feldern um das Feld des Auslösers. */
  readonly radius: number;
  /** Bedingung, unter der er im Vorbeigehen beginnt. */
  readonly wenn: string;
}

/** Ein Feld in Kachelkoordinaten. */
export interface Ortsfeld {
  readonly x: number;
  readonly y: number;
}

/** Ein Auslöser der Karte mit `vorbei`: Name, Feld auf der Karte, Angabe. */
export interface Ortsstelle {
  readonly name: string;
  readonly feld: Ortsfeld;
  readonly angabe: Ausloeservorbei;
}

/** Ergebnis eines Takts: der Auslöser, der jetzt beginnt (oder null), und wo der Held schon war. */
export interface Ortsvorbeitakt {
  readonly stelle: Ortsstelle | null;
  /** Namen der Auslöser, die in dieser Annäherung schon ausgelöst haben. */
  readonly ausgeloest: ReadonlySet<string>;
}

/** Abstand im Quadrat (Luftlinie), damit der Radius ohne Wurzel verglichen wird. */
const quadrat = (a: Ortsfeld, b: Ortsfeld) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

/**
 * Welcher Auslöser jetzt im Vorbeigehen beginnt.
 * Eingaben: Stellen der Karte, Feld des Helden, Bedingungen (Dialogvariablen und Besitz), die
 * Auslöser, die in dieser Annäherung schon ausgelöst haben (aus dem letzten Takt).
 * Ausgabe: der nächste Auslöser im Radius, dessen Bedingung gilt und der in dieser Annäherung noch
 * nicht ausgelöst hat; dazu die neue Menge (wer den Radius verlassen hat, fällt heraus).
 * Beispiel: Steg auf 49,14, Radius 4, nach dem Clubkampf; Held auf 46,15 → Steg. Bleibt er dort
 * stehen, nichts mehr; geht er auf 40,20 und wieder zurück → wieder der Steg.
 * Sonderfall: Bedingung unlesbar → wirft (bedingung.ts); die Daten prüft der Test von orte.json.
 */
export function ortsvorbeiHier(
  stellen: readonly Ortsstelle[],
  held: Ortsfeld,
  bedingungen: Readonly<Record<string, unknown>>,
  ausgeloest: ReadonlySet<string>,
): Ortsvorbeitakt {
  const nah = stellen.filter((s) => quadrat(s.feld, held) <= s.angabe.radius ** 2);
  const nahNamen = new Set(nah.map((s) => s.name));
  const noch = new Set([...ausgeloest].filter((n) => nahNamen.has(n)));
  const stelle =
    [...nah]
      .filter((s) => !noch.has(s.name) && erfuellt(s.angabe.wenn, bedingungen))
      .sort((a, b) => quadrat(a.feld, held) - quadrat(b.feld, held))[0] ?? null;
  if (stelle) noch.add(stelle.name);
  return { stelle, ausgeloest: noch };
}
