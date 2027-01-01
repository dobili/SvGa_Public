"""Figuren, die in einer Kartenfassung fehlen, obwohl sie in der Grundfassung stehen.

Warum: Spieltest ohne den Autor (7.12.2026, Regel: MENSCHLICHES_AUGE X16). Der Lauf
anwesenheit-lauf.cjs fand vier Stellen, an denen eine Figur spricht, die auf der gerade gültigen
Kartenfassung fehlt: Mama an der Haltestelle von Ironwood (Fassung „vermietet“), Mr. Pruitt vor der
offenen Goldmine, Coach Delgado in Crossroads nach dem Gatterschlüssel. Ursache jedes Mal: Eine
Fassung (``zustaende`` in orte.json) wurde aus einer älteren Szene gebaut und die Figur später nur
der Grundszene hinzugefügt. Die App zeigt eine Figur nur, wenn sie auf der gültigen Fassung steht
und ihre Bedingung gilt (oberwelt/kartenfassung.ts).

Befund: Eine Figur der Grundfassung fehlt in einer Fassung. Ob ihre Bedingung mit der Bedingung
der Fassung je zugleich gilt, entscheidet diese Prüfung nicht (das hängt am Spielverlauf); deshalb
steht jede gewollte Lücke in GEPRUEFT mit Grund. Neue Lücken zeigen sich so beim Bau einer Fassung.

Aufruf: ``python -m pipeline.abenteuer.fassungsfiguren`` (druckt die Befunde, letzte Zeile
„N Befunde“; Rückgabe 1 bei Befunden). Dauertest: pipeline/tests/test_abenteuer_fassungsfiguren.py.
"""

import json
import sys
from pathlib import Path

INHALTE = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer"

_NACH_NACHT = (
    "Bedingung verlangt „nicht nachtImLesesaal“ oder „nicht teamAngekommen“;"
    " das Team kommt erst nach der Nacht im Lesesaal"
)
_DANACH = "Nach der Meisterschaft sind Turnier und Gäste abgereist (Fassung ab dem Epilog, 28.12.2026)"
_ARENA_AUSSEN = """bigJoe boateng coachDelgado dot lin lou mira odile okafor remy slick tomas ward""".split()
_ARENA_HALLE = """bigJoeHalle grahamHale juno mama miraHalle slickHalle tamsinHalle wardHalle
    spielerA spielerB spielerC spielerD spielerE spielerF spielerG
    victorTisch victorFanshop""".split()
_KAUF = "Bedingung „nicht kaufGesehen“: Die Szene vor dem Kauf ist vorbei"

# (Karte, Bedingung der Fassung, Figur) → Grund, warum die Figur dort fehlen darf.
GEPRUEFT = {
    **{
        ("capitalArena.aussen", "epilogHinauf", name): _DANACH
        for name in (*(f"{n}Treppe" for n in _ARENA_AUSSEN), "grahamAbschied", "victorAbschied")
    },
    **{("capitalArena.halle", "epilogHinauf", name): _DANACH for name in _ARENA_HALLE},
    **{
        ("riverton.pavillon", 'nicht ausgangCapitalArenaFinale == ""', name): (
            "Slick und Ray sind im Trainingszentrum, das Fest am Montag ist lange vorbei"
        )
        for name in ("albescuPavillon", "harlanPavillon", "popsPavillon", "ray", "slick")
    },
    **{
        ("wegMapleCedar.landstrasse", fassung, "odette"): (
            "Odette sitzt nur bei geöffnetem Flohmarkt (nadelMapleFalls >= 1); die leeren Fassungen "
            "gelten bei nadelMapleFalls < 1 (Spieltest 8.12.2026, Figur neu)"
        )
        for fassung in ("nadelMapleFalls < 1", "wegMapleCedarTafelBestanden und nadelMapleFalls < 1")
    },
    ("desertSprings.aussen", "highwayAufbruchGesehen und nicht abschiedGesehen", "mamaZug"): (
        "Mama kommt nur bis endeAkt3Gesehen mit dem Zug; die Sommerfassung folgt erst nach dem Highway"
    ),
    **{
        ("riverton.pavillon", bedingung, name): (
            "Zuschauer des Clubkampfs: Die Montags- und die Perfect-Move-Fassung kommen erst danach"
        )
        for bedingung in ("rivertonMontagGesehen", "slickAbschiedGesehen")
        for name in ("popsPavillon", "harlanPavillon", "albescuPavillon")
    },
    ("cedarCreek.aussen", "teamAngekommen und nicht endeAkt1Gesehen", "coachCedar"): _NACH_NACHT,
    ("cedarCreek.aussen", "teamAngekommen und nicht endeAkt1Gesehen", "samCedar"): _NACH_NACHT,
    ("cedarCreek.aussen", "teamAngekommen und nicht endeAkt1Gesehen", "dexSteg"): _NACH_NACHT,
    ("cedarCreek.aussen", "teamAngekommen und nicht endeAkt1Gesehen", "maeSteg"): _NACH_NACHT,
    ("cedarCreek.aussen", "teamAngekommen und nicht endeAkt1Gesehen", "okaforSteg"): _NACH_NACHT,
    **{
        ("cedarCreek.bibliothek", "nachtImLesesaal und nicht teamAngekommen", name): (
            "Nacht im Lesesaal: Die Kinder sind zu Hause (Mae spricht dort nicht mehr, Befund 7.12.2026)"
        )
        for name in ("dex", "jonahDrinnen", "mae", "zwillingeDrinnen")
    },
    **{
        (
            "cedarCreek.bibliothek",
            "teamAngekommen und nicht endeAkt1Gesehen und nadelCedarCreek > 0 und "
            "clubkampfCedarCreekBesprochen > 0",
            name,
        ): "Nach dem Auswärtsspiel spielen die Zwillinge wieder draußen (wenn: nadelCedarCreek == 0)"
        for name in ("jonahDrinnen", "zwillingeDrinnen")
    },
    ("cedarCreek.archiv", "archivGeordnet", "okaforArchiv"): "Bedingung „nicht archivGeordnet“",
    (
        "riverton.pavillon",
        "slickAbschiedGesehen",
        "slick",
    ): "Slick und Ray ziehen nach dem Abschied ins Trainingszentrum",
    (
        "riverton.pavillon",
        "slickAbschiedGesehen",
        "ray",
    ): "Slick und Ray ziehen nach dem Abschied ins Trainingszentrum",
    (
        "riverton.pavillon",
        "rivertonMontagGesehen",
        "ray",
    ): "Am Montag ist nur Slick im Pavillon (Spieltest P6 Akt 2); Ray spielt danach auf der Treppe",
    **{
        ("riverton.aussen", fassung, "eli"): (
            "Eli am Bildschirmtisch nur bis nadelIronwood; danach sitzt er bei der Brücke (eliBruecke, "
            "eliHolztisch, 24.12.2026)"
        )
        for fassung in (
            "slickAbschiedGesehen und nadelIronwood >= 1",
            "slickAbschiedGesehen und nadelDesertSprings >= 1",
            'nicht ausgangCapitalArenaFinale == ""',
        )
    },
    ("riverton.schuppen", "fahrradErhalten", "albescuSchuppen"): "Bedingung „nicht fahrradErhalten“",
    **{
        ("ironwood.aussen", "kaufGesehen", name): _KAUF
        for name in ("bigJoeKauf", "hankKauf", "mamaKauf", "priyaKauf")
    },
    **{
        ("ironwood.aussen", "endeAkt3Gesehen", name): _KAUF
        for name in ("bigJoeKauf", "hankKauf", "mamaKauf", "priyaKauf")
    },
    (
        "ironwood.aussen",
        "endeAkt3Gesehen",
        "mamaBus",
    ): "Bedingung „nicht abfahrtSiliconGesehen“; Akt 3 endet nach der Abfahrt",
    ("hochebene.schule", "nicht annekSchachGelernt", "kiraSchule"): "Bedingung verlangt annekSchachGelernt",
    (
        "ghostTown.aussen",
        "goldmineOffen",
        "victorBus",
    ): "Bedingung „nicht grabGesehen“; die Mine öffnet erst nach dem Grab",
}


def figuren_der_karte(datei: str) -> set[str]:
    """Namen der Figurenobjekte einer gebauten Karte.

    Beispiel: karten/crossroads-aussen.json → {"coach", …}.
    """
    karte = json.loads((INHALTE / datei).read_text(encoding="utf-8"))
    return {
        o["name"] for ebene in karte["layers"] for o in ebene.get("objects", []) if o.get("type") == "figur"
    }


def luecken(orte: list[dict]) -> list[tuple[str, str, str]]:
    """Alle (Karte, Bedingung der Fassung, Figur), bei denen die Figur der Grundfassung fehlt."""
    funde = []
    for ort in orte:
        for karte in ort.get("karten", []):
            if not isinstance(karte, dict) or not karte.get("zustaende"):
                continue
            grund = figuren_der_karte(karte["datei"])
            for bedingung, datei in karte["zustaende"].items():
                for name in sorted(grund - figuren_der_karte(datei)):
                    funde.append((karte["kennung"], bedingung, name))
    return funde


def pruefe() -> list[str]:
    """Befunde als Sätze; leere Liste, wenn jede Lücke begründet ist.

    Veraltete Einträge in GEPRUEFT zählen mit.
    """
    daten = json.loads((INHALTE / "orte.json").read_text(encoding="utf-8"))
    orte = daten["orte"] if isinstance(daten, dict) else daten
    gefunden = luecken(orte)
    befunde = [
        f"{karte}: {name} fehlt in der Fassung „{bedingung}“"
        " (in die Szene der Fassung setzen oder in GEPRUEFT begründen)"
        for karte, bedingung, name in gefunden
        if (karte, bedingung, name) not in GEPRUEFT
    ]
    befunde += [f"GEPRUEFT veraltet: {eintrag}" for eintrag in GEPRUEFT if eintrag not in set(gefunden)]
    return befunde


def main() -> int:
    befunde = pruefe()
    for befund in befunde:
        print(befund)
    print(f"{len(befunde)} Befunde")
    return 1 if befunde else 0


if __name__ == "__main__":
    sys.exit(main())
