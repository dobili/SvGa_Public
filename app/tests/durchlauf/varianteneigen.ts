/**
 * Züge der Variantenprobe in den eigenen Brettkomponenten (Nebel, Ente, Tandem;
 * abenteuer/varianten/), die ihre Züge erst am Ende in den Speicher schreiben.
 *
 * Warum: Diese Partien laufen nicht über das Brett der Hülle (PartieHuelle, eigenerAblauf), die
 * Probe kann den Zug deshalb nicht im Speicher abwarten. Nebel und Ente spielt sie über das, was
 * der Leser sieht: Figur antippen, einen der Zielpunkte antippen, bei der Ente danach ein Entenfeld.
 * Die Felder der Zielpunkte findet sie über ihre Lage auf dem Bildschirm (Knopf darunter). Tandem
 * spielt der Tandemschritt des Durchlaufs (tandemzug.ts).
 * Abhängigkeiten: eingabe.ts, tandemzug.ts, variantenspiel.ts (Befund).
 */
import { join } from "node:path";
import type { Locator } from "@playwright/test";
import type { Lauf } from "./eingabe";
import { tandemAbdruck, tandemSchritt } from "./tandemzug";
import type { Variantenplan } from "./variantenplan";
import type { Variantenbefund } from "./variantenspiel";

/** Zeit für die Zeichnung nach einem Zug (ms). */
const ZEICHNEN_MS = 700;
const TAKT_MS = 150;
/** Zeile unter dem Brett, wenn der Held dran ist (inhalte/abenteuer/texte/de.json). */
const HELD_DRAN = /Du bist am Zug|Jetzt die Ente/;

/** Felder unter den Zielpunkten und -ringen des Bretts (Mitte des Kreises → Knopf darunter). */
function zielfelderImBrowser(wurzel: Element): string[] {
  const knoepfe = [...wurzel.querySelectorAll<HTMLElement>(".brett-tasten button")];
  const felder = new Set<string>();
  for (const kreis of wurzel.querySelectorAll("svg circle")) {
    const r = kreis.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const knopf = knoepfe.find((k) => {
      const b = k.getBoundingClientRect();
      return x > b.left && x < b.right && y > b.top && y < b.bottom;
    });
    if (knopf?.dataset.feld) felder.add(knopf.dataset.feld);
  }
  return [...felder];
}

/** Ein zufälliges Element der Liste. */
function irgendeins<T>(liste: readonly T[]): T | undefined {
  return liste[Math.floor(Math.random() * liste.length)];
}

/** Tippt eine eigene Figur nach der anderen, bis Zielpunkte erscheinen; dann einen davon. */
async function zieheIrgendwas(lauf: Lauf, brett: Locator, farbe: string): Promise<boolean> {
  const eigene = brett.locator(`.brett-tasten button[aria-label$="(${farbe})"]`);
  const namen = await eigene.evaluateAll((k) => k.map((e) => (e as HTMLElement).dataset.feld));
  for (const feld of namen.sort(() => Math.random() - 0.5)) {
    await brett.locator(`.brett-tasten button[data-feld="${feld ?? ""}"]`).click();
    await lauf.seite.waitForTimeout(TAKT_MS);
    const ziel = irgendeins(await brett.evaluate(zielfelderImBrowser));
    if (!ziel) continue;
    await brett.locator(`.brett-tasten button[data-feld="${ziel}"]`).click();
    return true;
  }
  return false;
}

/** Setzt die Ente auf eines der angebotenen Felder. */
async function setzeEnte(lauf: Lauf, brett: Locator): Promise<boolean> {
  await lauf.seite.waitForTimeout(TAKT_MS);
  const ziel = irgendeins(await brett.evaluate(zielfelderImBrowser));
  if (!ziel) return false;
  await brett.locator(`.brett-tasten button[data-feld="${ziel}"]`).click();
  return true;
}

/** Ein Zug in Nebel oder Ente mit Fotos vorher und nachher (bei der Ente nach dem Setzen). */
async function nebelOderEnte(lauf: Lauf, plan: Variantenplan, b: Variantenbefund, ordner: string) {
  const seite = lauf.seite;
  const zeile = await seite
    .getByTestId("variante-zeile")
    .innerText()
    .catch(() => "");
  if (!HELD_DRAN.test(zeile)) return;
  const brett = seite.locator(".variante-ente, .variante-nebel").first();
  // Ungedreht steht a8 oben links, also als erster Knopf: Dann spielt der Held Weiß.
  const oben = await brett.locator(".brett-tasten button").first().getAttribute("data-feld");
  const weiss = oben?.endsWith("8") ?? true;
  const nummer = String(b.extrazuege + 1).padStart(2, "0");
  await seite.screenshot({ path: join(ordner, `${b.kennung}_${nummer}_vorher.png`) });
  const gezogen = await zieheIrgendwas(lauf, brett, weiss ? "Weiß" : "Schwarz");
  if (!gezogen) {
    b.funde.push(`${plan.kennung}: kein Zug mit Zielpunkten gefunden (${zeile})`);
    return;
  }
  if (plan.kennung === "ente" && !(await setzeEnte(lauf, brett)))
    b.funde.push("ente: nach dem Zug kein Entenfeld angeboten");
  await seite.waitForTimeout(ZEICHNEN_MS);
  await seite.screenshot({ path: join(ordner, `${b.kennung}_${nummer}_nachher.png`) });
  b.fotos.push(`${b.kennung}_${nummer}_vorher.png`, `${b.kennung}_${nummer}_nachher.png`);
  b.extrazuege++;
}

/** Ein Schritt in einer eigenen Brettkomponente; fotografiert eigene Züge als Extrazüge. */
export async function spieleEigenenZug(
  lauf: Lauf,
  plan: Variantenplan,
  b: Variantenbefund,
  ordner: string,
): Promise<void> {
  if (plan.kennung !== "tandem") {
    if (b.extrazuege < plan.extrazuege) await nebelOderEnte(lauf, plan, b, ordner);
    else await gibAuf(lauf);
    return;
  }
  if (b.extrazuege >= plan.extrazuege) {
    // Genug fotografiert: weiterspielen bis zum Ende, damit auch das Ende geprüft ist.
    await tandemSchritt(lauf, true, Math.random);
    return;
  }
  const vorher = await tandemAbdruck(lauf.seite, true);
  const nummer = String(b.extrazuege + 1).padStart(2, "0");
  await lauf.seite.screenshot({ path: join(ordner, `${b.kennung}_${nummer}_vorher.png`) });
  await tandemSchritt(lauf, true, Math.random);
  if ((await tandemAbdruck(lauf.seite, true)) === vorher) return;
  await lauf.seite.waitForTimeout(ZEICHNEN_MS);
  await lauf.seite.screenshot({ path: join(ordner, `${b.kennung}_${nummer}_nachher.png`) });
  b.fotos.push(`${b.kennung}_${nummer}_vorher.png`, `${b.kennung}_${nummer}_nachher.png`);
  b.extrazuege++;
}

/** Aufgeben wie ein Leser: „Aufgeben“, dann „Ja, aufgeben“. */
export async function gibAuf(lauf: Lauf): Promise<void> {
  const seite = lauf.seite;
  await seite
    .getByTestId("abenteuer-partie-aufgeben")
    .click()
    .catch(() => undefined);
  await seite
    .getByRole("button", { name: "Ja, aufgeben" })
    .click()
    .catch(() => undefined);
}
