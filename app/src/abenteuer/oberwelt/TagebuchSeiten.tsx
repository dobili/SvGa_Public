/**
 * Die Seiten des Clubtagebuchs, je Kategorie eine (Lesezeichen in oberwelt/Tagebuchreiter.tsx).
 *
 * Warum: Wunsch des Autors (29.11.2026): statt eines langen Textfensters ein Buch mit Seiten. Der
 * Inhalt ist derselbe wie vorher, nur aufgeteilt: Aufgaben (laufend, erledigt, „Was jetzt?“),
 * Geschichte („Was bisher geschah“), Clubs (Nadeln, Spielstärke), Karten, Gegner, Funde (mit
 * Finchs Sammelkarte), Notizen (Mamas Turnierheft, eigene Seiten) und Partien.
 * Rolle im Gesamtbild: reine Anzeige für oberwelt/Tagebuch.tsx.
 * Abhängigkeiten: regeln/quests.ts, regeln/verfolgung.ts, oberwelt/zielsuche.ts, texte/texte.ts,
 * oberwelt/steckbrieftext.ts, oberwelt/notizbuch.ts, oberwelt/FinchKarte.tsx,
 * oberwelt/Tagebuchseite.tsx, oberwelt/WasBisherGeschah.tsx, regeln/rueckblick.ts,
 * oberwelt/Staerkekarte.tsx, oberwelt/Herausforderungen.tsx, oberwelt/Tagesgegnerzeile.tsx, oberwelt/Gegnergalerie.tsx.
 */
import type { Spieldaten } from "../daten/laden";
import { naechsterSchritt } from "../regeln/quests";
import { finchKarteSichtbar } from "../regeln/finchjagd";
import { rueckblick } from "../regeln/rueckblick";
import { verfolgteLaufendeQuest } from "../regeln/verfolgung";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import { Symbol } from "../ui/Symbol";
import { spielminuteJetzt } from "../regeln/spieluhr";
import { Aufgabenkarte } from "./Aufgabenkarte";
import { Buchtitel } from "./Buchtitel";
import { Himmelsbild } from "./Sonnenstand";
import { FinchKarte } from "./FinchKarte";
import { notizen } from "./notizbuch";
import { gegnerakten } from "./steckbrieftext";
import { Herausforderungen } from "./Herausforderungen";
import { Gegnergalerie } from "./Gegnergalerie";
import { Tagesraetselzeile } from "./Tagesraetsel";
import { Tagesgegnerzeile } from "./Tagesgegnerzeile";
import { TAGESGEGNER } from "../regeln/tagesgegner";
import { Staerkekarte } from "./Staerkekarte";
import { EigeneSeiten } from "./Tagebuchseite";
import { WasBisherGeschah } from "./WasBisherGeschah";
import { geladeneAblaeufe } from "./tagesaufstellung";
import { zielruhe } from "./zielruhe";
import { wasJetzt } from "./wasjetzt";
import { hatPfeil } from "./zielsuche";

/** Was jede Seite liest. */
export interface Seitendaten {
  readonly stand: Abenteuerstand;
  readonly daten: Spieldaten;
}

/**
 * Aufgaben: was ich vorhabe (mit Zielpfeil auf Wunsch) und was erledigt ist.
 * Beispiel: „Das Brett auf dem Dachboden – Geh nach oben.“ mit goldenem Dreieck davor.
 */
export function AufgabenSeite({
  stand,
  daten,
  beiZielpfeil,
  beiTagesraetsel,
}: Seitendaten & {
  readonly beiZielpfeil: (kennung: string) => void;
  /** „Lösen“ beim Tagesrätsel (oberwelt/Tagesraetsel.tsx). */
  readonly beiTagesraetsel: () => void;
}) {
  const laufend = stand.quests.filter((q) => !q.erledigt);
  const erledigt = stand.quests.filter((q) => q.erledigt);
  const questdaten = (kennung: string) => daten.quests.find((q) => q.kennung === kennung);
  const verfolgt = verfolgteLaufendeQuest(stand);
  const ruht = zielruhe(stand, daten, geladeneAblaeufe());
  const haupt = (kennung: string) => questdaten(kennung)?.haupt === true;
  const karte = (q: Abenteuerstand["quests"][number]) => {
    const quest = questdaten(q.kennung);
    const schritt = quest ? naechsterSchritt(quest, q, stand.dialogvariablen) : null;
    const titel = tSpiel(quest?.titel ?? q.kennung);
    return (
      <Aufgabenkarte
        key={q.kennung}
        symbol="aufgaben"
        ziel={haupt(q.kennung)}
        titel={titel}
        text={schritt && tSpiel(schritt)}
        pfeil={
          hatPfeil(q, daten) && (
            <Zielpfeilknopf
              titel={titel}
              an={verfolgt === q.kennung}
              kennung={q.kennung}
              beiKlick={() => beiZielpfeil(q.kennung)}
            />
          )
        }
      />
    );
  };
  return (
    <>
      {/* Das Wichtigste zuerst: „Was jetzt?“, die Hauptquest, dann der Rest (28.12.2026). */}
      <ul className="abenteuer-aufgaben">
        {!laufend.some((q) => haupt(q.kennung)) && (
          <Leerlauf
            variablen={stand.dialogvariablen}
            quests={stand.quests}
            leer={laufend.length === 0}
          />
        )}
        {laufend.filter((q) => haupt(q.kennung)).map(karte)}
        {ruht && (
          <li className="abenteuer-aufgabe" data-testid="abenteuer-ziel-ruht">
            <Himmelsbild spielminute={spielminuteJetzt(stand)} />
            <div className="abenteuer-aufgabe-text">
              <p>{tSpiel("tagebuch.zielRuht", { wann: ruht })}</p>
            </div>
          </li>
        )}
        <Tagesraetselzeile stand={stand} beiLoesen={beiTagesraetsel} />
        <Tagesgegnerzeile
          stand={stand}
          daten={daten}
          pfeil={(titel, an) => (
            <Zielpfeilknopf
              titel={titel}
              an={an}
              kennung={TAGESGEGNER}
              beiKlick={() => beiZielpfeil(TAGESGEGNER)}
            />
          )}
        />
        {laufend.filter((q) => !haupt(q.kennung)).map(karte)}
      </ul>
      {erledigt.length > 0 && (
        <details className="abenteuer-buch-klappe" data-testid="abenteuer-buch-erledigt">
          <summary>{tSpiel("tagebuch.erledigtAnzahl", { anzahl: erledigt.length })}</summary>
          <ul className="abenteuer-buch-erledigt">
            {erledigt.map((q) => (
              <li key={q.kennung}>{tSpiel(questdaten(q.kennung)?.titel ?? q.kennung)}</li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}

/** Geschichte: „Was bisher geschah“ je Akt (regeln/rueckblick.ts, 20.11.2026); anfangs leer. */
export function GeschichteSeite({ stand }: Seitendaten) {
  if (rueckblick(stand).length === 0) {
    return (
      <>
        <h3>{tSpiel("tagebuch.bisher")}</h3>
        <p>{tSpiel("tagebuch.keineGeschichte")}</p>
      </>
    );
  }
  return <WasBisherGeschah stand={stand} />;
}

/** Clubs: Nadeln je Club und die Spielstärke im Abenteuer mit einem Satz Erklärung (R9). */
export function ClubsSeite({ stand, daten }: Seitendaten) {
  const mitNadel = stand.clubs.filter((c) => c.nadel);
  return (
    <>
      <h3>{tSpiel("tagebuch.nadeln")}</h3>
      {mitNadel.length === 0 ? (
        <p>{tSpiel("tagebuch.keineNadeln")}</p>
      ) : (
        <ul>
          {mitNadel.map((c) => {
            const ort = daten.orte.find((o) => o.kennung === c.kennung);
            return (
              <li key={c.kennung} className="abenteuer-buchzeile">
                <Symbol name="clubs" />
                <strong>{tSpiel(ort?.club?.name ?? c.kennung)}</strong>
                <span>{tSpiel(`nadel.${c.nadel ?? "bronze"}`)}</span>
              </li>
            );
          })}
        </ul>
      )}
      <Staerkekarte stand={stand} daten={daten} />
    </>
  );
}

/** Karten: die Hilfskarten im Besitz, mehrfache mit Anzahl, und wofür es Münzen gibt. */
export function KartenSeite({ stand, daten }: Seitendaten) {
  return (
    <>
      <Buchtitel
        titel={tSpiel("tagebuch.karten")}
        erklaerung={tSpiel("tagebuch.muenzenErklaerung")}
      />
      {stand.karten.length === 0 ? (
        <p>{tSpiel("tagebuch.keineKarten")}</p>
      ) : (
        <ul>
          {stand.karten.map((k) => {
            const sorte = daten.karten.find((s) => s.kennung === k.kennung);
            return (
              <li key={k.kennung} className="abenteuer-buchzeile">
                <Symbol name="karten" />
                <strong>{tSpiel(sorte?.name ?? k.kennung)}</strong>
                {k.anzahl > 1 && <span>{`× ${k.anzahl}`}</span>}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

/**
 * Gegner: die Gegnergalerie mit Bilanz und Revanche (Gegnergalerie.tsx, 6.12.2026), dann was der
 * Leser über sie weiß, je mit ihren Steckbriefzeilen (N2621).
 */
export function GegnerSeite({
  stand,
  daten,
  beiRevanche,
}: Seitendaten & { readonly beiRevanche: (gegner: string) => void }) {
  const akten = gegnerakten(stand, daten.gegner);
  return (
    <>
      <Gegnergalerie stand={stand} daten={daten} beiRevanche={beiRevanche} />
      <Herausforderungen stand={stand} />
      {akten.length === 0 ? (
        <p>{tSpiel("tagebuch.keineGegner")}</p>
      ) : (
        <ul data-testid="abenteuer-gegnerakten">
          {akten.map((a) => (
            <li key={a.kennung}>
              <strong>{a.name}</strong>
              {a.analysiert && <> ({tSpiel("tagebuch.analysiert")})</>}
              {a.zeilen.length > 0 && (
                <ul>
                  {a.zeilen.map((z) => (
                    <li key={z}>{z}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** Funde: Finchs Sammelkarte (sobald die Jagd begonnen hat) und alles Gefundene mit Text. */
export function FundeSeite({ stand, daten }: Seitendaten) {
  return (
    <>
      {finchKarteSichtbar(stand.funde, stand.dialogvariablen) && (
        <FinchKarte gefunden={stand.funde} fundeDaten={daten.funde} />
      )}
      {stand.funde.length === 0 ? (
        <p>{tSpiel("tagebuch.keineFunde")}</p>
      ) : (
        <ul data-testid="abenteuer-funde">
          {stand.funde.map((f) => {
            const fund = daten.funde.find((x) => x.kennung === f.kennung);
            return (
              <li key={f.kennung}>
                <strong>{tSpiel(fund?.name ?? f.kennung)}</strong>
                {fund && <p>{tSpiel(fund.text)}</p>}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

/** Notizen: Mamas Turnierheft (wenn der Leser es hat) und die eigenen Seiten. */
export function NotizenSeite({ stand, daten }: Seitendaten) {
  const eintraege = stand.eintraege ?? [];
  const mitHeft = stand.gegenstaende.includes("notizbuch");
  return (
    <>
      {mitHeft && <Turnierheft stand={stand} daten={daten} />}
      <EigeneSeiten eintraege={eintraege} />
      {!mitHeft && eintraege.length === 0 && <p>{tSpiel("tagebuch.keineNotizen")}</p>}
    </>
  );
}

/**
 * Keine Hauptquest offen: „Was jetzt?“ mit dem nächsten Ziel (oberwelt/wasjetzt.ts) über den
 * Nebenquests, ohne jede Quest sonst „Gerade nichts“. Spieltest „einstieg“, 15.11.2026: Ohne Ziel
 * wusste das Kind nicht weiter. Durchlauf 1.12.2026: Zwischen zwei Hauptquests führten alte
 * Nebenquests aus Akt 1 in die Irre, deshalb steht der Hinweis auch neben Nebenquests.
 */
function Leerlauf({
  variablen,
  quests,
  leer,
}: {
  readonly variablen: Abenteuerstand["dialogvariablen"];
  readonly quests: Abenteuerstand["quests"];
  readonly leer: boolean;
}) {
  const hinweis = wasJetzt(variablen, quests);
  if (!hinweis)
    return leer ? <Aufgabenkarte symbol="funde" titel={tSpiel("tagebuch.nichtsOffen")} /> : null;
  return (
    <Aufgabenkarte
      symbol="wegweiser"
      ziel
      titel={tSpiel("tagebuch.wasJetzt")}
      text={tSpiel(hinweis)}
      testid="abenteuer-was-jetzt"
    />
  );
}

/** Mamas Turnierheft (Szene 39a): die Momente der letzten Partien. */
function Turnierheft({ stand, daten }: Seitendaten) {
  const eintraege = notizen(stand, daten.gegner);
  return (
    <>
      <h3>{tSpiel("tagebuch.notizbuch")}</h3>
      {eintraege.length === 0 ? (
        <p>{tSpiel("tagebuch.notizbuchLeer")}</p>
      ) : (
        <ul data-testid="abenteuer-turnierheft">
          {eintraege.map((n, i) => (
            <li key={i}>
              <strong>{n.titel}</strong>
              {n.momente.length > 0 && (
                <ul>
                  {n.momente.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/**
 * Das Symbol einer laufenden Aufgabe: goldenes Dreieck (wie der Hinweis über dem Ziel in der Welt,
 * oberwelt/zielmarker.ts). Gedrückt zeigt der Pfeil auf dem Spielfeld zu ihrem Ziel.
 */
function Zielpfeilknopf({
  titel,
  an,
  kennung,
  beiKlick,
}: {
  readonly titel: string;
  readonly an: boolean;
  readonly kennung: string;
  readonly beiKlick: () => void;
}) {
  return (
    <button
      type="button"
      className="abenteuer-zielpfeilknopf"
      aria-pressed={an}
      aria-label={tSpiel("tagebuch.zielpfeil", { titel })}
      title={tSpiel(an ? "tagebuch.zielpfeilAus" : "tagebuch.zielpfeilAn")}
      data-testid={`abenteuer-zielpfeil-${kennung}`}
      onClick={beiKlick}
    >
      <svg viewBox="0 0 12 12" width="18" height="18" aria-hidden="true">
        <polygon points="1,2 11,2 6,11" />
      </svg>
    </button>
  );
}
