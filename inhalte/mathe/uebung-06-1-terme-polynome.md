---
titel: "Terme und Polynome: Begriffe, Grad, Rechnen"
typ: uebung
uebung: 6
teil: 1
datum: 2026-12-24
kurz: Vorlesung Themen 5.1 bis 5.4 – Term oder nicht, Polynom oder nicht, den Grad bestimmen, addieren und multiplizieren. Dazu Gruppe, Ring und Körper für den Lückentext.
---

## Worum geht's?

Polynome sind die einfachsten Rechenausdrücke mit Variablen: nur plus, minus und mal. Sie beschreiben Kosten, Erlöse und viele Kurven. Dieser Zettel klärt die Begriffe, die in den Kurztests gern gefragt werden, und übt das Rechnen. Nullstellen kommen in Teil 2, Brüche mit Polynomen in den Teilen 3 und 4.

## Begriffe

> [!DEFINITION] Term
> Eine **sinnvolle** mathematische Zeichenreihe **ohne Relationszeichen** ($=, <, \le, \dots$).

| Term | kein Term | warum nicht |
|---|---|---|
| $4 + \frac{5}{8}$ | $3 < 5$ | enthält ein Relationszeichen |
| $a^2 - b^2$ | $2x = 7$ | enthält ein Relationszeichen |
| $\sqrt{x} + 1$ | $27 +$ | unvollständig, also nicht sinnvoll |

**Klassen von Termen**, von eng nach weit:

| Klasse | Was darf mit der Variablen passieren? | Beispiel |
|---|---|---|
| **ganzrational** (Polynom) | $+, -, \cdot$ endlich oft | $3x^2 - 2x + 1$ |
| **gebrochen-rational** | zusätzlich teilen | $\frac{1}{2x + 4}$ |
| **algebraisch** | zusätzlich Wurzeln ziehen | $\sqrt{x} + 2$ |
| **irrational** | nicht nur rationale Rechenarten oder unendlich viele davon | $\sqrt{x}$ |
| **transzendent** | nicht mit endlich vielen algebraischen Schritten erzeugbar | $e^x$, $\ln x$, $\sin x$ |

> [!DEFINITION] Polynom
> Ein ganzrationaler Ausdruck der Form
> $$
> a_n x^n + a_{n-1} x^{n-1} + \dots + a_1 x + a_0 \qquad (a_n \ne 0)
> $$
> Erlaubt sind nur **nichtnegative, ganzzahlige** Exponenten bei der Variablen.

> [!DEFINITION] Koeffizient
> Die Zahl $a_i$ vor einer Potenz der Variablen. Der vor der höchsten Potenz, $a_n$, heißt **Leitkoeffizient**. Das $a_0$ ohne Variable nennt man Absolutglied.

> [!DEFINITION] Glied
> Ein einzelner Summand des Polynoms. Der Exponent der Variablen ist der **Grad des Gliedes**.

> [!DEFINITION] Grad des Polynoms
> Der **höchste** Exponent, der vorkommt. $-7x^3 + 2x^2 + 3$ hat Grad $3$. Bei mehreren Variablen zählt pro Glied die **Summe der Exponenten**: $2x^2 y$ hat Grad $2 + 1 = 3$.

## Formeln & Regeln

> [!MERKE] Polynom-Check in einem Satz
> Steht die **Variable** unter einer Wurzel, im Nenner oder im Exponenten? Dann ist es kein Polynom. Bei den **Zahlen** davor ist dagegen alles erlaubt: $\sqrt{10}$, $\frac{1}{3}x^2$ und $\frac{4x}{2}$ sind in Ordnung.

> [!FORMEL] Rechnen und Grad
> | Rechenart | So geht es | Grad des Ergebnisses |
> |---|---|---|
> | $+$ und $-$ | **gliedweise**: nur Koeffizienten gleicher Potenzen | **höchstens** der größere der beiden Grade |
> | $\cdot$ | jedes Glied mit jedem Glied (Distributivgesetz) | genau **$n + m$** |
> | $:$ | führt meist aus den Polynomen heraus | gebrochen-rationaler Ausdruck |
>
> Beim Addieren sinkt der Grad, wenn sich die höchsten Glieder **aufheben**.

> [!TIPP] Schneller Test beim Multiplizieren
> Zähl vorher die Produkte: Ein Polynom mit $2$ Gliedern mal eins mit $3$ Gliedern gibt $2 \cdot 3 = 6$ Produkte. Hast du nur fünf aufgeschrieben, fehlt eins.

## So gehst du vor

**Polynom oder nicht?**

1. Steht ein Relationszeichen da? Dann ist es nicht einmal ein Term.
2. Wurzeln und Brüche mit Variablen als Potenzen schreiben ($\sqrt{x} = x^{1/2}$, $\frac{1}{x} = x^{-1}$).
3. Sind alle Exponenten der Variablen $0, 1, 2, 3, \dots$? Dann Polynom.
4. Grad bestimmen: höchster Exponent, bei mehreren Variablen pro Glied addieren.

**Polynome multiplizieren**

1. Jedes Glied der ersten Klammer mit jedem der zweiten multiplizieren, Vorzeichen mitnehmen.
2. Nach Potenzen ordnen und zusammenfassen.
3. Kontrolle: Grad $= n + m$. Zusätzlich $x = 1$ in Aufgabe und Ergebnis einsetzen.

## Beispiele

> [!BEISPIEL] Vorlesungsübung 5.1 – Polynom oder nicht?
> | Ausdruck | Polynom? | Begründung |
> |---|---|---|
> | $2x^2 - 4x + \sqrt{10}$ | ja, Grad $2$ | $\sqrt{10}$ ist nur ein Koeffizient |
> | $(x + 2)^2 = x^2 + 4x + 4$ | nein | Gleichung, also kein Term |
> | $\sqrt{x} + 2$ | nein | $x^{1/2}$, Exponent nicht ganzzahlig |
> | $\frac{4x}{2} + \sqrt{2}\,xy^2 + \frac{1}{3}x^2 y + x$ | ja, Grad $3$ | $xy^2$ und $x^2 y$ haben beide Grad $3$ |
> | $\frac{1}{x}$ | nein | $x^{-1}$, negativer Exponent |
> | $x^{3/2} y^{1/2} - x^2 y^{-1} + 22$ | nein | Exponenten $\frac{3}{2}$, $\frac{1}{2}$ und $-1$ |

> [!BEISPIEL] Grad bei zwei Variablen
> $4x^2 y^4 - xy^4 + 2x^2 y + 14$: Die Glieder haben die Grade $6$, $5$, $3$ und $0$, das Polynom also Grad $6$.

> [!BEISPIEL] Vorlesungsübung 5.2 – addieren und subtrahieren
> **a)** $(2x^2 - 4x + 6) - (2x^2 - 8x - 4) = (2 - 2)x^2 + (-4 + 8)x + (6 + 4) = 4x + 10$
>
> Der Grad sinkt von $2$ auf $1$, weil sich die $x^2$-Glieder aufheben.
>
> **b)** $(2x^2 y - xy + 2x^3) - (x^2 y + 3xy^2 + y^3) = 2x^3 + x^2 y - 3xy^2 - y^3 - xy$
>
> Zusammenfassen lassen sich nur $2x^2 y$ und $-x^2 y$. $xy^2$ und $x^2 y$ sind verschiedene Glieder.

> [!BEISPIEL] Vorlesungsübung 5.3 – multiplizieren
> **a)** $(2x - 4)(x + 3) = 2x^2 + 6x - 4x - 12 = 2x^2 + 2x - 12$
>
> **b)** $(x + 1)(x^2 + 2x + 2) = x^3 + 2x^2 + 2x + x^2 + 2x + 2 = x^3 + 3x^2 + 4x + 2$
>
> Probe zu b) mit $x = 1$: $2 \cdot 5 = 10$ und $1 + 3 + 4 + 2 = 10$ ✓

## Exkurs: Gruppe, Ring, Körper

> [!DEFINITION] algebraische Struktur
> Eine Menge **zusammen mit** den Rechenarten, die auf ihr ausführbar sind.

> [!DEFINITION] Gruppe
> Eine Struktur mit **einer** Rechenart, die assoziativ ist, ein neutrales Element hat und in der jedes Element ein Inverses besitzt. Beispiel: $\mathbb{Z}$ mit $+$.

> [!DEFINITION] Ring
> Eine Struktur mit $+$ und $\cdot$, in der man addieren, subtrahieren und multiplizieren kann. Die Multiplikation muss **keine Eins** haben, nicht kommutativ und nicht umkehrbar sein. Beispiel: $\mathbb{Z}$.

> [!DEFINITION] Körper
> Eine Struktur, in der alle vier Grundrechenarten wie gewohnt funktionieren (außer Teilen durch $0$). Beispiele: $\mathbb{Q}$ und $\mathbb{R}$.

> [!DEFINITION] Polynomring
> Die Menge aller Polynome mit $+$ und $\cdot$, geschrieben $\mathbb{R}[x]$. Sie ist ein **kommutativer Ring mit Eins**, aber kein Körper: Teilt man zwei Polynome, kommt meist kein Polynom heraus.

> [!MERKE] Eselsbrücke: Was kann ich rückgängig machen?
> - $\mathbb{N}$: nichts (und es gibt keine $0$)
> - **Ring** $\mathbb{Z}$: das Addieren
> - **Körper** $\mathbb{Q}$, $\mathbb{R}$: das Addieren **und** das Multiplizieren

## Typische Fehler

> [!ACHTUNG]
> - $\sqrt{10}$ oder $\frac{1}{3}$ als Koeffizient für verboten halten. Entscheidend ist nur die Variable.
> - Eine Gleichung Polynom nennen. Sie ist nicht einmal ein Term.
> - Beim Subtrahieren nur das erste Vorzeichen der Klammer drehen.
> - Beim Addieren die Exponenten addieren: $x^2 + x^2 = 2x^2$, nicht $x^4$.
> - Bei mehreren Variablen den größten Einzelexponenten nehmen. $x^2 y^3$ hat Grad $5$, nicht $3$.

## Selbsttest

> [!AUFGABE] Aufgabe 1
> Polynom? Wenn ja, welcher Grad? a) $3x^4 - x + \frac{1}{2}$ b) $x^2 y^3 + 5xy - 2$ c) $\frac{2}{x^2} + x$ d) $(x - 1)(x + 4)$ e) $\sqrt[3]{x} - x$ f) $5$

> [!ANSATZ]
> Schreib verdächtige Stellen als Potenz. Eine Zahl allein ist $5x^0$.

> [!LOESUNG]
> a) ja, Grad $4$ b) ja, Grad $5$ c) nein ($x^{-2}$) d) ja, Grad $2$ ($x^2 + 3x - 4$) e) nein ($x^{1/3}$) f) ja, Grad $0$

> [!AUFGABE] Aufgabe 2
> Sag zuerst den Grad voraus, dann rechne: a) $(x^2 - 2x + 3)(2x - 1)$ b) $(x^3 + x) - (x^3 - 2)$

> [!ANSATZ]
> a) Es müssen $3 \cdot 2 = 6$ Produkte entstehen.

> [!LOESUNG]
> - a) Grad $3$: $2x^3 - x^2 - 4x^2 + 2x + 6x - 3 = 2x^3 - 5x^2 + 8x - 3$
> - b) $x + 2$, nur Grad $1$, weil sich $x^3$ aufhebt

> [!AUFGABE] Aufgabe 3
> Welchen Grad hat $(x^3 + 1)(x^2 - x)$? Wie lautet der Leitkoeffizient von $(3x^2 - 1)(2x + 5)$?

> [!ANSATZ]
> Beides geht ohne vollständiges Ausmultiplizieren.

> [!LOESUNG]
> Grad $3 + 2 = 5$. Leitkoeffizient $3 \cdot 2 = 6$ (das Glied $6x^3$).

## Checkliste – das kann ich

- [ ] Ich erkenne Terme und Polynome und begründe, warum etwas keins ist.
- [ ] Ich nenne Koeffizienten, Leitkoeffizient, Glieder und Grad.
- [ ] Ich bestimme den Grad auch bei mehreren Variablen.
- [ ] Ich addiere und multipliziere Polynome und sage den Grad des Ergebnisses voraus.
- [ ] Ich ordne ganzrational, gebrochen-rational, algebraisch und transzendent zu.
- [ ] Ich erkläre den Unterschied zwischen Gruppe, Ring und Körper.

## Test

> [!FRAGE]
> Welcher Ausdruck ist ein Polynom?
> - [ ] $\sqrt{x} + 3$
> - [ ] $\frac{2}{x} - 1$
> - [x] $\sqrt{3}\,x^2 - \frac{x}{5}$
> - [ ] $2^x + x$
>
> $\sqrt{3}$ und $\frac{1}{5}$ sind nur Koeffizienten. In den anderen steht die Variable unter der Wurzel, im Nenner oder im Exponenten.

> [!FRAGE]
> Welchen Grad hat $5x^2 y^3 - 7x^4 + y$?
> - [ ] $3$
> - [ ] $4$
> - [x] $5$
> - [ ] $9$
>
> Pro Glied werden die Exponenten addiert: $2 + 3 = 5$, $4$ und $1$. Der höchste Wert zählt, also $5$ und nicht die Summe aller Glieder.

> [!FRAGE]
> Ein Polynom vom Grad $4$ wird mit einem vom Grad $3$ multipliziert. Welchen Grad hat das Ergebnis?
> - [ ] $4$
> - [x] $7$
> - [ ] $12$
> - [ ] höchstens $7$, es kann auch weniger sein
>
> Die höchsten Potenzen ergeben $x^4 \cdot x^3 = x^7$, und das kann sich nicht aufheben. „Höchstens“ gilt nur beim Addieren.

> [!FRAGE]
> Warum bilden die Polynome keinen Körper?
> - [ ] Weil man sie nicht addieren kann
> - [x] Weil die Division zweier Polynome meist kein Polynom ergibt
> - [ ] Weil die Multiplikation nicht kommutativ ist
> - [ ] Weil es kein neutrales Element gibt
>
> $\frac{1}{x}$ ist kein Polynom. Mit $+$, $-$ und $\cdot$ bleibt man dagegen immer bei Polynomen, deshalb spricht man vom Polynom**ring**.

> [!FRAGE]
> Was ist $(3x^2 - x) - (3x^2 + 2x - 1)$?
> - [ ] $x - 1$
> - [x] $-3x + 1$
> - [ ] $6x^2 + x - 1$
> - [ ] $-3x - 1$
>
> $-x - 2x = -3x$ und $-(-1) = +1$. Bei $-3x - 1$ wurde das letzte Vorzeichen in der Klammer nicht umgedreht.

> [!FRAGE]
> Was ist $2x + 5 = 11$?
> - [ ] ein Polynom ersten Grades
> - [ ] ein Term, aber kein Polynom
> - [x] kein Term, weil ein Relationszeichen vorkommt
> - [ ] ein gebrochen-rationaler Ausdruck
>
> Terme enthalten kein $=$ oder $<$. $2x + 5$ allein wäre ein Polynom ersten Grades.

> [!FRAGE]
> Welcher Ausdruck ist transzendent?
> - [ ] $x^{100}$
> - [ ] $\frac{x + 1}{x - 1}$
> - [ ] $\sqrt{x}$
> - [x] $\ln x$
>
> $\ln x$ lässt sich nicht mit endlich vielen algebraischen Schritten aus $x$ bauen. $x^{100}$ ist ein Polynom, $\sqrt{x}$ ist algebraisch.
