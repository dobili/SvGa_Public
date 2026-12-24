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
 * Die Geschichte ruht (Hauptchat, 23.12.2026): Trägt ein Ort `nachtszenen`, hält ihn nachts gar nichts
 * mehr fest, weder ein Questschritt noch `wenn`, `fest_wenn` oder `fest_auf`; Erwachsene von 23 bis 7
 * Uhr, Kinder ab 21 Uhr. Der Clubkampf lief sonst um vier Uhr früh. Nur solange die Bedingung in
 * `nachtszenen` gilt, spielt dort eine Szene in der Nacht (erster Abend mit Mama, Sternennacht), und es
 * bleibt bei der Regel oben. „Warten …“ führt immer zum Morgen (useWarten.tsx).
 * Einzelne Figuren bleiben für ihre Szene (`nachtszene` der Figur, 23.12.2026): {rivale} an der
 * Stahlbrücke bis 23 Uhr, Mama am Bahnhof. Mit `nachtszenen` am Ort blieben dort alle Kinder wach.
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
/** So lange ruht die Geschichte für Erwachsene. */
const RUHE = { von: 23, bis: 7 } as const;
/** Ambrose schläft nie; er wohnt im Brett. */
const GEIST = "ambrose";

/** Wer nachts nicht an seinem Szenenplatz steht. */
export interface Nachtsheim {
  /** Personen im Heimatort: Statt der Szene stellt die Uhr sie hin (oder gar nicht). */
  readonly frei: ReadonlySet<string>;
  /** Objektnamen ohne Tagesablauf an diesem Ort: Sie fehlen auf der Karte. */
  readonly fehlt: ReadonlySet<string>;
  /** Ruht die Geschichte hier (`nachtszenen`)? Dann hält `fest_auf` die Freien auch nicht. */
  readonly ruht: boolean;
}

/** Ein Ort, soweit die Nachtregel ihn liest. */
interface Nachtort {
  readonly kennung: string;
  readonly figuren: readonly Ortsfigur[];
  readonly nachtszenen?: boolean | string;
}

/**
 * Ruht die Geschichte an diesem Ort zur Stunde? Nur mit `nachtszenen`, und nicht, solange dort eine
 * Szene in der Nacht spielt. Beispiel: Maple Falls, 3 Uhr, Club beigetreten → true; am ersten Abend
 * (nicht ersteNachtGesehen) → false. `kind`: Kinder gehen schon um 21 Uhr heim.
 */
export function geschichteRuht(
  ort: Pick<Nachtort, "nachtszenen">,
  variablen: Readonly<Record<string, unknown>>,
  stunde: number,
  kind = false,
): boolean {
  const szene = ort.nachtszenen;
  if (szene === undefined || szene === true || !imBlock(kind ? NACHT : RUHE, stunde)) return false;
  return szene === false || !erfuellt(szene, variablen);
}

/** Hat die Figur gerade eine Szene in der Nacht? Beispiel: victorBruecke, 22 Uhr → true. */
export function hatNachtszene(
  figur: Pick<Ortsfigur, "nachtszene">,
  variablen: Readonly<Record<string, unknown>>,
): boolean {
  const szene = figur.nachtszene;
  return typeof szene === "string" ? erfuellt(szene, variablen) : szene === true;
}

/**
 * Wartet die Figur noch unsichtbar auf ihren Auftritt? Dann hält ihre Nachtszene nur sie selbst, nicht
 * die Person an ihren anderen Plätzen: Nova stand um drei Uhr in der Akademie, weil novaServer in der
 * Tür des Serverraums wartete (S2, 23.12.2026).
 */
function wartetNoch(
  figur: Pick<Ortsfigur, "auftritt">,
  variablen: Readonly<Record<string, unknown>>,
): boolean {
  const wartet = figur.auftritt?.wartet;
  return wartet !== undefined && erfuellt(wartet, variablen);
}

/**
 * Wer zur Stunde nachts zu Hause ist. Eingaben: Kennung und Figuren des Orts, Zuordnung zu Personen,
 * Objektnamen der Ziele, Dialogvariablen, Abläufe, Stunde.
 * Beispiel: Cedar Creek, 23 Uhr, kein Schritt zeigt auf Dex → `fehlt` enthält „dex“ (sein Heimatort
 * ist das Camp); Maple Falls, 23 Uhr → `frei` enthält „carla“, die Uhr stellt sie ins Bett.
 * Sonderfall: tagsüber (7 bis 21 Uhr) beide leer.
 */
export function nachtsheim(
  ort: Nachtort,
  zuordnung: ReadonlyMap<string, string>,
  ziele: ReadonlySet<string>,
  variablen: Readonly<Record<string, unknown>>,
  ablaeufe: Tagesablaeufe,
  stunde: number,
): Nachtsheim {
  const frei = new Set<string>();
  const fehlt = new Set<string>();
  const ruht = geschichteRuht(ort, variablen, stunde, true);
  if (!imBlock(NACHT, stunde)) return { frei, fehlt, ruht };
  const nameVon = (f: Ortsfigur): string => f.kennung.slice(f.kennung.indexOf(".") + 1);
  const gebraucht = new Set([...ziele].map((z) => zuordnung.get(z) ?? z));
  const da = ort.figuren.filter((f) => f.wenn === undefined || erfuellt(f.wenn, variablen));
  const wach = new Set(
    da
      .filter((f) => hatNachtszene(f, variablen) && !wartetNoch(f, variablen))
      .map((f) => zuordnung.get(nameVon(f)) ?? nameVon(f)),
  );
  for (const f of da) {
    const name = nameVon(f);
    const person = zuordnung.get(name);
    if (wach.has(person ?? name) || hatNachtszene(f, variablen)) continue;
    const ablauf = person === undefined ? undefined : ablaeufe.figuren[person];
    const ruhtSie = name !== GEIST && geschichteRuht(ort, variablen, stunde, ablauf?.kind === true);
    if (!ruhtSie) {
      const regel = f.nachts_heim;
      if (regel === undefined || regel === false) continue;
      if (regel !== true && !erfuellt(regel, variablen)) continue;
      if (gebraucht.has(person ?? name)) continue;
    }
    if (person !== undefined && ablauf?.ort === ort.kennung && ablauf.bloecke) frei.add(person);
    else fehlt.add(name);
  }
  return { frei, fehlt, ruht };
}
