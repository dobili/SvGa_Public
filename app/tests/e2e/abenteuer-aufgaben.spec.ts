/**
 * Schach-Abenteuer, Aufgabenrunde (Schritt 8f, Regelwerk R30 bis R32): Ein Spielstand mit einer
 * offenen Runde von Sam wird eingespielt; die Oberwelt bietet „Weitermachen“, die App spielt die
 * Runde im Trainerrahmen (hier mit „Lösung zeigen“, also alles falsch), „Zurück zur Stadt“ zeigt
 * „Das reicht noch nicht“ mit dem Angebot einer leichteren Runde.
 */
import { expect, test, type Locator, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN } from "./abenteuer-affe";
import { starteImBrowser } from "./hilfen";
import { ladeAbenteuerpaket } from "./abenteuer-paket";

/** Ein Spielstand mit laufender Runde; fehlende Listen füllt die App beim Lesen. */
const STAND = {
  version: 1,
  begonnen: "2026-11-08T05:00:00.000Z",
  eingangswertung: 600,
  eingangPartien: 0,
  wertung: 600,
  appWertungZuletzt: null,
  wertungPartien: 0,
  held: { name: "Kim", figur: "held-0" },
  handlung: { akt: 1, szene: "akt1.start", liga: null, durchlauf: 1 },
  position: { karte: "mapleFalls.dachboden", x: 2, y: 9, richtung: "unten" },
  laufendeAufgaben: {
    kennung: "mapleFalls.reiheSam#e2e",
    runde: "mapleFalls.reiheSam",
    steller: "figur.sam.name",
    kapitel: 0,
    buchuebungen: ["ueb:droh-ignorieren"],
    themen: ["haengend"],
    anzahl: 2,
    schwierigkeit: 1,
    versuch: 1,
    zaehltFuerApp: true,
  },
  dialogvariablen: EINLEITUNG_GESEHEN,
};

/** Schreibt den Spielstand in die Nutzerdaten (IndexedDB der App). */
function schreibeStand(stand: object): Promise<boolean> {
  return new Promise<boolean>((fertig, fehler) => {
    const anfrage = indexedDB.open("schach-von-grund-auf");
    anfrage.onerror = () => fehler(anfrage.error);
    anfrage.onsuccess = () => {
      const db = anfrage.result;
      const bereich = db.transaction("nutzerdaten", "readwrite").objectStore("nutzerdaten");
      const lesen = bereich.get("aktuell");
      lesen.onsuccess = () => {
        const alt = lesen.result as Record<string, unknown> | undefined;
        if (!alt?.spiel) {
          db.close();
          fertig(false);
          return;
        }
        const schreiben = bereich.put({ ...alt, abenteuer: stand }, "aktuell");
        schreiben.onsuccess = () => {
          db.close();
          fertig(true);
        };
        schreiben.onerror = () => fehler(schreiben.error);
      };
    };
  });
}

/** Kontrast zwischen Schrift und Grund eines Elements mit deckendem Grund (WCAG, 1 bis 21). */
function kontrast(e: Element): number {
  const helligkeit = (farbe: string) => {
    const [r = 0, g = 0, b = 0] = (farbe.match(/[\d.]+/g) ?? []).map((n) => {
      const k = Number(n) / 255;
      return k <= 0.04045 ? k / 12.92 : ((k + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const stil = getComputedStyle(e);
  const [a, b] = [helligkeit(stil.color), helligkeit(stil.backgroundColor)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** Beantwortet die aktuelle Aufgabe mit „Ich komme nicht drauf“ (Lösung zeigen) und geht weiter. */
async function loeseFalsch(seite: Page): Promise<void> {
  // Im Spiel sprechen die Knöpfe die Sprache der Geschichte (docs/spiel/18, Abschnitt 6).
  await expect(seite.getByRole("button", { name: "Ambrose fragen" })).toBeVisible();
  await seite.getByRole("button", { name: "Ich komme nicht drauf" }).click();
  const weiter = seite.getByRole("button", { name: "Weiter", exact: true });
  await expect(weiter).toBeVisible({ timeout: 10000 });
  // Im Spiel fehlen die Knöpfe der App nach der Antwort (Wunsch des Autors, 10.11.2026).
  await expect(seite.getByRole("button", { name: "Als Variante öffnen" })).toHaveCount(0);
  await expect(seite.getByText("In die Lernsammlung")).toHaveCount(0);
  await expect(seite.getByRole("button", { name: "Aufgabe wiederholen" })).toHaveCount(0);
  await weiter.click();
}

test("Aufgabenrunde von Sam: weitermachen, durchspielen, Ergebnis in der Stadt", async ({
  page,
}) => {
  await starteImBrowser(page);
  await expect.poll(() => page.evaluate(schreibeStand, STAND)).toBe(true);
  // Neu laden, damit die App den Spielstand liest (ein Wechsel nur der Adresse lädt nicht neu).
  await page.reload();
  await page.goto("/app/#abenteuer");
  await expect(page.getByTestId("abenteuer-start")).toBeVisible();
  await ladeAbenteuerpaket(page);
  // Mit Spielstand öffnet sich die Welt nach dem Laden von selbst, ohne Namenswahl.
  await expect(page.getByText("Deine Aufgabenrunde läuft noch.")).toBeVisible({ timeout: 30000 });
  await page.getByRole("button", { name: "Weitermachen" }).click();

  await expect(page.getByTestId("abenteuer-aufgaben")).toBeVisible();
  // Spielhülle (docs/spiel/18): Kopf mit Sam, der die Aufgaben stellt; keine Knöpfe der App.
  await expect(page.getByTestId("abenteuer-huelle-kopf")).toContainText("Sam");
  // Eine Buchübung (Abb. 1.40) und zwei Hängeaufgaben: „Aufgabe 1 von 3“.
  await expect(page.getByTestId("trainerrunde")).toContainText("Aufgabe 1 von 3", {
    timeout: 20000,
  });
  // Die Buchübung stellt ihre eigene Frage, nicht nur „Weiß am Zug gewinnt.“ (N2614).
  await expect(page.locator(".trainer-auftrag")).toContainText("Springer auf b5");
  await expect(page.getByRole("button", { name: "Brett drehen" })).toBeHidden();
  for (let i = 0; i < 3; i++) await loeseFalsch(page);
  await expect(page.getByTestId("abenteuer-aufgaben-ende")).toBeVisible();
  await expect(page.getByTestId("abenteuer-aufgaben-ende")).toContainText("0 von 3");
  await page.getByTestId("abenteuer-aufgaben-zurueck").click();

  // Zurück in der Stadt: nicht bestanden, leichtere Runde im Angebot; die Runde ist abgeräumt.
  const ergebnis = page.getByTestId("abenteuer-rundenergebnis");
  await expect(ergebnis).toBeVisible({ timeout: 30000 });
  await expect(ergebnis).toContainText("0 von 3 Punkten");
  await expect(page.getByTestId("abenteuer-runde-nochmal")).toBeVisible();
  await page.getByRole("button", { name: "Weiter", exact: true }).click();
  await expect(ergebnis).toHaveCount(0);
  await expect(page.getByText("Deine Aufgabenrunde läuft noch.")).toHaveCount(0);
});

/** Kleine Handys und das iPhone 15 in Safari; auf dem großen bleiben die Knöpfe auch nach Fehlern da. */
const GROESSEN = [
  { width: 360, height: 640, auchNachFehler: false },
  { width: 393, height: 659, auchNachFehler: false },
  { width: 412, height: 839, auchNachFehler: true },
];

for (const { auchNachFehler, ...groesse } of GROESSEN)
  test(`Aufgabe bei ${groesse.width} × ${groesse.height}: das ganze Brett und beide Hilfen im Bild`, async ({
    page,
  }) => {
    await page.setViewportSize(groesse);
    await starteImBrowser(page);
    await expect.poll(() => page.evaluate(schreibeStand, STAND)).toBe(true);
    await page.reload();
    await page.goto("/app/#abenteuer");
    await ladeAbenteuerpaket(page);
    await page.getByRole("button", { name: "Weitermachen" }).click({ timeout: 30_000 });
    // Die Buchübung mit der langen Frage (vier Zeilen auf kleinen Handys).
    await expect(page.locator(".trainer-auftrag")).toContainText("Springer auf b5", {
      timeout: 20_000,
    });
    const hilfen = ["Ambrose fragen", "Ich komme nicht drauf"].map((name) =>
      page.getByRole("button", { name }),
    );
    const imBild = async (was: Locator) => expect(was).toBeInViewport({ ratio: 0.99 }); // gerundete Ränder
    await imBild(page.getByTestId("abenteuer-aufgaben").locator(".brett"));
    for (const hilfe of hilfen) await imBild(hilfe);
    if (!auchNachFehler) return;
    await page.getByRole("button", { name: /^f3(,|$)/ }).click();
    await page.getByRole("button", { name: /^e1(,|$)/ }).click();
    await expect(page.locator(".abenteuer-raetselmeldung")).toBeVisible();
    for (const hilfe of hilfen) await imBild(hilfe);
  });

/** Die Antwort bei „Falle oder Geschenk“ zeigt ein zweites Brett zum Vorspielen (Fund N96, 26.12.2026). */
for (const groesse of [
  { width: 1280, height: 800 },
  { width: 844, height: 390 },
  { width: 393, height: 659 },
])
  test(`Falle bei ${groesse.width} × ${groesse.height}: das zweite Brett passt in die Breite`, async ({
    page,
  }) => {
    await page.setViewportSize(groesse);
    await starteImBrowser(page);
    const falle = { ...STAND.laufendeAufgaben, buchuebungen: [], themen: ["falle"] };
    const stand = { ...STAND, laufendeAufgaben: falle };
    await expect.poll(() => page.evaluate(schreibeStand, stand)).toBe(true);
    await page.reload();
    await page.goto("/app/#abenteuer");
    await ladeAbenteuerpaket(page);
    await page.getByRole("button", { name: "Weitermachen" }).click({ timeout: 30_000 });
    await page.getByRole("button", { name: "Nicht nehmen" }).click({ timeout: 20_000 });
    const folge = page.getByTestId("falle-folge");
    await expect(folge.locator(".brett")).toBeVisible();
    for (const teil of [folge, folge.locator(".brett"), folge.locator(".folgespieler-knoepfe")]) {
      const kasten = await teil.boundingBox();
      expect((kasten?.x ?? groesse.width) + (kasten?.width ?? 0)).toBeLessThanOrEqual(
        groesse.width,
      );
    }
    const breite = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(breite).toBeLessThanOrEqual(groesse.width);
  });

test("Aufgabenrunde quer: die nächste Aufgabe beginnt oben, das Brett ist ganz zu sehen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await starteImBrowser(page);
  await expect.poll(() => page.evaluate(schreibeStand, STAND)).toBe(true);
  await page.reload();
  await page.goto("/app/#abenteuer");
  await ladeAbenteuerpaket(page);
  await page.getByRole("button", { name: "Weitermachen" }).click();
  const runde = page.getByTestId("trainerrunde");
  await expect(runde).toContainText("Aufgabe 1 von 3", { timeout: 20000 });
  await page.getByRole("button", { name: "Ich komme nicht drauf" }).click();
  const weiter = page.getByRole("button", { name: "Weiter", exact: true });
  await expect(weiter).toBeVisible({ timeout: 10000 });
  // Wer den Hinweis zu Ende liest, hat die Seite nach unten gerollt.
  await page.evaluate(() => {
    document.body.style.minHeight = "1200px";
    window.scrollTo(0, 60);
  });
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await weiter.dispatchEvent("click");
  await expect(runde).toContainText("Aufgabe 2 von 3");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("Aufgabenrunde: nach dem Neuladen weiter bei der offenen Aufgabe (R5)", async ({ page }) => {
  await starteImBrowser(page);
  await expect.poll(() => page.evaluate(schreibeStand, STAND)).toBe(true);
  await page.reload();
  await page.goto("/app/#abenteuer");
  await ladeAbenteuerpaket(page);
  await expect(page.getByText("Deine Aufgabenrunde läuft noch.")).toBeVisible({ timeout: 30000 });
  await page.getByRole("button", { name: "Weitermachen" }).click();
  await expect(page.getByTestId("trainerrunde")).toContainText("Aufgabe 1 von 3", {
    timeout: 20000,
  });
  await page.getByRole("button", { name: "Ich komme nicht drauf" }).click();
  // Ohne „Nicht ganz“ und ohne Notation: Die Pfeile zeigen die Lösung (R4).
  const meldung = page.getByTestId("abenteuer-raetselmeldung");
  await expect(meldung).toContainText("Folge den grünen Pfeilen");
  await expect(meldung).not.toContainText("Nicht ganz");
  await expect(page.getByRole("button", { name: "Weiter", exact: true })).toBeVisible();
  await page.reload();
  await page.goto("/app/#abenteuer");
  // Das Paket liegt jetzt im Speicher; je nach Stand öffnet die Welt ohne „Laden“.
  const laden = page.getByTestId("abenteuer-laden");
  const laeuft = page.getByText("Deine Aufgabenrunde läuft noch.");
  await expect(laden.or(laeuft)).toBeVisible({ timeout: 30000 });
  if (await laden.isVisible()) await ladeAbenteuerpaket(page, laden);
  await expect(laeuft).toBeVisible({ timeout: 30000 });
  await page.getByRole("button", { name: "Weitermachen" }).click();
  await expect(page.getByTestId("trainerrunde")).toContainText("Aufgabe 2 von 3", {
    timeout: 20000,
  });
});

test("Testhilfe: „Bestehen“ beendet die Runde von Sam als bestanden", async ({ page }) => {
  await starteImBrowser(page);
  await expect.poll(() => page.evaluate(schreibeStand, STAND)).toBe(true);
  await page.reload();
  await page.goto("/app/#abenteuer");
  await ladeAbenteuerpaket(page);
  await expect(page.getByText("Deine Aufgabenrunde läuft noch.")).toBeVisible({ timeout: 30000 });
  await page.getByRole("button", { name: "Weitermachen" }).click();
  await expect(page.getByTestId("trainerrunde")).toContainText("Aufgabe 1 von 3", {
    timeout: 20000,
  });
  await page.getByTestId("abenteuer-test-bestehen").click();
  await expect(page.getByTestId("abenteuer-aufgaben-ende")).toContainText("3 von 3");
  await page.getByTestId("abenteuer-aufgaben-zurueck").click();
  const ergebnis = page.getByTestId("abenteuer-rundenergebnis");
  await expect(ergebnis).toBeVisible({ timeout: 30000 });
  await expect(ergebnis).toContainText("3 von 3 Punkten");
  await expect(page.getByTestId("abenteuer-runde-nochmal")).toHaveCount(0);
});

test("Erinnerung New York 1857: Zugerraten der Partie Paulsen gegen Morphy", async ({ page }) => {
  const stand = {
    ...STAND,
    position: { karte: "cedarCreek.archiv", x: 2, y: 5, richtung: "oben" },
    laufendeAufgaben: {
      ...STAND.laufendeAufgaben,
      kennung: "cedarCreek.erinnerungNewYork#e2e",
      runde: "cedarCreek.erinnerungNewYork",
      steller: "figur.okafor.name",
      buchuebungen: [],
      themen: [],
      anzahl: 1,
      erinnerung: { partie: "klassik-paulsen-morphy", abZug: 13, seite: "black" },
    },
  };
  await starteImBrowser(page);
  await expect.poll(() => page.evaluate(schreibeStand, stand)).toBe(true);
  await page.reload();
  await page.goto("/app/#abenteuer");
  await ladeAbenteuerpaket(page);
  await expect(page.getByText("Deine Aufgabenrunde läuft noch.")).toBeVisible({ timeout: 30000 });
  await page.getByRole("button", { name: "Weitermachen" }).click();
  await expect(page.getByTestId("abenteuer-aufgaben")).toBeVisible();
  await expect(page.locator(".trainer-auftrag")).toContainText("Paulsen", { timeout: 20000 });
  await expect(page.locator(".trainer-auftrag")).toContainText("Schwarz");
  // Zugliste lesbar: Sie stand cremefarben auf Weiß (25.12.2026), hell wie dunkel.
  for (const farbe of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: farbe });
    const leiste = page.getByTestId("zugerraten-navigation");
    expect(await leiste.evaluate(kontrast)).toBeGreaterThan(4.5);
  }
});

test("Aufgabenrunde auf Englisch neu geladen: Texte und Rivalin stimmen ohne die Welt", async ({
  page,
}) => {
  await starteImBrowser(page, { weitermachen: true });
  const stand = {
    ...STAND,
    laufendeAufgaben: { ...STAND.laufendeAufgaben, steller: "figur.victor.name" },
    dialogvariablen: { ...EINLEITUNG_GESEHEN, rivalin: true },
  };
  await expect.poll(() => page.evaluate(schreibeStand, stand)).toBe(true);
  await page.evaluate(() => window.localStorage.setItem("svga.sprache", "en"));
  await page.reload();
  await page.goto("/app/#abenteuer");
  await ladeAbenteuerpaket(page);
  await page.getByRole("button", { name: "Keep going" }).click();
  const kopf = page.getByTestId("abenteuer-huelle-kopf");
  await expect(kopf).toContainText("Victoria Hale", { timeout: 20000 });
  await expect(kopf).toContainText("Attic");
  // „Neue Version“ lädt die Seite mitten in der Runde neu; die Welt war dann noch nicht offen.
  await page.reload();
  await expect(page.getByTestId("trainerrunde")).toBeVisible({ timeout: 20000 });
  await expect(kopf).toContainText("Victoria Hale");
  await expect(kopf).toContainText("Attic");
});
