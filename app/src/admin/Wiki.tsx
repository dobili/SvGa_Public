/**
 * Reiter „Wiki“ des Dashboards (Paket D): zwei Wikis (Schach-App, Spiel) mit Umschalter, links die
 * Seitenleiste (Wikileiste.tsx: Hier anfangen, Suche, Filter, Baum je Bereich), rechts die offene
 * Seite (WikiSeite.tsx) oder die Einleitung des Wikis. Wiki, Seite und Sprungmarke stehen in der
 * Adresse (wikiadresse.ts): Links, Neuladen und Zurück im Browser führen genau dorthin.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (Ideensammlung 26.10.2026): Code und Projekt
 * aufbereitet nachlesen, auch auf dem Handy, mit Suche. Seit 20.12.2026 (Wunsch des Autors: das
 * Wiki allein verstehen, Bedienung zuerst) Seitenleiste mit Baum, Zurück über den Browserverlauf,
 * Lesebreite von etwa 75 Zeichen. Auf dem Handy (eine Spalte) zeigt der Reiter entweder die
 * Leiste oder die Seite (wiki.css, `data-seite`). Die Seiten liegen in D1 (worker/wiki.ts);
 * gebaut werden sie im Lauf „Wartung“ (pipeline/wiki.py).
 * Abhängigkeiten: schnittstelle.ts, wikiadresse.ts, Wikileiste.tsx, WikiSeite.tsx, texte.ts.
 */
import { useEffect, useState } from "react";
import { ladeWikiliste, type Wikieintrag } from "./schnittstelle";
import { TEXTE } from "./texte";
import { Wikileiste } from "./Wikileiste";
import { WikiSeite } from "./WikiSeite";
import {
  liesWikiadresse,
  schreibeWikiadresse,
  sichereWikiadresse,
  wikiZurueck,
  WIKIS,
  type Wikiadresse,
  type Wikiname,
} from "./wikiadresse";

const UEBERSICHT: Wikiadresse = { wiki: "app", seite: null };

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

/** Wiki, Seite und Marke, gespiegelt in der Adresse; Zurück im Browser stellt sie wieder her. */
function useWikiadresse(): [Wikiadresse, (neu: Wikiadresse) => void] {
  const [adresse, setzeAdresse] = useState<Wikiadresse>(() => liesWikiadresse() ?? UEBERSICHT);
  useEffect(() => {
    sichereWikiadresse(UEBERSICHT);
    const zurueck = () => setzeAdresse(liesWikiadresse() ?? UEBERSICHT);
    window.addEventListener("popstate", zurueck);
    return () => window.removeEventListener("popstate", zurueck);
  }, []);
  const setze = (neu: Wikiadresse) => {
    schreibeWikiadresse(neu);
    setzeAdresse(neu);
  };
  return [adresse, setze];
}

/** Seitenliste eines Wikis (für Leiste und Baum); null, solange sie lädt. */
function useSeitenliste(wiki: Wikiname): Wikieintrag[] | null {
  const [liste, setzeListe] = useState<{ wiki: Wikiname; seiten: Wikieintrag[] } | null>(null);
  useEffect(() => {
    let aktiv = true;
    ladeWikiliste(wiki)
      .then((seiten) => aktiv && setzeListe({ wiki, seiten }))
      .catch((grund: unknown) => console.warn("Wiki nicht geladen:", grund));
    return () => {
      aktiv = false;
    };
  }, [wiki]);
  return liste?.wiki === wiki ? liste.seiten : null;
}

/** Der Reiter: Umschalter, Leiste und Seite (oder Einleitung). */
export function Wiki() {
  const [adresse, setze] = useWikiadresse();
  const { wiki, seite } = adresse;
  const seiten = useSeitenliste(wiki);
  const oeffne = (pfad: string, marke = "") =>
    setze({ wiki, seite: pfad, ...(marke ? { marke } : {}) });
  const zurListe = () => wikiZurueck(() => setze({ wiki, seite: null }));
  return (
    <section className="admin-wikiraster" data-testid="wiki" data-seite={seite ? "ja" : "nein"}>
      <div className="admin-wikikopf">
        <Umschalter wiki={wiki} waehle={(w) => setze({ wiki: w, seite: null })} />
      </div>
      <Wikileiste key={wiki} wiki={wiki} seiten={seiten} aktuell={seite} oeffne={oeffne} />
      <div className="admin-wikiinhalt">
        {seite ? (
          <WikiSeite
            wiki={wiki}
            pfad={seite}
            marke={adresse.marke ?? ""}
            oeffne={oeffne}
            zurueck={zurListe}
          />
        ) : (
          <div className="admin-karte admin-wikieinleitung">
            <h2>{TEXTE.wiki.titel[wiki]}</h2>
            <p className="admin-leise">{TEXTE.wiki.erklaerung[wiki]}</p>
          </div>
        )}
      </div>
    </section>
  );
}
