/**
 * Die Knöpfe der herausgehobenen Karte (anbindung/Kartenblick.tsx): Ausspielen, bei einer aktiven
 * Karte Einsetzen oder Aus- und Einblenden, bei Karten mit Auswahl ein Knopf je Werkzeug
 * (Wünsche des Autors, 7.12.2026).
 *
 * Rolle im Gesamtbild: reine Funktion für den Kartenfächer der Partie (anbindung/Partiefaecher.tsx).
 * Ob eine Karte spielbar oder aktiv ist, sagt regeln/kartenzustand.ts; ob ein Einsatz geht,
 * regeln/kartendauer.ts. Hier wird nur entschieden, welche Knöpfe mit welchem Text da sind.
 * Abhängigkeiten: regeln/kartendauer.ts, regeln/kartenzustand.ts, schnittstelle/karten.ts.
 */
import {
  auswahlDer,
  einsatzMoeglich,
  gesamtEinsaetze,
  letztesSpiel,
  restEinsaetze,
} from "../regeln/kartendauer";
import type { Kartenbefund, Spiellage } from "../regeln/kartenzustand";
import type { Kartensorte } from "../schnittstelle/karten";
import type { Partiekarten } from "../schnittstelle/spielstand";

/** Ein Knopf der herausgehobenen Karte, noch ohne Text (Schlüssel und Werte). */
export interface Kartenaktion {
  readonly art: "ausspielen" | "einsetzen" | "umschalten";
  /** Bei Karten mit Auswahl: das Werkzeug dieses Knopfes. */
  readonly werkzeug?: string;
  /** Textschlüssel der Spieltexte und seine Werte (der Werkzeugname als Schlüssel `werkzeug`). */
  readonly text: string;
  readonly werte?: Readonly<Record<string, number>>;
  readonly an: boolean;
}

/** Ausspielen, bei Auswahl ein Knopf je Werkzeug. */
function ausspielen(sorte: Kartensorte, an: boolean): Kartenaktion[] {
  const auswahl = auswahlDer(sorte);
  if (auswahl.length === 0) return [{ art: "ausspielen", text: "faecher.ausspielen", an }];
  return auswahl.map((werkzeug) => ({
    art: "ausspielen",
    werkzeug,
    text: "faecher.ausspielenMit",
    an,
  }));
}

/** Einsetzen einer aktiven Karte mit Einsätzen, bei Auswahl je Werkzeug mit eigenem Rest. */
function einsetzen(sorte: Kartensorte, karten: Partiekarten, lage: Spiellage): Kartenaktion[] {
  const spiel = letztesSpiel(karten, sorte.kennung);
  if (!spiel) return [];
  const auswahl = auswahlDer(sorte);
  if (auswahl.length === 0) {
    const werte = { rest: restEinsaetze(sorte, spiel), gesamt: gesamtEinsaetze(sorte) };
    const an = einsatzMoeglich(sorte, spiel, lage);
    return [{ art: "einsetzen", text: "faecher.einsetzen", werte, an }];
  }
  const jeWerkzeug = sorte.dauer?.art === "einsaetze" && sorte.dauer.jeWerkzeug === true;
  return auswahl.map((werkzeug) => ({
    art: "einsetzen",
    werkzeug,
    text: jeWerkzeug ? "faecher.einsetzenMitRest" : "faecher.einsetzenMit",
    werte: jeWerkzeug
      ? { rest: restEinsaetze(sorte, spiel, werkzeug), gesamt: gesamtEinsaetze(sorte, werkzeug) }
      : undefined,
    an: einsatzMoeglich(sorte, spiel, lage, werkzeug),
  }));
}

/**
 * Die Knöpfe zur Karte in ihrem Zustand.
 * Beispiel: Endspielfibel spielbar → drei Knöpfe „Turmregel“, „Opposition“, „Schlüsselfelder“;
 * Waage aktiv, einmal eingesetzt → „Einsetzen (2/3)“; Röntgenblick, Fingerzeig, Gefahrenradar,
 * Abzählen aktiv → „Ausblenden“ (Wunsch des Autors, 7.12.2026: jede Karte, die über mehrere Züge
 * etwas am Brett zeigt, lässt sich an- und ausschalten); gesperrte Karte → Ausspielen, aus.
 */
export function kartenaktionen(
  sorte: Kartensorte,
  befund: Kartenbefund,
  karten: Partiekarten,
  lage: Spiellage,
): Kartenaktion[] {
  if (befund.zustand !== "aktiv") return ausspielen(sorte, befund.zustand === "spielbar");
  const dauer = sorte.dauer;
  if (dauer?.art === "einsaetze") return einsetzen(sorte, karten, lage);
  if ((dauer?.art === "zuege" || dauer?.art === "partie") && dauer.schalter === true) {
    const text = befund.aus === true ? "faecher.einblenden" : "faecher.ausblenden";
    return [{ art: "umschalten", text, an: true }];
  }
  return [];
}
