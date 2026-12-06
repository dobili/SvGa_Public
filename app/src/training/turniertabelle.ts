/**
 * Tabelle und Paarungen des Monatsturniers (Wunsch des Autors, 6.12.2026): Punkte, Partien,
 * Feinwertung Sonneborn-Berger und Platz je Teilnehmer, dazu die Paarungen je Runde mit Ergebnis.
 *
 * Rolle im Gesamtbild: Die Seite „Monatsturnier“ und die Karte auf „Spielen“ zeigen beides; die
 * Ehrung am Ende (turnierfolge.ts) nimmt den Platz des Lesers daraus. Die Partien zwischen den
 * Bots stehen fest (monatsturnier.ts, botergebnis), sichtbar werden sie Runde für Runde: Runde r
 * ist „dran“, sobald der Leser r eigene Partien gespielt hat, und alle Runden, wenn das Turnier
 * abgeschlossen ist. So wächst die Tabelle mit dem Leser, statt am ersten Tag fertig dazustehen.
 * Reine Funktionen.
 * Abhängigkeiten: training/monatsturnier.ts, spiel/wertung.ts (Typ Punktwert).
 */
import type { Punktwert } from "../spiel/wertung";
import {
  BERGER_SECHS,
  botergebnis,
  istAbgeschlossen,
  LESER,
  LESER_STARTNUMMER,
  teilnehmerZu,
  type Monatsturnier,
} from "./monatsturnier";

/** Eine Paarung: Weiß, Schwarz (Kennung oder LESER), Punkte von Weiß oder null (offen). */
export interface Paarung {
  readonly runde: number;
  readonly weiss: string;
  readonly schwarz: string;
  readonly weissPunkte: Punktwert | null;
}

/** Eine Zeile der Tabelle. */
export interface Tabellenzeile {
  readonly teilnehmer: string;
  readonly platz: number;
  readonly punkte: number;
  readonly partien: number;
  /** Sonneborn-Berger: Summe der Punkte der besiegten Gegner plus halbe Punkte der Remisgegner. */
  readonly feinwertung: number;
}

/** Das Gegenstück eines Punktwerts. Beispiel: 1 → 0, ½ → ½. */
function gegenwert(punkte: Punktwert): Punktwert {
  return punkte === 1 ? 0 : punkte === 0 ? 1 : 0.5;
}

/** Zahl der sichtbaren Runden: gespielte eigene Partien, alle nach dem Abschluss. */
export function sichtbareRunden(turnier: Monatsturnier, jetzt: Date): number {
  return istAbgeschlossen(turnier, jetzt) ? BERGER_SECHS.length : turnier.partien.length;
}

/** Das Ergebnis einer eigenen Paarung aus Sicht von Weiß, oder null, solange sie offen ist. */
function eigenesErgebnis(turnier: Monatsturnier, weiss: string, schwarz: string): Punktwert | null {
  const bot = weiss === LESER ? schwarz : weiss;
  const partie = turnier.partien.find((p) => p.bot === bot);
  if (!partie) return null;
  return weiss === LESER ? partie.punkte : gegenwert(partie.punkte);
}

/** Das Ergebnis einer Botpartie, wenn ihre Runde sichtbar ist. */
function botpartie(turnier: Monatsturnier, weiss: number, schwarz: number): Punktwert {
  const zahl = (nummer: number) => turnier.staerken[nummer - 1] ?? 0;
  return botergebnis(
    turnier.monat,
    { kennung: teilnehmerZu(turnier, weiss), zahl: zahl(weiss) },
    { kennung: teilnehmerZu(turnier, schwarz), zahl: zahl(schwarz) },
  );
}

/**
 * Alle 15 Paarungen in der Reihenfolge der Berger-Tafel, mit Ergebnis, soweit bekannt.
 *
 * Eingaben: Turnier, Zeitpunkt (für den Abschluss am Monatsende). Ausgabe: je Runde drei
 * Paarungen. Beispiel: eine eigene Partie gespielt → Runde 1 mit beiden Botpartien, die eigene
 * Partie in ihrer Runde, alle übrigen Botpartien offen.
 * Sonderfall: Eigene Partien stehen immer mit Ergebnis da, auch in einer noch nicht sichtbaren Runde.
 */
export function paarungen(turnier: Monatsturnier, jetzt: Date): Paarung[] {
  const sichtbar = sichtbareRunden(turnier, jetzt);
  return BERGER_SECHS.flatMap((runde, stelle) =>
    runde.map(([w, s]) => {
      const weiss = teilnehmerZu(turnier, w);
      const schwarz = teilnehmerZu(turnier, s);
      const eigene = w === LESER_STARTNUMMER || s === LESER_STARTNUMMER;
      const weissPunkte = eigene
        ? eigenesErgebnis(turnier, weiss, schwarz)
        : stelle < sichtbar
          ? botpartie(turnier, w, s)
          : null;
      return { runde: stelle + 1, weiss, schwarz, weissPunkte };
    }),
  );
}

/** Punkte und Partien je Teilnehmer aus den Paarungen mit Ergebnis. */
function punktestand(liste: readonly Paarung[]): Map<string, { punkte: number; partien: number }> {
  const stand = new Map<string, { punkte: number; partien: number }>();
  const zaehle = (wer: string, punkte: number) => {
    const alt = stand.get(wer) ?? { punkte: 0, partien: 0 };
    stand.set(wer, { punkte: alt.punkte + punkte, partien: alt.partien + 1 });
  };
  for (const p of liste) {
    if (p.weissPunkte === null) continue;
    zaehle(p.weiss, p.weissPunkte);
    zaehle(p.schwarz, gegenwert(p.weissPunkte));
  }
  return stand;
}

/** Sonneborn-Berger je Teilnehmer: je Partie eigene Punkte mal Punkte des Gegners. */
function feinwertungen(
  liste: readonly Paarung[],
  punkte: (wer: string) => number,
): Map<string, number> {
  const fein = new Map<string, number>();
  const addiere = (wer: string, wert: number) => fein.set(wer, (fein.get(wer) ?? 0) + wert);
  for (const p of liste) {
    if (p.weissPunkte === null) continue;
    addiere(p.weiss, p.weissPunkte * punkte(p.schwarz));
    addiere(p.schwarz, gegenwert(p.weissPunkte) * punkte(p.weiss));
  }
  return fein;
}

/**
 * Die Tabelle (rein): nach Punkten, dann Sonneborn-Berger; bei Gleichstand in beidem teilen sich
 * die Teilnehmer den Platz (und stehen in der Reihenfolge ihrer Startnummer).
 *
 * Eingaben: Turnier, Zeitpunkt. Ausgabe: sechs Zeilen, beste zuerst.
 * Beispiel: Leser 2 aus 2, Bot A 1½ aus 2 → Leser Platz 1, Bot A Platz 2.
 * Sonderfall: ohne gespielte Partie → alle Platz 1 mit 0 Punkten.
 */
export function turniertabelle(turnier: Monatsturnier, jetzt: Date): Tabellenzeile[] {
  const liste = paarungen(turnier, jetzt);
  const stand = punktestand(liste);
  const punkte = (wer: string) => stand.get(wer)?.punkte ?? 0;
  const fein = feinwertungen(liste, punkte);
  const alle = [...turnier.bots, LESER].map((teilnehmer) => ({
    teilnehmer,
    punkte: punkte(teilnehmer),
    partien: stand.get(teilnehmer)?.partien ?? 0,
    feinwertung: fein.get(teilnehmer) ?? 0,
  }));
  const sortiert = alle
    .map((z, i) => ({ z, i }))
    .sort((a, b) => b.z.punkte - a.z.punkte || b.z.feinwertung - a.z.feinwertung || a.i - b.i)
    .map(({ z }) => z);
  return sortiert.map((z) => ({
    ...z,
    platz:
      sortiert.findIndex((o) => o.punkte === z.punkte && o.feinwertung === z.feinwertung) + 1,
  }));
}

/** Platz und Punkte des Lesers. Beispiel: Tabelle mit Leser auf 3 → { platz: 3, … }. */
export function eigeneZeile(turnier: Monatsturnier, jetzt: Date): Tabellenzeile {
  const zeile = turniertabelle(turnier, jetzt).find((z) => z.teilnehmer === LESER);
  // Der Leser steht immer in der Tabelle; die Vorgabe beruhigt nur den Typ.
  return zeile ?? { teilnehmer: LESER, platz: 1, punkte: 0, partien: 0, feinwertung: 0 };
}
