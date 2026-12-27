/**
 * Einmalige Klänge, die mitten in ihrer Datei beginnen oder leiser spielen (Zug, der schon nah ist:
 * oberwelt/vorbeifahrt.ts). Rolle im Gesamtbild: tonspieler.ts (`spieleEinmal`).
 * Abhängigkeiten: keine.
 */

/** Wie ein einmaliger Klang spielt. */
export interface Einmalklang {
  /** Sekunden ab dem Anfang der Datei. */
  readonly versatz: number;
  /** Anteil der Lautstärke, 0 bis 1. */
  readonly pegel: number;
  /** Sekunden zum Einblenden; 0 für einen Klang, dessen Anschlag zu hören sein soll. */
  readonly einblenden?: number;
}

/** Einblenden (Sekunden), damit es mitten in der Datei nicht knackt. */
const BEGINN_S = 0.8;
/** Stiller Pegel (exponentielle Rampen dürfen nicht bei 0 beginnen). */
const STILLE = 0.0001;

/** Wohin der Klang geht: mit `wie` über einen eigenen Regler, der weich einblendet, sonst gleich ans Ziel. */
export function klangziel(ctx: BaseAudioContext, ziel: AudioNode, wie?: Einmalklang): AudioNode {
  if (!wie) return ziel;
  const regler = ctx.createGain();
  const jetzt = ctx.currentTime;
  const einblenden = wie.einblenden ?? BEGINN_S;
  const pegel = Math.max(STILLE, wie.pegel);
  regler.gain.setValueAtTime(einblenden > 0 ? STILLE : pegel, jetzt);
  if (einblenden > 0) regler.gain.exponentialRampToValueAtTime(pegel, jetzt + einblenden);
  regler.connect(ziel);
  return regler;
}
