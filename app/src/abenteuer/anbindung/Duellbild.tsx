/**
 * Duellbild „Held gegen Gegner“: eine kurze Karte über dem Brett, vor jeder ganzen Partie aus der
 * Grundstellung (regeln/duellbild.ts).
 *
 * Rolle im Gesamtbild: Liegt in der Spielhülle (PartieHuelle.tsx) über Kopf und Brett und geht nach gut
 * einer Sekunde von selbst, bei einem Tipp oder einer Taste sofort. Bis dahin zieht der Gegner nicht
 * und keine Uhr läuft (usePartie, `gegnerWartet`); Dialog und Spielstand ändert die Karte nicht.
 * Sonderfälle: Fehlt ein Porträt (Bau ohne Bilderpaket) oder lädt es nicht rechtzeitig, erscheint
 * nichts; bis dahin ist das Brett frei.
 * Aussehen: duellbild.css, hoch übereinander, quer nebeneinander.
 * Abhängigkeiten: regeln/duellbild.ts, anbindung/duellportraets.ts, anbindung/dienste.ts, texte/texte.ts.
 */
import { useEffect, useState, type CSSProperties } from "react";
import type { Partie } from "../../spiel/partie";
import { blattfeld } from "../dialog/portraetblatt";
import type { Bild } from "../dialog/portraetsuche";
import { ERSATZFIGUR } from "../regeln/heldfigur";
import type { Heldfigur } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import { standJetzt } from "./dienste";
import { ladeDuellportraets, type Duellportraets } from "./duellportraets";
import { gegnerName, sprecherAusPfad } from "./huellentexte";
import "./duellbild.css";

/** So lange steht die Karte, mit Ein- und Ausblenden (duellbild.css, --duell-dauer). */
const DAUER_MS = 1400;
/** So lange wartet die Hülle auf die Porträts; danach geht es ohne ans Brett. */
const LADEFRIST_MS = 700;

/** Beide Porträts, oder null, wenn eins fehlt, nicht lädt oder die Frist vorbei ist. */
async function ladeRechtzeitig(sprecher: string, figur: Heldfigur): Promise<Duellportraets | null> {
  const frist = new Promise<null>((fertig) => setTimeout(() => fertig(null), LADEFRIST_MS));
  const portraets = ladeDuellportraets(sprecher, figur).catch((fehler: unknown) => {
    console.warn("Duellbild nicht geladen", fehler);
    return null;
  });
  return Promise.race([portraets, frist]);
}

/** Bild als Hintergrund: ein Feld des Porträtblatts oder das ganze Bild. Größen in Rahmenbreiten. */
function bildstil(bild: Bild, sprecher: string): CSSProperties {
  const backgroundImage = `url("${bild.adresse}")`;
  if (bild.art !== "blatt") return { backgroundImage, backgroundSize: "100% 100%" };
  const { spalten, zeilen } = bild.aufbau;
  const feld = blattfeld(bild.aufbau, null, sprecher);
  const anteil = (stelle: number, anzahl: number) =>
    anzahl > 1 ? `${(stelle / (anzahl - 1)) * 100}%` : "0%";
  return {
    backgroundImage,
    backgroundSize: `${spalten * 100}% ${zeilen * 100}%`,
    backgroundPosition: `${anteil(feld.spalte, spalten)} ${anteil(feld.zeile, zeilen)}`,
  };
}

/** Eine Seite des Duells: Porträt im Rahmen, Name darunter. */
function Seite(werte: { art: "held" | "gegner"; bild: Bild; sprecher: string; name: string }) {
  return (
    <span className={`duellbild-seite duellbild-${werte.art}`}>
      <span className="duellbild-portraet" style={bildstil(werte.bild, werte.sprecher)} />
      <span className="duellbild-name">{werte.name}</span>
    </span>
  );
}

/** Die Karte selbst: zeigt sich, sobald beide Porträts da sind, und ruft am Ende `beiEnde`. */
function Karte(werte: { sprecher: string; gegner: string; beiEnde: () => void }) {
  const { sprecher, gegner, beiEnde } = werte;
  const stand = standJetzt();
  const figur = stand?.held.figur ?? ERSATZFIGUR;
  const held = stand?.held.name ?? tSpiel("huelle.du");
  const [portraets, setzePortraets] = useState<Duellportraets | null>(null);
  useEffect(() => {
    let aktiv = true;
    let uhr: ReturnType<typeof setTimeout> | undefined;
    void ladeRechtzeitig(sprecher, figur).then((geladen) => {
      if (!aktiv) return;
      if (!geladen) return beiEnde();
      setzePortraets(geladen);
      uhr = setTimeout(beiEnde, DAUER_MS);
    });
    window.addEventListener("keydown", beiEnde);
    return () => {
      aktiv = false;
      clearTimeout(uhr);
      window.removeEventListener("keydown", beiEnde);
    };
  }, [sprecher, figur, beiEnde]);
  if (!portraets) return null;
  return (
    <button
      type="button"
      className="duellbild"
      data-testid="abenteuer-duellbild"
      data-fein={portraets.fein ? "ja" : "nein"}
      aria-label={tSpiel("huelle.duellbild", { held, gegner })}
      onClick={beiEnde}
    >
      <span className="duellbild-karte">
        <Seite art="gegner" bild={portraets.gegner} sprecher={sprecher} name={gegner} />
        <span className="duellbild-gegen">{tSpiel("huelle.duellGegen")}</span>
        <Seite art="held" bild={portraets.held} sprecher={figur} name={held} />
      </span>
    </button>
  );
}

/** Das Duellbild zur Partie; `beiEnde` gibt das Brett frei. Beispiel: Clubkampf gegen Coach Delgado. */
export function Duellbild(werte: { readonly partie: Partie; readonly beiEnde: () => void }) {
  const sprecher = sprecherAusPfad(werte.partie.einstellung.abenteuer?.portraet) ?? "";
  // Fest für die Lebensdauer der Karte: Ein neuer Render der Hülle darf ihre Uhr nicht neu stellen.
  const [beiEnde] = useState(() => werte.beiEnde);
  return <Karte sprecher={sprecher} gegner={gegnerName(werte.partie)} beiEnde={beiEnde} />;
}
