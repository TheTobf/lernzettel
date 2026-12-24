---
titel: Lückentexte Mathe
---

Fachbegriffe aus den Themen 1 bis 5, wie sie in den Kurztests abgefragt werden. Format: siehe FORMAT.md, Abschnitt „Lückentexte“.

## Aussagenlogik
lesen: uebung-02-aussagenlogik

- Ein Satz, der entweder wahr oder falsch ist, heißt {{Aussage}}.
- „wahr“ (w) oder „falsch“ (f) ist der {{Wahrheitswert}} einer Aussage.
- Dass eine Aussage nur wahr oder falsch sein kann, heißt Prinzip der {{Zweiwertigkeit}}.
  > „Zwei“ steckt schon im Wort: genau zwei Werte.
- Dass eine Aussage nicht zugleich wahr und falsch sein kann, heißt Prinzip vom {{ausgeschlossenen Widerspruch|ausgeschlossener Widerspruch}}.
- „Jede gerade Zahl größer als $2$ ist Summe zweier Primzahlen“ heißt {{Goldbachsche Vermutung|Goldbach-Vermutung|Goldbachvermutung}}. Ihr Wahrheitswert ist unbekannt, trotzdem ist sie eine Aussage.
- Die einfachen Teilaussagen einer Formel heißen {{elementare Aussagen|elementare Aussage}}, verknüpft entsteht eine {{zusammengesetzte Aussage}}.
- Verknüpfungszeichen wie $\neg$, $\land$, $\lor$, $\Rightarrow$, $\Leftrightarrow$ heißen {{Junktoren}}.
- $\neg A$ („nicht $A$“) heißt {{Negation|Verneinung}}.
- $A \land B$ („$A$ und $B$“) heißt {{Konjunktion}}.
  > **Kon**junktion: *con* heißt „zusammen“, beide müssen wahr sein.
- $A \lor B$ („$A$ oder $B$“, nicht ausschließend) heißt {{Disjunktion}}.
- „Entweder $A$ oder $B$“, also genau eins von beiden, ist das {{ausschließende Oder|exklusive Oder|ausschließendes Oder|exklusives Oder}}.
- $A \Rightarrow B$ („wenn $A$, dann $B$“) heißt {{Implikation}}.
- Bei $A \Rightarrow B$ heißt $A$ {{Prämisse|Voraussetzung}} und $B$ {{Konklusion|Folgerung|Schlussfolgerung|Behauptung}}.
  > **P** kommt im Alphabet nach **K**, hier ist es umgekehrt: erst Prämisse, dann Konklusion.
- Bei $A \Rightarrow B$ ist $A$ {{hinreichend}} für $B$, und $B$ ist {{notwendig}} für $A$.
  > Regen reicht hin für eine nasse Straße.
- $A \Leftrightarrow B$ („$A$ genau dann, wenn $B$“) heißt {{Äquivalenz}}.
- $B \Rightarrow A$ heißt {{Umkehrung}} von $A \Rightarrow B$ und ist nicht gleichwertig dazu.
- $(A \Rightarrow B) \Leftrightarrow (\neg B \Rightarrow \neg A)$ heißt {{Kontraposition}}.
- Eine Tabelle mit allen Kombinationen von w und f heißt {{Wahrheitstafel|Wahrheitstabelle}}.
- Eine Aussage, die immer wahr ist, heißt {{Tautologie}}.
- Eine Aussage, die immer falsch ist, heißt {{Kontradiktion}}.
- Eine Aussage, die mal wahr und mal falsch ist, heißt {{Kontingenz}}.
- $A \lor \neg A$ ist immer wahr: Satz vom {{ausgeschlossenen Dritten|ausgeschlossenes Drittes}}.
- $A \Leftrightarrow \neg(\neg A)$ heißt {{doppelte Verneinung|doppelte Negation}}.
- $\neg(A \land B) \Leftrightarrow \neg A \lor \neg B$ ist eins der {{De Morganschen Gesetze|De Morgansche Gesetze|De Morgansche Regeln|De Morgan}}.
- $A \land B \Leftrightarrow B \land A$ ist das {{Kommutativgesetz}}.
- $A \land (B \land C) \Leftrightarrow (A \land B) \land C$ ist das {{Assoziativgesetz}}.
- $A \land (B \lor C) \Leftrightarrow (A \land B) \lor (A \land C)$ ist das {{Distributivgesetz}}.
- Dass $\neg$ am stärksten und $\Rightarrow$, $\Leftrightarrow$ am schwächsten binden, regelt die {{Bindungsstärke}}.

## Aussageformen und Quantoren
lesen: uebung-03-1-aussageformen-quantoren

- Ein Satz mit Platzhalter $x$, der erst durch Einsetzen wahr oder falsch wird, heißt {{Aussageform}}.
- Der Platzhalter heißt {{Variable}}. Ohne Quantor ist sie {{frei}}, mit Quantor {{gebunden}}.
- Die Menge der Werte, die man für $x$ einsetzen darf, heißt {{Definitionsbereich|Definitionsmenge}}.
- Alle $x$ aus $\mathbb{D}$, für die $A(x)$ wahr ist, bilden die {{Lösungsmenge}} $\mathbb{L}$.
- Ist $\mathbb{L} = \mathbb{D}$, ist die Aussageform {{allgemeingültig}}. Ist $\mathbb{L} = \emptyset$, ist sie {{unerfüllbar}}.
- Die Zeichen $\forall$ und $\exists$ heißen {{Quantoren}}.
- $\forall$ („für alle“) heißt {{Allquantor}}.
  > $\forall$ ist ein umgedrehtes **A** wie „Alle“.
- $\exists$ („es gibt mindestens ein“) heißt {{Existenzquantor}}.
  > $\exists$ ist ein gespiegeltes **E** wie „Existenz“.
- $\exists!\,x$ bedeutet „es gibt {{genau ein}} $x$“, $\nexists\,x$ bedeutet „es gibt {{kein}} $x$“.
- Beim Verneinen wird aus „für alle“ ein {{es gibt|es existiert|es gibt ein}}, und die Bedingung wird {{verneint|negiert}}.

## Beweise
lesen: uebung-03-2-beweise

- Eine Aussage mit noch unbekanntem Wahrheitswert heißt {{Vermutung}}, eine bewiesene heißt {{Satz}}.
- Ein Hilfssatz auf dem Weg zu einem größeren Satz heißt {{Lemma}}.
- Eine Aussage, die leicht aus einem Satz folgt, heißt {{Korollar}}.
  > Das Korollar ist die Belohnung nach dem Satz: Es fällt fast von selbst ab.
- Rangfolge: Lemma, dann Satz (Proposition), dann {{Theorem}}, dann Hauptsatz, dann {{Fundamentalsatz}}.
- Bei einem Satz $A \Rightarrow B$ heißt $A$ {{Voraussetzung|Prämisse}} und $B$ {{Behauptung}}.
- Ein Beweis, der eine Lösung oder ein Verfahren angibt, ist {{konstruktiv}}. Einer, der nur die Existenz zeigt, ist {{nicht-konstruktiv}}.
- Eine „Für alle“-Aussage widerlegt man mit einem {{Gegenbeispiel}} (Falsifikation).
- Umformen bis zu einer offensichtlich wahren Aussage, nur mit Äquivalenzumformungen: Beweis durch {{Nachrechnen}}.
- Von $A$ Schritt für Schritt auf $B$ schließen heißt {{direkter Beweis}}.
- Die Schlussregel $A \land (A \Rightarrow B) \Rightarrow B$ heißt {{modus ponens|Abtrennungsregel}}.
- Eine Folge $A \Rightarrow C_1 \Rightarrow C_2 \Rightarrow \dots \Rightarrow B$ heißt {{Kettenschluss}}.
- Man zerlegt $A$ in Fälle $A_1 \lor \dots \lor A_n$ und zeigt jeden einzeln: {{Fallunterscheidung}}.
- Man nimmt das Gegenteil der Behauptung an und folgert etwas Unmögliches: {{Widerspruchsbeweis|indirekter Beweis}}.
- Statt $A \Rightarrow B$ zeigt man $\neg B \Rightarrow \neg A$: Beweis durch {{Kontraposition}}.
- Für Aussagen „für alle $n \in \mathbb{N}$“ nimmt man die {{vollständige Induktion|Induktion}}.
- Bei der Induktion prüft man zuerst $A(1)$, das ist der {{Induktionsanfang}}.
- „$A(n)$ gelte für ein beliebiges $n$“ ist die {{Induktionsannahme|Induktionsvoraussetzung}}, der Schluss von $A(n)$ auf $A(n + 1)$ ist der {{Induktionsschritt}}.
- $1 + 2 + \dots + n = \frac{n(n + 1)}{2}$ heißt {{Gaußsche Summenformel|Gauß-Summenformel}}.
- Mit einem Widerspruchsbeweis zeigt man, dass $\sqrt{2}$ {{irrational}} ist.

## Mengen: Grundbegriffe
lesen: uebung-04-1-mengen-grundbegriffe

- Eine Zusammenfassung bestimmter, wohlunterschiedener Objekte zu einem Ganzen heißt {{Menge}}. Die Definition stammt von {{Cantor|Georg Cantor}}.
- Die Objekte einer Menge heißen {{Elemente}}.
- $\{1, 2, 3\}$ ist die {{aufzählende}} Schreibweise, $\{x \in \mathbb{N} : x \le 3\}$ die {{beschreibende}}.
- Die Menge ohne Elemente heißt {{leere Menge}}.
- Liegt jedes Element von $M$ auch in $N$, ist $M$ eine {{Teilmenge|Untermenge}} von $N$, und $N$ ist {{Obermenge}} von $M$.
- Die Teilmengenbeziehung $M \subseteq N$ heißt auch {{Inklusion}}.
- $M \subseteq N$ und $M \ne N$: $M$ ist {{echte Teilmenge}} von $N$.
- Die Menge aller Teilmengen von $M$ heißt {{Potenzmenge}}. Bei $n$ Elementen hat sie {{$2^n$|2^n|2 hoch n}} Elemente.
  > **Potenz**menge, Zweier**potenz**.
- Zwei Mengen sind gleich, wenn jede eine {{Teilmenge}} der anderen ist.
- Der Widerspruch um die „Menge aller Mengen, die sich nicht selbst enthalten“ heißt {{Russellsche Antinomie|Russell-Antinomie|Russellsches Paradoxon}}, anschaulich das {{Barbier-Paradoxon}}.
- Cantors Konzept heißt {{naive}} Mengenlehre. Die Variante mit festen Regeln heißt {{axiomatische}} Mengenlehre nach {{Zermelo-Fraenkel|Zermelo und Fraenkel}}.

## Mengenoperationen
lesen: uebung-04-2-mengenoperationen-venn

- Kreise für Mengen in einem Rechteck für die Grundmenge heißen {{Venn-Diagramm}}.
- $M \cap N$ (in beiden) heißt {{Schnittmenge|Schnitt|Durchschnitt}}.
- $M \cup N$ (in mindestens einer) heißt {{Vereinigungsmenge|Vereinigung}}.
- $M \setminus N$ („$M$ ohne $N$“) heißt {{Differenzmenge|Differenz}}.
- $N \setminus M$ für $M \subseteq N$ heißt {{Komplementärmenge|Komplement}} von $M$ bezüglich $N$.
- Die Menge aller für ein Problem wichtigen Objekte heißt {{Grundmenge|Universum}} $\Omega$.
- Mengen ohne gemeinsame Elemente heißen {{disjunkt}}.
- $\overline{M \cup N} = \overline{M} \cap \overline{N}$ ist das Gesetz von {{De Morgan}} für Mengen.
- Zum Schnitt gehört in der Logik das Wort {{und}}, zur Vereinigung das Wort {{oder}}.

## Partitionen und Vielfachenmengen
lesen: uebung-04-3-partition-intervalle-ebene

- Die Menge $I$, über die man bei $\bigcap M_i$ und $\bigcup M_i$ läuft, heißt {{Indexmenge}}.
- Eine Zerlegung von $M$ in nichtleere, paarweise disjunkte Teilmengen, die zusammen $M$ ergeben, heißt {{Partition}}.
- Eine Partition ist eine {{Klasseneinteilung}}, die Teile heißen {{Klassen}}.
- $A_i \cap A_j = \emptyset$ für alle $i \ne j$ heißt {{paarweise disjunkt}}.
- Die Menge $\{n, 2n, 3n, \dots\}$ heißt {{Vielfachenmenge}} $V_n$.
- Eine Ungleichung wie $y \ge 2x + 3$ beschreibt im $\mathbb{R}^2$ eine {{Halbebene}}.

## Unendliche Mengen
lesen: uebung-04-4-unendliche-mengen

- Die „Größe“ einer Menge heißt {{Mächtigkeit|Kardinalität}}.
- Hat jedes Element von $M$ genau einen Partner in $N$ und umgekehrt, ist die Zuordnung {{bijektiv}}, und $M$ und $N$ sind {{gleichmächtig}}.
- Eine unendliche Menge, die gleichmächtig zu $\mathbb{N}$ ist, heißt {{abzählbar|abzählbar unendlich}}.
- Eine unendliche Menge, die nicht abzählbar ist (z. B. $\mathbb{R}$), heißt {{überabzählbar|überabzählbar unendlich}}.
- Dass $\mathbb{Q}$ abzählbar ist, zeigt das {{erste}} Cantorsche Diagonalargument, dass $\mathbb{R}$ überabzählbar ist, das {{zweite}}.
  > **Q** kommt im Alphabet vor **R**.
- Dass es unendlich viele Primzahlen gibt, sagt der Satz von {{Euklid}}.
- Eine Menge, die gleichmächtig zu $\mathbb{R}$ ist, heißt {{Kontinuum}}.
- „Es gibt keine Mächtigkeit zwischen der von $\mathbb{N}$ und der von $\mathbb{R}$“ ist die {{Kontinuumshypothese}}.

## Zahlenmengen und Intervalle
lesen: uebung-05-1-zahlenmengen-ungleichungen

- $\mathbb{N} = \{1, 2, 3, \dots\}$ sind die {{natürlichen Zahlen|natürliche Zahlen}}.
- Jede natürliche Zahl hat einen Nachfolger, das nennt man {{induktive Ordnung}}.
- $\{\dots, -1, 0, 1, \dots\}$ sind die {{ganzen Zahlen|ganze Zahlen}}, nötig für die {{Subtraktion}}.
- Alle Brüche $\frac{p}{q}$ bilden die {{rationalen Zahlen|rationale Zahlen}} $\mathbb{Q}$.
- Als Dezimalzahl sind rationale Zahlen {{~abbrechend|endlich}} oder {{~periodisch}}.
- $\mathbb{Q}$ ist unter allen vier {{Grundrechenarten}} {{abgeschlossen}} (ohne Teilen durch $0$).
- Zahlen, deren Ziffern unendlich ohne Periode weiterlaufen ($\sqrt{2}$, $\pi$, $e$), heißen {{irrationale Zahlen}}.
- $\mathbb{Q} \cup \mathbb{I} = \mathbb{R}$ sind die {{reellen Zahlen|reelle Zahlen}}. Dass sie keine Lücken haben, sagt das {{Vollständigkeitsaxiom}}.
- „Für $x, y > 0$ gibt es $n \in \mathbb{N}$ mit $n \cdot x > y$“ heißt {{archimedisches Prinzip}}.
- Die Darstellung von $\mathbb{R}$ als Gerade heißt {{Zahlenstrahl|Zahlengerade}}.
- $\{x > 0\}$ sind die {{strikt positiven|strikt positive}}, $\{x \ge 0\}$ die {{nicht-negativen|nichtnegative|nicht negativen}} reellen Zahlen.
- $[a; b]$ heißt {{abgeschlossenes}} Intervall, $(a; b)$ heißt {{offenes}} Intervall.
- $(a; b]$ und $[a; b)$ heißen {{halboffene}} Intervalle, Intervalle mit $\infty$ heißen {{uneigentliche}} Intervalle.
- Aus $x > y$ und $y > z$ folgt $x > z$: Die Ordnung ist {{transitiv}}.
- $x > y \Rightarrow x + z > y + z$ heißt {{Monotonie|Monotonieeigenschaft}} der Addition.

## Rechengesetze und Betrag
lesen: uebung-05-2-rechengesetze-betrag

- $+, -, \cdot, :$ heißen {{Rechenoperatoren}}, $=, \ne, <, \le$ heißen {{Vergleichsoperatoren}}.
- Grundannahmen, die weder ableitbar noch beweisbar sind, heißen {{Axiome}}.
- Das ganze Regelwerk aus Axiomen heißt auch {{Syntax}} der Rechenoperationen.
- Das Element, das nichts verändert ($0$ bei $+$, $1$ bei $\cdot$), heißt {{Identitätselement|neutrales Element}}.
- Das Element, das zum Identitätselement zurückführt, heißt {{inverses Element|Inverses}}.
- Das inverse Element der Addition ist $-x$, die {{Gegenzahl}}. Das der Multiplikation ist $\frac{1}{x}$, der {{Kehrwert|reziproke Zahl}}.
- $x(y + z) = xy + xz$ von links nach rechts heißt {{Ausmultiplizieren}}, von rechts nach links {{Ausklammern}}.
- Multiplikation und Division heißen {{Punktrechnung}}, Addition und Subtraktion {{Strichrechnung}}.
- $a + b$ heißt {{Summe}}, $a - b$ {{Differenz}}, $a \cdot b$ {{Produkt}}, $a : b$ {{Quotient}}.
- Ist ein Produkt gleich $0$, ist mindestens ein {{Faktor}} gleich $0$.
- Der Wert einer Zahl ohne Vorzeichen heißt {{Betrag|Absolutbetrag}}, anschaulich der {{Abstand}} zur $0$.
- Zahlen mit gleichem Betrag auf beiden Seiten der $0$ heißen {{Gegenzahlen}}.
- $\lvert x + y \rvert \le \lvert x \rvert + \lvert y \rvert$ heißt {{Dreiecksungleichung}}.
  > Der direkte Weg ist nie länger als der Umweg über eine Ecke.

## Brüche, ggT und kgV
lesen: uebung-05-3-brueche-ggt-kgv

- Im Bruch $\frac{p}{q}$ heißt $p$ {{Zähler}} und $q$ {{Nenner}}.
- Zähler und Nenner mit demselben Faktor multiplizieren heißt {{Erweitern}}, durch denselben Faktor teilen {{Kürzen}}.
- Brüche mit $0 < \text{Zähler} < \text{Nenner}$ heißen {{echte Brüche|eigentliche Brüche|echt}}.
- Eine natürliche Zahl größer als $1$, die nur durch $1$ und sich selbst teilbar ist, heißt {{Primzahl}}.
- Die Zerlegung einer Zahl in ein Produkt von Primzahlen heißt {{Primfaktorzerlegung}}.
- „Jede natürliche Zahl größer als $1$ hat eine eindeutige Primfaktorzerlegung“ heißt {{Fundamentalsatz der Arithmetik|Hauptsatz der Arithmetik|Hauptsatz der elementaren Zahlentheorie}}.
- Der {{ggT|größte gemeinsame Teiler}} ist das Produkt der {{kleinsten}} Potenzen der gemeinsamen Primfaktoren. Man braucht ihn zum Kürzen.
- Das {{kgV|kleinste gemeinsame Vielfache}} ist das Produkt der {{größten|höchsten}} Potenzen. Es liefert den {{Hauptnenner}}.
- Brüche auf denselben Nenner bringen heißt, sie {{gleichnamig}} machen.
- Durch einen Bruch teilt man, indem man mit seinem {{Kehrwert}} multipliziert.

## Potenzen
lesen: uebung-05-4-potenzen

- In $x^n$ heißt $x$ {{Basis}} und $n$ {{Exponent|Hochzahl}}. $x^n$ selbst heißt {{Potenz}}.
- Die Schreibweise $x^n$ statt $x \cdot x \cdot \ldots \cdot x$ heißt {{Exponentialschreibweise}}.
- Ein negativer Exponent bedeutet den {{Reziprokwert|Kehrwert}}: $x^{-n} = \frac{1}{x^n}$.
- $0^0$ ist im Kurs {{nicht definiert|undefiniert}}.
- Regeln wie $x^n \cdot x^m = x^{n + m}$ heißen {{Potenzgesetze}}.
- Bei $x^m \cdot x^n$ werden die Exponenten {{addiert}}, bei $(x^m)^n$ werden sie {{multipliziert}}.
- Reihenfolge der Rechenarten: Klammern vor {{Potenzen}} vor {{Punkt|Punktrechnung}} vor {{Strich|Strichrechnung}}.

## Wurzeln
lesen: uebung-05-5-wurzeln

- Die Zahl $y$ mit $y^n = x$ heißt {{n-te Wurzel}} von $x$, für $n = 2$ heißt sie {{Quadratwurzel}}.
- Das $n$ in $\sqrt[n]{x}$ heißt {{Ordnung|Wurzelexponent}} der Wurzel.
- Die Zahl unter der Wurzel heißt {{Radikand}}.
  > Radikand und **Rad**ieschen haben denselben Ursprung: *radix*, die Wurzel.
- $\sqrt{x}$ meint immer den nicht-negativen Wert, die {{Hauptwurzel}}.
- Eine Wurzel gerader Ordnung aus einer negativen Zahl gibt es in $\mathbb{R}$ {{nicht}}.
- Es gilt $\sqrt{x^2} = ${{$\lvert x \rvert$|Betrag x|Betrag von x|abs(x)}}, nicht einfach $x$.
- In $x^{m/n}$ steht der Nenner $n$ für die {{Wurzel}} und der Zähler $m$ für die {{Potenz}}.

## Logarithmen
lesen: uebung-05-6-logarithmen

- In $\log_a b = x$ heißt $a$ {{Basis}}, $b$ {{Numerus}} und $x$ {{Logarithmus}}.
- Der Logarithmus ist der {{Exponent}}, mit dem man die Basis potenzieren muss, um den Numerus zu erhalten.
- Alle Logarithmen zur Basis $a$ bilden das {{Logarithmensystem}} zur Basis $a$.
- $\lg = \log_{10}$ heißt {{Zehnerlogarithmus|dekadischer Logarithmus}}.
- $\ln = \log_e$ heißt {{natürlicher Logarithmus}}.
- $\text{ld} = \log_2$ heißt {{binärer Logarithmus|Zweierlogarithmus|logarithmus dualis}}.
- $\log_b y = \frac{\log_a y}{\log_a b}$ nennt man Umrechnung oder {{Basiswechsel}}.
- Der Numerus muss immer {{positiv|größer als 0|größer 0|> 0}} sein.
- Der Logarithmus eines Produkts ist die {{Summe}} der Logarithmen, der eines Quotienten die {{Differenz}}.

## Terme und Polynome
lesen: uebung-06-1-terme-polynome

- Eine sinnvolle mathematische Zeichenreihe ohne {{Relationszeichen}} heißt {{Term}}.
- Ist die Variable nur durch $+$, $-$ und $\cdot$ endlich oft verknüpft, entstehen ganzrationale Ausdrücke, auch {{Polynome}} genannt.
- Ist zusätzlich die Division erlaubt, entstehen {{gebrochen-rationale}} Ausdrücke.
- Ist auch das Wurzelziehen erlaubt, heißen die Terme {{algebraische}} Ausdrücke.
- Ausdrücke wie $e^x$, $\ln x$ oder $\sin x$ heißen {{transzendente}} Ausdrücke.
- In $a_n x^n + \dots + a_1 x + a_0$ heißen die $a_i$ {{Koeffizienten}}. Der vor der höchsten Potenz heißt {{Leitkoeffizient}}.
- Jeder einzelne Summand eines Polynoms heißt {{Glied}}.
- Der höchste Exponent der Variablen heißt {{Grad}} des Polynoms.
- Bei mehreren Variablen ist der Grad eines Glieds die {{Summe}} der Exponenten: $2x^2 y$ hat Grad {{3|drei}}.
- In Polynomen kommen nur Potenzen mit {{~nichtnegativen|nicht-negativen}}, {{~ganzzahligen}} Exponenten vor.
- Polynome werden {{gliedweise}} addiert und subtrahiert.
- Der Grad einer Summe ist {{höchstens|maximal|kleiner oder gleich}} so groß wie der größte Grad der Summanden.
- Der Grad einer Summe sinkt, wenn sich die Glieder höchsten Grades {{aufheben|gegenseitig aufheben}}.
- Ein Polynom $n$-ten Grades mal eins $m$-ten Grades hat den Grad {{$n + m$|n+m|m+n|n plus m}}.
- Liegt das Ergebnis einer Rechenart immer wieder in der Menge, ist die Menge gegenüber dieser Rechenart {{abgeschlossen}}.
- Eine Menge zusammen mit den auf ihr ausführbaren Rechenarten heißt {{algebraische Struktur}}.
- Eine Struktur mit einer assoziativen Rechenart, neutralem Element und Inversen heißt {{Gruppe}}.
- $\mathbb{Q}$ und $\mathbb{R}$ mit allen vier Grundrechenarten bilden einen {{Körper}}.
- Eine Struktur mit $+$ und $\cdot$, in der die Multiplikation nicht umkehrbar sein muss, heißt {{Ring}}.
- Die Polynome bilden einen kommutativen Ring mit Eins, den {{Polynomring}}. Sie sind nicht abgeschlossen gegenüber der {{Division}}.

## Nullstellen und Faktorisieren
lesen: uebung-06-2-nullstellen-faktorisieren

- Ein Polynom in ein Produkt einfacherer Polynome zerlegen heißt {{Polynomfaktorzerlegung|Faktorisieren|Faktorisierung}}.
- Die Polynomfaktorzerlegung dient der {{Nullstellensuche}} und dem {{Kürzen}} gemeinsamer Faktoren.
- Polynomgleichungen mit rechter Seite $0$ heißen {{homogen}}.
- Alle Lösungen von $a_n x^n + \dots + a_1 x + a_0 = 0$ zu finden heißt {{Nullstellenproblem}}.
- Nach dem Fundamentalsatz der {{Algebra}} hat eine Polynomgleichung $n$-ten Grades in $\mathbb{C}$ genau {{$n$|n}} Lösungen, mehrfache mitgezählt.
- Der Fundamentalsatz der Algebra ist eine reine {{Existenzaussage}}: Er sagt nicht, wie man die Lösungen findet.
- In $\mathbb{R}$ hat eine Polynomgleichung $n$-ten Grades {{höchstens|maximal}} $n$ Lösungen.
- Bei {{ungeradem}} Grad gibt es mindestens eine reelle Lösung.
- Für $ax + b = 0$ mit $a \ne 0$ gilt $x = ${{$-\frac{b}{a}$|-b/a}}.
- Der Ausdruck unter der Wurzel der pq-Formel heißt {{Diskriminante}}. Ist er {{negativ|kleiner 0|kleiner als 0|< 0}}, gibt es keine reelle Lösung.
- Die Lösungsformeln für Gleichungen dritten und vierten Grades heißen im Kurs {{Cardanische Formeln|Cardanischen Formeln}}.
- {{Abel}} zeigte 1824, dass es für Gleichungen vom Grad größer als {{4|vier}} keine allgemeine Lösungsformel gibt.
- Ab Grad $3$ löst man {{heuristisch}}: Nullstelle ausprobieren, dann {{Polynomdivision}} durch den {{Linearfaktor}}.
- In $p_n(x) = (x - x_0) \cdot \tilde{p}_{n-1}(x)$ heißt $\tilde{p}_{n-1}$ {{Restpolynom}}. Es hat den Grad {{$n - 1$|n-1|n minus 1}}.
- Beim Ausprobieren von Nullstellen helfen die {{Wurzelsätze}}.
- Bei ganzzahligen Koeffizienten ist jede ganzzahlige Lösung ein {{Teiler}} von $a_0$.
- Ist $\frac{p}{q}$ (teilerfremd) eine Lösung, dann teilt $p$ den Koeffizienten {{$a_0$|a0|a_0}} und $q$ den Koeffizienten {{$a_n$|an|a_n}}.
- Es gibt {{unendlich viele}} Faktorzerlegungen, gesucht ist meist die mit {{ganzzahligen}} Koeffizienten.

## Gebrochen-rationale Ausdrücke
lesen: uebung-06-3-gebrochen-rational

- Jeder gebrochen-rationale Ausdruck lässt sich als Quotient zweier Polynome schreiben. Diese Form heißt {{Bruchdarstellung}}.
- In der Bruchdarstellung steht oben das {{Zählerpolynom}}, unten das {{Nennerpolynom}}.
- Wird nur das Nennerpolynom null, ist der Ausdruck an dieser Stelle {{nicht definiert|undefiniert}}.
- Werden Zähler- und Nennerpolynom gleichzeitig null, heißt der Ausdruck dort {{unbestimmt}}.
  > **Un**bestimmt: **un**ten und oben null.
- Die gebrochen-rationalen Ausdrücke bilden mit $+$ und $\cdot$ einen Körper, den {{Quotientenkörper}} des Polynomrings.
- Zwei Polynome, deren größter gemeinsamer Teiler eine Konstante ist, heißen {{teilerfremd}}.
- Sind Zähler und Nenner teilerfremd, heißt der Bruch vollständig gekürzt oder {{irreduzibel}}.

## Asymptoten und Partialbrüche
lesen: uebung-06-4-asymptoten-partialbrueche

- Der Grad des Zählerpolynoms heißt {{Zählergrad}}, der des Nennerpolynoms {{Nennergrad}}.
- Ist der Zählergrad kleiner als der Nennergrad, heißt der Ausdruck {{echt}} gebrochen-rational, sonst {{unecht}}.
- Ein unecht gebrochen-rationaler Ausdruck lässt sich per {{Polynomdivision}} in einen {{ganzrationalen}} Anteil und einen echten Rest zerlegen.
- Diese Zerlegung heißt {{asymptotische}} Zerlegung. Sie zeigt die Form des Graphen.
- Eine Nullstelle des Nenners, die keine des Zählers ist, heißt {{Polstelle}}. Dort hat der Graph eine {{senkrechte|vertikale}} Asymptote.
- Bei $\frac{x^2 + 3x + 5}{x + 1} = x + 2 + \frac{3}{x + 1}$ ist $y = x + 2$ die {{schiefe}} Asymptote.
- Einen Bruch als Summe möglichst einfacher Brüche zu schreiben heißt {{Partialbruchzerlegung}}.
- Die Nenner der Partialbrüche sind die {{Linearfaktoren}} zu den Nullstellen des Nenners und ihre Potenzen.
- Die Partialbrüche bestimmt man mit der Methode der {{unbekannten Koeffizienten}}.
- Die Partialbruchzerlegung braucht man vor allem in der Differential- und {{Integralrechnung}}.
