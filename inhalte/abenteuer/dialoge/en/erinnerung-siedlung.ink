// Erinnerung: Die letzte Kerze, 1866 (Akt 4, Szene 99 der Story-Bibel; Roman Kapitel 57; Ort
// erinnerungSiedlung, Sepia, Ambrose als Held). Das Zimmer über dem Laden mit der Rosentapete,
// Gideon der Schmied, eine Kerze, das Brett.
//
// Ambrose schreibt die letzten vier Züge der Fernpartie (37. Txd7 bis 40. Kxg3, Bibel Abschnitt 35)
// in den Brief. Weil die Fernpartie nicht in der Klassikersammlung steht, rät der Held die Züge als
// Wahl im Dialog; jeder falsche Tipp wird freundlich berichtigt. Keine Einzelheiten zum Sterben: die
// Kerze geht aus, Szenenwechsel (Stilregel 5.3).
// Einstiege wie in orte.json: postreiter, kerze, rueckkehr.
//
// Variablen: kerzeGesehen (für ghost-town-saloon.ink) und die Zählung setzt diese Datei.

VAR rivalin = false
VAR rivale = "Victor"
VAR rv_er = "er"
VAR rv_Er = "Er"
VAR rv_ihn = "ihn"
VAR rv_Ihn = "Ihn"
VAR rv_ihm = "ihm"
VAR rv_Ihm = "Ihm"
VAR rv_sein = "sein"
VAR rv_Sein = "Sein"
VAR kerzeGesehen = false
VAR kerzeRichtig = 0

// Gideon (Figur erinnerungSiedlung.gideon) wartet unsichtbar an der Tür (orte.json: auftritt.wartet),
// tritt mit „In der Tür steht …“ in die Tür in der Südwand (6, 8) und geht mit den Stiefeln auf der
// Treppe wieder hinaus (wenn „nicht kerzeGesehen“; Szenenbeschreibung, Durchsicht 6.12.2026). Der Postreiter
// wartet unten und ist nicht zu sehen.
=== gideon ===
{kerzeGesehen:
    Gideon holds the board on his knees. He doesn't touch the pieces. #sprecher:erzaehler
    -> END
}
-> kerze

// Kapitel 57 (Roman): Erinnerung bei Kerzenlicht (Klangplan S72: nur Kerze, Atem, Feder;
// Ambroses Thema fehlt bis zum Königszug, dann ambrose.1866). {held} rät die vier Züge mit;
// jeder falsche Tipp wird freundlich berichtigt.
=== kerze ===
{kerzeGesehen:
    The candle has burned down. There's no letter on the table anymore. #sprecher:erzaehler
    -> END
}
~ kerzeRichtig = 0
The moonlight turns yellow. It's a candle, burned far down. #sprecher:erzaehler #erinnerung #musik:kerzenton #geraeusch:feder #stelle:held>2,3>liegt
The roses on the wall dance in the flicker. #sprecher:erzaehler
My hands lie on a blanket. They are very thin. #sprecher:ambrose #stimmung:jung
Nothing hurts. The fever has just gone, the way the tide goes out. #sprecher:ambrose #stimmung:jung
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 1): Das Brett steht im Bild auf dem Tischchen hinter dem Stuhl, nicht auf dem Stuhl.
Beside the bed a chair, and behind it a little table with the board. Someone has undone the threads. #sprecher:erzaehler
The pieces stand free. #sprecher:erzaehler
Beside the board, a letter torn open. One line, upright as a fence: “39. … Queen takes g3, check.” #sprecher:erzaehler #bild:zettel_39
So he has moved. His move traveled after me, eleven days through the snow, all the way to a room with roses. #sprecher:ambrose #stimmung:jung #bild:aus
Mister? #sprecher:gideon #stimmung:ueberrascht
In the doorway stands a big man in a leather apron with arms like beams. He carries a bowl as if it were made of glass. #sprecher:erzaehler #gehe:gideon>6,8
Gideon. Set it down. #sprecher:ambrose #stimmung:jung
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 2): Gideon blieb die ganze Erinnerung in der Tür; jetzt kommt er ans Bett (Stuhl und Tischchen daneben).
Sit. Look here. #sprecher:ambrose #stimmung:jung #gehe:gideon>3,5
I'll show you how the game got here. Only the last moves – guess along. #sprecher:ambrose #stimmung:jung
-> zug37

=== zug37 ===
Move 37. His rook stands on d7. #sprecher:ambrose #stimmung:jung
What did I play? #sprecher:ambrose #stimmung:jung
* [37. Rxd7]
    ~ kerzeRichtig = kerzeRichtig + 1
    Yes. The rook goes to the seventh rank and collects everything there. #sprecher:ambrose #stimmung:jung
* [37. Qc4+]
    Then the knight from a5 takes my queen. I played: 37. Rxd7. #sprecher:ambrose #stimmung:jung
* [37. Qxa5]
    The knight is protected. I played: 37. Rxd7. #sprecher:ambrose #stimmung:jung
- His queen drives into my position and takes a pawn. 37… Qxf2. #sprecher:ambrose #stimmung:jung
Crude, greedy, nothing like the man who moves her. #sprecher:erzaehler
-> zug38

=== zug38 ===
Move 38. My queen has to go back to the king. #sprecher:ambrose #stimmung:jung
* [38. Qa3]
    ~ kerzeRichtig = kerzeRichtig + 1
    Yes. A quiet square. #sprecher:ambrose #stimmung:jung
    From a3 she can reach g3. #sprecher:ambrose #stimmung:jung
* [38. Rd8+]
    Then the knight from c6 takes the rook. I played: 38. Qa3. #sprecher:ambrose #stimmung:jung
* [38. Qxc6]
    Too greedy, the knight from a5 takes back. I played: 38. Qa3. #sprecher:ambrose #stimmung:jung
- His knight comes over. 38… Nc4. #sprecher:erzaehler
And now? #sprecher:gideon #stimmung:nachdenklich
-> zug39

=== zug39 ===
Move 39. Now I give check, with the queen. #sprecher:ambrose #stimmung:jung
* [39. Qg3+]
    ~ kerzeRichtig = kerzeRichtig + 1
    Yes. With check. #sprecher:ambrose #stimmung:jung
* [39. Qxa7]
    A pawn, but the knight from c6 takes the queen. I played: 39. Qg3+. #sprecher:ambrose #stimmung:jung
* [39. Rd8+]
    Then the knight from c6 takes the rook. I played: 39. Qg3+. #sprecher:ambrose #stimmung:jung
- Then he'll just take her. #sprecher:gideon #stimmung:nachdenklich
Yes. Then he takes her. #sprecher:ambrose #stimmung:jung
He always trades when he can. I played it anyway, because it was right. #sprecher:ambrose #stimmung:jung
For the first time in my life I didn't want to win before it was time. #sprecher:ambrose #stimmung:jung
On the board his queen stands next to my king. 39… Qxg3+. #sprecher:erzaehler
-> zug40

=== zug40 ===
And then? #sprecher:gideon #stimmung:nachdenklich
Move 40. My last. #sprecher:ambrose #stimmung:jung #pause
* [40. Kxg3]
    ~ kerzeRichtig = kerzeRichtig + 1
    The king takes back. #sprecher:ambrose #stimmung:jung
* [40. Kh1]
    The king into the corner? No, he takes back: 40. Kxg3. #sprecher:ambrose #stimmung:jung
* [40. Kg1]
    Then the queen stays where she is. The king takes back: 40. Kxg3. #sprecher:ambrose #stimmung:jung
- The king? But he doesn't take anything. #sprecher:gideon #stimmung:ueberrascht
He hides. #sprecher:gideon #stimmung:ueberrascht
That's what I always thought too. #sprecher:ambrose #stimmung:jung
He's heavy, weighted with lead underneath, the cross on his crown a little crooked. One step forward, out of the corner, into the open. #sprecher:erzaehler #musik:ambrose.1866
A small move. The only one there was. #sprecher:ambrose #stimmung:jung
Any child would have found it. #sprecher:ambrose #stimmung:jung
-> letzter_brief

=== letzter_brief ===
Gideon holds the sheet. The pen scratches. #sprecher:erzaehler
Twice I have to stop. #sprecher:ambrose #stimmung:jung
“40. King takes g3.” #sprecher:erzaehler #pause
Below it I wanted to write that I had forgiven him. Somewhere around move twenty, without noticing. #sprecher:ambrose #stimmung:jung
The hand won't do it anymore. #sprecher:ambrose #stimmung:jung
Give the letter to the post rider. He's to take it north, someone is waiting there. #sprecher:ambrose #stimmung:jung
Who? #sprecher:gideon #stimmung:ueberrascht
An unbearable man. The best opponent I ever had. #sprecher:ambrose #stimmung:jung
And the board, Mister? Who should I give it to? #sprecher:gideon #stimmung:traurig
My sister. Claire. #sprecher:ambrose #stimmung:jung
The address is inside the lid. And nobody touches the position. #sprecher:ambrose #stimmung:jung
It's his move. #sprecher:ambrose #stimmung:jung
~ kerzeGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 3): Im Bild nur eine Tür, keine Treppe: die Treppe liegt hinter der Tür.
Beyond the door, boots on the stairs, heavy, step by step. Down outside the house, a horse. #sprecher:erzaehler #klang:stiefel_pferd #geraeusch:aus #gehe:gideon>rueckkehr
Hooves moving away. #sprecher:erzaehler
It's quiet. Beautifully quiet. #sprecher:erzaehler #musik:aus
The flame grows small. It turns blue. #sprecher:erzaehler
It goes out. #sprecher:erzaehler #pause:2
-> END

=== rueckkehr ===
// Rückkehr ohne Musik ins leere Zimmer über dem Laden (Kapitel 57, Schluss).
{not kerzeGesehen:
    The candle is still burning. You go back into the Ghost Town night. #sprecher:erzaehler #erinnerung:aus
    -> END
}
Moonlight. The colors come back, and your hands are your own – they're wet. #sprecher:erzaehler #erinnerung:aus
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 4): Auf der Erinnerungskarte erscheint Ambrose nicht (begleiter.ts: keine Begleiter in Erinnerungen); Bildwunsch notiert.
Ambrose can't be seen. His voice comes from the window, as if he were looking down the street, to the north. #sprecher:erzaehler
* [“It got there. Hale wrote it down.”]
- Yes. Gideon did everything I asked of him. #sprecher:ambrose #stimmung:still
He sent the board to Maple Falls. He carved a stone. #sprecher:ambrose #stimmung:laechelt
He cooled a stranger's forehead for three days. #sprecher:ambrose #stimmung:laechelt
For a hundred and sixty years I thought of Hale. Every day. #sprecher:ambrose #stimmung:nachdenklich
And not once of the blacksmith. #sprecher:ambrose #stimmung:nachdenklich
I wasn't waiting for the wrong man. Only ever for the one, and that's unfair. #sprecher:ambrose #stimmung:friedlich
Tomorrow you'll finish it. You and {rivalin:young Miss Hale|young Master Hale}. #sprecher:ambrose #stimmung:friedlich
I'll watch. That's lovelier than I expected. #sprecher:ambrose #stimmung:friedlich
-> END
