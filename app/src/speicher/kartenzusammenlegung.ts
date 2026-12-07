/**
 * Schreibt gespeicherte Karten auf die zusammengelegten Sorten um (Wünsche des Autors, 7.12.2026):
 * „Schwache Felder“ → Bauernkompass; Turmregel, Opposition, Schlüsselfelder → Endspielfibel.
 *
 * Rolle im Gesamtbild: Teil des Lesens des Spielstands (speicher/abenteuerstandLesen.ts). Die Beta
 * dürfte das Speicherformat einfach ändern; eine kleine Umschreibung hält aber Besitz, Deck und die
 * schon gelesenen Kartenlehren der Leser. Wer zwei alte Karten besaß, die nun eine sind, hat die
 * neue einmal (dauerhafte Karten zählen 1, R27).
 * Abhängigkeiten: abenteuer/schnittstelle/karten.ts (Zuordnung, Typen).
 */
import { KARTEN_ZUSAMMENGELEGT, type Kartenbesitz } from "../abenteuer/schnittstelle/karten";
import type { Partiekarten } from "../abenteuer/schnittstelle/spielstand";

/** Die neue Kennung einer alten Karte; unverändert, wenn sie nicht zusammengelegt wurde. */
export function neueKennung(kennung: string): string {
  return KARTEN_ZUSAMMENGELEGT[kennung] ?? kennung;
}

/** Ist die Kennung das Ziel einer Zusammenlegung (Bauernkompass, Endspielfibel)? */
function istZiel(kennung: string): boolean {
  return Object.values(KARTEN_ZUSAMMENGELEGT).includes(kennung);
}

/**
 * Der Besitz mit neuen Kennungen, jede zusammengelegte Sorte einmal (früheste Zeit des Erhalts).
 * Beispiel: [opposition, turmregel, zweiteChance ×2] → [endspielfibel, zweiteChance ×2].
 */
export function besitzUmgeschrieben(besitz: readonly Kartenbesitz[]): Kartenbesitz[] {
  const ergebnis: Kartenbesitz[] = [];
  for (const k of besitz) {
    const kennung = neueKennung(k.kennung);
    const schon = ergebnis.findIndex((e) => e.kennung === kennung);
    if (schon < 0) {
      ergebnis.push({ ...k, kennung });
      continue;
    }
    const alt = ergebnis[schon];
    if (alt && istZiel(kennung)) {
      ergebnis[schon] = {
        kennung,
        anzahl: Math.max(alt.anzahl, k.anzahl),
        erhalten: alt.erhalten <= k.erhalten ? alt.erhalten : k.erhalten,
      };
    } else {
      ergebnis.push({ ...k, kennung });
    }
  }
  return ergebnis;
}

/** Eine Liste von Kennungen umgeschrieben, die Ziele der Zusammenlegung höchstens einmal. */
export function kennungenUmgeschrieben(liste: readonly string[]): string[] {
  const neu = liste.map(neueKennung);
  return neu.filter((k, i) => !istZiel(k) || neu.indexOf(k) === i);
}

/**
 * Die Karten einer laufenden Partie umgeschrieben: Deck (ein Ziel höchstens einmal), gespielte
 * Karten, freie und erneuerte Karten.
 */
export function partiekartenUmgeschrieben(karten: Partiekarten): Partiekarten {
  return {
    ...karten,
    deck: kennungenUmgeschrieben(karten.deck),
    gespielt: karten.gespielt.map((k) => ({ ...k, kennung: neueKennung(k.kennung) })),
    ...(karten.frei ? { frei: karten.frei.map(neueKennung) } : {}),
    ...(karten.erneuert ? { erneuert: karten.erneuert.map(neueKennung) } : {}),
  };
}
