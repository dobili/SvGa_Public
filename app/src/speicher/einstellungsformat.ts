/**
 * Einstellungen des Lesers: Bretter, Figurensätze, Ton, Strenge, Abenteuerton und ihr Lesen aus
 * gespeicherten Rohdaten.
 *
 * Rolle im Gesamtbild: Teil des Formats der Nutzerdaten (speicher/format.ts, Konzept 4.7). Eigene
 * Datei, damit format.ts unter 400 Zeilen bleibt (Regel 4); format.ts gibt alles weiter, die
 * Aufrufer importieren wie bisher von dort.
 * Abhängigkeiten: speicher/format0.ts (Figurensatz der ersten Testversionen).
 */
import { figurensatzAus } from "./format0";

/**
 * Die Bretter zur Wahl (Auswahl des Autors vom 18.10.2026): acht Farben, das Holzbrett
 * und drei Materialbretter (ganze Brettbilder von Lichess). Werte und Herkunft in
 * pipeline/bretter/ (farben.json, LIZENZEN.md) und ui/brett/masse.ts.
 */
export const BRETTARTEN = [
  "buch",
  "gruen",
  "braun",
  "blau",
  "sand",
  "koralle",
  "lavendel",
  "nacht",
  "holz",
  "intarsie-ahorn",
  "holz-klassisch",
  "marmor-gruen",
  // Freischaltbares Extra (Gamifizierung P7, training/extras.ts): mit allen Orden der Buchteile.
  "nacht-gold",
  // Freischaltbares Extra aus dem Schach-Abenteuer (Fund im Park von Riverton).
  "pavillon",
] as const;
export type Brettfarben = (typeof BRETTARTEN)[number];
export type Strenge = "locker" | "streng";
/** „Erst selbst denken“ auch vor Werkzeugen und Engine an den Abbildungen. */
export type VorWerkzeugen = "aus" | "an";
/**
 * Die Bildsätze der Figuren (Auswahl des Autors vom 18.10.2026), je Gruppe drei:
 * Klassisch, Modern, Holz. Die Dateien liegen in public/figuren/<satz>/, Herkunft und Lizenz in
 * pipeline/figuren/saetze/LIZENZEN.md.
 */
export const BILDSAETZE = [
  "klassisch-cburnett",
  "klassisch-merida",
  "klassisch-chessnut",
  "modern-mpchess",
  "modern-celtic",
  "modern-spatial",
  "holz-kiefer-kirsche",
  "holz-eiche-mahagoni",
  "holz-esche-ebenholz",
  // Freischaltbares Extra (Gamifizierung P7, training/extras.ts): umgefärbter Cburnett, ab Stufe 5.
  "gold",
] as const;
export type Bildsatz = (typeof BILDSAETZE)[number];
/** „buch“: Figuren wie in den Diagrammen des Buches; sonst ein Bildsatz. */
export type Figurensatz = "buch" | Bildsatz;
export type Ton = "aus" | "an";

export interface Einstellungen {
  readonly brettfarben: Brettfarben;
  /** Seit 0.3.2 ohne Wirkung (gilt fest „locker“); bleibt für alte Sicherungen im Format. */
  readonly strenge: Strenge;
  /** Bildsatz der Figuren; ältere Stände ohne diesen Eintrag lesen sich als „buch“. */
  readonly figurensatz: Figurensatz;
  /** Ton an oder aus; ältere Stände ohne diesen Eintrag lesen sich als „aus“. */
  readonly ton: Ton;
  /**
   * Seit 0.3.2 ohne Wirkung (gilt fest „aus“, Wunsch des Autors, 26.10.2026); bleibt für alte
   * Sicherungen im Format. Ältere Stände ohne diesen Eintrag lesen sich als „aus“.
   */
  readonly vorWerkzeugen: VorWerkzeugen;
  /**
   * Entscheidung des Autors (25.10.2026): Bots wählen mit Maia, wenn das Zusatzpaket
   * geladen ist (app/maiapaket.ts). Ältere Stände ohne diesen Eintrag lesen sich als „an“; ohne
   * Paket wirkt der Schalter nicht.
   */
  readonly maia: Maiaschalter;
  /** Musik und Geräusche im Schach-Abenteuer (seit 13.11.2026). */
  readonly abenteuerton: Abenteuerton;
  /** Seite des Steuerkreuzes im Schach-Abenteuer (seit 14.11.2026, docs/spiel/30). */
  readonly abenteuersteuerkreuz: Steuerkreuzseite;
  /**
   * Dieselbe Wahl fürs Querformat (Befund des Autors, 25.12.2026). Eigener Eintrag, Vorgabe links wie
   * bisher: Sonst spränge der Joystick quer bei allen, die hochkant rechts spielen.
   */
  readonly abenteuersteuerkreuzquer: Steuerkreuzseite;
  /** Kommentiert Ambrose im Abenteuer die laufende Partie (seit 27.12.2026, docs/spiel/29)? */
  readonly ambroseambrett: Ambroseambrett;
  /**
   * Abstand der Erinnerung an die Datensicherung (seit 6.12.2026, speicher/sicherung.ts). Ältere
   * Stände ohne diesen Eintrag lesen sich als „vierWochen“ (Konzept 9.4).
   */
  readonly sicherungserinnerung: Sicherungserinnerung;
}

/**
 * Wie oft die App an die Datensicherung erinnert (Wunsch des Autors, 6.12.2026): alle zwei oder
 * vier Wochen, oder nie. Reihenfolge wie in der Auswahl auf der Seite „Deine Daten“.
 */
export const SICHERUNGSERINNERUNGEN = ["zweiWochen", "vierWochen", "nie"] as const;
export type Sicherungserinnerung = (typeof SICHERUNGSERINNERUNGEN)[number];

/**
 * Steuerkreuz rechts (Vorgabe, Einhand mit rechts) oder links; der Aktionsknopf liegt auf der
 * anderen Seite (Hochformat der Oberwelt, docs/spiel/30_Bedienung_und_Brettstile.md, Abschnitt 2).
 */
export type Steuerkreuzseite = "rechts" | "links";
/** Ambrose am Brett: selten ein Kommentar oder keiner. */
export type Ambroseambrett = "abUndZu" | "still";

/** Maia an oder aus (wirkt nur mit geladenem Paket). */
export type Maiaschalter = "an" | "aus";

/**
 * Musik und Geräusche im Schach-Abenteuer (abenteuer/ton/, Atmosphäre T1 und T2): Lautstärken in
 * Prozent (0 bis 100) und ein Stummschalter. Wirken nur, wenn der allgemeine Ton an ist.
 * `untertitel`: Geräusche als Text (abenteuer/ton/untertitel.ts, seit 16.11.2026), Vorgabe aus;
 * ältere Stände ohne den Eintrag lesen sich als aus.
 */
export interface Abenteuerton {
  readonly musik: number;
  readonly geraeusche: number;
  readonly stumm: boolean;
  readonly untertitel: boolean;
}

export const STANDARD_ABENTEUERTON: Abenteuerton = {
  musik: 60,
  geraeusche: 80,
  stumm: false,
  untertitel: false,
};
const PROZENT_HOECHSTENS = 100;

/** Eine Lautstärke aus Rohdaten: ganze Prozent 0 bis 100, sonst die Vorgabe. */
function prozentAus(roh: unknown, vorgabe: number): number {
  return typeof roh === "number" && Number.isFinite(roh)
    ? Math.round(Math.min(Math.max(roh, 0), PROZENT_HOECHSTENS))
    : vorgabe;
}

/** Ton des Abenteuers aus Rohdaten; ältere Stände ohne den Eintrag bekommen die Vorgabe. */
export function abenteuertonAus(roh: unknown): Abenteuerton {
  if (typeof roh !== "object" || roh === null) return STANDARD_ABENTEUERTON;
  const r = roh as Record<string, unknown>;
  return {
    musik: prozentAus(r.musik, STANDARD_ABENTEUERTON.musik),
    geraeusche: prozentAus(r.geraeusche, STANDARD_ABENTEUERTON.geraeusche),
    stumm: r.stumm === true,
    untertitel: r.untertitel === true,
  };
}

/** Die Einstellungen beim ersten Start: Brett und Figuren wie im Buch, ohne Ton, Maia an. */
export const STANDARD_EINSTELLUNGEN: Einstellungen = {
  brettfarben: "buch",
  strenge: "locker",
  figurensatz: "buch",
  ton: "aus",
  vorWerkzeugen: "aus",
  maia: "an",
  abenteuerton: STANDARD_ABENTEUERTON,
  abenteuersteuerkreuz: "rechts",
  abenteuersteuerkreuzquer: "links",
  ambroseambrett: "abUndZu",
  sicherungserinnerung: "vierWochen",
};

function istObjekt(wert: unknown): wert is Record<string, unknown> {
  return typeof wert === "object" && wert !== null && !Array.isArray(wert);
}

/**
 * Liest die gespeicherten Einstellungen (Brettfarben, Figuren, Ton, Strenge und weitere); was fehlt
 * oder nicht passt, bekommt die Vorgabe (Format 0 und 1 gleich; Figurensatz und Ton seit 0.2.33).
 */
export function einstellungenAus(roh: unknown): Einstellungen {
  if (!istObjekt(roh)) return STANDARD_EINSTELLUNGEN;
  const farbe = roh.brettfarben;
  return {
    brettfarben: BRETTARTEN.find((art) => art === farbe) ?? STANDARD_EINSTELLUNGEN.brettfarben,
    strenge: roh.strenge === "streng" ? "streng" : "locker",
    figurensatz: figurensatzAus(roh.figurensatz),
    ton: roh.ton === "an" ? "an" : "aus",
    // Der Schalter „Genauigkeit wie“ (0.2.83 bis 0.2.120, Feld genauigkeitsmodus) ist weg; ein
    // gespeicherter Wert wird übergangen.
    vorWerkzeugen: roh.vorWerkzeugen === "an" ? "an" : "aus",
    maia: roh.maia === "aus" ? "aus" : "an",
    abenteuerton: abenteuertonAus(roh.abenteuerton),
    abenteuersteuerkreuz: roh.abenteuersteuerkreuz === "links" ? "links" : "rechts",
    abenteuersteuerkreuzquer: roh.abenteuersteuerkreuzquer === "rechts" ? "rechts" : "links",
    ambroseambrett: roh.ambroseambrett === "still" ? "still" : "abUndZu",
    sicherungserinnerung:
      SICHERUNGSERINNERUNGEN.find((wert) => wert === roh.sicherungserinnerung) ??
      STANDARD_EINSTELLUNGEN.sicherungserinnerung,
  };
}
