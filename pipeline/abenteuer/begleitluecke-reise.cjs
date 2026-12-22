// Begleitung auf Reisen: Text gegen Begleitung vor und nach der Fahrt (Bus, Zug, Schiff aus Ink).
//
// Zweck: Auftrag des Hauptchats (22.12.2026): Am Morgenzug in Desert Springs sagt Mama „Ich komme mit
// dem Fernbus nach“, und bei der Ankunft in Maple Falls steht sie schon im Wohnzimmer. Die
// Übergänge zu Fuß prüfte begleitluecke-lauf.cjs schon, Reisen nicht.
// Regeln je Reise (`reise(KARTE, …)` in einem Gespräch) und Figur (Juno, Mama):
//   doppelt   der Text lässt sie zurück („bleibt“, „Wir warten hier“, „Ich komme … nach“), aber am Ziel geht sie
//             mit oder steht irgendwo im Ort
//   verloren  sie war Begleitung, fehlt danach im ganzen Zielort, und keine Zeile nennt sie (auch, wenn
//             sie laut #fahrzeug mit einsteigt)
//   dazu      sie war keine Begleitung und steigt nicht ein, geht am Ziel aber mit, ohne dass eine
//             Zeile sie nennt
// Aufruf: über begleitluecke-lauf.cjs (Funde „reise|…“); die Regel selbst ist hier ohne Spielstand,
// damit pytest sie mit eingebauten Fehlern prüfen kann.
"use strict";

const NAMEN = { juno: /\bJuno\b/, mutter: /\bMama\b/ };
/** „Juno und Mama bleiben hier“: Der Erzähler lässt sie zurück (nicht: „wartet auf deine Mama“). */
const BLEIBT = {
  juno: /\bJuno( und Mama)? bleib(t|en)\b/,
  mutter: /\bMama( und Juno)? bleib(t|en)\b|\bJuno und Mama bleiben\b/,
};
/** Was die Zurückgelassenen selbst sagen, auch als Rede in der Erzählzeile. */
const SELBST =
  /\b(Wir warten hier|Ich warte hier|Ich bleibe|Ich komme\b.*\bnach)\b/;
/** Spricht die Figur, oder nennt die Zeile sie? */
const nenntOderSpricht = (zeile, wer) =>
  zeile.startsWith(`${wer}: `) || NAMEN[wer].test(zeile);

/** Lässt eine Zeile die Figur zurück? Beispiel: „erzaehler: Juno und Mama bleiben hier.“ → true. */
function zurueckgelassen(zeilen, wer) {
  return zeilen.some(
    (z) => BLEIBT[wer].test(z) || (nenntOderSpricht(z, wer) && SELBST.test(z)),
  );
}

/**
 * Die Funde einer Reise. Eingaben: `vor` und `nach` (Mengen der Begleiter), `dort` (Menge: steht im
 * Zielort an ihrem Platz), `zeilen` („sprecher: Text“), `drin` (wer laut Tag einsteigt oder null).
 * Ausgabe: [{ wer, art }]. Beispiel: vor {mutter}, dort {mutter}, „Mama bleibt hier.“ → doppelt.
 */
function reisefunde({ vor, nach, dort, zeilen, drin }) {
  const funde = [];
  for (const wer of Object.keys(NAMEN)) {
    // Das Tag nennt alle, die mitfahren könnten; nur wer da ist, steigt ein (App: Personen am Bus).
    const steigtEin = vor.has(wer) && Boolean(drin?.includes(wer));
    const amZiel = nach.has(wer) || dort.has(wer);
    if (!steigtEin && zurueckgelassen(zeilen, wer)) {
      if (amZiel) funde.push({ wer, art: "doppelt" });
      continue;
    }
    const genannt = zeilen.some((z) => nenntOderSpricht(z, wer));
    if (vor.has(wer) && !amZiel && !genannt)
      funde.push({ wer, art: "verloren" });
    if (!vor.has(wer) && !steigtEin && nach.has(wer) && !genannt)
      funde.push({ wer, art: "dazu" });
  }
  return funde;
}

module.exports = { reisefunde, zurueckgelassen };
