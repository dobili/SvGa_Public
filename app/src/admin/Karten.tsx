/**
 * Reiter „Karten“ des Dashboards: der Karteneditor und seine Einsendungen (Wunsch des Autors,
 * 20.12.2026).
 *
 * Rolle im Gesamtbild: Der Editor läuft unter /admin/karten/ (hinter Cloudflare Access, Daten aus
 * dem aktuellen Paket, skripte/baue-editor.mjs). „An den Chat schicken“ legt die Änderungen in
 * D1 ab (worker/editor.ts); ein Chat arbeitet sie ein (pipeline/abenteuer/editorabholen.py) und
 * legt Stand, Bericht und Vorschaubilder dazu. Hier sieht der Autor die Liste mit Stand und öffnet
 * je Einsendung den Bericht.
 * Abhängigkeiten: schnittstelle.ts (Abrufe), Markdown.tsx, kartentexte.ts, texte.ts (zeitText).
 */
import { useEffect, useState } from "react";
import { ladeEinsendungen, type Einsendung } from "./schnittstelle";
import { Markdown } from "./Markdown";
import { bloecke } from "./markdown";
import { KARTENTEXTE } from "./kartentexte";
import { mit, zeitText } from "./texte";

/** Adresse des Editors (ein eigener Tab: Er braucht die ganze Breite). */
const EDITOR_ADRESSE = "/admin/karten/";

/** Eine Einsendung: Kopf mit Stand, auf Wunsch Bericht und Vorschaubilder. */
function Einsendungszeile({ e }: { e: Einsendung }) {
  const [offen, setzeOffen] = useState(false);
  return (
    <li className="admin-karte">
      <button type="button" onClick={() => setzeOffen((o) => !o)} aria-expanded={offen}>
        {mit(KARTENTEXTE.kopf, { id: e.id, zeit: zeitText(e.zeit) })} ·{" "}
        <strong>{KARTENTEXTE.stand[e.stand]}</strong>
      </button>
      <p className="admin-leise">{e.karten || KARTENTEXTE.ohneKarten}</p>
      {e.notiz ? <p>{e.notiz}</p> : null}
      {offen ? (
        <div>
          {e.bericht ? (
            <Markdown bloecke={bloecke(e.bericht)} />
          ) : (
            <p className="admin-leise">{KARTENTEXTE.ohneBericht}</p>
          )}
          {e.pins.length ? (
            <>
              <h3>{KARTENTEXTE.pins}</h3>
              <ul>
                {e.pins.map((p) => (
                  <li key={p.id}>
                    <strong>{KARTENTEXTE.pinstand[p.stand]}</strong> ·{" "}
                    {p.datei.replace(/\.json$/, "")}: {p.text}
                    {p.antwort ? <p className="admin-leise">{p.antwort}</p> : null}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {e.bilder.map((name) => (
            <figure key={name}>
              <img
                src={`/api/admin/editor/${e.id}/bild/${encodeURIComponent(name)}`}
                alt={name}
                loading="lazy"
                style={{ maxWidth: "100%", imageRendering: "pixelated" }}
              />
              <figcaption className="admin-leise">{name}</figcaption>
            </figure>
          ))}
        </div>
      ) : null}
    </li>
  );
}

/** Der Reiter: Knopf zum Editor und die Liste der Einsendungen (neueste zuerst). */
export function Karten() {
  const [einsendungen, setzeEinsendungen] = useState<Einsendung[] | null>(null);
  const [fehler, setzeFehler] = useState(false);
  useEffect(() => {
    let aktiv = true;
    ladeEinsendungen()
      .then((liste) => {
        if (aktiv) setzeEinsendungen(liste);
      })
      .catch((grund: unknown) => {
        console.warn("Einsendungen nicht ladbar", grund);
        if (aktiv) setzeFehler(true);
      });
    return () => {
      aktiv = false;
    };
  }, []);
  return (
    <section>
      <p className="admin-karte">
        {KARTENTEXTE.erklaerung}{" "}
        <a href={EDITOR_ADRESSE} target="_blank" rel="noopener">
          {KARTENTEXTE.oeffnen}
        </a>
      </p>
      <h2>{KARTENTEXTE.einsendungen}</h2>
      {fehler ? <p className="admin-karte">{KARTENTEXTE.fehler}</p> : null}
      {!fehler && !einsendungen ? <p className="admin-leise">{KARTENTEXTE.laden}</p> : null}
      {einsendungen?.length === 0 ? <p className="admin-leise">{KARTENTEXTE.keine}</p> : null}
      <ul className="admin-liste">
        {einsendungen?.map((e) => (
          <Einsendungszeile key={e.id} e={e} />
        ))}
      </ul>
    </section>
  );
}
