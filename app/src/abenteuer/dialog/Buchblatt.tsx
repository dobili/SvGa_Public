/**
 * Blatt „Im Buch nachlesen“ über dem Spiel (Auftrag H, 5.12.2026): Glossareintrag des Konzepts und
 * die passende Abbildung des Buches mit Bildunterschrift, dazu „Zurück zum Spiel“.
 *
 * Rolle im Gesamtbild: Öffnet sich aus dem Dialog (dialog/ImBuchKnopf.tsx), wenn eine Figur ein
 * Konzept am Brett zeigt. Warum ein Blatt und kein Sprung in die App: Die App zeigt nur die oberste
 * Ansicht ihres Stapels (app/navigation.tsx); ein `navigiere` zum Glossar hängte das Spiel ab, und
 * das laufende Gespräch (Ink-Geschichte in dialog/Dialog.tsx) begänne beim Zurückkehren neu. Das
 * Blatt liegt über dem Spiel (Portal am Ende der Seite), das Gespräch bleibt stehen, wo es war.
 * Verweise im Buchtext (andere Begriffe, andere Abbildungen) wechseln den Inhalt des Blattes statt
 * die Seite. Die Zurück-Taste schließt nur das Blatt (app/blattstapel.ts).
 * Nur in Fassungen mit Buch (dialog/buchstelle.ts, buchVorhanden); diese Datei wird erst beim
 * Öffnen geladen (React.lazy), Chessfare allein lädt sie nie.
 * Abhängigkeiten: dialog/buchblattinhalt.ts, ui/komponenten/auswertung/Blatt.tsx,
 * abbildung/Unterschrift.tsx, ui/brett/Brett.tsx, dialog/buchstelle.ts, i18n.
 */
import { useState } from "react";
import type { Abbildung, Kapitel } from "../../daten/laden";
import { t } from "../../i18n/sprache";
import { Brett } from "../../ui/brett/Brett";
import { buchmarkierungen } from "../../ui/komponenten/abbildung/buchmarkierungen";
import {
  Buchtext,
  Unterschrift,
  type Textaktionen,
} from "../../ui/komponenten/abbildung/Unterschrift";
import { Blatt } from "../../ui/komponenten/auswertung/Blatt";
import { useDaten } from "../../ui/komponenten/bausteine/useDaten";
import { ladeBlattinhalt } from "./buchblattinhalt";
import type { Buchstelle } from "./buchstelle";

/** Die Abbildung mit Brett, Fundstelle und Bildunterschrift wie im Buch. */
function Buchabbildung({
  abbildung,
  kapitel,
  beiVerweis,
}: {
  readonly abbildung: Abbildung;
  readonly kapitel: Kapitel | null;
  readonly beiVerweis: (nummer: string) => void;
}) {
  return (
    <figure className="abenteuer-buchblatt-abbildung" data-testid="abenteuer-buchblatt-abbildung">
      <Brett
        fen={abbildung.fen}
        markierungen={buchmarkierungen(abbildung)}
        koordinaten={false}
        beschriftung={t("abbildung.titel", { nummer: abbildung.id })}
      />
      {kapitel && (
        <p className="abenteuer-buchblatt-fundstelle">
          {t("abenteuer.buch.fundstelle", { kapitel: kapitel.kapitel, titel: kapitel.titel })}
        </p>
      )}
      <Unterschrift nummer={abbildung.id} teile={abbildung.unterschrift} beiVerweis={beiVerweis} />
    </figure>
  );
}

/** Der Inhalt, sobald er geladen ist; Verweise wechseln die Stelle im Blatt. */
function Blattkoerper({
  stelle,
  wechsle,
}: {
  readonly stelle: Buchstelle;
  readonly wechsle: (neu: Buchstelle) => void;
}) {
  const inhalt = useDaten(
    () => ladeBlattinhalt(stelle),
    `buchblatt:${stelle.begriff ?? ""}:${stelle.abbildung ?? ""}`,
  );
  if (inhalt.art === "laedt") return <p className="lade">…</p>;
  if (inhalt.art === "fehler") return <p className="fehlertext">{t("abenteuer.buch.fehler")}</p>;
  const { eintrag, abbildung, kapitel } = inhalt.wert;
  const aktionen: Textaktionen = {
    beiVerweis: (nummer) => wechsle({ begriff: stelle.begriff, abbildung: nummer }),
    beiBegriff: (begriff) => wechsle({ begriff, abbildung: null }),
    beiStelle: (anker) => {
      const ziel = eintrag?.stellen.find((s) => s.anker === anker)?.abbildung;
      if (ziel) wechsle({ begriff: stelle.begriff, abbildung: ziel });
    },
  };
  return (
    <>
      {eintrag && (
        <p className="abenteuer-buchblatt-text" data-testid="abenteuer-buchblatt-text">
          <Buchtext teile={eintrag.text} aktionen={aktionen} />
        </p>
      )}
      {abbildung && (
        <Buchabbildung abbildung={abbildung} kapitel={kapitel} beiVerweis={aktionen.beiVerweis} />
      )}
    </>
  );
}

/**
 * Das Blatt zu einer Buchstelle. Eingaben: die Stelle (dialog/buchstelle.ts), Schließen.
 * Beispiel: Lily zeigt die Gabel → Blatt „Gabel“ mit dem Glossartext und Abb. 7.2.
 * Standardexport für React.lazy (dialog/ImBuchKnopf.tsx).
 */
export default function Buchblatt({
  stelle,
  beiSchliessen,
}: {
  readonly stelle: Buchstelle;
  readonly beiSchliessen: () => void;
}) {
  const [gezeigt, setzeGezeigt] = useState(stelle);
  const titel = gezeigt.begriff ?? t("abbildung.titel", { nummer: gezeigt.abbildung ?? "" });
  return (
    <Blatt
      titel={titel}
      beiSchliessen={beiSchliessen}
      testid="abenteuer-buchblatt"
      kinder={
        <div className="abenteuer-buchblatt">
          <Blattkoerper stelle={gezeigt} wechsle={setzeGezeigt} />
          <button type="button" className="knopf-haupt" onClick={beiSchliessen}>
            {t("abenteuer.buch.zurueck")}
          </button>
        </div>
      }
    />
  );
}
