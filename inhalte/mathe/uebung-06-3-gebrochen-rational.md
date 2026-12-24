---
titel: "Gebrochen-rationale Ausdrücke: Definitionslücken und Kürzen"
typ: uebung
uebung: 6
teil: 3
datum: 2026-12-24
kurz: Vorlesung Thema 5.6 – Bruchdarstellung, der Unterschied zwischen „nicht definiert“ und „unbestimmt“, erweitern und vollständig kürzen.
---

## Worum geht's?

Ein gebrochen-rationaler Ausdruck ist ein Bruch aus zwei Polynomen. Man rechnet damit genau wie mit Zahlenbrüchen. Neu ist nur, dass der Nenner je nach $x$ den Wert $0$ annehmen kann. Der Ablauf ist immer derselbe: **erst faktorisieren, dann Lücken notieren, dann kürzen.**

## Begriffe

> [!DEFINITION] Bruchdarstellung
> Ein gebrochen-rationaler Ausdruck, geschrieben als **Quotient zweier Polynome**. Oben steht das **Zählerpolynom**, unten das **Nennerpolynom**.

> [!DEFINITION] nicht definiert
> An einer Stelle, an der **nur** das Nennerpolynom $0$ wird. Dort darf man nicht einsetzen (Definitionslücke).

> [!DEFINITION] unbestimmt
> An einer Stelle, an der Zähler **und** Nenner gleichzeitig $0$ werden („$\frac{0}{0}$“). Das passiert, wenn oben und unten derselbe Linearfaktor steckt.

> [!DEFINITION] teilerfremd
> Zwei Polynome, deren größter gemeinsamer Teiler nur eine Konstante ist, die also keinen gemeinsamen Faktor mit $x$ haben.

> [!DEFINITION] vollständig gekürzt
> Ein Bruch, dessen Zähler und Nenner teilerfremd sind (auch **irreduzibel**).

> [!DEFINITION] Quotientenkörper
> Alle gebrochen-rationalen Ausdrücke zusammen, geschrieben $\text{Quot}(\mathbb{R}[x])$. Hier geht auch das Teilen, deshalb ist es ein **Körper**. Er verhält sich zum Polynomring wie $\mathbb{Q}$ zu $\mathbb{Z}$.

## Formeln & Regeln

> [!MERKE] Der Unterschied in einem Bild
> $$
> \frac{(x + 2)(x - 1)}{(x + 2)(x - 3)}
> $$
> - $x = 3$: nur der Nenner ist $0$ → **nicht definiert**
> - $x = -2$: oben und unten $0$ → **unbestimmt**
>
> Eselsbrücke: Bei „**un**bestimmt“ sind **un**ten und oben null.

> [!FORMEL] Erweitern und Kürzen
> $$
> \frac{p(x)}{q(x)} = \frac{p(x) \cdot r(x)}{q(x) \cdot r(x)} \qquad (r(x) \ne 0)
> $$
> Gekürzt werden nur **Faktoren**. Die ausgeschlossenen Werte bleiben ausgeschlossen, auch wenn der Faktor nach dem Kürzen verschwunden ist.

## So gehst du vor

**Vollständig kürzen**

1. Zähler faktorisieren (Teil 2: ausklammern, binomische Formel, gruppieren, Nullstelle raten).
2. Nenner faktorisieren.
3. Alle Nullstellen des **ursprünglichen** Nenners notieren, das sind die verbotenen Werte.
4. Gemeinsame Faktoren kürzen.
5. Ergebnis mit den Bedingungen aufschreiben.

**In Bruchdarstellung bringen**

1. Hauptnenner suchen (Nenner vorher faktorisieren).
2. Jeden Teil erweitern und auf einen Bruchstrich schreiben. Nach einem Minus kommt der ganze Zähler in Klammern.
3. Doppelbrüche auflösen: mit dem Kehrwert des unteren Bruchs malnehmen.

## Beispiele

> [!BEISPIEL] Definitionslücken finden
> - $\frac{x}{(x + 1)(x - 4)}$ ist nicht definiert für $x = -1$ und $x = 4$.
> - $\frac{x^2 + 2}{x^2 - 2x}$: Nenner $x(x - 2)$, also nicht definiert für $x = 0$ und $x = 2$.
> - $\frac{(x + 2)(x - 1)(x + 4)}{(x + 2)(x - 3)}$: bei $x = -2$ unbestimmt, bei $x = 3$ nicht definiert.

> [!BEISPIEL] Vorlesungsübung 5.5 – Bruchdarstellung
> **a)** Doppelbruch:
> $$
> \frac{2 - \frac{1}{x}}{\frac{2}{x}} = \frac{2x - 1}{x} \cdot \frac{x}{2} = \frac{2x - 1}{2} \qquad (x \ne 0)
> $$
>
> **b)** Hauptnenner $x(x^2 - 1)$:
> $$
> \frac{1}{x} - \frac{2x}{x^2 - 1} = \frac{(x^2 - 1) - 2x^2}{x(x^2 - 1)} = -\frac{x^2 + 1}{x(x - 1)(x + 1)}
> $$
> für $x \ne 0$ und $x \ne \pm 1$

> [!BEISPIEL] Vorlesungsübung 5.6 – erweitern und kürzen
> **a)** $\frac{2x^2 + 1}{x - 1}$ mit $(x + 1)$ erweitert: $\frac{(2x^2 + 1)(x + 1)}{(x - 1)(x + 1)} = \frac{2x^3 + 2x^2 + x + 1}{x^2 - 1}$
>
> **b)** $\frac{x^2 - 1}{(x + 1)(x - 2)} = \frac{(x + 1)(x - 1)}{(x + 1)(x - 2)} = \frac{x - 1}{x - 2}$ für $x \ne -1$ und $x \ne 2$

> [!BEISPIEL] Vorlesungsübung 5.7 – faktorisieren und kürzen
> **a)** $\frac{2x^3 - x^2 - 2x + 1}{3x^2 + 5x + 2}$
>
> 1. Zähler gruppieren: $x^2(2x - 1) - (2x - 1) = (2x - 1)(x - 1)(x + 1)$
> 2. Nenner: $x = -1$ ergibt $3 - 5 + 2 = 0$, also $(x + 1)(3x + 2)$
> 3. Verboten: $x = -1$ und $x = -\frac{2}{3}$
> 4. Gekürzt: $\frac{(2x - 1)(x - 1)}{3x + 2}$. Bei $x = -1$ war der Ausdruck unbestimmt.
>
> **b)** $\frac{4a^2 - 4ab + b^2}{2a^2 + 3ab - 2b^2}$
>
> 1. Zähler: zweite binomische Formel, $(2a - b)^2$
> 2. Nenner: $(2a - b)(a + 2b)$. Probe: $2a^2 + 4ab - ab - 2b^2$ ✓
> 3. Gekürzt: $\frac{2a - b}{a + 2b}$ für $2a \ne b$ und $a \ne -2b$

## Typische Fehler

> [!ACHTUNG]
> - Aus Summen kürzen: In $\frac{x^2 - 1}{x^2 + 3x}$ darf man $x^2$ **nicht** streichen.
> - Die Lücken erst **nach** dem Kürzen bestimmen. Dann fehlt die, deren Faktor weggekürzt wurde.
> - „Unbestimmt“ für „hat den Wert $0$“ halten. $\frac{0}{0}$ ist kein Wert.
> - Bei $\frac{0}{5}$ von einer Lücke sprechen. Zähler $0$ und Nenner $\ne 0$ ist einfach $0$.
> - Beim Zusammenfassen das Minus nur auf das erste Glied des zweiten Zählers anwenden.

## Selbsttest

> [!AUFGABE] Aufgabe 1
> Kürze $\frac{x^2 - 4}{x^2 + x - 6}$ vollständig. Wo ist der Ausdruck unbestimmt, wo nicht definiert?

> [!ANSATZ]
> Nenner mit Vieta: Summe $-1$, Produkt $-6$.

> [!LOESUNG]
> $\frac{(x - 2)(x + 2)}{(x - 2)(x + 3)} = \frac{x + 2}{x + 3}$. Bei $x = 2$ unbestimmt, bei $x = -3$ nicht definiert.

> [!AUFGABE] Aufgabe 2
> Schreibe als einen Bruch: $\frac{3}{x - 1} + \frac{2}{x + 1}$

> [!ANSATZ]
> Hauptnenner $(x - 1)(x + 1)$.

> [!LOESUNG]
> $\frac{3(x + 1) + 2(x - 1)}{(x - 1)(x + 1)} = \frac{5x + 1}{x^2 - 1}$ für $x \ne \pm 1$

> [!AUFGABE] Aufgabe 3
> Vereinfache $\frac{x^2 - 6x + 9}{x^2 - 9} : \frac{x - 3}{2x}$.

> [!ANSATZ]
> Mal Kehrwert, dann zwei binomische Formeln.

> [!LOESUNG]
> $\frac{(x - 3)^2}{(x - 3)(x + 3)} \cdot \frac{2x}{x - 3} = \frac{2x}{x + 3}$ für $x \ne \pm 3$ und $x \ne 0$

> [!AUFGABE] Aufgabe 4
> Kürze $\frac{x^3 - x}{x^2 + x}$ und nenne die verbotenen Werte.

> [!ANSATZ]
> Oben und unten $x$ ausklammern.

> [!LOESUNG]
> $\frac{x(x - 1)(x + 1)}{x(x + 1)} = x - 1$ für $x \ne 0$ und $x \ne -1$

## Checkliste – das kann ich

- [ ] Ich bestimme alle Definitionslücken, bevor ich kürze.
- [ ] Ich unterscheide „nicht definiert“ und „unbestimmt“.
- [ ] Ich fasse Summen von Brüchen zu einer Bruchdarstellung zusammen.
- [ ] Ich löse Doppelbrüche auf.
- [ ] Ich kürze vollständig und schreibe die Bedingungen dazu.

## Test

> [!FRAGE]
> Wo ist $\frac{x + 5}{x^2 - 3x}$ nicht definiert?
> - [ ] nur bei $x = 3$
> - [x] bei $x = 0$ und $x = 3$
> - [ ] bei $x = -5$
> - [ ] nirgends
>
> $x^2 - 3x = x(x - 3)$. Bei $x = -5$ wird nur der Zähler $0$, dort hat der Ausdruck einfach den Wert $0$.

> [!FRAGE]
> Was bedeutet „unbestimmt an der Stelle $x_0$“?
> - [ ] Nur der Nenner ist $0$.
> - [ ] Nur der Zähler ist $0$.
> - [x] Zähler und Nenner sind beide $0$.
> - [ ] Der Ausdruck hat dort den Wert $1$.
>
> „$\frac{0}{0}$“ hat keinen festgelegten Wert. Ist nur der Nenner $0$, heißt es „nicht definiert“.

> [!FRAGE]
> Wie lautet $\frac{x^2 + 2x}{x^2 - 4}$ vollständig gekürzt?
> - [ ] $\frac{2x}{-4}$
> - [ ] $\frac{x + 2}{x - 4}$
> - [x] $\frac{x}{x - 2}$
> - [ ] $\frac{x}{x + 2}$
>
> $\frac{x(x + 2)}{(x - 2)(x + 2)} = \frac{x}{x - 2}$ für $x \ne \pm 2$. Bei $\frac{2x}{-4}$ wurde $x^2$ aus Summen gekürzt.

> [!FRAGE]
> Welche Werte sind bei $\frac{(x - 1)(x + 4)}{(x - 1)(x - 7)} = \frac{x + 4}{x - 7}$ ausgeschlossen?
> - [ ] nur $x = 7$
> - [x] $x = 1$ und $x = 7$
> - [ ] $x = -4$ und $x = 7$
> - [ ] keiner
>
> Maßgeblich ist der Nenner **vor** dem Kürzen. Dass die $1$ danach nicht mehr stört, ändert nichts an der Bedingung.

> [!FRAGE]
> Was ist $\frac{1}{x} + \frac{1}{x + 1}$?
> - [ ] $\frac{2}{2x + 1}$
> - [ ] $\frac{1}{x(x + 1)}$
> - [x] $\frac{2x + 1}{x(x + 1)}$
> - [ ] $\frac{2}{x(x + 1)}$
>
> Hauptnenner $x(x + 1)$, Zähler $(x + 1) + x = 2x + 1$. $\frac{2}{2x + 1}$ entsteht, wenn man Zähler und Nenner einzeln addiert.

> [!FRAGE]
> Warum bilden die gebrochen-rationalen Ausdrücke einen Körper, die Polynome aber nicht?
> - [ ] Weil Brüche immer kleiner sind als Polynome
> - [x] Weil man hier auch durch jeden Ausdruck außer $0$ teilen kann
> - [ ] Weil nur Brüche addiert werden können
> - [ ] Weil Polynome kein neutrales Element haben
>
> Das ist wie bei $\mathbb{Z}$ und $\mathbb{Q}$: Erst mit den Brüchen lässt sich die Multiplikation rückgängig machen.

> [!FRAGE]
> Wann heißt ein gebrochen-rationaler Ausdruck vollständig gekürzt?
> - [ ] Wenn Zähler und Nenner denselben Grad haben
> - [ ] Wenn im Nenner nur noch eine Zahl steht
> - [x] Wenn Zähler- und Nennerpolynom teilerfremd sind
> - [ ] Wenn keine Brüche als Koeffizienten vorkommen
>
> Teilerfremd heißt: kein gemeinsamer Faktor mit $x$. Der Nenner darf dabei weiterhin ein Polynom sein.
