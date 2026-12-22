/**
 * Nachts nach Hause (Befund N6, 22.12.2026): Wer in orte.json `nachts_heim` trägt, ist von 21 bis
 * 7 Uhr nicht an seinem Szenenplatz, auch wenn sein `wenn` gerade gilt.
 *
 * Warum: Eine Figur, deren `wenn` gilt, hält die Geschichte rund um die Uhr fest (Regel 1,
 * regeln/tagesablauf.ts), und außerhalb des Heimatorts zählt der Tagesablauf nicht. Deshalb standen
 * um 23 Uhr noch Kinder in der Bibliothek und Mrs. Albescu im Regen auf ihrem Hocker.
 *
 * Ausnahmen, damit niemand für eine Aufgabe fehlt: Ist eine Figur der Person Ziel (laufender,
 * nächster oder kommender Schritt, Umweg, „Was jetzt?“; oberwelt/tagesaufstellung.ts), bleibt sie.
 * Kann sie gerade eine neue Quest vergeben, sagt das ihre Bedingung in `nachts_heim`. Beispiel: Mae
 * bleibt, solange sie zur Sternennacht einladen kann.
 * Niemand verschwindet vor den Augen des Spielers: Solange der Held auf der Karte bleibt (auch über
 * Gespräch und Partie), gilt die Stunde des letzten Aufbaus (aufstellungsstunde, regeln/auftritt.ts).
 * Rolle im Gesamtbild: reine Regel; dieselbe rechnet die Gesamtsimulation
 * (pipeline/abenteuer/gesamtsimulation-uhr.cjs, nachtsHeim).
 * Abhängigkeiten: regeln/bedingung.ts, regeln/tagesablauf.ts.
 */
import { erfuellt } from "./bedingung";
import { imBlock, type Ortsfigur, type Tagesablaeufe } from "./tagesablauf";

/** Die Nacht der Kinder aus tagesablaeufe.json („zuhause“), hier für alle mit `nachts_heim`. */
const NACHT = { von: 21, bis: 7 } as const;

/** Wer nachts nicht an seinem Szenenplatz steht. */
export interface Nachtsheim {
  /** Personen im Heimatort: Statt der Szene stellt die Uhr sie hin (oder gar nicht). */
  readonly frei: ReadonlySet<string>;
  /** Objektnamen ohne Tagesablauf an diesem Ort: Sie fehlen auf der Karte. */
  readonly fehlt: ReadonlySet<string>;
}

/**
 * Wer zur Stunde nachts zu Hause ist. Eingaben: Kennung und Figuren des Orts, Zuordnung zu Personen,
 * Objektnamen der Ziele, Dialogvariablen, Abläufe, Stunde.
 * Beispiel: Cedar Creek, 23 Uhr, kein Schritt zeigt auf Dex → `fehlt` enthält „dex“ (sein Heimatort
 * ist das Camp); Maple Falls, 23 Uhr → `frei` enthält „carla“, die Uhr stellt sie ins Bett.
 * Sonderfall: tagsüber (7 bis 21 Uhr) beide leer.
 */
export function nachtsheim(
  ort: { readonly kennung: string; readonly figuren: readonly Ortsfigur[] },
  zuordnung: ReadonlyMap<string, string>,
  ziele: ReadonlySet<string>,
  variablen: Readonly<Record<string, unknown>>,
  ablaeufe: Tagesablaeufe,
  stunde: number,
): Nachtsheim {
  const frei = new Set<string>();
  const fehlt = new Set<string>();
  if (!imBlock(NACHT, stunde)) return { frei, fehlt };
  const nameVon = (f: Ortsfigur): string => f.kennung.slice(f.kennung.indexOf(".") + 1);
  const gebraucht = new Set([...ziele].map((z) => zuordnung.get(z) ?? z));
  for (const f of ort.figuren) {
    const regel = f.nachts_heim;
    if (regel === undefined || regel === false) continue;
    if (f.wenn !== undefined && !erfuellt(f.wenn, variablen)) continue;
    if (regel !== true && !erfuellt(regel, variablen)) continue;
    const name = nameVon(f);
    const person = zuordnung.get(name);
    if (gebraucht.has(person ?? name)) continue;
    const ablauf = person === undefined ? undefined : ablaeufe.figuren[person];
    if (person !== undefined && ablauf?.ort === ort.kennung && ablauf.bloecke) frei.add(person);
    else fehlt.add(name);
  }
  return { frei, fehlt };
}
