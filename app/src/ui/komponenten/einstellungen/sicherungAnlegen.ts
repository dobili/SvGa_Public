/**
 * Eine Sicherungsdatei anlegen: herunterladen oder über das Teilen-Menü des Geräts weitergeben.
 *
 * Rolle im Gesamtbild: Gemeinsamer Weg der Seite „Deine Daten“ (Datensicherung.tsx, zwei Knöpfe)
 * und der Erinnerung oben (hinweise/SicherungsHinweis.tsx, ein Knopf „Jetzt sichern“), damit beide
 * gleich sichern. Das Datum der Sicherung merkt die App erst, wenn die Datei hinausging; bricht der
 * Leser das Teilen-Menü ab, bleibt die Sicherung fällig. Danach bittet sie noch einmal um
 * dauerhaften Speicher (speicher/dauerhaft.ts): Ein Leser, der gerade sichert, nutzt die App
 * ernsthaft, und danach entscheiden Chrome und Safari.
 * Abhängigkeiten: app/geraet.ts, app/version.ts, bausteine/dateiAnbieten.ts, speicher/.
 */
import { geraet } from "../../../app/geraet";
import { APP_VERSION } from "../../../app/version";
import { sichereDauerhaftenSpeicher } from "../../../speicher/dauerhaft";
import { dateiname, merkeSicherung, sicherungstext } from "../../../speicher/sicherung";
import { bieteDateiAn, kannDateiTeilen, teileDatei } from "../bausteine/dateiAnbieten";

/** Herunterladen (Rechner, Android) oder Teilen-Menü (iPhone: Mail, Dateien, Nachrichten). */
export type Sicherungsweg = "herunterladen" | "teilen";

export type Sicherungsergebnis =
  | { readonly art: "gesichert"; readonly datei: string; readonly jetzt: Date }
  | { readonly art: "abgebrochen" }
  | { readonly art: "fehler"; readonly meldung: string };

function alsMeldung(fehler: unknown): string {
  return fehler instanceof Error ? fehler.message : String(fehler);
}

/**
 * Der Weg für einen einzigen Knopf „Jetzt sichern“: auf iPhone und iPad das Teilen-Menü, sonst
 * Herunterladen.
 *
 * Warum: Auf manchen iPhones landet das Herunterladen nicht dort, wo der Leser die Datei findet
 * (FORTSCHRITT Q3, seit 0.2.91 der Ausweg „Teilen“ auf der Seite „Deine Daten“). Android legt
 * Heruntergeladenes zuverlässig in „Downloads“ ab; dort reicht ein Tipp ohne Menü.
 * Beispiel: iPhone in Safari → „teilen“; Chrome am Rechner → „herunterladen“.
 */
export function bevorzugterSicherungsweg(): Sicherungsweg {
  return geraet() === "iphone" && kannDateiTeilen() ? "teilen" : "herunterladen";
}

/**
 * Legt eine Sicherung an und merkt ihr Datum.
 *
 * Eingaben: Weg, Zeitpunkt (für Tests fest).
 * Ausgabe: „gesichert“ mit Dateiname, „abgebrochen“ (Teilen-Menü geschlossen) oder „fehler“.
 * Beispiel: ("herunterladen", 6.12.2026) → Datei „schach-von-grund-auf-sicherung-2026-12-06.json“.
 * Sonderfall: Der Text entsteht vor dem ersten Warten, damit das Teilen-Menü noch als Antwort auf
 * den Tipp gilt (Safari verlangt das für navigator.share).
 */
export async function legeSicherungAn(
  weg: Sicherungsweg,
  jetzt: Date = new Date(),
): Promise<Sicherungsergebnis> {
  const datei = dateiname(jetzt);
  try {
    const text = sicherungstext(APP_VERSION, jetzt);
    if (weg === "teilen") {
      if (!(await teileDatei(text, datei))) return { art: "abgebrochen" };
    } else {
      bieteDateiAn(text, datei);
    }
    await merkeSicherung(jetzt);
  } catch (fehler) {
    console.error("Datensicherung fehlgeschlagen:", fehler);
    return { art: "fehler", meldung: alsMeldung(fehler) };
  }
  // Nebenher, ohne zu warten: Firefox fragt den Leser vielleicht, das darf nichts aufhalten.
  void sichereDauerhaftenSpeicher(() => undefined);
  return { art: "gesichert", datei, jetzt };
}
