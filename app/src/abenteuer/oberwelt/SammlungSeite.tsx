/**
 * Die Seite „Sammlung“ des Clubtagebuchs (Erweiterung K, vom Autor freigegeben, 5.12.2026): je
 * Sammelziel eine Zeile mit Namen, „x von y“ und Balken; darunter die Fundstücke nach Ort, gefundene
 * mit Bild und Namen, fehlende nur als „?“. Eine volle Sammlung bekommt einen kleinen Glanzpunkt
 * (goldener Rand, Stern und „Vollständig!“; nur Text und Farbe, keine neuen Bilder).
 *
 * Warum: Der Leser sieht, was es zu sammeln gibt und was ihm fehlt, ein Grund, nach dem Abspann
 * weiterzuspielen. Kein Spoiler: Fundreihen erscheinen erst, wenn ihre Suche begonnen hat, fehlende
 * Funde haben weder Namen noch Bild, und Funde nach dem Abspann bleiben vorher ohne Ort
 * (regeln/sammlungfunde.ts).
 * Bedienung: Die Orte sind aufklappbar (details/summary, mit Tastatur und Vorleser bedienbar); erst
 * ein geöffneter Ort lädt seine Bilder. Der Balken ist Schmuck (aria-hidden), die Zahl steht als Text
 * daneben. Farben fest hell wie das ganze Buch (tagebuch.css), also gleich in hellem und dunklem
 * Modus des Geräts.
 * Darunter die gelernten Schachvarianten mit Regel, Ort und Lehrer (regeln/variantenbuch.ts,
 * 12.12.2026). Dazu Finchs Sammelkarte und die Texte der Funde (bis 1.1.2027 die Seite „Funde“).
 * Rolle im Gesamtbild: Teil von oberwelt/Tagebuch.tsx.
 * Abhängigkeiten: regeln/sammlung.ts, regeln/sammlungfunde.ts, regeln/tageskalender.ts,
 * oberwelt/Fundbild.tsx, texte/texte.ts.
 */
import { useState } from "react";
import type { Spieldaten } from "../daten/laden";
import { sammelziele, type Sammelziel } from "../regeln/sammlung";
import { fundgruppen, type Fundgruppe } from "../regeln/sammlungfunde";
import { finchKarteSichtbar } from "../regeln/finchjagd";
import { nachDemAbspann } from "../regeln/tageskalender";
import { gelernteVarianten, type GelernteVariante } from "../regeln/variantenbuch";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import { mitFugen } from "../texte/wortfugen";
import { FinchKarte } from "./FinchKarte";
import { Fundbild } from "./Fundbild";
import { Fundbrett } from "./Fundbrett";
import { usePapierbrett } from "./fundbrettstil";
import "../sammlung.css";

/** Ganzer Balken in Prozent. */
const GANZ = 100;

/** Name einer Fundgruppe: Ort, „noch nicht besucht“ oder „später“. */
function gruppenname(g: Fundgruppe): string {
  if (g.art === "ort") return tSpiel(g.ortname ?? g.schluessel);
  return tSpiel(`tagebuch.sammlung.${g.art}`);
}

/** „x von y“ in Pixelschrift. */
function Stand({ anzahl, gesamt }: { readonly anzahl: number; readonly gesamt: number }) {
  return (
    <span className="abenteuer-sammlung-stand">
      {tSpiel("tagebuch.sammlung.stand", { anzahl, gesamt })}
    </span>
  );
}

/** Eine Zeile: Name als Überschrift, Stand, Balken, Glanzpunkt und Namen des Gesammelten. */
function Zielzeile({ ziel }: { readonly ziel: Sammelziel }) {
  const anteil = ziel.gesamt > 0 ? Math.round((ziel.anzahl / ziel.gesamt) * GANZ) : 0;
  return (
    <li
      className={ziel.voll ? "abenteuer-sammlung-ziel voll" : "abenteuer-sammlung-ziel"}
      data-testid={`abenteuer-sammlung-${ziel.kennung}`}
    >
      <h4>
        {tSpiel(ziel.titel)} <Stand anzahl={ziel.anzahl} gesamt={ziel.gesamt} />
      </h4>
      <span className="abenteuer-sammlung-balken" aria-hidden="true">
        <span style={{ width: `${anteil}%` }} />
      </span>
      {ziel.voll && (
        <p className="abenteuer-sammlung-glanz">
          <span aria-hidden="true">★ </span>
          {tSpiel("tagebuch.sammlung.voll")}
        </p>
      )}
      {ziel.namen.length > 0 && (
        <p className="abenteuer-sammlung-namen">
          {mitFugen(ziel.namen.map((n) => tSpiel(n)).join(" · "))}
        </p>
      )}
    </li>
  );
}

/**
 * Ein aufklappbarer Ort mit seinen Fundstücken. Die Namen stehen immer im Dokument (Suche und
 * Vorleser finden sie, wie alle Seiten des Buchs), die Bilder laden erst beim Öffnen.
 */
function Fundort({ gruppe }: { readonly gruppe: Fundgruppe }) {
  const [offen, setzeOffen] = useState(false);
  const voll = gruppe.anzahl === gruppe.gesamt;
  return (
    <details
      className={voll ? "abenteuer-sammlung-ort voll" : "abenteuer-sammlung-ort"}
      data-testid={`abenteuer-sammlung-ort-${gruppe.schluessel}`}
      onToggle={(e) => setzeOffen(e.currentTarget.open)}
    >
      <summary>
        <span>
          {voll && <span aria-hidden="true">★ </span>}
          {gruppenname(gruppe)}
        </span>
        <Stand anzahl={gruppe.anzahl} gesamt={gruppe.gesamt} />
      </summary>
      <ul className="abenteuer-sammlung-funde">
        {gruppe.kaestchen.map((k) =>
          k.gefunden && k.name ? (
            <li key={k.kennung} className="gefunden">
              {k.brett ? (
                offen && <Fundbrett fen={k.brett} klein />
              ) : (
                <Fundbild bild={offen ? k.bild : null} klein />
              )}
              <span>{mitFugen(tSpiel(k.name))}</span>
            </li>
          ) : (
            <li key={k.kennung} className="fehlt" aria-label={tSpiel("tagebuch.sammlung.fehlt")}>
              <span aria-hidden="true">?</span>
            </li>
          ),
        )}
      </ul>
    </details>
  );
}

/** Wo und bei wem gelernt: „Gelernt bei Rangerin Bell, Geysirbecken.“; ohne Angabe nichts. */
function lernort(v: GelernteVariante): string | null {
  if (!v.ort) return null;
  const ort = tSpiel(v.ort);
  if (!v.lehrer) return tSpiel("tagebuch.varianten.in", { ort });
  return tSpiel("tagebuch.varianten.beiIn", { lehrer: tSpiel(v.lehrer), ort });
}

/**
 * Die gelernten Schachvarianten (regeln/variantenbuch.ts, Wunsch des Autors 12.12.2026): Name,
 * Kurzregel, Ort und Lehrer; ohne gelernte Variante ein Satz, dass es sie unterwegs gibt.
 */
function Variantenliste({ variablen }: { readonly variablen: Abenteuerstand["dialogvariablen"] }) {
  const liste = gelernteVarianten(variablen);
  if (liste.length === 0) return <p className="hinweis">{tSpiel("tagebuch.varianten.keine")}</p>;
  return (
    <ul className="abenteuer-sammlung" data-testid="abenteuer-varianten">
      {liste.map((v) => (
        <li
          key={v.kennung}
          className="abenteuer-sammlung-ziel"
          data-testid={`abenteuer-variante-${v.kennung}`}
        >
          <h4>{tSpiel(v.name)}</h4>
          <p>{tSpiel(v.regel)}</p>
          {lernort(v) && <p className="abenteuer-sammlung-namen">{lernort(v)}</p>}
        </li>
      ))}
    </ul>
  );
}

/** Alles Gefundene mit Namen und Text, zum Aufklappen; ohne Funde ein Satz. */
function Fundtexte({
  stand,
  daten,
}: {
  readonly stand: Abenteuerstand;
  readonly daten: Spieldaten;
}) {
  if (stand.funde.length === 0) return <p>{tSpiel("tagebuch.keineFunde")}</p>;
  return (
    <details className="abenteuer-buch-klappe" data-testid="abenteuer-fundtexte">
      <summary>{tSpiel("tagebuch.fundtexte", { anzahl: stand.funde.length })}</summary>
      <ul className="abenteuer-fundtexte" data-testid="abenteuer-funde">
        {stand.funde.map((f) => {
          const fund = daten.funde.find((x) => x.kennung === f.kennung);
          return (
            <li key={f.kennung}>
              <strong>{mitFugen(tSpiel(fund?.name ?? f.kennung))}</strong>
              {fund && <p>{mitFugen(tSpiel(fund.text))}</p>}
            </li>
          );
        })}
      </ul>
    </details>
  );
}

/**
 * Die Seite. Beispiel: drei Funde in Maple Falls, eine Bronzenadel → „Fundstücke 3 von 118“,
 * „Clubnadeln 1 von 8“, darunter „Maple Falls 3 von 6“ zum Aufklappen.
 */
export function SammlungSeite({
  stand,
  daten,
}: {
  readonly stand: Abenteuerstand;
  readonly daten: Spieldaten;
}) {
  const ziele = sammelziele(stand, daten).filter((z) => z.sichtbar);
  const volle = ziele.filter((z) => z.voll).length;
  // Lose Seiten mit Stellung zeichnen ihr Brett in Sepia (Fundbrett.tsx, 19.12.2026).
  usePapierbrett(
    daten.funde.some((f) => f.brett && stand.funde.some((g) => g.kennung === f.kennung)),
  );
  return (
    <>
      <p>
        {tSpiel(
          nachDemAbspann(stand.dialogvariablen)
            ? "tagebuch.sammlung.nachAbspann"
            : "tagebuch.sammlung.einleitung",
        )}
      </p>
      <h3>{tSpiel("tagebuch.sammlung.ziele")}</h3>
      <p className="hinweis" data-testid="abenteuer-sammlung-volle">
        {tSpiel("tagebuch.sammlung.volle", { anzahl: volle, gesamt: ziele.length })}
      </p>
      <ul className="abenteuer-sammlung" data-testid="abenteuer-sammlung">
        {ziele.map((z) => (
          <Zielzeile key={z.kennung} ziel={z} />
        ))}
      </ul>
      <h3>{tSpiel("tagebuch.varianten.titel")}</h3>
      <Variantenliste variablen={stand.dialogvariablen} />
      {finchKarteSichtbar(stand.funde, stand.dialogvariablen) && (
        <FinchKarte gefunden={stand.funde} fundeDaten={daten.funde} />
      )}
      <h3>{tSpiel("tagebuch.sammlung.fundorte")}</h3>
      <Fundtexte stand={stand} daten={daten} />
      <p className="hinweis">{tSpiel("tagebuch.sammlung.fundorteHinweis")}</p>
      {fundgruppen(stand, daten).map((g) => (
        <Fundort key={g.schluessel} gruppe={g} />
      ))}
    </>
  );
}
