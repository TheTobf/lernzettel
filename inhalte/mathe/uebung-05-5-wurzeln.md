---
titel: Wurzelrechnung
typ: uebung
uebung: 5
teil: 5
datum: 2026-12-24
kurz: Vorlesung Thema 4.6 – Wurzeln als Potenzen mit Bruch im Exponenten, wann es keine reelle Wurzel gibt und warum √9 nicht ±3 ist.
---

## Worum geht's?

Die Wurzel macht eine Potenz rückgängig: „Welche Zahl hoch $n$ ergibt $x$?“ Der wichtigste Trick: **Schreib jede Wurzel als Potenz mit Bruch im Exponenten.** Dann gelten alle Regeln aus Teil 4, und du brauchst fast nichts Neues zu lernen.

## Begriffe

> [!DEFINITION] n-te Wurzel
> $\sqrt[n]{x}$ ist die Zahl, die hoch $n$ wieder $x$ ergibt. Als Potenz: $\sqrt[n]{x} = x^{1/n}$. $n$ heißt **Ordnung** der Wurzel (auch Wurzelexponent), $x$ heißt **Radikand**. Für $n = 2$ schreibt man $\sqrt{x}$, die **Quadratwurzel**.

> [!DEFINITION] Hauptwurzel
> Bei gerader Ordnung meint das Wurzelzeichen immer die **nicht-negative** Lösung: $\sqrt{9} = 3$, nie $-3$.

| Ordnung $n$ | Radikand | Wurzel in $\mathbb{R}$ | Beispiel |
|---|---|---|---|
| gerade | $x > 0$ | eine, positiv | $\sqrt{16} = 4$ |
| gerade | $x < 0$ | **keine** | $\sqrt{-9}$ gibt es in $\mathbb{R}$ nicht |
| ungerade | $x > 0$ | eine, positiv | $\sqrt[3]{8} = 2$ |
| ungerade | $x < 0$ | eine, negativ | $\sqrt[3]{-8} = -2$ |
| egal | $x = 0$ | $0$ | $\sqrt[5]{0} = 0$ |

## Formeln & Regeln

> [!FORMEL] Wurzel als Potenz
> $$
> x^{m/n} = \sqrt[n]{x^m} = \left(\sqrt[n]{x}\right)^m \qquad\qquad x^{-m/n} = \frac{1}{\sqrt[n]{x^m}} \qquad (x > 0)
> $$
> Merksatz: Der **Nenner** steht unten an der **Wurzel**, denn auch bei Pflanzen ist die Wurzel unten.

> [!FORMEL] Rechnen mit Wurzeln (gleiche Ordnung, $x, y \ge 0$)
> - $\sqrt[n]{x \cdot y} = \sqrt[n]{x} \cdot \sqrt[n]{y}$
> - $\sqrt[n]{\frac{x}{y}} = \frac{\sqrt[n]{x}}{\sqrt[n]{y}}$ für $y > 0$

> [!MERKE] Wurzel oder Gleichung?
> - $\sqrt{9} = 3$ ist eine **Rechnung** mit genau einem Ergebnis.
> - $x^2 = 9$ ist eine **Gleichung** mit zwei Lösungen: $x = \pm\sqrt{9} = \pm 3$.
> - Deshalb gilt $\sqrt{x^2} = |x|$ und nicht $x$: Für $x = -3$ ist $\sqrt{(-3)^2} = \sqrt{9} = 3$.

![Die Parabel y gleich x Quadrat schneidet die Höhe 9 bei minus 3 und bei 3, nur die 3 ist die Wurzel aus 9](bild:wurzel-gleichung "Die Höhe $9$ wird zweimal erreicht: bei $-3$ und bei $3$. Das Zeichen $\sqrt{9}$ meint nur die rechte Stelle.")

## So gehst du vor

**Wurzeln vereinfachen**

1. Definitionsbereich prüfen: Gerade Ordnung verlangt Radikand $\ge 0$.
2. Alles als Potenz schreiben.
3. Potenzgesetze anwenden, Brüche im Exponenten addieren oder kürzen.
4. Am Ende bei Bedarf in die Wurzelschreibweise zurück.

**Teilweise die Wurzel ziehen (ohne Taschenrechner)**

1. Die größte Quadratzahl suchen, die im Radikanden steckt: $72 = 36 \cdot 2$.
2. Aufteilen: $\sqrt{72} = \sqrt{36} \cdot \sqrt{2} = 6\sqrt{2}$.

**Nenner von Wurzeln befreien**

Mit der Wurzel erweitern: $\frac{6}{\sqrt{3}} = \frac{6\sqrt{3}}{3} = 2\sqrt{3}$

## Beispiele

> [!BEISPIEL] Vorlesungsübung 4.12
> - a) $\sqrt{4} = 4^{1/2} = 2$
> - b) $\sqrt[3]{8} = 8^{1/3} = 2$
> - c) $\sqrt[3]{-8} = -2$, denn $(-2)^3 = -8$ (ungerade Ordnung)
> - d) $\sqrt{-9}$ ist in $\mathbb{R}$ **nicht definiert** (gerade Ordnung, negativer Radikand)
> - e) $\sqrt[5]{0} = 0$
> - f) $\sqrt[5]{-32} = -2$

> [!BEISPIEL] Vorlesungsübung 4.13
> - a) $\sqrt{12} \cdot \sqrt{3} = \sqrt{36} = 6$
> - b) $\sqrt[4]{x^8 \cdot y^6} = x^{8/4} \cdot y^{6/4} = x^2 \cdot y^{3/2} = x^2 y \sqrt{y}$ für $y \ge 0$. Für beliebige reelle $y$ schreibt man $x^2 \cdot |y|^{3/2}$, denn eine gerade Wurzel ist nie negativ.
> - c) $\sqrt[3]{\frac{125}{x^2}} = \frac{5}{x^{2/3}} = 5x^{-2/3}$ für $x \ne 0$

> [!BEISPIEL] Rationale Exponenten im Kopf
> - $8^{2/3} = \left(\sqrt[3]{8}\right)^2 = 2^2 = 4$ – erst die Wurzel ziehen, dann potenzieren, so bleiben die Zahlen klein.
> - $4^{-1/2} = \frac{1}{\sqrt{4}} = \frac{1}{2}$
> - $27^{4/3} = 3^4 = 81$

> [!BEISPIEL] Verschiedene Wurzeln zusammenfassen
> Für $a > 0$:
> $$
> \frac{a^{2/3} \cdot \sqrt[3]{a}}{(a^{-1})^2} = \frac{a^{2/3 + 1/3}}{a^{-2}} = \frac{a}{a^{-2}} = a^3
> $$

## Typische Fehler

> [!ACHTUNG]
> - $\sqrt{a + b} = \sqrt{a} + \sqrt{b}$ rechnen. Probe: $\sqrt{9 + 16} = \sqrt{25} = 5$, aber $3 + 4 = 7$.
> - $\sqrt{a^2 + b^2} = a + b$ schreiben. Aus demselben Grund falsch.
> - $\sqrt{9} = \pm 3$ schreiben. Das $\pm$ kommt nur bei der Gleichung $x^2 = 9$.
> - $\sqrt{x^2} = x$ schreiben. Richtig ist $|x|$.
> - Bei $x^{m/n}$ Zähler und Nenner verwechseln: Der Nenner ist die Wurzel.

## Selbsttest

> [!AUFGABE] Aufgabe 1
> Berechne: a) $16^{3/4}$ b) $\sqrt[3]{-27}$ c) $25^{-1/2}$ d) $\sqrt{50} \cdot \sqrt{2}$

> [!ANSATZ]
> a) Erst die vierte Wurzel aus $16$. d) Unter eine Wurzel ziehen.

> [!LOESUNG]
> a) $2^3 = 8$ b) $-3$ c) $\frac{1}{5}$ d) $\sqrt{100} = 10$

> [!AUFGABE] Aufgabe 2
> Ziehe teilweise die Wurzel: a) $\sqrt{48}$ b) $\sqrt{200}$ c) $\sqrt{27} + \sqrt{12}$

> [!ANSATZ]
> Suche Quadratzahlen: $48 = 16 \cdot 3$.

> [!LOESUNG]
> - a) $4\sqrt{3}$
> - b) $\sqrt{100 \cdot 2} = 10\sqrt{2}$
> - c) $3\sqrt{3} + 2\sqrt{3} = 5\sqrt{3}$

> [!AUFGABE] Aufgabe 3
> Für welche $x$ ist $\sqrt{6 - 2x}$ definiert?

> [!ANSATZ]
> Der Radikand muss $\ge 0$ sein. Achte beim Teilen auf das Zeichen.

> [!LOESUNG]
> $6 - 2x \ge 0 \Leftrightarrow -2x \ge -6 \Leftrightarrow x \le 3$, also $x \in (-\infty; 3]$

> [!AUFGABE] Aufgabe 4
> Vereinfache $\sqrt{x} \cdot \sqrt[4]{x^2}$ für $x \ge 0$.

> [!ANSATZ]
> $\sqrt[4]{x^2} = x^{2/4}$

> [!LOESUNG]
> $x^{1/2} \cdot x^{1/2} = x$

## Checkliste – das kann ich

- [ ] Ich schreibe Wurzeln als Potenzen mit Bruch im Exponenten und zurück.
- [ ] Ich weiß, wann eine Wurzel in $\mathbb{R}$ existiert.
- [ ] Ich erkläre den Unterschied zwischen $\sqrt{9} = 3$ und $x^2 = 9$.
- [ ] Ich ziehe teilweise die Wurzel ($\sqrt{72} = 6\sqrt{2}$).
- [ ] Ich teile Wurzeln nie über ein Plus auf.
- [ ] Ich bestimme den Definitionsbereich von Wurzeltermen.

## Test

> [!FRAGE]
> Was ist $\sqrt{25}$?
> - [x] $5$
> - [ ] $\pm 5$
> - [ ] $-5$
> - [ ] $12{,}5$
>
> Das Wurzelzeichen meint die Hauptwurzel, also nur den nicht-negativen Wert. $\pm 5$ sind die Lösungen der Gleichung $x^2 = 25$.

> [!FRAGE]
> Welcher Ausdruck ist in $\mathbb{R}$ nicht definiert?
> - [ ] $\sqrt[3]{-64}$
> - [x] $\sqrt[4]{-16}$
> - [ ] $\sqrt{0}$
> - [ ] $-\sqrt{16}$
>
> Gerade Ordnung und negativer Radikand geht nicht. $\sqrt[3]{-64} = -4$ ist erlaubt, und bei $-\sqrt{16} = -4$ steht das Minus vor der Wurzel.

> [!FRAGE]
> Was ist $27^{2/3}$?
> - [ ] $18$
> - [x] $9$
> - [ ] $81$
> - [ ] $3$
>
> Dritte Wurzel aus $27$ ist $3$, zum Quadrat $9$. Bei $18$ wurde der Exponent als Faktor behandelt, bei $3$ das Quadrieren vergessen.

> [!FRAGE]
> Was ist $\sqrt{x^2}$ für alle $x \in \mathbb{R}$?
> - [ ] $x$
> - [ ] $\pm x$
> - [x] $|x|$
> - [ ] $x^4$
>
> Für $x = -3$ kommt $3$ heraus, nicht $-3$. Nur für $x \ge 0$ darf man $x$ schreiben.

> [!FRAGE]
> Welche Umformung ist richtig (alle Zahlen positiv)?
> - [ ] $\sqrt{a + b} = \sqrt{a} + \sqrt{b}$
> - [ ] $\sqrt{a^2 + b^2} = a + b$
> - [x] $\sqrt{a \cdot b} = \sqrt{a} \cdot \sqrt{b}$
> - [ ] $\sqrt{a} \cdot \sqrt{b} = \sqrt{a + b}$
>
> Wurzeln darf man über mal und geteilt aufteilen, nie über plus oder minus. Gegenbeispiel: $\sqrt{9 + 16} = 5 \ne 7$.

> [!FRAGE]
> Wie schreibt man $\frac{1}{\sqrt[3]{x^2}}$ als Potenz ($x > 0$)?
> - [ ] $x^{-3/2}$
> - [x] $x^{-2/3}$
> - [ ] $x^{2/3}$
> - [ ] $x^{-6}$
>
> Die Ordnung $3$ steht im Nenner des Exponenten, die Potenz $2$ im Zähler, der Bruch davor macht das Minus. $x^{-3/2}$ vertauscht Zähler und Nenner.

> [!FRAGE]
> Was ist $\sqrt{45}$ teilweise gezogen?
> - [ ] $9\sqrt{5}$
> - [x] $3\sqrt{5}$
> - [ ] $5\sqrt{3}$
> - [ ] $15\sqrt{3}$
>
> $45 = 9 \cdot 5$, also $\sqrt{9} \cdot \sqrt{5} = 3\sqrt{5}$. Bei $9\sqrt{5}$ wurde die Wurzel aus $9$ vergessen.
