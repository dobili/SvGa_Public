/**
 * Tabellen des Dashboards in D1 und ihr Anlegen beim ersten Aufruf (R57).
 *
 * Rolle im Gesamtbild: Der Autor legt nur die leere Datenbank `svga-admin` an (PLAN_DASHBOARD.md);
 * die Tabellen legt der Worker selbst an, damit es keinen eigenen Einrichtungsschritt gibt.
 * „CREATE TABLE IF NOT EXISTS“ ist harmlos, wenn sie schon da sind; je laufender Instanz wird es
 * nur einmal ausgeführt.
 * Abhängigkeiten: worker/umgebung.ts.
 */
import type { D1Datenbank } from "./umgebung";

/**
 * meldungen: Fehler, Wünsche, Buchbefunde und Absturzberichte aus App und Website.
 * meldungsfotos: das Bild aus dem Spiel zu einer Meldung (25.12.2026), eigene Tabelle, damit die
 * Liste der Meldungen klein bleibt und der Worker von main (gleiche Datenbank) nichts davon merkt.
 * berichte: die Prüfberichte aus GitHub Actions (Ampel je Punkt als JSON).
 * wikiseiten: die Seiten der Wikis „app“ und „spiel“ (worker/wiki.ts), je Wiki beim Hochladen ganz
 * ersetzt. Die frühere Tabelle „wiki“ (nur das Wiki der App) übernimmt MIGRATION_WIKI.
 * ebookkaeufe: Käufe des E-Books über Payhip (worker/ebook.ts): Bestellnummer, E-Mail, Zeit, Zahl
 * der Downloads, Sperre nach Erstattung, Probekauf der Beta; nach einem Jahr gelöscht.
 * drossel: Zähler je Absender (nur ein Hash der IP-Adresse mit Tag) und Stunde gegen Flut.
 * editor_einsendungen, editor_teile, editor_bilder: Änderungen des Karteneditors aus dem
 * Dashboard (worker/editor.ts, 20.12.2026): Kopf mit Stand, die Änderungsdatei in Teilen (D1 fasst
 * höchstens 2 MB je Zeile), Vorschaubilder des Berichts als Base64; editor_pins: Notiz-Pins mit
 * Stand, Antwort und Ausschnitt-Foto (worker/editorpins.ts, Stufe 3).
 */
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS meldungen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    zeit TEXT NOT NULL,
    art TEXT NOT NULL,
    text TEXT NOT NULL,
    version TEXT,
    geraet TEXT,
    bildschirm TEXT,
    sprache TEXT,
    stellung TEXT,
    abbildung TEXT,
    seite TEXT,
    status TEXT NOT NULL DEFAULT 'neu',
    doppelt_von INTEGER,
    notiz TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS meldungsfotos (
    meldung INTEGER PRIMARY KEY,
    daten TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS berichte (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    zeit TEXT NOT NULL,
    stand TEXT,
    lauf TEXT,
    rot INTEGER NOT NULL,
    gelb INTEGER NOT NULL,
    punkte TEXT NOT NULL
  )`,
  // Wikis des Dashboards (Paket D, 0.3.12; seit 17.11.2026 zwei Wikis: „app“ und „spiel“):
  // Seiten aus docs/, vom Lauf „Wartung“ geschickt; der Pfad ist je Wiki eindeutig.
  `CREATE TABLE IF NOT EXISTS wikiseiten (
    wiki TEXT NOT NULL,
    pfad TEXT NOT NULL,
    bereich TEXT NOT NULL,
    titel TEXT NOT NULL,
    inhalt TEXT NOT NULL,
    quelle TEXT NOT NULL,
    stand TEXT,
    zeit TEXT NOT NULL,
    PRIMARY KEY (wiki, pfad)
  )`,
  `CREATE TABLE IF NOT EXISTS ebookkaeufe (
    bestellung TEXT PRIMARY KEY,
    mail TEXT NOT NULL,
    zeit TEXT NOT NULL,
    downloads INTEGER NOT NULL DEFAULT 0,
    gesperrt INTEGER NOT NULL DEFAULT 0,
    probe INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS editor_einsendungen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    zeit TEXT NOT NULL,
    wer TEXT NOT NULL,
    notiz TEXT NOT NULL DEFAULT '',
    karten TEXT NOT NULL DEFAULT '',
    stand TEXT NOT NULL DEFAULT 'neu',
    bericht TEXT,
    aktualisiert TEXT,
    teile INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS editor_teile (
    einsendung INTEGER NOT NULL,
    nummer INTEGER NOT NULL,
    text TEXT NOT NULL,
    PRIMARY KEY (einsendung, nummer)
  )`,
  `CREATE TABLE IF NOT EXISTS editor_bilder (
    einsendung INTEGER NOT NULL,
    name TEXT NOT NULL,
    art TEXT NOT NULL,
    daten TEXT NOT NULL,
    PRIMARY KEY (einsendung, name)
  )`,
  `CREATE TABLE IF NOT EXISTS editor_pins (
    id TEXT PRIMARY KEY,
    einsendung INTEGER NOT NULL,
    datei TEXT NOT NULL,
    x INTEGER NOT NULL,
    y INTEGER NOT NULL,
    text TEXT NOT NULL,
    foto TEXT,
    stand TEXT NOT NULL DEFAULT 'offen',
    antwort TEXT,
    zeit TEXT NOT NULL,
    aktualisiert TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS drossel (
    schluessel TEXT NOT NULL,
    stunde TEXT NOT NULL,
    anzahl INTEGER NOT NULL,
    PRIMARY KEY (schluessel, stunde)
  )`,
];

/**
 * Migration der Tabelle „wiki“ (bis 17.11.2026, nur das Wiki der App, Pfad als Schlüssel) in
 * „wikiseiten“: alle Seiten als Wiki „app“ übernehmen. So bleiben die App-Seiten erreichbar, bis
 * der nächste Lauf „Wartung“ sie ohnehin neu schickt.
 * Die alte Tabelle bleibt stehen (Prüfung 4.12.2026): Beta-Vorschau und Chessfare-Worker teilen
 * die Datenbank mit main, und der Worker von main liest und schreibt „wiki“ noch. Löschen erst,
 * wenn main diesen Stand hat.
 */
const MIGRATION_WIKI = [
  `INSERT OR IGNORE INTO wikiseiten (wiki, pfad, bereich, titel, inhalt, quelle, stand, zeit)
    SELECT 'app', pfad, bereich, titel, inhalt, quelle, stand, zeit FROM wiki`,
];

/**
 * Spalte „geaendert“ der Wikiseiten (20.12.2026): Tag der letzten Änderung der Quelldatei. Ältere
 * Datenbanken bekommen sie nachträglich; der Worker von main schreibt sie noch nicht und lässt sie
 * leer (Beta und main teilen die Datenbank).
 */
async function sorgeFuerSpalte(db: D1Datenbank, tabelle: string, spalte: string): Promise<void> {
  const { results } = await db.prepare(`PRAGMA table_info(${tabelle})`).all<{ name: string }>();
  if (!results.some((r) => r.name === spalte)) {
    try {
      await db.prepare(`ALTER TABLE ${tabelle} ADD COLUMN ${spalte} TEXT`).run();
    } catch (grund) {
      // Zwei Instanzen zugleich: Die andere hat die Spalte eben angelegt; alles andere ist ein Fehler.
      if (!/duplicate column/i.test(String(grund))) throw grund;
    }
  }
}

let angelegt = false;

/** Gibt es die Tabelle? (sqlite_master; D1 ist SQLite.) */
async function gibtTabelle(db: D1Datenbank, name: string): Promise<boolean> {
  const zeile = await db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?")
    .bind(name)
    .first();
  return zeile !== null;
}

/** Legt fehlende Tabellen an und übernimmt die alte Wikitabelle (einmal je Instanz). */
export async function sorgeFuerTabellen(db: D1Datenbank): Promise<void> {
  if (angelegt) return;
  await db.batch(SCHEMA.map((sql) => db.prepare(sql)));
  if (await gibtTabelle(db, "wiki")) await db.batch(MIGRATION_WIKI.map((sql) => db.prepare(sql)));
  await sorgeFuerSpalte(db, "wikiseiten", "geaendert");
  angelegt = true;
}

/** Nur für Tests: vergisst, dass die Tabellen angelegt sind (neue Testdatenbank). */
export function vergissTabellen(): void {
  angelegt = false;
}
