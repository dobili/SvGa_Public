/**
 * Welche Stimme des Geräts Ambrose liest: passend zur Spielsprache, möglichst männlich, alt oder
 * tief und auf dem Gerät (offline), sonst die Vorgabe des Geräts.
 *
 * Rolle im Gesamtbild: Teil von Ambroses Stimme (ton/vorleser.ts). Die Sprachausgabe des Browsers
 * (Web Speech API) sagt nicht, ob eine Stimme männlich ist; erkennbar ist es nur am Namen
 * (Apple „Grandpa“, „Martin“, „Daniel“, Microsoft „Conrad“, Google „UK English Male“). Die Wahl
 * bewertet deshalb Namen nach festen Listen; was unbekannt ist, zählt neutral. Spielerei-Stimmen
 * von Apple („Bubbles“, „Zarvox“) fallen weg. Reine Funktionen, ohne Gerät prüfbar.
 * Abhängigkeiten: keine.
 */

/** Was die Wahl von einer Stimme des Geräts braucht (Teil von SpeechSynthesisVoice). */
export interface Geraetestimme {
  readonly name: string;
  readonly lang: string;
  readonly voiceURI: string;
  readonly localService: boolean;
  readonly default: boolean;
}

/** Namensteile alter Männerstimmen (Apple „Grandpa“, deutsch „Großvater“): am besten für Ambrose. */
const ALT_MAENNLICH = ["grandpa", "großvater", "grossvater", "opa"];
/** Namensteile, die eine Männerstimme verraten (Hersteller nennen es so). */
const MAENNLICH_WOERTER = ["male", "männlich", "maennlich", "mann"];
/** Bekannte Männerstimmen (Apple, Microsoft, Google und Android-Kennungen mit Namen). */
const MAENNERNAMEN = [
  "martin",
  "markus",
  "yannick",
  "viktor",
  "conrad",
  "stefan",
  "killian",
  "florian",
  "ralf",
  "daniel",
  "alex",
  "fred",
  "arthur",
  "aaron",
  "gordon",
  "oliver",
  "tom",
  "rishi",
  "lee",
  "david",
  "mark",
  "george",
  "guy",
  "ryan",
  "christopher",
  "eric",
  "roger",
  "brian",
  "andrew",
  "thomas",
  "james",
  "william",
  "reed",
  "eddy",
];
/** Bekannte Frauenstimmen; sie kommen nur zum Zug, wenn es nichts anderes gibt. */
const FRAUENNAMEN = [
  "female",
  "weiblich",
  "anna",
  "helena",
  "petra",
  "katja",
  "hedda",
  "amala",
  "seraphina",
  "marlene",
  "vicki",
  "samantha",
  "karen",
  "moira",
  "tessa",
  "fiona",
  "victoria",
  "allison",
  "ava",
  "susan",
  "serena",
  "kate",
  "zira",
  "hazel",
  "libby",
  "sonia",
  "jenny",
  "aria",
  "grandma",
  "großmutter",
  "oma",
  "sandy",
  "shelley",
  "flo",
  "kathy",
];
/** Apples Spielerei-Stimmen: für einen ernsten alten Herrn ungeeignet. */
const SPIELEREI = [
  "albert",
  "bad news",
  "bahh",
  "bells",
  "boing",
  "bubbles",
  "cellos",
  "good news",
  "jester",
  "organ",
  "superstar",
  "trinoids",
  "whisper",
  "wobble",
  "zarvox",
  "junior",
  "ralph",
  "rocko",
];

/** Punkte der Bewertung; höher ist besser. */
const PUNKTE = {
  altMaennlich: 40,
  maennlich: 25,
  weiblich: -25,
  spielerei: -100,
  aufDemGeraet: 6,
  vorgabeDesGeraets: 2,
  genaueRegion: 1,
} as const;

/** Bevorzugte Region je Sprache (Ambrose stammt aus Louisiana; Deutsch aus Deutschland). */
const REGION: Readonly<Record<string, string>> = { de: "de-de", en: "en-us" };

/** Sprachkürzel einheitlich: klein, Unterstrich als Bindestrich (Android meldet „de_DE“). */
function kuerzel(lang: string): string {
  return lang.toLowerCase().replace(/_/g, "-");
}

/**
 * Passt die Stimme zur Spielsprache? Vergleicht die Grundsprache („de“ in „de-AT“, „de_DE“).
 * Beispiel: sprichtSprache({ lang: "de_DE" }, "de") → true; „en-GB“ zu „de“ → false.
 */
export function sprichtSprache(stimme: Pick<Geraetestimme, "lang">, sprache: string): boolean {
  return kuerzel(stimme.lang).split("-")[0] === kuerzel(sprache).split("-")[0];
}

/** Die Stimmen in der Spielsprache, wie das Gerät sie meldet (Reihenfolge des Geräts). */
export function stimmenFuer<T extends Geraetestimme>(
  stimmen: readonly T[],
  sprache: string,
): readonly T[] {
  return stimmen.filter((s) => sprichtSprache(s, sprache));
}

/** Enthält der Name eines der Wörter (als Wortanfang, damit „Tom“ nicht in „Tomás“ steckt …)? */
function nennt(name: string, woerter: readonly string[]): boolean {
  const klein = ` ${name.toLowerCase()} `;
  return woerter.some((w) => new RegExp(`[^\\p{L}]${w.trim()}(?![\\p{L}])`, "u").test(klein));
}

/**
 * Wie gut passt eine Stimme zu Ambrose? Alter Mann vor Mann vor unbekannt vor Frau; Stimmen auf
 * dem Gerät (offline) und die Vorgabe des Geräts ein wenig vorn.
 * Beispiel: „Grandpa (Deutsch (Deutschland))“ 46, „Anna“ −19, „Google Deutsch“ 0.
 */
export function stimmpunkte(stimme: Geraetestimme, sprache: string): number {
  const name = stimme.name;
  let punkte = 0;
  if (nennt(name, SPIELEREI)) punkte += PUNKTE.spielerei;
  if (nennt(name, ALT_MAENNLICH)) punkte += PUNKTE.altMaennlich;
  else if (nennt(name, MAENNLICH_WOERTER) || nennt(name, MAENNERNAMEN)) punkte += PUNKTE.maennlich;
  else if (nennt(name, FRAUENNAMEN)) punkte += PUNKTE.weiblich;
  if (stimme.localService) punkte += PUNKTE.aufDemGeraet;
  if (stimme.default) punkte += PUNKTE.vorgabeDesGeraets;
  if (kuerzel(stimme.lang) === REGION[kuerzel(sprache).split("-")[0] ?? ""]) {
    punkte += PUNKTE.genaueRegion;
  }
  return punkte;
}

/**
 * Die Stimme, mit der Ambrose liest: die gewählte (Kennung `gewaehlt`, voiceURI), wenn das Gerät
 * sie in der Spielsprache hat, sonst die mit den meisten Punkten. Null, wenn das Gerät keine
 * Stimme in der Sprache hat (dann bleibt der Schalter grau).
 * Beispiel: iPhone auf Deutsch mit „Anna“ und „Martin“, nichts gewählt → „Martin“.
 * Sonderfall: Gleichstand entscheidet die Reihenfolge des Geräts.
 */
export function waehleStimme<T extends Geraetestimme>(
  stimmen: readonly T[],
  sprache: string,
  gewaehlt = "",
): T | null {
  const passend = stimmenFuer(stimmen, sprache);
  const eigene = gewaehlt ? passend.find((s) => s.voiceURI === gewaehlt) : undefined;
  if (eigene) return eigene;
  let beste: T | null = null;
  let bestePunkte = -Infinity;
  for (const s of passend) {
    const p = stimmpunkte(s, sprache);
    if (p > bestePunkte) [beste, bestePunkte] = [s, p];
  }
  return beste;
}
