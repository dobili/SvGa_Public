"""Wiki aufbereiten: Lesepfad, Rezepte, Unterseiten, interne Links und Stand je Seite.

Rolle im Gesamtbild: Wunsch des Autors (20.12.2026): Mit dem Wiki allein soll er verstehen, wie das
Projekt programmiert ist, und notfalls selbst Änderungen machen. `pipeline/wiki.py` (Wiki „app“)
und `pipeline/wiki_spiel.py` (Wiki „spiel“) bauen die Rohseiten; dieses Modul macht daraus das
lesbare Wiki:
- Seite „Hier anfangen“ (Bereich „start“) und die Rezepte (Bereich „rezepte“) aus einem eigenen
  Ordner je Wiki (`docs/wiki/`, `docs/spiel/wiki/`).
- Übergroße Seiten aus einer ganzen Datei (Arbeitsregeln, Kartenregeln, Regelwerk) an `##` in
  Unterseiten geteilt, mit einer Übersichtsseite.
- Entscheidungen und Fortschritt in den Bereich „verlauf“ (im Dashboard zugeklappt, in der Suche
  zuletzt).
- Relative Links wie `[Konzeptkarte](7-konzeptkarte.md)` werden zu `wiki:PFAD` (das Dashboard
  öffnet sie im selben Tab), Links auf andere Dateien des Repositorys zu GitHub. Tote Links
  sammelt `aufbereiten` (Dauertest: keiner).
- Stand je Seite: Tag des letzten Commits der Quelldatei (`git log`).
Abhängigkeiten: pipeline/wiki.py (Wikiseite, abschnitte, kennung).
"""

from __future__ import annotations

import posixpath
import re
import subprocess
from dataclasses import dataclass, field, replace
from pathlib import Path

from pipeline.wiki import LAENGSTE_SEITE, Wikiseite, abschnitte, kennung

GITHUB = "https://github.com/dobili/SvGa_Public"
#: Seiten aus einer ganzen Datei, die länger sind, werden an „##“ geteilt.
GRENZE_TEILEN = 30_000
#: Markdown-Link ohne Bild davor: [Text](Ziel).
LINK = re.compile(r"(?<!!)\[([^\]\n]+)\]\(([^)\s]+)\)")
UEBERSCHRIFT = re.compile(r"^(#{2,4})\s+(.*)$")
#: Ziele, die nur lokal liegen (Buchquellen, Arbeitsordner): Text statt Link, kein toter Link.
NUR_LOKAL = ("buch/",)


def github_anker(text: str) -> str:
    """Sprungmarke wie GitHub sie bildet. Beispiel: „Regel 10.3: Wände“ → „regel-103-wände“."""
    ohne = re.sub(r"[^\w\- ]", "", text.strip().lower().replace("`", ""))
    return ohne.replace(" ", "-")


def ausserhalb_code(text: str) -> list[tuple[bool, str]]:
    """Teilt Markdown in Stücke (ist_code, Text) an Codeblöcken („```“)."""
    teile = re.split(r"(^```[^\n]*\n.*?^```[ \t]*$)", text, flags=re.MULTILINE | re.DOTALL)
    return [(t.startswith("```"), t) for t in teile if t]


def ueberschriften(text: str) -> list[str]:
    """Texte der Überschriften „##“ bis „####“ außerhalb von Codeblöcken."""
    funde = []
    for ist_code, stueck in ausserhalb_code(text):
        if not ist_code:
            funde += [m.group(2).strip() for m in map(UEBERSCHRIFT.match, stueck.splitlines()) if m]
    return funde


def lies_ordner(ordner: Path, quelle_basis: Path) -> tuple[list[Wikiseite], list[Wikiseite]]:
    """„Hier anfangen“ und die Rezepte eines Wikis (fehlt der Ordner: nichts)."""
    start: list[Wikiseite] = []
    datei = ordner / "hier-anfangen.md"
    if datei.exists():
        start.append(
            Wikiseite(
                "start/hier-anfangen",
                "start",
                "Hier anfangen",
                datei.read_text(encoding="utf-8"),
                datei.relative_to(quelle_basis).as_posix(),
            )
        )
    rezepte = []
    for r in sorted((ordner / "rezepte").glob("*.md"), key=_nummer):
        text = r.read_text(encoding="utf-8")
        titel = next((z[2:].strip() for z in text.splitlines() if z.startswith("# ")), r.stem)
        pfad = f"rezepte/{kennung(re.sub(r'^[0-9]+-', '', r.stem))}"
        rezepte.append(Wikiseite(pfad, "rezepte", titel, text, r.relative_to(quelle_basis).as_posix()))
    return start, rezepte


def _nummer(datei: Path) -> tuple[int, str]:
    treffer = re.match(r"^([0-9]+)-", datei.name)
    return (int(treffer.group(1)) if treffer else 0, datei.name)


def teile_seite(seite: Wikiseite, anker: dict[tuple[str, str], str], ebene: str = "## ") -> list[Wikiseite]:
    """Teilt eine übergroße Seite an „##“: Übersicht (Einleitung und Liste) und je Abschnitt eine
    Unterseite; eine Unterseite, die noch zu groß ist, ein zweites Mal an „###“. Trägt die
    Sprungmarken der Abschnitte in `anker` ein (für Links von außen)."""
    teile = abschnitte(seite.inhalt, ebene)
    if len(seite.inhalt) <= GRENZE_TEILEN or not seite.quelle.endswith(".md") or len(teile) < 2:
        return [seite]
    einleitung = next((inhalt for titel, inhalt in teile if titel == "Einleitung"), "")
    unterseiten, vergeben = [], set()
    for titel, inhalt in teile:
        if titel == "Einleitung":
            continue
        pfad, nummer = f"{seite.pfad}/{kennung(titel)}", 2
        while pfad in vergeben:
            pfad, nummer = f"{seite.pfad}/{kennung(titel)}-{nummer}", nummer + 1
        vergeben.add(pfad)
        anker[(seite.quelle, github_anker(titel))] = pfad
        unterseiten.append(replace(seite, pfad=pfad, titel=f"{seite.titel}: {titel}", inhalt=inhalt))
    liste = "\n".join(f"- [{s.titel.rsplit(': ', 1)[1]}](wiki:{s.pfad})" for s in unterseiten)
    uebersicht = f"{einleitung}\n\n## Abschnitte\n\n{liste}".strip()
    if ebene == "## ":
        unterseiten = [t for u in unterseiten for t in teile_seite(u, anker, "### ")]
    return [replace(seite, inhalt=uebersicht), *unterseiten]


@dataclass
class Karten:
    """Wohin Links zeigen: Quelldatei → erste Seite, (Datei, GitHub-Marke) → Unterseite, und die
    Überschriften je Quelldatei (für Sprungmarken innerhalb einer Seite)."""

    dateien: dict[str, str] = field(default_factory=dict)
    anker: dict[tuple[str, str], str] = field(default_factory=dict)
    ueberschriften: dict[str, list[str]] = field(default_factory=dict)


def ziel_fuer(ziel: str, seite: Wikiseite, wurzel: Path, karten: Karten) -> str | None:
    """Neues Linkziel: „wiki:PFAD[#marke]“, eine GitHub-Adresse, "" (nur Text) oder None (tot)."""
    if re.match(r"^(https?:|mailto:|wiki:)", ziel):
        return ziel
    pfadteil, _, marke = ziel.partition("#")
    basis = seite.quelle if not seite.quelle.endswith("/") else seite.quelle + "x"
    datei = (
        seite.quelle
        if not pfadteil
        else posixpath.normpath(
            pfadteil.lstrip("/")
            if pfadteil.startswith("/")
            else posixpath.join(posixpath.dirname(basis), pfadteil)
        )
    )
    if datei in karten.dateien:
        unter = karten.anker.get((datei, marke)) if marke else None
        if unter:
            return f"wiki:{unter}"
        titel = karten.ueberschriften.get(datei, [])
        marke_wiki = next((kennung(u) for u in titel if github_anker(u) == marke), "")
        return f"wiki:{karten.dateien[datei]}" + (f"#{marke_wiki}" if marke_wiki else "")
    if datei.startswith(NUR_LOKAL):
        return ""
    ort = wurzel / datei
    if ort.exists():
        art = "tree" if ort.is_dir() else "blob"
        return f"{GITHUB}/{art}/main/{datei}" + (f"#{marke}" if marke else "")
    return None


def verlinke(seite: Wikiseite, wurzel: Path, karten: Karten, tote: list[str]) -> Wikiseite:
    """Schreibt die Links einer Seite um (nur außerhalb von Codeblöcken und Code im Text)."""

    def ersetze(treffer: re.Match[str]) -> str:
        text, ziel = treffer.group(1), treffer.group(2)
        neu = ziel_fuer(ziel, seite, wurzel, karten)
        if neu is None:
            tote.append(f"{seite.quelle}: {ziel}")
            return text
        return f"[{text}]({neu})" if neu else text

    stuecke = []
    for ist_code, stueck in ausserhalb_code(seite.inhalt):
        if ist_code:
            stuecke.append(stueck)
            continue
        teile = re.split(r"(``.+?``|`[^`\n]+`)", stueck)
        stuecke.append("".join(t if t.startswith("`") else LINK.sub(ersetze, t) for t in teile))
    return replace(seite, inhalt="".join(stuecke))


def stand_je_datei(wurzel: Path) -> dict[str, str]:
    """Tag des letzten Commits je Datei (JJJJ-MM-TT); ohne Git (oder flache Kopie) so gut es geht."""
    try:
        aus = subprocess.run(
            ["git", "log", "--format=@%cs", "--name-only", "--", "docs", "CLAUDE.md", "app/src", "pipeline"],
            cwd=wurzel,
            capture_output=True,
            text=True,
            check=True,
        ).stdout
    except (OSError, subprocess.CalledProcessError):
        return {}
    stand: dict[str, str] = {}
    tag = ""
    for zeile in aus.splitlines():
        if zeile.startswith("@"):
            tag = zeile[1:]
        elif zeile and zeile not in stand:
            stand[zeile] = tag
    return stand


def stand_von(quelle: str, stand: dict[str, str]) -> str:
    """Stand einer Quelle; für einen Ordner der neueste Tag seiner Dateien."""
    if not quelle.endswith("/"):
        return stand.get(quelle, "")
    return max((t for d, t in stand.items() if d.startswith(quelle)), default="")


def aufbereiten(
    seiten: list[Wikiseite], wurzel: Path, ordner: Path, tote: list[str] | None = None
) -> list[Wikiseite]:
    """Das lesbare Wiki aus den Rohseiten (siehe Dateikopf). `tote` sammelt tote Links."""
    start, rezepte = lies_ordner(ordner, wurzel)
    karten = Karten()
    geteilt: list[Wikiseite] = []
    for s in [*start, *seiten, *rezepte]:
        verlauf = s.pfad.startswith("entscheidungen/") or s.pfad == "projekt/fortschritt"
        geteilt += teile_seite(replace(s, bereich="verlauf") if verlauf else s, karten.anker)
    for s in geteilt:
        karten.dateien.setdefault(s.quelle, s.pfad)
        karten.ueberschriften.setdefault(s.quelle, []).extend(ueberschriften(s.inhalt))
        if s.pfad.startswith("entscheidungen/"):
            karten.anker[(s.quelle, github_anker(s.titel))] = s.pfad
    stand = stand_je_datei(wurzel)
    sammel = tote if tote is not None else []
    fertig = [verlinke(s, wurzel, karten, sammel) for s in geteilt]
    fertig = [replace(s, geaendert=stand_von(s.quelle, stand)) for s in fertig]
    return [s for s in fertig if len(s.inhalt) <= LAENGSTE_SEITE]
