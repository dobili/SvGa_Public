/**
 * Das Porträt des Lesers (Wunsch des Autors vom 25.10.2026): gewähltes oder selbst gebautes Bild,
 * sonst der Anfangsbuchstabe des Namens oder ein Personenzeichen.
 *
 * Rolle im Gesamtbild: Gegenstück zu GegnerBild.tsx; dieselben Klassen, damit Größe, Rundung und
 * Grundfarbe überall zu den Bots passen (Profilkopf, Partieuhr, Partienliste).
 * Seit Gamifizierung P7 trägt das Bild den gewählten Porträtrahmen, ein freischaltbares Extra
 * (komponenten/extras/extrawahl.ts). Seit „Aussehen im Profilkopf“ (4.12.2026) dazu: Rahmen mit
 * eigener Farbe und Schmuck (ein Bild über dem Porträt, etwa Lorbeer oder Krone), ein ruhiger
 * Goldglanz (bewegt, ruht bei „Bewegung reduzieren“), ein Anstecker am Rand und wahlweise ein
 * Porträt aus dem Schach-Abenteuer; fehlt dessen Bild (Paket nicht geladen), gilt das
 * Grundporträt. Die Profilkarte „Dein Aussehen“ zeigt mit `rahmen`, `anstecker` und `portraet`
 * jedes Extra zur Probe, ohne es anzulegen.
 * Abhängigkeiten: speicher/profil.ts, training/extras.ts, extras/extrawahl.ts, extras/extrabild.ts, extraportraet.ts,
 * lucide-react, Stil in ui/stil/aussehen.css.
 */
import { CircleUserRound } from "lucide-react";
import type { CSSProperties } from "react";
import { bildadresse, type Spielerprofil } from "../../speicher/profil";
import { extraZu, type Extra } from "../../training/extras";
import { beiFehler, extraquelle } from "../komponenten/extras/extrabild";
import { usePortraetrahmen, usePortraetschmuck } from "../komponenten/extras/extrawahl";
import { useExtraportraet } from "./extraportraet";

/** Größe des Personenzeichens ohne Bild (Bildpunkte). */
const ZEICHENGROESSE = 22;
/** Wert ohne Rahmen, Anstecker oder Porträt aus dem Spiel. */
const OHNE = "ohne";

/** Klassen des Rahmens. Beispiel: „glanz“ → „ spielerbild-rahmen spielerbild-rahmen-glanz …“. */
function rahmenklassen(rahmen: string, extra: Extra | undefined): string {
  if (rahmen === OHNE) return "";
  const bewegt = extra?.bewegt ? " spielerbild-bewegt" : "";
  // Gezeichnete Rahmen (Gemini-Bild mit SVG-Rückfall) bringen ihren Ring selbst mit; der Ring per
  // CSS schiene sonst in Lücken durch (Lorbeerkranz oben, Prüfung 4.12.2026).
  const gemalt = extra?.rueckfall ? " spielerbild-gemalt" : "";
  return ` spielerbild-rahmen spielerbild-rahmen-${rahmen}${bewegt}${gemalt}`;
}

/** Eigene Ringfarbe eines Rahmens als CSS-Variable; ohne Farbe gilt der Stil (Bronze …). */
function rahmenstil(extra: Extra | undefined): CSSProperties | undefined {
  return extra?.farbe ? ({ "--rahmenfarbe": extra.farbe } as CSSProperties) : undefined;
}

/** Das Grundporträt: eigenes Bild, sonst Anfangsbuchstabe oder Personenzeichen. */
function Grundportraet({ profil }: { profil: Spielerprofil }) {
  if (profil.bild) {
    return (
      <img
        // Ein eigenes Foto wird weich verkleinert, nicht in Pixeln wie die gezeichneten Porträts.
        className={`gegner-portraet${profil.bild.art === "eigen" ? " spielerbild-foto" : ""}`}
        src={bildadresse(profil.bild, import.meta.env.BASE_URL)}
        alt=""
      />
    );
  }
  return (
    <span className="gegner-portraet gegner-zeichen" aria-hidden="true">
      {profil.name ? profil.name.slice(0, 1) : <CircleUserRound size={ZEICHENGROESSE} />}
    </span>
  );
}

/** Proben der Kacheln: ein Wert je Art statt des angelegten. */
interface Proben {
  readonly rahmen?: string;
  readonly anstecker?: string;
  readonly portraet?: string;
}

/**
 * Bild des Lesers. `profil`: zum Anzeigen eines Entwurfs im Editor; sonst das gespeicherte.
 * `rahmen`, `anstecker`, `portraet`: ein Wert zur Probe (Kacheln der Extras); ohne gilt der
 * angelegte. Beispiel: Profil mit „wahl-07“ → das Porträt wahl-07; ohne Bild mit Namen „Dana“ → „D“.
 */
export function Spielerbild({ profil, ...probe }: { profil: Spielerprofil } & Proben) {
  const angelegt = usePortraetrahmen();
  const schmuck = usePortraetschmuck();
  const rahmen = probe.rahmen ?? angelegt;
  const rahmenextra = extraZu("rahmen", rahmen);
  const anstecker = extraZu("anstecker", probe.anstecker ?? schmuck.anstecker);
  const portraet = probe.portraet ?? schmuck.portraet;
  const spielbild = useExtraportraet(portraet);
  return (
    <span
      className={`gegnerbild spielerbild${rahmenklassen(rahmen, rahmenextra)}`}
      style={rahmenstil(rahmenextra)}
      data-testid="spielerbild"
      data-rahmen={rahmen}
      data-portraet={spielbild ? portraet : OHNE}
    >
      {spielbild ? (
        <img className="gegner-portraet spielerbild-pixel" src={spielbild} alt="" />
      ) : (
        <Grundportraet profil={profil} />
      )}
      {rahmenextra?.schmuck && (
        <img
          className="spielerbild-schmuck"
          src={extraquelle(rahmenextra)}
          onError={beiFehler(rahmenextra)}
          alt=""
        />
      )}
      {anstecker && (
        <img
          className="spielerbild-anstecker"
          src={extraquelle(anstecker)}
          onError={beiFehler(anstecker)}
          alt=""
          data-testid="anstecker"
        />
      )}
    </span>
  );
}
