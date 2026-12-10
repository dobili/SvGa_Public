/**
 * Vorstellung eines Ortes: Erzählt ein Dialog beim Betreten nur, was man sieht, ohne dass sich
 * etwas ändert?
 *
 * Rolle im Gesamtbild: Die Oberwelt fragt hier vor einem Dialog beim Betreten einer Karte nach
 * (Ankunft zu Fuß, Eingang, oberwelt/eingang.ts). Hat der Held die Karte in dieser Fassung schon
 * betreten (regeln/vorstellungen.ts) und ist der Dialog eine reine Vorstellung, läuft er nicht.
 * Warum (Wunsch des Autors, 10.12.2026): Die Vorstellung eines Ortes mit Kameraschwenks kam bei
 * jedem Betreten wieder. Die Ankünfte zu Fuß (orte.json `nachher`) laufen bei jedem Wechsel;
 * Ink nimmt beim zweiten Mal einen kurzen Zweig, der aber noch schwenkte (Riverton:
 * „Der Feldweg endet am Bahnhof“ mit #schwenk:bahnhof).
 * Abhängigkeiten: dialog/geschichte.ts (Probelauf wie dialog/stillesende.ts).
 */
import { Geschichte, type Dialogvariablen, type Wirkungen } from "./geschichte";

/**
 * Tags, die nur zeigen und nichts bleibend ändern: wer spricht, wie, wohin die Kamera blickt,
 * Pausen, Geräusche, Szenen- und Großbilder. Alles andere (#uhr, #licht, #musik, #gehe, #stelle,
 * #reise …) zählt als Änderung, dann läuft der Dialog.
 */
const NUR_ZEIGEN: ReadonlySet<string> = new Set([
  "sprecher",
  "stimmung",
  "schwenk",
  "pause",
  "geist",
  "klang",
  "geraeusch",
  "szenenbild",
  "erinnerung",
  "gedanke",
  "bild",
  "brett",
]);

/** So viele Schritte höchstens, dann gilt der Dialog als mehr als eine Vorstellung. */
const HOECHSTENS = 200;

/** Die Variablen als vergleichbarer Text (sortiert). */
function abdruck(v: Dialogvariablen): string {
  return JSON.stringify(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)));
}

/**
 * Spielt den Knoten zur Probe ohne Wirkungen und sagt, ob er nur vorstellt.
 * Eingaben: übersetzte Geschichte (JSON-Text), Datei und Knoten, Dialogvariablen und Name des
 * Helden wie für den Dialog, dazu die Knoten („datei.knoten“), auf die Quests warten.
 * Ausgabe: true, wenn er nur Zeilen mit Tags aus NUR_ZEIGEN zeigt, ohne Wahl, ohne Wirkung, ohne
 * geänderte Variable und ohne einen Knoten, auf den eine Quest wartet; sonst false.
 * Beispiel: riverton-aussen.ankunft_zu_fuss mit ankunftRivertonGesehen → true (eine Zeile mit
 * Schwenk); ohne → false (setzt ankunftRivertonGesehen).
 * Sonderfälle: kaputte Daten oder unbekannter Knoten → false (der Dialog zeigt den Fehler).
 */
export function nurVorstellung(
  json: string,
  verweis: { readonly datei: string; readonly knoten: string },
  variablen: Dialogvariablen,
  heldname: string,
  questknoten: ReadonlySet<string>,
): boolean {
  let gerufen = false;
  const lauscher = new Proxy<Wirkungen>({} as Wirkungen, {
    get: () => () => {
      gerufen = true;
    },
  });
  try {
    const probe = new Geschichte(json, lauscher, variablen, heldname);
    const vorher = abdruck(probe.variablen());
    probe.neueKnoten();
    probe.starte(verweis.knoten);
    for (let i = 0; i < HOECHSTENS; i++) {
      const schritt = probe.weiter();
      if (schritt.art === "wahl") return false;
      if (schritt.art === "ende") {
        const besucht = probe.neueKnoten().map((k) => `${verweis.datei}.${k}`);
        if (besucht.some((k) => questknoten.has(k))) return false;
        return !gerufen && abdruck(probe.variablen()) === vorher;
      }
      if (Object.keys(schritt.zeile.tags).some((t) => !NUR_ZEIGEN.has(t))) return false;
    }
    return false;
  } catch {
    return false;
  }
}
