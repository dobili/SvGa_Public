/**
 * Navigation als Stapel von Ansichten, ohne Adressen.
 *
 * Rolle im Gesamtbild: Die App wechselt Bildschirme intern; die Adresse im Browser bleibt gleich
 * (Konzept 6.6, „navigiere“ und „zurueck“). Diese Datei enthält nur die reine Logik des Stapels,
 * damit sie ohne Browser testbar ist. Die Verbindung zur Zurück-Taste steht in navigation.tsx.
 * Abhängigkeiten: nur der Typ der Trainerkennungen (training/trainer.ts).
 */
import type { TrainerKennung } from "../training/trainer";

/** Die fünf Bereiche der Leiste unten. */
export type Bereich = "buch" | "training" | "spielen" | "nachschlagen" | "ich";

/** Eine Ansicht mit ihren Parametern. */
export type Ansicht =
  | { readonly bildschirm: "buch" }
  | { readonly bildschirm: "abbildung"; readonly nummer: string }
  | { readonly bildschirm: "kapitel"; readonly nummer: number }
  | { readonly bildschirm: "nachschlagen" }
  | { readonly bildschirm: "training" }
  | { readonly bildschirm: "glossar" }
  | { readonly bildschirm: "begriff"; readonly begriff: string }
  | { readonly bildschirm: "denkroutine" }
  /** Mit `kapitel` steht die Karte dieses Kapitels offen im Blick (Ring der Kapitelseite). */
  | { readonly bildschirm: "checkliste"; readonly kapitel?: number }
  /** Steckbriefe der Eröffnungen und Fallenchecks (seit 0.2.99). */
  | { readonly bildschirm: "steckbriefe" }
  /** Alle Werkzeuge des Buches nach Kapiteln (seit 0.2.99). */
  | { readonly bildschirm: "werkzeuge" }
  /** Lernsammlung: eigene Stellungen mit Plan (Kapitel 12, seit 0.2.93). */
  | { readonly bildschirm: "lernsammlung" }
  /** Spiel gegen die Engine vorbereiten; mit Stellung, wenn es von einer Abbildung aus beginnt. */
  | {
      readonly bildschirm: "spielen";
      readonly startFen?: string;
      readonly abbildung?: string;
      /** Unterseite (spielstart/spielseiten.tsx) oder „vorbelegt“; fehlt: Startseite (J3). */
      readonly seite?: string;
      /** Probepartie „von hier“ (Format 8): Herkunft als Text, spiel/probepartie.ts. */
      readonly probe?: string;
    }
  /** Eine Partie gegen die Engine, laufend oder beendet (mit Auswertung). */
  | { readonly bildschirm: "partie"; readonly id: string }
  | { readonly bildschirm: "ich" }
  /** Einstellungen, vom Profil aus (seit 0.2.134). */
  | { readonly bildschirm: "einstellungen" }
  | { readonly bildschirm: "lizenzen" }
  /** Aufgabenseite des Autors (langer Druck auf „Profil“, seit 0.2.75). */
  | { readonly bildschirm: "autoraufgaben" }
  /** Eine Übung des Buches lösen (AP 13); mit Reihe, wenn „Nächste Übung“ weiterführt. */
  | ({
      readonly bildschirm: "uebung";
      readonly reihe?: readonly Uebungsverweis[];
    } & Uebungsverweis)
  /**
   * Ein Trainer: Übungsart wählen und Runden spielen (AP 13). Mit Thema (Welle 2 der
   * Gamifizierung): Themenkennung wie „taktik:gabel“; der Trainer wählt sie vor, soweit er kann
   * (ui/trainer/trainerthema.ts).
   */
  | { readonly bildschirm: "trainer"; readonly kennung: TrainerKennung; readonly thema?: string }
  /**
   * Bildschirm eines Pakets der Gamifizierung oder eines späteren Werkzeugs (app/zusatzansichten.ts),
   * etwa „lernpfad“ oder „rueckblick“ mit dem Monat als Wert.
   */
  | { readonly bildschirm: "zusatz"; readonly kennung: string; readonly wert?: string };

/** Eine Übung: Kapitel (zum Laden) und Kennung wie im LaTeX („ueb:droh-ignorieren“). */
export interface Uebungsverweis {
  readonly kapitel: number;
  readonly id: string;
}

/** Der Stapel: unten die Startansicht des Bereichs, oben die sichtbare Ansicht. */
export interface Stapel {
  readonly bereich: Bereich;
  readonly ansichten: readonly [Ansicht, ...Ansicht[]];
}

/** Aktionen, die den Stapel verändern. */
export type Schritt =
  | { readonly art: "navigiere"; readonly ansicht: Ansicht }
  | { readonly art: "ersetze"; readonly ansicht: Ansicht }
  | { readonly art: "zurueck" }
  | { readonly art: "bereich"; readonly bereich: Bereich };

/** Die erste Ansicht jedes Bereichs. */
export function startansicht(bereich: Bereich): Ansicht {
  if (bereich === "buch") return { bildschirm: "buch" };
  if (bereich === "ich") return { bildschirm: "ich" };
  if (bereich === "nachschlagen") return { bildschirm: "nachschlagen" };
  if (bereich === "training") return { bildschirm: "training" };
  return { bildschirm: "spielen" };
}

/**
 * Der Bereich, dessen erste Ansicht diese ist, sonst null.
 * Warum: Wer aus einer Tour oder der Startwahl zu „Spielen“ oder „Profil“ springt, soll im Bereich
 * stehen (Leiste unten passend), statt die Ansicht über den alten Bereich zu legen.
 * Beispiel: { bildschirm: "ich" } → "ich"; { bildschirm: "kapitel", nummer: 0 } → null.
 */
export function bereichDerStartansicht(ansicht: Ansicht): Bereich | null {
  const bereiche: readonly Bereich[] = ["buch", "training", "spielen", "nachschlagen", "ich"];
  return bereiche.find((b) => JSON.stringify(startansicht(b)) === JSON.stringify(ansicht)) ?? null;
}

/**
 * Steht der Leser auf einer Hauptseite, also der ersten Ansicht eines Reiters der Leiste?
 * Warum: Nur dort darf sich „Was ist neu“ melden, nie über Partie, Aufgabe oder Abbildung.
 * Beispiel: Reiter „Training“ → ja; Training mit offenem Trainer → nein; „Spielen“ mit vorbereiteter
 * Stellung → nein.
 */
export function istHauptseite(stapel: Stapel): boolean {
  return stapel.ansichten.length === 1 && bereichDerStartansicht(stapel.ansichten[0]) !== null;
}

/** Ein neuer Stapel für einen Bereich. */
export function neuerStapel(bereich: Bereich): Stapel {
  return { bereich, ansichten: [startansicht(bereich)] };
}

/**
 * Führt einen Schritt auf dem Stapel aus.
 *
 * Warum: Eine reine Funktion statt verstreuter Zustände macht die Navigation vorhersagbar.
 * Eingaben: alter Stapel, Schritt. Ausgabe: neuer Stapel (der alte bleibt unverändert).
 * Beispiel: Buch → Abb. 1.26 öffnen (navigiere) → Abb. 1.27 (ersetze) → zurück → Buch.
 * Sonderfälle: „zurueck“ auf der untersten Ansicht ändert nichts.
 */
export function schritt(stapel: Stapel, aktion: Schritt): Stapel {
  const [unten, ...darueber] = stapel.ansichten;
  switch (aktion.art) {
    case "navigiere":
      return { ...stapel, ansichten: [unten, ...darueber, aktion.ansicht] };
    case "ersetze":
      return darueber.length === 0
        ? { ...stapel, ansichten: [aktion.ansicht] }
        : { ...stapel, ansichten: [unten, ...darueber.slice(0, -1), aktion.ansicht] };
    case "zurueck":
      return darueber.length === 0
        ? stapel
        : { ...stapel, ansichten: [unten, ...darueber.slice(0, -1)] };
    case "bereich":
      return neuerStapel(aktion.bereich);
  }
}

/** Die sichtbare Ansicht (oberste des Stapels). */
export function oben(stapel: Stapel): Ansicht {
  return stapel.ansichten[stapel.ansichten.length - 1] ?? stapel.ansichten[0];
}
