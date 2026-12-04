/**
 * Der gewählte Hintergrund hinter Profilkopf und Vorschau „So siehst du gerade aus“ (Extraart
 * „hintergrund“, Wunsch des Autors, 4.12.2026).
 *
 * Rolle im Gesamtbild: Eine Ebene ganz unten in der Karte, reiner Schmuck (aria-hidden). Immer
 * frei sind „konfetti“ (ruhendes Konfetti in den gewählten Konfettifarben, wie die Vorschau es
 * bisher zeigte) und „schlicht“ (nichts). Jeder andere Wert ist ein Extra mit eigenem SVG unter
 * public/extras/ oder gezeichnetem WebP (extras/bilder/, SVG als Rückfall). Bewegte Hintergründe (Sternenhimmel, Lichtstrahl) bewegen sich nur ohne
 * „Bewegung reduzieren“ (Stil in ui/stil/aussehen.css). Lesbarkeit in Hell und Dunkel: Der Stil
 * legt eine Schicht in der Kartenfarbe darüber.
 * Abhängigkeiten: training/extras.ts, Konfettibild.tsx, extrawahl.ts, extrabild.ts.
 */
import { extraZu } from "../../../training/extras";
import { beiFehler, extraquelle } from "./extrabild";
import { Konfettibild } from "./Konfettibild";
import { HINTERGRUND_KONFETTI } from "./extrawahl";

/**
 * Die Ebene. `konfetti`: die Konfettipalette für den Wert „konfetti“.
 * Beispiel: „sternenhimmel“ → Bild mit Sternen (bewegt); „schlicht“ oder Unbekanntes → nichts.
 */
export function Aussehenshintergrund({
  wert,
  konfetti,
  massstab,
}: {
  wert: string;
  konfetti: string;
  /** Größe der Konfettistreifen (Kacheln größer). */
  massstab?: number;
}) {
  if (wert === HINTERGRUND_KONFETTI) {
    return (
      <span className="aussehen-hintergrund" data-hintergrund={wert}>
        <Konfettibild palette={konfetti} className="aussehen-konfetti" massstab={massstab} />
      </span>
    );
  }
  const extra = extraZu("hintergrund", wert);
  if (!extra) return null;
  const bewegt = extra.bewegt ? " aussehen-bewegt" : "";
  return (
    <span
      className={`aussehen-hintergrund aussehen-hintergrund-${wert}${bewegt}`}
      data-hintergrund={wert}
      aria-hidden="true"
    >
      <img src={extraquelle(extra)} onError={beiFehler(extra)} alt="" />
    </span>
  );
}
