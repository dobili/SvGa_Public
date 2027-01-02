/**
 * Ambroses Sanduhr (Regelwerk R20, R25; Kartenprobe 25.12.2026): Nach einem verlorenen Clubkampf
 * bietet die Ergebniskarte neben „Noch einmal von Zug …“ den Knopf „Mit Sanduhr ab hier“ an; er
 * startet den Wiedereinstieg am Kipppunkt und zieht die Karte ab.
 * Weg dorthin: Eine Partie am Reisebrett beginnt, im Speicher wird daraus der verlorene Clubkampf
 * gegen Coach Delgado mit gemerkter Ergebniskarte (wie nach dem Neuladen, R6).
 * Mit SANDUHR_FOTOS=ORDNER legt der Test ein Foto dorthin (nur lokal, nie ins Repository).
 */
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { GRUNDSTAND, starteMitStand } from "./abenteuer-affe";

const KENNUNG = "mapleFalls.clubkampf#1";
/** Spanische Partie, bis zum 14. Zug ausgeglichen: Der Kipppunkt liegt damit in der Partie. */
const ZUEGE =
  "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Na5 Bc2 c5 d4 Qc7 Nbd2 cxd4 cxd4 Nc6 Nb3 a5".split(
    " ",
  );
const STAND = {
  ...GRUNDSTAND,
  karten: [{ kennung: "sanduhr", anzahl: 1, erhalten: "2026-12-07T10:00:00.000Z" }],
};
const FOTOS = process.env.SANDUHR_FOTOS;
const NOTSTAND = "svga.notstand";
/** Der Kipppunkt wird mit der Engine gesucht, bis zu 20 Stellungen. */
const SUCHFRIST_MS = 60_000;

type Roh = Record<string, unknown>;

/** Liest oder ändert die Nutzerdaten im Browser; `angaben` null: nur lesen. */
function speicher(angaben: { zuege: string[]; kennung: string } | null): Promise<Roh | null> {
  return new Promise((fertig, fehler) => {
    const anfrage = indexedDB.open("schach-von-grund-auf");
    anfrage.onerror = () => fehler(anfrage.error);
    anfrage.onsuccess = () => {
      const db = anfrage.result;
      const bereich = db.transaction("nutzerdaten", "readwrite").objectStore("nutzerdaten");
      const lesen = bereich.get("aktuell");
      lesen.onsuccess = () => {
        const alt = lesen.result as { spiel?: Roh; abenteuer?: Roh } | undefined;
        const partie = alt?.spiel?.laufend as Roh | null | undefined;
        if (!angaben || !alt?.abenteuer || !partie) {
          db.close();
          fertig(angaben ? null : (alt?.abenteuer ?? null));
          return;
        }
        const einstellung = partie.einstellung as Roh;
        const laufend = {
          ...partie,
          einstellung: {
            ...einstellung,
            eigeneFarbe: "white",
            abenteuer: { ...(einstellung.abenteuer as Roh), kennung: angaben.kennung },
          },
          zuege: angaben.zuege.map((san, i) => ({ san, von: i % 2 === 0 ? "leser" : "engine" })),
          ende: { art: "aufgabe", sieger: "black" },
        };
        const ergebnis = {
          kennung: angaben.kennung,
          appPartieId: partie.id,
          ausgang: "niederlage",
          ende: laufend.ende,
          pgn: "",
          halbzuege: angaben.zuege.length,
          sekunden: 0,
          gespielteKarten: [],
          ruecknahmen: 0,
          momente: [],
          kipppunkt: null,
          genauigkeit: null,
          geschaetzteStaerke: null,
          beendet: "2026-12-07T10:00:00.000Z",
        };
        const karte = { art: "partie", ergebnis, nadel: null, karten: null, wiedereinstieg: true };
        const abenteuer = {
          ...alt.abenteuer,
          laufendePartie: null,
          partiekarten: null,
          ergebniskarte: karte,
        };
        const schreiben = bereich.put(
          { ...alt, abenteuer, spiel: { ...alt.spiel, laufend } },
          "aktuell",
        );
        schreiben.onsuccess = () => {
          db.close();
          fertig(abenteuer);
        };
        schreiben.onerror = () => fehler(schreiben.error);
      };
    };
  });
}

/** Zurück in der Welt mit der Ergebniskarte des verlorenen Clubkampfs. */
async function verlorenerClubkampf(seite: Page): Promise<void> {
  await starteMitStand(seite, STAND);
  const hinweis = seite.getByTestId("abenteuer-meldung").getByRole("button", { name: "Weiter" });
  await expect(seite.getByTestId("abenteuer-reisebrettknopf")).toBeVisible({ timeout: 20000 });
  if (await hinweis.isVisible()) await hinweis.click();
  await seite.getByTestId("abenteuer-reisebrettknopf").click();
  await seite.getByTestId("abenteuer-deck-los").click();
  await expect(seite.getByTestId("partiestatus")).toBeVisible({ timeout: 30000 });
  // Erst die App verlassen, dann schreiben (siehe abenteuer-kartendauer.spec.ts).
  await seite.goto("/lizenzen/gpl-3.0.txt");
  const angaben = { zuege: ZUEGE, kennung: KENNUNG };
  await expect.poll(() => seite.evaluate(speicher, angaben)).not.toBeNull();
  await seite.evaluate((merker) => localStorage.removeItem(merker), NOTSTAND);
  // Von der Lizenzseite aus lädt das die App; ein zweites Laden träfe manchmal mitten in den Sprung.
  await seite.goto("/app/#abenteuer");
  await expect(seite.getByTestId("abenteuer-ergebnis")).toBeVisible({ timeout: 30000 });
}

test.use({ viewport: { width: 390, height: 844 } });

test("Sanduhr nach verlorenem Clubkampf: Knopf, Wiedereinstieg, Karte verbraucht", async ({
  page,
}) => {
  await verlorenerClubkampf(page);
  const knopf = page.getByTestId("abenteuer-wiedereinstieg-sanduhr");
  await expect(knopf).toBeVisible({ timeout: SUCHFRIST_MS });
  await expect(knopf).toContainText("Mit Sanduhr ab hier");
  await expect(knopf).toContainText("Gold bleibt möglich");
  await expect(page.getByTestId("abenteuer-wiedereinstieg")).toBeVisible();
  if (FOTOS) await page.screenshot({ path: join(FOTOS, "sanduhr.png") });
  await knopf.click();
  await expect(page.getByTestId("partiestatus")).toBeVisible({ timeout: 30000 });
  await expect
    .poll(async () => (await page.evaluate(speicher, null))?.karten, { timeout: 10000 })
    .toEqual([]);
  const stand = await page.evaluate(speicher, null);
  expect(stand?.partiekarten).toMatchObject({
    wiedereinstieg: true,
    gespielt: [{ kennung: "sanduhr", halbzug: 0 }],
  });
});
