---
titel: Rechengesetze, Vorzeichen und Betrag
typ: uebung
uebung: 5
teil: 2
datum: 2026-12-24
kurz: Vorlesung Themen 4.2 und 4.3 – Axiome mit ihren Namen, Reihenfolge und Vorzeichen, Nullprodukt, binomische Formeln und der Betrag als Abstand.
---

## Worum geht's?

Die meisten Punkte gehen in Mathe-Klausuren nicht bei schweren Ideen verloren, sondern bei Minuszeichen und Klammern. Hier stehen die Regeln, nach denen jede Umformung läuft, mit ihren Namen für den Lückentext. Dazu kommt der Betrag, den man sich am besten als Abstand vorstellt.

## Begriffe

> [!DEFINITION] Axiom
> Eine Grundannahme, die weder abgeleitet noch bewiesen wird. Alle anderen Rechenregeln folgen daraus. Das ganze Regelwerk nennt man auch **Syntax** der Rechenoperationen.

> [!DEFINITION] Identitätselement
> Das Element, das nichts verändert (**neutrales Element**): $0$ bei der Addition ($x + 0 = x$), $1$ bei der Multiplikation ($x \cdot 1 = x$).

> [!DEFINITION] inverses Element
> Das Element, das zum Identitätselement zurückführt: $-x$ bei der Addition (die **Gegenzahl**), $\frac{1}{x}$ bei der Multiplikation (die **reziproke Zahl** oder der **Kehrwert**, nur für $x \ne 0$).

> [!DEFINITION] Betrag
> Der **Abstand zur $0$** auf dem Zahlenstrahl, also der Wert ohne Vorzeichen (auch Absolutbetrag):
> $$
> |x| = \begin{cases} x & \text{für } x \ge 0 \\ -x & \text{für } x < 0 \end{cases}
> $$

![Zahlenstrahl von minus 3 bis 3, die Punkte minus 3 und 3 haben beide den Abstand 3 zur Null](bild:betrag "$|-3| = |3| = 3$: Gegenzahlen haben denselben Betrag.")

- $+, -, \cdot, :$ sind **Rechenoperatoren**, $=, \ne, <, \le$ sind **Vergleichsoperatoren**.
- $\cdot$ und $:$ heißen **Punktrechnung**, $+$ und $-$ heißen **Strichrechnung**.
- Ergebnisse: $a + b$ **Summe**, $a - b$ **Differenz**, $a \cdot b$ **Produkt**, $a : b$ **Quotient**.

## Formeln & Regeln

> [!FORMEL] Die Axiome
> | Axiom | Addition | Multiplikation |
> |---|---|---|
> | Kommutativ | $x + y = y + x$ | $x \cdot y = y \cdot x$ |
> | Assoziativ | $(x + y) + z = x + (y + z)$ | $(xy)z = x(yz)$ |
> | Identitätselement | $x + 0 = x$ | $x \cdot 1 = x$ |
> | Inverses | $x + (-x) = 0$ | $x \cdot \frac{1}{x} = 1$ für $x \ne 0$ |
>
> **Distributivgesetz:** $x(y + z) = xy + xz$. Von links nach rechts heißt es **Ausmultiplizieren**, von rechts nach links **Ausklammern**.

> [!TIPP] Eselsbrücken für die Namen
> **Kommu**tativ: Die Zahlen **pendeln** hin und her (Pendler heißen auf Englisch *commuter*). **Assozi**ativ: Wer sich mit wem zusammentut, ist egal (Klammern verschieben). **Distri**butiv: Der Faktor wird an alle **verteilt** (*to distribute*).

> [!FORMEL] Reihenfolge
> **Klammern → Potenzen → Punkt → Strich.** Klammern von innen nach außen. Der **Bruchstrich** wirkt wie eine Klammer um Zähler und Nenner.

> [!FORMEL] Vorzeichen
> - $-(-x) = x$ und $(-x)(-y) = xy$
> - $x \cdot (-y) = (-x) \cdot y = -(xy)$
> - $-\frac{x}{y} = \frac{-x}{y} = \frac{x}{-y}$ und $\frac{-x}{-y} = \frac{x}{y}$
> - $-(a - b) = -a + b = b - a$

> [!FORMEL] Nullprodukt
> $$
> x \cdot y = 0 \;\Leftrightarrow\; x = 0 \text{ oder } y = 0
> $$
> Ein Produkt ist genau dann $0$, wenn mindestens ein **Faktor** $0$ ist. Damit löst man faktorisierte Gleichungen ohne Rechnen.

> [!FORMEL] Binomische Formeln
> - $(a + b)^2 = a^2 + 2ab + b^2$
> - $(a - b)^2 = a^2 - 2ab + b^2$
> - $(a + b)(a - b) = a^2 - b^2$

> [!FORMEL] Regeln für den Betrag
> - $|-x| = |x|$
> - $|x \cdot y| = |x| \cdot |y|$, für $a \ge 0$ also $|a \cdot x| = a \cdot |x|$
> - **Dreiecksungleichung:** $|x + y| \le |x| + |y|$

> [!MERKE] Der Betrag als Abstand
> $|x - a|$ ist der **Abstand zwischen $x$ und $a$**. Damit löst du viele Aufgaben im Kopf:
> - $|x - 3| = 5$: Welche Zahlen haben von $3$ den Abstand $5$? → $-2$ und $8$
> - $|x - 3| < 5$: Welche liegen näher als $5$ an der $3$? → $(-2; 8)$

![Zahlenstrahl: Um die 3 liegen links und rechts im Abstand 5 die offenen Randpunkte minus 2 und 8](bild:betrag-ungleichung "$|x - 3| < 5$ sind alle Zahlen im Intervall $(-2; 8)$.")

## So gehst du vor

**Lange Ausdrücke ausrechnen**

1. Zähler und Nenner jedes Bruchs getrennt ausrechnen (Bruchstrich ist Klammer).
2. In jedem Teil: Klammern, Potenzen, Punkt, Strich.
3. Erst zum Schluss die Teile verrechnen. Vor einem negativen Teil immer eine Klammer schreiben: $-(-2)$.

**Gleichung mit Betrag lösen**

1. Auf die Form $|\dots| = c$ bringen. Ist $c < 0$, gibt es keine Lösung.
2. Zwei Fälle: Inhalt $= c$ und Inhalt $= -c$.
3. Beide Lösungen durch Einsetzen prüfen.

## Beispiele

> [!BEISPIEL] Vorlesungsübung 4.2
> $$
> \frac{-2 + 3 \cdot 4}{-5} - \frac{2 \cdot (-1 - 3)}{4} + \frac{5 \cdot 4 - 4 \cdot 2}{3}
> $$
> 1. Zähler: $-2 + 12 = 10$, $\;2 \cdot (-4) = -8$, $\;20 - 8 = 12$
> 2. Brüche: $\frac{10}{-5} = -2$, $\;\frac{-8}{4} = -2$, $\;\frac{12}{3} = 4$
> 3. Zusammen: $-2 - (-2) + 4 = \mathbf{4}$
>
> Die Falle ist das Minus vor dem zweiten Bruch: $-(-2) = +2$.

> [!BEISPIEL] Nullprodukt
> $(x - 2)(x + 5) = 0 \;\Leftrightarrow\; x = 2 \text{ oder } x = -5$, also $\mathbb{L} = \{-5, 2\}$
>
> Nicht ausmultiplizieren! Die Produktform verrät die Lösungen direkt.

> [!BEISPIEL] Betragsgleichung
> $|2x - 6| = 4$
>
> - Fall 1: $2x - 6 = 4 \Leftrightarrow x = 5$
> - Fall 2: $2x - 6 = -4 \Leftrightarrow x = 1$
>
> $\mathbb{L} = \{1, 5\}$. Probe: $|10 - 6| = 4$ ✓ und $|2 - 6| = 4$ ✓

> [!BEISPIEL] Rechnen im Kopf mit den binomischen Formeln
> - $49 \cdot 51 = (50 - 1)(50 + 1) = 2500 - 1 = 2499$
> - $103^2 = (100 + 3)^2 = 10000 + 600 + 9 = 10609$

> [!BEISPIEL] Dreiecksungleichung
> $|3 + (-5)| = |-2| = 2$, aber $|3| + |-5| = 8$. Es gilt $2 \le 8$ ✓. Gleichheit gibt es nur, wenn beide Zahlen dasselbe Vorzeichen haben (oder eine $0$ ist).

## Typische Fehler

> [!ACHTUNG]
> - $|x + y| = |x| + |y|$ schreiben. Es gilt nur $\le$. Für Produkte ist es dagegen exakt.
> - $|-x| = x$ schreiben. Für $x = -3$ ist $|-x| = 3 = -x$.
> - $(a + b)^2 = a^2 + b^2$ rechnen. Das mittlere Glied $2ab$ fehlt: $(1 + 2)^2 = 9$, aber $1 + 4 = 5$.
> - Minus vor einem Bruch nur auf den ersten Summanden beziehen: $-\frac{a - b}{c} = \frac{-a + b}{c}$.
> - Das Kommutativgesetz auf $-$ und $:$ anwenden: $5 - 3 \ne 3 - 5$. Erlaubt ist $5 + (-3) = (-3) + 5$.
> - Durch $0$ teilen. $\frac{0}{y} = 0$ für $y \ne 0$ ist in Ordnung, $\frac{y}{0}$ ist nicht definiert.

## Selbsttest

> [!AUFGABE] Aufgabe 1
> Berechne $\frac{3 - 2 \cdot 5}{7} - \frac{4 \cdot (2 - 5)}{-6}$.

> [!ANSATZ]
> Rechne beide Zähler getrennt aus und schreib vor den zweiten Wert eine Klammer.

> [!LOESUNG]
> $\frac{-7}{7} - \frac{-12}{-6} = -1 - 2 = -3$

> [!AUFGABE] Aufgabe 2
> Löse: a) $|x + 1| = 3$ b) $|x - 4| \le 2$ c) $|x| = -1$

> [!ANSATZ]
> $|x + 1| = |x - (-1)|$ ist der Abstand zur $-1$.

> [!LOESUNG]
> - a) $x = 2$ oder $x = -4$
> - b) $[2; 6]$
> - c) keine Lösung, ein Abstand ist nie negativ: $\mathbb{L} = \emptyset$

> [!AUFGABE] Aufgabe 3
> Vereinfache $-(3a - 2b) - (b - a)$.

> [!ANSATZ]
> Beide Klammern auflösen. Das Minus davor dreht jedes Vorzeichen in der Klammer um.

> [!LOESUNG]
> $-3a + 2b - b + a = -2a + b$

> [!AUFGABE] Aufgabe 4
> Vorlesung, Zusatz: Berechne $|-7| - |3 - 10|$. Für welche $x$ gilt $|x - 2| = x - 2$?

> [!ANSATZ]
> Wann darf man die Betragsstriche einfach weglassen?

> [!LOESUNG]
> $7 - 7 = 0$. Die Betragsstriche darf man weglassen, wenn der Inhalt nicht negativ ist: $x - 2 \ge 0$, also $x \in [2; \infty)$.

## Checkliste – das kann ich

- [ ] Ich ordne Kommutativ-, Assoziativ- und Distributivgesetz den richtigen Formeln zu.
- [ ] Ich kenne Identitätselement und inverses Element bei $+$ und bei $\cdot$.
- [ ] Ich halte die Reihenfolge ein und behandle den Bruchstrich wie eine Klammer.
- [ ] Ich löse Minusklammern fehlerfrei auf.
- [ ] Ich kann die drei binomischen Formeln vorwärts und rückwärts.
- [ ] Ich löse Gleichungen und Ungleichungen mit Betrag über den Abstand.

## Test

> [!FRAGE]
> Wie heißt das Gesetz $(x + y) + z = x + (y + z)$?
> - [ ] Kommutativgesetz
> - [x] Assoziativgesetz
> - [ ] Distributivgesetz
> - [ ] Dreiecksungleichung
>
> Nur die Klammern werden verschoben, die Reihenfolge der Zahlen bleibt. Beim Kommutativgesetz würden die Zahlen die Plätze tauschen.

> [!FRAGE]
> Was ist das inverse Element der Multiplikation zu $\frac{3}{4}$?
> - [ ] $-\frac{3}{4}$
> - [ ] $1$
> - [x] $\frac{4}{3}$
> - [ ] $0$
>
> $\frac{3}{4} \cdot \frac{4}{3} = 1$. $-\frac{3}{4}$ ist die Gegenzahl, also das Inverse der **Addition**. $1$ ist das Identitätselement.

> [!FRAGE]
> Was ergibt $4 - 2 \cdot (3 - 5)$?
> - [x] $8$
> - [ ] $0$
> - [ ] $-4$
> - [ ] $2$
>
> $2 \cdot (-2) = -4$, dann $4 - (-4) = 8$. $0$ kommt heraus, wenn man das doppelte Minus übersieht, $-4$, wenn man zuerst $4 - 2$ rechnet.

> [!FRAGE]
> Welche Lösungen hat $|x - 1| = 6$?
> - [ ] nur $x = 7$
> - [x] $x = 7$ und $x = -5$
> - [ ] $x = 6$ und $x = -6$
> - [ ] $x = 5$ und $x = -7$
>
> Gesucht sind die Zahlen mit Abstand $6$ zur $1$: $1 + 6 = 7$ und $1 - 6 = -5$. Bei $5$ und $-7$ wäre die Mitte $-1$.

> [!FRAGE]
> Welche Aussage über den Betrag ist für alle $x, y \in \mathbb{R}$ richtig?
> - [ ] $|x + y| = |x| + |y|$
> - [x] $|x + y| \le |x| + |y|$
> - [ ] $|x + y| \ge |x| + |y|$
> - [ ] $|-x| = -x$
>
> Das ist die Dreiecksungleichung. Gleichheit scheitert z. B. bei $x = 3$, $y = -5$: links $2$, rechts $8$.

> [!FRAGE]
> Was ist $(2x - 3)^2$?
> - [ ] $4x^2 - 9$
> - [ ] $4x^2 + 9$
> - [ ] $2x^2 - 12x + 9$
> - [x] $4x^2 - 12x + 9$
>
> Zweite binomische Formel: $(2x)^2 - 2 \cdot 2x \cdot 3 + 3^2$. Bei $4x^2 + 9$ fehlt das mittlere Glied, $4x^2 - 9$ gehört zu $(2x + 3)(2x - 3)$.

> [!FRAGE]
> Welche Lösungsmenge hat $x\,(x - 4) = 0$?
> - [ ] $\{4\}$
> - [x] $\{0, 4\}$
> - [ ] $\{0, -4\}$
> - [ ] $\emptyset$
>
> Ein Produkt ist $0$, wenn ein Faktor $0$ ist: $x = 0$ oder $x - 4 = 0$. Wer durch $x$ teilt, verliert die Lösung $0$.

> [!FRAGE]
> Was ist $-(a - b)$?
> - [ ] $-a - b$
> - [ ] $a + b$
> - [x] $b - a$
> - [ ] $a - b$
>
> Das Minus dreht jedes Vorzeichen in der Klammer: $-a + b = b - a$. $-a - b$ entsteht, wenn man nur das erste umdreht.
