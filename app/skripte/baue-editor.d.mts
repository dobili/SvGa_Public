// Typen zu skripte/baue-editor.mjs, damit der Bautest (src/admin/baueEditor.test.ts) sie ohne any nutzt.

/** Größte Datei des Editors in Bytes (unter der Grenze von Cloudflare, 25 MiB). */
export declare const GROESSTE_DATEI: number;

/** Befunde zu einem gebauten Editor (leer = in Ordnung). */
export declare function pruefeEditor(ordner: string): Promise<string[]>;
