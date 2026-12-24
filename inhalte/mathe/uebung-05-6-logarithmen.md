---
titel: Logarithmenrechnung
typ: uebung
uebung: 5
teil: 6
datum: 2026-12-24
kurz: Vorlesung Thema 4.7 – der Logarithmus als Frage „hoch wie viel?“, die Rechenregeln, Basiswechsel und Ungleichungen, bei denen sich das Zeichen dreht.
---

## Worum geht's?

Der Logarithmus beantwortet eine einzige Frage: **„Hoch wie viel?“** $\log_2 8$ fragt: „$2$ hoch wie viel ist $8$?“ Antwort: $3$. Wer sich das bei jedem Logarithmus vorsagt, braucht viel weniger auswendig zu lernen. Gebraucht wird er überall, wo die Unbekannte im Exponenten steht, z. B. bei der Frage, wann sich ein Guthaben verdoppelt hat.

## Begriffe

> [!DEFINITION] Logarithmus
> $x = \log_a b$ ist der **Exponent**, mit dem man die **Basis** $a$ potenzieren muss, um den **Numerus** $b$ zu erhalten:
> $$
> x = \log_a b \quad\Leftrightarrow\quad a^x = b \qquad (a > 0,\; a \ne 1,\; b > 0)
> $$

> [!TIPP] Bild im Kopf: die Basis wandert
> Bei $\log_2 8 = 3$ steht die Basis $2$ unten. Lies im Uhrzeigersinn: „$2$ hoch $3$ ist $8$“. Die Basis bleibt immer die Basis, egal in welcher Schreibweise.

> [!DEFINITION] Numerus
> Die Zahl, von der man den Logarithmus nimmt, das $b$ in $\log_a b$. Sie muss **positiv** sein.

| Zeichen | Basis | Name |
|---|---|---|
| $\lg$ | $10$ | **Zehnerlogarithmus**, dekadischer Logarithmus |
| $\ln$ | $e \approx 2{,}718$ | **natürlicher Logarithmus** |
| $\text{ld}$ | $2$ | **binärer Logarithmus** (logarithmus dualis) |

Alle Logarithmen zur selben Basis bilden das **Logarithmensystem** zu dieser Basis.

**Drei Fragen, eine Gleichung** ($a^n = b$):

| gesucht | Rechenart | Beispiel |
|---|---|---|
| $b$ | Potenzieren | $2^3 = 8$ |
| $a$ | Wurzelziehen: $a = \sqrt[n]{b}$ | $\sqrt[3]{8} = 2$ |
| $n$ | Logarithmieren: $n = \log_a b$ | $\log_2 8 = 3$ |

## Formeln & Regeln

> [!FORMEL] Sonderfälle
> - $\log_a a = 1$, denn $a^1 = a$
> - $\log_a 1 = 0$, denn $a^0 = 1$
> - $\log_a a^n = n$ und $a^{\log_a b} = b$

> [!FORMEL] Rechenregeln ($x, y > 0$)
> | Regel | Formel | Beispiel |
> |---|---|---|
> | Produkt | $\log_a (x \cdot y) = \log_a x + \log_a y$ | $\lg 5000 = \lg 5 + 3$ |
> | Quotient | $\log_a \frac{x}{y} = \log_a x - \log_a y$ | $\lg 0{,}07 = \lg 7 - 2$ |
> | Potenz | $\log_a (x^z) = z \cdot \log_a x$ | $\ln e^5 = 5$ |
> | Wurzel | $\log_a \sqrt[n]{x} = \frac{1}{n} \log_a x$ | $\lg \sqrt{10} = \frac{1}{2}$ |

> [!MERKE] Eine Stufe leichter
> Der Logarithmus macht aus **mal** ein **plus**, aus **geteilt** ein **minus** und aus **hoch** ein **mal**. Das ist kein Zufall: Ein Logarithmus **ist** ein Exponent, und Exponenten rechnen genau so (Teil 4).

> [!FORMEL] Basiswechsel (Umrechnung)
> $$
> \log_b y = \frac{\log_a y}{\log_a b} = \frac{\ln y}{\ln b} = \frac{\lg y}{\lg b}
> $$
> Das $y$ steht **oben** (hoch) und die Basis $b$ **unten**, genau wie beim Schreiben von $\log_b y$.

> [!FORMEL] Monotonie
> | | Basis $b > 1$ (z. B. $\lg$, $\ln$) | Basis $0 < b < 1$ |
> |---|---|---|
> | Ordnung | $\log_b x < \log_b y \Leftrightarrow x < y$ | $\log_b x < \log_b y \Leftrightarrow x > y$, Zeichen dreht sich |
> | $0 < x < 1$ | Logarithmus negativ | Logarithmus positiv |
> | $x = 1$ | $0$ | $0$ |
> | $x > 1$ | Logarithmus positiv | Logarithmus negativ |

![Zwei Kurven durch den Punkt 1 auf der x-Achse: Für Basis größer als 1 steigt sie, für Basis zwischen 0 und 1 fällt sie](bild:log-kurven "Jede Logarithmuskurve geht durch $(1 \mid 0)$. Links von $0$ gibt es keine Kurve, weil der Numerus positiv sein muss.")

## So gehst du vor

**Logarithmus ohne Taschenrechner bestimmen**

1. Frage aufschreiben: „Basis hoch wie viel ist der Numerus?“
2. Numerus als Potenz der Basis schreiben.
3. Exponent ablesen. Bei Brüchen ist er negativ, bei Wurzeln ein Bruch.

**Gleichung mit $x$ im Exponenten lösen**

1. Auf die Form $a^x = b$ bringen.
2. Beide Seiten logarithmieren (mit $\lg$ oder $\ln$, egal).
3. Den Exponenten nach vorn holen: $x \cdot \lg a = \lg b$.
4. Teilen: $x = \frac{\lg b}{\lg a}$. Bei Ungleichungen: Ist $\lg a < 0$ (also $a < 1$), **dreht sich das Zeichen**.

**Mehrere Logarithmen zu einem zusammenfassen**

1. Faktoren in den Exponenten schieben: $2 \lg x = \lg x^2$.
2. Plus wird mal, minus wird geteilt.
3. Zahlen umschreiben: $1 = \lg 10$, $2 = \lg 100$.

## Beispiele

> [!BEISPIEL] Vorlesungsübung 4.14 – den Numerus finden
> - a) $4 = \log_3 x \Rightarrow x = 3^4 = 81$
> - b) $0{,}5 = \log_9 x \Rightarrow x = 9^{1/2} = 3$
> - c) $\frac{2}{3} = \log_8 x \Rightarrow x = 8^{2/3} = 4$
> - d) $-2 = \log_{1/3} x \Rightarrow x = \left(\frac{1}{3}\right)^{-2} = 9$

> [!BEISPIEL] Vorlesungsübung 4.15 – berechnen und vereinfachen
> - a) $\lg 5000 = \lg(5 \cdot 10^3) = \lg 5 + 3 \approx 3{,}699$
> - b) $\lg 0{,}07 = \lg(7 \cdot 10^{-2}) = \lg 7 - 2 \approx -1{,}155$
> - c) $\lg 100 - \lg \frac{1}{100} = 2 - (-2) = 4$
> - d) $\lg \frac{a \cdot b}{c} = \lg a + \lg b - \lg c$
> - e) $\lg \frac{a + b}{10} = \lg(a + b) - 1$. Weiter geht es nicht, $\lg(a + b)$ bleibt stehen.
> - f) $\lg \left(\frac{2}{3}\right)^5 = 5(\lg 2 - \lg 3) \approx -0{,}880$

> [!BEISPIEL] Summe erst in ein Produkt verwandeln
> $$
> \lg \sqrt[4]{a^2 - b^2} = \frac{1}{4} \lg\big((a + b)(a - b)\big) = \frac{1}{4} \lg(a + b) + \frac{1}{4} \lg(a - b)
> $$
> Das klappt nur, weil $a^2 - b^2$ die dritte binomische Formel ist (für $a > b > 0$).

> [!BEISPIEL] Zusammenfassen
> $2 \lg x - \frac{1}{2} \lg y + \lg 10 = \lg x^2 - \lg \sqrt{y} + \lg 10 = \lg \frac{10x^2}{\sqrt{y}}$ für $x, y > 0$

> [!BEISPIEL] Exponential-Ungleichungen
> - $2^x > 10 \;\Leftrightarrow\; x \cdot \lg 2 > 1 \;\Leftrightarrow\; x > \frac{1}{\lg 2} \approx 3{,}32$. Es wird durch $\lg 2 > 0$ geteilt, das Zeichen bleibt.
> - $0{,}5^x < 0{,}1 \;\Leftrightarrow\; x \cdot \lg 0{,}5 < -1 \;\Leftrightarrow\; x > \frac{-1}{\lg 0{,}5} \approx 3{,}32$. Es wird durch $\lg 0{,}5 < 0$ geteilt, das Zeichen **dreht sich**.

## Typische Fehler

> [!ACHTUNG]
> - $\lg(a + b) = \lg a + \lg b$ rechnen. Die Regel gilt für **Produkte**: $\lg(a \cdot b) = \lg a + \lg b$.
> - $\frac{\lg x}{\lg y}$ mit $\lg \frac{x}{y}$ verwechseln. Das erste ist ein Basiswechsel, das zweite wird zu $\lg x - \lg y$.
> - Logarithmen von $0$ oder negativen Zahlen bilden. $\lg 0$ gibt es nicht.
> - Bei $\lg 0{,}5$ das Minus übersehen: Logarithmen von Zahlen zwischen $0$ und $1$ sind bei $\lg$ und $\ln$ **negativ**.
> - $(\lg x)^2$ und $\lg x^2$ gleichsetzen. Nur beim zweiten darf die $2$ nach vorn.

## Selbsttest

> [!AUFGABE] Aufgabe 1
> Bestimme im Kopf: a) $\log_2 32$ b) $\log_5 \frac{1}{25}$ c) $\log_4 2$ d) $\ln e^{-3}$ e) $\lg 0{,}001$

> [!ANSATZ]
> „Basis hoch wie viel?“ Bei c) hilft: $2 = \sqrt{4}$.

> [!LOESUNG]
> a) $5$ b) $-2$ c) $\frac{1}{2}$ d) $-3$ e) $-3$

> [!AUFGABE] Aufgabe 2
> Fasse zu einem Logarithmus zusammen: $3 \lg 2 + \lg 5 - \lg 4$

> [!ANSATZ]
> $3 \lg 2 = \lg 2^3$

> [!LOESUNG]
> $\lg \frac{8 \cdot 5}{4} = \lg 10 = 1$

> [!AUFGABE] Aufgabe 3
> Löse $3^{x + 1} = 81$ und $5^x = 20$ (das zweite Ergebnis als Bruch von Logarithmen).

> [!ANSATZ]
> $81$ ist eine Potenz von $3$. Beim zweiten hilft Logarithmieren.

> [!LOESUNG]
> $3^{x + 1} = 3^4 \Rightarrow x = 3$. $\;5^x = 20 \Rightarrow x = \frac{\lg 20}{\lg 5}$

> [!AUFGABE] Aufgabe 4
> Löse $\left(\frac{1}{2}\right)^x \ge 8$ ohne Taschenrechner.

> [!ANSATZ]
> Schreib beide Seiten als Potenz von $2$.

> [!LOESUNG]
> $2^{-x} \ge 2^3 \Leftrightarrow -x \ge 3 \Leftrightarrow x \le -3$. Probe mit $x = -3$: $\left(\frac{1}{2}\right)^{-3} = 8$ ✓

## Checkliste – das kann ich

- [ ] Ich übersetze $\log_a b = x$ in $a^x = b$ und zurück.
- [ ] Ich bestimme einfache Logarithmen im Kopf.
- [ ] Ich kenne $\lg$, $\ln$ und $\text{ld}$ mit Namen und Basis.
- [ ] Ich wende Produkt-, Quotienten- und Potenzregel in beide Richtungen an.
- [ ] Ich löse Gleichungen mit der Unbekannten im Exponenten.
- [ ] Ich weiß, wann sich bei Exponential-Ungleichungen das Zeichen dreht.

## Test

> [!FRAGE]
> Was ist $\log_3 81$?
> - [ ] $27$
> - [x] $4$
> - [ ] $3$
> - [ ] $\frac{1}{4}$
>
> $3^4 = 81$. $27$ entsteht, wenn man durch $3$ teilt, statt nach dem Exponenten zu fragen.

> [!FRAGE]
> Welche Regel ist richtig ($x, y > 0$)?
> - [ ] $\lg(x + y) = \lg x + \lg y$
> - [x] $\lg(x \cdot y) = \lg x + \lg y$
> - [ ] $\lg(x \cdot y) = \lg x \cdot \lg y$
> - [ ] $\lg \frac{x}{y} = \frac{\lg x}{\lg y}$
>
> Aus mal wird plus. Für $\lg(x + y)$ gibt es keine Regel, und $\frac{\lg x}{\lg y}$ ist ein Basiswechsel.

> [!FRAGE]
> Was ist $\log_a 1$ für jede erlaubte Basis $a$?
> - [x] $0$
> - [ ] $1$
> - [ ] $a$
> - [ ] nicht definiert
>
> $a^0 = 1$. $1$ wäre $\log_a a$.

> [!FRAGE]
> Für welche $x$ ist $\lg(x - 3)$ definiert?
> - [ ] $x \ge 3$
> - [x] $x > 3$
> - [ ] $x \ne 3$
> - [ ] für alle $x$
>
> Der Numerus muss **positiv** sein, also $x - 3 > 0$. Bei $x = 3$ stünde dort $\lg 0$, und das gibt es nicht. $\ge$ gilt nur bei Wurzeln.

> [!FRAGE]
> Wie heißt der Logarithmus zur Basis $e$?
> - [ ] dekadischer Logarithmus
> - [ ] binärer Logarithmus
> - [x] natürlicher Logarithmus
> - [ ] Numerus
>
> $\ln = \log_e$. Dekadisch gehört zur Basis $10$, binär zur Basis $2$, und der Numerus ist die Zahl, die man logarithmiert.

> [!FRAGE]
> Du teilst die Ungleichung $x \cdot \lg 0{,}2 < 1$ durch $\lg 0{,}2$. Was passiert?
> - [ ] Das Zeichen bleibt, weil $0{,}2$ positiv ist.
> - [x] Das Zeichen dreht sich, weil $\lg 0{,}2$ negativ ist.
> - [ ] Man darf nicht teilen, weil $\lg 0{,}2 = 0$ ist.
> - [ ] Aus $<$ wird $=$.
>
> Zahlen zwischen $0$ und $1$ haben einen negativen Zehnerlogarithmus. Entscheidend ist das Vorzeichen des Logarithmus, nicht das der Zahl selbst.

> [!FRAGE]
> Wie lautet $2 \lg x + \lg y$ als ein Logarithmus ($x, y > 0$)?
> - [ ] $\lg(2xy)$
> - [ ] $\lg(x + y)^2$
> - [x] $\lg(x^2 y)$
> - [ ] $2 \lg(xy)$
>
> Der Faktor $2$ wird zum Exponenten, aus plus wird mal. Bei $\lg(2xy)$ wurde die $2$ in den Numerus statt in den Exponenten geschrieben.

> [!FRAGE]
> Wie löst man $4^x = 7$?
> - [ ] $x = \frac{7}{4}$
> - [ ] $x = \sqrt[4]{7}$
> - [ ] $x = \lg 7 - \lg 4$
> - [x] $x = \frac{\lg 7}{\lg 4}$
>
> Logarithmieren ergibt $x \cdot \lg 4 = \lg 7$, dann teilen. $\lg 7 - \lg 4$ wäre $\lg \frac{7}{4}$, die Wurzel gehört zu $x^4 = 7$.
