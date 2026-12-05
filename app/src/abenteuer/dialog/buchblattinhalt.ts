/**
 * Inhalt des Blattes „Im Buch nachlesen“ (Auftrag H, 5.12.2026): Glossareintrag, Abbildung und ihr
 * Kapitel zu einer Buchstelle laden.
 *
 * Rolle im Gesamtbild: dialog/Buchblatt.tsx zeigt, was diese Datei lädt. Eigene Datei ohne
 * Oberfläche, damit das Laden ohne Browser testbar ist. Wird nur in Fassungen mit Buch aufgerufen
 * (dialog/buchstelle.ts, buchVorhanden); Chessfare allein greift nie auf diese Buchdaten zu.
 * Abhängigkeiten: daten/laden.ts, dialog/buchstelle.ts.
 */
import {
  ladeGlossar,
  ladeKapitel,
  type Abbildung,
  type Glossareintrag,
  type Kapitel,
} from "../../daten/laden";
import { abbildungDerStelle, kapitelDerAbbildung, type Buchstelle } from "./buchstelle";

/** Was das Blatt zeigt: Glossareintrag, Abbildung und ihr Kapitel (jedes kann fehlen). */
export interface Blattinhalt {
  readonly eintrag: Glossareintrag | null;
  readonly abbildung: Abbildung | null;
  readonly kapitel: Kapitel | null;
}

/**
 * Lädt Glossareintrag und Abbildung einer Buchstelle; nur das Kapitel der Abbildung, nicht alle.
 * Beispiel: { Gabel, 7.2 } → Eintrag „Gabel“, Abb. 7.2 aus Kapitel 7.
 * Sonderfälle: Begriff ohne Eintrag → eintrag null; Abbildung, die das Kapitel nicht hat →
 * abbildung null (das Blatt zeigt dann nur den Text).
 */
export async function ladeBlattinhalt(stelle: Buchstelle): Promise<Blattinhalt> {
  const eintrag = stelle.begriff
    ? ((await ladeGlossar()).eintraege.find((e) => e.begriff === stelle.begriff) ?? null)
    : null;
  const nummer = abbildungDerStelle(stelle, eintrag);
  const kapitelnummer = nummer ? kapitelDerAbbildung(nummer) : null;
  if (kapitelnummer === null) return { eintrag, abbildung: null, kapitel: null };
  const kapitel = await ladeKapitel(kapitelnummer);
  return { eintrag, abbildung: kapitel.abbildungen.find((a) => a.id === nummer) ?? null, kapitel };
}
