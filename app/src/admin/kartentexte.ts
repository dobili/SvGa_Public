/**
 * Texte des Reiters „Karten“ im Dashboard (Karten.tsx, Karteneditor, 20.12.2026).
 *
 * Warum eine eigene Datei: texte.ts gehört den übrigen Reitern; so bleibt der Eingriff dort klein.
 * Das Dashboard ist nur für den Autor und bleibt deutsch (wie texte.ts).
 * Abhängigkeiten: worker/editor.ts (Stände, nur Typ).
 */
import type { Editorstand } from "../../worker/editor";
import type { Pinstand } from "../../worker/editorpins";

export const KARTENTEXTE = {
  erklaerung:
    "Der Karteneditor mit den Karten und Bildern des aktuellen Pakets. „An den Chat schicken“ legt deine Änderungen hier ab; ein Chat arbeitet sie ein und schreibt den Bericht dazu.",
  oeffnen: "Editor öffnen",
  einsendungen: "Einsendungen",
  kopf: "Nr. {id} vom {zeit}",
  ohneKarten: "nur Übergänge oder Katalog",
  ohneBericht: "Noch kein Bericht.",
  laden: "Lade Einsendungen …",
  keine: "Noch keine Einsendungen.",
  fehler: "Die Einsendungen ließen sich nicht laden.",
  pins: "Pins",
  pinstand: {
    offen: "offen",
    beantwortet: "beantwortet",
    erledigt: "erledigt",
  } satisfies Record<Pinstand, string>,
  stand: {
    neu: "neu",
    eingearbeitet: "eingearbeitet",
    konflikt: "Konflikt",
  } satisfies Record<Editorstand, string>,
};
