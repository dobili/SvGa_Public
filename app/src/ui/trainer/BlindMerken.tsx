/**
 * Blindschach, Übung „Stellung merken“: Stellung einprägen, dann drei Fragen ohne Brett.
 *
 * Rolle im Gesamtbild: Zweite Übung des Trainers „blindschach“ (training/blindstellung.ts). Erst
 * zeigt das Merkbrett die Abbildung des Buches mit Merkzeit; danach kommen die Fragen nacheinander,
 * jede mit Antworten zum Antippen. Zählt als richtig, wenn alle drei stimmen. Am Ende erscheint
 * die Stellung wieder, die gefragten Felder golden, damit man vergleicht.
 * Abhängigkeiten: training/blindstellung.ts, Merkbrett, BlindFelder (Antwortwahl), Trainerbrett.
 */
import { useCallback, useState } from "react";
import type { Markierung } from "../../analyse/werkzeug";
import { t } from "../../i18n/sprache";
import {
  pruefeMerkantwort,
  type Figurkuerzel,
  type Merkaufgabe,
  type Merkfrage,
} from "../../training/blindstellung";
import { Antwortwahl } from "./BlindFelder";
import { antwortname } from "./blindtexte";
import { Merkbrett } from "./Merkbrett";
import { Antwortmeldung } from "./Rundenrahmen";
import { useSammelstellung } from "./sammelstellung";
import { Trainerbrett } from "./Trainerbrett";
import type { Runde } from "./useRunde";

const ROLLEN = ["p", "n", "b", "r", "q", "k"] as const;

/** Der Name einer Figur wie auf dem Brett für Vorleser: „Springer (Weiß)“; „leer“: leeres Feld. */
function figurname(kuerzel: Figurkuerzel | string): string {
  const rolle = ROLLEN.find((r) => r === kuerzel.charAt(1));
  if (kuerzel === "leer" || !rolle) return t("blindschach.leer");
  const farbe = kuerzel.charAt(0) === "w" ? "w" : "b";
  return `${t(`figur.${rolle}`)} (${t(`farbe.${farbe}`)})`;
}

/** Die Frage als Satz. Beispiel: „Was steht auf f6?“ */
function fragesatz(frage: Merkfrage): string {
  switch (frage.art) {
    case "figurAuf":
      return t("blindschach.frage.figurAuf", { feld: frage.feld });
    case "wo":
      return t("blindschach.frage.wo", { figur: figurname(frage.figur) });
    case "angriff":
      return t("blindschach.frage.angriff", {
        figur: figurname(frage.figur),
        von: frage.von,
        nach: frage.nach,
      });
    case "bauern":
      return t("blindschach.frage.bauern", { farbe: t(`farbe.${frage.farbe}`) });
  }
}

/** Der Name einer Antwort: Figuren mit Namen, sonst Feld, Zahl oder ja/nein. */
function name(frage: Merkfrage): (wert: string) => string {
  return frage.art === "figurAuf" ? figurname : antwortname;
}

/** Der Satz nach der Antwort; beim Angriff mit der Figur auf dem Zielfeld. */
function nachsatz(frage: Merkfrage, richtig: boolean): string {
  const loesung = name(frage)(frage.antwort);
  if (frage.art === "angriff")
    return t(
      frage.antwort === "ja"
        ? "blindschach.erklaerung.angriffJa"
        : "blindschach.erklaerung.angriffNein",
      {
        ziel: figurname(frage.ziel),
        nach: frage.nach,
      },
    );
  return richtig ? "" : t("blindschach.richtigIst", { antwort: loesung });
}

/** Die gefragten Felder für das Brett am Ende. */
function felderDer(fragen: readonly Merkfrage[]): Markierung[] {
  return fragen.flatMap((f): Markierung[] => {
    if (f.art === "figurAuf") return [{ typ: "feld", farbe: "gold", feld: f.feld }];
    if (f.art === "wo") return [{ typ: "feld", farbe: "gold", feld: f.antwort }];
    if (f.art === "angriff")
      return [
        { typ: "pfeil", farbe: f.antwort === "ja" ? "gold" : "rot", von: f.von, nach: f.nach },
      ];
    return [];
  });
}

/** Eine Frage mit Antworten zum Antippen und, nach der Wahl, der Meldung. */
function Merkfrageblock({
  frage,
  gewaehlt,
  waehle,
}: {
  frage: Merkfrage;
  gewaehlt: string | null;
  waehle: (wert: string) => void;
}) {
  const richtig = gewaehlt !== null && pruefeMerkantwort(frage, gewaehlt);
  return (
    <div className="blind-frage">
      <Antwortwahl
        titel={fragesatz(frage)}
        optionen={frage.optionen}
        name={name(frage)}
        antwort={frage.antwort}
        gewaehlt={gewaehlt}
        waehle={waehle}
      />
      {gewaehlt !== null && (
        <Antwortmeldung richtig={richtig}>{nachsatz(frage, richtig)}</Antwortmeldung>
      )}
    </div>
  );
}

/** Eine Aufgabe „Stellung merken“ in der Runde. */
export function BlindMerkaufgabe({ aufgabe, runde }: { aufgabe: Merkaufgabe; runde: Runde }) {
  useSammelstellung(aufgabe.fen);
  const [verdeckt, setzeVerdeckt] = useState(false);
  const [antworten, setzeAntworten] = useState<readonly string[]>([]);
  const ausblenden = useCallback(() => setzeVerdeckt(true), []);
  const waehle = (wert: string) => {
    const neu = [...antworten, wert];
    setzeAntworten(neu);
    if (neu.length < aufgabe.fragen.length) return;
    runde.beantworte(aufgabe.fragen.every((f, i) => pruefeMerkantwort(f, neu[i] ?? "")));
  };
  if (!verdeckt)
    return (
      <>
        <p className="trainer-auftrag">{t("blindschach.merkAuftrag")}</p>
        <Merkbrett fen={aufgabe.fen} ausblenden={ausblenden} />
      </>
    );
  const sichtbar = aufgabe.fragen.slice(0, antworten.length + 1);
  return (
    <>
      <p className="hinweis">{t("blindschach.ausgeblendet")}</p>
      {sichtbar.map((frage, i) => (
        <Merkfrageblock
          key={`${frage.art}-${i}`}
          frage={frage}
          gewaehlt={antworten[i] ?? null}
          waehle={waehle}
        />
      ))}
      {runde.ergebnis !== null && (
        <>
          <p className="hinweis">{t("blindschach.ausBuch", { nummer: aufgabe.nummer })}</p>
          <Trainerbrett
            fen={aufgabe.fen}
            markierungen={felderDer(aufgabe.fragen)}
            beschriftung={t("blindschach.merkbrett")}
          />
        </>
      )}
    </>
  );
}
