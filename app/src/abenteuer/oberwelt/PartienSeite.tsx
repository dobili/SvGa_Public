/**
 * Die Seite „Partien“ des Clubtagebuchs: die beendeten Partien des Abenteuers, neueste zuerst, je mit
 * „Ansehen“ zum Nachspielen in der Hülle und „Besprechen“ mit Ambrose, sobald er es angekündigt hat
 * (regeln/besprechung.ts; nicht bei Partien mit eigenen Regeln wie Schach960).
 *
 * Warum (Befund und Wahl des Autors, 1.1.2027): Die beiden großen Knöpfe je Partie nahmen zu viel Platz;
 * jetzt sind es kleine Symbole mit Wort in einer Zeile. Mamas Turnierheft stand auf der Seite „Notizen“
 * und nannte dieselben Partien noch einmal; seine Momente klappen nun unter ihrer Partie auf.
 * Sonderfälle: Ohne Turnierheft keine Momente. Eine Partie des Hefts, die in der App schon gelöscht
 * ist, steht ohne Knöpfe am Ende. Testknopf „Gewinnen“: „mit Testknopf“ statt „0 Züge“.
 * Rolle im Gesamtbild: Teil von oberwelt/Tagebuch.tsx.
 * Abhängigkeiten: anbindung/meinePartien.ts, oberwelt/notizbuch.ts, speicher/speicher.ts, ui/Symbol.tsx.
 */
import { useSpeicher } from "../../speicher/speicher";
import { meinePartien, type Partiezeile } from "../anbindung/meinePartien";
import type { Spieldaten } from "../daten/laden";
import { besprechungOffen } from "../regeln/besprechung";
import type { Ausgang } from "../schnittstelle/partie";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import { Symbol, type Symbolname } from "../ui/Symbol";
import { notizen, type Notiz } from "./notizbuch";

/** Der Gegenstand, mit dem die Momente ins Tagebuch kommen (Szene 39a). */
const TURNIERHEFT = "notizbuch";

/** Kleiner Knopf einer Partie: Symbol mit Wort darunter, daumengroß. */
function Partieknopf({
  symbol,
  text,
  gegner,
  testid,
  beiKlick,
}: {
  readonly symbol: Symbolname;
  readonly text: string;
  /** Name für Vorleser: „Ansehen: Nova“. */
  readonly gegner: string;
  readonly testid: string;
  readonly beiKlick: () => void;
}) {
  return (
    <button
      type="button"
      className="abenteuer-partieknopf"
      aria-label={`${text}: ${gegner}`}
      data-testid={testid}
      onClick={beiKlick}
    >
      <Symbol name={symbol} />
      <span>{text}</span>
    </button>
  );
}

/** Die Momente aus dem Turnierheft unter ihrer Partie, zum Aufklappen. */
function Momente({ momente }: { readonly momente: readonly string[] }) {
  if (momente.length === 0) return null;
  const titel =
    momente.length === 1
      ? tSpiel("tagebuch.einMoment")
      : tSpiel("tagebuch.momente", { anzahl: momente.length });
  return (
    <details className="abenteuer-partiemomente" data-testid="abenteuer-turnierheft">
      <summary>{titel}</summary>
      <p>{tSpiel("tagebuch.ausTurnierheft")}</p>
      <ul>
        {momente.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
    </details>
  );
}

/** Gegner und Ausgang, dahinter Züge oder „mit Testknopf“. */
function Partietext({
  gegner,
  ausgang,
  zusatz,
}: {
  readonly gegner: string;
  readonly ausgang: Ausgang;
  readonly zusatz?: string;
}) {
  return (
    <span className="abenteuer-partietext">
      <strong>{gegner}</strong>
      <span>{[tSpiel(`tagebuch.ausgang.${ausgang}`), zusatz].filter(Boolean).join(" · ")}</span>
    </span>
  );
}

/** Die Länge der Partie. Beispiel: 34 Züge; nach dem Testknopf am Anfang nur „mit Testknopf“. */
function laenge(z: Partiezeile): string {
  const zuege =
    z.zuege === 1
      ? tSpiel("tagebuch.partieZug")
      : tSpiel("tagebuch.partieZuege", { anzahl: z.zuege });
  if (!z.testknopf) return zuege;
  const knopf = tSpiel("tagebuch.testknopf");
  return z.zuege > 1 ? `${zuege} · ${knopf}` : knopf;
}

/** Die Seite. Beispiel: „Nova, gewonnen · 18 Züge“ mit „Besprechen“ und „Ansehen“, „3 Momente“. */
export function PartienSeite({
  stand,
  daten,
  beiPartie,
}: {
  readonly stand: Abenteuerstand;
  readonly daten: Spieldaten;
  /** Öffnet die Partie zum Nachspielen oder, mit `besprechen`, zur Besprechung mit Ambrose. */
  readonly beiPartie: (id: string, besprechen: boolean) => void;
}) {
  const spiel = useSpeicher((z) => z.daten.spiel);
  const zeilen = meinePartien(spiel, stand.begonnen);
  const heft = stand.gegenstaende.includes(TURNIERHEFT) ? notizen(stand, daten.gegner) : [];
  const momente = new Map(heft.map((n) => [n.id, n.momente]));
  const nurImHeft: readonly Notiz[] = heft.filter((n) => !zeilen.some((z) => z.id === n.id));
  const besprechbar = besprechungOffen(stand.dialogvariablen);
  if (zeilen.length + nurImHeft.length === 0) return <p>{tSpiel("tagebuch.keinePartien")}</p>;
  return (
    <ul className="abenteuer-partienliste" data-testid="abenteuer-meine-partien">
      {zeilen.map((z) => (
        <li key={z.id}>
          <div className="abenteuer-partiezeile">
            <Partietext gegner={z.gegner} ausgang={z.ausgang} zusatz={laenge(z)} />
            {besprechbar && z.besprechbar && (
              <Partieknopf
                symbol="ambrose"
                text={tSpiel("tagebuch.partieBesprechen")}
                gegner={z.gegner}
                testid="abenteuer-partie-besprechen"
                beiKlick={() => beiPartie(z.id, true)}
              />
            )}
            {z.nachspielbar && (
              <Partieknopf
                symbol="partien"
                text={tSpiel("tagebuch.partieAnsehen")}
                gegner={z.gegner}
                testid="abenteuer-partie-ansehen"
                beiKlick={() => beiPartie(z.id, false)}
              />
            )}
          </div>
          <Momente momente={momente.get(z.id) ?? []} />
        </li>
      ))}
      {nurImHeft.map((n, i) => (
        <li key={`heft-${i}`}>
          <Partietext gegner={n.gegner} ausgang={n.ausgang} />
          <Momente momente={n.momente} />
        </li>
      ))}
    </ul>
  );
}
