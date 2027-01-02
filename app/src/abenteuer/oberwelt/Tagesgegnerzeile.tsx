/**
 * Der Gegner des Tages im Tagebuch (Auftrag G, 5.12.2026): oben auf der Aufgabenseite, wer heute
 * herausfordert und wo, mit dem Pfeilknopf wie bei jeder Aufgabe; nach dem Sieg des Tages ohne
 * Pfeil, mit dem Hinweis auf morgen. Vor dem Abspann nichts.
 *
 * Rolle im Gesamtbild: reine Anzeige für oberwelt/TagebuchSeiten.tsx (AufgabenSeite); den Knopf
 * zeichnet die Seite selbst (`pfeil`), damit es ihn nur einmal gibt.
 * Abhängigkeiten: regeln/tagesgegner.ts, regeln/verfolgung.ts, oberwelt/useTagesbrief.ts.
 */
import type { ReactNode } from "react";
import type { Spieldaten } from "../daten/laden";
import {
  TAGESGEGNER,
  gegnerDesTages,
  herausforderungOffen,
  nachDemAbspann,
  tagDesGeraets,
} from "../regeln/tagesgegner";
import { verfolgteLaufendeQuest } from "../regeln/verfolgung";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import { Aufgabenkarte } from "./Aufgabenkarte";
import { nameDesTagesgegners } from "./useTagesbrief";

/**
 * Die Zeile; `pfeil(titel, an)` zeichnet den Zielpfeilknopf. Beispiel: am Tag von Coach Delgado →
 * „Gegner des Tages – Coach Delgado fordert mich heraus (Maple Falls). …“.
 */
export function Tagesgegnerzeile({
  stand,
  daten,
  pfeil,
}: {
  readonly stand: Abenteuerstand;
  readonly daten: Pick<Spieldaten, "gegner" | "orte">;
  readonly pfeil: (titel: string, an: boolean) => ReactNode;
}) {
  if (!nachDemAbspann(stand.dialogvariablen)) return null;
  const jetzt = new Date();
  const tag = tagDesGeraets(jetzt);
  const name = nameDesTagesgegners(daten, jetzt);
  const ortkennung = gegnerDesTages(tag).split(".")[0] ?? "";
  const ort = daten.orte.find((o) => o.kennung === ortkennung);
  const offen = herausforderungOffen(stand.dialogvariablen, tag);
  const titel = tSpiel("tagebuch.tagesgegner.titel");
  return (
    <Aufgabenkarte
      symbol="gegner"
      pfeil={offen && pfeil(titel, verfolgteLaufendeQuest(stand, jetzt) === TAGESGEGNER)}
      titel={titel}
      testid="abenteuer-tagesgegner"
      text={
        offen
          ? tSpiel("tagebuch.tagesgegner.offen", { name, ort: ort ? tSpiel(ort.name) : ortkennung })
          : tSpiel("tagebuch.tagesgegner.besiegt", { name })
      }
    />
  );
}
