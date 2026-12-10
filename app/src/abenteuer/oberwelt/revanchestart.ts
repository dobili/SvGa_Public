/**
 * Partieauftrag einer Revanche aus der Gegnergalerie (Wunsch des Autors, 6.12.2026; Regeln und
 * Gründe in regeln/revanche.ts).
 *
 * Rolle im Gesamtbild: Der Knopf „Revanche“ im Tagebuch (oberwelt/Gegnergalerie.tsx) ruft über
 * Oberwelt.tsx diese Funktion; die Oberwelt startet den Auftrag wie jede Partie über die Deckwahl
 * (hier nur die Bedenkzeit, Karten sind aus). Es gibt keine Begegnung in begegnungen.json: Die
 * Kennung „revanche.<Gegnerprofil>“ sagt regeln/rueckweg.ts, dass nur die Bilanz zählt.
 * Stärke: genau wie in der Geschichte. Ein Bot der App spielt fest wie dort
 * (regeln/herausforderer.ts); alle anderen nach ihrem Profil gegen die Abenteuerwertung (R2, R3),
 * im zweiten Durchlauf mit Aufschlag (R10), aber ohne Zustand: keine Ablenkung, keine
 * Überheblichkeit, denn beides gehört zu einer Szene der Geschichte.
 * Abhängigkeiten: regeln/revanche.ts, regeln/gegnerstaerke.ts, regeln/herausforderer.ts,
 * oberwelt/auftraege.ts, anbindung/partiestart.ts.
 */
import { gegnerVon } from "../../engine/gegner";
import { ausgleichsfarbe } from "../regeln/farbausgleich";
import type { Spieldaten } from "../daten/laden";
import { gerechneteStaerke } from "../regeln/gegnerstaerke";
import { staerkeDesHerausforderers } from "../regeln/herausforderer";
import { begegnungDerRevanche, OHNE_REVANCHE } from "../regeln/revanche";
import type { Gegnerprofil, Gegnerzustand } from "../schnittstelle/gegnerprofil";
import type { Partieauftrag } from "../schnittstelle/partie";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { postGameAufschlag } from "./auftraege";

/** Basis der Wiederholungsmarke hinter „#“ (wie oberwelt/auftraege.ts). */
const MARKENBASIS = 36;

/** Zustand einer Revanche: normal. */
const NORMAL: Gegnerzustand = {
  haeufigkeitsfaktor: 1,
  grund: null,
  analysiert: false,
  ueberheblich: 1,
};

/**
 * Die Revanche gegen ein Gegnerprofil: ganze Partie aus der Grundstellung, Farbe gelost,
 * Bedenkzeit nach Wahl, ohne Karten. Null, wenn das Profil fehlt oder keine Revanche hat.
 * Beispiel: „ironwood.bigJoe“ → Begegnung „revanche.ironwood.bigJoe“, Stärke E + 400.
 */
export function auftragDerRevanche(
  gegner: string,
  daten: Pick<Spieldaten, "gegner">,
  stand: Abenteuerstand,
  jetzt: Date,
  zufall: () => number = Math.random,
): Partieauftrag | null {
  const eintrag = daten.gegner.find((g) => g.kennung === gegner);
  if (!eintrag || gegner in OHNE_REVANCHE) return null;
  // Die Formen stimmen, das Schema hat sie geprüft (wie profilAus in oberwelt/auftraege.ts).
  const profil = eintrag as unknown as Gegnerprofil;
  const bot = profil.staerke.art === "bot" ? gegnerVon(profil.staerke.bot) : null;
  const staerke = bot
    ? staerkeDesHerausforderers(bot)
    : gerechneteStaerke(
        profil,
        NORMAL,
        { aktuell: stand.wertung, eingang: stand.eingangswertung },
        postGameAufschlag(stand),
      );
  const begegnung = begegnungDerRevanche(gegner);
  return {
    kennung: `${begegnung}#${jetzt.getTime().toString(MARKENBASIS)}`,
    begegnung,
    profil,
    zustand: NORMAL,
    staerke,
    farbe: ausgleichsfarbe(stand.farbbilanz ?? 0, zufall), // regeln/farbausgleich.ts
    format: { art: "partie" },
    startstellung: { art: "grundstellung" },
    deck: { karten: [] },
    kartenErlaubt: false,
    zaehltFuerApp: true,
    uhr: null,
    zeitwahl: true,
  };
}
