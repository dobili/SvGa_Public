/**
 * Oberflächentest „Kapiteltest“ (Wunsch des Autors, 6.12.2026): Kapitel 12 öffnen, Test starten,
 * eine Aufgabe lösen, abbrechen (nichts gespeichert), neu starten und fertig machen (eine Frage
 * absichtlich falsch), Auswertung prüfen (5 von 6, bestanden), Haken an Kapitel und Lernpfad.
 * Kapitel 12 hat genau 6 Aufgaben (2 Übungen mit Zug, 4 Warum-Fragen); jeder Versuch nimmt also
 * alle, nur die Reihenfolge wechselt. Die Lösungen stammen aus den Buchdaten (kap12.json).
 * Dazu Bildschirmfotos in Handygröße, hell und dunkel, nach KAPITELTEST_FOTOS (nur lokal).
 */
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { starteImBrowser } from "./hilfen";
import { liesDaten } from "./zustand";

interface Frage {
  readonly frage: string;
  readonly antworten: readonly string[];
  readonly richtig: number;
}
interface Kapiteldatei {
  readonly abbildungen: readonly { readonly vorbereitet?: { readonly fragen: readonly Frage[] } }[];
}

const KAP12 = JSON.parse(
  readFileSync(new URL("../../public/daten/de/a1/kap12.json", import.meta.url), "utf8"),
) as Kapiteldatei;
const FRAGEN = KAP12.abbildungen.flatMap((a) => a.vorbereitet?.fragen ?? []);
/** Züge der Lösung als Felder (Übung 83: 1. Dc2, Abb. 12.5; Übung 84: 1. g3, Abb. 12.6). */
const ZUEGE: Readonly<Record<string, readonly [string, string]>> = {
  "12.5": ["d1", "c2"],
  "12.6": ["g2", "g3"],
};
const FOTOS = process.env.KAPITELTEST_FOTOS;
/** Fotos dunkel (KAPITELTEST_DUNKEL=1), Dateinamen mit „-dunkel“. */
const DUNKEL = process.env.KAPITELTEST_DUNKEL === "1";

const feld = (page: Page, name: string) =>
  page.getByRole("button", { name: new RegExp(`^${name}(,|$)`) });

/** Beantwortet die aktuelle Aufgabe; `falsch` wählt bei einer Frage eine falsche Antwort. */
async function beantworte(page: Page, falsch: boolean): Promise<"frage" | "zug"> {
  const pruefung = page.getByTestId("kapiteltest-pruefung");
  const frage = pruefung.getByTestId("kapiteltest-frage");
  await expect(frage.or(pruefung.getByTestId("kapiteltest-zug"))).toBeVisible();
  if (await frage.isVisible()) {
    const text = (await frage.locator(".trainer-auftrag").textContent()) ?? "";
    const daten = FRAGEN.find((f) => text.includes(f.frage));
    if (!daten) throw new Error(`Frage nicht in den Daten: ${text}`);
    const stelle = falsch ? (daten.richtig + 1) % daten.antworten.length : daten.richtig;
    await frage.getByRole("button", { name: daten.antworten[stelle], exact: true }).click();
    return "frage";
  }
  const auftrag = (await pruefung.locator(".trainer-auftrag").textContent()) ?? "";
  const abbildung = Object.keys(ZUEGE).find((nummer) => auftrag.includes(`Abb. ${nummer}`));
  const [von, nach] = ZUEGE[abbildung ?? ""] ?? ["", ""];
  await feld(page, von).click();
  await feld(page, nach).click();
  await expect(pruefung.getByRole("status")).toContainText("Richtig!");
  await foto(page, `zug-${abbildung ?? ""}`);
  return "zug";
}

async function foto(page: Page, name: string): Promise<void> {
  const datei = `${FOTOS}/${name}${DUNKEL ? "-dunkel" : ""}.png`;
  if (FOTOS) await page.screenshot({ path: datei, fullPage: true });
}

test("Kapiteltest Kapitel 12: lösen, abbrechen, fertig machen, Auswertung, Haken", async ({
  page,
}) => {
  if (DUNKEL) await page.emulateMedia({ colorScheme: "dark" });
  await starteImBrowser(page);
  await page
    .getByRole("button", { name: /Kapitel 12 ·/ })
    .first()
    .click();
  const karte = page.getByTestId("kapiteltest-karte");
  await karte.scrollIntoViewIfNeeded();
  await expect(karte).toContainText("Noch nicht versucht.");
  await foto(page, "karte");
  await karte.getByRole("button", { name: "Zum Kapiteltest" }).click();
  await expect(page.getByTestId("kapiteltest-einstieg")).toContainText("6 Aufgaben");
  await foto(page, "einstieg");
  // Erster Versuch: eine Aufgabe lösen, dann abbrechen; gespeichert wird nichts.
  await page.getByRole("button", { name: "Test starten" }).click();
  await expect(page.getByText("Aufgabe 1 von 6")).toBeVisible();
  await foto(page, "aufgabe");
  await beantworte(page, false);
  await foto(page, "beantwortet");
  await page.getByRole("button", { name: "Nächste Aufgabe" }).click();
  await page.getByRole("button", { name: "Test abbrechen" }).click();
  await expect(page.getByTestId("kapiteltest-einstieg")).toContainText("Noch nicht versucht.");
  // Zweiter Versuch: alles richtig außer der ersten Frage.
  await page.getByRole("button", { name: "Test starten" }).click();
  let falschGegeben = false;
  for (let nummer = 1; nummer <= 6; nummer += 1) {
    await expect(page.getByText(`Aufgabe ${nummer} von 6`)).toBeVisible();
    const art = await beantworte(page, !falschGegeben && (await istFrage(page)));
    if (art === "frage") falschGegeben = true;
    await page
      .getByRole("button", { name: nummer < 6 ? "Nächste Aufgabe" : "Zur Auswertung" })
      .click();
  }
  const auswertung = page.getByTestId("kapiteltest-auswertung");
  await expect(auswertung).toContainText("5 von 6 richtig");
  await expect(auswertung).toContainText("Bestanden!");
  await expect(auswertung.locator(".kapiteltest-zeile.schlecht")).toHaveCount(1);
  await expect(auswertung).toContainText("Warum-Fragen kommen nicht in die Wiederholung");
  await foto(page, "auswertung");
  const daten = await liesDaten(page);
  const fortschritt = daten.fortschritt as {
    kapiteltests: Record<string, { besteRichtig: number }>;
  };
  expect(fortschritt.kapiteltests["12"]?.besteRichtig).toBe(5);
  // Zurück zum Kapitel: Haken mit Datum; im Lernpfad das Zeichen an Station 12.
  await auswertung.getByRole("button", { name: "Zurück zum Kapitel" }).click();
  await expect(page.getByTestId("kapiteltest-stand")).toContainText("Bestanden am");
  await page.getByRole("button", { name: "Buch", exact: true }).first().click();
  await page.getByTestId("lernpfad-knopf-buch").click();
  await expect(page.getByTestId("lernpfad-test-12")).toBeVisible();
  await expect(page.getByTestId("lernpfad-station-12")).toHaveAccessibleName(
    /Kapiteltest bestanden/,
  );
});

/** Steht gerade eine Frage da? */
async function istFrage(page: Page): Promise<boolean> {
  const pruefung = page.getByTestId("kapiteltest-pruefung");
  await expect(
    pruefung.getByTestId("kapiteltest-frage").or(pruefung.getByTestId("kapiteltest-zug")),
  ).toBeVisible();
  return pruefung.getByTestId("kapiteltest-frage").isVisible();
}
