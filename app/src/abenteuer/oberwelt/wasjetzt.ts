/**
 * „Was jetzt?“ im Tagebuch: ein Hinweis auf den nächsten Schritt, wenn gerade keine Hauptquest läuft.
 *
 * Warum: Im Spieltest „einstieg“ (15.11.2026, Kind von 11 Jahren ohne Rollenspielerfahrung) stand
 * nach dem Abend mit Mama im Tagebuch nur „Gerade nichts. Ich sehe mich um.“, obwohl die Geschichte
 * weitergeht (die Nacht mit Ambrose, dann Juno an der Bushaltestelle und der Club in der Schule).
 * Zwischen diesen Szenen läuft keine Quest; gute Einsteigerspiele lassen den Spieler dort nie ohne
 * Ziel. Der Hinweis sagt, wohin, in der Stimme des Tagebuchs (ich).
 * Seit dem 1.12.2026 (Spieler-Durchlauf: nach der Versöhnung in Desert Springs wusste der Spieler
 * nicht weiter, alte Nebenquests aus Akt 1 führten in die Irre) gilt das für jede Lücke zwischen zwei
 * Hauptquests: Ist eine Hauptquest erledigt und die nächste in der Reihenfolge der Geschichte noch
 * nicht begonnen, zeigt der Hinweis auf deren Startort (quests.json, `start` mit `art: ort`).
 * Rolle im Gesamtbild: Reine Funktion über Dialogvariablen und Queststand; oberwelt/TagebuchSeiten.tsx
 * zeigt den Text über den Nebenquests, zielsuche.ts (Pfeil) und ansprechziel.ts nehmen das Ziel.
 * Abhängigkeiten: keine.
 */

/** Dialogvariablen des Spielstands (Abenteuerstand.dialogvariablen). */
type Variablen = Readonly<Record<string, number | string | boolean>>;

/** Was der Hinweis vom Queststand braucht (Abenteuerstand.quests). */
interface Queststand {
  readonly kennung: string;
  readonly erledigt: boolean;
}

/** Eine Lücke zwischen zwei Hauptquests: nach `vor`, vor `nach`, mit Text und Ziel. */
export interface Hauptluecke {
  readonly vor: string;
  readonly nach: string;
  readonly text: string;
  readonly ziel: { readonly karte: string; readonly objekt?: string };
}

/**
 * Die Hauptquests in der Reihenfolge der Geschichte (Gesamtsimulation, Lesefassung 1.12.2026),
 * nur dort, wo zwischen zweien eine Lücke liegt; Quests, die eine andere im Gespräch startet
 * (Turnier, Stahlwerker-Club, Mamas Finale), haben keine. Ziel: Startkarte der nächsten Hauptquest.
 */
export const HAUPTLUECKEN: readonly Hauptluecke[] = [
  ["mapleFalls.besserWerden", "cedarCreek.clubkampf", "cedarCreek", "cedarCreek.aussen"],
  ["cedarCreek.clubkampf", "riverton.parkclub", "riverton", "wegCedarRiverton.zedernwald"],
  ["ironwood.clubkampf", "siliconBay.akademie", "siliconBay", "wegIronwoodSilicon.raststaette"],
  ["siliconBay.akademie", "portDelacroix.tiefpunkt", "portDelacroix", "portDelacroix.turnhalle"],
  [
    "portDelacroix.tiefpunkt",
    "desertSprings.versoehnung",
    "desertSprings",
    "wegDelacroixDesert.canyonpfad",
  ],
  ["desertSprings.versoehnung", "summitCity.endspiel", "summitCity", "wegDesertSummit.diner"],
  [
    "summitCity.endspiel",
    "crossroads.treffpunkt",
    "crossroads",
    "wegSummitCrossroads.geysirbecken",
  ],
  ["crossroads.treffpunkt", "pinewoodCamp.sommercamp", "pinewood", "wegCrossroadsPinewood.huetten"],
  ["pinewoodCamp.sommercamp", "ghostTown.fernpartie", "ghostTown", "ghostTown.aussen"],
  ["ghostTown.fernpartie", "capitalArena.meisterschaft", "capitalArena", "capitalArena.aussen"],
].map(([vor, nach, text, karte]) => ({
  vor: vor ?? "",
  nach: nach ?? "",
  text: `tagebuch.wasJetzt.${text ?? ""}`,
  ziel: { karte: karte ?? "" },
}));

/** Vor der Capital Arena, solange der Weg am Leuchtturm noch zu ist (Hauptchat, 24.12.2026). */
export const LUECKE_LEUCHTTURM = "tagebuch.wasJetzt.capitalArenaLeuchtturm";

/**
 * Der Textschlüssel einer Lücke. Sonderfall: Vor der Capital Arena nennt der Hinweis den Mann am
 * Leuchtturm, bis der Held mit ihm gesprochen hat (abeGetroffen); erst dann öffnet sich der Weg.
 */
function lueckentext(luecke: Hauptluecke, variablen: Variablen): string {
  const vorDemTurm = luecke.nach === "capitalArena.meisterschaft" && !variablen["abeGetroffen"];
  return vorDemTurm ? LUECKE_LEUCHTTURM : luecke.text;
}

/**
 * Die Lücke zwischen zwei Hauptquests, in der der Spieler jetzt steht, oder undefined.
 * Beispiel: „Wieder zusammen“ erledigt, „Die Wahrheit des Endspiels“ nicht begonnen → die Lücke
 * mit „tagebuch.wasJetzt.summitCity“. Die späteste passende Lücke gewinnt.
 */
export function hauptluecke(quests: readonly Queststand[]): Hauptluecke | undefined {
  const erledigt = new Set(quests.filter((q) => q.erledigt).map((q) => q.kennung));
  const bekannt = new Set(quests.map((q) => q.kennung));
  return [...HAUPTLUECKEN].reverse().find((l) => erledigt.has(l.vor) && !bekannt.has(l.nach));
}

/**
 * Der Textschlüssel des Hinweises für die Lücke zwischen zwei Quests, oder null (dann bleibt es bei
 * „Gerade nichts“). Der Aufrufer zeigt ihn nur, solange keine Hauptquest läuft.
 * Eingaben: die Dialogvariablen und die Queststände. Ausgabe: Schlüssel in texte/de.json.
 * Beispiel: nach dem Abend mit Mama (ersterAbendGesehen) und vor der Nacht →
 * „tagebuch.wasJetzt.ersteNacht“; nach der Nacht, Juno noch nicht getroffen →
 * „tagebuch.wasJetzt.juno“; Juno getroffen, Club noch nicht → „tagebuch.wasJetzt.club“; danach die
 * Lücken zwischen den Hauptquests (HAUPTLUECKEN).
 */
export function wasJetzt(variablen: Variablen, quests: readonly Queststand[] = []): string | null {
  if (!variablen["ersterAbendGesehen"]) return null;
  if (!variablen["ersteNachtGesehen"]) return "tagebuch.wasJetzt.ersteNacht";
  if (variablen["clubBeigetreten"]) {
    const luecke = hauptluecke(quests);
    return luecke ? lueckentext(luecke, variablen) : null;
  }
  return variablen["junoGetroffen"] ? "tagebuch.wasJetzt.club" : "tagebuch.wasJetzt.juno";
}
