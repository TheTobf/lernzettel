---
titel: Asymptotische Zerlegung und Partialbrüche
typ: uebung
uebung: 6
teil: 4
datum: 2026-12-24
kurz: Vorlesung Thema 5.7 – echt oder unecht, den ganzen Anteil abspalten, Polstelle und schiefe Asymptote ablesen und Brüche in einfache Teile zerlegen.
---

## Worum geht's?

Aus $\frac{7}{3}$ macht man $2 + \frac{1}{3}$, um die Größe besser zu sehen. Genau das geht auch mit Polynombrüchen: Man spaltet ein Polynom ab und behält einen kleinen Rest. Am Polynom erkennt man den Verlauf für große $x$. Im zweiten Teil wird ein Bruch in eine Summe einfacher Brüche zerlegt, was man später beim Integrieren braucht.

## Begriffe

> [!DEFINITION] Zählergrad und Nennergrad
> Der Grad $n$ des Zählerpolynoms und der Grad $m$ des Nennerpolynoms.

> [!DEFINITION] echt gebrochen-rational
> Zählergrad **kleiner** als Nennergrad ($n < m$). Beispiel: $\frac{3}{x + 1}$.

> [!DEFINITION] unecht gebrochen-rational
> Zählergrad **größer oder gleich** Nennergrad ($n \ge m$). Beispiel: $\frac{x^2 + 3x + 5}{x + 1}$.

> [!DEFINITION] asymptotische Zerlegung
> Ein unecht gebrochen-rationaler Ausdruck als Summe aus **ganzrationalem Anteil** (einem Polynom) und **echt gebrochen-rationalem Rest**.

> [!DEFINITION] Polstelle
> Eine Nullstelle des Nenners, die keine Nullstelle des Zählers ist. Dort hat der Graph eine **senkrechte Asymptote**.

> [!DEFINITION] schiefe Asymptote
> Die Gerade, der sich der Graph für $x \to \pm\infty$ immer weiter nähert. Man liest sie am ganzrationalen Anteil ab, wenn dieser Grad $1$ hat.

> [!DEFINITION] Partialbruch
> Ein möglichst einfacher echter Bruch, dessen Nenner eine Potenz eines nicht weiter zerlegbaren Polynoms ist, z. B. $\frac{1}{x - 3}$ oder $\frac{4}{(x - 1)^2}$.

> [!DEFINITION] Partialbruchzerlegung
> Einen echten, vollständig gekürzten Bruch als **Summe von Partialbrüchen** schreiben. Gebraucht wird sie vor allem in der Differential- und Integralrechnung.

## Formeln & Regeln

> [!FORMEL] Satz: asymptotische Zerlegung
> Jeder unecht gebrochen-rationale Ausdruck lässt sich per **Polynomdivision** zerlegen:
> $$
> \frac{p(x)}{q(x)} = \underbrace{g(x)}_{\text{Polynom}} + \underbrace{\frac{r(x)}{q(x)}}_{\text{echter Rest}}
> $$

> [!MERKE] Warum der Rest verschwindet
> Beim echten Rest wächst der Nenner schneller als der Zähler. Für sehr große $x$ geht der Rest gegen $0$, übrig bleibt das Polynom. Deshalb ist es die Asymptote.

> [!FORMEL] Ansatz für Partialbrüche
> | Nullstelle des Nenners | Ansatz |
> |---|---|
> | einfach bei $x_1$ | $\frac{A}{x - x_1}$ |
> | doppelt bei $a$ | $\frac{A}{x - a} + \frac{B}{(x - a)^2}$ |
> | dreifach bei $a$ | $\frac{A}{x - a} + \frac{B}{(x - a)^2} + \frac{C}{(x - a)^3}$ |

## So gehst du vor

**Asymptotisch zerlegen**

1. Grade vergleichen: Ist $n \ge m$? Sonst ist nichts zu tun.
2. Polynomdivision Zähler durch Nenner. Der Rest bleibt über dem Nenner stehen.
3. Ablesen: Polynom = schiefe Asymptote (bei Grad $1$), Nullstellen des Nenners = Polstellen.

**Partialbrüche mit der Methode der unbekannten Koeffizienten**

1. Nenner in Linearfaktoren zerlegen.
2. Ansatz mit $A$, $B$, … aufschreiben (Tabelle oben).
3. Beide Seiten mit dem Hauptnenner multiplizieren.
4. **Nullstellen einsetzen:** Dann fällt jeweils alles bis auf einen Summanden weg. Bei mehrfachen Nullstellen zusätzlich **Koeffizientenvergleich** (gleiche Potenzen links und rechts gleichsetzen).
5. Probe: ein beliebiges anderes $x$ einsetzen.

## Beispiele

> [!BEISPIEL] Asymptotische Zerlegung aus der Vorlesung
> $f(x) = \frac{x^2 + 3x + 5}{x + 1}$ mit $\mathbb{D} = \mathbb{R} \setminus \{-1\}$
>
> $(x^2 + 3x + 5) : (x + 1) = x + 2$, Rest $3$, also
> $$
> f(x) = x + 2 + \frac{3}{x + 1}
> $$
> - **Polstelle** $x = -1$ (senkrechte Asymptote)
> - **schiefe Asymptote** $y = x + 2$
> - Für $x > -1$ ist der Rest positiv, der Graph liegt über der Asymptote, für $x < -1$ darunter.

![Graph mit zwei Ästen, einer gestrichelten senkrechten Linie bei minus 1 und der gestrichelten schiefen Geraden y gleich x plus 2](bild:asymptoten "Der Graph schmiegt sich weit außen an $y = x + 2$ an und läuft bei $x = -1$ nach oben und unten weg.")

> [!BEISPIEL] Vorlesungsübung 5.8 a – einfache Nullstellen
> $$
> \frac{4}{x^2 - 2x - 3} = \frac{4}{(x + 1)(x - 3)} = \frac{A}{x + 1} + \frac{B}{x - 3}
> $$
> Mal Hauptnenner: $4 = A(x - 3) + B(x + 1)$
>
> - $x = 3$ einsetzen: $4 = 4B \Rightarrow B = 1$
> - $x = -1$ einsetzen: $4 = -4A \Rightarrow A = -1$
>
> Ergebnis: $-\frac{1}{x + 1} + \frac{1}{x - 3}$. Probe mit $x = 0$: links $\frac{4}{-3}$, rechts $-1 - \frac{1}{3} = -\frac{4}{3}$ ✓

> [!BEISPIEL] Vorlesungsübung 5.8 b – dreifache Nullstelle
> $$
> \frac{x^2 + 2x}{(x - 1)^3} = \frac{A}{x - 1} + \frac{B}{(x - 1)^2} + \frac{C}{(x - 1)^3}
> $$
> Mal Hauptnenner: $x^2 + 2x = A(x - 1)^2 + B(x - 1) + C = Ax^2 + (-2A + B)x + (A - B + C)$
>
> | Potenz | links | rechts | also |
> |---|---|---|---|
> | $x^2$ | $1$ | $A$ | $A = 1$ |
> | $x$ | $2$ | $-2A + B$ | $B = 4$ |
> | Zahl | $0$ | $A - B + C$ | $C = 3$ |
>
> Ergebnis: $\frac{1}{x - 1} + \frac{4}{(x - 1)^2} + \frac{3}{(x - 1)^3}$. Kontrolle: $x = 1$ einsetzen liefert sofort $C = 3$ ✓

> [!TIPP] Zuhaltemethode
> Bei einfachen Nullstellen geht es noch schneller: Halte im Nenner den Faktor $(x - 3)$ zu und setze $x = 3$ in den Rest ein: $\frac{4}{(3 + 1)} = 1 = B$. Dasselbe mit $(x + 1)$ und $x = -1$: $\frac{4}{(-1 - 3)} = -1 = A$. (Zusatz, nicht von den Folien. Es ist dieselbe Rechnung wie oben, nur kürzer.)

## Typische Fehler

> [!ACHTUNG]
> - Partialbrüche bei einem **unechten** Bruch ansetzen. Erst asymptotisch zerlegen, dann den Rest.
> - Bei mehrfachen Nullstellen nur den höchsten Nenner ansetzen. Es braucht **jede** Potenz von $1$ bis zur Vielfachheit.
> - Eine Polstelle melden, wo der Zähler auch $0$ ist. Vorher vollständig kürzen.
> - Echt und unecht verwechseln: $n = m$ ist schon **unecht**, z. B. $\frac{x + 1}{x - 1} = 1 + \frac{2}{x - 1}$.

## Selbsttest

> [!AUFGABE] Aufgabe 1
> Zerlege $\frac{2x^2 + x - 1}{x - 1}$ asymptotisch. Nenne Polstelle und schiefe Asymptote.

> [!ANSATZ]
> Polynomdivision oder Horner mit $x = 1$: Koeffizienten $2, 1, -1$.

> [!LOESUNG]
> $2x + 3 + \frac{2}{x - 1}$. Polstelle $x = 1$, schiefe Asymptote $y = 2x + 3$.

> [!AUFGABE] Aufgabe 2
> Partialbrüche: $\frac{5}{x^2 - x - 6}$

> [!ANSATZ]
> Nenner: $(x - 3)(x + 2)$

> [!LOESUNG]
> $5 = A(x + 2) + B(x - 3)$. $x = 3$: $A = 1$. $x = -2$: $B = -1$. Ergebnis: $\frac{1}{x - 3} - \frac{1}{x + 2}$

> [!AUFGABE] Aufgabe 3
> Partialbrüche: $\frac{x + 5}{(x + 2)^2}$

> [!ANSATZ]
> Doppelte Nullstelle, also zwei Summanden.

> [!LOESUNG]
> $x + 5 = A(x + 2) + B$. $x = -2$: $B = 3$. Vergleich bei $x$: $A = 1$. Ergebnis: $\frac{1}{x + 2} + \frac{3}{(x + 2)^2}$

## Checkliste – das kann ich

- [ ] Ich erkenne am Grad, ob ein Ausdruck echt oder unecht gebrochen ist.
- [ ] Ich zerlege unechte Ausdrücke mit Polynomdivision.
- [ ] Ich lese Polstellen und schiefe Asymptote ab.
- [ ] Ich stelle den Ansatz für einfache und mehrfache Nullstellen auf.
- [ ] Ich bestimme die Koeffizienten durch Einsetzen und durch Koeffizientenvergleich.

## Test

> [!FRAGE]
> Welcher Ausdruck ist echt gebrochen-rational?
> - [ ] $\frac{x^2 + 1}{x - 3}$
> - [ ] $\frac{x + 1}{x - 1}$
> - [x] $\frac{2x + 7}{x^2 - 4}$
> - [ ] $\frac{x^3}{x^2 + 1}$
>
> Zählergrad $1$ ist kleiner als Nennergrad $2$. Bei $\frac{x + 1}{x - 1}$ sind die Grade gleich, das zählt schon als unecht.

> [!FRAGE]
> $\frac{x^2 + 3x + 5}{x + 1} = x + 2 + \frac{3}{x + 1}$. Welche Asymptoten hat der Graph?
> - [ ] $x = 1$ und $y = x + 2$
> - [x] $x = -1$ und $y = x + 2$
> - [ ] $x = -1$ und $y = 3$
> - [ ] nur $y = x + 2$
>
> Senkrecht dort, wo der Nenner $0$ wird ($x = -1$), schief am ganzrationalen Anteil. Die $3$ gehört zum Rest, der gegen $0$ geht.

> [!FRAGE]
> Welchen Ansatz braucht $\frac{2x}{(x - 5)^2}$?
> - [ ] $\frac{A}{(x - 5)^2}$
> - [ ] $\frac{A}{x - 5} + \frac{B}{x + 5}$
> - [x] $\frac{A}{x - 5} + \frac{B}{(x - 5)^2}$
> - [ ] $A(x - 5) + B$
>
> Bei einer doppelten Nullstelle kommen beide Potenzen vor. Mit nur einem Summanden bekommt man das $2x$ im Zähler nicht hin.

> [!FRAGE]
> $6 = A(x - 2) + B(x + 1)$. Wie findest du $B$ am schnellsten?
> - [x] $x = 2$ einsetzen
> - [ ] $x = -1$ einsetzen
> - [ ] $x = 0$ einsetzen
> - [ ] $x = 6$ einsetzen
>
> Bei $x = 2$ fällt der Teil mit $A$ weg: $6 = 3B$, also $B = 2$. $x = -1$ liefert $A$.

> [!FRAGE]
> Was ist zu tun, bevor man $\frac{x^3 + 2}{x^2 - 1}$ in Partialbrüche zerlegt?
> - [ ] Zähler und Nenner vertauschen
> - [ ] mit $x^2 - 1$ erweitern
> - [x] per Polynomdivision den ganzrationalen Anteil abspalten
> - [ ] nichts, der Ansatz passt direkt
>
> Der Bruch ist unecht ($3 \ge 2$). Die Partialbruchzerlegung gibt es nur für echte, vollständig gekürzte Brüche.

> [!FRAGE]
> Wozu dient die Partialbruchzerlegung vor allem?
> - [ ] zum Lösen quadratischer Gleichungen
> - [ ] zum Bestimmen des ggT
> - [x] zur Vorbereitung auf die Integralrechnung
> - [ ] zum Zeichnen von Halbebenen
>
> Einfache Brüche wie $\frac{1}{x - 3}$ lassen sich leicht integrieren, der ursprüngliche Bruch nicht.
