/**
 * Die eigenen Bots als Porträts zum Wählen.
 *
 * Rolle im Gesamtbild: Seite „Eigene Bots“ und Gegnerwahl der freien Partie (Gegnerteil.tsx).
 * Abhängigkeiten: Gegnerstufen (Kachel), GegnerBild, speicher/besiegt.ts, i18n.
 */
import type { EigenerGegner } from "../../../engine/gegner";
import { t } from "../../../i18n/sprache";
import { besiegtIn } from "../../../speicher/besiegt";
import { useSpeicher } from "../../../speicher/speicher";
import { GegnerBild } from "../gegner/GegnerBild";
import { Kachel } from "../gegner/Gegnerstufen";

/** Die eigenen Gegner des Lesers als Kacheln mit Porträt oder Anfangsbuchstaben. */
export function EigeneGitter({
  bot,
  eigene,
  beiBot,
}: {
  bot: string | null;
  eigene: readonly EigenerGegner[];
  beiBot: (bot: string) => void;
}) {
  const besiegt = useSpeicher((z) => z.daten.spiel.besiegt);
  if (eigene.length === 0) return null;
  return (
    <div role="radiogroup" aria-label={t("spielen.eigene.titel")} className="gegnergitter">
      {eigene.map((g) => (
        <Kachel
          key={g.kennung}
          name={g.name}
          gewaehlt={bot === g.kennung}
          beiWahl={() => beiBot(g.kennung)}
          kinder={
            <GegnerBild
              bot={g.kennung}
              eigene={eigene}
              name={g.name}
              besiegtIn={besiegtIn(besiegt, g.kennung)}
            />
          }
        />
      ))}
    </div>
  );
}
