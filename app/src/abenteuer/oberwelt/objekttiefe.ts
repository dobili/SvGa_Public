/**
 * Zeichentiefe an einer einzelnen Stelle der Karte (Karteneditor 2.0, Wunsch des Autors, 29.11.2026:
 * „Assets auswählen und den Z-Level ändern, wenn es nicht passt“).
 *
 * Warum: Sortierlinie, Teilbereiche und Bodenebene stehen im Katalog und gelten für jedes Bild auf
 * jeder Karte (zeichentiefe.ts, teilbereiche.ts). Manchmal passt das an einer Stelle nicht, etwa wenn
 * ein Haus an einem Hang steht. Der Autor stellt dann im Karteneditor die Tiefe nur für dieses Objekt
 * ein. Der Kartenbau (pipeline/abenteuer/objekttiefe.py) schreibt das als Tiled-Eigenschaften an das
 * Möbelobjekt; geformtAusObjekt (moebelform.ts) legt sie über die Katalogangabe, sodass Zeichnen,
 * Heldtiefe und Prüfungen sie ohne weiteres Wissen benutzen.
 *
 * Eigenschaften (nur wenn gesetzt, alte Karten bleiben gleich):
 * - `sortierlinie` (int): Pixel ab der Oberkante des Katalogbilds, wie im Katalog.
 * - `teilbereiche` (Text, JSON wie im Katalog): `[{"rechteck":[x0,y0,x1,y1],"sortierlinie":n}]`;
 *   `[]` heißt: an dieser Stelle ohne Teilbereiche.
 * - `bodenebene` (bool): true legt das Bild unter alle Figuren (`ebene: "boden"`), false nimmt die
 *   Bodenebene des Katalogs zurück.
 * Beispiel: Musikhaus mit Eigenschaft sortierlinie 150 → Tiefe y + 150 statt der Linie des Katalogs.
 */
import type { Teilbereich } from "./teilbereiche";

/** Was eine Stelle an der Tiefe der Katalogangabe ändert. */
export interface Objekttiefe {
  readonly sortierlinie?: number;
  readonly teilbereiche?: readonly Teilbereich[];
  readonly bodenebene?: boolean;
}

/** Die Felder einer Angabe, die die Tiefe tragen (Moebelangabe, moebel.ts). */
export interface Tiefenangabe {
  readonly sortierlinie?: number;
  readonly ebene?: string;
  readonly teilbereiche?: readonly Teilbereich[];
}

type Eigenschaften = readonly { readonly name?: string; readonly value?: unknown }[] | undefined;

const ECKEN = 4;

/** Ist der Wert ein gültiger Teilbereich (Rechteck aus vier Zahlen, Linie Zahl, Ebene Text)? */
function istTeilbereich(wert: unknown): wert is Teilbereich {
  if (typeof wert !== "object" || wert === null) return false;
  const b = wert as { rechteck?: unknown; sortierlinie?: unknown; ebene?: unknown };
  const rechteck = b.rechteck;
  if (!Array.isArray(rechteck) || rechteck.length !== ECKEN) return false;
  if (!rechteck.every((z) => typeof z === "number")) return false;
  if (b.sortierlinie !== undefined && typeof b.sortierlinie !== "number") return false;
  return b.ebene === undefined || typeof b.ebene === "string";
}

/**
 * Liest die Teilbereiche aus dem Text der Eigenschaft. Ungültiger Text wirft einen Fehler mit dem
 * Wert, damit eine kaputte Karte auffällt (der Kartenbau prüft das vorher, objekttiefe.py).
 * Beispiel: '[{"rechteck":[0,0,16,8],"sortierlinie":6}]' → ein Teilbereich.
 */
export function teilbereicheAus(text: string): Teilbereich[] {
  const wert: unknown = JSON.parse(text);
  if (!Array.isArray(wert) || !wert.every(istTeilbereich)) {
    throw new Error(`Eigenschaft teilbereiche ungültig: ${text}`);
  }
  return wert;
}

/** Die Tiefe einer Stelle aus den Tiled-Eigenschaften; ohne Angaben ein leeres Objekt. */
export function objekttiefeAus(eigenschaften: Eigenschaften): Objekttiefe {
  const wert = (n: string) => eigenschaften?.find((e) => e.name === n)?.value;
  const linie = wert("sortierlinie");
  const bereiche = wert("teilbereiche");
  const boden = wert("bodenebene");
  return {
    ...(typeof linie === "number" ? { sortierlinie: linie } : {}),
    ...(typeof bereiche === "string" ? { teilbereiche: teilbereicheAus(bereiche) } : {}),
    ...(typeof boden === "boolean" ? { bodenebene: boden } : {}),
  };
}

/**
 * Die Angabe mit der Tiefe der Stelle darüber: Linie und Teilbereiche ersetzen die des Katalogs,
 * `bodenebene` setzt oder entfernt `ebene: "boden"`. Ohne Angaben bleibt die Angabe, wie sie ist.
 * Beispiel: Steg mit ebene "boden" und bodenebene false → ohne ebene, die Sortierlinie gilt.
 */
export function mitObjekttiefe<T extends Tiefenangabe>(angabe: T, tiefe: Objekttiefe): T {
  if (Object.keys(tiefe).length === 0) return angabe;
  const { ebene, ...ohneEbene } = angabe;
  const bleibt = tiefe.bodenebene === false ? undefined : tiefe.bodenebene ? "boden" : ebene;
  return {
    ...ohneEbene,
    ...(bleibt === undefined ? {} : { ebene: bleibt }),
    ...(tiefe.sortierlinie === undefined ? {} : { sortierlinie: tiefe.sortierlinie }),
    ...(tiefe.teilbereiche === undefined ? {} : { teilbereiche: tiefe.teilbereiche }),
  } as T;
}
