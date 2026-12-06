/**
 * Fenster „Erfolge“ im Hauptmenü (Wunsch des Autors, 6.12.2026): die Übersicht aller Erfolge über
 * alle Spielstände (anbindung/Erfolgsuebersicht.tsx), ohne erst ein Spiel zu laden.
 *
 * Warum im Hauptmenü: Erfolge gehören keinem einzelnen Spielstand; sie überstehen Neues Spiel+,
 * Löschen und Laden. Im Spiel stehen sie zusätzlich auf der Seite „Sammlung“ des Tagebuchs.
 * Bedienung wie „Daten und Rechtliches“: Fenster im Stil des Spielmenüs, Zurück-Taste und Knopf
 * schließen es, das Fenster rollt in sich (hoch und quer).
 * Abhängigkeiten: app/blattstapel.ts, Erfolgsuebersicht.tsx, texte/texte.ts.
 */
import { useZurueckSchliesst } from "../../app/blattstapel";
import { tSpiel } from "../texte/texte";
import { Erfolgsuebersicht } from "./Erfolgsuebersicht";

/** Das Fenster. Eingabe: wie es sich schließt. */
export function Erfolgsfenster({ beiSchliessen }: { readonly beiSchliessen: () => void }) {
  useZurueckSchliesst(true, beiSchliessen);
  return (
    <section
      className="abenteuer-menue abenteuer-erfolgsfenster"
      role="dialog"
      aria-label={tSpiel("erfolge.titel")}
      data-testid="abenteuer-erfolgsfenster"
    >
      <h2>{tSpiel("erfolge.titel")}</h2>
      <p className="hinweis">{tSpiel("erfolge.einleitung")}</p>
      <Erfolgsuebersicht />
      <button type="button" className="knopf-haupt" onClick={beiSchliessen}>
        {tSpiel("erfolge.schliessen")}
      </button>
    </section>
  );
}
