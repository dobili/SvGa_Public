// Begründete Ausnahmen der Startpfad-Prüfung (src/bau/startpfad.ts).
//
// Rolle im Gesamtbild: Code aus src/abenteuer/, der in der Buch-Fassung beim Start geladen werden
// darf. Jede Ausnahme braucht einen Grund; eine Ausnahme, auf die kein Modul mehr passt, lässt den
// Bau scheitern, damit die Liste nicht veraltet.
// Abhängigkeiten: keine.

/** Eine Ausnahme: Modul (relativ zu src/) oder Ordner (mit „/“ am Ende) und der Grund. */
export interface Startpfadausnahme {
  readonly muster: string;
  readonly grund: string;
}

/** Die Ausnahmen (Stand 4.12.2026). */
export const STARTPFAD_AUSNAHMEN: readonly Startpfadausnahme[] = [
  {
    muster: "abenteuer/schnittstelle/",
    grund:
      "Vertrag zwischen App und Spiel (docs/spiel/04_Architektur.md): Typen, Kennungen der " +
      "Ansichten (ANSICHT_ABENTEUER für Leiste und Sprünge) und die Vorgaben, mit denen der " +
      "Speicher den Spielstand liest (ABENTEUER_VERSION, STARTPOSITION, A_START, Heldfiguren). " +
      "Keine Spielregeln, zusammen etwa 0,5 KB; der Speicher liest jeden Stand, auch in der " +
      "Buch-Fassung (gemeinsamer Gerätespeicher mit Chessfare), und darf ihn nicht verlieren.",
  },
];
