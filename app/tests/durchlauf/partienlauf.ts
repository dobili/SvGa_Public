/**
 * Ein Weg des Partienlaufs (partienlauf.spec.ts): aus dem Gespräch in die Partie, die Partie auf die
 * gewünschte Art beenden, danach lesen, bis die Welt wieder frei ist.
 *
 * Befunde: Partie beginnt nicht, falscher Ausgang im Speicher, nach der Partie kein Wort, Welt nicht mehr
 * frei, dazu alles, was der Durchlauf selbst als Fund meldet (Knopf verdeckt, Zug kommt nicht an …).
 * Abhängigkeiten: partie.ts, fenster.ts, lage.ts, schwach.ts, messung.ts, eingabe.ts.
 */
import type { Page } from "@playwright/test";
import { variablenNachPartie } from "../../src/abenteuer/regeln/dialogvariablen";
import { Eiliger } from "./eilig";
import { tippe, type Lauf } from "./eingabe";
import { bedieneFenster, neuesFenstergedaechtnis, type Fenstergedaechtnis } from "./fenster";
import type { Einstieg } from "./gespraechsstand";
import { liesLage, liesSpeicher, liesStand, type Lage } from "./lage";
import { Messung, type Partiemessung } from "./messung";
import { spielePartie } from "./partie";
import { gibAuf, Schwaechling } from "./schwach";

/** Eine Partie der Simulation und der Weg dorthin (partiestaende.cjs). */
export interface Partiestart extends Einstieg {
  readonly begegnung: string;
  /** Die Antworten, die in der Simulation zur Partie führten, der Reihe nach. */
  readonly antworten: readonly string[];
  /** Wartet eine Hauptquest auf diese Partie? */
  readonly haupt: boolean;
}

/** Wie in regeln/lehrpartie.ts; von dort geladen zöge Node die Texte (JSON) mit und bräche ab. */
const LEHRPARTIE_GESPIELT = "lehrpartieGespielt";
const LEHRPARTIE_AUSGANG = "lehrpartieAusgang";

/** Wie die Partie endet (Kopf von partienlauf.spec.ts). */
export type Partieweg = "sieg" | "matt" | "aufgabe" | "remis" | "kurzsieg" | "kurzniederlage";

/** Was ein Weg ergab. */
export interface Wegbefund {
  readonly begegnung: string;
  readonly weg: Partieweg;
  readonly ausgang?: Partiemessung["ausgang"];
  readonly halbzuege?: number;
  readonly danach: readonly string[];
  readonly funde: readonly string[];
}

/** Der Ausgang, den ein Weg haben muss; „sieg“ und „matt“ dürfen am Brett anders enden. */
const ERWARTET: Partial<Record<Partieweg, Partiemessung["ausgang"]>> = {
  aufgabe: "niederlage",
  remis: "remis",
  kurzsieg: "sieg",
  kurzniederlage: "niederlage",
};
/** Die Testknöpfe der Hülle (anbindung/Testleiste.tsx). */
const TESTKNOPF: Partial<Record<Partieweg, string>> = {
  remis: "abenteuer-test-remis",
  kurzsieg: "abenteuer-test-sieg",
  kurzniederlage: "abenteuer-test-niederlage",
};
/** So lange darf eine gespielte Partie dauern (ms). */
const PARTIE_MS = 25 * 60_000;
/** So lange darf es vom Laden bis zur Partie dauern (ms). */
const HIN_MS = 4 * 60_000;
/** So lange darf das Gespräch danach dauern (ms). */
const DANACH_MS = 5 * 60_000;
/** So lange muss die Welt frei sein, bevor das Gespräch als beendet gilt (ms). */
const FREI_MS = 4000;
const TAKT_MS = 150;
/** So lange darf der Ausgang bis in den Spielstand brauchen (ms). */
const STAND_MS = 5000;

/**
 * Die Wege einer Partie: Pflichtpartien wirklich gespielt, die übrigen mit den Testknöpfen beendet.
 * `gespielt`: auch die übrigen wie Pflichtpartien.
 */
export function wegeFuer(p: Partiestart, gespielt = false): readonly Partieweg[] {
  return p.haupt || gespielt
    ? ["sieg", "matt", "aufgabe", "remis"]
    : ["kurzsieg", "kurzniederlage", "remis"];
}

const glatt = (text: string) => text.replace(/\s+/g, " ").trim();

/** Tippt die Antwort der Simulation, wenn sie zur Wahl steht; false: Der Durchlauf wählt selbst. */
async function antworteWieSimulation(lauf: Lauf, lage: Lage, offen: string[]): Promise<boolean> {
  const wahlen = lage.dialog?.wahlen ?? [];
  if (wahlen.length === 0 || !lage.dialog?.wahlenFrei) return false;
  const n = offen.findIndex((a) => wahlen.some((w) => glatt(w) === glatt(a)));
  if (n < 0) return false;
  const antwort = glatt(offen[n] ?? "");
  const i = wahlen.findIndex((w) => glatt(w) === antwort);
  const knopf = lauf.seite.locator(".abenteuer-dialog-wahlen button").nth(i);
  if (await tippe(lauf, knopf, `Antwort „${antwort}“`)) offen.splice(0, n + 1);
  return true;
}

/** Vom offenen Gespräch bis zur laufenden Partie `begegnung`; false, wenn sie nicht beginnt. */
async function bisZurPartie(lauf: Lauf, p: Partiestart, g: Fenstergedaechtnis): Promise<boolean> {
  const offen = [...p.antworten];
  const ende = Date.now() + HIN_MS;
  while (Date.now() < ende) {
    const lage = await liesLage(lauf.seite);
    if (lage.bild === "partie") {
      const partie = (await liesSpeicher(lauf.seite)).partie;
      if (partie?.kennung.split("#")[0] === p.begegnung && !partie.ende) return true;
    } else if (!(await antworteWieSimulation(lauf, lage, offen))) {
      await bedieneFenster(lauf, lage, g);
    }
    await lauf.seite.waitForTimeout(TAKT_MS);
  }
  return false;
}

/** Beendet die Partie auf dem gewünschten Weg und tippt sich bis „Weiter“ hinaus. */
async function beende(lauf: Lauf, weg: Partieweg, g: Fenstergedaechtnis) {
  const knopf = TESTKNOPF[weg];
  if (knopf) {
    // Erzählter Einstieg kann noch darüber liegen: Der Knopf wartet auf seine Zeit. Blindschach
    // fragt vorher, wie blind; der Spieler nimmt die Vorgabe.
    const test = lauf.seite.getByTestId(knopf);
    const blindwahl = lauf.seite.getByTestId("abenteuer-blindwahl").getByRole("button").first();
    await test.or(blindwahl).first().waitFor({ state: "visible" });
    if (await blindwahl.isVisible()) await tippe(lauf, blindwahl, "Blindwahl");
    await test.waitFor({ state: "visible" });
    await test.click();
  }
  if (weg === "aufgabe") await gibAuf(lauf);
  return spielePartie(lauf, g);
}

/** Liest und tippt nach der Partie weiter, bis die Welt frei ist oder die nächste Partie beginnt. */
async function liesDanach(
  lauf: Lauf,
  g: Fenstergedaechtnis,
): Promise<{ texte: string[]; frei: boolean }> {
  const texte: string[] = [];
  const ende = Date.now() + DANACH_MS;
  let freiSeit = 0;
  while (Date.now() < ende) {
    const lage = await liesLage(lauf.seite);
    if (lage.bild === "partie" || lage.bild === "aufgaben") return { texte, frei: true };
    const text = lage.dialog?.text ?? "";
    if (text && text !== texte.at(-1)) texte.push(text);
    if (await bedieneFenster(lauf, lage, g)) freiSeit = 0;
    else if (lage.bild === "welt") freiSeit ||= Date.now();
    if (freiSeit > 0 && Date.now() - freiSeit > FREI_MS) return { texte, frei: true };
    await lauf.seite.waitForTimeout(TAKT_MS);
  }
  return { texte, frei: false };
}

/**
 * Steht der Ausgang der Partie so im Spielstand, wie die Dialoge ihn lesen? Gelesen gleich nach der
 * Partie, vor dem Gespräch: „Noch eine.“ setzt ihn für die nächste Partie zurück (Tom, 26.12.2026).
 * Die erste Partie einer Variante ist eine Lehrpartie und zählt mit Absicht nicht: Ihr Ausgang steht
 * in `lehrpartieAusgang`, `ausgang…` bleibt leer (regeln/lehrpartie.ts).
 */
async function ausgangImStand(seite: Page, begegnung: string, soll?: string): Promise<unknown> {
  const name = Object.keys(variablenNachPartie(begegnung, "sieg"))[0] ?? "";
  const lies = async () => {
    const v = (await liesStand(seite)).dialogvariablen as Record<string, unknown>;
    return v[LEHRPARTIE_GESPIELT] === true ? v[LEHRPARTIE_AUSGANG] : v[name];
  };
  const ende = Date.now() + STAND_MS;
  while ((await lies()) !== soll && Date.now() < ende) await seite.waitForTimeout(TAKT_MS);
  return lies();
}

/** Spielt einen Weg vom Gespräch durch die Partie zurück in die Welt. */
export async function spieleWeg(
  seite: Page,
  ordner: string,
  p: Partiestart,
  weg: Partieweg,
): Promise<Wegbefund> {
  const messung = new Messung(ordner);
  const lauf: Lauf = {
    seite,
    cdp: await seite.context().newCDPSession(seite),
    messung,
    tasten: false,
    frist: Date.now() + PARTIE_MS,
    gehalten: null,
    schwach: new Schwaechling(ordner, weg === "matt"),
    eilig: new Eiliger(),
  };
  const g = neuesFenstergedaechtnis();
  const funde: string[] = [];
  const fertig = (rest: Partial<Wegbefund>): Wegbefund => ({
    begegnung: p.begegnung,
    weg,
    danach: [],
    ...rest,
    funde: [...funde, ...messung.abbild.funde.map((f) => `${f.art}: ${f.text}`)],
  });
  if (!(await bisZurPartie(lauf, p, g))) {
    funde.push("Partie beginnt nicht");
    return fertig({});
  }
  const partie = await beende(lauf, weg, g);
  const soll = ERWARTET[weg] ?? partie?.ausgang;
  const imStand = await ausgangImStand(seite, p.begegnung, soll);
  const { texte, frei } = await liesDanach(lauf, g);
  if (partie?.ausgang !== soll)
    funde.push(`Ausgang ${partie?.ausgang ?? "?"} statt ${soll ?? "?"}`);
  if (!frei) funde.push("Welt nach der Partie nicht frei");
  if (texte.length === 0) funde.push("nach der Partie kein Gespräch");
  if (imStand !== soll) funde.push(`Stand: Ausgang „${String(imStand)}“ statt „${soll ?? "?"}“`);
  return fertig({ ausgang: partie?.ausgang, halbzuege: partie?.halbzuege, danach: texte });
}
