/**
 * Karte „Partie läuft“ oben auf der Startseite von „Spielen“ (Entwurf J3): kleines Brett der
 * aktuellen Stellung, Gegner und Bedenkzeit, Knopf „Weiterspielen“. Nur, wenn eine Partie läuft.
 *
 * Rolle im Gesamtbild: Ersetzt die Karte „Laufende Partie“ aus partienliste/Partienliste.tsx auf
 * diesem Bildschirm. Das Brett ist ein selbst gezeichnetes SVG (Felder und Figurenzeichen), nur
 * Schmuck; die Rückfrage beim Ersetzen bleibt am Knopf „Spielen“ (BeginnenKnopf).
 * Eine Partie des Schach-Abenteuers öffnet sich in der Spielhülle, nicht auf der Partieseite der
 * App (Fund 2.1.2027: dort fehlten Karten und Ambrose); ihr „Weiter“ am Ende führt in die Welt
 * (abenteuer/anbindung/zurWelt.ts). In der Fassung ohne Spiel fehlt die Karte dafür.
 * Abhängigkeiten: spiel/partie.ts (aktuelleFen), engine/gegner.ts, Navigation, Speicher, i18n,
 * abenteuer/schnittstelle/modul.ts (nur die Kennung der Ansicht), pwa/fassung.ts.
 */
import { ANSICHT_PARTIE } from "../../../abenteuer/schnittstelle/modul";
import { useNavigation } from "../../../app/navigationsKontext";
import type { Ansicht } from "../../../app/stapel";
import { t } from "../../../i18n/sprache";
import { mitSpiel } from "../../../pwa/fassung";
import { aktuelleFen, type Partie } from "../../../spiel/partie";
import { useSpeicher } from "../../../speicher/speicher";
import { gegenzeile } from "./gegenzeile";

/** Kantenlänge eines Feldes im SVG (Einheiten) und Zahl der Felder je Reihe. */
const FELD = 10;
const REIHE = 8;
/** Figurenzeichen nach FEN-Buchstabe (Unicode-Schachfiguren). */
const FIGUREN: Readonly<Record<string, string>> = {
  K: "♔",
  Q: "♕",
  R: "♖",
  B: "♗",
  N: "♘",
  P: "♙",
  k: "♚",
  q: "♛",
  r: "♜",
  b: "♝",
  n: "♞",
  p: "♟",
};

/** Die 64 Felder einer FEN als Liste von Zeichen oder „“ (a8 zuerst). */
function felderAusFen(fen: string): string[] {
  const reihen = (fen.split(" ")[0] ?? "").split("/");
  return reihen.flatMap((reihe) =>
    [...reihe].flatMap((z) => (/\d/.test(z) ? Array<string>(Number(z)).fill("") : [z])),
  );
}

/** Ein kleines Brett als SVG; für Bildschirmleser verborgen. */
export function Minibrett({ fen }: { fen: string }) {
  const felder = felderAusFen(fen);
  return (
    <svg className="minibrett" viewBox={`0 0 ${FELD * REIHE} ${FELD * REIHE}`} aria-hidden="true">
      {felder.map((figur, i) => {
        const x = (i % REIHE) * FELD;
        const y = Math.floor(i / REIHE) * FELD;
        const dunkel = (Math.floor(i / REIHE) + (i % REIHE)) % 2 === 1;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={FELD}
              height={FELD}
              className={dunkel ? "mb-dunkel" : "mb-hell"}
            />
            {figur && (
              <text x={x + FELD / 2} y={y + FELD * 0.82} textAnchor="middle" className="mb-figur">
                {FIGUREN[figur] ?? ""}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Die aktuelle Stellung; solange die Regeln einer Märchenvariante (Drache, Falke und Bison) nicht
 * geladen sind, die Startstellung (Variantenpartien der App, 14.12.2026: sonst stürzte die Karte ab).
 */
function sichereFen(partie: Partie): string {
  try {
    return aktuelleFen(partie);
  } catch (fehler) {
    console.warn("Stellung ohne Regeln der Variante:", fehler);
    return partie.einstellung.startFen;
  }
}

/**
 * Wohin „Weiterspielen“ führt: Partien des Abenteuers in die Spielhülle, alle anderen auf die
 * Partieseite. Beispiel: Partie gegen Juno → { zusatz, „abenteuer-partie“, Id der Partie }.
 */
function zielansicht(partie: Partie): Ansicht {
  return partie.einstellung.abenteuer
    ? { bildschirm: "zusatz", kennung: ANSICHT_PARTIE, wert: partie.id }
    : { bildschirm: "partie", id: partie.id };
}

/** Die Karte. Beispiel: Partie gegen Derya mit 10 + 0 → Brett, „Partie läuft“, „gegen Derya · 10 + 0“. */
export function LaufendeKarte({ partie }: { partie: Partie }) {
  const { navigiere } = useNavigation();
  const eigene = useSpeicher((z) => z.daten.spiel.eigeneGegner);
  // Eine App-Partie, die einer Begegnung im Abenteuer gewichen ist (speicher/zurueckstellen.ts).
  const wartet = useSpeicher((z) => z.daten.spiel.zurueckgestellt ?? null);
  if (partie.einstellung.abenteuer && !mitSpiel()) return null;
  return (
    <section
      className="karte laufende-karte"
      data-testid="laufende-partie"
      data-tour="spielen-laufend"
    >
      <Minibrett fen={sichereFen(partie)} />
      <div className="laufende-text">
        <h2 className="karte-titel">{t("spielenneu.laufend.titel")}</h2>
        <p>{gegenzeile(partie, eigene)}</p>
        {wartet && (
          <p className="hinweis" data-testid="zurueckgestellt">
            {t("spielenneu.laufend.wartet", { zeile: gegenzeile(wartet, eigene) })}
          </p>
        )}
      </div>
      <button type="button" className="knopf-haupt" onClick={() => navigiere(zielansicht(partie))}>
        {t("spielen.fortsetzen")}
      </button>
    </section>
  );
}
