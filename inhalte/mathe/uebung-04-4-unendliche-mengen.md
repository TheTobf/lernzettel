---
titel: "Exkurs: Wie groß ist unendlich?"
typ: uebung
uebung: 4
teil: 4
datum: 2026-12-24
kurz: Gleichmächtig, abzählbar, überabzählbar – warum es genauso viele ganze wie natürliche Zahlen gibt, aber mehr reelle. Kurz und vor allem für die Fachbegriffe.
---

## Worum geht's?

Wie viele natürliche Zahlen gibt es? Unendlich viele. Und reelle Zahlen? Auch unendlich viele, aber **mehr**. Dieser kurze Exkurs erklärt, wie man unendliche Mengen vergleicht. Gerechnet wird hier kaum, gefragt werden vor allem die Begriffe. In der Statistik trennt genau dieser Unterschied später **diskrete** von **stetigen** Zufallsvariablen.

## Begriffe

> [!DEFINITION] Mächtigkeit
> Die „Größe“ einer Menge (auch **Kardinalität**). Bei endlichen Mengen ist das einfach die Anzahl der Elemente. Schreibweisen: $|M|$, $n(M)$, $\text{card}(M)$, $\#M$.

> [!DEFINITION] bijektiv
> Eine Zuordnung zwischen $M$ und $N$, bei der jedes Element von $M$ **genau einen** Partner in $N$ hat und umgekehrt. Niemand bleibt übrig, niemand hat zwei Partner.

> [!DEFINITION] gleichmächtig
> Zwei Mengen, zwischen denen es eine bijektive Zuordnung gibt.

> [!TIPP] Bild im Kopf: Tanzpaare
> Du willst wissen, ob es in einem Saal gleich viele Führende wie Folgende gibt. Du musst nicht zählen: Lass alle Paare bilden. Bleibt niemand übrig, sind es gleich viele. Genau so vergleicht man unendliche Mengen.

> [!DEFINITION] abzählbar
> Eine unendliche Menge, die gleichmächtig zu $\mathbb{N}$ ist. Man kann ihre Elemente **durchnummerieren**: erstes, zweites, drittes … und jedes kommt irgendwann dran.

> [!DEFINITION] überabzählbar
> Eine unendliche Menge, die **nicht** gleichmächtig zu $\mathbb{N}$ ist. Egal wie man nummeriert, es bleiben immer Elemente übrig. Beispiel: $\mathbb{R}$.

> [!DEFINITION] Kontinuum
> Eine Menge, die gleichmächtig zu $\mathbb{R}$ ist.

## Überblick

| Menge | Art | Warum |
|---|---|---|
| $\mathbb{N}$ | abzählbar | die Zahlen sind selbst die Nummern |
| $\mathbb{N}_0$ | abzählbar | $1 \mapsto 0$, $2 \mapsto 1$, $3 \mapsto 2$, … |
| Primzahlen | abzählbar | es gibt unendlich viele (Satz von **Euklid**), der Größe nach nummerieren |
| $\mathbb{Z}$ | abzählbar | abwechselnd positive und negative Zahlen |
| $\mathbb{Q}$ | abzählbar | erstes Cantorsches **Diagonalargument** |
| $\mathbb{R}$, $\mathbb{I}$ (irrational) | überabzählbar | zweites Cantorsches Diagonalargument |

> [!MERKE] Bei unendlichen Mengen ist die Teilmenge nicht automatisch kleiner
> $\mathbb{N} \subset \mathbb{Z}$, und trotzdem sind beide **gleichmächtig**. Die Regel $M \subset N \Rightarrow |M| < |N|$ gilt nur für endliche Mengen.

## So gehst du vor

**Zeigen, dass eine Menge abzählbar ist**

1. Eine Reihenfolge suchen, in der **jedes** Element nach endlich vielen Schritten drankommt.
2. Die Nummern $1, 2, 3, \dots$ verteilen.
3. Prüfen: Keins doppelt, keins vergessen.

> [!BEISPIEL] Die ganzen Zahlen durchnummerieren
> Erst alle positiven und dann alle negativen Zahlen geht nicht, denn man würde mit den positiven nie fertig. Der Trick ist abwechseln: $0, 1, -1, 2, -2, 3, -3, \dots$

![Die Nummern 1 bis 6 zeigen der Reihe nach auf die ganzen Zahlen 0, 1, minus 1, 2, minus 2 und 3](bild:abzaehlen-z "Gerade Nummern $n$ bekommen $\frac{n}{2}$, ungerade Nummern $-\frac{n - 1}{2}$. So kommt jede ganze Zahl genau einmal dran.")

> [!BEISPIEL] Die Brüche durchnummerieren
> Schreib alle positiven Brüche in eine Tabelle und lauf in Schlangenlinien **schräg** hindurch. Waagerecht würde man in der ersten Zeile stecken bleiben. Brüche, die schon da waren (wie $\frac{2}{2} = \frac{1}{1}$), überspringt man. So kommt jeder Bruch irgendwann dran.

![Tabelle aller Brüche p durch q, eine Linie läuft in Schlangen schräg durch die Tabelle](bild:diagonale-brueche "Das erste Diagonalargument von Cantor: $\mathbb{Q}$ ist abzählbar. Kleine Brüche waren schon dran und werden übersprungen.")

> [!BEISPIEL] Warum das bei den reellen Zahlen nicht klappt
> Angenommen, jemand behauptet, alle Zahlen zwischen $0$ und $1$ in einer Liste zu haben. Dann bauen wir eine neue Zahl: An der ersten Nachkommastelle nehmen wir eine andere Ziffer als die erste Zahl der Liste, an der zweiten eine andere als die zweite Zahl, und so weiter.
>
> Diese Zahl unterscheidet sich von **jeder** Zahl der Liste an mindestens einer Stelle, sie fehlt also. Keine Liste kann vollständig sein. Das ist ein Widerspruchsbeweis, bekannt als **zweites Diagonalargument**.

## Zum Einordnen

- **Kontinuumshypothese:** die Behauptung, dass es keine Mächtigkeit gibt, die zwischen der von $\mathbb{N}$ und der von $\mathbb{R}$ liegt.
- **Diskret oder stetig:** Eine Größe mit abzählbar vielen möglichen Werten (Anzahl der Kunden) heißt in der Statistik diskret, eine mit einem ganzen Intervall als Wertebereich (Körpergröße) stetig.

## Typische Fehler

> [!ACHTUNG]
> - „Unendlich ist unendlich“: Es gibt verschieden große Unendlichkeiten.
> - $\mathbb{Q}$ für überabzählbar halten, weil zwischen zwei Brüchen immer noch einer liegt. $\mathbb{Q}$ ist trotzdem abzählbar.
> - „Abzählbar“ mit „endlich“ verwechseln. Gemeint ist: unendlich, aber durchnummerierbar.
> - Die beiden Diagonalargumente vertauschen: Das **erste** zeigt „$\mathbb{Q}$ ist abzählbar“, das **zweite** „$\mathbb{R}$ ist überabzählbar“.

> [!TIPP] Eselsbrücke
> Erstes Argument, erste Menge im Alphabet: **Q** kommt vor **R**. Und: „**über**abzählbar“ heißt, es sind so viele, dass sie **über** jede Liste hinausgehen.

## Selbsttest

> [!AUFGABE] Aufgabe 1
> Gib eine Nummerierung an, die zeigt, dass die geraden natürlichen Zahlen gleichmächtig zu $\mathbb{N}$ sind.

> [!ANSATZ]
> Welche gerade Zahl bekommt die Nummer $1$, welche die $2$, welche allgemein die Nummer $n$?

> [!LOESUNG]
> $n \mapsto 2n$, also $1 \mapsto 2$, $2 \mapsto 4$, $3 \mapsto 6$, … Jede gerade Zahl kommt genau einmal dran. Die geraden Zahlen sind also gleichmächtig zu $\mathbb{N}$, obwohl sie nur „die Hälfte“ sind.

> [!AUFGABE] Aufgabe 2
> Welche ganze Zahl bekommt in der Nummerierung $0, 1, -1, 2, -2, \dots$ die Nummer $10$, welche die Nummer $11$?

> [!ANSATZ]
> Gerade Nummern: $\frac{n}{2}$. Ungerade Nummern: $-\frac{n - 1}{2}$.

> [!LOESUNG]
> Nummer $10$: $\frac{10}{2} = 5$. Nummer $11$: $-\frac{10}{2} = -5$.

> [!AUFGABE] Aufgabe 3
> Abzählbar oder überabzählbar? a) alle Vielfachen von $7$ b) das Intervall $[0; 1]$ c) $\mathbb{Q}$ d) die irrationalen Zahlen

> [!ANSATZ]
> Kann man die Elemente der Reihe nach aufzählen, ohne eins zu vergessen?

> [!LOESUNG]
> a) abzählbar ($n \mapsto 7n$) b) überabzählbar c) abzählbar d) überabzählbar

## Checkliste – das kann ich

- [ ] Ich erkläre „gleichmächtig“ mit einer Eins-zu-eins-Zuordnung.
- [ ] Ich nenne abzählbare und überabzählbare Mengen.
- [ ] Ich kann $\mathbb{Z}$ durchnummerieren.
- [ ] Ich weiß, was das erste und was das zweite Diagonalargument zeigt.
- [ ] Ich kenne die Begriffe Kontinuum und Kontinuumshypothese.

## Test

> [!FRAGE]
> Wann heißen zwei Mengen gleichmächtig?
> - [ ] Wenn eine in der anderen enthalten ist
> - [x] Wenn es eine bijektive Zuordnung zwischen ihnen gibt
> - [ ] Wenn beide unendlich sind
> - [ ] Wenn sie dieselben Elemente haben
>
> Jedes Element braucht genau einen Partner. „Beide unendlich“ reicht nicht: $\mathbb{N}$ und $\mathbb{R}$ sind beide unendlich, aber nicht gleichmächtig.

> [!FRAGE]
> Welche dieser Mengen ist überabzählbar?
> - [ ] die Primzahlen
> - [ ] $\mathbb{Z}$
> - [ ] $\mathbb{Q}$
> - [x] $\mathbb{R}$
>
> $\mathbb{Q}$ ist die Falle: Zwischen zwei Brüchen liegen immer weitere, trotzdem kann man alle Brüche in Schlangenlinien durchnummerieren.

> [!FRAGE]
> Was zeigt das zweite Cantorsche Diagonalargument?
> - [ ] Es gibt unendlich viele Primzahlen.
> - [ ] $\mathbb{Q}$ ist abzählbar.
> - [x] $\mathbb{R}$ ist überabzählbar.
> - [ ] $\sqrt{2}$ ist irrational.
>
> Zu jeder Liste reeller Zahlen findet man eine, die fehlt. „$\mathbb{Q}$ ist abzählbar“ zeigt das **erste** Diagonalargument, die Primzahlen gehören zum Satz von Euklid.

> [!FRAGE]
> Warum sind $\mathbb{N}$ und $\mathbb{N}_0$ gleichmächtig, obwohl $\mathbb{N} \subset \mathbb{N}_0$ gilt?
> - [ ] Weil die $0$ nicht als Zahl zählt
> - [x] Weil $n \mapsto n - 1$ jedem Element genau einen Partner gibt
> - [ ] Weil alle unendlichen Mengen gleichmächtig sind
> - [ ] Sie sind es nicht, $\mathbb{N}_0$ hat ein Element mehr.
>
> $1 \mapsto 0$, $2 \mapsto 1$, $3 \mapsto 2$ … Niemand bleibt übrig. Bei unendlichen Mengen darf eine echte Teilmenge gleichmächtig sein, bei endlichen nicht.

> [!FRAGE]
> Was bedeutet „abzählbar unendlich“?
> - [ ] Die Menge hat endlich viele Elemente.
> - [x] Man kann die Elemente mit $1, 2, 3, \dots$ durchnummerieren.
> - [ ] Man kann die Elemente in endlicher Zeit zählen.
> - [ ] Die Menge ist größer als $\mathbb{N}$.
>
> Jedes Element bekommt eine Nummer und kommt irgendwann dran, obwohl man nie fertig wird. „Endlich“ wäre etwas anderes.

> [!FRAGE]
> Was behauptet die Kontinuumshypothese?
> - [ ] Alle unendlichen Mengen sind gleich groß.
> - [ ] Zwischen zwei reellen Zahlen liegt immer eine weitere.
> - [x] Zwischen den Mächtigkeiten von $\mathbb{N}$ und $\mathbb{R}$ gibt es keine weitere.
> - [ ] Die reellen Zahlen haben keine Lücken.
>
> Es geht um Größen von Mengen, nicht um Zahlen auf dem Zahlenstrahl. Dass $\mathbb{R}$ keine Lücken hat, sagt das Vollständigkeitsaxiom.
