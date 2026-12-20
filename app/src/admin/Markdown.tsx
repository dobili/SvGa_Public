/**
 * Zeigt eine Wiki-Seite (Markdown) als React-Elemente, ohne HTML-Text einzusetzen (Paket D).
 * Seit 20.12.2026: interne Links („wiki:PFAD“) öffnen die Seite im selben Tab (über `oeffne`),
 * Überschriften tragen Sprungmarken, Codeblöcke „```mermaid“ werden Diagramme (Diagramm.tsx).
 * Abhängigkeiten: markdown.ts, Diagramm.tsx, wikiadresse.ts.
 */
import { createContext, createElement, useContext } from "react";
import { Diagramm } from "./Diagramm";
import { inline, type Block } from "./markdown";
import { adresseZu, type Wikiname } from "./wikiadresse";

/** Öffnet eine Seite des Wikis (Pfad, Sprungmarke oder ""). */
export type Oeffne = (pfad: string, marke: string) => void;

/** Wiki und Öffnen für interne Links, ohne sie durch jeden Baustein zu reichen. */
const Ziel = createContext<{ wiki: Wikiname; oeffne: Oeffne } | null>(null);

/** Interner Link: echte Adresse (neuer Tab mit Mittelklick geht), Klick öffnet hier. */
function Wikilink({ text, pfad, marke }: { text: string; pfad: string; marke: string }) {
  const ziel = useContext(Ziel);
  if (!ziel) return <span>{text}</span>;
  const adresse = adresseZu({ wiki: ziel.wiki, seite: pfad, marke });
  return (
    <a
      href={adresse}
      onClick={(e) => {
        e.preventDefault();
        ziel.oeffne(pfad, marke);
      }}
    >
      {text}
    </a>
  );
}

/** Eine Zeile mit Fett, Code und Links. */
function Zeile({ text }: { text: string }) {
  return (
    <>
      {inline(text).map((teil, i) => {
        if (teil.art === "fett") return <strong key={i}>{teil.text}</strong>;
        if (teil.art === "code") return <code key={i}>{teil.text}</code>;
        if (teil.art === "wiki") return <Wikilink key={i} {...teil} />;
        if (teil.art === "link") {
          return (
            <a key={i} href={teil.ziel} target="_blank" rel="noreferrer noopener">
              {teil.text}
            </a>
          );
        }
        return <span key={i}>{teil.text}</span>;
      })}
    </>
  );
}

/**
 * Ein Block; Überschriften eine Stufe kleiner, weil die Seite selbst schon h2 trägt: „##“ → h3,
 * „###“ → h4 (vorher zwei Stufen, „###“ als h5 war kleiner als der Text, N1040).
 */
function Blockansicht({ block }: { block: Block }) {
  switch (block.art) {
    case "ueberschrift":
      return createElement(
        `h${Math.min(6, block.ebene + 1)}`,
        { id: block.marke || undefined },
        <Zeile text={block.text} />,
      );
    case "absatz":
      return (
        <p>
          <Zeile text={block.text} />
        </p>
      );
    case "zitat":
      return (
        <blockquote>
          <Zeile text={block.text} />
        </blockquote>
      );
    case "code":
      return block.sprache === "mermaid" ? (
        <Diagramm text={block.text} />
      ) : (
        <pre className="admin-code" tabIndex={0}>
          {block.text}
        </pre>
      );
    case "liste":
      return createElement(
        block.geordnet ? "ol" : "ul",
        null,
        block.punkte.map((punkt, i) => (
          <li key={i}>
            <Zeile text={punkt} />
          </li>
        )),
      );
    case "tabelle": {
      const [kopf, ...rumpf] = block.kopf ? block.zeilen : [undefined, ...block.zeilen];
      return (
        <div className="admin-tabelle" tabIndex={0}>
          <table>
            {kopf && (
              <thead>
                <tr>
                  {kopf.map((zelle, j) => (
                    <th key={j}>
                      <Zeile text={zelle} />
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {rumpf.map((zeile, i) => (
                <tr key={i}>
                  {(zeile ?? []).map((zelle, j) => (
                    <td key={j}>
                      <Zeile text={zelle} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
  }
}

/**
 * Die Blöcke einer Seite (seitenbloecke aus markdown.ts). Mit `wiki` und `oeffne` werden interne
 * Links klickbar; ohne sie bleiben sie Text.
 */
export function Markdown({
  bloecke,
  wiki = null,
  oeffne = null,
}: {
  bloecke: readonly Block[];
  wiki?: Wikiname | null;
  oeffne?: Oeffne | null;
}) {
  return (
    <Ziel.Provider value={wiki && oeffne ? { wiki, oeffne } : null}>
      <div className="admin-wikitext">
        {bloecke.map((block, i) => (
          <Blockansicht key={i} block={block} />
        ))}
      </div>
    </Ziel.Provider>
  );
}
