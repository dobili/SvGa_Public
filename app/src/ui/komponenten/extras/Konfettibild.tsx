/**
 * Ruhendes Konfetti in den Farben einer Palette (Gamifizierung P7), ausgelagert aus
 * Extravorschau.tsx am 4.12.2026, damit Vorschau und Hintergrund (Aussehenshintergrund.tsx) es
 * teilen, ohne sich gegenseitig zu laden.
 *
 * Rolle im Gesamtbild: Hintergrund „Konfetti“ hinter Profilkopf und Vorschau, Kachel der
 * Konfettifarben. Alles ist Schmuck (aria-hidden); die Streifen liegen immer gleich (fester
 * Zufallsgenerator), damit das Bild ruhig bleibt.
 * Abhängigkeiten: app/konfetti.ts.
 */
import { KONFETTIPALETTEN, type Konfettipalette } from "../../../app/konfetti";

/** Zahl der Konfettistreifen und Größe der Zeichenfläche (Einheiten der viewBox). */
const STREIFEN = 22;
const FLAECHE = 100;
/** Faktoren eines einfachen Zufallsgenerators (linear kongruent), damit das Bild stets gleich ist. */
const LCG_FAKTOR = 1103515245;
const LCG_SUMMAND = 12345;
const LCG_MODUL = 2 ** 31;
/** Maße eines Streifens (Einheiten der viewBox). */
const STREIFENBREITE = 1.8;
const STREIFENHOEHE = 4.5;
const STREIFENRUNDUNG = 0.6;
/** Größte Drehung eines Streifens in Grad (nach beiden Seiten). */
const DREHUNG = 60;
/** Feste Folge von Zahlen zwischen 0 und 1 (immer dieselbe, damit die Bilder ruhig bleiben). */
function zufallsfolge(anzahl: number): number[] {
  let zahl = 7;
  return Array.from({ length: anzahl }, () => {
    zahl = (zahl * LCG_FAKTOR + LCG_SUMMAND) % LCG_MODUL;
    return zahl / LCG_MODUL;
  });
}

/** Streifen fürs Konfetti: Lage, Drehung und Farbstelle, vorab einmal berechnet. */
const STREIFENLAGE = (() => {
  const z = zufallsfolge(STREIFEN * 4);
  return Array.from({ length: STREIFEN }, (_, i) => ({
    x: (z[i * 4] ?? 0) * FLAECHE,
    y: (z[i * 4 + 1] ?? 0) * FLAECHE,
    drehung: ((z[i * 4 + 2] ?? 0) * 2 - 1) * DREHUNG,
    farbe: z[i * 4 + 3] ?? 0,
  }));
})();

/**
 * Konfetti in den Farben einer Palette, als ruhiges Bild ohne Bewegung.
 * Beispiel: „bunt“ → rote, grüne, blaue … Streifen; Unbekanntes → Farben der App.
 */
export function Konfettibild({
  palette,
  className,
  massstab = 1,
}: {
  palette: string;
  className?: string;
  /** Größe der Streifen; auf kleinen Kacheln größer, damit man sie erkennt. */
  massstab?: number;
}) {
  const farben = KONFETTIPALETTEN[palette as Konfettipalette] ?? KONFETTIPALETTEN.app;
  return (
    <svg
      className={className ?? "konfettibild"}
      viewBox={`0 0 ${FLAECHE} ${FLAECHE}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {STREIFENLAGE.map((s, i) => (
        <rect
          key={i}
          x={s.x}
          y={s.y}
          width={STREIFENBREITE * massstab}
          height={STREIFENHOEHE * massstab}
          rx={STREIFENRUNDUNG * massstab}
          style={{ fill: farben[Math.floor(s.farbe * farben.length)] }}
          transform={`rotate(${s.drehung.toFixed(0)} ${s.x.toFixed(1)} ${s.y.toFixed(1)})`}
        />
      ))}
    </svg>
  );
}
