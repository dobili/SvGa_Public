/**
 * Eine Zugaufgabe im Kapiteltest: Übung oder Taktikaufgabe aus einer Abbildung des Kapitels.
 *
 * Rolle im Gesamtbild: Wie eine Prüfung (Wunsch des Autors, 6.12.2026): keine Hinweise, keine
 * Lösung vorher, ein Versuch. Der erste falsche Zug beendet die Aufgabe als falsch; dann zeigt das
 * Brett die Lösung des Buches und darunter die Züge. Richtige Züge spielen die Antwort der
 * Gegenseite wie in Übung und Trainer (training/taktiktrainer.ts, pruefeTaktikzug: auch gleich
 * schnelles Matt gilt). Der Auftrag nennt nur Seite am Zug und Herkunft, nicht das Motiv.
 * Abhängigkeiten: training/taktiktrainer.ts, training/uebungsaufgabe.ts, Brettbereich, i18n.
 */
import { useMemo, useState } from "react";
import { sprache, t } from "../../../i18n/sprache";
import { sanInSprache } from "../../../schach/notation";
import { stellungAusFen, type Rolle } from "../../../schach/stellung";
import { spieleZug, zugFelder } from "../../../schach/weiterspielen";
import type { Testaufgabe } from "../../../training/kapiteltest";
import { pruefeTaktikzug } from "../../../training/taktiktrainer";
import { stellungNach } from "../../../training/uebungsaufgabe";
import { Brettbereich } from "../brettbedienung/Brettbereich";
import { useBrettbedienung } from "../brettbedienung/useBrettbedienung";

const KEINE_WAHL = () => undefined;

type Zugtestaufgabe = Exclude<Testaufgabe, { art: "frage" }>;
type Stand = "offen" | "richtig" | "falsch";

/** Seite am Zug aus der FEN: „w“ oder „b“. */
function amZug(fen: string): "w" | "b" {
  return fen.split(" ")[1] === "b" ? "b" : "w";
}

/** Auftrag: Seite am Zug und woher die Aufgabe stammt (Übung N oder Abbildung). */
function auftrag(aufgabe: Zugtestaufgabe): string {
  const farbe = t(amZug(aufgabe.aufgabe.fen) === "w" ? "farbe.w" : "farbe.b");
  return aufgabe.art === "uebung"
    ? t("kapiteltest.auftragUebung", {
        farbe,
        nummer: aufgabe.nummer,
        abbildung: aufgabe.abbildung,
      })
    : t("kapiteltest.auftragTaktik", { farbe, abbildung: aufgabe.abbildung });
}

/** Rückmeldung nach dem Versuch, mit den Zügen der Lösung bei „falsch“. */
function Rueckmeldung({ stand, loesung }: { stand: Stand; loesung: readonly string[] }) {
  if (stand === "offen") return null;
  if (stand === "richtig") {
    return (
      <p className="meldung gut" role="status">
        {t("kapiteltest.richtig")}
      </p>
    );
  }
  const zuege = loesung.map((z) => sanInSprache(z, sprache())).join(" ");
  return (
    <p className="meldung schlecht" role="status">
      {t("kapiteltest.falschZug", { zuege })}
    </p>
  );
}

/**
 * Eine Zugaufgabe. `beiErgebnis` meldet einmal richtig oder falsch.
 * Beispiel: Übung 32 (Abb. 7.44), Weiß zieht 1. Te7+ → richtig; 1. Te8 → falsch, die Lösung
 * steht auf dem Brett.
 */
export function Testzug({
  aufgabe,
  beiErgebnis,
}: {
  aufgabe: Zugtestaufgabe;
  beiErgebnis: (richtig: boolean) => void;
}) {
  const zugaufgabe = aufgabe.aufgabe;
  const [zuege, setzeZuege] = useState<readonly string[]>([]);
  const [stand, setzeStand] = useState<Stand>("offen");
  const fen = stellungNach(zugaufgabe.fen, zuege);
  const spiele = (von: string, nach: string, umwandlung?: Rolle) => {
    if (stand !== "offen") return "ungueltig" as const;
    const versuch = spieleZug(fen, von, nach, umwandlung);
    if (versuch.art !== "gespielt") return versuch.art;
    const pruefung = pruefeTaktikzug(zugaufgabe, zuege, versuch.san);
    if (pruefung.art === "falsch") {
      setzeZuege(zugaufgabe.linien[0] ?? []);
      setzeStand("falsch");
      beiErgebnis(false);
      return "gespielt" as const;
    }
    setzeZuege([...zuege, versuch.san, ...(pruefung.antwort ? [pruefung.antwort] : [])]);
    if (pruefung.art === "geloest") {
      setzeStand("richtig");
      beiErgebnis(true);
    }
    return "gespielt" as const;
  };
  const bedienung = useBrettbedienung(
    { fen, spiele },
    stand === "offen" ? "ziehen" : null,
    KEINE_WAHL,
  );
  const stellung = useMemo(() => stellungAusFen(fen), [fen]);
  const letzter =
    zuege.length > 0
      ? zugFelder(stellungNach(zugaufgabe.fen, zuege.slice(0, -1)), zuege[zuege.length - 1] ?? "")
      : null;
  return (
    <div className="kapiteltest-zug" data-testid="kapiteltest-zug">
      <p className="trainer-auftrag">{auftrag(aufgabe)}</p>
      {stellung.ok && (
        <Brettbereich
          stellung={stellung.wert}
          markierungen={[]}
          letzterZug={letzter}
          bedienung={bedienung}
          beschriftung={t("kapiteltest.brett")}
          anfangsGedreht={amZug(zugaufgabe.fen) === "b"}
        />
      )}
      <Rueckmeldung stand={stand} loesung={zugaufgabe.linien[0] ?? []} />
    </div>
  );
}
