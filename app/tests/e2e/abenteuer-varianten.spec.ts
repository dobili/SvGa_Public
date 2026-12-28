/**
 * Regelvarianten spielbar (Auftrag des Hauptchats, 26.11.2026): je Variante eine Partie bis zum
 * Ende im echten Spiel. Die Figur ansprechen, „Spielen“ wählen, in der Spielhülle den letzten Zug
 * tippen, Ende nach den Regeln der Variante, „Weiter“ und der Satz danach in der Welt.
 * Damit der Test nicht vom Zufall des vorläufigen Gegners abhängt, beginnt die Begegnung in einer
 * Stellung kurz vor dem Ende (Route auf daten/begegnungen.json; die Datei kommt dann übers Netz,
 * weil ihre Prüfsumme im Verzeichnis des Pakets fehlt, wie im Test der Musikspuren).
 * Drei-Schach (drittes Schach), Atomschach (Explosion am König), König der Hügel (König auf e4),
 * Königsrennen (König auf h8), Räuberschach (der letzte weiße Stein muss geschlagen werden).
 */
import { expect, test } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { klickeDurch } from "./abenteuer-wegsperren";
import { liesPartieImBrowser, tippeZug } from "./abenteuer-zugwahl";
import { FAIRY_JS, FAIRY_WASM } from "../../src/daten/generiert/fairyfassung";

const FRIST_MS = 30000;
const NACHSEHEN_MS = 250;
const MINUTEN_JE_STUNDE = 60;
/**
 * Juniper steht nur zur Arbeit am Canyonrand (9 bis 12 und 13 bis 18 Uhr, Tagesablauf mit Leben,
 * 16.12.2026); um 8 Uhr, wo ein Stand ohne Spieluhr beginnt, ist sie an der Staubstraße. Der Test
 * spielt um 10 Uhr.
 */
const JUNIPER_AM_CANYON = 10 * MINUTEN_JE_STUNDE;
/** Ezra steht um 10 Uhr am Feuerplatz (tagesablaeufe.json); vor der Ankunft gilt dort der Stand von 12 Uhr. */
const EZRA_AM_FEUERPLATZ = 10 * MINUTEN_JE_STUNDE;

interface Fall {
  readonly variante: string;
  readonly begegnung: string;
  readonly position: { karte: string; x: number; y: number; richtung: string };
  readonly variablen: Record<string, unknown>;
  readonly wahl: string;
  readonly fen: string;
  readonly zug: string;
  readonly danach: string;
  /** Spieluhr in Minuten seit Mitternacht, wenn die Figur nur zu einer Tageszeit dort steht. */
  readonly spieluhr?: number;
}

// Die Felder vor Bell (20, 62) und Earl (73, 9) folgen ihrem Platz in Szene und Tagesablauf
// (ferne Figuren stehen dort, wo ihr Gespräch spielt, 28.11.2026).
const FAELLE: readonly Fall[] = [
  {
    variante: "dreischach",
    begegnung: "wegPinewoodGhost.dreischach",
    position: { karte: "wegPinewoodGhost.canyonrand", x: 72, y: 16, richtung: "rechts" },
    variablen: { juniperGetroffen: true },
    wahl: "„Spielen wir.“",
    fen: "4k3/8/8/8/8/8/8/R3K3 w - - 1+3 0 1",
    zug: "a1a8",
    danach: "Drei Echos für dich",
    spieluhr: JUNIPER_AM_CANYON,
  },
  {
    variante: "atomschach",
    begegnung: "wegSummitCrossroads.atomschach",
    position: { karte: "wegSummitCrossroads.geysirbecken", x: 20, y: 61, richtung: "unten" },
    variablen: { bellGetroffen: true, bellVorgestellt: true },
    wahl: "„Eine Partie Atomschach?“",
    fen: "rnb1kbnr/pppp1ppp/4p3/4N3/7q/8/PPPPPPPP/RNBQKB1R w KQkq - 2 3",
    zug: "e5f7",
    danach: "Bumm!",
  },
  {
    variante: "koenigDerHuegel",
    begegnung: "wegGhostCapital.koenigDerHuegel",
    position: { karte: "wegGhostCapital.leuchtturm", x: 68, y: 16, richtung: "oben" },
    variablen: { abeGetroffen: true, abeVorgestellt: true },
    wahl: "Eine Partie spielen",
    fen: "8/8/8/8/8/3K4/8/k7 w - - 0 1",
    zug: "d3e4",
    danach: "Im Hafen.",
  },
  {
    variante: "koenigsrennen",
    begegnung: "wegDesertSummit.koenigsrennen",
    position: { karte: "wegDesertSummit.diner", x: 75, y: 11, richtung: "oben" },
    variablen: { earlGetroffen: true },
    wahl: "„Ein Königsrennen?“",
    fen: "8/7K/8/8/8/8/k7/8 w - - 0 1",
    zug: "h7h8",
    danach: "Erster an der Ziellinie",
  },
  {
    variante: "raeuberschach",
    begegnung: "pinewoodCamp.raeuberschach",
    position: { karte: "pinewoodCamp.aussen", x: 24, y: 17, richtung: "oben" },
    variablen: { ankunftCampGesehen: true, ezraGetroffen: true },
    spieluhr: EZRA_AM_FEUERPLATZ,
    wahl: "„Eine Runde Räuberschach?“",
    fen: "8/8/8/8/1k6/8/P7/8 w - - 0 1",
    zug: "a2a3",
    danach: "Alles weg und gewonnen",
  },
];

for (const fall of FAELLE) {
  test(`${fall.variante}: eine Partie bis zum Ende und der Satz danach`, async ({ page }) => {
    test.slow();
    await page.route("**/abenteuer/paketverzeichnis.json", async (r) => {
      const antwort = await r.fetch();
      const verzeichnis = (await antwort.json()) as { dateien: { pfad: string }[] };
      verzeichnis.dateien = verzeichnis.dateien.filter((d) => d.pfad !== "daten/begegnungen.json");
      return r.fulfill({ response: antwort, json: verzeichnis });
    });
    await page.route("**/abenteuer/daten/begegnungen.json", async (r) => {
      const antwort = await r.fetch();
      const daten = (await antwort.json()) as { begegnungen: Record<string, unknown>[] };
      for (const b of daten.begegnungen) {
        if (b.kennung !== fall.begegnung) continue;
        b.startstellung = { art: "fen", fen: fall.fen };
        b.farbe = "white";
      }
      return r.fulfill({ response: antwort, json: daten });
    });
    await starteMitStand(page, {
      ...GRUNDSTAND,
      position: fall.position,
      dialogvariablen: { ...EINLEITUNG_GESEHEN, ...fall.variablen },
      ...(fall.spieluhr === undefined ? {} : { spieluhr: fall.spieluhr }),
    });
    await page.getByTestId("abenteuer-aktion").click({ timeout: 15000 });
    // Vor der Partie das Kartenfenster (Varianten ohne Karten): „Ohne Karten spielen“.
    const los = page.getByTestId("abenteuer-deck-los");
    await klickeDurch(page, fall.wahl, los);
    await los.click();
    await expect(page.getByTestId("partiestatus")).toHaveText("Du bist am Zug.", {
      timeout: FRIST_MS,
    });
    await tippeZug(page, fall.zug);
    // Ende nach den Regeln der Variante, Sieg für den Leser (Weiß).
    await expect
      .poll(async () => (await page.evaluate(liesPartieImBrowser))?.ende ?? null, {
        timeout: FRIST_MS,
        intervals: [NACHSEHEN_MS],
      })
      .toBe("variante");
    expect((await page.evaluate(liesPartieImBrowser))?.sieger).toBe("white");
    await page.getByTestId("partie-zurueck-zur-stadt").click({ timeout: FRIST_MS });
    // Erst die Ergebniskarte („Gewonnen gegen …“), dann der Dialog danach mit dem Satz der Figur.
    await expect(page.getByTestId("abenteuer-ergebnis")).toBeVisible({ timeout: FRIST_MS });
    expect(await klickeDurch(page)).toContain(fall.danach);
  });
}

/** Startet den Worker der Variantenengine, meldet Atomschach an und gibt ihren besten Zug. */
function rechneAtomzug(js: string): Promise<string> {
  return new Promise<string>((fertig, fehler) => {
    const worker = new Worker(`/engine-varianten/${js}`);
    const uhr = setTimeout(() => fehler(new Error("keine Antwort")), 20000);
    worker.onerror = (e) => fehler(new Error(e.message));
    worker.onmessage = (e: MessageEvent<string>) => {
      const zeile = String(e.data);
      if (zeile === "uciok") {
        worker.postMessage("setoption name UCI_Variant value atomic");
        worker.postMessage(
          "position fen rnb1kbnr/pppp1ppp/4p3/4N3/7q/8/PPPPPPPP/RNBQKB1R w KQkq - 2 3",
        );
        worker.postMessage("go movetime 300");
      }
      if (zeile.startsWith("bestmove")) {
        clearTimeout(uhr);
        fertig(zeile.split(" ")[1] ?? "");
      }
    };
    worker.postMessage("uci");
  });
}

// Die echte Variantenengine im Browser: e5f7 oder e5d7 schlägt und sprengt den schwarzen König mit.
test("Fairy-Stockfish rechnet im Browser einen Zug im Atomschach", async ({ page }) => {
  await page.goto("/app/");
  expect(["e5f7", "e5d7"]).toContain(await page.evaluate(rechneAtomzug, FAIRY_JS));
});

// Offline: Nach einem Abruf (wie beim Laden des Abenteuer-Pakets) liefert der Service Worker die
// Engine aus seinem Speicher (sw/variantenengine.ts).
test("Fairy-Stockfish läuft nach dem ersten Abruf auch ohne Netz", async ({ page, context }) => {
  test.slow();
  // Erst nach dem Neuladen steuert der Service Worker die Seite (auch den Abruf des Workers).
  await page.goto("/app/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  expect(await page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
  await page.evaluate(
    async (dateien) => {
      for (const datei of dateien) await (await fetch(`/engine-varianten/${datei}`)).arrayBuffer();
    },
    [FAIRY_JS, FAIRY_WASM],
  );
  await context.setOffline(true);
  expect(["e5f7", "e5d7"]).toContain(await page.evaluate(rechneAtomzug, FAIRY_JS));
  await context.setOffline(false);
});
