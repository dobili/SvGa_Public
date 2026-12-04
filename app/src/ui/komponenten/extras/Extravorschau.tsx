/**
 * Echte Vorschau eines Extras (Gestaltung „Deine Extras neu“, 31.10.2026, seit 7.11.2026 „Dein Aussehen“): das eigene Porträt mit
 * dem Rahmen, ein Brettausschnitt in den Brettfarben oder mit dem Figurensatz, Konfetti in den
 * Farben, ein runder Orden für den Titel (das Titelband steht in der Vorschau oben).
 *
 * Rolle im Gesamtbild: Die Kacheln der Profilkarte „Dein Aussehen“ zeigen, wie ein Extra (oder
 * ein immer freies Brett, ein Figurensatz) am Leser aussieht, nicht ein Sinnbild. Je Art eine Zeile in `VORSCHAUEN`; eine neue Art ohne Zeile zeigt
 * das Bild aus training/extras.ts (Feld `bild`). Alles ist Schmuck (aria-hidden), der Name steht
 * als Text auf der Kachel.
 * Seit 4.12.2026 auch Hintergrund (die Ebene hinter dem Profilkopf im Kleinen), Anstecker und
 * Porträt aus dem Spiel (beide am eigenen Porträt).
 * Abhängigkeiten: Aussehenshintergrund.tsx, app/konfetti.ts, app/einstellungen.ts, training/extras.ts, profil/Spielerbild,
 * bausteine/Vorschauwahl (Brettausschnitt), extrabild.ts, i18n, lucide-react, Stil in ui/stil/extras.css.
 */
import { Award } from "lucide-react";
import type { ReactNode } from "react";
import type { Brettfarben, Einstellungen, Figurensatz } from "../../../app/einstellungen";
import { konfettipalette } from "../../../app/konfetti";
import { istTextschluessel, t } from "../../../i18n/sprache";
import type { Spielerprofil } from "../../../speicher/profil";
import { extraZu, type Extra, type Extraart } from "../../../training/extras";
import { Spielerbild } from "../../profil/Spielerbild";
import { Brettausschnitt } from "../bausteine/Vorschauwahl";
import { Aussehenshintergrund } from "./Aussehenshintergrund";
import { beiFehler, extraquelle } from "./extrabild";
import { Konfettibild } from "./Konfettibild";

/** Was eine Vorschau vom Leser braucht: Profil (Porträt) und Einstellungen (Brett, Figuren). */
export interface Vorschaukontext {
  readonly profil: Spielerprofil;
  readonly einstellungen: Einstellungen;
}

/** Streifen auf den Kacheln (64 px) doppelt so groß wie in der Vorschau oben. */
const KACHELMASSSTAB = 2;
/** Größe des Zeichens im Titelband. */
const BANDZEICHEN = 14;
/** Größe des Zeichens im runden Titelorden der Kachel. */
const TITELZEICHEN = 28;

/** Text eines Titels („taktiker“ → „Taktiker“); unbekannt oder „ohne“ → null. */
function titeltext(wert: string): string | null {
  const schluessel = `themen.titel.${wert}`;
  return istTextschluessel(schluessel) ? t(schluessel) : null;
}

/**
 * Der Titel als goldenes Band mit Zeichen; Ligatitel in der Farbe ihrer Liga (`ton`).
 * Beispiel: „taktiker“ → [Orden] Taktiker; „liga-silber“ → silbernes Band.
 */
export function Titelband({ wert, testid = "titelband" }: { wert: string; testid?: string }) {
  const text = titeltext(wert);
  if (!text) return null;
  const ton = extraZu("titel", wert)?.ton;
  return (
    <span className={`titelband${ton ? ` titelband-${ton}` : ""}`} data-testid={testid}>
      <Award size={BANDZEICHEN} aria-hidden="true" />
      {text}
    </span>
  );
}

/** Je Art die Vorschau eines Werts; eine neue Art bekommt hier eine Zeile. */
const VORSCHAUEN: Partial<
  Readonly<Record<Extraart, (wert: string, kontext: Vorschaukontext) => ReactNode>>
> = {
  rahmen: (wert, k) => (
    <span className="extravorschau-portraet">
      <Spielerbild profil={k.profil} rahmen={wert} />
    </span>
  ),
  brett: (wert, k) => (
    <Brettausschnitt farben={wert as Brettfarben} satz={k.einstellungen.figurensatz} />
  ),
  figuren: (wert, k) => (
    <Brettausschnitt farben={k.einstellungen.brettfarben} satz={wert as Figurensatz} />
  ),
  konfetti: (wert) => (
    <Konfettibild palette={wert} className="extravorschau-konfetti" massstab={KACHELMASSSTAB} />
  ),
  hintergrund: (wert) => (
    <span className="extravorschau-hintergrund">
      <Aussehenshintergrund wert={wert} konfetti={konfettipalette()} massstab={KACHELMASSSTAB} />
    </span>
  ),
  anstecker: (wert, k) => (
    <span className="extravorschau-portraet">
      <Spielerbild profil={k.profil} anstecker={wert} />
    </span>
  ),
  portraet: (wert, k) => (
    <span className="extravorschau-portraet">
      <Spielerbild profil={k.profil} portraet={wert} />
    </span>
  ),
  // Auf der Kachel ein runder Orden statt des Bandes: Das Band passt nicht in ein Drittel der
  // Breite, und der Titel steht ohnehin als Name darunter.
  titel: () => (
    <span className="extravorschau-titel">
      <Award size={TITELZEICHEN} aria-hidden="true" />
    </span>
  ),
};

/**
 * Die Vorschau eines Werts einer Art, auch eines immer freien (Brett „Grün“, Figuren „Merida“;
 * seit „Aussehen im Profil“, 7.11.2026). Ohne Zeile in `VORSCHAUEN` nichts.
 */
export function Wertvorschau({
  art,
  wert,
  kontext,
}: {
  art: Extraart;
  wert: string;
  kontext: Vorschaukontext;
}) {
  const vorschau = VORSCHAUEN[art];
  return vorschau ? <>{vorschau(wert, kontext)}</> : null;
}

/** Die Vorschau eines Extras; ohne eigene Zeile das Bild aus der Liste der Extras. */
export function Extravorschau({ extra, kontext }: { extra: Extra; kontext: Vorschaukontext }) {
  if (VORSCHAUEN[extra.art])
    return <Wertvorschau art={extra.art} wert={extra.wert} kontext={kontext} />;
  return (
    <img
      className="extravorschau-bild"
      src={extraquelle(extra)}
      onError={beiFehler(extra)}
      alt=""
    />
  );
}
