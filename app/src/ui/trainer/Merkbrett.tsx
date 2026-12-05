/**
 * Das Brett zum Einprägen im Blindschach-Trainer: zeigt die Stellung eine Zeit lang, dann nicht mehr.
 *
 * Rolle im Gesamtbild: Gemeinsam für „Stellung merken“ und „Blind ziehen“ (BlindMerken.tsx,
 * BlindZiehen.tsx). Unter dem Brett läuft die Merkzeit rückwärts; „Ausblenden“ beendet sie
 * früher, „Mehr Zeit“ gibt noch einmal die volle Zeit (Zeitgrenzen dürfen niemanden aussperren,
 * auch nicht mit Bildschirmleser). Für Bildschirmleser steht die Stellung zusätzlich als Liste
 * der Figuren in der Notation der Sprache da, denn das Brett selbst ist nur ein Bild.
 * Abhängigkeiten: training/blindstellung.ts (Merkzeit, Figurenliste), Trainerbrett, i18n.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { figurenbuchstaben, sprache, t, tZahl } from "../../i18n/sprache";
import { stellungAusFen } from "../../schach/stellung";
import { figurenliste, merksekunden } from "../../training/blindstellung";
import { Trainerbrett } from "./Trainerbrett";

const MS_JE_SEKUNDE = 1000;

/**
 * Die Merkzeit einer Stellung: zeigt die Sekunden an und ruft nach der vollen Zeit `vorbei` auf.
 *
 * Eingaben: volle Zeit in Sekunden, Rückruf am Ende. Ausgabe: verbleibende Sekunden, „mehr Zeit“.
 * Sonderfall: Wer „Mehr Zeit“ tippt, bekommt wieder die volle Zeit, nicht nur ein paar Sekunden.
 */
function useMerkzeit(sekunden: number, vorbei: () => void) {
  const [runde, setzeRunde] = useState(0);
  const [rest, setzeRest] = useState(sekunden);
  const vorbeiRef = useRef(vorbei);
  useEffect(() => {
    vorbeiRef.current = vorbei;
  }, [vorbei]);
  useEffect(() => {
    // Warum ein Endzeitpunkt statt eines Timers je Sekunde: Das Ende hängt nicht davon ab, wie
    // schnell die Anzeige nachzieht (gedrosselte Tabs, Uhr im Oberflächentest).
    const ende = window.setTimeout(() => vorbeiRef.current(), sekunden * MS_JE_SEKUNDE);
    const anzeige = window.setInterval(() => setzeRest((r) => Math.max(0, r - 1)), MS_JE_SEKUNDE);
    return () => {
      window.clearTimeout(ende);
      window.clearInterval(anzeige);
    };
  }, [runde, sekunden]);
  const mehrZeit = () => {
    setzeRest(sekunden);
    setzeRunde((n) => n + 1);
  };
  return { rest, mehrZeit };
}

/** Die Figuren als Satz für Bildschirmleser: „Weiß: Kg1, Td1, f2. Schwarz: Kg8, f7.“ */
function Figurensatz({ fen }: { fen: string }) {
  const satz = useMemo(() => {
    const gelesen = stellungAusFen(fen);
    if (!gelesen.ok) return "";
    const liste = figurenliste(gelesen.wert.brett, figurenbuchstaben(sprache()));
    return t("blindschach.figurenliste", {
      weiss: liste.w.join(", "),
      schwarz: liste.b.join(", "),
    });
  }, [fen]);
  return <p className="nur-vorlesen">{satz}</p>;
}

/**
 * Brett mit Merkzeit, Knöpfen „Ausblenden“ und „Mehr Zeit“ und Figurenliste für Vorleser.
 *
 * Eingaben: Stellung, ob Schwarz unten steht, Rückruf zum Ausblenden.
 * Beispiel: Stellung mit 9 Steinen → 13 Sekunden, dann ruft das Brett `ausblenden`.
 */
export function Merkbrett({
  fen,
  gedreht = false,
  ausblenden,
}: {
  fen: string;
  gedreht?: boolean;
  ausblenden: () => void;
}) {
  const sekunden = useMemo(() => {
    const gelesen = stellungAusFen(fen);
    return merksekunden(gelesen.ok ? gelesen.wert.brett.occupied.size() : 0);
  }, [fen]);
  const { rest, mehrZeit } = useMerkzeit(sekunden, ausblenden);
  return (
    <div className="blind-merken" data-testid="blind-merkbrett">
      <Trainerbrett
        fen={fen}
        gedreht={gedreht}
        zeigeAmZug={false}
        beschriftung={t("blindschach.merkbrett")}
      />
      <Figurensatz fen={fen} />
      <p className="hinweis blind-uhr" data-testid="blind-uhr">
        {tZahl("blindschach.noch", rest, { anzahl: rest })}
      </p>
      <div className="knopfzeile">
        <button
          type="button"
          className="knopf-haupt"
          data-testid="blind-ausblenden"
          onClick={ausblenden}
        >
          {t("blindschach.ausblenden")}
        </button>
        <button type="button" className="knopf-zweit" onClick={mehrZeit}>
          {t("blindschach.mehrZeit")}
        </button>
      </div>
    </div>
  );
}
