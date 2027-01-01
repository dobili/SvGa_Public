"""Vollprüflauf vor einer Version: die Prüfungen der Versionsliste in einem Aufruf, nebeneinander, wo es geht.

Warum (1.1.2027): Der Lauf dauerte etwa vier Stunden, fast alles nacheinander auf vier Kernen. Die
Simulationen, Nachttests und Kartenbilder sind aber einzelne Rechnungen ohne enge Zeitgrenze; sie
dürfen nebeneinander laufen und liefern dasselbe Ergebnis. Was Zeitgrenzen hat (Vitest, Browser),
läuft weiter allein, sonst wird es unter Last falsch rot.

Nicht dabei: weitere Nachttests mit ``ABENTEUER_SIMULATION=1`` außer den vier in NACHTTESTS und die
Oberflächentests der Buch-App außerhalb des Abenteuers; die laufen in GitHub Actions oder einzeln.

Aufruf: ``python -m pipeline.vollpruefung PRIVAT [--ab STUFE] [--bis STUFE] [--nur NAME,NAME]
[--weiter] [--basis COMMIT [--gewollt LISTE]] [--liste]``
``--weiter`` überspringt, was für denselben Stand (Commit und Arbeitsstand, beide Repositorys)
schon grün war: So lässt sich ein abgebrochener Lauf fortsetzen. Ohne ``--basis`` entfällt der
Kartenwächter. Protokolle je Schritt und ``stand.json``: ``buch/arbeit/vollpruefung/`` (nur lokal).
Rückgabe 1, wenn ein Schritt rot ist; eine unbekannte Stufe oder ein unbekannter Schritt bricht ab.
Stufen, die den Bau brauchen, bauen vorher, wenn er für diesen Stand fehlt, und enden nach einem roten.
Umgebung: ``CHROMIUM_PFAD`` (Vorgabe ``/opt/pw-browsers/chromium``).
"""

import argparse
import hashlib
import json
import os
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from pathlib import Path

HAUPT = Path(__file__).resolve().parent.parent
APP = HAUPT / "app"
ZIEL = HAUPT / "buch" / "arbeit" / "vollpruefung"
CHROMIUM = "/opt/pw-browsers/chromium"
NACHTTESTS = ("uhrfolge", "spielverlauf", "begleitluecke", "doppelt")
STARTWERTE = (1, 2, 3)
GESPRAECHSTEILE = 3
MINUTE = 60


@dataclass(frozen=True)
class Schritt:
    """Ein Befehl mit Namen; ``umgebung`` kommt zur eigenen dazu."""

    name: str
    befehl: str
    ordner: Path = HAUPT
    umgebung: dict[str, str] = field(default_factory=dict)


@dataclass(frozen=True)
class Stufe:
    """Schritte, die zusammen laufen dürfen, höchstens ``zugleich`` auf einmal."""

    name: str
    schritte: tuple[Schritt, ...]
    zugleich: int = 1
    braucht_bau: bool = False


def _e2e(name: str, muster: str) -> Schritt:
    dateien = f'$(ls tests/e2e | grep -E "{muster}" | grep spec | grep -v zeitlupe)'
    return Schritt(name, f"npx playwright test {dateien} --retries 0 --trace off --reporter=line", APP)


BAU = Schritt("bau", "npm run build", APP)


def stufen(privat: Path, basis: str | None, gewollt: str | None) -> list[Stufe]:
    """Alle Stufen in der Reihenfolge; die schnellen und häufig roten zuerst."""
    karten = f"{privat}/spiel/grafik/karten"
    bilder = (
        f"ls inhalte/abenteuer/szenen/*.json | xargs -P 4 -n 6 {sys.executable} -m"
        f" pipeline.abenteuer.kartenbild {privat} {ZIEL}/vorschau"
        f" && git -C {privat} status --short {karten} | tee /dev/stderr | (! grep -q .)"
    )
    # Das Längste zuerst, damit am Ende kein Kern leer steht.
    rechnen = tuple(
        Schritt(
            f"nacht-{t}",
            f"{sys.executable} -m pytest pipeline/tests/test_abenteuer_{t}.py -q",
            umgebung={"ABENTEUER_SIMULATION": "1"},
        )
        for t in NACHTTESTS
    ) + tuple(
        Schritt(
            f"simulation-{n}",
            f"node pipeline/abenteuer/gesamtsimulation.cjs --startwert {n} --sekunden 5000",
        )
        for n in STARTWERTE
    )
    gespraeche = tuple(
        Schritt(
            f"gespraeche-{n}",
            "npx playwright test --config playwright.durchlauf.config.ts gespraechslauf",
            APP,
            {
                "GESPRAECH_STAENDE": f"{ZIEL}/staende",
                "GESPRAECH_ZIEL": f"{ZIEL}/gespraeche",
                "GESPRAECH_TEIL": f"{n}/{GESPRAECHSTEILE}",
            },
        )
        for n in range(1, GESPRAECHSTEILE + 1)
    )
    python = f"{sys.executable} -m pytest pipeline/tests -q -n 4 --dist loadfile"
    liste = [
        Stufe("vorbereiten", (Schritt("vorbereiten", "npm run vorbereiten", APP),)),
        Stufe(
            "schnell",
            (
                Schritt("ruff", "ruff check pipeline && ruff format --check pipeline"),
                Schritt("ink", "node pipeline/abenteuer/inkuebersetzung.cjs"),
            ),
            zugleich=2,
        ),
        Stufe("app", (Schritt("pruefen", "npm run pruefen", APP),)),
        Stufe("startpfad", (Schritt("startpfad", "npm run pruefen:startpfad", APP),)),
        Stufe("pipeline", (Schritt("pytest", python),)),
        Stufe("bau", (BAU,)),
        Stufe("rechnen", rechnen, zugleich=4),
        Stufe("karten", (Schritt("kartenbilder", bilder),)),
    ]
    if basis:
        extra = f" --gewollt {gewollt}" if gewollt else ""
        befehl = f"{sys.executable} -m pipeline.abenteuer.kartenwaechter {basis}{extra}"
        liste.append(Stufe("waechter", (Schritt("kartenwaechter", befehl),)))
    return [
        *liste,
        Stufe("browser-a", (_e2e("e2e-a-m", "^abenteuer-[a-m]"),), braucht_bau=True),
        Stufe("browser-b", (_e2e("e2e-n-z", "^abenteuer-[n-z]|^schmal"),), braucht_bau=True),
        Stufe(
            "staende",
            (
                Schritt(
                    "gespraechsstaende",
                    f"rm -rf {ZIEL}/staende {ZIEL}/gespraeche"
                    f" && node pipeline/abenteuer/gespraechsstaende.cjs --ziel {ZIEL}/staende",
                ),
            ),
        ),
        Stufe("gespraeche", gespraeche, zugleich=GESPRAECHSTEILE, braucht_bau=True),
    ]


def _git(ordner: Path, *argumente: str) -> bytes:
    return subprocess.run(["git", "-C", str(ordner), *argumente], capture_output=True, check=True).stdout


def standkennung(privat: Path) -> str:
    """Prüfsumme über Commit und offene Änderungen beider Repositorys."""
    summe = hashlib.sha256()
    for ordner in (HAUPT, privat):
        summe.update(_git(ordner, "rev-parse", "HEAD"))
        summe.update(_git(ordner, "diff", "HEAD"))
        summe.update(_git(ordner, "status", "--short"))
    return summe.hexdigest()


def laufe(schritt: Schritt, umgebung: dict[str, str]) -> tuple[bool, float]:
    """Führt den Schritt aus; Ausgabe ins Protokoll. Ergebnis: grün?, Minuten."""
    beginn = time.monotonic()
    with (ZIEL / f"{schritt.name}.log").open("wb") as protokoll:
        ergebnis = subprocess.run(
            ["bash", "-o", "pipefail", "-c", schritt.befehl],
            cwd=schritt.ordner,
            env={**os.environ, **umgebung, **schritt.umgebung},
            stdout=protokoll,
            stderr=subprocess.STDOUT,
            check=False,
        )
    return ergebnis.returncode == 0, (time.monotonic() - beginn) / MINUTE


class Lauf:
    """Der Stand des Prüflaufs: was für diesen Arbeitsstand schon grün ist."""

    def __init__(self, privat: Path, weiter: bool) -> None:
        self.datei = ZIEL / "stand.json"
        self.kennung = standkennung(privat)
        alt = json.loads(self.datei.read_text()) if weiter and self.datei.exists() else {}
        self.gruen: list[str] = alt.get("gruen", []) if alt.get("kennung") == self.kennung else []
        self.rot: list[str] = []
        self.umgebung = {
            "SVGA_PRIVAT": str(privat),
            "ABENTEUER_PRIVAT": str(privat / "spiel"),
            "CHROMIUM_PFAD": os.environ.get("CHROMIUM_PFAD", CHROMIUM),
            "PLAYWRIGHT_NUR_CHROMIUM": "1",
        }

    def schritt(self, schritt: Schritt) -> None:
        """Führt einen Schritt aus und merkt sich das Ergebnis."""
        if schritt.name in self.gruen:
            print(f"  {schritt.name}: schon grün", flush=True)
            return
        gut, minuten = laufe(schritt, self.umgebung)
        (self.gruen if gut else self.rot).append(schritt.name)
        self.datei.write_text(json.dumps({"kennung": self.kennung, "gruen": self.gruen}))
        zeichen = "grün" if gut else f"ROT, siehe {ZIEL / schritt.name}.log"
        print(f"  {schritt.name}: {zeichen} ({minuten:.1f} min)", flush=True)

    def stufe(self, stufe: Stufe) -> None:
        """Führt eine Stufe aus, höchstens ``zugleich`` Schritte nebeneinander."""
        print(stufe.name, flush=True)
        if stufe.braucht_bau and BAU.name not in self.gruen + self.rot:
            self.schritt(BAU)  # sonst liefe ein alter Bau mit (``--ab browser-a``)
        if stufe.braucht_bau and BAU.name in self.rot:
            print("  übersprungen: Der Bau ist rot.", flush=True)
            self.rot.append(stufe.name)
            return
        with ThreadPoolExecutor(max_workers=stufe.zugleich) as becken:
            list(becken.map(self.schritt, stufe.schritte))


def ausschnitt(alle: list[Stufe], ab: str | None, bis: str | None, nur: list[str]) -> list[Stufe]:
    """Die gewünschten Stufen; ``nur`` nennt Stufen oder einzelne Schritte."""
    namen = [s.name for s in alle]
    for name in filter(None, (ab, bis)):
        if name not in namen:
            sys.exit(f"Unbekannte Stufe: {name} (es gibt {', '.join(namen)})")
    bekannt = {*namen, *(x.name for s in alle for x in s.schritte)}
    if fremd := [n for n in nur if n not in bekannt]:
        sys.exit(f"Unbekannt: {', '.join(fremd)} (Stufen und Schritte zeigt --liste)")
    teil = alle[namen.index(ab) if ab else 0 : namen.index(bis) + 1 if bis else None]
    if not nur:
        return teil
    gewaehlt = []
    for s in teil:
        schritte = s.schritte if s.name in nur else tuple(x for x in s.schritte if x.name in nur)
        if schritte:
            gewaehlt.append(Stufe(s.name, schritte, s.zugleich, s.braucht_bau))
    if not gewaehlt:
        sys.exit("Nichts zu prüfen: --nur liegt außerhalb von --ab und --bis.")
    return gewaehlt


def main(argumente: list[str]) -> int:
    """Liest die Angaben, führt die Stufen aus, nennt am Ende, was rot ist."""
    leser = argparse.ArgumentParser(description="Vollprüflauf vor einer Version")
    leser.add_argument("privat", type=Path)
    leser.add_argument("--ab")
    leser.add_argument("--bis")
    leser.add_argument("--nur", default="")
    leser.add_argument("--weiter", action="store_true")
    leser.add_argument("--basis")
    leser.add_argument("--gewollt")
    leser.add_argument("--liste", action="store_true")
    wahl = leser.parse_args(argumente)
    privat = wahl.privat.resolve()
    nur = [n for n in wahl.nur.split(",") if n]
    gewaehlt = ausschnitt(stufen(privat, wahl.basis, wahl.gewollt), wahl.ab, wahl.bis, nur)
    if wahl.liste:
        for s in gewaehlt:
            print(f"{s.name} ({s.zugleich} zugleich): {', '.join(x.name for x in s.schritte)}")
        return 0
    ZIEL.mkdir(parents=True, exist_ok=True)
    lauf = Lauf(privat, wahl.weiter)
    beginn = time.monotonic()
    for s in gewaehlt:
        lauf.stufe(s)
    minuten = (time.monotonic() - beginn) / MINUTE
    print(f"{'Alles grün' if not lauf.rot else 'ROT: ' + ', '.join(lauf.rot)} nach {minuten:.0f} Minuten")
    return 1 if lauf.rot else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
