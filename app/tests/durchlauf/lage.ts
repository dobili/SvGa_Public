/**
 * Lesen für den Spieler-Durchlauf: was auf dem Bildschirm liegt (Fenster, Dialogtext, Knöpfe,
 * Kachel des Helden) und was im Speicher der App steht (Spielstand, laufende Partie).
 *
 * Warum: Der Durchlauf entscheidet wie ein Mensch nach dem, was er sieht, und nach dem Stand des
 * Spiels. Hier wird nur gelesen, nie geschrieben; alle Eingaben stehen in eingabe.ts.
 * Abhängigkeiten: Testkennungen der Oberwelt und der Spielhülle, IndexedDB der App.
 * Beispiel: liesLage(seite) → { bild: "welt", fenster: "dialog", dialog: { text: "Staub, Kisten …" } }.
 */
import type { Page } from "@playwright/test";
import { merkeAufbaustunde } from "./uhrwelt";
import type { Abenteuerstand } from "../../src/abenteuer/schnittstelle/spielstand";

/** Ein sichtbarer, freier Knopf, den der Finger wirklich träfe. */
export interface Knopf {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly kennung: string | null;
  readonly klasse: string;
  /** Kennung des Fensters, in dem der Knopf liegt (nächster Vorfahr mit Testkennung). */
  readonly fenster: string | null;
}

/** Der offene Dialog der Oberwelt oder der Partie. */
export interface Dialoglage {
  readonly sprecher: string;
  readonly text: string;
  readonly wahlen: readonly string[];
  /** Alle Wahlen nehmen schon einen Tipp an (neue Wahlen sind kurz gesperrt, wahlschutz.ts). */
  readonly wahlenFrei: boolean;
  /** „Weiter“ ist da und frei (keine Pause). */
  readonly weiter: boolean;
}

/** Was gerade auf dem Bildschirm liegt. */
export interface Lage {
  /** Grober Ort: Startkarte, Welt, Partie, Aufgabenrunde, übrige App, lädt. */
  readonly bild: "start" | "welt" | "partie" | "aufgaben" | "abenteuer" | "app" | "leer";
  /** Sichtbare Testkennungen (alle, auch verdeckte). */
  readonly kennungen: readonly string[];
  readonly dialog: Dialoglage | null;
  readonly knoepfe: readonly Knopf[];
  /** Kachel des Helden „x,y“ oder leer. */
  readonly kachel: string;
  /** Text des Aktionsknopfs, wenn er zu sehen ist. */
  readonly aktion: string | null;
  /** Name des Dings, das der Aktionsknopf öffnet (`data-ziel`, Joystick.tsx), sonst null. */
  readonly aktionZiel: string | null;
  /** Das Steuerkreuz ist zu sehen. */
  readonly kreuz: boolean;
  /**
   * Nummer der Szene (data-szene der Leinwand, zählt bei jedem Kartenwechsel hoch), sonst leer.
   * Warum: Die Leinwand bleibt über Kartenwechsel dieselbe; nur diese Zahl zeigt, dass die Kachel
   * schon zur neuen Karte gehört (Diner-Tür Maple Falls: Held auf 5,11 im Diner, 27.11.2026).
   */
  readonly szene: string;
  readonly fassung: string | null;
  readonly breite: number;
  readonly hoehe: number;
}

/** Liest die Lage; läuft im Browser. */
function liesLageImBrowser(): Lage {
  const sichtbar = (e: Element) => {
    const r = (e as HTMLElement).getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };
  const da = (s: string) => {
    const e = document.querySelector(`[data-testid='${s}']`);
    return e !== null && sichtbar(e);
  };
  const kennungen = [...document.querySelectorAll("[data-testid]")]
    .filter(sichtbar)
    .map((e) => e.getAttribute("data-testid") ?? "");
  const knoepfe: Knopf[] = [];
  for (const el of document.querySelectorAll<HTMLElement>("button, [role=button], select")) {
    if ((el as HTMLButtonElement).disabled || el.hidden) continue;
    if (el.closest("[aria-label='Testhilfe des Autors']")) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
    const oben = document.elementFromPoint(x, y);
    if (!oben || (oben !== el && !el.contains(oben))) continue;
    knoepfe.push({
      x,
      y,
      text: (el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 80),
      kennung: el.getAttribute("data-testid"),
      klasse: el.className,
      fenster: el.parentElement?.closest("[data-testid]")?.getAttribute("data-testid") ?? null,
    });
  }
  const fenster = [...document.querySelectorAll<HTMLElement>("[data-testid='abenteuer-dialog']")]
    .filter(sichtbar)
    .pop();
  const dialog: Dialoglage | null = fenster
    ? {
        // Der Name trägt bei geflüsterten Zeilen den Zusatz „nur du hörst ihn“ ohne Leerzeichen im
        // textContent („Ambrosenur du hörst ihn“); fürs Protokoll nur der Name.
        sprecher: (fenster.querySelector(".abenteuer-dialog-sprecher")?.textContent ?? "")
          .replace(/\s*nur du hörst ihn\s*$/, "")
          .trim(),
        text: fenster.querySelector(".abenteuer-dialog-text")?.textContent ?? "",
        wahlen: [
          ...fenster.querySelectorAll<HTMLButtonElement>(".abenteuer-dialog-wahlen button"),
        ].map((b) => b.textContent ?? ""),
        wahlenFrei: [
          ...fenster.querySelectorAll<HTMLButtonElement>(".abenteuer-dialog-wahlen button"),
        ].every((b) => !b.disabled),
        weiter:
          fenster.querySelector<HTMLButtonElement>(".abenteuer-dialog-weiter")?.disabled === false,
      }
    : null;
  const aktion = document.querySelector<HTMLElement>("[data-testid='abenteuer-aktion']");
  const kreuz = document.querySelector(".abenteuer-steuerkreuz");
  const welt = document.querySelector<HTMLElement>("[data-testid='abenteuer-welt']");
  const bild = da("partie")
    ? "partie"
    : da("abenteuer-aufgaben")
      ? "aufgaben"
      : da("abenteuer-welt")
        ? "welt"
        : da("abenteuer-start") || da("abenteuer-hauptmenue") || da("abenteuer-startbild")
          ? "start"
          : da("abenteuer")
            ? "abenteuer"
            : document.body.innerText.trim().length > 0
              ? "app"
              : "leer";
  return {
    bild,
    kennungen,
    dialog,
    knoepfe,
    kachel: document.querySelector("[data-testid='abenteuer-kachel']")?.textContent ?? "",
    aktion: aktion && !aktion.hidden && sichtbar(aktion) ? (aktion.textContent ?? "") : null,
    aktionZiel: aktion && !aktion.hidden ? (aktion.dataset.ziel ?? null) : null,
    kreuz: kreuz !== null && sichtbar(kreuz),
    szene: document.querySelector(".abenteuer-welt canvas")?.getAttribute("data-szene") ?? "",
    fassung: welt?.dataset.fassung ?? null,
    breite: innerWidth,
    hoehe: innerHeight,
  };
}

/** So lange darf die Seite für eine Antwort brauchen; danach gilt die Frage als unbeantwortet (ms). */
const ANTWORT_MS = 8000;

/** Der Wert der Frage, oder `ersatz`, wenn die Seite nicht rechtzeitig antwortet. */
async function mitErsatz<T>(frage: Promise<T>, ersatz: T): Promise<T> {
  let wecker: NodeJS.Timeout | undefined;
  const frist = new Promise<T>((fertig) => {
    wecker = setTimeout(() => fertig(ersatz), ANTWORT_MS);
  });
  const wert = await Promise.race([frage, frist]);
  clearTimeout(wecker);
  return wert;
}

const LEERE_LAGE: Lage = {
  bild: "leer",
  kennungen: [],
  dialog: null,
  knoepfe: [],
  kachel: "",
  aktion: null,
  aktionZiel: null,
  kreuz: false,
  szene: "",
  fassung: null,
  breite: 0,
  hoehe: 0,
};

/** Die Lage des Bildschirms; während eines Seitenwechsels oder ohne Antwort der Seite „leer“. */
export async function liesLage(seite: Page): Promise<Lage> {
  return mitErsatz(
    seite.evaluate(liesLageImBrowser).catch((): Lage => LEERE_LAGE),
    LEERE_LAGE,
  );
}

/** Die laufende oder zuletzt beendete Partie des Abenteuers aus dem Speicher der App. */
export interface Partielage {
  readonly id: string;
  readonly kennung: string;
  /** Variante der Partie („drache“, „tandem“ …), sonst leer. */
  readonly variante: string;
  readonly startFen: string;
  readonly eigeneFarbe: "white" | "black";
  readonly zuege: readonly string[];
  readonly ende: string | null;
  readonly sieger: string | null;
  readonly laeuft: boolean;
  /**
   * Halbzüge laut Ende (eigene Variantenpartien wie Tandem schreiben ihre Züge nicht in `zuege`,
   * nur ihre Zahl ins Ende); 0 ohne Angabe.
   */
  readonly endeHalbzuege: number;
}

/** Spielstand und Partie aus dem Speicher. */
export interface Speicher {
  readonly stand: Abenteuerstand | null;
  readonly partie: Partielage | null;
}

/** Liest Spielstand und neueste Abenteuerpartie aus den Nutzerdaten; läuft im Browser. */
function liesSpeicherImBrowser(): Promise<Speicher> {
  return new Promise((fertig, fehler) => {
    const anfrage = indexedDB.open("schach-von-grund-auf");
    anfrage.onerror = () => fehler(anfrage.error ?? new Error("Speicher nicht lesbar"));
    anfrage.onsuccess = () => {
      const db = anfrage.result;
      if (!db.objectStoreNames.contains("nutzerdaten")) {
        db.close();
        fertig({ stand: null, partie: null });
        return;
      }
      const lesen = db.transaction("nutzerdaten", "readonly").objectStore("nutzerdaten");
      const r = lesen.get("aktuell");
      r.onerror = () => fehler(r.error ?? new Error("Speicher nicht lesbar"));
      r.onsuccess = () => {
        interface P {
          id: string;
          ende: { art: string; sieger?: string; halbzuege?: number } | null;
          zuege: { san: string }[];
          einstellung: {
            startFen: string;
            eigeneFarbe: "white" | "black";
            abenteuer?: { kennung: string; variante?: string };
          };
        }
        const d = r.result as
          | { abenteuer?: Abenteuerstand; spiel?: { laufend?: P; partien?: { partie: P }[] } }
          | undefined;
        const laufend = d?.spiel?.laufend?.einstellung.abenteuer ? d.spiel.laufend : undefined;
        const p =
          laufend ??
          (d?.spiel?.partien ?? []).map((e) => e.partie).find((e) => e.einstellung.abenteuer);
        db.close();
        fertig({
          stand: d?.abenteuer ?? null,
          partie: p
            ? {
                id: p.id,
                kennung: p.einstellung.abenteuer?.kennung ?? "",
                variante: p.einstellung.abenteuer?.variante ?? "",
                startFen: p.einstellung.startFen,
                eigeneFarbe: p.einstellung.eigeneFarbe,
                zuege: p.zuege.map((z) => z.san),
                ende: p.ende?.art ?? null,
                sieger: p.ende?.sieger ?? null,
                laeuft: p === laufend && !p.ende,
                endeHalbzuege: p.ende?.halbzuege ?? 0,
              }
            : null,
        });
      };
    };
  });
}

/** Spielstand und Partie aus dem Speicher der App (nur lesen). */
export async function liesSpeicher(seite: Page): Promise<Speicher> {
  const leer: Speicher = { stand: null, partie: null };
  const speicher = await mitErsatz(
    seite.evaluate(liesSpeicherImBrowser).catch((): Speicher => leer),
    leer,
  );
  // Stunde des Kartenaufbaus (useWeltladen.ts, data-stunde): Danach richtet sich die Aufstellung.
  const stunde = await seite
    .evaluate(() => document.querySelector("[data-stunde]")?.getAttribute("data-stunde") ?? null)
    .catch(() => null);
  merkeAufbaustunde(speicher.stand?.position?.karte, stunde === null ? null : Number(stunde));
  return speicher;
}

/** Der Spielstand; wirft, wenn es keinen gibt. */
export async function liesStand(seite: Page): Promise<Abenteuerstand> {
  const { stand } = await liesSpeicher(seite);
  if (!stand) throw new Error("Kein Spielstand im Speicher");
  return stand;
}

/** Die Kachel des Helden als Feld, oder null (Welt lädt noch). */
export function feldAus(kachel: string): { x: number; y: number } | null {
  const [x, y] = kachel.split(",").map(Number);
  return x !== undefined && y !== undefined && Number.isFinite(x) && Number.isFinite(y)
    ? { x, y }
    : null;
}

/**
 * Kurzfassung des Spielstands zum Vergleichen: Ändert sich nach einer Handlung nichts daran, hat
 * sie die Geschichte nicht weitergebracht. Position, Spielzeit und Münzen zählen nicht mit.
 */
export function signatur(stand: Abenteuerstand): string {
  return JSON.stringify([
    stand.quests.map((q) => [q.kennung, q.schritt, q.erledigt]),
    stand.dialogvariablen,
    stand.figuren.map((f) => [f.kennung, f.dialogvariablen]),
    stand.gegenstaende,
    stand.funde.map((f) => f.kennung),
    stand.karten,
    stand.protokoll.length,
    stand.runden,
    stand.handlung,
    stand.clubs,
  ]);
}

/** Ausrollen nach dem Loslassen: Takt und Höchstdauer (ms), gleiche Lesungen in Folge. */
const AUSROLL_TAKT_MS = 100;
const AUSROLL_MS = 1500;
const AUSROLL_GLEICH = 3;

/** Kachel des Helden und Nummer der Szene (zählt bei jedem Kartenwechsel hoch); läuft im Browser. */
function kachelUndSzene(): string {
  const kachel = document.querySelector("[data-testid='abenteuer-kachel']")?.textContent ?? "";
  const szene = document.querySelector(".abenteuer-welt canvas")?.getAttribute("data-szene");
  const kreuz = document.querySelector(".abenteuer-steuerkreuz") !== null;
  return `${kachel}|${szene ?? ""}|${kreuz}`;
}

/**
 * Die Kachel, auf der der Held nach dem Loslassen zum Stehen kommt, oder null, wenn dabei die Karte
 * wechselte oder das Steuerkreuz verschwand (Ziel vor einem Durchgang, Fenster). `szeneVorher`:
 * die Szene, in der der Gang begann (Lage.szene). Warum: Unter Last
 * rollt er nach dem Ziel noch eine Kachel weiter; las der Gang ihn im Vorbeirollen auf der Tür,
 * galt er als „da“, stand dann daneben und drückte gegen die Wand (Garagentür Desert Springs, Held
 * auf 21,29 statt 22,29, Durchlauf 27.11.2026: „reagiert nicht“).
 */
export async function ausgerollt(seite: Page, szeneVorher?: string): Promise<string | null> {
  const anfang = await seite.evaluate(kachelUndSzene);
  // Mit `szeneVorher` zählt auch ein Wechsel vor der ersten Lesung (Tür schon ausgelöst).
  const szene = szeneVorher ?? anfang.split("|")[1];
  let letzte = anfang;
  let gleich = 1;
  for (let ms = 0; ms < AUSROLL_MS && gleich < AUSROLL_GLEICH; ms += AUSROLL_TAKT_MS) {
    await seite.waitForTimeout(AUSROLL_TAKT_MS);
    const jetzt = await seite.evaluate(kachelUndSzene);
    gleich = jetzt === letzte ? gleich + 1 : 1;
    letzte = jetzt;
  }
  const [kachel = "", nun, kreuz] = letzte.split("|");
  return nun === szene && kreuz === "true" ? kachel : null;
}

/** So lange wartet ein Gang zu Beginn auf Steuerkreuz und Kachel, wenn kein Fenster offen ist (ms). */
const BEREIT_MS = 3000;
const BEREIT_TAKT_MS = 100;

/**
 * Die Lage, sobald die Welt bedienbar ist (Steuerkreuz und Kachel da) oder ein Dialog offen ist;
 * nach BEREIT_MS die Lage, wie sie dann ist. Warum: Gleich nach dem Ende eines Dialogs fehlt das
 * Steuerkreuz noch einen Augenblick; der Gang galt dann als „Fenster“, der Ausgang nach zwei
 * solchen Versuchen als gesperrt, und der Lauf saß auf dem Dachboden fest (1.12.2026).
 */
export async function bereiteLage(seite: Page): Promise<Lage> {
  let lage = await liesLage(seite);
  for (let ms = 0; ms < BEREIT_MS; ms += BEREIT_TAKT_MS) {
    if (lage.dialog || (lage.kreuz && feldAus(lage.kachel))) return lage;
    await seite.waitForTimeout(BEREIT_TAKT_MS);
    lage = await liesLage(seite);
  }
  return lage;
}
