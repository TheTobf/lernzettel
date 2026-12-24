---
titel: Partitionen, Vielfachenmengen, Intervalle und Halbebenen
typ: uebung
uebung: 4
teil: 3
datum: 2026-12-24
kurz: Schnitt und Vereinigung vieler Mengen, die vier Prüffragen für Partitionen, Mengen aus Vielfachen, Intervalle am Zahlenstrahl und Flächen in der Ebene.
---

## Worum geht's?

Hier kommen die Aufgabentypen von Übungsblatt 4, die über einfache Schnitte hinausgehen: viele Mengen auf einmal, das saubere Aufteilen einer Menge (Partition) und Mengen, die man zeichnen kann, nämlich Intervalle auf dem Zahlenstrahl und Flächen in der Ebene. Zu jedem Typ gibt es ein kurzes Rezept.

## Begriffe

> [!DEFINITION] Indexmenge
> Die Menge $I$ der „Nummern“, über die man läuft, wenn man viele Mengen $M_i$ schneidet oder vereinigt. Sie kann endlich sein ($I = \{1, 2, 3\}$) oder unendlich ($I = \mathbb{N}$).

| Schreibweise | Bedeutung |
|---|---|
| $\bigcap_{i \in I} M_i$ | Elemente, die in **allen** $M_i$ liegen |
| $\bigcup_{i \in I} M_i$ | Elemente, die in **mindestens einem** $M_i$ liegen |

> [!DEFINITION] Partition
> Eine Zerlegung einer Menge $M$ in **nichtleere**, **paarweise disjunkte** Teilmengen, die zusammen ganz $M$ ergeben. Jedes Element liegt also in **genau einem** Teil. Man nennt das auch **Klasseneinteilung**, die Teile heißen **Klassen**.

> [!DEFINITION] paarweise disjunkt
> Je zwei verschiedene Mengen haben kein gemeinsames Element: $A_i \cap A_j = \emptyset$ für alle $i \ne j$.

![Ein Rechteck ist in drei Bereiche geteilt, die fünf Punkte a bis e liegen jeweils in genau einem Bereich](bild:partition-ja "**Partition:** Jeder Punkt liegt in genau einem Teil.")
![Zwei Ovale überlappen sich, der Punkt b liegt in beiden, der Punkt d in keinem](bild:partition-nein "**Keine Partition:** $b$ liegt in zwei Teilen, $d$ in keinem.")

> [!TIPP] Bild im Kopf: Pizza schneiden
> Eine Partition ist wie eine geschnittene Pizza: Kein Stück ist leer, kein Stück überlappt ein anderes, und zusammen ergeben sie wieder die ganze Pizza.

> [!DEFINITION] Vielfachenmenge
> $V_n = \{n, 2n, 3n, \dots\} = \{k \cdot n : k \in \mathbb{N}\}$ – alle Vielfachen von $n$. Beispiel: $V_4 = \{4, 8, 12, \dots\}$.

> [!DEFINITION] Halbebene
> Alle Punkte $(x \mid y)$ der Ebene $\mathbb{R}^2$, die auf einer Seite einer Geraden liegen. Eine Ungleichung wie $y \le 2x + 3$ beschreibt eine Halbebene.

## Formeln & Regeln

> [!MERKE] Vier Prüffragen für eine Partition von $M$
> 1. Ist jeder Teil eine **Teilmenge** von $M$ (also selbst eine Menge, nur mit Elementen aus $M$)?
> 2. Ist **kein Teil leer**?
> 3. Sind die Teile **paarweise disjunkt** (kein Element doppelt)?
> 4. Ergeben alle Teile zusammen **ganz $M$** (kein Element fehlt)?
>
> Vier Mal ja: Partition. Bei einem Nein ist genau dieser Punkt deine Begründung.

> [!FORMEL] Regeln für Vielfachenmengen
> - $V_a \subseteq V_b$ gilt genau dann, wenn $b$ ein Teiler von $a$ ist. Beispiel: $V_6 \subseteq V_3$, denn jedes Vielfache von $6$ ist auch eins von $3$.
> - $V_a \cap V_b = V_{\text{kgV}(a, b)}$, denn im Schnitt liegen die **gemeinsamen** Vielfachen. Beispiel: $V_4 \cap V_6 = V_{12}$.
> - Liegt eine Menge in der anderen, ist die Vereinigung die größere: $V_6 \cup V_3 = V_3$.

> [!FORMEL] Intervalle als Mengen
> - $[a; b] = \{x \in \mathbb{R} : a \le x \le b\}$ – eckige Klammer: Rand gehört dazu
> - $(a; b) = \{x \in \mathbb{R} : a < x < b\}$ – runde Klammer: Rand gehört nicht dazu
> - $(a; \infty) = \{x \in \mathbb{R} : x > a\}$ – bei $\infty$ steht immer eine runde Klammer

> [!FORMEL] Flächen in der Ebene
> - $y \ge mx + b$: alles **oberhalb** der Geraden, $y \le mx + b$: alles **unterhalb**.
> - Bei $\ge$ und $\le$ gehört die Gerade dazu (durchgezogen), bei $>$ und $<$ nicht (gestrichelt).
> - $x \ge 0 \land y \ge 0$ ist der **erste Quadrant** (rechts oben).

## So gehst du vor

**Schnitt und Vereinigung über eine Indexmenge**

1. Schreib die ersten drei bis vier Mengen untereinander auf.
2. $\bigcup$: alles sammeln, was irgendwo steht. $\bigcap$: nur behalten, was überall steht.
3. Bei $I = \mathbb{N}$ das Muster suchen. Ein Schnitt über unendlich viele Mengen kann auch leer sein.

**Intervalle schneiden und vereinigen**

1. Beide Intervalle übereinander auf Zahlenstrahlen zeichnen.
2. **Schnitt:** der Bereich, in dem beide Linien liegen. Liegen zwei Ränder auf derselben Zahl, gewinnt die strengere (runde) Klammer.
3. **Vereinigung:** alles, was von mindestens einer Linie bedeckt ist. Bei gleichem Rand gewinnt die eckige Klammer.

![Oben die Intervalle A von minus 1 bis 3 und B von 1 bis 5, darunter ihr Schnitt und ihre Vereinigung](bild:intervalle-verknuepfen "$A = [-1; 3]$ und $B = (1; 5)$: $A \cap B = (1; 3]$, $A \cup B = [-1; 5)$. Voller Punkt: gehört dazu. Leerer Punkt: gehört nicht dazu.")

**Halbebene zeichnen**

1. Nach $y$ umstellen. Teilst du dabei durch eine negative Zahl, **dreht sich das Zeichen um**.
2. Die Gerade $y = mx + b$ zeichnen: $b$ ist der Schnittpunkt mit der $y$-Achse, $m$ die Steigung.
3. Seite bestimmen ($\ge$ oben, $\le$ unten) und schraffieren.
4. Probe mit dem Punkt $(0 \mid 0)$: Stimmt die Ungleichung, liegt er in der Fläche.

![Koordinatensystem: Die Fläche unterhalb der Geraden y gleich 2x plus 3 ist gefärbt, der Punkt (0|0) liegt darin](bild:halbebene "$y - 2x \le 3 \Leftrightarrow y \le 2x + 3$. Probe mit $(0 \mid 0)$: $0 \le 3$ stimmt, der Punkt liegt in der Fläche.")

## Beispiele

> [!BEISPIEL] Vorlesungsübung 3.8 – viele Mengen
> **a)** $I = \{1, 2, 3\}$ mit $M_1 = \{a, f\}$, $M_2 = \{b, d, f\}$, $M_3 = \{a, b, c, d, e\}$
>
> - Schnitt: $M_1 \cap M_2 = \{f\}$, aber $f \notin M_3$, also $\bigcap_{i \in I} M_i = \emptyset$
> - Vereinigung: $\bigcup_{i \in I} M_i = \{a, b, c, d, e, f\}$
>
> **b)** $I = \mathbb{N}$ mit $M_i = \{1, \dots, i\}$, also $\{1\} \subset \{1, 2\} \subset \{1, 2, 3\} \subset \dots$
>
> - Schnitt: nur die $1$ liegt in allen, also $\{1\}$
> - Vereinigung: jede Zahl $n$ liegt spätestens in $M_n$, also $\mathbb{N}$

> [!BEISPIEL] Vorlesungsübung 3.9 – Partitionen
> **a)** Die fünf Partitionen von $\{a, b, c\}$:
>
> - drei Teile: $\{\{a\}, \{b\}, \{c\}\}$
> - zwei Teile: $\{\{a, b\}, \{c\}\}$, $\{\{a, c\}, \{b\}\}$, $\{\{b, c\}, \{a\}\}$
> - ein Teil: $\{\{a, b, c\}\}$
>
> **b)** $\{\{A, B\}, \{B, C\}\}$ ist nie eine Partition: $\{A, B\} \cap \{B, C\} = \{B\} \ne \emptyset$, das $B$ läge in zwei Klassen (Prüffrage 3).

> [!BEISPIEL] Partition prüfen
> $M = \{1, 2, 3, 4, 5, 6\}$
>
> | Vorschlag | Partition? | Begründung |
> |---|---|---|
> | $\{\{1, 2\}, \{3, 4\}, \{5, 6\}\}$ | ja | alle vier Prüffragen erfüllt |
> | $\{\{1, 2, 3\}, \{4, 5\}\}$ | nein | die $6$ fehlt (Frage 4) |
> | $\{\{1, 2, 3\}, \{3, 4, 5, 6\}\}$ | nein | die $3$ ist doppelt (Frage 3) |
> | $\{\{1, 2, 3\}, \emptyset, \{4, 5, 6\}\}$ | nein | ein Teil ist leer (Frage 2) |
> | $\{1, 2, \{3, 4, 5, 6\}\}$ | nein | $1$ und $2$ sind keine Mengen (Frage 1) |

> [!BEISPIEL] Vielfachenmengen
> - $V_4 \cap V_6$: gemeinsame Vielfache von $4$ und $6$ sind $12, 24, 36, \dots$, also $V_{12}$.
> - $V_5 \cap V_{10} = V_{10}$ und $V_5 \cup V_{10} = V_5$, denn $V_{10} \subseteq V_5$.
> - $V_2 \cap V_3 = V_6$: Eine Zahl ist genau dann durch $6$ teilbar, wenn sie gerade und durch $3$ teilbar ist.

> [!BEISPIEL] Halbebene mit Vorzeichenwechsel
> $6x - 2y > 4$
>
> $-2y > 4 - 6x \;\Leftrightarrow\; y < 3x - 2$ (geteilt durch $-2$, das Zeichen dreht sich)
>
> Also alles **unterhalb** der gestrichelten Geraden $y = 3x - 2$. Probe mit $(0 \mid 0)$: $0 > 4$ ist falsch, der Ursprung liegt nicht in der Fläche. Das passt, denn $0 < -2$ stimmt auch nicht.

## Typische Fehler

> [!ACHTUNG]
> - **Partition und Potenzmenge verwechseln.** Beides sind Mengen von Teilmengen. $\mathcal{P}(\{1, 2\}) = \{\emptyset, \{1\}, \{2\}, \{1, 2\}\}$ ist keine Partition: $\emptyset$ ist dabei, und die Elemente kommen mehrfach vor.
> - Bei $V_a \cap V_b$ einfach $a \cdot b$ nehmen. $V_4 \cap V_6 = V_{12}$, nicht $V_{24}$.
> - Die Richtung verwechseln: $V_6 \subseteq V_3$, obwohl $6$ die größere Zahl ist. Je größer $n$, desto **weniger** Vielfache.
> - Bei $\infty$ eine eckige Klammer schreiben. $\infty$ ist keine Zahl und gehört nie dazu.
> - Beim Umstellen nach $y$ das Zeichen nicht drehen.

## Selbsttest

> [!AUFGABE] Aufgabe 1
> $M_i = \{i, i + 1, i + 2\}$ für $i \in \{1, 2, 3\}$. Bestimme $\bigcap M_i$ und $\bigcup M_i$.

> [!ANSATZ]
> Schreib $M_1$, $M_2$ und $M_3$ untereinander auf.

> [!LOESUNG]
> $M_1 = \{1, 2, 3\}$, $M_2 = \{2, 3, 4\}$, $M_3 = \{3, 4, 5\}$. Schnitt: $\{3\}$, Vereinigung: $\{1, 2, 3, 4, 5\}$.

> [!AUFGABE] Aufgabe 2
> $M = \{a, b, c, d\}$. Ist es eine Partition? a) $\{\{a\}, \{b, c, d\}\}$ b) $\{\{a, b\}, \{c\}\}$ c) $\{\{a, b\}, \{b, c, d\}\}$ d) $\{\{a, b, c, d\}\}$

> [!ANSATZ]
> Geh die vier Prüffragen durch und nenne die erste, die mit Nein beantwortet wird.

> [!LOESUNG]
> - a) ja
> - b) nein, $d$ fehlt
> - c) nein, $b$ ist doppelt
> - d) ja, eine Partition darf auch aus einem einzigen Teil bestehen

> [!AUFGABE] Aufgabe 3
> Bestimme a) $V_6 \cap V_8$ b) $V_3 \cup V_{12}$ c) $[0; 4) \cap [2; 6]$ d) $(-\infty; 1] \cup (0; 3)$

> [!ANSATZ]
> a) kgV, b) eine Menge liegt in der anderen, c) und d) auf Zahlenstrahlen zeichnen.

> [!LOESUNG]
> - a) $\text{kgV}(6, 8) = 24$, also $V_{24}$
> - b) $V_{12} \subseteq V_3$, also $V_3$
> - c) $[2; 4)$
> - d) $(-\infty; 3)$

> [!AUFGABE] Aufgabe 4
> Beschreibe die Fläche zu $x + y \ge 2$. Liegt $(0 \mid 0)$ darin? Und $(3 \mid 1)$?

> [!ANSATZ]
> Nach $y$ umstellen und die Gerade zeichnen. Danach die Punkte einsetzen.

> [!LOESUNG]
> $y \ge -x + 2$: alles oberhalb der Geraden $y = -x + 2$, die Gerade gehört dazu. $(0 \mid 0)$: $0 \ge 2$ falsch, liegt nicht darin. $(3 \mid 1)$: $4 \ge 2$ wahr, liegt darin.

## Checkliste – das kann ich

- [ ] Ich bestimme Schnitt und Vereinigung über eine Indexmenge, auch über $\mathbb{N}$.
- [ ] Ich prüfe eine Partition mit den vier Prüffragen und nenne die richtige Begründung.
- [ ] Ich kenne den Unterschied zwischen Partition und Potenzmenge.
- [ ] Ich bilde Schnitt und Vereinigung von Vielfachenmengen über das kgV.
- [ ] Ich schneide und vereinige Intervalle und setze die Klammern richtig.
- [ ] Ich zeichne eine Halbebene und mache die Probe mit $(0 \mid 0)$.

## Test

> [!FRAGE]
> Welche Zerlegung ist eine Partition von $\{1, 2, 3, 4\}$?
> - [ ] $\{\{1, 2\}, \{2, 3, 4\}\}$
> - [ ] $\{\{1\}, \{2\}, \{3\}\}$
> - [x] $\{\{1, 3\}, \{2, 4\}\}$
> - [ ] $\{\emptyset, \{1, 2, 3, 4\}\}$
>
> Jedes Element muss in genau einem Teil liegen, und kein Teil darf leer sein. Bei den anderen ist die $2$ doppelt, fehlt die $4$ oder ist $\emptyset$ dabei.

> [!FRAGE]
> Was ist $V_4 \cap V_6$?
> - [ ] $V_2$
> - [x] $V_{12}$
> - [ ] $V_{24}$
> - [ ] $\emptyset$
>
> Im Schnitt liegen die gemeinsamen Vielfachen, das kleinste ist das kgV $12$. $V_{24}$ entsteht, wenn man nur $4 \cdot 6$ rechnet, dabei fehlt die $12$.

> [!FRAGE]
> $A = [0; 5)$ und $B = (2; 7]$. Was ist $A \cap B$?
> - [ ] $[0; 7]$
> - [ ] $[2; 5]$
> - [x] $(2; 5)$
> - [ ] $(2; 5]$
>
> Gemeinsam ist der Bereich zwischen $2$ und $5$. Die $2$ fehlt in $B$, die $5$ fehlt in $A$, also gehören beide Ränder nicht dazu.

> [!FRAGE]
> Was ist $\bigcap_{i \in \mathbb{N}} M_i$ für $M_i = \{1, 2, \dots, i\}$?
> - [x] $\{1\}$
> - [ ] $\mathbb{N}$
> - [ ] $\emptyset$
> - [ ] $\{1, 2, \dots, i\}$
>
> Nur die $1$ liegt schon in $M_1 = \{1\}$ und damit in allen Mengen. $\mathbb{N}$ ist die Vereinigung.

> [!FRAGE]
> Welche Seite der Geraden gehört zu $-y \le x - 3$?
> - [x] oberhalb von $y = -x + 3$, mit der Geraden
> - [ ] unterhalb von $y = -x + 3$, mit der Geraden
> - [ ] oberhalb von $y = x - 3$, ohne die Gerade
> - [ ] genau die Punkte auf der Geraden $y = x - 3$
>
> Mal $-1$ dreht das Zeichen: $y \ge -x + 3$. Wer das Drehen vergisst, landet bei „unterhalb“. Wegen $\le$ gehört die Gerade dazu.

> [!FRAGE]
> Was unterscheidet eine Partition von der Potenzmenge?
> - [ ] Eine Partition enthält immer die leere Menge.
> - [ ] Eine Partition enthält immer alle Teilmengen.
> - [x] In einer Partition liegt jedes Element in genau einem Teil.
> - [ ] Eine Potenzmenge besteht aus Zahlen statt aus Mengen.
>
> In der Potenzmenge stehen **alle** Teilmengen, auch $\emptyset$, und jedes Element kommt in vielen davon vor. Eine Partition teilt die Menge überschneidungsfrei auf.

> [!FRAGE]
> Welche Aussage über Vielfachenmengen stimmt?
> - [ ] $V_2 \subseteq V_4$
> - [x] $V_4 \subseteq V_2$
> - [ ] $V_2 \cap V_4 = V_8$
> - [ ] $V_2 \cup V_4 = V_4$
>
> Jedes Vielfache von $4$ ist gerade, liegt also in $V_2$. Umgekehrt ist $2$ kein Vielfaches von $4$.

> [!FRAGE]
> Wie prüft man am schnellsten, auf welcher Seite der Geraden die Lösungsfläche liegt?
> - [ ] Man setzt den Punkt ein, an dem die Gerade die $y$-Achse schneidet.
> - [x] Man setzt $(0 \mid 0)$ ein, falls dieser Punkt nicht auf der Geraden liegt.
> - [ ] Man vergleicht die Steigung mit $1$.
> - [ ] Man wählt immer die obere Seite.
>
> Ein Punkt auf der Geraden sagt nichts über die Seite aus. $(0 \mid 0)$ ist am leichtesten auszurechnen. Liegt er auf der Geraden, nimmt man einen anderen Punkt, z. B. $(1 \mid 0)$.
