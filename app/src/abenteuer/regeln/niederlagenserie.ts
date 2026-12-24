/**
 * Niederlagen in Folge gegen einen Clubchef, für den Trost danach (Regel R34, Punkt 5, 24.12.2026).
 *
 * Warum: Nach jeder verlorenen Clubpartie sagten Clubchef und Ambrose Wort für Wort dasselbe. Jetzt
 * wählt Ink die Fassung nach der Länge der Partie und der Zahl der Versuche; ab der dritten Niederlage
 * in Folge schlägt Ambrose eine Karte vor (nur ein Vorschlag, keine Sperre).
 * Rolle im Gesamtbild: regeln/dialogvariablen.ts (variablenAusBesitz) setzt die Zahlen beim Öffnen
 * jedes Dialogs aus dem Protokoll der Partien; im Spielstand steht nichts Neues.
 * Abhängigkeiten: keine.
 */

/** Kennung des Clubchefs → Variable in Ink. */
const CLUBCHEFS: Readonly<Record<string, string>> = {
  "mapleFalls.coachDelgado": "serieMapleFallsClubkampf",
  "cedarCreek.okafor": "serieCedarCreekClubkampf",
  "riverton.slick": "serieRivertonClubkampf",
  "ironwood.bigJoe": "serieIronwoodClubkampf",
  "siliconBay.lin": "serieSiliconBayClubkampf",
  "portDelacroix.odile": "seriePortDelacroixClubkampf",
  "desertSprings.mira": "serieDesertSpringsClubkampf",
  "summitCity.ward": "serieSummitCityClubkampf",
};

/** Ein Eintrag des Protokolls, soweit er hier zählt. */
interface Protokolleintrag {
  readonly gegner: string;
  readonly ergebnis: { readonly ausgang: string };
}

/** Niederlagen seit dem letzten Sieg oder Remis; abgebrochene Partien zählen nicht. */
function serieGegen(protokoll: readonly Protokolleintrag[], gegner: string): number {
  let serie = 0;
  for (const e of protokoll) {
    if (e.gegner !== gegner || e.ergebnis.ausgang === "abgebrochen") continue;
    serie = e.ergebnis.ausgang === "niederlage" ? serie + 1 : 0;
  }
  return serie;
}

/**
 * Die Serien aller Clubchefs. Beispiel: Sieg, dann zwei Niederlagen gegen Mrs. Okafor →
 * serieCedarCreekClubkampf 2. Gesetzt wird nur, gegen wen schon gespielt wurde, auch die 0 nach einem
 * Sieg: Ink gibt die Zahl nach dem Dialog zurück in den Stand, dort bliebe sonst die alte stehen.
 */
export function serienvariablen(protokoll: readonly Protokolleintrag[]): Record<string, number> {
  return Object.fromEntries(
    Object.entries(CLUBCHEFS)
      .filter(([gegner]) => protokoll.some((e) => e.gegner === gegner))
      .map(([gegner, name]) => [name, serieGegen(protokoll, gegner)]),
  );
}
