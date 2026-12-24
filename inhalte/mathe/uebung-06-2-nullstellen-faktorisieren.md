---
titel: Nullstellen finden und Polynome faktorisieren
typ: uebung
uebung: 6
teil: 2
datum: 2026-12-24
kurz: Vorlesung Thema 5.5 – pq-Formel, Nullstellen raten, Polynomdivision, Horner-Schema und die Sätze dahinter. Alles ohne Taschenrechner.
---

## Worum geht's?

Eine Nullstelle zu finden heißt, das Polynom in Faktoren zu zerlegen, und umgekehrt. Steht $(x - 2)(x + 5)$ da, liest du die Nullstellen $2$ und $-5$ einfach ab. Dieser Zettel gibt dir für jeden Grad einen Weg, mit dem du in der Klausur sicher ans Ziel kommst.

## Begriffe

> [!DEFINITION] Nullstelle
> Ein $x_0$ mit $p(x_0) = 0$. Alle Nullstellen von $p$ zu finden, also $a_n x^n + \dots + a_1 x + a_0 = 0$ zu lösen, heißt **Nullstellenproblem**. Solche Gleichungen mit rechter Seite $0$ nennt man **homogen**.

![Kurve eines Polynoms dritten Grades, die die x-Achse bei minus 2, 1 und 3 schneidet](bild:polynom-nullstellen "$p(x) = x^3 - 2x^2 - 5x + 6 = (x + 2)(x - 1)(x - 3)$ schneidet die $x$-Achse bei $-2$, $1$ und $3$.")

> [!DEFINITION] Linearfaktor
> Ein Faktor vom Grad $1$. Zur Nullstelle $x_0$ gehört der Linearfaktor $(x - x_0)$. Achtung beim Vorzeichen: Nullstelle $-2$ gehört zu $(x + 2)$.

> [!DEFINITION] Polynomfaktorzerlegung
> Ein Polynom als Produkt einfacherer (oft linearer) Polynome schreiben. Sie dient der **Nullstellensuche** und dem **Kürzen** gemeinsamer Faktoren in Brüchen.

> [!DEFINITION] Restpolynom
> Das Polynom $\tilde{p}_{n-1}(x)$, das übrig bleibt, wenn man den Linearfaktor einer Nullstelle abspaltet: $p_n(x) = (x - x_0) \cdot \tilde{p}_{n-1}(x)$. Sein Grad ist um eins kleiner.

> [!DEFINITION] Diskriminante
> Der Ausdruck unter der Wurzel der pq-Formel: $D = \left(\frac{p}{2}\right)^2 - q$. Ihr Vorzeichen verrät, wie viele reelle Lösungen es gibt.

## Formeln & Regeln

> [!FORMEL] Quadratische Gleichung: die pq-Formel
> Erst durch die Zahl vor $x^2$ teilen, bis $x^2 + px + q = 0$ dasteht. Dann:
> $$
> x_{1,2} = -\frac{p}{2} \pm \sqrt{\left(\frac{p}{2}\right)^2 - q}
> $$

![Drei Parabeln: Diskriminante positiv mit zwei Schnittpunkten, null mit einem Berührpunkt, negativ ohne Schnittpunkt](bild:diskriminante "Das Vorzeichen der Diskriminante entscheidet über die Anzahl der reellen Lösungen.")

> [!FORMEL] Satz von Vieta
> Sind $x_1$ und $x_2$ die Lösungen von $x^2 + px + q = 0$, dann gilt
> $$
> x_1 + x_2 = -p \qquad\text{und}\qquad x_1 \cdot x_2 = q
> $$
> Damit errät man viele Lösungen im Kopf: Bei $x^2 - 5x + 6$ suchst du zwei Zahlen mit Summe $5$ und Produkt $6$, also $2$ und $3$.

> [!FORMEL] Wie viele Nullstellen gibt es?
> - **Fundamentalsatz der Algebra:** Eine Polynomgleichung $n$-ten Grades hat in $\mathbb{C}$ **genau $n$** (nicht notwendig verschiedene) Lösungen.
> - In $\mathbb{R}$ sind es **höchstens $n$**. Ist $n$ **ungerade**, gibt es **mindestens eine** reelle Lösung.
> - Der Satz ist eine reine **Existenzaussage**: Er sagt nicht, wie man die Lösungen findet.

> [!FORMEL] Wurzelsätze (Hilfe beim Raten)
> Für Polynome mit **ganzzahligen** Koeffizienten und $a_0 \ne 0$:
> - Jede **ganzzahlige** Nullstelle ist ein **Teiler von $a_0$**.
> - Ist $a_n = 1$, dann ist jede rationale Nullstelle eine ganze Zahl.
> - Ist $\frac{p}{q}$ (teilerfremd) eine Nullstelle, dann ist $p$ ein Teiler von $a_0$ und $q$ ein Teiler von $a_n$.

> [!MERKE] Welcher Weg bei welchem Grad?
> | Grad | Weg |
> |---|---|
> | $1$ | $ax + b = 0 \Rightarrow x = -\frac{b}{a}$ |
> | $2$ | Vieta, binomische Formel oder pq-Formel |
> | $3$ und höher | Nullstelle **raten** (Teiler von $a_0$), abspalten, wiederholen |
> | $4$ mit nur $x^4$, $x^2$ und Zahl | Substitution $z = x^2$ |
>
> Für Grad $3$ und $4$ gibt es die **Cardanischen Formeln**, die in der Praxis kaum jemand benutzt. **Abel** zeigte 1824: Für Grade über $4$ kann es keine allgemeine Lösungsformel geben. Deshalb löst man **heuristisch**, also durch geschicktes Probieren.

## So gehst du vor

**Vollständig faktorisieren**

1. **Ausklammern**, was in jedem Glied steckt: $x^3 - 4x = x(x^2 - 4)$.
2. **Binomische Formel** erkennen: $x^2 - 4 = (x - 2)(x + 2)$.
3. **Gruppieren** probieren: $x^3 - 3x^2 - x + 3 = x^2(x - 3) - (x - 3) = (x - 3)(x^2 - 1)$.
4. Sonst eine Nullstelle raten: Teiler von $a_0$ einsetzen, zuerst $1$ und $-1$.
5. Linearfaktor mit Polynomdivision oder Horner abspalten.
6. Mit dem Restpolynom weitermachen, bis nur noch Linearfaktoren oder ein quadratischer Faktor ohne Nullstellen übrig sind.

**Polynomdivision Schritt für Schritt**

1. Höchstes Glied durch $x$ teilen, Ergebnis hinschreiben.
2. Mit dem ganzen Divisor zurückmultiplizieren.
3. **Abziehen** (Klammer setzen!), nächstes Glied herunterholen.
4. Wiederholen, bis nichts mehr übrig ist. Bei einer Nullstelle ist der Rest immer $0$.

**Horner-Schema** (Zusatz, nicht auf den Folien, aber schneller)

1. Koeffizienten in eine Zeile schreiben, fehlende Potenzen als $0$.
2. Ersten Koeffizienten herunterholen.
3. Mit der Nullstelle multiplizieren, unter den nächsten schreiben, addieren. Wiederholen.
4. Die untere Zeile ist das Restpolynom, die letzte Zahl ist der Rest.

## Beispiele

> [!BEISPIEL] Vorlesungsübung 5.4 – Polynomdivision
> $x^4 - x^3 - 7x^2 + x + 6$ hat die Nullstelle $x_1 = -2$. Probe: $16 + 8 - 28 - 2 + 6 = 0$ ✓. Linearfaktor: $(x + 2)$.
> $$
> \begin{array}{rrrrr}
> x^4 & -\,x^3 & -\,7x^2 & +\,x & +\,6 \\
> -(x^4 & +\,2x^3) & & & \\ \hline
> & -3x^3 & -\,7x^2 & & \\
> & -(-3x^3 & -\,6x^2) & & \\ \hline
> & & -x^2 & +\,x & \\
> & & -(-x^2 & -\,2x) & \\ \hline
> & & & 3x & +\,6 \\
> & & & -(3x & +\,6) \\ \hline
> & & & & 0
> \end{array}
> $$
> Die Ergebnisse der Schritte $x^4 : x$, $-3x^3 : x$, $-x^2 : x$ und $3x : x$ ergeben zusammen $x^3 - 3x^2 - x + 3$, also
> $(x^4 - x^3 - 7x^2 + x + 6) : (x + 2) = x^3 - 3x^2 - x + 3$.

> [!BEISPIEL] Dieselbe Rechnung mit Horner
> | | $x^4$ | $x^3$ | $x^2$ | $x$ | Zahl |
> |---|---|---|---|---|---|
> | Koeffizienten | $1$ | $-1$ | $-7$ | $1$ | $6$ |
> | mal $-2$ | | $-2$ | $6$ | $2$ | $-6$ |
> | Summe | $1$ | $-3$ | $-1$ | $3$ | **$0$** |
>
> Restpolynom: $x^3 - 3x^2 - x + 3$, Rest $0$ ✓
>
> Weiter durch Gruppieren: $x^2(x - 3) - (x - 3) = (x - 3)(x^2 - 1) = (x - 3)(x - 1)(x + 1)$
> $$
> x^4 - x^3 - 7x^2 + x + 6 = (x + 2)(x + 1)(x - 1)(x - 3)
> $$
> Nullstellen: $-2, -1, 1, 3$. Mehr als vier kann es bei Grad $4$ nicht geben.

> [!BEISPIEL] pq-Formel mit den drei Fällen
> - $x^2 + 2x - 8 = 0$: $D = 1 + 8 = 9$, $x_{1,2} = -1 \pm 3$, also $2$ und $-4$
> - $x^2 - 6x + 9 = 0$: $D = 9 - 9 = 0$, nur $x = 3$ (doppelte Nullstelle, $(x - 3)^2$)
> - $x^2 + 2x + 5 = 0$: $D = 1 - 5 = -4 < 0$, keine reelle Lösung

> [!BEISPIEL] Leitkoeffizient nicht 1
> $2x^2 + 5x - 3 = 0$. Durch $2$ teilen: $x^2 + \frac{5}{2}x - \frac{3}{2} = 0$
> $$
> x_{1,2} = -\frac{5}{4} \pm \sqrt{\frac{25}{16} + \frac{24}{16}} = -\frac{5}{4} \pm \frac{7}{4} \quad\Rightarrow\quad x_1 = \frac{1}{2},\; x_2 = -3
> $$
> Faktorisiert: $2\left(x - \frac{1}{2}\right)(x + 3) = (2x - 1)(x + 3)$. Der Leitkoeffizient $2$ darf nicht verloren gehen.

> [!BEISPIEL] Substitution
> $2x^4 - 5x^2 - 12$ mit $z = x^2$: $2z^2 - 5z - 12 = (2z + 3)(z - 4)$
>
> Zurück: $(2x^2 + 3)(x^2 - 4) = (2x^2 + 3)(x - 2)(x + 2)$. $2x^2 + 3$ hat keine reelle Nullstelle, also ist man fertig.

## Typische Fehler

> [!ACHTUNG]
> - Nullstelle $-2$ und Linearfaktor $(x - 2)$ zusammenbringen. Richtig ist $(x - (-2)) = (x + 2)$.
> - pq-Formel anwenden, obwohl vor $x^2$ noch eine Zahl steht.
> - In der pq-Formel $\frac{p}{2}$ mit falschem Vorzeichen nehmen. Bei $x^2 - 6x + 9$ ist $p = -6$, also $-\frac{p}{2} = +3$.
> - Bei der Polynomdivision beim Abziehen das Minus nur auf das erste Glied anwenden.
> - Im Horner-Schema eine fehlende Potenz vergessen. $x^3 - 4x + 1$ hat die Koeffizienten $1, 0, -4, 1$.
> - Eine Faktorzerlegung für einmalig halten. Es gibt **unendlich viele**, weil man Konstanten verschieben kann: $6x^2 - 7x - 3 = 6\left(x - \frac{3}{2}\right)\left(x + \frac{1}{3}\right) = (2x - 3)(3x + 1)$. Gesucht ist meist die mit ganzzahligen Koeffizienten (**ganzzahlige Polynome**).

> [!TIPP]
> Rate zuerst $x = 1$: Das ist genau dann eine Nullstelle, wenn die **Summe aller Koeffizienten** $0$ ist. Bei $x^3 - 2x^2 - 5x + 6$ ist $1 - 2 - 5 + 6 = 0$ ✓

## Selbsttest

> [!AUFGABE] Aufgabe 1
> Faktorisiere vollständig: $x^3 - 2x^2 - 5x + 6$

> [!ANSATZ]
> Kandidaten sind die Teiler von $6$: $\pm 1, \pm 2, \pm 3, \pm 6$. Beginne mit $1$.

> [!LOESUNG]
> $x = 1$: $1 - 2 - 5 + 6 = 0$ ✓. Horner mit $1$: $1 \mid -1 \mid -6 \mid 0$, also $x^2 - x - 6 = (x - 3)(x + 2)$.
>
> $x^3 - 2x^2 - 5x + 6 = (x - 1)(x - 3)(x + 2)$, Nullstellen $1$, $3$ und $-2$

> [!AUFGABE] Aufgabe 2
> Löse a) $x^2 - 7x + 10 = 0$ b) $3x^2 - 12x + 12 = 0$ c) $x^2 - 4x + 5 = 0$

> [!ANSATZ]
> a) Vieta: Summe $7$, Produkt $10$. b) Erst durch $3$ teilen.

> [!LOESUNG]
> - a) $x = 2$ oder $x = 5$
> - b) $x^2 - 4x + 4 = (x - 2)^2 = 0$, also nur $x = 2$
> - c) $D = 4 - 5 = -1 < 0$, keine reelle Lösung

> [!AUFGABE] Aufgabe 3
> Welche ganzen Zahlen kommen als Nullstellen von $x^3 + 4x^2 - 10$ infrage? Wie viele reelle Nullstellen hat ein Polynom fünften Grades mindestens und höchstens?

> [!ANSATZ]
> Erster Wurzelsatz und Fundamentalsatz der Algebra.

> [!LOESUNG]
> Teiler von $-10$: $\pm 1, \pm 2, \pm 5, \pm 10$. Mindestens eine (ungerader Grad), höchstens fünf.

> [!AUFGABE] Aufgabe 4
> Zerlege $x^4 - 13x^2 + 36$ in Linearfaktoren.

> [!ANSATZ]
> Setze $z = x^2$.

> [!LOESUNG]
> $z^2 - 13z + 36 = (z - 4)(z - 9)$, also $(x^2 - 4)(x^2 - 9) = (x - 2)(x + 2)(x - 3)(x + 3)$

## Checkliste – das kann ich

- [ ] Ich löse quadratische Gleichungen mit pq-Formel und mit Vieta.
- [ ] Ich lese an der Diskriminante ab, wie viele Lösungen es gibt.
- [ ] Ich rate Nullstellen über die Teiler von $a_0$.
- [ ] Ich spalte Linearfaktoren mit Polynomdivision oder Horner ab.
- [ ] Ich faktorisiere mit Ausklammern, binomischen Formeln, Gruppieren und Substitution.
- [ ] Ich kenne den Fundamentalsatz der Algebra und was er nicht sagt.

## Test

> [!FRAGE]
> Welcher Linearfaktor gehört zur Nullstelle $x_0 = -4$?
> - [ ] $(x - 4)$
> - [x] $(x + 4)$
> - [ ] $-4x$
> - [ ] $(4 - x)$
>
> $(x - x_0) = (x - (-4)) = (x + 4)$. Probe: Für $x = -4$ wird der Faktor $0$.

> [!FRAGE]
> Welche Zahl kommt **nicht** als ganzzahlige Nullstelle von $x^3 - 3x^2 + 2x - 8$ infrage?
> - [ ] $2$
> - [ ] $-4$
> - [x] $3$
> - [ ] $8$
>
> Ganzzahlige Nullstellen teilen $a_0 = -8$: $\pm 1, \pm 2, \pm 4, \pm 8$. $3$ ist kein Teiler von $8$.

> [!FRAGE]
> Die Diskriminante einer quadratischen Gleichung ist $0$. Was folgt?
> - [ ] Es gibt keine Lösung.
> - [x] Es gibt genau eine reelle Lösung.
> - [ ] Die Lösung ist $x = 0$.
> - [ ] Es gibt zwei verschiedene Lösungen.
>
> $\pm \sqrt{0}$ ändert nichts, es bleibt $x = -\frac{p}{2}$. „Lösung ist $0$“ verwechselt die Diskriminante mit $x$.

> [!FRAGE]
> Was sagt der Fundamentalsatz der Algebra?
> - [ ] Jede Polynomgleichung hat in $\mathbb{R}$ genau $n$ Lösungen.
> - [x] Jede Polynomgleichung $n$-ten Grades hat in $\mathbb{C}$ genau $n$ Lösungen, mehrfache mitgezählt.
> - [ ] Es gibt für jeden Grad eine Lösungsformel.
> - [ ] Jede Zahl hat eine eindeutige Primfaktorzerlegung.
>
> In $\mathbb{R}$ sind es nur **höchstens** $n$. Eine allgemeine Formel gibt es ab Grad $5$ nicht (Abel), und die Primfaktoren gehören zum Fundamentalsatz der Arithmetik.

> [!FRAGE]
> Welche Lösungen hat $x^2 - 2x - 15 = 0$?
> - [x] $5$ und $-3$
> - [ ] $-5$ und $3$
> - [ ] $15$ und $-1$
> - [ ] keine reellen
>
> Vieta: Summe $2$, Produkt $-15$. $-5$ und $3$ haben die Summe $-2$, das passt zu $x^2 + 2x - 15$.

> [!FRAGE]
> Ein Polynom hat Grad $6$, eine Nullstelle wird abgespalten. Welchen Grad hat das Restpolynom?
> - [ ] $6$
> - [x] $5$
> - [ ] $1$
> - [ ] $3$
>
> Der Linearfaktor hat Grad $1$, also bleibt $6 - 1 = 5$.

> [!FRAGE]
> Welche Koeffizienten schreibst du für $2x^3 - 5x + 1$ ins Horner-Schema?
> - [ ] $2, -5, 1$
> - [x] $2, 0, -5, 1$
> - [ ] $2, 5, 1, 0$
> - [ ] $3, 1, 0$
>
> Die fehlende Potenz $x^2$ bekommt eine $0$. Ohne sie verrutscht die ganze Rechnung.

> [!FRAGE]
> Woran erkennst du sofort, dass $x = 1$ eine Nullstelle von $x^3 + 4x^2 - 7x + 2$ ist?
> - [ ] Weil $a_0 = 2$ gerade ist
> - [ ] Weil der Leitkoeffizient $1$ ist
> - [x] Weil die Summe aller Koeffizienten $0$ ist
> - [ ] Weil der Grad ungerade ist
>
> Für $x = 1$ ist jede Potenz $1$, übrig bleibt $1 + 4 - 7 + 2 = 0$. Ein ungerader Grad garantiert nur irgendeine reelle Nullstelle.
