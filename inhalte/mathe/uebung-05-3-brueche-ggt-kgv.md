---
titel: Bruchrechnung, ggT und kgV
typ: uebung
uebung: 5
teil: 3
datum: 2026-12-24
kurz: Vorlesung Thema 4.4 – erweitern, kürzen, alle vier Rechenarten mit Brüchen, Primfaktorzerlegung und Hauptnenner. Mit der Regel, die am meisten Punkte rettet.
---

## Worum geht's?

Ohne Taschenrechner führt an Brüchen kein Weg vorbei. Fast alles, was später kommt (Potenzen, Polynome, gebrochen-rationale Ausdrücke), rechnet man nach genau diesen Regeln. Der wichtigste Satz dieses Zettels: **Gekürzt werden nur Faktoren, nie Summanden.**

## Begriffe

> [!DEFINITION] Zähler und Nenner
> In $\frac{p}{q}$ steht oben der **Zähler** (wie viele Teile) und unten der **Nenner** (wie groß die Teile sind). Der Nenner ist nie $0$.

> [!DEFINITION] echter Bruch
> Ein Bruch mit $0 < \text{Zähler} < \text{Nenner}$, also zwischen $0$ und $1$ (auch **eigentlicher Bruch**). Beispiel: $\frac{3}{4}$.

> [!DEFINITION] Erweitern
> Zähler und Nenner mit **demselben** Faktor $\ne 0$ multiplizieren. Der Wert bleibt gleich: $\frac{4}{3} = \frac{12}{9}$.

> [!DEFINITION] Kürzen
> Zähler und Nenner durch **denselben** Faktor $\ne 0$ teilen. Der Wert bleibt gleich: $\frac{27}{45} = \frac{3}{5}$.

> [!DEFINITION] Primzahl
> Eine natürliche Zahl größer als $1$, die nur durch $1$ und sich selbst teilbar ist: $2, 3, 5, 7, 11, 13, \dots$ Die $1$ ist **keine** Primzahl.

> [!DEFINITION] Primfaktorzerlegung
> Eine Zahl als Produkt von Primzahlen: $360 = 2^3 \cdot 3^2 \cdot 5$. Der **Fundamentalsatz der Arithmetik** sagt: Diese Zerlegung ist bis auf die Reihenfolge eindeutig.

> [!DEFINITION] ggT
> Der **größte gemeinsame Teiler** zweier Zahlen. Man braucht ihn zum Kürzen: Teilst du oben und unten durch den ggT, ist der Bruch vollständig gekürzt.

> [!DEFINITION] kgV
> Das **kleinste gemeinsame Vielfache** zweier Zahlen. Das kgV der Nenner ist der **Hauptnenner**.

> [!DEFINITION] Kehrwert
> Zähler und Nenner vertauscht: Der Kehrwert von $\frac{c}{d}$ ist $\frac{d}{c}$ (auch **reziproker Bruch**).

## Formeln & Regeln

> [!FORMEL] Rechnen mit Brüchen
> | Rechenart | Regel | Beispiel |
> |---|---|---|
> | mal | $\frac{a}{b} \cdot \frac{c}{d} = \frac{ac}{bd}$ | $\frac{2}{3} \cdot \frac{5}{7} = \frac{10}{21}$ |
> | geteilt | $\frac{a}{b} : \frac{c}{d} = \frac{a}{b} \cdot \frac{d}{c}$ | $\frac{2}{3} : \frac{7}{4} = \frac{8}{21}$ |
> | plus/minus, gleicher Nenner | $\frac{a}{b} \pm \frac{c}{b} = \frac{a \pm c}{b}$ | $\frac{2}{3} + \frac{5}{3} = \frac{7}{3}$ |
> | plus/minus, allgemein | $\frac{a}{b} \pm \frac{c}{d} = \frac{ad \pm cb}{bd}$ | $\frac{5}{2} + \frac{7}{3} = \frac{29}{6}$ |

![Ein halber und ein Drittel-Balken werden beide in Sechstel geteilt und zu fünf Sechsteln zusammengelegt](bild:brueche-gleichnamig "Addieren geht erst, wenn die Teile gleich groß sind: Beide Brüche **gleichnamig** machen, hier auf Sechstel.")

> [!MERKE] Kürzen nur bei Faktoren
> „Aus Differenzen und Summen kürzen nur die Dummen.“
>
> Erst **ausklammern**, dann den gemeinsamen Faktor kürzen:
> $$
> \frac{x^2 + xy}{x} = \frac{x\,(x + y)}{x} = x + y \qquad (x \ne 0)
> $$
> Die Bedingung $x \ne 0$ gehört zum Ergebnis, auch wenn man sie dort nicht mehr sieht.

> [!FORMEL] ggT und kgV aus den Primfaktoren
> - **ggT** = Produkt der **kleinsten** Potenzen der **gemeinsamen** Primfaktoren
> - **kgV** = Produkt der **größten** Potenzen **aller** Primfaktoren
> - Kontrolle: $\text{ggT}(a, b) \cdot \text{kgV}(a, b) = a \cdot b$

> [!TIPP] Eselsbrücke
> Klingt verdreht, ist aber logisch: Der **größte** Teiler muss in beide Zahlen passen, also nimmt man die **kleinsten** Potenzen. Das **kleinste** Vielfache muss beide enthalten, also die **größten** Potenzen.

> [!FORMEL] Vorzeichentrick
> $$
> a - b = -(b - a) \qquad\Rightarrow\qquad \frac{a - b}{b - a} = -1 \quad (a \ne b)
> $$

## So gehst du vor

**Primfaktorzerlegung**

1. So oft wie möglich durch $2$ teilen, dann durch $3$, $5$, $7$, $11$ …
2. Aufhören, wenn $1$ übrig ist oder die nächste Primzahl $p$ schon $p^2 > \text{Rest}$ erfüllt. Dann ist der Rest selbst eine Primzahl.

**Brüche addieren**

1. Nenner in Primfaktoren zerlegen und den Hauptnenner (kgV) bilden.
2. Jeden Bruch passend erweitern.
3. Zähler verrechnen (Klammer um den zweiten Zähler, wenn ein Minus davorsteht), am Ende kürzen.

Es geht mit **jedem** gemeinsamen Nenner, z. B. $b \cdot d$. Der Hauptnenner hält nur die Zahlen klein.

**Brüche mit Variablen vereinfachen**

1. Zähler und Nenner **faktorisieren** (ausklammern, binomische Formeln).
2. Bei „geteilt“ zuerst mit dem Kehrwert malnehmen.
3. Gemeinsame Faktoren kürzen, Vorzeichentrick beachten.
4. Bedingungen notieren: Welche Werte machen irgendeinen Nenner $0$?

## Beispiele

> [!BEISPIEL] Vorlesungsübung 4.3 – erweitern und kürzen
> - $\frac{4}{3}$ mit $3$ erweitern: $\frac{12}{9}$ · $\frac{27}{45}$ um $9$ kürzen: $\frac{3}{5}$
> - $\frac{21}{56} = \frac{3}{8}$ (ggT ist $7$)
> - $\frac{8xy}{16x} = \frac{y}{2}$ für $x \ne 0$

> [!BEISPIEL] Vorlesungsübungen 4.4 und 4.5 – mit Primfaktoren kürzen
> $1620 = 2 \cdot 810 = 2^2 \cdot 405 = 2^2 \cdot 3^4 \cdot 5$
>
> $\frac{360}{945}$: $\;360 = 2^3 \cdot 3^2 \cdot 5$ und $945 = 3^3 \cdot 5 \cdot 7$. Gemeinsam sind $3^2 \cdot 5 = 45$, also
> $$
> \frac{360}{945} = \frac{360 : 45}{945 : 45} = \frac{8}{21}
> $$

> [!BEISPIEL] Vorlesungsübungen 4.7 und 4.8 – addieren
> - $\frac{3}{4} - \frac{5}{4} = -\frac{2}{4} = -\frac{1}{2}$
> - $\frac{5}{6} - \frac{1}{9}$: Hauptnenner $18$, also $\frac{15}{18} - \frac{2}{18} = \frac{13}{18}$
> - $\frac{17}{36} + \frac{13}{48}$: $36 = 2^2 \cdot 3^2$ und $48 = 2^4 \cdot 3$, Hauptnenner $2^4 \cdot 3^2 = 144$, also $\frac{68}{144} + \frac{39}{144} = \frac{107}{144}$

> [!BEISPIEL] Vorlesungsübung 4.6 – Brüche mit Variablen
> **c)** $\frac{a + b}{x^2 + xy} \cdot xy = \frac{(a + b) \cdot xy}{x\,(x + y)} = \frac{y\,(a + b)}{x + y}$ für $x \ne 0$ und $x \ne -y$
>
> **d)** $\frac{4ab - 6ac}{xy} : \frac{9cx - 6bx}{x^2 + xy}$
>
> 1. Kehrwert und ausklammern: $\frac{2a\,(2b - 3c)}{xy} \cdot \frac{x\,(x + y)}{3x\,(3c - 2b)}$
> 2. Vorzeichentrick: $2b - 3c = -(3c - 2b)$
> 3. Kürzen: $-\frac{2a\,(x + y)}{3xy}$
>
> Bedingungen: $x \ne 0$, $y \ne 0$, $x \ne -y$, $3c \ne 2b$

> [!BEISPIEL] Doppelbruch
> $$
> \frac{\;\frac{3}{4}\;}{\frac{9}{10}} = \frac{3}{4} \cdot \frac{10}{9} = \frac{30}{36} = \frac{5}{6}
> $$
> Der große Bruchstrich heißt „geteilt durch“, also mit dem Kehrwert malnehmen.

## Typische Fehler

> [!ACHTUNG]
> - Aus Summen kürzen: $\frac{x + 3}{3} \ne x + 1$. Setze $x = 3$ ein: links $2$, rechts $4$.
> - Nenner addieren: $\frac{1}{2} + \frac{1}{3} \ne \frac{2}{5}$. Richtig ist $\frac{5}{6}$.
> - $\frac{1}{a} + \frac{1}{b} \ne \frac{1}{a + b}$. Richtig ist $\frac{a + b}{ab}$.
> - Beim Teilen den falschen Bruch umdrehen. Umgedreht wird der **zweite** (der, durch den geteilt wird).
> - Ein Minus vor dem Bruch nur auf den ersten Teil des Zählers beziehen.
> - Die Bedingung vergessen. Wird durch $x$ gekürzt, gilt das Ergebnis nur für $x \ne 0$.

## Selbsttest

> [!AUFGABE] Aufgabe 1
> Bestimme ggT und kgV von $84$ und $120$ und kürze $\frac{84}{120}$.

> [!ANSATZ]
> $84 = 4 \cdot 21$ und $120 = 8 \cdot 15$, dann weiter zerlegen.

> [!LOESUNG]
> $84 = 2^2 \cdot 3 \cdot 7$, $120 = 2^3 \cdot 3 \cdot 5$. ggT $= 2^2 \cdot 3 = 12$, kgV $= 2^3 \cdot 3 \cdot 5 \cdot 7 = 840$.
>
> $\frac{84}{120} = \frac{7}{10}$. Kontrolle: $12 \cdot 840 = 10080 = 84 \cdot 120$ ✓

> [!AUFGABE] Aufgabe 2
> Berechne a) $\frac{7}{12} - \frac{3}{8}$ b) $\frac{5}{6} : \frac{10}{9}$ c) $2 - \frac{3}{5} + \frac{1}{2}$

> [!ANSATZ]
> a) Hauptnenner $24$. c) Schreib $2$ als $\frac{20}{10}$.

> [!LOESUNG]
> - a) $\frac{14}{24} - \frac{9}{24} = \frac{5}{24}$
> - b) $\frac{5}{6} \cdot \frac{9}{10} = \frac{45}{60} = \frac{3}{4}$
> - c) $\frac{20}{10} - \frac{6}{10} + \frac{5}{10} = \frac{19}{10}$

> [!AUFGABE] Aufgabe 3
> Vereinfache $\frac{x^2 - 9}{x^2 + 3x}$ und gib die Bedingungen an.

> [!ANSATZ]
> Oben dritte binomische Formel, unten $x$ ausklammern.

> [!LOESUNG]
> $\frac{(x - 3)(x + 3)}{x\,(x + 3)} = \frac{x - 3}{x}$ für $x \ne 0$ und $x \ne -3$. Die $-3$ bleibt ausgeschlossen, obwohl sie nach dem Kürzen „verschwindet“.

> [!AUFGABE] Aufgabe 4
> Vereinfache $\frac{2}{x} - \frac{x - 1}{x + 1}$ zu einem Bruch.

> [!ANSATZ]
> Hauptnenner $x\,(x + 1)$. Klammer um den zweiten Zähler nicht vergessen.

> [!LOESUNG]
> $\frac{2(x + 1) - x\,(x - 1)}{x\,(x + 1)} = \frac{2x + 2 - x^2 + x}{x\,(x + 1)} = \frac{-x^2 + 3x + 2}{x\,(x + 1)}$ für $x \ne 0$, $x \ne -1$

## Checkliste – das kann ich

- [ ] Ich erweitere und kürze Brüche und kürze nie aus Summen.
- [ ] Ich addiere, subtrahiere, multipliziere und dividiere Brüche ohne Taschenrechner.
- [ ] Ich zerlege Zahlen in Primfaktoren.
- [ ] Ich bestimme ggT und kgV und weiß, wofür ich welchen brauche.
- [ ] Ich vereinfache Brüche mit Variablen und nenne die Bedingungen.
- [ ] Ich erkenne den Vorzeichentrick $a - b = -(b - a)$.

## Test

> [!FRAGE]
> Wie vereinfacht man $\frac{3x + 6}{3}$ richtig?
> - [ ] $x + 6$
> - [x] $x + 2$
> - [ ] $3x + 2$
> - [ ] $x + 3$
>
> Erst ausklammern: $\frac{3(x + 2)}{3} = x + 2$. Bei $x + 6$ wurde nur ein Summand gekürzt.

> [!FRAGE]
> Was ist $\frac{2}{3} + \frac{1}{4}$?
> - [ ] $\frac{3}{7}$
> - [ ] $\frac{3}{12}$
> - [x] $\frac{11}{12}$
> - [ ] $\frac{2}{12}$
>
> Hauptnenner $12$: $\frac{8}{12} + \frac{3}{12} = \frac{11}{12}$. $\frac{3}{7}$ entsteht, wenn man Zähler und Nenner einzeln addiert.

> [!FRAGE]
> Was ist $\frac{3}{5} : \frac{6}{7}$?
> - [ ] $\frac{18}{35}$
> - [x] $\frac{7}{10}$
> - [ ] $\frac{10}{7}$
> - [ ] $\frac{1}{2}$
>
> Mal Kehrwert: $\frac{3}{5} \cdot \frac{7}{6} = \frac{21}{30} = \frac{7}{10}$. $\frac{18}{35}$ ist das Produkt, $\frac{10}{7}$ entsteht, wenn man den ersten Bruch umdreht.

> [!FRAGE]
> $a = 2^3 \cdot 3$ und $b = 2 \cdot 3^2$. Was ist der ggT?
> - [x] $6$
> - [ ] $72$
> - [ ] $12$
> - [ ] $18$
>
> Kleinste Potenzen der gemeinsamen Primfaktoren: $2 \cdot 3 = 6$. $72 = 2^3 \cdot 3^2$ ist das kgV.

> [!FRAGE]
> Wofür braucht man das kgV beim Rechnen mit Brüchen?
> - [ ] zum vollständigen Kürzen
> - [x] als Hauptnenner beim Addieren
> - [ ] um den Kehrwert zu bilden
> - [ ] um den Zähler zu zerlegen
>
> Das kgV der Nenner ist der kleinste gemeinsame Nenner. Zum Kürzen braucht man den ggT.

> [!FRAGE]
> Was sagt der Fundamentalsatz der Arithmetik?
> - [ ] Es gibt unendlich viele Primzahlen.
> - [ ] Jede Polynomgleichung hat eine Lösung.
> - [x] Jede natürliche Zahl größer als $1$ hat eine eindeutige Primfaktorzerlegung.
> - [ ] Jeder Bruch lässt sich kürzen.
>
> Eindeutig heißt: bis auf die Reihenfolge der Faktoren. „Unendlich viele Primzahlen“ ist der Satz von Euklid, die Polynomgleichung gehört zum Fundamentalsatz der **Algebra**.

> [!FRAGE]
> Was ist $\frac{x - 5}{5 - x}$ für $x \ne 5$?
> - [ ] $1$
> - [x] $-1$
> - [ ] $0$
> - [ ] $x$
>
> $x - 5 = -(5 - x)$, gekürzt bleibt $-1$. Probe mit $x = 6$: $\frac{1}{-1} = -1$.

> [!FRAGE]
> Welche Bedingung gehört zu $\frac{x^2 - 4x}{x} = x - 4$?
> - [x] $x \ne 0$
> - [ ] $x \ne 4$
> - [ ] $x > 0$
> - [ ] keine
>
> Gekürzt wurde durch $x$, also darf $x$ nicht $0$ sein. $x = 4$ macht nur den Zähler $0$, das ist erlaubt.
