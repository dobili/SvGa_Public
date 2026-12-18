/**
 * Paket des Schach-Abenteuers in den Oberflächentests laden, mit einer Frist für alle Tests.
 *
 * Warum: Mit echter Grafik (app/inhalte-privat/quelle) dauerte das Laden lokal länger als die
 * verstreuten Fristen von 30 s und die 60 s je Test (Messung „zugang“, 15.11.2026). Jetzt gilt
 * eine Frist an einer Stelle (ABENTEUER_PAKET_FRIST_MS, Vorgabe 180 s), und der Test bekommt sie
 * zusätzlich zu seiner eigenen Zeit, damit langsame Rechner nicht an der Gesamtzeit scheitern.
 * Maia lädt in den Oberflächentests nicht im Hintergrund nach (Auftrag 20.11.2026: der Job
 * „Chromium, Abenteuer“ brauchte damit 26 statt etwa 11 Minuten); abenteuer-hintergrund.spec.ts
 * prüft das Nachladen gezielt mit `mitMaia`.
 * Abhängigkeiten: Playwright, anbindung/maiapflicht.ts (Name des Testschalters).
 */
import { expect, test, type Locator, type Page } from "@playwright/test";

/** Vorgabe: so lange darf das Grundpaket laden. */
const VORGABE_MS = 180_000;
/** So lange wartet der Test höchstens darauf, dass das Laden sichtbar beginnt. */
const BEGINN_MS = 2000;

/** Frist für das Laden des Grundpakets (Umgebungsvariable ABENTEUER_PAKET_FRIST_MS). */
export const PAKET_FRIST_MS = Number(process.env.ABENTEUER_PAKET_FRIST_MS ?? VORGABE_MS);

/** Wie TESTSCHALTER_OHNE_MAIA in anbindung/maiapflicht.ts (die Tests binden die App nicht ein). */
const TESTSCHALTER_OHNE_MAIA = "__abenteuerOhneMaia";

/**
 * Schaltet das Nachladen von Maia im Hintergrund für alle Seiten des Tests ab, auch nach Neuladen
 * und in weiteren Tabs (addInitScript am Kontext), und sofort in der offenen Seite. Das echte
 * Spiel lädt Maia immer; ohne Maia spielt der Bot wie vor dem Ende des Ladens.
 */
export async function ohneMaiaImHintergrund(
  seite: Page,
  { mitHauptmenue = false }: { readonly mitHauptmenue?: boolean } = {},
): Promise<void> {
  const setze = (name: string) => Reflect.set(window, name, true);
  await seite.context().addInitScript(setze, TESTSCHALTER_OHNE_MAIA);
  await seite.evaluate(setze, TESTSCHALTER_OHNE_MAIA);
  // Wer Maia abschaltet, testet das Spiel, nicht den Einstieg (Hauptmenü, 27.11.2026).
  if (!mitHauptmenue) await ohneHauptmenue(seite);
}

/** Wie TESTSCHALTER_OHNE_HAUPTMENUE in anbindung/spielsitzung.ts. */
const TESTSCHALTER_OHNE_HAUPTMENUE = "__abenteuerOhneHauptmenue";

/**
 * Ein vorhandener Spielstand führt gleich in die Welt, ohne Startbild und Hauptmenü (seit
 * 27.11.2026), für alle Seiten des Tests, auch nach Neuladen. Ein schon laufendes Startbild wird
 * weggetippt. Die meisten Tests prüfen das Spiel, nicht den Einstieg; abenteuer-hauptmenue.spec.ts
 * prüft den Einstieg ohne diesen Schalter.
 */
export async function ohneHauptmenue(seite: Page): Promise<void> {
  const setze = (name: string) => {
    Reflect.set(window, name, true);
    document.querySelector<HTMLElement>("[data-testid='abenteuer-startbild']")?.click();
  };
  await seite.context().addInitScript(setze, TESTSCHALTER_OHNE_HAUPTMENUE);
  await seite.evaluate(setze, TESTSCHALTER_OHNE_HAUPTMENUE);
}

/** Wie TESTSCHALTER_RIVALIN in anbindung/rivalzufall.ts. */
const TESTSCHALTER_RIVALIN = "__abenteuerRivalin";

/**
 * Legt den Rivalen eines neuen Spiels fest, statt ihn auszulosen (seit 28.11.2026): true heißt
 * Rivalin Victoria, false Rivale Victor; für alle Seiten des Tests, auch nach Neuladen. Die Tests
 * sollen nicht vom Zufall abhängen.
 */
export async function mitRivale(seite: Page, rivalin: boolean): Promise<void> {
  const setze = ([name, wert]: readonly [string, boolean]) => Reflect.set(window, name, wert);
  await seite.context().addInitScript(setze, [TESTSCHALTER_RIVALIN, rivalin] as const);
  await seite.evaluate(setze, [TESTSCHALTER_RIVALIN, rivalin] as const);
}

/** Wie MERKER_AUTORGERAET und MERKER_TESTKNOEPFE in autor/autorgeraet.ts, mit Vorsilbe „svga.“. */
const MERKER_GERAET_UND_SCHALTER: readonly (readonly [string, string])[] = [
  ["svga.autorgeraet", "ja"],
  ["svga.testknoepfe", "an"],
];

/**
 * Gibt sich als Gerät des Autors aus (als hätte es die Aufgabenseite geöffnet) und schaltet dort
 * „Testknöpfe im Spiel“ ein, damit das Spiel seine Testleiste zeigt (abenteuer/anbindung/testende.ts;
 * seit 18.12.2026 ist der Schalter sonst aus, Befund B1). Gilt für alle Seiten des Tests, auch nach
 * Neuladen.
 */
export async function alsAutorgeraet(seite: Page): Promise<void> {
  const setze = (paare: readonly (readonly [string, string])[]) => {
    for (const [name, wert] of paare) window.localStorage.setItem(name, wert);
  };
  await seite.context().addInitScript(setze, MERKER_GERAET_UND_SCHALTER);
  await seite.evaluate(setze, MERKER_GERAET_UND_SCHALTER);
}

/**
 * Tippt „Spiel herunterladen“ und wartet, bis das Laden vorbei ist (der Fortschrittsbalken ist
 * weg: danach erscheint „Spielen“, die Welt oder eine Fehlermeldung, je nach Test). Verlängert
 * die Zeit des Tests um die Paketfrist. Eingabe: Seite und optional der Knopf (Vorgabe: der
 * Knopf „abenteuer-laden“). Das Gerät gilt als Gerät des Autors (alsAutorgeraet, für die
 * Testleiste). Ohne `mitMaia` lädt Maia nicht im Hintergrund (ohneMaiaImHintergrund);
 * mit `mitMaia` wie im echten Spiel, und der Test wartet auch darauf. Ohne `mitHauptmenue` führt
 * ein vorhandener Spielstand gleich in die Welt (ohneHauptmenue). Der Rivale eines neuen Spiels ist
 * Victor (mitRivale), damit kein Test vom Zufall abhängt.
 */
export async function ladeAbenteuerpaket(
  seite: Page,
  knopf?: Locator,
  {
    mitMaia = false,
    mitHauptmenue = false,
  }: { readonly mitMaia?: boolean; readonly mitHauptmenue?: boolean } = {},
): Promise<void> {
  test.info().setTimeout(test.info().timeout + PAKET_FRIST_MS);
  if (!mitMaia) await ohneMaiaImHintergrund(seite, { mitHauptmenue });
  else if (!mitHauptmenue) await ohneHauptmenue(seite);
  await alsAutorgeraet(seite);
  // Ein neues Spiel hat in den Tests Rivale Victor, außer ein Test wählt mitRivale(seite, true).
  await mitRivale(seite, false);
  const laden = knopf ?? seite.getByTestId("abenteuer-laden");
  if (!mitHauptmenue) await startbildWeg(seite, laden);
  await laden.click();
  const balken = seite.locator(".abenteuer-fortschritt");
  // Aus dem Cache kann das Laden schon vorbei sein, bevor der Balken zu sehen ist.
  await balken.waitFor({ state: "visible", timeout: BEGINN_MS }).catch(() => undefined);
  await expect(balken).toHaveCount(0, { timeout: PAKET_FRIST_MS });
  await warteAufHintergrund(seite);
}

/**
 * Wartet, bis die Spielansicht steht, und tippt ein Startbild weg, falls es läuft. Danach ist
 * `ziel` (etwa „Spiel herunterladen“) frei.
 * Warum (CI 4. und 5.12.2026, Patels Kiosk, Musikhaus, Aufgabenrunde, Stellungsduell, Sprüche und
 * Maia im Hintergrund, Chromium und WebKit): Die Tests öffnen „#abenteuer“ und setzen den Schalter
 * ohneHauptmenue erst danach. Die Ansicht (AbenteuerAnsicht.tsx) entscheidet beim ersten Rendern,
 * ob das Startbild läuft; das Rendern begann oft schon vor dem Schalter, der fertige Baum stand
 * aber erst danach im DOM. Die frühere Fassung zählte die Startbilder zu
 * früh, sah keins, und das Startbild erschien erst danach über „Spiel herunterladen“, bis der Test
 * nach vier Minuten abbrach. Lokal nachgestellt mit sechsfach gedrosselter CPU und 150 ms Abstand
 * zwischen Adresse und Schalter (4 von 8 Läufen). Startbild und Startkarte gehören zur selben
 * Ansicht: Ist `ziel` sichtbar, steht auch ein fälliges Startbild schon da. Ein Tipp beendet es
 * (Startbild.tsx, beiEnde); wiederholt wird nur, falls ein Tipp ins Leere ging, weil das Bild
 * gerade verschwand.
 * Eingaben: Seite und der Knopf, der danach getippt wird. Ausgabe: keine.
 */
export async function startbildWeg(seite: Page, ziel: Locator): Promise<void> {
  await expect(ziel).toBeVisible({ timeout: ANSICHT_MS });
  const startbild = seite.getByTestId("abenteuer-startbild");
  await expect(async () => {
    if ((await startbild.count()) > 0) await startbild.click({ timeout: TIPP_MS });
    await expect(startbild).toHaveCount(0, { timeout: TIPP_MS });
  }).toPass({ timeout: ANSICHT_MS });
}

/** So lange darf die Spielansicht brauchen, bis ihr erster Knopf steht (Muster der Tests: 30 s). */
const ANSICHT_MS = 30_000;
/** Frist für einen Tipp auf das Startbild und sein Verschwinden. */
const TIPP_MS = 2000;

/**
 * Wartet, bis Geräusche, Großbilder und (falls nicht abgeschaltet) Maia im Hintergrund geladen sind (paket/aktton.ts schreibt
 * den Stand an das Wurzelelement). Warum (WebKit-Läufe vom 20.11.2026): Seit Maia nach dem Start im
 * Hintergrund lädt, liefen in jedem Test 92 MB Laden, Prüfsumme und Cache-Schreiben mit. Wer dann
 * neu lud, brach offene Cache-Vorgänge ab; WebKit meldet das als „Cache API operation failed: Context
 * is stopped“ der alten Seite, und das Spiel lief zäh. Die Tests prüfen das Spiel, nicht das
 * Nachladen; wie vor der Änderung beginnen sie erst, wenn alles da ist.
 * Sonderfall: Ohne Netz zu Maia endet das Laden mit „unvollstaendig“; auch das ist ein Ende.
 */
export async function warteAufHintergrund(seite: Page): Promise<void> {
  await expect
    .poll(() => seite.evaluate(() => document.documentElement.dataset.abenteuerTon ?? ""), {
      timeout: PAKET_FRIST_MS,
    })
    .toMatch(/^(vollstaendig|unvollstaendig)$/);
}
