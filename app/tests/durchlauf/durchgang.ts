/**
 * In einen Durchgang gehen im Spieler-Durchlauf: auf ein Feld des Übergangs laufen, in die Richtung
 * des Durchgangs drücken und im Browser warten, bis die Karte wechselt oder ein Fenster aufgeht.
 *
 * Warum eigene Datei: aus laufen.ts (Größengrenze 400 Zeilen, 8.12.2026). Ob ein Übergang reagiert,
 * zeigt nur der Held, der wirklich hineindrückt; gemessen wird die Zeit auf dem Steuerkreuz.
 * Abhängigkeiten: eingabe.ts, lage.ts, laufen.ts (geheZu), welt.ts.
 * Beispiel: geheDurch(lauf, wissen, "haustuer") → "karte", wenn die Welt neu lädt.
 */
import { halteRichtung, lasseRichtung, type Lauf, type Richtung } from "./eingabe";
import { liesLage } from "./lage";
import { geheZu, type Gang } from "./laufen";
import type { Kartenwissen } from "./welt";

/** Pause auf einem Übergangsfeld, bevor der Schritt in den Durchgang wieder zählt (ms). */
const RUHE_MS = 500;
/** So lange drückt der Held höchstens in einen Durchgang (ms). */
const DURCHGANG_MS = 2500;

/** Kachel und Szene vor dem Drücken in den Durchgang, Frist in ms. */
type Wechselfrage = { kachel: string; szene: string; fristMs: number };

/** Wartet im Browser, bis ein Fenster aufgeht oder die Welt neu lädt; liest nur die Anzeige. */
function warteAufWechselImBrowser(a: Wechselfrage): Promise<string> {
  return new Promise((fertig) => {
    const beginn = performance.now();
    const bild = document.querySelector(".abenteuer-welt canvas");
    // Seit dem 26.11.2026 bleibt die Leinwand über Kartenwechsel dieselbe (oberweltspiel.ts); jede
    // neue Szene zählt data-szene hoch (Lage.szene vor dem Drücken: ein Wechsel kurz davor zählt
    // mit). Ohne sie galt Treppe 2,4 → 2,4 als „reagiert nicht“ (Durchlauf 27.11.2026).
    const szene = a.szene;
    const takt = () => {
      const kachel = document.querySelector("[data-testid='abenteuer-kachel']")?.textContent ?? "";
      const leinwand = document.querySelector(".abenteuer-welt canvas");
      let grund: string | null = null;
      if (document.querySelector("[data-testid='abenteuer-dialog']")) grund = "fenster";
      // Die neue Karte lädt: Das Steuerkreuz verschwindet, dann wechselt das Bild.
      else if (leinwand !== bild) grund = "karte";
      else if ((leinwand?.getAttribute("data-szene") ?? "") !== szene) grund = "karte";
      else if (document.querySelector(".abenteuer-steuerkreuz") === null) grund = "karte";
      else if (kachel !== a.kachel) grund = "versetzt";
      else if (performance.now() - beginn > a.fristMs) grund = "frist";
      if (!grund) return;
      clearInterval(uhr);
      fertig(grund);
    };
    const uhr = setInterval(takt, 16);
    takt();
  });
}

/**
 * Geht auf ein Feld des Übergangs und drückt in den Durchgang. Ausgabe: "karte" (die Welt lädt
 * neu), "fenster" (ein Dialog ging auf), "versetzt" (Steg auf derselben Karte), "frist" (nichts
 * geschah), oder wie der Gang dorthin endete.
 */
export async function geheDurch(
  lauf: Lauf,
  wissen: Kartenwissen,
  name: string,
): Promise<Gang | "karte" | "versetzt" | "frist"> {
  const felder = wissen.ausloeser.filter((a) => a.name === name && a.typ === "ausloeser");
  const anfang = await liesLage(lauf.seite);
  const vorher = anfang.kachel;
  const gang = await geheZu(lauf, wissen, felder);
  if (gang !== "da") return gang;
  const lage = await liesLage(lauf.seite);
  // Gleich nach dem Ankommen ausgelöst: Die Kachel gehört schon zur neuen Karte.
  if (lage.szene !== anfang.szene) return "karte";
  const feld = felder.find((f) => `${f.x},${f.y}` === lage.kachel);
  // Neben der Tür (doch noch weitergerollt) ist kein „reagiert nicht“: später noch einmal.
  if (!feld) return "aufgehalten";
  // Kam der Held auf diesem Feld an, zählt der Durchgang erst nach kurzem Stillstand (RUHEBILDER).
  if (vorher === lage.kachel) await lauf.seite.waitForTimeout(RUHE_MS);
  let ergebnis = "frist";
  for (const richtung of (feld.durchgang ?? []) as Richtung[]) {
    const beginn = Date.now();
    if (!(await halteRichtung(lauf, richtung))) return "fenster";
    ergebnis = await lauf.seite
      .evaluate(warteAufWechselImBrowser, { ...lage, fristMs: DURCHGANG_MS })
      .catch(() => "karte");
    await lasseRichtung(lauf);
    lauf.messung.jetzt.laufMs += Date.now() - beginn;
    if (ergebnis !== "frist") break;
  }
  return ergebnis as "karte" | "fenster" | "versetzt" | "frist";
}
