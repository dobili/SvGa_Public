/**
 * Eine geöffnete Seite des Wikis im Dashboard: Brotkrumen (Wiki › Bereich › Seite), Quelle mit
 * Link auf GitHub und Tag der letzten Änderung, Inhaltsverzeichnis ab drei Überschriften, dann der
 * Text (Markdown.tsx) mit klickbaren internen Links.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (20.12.2026): Mit dem Wiki allein verstehen, wie das
 * Projekt programmiert ist. Dafür muss jede Seite sagen, wo sie steht und woher sie kommt, und
 * lange Seiten brauchen Sprungmarken. Daten: worker/wiki.ts, gebaut von pipeline/wiki.py und
 * pipeline/wiki_aufbereiten.py.
 * Abhängigkeiten: schnittstelle.ts, markdown.ts, Markdown.tsx, texte.ts, wikiadresse.ts.
 */
import { useEffect, useState } from "react";
import { Markdown, type Oeffne } from "./Markdown";
import { inhaltsverzeichnis, seitenbloecke, seitentitel } from "./markdown";
import { ladeWikiseite, type Wikibereich, type Wikieintrag } from "./schnittstelle";
import { mit, TEXTE, zeitText } from "./texte";
import { quelladresse, type Wikiname } from "./wikiadresse";

/** Springt zur Sprungmarke, sobald sie im Text steht. */
function springe(marke: string): void {
  if (!marke) {
    window.scrollTo({ top: 0 });
    return;
  }
  document.getElementById(marke)?.scrollIntoView({ block: "start" });
}

/** Brotkrumen: Wiki und Bereich führen zurück zur Liste. */
function Brotkrumen(props: {
  wiki: Wikiname;
  bereich: Wikibereich;
  titel: string;
  zurueck: () => void;
}) {
  return (
    <nav className="admin-brotkrumen" aria-label={TEXTE.wiki.brotkrumen}>
      <button type="button" className="admin-textknopf" onClick={props.zurueck}>
        {TEXTE.wiki.titel[props.wiki]}
      </button>
      <span aria-hidden="true"> › </span>
      <button type="button" className="admin-textknopf" onClick={props.zurueck}>
        {TEXTE.wiki.bereiche[props.bereich]}
      </button>
      <span aria-hidden="true"> › </span>
      <span>{seitentitel(props.titel)}</span>
    </nav>
  );
}

/** Quelle und Stand unter dem Titel. */
function Herkunft({ seite }: { seite: Wikieintrag }) {
  const tag = seite.geaendert ? mit(TEXTE.wiki.geaendert, { tag: seite.geaendert }) : null;
  return (
    <p className="admin-leise">
      {TEXTE.wiki.quelle}:{" "}
      <a href={quelladresse(seite.quelle)} target="_blank" rel="noreferrer noopener">
        {seite.quelle}
      </a>
      {tag ? `, ${tag}` : ""} · {mit(TEXTE.wiki.hochgeladen, { zeit: zeitText(seite.zeit) })}
    </p>
  );
}

/** Inhaltsverzeichnis mit Sprungmarken. */
function Verzeichnis({ eintraege }: { eintraege: ReturnType<typeof inhaltsverzeichnis> }) {
  if (eintraege.length === 0) return null;
  return (
    <nav className="admin-verzeichnis" aria-label={TEXTE.wiki.inhalt}>
      <strong>{TEXTE.wiki.inhalt}</strong>
      <ul>
        {eintraege.map((e) => (
          <li key={e.marke} className={e.ebene === 3 ? "tiefer" : undefined}>
            <a
              href={`#${e.marke}`}
              onClick={(ereignis) => {
                ereignis.preventDefault();
                springe(e.marke);
              }}
            >
              {seitentitel(e.text)}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Eine geöffnete Seite. `marke`: Sprungmarke nach dem Laden (aus einem internen Link). */
export function WikiSeite(props: {
  wiki: Wikiname;
  pfad: string;
  marke: string;
  oeffne: Oeffne;
  zurueck: () => void;
}) {
  const { wiki, pfad, marke } = props;
  const [seite, setzeSeite] = useState<(Wikieintrag & { inhalt: string }) | null>(null);
  useEffect(() => {
    let aktiv = true;
    ladeWikiseite(wiki, pfad)
      .then((s) => aktiv && setzeSeite(s))
      .catch((grund: unknown) => console.warn("Wiki-Seite nicht geladen:", grund));
    return () => {
      aktiv = false;
    };
  }, [wiki, pfad]);
  useEffect(() => {
    if (seite) springe(marke);
  }, [seite, marke]);
  if (!seite) return <article className="admin-karte">{TEXTE.laden}</article>;
  const bloecke = seitenbloecke(seite.inhalt, seite.titel);
  return (
    <article className="admin-karte" data-testid="wiki-seite">
      <Brotkrumen wiki={wiki} bereich={seite.bereich} titel={seite.titel} zurueck={props.zurueck} />
      <h2>{seitentitel(seite.titel)}</h2>
      <Herkunft seite={seite} />
      <Verzeichnis eintraege={inhaltsverzeichnis(bloecke)} />
      <Markdown bloecke={bloecke} wiki={wiki} oeffne={props.oeffne} />
      <button type="button" onClick={props.zurueck}>
        {TEXTE.wiki.zurueck}
      </button>
    </article>
  );
}
