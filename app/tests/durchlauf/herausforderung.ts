/**
 * Herausforderung eines Bots in der Ansprechprobe (PROBE_HERAUSFORDERN=1): den Dialog eines
 * Herausforderers bis zum Angebot durchtippen, „Spielen wir.“ wählen und nachsehen, ob die Partie
 * oder ihre Vorwahl (Bedenkzeit, Farbe: Deckwahl.tsx) erscheint.
 *
 * Warum: Die Bots der Schach-App stehen seit dem 1.12.2026 in der Welt
 * (docs/spiel/33_Botbegegnungen.md). Nach dem Kartenumbau (Natur, Felswände, Geländer) soll eine
 * Probe zeigen, dass jeder Bot nicht nur ansprechbar, sondern auch herausforderbar ist; der
 * Spieler-Durchlauf folgt den Quests und besucht die Bots nicht (Spieler-Durchlauf, 2.12.2026).
 * Eingabe: der Finger der Probe (Lauf), nach dem Antippen des Aktionsknopfs.
 * Ausgabe: "partie" (Brett offen), "vorwahl" (Bedenkzeit und Farbe), "keinAngebot" (Dialog ging
 * zu Ende ohne „Spielen wir.“), "keinStart" (gewählt, aber nichts erschien).
 * Beispiel: Tom vor der Schule in Maple Falls (`botTom`) → "vorwahl".
 * Danach verlässt `verlassePartie` die Partie wie ein Spieler (Vorwahl „Los“, „Aufgeben“, „Weiter“,
 * Nachgespräch) und meldet, ob die Welt mit Steuerkreuz zurückkommt (Nachlauf 3.12.2026: „Partie
 * lässt sich verlassen“ gehört zur Botprobe).
 * Abhängigkeiten: lage.ts, eingabe.ts.
 */
import type { Locator } from "@playwright/test";
import type { Lauf } from "./eingabe";
import { liesLage } from "./lage";

/** Antwort, mit der jeder Herausforderer die Partie anbietet (herausforderer-*.ink). */
const ANGEBOT = "„Spielen wir.“";
/** So lange tippt die Probe durch den Dialog (ms). */
const DIALOG_FRIST_MS = 20_000;
/** So lange wartet sie nach der Wahl auf Brett oder Vorwahl (ms). */
const START_FRIST_MS = 10_000;
/** So lange darf das Verlassen der Partie bis zurück in die Welt dauern (ms). */
const VERLASSEN_FRIST_MS = 40_000;
/** Pause zwischen zwei Tipps (ms). */
const TAKT_MS = 250;

/** Was nach „Spielen wir.“ zu sehen ist (siehe Dateikopf). */
export type Herausforderung = "partie" | "vorwahl" | "keinAngebot" | "keinStart";

/** Wartet nach der Wahl auf Brett oder Vorwahl. */
async function warteAufStart(lauf: Lauf): Promise<Herausforderung> {
  const vorwahl = lauf.seite.getByTestId("abenteuer-deckwahl");
  const ende = Date.now() + START_FRIST_MS;
  while (Date.now() < ende) {
    if ((await liesLage(lauf.seite)).bild === "partie") return "partie";
    if (await vorwahl.isVisible().catch(() => false)) return "vorwahl";
    await lauf.seite.waitForTimeout(TAKT_MS);
  }
  return "keinStart";
}

/**
 * Tippt den offenen Dialog bis zum Angebot durch (sonst „Weiter“ als letzter Knopf) und wählt
 * „Spielen wir.“. Ausgabe siehe Dateikopf.
 */
export async function fordereHeraus(lauf: Lauf): Promise<Herausforderung> {
  const dialog = lauf.seite.getByTestId("abenteuer-dialog");
  await dialog
    .first()
    .waitFor({ state: "visible", timeout: 3000 })
    .catch(() => undefined);
  const ende = Date.now() + DIALOG_FRIST_MS;
  while (Date.now() < ende) {
    const lage = await liesLage(lauf.seite);
    if (!lage.dialog && lage.bild === "welt") return "keinAngebot";
    const angebot = dialog.getByRole("button", { name: ANGEBOT });
    if (await angebot.isVisible().catch(() => false)) {
      await angebot.click({ timeout: 2000 });
      return warteAufStart(lauf);
    }
    const knopf = dialog.getByRole("button").last();
    await knopf.click({ timeout: 2000 }).catch(() => lauf.seite.mouse.click(1, 1));
    await lauf.seite.waitForTimeout(TAKT_MS);
  }
  return "keinAngebot";
}

/** Nach dem Verlassen: zurück in der Welt mit Steuerkreuz, oder hängen geblieben. */
export type Verlassen = "welt" | "haengt";

/** Der erste sichtbare und freie Knopf der Liste, sonst null. */
async function ersterFreier(knoepfe: readonly Locator[]): Promise<Locator | null> {
  for (const knopf of knoepfe) {
    const da = await knopf.isVisible().catch(() => false);
    if (da && (await knopf.isEnabled().catch(() => false))) return knopf;
  }
  return null;
}

/**
 * Verlässt die eben gestartete Herausforderung wie ein Spieler: in der Vorwahl „Los“, in der
 * Partie „Aufgeben“ und „Ja, aufgeben“, danach „Weiter“ und die Dialoge bis zurück in die Welt.
 * Ausgabe: "welt" (Karte mit Steuerkreuz, kein Dialog), "haengt" (Frist abgelaufen).
 * Sonderfall: Vor der Partie eine Erzählung (Sonderformen) wird mit „Weiter“ übersprungen.
 */
export async function verlassePartie(lauf: Lauf): Promise<Verlassen> {
  const seite = lauf.seite;
  const knoepfe = [
    seite.getByTestId("abenteuer-deck-los"),
    seite.getByTestId("abenteuer-erzaehlung-weiter"),
    seite.getByRole("button", { name: "Ja, aufgeben" }),
    seite.getByTestId("abenteuer-partie-aufgeben"),
    seite.getByTestId("partie-zurueck-zur-stadt"),
    seite.getByTestId("abenteuer-dialog").getByRole("button").last(),
    seite.getByRole("button", { name: /^(Weiter|Schließen|Fertig)$/ }).first(),
  ];
  const ende = Date.now() + VERLASSEN_FRIST_MS;
  while (Date.now() < ende) {
    const lage = await liesLage(seite);
    if (lage.bild === "welt" && !lage.dialog && lage.kreuz) return "welt";
    const knopf = await ersterFreier(knoepfe);
    if (knopf) await knopf.click({ timeout: 2000 }).catch(() => undefined);
    await seite.waitForTimeout(TAKT_MS);
  }
  return "haengt";
}
