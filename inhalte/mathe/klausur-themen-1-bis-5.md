---
titel: "Mathe-Klausur: Themen 1 bis 5"
typ: klausur
datum: 2026-12-24
kurz: Logik, Beweise, Mengen, Arithmetik und Polynome auf einen Blick – mit den 12 häufigsten Fehlern, einer Probeklausur für 30 Minuten und 25 Testfragen.
---

> [!ACHTUNG] Stand: Themen 1 bis 5
> Dieser Zettel fasst alles zusammen, was bis Dezember 2026 dran war. Kommen in der Vorlesung neue Themen dazu, fehlen sie hier noch. Taschenrechner sind in der Klausur **nicht erlaubt**, alle Aufgaben hier gehen im Kopf oder auf Papier.

## So nutzt du diesen Zettel

Einmal pro Woche komplett durchgehen: erst die zwölf Fehler, dann pro Thema die Kästen, zum Schluss die Checkliste. Was du nicht aus dem Kopf kannst, liest du im Lernzettel zur Übung nach. Die Probeklausur hebst du dir für die letzten zwei Wochen auf.

## Die 12 häufigsten Klausurfehler

| Nr. | Falsch | Richtig |
|---|---|---|
| 1 | $\frac{x + 3}{3} = x + 1$ | Aus Summen wird nicht gekürzt. Erst ausklammern: $\frac{3x + 6}{3} = x + 2$ |
| 2 | Nenner, Wurzel, Logarithmus nicht prüfen | Nenner $\ne 0$, Radikand $\ge 0$ (gerade Wurzel), Numerus $> 0$ |
| 3 | $-2x > 6 \Rightarrow x > -3$ | $x < -3$, mal oder geteilt durch Negatives dreht das Zeichen |
| 4 | $\lvert x + y \rvert = \lvert x \rvert + \lvert y \rvert$ | nur $\le$ (Dreiecksungleichung) |
| 5 | $(a + b)^2 = a^2 + b^2$ | $a^2 + 2ab + b^2$ |
| 6 | $\sqrt{a + b} = \sqrt{a} + \sqrt{b}$ | geht nur bei Produkten: $\sqrt{9 + 16} = 5$ |
| 7 | $\lg(a + b) = \lg a + \lg b$ | $\lg(a \cdot b) = \lg a + \lg b$ |
| 8 | $\sqrt{9} = \pm 3$ | $\sqrt{9} = 3$, aber $x^2 = 9$ hat $\pm 3$. Und $\sqrt{x^2} = \lvert x \rvert$ |
| 9 | $-3^2 = 9$ | $-3^2 = -9$, aber $(-3)^2 = 9$ |
| 10 | $-\frac{a - b}{c} = \frac{-a - b}{c}$ | $\frac{-a + b}{c}$, das Minus gilt für den ganzen Zähler |
| 11 | $A \Rightarrow B$ ist dasselbe wie $B \Rightarrow A$ | gleichwertig ist nur $\neg B \Rightarrow \neg A$ |
| 12 | „Nicht alle“ = „keiner“ | „Nicht alle“ = „**es gibt einen**, der nicht“ |

## Thema 1: Aussagenlogik

> [!FORMEL] Alle Junktoren
> | $A$ | $B$ | $\neg A$ | $A \land B$ | $A \lor B$ | $A \Rightarrow B$ | $A \Leftrightarrow B$ |
> |---|---|---|---|---|---|---|
> | w | w | f | w | w | w | w |
> | w | f | f | f | w | **f** | f |
> | f | w | w | f | w | w | f |
> | f | f | w | f | f | w | w |

> [!FORMEL] Verneinen
> - $\neg(A \land B) \Leftrightarrow \neg A \lor \neg B$ und $\neg(A \lor B) \Leftrightarrow \neg A \land \neg B$ (De Morgan)
> - $\neg(A \Rightarrow B) \Leftrightarrow A \land \neg B$
> - $\neg(\forall x: A(x)) \Leftrightarrow \exists x: \neg A(x)$ und $\neg(\exists x: A(x)) \Leftrightarrow \forall x: \neg A(x)$

> [!MERKE] Begriffe, die abgefragt werden
> - **Tautologie** immer wahr, **Kontradiktion** immer falsch, **Kontingenz** mal so, mal so
> - $A \Rightarrow B$: $A$ ist die **Prämisse** und **hinreichend** für $B$, $B$ ist die **Konklusion** und **notwendig** für $A$
> - **Aussageform**: hat eine freie Variable. $\mathbb{L} = \mathbb{D}$ heißt **allgemeingültig**, $\mathbb{L} = \emptyset$ heißt **unerfüllbar**
> - Bindungsstärke: $\neg$ vor $\land, \lor$ vor $\Rightarrow, \Leftrightarrow$

## Thema 2: Beweise

| Verfahren | Idee | Wann? |
|---|---|---|
| **Gegenbeispiel** | ein Fall, in dem es nicht stimmt | „für alle“ widerlegen |
| **Nachrechnen** | nur Äquivalenzumformungen bis zu etwas offensichtlich Wahrem | Gleichungen, Ungleichungen |
| **Direkt** | aus $A$ Schritt für Schritt $B$ folgern | Standardfall |
| **Fallunterscheidung** | alle Fälle einzeln zeigen | Vorzeichen, gerade/ungerade |
| **Widerspruch** | $A$ und $\neg B$ annehmen, Unmögliches folgern | „ist irrational“, „gibt es nicht“ |
| **Kontraposition** | $\neg B \Rightarrow \neg A$ zeigen | Behauptung mit „oder“ |
| **Induktion** | $A(1)$, dann $A(n) \Rightarrow A(n + 1)$ | „für alle $n \in \mathbb{N}$“ |

> [!FORMEL] Induktion in drei Zeilen
> 1. **Induktionsanfang:** $A(1)$ nachrechnen.
> 2. **Induktionsannahme:** $A(n)$ gelte für ein beliebiges $n$.
> 3. **Induktionsschritt:** $A(n + 1)$ so umformen, dass $A(n)$ auftaucht, Annahme einsetzen, Ziel erreichen.

> [!BEISPIEL] Mustertext
> **Behauptung:** $6^n - 1$ ist für alle $n \in \mathbb{N}$ durch $5$ teilbar.
>
> - Anfang: $6^1 - 1 = 5$ ✓
> - Annahme: $6^n - 1 = 5m$ für ein $m \in \mathbb{N}$, also $6^n = 5m + 1$
> - Schritt: $6^{n + 1} - 1 = 6 \cdot 6^n - 1 = 6(5m + 1) - 1 = 30m + 5 = 5(6m + 1)$ $\blacksquare$

Bausteine: gerade $n = 2k$, ungerade $n = 2k + 1$, rational $\frac{p}{q}$ vollständig gekürzt.

## Thema 3: Mengen

> [!FORMEL] Operationen und Regeln
> - $M \cap N$ „und“, $M \cup N$ „oder“, $M \setminus N$ „ohne“, $\overline{M} = \Omega \setminus M$ „nicht“
> - De Morgan: $\overline{M \cup N} = \overline{M} \cap \overline{N}$ und $\overline{M \cap N} = \overline{M} \cup \overline{N}$
> - $|M \cup N| = |M| + |N| - |M \cap N|$
> - $|\mathcal{P}(M)| = 2^{|M|}$, immer mit $\emptyset$ und $M$

> [!MERKE] Drei Entscheidungen
> - **∈ oder ⊆?** Links ein einzelnes Ding: $\in$. Links eine Menge, deren Inhalt geprüft wird: $\subseteq$.
> - **Partition?** Teile nichtleer, paarweise disjunkt, zusammen alles.
> - **Mengengleichung?** Mit den acht Feldern links und rechts ausrechnen.

## Thema 4: Arithmetik

> [!FORMEL] Zahlen und Ungleichungen
> - $\mathbb{N} \subset \mathbb{Z} \subset \mathbb{Q} \subset \mathbb{R}$ mit $\mathbb{N} = \{1, 2, 3, \dots\}$. $\mathbb{Q}$: abbrechend oder periodisch, $0{,}\overline{12} = \frac{12}{99}$
> - Eckige Klammer: Rand dabei, runde Klammer: Rand nicht dabei
> - $|x - a|$ ist der Abstand von $x$ und $a$: $|x - 3| < 5 \Leftrightarrow x \in (-2; 8)$

> [!FORMEL] Brüche
> - $\frac{a}{b} : \frac{c}{d} = \frac{a}{b} \cdot \frac{d}{c}$ und $\frac{a}{b} + \frac{c}{d} = \frac{ad + cb}{bd}$
> - ggT: kleinste Potenzen, zum Kürzen. kgV: größte Potenzen, als Hauptnenner

> [!FORMEL] Potenzen, Wurzeln, Logarithmen
> | Potenz | Logarithmus |
> |---|---|
> | $x^m \cdot x^n = x^{m + n}$ | $\log_a(x \cdot y) = \log_a x + \log_a y$ |
> | $\frac{x^m}{x^n} = x^{m - n}$ | $\log_a \frac{x}{y} = \log_a x - \log_a y$ |
> | $(x^m)^n = x^{m \cdot n}$ | $\log_a(x^z) = z \cdot \log_a x$ |
> | $x^0 = 1$ | $\log_a 1 = 0$ |
> | $x^{-n} = \frac{1}{x^n}$ | $\log_a a^n = n$ |
> | $x^{m/n} = \sqrt[n]{x^m}$ | $\log_b y = \frac{\lg y}{\lg b}$ |

> [!ACHTUNG] Exponential-Ungleichung
> Bei $0{,}5^x < 0{,}1$ wird am Ende durch $\lg 0{,}5 < 0$ geteilt. **Das Zeichen dreht sich.**

## Thema 5: Polynome

> [!FORMEL] Das Wichtigste zu Polynomen
> - Nur Exponenten $0, 1, 2, \dots$ bei der Variablen. Grad = höchster Exponent, bei mehreren Variablen pro Glied addieren
> - Grad beim Multiplizieren: $n + m$. Beim Addieren: höchstens der größere
> - $x^2 + px + q = 0$: $x_{1,2} = -\frac{p}{2} \pm \sqrt{\left(\frac{p}{2}\right)^2 - q}$ oder Vieta: Summe $-p$, Produkt $q$
> - In $\mathbb{C}$ genau $n$ Lösungen, in $\mathbb{R}$ höchstens $n$, bei ungeradem Grad mindestens eine

> [!MERKE] Faktorisieren in der richtigen Reihenfolge
> Ausklammern → binomische Formel → gruppieren → Nullstelle raten (Teiler von $a_0$, zuerst $\pm 1$) → Polynomdivision oder Horner → Restpolynom weiter zerlegen

> [!MERKE] Brüche mit Polynomen
> 1. Faktorisieren, **dann** Lücken notieren, **dann** kürzen
> 2. Nur Nenner $0$: **nicht definiert** (Polstelle). Zähler und Nenner $0$: **unbestimmt**
> 3. Zählergrad $\ge$ Nennergrad: **unecht**, per Division in Polynom + echten Rest zerlegen. Das Polynom ist die Asymptote
> 4. Partialbrüche: Ansatz mit $A$, $B$, …, mal Hauptnenner, Nullstellen einsetzen

## In der Klausur

> [!TIPP] Vorgehen ohne Taschenrechner
> 1. Erst alle Aufgaben überfliegen und mit der sichersten anfangen.
> 2. Bei jedem Bruch, jeder Wurzel und jedem Logarithmus **zuerst** die verbotenen Werte notieren.
> 3. Vor dem Rechnen vereinfachen: kürzen, Primfaktoren, binomische Formeln.
> 4. Jedes Ergebnis mit einer einfachen Zahl prüfen ($x = 0$, $x = 1$ oder $x = 2$ in Aufgabe und Ergebnis einsetzen).
> 5. Bei Beweisen Voraussetzung und Behauptung getrennt hinschreiben, bevor du anfängst.

## Selbsttest: Probeklausur

Stell dir einen Wecker auf **30 Minuten** und rechne alle sieben Aufgaben auf Papier.

> [!AUFGABE] P1 – Logik
> a) Zeige per Wahrheitstafel, dass $\neg(A \Rightarrow B) \Leftrightarrow (A \land \neg B)$ eine Tautologie ist. b) Verneine: „Jede Aktie im DAX ist teurer als 50 €.“

> [!ANSATZ]
> Eine Spalte für jede Seite. Bei b) wird aus „jede“ ein „es gibt eine“.

> [!LOESUNG]
> | $A$ | $B$ | $A \Rightarrow B$ | $\neg(A \Rightarrow B)$ | $A \land \neg B$ |
> |---|---|---|---|---|
> | w | w | w | f | f |
> | w | f | f | w | w |
> | f | w | w | f | f |
> | f | f | w | f | f |
>
> Die letzten beiden Spalten sind gleich, also ist die Äquivalenz immer wahr.
>
> b) „Es gibt mindestens eine DAX-Aktie, die höchstens 50 € kostet.“

> [!AUFGABE] P2 – Beweis
> Beweise: Für alle $n \in \mathbb{N}$ ist $n^2 + n$ gerade.

> [!ANSATZ]
> Fallunterscheidung: $n = 2k$ und $n = 2k + 1$. Oder $n(n + 1)$ betrachten.

> [!LOESUNG]
> - $n = 2k$: $4k^2 + 2k = 2(2k^2 + k)$, gerade
> - $n = 2k + 1$: $(2k + 1)(2k + 2) = 2(2k + 1)(k + 1)$, gerade
>
> Kürzer: $n^2 + n = n(n + 1)$ ist das Produkt zweier aufeinanderfolgender Zahlen, eine davon ist gerade. $\blacksquare$

> [!AUFGABE] P3 – Brüche
> Vereinfache $\frac{x^2 - 9}{x^2 + 3x}$ und gib die ausgeschlossenen Werte an.

> [!ANSATZ]
> Dritte binomische Formel oben, ausklammern unten.

> [!LOESUNG]
> $\frac{(x - 3)(x + 3)}{x(x + 3)} = \frac{x - 3}{x}$ für $x \ne 0$ und $x \ne -3$

> [!AUFGABE] P4 – Potenzen und Wurzeln
> Vereinfache $\frac{a^{2/3} \cdot \sqrt[3]{a}}{(a^{-1})^2}$ für $a > 0$.

> [!ANSATZ]
> $\sqrt[3]{a} = a^{1/3}$

> [!LOESUNG]
> $\frac{a^{2/3 + 1/3}}{a^{-2}} = \frac{a}{a^{-2}} = a^3$

> [!AUFGABE] P5 – Logarithmen
> a) Fasse zusammen: $2 \lg x - \frac{1}{2} \lg y + \lg 10$ b) Löse $0{,}5^x < 0{,}1$.

> [!ANSATZ]
> b) Logarithmieren und auf das Vorzeichen von $\lg 0{,}5$ achten.

> [!LOESUNG]
> a) $\lg \frac{10x^2}{\sqrt{y}}$ für $x, y > 0$
>
> b) $x \cdot \lg 0{,}5 < -1$. Teilen durch $\lg 0{,}5 < 0$ dreht das Zeichen: $x > \frac{-1}{\lg 0{,}5} = \frac{1}{\lg 2} \approx 3{,}32$

> [!AUFGABE] P6 – Fehler finden
> Was ist falsch? a) $\frac{2x + 4}{2} = x + 4$ b) $\sqrt{x^2} = x$ c) $-x > 3 \Rightarrow x > -3$

> [!ANSATZ]
> Setze jeweils eine Zahl ein, z. B. $x = -5$.

> [!LOESUNG]
> a) Nur ein Summand gekürzt, richtig ist $x + 2$. b) Richtig ist $|x|$. c) Das Zeichen muss sich drehen: $x < -3$.

> [!AUFGABE] P7 – Mengen
> $\Omega = \{1, \dots, 8\}$, $A = \{1, 2, 3, 4\}$, $B = \{3, 4, 5, 6\}$. a) Bestimme $A \cap B$, $A \cup B$, $A \setminus B$, $\overline{B}$ und prüfe De Morgan für $\overline{A \cup B}$. b) Gib $\mathcal{P}(A \cap B)$ an. c) Ist $\{\{1, 2\}, \{3, 4\}, \{5, 6, 7, 8\}\}$ eine Partition von $\Omega$?

> [!ANSATZ]
> Für b): $A \cap B$ hat zwei Elemente, also vier Teilmengen.

> [!LOESUNG]
> - a) $\{3, 4\}$, $\{1, \dots, 6\}$, $\{1, 2\}$, $\{1, 2, 7, 8\}$. De Morgan: $\overline{A \cup B} = \{7, 8\}$ und $\overline{A} \cap \overline{B} = \{5, 6, 7, 8\} \cap \{1, 2, 7, 8\} = \{7, 8\}$ ✓
> - b) $\{\emptyset, \{3\}, \{4\}, \{3, 4\}\}$
> - c) Ja: alle Teile nichtleer, paarweise disjunkt, zusammen $\Omega$.

## Checkliste – das kann ich

- [ ] Ich schreibe die Wahrheitstafel aller fünf Junktoren aus dem Kopf auf.
- [ ] Ich verneine „und“, „oder“, „wenn … dann“, „für alle“ und „es gibt“ richtig.
- [ ] Ich kenne alle Beweisverfahren und führe eine Induktion sauber durch.
- [ ] Ich unterscheide $\in$ und $\subseteq$, schreibe Potenzmengen auf und erkenne Partitionen.
- [ ] Ich rechne mit $\cap$, $\cup$, Differenz und Komplement und wende De Morgan an.
- [ ] Ich drehe das Ungleichheitszeichen, wenn ich mit Negativem multipliziere.
- [ ] Ich kürze nur Faktoren und notiere die ausgeschlossenen Werte.
- [ ] Ich finde ggT und kgV über Primfaktoren.
- [ ] Ich beherrsche Potenzgesetze mit negativen und gebrochenen Exponenten.
- [ ] Ich weiß, wann eine Wurzel in $\mathbb{R}$ existiert und dass $\sqrt{x^2} = |x|$ ist.
- [ ] Ich forme Logarithmen um und löse Exponential-Ungleichungen.
- [ ] Ich erkenne Polynome, bestimme den Grad und faktorisiere vollständig.
- [ ] Ich unterscheide „nicht definiert“ und „unbestimmt“.
- [ ] Ich zerlege unechte Brüche und bestimme Partialbrüche.

## Test

> [!FRAGE]
> Wann ist $(A \land B) \Rightarrow C$ falsch?
> - [ ] Wenn $A$, $B$ und $C$ falsch sind
> - [x] Wenn $A$ und $B$ wahr sind und $C$ falsch ist
> - [ ] Wenn nur $A$ falsch ist
> - [ ] Wenn $A$ wahr und $B$ falsch ist
>
> Eine Implikation ist nur bei „wahr ⇒ falsch“ falsch. Dafür muss die ganze Voraussetzung $A \land B$ wahr sein.

> [!FRAGE]
> Wie lautet die Verneinung von „Alle Studierenden haben bestanden“?
> - [ ] Kein Studierender hat bestanden.
> - [x] Mindestens ein Studierender hat nicht bestanden.
> - [ ] Die meisten haben nicht bestanden.
> - [ ] Alle Studierenden haben nicht bestanden.
>
> $\neg(\forall x: A(x)) \Leftrightarrow \exists x: \neg A(x)$. „Kein“ und „alle … nicht“ sind viel stärkere Aussagen.

> [!FRAGE]
> „Es regnet“ ist hinreichend für „Die Straße ist nass“. Welche Implikation ist das ($R$ = Regen, $N$ = nass)?
> - [x] $R \Rightarrow N$
> - [ ] $N \Rightarrow R$
> - [ ] $R \Leftrightarrow N$
> - [ ] $\neg R \Rightarrow \neg N$
>
> Hinreichend heißt: Wenn $R$, dann sicher $N$. Umgekehrt kann die Straße auch durch eine Kehrmaschine nass sein.

> [!FRAGE]
> Was ist $\neg(\exists x \in \mathbb{R}: x^2 = 2)$?
> - [ ] $\exists x \in \mathbb{R}: x^2 \ne 2$
> - [x] $\forall x \in \mathbb{R}: x^2 \ne 2$
> - [ ] $\forall x \in \mathbb{R}: x^2 = 2$
> - [ ] $\exists x \in \mathbb{R}: x^2 = -2$
>
> $\exists$ wird zu $\forall$, und $=$ wird zu $\ne$. In der ersten Antwort wurde der Quantor nicht getauscht.

> [!FRAGE]
> Mit welchem Verfahren zeigst du am besten „Ist $n^2$ gerade, dann ist $n$ gerade“?
> - [ ] mit einem Gegenbeispiel
> - [ ] mit drei Beispielen
> - [x] mit Kontraposition: $n$ ungerade $\Rightarrow n^2$ ungerade
> - [ ] mit der Umkehrung: $n$ gerade $\Rightarrow n^2$ gerade
>
> Die Kontraposition ist gleichwertig und leicht auszurechnen. Die Umkehrung beweist eine andere Aussage.

> [!FRAGE]
> Was fehlt in diesem Induktionsbeweis: „Annahme: $A(n)$ gilt. Dann folgt $A(n + 1)$. Also gilt $A(n)$ für alle $n$.“?
> - [x] der Induktionsanfang
> - [ ] die Kontraposition
> - [ ] eine Fallunterscheidung
> - [ ] nichts, der Beweis ist vollständig
>
> Ohne $A(1)$ fällt der erste Dominostein nicht. Man kann sonst auch falsche Aussagen „beweisen“.

> [!FRAGE]
> $M = \{a, \{a\}\}$. Wie viele Elemente hat $\mathcal{P}(M)$?
> - [ ] $2$
> - [ ] $3$
> - [x] $4$
> - [ ] $8$
>
> $M$ hat zwei Elemente, nämlich $a$ und $\{a\}$, also $2^2 = 4$ Teilmengen.

> [!FRAGE]
> $\Omega = \{1, \dots, 6\}$, $A = \{1, 2, 3\}$, $B = \{3, 4\}$. Was ist $\overline{A \cup B}$?
> - [ ] $\{1, 2, 4, 5, 6\}$
> - [x] $\{5, 6\}$
> - [ ] $\{3\}$
> - [ ] $\{4, 5, 6\}$
>
> $A \cup B = \{1, 2, 3, 4\}$, außerhalb liegen $5$ und $6$. $\{1, 2, 4, 5, 6\}$ wäre $\overline{A \cap B}$.

> [!FRAGE]
> $|A| = 25$, $|B| = 18$, $|A \cup B| = 35$. Wie groß ist $|A \cap B|$?
> - [ ] $43$
> - [ ] $7$
> - [x] $8$
> - [ ] $17$
>
> $35 = 25 + 18 - |A \cap B|$, also $43 - 35 = 8$.

> [!FRAGE]
> Welche Menge ist eine Partition von $\{a, b, c\}$?
> - [ ] $\{\{a\}, \{b\}\}$
> - [ ] $\{\{a, b\}, \{b, c\}\}$
> - [x] $\{\{a, c\}, \{b\}\}$
> - [ ] $\{a, b, c\}$
>
> Jedes Element muss in genau einem Teil liegen. $\{a, b, c\}$ enthält Elemente statt Teilmengen, richtig wäre $\{\{a, b, c\}\}$.

> [!FRAGE]
> Welche Menge ist abzählbar unendlich?
> - [ ] $\{1, 2, \dots, 100\}$
> - [x] $\mathbb{Q}$
> - [ ] $\mathbb{R}$
> - [ ] das Intervall $[0; 1]$
>
> Die Brüche lassen sich durchnummerieren. $\mathbb{R}$ und jedes Intervall sind überabzählbar, die erste Menge ist endlich.

> [!FRAGE]
> Welche Lösungsmenge hat $7 - 4x \ge 15$?
> - [x] $(-\infty; -2]$
> - [ ] $[-2; \infty)$
> - [ ] $(-\infty; 2]$
> - [ ] $(-\infty; -2)$
>
> $-4x \ge 8 \Leftrightarrow x \le -2$, das Zeichen dreht sich. Wegen $\ge$ gehört der Rand dazu.

> [!FRAGE]
> Für welche $x$ gilt $|x + 2| < 3$?
> - [ ] $(-1; 5)$
> - [x] $(-5; 1)$
> - [ ] $(-3; 3)$
> - [ ] $x < 1$
>
> $|x + 2| = |x - (-2)|$ ist der Abstand zur $-2$: von $-5$ bis $1$. $(-1; 5)$ gehört zu $|x - 2| < 3$.

> [!FRAGE]
> Was ist $\frac{5}{12} - \frac{3}{8}$?
> - [ ] $\frac{2}{4}$
> - [ ] $\frac{1}{12}$
> - [x] $\frac{1}{24}$
> - [ ] $\frac{19}{24}$
>
> Hauptnenner $24$: $\frac{10}{24} - \frac{9}{24} = \frac{1}{24}$. $\frac{19}{24}$ wäre die Summe.

> [!FRAGE]
> Was ist $\text{kgV}(12, 18)$?
> - [ ] $6$
> - [x] $36$
> - [ ] $216$
> - [ ] $30$
>
> $12 = 2^2 \cdot 3$, $18 = 2 \cdot 3^2$, größte Potenzen: $2^2 \cdot 3^2 = 36$. $6$ ist der ggT, $216$ das Produkt.

> [!FRAGE]
> Vereinfache $\frac{(a^3)^2 \cdot a^{-1}}{a^4}$ für $a \ne 0$.
> - [x] $a$
> - [ ] $a^0$
> - [ ] $a^{-1}$
> - [ ] $a^9$
>
> $6 - 1 - 4 = 1$. Wer $(a^3)^2 = a^5$ rechnet, landet bei $a^0$.

> [!FRAGE]
> Was ist $16^{-3/4}$?
> - [ ] $-12$
> - [ ] $-8$
> - [ ] $8$
> - [x] $\frac{1}{8}$
>
> Vierte Wurzel aus $16$ ist $2$, hoch $3$ ist $8$, das Minus macht den Kehrwert.

> [!FRAGE]
> Was ist $\lg 20 + \lg 5$?
> - [ ] $\lg 25$
> - [x] $2$
> - [ ] $100$
> - [ ] $\lg 4$
>
> $\lg(20 \cdot 5) = \lg 100 = 2$. $\lg 25$ entsteht, wenn man die Zahlen addiert statt multipliziert.

> [!FRAGE]
> Welche Lösung hat $2^{x - 1} = \frac{1}{8}$?
> - [ ] $x = 4$
> - [ ] $x = -3$
> - [x] $x = -2$
> - [ ] $x = \frac{1}{4}$
>
> $\frac{1}{8} = 2^{-3}$, also $x - 1 = -3$. $x = -3$ vergisst die $-1$ im Exponenten.

> [!FRAGE]
> Welchen Grad hat $(x^2 + 1)^3$?
> - [ ] $2$
> - [ ] $5$
> - [x] $6$
> - [ ] $8$
>
> Beim Multiplizieren werden die Grade addiert: $2 + 2 + 2 = 6$. Bei $5$ wurde $2 + 3$ gerechnet.

> [!FRAGE]
> Wie lautet die vollständige Zerlegung von $x^3 - 9x$?
> - [ ] $x(x^2 - 9)$
> - [x] $x(x - 3)(x + 3)$
> - [ ] $(x - 3)^3$
> - [ ] $x(x - 3)^2$
>
> Erst $x$ ausklammern, dann die dritte binomische Formel. $x(x^2 - 9)$ stimmt, ist aber noch nicht vollständig.

> [!FRAGE]
> $p(x) = x^3 - 4x^2 + x + 6$ hat die Nullstelle $2$. Wie lautet das Restpolynom?
> - [ ] $x^2 - 6x + 13$
> - [x] $x^2 - 2x - 3$
> - [ ] $x^2 + 2x - 3$
> - [ ] $x^2 - 4x + 3$
>
> Horner mit $2$: $1 \mid -2 \mid -3 \mid 0$. $x^2 - 6x + 13$ entsteht, wenn man mit $-2$ statt $2$ rechnet (dann bleibt ein Rest).

> [!FRAGE]
> Was gilt für $\frac{x^2 - 1}{x^2 + 2x - 3}$ an der Stelle $x = 1$?
> - [ ] Der Ausdruck hat den Wert $0$.
> - [x] Er ist unbestimmt, Zähler und Nenner sind $0$.
> - [ ] Er ist nicht definiert, weil nur der Nenner $0$ ist.
> - [ ] Er hat den Wert $\frac{1}{2}$.
>
> Zähler $(x - 1)(x + 1)$, Nenner $(x - 1)(x + 3)$. Der gemeinsame Faktor macht bei $x = 1$ beide zu $0$. $\frac{1}{2}$ ist nur der Wert des **gekürzten** Bruchs.

> [!FRAGE]
> Welche schiefe Asymptote hat $\frac{3x^2 - x + 4}{x}$?
> - [ ] $y = 3x$
> - [x] $y = 3x - 1$
> - [ ] $y = 3x + 4$
> - [ ] $y = 4$
>
> Gliedweise teilen: $3x - 1 + \frac{4}{x}$. Der Rest $\frac{4}{x}$ geht gegen $0$, übrig bleibt $3x - 1$.

> [!FRAGE]
> $\frac{1}{(x - 1)(x + 1)} = \frac{A}{x - 1} + \frac{B}{x + 1}$. Welche Werte haben $A$ und $B$?
> - [ ] $A = 1$, $B = 1$
> - [ ] $A = 1$, $B = -1$
> - [ ] $A = -\frac{1}{2}$, $B = \frac{1}{2}$
> - [x] $A = \frac{1}{2}$, $B = -\frac{1}{2}$
>
> $1 = A(x + 1) + B(x - 1)$. $x = 1$: $1 = 2A$. $x = -1$: $1 = -2B$. Bei vertauschten Vorzeichen stimmt die Probe mit $x = 0$ nicht: Links steht $-1$.
