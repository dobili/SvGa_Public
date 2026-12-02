"""Felswand mit Plastik: Abbruchkante, Pfeiler, Klüfte und Licht von oben links (braucht Pillow).

Warum: Befund des Autors (2.12.2026, Zedernpfad, nach dem Umlegen der Felswände): „Geht die
Felswand etwas plastischer? Jetzt ist sie zwar nicht mehr gerade, sieht aber fast so aus wie die
Assets eines Waldweges statt tatsächlicher Felsen.“ Das Felsbild aus ``felstextur`` war ein
gleichmäßiges Flächenmuster ohne Richtung; die Wand las sich wie ein flacher Streifen am Boden.
Felsklippen in Pixel-Rollenspielen (Pokémon, Stardew Valley) lesen sich als Höhe, weil sie
senkrecht gegliedert sind und das Licht eine Richtung hat.

Was dieses Modul je Pixelspalte der Wand malt (von oben nach unten):
1. Abbruchkante: zwei bis drei Zeilen in der hellsten Felsfarbe (die Lippe der Hochfläche), darunter
   ein bis drei Zeilen tiefer Schatten (die Lippe hängt leicht über).
2. Wandfläche aus senkrechten Pfeilern verschiedener Breite: Jeder Pfeiler ist gewölbt, seine
   Westseite heller, seine Ostseite dunkler (Licht von oben links); Pfeiler springen vor oder
   zurück (heller oder dunkler); zwischen ihnen laufen Klüfte; manche Pfeiler haben einen Sims
   (helle Zeile über einer dunklen). Die Helligkeit nimmt nach unten ab. Canyonfels zeigt dazu
   waagrechte Schichten, grauer Fels Moos auf der Lippe.
3. Schräge Abschnitte (``felsbahn``): Steigt die Oberkante nach rechts, schaut die Wand nach Westen
   und ist heller; fällt sie, schaut sie nach Osten und ist dunkler. Harte Enden zeigen ihre
   Seitenfläche (links hell, rechts dunkel).
4. Der Fuß (Geröll, Brocken, Pflanzen, Schlagschatten) kommt aus ``felsfuss``; dieses Modul lässt
   unten die Zeilen frei, die das Geröll verdeckt (die sichtbare Wandhöhe wechselt).

Farben: die Tonleiter der Wandkachel des Bogens (gekaufte Grafik oder eingebaute Gemini-Bögen), auf
höchstens ``STUFEN`` Töne verdichtet, dazu ein Lichtton und ein Schattenton am Rand der Leiter.
Kein Rastern (Dithering): Jedes Pixel bekommt genau eine Stufe.

Rolle im Gesamtbild: ``klippenbild._gewachsener_fels`` ruft ``male`` nach ``felsbahn.ziehe`` und
``felsbahn.fuelle`` (die bleibt als Grund für Pixel außerhalb der Bahn), danach ``felsfuss``.
"""

from functools import cache
from typing import NamedTuple

from PIL import Image

from pipeline.abenteuer.felsfuss import Fuss
from pipeline.abenteuer.klippenfels import getoent, rauschen, streuwert

Farbe = tuple[int, ...]
TAUSEND = 1000
# Höchstens so viele Töne aus der Kachel, dazu Licht- und Schattenton.
STUFEN = 6
# Lichtton und Schattenton am Rand der Leiter (Faktor auf den hellsten bzw. dunkelsten Ton).
LICHT, TIEFE = 1.1, 0.72
# Zwei Töne gelten als gleich, wenn ihre Summe der Farbabstände darunter liegt.
GLEICH = 14
# Lippe der Abbruchkante und Schatten darunter (Pixel, kleinster und größter Wert).
LIPPE, UEBERHANG = (2, 3), (1, 3)
# Wellenlänge, mit der Lippe und Überhang ihre Dicke wechseln (Pixel).
LIPPENWELLE = 7
# Unter zurückspringenden Pfeilern ist der Schatten der Lippe so viel länger (Pixel).
RUECKSPRUNG = 2
# Helligkeit 0 (dunkel) bis 1 (hell): Grundwert der Wand, Abfall von oben nach unten,
# Licht der Westseite eines Pfeilers, Vor- und Rücksprung, Schräge, weiche Flecken.
GRUND, ABFALL, SEITENLICHT, SPRUNG, SCHRAEGE, FLECKEN = 0.66, 0.42, 0.26, 0.13, 0.36, 0.1
# Wellenlänge der Flecken in Pixeln (quer, hoch) und Abstand für die Neigung der Oberkante.
FLECK_X, FLECK_Y, NEIGUNG_ABSTAND = 9, 6, 4
# Seitenfläche an einem harten Ende: Breite in Pixeln, Aufhellung links, Abdunklung rechts.
SEITE, SEITE_HELL, SEITE_DUNKEL = 3, 0.16, 0.24
# Schichtfuge (Canyon): Abdunklung.
SCHICHT_DUNKEL = 0.15
# Blöcke eines Pfeilers: Neigung der Fuge über die Pfeilerbreite
# (bis zu so vielen Pixeln), Fuge dunkel, Oberkante des Blocks darunter heller um.
BLOCKNEIGUNG, FUGE_DUNKEL, FUGE_HELL = 2, 0.1, 0.2
# Lichtrand (Westseite) und Schattenrand (Ostseite) eines Pfeilers als Anteil seiner Breite.
RAND_LICHT, RAND_SCHATTEN = 0.22, 0.3
# Pfeilergrenzen wackeln mit der Höhe um bis zu so viele Pixel (Wellenlänge quer, hoch).
WACKEL, WACKEL_X, WACKEL_Y = 2, 6, 9
# Moos auf der Lippe (grauer Fels): Anteil der Spalten in Tausendsteln und Farben dunkel, hell.
# Lange Klüfte reißen ab: sichtbar, wo das Rauschen über dieser Schwelle liegt.
KLUFT_OFFEN = 0.38
# Moos auf Simsen: Wellenlänge (Pixel) und Schwelle des Rauschens.
MOOS_WELLE, MOOS_SIMS = 4, 0.5
MOOS_ANTEIL, MOOS = 420, ((90, 122, 58, 255), (112, 142, 70, 255))


class Form(NamedTuple):
    """Gliederung einer Gesteinsart: Pfeilerbreite und Blockhöhe (kleinste, größte, Pixel),
    Schichthöhe (0 = keine), Klüfte (Tausendstel der Pfeiler), Moos auf der Lippe."""

    pfeiler: tuple[int, int]
    block: tuple[int, int]
    schicht: int
    kluft: int
    moos: bool


FORMEN = {
    # Brauner Sandstein (LimeZus Erdklippe, Zedernpfad): Pfeiler aus hohen Blöcken, einige Klüfte.
    "erde": Form((7, 16), (7, 19), 0, 380, False),
    # Roter Sandstein (Wüste): schmalere, gerissene Pfeiler.
    "rot": Form((6, 14), (6, 16), 0, 420, False),
    # Canyonwand: breite Pfeiler aus flachen Lagen, waagrechte Schichten.
    "canyon": Form((9, 18), (5, 10), 7, 300, False),
    # Grauer Fels mit Moos (Stadtpark, Bergstadt).
    "grau": Form((7, 15), (7, 17), 0, 380, True),
    # Granit: breite, hohe Quader, senkrechte Fugen.
    "granit": Form((10, 20), (12, 26), 0, 520, False),
}


class Pfeiler(NamedTuple):
    """Ein Pixel quer durch einen Pfeiler: Lage darin (0 links bis 1 rechts), Nummer, Sprung
    (−1 zurück, 0, 1 vor), Kluft (nur im ersten Pixel eines Pfeilers mit Kluft)."""

    lage: float
    nummer: int
    sprung: int
    kluft: bool


@cache
def pfeilerplan(breite: int, saat: str, art: str) -> tuple[Pfeiler, ...]:
    """Je Pixelspalte des Bilds der Pfeiler, in dem sie liegt (über die ganze Karte fest).

    Beispiel: „granit“ → Pfeiler von 8 bis 16 Pixeln Breite, fast alle mit Fuge am linken Rand.
    """
    form, plan, a, nummer = FORMEN[art], [], 0, 0
    while a < breite:
        w = streuwert(saat, "pfeiler", nummer)
        weite = form.pfeiler[0] + w % (form.pfeiler[1] - form.pfeiler[0] + 1)
        sprung = (w // 100 % 3) - 1
        kluft = w // 1000 % TAUSEND < form.kluft
        for i in range(weite):
            plan.append(Pfeiler((i + 0.5) / weite, nummer, sprung, kluft and i == 0))
        a, nummer = a + weite, nummer + 1
    return tuple(plan[:breite])


def rampe(leiter: tuple[Farbe, ...], umriss: Farbe) -> tuple[Farbe, ...]:
    """Die Tonleiter verdichtet, ohne Grüntöne, mit Schatten- und Lichtton (dunkel nach hell).

    Eingaben: Tonleiter der Wandkachel (``felstextur.tonleiter``), Umrissfarbe. Beispiel:
    Canyonbogen mit 17 Tönen → 6 Töne in gleichen Abständen, dazu Tiefe und Licht.
    Sonderfall: leere Leiter → Grautöne um den Umriss.
    """
    toene = [f for f in leiter if not (f[1] > f[0] + 8 and f[1] > f[2] + 8)] or [getoent(umriss, 2.0)]
    if len(toene) > STUFEN:
        toene = [toene[round(i * (len(toene) - 1) / (STUFEN - 1))] for i in range(STUFEN)]
    eigen: list[Farbe] = []
    for f in toene:
        if not eigen or sum(abs(a - b) for a, b in zip(f[:3], eigen[-1][:3], strict=False)) >= GLEICH:
            eigen.append(f)
    return (getoent(eigen[0], TIEFE), *eigen, getoent(eigen[-1], LICHT))


def ton(leiter: tuple[Farbe, ...], wert: float) -> Farbe:
    """Die Farbe der Leiter zu einer Helligkeit zwischen 0 und 1 (ohne Rastern)."""
    return leiter[max(0, min(len(leiter) - 1, round(wert * (len(leiter) - 1))))]


class Wandspalte(NamedTuple):
    """Eine Pixelspalte der Wand: x, oberste und unterste Wandzeile, Neigung der Oberkante (positiv:
    fällt nach rechts), Seite an einem harten Ende (−1 links, 1 rechts, 0 keine)."""

    a: int
    oben: int
    unten: int
    neigung: float
    seite: int


def wandspalten(maske: Image.Image, liste: list) -> list[Wandspalte]:
    """Die zusammenhängenden Wandstücke jeder Pixelspalte der Bahn (eine Spalte kann zwei haben).

    Eingaben: Wandmaske nach ``felsbahn.ziehe``, Liste aus ``felsbahn.bahnspalten``.
    """
    wand, stuecke = maske.load(), []
    for sp, links, rechts in liste:
        von, bis = (
            max(0, sp.oben + min(0, sp.schub_oben)),
            min(maske.height, sp.unten + max(0, sp.schub_unten)),
        )
        y = von
        while y < bis:
            if not wand[sp.a, y]:
                y += 1
                continue
            start = y
            while y < bis and wand[sp.a, y]:
                y += 1
            seite = -1 if links and not rechts else 1 if rechts and not links else 0
            stuecke.append((sp.a, start, y - 1, seite))
    oberkante = {}
    for a, o, _, _ in stuecke:
        oberkante.setdefault(a, o)
    ergebnis = []
    for a, o, u, seite in stuecke:
        vor = oberkante.get(a - NEIGUNG_ABSTAND, o)
        nach = oberkante.get(a + NEIGUNG_ABSTAND, o)
        ergebnis.append(Wandspalte(a, o, u, (nach - vor) / (2 * NEIGUNG_ABSTAND), seite))
    return _mit_seiten(ergebnis)


def _mit_seiten(stuecke: list[Wandspalte]) -> list[Wandspalte]:
    """Die Seitenfläche eines harten Endes ist ``SEITE`` Pixel breit (nicht nur die letzte Spalte)."""
    enden = {(s.a, s.seite) for s in stuecke if s.seite}
    ergebnis = []
    for s in stuecke:
        seite = s.seite
        for d in range(1, SEITE):
            if (s.a - d, -1) in enden:
                seite = -1
            if (s.a + d, 1) in enden:
                seite = 1
        ergebnis.append(s._replace(seite=seite))
    return ergebnis


def _block(saat: str, p: Pfeiler, tiefe: int, block: tuple[int, int]) -> tuple[int, int]:
    """Block eines Pfeilers an der Tiefe (Pixel unter der Lippe): Nummer und Lage zur Fuge
    (1: unterste Zeile des Blocks, −1: oberste Zeile des nächsten, 0 sonst)."""
    unten, k, letzte = 0, 0, 0
    while True:
        w = streuwert(saat, "block", p.nummer, k)
        hoehe = block[0] + w % (block[1] - block[0] + 1)
        neigung = (w // 100 % (2 * BLOCKNEIGUNG + 1) - BLOCKNEIGUNG) * (p.lage - 0.5)
        unten += hoehe
        fuge = unten + round(neigung)
        if tiefe < fuge:
            return k, 1 if tiefe == fuge - 1 else -1 if k and tiefe == letzte else 0
        letzte, k = fuge, k + 1


def _helligkeit(s: Wandspalte, y: int, koerper: tuple[int, int], p: Pfeiler, saat: str, form: Form) -> float:
    """Helligkeit eines Pixels der Wandfläche (siehe Dateikopf, Punkt 2 und 3)."""
    oben, unten = koerper
    tiefe = (y - oben) / max(1, unten - oben)
    nummer, fuge = _block(saat, p, y - oben, form.block)
    if fuge > 0:
        return FUGE_DUNKEL
    stufe = 1 if p.lage < RAND_LICHT else -1 if p.lage > 1 - RAND_SCHATTEN else 0
    blockton = streuwert(saat, "blockton", p.nummer, nummer) % 3 - 1
    wert = GRUND - ABFALL * tiefe + SEITENLICHT * stufe + SPRUNG * (p.sprung + blockton)
    wert += FUGE_HELL if fuge < 0 else 0
    wert -= SCHRAEGE * max(-0.5, min(0.5, s.neigung))
    wert += (rauschen(saat + "fleck", s.a / FLECK_X, y / FLECK_Y) - 0.5) * 2 * FLECKEN
    if s.seite:
        wert += SEITE_HELL if s.seite < 0 else -SEITE_DUNKEL
    if form.schicht and (y - oben + streuwert(saat, p.nummer) % 3) % form.schicht == 0:
        wert -= SCHICHT_DUNKEL
    return wert


def _male_spalte(px, s: Wandspalte, fuss: Fuss, pfeiler: tuple, leiter: tuple, saat: str, form: Form) -> None:
    """Eine Wandspalte von der Lippe bis über das Geröll."""
    p = pfeiler[s.a]
    lippe = LIPPE[0] + round(rauschen(saat + "lippe", s.a / LIPPENWELLE, 0.5) * (LIPPE[1] - LIPPE[0]))
    ueberhang = UEBERHANG[0] + round(
        rauschen(saat + "ueberhang", s.a / LIPPENWELLE, 0.5) * (UEBERHANG[1] - UEBERHANG[0])
    )
    ueberhang += RUECKSPRUNG if p.sprung < 0 else 0
    sichtbar_unten = s.unten - fuss.deckung
    koerper = (s.oben + lippe + ueberhang, sichtbar_unten)
    moos = form.moos and rauschen(saat + "moos", s.a / 6, 0.5) * TAUSEND < MOOS_ANTEIL
    for y in range(s.oben, sichtbar_unten + 1):
        tiefe = y - s.oben
        if tiefe < lippe:
            farbe = (
                MOOS[tiefe % 2]
                if moos and tiefe < 2
                else ton(leiter, 1.0 if tiefe == 0 or p.lage < 0.6 else 0.85)
            )
        elif tiefe < lippe + ueberhang:
            farbe = leiter[0] if tiefe == lippe else leiter[1]
        elif y == sichtbar_unten:
            farbe = leiter[0]  # Berührungslinie über dem Geröll
        elif p.kluft and y < sichtbar_unten - 1 and rauschen(saat + "kluft", p.nummer, y / 7) > KLUFT_OFFEN:
            farbe = leiter[0]
        else:
            versatz = round((rauschen(saat + "wackel", s.a / WACKEL_X, y / WACKEL_Y) - 0.5) * 2 * WACKEL)
            q = pfeiler[max(0, min(len(pfeiler) - 1, s.a + versatz))]
            farbe = _moos(s.a, y, koerper[0], q, saat, form) or ton(
                leiter, _helligkeit(s, y, koerper, q, saat, form)
            )
        px[s.a, y] = farbe


def _moos(a: int, y: int, oben: int, p: Pfeiler, saat: str, form: Form) -> Farbe | None:
    """Moos auf den Simsen (Oberkante eines Blocks) bei grauem Fels, sonst None."""
    if not form.moos or _block(saat, p, y - oben, form.block)[1] >= 0:
        return None
    if rauschen(saat + "moossims", a / MOOS_WELLE, y / MOOS_WELLE) < MOOS_SIMS:
        return None
    return MOOS[streuwert(saat, "moosfarbe", a // 2) % 2]


def male(
    schicht: Image.Image, stuecke: list[Wandspalte], plan: dict, leiter: tuple, saat: str, art: str
) -> None:
    """Die Wandflächen der Bahn plastisch malen (ändert ``schicht``).

    Eingaben: Wandschicht, Wandstücke (``wandspalten``), Fußplan (``felsfuss.fussplan``), Leiter
    (``rampe``), Saat (Kartenname), Gesteinsart (``FORMEN``). Beispiel (Zedernpfad): brauner
    Sandstein mit heller Lippe, Pfeilern und Klüften, unten Geröll aus Nadelstreu und Steinen.
    """
    form, px = FORMEN.get(art, FORMEN["erde"]), schicht.load()
    pfeiler = pfeilerplan(schicht.width, saat, art)
    for s in stuecke:
        _male_spalte(px, s, plan[(s.a, s.unten)], pfeiler, leiter, saat, form)
