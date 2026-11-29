// Typen zu skripte/editortiefe.mjs, damit der Komponententest sie ohne any nutzen kann.

/** Pfad des Bündels im Karteneditor (werkzeuge/karteneditor/js/apptiefe.js). */
export const ZIEL: string;

/** Das Bündel der Tiefenregel der App als Text, wie es in ZIEL stehen muss. */
export function buendel(): Promise<string>;
