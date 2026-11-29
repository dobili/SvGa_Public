/**
 * Tandem im Spieler-Durchlauf (Lagerfeuer im Pinewood Camp, pinewoodCamp.tandem): Der Spieler
 * liest sein Brett A und seine Tasche vom Bildschirm, wählt einen Zug über ffish (Crazyhouse je
 * Brett, variantenzug.ts) und tippt ihn wie ein Mensch: Figur und Zielfeld, oder Figur der Tasche
 * und ein leeres Feld.
 *
 * Warum vom Bildschirm: Die Tandempartie lebt im Zustand ihrer Komponente
 * (abenteuer/varianten/Tandembretter.tsx); im Speicher der App stehen die Züge erst nach dem Ende.
 * Ohne eigenen Zug stand die Partie still und der Durchlauf gab nach zwei Minuten auf (Durchlauf
 * Akt 4, 29.11.2026).
 * Vereinfachung: Rochade und en passant kennt die gelesene Stellung nicht (kein Verlauf auf dem
 * Bildschirm); der Spieler lässt sie aus. Die Taschen des Gegners zählen für seine Antworten mit.
 * Abhängigkeiten: variantenzug.ts, eingabe.ts, Testkennungen von Tandembretter.tsx.
 * Beispiel: Brett A in der Grundstellung, Weiß am Zug → tippt etwa e2 und e4.
 */
import type { Page } from "@playwright/test";
import { tippe, type Lauf } from "./eingabe";
import { waehleVariantenzug } from "./variantenzug";

/** Der Held ist am Zug (Texte variante.tandem.duBistDran und variante.tandem.einsetzen). */
const HELD_AM_ZUG = /Du bist am Zug|Tipp auf ein leeres Feld/;
/** So lange wartet der Spieler, bis sein Zug auf dem Brett steht (ms). */
const ZUG_FRIST_MS = 6000;
/** Nach so vielen nicht angekommenen Zügen in Folge ist das ein Fund. */
const FEHLZUEGE_FUND = 3;
const REIHEN = 8;
const LINIEN = "abcdefgh";

/** Figurname auf dem Brett (Brett.tsx, figurenname) und in der Tasche → FEN-Buchstabe. */
const FIGUR: Readonly<Record<string, string>> = {
  Bauer: "p",
  Springer: "n",
  Läufer: "b",
  Turm: "r",
  Dame: "q",
  König: "k",
};

/** Was der Bildschirm zeigt: Zeile, Felder von A (Feldname → Beschriftung), Taschen. */
interface Tandemblick {
  readonly zeile: string;
  readonly felder: readonly (readonly [string, string])[];
  readonly eigeneTasche: readonly string[];
  readonly gegnerTasche: string;
}

/** Liest Brett A, Zeile und Taschen der Tandemansicht; läuft im Browser. */
function liesTandemImBrowser(): Tandemblick {
  const a = document.querySelector(".variante-tandem-a");
  const felder = [...(a?.querySelectorAll(".brett-tasten button") ?? [])].map((b) => {
    const name = b.getAttribute("aria-label") ?? "";
    return [name.slice(0, 2), name] as const;
  });
  return {
    zeile: document.querySelector("[data-testid='variante-zeile']")?.textContent ?? "",
    felder,
    eigeneTasche: [...document.querySelectorAll("[data-testid^='variante-tasche-']")].map(
      (b) => b.textContent ?? "",
    ),
    gegnerTasche: document.querySelector(".variante-tasche-gegner")?.textContent ?? "",
  };
}

/**
 * Abdruck der Tandemansicht für die Stillstandswache (ändert sich mit jedem Zug); `nurBrett` lässt
 * die Zeile weg, die schon beim Antippen der Tasche wechselt.
 */
export async function tandemAbdruck(seite: Page, nurBrett = false): Promise<string> {
  const blick = await seite.evaluate(liesTandemImBrowser).catch(() => null);
  if (!blick) return "";
  const brett = blick.felder.map((f) => f[1]).join(";");
  return nurBrett ? brett : `${blick.zeile}|${brett}`;
}

/** FEN-Buchstabe einer Beschriftung („e2, Bauer (Weiß)“ → „P“); null für ein leeres Feld. */
function buchstabe(beschriftung: string): string | null {
  const treffer = /^[a-h][1-8], (\S+) \((\S+)\)$/.exec(beschriftung);
  const zeichen = treffer ? FIGUR[treffer[1] ?? ""] : undefined;
  if (!treffer || !zeichen) return null;
  return treffer[2] === "Weiß" ? zeichen.toUpperCase() : zeichen;
}

/** Taschentext („Springer 1, Bauer 2“ oder „Springer × 1“) als Buchstaben in Farbe. */
function taschenbuchstaben(teile: readonly string[], weiss: boolean): string {
  let ergebnis = "";
  for (const teil of teile) {
    const treffer = /(\S+)\s+(?:×\s*)?(\d+)/.exec(teil.trim());
    const zeichen = treffer ? FIGUR[treffer[1] ?? ""] : undefined;
    if (!treffer || !zeichen) continue;
    ergebnis += (weiss ? zeichen.toUpperCase() : zeichen).repeat(Number(treffer[2]));
  }
  return ergebnis;
}

/** Crazyhouse-FEN von Brett A aus dem Blick, der Held am Zug (ohne Rochade, ohne en passant). */
export function tandemFenAus(blick: Tandemblick, heldWeiss: boolean): string {
  const belegt = new Map(blick.felder.map(([feld, text]) => [feld, buchstabe(text)]));
  const reihen: string[] = [];
  for (let reihe = REIHEN; reihe >= 1; reihe -= 1) {
    let text = "";
    let leer = 0;
    for (const linie of LINIEN) {
      const figur = belegt.get(`${linie}${reihe}`);
      if (!figur) {
        leer += 1;
        continue;
      }
      text += (leer > 0 ? String(leer) : "") + figur;
      leer = 0;
    }
    reihen.push(text + (leer > 0 ? String(leer) : ""));
  }
  const eigene = taschenbuchstaben(blick.eigeneTasche, heldWeiss);
  const fremde = taschenbuchstaben(blick.gegnerTasche.split(","), !heldWeiss);
  const weiss = heldWeiss ? eigene : fremde;
  const schwarz = heldWeiss ? fremde : eigene;
  return `${reihen.join("/")}[${weiss}${schwarz}] ${heldWeiss ? "w" : "b"} - - 0 1`;
}

/** Fehlzüge in Folge und abgelehnte Züge je Stellung (über die Aufrufe hinweg). */
let fehlzuege = 0;
const abgelehnt = new Map<string, Set<string>>();

/** Tippt einen Tandemzug: Einsetzen („N@e4“) über die Tasche, sonst Start- und Zielfeld. */
async function tippeTandemzug(lauf: Lauf, uci: string): Promise<boolean> {
  const brett = lauf.seite.locator(".variante-tandem-a");
  const feld = (name: string) => brett.getByRole("button", { name: new RegExp(`^${name}(,|$)`) });
  const einsatz = /^([A-Z])@([a-h][1-8])$/.exec(uci);
  const erstes = einsatz
    ? lauf.seite.getByTestId(`variante-tasche-${(einsatz[1] ?? "").toLowerCase()}`)
    : feld(uci.slice(0, 2));
  if (!(await tippe(lauf, erstes, einsatz ? `Tasche ${einsatz[1]}` : `Feld ${uci.slice(0, 2)}`)))
    return false;
  await lauf.seite.waitForTimeout(80);
  const ziel = einsatz ? (einsatz[2] ?? "") : uci.slice(2, 4);
  return tippe(lauf, feld(ziel), `Feld ${ziel}`);
}

/** Wartet, bis sich die Ansicht nach dem eigenen Zug ändert; false nach der Frist. */
async function warteAufAenderung(seite: Page, vorher: string): Promise<boolean> {
  const ende = Date.now() + ZUG_FRIST_MS;
  while (Date.now() < ende) {
    if ((await tandemAbdruck(seite, true)) !== vorher) return true;
    await seite.waitForTimeout(80);
  }
  return false;
}

/**
 * Ein Schritt in der Tandempartie: Ist der Held am Zug, wählt und tippt er einen Zug, sonst wartet
 * er kurz. Kommt ein Zug nicht an, probiert er beim nächsten Mal einen anderen; nach drei
 * Fehlzügen in Folge ist das ein Fund.
 */
export async function tandemSchritt(
  lauf: Lauf,
  heldWeiss: boolean,
  zufall: () => number,
): Promise<void> {
  const seite = lauf.seite;
  const blick = await seite.evaluate(liesTandemImBrowser).catch(() => null);
  if (!blick || !HELD_AM_ZUG.test(blick.zeile)) {
    await seite.waitForTimeout(150);
    return;
  }
  const fen = tandemFenAus(blick, heldWeiss);
  const ohne = abgelehnt.get(fen) ?? new Set<string>();
  const uci = await waehleVariantenzug("crazyhouse", fen, ohne, zufall);
  if (!uci) {
    lauf.messung.fund("partie", `Tandem: kein Zug in der gelesenen Stellung ${fen}`);
    await seite.waitForTimeout(500);
    return;
  }
  const vorher = await tandemAbdruck(seite, true);
  if ((await tippeTandemzug(lauf, uci)) && (await warteAufAenderung(seite, vorher))) {
    fehlzuege = 0;
    return;
  }
  abgelehnt.set(fen, ohne.add(uci));
  fehlzuege += 1;
  if (fehlzuege === FEHLZUEGE_FUND) {
    lauf.messung.fund("brett", `Tandem: Zug ${uci} kommt nicht an (Stellung ${fen})`);
  }
  await seite.waitForTimeout(500);
}
