/**
 * Pflichtpartieprobe (Auftrag vom 22.12.2026, Nebenbefund Halbfinale der Gesamtsimulation): Wer eine
 * Pflichtpartie aufgibt, verlässt und abbricht oder mitten darin neu lädt, muss sie immer wieder
 * beginnen können; ein Hänger so kurz vor dem Schluss wäre der schlimmste Fehler im Spiel.
 * Ablauf: Figur ansprechen, Partie beginnen, vier Wege hinaus nacheinander, jedes Mal wieder hinein:
 *   matt      mit den schwächsten Zügen bis zum Matt verlieren
 *   aufgeben  „Aufgeben“ in der Partie
 *   verlassen Zurück-Taste, dann „Abbrechen“ auf der Fortsetzungskarte
 *   neuladen  Seite neu laden (App geschlossen), die Partie läuft weiter, dann aufgeben
 * Aufruf (nach npm run build mit ABENTEUER_PRIVAT; Stand kurz vor der Partie aus aktstand.cjs):
 *   PROBE_STAND=DATEI.json PROBE_KARTE=capitalArena.halle PROBE_DING=turnierleiterin \
 *   PFLICHT_BEGEGNUNG=capitalArena.halbfinale PFLICHT_ORDNER=ORDNER CHROMIUM_PFAD=… \
 *   npx playwright test --config playwright.durchlauf.config.ts pflichtpartieprobe
 * Ergebnis: je Weg eine Zeile und ein Foto der neu begonnenen Partie; nicht in CI (Paketbilder).
 * Abhängigkeiten: probe.ts, laufen.ts, lage.ts, welt.ts, eingabe.ts, schwach.ts (gibAuf), partie.ts.
 */
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { tippe, type Lauf } from "./eingabe";
import { bedieneFenster, neuesFenstergedaechtnis } from "./fenster";
import { geheAn } from "./laufen";
import { liesLage, liesSpeicher, liesStand } from "./lage";
import { KARTE, PROBE_MS, STAND, starteProbe, type Probe } from "./probe";
import { spielePartie } from "./partie";
import { gibAuf, Schwaechling } from "./schwach";
import { kartenwissen } from "./welt";

const DING = process.env.PROBE_DING ?? "";
const BEGEGNUNG = process.env.PFLICHT_BEGEGNUNG ?? "";
const ORDNER = process.env.PFLICHT_ORDNER ?? "/tmp/pflichtpartie";
/** Antworten, die zur Partie führen (sonst nimmt die Probe die erste). */
const BEGINNEN = /bereit|noch einmal|los|spiel|setz/i;
const RUHE_MS = 400;
const LADEN_MS = 3000;
/** So viele Schritte (Zeile, Fenster, Ansprechen) darf es bis zur Partie dauern. */
const SCHRITTE = 120;

/** Spricht die Figur an, wenn gerade kein Dialog offen ist. */
async function sprichAn({ lauf, daten }: Probe): Promise<void> {
  // Nach einem Gespräch steht die Figur oft neben dem Helden, nicht an ihrem Szenenplatz (#gehe).
  if ((await liesLage(lauf.seite)).aktionZiel === DING) {
    await tippe(lauf, lauf.seite.getByTestId("abenteuer-aktion"), "Aktionsknopf");
    return;
  }
  const wissen = kartenwissen(daten, KARTE, await liesStand(lauf.seite));
  const ding = wissen.dinge.find((d) => d.name === DING);
  if (!ding) throw new Error(`${DING} steht nicht auf ${KARTE}`);
  const gang = await geheAn(lauf, wissen, ding.felder, ding.name);
  if (gang === "aktion")
    await tippe(lauf, lauf.seite.getByTestId("abenteuer-aktion"), "Aktionsknopf");
}

/** Eine Zeile weiter oder die Antwort, die zur Partie führt. */
async function dialogschritt(lauf: Lauf): Promise<void> {
  const wahlen = lauf.seite.locator(".abenteuer-dialog-wahlen button");
  const passend = wahlen.filter({ hasText: BEGINNEN });
  const knopf = (await passend.count())
    ? passend.first()
    : (await wahlen.count())
      ? wahlen.first()
      : lauf.seite.locator(".abenteuer-dialog-weiter").last();
  await knopf.click({ timeout: LADEN_MS }).catch(() => undefined);
}

/** Bis die gesuchte Partie läuft; Ausgabe: ihre Kennung im Speicher. */
async function bisZurPartie(probe: Probe, alt: string | null): Promise<string> {
  const { lauf } = probe;
  const g = neuesFenstergedaechtnis();
  for (let i = 0; i < SCHRITTE; i++) {
    const lage = await liesLage(lauf.seite);
    const partie = (await liesSpeicher(lauf.seite)).partie;
    if (lage.bild === "partie" && partie && !partie.ende && partie.id !== alt) return partie.id;
    if (lage.dialog) await dialogschritt(lauf);
    else if (!(await bedieneFenster(lauf, lage, g)) && lage.bild === "welt") await sprichAn(probe);
    await lauf.seite.waitForTimeout(RUHE_MS);
  }
  await lauf.seite.screenshot({ path: join(ORDNER, "sackgasse.png") });
  throw new Error(`Sackgasse: ${BEGEGNUNG || DING} beginnt nicht wieder`);
}

/** Zurück in die Welt und auf der Fortsetzungskarte abbrechen. */
async function verlasse(lauf: Lauf): Promise<void> {
  await lauf.seite.goBack();
  await lauf.seite.waitForTimeout(LADEN_MS);
  await lauf.seite.screenshot({ path: join(ORDNER, "verlassen.png") });
  const abbrechen = lauf.seite.getByRole("button", { name: /abbrechen|aufgeben/i }).first();
  await abbrechen.click({ timeout: LADEN_MS * 5 });
}

/** Verliert am Brett: Der schwache Spieler (schwach.ts) nimmt immer den schlechtesten Zug. */
async function verliere(lauf: Lauf): Promise<void> {
  const schwach = new Schwaechling(mkdtempSync(join(tmpdir(), "schwach-")), true);
  const partie = await spielePartie({ ...lauf, schwach }, neuesFenstergedaechtnis());
  console.log(`matt: ${partie?.ausgang ?? "?"} nach ${partie?.halbzuege ?? "?"} Halbzügen`);
  expect(partie?.ausgang).toBe("niederlage");
}

test("Pflichtpartie: nach Matt, Aufgeben, Verlassen und Neuladen immer wieder spielbar", async () => {
  test.skip(!STAND || !KARTE || !DING, "nur mit PROBE_STAND, PROBE_KARTE, PROBE_DING");
  test.setTimeout(PROBE_MS);
  mkdirSync(ORDNER, { recursive: true });
  const probe = await starteProbe("pflichtpartie");
  const { lauf, browser } = probe;
  const wege: readonly (readonly [string, () => Promise<void>])[] = [
    ["matt", () => verliere(lauf)],
    ["aufgeben", () => gibAuf(lauf).then(() => undefined)],
    ["verlassen", () => verlasse(lauf)],
    [
      "neuladen",
      async () => {
        await lauf.seite.reload();
        await lauf.seite.waitForTimeout(LADEN_MS);
        await lauf.seite.getByTestId("abenteuer-partie-aufgeben").waitFor();
        await gibAuf(lauf);
      },
    ],
  ];
  // Einzeln: PFLICHT_WEGE=verlassen,neuladen (Vorgabe alle vier).
  const nur = (process.env.PFLICHT_WEGE ?? "matt,aufgeben,verlassen,neuladen").split(",");
  let id = await bisZurPartie(probe, null);
  for (const [name, hinaus] of wege.filter(([n]) => nur.includes(n))) {
    await hinaus();
    await lauf.seite.waitForTimeout(LADEN_MS);
    const ausgang = JSON.stringify((await liesStand(lauf.seite)).dialogvariablen).match(
      /"ausgang[^"]*Halbfinale":"(\w*)"/,
    )?.[1];
    id = await bisZurPartie(probe, id);
    console.log(`${name}: Ausgang ${ausgang ?? "?"}, neue Partie ${id}`);
    await lauf.seite.screenshot({ path: join(ORDNER, `nach-${name}.png`) });
  }
  await browser.close();
  expect(id).toBeTruthy();
});
