/**
 * Ansprechprobe des Spieler-Durchlaufs: auf einer Karte jede Figur und jeden Auslöser mit Dialog
 * (auch Gegenstände)
 * aufsuchen und nachsehen, ob der Aktionsknopf erscheint. Gespielt mit dem Finger wie im
 * Durchlauf (laufen.ts), ab einem simulierten Stand (aktstand.cjs, simstand.ts).
 *
 * Warum: Der Durchlauf meldete im Musikhaus von Port Delacroix vier Figuren ohne Aktionsknopf
 * (19.11.2026) und kam nie wieder dorthin; ein ganzer Lauf bis zu dieser Stelle dauert Stunden.
 * Die Probe prüft eine Karte in einer Minute.
 * Aufruf (nach npm run build):
 *   PROBE_STAND=/tmp/akt4.json PROBE_KARTE=portDelacroix.musikhaus \
 *   PROBE_VARIABLEN='{"musikhausOffen":true}' CHROMIUM_PFAD=… \
 *   npx playwright test --config playwright.durchlauf.config.ts ansprechprobe
 * Nur einzelne Dinge: PROBE_DING=ward,kit (etwa mit PROBE_STUNDE=18 in Summit City), auch
 * Übergänge ohne Dialog (PROBE_DING=dinerTuer: geht hin und drückt in den Durchgang). Führt ein
 * Ding von der Karte fort (Gondel, Tür), bleiben die übrigen ungeprüft und werden so gemeldet.
 * Bots herausfordern: PROBE_HERAUSFORDERN=1 wählt bei jeder Figur `bot…` „Spielen wir.“ und
 * prüft, dass Partie oder Vorwahl erscheint und sich die Partie wieder verlassen lässt
 * (herausforderung.ts; Spieler-Durchlauf 2.12.2026, Nachlauf 3.12.2026).
 * Ergebnis: eine Zeile je Ding im Testbericht; der Test scheitert, wenn ein Ding ohne Knopf bleibt.
 * Abhängigkeiten: probe.ts, welt.ts, laufen.ts, eingabe.ts, lage.ts, herausforderung.ts.
 */
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { tippe, type Lauf } from "./eingabe";
import { fordereHeraus, verlassePartie } from "./herausforderung";
import { geheDurch } from "./durchgang";
import { geheAn } from "./laufen";
import { liesLage, liesStand } from "./lage";
import { KARTE, PROBE_MS, schliesseDialog, STAND, starteProbe, zurueckAufKarte } from "./probe";
import { kartenwissen, type Ding } from "./welt";

/**
 * Übergänge zuletzt: Ein Übergang mit Dialog (Deich in Port Delacroix) schickt den Helden nach der
 * letzten Antwort auf eine andere Karte; davor geprüft, ließ das alle übrigen Dinge mit „keinWeg“
 * scheitern (Ansprechprobe der geänderten Karten, 24.11.2026).
 */
function reihenfolge(dinge: readonly Ding[]): Ding[] {
  const zuletzt = (d: Ding) => (d.regel?.art === "uebergang" ? 1 : 0);
  return [...dinge].sort((a, b) => zuletzt(a) - zuletzt(b));
}

/** Nur diese Dinge (Komma-Liste, PROBE_DING), leer: alle mit Dialog. */
const NUR = new Set((process.env.PROBE_DING ?? "").split(",").filter(Boolean));
/** Bots herausfordern statt den Dialog nur durchzutippen (PROBE_HERAUSFORDERN=1). */
const HERAUSFORDERN = process.env.PROBE_HERAUSFORDERN === "1";

/**
 * Nach dem Aktionsknopf: Dialog durchtippen, bei einem Bot im Modus HERAUSFORDERN die Partie
 * anbieten lassen. Ausgabe: erste Zeile oder Ergebnis der Herausforderung, dazu ob die Probe
 * neu auf die Karte muss (Partie offen) und ob es ein Fund ist.
 */
async function nachAktion(
  lauf: Lauf,
  ding: Ding,
): Promise<{ text: string; neu: boolean; fund: boolean }> {
  if (!HERAUSFORDERN || !ding.name.startsWith("bot")) {
    return { text: await schliesseDialog(lauf), neu: false, fund: false };
  }
  const ergebnis = await fordereHeraus(lauf);
  const gestartet = ergebnis === "partie" || ergebnis === "vorwahl";
  if (!gestartet) return { text: `Herausforderung: ${ergebnis}`, neu: true, fund: true };
  // Die Partie auch wieder verlassen (aufgeben, „Weiter“, Nachgespräch) bis zurück in die Welt.
  const zurueck = await verlassePartie(lauf);
  const text = `Herausforderung: ${ergebnis}, verlassen: ${zurueck}`;
  return { text, neu: true, fund: zurueck !== "welt" };
}

test("Ansprechprobe einer Karte", async () => {
  test.skip(!STAND || !KARTE, "nur mit PROBE_STAND und PROBE_KARTE");
  test.setTimeout(PROBE_MS);
  const { lauf, daten, ordner, browser, stand } = await starteProbe("ansprechprobe");
  const seite = lauf.seite;
  const wissen = kartenwissen(daten, KARTE, await liesStand(seite));
  const ohne: string[] = [];
  const start = await liesLage(seite);
  const stunde = await seite.locator("[data-stunde]").first().getAttribute("data-stunde");
  console.log(`Start auf ${start.kachel}, Karte aufgebaut um ${stunde ?? "?"} Uhr`);
  for (const ding of reihenfolge(wissen.dinge)) {
    // Auch Gegenstände mit Dialog (Pizzakarton im Wohnzimmer, Erstspieler-Durchgang 20.11.2026).
    // Ausdrücklich genannte Dinge immer, auch Übergänge ohne Dialog: So prüft die Probe eine Tür,
    // die der Durchlauf als „reagiert nicht“ meldete (Diner-Tür Maple Falls, 27.11.2026).
    const genannt = NUR.has(ding.name);
    if (!ding.figur && !ding.regel?.dialog && !genannt) continue;
    if (NUR.size > 0 && !genannt) continue;
    // Ein Übergang mit Dialog hat keinen Aktionsknopf: Er fragt, wenn man in den Durchgang geht
    // (Glasbrücke „weiterSilicon“). Eine Reise zählt wie ein geöffnetes Fenster.
    const uebergang = ding.regel?.art === "uebergang";
    const gang = uebergang ? await geheDurch(lauf, wissen, ding.name) : null;
    const ergebnis =
      gang === null
        ? await geheAn(lauf, wissen, ding.felder, ding.name)
        : gang === "karte" || gang === "versetzt"
          ? "fenster"
          : gang;
    let text = "";
    let neu = false;
    if (ergebnis === "aktion") {
      await tippe(lauf, seite.getByTestId("abenteuer-aktion"), "Aktionsknopf");
      // Zuwendung der Figur (zuwendungsschicht.ts, data-zuwendung), etwa „botHerrWolff=oben“.
      const zuwendung = await seite.locator("canvas").first().getAttribute("data-zuwendung");
      console.log(`  Zuwendung nach dem Aktionsknopf: ${zuwendung ?? "keine"}`);
      const nach = await nachAktion(lauf, ding);
      text = nach.text;
      neu = nach.neu;
      if (nach.fund) {
        ohne.push(`${ding.name}: ${text}`);
        await seite.screenshot({ path: join(ordner, `${ding.name}.png`) });
      }
    } else if (ergebnis === "fenster") {
      // Beim Betreten ausgelöst (Haustür am Abend): schließen, sonst bleibt der Rest der Karte zu.
      text = await schliesseDialog(lauf);
    } else {
      ohne.push(`${ding.name}: ${ergebnis}`);
      await seite.screenshot({ path: join(ordner, `${ding.name}.png`) });
    }
    // Wohin der Gang führte: Bei einem Übergang belegt erst die neue Karte, dass er auslöste.
    const nachher = (await liesStand(seite)).position;
    const ziel = nachher.karte === KARTE ? "" : ` → ${nachher.karte} ${nachher.x},${nachher.y}`;
    console.log(`${KARTE}.${ding.name} ${JSON.stringify(ding.felder)}: ${ergebnis}${ziel} ${text}`);
    // Nach einer Reise (Dialog am Übergang) zurück auf die Karte der Probe.
    // Nach einer Herausforderung (Partie oder Vorwahl offen) ebenso.
    if (nachher.karte !== KARTE || neu) await zurueckAufKarte(seite, stand);
  }
  console.log(`Bilder und Protokoll: ${ordner}`);
  await browser.close();
  expect(ohne).toEqual([]);
});
