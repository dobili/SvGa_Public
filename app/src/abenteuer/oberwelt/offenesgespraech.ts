/**
 * Das offene Gespräch im Spielstand (24.12.2026): ganz oder gar nicht.
 *
 * Warum: Der Merker „schon erzählt“ stand nach der ersten Zeile im Speicher. Lud die Seite mitten im
 * Gespräch neu (oder warf das iPhone sie aus dem Speicher), fehlte der Rest für immer: nach dem Finale
 * die Siegerehrung, an 38 Stellen ein Fund oder eine Reise. Jetzt hält der Kern den Stand an, solange
 * ein Gespräch offen ist (kern.ts, schreibe); im Speicher steht der Stand davor samt Karte, Feld und
 * Uhr, dazu hier, welches Gespräch offen ist. Nach dem Laden beginnt es von vorn (nachergebnis.ts).
 * Rolle im Gesamtbild: reine Regeln für useDialogende.ts und nachergebnis.ts.
 * Abhängigkeiten: schnittstelle/spielstand.ts.
 */
import type { Abenteuerstand } from "../schnittstelle/spielstand";

/** So oft öffnet sich dasselbe Gespräch nach dem Laden wieder; danach geht das Spiel ohne es weiter. */
export const WIEDERVERSUCHE = 3;

/**
 * Knoten, an denen ein langes Gespräch (über 40 Zeilen) einen Abschnitt beginnt: Ab hier zählt das
 * Erzählte, und nach dem Laden geht es an dieser Stelle weiter. Nur Knoten, die ihr Bild selbst
 * mitbringen und vor denen keine Folge (Reise, Partie) offen ist; kein Knoten mit Unterabschnitten, die
 * andere direkt anspringen (oma_ruth_heft.heimfahrt), denn Ink zählt auch das als Besuch. Und keiner,
 * vor dem jemand Platz genommen hat: Bei der Kerze liegt der Held im Bett; neu geladen stand er dahinter.
 */
export const ZWISCHENPUNKTE: ReadonlySet<string> = new Set([
  "weg-delacroix-desert.versoehnung_lektion",
  "cedar-creek-archiv.karton_1858",
]);

/** Der Stand, der beim Öffnen (oder am Zwischenpunkt) in den Speicher geht. */
export function mitOffenemGespraech(
  stand: Abenteuerstand,
  verweis: string | null,
  position: Abenteuerstand["position"],
): Abenteuerstand {
  return { ...stand, position, rueckmeldungOffen: verweis };
}

/** Der Stand nach dem Ende: kein offenes Gespräch, keine Versuche. */
export function ohneOffenesGespraech(stand: Abenteuerstand): Abenteuerstand {
  return { ...stand, rueckmeldungOffen: null, gespraechVersuche: 0 };
}

/**
 * Der Stand mit der Spielzeit aus dem Speicher, wenn sie dort weiter ist. Warum: Geht die App im
 * Gespräch in den Hintergrund, zählt useWeltladen.ts die Zeit im Speicher; der Kern hält seinen
 * Stand an, und das Ende des Gesprächs schrieb die alte Zeit darüber (Prüfrunde 24.12.2026).
 * Beispiel: hier 10 s, im Speicher 41 s → 41 s, dazu Zeit je Ort und Zeitpunkt von dort.
 * Sonderfall: Ein anderer Spielstand im Speicher (anderer Beginn) zählt nicht.
 */
export function mitGespeicherterZeit(
  stand: Abenteuerstand,
  gespeichert: Abenteuerstand | null,
): Abenteuerstand {
  if (gespeichert?.begonnen !== stand.begonnen) return stand;
  if (gespeichert.spielzeitSekunden <= stand.spielzeitSekunden) return stand;
  const { spielzeitSekunden, spielzeitJeOrt, zuletztGespielt } = gespeichert;
  return { ...stand, spielzeitSekunden, spielzeitJeOrt, zuletztGespielt };
}

/**
 * Beim Laden: Welches Gespräch öffnet sich wieder, und welcher Stand gilt dafür? Zählt den Versuch mit;
 * nach WIEDERVERSUCHE verfällt es, damit niemand beim Laden hängt (etwa an einem Fehler im Gespräch).
 * Beispiel: offen „a.b“, noch kein Versuch → { verweis: "a.b", stand mit gespraechVersuche 1 };
 * nach drei Versuchen → { verweis: null, stand ohne offenes Gespräch }. Ohne offenes → null.
 */
export function beimLaden(
  stand: Abenteuerstand,
): { readonly verweis: string | null; readonly stand: Abenteuerstand } | null {
  const verweis = stand.rueckmeldungOffen;
  if (!verweis) return null;
  const versuche = (stand.gespraechVersuche ?? 0) + 1;
  if (versuche > WIEDERVERSUCHE) return { verweis: null, stand: ohneOffenesGespraech(stand) };
  return { verweis, stand: { ...stand, gespraechVersuche: versuche } };
}
