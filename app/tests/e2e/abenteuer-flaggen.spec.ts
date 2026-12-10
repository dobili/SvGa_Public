/**
 * Bully-Modus im Browser (spiel/flaggen.ts, ui/komponenten/partie/botflaggen.ts, Bullies
 * 10.12.2026): Steht der Gegner klar schlechter und hat er deutlich mehr Zeit, zieht er fast
 * sofort und markiert den Zug als Flaggzug.
 * Aufbau: Clubkampf gegen Coach Delgado im Blitz (wie abenteuer-vorauszug.spec.ts). Die laufende
 * Partie wird im Speicher in eine Stellung umgeschrieben, in der der Gegner einen Turm gegen die
 * Dame hat, mit 40 Sekunden für den Leser und 130 für den Gegner, und der Bully-Modus wird
 * eingeschaltet; nach dem Neuladen spielt der Leser einen ruhigen Zug.
 */
import { expect, test } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { feldDarunter } from "./abenteuer-karte";
import { liesPartieImBrowser, tippeZug } from "./abenteuer-zugwahl";

const STAND = {
  ...GRUNDSTAND,
  position: {
    karte: "mapleFalls.clubraum",
    ...feldDarunter("maple-falls-clubraum", "coachDelgado"),
    richtung: "oben",
  },
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    clubBeigetreten: true,
    reiheSamBestanden: true,
    reiheJunoBestanden: true,
    nadelCedarCreek: 1,
  },
};
const ENGINE_FRIST = 45_000;
const AM_ZUG = "Du bist am Zug.";
/** Schlüssel der Notsicherung der Uhr im Gerätespeicher (app/merker.ts, uhrNotsicherung.ts). */
const UHRSICHERUNG = "svga.uhrNotsicherung";
/** Leser Weiß mit Dame, Gegner Schwarz mit Turm; Weiß am Zug. Gespiegelt für den Leser mit Schwarz. */
const VERLOREN = {
  white: { fen: "r5k1/7p/8/8/3Q4/8/6PP/7K w - - 0 1", zug: "h2h3" },
  black: { fen: "7k/6pp/8/3q4/8/8/7P/R5K1 b - - 0 1", zug: "h7h6" },
} as const;

/**
 * Schreibt die laufende Partie im Browser um: Stellung, Uhren, Bully-Modus. Löscht dazu die
 * Notsicherung der Uhr (uhrNotsicherung.ts): Sie passt sonst beim Leser mit Weiß (vorher wie
 * nachher 0 Züge) und stellte die Uhren beim Neuladen auf 3:00 zurück.
 */
function schreibeUm(arg: { fen: string; jetzt: number; sicherung: string }): Promise<boolean> {
  localStorage.removeItem(arg.sicherung);
  return new Promise((fertig, fehler) => {
    const anfrage = indexedDB.open("schach-von-grund-auf");
    anfrage.onerror = () => fehler(anfrage.error);
    anfrage.onsuccess = () => {
      const db = anfrage.result;
      const bereich = db.transaction("nutzerdaten", "readwrite").objectStore("nutzerdaten");
      const lesen = bereich.get("aktuell");
      lesen.onsuccess = () => {
        type P = {
          zuege: unknown[];
          uhr: { restMs: Record<string, number> } | null;
          einstellung: { eigeneFarbe: string; startFen: string; abenteuer: object };
        };
        const alt = lesen.result as { spiel: { laufend: P | null } };
        const p = alt.spiel.laufend;
        if (!p?.uhr) {
          db.close();
          fertig(false);
          return;
        }
        const leser = p.einstellung.eigeneFarbe;
        const bot = leser === "white" ? "black" : "white";
        const neu = {
          ...p,
          zuege: [],
          einstellung: {
            ...p.einstellung,
            startFen: arg.fen,
            abenteuer: { ...p.einstellung.abenteuer, flaggen: true },
          },
          uhr: { restMs: { [leser]: 40_000, [bot]: 130_000 }, laeuft: null, seitMs: arg.jetzt },
        };
        const schreiben = bereich.put({ ...alt, spiel: { ...alt.spiel, laufend: neu } }, "aktuell");
        schreiben.onsuccess = () => {
          db.close();
          fertig(true);
        };
        schreiben.onerror = () => fehler(schreiben.error);
      };
    };
  });
}

test("Bully-Modus: verloren und mehr Zeit, der Gegner flaggt sofort", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Partie mit Engine, wie die Zeithinweise nur in Chromium");
  test.slow();
  await starteMitStand(page, STAND);
  await page.getByTestId("abenteuer-aktion").click();
  const deckwahl = page.getByTestId("abenteuer-deckwahl");
  for (let i = 0; i < 40 && !(await deckwahl.isVisible()); i++) {
    const weiter = page.locator(".abenteuer-dialog-weiter");
    const wahl = page.locator(".abenteuer-dialog-wahlen button").first();
    if (await wahl.isVisible()) await wahl.click();
    else if (await weiter.isVisible()) await weiter.click();
    else await page.waitForTimeout(100);
  }
  await page.getByTestId("abenteuer-zeit-blitz").click();
  await page.getByTestId("abenteuer-deck-los").click();
  const status = page.getByTestId("partiestatus");
  await expect(status).toHaveText(AM_ZUG, { timeout: ENGINE_FRIST });
  const anfang = await page.evaluate(liesPartieImBrowser);
  const farbe = (anfang?.zuege.length ?? 0) === 0 ? "white" : "black";
  const ziel = VERLOREN[farbe];
  // Erst die App verlassen (sie schriebe ihren Stand sonst zurück), dann umschreiben und neu öffnen.
  await page.goto("/impressum/");
  await expect
    .poll(() =>
      page.evaluate(schreibeUm, { fen: ziel.fen, jetzt: Date.now(), sicherung: UHRSICHERUNG }),
    )
    .toBe(true);
  await page.goto("/app/#abenteuer");
  await page.getByRole("button", { name: "Weiterspielen", exact: true }).click();
  await expect(status).toHaveText(AM_ZUG, { timeout: ENGINE_FRIST });
  await tippeZug(page, ziel.zug);
  await expect
    .poll(async () => (await page.evaluate(liesFlaggzug))?.flagg ?? null, {
      timeout: ENGINE_FRIST,
    })
    .not.toBeNull();
  const zug = await page.evaluate(liesFlaggzug);
  // Ein Flaggzug kostet höchstens FLAGGZUG_MS (0,6 s) Bedenkzeit, dazu die Rechenzeit der App nicht.
  expect(130_000 - (zug?.restBot ?? 0)).toBeLessThan(1500);
});

/** Liest den Antwortzug des Gegners (zweiter Halbzug) mit Flaggart und Restzeit des Gegners. */
function liesFlaggzug(): Promise<{ flagg: string | null; restBot: number } | null> {
  return new Promise((fertig, fehler) => {
    const anfrage = indexedDB.open("schach-von-grund-auf");
    anfrage.onerror = () => fehler(anfrage.error);
    anfrage.onsuccess = () => {
      const db = anfrage.result;
      const r = db.transaction("nutzerdaten", "readonly").objectStore("nutzerdaten").get("aktuell");
      r.onsuccess = () => {
        type P = {
          zuege: { flagg?: string }[];
          uhr: { restMs: Record<string, number> } | null;
          einstellung: { eigeneFarbe: string };
        };
        // Laufend oder schon beendet (der Leser verliert danach auf Zeit, der Test zieht nicht mehr).
        const spiel = (r.result as { spiel?: { laufend?: P | null; partien?: { partie: P }[] } })
          ?.spiel;
        const p = spiel?.laufend ?? spiel?.partien?.[0]?.partie;
        db.close();
        const antwort = p?.zuege[1];
        if (!p?.uhr || !antwort) return fertig(null);
        const bot = p.einstellung.eigeneFarbe === "white" ? "black" : "white";
        fertig({ flagg: antwort.flagg ?? null, restBot: p.uhr.restMs[bot] ?? 0 });
      };
    };
  });
}
