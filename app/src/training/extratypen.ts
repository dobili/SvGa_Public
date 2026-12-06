/**
 * Typen der freischaltbaren Extras (Gamifizierung P7, Entscheidung E8): Arten, Bedingungen und
 * die Lage des Lesers, nach der die Regeln entscheiden.
 *
 * Rolle im Gesamtbild: Ausgelagert aus training/extras.ts, als die Liste der Extras wuchs
 * („Aussehen im Profilkopf“, Wunsch des Autors, 4.12.2026): Die Listen (extraliste.ts,
 * extraliste-spiel.ts) und die Regeln (extras.ts) teilen diese Typen, ohne sich gegenseitig zu
 * laden. extras.ts reicht alles weiter, Aufrufer laden weiter von dort.
 * Abhängigkeiten: training/meisterschaft.ts (Typ der Medaillenstufe).
 */
import type { Medaillenstufe } from "./meisterschaft";

/**
 * Die Arten von Extras; je Art eine Zeile. Seit 4.12.2026 dazu „hintergrund“ (hinter Profilkopf
 * und Vorschau; Konfetti bleibt eine eigene Art, weil es die Farben der Feiern bestimmt) und
 * „portraet“ (ein Porträt aus dem Schach-Abenteuer statt des Grundporträts), dazu „anstecker“ (ein
 * kleines Abzeichen am Rand des Porträts).
 */
export const EXTRAARTEN = [
  "rahmen",
  "hintergrund",
  "titel",
  "anstecker",
  "portraet",
  "brett",
  "figuren",
  "konfetti",
] as const;
export type Extraart = (typeof EXTRAARTEN)[number];

/** Gruppen von Orden, die zusammen eine Bedingung bilden (Ringe des Profils). */
export const ORDENGRUPPEN = ["buchteile"] as const;
export type Ordengruppe = (typeof ORDENGRUPPEN)[number];

/** Ligen des Schach-Abenteuers in ihrer Reihenfolge (Handlungsstand „liga“). */
export const LIGEN = ["bronze", "silber", "gold"] as const;
export type Liga = (typeof LIGEN)[number];

/**
 * Wann ein Extra frei ist. Aus der App: ab einer Stufe der Erfahrung, mit allen Orden einer
 * Gruppe, mit einer Zahl von Themen in einer Stufe der Meisterschaft (P3; `praefix` null: alle
 * Trainer), mit einem verdienten Abzeichen (Profil › Abzeichen, seit 4.12.2026) oder mit einer Zahl
 * bestandener Kapiteltests (seit 6.12.2026). Aus dem
 * Schach-Abenteuer (docs/spiel/08, E3): Funde, ein erreichter Akt, eine Liga, eine gesetzte
 * Dialogvariable oder eine Zahl von Clubnadeln.
 */
export type Bedingung =
  | { readonly art: "stufe"; readonly ab: number }
  | { readonly art: "orden"; readonly gruppe: Ordengruppe }
  | {
      readonly art: "meisterschaft";
      readonly stufe: Medaillenstufe;
      readonly anzahl: number;
      readonly praefix: string | null;
    }
  | { readonly art: "abzeichen"; readonly kennung: string }
  /** Bestandene Kapiteltests (speicher/kapiteltests.ts, Wunsch des Autors 6.12.2026). */
  | { readonly art: "kapiteltests"; readonly anzahl: number }
  /** Funde im Schach-Abenteuer (docs/spiel/08, E3): alle genannten Funde im Spielstand. */
  | { readonly art: "abenteuer"; readonly funde: readonly string[] }
  | { readonly art: "akt"; readonly ab: number }
  | { readonly art: "liga"; readonly stufe: Liga }
  | { readonly art: "dialog"; readonly variable: string }
  | { readonly art: "nadeln"; readonly anzahl: number };

/** Bedingungsarten aus dem Schach-Abenteuer: Ohne Spielstand bleiben ihre Extras unsichtbar. */
export const SPIELBEDINGUNGEN: ReadonlySet<Bedingung["art"]> = new Set([
  "abenteuer",
  "akt",
  "liga",
  "dialog",
  "nadeln",
]);

/** Was die Regeln aus dem Spielstand des Abenteuers brauchen (training/extramerkmale.ts). */
export interface Spielmerkmale {
  /** Akt der Haupthandlung, 1 bis 4. */
  readonly akt: number;
  /** Erreichte Liga oder null. */
  readonly liga: Liga | null;
  /** Dialogvariablen des Spielstands (etwa „victorGesehen“, „nadelRiverton“). */
  readonly variablen: Readonly<Record<string, number | string | boolean>>;
}

/** Was die Regeln über den Leser wissen müssen; die Oberfläche rechnet es aus. */
export interface Extralage {
  /** Stufe der Erfahrung, 1 bis 10 (mit Probe der Aufgabenseite). */
  readonly stufe: number;
  /** Ordengruppen, deren Orden alle verdient sind. */
  readonly volleOrdengruppen: ReadonlySet<Ordengruppe>;
  /** Thema → erreichte Stufe der Meisterschaft (mit Probe der Aufgabenseite). */
  readonly themenstufen: Readonly<Record<string, Medaillenstufe>>;
  /** Kennungen der Funde im Schach-Abenteuer (leer ohne Spielstand). */
  readonly abenteuerfunde: ReadonlySet<string>;
  /** Zahl der bestandenen Kapiteltests; fehlt: keine. */
  readonly kapiteltests?: number;
  /** Verdiente Abzeichen (mit Probe der Aufgabenseite); fehlt: keine. */
  readonly abzeichen?: ReadonlySet<string>;
  /** Akt, Liga und Dialogvariablen des Abenteuers; fehlt ohne Spielstand. */
  readonly spiel?: Spielmerkmale;
  /**
   * Gibt es einen Spielstand des Schach-Abenteuers? Ohne ihn bleiben dessen Extras unsichtbar,
   * damit die App ohne das Spiel aussieht wie bisher (Wunsch des Autors, 8.11.2026).
   */
  readonly abenteuerAktiv?: boolean;
}

/** Ein Extra: Kennung, Art, Wert in der Wahl seiner Art, Bedingung und Bild (Pfad in der App). */
export interface Extra {
  readonly kennung: string;
  readonly art: Extraart;
  /** Der Wert, den die Wahl der Art bekommt (Brettfarben, Figurensatz, Rahmen, Konfetti). */
  readonly wert: string;
  readonly bedingung: Bedingung;
  /**
   * Bild der Kachel, relativ zur App; gesperrt erscheint es als Silhouette. Bei Rahmen mit
   * Schmuck und bei Hintergründen ist es zugleich das Bild am Porträt bzw. hinter der Karte; bei
   * Porträts ein Pfad im privaten Abenteuer-Paket.
   */
  readonly bild: string;
  /**
   * Rückfall, wenn `bild` nicht lädt: Gezeichnete Bilder (WebP, Gemini, 4.12.2026) liegen nicht im
   * Vorab-Speicher und kommen erst beim ersten Ansehen offline; bis dahin zeigt die App offline
   * das eigene SVG (immer vorab geladen). Fehlt: kein Rückfall nötig.
   */
  readonly rueckfall?: string;
  /** Rahmen: Farbe des Rings (CSS); fehlt bei Bronze, Silber, Gold (Farbe im Stil). */
  readonly farbe?: string;
  /** Rahmen mit Schmuck (Lorbeer, Krone …): `bild` liegt über dem Porträt. */
  readonly schmuck?: boolean;
  /** Bewegt (Goldglanz, Sternenhimmel, Lichtstrahl); ruht bei „Bewegung reduzieren“. */
  readonly bewegt?: boolean;
  /** Titel: Farbe des Abzeichens (Ligatitel in Bronze, Silber, Gold); fehlt: Gold. */
  readonly ton?: Liga;
}
