/**
 * Text einer Dialogzeile zum Vorlesen herrichten: Zeichen, die die Sprachausgabe stolpern lassen,
 * fort; Zugnotation in Worte („Sf3“ → „Springer f3“, „Txd7“ → „Turm schlägt d7“).
 *
 * Rolle im Gesamtbild: Ambroses Stimme (ton/vorleser.ts) liest, was im Dialog steht. Der Text
 * kommt fertig aus Ink (dialog/geschichte.ts: Platzhalter wie {held} sind schon ersetzt), kann aber
 * Anführungszeichen, Gedankenstriche, Auslassungspunkte, Pfeile (Wegweiser „↑“), Reste von
 * Platzhaltern und Züge in Kurzschrift tragen (Ambroses Erinnerung an London 1851:
 * „Ich nahm: 37. Txd7.“, „39. Dg3+“). Ohne Aufbereitung liest die Stimme „T x d 7“ oder
 * „Anführungszeichen“. Reine Funktionen, ohne Oberfläche prüfbar (vorlesetext.test.ts).
 * Abhängigkeiten: keine.
 */

/** Sprachen, für die es Wörter der Zugnotation gibt; andere lesen sich wie Englisch. */
type Notationssprache = "de" | "en";

/** Die Wörter für Züge in einer Sprache. */
interface Zugwoerter {
  /** Figurbuchstabe der Kurzschrift → Name der Figur. */
  readonly figuren: Readonly<Record<string, string>>;
  readonly bauer: string;
  readonly schlaegt: string;
  readonly schach: string;
  readonly matt: string;
  readonly kurzeRochade: string;
  readonly langeRochade: string;
  /** Vor der Figur, in die ein Bauer umgewandelt wird: „e8, Umwandlung in Dame“. */
  readonly umwandlung: string;
  /** Vor der Zugnummer: „37. Txd7“ → „Zug 37: Turm schlägt d7“. */
  readonly zug: string;
  readonly und: string;
}

/**
 * Regel: Kapitel 0, Notation (deutsche Figurbuchstaben K, D, T, L, S; englisch K, Q, R, B, N).
 * Der Bauer hat keinen Buchstaben; „B“ ist im Deutschen nicht üblich und hieße im Englischen Läufer.
 */
const WOERTER: Readonly<Record<Notationssprache, Zugwoerter>> = {
  de: {
    figuren: { K: "König", D: "Dame", T: "Turm", L: "Läufer", S: "Springer" },
    bauer: "Bauer",
    schlaegt: "schlägt",
    schach: "Schach",
    matt: "matt",
    kurzeRochade: "kurze Rochade",
    langeRochade: "lange Rochade",
    umwandlung: "Umwandlung in",
    zug: "Zug",
    und: "und",
  },
  en: {
    figuren: { K: "King", Q: "Queen", R: "Rook", B: "Bishop", N: "Knight" },
    bauer: "pawn",
    schlaegt: "takes",
    schach: "check",
    matt: "mate",
    kurzeRochade: "castles kingside",
    langeRochade: "castles queenside",
    umwandlung: "promotes to",
    zug: "Move",
    und: "and",
  },
};

/** Schachfiguren als Zeichen (♔ bis ♟) → Buchstabe der Kurzschrift je Sprache. */
const FIGURZEICHEN: Readonly<Record<Notationssprache, Readonly<Record<string, string>>>> = {
  de: {
    "♔": "K",
    "♚": "K",
    "♕": "D",
    "♛": "D",
    "♖": "T",
    "♜": "T",
    "♗": "L",
    "♝": "L",
    "♘": "S",
    "♞": "S",
  },
  en: {
    "♔": "K",
    "♚": "K",
    "♕": "Q",
    "♛": "Q",
    "♖": "R",
    "♜": "R",
    "♗": "B",
    "♝": "B",
    "♘": "N",
    "♞": "N",
  },
};

/** Die Sprache der Zugwörter zu einem Sprachkürzel („de“, „de-DE“, „en-US“). */
function notationssprache(sprache: string): Notationssprache {
  return sprache.toLowerCase().startsWith("de") ? "de" : "en";
}

/**
 * Ein Zug in Kurzschrift: Rochade oder [Figur][Ausgangslinie][Ausgangsreihe][x|:]Zielfeld
 * [=Umwandlung][+|++|#][!?-Zeichen]. Vor und nach dem Zug steht kein Buchstabe und keine Ziffer,
 * damit Wörter („Da“, „K2“, „A4“) unberührt bleiben. Zugnummern davor („37.“, „1…“) gehören dazu.
 */
function zugmuster(figurbuchstaben: string): RegExp {
  const f = `[${figurbuchstaben}]`;
  return new RegExp(
    String.raw`(?<![\p{L}\p{N}])(?:(\d{1,3})\.(?:\.\.|…)?\s?)?` +
      String.raw`(?:(O-O-O|0-0-0|O-O|0-0)|(${f})?([a-h])?([1-8])?([x:])?([a-h][1-8])(?:=?(${f}))?)` +
      String.raw`(\+\+|\+|#)?(?:!!|\?\?|!\?|\?!)?(?![\p{L}\p{N}])`,
    "gu",
  );
}

/** Ein erkannter Zug als Worte. Beispiel (de): Figur „T“, schlägt, Ziel „d7“ → „Turm schlägt d7“. */
function zugInWorten(w: Zugwoerter, teile: readonly (string | undefined)[]): string {
  const [nummer, rochade, figur, linie, reihe, schlag, ziel, umwandlung, zeichen] = teile;
  let worte: string;
  if (rochade) worte = rochade.replace(/0/g, "O") === "O-O" ? w.kurzeRochade : w.langeRochade;
  else {
    const ausgang = `${linie ?? ""}${reihe ?? ""}`;
    const stein = figur ? w.figuren[figur] : ausgang && schlag ? `${w.bauer} ${ausgang}` : "";
    const vonFeld = figur && ausgang ? ` ${ausgang}` : "";
    const mitte = schlag ? ` ${w.schlaegt} ` : stein ? " " : "";
    worte = `${stein}${vonFeld}${mitte}${ziel ?? ""}`.trim();
    if (umwandlung) worte += `, ${w.umwandlung} ${w.figuren[umwandlung] ?? umwandlung}`;
  }
  if (zeichen === "+") worte += `, ${w.schach}`;
  if (zeichen === "++" || zeichen === "#") worte += `, ${w.matt}`;
  return nummer ? `${w.zug} ${nummer}: ${worte}` : worte;
}

/**
 * Züge in Kurzschrift als Worte, alles andere unverändert.
 * Beispiel (de): „Ich nahm: 37. Txd7.“ → „Ich nahm: Zug 37: Turm schlägt d7.“;
 * „39. Dg3+“ → „Zug 39: Dame g3, Schach“; „exd5“ → „Bauer e schlägt d5“; „O-O“ → „kurze Rochade“.
 * Beispiel (en): „Nf3“ → „Knight f3“. Ein bloßes Feld („b5“) bleibt, wie es ist.
 */
export function zugnotationInWorten(text: string, sprache: string): string {
  const art = notationssprache(sprache);
  const w = WOERTER[art];
  const zeichen = FIGURZEICHEN[art];
  const mitBuchstaben = text.replace(/[♔-♟]/gu, (z) => zeichen[z] ?? "");
  const muster = zugmuster(Object.keys(w.figuren).join(""));
  return mitBuchstaben.replace(muster, (...treffer: unknown[]) => {
    const teile = treffer.slice(1, 10).map((t) => (typeof t === "string" ? t : undefined));
    return zugInWorten(w, teile);
  });
}

/** Ersetzungen von Zeichen, die nicht vorgelesen werden sollen (Reihenfolge zählt). */
const SAEUBERUNGEN: readonly (readonly [RegExp, string])[] = [
  // Reste von Platzhaltern und Markup: {rivale}, <b>, [Wahl], *betont*, _so_, ~, |, Tags.
  [/\{[^}]*\}/g, " "],
  [/<[^>]*>/g, " "],
  [/[[\]*_~|#^`\\]/g, " "],
  // Anführungszeichen aller Art; der Apostroph zwischen Buchstaben bleibt (don't, geht's).
  [/[„“”"«»‚‘‹›]/g, " "],
  [/(?<!\p{L})['’]|['’](?!\p{L})/gu, " "],
  // Gedankenstrich und Bindestrich zwischen Leerzeichen als Pause.
  [/\s*[–—]\s*|\s+-\s+/g, ", "],
  // Auslassungspunkte: am Ende ein Punkt, mitten im Satz eine Pause.
  [/\s*(?:…|\.{3})\s*$/g, "."],
  [/\s*(?:…|\.{3})\s*/g, ", "],
  // Pfeile, Symbole und Bildzeichen (Wegweiser „↑“, Sterne, Emoji) haben keine Aussprache.
  [/[\p{So}\p{Sk}\p{Co}←-⇿]/gu, " "],
  [/\//g, " "],
];

/**
 * Säubert eine Dialogzeile zum Vorlesen: Zugnotation in Worte, „&“ als „und“, störende Zeichen
 * fort, Leerraum und Satzzeichen zusammengezogen. Leer, wenn nichts Sprechbares bleibt.
 * Beispiel (de): „„Summit City ↑ 2 Meilen.““ → „Summit City 2 Meilen.“;
 * „Dieser Zug, Lou – dieser Zug.“ → „Dieser Zug, Lou, dieser Zug.“
 * Sonderfall: Platzhalter, die Ink nicht ersetzt hat ({rivale}), fallen weg, statt gelesen zu werden.
 */
export function vorlesetext(text: string, sprache: string): string {
  let t = zugnotationInWorten(text, sprache);
  t = t.replace(/\s&\s/g, ` ${WOERTER[notationssprache(sprache)].und} `);
  for (const [muster, ersatz] of SAEUBERUNGEN) t = t.replace(muster, ersatz);
  return t
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:!?])/g, "$1")
    .replace(/([,;:])(?:\s*[,;:])+/g, "$1")
    .replace(/^[\s,;:.]+/, "")
    .replace(/,\s*([.!?])/g, "$1")
    .trim();
}
