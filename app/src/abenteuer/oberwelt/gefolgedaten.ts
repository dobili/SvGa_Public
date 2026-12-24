/**
 * Daten der Begleiter beim Laden einer Karte (regeln/gefolge.ts, Wunsch des Autors, 25.11.2026):
 * Wer begleitet, steht nicht zugleich an seinem Platz auf der Karte; sein Bogen wird geladen, auch
 * wenn er auf dieser Karte sonst nicht steht.
 *
 * Rolle im Gesamtbild: Teil von oberwelt/weltdaten.ts (ladeWelt); gezeichnet wird in
 * oberwelt/gefolgeschicht.ts.
 * Abhängigkeiten: daten/laden.ts (Typ), figurbogen.ts.
 */
import type { Ortdaten } from "../daten/laden";
import type { Aufstellung } from "../regeln/auftritt";
import { feldVon, type Figurobjekt } from "../regeln/sichtsperre";
import { figurenbildAdresse } from "./figurbogen";

interface Kartenobjekt {
  readonly name?: string;
  readonly type?: string;
}

/** Kurzname einer Figur wie im Tag `#sprecher`: „figur.juno.name“ → „juno“. */
function sprecherDer(figur: { readonly name: string }): string {
  return figur.name.split(".")[1] ?? "";
}

/**
 * Die Karte ohne die Figuren und Statisten, die gerade begleiten. Eingaben: Tiled-Karte, Ort,
 * Kurznamen der Begleiter. Eine Figur zählt über ihren Namen in orte.json (Objekt „junoClub“ mit
 * Name „figur.juno.name“ ist Juno), ein Statist über seinen Objektnamen (Juno am Bahndamm).
 * Beispiel: begleiter „juno“ im Clubraum → das Objekt „junoClub“ fehlt.
 */
export function ohneBegleiter<T extends object>(
  karte: T,
  ort: Ortdaten,
  begleiter: readonly string[],
): T {
  if (!begleiter.length) return karte;
  const ebenen = (karte as { layers?: readonly { objects?: readonly Kartenobjekt[] }[] }).layers;
  if (!ebenen) return karte;
  const begleitet = (o: Kartenobjekt): boolean => {
    if (!o.name || (o.type !== "figur" && o.type !== "statist")) return false;
    const figur = ort.figuren.find((f) => f.kennung === `${ort.kennung}.${o.name}`);
    return begleiter.includes(figur ? sprecherDer(figur) : o.name);
  };
  const gefiltert = ebenen.map((e) =>
    e.objects ? { ...e, objects: e.objects.filter((o) => !begleitet(o)) } : e,
  );
  return { ...karte, layers: gefiltert };
}

/**
 * Der Bogen je Begleiter (Schlüssel: Kurzname), aus der ersten Figur mit diesem Namen und einem
 * `sprite` in orte.json; Begleiter ohne Bogen im Paket fehlen.
 * Beispiel: ["juno"] → { juno: "blob:…" } aus „figuren/juno.png“.
 */
export async function begleiterbilderFuer(
  orte: readonly Ortdaten[],
  begleiter: readonly string[],
): Promise<Record<string, string>> {
  const paare = await Promise.all(
    begleiter.map(async (name) => {
      const figur = orte.flatMap((o) => o.figuren).find((f) => sprecherDer(f) === name && f.sprite);
      const adresse = figur?.sprite ? await figurenbildAdresse(figur.sprite) : null;
      return adresse ? ([name, adresse] as const) : null;
    }),
  );
  return Object.fromEntries(paare.filter((p) => p !== null));
}

/** Was diese Hilfen aus der gemerkten Aufstellung lesen (regeln/auftritt.ts, Aufstellung). */
interface Vorheraufstellung {
  readonly karte: string;
  readonly figuren: ReadonlyMap<string, { readonly x: number; readonly y: number }>;
}

/** Die Objekte der gemerkten Aufstellung, die als Begleiter mitgehen, mit ihrem Kurznamen. */
function begleitendeAusVorher(
  ort: Ortdaten,
  begleiter: readonly string[],
  vorher: Vorheraufstellung | null,
): [string, string][] {
  return [...(vorher?.figuren.keys() ?? [])].flatMap((name) => {
    const figur = ort.figuren.find((f) => f.kennung === `${ort.kennung}.${name}`);
    const kurz = figur ? sprecherDer(figur) : name;
    return begleiter.includes(kurz) ? [[name, kurz] as [string, string]] : [];
  });
}

/**
 * Die Namen, für die die Sichtsperre nicht gilt (regeln/sichtsperre.ts): die Begleiter und die
 * Objekte, mit denen sie bis eben an ihrem Platz standen.
 * Warum (Befund des Autors, 28.11.2026): Juno wartete am Ortsschild im Park; nach dem Gespräch
 * (`begleiter = "juno"`) stellte die Sichtsperre „junoLandstrasse“ wieder hin und ließ sie zum
 * Ausgang gehen, während die Begleiterin schon hinter dem Helden stand: zwei Junos.
 * Beispiel: begleiter ["juno"], vorher junoLandstrasse und patel → {"juno", "junoLandstrasse"}.
 */
export function begleitendeObjekte(
  ort: Ortdaten,
  begleiter: readonly string[],
  vorher: Vorheraufstellung | null,
): Set<string> {
  return new Set([...begleiter, ...begleitendeAusVorher(ort, begleiter, vorher).map(([n]) => n)]);
}

/**
 * Wo ein neuer Begleiter erscheint: auf dem Feld, auf dem er auf dieser Karte bis eben stand
 * (gemerkte Aufstellung derselben Karte). So geht Juno vom Ortsschild los, statt dort zu
 * verschwinden und neben dem Helden aufzutauchen. Kurzname → Feld.
 * Beispiel: Park, junoLandstrasse auf 61,20, begleiter ["juno"] → { juno: { x: 61, y: 20 } }.
 * Sonderfall: andere Karte (Kartenwechsel) → {} (der Begleiter kommt neben dem Helden herein).
 */
export function begleiterStart(
  ort: Ortdaten,
  begleiter: readonly string[],
  vorher: Vorheraufstellung | null,
  karte: string,
): Record<string, { x: number; y: number }> {
  if (vorher?.karte !== karte) return {};
  const start: Record<string, { x: number; y: number }> = {};
  for (const [name, kurz] of begleitendeAusVorher(ort, begleiter, vorher)) {
    const feld = vorher.figuren.get(name);
    if (feld) start[kurz] = { x: feld.x, y: feld.y };
  }
  return start;
}

/** So nah (Felder, größere Achse) an ihrem Platz gilt eine Begleiterin als dort abgestellt. */
const AM_PLATZ = 1;

/**
 * Das Gegenstück zu begleiterStart: Wer bis eben mitging und jetzt an einem Platz der Karte steht,
 * war schon da, wenn der Dialog ihn dorthin geführt hat. Ausgabe: die gemerkte Aufstellung mit
 * diesen Figuren, damit der Auftritt sie nicht noch einmal einblendet oder durch die Tür holt.
 * Warum (Verifizierer, 24.12.2026, Auswärtsspiel in Cedar Creek): Juno verschwand neben dem Helden
 * und erschien am zweiten Brett.
 * Beispiel: gefolge juno auf 16,9, Objekt „juno“ auf 16,8 → „juno“ zählt als aufgestellt.
 * Sonderfall: Sie steht weiter weg als ein Feld → unverändert (sie kommt durch den Übergang).
 */
export function mitAbgestellten(
  vorher: Aufstellung | null,
  ort: Ortdaten,
  objekte: readonly Figurobjekt[],
): Aufstellung | null {
  if (!vorher?.gefolge?.size) return vorher;
  const figuren = new Map(vorher.figuren);
  for (const o of objekte) {
    const name = String(o.name);
    const figur = ort.figuren.find((f) => f.kennung === `${ort.kennung}.${name}`);
    const stand = vorher.gefolge.get(figur ? sprecherDer(figur) : name);
    const platz = feldVon(o);
    if (!stand || figuren.has(name)) continue;
    const weit = Math.max(Math.abs(stand.x - platz.x), Math.abs(stand.y - platz.y));
    if (weit <= AM_PLATZ) figuren.set(name, stand);
  }
  return { ...vorher, figuren };
}
