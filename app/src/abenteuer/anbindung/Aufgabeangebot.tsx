/**
 * „Soll ich aufgeben?“ im Fuß der ersten Partie gegen Ambrose (regeln/aufgabeangebot.ts, 25.12.2026).
 * Zwei Knöpfe: annehmen oder zu Ende spielen. Das Brett bleibt frei: Wer einfach weiterzieht, lehnt ab.
 * Rolle im Gesamtbild: anbindung/PartieHuelle.tsx zeigt es statt des Fußes, einmal je Partie.
 * Abhängigkeiten: ui/komponenten/partie/botzug.ts, texte/texte.ts, useKurzsperre.ts.
 */
import { pausiere } from "../../spiel/ablauf";
import type { Partie } from "../../spiel/partie";
import { aendereNeueste } from "../../ui/komponenten/partie/botzug";
import { mitAufgabeDesGegners } from "../regeln/aufgabeangebot";
import { tSpiel } from "../texte/texte";
import { useKurzsperre } from "./useKurzsperre";

export function Aufgabeangebot({ partie, beiNein }: { partie: Partie; beiNein: () => void }) {
  const bereit = useKurzsperre();
  const nimmAn = () =>
    aendereNeueste(partie.id, (p) => mitAufgabeDesGegners(pausiere(p, Date.now())));
  return (
    <section className="abenteuer-huelle-fuss" data-testid="abenteuer-aufgabeangebot">
      <p role="status">{tSpiel("huelle.angebot.frage")}</p>
      <div className="knopfreihe">
        <button type="button" className="knopf-haupt" disabled={!bereit} onClick={nimmAn}>
          {tSpiel("huelle.angebot.ja")}
        </button>
        <button type="button" className="knopf-zweit" disabled={!bereit} onClick={beiNein}>
          {tSpiel("huelle.angebot.nein")}
        </button>
      </div>
    </section>
  );
}
