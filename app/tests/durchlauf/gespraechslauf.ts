/**
 * Werkzeuge des Gesprächslaufs (gespraechslauf.spec.ts): Startfeld, das Durchtippen im Browser und
 * die Zeilen, in denen Held und Figur zugleich gehen.
 *
 * Warum im Browser getippt wird: Zwischen Lesen und Tippen von außen steht oft schon die nächste
 * Zeile da; die Wartezeit je Zeile wäre dann falsch (N78, 25.12.2026).
 * Abhängigkeiten: welt.ts, oberwelt/gehmomente.json (pipeline/abenteuer/gehweg.py).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Kartenwissen } from "./welt";

/** Erst vor das Ding (südlich), dann daneben, zuletzt darauf. */
const NACHBARN = [
  [0, 1],
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 0],
] as const;

/** Ein Gespräch aus liste.json (pipeline/abenteuer/gespraechsstaende.cjs). */
export interface Gespraech {
  readonly nr: string;
  readonly knoten: string;
  readonly karte: string;
  readonly haupt: boolean;
  readonly besucht: readonly string[];
}

/** Eine Zeile, auf der „Weiter“ warten ließ. */
export interface Wartezeile {
  readonly text: string;
  readonly ms: number;
}

/** Was das Durchtippen eines Gesprächs ergab. */
export interface Tippergebnis {
  /** „zu“: Gespräch vorbei; „partie“: ein Brett steht da; „haengt“: „Weiter“ kam nicht. */
  readonly ende: "zu" | "partie" | "haengt" | "zeit" | "kein Dialog";
  readonly zeilen: readonly string[];
  readonly gewartet: readonly Wartezeile[];
}

/** Einstellungen des Durchtippens (alles in ms). */
export interface Tippregeln {
  /** Ab so viel Warten steht eine Zeile im Ergebnis. */
  readonly nennenAb: number;
  /** So lange ohne tippbaren Knopf gilt als hängen; länger als die Obergrenze der App (30 s). */
  readonly haengtAb: number;
  readonly hoechstens: number;
  /** true: erst die letzte Antwort statt der ersten (zweiter Lauf, andere Wege). */
  readonly rueckwaerts: boolean;
}

/** Tippt ein offenes Gespräch durch; läuft im Browser, deshalb ohne Zugriff auf dieses Modul. */
export function tippeDurch(regeln: Tippregeln): Promise<Tippergebnis> {
  return new Promise((fertig) => {
    const beginn = Date.now();
    const zeilen: string[] = [];
    const gewartet: { text: string; ms: number }[] = [];
    const gewaehlt = new Map<string, number>();
    let ruhig = 0;
    let seit = Date.now();
    let da = false;
    const uhr = setInterval(() => {
      const ende = (art: Tippergebnis["ende"]) => {
        clearInterval(uhr);
        fertig({ ende: art, zeilen, gewartet });
      };
      const dialog = document.querySelector("[data-testid='abenteuer-dialog']");
      if (!dialog && document.querySelector(".abenteuer-partie-brett, .abenteuer-huelle"))
        return ende("partie");
      if (!dialog) {
        ruhig += 1;
        seit = Date.now();
        // Zwischen zwei Gesprächen (Reise, Szenenbild) liegen oft ein, zwei Sekunden.
        if (ruhig > 40) ende(da ? "zu" : "kein Dialog");
        return;
      }
      da = true;
      ruhig = 0;
      const text = (dialog.querySelector(".abenteuer-dialog-text")?.textContent ?? "").trim();
      if (text && text !== zeilen.at(-1)) zeilen.push(text);
      const wahlen = [
        ...document.querySelectorAll<HTMLButtonElement>(
          ".abenteuer-dialog-wahlen button:not([disabled])",
        ),
      ];
      if (regeln.rueckwaerts) wahlen.reverse();
      const mal = (b: HTMLButtonElement) => gewaehlt.get(b.textContent ?? "") ?? 0;
      const wahl = wahlen.sort((a, b) => mal(a) - mal(b))[0];
      const knopf =
        wahl ??
        document.querySelector<HTMLButtonElement>(".abenteuer-dialog-weiter:not([disabled])");
      const jetzt = Date.now();
      if (jetzt - beginn > regeln.hoechstens) return ende("zeit");
      if (!knopf) {
        if (jetzt - seit < regeln.haengtAb) return;
        gewartet.push({ text, ms: jetzt - seit });
        return ende("haengt");
      }
      if (jetzt - seit >= regeln.nennenAb) gewartet.push({ text, ms: jetzt - seit });
      if (wahl) gewaehlt.set(wahl.textContent ?? "", mal(wahl) + 1);
      seit = jetzt;
      knopf.click();
    }, 120);
  });
}

/**
 * Wo der Held beim Beginn steht: neben der Figur oder dem Ding, das dieses Gespräch beginnt, sonst
 * null (dann vor der Tür, simstand.ts). Beispiel: „capital-arena-halle.pressetisch“ → vor dem Tisch.
 * Eine Rückmeldung nach einem Rätsel gehört zu keinem Ding; `knoten` nennt deshalb auch die Knoten davor.
 */
export function startNeben(
  wissen: Kartenwissen,
  knoten: readonly string[],
): { x: number; y: number } | null {
  const passt = (dialog: string | undefined) =>
    dialog !== undefined && knoten.some((k) => k.startsWith(dialog));
  for (const ding of wissen.dinge) {
    if (!passt(ding.regel?.dialog) && !passt(ding.figur?.dialog)) continue;
    for (const feld of ding.felder) {
      const frei = NACHBARN.map(([dx, dy]) => ({ x: feld.x + dx, y: feld.y + dy })).find((f) =>
        wissen.frei(f.x, f.y),
      );
      if (frei) return frei;
    }
  }
  return null;
}

/** Eine Zeile mit `#gehe` für den Helden und eine Figur zugleich. */
export interface Doppelgang {
  readonly datei: string;
  readonly zeile: number;
  readonly knoten: string;
  /** Das längste feste Stück der Zeile (ohne Tags und Ink-Klammern), um sie wiederzuerkennen. */
  readonly stueck: string;
}

const HIER = join(import.meta.dirname, "../..");

/** Ein Weg aus gehmomente.json, so weit hier gebraucht. */
interface Gehmoment {
  readonly datei: string;
  readonly zeile: number;
  readonly knoten: string;
  readonly wer: string;
}

function gehmomente(): readonly Gehmoment[] {
  const pfad = join(HIER, "src/abenteuer/oberwelt/gehmomente.json");
  return (JSON.parse(readFileSync(pfad, "utf8")) as { momente: Gehmoment[] }).momente;
}

/** Alle Knoten („Datei.Knoten“) mit einem geführten Weg. */
export function gehknoten(): ReadonlySet<string> {
  return new Set(gehmomente().map((m) => `${m.datei}.${m.knoten}`));
}

/** Alle Zeilen, in denen Held und Figur zugleich gehen (gehmomente.json und die Ink-Dateien). */
export function doppelgaenge(): Doppelgang[] {
  const momente = gehmomente();
  const je = new Map<string, { m: Gehmoment; wer: Set<string> }>();
  for (const m of momente) {
    const s = `${m.datei}:${m.zeile}`;
    const e = je.get(s) ?? { m, wer: new Set<string>() };
    e.wer.add(m.wer);
    je.set(s, e);
  }
  return [...je.values()].flatMap(({ m, wer }) => {
    if (!wer.has("held") || wer.size < 2) return [];
    const ink = readFileSync(
      join(HIER, `../inhalte/abenteuer/dialoge/de/${m.datei}.ink`),
      "utf8",
    ).split("\n");
    const roh = (ink[m.zeile - 1] ?? "").split(" #")[0] ?? "";
    const stueck = roh
      .split(/[{}|]/)
      .map((t) => t.trim())
      .sort((a, b) => b.length - a.length)[0];
    return [{ datei: m.datei, zeile: m.zeile, knoten: m.knoten, stueck: stueck ?? "" }];
  });
}
