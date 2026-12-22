/**
 * Karte „Deine Wertung“ im Profil (Profil neu, Entwurf W3 „Drei Kacheln“, Wahl des Autors
 * 31.10.2026): oben je Zeitklasse eine Kachel mit Zahl und Zahl der Partien, darunter die Kurve
 * der gewählten Zeitklasse im selben Maßstab wie die Zahl, dann die Phasen als Balken.
 *
 * Rolle im Gesamtbild: Ersetzt die frühere Karte mit drei Reiterzeilen und dem Maßstab in der
 * Karte (fortschritt/Wertungskurve.tsx). Der Maßstab (Lichess, chess.com, FIDE) wird einmal in den
 * Einstellungen gewählt (Reiter „Anzeige“) und bleibt gespeichert wie bisher; die Karte sagt nur,
 * welcher gilt. Zeitklassen ohne eigene Partie zeigen eine markierte Schätzung
 * (wertungskacheln.ts). Ohne jede gewertete Partie steht ein Leerzustand da (Weniger Text P1:
 * leere Zeitkacheln, eine Zeile, „Erste Partie“); die Regeln stehen im ⓘ der Überschrift (P2). Ausschnitt,
 * Erklärung und „Wertung zurücksetzen“ liegen im aufklappbaren Bereich „Mehr“ (Wertungsdetail.tsx).
 * Seit dem 31.10.2026 zurückgeholt: „Aus deinen Zügen“ unter den Kacheln (Zugschaetzung.tsx), der
 * Verlauf je Phase (Tipp auf einen Phasenbalken) und der Hinweis, welche Partien zählen.
 * Seit dem Umbau des Profils (22.12.2026) auf der eigenen Seite „Wertung“; im Profil stehen nur
 * die Kacheln (profilseiten/Wertungsuebersicht.tsx).
 * Abhängigkeiten: Wertungsbausteine.tsx, wertungskacheln.ts, Wertungsdetail.tsx, Phasenbalken.tsx,
 * Zugschaetzung.tsx, fortschritt/wertungsmassstab.ts.
 */
import { useState } from "react";
import type { Wertungstempo } from "../../../spiel/elomodell";
import type { Partieeintrag } from "../../../speicher/partien";
import type { Wertungspunkt } from "../../../spiel/wertung";
import { useWertungsmassstab } from "../fortschritt/wertungsmassstab";
import { ausschnittsbereich, STANDARD_AUSSCHNITT } from "./ausschnitte";
import { Phasenbalken } from "./Phasenbalken";
import { Wertungseinladung, Wertungskachelreihe, Wertungskopf } from "./Wertungsbausteine";
import { Wertungsdetail } from "./Wertungsdetail";
import { Zugschaetzung } from "./Zugschaetzung";
import { startklasse, wertungskacheln } from "./wertungskacheln";

/**
 * Die Karte. `jetzt` für die Zeiträume (in Tests fest).
 * Beispiel: drei Schnellschach-Partien, Wertung 1500 auf Lichess → Kacheln „≈ 1300 geschätzt“,
 * „1500 · 3 Partien“ (hervorgehoben), „≈ 1650 geschätzt“; darunter die Kurve mit drei Punkten und
 * „vorläufig · 3 von 10“.
 */
export function Wertungskarte({
  punkte,
  partien,
  start = null,
  jetzt = new Date(),
}: {
  punkte: readonly Wertungspunkt[];
  partien: readonly Partieeintrag[];
  /** Zeitklasse, mit der die Karte beginnt (Tipp auf eine Kachel im Profil). */
  start?: Wertungstempo | null;
  jetzt?: Date;
}) {
  const [wahl, setzeWahl] = useState<Wertungstempo | null>(start);
  const [ausschnitt, setzeAusschnitt] = useState(STANDARD_AUSSCHNITT);
  const [massstab] = useWertungsmassstab();
  const kacheln = wertungskacheln(punkte);
  if (punkte.length === 0) return <Wertungseinladung />;
  const tempo = startklasse(punkte, wahl);
  const kachel = kacheln.find((k) => k.tempo === tempo);
  return (
    <section className="karte wertung" data-testid="wertung" data-tour="einstellungen-wertung">
      <Wertungskopf massstab={massstab} />
      <Wertungskachelreihe
        kacheln={kacheln}
        massstab={massstab}
        gewaehlt={tempo}
        beiWahl={setzeWahl}
      />
      {kachel && !kachel.geschaetzt && (
        <Zugschaetzung partien={partien} tempo={tempo} massstab={massstab} />
      )}
      {kachel && (
        <Wertungsdetail
          kachel={kachel}
          punkte={punkte}
          massstab={massstab}
          jetzt={jetzt}
          ausschnitt={ausschnitt}
          beiAusschnitt={setzeAusschnitt}
        />
      )}
      {kachel && !kachel.geschaetzt && (
        <Phasenbalken
          punkte={punkte}
          partien={partien}
          tempo={tempo}
          massstab={massstab}
          bereich={ausschnittsbereich(ausschnitt)}
          jetzt={jetzt}
        />
      )}
    </section>
  );
}
