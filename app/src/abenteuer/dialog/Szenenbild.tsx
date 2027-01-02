/**
 * Szenenbild über der ganzen Karte (`#szenenbild:kennung` bis `#szenenbild:aus`, dialog/szenenbild.ts).
 *
 * Rolle im Gesamtbild: Teil des Dialogs (dialog/Dialog.tsx), liegt als Geschwister vor dem
 * Dialogfenster über der Welt; Fenster, Menü und Untertitel bleiben darüber lesbar. Es blendet
 * sanft ein und, wenn eine Zeile es beendet, sanft aus. Endet der Dialog, geht es mit ihm (der
 * Kartenwechsel einer Reise hat seine eigene Blende). Quer steht das Bild in der freien Fläche
 * neben der Textspalte (szenenbild.css). Der dunkle Grund deckt die Karte auch dann, wenn das Bild
 * noch lädt oder im Paket fehlt: Eine stehende Karte unter einer erzählten Fahrt war der Befund.
 * Hochkant sagt dialog/bildmitte.ts, welcher Teil des Bilds zu sehen ist, und das Bild rückt nach oben,
 * bis sein Motiv über dem Textkasten steht (dialog/bildmotive.ts); steht es frei, liegt es ganz unten.
 * Abhängigkeiten: dialog/usePaketbild.ts (Laden aus dem Paket), bildmotive.ts, szenenbild.css.
 */
import { type CSSProperties, type RefObject, useEffect, useRef, useState } from "react";
import { bildmitte } from "./bildmitte";
import { bildhub } from "./bildmotive";
import type { Erzaehlbild } from "./useErzaehlbild";
import { usePaketbild } from "./usePaketbild";
import "./szenenbild.css";

/** Dauer der Blende beim Beenden (wie die Animation in szenenbild.css). */
const AUSBLENDEN_MS = 700;
/** Quer auf dem Handy steht das Bild neben der Textspalte (dieselbe Abfrage wie szenenbild.css). */
const NEBEN_DEM_TEXT = "(orientation: landscape) and (max-height: 600px)";

/**
 * Wie weit das Bild nach oben rückt: gemessen an Bildfläche und Textkasten, neu bei jeder Größe (Gerät
 * gedreht, längerer Text, eingeklappt). Steht der Kasten neben dem Bild (quer), bleibt es, wo es ist.
 */
function useBildhub(
  flaeche: RefObject<HTMLDivElement | null>,
  kasten: RefObject<HTMLElement | null> | undefined,
  pfad: string | null,
  zu: boolean,
): number {
  const [lage, setzeLage] = useState({ bild: "", hub: 0 });
  // Nicht useLayoutEffect: Das Fenster steht im Aufbau hinter dem Bild, sein Ref fehlt dann noch.
  useEffect(() => {
    const f = flaeche.current;
    const k = kasten?.current;
    if (!f || !k || pfad === null || typeof ResizeObserver === "undefined") return;
    const messe = () => {
      const a = f.getBoundingClientRect();
      const oben = k.getBoundingClientRect().top - a.top;
      // Nicht am Bild gemessen: Es lädt oft erst nach der ersten Messung (Gespräch beginnt quer).
      const daneben = window.matchMedia(NEBEN_DEM_TEXT).matches;
      // Eingeklappt ist der Kasten fort: Das Bild steht ganz da.
      const neu =
        daneben || zu ? 0 : bildhub(pfad, { breite: a.width, hoehe: a.height, kasten: oben });
      const bild = `${pfad} ${a.width} ${a.height}`;
      // Unter demselben Bild nicht zurück: Sonst wanderte es mit jeder Zeile auf und ab. Nur wenn der
      // Kasten so klein wird, dass unter dem Bild eine Lücke stünde, sinkt es bis an seine Oberkante.
      const ohneLuecke = Math.round(a.height - oben);
      setzeLage((alt) => ({
        bild,
        hub: !zu && alt.bild === bild ? Math.max(neu, Math.min(alt.hub, ohneLuecke)) : neu,
      }));
    };
    const waechter = new ResizeObserver(messe);
    waechter.observe(f);
    waechter.observe(k);
    return () => waechter.disconnect();
  }, [flaeche, kasten, pfad, zu]);
  return lage.hub;
}

/**
 * Zeigt das Szenenbild zum Pfad; null blendet ein stehendes Bild aus. Eingabe: Pfad im Paket
 * oder null, das Dialogfenster, der Ablauf von Bild und Text.
 * Ausgabe: die deckende Fläche mit Bild, oder nichts.
 * Beispiel: „bilder/busfahrt.webp“ über der Haltestelle von Cedar Creek.
 */
export function Szenenbild({
  pfad,
  kasten,
  ablauf,
}: {
  readonly pfad: string | null;
  readonly kasten?: RefObject<HTMLElement | null>;
  /** Erst das Bild, dann der Text (useErzaehlbild.ts); ohne Angabe steht es nur da. */
  readonly ablauf?: Erzaehlbild;
}) {
  const flaeche = useRef<HTMLDivElement>(null);
  // Der zuletzt gezeigte Pfad bleibt während der Blende stehen; ein neuer Pfad gilt sofort
  // (Anpassen beim Zeichnen statt im Effekt, wie React es für abgeleiteten Zustand empfiehlt).
  const [gezeigt, setzeGezeigt] = useState<string | null>(pfad);
  if (pfad !== null && pfad !== gezeigt) setzeGezeigt(pfad);
  const blendetAus = pfad === null && gezeigt !== null;
  useEffect(() => {
    if (!blendetAus) return;
    const uhr = window.setTimeout(() => setzeGezeigt(null), AUSBLENDEN_MS);
    return () => window.clearTimeout(uhr);
  }, [blendetAus]);
  const adresse = usePaketbild(gezeigt);
  const hub = useBildhub(flaeche, kasten, gezeigt, ablauf?.zu === true);
  if (gezeigt === null) return null;
  const stil = { "--bildmitte": bildmitte(gezeigt), "--bildhub": `${ablauf?.frei ? 0 : hub}px` };
  // Schmuck zur Zeile: Der Text trägt den Sinn, deshalb kein Alternativtext und aria-hidden.
  return (
    <>
      <div
        ref={flaeche}
        className="abenteuer-szenenbild"
        data-testid="abenteuer-szenenbild"
        data-szenenbild={gezeigt}
        data-zustand={blendetAus ? "aus" : "an"}
        data-ohnetext={ablauf?.zu ? "ja" : undefined}
        aria-hidden="true"
        style={stil as CSSProperties}
      >
        {adresse && (
          <img key={gezeigt} src={adresse} alt="" onLoad={() => ablauf?.beiGeladen(gezeigt)} />
        )}
      </div>
      {ablauf?.frei && (
        <div
          className="abenteuer-bildtipp"
          data-testid="abenteuer-bildtipp"
          aria-hidden="true"
          onClick={ablauf.zeigeText}
        />
      )}
    </>
  );
}
