"""Silicon Bay: das einprägsame Stadtthema in G-lydisch, seine Fassungen und das Kampfthema von Akt 3.

Seit 15.12.2026 (Akt 3 mit eigenem Klang, Klangplan A0.16) stehen die Ortsfassungen in
akt3_bucht.py; hier bleiben die Köpfe (Zitate in Akt 4) und die Musik der Figuren.

Warum: Silicon Bay ist schön und ohne Atem (Klangplan 3A1); die ♯4 (Cis) ist der Konzernton und
zugleich der fremde Ton in Ambroses Kopf (A1). Seit der Umstellung auf A0 (Etappe Akt 3, 22.11.2026)
hat die Stadt einen Kopf zum Mitsummen:

- Kopf (2 Takte): H D Cis D | A' G D. Die Melodie kreist einmal um die ♯4 (Wechselnote unter der
  Quinte), springt dann eine Quinte hinauf und fällt zurück. Gleichmäßige Viertel, keine Pause:
  ohne Atem.
- Form A A' B A' offen. Der B-Teil steigt seit 10.12.2026 über II und V hell auf (Wunsch des
  Autors: „noch zu melancholisch“); am Tag singt das Vibraphon durch, Bass und Schellen federn. Drei
  Spuren: grund (Orgelfläche, die liegende ♯4 oben, gefilterte Achtel), melodie, zusatz (Glasharfe
  als Farbe).
- Das Kampfthema von Akt 3 ist derselbe Kopf in Achteln geschärft, über einer Klavierfigur in
  Sechzehnteln (Clubkampf gegen Dr. Lin, 132); kein Schlagzeug, die Figur treibt. Der Clubkampf in
  Desert Springs steigert es mit der reinen 4 (akt3_desert.py).

Ersatz: Synthesizerflächen spielt die Zugriegelorgel (``hammond``), die gefilterten Achtel das
Digitalpiano leise, die Lead-Stimme das Vibraphon (die freien Bibliotheken haben keinen Synthesizer).
"""

from pipeline.abenteuer.ton.satzplan import Satz, Teil

TONART = "G"
OBEN = 1
AKT = 3

KOPF = "3:1 5:1 #4:1 5:1 | 2':2 1':1 5:1"
A = Teil("Imaj7 | II | Imaj7 | II", f"{KOPF} | 3:1 5:1 #4:1 2:1 | 3:3 2:1")
# Die Fassungen der Stadt stehen seit 15.12.2026 in akt3_bucht.py (Klangplan A0.16).
STUECKE: tuple[Satz, ...] = ()
