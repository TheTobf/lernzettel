---
titel: Mengenoperationen und Venn-Diagramme
typ: uebung
uebung: 4
teil: 2
datum: 2026-12-24
kurz: Schnitt, Vereinigung, Differenz und Komplement, die Rechengesetze mit De Morgan, die Felder-Methode für drei Mengen und Zählaufgaben.
---

## Worum geht's?

Mit Mengen kann man rechnen wie mit Aussagen: Aus „und“ wird der Schnitt, aus „oder“ die Vereinigung, aus „nicht“ das Komplement. Kreise machen das sichtbar. Am Ende dieses Zettels prüfst du jede Mengengleichung mit einem festen Verfahren und löst die typischen Aufgaben vom Typ „Von 100 Leuten haben 48 …“.

## Begriffe

> [!DEFINITION] Venn-Diagramm
> Kreise für Mengen in einem Rechteck für die Grundmenge. Überlappen sich zwei Kreise, liegen dort die gemeinsamen Elemente.

![Venn-Diagramm: Nur der gemeinsame Teil von M und N ist gefärbt](bild:venn-schnitt "**Schnitt** $M \cap N$: in $M$ **und** in $N$")
![Venn-Diagramm: Beide Kreise M und N sind ganz gefärbt](bild:venn-vereinigung "**Vereinigung** $M \cup N$: in $M$ **oder** in $N$ (oder in beiden)")
![Venn-Diagramm: Nur der Teil von M außerhalb von N ist gefärbt](bild:venn-differenz "**Differenz** $M \setminus N$: in $M$, aber nicht in $N$")
![Venn-Diagramm: Alles in der Grundmenge außerhalb von M ist gefärbt](bild:venn-komplement "**Komplement** $\overline{M}$: alles in $\Omega$ außer $M$")

> [!DEFINITION] Schnittmenge
> $M \cap N = \{x : x \in M \land x \in N\}$ – alles, was in **beiden** Mengen liegt.

> [!DEFINITION] Vereinigungsmenge
> $M \cup N = \{x : x \in M \lor x \in N\}$ – alles, was in **mindestens einer** der beiden Mengen liegt.

> [!DEFINITION] Differenzmenge
> $M \setminus N = \{x : x \in M \land x \notin N\}$ – gelesen „$M$ ohne $N$“.

> [!DEFINITION] Grundmenge
> Die Menge $\Omega$ aller Objekte, die für ein Problem wichtig sind (auch **Universum**).

> [!DEFINITION] Komplementärmenge
> Alles, was in der Grundmenge liegt, aber nicht in $M$: $\overline{M} = \Omega \setminus M$. Allgemein für $M \subseteq N$: $\overline{M}_N = N \setminus M$, das **Komplement** von $M$ bezüglich $N$.

> [!DEFINITION] disjunkt
> Zwei Mengen ohne gemeinsame Elemente: $M \cap N = \emptyset$.

![Zwei Kreise M und N, die sich nicht berühren](bild:disjunkt "Disjunkte Mengen: Die Kreise berühren sich nicht.")

> [!TIPP] Eselsbrücke für die Zeichen
> $\cup$ sieht aus wie ein **Topf**: Da passt alles hinein, also die Vereinigung. $\cap$ ist der umgedrehte Topf: Nur was wirklich in beiden steckt, bleibt darunter. Und $\cup$ gehört zu $\lor$, $\cap$ zu $\land$, das sind dieselben Formen in eckig.

## Formeln & Regeln

> [!MERKE] Mengen sind Logik mit Kreisen
> | Mengen | Logik | Wort |
> |---|---|---|
> | $\cap$ | $\land$ | und |
> | $\cup$ | $\lor$ | oder |
> | $\overline{M}$ | $\neg$ | nicht |
> | $\subseteq$ | $\Rightarrow$ | wenn … dann |
> | $=$ | $\Leftrightarrow$ | genau dann, wenn |
>
> Auch die Bindungsstärke ist dieselbe: zuerst Komplement und Differenz, dann $\cap$ und $\cup$, zuletzt $\subseteq$ und $=$. Setz im Zweifel Klammern.

> [!FORMEL] Rechengesetze
> | Gesetz | Formel |
> |---|---|
> | Kommutativ | $L \cup M = M \cup L$ und $L \cap M = M \cap L$ |
> | Assoziativ | $(L \cup M) \cup N = L \cup (M \cup N)$, genauso für $\cap$ |
> | Distributiv | $L \cap (M \cup N) = (L \cap M) \cup (L \cap N)$ |
> | Distributiv | $L \cup (M \cap N) = (L \cup M) \cap (L \cup N)$ |
> | Komplement | $M \cup \overline{M} = \Omega$ und $M \cap \overline{M} = \emptyset$ |
> | doppeltes Komplement | $\overline{\overline{M}} = M$ |
> | $\emptyset$ und $\Omega$ | $\overline{\emptyset} = \Omega$ und $\overline{\Omega} = \emptyset$ |

> [!FORMEL] De Morgan für Mengen
> $$
> \overline{M \cup N} = \overline{M} \cap \overline{N} \qquad\qquad \overline{M \cap N} = \overline{M} \cup \overline{N}
> $$
> Merksatz: **Strich durchbrechen, Zeichen umdrehen.** Der lange Strich wird in zwei kurze Striche geteilt, dabei wird aus $\cup$ ein $\cap$ und umgekehrt.

> [!FORMEL] Differenz umschreiben
> $M \setminus N = M \cap \overline{N}$ – praktisch, um Ausdrücke mit den Gesetzen zu vereinfachen.

> [!FORMEL] Anzahlen (endliche Mengen)
> $$
> |M \cup N| = |M| + |N| - |M \cap N|
> $$
> $$
> |M \setminus N| = |M| - |M \cap N| = |M \cup N| - |N|
> $$
> Der Schnitt wird abgezogen, weil er sonst **doppelt** gezählt wäre.

## So gehst du vor

**Einen Ausdruck mit konkreten Mengen ausrechnen**

1. Komplemente zuerst bestimmen (alles aus $\Omega$, was nicht in der Menge ist).
2. Dann Klammern von innen nach außen.
3. Ergebnis der Größe nach aufschreiben, nichts doppelt.

**Felder-Methode für drei Mengen**

Drei Kreise teilen $\Omega$ in **8 Felder**. Gib jedem Feld eine Nummer, dann wird aus jedem Ausdruck eine kleine Rechnung mit Nummern.

![Drei überlappende Kreise A, B und C in einem Rechteck, die acht Felder sind von 1 bis 8 nummeriert](bild:venn-drei-felder "$A = \{1, 4, 5, 7\}$, $B = \{2, 4, 6, 7\}$, $C = \{3, 5, 6, 7\}$, $\Omega = \{1, \dots, 8\}$")

1. Jede Menge durch ihre Feldnummern ersetzen.
2. Von innen nach außen ausrechnen. Komplement heißt: alle Nummern von $1$ bis $8$ außer diesen.
3. Die Felder im Ergebnis schraffieren.

**Eine Mengengleichung prüfen**

1. Linke und rechte Seite getrennt in Feldnummern ausrechnen.
2. Gleiche Nummern: Die Gleichung gilt.
3. Verschiedene Nummern: Sie gilt nicht. Das Feld, das nur auf einer Seite steht, ist dein Gegenbeispiel.

**Zählaufgaben mit zwei oder drei Mengen**

1. Kreise zeichnen und **mit der Mitte anfangen** (dem, was in allen Mengen liegt).
2. Nach außen arbeiten und immer abziehen, was innen schon steht.
3. Zum Schluss alle Felder addieren und mit der Gesamtzahl vergleichen.

> [!ACHTUNG] Auf die Wörter achten
> „**nur** $A$“ ist Feld 1, „**genau zwei**“ sind die Felder 4, 5 und 6 zusammen, „**mindestens zwei**“ nimmt Feld 7 dazu, „**keins**“ ist Feld 8.

## Beispiele

> [!BEISPIEL] Vorlesungsübung 3.4 – alle Operationen
> $M = \{A, B, C, D, E\}$, $N = \{B, D, F\}$, $O = \{A, F\}$
>
> | Paar | $\cap$ | $\cup$ | erste ohne zweite | zweite ohne erste |
> |---|---|---|---|---|
> | $M, N$ | $\{B, D\}$ | $\{A, B, C, D, E, F\}$ | $\{A, C, E\}$ | $\{F\}$ |
> | $M, O$ | $\{A\}$ | $\{A, B, C, D, E, F\}$ | $\{B, C, D, E\}$ | $\{F\}$ |
> | $N, O$ | $\{F\}$ | $\{A, B, D, F\}$ | $\{B, D\}$ | $\{A\}$ |
>
> Die Differenz ist **nicht** kommutativ: $M \setminus N \ne N \setminus M$.
>
> **Übung 3.6, Anzahlen prüfen:** $|M \cup N| = 5 + 3 - 2 = 6$ ✓ und $|M \setminus N| = 5 - 2 = 3$ ✓

> [!BEISPIEL] Vorlesungsübung 3.5 – Distributivgesetz prüfen
> Mit denselben Mengen: $M \cap (N \cup O) = M \cap \{A, B, D, F\} = \{A, B, D\}$
>
> und $(M \cap N) \cup (M \cap O) = \{B, D\} \cup \{A\} = \{A, B, D\}$ ✓

> [!BEISPIEL] Vorlesungsübung 3.7 – De Morgan prüfen
> $\Omega = \{1, \dots, 6\}$, $A = \{1, 3, 4, 5\}$, $B = \{2, 3, 5\}$. Zuerst die Komplemente: $\overline{A} = \{2, 6\}$ und $\overline{B} = \{1, 4, 6\}$.
>
> - $\overline{A \cup B} = \overline{\{1, 2, 3, 4, 5\}} = \{6\}$ und $\overline{A} \cap \overline{B} = \{6\}$ ✓
> - $\overline{A \cap B} = \overline{\{3, 5\}} = \{1, 2, 4, 6\}$ und $\overline{A} \cup \overline{B} = \{1, 2, 4, 6\}$ ✓

> [!BEISPIEL] Felder-Methode
> $A \cap (B \cup C) = \{1, 4, 5, 7\} \cap \{2, 3, 4, 5, 6, 7\} = \{4, 5, 7\}$

![Drei Kreise A, B und C, die Felder 4, 5 und 7 sind gefärbt](bild:venn-drei-beispiel "$A \cap (B \cup C)$ sind die Felder $4$, $5$ und $7$.")

> [!BEISPIEL] Gilt die Gleichung?
> **Behauptung 1:** $A \setminus (B \cup C) = (A \setminus B) \cap (A \setminus C)$
>
> - links: $\{1, 4, 5, 7\} \setminus \{2, 3, 4, 5, 6, 7\} = \{1\}$
> - rechts: $\{1, 5\} \cap \{1, 4\} = \{1\}$ → **gilt**
>
> **Behauptung 2:** $A \setminus (B \cap C) = (A \setminus B) \cap (A \setminus C)$
>
> - links: $\{1, 4, 5, 7\} \setminus \{6, 7\} = \{1, 4, 5\}$
> - rechts: $\{1\}$ → **gilt nicht**. Gegenbeispiel sind die Felder $4$ und $5$.

> [!BEISPIEL] Zählen mit zwei Mengen
> Von $30$ Studierenden kennen $18$ Excel und $12$ Python, $5$ kennen beides. Wie viele kennen keins von beiden?
>
> - Mitte: $5$ · nur Excel: $18 - 5 = 13$ · nur Python: $12 - 5 = 7$
> - mindestens eins: $13 + 5 + 7 = 25$, Kontrolle mit der Formel: $18 + 12 - 5 = 25$ ✓
> - keins: $30 - 25 = \mathbf{5}$

> [!BEISPIEL] Zählen mit drei Mengen
> $100$ Personen: $|A| = 48$, $|B| = 40$, $|C| = 35$, $|A \cap B| = 15$, $|A \cap C| = 12$, $|B \cap C| = 10$, alle drei: $5$.
>
> | Feld | Rechnung | Anzahl |
> |---|---|---:|
> | 7 (alle drei) | gegeben | 5 |
> | 4 (nur $A$ und $B$) | $15 - 5$ | 10 |
> | 5 (nur $A$ und $C$) | $12 - 5$ | 7 |
> | 6 (nur $B$ und $C$) | $10 - 5$ | 5 |
> | 1 (nur $A$) | $48 - 10 - 7 - 5$ | 26 |
> | 2 (nur $B$) | $40 - 10 - 5 - 5$ | 20 |
> | 3 (nur $C$) | $35 - 7 - 5 - 5$ | 18 |
> | 8 (keins) | $100 - 91$ | 9 |
>
> Genau zwei: $10 + 7 + 5 = 22$. Mindestens zwei: $22 + 5 = 27$.

## Typische Fehler

> [!ACHTUNG]
> - Den Schnitt beim Zählen nicht abziehen: $18 + 12 = 30$ zählt die fünf Doppelten zweimal.
> - Beim Komplement die Grundmenge vergessen. Ohne $\Omega$ ist $\overline{M}$ nicht bestimmt.
> - De Morgan ohne Zeichenwechsel: $\overline{M \cup N}$ ist **nicht** $\overline{M} \cup \overline{N}$.
> - $M \setminus N$ mit $N \setminus M$ verwechseln.
> - „$15$ sind in $A$ und $B$“ als „nur in $A$ und $B$“ lesen. In den $15$ stecken die mit, die auch in $C$ sind.

> [!TIPP]
> Prüfe jede Mengengleichung mit den acht Feldern. Das dauert eine Minute und ist ein vollständiger Beweis, weil die acht Felder alle Fälle abdecken.

## Selbsttest

> [!AUFGABE] Aufgabe 1
> $\Omega = \{1, \dots, 10\}$, $A = \{2, 4, 6, 8, 10\}$, $B = \{1, 2, 3, 4, 5\}$. Bestimme $A \cap B$, $A \cup B$, $A \setminus B$, $B \setminus A$, $\overline{A}$ und $\overline{A \cup B}$.

> [!ANSATZ]
> Schreib die Zahlen von $1$ bis $10$ in eine Zeile und markiere, was zu $A$ und was zu $B$ gehört.

> [!LOESUNG]
> - $A \cap B = \{2, 4\}$
> - $A \cup B = \{1, 2, 3, 4, 5, 6, 8, 10\}$
> - $A \setminus B = \{6, 8, 10\}$ und $B \setminus A = \{1, 3, 5\}$
> - $\overline{A} = \{1, 3, 5, 7, 9\}$ und $\overline{A \cup B} = \{7, 9\}$

> [!AUFGABE] Aufgabe 2
> Welche Felder gehören zu $(A \cup B) \cap \overline{C}$?

> [!ANSATZ]
> $\overline{C}$ sind alle Felder außer $3, 5, 6, 7$.

> [!LOESUNG]
> $A \cup B = \{1, 2, 4, 5, 6, 7\}$ und $\overline{C} = \{1, 2, 4, 8\}$, also Felder $\{1, 2, 4\}$.

> [!AUFGABE] Aufgabe 3
> Von $50$ Gästen bestellen $28$ Kaffee und $20$ Kuchen, $9$ bestellen nichts davon. Wie viele bestellen beides?

> [!ANSATZ]
> Wie viele bestellen mindestens eins? Dann in $|M \cup N| = |M| + |N| - |M \cap N|$ einsetzen.

> [!LOESUNG]
> Mindestens eins: $50 - 9 = 41$. Aus $41 = 28 + 20 - x$ folgt $x = 7$.
>
> Probe: nur Kaffee $21$, nur Kuchen $13$, beides $7$, nichts $9$ → zusammen $50$ ✓

> [!AUFGABE] Aufgabe 4
> Vereinfache $\overline{\overline{A} \cup B}$.

> [!ANSATZ]
> De Morgan anwenden, dann das doppelte Komplement auflösen.

> [!LOESUNG]
> $\overline{\overline{A} \cup B} = \overline{\overline{A}} \cap \overline{B} = A \cap \overline{B} = A \setminus B$

## Checkliste – das kann ich

- [ ] Ich bilde Schnitt, Vereinigung, Differenz und Komplement mit konkreten Mengen.
- [ ] Ich zeichne die vier Venn-Diagramme aus dem Kopf.
- [ ] Ich übersetze zwischen Mengen und Logik ($\cap$ und $\land$, $\cup$ und $\lor$).
- [ ] Ich wende De Morgan auf Mengen an.
- [ ] Ich prüfe Mengengleichungen mit der Felder-Methode.
- [ ] Ich löse Zählaufgaben mit zwei und drei Mengen und unterscheide „nur“, „genau zwei“ und „mindestens zwei“.

## Test

> [!FRAGE]
> $A = \{1, 2, 3, 4\}$ und $B = \{3, 4, 5\}$. Was ist $A \setminus B$?
> - [x] $\{1, 2\}$
> - [ ] $\{5\}$
> - [ ] $\{3, 4\}$
> - [ ] $\{1, 2, 5\}$
>
> $A \setminus B$ enthält alles aus $A$, was nicht in $B$ liegt. $\{5\}$ wäre $B \setminus A$, die Reihenfolge zählt also.

> [!FRAGE]
> Welche Formel ist die De Morgansche Regel für Mengen?
> - [ ] $\overline{M \cup N} = \overline{M} \cup \overline{N}$
> - [x] $\overline{M \cup N} = \overline{M} \cap \overline{N}$
> - [ ] $\overline{M \cup N} = M \cap N$
> - [ ] $\overline{M \cup N} = \Omega \cap N$
>
> „Nicht in $M$ oder $N$“ heißt „nicht in $M$ **und** nicht in $N$“. Beim Aufteilen des Strichs dreht sich das Zeichen um.

> [!FRAGE]
> In einem Kurs mit $40$ Leuten spielen $22$ Fußball und $15$ Tennis, $6$ spielen beides. Wie viele spielen mindestens eine der beiden Sportarten?
> - [ ] $37$
> - [x] $31$
> - [ ] $43$
> - [ ] $25$
>
> $22 + 15 - 6 = 31$. Bei $37$ sind die sechs, die beides spielen, doppelt gezählt. $25$ wären die, die genau eine Sportart spielen.

> [!FRAGE]
> Was bedeutet es, wenn zwei Mengen disjunkt sind?
> - [ ] Sie sind gleich groß.
> - [ ] Ihre Vereinigung ist leer.
> - [x] Ihr Schnitt ist leer.
> - [ ] Eine liegt ganz in der anderen.
>
> Disjunkt heißt $M \cap N = \emptyset$, es gibt keine gemeinsamen Elemente. Die Vereinigung ist nur leer, wenn beide Mengen leer sind.

> [!FRAGE]
> $\Omega = \{1, \dots, 8\}$ und $M = \{2, 4, 6\}$. Was ist $\overline{M}$?
> - [ ] $\{1, 3, 5\}$
> - [ ] $\{2, 4, 6, 8\}$
> - [x] $\{1, 3, 5, 7, 8\}$
> - [ ] $\{-2, -4, -6\}$
>
> Das Komplement ist alles aus $\Omega$, was nicht in $M$ liegt, also auch $7$ und $8$. Wer nur bis $6$ schaut, vergisst die Grundmenge.

> [!FRAGE]
> Welches Logik-Zeichen gehört zur Vereinigung $M \cup N$?
> - [ ] $\land$, denn $x$ muss in beiden liegen
> - [x] $\lor$, denn $x$ muss in mindestens einer liegen
> - [ ] $\neg$, denn $x$ darf nicht in $M$ liegen
> - [ ] $\Rightarrow$, denn aus $x \in M$ folgt $x \in N$
>
> $M \cup N = \{x : x \in M \lor x \in N\}$. Das „und“ gehört zum Schnitt, die Implikation zur Teilmenge.

> [!FRAGE]
> Von den Befragten sind $20$ in $A$ und $B$, davon $8$ auch in $C$. Wie viele sind in $A$ und $B$, aber nicht in $C$?
> - [ ] $8$
> - [ ] $20$
> - [x] $12$
> - [ ] $28$
>
> In den $20$ stecken die $8$ schon mit drin, also $20 - 8 = 12$. Deshalb beginnt man bei Zählaufgaben immer in der Mitte.

> [!FRAGE]
> Was ist $A \cap \overline{B}$ anders geschrieben?
> - [x] $A \setminus B$
> - [ ] $B \setminus A$
> - [ ] $\overline{A \cap B}$
> - [ ] $\emptyset$
>
> Alle Elemente, die in $A$, aber nicht in $B$ liegen, bilden genau die Differenz $A \setminus B$. $\overline{A \cap B}$ enthält auch alles außerhalb von $A$.

> [!FRAGE]
> Wie viele Felder hat ein Venn-Diagramm mit drei Mengen, wenn man das Feld außerhalb aller Kreise mitzählt?
> - [ ] $3$
> - [ ] $6$
> - [ ] $7$
> - [x] $8$
>
> Bei jeder Menge gibt es „drin“ oder „nicht drin“: $2 \cdot 2 \cdot 2 = 8$. Mit $7$ hätte man das Feld außerhalb vergessen. Das ist dieselbe Zahl wie die Zeilen einer Wahrheitstafel mit drei Aussagen.
