/**
 * Übersicht der Erfolge (Wunsch des Autors, 6.12.2026): oben „N von M erreicht“ mit Balken, dann je
 * Gruppe (Geschichte, Schach, Mut, Sammeln, Entdecken) die Erfolge, erreichte mit Stern, Namen,
 * Beschreibung und Datum, offene blass mit Namen und Beschreibung; geheime offene nur als „???“,
 * damit nichts aus der Geschichte verraten wird.
 *
 * Rolle im Gesamtbild: steht im Fenster „Erfolge“ des Hauptmenüs (anbindung/Erfolgsfenster.tsx) und
 * auf der Seite „Sammlung“ des Tagebuchs (oberwelt/SammlungSeite.tsx). Liest nur den eigenen
 * Speicherbereich `abenteuererfolge` (über alle Spielstände), keine Spieldaten; erkannt und
 * geschrieben wird in der Welt (oberwelt/Erfolgsmelder.tsx).
 * Bedienung: reine Anzeige, Listen mit Überschriften für Bildschirmleser; der Balken ist Schmuck.
 * Abhängigkeiten: speicher/speicher.ts, regeln/erfolgsliste.ts, texte/texte.ts, i18n (Datum).
 */
import { datumText } from "../../i18n/sprache";
import { useSpeicher } from "../../speicher/speicher";
import { ERFOLGE, ERFOLGSGRUPPEN, erfolgstext, type Erfolg } from "../regeln/erfolgsliste";
import { tSpiel } from "../texte/texte";
import { mitFugen } from "../texte/wortfugen";
import "../sammlung.css";
import "../erfolge.css";

/** Ganzer Balken in Prozent. */
const GANZ = 100;

/** Eine Zeile: erreicht, offen oder geheim. */
function Erfolgszeile({ erfolg, am }: { readonly erfolg: Erfolg; readonly am: string | null }) {
  const verdeckt = am === null && erfolg.geheim;
  return (
    <li
      className={am ? "abenteuer-erfolg erreicht" : "abenteuer-erfolg"}
      data-testid={`abenteuer-erfolg-${erfolg.kennung}`}
      data-erreicht={am ? "ja" : "nein"}
    >
      <span className="abenteuer-erfolg-zeichen" aria-hidden="true">
        {am ? "★" : "☆"}
      </span>
      <span className="abenteuer-erfolg-text">
        <strong>
          {verdeckt
            ? tSpiel("erfolge.geheim")
            : mitFugen(tSpiel(erfolgstext(erfolg.kennung, "titel")))}
        </strong>
        <span>
          {verdeckt
            ? tSpiel("erfolge.geheimText")
            : mitFugen(tSpiel(erfolgstext(erfolg.kennung, "text")))}
        </span>
        {am && (
          <span className="abenteuer-erfolg-datum">
            {tSpiel("erfolge.erreichtAm", { datum: datumText(new Date(am)) })}
          </span>
        )}
      </span>
    </li>
  );
}

/**
 * Die Übersicht. Beispiel: zwei Erfolge erreicht → „2 von 39 erreicht“, darunter die Gruppen.
 * Mit `kompakt` (Tagebuch) eine kleinere Überschrift.
 */
export function Erfolgsuebersicht({ kompakt = false }: { readonly kompakt?: boolean }) {
  const erreicht = useSpeicher((z) => z.daten.abenteuererfolge.erreicht);
  const am = new Map(erreicht.map((e) => [e.kennung, e.erreicht]));
  const anzahl = ERFOLGE.filter((e) => am.has(e.kennung)).length;
  const anteil = Math.round((anzahl / ERFOLGE.length) * GANZ);
  const Titel = kompakt ? "h4" : "h3";
  return (
    <div className="abenteuer-erfolge" data-testid="abenteuer-erfolge">
      <p className="abenteuer-erfolge-stand" data-testid="abenteuer-erfolge-stand">
        {tSpiel("erfolge.stand", { anzahl, gesamt: ERFOLGE.length })}
      </p>
      <span className="abenteuer-sammlung-balken" aria-hidden="true">
        <span style={{ width: `${anteil}%` }} />
      </span>
      {ERFOLGSGRUPPEN.map((gruppe) => (
        <section key={gruppe}>
          <Titel>{tSpiel(`erfolge.gruppe.${gruppe}`)}</Titel>
          <ul className="abenteuer-erfolgsliste">
            {ERFOLGE.filter((e) => e.gruppe === gruppe).map((e) => (
              <Erfolgszeile key={e.kennung} erfolg={e} am={am.get(e.kennung) ?? null} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Die Übersicht zum Aufklappen (Tagebuch, „Mein Spiel“): „Erfolge: 2 von 39 erreicht.“ */
export function Erfolgsklappe() {
  const erreicht = useSpeicher((z) => z.daten.abenteuererfolge.erreicht);
  const anzahl = ERFOLGE.filter((e) => erreicht.some((x) => x.kennung === e.kennung)).length;
  return (
    <details className="abenteuer-buch-klappe" data-testid="abenteuer-erfolgsklappe">
      <summary>
        {tSpiel("erfolge.titel")}: {tSpiel("erfolge.stand", { anzahl, gesamt: ERFOLGE.length })}
      </summary>
      <Erfolgsuebersicht kompakt />
    </details>
  );
}
