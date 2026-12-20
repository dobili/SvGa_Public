/**
 * Reiter „Wiki“ des Dashboards (Paket D): Liste nach Bereich (Projekt, Code), Titelfilter, Suche
 * im ganzen Text mit Ausschnitt, Ansicht einer Seite. Seit 17.11.2026 zwei getrennte Wikis auf
 * derselben Plattform, oben der Umschalter „Schach-App / Spiel“; Wiki und offene Seite stehen in
 * der Adresse (wikiadresse.ts), damit Links und Neuladen genau dorthin führen. Seit 20.12.2026
 * (Wunsch des Autors: das Wiki allein verstehen) oben „Hier anfangen“, die Liste in aufklappbaren
 * Gruppen je Bereich (der Verlauf zugeklappt) und die Seite in WikiSeite.tsx.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (Ideensammlung 26.10.2026): Code und Projekt
 * aufbereitet nachlesen, auch auf dem Handy, mit Suche. Die Seiten liegen in D1 (worker/wiki.ts);
 * gebaut werden sie im Lauf „Wartung“ (pipeline/wiki.py).
 * Abhängigkeiten: schnittstelle.ts, wikiadresse.ts, WikiSeite.tsx, markdown.ts, texte.ts.
 */
import { useEffect, useState } from "react";
import { seitentitel } from "./markdown";
import {
  ladeWikiliste,
  sucheImWiki,
  WIKIBEREICHE,
  type Wikieintrag,
  type Wikitreffer,
} from "./schnittstelle";
import { TEXTE } from "./texte";
import { WikiSeite } from "./WikiSeite";
import {
  liesWikiadresse,
  schreibeWikiadresse,
  WIKIS,
  type Wikiadresse,
  type Wikiname,
} from "./wikiadresse";

type Bereich = Wikieintrag["bereich"];

/** Suchfeld und Treffer mit Ausschnitt. */
function Suche({ wiki, oeffne }: { wiki: Wikiname; oeffne: (pfad: string) => void }) {
  const [begriff, setzeBegriff] = useState("");
  const [treffer, setzeTreffer] = useState<Wikitreffer[] | null>(null);
  const suche = () => {
    sucheImWiki(wiki, begriff)
      .then(setzeTreffer)
      .catch((grund: unknown) => console.warn("Suche gescheitert:", grund));
  };
  return (
    <form
      className="admin-wikisuche"
      onSubmit={(e) => {
        e.preventDefault();
        suche();
      }}
    >
      <input
        type="search"
        aria-label={TEXTE.wiki.suche}
        placeholder={TEXTE.wiki.suche}
        value={begriff}
        onChange={(e) => setzeBegriff(e.target.value)}
      />
      <button type="submit">{TEXTE.wiki.suchen}</button>
      {treffer && treffer.length === 0 && <p className="admin-leise">{TEXTE.wiki.keineTreffer}</p>}
      {treffer && treffer.length > 0 && (
        <ul className="admin-wikiliste">
          {treffer.map((t) => (
            <li key={t.pfad}>
              <button type="button" className="admin-wikilink" onClick={() => oeffne(t.pfad)}>
                <strong>{seitentitel(t.titel)}</strong>
                <span className="admin-leise">{t.ausschnitt}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

/** Umschalter „Schach-App / Spiel“ oben im Reiter. */
function Umschalter({ wiki, waehle }: { wiki: Wikiname; waehle: (w: Wikiname) => void }) {
  return (
    <div className="admin-reiter" role="group" aria-label={TEXTE.wiki.umschalter}>
      {WIKIS.map((w) => (
        <button key={w} type="button" aria-pressed={wiki === w} onClick={() => waehle(w)}>
          {TEXTE.wiki.wikis[w]}
        </button>
      ))}
    </div>
  );
}

/** Wiki und offene Seite, gespiegelt in der Adresse; Zurück im Browser stellt sie wieder her. */
function useWikiadresse(): [Wikiadresse, (neu: Wikiadresse) => void] {
  const [adresse, setzeAdresse] = useState<Wikiadresse>(
    () => liesWikiadresse() ?? { wiki: "app", seite: null },
  );
  useEffect(() => {
    const zurueck = () => setzeAdresse(liesWikiadresse() ?? { wiki: "app", seite: null });
    window.addEventListener("popstate", zurueck);
    return () => window.removeEventListener("popstate", zurueck);
  }, []);
  const setze = (neu: Wikiadresse) => {
    schreibeWikiadresse(neu);
    setzeAdresse(neu);
  };
  return [adresse, setze];
}

/** Gruppe eines Bereichs, aufklappbar; der Verlauf ist zu Beginn zugeklappt. */
function Gruppe(props: {
  bereich: Bereich;
  seiten: Wikieintrag[];
  offen: boolean;
  oeffne: (pfad: string) => void;
}) {
  if (props.seiten.length === 0) return null;
  return (
    <details className="admin-wikigruppe" open={props.offen}>
      <summary>
        {TEXTE.wiki.bereiche[props.bereich]} ({props.seiten.length})
      </summary>
      <ul className="admin-wikiliste">
        {props.seiten.map((s) => (
          <li key={s.pfad}>
            <button type="button" className="admin-wikilink" onClick={() => props.oeffne(s.pfad)}>
              {seitentitel(s.titel)}
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}

/**
 * Liste eines Wikis: oben „Hier anfangen“, dann je Bereich eine aufklappbare Gruppe (Projekt,
 * Code, Rezepte offen, Verlauf zu), dazu ein Titelfilter, der alle Gruppen öffnet.
 */
function Liste({ wiki, oeffne }: { wiki: Wikiname; oeffne: (pfad: string) => void }) {
  const [seiten, setzeSeiten] = useState<Wikieintrag[] | null>(null);
  const [filter, setzeFilter] = useState("");
  useEffect(() => {
    ladeWikiliste(wiki)
      .then(setzeSeiten)
      .catch((grund: unknown) => console.warn("Wiki nicht geladen:", grund));
  }, [wiki]);
  const passend = (seiten ?? []).filter((s) =>
    s.titel.toLowerCase().includes(filter.toLowerCase()),
  );
  const start = passend.filter((s) => s.bereich === "start");
  return (
    <>
      {start.map((s) => (
        <button
          key={s.pfad}
          type="button"
          className="admin-hieranfangen"
          data-testid="wiki-hier-anfangen"
          onClick={() => oeffne(s.pfad)}
        >
          {TEXTE.wiki.hierAnfangen}
        </button>
      ))}
      <input
        type="search"
        aria-label={TEXTE.wiki.filter}
        placeholder={TEXTE.wiki.filter}
        value={filter}
        onChange={(e) => setzeFilter(e.target.value)}
      />
      {!seiten && <p>{TEXTE.laden}</p>}
      {seiten && seiten.length === 0 && <p className="admin-leise">{TEXTE.wiki.leer}</p>}
      {WIKIBEREICHE.filter((b) => b !== "start").map((b) => (
        <Gruppe
          key={`${b}-${filter !== ""}`}
          bereich={b}
          seiten={passend.filter((s) => s.bereich === b)}
          offen={filter !== "" || b !== "verlauf"}
          oeffne={oeffne}
        />
      ))}
    </>
  );
}

/** Der Reiter: Umschalter der Wikis, Suche, Liste oder Seite. */
export function Wiki() {
  const [{ wiki, seite }, setze] = useWikiadresse();
  const [marke, setzeMarke] = useState("");
  const oeffne = (pfad: string, sprung = "") => {
    setzeMarke(sprung);
    setze({ wiki, seite: pfad });
  };
  if (seite) {
    return (
      <WikiSeite
        wiki={wiki}
        pfad={seite}
        marke={marke}
        oeffne={oeffne}
        zurueck={() => setze({ wiki, seite: null })}
      />
    );
  }
  return (
    <section className="admin-karte" data-testid="wiki">
      <Umschalter wiki={wiki} waehle={(w) => setze({ wiki: w, seite: null })} />
      <h2>{TEXTE.wiki.titel[wiki]}</h2>
      <p className="admin-leise">{TEXTE.wiki.erklaerung[wiki]}</p>
      <Suche key={wiki} wiki={wiki} oeffne={oeffne} />
      <Liste key={wiki} wiki={wiki} oeffne={oeffne} />
    </section>
  );
}
