---
titel: Zahlenmengen, Intervalle und Ungleichungen
typ: uebung
uebung: 5
teil: 1
datum: 2026-12-24
kurz: Vorlesung Thema 4.1 – von ℕ bis ℝ, periodische Zahlen als Bruch, Intervallschreibweisen und Ungleichungen, bei denen sich das Zeichen dreht.
---

## Worum geht's?

Jede Zahlenmenge entstand, weil etwas nicht ging: Mit den natürlichen Zahlen kann man nicht immer abziehen, mit den ganzen nicht immer teilen, mit den Brüchen keine Diagonale messen. Dieser Zettel ordnet die Zahlenmengen, übt die Intervallschreibweise und klärt, wann sich bei Ungleichungen das Zeichen dreht.

## Begriffe

![Ineinanderliegende Kästen: N in Z in Q in R, daneben im Kasten R die irrationalen Zahlen Wurzel 2, Pi und e](bild:zahlbereiche "$\mathbb{N} \subset \mathbb{Z} \subset \mathbb{Q} \subset \mathbb{R}$. Die irrationalen Zahlen $\mathbb{I}$ füllen auf, was in $\mathbb{Q}$ fehlt: $\mathbb{R} = \mathbb{Q} \cup \mathbb{I}$.")

| Menge | Zahlen | Wozu man sie braucht |
|---|---|---|
| $\mathbb{N}$ natürliche | $1, 2, 3, \dots$ (**ohne $0$**) | Zählen; jede Zahl hat einen Nachfolger (**induktive Ordnung**) |
| $\mathbb{Z}$ ganze | $\dots, -2, -1, 0, 1, 2, \dots$ | Subtrahieren |
| $\mathbb{Q}$ rationale | $\frac{p}{q}$ mit $p \in \mathbb{Z}$, $q \in \mathbb{N}$ | Dividieren |
| $\mathbb{I}$ irrationale | $\sqrt{2}$, $\pi$, $e$ | Wurzeln, Logarithmen, Kreise |
| $\mathbb{R}$ reelle | $\mathbb{Q} \cup \mathbb{I}$ | der ganze Zahlenstrahl ohne Lücken |

> [!DEFINITION] rationale Zahl
> Eine Zahl, die man als Bruch $\frac{p}{q}$ schreiben kann. Als Dezimalzahl ist sie **abbrechend** ($\frac{3}{4} = 0{,}75$) oder **periodisch** ($\frac{1}{3} = 0{,}\overline{3}$).

> [!DEFINITION] irrationale Zahl
> Eine reelle Zahl, die kein Bruch ist. Ihre Nachkommastellen laufen unendlich weiter, **ohne Periode**: $\sqrt{2} = 1{,}41421\dots$

> [!DEFINITION] abgeschlossen (bei Rechenarten)
> Eine Menge ist unter einer Rechenart abgeschlossen, wenn das Ergebnis immer wieder in der Menge liegt. $\mathbb{N}$ ist unter $+$ und $\cdot$ abgeschlossen, unter $-$ nicht: $2 - 5 = -3 \notin \mathbb{N}$.

$\mathbb{Q}$ ist die kleinste dieser Zahlenmengen, in der alle vier **Grundrechenarten** immer funktionieren (außer Teilen durch $0$).

> [!DEFINITION] Vollständigkeitsaxiom
> Die reellen Zahlen haben **keine Lücken**: Liegen alle Zahlen einer Menge $L$ links von allen Zahlen einer Menge $H$, dann gibt es immer eine reelle Zahl dazwischen (oder auf der Grenze).

> [!DEFINITION] archimedisches Prinzip
> Zu $x, y > 0$ gibt es immer ein $n \in \mathbb{N}$ mit $n \cdot x > y$. In Worten: Auch mit kleinen Schritten kommt man irgendwann über jede Marke.

**Kurzzeichen:** $\mathbb{R}_{++} = \{x > 0\}$ sind die **strikt positiven**, $\mathbb{R}_{+} = \{x \ge 0\}$ die **nicht-negativen** reellen Zahlen. Merke: zwei Plus, also „richtig positiv“ ohne die $0$.

## Intervalle

![Vier Zahlenstrahlen: abgeschlossenes, offenes und halboffenes Intervall von a bis b und das Intervall von a bis unendlich](bild:intervalle "Voller Punkt: Der Rand gehört dazu (eckige Klammer). Leerer Punkt: Er gehört nicht dazu (runde Klammer).")

> [!TIPP] Eselsbrücke für die Klammern
> Die **eckige** Klammer hat Haken und hält den Rand **fest**. An der **runden** Klammer rutscht er ab.

## Formeln & Regeln

> [!FORMEL] Ungleichungen umformen
> - Auf beiden Seiten dasselbe addieren oder abziehen: Zeichen **bleibt** (**Monotonie** der Addition).
> - Mit einer **positiven** Zahl multiplizieren oder teilen: Zeichen **bleibt**.
> - Mit einer **negativen** Zahl multiplizieren oder teilen: Zeichen **dreht sich um**.

> [!MERKE] Warum dreht sich das Zeichen?
> $2 < 5$ ist wahr. Mal $-1$ werden daraus $-2$ und $-5$. Auf dem Zahlenstrahl spiegelt sich alles an der $0$, also ist jetzt $-2 > -5$. Bei Schulden ist es genauso: $5$ € Schulden sind weniger Vermögen als $2$ € Schulden.

> [!FORMEL] Die Ordnung auf ℝ
> - **vollständig:** Für $x \ne y$ gilt immer $x > y$ oder $y > x$.
> - **transitiv:** Aus $x > y$ und $y > z$ folgt $x > z$.

> [!FORMEL] Periodische Zahl als Bruch
> Periode durch genauso viele Neunen: $0{,}\overline{6} = \frac{6}{9} = \frac{2}{3}$ und $0{,}\overline{12} = \frac{12}{99} = \frac{4}{33}$

## So gehst du vor

**Bruch in Dezimalzahl**

1. Schriftlich teilen, bis der Rest $0$ ist (abbrechend) oder sich ein Rest wiederholt (periodisch).
2. Trick: Lässt sich der Nenner auf $9$, $99$ oder $999$ erweitern, liest du die Periode direkt ab.

**Periodische Zahl in Bruch (mit Begründung)**

1. $x = 0{,}\overline{6}$ setzen und mit $10$ multiplizieren (bei zwei Periodenziffern mit $100$).
2. Beide Zeilen voneinander abziehen, die Periode fällt weg.
3. Nach $x$ auflösen und kürzen.

**Ungleichung mit $x$ im Nenner lösen**

1. Verbotene Werte notieren (Nenner $\ne 0$).
2. Du weißt nicht, ob der Nenner positiv oder negativ ist, also **Fallunterscheidung**.
3. In jedem Fall lösen und mit der Bedingung des Falls vergleichen.
4. Alle Teillösungen vereinigen.

## Beispiele

> [!BEISPIEL] Vorlesungsübung 4.1
> **a)** $\frac{4}{33} = \frac{12}{99} = 0{,}\overline{12}$
>
> **b)** $x = 0{,}\overline{6}$: $\;10x = 6{,}\overline{6}$, abziehen ergibt $9x = 6$, also $x = \frac{6}{9} = \frac{2}{3}$

> [!BEISPIEL] Ungleichung mit negativem Faktor
> $5 - 3x < 14 \;\Leftrightarrow\; -3x < 9 \;\Leftrightarrow\; x > -3$, also $\mathbb{L} = (-3; \infty)$
>
> Probe: $x = 0$ liegt in $\mathbb{L}$, und $5 < 14$ stimmt ✓. $x = -4$ liegt nicht in $\mathbb{L}$, und $5 + 12 = 17 < 14$ ist falsch ✓

> [!BEISPIEL] Fallunterscheidung
> $\frac{x + 1}{x - 2} \ge 2$ mit $x \ne 2$
>
> - **Fall 1:** $x > 2$, der Nenner ist positiv, das Zeichen bleibt: $x + 1 \ge 2x - 4 \Leftrightarrow x \le 5$. Zusammen mit $x > 2$: $(2; 5]$
> - **Fall 2:** $x < 2$, der Nenner ist negativ, das Zeichen dreht sich: $x + 1 \le 2x - 4 \Leftrightarrow x \ge 5$. Das passt nicht zu $x < 2$, also keine Lösung.
>
> $\mathbb{L} = (2; 5]$. Probe mit $x = 3$: $\frac{4}{1} = 4 \ge 2$ ✓

> [!BEISPIEL] In welchen Mengen liegt die Zahl?
> | Zahl | $\mathbb{N}$ | $\mathbb{Z}$ | $\mathbb{Q}$ | $\mathbb{R}$ |
> |---|---|---|---|---|
> | $7$ | ja | ja | ja | ja |
> | $0$ | nein | ja | ja | ja |
> | $-\frac{6}{3}$ | nein | ja (ist $-2$) | ja | ja |
> | $0{,}25$ | nein | nein | ja | ja |
> | $\sqrt{9}$ | ja (ist $3$) | ja | ja | ja |
> | $\sqrt{5}$ | nein | nein | nein | ja |

## Typische Fehler

> [!ACHTUNG]
> - Durch eine negative Zahl teilen und das Zeichen stehen lassen: Aus $-x \le 4$ folgt $x \ge -4$, nicht $x \le -4$.
> - Mit einem Term wie $(x - 2)$ multiplizieren, ohne das Vorzeichen zu klären.
> - Zahlen nach dem Aussehen einordnen: $\sqrt{9}$ ist natürlich, $\frac{6}{3}$ auch. **Erst ausrechnen, dann einordnen.**
> - $0{,}\overline{9}$ für kleiner als $1$ halten. Es gilt $0{,}\overline{9} = \frac{9}{9} = 1$.
> - $3{,}14$ für irrational halten. $\pi$ ist irrational, die gerundete Zahl $3{,}14$ ist der Bruch $\frac{314}{100}$.

## Selbsttest

> [!AUFGABE] Aufgabe 1
> Schreibe als vollständig gekürzten Bruch: a) $0{,}\overline{45}$ b) $0{,}\overline{3}$ c) $0{,}125$

> [!ANSATZ]
> Periode durch Neunen, danach kürzen. c) ist abbrechend, hier hilft $\frac{125}{1000}$.

> [!LOESUNG]
> - a) $\frac{45}{99} = \frac{5}{11}$
> - b) $\frac{3}{9} = \frac{1}{3}$
> - c) $\frac{125}{1000} = \frac{1}{8}$

> [!AUFGABE] Aufgabe 2
> Löse und schreibe als Intervall: a) $2x + 7 \le 1$ b) $4 - \frac{x}{2} > 1$

> [!ANSATZ]
> Bei b) multiplizierst du am Ende mit $-2$.

> [!LOESUNG]
> - a) $2x \le -6 \Leftrightarrow x \le -3$, also $(-\infty; -3]$
> - b) $-\frac{x}{2} > -3 \Leftrightarrow x < 6$, also $(-\infty; 6)$

> [!AUFGABE] Aufgabe 3
> Löse $\frac{6}{x} < 3$ mit Fallunterscheidung.

> [!ANSATZ]
> Fall 1: $x > 0$. Fall 2: $x < 0$. Multipliziere jeweils mit $x$.

> [!LOESUNG]
> - Fall 1 ($x > 0$): $6 < 3x \Leftrightarrow x > 2$, also $(2; \infty)$
> - Fall 2 ($x < 0$): $6 > 3x \Leftrightarrow x < 2$, zusammen mit $x < 0$: alle $x < 0$
>
> $\mathbb{L} = (-\infty; 0) \cup (2; \infty)$. Probe: $x = -1$ ergibt $-6 < 3$ ✓, $x = 1$ ergibt $6 < 3$, falsch ✓

## Checkliste – das kann ich

- [ ] Ich ordne Zahlen in $\mathbb{N}$, $\mathbb{Z}$, $\mathbb{Q}$, $\mathbb{I}$ und $\mathbb{R}$ ein und rechne vorher aus.
- [ ] Ich wandle periodische Dezimalzahlen in Brüche um und umgekehrt.
- [ ] Ich kenne alle Intervallschreibweisen.
- [ ] Ich weiß, wann sich bei einer Ungleichung das Zeichen dreht, und kann erklären, warum.
- [ ] Ich löse Ungleichungen mit $x$ im Nenner per Fallunterscheidung.
- [ ] Ich kenne die Begriffe abgeschlossen, Vollständigkeitsaxiom, archimedisches Prinzip und Monotonie.

## Test

> [!FRAGE]
> Welche Zahl ist irrational?
> - [ ] $0{,}\overline{27}$
> - [ ] $\sqrt{16}$
> - [x] $\sqrt{8}$
> - [ ] $-\frac{22}{7}$
>
> $\sqrt{8} = 2\sqrt{2}$ lässt sich nicht als Bruch schreiben. $\sqrt{16} = 4$ ist sogar natürlich, und periodische Zahlen sind immer Brüche: $0{,}\overline{27} = \frac{27}{99} = \frac{3}{11}$.

> [!FRAGE]
> Was folgt aus $-2x > 6$?
> - [ ] $x > -3$
> - [x] $x < -3$
> - [ ] $x < 3$
> - [ ] $x > 3$
>
> Beim Teilen durch $-2$ dreht sich das Zeichen. $x > -3$ ist der häufigste Fehler: Setze $x = 0$ ein, dann steht da $0 > 6$, und das ist falsch.

> [!FRAGE]
> Welcher Bruch ist $0{,}\overline{36}$?
> - [ ] $\frac{36}{100}$
> - [x] $\frac{4}{11}$
> - [ ] $\frac{9}{25}$
> - [ ] $\frac{1}{36}$
>
> $\frac{36}{99} = \frac{4}{11}$. $\frac{36}{100} = \frac{9}{25}$ wäre die abbrechende Zahl $0{,}36$ ohne Periode.

> [!FRAGE]
> Welches Intervall beschreibt $\{x \in \mathbb{R} : -1 < x \le 4\}$?
> - [ ] $[-1; 4]$
> - [ ] $[-1; 4)$
> - [x] $(-1; 4]$
> - [ ] $(-1; 4)$
>
> $-1$ gehört nicht dazu (runde Klammer), $4$ gehört dazu (eckige Klammer). Bei $[-1; 4)$ sind die Klammern vertauscht.

> [!FRAGE]
> Warum ist $\mathbb{N}$ unter der Subtraktion nicht abgeschlossen?
> - [ ] Weil man unendlich viele Zahlen abziehen kann
> - [x] Weil z. B. $3 - 5$ keine natürliche Zahl ergibt
> - [ ] Weil $\mathbb{N}$ keine Brüche enthält
> - [ ] Weil die Subtraktion nicht kommutativ ist
>
> Abgeschlossen heißt: Das Ergebnis bleibt immer in der Menge. $3 - 5 = -2$ liegt außerhalb. Dass Brüche fehlen, stört erst bei der Division.

> [!FRAGE]
> Was ist $\mathbb{R}_{++}$?
> - [ ] Alle reellen Zahlen $\ge 0$
> - [x] Alle reellen Zahlen $> 0$
> - [ ] Alle positiven ganzen Zahlen
> - [ ] Alle reellen Zahlen außer $0$
>
> Zwei Plus stehen für **strikt** positiv, die $0$ gehört nicht dazu. Mit einem Plus, $\mathbb{R}_{+}$, sind die nicht-negativen Zahlen gemeint.

> [!FRAGE]
> Du willst $\frac{5}{x - 1} > 2$ mit $(x - 1)$ multiplizieren. Was musst du beachten?
> - [ ] Nichts, $(x - 1)$ ist immer positiv.
> - [ ] Das Zeichen dreht sich auf jeden Fall um.
> - [x] Man braucht zwei Fälle: $x > 1$ (Zeichen bleibt) und $x < 1$ (Zeichen dreht sich).
> - [ ] Man darf Ungleichungen nie multiplizieren.
>
> Das Vorzeichen von $(x - 1)$ hängt von $x$ ab. Deshalb Fallunterscheidung, und $x = 1$ ist verboten.

> [!FRAGE]
> Was sagt das Vollständigkeitsaxiom?
> - [x] Die reellen Zahlen haben keine Lücken.
> - [ ] Jede reelle Zahl lässt sich als Bruch schreiben.
> - [ ] Zu jeder Zahl gibt es eine größere natürliche Zahl.
> - [ ] Aus $x > y$ und $y > z$ folgt $x > z$.
>
> Es unterscheidet $\mathbb{R}$ von $\mathbb{Q}$, denn dort fehlt z. B. $\sqrt{2}$. Die vorletzte Antwort beschreibt das archimedische Prinzip, die letzte die Transitivität.
