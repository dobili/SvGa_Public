/**
 * Lose Buchseite im Dialog (Wunsch des Autors 19.12.2026): In der Fundzeile, in der eine lose Seite
 * mit Brett und Bleistiftvermerk erscheint, steht die Seite selbst frei über der Welt, gezeichnet
 * wie aus einem Buch gelöst (dialog/LoseSeite.tsx, dialog/loseseite.css): Brett und Vermerk auf
 * dem Papier. Darunter bleibt das normale Dialogfenster mit dem Satz und „Weiter“, wie bei einem
 * Fundbild (`#bild`, dialog/Grossansicht.tsx).
 *
 * Warum: Die Seite ist ein Gegenstand, den der Held in der Hand hält; im Fenster des Erzählers sah
 * sie aus wie jede andere Zeile. Ein „Weiter“ auf der ausgerissenen Seite selbst ergäbe keinen
 * Sinn (Hinweis des Autors), deshalb gehören Knopf und Satz ins Fenster darunter. Nur die
 * Fundzeile zeigt die Seite: Kommentiert der Wanderer dieselbe Stellung (Sprecher „wanderer“),
 * bleibt es sein Brettbeispiel im Fenster.
 * Erkennung: Sprecher Erzähler (oder keiner) und `#brett:fund.…` (dialog/fundbeispiel.ts).
 * Der Bleistiftvermerk ist der Teil der Zeile in Anführungszeichen („…“ deutsch, “…” englisch);
 * er steht grau und schräg unter dem Brett auf der Seite, das Fenster zeigt den Satz ohne ihn.
 * Abhängigkeiten: dialog/fundbeispiel.ts, dialog/brettmarke.ts.
 */
import type { Brettmarke } from "./brettmarke";
import { istFundmarke } from "./fundbeispiel";

/** Sprecher ohne Namen (wie in dialog/Dialog.tsx). */
const ERZAEHLER = "erzaehler";

/**
 * Ist die Zeile der Fund einer losen Seite? Beispiel: Erzähler mit `#brett:fund.seite01` → ja;
 * Wanderer mit derselben Marke → nein; Erzähler mit `#brett:springergabel` → nein.
 */
export function istLoseSeite(sprecher: string, brett: Brettmarke | null): boolean {
  return sprecher === ERZAEHLER && brett !== null && istFundmarke(brett.kennung);
}

/** Die Zeile, geteilt in Text davor, Bleistiftvermerk (oder null) und Text danach. */
export interface Seitentext {
  readonly vor: string;
  readonly vermerk: string | null;
  readonly nach: string;
}

/** Anführungszeichen, die einen Vermerk einschließen: deutsch „…“, englisch “…”, gerade "…". */
const VERMERK = /(„[^“”]+[“”]|“[^”]+”|"[^"]+")/;

/**
 * Teilt die Zeile am ersten Vermerk in Anführungszeichen; die Zeichen gehören zum Vermerk.
 * Beispiel: „Darunter steht mit Bleistift: „Ein Springer, zwei Ziele.““ → vor „Darunter steht
 * mit Bleistift: “, Vermerk „„Ein Springer, zwei Ziele.““, nach „“. Sonderfall: ohne
 * Anführungszeichen ist der Vermerk null und alles steht in `vor`.
 */
export function teileVermerk(text: string): Seitentext {
  const treffer = VERMERK.exec(text);
  if (!treffer?.[1]) return { vor: text, vermerk: null, nach: "" };
  const anfang = treffer.index;
  const ende = anfang + treffer[1].length;
  return { vor: text.slice(0, anfang), vermerk: treffer[1], nach: text.slice(ende) };
}

/**
 * Der Satz fürs Fenster unter der Seite: die Zeile ohne den Vermerk (der steht auf der Seite).
 * Beispiel: „Mit Bleistift darunter: „Ein Springer, zwei Ziele.““ → „Mit Bleistift darunter:“.
 * Sonderfall: ohne Vermerk die ganze Zeile.
 */
export function ohneVermerk(text: string): string {
  const { vor, vermerk, nach } = teileVermerk(text);
  return vermerk === null ? text : `${vor.trimEnd()}${nach}`.trim();
}
