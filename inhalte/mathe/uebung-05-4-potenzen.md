---
titel: Potenzrechnung
typ: uebung
uebung: 5
teil: 4
datum: 2026-12-24
kurz: Vorlesung Thema 4.5 – die fünf Potenzgesetze, was hoch 0 und hoch minus bedeutet und warum −3² nicht 9 ist.
---

## Worum geht's?

Potenzen sind eine Kurzschreibweise: Statt fünfmal „mal $x$“ schreibt man $x^5$. Alle Regeln folgen aus dem Zählen der Faktoren. Wenn du eine Regel vergisst, schreib die Faktoren aus und zähl nach. Das ist der sichere Weg, wenn es in der Klausur stockt.

## Begriffe

> [!DEFINITION] Potenz
> $x^n = \underbrace{x \cdot x \cdot \ldots \cdot x}_{n\text{-mal}}$, gelesen „$x$ hoch $n$“. $x$ heißt **Basis**, $n$ heißt **Exponent**. Die Kurzform heißt auch **Exponentialschreibweise**.

> [!DEFINITION] Reziprokwert
> Der Kehrwert. Ein **negativer Exponent** bedeutet genau das: $x^{-n} = \frac{1}{x^n}$ für $x \ne 0$. Mit „negativer Zahl“ hat das nichts zu tun: $2^{-2} = \frac{1}{4}$.

> [!MERKE] Warum ist $x^0 = 1$ und $x^{-1} = \frac{1}{x}$?
> Geh die Reihe rückwärts, jedes Mal wird durch $2$ geteilt:
>
> | $2^3$ | $2^2$ | $2^1$ | $2^0$ | $2^{-1}$ | $2^{-2}$ |
> |---|---|---|---|---|---|
> | $8$ | $4$ | $2$ | $1$ | $\frac{1}{2}$ | $\frac{1}{4}$ |
>
> Die Regel „eins weniger im Exponenten = einmal durch die Basis teilen“ läuft einfach weiter. Nur $0^0$ ist im Kurs **nicht definiert**.

## Formeln & Regeln

> [!FORMEL] Potenzgesetze
> | Fall | Regel | Beispiel |
> |---|---|---|
> | gleiche Basis, mal | $x^m \cdot x^n = x^{m + n}$ | $2^3 \cdot 2^4 = 2^7$ |
> | gleiche Basis, geteilt | $\frac{x^m}{x^n} = x^{m - n}$ | $\frac{a^5}{a^2} = a^3$ |
> | Potenz einer Potenz | $(x^m)^n = x^{m \cdot n}$ | $(3^2)^3 = 3^6$ |
> | gleicher Exponent, mal | $x^m \cdot y^m = (xy)^m$ | $2^5 \cdot 5^5 = 10^5$ |
> | gleicher Exponent, geteilt | $\frac{x^m}{y^m} = \left(\frac{x}{y}\right)^m$ | $\frac{6^3}{2^3} = 3^3$ |

> [!FORMEL] Negative Exponenten im Bruch
> $$
> \left(\frac{x}{y}\right)^{-m} = \left(\frac{y}{x}\right)^m \qquad\qquad \frac{x^{-m}}{y^{-n}} = \frac{y^n}{x^m}
> $$
> Merksatz: **Minus im Exponenten heißt: ab ins andere Stockwerk.** Was oben mit Minus steht, kommt nach unten, und umgekehrt.

> [!TIPP] Eselsbrücke „eine Stufe tiefer“
> Im Exponenten wird immer eine Stufe leichter gerechnet: Aus **mal** wird **plus**, aus **geteilt** wird **minus**, aus **hoch** wird **mal**.

> [!FORMEL] Vorzeichen
> - Gerader Exponent: $(-x)^n = x^n$, z. B. $(-2)^4 = 16$
> - Ungerader Exponent: $(-x)^n = -x^n$, z. B. $(-2)^3 = -8$
> - **Ohne Klammer** gehört das Minus nicht zur Basis: $-3^2 = -(3^2) = -9$, aber $(-3)^2 = 9$

## So gehst du vor

**Terme mit Potenzen vereinfachen**

1. Zahlen in Potenzen kleiner Basen zerlegen ($8 = 2^3$, $27 = 3^3$, $1000 = 10^3$).
2. Innerhalb der Klammern zusammenfassen: gleiche Basis suchen.
3. Den äußeren Exponenten hineinmultiplizieren.
4. Negative Exponenten zum Schluss ins andere Stockwerk schieben.
5. Bedingungen notieren (Nenner $\ne 0$).

**Reihenfolge bei verschachtelten Ausdrücken:** Klammern → Potenzen → Punkt → Strich, von innen nach außen.

## Beispiele

> [!BEISPIEL] Vorlesungsübung 4.9
> - $3^0 = 1$ und $(-2)^0 = 1$
> - $2^{-2} = \frac{1}{2^2} = \frac{1}{4}$
> - $(-3)^{-3} = \frac{1}{(-3)^3} = -\frac{1}{27}$

> [!BEISPIEL] Vorlesungsübung 4.10 – von innen nach außen
> $$
> \Big(\big(2 \cdot (-1)^3 - 1\big)^2 - 4\Big)^3 - 100
> $$
> $(-1)^3 = -1$ → $2 \cdot (-1) - 1 = -3$ → $(-3)^2 = 9$ → $9 - 4 = 5$ → $5^3 = 125$ → $125 - 100 = \mathbf{25}$

> [!BEISPIEL] Vorlesungsübung 4.11 – vereinfachen
> - a) $(5^3 \cdot 5^4)^{-1} = (5^7)^{-1} = 5^{-7} = \frac{1}{78125}$
> - b) $\left(\frac{7^3}{8^5}\right)^{-2} = \left(\frac{8^5}{7^3}\right)^2 = \frac{8^{10}}{7^6}$
> - c) $\left(\frac{a^4 \cdot a^{-3}}{a^{-2} \cdot a^5}\right)^3 = \left(\frac{a}{a^3}\right)^3 = (a^{-2})^3 = a^{-6} = \frac{1}{a^6}$ für $a \ne 0$
> - d) $\frac{(a + b)^3}{(a + b)^2} = a + b$ für $a + b \ne 0$. Hier ist die ganze Klammer die Basis, deshalb darf man kürzen.
> - e) $\frac{(x + 2)^2 (x - 1)^4}{3(x + 2)^3 (x - 1)^3} = \frac{x - 1}{3(x + 2)}$ für $x \ne -2$ und $x \ne 1$

> [!BEISPIEL] Verschiedene Basen auf eine bringen
> $$
> \frac{8^2 \cdot 4^{-1}}{2^3} = \frac{(2^3)^2 \cdot (2^2)^{-1}}{2^3} = \frac{2^6 \cdot 2^{-2}}{2^3} = 2^{6 - 2 - 3} = 2
> $$

> [!BEISPIEL] Geschickt ohne Taschenrechner
> - $4^5 \cdot 25^5 = 100^5 = 10^{10}$
> - $\frac{15^4}{5^4} = 3^4 = 81$

## Typische Fehler

> [!ACHTUNG]
> - $x^2 \cdot x^3 = x^6$ rechnen. Richtig ist $x^5$: zwei Faktoren und drei Faktoren sind fünf.
> - $x^2 + x^3 = x^5$ rechnen. Summen von Potenzen kann man **nicht** zusammenfassen.
> - $(a + b)^n = a^n + b^n$ rechnen. Potenzgesetze gelten für Produkte, nie für Summen.
> - $2^{-2} = -4$ schreiben. Der negative Exponent macht einen Kehrwert, kein Minuszeichen.
> - $-3^2 = 9$ schreiben. Potenz vor Strich, also $-9$.
> - $2^3 \cdot 3^4$ zusammenfassen wollen. Weder Basis noch Exponent sind gleich, also geht es nicht.

## Selbsttest

> [!AUFGABE] Aufgabe 1
> Berechne: a) $(-2)^5$ b) $-2^4$ c) $\left(\frac{2}{3}\right)^{-2}$ d) $5^0 - 5^{-1}$

> [!ANSATZ]
> Bei b) gibt es keine Klammer um $-2$.

> [!LOESUNG]
> a) $-32$ b) $-16$ c) $\left(\frac{3}{2}\right)^2 = \frac{9}{4}$ d) $1 - \frac{1}{5} = \frac{4}{5}$

> [!AUFGABE] Aufgabe 2
> Vereinfache $\frac{(x^2 y)^3}{x^4 y^{-1}}$.

> [!ANSATZ]
> Erst die Klammer: Der Exponent $3$ gilt für beide Faktoren.

> [!LOESUNG]
> $\frac{x^6 y^3}{x^4 y^{-1}} = x^{6 - 4} \cdot y^{3 - (-1)} = x^2 y^4$ für $x, y \ne 0$

> [!AUFGABE] Aufgabe 3
> Schreibe als Potenz von $3$: $\frac{9^4 \cdot 27}{81}$

> [!ANSATZ]
> $9 = 3^2$, $27 = 3^3$, $81 = 3^4$

> [!LOESUNG]
> $\frac{3^8 \cdot 3^3}{3^4} = 3^{8 + 3 - 4} = 3^7$

> [!AUFGABE] Aufgabe 4
> Berechne $\big((3 - 5)^3 + 10\big)^2 : 4^{-1}$.

> [!ANSATZ]
> Teilen durch $4^{-1} = \frac{1}{4}$ heißt mit $4$ malnehmen.

> [!LOESUNG]
> $(-2)^3 + 10 = 2$, $\;2^2 = 4$, $\;4 : \frac{1}{4} = 16$

## Checkliste – das kann ich

- [ ] Ich kenne die fünf Potenzgesetze und kann sie durch Abzählen begründen.
- [ ] Ich rechne mit den Exponenten $0$ und $-n$.
- [ ] Ich unterscheide $-3^2$ und $(-3)^2$.
- [ ] Ich schiebe negative Exponenten ins andere Stockwerk.
- [ ] Ich zerlege Zahlen in Potenzen, um Terme ohne Taschenrechner zu vereinfachen.
- [ ] Ich fasse Potenzen nie über ein Plus hinweg zusammen.

## Test

> [!FRAGE]
> Was ist $a^3 \cdot a^4$?
> - [x] $a^7$
> - [ ] $a^{12}$
> - [ ] $2a^7$
> - [ ] $a^{34}$
>
> Drei Faktoren und vier Faktoren sind sieben. $a^{12}$ wäre $(a^3)^4$, dort werden die Exponenten multipliziert.

> [!FRAGE]
> Was ist $-4^2$?
> - [ ] $16$
> - [x] $-16$
> - [ ] $8$
> - [ ] $-8$
>
> Ohne Klammer gilt die Potenz nur für die $4$: $-(4^2) = -16$. $16$ wäre $(-4)^2$.

> [!FRAGE]
> Was ist $\left(\frac{1}{2}\right)^{-3}$?
> - [ ] $-\frac{1}{8}$
> - [ ] $\frac{1}{8}$
> - [x] $8$
> - [ ] $-6$
>
> Der negative Exponent dreht den Bruch um: $2^3 = 8$. $\frac{1}{8}$ kommt heraus, wenn man das Minus ignoriert.

> [!FRAGE]
> Welcher Term lässt sich **nicht** zu einer einzigen Potenz zusammenfassen?
> - [ ] $2^3 \cdot 2^5$
> - [ ] $4^3 \cdot 5^3$
> - [x] $x^2 + x^3$
> - [ ] $(x^2)^3$
>
> Für Summen gibt es kein Potenzgesetz. Die anderen ergeben $2^8$, $20^3$ und $x^6$.

> [!FRAGE]
> Was ist $\frac{x^{-2}}{x^{-5}}$ für $x \ne 0$?
> - [ ] $x^{-7}$
> - [x] $x^{3}$
> - [ ] $x^{-3}$
> - [ ] $x^{10}$
>
> $-2 - (-5) = 3$. $x^{-7}$ entsteht, wenn man die Exponenten addiert, statt sie abzuziehen.

> [!FRAGE]
> Was ist $(3^2)^3$?
> - [ ] $3^5$
> - [x] $3^6$
> - [ ] $9^6$
> - [ ] $3^8$
>
> Bei der Potenz einer Potenz werden die Exponenten multipliziert: $2 \cdot 3 = 6$. $3^5$ wäre $3^2 \cdot 3^3$.

> [!FRAGE]
> Was gilt für $0^0$ im Kurs?
> - [ ] Es ist $0$.
> - [ ] Es ist $1$.
> - [x] Es ist nicht definiert.
> - [ ] Es ist unendlich.
>
> „Hoch $0$ ist $1$“ gilt nur für $x \ne 0$. Bei $0^0$ widersprechen sich zwei Regeln, deshalb lässt man den Wert offen.

> [!FRAGE]
> Was ist $2^4 \cdot 5^4$?
> - [ ] $7^4$
> - [ ] $10^8$
> - [x] $10^4$
> - [ ] $7^8$
>
> Gleicher Exponent: $(2 \cdot 5)^4 = 10^4 = 10000$. $10^8$ entsteht, wenn man zusätzlich die Exponenten addiert.
