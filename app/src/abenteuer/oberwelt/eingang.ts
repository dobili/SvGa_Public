/**
 * Eingangsdialog einer Karte: ein Dialog, der beim Betreten von selbst läuft (Feld `eingang` in
 * orte.json), solange seine Bedingung gilt.
 *
 * Rolle im Gesamtbild: Die Oberwelt (oberwelt/Oberwelt.tsx) fragt nach dem Laden einer Karte hier
 * nach und öffnet den Dialog wie einen angesprochenen Auslöser. Die Bedingung schreibt der Dialog
 * selbst falsch (etwa `einleitungGesehen = true`), sonst liefe er bei jedem Betreten.
 * Warum: Wunsch des Autors (19.11.2026): Das Spiel beginnt mit einer Einleitung vor dem Haus und
 * dem Gespräch mit Mama im Wohnzimmer, statt den Spieler auf den Dachboden zu werfen.
 * Ankunft zu Fuß (26.11.2026): Ein Übergang mit `nachher` (orte.json) merkt sich seinen Dialog
 * hier, wechselt die Karte, und der Dialog läuft dann auf der Zielkarte wie ein Eingang. So sieht
 * man, was der Ankunftstext beschreibt, und die Kamera kann dorthin schwenken (schwenk.ts).
 * Abhängigkeiten: regeln/bedingung.ts (Sprache der Bedingungen), daten/laden.ts (Ortdaten).
 */
import type { RefObject } from "react";
import type { Ortdaten } from "../daten/laden";
import { erfuellt } from "../regeln/bedingung";
import { ortsvariablen } from "../regeln/ortstreue";
import { stundeJetzt } from "../regeln/spieluhr";
import { mitVorstellung, vorgestellt, vorstellungsschluessel } from "../regeln/vorstellungen";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { kartenfassung } from "./kartenfassung";

/**
 * Der Dialog („datei.knoten“), der beim Betreten dieser Karte von selbst läuft, oder null.
 *
 * Eingaben: Ort, Kennung der Karte und die Dialogvariablen des Spielstands.
 * Beispiel: mapleFalls.aussen mit {} → „maple-falls-aussen.einleitung“; mit
 * { einleitungGesehen: true } → null. Sonderfälle: Karte ohne `eingang` oder unbekannte Karte → null.
 */
export function eingangsdialog(
  ort: Ortdaten,
  karte: string,
  variablen: Readonly<Record<string, unknown>>,
): string | null {
  const eingang = ort.karten.find((k) => k.kennung === karte)?.eingang;
  if (!eingang) return null;
  return erfuellt(eingang.wenn, variablen) ? eingang.dialog : null;
}

/**
 * Baut sich die Karte neu auf, wenn eine Reise auf ihr selbst endet? Ja, wenn das Gespräch ihre
 * Fassung umgeschaltet hat oder jetzt ihr Eingangsdialog ansteht; er läuft nur beim Aufbau.
 * Warum (Befund der Prüfung, 25.12.2026): Wer Mama im Wohnzimmer ansprach, kam nach Neujahr auf
 * dieselbe Karte zurück, und ihr Gespräch über die Fahrt nach Silicon Bay blieb aus.
 * Eingaben: Ort und Karte des Ziels, die Dialogvariablen und die Fassung, die gerade steht.
 * Beispiel: mapleFalls.wohnzimmer mit weihnachtenGesehen → true; Steg über die Schleuse → false.
 */
export function neuNachReise(
  ziel: { readonly ort: Ortdaten; readonly karte: Ortdaten["karten"][number] },
  variablen: Readonly<Record<string, number | string | boolean>>,
  zustand: string | null,
): boolean {
  if (kartenfassung(ziel.karte, variablen).zustand !== zustand) return true;
  return eingangsdialog(ziel.ort, ziel.karte.kennung, variablen) !== null;
}

/** Der Dialog einer Ankunft zu Fuß, der nach dem Wechsel laufen soll (einer zur Zeit). */
let ankunft: string | null = null;

/**
 * Läuft der Dialog dieses Übergangs nach dem Wechsel? Ja mit `nachher`, wenn seine Bedingung gilt
 * (sonst bleibt der Held, und der Dialog sagt, warum: wie bisher vor dem Wechsel). Merkt ihn vor.
 * Beispiel: weiterCedar (nachher) → true, „cedar-creek-aussen.ankunft_zu_fuss“ ist vorgemerkt.
 */
export function ankunftNachher(
  uebergang: { readonly dialog?: string; readonly nachher?: boolean; readonly wenn?: string },
  bedingungen: Readonly<Record<string, unknown>>,
): boolean {
  if (!uebergang.nachher || !uebergang.dialog) return false;
  if (uebergang.wenn && !erfuellt(uebergang.wenn, bedingungen)) return false;
  ankunft = uebergang.dialog;
  return true;
}

/**
 * Der Dialog beim Betreten: eine vorgemerkte Ankunft (einmal), sonst der Eingang der Karte.
 * Eingaben und Sonderfälle wie eingangsdialog.
 */
export function dialogBeimBetreten(
  ort: Ortdaten,
  karte: string,
  variablen: Readonly<Record<string, unknown>>,
): string | null {
  const vorgemerkt = ankunft;
  ankunft = null;
  return vorgemerkt ?? eingangsdialog(ort, karte, variablen);
}

/**
 * Beim Betreten einer Karte: merkt sie (in ihrer Fassung) im Spielstand als betreten und öffnet
 * den Dialog beim Betreten, mit der Angabe, ob die Karte vorher schon betreten war. Dann läuft eine
 * reine Vorstellung nicht noch einmal (Wunsch des Autors, 10.12.2026; useDialogende.ts fragt
 * dialog/vorstellung.ts). Der Dialog bekommt die Ortsvariablen wie ein angesprochener Auslöser
 * (Tageszeit nach der Uhr), sonst gälten die des letzten Gesprächs (Nachtrag 25.12.2026: Das Schild am
 * Werkstor zeigte abends den Tag).
 * Eingaben: die geladene Welt, Ref auf den Stand und Schreiben (Oberweltkern), Öffnen des Dialogs.
 */
export function betrittKarte(
  w: { readonly ort: Ortdaten; readonly kennung: string; readonly zustand: string | null },
  k: {
    readonly standRef: RefObject<Abenteuerstand | null>;
    readonly schreibe: (neu: Abenteuerstand) => void;
  },
  oeffne: (verweis: string, amUebergang: boolean, schonBetreten: boolean) => void,
): void {
  const stand = k.standRef.current;
  const schluessel = vorstellungsschluessel(w.kennung, w.zustand);
  const schonBetreten = stand !== null && vorgestellt(stand, schluessel);
  if (stand && !schonBetreten) k.schreibe(mitVorstellung(stand, schluessel));
  // Neu geladen mitten in einem Gespräch: Das öffnet sich wieder (nachergebnis.ts), nicht beide.
  if (stand?.rueckmeldungOffen) return;
  const dialog = dialogBeimBetreten(w.ort, w.kennung, stand?.dialogvariablen ?? {});
  if (!dialog) return;
  const jetzt = k.standRef.current;
  if (jetzt) {
    const lage = ortsvariablen(undefined, stundeJetzt(jetzt));
    k.schreibe({ ...jetzt, dialogvariablen: { ...jetzt.dialogvariablen, ...lage } });
  }
  oeffne(dialog, false, schonBetreten);
}
