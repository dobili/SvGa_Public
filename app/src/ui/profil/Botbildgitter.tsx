/**
 * Bot-Porträts als Belohnung (Wunsch des Autors vom 6.12.2026): In der Porträtwahl zeigt die
 * Gruppe „Besiegte Bots“ alle vorgefertigten Bots. Wen der Leser in einer gewerteten Partie
 * besiegt hat, dessen Porträt kann er für sein Profil oder einen eigenen Bot nehmen; die übrigen
 * stehen blass und gesperrt da, als Ansporn.
 *
 * Rolle im Gesamtbild: Teil von Portraetwahl.tsx. Die Siege kommen aus dem Spielstand
 * (speicher/besiegt.ts, je Zeitklasse; eine genügt), die Freigabe rechnet engine/bildkennung.ts.
 * Abhängigkeiten: engine/bildkennung.ts, engine/gegner.ts, speicher, gegnerportraet.ts, i18n.
 */
import { freieBotbilder } from "../../engine/bildkennung";
import { GEGNER } from "../../engine/gegner";
import { t } from "../../i18n/sprache";
import { useSpeicher } from "../../speicher/speicher";
import { portraet } from "../komponenten/gegner/gegnerportraet";
import type { Portraetwahlzustand } from "./portraetwahlZustand";

/**
 * Hinweis und Gitter: erst die besiegten Bots (wählbar), dann die übrigen (gesperrt).
 * Beispiel: Tom und Oma Erna besiegt → „2 von 84 Bots besiegt …“, Tom und Oma Erna wählbar.
 */
export function Botbildgitter({ titel, zustand }: { titel: string; zustand: Portraetwahlzustand }) {
  const besiegt = useSpeicher((z) => z.daten.spiel.besiegt);
  const frei = new Set(freieBotbilder(besiegt));
  const reihenfolge = [
    ...GEGNER.filter((g) => frei.has(g.kennung)),
    ...GEGNER.filter((g) => !frei.has(g.kennung)),
  ];
  return (
    <>
      <p className="hinweis" data-testid="botbild-hinweis">
        {t("portraet.bots.hinweis", { anzahl: frei.size, gesamt: GEGNER.length })}
      </p>
      <div className="portraetgitter" role="radiogroup" aria-label={titel}>
        {reihenfolge.map((g) => {
          const offen = frei.has(g.kennung);
          const name = offen ? g.name : t("portraet.bots.gesperrt", { name: g.name });
          return (
            <button
              key={g.kennung}
              type="button"
              role="radio"
              aria-checked={zustand.wahl === g.kennung}
              aria-label={name}
              title={name}
              className={offen ? "portraetkachel" : "portraetkachel portraetkachel-gesperrt"}
              disabled={!offen}
              onClick={() => zustand.setzeWahl(g.kennung)}
            >
              <img className="gegner-portraet" src={portraet(g.kennung)} alt="" loading="lazy" />
            </button>
          );
        })}
      </div>
    </>
  );
}
