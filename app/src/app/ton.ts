/**
 * Töne beim Ziehen: ein kurzes Klacken für einen Zug, ein kräftigeres für einen Schlag, dazu ein
 * Klang für Schach, Matt und Remis und ein Warnton, wenn eine Figur angetippt wird, die nicht
 * ziehen darf (Wunsch des Autors).
 *
 * Rolle im Gesamtbild: Pflichtenheft 4 „Einstellungen: … Ton“. Die Töne werden im Browser
 * erzeugt (Web Audio: gefiltertes Rauschen mit schnell abklingender Lautstärke), es gibt also
 * keine Tondateien und keine Lizenzfragen; sie klingen offline wie online. Standard ist „aus“
 * (Einstellungen).
 * iPhone und iPad spielen Töne erst nach einer Berührung: Deshalb weckt der erste Tipp auf der
 * Seite den Tonerzeuger (halteTonWach, angemeldet in App.tsx und im Abenteuer).
 * Im Hintergrund (Handy gesperrt, andere App, anderer Tab, Seite geschlossen) schweigt alles, was
 * über diesen Tonerzeuger läuft, auch die Musik des Abenteuers (app/tonruhe.ts, 25.12.2026).
 * Abhängigkeiten: app/tonruhe.ts, Browser-Schnittstelle AudioContext.
 */
import { beiTonruhe, imHintergrund } from "./tonruhe";

export type Zugton = "zug" | "schlag";
/**
 * Klänge aus Sinustönen: Schach (ein Ton), Matt (drei fallende), Remis (zwei gleiche), Warnung
 * (tief), Feier (steigender Dur-Dreiklang bis zur Oktave, seit 0.2.144 für die Freischaltung einer
 * Gruppe, Wunsch des Autors 25.10.2026: „einen schönen Ton dazu“), Sieg (kurz steigend, nach einer
 * gewonnenen Partie).
 */
export type Klangton = "schach" | "matt" | "remis" | "warnung" | "feier" | "sieg";
export type Ton = Zugton | Klangton;

/** Klang je Art: Mittenfrequenz des Filters (Hz), Dauer (s), Lautstärke (0 bis 1). */
const KLANG: Readonly<Record<Zugton, { frequenz: number; dauer: number; lautstaerke: number }>> = {
  zug: { frequenz: 1800, dauer: 0.06, lautstaerke: 0.5 },
  schlag: { frequenz: 900, dauer: 0.11, lautstaerke: 0.8 },
};
/** Tonfolgen je Klang: Frequenzen (Hz) nacheinander, Dauer je Ton (s), Lautstärke. */
const TONFOLGE: Readonly<
  Record<Klangton, { frequenzen: readonly number[]; dauer: number; lautstaerke: number }>
> = {
  schach: { frequenzen: [880], dauer: 0.16, lautstaerke: 0.35 },
  matt: { frequenzen: [784, 659, 523], dauer: 0.18, lautstaerke: 0.4 },
  remis: { frequenzen: [587, 587], dauer: 0.16, lautstaerke: 0.3 },
  warnung: { frequenzen: [220], dauer: 0.12, lautstaerke: 0.3 },
  sieg: { frequenzen: [659, 784, 1047], dauer: 0.12, lautstaerke: 0.25 },
  feier: { frequenzen: [523, 659, 784, 1047, 784, 1047], dauer: 0.14, lautstaerke: 0.3 },
};
/** Ein Zug und sein Klang (Schach, Matt) folgen aufeinander: so lange wartet der Klang (s). */
const KLANG_VERSATZ = 0.08;
/** Güte des Bandpasses: höher klingt holziger, niedriger rauschiger. */
const FILTERGUETE = 3;
/** Lautstärke, auf die der Ton abklingt (exponentiell darf nicht bis 0). */
const STILLE = 0.001;

let erzeuger: AudioContext | null = null;
/** Meldungen gestoppter oder geschlossener Erzeuger: WebKit, Chrome und Firefox. */
const GESTOPPT = /context is (stopped|closed)|has been closed|after close|is closed/i;
/** Die Seite wird gerade verlassen (pagehide): kein neuer Ton, WebKit stoppt den Erzeuger. */
let seiteGeht = false;

/**
 * Hat der Browser den Tonerzeuger gestoppt oder geschlossen? WebKit wirft dann bei jedem neuen
 * Knoten oder Start „InvalidStateError: Context is stopped“ (beim Neuladen, Entladen, im
 * Hintergrund), auch solange `state` noch „running“ sagt.
 * Beispiel: new DOMException("Context is stopped", "InvalidStateError") → true; ein TypeError oder
 * ein InvalidStateError „cannot call start more than once“ → false.
 */
export function istGestoppterTon(fehler: unknown): boolean {
  if (!(fehler instanceof Error) && !(fehler instanceof DOMException)) return false;
  // Nur dieser Grund: Ein InvalidStateError aus einem Programmierfehler (etwa start() zweimal)
  // soll weiter auffallen.
  return fehler.name === "InvalidStateError" && GESTOPPT.test(fehler.message);
}

/**
 * Vergisst den Tonerzeuger (gestoppt oder geschlossen); der nächste Wunsch legt einen neuen an.
 * Warum: Ein gestoppter AudioContext wird nie wieder brauchbar (WebKit-Lauf 44657454880, „Context
 * is stopped“ nach dem Neuladen mitten im Gespräch).
 */
export function verwirfTonerzeuger(): void {
  erzeuger = null;
}

/**
 * Ersetzt den Tonerzeuger durch einen neuen und weckt ihn; aufzurufen in einer Berührung.
 * Warum (Befund des Autors, 23.12.2026): Am iPhone kann er „running“ melden und doch stumm bleiben
 * oder sich nach einer Unterbrechung nicht mehr wecken lassen; dann hilft nur ein neuer.
 */
export function erneuereTonerzeuger(): void {
  const alt = erzeuger;
  erzeuger = null;
  if (alt && alt.state !== "closed")
    alt.close().catch((fehler: unknown) => console.warn("Tonerzeuger nicht geschlossen:", fehler));
  entsperreTon();
}

/** Hält den Tonerzeuger kurz an und weckt ihn wieder; aufzurufen in einer Berührung. */
export function weckeTonNeu(): void {
  mitTon((ctx) => {
    ctx
      .suspend()
      .then(() => (imHintergrund() ? undefined : ctx.resume()))
      .catch((fehler: unknown) => console.warn("Ton nicht neu geweckt:", fehler));
  });
}

function holeErzeuger(): AudioContext | null {
  if (seiteGeht) return null;
  if (erzeuger && erzeuger.state !== "closed") return erzeuger;
  if (typeof window === "undefined" || typeof window.AudioContext !== "function") return null;
  const ctx = new window.AudioContext();
  erzeuger = ctx;
  if (imHintergrund()) halteAn(ctx);
  // Weckt ihn etwas anderes als die App (Knopf am Kopfhörer, Ende eines Anrufs), schweigt er wieder.
  ctx.addEventListener?.("statechange", () => {
    if (imHintergrund() && ctx.state === "running") halteAn(ctx);
  });
  return erzeuger;
}

/** Lief der Ton, als die Seite in den Hintergrund ging? Nur dann weckt ihn die Rückkehr hier. */
let liefVorher = false;

/**
 * Hält den Tonerzeuger an: sofort still, seine Uhr steht, die Musik wartet an ihrer Stelle.
 * Sonderfall (N64): Kommt die Seite zurück, bevor das Anhalten fertig ist, meldet er noch „running“,
 * und das Wecken der Rückkehr tut nichts. Deshalb danach noch einmal wecken; im Hintergrund tut
 * entsperreTon nichts.
 */
function halteAn(ctx: AudioContext): void {
  if (ctx.state === "closed") return;
  const danach = () => {
    if (liefVorher) entsperreTon();
  };
  ctx
    .suspend()
    .then(danach)
    .catch((fehler: unknown) => console.warn("Ton nicht angehalten:", fehler));
}

// `liefVorher` bleibt stehen: Bei schnellem Hin und Her ist das Wecken noch unterwegs („suspended“),
// wenn die Seite wieder geht, und der Ton soll danach trotzdem zurückkommen.
beiTonruhe({
  geht: () => {
    if (!erzeuger) return;
    liefVorher ||= erzeuger.state === "running";
    halteAn(erzeuger);
  },
  kommt: () => {
    if (liefVorher) entsperreTon();
  },
});

/**
 * Führt Arbeit am Tonerzeuger aus. Ist er gestoppt, wird er verworfen (der Ton fällt diesmal aus,
 * vermerkt in der Konsole); jeder andere Fehler geht weiter an den Aufrufer.
 * Ausgabe: das Ergebnis der Arbeit, ohne Erzeuger oder bei gestopptem Erzeuger undefined.
 */
export function mitTon<T>(arbeit: (ctx: AudioContext) => T): T | undefined {
  const ctx = holeErzeuger();
  if (!ctx) return undefined;
  try {
    return arbeit(ctx);
  } catch (fehler: unknown) {
    if (!istGestoppterTon(fehler)) throw fehler;
    console.warn("Tonerzeuger gestoppt, wird beim nächsten Ton neu angelegt:", fehler);
    if (erzeuger === ctx) verwirfTonerzeuger();
    return undefined;
  }
}

// Beim Verlassen der Seite (Neuladen, anderer Tab im iPhone-Safari) stoppt WebKit den Erzeuger;
// danach soll nichts mehr an ihm arbeiten. Kommt die Seite aus dem Zwischenspeicher zurück
// (pageshow mit persisted), gibt es beim nächsten Tipp einen neuen.
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => {
    seiteGeht = true;
  });
  window.addEventListener("pageshow", (ereignis: PageTransitionEvent) => {
    if (!ereignis.persisted) return;
    seiteGeht = false;
    verwirfTonerzeuger();
  });
}

/**
 * Der gemeinsame Tonerzeuger der App, auch für Musik und Geräusche des Abenteuers
 * (abenteuer/ton/tonregie.ts): Ein einziger AudioContext, damit das Entsperren am iPhone für beides
 * gilt. Null ohne Web Audio (alte Browser, Tests).
 */
export function tonErzeuger(): AudioContext | null {
  return holeErzeuger();
}

/** Der Tonerzeuger, wenn es schon einen gibt; legt keinen an (Beobachter, abenteuer/ton/tonwache.ts). */
export function vorhandenerTonErzeuger(): AudioContext | null {
  return erzeuger;
}

/**
 * Weckt den Tonerzeuger; aufzurufen bei einer Berührung des Lesers (Vorgabe von Safari). Schon
 * laufender Ton bleibt unberührt, deshalb darf jede Berührung rufen.
 * Sonderfälle: Ohne Web Audio (alte Browser, Tests) und im Hintergrund geschieht nichts.
 */
export function entsperreTon(): void {
  if (imHintergrund()) return;
  mitTon((ctx) => {
    // Safari kennt außer „suspended“ auch „interrupted“ (Anruf, App gewechselt, Bildschirm aus):
    // Auch dann weckt erst die nächste Berührung den Ton wieder.
    if (ctx.state === "running" || ctx.state === "closed") return;
    ctx.resume().catch((fehler: unknown) => {
      // Gestoppt: verwerfen, die nächste Berührung legt einen neuen an. Sonst nur vermerken:
      // Kein Ton ist kein Fehler für den Leser.
      if (istGestoppterTon(fehler) && erzeuger === ctx) verwirfTonerzeuger();
      console.warn("Ton nicht verfügbar:", fehler);
    });
  });
}

/**
 * Ereignisse, bei denen eine Berührung den Tonerzeuger weckt. Safari am iPhone gibt Web Audio nur
 * bei einer echten Nutzergeste frei, und dazu zählt das Ende der Berührung (touchend, click), nicht
 * immer ihr Beginn (pointerdown). Das Steuerkreuz des Spiels unterdrückt mit preventDefault den
 * Klick; war es die erste Berührung, blieb der Ton sonst stumm (iOS-Durchsicht, 20.11.2026).
 */
const ENTSPERR_EREIGNISSE = ["pointerdown", "pointerup", "touchend", "click", "keydown"] as const;

/**
 * Hält den Ton wach, solange ihn jemand braucht: Jede Berührung weckt den Tonerzeuger.
 * Warum hier: Die Lern-App braucht das bei eingeschaltetem Ton (App.tsx), das Abenteuer immer, weil
 * seine Musik nicht am Ton der App hängt (abenteuer/ton/useAbenteuerton.ts).
 * Ausgabe: Abmelden. Zweimal angemeldet schadet nicht: Laufender Ton bleibt unberührt.
 */
export function halteTonWach(): () => void {
  const optionen = { capture: true, passive: true } as const;
  // Eigene Funktion je Anmeldung: Sonst nähme das Abmelden des einen dem anderen den Hörer weg.
  const wecke = () => entsperreTon();
  for (const art of ENTSPERR_EREIGNISSE) document.addEventListener(art, wecke, optionen);
  return () => {
    for (const art of ENTSPERR_EREIGNISSE) document.removeEventListener(art, wecke, optionen);
  };
}

/** Ein Rauschpuffer der gegebenen Länge (weißes Rauschen, ein Kanal). */
function rauschen(ctx: AudioContext, dauer: number): AudioBuffer {
  const puffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dauer), ctx.sampleRate);
  const werte = puffer.getChannelData(0);
  for (let i = 0; i < werte.length; i++) werte[i] = Math.random() * 2 - 1;
  return puffer;
}

/**
 * Spielt den Ton zu einem Zug.
 *
 * Eingabe: „zug“ oder „schlag“. Beispiel: Abb. 1.26, Ziehen Sf3–g5 klackt leise; ein Schlag
 * klackt tiefer und lauter. Sonderfall: Ohne Web Audio oder vor der ersten Berührung bleibt es
 * still.
 */
export function spieleZugton(art: Zugton): void {
  mitTon((ctx) => {
    if (ctx.state !== "running") return;
    const { frequenz, dauer, lautstaerke } = KLANG[art];
    const quelle = ctx.createBufferSource();
    quelle.buffer = rauschen(ctx, dauer);
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = frequenz;
    filter.Q.value = FILTERGUETE;
    const lautstaerkeRegler = ctx.createGain();
    const jetzt = ctx.currentTime;
    lautstaerkeRegler.gain.setValueAtTime(lautstaerke, jetzt);
    lautstaerkeRegler.gain.exponentialRampToValueAtTime(STILLE, jetzt + dauer);
    quelle.connect(filter).connect(lautstaerkeRegler).connect(ctx.destination);
    quelle.start(jetzt);
    quelle.stop(jetzt + dauer);
  });
}

/**
 * Spielt einen Klang aus Sinustönen (Schach, Matt, Remis, Warnung), kurz nach einem Zugton.
 *
 * Eingabe: die Art. Beispiel: 4. Dxf7#: erst das Klacken des Schlags, dann drei fallende Töne.
 * Sonderfall: Ohne Web Audio oder vor der ersten Berührung bleibt es still.
 */
export function spieleKlang(art: Klangton): void {
  mitTon((ctx) => {
    if (ctx.state !== "running") return;
    const { frequenzen, dauer, lautstaerke } = TONFOLGE[art];
    frequenzen.forEach((frequenz, i) => {
      const beginn = ctx.currentTime + KLANG_VERSATZ + i * dauer;
      const quelle = ctx.createOscillator();
      quelle.type = "sine";
      quelle.frequency.value = frequenz;
      const regler = ctx.createGain();
      regler.gain.setValueAtTime(lautstaerke, beginn);
      regler.gain.exponentialRampToValueAtTime(STILLE, beginn + dauer);
      quelle.connect(regler).connect(ctx.destination);
      quelle.start(beginn);
      quelle.stop(beginn + dauer);
    });
  });
}

/** Spielt einen Ton beliebiger Art: Zugtöne als Klacken, Klänge als Tonfolge. */
export function spieleTon(art: Ton): void {
  if (art === "zug" || art === "schlag") spieleZugton(art);
  else spieleKlang(art);
}

/** Grundton der Kombo (Hz, e''), kurz und leise; je Halbton höher um den Faktor 2^(1/12). */
const KOMBO_GRUNDTON = 659;
const KOMBO_DAUER = 0.12;
const KOMBO_LAUTSTAERKE = 0.22;
const HALBTOENE_JE_OKTAVE = 12;

/**
 * Spielt den Ton der Kombo (Gamifizierung P10): ein kurzer Sinuston, je richtiger Antwort in
 * Folge einen Halbton höher (training/kombo.ts, komboHalbtoene).
 *
 * Eingabe: Halbtöne über dem Grundton. Beispiel: dritte richtige Antwort in Folge → 0 (659 Hz),
 * fünfte → 2 (etwa 740 Hz). Sonderfall: Ohne Web Audio oder vor der ersten Berührung bleibt es
 * still.
 */
export function spieleKomboton(halbtoene: number): void {
  mitTon((ctx) => {
    if (ctx.state !== "running") return;
    const beginn = ctx.currentTime + KLANG_VERSATZ;
    const quelle = ctx.createOscillator();
    quelle.type = "sine";
    quelle.frequency.value = KOMBO_GRUNDTON * 2 ** (halbtoene / HALBTOENE_JE_OKTAVE);
    const regler = ctx.createGain();
    regler.gain.setValueAtTime(KOMBO_LAUTSTAERKE, beginn);
    regler.gain.exponentialRampToValueAtTime(STILLE, beginn + KOMBO_DAUER);
    quelle.connect(regler).connect(ctx.destination);
    quelle.start(beginn);
    quelle.stop(beginn + KOMBO_DAUER);
  });
}
