---
titel: "Mengen: Elemente, Teilmengen, Potenzmenge"
typ: uebung
uebung: 4
teil: 1
datum: 2026-12-24
kurz: Vorlesung Thema 3 – was eine Menge ist, wie man sie aufschreibt, wann ∈ und wann ⊆ stimmt und wie du jede Potenzmenge vollständig hinschreibst.
---

## Worum geht's?

Eine Menge fasst Dinge zu einem Ganzen zusammen. Darauf baut fast alles auf: Lösungsmengen, Definitionsbereiche, die Zahlbereiche und später die Ereignisse in der Statistik. Hier lernst du die Sprache der Mengen. Wenn du sicher entscheiden kannst, ob $\in$ oder $\subseteq$ hingehört, ist der Rest nur noch Logik aus Übung 2.

> [!TIPP] Bild im Kopf: die Schachtel
> Stell dir jedes Paar geschweifter Klammern als **Schachtel** vor. In $\{1, \{2\}, \emptyset\}$ liegen drei Dinge: die Zahl $1$, eine kleinere Schachtel mit der $2$ und eine leere Schachtel.

![Eine große Schachtel, darin die Zahl 1, eine kleine Schachtel mit der Zahl 2 und eine leere Schachtel](bild:schachteln "Die Menge $\{1, \{2\}, \emptyset\}$ hat **drei** Elemente. Was in der inneren Schachtel liegt, zählt nicht extra.")

## Begriffe

> [!DEFINITION] Menge
> Eine Zusammenfassung bestimmter, **wohlunterschiedener** Objekte zu einem Ganzen (Definition nach Cantor). Reihenfolge und Wiederholungen sind egal: $\{1, 2\} = \{2, 1\} = \{1, 1, 2\}$.

> [!DEFINITION] Element
> Ein Objekt, das in einer Menge liegt. $m \in M$ heißt „$m$ ist Element von $M$“, $m \notin M$ heißt „$m$ liegt nicht in $M$“.

> [!DEFINITION] leere Menge
> Die Menge ohne Elemente, geschrieben $\emptyset$ oder $\{\,\}$. Ihre Größe ist $0$.

| Schreibweise | Beispiel | Wann? |
|---|---|---|
| **aufzählend** | $\{2, 3, 5, 7\}$ oder $\{2, 4, 6, \dots\}$ | wenige Elemente oder ein klares Muster |
| **beschreibend** | $\{x \in \mathbb{N} : x \le 6\}$ | wenn eine Eigenschaft die Menge festlegt |

Der Doppelpunkt (oder ein senkrechter Strich $\mid$) heißt „**für die gilt**“. Lies: „alle $x$ aus $\mathbb{N}$, für die gilt: $x$ ist höchstens $6$“.

Die **Anzahl** der Elemente schreibt man $|M|$. Gezählt werden nur verschiedene Elemente: $|\{1, 1, 2\}| = 2$, $|\emptyset| = 0$, $|\mathbb{N}| = \infty$.

> [!DEFINITION] Teilmenge
> $M \subseteq N$: **Jedes** Element von $M$ liegt auch in $N$, also $m \in M \Rightarrow m \in N$. $M$ heißt auch Untermenge, $N$ heißt **Obermenge** von $M$. Die Beziehung selbst nennt man **Inklusion**.

> [!DEFINITION] echte Teilmenge
> $M \subset N$: $M \subseteq N$ **und** $M \ne N$. $N$ hat also mindestens ein Element mehr. Beispiel: $\{1\} \subset \{1, 2\}$.

![Ein kleiner Kreis M liegt ganz in einem großen Kreis N](bild:teilmenge "$M \subseteq N$: Alles aus $M$ liegt auch in $N$.")

> [!DEFINITION] Potenzmenge
> Die Menge **aller Teilmengen** von $M$: $\mathcal{P}(M) = \{A : A \subseteq M\}$. Ihre Elemente sind selbst Mengen. Immer dabei sind $\emptyset$ und $M$.

## Formeln & Regeln

> [!FORMEL] Das gilt immer
> - $\emptyset \subseteq M$ – die leere Menge ist Teilmenge **jeder** Menge.
> - $M \subseteq M$, aber **nicht** $M \subset M$.
> - Gleichheit: $M = N \Leftrightarrow (M \subseteq N) \land (N \subseteq M)$ – so beweist man, dass zwei Mengen gleich sind.
> - Endliche Mengen: $M \subseteq N \Rightarrow |M| \le |N|$ und $M \subset N \Rightarrow |M| < |N|$.

> [!FORMEL] Größe der Potenzmenge
> $$
> |M| = n \quad\Rightarrow\quad |\mathcal{P}(M)| = 2^n
> $$
> **Warum $2^n$?** Für eine Teilmenge entscheidest du bei jedem Element: rein oder nicht rein. Das sind $2$ Möglichkeiten pro Element, zusammen $2 \cdot 2 \cdot \ldots \cdot 2 = 2^n$. Eselsbrücke: **Potenz**menge → Zweier**potenz**.

> [!MERKE] ∈ oder ⊆?
> $\in$ verbindet **Element und Menge**, $\subseteq$ verbindet **Menge und Menge**.
> - Bei $\in$ schaust du **in** die rechte Schachtel: Liegt das linke Ding genau so darin?
> - Bei $\subseteq$ **kippst du die linke Schachtel aus**: Liegt jedes einzelne Ding daraus auch rechts?

| richtig | falsch | warum falsch |
|---|---|---|
| $1 \in \{1, 2\}$ | $\{1\} \in \{1, 2\}$ | In der Schachtel liegen nur Zahlen, keine Schachtel $\{1\}$. |
| $\{1\} \subseteq \{1, 2\}$ | $1 \subseteq \{1, 2\}$ | Die Zahl $1$ ist keine Menge. |
| $\{1\} \in \{\{1\}, 2\}$ | $1 \in \{\{1\}, 2\}$ | Die $1$ steckt nur in der inneren Schachtel. |

## So gehst du vor

**Beschreibend → aufzählend**

1. Grundmenge ansehen: $\mathbb{N} = \{1, 2, 3, \dots\}$ hat **keine $0$** und keine negativen Zahlen, $\mathbb{Z}$ schon.
2. Steht eine Gleichung drin, löse sie. Die Lösungen aus der Grundmenge sind die Elemente.
3. Passt keine Zahl, ist die Menge $\emptyset$.

**Aufzählend → beschreibend**

1. Schreib unter jedes Element seine Platznummer $n = 1, 2, 3, \dots$
2. Frag dich: Wie entsteht das Element aus $n$? (doppelt, minus $1$, zum Quadrat, Potenz …)
3. Ist die Menge endlich, gib eine Grenze an, z. B. $n \le 5$.

**∈ und ⊆ prüfen, wenn Mengen in Mengen stecken**

1. Zähle nur die **oberste Ebene**: Jeder Eintrag zwischen zwei Kommas ist genau ein Element.
2. Für $\in$: Steht das linke Objekt genau so als Eintrag da?
3. Für $\subseteq$: Prüfe jedes Element der linken Menge einzeln mit $\in$.

**Potenzmenge aufschreiben**

1. $n = |M|$ bestimmen. Es müssen am Ende $2^n$ Teilmengen dastehen.
2. Nach Größe sortieren: zuerst $\emptyset$, dann alle mit einem Element, mit zwei Elementen, …, zuletzt $M$.
3. Nachzählen.

![Die acht Teilmengen von {1, 2, 3}, von unten nach oben nach Größe sortiert und mit Linien verbunden](bild:potenzmenge "Alle Teilmengen von $\{1, 2, 3\}$: $1 + 3 + 3 + 1 = 8 = 2^3$. Eine Linie nach oben heißt: Es kommt ein Element dazu.")

## Beispiele

> [!BEISPIEL] Mengen umschreiben
> - $\{x \in \mathbb{N} : x^2 < 20\} = \{1, 2, 3, 4\}$, denn $4^2 = 16$ und $5^2 = 25$.
> - $\{x \in \mathbb{Z} : x^2 = 9\} = \{-3, 3\}$
> - $\{x \in \mathbb{N} : 2x + 5 = 3\} = \emptyset$, denn $x = -1$ ist keine natürliche Zahl.
> - $\{x \in \mathbb{N} : x \text{ ist Teiler von } 12\} = \{1, 2, 3, 4, 6, 12\}$
> - $\{2, 4, 8, 16, \dots\} = \{2^n : n \in \mathbb{N}\}$
> - $\{1, 4, 9, 16, 25\} = \{n^2 : n \in \mathbb{N},\; n \le 5\}$

> [!BEISPIEL] Vorlesungsübung 3.1 – Größe von Mengen
> - $A = \{x \in \mathbb{N} : 0 < x < 9,\; x \text{ Primzahl}\} = \{2, 3, 5, 7\}$, also $|A| = 4$. Es gilt $3 \in A$, aber $9 \notin A$.
> - $C = \{x \in \mathbb{R} : x > 0 \text{ und } x < 0\} = \emptyset$, also $|C| = 0$. Keine Zahl ist zugleich positiv und negativ.
> - $D = \{x \in \mathbb{R} : x^2 = 1\} = \{-1, 1\}$, also $|D| = 2$. Es gilt $-1 \in D$, aber $2 \notin D$.

> [!BEISPIEL] Mengen in Mengen
> $M = \{1, \{1\}, \{1, 2\}, \emptyset\}$
>
> | Frage | Antwort | Warum |
> |---|---|---|
> | Wie viele Elemente? | $4$ | vier Einträge auf der obersten Ebene |
> | $\{1\} \in M$? | ja | $\{1\}$ steht als Eintrag da |
> | $\{1\} \subseteq M$? | auch ja | das einzige Element von $\{1\}$ ist $1$, und $1 \in M$ |
> | $2 \in M$? | nein | $2$ steckt nur in $\{1, 2\}$ |
> | $\emptyset \in M$? | ja | hier ist $\emptyset$ ein Eintrag |
> | $\emptyset \subseteq M$? | ja | gilt immer |

> [!BEISPIEL] Vorlesungsübung 3.2 – Teilmengen erkennen
> $M = \{10, 11, 12\}$, $N = \{10, 12\}$, $O = \{11, 12, 10\}$, $P = \{\{11\}\}$, $Q = \{10, \{11\}, 12\}$
>
> - $M = O$, die Reihenfolge ist egal. Damit gilt $M \subseteq O$ und $O \subseteq M$.
> - $N \subset M$, $N \subset O$ und $N \subset Q$, denn $10$ und $12$ liegen überall drin.
> - $P \subset Q$, denn das einzige Element von $P$ ist $\{11\}$, und das ist ein Eintrag von $Q$.
> - $P \nsubseteq M$ und $M \nsubseteq Q$: Die Zahl $11$ und die Menge $\{11\}$ sind verschiedene Dinge.
>
> Zweite Gruppe: $A = \{x : x^2 = 4\} = \{-2, 2\}$. Es gilt $A \subset \mathbb{Z}$, aber $A \nsubseteq \mathbb{N}$, weil $-2 \notin \mathbb{N}$.

> [!BEISPIEL] Vorlesungsübung 3.3 – Potenzmengen
> - $\mathcal{P}(\{1, 2\}) = \{\emptyset, \{1\}, \{2\}, \{1, 2\}\}$ → $2^2 = 4$ Elemente
> - $\mathcal{P}(\{1, 2, 3\})$ hat $2^3 = 8$ Elemente: $\emptyset$, $\{1\}$, $\{2\}$, $\{3\}$, $\{1, 2\}$, $\{1, 3\}$, $\{2, 3\}$, $\{1, 2, 3\}$
> - $\mathcal{P}(\emptyset) = \{\emptyset\}$ → $2^0 = 1$ Element. Die Potenzmenge ist also **nie leer**.
> - $O = \{\emptyset, a, \{a, b\}\}$ hat drei Elemente, also $8$ Teilmengen. Trick: Nenne die drei Einträge im Kopf $x$, $y$, $z$ und schreib die Teilmengen wie gewohnt auf:
>   $\emptyset$, $\{\emptyset\}$, $\{a\}$, $\{\{a, b\}\}$, $\{\emptyset, a\}$, $\{\emptyset, \{a, b\}\}$, $\{a, \{a, b\}\}$, $O$

## Typische Fehler

> [!ACHTUNG]
> - $\{1\} \in \{1, 2\}$ schreiben. Richtig ist $1 \in \{1, 2\}$ oder $\{1\} \subseteq \{1, 2\}$.
> - $\emptyset$ und $\{\emptyset\}$ gleichsetzen. Die erste Schachtel ist leer, in der zweiten liegt eine leere Schachtel.
> - Bei der Potenzmenge $\emptyset$ oder die Menge selbst vergessen. Nachzählen hilft: Es sind immer $2^n$.
> - Elemente der inneren Mengen mitzählen. Gezählt wird nur die oberste Ebene.
> - Die $0$ zu $\mathbb{N}$ zählen. Im Kurs gilt $\mathbb{N} = \{1, 2, 3, \dots\}$.

## Hintergrund: Wann Mengen Ärger machen

> [!DEFINITION] Russellsche Antinomie
> Der Widerspruch, der bei der „Menge aller Mengen, die sich nicht selbst enthalten“ entsteht. Als Bild: das **Barbier-Paradoxon**. Der Barbier rasiert genau die Männer, die sich nicht selbst rasieren. Rasiert er sich selbst? Beide Antworten führen zu einem Widerspruch.

Cantors einfache Vorstellung heißt **naive Mengenlehre**. Die **axiomatische Mengenlehre** nach **Zermelo-Fraenkel** legt mit festen Regeln fest, welche Mengen erlaubt sind, und schließt solche Fälle aus. Im Kurs bleibt es beim naiven Konzept. Gefragt werden vor allem die Namen.

## Selbsttest

> [!AUFGABE] Aufgabe 1
> Schreibe aufzählend: a) $\{x \in \mathbb{N} : 3x - 4 = 11\}$ b) $\{x \in \mathbb{Z} : x^2 \le 4\}$ c) $\{x \in \mathbb{N} : x \text{ ist Teiler von } 18\}$ d) $\{x \in \mathbb{R} : x^2 = -1\}$

> [!ANSATZ]
> Achte zuerst auf die Grundmenge. In $\mathbb{Z}$ gibt es auch negative Zahlen und die $0$.

> [!LOESUNG]
> - a) $3x = 15$, also $\{5\}$
> - b) $\{-2, -1, 0, 1, 2\}$
> - c) $\{1, 2, 3, 6, 9, 18\}$
> - d) $\emptyset$, denn ein Quadrat ist in $\mathbb{R}$ nie negativ.

> [!AUFGABE] Aufgabe 2
> Schreibe beschreibend mit $n \in \mathbb{N}$: a) $\{3, 6, 9, 12, \dots\}$ b) $\{1, 3, 5, 7, 9\}$ c) $\left\{\frac{1}{2}, \frac{1}{4}, \frac{1}{8}, \dots\right\}$

> [!ANSATZ]
> Setze probeweise $n = 1$, $n = 2$, $n = 3$ ein und schau, ob die ersten drei Elemente herauskommen.

> [!LOESUNG]
> - a) $\{3n : n \in \mathbb{N}\}$
> - b) $\{2n - 1 : n \in \mathbb{N},\; n \le 5\}$. Mit $2n + 1$ würde die Menge erst bei $3$ beginnen.
> - c) $\left\{\frac{1}{2^n} : n \in \mathbb{N}\right\}$

> [!AUFGABE] Aufgabe 3
> Sei $M = \{a, \{b\}, \{a, b\}\}$. Wahr oder falsch? a) $a \in M$ b) $b \in M$ c) $\{b\} \in M$ d) $\{a\} \subseteq M$ e) $\{b\} \subseteq M$ f) $\{\{b\}\} \subseteq M$ g) $|M| = 3$ h) $\emptyset \in M$ i) $\emptyset \subseteq M$

> [!ANSATZ]
> Schreib dir die drei Einträge der obersten Ebene untereinander: $a$, dann $\{b\}$, dann $\{a, b\}$.

> [!LOESUNG]
> - a) wahr
> - b) falsch, $b$ steckt nur in den inneren Mengen
> - c) wahr
> - d) wahr, denn $a \in M$
> - e) falsch, dafür müsste $b \in M$ gelten
> - f) wahr, denn $\{b\} \in M$
> - g) wahr
> - h) falsch, $\emptyset$ ist hier kein Eintrag
> - i) wahr, gilt immer

> [!AUFGABE] Aufgabe 4
> Gib $\mathcal{P}(\{\emptyset, 1\})$ an.

> [!ANSATZ]
> Die Menge hat zwei Elemente, nämlich $\emptyset$ und $1$. Es müssen also vier Teilmengen herauskommen.

> [!LOESUNG]
> $\mathcal{P}(\{\emptyset, 1\}) = \{\emptyset, \{\emptyset\}, \{1\}, \{\emptyset, 1\}\}$ – vier Elemente, $2^2 = 4$ ✓

## Checkliste – das kann ich

- [ ] Ich erkläre, was eine Menge, ein Element und die leere Menge sind.
- [ ] Ich wechsle zwischen aufzählender und beschreibender Schreibweise.
- [ ] Ich entscheide sicher, ob $\in$ oder $\subseteq$ hingehört, auch wenn Mengen in Mengen stecken.
- [ ] Ich kenne den Unterschied zwischen $\subseteq$ und $\subset$.
- [ ] Ich weiß, wie man die Gleichheit zweier Mengen beweist.
- [ ] Ich schreibe Potenzmengen vollständig auf und kenne die Anzahl $2^n$.

## Test

> [!FRAGE]
> Sei $M = \{1, 2, \{3\}\}$. Welche Aussage ist wahr?
> - [x] $\{3\} \in M$
> - [ ] $3 \in M$
> - [ ] $\{3\} \subseteq M$
> - [ ] $|M| = 4$
>
> $\{3\}$ steht als Eintrag in $M$. Für $\{3\} \subseteq M$ müsste die Zahl $3$ selbst ein Element von $M$ sein, das ist sie nicht. Gezählt werden drei Einträge.

> [!FRAGE]
> Eine Menge $M$ hat $4$ Elemente. Wie viele Elemente hat $\mathcal{P}(M)$?
> - [ ] $4$
> - [ ] $8$
> - [x] $16$
> - [ ] $24$
>
> $|\mathcal{P}(M)| = 2^4 = 16$. Wer $2 \cdot 4 = 8$ rechnet, verwechselt „mal zwei“ mit „zwei hoch“.

> [!FRAGE]
> Was ist $\mathcal{P}(\emptyset)$?
> - [ ] $\emptyset$
> - [x] $\{\emptyset\}$
> - [ ] $\{0\}$
> - [ ] nicht definiert
>
> Die leere Menge hat genau eine Teilmenge, nämlich sich selbst. Deshalb hat $\mathcal{P}(\emptyset)$ ein Element, passend zu $2^0 = 1$.

> [!FRAGE]
> Welche Menge ist $\{x \in \mathbb{N} : x^2 = 25\}$?
> - [ ] $\{-5, 5\}$
> - [x] $\{5\}$
> - [ ] $\{25\}$
> - [ ] $\emptyset$
>
> Die Gleichung hat die Lösungen $\pm 5$, aber $-5$ ist keine natürliche Zahl. $\{-5, 5\}$ wäre richtig, wenn die Grundmenge $\mathbb{Z}$ oder $\mathbb{R}$ wäre.

> [!FRAGE]
> Was bedeutet $M \subset N$ im Kurs?
> - [ ] $M$ ist ein Element von $N$.
> - [ ] Jedes Element von $N$ liegt auch in $M$.
> - [ ] $M$ und $N$ haben gleich viele Elemente.
> - [x] $M$ ist Teilmenge von $N$, und $N$ hat noch mindestens ein weiteres Element.
>
> $\subset$ steht für die **echte** Teilmenge: $M \subseteq N$ und $M \ne N$. Liegt jedes Element von $N$ in $M$, wäre es genau umgekehrt.

> [!FRAGE]
> Wie zeigt man, dass zwei Mengen $M$ und $N$ gleich sind?
> - [ ] Man zeigt $|M| = |N|$.
> - [x] Man zeigt $M \subseteq N$ und $N \subseteq M$.
> - [ ] Man findet ein Element, das in beiden liegt.
> - [ ] Man zeigt $M \in N$ und $N \in M$.
>
> Gleiche Anzahl reicht nicht: $\{1, 2\}$ und $\{3, 4\}$ sind gleich groß, aber verschieden. Erst beide Teilmengen-Richtungen zusammen ergeben $M = N$.

> [!FRAGE]
> Welche Beschreibung passt zu $\{1, 3, 5, 7, \dots\}$, wenn $\mathbb{N} = \{1, 2, 3, \dots\}$ ist?
> - [ ] $\{2n + 1 : n \in \mathbb{N}\}$
> - [x] $\{2n - 1 : n \in \mathbb{N}\}$
> - [ ] $\{n + 2 : n \in \mathbb{N}\}$
> - [ ] $\{2n : n \in \mathbb{N}\}$
>
> Für $n = 1$ muss $1$ herauskommen: $2 \cdot 1 - 1 = 1$ ✓. Mit $2n + 1$ beginnt die Menge erst bei $3$, die $1$ fehlt.

> [!FRAGE]
> Wie viele Elemente hat $\{1, 1, 2, \{1, 2\}\}$?
> - [ ] $2$
> - [x] $3$
> - [ ] $4$
> - [ ] $5$
>
> Verschiedene Einträge sind $1$, $2$ und die Menge $\{1, 2\}$, also drei. Die doppelte $1$ zählt nur einmal, und $\{1, 2\}$ ist ein einziges Element.

> [!FRAGE]
> Welche Aussage gilt für jede Menge $M$?
> - [ ] $\emptyset \in M$
> - [x] $\emptyset \subseteq M$
> - [ ] $M \subset M$
> - [ ] $M \in M$
>
> Die leere Menge ist Teilmenge jeder Menge. Element ist sie nur dann, wenn sie ausdrücklich als Eintrag dasteht.
