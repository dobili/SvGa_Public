/**
 * Seitenleiste des Wikis: „Hier anfangen“, Suche im ganzen Text, Titelfilter und je Bereich ein
 * aufklappbarer Baum der Seiten (wikibaum.ts). Auf breiten Bildschirmen steht sie neben der Seite,
 * auf dem Handy ist sie die Liste, aus der man eine Seite öffnet (Wiki.tsx, wiki.css).
 *
 * Rolle im Gesamtbild: Wunsch des Autors (20.12.2026): das Wiki allein verstehen, mit einer
 * Seitenleiste mit Baum statt langer Liste. Der Verlauf (Entscheidungen, Fortschritt) ist zu
 * Beginn zugeklappt; die offene Seite ist hervorgehoben und ihr Zweig aufgeklappt.
 * Abhängigkeiten: schnittstelle.ts, wikibaum.ts, markdown.ts, texte.ts, wikiadresse.ts.
 */
import { useState } from "react";
import { seitentitel } from "./markdown";
import { sucheImWiki, WIKIBEREICHE, type Wikieintrag, type Wikitreffer } from "./schnittstelle";
import { TEXTE } from "./texte";
import { baum, vorfahren, type Baumknoten } from "./wikibaum";
import { adresseZu, type Wikiname } from "./wikiadresse";

type Oeffnen = (pfad: string) => void;

/** Suchfeld und Treffer mit Ausschnitt. */
function Suche({ wiki, oeffne }: { wiki: Wikiname; oeffne: Oeffnen }) {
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
        <ul className="admin-wikiliste" data-testid="wiki-treffer">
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

/** Gemeinsamer Zustand der Zweige: aufgeklappte Pfade und die offene Seite. */
interface Zweigzustand {
  readonly offen: ReadonlySet<string>;
  readonly umschalten: (pfad: string) => void;
  readonly aktuell: string | null;
  readonly oeffne: Oeffnen;
  readonly wiki: Wikiname;
}

/** Ein Knoten mit Aufklapper (nur bei Unterseiten) und Link. */
function Zweig({ knoten, z }: { knoten: Baumknoten; z: Zweigzustand }) {
  const { pfad } = knoten.seite;
  const auf = z.offen.has(pfad);
  return (
    <li>
      <div className="admin-zweig">
        {knoten.kinder.length > 0 ? (
          <button
            type="button"
            className="admin-aufklapper"
            aria-expanded={auf}
            aria-label={knoten.kurztitel}
            onClick={() => z.umschalten(pfad)}
          >
            {auf ? "▾" : "▸"}
          </button>
        ) : (
          <span className="admin-aufklapper" aria-hidden="true" />
        )}
        <a
          href={adresseZu({ wiki: z.wiki, seite: pfad })}
          className="admin-baumlink"
          aria-current={z.aktuell === pfad ? "page" : undefined}
          onClick={(e) => {
            e.preventDefault();
            z.oeffne(pfad);
          }}
        >
          {seitentitel(knoten.kurztitel)}
        </a>
      </div>
      {auf && (
        <ul>
          {knoten.kinder.map((k) => (
            <Zweig key={k.seite.pfad} knoten={k} z={z} />
          ))}
        </ul>
      )}
    </li>
  );
}

/** Ein Bereich als aufklappbare Gruppe mit seinem Baum. */
function Gruppe(props: {
  bereich: Wikieintrag["bereich"];
  seiten: Wikieintrag[];
  zu: boolean;
  z: Zweigzustand;
}) {
  if (props.seiten.length === 0) return null;
  return (
    <details className="admin-wikigruppe" open={!props.zu}>
      <summary>
        {TEXTE.wiki.bereiche[props.bereich]} ({props.seiten.length})
      </summary>
      <ul className="admin-baum">
        {baum(props.seiten).map((k) => (
          <Zweig key={k.seite.pfad} knoten={k} z={props.z} />
        ))}
      </ul>
    </details>
  );
}

/** Aufgeklappte Zweige: zu Beginn die Vorfahren der offenen Seite. */
function useOffeneZweige(seiten: readonly Wikieintrag[], aktuell: string | null) {
  const [offen, setzeOffen] = useState<Set<string>>(() => new Set());
  const mitPfad = new Set([...offen, ...(aktuell ? vorfahren(aktuell, seiten) : [])]);
  const umschalten = (pfad: string) =>
    setzeOffen((alt) => {
      const neu = new Set([...alt, ...(aktuell ? vorfahren(aktuell, seiten) : [])]);
      if (neu.has(pfad)) neu.delete(pfad);
      else neu.add(pfad);
      return neu;
    });
  return { offen: mitPfad, umschalten };
}

/** Die ganze Leiste. `seiten` null: wird noch geladen. */
export function Wikileiste(props: {
  wiki: Wikiname;
  seiten: Wikieintrag[] | null;
  aktuell: string | null;
  oeffne: Oeffnen;
}) {
  const [filter, setzeFilter] = useState("");
  const alle = props.seiten ?? [];
  const zweige = useOffeneZweige(alle, props.aktuell);
  const passend = alle.filter((s) => s.titel.toLowerCase().includes(filter.toLowerCase()));
  const aktuellerBereich = alle.find((s) => s.pfad === props.aktuell)?.bereich;
  const z: Zweigzustand = {
    ...zweige,
    aktuell: props.aktuell,
    oeffne: props.oeffne,
    wiki: props.wiki,
  };
  return (
    <nav className="admin-wikileiste" aria-label={TEXTE.wiki.leiste} data-testid="wiki-leiste">
      {alle
        .filter((s) => s.bereich === "start")
        .map((s) => (
          <button
            key={s.pfad}
            type="button"
            className="admin-hieranfangen"
            data-testid="wiki-hier-anfangen"
            aria-current={props.aktuell === s.pfad ? "page" : undefined}
            onClick={() => props.oeffne(s.pfad)}
          >
            {TEXTE.wiki.hierAnfangen}
          </button>
        ))}
      <Suche wiki={props.wiki} oeffne={props.oeffne} />
      <input
        type="search"
        className="admin-wikifilter"
        aria-label={TEXTE.wiki.filter}
        placeholder={TEXTE.wiki.filter}
        value={filter}
        onChange={(e) => setzeFilter(e.target.value)}
      />
      {!props.seiten && <p>{TEXTE.laden}</p>}
      {props.seiten?.length === 0 && <p className="admin-leise">{TEXTE.wiki.leer}</p>}
      {WIKIBEREICHE.filter((b) => b !== "start").map((b) => (
        <Gruppe
          key={`${b}-${filter !== ""}`}
          bereich={b}
          seiten={passend.filter((s) => s.bereich === b)}
          zu={filter === "" && b === "verlauf" && aktuellerBereich !== "verlauf"}
          z={z}
        />
      ))}
    </nav>
  );
}
