/**
 * Liest den Abenteuerteil einer gespeicherten Partie (Partieeinstellung `abenteuer`) vollständig.
 *
 * Warum: Bisher las speicher/partienLesen.ts nur Kennung, Zeitnot, Ablenkung, Stärkewechsel und die
 * Varianten „blind“ und „schach960“. Nach einem Neuladen fehlten deshalb Porträt, Kulisse,
 * Kandidatenwahl, „Buch und Bruch“ und die Variante „gehoer“: Die Spielhülle zeigte keinen Kopf,
 * und zwei Partieformen griffen nicht mehr (Befund beim Fotografieren der Hülle, 14.11.2026).
 * Ausgelagert, weil partienLesen.ts die Grenze von 400 Zeilen erreicht hat.
 * Seit den Regelvarianten (26.11.2026) ist die Variante eine offene Liste von Kennungen.
 * Abhängigkeiten: spiel/partie.ts (Typ), engine/stufen.ts (Typ der Stufennummer).
 */
import type { Stufennummer } from "../engine/stufen";
import type { Partieeinstellung } from "../spiel/partie";
import { bekannteVariante } from "../spiel/varianten/alle";

type Abenteuerteil = NonNullable<Partieeinstellung["abenteuer"]>;

const STUFE_MIN = 1;
const STUFE_MAX = 10;

function istObjekt(wert: unknown): wert is Record<string, unknown> {
  return typeof wert === "object" && wert !== null;
}

function textliste(wert: unknown): string[] | null {
  return Array.isArray(wert) && wert.every((x) => typeof x === "string") ? wert : null;
}

/** Zeitnot, Ablenkung und Stärkewechsel: die Teile, die die Engine beeinflussen. */
function engineteil(roh: Record<string, unknown>): Partial<Abenteuerteil> {
  const teil: { -readonly [K in keyof Abenteuerteil]?: Abenteuerteil[K] } = {};
  const zeitnot = roh.zeitnotBis;
  if (typeof zeitnot === "number" && Number.isInteger(zeitnot) && zeitnot > 0)
    teil.zeitnotBis = zeitnot;
  const w = roh.abgelenktAb;
  if (istObjekt(w) && typeof w.halbzug === "number" && typeof w.faktor === "number") {
    teil.abgelenktAb = { halbzug: w.halbzug, faktor: w.faktor };
  }
  if (roh.flaggen === true) teil.flaggen = true;
  if (typeof roh.zeitgeschenkMs === "number" && Number.isFinite(roh.zeitgeschenkMs))
    teil.zeitgeschenkMs = roh.zeitgeschenkMs;
  if (Array.isArray(roh.staerkeWechsel)) {
    teil.staerkeWechsel = roh.staerkeWechsel.filter((n): n is number => Number.isInteger(n));
  }
  return teil;
}

/** „Buch und Bruch“: Linie aus Zügen und eine gültige Stufe, sonst nichts. */
function buchbruchAus(roh: unknown): Abenteuerteil["buchbruch"] | undefined {
  if (!istObjekt(roh)) return undefined;
  const linie = textliste(roh.linie);
  const stufe = roh.stufe;
  if (!linie || typeof stufe !== "number" || !Number.isInteger(stufe)) return undefined;
  if (stufe < STUFE_MIN || stufe > STUFE_MAX) return undefined;
  return { linie, stufe: stufe as Stufennummer };
}

/** Form und Bild der Partie: Variante, Kandidaten, Buch und Bruch, Kulisse, Porträt. */
function formteil(roh: Record<string, unknown>): Partial<Abenteuerteil> {
  const teil: { -readonly [K in keyof Abenteuerteil]?: Abenteuerteil[K] } = {};
  // Offene Liste (spiel/varianten/alle.ts): jede angemeldete oder vom Abenteuer angekündigte
  // Variante, Unbekanntes fällt weg.
  if (typeof roh.variante === "string" && bekannteVariante(roh.variante))
    teil.variante = roh.variante;
  if (roh.lehrpartie === true) teil.lehrpartie = true;
  const kandidaten = textliste(roh.kandidaten);
  if (kandidaten) teil.kandidaten = kandidaten;
  const buchbruch = buchbruchAus(roh.buchbruch);
  if (buchbruch) teil.buchbruch = buchbruch;
  const vorspiel = textliste(roh.vorspiel);
  if (vorspiel) teil.vorspiel = vorspiel;
  if (typeof roh.kulisse === "string") teil.kulisse = roh.kulisse;
  if (typeof roh.portraet === "string") teil.portraet = roh.portraet;
  if (typeof roh.spielstand === "string") teil.spielstand = roh.spielstand;
  if (typeof roh.zaehltFuerApp === "boolean") teil.zaehltFuerApp = roh.zaehltFuerApp;
  const vorgeschichte = textliste(roh.vorgeschichte);
  if (vorgeschichte) teil.vorgeschichte = vorgeschichte;
  const kurzform = kurzformAus(roh.kurzform);
  if (kurzform) teil.kurzform = kurzform;
  return teil;
}

const KURZFORMEN = ["stellungsduell", "vorteil", "endspiel"] as const;
const ZIELE = ["sieg", "remis"] as const;

/** Kurze Partieform: Art und eine ganze Zugzahl über null, sonst nichts. */
function kurzformAus(roh: unknown): Abenteuerteil["kurzform"] | undefined {
  if (!istObjekt(roh)) return undefined;
  const art = KURZFORMEN.find((k) => k === roh.art);
  const zuege = roh.zuege;
  if (!art || typeof zuege !== "number" || !Number.isInteger(zuege) || zuege <= 0) return undefined;
  const ziel = ZIELE.find((z) => z === roh.ziel);
  return {
    art,
    zuege,
    ...(typeof roh.mindestvorteil === "number" ? { mindestvorteil: roh.mindestvorteil } : {}),
    ...(ziel ? { ziel } : {}),
  };
}

/**
 * Der Abenteuerteil aus gespeicherten Rohdaten; ohne gültige Kennung kein Abenteuerteil.
 * Beispiel: { kennung: "mapleFalls.skaterJo", portraet: "portraets/jo.svg" } bleibt vollständig.
 * Sonderfälle: Unbekannte Varianten und kaputte Teile fallen einzeln weg, der Rest bleibt.
 */
export function abenteuerteil(roh: unknown): Pick<Partieeinstellung, "abenteuer"> {
  if (!istObjekt(roh) || typeof roh.kennung !== "string") return {};
  return { abenteuer: { kennung: roh.kennung, ...engineteil(roh), ...formteil(roh) } };
}
