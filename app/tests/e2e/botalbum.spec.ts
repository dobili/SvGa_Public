/**
 * Oberflächentest des Sammelalbums der Bots (Wunsch des Autors, 6.12.2026): Stand mit Siegen
 * einspielen, Profilkarte „Bot-Album“ zeigt „2 von 84“, das Album zeigt Datum des ersten Siegs und
 * Bilanz, offene Bots blass, das Blatt eines Bots die Bilanz je Zeitklasse, „Herausfordern“ belegt
 * „Spielen“ mit dem Bot vor.
 * Mit BOTALBUM_FOTOS=ORDNER legt der Test Fotos hell und dunkel dorthin (nur lokal).
 */
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { oeffneProfil, starteImBrowser } from "./hilfen";

const FOTOS = process.env.BOTALBUM_FOTOS;
const ERSTER_SIEG = "2026-11-01T10:00:00.000Z";
const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/** Eine gespeicherte gewertete Partie gegen Tom ohne Uhr (Schnellschach). */
function partieGegenTom(id: string, begonnen: string, ende: Record<string, string>) {
  return {
    partie: {
      id,
      begonnen,
      einstellung: {
        startFen: GRUNDSTELLUNG,
        eigeneFarbe: "white",
        stufe: 1,
        uhr: null,
        gegner: "engine",
        bot: "tom",
        gewertet: true,
        hilfen: { symbole: true, werkzeuge: true },
      },
      zuege: [],
      ruecknahmen: 0,
      uhr: null,
      ende,
    },
  };
}

/** Siege gegen Tom (Blitz und Schnellschach) und Marie (ohne Datum), ein Remis gegen Tom. */
const SPIEL = {
  besiegt: { blitz: ["tom"], rapid: ["tom", "marie"], classical: [] },
  ersterSieg: { tom: ERSTER_SIEG },
  partien: [
    partieGegenTom("remis", "2026-11-02T10:00:00.000Z", { art: "patt" }),
    partieGegenTom("sieg", ERSTER_SIEG, { art: "aufgabe", sieger: "white" }),
  ],
};

/** Schreibt die Felder in `spiel`; false, solange die App den Stand nicht gespeichert hat. */
function schreibeSpiel(felder: typeof SPIEL): Promise<boolean> {
  return new Promise<boolean>((fertig, fehler) => {
    const anfrage = indexedDB.open("schach-von-grund-auf");
    anfrage.onerror = () => fehler(anfrage.error);
    anfrage.onsuccess = () => {
      const db = anfrage.result;
      const bereich = db.transaction("nutzerdaten", "readwrite").objectStore("nutzerdaten");
      const lesen = bereich.get("aktuell");
      lesen.onsuccess = () => {
        const stand = lesen.result as { spiel?: Record<string, unknown> } | undefined;
        if (!stand?.spiel) {
          db.close();
          fertig(false);
          return;
        }
        const schreiben = bereich.put(
          { ...stand, spiel: { ...stand.spiel, ...felder } },
          "aktuell",
        );
        schreiben.onsuccess = () => {
          db.close();
          fertig(true);
        };
        schreiben.onerror = () => fehler(schreiben.error);
      };
    };
  });
}

/** Fotos hell und dunkel am Handy-Maß (nur mit BOTALBUM_FOTOS). */
async function fotos(seite: Page, name: string, ganzeSeite = false): Promise<void> {
  if (!FOTOS) return;
  for (const farbe of ["light", "dark"] as const) {
    await seite.emulateMedia({ colorScheme: farbe });
    await seite.waitForTimeout(300);
    await seite.screenshot({
      path: join(FOTOS, `${name}-${farbe === "light" ? "hell" : "dunkel"}.png`),
      fullPage: ganzeSeite,
    });
  }
  await seite.emulateMedia({ colorScheme: "light" });
}

test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });

test("Bot-Album: Zahl, erster Sieg, Bilanz und Herausfordern", async ({ page }) => {
  await starteImBrowser(page);
  await expect.poll(() => page.evaluate(schreibeSpiel, SPIEL)).toBe(true);
  await page.reload();
  await oeffneProfil(page);
  const karte = page.getByTestId("profilkarte-botalbum");
  await expect(karte.getByTestId("botalbum-karte-stand")).toHaveText("2 von 84 Bots besiegt");
  await expect(karte.locator(".botalbum-reihe img")).toHaveCount(2);
  await karte.scrollIntoViewIfNeeded();
  await fotos(page, "profilkarte");
  await karte.getByRole("button", { name: "Album öffnen" }).click();

  const album = page.getByTestId("botalbum");
  await expect(album.getByTestId("botalbum-stand")).toHaveText("2 von 84 Bots besiegt");
  await expect(album.locator(".botalbum-kachel")).toHaveCount(84);
  const tom = album.getByTestId("botalbum-kachel-tom");
  await expect(tom).toHaveAttribute("data-besiegt", "true");
  await expect(tom).toContainText("Erster Sieg: 1.11.2026");
  await expect(tom).toContainText("1 S · 1 R · 0 N");
  await expect(album.getByTestId("botalbum-kachel-marie")).toContainText("besiegt");
  await expect(album.getByTestId("botalbum-kachel-luis")).toHaveAttribute("data-besiegt", "false");
  await fotos(page, "album");
  await tom.scrollIntoViewIfNeeded();
  await fotos(page, "album-tom");

  await tom.click();
  const blatt = page.getByTestId("botblatt");
  await expect(blatt.getByTestId("botblatt-sieg")).toHaveText("Erster Sieg: 1.11.2026");
  await expect(blatt.getByTestId("botblatt-bilanz-rapid")).toHaveText("1 S · 1 R · 0 N");
  await expect(blatt).toContainText("keine Partie");
  await fotos(page, "blatt");
  await blatt.getByTestId("botblatt-herausfordern").click();
  await expect(page.getByTestId("spielen")).toBeVisible();
  await expect(page.getByTestId("vorschlag-name")).toHaveText("Tom");
  await expect(page.getByTestId("vorschlag-angabe")).toContainText("gewertet");
});
