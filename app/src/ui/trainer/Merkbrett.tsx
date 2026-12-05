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
import { useEffect, useMemo, useState } from "react";
import { figurenbuchstaben, sprache, t, tZahl } from "../../i18n/sprache";
import { stellungAusFen } from "../../schach/stellung";
import { figurenliste, merksekunden } from "../../training/blindstellung";
import { Trainerbrett } from "./Trainerbrett";

const MS_JE_SEKUNDE = 1000;

/**
 * Die Merkzeit einer Stellung: läuft je Sekunde herunter und ruft am Ende `vorbei` auf.
 *
 * Eingaben: volle Zeit in Sekunden, Rückruf am Ende. Ausgabe: verbleibende Sekunden, „mehr Zeit“.
 * Sonderfall: Wer „Mehr Zeit“ tippt, bekommt wieder die volle Zeit, nicht nur ein paar Sekunden.
 */
function useMerkzeit(sekunden: number, vorbei: () => void) {
  const [rest, setzeRest] = useState(sekunden);
  useEffect(() => {
    if (rest <= 0) {
      vorbei();
      return;
    }
    const uhr = window.setTimeout(() => setzeRest(rest - 1), MS_JE_SEKUNDE);
    return () => window.clearTimeout(uhr);
  }, [rest, vorbei]);
  return { rest, mehrZeit: () => setzeRest(sekunden) };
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
