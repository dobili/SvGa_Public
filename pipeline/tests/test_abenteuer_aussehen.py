"""Dauertest der Prüfung aussehen.py: Was der Text einer Person anzieht, zeigt auch ihr Bild.

Warum: Befund von S3 (23.12.2026): 37 Personen sahen im Text anders aus als in Porträt und Figur.
Abhängigkeiten: pipeline/abenteuer/aussehen.py, aussehen.json, pytest.
"""

from pathlib import Path

from pipeline.abenteuer import aussehen as a

# Stand 23.12.2026: gemeldet, die Texte folgen; nur senken.
OBERGRENZE_OFFEN = 0


def test_keine_neuen_funde():
    assert [a.zeile_fuer(f) for f in a.offene(a.funde())] == []


def test_keine_veralteten_eintraege_und_offen_wird_kuerzer():
    assert a.veraltete(a.funde()) == [], "Text geändert: Eintrag löschen"
    assert len(a.OFFEN) <= OBERGRENZE_OFFEN


def test_jedes_merkmal_ist_bekannt():
    for person, eintrag in a.lade_aussehen().items():
        genannt = {*eintrag.get("passt", []), *eintrag.get("traegt", [])}
        assert eintrag["beschreibung"] and genannt <= set(a.MERKMALE), person


def test_merkmale_im_satz():
    assert a.merkmale_im_satz("Ein Mann mit Strohhut sieht auf deine Jacke.") == ["strohhut"]
    assert a.merkmale_im_satz("Sie trägt eine Strickjacke.") == ["strickjacke"]
    assert a.merkmale_im_satz("„Schöne Mütze“, sagt er.") == []
    assert a.merkmale_im_satz("Die Vorhut schläft in der Bibliothek.") == []


def test_person_am_knoten():
    knoten = {"bayou.theron": "theron", "bayou.theron_boot": "boot"}
    assert a.person_am_knoten(knoten, "bayou.theron_unterwegs") == "theron"
    assert a.person_am_knoten(knoten, "bayou.sperre") is None


def test_neuer_widerspruch_faellt_auf(tmp_path: Path):
    """Ein Satz mit einem Merkmal, das das Bild nicht zeigt, ist ein Fund, je Ink-Fassung einmal."""
    (tmp_path / "dialoge" / "de").mkdir(parents=True)
    (tmp_path / "texte").mkdir()
    (tmp_path / "texte" / "de.json").write_text('{"figur.juno.name": "Juno"}', encoding="utf-8")
    (tmp_path / "orte.json").write_text(
        '{"orte": [{"figuren": [{"sprite": "figuren/juno.png", '
        '"name": "figur.juno.name", "dialog": "x.juno"}]}]}',
        encoding="utf-8",
    )
    (tmp_path / "aussehen.json").write_text(
        '{"personen": {"juno": {"beschreibung": "gelbe Jacke", "passt": ["jacke"], "traegt": ["rucksack"]}}}',
        encoding="utf-8",
    )
    (tmp_path / "dialoge" / "de" / "x.ink").write_text(
        "=== juno ===\n"
        "{da:Ein Mädchen mit Zöpfen|Juno} zieht die Jacke an. #sprecher:erzaehler\n"
        "Juno hat den Rucksack auf und sieht auf deine Mütze. #sprecher:erzaehler\n",
        encoding="utf-8",
    )
    assert [f.schluessel for f in a.funde(tmp_path)] == ["juno:zoepfe:x.juno"]


def test_englisch_kennt_dieselben_merkmale():
    assert set(a.MERKMALE_ENGLISCH) == set(a.MERKMALE)


def test_merkmale_im_englischen_satz():
    def merkmale(satz: str) -> list[str]:
        return a.merkmale_im_satz(satz, "en")

    assert merkmale("A man in a straw hat looks at your jacket.") == ["strohhut"]
    assert merkmale("A girl with red pigtails and a knitted hat.") == ["muetze", "zoepfe"]
    assert merkmale("A young woman with a hard hat waves.") == ["helm"]
    assert merkmale("Buck slams the hood, then it would be a tie.") == []
    assert merkmale("“Nice cap,” he says.") == []


def test_person_im_schluessel():
    assert a.person_im_schluessel({"big-joe"}, "tisch.figur.bigJoe.sieg.1") == "big-joe"
    assert a.person_im_schluessel({"big-joe"}, "ort.mapleFalls.name") is None


def test_englischer_dialog_und_spieltext_fallen_auf(tmp_path: Path):
    """Der Widerspruch steht nur im englischen Dialog oder nur im Spieltext: beides ist ein Fund."""
    (tmp_path / "dialoge" / "en").mkdir(parents=True)
    (tmp_path / "texte").mkdir()
    (tmp_path / "texte" / "de.json").write_text(
        '{"figur.juno.name": "Juno", "moment.juno.froh": "Sie rückt die Mütze zurecht."}', encoding="utf-8"
    )
    (tmp_path / "texte" / "en.json").write_text('{"figur.juno.name": "Juno"}', encoding="utf-8")
    (tmp_path / "orte.json").write_text(
        '{"orte": [{"figuren": [{"sprite": "figuren/juno.png", '
        '"name": "figur.juno.name", "dialog": "x.juno"}]}]}',
        encoding="utf-8",
    )
    (tmp_path / "aussehen.json").write_text(
        '{"personen": {"juno": {"beschreibung": "gelbe Jacke", "passt": ["jacke"]}}}', encoding="utf-8"
    )
    (tmp_path / "dialoge" / "en" / "x.ink").write_text(
        "=== juno ===\nA girl with braids zips up her jacket. #sprecher:erzaehler\n", encoding="utf-8"
    )
    assert [f.schluessel for f in a.funde(tmp_path)] == [
        "juno:muetze:texte.moment.juno.froh",
        "juno:zoepfe:x.juno",
    ]
