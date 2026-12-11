/**
 * Schnellreise des Spieler-Durchlaufs mit der Monatskarte (oberwelt/Reisen.tsx): Liegt das Ziel in
 * einer schon besuchten anderen Stadt und ist der Fußweg lang, tippt der Spieler „Reisen“ und
 * wählt die Stadt, statt alle Wege zu laufen.
 *
 * Warum: Nach dem Abspann pendelte der Durchlauf für eine Nebenquest in Silicon Bay zwischen Park,
 * Zedernpfad und dem Bus in Cedar Creek (Auftrag Spielende, 11.12.2026). Ein Mensch nimmt hier die
 * Monatskarte; ohne sie blieben die fernen Orte nach dem Abspann ungespielt.
 * Abhängigkeiten: eingabe.ts, lage.ts, welt.ts.
 * Beispiel: in Maple Falls mit Ziel siliconBay.kellerclub, Silicon Bay besucht, 9 Ausgänge zu Fuß →
 * reiseort(...) = "siliconBay", reise(...) tippt „Reisen“, dann „Silicon Bay“.
 */
import type { Abenteuerstand } from "../../src/abenteuer/schnittstelle/spielstand";
import { tippe, type Lauf } from "./eingabe";
import { liesStand } from "./lage";
import { findeKarte, type Spieldaten } from "./welt";

/** Ab so vielen Ausgängen zu Fuß nimmt der Spieler lieber die Monatskarte. */
export const REISE_AB_AUSGAENGEN = 4;
/** So lange wartet der Spieler nach der Wahl auf die neue Stadt (ms). */
const ANKUNFT_FRIST_MS = 30_000;
const TAKT_MS = 200;
/** Reisen, die das Fenster nicht anbot (Ort fehlt in der Liste): nicht noch einmal versuchen. */
const nichtAngeboten = new Set<string>();

/**
 * Die Stadt, in die der Spieler reist, oder null (zu Fuß weiter).
 * Eingaben: Spieldaten, Stand, Zielkarte, Zahl der Ausgänge zu Fuß (null: kein Fußweg bekannt).
 * Sonderfälle: Ziel auf einem Weg (keine Stadt), in der aktuellen Stadt oder noch nie besucht →
 * null, wie im Spiel (regeln in oberwelt/reiseziele.ts).
 */
export function reiseort(
  daten: Spieldaten,
  stand: Abenteuerstand,
  zielkarte: string,
  ausgaenge: number | null,
): string | null {
  const ziel = findeKarte(daten, zielkarte)?.ort;
  const hier = findeKarte(daten, stand.position.karte)?.ort;
  if (!ziel || !hier || ziel.kennung === hier.kennung) return null;
  if ((ziel.art ?? "stadt") !== "stadt" || !stand.besuchteOrte.includes(ziel.kennung)) return null;
  if (ausgaenge !== null && ausgaenge < REISE_AB_AUSGAENGEN) return null;
  if (nichtAngeboten.has(`${hier.kennung}>${ziel.kennung}`)) return null;
  return ziel.kennung;
}

/**
 * Reist mit der Monatskarte in die Stadt `ort`. Ausgabe: true, wenn der Held danach in ihr steht.
 * Sonderfälle: ohne Knopf „Reisen“ (keine Monatskarte, drinnen) false; fehlt die Stadt im Fenster,
 * schließt der Spieler es mit „Doch nicht“ und merkt sich das.
 */
export async function reise(lauf: Lauf, daten: Spieldaten, ort: string): Promise<boolean> {
  const seite = lauf.seite;
  const vorher = await liesStand(seite);
  // Schon in der Stadt (Reiseplan beginnt dort): das Fenster bietet sie nicht an, nichts zu tun.
  if (findeKarte(daten, vorher.position.karte)?.ort.kennung === ort) return true;
  if (!(await tippe(lauf, seite.getByTestId("abenteuer-reisenknopf"), "Reisen"))) return false;
  const fenster = seite.getByTestId("abenteuer-reisen");
  await fenster.waitFor({ timeout: 5000 }).catch(() => undefined);
  const eintrag = daten.orte.find((o) => o.kennung === ort);
  const name = eintrag ? (daten.texte[eintrag.name] ?? eintrag.name) : ort;
  const knopf = fenster.getByRole("button", { name, exact: true });
  if (!(await tippe(lauf, knopf, `Reiseziel ${name}`))) {
    const hier = findeKarte(daten, vorher.position.karte)?.ort.kennung ?? "";
    nichtAngeboten.add(`${hier}>${ort}`);
    lauf.messung.log(`Reisen: ${name} nicht im Fenster, zu Fuß weiter`);
    await tippe(
      lauf,
      fenster.getByRole("button", { name: daten.texte["reisen.zurueck"] }),
      "Zurück",
    );
    return false;
  }
  lauf.messung.log(`Reise mit der Monatskarte nach ${ort}`);
  const beginn = Date.now();
  while (Date.now() - beginn < ANKUNFT_FRIST_MS) {
    const jetzt = await liesStand(seite).catch(() => null);
    if (jetzt && findeKarte(daten, jetzt.position.karte)?.ort.kennung === ort) return true;
    await seite.waitForTimeout(TAKT_MS);
  }
  lauf.messung.fund(
    "reise",
    `Reise nach ${ort}: nach ${ANKUNFT_FRIST_MS / 1000} s nicht angekommen`,
  );
  return false;
}

/**
 * Reiseplan für Rundgänge (DURCHLAUF_REISEPLAN=portDelacroix,desertSprings mit
 * DURCHLAUF_REISE_MINUTEN): Der Spieler reist der Reihe nach in jede Stadt und sieht sich dort
 * eine Weile um. Warum: Nach dem Abspann führen die Nebenquests nicht in jede ferne Stadt.
 * Beispiel: Plan [A, B], 8 Minuten → faellig() gibt A sofort, B nach 8 Minuten, danach null.
 */
export class Reiseplan {
  private naechste = 0;
  private faelligAb = 0;
  constructor(
    private readonly orte: readonly string[],
    private readonly abstandMs: number,
    private readonly uhr: () => number = Date.now,
  ) {}

  /** Die Stadt, in die der Spieler jetzt reisen soll, oder null. */
  faellig(): string | null {
    const ort = this.orte[this.naechste];
    if (ort === undefined || this.uhr() < this.faelligAb) return null;
    this.naechste += 1;
    this.faelligAb = this.uhr() + this.abstandMs;
    return ort;
  }

  /** Die Reise ging nicht (drinnen, Fenster zu): dieselbe Stadt nach `spaeterMs` noch einmal. */
  nochmal(spaeterMs: number): void {
    this.naechste = Math.max(0, this.naechste - 1);
    this.faelligAb = this.uhr() + spaeterMs;
  }
}
