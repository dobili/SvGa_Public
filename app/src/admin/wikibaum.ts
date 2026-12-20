/**
 * Baum der Seitenleiste im Wiki: Seiten eines Bereichs, geschachtelt nach ihrem Pfad.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (20.12.2026): Seitenleiste mit Baum statt langer Liste.
 * Geteilte Seiten (pipeline/wiki_aufbereiten.py, „projekt/regelwerk/wege“) hängen unter ihrer
 * Übersicht („projekt/regelwerk“); alles andere steht flach im Bereich, in der Reihenfolge des
 * Servers. Reine Funktionen, die Darstellung macht Wikileiste.tsx.
 * Abhängigkeiten: keine (nur Typen aus schnittstelle.ts).
 */
import type { Wikieintrag } from "./schnittstelle";

/** Ein Knoten des Baums: die Seite und ihre Unterseiten. */
export interface Baumknoten {
  readonly seite: Wikieintrag;
  /** Titel im Baum: ohne den Vorsatz der Übersicht („Regelwerk: Wege“ → „Wege“). */
  readonly kurztitel: string;
  readonly kinder: Baumknoten[];
}

/** Längster echter Vorsatz des Pfads, der selbst eine Seite ist, sonst null. */
function elternpfad(pfad: string, vorhanden: ReadonlySet<string>): string | null {
  const teile = pfad.split("/");
  for (let laenge = teile.length - 1; laenge > 0; laenge--) {
    const kandidat = teile.slice(0, laenge).join("/");
    if (vorhanden.has(kandidat)) return kandidat;
  }
  return null;
}

/**
 * Baut den Baum eines Bereichs.
 * Beispiel: „projekt/regelwerk“ und „projekt/regelwerk/wege“ → ein Knoten mit einem Kind
 * „Wege“. Sonderfall: Liegt die Übersicht in einem anderen Bereich, steht die Seite oben.
 */
export function baum(seiten: readonly Wikieintrag[]): Baumknoten[] {
  const vorhanden = new Set(seiten.map((s) => s.pfad));
  const knoten = new Map<string, Baumknoten>();
  for (const seite of seiten) knoten.set(seite.pfad, { seite, kurztitel: seite.titel, kinder: [] });
  const wurzeln: Baumknoten[] = [];
  for (const seite of seiten) {
    const eigen = knoten.get(seite.pfad) as Baumknoten;
    const eltern = elternpfad(seite.pfad, vorhanden);
    const oben = eltern ? knoten.get(eltern) : undefined;
    if (!oben) {
      wurzeln.push(eigen);
      continue;
    }
    const vorsatz = `${oben.seite.titel}: `;
    const kurz = seite.titel.startsWith(vorsatz) ? seite.titel.slice(vorsatz.length) : seite.titel;
    oben.kinder.push({ ...eigen, kurztitel: kurz });
    knoten.set(seite.pfad, oben.kinder[oben.kinder.length - 1] as Baumknoten);
  }
  return wurzeln;
}

/** Alle Vorfahren eines Pfads im Baum (zum Aufklappen bis zur offenen Seite). */
export function vorfahren(pfad: string, seiten: readonly Wikieintrag[]): string[] {
  const vorhanden = new Set(seiten.map((s) => s.pfad));
  const kette: string[] = [];
  let eltern = elternpfad(pfad, vorhanden);
  while (eltern) {
    kette.push(eltern);
    eltern = elternpfad(eltern, vorhanden);
  }
  return kette;
}
